'use strict';
// Prop library: every kind of thing a scene can place. SCENES.md documents each type and its options.
// A prop type turns one entry of TABLEAU.props into an object tableau.js knows how to use:
//   foot     its footprint on the ground: a circle { x, y, r } or a rect { x0, y0, x1, y1 }
//   solid    whether the player walks around it
//   top      [x, y, z] where the "you can use this" arrow points
//   bake()   draws it once into the static image (engine.js globals: box, sphere, capsule, castShadow...)
//   paint(t) optional: redraws a moving part every frame (a flame, incense smoke); t is seconds since load
//   surface(x, y)  optional: the height of a surface shadows can land on, or null
//   ride     optional: makes it something the player can get on (tableau.js still supports it; no advent prop rides)
// Copied from life-tableaus. The life-tableaus trampoline (from Pixel Plays) is left out here; the house, door,
// fence, tree, bush, flowers and box props are kept, and the advent props below are new.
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

    /* ---------- advent props: people, animals, a stable, a fire, the temple ---------- */

    /* a robed person, standing or kneeling, still. pose: 'stand' | 'staff' | 'kneel' | 'pray' */
    person(e) {
      const [x, y] = e.at, yaw = (e.facing == null ? 45 : e.facing) * Math.PI / 180, k = e.scale || 1, pal = robes(e);
      const pose = e.pose || 'stand', kneel = pose === 'kneel' || pose === 'pray' ? 1 : 0;
      const arms = pose === 'staff' ? { armR: .45, bendR: .9, armL: .1, bendL: .15, staff: true }
        : kneel ? { armR: .5, bendR: 1.1, armL: .5, bendL: 1.1, inward: 1 }
          : { armR: .1, bendR: .15, armL: .1, bendL: .15 };
      return {
        foot: circle(x, y, .34 * k), solid: true, top: [x, y, (kneel ? 1.6 : 2.1) * k],
        bake() { robed(x, y, yaw, { scale: k, kneel, ...arms }, pal, bakeAdd); },
      };
    },

    /* a Roman foot soldier, still: a short red tunic, a helmet with a crest, a long curved shield on the left arm and a
       spear in the right hand; small and faceless like every figure. `scroll: true` makes him the herald instead: no
       shield or spear, both hands before him holding a scroll, unrolled as far as `open` (0 to 1, a scene may change it).
       `z` stands him on something (a step). colors: tunic, belt, helmet, crest, shield, boss, skin, feet, spear */
    soldier(e) {
      const [x, y] = e.at, yaw = (e.facing == null ? 45 : e.facing) * Math.PI / 180, k = e.scale || 1, z = e.z || 0;
      const c = e.colors || {}, pal = {
        robe: col(c.tunic, '#9a2c24'), belt: col(c.belt, '#4a3424'), mantle: col(c.helmet, '#8f8a7e'), skin: col(c.skin, '#b98a66'),
        feet: col(c.feet, '#5a4636'), crest: col(c.crest, '#b8382a'),
      };
      const shield = col(c.shield, '#8a2a22'), boss = col(c.boss, '#c8a04a'), wood = col(c.spear, '#6b5137'), iron = col('#c4c0b6');
      const paper = col('#e8dcbc'), rod = col('#7a5a3a');
      const P = local(x, y, yaw), S = (a, b, h) => { const q = P(a * k, b * k, h * k + z); return q; };
      const reader = !!e.scroll;
      return {
        foot: circle(x, y, .36 * k), solid: true, top: [x, y, z + 2.2 * k],
        bake() {
          const hand = robed(x, y, yaw, reader
            ? { z, scale: k, helmet: true, hem: .62, armR: 1.05, bendR: .55, armL: 1.05, bendL: .55, inward: .55 }
            : { z, scale: k, helmet: true, hem: .62, armR: .45, bendR: .9, armL: .55, bendL: .35 }, pal, bakeAdd);
          if (reader) return;
          // the spear: a straight shaft from the ground past the head, an iron point
          const [hx, hy] = hand, top = z + 2.35 * k;
          bakeAdd([hx, hy, z], [hx, hy, top], .035 * k, .03 * k, () => wood);
          bakeAdd([hx, hy, top], [hx, hy, top + .26 * k], .045 * k, .01 * k, () => iron);
          // the shield: a tall curved board held before the left side, a metal boss in its middle
          for (let b = -.62; b <= -.1; b += .07) {
            const bend = Math.pow((b + .36) / .26, 2) * .07;
            capsule(S(.34 - bend, b, .32), S(.34 - bend, b, 1.38), .06 * k, .06 * k, () => shield, 'solid');
          }
          sphere(...S(.4, -.36, .86), .08 * k, boss, 'solid');
          castShadow(...S(.34, -.36, .6), .3 * k);
        },
        paint() {
          if (!reader) return;
          // the scroll before him: two rollers, and the sheet between them as wide as it is open
          const w = .1 + Math.max(0, Math.min(1, e.open || 0)) * .32, h = 1.32;
          for (const b of [w, -w]) capsule(S(.46, b, h - .17), S(.46, b, h + .17), .035 * k, .035 * k, () => rod, 'solid');
          if (w > .12) for (let b = -w + .06; b < w - .03; b += .05) capsule(S(.45, b, h - .14), S(.45, b, h + .14), .03 * k, .03 * k, () => paper, 'solid');
        },
      };
    },

    /* a sheep, standing or lying down */
    sheep(e) {
      const [x, y] = e.at, yaw = (e.facing || 0) * Math.PI / 180, lying = !!e.lying;
      const wool = col(e.wool, '#f2ecdf'), face = col(e.face, '#4a3f38'), P = local(x, y, yaw), z = lying ? .26 : .5;
      return {
        foot: circle(x, y, .45), solid: true, top: [x, y, z + .9],
        bake() {
          if (!lying) for (const [a, b] of [[.2, .12], [.2, -.12], [-.2, .12], [-.2, -.12]]) capsule(P(a, b, z - .1), P(a, b, 0), .05, .045, () => face, 'solid');
          capsule(P(-.24, 0, z), P(.16, 0, z), .27, .27, () => wool, 'rough');
          sphere(...P(-.04, 0, z + .13), .22, wool, 'rough');
          const hz = z + (lying ? .12 : .16);
          capsule(P(.34, 0, hz + .03), P(.5, 0, hz - .04), .11, .08, () => face, 'solid');
          for (const b of [.12, -.12]) sphere(...P(.33, b, hz + .06), .045, face, 'solid');
          castShadow(x, y, z * .6, .42);
        },
      };
    },

    /* a larger animal: kind 'ox' or 'donkey', standing or lying down */
    animal(e) {
      const kind = e.kind || 'donkey', yaw = (e.facing || 0) * Math.PI / 180, lying = !!e.lying, [x, y] = e.at, P = local(x, y, yaw);
      const ox = kind === 'ox', len = ox ? .62 : .46, r = ox ? .42 : .3, legH = ox ? .6 : .66;
      const hide = col(e.color, ox ? '#7a5a40' : '#8a8078'), light = col(e.muzzle, ox ? '#c9b49a' : '#d8d0c4'), dark = shade(hide, .7);
      const z = lying ? r * .92 : legH + r * .7, C = c => () => c;
      return {
        foot: circle(x, y, len + .3), solid: true, top: [x, y, z + r + 1.1],
        bake() {
          if (!lying) {
            for (const [a, b] of [[len * .8, r * .5], [len * .8, -r * .5], [-len * .8, r * .5], [-len * .8, -r * .5]])
              capsule(P(a, b, z - r * .4), P(a, b, 0), ox ? .1 : .07, ox ? .08 : .055, C(dark), 'solid');
          } else {
            for (const b of [r * .8, -r * .8]) capsule(P(len * .7, b, .1), P(len * 1.05, b, .1), .09, .08, C(dark), 'solid');
          }
          capsule(P(-len, 0, z), P(len, 0, z), r, r * .95, C(hide), 'solid');
          capsule(P(-len - .02, 0, z + .05), P(-len - .1, 0, z - (lying ? .2 : .45)), .04, .035, C(dark), 'solid'); // tail
          if (ox) {
            const hz = z + (lying ? .22 : .02);
            capsule(P(len + .05, 0, z + .05), P(len + .32, 0, hz), r * .7, r * .55, C(hide), 'solid');
            capsule(P(len + .36, 0, hz + .04), P(len + .58, 0, hz - .16), .2, .15, C(hide), 'solid');
            sphere(...P(len + .62, 0, hz - .19), .12, light, 'solid');
            for (const s of [1, -1]) capsule(P(len + .36, s * .12, hz + .2), P(len + .32, s * .32, hz + .32), .04, .03, C(col('#d8ccb0')), 'solid');
          } else {
            const hz = z + (lying ? .45 : .5);
            capsule(P(len * .85, 0, z + .1), P(len + .28, 0, hz), .16, .13, C(hide), 'solid');
            capsule(P(len + .3, 0, hz + .04), P(len + .56, 0, hz - .2), .14, .1, C(hide), 'solid');
            sphere(...P(len + .58, 0, hz - .22), .09, light, 'solid');
            for (const s of [1, -1]) capsule(P(len + .24, s * .07, hz + .12), P(len + .16, s * .11, hz + .48), .05, .035, C(hide), 'solid');
            capsule(P(len * .6, 0, z + r * .9), P(len + .2, 0, hz + .12), .04, .04, C(dark), 'solid'); // mane
          }
          for (let a = -len; a <= len; a += .25) castShadow(...P(a, 0, z * .7), r * .9);
        },
      };
    },

    /* a small camp fire: a ring of stones, crossed sticks and a flame that flickers */
    fire(e) {
      const [x, y] = e.at, stone = col(e.stone, '#8a8680'), wood = col(e.wood, '#5c4433');
      return {
        foot: circle(x, y, .55), solid: true, top: [x, y, 1.3],
        bake() {
          for (let n = 0; n < 9; n++) { const a = n / 9 * 6.283; sphere(x + Math.cos(a) * .48, y + Math.sin(a) * .48, .04, .13, shade(stone, .85 + hash(n, 4) * .3), 'rough'); }
          capsule([x - .32, y - .1, .08], [x + .3, y + .12, .12], .07, .07, () => wood, 'rough');
          capsule([x - .05, y - .32, .1], [x + .08, y + .3, .08], .07, .07, () => wood, 'rough');
        },
        paint(t) {
          const f = Math.floor(t * 8); // stepped flicker, like the wind
          glowDot(x, y, .12, .24, [196, 72, 40]);
          for (let n = 0; n < 4; n++) {
            const h = .2 + n * .12 + hash(f, n) * .07;
            glowDot(x + (hash(n, f) - .5) * .12, y + (hash(f, n + 9) - .5) * .12, h, .19 - n * .04,
              n === 0 ? [234, 108, 46] : n < 3 ? [255, 168, 72] : [255, 228, 156]);
          }
        },
      };
    },

    /* a clay oil lamp, on a post (height) or on the ground (height 0) */
    lamp(e) {
      const [x, y] = e.at, h = e.height == null ? 1.3 : e.height, stand = col(e.stand, '#6e5440'), clay = col(e.clay, '#a8724c');
      // post: false sets it on whatever is at that height (a niche, a table); movable: true draws it every frame, so
      // a scene can take it away (`taken`) or put it out (`lit: false`)
      const post = e.post ?? h > .1;
      return {
        foot: circle(x, y, .25), solid: e.solid ?? post, top: [x, y, h + .9],
        bake() {
          if (post) { box(x - .1, y - .1, 0, x + .1, y + .1, h, stand, x * 3 + y); shadowOf(rect(x - .1, y - .1, x + .1, y + .1), 0, h); }
          if (!e.movable) sphere(x, y, h + .06, .12, clay, 'solid');
        },
        paint(t) {
          if (e.taken) return;
          if (e.movable) sphere(x, y, h + .06, .12, clay, 'solid');
          if (e.lit === false) return;
          const j = hash(Math.floor(t * 6), x);
          glowDot(x + .1, y - .02, h + .22 + j * .03, .07, [255, 196, 104]);
          glowDot(x + .1, y - .02, h + .3 + j * .04, .04, [255, 236, 186]);
        },
      };
    },

    /* ---------- a house: furniture and things of a first-century home ---------- */

    /* a clay storage jar: a round belly, a narrow neck and a lip */
    jar(e) {
      const [x, y] = e.at, h = e.height || 1, r = e.r || h * .3, c = col(e.color, '#b07a50'), dark = shade(c, .78), C = k => () => k;
      return {
        foot: circle(x, y, r * .9), solid: true, top: [x, y, h + .6],
        bake() {
          capsule([x, y, r * .5], [x, y, h * .55], r * .6, r, C(c));
          capsule([x, y, h * .55], [x, y, h * .82], r, r * .42, C(c));
          capsule([x, y, h * .82], [x, y, h * .97], r * .36, r * .42, C(dark), 'solid');
          if (e.handles) for (const s of [1, -1]) sphere(x + s * r * .66, y - s * r * .66, h * .7, r * .16, shade(c, .9), 'solid');
          for (let z = .2; z < h; z += .25) castShadow(x, y, z, r * .8);
        },
      };
    },

    /* a round woven basket, empty or holding wool, grain or bread (`fill`) */
    basket(e) {
      const [x, y] = e.at, r = e.r || .32, h = e.height || .3, c = col(e.color, '#b8965c'), alt = shade(c, .82);
      const fill = e.fill ? col({ wool: '#ece4d4', grain: '#d6b46a', bread: '#c08a52', flour: '#efe8d8' }[e.fill] || e.fill) : null;
      return {
        foot: circle(x, y, r), solid: true, top: [x, y, h + .7],
        bake() {
          for (let z = .06, row = 0; z < h; z += .07, row++) for (let k = 0; k < 14; k++) {
            const a = (k + row * .5) / 14 * 6.283, rr = r * (.82 + z / h * .18);
            sphere(x + Math.cos(a) * rr, y + Math.sin(a) * rr, z, .075, (k + row) % 2 ? c : alt, 'solid');
          }
          if (fill) for (let k = 0; k < 7; k++) {
            const a = k * 2.4, d = k ? r * .45 : 0;
            sphere(x + Math.cos(a) * d, y + Math.sin(a) * d, h - .06, r * .42, fill, e.fill === 'wool' ? 'rough' : undefined);
          }
          if (e.spindle) capsule([x - r * .2, y + r * .1, h - .05], [x + r * .5, y - r * .7, h + .45], .025, .02, () => col('#8a6a48'), 'solid');
          castShadow(x, y, h * .5, r);
        },
      };
    },

    /* a woven mat on the floor: walk on it. `rolled: true` rolls it up against a wall */
    mat(e) {
      const f = rect(e.from[0], e.from[1], e.to[0], e.to[1]), c = col(e.color, '#b89a62'), s = col(e.stripe, '#8e6a44');
      const alongX = f.x1 - f.x0 >= f.y1 - f.y0;
      if (e.rolled) {
        const r = Math.min(f.x1 - f.x0, f.y1 - f.y0) / 2, [mx, my] = mid(f);
        const a = alongX ? [f.x0 + r, my, r] : [mx, f.y0 + r, r], b = alongX ? [f.x1 - r, my, r] : [mx, f.y1 - r, r];
        return {
          foot: f, solid: true, top: [mx, my, 2 * r + .6],
          bake() { capsule(a, b, r, r, z => (Math.floor(z * 14) % 2 ? c : s), 'solid'); for (let k = 0; k <= 4; k++) castShadow(lerp(a[0], b[0], k / 4), lerp(a[1], b[1], k / 4), r, r); },
        };
      }
      return {
        foot: f, solid: false, top: [...mid(f), .8],
        bake() {
          let n = 0;
          for (let a = alongX ? f.x0 : f.y0; a < (alongX ? f.x1 : f.y1) - .01; a += .22, n++) {
            const a1 = Math.min(a + .22, alongX ? f.x1 : f.y1), cc = n % 4 === 1 ? s : c;
            if (alongX) box(a, f.y0, 0, a1, f.y1, .04, cc, n); else box(f.x0, a, 0, f.x1, a1, .04, cc, n);
          }
        },
      };
    },

    /* a low bed: a wooden frame on short legs, a mattress, a blanket and a pillow at the `head` end ('-x' or '-y') */
    bed(e) {
      const f = rect(e.from[0], e.from[1], e.to[0], e.to[1]), h = e.height || .4, wood = col(e.wood, '#7a5a3e');
      const cloth = col(e.cloth, '#e6dccb'), blanket = col(e.blanket, '#8a5a48'), headX = (e.head || '-x') === '-x';
      return {
        foot: f, solid: true, top: [...mid(f), h + .8],
        bake() {
          for (const [px, py] of [[f.x0, f.y0], [f.x1, f.y0], [f.x0, f.y1], [f.x1, f.y1]]) {
            const qx = px + (px > f.x0 ? -.1 : .1), qy = py + (py > f.y0 ? -.1 : .1);
            box(qx - .06, qy - .06, 0, qx + .06, qy + .06, h - .1, wood, px + py);
          }
          box(f.x0, f.y0, h - .14, f.x1, f.y1, h, wood, 2);
          box(f.x0 + .06, f.y0 + .06, h, f.x1 - .06, f.y1 - .06, h + .14, cloth, 3);
          if (headX) {
            box(f.x0 + .7, f.y0 + .04, h + .1, f.x1 - .04, f.y1 - .04, h + .2, blanket, 4);
            capsule([f.x0 + .3, f.y0 + .3, h + .22], [f.x0 + .3, f.y1 - .3, h + .22], .13, .13, () => cloth, 'solid');
          } else {
            box(f.x0 + .04, f.y0 + .7, h + .1, f.x1 - .04, f.y1 - .04, h + .2, blanket, 4);
            capsule([f.x0 + .3, f.y0 + .3, h + .22], [f.x1 - .3, f.y0 + .3, h + .22], .13, .13, () => cloth, 'solid');
          }
          shadowOf(f, .1, h);
        },
      };
    },

    /* an upright loom leaning on a wall: two posts and a beam, the woven cloth hanging from the beam, the warp
       threads below it, a row of clay weights pulling them straight. `along` the wall ('x' or 'y'); `at` is the
       middle of its foot on the floor, `out` (1 or -1) the side of the wall the room is on */
    loom(e) {
      const [x, y] = e.at, alongX = (e.along || 'x') === 'x', w = e.width || 1.8, h = e.height || 2.4, lean = .45;
      const out = e.out || 1, wood = col(e.wood, '#7a5a3e'), cloth = col(e.cloth, '#b8a07a'), band = col(e.band, '#7a4a44');
      const warp = col(e.warp, '#e8dfca'), weight = col(e.weight, '#9a8470');
      // a along the loom, d out from the wall, z up; the frame leans back against the wall
      const Q = (a, z, d = lean * (1 - z / h)) => alongX ? [x + a, y + out * d, z] : [x + out * d, y + a, z];
      const f = alongX ? rect(x - w / 2 - .1, y, x + w / 2 + .1, y + out * (lean + .15)) : rect(x, y - w / 2 - .1, x + out * (lean + .15), y + w / 2 + .1);
      return {
        foot: f, solid: true, top: [x, y, h + .7],
        bake() {
          for (const s of [-1, 1]) capsule(Q(s * w / 2, 0), Q(s * w / 2, h), .07, .06, () => wood, 'solid');
          capsule(Q(-w / 2 - .12, h - .08), Q(w / 2 + .12, h - .08), .08, .08, () => wood, 'solid');
          // the cloth so far: woven from the top beam down, with a coloured band
          const top = h - .2, cz = h - .95;
          for (let z = cz; z <= top; z += .035) for (let a = -w / 2 + .1; a <= w / 2 - .1; a += .035) {
            const k = (Math.abs(z - (top - .25)) < .07 ? band : cloth);
            plot(...Q(a, z, lean * (1 - z / h) + .01), rampOf(k)[clamp(Math.floor(2.6 + (hash(a * 30, z * 30) - .5) * 1.2), 0, 4)]);
          }
          // warp threads, then the weights they hang from, and the shed rod across them
          for (let a = -w / 2 + .14; a <= w / 2 - .14; a += .09) {
            capsule(Q(a, cz), Q(a, .5), .012, .012, () => warp, 'solid');
          }
          for (let a = -w / 2 + .2; a <= w / 2 - .2; a += .2) sphere(...Q(a, .42, lean * (1 - .42 / h) + .02), .07, weight, 'solid');
          capsule(Q(-w / 2, 1.2), Q(w / 2, 1.2), .03, .03, () => wood, 'solid');
          for (let z = .3; z < h; z += .4) castShadow(...Q(0, z), .3);
        },
      };
    },

    /* a hand mill: a broad lower stone and an upper stone with a peg to turn it; `turning` turns it, and a little
       flour lies beside it */
    quern(e) {
      const [x, y] = e.at, r = e.r || .3, stone = col(e.color, '#8e8a82'), upper = shade(stone, 1.08), wood = col('#6e5038');
      return {
        foot: circle(x, y, r + .05), solid: true, top: [x, y, .9],
        bake() {
          capsule([x, y, .06], [x, y, .14], r + .07, r + .07, () => stone, 'solid');
          sphere(x + r + .12, y + .1, .03, .12, col('#e8e0d0'), 'solid'); // flour
          castShadow(x, y, .15, r + .05);
        },
        paint(t) {
          capsule([x, y, .24], [x, y, .3], r, r, () => upper, 'solid');
          const a = e.turning ? Math.floor(t * 10) / 10 * 4 : .7;
          capsule([x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, .34], [x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, .5], .04, .035, () => wood, 'solid');
        },
      };
    },

    /* a clay oven (a tabun): a low dome with an opening at the front, embers glowing in it when `lit` */
    oven(e) {
      const [x, y] = e.at, r = e.r || .6, clay = col(e.color, '#a8744e'), dark = col('#3a2a22'), wood = col('#6a4c36');
      const fx = r * .62, fy = r * .62; // the opening faces the viewer
      return {
        foot: circle(x, y, r), solid: true, top: [x, y, r + 1],
        bake() {
          capsule([x, y, .05], [x, y, r * .5], r, r * .8, () => clay, 'rough');
          sphere(x, y, r * .78, r * .5, clay, 'rough');
          sphere(x + fx, y + fy, r * .28, r * .26, dark, 'solid');
          capsule([x + r + .1, y - r * .6, .06], [x + r + .5, y - r * .3, .06], .05, .05, () => wood, 'rough'); // firewood
          capsule([x + r + .15, y - r * .4, .14], [x + r + .55, y - r * .7, .12], .05, .05, () => wood, 'rough');
          for (let z = .2; z < r; z += .2) castShadow(x, y, z, r * .8);
        },
        paint(t) {
          if (!e.lit) return;
          const f = Math.floor(t * 5);
          glowDot(x + fx * 1.08, y + fy * 1.08, r * .22, r * .14, hash(f, 2) > .5 ? [214, 96, 44] : [236, 128, 56]);
        },
      };
    },

    /* a low table, with bowls and a loaf on it unless `things: false` */
    lowtable(e) {
      const f = rect(e.from[0], e.from[1], e.to[0], e.to[1]), h = e.height || .45, wood = col(e.wood, '#8a6a48');
      const clay = col('#b4825a'), bread = col('#c49660');
      return {
        foot: f, solid: true, top: [...mid(f), h + .8],
        bake() {
          for (const [px, py] of [[f.x0, f.y0], [f.x1, f.y0], [f.x0, f.y1], [f.x1, f.y1]]) {
            const qx = px + (px > f.x0 ? -.12 : .12), qy = py + (py > f.y0 ? -.12 : .12);
            box(qx - .06, qy - .06, 0, qx + .06, qy + .06, h - .08, wood, px * 2 + py);
          }
          box(f.x0, f.y0, h - .08, f.x1, f.y1, h, wood, 5);
          if (e.things !== false) {
            const [mx, my] = mid(f);
            capsule([mx - .25, my - .1, h + .03], [mx - .25, my - .1, h + .1], .17, .2, () => clay, 'solid');
            capsule([mx + .25, my + .15, h + .03], [mx + .25, my + .15, h + .08], .13, .15, () => shade(clay, .9), 'solid');
            sphere(mx + .1, my - .25, h + .08, .14, bread, 'solid');
          }
          shadowOf(f, .1, h);
        },
      };
    },

    /* a wooden ladder leaning on a wall, up to the roof: `at` its foot, `along` the wall, `out` the room's side */
    ladder(e) {
      const [x, y] = e.at, alongX = (e.along || 'x') === 'x', h = e.height || 3, out = e.out || 1, wood = col(e.wood, '#7a5a3e'), lean = .8;
      const Q = (a, z) => alongX ? [x + a, y + out * lean * (1 - z / h), z] : [x + out * lean * (1 - z / h), y + a, z];
      const f = alongX ? rect(x - .35, y, x + .35, y + out * (lean + .1)) : rect(x, y - .35, x + out * (lean + .1), y + .35);
      return {
        foot: f, solid: true, top: [x, y, h + .5],
        bake() {
          for (const s of [-.25, .25]) capsule(Q(s, 0), Q(s, h + .2), .04, .04, () => wood, 'solid');
          for (let z = .35; z < h; z += .38) capsule(Q(-.25, z), Q(.25, z), .03, .03, () => wood, 'solid');
          for (let z = .3; z < h; z += .5) castShadow(...Q(0, z), .15);
        },
      };
    },

    /* a wooden manger on crossed legs, with hay, and the child wrapped in swaddling clothes (Luke 2:7) */
    manger(e) {
      const [x, y] = e.at, alongX = (e.along || 'x') === 'x', L = e.length || 1.5, D = e.width || .75, h = e.height || .8;
      const wood = col(e.wood, '#8a6a4a'), hay = col(e.hay, '#d2b066'), cloth = col(e.cloth, '#efe8da'), skin = col(e.skin, '#d8a888');
      const f = alongX ? rect(x - L / 2, y - D / 2, x + L / 2, y + D / 2) : rect(x - D / 2, y - L / 2, x + D / 2, y + L / 2);
      const Q = (a, b, z) => alongX ? [x + a, y + b, z] : [x + b, y + a, z]; // a along, b across
      const slab = (a0, b0, z0, a1, b1, z1, c, s) => {
        const p = Q(a0, b0), q = Q(a1, b1);
        box(Math.min(p[0], q[0]), Math.min(p[1], q[1]), z0, Math.max(p[0], q[0]), Math.max(p[1], q[1]), z1, c, s);
      };
      return {
        foot: f, solid: true, top: [x, y, h + 1],
        bake() {
          for (const a of [-L / 2 + .12, L / 2 - .12]) {
            capsule(Q(a, -D / 2 - .1, 0), Q(a, D / 2 - .14, h - .12), .05, .05, () => wood, 'solid');
            capsule(Q(a, D / 2 + .1, 0), Q(a, -D / 2 + .14, h - .12), .05, .05, () => wood, 'solid');
          }
          slab(-L / 2, -D / 2, h - .2, L / 2, D / 2, h - .12, wood, 1);
          slab(-L / 2, -D / 2, h - .2, L / 2, -D / 2 + .06, h + .12, wood, 2);
          slab(-L / 2, D / 2 - .06, h - .2, L / 2, D / 2, h + .12, wood, 3);
          slab(-L / 2, -D / 2, h - .2, -L / 2 + .06, D / 2, h + .12, wood, 4);
          slab(L / 2 - .06, -D / 2, h - .2, L / 2, D / 2, h + .12, wood, 5);
          for (let n = 0; n < 18; n++) sphere(...Q((hash(n, 1) - .5) * (L - .25), (hash(n, 2) - .5) * (D - .2), h - .02), .09 + hash(n, 3) * .05, hay, 'rough');
          capsule(Q(-.3, 0, h + .12), Q(.1, 0, h + .14), .14, .13, () => cloth, 'solid');
          sphere(...Q(.25, 0, h + .17), .1, skin, 'solid');
          shadowOf(f, .2, h);
        },
      };
    },

    /* a straight wall along x or y: boards (a stable), stone blocks, or gold carved with palm trees, open flowers
       and cherubim (the temple, 1 Kings 6:29–30) */
    wall(e) {
      const [ax, ay] = e.from, [bx, by] = e.to, h = e.height || 3;
      const c = col(e.color, { stone: '#bdb29c', gold: '#b08a3e', plaster: '#e4d8c0', rubble: '#a99a82' }[e.style] || '#7d6248');
      const alongX = Math.abs(bx - ax) >= Math.abs(by - ay), lo = alongX ? Math.min(ax, bx) : Math.min(ay, by), hi = alongX ? Math.max(ax, bx) : Math.max(ay, by);
      const line = alongX ? ay : ax, t = e.thick || .24;
      // which side is outdoors: the far side for a wall on a back edge, unless `outside` says (-1 or 1)
      const outside = e.outside || (line <= 0 ? -1 : 1);
      const rough = e.style === 'plaster' ? .4 : 1.3;
      const span = (a0, a1, z0, z1, cc, seed, out = 0) => alongX ? box(a0, line - t / 2 - out, z0, a1, line + t / 2 + out, z1, cc, seed, rough)
        : box(line - t / 2 - out, a0, z0, line + t / 2 + out, a1, z1, cc, seed, rough);
      // a slab from depth d0 to d1 across the wall (0 is the outdoor face, t the room's)
      const layer = (a0, a1, d0, d1, z0, z1, cc, seed) => {
        const p = line + outside * (t / 2 - d0), q = line + outside * (t / 2 - d1);
        if (alongX) box(a0, Math.min(p, q), z0, a1, Math.max(p, q), z1, cc, seed); else box(Math.min(p, q), a0, z0, Math.max(p, q), a1, z1, cc, seed);
      };
      const f = alongX ? rect(lo, line - t / 2, hi, line + t / 2) : rect(line - t / 2, lo, line + t / 2, hi);
      // openings: { kind: 'window' | 'door' | 'niche', at (where it starts along the wall), width, sill, height }
      const holes = (e.openings || []).map(o => {
        const kind = o.kind || (o.sill === 0 ? 'door' : 'window'), sill = o.sill ?? { door: 0, niche: 1.1, window: 1.3 }[kind];
        const width = o.width || { door: 1.2, niche: .5, window: .8 }[kind], height = o.height || { door: 2.1, niche: .5, window: .9 }[kind];
        return { ...o, kind, a0: o.at, a1: o.at + width, z0: sill, z1: Math.min(h, sill + height) }; // no higher than the wall
      });
      // the parts of a block of wall that are not openings
      const pieces = (a0, a1, z0, z1) => {
        let out = [[a0, a1, z0, z1]];
        for (const o of holes) {
          const next = [];
          for (const [b0, b1, c0, c1] of out) {
            if (o.a1 <= b0 || o.a0 >= b1 || o.z1 <= c0 || o.z0 >= c1) { next.push([b0, b1, c0, c1]); continue; }
            if (o.a0 > b0) next.push([b0, o.a0, c0, c1]);
            if (o.a1 < b1) next.push([o.a1, b1, c0, c1]);
            const m0 = Math.max(b0, o.a0), m1 = Math.min(b1, o.a1);
            if (o.z0 > c0) next.push([m0, m1, c0, o.z0]);
            if (o.z1 < c1) next.push([m0, m1, o.z1, c1]);
          }
          out = next;
        }
        return out.filter(([b0, b1, c0, c1]) => b1 - b0 > .01 && c1 - c0 > .01);
      };
      const block = (a0, a1, z0, z1, cc, seed, out = 0) => { for (const [b0, b1, c0, c1] of pieces(a0, a1, z0, z1)) span(b0, b1, c0, c1, cc, seed, out); };
      const P = (a, z, d) => { const o = line + outside * (t / 2 - d); return alongX ? [a, o, z] : [o, a, z]; };
      const wood = col(e.wood, '#6e5038'), sky = col(e.sky, '#f6e9c8');
      // windows (and doors with `beam: true`) let daylight in: tableau.js reads these when the scene has a sun
      const windows = holes.filter(o => o.kind === 'window' ? o.beam !== false : o.kind === 'door' && o.beam).map(o => ({
        id: o.id, on: o.on, quad: [P(o.a0, o.z0, t), P(o.a1, o.z0, t), P(o.a1, o.z1, t), P(o.a0, o.z1, t)],
        normal: alongX ? [0, -outside] : [-outside, 0],
      }));
      // what you walk around: the wall in pieces, with a gap at each open doorway
      const gaps = holes.filter(o => o.kind === 'door' && !o.shut).sort((p, q) => p.a0 - q.a0);
      const feet = [];
      let from = lo;
      for (const o of [...gaps, { a0: hi, a1: hi }]) {
        if (o.a0 > from + .01) feet.push(alongX ? rect(from, line - t / 2, o.a0, line + t / 2) : rect(line - t / 2, from, line + t / 2, o.a0));
        from = Math.max(from, o.a1);
      }
      return {
        foot: f, feet, solid: true, top: [...mid(f), h + .6], windows,
        bake() {
          if (e.style === 'gold') {
            span(lo, hi, 0, h, c, line);
            carve(alongX, line + (line <= 0 ? t / 2 : -t / 2), lo, hi, h, c, alongX ? 2.1 : 1.6, e.motifs !== false);
          } else if (e.style === 'stone') {
            for (let z = 0, row = 0; z < h - .01; z += .5, row++) {
              for (let a = lo - (row % 2) * .55; a < hi; a += 1.1) {
                block(Math.max(lo, a + .02), Math.min(hi, a + 1.08), z + .02, Math.min(h, z + .5), shade(c, .9 + hash(a, z) * .18), a + z);
              }
            }
          } else if (e.style === 'plaster') {
            // smooth lime plaster, a little uneven, with a darker band along the foot where it meets the floor
            block(lo, hi, 0, h, c, line * 3);
            block(lo, hi, 0, .28, shade(c, .8), 4, .015);
          } else if (e.style === 'rubble') {
            // rough fieldstones of every size in a mud mortar, the courses a little uneven
            block(lo, hi, 0, h, shade(c, .72), 2);
            for (let z = 0, row = 0; z < h - .05; row++) {
              const ch = .26 + hash(row, 3) * .14;
              for (let a = lo + hash(row, 9) * .3 - .3; a < hi; ) {
                const len = .3 + hash(a * 7, row) * .5;
                block(Math.max(lo, a + .03), Math.min(hi, a + len - .03), z + .03, Math.min(h, z + ch - .02),
                  shade(c, .84 + hash(a, row + 5) * .3), a + row, .01 + hash(row, a) * .025);
                a += len;
              }
              z += ch;
            }
          } else {
            for (let a = lo; a < hi - .05; a += .5) block(a, Math.min(hi, a + .47), 0, h - .02 - hash(a, 2) * .08, shade(c, .84 + hash(a, 1) * .26), a * 3);
            block(lo, hi, h - .4, h - .2, shade(c, .8), 9, .04);
          }
          for (const o of holes) {
            const w = o.a1 - o.a0, sh = o.z1 - o.z0;
            if (o.kind === 'niche') {
              // a recess in the wall: a darker back, half the wall deep
              layer(o.a0, o.a1, 0, t * .5, o.z0, o.z1, shade(c, .62), 7);
              continue;
            }
            if (o.shut) {
              // a door that is shut: upright planks filling the doorway
              for (let a = o.a0, n = 0; a < o.a1 - .01; a += .3, n++) layer(a, Math.min(o.a1, a + .29), t * .3, t * .7, 0, o.z1, shade(wood, .92 + hash(n, 4) * .2), n);
              layer(o.a0, o.a1, t * .3, t * .76, o.z1 * .25, o.z1 * .25 + .1, shade(wood, .8), 12);
              layer(o.a0, o.a1, t * .3, t * .76, o.z1 * .75, o.z1 * .75 + .1, shade(wood, .8), 13);
            }
            // what shows through: daylight (it gives light, so the night or the room's shade doesn't darken it)
            else if (o.fill !== false) glowing(() => layer(o.a0, o.a1, 0, .02, o.z0, o.z1, o.sky ? col(o.sky) : sky, 5));
            if (o.z1 < h - .1) layer(o.a0 - .14, o.a1 + .14, -.02, t + .04, o.z1, o.z1 + .16, wood, 6); // a wooden lintel
            if (o.kind === 'window') {
              layer(o.a0 - .06, o.a1 + .06, t * .2, t + .06, o.z0 - .06, o.z0, shade(c, .9), 8); // the sill
              // a lattice of wooden bars, as small houses had before glass
              if (o.lattice !== false) for (let k = 1; k < Math.round(w / .26); k++) {
                const a = o.a0 + k * w / Math.round(w / .26);
                layer(a - .03, a + .03, t * .35, t * .55, o.z0, o.z1, wood, 9);
              }
              if (o.lattice !== false && sh > .7) layer(o.a0, o.a1, t * .35, t * .55, o.z0 + sh / 2 - .03, o.z0 + sh / 2 + .03, wood, 10);
            } else if (o.threshold !== false) {
              layer(o.a0, o.a1, -.04, t + .06, 0, .06, shade(c, .78), 11);
            }
          }
          shadowOf(f, 0, h);
        },
      };
    },

    /* a low dry-stone wall, like a sheepfold */
    stones(e) {
      const [ax, ay] = e.from, [bx, by] = e.to, c = col(e.color, '#8d8a84');
      const alongX = Math.abs(bx - ax) >= Math.abs(by - ay), lo = alongX ? Math.min(ax, bx) : Math.min(ay, by), hi = alongX ? Math.max(ax, bx) : Math.max(ay, by);
      const line = alongX ? ay : ax, at = (a, b) => alongX ? [a, line + b] : [line + b, a];
      const f = alongX ? rect(lo, line - .3, hi, line + .3) : rect(line - .3, lo, line + .3, hi);
      return {
        foot: f, solid: true, top: [...mid(f), 1.2],
        bake() {
          for (let course = 0; course < 2; course++) for (let a = lo + course * .17; a <= hi; a += .34) {
            const [px, py] = at(a + (hash(a, course) - .5) * .08, (hash(course, a) - .5) * .1), r = .17 + hash(a, 7) * .05;
            sphere(px, py, .14 + course * .27, r, shade(c, .82 + hash(a, course + 3) * .32), 'rough');
            castShadow(px, py, .2 + course * .27, r);
          }
        },
      };
    },

    /* a boulder half sunk in the ground */
    rock(e) {
      const [x, y] = e.at, r = e.r || .5, c = col(e.color, '#86827c');
      return {
        foot: circle(x, y, r * .9), solid: true, top: [x, y, r + .7],
        bake() {
          sphere(x, y, r * .25, r, c, 'rough');
          sphere(x + r * .7, y + r * .3, r * .1, r * .55, shade(c, .92), 'rough');
          castShadow(x, y, r * .5, r);
        },
      };
    },

    /* the altar of incense, overlaid with gold, with a horn at each corner (Exodus 30:1–3) */
    altar(e) {
      const [x, y] = e.at, s = (e.size || .8) / 2, h = e.height || 1.5, gold = col(e.gold, '#c9a24a'), smoke = col('#d9d4de');
      const f = rect(x - s, y - s, x + s, y + s);
      return {
        foot: f, solid: true, top: [x, y, h + .8],
        bake() {
          box(x - s, y - s, 0, x + s, y + s, h - .14, gold, 3);
          box(x - s - .05, y - s - .05, h - .14, x + s + .05, y + s + .05, h, shade(gold, 1.08), 4);
          for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sphere(x + dx * s, y + dy * s, h + .07, .07, gold, 'gloss');
          shadowOf(f, 0, h);
        },
        paint(t) {
          // unlit: only a few faint, dark embers on top; lit (`burning`): glowing coals and rising smoke
          if (!e.burning) {
            for (const [dx, dy, k] of [[-.08, .05, 0], [.07, -.04, 1], [.02, .1, 2]]) {
              const pulse = .75 + .25 * hash(k, Math.floor(t * 1.5 + k));
              glowDot(x + dx, y + dy, h + .02, .04, [92 * pulse, 24 * pulse, 16 * pulse]);
            }
            return;
          }
          glowDot(x, y, h + .02, .16, [206, 82, 44]);
          // incense smoke: puffs rise, drift and thin out
          for (let n = 0; n < 16; n++) {
            const ph = (t * .28 + n / 16) % 1;
            if (hash(n, Math.floor(t * 3 + n)) < ph * .8) continue;
            sphere(x + Math.sin(ph * 5 + n) * .22 * ph, y - ph * .4, h + .2 + ph * 2.8, .06 + ph * .12, smoke, 'solid');
          }
        },
      };
    },

    /* the golden lampstand: a shaft, three branches on each side, seven lamps (Exodus 25:31–37) */
    lampstand(e) {
      const [x, y] = e.at, h = e.height || 1.7, gold = col(e.gold, '#c9a24a'), alongX = (e.along || 'y') === 'x';
      const Q = (a, z) => alongX ? [x + a, y, z] : [x, y + a, z], g = () => gold;
      return {
        foot: circle(x, y, .45), solid: true, top: [x, y, h + .9],
        bake() {
          capsule([x, y, 0], [x, y, .12], .26, .2, g, 'solid');
          capsule([x, y, .1], [x, y, h], .06, .05, g, 'solid');
          for (let n = 1; n <= 3; n++) for (const sd of [1, -1]) {
            const a = sd * n * .2, z0 = h - .25 - n * .2;
            capsule(Q(0, z0), Q(a, z0 + .05), .035, .035, g, 'solid');
            capsule(Q(a, z0 + .05), Q(a, h), .035, .035, g, 'solid');
          }
          for (let n = -3; n <= 3; n++) sphere(...Q(n * .2, h + .03), .055, gold, 'gloss');
          for (let z = .3; z < h; z += .4) castShadow(x, y, z, .12);
        },
        paint(t) {
          for (let n = -3; n <= 3; n++) {
            const j = hash(Math.floor(t * 6), n + x);
            glowDot(...Q(n * .2, h + .12 + j * .02), e.flame || .05, [255, 200, 110]);
          }
        },
      };
    },

    /* the table of showbread: a gold table with the loaves in two rows of six (Leviticus 24:5–6) */
    table(e) {
      const [x, y] = e.at, alongX = (e.along || 'x') === 'x', L = .95, D = .5, h = .7, gold = col(e.gold, '#c9a24a'), bread = col(e.bread, '#d9b98a');
      const f = alongX ? rect(x - L / 2, y - D / 2, x + L / 2, y + D / 2) : rect(x - D / 2, y - L / 2, x + D / 2, y + L / 2);
      return {
        foot: f, solid: true, top: [x, y, h + 1],
        bake() {
          for (const [px, py] of [[f.x0, f.y0], [f.x1, f.y0], [f.x0, f.y1], [f.x1, f.y1]]) capsule([px + (px > x ? -.05 : .05), py + (py > y ? -.05 : .05), 0], [px + (px > x ? -.05 : .05), py + (py > y ? -.05 : .05), h - .06], .04, .04, () => gold, 'solid');
          box(f.x0, f.y0, h - .08, f.x1, f.y1, h, gold, 6);
          for (const sd of [-.12, .12]) for (let n = 0; n < 6; n++) {
            const [px, py] = alongX ? [x + sd * 1.8, y] : [x, y + sd * 1.8];
            sphere(px, py, h + .05 + n * .07, .1, bread, 'solid');
          }
          shadowOf(f, .3, h);
        },
      };
    },

    /* the veil: a heavy hanging of blue, purple and scarlet along a wall (Exodus 26:31) */
    curtain(e) {
      const [ax, ay] = e.from, [bx, by] = e.to, h = e.height || 3, z0 = e.base || 0; // it hangs from h down to base
      const alongX = Math.abs(bx - ax) >= Math.abs(by - ay), lo = alongX ? Math.min(ax, bx) : Math.min(ay, by), hi = alongX ? Math.max(ax, bx) : Math.max(ay, by);
      const line = alongX ? ay : ax, out = line <= 0 ? 1 : -1;
      const colors = (e.colors || ['#4c3a74', '#38548e', '#8e3038', '#4c3a74']).map(c => col(c));
      const f = alongX ? rect(lo, line - .2, hi, line + .2) : rect(line - .2, lo, line + .2, hi);
      return {
        foot: f, solid: true, top: [...mid(f), h + .6],
        bake() {
          let n = 0;
          for (let a = lo; a < hi - .05; a += .3, n++) {
            const c = colors[Math.floor(n / 3) % colors.length], d = n % 2 ? .1 : .02, tone = n % 2 ? 1 : .86;
            const [x0, y0, x1, y1] = alongX ? [a, line + out * d, a + .3, line + out * (d + .08)] : [line + out * d, a, line + out * (d + .08), a + .3];
            box(Math.min(x0, x1), Math.min(y0, y1), z0, Math.max(x0, x1), Math.max(y0, y1), h, shade(c, tone), a);
          }
        },
      };
    },
  };

  /* a broad flight of steps that rises toward a back wall ('-y' or '-x'), with a landing at the top; not walkable */
  types.stairs = e => {
    const f = rect(e.from[0], e.from[1], e.to[0], e.to[1]), n = e.steps || 4, h = e.height || 1, landing = e.landing || .8;
    const c = col(e.color, '#b08a3e'), nose = shade(c, 1.3), riser = shade(c, .72), alongY = (e.up || '-y') === '-y';
    const back = alongY ? f.y0 : f.x0, front = alongY ? f.y1 : f.x1, tread = (front - back - landing) / n;
    // a slab from depth d0 to d1 (measured from the back wall), z0 to z1
    const slab = (d0, d1, z0, z1, cc, seed) => alongY ? box(f.x0, back + d0, z0, f.x1, back + d1, z1, cc, seed)
      : box(back + d0, f.y0, z0, back + d1, f.y1, z1, cc, seed);
    return {
      foot: f, solid: true, top: [alongY ? (f.x0 + f.x1) / 2 : back + landing / 2, alongY ? back + landing / 2 : (f.y0 + f.y1) / 2, h + .6],
      bake() {
        for (let k = n; k >= 0; k--) {
          const z = h * (n - k + 1) / (n + 1), d1 = k ? landing + k * tread : landing;
          slab(0, d1, 0, z, c, k * 5);
          slab(d1 - .02, d1, z - h / (n + 1) + .04, z - .06, riser, k * 5 + 2); // a darker riser under each tread
          slab(d1 - .08, d1, z - .06, z, nose, k * 5 + 1); // and a bright edge on it
        }
        shadowOf(f, 0, h);
      },
    };
  };

  /* the carved face of a gold wall: a plinth, a band of cherubim, a bead band, a band of palm trees and open
     flowers, and a cornice. raised(a, z) says what is carved at a point (a along the wall, z up, in tiles);
     the face is embossed from it, lit from the upper left, then shaded by the scene's lights like any surface */
  function raised(a, z, h) {
    if (z < .3) return .3;
    if (z < .4) return 0;
    if (z > h - .26) return .5; // cornice
    if (z > h - .42) return 0;
    if (z > 1.4 && z < 1.62) return z > 1.45 && z < 1.57 && Math.abs(a / .4 - Math.round(a / .4)) < .25 ? 1 : 0; // beads
    if (z <= 1.4) {
      // a cherub every 1.6 tiles: a body, a head, and two broad wings swept up and out
      const P = 1.6, u = a - (Math.floor(a / P) + .5) * P, w = z - .86, au = Math.abs(u);
      if (au < .14 && w > -.44 && w < .2) return 1;
      if (Math.hypot(u * .8, w - .36) < .15) return 1;
      if (au >= .14 && au < .7 && w > -.22 + (au - .14) * .6 && w < .14 + (au - .14) * .55) return 1;
      return 0;
    }
    // palm trees every 1.6 tiles, with an open flower between each pair
    const P = 1.6, u = a - (Math.floor(a / P) + .5) * P, top = h - .82;
    if (Math.abs(u) < .11 && z > 1.66 && z < top) return 1;
    const dz = z - top, r = Math.hypot(u, dz);
    if (r < .62) {
      const ang = Math.atan2(dz + r * r * .9, u); // the fronds droop at their ends
      for (const ray of [.3, 1.57, 2.84]) if (r * Math.abs(Math.sin(ang - ray)) < .1 && Math.cos(ang - ray) > 0) return 1;
      if (r < .14) return 1;
    }
    const fx = Math.abs(u) - P / 2, fz = z - (1.66 + top) / 2, fr = Math.hypot(fx, fz * 1.2);
    if (fr < .28) return fr < .1 || fr > .2 ? 1 : 0; // a ring with a boss
    return 0;
  }
  function carve(alongX, face, lo, hi, h, c, base, motifs) {
    const ramp = rampOf(c), step = .035, k = .1;
    for (let a = lo; a <= hi; a += step) for (let z = .02; z <= h; z += step) {
      const p = project(alongX ? a : face, alongX ? face : a, z), ix = p.sx | 0, iy = p.sy | 0;
      if (ix < 0 || iy < 0 || ix >= W || iy >= H) continue;
      const i = iy * W + ix, d = p.d + .002;
      if (d < zb[i]) continue;
      const s = alongX ? a - lo : hi - a; // read the pattern the same way along both walls
      const here = motifs ? raised(s, z, h) : 0, lit = here - (motifs ? raised(s - k, z + k, h) : 0);
      zb[i] = d;
      pix[i] = ramp[clamp(Math.floor(base + here * .9 + lit * 1.1 + (bayerAt(ix, iy) - .5) * .3), 0, 4)];
    }
  }

  /* ---------- the robed figure, shared by the person prop and a robed player ---------- */
  function robes(e) {
    const c = e.colors || {};
    return {
      robe: col(c.robe, '#8a7356'), belt: col(c.belt, '#5b4a3a'), mantle: col(c.mantle, '#b9a57e'),
      skin: col(c.skin, '#c08d68'), feet: col(c.feet, '#5a4636'), staff: col(c.staff, '#6b5137'),
    };
  }
  // a point in a thing's own frame: a forward, b to its left, z up
  function local(x, y, yaw) {
    const fx = Math.cos(yaw), fy = Math.sin(yaw);
    return (a, b, z) => [x + fx * a - fy * b, y + fy * a + fx * b, z];
  }
  const bakeAdd = (a, b, r0, r1, f) => {
    capsule(a, b, r0, r1, f, 'solid');
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .25));
    for (let k = 0; k <= n; k++) { const t = k / n; castShadow(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(r0, r1, t) * .9, 1, 0); }
  };
  // a long robe, a head cloth that covers the crown and falls to the shoulders, and no face: small and still.
  // pose: { z, scale, kneel 0..1, stance (walking swing), armR/armL (forward from hanging), bendR/bendL, inward, staff,
  //   helmet (a helmet with a crest, pal.crest, in place of the head cloth), hem (a shorter tunic, the legs below it) }
  function robed(px, py, yaw, pose, pal, add) {
    const fx = Math.cos(yaw), fy = Math.sin(yaw), base = pose.z || 0, k = pose.scale || 1;
    const P = (a, b, c) => [px + (fx * a - fy * b) * k, py + (fy * a + fx * b) * k, c * k + base];
    const A = (a, b, r0, r1, c) => add(a, b, r0 * k, r1 * k, () => c);
    const kneel = pose.kneel || 0, swing = pose.stance || 0;
    const shZ = lerp(1.34, .92, kneel), hemZ = pose.hem || .14;
    // a short tunic (`hem` above the default) shows the legs below it
    if (pose.hem && kneel < .5) for (const b of [.11, -.11]) A(P(.08 + swing * Math.sign(b), b, .1), P(.02, b, hemZ + .05), .075, .08, pal.skin);
    if (kneel < .5) {
      A(P(.08 + swing, .11, .06), P(.2 + swing, .11, .05), .07, .07, pal.feet);
      A(P(.08 - swing, -.11, .06), P(.2 - swing, -.11, .05), .07, .07, pal.feet);
    } else {
      A(P(-.12, 0, .18), P(.3, 0, .2), .26, .24, pal.robe); // the robe folded over the knees
    }
    A(P(swing * .25 - kneel * .14, 0, hemZ + kneel * .04), P(0, 0, shZ - .06), .34, .25, pal.robe);
    if (pal.belt) { const z = lerp(hemZ, shZ, .58), r = lerp(.34, .25, .6) + .02; A(P(0, 0, z), P(0, 0, z + .04), r, r, pal.belt); }
    const head = P(.03, 0, shZ + .3);
    A(head, head, .19, .19, pal.skin);
    if (pose.helmet) {
      // a helmet in place of the head cloth: a round cap, a short guard over the neck, a crest from front to back
      A(P(-.02, 0, shZ + .38), P(-.02, 0, shZ + .38), .2, .2, pal.mantle);
      A(P(-.1, 0, shZ + .28), P(-.14, 0, shZ + .16), .17, .15, pal.mantle);
      A(P(.08, 0, shZ + .58), P(-.16, 0, shZ + .56), .06, .05, pal.crest || pal.mantle);
    } else {
      A(P(-.04, 0, shZ + .36), P(-.04, 0, shZ + .36), .2, .2, pal.mantle);
      A(P(-.08, 0, shZ + .26), P(-.13, 0, shZ - .18), .19, .27, pal.mantle);
    }
    const arm = (side, a, bend) => {
      const sh = P(0, side * .3, shZ - .05), el = P(Math.sin(a) * .4, side * .34, shZ - .05 - Math.cos(a) * .4);
      const pull = (pose.inward || 0) * .24 * side, ex = Math.sin(a + bend) * .36, ez = Math.cos(a + bend) * .36;
      const hand = [el[0] + (fx * ex + fy * pull) * k, el[1] + (fy * ex - fx * pull) * k, el[2] - ez * k];
      A(sh, el, .11, .1, pal.robe);
      A(el, hand, .1, .085, pal.robe);
      A(hand, hand, .075, .075, pal.skin);
      return hand;
    };
    const hand = arm(1, pose.armR == null ? .1 : pose.armR, pose.bendR == null ? .15 : pose.bendR);
    arm(-1, pose.armL == null ? .1 : pose.armL, pose.bendL == null ? .15 : pose.bendL);
    if (pose.staff && pal.staff) {
      const [x, y] = hand, top = base + 2.05 * k, c1 = [x + fx * .12 * k, y + fy * .12 * k, top + .14 * k], c2 = [x + fx * .26 * k, y + fy * .26 * k, top + .02 * k];
      add([x, y, base], [x, y, top], .045 * k, .04 * k, () => pal.staff);
      add([x, y, top], c1, .04 * k, .04 * k, () => pal.staff);
      add(c1, c2, .04 * k, .04 * k, () => pal.staff);
    }
    return hand; // the right hand, where a carried lamp goes
  }

  return { types, col, shade, rect, circle, distance, nearest, robed };
})();
