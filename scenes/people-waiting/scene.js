// Day 3 · The people waiting outside · Luke 1:21–23 (King James Version).
// The court before the temple at dusk: a stone wall with the doorway of the holy place behind its steps, lamps on
// posts, and the people standing in the court, waiting. You are Zechariah, come out of the doorway. Walk down to
// the people: he cannot speak to them, he beckons, and remains speechless; a small "…" over him marks it.
// Nothing is shown beyond what the text describes.
const VERSES = {
  waited: 'And the people waited for Zacharias, and marvelled that he tarried so long in the temple.', // Luke 1:21
  speechless: 'And when he came out, he could not speak unto them: and they perceived that he had seen a vision in the temple: for he beckoned unto them, and remained speechless.', // Luke 1:22
  departed: 'And it came to pass, that, as soon as the days of his ministration were accomplished, he departed to his own house.', // Luke 1:23
};
const GOLD = '#c29a42', STONE = '#b8ab92', DOOR = 1.3; // the doorway spans -DOOR..DOOR on the back wall
const PEOPLE = [[-2.2, 1.6], [-.6, 2.9], [1.4, 2.4], [2.9, .9], [-3.4, -.2], [.6, 4.4], [2.6, 3.9], [-2, 4]];
const MEET = [.3, -1.4]; // where Zechariah stands before them, in the open between the steps and the people

window.TABLEAU = {
  title: 'The people waiting outside',
  alt: 'The stone court before the temple at dusk: people in robes stand waiting, facing the doorway at the top of a few steps, where a priest in white has come out.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#16151d', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: STONE, half: 7.4 },

  light: {
    // dusk: dim and a little blue, warmed by the lamps and the light from the doorway
    ambient: [.5, .48, .62],
    lights: [
      { id: 'lampL', at: [-4.6, -4.4, 1.9], color: [1.05, .78, .48], radius: 6, strength: 1.1, flicker: .07 },
      { id: 'lampR', at: [4.6, -4.4, 1.9], color: [1.05, .78, .48], radius: 6, strength: 1.1, flicker: .07 },
      { id: 'door', at: [0, -6.6, 1.4], color: [1, .78, .46], radius: 4.4, strength: .9 },
    ],
  },

  // Zechariah has come out of the doorway, at the foot of the steps
  player: {
    style: 'robe', at: [0, -4.5], facing: 90,
    colors: { robe: '#ebe5d6', belt: '#4d5f9a', mantle: '#f1ece0', skin: '#c49270', feet: '#c49270' },
  },

  props: [
    { type: 'wall', style: 'stone', color: STONE, from: [-7.4, -7.4], to: [-7.4, 7.2], height: 3.4 },
    { type: 'wall', style: 'stone', color: STONE, from: [-7.4, -7.4], to: [-DOOR - .3, -7.4], height: 3.4 },
    { type: 'wall', style: 'stone', color: STONE, from: [DOOR + .3, -7.4], to: [7.2, -7.4], height: 3.4 },
    // the doorway of the holy place: dark within, gold posts and lintel, three steps up to it
    { type: 'box', id: 'doorway', label: 'The temple', from: [-DOOR, -7.55, 0], to: [DOOR, -7.3, 3.4], color: '#3a2a22' },
    { type: 'box', from: [-DOOR - .3, -7.55, 0], to: [-DOOR, -7.1, 3.4], color: GOLD },
    { type: 'box', from: [DOOR, -7.55, 0], to: [DOOR + .3, -7.1, 3.4], color: GOLD },
    { type: 'box', from: [-DOOR - .3, -7.55, 3.05], to: [DOOR + .3, -7.1, 3.4], color: GOLD, shadow: false },
    { type: 'stairs', from: [-2.2, -7.28], to: [2.2, -5.4], steps: 3, height: .7, color: '#c9bea6' },
    { type: 'lamp', at: [-4.6, -4.4], height: 1.3 },
    { type: 'lamp', at: [4.6, -4.4], height: 1.3 },
    // the people, waiting and facing the doorway
    ...PEOPLE.map(([x, y], n) => ({
      type: 'person', label: 'The people', at: [x, y], facing: Math.atan2(-6.4 - y, -x) * 180 / Math.PI + (n % 3 - 1) * 8,
      pose: n === 4 ? 'pray' : 'stand', scale: n === 5 ? .95 : 1,
      colors: [{ robe: '#7d6a52', mantle: '#b5a07a' }, { robe: '#5d6a82', mantle: '#a89a80' }, { robe: '#8a5a44', mantle: '#c2ad84' }, { robe: '#6b5a4a', mantle: '#d2c4a4' }][n % 4],
    })),
  ],

  hooks: [
    // the one beat: walk down to the people (or click or tap the ground before them)
    { zone: [MEET[0], MEET[1], 1.4], guide: true, enter: t => meet(t), done: t => !!t.state.met },
  ],

  hint: (t, touch) => t.state.met ? '' : touch ? 'walk down to the people, or tap the ground before them' : 'walk down to the people',

  start(t) {
    silence.hide();
    t.say(VERSES.waited, 6);
  },

  update(t) {
    const s = t.state;
    // he remains speechless: a small "…" over him while that line shows
    if (s.met && !s.silent && silence.lineShowing(VERSES.speechless)) s.silent = t.time;
    if (s.silent) silence.show(t, t.time - s.silent);
  },
};

function meet(t) {
  if (t.state.met) return;
  t.state.met = t.time;
  t.hold(2);
  t.face(0, 2.6);
  t.say(VERSES.speechless, 1);
  t.say(VERSES.departed, Infinity);
}

// The "…" over Zechariah: a small tag like the object labels, placed over his head each frame, in this scene only.
const silence = (() => {
  let node = null;
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function make() {
    node = document.createElement('div');
    node.id = 'silence';
    node.setAttribute('aria-hidden', 'true');
    node.textContent = '…';
    Object.assign(node.style, {
      position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', font: '13px/15px ui-monospace, Menlo, monospace',
      padding: '1px 7px 3px', color: '#1c1b19', background: '#eee8da', border: '1px solid #1c1b19', boxShadow: 'inset 0 -2px 0 #b9b1a8', opacity: '0',
    });
    document.body.append(node);
  }
  return {
    lineShowing: text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; },
    hide() { if (node) { node.style.opacity = '0'; node.dataset.shown = ''; } },
    // fade in over .3 s, hold, fade out by 5 s (shown then gone, without the fades, under reduced motion)
    show(t, age) {
      if (!node) make();
      const a = STILL ? (age < 4.5 ? 1 : 0) : age < .3 ? age / .3 : age < 4 ? 1 : Math.max(0, 1 - (age - 4));
      node.style.opacity = String(a);
      node.dataset.shown = a > 0 ? '1' : '';
      if (!a) return;
      const p = project(t.player.x, t.player.y, 2.3), b = canvas.getBoundingClientRect();
      const x = b.left + p.sx * b.width / W, y = b.top + p.sy * b.height / H;
      node.style.transform = `translate(${Math.round(x - node.offsetWidth / 2)}px, ${Math.round(y - node.offsetHeight)}px)`;
    },
  };
})();
