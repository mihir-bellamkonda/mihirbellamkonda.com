/**
 * Put a found landscape through the horizon treatment.
 *
 * A horizon is not a plate. A plate is a fragment laid on the folio and has to
 * recede into a narrow band of grey; a horizon is the far edge of a page, where
 * the paper turns into sky above and the dark band turns into ground below, so
 * it keeps its whole tonal range and its blacks. What it shares with a plate is
 * that nothing found survives into it as found: it is cropped away from its
 * mount and any caption or border, it loses its colour (the albumen browns and
 * the archive's scanner blue alike), and its ends are stretched to the same
 * black point and white point as every other horizon, so photographs taken
 * from 1856 to 1968 read as one roll of film.
 *
 *   node scripts/prepare-horizon.js <source> <name> --crop l,t,w,h [--rotate <deg>] [--negate] [--lift <line>]
 *
 *   --crop l,t,w,h   the rectangle to keep, in source pixels. Take the band
 *                    around the horizon itself — sky above, ground below — at
 *                    roughly 2.2 : 1. Wider screens see less of its height,
 *                    never more of its width, so whatever the band is about
 *                    has to be near the horizon line.
 *   --rotate <deg>   turn it clockwise first, for a subject lying at an
 *                    angle on its sheet; the crop is then in turned pixels
 *   --negate         for a negative
 *   --lift <line>    lift a clear sky to the paper (see liftSky below), with
 *                    the horizon line as src/horizons.js records it. Only for
 *                    a horizon marked `paper` there.
 *
 * A horizon with a recipe in scripts/horizon-edges.js is cut along its own
 * shapes as well, with no flag: the recipe is its, and preparing it without
 * the recipe would put back the level fade it was given one to escape. Those
 * are marked `edge` in src/horizons.js.
 *
 * The result lands in public/horizons/<name>.webp. `npm run verify` checks
 * every horizon src/horizons.js names against the same standard this writes.
 *
 * The grain is not baked in. It is one shared sheet laid over the photograph
 * in CSS, which keeps each file small (a grainy photograph does not compress)
 * and keeps the grain the same size on every screen rather than scaled with
 * the image.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import sharp from 'sharp';
import { EDGES, cutEdge } from './horizon-edges.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const HORIZON_WIDTH = 2400;
// Where the ends of the tonal range land. Not quite black: the ground has to
// stay visibly ground against the band it runs into. Not quite white either —
// the CSS dissolves the sky into the paper, and a sky clipped to 255 has no
// cloud left in it to dissolve.
export const HORIZON_BLACK = 16;
export const HORIZON_WHITE = 246;
// The share of pixels allowed past each end before the stretch: dust, a
// specular glint off water, a scratch on the negative.
const CLIP = 0.004;

function percentile(histogram, total, share) {
  let seen = 0;
  for (let value = 0; value < 256; value++) {
    seen += histogram[value];
    if (seen >= total * share) return value;
  }
  return 255;
}

export async function prepareHorizon(source, destination, options = {}) {
  let pipe = sharp(source);
  // Turned before it is cropped, so the crop is in the turned picture's
  // pixels. The corners a turn opens are filled with a mid grey, which the
  // stretch below ignores and an edge recipe cuts away.
  if (options.rotate) pipe = pipe.rotate(options.rotate, { background: { r: 109, g: 109, b: 109 } });
  if (options.crop) pipe = pipe.extract(options.crop);
  if (options.negate) pipe = pipe.negate({ alpha: false });
  // Softened a little before it is stretched. The archive scans carry their
  // own dust and scanner noise at a size that has nothing to do with the
  // grain laid over them in CSS, and a sharp scan under a soft grain reads as
  // two photographs on top of each other.
  pipe = pipe.resize({ width: HORIZON_WIDTH, withoutEnlargement: true }).blur(0.6);

  const { data, info } = await pipe.toColourspace('srgb').removeAlpha()
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const total = width * height;

  const grey = new Uint8Array(total);
  const histogram = new Uint32Array(256);
  for (let i = 0; i < total; i++) {
    const o = i * channels;
    const value = Math.round(0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2]);
    grey[i] = value;
    histogram[value]++;
  }

  const low = percentile(histogram, total, CLIP);
  const high = percentile(histogram, total, 1 - CLIP);
  const scale = (HORIZON_WHITE - HORIZON_BLACK) / Math.max(1, high - low);

  const out = Buffer.alloc(total);
  for (let i = 0; i < total; i++) {
    out[i] = Math.max(0, Math.min(255, Math.round(HORIZON_BLACK + (grey[i] - low) * scale)));
  }

  const sky = typeof options.lift === 'number' ? liftSky(out, width, height, options.lift) : null;
  const print = options.edge ? await cutEdge(out, width, height, options.edge) : out;
  // The stretch is taken before the cut, and a cut can take the darkest
  // thing in the crop away with it: Talbot's mount, negated, was the black of
  // his leaf's picture, and the leaf left behind reached only 56. So after a
  // cut the darks are taken down to the house black again, from what
  // survived, with the paper's white held where it is.
  if (options.edge) {
    const cutHistogram = new Uint32Array(256);
    for (let i = 0; i < total; i++) cutHistogram[print[i]]++;
    const floor = percentile(cutHistogram, total, CLIP);
    if (floor > HORIZON_BLACK + 2) {
      const reach = (255 - HORIZON_BLACK) / (255 - floor);
      for (let i = 0; i < total; i++) {
        print[i] = Math.max(0, Math.min(255, Math.round(HORIZON_BLACK + (print[i] - floor) * reach)));
      }
    }
  }

  await sharp(print, { raw: { width, height, channels: 1 } })
    .webp({ quality: 64, smartSubsample: true })
    .toFile(destination);

  return { width, height, low, high, sky };
}

// How far down a lifted print its top edge takes to reach full strength.
const EDGE_FEATHER = 0.045;

const smoothstep = (from, to, x) => {
  const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * Lift a clear sky to the paper, in place.
 *
 * A horizon is multiplied into the paper, so wherever the photograph is white
 * the page shows through untouched. Most of these skies are not white. They
 * are the grey of an overcast day or of Adams's red filter, and in the band
 * they lay a level wash of mist over the paper, and the mountains stand in
 * that wash rather than against the page. Lifting the sky's own tone to white
 * takes the wash away, so the land meets the paper and its edge is the only
 * line there is.
 *
 * Only the highlights move, and darks are held, so a ridge or a tree line
 * keeps its silhouette while the sky behind it goes. The lift is at full
 * strength down to just above the horizon and reaches nothing at the line or
 * below it, so the water and the ground keep the tone they were printed with.
 *
 * It suits a clear or pale sky over land, and nothing else. A sky that is
 * cloud breaks up as it lifts: the pale parts go to paper and the dark parts
 * are left standing as smudges. A summit of snow against a grey sky goes the
 * same way as the sky does and is lost. Which horizons take it is chosen by
 * eye and recorded as `paper` in src/horizons.js; the others keep their sky
 * and the long dissolve in HorizonBand.vue.
 *
 * `line` is the horizon line, as a share of the height, exactly as
 * src/horizons.js records it. Returns the sky tone that was lifted to white.
 */
export function liftSky(grey, width, height, line) {
  // The sky's tone, read above the line: the 35th percentile, because what
  // has to reach the paper is most of the sky rather than its brightest
  // cloud. Never below 150, or a range of mountains standing in the sky would
  // be read as sky and bleached with it.
  const samples = [];
  const skyRows = Math.max(1, Math.floor(height * Math.max(0.03, line - 0.04)));
  for (let y = 0; y < skyRows; y++) {
    for (let x = 0; x < width; x += 3) samples.push(grey[y * width + x]);
  }
  samples.sort((a, b) => a - b);
  const sky = Math.max(150, samples[Math.floor(samples.length * 0.35)] ?? 200);

  for (let y = 0; y < height; y++) {
    const t = y / Math.max(1, height - 1);
    const strength = 1 - smoothstep(line - 0.14, line - 0.01, t);
    if (strength <= 0) continue;
    const white = 255 - strength * (255 - sky);
    // The print's own top edge goes to paper too. The band can set a lifted
    // horizon lower than its height, with paper above it (HorizonBand.vue),
    // and where the photographer's frame cut through a cloud that cut would
    // otherwise be the one hard line in the sky.
    const edge = 1 - smoothstep(0, EDGE_FEATHER, t);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const value = grey[i];
      const lifted = Math.min(255, value * 255 / white);
      const held = smoothstep(35, 150, value);
      const sky = value + (lifted - value) * held;
      grey[i] = Math.round(sky + (255 - sky) * edge);
    }
  }
  return sky;
}

// See prepare-plate.js: a raw file:// comparison fails on a path with a space.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [source, name, ...rest] = process.argv.slice(2);
  if (!source || !name) {
    console.error('usage: node scripts/prepare-horizon.js <source> <name> --crop l,t,w,h [--rotate <deg>] [--negate] [--lift <line>]');
    process.exit(1);
  }

  const options = {};
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--crop') {
      const [left, top, width, height] = rest[++i].split(',').map(Number);
      options.crop = { left, top, width, height };
    } else if (rest[i] === '--negate') options.negate = true;
    else if (rest[i] === '--lift') options.lift = Number(rest[++i]);
    else if (rest[i] === '--rotate') options.rotate = Number(rest[++i]);
  }
  if ('lift' in options && !(options.lift > 0 && options.lift < 1)) {
    console.error('--lift takes the horizon line, a share of the height between 0 and 1');
    process.exit(1);
  }

  const bare = name.replace(/\.webp$/, '');
  if (EDGES[bare]) options.edge = EDGES[bare];

  const folder = path.join(root, 'public/horizons');
  fs.mkdirSync(folder, { recursive: true });
  const destination = path.join(folder, `${name.replace(/\.webp$/, '')}.webp`);
  const result = await prepareHorizon(source, destination, options);
  const size = (fs.statSync(destination).size / 1024).toFixed(0);
  console.log(`${path.relative(root, destination)} — ${result.width}×${result.height}, ${size} kB`);
  console.log(`  stretched ${result.low}–${result.high} onto ${HORIZON_BLACK}–${HORIZON_WHITE}`);
  if (result.sky !== null) console.log(`  sky lifted from ${result.sky} to the paper`);
  if (options.edge) console.log(`  cut along its own shapes (scripts/horizon-edges.js); mark it edge in src/horizons.js`);
  console.log(`  record where it came from and what was cropped away in public/horizons/README.md`);
}
