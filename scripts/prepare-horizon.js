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
 * black point and white point as every other horizon, so twenty-eight
 * photographs taken across ninety years read as one roll of film.
 *
 *   node scripts/prepare-horizon.js <source> <name> --crop l,t,w,h [--negate]
 *
 *   --crop l,t,w,h   the rectangle to keep, in source pixels. Take the band
 *                    around the horizon itself — sky above, ground below — at
 *                    roughly 2.2 : 1. Wider screens see less of its height,
 *                    never more of its width, so whatever the band is about
 *                    has to be near the horizon line.
 *   --negate         for a negative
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

  await sharp(out, { raw: { width, height, channels: 1 } })
    .webp({ quality: 64, smartSubsample: true })
    .toFile(destination);

  return { width, height, low, high };
}

// See prepare-plate.js: a raw file:// comparison fails on a path with a space.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [source, name, ...rest] = process.argv.slice(2);
  if (!source || !name) {
    console.error('usage: node scripts/prepare-horizon.js <source> <name> --crop l,t,w,h [--negate]');
    process.exit(1);
  }

  const options = {};
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--crop') {
      const [left, top, width, height] = rest[++i].split(',').map(Number);
      options.crop = { left, top, width, height };
    } else if (rest[i] === '--negate') options.negate = true;
  }

  const folder = path.join(root, 'public/horizons');
  fs.mkdirSync(folder, { recursive: true });
  const destination = path.join(folder, `${name.replace(/\.webp$/, '')}.webp`);
  const result = await prepareHorizon(source, destination, options);
  const size = (fs.statSync(destination).size / 1024).toFixed(0);
  console.log(`${path.relative(root, destination)} — ${result.width}×${result.height}, ${size} kB`);
  console.log(`  stretched ${result.low}–${result.high} onto ${HORIZON_BLACK}–${HORIZON_WHITE}`);
  console.log(`  record where it came from and what was cropped away in public/horizons/README.md`);
}
