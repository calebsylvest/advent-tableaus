// Day 25 · The manger · Luke 2:7, 16 (Berean Standard Bible).
// A plain stable by lamplight: the manger with the child, Mary and Joseph, an ox, a donkey, a few sheep.
// You are one of the shepherds, come in from the field. Walk up to the manger, or tap it: you go round to its end,
// kneel, the light warms, and the caption gives the verses.
const VERSES = {
  found: 'So they hurried off and found Mary and Joseph and the Baby, who was lying in the manger.', // Luke 2:16
  laid: 'And she gave birth to her firstborn, a Son. She wrapped Him in swaddling cloths and laid Him in a manger, because there was no room for them in the inn.', // Luke 2:7
};
const MANGER = [-2.6, -2.6];
const KNEEL = [-.35, -3.75]; // beside the manger's end, where he kneels: to the right of Mary, clear of her and the manger

window.TABLEAU = {
  title: 'The manger',
  alt: 'A stable at night by lamplight: Mary and Joseph beside a manger where the child lies, with an ox, a donkey and sheep. A shepherd comes in and kneels at the manger.',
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
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [-.6, -5], height: 1.3 },
    { type: 'manger', id: 'manger', label: 'The manger', at: MANGER, along: 'x' },
    { type: 'person', label: 'Mary', labelReach: 1.6, at: [-2.5, -3.9], facing: 90, pose: 'pray', colors: { robe: '#d8cfc0', mantle: '#4f6a9a', belt: '#4f6a9a' } },
    { type: 'person', label: 'Joseph', labelReach: 1.6, at: [-4.3, -2.7], facing: 10, pose: 'staff', colors: { robe: '#7a5a42', mantle: '#a68a64' } },
    { type: 'animal', kind: 'ox', id: 'ox', label: 'Ox', at: [-5.4, -.6], facing: -30, lying: true },
    { type: 'animal', kind: 'donkey', label: 'Donkey', at: [-5.1, -5.4], facing: 30 },
    // the sheep: not labelled
    { type: 'sheep', at: [1, -5.8], facing: 200 },
    { type: 'sheep', at: [-5.8, 2.2], facing: -40, lying: true },
  ],

  hooks: [
    // the one beat: walk up to the manger (or click or tap it): the arrow is over it, and it fires within a step
    { prop: 'manger', guide: true, prompt: 'kneel', reach: 1, use: t => moment(t), done: t => !!t.state.found },
  ],

  hint: (t, touch) => t.state.found ? '' : touch ? 'walk to the manger, or tap it' : 'walk to the manger, or click it',

  update(t) {
    const s = t.state, p = t.player;
    // he goes round to the manger's end (a key still held only delays it), faces the child and kneels; the light warms
    if (s.found && !s.settled) {
      if (Math.hypot(p.x - KNEEL[0], p.y - KNEEL[1]) < .06 || t.time - s.found > 3) {
        s.settled = t.time;
        t.hold(2);
        t.face(MANGER[0], MANGER[1]);
        t.pose('kneel');
        t.sound('rustle');
        t.light('manger', 1, 3);
        t.light('lamp', 1.25, 3);
        t.sound('warm'); // the light at the manger warms
      } else t.walkTo(KNEEL[0], KNEEL[1]);
    }
    if (s.found && !s.laid && t.time - s.found > 7.5) {
      s.laid = true;
      t.say(VERSES.laid, Infinity);
    }
  },
};

function moment(t) {
  if (t.state.found) return;
  t.state.found = t.time;
  t.walkTo(KNEEL[0], KNEEL[1]);
  t.say(VERSES.found, 7.5);
}
