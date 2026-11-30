// Day 24 · The shepherds · Luke 2:8–14 (King James Version).
// A hillside at night: sheep, two shepherds by a fire, an olive tree, a low stone fold. You are a shepherd too.
// Walk to the middle of the field, or tap the sky: the glory of the Lord shines round about, and the caption
// gives the song of the heavenly host. The light stays soft and abstract: no figure is drawn.
const VERSES = {
  glory: 'And, lo, the angel of the Lord came upon them, and the glory of the Lord shone round about them: and they were sore afraid.', // Luke 2:9
  song: 'Glory to God in the highest, and on earth peace, good will toward men.', // Luke 2:14
};

window.TABLEAU = {
  title: 'The shepherds',
  alt: 'A hillside at night under stars: sheep, an olive tree, and shepherds by a small fire.',
  view: { originY: 34, shadowX: .8, shadowY: -.4 },
  page: { bg: '#101629', ink: '#e8e4d6', muted: '#8c93ab' },
  stars: 9, // per thousand sky pixels

  ground: { base: 'grass', stripes: false, patches: [{ kind: 'soil', from: [1.7, -2.8], to: [3.3, -1.2], color: '#6a5642' }] },
  // steps through the grass, faint wind on the hill and the shepherds' small fire; the angel, then the host (sound.js)
  sound: { floor: 'grass', ambience: 'wind' },

  light: {
    ambient: [.3, .36, .62],
    lights: [
      { id: 'fire', at: [2.5, -2, .6], color: [1.35, .82, .42], radius: 4.4, strength: 1, flicker: .18 },
      { id: 'glory', at: [0, 0, 2], color: [.82, .78, .56], radius: 13, strength: 1, on: 0 },
      { id: 'heaven', at: [0, 0, 10], color: [1, .9, .6], radius: 9, strength: 1, on: 0, sky: true, show: { w: 1.3, h: 2.8 } },
    ],
  },

  player: {
    style: 'robe', at: [-4.6, 5.4], facing: -50, staff: true,
    colors: { robe: '#8a7356', belt: '#5b4a3a', mantle: '#c2ad84', skin: '#c08d68', feet: '#5a4636', staff: '#6b5137' },
  },

  props: [
    { type: 'stones', from: [-3, -9], to: [7, -9] },
    { type: 'tree', at: [-7.2, 1.6], scale: .8, seed: 5 },
    { type: 'rock', at: [7.2, -6.2], r: .6 },
    { type: 'rock', at: [-6.6, -6.8], r: .5 },
    { type: 'rock', at: [4.6, 6.6], r: .4 },
    { type: 'bush', at: [-7.8, -1.2], r: .6, color: '#3e5a3c' },
    { type: 'bush', at: [6.6, -8.2], r: .5, color: '#3e5a3c' },
    { type: 'fire', id: 'fire', at: [2.5, -2] },
    { type: 'person', at: [3.7, -1.1], facing: -145, pose: 'kneel', colors: { robe: '#7d6a52', mantle: '#b5a07a' } },
    { type: 'person', at: [1.5, -3.3], facing: 55, pose: 'staff', colors: { robe: '#6b5a4a', mantle: '#9c8a6c' } },
    { type: 'sheep', at: [-2.5, -4.6], facing: 30 },
    { type: 'sheep', at: [-4.2, -2.8], facing: -20, lying: true },
    { type: 'sheep', at: [-1.2, -6.6], facing: 160 },
    { type: 'sheep', at: [-5.4, -5.6], facing: 80, lying: true },
    { type: 'sheep', at: [5.2, 2.6], facing: 200 },
    { type: 'sheep', at: [6.3, 1], facing: 120, lying: true },
    { type: 'sheep', at: [-3.8, 2.6], facing: -60 },
    { type: 'sheep', at: [.8, 5.4], facing: 10, lying: true },
  ],

  hooks: [
    { zone: [0, 0, 2], guide: true, enter: t => glory(t), done: t => !!t.state.glory },
    { prop: 'fire', prompt: 'warm your hands', reach: 1.1, use: t => t.say('And there were in the same country shepherds abiding in the field, keeping watch over their flock by night.', 6) }, // Luke 2:8
  ],

  tapSky: t => glory(t),
  hint: (t, touch) => t.state.glory ? '' : touch ? 'walk to the middle of the field, or tap the sky' : 'walk to the middle of the field, or click the sky',

  start(t) {
    t.loop('fire');
  },

  update(t) {
    const s = t.state;
    if (s.glory && !s.sang && t.time - s.glory > 7) {
      s.sang = true;
      t.sound('angel', { variant: 'choir' }); // a multitude of the heavenly host (Luke 2:13)
      t.say(VERSES.song, Infinity);
    }
  },
};

function glory(t) {
  if (t.state.glory) return;
  t.state.glory = t.time;
  t.light('glory', 1, 3.5);
  t.light('heaven', 1, 3.5);
  t.sound('angel');
  t.say(VERSES.glory, 7);
}
