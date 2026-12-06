/**
 * Where each page ends.
 *
 * Every page on the site closes on a horizon: the paper above it turns into
 * sky, and the dark band below it turns into ground. The photographs are
 * public-domain landscapes — Ansel Adams's National Parks series for the
 * Department of the Interior, Le Gray's seas, Steichen's pond, Watkins and
 * O'Sullivan — and sources, rights and crops are recorded in
 * public/horizons/README.md. Every one has been through
 * scripts/prepare-horizon.js, so they read as one roll of film.
 *
 * A poem's horizon is its own and does not change, the way its plate and its
 * hand do not. It is chosen by eye, not dealt, and the rule the folio keeps
 * holds here too: nothing that names the poem's objects back to it. The poem
 * that asks for water is given a dry valley.
 *
 * The opening and the index draw one at random on each visit — the same
 * licence the name page's corner word has, because neither is a poem.
 *
 * `line` is where the horizon sits in the file, as a share of its height:
 * where the ground stops, or the sea meets the sky, or a range of mountains
 * stands on its valley. A wide screen sees a thin band of the photograph and
 * a phone sees nearly all of it, and HorizonBand.vue puts the line at the
 * same height in the band either way, so the sky always has room to dissolve
 * above it and the ground always reaches the footer below.
 *
 * `paper` marks a clear sky that scripts/prepare-horizon.js has lifted to the
 * paper (`--lift`), so the land meets the page directly; HorizonBand.vue gives
 * those a short dissolve, since there is no sky left to dissolve, and prints
 * them without the contrast that greys the rest. It is chosen by eye. A sky of
 * cloud, storm, sea or night keeps its tone and the long dissolve, because
 * lifting it leaves the darker clouds standing on bare paper as smudges, and
 * so does a summit of snow against grey, which goes to paper with the sky:
 * that is why The Carpenter's Tetons are not lifted when Jackson Lake's are.
 * Nor is a tree standing against the sky with light through its branches:
 * every gap goes to paper, and Watkins's pine above the Merced came out
 * flecked white from top to foot.
 */
export const HORIZONS = {
  'steam-cove':       { line: 0.78 },
  'white-pass':       { line: 0.60 },
  'rain-field':       { line: 0.12, paper: true },
  'firehole':         { line: 0.28, paper: true },
  'geyser-pool':      { line: 0.40 },
  'canyon-rim':       { line: 0.10, paper: true },
  'teton-lake':       { line: 0.58, paper: true },
  'glacier-cloud':    { line: 0.85 },
  'barren-range':     { line: 0.45, paper: true },
  'owens-valley':     { line: 0.32, paper: true },
  'rac-lake':         { line: 0.50, paper: true },
  'st-marys':         { line: 0.88 },
  'signal-mountain':  { line: 0.66 },
  'fishing-cone':     { line: 0.10 },
  'snake-river':      { line: 0.50 },
  'two-medicine':     { line: 0.82 },
  'mount-sheridan':   { line: 0.76 },
  'overflow':         { line: 0.14 },
  'jackson-lake':     { line: 0.42, paper: true },
  'great-wave':       { line: 0.42 },
  'brig':             { line: 0.58 },
  'merced':           { line: 0.50 },
  'pond-moonlight':   { line: 0.32 },
  'sun-normandy':     { line: 0.62 },
  'mediterranean':    { line: 0.63 },
  'solar-ocean':      { line: 0.62 },
  'shoshone':         { line: 0.30, paper: true }
};

const POEMS = {
  'the-carpenter': 'signal-mountain',
  gaps: 'mount-sheridan',
  summer: 'glacier-cloud',
  'questions-and-answers': 'barren-range',
  'a-quiet-family': 'brig',
  'love-outside-poems': 'rain-field',
  'the-dinner-party': 'steam-cove',
  'mother-dreams-in-half-light': 'pond-moonlight',
  'in-of': 'geyser-pool',
  mercy: 'canyon-rim',
  'new-orleans': 'solar-ocean',
  'circling-figures': 'firehole',
  'the-horse': 'white-pass',
  brahmanda: 'sun-normandy',
  'thuragnosia-parable-of-the-man-blind-to-doors': 'shoshone',
  'old-man-at-dinner': 'jackson-lake',
  'the-economy': 'overflow',
  'musician-s-daughter': 'st-marys',
  'the-gesture': 'two-medicine',
  'talking-to-waiter': 'owens-valley',
  'my-mentorship-problem': 'snake-river',
  song: 'mediterranean',
  'the-tailors': 'merced',
  'home-alone': 'teton-lake',
  humility: 'rac-lake',
  atlas: 'great-wave'
};

// The page that is not here gets the one horizon no poem has: a lake with
// nothing on it but a cone of rock, and nobody fishing.
const NOT_HERE = 'fishing-cone';

function entry(name) {
  const horizon = HORIZONS[name];
  return horizon
    ? { name, src: `/horizons/${name}.webp`, line: horizon.line, paper: Boolean(horizon.paper) }
    : null;
}

export function horizonForPoem(path) {
  return entry(POEMS[path]);
}

export function horizonForVisit(random = Math.random) {
  const names = Object.keys(HORIZONS);
  return entry(names[Math.floor(random() * names.length)]);
}

export function horizonNotHere() {
  return entry(NOT_HERE);
}

export const poemHorizons = POEMS;
