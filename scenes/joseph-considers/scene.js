// Day 16 · Joseph considers · Matthew 1:18–19 (Berean Standard Bible).
// A new place: Joseph's house and workshop in Nazareth, at night. A fieldstone room, larger and rougher than Mary's,
// with an earth floor, and beside it, through a doorway, an open-fronted work area of planks under a roof of beams:
// a low workbench against the back wall, beams and boards stacked, a pale scatter of shavings, a ladder, and one
// lamp on a post at the bench, the rest dark. You are Joseph. Go to the bench and work at it while the first line is
// read; when "he resolved to divorce her quietly" is on screen, he stops and stands still, and the lamp burns lower.
// Nothing is shown beyond what the text describes. JOSEPH_HOUSE is defined here, for Day 17.
const VERSES = {
  birth: 'This is how the birth of Jesus Christ came about: His mother Mary was pledged in marriage to Joseph, but before they came together, she was found to be with child through the Holy Spirit.', // Matthew 1:18
  resolved: 'Because Joseph her husband was a righteous man and was unwilling to disgrace her publicly, he resolved to divorce her quietly.', // Matthew 1:19
};

// ---- Joseph's house (the room x -5.5..-.5, y -3.5..2.5; the work area x -.5..4.6, y -3.5..2.1) ----
// rougher fieldstone than Mary's house, timber everywhere
const STONE = '#9a8c76', TIMBER = '#5a4230', PLANK = '#9a7650', SHAVINGS = '#d6c094';
const DOOR = [-2.2, -.8];             // the doorway from the room to the work area: y from, y to
const JOSEPH_HOUSE = {
  room: [-5.5, -3.5, -.5, 2.5], work: [-.5, -3.5, 4.6, 2.1],
  ground: [
    { kind: 'deck', from: [-.5, -3.5], to: [4.6, 2.1], color: PLANK },
    // the shavings under the bench
    { kind: 'flat', from: [.9, -2.25], to: [3.1, -1.1], color: SHAVINGS },
    { kind: 'flat', from: [1.4, -1.1], to: [2.5, -.6], color: '#cbb487' },
  ],
  walls: [
    // the back wall along both, full height; the room's other back wall, with a niche
    { type: 'wall', style: 'rubble', color: STONE, wood: TIMBER, from: [-5.5, -3.5], to: [4.6, -3.5], height: 2.8, openings: [
      { kind: 'window', id: 'window', at: -3.4, width: .6, sill: 1.5, height: .5, lattice: false, sky: '#232842', beam: false },
    ] },
    { type: 'wall', style: 'rubble', color: STONE, wood: TIMBER, from: [-5.5, -3.5], to: [-5.5, 2.5], height: 2.8, openings: [
      { kind: 'niche', at: -1.4, width: .5, sill: 1, height: .5 },
    ] },
    // the room's near walls, cut low so you can see in, and the doorway through to the work area
    { type: 'wall', style: 'rubble', color: STONE, from: [-.5, -3.5], to: [-.5, 2.5], height: 1.1, thick: .32, outside: 1, openings: [
      { kind: 'door', at: DOOR[0], width: DOOR[1] - DOOR[0], fill: false },
    ] },
    { type: 'wall', style: 'rubble', color: STONE, from: [-5.5, 2.5], to: [-.35, 2.5], height: .6, thick: .32, outside: 1 },
  ],
  room_things: [
    { type: 'mat', id: 'mat', label: 'Sleeping mat', from: [-4.9, -.3], to: [-3.7, 1.9], color: '#9a8458', stripe: '#6a5638', labelReach: .8 },
    { type: 'jar', id: 'jars', label: 'Storage jars', at: [-4.8, -2.8], height: 1.1 },
    { type: 'jar', at: [-4.1, -3.0], height: .8, color: '#946446' },
    { type: 'basket', at: [-2.2, -3.0], r: .3, fill: 'grain' },
    { type: 'lamp', id: 'niche', at: [-5.42, -1.15], height: 1.02, post: false, solid: false, lit: false },
  ],
  work_things: [
    // the workbench: a heavy low bench of beams, a board on it
    { type: 'box', id: 'bench', label: 'Workbench', from: [1.1, -3.25, 0], to: [3.0, -2.45, .55], color: '#8a6a4a' },
    { type: 'box', from: [1.4, -3.05, .55], to: [2.6, -2.6, .62], color: '#c49a68', solid: false },
    // beams and boards stacked against the right of the back wall, and lying along the far side
    { type: 'box', id: 'timber', label: 'Beams and boards', from: [3.35, -3.35, 0], to: [4.45, -3.0, 1.9], color: '#7a5a3e' },
    { type: 'box', from: [3.5, -3.0, 0], to: [4.4, -2.75, 1.5], color: '#8e6c4a' },
    { type: 'box', from: [3.9, -2.4, 0], to: [4.45, .6, .22], color: '#7e5e40' },
    { type: 'box', from: [3.95, -2.3, .22], to: [4.4, .3, .4], color: '#94704c' },
    { type: 'ladder', id: 'ladder', label: 'Ladder', at: [.1, -3.5], along: 'x', out: 1, height: 2.6 },
    // the roof of beams over the work area: their ends set in the top of the back wall (the roof itself isn't
    // drawn: from this height it would hide the bench)
    ...[.4, 1.3, 2.2, 3.1, 4.0].map(x => ({ type: 'box', from: [x - .09, -3.5, 2.55], to: [x + .09, -3.1, 2.72], color: TIMBER, solid: false })),
    // the lamp on its post by the bench
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [.7, -2.95], height: 1.35, labelReach: 1 },
  ],
  joseph: { robe: '#7a6046', belt: '#4a3a2a', mantle: '#bca47c', skin: '#b98a66', feet: '#5a4636' },
};
// ---- end of the house ----

const BENCH = [2.05, -2.85];          // the middle of the bench
const WORK = [2.05, -1.75];           // where he kneels to work at it
const START = [-2.6, .6];             // Joseph, in the room

window.TABLEAU = {
  title: 'Joseph considers',
  alt: 'Joseph’s house and workshop in Nazareth at night: a rough fieldstone room with a sleeping mat and storage jars, and beside it an open work area floored with planks, with a low workbench, beams and boards stacked against the wall, shavings on the floor and a ladder, lit by one lamp on a post. A man in a brown working robe kneels and works at the bench, then stops and stands still as the lamp burns lower.',
  view: { originY: 4 },
  page: { bg: '#121320', ink: '#ece4d2', muted: '#958f9e' },
  stars: 2,

  ground: { base: 'soil', color: '#6e5a44', rooms: [JOSEPH_HOUSE.room, JOSEPH_HOUSE.work], patches: JOSEPH_HOUSE.ground },
  // steps on the planks and the earth floor; the lamp's faint crackle (sound.js)
  sound: { floor: 'wood', ambience: 'lamp' },

  light: {
    ambient: [.33, .33, .5],
    lights: [
      // the one lamp, at the bench
      { id: 'lamp', at: [.7, -2.75, 1.65], color: [1.2, .84, .5], radius: 6, strength: 1.5, flicker: .09 },
    ],
  },

  // Joseph, in a working man's robe, in the room
  player: { style: 'robe', at: START, facing: -30, colors: JOSEPH_HOUSE.joseph },
  props: [
    ...JOSEPH_HOUSE.walls,
    ...JOSEPH_HOUSE.room_things,
    ...JOSEPH_HOUSE.work_things,
  ],

  hooks: [
    // the one beat: the workbench; walk up to it, or click or tap it
    { prop: 'bench', guide: true, prompt: 'work', reach: .7, use: t => work(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'go to the workbench, or tap it' : 'go to the workbench',

  update(t) {
    const s = t.state, p = t.player;
    // he steps to the bench (a key still held only delays it), kneels and works; the first line is read
    if (s.came && !s.settled) {
      if (Math.hypot(p.x - WORK[0], p.y - WORK[1]) < .06 || t.time - s.came > 4) {
        s.settled = t.time;
        t.hold(1);
        t.face(BENCH[0], BENCH[1]);
        t.pose('work');
        t.sound('rustle');
        t.say(VERSES.birth, 1);
        t.say(VERSES.resolved, Infinity);
      } else t.walkTo(WORK[0], WORK[1]);
    }
    // "he resolved to divorce her quietly": he stops, rises and stands still, and the lamp burns lower
    if (s.settled && !s.stopped && showing(VERSES.resolved)) {
      s.stopped = t.time;
      t.pose(null);
      t.face(BENCH[0], BENCH[1]);
      t.hold(6);
      t.light('lamp', .5, REDUCED ? .01 : 6);
    }
  },
};

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function work(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(WORK[0], WORK[1]);
}
