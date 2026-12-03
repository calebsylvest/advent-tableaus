// Day 20 · Leaving Nazareth · Luke 2:4–5 (Berean Standard Bible).
// Mary's courtyard in Nazareth in the early morning, before the sun is up: the house's fieldstone wall with its door,
// the clay oven cold, the olive tree, and the gateway in the courtyard wall, with the start of the road beyond it
// running up into the hills towards the first light. Their bundles for the road lie by the house door; Mary waits on
// the road just beyond the gateway. You are Joseph, ready for the road with his staff. Go to the bundles: he kneels
// and takes them up, then goes out through the gateway onto the road and stops beside her, and the two verses are
// said. Mary is shown only as on the other days, robed. No donkey: the text doesn't name one (the card leaves it out).
// The house (MARY_HOUSE) is Day 5's (scenes/gabriel-nazareth), framed here on its courtyard: the room's low near wall
// stands as the house's outer wall, full height, seen from the courtyard.
const VERSES = {
  went: 'So Joseph also went up from Nazareth in Galilee to Judea, to the city of David called Bethlehem, since he was from the house and line of David.', // Luke 2:4
  register: 'He went there to register with Mary, who was pledged to him in marriage and was expecting a child.', // Luke 2:5
};

// ---- Mary's house in Nazareth (Days 5–8): the room x -5..1, y -3.5..2; the courtyard x 1..6.5 ----
const FIELDSTONE = '#a89a84', TIMBER = '#5e4632';
const DOOR = [1, -1.3, -.1];   // the doorway from the room to the courtyard: x 1, y -1.3..-.1
const GATE = [2.5, 3.7];       // the gateway in the courtyard wall (y -3.5), x 2.5..3.7
const MARY_HOUSE = {
  courtyard: [1, -3.5, 6.5, 3.6],
  courtyardWall: { type: 'wall', style: 'rubble', color: '#b0a288', from: [1, -3.5], to: [6.5, -3.5], height: 1.5, thick: .4, openings: [
    { kind: 'door', at: GATE[0], width: GATE[1] - GATE[0] },
  ] },
  outside: [
    { type: 'oven', id: 'oven', label: 'Clay oven', at: [5.1, .6], r: .6, lit: false },
    { type: 'tree', id: 'tree', label: 'Olive tree', at: [6.15, -3.0], scale: .55, seed: 5 },
    { type: 'jar', id: 'water', label: 'Water jar', at: [1.8, 2.9], height: .9, color: '#b88a62', handles: true },
  ],
  mary: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' },
};
// ---- end of the house ----

// the road beyond the gateway, running up into the hills; the rough ground either side of it
const BEYOND = [1.3, -8.2, 6.5, -3.5], ROAD = [2.45, -8.2, 3.75, -3.5];
const JOSEPH = { robe: '#7a6046', belt: '#4a3a2a', mantle: '#bca47c', skin: '#b98a66', feet: '#5a4636', staff: '#6b5137' };
const START = [3.7, 2.5];             // Joseph, in the courtyard by the oven
const BUNDLE = [1.65, .45];           // their bundles, by the house door
const LIFT = [2.4, -.1];               // where he kneels to take them up (the arrow's tip, the zone's centre)
const MARY_AT = [2.75, -6.0];         // Mary, on the road just beyond the gateway, turned to it
const BESIDE = [3.6, -6.3];           // where he stops, beside her on the road
const ONWARD = [3.1, -9.5];           // the road on, towards Judea
const CLOTH = '#c0a880', CLOTH2 = '#a89270';
const toward = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
// his way out: from the bundles, one smooth curve through the gateway and up the road to her side
const WAY = curve([LIFT, [2.9, -1.9], [3.1, -3.5], [3.3, -4.6], BESIDE], 12);

// The bundles are drawn from small round pieces that the runtime draws every frame (a `movable` lamp, unlit, in
// cloth colours), so the scene can take them away (`taken`) when he lifts them: a box or a mat is baked once and
// can't go. A cloth bundle and a smaller one beside it.
const PIECES = [
  [0, 0, 0], [.16, .04, 0], [-.14, .08, 0], [.04, .18, 0], [.02, -.15, 0], [-.1, -.08, 0], [.12, -.12, 0],
  [.03, .02, .15], [-.07, .1, .13], [.1, -.04, .14], [.02, .03, .27],
].map(([dx, dy, z], n) => ({ type: 'lamp', id: 'b' + n, at: [BUNDLE[0] + dx, BUNDLE[1] + dy], height: z, post: false,
  movable: true, lit: false, clay: n % 3 === 2 ? CLOTH2 : CLOTH, solid: false }));
const SMALL = [[.0, .0, 0], [.13, .05, 0], [.05, .14, 0], [.06, .06, .12]]
  .map(([dx, dy, z], n) => ({ type: 'lamp', id: 's' + n, at: [BUNDLE[0] + .05 + dx, BUNDLE[1] + .5 + dy], height: z, post: false,
    movable: true, lit: false, clay: '#7e6a4c', solid: false }));
const BUNDLES = [...PIECES, ...SMALL];
// every piece is named, for the mouse; only the first names them as you walk near
for (const b of BUNDLES) { b.label = 'Bundles for the road'; b.labelReach = 0; }
PIECES[0].labelReach = .9;

window.TABLEAU = {
  title: 'Leaving Nazareth',
  alt: 'The courtyard of a fieldstone house in Nazareth in the early morning, the clay oven cold and an olive tree by the wall. A man in a brown robe with a staff kneels and takes up their bundles for the road by the house door, then goes out through the gateway onto the road beyond, where a young woman in a pale robe and a blue head cloth waits, and the two stand together on the road that runs up into the hills towards the first light.',
  view: { originY: 2, shadowX: .25, shadowY: -.9 },
  page: { bg: '#17161e', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'soil', color: '#b09878', rooms: [MARY_HOUSE.courtyard, BEYOND], patches: [
    // the rough hillside beyond the wall, and the road worn through it
    { kind: 'soil', from: [BEYOND[0], BEYOND[1]], to: [BEYOND[2], BEYOND[3]], color: '#a39274' },
    { kind: 'soil', from: [ROAD[0], ROAD[1]], to: [ROAD[2], ROAD[3]], color: '#bba684' },
    // the courtyard worn to the gate
    { kind: 'soil', from: [2.6, -3.5], to: [3.6, -1.6], color: '#b9a281' },
  ] },
  // steps on the courtyard's earth and the road, air moving at dawn (sound.js)
  sound: { floor: 'earth', ambience: 'breeze' },

  light: {
    // early morning, the sun not yet up: a cool half-light, and the first light low over the road ahead
    ambient: [.68, .67, .76],
    lights: [
      { id: 'dawn', at: [3.3, -9.4, .9], color: [1.25, .92, .66], radius: 3.4, strength: 1, sky: true },
      { id: 'first', at: [3.2, -8.5, 1.5], color: [1.1, .86, .66], radius: 5.5, strength: .7 },
      { id: 'day', at: [3.6, -1.5, 4], color: [.36, .36, .4], radius: 8, strength: 1 },
      // a lamp still burning just inside the open door
      { id: 'lamp', at: [.4, -.7, 1.2], color: [1.1, .8, .5], radius: 2.2, strength: .7, flicker: .08 },
    ],
  },

  // Joseph, ready for the road with his staff, in the courtyard by the oven
  player: { style: 'robe', at: START, facing: toward(START, BUNDLE), staff: true, colors: JOSEPH },
  props: [
    // the house's outer wall, seen from the courtyard: its door open on the room (a lamp burning inside), a small
    // window, the beam ends of the roof
    { type: 'wall', style: 'rubble', color: FIELDSTONE, wood: TIMBER, from: [1, -3.5], to: [1, 3.6], height: 2.6, outside: 1, openings: [
      { kind: 'door', at: DOOR[1], width: DOOR[2] - DOOR[1], sky: '#3a2c22' },
      { kind: 'window', at: 1.3, width: .6, sill: 1.5, height: .5, lattice: false, sky: '#2e2a2a' },
    ] },
    ...[-2.9, -1.8, .6, 2.6].map(y => ({ type: 'box', from: [.82, y - .09, 2.42], to: [1.18, y + .09, 2.58], color: TIMBER, solid: false })),
    MARY_HOUSE.courtyardWall,
    ...MARY_HOUSE.outside,
    { type: 'basket', at: [4.4, 1.7], r: .3, fill: 'bread' },
    { type: 'jar', at: [1.55, -3.0], height: .7, color: '#9c6a48' },
    // the hillside beyond the wall
    { type: 'bush', at: [5.4, -5.2], r: .45 },
    { type: 'bush', at: [1.9, -7.2], r: .4 },
    { type: 'rock', at: [4.8, -7.0], r: .35 },
    { type: 'rock', at: [1.8, -4.6], r: .28 },
    // Mary, on the road beyond the gateway
    { type: 'person', id: 'mary', label: 'Mary', at: MARY_AT, facing: toward(MARY_AT, [3.1, -3.5]), pose: 'stand', colors: MARY_HOUSE.mary, labelReach: 1.2 },
    // their bundles for the road, by the house door
    ...BUNDLES,
  ],

  hooks: [
    // the one beat: the bundles by the house; walk up to them (or tap the ground before them) and he takes them up
    { zone: [LIFT[0], LIFT[1], .55], guide: true, guideAt: [LIFT[0], LIFT[1], 0], enter: t => lift(t), done: t => !!t.state.came },
    // a click or tap on the bundles themselves does the same, with no arrow
    ...BUNDLES.map(b => ({ prop: b.id, reach: .9, walkIn: false, arrow: false, use: t => lift(t), done: t => !!t.state.came })),
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'take up the bundles by the house door, or tap them' : 'take up the bundles by the house door',

  start(t) {
    for (const b of BUNDLES) t.prop(b.id).taken = false;
  },

  update(t) {
    const s = t.state, p = t.player;
    // he goes onto the spot before the bundles (a key still held only delays it), kneels and takes them up
    if (s.came && !s.kneel) {
      if (Math.hypot(p.x - LIFT[0], p.y - LIFT[1]) < .06 || t.time - s.came > 4) {
        s.kneel = t.time;
        t.face(BUNDLE[0], BUNDLE[1]);
        t.pose('work');
        t.sound('rustle');
        t.hold(2.8);
      } else t.walkTo(LIFT[0], LIFT[1]);
    }
    // he rises with them: they are gone from the ground, and he sets out
    if (s.kneel && !s.lifted && t.time - s.kneel > 2.6) {
      s.lifted = t.time;
      for (const b of BUNDLES) t.prop(b.id).taken = true;
      t.pose(null);
      t.sound('lift');
      t.say(VERSES.went, 1);
      s.leg = 1;
    }
    // out through the gateway and up the road to her side, along one smooth curve: each step aims a little way ahead
    if (s.lifted && !s.arrived && t.time - s.lifted > .6) {
      while (s.leg < WAY.length - 1 && Math.hypot(p.x - WAY[s.leg][0], p.y - WAY[s.leg][1]) < .45) s.leg++;
      const end = s.leg === WAY.length - 1;
      if ((end && Math.hypot(p.x - BESIDE[0], p.y - BESIDE[1]) < .06) || t.time - s.lifted > 9) {
        s.arrived = t.time;
        t.face(ONWARD[0], ONWARD[1]);
        t.hold(1.5);
        t.say(VERSES.register, Infinity);
      } else if (s.aim !== s.leg) { s.aim = s.leg; t.walkTo(WAY[s.leg][0], WAY[s.leg][1]); }
    }
    // name tags would sit on him while he kneels at the bundles
    if (s.kneel && !s.arrived) t.quiet(p.pose === 'work');
    if (s.arrived) t.quiet(false);
  },
};

function lift(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(LIFT[0], LIFT[1]);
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
