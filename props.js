'use strict';
// Prop library: every kind of thing a scene can place. SCENES.md documents each type and its options.
// A prop type turns one entry of TABLEAU.props into an object tableau.js knows how to use:
//   foot     its footprint on the ground: a circle { x, y, r } or a rect { x0, y0, x1, y1 }
//   solid    whether the player walks around it
//   top      [x, y, z] where the "you can use this" arrow points
//   bake()   draws it once into the static image (engine.js globals: box, sphere, capsule, castShadow...)
//   paint()  optional: redraws a moving part every frame (the trampoline mat)
//   surface(x, y)  optional: the height of a surface shadows can land on, or null
//   ride     optional: makes it something the player can get on (see trampoline)
// The trampoline is adapted from the Pixel Plays trampoline (MIT, Copyright (c) 2026 Amir Mushich).
window.TableauProps = (() => {
  /* ---------- colours: '#rrggbb', '#rgb', [r, g, b] or a name from TABLEAU.colors ---------- */
  const cache = new Map();
  function col(c, fallback) {
    if (c == null) c = fallback;
    if (Array.isArray(c)) return c;
    if (typeof c === 'string' && c[0] !== '#') {
      const named = ((window.TABLEAU && window.TABLEAU.colors) || {})[c];
      if (named == null) throw new Error('No colour named "' + c + '" in TABLEAU.colors');
      return col(named);
    }
    if (!cache.has(c)) {
      let h = c.slice(1);
      if (h.length === 3) h = h.replace(/./g, d => d + d);
      cache.set(c, [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)));
    }
    return cache.get(c); // the same array every time, so engine.js caches its colour ramp
  }
  function shade(c, k) {
    const key = c.join() + '*' + k;
    if (!cache.has(key)) cache.set(key, c.map(v => Math.min(255, Math.round(v * k))));
    return cache.get(key);
  }

  /* ---------- footprints ---------- */
  const rect = (x0, y0, x1, y1) => ({ x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) });
  const circle = (x, y, r) => ({ x, y, r });
  // distance from a point to the footprint's edge; negative inside
  function distance(f, x, y) {
    if (f.r != null) return Math.hypot(x - f.x, y - f.y) - f.r;
    const dx = Math.max(f.x0 - x, 0, x - f.x1), dy = Math.max(f.y0 - y, 0, y - f.y1);
    if (dx || dy) return Math.hypot(dx, dy);
    return -Math.min(x - f.x0, f.x1 - x, y - f.y0, f.y1 - y);
  }
  function nearest(f, x, y) {
    if (f.r != null) {
      const d = Math.hypot(x - f.x, y - f.y) || 1;
      return [f.x + (x - f.x) / d * f.r, f.y + (y - f.y) / d * f.r];
    }
    return [clamp(x, f.x0, f.x1), clamp(y, f.y0, f.y1)];
  }
  // a solid block throws a shadow: sample its volume and let each sample cast
  function shadowOf(f, z0, z1) {
    for (let z = Math.max(z0, .15); z <= z1 + 1e-6; z += .3)
      for (let x = f.x0; x <= f.x1 + 1e-6; x += .3)
        for (let y = f.y0; y <= f.y1 + 1e-6; y += .3) castShadow(x, y, z, .22, 1, .3);
  }
  const mid = f => [(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2];

  const types = {
    /* a plain block: furniture, steps, a shed, a sandbox wall */
    box(e) {
      const [ax, ay, az = 0] = e.from, [bx, by, bz] = e.to, f = rect(ax, ay, bx, by);
      const z0 = Math.min(az, bz), z1 = Math.max(az, bz), c = col(e.color, '#a08a70');
      return {
        foot: f, solid: z0 < .8, top: [...mid(f), z1 + .6],
        bake() {
          box(f.x0, f.y0, z0, f.x1, f.y1, z1, c, ax * 3 + ay);
          if (e.shadow !== false) shadowOf(f, z0, z1);
        },
      };
    },

    /* a picket fence along one straight, axis-aligned line */
    fence(e) {
      const [ax, ay] = e.from, [bx, by] = e.to, h = e.height || 1.15, c = col(e.color, '#b89268');
      const alongX = Math.abs(bx - ax) >= Math.abs(by - ay);
      const lo = alongX ? Math.min(ax, bx) : Math.min(ay, by), hi = alongX ? Math.max(ax, bx) : Math.max(ay, by);
      const line = alongX ? ay : ax, out = line <= 0 ? -1 : 1; // rails go on the side away from the middle
      // a = along the fence, b = across it
      const span = (a0, a1, b0, b1, z0, z1, seed) => {
        const [p, q] = [Math.min(b0, b1), Math.max(b0, b1)];
        if (alongX) box(a0, p, z0, a1, q, z1, c, seed); else box(p, a0, z0, q, a1, z1, c, seed);
      };
      const f = alongX ? rect(lo, line - .25, hi, line + .25) : rect(line - .25, lo, line + .25, hi);
      return {
        foot: f, solid: true, top: [...mid(f), h + .6],
        bake() {
          for (let t = lo; t < hi - .1; t += .42) {
            span(t, t + .24, line - .075, line + .075, 0, h, t * 3);
            castShadow(alongX ? t + .12 : line, alongX ? line : t + .12, h * .52, .14, 1, .2);
          }
          for (const z of [.3 * h / 1.15, .82 * h / 1.15]) span(lo, hi, line + out * .09, line + out * .23, z, z + .14, 7);
        },
      };
    },

    /* the edge of a house: a wall with lap siding, windows, a base and a roof edge.
       Its long side faces the yard: +y if it runs along x, +x if it runs along y */
    house(e) {
      const f = rect(e.from[0], e.from[1], e.to[0], e.to[1]), h = e.height || 4.4;
      const wall = col(e.wall, '#d9cdb4'), trim = col(e.trim, '#f3efe6'), roof = col(e.roof, '#5e4f4c');
      const glass = col(e.glass, '#4a5f7a'), base = col(e.base, '#8c867c'), lap = shade(wall, .86);
      const faceY = f.x1 - f.x0 >= f.y1 - f.y0;
      const start = faceY ? f.x0 : f.y0, len = faceY ? f.x1 - f.x0 : f.y1 - f.y0, face = faceY ? f.y1 : f.x1, deep = faceY ? f.y1 - f.y0 : f.x1 - f.x0;
      // a = distance along the face from its start, d = distance out from the face
      const slab = (a0, a1, d0, d1, z0, z1, c, seed = 0) => faceY
        ? box(start + a0, face + d0, z0, start + a1, face + d1, z1, c, seed)
        : box(face + d0, start + a0, z0, face + d1, start + a1, z1, c, seed);
      return {
        foot: f, solid: true, top: [...mid(f), h + .6],
        bake() {
          box(f.x0, f.y0, 0, f.x1, f.y1, h, wall, 1);
          slab(0, len, 0, .05, 0, .35, base, 2);
          for (let z = .75; z < h - .5; z += .45) slab(0, len, 0, .025, z, z + .06, lap, 3);
          for (const w of e.windows || []) {
            const ww = w.width || 1.4, wh = w.height || 1.5, sill = w.sill == null ? 1.2 : w.sill, a = w.at;
            slab(a, a + ww, 0, .04, sill, sill + wh, glass, 5);
            slab(a - .12, a + ww + .12, 0, .08, sill - .14, sill, trim, 4);
            slab(a - .12, a + ww + .12, 0, .08, sill + wh, sill + wh + .12, trim, 4);
            slab(a - .12, a, 0, .08, sill, sill + wh, trim, 4);
            slab(a + ww, a + ww + .12, 0, .08, sill, sill + wh, trim, 4);
            slab(a + ww / 2 - .05, a + ww / 2 + .05, 0, .06, sill, sill + wh, trim, 6);
            slab(a, a + ww, 0, .06, sill + wh / 2 - .05, sill + wh / 2 + .05, trim, 7);
          }
          slab(-.2, len + .2, -deep, .5, h - .05, h + .3, roof, 8);
          shadowOf(f, 0, h);
        },
      };
    },

    /* a door on a wall: give the point on the wall where its left edge meets the ground */
    door(e) {
      const [x, y] = e.at, wd = e.width || 1.1, ht = e.height || 2.3, fy = (e.facing || '+y') === '+y';
      const c = col(e.color, '#7a3b34'), trim = col(e.trim, '#f3efe6'), knob = col(e.knob, '#e0c070'), step = col(e.step, '#a49c90');
      const f = fy ? rect(x - .2, y, x + wd + .2, y + .6) : rect(x, y - .2, x + .6, y + wd + .2);
      return {
        foot: f, solid: true, top: [fy ? x + wd / 2 : x + .1, fy ? y + .1 : y + wd / 2, ht + .7],
        bake() {
          if (fy) {
            box(x - .1, y, 0, x + wd + .1, y + .05, ht + .1, trim, 11);
            box(x, y, 0, x + wd, y + .08, ht, c, 12);
            sphere(x + wd - .2, y + .12, 1.1, .06, knob, 'solid');
          } else {
            box(x, y - .1, 0, x + .05, y + wd + .1, ht + .1, trim, 11);
            box(x, y, 0, x + .08, y + wd, ht, c, 12);
            sphere(x + .12, y + wd - .2, 1.1, .06, knob, 'solid');
          }
          box(f.x0, f.y0, 0, f.x1, f.y1, .22, step, 13);
          shadowOf(f, 0, .22);
        },
      };
    },

    /* a broad tree with leaves that sway (engine.js growTree) */
    tree(e) {
      const [x, y] = e.at, k = e.scale || 1;
      return {
        foot: circle(x, y, .45 * k), solid: true, top: [x, y, 5.6 * k],
        bake() {
          growTree(x, y, k, e.leaves || Math.round(380 * k), e.seed || 11);
          for (let z = .2; z < 2.2 * k; z += .3) castShadow(x + .1 * z, y, z, .3 * k);
        },
      };
    },

    /* a round shrub */
    bush(e) {
      const [x, y] = e.at, r = e.r || .7, c = col(e.color, '#466e42'), light = shade(c, 1.18), seed = e.seed || x * 7 + y;
      return {
        foot: circle(x, y, r * .9), solid: true, top: [x, y, r * 1.6 + .6],
        bake() {
          for (let k = 0; k < 7; k++) {
            const a = k * 2.4 + seed, d = k ? r * .45 : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, pz = r * (k ? .55 : .75);
            sphere(px, py, pz, r * (k ? .5 : .62), k % 3 === 1 ? light : c, 'rough');
            castShadow(px, py, pz, r * .5);
          }
        },
      };
    },

    /* a scatter of flowers in a rectangle; walk-through */
    flowers(e) {
      const f = rect(e.from[0], e.from[1], e.to[0], e.to[1]), n = e.count || 14, seed = e.seed || 0;
      const blooms = (e.colors || ['#ee7896', '#f8d65c', '#faf6e6', '#c478d2']).map(c => col(c)), stem = col(e.stem, '#4c743c');
      return {
        foot: f, solid: false, top: [...mid(f), 1.2],
        bake() {
          for (let k = 0; k < n; k++) {
            const x = lerp(f.x0, f.x1, hash(k, 1 + seed)), y = lerp(f.y0, f.y1, hash(k, 2 + seed));
            if (k % 5 === 0) {
              sphere(x, y, .32, .34, col('#46703f'), 'rough');
              castShadow(x, y, .3, .32);
            } else {
              capsule([x, y, 0], [x, y, .32], .03, .03, () => stem, 'solid');
              sphere(x, y, .38, .12, blooms[k % blooms.length], 'solid');
            }
          }
        },
      };
    },

    /* a round backyard trampoline the player can climb on and bounce */
    trampoline(e) {
      const [cx, cy] = e.at, MR = e.r || 2.6, k = MR / 3, PO = MR + .7 * k, LEG_R = MR + .5 * k, MZ = 1, PZ = 1.08;
      const MAT = col(e.mat, '#383a46'), MARK = col(e.mark, '#d6d2c4'), PAD = col(e.pad, '#3a76c4'), STEEL = col(e.legs, '#969ca4');
      const hyp = Math.hypot(SHADOW_X, SHADOW_Y), LX = -SHADOW_X / hyp, LY = -SHADOW_Y / hyp;
      // the mat is a spring: holding on the way down pushes it deeper and stores energy
      const GRAVITY = 12, SPRING = 70, PUMP = 16, KEEP = .93, DRAG = .004, MIN_HOP = .6, MAX_HOP = 7, SPIN_AT = 5;
      const SUBSTEP = 1 / 240, VISUAL_SINK = .36, MAX_SINK = .9 * k;
      const padPixels = [];
      const R = { z: 0, vz: 0, contact: true, sink: 0, airT: 0, airTotal: 1, wobble: 0, wobbleT: 9, spin: false, downT: 0 };

      function paintAt(x, y, z, c, isPad) {
        const p = project(x, y, z), ix = p.sx | 0, iy = p.sy | 0;
        if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
        const i = iy * W + ix;
        if (p.d <= zb[i]) return;
        zb[i] = p.d;
        pix[i] = c;
        if (isPad) padPixels.push(i);
      }
      const pick = (ramp, level, ix, iy) => ramp[clamp(Math.floor(level + (bayerAt(ix, iy) - .5) * .6), 0, 4)];
      // depth of the dip under the feet, falling off to nothing at the springs
      const profile = r => Math.pow(clamp(1 - (r - .25 * k) / (MR - .25 * k), 0, 1), 1.6);

      function takeOff() {
        R.contact = false;
        R.airT = 0;
        R.wobble = Math.min(.3, R.vz * .02);
        R.wobbleT = 0;
        R.vz *= KEEP;
        const h = R.vz * R.vz / (2 * GRAVITY);
        if (h < MIN_HOP) R.vz = Math.sqrt(2 * GRAVITY * MIN_HOP);
        if (h > MAX_HOP) R.vz = Math.sqrt(2 * GRAVITY * MAX_HOP);
        R.airTotal = 2 * R.vz / GRAVITY;
        R.spin = h > SPIN_AT;
      }
      function step(dt, hold) {
        if (!R.contact) {
          R.airT += dt;
          R.vz -= (GRAVITY + DRAG * R.vz * Math.abs(R.vz)) * dt;
          R.z += R.vz * dt;
          if (R.z <= 0 && R.vz < 0) { R.contact = true; R.downT = 0; }
          return;
        }
        let a = -GRAVITY - SPRING * R.z;
        if (R.vz <= 0 && hold) a -= PUMP;
        R.vz += a * dt;
        R.z += R.vz * dt;
        if (R.z >= 0 && R.vz > 0) takeOff();
      }

      return {
        foot: circle(cx, cy, PO), solid: true, top: [cx, cy, PZ + 2.8], prompt: 'climb on',
        bake() {
          const pad = rampOf(PAD);
          for (let n = 0; n < 6; n++) {
            const a = (n + .5) / 6 * 6.283, x = cx + Math.cos(a) * LEG_R, y = cy + Math.sin(a) * LEG_R;
            capsule([x, y, PZ - .2], [cx + (x - cx) * 1.04, cy + (y - cy) * 1.04, 0], .07, .07, () => STEEL, 'solid');
            for (let z = 0; z < 1; z += .25) castShadow(cx + (x - cx) * 1.04, cy + (y - cy) * 1.04, z, .1);
          }
          // padded frame: a soft rounded top over the springs, and a side wall that faces the light or not
          for (let r = MR; r <= PO; r += .03) {
            const n = Math.ceil(6.283 * r / .03), z = PZ - .04 + .07 * Math.sin(Math.PI * (r - MR) / (PO - MR));
            for (let j = 0; j < n; j++) {
              const a = j / n * 6.283, ca = Math.cos(a), sa = Math.sin(a), p = project(cx + r * ca, cy + r * sa, z);
              const roll = (r - MR) / (PO - MR) - .5;
              const level = 3.1 + roll * (ca * LX + sa * LY) * 1.6 + (noise(a * 8, r * 4) - .5) * .4;
              paintAt(cx + r * ca, cy + r * sa, z, pick(pad, level, p.sx | 0, p.sy | 0), true);
            }
          }
          const n = Math.ceil(6.283 * PO / .03);
          for (let j = 0; j < n; j++) {
            const a = j / n * 6.283, ca = Math.cos(a), sa = Math.sin(a), x = cx + PO * ca, y = cy + PO * sa;
            const seam = Math.abs(a / 6.283 * 12 - Math.round(a / 6.283 * 12)) < .02;
            for (let z = PZ - .3; z <= PZ; z += .03) {
              const p = project(x, y, z);
              paintAt(x, y, z, pick(pad, 1.9 + (ca * LX + sa * LY) * 1.1 - (seam ? .8 : 0), p.sx | 0, p.sy | 0), false);
            }
          }
          // the mat and pad throw one big shadow on the lawn underneath
          for (let x = -PO; x <= PO; x += .3) for (let y = -PO; y <= PO; y += .3) {
            if (Math.hypot(x, y) < PO - .1) castShadow(cx + x, cy + y, MZ, .34, 1, .4);
          }
        },
        // from here the pad takes moving shadows like the ground does
        afterBake() { for (const i of padPixels) ground[i] = 1; },
        paint() {
          const sink = R.sink, ramp = rampOf(MAT), mark = rampOf(MARK);
          for (let r = 0; r <= MR; r += .04) {
            const n = Math.max(1, Math.ceil(6.283 * r / .04)), z = MZ - sink * profile(r);
            const dzdr = -sink * (profile(r + .02) - profile(r - .02)) / .04;
            const ring = Math.abs(r - MR * .35) < .07, rim = r > MR - .1;
            for (let j = 0; j < n; j++) {
              const a = j / n * 6.283, ca = Math.cos(a), sa = Math.sin(a);
              const p = project(cx + r * ca, cy + r * sa, z), ix = p.sx | 0, iy = p.sy | 0;
              if (ix < 0 || iy < 0 || ix >= W || iy >= H) continue;
              const i = iy * W + ix;
              if (p.d <= zb[i]) continue;
              zb[i] = p.d;
              ground[i] = 1;
              // the side of the dip that faces the light brightens, the other side darkens
              const level = 2.4 - dzdr * (ca * LX + sa * LY) * 2.6 - (rim ? .9 : 0) + (hash(ix >> 1, iy) - .5) * .3;
              pix[i] = (ring ? mark : ramp)[clamp(Math.floor(level + (ring ? .4 : 0) + (bayerAt(ix, iy) - .5) * .6), 0, 4)];
            }
          }
        },
        surface(x, y) {
          const r = Math.hypot(x - cx, y - cy);
          if (r <= MR) return MZ - R.sink * profile(r);
          return r <= PO ? PZ : null;
        },
        ride: {
          seat: [cx, cy, MZ],
          start() {
            Object.assign(R, { contact: false, z: 0, airT: 0, wobbleT: 9, spin: false });
            R.vz = Math.sqrt(2 * GRAVITY * 1.2);
            R.airTotal = 2 * R.vz / GRAVITY;
          },
          update(dt, hold) {
            R.wobbleT += dt;
            for (let t = 0; t < dt - 1e-6; t += SUBSTEP) step(Math.min(SUBSTEP, dt - t), hold);
            R.sink = R.contact ? Math.min(MAX_SINK, Math.max(0, -R.z * VISUAL_SINK)) : R.wobble * Math.sin(R.wobbleT * 24) * Math.exp(-R.wobbleT * 6);
          },
          canLeave: () => R.contact,
          height: () => R.contact ? 0 : R.z,
          pose(hold) {
            const feet = R.contact ? MZ - R.sink : MZ + R.z;
            if (R.contact) {
              const squash = clamp(R.sink / MAX_SINK, 0, 1), down = R.vz <= 0;
              const arms = down ? (hold ? -.35 : .4) : 1.6 + squash;
              return { z: feet, crouch: .15 + squash * .55 + (hold && down ? .2 : 0), armR: arms, armL: arms, spin: 0 };
            }
            const p = clamp(R.airT / R.airTotal, 0, 1), rising = R.vz > 0;
            const arms = rising ? lerp(2.9, 1.7, p * 2) : hold ? .5 : 1.3;
            // big bounces add a full twist, stepped so it reads as pixel animation
            const spin = R.spin ? Math.round(ease(clamp((p - .12) / .72, 0, 1)) * 16) / 16 * 6.283 : 0;
            return { z: feet, crouch: rising ? 0 : hold ? .45 : .1, armR: arms, armL: arms, spin };
          },
          stop() { Object.assign(R, { z: 0, vz: 0, contact: true, sink: 0, wobble: 0, wobbleT: 9, spin: false }); },
        },
      };
    },
  };

  return { types, col, shade, rect, circle, distance, nearest };
})();
