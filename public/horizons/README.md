# Horizons

Twenty-seven landscapes, one at the foot of every page.

This is a stand-in library: public-domain landscapes from Wikimedia Commons,
gathered in December 2026 to hold the place of the poet's own photographs until
they arrive. When they do, they go through the same script and the same rules,
and this file records them the same way.

Every file is public domain or CC0. None is redistributed as it was found:
each is cropped to a band about 2.2 to 1 around its horizon, cut clear of any
mount, border, caption, signature or stamp, turned to grey, softened very
slightly, and stretched onto the library's range (16 to 246, clipping 0.4% at
each end) so that five photographers' papers and a century of fading read as one
roll of film. `scripts/prepare-horizon.js` does all of
that, and `npm run verify` checks the result: the file exists, is wide enough
to cross a laptop, is a band rather than a frame, reaches the house black and
white, and is under 400 kB.

Nine of them go one step further. Where the land rises into a clear, pale
sky, the sky is lifted to white (`--lift`, with the horizon line), so the page
shows through it and the ridge meets the paper directly; darks are held and
nothing at or below the line moves. Those are marked `paper` in
`src/horizons.js`, and their entries below say so. A sky of cloud, storm, sea
or night is not lifted, because its darker clouds would be left standing on
bare paper as smudges; nor is a snow summit against grey, which would go with
the sky, nor a tree with light through its branches, whose gaps would go to
paper as flecks.

The site, not the file, does the rest. Each horizon is multiplied into the
paper, its top dissolved by a mask, and in dark mode printed as its own
negative. A grain tile, `grain.webp`, lies over every one of them: 180 pixels
of gaussian noise, generated rather than found, so it has no source.

Chosen for tone before subject, the way the collage was. A long calm sky, a
line, ground that reaches the bottom edge. Nothing captioned, and nothing that
illustrates the poem it ends by naming its objects back to it.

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
  From the 2000x1610 file, cropped to 0,483,2000×998; 2000x998, 83 kB. Horizon line at 0.78.
  Ends *The Dinner Party*.

- `white-pass.webp` — Ansel Adams, Clouds — White Pass, Kings River Canyon, California, c. 1936.
  U.S. National Archives, NARA 519930, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Clouds_-_White_Pass,_Kings_River_Canyon_(Proposed_as_a_national_park),%22_California,_1936.,_ca._1936_-_NARA_-_519930.jpg
  From the 2000x1563 file, cropped to 0,469,2000×907; 2000x907, 102 kB. Horizon line at 0.60.
  Ends *The Horse*.

- `rain-field.webp` — Ansel Adams, Corn Field, Indian Farm near Tuba City, Arizona, in Rain, 1941.
  U.S. National Archives, NARA 519987, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Corn_Field,_Indian_Farm_near_Tuba_City,_Arizona,_in_Rain,_1941.%22,_1941_-_NARA_-_519987.jpg
  From the 2000x1589 file, cropped to 0,0,2000×906; 2000x906, 157 kB. Horizon line at 0.12. Sky lifted to the paper (`--lift 0.12`).
  Ends *Love Outside Poems*.

- `firehole.webp` — Ansel Adams, Firehole River, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520005, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Firehole_River,_Yellowstone_National_Park,%22_Wyoming_-_NARA_-_520005.jpg
  From the 2000x1416 file, cropped to 0,0,2000×906; 2000x906, 137 kB. Horizon line at 0.28. Sky lifted to the paper (`--lift 0.28`).
  Ends *Circling Figures*.

- `geyser-pool.webp` — Ansel Adams, Fountain Geyser Pool, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520009, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Fountain_Geyser_Pool,_Yellowstone_National_Park,%22_Wyoming,_1933_-_1942_-_NARA_-_520009.jpg
  From the 2000x1451 file, cropped to 0,73,2000×914; 2000x914, 67 kB. Horizon line at 0.40.
  Ends *In / Of*.

- `canyon-rim.webp` — Ansel Adams, Grand Canyon National Park, Arizona, 1933–42.
  U.S. National Archives, NARA 519902, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Grand_Canyon_National_Park.%22_Arizona,_1933_-_1942_-_NARA_-_519902.jpg
  From the 2000x1603 file, cropped to 0,0,2000×914; 2000x914, 216 kB. Horizon line at 0.10. Sky lifted to the paper (`--lift 0.10`).
  Ends *Mercy*.

- `teton-lake.webp` — Ansel Adams, Grand Teton National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 519907, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Grand_Teton%22_National_Park,_Wyoming,_1933_-_1942_-_NARA_-_519907.jpg
  From the 2000x1599 file, cropped to 0,80,2000×911; 2000x911, 134 kB. Horizon line at 0.58. Sky lifted to the paper (`--lift 0.58`).
  Ends *Home Alone*.

- `glacier-cloud.webp` — Ansel Adams, In Glacier National Park, Montana, 1933–42.
  U.S. National Archives, NARA 519875, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22In_Glacier_National_Park,%22_Montana,_1933_-_1942_-_NARA_-_519875.jpg
  From the 2000x1587 file, cropped to 0,476,2000×905; 2000x905, 62 kB. Horizon line at 0.85.
  Ends *Summer*.

- `barren-range.webp` — Ansel Adams, In Rocky Mountain National Park, Colorado, 1933–42.
  U.S. National Archives, NARA 519964, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22In_Rocky_Mountain_National_Park,%22_Colorado,_panorama_of_barren_mountains_and_shadowed_valley.,_1933_-_1942_-_NARA_-_519964.jpg
  From the 2000x1544 file, cropped to 0,0,2000×911; 2000x911, 110 kB. Horizon line at 0.45. Sky lifted to the paper (`--lift 0.45`).
  Ends *Questions and Answers*.

- `owens-valley.webp` — Ansel Adams, Owens Valley from Sawmill Pass, Kings River Canyon, California, c. 1936.
  U.S. National Archives, NARA 519935, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Owens_Valley_from_Sawmill_Pass,_Kings_River_Canyon_(Proposed_as_a_national_park),%22_California,_1936.,_ca._1936_-_NARA_-_519935.jpg
  From the 2000x1447 file, cropped to 0,0,2000×912; 2000x912, 116 kB. Horizon line at 0.32. Sky lifted to the paper (`--lift 0.32`).
  Ends *Talking to Waiter*.

- `rac-lake.webp` — Ansel Adams, Rac Lake, Kings River Canyon, California, c. 1936.
  U.S. National Archives, NARA 519917, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Rac_Lake,_Kings_River_Canyon_(Proposed_as_a_national_park),%22_California,_1936.,_ca._1936_-_NARA_-_519917.jpg
  From the 1920x1410 file, cropped to 0,212,1920×874; 1920x874, 135 kB. Horizon line at 0.50. Sky lifted to the paper (`--lift 0.50`).
  Ends *Humility*.

- `st-marys.webp` — Ansel Adams, St. Mary's Lake, Glacier National Park, Montana, 1933–42.
  U.S. National Archives, NARA 519869, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22St._Mary%27s_Lake,_Glacier_National_Park,%22_Montana,_1933_-_1942_-_NARA_-_519869.jpg
  From the 1920x1532 file, cropped to 0,460,1920×873; 1920x873, 38 kB. Horizon line at 0.88.
  Ends *Musician’s Daughter*.

- `signal-mountain.webp` — Ansel Adams, Tetons from Signal Mountain, Grand Teton National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 519912, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Tetons_from_Signal_Mountain,%22_View_of_valley_and_snow-capped_mountains,_low_horizons,_Grand_Teton_National_Park,_Wyomin_-_NARA_-_519912.jpg
  From the 1920x1457 file, cropped to 0,583,1920×874; 1920x874, 94 kB. Horizon line at 0.66.
  Ends *The Carpenter*.

- `fishing-cone.webp` — Ansel Adams, The Fishing Cone — Yellowstone Lake, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520002, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22The_Fishing_Cone_-_Yellowstone_Lake,_Yellowstone_National_Park,%22_Wyoming.,_1933_-_1942_-_NARA_-_520002.jpg
  From the 1920x1527 file, cropped to 0,0,1920×870; 1920x870, 143 kB. Horizon line at 0.10.
  Ends the page that is not here.

- `snake-river.webp` — Ansel Adams, The Tetons — Snake River, Grand Teton National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 519904, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22The_Tetons_-_Snake_River,%22_Grand_Teton_National_Park,_Wyoming.,_1933_-_1942_-_NARA_-_519904.jpg
  From the 1920x1555 file, cropped to 0,156,1920×871; 1920x871, 73 kB. Horizon line at 0.50.
  Ends *My Mentorship Problem*.

- `two-medicine.webp` — Ansel Adams, Two Medicine Lake, Glacier National Park, Montana, 1933–42.
  U.S. National Archives, NARA 519874, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Two_Medicine_Lake,_Glacier_National_Park,%22_Montana,_1933_-_1942_-_NARA_-_519874.jpg
  From the 1920x1500 file, cropped to 0,570,1920×870; 1920x870, 39 kB. Horizon line at 0.82.
  Ends *The Gesture*.

- `mount-sheridan.webp` — Ansel Adams, Yellowstone Lake, Mt. Sheridan, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520001, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Yellowstone_Lake,_Mt._Sheridan,%22_Yellowstone_National_Park,_Wyoming.,_1933_-_1942_-_NARA_-_520001.jpg
  From the 1920x1342 file, cropped to 0,470,1920×872; 1920x872, 60 kB. Horizon line at 0.76.
  Ends *Gaps*.

- `overflow.webp` — Ansel Adams, Yellowstone Lake — Hot Springs Overflow, Yellowstone National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 520003, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:%22Yellowstone_Lake_-_Hot_Springs_Overflow,_Yellowstone_National_Park,%22_Wyoming.,_1933_-_1942_-_NARA_-_520003.jpg
  From the 1920x1548 file, cropped to 0,0,1920×867; 1920x867, 138 kB. Horizon line at 0.14.
  Ends *The Economy*.

- `jackson-lake.webp` — Ansel Adams, Jackson Lake with the Teton Range, Grand Teton National Park, Wyoming, 1933–42.
  U.S. National Archives, NARA 519909, made for the Department of the Interior; a federal work, public domain.
  https://commons.wikimedia.org/wiki/File:(Jackson_Lake_in_foreground,_with_Teton_Range_in_background,_view_looking_southwest_from_north_end_of_the_lake.),_Grand_-_NARA_-_519909.jpg
  From the 1920x1756 file, cropped to 0,0,1920×878; 1920x878, 70 kB. Horizon line at 0.42. Sky lifted to the paper (`--lift 0.42`).
  Ends *Old Man at Dinner*.

## Nineteenth-century seas and rivers

- `great-wave.webp` — Gustave Le Gray, The Great Wave, Sète, 1857.
  The Metropolitan Museum of Art, DP223650; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:-The_Great_Wave,_S%C3%A8te-_MET_DP223650.jpg
  From the 1920x1558 file, cropped to 38,312,1843×872; 1843x872, 70 kB. Horizon line at 0.42.
  Ends *Atlas*.

- `brig.webp` — Gustave Le Gray, Brig on the Water, 1856.
  Internet Archive item mma_brig_on_the_water_261937, from The Metropolitan Museum of Art; public domain.
  https://commons.wikimedia.org/wiki/File:Brig_on_the_Water_(IA_mma_brig_on_the_water_261937).jpg
  From the 1920x1512 file, cropped to 77,575,1766×801; 1766x801, 71 kB. Horizon line at 0.58.
  Ends *A Quiet Family*.

- `merced.webp` — Carleton Watkins, Merced River, Yosemite Valley, California, c. 1865.
  Public domain.
  https://commons.wikimedia.org/wiki/File:Carleton_Watkins,_Merced_River,_Yosemite_Valley,_California,_ca._1865.jpg
  From the 3840x2917 file, cropped to 0,438,3840×1750; 2400x1094, 344 kB. Horizon line at 0.50.
  Ends *The Tailors*.

- `pond-moonlight.webp` — Edward Steichen, Moonlight: The Pond, negative 1904, print 1906.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Edward_Steichen_-_Moonlight_-_The_Pond_-_Google_Art_Project.jpg
  From the 1920x1535 file, cropped to 38,230,1843×875; 1843x875, 317 kB. Horizon line at 0.32.
  Ends *Mother Dreams in Half-light*.

- `sun-normandy.webp` — Gustave Le Gray, An Effect of the Sun, Normandy, 1856.
  Cleveland Museum of Art, 1987.54; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:Gustave_Le_Gray_-_An_Effect_of_the_Sun,_Normandy_-_1987.54_-_Cleveland_Museum_of_Art.jpg
  From the 3840x2939 file, cropped to 115,823,3610×1646; 2400x1094, 105 kB. Horizon line at 0.62.
  Ends *Brahmanda*.

- `mediterranean.webp` — Gustave Le Gray, Cloudy Sky, Mediterranean Sea, 1857.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Gustave_Le_Gray_-_Cloudy_Sky,_Mediterranean_Sea_-_Google_Art_Project.jpg
  From the 1920x1423 file, cropped to 38,427,1843×840; 1843x840, 60 kB. Horizon line at 0.63.
  Ends *Song*.

- `solar-ocean.webp` — Gustave Le Gray, Solar Effect in the Clouds — Ocean, 1856.
  Public domain (Google Art Project reproduction).
  https://commons.wikimedia.org/wiki/File:Gustave_Le_Gray_-_Solar_Effect_in_the_Clouds--Ocean_(Effet_de_soleil_dans_les_nuages--ocean)_-_Google_Art_Project.jpg
  From the 1920x1549 file, cropped to 96,387,1728×790; 1728x790, 130 kB. Horizon line at 0.62.
  Ends *New Orleans*.

- `shoshone.webp` — Timothy H. O'Sullivan, Shoshone Falls, Snake River, Idaho, 1874.
  National Gallery of Art, 92334; CC0 (Open Access).
  https://commons.wikimedia.org/wiki/File:Timothy_H._O%27Sullivan,_Shoshone_Falls,_Snake_River,_Idaho,_1874,_NGA_92334.jpg
  From the 3840x2810 file, cropped to 0,422,3840×1742; 2400x1089, 141 kB. Horizon line at 0.30. Sky lifted to the paper (`--lift 0.30`).
  Ends *Thuragnosia: Parable of the Man Blind to Doors*.
