// Day 23 · Keeping watch by night · Luke 2:8 (Berean Standard Bible).
// Day 24's hillside field (scenes/shepherds-field), the same place on the night before the glory: sheep, two shepherds
// by their fire, an olive tree, a low stone fold, and the stars. The fire has burned low. You are a shepherd with
// your staff: go to the fire, kneel and feed it; it catches, and its light grows out over the flock. Then he rises
// and stands watch over them, and the verse is said. Nothing is shown beyond what the text describes: no angel.
const VERSES = {
  watch: 'And there were shepherds residing in the fields nearby, keeping watch over their flocks by night.', // Luke 2:8
};
const FIRE = [2.5, -2];      // Day 24's fire
const FEED = [1.62, -1.45];  // where he kneels to feed it: beside it on screen, clear of it and the other shepherds
const FLOCK = [-3.2, -4.2];  // the sheep he turns to watch

window.TABLEAU = {
  title: 'Keeping watch by night',
  alt: 'A hillside at night under stars: sheep, an olive tree, a low stone fold, and two shepherds by a small fire that has burned low. A third shepherd with a staff kneels at the fire and feeds it; it catches, its light grows out over the sheep, and he rises to keep watch over the flock.',
  view: { originY: 34, shadowX: .8, shadowY: -.4 },
  page: { bg: '#101629', ink: '#e8e4d6', muted: '#8c93ab' },
  stars: 9, // per thousand sky pixels

  ground: { base: 'grass', stripes: false, patches: [{ kind: 'soil', from: [1.7, -2.8], to: [3.3, -1.2], color: '#6a5642' }] },
  // steps through the grass, faint wind on the hill; the fire catching and burning (sound.js)
  sound: { floor: 'grass', ambience: 'wind' },

  light: {
    ambient: [.28, .34, .6],
    lights: [
      // the fire burned low: a small glow on the stones and the two shepherds by it
      { id: 'embers', at: [FIRE[0], FIRE[1], .4], color: [1.3, .7, .38], radius: 2.2, strength: .8, flicker: .12 },
      // the fire fed: its light grows out over the flock (Day 24's fire, a little wider)
      { id: 'fire', at: [FIRE[0], FIRE[1], .6], color: [1.35, .82, .42], radius: 6.6, strength: 1.35, flicker: .18, on: 0 },
    ],
  },

  player: {
    style: 'robe', at: [-4.6, 5.4], facing: -50, staff: true,
    colors: { robe: '#8a7356', belt: '#5b4a3a', mantle: '#c2ad84', skin: '#c08d68', feet: '#5a4636', staff: '#6b5137' },
  },

  // Day 24's field, as there
  props: [
    { type: 'stones', label: 'Sheepfold', labelReach: 1.6, from: [-3, -9], to: [7, -9] },
    { type: 'tree', id: 'tree', label: 'Olive tree', labelReach: 1.6, at: [-7.2, 1.6], scale: .8, seed: 5 },
    { type: 'rock', at: [7.2, -6.2], r: .6 },
    { type: 'rock', at: [-6.6, -6.8], r: .5 },
    { type: 'rock', at: [4.6, 6.6], r: .4 },
    { type: 'bush', at: [-7.8, -1.2], r: .6, color: '#3e5a3c' },
    { type: 'bush', at: [6.6, -8.2], r: .5, color: '#3e5a3c' },
    { type: 'fire', id: 'fire', label: 'Fire', labelReach: 1.4, at: FIRE },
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
    // the one beat: the fire; walk up to it (or click or tap it), and he kneels and feeds it
    { prop: 'fire', guide: true, prompt: 'tend the fire', reach: .95, use: t => tend(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'tend the fire, or tap it' : 'tend the fire',

  update(t) {
    const s = t.state, p = t.player;
    // he goes to his place at the fire (a key still held only delays it), kneels facing it and feeds it
    if (s.came && !s.kneel) {
      if (Math.hypot(p.x - FEED[0], p.y - FEED[1]) < .06 || t.time - s.came > 5) {
        s.kneel = t.time;
        t.face(FIRE[0], FIRE[1]);
        t.pose('work');
        t.sound('rustle');
        t.hold(4);
      } else t.walkTo(FEED[0], FEED[1]);
    }
    // it catches: its light grows out over the flock, and the verse
    if (s.kneel && !s.caught && t.time - s.kneel > 1.8) {
      s.caught = t.time;
      t.sound('whoosh');
      t.loop('fire');
      t.light('fire', 1, REDUCED ? .01 : 3.5);
      t.light('embers', .4, REDUCED ? .01 : 3.5);
      t.say(VERSES.watch, Infinity);
    }
    // then the quiet watch: he rises and turns to the flock
    if (s.caught && !s.watch && t.time - s.caught > 2.6) {
      s.watch = t.time;
      t.pose(null);
      t.face(FLOCK[0], FLOCK[1]);
      t.hold(1.5);
    }
    // the fire's name tag would sit on him while he kneels at it
    if (s.kneel) t.quiet(p.pose === 'work');
  },
};

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function tend(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(FEED[0], FEED[1]);
}
