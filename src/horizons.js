/**
 * Where each page ends.
 *
 * Every page on the site closes on a horizon: the paper above it turns into
 * sky, and the dark band below it turns into ground. The photographs are all
 * public domain or CC0, and sources, rights and crops are recorded in
 * public/horizons/README.md. Every one has been through
 * scripts/prepare-horizon.js, so they read as one roll of film.
 *
 * It began as twenty-seven landscapes, eleven of them mountains, and the poet
 * found it too many mountains. It is broader now and grouped below: water,
 * ground, things seen close (Atget's roots and trunks at Saint-Cloud, Le
 * Gray's path and tree at Fontainebleau, a leaf Talbot laid on his paper),
 * what people built on the line or floated down it (an aqueduct, a rail
 * yard, Muybridge's San Francisco, a log jam), two mountains, and two views
 * from above: a square in snow from a tower, and the earth from the moon. A horizon here is
 * wherever the page meets a surface — a sky line, a forest floor, the base of
 * a trunk — and the band treats them alike.
 *
 * A poem's horizon is its own, the way its plate and its hand are. It is
 * chosen by eye and for the poem: the first assignment kept to the folio's
 * rule that nothing names the poem's objects back to it, and the poet asked
 * for closer matches. So the match is by theme rather than by inventory — an
 * echo the poem has to be read to hear. Summer, which sings "This land is your
 * land", ends on Lange's tractored-out farm of 1938; My Mentorship Problem,
 * whose mentor reaches for Goethe, ends on Vesuvius, which Goethe climbed
 * three times; The Carpenter, whose children might one day be "only stock in
 * the back", on a river jammed with cut logs; Brahmanda, which ends the world on an egg, on the
 * earth rising over the moon. Nothing in a band illustrates a line.
 *
 * The index draws one at random on each visit, and the opening draws from
 * the still waters in OPENING — the same licence the name page's corner word
 * has, because neither is a poem.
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
 * so does a summit of snow against grey, which goes to paper with the sky
 * (the Tetons from Signal Mountain lost theirs on a phone). Nor is a tree
 * standing against the sky with light through its branches: every gap goes
 * to paper, and Watkins's pine above the Merced came out flecked white from
 * top to foot. Both have since left the library.
 *
 * `top` is the highest thing in the file that must be drawn whole, as a share
 * of its height: a summit, the cone of a geyser, the upper edge of a bank of
 * cloud. A laptop's band is too thin to hold both a high summit and the line
 * below it, and seated by the line alone the peaks lost their tips — The
 * Dinner Party's cone and Summer's two peaks both did, and it looked like a
 * mistake rather than a crop. HorizonBand.vue lets `top` win. Measure it by
 * eye, like the line; leave it out where nothing rises far above the line,
 * and never set it near the top of a file whose sky is not lifted: a long
 * dissolve cannot open paper above a photograph, so the band comes down to
 * the top of the file and shows nothing but sky. Home Alone did, with its
 * `top` on the clouds.
 *
 * `edge` marks a horizon cut along its own shapes in the file, by a recipe in
 * scripts/horizon-edges.js, so HorizonBand.vue prints it with no gradient at
 * all. The poet hates an even fade laid over an uneven picture: a level line
 * dissolving Atget's roots read as fog on the forest floor, and Emerson's
 * trees went into a mist that was never in the photograph. An edged horizon
 * gives out where its own picture does — the dark earth reaching highest, a
 * treeline, a run of roofs — and is seated like a paper one, whose top is
 * paper already. A level fade is only right where the picture's own horizon
 * is level: the sea.
 *
 * Where the subject is not a skyline, `line` is the ground it stands on: the
 * wagon's in the Carson dunes, the near bank of the Broads, the forest floor
 * at Fontainebleau. What HorizonBand.vue seats is that, and the rest of the
 * picture dissolves above it.
 */
export const HORIZONS = {
  // Water, and the shores of it.
  'mount-sheridan':    { line: 0.76 },
  'fishing-cone':      { line: 0.10 },
  'overflow':          { line: 0.14 },
  'jackson-lake':      { line: 0.42, top: 0.18, paper: true },
  'geyser-pool':       { line: 0.40 },
  'broads-river':      { line: 0.62, edge: true },
  'rushy-shore':       { line: 0.32, top: 0.03 },
  'pond-moonlight':    { line: 0.32 },
  'great-wave':        { line: 0.42 },
  'brig':              { line: 0.58 },
  'sun-normandy':      { line: 0.62 },
  'mediterranean':     { line: 0.63 },
  'solar-ocean':       { line: 0.62 },

  // Ground: plains, fields, sand, rock.
  'tractored-out':     { line: 0.32, top: 0.16, paper: true },
  'cotton-field':      { line: 0.67, paper: true },
  'carson-dunes':      { line: 0.66 },
  'rain-field':        { line: 0.17, top: 0.01, paper: true },
  'canyon-rim':        { line: 0.10, top: 0.05, paper: true },
  'shoshone':          { line: 0.30, top: 0.1, paper: true },
  'steam-cove':        { line: 0.78, top: 0.55 },
  'firehole':          { line: 0.28, top: 0.05, paper: true },
  'carnac':            { line: 0.27, paper: true },
  'vesuvius':          { line: 0.72 },
  'inscription-rock':  { line: 0.97, top: 0.03, edge: true },

  // Close to: trees, bark, roots, a path under them.
  'saint-cloud-trunk': { line: 0.26 },
  'saint-cloud-roots': { line: 0.50, edge: true },
  'sandy-path':        { line: 0.60 },
  'tree-in-mist':      { line: 0.42 },
  'talbot-leaf':       { line: 0.97, top: 0.42, edge: true },

  // What people built on the line.
  'aqua-claudia':      { line: 0.32, top: 0.13, paper: true },
  'hand-of-man':       { line: 0.50 },
  'san-francisco':     { line: 0.42, edge: true },
  'log-jam':           { line: 0.44, top: 0.36, edge: true },

  // Mountains, kept to a few.
  'barren-range':      { line: 0.45, top: 0.17, paper: true },
  'owens-valley':      { line: 0.32, paper: true },

  // From above: a square in snow seen from a tower, and the earth seen from
  // the moon.
  'madison-square':    { line: 0.60, top: 0.24, edge: true },
  'earthrise':         { line: 0.35, top: 0.12, paper: true }
};

const POEMS = {
  'the-carpenter': 'log-jam',
  gaps: 'mount-sheridan',
  summer: 'tractored-out',
  'questions-and-answers': 'barren-range',
  'a-quiet-family': 'carnac',
  'love-outside-poems': 'rain-field',
  'the-dinner-party': 'steam-cove',
  'mother-dreams-in-half-light': 'pond-moonlight',
  'in-of': 'geyser-pool',
  mercy: 'canyon-rim',
  'new-orleans': 'solar-ocean',
  'circling-figures': 'madison-square',
  'the-horse': 'carson-dunes',
  brahmanda: 'earthrise',
  'thuragnosia-parable-of-the-man-blind-to-doors': 'aqua-claudia',
  'old-man-at-dinner': 'jackson-lake',
  'the-economy': 'san-francisco',
  'musician-s-daughter': 'sun-normandy',
  'the-gesture': 'inscription-rock',
  'talking-to-waiter': 'owens-valley',
  'my-mentorship-problem': 'vesuvius',
  song: 'talbot-leaf',
  'the-tailors': 'cotton-field',
  'home-alone': 'broads-river',
  humility: 'rushy-shore',
  atlas: 'saint-cloud-roots'
};

// The opening draws from still water. A name and a paragraph sit over it and
// the corner word stands in its sky, and a mountain rising into that sky put
// the word on top of the land; a lake, a calm sea or a slow river keeps the
// land down at the line and the sky open. Chosen by eye on laptop and phone.
const OPENING = [
  'mount-sheridan',
  'fishing-cone',
  'overflow',
  'brig',
  'sun-normandy',
  'mediterranean',
  'geyser-pool'
];

// The page that is not here gets the one horizon no poem has: a lake with
// nothing on it but a cone of rock, and nobody fishing.
const NOT_HERE = 'fishing-cone';

function entry(name) {
  const horizon = HORIZONS[name];
  return horizon
    ? {
        name,
        src: `/horizons/${name}.webp`,
        line: horizon.line,
        top: typeof horizon.top === 'number' ? horizon.top : null,
        paper: Boolean(horizon.paper),
        edge: Boolean(horizon.edge)
      }
    : null;
}

export function horizonForPoem(path) {
  return entry(POEMS[path]);
}

export function horizonForVisit(random = Math.random) {
  const names = Object.keys(HORIZONS);
  return entry(names[Math.floor(random() * names.length)]);
}

export function horizonForOpening(random = Math.random) {
  return entry(OPENING[Math.floor(random() * OPENING.length)]);
}

export function horizonNotHere() {
  return entry(NOT_HERE);
}

export const poemHorizons = POEMS;
export const openingHorizons = OPENING;
