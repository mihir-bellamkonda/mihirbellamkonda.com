# CLAUDE.md

Guidance for Claude Code working in this repository.

## Project

The poetry site of **Mihir Bellamkonda** (pronouns **they/them** — not he/him; their
published bios use "they"). Live at **https://mihirbellamkonda.com**.

It is a **record**, not a themed collection: a numbered index of poems with venue
and year. Most are published; the rest say *unpublished* where a venue would go. Vue 3 SPA, Vite, real URLs at `/poem/<title>/` with
legacy `#poem/<slug>` links still honoured, markdown poems compiled to JSON at build
time, deployed to GitHub Pages by GitHub Actions.

## Rules that are not negotiable

1. **No line of a poem may be modified.** No coloured lines, no drop caps, no size
   changes, no auto-shrinking. Every line is set identically. Emphasis in a source
   file is the poet's own and stays — the rule is *add nothing here*, not strip what
   they wrote. Emphasis is marked in the markdown, never invented by a component:
   - `*italic*` for **dialogue** — words spoken aloud, always italic and never in
     quotation marks. Only speech reported inside a narrating voice is marked; a
     poem spoken end to end (The Carpenter, The Economy, New Orleans) stays roman,
     because italicising it would italicise the whole poem. *Questions and Answers*
     keeps its roman question against its italic answer; that contrast is the poem.
   - `**bold**` for a **section header** — `1. River`, `2. Player`, `1.`.
     Spectral is self-hosted at 200/300/400 only, so `.verse strong` is 400 against
     the 300 body: a real weight rather than a synthesised bold.
2. **Do not use the word "plates"** anywhere user-facing. Numbers only: `01 / 18`.
3. **No explanatory captions.** The index has no heading and no introductory
   sentence. It gets space instead.
4. The site accent is **dark green**, never rust or red. The asemic inks are a
   separate palette: green recurs like an annotation, rust interrupts it now and then,
   navy is rarer than either, and that order of frequency is fixed.

## Commands

```bash
npm install       # first run
npm run new-poem "Title"  # new poems/NN-Title.md, numbered last, front matter only
npm run poems     # markdown -> src/poems.json
npm run dev       # dev server, localhost:5173
npm run build     # npm run poems && vite build -> dist/
npm run preview   # serve the production build
npm run verify    # unit tests, build, and every release check
```

## Deployment

- Repo `mihir-bellamkonda/mihirbellamkonda.com`, default branch **`trunk`**, not `main`
- `.github/workflows/deploy.yml` runs `npm ci && npm run verify`, uploads `dist/`.
  **`verify`, not `build`** — every check in `scripts/verify-site.js` is a deploy
  gate, so a clean build still fails CI if a poem is missing its specimen
  vocabulary or its collage study. Run `npm run verify` before pushing, not
  `npm run build`.
- Pages source is **GitHub Actions**; custom domain set, Enforce HTTPS on
- `public/CNAME` must stay in `public/` — Vite copies `public/` into `dist/`, and
  `dist/` is the artifact. A root-level CNAME never reaches the published site.
- `vite.config.js` base must stay `/`. A project subpath 404s every asset and the
  page renders blank.
- **Every built page carries a Content-Security-Policy**, as a meta tag, because
  Pages cannot set headers. `vite.config.js` adds it at build time only, so the
  dev server is left alone, and `build-pages.js` copies the head into every
  shell. Scripts are `'self'` plus one hash: the 404's single
  inline line, which lives in `NOT_HERE_SCRIPT` in `vite.config.js` and is
  imported by `build-pages.js`, so the line and its hash cannot drift apart.
  Edit that line anywhere else and the 404 stops knowing it is a 404. Inline
  styles stay allowed, because Vue binds them. `frame-ancestors` cannot be set
  from a meta tag and is not attempted. `verify` fails a page without it.
- Every workflow checks out with `persist-credentials: false`; none of them
  pushes, so none of them needs the token left on disk.
- A failed build does not deploy, so the live site survives a bad push. **But check
  the rendered page in a browser, not just the Actions status** — the multi-line
  emphasis bug passed the build and was only visible on screen.
- Run `npm run test:browser` after `npm run verify` for desktop/phone checks.
  Deployment gates on both, checks the exact live release afterward, and runs
  publisher checks. The separate live workflow repeats checks weekly. Details
  and failure handling: `docs/release-checks.md`.
- Titles automatically write once per tab session, with no replay control.
  Reduced motion always shows the type.

## Structure

```
poems/*.md                        source poems, filename sets order
withdrawn/*.md                    poems taken out of the book; gitignored, local only
docs/withdrawn.md                 what each withdrawn poem had, and how to bring one back
scripts/build-poems.js            markdown -> src/poems.json (slug, path, url)
scripts/build-pages.js            static HTML shell per poem + sitemap.xml
src/asemic.js                     the mark generator
src/App.vue                       routing: /poem/<path>/, /poems/, legacy #index and #poem/<slug>
src/components/
  AboutPage.vue                   opening: name, bio, link in
  PoemsListPage.vue               the index
  PoemPage.vue                    one poem
  AsemicMarks.vue                 canvas wrapper around asemic.js
  SpecimenCollage.vue             the folio: sheets, imagery, returned title
  SpecimenVocabulary.vue          a poem's four words, in the margin
  FooterNav.vue                   the dark band
  HorizonBand.vue                 the landscape every page ends on
src/collage-studies.js            which found material sits under which poem
src/specimen-vocabulary.js        the curated four words per poem
src/horizons.js                   which landscape ends which page, and where its horizon sits
src/bio.js                        the opening paragraph, in pieces
src/falling-bio.js                when and in what order the bio's words come off
src/style.css                     design tokens only
scripts/prepare-plate.js          a found photograph -> a plate, in the house treatment
scripts/prepare-horizon.js        a found landscape -> a horizon, in the house treatment
scripts/horizon-edges.js          each edged horizon's own edge, as a recipe
scripts/verify-site.js            production checks; `npm run verify`
public/collage/                   collage imagery, with sources and rights
public/horizons/                  the horizons, with sources and rights
```

`src/poems.json` and `dist/` are generated and gitignored. Do not edit or commit them.

## Poem files

```markdown
---
title: "Poem Title"
subtitle: "For L.H."                 # optional, shown as a dedication
date: 2024-10-15
published_in: "Bluestem Magazine"    # optional
external_url: "https://..."          # optional
catalogue: 19                        # optional, see below
---

The poem. Blank lines separate stanzas.
*Emphasis is the poet's own* and may span line breaks.
```

**The catalogue number is not the position.** The margin number (`01 / 21`) is where
a poem sits in the book and changes whenever the order does. The plate's `MB / NN` is
the number it was accessioned under and should not. It defaults to the digits the
filename starts with; a poem that moves to a different place in the book keeps its
number by naming `catalogue:` in the front matter. Gaps is first in the book and
MB / 25 on its plate. A withdrawn poem keeps its number too, and gets it back if it
returns.

**Capitalisation.** A line begins with a capital only when it begins a sentence.
A line that continues a sentence — across a line break or a stanza break — starts
lowercase. `I` and proper nouns keep their capitals wherever they fall, and a line
after a `**section header**` starts a sentence. The house style was applied across
the book in 2026; if a poem arrives capitalised line by line, ask before changing it,
because it is the poet's text and only they standardise it.

`build-poems.js` emits a `stanzas` array: stanzas of lines, each line a complete HTML
fragment. Emphasis is tracked **across the whole stanza** and closed and reopened at
each line break, because their italics often span several lines. Parsing line by line
leaves an unclosed asterisk on every line and prints the asterisks literally.

## Design

Bone `#F0EFEA` ground, graphite `#22211F` ink, deep green `#1F4A34` accent, against a
second band `#1C1B1A`. Dark mode is a **negative, not a dimming** — the two bands
trade places. All colour lives in `src/style.css` as tokens; components never
hard-code a colour.

**The neutrals were cooled in December 2026.** The poet found the whole tone
a bit too sepia — bone, graphite and the grey photographs multiplied into
them all leaned brown. Every neutral token, in both themes, kept its OKLCH
lightness and hue and lost half its chroma (bone went from 0.012 to 0.006),
so no contrast moved and the paper is still faintly warm rather than grey.
The accents and the asemic inks were left alone. Three copies live outside
the stylesheet and moved with it: the favicon's ground, the social cards in
`build-social-images.js`, and the printed index rules in `PoemsListPage.vue`.

Faces: **Sorts Mill Goudy** display, **Spectral** verse, **Sligoil Micro** for the
small catalogue chrome.

**Sorts Mill Goudy ships one weight and no bold.** Barry Schwartz's revival of Goudy
Oldstyle has a 400 roman and a 400 italic, and nothing else — there is no 600 and no
700. Every display rule is therefore set at 400, where it used to be 300 under
Cormorant, and that change of weight is most of what the swap did to the page. Do not
set a heavier `font-weight` on a display element: the browser will not find a face and
will smear the outlines into a synthetic bold instead, which is the same reason
`.verse strong` is a real 400 against the 300 body rather than a `bold`. If a heavier
display face is ever wanted, it has to be a different family, not a heavier number.

The display face was Cormorant Garamond until September 2026, drawn at 300 and very
fine; the poet asked for something thicker. Goudy set most of the twentieth century's
American poetry and carries its own oddities — the upturned ear on the g, the diamond
dots, serifs that never sit quite flat. Four files against Cormorant's six, and 83.5kB
against 184.6kB.

The chrome was IBM Plex Mono until September 2026 and was
changed because Plex is IBM's corporate face and has become the default voice of
developer tooling — it read as software rather than as a book. Sligoil's Micro cut is
drawn specifically for type set very small, which is the whole of what the slot does:
nothing in the chrome is larger than 0.64rem. It is by Ariel Martín Pérez at Velvetyne,
SIL OFL, self-hosted like the rest. Licences for all three families are in
`public/fonts/OFL.txt`, which the OFL requires to travel with the fonts.

The poem page is two columns — number, title, dedication and provenance in a left
margin, verse pushed right. Each verse line is its own block with a hanging indent, so
a wrapped line reads differently from a break the poet made. This replaced a
`fitPoemToWidth()` routine that shrank the type until the longest line fit; do not
reintroduce anything like it.

**Prose begins at the margin.** That hanging indent is there to tell a line the poet
broke from one the browser wrapped, which is the form itself in verse and meaningless
in prose, where every break belongs to the browser. Atlas was being set with a 1.4em
indent on every line after the first, so a paragraph read as a verse line overflowing
six times. `build-poems.js` marks a poem `prose` when any of its lines runs past 120
characters — one poem does, and it is the prose one — and `.verse.prose` and
`.static-prose` drop the indent in the app and in the no-JavaScript copy. This is not
an exception to rule 1: nothing about how a *line* is set changes, and the poem keeps
the same size, weight and face as every other. There is no front-matter flag to keep
in step, so a prose poem dropped in `poems/` is set correctly with nothing else
edited. The threshold is deliberately a separate constant from the one `asemic.js`
breaks paragraphs at — one decides typesetting and the other how the hand writes —
and neither should start depending on the other.

## The marks

`src/asemic.js` generates writing with the shape of writing and no words in it.

- Every mark comes from a **real poem's line and word structure**, so the illegible
  column is genuinely a poem rendered unreadable.
- The column beside a poem draws the **next poem in sequence**, wrapping at the end.
- **Seeded from the slug**, so a poem's signature is identical on every load for every
  reader. Never make it random per visit.
- **There are two hands, and `HAND` at the top of `asemic.js` picks one.** Change
  that one word to `plain` and every mark on the site goes back to what it was
  before the notebook photographs: forward lean, narrow, angular, lifting the pen
  on 45% of letters. It is not a reader's choice and has no interface. It exists
  because a hand can be more faithful and less beautiful at once, and that is a
  judgement to make by looking rather than by reading a diff. Everything the
  photographs changed lives in one profile per hand, `HANDS`, so the two can be
  compared honestly — including `units`, below.
- Ten lowercase forms are **traced from the photographs** rather than described.
  The first six are:
  `b` is a numeral 6 (the stem sweeps down and left and closes a bowl at the foot),
  `e` is a small flat angular epsilon whose crossbar comes first, `g` drops almost
  straight and turns left into a flat tail, `w` is two round valleys with a low
  middle and both ends rising, `s` is a round S, and **`th` can be one gesture** — a
  modest crossed stem and then a single low shoulder, the h losing its ascender
  entirely. The four additions are listed below. Twenty-one capitals were
  added from the 7 September samples; the remaining forms stay described.
- **r, v, x and z are traced, and the q's tail is fixed.** All four of the first
  were falling through to the hump branch and coming out as the same broad arch
  as an n, so *over*, *vixen* and *zigzagged* were written with no v, no x, no z
  and no r in them. From the 3 September sheet: the r is barely a letter, a short
  stem with a small arm; the v is angular where nearly everything else in this
  hand is round; the x is two crossed strokes; the z has a flat top and a flat
  foot. The q was drawing the generic descender, which hooks left at the bottom —
  on the page (*quiet*, *quarry* twice) the tail goes straight down and stops.
  There is no lowercase j anywhere on the sheet, so it is still described.
- **Punctuation and figures are their own marks.** Everything that was not a to
  z fell through to the hump branch, so every comma on the site was a small arch
  — and a full stop, a question mark and an em-dash were the *same* arch as each
  other, all three coming out 22 by 25 and indistinguishable. They have their own
  forms now, from the page: a comma is a tick under the line, a colon two marks,
  a question mark a hook standing over a dot, a bracket a tall thin curve, and
  the dash runs very long, nearer a strike-out than an em-rule — 73 wide against
  a letter's 22. The figures are described rather than traced; what the sheet
  supports is that the 1 has no flag on it and the 4 is open at the top.
- **Twenty-one capitals have notebook-derived gestures:** `A B C D E F G H I
  L M N O P Q R S T U W Y`. The 7 September title pages and neighbour pairs
  supply the references. T has its long right-reaching bar and a low h in
  `The`; M has rounded valleys and a low exit, while W rises at the right;
  D and O are broad bowls; A has a low bar; I has two unequal end bars.
  Every sampled capital uses its own gesture. `steady` shortens secondary
  strokes rather than replacing the whole capital with the generic shape.
  Lowercase `steady: 0.315` and the existing legibility gate are unchanged.
  J/K/V/X/Z retain the generic capital fallback. Capital Th and R/V/X/Z/Q
  cannot enter lowercase shortcuts. See `docs/notebook-capitals.md`.
- **Capital height remains a taste setting at 1.78 plus seeded variation.**
  A local dot-grid rectification of the 7 September practice pairs used 133
  inlier dots, with a 1.23px RMS residual at a 2000px image width. That corrects
  perspective in the sampled region, but it does not make the exercises and
  flowing titles share one x-height. No new global ratio is claimed.
- **Measuring this hand letter by letter has now failed three times**, and the
  fourth attempt should not be made without a different method. Guessed column
  bands catch ascenders and descenders and give capital ratios from 0.72 to 1.38.
  Column-gap segmentation merges joined letters — sixteen components for
  twenty-four glyphs, one of them 414px wide with `Mond` fused into it. And
  steepest-edge detection on the row profile returns x-heights of 67, 142, 68 and
  18 pixels for four lines of the same hand. What would actually be needed is
  connected-component analysis that can cut touching glyphs. Until then the
  x-height, ascender and descender profile stays untrusted and nothing is tuned
  from it.
- **The t is not an ascender.** It stands about one and a half x-heights where h,
  l, d, b and k run to nearly three — `soft`, `Most`, `futures` and `Fantasy` all
  show it barely clearing the letters beside it. Drawing it at full ascender
  height is what made it read as a stem with a hump next to it rather than as a
  crossed stroke; the poet's own description is that their t is a regular t, or
  at speed closer to a plus. The bar crosses high on that short stem, overshoots
  both sides and tilts up to the right.
- **The crossbar is joined to the stem, not laid across it.** The pen reaches
  the foot, runs back up the stem it just drew, and goes straight out into the
  bar without leaving the page. `futures` on the first page is the clearest
  instance and `soft` carries one bar across both the f and the t; the writing
  test of 3 September bears it out across *little*, *attempts*, *still* and
  *flat*. It was one time in three while the shape was being chosen; the poet
  picked the always-joined form off a sheet of six, and `tJoin` is the dial. A joined bar doubles the upper stem and meets it at a junction instead of a
  crossing, which is most of why a written t does not look drawn.
- **The `th` shoulder is a *connecting* stroke and only happens when the h has
  somewhere to go.** Of the seven `th` on the photographed page, the five that run on
  into another letter are all flattened this way — *the*, *that*, *father* — and the
  two that end their word are not: both spellings of *with* keep a full ascender on
  the h, because there is nothing after it to reach for. A word-final `th` is
  therefore never ligatured. How often it happens when it *can* is `ligature`, and
  that number is a taste setting rather than a measurement — the page says almost
  always, the poet says their hand humps less often than that, and on seven samples
  their eye is the better evidence. It ships at 0.3, and the shoulder itself was
  flattened from 0.86-0.98 of the x-height to 0.60-0.68 — at the old height it
  was a full arch and read as a hump rather than as a sweep between two letters.
- **A traced form is what the hand reaches for, not what it always lands on**
  (`steady`). Drawing all six every time made the writing *readable*, which is the
  one thing it must not be — the `e` stopped colliding with the `o`, "the" arrived
  as a shape a reader knows, and whole sentences came back. Rendering each letter
  many times and comparing the shapes, confusable pairs fell from 10 in 190 to 5.
  At `steady` 0.55 that count is exactly what it was before. It shipped at 0.45,
  then 0.35, and is now **0.315** — the poet asked for ten percent less legible
  and this is the dial that means. A test holds the `e`/`o` collision in place,
  and it is the gate that matters: isolated words resolving is normal and always
  has been, a readable sentence is a failure.

  Be careful what a ten percent cut here claims. It removes a tenth of the
  traced forms — only letters whose draw lands in the 3.5-point window between
  the old value and the new one change at all — and the drawing does change,
  measurably: over a hundred and sixty renderings of one line, 5083 strokes and
  53121 points became 5093 and 53088. But the gate's own measure of vowel
  separation does not move at that resolution: e/o sits at 1.055 and e/a at
  1.145 either side of the change. So it is a ten percent cut to the dial, not a
  measured ten percent drop in legibility, and the two are not the same claim.
  The real standard is still the eye.
- Letters **bounce individually** on the baseline, not only line by line, and the
  notebook hand keeps the pen down — it lifts on 16% of letters where the plain one
  lifts on 45%, because a real word runs together.
- **The painter reads the points as curves.** The generator lays down points that
  describe curves, and joining them with straight lines is what made a hand of curves
  come out as a hand of angles — every shoulder arrived as a corner. `drawStroke()`
  now runs a quadratic between the midpoints of each pair of segments, with the point
  they share as its control. The generator is untouched. A quadratic stays inside the
  triangle of its own control points, so a mark still cannot leave the box its points
  sat in, and the single-line regression test holds by construction.
- **The lean is backward.** A flat-on photograph of the notebook (2 September 2026),
  rectified against the page's own printed dot grid and checked by the line pitch
  landing on exactly two 5mm squares, reads **−1.15°**. The site leaned forward
  +3.1° for as long as it existed; `slant` is now −0.06.
- **The page furniture.** A notebook is full of second thoughts, so the columns now
  carry them: a word struck out as a tight scribbled blob rather than ruled through,
  a caret with the word it wants squeezed in small above the line, a number ringed
  in the left margin, and an arrow at the foot carrying the sentence over. It is
  held back from a single-line mark — a row signature is twenty-six pixels tall and
  a strike-out on it is a smudge. The plain hand has none of it.
- **`lineUnits()` is a model of the hand's width and does not track the constants.**
  Its coefficients live on each hand as `units`, measured by least squares over the
  whole corpus. **Re-measure whenever a glyph's advance moves.** It went stale once
  already: the width constants moved, this did not, and `fitSize()` went on sizing
  for the old narrow hand. Nothing failed — no test, no build — and every index
  signature was drawn a third too large and clipped. It was only visible in a
  browser. A single line also keeps more of its width margin (0.92, not 0.96) than
  a column does, because it has no wrap to save it.
- **A single row is completed before it is fitted.** The width model is an
  estimate, now re-fitted to `[0.554, 0.942]` over 545 source lines. Wider
  capitals exposed a silent final-word loss: wrapping `My Mentorship` with
  `maxLines: 1` stopped after `My`. Single rows now draw their selected text
  in full, then settle against measured horizontal and vertical ink bounds,
  including nib width, with one uniform scale. Signature excerpt selection
  and title splitting are unchanged; columns keep their wrapping behavior.
- **A paragraph is not a line, and `fitSize()` cannot tell.** It reads the
  longest source line and picks a size that very nearly fills the column with
  it, which is right for verse and ruinous for prose: every poem here was verse
  until Atlas, whose stanzas are paragraphs, so its first "line" is five hundred
  characters where the longest line of verse in the book is eighty-six. The
  fitter shrank the whole page until that paragraph fit across it — capping the
  hand at 3.45 where the median line of the book allows 46 — and the plate came
  out as a band of ink 42 pixels tall in a 620 pixel box, against 245 to 748 for
  every other poem. Nothing failed: the build was clean, all twenty-one tests
  passed, and it was visible only by looking at the plate. `ghost()` now breaks a
  source line over 120 characters into lines of about 80 before the fitter
  measures anything; wrapping at draw time cannot save it, because by then the
  size is already chosen and the paragraph has been made small enough not to
  need wrapping. The threshold is a count of characters rather than a share of
  the box, because a column beside a poem is 300px wide and every line in it
  wraps — what is being identified is not a line too wide for its column but a
  thing too long to be a line at all. Exactly two lines in the corpus are over
  120 and both are Atlas; a test holds the break clear of the longest verse line.
- The hand **scales to the space it is given** — `fitSize()` picks a size so the
  longest line nearly fills the width and the poem fits the height. Stroke weight
  tracks that size; a fixed hairline vanishes once the hand scales up.
- **The width the pen inks at and the speed it writes at are one model.**
  `segmentPace()` charges every segment a duration, its length over `PEN_SPEED`
  multiplied up by `TURN_COST` where the pen has to turn, and both
  `writingPlan()` and the width model read it. They used to be separate: the
  timing had a real account of where the hand slows, and the width model kept
  its own copy of the turn arithmetic with a different coefficient and otherwise
  used direction to decide that downstrokes are heavy. Over a title trace, width
  correlated -0.19 with speed and 0.58 with how far down the page a segment
  pointed. It is now -0.46 against 0.24. Direction still carries a share,
  because a pulled stroke really is heavier than a pushed one and that is
  pressure rather than pace, but it no longer leads.
  **Two traps in measuring it.** Read the correlation over the whole hand: a
  floor of ten points per stroke drops the short marks, which are where the
  sharp turns are, and the same hand then reads -0.11 off a sample with most of
  the slow taken out of it. And read it away from the ends, or the taper answers
  for the pace model.
- **A stroke opens and closes.** `taperEnds()` ramps the plotted width down at
  both ends, in arc length rather than in points, because the generator's points
  are not evenly spaced. That alone changes the shape of an end and not its
  density, since a line laid on the mask reaches the same peak wherever it is
  broader than the ball, so `fadeTip()` takes the ink off as well, through a
  gradient stroked once along the last run rather than segment by segment. At
  title size the last sample of a stroke carried 1.00 of its middle's ink before
  this and carries 0.13 now. Both are gated on width the way the groove is, so
  **the small hand is untouched** and a poem column measures identical before and
  after: a hairline has no taper to give, and fading one only greys it out, which
  is what the ball floor exists to stop. A mark still being written keeps its full
  ink at the tip, because that end is the pen, and the pen is on the paper.
- **The groove follows the normal, and it is not on a counter.** It used to be
  offset in x alone, so on an upright stroke it sat beside the line and on a flat
  one it sat down the middle of it: it lifted 9.3% of the ink from horizontal
  runs against 3.5% from vertical ones, in a hand that is mostly curves and so
  mostly neither. And it ran on `i % 48` counted from the start of every stroke,
  which is not a beat — the median stroke is 37 samples, so most marks never
  reached the end of one turn of the rule and every mark on the site opened with
  the same thirty-two grooved samples. It now runs along the normal, on one side
  of travel the whole way, in runs drawn from a stream seeded off the mark's own
  geometry, and lifts 11.5% against 9.3% by direction. Each run's depth tracks
  the local pace, and that is where value along a line comes from: per-point
  alpha would break the build-once composite, and that composite is the whole
  reason the beads went.
  **To measure any change to it**, difference two renders with `GROOVE` set to
  zero in one. On a curve the inside of the line is darker than the outside
  regardless, and that swamps the groove in any direct reading of the ink.
- **The pen is measured in a browser, not in the tests.** `paintMarks` needs a
  canvas and node has none, so the node tests exercise the geometry and fall
  through to the old painter. The harness that produced every number above is
  `~/Desktop/Junk Drawer/asemic-hand/tools/2026-09-10/` — `pen.mjs` drives
  chromium over a static server and `probe.js` measures in the page; `model.mjs`
  reads the width and time models against each other and needs no browser.
  `perf.mjs` races the current painter against trunk's **in one page**, which is
  the only way to time them: two launches of the same build disagreed by 40%.

- Canvas, never a handwriting font. Ink colour comes from CSS variables so marks
  follow the theme.
- **The write-on is a hand, not a wipe.** `writingPlan()` measures the marks as one
  journey in *time* and `paintProgress()` draws to a point along it, part-way into a
  stroke if that is where the pen is. Revealing whole strokes in sequence, which is
  what it used to do, reads as a slide across the page. Three things make the rest of
  the difference between a path and a hand: a corner costs more than a straight run
  (`TURN_COST`), a pen lift costs a beat (`LIFT_DWELL`), and a lift that reaches for
  the next word costs several (`REACH_DWELL`). About 45% of the journey is corners and
  hesitation. Duration comes from the length of the writing (`PEN_SPEED`), so a whole
  poem takes five or six seconds and a single line takes one or two — a column written
  in three was the reason it still felt mechanical after the first fix.
- **The pen rests unevenly.** Beyond the letter, word and line boundaries, a
  hand comes off the end of a stanza and does not start the next one at once,
  and now and then it stops mid-line for no reason the page records. Neither is
  common: about a third of stanza breaks are rested on, and one word gap in
  forty is caught. A pause that arrives on schedule is a rhythm rather than a
  hesitation and stops reading as a person. Which ones happen is drawn from the
  poem's own seed, so a mark hesitates in the same places for every reader. The
  cost is about a second on a half-minute column, and since the caller
  compresses a column it is the proportions that survive, not the seconds.
- **Three things ease off on a broad mark, and one pair of widths decides it.**
  `BROAD_FROM` (2.7) and `BROAD_TO` (3.8) plotted widths, chosen from
  measurement: columns and signatures never pass 1.9, the name page's widest
  stroke across a dozen words in its real box is 2.64, the words' median is
  4.2. Below 2.7 nothing changes. **What a stroke's end is was read off the
  writing test of 3 September at native resolution**, not off the sampled
  trace: the crossbar of a t thins to a fine point at both ends, the l and the b
  enter on a hairline and thicken, the c and the k go out to a point, and the
  ink is fully dark to the tip everywhere. Nothing fades. The 0.77 the trace
  gave for "the end" was the width at the last sample, short of the tip; it was
  briefly shipped as the broad close and looked like a blunt stop. So on a
  broad mark: the width taper `taperEnds()` goes to 0.10 on the close and 0.22
  on the open (`LIFT_BROAD`, `LEAD_BROAD`); the ballpoint's 1px floor, which is
  there to keep a hairline from going grey, falls away to `TIP_FLOOR` (0.35) so
  the point is a point and not a 1px wire; the opacity fade is off entirely,
  because it is a linear gradient and a ballpoint does not fade, the ball
  stops; and the groove fades out. On a hairline the 0.28 close and the 1px
  floor were always cancelling each other, which is why none of this was ever
  visible before the words. The slight feathering at a broad tip is the grain
  acting on a sub-pixel point, and is wanted. **A broad mark also changes width
  continuously.** The width model keeps 78% of each new target and a pull-to-
  push reversal swings the target by 44% of the base, so a crest was a two-step
  jump; and `tracePath()` drew every segment at one width, a step at every
  joint, ten or fifteen pixels apart at size 44. On a broad mark the profile
  gets a 3-tap smoothing in `taperEnds()` (three, so the thick-pull thin-push
  modulation a letter has is kept and only the jump between neighbours goes),
  and the painter splits each curve into pieces of about three pixels and ramps
  the width across them, continuous at the joints. A hairline is drawn whole,
  as before, and is byte-identical.
- **The tip fade is capped in pixels on the way to being broad.** `fadeTip()`
  tapers each end of a finished mark over a run measured in plotted widths (1.3
  for the touch-down, 2.4 for the lift), gated to full strength only on broad
  marks; both scale with size, so on the hidden page's large words a lift ran
  eleven pixels at four times a signature's strength and every stroke end
  dissolved into grey. `TIP_LEAD_CAP` and `TIP_LIFT_CAP` hold the runs to 2.4
  and 4.5 pixels: a pen gives up its ink over about a nib's travel however large
  the hand is writing. The groove is a 0.8px line with runs and skips a fixed
  few pixels long, which on a hairline reads as the ink varying and on a stroke
  three pixels wide reads as a pale streak with patches; it fades out across
  `BROAD_FROM`..`BROAD_TO`. Measured: columns
  and signatures never pass 1.9 and are byte-identical either side of both; the
  name page's widest stroke is 2.64, so it is byte-identical under the groove
  cap, and its two heaviest strokes lose up to about a pixel of lift taper under
  the fade cap, which is the one place under size 22 the fade cap reaches. The
  large words lose the groove entirely and keep a short taper.
- **A frame of the write-on costs only the pen.** It used to clear the canvas
  and repaint every finished stroke, and then draw the paper grain, forty-odd
  thousand ellipses at GRAIN dots per square pixel, on every one of those
  frames. By the end of the hidden page's write a single frame was 87.6ms, so
  the long write was held to one frame every 70ms and read as choppy. Two
  changes in `asemic.js`: the grain is drawn once onto a cached sheet and cut
  out of the page with one blit, which is the same arithmetic as cutting each
  dot out in turn (source-over stacks the alphas as 1 minus the product,
  destination-out multiplies by 1 minus that); and `createWriter()` keeps the
  finished strokes on a settled sheet and each frame repaints only the
  rectangle the pen is in, with the few finished strokes whose ink or bloom
  reaches into it. `paintMarks()` can now work inside a region exactly, reading
  a margin round it so the bloom at its edge has its context, and laying the
  ink groups down in the whole page's order, so what comes out of the region
  is pixel for pixel what a whole-page repaint would have put there. Measured:
  a late frame went from 87.6ms to 0.2ms; the finished page differs from
  `paint()` by one pixel in fifty-two thousand; stepping backwards and forwards
  again lands on the identical image; the hidden page runs at 60fps with no
  frame over 25ms. The step is gone from `AsemicMarks.vue`. A reader scrolling
  a poem upward unsettles the sheet and it resettles from the start, which
  costs about what one repaint used to and happens only on the way back.
- A ResizeObserver reports the size it starts with. `AsemicMarks.vue` therefore
  redraws on resize only when the canvas has really changed size — otherwise every
  write-on was cut off a fraction of a second in. Theme changes still repaint
  unconditionally. A hidden tab is drawn finished rather than animated, because its
  frames do not run.
- On a poem page the **reader holds the pen**: the marks are written in step with how
  far down the verse the page is scrolled, starting part-written so a short poem is
  never a blank column. An audio reading takes the pen back the moment one starts.
- **The legibility limit is 1.18 and used to be 1.12.** It moved once, knowingly,
  when the lean went out to -0.1: a steeper backward lean tilts the e's open side
  away from the a's bowl and the pair reads 1.14. Holding the number would have
  meant refusing the lean, which is the poet's call, so the gate was relaxed
  rather than the change dropped. It is a proxy either way — the real standard is
  that a line cannot be read, checked by eye against
  `asemic-hand/reference/legibility.png`.
- **`temper` is one dial on the hand, from −1 to +1, and it is now measured.**
  The writing test of 3 September had the same four lines written twice, once at
  an ordinary pace and once as fast as the poet could go. The ink stands 4 to 15%
  taller in every pair, mean 11%, and the gaps between words close up — seven
  became five on one line, seven became four on another. Those two are modelled.
  The lines also read 4 to 14% narrower *for their height*, but that is the same
  finding restated: the absolute widths are 1481/1475, 1473/1473, 1490/1465,
  1477/1469, constant inside two percent. The hand grows taller at the width it
  already had, and that width is partly the notebook's margins, so narrowing the
  letters as well would be modelling the page. One thing here was wrong rather
  than missing: it lifted the pen **more** when hurrying, on the reasoning that
  haste is untidy. Haste joins letters up, and the gap counts say so. Below zero
  the hand is still slow and careful — steadier, more upright, more ink, and a
  write-on taking nearly twice as long — and zero is still the only value
  `verify-site.js` knows about, so signatures stay deterministic.
- One poem per session, chosen in `src/slow-hand.js` and held in `sessionStorage`, is
  written slowly — its collage *and* its row signature on the index, which is where a
  reader is most likely to catch it. It is never announced, and the choice never
  changes mid-visit. An earlier version of this hurried instead; nobody could see it.

## The folio

Beside the index, and on every poem page, `SpecimenCollage.vue` lays a few
sheets over one another: a ground, one quiet photograph, one sparse drawn
fragment, and the asemic hand. `src/collage-studies.js` says which material
belongs to which poem — one photograph each, and six drawn marks shared across
the corpus, so the folio stays one thing rather than a set of separate decorations. Moving the pointer shifts the layers and
their crops; pressing parts them, the way paper comes apart in the hand.
Hovering or focusing an index title returns that poem's title to the collage as
a small found label at the lower right. On the index the collage is also a link
to that poem — `tabindex="-1"` inside the aria-hidden aside, because it repeats
the row's own link and should not be announced or tabbed to twice. A press that
lingers past 400ms or travels more than 8px is the layer-separating gesture, not
a click, and does not navigate.

- **The plate fades while the poem is read.** Five minutes from arrival to
  nothing, on a poem page only — the index keeps its collage, because a reader is
  passing through the index rather than sitting with it. A reload brings it back,
  so it belongs to the sitting and nothing is remembered about the reader. The
  curve is an ease-in, not a straight ramp: a linear opacity fade reads as
  fast-then-lingering, and the first minute here should be impossible to catch
  happening — it is still at 0.97 after sixty seconds, 0.83 at two and a half
  minutes, 0.48 at four. It is a CSS animation rather than a redraw, so it costs
  nothing over the five minutes, and it is **paused whenever the tab is hidden**,
  so a poem left open in a background tab is still there on return. Two traps:
  moving between poems does not remount the collage, so the fade has to be
  restarted by hand or the second poem inherits the first one's spent animation
  and arrives invisible; and `prefers-reduced-motion` turns it off, because a
  reader asking for less movement is not asking for a five minute dissolve.
  **What the fade leaves behind is the four words, and nothing else.** It does
  not run on the figure — opacity multiplies, and a child cannot climb back out
  of a parent at zero — so every layer is faded on its own, and the plate's frame
  with them: border and ground to transparent, and the wedge of ground moved off
  the figure onto `::before` so it can go too, since a gradient is not
  interpolable and would otherwise flip at the halfway mark and leave a rectangle
  standing where the plate had been. The paper veil on `::after` fades with it.
  `.catalogue` is the one child left out, and `MB / NN` is faded back in on its
  own, so the identifier goes the way of the picture. The keyframe has no `from`
  on purpose: an explicit one would snap every sheet to full opacity before
  starting, where an implicit one starts each layer from wherever it already sat.
- **A photograph ends on its tear, not in a circle.** The image sheets used to
  fade out through a radial mask, which put a soft vignette on every plate — and
  a vignette reads as a filter rather than as a torn edge. The `clip-path` deckle
  each layer already carries is what ends it now. The rule that a fragment must
  not stop on a hard border still holds; a deckle is not a border.
- **Each plate carries a hint of ink in the photograph itself**, at the frequency
  the marks keep. Blended as `color` at 0.1, so only hue and saturation cross
  over and the plate keeps its own tone — meant to be felt rather than seen. The
  tints are **dealt, not drawn**: an independent draw per plate came out green
  14, rust 3, navy 4 over these 21, which inverts the fixed order, because 21 is
  too small a sample for a 5:2:1 ratio to show in. The set is put in a seeded
  order and cut at the ratio instead, giving exactly 13 / 5 / 3.
- The imagery must **recede**. Large calm tonal areas, few edges, nothing
  captioned or labelled, nothing that reads as a second headline. Fragments end
  by dissolving through a gradient mask, not on a hard border.
- Composition is fixed to **cut-up** in `SpecimenCollage.vue`; the `folio` rules
  are kept in the stylesheet so the other crop is one word away.
- Composition rules live on the `<figure class="specimen">` as
  `data-composition` and are scoped `.specimen[data-composition='cutup'] …`.
  **Never** hang them off a root selector: a `clip-path` written that way once
  compiled onto `html` and clipped the whole page into a circle.
- `kind` decides how a photograph meets its panel: a `field` is a tonal expanse
  and fills the crop (aimed by `focus`, which becomes `--focus`), a `form` is a
  single shape that needs the space around it and is contained, not cropped.
- Sources and rights for everything in `public/collage/` are recorded in its
  own README. Public domain or CC0 only, and every plate is cropped away from
  its mount and caption before it is used.
- **Prepare a new plate with the script, not by eye.**
  `node scripts/prepare-plate.js <source> <name> [--crop l,t,w,h] [--negate]`
  crops, greys, settles the tone onto the library's range and applies the house
  feather. `npm run verify` then checks the result against the same standard —
  the plate exists, it has a feathered edge, its tone is inside the range, and it
  has enough variation to be a picture. All three failures have happened: a plate
  went up with no feather and read as a hard rectangle; another was 97%
  featureless; and a study once named a file that did not exist, which nothing
  caught until it 404'd in a browser.
- Tone is measured **inside the feather**. Measuring the whole file measures the
  transparent border, which is dark, and every reading comes out wrong.
- A pale subject on a dark plate has to be **inverted**: `multiply` against the
  bone ground keeps the black and throws away the mark.
- **A photograph is not always cut to a torn rectangle.** `deckle()` varies the
  tear beautifully but never the shape under it, so twenty-one plates rhymed
  harder than they should have. `crop()` in `marginalia.js` gives the image
  sheets one of five shapes, each from a particular moment: a **Braque**
  quadrilateral with no two sides parallel and one edge held square to the frame
  (papier collé, 1912-14); a **Schwitters** band of extreme proportion laid at an
  angle and run off both ends (Merz, 1919-); a **Matisse** sweep of three or four
  swells with no straight edge in it (the cut-outs, 1947-54); a **Villeglé** bite
  that opens a sheet so the one beneath shows through (décollage, 1949-60s); and
  a **Bearden** seam, where two photographs abut along one shared tear instead of
  overlapping (1964-). The house tear is still the commonest. One family to a
  poem, fixed to it forever, so a plate is one idea rather than a sampler — and
  the ground, the hand's sheets and the large hand stay torn whatever the
  photographs do, because they are the paper and not the picture.
  Two things learned by looking rather than by reasoning: the arcs must have a
  **wide** spread of reach over **few** lobes, or every plate comes out a circle,
  and a porthole is a different idea from a piece of cut paper; and the bite is a
  share of an outline rather than a count of its points, since a fixed handful is
  a deep bite out of a quadrilateral and nothing at all out of a torn edge
  carrying forty. A band is never bitten — it is thin by construction, and
  pulling its outline toward the middle severs it rather than opening it.
- **Every sheet is torn differently.** `src/marginalia.js` generates each layer's
  `clip-path` and tilt from the poem's own seed and hands them to the figure as
  `--clip-*` and `--spin-*` custom properties. `deckle()` works in two passes: corners
  taken off at their own angles, which is what one plate has that the next does not at
  arm's length, then a fine tear stepped along every side. Fixed polygons in the
  stylesheet were the old arrangement and made twenty-one poems one sheet.
- Two rules keep a tear a tear. **A cut corner must give up the vertex the clockwise
  walk arrives at before the one it leaves by** — the other order folds the outline
  through itself and the sheet comes out pinched, like a sweet wrapper. And **no two
  cut corners may share a side**, or the edge between them is a pinch by construction.
  A short edge is also torn more shallowly than a long one, so the tear cannot cross
  the next edge and leave a spike.
- The large hand's sheet is left **untorn on one side**, so that line runs off the
  paper and is cut by the frame instead of stopping at an edge.
- One **pencil mark** to a plate, meaning nothing: an arrow pointing at nothing, a
  scrawl, a wound loop, or a crooked little x, chosen by the poem's seed. And the date
  the poem was written in the corner — roman month, two-figure year, from the front
  matter.
- A resting pointer is **pressure**: the hand comes up about fifteen percent over half
  a second and lets go as slowly. Hover only, so a tap does not leave a phone's plate
  stuck at its darkest. These rules sit after the composition rules and before the
  handling ones, so pressing still overrules hovering.

## The horizons

Every page ends on a horizon. `HorizonBand.vue` sits directly above the
footer, full bleed, and the paper above it becomes sky: the photograph is
**multiplied** into the bone ground, so its pale sky simply is the paper, and
its top is dissolved by a mask so there is no edge where the page stops and the
picture starts. Its foot is not dissolved. The ground runs straight into the
dark band and is cut there, the one hard line on the page and the only place a
picture admits to being one. In dark mode the bands trade places, so the
photograph is printed as **its own negative** (`invert(1)`, screen-blended):
the sky goes dark into the dark paper and the ground comes up pale into the
pale band. That is the house rule about dark mode made literal, not an
exception to it.

The library is a stand-in: thirty-seven public-domain photographs from
Wikimedia Commons holding the place of the poet's own. It began as
twenty-seven landscapes, eleven of them mountains, and in December 2026 the
poet said too many mountains and asked for textures — trees, bark, stones.
Nine mountains went, and the library now runs: Adams's lakes and geysers, Le
Gray's seas, Emerson's Norfolk Broads; Lange's tractored-out farm and Delano's
cotton field; O'Sullivan's dunes, Carnac's stone rows, the Aqua Claudia,
Vesuvius erupting in 1872; Atget's trunk and roots at Saint-Cloud and Le
Gray's path and tree at Fontainebleau, seen close, where the horizon is the
forest floor; Stieglitz's rail yard; two mountains; and two views from above,
Coburn's Madison Square in snow and Apollo 8's black-and-white Earthrise.
Four more came in December 2026, each for a poem whose old picture the poet
asked to change: a stretch of Muybridge's 1878 panorama of San Francisco
(The Economy; the seams down it are the gaps between his mounted prints and
are left in), O'Sullivan's Inscription Rock (The Gesture), a Detroit
Publishing postcard of a log jam on the Connecticut River (The Carpenter),
and a leaf Talbot laid on his paper around 1839 (Song). The pictures they
replaced stay in the library for the index.
Sources, rights and crops are in `public/horizons/README.md`, and `verify`
fails a file that is not recorded there.

- **Prepare a horizon with the script.**
  `node scripts/prepare-horizon.js <source> <name> --crop l,t,w,h [--negate] [--lift <line>]`
  crops, greys, softens and stretches onto 16-246, so a dozen photographers and
  a century of fading read as one roll of film. Crop to a band about 2.2 to 1
  around the horizon. `verify` checks width (1600 at least), shape, that the
  tones reach the house black and white, and weight (under 400 kB).
- **`line` is where the horizon is in the file**, as a share of its height.
  A cover-fitted band shows a thin slice of the file on a laptop and nearly all
  of it on a phone, so a fixed `object-position` put the horizon in a
  different place at every width — on a wide screen it landed in the masked
  top and the band came out blank paper. `place()` works out the slice that
  puts `line` at `LINE_AT` (0.64) of the band from the size the image is
  really drawn at, and redoes it on resize. A new horizon needs its line
  measured by eye; get it wrong and the ground floats or the sky is cut.
  Where the subject is not a skyline — a wagon on a dune, a forest path — the
  line is the ground the subject stands on.
- **`top` is the highest thing that must be drawn whole**, and it wins over
  the line. A laptop's slice is too thin to hold a summit and the line below
  it, and seated by the line alone Summer's peaks and The Dinner Party's cone
  lost their tips, which the poet called horrible. `place()` brings the
  picture down until `top` sits at `CLEAR_AT` (0.46 of the band under the long
  dissolve, 0.3 under the short one), sending the line lower, off the foot if
  it must. A `paper` horizon can come down further than its height allows,
  with paper opened above it (`--gap`, at most 0.42 of the band); its print's
  top rows are feathered to paper by `liftSky()` so there is no edge where it
  begins. **Never set `top` near the top of an unlifted file**: a long dissolve
  cannot open paper, so the band comes down to the top of the file and shows
  only sky. Home Alone did, with its `top` on a cloud.
- **A poem's horizon is its own and never changes**, like its plate. Chosen,
  not dealt. It used to follow the folio's rule, nothing that names the
  poem's objects back to it, and the poet asked for better thematic matches,
  so it is now **an echo the poem has to be read to hear**: Summer, which
  quotes "This land is your land", ends on Lange's emptied Texas farm; My
  Mentorship Problem, whose speaker writes about volcanoes for a mentor who
  cites Goethe, on Vesuvius, which Goethe climbed; Brahmanda, which ends the
  world on an egg, on the earth rising over the moon; Circling Figures, with
  its traffic circle and wheeling pigeon, on Coburn's ring of paths in
  Madison Square. Still nothing that illustrates a line. A test and `verify`
  both fail if a poem has none or two poems share one. **The index draws one
  at random per visit** — the name page's licence, because it is not a poem.
  The 404 has the one horizon no poem has, a lake with a cone of rock and
  nobody fishing, and since that page has no footer its land runs off the
  bottom of the screen.
- **The opening draws only from still water** (`OPENING` in
  `src/horizons.js`), because its corner word stands in the top quarter of
  the band's sky and the poet did not like it overlapping the picture. A
  mountain rising into that sky put the word on the land. It also passes
  `line-at="0.8"` to `HorizonBand.vue`, lower than a poem page's 0.64, so that
  even Mount Sheridan's range stays under the word on a laptop. Measured at
  1440×900, the word's box covers 6% to 27% of the band from its top. A
  horizon joins the opening only if it clears that on a laptop in both modes.
  Shown all seven side by side in December 2026, the poet kept all seven,
  one at random per visit, rather than settling on one.
- **It develops once, the way a print does in the tray.** The first time it
  is on screen and image and viewport have both arrived, the whole picture
  comes up at once, nothing travelling across it: the deepest shadows first
  and faint, then the middle tones, the palest — haze, sky, snow — last,
  about sixteen seconds in. It is `brightness(var(--develop))` in front of the
  band's own filter, `--develop` a registered property eased from 3.4 to 1;
  that is why `--horizon-filter-paper` is `contrast(1)` on paper and not
  `none`, which a filter list cannot hold. It was a plain three-second
  fade-in, which brings every tone up together; a prototype that swept a
  front across the picture along a map of its tones was called cheap and
  obvious, and the poet asked for slower, subtler and more organic. It
  shipped at ten seconds and the poet asked for slower still, so it runs
  sixteen, with the first faint shadows held back over five. Do not
  bring back anything that moves across the print. It stays developed. As the band crosses the screen the photograph
  rises a few percent inside it (`animation-timeline: view()`, so no script and
  nothing where a browser cannot do it). A resting mouse turns the view a degree
  along the line and brings the print up a little — fine pointers only,
  so a tap never leaves a phone's horizon stuck. Reduced motion has none of it:
  the print is simply there. Print drops the band.
- One grain tile, generated, lies over every horizon at `soft-light`, over the
  paper round the photograph too, so the grain does not stop where it does.
- **Do not add an effect to the fade.** In December 2026, answering the poet's
  note that the gradient looked too smooth, the fade was given textured
  variants, fixed per horizon: the sky broken into grain, a dry-brushed edge,
  the steps of a test strip. They went live and were taken out the same day:
  the poet called the grain an awful scatter and the whole round a step back.
  Each was an effect laid over the photograph, which is the gimmick the
  horizons were designed to avoid. A change to how a sky gives out should come
  from the photograph and the paper, not from a texture on top of them.
- **A clear sky is lifted to the paper; every other sky keeps its tone.** That
  is what answered the note in the end. Most of these skies are the grey of an
  overcast day or of Adams's red filter, and under the long dissolve they laid
  a level wash of mist across the band, which is the smoothness the poet saw.
  `--lift` takes the sky's own tone (its 35th percentile above the line, never
  under 150) to white, holds the darks so a ridge or a tree line keeps its
  edge, and moves nothing at or below the line. Those horizons are marked
  `paper` in `src/horizons.js`; `HorizonBand.vue` gives them a short dissolve
  (gone by 26% of the band, against 72%) and no contrast filter
  (`--horizon-filter-paper`), so the land meets the page and its outline is
  where the picture ends. `verify` holds a `paper` horizon's white point at 252
  or over and every other at 240-250, so the flag and the file cannot drift
  apart. **Twelve of thirty-three, chosen by eye on laptop and phone in both
  modes**: jackson-lake, barren-range, owens-valley, firehole, canyon-rim,
  rain-field, shoshone, tractored-out, cotton-field, carnac, aqua-claudia,
  earthrise. Three ways it fails, all seen: cloud breaks into dark smudges on
  bare paper; a summit of snow against grey goes to paper with the sky (a
  Grand Teton vanished on a phone and left flecks of rock); and a tree with
  light through its branches goes to white flecks (Watkins's Merced, since
  retired). Check a new one on a phone, which shows the whole height of the
  file and therefore all of its sky.
- **An even fade on an uneven picture is the thing the poet dislikes most.**
  Their words, December 2026: they hate it when an even fade is applied to an
  uneven image. A level gradient across roots, a treeline or a city ends
  thirty pictures the same way and reads as fog. The answer is not another
  global fade, and not an effect (see above): it is an **edge** worked out for
  the one photograph, baked into its file, and the CSS mask cut down to a 3%
  guard. `scripts/horizon-edges.js` holds one recipe per edged horizon and
  `prepare-horizon.js` applies it on its own whenever that name is prepared.
  A recipe finds a **front** — traced by eye as points, or read off the
  picture as the first row darker than a tone — that rounds off as it rises,
  so a bump in a treeline is not extruded upward as a column. Above it the
  picture either **develops** (a pixel survives while it is darker than a
  threshold that rises with height, so the shadows reach highest and the pale
  parts go to paper first) or is **lifted** (highlights to paper, darks held,
  as `--lift` does but along the front instead of a level line). What is kept
  is then cleaned to **one edge**: the body joined to the foot of the print,
  its holes filled, islands of shadow standing in the paper removed. Passes can
  be laid together, darker wins. Seven so far. The first three were the poet's pick from a
  sheet of options: Atlas's roots develop up to one outline and their own
  contours are drawn on in the paper above it, like the map of the ground they
  stand in; Home Alone's Broads end hard on their treeline and the far fields
  keep their haze beside it; The Economy's city is lifted along its own
  roofline. Then four more, guessed on the poet's behalf the same day and
  confirmed by them later that day: Circling Figures' snow goes to the paper everywhere (one pass)
  while the trees above the long path thin out with height (a second pass
  that is met, `merge: 'lighter'`, rather than added); The Gesture's rock is
  found by its grain, because O'Sullivan's sky is the grey of its shaded
  faces (`by: 'texture'` on the front, with `hold` so a scratch in the sky is
  not taken for stone); The Carpenter's log jam ends on its own far edge; and
  Song's leaf, turned level (`--rotate`), is found by its veins and cut on its
  teeth. A pass can also develop by sharpness instead of darkness
  (`by: 'texture'` on the pass), which separates a subject the lens had in
  focus from a soft background paler or darker than it; and `edge.sides`
  treats paper touching the side of a print as open rather than a hole to
  fill. Marked `edge` in `src/horizons.js`, seated like a `paper` horizon,
  and `verify` fails an edge horizon without a recipe or a recipe without the
  flag. **The remaining horizons still take the level mask**, and each should
  get its own edge in time rather than a shared one.
- **Soft cloud can be kept on paper, if the lift is keyed to the real line.**
  Love Outside Poems' sky came out as a grey slab with a ruled top, and the
  poet asked for the clouds to be catered to. Its line had been recorded at
  0.12 where the rim is at 0.17, and the lift fades out over the 0.14 above
  the line, so it barely touched the sky. Keyed to 0.17, the open sky goes to
  paper and the rounded clouds stay as soft grey bodies that end on their own
  edges. That is different from broken cloud, which still smudges.
- **A black sky is negated.** Earthrise's sky is the black of space; negated
  it is paper, the lunar ground turns pale and the earth comes up dark, like
  an egg. In dark mode the band is printed as its own negative, which makes it
  the photograph again. Its lift is run past the rim (`--lift 0.45` against a
  line of 0.35), because a negated black has no tone to lose and the usual
  fade toward the line left a grey glow the moon has no air to make.
- The strength of all of it is six tokens in `style.css`: `--horizon-blend`,
  `--horizon-filter`, `--horizon-filter-paper`, `--horizon-ink` (0.6 light, 0.42 dark), `--horizon-ink-held`
  (what a resting pointer brings it up to, 0.74 and 0.54) and `--horizon-grain`.
  It shipped at 0.78 and 0.58 and the poet asked for subtler. The dark values are
  lower because a negative's pale ground against a pale band is louder than a
  dark ground against a dark one. Circling Figures' Madison Square, whose
  snow inverts dark and whose paths come up pale, is the loudest of the set at
  night.
- On the opening the band overlaps the space under the name, and the name sits
  over it (`z-index`), so the land is in view on a laptop without scrolling.
  On the 404, `main` is `flex: 1 1 0px`, not `flex: 1`: a percentage basis in a
  column whose height is only a minimum falls back to the canvas's own height
  and pushed the horizon off the screen.

## Unpublished poems

`unpublished: true` in the frontmatter puts the word *unpublished* where a venue
would go on the index, and prints `unpublished 2025` on the poem page instead of
`first published`. `verify-site.js` fails if such a poem also names a venue or a
venue URL, or if it has no date — the year is the only provenance it has.

**An unpublished poem on the site is one the poet is not sending out.** Most
journals count a personal website as publication, and this repository is
public, so a poem posted here, or even committed here, is spent as a
submission. A poem that is going out stays out of `poems/` and out of git until
it has been taken, and then comes back with its venue. In December 2026 the
book went from twenty-six poems to sixteen on that rule, plus a few cuts for
quality. The ten that left are in `withdrawn/`, which is gitignored, and
`docs/withdrawn.md` records each one's plate, horizon, four words and MB
number, and how to put it back. Their old pages 404 now, which is correct.
Later that month three came in from the October and November workspaces —
Chief Marketing Officer, Dream and Shepherd, which the poet chose not to
send — and took over three of the withdrawn poems' plates and horizons,
bringing the book to nineteen. Shepherd was taken out again on 17 December,
leaving eighteen. Before any poem goes in, search the poet's
Drive for a phrase from it: a poem in a journal packet, a contest entry or a
manuscript is going out. Ask before adding an unpublished poem: it is the
poet's call whether a poem is one they will never send.

The index previews the first line of **verse**, skipping a leading section
header, so a poem that opens on one (New Orleans did, on `1. River`) shows a
line of the poem rather than the header.

The rules between index rows are **drawn, not declared** — `DrawnRule.vue` over
`ruleMarks()`, one seeded line per row, allowed to wobble, to lift once, and to
overrun its end. They straddle the row edge rather than bounding a box. Print falls
back to a real border, because paper takes a printed rule better than a drawn one.

## The name page

The opening carries one word of asemic writing in its lower right. It is the one
mark on the site that is *not* fixed per reader: the choosing is random, the
writing is not — the same word always comes out in the same hand. The rule about
seeding from the slug is about a poem's own signature and does not reach here.

The hat holds **every word in the book**, derived from `poems.json` at build
time, so a poem added tomorrow brings its words with it and nothing needs
editing. It used to hold the eighty-four in `specimen-vocabulary.js`, which are
curated to sit beside a particular poem rather than to stand on their own.

Bounded by what the corner will hold: the mark is drawn at a **fixed size rather
than fitted**, so a long word does not shrink, it runs off the edge. Measured at
size 22 against the narrowest the box gets (9rem, 144px), nine letters is the
most that fits — `lawnmower` lands exactly on it — and ten overflows. Four is
the floor, below which there is not enough mark to look at. That leaves 1048 of
the book's 1292 distinct words.

**Left open, the bio comes off the page** until the page says only the name.
Asked for by the poet in December 2026, with Brooklyn named as the word most
likely to go. Later that month the bio moved from Brooklyn to New York, and
New York took over the weight, held together by a non-breaking space so it
leaves as one piece. Nothing moves for the first twenty to thirty seconds,
which is longer than the paragraph takes to read; then one piece at a time works
loose, tilts on the corner it is still stuck by, and falls off the foot of the
screen. Two minutes from arrival the last one goes. It was first set to five,
the plate's sitting; the poet asked for it compressed a fair bit — a reader on
the opening is on their way in — and then a touch faster once it starts, so
the first word waits as it did and everything after it is quicker. The
ease-in is the plate's: a few pieces in the first forty seconds, the last
twenty seconds about a third of the paragraph.

- **Words fall like leaves, not stones.** The first version dropped each
  word with distance going as the square of time and spun it as it went; the
  poet asked for leaves, rocking slightly back and forth as though meeting
  fluid mechanics. `fallMotion()` now models drag — a word comes up to its own
  falling speed and holds it — and a pendulum sway: side to side, tilting
  with the swing, lifting a little at each end of it. No easing curve can go
  from side to side, so the path is computed and sampled into keyframes every
  50ms. Once it lets go a word turns about its own middle; the working loose
  before that is written as a turn about the middle plus the shift that makes
  it a turn about the corner, so nothing jumps at the hand-over.
- **Heavier words fall faster.** The poet's words. A word's `heft` is its
  letters over six, from a quarter for "a" to three for "Variant Literature";
  a mark is 0.2, lighter than any word. Heavy words reach a higher speed, take
  longer to reach it and rock less: at the same height "Variant Literature"
  is gone in about four seconds and a comma takes about nine, swinging the
  widest.
- **Punctuation falls separately.** Also the poet's. A mark that closes or
  opens a word is its own piece with its own place in the order, so New York
  can go and leave its full stop standing. The point in "St. Lawrence" stays
  with the abbreviation, the @ with the handle, and an apostrophe at the end
  of a word is never taken, since it is usually a possessive. The pieces are
  joined with nothing between them, so the paragraph wraps exactly as before.
- **A falling word keeps its ink.** It was first drawn fading as it fell, and
  the poet did not like the fade. It now falls with all its ink until it has
  cleared the window, and is set at no opacity only then, off screen. Do not
  bring the fade back: a word that dissolves has been rubbed out, and these
  have come unstuck.
- **The closing sentence is "All of this is true."** It was "They are honored
  to be read." until December 2026, when the poet chose the new one from five
  options drawn from about seventy real contributor notes and poets' own bios.
  Read on arrival it is a plain claim; two minutes later the page has made it
  a question.
- **The paragraph never closes up.** A fallen word keeps its box at no
  opacity, so nothing else on the page moves and the hole stays where the word
  was. A screen reader still has the whole bio, and a fallen link comes back
  into its place while it holds keyboard focus.
- **The order is drawn fresh each visit**, the name page's licence. Every word
  runs an exponential clock at its own rate and they leave in the order the
  clocks ring. `PRONE` in `falling-bio.js` names the quick ones: New York at
  250 against 1 (first about three visits in four, nearly always in the first
  two), then the platforms, the handle, "based", the prize and "elsewhere".
  `hold` in `src/bio.js` marks "Mihir Bellamkonda is a poet", which hangs on
  last and then goes too. Punctuation runs at 1, like any other word.
- **Words are plain inline text until they fall.** Made inline blocks, some
  screen readers step through a paragraph word by word, so only a falling
  word becomes a block, for the transform. `.about-page` is `overflow: clip`
  because a word swinging and turning near the foot of a phone would
  otherwise widen or lengthen the page for a second.
- A hidden tab stops the clock, reduced motion keeps the bio whole, and a
  reload brings it all back. In development `?fall=20` runs the clock twenty
  times over; it is not in the production build.
- The bio is data in `src/bio.js`, one piece per run of text or link, so that
  each word can be its own box. The no-JavaScript copy in `build-pages.js` is
  still written out by hand and has to be changed with it.

## The hidden page

`#hand`, reached by pressing the manicule at the top right of the index five
times. Linked from nowhere and in no sitemap; the hash is guessable and
shareable, which is the right amount of secret.

Three things sit behind it, drawn at **five to two to two**:

- **book** — ten lines of the book, blank lines kept so the hand takes its
  stanza rests, filling the page illegibly, with the size ceiling lifted to 24.
  The write-on ceiling is lifted here and nowhere else, so it runs the time the
  plan actually costs rather than the nine-second house maximum. It was thirty
  lines, and halving them doubled the size of the writing, because the box is
  the page and the fitter divides the height by the rows. At fifteen it had hit
  the house ceiling of 16, so cutting lines alone stopped doing anything; the
  poet asked for half again, and that took both fewer rows and a higher
  ceiling. Measured at 1.47 to 1.53 times the old size across three screens.
- **words** — seven words from the book, one to a line, written large. This is
  the only state where a reader can watch a single letter being made.
- **angel** — Klee's *Angelus Novus* in the site's ink, dead centre of the
  screen, with one asemic word under it the size of a label.

The odds are the point rather than a detail of them. At five in nine the page
is still most often what it has always been, so the other two are things a
reader comes upon; even odds would make it a menu. It was five to one to one
and the rarer two were too rare to find.

**One visit in twenty the name page carries the angel too**, small, in the
corner where the single asemic word usually sits — the same figure, so a
reader who has found the hidden page recognises it and a reader who has not
sees it once with nowhere to go.

The pupils carry a trace of the house inks in the house order: green on one
and navy on the other, twelve percent, mixed against `currentColor` so they
turn over with the theme. Under twelve the eye is graphite; over it the angel
has coloured eyes, which is a louder idea.

`AngelusNovus.vue` is forty kilobytes of traced contour and is a lazy chunk, so
only the visits that draw it pay for it. It carries no colour of its own — the
ink is `currentColor` and the ring punched round each pupil is `var(--a-bg)` —
so it turns over with the theme. Those rings are not decoration: at that weight
the ink either side of a pupil closes over it, and an angel that is not staring
is the wrong drawing. Klee died in 1940, so the work is public domain; it was
traced from a Wikimedia reproduction, everything running to the edge of the
plate discarded, because every stain on that plate touches an edge and no part
of the figure does.

**`maxSize` on a mark lifts the fitter's ceiling of 16.** That 16 is a maximum
for a mark standing beside something else — a column next to a poem, a
signature under a title. On a page whose entire content is seven words the
geometry asks for about 38 and the ceiling was cutting it to 16, so seven large
words came out the size of a caption. Only the words state passes it.

## The four words

Every poem has four exact words from its own body — one field word and three
coordinates — curated in `src/specimen-vocabulary.js`. None may appear in the
poem's title. `npm run verify` fails if a word is missing from the body, occurs
in the title, repeats, or if a poem has no set.

They are set apart by space rather than by middots, in both places. They appear
twice over: recessed beside the identifier in the index collage, and
fainter still in the poem page's left margin, with no label and no heading.
Each poem page carries **exactly one** set, but which element holds it depends on
the width. Above 860px the margin has them and the collage keeps only its
`MB / NN` identifier. There is no margin on a phone — the meta block sits in the
reading flow above the verse — so the words arrived as a third heading between
the provenance and the poem; below 860px the collage takes them the way the index
does and the margin gives them up. The swap is a media query in both files, not a
reactive breakpoint, so a pre-rendered shell cannot flash the wrong one. The words
never touch the verse.

## Notes

- Navigation is ordinary links with real URLs. The card stack is not coming back: it
  hid the index behind a gesture and had no way back that wasn't a swipe. Arrow keys
  move between poems as a convenience, never as the only route, and a focused control
  keeps its own arrow keys.
- A **thumb swipe** between poems lives on the poem page (`PoemPage.vue`), on top of
  that arrangement rather than in place of it: touch pointers only, 64px of mostly
  horizontal travel, and a gesture that starts on the collage belongs to the collage.
  Left is the next poem, right the previous.
- The line that says the arrow keys work is remembered in `localStorage` and stops
  appearing once a reader has used them twice.
- Open Graph tags are per-poem. `npm run build` runs three stages: `build-poems.js`,
  then Vite, then `build-pages.js`, which emits one static HTML shell per poem — its
  own title, description, OG and Twitter fields, and a single canonical link — plus a
  `sitemap.xml` covering the homepage and every poem. The Vue app still renders the
  visible poem; the shell exists so crawlers and unfurlers read the right metadata
  before JavaScript runs.
- Adding a poem: drop a markdown file in `poems/` and push. Filename sets order. The
  build fails if a title yields an empty or duplicate public path.
