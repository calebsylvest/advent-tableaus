'use strict';
// Scene runtime: turns window.TABLEAU (a scene description, see SCENES.md) into a small playable place.
// It bakes the ground and props once, then runs the player, the hooks, the lights, the labels, the story box, replay,
// a share button and, for a scene that has it, sound (sound.js).
// Load order on a day page (day-N/index.html, written by scripts/day-pages.mjs): days.js, advent.js, the scene's
// scene.js (from scenes/<id>/), engine.js, props.js, sound.js, track.js, tableau.js.
// Adapted from life-tableaus: adds a page colour and stars, scene lights (night, lamps, a glow), a robed
// player, the advent caption and date lock, sky taps, and t.light / t.pose / t.face for hooks. Later: floors made of
// rooms (ground.rooms), daylight through windows (light.sun), walking round walls, poses and a carried lamp.
(() => {
  // which day this is: a day page (day-N/, one folder down) says so with <body data-day="N">; a page without it
  // (a scene under test in its own folder, two down) is looked up by its folder's name
  const AD = window.Advent, DAY_N = Number(document.body.dataset.day) || 0;
  const ENTRY = AD ? (DAY_N ? AD.byDay(DAY_N) : AD.byScene(location.pathname.split('/').filter(Boolean).pop())) : null;
  const SCENE_ID = ENTRY && ENTRY.scene || location.pathname.split('/').filter(Boolean).pop();
  const HOME = DAY_N ? '../' : '../../'; // the calendar, relative, so it works on GitHub Pages and through the portfolio
  // a door that hasn't opened yet sends you back to the calendar
  if (ENTRY && !AD.isOpen(ENTRY.day)) { location.replace(HOME + AD.search); return; }
  const SC = window.TABLEAU, LIB = window.TableauProps, col = LIB.col;
  const PAGE = SC.page || {}, BG = col(PAGE.bg, '#ffffff');
  for (const [k, v] of [['--paper', PAGE.bg], ['--ink', PAGE.ink], ['--muted', PAGE.muted]]) if (v) document.documentElement.style.setProperty(k, v);
  const PLAYER_R = .32, WALK_SPEED = 3.2, HOP_TIME = .45;
  const COARSE = matchMedia('(pointer: coarse)').matches;
  const owner = new Uint8Array(W * H), prevZ = new Float32Array(W * H), frameZ = new Float32Array(W * H);
  const KIND_STONE = 1, KIND_SOIL = 2, KIND_FLAT = 4;
  // sound (sound.js, loaded by every day's page): footsteps, a blip as a page of the story comes in, a click when
  // you turn one, a tick when a name tag shows; the scene adds its own moments with t.sound and t.loop. `sound`
  // in the scene picks the floor and the ambience; without it the floor follows the ground (Caleb, 30 Nov 2026:
  // "add sound to other scenes")
  const SOUND = window.TableauSound || null, SFX = SC.sound || {};
  // analytics (track.js; SCENES.md, "Analytics events"): sent only when the page has a GA4 tag, and the
  // start, first move, moment and end at most once a page view, whatever replay does
  const TRACK = window.AdventTrack || null, DAY = ENTRY ? { day: ENTRY.day } : { scene: SCENE_ID };
  const track = (name, params) => { if (TRACK) TRACK(name, { ...DAY, ...params }); };
  const trackOnce = name => { if (TRACK) TRACK.once(name, { ...DAY }); };
  const FLOOR = SFX.floor || { grass: 'grass', soil: 'earth', flat: 'earth' }[(SC.ground || {}).base] || 'stone';
  let soundAt = {};
  const sfx = (name, gap, opts) => { // at most one `name` every `gap` seconds
    if (!SOUND || clock - (soundAt[name] ?? -1e9) < gap) return;
    soundAt[name] = clock;
    SOUND.play(name, opts);
  };

  /* ---------- ground ---------- */
  const GD = SC.ground || {}, HALF = GD.half || 9.7;
  const patches = (GD.patches || []).map(p => ({ ...p, ...LIB.rect(p.from[0], p.from[1], p.to[0], p.to[1]) }));
  // a rounded square that dissolves into white at its edge; or, with ground.rooms, the outline of those rectangles,
  // measured so its edge dissolves and stops the player exactly as the square's does (1 is the edge, 0.9 the last step)
  const ROOMS = GD.rooms ? GD.rooms.map(r => LIB.rect(r[0], r[1], r[2], r[3])) : null;
  const edgeOf = ROOMS ? roomEdge(ROOMS) : (x, y) => Math.pow(Math.pow(Math.abs(x) / HALF, 8) + Math.pow(Math.abs(y) / HALF, 8), .125);
  // how far a point is from the outline of the rooms taken together (rooms that touch make one floor, with no seam
  // between them): a distance field on a grid of tenth tiles, worked out once, read back smoothly
  function roomEdge(rooms) {
    const G = .1, M = 2, x0 = Math.min(...rooms.map(r => r.x0)) - M, y0 = Math.min(...rooms.map(r => r.y0)) - M;
    const nx = Math.ceil((Math.max(...rooms.map(r => r.x1)) + M - x0) / G) + 1, ny = Math.ceil((Math.max(...rooms.map(r => r.y1)) + M - y0) / G) + 1;
    const ins = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * G, y = y0 + j * G;
      ins[j * nx + i] = rooms.some(r => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) ? 1 : 0;
    }
    // two chamfer passes: for each cell, the distance to the nearest cell on the other side of the outline
    const dist = new Float32Array(nx * ny);
    for (let i = 0; i < nx * ny; i++) dist[i] = 1e9;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di, b = j + dj;
        if (a >= 0 && b >= 0 && a < nx && b < ny && ins[b * nx + a] !== ins[k]) dist[k] = .5;
      }
    }
    const relax = (i, j, di, dj, w) => {
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= nx || b >= ny) return;
      const k = j * nx + i, n = b * nx + a;
      if (dist[n] + w < dist[k]) dist[k] = dist[n] + w;
    };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { relax(i, j, -1, 0, 1); relax(i, j, 0, -1, 1); relax(i, j, -1, -1, 1.414); relax(i, j, 1, -1, 1.414); }
    for (let j = ny - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { relax(i, j, 1, 0, 1); relax(i, j, 0, 1, 1); relax(i, j, 1, 1, 1.414); relax(i, j, -1, 1, 1.414); }
    const sdf = new Float32Array(nx * ny);
    for (let k = 0; k < nx * ny; k++) sdf[k] = (ins[k] ? -1 : 1) * dist[k] * G;
    return (x, y) => {
      const fx = (x - x0) / G, fy = (y - y0) / G;
      if (fx < 0 || fy < 0 || fx >= nx - 1 || fy >= ny - 1) return 2;
      const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * nx + i;
      const d = lerp(lerp(sdf[k], sdf[k + 1], u), lerp(sdf[k + nx], sdf[k + nx + 1], u), v);
      return 1 + d / 7.4;
    };
  }
  function groundColor(x, y, ix, iy, i) {
    const rough = edgeOf(x, y) + (noise(x * 1.3, y * 1.3) - .5) * .08;
    if (rough > 1.04) return 0;
    if (rough > .95 && hash(ix, iy) < (rough - .95) / .09) return 0;
    let kind = GD.base || 'grass', color = GD.color;
    for (const p of patches) if (x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1) { kind = p.kind || 'flat'; color = p.color; }
    const dither = bayerAt(ix, iy) - .5;
    if (kind === 'grass') {
      kinds[i] = KIND_GRASS;
      // mowing stripes run along x; adjacent stripes are one tone apart so the dither stays soft
      const stripe = GD.stripes === false ? 0 : Math.floor((x + 40) / 1.7) % 2 ? .22 : 0;
      const t = noise(x * .9, y * .9) * .9 + (hash(ix, iy) - .5) * .5 + stripe;
      return rgb(...GRASS[clamp(Math.floor(t * 3.2 + .4), 0, 3)]);
    }
    if (kind === 'stone') {
      kinds[i] = KIND_STONE;
      const base = col(color, '#cabca8');
      const gx = Math.abs(x / 1.1 - Math.round(x / 1.1)), gy = Math.abs(y / 1.03 - Math.round(y / 1.03));
      if (gx < .03 || gy < .03) return rgb(base[0] * .78, base[1] * .78, base[2] * .8);
      const slab = hash(Math.floor(x / 1.1), Math.floor(y / 1.03));
      const tone = [.95, 1, 1.03][clamp(Math.floor(slab * 3 + (noise(x * 2, y * 2) - .5) * .8 + dither * .5), 0, 2)];
      return rgb(base[0] * tone, base[1] * tone, base[2] * tone);
    }
    if (kind === 'deck') {
      kinds[i] = KIND_FLAT;
      const base = col(color, '#a87c56'), plank = Math.floor(y / .5);
      if (Math.abs(y / .5 - Math.round(y / .5)) < .07) return rgb(base[0] * .6, base[1] * .58, base[2] * .62);
      return rampOf(base)[clamp(Math.floor(2.5 + (hash(plank, 3) - .5) * .9 + (noise(x * 3, plank) - .5) * .6 + dither * .6), 1, 4)];
    }
    if (kind === 'soil') {
      kinds[i] = KIND_SOIL;
      return rampOf(col(color, '#745842'))[clamp(Math.floor(1.6 + noise(x * 3, y * 3) * 1.8 + dither * .9), 1, 4)];
    }
    kinds[i] = KIND_FLAT;
    return rampOf(col(color, '#bcb4a4'))[clamp(Math.floor(2.4 + (noise(x * 2, y * 2) - .5) * .8 + dither * .9), 1, 4)];
  }

  /* ---------- props and hooks ---------- */
  let auto = 0;
  const props = (SC.props || []).map(e => {
    const make = LIB.types[e.type];
    if (!make) throw new Error('Unknown prop type "' + e.type + '". See SCENES.md for the list.');
    const p = make(e);
    p.e = e;
    p.id = e.id || e.type + '-' + ++auto;
    if (e.solid != null) p.solid = e.solid;
    return p;
  });
  if (props.length > 254) throw new Error('A scene can hold at most 254 props');
  const byId = new Map(props.map(p => [p.id, p]));
  // Shared conventions (SCENES.md, "How every scene behaves"): a prop hook fires when you walk into its reach
  // (space, click and tap still work); a hook with `done` stops being usable once done(t) is true; the hook
  // marked `guide: true` has the yellow arrow over it from load until it is done.
  const uses = new Map(), zones = [];
  let guide = null;
  for (const p of props) if (p.ride) uses.set(p, { reach: .9, prompt: p.prompt || 'get on', use: api => api.ride(p.id), walkIn: false });
  for (const h of SC.hooks || []) {
    if (h.prop) {
      const p = byId.get(h.prop);
      if (!p) throw new Error('Hook names a prop that is not in the scene: ' + h.prop);
      const was = uses.get(p) || {};
      const u = { reach: h.reach ?? was.reach ?? 1, prompt: h.prompt ?? was.prompt ?? 'look', use: h.use || was.use || (() => {}),
        done: h.done || was.done || null, walkIn: h.walkIn ?? was.walkIn ?? true, arrow: h.arrow ?? was.arrow ?? true, inside: false };
      uses.set(p, u);
      if (h.guide) guide = { prop: p, hook: u };
    } else if (h.zone) {
      const z = { ...h, inside: false };
      zones.push(z);
      if (h.guide) guide = { at: h.guideAt || [h.zone.length === 3 ? h.zone[0] : (h.zone[0] + h.zone[2]) / 2, h.zone.length === 3 ? h.zone[1] : (h.zone[1] + h.zone[3]) / 2, 0], hook: z };
    }
  }
  const isDone = u => !!(u && u.done && u.done(api));

  /* ---------- bake ---------- */
  function markOwner(id) {
    for (let i = 0; i < zb.length; i++) if (zb[i] !== prevZ[i]) owner[i] = id;
  }
  // stars: only in the sky above the place, never below it
  const stars = [];
  function bakeStars() {
    const n = SC.stars || 0;
    if (!n) return;
    const corners = ROOMS ? ROOMS.flatMap(r => [[r.x1, r.y0], [r.x0, r.y1]]) : [[HALF, -HALF], [-HALF, HALF]];
    const horizon = Math.min(...corners.map(([x, y]) => project(x, y, 0).sy));
    for (let ix = 0; ix < W; ix++) {
      let top = horizon;
      for (let iy = 0; iy < top; iy++) if (zb[iy * W + ix] > -1e8) { top = iy - 3; break; }
      for (let iy = 0; iy < top; iy++) {
        const h = hash(ix * 1.7, iy * 2.3);
        if (h > n / 1000) continue;
        const i = iy * W + ix, bright = h < n / 6000;
        pix[i] = bright ? rgb(250, 244, 222) : rgb(lerp(BG[0], 220, .55), lerp(BG[1], 226, .55), lerp(BG[2], 240, .55));
        stars.push(i);
      }
    }
  }
  function bake() {
    zb.fill(-1e9);
    pix.fill(rgb(...BG));
    for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
      const g = unproject(ix + .5, iy + .5), i = iy * W + ix, c = groundColor(g.x, g.y, ix, iy, i);
      if (!c) continue;
      pix[i] = c;
      ground[i] = 1;
      zb[i] = (g.x + g.y) / R2 * COS;
    }
    growGrass();
    groundZ.set(zb);
    props.forEach((p, n) => { prevZ.set(zb); p.bake(); markOwner(n + 1); });
    // a window pane stays lit only where nothing baked later covers it
    for (let i = 0; i < zb.length; i++) if (glowMask[i]) { if (zb[i] === glowZ[i]) glows.push(i); else glowMask[i] = 0; }
    bakeOcclusion();
    staticShadow.set(shadowMask);
    applyShadows(groundZ);
    for (const p of props) if (p.afterBake) p.afterBake();
    bakeStars();
    bakedPix.set(pix);
    bakedZ.set(zb);
    // parts redrawn every frame (flames, smoke) are clickable too: paint them once to see where they land
    props.forEach((p, n) => { if (p.paint) { prevZ.set(zb); p.paint(0); markOwner(n + 1); } });
    pix.set(bakedPix);
    zb.set(bakedZ);
  }

  /* ---------- player ---------- */
  const PS = SC.player || {}, START = PS.at || [0, 0], START_YAW = (PS.facing == null ? 45 : PS.facing) * Math.PI / 180;
  const KID_SCALE = PS.scale || .85, KID = {};
  const KID_DEFAULT = { shirt: '#d63e4a', stripe: '#f6eedc', legs: '#3a4880', skin: '#e6b48c', hair: '#78502a' };
  const ROBE = PS.style === 'robe', ROBE_DEFAULT = { robe: '#8a7356', belt: '#5b4a3a', mantle: '#b9a57e', skin: '#c08d68', feet: '#5a4636', staff: '#6b5137' };
  if (ROBE) for (const k in ROBE_DEFAULT) KID[k] = col((PS.colors || {})[k], ROBE_DEFAULT[k]);
  else for (const k in KID_DEFAULT) KID[k] = col((PS.colors || {})[k], KID_DEFAULT[k]);
  const me = {};
  let clock = 0, keyHold = false, hasMoved = false, startHintGone = null;
  const keys = new Set();
  // the story box: `item` is the line showing, `queue` the lines waiting their turn, and `keep` the last line said
  // with Infinity, which comes back whenever nothing else is showing; `ended` once that last line has come in
  const story = { queue: [], item: null, keep: '', ended: false };

  /* ---------- lights ---------- */
  // light: { ambient: [r, g, b], lights: [{ id, at: [x, y, z], color: [r, g, b], radius, on, flicker, sky, show }] }
  // Every lit pixel is multiplied by ambient plus each light that reaches it; flames and stars are left alone.
  const LT = SC.light || null, AMBIENT = LT && LT.ambient || [1, 1, 1];
  // sun: { dir: [dx, dy], color: [r, g, b], strength, beam: '#rrggbb', sky: '#rrggbb' }: daylight through the
  // windows (wall openings). Each window gets a light where its patch of sun lands, under the window's `id` (or
  // 'window-1', 'window-2'… in the order they are placed), so t.light can fade it; and a beam drawn from the opening
  // to that patch. `dir` is how far the light travels across the floor, in tiles, for each tile it falls.
  const SUN = LT && LT.sun || null, beams = [], windowLights = [];
  if (SUN) {
    let n = 0;
    for (const p of props) for (const w of p.windows || []) {
      const id = w.id || 'window-' + ++n;
      // the light always travels into the room, whichever wall the window is in
      const dx = w.normal[0] ? Math.abs(SUN.dir[0]) * w.normal[0] : SUN.dir[0], dy = w.normal[1] ? Math.abs(SUN.dir[1]) * w.normal[1] : SUN.dir[1];
      const floor = w.quad.map(([x, y, z]) => [x + dx * z, y + dy * z, 0]);
      const cx = floor.reduce((s, q) => s + q[0], 0) / 4, cy = floor.reduce((s, q) => s + q[1], 0) / 4;
      const size = Math.hypot(floor[2][0] - floor[0][0], floor[2][1] - floor[0][1]);
      windowLights.push({ id, at: [cx, cy, .3], color: SUN.color || [1.1, .98, .78], radius: size * .7 + 1.4, strength: SUN.glow ?? .7, on: w.on ?? 1 });
      beams.push({ id, quad: w.quad, floor });
    }
  }
  const lights = [...(LT && LT.lights || []), ...windowLights].map(l => ({ ...l, from: l.on ?? 1, to: l.on ?? 1, t0: 0, t1: 0 }));
  // several lights can share an id (a window and its patch of sun); t.light fades them together
  const lightById = new Map();
  for (const l of lights) { if (!lightById.has(l.id)) lightById.set(l.id, []); lightById.get(l.id).push(l); }
  const valueOf = l => clock >= l.t1 ? l.to : lerp(l.from, l.to, ease(clamp((clock - l.t0) / (l.t1 - l.t0), 0, 1)));
  const glows = []; // window panes: pixels that give light, found once the props are baked
  // rays: { count, slant, strength, color }: soft shafts of daylight slanting down from the top left, dithered
  const RAYS = LT && LT.rays || null, RAY_COLOR = RAYS ? col(RAYS.color, '#fff3d2') : null;

  // what scene hooks receive
  const api = {
    state: {},
    get time() { return clock; },
    get player() { return { x: me.x, y: me.y, mode: me.mode, pose: me.pose, riding: me.riding ? me.riding.id : null }; },
    // a line in the story box; lines wait their turn, so each is read in full (see "the story box" below).
    // { cut: true } is for the line a beat brings: the line showing before it turns its pages sooner (CUT), so the
    // beat's page, and what it reveals, come without a long wait (Caleb, 7 Dec 2026)
    say(text, seconds = 4, opts) {
      if (seconds === Infinity) story.keep = text;
      const it = story.item;
      if (it && it.text === text) { it.until = Math.max(it.until, clock + seconds); return; }
      if (story.queue.some(q => q.text === text)) return;
      if (opts && opts.cut) { // the lines ahead of it: the one showing and any still waiting
        if (it && !it.keep) it.cut = true;
        for (const q of story.queue) q.cut = true;
      }
      story.queue.push({ text, seconds });
    },
    // fade a light to a value (0 off, 1 as described) over some seconds
    light(id, value, seconds = 1.5) {
      const ls = lightById.get(id);
      if (!ls) throw new Error('No light with id ' + id);
      for (const l of ls) { l.from = valueOf(l); l.to = value; l.t0 = clock; l.t1 = clock + Math.max(.001, seconds); }
    },
    lightValue: id => valueOf(lightById.get(id)[0]),
    // 'kneel', 'beckon' (both arms raised), 'work' (kneeling, hands at work before her) or null; walking again
    // stands the player up
    pose(name) { me.pose = name; },
    // something held up in the right hand: 'lamp' (a lit clay lamp) or null. t.hand is where the hand is.
    carry(what) { me.carry = what; },
    get hand() { return me.hand ? [...me.hand] : [me.x, me.y, 1.3]; },
    // hide the name tags while the scene shows a bubble of its own (Day 3's "...", Day 7's "?"), so they never overlap
    quiet(on) { quiet = !!on; },
    // keep the player still for a moment, even with a key held down
    hold(seconds) { me.stillUntil = clock + seconds; me.target = null; me.targetProp = null; },
    face(x, y) { me.yaw = Math.atan2(y - me.y, x - me.x); },
    prop: id => (byId.get(id) || {}).e || null,
    ride(id) {
      const p = byId.get(id);
      if (!p || !p.ride || me.mode !== 'walk') return;
      hopTo(p.ride.seat, () => { me.mode = 'ride'; me.riding = p; p.ride.start(); });
    },
    walkTo(x, y) { goTo(x, y, null); },
    // a sound for a moment (sound.js: 'whoosh', 'shimmer', ...) and a loop on or off ('fire'); silent in a scene
    // without `sound`, before the first key, click or tap, and while muted
    sound(name, opts) { if (SOUND) SOUND.play(name, opts); },
    loop(name, on = true) { if (SOUND) SOUND.loop(name, on); },
  };

  /* ---------- labels ---------- */
  // A prop, or a light that is seen (`show`), can carry `label`: its name shows in a small tag above it while the
  // mouse is over it, while the player stands near it, or for a moment after a tap. "Near" is `labelReach`, else
  // the reach of the prop's hook, else 1.2 tiles. A light's label shows only while the light is lit. Labels never
  // draw the guide arrow and never fire a hook; the hooks work exactly as without them.
  const LABEL_REACH = 1.2, TAP_LABEL = 2.5;
  const labels = [];
  for (const p of props) if (p.e.label) {
    const u = uses.get(p);
    labels.push({ text: p.e.label, prop: p, reach: p.e.labelReach ?? (u ? u.reach : LABEL_REACH),
      dist: () => LIB.distance(p.foot, me.x, me.y), seen: () => !p.e.taken }); // a lamp taken from its niche isn't there
  }
  for (const l of lights) if (l.label && l.show) {
    labels.push({ text: l.label, light: l, reach: l.labelReach ?? LABEL_REACH,
      dist: () => Math.hypot(l.at[0] - me.x, l.at[1] - me.y), seen: () => valueOf(l) > .5 });
  }
  const labelOfProp = new Map(labels.filter(b => b.prop).map(b => [b.prop, b]));
  let pointerAt = null, tapLabel = null, tapUntil = 0, shownLabel = null, quiet = false;
  // the label under a point on the canvas: a lit light first (it is drawn over everything), then a prop
  function labelAt(sx, sy) {
    for (const b of labels) {
      if (!b.light || !b.seen()) continue;
      const l = b.light, c = project(l.at[0], l.at[1], l.at[2] || 0);
      const dx = (sx - c.sx) / ((l.show.w || 1) * S * .6), dy = (sy - c.sy) / ((l.show.h || 2) * S * .6);
      if (dx * dx + dy * dy < 1) return b;
    }
    const p = pickAt(sx, sy), b = p ? labelOfProp.get(p) : null;
    return b && b.seen() ? b : null;
  }
  function currentLabel() {
    if (quiet) return null; // a scene's own bubble is showing (t.quiet): no tag to crowd it
    const hover = pointerAt && labelAt(pointerAt[0], pointerAt[1]);
    if (hover) return hover;
    if (tapLabel && clock < tapUntil && tapLabel.seen()) return tapLabel;
    // names of things you stand near show only once you have started walking, so none shows on load (Caleb, 30 Nov
    // 2026: Day 4 starts beside the chest and showed "Chest" at once); hover and tap still name things from the start
    if (me.mode !== 'walk' || !hasMoved) return null;
    // and none once the moment has played (the last line has come in), so no tag sits over the ending's picture
    // (Caleb, 7 Dec 2026); hover and tap still name things
    if (story.ended) return null;
    let best = null, bestD = Infinity;
    for (const b of labels) {
      if (!b.seen()) continue;
      const d = b.dist();
      if (d <= b.reach && d < bestD) { best = b; bestD = d; }
    }
    return best;
  }

  function free(x, y) {
    if (edgeOf(x, y) > .9) return false;
    // a prop with `feet` (a wall with a doorway) is solid only where those are
    for (const p of props) if (p.solid) for (const f of p.feet || [p.foot]) if (LIB.distance(f, x, y) < PLAYER_R) return false;
    return true;
  }
  const inReach = p => LIB.distance(p.foot, me.x, me.y) <= uses.get(p).reach;
  function nearestUsable() {
    if (me.mode !== 'walk') return null;
    let best = null, bestD = Infinity;
    for (const [p, u] of uses) {
      if (isDone(u)) continue;
      const d = LIB.distance(p.foot, me.x, me.y);
      if (d <= u.reach && d < bestD) { best = p; bestD = d; }
    }
    return best;
  }
  function useProp(p) {
    me.target = null;
    me.targetProp = null;
    const u = uses.get(p);
    if (isDone(u)) return;
    if (inReach(p)) u.inside = true; // so walking in doesn't fire it a second time
    if (guide && u === guide.hook) trackOnce('scene_moment');
    u.use(api);
  }
  function goTo(x, y, prop) {
    me.target = [x, y];
    me.targetProp = prop;
    me.path = route(me.x, me.y, x, y);
    if (me.path) me.target = me.path[me.path.length - 1];
    hasMoved = true;
  }
  // A walk in a straight line goes straight. When a wall is in the way (a house of several rooms), find a way round
  // on a grid of quarter tiles, through the doorways, and keep only the turns.
  const lineFree = (ax, ay, bx, by) => {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / .1);
    for (let k = 1; k <= n; k++) if (!free(lerp(ax, bx, k / n), lerp(ay, by, k / n))) return false;
    return true;
  };
  function route(ax, ay, bx, by) {
    if (lineFree(ax, ay, bx, by)) return null;
    const G = .25, ext = ROOMS ? ROOMS.reduce((m, r) => [Math.min(m[0], r.x0), Math.min(m[1], r.y0), Math.max(m[2], r.x1), Math.max(m[3], r.y1)], [Infinity, Infinity, -Infinity, -Infinity]) : [-HALF, -HALF, HALF, HALF];
    const nx = Math.ceil((ext[2] - ext[0]) / G) + 1, ny = Math.ceil((ext[3] - ext[1]) / G) + 1;
    const cell = (x, y) => [clamp(Math.round((x - ext[0]) / G), 0, nx - 1), clamp(Math.round((y - ext[1]) / G), 0, ny - 1)];
    const pos = (i, j) => [ext[0] + i * G, ext[1] + j * G];
    const ok = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) ok[j * nx + i] = free(...pos(i, j)) ? 1 : 0;
    const [si, sj] = cell(ax, ay);
    let [ti, tj] = cell(bx, by);
    if (!ok[tj * nx + ti]) { // aiming at something solid: go to the nearest open cell to it instead
      const [oi, oj] = [ti, tj];
      let best = Infinity;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (ok[j * nx + i]) {
        const d = Math.hypot(i - oi, j - oj);
        if (d < best) { best = d; ti = i; tj = j; }
      }
      [bx, by] = pos(ti, tj);
    }
    const cost = new Float32Array(nx * ny).fill(Infinity), from = new Int32Array(nx * ny).fill(-1), done = new Uint8Array(nx * ny);
    const start = sj * nx + si, goal = tj * nx + ti, open = [start];
    cost[start] = 0;
    while (open.length) {
      let k = 0;
      for (let n = 1; n < open.length; n++) if (cost[open[n]] + Math.hypot(open[n] % nx - ti, (open[n] / nx | 0) - tj) < cost[open[k]] + Math.hypot(open[k] % nx - ti, (open[k] / nx | 0) - tj)) k = n;
      const c = open.splice(k, 1)[0];
      if (c === goal) break;
      if (done[c]) continue;
      done[c] = 1;
      const ci = c % nx, cj = c / nx | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const i = ci + di, j = cj + dj;
        if ((!di && !dj) || i < 0 || j < 0 || i >= nx || j >= ny) continue;
        const n = j * nx + i;
        if (!ok[n] || (di && dj && (!ok[cj * nx + i] || !ok[j * nx + ci]))) continue; // no cutting corners
        const g = cost[c] + (di && dj ? 1.414 : 1);
        if (g < cost[n]) { cost[n] = g; from[n] = c; open.push(n); }
      }
    }
    if (from[goal] < 0 && goal !== start) return null; // no way there: walk as far as the straight line goes
    const cells = [];
    for (let c = goal; c !== start && c >= 0; c = from[c]) cells.unshift(pos(c % nx, c / nx | 0));
    // keep only the corners: skip every point the one before can see past
    const path = [];
    let at = [ax, ay];
    for (let k = 0; k < cells.length; k++) {
      const next = k + 1 < cells.length ? cells[k + 1] : [bx, by];
      if (!lineFree(at[0], at[1], next[0], next[1])) { path.push(cells[k]); at = cells[k]; }
    }
    path.push([bx, by]); // the end: where it was aimed, or the nearest open place to it
    return path;
  }
  function hopTo(to, then) {
    me.mode = 'hop';
    me.target = null;
    me.hop = { from: [me.x, me.y, me.z], to, t: 0, then };
    if (Math.hypot(to[0] - me.x, to[1] - me.y) > .01) me.yaw = Math.atan2(to[1] - me.y, to[0] - me.x);
  }
  function leaveRide() {
    const p = me.riding, [sx, sy] = p.ride.seat, out = (p.foot.r || 1) + .6;
    let [dx, dy] = me.leave.dir;
    // step off in the asked direction, or the nearest direction that has room
    let spot = null;
    for (let turn = 0; turn < 12 && !spot; turn++) {
      const a = Math.atan2(dy, dx) + (turn % 2 ? 1 : -1) * Math.ceil(turn / 2) * .5;
      const x = sx + Math.cos(a) * out, y = sy + Math.sin(a) * out;
      if (free(x, y)) spot = [x, y, 0];
    }
    const then = me.leave.then;
    me.leave = null;
    if (!spot) return;
    p.ride.stop();
    me.riding = null;
    hopTo(spot, () => { me.mode = 'walk'; if (then) goTo(then[0], then[1], null); });
  }
  function reset() {
    if (me.riding) me.riding.ride.stop();
    Object.assign(me, {
      x: START[0], y: START[1], z: 0, yaw: START_YAW, walk: 0, moving: false, mode: 'walk',
      target: null, targetProp: null, hop: null, riding: null, leave: null, hold: false, pose: null, stillUntil: 0,
      carry: null, hand: null, path: null,
    });
    keyHold = false;
    hasMoved = false;
    story.queue.length = 0;
    story.item = null;
    story.keep = '';
    story.ended = false;
    tapLabel = null;
    quiet = false;
    startHintGone = null;
    for (const l of lights) { l.from = l.to = l.on ?? 1; l.t1 = 0; }
    for (const k in api.state) delete api.state[k];
    for (const z of zones) z.inside = false;
    for (const u of uses.values()) u.inside = false;
    // the scene's loops stop; its ambience (a loop, kept barely there) carries on from the first key, click or tap
    if (SOUND) { SOUND.stopAll(); if (SFX.ambience) SOUND.loop(SFX.ambience); }
    soundAt = {};
    if (SC.start) SC.start(api);
  }

  /* ---------- update ---------- */
  // screen directions on the ground: up the screen is -x-y, right is +x-y
  function keyDir() {
    let sx = 0, sy = 0;
    if (keys.has('up')) sy--;
    if (keys.has('down')) sy++;
    if (keys.has('left')) sx--;
    if (keys.has('right')) sx++;
    if (!sx && !sy) return null;
    const x = sx + sy, y = sy - sx, d = Math.hypot(x, y);
    return [x / d, y / d];
  }
  function walkStep(dt, dir) {
    let dx = 0, dy = 0, speed = WALK_SPEED;
    if (clock < me.stillUntil) { me.moving = false; return; }
    if (dir) {
      [dx, dy] = dir;
      me.target = null;
      me.targetProp = null;
      me.path = null;
      hasMoved = true;
    } else if (me.target) {
      if (me.targetProp && inReach(me.targetProp)) return useProp(me.targetProp);
      const turn = me.path && me.path.length ? me.path[0] : null, goal = turn || me.target;
      const tx = goal[0] - me.x, ty = goal[1] - me.y, d = Math.hypot(tx, ty);
      if (d < .05) { if (turn) me.path.shift(); else { me.target = null; me.targetProp = null; } }
      else { dx = tx / d; dy = ty / d; speed = Math.min(speed, d / dt); }
    }
    me.moving = false;
    if (!dx && !dy) return;
    const step = speed * dt, nx = me.x + dx * step, ny = me.y + dy * step;
    if (free(nx, ny)) { me.x = nx; me.y = ny; }
    else if (Math.abs(dx) > .2 && free(nx, me.y)) me.x = nx; // slide along whatever is in the way
    else if (Math.abs(dy) > .2 && free(me.x, ny)) me.y = ny;
    else { me.target = null; me.targetProp = null; me.path = null; return; }
    me.moving = true;
    me.pose = null;
    me.yaw = Math.atan2(dy, dx);
    const stride = Math.floor(me.walk / (2 * Math.PI));
    me.walk += dt * 10;
    // a soft footstep every other step (a stride is two), on the scene's floor
    if (Math.floor(me.walk / (2 * Math.PI)) !== stride) sfx('step', .2, { floor: FLOOR });
  }
  function update(dt) {
    clock += dt;
    const dir = keyDir();
    if (me.mode === 'hop') {
      const h = me.hop;
      h.t = Math.min(1, h.t + dt / HOP_TIME);
      me.x = lerp(h.from[0], h.to[0], h.t);
      me.y = lerp(h.from[1], h.to[1], h.t);
      me.z = lerp(h.from[2], h.to[2], h.t) + Math.sin(Math.PI * h.t) * .9;
      if (h.t >= 1) { me.hop = null; me.mode = 'walk'; h.then(); }
    } else if (me.mode === 'ride') {
      const ride = me.riding.ride;
      if (dir) me.leave = { dir, then: null };
      ride.update(dt, !me.leave && (me.hold || keyHold));
      me.z = ride.pose(me.hold || keyHold).z;
      if (me.leave && ride.canLeave()) leaveRide();
    } else walkStep(dt, dir);
    for (const z of zones) {
      const a = z.zone;
      const inside = a.length === 3 ? Math.hypot(me.x - a[0], me.y - a[1]) <= a[2]
        : me.x >= Math.min(a[0], a[2]) && me.x <= Math.max(a[0], a[2]) && me.y >= Math.min(a[1], a[3]) && me.y <= Math.max(a[1], a[3]);
      if (inside === z.inside) continue;
      z.inside = inside;
      const fn = inside ? z.enter : z.leave;
      if (inside && guide && z === guide.hook && !isDone(z)) trackOnce('scene_moment');
      if (fn && (!inside || !isDone(z))) fn(api);
    }
    // walking into a prop hook's reach uses it: no key or click needed
    if (me.mode === 'walk') for (const [p, u] of uses) {
      if (!u.walkIn) continue;
      const inside = inReach(p);
      if (inside === u.inside) continue;
      u.inside = inside;
      if (inside && !isDone(u)) useProp(p);
    }
    if (hasMoved && startHintGone == null) startHintGone = clock;
    if (hasMoved) trackOnce('scene_first_move');
    if (SC.update) SC.update(api, dt);
    storyStep();
    renderStory();
  }

  /* ---------- drawing ---------- */
  function surfaceAt(x, y) {
    let s = 0;
    for (const p of props) if (p.surface) { const v = p.surface(x, y); if (v != null && v > s) s = v; }
    return s;
  }
  // a shadow lands on whatever surface is under it: the lawn, the pad, the dipping mat
  function stamp(x, y, z, r, strength) {
    let sz = Math.min(z, surfaceAt(x, y));
    for (let k = 0; k < 2; k++) {
      const h = Math.max(0, z - sz), s = surfaceAt(x + SHADOW_X * h, y + SHADOW_Y * h);
      sz = s <= z + .01 ? s : 0;
    }
    const h = Math.max(0, z - sz), p = project(x + SHADOW_X * h, y + SHADOW_Y * h, sz);
    const rx = r * S * 1.05, ry = rx * SIN + 1;
    const y0 = Math.max(0, Math.floor(p.sy - ry)), y1 = Math.min(H - 1, Math.ceil(p.sy + ry));
    const x0 = Math.max(0, Math.floor(p.sx - rx)), x1 = Math.min(W - 1, Math.ceil(p.sx + rx));
    for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
      const dx = (ix + .5 - p.sx) / rx, dy = (iy + .5 - p.sy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      const i = iy * W + ix;
      if (shadowMask[i] < strength) shadowMask[i] = strength;
    }
  }
  function flushPlayerShadows() {
    for (let i = 0; i < pendingShadows.length; i += 4) {
      const a = pendingShadows[i], r = pendingShadows[i + 1], b = pendingShadows[i + 2];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .25));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        stamp(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), r * .9, 1);
      }
    }
    if (me.z - surfaceAt(me.x, me.y) < .25) stamp(me.x + .1, me.y, me.z, .3, 2); // contact under the feet
  }
  const LAMP_CLAY = col('#a8724c');
  function drawPlayer() {
    let pose, yaw = me.yaw;
    if (ROBE) {
      const s = me.moving ? Math.sin(me.walk) : 0, kneel = me.pose === 'kneel' || me.pose === 'work' ? 1 : 0;
      pose = {
        z: me.z + (me.moving ? Math.abs(Math.cos(me.walk)) * .03 : 0), scale: PS.scale || 1, kneel, stance: s * .12,
        staff: !!PS.staff && !kneel, armR: PS.staff && !kneel ? .45 : kneel ? .5 : .1 - s * .25, bendR: PS.staff && !kneel ? .9 : kneel ? 1.1 : .15,
        armL: kneel ? .5 : .1 + s * .25, bendL: kneel ? 1.1 : .15, inward: kneel ? 1 : 0,
      };
      if (me.pose === 'beckon') Object.assign(pose, { staff: false, armR: 2.5, bendR: .35, armL: 2.5, bendL: .35, inward: -.6 });
      if (me.pose === 'work') {
        // both hands on the work before her, pushing and drawing back in turn, in steps
        const w = STILL ? 0 : Math.sin(Math.floor(clock * 8) / 8 * 5);
        Object.assign(pose, { armR: 1.15 + w * .3, bendR: .55, armL: 1.15 - w * .3, bendL: .55, inward: .8 });
      }
      if (me.carry && !kneel) Object.assign(pose, { staff: false, armR: 1.55, bendR: .45 });
      const hand = LIB.robed(me.x, me.y, Math.round(yaw / (Math.PI / 8)) * (Math.PI / 8), pose, KID, dynamicAdd);
      me.hand = hand;
      if (me.carry === 'lamp') {
        sphere(hand[0], hand[1], hand[2] + .08, .11, LAMP_CLAY, 'solid');
        const j = hash(Math.floor(clock * 6), 3);
        glowDot(hand[0], hand[1], hand[2] + .24 + j * .03, .07, [255, 196, 104]);
        glowDot(hand[0], hand[1], hand[2] + .31 + j * .04, .04, [255, 236, 186]);
      }
      return;
    }
    if (me.mode === 'ride') {
      const r = me.riding.ride.pose(me.hold || keyHold);
      pose = { z: r.z, crouch: r.crouch, stance: .04, armR: r.armR, armL: r.armL };
      yaw += r.spin;
    } else if (me.mode === 'hop') {
      pose = { z: me.z, crouch: .25, stance: .04, armR: 2.4, armL: 2.4 };
    } else if (me.moving) {
      const s = Math.sin(me.walk);
      pose = { z: me.z + Math.abs(Math.cos(me.walk)) * .04, stance: s * .26, armR: -s * .55, armL: s * .55 };
    } else pose = { z: me.z, stance: .04, armR: .1, armL: .08 };
    pose.scale = KID_SCALE;
    // facing snaps to 16 directions so the figure turns in clean pixel steps
    figure(me.x, me.y, Math.round(yaw / (Math.PI / 8)) * (Math.PI / 8), pose, KID, dynamicAdd);
  }
  function drawTarget() {
    if (!me.target || me.mode !== 'walk') return;
    const p = project(me.target[0], me.target[1], 0), x = Math.round(p.sx), y = Math.round(p.sy);
    const ink = [[x - 2, y], [x + 2, y], [x, y - 1], [x, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]];
    drawDots(ink, INK);
    drawDots([[x, y], [x - 1, y], [x + 1, y]], SIGNAL);
  }
  function grade() {
    if (!LT) return;
    const on = [];
    for (const l of lights) {
      let v = valueOf(l);
      if (v <= .002) continue;
      v *= l.strength ?? 1; // how strongly it lights what it reaches; radius is how far
      if (l.flicker) v *= 1 - l.flicker * hash(Math.floor(clock * 7), l.at[0] * 13 + l.at[1]);
      const p = project(l.at[0], l.at[1], l.at[2] || 0), rx = l.radius * S;
      on.push({ sx: p.sx, sy: p.sy, rx, ry: rx * (l.squash || .62), v, c: l.color, sky: !!l.sky });
    }
    const skyLit = on.some(a => a.sky);
    for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
      const i = iy * W + ix;
      if (emissive[i]) continue;
      const bg = zb[i] < -1e8;
      if (bg && !skyLit) continue;
      let r = bg ? 0 : AMBIENT[0], g = bg ? 0 : AMBIENT[1], b = bg ? 0 : AMBIENT[2];
      const dith = bayerAt(ix, iy);
      for (const a of on) {
        if (bg && !a.sky) continue;
        const dx = (ix + .5 - a.sx) / a.rx, dy = (iy + .5 - a.sy) / a.ry, d2 = dx * dx + dy * dy;
        if (d2 >= 1) continue;
        const f = 1 - Math.sqrt(d2), q = Math.floor(f * f * 5 + dith) / 5 * a.v; // stepped, dithered falloff
        r += a.c[0] * q; g += a.c[1] * q; b += a.c[2] * q;
      }
      const c = pix[i];
      if (bg) pix[i] = rgb((c & 255) + r * 70, (c >> 8 & 255) + g * 70, (c >> 16 & 255) + b * 70);
      else pix[i] = rgb((c & 255) * r, (c >> 8 & 255) * g, (c >> 16 & 255) * b);
    }
    // a light with `show` is also seen: a soft column of dithered light, not a figure
    for (const l of lights) {
      if (!l.show) continue;
      const v = valueOf(l);
      if (v <= .02) continue;
      const p = project(l.at[0], l.at[1], l.at[2] || 0), rx = (l.show.w || 1) * S, ry = (l.show.h || 2) * S;
      const shimmer = STILL ? 0 : Math.floor(clock * 3);
      // `core`: the bright centre's height in tiles (2 is a grown-up), centred on the light
      const crx = rx * .42, cry = l.show.core ? l.show.core * COS * S / 2 : 0;
      for (let iy = Math.max(0, Math.floor(p.sy - ry)); iy < Math.min(H, p.sy + ry); iy++) {
        for (let ix = Math.max(0, Math.floor(p.sx - rx)); ix < Math.min(W, p.sx + rx); ix++) {
          const dx = (ix + .5 - p.sx) / rx, dy = (iy + .5 - p.sy) / ry, d2 = dx * dx + dy * dy;
          if (d2 >= 1) continue;
          const dens = (1 - Math.sqrt(d2)) * v, i = iy * W + ix, c = pix[i];
          let core = dens > .55;
          if (cry) {
            const cx = (ix + .5 - p.sx) / crx, cy = (iy + .5 - p.sy) / cry, c2 = cx * cx + cy * cy;
            core = c2 < 1 && ((1 - c2) * 4 + .2) * v > bayerAt(ix, iy + shimmer);
          }
          if (!core && dens * 1.6 < bayerAt(ix + shimmer, iy) + .1) continue;
          const k = core ? (cry ? 1 : .85) : .45;
          pix[i] = rgb(lerp(c & 255, 255, k), lerp(c >> 8 & 255, 247, k), lerp(c >> 16 & 255, 224, k));
        }
      }
    }
  }
  // daylight through a window: a faint dithered shaft from the opening down to the floor, and a brighter patch
  // where it lands, the shape of the opening. Both fade with the window's light (t.light(windowId, …)).
  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    for (const p of pts) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of pts.reverse()) { while (hi.length > 1 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  function inside(poly, x, y) {
    let pos = false, neg = false;
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (c > 0) pos = true; else if (c < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }
  function sunBeams() {
    if (!beams.length) return;
    const tint = col(SUN.beam, '#fff0c8'), k = SUN.strength ?? .6;
    for (const b of beams) {
      const v = valueOf(lightById.get(b.id)[0]) * k;
      if (v <= .01) continue;
      const scr = q => { const p = project(...q); return [p.sx, p.sy]; };
      const shaft = hull([...b.quad.map(scr), ...b.floor.map(scr)]), patch = hull(b.floor.map(scr));
      const xs = shaft.map(p => p[0]), ys = shaft.map(p => p[1]);
      const drift = STILL ? 0 : Math.floor(clock * 2);
      for (let iy = Math.max(0, Math.floor(Math.min(...ys))); iy < Math.min(H, Math.ceil(Math.max(...ys))); iy++) {
        for (let ix = Math.max(0, Math.floor(Math.min(...xs))); ix < Math.min(W, Math.ceil(Math.max(...xs))); ix++) {
          const i = iy * W + ix, px = ix + .5, py = iy + .5;
          if (emissive[i] || zb[i] < -1e8 || !inside(shaft, px, py)) continue;
          let m;
          // the patch lands on the floor and anything lying low on it (a mat), not on what stands in the way
          if (ground[i] && zb[i] - groundZ[i] < .2 && inside(patch, px, py)) m = .42 * v;
          else if (bayerAt(ix, iy) < .3 * v) m = .2;
          else if (hash(ix, iy + drift * 17) > 1 - .004 * v) m = .5; // a mote of dust, now and then
          else continue;
          const c = pix[i];
          pix[i] = rgb(lerp(c & 255, tint[0], m), lerp(c >> 8 & 255, tint[1], m), lerp(c >> 16 & 255, tint[2], m));
        }
      }
    }
  }
  // daylight coming down from above: a few slanting shafts that lighten what they cross, strongest at the top
  // and gone by the foot of the picture. Pixel by pixel through the dither, so they read as light, not as paint.
  function rays() {
    if (!RAYS) return;
    const n = RAYS.count || 5, slant = RAYS.slant ?? .5, k = RAYS.strength ?? .5, span = W + H * slant;
    const shafts = [];
    for (let s = 0; s < n; s++) {
      // each shaft breathes slowly, in steps, so the light seems to move without anything sliding
      const breathe = STILL ? 1 : .7 + .3 * Math.floor((Math.sin(clock * .45 + s * 2.1) * .5 + .5) * 4) / 4;
      shafts.push({ c: span * (.12 + .76 * (s + .5) / n) + (hash(s, 7) - .5) * 24, w: 5 + hash(s, 3) * 9, v: k * breathe });
    }
    for (let iy = 0; iy < H; iy++) {
      // in from nothing at the top edge, fullest a quarter of the way down, gone by the foot of the picture
      const fall = Math.min(iy / (H * .25), 1 - (iy - H * .25) / (H * .65));
      if (iy > H * .9) break;
      for (let ix = 0; ix < W; ix++) {
        const i = iy * W + ix;
        if (emissive[i]) continue;
        const t = ix + (H - iy) * slant;
        let d = 0;
        for (const s of shafts) { const f = 1 - Math.abs(t - s.c) / s.w; if (f > 0) d = Math.max(d, Math.min(1, f * 1.6) * s.v); }
        if (d * fall * .6 <= bayerAt(ix, iy)) continue;
        const c = pix[i], m = zb[i] < -1e8 ? .14 : .3; // softer in the open air, plainer where it lands
        pix[i] = rgb(lerp(c & 255, RAY_COLOR[0], m), lerp(c >> 8 & 255, RAY_COLOR[1], m), lerp(c >> 16 & 255, RAY_COLOR[2], m));
      }
    }
  }
  function twinkle() {
    if (STILL) return;
    const t = Math.floor(clock * 1.5);
    for (const i of stars) if (hash(i, t) < .12) pix[i] = rgb(lerp(pix[i] & 255, BG[0], .6), lerp(pix[i] >> 8 & 255, BG[1], .6), lerp(pix[i] >> 16 & 255, BG[2], .6));
  }
  function draw() {
    pix.set(bakedPix);
    zb.set(bakedZ);
    emissive.fill(0);
    for (const p of props) if (p.paint) p.paint(clock);
    frameZ.set(zb);
    pendingShadows.length = 0;
    drawPlayer();
    const windT = STILL ? 0 : Math.floor(clock * WIND_FPS) / WIND_FPS;
    drawLeaves(windT);
    drawTufts(windT);
    flushPlayerShadows();
    applyShadows(frameZ);
    shadeEdges();
    twinkle();
    for (const i of glows) if (zb[i] === glowZ[i]) emissive[i] = 1; // window panes, unless something stands before them
    grade();
    sunBeams();
    rays();
    drawTarget();
    // the guide arrow stands over the scene's one interaction from load until it's done
    const guideOn = guide && !isDone(guide.hook);
    arrows = 0;
    if (guideOn) {
      const p = project(...(guide.prop ? guide.prop.top : guide.at));
      drawArrow(p.sx, p.sy, clock);
      arrows++;
    }
    const near = nearestUsable();
    // a hook with `arrow: false` (a thing that already has a label) gets no arrow when you come near
    if (near && uses.get(near).arrow && !(guideOn && near === guide.prop)) {
      const p = project(...near.top);
      drawArrow(p.sx, p.sy, clock);
      arrows++;
    }
    drawStartHint();
    ctx.putImageData(image, 0, 0);
    placeLabel(guideOn ? guide.prop : null, near);
  }
  let arrows = 0;

  // the label tag sits just above its prop (above the arrow, if the prop has one) or above a light's bright core
  const labelNode = document.createElement('div');
  labelNode.id = 'label';
  labelNode.hidden = true;
  labelNode.setAttribute('aria-hidden', 'true');
  function placeLabel(guided, near) {
    const b = currentLabel();
    if (!b) {
      if (shownLabel) { labelNode.hidden = true; shownLabel = null; }
      return;
    }
    if (b !== shownLabel) { labelNode.textContent = b.text; labelNode.hidden = false; shownLabel = b; sfx('tick', .15); }
    let x, y;
    if (b.prop) {
      const p = project(...b.prop.top);
      x = p.sx; y = p.sy - 2;
      if (b.prop === guided || b.prop === near) y -= 15; // clear of the arrow
    } else {
      const l = b.light, p = project(l.at[0], l.at[1], l.at[2] || 0);
      x = p.sx; y = p.sy - (l.show.core ? l.show.core * COS * S / 2 : (l.show.h || 2) * S * .5) - 4;
    }
    const box = canvas.getBoundingClientRect(), half = labelNode.offsetWidth / 2;
    const left = clamp(box.left + x * box.width / W, half + 6, innerWidth - half - 6);
    const top = Math.max(labelNode.offsetHeight + 4, box.top + y * box.height / H);
    labelNode.style.transform = `translate(${Math.round(left - half)}px, ${Math.round(top - labelNode.offsetHeight)}px)`;
  }

  /* ---------- how to walk: WASD keys (or "tap to walk") under the player until the first move ---------- */
  const GLYPHS = {
    W: ['X...X', 'X...X', 'X.X.X', 'XX.XX', 'X...X'], A: ['.XXX.', 'X...X', 'XXXXX', 'X...X', 'X...X'],
    S: ['.XXXX', 'X....', '.XXX.', '....X', 'XXXX.'], D: ['XXXX.', 'X...X', 'X...X', 'X...X', 'XXXX.'],
    T: ['XXXXX', '..X..', '..X..', '..X..', '..X..'], P: ['XXXX.', 'X...X', 'XXXX.', 'X....', 'X....'],
    O: ['.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'], L: ['X....', 'X....', 'X....', 'X....', 'XXXXX'],
    K: ['X...X', 'X..X.', 'XXX..', 'X..X.', 'X...X'], ' ': ['.....', '.....', '.....', '.....', '.....'],
  };
  const CAP = rgb(238, 232, 218), CAP_EDGE = rgb(160, 152, 146), HINT_FADE = .35;
  // a key cap (or a wider pill) at the top-left (x, y), w by 11 pixels, with a label; `gone` 0..1 dithers it away.
  // Give w odd (glyphs are 5 wide, 1 apart, so a label is odd too): then the label has the same gap on each side.
  function keyCap(x, y, w, label, gone) {
    const put = (px, py, c) => {
      if (px < 0 || py < 0 || px >= W || py >= H || bayerAt(px, py) < gone) return;
      pix[py * W + px] = c;
    };
    for (let j = 0; j < 11; j++) for (let i = 0; i < w; i++) {
      const corner = (i === 0 || i === w - 1) && (j === 0 || j === 10), edge = i === 0 || i === w - 1 || j === 0 || j === 10;
      if (corner) continue;
      put(x + i, y + j, edge ? INK : j >= 8 ? CAP_EDGE : CAP);
    }
    const tw = label.length * 6 - 1, lx = x + Math.floor((w - tw) / 2);
    [...label].forEach((ch, n) => (GLYPHS[ch] || GLYPHS[' ']).forEach((row, j) => [...row].forEach((cell, i) => {
      if (cell === 'X') put(lx + n * 6 + i, y + 2 + j, INK);
    })));
  }
  function drawStartHint() {
    const gone = startHintGone == null ? 0 : (clock - startHintGone) / HINT_FADE;
    if (gone >= 1 || me.mode !== 'walk') return;
    const f = project(me.x, me.y, 0), cx = Math.round(f.sx), top = Math.min(H - 25, Math.round(f.sy) + 5);
    if (COARSE) return keyCap(clamp(cx - 36, 1, W - 74), top, 73, 'TAP TO WALK', gone);
    // caps 11 wide (2 clear pixels each side of the letter), 1 apart, with W and S centred under the player
    keyCap(cx - 5, top, 11, 'W', gone);
    keyCap(cx - 17, top + 13, 11, 'A', gone);
    keyCap(cx - 5, top + 13, 11, 'S', gone);
    keyCap(cx + 7, top + 13, 11, 'D', gone);
  }

  /* ---------- the page: back arrow and replay, the story box under the scene, the day and title ---------- */
  // Laid out as Caleb drew it for Day 1 (29 Nov 2026): a back arrow top left, replay top right (it read "reset"
  // until Caleb renamed it, 30 Nov 2026; a scene with sound has its speaker beside it), the scene raised,
  // the story centred under it in a box two lines high, and "DAY 1 · LUKE 1:8–13" over the title, bottom left.
  const title = ENTRY ? ENTRY.title : SC.caption || SC.title || '';
  document.title = (ENTRY ? 'Day ' + ENTRY.day + ' · ' + ENTRY.title : title) + ' · Advent Tableau'; // the same as the title scripts/day-pages.mjs writes
  canvas.setAttribute('aria-label', SC.alt || title);
  const nav = document.createElement('nav');
  nav.id = 'chrome';
  nav.innerHTML = '<a class="back" aria-label="Back to the calendar" title="Calendar">'
    + '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M20 12H4.5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
    + '</a><span class="tools"><button type="button" id="reset" aria-label="Replay the scene">replay</button></span>';
  nav.firstChild.href = HOME + (AD ? AD.search : ''); // keeps ?preview=1 on the way back
  // a scene with sound gets a speaker beside "replay": a toggle, remembered (sound.js keeps it)
  if (SOUND) {
    const px = rs => rs.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
    const speaker = px([[1, 4, 2, 4], [3, 3, 1, 6], [4, 2, 1, 8], [5, 1, 1, 10]]);
    const waves = px([[7, 4, 1, 1], [8, 5, 1, 2], [7, 7, 1, 1], [9, 2, 1, 1], [10, 3, 1, 6], [9, 9, 1, 1]]);
    const cross = px([[7, 3, 1, 1], [8, 4, 1, 1], [9, 5, 1, 1], [10, 6, 1, 1], [11, 7, 1, 1], [11, 3, 1, 1], [10, 4, 1, 1], [8, 6, 1, 1], [7, 7, 1, 1]]);
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'sound';
    button.setAttribute('aria-label', 'Sound');
    button.innerHTML = `<svg viewBox="0 0 12 12" width="24" height="24" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${speaker}<g class="on">${waves}</g><g class="off">${cross}</g></svg>`;
    const show = m => { button.setAttribute('aria-pressed', String(!m)); button.title = m ? 'Sound off' : 'Sound on'; };
    show(SOUND.muted);
    SOUND.onMute(show);
    button.addEventListener('click', () => { SOUND.muted = !SOUND.muted; track('sound_toggle', { muted: SOUND.muted }); });
    nav.lastChild.prepend(button);
  }
  // a day gets a share button, first of the tools (Caleb, 4 Dec 2026: "add a share icon button on each scene page"):
  // the system's share sheet where there is one (phones, some desktops), with the day's title and its address on
  // calebsylvest.com; elsewhere it copies the address and says so for a moment, in a tag like an object's name
  if (ENTRY) {
    const px = rs => rs.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
    const arrow = px([[5, 1, 2, 7], [4, 2, 1, 1], [3, 3, 1, 1], [7, 2, 1, 1], [8, 3, 1, 1]]);
    const tray = px([[1, 5, 2, 1], [9, 5, 2, 1], [1, 6, 1, 4], [10, 6, 1, 4], [1, 10, 10, 1]]);
    const canonical = document.querySelector('link[rel="canonical"]');
    const url = canonical ? canonical.href : 'https://www.calebsylvest.com/experiments/advent-tableaus/day-' + ENTRY.day + '/';
    const shareTitle = 'Day ' + ENTRY.day + ' · ' + ENTRY.title + ' · Advent Tableau';
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'share';
    button.title = 'Share';
    button.setAttribute('aria-label', 'Share this day');
    button.innerHTML = `<svg viewBox="0 0 12 12" width="24" height="24" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${arrow}${tray}</svg>`;
    const note = document.createElement('span');
    note.id = 'copied';
    note.setAttribute('role', 'status');
    note.hidden = true;
    let noteTimer = 0;
    const say = text => {
      note.textContent = text;
      note.hidden = false;
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => { note.hidden = true; }, 1800);
    };
    const copy = async () => {
      try { await navigator.clipboard.writeText(url); }
      catch (e) { // no clipboard API (or not allowed): the old way, through a hidden text box
        const box = document.createElement('textarea');
        box.value = url;
        box.setAttribute('readonly', '');
        box.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.append(box);
        box.select();
        const done = document.execCommand && document.execCommand('copy');
        box.remove();
        if (!done) { say('Copy failed'); return; }
      }
      track('share', { method: 'copy', content_type: 'day', item_id: 'day-' + ENTRY.day });
      say('Link copied');
    };
    button.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: shareTitle, url });
          track('share', { method: 'native', content_type: 'day', item_id: 'day-' + ENTRY.day });
          return;
        } catch (e) {
          if (e && e.name === 'AbortError') return; // closed the sheet: nothing to do
        }
      }
      copy();
    });
    nav.lastChild.prepend(button);
    nav.lastChild.append(note);
  }
  const storyBox = document.createElement('div');
  storyBox.id = 'story';
  storyBox.innerHTML = '<p aria-hidden="true"></p><span class="more" aria-hidden="true">▼</span><span class="sr" role="status" aria-live="polite"></span>';
  const storyText = storyBox.firstChild, liveNode = storyBox.lastChild;
  canvas.after(storyBox);
  const meta = document.createElement('footer');
  meta.id = 'meta';
  meta.innerHTML = '<small></small><b></b>';
  meta.firstChild.textContent = ENTRY ? 'Day ' + ENTRY.day + ' · ' + ENTRY.ref : '';
  meta.lastChild.textContent = title;
  document.body.append(nav, meta, labelNode);
  const replay = () => { track('scene_replay'); reset(); };
  document.getElementById('reset').addEventListener('click', () => { replay(); canvas.focus({ preventScroll: true }); });

  /* ---------- the story box ---------- */
  // Every t.say line is story. A line longer than the box is cut into pages of two lines; ▼ shows there is more,
  // and a click or tap on the box, or space, turns the page. Pages also turn by themselves after a reading time,
  // so nobody is stuck. A new line waits until the one showing has been read, then takes its place.
  // A line cut short by a beat (t.say(…, { cut: true })) reads each page it has left in CUT of its time, 2 s at least.
  // The last line, once it reaches its last page, shows whole instead of that page alone: the scene ends on the
  // full verse, not a fragment (Caleb, 7 Dec 2026).
  const LINES = 2, CUT = .6, readTime = s => clamp(1.2 + s.length * .04, 2.5, 5);
  const readOf = (it, n) => it.cut ? Math.min(it.reads[n], Math.max(2, it.reads[n] * CUT)) : it.reads[n];
  const isWhole = it => !!it && it.keep && it.pages.length > 1 && it.page === it.pages.length - 1 && !story.queue.length;
  const measure = document.createElement('canvas').getContext('2d');
  function paginate(text) {
    const cs = getComputedStyle(storyText);
    measure.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const width = storyText.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 1;
    const lines = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (line && measure.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
    }
    if (line) lines.push(line);
    // no word left alone on the last line: bring words down from the line above while the last line is one word
    // or short (under a third of the box, or half when it stands alone on its own page), as long as the line
    // above keeps at least two words and stays the longer of the two
    const wide = s => measure.measureText(s).width;
    for (let n = lines.length - 1, guard = 0; n > 0 && guard < 8; guard++) {
      const last = lines[n], above = lines[n - 1].split(' '), short = width * (n % LINES === 0 ? .5 : .3);
      if (!(last.split(' ').length < 2 || wide(last) < short) || above.length < 3) break;
      const moved = above.pop() + ' ' + last, kept = above.join(' ');
      if (wide(moved) > width || wide(moved) > wide(kept)) break;
      lines[n - 1] = kept;
      lines[n] = moved;
    }
    const pages = [];
    for (let i = 0; i < lines.length; i += LINES) pages.push(lines.slice(i, i + LINES).join('\n'));
    return pages.length ? pages : [''];
  }
  function startItem(text, seconds, cut = false) {
    const pages = paginate(text);
    story.item = { text, pages, reads: pages.map(readTime), page: 0, pageAt: clock, until: clock + seconds, keep: seconds === Infinity, cut };
    if (seconds === Infinity) story.ended = true;
    liveNode.textContent = text; // a screen reader hears the whole line once, not page by page
  }
  function storyStep() {
    let it = story.item;
    if (it && clock - it.pageAt >= readOf(it, it.page)) {
      if (it.page < it.pages.length - 1) { it.page++; it.pageAt = clock; }
      else if (story.queue.length || (!it.keep && clock >= it.until)) it = story.item = null;
    }
    if (it) return;
    const q = story.queue.shift();
    if (q) startItem(q.text, q.seconds, !!q.cut);
    else if (story.keep) startItem(story.keep, Infinity);
  }
  const canTurn = () => !!story.item && (story.item.page < story.item.pages.length - 1 || story.queue.length > 0);
  function turnPage() {
    const it = story.item;
    if (!canTurn()) return false;
    sfx('click', .08);
    soundAt.blip = clock; // the click stands for the page coming in: no blip on top of it
    if (it.page < it.pages.length - 1) { it.page++; it.pageAt = clock; }
    else { story.item = null; storyStep(); }
    renderStory();
    return true;
  }
  storyBox.addEventListener('click', () => { turnPage(); canvas.focus({ preventScroll: true }); });
  let shownStory = null, shownHint = null, blipped = null;
  function renderStory() {
    const it = story.item, more = canTurn(), hint = it ? '' : hintText(), whole = isWhole(it);
    const key = it ? 'p' + it.text + '|' + it.page + '|' + more + '|' + whole : 'h' + hint;
    if (key === shownStory) return;
    const turned = it && (!shownStory || !shownStory.startsWith('p' + it.text + '|' + it.page + '|'));
    shownStory = key;
    storyBox.classList.toggle('hint', !it);
    storyBox.classList.toggle('more', more);
    storyBox.classList.toggle('whole', whole);
    storyText.textContent = it ? whole ? it.text : it.pages[it.page] : hint;
    // the story is told once its last line (the one said with Infinity) shows its last page
    if (it && it.keep && it.page === it.pages.length - 1 && !story.queue.length) trackOnce('story_complete');
    if (!it && hint !== shownHint) liveNode.textContent = hint;
    shownHint = it ? null : hint;
    if (turned) { storyText.classList.remove('turn'); void storyText.offsetWidth; storyText.classList.add('turn'); }
    // a quiet blip as each page comes in (once a page, not again when the window resizes)
    const pageKey = it ? it.text + '|' + it.page : null;
    if (pageKey && pageKey !== blipped) sfx('blip', .35);
    blipped = pageKey;
  }
  function repaginate() {
    const it = story.item;
    if (it) { it.pages = paginate(it.text); it.reads = it.pages.map(readTime); it.page = Math.min(it.page, it.pages.length - 1); }
    shownStory = null;
  }
  // The picture rises into the empty sky above it (--rise; Caleb, 2026-12-01: "scenes need to move up 100+ pixels
  // more", then "that was a bit too far" at 1440 × 900): by 100px at any size, less if that would bring the highest
  // thing drawn within 48px of the links at the top. Everything counts: the walls, the stars, the rays, a light seen
  // in the sky or standing in the room. On a wide screen the story box stays put, rising into the empty band under
  // the floor (--lift) so it sits just below where the floor was laid out.
  const RISE = 100, CLEAR = 48;
  function layout() {
    let low = 0, high = H;
    for (let i = bakedZ.length - 1; i >= 0; i--) if (bakedZ[i] > -1e8) { low = Math.floor(i / W); break; }
    for (let i = 0; i < bakedZ.length; i++) if (bakedZ[i] > -1e8) { high = Math.floor(i / W); break; }
    for (const i of stars) high = Math.min(high, Math.floor(i / W));
    // the shafts come in from nothing at the top edge: the first row any of them shows in (see rays())
    if (RAYS) high = Math.min(high, Math.floor(H * .25 / (32 * .6 * (RAYS.strength ?? .5))));
    for (const l of lights) {
      if (!l.show && !l.sky) continue; // other lights only light what is already drawn
      const p = project(l.at[0], l.at[1], l.at[2] || 0);
      if (l.show) high = Math.min(high, p.sy - (l.show.h || 2) * S);
      if (l.sky) high = Math.min(high, p.sy - l.radius * S * (l.squash || .62)); // its glow on the sky
    }
    const root = document.documentElement.style, was = parseFloat(root.getPropertyValue('--rise')) || 0;
    let box = canvas.getBoundingClientRect();
    const k = box.height / H;
    root.setProperty('--lift', Math.max(0, Math.round((H - 1 - low) * k - 30)) + 'px'); // first: it moves the picture
    box = canvas.getBoundingClientRect();
    const top = box.top + was; // where the picture sits unraised
    const bar = document.getElementById('chrome').getBoundingClientRect().bottom, dpr = devicePixelRatio || 1;
    const room = top + Math.max(0, high) * k - (bar + CLEAR);
    const rise = Math.max(0, Math.floor(Math.min(RISE, room) * dpr) / dpr);
    root.setProperty('--rise', rise + 'px');
    // on a tall screen (a phone) the story box goes up with the picture, or a gap would open between them
    root.setProperty('--story-rise', PORTRAIT ? rise + 'px' : '0px');
  }
  function hintText() {
    if (me.mode === 'ride') return COARSE ? 'hold the mat as you come down to go higher · tap the grass to get off'
      : 'hold space as you come down to go higher · move to get off';
    const near = nearestUsable();
    if (near) return (COARSE ? 'tap it: ' : 'space: ') + uses.get(near).prompt;
    if (!hasMoved) return COARSE ? 'tap the ground to walk' : 'WASD or arrow keys to walk, or click the ground';
    return SC.hint ? SC.hint(api, COARSE) || '' : '';
  }

  /* ---------- input ---------- */
  const KEYMAP = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase(), dir = KEYMAP[key];
    if (dir) { keys.add(dir); e.preventDefault(); return; }
    if (key === ' ' || key === 'enter') {
      if (e.target !== canvas && e.target !== document.body) return; // let focused buttons and links work
      e.preventDefault();
      if (e.repeat) return;
      if (turnPage()) return; // a story with more to read turns its page first
      if (me.mode === 'ride') keyHold = true;
      else if (me.mode === 'walk') { const p = nearestUsable(); if (p) useProp(p); }
    } else if (key === 'r') replay();
  });
  addEventListener('keyup', e => {
    const dir = KEYMAP[e.key.toLowerCase()];
    if (dir) keys.delete(dir);
    if (e.key === ' ' || e.key === 'Enter') keyHold = false;
  });
  addEventListener('blur', () => { keys.clear(); keyHold = false; me.hold = false; });
  function pickAt(sx, sy) {
    const ix = sx | 0, iy = sy | 0;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
      const x = ix + dx, y = iy + dy;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const id = owner[y * W + x];
      if (id) return props[id - 1];
    }
    return null;
  }
  canvas.addEventListener('pointerdown', e => {
    canvas.focus({ preventScroll: true });
    hasMoved = true; // the first tap or click puts the walking hint away, wherever it lands
    const box = canvas.getBoundingClientRect(), sx = (e.clientX - box.left) * W / box.width, sy = (e.clientY - box.top) * H / box.height;
    const p = pickAt(sx, sy), g = unproject(sx, sy);
    const b = labelAt(sx, sy); // a tap names what it lands on, for a moment (touch has no hover)
    if (b) { tapLabel = b; tapUntil = clock + TAP_LABEL; }
    if (me.mode === 'hop') return;
    if (me.mode === 'ride') {
      const kid = project(me.x, me.y, me.z + 1);
      if (p === me.riding || Math.hypot(sx - kid.sx, sy - kid.sy) < 18) {
        me.hold = true;
        canvas.setPointerCapture(e.pointerId);
      } else {
        const [rx, ry] = me.riding.ride.seat, d = Math.hypot(g.x - rx, g.y - ry) || 1;
        me.leave = { dir: [(g.x - rx) / d, (g.y - ry) / d], then: [g.x, g.y] };
      }
      return;
    }
    if (p && uses.has(p)) {
      if (inReach(p)) return useProp(p);
      // walk up to it, then use it: to half a tile short of it, or onto it if it is something you walk on (a mat)
      const [qx, qy] = LIB.nearest(p.foot, me.x, me.y), d = Math.hypot(me.x - qx, me.y - qy) || 1;
      const short = p.solid ? .5 : -.1;
      return goTo(qx + (me.x - qx) / d * short, qy + (me.y - qy) / d * short, p);
    }
    // a tap on the empty sky above the place goes to the scene, if it wants it
    const ix = sx | 0, iy = sy | 0;
    if (SC.tapSky && ix >= 0 && iy >= 0 && ix < W && iy < H && bakedZ[iy * W + ix] < -1e8 && iy < project(0, 0, 0).sy) return SC.tapSky(api);
    goTo(g.x, g.y, null);
  });
  const letGo = () => { me.hold = false; };
  canvas.addEventListener('pointerup', letGo);
  canvas.addEventListener('pointercancel', letGo);
  // hovering with a mouse or pen names what is under it
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointerAt = [(e.clientX - box.left) * W / box.width, (e.clientY - box.top) * H / box.height];
  });
  canvas.addEventListener('pointerleave', () => { pointerAt = null; });

  /* ---------- boot ---------- */
  addEventListener('resize', () => { fit(); layout(); repaginate(); });
  fit();
  bake();
  layout();
  reset();
  trackOnce('scene_start');
  let last = performance.now();
  function frame(now) {
    update(Math.min(.04, (now - last) / 1000));
    last = now;
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // for tests and for poking at a scene from the console
  window.__tableau = {
    me, api, props: byId, entry: ENTRY, step(dt) { update(dt); draw(); }, free, route,
    get hintShown() { return startHintGone == null || clock - startHintGone < HINT_FADE; },
    get guideShown() { return !!guide && !isDone(guide.hook); },
    get arrows() { return arrows; },          // arrows drawn in the last frame
    get label() { return shownLabel ? shownLabel.text : null; },
    get story() { return story.item ? { text: story.item.text, page: story.item.page, pages: story.item.pages.length, more: canTurn(), whole: isWhole(story.item), ended: story.ended } : null; },
    turnPage,
  };
})();
