'use strict';
// Parts (parts/): everything the scenes draw and reuse, each on its own. Behind the scenes, for sharing (Caleb,
// 2026-12-02). It shows every part, whatever day it is.
//
// Every part is drawn by the real runtime, so it always matches the scenes: a hidden frame (built here, through
// srcdoc, so no extra page is loaded or counted as a page view) runs engine.js, props.js and tableau.js on a
// one-part scene description that this file makes (a prop on a small floor, a figure in a pose, a light at night),
// and this file reads the picture off its canvas and crops it. The calendar's places and lamps are cut from the
// calendar itself (index.html, fetched and run in a hidden frame without its analytics tag, at a set date), using
// the building mask calendar.js keeps for its browser check (window.__calendar.placed).
//
// What's in the gallery comes from the scenes: each built day's scene.js is read (fetched and run on its own, so
// nothing leaks into this page), and its props, people, poses, lights and floors become the variants on the cards,
// with the days that use them. A few states no scene starts in (a lamp put out, a cold oven, the altar burning) and
// the life-tableaus props no advent scene uses are added by hand below.
(() => {
  const ROOT = '../';
  const ROOT_URL = new URL(ROOT, location.href).href;
  // the bundle's version, from this page's own stamped link (scripts/stamp-assets.mjs), for the frames' scripts
  const V = (document.querySelector('script[src*="parts.js"]').getAttribute('src').match(/\?v=(\w+)/) || [])[1];
  const ver = path => path + (V ? '?v=' + V : '');
  // the analytics tag calebsylvest.com adds to the pages it serves, taken out of a page run in a hidden frame
  const noAnalytics = html => html.replace(/<script[^>]*googletagmanager\.com[^>]*><\/script>/gi, '')
    .replace(/<script>(?:(?!<\/script>)[\s\S])*?(?:dataLayer|gtag\()(?:(?!<\/script>)[\s\S])*?<\/script>/gi, '');
  for (const a of document.querySelectorAll('a[data-keep]')) a.href = a.getAttribute('href') + (window.Advent ? Advent.search : '');
  const KEY = '#ff00ff';               // page colour of a transparent render: these pixels are cut out
  const NIGHT = '#131521';              // page colour of the night renders (lights)
  const FLOOR = '#8c8474';              // the plain floor a prop stands on
  const A = window.ADVENT;
  const grid = document.getElementById('grid'), status = document.getElementById('status');
  const search = document.getElementById('search'), filters = document.getElementById('filters');
  const CATS = { characters: 'Characters', props: 'Props', architecture: 'Architecture', light: 'Light', calendar: 'Calendar & markers' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clone = o => JSON.parse(JSON.stringify(o));
  const daysText = ds => ds.length ? 'Day ' + ds.join(', ') : 'no day yet';

  /* ---------- read the built scenes ---------- */
  async function scan() {
    const out = [];
    for (const d of A.days) {
      if (!d.scene) continue;
      const src = await fetch(ROOT + 'scenes/' + d.scene + '/scene.js').then(r => r.text());
      // run on its own: its top-level names stay in this function, and window.TABLEAU lands on a stand-in
      const T = new Function('window', 'matchMedia', 'document', src + '\n;return window.TABLEAU;')({}, matchMedia.bind(window), {});
      out.push({ day: d.day, id: d.scene, T, src, props: T.props || [], lights: (T.light && T.light.lights) || [] });
    }
    return out;
  }

  /* ---------- scene descriptions for one part ---------- */
  // a small floor round a footprint; the camera frames it (ground.rooms) at a fixed zoom, so sizes compare
  const floorAround = (x0, y0, x1, y1, m = .5) => [x0 - m, y0 - m, x1 + m, y1 + m];
  function scene({ props = [], floor = [-1.2, -1.2, 1.2, 1.2], ground, light = null, stars = 0, bg = KEY, player = null, hooks = [], zoom = 2, wallHeight = 3 }) {
    return {
      title: 'part',
      view: { zoom, wallHeight },
      page: { bg },
      stars,
      ground: ground || { base: 'flat', color: FLOOR, rooms: [floor] },
      light,
      // no figure: the player stands far off the picture (it is always drawn)
      player: player ? { style: 'robe', at: [0, 0], facing: 30, ...player } : { style: 'robe', at: [90, 90] },
      props,
      hooks,
    };
  }
  // a prop entry from a scene, moved to the middle (and a long run shortened to 4 tiles), for its own picture
  function centred(e) {
    e = clone(e);
    for (const k of ['id', 'label', 'labelReach', 'solid']) delete e[k];
    if (e.at) e.at = [0, 0, ...e.at.slice(2)];
    if (e.from && e.to) {
      const [ax, ay, az] = e.from, [bx, by, bz] = e.to, cx = (ax + bx) / 2, cy = (ay + by) / 2;
      const sx = Math.abs(bx - ax) > 5 ? 4 / Math.abs(bx - ax) : 1, sy = Math.abs(by - ay) > 5 ? 4 / Math.abs(by - ay) : 1;
      e.from = [(ax - cx) * sx, (ay - cy) * sy, ...(az == null ? [] : [az])];
      e.to = [(bx - cx) * sx, (by - cy) * sy, ...(bz == null ? [] : [bz])];
    }
    return e;
  }
  function footprint(e) {
    if (e.from && e.to) return floorAround(Math.min(e.from[0], e.to[0]), Math.min(e.from[1], e.to[1]), Math.max(e.from[0], e.to[0]), Math.max(e.from[1], e.to[1]), .6);
    const r = e.type === 'tree' ? 1.8 * (e.scale || 1) : e.type === 'animal' ? 1.4 : e.r ? e.r + .7 : 1;
    return [-r, -r, r, r];
  }
  // a short name for a variant, from the fields that set it apart
  const NOTE = ['kind', 'fill', 'pose', 'lying', 'rolled', 'spindle', 'handles', 'lit', 'post', 'burning', 'turning', 'things', 'height', 'r', 'scale', 'steps', 'color'];
  function describe(e, label) {
    if (label) return label;
    const bits = NOTE.filter(k => e[k] !== undefined).map(k => typeof e[k] === 'boolean' ? (e[k] ? k : 'not ' + k) : k === 'height' || k === 'r' || k === 'scale' || k === 'steps' ? k + ' ' + e[k] : String(e[k]));
    return bits.length ? bits.join(' · ') : 'default';
  }

  /* ---------- the catalogue ---------- */
  const cards = [];
  let propTypes = {};
  function card(c) {
    c.variants.forEach((v, i) => { v.key = c.id + '/' + i; });
    if (!c.days) c.days = [...new Set(c.variants.flatMap(v => v.days || []))].sort((a, b) => a - b);
    cards.push(c);
    return c;
  }

  function build(scenes) {
    const where = pred => scenes.filter(pred).map(s => s.day);
    const hasProp = (s, f) => s.props.some(f);

    /* characters: the players and the people of every scene, by who they are */
    const NAMES = { '#ebe5d6': 'Zechariah', '#d8cfc0': 'Mary', '#7a4f4a': 'Elizabeth', '#7a5a42': 'Joseph' };
    const people = new Map();
    const add = (name, sig, v, day) => {
      if (!people.has(name)) people.set(name, new Map());
      const m = people.get(name);
      if (!m.has(sig)) m.set(sig, { ...v, days: [] });
      const it = m.get(sig);
      if (!it.days.includes(day)) it.days.push(day);
    };
    for (const s of scenes) {
      const P = s.T.player || {};
      if (P.style === 'robe') {
        const colors = P.colors || {}, name = (P.staff ? 'Shepherd' : NAMES[colors.robe]) || 'Figure';
        const poses = ['stand', ...new Set([...s.src.matchAll(/t\.pose\('([a-z]+)'\)/g)].map(m => m[1]))];
        if (/t\.carry\('lamp'\)/.test(s.src)) poses.push('carry');
        for (const pose of poses) {
          const label = (pose === 'stand' ? (P.staff ? 'with staff' : 'standing') : pose === 'carry' ? 'carrying a lamp' : pose) + ' · player';
          add(name, JSON.stringify(colors) + pose + !!P.staff, {
            name: label,
            scene: scene({ player: { colors, staff: !!P.staff }, floor: [-.9, -.9, .9, .9] }),
            pose: pose === 'stand' || pose === 'carry' ? null : pose, carry: pose === 'carry' ? 'lamp' : null,
          }, s.day);
        }
      }
      for (const e of s.props) if (e.type === 'person') {
        const colors = e.colors || {}, name = e.label || NAMES[colors.robe] || 'The people';
        add(name, JSON.stringify(colors) + (e.pose || 'stand') + (e.scale || 1), {
          name: (e.pose || 'stand') + ' · person',
          scene: scene({ props: [{ type: 'person', at: [0, 0], facing: 30, pose: e.pose, scale: e.scale, colors: e.colors }], floor: [-.9, -.9, .9, .9] }),
        }, s.day);
      }
    }
    const ORDER = ['Zechariah', 'Elizabeth', 'Mary', 'Joseph', 'Shepherd', 'The people', 'Figure'];
    for (const name of [...people.keys()].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))) {
      card({ id: 'character:' + name.toLowerCase().replace(/\W+/g, '-'), name, cat: 'characters', note: 'robed figure (props.js robed: the person prop and the player)', variants: [...people.get(name).values()] });
    }
    card({
      id: 'character:angel', name: 'The angel', cat: 'characters', note: 'a light seen as light (show), never a figure',
      variants: [{ name: 'angel · light with show', crop: 'auto', scene: scene({ bg: NIGHT, light: { ambient: [.4, .42, .62], lights: [{ id: 'angel', at: [0, 0, 1.1], color: [1.1, 1, .74], radius: 4.5, strength: 1.1, show: { w: .9, h: 2.4, core: 2.1 } }] } }),
        days: where(s => s.lights.some(l => l.id === 'angel' && l.show)) }],
    });

    /* props: every kind a scene places, as the scenes place them, plus a few states and the unused kinds */
    const ARCH = new Set(['stairs', 'stones', 'wall']), SKIP = new Set(['person', 'wall']);
    const EXTRA = {
      lamp: [['out', { type: 'lamp', at: [0, 0], height: 1.3, lit: false }], ['on the ground', { type: 'lamp', at: [0, 0], height: 0 }]],
      oven: [['cold', { type: 'oven', at: [0, 0], r: .6, lit: false }]],
      altar: [['burning (incense smoke)', { type: 'altar', at: [0, 0], burning: true }]],
      quern: [['turning', { type: 'quern', at: [0, 0], turning: true }]],
      animal: [['ox standing', { type: 'animal', kind: 'ox', at: [0, 0], facing: 30 }], ['donkey lying', { type: 'animal', kind: 'donkey', at: [0, 0], facing: 30, lying: true }]],
      basket: [['flour', { type: 'basket', at: [0, 0], fill: 'flour' }]],
      lowtable: [['bare', { type: 'lowtable', from: [-.75, -.5], to: [.75, .5], things: false }]],
      house: [['default', { type: 'house', from: [-2, -1], to: [2, 0], windows: [{ at: 1.3 }] }]],
      door: [['default', { type: 'door', at: [-.5, 0] }]],
      fence: [['default', { type: 'fence', from: [-2, 0], to: [2, 0] }]],
      flowers: [['default', { type: 'flowers', from: [-1, -1], to: [1, 1] }]],
      ladder: [['default', { type: 'ladder', at: [0, 0], along: 'x', out: 1, height: 3 }]],
      bush: [['default', { type: 'bush', at: [0, 0] }]],
    };
    const LEGACY = new Set(['house', 'door', 'fence', 'flowers', 'ladder']);
    const types = Object.keys(propTypes);
    for (const type of types) {
      if (SKIP.has(type)) continue;
      const seen = new Map();
      for (const s of scenes) for (const e of s.props) {
        if (e.type !== type) continue;
        const c = centred(e), facing = c.facing, seed = c.seed;
        delete c.facing; delete c.seed;
        const sig = JSON.stringify(c);
        if (facing !== undefined) c.facing = facing;
        if (seed !== undefined) c.seed = seed;
        if (!seen.has(sig)) seen.set(sig, { name: describe(c, e.label), entry: c, days: [] });
        const v = seen.get(sig);
        if (!v.days.includes(s.day)) v.days.push(s.day);
      }
      for (const [name, entry] of EXTRA[type] || []) if (![...seen.values()].some(v => v.name === name)) seen.set(name, { name, entry, days: [], extra: true });
      const variants = [...seen.values()].slice(0, 10).map(v => ({
        name: v.name + (v.extra ? ' (not in a scene)' : ''), days: v.days,
        scene: scene({ props: [v.entry], floor: footprint(v.entry), wallHeight: type === 'tree' ? 5 : 3 }),
      }));
      if (!variants.length) continue;
      card({
        id: 'prop:' + type, name: PROP_NAMES[type] || type, cat: ARCH.has(type) ? 'architecture' : 'props',
        note: 'props.js · type: \'' + type + '\'' + (LEGACY.has(type) ? ' · from life-tableaus, no advent scene uses it' : ''),
        variants, days: where(s => hasProp(s, e => e.type === type)),
      });
    }

    /* architecture: walls by style, windows and doors, floors */
    const wallStyle = e => e.style || 'boards';
    const WALLS = [['boards', 'Boards', 3], ['stone', 'Stone', 3.4], ['plaster', 'Plaster (Elizabeth\'s house)', 3], ['rubble', 'Rubble fieldstone (Mary\'s house)', 2.6], ['gold', 'Gold, carved (the holy place)', 3.4]];
    const wall = (style, height, extra = {}) => ({ type: 'wall', style, from: [-2, 0], to: [2, 0], height, outside: -1, ...extra });
    card({
      id: 'arch:walls', name: 'Walls', cat: 'architecture', note: 'props.js · type: \'wall\', by style',
      variants: [
        ...WALLS.map(([style, name, h]) => ({ name, scene: scene({ props: [wall(style, h)], floor: [-2, 0, 2, 1.6] }),
          days: where(s => hasProp(s, e => e.type === 'wall' && wallStyle(e) === style && (e.height || 3) > 1.6)) })),
        { name: 'gold, plain (motifs: false)', scene: scene({ props: [wall('gold', 3.4, { motifs: false })], floor: [-2, 0, 2, 1.6] }), days: where(s => hasProp(s, e => e.type === 'wall' && e.motifs === false)) },
        { name: 'low wall (plaster, 1.1)', scene: scene({ props: [wall('plaster', 1.1)], floor: [-2, -.8, 2, 1.2] }), days: where(s => hasProp(s, e => e.type === 'wall' && e.style === 'plaster' && e.height <= 1.6)) },
        { name: 'low wall (rubble, 1)', scene: scene({ props: [wall('rubble', 1)], floor: [-2, -.8, 2, 1.2] }), days: where(s => hasProp(s, e => e.type === 'wall' && e.style === 'rubble' && e.height <= 1.6)) },
      ],
    });
    const opening = kind => s => hasProp(s, e => e.type === 'wall' && (e.openings || []).some(kind));
    card({
      id: 'arch:openings', name: 'Windows, doors and niches', cat: 'architecture', note: 'props.js · wall openings',
      variants: [
        { name: 'window', scene: scene({ props: [wall('plaster', 3, { openings: [{ kind: 'window', at: -.5, width: 1, sill: 1.25, height: 1 }] })], floor: [-2, 0, 2, 1.6] }), days: where(opening(o => o.kind === 'window' && o.lattice !== false)) },
        { name: 'window without lattice', scene: scene({ props: [wall('rubble', 2.6, { openings: [{ kind: 'window', at: -.5, width: .9, lattice: false }] })], floor: [-2, 0, 2, 1.6] }), days: where(opening(o => o.kind === 'window' && o.lattice === false)) },
        { name: 'door, shut', scene: scene({ props: [wall('plaster', 3, { openings: [{ kind: 'door', at: -.6, width: 1.2, shut: true }] })], floor: [-2, 0, 2, 1.6] }), days: where(opening(o => o.kind === 'door' && o.shut)) },
        { name: 'doorway, daylight', scene: scene({ props: [wall('plaster', 2.9, { openings: [{ kind: 'door', at: -.6, width: 1.2 }] })], floor: [-2, 0, 2, 1.6] }), days: where(opening(o => o.kind === 'door' && !o.shut && o.fill !== false)) },
        { name: 'doorway between rooms (fill: false)', scene: scene({ props: [wall('rubble', 1, { openings: [{ kind: 'door', at: -.6, width: 1.2, fill: false }] })], floor: [-2, -1, 2, 1.4] }), days: where(opening(o => o.kind === 'door' && o.fill === false)) },
        { name: 'niche with a lamp', scene: scene({ props: [wall('rubble', 2.6, { openings: [{ kind: 'niche', at: -.25, width: .5, sill: 1.1, height: .55 }] }), { type: 'lamp', at: [0, .05], height: 1.12, post: false }], floor: [-2, 0, 2, 1.6] }), days: where(opening(o => o.kind === 'niche')) },
      ],
    });
    const kinds = new Map();
    for (const s of scenes) {
      const G = s.T.ground || {};
      for (const [kind, color] of [[G.base || 'grass', G.color], ...(G.patches || []).map(p => [p.kind || 'flat', p.color])]) {
        const sig = kind + (kind === 'grass' ? '' : color || '');
        if (!kinds.has(sig)) kinds.set(sig, { kind, color, days: [] });
        const k = kinds.get(sig);
        if (!k.days.includes(s.day)) k.days.push(s.day);
      }
    }
    for (const kind of ['grass', 'stone', 'deck', 'soil', 'flat']) if (![...kinds.values()].some(k => k.kind === kind)) kinds.set(kind, { kind, days: [], extra: true });
    card({
      id: 'arch:floors', name: 'Floors', cat: 'architecture', note: 'tableau.js ground: base and patches (grass, stone, deck, soil, flat)',
      variants: [...kinds.values()].sort((a, b) => a.kind.localeCompare(b.kind)).map(k => ({
        name: k.kind + (k.color ? ' ' + k.color : '') + (k.extra ? ' (not in a scene)' : ''), days: k.days,
        scene: scene({ ground: { base: k.kind, color: k.color, rooms: [[-1.5, -1.5, 1.5, 1.5]] } }),
      })),
    });

    /* light: what gives light, and how it is seen */
    const night = { ambient: [.3, .34, .58] };
    const lightCard = (id, name, note, variants) => card({ id: 'light:' + id, name, cat: 'light', note, variants });
    lightCard('fire', 'Fire', 'fire prop + a flickering light', [{ name: 'fire at night', crop: 'auto', scene: scene({ bg: NIGHT, props: [{ type: 'fire', at: [0, 0] }], ground: { base: 'grass', rooms: [[-1.8, -1.8, 1.8, 1.8]] }, light: { ...night, lights: [{ id: 'fire', at: [0, 0, .6], color: [1.35, .82, .42], radius: 4.4, flicker: .18 }] } }), days: where(s => hasProp(s, e => e.type === 'fire')) }]);
    lightCard('lamp', 'Lamplight', 'lamp prop + a warm light', [
      { name: 'oil lamp on a post', crop: 'auto', scene: scene({ bg: NIGHT, props: [{ type: 'lamp', at: [0, 0], height: 1.3 }], floor: [-1.8, -1.8, 1.8, 1.8], light: { ...night, lights: [{ id: 'lamp', at: [0, 0, 1.4], color: [1.05, .8, .5], radius: 4, strength: 1.2 }] } }), days: where(s => hasProp(s, e => e.type === 'lamp' && e.post !== false && e.height !== 0)) },
      { name: 'lamp in a niche', crop: 'auto', scene: scene({ bg: NIGHT, props: [wall('plaster', 3, { openings: [{ kind: 'niche', at: -.25, width: .5, sill: 1.1, height: .55 }] }), { type: 'lamp', at: [0, .05], height: 1.12, post: false }], floor: [-2, 0, 2, 1.8], light: { ...night, lights: [{ id: 'lamp', at: [0, .3, 1.3], color: [1.05, .8, .5], radius: 3.4, strength: 1.2 }] } }), days: where(s => hasProp(s, e => e.type === 'lamp' && e.post === false)) },
    ]);
    lightCard('oven', 'Oven glow', 'oven prop (lit) + a light', [{ name: 'clay oven, lit', crop: 'auto', scene: scene({ bg: NIGHT, props: [{ type: 'oven', at: [0, 0], r: .6, lit: true }], floor: [-1.6, -1.6, 1.6, 1.6], light: { ...night, lights: [{ id: 'oven', at: [.4, .4, .4], color: [1.3, .78, .42], radius: 3, flicker: .12 }] } }), days: where(s => hasProp(s, e => e.type === 'oven' && e.lit)) }]);
    lightCard('temple', 'Lampstand and coals', 'the holy place lit by its lampstand; the altar burning', [{ name: 'lampstand, altar burning', crop: 'auto', scene: scene({ bg: NIGHT, props: [{ type: 'lampstand', at: [-.9, 0], height: 1.9 }, { type: 'altar', at: [1, .2], burning: true }], ground: { base: 'stone', color: '#b39a62', rooms: [[-2.2, -1.4, 2.2, 1.6]] }, light: { ambient: [.42, .38, .5], lights: [{ id: 'lampstand', at: [-.9, 0, 2], color: [1.2, .9, .5], radius: 4.5 }, { id: 'coals', at: [1, .2, 1], color: [1.3, .7, .35], radius: 2.4, flicker: .15 }] } }), days: where(s => hasProp(s, e => e.type === 'lampstand')) }]);
    lightCard('glory', 'The glory and the heavenly host', 'a sky light (sky: true) seen as a soft column, under the stars', [{ name: 'heaven: sky light with show', crop: 'full', scene: scene({ bg: NIGHT, stars: 9, ground: { base: 'grass', rooms: [[-2.5, -2.5, 2.5, 2.5]] }, light: { ambient: [.3, .36, .62], lights: [{ id: 'glory', at: [0, 0, 2], color: [.82, .78, .56], radius: 6 }, { id: 'heaven', at: [0, 0, 8], color: [1, .9, .6], radius: 7, sky: true, show: { w: 1.3, h: 2.8 } }] } }), days: where(s => s.lights.some(l => l.sky)) }]);
    lightCard('sun', 'Daylight through a window', 'light.sun: a shaft and a patch for each window', [{ name: 'evening sun through a window', crop: 'auto', scene: scene({ props: [wall('plaster', 3, { openings: [{ kind: 'window', at: -.5, width: 1, sill: 1.25, height: 1 }] })], floor: [-2.2, 0, 2.2, 3], light: { ambient: [.66, .6, .63], sun: { dir: [1.15, 1.15], color: [1.25, .92, .58], strength: .62, glow: .75, beam: '#ffd8a0' } } }), days: where(s => s.T.light && s.T.light.sun) }]);
    lightCard('rays', 'Rays of daylight', 'light.rays: shafts slanting down from the top left', [{ name: 'a court by day', crop: 'full', scene: scene({ bg: '#d9cfbd', ground: { base: 'stone', color: '#bba88a', rooms: [[-2.5, -2.5, 2.5, 2.5]] }, light: { ambient: [.92, .89, .82], rays: { count: 5, slant: .55, strength: .55 } } }), days: where(s => s.T.light && s.T.light.rays) }]);
    lightCard('stars', 'Stars', 'stars per thousand sky pixels, twinkling', [{ name: 'stars: 9', crop: 'full', scene: scene({ bg: NIGHT, stars: 9, ground: { base: 'grass', rooms: [[-2.5, -2.5, 2.5, 2.5]] }, light: { ambient: [.3, .36, .62], lights: [] } }), days: where(s => s.T.stars > 0) }]);

    /* the scene markers the runtime draws */
    card({
      id: 'marker:scene', name: 'Scene markers', cat: 'calendar', note: 'tableau.js: the guide arrow and the walking keys',
      variants: [
        { name: 'guide arrow (guide: true)', scene: scene({ hooks: [{ zone: [0, 0, .5], guide: true, enter() {}, done: () => false }], floor: [-1, -1, 1, 1] }), days: where(s => (s.T.hooks || []).some(h => h.guide)) },
        { name: 'WASD keys under the player', keepHint: true, scene: scene({ player: {}, floor: [-1.4, -1.4, 1.4, 1.4] }), days: scenes.map(s => s.day) },
      ],
    });
  }
  const PROP_NAMES = {
    box: 'Box (chest, beams, bales, steps)', tree: 'Olive tree', bush: 'Bush', rock: 'Rock', stones: 'Dry-stone wall (sheepfold)', sheep: 'Sheep',
    animal: 'Ox and donkey', manger: 'Manger', fire: 'Fire', lamp: 'Oil lamp', jar: 'Jar', basket: 'Basket', mat: 'Mat', bed: 'Bed', loom: 'Loom',
    quern: 'Hand mill (quern)', oven: 'Clay oven', lowtable: 'Low table', ladder: 'Ladder', altar: 'Altar of incense', lampstand: 'Lampstand',
    table: 'Table of showbread', curtain: 'The veil', stairs: 'Stairs', house: 'House', door: 'Door', fence: 'Fence', flowers: 'Flowers',
  };

  /* ---------- the calendar's places and lamps, cut from the calendar ---------- */
  const PLACES = {
    temple: ['The temple', [1, 2, 3]], jerusalem: ['Jerusalem', [1, 2, 3]], elizabeth: ['Elizabeth\'s house', [4]], nazareth: ['Nazareth', [5, 6, 7, 8]],
    hill: ['The hill country', [9, 10, 11, 12, 13, 14, 15]], joseph: ['Joseph\'s house', [16, 17, 18, 19, 20]], bethlehem: ['Bethlehem and the inn', [21, 22]],
    fold: ['The shepherds\' fold', [23, 24]], stable: ['The stable (and the star)', [25]],
  };
  // the calendar, run in a hidden frame: with every day open (preview), or as on a given day of December 2026
  let calendarPage = null;
  async function loadCalendar({ preview = false, on = null }) {
    if (!calendarPage) calendarPage = fetch(ROOT).then(r => r.text());
    let html = noAnalytics(await calendarPage);
    // before advent.js: preview on, or the clock set to noon on that day (advent.js reads new Date())
    const set = preview ? 'window.ADVENT.preview = true;'
      : `(function () { var D = Date, t = new D(${on[0]}, ${on[1] - 1}, ${on[2]}, 12).getTime();
          function F() { return arguments.length ? new (Function.prototype.bind.apply(D, [null].concat([].slice.call(arguments))))() : new D(t); }
          F.prototype = D.prototype; F.now = function () { return t; }; F.UTC = D.UTC; F.parse = D.parse; window.Date = F; })();`;
    html = html.replace(/(<script src="days\.js[^"]*"><\/script>)/, '$1<script>' + set + '</script>')
      .replace(/(<script src="track\.js[^"]*"><\/script>)/, '$1<script>window.AdventTrack = null;</script>')
      .replace(/<head>/i, '<head><base href="' + ROOT_URL + '">');
    return new Promise((resolve, reject) => {
      const f = document.createElement('iframe');
      f.className = 'render';
      f.style.width = '390px'; f.style.height = '900px'; // a phone: the tall map
      f.addEventListener('load', () => {
        const w = f.contentWindow, c = w.document.getElementById('map'), C = w.__calendar;
        if (!c || !C) { f.remove(); return reject(new Error('calendar did not draw')); }
        const img = c.getContext('2d').getImageData(0, 0, c.width, c.height);
        const lamps = [...w.document.querySelectorAll('#doors li')].map(li => [parseFloat(li.style.left) / 100 * C.LW - .5, parseFloat(li.style.top) / 100 * C.LH - .5]);
        const out = { img, placed: C.placed.slice(), LW: C.LW, LH: C.LH, lamps };
        f.remove();
        resolve(out);
      }, { once: true });
      f.srcdoc = html;
      document.body.append(f);
    });
  }
  async function calendarCards() {
    const src = await fetch(ROOT + 'calendar.js').then(r => r.text());
    // the tall layout's anchors (the first `at: { temple: … }` in calendar.js)
    const m = src.match(/at: \{ (temple: \[\d+, \d+\][^}]*)\}/);
    const anchors = m ? [...m[1].matchAll(/(\w+): \[(\d+), (\d+)\]/g)].map(a => [a[1], +a[2], +a[3]]) : [];
    const lit = await loadCalendar({ preview: true }), dark = await loadCalendar({ on: [2026, 11, 30] }), today = await loadCalendar({ on: [2026, 12, 2] });
    const { LW, LH } = lit;
    // the buildings: grow the mask a little, find its pieces, and give each piece to the nearest place
    const mask = new Uint8Array(LW * LH);
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      if (!lit.placed[y * LW + x] && !dark.placed[y * LW + x]) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const X = x + dx, Y = y + dy;
        if (X >= 0 && Y >= 0 && X < LW && Y < LH) mask[Y * LW + X] = 1;
      }
    }
    const boxes = new Map(), seen = new Uint8Array(LW * LH);
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i] || seen[i]) continue;
      let x0 = LW, y0 = LH, x1 = 0, y1 = 0;
      const stack = [i];
      seen[i] = 1;
      while (stack.length) {
        const j = stack.pop(), x = j % LW, y = j / LW | 0;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (const n of [j - 1, j + 1, j - LW, j + LW]) if (n >= 0 && n < mask.length && mask[n] && !seen[n] && Math.abs((n % LW) - x) <= 1) { seen[n] = 1; stack.push(n); }
      }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      let best = null, bd = Infinity;
      for (const [name, ax, ay] of anchors) { const d = Math.hypot(ax - cx, ay - cy); if (d < bd) { bd = d; best = name; } }
      if (!best) continue;
      const b = boxes.get(best) || [LW, LH, 0, 0];
      boxes.set(best, [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1)]);
    }
    const cut = (from, [x0, y0, x1, y1]) => {
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(LW - 1, x1); y1 = Math.min(LH - 1, y1);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, out = new ImageData(w, h);
      for (let y = 0; y < h; y++) out.data.set(from.img.data.subarray(((y0 + y) * LW + x0) * 4, ((y0 + y) * LW + x0 + w) * 4), y * w * 4);
      return out;
    };
    for (const [name, [label, days]] of Object.entries(PLACES)) {
      const b = boxes.get(name);
      if (!b) continue;
      if (name === 'stable') b[1] = Math.max(0, b[1] - 26); // the star stands over it
      card({
        id: 'calendar:' + name, name: label, cat: 'calendar', note: 'calendar.js place · lights with Day ' + days[0] + (days.length > 1 ? '–' + days[days.length - 1] : ''), days,
        variants: [{ name: 'lit (its day open)', image: cut(lit, b) }, { name: 'dark (before its day)', image: cut(dark, b) }],
      });
    }
    const lampBox = ([x, y]) => [Math.round(x) - 7, Math.round(y) - 7, Math.round(x) + 7, Math.round(y) + 6];
    card({
      id: 'calendar:lamps', name: 'Day lamps', cat: 'calendar', note: 'calendar.js: a stone and a flame on the road for each day', days: [],
      variants: [
        { name: 'today\'s lamp (Day 2 on 2 Dec)', image: cut(today, lampBox(today.lamps[1])) },
        { name: 'an open day (Day 1)', image: cut(today, lampBox(today.lamps[0])) },
        { name: 'a day not yet open (Day 3)', image: cut(today, lampBox(today.lamps[2])) },
      ],
    });
  }

  /* ---------- drawing: one render frame per variant, a few at a time ---------- */
  const specs = new Map();
  window.__parts = {
    scene: key => specs.get(key).scene,
    cards,
    rendered: 0,
    failed: [],
    done: null,
  };
  // the page a part is drawn in: the shared runtime on the one-part scene, its clock stopped (drawn with step)
  const renderPage = key => `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${ROOT_URL}">
<link rel="stylesheet" href="${ver('tableau.css')}">
<style>#chrome, #meta, #story, #label { display: none !important; }</style>
<script>window.requestAnimationFrame = function () { return 0; }; window.TABLEAU = parent.__parts.scene(${JSON.stringify(key)});</script>
</head><body class="scene"><main id="stage"><canvas id="c"></canvas></main>
<script src="${ver('engine.js')}"></script><script src="${ver('props.js')}"></script><script src="${ver('tableau.js')}"></script>
</body></html>`;
  function renderVariant(v) {
    return new Promise(resolve => {
      specs.set(v.key, v);
      const f = document.createElement('iframe');
      f.className = 'render';
      f.addEventListener('load', () => {
        try {
          const w = f.contentWindow, T = w.__tableau;
          if (!T) throw new Error('the runtime did not start');
          if (v.pose) T.api.pose(v.pose);
          if (v.carry) T.api.carry(v.carry);
          if (!v.keepHint) { T.api.walkTo(T.me.x, T.me.y); T.step(.2); T.step(.4); } // the walking keys fade once you have moved
          T.step(.05);
          const c = w.document.getElementById('c');
          v.image = crop(c.getContext('2d').getImageData(0, 0, c.width, c.height), v);
        } catch (err) {
          v.error = String(err && err.message || err);
          window.__parts.failed.push(v.key + ': ' + v.error);
          console.error('part ' + v.key + ': ' + v.error);
        }
        f.remove();
        resolve();
      }, { once: true });
      f.srcdoc = renderPage(v.key);
      document.body.append(f);
    });
  }
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  function crop(img, v) {
    const { width: W, height: H, data } = img, bg = hex(v.scene.page.bg), keyed = v.scene.page.bg === KEY;
    if (v.crop === 'full') return img;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (data[i] === bg[0] && data[i + 1] === bg[1] && data[i + 2] === bg[2]) continue;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    if (x1 < 0) throw new Error('nothing drawn');
    const pad = 2;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, out = new ImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4;
      const isBg = data[i] === bg[0] && data[i + 1] === bg[1] && data[i + 2] === bg[2];
      out.data[o] = data[i]; out.data[o + 1] = data[i + 1]; out.data[o + 2] = data[i + 2];
      out.data[o + 3] = keyed && isBg ? 0 : 255;
    }
    return out;
  }

  /* ---------- the page ---------- */
  let cat = 'all';
  function cardEl(c) {
    const el = document.createElement('article');
    el.className = 'part';
    el.dataset.cat = c.cat;
    el.id = c.id.replace(/[^\w-]/g, '-');
    el.innerHTML = `<header><h2>${esc(c.name)}</h2><code>${esc(c.id)}</code></header>
      <p class="meta"><span class="cat">${esc(CATS[c.cat])}</span> · ${esc(c.note || '')}</p>
      <p class="days">${c.days.length ? 'Used on ' + esc(daysText(c.days)) : '<span class="muted">' + (c.cat === 'calendar' ? 'on the calendar' : 'not in a built day yet') + '</span>'}</p>
      <div class="variants"></div>`;
    c.el = el;
    c.text = [c.name, c.id, c.note, CATS[c.cat], ...c.variants.map(v => v.name), ...c.days.map(d => 'day ' + d)].join(' ').toLowerCase();
    const box = el.querySelector('.variants');
    for (const v of c.variants) {
      const fig = document.createElement('figure');
      fig.innerHTML = `<div class="pic"></div><figcaption>${esc(v.name)}${v.days && v.days.length && c.cat !== 'calendar' ? '<br><span class="muted">' + esc(daysText(v.days)) + '</span>' : ''}</figcaption>`;
      v.fig = fig;
      box.append(fig);
    }
    return el;
  }
  function paint(c) {
    // one scale for the whole card, so its variants compare; at most 3 and at least 1 picture pixels a pixel
    const imgs = c.variants.map(v => v.image).filter(Boolean);
    if (!imgs.length) return;
    const widest = Math.max(...imgs.map(i => i.width)), tallest = Math.max(...imgs.map(i => i.height));
    const k = Math.max(1, Math.min(c.cat === 'calendar' ? 4 : 3, Math.floor(300 / widest), Math.floor(260 / tallest)));
    for (const v of c.variants) {
      const pic = v.fig.querySelector('.pic');
      pic.textContent = '';
      if (v.error) { pic.innerHTML = '<span class="err">failed: ' + esc(v.error) + '</span>'; continue; }
      if (!v.image) continue;
      const cv = document.createElement('canvas');
      cv.width = v.image.width; cv.height = v.image.height;
      cv.getContext('2d').putImageData(v.image, 0, 0);
      cv.style.width = v.image.width * k + 'px';
      cv.style.height = v.image.height * k + 'px';
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', c.name + ': ' + v.name);
      pic.append(cv);
    }
  }
  function applyFilter() {
    const q = search.value.trim().toLowerCase();
    let n = 0;
    for (const c of cards) {
      const show = (cat === 'all' || c.cat === cat) && (!q || q.split(/\s+/).every(w => c.text.includes(w)));
      c.el.hidden = !show;
      if (show) n++;
    }
    document.getElementById('shown').textContent = n + ' of ' + cards.length + ' cards';
  }
  filters.addEventListener('click', e => {
    const b = e.target.closest('button[data-cat]');
    if (!b) return;
    cat = b.dataset.cat;
    for (const x of filters.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
    applyFilter();
  });
  search.addEventListener('input', applyFilter);

  async function main() {
    propTypes = await typesOfProps();
    const scenes = await scan();
    build(scenes);
    try { await calendarCards(); } catch (err) { console.error('calendar: ' + err.message); }
    const order = Object.keys(CATS);
    cards.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));
    for (const c of cards) grid.append(cardEl(c));
    applyFilter();
    for (const c of cards) if (c.variants.every(v => v.image)) paint(c);
    const todo = cards.flatMap(c => c.variants.filter(v => !v.image && v.scene).map(v => [c, v]));
    const total = todo.length;
    let next = 0;
    const worker = async () => {
      while (next < todo.length) {
        const [c, v] = todo[next++];
        await renderVariant(v);
        window.__parts.rendered++;
        status.textContent = 'drawn ' + window.__parts.rendered + ' of ' + total;
        if (c.variants.every(x => x.image || x.error || !x.scene)) paint(c);
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    status.textContent = 'drawn ' + total + ' parts' + (window.__parts.failed.length ? ', ' + window.__parts.failed.length + ' failed' : '');
  }
  // the prop kinds props.js knows, read from it in a frame of their own (props.js needs engine.js's globals)
  function typesOfProps() {
    return new Promise((resolve, reject) => {
      specs.set('types', { scene: scene({}) });
      const f = document.createElement('iframe');
      f.className = 'render';
      f.addEventListener('load', () => {
        const t = f.contentWindow.TableauProps;
        f.remove();
        if (t) resolve(Object.fromEntries(Object.keys(t.types).map(k => [k, true]))); else reject(new Error('props.js did not load'));
      }, { once: true });
      f.srcdoc = renderPage('types');
      document.body.append(f);
    });
  }
  window.__parts.done = main().catch(err => { console.error(err); status.textContent = 'failed: ' + err.message; });
})();
