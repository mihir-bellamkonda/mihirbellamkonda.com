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
  horizonForOpening,
  openingHorizons,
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

test('a top is above its line, and inside the file', () => {
  for (const [name, { line, top }] of Object.entries(HORIZONS)) {
    if (top === undefined) continue;
    assert.ok(top >= 0 && top < line, `${name}: top ${top} against line ${line}`);
  }
});

test('the opening draws only from its own still waters', () => {
  assert.ok(openingHorizons.length > 1);
  for (const name of openingHorizons) assert.ok(HORIZONS[name], `${name} is not in HORIZONS`);
  assert.equal(horizonForOpening(() => 0).name, openingHorizons[0]);
  assert.equal(horizonForOpening(() => 0.999999).name, openingHorizons[openingHorizons.length - 1]);
  for (let i = 0; i < 200; i++) {
    assert.ok(openingHorizons.includes(horizonForOpening().name));
  }
});

test('a poem keeps its horizon', () => {
  const first = horizonForPoem('a-quiet-family');
  assert.deepEqual(horizonForPoem('a-quiet-family'), first);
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
  // The print's own top edge goes to paper whatever is on it, so that a
  // horizon set lower than its height has no line where the photograph begins.
  assert.ok(grey.slice(0, width).every(value => value === 255), 'the top edge is paper');
  for (let y = 1; y < 4; y++) {
    assert.equal(grey[y * width], 255, `row ${y}: the sky reaches the paper`);
    assert.equal(grey[y * width + 1], 30, `row ${y}: the ridge keeps its dark`);
  }
  for (let y = 6; y < height; y++) {
    for (let x = 0; x < width; x++) {
      assert.equal(grey[y * width + x], before[y * width + x], `row ${y}: nothing below the line moves`);
    }
  }
});

test('a horizon is cut by a recipe exactly when it is marked edge', async () => {
  const { EDGES } = await import('../scripts/horizon-edges.js');
  for (const name of Object.keys(EDGES)) assert.ok(HORIZONS[name]?.edge, `${name} has a recipe but is not marked edge`);
  for (const [name, horizon] of Object.entries(HORIZONS)) {
    if (horizon.edge) assert.ok(EDGES[name], `${name} is marked edge but has no recipe`);
  }
});

test('an edge keeps one body and leaves no scatter in the paper', async () => {
  const { cutEdge } = await import('../scripts/horizon-edges.js');
  // A pale sky over dark ground, with a dark speck floating in the sky.
  const width = 400;
  const height = 200;
  const grey = Buffer.alloc(width * height, 220);
  for (let y = 120; y < height; y++) grey.fill(40, y * width, (y + 1) * width);
  for (let y = 40; y < 52; y++) for (let x = 200; x < 212; x++) grey[y * width + x] = 30;
  const out = await cutEdge(grey, width, height, {
    passes: [{
      front: { points: [[0, 0.6], [1, 0.6]] },
      mode: 'develop', reach: 0.3, blur: 1, knee: 0.08,
      edge: { smooth: 1, feather: 1 }
    }]
  });
  assert.equal(out[0], 255, 'the top row is paper');
  assert.ok(out[46 * width + 206] > 250, 'the floating speck has gone to paper');
  assert.ok(out[100 * width + 50] > 250, 'the sky has gone to paper');
  assert.ok(out[180 * width + 200] < 60, 'the ground is kept at its own tone');
});
