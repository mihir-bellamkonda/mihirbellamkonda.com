<template>
  <!-- The far edge of the page. Decorative, uncaptioned and out of the
       accessibility tree, like every other picture on the site: the footer
       links directly below it are what a reader needs here. -->
  <div
    v-if="horizon"
    ref="frame"
    class="horizon"
    :class="{ 'is-exposed': exposed }"
    :data-horizon="horizon.name"
    :data-fade="horizon.fade"
    :style="{ '--seat': seat, '--drift': drift, '--fade-shift': `${horizon.shift || 0}px` }"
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
 * out of the paper over a few seconds, and it stays developed after that —
 * scrolling back up past it does not undo it. As the band crosses the screen
 * the photograph rises a little within it, which is the horizon coming up as
 * the reader comes down the page; and a resting mouse pointer turns the view a
 * degree or two along the line. All of that is off under reduced motion,
 * where the print is simply there.
 */

const props = defineProps({
  horizon: { type: Object, default: null }
});

// Where the horizon line sits in the band, from the top. Low enough that the
// sky above it has room to dissolve into the paper; high enough that there is
// ground below it for the footer to cut.
const LINE_AT = 0.64;

const frame = ref(null);
const loaded = ref(false);
const seen = ref(false);
const exposed = ref(false);
const drift = ref(0);
const seat = ref('50%');
let observer = null;
let resizer = null;
let canLook = false;

watch([loaded, seen], ([isLoaded, isSeen]) => {
  if (isLoaded && isSeen) exposed.value = true;
});

/**
 * Seat the photograph so its horizon falls at LINE_AT of the band.
 *
 * The band is cover-fitted, so on a wide screen it shows a thin slice of a
 * tall image and on a phone nearly the whole of it. A fixed object-position
 * puts the horizon somewhere different at every width — at the top of the
 * band on a laptop, where the mask has already dissolved it. This works out
 * which slice puts the file's own line (`horizon.line`) where the band wants
 * it, from the size the image is actually drawn at.
 */
function place() {
  const el = frame.value;
  const img = el?.querySelector('img');
  const line = props.horizon?.line;
  if (!el || !img?.naturalWidth || typeof line !== 'number') return;
  const width = el.clientWidth;
  const height = el.clientHeight;
  const drawn = img.naturalHeight * Math.max(width / img.naturalWidth, height / img.naturalHeight);
  if (Math.abs(drawn - height) < 1) {
    seat.value = '50%';
    return;
  }
  const share = (LINE_AT * height - line * drawn) / (height - drawn);
  seat.value = `${(Math.max(0, Math.min(1, share)) * 100).toFixed(2)}%`;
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

.horizon img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% var(--seat, 50%);
  mix-blend-mode: var(--horizon-blend);
  filter: var(--horizon-filter);
  opacity: 0;
  /* Slightly larger than its frame, so the drift and the rise never show an
     edge. */
  scale: 1.06;
  transform: translateX(calc(var(--drift, 0) * -1.1%));
  transition:
    opacity 2.8s cubic-bezier(0.25, 0.6, 0.2, 1) 0.15s,
    transform 2.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  user-select: none;
  -webkit-user-drag: none;
}

.horizon.is-exposed img {
  opacity: var(--horizon-ink);
}

/* How the sky gives out, when it is not the plain gradient above: a mask
   made by scripts/prepare-fades.js, black with the fade in its alpha.
   Grain and brush are tiles that wrap at their sides, scaled to the band's
   height and repeated across it, each horizon starting at its own place in
   the tile; a test strip's edges are tilted, which no tile can repeat, so it
   is stretched to the band instead. Until a mask arrives the band is masked
   out entirely, which costs nothing: the print has not developed yet. */
.horizon[data-fade='grain'] {
  -webkit-mask-image: url('/horizons/fades/grain.webp');
  mask-image: url('/horizons/fades/grain.webp');
}

.horizon[data-fade='brush'] {
  -webkit-mask-image: url('/horizons/fades/brush.webp');
  mask-image: url('/horizons/fades/brush.webp');
}

.horizon[data-fade='grain'],
.horizon[data-fade='brush'] {
  -webkit-mask-size: auto 100%;
  mask-size: auto 100%;
  -webkit-mask-repeat: repeat-x;
  mask-repeat: repeat-x;
  -webkit-mask-position: calc(var(--fade-shift, 0px) * -1) 0;
  mask-position: calc(var(--fade-shift, 0px) * -1) 0;
}

.horizon[data-fade='steps'] {
  -webkit-mask-image: url('/horizons/fades/steps.webp');
  mask-image: url('/horizons/fades/steps.webp');
  -webkit-mask-size: 100% 100%;
  mask-size: 100% 100%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
}

/* Pressure, as on the plates: a resting pointer brings the print up a
   little. Hover only, so a tap does not leave a phone's horizon stuck dark. */
@media (hover: hover) {
  .horizon.is-exposed:hover img {
    opacity: var(--horizon-ink-held);
    transition:
      opacity 0.9s ease,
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
