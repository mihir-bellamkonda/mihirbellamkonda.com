import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ramp } from '../scripts/prepare-fades.js';
import {
  FADES,
  HORIZONS,
  poemHorizons,
  horizonForPoem,
  horizonForVisit,
  horizonNotHere
} from '../src/horizons.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const poemFiles = fs.readdirSync(path.join(root, 'poems')).filter(name => name.endsWith('.md'));

test('every assigned horizon is in the library and has a file', () => {
  for (const [poem, name] of Object.entries(poemHorizons)) {
    assert.ok(HORIZONS[name], `${poem}: ${name} is not in HORIZONS`);
    assert.ok(
      fs.existsSync(path.join(root, 'public/horizons', `${name}.webp`)),
      `${poem}: public/horizons/${name}.webp is missing`
    );
  }
});

test('one horizon to a poem, as many poems as there are files', () => {
  const names = Object.values(poemHorizons);
  assert.equal(new Set(names).size, names.length, 'two poems share a horizon');
  assert.equal(names.length, poemFiles.length, 'a poem file has no horizon, or a horizon names a poem that is gone');
});

test('a horizon line is a share of the height', () => {
  for (const [name, { line }] of Object.entries(HORIZONS)) {
    assert.ok(line > 0 && line < 1, `${name}: line ${line}`);
  }
});

test('a poem keeps its horizon', () => {
  const first = horizonForPoem('the-carpenter');
  assert.deepEqual(horizonForPoem('the-carpenter'), first);
  assert.equal(first.src, `/horizons/${first.name}.webp`);
  assert.equal(horizonForPoem('no-such-poem'), null);
  assert.equal(horizonForPoem(undefined), null);
});

test('a visit draws from the whole library, and never past its end', () => {
  const names = Object.keys(HORIZONS);
  assert.equal(horizonForVisit(() => 0).name, names[0]);
  assert.equal(horizonForVisit(() => 0.999999).name, names[names.length - 1]);
  const seen = new Set();
  for (let i = 0; i < names.length; i++) seen.add(horizonForVisit(() => i / names.length).name);
  assert.equal(seen.size, names.length);
});

test('the page that is not here has a horizon no poem has', () => {
  const horizon = horizonNotHere();
  assert.ok(horizon && HORIZONS[horizon.name]);
  assert.ok(!Object.values(poemHorizons).includes(horizon.name));
});

test('every horizon fades one of the known ways, and its mask exists', () => {
  for (const [name, { fade }] of Object.entries(HORIZONS)) {
    assert.ok(FADES.includes(fade), `${name}: fade ${fade}`);
    if (fade !== 'smooth') {
      assert.ok(fs.existsSync(path.join(root, 'public/horizons/fades', `${fade}.webp`)), `${name}: no ${fade}.webp`);
    }
  }
});

test('a horizon starts its fade at its own place, every visit', () => {
  const first = horizonForPoem('the-dinner-party');
  assert.equal(horizonForPoem('the-dinner-party').shift, first.shift);
  assert.ok(Number.isInteger(first.shift) && first.shift >= 0 && first.shift < 900);
});

// Grain is the smooth fade broken into particles, drawn to the same density.
// The smooth one is a CSS gradient in HorizonBand.vue; if its stops move and
// the generator's ramp does not, the two stop being the same fade.
test('the grain is drawn to the smooth fade\'s own ramp', () => {
  const vue = fs.readFileSync(path.join(root, 'src/components/HorizonBand.vue'), 'utf8');
  const gradient = vue.match(/\n  mask-image: linear-gradient\(to bottom, ([^;]+)\);/)[1];
  const stops = [...gradient.matchAll(/(transparent|#000|rgb\(0 0 0 \/ ([\d.]+)\)) (\d+)%/g)]
    .map(([, colour, alpha, at]) => [Number(at) / 100, colour === 'transparent' ? 0 : colour === '#000' ? 1 : Number(alpha)]);
  assert.ok(stops.length >= 3);
  for (const [at, alpha] of stops) assert.ok(Math.abs(ramp(at) - alpha) < 1e-9, `stop at ${at}: css ${alpha}, ramp ${ramp(at)}`);
});
