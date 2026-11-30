// Day 7 · Mary’s question · Luke 1:34–37 (King James Version).
// Mary's house in Nazareth, as on Days 5 and 6: the angel stands just inside the doorway, seen as light. You are
// Mary. Walk towards the light: she asks how this shall be, and the angel answers that the power of the Highest
// shall overshadow her; a soft light then fills the whole room. The house is copied from Day 5
// (scenes/gabriel-nazareth) so each day stands on its own. Nothing is shown beyond what the text describes.
const VERSES = {
  how: 'Then said Mary unto the angel, How shall this be, seeing I know not a man?', // Luke 1:34
  overshadow: 'And the angel answered and said unto her, The Holy Ghost shall come upon thee, and the power of the Highest shall overshadow thee: therefore also that holy thing which shall be born of thee shall be called the Son of God.', // Luke 1:35
  elisabeth: 'And, behold, thy cousin Elisabeth, she hath also conceived a son in her old age: and this is the sixth month with her, who was called barren.', // Luke 1:36
  nothing: 'For with God nothing shall be impossible.', // Luke 1:37
};

// ---- Mary's house in Nazareth (the same in Days 5–8) ----
const STONE = '#d9c9a6', DOORWAY = [2.4, 4.2]; // the doorway spans x 2.4..4.2 on the back wall (y = -7.4)
const ANGEL = [3.3, -5.3];                    // just inside the doorway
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
  title: 'Mary’s question',
  alt: 'A small house in Nazareth by day: limestone walls, an open doorway full of daylight, and just inside it a tall soft light; a young woman in a blue head cloth stands before it, and a soft light fills the room.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#16151c', ink: '#ece4d2', muted: '#9a93a0' },

  ground: MARY_HOUSE.ground,
  light: {
    ambient: MARY_HOUSE.ambient,
    lights: [
      ...MARY_HOUSE.lights,
      { id: 'angel', at: [ANGEL[0], ANGEL[1], 1.1], color: [1.1, 1, .78], radius: 8, strength: 1, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Gabriel', labelReach: 1.6 },
      // "the power of the Highest shall overshadow thee" (Luke 1:35): a soft light over the whole room, off at first
      { id: 'overshadow', at: [0, -1, 3], color: [.9, .86, .7], radius: 13, strength: .9, on: 0 },
    ],
  },

  player: { style: 'robe', at: [-1.6, -.6], facing: -30, colors: MARY_HOUSE.mary },
  props: MARY_HOUSE.props,

  hooks: [
    // the one beat: walk towards the light (or click or tap it)
    { zone: [ANGEL[0], ANGEL[1], 1.6], guide: true, guideAt: [ANGEL[0], ANGEL[1], 2.75], enter: t => ask(t), done: t => !!t.state.asked },
  ],

  hint: (t, touch) => t.state.asked ? '' : touch ? 'walk towards the light, or tap it' : 'walk towards the light',

  update(t) {
    const s = t.state;
    // when the angel answers, a soft light fills the room
    if (s.asked && !s.overshadowed && document.querySelector('#story .sr').textContent === VERSES.overshadow) {
      s.overshadowed = t.time;
      t.light('overshadow', 1, 5);
    }
  },
};

function ask(t) {
  if (t.state.asked) return;
  t.state.asked = t.time;
  t.hold(2);
  t.face(ANGEL[0], ANGEL[1]);
  t.say(VERSES.how, 1);
  t.say(VERSES.overshadow, 1);
  t.say(VERSES.elisabeth, 1);
  t.say(VERSES.nothing, Infinity);
}
