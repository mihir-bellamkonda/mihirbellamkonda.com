<template>
  <!-- The far edge of the page. Decorative, uncaptioned and out of the
       accessibility tree, like every other picture on the site: the footer
       links directly below it are what a reader needs here. -->
  <div
    v-if="horizon"
    ref="frame"
    class="horizon"
    :class="{ 'is-exposed': exposed, 'is-paper': horizon.paper, 'is-edge': horizon.edge }"
    :data-horizon="horizon.name"
    :style="{ '--seat': seat, '--gap': gap, '--drift': drift }"
    aria-hidden="true"
    @pointermove="look"
    @pointerleave="drift = 0"
  >
    <img
      :src="horizon.src"
      alt=""
      loading="lazy"
      decoding="async"
      draggable="false"
      @load="arrived"
    >
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { prefersReducedMotion } from '../motion.js';

/**
 * A horizon at the foot of the page.
 *
 * The paper above it becomes sky and the dark band below it becomes ground:
 * the photograph is multiplied into the paper, so its pale sky is the paper,
 * and its top is dissolved by a mask, so there is no edge where the page ends
 * and the picture begins. Its foot is not dissolved. The ground runs straight
 * into the band and is cut there, the way a print is cut — the one hard line
 * on the page, and the only place the picture admits to being a picture.
 *
 * In dark mode the bands trade places, so the photograph is printed as its
 * own negative: the sky goes dark into the dark paper and the ground comes up
 * pale into the pale band. Dark mode on this site is a negative, not a
 * dimming, and here that is literal.
 *
 * It develops once. The first time a reader reaches it, the print comes up
 * out of the paper the way a print does in the tray: the whole picture at
 * once, nothing travelling across it, the deepest shadows first and faint,
 * then the middle tones, and the palest parts — haze, sky, snow — last, about
 * sixteen seconds in. That is a brightness() in front of the band's own filter,
 * eased from 3.4 down to 1 (`--develop`): at 3.4 only the darkest tones are
 * short of white, and each lighter tone arrives as it falls. The first
 * version swept a hard front across the picture along a map of its tones and
 * read, in the poet's word, as cheap; before that it was a plain fade-in of
 * the whole print, which brings every tone up together and is what a screen
 * does, not paper. It stays developed after that —
 * scrolling back up past it does not undo it. As the band crosses the screen
 * the photograph rises a little within it, which is the horizon coming up as
 * the reader comes down the page; and a resting mouse pointer turns the view a
 * degree or two along the line. All of that is off under reduced motion,
 * where the print is simply there.
 */

const props = defineProps({
  horizon: { type: Object, default: null },
  // Where this page wants the line, if not at LINE_AT. The opening sets it
  // lower, because its corner word stands in the top of the band's sky.
  lineAt: { type: Number, default: null }
});

// Where the horizon line sits in the band, from the top. Low enough that the
// sky above it has room to dissolve into the paper; high enough that there is
// ground below it for the footer to cut.
const LINE_AT = 0.64;

// How far down the band the highest thing in a photograph that must be drawn
// whole (`top` in src/horizons.js: a summit, the cone of a geyser, the upper
// edge of a cloud) has to sit, so that it is below the dissolve rather than
// faded through or cut off by the band's edge. The long dissolve is still at
// 0.82 by 58% of the band; the short one is done by 26%.
const CLEAR_AT = { veil: 0.46, paper: 0.3 };
// A lifted sky's top rows are the paper, so it can be set lower in the band
// than its own height allows, with paper above it, and nobody can see where
// the photograph begins. Never more than this, or the land loses its room.
const GAP_MAX = 0.42;

const frame = ref(null);
const loaded = ref(false);
const seen = ref(false);
const exposed = ref(false);
const drift = ref(0);
const seat = ref('50%');
const gap = ref('0px');
let observer = null;
let resizer = null;
let canLook = false;

watch([loaded, seen], ([isLoaded, isSeen]) => {
  if (isLoaded && isSeen) exposed.value = true;
});

/**
 * Seat the photograph so its horizon falls at LINE_AT of the band, and its
 * top is never cut.
 *
 * The band is cover-fitted, so on a wide screen it shows a thin slice of a
 * tall image and on a phone nearly the whole of it. A fixed object-position
 * puts the horizon somewhere different at every width — at the top of the
 * band on a laptop, where the mask has already dissolved it. This works out
 * which slice puts the file's own line (`horizon.line`) where the band wants
 * it, from the size the image is actually drawn at.
 *
 * Then the top. A laptop sees a slice too thin to hold both the line and a
 * summit high above it, and seating by the line alone took the tips off the
 * peaks, which reads as a mistake rather than as a crop. So where a
 * photograph names its `top`, that wins: the picture comes down until the top
 * is clear of the dissolve, and the line goes lower, off the foot of the band
 * if it has to. The ground runs into the footer either way. A lifted sky can
 * come down further than its own height allows, with paper above it.
 */
function place() {
  const el = frame.value;
  const img = el?.querySelector('img');
  const horizon = props.horizon;
  const line = horizon?.line;
  if (!el || !img?.naturalWidth || typeof line !== 'number') return;
  const width = el.clientWidth;
  const height = el.clientHeight;
  const ratio = img.naturalHeight / img.naturalWidth;
  const drawn = Math.max(width * ratio, height);
  const slack = height - drawn;

  // The photograph's top edge, in pixels down the band: at most 0, at least
  // whatever still covers the foot.
  const at = props.lineAt ?? LINE_AT;
  let edge = slack < -0.5 ? Math.max(slack, Math.min(0, at * height - line * drawn)) : 0;
  let opened = 0;

  // An edged horizon's top is paper already, like a lifted sky's, and is
  // seated the same way.
  const paperTop = horizon.paper || horizon.edge;
  const keep = horizon.top;
  if (typeof keep === 'number') {
    const clear = (paperTop ? CLEAR_AT.paper : CLEAR_AT.veil) * height;
    if (edge + keep * drawn < clear) edge = Math.min(0, clear - keep * drawn);
    if (paperTop && edge + keep * drawn < clear) {
      // Still short, with the photograph already flush to the top: open
      // paper above it. The box the image covers shrinks by the gap, which
      // on a screen that fits the photograph by its height shrinks the
      // photograph too, so solve for whichever way it is fitted.
      const byWidth = clear - keep * width * ratio;
      opened = width * ratio >= height - byWidth
        ? byWidth
        : (clear - keep * height) / (1 - keep);
      opened = Math.max(0, Math.min(GAP_MAX * height, opened));
      edge = 0;
    }
  }

  gap.value = `${opened.toFixed(1)}px`;
  if (opened > 0) {
    seat.value = '0%';
    return;
  }
  seat.value = slack < -0.5 ? `${((edge / slack) * 100).toFixed(2)}%` : '50%';
}

function arrived() {
  loaded.value = true;
  place();
}

function look(event) {
  if (!canLook || !frame.value) return;
  const rect = frame.value.getBoundingClientRect();
  const across = (event.clientX - rect.left) / Math.max(rect.width, 1);
  drift.value = Math.max(-1, Math.min(1, across * 2 - 1)).toFixed(3);
}

onMounted(() => {
  // A cached image can finish before the listener is attached.
  const img = frame.value?.querySelector('img');
  if (img?.complete && img.naturalWidth) arrived();

  if ('ResizeObserver' in window && frame.value) {
    resizer = new ResizeObserver(place);
    resizer.observe(frame.value);
  }

  if (prefersReducedMotion()) {
    seen.value = true;
    return;
  }

  canLook = Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);

  if (!('IntersectionObserver' in window) || !frame.value) {
    seen.value = true;
    return;
  }
  observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    seen.value = true;
    observer?.disconnect();
    observer = null;
  }, { threshold: 0.12 });
  observer.observe(frame.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  resizer?.disconnect();
});
</script>

<style scoped>
/* Registered, so it can be eased: an unregistered custom property only
   flips from one value to the other. */
@property --develop {
  syntax: '<number>';
  inherits: false;
  initial-value: 1;
}

.horizon {
  position: relative;
  overflow: hidden;
  height: var(--horizon-height, clamp(10rem, 34vh, 20rem));
  /* The photograph is laid into paper, not onto the page: the frame carries
     the ground colour so the blend has something to multiply into, and the
     mask then dissolves frame and photograph together, so the paper above it
     and the paper inside it are one surface. */
  background: var(--a-bg);
  isolation: isolate;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.3) 30%, rgb(0 0 0 / 0.82) 58%, #000 72%);
  mask-image: linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.3) 30%, rgb(0 0 0 / 0.82) 58%, #000 72%);
  -webkit-tap-highlight-color: transparent;
}

/* A sky already lifted to the paper (`paper` in src/horizons.js) has nothing
   left to dissolve, and the long dissolve would only fade the land into a
   wash. It gets the top edge taken off and nothing more, so the ridge is
   drawn at its own strength and its outline is where the picture ends. */
.horizon.is-paper {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.55) 10%, #000 26%);
  mask-image: linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.55) 10%, #000 26%);
}

.horizon img {
  position: absolute;
  inset: var(--gap, 0px) 0 0;
  width: 100%;
  height: calc(100% - var(--gap, 0px));
  object-fit: cover;
  object-position: 50% var(--seat, 50%);
  mix-blend-mode: var(--horizon-blend);
  --develop: 3.4;
  filter: brightness(var(--develop)) var(--horizon-filter);
  opacity: 0;
  /* Slightly larger than its frame, so the drift and the rise never show an
     edge. */
  scale: 1.06;
  transform: translateX(calc(var(--drift, 0) * -1.1%));
  transition:
    opacity 5s cubic-bezier(0.35, 0.15, 0.25, 1) 0.2s,
    --develop 16s cubic-bezier(0.3, 0.3, 0.25, 1) 0.2s,
    transform 2.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  user-select: none;
  -webkit-user-drag: none;
}

/* A horizon cut along its own shapes (`edge`, scripts/horizon-edges.js)
   carries its edge in the file: the earth giving out over Atget's roots, the
   line of Emerson's trees. A gradient here would lay the level fade back over
   the uneven picture, which is exactly what the cut is for. The band only
   guards its own top row, which the file has already made paper. */
.horizon.is-edge {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 3%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 3%);
}

/* And no contrast filter, which exists to grey a sky toward the paper and
   would put the grey back into one that is already there. */
.horizon.is-paper img,
.horizon.is-edge img {
  filter: brightness(var(--develop)) var(--horizon-filter-paper);
}

.horizon.is-exposed img {
  --develop: 1;
  opacity: var(--horizon-ink);
}

/* Pressure, as on the plates: a resting pointer brings the print up a
   little. Hover only, so a tap does not leave a phone's horizon stuck dark. */
@media (hover: hover) {
  .horizon.is-exposed:hover img {
    opacity: var(--horizon-ink-held);
    transition:
      opacity 0.9s ease,
      --develop 16s cubic-bezier(0.3, 0.3, 0.25, 1),
      transform 2.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
}

/* Film grain, one sheet for every horizon. It sits over the photograph and
   the paper around it alike, so the grain does not stop where the picture
   does. */
.horizon::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url('/horizons/grain.webp');
  background-size: 180px 180px;
  mix-blend-mode: soft-light;
  opacity: 0;
  transition: opacity 2.8s ease 0.15s;
  pointer-events: none;
}

.horizon.is-exposed::after {
  opacity: var(--horizon-grain);
}

/* The horizon comes up as the reader comes down. Scroll-driven, so it costs
   nothing a frame and needs no script; where a browser cannot do it the
   photograph simply sits still. */
@supports (animation-timeline: view()) {
  .horizon img {
    animation: horizon-rise linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 60%;
  }
}

@keyframes horizon-rise {
  from { translate: 0 7%; }
  to   { translate: 0 0; }
}

@media (prefers-reduced-motion: reduce) {
  .horizon img {
    animation: none;
    transform: none;
    transition: none;
  }
  .horizon::after {
    transition: none;
  }
}

@media print {
  .horizon { display: none; }
}
</style>
