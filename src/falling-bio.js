/**
 * The bio comes off the page if the page is left open.
 *
 * Nothing happens while a reader is reading it. After twenty seconds or so one
 * word works loose, tilts on one corner, and drops off the foot of the screen
 * with all its ink, and the hole it leaves stays where it was: the paragraph
 * never closes up behind a word, so nothing else on the page moves. Two
 * minutes from arrival the last one goes and the page says only the name.
 *
 * It belongs to the sitting. A reload brings the whole paragraph back, a
 * hidden tab stops the clock rather than letting the words go unseen, and a
 * reader who has asked for less movement keeps the paragraph whole.
 *
 * The order is drawn fresh every visit, the name page's licence. Each word
 * gets an exponential clock running at its own rate and they leave in the
 * order the clocks ring, so a word's weight is literally how fast it decays.
 * Every word runs at 1 unless it is named in `PRONE` or is held.
 */

// Two minutes to the name alone. It was five, the plate's sitting, and the
// poet asked for it compressed a fair bit — on the opening a reader is on
// their way in — and then a touch faster again once it has started. The
// first word still waits as long as it did; everything after it is quicker.
export const FALL_SPAN = 120 * 1000;

// No one reading the paragraph should see it begin. It takes about fifteen
// seconds to read, and the first word leaves between twenty and thirty in.
export const FIRST_FALL = 20 * 1000;
export const FIRST_SPREAD = 10 * 1000;

// How much the pace gathers. At 1 the pieces leave at an even rate; at 1.6 a
// few go in the first forty seconds, the first minute takes under a third of
// the paragraph, and the last twenty seconds take another third. Each gap is
// then stretched or squeezed on its own, so the rests between pieces are
// uneven, as a pen's are.
const GATHER = 1.6;
const UNEVEN = 1.2;

/**
 * How readily a word lets go, against 1 for every word not named here, keyed
 * by its letters alone ("Brooklyn." is `brooklyn`, "@MihirWords," is
 * `mihirwords`).
 *
 * Brooklyn goes first about three visits in four and is nearly always gone by
 * the second word. After it go the things a bio says that were least likely
 * to stay true: where the poet is based, the platforms (Twitter has already
 * been renamed out from under the link), the handle, the prize, and
 * "elsewhere".
 */
export const PRONE = {
  brooklyn: 250,
  twitter: 8,
  based: 5,
  mihirwords: 5,
  instagram: 4,
  elsewhere: 4,
  finalist: 3,
  award: 3
};

// "Mihir Bellamkonda is a poet" hangs on. It is almost always the last thing
// on the page under the name, and then it goes too.
export const HOLD = 0.002;

// A word ends at a space, a tab or a line break. Not at a non-breaking space,
// which is how the bio says two words are one piece; `\s` would split it.
const BREAK = /[ \t\n\r]/;

// Punctuation comes off on its own, at its own time: the poet asked for it.
// Only the marks that close or open a word, so "Brooklyn." is two pieces
// while the point in "St. Lawrence" stays with the abbreviation, and the @
// stays with the handle. An apostrophe is never peeled off the end of a word,
// because there it is usually a possessive.
const LEADING = /[(["“‘]/u;
const TRAILING = /[.,;:!?…)\]"”]/u;

// What a word weighs is its letters: six is a heft of 1, and it runs from a
// quarter for "a" to about three for "Variant Literature". A mark is lighter
// than any word.
const MARK_HEFT = 0.2;
const heftOf = key => (key ? Math.min(3, Math.max(0.25, key.length / 6)) : MARK_HEFT);

/**
 * The bio's pieces as words. Each word is a run of parts, because one word
 * can be partly a link and partly not. `after` is what stands between a word
 * and the next: a space, or nothing between a word and its own punctuation,
 * so the paragraph reads and wraps exactly as it did when it was one string.
 */
export function bioWords(pieces) {
  const runs = [];
  let run = null;

  for (const piece of pieces) {
    const { text, hold = false, href, mail = false } = typeof piece === 'string' ? { text: piece } : piece;
    for (const char of text) {
      if (BREAK.test(char)) {
        run = null;
      } else {
        if (!run) runs.push((run = []));
        run.push({ char, hold, href, mail });
      }
    }
  }

  const words = [];
  runs.forEach((chars, r) => {
    let start = 0;
    let end = chars.length;
    while (start < end && LEADING.test(chars[start].char)) start += 1;
    while (end > start && TRAILING.test(chars[end - 1].char)) end -= 1;

    const split = [
      ...chars.slice(0, start).map(char => [char]),
      ...(end > start ? [chars.slice(start, end)] : []),
      ...chars.slice(end).map(char => [char])
    ];
    split.forEach((group, g) => {
      const parts = [];
      for (const { char, href, mail } of group) {
        const last = parts.at(-1);
        if (last && last.href === href && last.mail === mail) last.text += char;
        else parts.push({ text: char, href, mail });
      }
      const text = parts.map(part => part.text).join('');
      const key = text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      const hold = group.some(char => char.hold);
      words.push({
        parts,
        text,
        key,
        hold,
        heft: heftOf(key),
        weight: hold ? HOLD : (PRONE[key] ?? 1),
        after: g < split.length - 1 ? '' : r < runs.length - 1 ? ' ' : ''
      });
    });
  });

  return words;
}

/** Which word leaves first, second, and so on, as indexes into `words`. */
export function fallOrder(words, random = Math.random) {
  return words
    .map((word, index) => ({ index, rings: -Math.log(1 - random()) / word.weight }))
    .sort((a, b) => a.rings - b.rings)
    .map(entry => entry.index);
}

/** When each of `count` words leaves, in milliseconds from arrival. */
export function fallTimes(count, random = Math.random) {
  if (count <= 0) return [];

  const first = FIRST_FALL + random() * FIRST_SPREAD;
  if (count === 1) return [FALL_SPAN];

  const curve = Array.from({ length: count }, (_, k) => (k / (count - 1)) ** (1 / GATHER));
  const gaps = curve.slice(1).map((at, k) => (at - curve[k]) * (1 - UNEVEN / 2 + random() * UNEVEN));
  const total = gaps.reduce((sum, gap) => sum + gap, 0);

  const times = [first];
  for (const gap of gaps) times.push(times.at(-1) + (gap / total) * (FALL_SPAN - first));
  times[times.length - 1] = FALL_SPAN;
  return times;
}

// A word keeps all of its ink the whole way down and leaves by going off the
// foot of the screen. It was first drawn fading as it fell, giving out over
// the land, and the poet did not like the fade: a word that dissolves has
// been rubbed out, and these have come unstuck.
//
// It falls through air, the way a leaf does, not through a vacuum. The first
// version dropped each word as a stone does — distance going as the square of
// time — and spun it as it went, and the poet asked for leaves instead: rocking
// slightly back and forth, as though meeting fluid mechanics. So a word comes
// up to its own falling speed and holds it, as drag allows; it swings from
// side to side as it goes, tilting with the swing and lifting a little at
// each end of it, like a pendulum's bob on its arc; and how much it does all
// of that depends on what it weighs. A heavy word reaches a higher speed and
// takes longer to reach it, so it falls faster and nearer to straight; a
// light one is caught by the air at once and rocks its way down. The motion
// is worked out here and sampled into keyframes, because no easing curve
// can describe a path that goes from side to side.
//
// Then the poet asked for it less predictable and more dynamic. A single
// steady sway is a metronome, and every word was keeping time with every
// other. Real air is not even, so the rhythm of the swing, how wide it goes,
// how fast the word sinks and which way the breeze is pushing all wander now,
// each on its own slow random curve: a word glides out wide, dives, swings
// tight, is pushed aside. Now and then the air lets go of it altogether and it
// turns over — a light word often, a heavy one hardly ever — dropping faster
// while it tumbles and coming out of it rocking again, sometimes upside down.
// Working loose varies too: one, two or three wobbles before it lets go.

// Milliseconds between sampled keyframes of a fall; the browser draws straight
// lines between them, and at this spacing a swing, and even a tumble, reads
// as a curve.
const FRAME = 40;
// How long the rocking takes to build once the word has let go.
const SETTLE = 350;

const round = (value, places = 2) => Math.round(value * 10 ** places) / 10 ** places;
const transform = ({ x, y, angle }) => `translate(${round(x)}px, ${round(y)}px) rotate(${round(angle)}deg)`;

/**
 * A slow random curve between -1 and 1: a fresh value every `spacing`
 * milliseconds, eased from one to the next, so it wanders without jerking.
 * Values are drawn as they are needed, from the same `random` as everything
 * else, so a fall is still one draw from one stream.
 */
function wander(random, spacing) {
  const knots = [];
  return t => {
    const i = Math.floor(t / spacing);
    while (knots.length <= i + 1) knots.push(random() * 2 - 1);
    const ease = (1 - Math.cos(Math.PI * (t / spacing - i))) / 2;
    return knots[i] + (knots[i + 1] - knots[i]) * ease;
  };
}

/**
 * One word's fall, `drop` pixels down, for a word `width` by `height` that
 * weighs `heft` (see `heftOf`). First it works loose — tilts on the corner it
 * is still stuck by, settles back, tilts further, once or a few times — and
 * then it goes, turning about its own middle as it rocks down through the air.
 *
 * Everything turns about the word's middle (`origin`), and the working loose
 * is written as a turn about the middle plus the shift that makes it a turn
 * about the corner, so the word does not jump when it lets go. `loosen` is
 * how long the working loose takes, in milliseconds.
 */
export function fallMotion(drop, { width = 60, height = 18, heft = 1 } = {}, random = Math.random) {
  const side = random() < 0.5 ? -1 : 1;
  const vary = () => 0.8 + random() * 0.4;

  const sag = side * (1.5 + random() * 3);
  const wobbles = 1 + Math.floor(random() * 3);
  const loosen = 900 + wobbles * 300 + random() * 500;

  const light = heft ** -0.5;
  const time = 155 * Math.sqrt(drop) * heft ** -0.4 * vary();
  const tau = time * Math.min(0.5, 0.2 + 0.1 * heft);
  const period = 950 + random() * 450;
  const swing = Math.min(40, 15 * heft ** -0.6 * vary());
  const rock = Math.min(18, 8 * light * vary());
  const lean = side * random() * 6 * light;
  const drift = side * random() * 30 * light;
  const breeze = 12 * light * vary();

  // The air, unevenly: how fast the swing goes, how wide, which way the
  // breeze pushes, how quickly the word sinks, and where its tilt settles.
  const tempo = wander(random, 500 + random() * 400);
  const reachOut = wander(random, 700 + random() * 500);
  const gust = wander(random, 1200 + random() * 800);
  const glide = wander(random, 600 + random() * 400);
  const settle = wander(random, 1500);

  // The odd tumble: a whole turn, or now and then half of one, so the word
  // comes out of it upside down.
  const tumbles = random() < Math.min(0.5, Math.max(0.05, 0.35 * (light - 0.4)));
  const tumbleAt = time * (0.2 + random() * 0.45);
  const tumbleFor = 450 + random() * 450;
  const tumbleTurn = (random() < 0.5 ? -1 : 1) * (random() < 0.3 ? 180 : 360);
  const tumbleDrop = (30 + random() * 50) * light;

  // The corner it hung by, measured from the middle: left or right end, 80%
  // of the way down. Stuck by its left corner the right end sags, which is
  // clockwise.
  const hinge = { x: (side > 0 ? -width : width) / 2, y: height * 0.3 };
  const aboutHinge = (angle, dy = 0) => {
    const r = (angle * Math.PI) / 180;
    return {
      x: hinge.x - (hinge.x * Math.cos(r) - hinge.y * Math.sin(r)),
      y: hinge.y - (hinge.x * Math.sin(r) + hinge.y * Math.cos(r)) + dy,
      angle
    };
  };

  // Drag: the distance fallen by time t, for something that comes up to a
  // steady speed over `tau`, scaled so the fall ends `drop` down — plus
  // enough to clear the window however the word is turned (it can turn right
  // over) and however high its last swing has lifted it.
  const reach = t => t - tau * (1 - Math.exp(-t / tau));
  const depth = drop + swing * 0.42 + width / 2 + 4;

  const duration = Math.round(loosen + time);
  const at = t => round(t / duration, 4);
  const release = aboutHinge(sag * 1.25, 2);

  const keyframes = [{ offset: 0, transform: transform(aboutHinge(0)), easing: 'ease-in-out' }];
  const marks = 2 * wobbles;
  for (let k = 1; k <= marks; k += 1) {
    const grown = k / marks;
    const angle = sag * (k % 2 ? 0.55 + 0.45 * grown : 0.25 + 0.35 * grown);
    keyframes.push({
      offset: at((loosen * k) / (marks + 1)),
      transform: transform(aboutHinge(angle, 0.5 + grown)),
      easing: 'ease-in-out'
    });
  }
  keyframes.push({ offset: at(loosen), transform: transform(release) });

  // Walk the fall once to find where the wandering air takes it, then scale
  // the sinking so that, however it glided and dived, it ends clear.
  const steps = Math.max(2, Math.ceil(time / FRAME));
  const path = [];
  let phase = random() * Math.PI * 2;
  let sunk = 0;
  let before = 0;
  for (let step = 1; step <= steps; step += 1) {
    const t = (time * step) / steps;
    const dt = t - before;
    before = t;
    phase += ((2 * Math.PI) / period) * (1 + 0.5 * tempo(t)) * dt;
    sunk += dt * (1 + 0.45 * glide(t));
    const q = tumbles ? Math.min(1, Math.max(0, (t - tumbleAt) / tumbleFor)) : 0;
    const over = q * q * (3 - 2 * q);
    path.push({ t, phase, sunk, over, width: swing * (0.8 + 0.55 * reachOut(t)) * (1 - 0.8 * Math.sin(Math.PI * q)) });
  }

  for (const [step, { t, phase: p, sunk: s, over, width: wide }] of path.entries()) {
    const grow = 1 - Math.exp(-t / SETTLE);
    const turn = Math.sin(p);
    const settled = lean + 4 * light * settle(t);
    keyframes.push({
      offset: step === path.length - 1 ? 1 : at(loosen + t),
      transform: transform({
        x: release.x + drift * (t / time) + breeze * gust(t) * grow + wide * grow * turn,
        y: release.y + depth * (reach(s) / reach(sunk)) - 0.3 * wide * grow * turn * turn + tumbleDrop * over,
        angle:
          release.angle +
          (settled - release.angle) * (1 - Math.exp(-t / 600)) -
          rock * (wide / swing) * grow * turn +
          tumbleTurn * over
      })
    });
  }

  return { origin: '50% 50%', duration, loosen, keyframes };
}

/**
 * The clock. Calls `fall(index)` for each word at its time, counting only
 * time the page is actually on screen. `pace` is for looking at it in
 * development and is 1 everywhere else.
 */
export function createFall({ words, fall, pace = 1, random = Math.random }) {
  const order = fallOrder(words, random);
  const times = fallTimes(order.length, random);
  let next = 0;
  let elapsed = 0;
  let since = 0;
  let timer = 0;

  function ring() {
    timer = 0;
    elapsed = times[next];
    fall(order[next]);
    next += 1;
    run();
  }

  function run() {
    if (timer || next >= order.length || document.hidden) return;
    since = performance.now();
    timer = setTimeout(ring, Math.max(0, (times[next] - elapsed) / pace));
  }

  function hold() {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    elapsed += (performance.now() - since) * pace;
  }

  function onVisibility() {
    if (document.hidden) hold();
    else run();
  }

  document.addEventListener('visibilitychange', onVisibility);
  run();

  return {
    stop() {
      hold();
      next = order.length;
      document.removeEventListener('visibilitychange', onVisibility);
    }
  };
}
