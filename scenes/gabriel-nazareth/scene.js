// Day 5 · Gabriel comes to Nazareth · Luke 1:26–29 (Berean Standard Bible).
// Mary's home in Nazareth, in the morning: a village house of one room, rough fieldstone in mud mortar with an earth
// floor, a small high window and a lamp in a niche; a hand mill by the door, storage jars, rolled sleeping mats. The
// door opens on the courtyard, where the clay oven is lit and an olive tree stands by the wall; a gateway leads out.
// You are Mary. Go in to the hand mill: she kneels and grinds the morning's grain. As she works a light gathers in
// the gateway and comes across the courtyard in one gentle curve to stand before the house, by her: the angel, seen only as light. He greets
// her; she rises, troubled at his saying. Nothing is shown beyond what the text describes.
// The house (MARY_HOUSE) is the same in Days 5–7, copied so each day stands on its own; each day frames it differently.
const VERSES = {
  sent: 'In the sixth month, God sent the angel Gabriel to a town in Galilee called Nazareth,', // Luke 1:26
  virgin: 'to a virgin pledged in marriage to a man named Joseph, who was of the house of David. And the virgin’s name was Mary.', // Luke 1:27
  hail: 'The angel appeared to her and said, “Greetings, you who are highly favored! The Lord is with you.”', // Luke 1:28
  troubled: 'Mary was greatly troubled at his words and wondered what kind of greeting this might be.', // Luke 1:29
};

// ---- Mary's house in Nazareth (the same in Days 5–7): the room x -5..1, y -3.5..2; the courtyard x 1..6.5 ----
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

// the way the light comes, as Caleb drew it (30 Nov 2026): in at the gateway by the olive tree, then one smooth,
// gentle curve across the courtyard, dipping a little towards the viewer past the clay oven, to stop in the courtyard
// just before the house's low wall, below and to the right of her: outside the room, facing her, never in front of
// her, with his light still reaching her
const KNEEL = [QUERN[0] - .75, QUERN[1]];
const WAY = curve([[3.1, -3.2], [4.1, -1], [3.7, 1.1], [1.9, .4]], 16);
const ANGEL = [WAY[0][0], WAY[0][1], 1.1];

window.TABLEAU = {
  title: 'Gabriel comes to Nazareth',
  alt: 'A village house in Nazareth in the morning, of rough fieldstone with an earth floor, and its courtyard with a clay oven and an olive tree. A young woman in a blue head cloth kneels at a hand mill by the door, grinding grain, and a tall soft light comes in at the gateway and across the courtyard, to stop before the house, near her.',
  view: { originY: 2 },
  page: { bg: '#16151c', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'soil', color: '#b09878', rooms: [MARY_HOUSE.room, MARY_HOUSE.courtyard], patches: MARY_HOUSE.ground },
  // steps on the earth floor and courtyard, air moving by day; the mill turning; the angel (sound.js)
  sound: { floor: 'earth', ambience: 'breeze' },
  light: {
    ambient: [.72, .68, .68],
    // morning: the sun still low enough to slant in at the small window
    sun: { dir: [.8, .9], color: [1.15, 1.02, .8], strength: .55, glow: .6, beam: '#fff2d0' },
    lights: [
      // the open sky over the courtyard; the room is darker
      { id: 'day', at: [3.8, 0, 3], color: [.55, .52, .44], radius: 7, strength: 1 },
      { id: 'oven', at: [5.5, 1, .4], color: [1.1, .6, .3], radius: 1.6, strength: .7, flicker: .2 },
      { id: 'lamp', at: [-4.6, -.95, 1.3], color: [1.1, .8, .5], radius: 2.2, strength: .55, flicker: .08 },
      // the angel, seen only as light, coming in to her (Luke 1:28)
      { id: 'angel', at: ANGEL, color: [1.1, 1, .78], radius: 6, strength: 1, on: 0, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Gabriel', labelReach: 1.6 },
    ],
  },

  // Mary in the courtyard, come back from the oven
  player: { style: 'robe', at: [3, 1.7], facing: -150, colors: MARY_HOUSE.mary },
  props: [...MARY_HOUSE.walls, MARY_HOUSE.courtyardWall, ...MARY_HOUSE.inside, ...MARY_HOUSE.outside],

  hooks: [
    // the one beat: go in to the hand mill (or click or tap it), and she sits down to grind
    { prop: 'quern', guide: true, prompt: 'grind', reach: .9, use: t => work(t), done: t => !!t.state.work },
  ],

  hint: (t, touch) => t.state.work ? '' : touch ? 'go in to the hand mill, or tap it' : 'go in to the hand mill',

  start(t) {
    MARY_HOUSE.inside[0].turning = false;
    ANGEL[0] = WAY[0][0]; ANGEL[1] = WAY[0][1];
    t.say(VERSES.sent, 5);
  },

  update(t) {
    const s = t.state, p = t.player, quern = t.prop('quern');
    // she goes round to her place at the mill, faces it, kneels and grinds; the stone turns while she works
    if (s.work && !s.settled) {
      if (Math.hypot(p.x - KNEEL[0], p.y - KNEEL[1]) < .06 || t.time - s.work > 4) {
        s.settled = t.time;
        t.hold(1.5);
        t.face(QUERN[0], QUERN[1]);
        t.pose('work');
        quern.turning = true;
      } else t.walkTo(KNEEL[0], KNEEL[1]);
    }
    if (s.settled && t.player.pose !== 'work') quern.turning = false; // she got up (read now: `p` is from before she knelt this frame)
    t.loop('quern', !!quern.turning); // the stone grinding while it turns
    // a little after she has begun, the light gathers in the gateway, then comes along the way to her; quicker since
    // the 7 Dec 2026 pass (Caleb: tighten the quiet stretch): 2 s at the mill, 1 s gathering, 4.5 s across (was 3.5, 1.5, 7)
    if (s.settled && !s.came && t.time - s.settled > 2) {
      s.came = t.time;
      t.light('angel', 1, 1.5);
      t.sound('angel'); // the light gathers in the gateway
    }
    if (s.came) {
      const k = Math.min(1, Math.max(0, (t.time - s.came - 1) / 4.5)), at = along(WAY, k * k * (3 - 2 * k));
      ANGEL[0] = at[0]; ANGEL[1] = at[1];
      // he is with her: she stops, rises, and turns to him
      if (k >= 1 && !s.greeted) {
        s.greeted = true;
        quern.turning = false;
        t.pose(null);
        t.face(ANGEL[0], ANGEL[1]);
        t.hold(2);
        t.say(VERSES.hail, 1);
        t.say(VERSES.troubled, Infinity);
      }
    }
  },
};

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

function work(t) {
  if (t.state.work) return;
  t.state.work = t.time;
  t.walkTo(KNEEL[0], KNEEL[1]);
  t.say(VERSES.virgin, 1);
}
