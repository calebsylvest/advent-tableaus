// Day 21 · Arriving in Bethlehem · Luke 2:6 (Berean Standard Bible).
// Bethlehem at evening: the gate of a small hill town, and its street of stone running in from the gate and turning
// up between the houses. The first stars are out; lamps burn in the doorways and windows, and the doorways are full
// of people, the travellers come for the census among them (unlabelled). Mary waits just inside the gate. You are
// Joseph: go up the street looking for lodging, past the crowded doorways (the people murmur as he passes), round
// the turn, to the house at the far end of the street, the house of Day 22; there its lamp burns brighter and the verse
// is said. Nothing is shown beyond what the text describes.
const VERSES = {
  time: 'While they were there, the time came for her Child to be born.', // Luke 2:6
};

const STONE = '#a49682', DARK_STONE = '#958873', PALE = '#b4a68e', TIMBER = '#5a4230';
const PAVING = '#a99c84', LAMPLIT = '#d89a52';
const JOSEPH = { robe: '#7a6046', belt: '#4a3a2a', mantle: '#bca47c', skin: '#b98a66', feet: '#5a4636', staff: '#6b5137' };
const MARY = { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' };
// the street: in from the gate (along x, at the front right), then turning up between the houses to the far end
const STREET_IN = [0, -1.3, 8.4, 1.6], STREET_UP = [-2.6, -6.6, .7, 1.6];
const GATE_X = 6.6;                   // the town gate, across the street
const START = [5.8, .45];             // Joseph, just inside the gate
const MARY_AT = [6.0, -.7];           // Mary, waiting by the gate
const HOUSE_DOOR = [-1.7, -.6];       // the far house's door, in its wall along y -6.6: x from, x to
const GOAL = [-1.15, -5.55];          // the spot before its door (the arrow's tip, the zone's centre)
const toward = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
// the people in the doorways and the street (unlabelled); `near` is where Joseph passes them
const PEOPLE = [
  { at: [2.45, -.75], face: 60, colors: { robe: '#8c7a62', belt: '#5a4a38', mantle: '#d6c8a8', skin: '#b98a66', feet: '#6a5440' } },
  { at: [1.75, -.85], face: 80, colors: { robe: '#6e5e74', belt: '#4a3e4e', mantle: '#cfc2a6', skin: '#c49270', feet: '#6a5440' } },
  { at: [4.9, -.8], face: 100, colors: { robe: '#7c8466', belt: '#4e5440', mantle: '#e0d6bc', skin: '#a87c5c', feet: '#5a4636' } },
  { at: [-2.0, -3.0], face: 10, colors: { robe: '#5e6a7e', belt: '#3e4656', mantle: '#d8ccb0', skin: '#c49270', feet: '#6a5440' } },
  { at: [-1.95, -3.85], face: -10, colors: { robe: '#8a6a52', belt: '#4e3a2c', mantle: '#cdbf9e', skin: '#b98a66', feet: '#5a4636' } },
  // travellers in the street, with their bundles
  { at: [3.6, 1.0], face: -150, colors: { robe: '#7a6a58', belt: '#4a3e30', mantle: '#c8b894', skin: '#b98a66', feet: '#5a4636' } },
  { at: [-1.85, .85], face: -60, colors: { robe: '#6a5e50', belt: '#443a30', mantle: '#bfae8c', skin: '#a87c5c', feet: '#5a4636' } },
];
// as he passes each crowded doorway, a small "~" bubble over one of the people there, with their low voices
const MURMUR = [{ who: 0, near: [2.2, .2] }, { who: 2, near: [4.6, .2] }, { who: 3, near: [-.9, -3.4] }];

window.TABLEAU = {
  title: 'Arriving in Bethlehem',
  alt: 'The street of a small hill town at evening, the first stars out: stone houses either side, lamps burning in their doorways and windows, and the doorways full of people. A young woman in a blue head cloth waits by the town gate; a man in a brown robe with a staff goes up the street past the crowded doorways, round its turn, to the house at the far end, where the lamp by the door burns brighter.',
  view: { originY: 2, shadowX: .6, shadowY: -.5 },
  page: { bg: '#151827', ink: '#ece4d2', muted: '#9294a8' },
  stars: 3,

  ground: { base: 'stone', color: PAVING, rooms: [STREET_IN, STREET_UP], patches: [
    // the road outside the gate: beaten earth
    { kind: 'soil', from: [GATE_X + .2, -1.3], to: [8.4, 1.6], color: '#9a8a6c' },
    // the paving worn darker where people walk
    { kind: 'stone', from: [.6, -.3], to: [GATE_X, .5], color: '#9e917a' },
    { kind: 'stone', from: [-1.5, -5.9], to: [-.5, .3], color: '#9e917a' },
  ] },
  // steps on the paving; air at evening; the people's low voices as he passes; the far house's lamp (sound.js)
  sound: { floor: 'stone', ambience: 'breeze' },

  light: {
    ambient: [.47, .48, .62],
    lights: [
      // the lamps in the doorways, spilling out onto the street
      { id: 'door1', at: [2.1, -.95, 1.2], color: [1.2, .84, .5], radius: 2.6, strength: 1, flicker: .06 },
      { id: 'door2', at: [4.9, -1.0, 1.2], color: [1.2, .84, .5], radius: 2.4, strength: .9, flicker: .06 },
      { id: 'door3', at: [-2.2, -3.4, 1.2], color: [1.2, .84, .5], radius: 2.6, strength: 1, flicker: .06 },
      { id: 'window', at: [-2.2, -.8, 1.8], color: [1.1, .8, .5], radius: 1.8, strength: .7 },
      // the lamp by the far house's door: low at first, brighter as he comes to it
      { id: 'house', at: [-.25, -6.05, 1.6], color: [1.2, .86, .52], radius: 2.6, strength: .7, flicker: .07 },
      // the gate, in the last of the evening
      { id: 'dusk', at: [7.4, 0, 3], color: [.42, .4, .5], radius: 4.5, strength: 1 },
    ],
  },

  // Joseph, just inside the gate, with his staff
  player: { style: 'robe', at: START, facing: 180, staff: true, colors: JOSEPH },
  props: [
    // the houses along the street in from the gate: two doorways full of people, lamplit, a window between
    { type: 'wall', style: 'rubble', color: STONE, wood: TIMBER, from: [.7, -1.3], to: [GATE_X, -1.3], height: 2.6, outside: 1, openings: [
      { kind: 'door', at: 1.6, width: 1.1, sky: LAMPLIT },
      { kind: 'window', at: 3.4, width: .55, sill: 1.4, height: .5, lattice: false, sky: LAMPLIT },
      { kind: 'door', at: 4.4, width: 1.0, sky: LAMPLIT },
      { kind: 'window', at: 5.6, width: .5, sill: 1.5, height: .45, lattice: false, sky: '#2a2630' },
    ] },
    ...[1.0, 2.9, 3.9, 5.6].map(x => ({ type: 'box', from: [x - .09, -1.3, 2.42], to: [x + .09, -.95, 2.58], color: TIMBER, solid: false })),
    // the houses along the street up to the far end: a doorway full of people, a lit window, a shut door
    { type: 'wall', style: 'rubble', color: DARK_STONE, wood: TIMBER, from: [-2.6, -6.6], to: [-2.6, 1.3], height: 2.7, outside: 1, openings: [
      { kind: 'door', at: -5.3, width: 1.0, shut: true },
      { kind: 'door', at: -4.0, width: 1.1, sky: LAMPLIT },
      { kind: 'window', at: -1.1, width: .55, sill: 1.5, height: .5, lattice: false, sky: LAMPLIT },
    ] },
    ...[-6.0, -2.4, .2].map(y => ({ type: 'box', from: [-2.6, y - .09, 2.52], to: [-2.25, y + .09, 2.68], color: TIMBER, solid: false })),
    // the house at the far end (Day 22's): its wall across the street, its door, the lamp beside it
    { type: 'wall', style: 'rubble', color: PALE, wood: TIMBER, from: [-2.6, -6.6], to: [.7, -6.6], height: 2.8, outside: 1, openings: [
      { kind: 'door', at: HOUSE_DOOR[0], width: HOUSE_DOOR[1] - HOUSE_DOOR[0], sky: '#3a2c22' },
    ] },
    ...[-2.2, .1].map(x => ({ type: 'box', from: [x - .09, -6.6, 2.62], to: [x + .09, -6.25, 2.78], color: TIMBER, solid: false })),
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [-.25, -6.05], height: 1.25, labelReach: 1.2 },
    // the near sides of the street: low house walls, so you can see in
    { type: 'wall', style: 'rubble', color: STONE, from: [-2.6, 1.6], to: [GATE_X, 1.6], height: .6, thick: .3, outside: 1 },
    { type: 'wall', style: 'rubble', color: STONE, from: [.7, -6.6], to: [.7, -1.3], height: .6, thick: .3, outside: 1 },
    // the town gate: its wall either side of the street, and the gate posts
    { type: 'wall', style: 'rubble', color: '#9c9080', from: [GATE_X, -2.6], to: [GATE_X, -1.3], height: 2.0, thick: .5, outside: 1 },
    { type: 'wall', style: 'rubble', color: '#9c9080', from: [GATE_X, 1.6], to: [GATE_X, 2.9], height: 1.2, thick: .5, outside: 1 },
    { type: 'box', id: 'gate', label: 'Town gate', from: [GATE_X - .25, -1.55, 0], to: [GATE_X + .25, -1.25, 2.4], color: '#8a7e6c', labelReach: 1.4 },
    { type: 'box', from: [GATE_X - .25, 1.55, 0], to: [GATE_X + .25, 1.85, 2.4], color: '#8a7e6c' },
    // things in the street
    { type: 'jar', id: 'water', label: 'Water jar', at: [.9, -.95], height: .85, color: '#b88a62', handles: true },
    { type: 'basket', at: [3.0, 1.25], r: .28, fill: 'grain' },
    { type: 'jar', at: [-2.25, -5.0], height: .7, color: '#9c6a48' },
    { type: 'box', from: [3.95, .9, 0], to: [4.35, 1.3, .3], color: '#a89070' },
    { type: 'box', from: [-1.35, .75, 0], to: [-1.0, 1.1, .28], color: '#9a8458' },
    ...PEOPLE.map(p => ({ type: 'person', at: p.at, facing: p.face, pose: 'stand', colors: p.colors })),
    // Mary, waiting by the gate
    { type: 'person', id: 'mary', label: 'Mary', at: MARY_AT, facing: toward(MARY_AT, [3, 0]), pose: 'stand', colors: MARY, labelReach: 1.2 },
  ],

  hooks: [
    // the one beat: the far end of the street, before the house's door (a small zone, the arrow's tip on its centre)
    { zone: [GOAL[0], GOAL[1], .6], guide: true, enter: t => arrive(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'go up the street, looking for lodging, or tap its far end' : 'go up the street, looking for lodging',

  start() { murmurs.hide(); },

  update(t) {
    const s = t.state, p = t.player;
    // the people in the crowded doorways murmur as he passes them, each once
    if (!s.heard && Math.hypot(p.x - START[0], p.y - START[1]) > .3) s.heard = []; // once he has moved
    if (s.heard) MURMUR.forEach((m, n) => { if (!s.heard[n] && Math.hypot(p.x - m.near[0], p.y - m.near[1]) < 1.2) s.heard[n] = t.time; });
    murmurs.show(t, s.heard || []);
    // he steps onto the spot before the far house's door (a key still held only delays it) and faces it; its lamp
    // burns brighter, and the verse is said
    if (s.came && !s.settled) {
      if (Math.hypot(p.x - GOAL[0], p.y - GOAL[1]) < .06 || t.time - s.came > 8) {
        s.settled = t.time;
        t.face(GOAL[0], -7);
        t.hold(1.5);
        t.light('house', 1.5, 2.5);
        t.sound('warm');
        t.say(VERSES.time, Infinity);
      } else t.walkTo(GOAL[0], GOAL[1]);
    }
    // no name tags under the bubbles
    t.quiet(!!document.querySelector('.murmur[data-shown="1"]'));
  },
};

function arrive(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(GOAL[0], GOAL[1]);
}

// Over the people, in this scene only, placed each frame: a small pixel speech bubble with a "~" over one of them as
// he passes (Day 19's murmurs), with a few low voices; it shows for about two seconds. Shown then gone, without the
// fades, under reduced motion.
const murmurs = (() => {
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BUBBLE = [
    ['.ooooooooo.', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', '.oooFooooo.', '..oFo......', '...o.......'],
    ['..XX...XX..', '.X..X.X..X.', '.....X.....'], ['...XX...X..', '..X..X.X.X.', '.X....X....'],
  ];
  const pixelSvg = (rows, colors) => {
    let out = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (colors[c]) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[c]}"/>`; }));
    return out;
  };
  const bubbles = [];
  const frame = n => pixelSvg(BUBBLE[1 + n], { X: '#1c1b19' });
  function makeBubble() {
    const node = document.createElement('div');
    node.className = 'murmur';
    node.setAttribute('aria-hidden', 'true');
    Object.assign(node.style, { position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', opacity: '0', lineHeight: '0' });
    node.innerHTML = `<svg viewBox="0 0 11 9" shape-rendering="crispEdges">${pixelSvg(BUBBLE[0], { o: '#1c1b19', F: '#eee8da' })}<g transform="translate(0 2)">${frame(0)}</g></svg>`;
    document.body.append(node);
    return node;
  }
  // fade in over .3 s, hold, fade out over a second
  const fade = (age, hold) => age < 0 ? 0 : STILL ? (age < hold + .5 ? 1 : 0) : age < .3 ? age / .3 : age < hold ? 1 : Math.max(0, 1 - (age - hold));
  return {
    hide() { for (const b of bubbles) { b.style.opacity = '0'; b.dataset.shown = ''; } },
    show(t, heard) {
      const box = canvas.getBoundingClientRect(), scale = box.width / W;
      while (bubbles.length < MURMUR.length) bubbles.push(makeBubble());
      MURMUR.forEach((m, n) => {
        const node = bubbles[n], b = heard[n] ? fade(t.time - heard[n] - .3, 2.2) : 0;
        node.style.opacity = String(b);
        if (b > 0 && node.dataset.shown !== '1' && !node.dataset.played) { t.sound('murmur'); node.dataset.played = '1'; } // a few low voices
        if (!heard[n]) node.dataset.played = '';
        node.dataset.shown = b > 0 ? '1' : '';
        if (!b) return;
        const [x, y] = PEOPLE[m.who].at, bob = STILL ? 0 : Math.floor((t.time + n * .3) * 2.5) % 2;
        const g = node.querySelector('g'), f = STILL ? 0 : Math.floor((t.time + n * .2) * 3) % 2;
        if (g.dataset.f !== String(f)) { g.innerHTML = frame(f); g.dataset.f = String(f); }
        const p = project(x, y, 2.4);
        node.style.width = node.firstChild.style.width = 11 * scale + 'px';
        node.firstChild.style.height = 9 * scale + 'px';
        node.style.transform = `translate(${box.left + (Math.round(p.sx) - 3) * scale}px, ${box.top + (Math.round(p.sy) - 9 - bob) * scale}px)`;
      });
    },
  };
})();
