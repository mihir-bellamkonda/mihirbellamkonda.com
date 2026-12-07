import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ghost, rngFor } from '../src/asemic.js';
import { normalizeWords, specimenVocabulary } from '../src/specimen-vocabulary.js';
import studies from '../src/collage-studies.js';
import { HORIZONS, poemHorizons } from '../src/horizons.js';
import { EDGES } from './horizon-edges.js';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const poems = JSON.parse(fs.readFileSync(path.join(root, 'src/poems.json'), 'utf8'));
const dist = path.join(root, 'dist');
const failures = [];

const check = (condition, message) => {
  if (!condition) failures.push(message);
};

function metaContent(html, attribute, value) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const attributes = {};
    for (const match of tag.matchAll(/\b([:\w-]+)\s*=\s*(["'])(.*?)\2/g)) {
      attributes[match[1].toLowerCase()] = match[3];
    }
    if (attributes[attribute] === value) return attributes.content || '';
  }
  return '';
}

function jpegDimensions(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;

  const startOfFrameMarkers = new Set([
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7,
    0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf
  ]);
  let dimensions = null;
  let offset = 2;

  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) return null;
    while (buffer[offset] === 0xff) offset += 1;
    const marker = buffer[offset];
    offset += 1;

    if (marker === 0xd9) return null;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 1 >= buffer.length) return null;

    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) return null;
    if (startOfFrameMarkers.has(marker) && segmentLength >= 7) {
      dimensions = {
        height: buffer.readUInt16BE(offset + 3),
        width: buffer.readUInt16BE(offset + 5)
      };
    }
    if (marker === 0xda) return dimensions;
    offset += segmentLength;
  }

  return null;
}

function verifySocialPreview() {
  const indexPath = path.join(dist, 'index.html');
  if (!fs.existsSync(indexPath)) return;

  const html = fs.readFileSync(indexPath, 'utf8');
  const ogImage = metaContent(html, 'property', 'og:image');
  const secureImage = metaContent(html, 'property', 'og:image:secure_url');
  const twitterImage = metaContent(html, 'name', 'twitter:image');
  const imageType = metaContent(html, 'property', 'og:image:type');
  const imageWidth = Number(metaContent(html, 'property', 'og:image:width'));
  const imageHeight = Number(metaContent(html, 'property', 'og:image:height'));
  const imageAlt = metaContent(html, 'property', 'og:image:alt');
  const twitterAlt = metaContent(html, 'name', 'twitter:image:alt');

  check(Boolean(ogImage), 'Open Graph preview image is missing.');
  check(secureImage === ogImage, 'Open Graph secure preview URL does not match og:image.');
  check(twitterImage === ogImage, 'Twitter and Open Graph preview URLs do not match.');
  check(imageType === 'image/jpeg', 'Preview image must declare image/jpeg.');
  check(Boolean(imageAlt), 'Open Graph preview alt text is missing.');
  check(twitterAlt === imageAlt, 'Twitter and Open Graph preview alt text do not match.');
  if (!ogImage) return;

  let imageUrl;
  try {
    imageUrl = new URL(ogImage);
    check(imageUrl.protocol === 'https:', 'Preview image URL must use HTTPS.');
    check(imageUrl.hostname === 'mihirbellamkonda.com', 'Preview image URL must use the canonical hostname.');
  } catch {
    failures.push('Preview image URL is invalid.');
    return;
  }

  const publicRoot = path.resolve(root, 'public');
  let imagePath;
  try {
    imagePath = path.resolve(publicRoot, `.${decodeURIComponent(imageUrl.pathname)}`);
  } catch {
    failures.push('Preview image path contains invalid URL encoding.');
    return;
  }
  check(imagePath.startsWith(`${publicRoot}${path.sep}`), 'Preview image resolves outside public/.');
  check(fs.existsSync(imagePath), `Preview image ${imageUrl.pathname} is missing.`);
  if (!imagePath.startsWith(`${publicRoot}${path.sep}`) || !fs.existsSync(imagePath)) return;

  const image = fs.readFileSync(imagePath);
  const hasEndMarker = image.length >= 2
    && image[image.length - 2] === 0xff
    && image[image.length - 1] === 0xd9;
  const dimensions = jpegDimensions(image);

  check(image.length <= 500 * 1024, `Preview image is ${image.length} bytes; keep it below 500 KB.`);
  check(hasEndMarker, 'Preview JPEG is truncated or missing its end marker.');
  check(Boolean(dimensions), 'Preview image is not a readable JPEG.');
  if (!dimensions) return;

  check(dimensions.width >= 1200 && dimensions.height >= 630, 'Preview image dimensions are too small.');
  check(imageWidth === dimensions.width, 'Declared preview width does not match the image.');
  check(imageHeight === dimensions.height, 'Declared preview height does not match the image.');
}

function verifyPoemSocialPreview(poem, page) {
  const expectedUrl = `https://mihirbellamkonda.com/social/poems/${poem.path}.jpg`;
  const ogImage = metaContent(page, 'property', 'og:image');
  const imageAlt = metaContent(page, 'property', 'og:image:alt');

  check(ogImage === expectedUrl, `${poem.slug}: Open Graph image does not use its poem card.`);
  check(metaContent(page, 'property', 'og:image:secure_url') === expectedUrl, `${poem.slug}: secure Open Graph image does not match.`);
  check(metaContent(page, 'name', 'twitter:image') === expectedUrl, `${poem.slug}: Twitter image does not match its poem card.`);
  check(metaContent(page, 'property', 'og:image:type') === 'image/jpeg', `${poem.slug}: poem card must declare image/jpeg.`);
  check(Number(metaContent(page, 'property', 'og:image:width')) === 1200, `${poem.slug}: poem card width must be 1200.`);
  check(Number(metaContent(page, 'property', 'og:image:height')) === 630, `${poem.slug}: poem card height must be 630.`);
  check(Boolean(imageAlt), `${poem.slug}: poem card alt text is missing.`);
  check(metaContent(page, 'name', 'twitter:image:alt') === imageAlt, `${poem.slug}: poem card alt text differs between metadata formats.`);

  const cardPath = path.join(root, 'public', 'social', 'poems', `${poem.path}.jpg`);
  check(fs.existsSync(cardPath), `${poem.slug}: generated poem card is missing.`);
  if (!fs.existsSync(cardPath)) return;

  const card = fs.readFileSync(cardPath);
  const dimensions = jpegDimensions(card);
  const hasEndMarker = card.length >= 2
    && card[card.length - 2] === 0xff
    && card[card.length - 1] === 0xd9;

  check(card.length <= 250 * 1024, `${poem.slug}: poem card is ${card.length} bytes; keep it below 250 KB.`);
  check(hasEndMarker, `${poem.slug}: poem card is truncated or missing its end marker.`);
  check(Boolean(dimensions), `${poem.slug}: poem card is not a readable JPEG.`);
  if (dimensions) {
    check(dimensions.width === 1200 && dimensions.height === 630, `${poem.slug}: poem card is not 1200 × 630.`);
  }
}

check(poems.length > 0, 'No poems were generated.');
check(fs.existsSync(path.join(dist, 'index.html')), 'The production index is missing.');
verifySocialPreview();

const rootHtml = fs.existsSync(path.join(dist, 'index.html'))
  ? fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  : '';
check(rootHtml.includes('class="static-home"'), 'Homepage no-JavaScript reading copy is missing.');
check(rootHtml.includes('class="static-home-index"'), 'Homepage no-JavaScript poem index is missing.');
check(rootHtml.includes('<h3>selected</h3>'), 'Homepage selected-poems group is missing.');
check(rootHtml.includes('<h3>archive</h3>'), 'Homepage poem archive group is missing.');
check(rootHtml.includes('read poems →'), 'Homepage reading call to action is unclear.');
check(/<script\b[^>]*type="application\/ld\+json"/i.test(rootHtml), 'Homepage structured data is missing.');
check(rootHtml.includes('"@type":"Person"'), 'Homepage Person structured data is missing.');
check(rootHtml.includes('"@type":"WebSite"'), 'Homepage WebSite structured data is missing.');

const indexPagePath = path.join(dist, 'poems', 'index.html');
check(fs.existsSync(indexPagePath), 'The /poems/ index page is missing.');
if (fs.existsSync(indexPagePath)) {
  const indexHtml = fs.readFileSync(indexPagePath, 'utf8');
  check(indexHtml.includes('<title>Poems — Mihir Bellamkonda</title>'), '/poems/: title is missing.');
  check(indexHtml.includes('<link rel="canonical" href="https://mihirbellamkonda.com/poems/">'), '/poems/: canonical URL is missing.');
  check(indexHtml.includes('class="static-home-index"'), '/poems/: no-JavaScript poem index is missing.');
  for (const poem of poems) {
    check(indexHtml.includes(`href="${poem.url}"`), `/poems/: no-JavaScript index does not link ${poem.slug}.`);
  }
}

// The email address is assembled in the browser, never shipped whole.
for (const file of ['index.html', 'poems/index.html', '404.html']) {
  const target = path.join(dist, file);
  if (fs.existsSync(target)) {
    check(!fs.readFileSync(target, 'utf8').includes('bellamkonda@gmail'), `${file}: email address is written out whole.`);
  }
}
const assetsDir = path.join(dist, 'assets');
if (fs.existsSync(assetsDir)) {
  for (const asset of fs.readdirSync(assetsDir).filter(name => name.endsWith('.js'))) {
    check(!fs.readFileSync(path.join(assetsDir, asset), 'utf8').includes('bellamkonda@gmail'), `${asset}: email address is written out whole.`);
  }
}

const paths = new Set();
const titles = new Set();

for (const poem of poems) {
  check(Boolean(poem.title), `${poem.slug}: missing title.`);
  check(Boolean(poem.content.trim()), `${poem.slug}: empty poem.`);
  check(!paths.has(poem.path), `${poem.slug}: duplicate public path ${poem.path}.`);
  check(!titles.has(poem.title), `${poem.slug}: duplicate title ${poem.title}.`);
  paths.add(poem.path);
  titles.add(poem.title);

  if (poem.unpublished) {
    check(!poem.published_in, `${poem.slug}: marked unpublished but names a venue.`);
    check(!poem.external_url, `${poem.slug}: marked unpublished but carries a venue URL.`);
    check(Boolean(poem.date), `${poem.slug}: unpublished poems still need a date for the year.`);
  }

  if (poem.external_url) {
    try {
      const url = new URL(poem.external_url);
      check(url.protocol === 'https:', `${poem.slug}: venue URL must use HTTPS.`);
    } catch {
      failures.push(`${poem.slug}: invalid venue URL.`);
    }
  }

  if (poem.audio) {
    check(poem.audio.startsWith('/audio/'), `${poem.slug}: audio must live beneath /audio/.`);
    check(
      fs.existsSync(path.join(root, 'public', poem.audio.replace(/^\//, ''))),
      `${poem.slug}: audio file ${poem.audio} is missing.`
    );
  }

  const sourceLines = poem.content.split('\n').filter(line => line.trim()).length;
  const renderedLines = poem.stanzas.flat().length;
  check(
    sourceLines === renderedLines,
    `${poem.slug}: generated line count ${renderedLines} differs from source count ${sourceLines}.`
  );

  const signatureOptions = { x: 0, width: 620, height: 420, size: 0, maxLines: 0 };
  const first = ghost(poem.content, { ...signatureOptions, rng: rngFor(`${poem.slug}::verify`) });
  const second = ghost(poem.content, { ...signatureOptions, rng: rngFor(`${poem.slug}::verify`) });
  check(JSON.stringify(first) === JSON.stringify(second), `${poem.slug}: signature is not deterministic.`);

  const bodyWords = new Set(normalizeWords(poem.content));
  const titleWords = new Set(normalizeWords(poem.title));
  const specimenWords = specimenVocabulary[poem.path];
  check(Boolean(specimenWords), `${poem.slug}: specimen vocabulary is missing.`);
  if (specimenWords) {
    check(specimenWords.length === 4, `${poem.slug}: specimen vocabulary must contain four words.`);
    check(new Set(specimenWords).size === specimenWords.length, `${poem.slug}: specimen vocabulary repeats a word.`);
    for (const word of specimenWords) {
      const normalized = normalizeWords(word)[0];
      check(bodyWords.has(normalized), `${poem.slug}: specimen word “${word}” is absent from the poem body.`);
      check(!titleWords.has(normalized), `${poem.slug}: specimen word “${word}” also occurs in the title.`);
    }
  }

  const pagePath = path.join(dist, 'poem', poem.path, 'index.html');
  check(fs.existsSync(pagePath), `${poem.slug}: static poem page is missing.`);
  if (!fs.existsSync(pagePath)) continue;

  const page = fs.readFileSync(pagePath, 'utf8');
  check(/<script\b[^>]*type="application\/ld\+json"/i.test(page), `${poem.slug}: structured data is missing.`);
  check(page.includes('https://schema.org'), `${poem.slug}: schema context is missing.`);
  check(page.includes('<noscript>'), `${poem.slug}: no-JavaScript reading copy is missing.`);
  // Matched on the class rather than the whole attribute: a prose poem carries
  // `static-prose` alongside it, and an exact-string check called the verse
  // missing the moment a second class was added.
  check(/class="static-verse(?:\s[^"]*)?"/.test(page), `${poem.slug}: static verse is missing.`);
  check(page.includes(`<h1>${poem.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</h1>`), `${poem.slug}: static title does not match.`);
  check(page.includes(`https://mihirbellamkonda.com${poem.url}`), `${poem.slug}: canonical URL is missing.`);
  verifyPoemSocialPreview(poem, page);
}

const sitemapPath = path.join(dist, 'sitemap.xml');
check(fs.existsSync(sitemapPath), 'Sitemap is missing.');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  check(sitemap.includes('https://mihirbellamkonda.com/poems/</loc>'), '/poems/: missing from sitemap.');
  for (const poem of poems) {
    check(sitemap.includes(`https://mihirbellamkonda.com${poem.url}`), `${poem.slug}: missing from sitemap.`);
  }
}


/**
 * The folio's own standards, checked rather than remembered.
 *
 * Nothing here used to be verified at all: a plate could be renamed, mistyped
 * or left out of the studies entirely and the build would pass, because the
 * only thing that noticed was a 404 in a reader's browser. Both plate faults
 * found in the September audit — one missing its feathered edge, one so flat
 * it was 97% featureless — would have been caught here for nothing.
 */
const plates = new Map();
for (const poem of poems) {
  const study = studies[poem.path];
  check(Boolean(study), `${poem.slug}: no collage study.`);
  if (!study) continue;
  for (const layer of ['primary', 'secondary', 'tertiary']) {
    const asset = study[layer];
    if (!asset) continue;
    const file = path.join(root, 'public', asset.replace(/^\//, ''));
    check(fs.existsSync(file), `${poem.slug}: ${layer} plate ${asset} is missing.`);
    if (asset.endsWith('.webp') && fs.existsSync(file)) plates.set(asset, file);
  }
}

for (const [asset, file] of plates) {
  const { data, info } = await sharp(file).toColourspace('srgb').ensureAlpha()
    .raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) {
    failures.push(`${asset}: could not be read as RGBA.`);
    continue;
  }

  // Measured inside the feather. Measuring the whole file measures the
  // transparent border, which is dark, and says nothing about the picture.
  let opaque = 0, sum = 0, sumSquares = 0;
  for (let i = 0; i < info.width * info.height; i++) {
    if (data[i * 4 + 3] < 200) continue;
    const value = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    opaque++;
    sum += value;
    sumSquares += value * value;
  }
  const mean = sum / opaque;
  const deviation = Math.sqrt(sumSquares / opaque - mean * mean);
  const share = opaque / (info.width * info.height);

  check(share < 0.95, `${asset}: no feathered edge — it will read as a hard rectangle beside twenty soft ones.`);

  // A vignette is not a feather. The house edge is a rectangle inset 6% and
  // blurred, so the corner of that inset rectangle stays opaque; an oval
  // vignette erases it. Two plates shipped with the vignette baked into both
  // their alpha and their pixels and ended in a circle rather than on their
  // tear — night-fountain under Mother Dreams, and lunar-disc under Brahmanda.
  // Nothing caught it, because every other measure here was in range.
  const cornerAlpha = data[(Math.round(info.height * 0.06) * info.width
    + Math.round(info.width * 0.06)) * 4 + 3];
  check(cornerAlpha >= 60, `${asset}: the edge falls off as an oval, not the house rectangle — alpha is ${cornerAlpha} at the inset corner. A photograph ends on its tear, not in a circle.`);
  check(mean > 140 && mean < 232, `${asset}: tone sits at ${mean.toFixed(0)}, outside the folio's range; it has probably not been through the house treatment.`);
  check(deviation > 3, `${asset}: almost no tonal variation (${deviation.toFixed(0)}); the plate is effectively blank.`);
  check(deviation < 45, `${asset}: contrast of ${deviation.toFixed(0)} will shout against the rest.`);
}

/**
 * The horizons, held to the standard prepare-horizon.js writes them to.
 *
 * Every poem ends on one, so a poem without a horizon is a page that ends on
 * bare paper while the other twenty-five end on land. A missing file is the
 * same fault the plates had: nothing fails until a reader sees the gap.
 */
const horizonFiles = new Map(
  Object.keys(HORIZONS).map(name => [name, path.join(root, 'public/horizons', `${name}.webp`)])
);
const horizonUsers = new Map();
for (const poem of poems) {
  const name = poemHorizons[poem.path];
  check(Boolean(name), `${poem.slug}: no horizon. Give it one in src/horizons.js.`);
  if (!name) continue;
  check(Boolean(HORIZONS[name]), `${poem.slug}: horizon ${name} is not in the library.`);
  if (horizonUsers.has(name)) {
    failures.push(`${poem.slug}: horizon ${name} already ends ${horizonUsers.get(name)}; a poem's horizon is its own.`);
  }
  horizonUsers.set(name, poem.slug);
}

const horizonNotes = fs.readFileSync(path.join(root, 'public/horizons/README.md'), 'utf8');
for (const name of Object.keys(EDGES)) {
  check(Boolean(HORIZONS[name]?.edge), `${name}: scripts/horizon-edges.js cuts it, but src/horizons.js does not mark it edge, so the band will lay a gradient over its own edge.`);
}
for (const [name, file] of horizonFiles) {
  const line = HORIZONS[name].line;
  check(typeof line === 'number' && line > 0 && line < 1, `${name}: its horizon line must be a share of the height, between 0 and 1.`);
  check(horizonNotes.includes(`\`${name}.webp\``), `${name}: not recorded in public/horizons/README.md — every horizon carries its source and rights.`);
  check(fs.existsSync(file), `${name}: /horizons/${name}.webp is missing.`);
  if (!fs.existsSync(file)) continue;

  const { data, info } = await sharp(file).greyscale().raw().toBuffer({ resolveWithObject: true });
  const histogram = new Uint32Array(256);
  for (let i = 0; i < info.width * info.height; i++) histogram[data[i * info.channels]]++;
  const total = info.width * info.height;
  const at = share => {
    let seen = 0;
    for (let value = 0; value < 256; value++) {
      seen += histogram[value];
      if (seen >= total * share) return value;
    }
    return 255;
  };
  const kb = fs.statSync(file).size / 1024;

  check(info.width >= 1600, `${name}: ${info.width}px wide; a horizon runs the width of a laptop and needs at least 1600.`);
  check(info.width / info.height > 1.5, `${name}: ${info.width}×${info.height} is not a band. Crop it around the horizon, about 2.2 to 1.`);
  // The stretch prepare-horizon.js applies pins the 0.4% and 99.6% points to
  // the house black and white (16 and 246), so those two points are read
  // rather than the 1% and 99%: a nocturne whose only light is a moon has a
  // 99th percentile of 189 and is still a finished print. Every prepared file
  // lands at 13-19 and 245-248; the raw downloads ran from 0 to 59 and from
  // 140 to 251. A file outside the band has not been through the script.
  // A clear sky lifted to the paper (`paper`, prepared with --lift) reaches
  // white instead, and has to: a lifted sky that stops short of it is a grey
  // wash under a short dissolve, which is the one thing the lift is for.
  const black = at(0.004);
  const white = at(0.996);
  check(black >= 10 && black <= 24, `${name}: its black point is ${black}, not the house 16. Put it through scripts/prepare-horizon.js.`);
  // An edged horizon is cut along its own shapes in the file and printed with
  // no gradient, so its paper has to be paper: a cut that stops short of white
  // leaves a grey sheet standing where the picture was meant to give out.
  if (HORIZONS[name].edge) {
    check(Boolean(EDGES[name]), `${name}: marked edge, but scripts/horizon-edges.js has no recipe for it.`);
    check(white >= 252, `${name}: marked edge, but its white point is ${white}. Put it through scripts/prepare-horizon.js, which cuts it by its recipe.`);
  } else if (HORIZONS[name].paper) {
    check(white >= 252, `${name}: marked paper, but its white point is ${white}, so its sky never reaches the page. Prepare it with --lift ${line}.`);
  } else {
    check(white >= 240 && white <= 250, `${name}: its white point is ${white}, not the house 246. Put it through scripts/prepare-horizon.js${white > 250 ? ', without --lift, or mark it paper in src/horizons.js' : ''}.`);
  }
  check(kb < 400, `${name}: ${kb.toFixed(0)} kB. Every page loads one; keep it under 400.`);
}

// The policy travels in a meta tag (Pages cannot set headers), so a page
// generated without it is a page without it.
for (const page of ['index.html', '404.html', 'poems/index.html', ...poems.map(poem => `poem/${poem.path}/index.html`)]) {
  const file = path.join(dist, page);
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  check(/<meta http-equiv="Content-Security-Policy" content="[^"]*script-src 'self'/.test(html), `${page}: no Content-Security-Policy.`);
}

const robotsPath = path.join(dist, 'robots.txt');
check(fs.existsSync(robotsPath), 'robots.txt is missing.');
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  check(robots.includes('Sitemap: https://mihirbellamkonda.com/sitemap.xml'), 'robots.txt does not point to the sitemap.');
}

if (failures.length) {
  console.error(`Site verification failed (${failures.length}):`);
  failures.forEach(message => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`Verified ${poems.length} poems, ${plates.size} plates, ${horizonFiles.size} horizons, social previews, static reading copies, metadata, URLs, signatures, and the content security policy.`);
