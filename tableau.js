'use strict';
// Scene runtime: turns window.TABLEAU (a scene description, see SCENES.md) into a small playable place.
// It bakes the ground and props once, then runs the player, the hooks, the caption card and reset.
// Load order on a scene page: scene.js, engine.js, props.js, tableau.js.
(() => {
  const SC = window.TABLEAU, LIB = window.TableauProps, col = LIB.col;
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
  const uses = new Map(), zones = [];
  for (const p of props) if (p.ride) uses.set(p, { reach: .9, prompt: p.prompt || 'get on', use: api => api.ride(p.id) });
  for (const h of SC.hooks || []) {
    if (h.prop) {
      const p = byId.get(h.prop);
      if (!p) throw new Error('Hook names a prop that is not in the scene: ' + h.prop);
      const was = uses.get(p) || {};
      uses.set(p, { reach: h.reach ?? was.reach ?? 1, prompt: h.prompt ?? was.prompt ?? 'look', use: h.use || was.use || (() => {}) });
    } else if (h.zone) zones.push({ ...h, inside: false });
  }

  /* ---------- bake ---------- */
  function markOwner(id) {
    for (let i = 0; i < zb.length; i++) if (zb[i] !== prevZ[i]) owner[i] = id;
  }
  function bake() {
    zb.fill(-1e9);
    pix.fill(rgb(255, 255, 255));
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
    bakedPix.set(pix);
    bakedZ.set(zb);
    // parts redrawn every frame (the trampoline mat) are clickable too: paint them once to see where they land
    props.forEach((p, n) => { if (p.paint) { prevZ.set(zb); p.paint(); markOwner(n + 1); } });
    pix.set(bakedPix);
    zb.set(bakedZ);
  }

  /* ---------- player ---------- */
  const PS = SC.player || {}, START = PS.at || [0, 0], START_YAW = (PS.facing == null ? 45 : PS.facing) * Math.PI / 180;
  const KID_SCALE = PS.scale || .85, KID = {};
  const KID_DEFAULT = { shirt: '#d63e4a', stripe: '#f6eedc', legs: '#3a4880', skin: '#e6b48c', hair: '#78502a' };
  for (const k in KID_DEFAULT) KID[k] = col((PS.colors || {})[k], KID_DEFAULT[k]);
  const me = {};
  let clock = 0, keyHold = false, hasMoved = false;
  const keys = new Set();
  const status = { say: '', until: 0 };

  // what scene hooks receive
  const api = {
    state: {},
    get time() { return clock; },
    get player() { return { x: me.x, y: me.y, mode: me.mode, riding: me.riding ? me.riding.id : null }; },
    say(text, seconds = 4) { status.say = text; status.until = clock + seconds; },
    prop: id => (byId.get(id) || {}).e || null,
    ride(id) {
      const p = byId.get(id);
      if (!p || !p.ride || me.mode !== 'walk') return;
      hopTo(p.ride.seat, () => { me.mode = 'ride'; me.riding = p; p.ride.start(); });
    },
    walkTo(x, y) { goTo(x, y, null); },
  };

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
      const d = LIB.distance(p.foot, me.x, me.y);
      if (d <= u.reach && d < bestD) { best = p; bestD = d; }
    }
    return best;
  }
  function useProp(p) {
    me.target = null;
    me.targetProp = null;
    uses.get(p).use(api);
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
      target: null, targetProp: null, hop: null, riding: null, leave: null, hold: false,
    });
    keyHold = false;
    hasMoved = false;
    status.until = 0;
    for (const k in api.state) delete api.state[k];
    for (const z of zones) z.inside = false;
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
      if (fn) fn(api);
    }
    if (SC.update) SC.update(api, dt);
    setStatus(statusText());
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
  function draw() {
    pix.set(bakedPix);
    zb.set(bakedZ);
    for (const p of props) if (p.paint) p.paint();
    frameZ.set(zb);
    pendingShadows.length = 0;
    drawPlayer();
    const windT = STILL ? 0 : Math.floor(clock * WIND_FPS) / WIND_FPS;
    drawLeaves(windT);
    drawTufts(windT);
    flushPlayerShadows();
    applyShadows(frameZ);
    shadeEdges();
    drawTarget();
    const near = nearestUsable();
    if (near) {
      const p = project(...near.top);
      drawArrow(p.sx, p.sy, clock);
    }
    ctx.putImageData(image, 0, 0);
  }

  /* ---------- caption card, status line, reset ---------- */
  const caption = SC.caption || ('Age ' + SC.age + ' · ' + SC.place);
  document.title = (SC.title || caption) + ' · Life tableaus';
  canvas.setAttribute('aria-label', SC.alt || caption);
  const card = document.createElement('div');
  card.id = 'card';
  card.innerHTML = '<b></b><span role="status" aria-live="polite"></span>';
  card.firstChild.textContent = caption;
  const statusNode = card.lastChild;
  const nav = document.createElement('nav');
  nav.id = 'chrome';
  nav.innerHTML = '<a href="../../">all scenes</a><button type="button" id="reset">reset</button>';
  document.body.append(card, nav);
  document.getElementById('reset').addEventListener('click', () => { reset(); canvas.focus({ preventScroll: true }); });
  let shown = null;
  function setStatus(text) {
    if (text === shown) return;
    shown = text;
    statusNode.textContent = text;
  }
  function statusText() {
    if (clock < status.until) return status.say;
    if (me.mode === 'ride') return COARSE ? 'hold the mat as you come down to go higher · tap the grass to get off'
      : 'hold space as you come down to go higher · move to get off';
    const near = nearestUsable();
    if (near) return (COARSE ? 'tap it: ' : 'space: ') + uses.get(near).prompt;
    if (!hasMoved) return COARSE ? 'tap the ground to walk' : 'WASD or arrow keys to walk, or click the ground';
    return '';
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
    const box = canvas.getBoundingClientRect(), sx = (e.clientX - box.left) * W / box.width, sy = (e.clientY - box.top) * H / box.height;
    const p = pickAt(sx, sy), g = unproject(sx, sy);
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
    goTo(g.x, g.y, null);
  });
  const letGo = () => { me.hold = false; };
  canvas.addEventListener('pointerup', letGo);
  canvas.addEventListener('pointercancel', letGo);

  /* ---------- boot ---------- */
  addEventListener('resize', fit);
  fit();
  bake();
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
  window.__tableau = { me, api, props: byId, step(dt) { update(dt); draw(); } };
})();
