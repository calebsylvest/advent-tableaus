// Day 11 · Mary's song · Luke 1:46–55 (King James Version).
// The flat roof of Elizabeth's house in the hill country, the evening after Day 10, the sun just down: the roof
// plastered and beaten flat on the house's own footprint (Day 4's), a low plaster parapet all round, the top of the
// ladder coming up through a hatch at the front corner, figs drying on a mat, a water jar, a small lamp on the
// parapet. Elizabeth kneels on a mat facing the afterglow. You are Mary, come up the ladder. Go to the edge of the
// roof: she stands at the parapet, a little to Elizabeth's left, faces out over it to the last of the light and lifts
// her hands, and the story gives her song. With each new page the afterglow sinks and the lamp warms, so the song
// goes from dusk into night as she speaks it; on the last line she lowers her arms. Her words are the moment: no
// sound for it, and no music. Nothing is shown beyond what the text describes.
const VERSES = [
  'And Mary said, My soul doth magnify the Lord, And my spirit hath rejoiced in God my Saviour.', // Luke 1:46–47
  'For he hath regarded the low estate of his handmaiden: for, behold, from henceforth all generations shall call me blessed.', // Luke 1:48
  'For he that is mighty hath done to me great things; and holy is his name. And his mercy is on them that fear him from generation to generation.', // Luke 1:49–50
  'He hath shewed strength with his arm; he hath scattered the proud in the imagination of their hearts.', // Luke 1:51
  'He hath put down the mighty from their seats, and exalted them of low degree. He hath filled the hungry with good things; and the rich he hath sent empty away.', // Luke 1:52–53
  'He hath holpen his servant Israel, in remembrance of his mercy; As he spake to our fathers, to Abraham, and to his seed for ever.', // Luke 1:54–55
];

// ---- the roof of Elizabeth's house: Day 4's footprint (x -5.5..5.5, y -3.8..3.8), her plaster ----
const PLASTER = '#e8dcc4', WOOD = '#6a4c36', ROOF = '#cbb894', FIG = '#5e3446';
const PARAPET = { type: 'wall', style: 'plaster', color: PLASTER, height: .8, thick: .2 };
const PARAPET_SPOT = [-4.6, 1.4];        // at the back-left parapet, a little to Elizabeth's left: the arrow's tip
const ELIZABETH = [-3.3, .9];    // kneeling on her mat, facing the afterglow
const OUT = [-9, 1.2];           // out over the parapet, where she looks
const LAMP = [-1.4, -3.62];      // the small lamp on the back parapet

window.TABLEAU = {
  title: 'Mary’s song',
  alt: 'The flat plastered roof of a house in the hill country at dusk, a low parapet all round, a ladder coming up through a hatch, figs drying on a mat, a water jar and a small lamp on the parapet. An older woman kneels on a mat; a young woman in a blue head cloth stands at the parapet with her hands lifted towards the last light in the sky, and the dusk turns to night as she speaks.',
  view: { originY: 10, wallHeight: 1.6 },
  page: { bg: '#14131c', ink: '#ece4d2', muted: '#9a93a0' },
  stars: 3,

  ground: { base: 'flat', color: ROOF, rooms: [[-5.5, -3.8, 5.5, 3.8]], patches: [
    // the hatch at the front corner, where the ladder comes up
    { kind: 'flat', from: [4.1, 2.5], to: [5.1, 3.5], color: '#2a2018' },
  ] },
  // soft steps on the plastered roof, a breeze over it in the evening; no sound for the song itself (sound.js)
  sound: { floor: 'plaster', ambience: 'breeze' },

  light: {
    ambient: [.5, .46, .6],
    lights: [
      // the afterglow beyond the back-left parapet: it sinks page by page as she sings. It lights the roof, not the
      // sky: lighting the sky drew a hard edge where the picture ends.
      { id: 'afterglow', at: [-8.5, .5, 1.2], color: [1.2, .72, .62], radius: 10.5, strength: 1.15, on: 1 },
      // the lamp on the parapet: small at first, warmer step by step
      { id: 'lamp', at: [LAMP[0], LAMP[1] + .4, 1.2], color: [1.15, .8, .5], radius: 3.4, strength: 1, on: .4, flicker: .07 },
    ],
  },

  // Mary, dressed as on Days 5–10, by the top of the ladder
  player: {
    style: 'robe', at: [2.6, 1.2], facing: -150,
    colors: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' },
  },

  props: [
    // the parapet all round, low enough that the sky shows over the back ones
    { ...PARAPET, from: [-5.5, -3.8], to: [5.5, -3.8] },
    { ...PARAPET, from: [-5.5, -3.8], to: [-5.5, 3.8] },
    { ...PARAPET, from: [5.5, -3.8], to: [5.5, 3.8], height: .6, outside: 1 },
    { ...PARAPET, from: [-5.5, 3.8], to: [5.5, 3.8], height: .6, outside: 1 },
    // the ladder's top through the hatch: two rails and a rung (the ladder prop leans on a wall, which the roof hasn't)
    { type: 'box', from: [4.35, 3.32, -.2], to: [4.47, 3.44, .95], color: WOOD },
    { type: 'box', from: [4.75, 3.32, -.2], to: [4.87, 3.44, .95], color: WOOD },
    { type: 'box', from: [4.35, 3.34, .62], to: [4.87, 3.42, .7], color: WOOD, solid: false },
    { type: 'box', from: [4.1, 2.5, 0], to: [5.1, 3.5, .03], color: '#2a2018', solid: true, shadow: false },
    // figs drying on a mat, and a basket of them
    { type: 'mat', id: 'figs', label: 'Figs drying', from: [.4, -3.1], to: [2.6, -1.8], color: '#b39868', stripe: '#8a6a44' },
    ...[[.8, -2.8], [1.2, -2.5], [1.6, -2.85], [2.0, -2.4], [.9, -2.1], [1.5, -2.1], [2.2, -2.8], [1.9, -2.0]].map(([x, y]) =>
      ({ type: 'box', from: [x - .07, y - .07, 0], to: [x + .07, y + .07, .07], color: FIG, solid: false, shadow: false })),
    { type: 'basket', at: [3.0, -2.6], r: .3, fill: FIG },
    { type: 'jar', id: 'water', label: 'Water jar', at: [4.7, -3.0], height: .9, color: '#b88a62', handles: true },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: LAMP, height: .82, post: false, solid: false, labelReach: 1.6 },
    // Elizabeth, dressed as on Day 4, kneeling on a mat, facing out to the last of the light
    { type: 'mat', from: [-3.9, .4], to: [-2.7, 1.4], color: '#c0a46e', stripe: '#8e6a44' },
    { type: 'person', id: 'elizabeth', label: 'Elizabeth', labelReach: 1.6, at: ELIZABETH, facing: 180, pose: 'kneel',
      colors: { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' } },
  ],

  hooks: [
    // the one beat: the spot at the parapet; walk in, or click or tap it. The zone is small, so it fires where the
    // arrow points, and Mary then steps onto the spot itself.
    { zone: [PARAPET_SPOT[0], PARAPET_SPOT[1], .6], guide: true, enter: t => sing(t), done: t => !!t.state.sang },
  ],

  hint: (t, touch) => t.state.sang ? '' : touch ? 'go to the edge of the roof, or tap the spot there' : 'go to the edge of the roof',

  update(t) {
    const s = t.state, p = t.player;
    // she steps onto the spot (a key still held when she arrived only delays it), faces out over the parapet to the
    // afterglow and lifts her hands
    if (s.sang && !s.settled) {
      if (Math.hypot(p.x - PARAPET_SPOT[0], p.y - PARAPET_SPOT[1]) < .06 || t.time - s.sang > 3) {
        s.settled = t.time;
        t.hold(2);
        t.face(OUT[0], OUT[1]);
        t.pose('beckon');
      } else t.walkTo(PARAPET_SPOT[0], PARAPET_SPOT[1]);
    }
    if (!s.settled) return;
    // with each new page of the song the afterglow sinks and the lamp warms: dusk into night as she speaks
    const at = where();
    if (at && at.key !== s.at) {
      s.at = at.key;
      const k = (at.line + (at.page + 1) / at.pages) / VERSES.length;
      t.light('afterglow', 1 - .8 * k, 2);
      t.light('lamp', .4 + .8 * k, 2);
      // on the last line she lowers her arms
      if (at.line === VERSES.length - 1 && !s.lowered) { s.lowered = t.time; if (p.pose === 'beckon') t.pose(null); }
    }
  },
};

// which line of the song is on screen, and which of its pages
const where = () => {
  const st = window.__tableau && window.__tableau.story;
  if (!st) return null;
  const line = VERSES.indexOf(st.text);
  return line < 0 ? null : { line, page: st.page, pages: st.pages, key: line + '.' + st.page };
};

function sing(t) {
  if (t.state.sang) return;
  t.state.sang = t.time;
  t.walkTo(PARAPET_SPOT[0], PARAPET_SPOT[1]);
  VERSES.forEach((v, n) => t.say(v, n === VERSES.length - 1 ? Infinity : 1));
}
