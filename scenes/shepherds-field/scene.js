// Day 24 · The shepherds · Luke 2:8–14 (Berean Standard Bible).
// A hillside at night: sheep, two shepherds by a fire, an olive tree, a low stone fold. You are a shepherd too.
// Walk to the middle of the field (or tap the sky, and you walk there): the angel of the Lord comes upon them, a
// light of a man's height standing near, and the glory of the Lord shines round about; the shepherd kneels, sore
// afraid. The angel speaks, and when the page with the heavenly host is on screen a soft light opens high in the
// sky and the caption gives their song. Light only: no figure is drawn.
const VERSES = {
  watch: 'And there were shepherds residing in the fields nearby, keeping watch over their flocks by night.', // Luke 2:8
  glory: 'Just then an angel of the Lord stood before them, and the glory of the Lord shone around them, and they were terrified.', // Luke 2:9
  fear: 'But the angel said to them, “Do not be afraid! For behold, I bring you good news of great joy that will be for all the people:', // Luke 2:10
  born: 'Today in the city of David a Savior has been born to you. He is Christ the Lord!', // Luke 2:11
  sign: 'And this will be a sign to you: You will find a baby wrapped in swaddling cloths and lying in a manger.”', // Luke 2:12
  host: 'And suddenly there appeared with the angel a great multitude of the heavenly host, praising God and saying:', // Luke 2:13
  song: '“Glory to God in the highest, and on earth peace to men on whom His favor rests!”', // Luke 2:14
};
const MIDDLE = [0, 0];       // the middle of the field: the guide arrow's tip is on it, and its zone is small
const ANGEL = [-3.1, .5];  // where the angel stands, clear of the shepherd, the fire and the sheep

window.TABLEAU = {
  title: 'The shepherds',
  alt: 'A hillside at night under stars: sheep, an olive tree, a low stone fold, and shepherds by a small fire. A light of a man’s height comes to stand in the field, the glory shines round about, and a soft light opens high in the sky.',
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
      // the angel of the Lord, as on Days 1–7: a light of a man's height that casts light round it; named once it comes
      { id: 'angel', at: [ANGEL[0], ANGEL[1], 1.1], color: [1.1, 1, .78], radius: 7, strength: 1.1, on: 0,
        show: { w: .9, h: 2.4, core: 2.1 }, label: 'Angel of the Lord', labelReach: 1.8 },
      // the glory of the Lord shone round about them (Luke 2:9)
      { id: 'glory', at: [0, 0, 2], color: [.82, .78, .56], radius: 13, strength: 1, on: 0 },
      // the heavenly host (Luke 2:13): a soft light high in the sky, once its page is on screen
      { id: 'heaven', at: [0, 0, 10], color: [1, .9, .6], radius: 9, strength: 1, on: 0, sky: true, show: { w: 1.3, h: 2.8 } },
    ],
  },

  player: {
    style: 'robe', at: [-4.6, 5.4], facing: -50, staff: true,
    colors: { robe: '#8a7356', belt: '#5b4a3a', mantle: '#c2ad84', skin: '#c08d68', feet: '#5a4636', staff: '#6b5137' },
  },

  props: [
    { type: 'stones', label: 'Sheepfold', labelReach: 1.6, from: [-3, -9], to: [7, -9] },
    { type: 'tree', id: 'tree', label: 'Olive tree', labelReach: 1.6, at: [-7.2, 1.6], scale: .8, seed: 5 },
    { type: 'rock', at: [7.2, -6.2], r: .6 },
    { type: 'rock', at: [-6.6, -6.8], r: .5 },
    { type: 'rock', at: [4.6, 6.6], r: .4 },
    { type: 'bush', at: [-7.8, -1.2], r: .6, color: '#3e5a3c' },
    { type: 'bush', at: [6.6, -8.2], r: .5, color: '#3e5a3c' },
    { type: 'fire', id: 'fire', label: 'Fire', labelReach: 1.4, at: [2.5, -2] },
    { type: 'person', label: 'Shepherd', at: [3.7, -1.1], facing: -145, pose: 'kneel', colors: { robe: '#7d6a52', mantle: '#b5a07a' } },
    { type: 'person', label: 'Shepherd', at: [1.5, -3.3], facing: 55, pose: 'staff', colors: { robe: '#6b5a4a', mantle: '#9c8a6c' } },
    // the flock: not labelled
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
    // the one beat: walk to the middle of the field (or click or tap it). The zone is small, so it fires where the
    // arrow points, and the shepherd then steps onto the spot itself.
    { zone: [MIDDLE[0], MIDDLE[1], .6], guide: true, enter: t => glory(t), done: t => !!t.state.glory },
  ],

  // a tap on the sky walks the shepherd to the middle of the field, where it comes
  tapSky: t => { if (!t.state.glory) t.walkTo(MIDDLE[0], MIDDLE[1]); },
  hint: (t, touch) => t.state.glory ? '' : touch ? 'walk to the middle of the field, or tap the sky' : 'walk to the middle of the field, or click the sky',

  start(t) {
    t.loop('fire');
    t.say(VERSES.watch, 6);
  },

  update(t) {
    const s = t.state, p = t.player;
    // he steps onto the spot (a key still held only delays it); the angel comes, and he kneels before it, sore afraid
    // the angel comes with its page (2:9), once 2:8 has been read, not before
    if (s.glory && !s.angel && showing(VERSES.glory)) {
      s.angel = t.time;
      t.light('angel', 1, 2.5);
      t.light('glory', 1, 3.5);
      t.sound('angel');
    }
    if (s.glory && !s.settled) {
      const there = Math.hypot(p.x - MIDDLE[0], p.y - MIDDLE[1]) < .06 || t.time - s.glory > 3;
      if (there && s.angel) {
        s.settled = true;
        t.hold(2);
        t.face(ANGEL[0], ANGEL[1]);
        t.pose('kneel');
        t.sound('rustle');
      } else if (!there) t.walkTo(MIDDLE[0], MIDDLE[1]);
    }
    // the heavenly host, with its page (Caleb, 30 Nov 2026: reveals come with the page that names them)
    if (s.glory && !s.host && showing(VERSES.host)) {
      s.host = true;
      t.light('heaven', 1, 3.5);
      t.light('glory', 1.2, 3.5);
      t.sound('angel', { variant: 'choir' }); // a multitude of the heavenly host (Luke 2:13)
    }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function glory(t) {
  if (t.state.glory) return;
  t.state.glory = t.time;
  t.walkTo(MIDDLE[0], MIDDLE[1]);
  // 2:8, if it is still showing, reads its last page sooner, so the angel comes with 2:9 without a long wait
  t.say(VERSES.glory, 1, { cut: true });
  for (const k of ['fear', 'born', 'sign', 'host']) t.say(VERSES[k], 1);
  t.say(VERSES.song, Infinity);
}
