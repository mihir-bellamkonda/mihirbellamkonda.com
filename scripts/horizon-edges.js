/**
 * Where a horizon gives out, worked out from its own photograph.
 *
 * Every horizon used to end the same way: a level gradient in HorizonBand.vue
 * that dissolved the top of the band into the paper, whatever the picture
 * was. Over a sky it read as mist, and over a texture with no horizon in it —
 * Atget's roots — as a fog lying on the forest floor. The poet disliked the
 * flat line of it, on Atlas and on Home Alone first and then in general, and
 * asked for each picture to be thought about on its own.
 *
 * So a horizon with a recipe here is cut in the file, and the band prints it
 * with no gradient at all (`edge` in src/horizons.js). The cut comes from the
 * photograph and nothing else. This is not the December textured fades come
 * back: those were effects laid over a picture, grain and brushwork and the
 * steps of a test strip, and they were taken out the same day. Nothing here is
 * laid over anything. A pixel stays or goes to paper according to its own tone
 * and where it stands against the picture's own shapes.
 *
 * A recipe is one or more passes, merged by keeping the darker of them at each
 * pixel, so that one pass can draw the trees sharp and another keep the haze of
 * the distance behind them. Each pass has a front and a way of giving out
 * above it.
 *
 * The front is a line across the picture, one height per column:
 *
 *   auto    found in the photograph: the first row, from `from` down to `to`,
 *           whose local tone is darker than `T`. That is the top of a treeline
 *           or a run of roofs against a paler sky. It is median-smoothed over
 *           `win` of the width so a single leaf cannot spike it, and moved up
 *           or down by `pad`.
 *           With `by: 'texture'` it is the first row whose grain is rougher
 *           than `T` instead: a smooth sky against a carved or leafy thing
 *           that is no paler or darker than it, like O'Sullivan's rock, whose
 *           shaded faces are the very grey of his sky.
 *   points  traced by eye, as [x, y] shares, through a Catmull-Rom spline. For
 *           a picture whose shape is not a skyline, like a tangle of roots.
 *
 * The front rounds off as it rises, the way an offset curve does, so a bump in
 * a treeline is not extruded straight up the page as a column (`round`).
 *
 * Above the front, a pass either develops or lifts:
 *
 *   develop  a pixel survives only while its local tone is darker than a
 *            threshold that rises with height, from `t0` at the front to
 *            past black at `reach` above it. The pale parts go to paper first
 *            and the deepest shadows reach highest, the order in which a
 *            print comes up in the tray. `cap` stops the threshold rising, so
 *            that whatever is darker than it stands at any height: a
 *            silhouette.
 *            With `by: 'texture'` the threshold reads sharpness, not
 *            darkness (`scale` is the roughness that counts as fully dark):
 *            the parts of the picture the lens had in focus come up first and
 *            the soft distance last, which is how Le Gray's beech separates
 *            from the wood behind it when its trunk is paler than the wood.
 *   lift     the highlights go to paper and the darks are held, as liftSky in
 *            prepare-horizon.js does with a clear sky, but along the front
 *            rather than a level line. Past `reach` the darks go too.
 *
 * A threshold drawn across a photograph leaves islands of shadow standing in
 * the paper and holes of paper inside the picture, and both read as scatter,
 * which is what the poet called the December grain. So a develop pass can ask
 * for one `edge`: the body connected to the foot of the print is kept, its
 * holes are filled, its outline is smoothed and feathered, and nothing else
 * survives. One outline, uneven, the photograph's own. With `fringe`, past
 * that outline the photograph keeps developing for a short way, its tones
 * thinning, so the outline is not a cut. A soft pass that should keep its
 * own tones asks for `clear` instead, which only takes away what stands
 * apart from the body: the scraps of cloud a haze leaves behind.
 *
 * Two recipes go further, and both still come out of the picture:
 *
 *   heal  removes a flaw in the print before anything else: the joins between
 *         the plates of a panorama, which run up through its sky as thin
 *         vertical lines.
 *   map   above where the print gives out, the paper keeps contour lines of
 *         the tones that went, thinning as they leave the print, like the
 *         depth lines off a coast in an atlas. Only Atlas has it.
 *
 * The top three percent of every cut file is paper whatever the recipe says,
 * so the print's own top edge can never be the line where a picture stops.
 *
 * The numbers were chosen by eye, on a laptop and a phone in both modes, and
 * belong to their picture. They will not carry to another one.
 */

import sharp from 'sharp';

export const EDGES = {
  // Atlas opens "The earth is black and wet that's the first thing in the
  // world". The dark earth comes up first and reaches highest, the pale roots
  // go back to paper before it, and where the print gives out the paper keeps
  // the contour lines of what went. The front is traced along the long root
  // that crosses the picture; the poet chose this over the earth alone.
  'saint-cloud-roots': {
    passes: [{
      front: { points: [[0, 0.7], [0.2, 0.66], [0.3, 0.58], [0.4, 0.54], [0.5, 0.52], [0.6, 0.47], [0.75, 0.52], [0.9, 0.6], [1, 0.62]] },
      mode: 'develop', reach: 0.42, blur: 4, knee: 0.16, round: 1.2,
      edge: { at: 0.55, smooth: 6, feather: 2, fringe: 22 }
    }],
    map: { step: 26, ink: 140, blur: 9, near: 70 }
  },

  // Home Alone: Emerson's sky goes, and the land ends on its own trees. A
  // second pass lets the far fields on the left keep their haze, so the near
  // trees are sharp and the distance is soft. The poet chose this one over
  // the clean treeline, and over a version that kept Emerson's clouds, which
  // a laptop's band was too thin to hold: they were cut flat along its top.
  'broads-river': {
    passes: [
      {
        front: { auto: { T: 90, from: 0.3, to: 0.66, win: 0.01, pad: -0.012 } },
        mode: 'develop', reach: 0.004, cap: 0.56, blur: 1.5, knee: 0.06, round: 0.5,
        edge: { smooth: 1.5, feather: 1.2 }
      },
      {
        front: { auto: { T: 90, from: 0.3, to: 0.66, win: 0.01, pad: -0.012 } },
        mode: 'develop', reach: 0.42, t0: 0.4, gamma: 1.4, blur: 4, knee: 0.08, round: 1,
        clear: { at: 0.2, fringe: 24 }
      }
    ]
  },

  // The Economy: Muybridge's San Francisco from the California Street hill.
  // The sky lifts to paper and the city ends on its own roofs and hills. The
  // joins between the plates are healed out of the sky, and left where they
  // cross the city, where they are part of the picture.
  'san-francisco': {
    heal: { joins: { above: 0.5, span: 6, diff: 10, flat: 14 } },
    passes: [{
      front: { auto: { T: 150, from: 0.08, to: 0.6, win: 0.012, pad: 0.01 } },
      mode: 'lift', reach: 0.06, blur: 3, holdBlur: 1, floor: 110, ceil: 215
    }]
  },

  // Circling Figures: Coburn's Madison Square from the Metropolitan Life
  // tower, a picture with no horizon in it, which the level fade could only
  // turn to fog; the poet hated it. The first pass takes the snow to the paper
  // everywhere, so what is left is the paths, the ring and the trees, drawn.
  // The second is met rather than added: above the long curved path the
  // trees thin out with height, the darkest last, and the picture ends on its
  // own branches.
  'madison-square': {
    passes: [
      {
        front: { points: [[0, 0.995], [1, 0.995]] },
        mode: 'develop', reach: 0.005, cap: 0.24, knee: 0.1, blur: 1, round: 0
      },
      {
        merge: 'lighter',
        front: { points: [[0, 0.8], [1, 0.8]] },
        mode: 'develop', reach: 0.72, t0: 0.15, gamma: 0.85, blur: 2.5, knee: 0.1, round: 0.6,
        clear: { at: 0.25, fringe: 6 }
      }
    ]
  },

  // The Gesture: O'Sullivan's Inscription Rock, 1873, where travellers cut
  // their names and signs into the stone for three centuries; the poem's two
  // children invent signs "to make meaning where previously there was
  // emptiness". His sky is the very grey of the rock's shaded faces, so the
  // rock is found by its grain instead, and the sky cut away along its
  // outline. `hold` stops a scratch in the sky being taken for stone.
  'inscription-rock': {
    passes: [{
      front: { auto: { by: 'texture', T: 10, sigma: 6, hold: 0.05, from: 0.03, to: 1, win: 0.01, pad: -0.008 } },
      mode: 'develop', reach: 0.004, knee: 0.04, round: 0, blur: 1,
      edge: { at: 0.5, smooth: 1.5, feather: 1.2 }
    }]
  },

  // The Carpenter: a log jam on the Connecticut River, "only stock in the
  // back … I would hold them like any wood". The jam ends on its own far
  // edge; the hill and the sky go, and the far bank's trees stay as far as
  // their own darks carry them.
  'log-jam': {
    passes: [{
      front: { points: [[0, 0.37], [0.25, 0.38], [0.5, 0.40], [0.75, 0.43], [1, 0.44]] },
      mode: 'develop', reach: 0.08, blur: 2, knee: 0.08, round: 0.6,
      edge: { at: 0.5, smooth: 2, feather: 1.2, fringe: 8 }
    }]
  },

  // Song: "a half leaf let half go … (The other side was darker.)" Talbot's
  // photogenic drawing of a leaf, turned level and cut to its upper half, so
  // the band ends on the leaf's own teeth. Negated, so the leaf is dark on
  // the paper; dark mode turns it back into the negative it was. The leaf is
  // found by its veins, which nothing else on the sheet has, and `hold` keeps
  // the front off the rim of Talbot's mount.
  'talbot-leaf': {
    passes: [{
      front: { auto: { by: 'texture', T: 45, sigma: 4, hold: 0.04, from: 0.03, to: 1, win: 0.002, pad: -0.002 } },
      mode: 'develop', reach: 0.004, knee: 0.04, round: 0, blur: 1,
      edge: { at: 0.5, smooth: 1, feather: 1 }
    }]
  }
};

const smoothstep = (from, to, x) => {
  const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

async function blurred(grey, width, height, sigma) {
  if (!sigma || sigma < 0.3) return grey;
  return sharp(Buffer.from(grey), { raw: { width, height, channels: 1 } })
    .blur(sigma).extractChannel(0).raw().toBuffer();
}

async function blurredMask(mask, width, height, sigma) {
  const bytes = Buffer.alloc(mask.length);
  for (let i = 0; i < mask.length; i++) bytes[i] = mask[i] ? 255 : 0;
  return blurred(bytes, width, height, sigma);
}

function traceFront(front, local, width, height) {
  const line = new Float32Array(width);
  if (front.auto) {
    const { T, from, to, win = 0.012, pad = 0 } = front.auto;
    const y0 = Math.round(from * height);
    const y1 = Math.round(to * height);
    const raw = new Float32Array(width);
    for (let x = 0; x < width; x++) {
      let y = y1;
      const rough = front.auto.by === 'texture';
      const hold = Math.round((front.auto.hold ?? 0) * height);
      const past = v => (rough ? v > T : v < T);
      for (let row = y0; row < y1; row++) {
        if (!past(local[row * width + x])) continue;
        // `hold`: it has to stay past T for that share of the height, so a
        // speck of dust in a sky or the rim of a mount is not taken for land.
        let held = true;
        for (let k = 4; k <= hold && row + k < height; k += 4) {
          if (!past(local[(row + k) * width + x])) { held = false; break; }
        }
        if (held) { y = row; break; }
      }
      raw[x] = y;
    }
    const r = Math.max(1, Math.round((win * width) / 2));
    const median = new Float32Array(width);
    const window = [];
    for (let x = 0; x < width; x++) {
      window.length = 0;
      for (let k = -r; k <= r; k++) window.push(raw[Math.max(0, Math.min(width - 1, x + k))]);
      window.sort((a, b) => a - b);
      median[x] = window[window.length >> 1];
    }
    const m = Math.max(1, Math.round(r / 2));
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = -m; k <= m; k++) sum += median[Math.max(0, Math.min(width - 1, x + k))];
      line[x] = sum / (2 * m + 1) - pad * height;
    }
    return line;
  }
  const pts = front.points.map(([x, y]) => [x * (width - 1), y * height]);
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  let seg = 1;
  for (let x = 0; x < width; x++) {
    while (seg < P.length - 3 && x > P[seg + 1][0]) seg++;
    const [p0, p1, p2, p3] = [P[seg - 1], P[seg], P[seg + 1], P[seg + 2]];
    const t = Math.max(0, Math.min(1, (x - p1[0]) / Math.max(1, p2[0] - p1[0])));
    const t2 = t * t;
    const t3 = t2 * t;
    line[x] = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t
      + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
      + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
  }
  return line;
}

// The front read through a running mean whose radius grows with height above
// it, so it rounds off as it rises.
function rounding(line, width, round) {
  const box = (arr, r) => {
    if (r < 1) return arr;
    const pre = new Float64Array(width + 1);
    for (let x = 0; x < width; x++) pre[x + 1] = pre[x] + arr[x];
    const out = new Float32Array(width);
    for (let x = 0; x < width; x++) {
      const a = Math.max(0, x - r);
      const b = Math.min(width, x + r + 1);
      out[x] = (pre[b] - pre[a]) / (b - a);
    }
    return out;
  };
  const LEVELS = [0, 6, 12, 24, 48, 96, 192, 384, 768];
  const lines = LEVELS.map(r => box(box(line, r), r));
  return (x, above) => {
    const r = Math.max(0, above) * round * 0.5;
    let k = 0;
    while (k < LEVELS.length - 2 && LEVELS[k + 1] < r) k++;
    const t = Math.min(1, Math.max(0, (r - LEVELS[k]) / (LEVELS[k + 1] - LEVELS[k])));
    return lines[k][x] * (1 - t) + lines[k + 1][x] * t;
  };
}

async function oneEdge(survive, width, height, edge) {
  const N = width * height;
  const keep = new Uint8Array(N);
  for (let i = 0; i < N; i++) keep[i] = survive[i] > (edge.at ?? 0.5) ? 1 : 0;
  if (edge.smooth) {
    const soft = await blurredMask(keep, width, height, edge.smooth);
    for (let i = 0; i < N; i++) keep[i] = soft[i] > 127 ? 1 : 0;
  }
  const flood = (want, row, sides = false) => {
    const seen = new Uint8Array(N);
    const stack = [];
    const seed = i => { if (!seen[i] && keep[i] === want) { seen[i] = 1; stack.push(i); } };
    for (let x = 0; x < width; x++) seed(row * width + x);
    // `sides`: paper that reaches the left or right of the print is open to
    // the page too, not a hole to be filled. Le Gray's beech has its canopy
    // across the top, and the soft wood under it at the sides is not part of
    // the tree.
    if (sides) for (let y = 0; y < height; y++) { seed(y * width); seed(y * width + width - 1); }
    while (stack.length) {
      const i = stack.pop();
      const x = i % width;
      const next = [i - width, i + width, x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1];
      for (const j of next) {
        if (j >= 0 && j < N && !seen[j] && keep[j] === want) { seen[j] = 1; stack.push(j); }
      }
    }
    return seen;
  };
  const body = flood(1, height - 1);
  for (let i = 0; i < N; i++) if (keep[i] && !body[i]) keep[i] = 0;   // islands
  const open = flood(0, 0, edge.sides);
  for (let i = 0; i < N; i++) if (!keep[i] && !open[i]) keep[i] = 1;  // holes
  const kept = await blurredMask(keep, width, height, edge.feather || 2);
  const near = edge.fringe ? await blurredMask(keep, width, height, edge.fringe) : null;
  for (let i = 0; i < N; i++) {
    const k = kept[i] / 255;
    survive[i] = near ? Math.max(k, survive[i] * Math.min(1, (2 * near[i]) / 255)) : k;
  }
}

// Bodies of the body-connected kind only: anything that survives the pass but
// is not joined to the foot of the print goes, softly, and the rest keeps the
// tones the pass gave it.
async function clearIslands(survive, width, height, { at, fringe }) {
  const N = width * height;
  const keep = new Uint8Array(N);
  for (let i = 0; i < N; i++) keep[i] = survive[i] > at ? 1 : 0;
  const body = new Uint8Array(N);
  const stack = [];
  for (let x = 0; x < width; x++) {
    const i = (height - 1) * width + x;
    if (keep[i]) { body[i] = 1; stack.push(i); }
  }
  while (stack.length) {
    const i = stack.pop();
    const x = i % width;
    const next = [i - width, i + width, x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1];
    for (const j of next) {
      if (j >= 0 && j < N && !body[j] && keep[j]) { body[j] = 1; stack.push(j); }
    }
  }
  const near = await blurredMask(body, width, height, fringe);
  for (let i = 0; i < N; i++) if (!body[i]) survive[i] *= Math.min(1, (2 * near[i]) / 255);
}

// How rough the picture is around each pixel: its distance from its own
// blurred self, blurred again. A clear sky reads near zero however dark it is.
async function roughness(grey, width, height, sigma) {
  const soft = await blurred(grey, width, height, 2);
  const diff = Buffer.alloc(grey.length);
  for (let i = 0; i < grey.length; i++) diff[i] = Math.min(255, 4 * Math.abs(grey[i] - soft[i]));
  return blurred(diff, width, height, sigma);
}

async function cutPass(grey, width, height, pass) {
  const local = await blurred(grey, width, height, pass.blur ?? 4);
  const fine = pass.mode === 'lift' ? await blurred(grey, width, height, pass.holdBlur ?? 1) : null;
  const probe = pass.front.auto?.by === 'texture'
    ? await roughness(grey, width, height, pass.front.auto.sigma ?? 6)
    : local;
  const line = traceFront(pass.front, probe, width, height);
  // `by: 'texture'`: develop by sharpness instead of darkness, so what the
  // lens had in focus survives highest and the soft distance goes first.
  const rough = pass.by === 'texture' ? await roughness(grey, width, height, pass.sigma ?? 6) : null;
  const frontAt = rounding(line, width, pass.round ?? 1);
  const reach = (pass.reach ?? 0.2) * height;
  const knee = pass.knee ?? 0.08;
  const gamma = pass.gamma ?? 1;
  const t0 = pass.t0 ?? -knee;
  const survive = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const h = (frontAt(x, line[x] - y) - y) / reach;
      let s;
      if (h <= 0) s = 1;
      else if (pass.mode === 'lift') {
        const held = 1 - smoothstep(pass.floor ?? 40, pass.ceil ?? 150, fine[i]);
        s = 1 - smoothstep(0, 1, h) * (1 - held);
        if (h >= 1) s *= Math.max(0, 1 - (h - 1) * 2);
      } else {
        const dark = rough ? Math.min(1, rough[i] / (pass.scale ?? 32)) : 1 - local[i] / 255;
        const tau = Math.min(pass.cap ?? 9, t0 + (1 + knee - t0) * Math.pow(Math.min(1, h), gamma));
        s = smoothstep(tau - knee, tau + knee, dark);
      }
      survive[i] = s;
    }
  }
  if (pass.edge) await oneEdge(survive, width, height, pass.edge);
  if (pass.clear) await clearIslands(survive, width, height, pass.clear);
  const out = Buffer.alloc(width * height);
  for (let i = 0; i < out.length; i++) out[i] = Math.round(255 - (255 - grey[i]) * survive[i]);
  return out;
}

// The joins between the plates of a panorama: a thin vertical line that
// differs from both its neighbours while they agree with each other. Healed
// above `above` of the height only, where they cross the sky.
function healJoins(grey, width, height, { above, span, diff, flat }) {
  const out = Buffer.from(grey);
  for (let y = 0; y < Math.round(height * above); y++) {
    for (let x = span; x < width - span; x++) {
      const i = y * width + x;
      const left = grey[i - span];
      const right = grey[i + span];
      const between = (left + right) / 2;
      if (Math.abs(grey[i] - between) > diff && Math.abs(left - right) < flat) out[i] = Math.round(between);
    }
  }
  return out;
}

// Contour lines of the original tones, drawn on the paper where the print has
// given out, fading with distance from it.
async function drawMap(cut, original, width, height, { step, ink, blur, near: reach }) {
  const tones = await blurred(original, width, height, blur);
  const N = width * height;
  const level = new Uint8Array(N);
  for (let i = 0; i < N; i++) level[i] = Math.floor(tones[i] / step);
  const contour = new Uint8Array(N);
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const i = y * width + x;
      if (level[i] !== level[i + 1] || level[i] !== level[i + width]) {
        contour[i] = 1; contour[i + 1] = 1; contour[i + width] = 1;
      }
    }
  }
  const print = new Uint8Array(N);
  for (let i = 0; i < N; i++) print[i] = cut[i] < 235 ? 1 : 0;
  const near = await blurredMask(print, width, height, reach);
  const out = Buffer.from(cut);
  for (let y = 0; y < height; y++) {
    const fromTop = smoothstep(0, 0.06 * height, y);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (cut[i] < 235 || !contour[i]) continue;
      const a = smoothstep(0.04, 0.4, near[i] / 255) * fromTop;
      out[i] = Math.min(out[i], Math.round(255 - ink * a));
    }
  }
  return out;
}

/**
 * Cut a prepared horizon along its own shapes. `grey` is the single-channel
 * print prepare-horizon.js has already stretched to the house range; returns a
 * new buffer of the same size.
 */
export async function cutEdge(grey, width, height, recipe) {
  const original = recipe.heal?.joins ? healJoins(grey, width, height, recipe.heal.joins) : Buffer.from(grey);
  let out = null;
  for (const pass of recipe.passes) {
    const cut = await cutPass(original, width, height, pass);
    // Passes add up, the darker of them winning, unless one asks to be met
    // (`merge: 'lighter'`): then a pixel stands only where every pass so far
    // keeps it, so one pass can take the snow to paper everywhere and another
    // thin the darks out with height.
    if (!out) out = cut;
    else if (pass.merge === 'lighter') for (let i = 0; i < out.length; i++) out[i] = Math.max(out[i], cut[i]);
    else for (let i = 0; i < out.length; i++) out[i] = Math.min(out[i], cut[i]);
  }
  if (recipe.map) out = await drawMap(out, original, width, height, recipe.map);
  // The print's own top edge is always paper.
  const guard = Math.max(1, Math.round(0.03 * height));
  for (let y = 0; y < guard; y++) {
    const keep = smoothstep(0, guard, y);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      out[i] = Math.round(255 - (255 - out[i]) * keep);
    }
  }
  return out;
}
