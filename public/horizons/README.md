# Horizons

Thirty-seven horizons, one at the foot of every page.

This is a stand-in library: public-domain photographs from Wikimedia Commons,
gathered in December 2026 to hold the place of the poet's own until they
arrive. When they do, they go through the same script and the same rules,
and this file records them the same way.

It began as twenty-seven landscapes, eleven of them mountains. The poet found
that too many mountains, and it now runs from Le Gray's seas to Atget's tree
roots, Lange's tractored-out farm, Coburn's square in snow and the earth rising
over the moon.

Every file is public domain or CC0. None is redistributed as it was found:
each is cropped to a band about 2.2 to 1 around its horizon, cut clear of any
mount, border, caption, signature or stamp, turned to grey, softened very
slightly, and stretched onto the library's range (16 to 246, clipping 0.4% at
each end) so that a dozen photographers' papers and a century of fading read
as one roll of film. `scripts/prepare-horizon.js` does all of
that, and `npm run verify` checks the result: the file exists, is wide enough
to cross a laptop, is a band rather than a frame, reaches the house black and
white, and is under 400 kB.

Twelve of them go one step further. Where the land rises into a clear, pale
sky, the sky is lifted to white (`--lift`, with the horizon line), so the page
shows through it and the ridge meets the paper directly; darks are held and
nothing at or below the line moves. Those are marked `paper` in
`src/horizons.js`, and their entries below say so. A sky of cloud, storm, sea
or night is not lifted, because its darker clouds would be left standing on
bare paper as smudges; nor is a snow summit against grey, which would go with
the sky, nor a tree with light through its branches, whose gaps would go to
paper as flecks.

Seven go further again, and are cut along their own shapes in the file
(`edge`, by a recipe in `scripts/horizon-edges.js`, which `prepare-horizon.js`
applies without being asked). The poet hates an even fade laid over an uneven
picture, so these give out where the picture does: Atget's dark earth reaching
highest with the paper keeping contour lines of what went, Emerson's trees with
the far fields' haze behind them, Muybridge's roofs, Coburn's square with its
snow gone to the paper, the outline of O'Sullivan's rock, the far edge of a log
jam, and the teeth of Talbot's leaf. The band prints them with no gradient.
Their entries below say so.

The site, not the file, does the rest. Each horizon is multiplied into the
paper, its top dissolved by a mask unless it is edged, and in dark mode printed
as its own negative. A grain tile, `grain.webp`, lies over every one of them: 180 pixels
of gaussian noise, generated rather than found, so it has no source.

Chosen for tone first, the way the collage was: a calm upper half that can
dissolve, a line, ground that reaches the bottom edge, nothing captioned. Then
for the poem. The first assignment kept the folio's rule that nothing names a
poem's objects back to it, and the poet asked for closer matches, so each is
now an echo the poem has to be read to hear — Summer's "This land is your
land" against Lange's emptied farm, the mentor's Goethe against the Vesuvius he
climbed — and none illustrates a line.

**Horizon line** is where the land meets the sky in the file, as a share of
its height from the top; `src/horizons.js` holds it, and `HorizonBand.vue`
seats it at the same height in the band on every screen. Crops are left, top,
width × height in pixels of the file that was downloaded, which is Commons'
1920 or 3840 pixel rendering where the original was larger.

## Ansel Adams, the National Parks series, 1933–42

Photographs Adams made for the Department of the Interior's mural project,
held by the U.S. National Archives (Record Group 79). A work made for the
federal government is public domain in the United States.

- `steam-cove.webp` — Ansel Adams, Castle Geyser Cove, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 519992, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Castle_Geyser_Cove,_Yellowstone_National_Park,%22_Wyoming,_1933_-_1942_-_NARA_-_519992.jpg
  From the 2000x1610 file, cropped to 0,483,2000×998; 2000x998, 83 kB. Horizon line at 0.78. Drawn whole from 0.55 down (`top`).
  Ended *The Dinner Party* until the poem was withdrawn in December 2026; now drawn only on the index.

- `rain-field.webp` — Ansel Adams, Corn Field, Indian Farm near Tuba City, Arizona, in Rain, 1941.
  U.S. National Archives, NARA 519987, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Corn_Field,_Indian_Farm_near_Tuba_City,_Arizona,_in_Rain,_1941.%22,_1941_-_NARA_-_519987.jpg
  From the 2000x1589 file, cropped to 12,0,1970×906; 1970x906, 155 kB. Horizon line at 0.17. Drawn whole from 0.01 down (`top`). Sky lifted to the paper (`--lift 0.17`); the scanner's white border is cropped off both sides.
  Ends *Love Outside Poems*.

- `firehole.webp` — Ansel Adams, Firehole River, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520005, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Firehole_River,_Yellowstone_National_Park,%22_Wyoming_-_NARA_-_520005.jpg
  From the 2000x1416 file, cropped to 0,0,2000×906; 2000x906, 137 kB. Horizon line at 0.28. Drawn whole from 0.05 down (`top`). Sky lifted to the paper (`--lift 0.28`).
  Drawn on the index.

- `geyser-pool.webp` — Ansel Adams, Fountain Geyser Pool, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520009, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Fountain_Geyser_Pool,_Yellowstone_National_Park,%22_Wyoming,_1933_-_1942_-_NARA_-_520009.jpg
  From the 2000x1451 file, cropped to 0,73,2000×914; 2000x914, 67 kB. Horizon line at 0.40.
  Ends *In / Of*. Also drawn on the opening.

- `canyon-rim.webp` — Ansel Adams, Grand Canyon National Park, Arizona, 1933–42.
  U.S. National Archives, NARA 519902, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Grand_Canyon_National_Park.%22_Arizona,_1933_-_1942_-_NARA_-_519902.jpg
  From the 2000x1603 file, cropped to 0,0,2000×914; 2000x914, 215 kB. Horizon line at 0.10. Drawn whole from 0.05 down (`top`). Sky lifted to the paper (`--lift 0.10`).
  Ends *Mercy*.

- `barren-range.webp` — Ansel Adams, In Rocky Mountain National Park, Colorado, 1933–42.
  U.S. National Archives, NARA 519964, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22In_Rocky_Mountain_National_Park,%22_Colorado,_panorama_of_barren_mountains_and_shadowed_valley.,_1933_-_1942_-_NARA_-_519964.jpg
  From the 2000x1544 file, cropped to 0,0,2000×911; 2000x911, 110 kB. Horizon line at 0.45. Drawn whole from 0.17 down (`top`). Sky lifted to the paper (`--lift 0.45`).
  Ends *Questions and Answers*.

- `owens-valley.webp` — Ansel Adams, Owens Valley from Sawmill Pass, Kings River Canyon, California, c. 1936.
  U.S. National Archives, NARA 519935, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Owens_Valley_from_Sawmill_Pass,_Kings_River_Canyon_(Proposed_as_a_national_park),%22_California,_1936.,_ca._1936_-_NARA_-_519935.jpg
  From the 2000x1447 file, cropped to 0,0,2000×912; 2000x912, 115 kB. Horizon line at 0.32. Sky lifted to the paper (`--lift 0.32`).
  Ends *Shepherd*. Ended *Talking to Waiter* until that poem was withdrawn in December 2026.

- `fishing-cone.webp` — Ansel Adams, The Fishing Cone — Yellowstone Lake, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520002, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22The_Fishing_Cone_-_Yellowstone_Lake,_Yellowstone_National_Park,%22_Wyoming.,_1933_-_1942_-_NARA_-_520002.jpg
  From the 1920x1527 file, cropped to 0,0,1920×870; 1920x870, 143 kB. Horizon line at 0.10.
  Also drawn on the opening. Ends the page that is not here.

- `mount-sheridan.webp` — Ansel Adams, Yellowstone Lake, Mt. Sheridan, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520001, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Yellowstone_Lake,_Mt._Sheridan,%22_Yellowstone_National_Park,_Wyoming.,_1933_-_1942_-_NARA_-_520001.jpg
  From the 1920x1342 file, cropped to 0,470,1920×872; 1920x872, 60 kB. Horizon line at 0.76.
  Ends *Gaps*. Also drawn on the opening.

- `overflow.webp` — Ansel Adams, Yellowstone Lake — Hot Springs Overflow, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520003, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Yellowstone_Lake_-_Hot_Springs_Overflow,_Yellowstone_National_Park,%22_Wyoming.,_1933_-_1942_-_NARA_-_520003.jpg
  From the 1920x1548 file, cropped to 0,0,1920×867; 1920x867, 138 kB. Horizon line at 0.14.
  Also drawn on the opening.

- `jackson-lake.webp` — Ansel Adams, Jackson Lake with the Teton Range, Grand Teton National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 519909, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:(Jackson_Lake_in_foreground,_with_Teton_Range_in_background,_view_looking_southwest_from_north_end_of_the_lake.),_Grand_-_NARA_-_519909.jpg
  From the 1920x1756 file, cropped to 0,0,1920×878; 1920x878, 70 kB. Horizon line at 0.42. Drawn whole from 0.18 down (`top`). Sky lifted to the paper (`--lift 0.42`).
  Ends *Old Man at Dinner*.

## Nineteenth-century seas and rivers


- `great-wave.webp` — Gustave Le Gray, The Great Wave, Sète, 1857.
  The Metropolitan Museum of Art, DP223650; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:-The_Great_Wave,_S%C3%A8te-_MET_DP223650.jpg
  From the 1920x1558 file, cropped to 38,312,1843×872; 1843x872, 70 kB. Horizon line at 0.42.
  Drawn on the index.

- `brig.webp` — Gustave Le Gray, Brig on the Water, 1856.
  Internet Archive item mma_brig_on_the_water_261937, from The Metropolitan Museum of Art; public domain.
  https://commons.wikimedia.org/wiki/File:Brig_on_the_Water_(IA_mma_brig_on_the_water_261937).jpg
  From the 1920x1512 file, cropped to 77,575,1766×801; 1766x801, 71 kB. Horizon line at 0.58.
  Also drawn on the opening.

- `pond-moonlight.webp` — Edward Steichen, Moonlight: The Pond, negative 1904, print 1906.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Edward_Steichen_-_Moonlight_-_The_Pond_-_Google_Art_Project.jpg
  From the 1920x1535 file, cropped to 38,230,1843×875; 1843x875, 317 kB. Horizon line at 0.32.
  Ends *Mother Dreams in Half-light*.

- `sun-normandy.webp` — Gustave Le Gray, An Effect of the Sun, Normandy, 1856.
  Cleveland Museum of Art, 1987.54; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:Gustave_Le_Gray_-_An_Effect_of_the_Sun,_Normandy_-_1987.54_-_Cleveland_Museum_of_Art.jpg
  From the 3840x2939 file, cropped to 115,823,3610×1646; 2400x1094, 105 kB. Horizon line at 0.62.
  Ended *Musician’s Daughter* until the poem was withdrawn in December 2026; now drawn on the index and the opening.

- `mediterranean.webp` — Gustave Le Gray, Cloudy Sky, Mediterranean Sea, 1857.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Gustave_Le_Gray_-_Cloudy_Sky,_Mediterranean_Sea_-_Google_Art_Project.jpg
  From the 1920x1423 file, cropped to 38,427,1843×840; 1843x840, 60 kB. Horizon line at 0.63.
  Also drawn on the opening.

- `solar-ocean.webp` — Gustave Le Gray, Solar Effect in the Clouds — Ocean, 1856.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Gustave_Le_Gray_-_Solar_Effect_in_the_Clouds--Ocean_(Effet_de_soleil_dans_les_nuages--ocean)_-_Google_Art_Project.jpg
  From the 1920x1549 file, cropped to 96,387,1728×790; 1728x790, 130 kB. Horizon line at 0.62.
  Ends *Dream*. Ended *New Orleans* until that poem was withdrawn in December 2026.

- `shoshone.webp` — Timothy H. O'Sullivan, Shoshone Falls, Snake River, Idaho, 1874.
  National Gallery of Art, 92334; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:Timothy_H._O%27Sullivan,_Shoshone_Falls,_Snake_River,_Idaho,_1874,_NGA_92334.jpg
  From the 3840x2810 file, cropped to 0,422,3840×1742; 2400x1089, 139 kB. Horizon line at 0.30. Drawn whole from 0.10 down (`top`). Sky lifted to the paper (`--lift 0.30`).
  Drawn on the index.

## Farm Security Administration, 1938–41

Made for the Farm Security Administration and held by the Library of Congress (Prints and Photographs, FSA/OWI collection). A work made for the federal government is public domain in the United States.

- `tractored-out.webp` — Dorothea Lange, Power farming displaces tenants from the land in the western dry cotton area, Childress County, Texas Panhandle, June 1938.
  Library of Congress, fsa.8b32422; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:Power_farming_displaces_tenants_from_the_land_in_the_western_dry_cotton_area,_Childress_County,_Texas_Panhandle,_8b32422.tif
  From the 3840x2813 file, cropped to 77,563,3667×1660; 2400x1086, 202 kB. Horizon line at 0.32. Drawn whole from 0.16 down (`top`). Sky lifted to the paper (`--lift 0.32`).
  Ends *Summer*.

- `cotton-field.webp` — Jack Delano, Plowing a field of cotton, Greene County, Georgia, June 1941.
  Library of Congress, fsa.8c05957; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:Plowing_a_field_of_cotton,_Greene_County,_Georgia,_8c05957.jpg
  From the 3840x5078 file, cropped to 0,3047,3840×1930; 2400x1206, 261 kB. Horizon line at 0.67. Sky lifted to the paper (`--lift 0.67`).
  Ends *The Tailors*.

## Emerson, Stieglitz and Coburn, 1885–1912

The naturalistic and pictorialist photographers who argued photography into an art. All published before 1930 and public domain.

- `broads-river.webp` — Peter Henry Emerson and Thomas Goodall, a plate from Life and Landscape on the Norfolk Broads, 1885–86.
  The Metropolitan Museum of Art, DP206306; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:Life_and_Landscape_on_the_Norfolk_Broads_MET_DP206306.jpg
  From the 3840x2317 file, cropped to 192,174,3475×1900; 2400x1312, 65 kB. Horizon line at 0.62.
  Edged: the sky goes to paper and the land ends on its own trees, with the far fields' haze kept (`scripts/horizon-edges.js`).
  Ends *Home Alone*.

- `rushy-shore.webp` — Peter Henry Emerson, A Rushy Shore, plate XXXV from Life and Landscape on the Norfolk Broads, 1887.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Peter_Emerson_-_A_Rushy_Shore,_plate_XXXV_from_%22Life_and_Landscape_on_the_Norfolk_Broads%22_-_Google_Art_Project.jpg
  From the 3592x2341 file, cropped to 18,187,3556×1615; 2400x1090, 217 kB. Horizon line at 0.32. Drawn whole from 0.03 down (`top`).
  Ended *Humility* until the poem was withdrawn in December 2026; now drawn only on the index.

- `hand-of-man.webp` — Alfred Stieglitz, The Hand of Man, 1902.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Alfred_Stieglitz_-_The_Hand_of_Man_-_Google_Art_Project.jpg
  From the 3840x2850 file, cropped to 38,713,3763×1710; 2400x1091, 310 kB. Horizon line at 0.50.
  Ended *The Economy* until December 2026; now drawn only on the index.

- `madison-square.webp` — Alvin Langdon Coburn, The Octopus, New York, 1912. Madison Square in snow, from the Metropolitan Life tower.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Alvin_Langdon_Coburn_-_The_Octopus,_New_York_-_Google_Art_Project.jpg
  From the 3367x4465 file, cropped to 40,1786,3286×1540; 2400x1125, 58 kB. Horizon line at 0.60. Drawn whole from 0.24 down (`top`).
  Edged: the snow goes to the paper everywhere, leaving the paths, the ring and the trees as drawings, and above the long curved path the trees thin out with height, the darkest last (`scripts/horizon-edges.js`).
  Ends *Chief Marketing Officer*. Ended *Circling Figures* until that poem was withdrawn in December 2026.

## Muybridge's San Francisco, 1878

- `san-francisco.webp` — Eadweard Muybridge, Panorama of San Francisco from California Street Hill, April 1878, taken from the tower of the Mark Hopkins mansion: thirteen plates making a full circle.
  Public domain (Muybridge died in 1904).
  https://commons.wikimedia.org/wiki/File:Panorama_of_San_Francisco_by_Eadweard_Muybridge,_1878.jpg
  From the 8458x900 file, cropped to 2537,54,2876×774, the middle third of the circle inside the mount; 2400x646, 186 kB. Horizon line at 0.42.
  Edged: the sky lifts to paper and the city ends on its own roofs and hills; the joins between the plates are healed out of the sky and left where they cross the city (`scripts/horizon-edges.js`).
  Ended *The Economy* until the poem was withdrawn in December 2026; now drawn only on the index.

## In the woods: Le Gray at Fontainebleau, Atget at Saint-Cloud

Things seen close rather than far: a trunk, roots, a path, a tree in mist. The horizon here is where the forest floor meets the page.

- `sandy-path.webp` — Gustave Le Gray, Fontainebleau, chemin sablonneux montant, c. 1856.
  The Metropolitan Museum of Art, DP150975; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:Fontainebleau,_chemin_sablonneux_montant_MET_DP150975.jpg
  From the 3829x3054 file, cropped to 19,1222,3791×1726; 2400x1093, 169 kB. Horizon line at 0.60.
  Ended *The Gesture* until December 2026; now drawn only on the index.

- `tree-in-mist.webp` — Gustave Le Gray, Tree Study, Forest of Fontainebleau, c. 1856.
  The Metropolitan Museum of Art, DT1123; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:Tree_Study,_Forest_of_Fontainebleau_MET_DT1123.jpg
  From the 3811x2952 file, cropped to 38,1122,3716×1689; 2400x1091, 166 kB. Horizon line at 0.42.
  Ended *Song* until December 2026; now drawn only on the index.

- `saint-cloud-trunk.webp` — Eugène Atget, Saint-Cloud, 1910–23.
  Bibliothèque nationale de France, btv1b105189350; public domain.
  https://commons.wikimedia.org/wiki/File:St_Cloud_-_btv1b105189350_(1_of_2).jpg
  From the 3840x3155 file, cropped to 77,1199,3686×1672; 2400x1089, 396 kB. Horizon line at 0.26.
  Ended *The Carpenter* until December 2026; now drawn only on the index. It could not be given an edge of its own: the trunk runs off the top of Atget's frame, so any cut leaves a stump.

- `saint-cloud-roots.webp` — Eugène Atget, Tree Roots, Saint-Cloud, negative 1906, print 1920s.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Eug%C3%A8ne_Atget_(French_-_Tree_Roots,_Saint-Cloud_-_Google_Art_Project.jpg
  From the 3296x4278 file, cropped to 33,2225,3230×1698; 2400x1262, 272 kB. Horizon line at 0.50.
  Edged: the dark earth reaches highest and the pale roots go to paper first, and the paper keeps contour lines of what went (`scripts/horizon-edges.js`).
  Ends *Atlas*.

## Talbot's leaf, c. 1839

- `talbot-leaf.webp` — William Henry Fox Talbot, Leaf, c. 1839. A photogenic drawing: the leaf laid on sensitised paper in the sun, so the print is a negative, the leaf pale on a dark ground.
  The Metropolitan Museum of Art, DP167360; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:-Leaf-_MET_DP167360.jpg
  From the 2439x1962 file, rotated 36.4° clockwise to lay the midrib level (`--rotate 36.4`, 3127x3027), cropped to 313,378,2502×1135, the upper half of the leaf, and negated; 2400x1089, 177 kB. Its darks are stretched to the house black again after the cut, since the mount it took away had been the darkest thing in the crop. Horizon line at 0.97, the midrib. Drawn whole from 0.42 down (`top`).
  Edged: found by its veins, which nothing else on the sheet has, and cut along its own teeth; the mount and the ground go to paper (`scripts/horizon-edges.js`). Printed as its own negative in dark mode, it is Talbot's negative again.
  Ended *Song* until the poem was withdrawn in December 2026; now drawn only on the index.

## A log jam on the Connecticut River, after 1898

- `log-jam.webp` — Detroit Publishing Company, A Log Jam on the Connecticut River, Connecticut, after 1898 (postcard no. 11760).
  New York Public Library, b12647398-69651; public domain.
  https://commons.wikimedia.org/wiki/File:A_Log_Jam_on_the_Connecticut_River,_Connecticut_(NYPL_b12647398-69651).tiff
  From the 2408x1620 TIFF, cropped to 157,551,2071×948, inside the card's border and above its printed caption; 2071x948, 135 kB. Horizon line at 0.44, the jam's far edge. Drawn whole from 0.36 down (`top`). A colour postcard, so it carries the halftone of the press.
  Edged: the hill and the sky go, and the jam ends on its own far edge, with the far bank's trees kept as far as their darks carry them (`scripts/horizon-edges.js`).
  Ended *The Carpenter* until the poem was withdrawn in December 2026; now drawn only on the index.

## Ground, stone and fire

Dunes, standing stones, a ruined aqueduct and an eruption: ground that people crossed, raised, built on or watched.

- `carson-dunes.webp` — Timothy H. O'Sullivan, Sand Dunes, Carson Desert, Nevada, 1867.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Timothy_O%27Sullivan_-_Sand_Dunes,_Carson_Desert,_Nevada_-_Google_Art_Project.jpg
  From the 3840x2805 file, cropped to 19,561,3802×1739; 2400x1098, 71 kB. Horizon line at 0.66.
  Ended *The Horse* until the poem was withdrawn in December 2026; now drawn only on the index.

- `carnac.webp` — Agence Rol, Carnac, les alignements, 1924.
  Bibliothèque nationale de France, btv1b53136834j; public domain.
  https://commons.wikimedia.org/wiki/File:Carnac,_les_alignements_-_btv1b53136834j.jpg
  From the 3840x2785 file, cropped to 461,1003,3180×1445; 2400x1091, 98 kB. Horizon line at 0.27. Sky lifted to the paper (`--lift 0.27`). Dust on the plate healed out of the sky: any speck darker than the sky around it, above the line, is replaced from a 15-pixel median; the plate's damaged corner and a blurred passer-by are cropped away.
  Ends *A Quiet Family*.

- `aqua-claudia.webp` — Unknown photographer, Aqua Claudia, the Roman Campagna, 1888.
  Hallwyl Museum, Stockholm, LSH 107565; public domain.
  https://commons.wikimedia.org/wiki/File:Aqua_Claudia_-_Hallwylska_museet_-_107565.tif
  From the 3840x3114 file, cropped to 134,529,3629×1650; 2400x1091, 163 kB. Horizon line at 0.32. Drawn whole from 0.13 down (`top`). Sky lifted to the paper (`--lift 0.32`).
  Ends *Thuragnosia: Parable of the Man Blind to Doors*.

- `vesuvius.webp` — Giorgio Sommer, Eruzione del Vesuvio, 26 April 1872 (no. 2503).
  Public domain.
  https://commons.wikimedia.org/wiki/File:Sommer,_Giorgio_(1834-1914)_-_n._2503_-_Napoli_-_Eruzione_del_Vesuvio_26_Aprile_1872.jpg
  From the 2108x1620 file, cropped to 63,648,1971×896; 1971x896, 87 kB. Horizon line at 0.72.
  Ends *My Mentorship Problem*.

- `inscription-rock.webp` — Timothy H. O'Sullivan, South Side of Inscription Rock, New Mexico, 1873, for the Wheeler survey. El Morro, where travellers cut their names and signs into the stone for three centuries.
  Library of Congress; public domain.
  https://commons.wikimedia.org/wiki/File:Timothy_O%27Sullivan,_South_side_of_Inscription_Rock,_New_Mexico,_1873.jpg
  From the 4239x3129 file, cropped to 0,0,4239×2769; 2400x1568, 157 kB. Horizon line at 0.97. Drawn whole from 0.03 down (`top`).
  Edged: his sky is the grey of the rock's own shaded faces, so the rock is found by its grain instead, and the sky is cut away along its outline (`scripts/horizon-edges.js`).
  Ends *The Gesture*.

## From the moon

NASA photographs are not subject to copyright in the United States.

- `earthrise.webp` — Apollo 8 crew, Earthrise, AS08-13-2329, 24 December 1968. The first photograph of the earth rising over the moon, on black-and-white film, minutes before the colour one.
  NASA; public domain.
  https://commons.wikimedia.org/wiki/File:AS08-13-2329.jpg
  From the 2457x2411 file, rotated 7.9° clockwise to level the lunar horizon (2765x2726), cropped to 180,1081,2340×1064 and negated; 2340x1064, 86 kB. Horizon line at 0.35. Drawn whole from 0.12 down (`top`). A black sky goes to the paper whole once it is negated, so the lift is run past the rim (`--lift 0.45`) to leave no grey above it: there is no air on the moon to haze it. Printed as its own negative in dark mode, as every horizon is, it becomes the photograph again.
  Ends *Brahmanda*.
