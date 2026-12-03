// Day 13 · John is born · Luke 1:57–58 (Berean Standard Bible).
// Elizabeth's house in the hill country of Day 4, both rooms, at night, the lamps lit: the lamp in the niche, the lamp
// on its stand, and the lamps the neighbours have brought. In the inner room Elizabeth kneels by the bed with the
// child, swaddled, beside her. A few neighbours and relatives stand in the main room. You are a neighbour, come from
// the next house with a lit lamp in your hand. Set it on the low table: the room warms with one more light, and the
// lines are said. Nothing is shown beyond what the text describes. The house is copied from scenes/elizabeth-hides
// (ELIZABETH_HOUSE), with the outer door open on the night.
// The card asks for a small `child` prop (a props.js change, for Caleb). Until there is one, the swaddled child is
// made here from props that exist: a small rolled mat in pale cloth with darker bands, and a small head.
const VERSES = {
  born: 'When the time came for Elizabeth to have her child, she gave birth to a son.', // Luke 1:57
  rejoiced: 'Her neighbors and relatives heard that the Lord had shown her great mercy, and they rejoiced with her.', // Luke 1:58
};

// ---- Elizabeth's house (x -5.5..5.5, y -3.8..3.8; the inner room is the back-left corner, x < -1.5, y < .4) ----
// copied from scenes/elizabeth-hides; the outer door stands open on the night (the neighbours have come in by it)
const PLASTER = '#e8dcc4', WOOD = '#6a4c36';
const NICHE = [-2.95, -3.72]; // the lamp in the niche of the inner room's back wall
const NIGHT_SKY = '#2c2e46';
const ELIZABETH_HOUSE = {
  rooms: [[-5.5, -3.8, 5.5, 3.8]],
  ground: [
    // the inner room's floor is beaten earth, smoothed with lime; the main room is laid with stone
    { kind: 'flat', from: [-5.5, -3.8], to: [-1.5, .4], color: '#b49670' },
  ],
  props: [
    // the outer walls, on the two back edges: a window and the door, open, in the main room; a high window in the inner room
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, sky: NIGHT_SKY, from: [-5.5, -3.8], to: [5.5, -3.8], height: 3, openings: [
      { kind: 'niche', at: -3.2, width: .5, sill: 1.1, height: .55 },
      { kind: 'window', id: 'daylight', at: .7, width: 1, sill: 1.25, height: 1 },
      { kind: 'door', id: 'doorlight', at: 3.1, width: 1.2 },
    ] },
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, sky: NIGHT_SKY, from: [-5.5, -3.8], to: [-5.5, 3.8], height: 3, openings: [
      { kind: 'window', id: 'quiet', at: -3.3, width: .7, sill: 1.55, height: .6, lattice: false },
    ] },
    // the low partition round the inner room, with its doorway
    { type: 'wall', style: 'plaster', color: PLASTER, from: [-1.5, -3.8], to: [-1.5, .4], height: 1.1, thick: .2, outside: 1, openings: [
      { kind: 'door', at: -2.4, width: 1.3, fill: false },
    ] },
    { type: 'wall', style: 'plaster', color: PLASTER, from: [-5.5, .4], to: [-1.4, .4], height: .75, thick: .2, outside: 1 },

    // the main room
    { type: 'loom', id: 'loom', label: 'Loom', at: [-.5, -3.66], along: 'x', width: 1.5, height: 2.3, cloth: '#c8b48c', band: '#6e4040' },
    { type: 'basket', id: 'wool', label: 'Basket of wool', at: [1.9, -3.2], fill: 'wool', spindle: true },
    { type: 'lowtable', id: 'table', label: 'Low table', from: [.4, -.4], to: [1.9, .6] },
    { type: 'mat', from: [-.1, .9], to: [2.4, 1.7], color: '#a88a5c', stripe: '#7a5440' },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [2.9, .2], height: 1.2 },
    { type: 'box', id: 'chest', label: 'Chest', from: [4.5, -3.55, 0], to: [5.3, -2.7, .7], color: '#8a6a48' },
    // the storage corner, at the front of the house beside the inner room
    { type: 'jar', id: 'jars', label: 'Storage jars', at: [-4.7, 1.3], height: 1.2, handles: true },
    { type: 'jar', at: [-3.9, 1.1], height: 1.05, color: '#a87048', handles: true },
    { type: 'jar', at: [-4.6, 2.2], height: .7, color: '#b88258' },
    { type: 'basket', id: 'grain', label: 'Basket of grain', at: [-3.1, 1.5], r: .36, fill: 'grain' },

    // the inner room
    { type: 'bed', id: 'bed', label: 'Bed', from: [-5.3, -3.55], to: [-3.6, -2.6], head: '-x', blanket: '#7a4a44' },
    { type: 'mat', id: 'mat', from: [-4.3, -1.8], to: [-2.7, -.4], color: '#c0a46e', stripe: '#8e6a44' },
    { type: 'lamp', id: 'niche', label: 'Lamp in the niche', at: NICHE, height: 1.12, post: false, solid: false, labelReach: 1.6 },
  ],
  elizabeth: { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' },
};
// ---- end of the house ----

const ELIZABETH = [-3.1, -2.0];     // kneeling by the foot of the bed, turned to the child
const CHILD = [-4.0, -1.3];         // the child, swaddled, lying on the mat beside her, to her left on screen
const START = [3.7, -2.9];          // just in at the open door
const SET = [.85, -1.15];           // where the neighbour stands to set the lamp down: behind the low table, clear of the lamp stand
const ON_TABLE = [.95, -.22, .5];   // where the lamp stands on the table, at its back edge
const LAMP = ON_TABLE.slice();      // the carried lamp's light: in her hand, then on the table
const NEIGHBOUR = { robe: '#6f7458', belt: '#4e4636', mantle: '#d2c6aa', skin: '#c29070', feet: '#5e4a38' };
const CLOTH = '#ece4d2', BANDS = '#cfc2a6';

window.TABLEAU = {
  title: 'John is born',
  alt: 'Elizabeth’s house of two rooms at night, lit by lamps: one in a niche, one on a stand, and lamps the neighbours have brought. In the inner room an older woman kneels by the bed beside a newborn child wrapped in swaddling cloths; neighbours and relatives stand in the main room. A neighbour comes in at the open door with a lit lamp and sets it on the low table, and the room grows warmer with one more light.',
  view: { originY: 4 },
  page: { bg: '#141319', ink: '#ece4d2', muted: '#9a93a0' },
  stars: 0,

  ground: { base: 'stone', color: '#bba88a', rooms: ELIZABETH_HOUSE.rooms, patches: ELIZABETH_HOUSE.ground },
  // soft steps on the plastered floor and the lamps' faint crackle; the room warms (sound.js)
  sound: { floor: 'plaster', ambience: 'lamp' },

  light: {
    ambient: [.38, .37, .5],
    lights: [
      // the household's lamps: the niche, over the bed and the child, and the lamp on its stand
      { id: 'niche', at: [NICHE[0], NICHE[1] + .5, 1.5], color: [1.2, .84, .5], radius: 4.2, strength: 1.1, flicker: .08 },
      { id: 'lamp', at: [2.9, .2, 1.6], color: [1.1, .8, .5], radius: 3.4, strength: .85, flicker: .07 },
      // the lamps the neighbours have brought: one on the chest, one on the floor among them
      { id: 'chestlamp', at: [4.9, -3.1, 1], color: [1.1, .8, .5], radius: 2.6, strength: .7, flicker: .08 },
      { id: 'floorlamp', at: [-.3, 1.3, .4], color: [1.1, .8, .5], radius: 2.6, strength: .7, flicker: .08 },
      // the lamp in the neighbour's hand, then on the low table
      { id: 'carried', at: LAMP, color: [1.2, .84, .5], radius: 3.2, strength: .95, flicker: .08 },
      // one more light: the room warms when it is set down
      { id: 'warmth', at: [-.5, -1.2, 3], color: [1, .76, .48], radius: 8.5, strength: .5, on: 0 },
    ],
  },

  // a neighbour from the next house, just in at the open door, a lit lamp in her hand
  player: { style: 'robe', at: START, facing: 150, colors: NEIGHBOUR },
  props: [
    ...ELIZABETH_HOUSE.props,
    // the lamps the neighbours have brought
    { type: 'lamp', at: [4.9, -3.1], height: .72, post: false },
    { type: 'lamp', at: [-.3, 1.3], height: 0 },
    // the lamp she carries, set down on the low table (drawn only once it is there)
    { type: 'lamp', id: 'tablelamp', at: ON_TABLE.slice(0, 2), height: ON_TABLE[2] - .03, post: false, solid: false, movable: true, taken: true },
    // Elizabeth, dressed as on Day 4, kneeling by the bed
    { type: 'person', id: 'elizabeth', label: 'Elizabeth', labelReach: 1.6, at: ELIZABETH, facing: 142, pose: 'kneel', colors: ELIZABETH_HOUSE.elizabeth },
    // the child, swaddled, beside her: a small bundle of cloth bound with bands, and a small head
    { type: 'mat', id: 'child', label: 'The child', labelReach: 1.6, rolled: true, from: [CHILD[0] - .3, CHILD[1] - .13], to: [CHILD[0] + .3, CHILD[1] + .13], color: CLOTH, stripe: BANDS },
    { type: 'box', from: [CHILD[0] + .3, CHILD[1] - .09, .03], to: [CHILD[0] + .47, CHILD[1] + .09, .22], color: '#c79a78' },
    // neighbours and relatives, standing in the main room, turned to the inner room (unlabelled)
    { type: 'person', at: [.35, -2.85], facing: 175, colors: { robe: '#5c5446', belt: '#3e362c', mantle: '#8a7458', skin: '#b98a66', feet: '#4e3e30' } },
    { type: 'person', at: [-.75, -.65], facing: 170, colors: { robe: '#7d6a5a', belt: '#4a3c30', mantle: '#c9bfa8', skin: '#c49270', feet: '#5a4636' } },
    { type: 'person', at: [.25, 1.6], facing: 200, colors: { robe: '#5a6070', belt: '#3c3a36', mantle: '#b4a88e', skin: '#b5835e', feet: '#4e3e30' } },
  ],

  hooks: [
    // the one beat: the spot behind the low table, where she sets the lamp down; walk in, or click or tap it
    { zone: [SET[0], SET[1], .6], guide: true, enter: t => setDown(t), done: t => !!t.state.going },
    // a click or tap on the table does the same; no arrow
    { prop: 'table', prompt: 'set the lamp down', arrow: false, walkIn: false, reach: 1.4, use: t => setDown(t), done: t => !!t.state.going },
  ],

  hint: (t, touch) => t.state.going ? '' : touch ? 'set your lamp on the low table, or tap the table' : 'set your lamp on the low table',

  start(t) {
    t.prop('tablelamp').taken = true;
    t.carry('lamp');
    LAMP[0] = ON_TABLE[0]; LAMP[1] = ON_TABLE[1]; LAMP[2] = ON_TABLE[2];
  },

  update(t) {
    const s = t.state, p = t.player;
    // the lamp's light goes where she holds it, until it is on the table
    if (!s.set && t.hand) { const h = t.hand; LAMP[0] = h[0]; LAMP[1] = h[1]; LAMP[2] = h[2] + .3; }
    // she steps onto the spot behind the table (a key still held only delays it), and faces it
    if (s.going && !s.there) {
      if (Math.hypot(p.x - SET[0], p.y - SET[1]) < .06 || t.time - s.going > 3) {
        s.there = t.time;
        t.face(ON_TABLE[0], ON_TABLE[1]);
        t.hold(2.4);
      } else t.walkTo(SET[0], SET[1]);
    }
    // a moment, then the lamp is on the table; its light settles there and the room warms
    if (s.there && !s.set && t.time - s.there > .8) {
      s.set = t.time;
      s.from = LAMP.slice();
      t.carry(null);
      t.prop('tablelamp').taken = false;
      t.sound('warm');
      t.light('warmth', 1, 2.5);
    }
    if (s.set) {
      const k = Math.min(1, (t.time - s.set) / .5);
      for (let i = 0; i < 3; i++) LAMP[i] = s.from[i] + (ON_TABLE[i] - s.from[i]) * k;
    }
    // she turns to the inner room, to Elizabeth and the child, and the lines are said
    if (s.set && !s.said && t.time - s.set > 1.2) {
      s.said = t.time;
      t.face(ELIZABETH[0], ELIZABETH[1]);
      t.hold(1.5);
      t.say(VERSES.born, 5);
      t.say(VERSES.rejoiced, Infinity);
    }
  },
};

function setDown(t) {
  if (t.state.going) return;
  t.state.going = t.time;
  t.walkTo(SET[0], SET[1]);
}
