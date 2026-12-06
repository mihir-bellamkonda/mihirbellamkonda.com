/**
 * The ways a horizon can fade into the paper.
 *
 * A horizon's top is dissolved by a mask, and a plain CSS gradient does that
 * too cleanly: it reads as a screen effect laid over a photograph rather than
 * as something that happened to a print. These are the other ways a picture
 * gives out at its edge, each from the darkroom:
 *
 *   grain  — the sky breaks up into silver grain before it goes, the way a
 *            thin exposure falls apart, coverage tracking the same ramp the
 *            smooth fade follows.
 *   brush  — hand-coated emulsion: a wandering edge, and above it the dry
 *            brush leaves horizontal streaks that thin out toward the top.
 *   steps  — a test strip: the fade comes in a handful of exposures, a card
 *            moved by hand across the paper, so each edge is straight but
 *            none is quite level, and the card's shadow softens each one.
 *
 * `smooth` is the CSS gradient itself and has no file.
 *
 *   node scripts/prepare-fades.js
 *
 * writes public/horizons/fades/<name>.webp: black with the mask in alpha.
 * Seeded, so running it again writes the same files. Grain and brush repeat
 * across the band (mask-repeat: repeat-x, scaled to the band's height), so
 * their noise wraps at the left and right edges; steps is stretched to the
 * band and does not repeat, because a tilted line cannot.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/horizons/fades');

export const FADE_HEIGHT = 360;

// The smooth fade's own ramp, from HorizonBand.vue, as a function of the
// share of the band from the top. Grain is drawn to the same density, so a
// grain fade is the smooth one broken into particles, not a different curve.
const RAMP = [[0, 0], [0.30, 0.3], [0.58, 0.82], [0.72, 1]];
export function ramp(t) {
  if (t <= 0) return 0;
  for (let i = 1; i < RAMP.length; i++) {
    const [t1, v1] = RAMP[i];
    const [t0, v0] = RAMP[i - 1];
    if (t <= t1) return v0 + (v1 - v0) * (t - t0) / (t1 - t0);
  }
  return 1;
}

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function kernel(sigma) {
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const k = new Float64Array(radius * 2 + 1);
  let sum = 0;
  for (let i = -radius; i <= radius; i++) sum += k[i + radius] = Math.exp(-(i * i) / (2 * sigma * sigma));
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  return { k, radius };
}

// Separable gaussian: wraps across x, so the tile repeats without a seam;
// clamps in y, where the band has a real top and bottom.
function blur(field, width, height, sigmaX, sigmaY) {
  const tmp = new Float64Array(field.length);
  const result = new Float64Array(field.length);
  const kx = kernel(sigmaX);
  const ky = kernel(sigmaY);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let i = -kx.radius; i <= kx.radius; i++) {
        sum += field[y * width + (((x + i) % width) + width) % width] * kx.k[i + kx.radius];
      }
      tmp[y * width + x] = sum;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let i = -ky.radius; i <= ky.radius; i++) {
        sum += tmp[Math.max(0, Math.min(height - 1, y + i)) * width + x] * ky.k[i + ky.radius];
      }
      result[y * width + x] = sum;
    }
  }
  return result;
}

// Noise re-ranked onto an even spread from 0 to 1, so that "covered where
// the noise is under the ramp" covers exactly the ramp's share of the paper.
function uniform(field) {
  const order = Array.from(field.keys()).sort((a, b) => field[a] - field[b]);
  const result = new Float64Array(field.length);
  for (let rank = 0; rank < order.length; rank++) result[order[rank]] = (rank + 0.5) / order.length;
  return result;
}

function noise(width, height, random, sigmaX, sigmaY) {
  const field = new Float64Array(width * height);
  for (let i = 0; i < field.length; i++) field[i] = random();
  return uniform(blur(field, width, height, sigmaX, sigmaY));
}

// Covered where the noise sits under the level, with a soft edge `soft`
// wide, and fully covered at level 1 whatever the noise.
const reveal = (level, threshold, soft) => smoothstep(threshold - soft, threshold + soft, level * (1 + 2 * soft) - soft);

export function grain(width = 720, height = FADE_HEIGHT, seed = 11) {
  // Grain the size of grain: a pixel or two, not blotches. Clumped any
  // coarser it reads as spattered paint, and a hard threshold makes every
  // particle a dot; a soft one lets the particles be partly there.
  const u = noise(width, height, mulberry32(seed), 0.6, 0.6);
  const alpha = new Float64Array(width * height);
  for (let y = 0; y < height; y++) {
    const level = ramp(y / (height - 1));
    for (let x = 0; x < width; x++) alpha[y * width + x] = reveal(level, u[y * width + x], 0.16);
  }
  return { width, height, alpha };
}

export function brush(width = 1800, height = FADE_HEIGHT, seed = 23) {
  const random = mulberry32(seed);
  const phase = [random(), random(), random()].map(p => p * Math.PI * 2);
  // Streaks run along the stroke: long in x, a hair high in y.
  const streak = noise(width, height, random, 26, 0.8);
  const alpha = new Float64Array(width * height);
  for (let x = 0; x < width; x++) {
    const turn = (x / width) * Math.PI * 2;
    // Whole numbers of cycles across the tile, so the edge meets itself.
    const edge = 0.40
      + 0.045 * Math.sin(2 * turn + phase[0])
      + 0.025 * Math.sin(5 * turn + phase[1])
      + 0.012 * Math.sin(13 * turn + phase[2]);
    for (let y = 0; y < height; y++) {
      const t = y / (height - 1);
      // The streaks stay near the edge, where the brush ran dry. Lower down
      // the coat is whole, so they never cross what the photograph is of.
      const level = smoothstep(edge - 0.26, edge + 0.04, t);
      alpha[y * width + x] = reveal(level, streak[y * width + x], 0.14);
    }
  }
  return { width, height, alpha };
}

export function steps(width = 1600, height = FADE_HEIGHT, seed = 37) {
  const random = mulberry32(seed);
  // Where each exposure starts and how dense it is. The last reaches full
  // strength well above the horizon line, which the band seats at 0.64.
  const exposures = [
    { at: 0.13, level: 0.08 },
    { at: 0.26, level: 0.27 },
    { at: 0.38, level: 0.46 },
    { at: 0.49, level: 0.68 },
    { at: 0.59, level: 1 }
  ].map(step => ({ ...step, tilt: (random() - 0.5) * 0.03 }));
  const alpha = new Float64Array(width * height);
  const penumbra = 1.6 / height;
  for (let y = 0; y < height; y++) {
    const t = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const across = x / (width - 1) - 0.5;
      let level = 0;
      let below = 0;
      for (const step of exposures) {
        const edge = step.at + step.tilt * across;
        const on = smoothstep(edge - penumbra, edge + penumbra, t);
        level += (step.level - below) * on;
        below = step.level;
      }
      alpha[y * width + x] = level;
    }
  }
  return { width, height, alpha };
}

export const FADE_MAKERS = { grain, brush, steps };

async function write(name, { width, height, alpha }) {
  const pixels = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) pixels[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, alpha[i])) * 255);
  const file = path.join(out, `${name}.webp`);
  await sharp(pixels, { raw: { width, height, channels: 4 } })
    .webp({ quality: 80, alphaQuality: 70, effort: 6 })
    .toFile(file);
  return file;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.mkdirSync(out, { recursive: true });
  for (const [name, make] of Object.entries(FADE_MAKERS)) {
    const file = await write(name, make());
    console.log(`${path.relative(root, file)}  ${(fs.statSync(file).size / 1024).toFixed(1)} kB`);
  }
}
