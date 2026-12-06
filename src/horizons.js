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
 * `fade` is how its sky gives out into the paper, and like the horizon it
 * belongs to the photograph and does not change. A gradient alone is too
 * clean, a screen effect rather than something that happened to a print, so
 * most of them come apart some other way (scripts/prepare-fades.js makes the
 * masks): Adams's skies break up into grain, the way a thin exposure does; the
 * wet-plate and pictorialist prints — Watkins, O'Sullivan, Steichen, two of
 * Le Gray's — end on a hand-brushed edge, and so does Adams's corn field in
 * the rain; three more of Le Gray's seas fade in the steps of a test strip,
 * since he was a printer before anything else; and
 * the calm Adams lakes and ranges keep the plain gradient, which is still
 * right where there is nothing in the sky to break up.
 */
export const HORIZONS = {
  'steam-cove':       { line: 0.78, fade: 'grain' },
  'white-pass':       { line: 0.60, fade: 'grain' },
  'rain-field':       { line: 0.12, fade: 'brush' },
  'firehole':         { line: 0.28, fade: 'grain' },
  'geyser-pool':      { line: 0.40, fade: 'grain' },
  'canyon-rim':       { line: 0.10, fade: 'grain' },
  'teton-lake':       { line: 0.58, fade: 'smooth' },
  'glacier-cloud':    { line: 0.85, fade: 'smooth' },
  'barren-range':     { line: 0.45, fade: 'grain' },
  'owens-valley':     { line: 0.32, fade: 'smooth' },
  'rac-lake':         { line: 0.50, fade: 'smooth' },
  'st-marys':         { line: 0.88, fade: 'smooth' },
  'signal-mountain':  { line: 0.66, fade: 'smooth' },
  'fishing-cone':     { line: 0.10, fade: 'grain' },
  'snake-river':      { line: 0.50, fade: 'grain' },
  'two-medicine':     { line: 0.82, fade: 'smooth' },
  'mount-sheridan':   { line: 0.76, fade: 'smooth' },
  'overflow':         { line: 0.14, fade: 'grain' },
  'jackson-lake':     { line: 0.42, fade: 'grain' },
  'great-wave':       { line: 0.42, fade: 'brush' },
  'brig':             { line: 0.58, fade: 'brush' },
  'merced':           { line: 0.50, fade: 'brush' },
  'pond-moonlight':   { line: 0.32, fade: 'brush' },
  'sun-normandy':     { line: 0.62, fade: 'steps' },
  'mediterranean':    { line: 0.63, fade: 'steps' },
  'solar-ocean':      { line: 0.62, fade: 'steps' },
  'shoshone':         { line: 0.30, fade: 'brush' }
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

export const FADES = ['smooth', 'grain', 'brush', 'steps'];

// Where a repeating fade starts across the band, so two horizons that share
// one do not come apart in the same pattern. Fixed per name, like the rest.
function shift(name) {
  let hash = 2166136261;
  for (const char of name) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) % 900;
}

function entry(name) {
  const horizon = HORIZONS[name];
  if (!horizon) return null;
  return { name, src: `/horizons/${name}.webp`, line: horizon.line, fade: horizon.fade || 'smooth', shift: shift(name) };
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
