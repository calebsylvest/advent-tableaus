// Day 4 · Elizabeth hides herself · Luke 1:24–25 (Berean Standard Bible).
// Elizabeth's house in the hill country of Judea, late in the afternoon: a priest's family home of two rooms, with
// whitewashed plaster walls and a stone floor. The main room holds a loom by the window, a low table set with bowls
// and bread, a lamp on its stand, and the storage jars in the corner; a shut wooden door. Through a doorway in a low
// partition is the small inner room: a low bed, a lamp in a niche in the wall, and a mat under a high window. You are
// Elizabeth. Walk through into the inner room and onto the mat: she kneels, the light in the main room fades, the
// lamp in the niche warms, and the story gives her words. Two rooms rather than one big square: the withdrawing,
// out of the household's day into the quiet room, is what "remained in seclusion" looks like here. Nothing is shown beyond
// what the text describes. The house is written to be copied by later days at her house (Days 9–15).
const VERSES = {
  hid: 'After these days, his wife Elizabeth became pregnant and for five months remained in seclusion. She declared,', // Luke 1:24
  dealt: '“The Lord has done this for me. In these days He has shown me favor and taken away my disgrace among the people.”', // Luke 1:25
};

// ---- Elizabeth's house (x -5.5..5.5, y -3.8..3.8; the inner room is the back-left corner, x < -1.5, y < .4) ----
const PLASTER = '#e8dcc4', WOOD = '#6a4c36';
const MAT = [-3.5, -1.1]; // the middle of the mat in the inner room, where she kneels
const NICHE = [-2.95, -3.72]; // the lamp in the niche of the inner room's back wall
const ELIZABETH_HOUSE = {
  rooms: [[-5.5, -3.8, 5.5, 3.8]],
  ground: [
    // the inner room's floor is beaten earth, smoothed with lime; the main room is laid with stone
    { kind: 'flat', from: [-5.5, -3.8], to: [-1.5, .4], color: '#b49670' },
  ],
  props: [
    // the outer walls, on the two back edges: a window and the shut door in the main room, a high window in the inner room
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [-5.5, -3.8], to: [5.5, -3.8], height: 3, openings: [
      { kind: 'niche', at: -3.2, width: .5, sill: 1.1, height: .55 },
      { kind: 'window', id: 'daylight', at: .7, width: 1, sill: 1.25, height: 1 },
      { kind: 'door', at: 3.1, width: 1.2, shut: true },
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
  // late afternoon: the sun low and warm, so it comes in long through the windows
  sun: { dir: [1.15, 1.15], color: [1.25, .92, .58], strength: .62, glow: .75, beam: '#ffd8a0' },
  ambient: [.66, .6, .63],
  elizabeth: { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' },
};
// ---- end of the house ----

window.TABLEAU = {
  title: 'Elizabeth hides herself',
  alt: 'A house of two rooms late in the afternoon: whitewashed walls, a loom by a lattice window with sunlight falling through it, a low table with bowls and bread, storage jars, a shut wooden door. Through a low doorway is a small inner room with a bed, a lamp in a niche, and a mat under a high window; an older woman in a robe and head cloth walks in and kneels there.',
  view: { originY: 4 },
  page: { bg: '#15141a', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: '#bba88a', rooms: ELIZABETH_HOUSE.rooms, patches: ELIZABETH_HOUSE.ground },
  // soft steps on the plastered floor and air from the day outside; once she withdraws, only her lamp (sound.js)
  sound: { floor: 'plaster', ambience: 'breeze' },

  light: {
    ambient: ELIZABETH_HOUSE.ambient,
    sun: { ...ELIZABETH_HOUSE.sun, sky: '#f6d8a6' },
    lights: [
      { id: 'lamp', at: [2.9, .2, 1.6], color: [1.1, .8, .5], radius: 3.2, strength: .7, flicker: .07 },
      // the lamp in the niche: low at first, warmer once she is in the inner room
      { id: 'niche', at: [NICHE[0], NICHE[1] + .5, 1.5], color: [1.2, .84, .5], radius: 4, strength: 1, on: .45, flicker: .08 },
    ],
  },

  // Elizabeth, older, in a dark red-brown robe and a pale head cloth, by the door of her house
  player: { style: 'robe', at: [3.7, -2.3], facing: 160, colors: ELIZABETH_HOUSE.elizabeth },
  props: ELIZABETH_HOUSE.props,

  hooks: [
    // the one beat: walk through into the inner room and onto the mat (or click or tap it)
    { prop: 'mat', guide: true, prompt: 'kneel', reach: .05, use: t => withdraw(t), done: t => !!t.state.hid },
  ],

  hint: (t, touch) => t.state.hid ? '' : touch ? 'go into the inner room, or tap the mat there' : 'go through into the inner room',

  update(t) {
    const s = t.state, p = t.player;
    // she steps to the middle of the mat (a key still held when she arrived only delays it), turns to the lamp and kneels
    if (s.hid && !s.settled) {
      if (Math.hypot(p.x - MAT[0], p.y - MAT[1]) < .06 || t.time - s.hid > 3) {
        s.settled = true;
        t.hold(2);
        t.face(NICHE[0], NICHE[1]);
        t.pose('kneel');
        t.sound('rustle');
      } else t.walkTo(MAT[0], MAT[1]);
    }
  },
};

function withdraw(t) {
  if (t.state.hid) return;
  t.state.hid = t.time;
  t.walkTo(MAT[0], MAT[1]);
  // the day in the main room fades, and the small lamp in the quiet room warms
  t.light('daylight', .35, 4);
  t.light('lamp', .4, 4);
  t.light('niche', 1.25, 3);
  // the day goes quiet and her lamp warms: a soft swell, then only the lamp's faint crackle
  t.sound('warm');
  t.loop('breeze', false);
  t.loop('lamp');
  t.say(VERSES.hid, 1);
  t.say(VERSES.dealt, Infinity);
}
