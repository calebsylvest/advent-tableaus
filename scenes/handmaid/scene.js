// Day 8 · The Lord’s servant · Luke 1:38 (Berean Standard Bible). Retitled from "The handmaid of the Lord" (Caleb, 2026-12-03); the folder keeps its name.
// Mary's house in Nazareth, as on Days 5–7, now in the evening going into night, after Day 7: the window deep
// blue-violet, the oven's embers low, a few stars over the courtyard. The angel, seen only as light, still stands in
// the room by the back wall. You are Mary, holding the lit lamp from the niche. Set the lamp back in its place: she
// turns to him and answers, I am the Lord’s servant. Then the light goes out the way it came: through the
// doorway, across the courtyard past the oven, and out at the gateway, where it fades. The room is left lit by her
// lamp. Nothing is shown beyond what the text describes. The house is copied from Day 5 (scenes/gabriel-nazareth)
// so each day stands on its own.
const VERSES = {
  handmaid: '“I am the Lord’s servant,” Mary answered. “May it happen to me according to your word.”', // Luke 1:38
  departed: 'Then the angel left her.', // Luke 1:38
};

// ---- Mary's house in Nazareth (the same in Days 5–8): the room x -5..1, y -3.5..2; the courtyard x 1..6.5 ----
const FIELDSTONE = '#a89a84', TIMBER = '#5e4632';
const DOOR = [1, -1.3, -.1];   // the doorway from the room to the courtyard: x 1, y -1.3..-.1
const GATE = [2.5, 3.7];       // the gateway in the courtyard wall (y -3.5), x 2.5..3.7
const QUERN = [-.55, -.7];     // the hand mill, inside by the door
const MARY_HOUSE = {
  room: [-5, -3.5, 1, 2], courtyard: [1, -3.5, 6.5, 3.6],
  ground: [{ kind: 'soil', from: [-5, -3.5], to: [1, 2], color: '#8a6e50' }], // the room's floor of beaten earth
  walls: [
    { type: 'wall', style: 'rubble', color: FIELDSTONE, wood: TIMBER, from: [-5, -3.5], to: [1, -3.5], height: 2.6, openings: [
      { kind: 'window', id: 'window', at: -2.8, width: .6, sill: 1.45, height: .55, lattice: false },
    ] },
    { type: 'wall', style: 'rubble', color: FIELDSTONE, wood: TIMBER, from: [-5, -3.5], to: [-5, 2], height: 2.6, openings: [
      { kind: 'niche', at: -1.2, width: .5, sill: 1, height: .5 },
    ] },
    // the room's two near walls, cut low so you can see in; the doorway to the courtyard
    { type: 'wall', style: 'rubble', color: FIELDSTONE, from: [1, -3.5], to: [1, 2], height: 1, thick: .3, outside: 1, openings: [
      { kind: 'door', at: DOOR[1], width: DOOR[2] - DOOR[1], fill: false },
    ] },
    { type: 'wall', style: 'rubble', color: FIELDSTONE, from: [-5, 2], to: [1.15, 2], height: .6, thick: .3, outside: 1 },
  ],
  courtyardWall: { type: 'wall', style: 'rubble', color: '#b0a288', from: [1, -3.5], to: [6.5, -3.5], height: 1.5, thick: .4, openings: [
    { kind: 'door', at: GATE[0], width: GATE[1] - GATE[0] },
  ] },
  inside: [
    { type: 'quern', id: 'quern', label: 'Hand mill', at: QUERN, labelReach: .35 },
    { type: 'basket', id: 'grain', label: 'Basket of grain', at: [-.5, .4], r: .3, fill: 'grain', labelReach: .6 },
    { type: 'jar', id: 'jars', label: 'Storage jars', at: [-4.3, -2.9], height: 1.1 },
    { type: 'jar', at: [-3.6, -3.05], height: .8, color: '#9c6a48' },
    { type: 'mat', id: 'mats', label: 'Sleeping mats', from: [-4.75, .1], to: [-4.3, 1.7], rolled: true, color: '#b09464', labelReach: .6 },
    { type: 'mat', id: 'mat', from: [-2.4, -1.5], to: [-1.1, -.4], color: '#a8905e', stripe: '#6e5a3c' },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [-4.92, -.95], height: 1.02, post: false, solid: false, movable: true, labelReach: 1.4 },
  ],
  outside: [
    { type: 'oven', id: 'oven', label: 'Clay oven', at: [5.1, .6], r: .6, lit: true },
    { type: 'tree', id: 'tree', label: 'Olive tree', at: [5.8, -2.8], scale: .62, seed: 5 },
    { type: 'jar', id: 'water', label: 'Water jar', at: [1.8, 2.9], height: .9, color: '#b88a62', handles: true },
    { type: 'basket', at: [4.4, 1.7], r: .3, fill: 'bread' },
  ],
  mary: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' },
};
// ---- end of the house ----

const STAND = [-.9, -2.5];       // where the angel stands, in the room by the back wall, as on Day 7
const ANGEL = [STAND[0], STAND[1], 1.1];
const NICHE = [-4.92, -.95, 1.3]; // the lamp's light in its niche
const LAMP = NICHE.slice();       // the lamp's light: in her hand, then back in the niche
const REACH = [-4.2, -.95];       // the spot before the niche, where she sets it back (Day 7's)
// the way he goes, the way he came on Day 5: from where he stands, out through the doorway, across the courtyard
// dipping towards the viewer past the clay oven, and out at the gateway; one smooth curve, clear of the hand mill
const WAY = curve([STAND, [.15, -1.6], [1, -.7], [1.9, .4], [3.7, 1.1], [4.1, -1], [3.1, -3.2]], 16);

window.TABLEAU = {
  title: 'The Lord’s servant',
  alt: 'A village house in Nazareth in the evening, going into night, of rough fieldstone with an earth floor, and its courtyard with the oven’s embers low and a few stars above. A young woman in a blue head cloth sets a lit lamp back in its niche in the wall and turns to a tall soft light standing in the room; then the light goes out through the doorway, across the courtyard and out at the gateway, and the room is left lit by her lamp.',
  view: { originY: 2 },
  page: { bg: '#14141c', ink: '#ece4d2', muted: '#9a93a0' },
  stars: 3,

  ground: { base: 'soil', color: '#b09878', rooms: [MARY_HOUSE.room, MARY_HOUSE.courtyard], patches: MARY_HOUSE.ground },
  // steps on the earth floor, the lamp faint; the lamp set down in its niche (sound.js). No sound as he departs.
  sound: { floor: 'earth', ambience: 'lamp' },
  light: {
    // evening going into night: a cool dusk, the window's last light faint and long
    ambient: [.4, .4, .56],
    sun: { dir: [1.6, 1.4], color: [.58, .54, .78], strength: .22, glow: .35, beam: '#bcb2dc' },
    lights: [
      { id: 'oven', at: [5.5, 1, .4], color: [1.1, .6, .3], radius: 1.6, strength: .4, flicker: .2 }, // the embers, low
      { id: 'lamp', at: LAMP, color: [1.2, .84, .5], radius: 3.4, strength: 1.05, flicker: .08 },
      { id: 'angel', at: ANGEL, color: [1.1, 1, .78], radius: 5, strength: .9, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Gabriel', labelReach: 1.6 },
    ],
  },

  // Mary in the middle of the room, the lamp in her hand, facing him (a little right of the card's [-2.3, .5], so the
  // guide arrow over the spot before the niche doesn't stand on her head on screen)
  player: { style: 'robe', at: [-1.6, .7], facing: -75, colors: MARY_HOUSE.mary },
  props: MARY_HOUSE.walls.map(w => !w.openings ? w : w.openings[0].kind === 'window' ? { ...w, sky: '#7c74a0' }
    : w.openings[0].kind === 'niche' ? { ...w, id: 'nichewall' } : w)
    .concat(MARY_HOUSE.courtyardWall, MARY_HOUSE.inside, MARY_HOUSE.outside),

  hooks: [
    // the one beat: the spot before the niche, where she sets the lamp back; walk in, or click or tap it
    { zone: [REACH[0], REACH[1], .6], guide: true, enter: t => setDown(t), done: t => !!t.state.going },
    // a click or tap on the niche (up on its wall, not on the floor) does the same; no arrow
    { prop: 'nichewall', prompt: 'set the lamp back', arrow: false, walkIn: false, reach: 1.4, use: t => setDown(t), done: t => !!t.state.going },
    { prop: 'lamp', prompt: 'set the lamp back', arrow: false, walkIn: false, reach: 1.4, use: t => setDown(t), done: t => !!t.state.going },
  ],

  hint: (t, touch) => t.state.going ? '' : touch ? 'set the lamp back in its place, or tap the niche' : 'set the lamp back in its place',

  start(t) {
    t.prop('lamp').taken = true;
    t.carry('lamp');
    ANGEL[0] = STAND[0]; ANGEL[1] = STAND[1];
    LAMP[0] = NICHE[0]; LAMP[1] = NICHE[1]; LAMP[2] = NICHE[2];
  },

  update(t) {
    const s = t.state, p = t.player;
    // the lamp's light goes where she holds it, until it is back in the niche
    if (!s.set && t.hand) { const h = t.hand; LAMP[0] = h[0]; LAMP[1] = h[1]; LAMP[2] = h[2] + .3; }
    // she steps onto the spot before the niche (a key still held only delays it), and faces it
    if (s.going && !s.there) {
      if (Math.hypot(p.x - REACH[0], p.y - REACH[1]) < .06 || t.time - s.going > 3) {
        s.there = t.time;
        t.face(-5, REACH[1]);
        t.hold(2.4);
      } else t.walkTo(REACH[0], REACH[1]);
    }
    // a moment, then the lamp is back in its place and its light settles there
    if (s.there && !s.set && t.time - s.there > .8) {
      s.set = t.time;
      s.from = LAMP.slice();
      t.carry(null);
      t.prop('lamp').taken = false;
      t.sound('warm');
    }
    if (s.set) {
      const k = Math.min(1, (t.time - s.set) / .5);
      for (let i = 0; i < 3; i++) LAMP[i] = s.from[i] + (NICHE[i] - s.from[i]) * k;
    }
    // she turns to him and answers
    if (s.set && !s.answered && t.time - s.set > 1.2) {
      s.answered = t.time;
      t.face(ANGEL[0], ANGEL[1]);
      t.hold(1.5);
      t.say(VERSES.handmaid, 1);
      t.say(VERSES.departed, Infinity);
    }
    // when "Then the angel left her." is on screen, not before, his light goes out the way he came
    if (s.answered && !s.departing && showing(VERSES.departed)) s.departing = t.time;
    if (s.departing) {
      const k = Math.min(1, (t.time - s.departing) / 8), at = along(WAY, k * k * (3 - 2 * k));
      ANGEL[0] = at[0]; ANGEL[1] = at[1];
      // at the gateway it fades, and its name with it
      if (k >= 1 && !s.gone) { s.gone = t.time; t.light('angel', 0, 2); }
    }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function setDown(t) {
  if (t.state.going) return;
  t.state.going = t.time;
  t.walkTo(REACH[0], REACH[1]);
}

// a smooth curve through the given points (a Catmull-Rom spline), as many short straight steps between each pair
function curve(pts, steps) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out = [pts[0]];
  for (let n = 1; n < P.length - 2; n++) for (let s = 1; s <= steps; s++) {
    const t = s / steps, t2 = t * t, t3 = t2 * t;
    out.push([0, 1].map(i => .5 * (2 * P[n][i] + (P[n + 1][i] - P[n - 1][i]) * t
      + (2 * P[n - 1][i] - 5 * P[n][i] + 4 * P[n + 1][i] - P[n + 2][i]) * t2 + (3 * P[n][i] - P[n - 1][i] - 3 * P[n + 1][i] + P[n + 2][i]) * t3)));
  }
  return out;
}

// a point part of the way (0..1) along a path of straight steps
function along(path, k) {
  const legs = path.slice(1).map((q, n) => Math.hypot(q[0] - path[n][0], q[1] - path[n][1])), total = legs.reduce((a, b) => a + b, 0);
  let d = k * total;
  for (let n = 0; n < legs.length; n++) {
    if (d <= legs[n] || n === legs.length - 1) {
      const f = Math.min(1, d / legs[n]);
      return [path[n][0] + (path[n + 1][0] - path[n][0]) * f, path[n][1] + (path[n + 1][1] - path[n][1]) * f];
    }
    d -= legs[n];
  }
  return path[path.length - 1];
}
