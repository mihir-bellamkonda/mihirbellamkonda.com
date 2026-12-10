<template>
  <div class="about-page">
    <div class="inner">
      <div class="chrome">
        <span>mihirbellamkonda.com</span>
        <a href="/poems/">poems</a>
      </div>

      <main class="opening" id="main" tabindex="-1">
        <h1 data-page-heading tabindex="-1"><a class="name-link" href="/poems/">Mihir Bellamkonda</a></h1>

        <!-- Every word is its own box, so that it can come off the page on
             its own (`falling-bio.js`). The tags inside each word run on
             without whitespace on purpose: a space there would be a space on
             the page. -->
        <p class="bio">
          <template v-for="(word, i) in words" :key="i">
            <span
              :ref="el => { wordEls[i] = el; }"
              class="word"
              :class="fallen[i]"
            ><template v-for="(part, j) in word.parts" :key="j"><a
              v-if="part.mail"
              :href="mailHref"
              @pointerenter="revealMail"
              @focus="revealMail"
              @touchstart.passive="revealMail"
              @click="revealMail"
            >{{ part.text }}</a><a
              v-else-if="part.href"
              :href="part.href"
              rel="me noopener"
              target="_blank"
            >{{ part.text }}</a><template v-else>{{ part.text }}</template></template></span>{{ word.after }}
          </template>
        </p>

        <p class="enter"><a href="/poems/">read poems →</a></p>
      </main>

      <div class="rest"></div>

      <!-- One word from the poems, in the hand, in the corner. It is a real
           word out of a real poem and it is unreadable, which is this whole
           site in miniature.

           One visit in twenty the angel comes instead, and it does not take
           the word's corner: it stands the full height of the right third,
           beside the name. It is the same figure as the hidden page's, so a
           reader who has never pressed the manicule sees it once and has
           nowhere to go with it, and a reader who has recognises it. -->
      <!-- The marks are the link rather than sitting inside one, so the
           anchor is the sized, positioned box and each mark fills it: both
           `AngelusNovus` and `AsemicMarks` are 100% of whatever holds them.

           Hidden from assistive technology and out of the tab order on
           purpose. They are unreadable drawings, they go where "read poems →"
           already goes, and that link is right above them with a real name —
           three tab stops to one destination, two of them called nothing, is
           worse for a screen reader than one. This is a target for a pointer
           that has wandered onto the only other thing on the page. -->
      <a
        v-if="angel"
        class="corner-mark corner-mark--angel"
        href="/poems/"
        aria-hidden="true"
        tabindex="-1"
      ><AngelusNovus /></a>

      <a
        v-else
        class="corner-mark corner-mark--word"
        href="/poems/"
        aria-hidden="true"
        tabindex="-1"
      ><AsemicMarks
        :text="word"
        :seed="`about::${word}`"
        :size="22"
        :max-lines="1"
      /></a>
    </div>

    <!-- A different horizon every visit, like the word above it, and always
         still water: the word stands in the top quarter of the band, and only
         water keeps the land down at the line and that sky open. The line is
         set lower than on a poem page, at 0.8, so a far range like Mount
         Sheridan's stays under the word on a laptop rather than running
         behind it. On a laptop it sits at the foot of the first screen, so the
         opening is a name, a paragraph, and a shore coming up under them. -->
    <HorizonBand class="opening-horizon" :horizon="horizon" :line-at="0.8" />

    <FooterNav here="about" />
  </div>
</template>

<script setup>
import { defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import FooterNav from './FooterNav.vue';
import AsemicMarks from './AsemicMarks.vue';
import HorizonBand from './HorizonBand.vue';
import poems from '../poems.json';
import { horizonForOpening } from '../horizons.js';
import { BIO } from '../bio.js';
import { bioWords, createFall, fallMotion } from '../falling-bio.js';
import { prefersReducedMotion } from '../motion.js';

const horizon = horizonForOpening();

/**
 * A different word every visit, drawn from every word in the book.
 *
 * Everywhere else the marks are seeded from the poem, so a poem's signature is
 * the same for every reader forever. That rule is about a poem's own hand and
 * does not reach here: this is the house drawing one word out of the hat on
 * the way in. The choosing is random; the writing is not — the same word comes
 * out in the same hand every time it comes up.
 *
 * The hat used to hold the eighty-four words curated in
 * `specimen-vocabulary.js`, which are picked to sit beside a particular poem
 * rather than to stand on their own. It holds the whole book now — 1292
 * distinct words — and it is derived from `poems.json`, which is generated from
 * the markdown at build time. A poem added tomorrow brings its words with it
 * and nothing here needs editing.
 *
 * Bounded by what the corner will actually hold. This mark is drawn at a fixed
 * size rather than fitted to its box, so a long word does not shrink to fit —
 * it runs off the edge, which is the same way the hyphen bug showed itself.
 * Measured at size 22 against the narrowest the box gets (9rem, 144px): nine
 * letters is the most that fits, `lawnmower` landing exactly on it, and ten
 * overflows. Under four letters there is not enough mark to be worth looking at.
 */
const WORDS = [...new Set(
  poems
    .flatMap(poem => String(poem.content || '').split(/\s+/))
    .map(word => word
      .replace(/[*_]/g, '')
      .replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, ''))
    .filter(word => word.length >= 4 && word.length <= 9)
)];

// Forty kilobytes of traced contour is a lazy chunk, so nineteen visits in
// twenty never fetch it.
const AngelusNovus = defineAsyncComponent(() => import('./AngelusNovus.vue'));
const angel = Math.floor(Math.random() * 20) === 0;

const word = WORDS[Math.floor(Math.random() * WORDS.length)] || 'analemma';

// The address is assembled only when a reader reaches for the link — pointer,
// focus, or touch, all of which come before the click — so it never sits whole
// in the page or the bundle for an address harvester to read.
const MAILBOX = ['mihir.bellamkonda', 'gmail.com'];
const mailHref = ref('#email');

function revealMail() {
  mailHref.value = 'mailto:' + MAILBOX.join('@');
}

/**
 * Left open, the bio lets go of its words until the page says only the name.
 * The when and the which are in `falling-bio.js`; this is the drawing.
 *
 * A falling word is animated where it stands and then left in place at no
 * opacity, so the paragraph never reflows round the hole and a screen reader
 * still has the whole bio. A link that has fallen comes back into its place
 * while it holds the keyboard's focus, rather than being an invisible stop.
 *
 * Each word falls until its top edge has cleared the foot of the window, and
 * `fallMotion` adds whatever its turn and its last swing could lift it by, so
 * it is only set at no opacity once it is off screen, where the change cannot
 * be seen. The page clips whatever passes its own foot, so a fall never
 * lengthens it.
 */
const words = bioWords(BIO);
const wordEls = [];
const fallen = reactive(words.map(() => ''));
const landing = [];
let fall = null;

// In development, `?fall=20` runs the clock twenty times over, to watch it
// without sitting for five minutes. The words themselves fall at their own
// speed either way.
const pace = import.meta.env.DEV
  ? Number(new URLSearchParams(window.location.search).get('fall')) || 1
  : 1;

function letGo(index) {
  const el = wordEls[index];
  if (!el) return;

  const box = el.getBoundingClientRect();
  const drop = Math.min(1600, Math.max(160, window.innerHeight - box.top + 12));
  const motion = fallMotion(drop, { width: box.width, height: box.height, heft: words[index].heft });

  fallen[index] = 'falling';
  el.style.transformOrigin = motion.origin;
  const animation = el.animate?.(motion.keyframes, { duration: motion.duration, fill: 'forwards' });

  landing.push(setTimeout(() => {
    fallen[index] = 'gone';
    animation?.cancel();
    el.style.transformOrigin = '';
  }, animation ? motion.duration : 0));
}

onMounted(() => {
  if (prefersReducedMotion()) return;
  fall = createFall({ words, fall: letGo, pace });
});

onBeforeUnmount(() => {
  fall?.stop();
  landing.forEach(clearTimeout);
});
</script>

<style scoped>
/* The full-bleed green cover is gone. The opening is the same ground the
   poems sit on, so arriving and reading are one surface. */
.about-page {
  background: var(--a-bg);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  /* A falling word drifts sideways and turns about one corner, so its free
     end swings past wherever it lands. Near the foot of a phone that would
     widen or lengthen the page for the second it takes to fall. `clip`, not
     `hidden`, so nothing here becomes a scroller. */
  overflow: clip;
}

.inner {
  position: relative;
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 clamp(1.25rem, 5vw, 4.5rem);
}

.chrome {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1.5rem;
  padding: clamp(1.4rem, 4vw, 2.4rem) 0 0;
  font-family: var(--f-cat);
  font-size: 0.64rem;
  letter-spacing: 0.18em;
  color: var(--a-faint);
}

.chrome a {
  color: var(--a-faint);
  text-decoration: none;
  border-bottom: 1px solid transparent;
}

.chrome a:hover {
  color: var(--a-ink);
  border-bottom-color: var(--a-hair);
}

/* The name used to arrive at a quarter of the way down a blank screen. The
   screen now has ground at its foot, and the name sits a little higher over
   it, so a laptop sees the whole opening — name, paragraph, landscape — at
   once. */
.opening {
  padding: clamp(6rem, 22vh, 13rem) 0 0;
  max-width: 42rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.opening h1 {
  font-family: var(--f-display);
  font-weight: 400;
  font-size: clamp(2.6rem, 7vw, 4.4rem);
  line-height: 1;
  margin: 0;
  color: var(--a-ink);
}

/* The name goes where the arrow goes. It keeps the heading's colour and
   weight — it is the page's title before it is a link — and says so only
   under the pointer. */
.name-link {
  color: inherit;
  text-decoration: none;
  transition: color 220ms ease;
}

.name-link:hover,
.name-link:focus-visible {
  color: var(--accent);
}

.bio {
  margin: 0;
  max-width: 46ch;
  font-size: 1.02rem;
  line-height: 1.8;
  color: var(--a-ink-2);
  /* The venues are held together with non-breaking spaces, so a narrow
     column can strand "The Offing," alone on a short line. Let the browser
     even the rag out instead. */
  text-wrap: pretty;
}

.bio a {
  color: inherit;
  border-bottom: 1px solid var(--a-hair);
}

.bio a:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

/* At rest a word is plain inline text, so the paragraph wraps and is read
   aloud exactly as one run of prose; made a block each, some screen readers
   step through a bio word by word. Only a word that is falling becomes an
   inline block, because an inline box cannot take a transform, and a single
   word is the same width either way, so the line does not move when it does. */
.word.falling {
  display: inline-block;
  position: relative;
  z-index: 1;
  pointer-events: none;
  will-change: transform, opacity;
}

.word.gone {
  opacity: 0;
  pointer-events: none;
}

.word.gone:focus-within {
  opacity: 1;
  pointer-events: auto;
}

.enter {
  margin: 0;
  font-family: var(--f-cat);
  font-size: 0.64rem;
  letter-spacing: 0.18em;
}

.enter a {
  color: var(--a-ink);
  text-decoration: none;
  border-bottom: 1px solid var(--a-hair);
  padding-bottom: 0.2rem;
}

.enter a:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

/* The horizon's sky is empty paper at its top, so it is allowed to rise into
   the room the corner word stands in rather than starting below it. The
   page's own content stays above it. */
.inner {
  z-index: 1;
}

.rest {
  height: clamp(4.5rem, 12vh, 8rem);
}

.opening-horizon {
  --horizon-height: clamp(9rem, 26vh, 16rem);
  margin-top: calc(-1 * clamp(4.5rem, 12vh, 8rem));
}

/* The angel stands in the right third of the page, full height, while the
   name and the bio keep the left. It is not the word's corner mark at a
   larger size — it is the other thing on the page, and it is read against the
   name rather than tucked under it.

   The box now lives on the anchor, which sidesteps a fight this rule used to
   lose: `AngelusNovus` sets `width: 100%; height: 100%` on its own root, a
   scoped class from here landed at the same specificity, and source order
   quietly discarded every size the page asked for — which is why the figure
   once filled `.inner` and sat across the name. Sizing the parent instead
   means the child's 100% is exactly what is wanted. */
.corner-mark {
  position: absolute;
  display: block;
  opacity: 0.62;
  cursor: pointer;
  transition: opacity 220ms ease;
  -webkit-tap-highlight-color: transparent;
}

.corner-mark:hover,
.corner-mark:focus-visible {
  opacity: 0.88;
}

.corner-mark--angel {
  right: clamp(1.25rem, 4vw, 3.5rem);
  top: 50%;
  bottom: auto;
  transform: translateY(-50%);
  width: min(32vw, 440px);
  height: min(88vh, 860px);
  z-index: 0;
}

/* Low and to the right, where a hand signs off. */
.corner-mark--word {
  right: clamp(1.25rem, 5vw, 4.5rem);
  bottom: clamp(1.5rem, 5vh, 3.5rem);
  width: clamp(9rem, 16vw, 12rem);
  height: 3rem;
}

/* A third of a phone is not a lane. There is no column to stand beside at
   this width — centred vertically the figure lies across the bio, and a
   watermark under running text is a worse idea than either arrangement — so
   it drops to the empty page below the last line and keeps out of the way. */
@media (max-width: 860px) {
  .corner-mark--angel {
    right: 0.75rem;
    top: auto;
    bottom: clamp(1rem, 4vh, 3rem);
    transform: none;
    width: min(32vw, 140px);
    height: min(25vh, 215px);
    opacity: 0.4;
  }

  .corner-mark--word {
    width: 7rem;
    opacity: 0.42;
  }
}

/* A quarter of a phone's height above the name read as a page that had not
   finished loading. The name still arrives low enough to feel like an
   opening, and the bio starts inside the first screen. */
@media (max-width: 560px) {
  .opening {
    padding-top: clamp(3rem, 11vh, 6rem);
  }
}


</style>
