// Day 5 · Gabriel comes to Nazareth · Luke 1:26–29 (King James Version).
// Mary's house in Nazareth, by day: limestone walls, an open doorway with daylight in it, a bench, a low table and
// an oil lamp. You are Mary. Walk towards the doorway: the angel comes in to her, seen as light, and greets her;
// she is troubled at his saying. The house (MARY_HOUSE) is written to be copied by Days 6–8, so each day stands on
// its own. Nothing is shown beyond what the text describes.
const VERSES = {
  sent: 'And in the sixth month the angel Gabriel was sent from God unto a city of Galilee, named Nazareth,', // Luke 1:26
  virgin: 'To a virgin espoused to a man whose name was Joseph, of the house of David; and the virgin’s name was Mary.', // Luke 1:27
  hail: 'And the angel came in unto her, and said, Hail, thou that art highly favoured, the Lord is with thee: blessed art thou among women.', // Luke 1:28
  troubled: 'And when she saw him, she was troubled at his saying, and cast in her mind what manner of salutation this should be.', // Luke 1:29
};

// ---- Mary's house in Nazareth (the same in Days 5–8) ----
const STONE = '#d9c9a6', DOORWAY = [2.4, 4.2]; // the doorway spans x 2.4..4.2 on the back wall (y = -7.4)
const ANGEL = [3.3, -5.3];                    // just inside the doorway
const MEET = [2.4, -3.4];                     // the spot before the doorway where Mary stops: the guide arrow points at it
const MARY_HOUSE = {
  ground: { base: 'flat', color: '#b0946c', half: 7.4, patches: [{ kind: 'soil', from: [-6.4, -2.2], to: [-3.8, 1.6], color: '#c3a66c' }] },
  props: [
    { type: 'wall', style: 'stone', color: STONE, from: [-7.4, -7.4], to: [-7.4, 7.2], height: 3 },
    { type: 'wall', style: 'stone', color: STONE, from: [-7.4, -7.4], to: [DOORWAY[0], -7.4], height: 3 },
    { type: 'wall', style: 'stone', color: STONE, from: [DOORWAY[1], -7.4], to: [7.2, -7.4], height: 3 },
    // the doorway: bright with daylight, under a wooden lintel
    { type: 'box', id: 'doorway', label: 'The doorway', from: [DOORWAY[0], -7.6, 0], to: [DOORWAY[1], -7.45, 2.4], color: '#f2e6c4' },
    { type: 'box', from: [DOORWAY[0] - .1, -7.6, 2.4], to: [DOORWAY[1] + .1, -7.2, 2.7], color: '#7a5a3c', shadow: false },
    { type: 'box', id: 'bench', label: 'Bench', from: [-7.1, 2.4, 0], to: [-6.3, 5.2, .45], color: '#8a6a48' },
    { type: 'box', id: 'table', label: 'Low table', from: [-3.2, -5.6, 0], to: [-1.6, -4.6, .5], color: '#94724c' },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [-5, -6.5], height: 1.3 },
    { type: 'box', from: [5.4, -6.9, 0], to: [6.6, -6, .7], color: '#a88a5a' }, // a chest
  ],
  lights: [
    { id: 'day', at: [3.3, -6.6, 1.6], color: [1.1, 1, .82], radius: 9, strength: .9 },
    { id: 'lamp', at: [-5, -6.5, 1.6], color: [1.15, .84, .52], radius: 5, strength: .8, flicker: .07 },
  ],
  ambient: [.7, .66, .68],
  mary: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' },
};
// ---- end of the house ----

window.TABLEAU = {
  title: 'Gabriel comes to Nazareth',
  alt: 'A small house in Nazareth by day: limestone walls, an open doorway full of daylight, a bench, a low table and a lamp; a young woman in a blue head cloth walks towards the doorway, where a tall soft light comes in.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#16151c', ink: '#ece4d2', muted: '#9a93a0' },

  ground: MARY_HOUSE.ground,
  light: {
    ambient: MARY_HOUSE.ambient,
    lights: [
      ...MARY_HOUSE.lights,
      // the angel comes in, seen only as light (Luke 1:28)
      { id: 'angel', at: [ANGEL[0], ANGEL[1], 1.1], color: [1.1, 1, .78], radius: 8, strength: 1, on: 0, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Gabriel', labelReach: 1.6 },
    ],
  },

  player: { style: 'robe', at: [-3.4, 1.8], facing: -45, colors: MARY_HOUSE.mary },
  props: MARY_HOUSE.props,

  hooks: [
    // the one beat: walk towards the doorway (or click or tap the floor before it). The zone is small, so it fires
    // where the arrow points, and Mary then steps onto the spot itself.
    { zone: [MEET[0], MEET[1], .7], guide: true, enter: t => greet(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'walk towards the doorway, or tap the floor before it' : 'walk towards the doorway',

  start(t) {
    t.say(VERSES.sent, 5);
    t.say(VERSES.virgin, 5);
  },

  update(t) {
    const s = t.state, p = t.player;
    // she steps onto the spot (a key still held when she arrived only delays it), stops and turns to the angel
    if (s.came && !s.settled) {
      if (Math.hypot(p.x - MEET[0], p.y - MEET[1]) < .06 || t.time - s.came > 3) {
        s.settled = true;
        t.hold(2.5);
        t.face(ANGEL[0], ANGEL[1]);
      } else t.walkTo(MEET[0], MEET[1]);
    }
  },
};

function greet(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(MEET[0], MEET[1]);
  t.light('angel', 1, 2.5);
  t.say(VERSES.hail, 1);
  t.say(VERSES.troubled, Infinity);
}
