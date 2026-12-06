import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  HORIZONS,
  poemHorizons,
  horizonForPoem,
  horizonForVisit,
  horizonNotHere
} from '../src/horizons.js';
import { liftSky } from '../scripts/prepare-horizon.js';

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

test('paper is a flag, and it reaches the band', () => {
  for (const [name, horizon] of Object.entries(HORIZONS)) {
    assert.ok(!('paper' in horizon) || horizon.paper === true, `${name}: paper is either true or left out`);
  }
  const lifted = Object.keys(HORIZONS).find(name => HORIZONS[name].paper);
  const kept = Object.keys(HORIZONS).find(name => !HORIZONS[name].paper);
  const poemOf = name => Object.keys(poemHorizons).find(poem => poemHorizons[poem] === name);
  if (lifted && poemOf(lifted)) assert.equal(horizonForPoem(poemOf(lifted)).paper, true);
  if (kept && poemOf(kept)) assert.equal(horizonForPoem(poemOf(kept)).paper, false);
});

test('a lifted sky goes to the paper and the land does not move', () => {
  // Ten rows: a grey sky with a dark ridge standing in it, the line at 0.6,
  // and water below the line the same grey as the sky.
  const width = 6;
  const height = 10;
  const grey = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) grey[y * width + x] = x === 1 ? 30 : 160;
  }
  const before = Uint8Array.from(grey);
  const sky = liftSky(grey, width, height, 0.6);
  assert.equal(sky, 160);
  for (let y = 0; y < 4; y++) {
    assert.equal(grey[y * width], 255, `row ${y}: the sky reaches the paper`);
    assert.equal(grey[y * width + 1], 30, `row ${y}: the ridge keeps its dark`);
  }
  for (let y = 6; y < height; y++) {
    for (let x = 0; x < width; x++) {
      assert.equal(grey[y * width + x], before[y * width + x], `row ${y}: nothing below the line moves`);
    }
  }
});
