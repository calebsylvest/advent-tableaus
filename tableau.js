'use strict';
// Scene runtime: turns window.TABLEAU (a scene description, see SCENES.md) into a small playable place.
// It bakes the ground and props once, then runs the player, the hooks, the lights, the labels, the story box and reset.
// Load order on a scene page: days.js, advent.js, scene.js, engine.js, props.js, tableau.js.
// Adapted from life-tableaus: adds a page colour and stars, scene lights (night, lamps, a glow), a robed
// player, the advent caption and date lock, sky taps, and t.light / t.pose / t.face for hooks.
(() => {
  const AD = window.Advent, SCENE_ID = location.pathname.split('/').filter(Boolean).pop();
  const ENTRY = AD ? AD.byScene(SCENE_ID) : null;
  // a door that hasn't opened yet sends you back to the calendar
  if (ENTRY && !AD.isOpen(ENTRY.day)) { location.replace('../../' + AD.search); return; }
  const SC = window.TABLEAU, LIB = window.TableauProps, col = LIB.col;
  const PAGE = SC.page || {}, BG = col(PAGE.bg, '#ffffff');
  for (const [k, v] of [['--paper', PAGE.bg], ['--ink', PAGE.ink], ['--muted', PAGE.muted]]) if (v) document.documentElement.style.setProperty(k, v);
  const PLAYER_R = .32, WALK_SPEED = 3.2, HOP_TIME = .45;
  const COARSE = matchMedia('(pointer: coarse)').matches;
  const owner = new Uint8Array(W * H), prevZ = new Float32Array(W * H), frameZ = new Float32Array(W * H);
  const KIND_STONE = 1, KIND_SOIL = 2, KIND_FLAT = 4;

  /* ---------- ground ---------- */
  const GD = SC.ground || {}, HALF = GD.half || 9.7;
  const patches = (GD.patches || []).map(p => ({ ...p, ...LIB.rect(p.from[0], p.from[1], p.to[0], p.to[1]) }));
  // a rounded square that dissolves into white at its edge
  const edgeOf = (x, y) => Math.pow(Math.pow(Math.abs(x) / HALF, 8) + Math.pow(Math.abs(y) / HALF, 8), .125);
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
    const horizon = Math.min(project(HALF, -HALF, 0).sy, project(-HALF, HALF, 0).sy);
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
  // with Infinity, which comes back whenever nothing else is showing
  const story = { queue: [], item: null, keep: '' };

  /* ---------- lights ---------- */
  // light: { ambient: [r, g, b], lights: [{ id, at: [x, y, z], color: [r, g, b], radius, on, flicker, sky, show }] }
  // Every lit pixel is multiplied by ambient plus each light that reaches it; flames and stars are left alone.
  const LT = SC.light || null, AMBIENT = LT && LT.ambient || [1, 1, 1];
  const lights = (LT && LT.lights || []).map(l => ({ ...l, from: l.on ?? 1, to: l.on ?? 1, t0: 0, t1: 0 }));
  const lightById = new Map(lights.map(l => [l.id, l]));
  const valueOf = l => clock >= l.t1 ? l.to : lerp(l.from, l.to, ease(clamp((clock - l.t0) / (l.t1 - l.t0), 0, 1)));
  // rays: { count, slant, strength, color }: soft shafts of daylight slanting down from the top left, dithered
  const RAYS = LT && LT.rays || null, RAY_COLOR = RAYS ? col(RAYS.color, '#fff3d2') : null;

  // what scene hooks receive
  const api = {
    state: {},
    get time() { return clock; },
    get player() { return { x: me.x, y: me.y, mode: me.mode, riding: me.riding ? me.riding.id : null }; },
    // a line in the story box; lines wait their turn, so each is read in full (see "the story box" below)
    say(text, seconds = 4) {
      if (seconds === Infinity) story.keep = text;
      const it = story.item;
      if (it && it.text === text) { it.until = Math.max(it.until, clock + seconds); return; }
      if (story.queue.some(q => q.text === text)) return;
      story.queue.push({ text, seconds });
    },
    // fade a light to a value (0 off, 1 as described) over some seconds
    light(id, value, seconds = 1.5) {
      const l = lightById.get(id);
      if (!l) throw new Error('No light with id ' + id);
      l.from = valueOf(l); l.to = value; l.t0 = clock; l.t1 = clock + Math.max(.001, seconds);
    },
    lightValue: id => valueOf(lightById.get(id)),
    // 'kneel' or null; walking again stands the player up
    pose(name) { me.pose = name; },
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
      dist: () => LIB.distance(p.foot, me.x, me.y), seen: () => true });
  }
  for (const l of lights) if (l.label && l.show) {
    labels.push({ text: l.label, light: l, reach: l.labelReach ?? LABEL_REACH,
      dist: () => Math.hypot(l.at[0] - me.x, l.at[1] - me.y), seen: () => valueOf(l) > .5 });
  }
  const labelOfProp = new Map(labels.filter(b => b.prop).map(b => [b.prop, b]));
  let pointerAt = null, tapLabel = null, tapUntil = 0, shownLabel = null;
  // the label under a point on the canvas: a lit light first (it is drawn over everything), then a prop
  function labelAt(sx, sy) {
    for (const b of labels) {
      if (!b.light || !b.seen()) continue;
      const l = b.light, c = project(l.at[0], l.at[1], l.at[2] || 0);
      const dx = (sx - c.sx) / ((l.show.w || 1) * S * .6), dy = (sy - c.sy) / ((l.show.h || 2) * S * .6);
      if (dx * dx + dy * dy < 1) return b;
    }
    const p = pickAt(sx, sy);
    return p ? labelOfProp.get(p) || null : null;
  }
  function currentLabel() {
    const hover = pointerAt && labelAt(pointerAt[0], pointerAt[1]);
    if (hover) return hover;
    if (tapLabel && clock < tapUntil && tapLabel.seen()) return tapLabel;
    if (me.mode !== 'walk') return null;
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
    for (const p of props) if (p.solid && LIB.distance(p.foot, x, y) < PLAYER_R) return false;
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
    u.use(api);
  }
  function goTo(x, y, prop) {
    me.target = [x, y];
    me.targetProp = prop;
    hasMoved = true;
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
    });
    keyHold = false;
    hasMoved = false;
    story.queue.length = 0;
    story.item = null;
    story.keep = '';
    tapLabel = null;
    startHintGone = null;
    for (const l of lights) { l.from = l.to = l.on ?? 1; l.t1 = 0; }
    for (const k in api.state) delete api.state[k];
    for (const z of zones) z.inside = false;
    for (const u of uses.values()) u.inside = false;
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
      hasMoved = true;
    } else if (me.target) {
      if (me.targetProp && inReach(me.targetProp)) return useProp(me.targetProp);
      const tx = me.target[0] - me.x, ty = me.target[1] - me.y, d = Math.hypot(tx, ty);
      if (d < .05) { me.target = null; me.targetProp = null; }
      else { dx = tx / d; dy = ty / d; speed = Math.min(speed, d / dt); }
    }
    me.moving = false;
    if (!dx && !dy) return;
    const step = speed * dt, nx = me.x + dx * step, ny = me.y + dy * step;
    if (free(nx, ny)) { me.x = nx; me.y = ny; }
    else if (Math.abs(dx) > .2 && free(nx, me.y)) me.x = nx; // slide along whatever is in the way
    else if (Math.abs(dy) > .2 && free(me.x, ny)) me.y = ny;
    else { me.target = null; me.targetProp = null; return; }
    me.moving = true;
    me.pose = null;
    me.yaw = Math.atan2(dy, dx);
    me.walk += dt * 10;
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
  function drawPlayer() {
    let pose, yaw = me.yaw;
    if (ROBE) {
      const s = me.moving ? Math.sin(me.walk) : 0, kneel = me.pose === 'kneel' ? 1 : 0;
      pose = {
        z: me.z + (me.moving ? Math.abs(Math.cos(me.walk)) * .03 : 0), scale: PS.scale || 1, kneel, stance: s * .12,
        staff: !!PS.staff && !kneel, armR: PS.staff && !kneel ? .45 : kneel ? .5 : .1 - s * .25, bendR: PS.staff && !kneel ? .9 : kneel ? 1.1 : .15,
        armL: kneel ? .5 : .1 + s * .25, bendL: kneel ? 1.1 : .15, inward: kneel ? 1 : 0,
      };
      LIB.robed(me.x, me.y, Math.round(yaw / (Math.PI / 8)) * (Math.PI / 8), pose, KID, dynamicAdd);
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
    grade();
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
    if (b !== shownLabel) { labelNode.textContent = b.text; labelNode.hidden = false; shownLabel = b; }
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

  /* ---------- the page: back arrow and reset, the story box under the scene, the day and title ---------- */
  // Laid out as Caleb drew it for Day 1 (29 Nov 2026): a back arrow top left, reset top right, the scene raised,
  // the story centred under it in a box two lines high, and "DAY 1 · LUKE 1:8–13" over the title, bottom left.
  const title = ENTRY ? ENTRY.title : SC.caption || SC.title || '';
  document.title = (ENTRY ? 'Day ' + ENTRY.day + ' · ' + ENTRY.title : title) + ' · Advent tableaus';
  canvas.setAttribute('aria-label', SC.alt || title);
  const nav = document.createElement('nav');
  nav.id = 'chrome';
  nav.innerHTML = '<a class="back" aria-label="Back to the calendar" title="Calendar">'
    + '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M20 12H4.5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
    + '</a><button type="button" id="reset">reset</button>';
  nav.firstChild.href = '../../' + (AD ? AD.search : ''); // keeps ?preview=1 on the way back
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
  document.getElementById('reset').addEventListener('click', () => { reset(); canvas.focus({ preventScroll: true }); });

  /* ---------- the story box ---------- */
  // Every t.say line is story. A line longer than the box is cut into pages of two lines; ▼ shows there is more,
  // and a click or tap on the box, or space, turns the page. Pages also turn by themselves after a reading time,
  // so nobody is stuck. A new line waits until the one showing has been read, then takes its place.
  const LINES = 2, readTime = s => clamp(1.2 + s.length * .04, 2.5, 5);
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
  function startItem(text, seconds) {
    const pages = paginate(text);
    story.item = { text, pages, reads: pages.map(readTime), page: 0, pageAt: clock, until: clock + seconds, keep: seconds === Infinity };
    liveNode.textContent = text; // a screen reader hears the whole line once, not page by page
  }
  function storyStep() {
    let it = story.item;
    if (it && clock - it.pageAt >= it.reads[it.page]) {
      if (it.page < it.pages.length - 1) { it.page++; it.pageAt = clock; }
      else if (story.queue.length || (!it.keep && clock >= it.until)) it = story.item = null;
    }
    if (it) return;
    const q = story.queue.shift();
    if (q) startItem(q.text, q.seconds);
    else if (story.keep) startItem(story.keep, Infinity);
  }
  const canTurn = () => !!story.item && (story.item.page < story.item.pages.length - 1 || story.queue.length > 0);
  function turnPage() {
    const it = story.item;
    if (!canTurn()) return false;
    if (it.page < it.pages.length - 1) { it.page++; it.pageAt = clock; }
    else { story.item = null; storyStep(); }
    renderStory();
    return true;
  }
  storyBox.addEventListener('click', () => { turnPage(); canvas.focus({ preventScroll: true }); });
  let shownStory = null, shownHint = null;
  function renderStory() {
    const it = story.item, more = canTurn(), hint = it ? '' : hintText();
    const key = it ? 'p' + it.text + '|' + it.page + '|' + more : 'h' + hint;
    if (key === shownStory) return;
    const turned = it && (!shownStory || !shownStory.startsWith('p' + it.text + '|' + it.page + '|'));
    shownStory = key;
    storyBox.classList.toggle('hint', !it);
    storyBox.classList.toggle('more', more);
    storyText.textContent = it ? it.pages[it.page] : hint;
    if (!it && hint !== shownHint) liveNode.textContent = hint;
    shownHint = it ? null : hint;
    if (turned) { storyText.classList.remove('turn'); void storyText.offsetWidth; storyText.classList.add('turn'); }
  }
  function repaginate() {
    const it = story.item;
    if (it) { it.pages = paginate(it.text); it.reads = it.pages.map(readTime); it.page = Math.min(it.page, it.pages.length - 1); }
    shownStory = null;
  }
  // the box rises into the empty band under the scene, so the story sits just below the floor
  function layout() {
    let low = 0;
    for (let i = bakedZ.length - 1; i >= 0; i--) if (bakedZ[i] > -1e8) { low = Math.floor(i / W); break; }
    const band = (H - 1 - low) * canvas.getBoundingClientRect().height / H;
    document.documentElement.style.setProperty('--lift', Math.max(0, Math.round(band - 30)) + 'px');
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
    } else if (key === 'r') reset();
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
      // walk up to it, then use it
      const [qx, qy] = LIB.nearest(p.foot, me.x, me.y), d = Math.hypot(me.x - qx, me.y - qy) || 1;
      return goTo(qx + (me.x - qx) / d * .5, qy + (me.y - qy) / d * .5, p);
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
    me, api, props: byId, entry: ENTRY, step(dt) { update(dt); draw(); },
    get hintShown() { return startHintGone == null || clock - startHintGone < HINT_FADE; },
    get guideShown() { return !!guide && !isDone(guide.hook); },
    get arrows() { return arrows; },          // arrows drawn in the last frame
    get label() { return shownLabel ? shownLabel.text : null; },
    get story() { return story.item ? { text: story.item.text, page: story.item.page, pages: story.item.pages.length, more: canTurn() } : null; },
    turnPage,
  };
})();
