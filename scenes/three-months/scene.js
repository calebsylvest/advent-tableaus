// Day 12 · Three months together · Luke 1:56 (King James Version).
// Elizabeth's house in the hill country of Day 4, both rooms, the outer door open as on Day 10, in the morning.
// Elizabeth stands at her loom; the basket of wool with its spindle is beside it. You are Mary. Sit down to spin
// beside her: Mary kneels at the basket and works, and while "And Mary abode with her about three months," is on
// screen the days pass, day to night and back three times, slowly (the window's daylight down and the niche lamp up,
// then back). With "and returned to her own house." she rises and turns to the open door, and the light in the
// doorway brightens. She can walk out to it; nothing else fires. Under reduced motion the light doesn't cycle: one
// slow fade to evening and back. Nothing is shown beyond what the text describes. The house is copied from
// scenes/elizabeth-hides (ELIZABETH_HOUSE), with the door open as on Day 10 and the basket moved beside the loom.
const VERSES = {
  abode: 'And Mary abode with her about three months,', // Luke 1:56
  returned: 'and returned to her own house.', // Luke 1:56
};

// ---- Elizabeth's house (x -5.5..5.5, y -3.8..3.8; the inner room is the back-left corner, x < -1.5, y < .4) ----
// copied from scenes/elizabeth-hides; the outer door stands open (as on Day 10) and the basket of wool is by the loom
const PLASTER = '#e8dcc4', WOOD = '#6a4c36';
const NICHE = [-2.95, -3.72]; // the lamp in the niche of the inner room's back wall
const ELIZABETH_HOUSE = {
  rooms: [[-5.5, -3.8, 5.5, 3.8]],
  ground: [
    // the inner room's floor is beaten earth, smoothed with lime; the main room is laid with stone
    { kind: 'flat', from: [-5.5, -3.8], to: [-1.5, .4], color: '#b49670' },
  ],
  props: [
    // the outer walls, on the two back edges: a window and the door, open, in the main room; a high window in the inner room
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [-5.5, -3.8], to: [5.5, -3.8], height: 3, openings: [
      { kind: 'niche', at: -3.2, width: .5, sill: 1.1, height: .55 },
      { kind: 'window', id: 'daylight', at: .7, width: 1, sill: 1.25, height: 1 },
      { kind: 'door', id: 'doorlight', at: 3.1, width: 1.2, beam: true },
    ] },
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [-5.5, -3.8], to: [-5.5, 3.8], height: 3, openings: [
      { kind: 'window', id: 'quiet', at: -3.3, width: .7, sill: 1.55, height: .6, lattice: false },
    ] },
    // the low partition round the inner room, with its doorway
    { type: 'wall', style: 'plaster', color: PLASTER, from: [-1.5, -3.8], to: [-1.5, .4], height: 1.1, thick: .2, outside: 1, openings: [
      { kind: 'door', at: -2.4, width: 1.3, fill: false },
    ] },
    { type: 'wall', style: 'plaster', color: PLASTER, from: [-5.5, .4], to: [-1.4, .4], height: .75, thick: .2, outside: 1 },

    // the main room
    { type: 'loom', id: 'loom', label: 'Loom', at: [-.5, -3.66], along: 'x', width: 1.5, height: 2.3, cloth: '#c8b48c', band: '#6e4040' },
    { type: 'basket', id: 'wool', label: 'Basket of wool', at: [-.95, -2.65], fill: 'wool', spindle: true },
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
  // morning, as on Day 10: the sun higher than Day 4's and whiter
  sun: { dir: [.8, .9], color: [1.08, 1.02, .9], strength: .66, glow: .7, beam: '#f4ecd8' },
  elizabeth: { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' },
};
// ---- end of the house ----

const ELIZABETH = [0, -2.9];     // at her loom, facing it
const SPIN = [-.75, -1.85];       // where Mary kneels to spin: at the basket, a little to Elizabeth's left
const WOOL = [-.95, -2.65];
const DOOR = [3.7, -3.8];        // the middle of the open door
const CYCLE = 3.2, DAYS = 3;     // three days and nights, about 3 s each
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DAYLIGHT = ['day', 'daylight', 'quiet', 'doorlight']; // everything the day lights, faded together

window.TABLEAU = {
  title: 'Three months together',
  alt: 'Elizabeth’s house of two rooms in the morning, the outer door open with daylight in it. An older woman stands at her loom; a young woman in a blue head cloth kneels beside her at a basket of wool and spins, while the light in the room goes from day to night and back three times. Then she rises and turns to the bright open door.',
  view: { originY: 4 },
  page: { bg: '#15141a', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: '#bba88a', rooms: ELIZABETH_HOUSE.rooms, patches: ELIZABETH_HOUSE.ground },
  // soft steps on the plastered floor and air from the morning outside; she sits down to the work (sound.js)
  sound: { floor: 'plaster', ambience: 'breeze' },

  light: {
    // a night ambient, with the day as a broad soft light over the whole house that the passing days fade
    ambient: [.44, .43, .52],
    sun: { ...ELIZABETH_HOUSE.sun, sky: '#cfdce8' },
    lights: [
      { id: 'day', at: [0, 0, 7], color: [.34, .32, .27], radius: 16, strength: 1, on: 1 },
      // the lamps, low by day, warm by night
      { id: 'niche', at: [NICHE[0], NICHE[1] + .5, 1.5], color: [1.2, .84, .5], radius: 4, strength: 1, on: .2, flicker: .08 },
      { id: 'lamp', at: [2.9, .2, 1.6], color: [1.1, .8, .5], radius: 3.4, strength: .8, on: .15, flicker: .07 },
      // the morning just outside the open door: it brightens when she turns to go
      { id: 'outside', at: [DOOR[0], DOOR[1] - .7, 1.1], color: [1.12, 1.06, .9], radius: 3.2, strength: 1.2, on: 0 },
    ],
  },

  // Mary, dressed as on Days 5–11, in the main room
  player: {
    style: 'robe', at: [3.2, -1.0], facing: 170,
    colors: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' },
  },
  props: [
    ...ELIZABETH_HOUSE.props,
    // Elizabeth, dressed as on Day 4, at her loom
    { type: 'person', id: 'elizabeth', label: 'Elizabeth', labelReach: 1.6, at: ELIZABETH, facing: -90, pose: 'stand', colors: ELIZABETH_HOUSE.elizabeth },
  ],

  hooks: [
    // the one beat: the basket of wool by the loom; walk up to it, or click or tap it
    { prop: 'wool', guide: true, prompt: 'spin', reach: .65, use: t => sit(t), done: t => !!t.state.sat },
  ],

  hint: (t, touch) => t.state.sat ? '' : touch ? 'sit and spin with Elizabeth, or tap the basket of wool' : 'sit and spin with Elizabeth',

  update(t) {
    const s = t.state, p = t.player;
    // she steps to the spot beside the basket (a key still held when she arrived only delays it), faces it, kneels
    // and works
    if (s.sat && !s.settled) {
      if (Math.hypot(p.x - SPIN[0], p.y - SPIN[1]) < .06 || t.time - s.sat > 3) {
        s.settled = t.time;
        t.hold(2);
        t.face(WOOL[0], WOOL[1]);
        t.pose('work');
        t.sound('rustle');
        t.say(VERSES.abode, DAYS * CYCLE + 1.5);
      } else t.walkTo(SPIN[0], SPIN[1]);
    }
    // the days pass while the first line is on screen: day to night and back, three times, smoothly
    if (s.settled && !s.passing && (showing(VERSES.abode) || t.time - s.settled > 2)) s.passing = t.time;
    if (s.passing && !s.passed) {
      const age = t.time - s.passing;
      let night;
      if (REDUCED) night = age < DAYS * CYCLE ? .6 * (1 - Math.cos(2 * Math.PI * age / (DAYS * CYCLE))) / 2 : 0; // one slow evening
      else night = age < DAYS * CYCLE ? (1 - Math.cos(2 * Math.PI * age / CYCLE)) / 2 : 0;
      for (const id of DAYLIGHT) t.light(id, 1 - .88 * night, .05);
      t.light('niche', .2 + 1.05 * night, .05);
      t.light('lamp', .15 + .85 * night, .05);
      if (age >= DAYS * CYCLE) {
        s.passed = t.time;
        t.say(VERSES.returned, Infinity);
      }
    }
    // "and returned to her own house": she rises and turns to the open door, and the doorway brightens
    if (s.passed && !s.rose && showing(VERSES.returned)) {
      s.rose = t.time;
      if (p.pose === 'work') t.pose(null);
      t.face(DOOR[0], DOOR[1]);
      t.light('outside', 1, 2.5);
    }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function sit(t) {
  if (t.state.sat) return;
  t.state.sat = t.time;
  t.walkTo(SPIN[0], SPIN[1]);
}
