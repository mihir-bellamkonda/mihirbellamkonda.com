# Horizons: the next round

The library went out on 6 December 2026 with thirty-three horizons, nine
mountains retired, and fifteen new pictures matched to their poems by theme.
These are the questions that were left open for the poet, and the material
that could come in next. Nothing here is decided. Contact sheets of every band
were sent with the 6 December changes; to make fresh ones, run the site
locally and look at the foot of each poem on a laptop and a phone, in both
modes.

## Where the poet's eye is wanted

1. **Brahmanda — Apollo 8's Earthrise.** Is it too famous, so the picture
   competes with the poem? It is the black-and-white frame, AS08-13-2329, not
   the colour one, and it is negated: the sky is paper and the earth comes up
   dark, like an egg. Dark mode turns it back into the photograph.
   `/poem/brahmanda/`
2. **Circling Figures — Coburn's *The Octopus*, 1912.** The busiest band in
   the set, and the loudest at night, where the snow inverts dark and the
   paths come up pale. `/poem/circling-figures/`
3. **Summer — Lange's tractored-out farm, 1938.** The house is the most
   plainly pictured subject in the library. Too literal? `/poem/summer/`
4. **The Gesture — Le Gray's sandy path at Fontainebleau.** In the mist the
   left third is a flat grey mass. A different crop, or a different picture?
   `/poem/the-gesture/`
5. **Atlas and The Carpenter — Atget's roots and trunk at Saint-Cloud.**
   Textures with no horizon line at all: the band is forest floor from edge to
   edge. Do they belong in a set of horizons? `/poem/atlas/`,
   `/poem/the-carpenter/`
6. **New Orleans and Song** are very faint. Keep them that faint?
   `/poem/new-orleans/`, `/poem/song/`
7. **The opening.** The poet said the lake image works really well there.
   Mount Sheridan (the Gaps picture) is in the opening's pool and now sits
   under the corner word. If a different lake was meant, name it.

## Texture to bring in

The poet asked for more texture — trees, bark, stones. Candidates, all public
domain or CC0, none yet downloaded:

- **Bark, close.** Le Gray's beech trunks at Fontainebleau, c. 1856; more of
  Atget's Saint-Cloud.
- **Stone.** The Giant's Causeway basalt columns, from the Lawrence collection
  at the National Library of Ireland: a ground of hexagons.
- **Salt paper.** Talbot's calotypes of the 1840s — trees at Lacock and
  Carclew — softer than anything here, with the paper negative's own grain.
- **Sand.** The ripples on tidal sand in Emerson's books of the Broads.
- **Dust.** A fence half-buried in a dust storm, from the Farm Security
  Administration photographers, 1936, as an alternative for Summer.
- **The moon.** Apollo 17's surface panoramas, if the moon works on
  Brahmanda and could carry a second page.

Any new picture goes through `scripts/prepare-horizon.js`, is recorded in
`public/horizons/README.md`, and is checked on a laptop and a phone in both
modes before it ships. See the horizons section of CLAUDE.md for `line`,
`top`, `paper`, and why the opening only takes still water.

## The poet's answers, 7 December 2026

Given against a review sheet of options, laptop and phone in both modes. The
rule behind every answer: an even fade on an uneven picture is wrong, and each
horizon should end along its own shapes (see the horizons section of
CLAUDE.md, and `scripts/horizon-edges.js`).

| | Poem | Answer | Where it stands |
|---|---|---|---|
| 1 | Atlas | Its own map | Built: roots develop to one outline, their contours drawn in the paper above |
| 2 | Home Alone | Treeline with distance | Built: ends on its trees, far fields keep their haze |
| 3 | The develop animation | Maybe, but slower, subtler, more organic, less obvious | To redo |
| 4 | Brahmanda | Keep Apollo 8 | Answered question 1 above: not too famous |
| 5 | The Economy | Muybridge's San Francisco, 1878 | Built, edged along its roofline; Stieglitz's rail yard stays in the index pool |
| 6 | Circling Figures | Hates the fade | New edge for Madison Square to offer |
| 7 | Summer | Keep | Answered question 3: not too literal |
| 8 | The Gesture | Change | New picture or crop to offer |
| 9 | The Carpenter | Change | New picture or crop to offer |
| 10 | New Orleans | Keep as is | Answered question 6 for it: faint is right |
| 11 | Song | Change the picture | New picture to offer |
| 12 | The opening | Not sure | Show every still water side by side |

Every other horizon still takes the level mask and should get its own edge in
time, one picture at a time, with the poet choosing.

## Round two, guessed 7 December 2026 and confirmed

The poet asked for best guesses to be shipped and talked over the next day.
The review sheet for this round (laptop, phone, light, dark for each option)
was built in a scratch copy of the site and is not in the repo; the choices
it offered, and the guess taken, were:

| Poem | Options offered | Shipped |
|---|---|---|
| Circling Figures | Coburn's Octopus with the snow gone to the paper | That |
| The Gesture | O'Sullivan's Inscription Rock, 1873 | That |
| The Carpenter | Le Gray's beech standing whole (cut by what was in focus); a log jam on the Connecticut River | The log jam: it holds in all four views, where a laptop band only shows the beech's crown |
| Song | Talbot's leaf, c. 1839, its upper half; Anna Atkins's ferns, 1840s | Talbot's leaf |
| The develop | The whole print at once, shadows first, about ten seconds | That |
| The opening | One of the seven still waters, or all seven at random | All seven, unchanged |

Not shipped, and worth showing again if a guess is turned down: the beech
(`Gustave Le Gray, Beech Tree, Forest of Fontainebleau, c. 1856, NGA 92223`,
CC0), which the edge script can already cut with a texture pass, and the
Atkins ferns (`Anna Atkins, Ferns. Specimen of Cyanotype, 1840s, NGA 136477`,
CC0), negated and cut as silhouettes.

### The poet's answers to round two

| Item | Answer | Done |
|---|---|---|
| Circling Figures, the snow to the paper | Yes | As shipped |
| The Gesture, Inscription Rock | Yes | As shipped |
| The Carpenter | The log jam | As shipped |
| Song | Talbot's leaf, its upper half | As shipped |
| The develop | Slower still | Ten seconds to sixteen; the first shadows over five seconds, not 3.4 |
| The opening | Keep all seven, one at random per visit | Unchanged |

The beech and the Atkins ferns stay unshipped. Every other horizon still
takes the level mask and waits for an edge of its own.
