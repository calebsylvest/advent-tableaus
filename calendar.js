// The calendar as a journey: one road through the story, from the temple in Jerusalem to the stable in Bethlehem,
// with a lamp for each day. An open day lights its lamp and the road up to it; the places along the way light
// their windows once one of their days is open, and stay dark shapes until then. Drawn here in code, like the
// scenes: a small 2:1 isometric picture lit by the night and its lamps, scaled up in whole pixels.
// Two ways to draw it: on phones and narrow or portrait screens the road zigzags down a tall picture; on wide
// landscape screens (WIDE below) it winds left to right across a band as wide as the window, temple at the left,
// stable and star at the right. The wide band's width in picture pixels follows the window, so it fills it.
// The days are plain links in an <ol> laid over the picture, so keyboard, touch and screen readers use them as a
// list. Load after days.js and advent.js.
(() => {
  'use strict';
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WIDE = matchMedia('(min-width: 900px) and (orientation: landscape)'); // same query as tableau.css

  /* ---------- the days ---------- */
  const days = [];
  for (let n = 1; n <= 25; n++) {
    const d = Advent.byDay(n) || { day: n, title: 'Day ' + n, ref: '', scene: null };
    days.push({ n, d, open: Advent.isOpen(n), built: !!d.scene });
  }
  const lastOpen = days.filter(x => x.open).length;      // days open, counted from Day 1
  const todayN = Advent.preview ? 0 : lastOpen;          // the newest day is today's (none in preview)
  // the first day of each run of the road. Tall: five runs, one part of the story each: 1–4 Jerusalem and the hill
  // country, 5–9 Nazareth, 10–15 the hill country, 16–20 Nazareth, 21–25 Bethlehem. Wide: four long legs of a W:
  // 1–7 from the temple down to Nazareth, 8–13 up through the hill country to the crest, 14–19 down past Joseph's
  // house, 20–25 up through Bethlehem to the stable
  const RUNS_TALL = [1, 5, 10, 16, 21], RUNS_WIDE = [1, 8, 14, 20];

  /* ---------- shared pixel helpers ---------- */
  const rgb = (r, g, b) => (255 << 24 | Math.min(255, Math.max(0, b | 0)) << 16 | Math.min(255, Math.max(0, g | 0)) << 8 | Math.min(255, Math.max(0, r | 0))) >>> 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = ease(x - ix), fy = ease(y - iy);
    return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), fx), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx), fy);
  };
  const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  const canvas = document.getElementById('map'), ctx = canvas.getContext('2d');
  const list = document.getElementById('doors'), tag = document.getElementById('tag'), wrap = document.getElementById('journey');
  const hex = (getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#121726').replace('#', '');
  const BG = rgb(parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16));

  /* ---------- the two layouts ---------- */
  // Tall: five runs down the page along the isometric grid. Wide: a W across the band (Caleb's mock-up, 30 Nov):
  // four long, even legs from the temple at the top left, down, up to a crest in the middle, down, and up to the
  // stable at the top right, the places beside the legs; LW × LH is the band's size in picture pixels, set by fit().
  function layout(wide, LW, LH) {
    if (!wide) return {
      LW: 180, LH: 378, SKY: 30, fade: [14, 26], trees: 30, treeY: [44, 348], runs: RUNS_TALL,
      // the road starts at the foot of the temple's steps (the temple is mirrored here: its steps face down-right)
      road: [[60, 56], [158, 113], [22, 173], [158, 233], [22, 293], [136, 346]],
      at: { temple: [44, 28], jerusalem: [42, 94], elizabeth: [130, 64], nazareth: [118, 152], hill: [58, 214],
        joseph: [116, 272], bethlehem: [50, 322], fold: [70, 280], stable: [150, 322] },
    };
    // v4 (Caleb's notes on v3, 30 Nov): one soft road through a few broad points (u across, v down on the band), not a
    // literal trace: from the temple it drops down the left side, rounds a wide valley at the bottom left, climbs to a
    // broad hump just under the sky, and comes down into one round valley on the right that climbs to the stable.
    // v .33 is the top of the hump, v .93 the bottom of the left valley.
    // v6 (Caleb, 3 Dec: "i like the mirrored Temple on mobile. it makes more sense because it leads the viewers eye
    // inward. do the same for the Temple on desktop"): the temple is mirrored here too, its porch and steps facing
    // down-right, into the map. The road leaves from the foot of its steps (TX + 16, 28 below the temple's corner),
    // heading down-right as the steps do, then takes the same shape as before: down the left, the valley, the hump,
    // the long descent and the valley, up to the stable. The left part, up to the climb (u .43), is drawn in from
    // where the steps now end, so it keeps its proportions.
    const hump = 66, low = LH - 20, P = (u, v) => [8 + u * (LW - 16), hump + (v - .33) / .6 * (low - hump)];
    const TX = 54, sx = TX + 16, U0 = .05, U1 = .43;
    const X = u => u < U1 ? sx + (u - U0) / (U1 - U0) * (P(U1, 0)[0] - sx) : P(u, 0)[0];
    const Q = (u, v) => [X(u), P(u, v)[1]];
    const s0 = Q(U0, .4);
    const trace = [[.11, .63], [.15, .86], [.24, .925], [.31, .8], [.36, .56], [.43, .38], [.51, .335], [.59, .39],
      [.65, .58], [.72, .8], [.8, .88], [.88, .82], [.94, .62], [.965, .36]];
    const road = [s0, [s0[0] + 6, s0[1] + 5], ...trace.map(([u, v]) => Q(u, v))], end = road[road.length - 1], start = road[0];
    const at = (u, v) => Q(u, v).map(Math.round);
    return {
      LW, LH, SKY: 26, fade: [10, 12], trees: Math.round(LW * LH / 2300), treeY: [38, LH - 14], spline: true, starHigh: true,
      road,
      // the temple over Day 1; Jerusalem under it, left of the descent; Nazareth in the first valley, Elizabeth's house
      // in the hill country below the climb (Days 7–9); Zechariah's house under the hump, a shepherd's hut on the hill
      // above it, scrub on the open ground by the temple; Joseph's house above the descent; Bethlehem's inn and the
      // shepherds' fold inside the right valley; the stable at the end of the road
      at: { temple: [TX, Math.round(start[1] - 28)], jerusalem: [Math.round(sx - 50), Math.round(start[1] + 30)], nazareth: at(.19, .7),
        elizabeth: at(.41, .8), hill: at(.46, .52), hut: at(.56, .2), scrub: at(.3, .34), joseph: at(.7, .44),
        bethlehem: at(.79, .57), fold: at(.81, .7), stable: [Math.round(end[0] - 12), Math.round(end[1] - 22)] },
    };
  }

  /* ---------- drawing one layout: returns how to light it, frame by frame ---------- */
  function build(wide, wantLW, wantLH) {
    const G = layout(wide, wantLW, wantLH), { LW, LH, SKY } = G;

    // the road. Wide: a Catmull-Rom spline through the traced points. Tall: straight runs, rounded only in the last
    // few pixels before each turn
    let road = G.road;
    const corners = road.slice(1, -1);
    if (G.spline) {
      const p = [road[0], ...road, road[road.length - 1]], out = [];
      for (let i = 1; i < p.length - 2; i++) for (let t = 0; t < 1; t += .05) {
        const t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => .5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t2 + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t3)));
      }
      out.push(road[road.length - 1]);
      // v6: smoothed again (Caleb, 3 Dec: "the road needs to be adjusted and smoothed"): the spline is walked at an
      // even pixel apart and eased many times over ([1, 2, 1] / 4), the two ends held, so no bend keeps a corner
      // where the traced points sat
      let even = [out[0]], need = 1;
      for (let i = 1; i < out.length; i++) {
        const a = out[i - 1], b = out[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        let pos = 0;
        while (l - pos >= need) { pos += need; need = 1; even.push([a[0] + (b[0] - a[0]) * pos / l, a[1] + (b[1] - a[1]) * pos / l]); }
        need -= l - pos;
      }
      even.push(out[out.length - 1]);
      for (let it = 0; it < 40; it++) even = even.map((b, i) => {
        const a = even[i - 1], c = even[i + 1];
        return a && c ? [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4] : b;
      });
      road = even;
    } else road = road.flatMap((a, i) => {
      const b = road[i + 1];
      if (!b) return [a];
      return [a, [a[0] + (b[0] - a[0]) * .12, a[1] + (b[1] - a[1]) * .12], [a[0] + (b[0] - a[0]) * .88, a[1] + (b[1] - a[1]) * .88]];
    });
    for (let it = 0; it < (G.spline ? 0 : 3); it++) { // Chaikin: round the turns
      const out = [road[0]];
      for (let i = 0; i < road.length - 1; i++) {
        const a = road[i], b = road[i + 1];
        out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
      }
      out.push(road[road.length - 1]);
      road = out;
    }
    const along = [0];
    for (let i = 1; i < road.length; i++) along.push(along[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
    const LEN = along[along.length - 1];
    const at = s => {
      let lo = 1, hi = along.length - 1; // the first point at or past s
      while (lo < hi) { const m = (lo + hi) >> 1; if (along[m] < s) lo = m + 1; else hi = m; }
      const i = lo;
      const t = Math.min(1, Math.max(0, (s - along[i - 1]) / (along[i] - along[i - 1] || 1)));
      return [road[i - 1][0] + (road[i][0] - road[i - 1][0]) * t, road[i - 1][1] + (road[i][1] - road[i - 1][1]) * t];
    };
    // the lamps. Wide: evenly spaced along the whole road. Tall: evenly spaced along each run, so every turn falls
    // halfway between two days
    // (v5: Day 1's lamp stands at the foot of the temple steps, where the road starts, and Day 25's at the stable;
    // tall too since 1 Dec, the rest of the first run's days spaced evenly after it)
    if (G.spline) days.forEach(x => { x.s = 3 + (x.n - 1) * (LEN - 6) / 24; });
    else {
      const turnAt = c => along[road.reduce((best, p, i) => Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(road[best][0] - c[0], road[best][1] - c[1]) ? i : best, 0)];
      const ends = [0, ...corners.map(turnAt), LEN];
      G.runs.forEach((first, r) => {
        const last = G.runs[r + 1] ? G.runs[r + 1] - 1 : 25, count = last - first + 1, len = ends[r + 1] - ends[r];
        for (let n = first; n <= last; n++) days[n - 1].s = r ? ends[r] + (n - first + .5) * len / count : 3 + (n - 1) * (len - 3) / (count - .5);
      });
    }
    // where the road heads at each lamp (for the markers, which stand off to either side of it)
    const heading = s => { const a = at(Math.max(0, s - 2)), b = at(Math.min(LEN, s + 2)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    // how much the road bends at s (0 straight, 1 a tight turn): the track spreads a little on its bends
    const bend = s => { const a = heading(s - 4), b = heading(s + 4); return Math.min(1, Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.2); };
    days.forEach(x => { x.at = at(x.s).map(Math.round); x.dir = heading(x.s); x.spread = G.spline ? 1 + .3 * bend(x.s) : 1; });
    const litTo = lastOpen ? days[lastOpen - 1].s + (lastOpen === 25 ? 99 : 3) : 0;

    /* ---------- pixels ---------- */
    const N = LW * LH, base = new Uint32Array(N), emit = new Uint8Array(N), solid = new Uint8Array(N);
    const placed = new Uint8Array(N); let inPlace = false; // the pixels of buildings, for the caps and the browser check
    // v6, the living map: a lit window or a temple lamp is a "live" light, redrawn each frame at its own level. Each
    // keeps the pixels it was drawn on; whatever is drawn over one of them later takes the pixel (owner, below)
    const live = [], owner = new Int32Array(N);
    let drawing = 0; // the live light being drawn now (its number + 1), or 0
    const put = (x, y, c, glow) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= LW || y >= LH) return;
      const i = y * LW + x;
      base[i] = rgb(c[0], c[1], c[2]); emit[i] = glow ? 1 : 0; solid[i] = 1;
      owner[i] = drawing; if (drawing) live[drawing - 1].px.push(i);
      if (inPlace) placed[i] = 1;
    };
    // draw a live light: kind 'window' (a house's lit window: its own brightness and warmth, some flickering slowly)
    // or 'lamp' (one of the temple's little gold lamps, twinkling out of step with the others)
    const liveLight = (kind, seed, draw) => {
      const r = k => hash(seed * 1.37 + k, seed * .71 + k * 3.1);
      live.push({ kind, px: [], level: [1, .86, .72, .6][Math.floor(r(1) * 4)], warm: Math.floor(r(2) * 4), flicker: r(3) < .4,
        speed: .35 + r(4) * .5, phase: r(5) * 40 });
      drawing = live.length; draw(); drawing = 0;
    };

    // an isometric box: (ax, ay) is its back corner on the ground; w runs down-right, d down-left, h up
    const P = (ax, ay, u, v, z) => [ax + (u - v), ay + (u + v) / 2 - z];
    function box(ax, ay, w, d, h, c, seed = 0) {
      const grain = (a, b) => (hash(a + seed * 7.3, b + seed) - .5) * .1;
      for (let u = 0; u <= w; u += .5) for (let z = 0; z <= h; z += .5) put(...P(ax, ay, u, d, z), shade(c, .8 + grain(u, z)));
      for (let v = 0; v <= d; v += .5) for (let z = 0; z <= h; z += .5) put(...P(ax, ay, w, v, z), shade(c, .58 + grain(v, z)));
      for (let u = 0; u <= w; u += .5) for (let v = 0; v <= d; v += .5) put(...P(ax, ay, u, v, h), shade(c, 1.04 + grain(u, v)));
      for (let z = 0; z <= h; z += .5) put(...P(ax, ay, w, d, z), shade(c, .92));
      for (let u = 0; u <= w; u += .5) put(...P(ax, ay, u, d, h), shade(c, 1.22));
      for (let v = 0; v <= d; v += .5) put(...P(ax, ay, w, v, h), shade(c, 1.1));
    }
    // a window or door on a box's front-left face (along w) or front-right face (along d)
    function opening(ax, ay, w, d, face, a, z, ww, hh, lit, steady) {
      const draw = () => {
        for (let i = 0; i < ww; i += .5) for (let j = 0; j < hh; j += .5) {
          put(...(face === 'L' ? P(ax, ay, a + i, d, z + j) : P(ax, ay, w, a + i, z + j)), lit ? [255, 198, 108] : [30, 26, 34], lit);
        }
      };
      if (lit && !steady) liveLight('window', Math.round(ax * 3 + ay * 7 + a * 11 + z * 5), draw); else draw();
    }
    // a box set on another's ground plan: (u, v) across and down it, z up
    const sub = (ax, ay, u, v, z, w, d, h, c, seed) => box(...P(ax, ay, u, v, z), w, d, h, c, seed);
    // v6 (Caleb, 3 Dec: "more house designs + elements around a house"): a house of one of five kinds, all flat-roofed:
    // plain (a parapet along the back), parapet (a low parapet all round), upper (a small upper room on the roof),
    // stairs (an outside stair up the right-hand wall), awning (a striped cloth on two poles over the door),
    // lean (a low lean-to against the right-hand wall), court (a walled yard before the door)
    function house(ax, ay, w, d, h, lit, c = [150, 126, 96], seed = 0, kind = 'plain') {
      if (kind === 'lean') { // behind the lean-to's roof line: drawn first, the house over it where they meet
        box(ax, ay, w, d, h, c, seed);
        sub(ax, ay, w, d * .25, 0, 3.5, d * .6, h * .5, shade(c, .86), seed + 5);
        sub(ax, ay, w - .5, d * .2, h * .5, 4.5, d * .7, .5, [112, 88, 62], seed + 6);     // its roof of poles and reed
      } else box(ax, ay, w, d, h, c, seed);
      if (kind === 'parapet') {
        sub(ax, ay, 0, 0, h, w, .5, 1, shade(c, 1.04), seed + 1); sub(ax, ay, 0, 0, h, .5, d, 1, shade(c, 1.04), seed + 2);
        sub(ax, ay, 0, d - .5, h, w, .5, 1, shade(c, 1.04), seed + 3); sub(ax, ay, w - .5, 0, h, .5, d, 1, shade(c, 1.04), seed + 4);
      } else box(ax, ay, w, .5, h + 1.5, shade(c, 1.04), seed + 1);   // a parapet along the back of the flat roof
      if (kind === 'upper') { // the upper room, at the back of the roof, with its own small window
        const uw = Math.round(w * .45), ud = Math.round(d * .55), [ox, oy] = P(ax, ay, .5, .5, h);
        box(ox, oy, uw, ud, 4, shade(c, .97), seed + 7);
        opening(ox, oy, uw, ud, 'R', ud * .35, 1.5, 1, 1.5, lit);
      }
      opening(ax, ay, w, d, 'L', w * .28, 0, 2, 4.5, false);   // the door
      opening(ax, ay, w, d, 'R', kind === 'stairs' ? d * .12 : d * .4, h * .42, 1.5, 2, lit);
      if (w > 10) opening(ax, ay, w, d, 'L', w * .66, h * .42, 1.5, 2, lit);
      if (kind === 'stairs') for (let k = 3; k >= 0; k--) // the stair, its top step at the roof, back to front
        sub(ax, ay, w, d - 1.5 * (k + 1), 0, 1.5, 1.5, (k + 1) * h / 4, shade(c, .94), seed + 8 + k);
      if (kind === 'awning') { // a striped cloth sloping out over the door, on two poles
        const u0 = w * .28 - 1, u1 = w * .28 + 3, top = Math.min(h - 1, 6.5);
        for (const u of [u0, u1]) for (let z = 0; z < top - 1.25; z += .5) put(...P(ax, ay, u, d + 2.5, z), [92, 72, 52]);
        for (let u = u0; u <= u1; u += .5) for (let v = d; v <= d + 2.5; v += .5)
          put(...P(ax, ay, u, v, top - (v - d) * .5), Math.floor(u - u0) % 2 ? [208, 190, 156] : [150, 70, 58]);
      }
      if (kind === 'court') { // a low wall round a yard before the door, a gap for the gate
        const yd = 6, wc = shade(c, .9);
        sub(ax, ay, 0, d, 0, .5, yd, 2, wc, seed + 12);
        sub(ax, ay, w - .5, d, 0, .5, yd, 2, wc, seed + 13);
        sub(ax, ay, 0, d + yd, 0, w * .4, .5, 2, wc, seed + 14);
        sub(ax, ay, w * .62, d + yd, 0, w * .38, .5, 2, wc, seed + 15);
      }
    }
    /* small things around the houses, each standing at (x, y) on the ground; a few pixels each */
    const K = { stone: [150, 142, 126], stoneHi: [182, 174, 156], wood: [104, 80, 58], woodHi: [140, 108, 76], clay: [178, 112, 74], clayHi: [206, 142, 96], dark: [26, 24, 30] };
    const dots = (x, y, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) put(x + i, y + j, pal[ch]); }));
    const PROPS = {
      well: (x, y, lit) => dots(x - 3, y - 6, [ // a stone ring, a beam over it on two posts, and the rope
        'bbbbbbb', 'w..r..w', 'w..r..w', 'whhhhhw', 'sddddds', 'sssssss', '.ttttt.'],
      { w: K.wood, b: K.woodHi, r: [176, 160, 120], h: K.stoneHi, d: K.dark, s: K.stone, t: shade(K.stone, .7) }),
      oven: (x, y, lit) => dots(x - 2, y - 3, [ // a clay oven, a dome with its mouth, an ember in it once lit
        '..h..', '.hcc.', 'hcccs', 'ccmcs', '.sss.'],
      { h: K.clayHi, c: K.clay, s: shade(K.clay, .72), m: lit ? [255, 150, 70] : K.dark }),
      jars: (x, y) => dots(x, y - 3, [ // three water jars
        'n..n.', 'cc.cc.n', 'ccscc.cc', 'ccscc.cs'],
      { n: shade(K.clay, .8), c: K.clay, s: shade(K.clay, .7) }),
      cart: (x, y) => dots(x - 3, y - 2, [ // a two-wheeled cart, its shafts down
        '...bbbbbb', '...wwwwww', 'ss..k.k..', '....rkr..', '.....k...'],
      { b: K.woodHi, w: K.wood, s: shade(K.wood, .8), k: [58, 46, 40], r: [120, 98, 74] }),
      palm: (x, y) => dots(x - 4, y - 12, [ // a date palm
        'g.......g', '.g..g..g.', '..gGGGg..', 'g.GdtdG.g', '.g..t..g.', '....t....', '....t....', '.....t...', '.....t...', '.....t...', '.....t...', '....tt...', '.........'],
      { g: [72, 104, 66], G: [112, 146, 90], t: [120, 96, 70], d: [200, 132, 60] }),
      donkey: (x, y) => dots(x - 7, y - 4, [ // a donkey tied to a post
        'p..ee.....', 'p.rhh.....', 'p..mhbbbbt', 'p....BBBB.', 'p....l..l.'],
      { p: K.wood, e: [96, 90, 88], h: [128, 120, 116], r: [150, 132, 100], m: [80, 74, 72], b: [150, 142, 136], B: [118, 110, 106], t: [96, 90, 88], l: [70, 64, 60] }),
      washing: (x, y) => dots(x, y - 6, [ // a line between two poles, the washing out
        'p.........', 'plll......', 'p.WW.lll..', 'p.WWbb.llp', 'p...bb.r.p', 'p......r.p', 'p........p'],
      { p: K.wood, l: [176, 168, 150], W: [222, 216, 200], b: [92, 112, 160], r: [168, 76, 64] }),
      fence: (x, y) => dots(x, y - 3, [ // a short fence of poles and rails
        'p.p.p.p', 'rrrrrrr', 'p.p.p.p', 'p.p.p.p'],
      { p: K.wood, r: K.woodHi }),
    };
    const PROP_SIZE = { well: [7, 7], oven: [5, 5], jars: [8, 4], cart: [9, 5], palm: [9, 13], donkey: [10, 5], washing: [10, 7], fence: [7, 4] };
    const PROP_AT = { well: [-3, -6], oven: [-2, -3], jars: [0, -3], cart: [-3, -2], palm: [-4, -12], donkey: [-7, -4], washing: [0, -6], fence: [0, -3] };
    // a small thing goes down only where it is clear of the road
    function prop(kind, x, y, lit) {
      const [w, h] = PROP_SIZE[kind], [ox, oy] = PROP_AT[kind];
      for (let yy = y + oy - 1; yy <= y + oy + h; yy++) for (let xx = x + ox - 1; xx <= x + ox + w; xx++)
        if (xx >= 0 && yy >= 0 && xx < LW && yy < LH && onRoad[yy * LW + xx]) return;
      PROPS[kind](x, y, lit);
    }
    function tree(x, y, s = 1) {
      for (let j = 0; j < 3 * s + 1; j++) put(x, y - j, [74, 58, 46]);
      const cy = y - 3 * s - 3, r = 3 * s;
      for (let yy = -Math.ceil(r); yy <= r; yy++) for (let xx = -Math.ceil(r) - 1; xx <= r + 1; xx++) {
        const n = (xx / (r + 1)) ** 2 + (yy / r) ** 2 + (hash(x + xx, y + yy) - .5) * .5;
        if (n > 1) continue;
        const l = -.5 * xx / r - .6 * yy / r + (bayer(x + xx, cy + yy) - .5) * .7;
        put(x + xx, cy + yy, l > .45 ? [146, 162, 112] : l > -.2 ? [100, 126, 78] : [58, 84, 62]);
      }
    }
    // v6: the sheep are drawn each frame (they move), over the lit picture; here each only keeps its ground, the pixels
    // it can stand on counted as the fold's (so no marker covers one)
    const flock = [];
    function sheep(x, y) {
      flock.push({ hx: x, hy: y, x, y, face: hash(x, y) > .5 ? 1 : -1, graze: hash(y, x) > .6, hop: 0 });
      if (inPlace) for (let yy = y - 3; yy <= y + 1; yy++) for (let xx = x - 4; xx <= x + 4; xx++) if (xx >= 0 && yy >= 0 && xx < LW && yy < LH) placed[yy * LW + xx] = 1;
    }
    const flames = [], stars = [], lights = [];
    const light = (x, y, r, c, s = 1, flicker = 0) => lights.push({ x, y, r, c, s, flicker });

    /* ---------- the land ---------- */
    for (let y = SKY; y < LH; y++) for (let x = 0; x < LW; x++) {
      const n = noise(x / 26, y / 15) * .7 + noise(x / 7, y / 5) * .3, m = noise(x / 40 + 9, y / 40);
      let c = n + (bayer(x, y) - .5) * .22 > .56 ? [104, 100, 76] : n + (bayer(x, y) - .5) * .22 > .36 ? [88, 88, 68] : [74, 76, 64];
      if (m > .62) c = shade(c, .86); // darker hollows
      put(x, y, c);
    }
    for (let x = 0; x < LW; x++) { // far hills against the sky
      const top = SKY - 4 - Math.round(noise(x / 22, 3) * 12 + noise(x / 6, 7) * 3);
      for (let y = top; y < SKY + 2; y++) put(x, y, y === top ? [74, 74, 90] : [54, 54, 70]);
    }
    for (let k = 0; k < Math.round(36 * LW / 180); k++) stars.push([Math.floor(hash(k, 1) * LW), Math.floor(hash(k, 2) * (SKY - 14)), hash(k, 3)]);

    // the road: lit as far as the newest open day, a faint track after it
    // wide: the track spreads a little on its bends, and both edges are soft (dithered), lit or not
    const onRoad = new Uint8Array(N);
    for (let s = 0; s <= LEN; s += .4) {
      const [x, y] = at(s), lit = s <= litTo, k = G.spline ? 1 + .3 * bend(s) : 1, rx = 4.3 * k, ry = 2.2 * k;
      for (let dy = -Math.ceil(ry); dy <= ry; dy++) for (let dx = -Math.ceil(rx); dx <= rx; dx++) {
        const e = (dx / rx) ** 2 + (dy / ry) ** 2, px = Math.round(x + dx), py = Math.round(y + dy);
        if (e > 1) continue;
        const edge = e > .6;
        if ((!lit || G.spline) && edge && bayer(px, py) > (G.spline ? 1.6 - e : .5)) continue;
        put(px, py, lit ? (edge ? [150, 126, 90] : hash(px, py) > .9 ? [198, 174, 128] : [178, 152, 108]) : (edge ? [104, 98, 82] : [126, 118, 96]));
        if (px >= 0 && py >= 0 && px < LW && py < LH) onRoad[py * LW + px] = 1;
      }
    }

    /* ---------- the places, each where its days are on the road (positions in G.at) ---------- */
    const open = (...ns) => ns.some(n => days[n - 1].open);
    const places = [], keepClear = [];
    let stepsFoot = null; // the foot of the temple's steps, where the road starts (for the browser check)
    const place = (cx, cy, r, draw) => { places.push({ y: cy, draw, place: true }); keepClear.push([cx, cy, r]); };
    const WARM = [1.2, .9, .55];
    const PLACES = {
      temple(x, y) { // Days 1–3: the temple in Jerusalem: its platform, the court wall, the gold sanctuary and its tall porch
        const lit = open(1, 2, 3);
        // the temple, after Caleb's references (wide v5; tall since 1 Dec, his note: the phone map uses it too). Drawn
        // mirrored, porch and steps facing down-right, so the road runs on from the foot of its steps (tall since 1 Dec,
        // wide since 3 Dec: Caleb, "do the same for the Temple on desktop")
        const flip = true;
        place(x + (flip ? -4 : 4), y + 18, 34, () => {
          // u runs down-right, v down-left (the porch faces down-left), z up; (x, y) is the platform's back corner.
          // Mirrored (tall), u and v trade places on the ground, so the porch faces down-right
          const B = flip ? (u, v, z, w, d, h, c, seed = 0) => box(x + v - u, y + (u + v) / 2 - z, d, w, h, c, seed)
            : (u, v, z, w, d, h, c, seed = 0) => box(x + u - v, y + (u + v) / 2 - z, w, d, h, c, seed);
          const Q = flip ? (u, v, z) => P(x, y, v, u, z) : (u, v, z) => P(x, y, u, v, z);
          stepsFoot = Q(20, 36, 0);
          const STONE = [204, 192, 164], LIP = [226, 214, 184], GOLD = [222, 178, 74], GLINT = [255, 230, 140];
          B(-1, -1, 0, 42, 32, 1, [128, 120, 102], 40);                // the outer step
          B(0, 0, 1, 40, 30, 2, [156, 146, 122], 41);                   // the platform
          // little gold lamps along its back edge and its right-hand edge: lit, each twinkles out of step (v6)
          const lamp = (u, v, z, k) => lit ? liveLight('lamp', 90 + k, () => put(...Q(u, v, z), GLINT, true)) : put(...Q(u, v, z), GLINT);
          for (let u = 3; u <= 37; u += 6) lamp(u, 1, 3, u);
          for (let v = 5; v <= 27; v += 5.5) lamp(39, v, 3, 50 + v * 2);
          B(11, 3, 3, 18, 15, 10, STONE, 42);                            // the hall
          B(10.5, 2.5, 13, 19, 16, 1, LIP, 43);                          // its parapet
          B(14, 5, 14, 12, 11, 1.5, STONE, 44);                          // the stepped roof
          B(8, 18, 3, 24, 5, 19, STONE, 45);                             // the porch, taller and wider
          B(7.5, 17.5, 22, 25, 6, 1, LIP, 46);                           // its parapet lip
          for (let u = 16; u < 24; u += .5) for (let z = 3; z < 15; z += .5) put(...Q(u, 23, z), [26, 22, 30]); // the doorway
          for (let u = 17; u < 23; u += .5) for (let z = 3; z < 13; z += .5) { // the gold doors, patterned
            const dot = (Math.round(u * 2) % 3 === 0) && (Math.round(z * 2) % 4 === 0);
            put(...Q(u, 23, z), dot ? [150, 110, 40] : lit ? [255, 206, 120] : GOLD, lit && !dot);
          }
          for (const pu of [13.5, 25.5]) { // the two free-standing gold pillars
            for (let z = 3; z < 18; z += .5) { put(...Q(pu, 25, z), z > 16 ? GLINT : GOLD); put(...Q(pu + (flip ? -.5 : .5), 25, z), [168, 128, 50]); } // shaded away from the light
            lamp(pu - .5, 25, 17.5, pu * 3); lamp(pu + 1, 25, 17.5, pu * 3 + 1);
          }
          for (let i = 0; i < 3; i++) {                                  // the steps down the front, each tread lit
            B(15, 30 + i * 2, 0, 10, 2, 3 - i, [184, 174, 146], 47 + i);
            for (let u = 15; u <= 25; u += .5) put(...Q(u, 32 + i * 2, 3 - i), [226, 214, 182]);
          }
          B(2, 24, 3, 4, 4, 1, [176, 166, 140], 49);                     // the laver: a stepped ring and a round gold basin
          for (let a = 0; a < Math.PI * 2; a += .3) put(...Q(4 + Math.cos(a) * 1.6, 26 + Math.sin(a) * 1.6, 5), a > 3.4 && a < 5.6 ? GLINT : GOLD);
          put(...Q(4, 26, 5), [150, 112, 46]);
          B(35, 35, 0, 6, 6, 2, [176, 166, 140], 50);                    // the altar: a stepped stone base,
          B(36, 36, 2, 4, 4, 1.5, [196, 184, 156], 51);
          B(39.5, 36.5, 0, 2, 3, 1.5, [160, 150, 126], 52);               // a ramp up one side,
          for (let u = 36.5; u < 39.5; u += .5) for (let v = 36.5; v < 39.5; v += .5) put(...Q(u, v, 3.5), (u + v) % 1.5 < .5 ? GLINT : GOLD, lit && (u + v) % 1.5 < .5); // and a gold hearth
          if (lit) {
            light(...Q(20, 26, 6), 30, [1.25, .95, .55], 1.15);           // warm light from the doorway, over the court
            light(...Q(38, 38, 4), 12, [1.3, .8, .4], .7, .15);          // and the altar's embers
          }
        });
      },
      jerusalem(x, y) { // Days 1–3 too: a few houses of Jerusalem
        const lit = open(1, 2, 3);
        place(x + 4, y + 4, 20, () => {
          house(x, y, 10, 9, 8, lit, [148, 124, 96], 23, 'upper');
          house(x + 14, y + 6, 12, 9, 9, lit, [138, 116, 90], 24, 'parapet');
          prop('jars', x - 7, y + 11);
          prop('well', x + 2, y + 21);
          if (lit) light(x + 8, y + 18, 20, WARM, .8);
        });
      },
      elizabeth(x, y) { // Day 4: Zechariah and Elizabeth's house in the hill country, where she hid herself
        const lit = open(4);
        place(x, y + 4, 16, () => {
          house(x, y, 12, 10, 9, lit, [146, 122, 94], 5, 'court');
          prop('oven', ...P(x, y, 9.5, 13, 0).map(Math.round), lit);
          tree(x + 20, y + 4, .9);
          prop('washing', x + 15, y + 12);
          if (lit) light(x + 2, y + 16, 20, WARM);
        });
      },
      nazareth(x, y) { // Days 5–8: Nazareth, Mary's house, just past the turn where Gabriel comes
        const lit = open(5, 6, 7, 8);
        if (G.spline) return place(x + 8, y + 6, 20, () => { // wide (v4): two houses with room between them
          house(x, y, 12, 9, 9, open(5, 6, 7, 8), [140, 118, 92], 7, 'stairs');
          house(x + 15, y + 1, 9, 8, 7, open(6, 7, 8), [154, 130, 98], 6);
          prop('well', x + 10, y + 19);
          if (lit) light(x + 6, y + 20, 28, WARM);
        });
        place(x + 4, y + 6, 22, () => {
          house(x, y, 12, 9, 9, open(5, 6, 7, 8), [140, 118, 92], 7, 'upper');
          house(x + 14, y + 8, 10, 9, 8, open(6, 7, 8), [154, 130, 98], 6, 'awning');
          house(x - 14, y + 10, 9, 8, 7, open(7, 8), [150, 124, 96], 8);
          prop('jars', x - 4, y + 20);
          tree(x + 30, y + 22, .9);
          if (lit) light(x + 2, y + 22, 28, WARM);
        });
      },
      hill(x, y) { // Days 9–15: the hill country again: Mary with Elizabeth, and John is born
        const lit = open(9, 10, 11, 12, 13, 14, 15);
        if (G.spline) return place(x + 4, y + 6, 18, () => { // wide (v4): a little smaller, under the hump
          box(x - 14, y + 7, 10, 1.5, 3, [128, 116, 100], 9);     // the courtyard wall
          house(x, y, 12, 10, 8, lit, [146, 122, 94], 10, 'parapet');
          house(x + 14, y + 6, 7, 7, 6, open(13, 14, 15), [138, 116, 92], 11, 'lean');
          prop('oven', x - 8, y + 12, lit);
          prop('cart', x + 26, y + 17);
          if (lit) light(x + 4, y + 20, 24, WARM);
        });
        place(x + 4, y + 6, 22, () => {
          box(x - 16, y + 8, 12, 1.5, 3, [128, 116, 100], 9);     // the courtyard wall
          house(x, y, 14, 11, 10, lit, [146, 122, 94], 10, 'stairs');
          house(x + 16, y + 6, 8, 8, 7, open(13, 14, 15), [138, 116, 92], 11, 'lean');
          prop('oven', x - 8, y + 13, lit);
          tree(x - 20, y + 4, 1.1);
          if (lit) light(x + 4, y + 22, 28, WARM);
        });
      },
      joseph(x, y) { // Days 16–20: Nazareth again: Joseph's house; the decree; leaving
        const lit = open(16, 17, 18, 19, 20);
        place(x + 6, y + 6, 20, () => {
          house(x, y, 12, 10, 9, lit, [150, 126, 96], 12, 'awning');   // the carpenter's, his bench under the awning
          house(x + 14, y + 6, 9, 8, 8, open(19, 20), [142, 120, 94], 13, 'stairs');
          prop('cart', x - 9, y + 15);
          prop(G.spline ? 'palm' : 'fence', x + 30, y + 14);
          if (lit) light(x + 4, y + 20, 24, WARM);
        });
      },
      bethlehem(x, y) { // Days 21–22: Bethlehem, the town and its inn
        const lit = open(21, 22);
        place(x + 4, y + 8, 22, () => {
          house(x, y, 16, 12, 11, open(22), [156, 132, 100], 19, G.spline ? 'upper' : 'parapet'); // the inn (tall: no upper room, under the road)
          house(x + 20, y + 6, 9, 8, 8, lit, [140, 118, 92], 20, 'parapet');
          house(x - 14, y + 10, 10, 9, 8, lit, [146, 122, 94], 18, 'stairs');
          prop('donkey', x + 4, y + 24);
          if (G.spline) { prop('palm', x - 20, y + 8); prop('washing', x + 26, y + 18); }
          if (lit) light(x + 4, y + 22, 28, WARM);
        });
      },
      fold(x, y) { // Days 23–24: the shepherds' field: a fold of stones, sheep, a fire
        const lit = open(23, 24);
        place(x + 12, y + 6, 18, () => {
          for (let a = 0; a < Math.PI * 2; a += .1) {
            if (Math.sin(a) > .92) continue;                          // the way in
            const sx = x + 12 + Math.cos(a) * 13, sy = y + 6 + Math.sin(a) * 6.5;
            put(sx, sy, [116, 110, 98]); put(sx, sy - 1, [142, 136, 122]);
          }
          for (const [dx, dy] of [[5, 5], [11, 3], [17, 4], [8, 9], [14, 8], [20, 7]]) sheep(x + dx, y + dy);
          if (lit) {
            const fx = x + 28, fy = y + 8;  // the fire, beside the fold
            flames.push([fx, fy]);
            for (const [dx, dy] of [[-2, 1], [2, 1], [0, 2], [-1, 2], [1, 2]]) put(fx + dx, fy + dy, [100, 94, 86]);
            light(fx, fy - 1, 22, [1.4, .82, .42], 1, .2);
          }
        });
      },
      hut(x, y) { // wide (v4): a shepherd's stone hut on the hill above the road's hump, smaller than the houses
        place(x + 2, y + 3, 9, () => {
          box(x, y, 6, 5, 4, [150, 140, 120], 31);
          box(x - .5, y - .5, 7, 6, 1, [124, 114, 98], 32);          // its flat stone roof
          opening(x, y, 6, 5, 'L', 2, 0, 1.5, 2.5, false);            // the low doorway
          prop('fence', x + 8, y + 9);
          for (const [dx, dy] of [[9, 5], [11, 3], [-6, 6], [8, 8]]) { put(x + dx, y + dy, [128, 122, 110]); put(x + dx + 1, y + dy, [96, 92, 84]); }
        });
      },
      scrub(x, y) { // wide (v4): open ground by the temple: low scrub, grass tufts and a few stones, under everything else
        keepClear.push([x + 22, y + 8, 22]);
        for (let k = 0; k < 24; k++) {
          const sx = x + Math.floor(hash(k, 41) * 46), sy = y + Math.floor(hash(k, 42) * 18), kind = hash(k, 43);
          if (kind < .3) { // a stone
            put(sx, sy, [168, 160, 140]); put(sx + 1, sy, [130, 124, 110]); put(sx, sy + 1, [92, 88, 78]); put(sx + 1, sy + 1, [92, 88, 78]);
          } else if (kind < .65) { // a grass tuft
            put(sx, sy - 1, [140, 160, 96]); put(sx - 1, sy, [104, 130, 76]); put(sx + 1, sy, [104, 130, 76]); put(sx, sy, [124, 148, 88]);
          } else { // a low bush
            for (const [dx, dy] of [[0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [2, 0], [0, 1], [1, 1]]) put(sx + dx, sy + dy, dy < 0 ? [120, 146, 96] : dy ? [56, 80, 58] : [84, 112, 72]);
          }
        }
      },
      stable(x, y) { // Day 25: the stable at the end of the road; on the day, a star over it
        const lit = open(25);
        place(x + 2, y + 8, 16, () => {
          box(x, y, 14, 10, 8, [96, 76, 56], 21);
          box(x - 1, y - 1, 16, 12, 1.5, [134, 110, 70], 22);      // its straw roof
          opening(x, y, 14, 10, 'L', 4, 0, 6, 6, lit, true);
          if (lit && G.spline) { // wide (v4): on the 25th the stable is the brightest place on the map
            light(x + 4, y + 8, 52, [-.2, -.2, -.28]);                  // the night drawn in close around it
            light(x - 2, y + 16, 40, [1.3, 1, .6], 1.5);                // a stronger, warmer glow
            light(x - 2, y + 9, 16, [1.5, 1.15, .7], 1.3);              // and at the doorway
            for (let i = .5; i < 5.5; i += .5) for (let j = .5; j < 5.5; j += .5) put(...P(x, y, 4 + i, 10, j), [255, 232, 170], true);
            for (let u = 0; u <= 16; u += .5) put(...P(x - 1, y - 1, u, 12, 1.5), [236, 196, 120], true);   // the roof's lit edges
            for (let v = 0; v <= 12; v += .5) put(...P(x - 1, y - 1, 16, v, 1.5), [214, 172, 100], true);
          }
          // wide: the star stands high in the sky, a faint dotted trail falling from it to the roof
          if (lit) { if (!G.spline) light(x - 2, y + 18, 32, WARM, 1.2); stars.push(G.starHigh ? [x + 6, 8, 'bethlehem', y - 4] : [x + 6, y - 26, 'bethlehem']); }
        });
      },
    };
    for (const [name, [x, y]] of Object.entries(G.at)) PLACES[name](Math.round(x), Math.round(y));

    // olive trees across the open ground, off the road and away from the places
    const nearRoad = (x, y, r) => road.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.8) < r);
    const trees = [];
    for (let k = 0; k < 400 && trees.length < G.trees; k++) {
      const x = 10 + Math.floor(hash(k, 11) * (LW - 20)), y = G.treeY[0] + Math.floor(hash(k, 12) * (G.treeY[1] - G.treeY[0]));
      if (nearRoad(x, y, 13) || keepClear.some(([cx, cy, r]) => Math.hypot(cx - x, (cy - y) * 1.4) < r + 6)) continue;
      if (trees.some(t => Math.hypot(t[0] - x, t[1] - y) < 13)) continue;
      trees.push([x, y]);
    }
    const scenery = [...trees.map(([x, y]) => ({ y, draw: () => tree(x, y, .7 + hash(x, y) * .4) })), ...places];
    scenery.sort((a, b) => a.y - b.y).forEach(p => { inPlace = !!p.place; p.draw(); inPlace = false; });

    // each day's lamp: a small stone with a flame on it once the day is open
    for (const x of days) {
      const [mx, my] = x.at;
      for (let dx = -1; dx <= 1; dx++) { put(mx + dx, my + 3, [92, 86, 80]); put(mx + dx, my + 4, [64, 60, 60]); }
      if (x.open) light(mx, my + 2, x.n === todayN ? 16 : 10, [1.3, .92, .5], x.n === todayN ? 1.3 : .75, x.n === todayN ? .14 : 0);
    }

    // edges: the land thins out into the page, like the front edges of a scene
    for (let y = SKY - 16; y < LH; y++) for (let x = 0; x < LW; x++) {
      const f = Math.min(1, Math.min(x, LW - 1 - x) / G.fade[0], (LH - 1 - y) / G.fade[1]);
      if (f < 1 && f + (hash(x, y) - .5) * .5 < bayer(x, y)) solid[y * LW + x] = 0;
    }

    /* ---------- light ---------- */
    // v6: the steady light (the night and every lamp that doesn't waver) is summed once, and the picture under it kept
    // (still); each frame starts from that and redraws only what moves: the wavering lights' patches, the fog, the
    // live windows and lamps, the sheep, the stars and the flames
    const AMB = [.38, .4, .62];
    canvas.width = LW; canvas.height = LH;
    const image = ctx.createImageData(LW, LH), out = new Uint32Array(image.data.buffer);
    const px = (x, y, c) => { if (x >= 0 && y >= 0 && x < LW && y < LH) out[y * LW + x] = c; };
    const LR = new Float32Array(N).fill(AMB[0]), LG = new Float32Array(N).fill(AMB[1]), LB = new Float32Array(N).fill(AMB[2]);
    const reach = (l, fn) => { // every pixel inside a light's reach, with its strength there
      for (let y = Math.max(0, Math.floor(l.y - l.r / 1.8)); y <= Math.min(LH - 1, Math.ceil(l.y + l.r / 1.8)); y++)
        for (let x = Math.max(0, Math.floor(l.x - l.r)); x <= Math.min(LW - 1, Math.ceil(l.x + l.r)); x++) {
          const dx = x - l.x, dy = (y - l.y) * 1.8, dd = dx * dx + dy * dy;
          if (dd < l.r * l.r) fn(y * LW + x, (1 - Math.sqrt(dd) / l.r) ** 2 * l.s);
        }
    };
    const steady = lights.filter(l => !l.flicker), wavering = lights.filter(l => l.flicker);
    for (const l of steady) reach(l, (i, k) => { LR[i] += l.c[0] * k; LG[i] += l.c[1] * k; LB[i] += l.c[2] * k; });
    // a colour under light (r, g, b), stepped in sevenths and dithered, as the scenes are
    const shadeLit = (c, x, y, r, g, b) => {
      const bb = bayer(x, y) * .9, q = v => Math.floor(v * 7 + bb) / 7;
      return rgb((c & 255) * q(r), (c >> 8 & 255) * q(g), (c >> 16 & 255) * q(b));
    };
    const still = new Uint32Array(N);
    for (let i = 0; i < N; i++) still[i] = !solid[i] ? BG : emit[i] ? base[i] : shadeLit(base[i], i % LW, i / LW | 0, LR[i], LG[i], LB[i]);
    const near = new Uint8Array(N); // the pixels a wavering light reaches, redrawn each frame
    for (const l of wavering) reach({ ...l, s: 1 }, i => { if (solid[i] && !emit[i]) near[i] = 1; });
    const nearIdx = []; for (let i = 0; i < N; i++) if (near[i]) nearIdx.push(i);
    const waver = (l, t) => ({ ...l, s: l.s * (1 - (STILL ? 0 : l.flicker * (Math.sin(t * 9.1 + l.x) * .25 + Math.sin(t * 13.7) * .25 + .5))) });
    const lightAt = (i, x, y, L) => { // steady plus wavering light at one pixel
      let r = LR[i], g = LG[i], b = LB[i];
      for (const l of L) {
        const dx = x - l.x, dy = (y - l.y) * 1.8, dd = dx * dx + dy * dy;
        if (dd >= l.r * l.r) continue;
        const k = (1 - Math.sqrt(dd) / l.r) ** 2 * l.s;
        r += l.c[0] * k; g += l.c[1] * k; b += l.c[2] * k;
      }
      return [r, g, b];
    };

    // the fog (v6, Caleb: "there is a light fog over the scene, try animating that slowly"): two soft banks of mist
    // over the land, drifting slowly the opposite ways, a whole pixel at a time; dithered on and off, never blurred,
    // a little thicker low in the valleys. Each bank repeats across the picture's width, so it drifts on for ever
    const bank = (cell, sy, seed) => {
      const P = Math.max(2, Math.round(LW / cell)), f = new Float32Array(N);
      const h = (ix, iy) => hash(((ix % P) + P) % P + seed, iy + seed * 3);
      for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
        const fx = x * P / LW, fy = y / sy, ix = Math.floor(fx), iy = Math.floor(fy), ex = ease(fx - ix), ey = ease(fy - iy);
        const n = lerp(lerp(h(ix, iy), h(ix + 1, iy), ex), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), ex), ey);
        f[y * LW + x] = n * (.7 + .3 * Math.max(0, (y - SKY) / (LH - SKY)));
      }
      return f;
    };
    const fogA = bank(46, 9, 7), fogB = bank(70, 14, 19), FOG = [128, 136, 168];
    function fog(t) {
      const a = STILL ? 0 : Math.floor(t * 1.1), b = STILL ? 0 : Math.floor(-t * .55);
      for (let y = SKY - 2; y < LH; y++) {
        const row = y * LW;
        for (let x = 0; x < LW; x++) {
          const i = row + x;
          if (!solid[i] || emit[i]) continue;
          const f = fogA[row + (((x - a) % LW) + LW) % LW] * .62 + fogB[row + (((x - b) % LW) + LW) % LW] * .5;
          if (f - .46 < bayer(x, y) * .4) continue;
          const c = out[i];
          out[i] = rgb((c & 255) * .87 + FOG[0] * .13, (c >> 8 & 255) * .87 + FOG[1] * .13, (c >> 16 & 255) * .87 + FOG[2] * .13);
        }
      }
    }

    // the live lights: each window at its own brightness and warmth, some flickering slowly; the temple's lamps
    // twinkle, each at its own pace. Whole steps of brightness, no blending
    const WARMS = [[255, 198, 108], [255, 178, 88], [255, 216, 148], [242, 152, 76]];
    const liveColour = (o, t) => {
      if (o.kind === 'lamp') {
        const v = STILL ? Math.sin(o.phase) : Math.sin(t * (1.1 + o.speed * 2.4) + o.phase) + .5 * Math.sin(t * 3.3 * o.speed + o.phase * 2);
        return v > .7 ? rgb(255, 244, 190) : v > -.45 ? rgb(255, 226, 132) : rgb(208, 162, 78);
      }
      let lv = o.level;
      if (o.flicker && !STILL) lv *= 1 - .16 * (Math.sin(t * o.speed + o.phase) * .5 + .5) - .05 * (Math.sin(t * o.speed * 2.7 + o.phase * 3) * .5 + .5);
      lv = Math.round(lv * 8) / 8;
      const c = WARMS[o.warm];
      return rgb(c[0] * lv, c[1] * lv, c[2] * lv);
    };

    // the sheep (v6): each frame, now and then one of them turns, lowers its head to graze, or takes a step; a hover
    // or a tap on one makes it start and step aside (and bleat: see the listeners below)
    const WOOL = [226, 220, 204], LEGS = [130, 122, 112], HEAD = [70, 60, 56];
    let nextIdle = 2;
    function idle(t) {
      if (STILL || !flock.length || t < nextIdle) return;
      nextIdle = t + 1.2 + Math.random() * 2.8;
      const s = flock[Math.floor(Math.random() * flock.length)], r = Math.random();
      if (r < .4) s.face = -s.face;
      else if (r < .7) s.graze = !s.graze;
      else { s.x = s.hx + (s.x === s.hx ? (Math.random() < .5 ? -1 : 1) : 0); s.graze = false; }
    }
    function nudge(s, t, from) {
      const away = from == null ? (Math.random() < .5 ? -1 : 1) : from < s.x + 1 ? 1 : -1, to = s.x + away;
      s.x = Math.abs(to - s.hx) <= 1 ? to : s.hx; // a step aside, never far from its place in the fold
      s.face = away; s.graze = false; s.hop = STILL ? 0 : t + .3; s.stirs = (s.stirs || 0) + 1;
    }
    function drawSheep(t, L) {
      for (const s of flock) {
        // a sheep, facing right (mirrored to face left): a fleece three pixels long, two legs, the dark head up, or
        // down to the grass
        const up = t < s.hop ? 1 : 0, f = s.face, bits = [[0, -1, WOOL], [1, -1, WOOL], [-1, 0, WOOL], [0, 0, WOOL], [1, 0, WOOL],
          [-1, 1, LEGS], [1, 1, LEGS], s.graze ? [2, 1, HEAD] : [2, -1, HEAD], s.graze ? [2, 0, HEAD] : [2, -2, HEAD]];
        for (const [dx, dy, c] of bits) {
          const x = s.x + (f > 0 ? dx : -dx), y = s.y + dy - up;
          if (x < 0 || y < 0 || x >= LW || y >= LH) continue;
          const i = y * LW + x, [r, g, b] = lightAt(i, x, y, L);
          out[i] = shadeLit(rgb(c[0], c[1], c[2]), x, y, r * 1.3, g * 1.3, b * 1.15); // the fleece catches what light there is
        }
      }
    }
    const sheepAt = (x, y) => flock.filter(s => Math.abs(x - s.x) <= 3 && y >= s.y - 3 && y <= s.y + 2) // the nearest one there
      .sort((a, b) => Math.hypot(a.x - x, a.y - 1 - y) - Math.hypot(b.x - x, b.y - 1 - y))[0] || null;

    function frame(t) {
      out.set(still);
      const L = wavering.map(l => waver(l, t));
      for (const i of nearIdx) {
        const x = i % LW, y = i / LW | 0, [r, g, b] = lightAt(i, x, y, L);
        out[i] = shadeLit(base[i], x, y, r, g, b);
      }
      fog(t);
      live.forEach((o, k) => { const c = liveColour(o, t); for (const i of o.px) if (owner[i] === k + 1) out[i] = c; });
      idle(t);
      drawSheep(t, L);
      for (const [sx, sy, k, trailTo] of stars) {
        if (k === 'bethlehem') { // on Day 25, one star over the stable, its light falling on the roof
          const tw = STILL ? 1 : .88 + Math.sin(t * 2) * .12;
          for (let j = -6; j <= 6; j++) {
            const a = (1 - Math.abs(j) / 7) * tw;
            if (a > bayer(sx + j, sy) * .9) px(sx + j, sy, rgb(255, 246, 214));
            if (a > bayer(sx, sy + j) * .9) px(sx, sy + j, rgb(255, 246, 214));
          }
          px(sx - 1, sy - 1, rgb(255, 240, 200)); px(sx + 1, sy + 1, rgb(255, 240, 200)); px(sx - 1, sy + 1, rgb(255, 240, 200)); px(sx + 1, sy - 1, rgb(255, 240, 200));
          if (trailTo) { // a dotted trail, a dot every third pixel, dimming as it falls
            const len = trailTo - sy;
            for (let j = 9; j < len; j += 3) { const a = 1 - j / len; px(sx, sy + j, rgb(150 + 105 * a, 144 + 92 * a, 130 + 60 * a)); }
          } else for (let j = 7; j < 20; j++) if (bayer(sx, sy + j) < (1 - j / 20) * .7 * tw) px(sx, sy + j, rgb(255, 236, 190));
          continue;
        }
        if (STILL ? k > .3 : Math.sin(t * (1 + k * 2) + k * 40) > -.5) px(sx, sy, k > .8 ? rgb(236, 232, 214) : rgb(140, 146, 172));
      }
      for (const [fx, fy] of flames) {
        const h = STILL ? 3 : 2 + Math.round(Math.abs(Math.sin(t * 11 + fx)) * 2);
        for (let j = 0; j < h; j++) px(fx, fy - j, j < 1 ? rgb(255, 230, 150) : rgb(255, 150, 60));
        if (h > 2) px(fx + 1, fy - 1, rgb(255, 120, 50));
      }
      for (const x of days) if (x.open) { // the open days' flames; today's burns tallest
        const [mx, my] = x.at, tall = x.n === todayN ? (STILL ? 3 : 2 + Math.round(Math.abs(Math.sin(t * 7)) * 1.6)) : 2;
        for (let j = 0; j < tall; j++) px(mx, my + 2 - j, j === 0 ? rgb(255, 232, 160) : rgb(255, 170, 70));
      }
      ctx.putImageData(image, 0, 0);
    }

    // the days' links follow their lamps
    [...list.children].forEach((li, i) => {
      const x = days[i];
      li.style.left = (x.at[0] + .5) / LW * 100 + '%';
      li.style.top = (x.at[1] + .5) / LH * 100 + '%';
      // tall: the cap hangs under the lamp just past a turn (clear of the day before) and by the temple
      li.className = !wide && ((x.n > 1 && RUNS_TALL.includes(x.n)) || x.n <= 3) ? 'below' : '';
    });
    // for the browser check: which picture pixels are buildings and road
    window.__calendar = { LW, LH, placed, onRoad, wide, road, flock, live, stepsFoot, lamps: days.map(x => x.at), stats: { frames: 0, ms: 0, max: 0 } };
    frame(0);
    return { wide, spline: !!G.spline, LW, LH, placed, onRoad, frame, sheepAt, nudge };
  }

  // Wide: each day's marker stands off the road beside its lamp, the days taking turns on either side of the road,
  // with a dotted tick from the road's edge to the marker. Each takes the nearest spot on its side (a little further
  // out, or slid a little along the road, if it must) that keeps its 44px target clear of the others and the marker
  // itself off the road, off every building and inside the picture.
  function placeCaps(view) {
    const map = canvas.getBoundingClientRect(), k = map.width / view.LW, chosen = [];
    const count = (mask, c) => {
      let n = 0;
      for (let y = Math.floor((c.top - map.top) / k); y <= (c.bottom - map.top) / k; y++)
        for (let x = Math.floor((c.left - map.left) / k); x <= (c.right - map.left) / k; x++)
          if (x >= 0 && y >= 0 && x < view.LW && y < view.LH && mask[y * view.LW + x]) n++;
      return n;
    };
    const hit = (a, b, m) => a.left < b.right + m && b.left < a.right + m && a.top < b.bottom + m && b.top < a.bottom + m;
    const set = (li, x, y) => { li.style.setProperty('--x', x + 'px'); li.style.setProperty('--y', y + 'px'); };
    [...list.children].forEach((li, i) => {
      const day = days[i], side = day.n % 2 ? 1 : -1, [tx, ty] = day.dir, nx = -ty * side, ny = tx * side;
      li.className = 'free'; set(li, 0, 0);
      const cap = li.firstChild.firstChild.getBoundingClientRect();
      const ext = Math.abs(nx) * cap.width / 2 + Math.abs(ny) * cap.height / 2;          // the marker's reach along n
      const rw = Math.hypot(4.3 * day.spread * nx, 2.2 * day.spread * ny) * k;              // the road's, from its middle
      let best = null;
      for (const out of [0, 4, 8, 14, 20, 28]) for (const slide of [0, -8, 8, -16, 16]) {
        const d = rw + ext + 5 + out, x = nx * d + tx * slide, y = ny * d + ty * slide;
        set(li, x, y);
        const t = li.firstChild.getBoundingClientRect(), c = li.firstChild.firstChild.getBoundingClientRect();
        let bad = (count(view.placed, c) + count(view.onRoad, c)) * 10 + chosen.filter(o => hit(t, o.t, -2) || hit(c, o.c, 2)).length * 1000 + out + Math.abs(slide);
        if (c.left < map.left + 2 || c.right > map.right - 2 || c.top < map.top || c.bottom > map.bottom) bad += 500;
        if (!best || bad < best.bad) best = { bad, t, c, x, y };
        if (bad === out + Math.abs(slide)) break;
      }
      set(li, best.x, best.y);
      // the tick: from the road's edge out to the marker's edge
      const len = Math.hypot(best.x, best.y), ux = best.x / len, uy = best.y / len;
      const reach = Math.abs(ux) * cap.width / 2 + Math.abs(uy) * cap.height / 2;
      li.style.setProperty('--tx', ux * rw + 'px'); li.style.setProperty('--ty', uy * rw + 'px');
      li.style.setProperty('--len', Math.max(0, len - rw - reach - 1) + 'px');
      li.style.setProperty('--ang', Math.atan2(uy, ux) + 'rad');
      chosen.push(best);
    });
  }

  /* ---------- the days, as links over the picture ---------- */
  const fmt = d => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  for (const x of days) {
    const li = document.createElement('li'), { n, d } = x;
    let door;
    if (x.open && x.built) {
      door = document.createElement('a');
      door.href = 'day-' + n + '/' + Advent.search; // a day lives at day-N/ (scripts/day-pages.mjs writes it)
      door.className = 'door';
      door.setAttribute('aria-label', 'Day ' + n + ': ' + d.title + ', ' + d.ref);
      door.dataset.tip = d.title;
      door.dataset.day = n;
    } else {
      door = document.createElement('span');
      door.className = 'door ' + (x.open ? 'coming' : 'locked');
      door.tabIndex = 0;
      door.setAttribute('role', 'img');
      door.setAttribute('aria-label', 'Day ' + n + ': ' + (x.open ? 'coming soon' : 'opens ' + fmt(Advent.opensOn(n))));
      door.dataset.tip = x.open ? 'Day ' + n + ' · coming' : 'Opens ' + fmt(Advent.opensOn(n));
    }
    if (n === todayN) { door.classList.add('today'); door.setAttribute('aria-current', 'date'); }
    door.innerHTML = '<span class="n" aria-hidden="true"></span>';
    door.firstChild.textContent = n;
    li.append(door);
    list.append(li);
  }
  // a day's name in a small tag over it, as in the scenes: on hover, on focus, and for a moment after a tap
  let tagFor = null, tagTimer = 0;
  const showTag = el => {
    if (!el) { tag.hidden = true; tagFor = null; return; }
    tag.textContent = el.dataset.tip; tag.hidden = false; tagFor = el;
    const b = el.querySelector('.n').getBoundingClientRect(), w = tag.offsetWidth, vw = document.documentElement.clientWidth;
    tag.style.left = Math.max(6, Math.min(vw - w - 6, b.left + scrollX + b.width / 2 - w / 2)) + 'px';
    tag.style.top = (b.top + scrollY - tag.offsetHeight - 2) + 'px';
  };
  list.addEventListener('pointerover', e => { const el = e.target.closest('.door'); if (el && e.pointerType === 'mouse') showTag(el); });
  list.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && tagFor && !tagFor.matches(':focus')) showTag(null); });
  list.addEventListener('focusin', e => showTag(e.target.closest('.door')));
  list.addEventListener('focusout', () => showTag(null));
  // analytics (track.js): a day followed from the road
  const track = window.AdventTrack || (() => {});
  list.addEventListener('click', e => {
    const a = e.target.closest('a.door');
    if (a) track('day_open', { day: +a.dataset.day, title: a.dataset.tip, from: 'calendar' });
  });
  list.addEventListener('pointerdown', e => {
    const el = e.target.closest('.door');
    if (el && e.pointerType !== 'mouse') { showTag(el); clearTimeout(tagTimer); tagTimer = setTimeout(() => showTag(null), 2200); }
  });

  // the newest day, in words, at the top
  const card = document.getElementById('today');
  const latest = days.slice().reverse().find(x => x.open && x.built);
  if (!lastOpen) {
    card.innerHTML = '<small>Advent</small><b>The first lamp is lit on 1 December.</b>';
  } else if (latest) {
    card.innerHTML = '<small></small><b></b><a class="enter"></a>';
    card.children[0].textContent = (latest.n === todayN ? 'Today · ' : 'Newest · ') + 'Day ' + latest.n + ' · ' + latest.d.ref;
    card.children[1].textContent = latest.d.title;
    card.children[2].href = 'day-' + latest.n + '/' + Advent.search;
    card.children[2].textContent = 'Walk in';
    card.children[2].addEventListener('click', () => track('day_open', { day: latest.n, title: latest.d.title, from: 'today' }));
  } else card.hidden = true;

  /* ---------- size: whole device pixels per picture pixel ---------- */
  // Tall: as wide as the column allows. Wide: the biggest whole scale at which the band fits both the window's
  // width (at least MIN_W picture pixels across) and the height left under the heading, then as many picture
  // pixels across as fill the width at that scale (up to MAX_W; past that the band is centred), and as many down
  // as fill the height left (up to MAX_H).
  const MIN_W = 380, MAX_W = 540, MIN_H = 176, MAX_H = 216;
  let view = null;
  function fit() {
    const dpr = devicePixelRatio || 1, wide = WIDE.matches;
    let LW = 180, LH = 378, k;
    if (wide) {
      const page = wrap.parentElement, cs = getComputedStyle(page);
      const roomW = (page.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * dpr;
      const roomH = (document.documentElement.clientHeight - (wrap.getBoundingClientRect().top + scrollY) - 60) * dpr; // a band under it for the info button
      k = Math.max(1, Math.min(Math.floor(roomW / MIN_W), Math.floor(roomH / MIN_H)));
      LW = Math.min(MAX_W, Math.max(MIN_W, Math.floor(roomW / k)));
      LH = Math.min(MAX_H, Math.max(MIN_H, Math.floor(roomH / k)));
    } else {
      k = Math.max(1, Math.floor(Math.min(wrap.parentElement.clientWidth, 540) * dpr / LW));
    }
    if (!view || view.wide !== wide || view.LW !== LW || view.LH !== LH) view = build(wide, LW, LH);
    wrap.style.width = view.LW * k / dpr + 'px';
    if (wide) placeCaps(view);
    if (tagFor) showTag(tagFor);
  }
  let pending = 0;
  const refit = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(fit); };
  fit();
  addEventListener('resize', refit);
  WIDE.addEventListener('change', refit);

  // gently alive: one loop at 8 frames a second, like the grass in the scenes, paused while the tab is hidden; one
  // still frame for reduced motion (its lights held at their own levels, no fog drift, the sheep moving only when
  // tapped or clicked)
  const stats = () => window.__calendar.stats;
  const draw = t => { const t0 = performance.now(); view.frame(t); const ms = performance.now() - t0, s = stats(); s.frames++; s.ms += ms; s.max = Math.max(s.max, ms); };
  let raf = 0, last = 0;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    if (now - last < 125) return;
    last = now; draw(now / 1000);
  };
  const run = () => { cancelAnimationFrame(raf); raf = 0; if (!STILL && !document.hidden) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', run);
  run();

  // the sheep (v6, Caleb: "sheep can shift or maybe if user hovers or clicks the sheep will shift and 'baaa'"): a hover
  // (a mouse) or a tap or click (anything) on one makes it step aside and bleat, quietly, through sound.js. The bleat
  // keeps the scenes' rules: nothing before the first tap, click or key, and nothing while sound is muted
  const sound = () => window.TableauSound;
  let lastBaa = 0;
  function baa(retry) {
    const S = sound();
    if (!S || S.muted) return;
    const now = performance.now();
    if (!retry && now - lastBaa < 700) return;
    if (S.play('baa')) { lastBaa = now; return; }
    // the first tap starts the audio, which can take a moment to run
    if (retry && retry < 4 && S.state) setTimeout(() => baa(retry + 1), 80);
  }
  const pictureAt = e => {
    const b = canvas.getBoundingClientRect();
    return [Math.floor((e.clientX - b.left) / b.width * view.LW), Math.floor((e.clientY - b.top) / b.height * view.LH)];
  };
  let hovered = null;
  const stir = (s, x, gesture) => {
    view.nudge(s, performance.now() / 1000, x);
    if (STILL) view.frame(0);
    baa(gesture ? 1 : 0);
  };
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const [x, y] = pictureAt(e), s = view.sheepAt(x, y);
    canvas.style.cursor = s ? 'pointer' : '';
    if (s && s !== hovered && !STILL) stir(s, x, false);
    hovered = s;
  });
  canvas.addEventListener('pointerleave', () => { hovered = null; canvas.style.cursor = ''; });
  canvas.addEventListener('click', e => {
    const [x, y] = pictureAt(e), s = view.sheepAt(x, y);
    if (s) stir(s, x, true);
  });
})();

// About: the "i" button opens a modal dialog. Escape, the ×, or a click on the backdrop close it; the page behind
// doesn't scroll while it's open, and focus goes back to the button.
(() => {
  const button = document.getElementById('info'), dialog = document.getElementById('about');
  if (!button || !dialog || !dialog.showModal) return;
  const track = window.AdventTrack || (() => {});
  button.addEventListener('click', () => {
    document.documentElement.classList.add('modal');
    dialog.showModal();
    track('info_open');
  });
  // the behind-the-scenes pages (All scenes, Parts) keep ?preview=1 and ?today=, as the days do; only the links that
  // leave the site are outbound clicks
  for (const a of dialog.querySelectorAll('a[data-keep]')) a.href = a.getAttribute('href') + Advent.search;
  for (const a of dialog.querySelectorAll('a[href]:not([data-keep])')) a.addEventListener('click', () => track('outbound_click', { link_url: a.href }));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  // the panel fills the dialog box, so a click whose target is the dialog itself landed on the backdrop
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('modal');
    button.focus({ preventScroll: true });
  });
})();
