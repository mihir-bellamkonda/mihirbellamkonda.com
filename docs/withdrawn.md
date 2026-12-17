# Withdrawn poems

In December 2026 the book was cut from twenty-six poems to sixteen. The rule
it was cut to: a poem on the site is either published, or one the poet has
decided not to send out. A poem that is going to journals stays off the site,
and out of this repository, which is public, until it has been taken.

Ten poems left. Four published ones were cut for the sake of a tighter book,
and six unpublished ones were taken down.

| MB | Poem | Status | Plate | Mark | Horizon | Four words |
|---|---|---|---|---|---|---|
| 06 | The Dinner Party | *West Trade Review*, 2023 | `open-door.webp`, field 46% 50% | plumb-lines | steam-cove | alchemy, cicadas, whiskey, center |
| 13 | New Orleans | *the museum of americana*, 2024 | `river-flood.webp`, field 50% 54% | strata-contours | solar-ocean | multiplicity, river, guitar, consumption |
| 14 | Circling Figures | *Pangyrus LitMag*, 2024 | `lightning-spiral.webp`, form | orbit-trace | madison-square | loop-de-loop, signs, pigeon, beginning |
| 15 | The Horse | *West Trade Review*, 2024 | `horse-flank.webp`, field 50% 48% | pulse-trace | carson-dunes | domesticity, rennet, marrow, distance |
| 19 | The Carpenter | unpublished; was first in the book | `fir-rings.webp`, field 50% 50% | hatch-field | log-jam | seashells, wood, evening, hands |
| 20 | The Economy | unpublished | `sutro-road.webp`, field 50% 58% | plumb-lines | san-francisco | roadkill, basement, boot, commute |
| 23 | Musician’s Daughter | unpublished | `le-tambour.webp`, form | orbit-trace | sun-normandy | tuba, brass, glee, grace |
| 26 | Talking to Waiter | unpublished | `garden-stairs.webp`, field 50% 52% | plumb-lines | owens-valley | please, water, fries, perfect |
| 28 | Song | unpublished | `dark-cloudbreak.webp`, field 50% 44% | ripple-rings | talbot-leaf | pleasure, jewel-red, kisses, distance |
| 31 | Humility | unpublished | `plaster-doorway.webp`, field 50% 48% | hatch-field | rushy-shore | fictions, cabbage, vinegar, salt |
| 35 | Shepherd | unpublished; withdrawn 17 December 2026 | `plaster-doorway.webp`, field 50% 48% | plumb-lines | owens-valley | vicious, pines, sheep, heat |

The horizons are still in the library, and the index still draws them. The
plates' photographs were taken out of `public/collage/`, because nothing else
used them.

Later the same month three unpublished poems came in from the poet's October
and November workspaces, and took over some of these: Chief Marketing Officer
has The Dinner Party's plate and Circling Figures' horizon, Dream has Talking
to Waiter's plate and New Orleans' horizon, and Shepherd had Humility's plate
and Talking to Waiter's horizon. A poem that comes back to one of those needs
a new one, since no two poems share a plate or a horizon.

On 17 December 2026 Shepherd was taken out too, leaving eighteen. Its plate,
`plaster-doorway.webp`, went with it, because nothing else used it. Its
horizon, `owens-valley`, is still in the library.

## Where they are

- **The poems** are in `withdrawn/`, which git ignores, so they exist on the
  poet's machine and not in the public repository. Each keeps its front matter
  and filename, so each keeps its catalogue number.
- **Everything else** is in commit `4db4f3d`, the last one with all twenty-six
  in the book: the poem files, the ten photographs and their sources in
  `public/collage/README.md`, and each poem's line in the three maps.
  Shepherd's are in commit `3de15a2`, the last one with it in the book.

## Bringing one back

1. Move its file from `withdrawn/` into `poems/`. Its filename sets its place,
   and it keeps its MB number either way. If it has been taken, remove
   `unpublished: true` and add `published_in` and `external_url`.
2. Put its line back in `src/collage-studies.js`, `src/specimen-vocabulary.js`
   and the `POEMS` map in `src/horizons.js`. `git show 4db4f3d:<file>` has each
   one as it was (`3de15a2` for Shepherd).
3. Restore its photograph and its source note:
   `git checkout 4db4f3d -- public/collage/<name>.webp` (`3de15a2` for
   Shepherd), then copy its entry back
   into `public/collage/README.md`. If a newer poem has its plate or horizon,
   choose another.
4. Run `npm run verify`. It fails on a poem with no plate, no words or no
   horizon, so it will catch any step that was missed.
