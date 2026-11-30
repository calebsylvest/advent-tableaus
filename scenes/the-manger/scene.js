// Day 25 · The manger · Luke 2:7, 16 (King James Version).
// A plain stable by lamplight: the manger with the child, Mary and Joseph, an ox, a donkey, a few sheep.
// You are one of the shepherds, come in from the field. Walk up to the manger, or tap it: you kneel, the light
// warms, and the caption gives the verses.
const VERSES = {
  found: 'And they came with haste, and found Mary, and Joseph, and the babe lying in a manger.', // Luke 2:16
  laid: 'And she brought forth her firstborn son, and wrapped him in swaddling clothes, and laid him in a manger; because there was no room for them in the inn.', // Luke 2:7
};
const MANGER = [-2.6, -2.6];

window.TABLEAU = {
  title: 'The manger',
  alt: 'A stable at night by lamplight: Mary and Joseph beside a manger where the child lies, with an ox, a donkey and sheep.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#131521', ink: '#ece4d2', muted: '#958f9e' },
  stars: 4,

  // steps on the earth and straw, the stable at night: the lamp and a few crickets far off (sound.js)
  sound: { floor: 'earth', ambience: 'night' },

  ground: {
    base: 'flat', color: '#8f7552', half: 7.4,
    patches: [
      { kind: 'soil', from: [-4.6, -4.4], to: [-.8, -1], color: '#c4a25a' },
      { kind: 'soil', from: [-6.9, -6.9], to: [-3.8, -4.4], color: '#b8984f' },
    ],
  },

  light: {
    ambient: [.42, .38, .55],
    lights: [
      { id: 'lamp', at: [-.6, -5, 1.6], color: [1.2, .86, .52], radius: 6, strength: 1, flicker: .07 },
      { id: 'manger', at: [MANGER[0], MANGER[1], 1.1], color: [1, .8, .5], radius: 4, strength: 1, on: 0 },
    ],
  },

  player: {
    style: 'robe', at: [3.8, 3.8], facing: -135, staff: true,
    colors: { robe: '#8a7356', belt: '#5b4a3a', mantle: '#c2ad84', skin: '#c08d68', feet: '#5a4636', staff: '#6b5137' },
  },

  props: [
    { type: 'wall', from: [-7.2, -7.2], to: [-7.2, 7], height: 3 },
    { type: 'wall', from: [-7.2, -7.2], to: [7, -7.2], height: 3 },
    { type: 'box', from: [-7.3, -7.3, 2.9], to: [-6.1, 7, 3.15], color: '#6a5442', shadow: false },
    { type: 'box', from: [-7.3, -7.3, 2.9], to: [7, -6.1, 3.15], color: '#6a5442', shadow: false },
    { type: 'box', from: [3.6, -6.8, 0], to: [5.2, -5.8, .8], color: '#c8a55a' },
    { type: 'box', from: [5.4, -6.8, 0], to: [6.6, -5.8, .6], color: '#c09a52' },
    { type: 'box', from: [-6.8, 3, 0], to: [-5.8, 4.6, .8], color: '#c8a55a' },
    { type: 'lamp', id: 'lamp', at: [-.6, -5], height: 1.3 },
    { type: 'manger', id: 'manger', at: MANGER, along: 'x' },
    { type: 'person', at: [-2.5, -3.9], facing: 90, pose: 'pray', colors: { robe: '#d8cfc0', mantle: '#4f6a9a', belt: '#4f6a9a' } },
    { type: 'person', at: [-4.3, -2.7], facing: 10, pose: 'staff', colors: { robe: '#7a5a42', mantle: '#a68a64' } },
    { type: 'animal', kind: 'ox', at: [-5.4, -.6], facing: -30, lying: true },
    { type: 'animal', kind: 'donkey', at: [-5.1, -5.4], facing: 30 },
    { type: 'sheep', at: [1, -5.8], facing: 200 },
    { type: 'sheep', at: [-5.8, 2.2], facing: -40, lying: true },
  ],

  hooks: [
    { prop: 'manger', guide: true, prompt: 'kneel', reach: 1.3, use: t => moment(t), done: t => !!t.state.found },
    { zone: [MANGER[0], MANGER[1], 2.1], enter: t => moment(t) },
  ],

  hint: (t, touch) => t.state.found ? '' : touch ? 'walk to the manger, or tap it' : 'walk to the manger, or click it',

  update(t) {
    const s = t.state;
    if (s.found && !s.laid && t.time - s.found > 7.5) {
      s.laid = true;
      t.say(VERSES.laid, Infinity);
    }
  },
};

function moment(t) {
  if (t.state.found) return;
  t.state.found = t.time;
  t.hold(2); // stop and stay a moment
  t.face(MANGER[0], MANGER[1]);
  t.pose('kneel');
  t.sound('rustle');
  t.light('manger', 1, 3);
  t.sound('warm'); // the light at the manger warms
  t.light('lamp', 1.25, 3);
  t.say(VERSES.found, 7.5);
}
