import test from 'node:test';
import assert from 'node:assert/strict';
import { BIO } from '../src/bio.js';
import { FALL_SPAN, FIRST_FALL, FIRST_SPREAD, bioWords, fallMotion, fallOrder, fallTimes } from '../src/falling-bio.js';

function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const words = bioWords(BIO);
const indexOf = text => words.findIndex(word => word.text === text);
const NEW_YORK = 'New\u00a0York';

test('the bio reads exactly as it did once it is cut into words', () => {
  const flat = BIO.map(piece => (typeof piece === 'string' ? piece : piece.text)).join('');
  assert.equal(words.map(word => word.text + word.after).join(''), flat);
});

test('punctuation comes off on its own, and a non-breaking space keeps a venue whole', () => {
  assert.ok(indexOf(NEW_YORK) >= 0);
  assert.equal(indexOf(NEW_YORK + '.'), -1);
  assert.equal(words[indexOf(NEW_YORK)].after, '');
  assert.equal(words[indexOf(NEW_YORK) + 1].text, '.');
  assert.ok(indexOf('Oxford Poetry') >= 0);
  assert.equal(words[indexOf('Oxford Poetry') + 1].text, ',');
  assert.equal(indexOf('Oxford'), -1);
  assert.ok(indexOf('St. Lawrence') >= 0, 'an abbreviation keeps its point');
  assert.ok(indexOf('@MihirWords') >= 0, 'a handle keeps its @');
  assert.ok(indexOf("Press's") >= 0, 'a possessive keeps its apostrophe');
});

test('a link lets go of the full stop after it', () => {
  const email = indexOf('email');
  assert.deepEqual(words[email].parts.map(part => [part.text, part.mail]), [['email', true]]);
  assert.deepEqual(words[email + 1].parts.map(part => [part.text, part.mail]), [['.', false]]);
  const twitter = words[indexOf('Twitter')];
  assert.equal(twitter.parts[0].href, 'https://x.com/MihirWords');
});

test('a word weighs its letters, and a mark weighs least', () => {
  const heft = text => words[indexOf(text)].heft;
  assert.ok(heft(',') < heft('a'));
  assert.ok(heft('a') < heft('poet'));
  assert.ok(heft('poet') < heft('Variant Literature'));
});

test('New York usually goes first and is nearly always among the first two', () => {
  const newYork = indexOf(NEW_YORK);
  let first = 0;
  let early = 0;
  const runs = 2000;
  for (let seed = 1; seed <= runs; seed += 1) {
    const order = fallOrder(words, seeded(seed));
    if (order[0] === newYork) first += 1;
    if (order.slice(0, 2).includes(newYork)) early += 1;
  }
  assert.ok(first / runs > 0.65, `New York went first ${first} times in ${runs}`);
  assert.ok(early / runs > 0.9, `New York was in the first two ${early} times in ${runs}`);
});

test('the name and "is a poet" are the last words standing', () => {
  const held = words.flatMap((word, index) => (word.hold ? [index] : []));
  assert.deepEqual(held.map(index => words[index].text), ['Mihir', 'Bellamkonda', 'is', 'a', 'poet']);
  let last = 0;
  const runs = 500;
  for (let seed = 1; seed <= runs; seed += 1) {
    const tail = fallOrder(words, seeded(seed)).slice(-held.length);
    if (held.every(index => tail.includes(index))) last += 1;
  }
  assert.ok(last / runs > 0.9, `held words were the last five ${last} times in ${runs}`);
});

test('every word leaves exactly once', () => {
  const order = fallOrder(words, seeded(7));
  assert.deepEqual([...order].sort((a, b) => a - b), words.map((_, index) => index));
});

test('the first twenty seconds are quiet, the pace gathers, and the last word goes on time', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const times = fallTimes(words.length, seeded(seed));
    assert.equal(times.length, words.length);
    assert.ok(times[0] >= FIRST_FALL && times[0] <= FIRST_FALL + FIRST_SPREAD, `first word at ${times[0]}`);
    assert.equal(times.at(-1), FALL_SPAN);
    times.slice(1).forEach((at, k) => assert.ok(at > times[k], 'times must rise'));
    const byHalf = times.filter(at => at <= FALL_SPAN / 2).length;
    assert.ok(byHalf < words.length / 3, `${byHalf} of ${words.length} gone by half time`);
  }
});

const path = motion => motion.keyframes.map(frame => {
  const [, x, y, angle] = frame.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) rotate\(([-\d.]+)deg\)/).map(Number);
  return { offset: frame.offset, x, y, angle };
});
const falling = motion => path(motion).filter(frame => frame.offset > motion.loosen / motion.duration + 0.0001);
const swayOf = motion => {
  const fall = falling(motion);
  const range = key => Math.max(...fall.map(f => f[key])) - Math.min(...fall.map(f => f[key]));
  const turns = [];
  for (let i = 2; i < fall.length; i += 1) {
    if (Math.sign(fall[i].x - fall[i - 1].x) !== Math.sign(fall[i - 1].x - fall[i - 2].x)) turns.push(fall[i - 1].offset);
  }
  return { turns, sideways: range('x'), angle: range('angle') };
};
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;

test('a fall works loose first, then drops clear of the window with all its ink', () => {
  for (let seed = 1; seed <= 30; seed += 1) {
    const motion = fallMotion(400, { width: 60, height: 18, heft: 1 }, seeded(seed));
    const frames = path(motion);
    assert.equal(frames[0].offset, 0);
    assert.equal(frames.at(-1).offset, 1);
    const letGo = motion.loosen / motion.duration;
    assert.ok(letGo > 0.15 && letGo < 0.7, `lets go at ${letGo}`);
    frames.slice(1).forEach((frame, i) => assert.ok(frame.offset >= frames[i].offset, 'offsets must rise'));
    assert.ok(frames.at(-1).y > 400 + 30, `ends ${frames.at(-1).y}px down`);
    assert.ok(motion.keyframes.every(frame => !('opacity' in frame)), 'a falling word does not fade');
    assert.ok(motion.duration > 2500 && motion.duration < 8000, `duration ${motion.duration}`);
  }
});

test('a falling word rocks back and forth on the way down, like a leaf', () => {
  for (let seed = 1; seed <= 30; seed += 1) {
    const { turns } = swayOf(fallMotion(500, { width: 60, height: 18, heft: 1 }, seeded(seed)));
    assert.ok(turns.length >= 3, `changed sideways direction ${turns.length} times`);
  }
});

test('no two swings keep time: the rhythm of a fall is uneven', () => {
  let uneven = 0;
  for (let seed = 1; seed <= 50; seed += 1) {
    const { turns } = swayOf(fallMotion(600, { width: 60, height: 18, heft: 1 }, seeded(seed)));
    const gaps = turns.slice(1).map((at, i) => at - turns[i]);
    const spread = Math.sqrt(mean(gaps.map(gap => (gap - mean(gaps)) ** 2))) / mean(gaps);
    if (spread > 0.15) uneven += 1;
  }
  assert.ok(uneven >= 40, `${uneven} of 50 falls had an uneven swing`);
});

test('heavier words fall faster, sway less, and hardly ever tumble', () => {
  const heavy = [];
  const light = [];
  for (let seed = 1; seed <= 60; seed += 1) {
    const a = fallMotion(500, { width: 140, height: 18, heft: 3 }, seeded(seed));
    const b = fallMotion(500, { width: 8, height: 18, heft: 0.25 }, seeded(seed));
    assert.ok(a.duration < b.duration, `heavy ${a.duration}ms, light ${b.duration}ms`);
    heavy.push(swayOf(a));
    light.push(swayOf(b));
  }
  assert.ok(mean(heavy.map(s => s.sideways)) < mean(light.map(s => s.sideways)) / 2);
  const tumbled = sways => sways.filter(s => s.angle > 150).length;
  assert.ok(tumbled(light) >= 15, `${tumbled(light)} of 60 light words tumbled`);
  assert.ok(tumbled(heavy) <= 8, `${tumbled(heavy)} of 60 heavy words tumbled`);
});
