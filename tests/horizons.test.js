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
