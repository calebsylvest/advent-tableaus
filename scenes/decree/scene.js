// Day 19 · The decree of Caesar Augustus · Luke 2:1–3 (Berean Standard Bible).
// The village square of Nazareth, by day: worn paving between fieldstone houses on two sides, an olive tree, the
// townspeople gathered, and Joseph at the edge of the crowd with their bundles; a road leads out of the square to the
// south. On a low stone step by the wall stands a Roman soldier, the herald, with a scroll, and three foot soldiers
// stand near him with their shields and spears. You are Mary, coming up the road into the square. The one beat is
// the open middle of the crowd, between the townspeople and the soldiers: walk into it and a horn calls across the
// square, and the herald unrolls the scroll and reads the decree, the story keeping pace with him; when "And everyone
// went to his own town to register" is on screen he rolls it up, the people murmur, and Mary turns to the road
// south. Nothing is shown beyond what the text describes. Caleb asked for the herald and the soldiers (3 Dec 2026):
// "what if the scene introduces a roman soldier reading from a scroll. maybe some foot soldiers nearby."; for the
// start on the path and the walk into the centre of the group (8 Dec 2026): "instead have the lady start at the path
// and walk to the center of the group to trigger the story"; and for Mary as the one who walks (8 Dec 2026):
// "Mary instead".
const VERSES = {
  decree: 'Now in those days a decree went out from Caesar Augustus that a census should be taken of the whole empire.', // Luke 2:1
  census: 'This was the first census to take place while Quirinius was governor of Syria.', // Luke 2:2
  register: 'And everyone went to his own town to register.', // Luke 2:3
};

const STONE = '#a89a84', DARK_STONE = '#9a8c76', TIMBER = '#5a4230', PAVING = '#b9ac92';
const JOSEPH = { robe: '#7a6046', belt: '#4a3a2a', mantle: '#bca47c', skin: '#b98a66', feet: '#5a4636' };
// the square, and the road out of it to the south (the front left on screen)
const SQUARE = [-4.6, -4.2, 4.4, 3.4], ROAD = [-1.6, 3.0, .6, 6.4];
const STEP = [.1, -3.95, 2.1, -3.0, .4];  // the herald's low stone step against the back wall: x0, y0, x1, y1, height
const HERALD = [1.1, -3.45];          // the herald, standing on the step
const SOUTH = [-.5, 6.2];             // the road out of the square
const START = [-.5, 4.6];             // Mary, on the road coming into the square
const CENTRE = [-.6, -.4];            // the open middle of the crowd, between the townspeople and the soldiers
const JOSEPH_AT = [.3, 1.95];         // Joseph, at the edge of the crowd by the road, clear of her way in
const BUNDLE = [.85, 2.45];           // their bundles for the road, beside him
const MARY = { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' };
const toward = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
// the townspeople (unlabelled), turned to the herald
const PEOPLE = [
  { at: [-2.7, -1.5], colors: { robe: '#8c7a62', belt: '#5a4a38', mantle: '#d6c8a8', skin: '#b98a66', feet: '#6a5440' } },
  { at: [-1.9, -2.5], colors: { robe: '#6e5e74', belt: '#4a3e4e', mantle: '#cfc2a6', skin: '#c49270', feet: '#6a5440' } },
  { at: [2.2, .35], colors: { robe: '#7c8466', belt: '#4e5440', mantle: '#e0d6bc', skin: '#a87c5c', feet: '#5a4636' } },
  { at: [-2.95, .6], colors: { robe: '#5e6a7e', belt: '#3e4656', mantle: '#d8ccb0', skin: '#c49270', feet: '#6a5440' } },
  { at: [1.5, -.1], colors: { robe: '#8a6a52', belt: '#4e3a2c', mantle: '#cdbf9e', skin: '#b98a66', feet: '#5a4636' } },
];
const MURMUR = [0, 2, 3];             // which of them murmur, in turn: spread so no two bubbles touch
// the foot soldiers by the step, facing out over the square
const SOLDIERS = [[-.45, -3.15], [2.7, -3.2], [3.9, -.95]];
const CLOTH = '#a89070', CORD = '#5a4232';

window.TABLEAU = {
  title: 'The decree of Caesar Augustus',
  alt: 'The small village square of Nazareth by day: worn paving between rough fieldstone houses, an olive tree, and townspeople gathered. A Roman soldier in a red tunic and a crested helmet stands on a low stone step and reads from a scroll, three foot soldiers with shields and spears beside him. A young woman in a blue head cloth stands in the middle of the crowd to hear it; the people murmur, a man in a brown working robe waits by their bundles for the road, and she turns to the road leading out of the square.',
  view: { originY: 2, shadowX: .25, shadowY: -.9 },
  page: { bg: '#16151d', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: PAVING, rooms: [SQUARE, ROAD], patches: [
    // the road out: beaten earth, running out of the square
    { kind: 'soil', from: [-1.6, 2.4], to: [.6, 6.4], color: '#b4a07c' },
    // the paving worn darker where people walk
    { kind: 'stone', from: [-.6, -2.2], to: [2.6, -1.2], color: '#ad9f84' },
  ] },
  // steps on the paving, air by day; the people's murmur (sound.js)
  sound: { floor: 'stone', ambience: 'breeze' },

  light: {
    ambient: [.93, .9, .84],
    rays: { count: 5, slant: .55, strength: .45 },
  },

  // Mary, on the road, facing up it into the square
  player: { style: 'robe', at: START, facing: toward(START, CENTRE), colors: MARY },
  props: [
    // a house along the back of the square: its door, a small window, its beam ends; a jar by the door
    { type: 'wall', style: 'rubble', color: STONE, wood: TIMBER, from: [-4.6, -4.2], to: [4.4, -4.2], height: 2.7, outside: 1, openings: [
      { kind: 'window', at: -2.6, width: .6, sill: 1.5, height: .5, lattice: false, sky: '#2e2a2a' },
      { kind: 'door', at: -1.2, width: 1.1, sky: '#2e2622' },
      { kind: 'door', at: 3.0, width: 1, shut: true },
    ] },
    ...[-3.8, -.2, 1.6, 2.6].map(x => ({ type: 'box', from: [x - .09, -4.2, 2.52], to: [x + .09, -3.85, 2.68], color: TIMBER, solid: false })),
    // another house along the left of the square, with its door
    { type: 'wall', style: 'rubble', color: DARK_STONE, wood: TIMBER, from: [-4.6, -4.2], to: [-4.6, 3.4], height: 2.6, outside: 1, openings: [
      { kind: 'door', at: -.4, width: 1.1, sky: '#2e2622' },
      { kind: 'window', at: 1.6, width: .6, sill: 1.5, height: .5, lattice: false, sky: '#2e2a2a' },
    ] },
    ...[-3.2, -1.6, 1.0, 2.6].map(y => ({ type: 'box', from: [-4.6, y - .09, 2.42], to: [-4.25, y + .09, 2.58], color: TIMBER, solid: false })),
    // the herald's step, and the herald on it with his scroll; the foot soldiers near him
    { type: 'box', from: [STEP[0], STEP[1], 0], to: [STEP[2], STEP[3], STEP[4]], color: '#a39680' },
    { type: 'soldier', id: 'herald', label: 'Herald', at: HERALD, z: STEP[4], facing: 70, scroll: true, open: 0, labelReach: 1.4 },
    ...SOLDIERS.map(at => ({ type: 'soldier', label: 'Roman soldier', at, facing: toward(at, [0, 0]) - 15, labelReach: 1.1 })),
    // the square's things
    { type: 'tree', id: 'tree', label: 'Olive tree', at: [-3.4, -3.0], scale: .66, seed: 9 },
    { type: 'jar', id: 'water', label: 'Water jar', at: [-1.6, -3.75], height: .9, color: '#b88a62', handles: true },
    { type: 'jar', at: [-4.1, 2.4], height: .8, color: '#a8724c' },
    { type: 'basket', at: [-3.9, 1.9], r: .3, fill: 'grain' },
    { type: 'rock', at: [3.9, 2.8], r: .3 },
    ...PEOPLE.map(p => ({ type: 'person', at: p.at, facing: toward(p.at, HERALD), pose: 'stand', colors: p.colors })),
    // Joseph, and their bundles for the road: a bedroll and a cloth bundle tied with cord, a water jar
    { type: 'person', id: 'joseph', label: 'Joseph', at: JOSEPH_AT, facing: toward(JOSEPH_AT, HERALD), pose: 'stand', colors: JOSEPH, labelReach: 1.2 },
    { type: 'box', id: 'bundle', label: 'Bundles for the road', from: [BUNDLE[0] - .3, BUNDLE[1] - .22, 0], to: [BUNDLE[0] + .3, BUNDLE[1] + .22, .34], color: CLOTH, labelReach: .35 },
    { type: 'box', from: [BUNDLE[0] - .04, BUNDLE[1] - .23, 0], to: [BUNDLE[0] + .04, BUNDLE[1] + .23, .36], color: CORD, solid: false },
    { type: 'mat', from: [BUNDLE[0] + .35, BUNDLE[1] - .3], to: [BUNDLE[0] + .65, BUNDLE[1] + .3], rolled: true, color: '#9a8458' },
    { type: 'jar', at: [BUNDLE[0], BUNDLE[1] + .55], height: .6, color: '#b88a62', handles: true },
  ],

  hooks: [
    // the one beat: walk up the road into the middle of the crowd, and the decree is proclaimed
    { zone: [CENTRE[0], CENTRE[1], .6], guide: true, enter: t => arrive(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'walk into the middle of the crowd, or tap the spot' : 'walk into the middle of the crowd',

  start(t) {
    murmurs.hide();
    t.prop('herald').open = 0;
  },

  update(t, dt) {
    const s = t.state, p = t.player, scroll = t.prop('herald');
    // she steps onto the spot in the middle of the crowd (a key still held only delays it), faces the herald and stands;
    // a horn calls across the square, then the herald reads the decree
    if (s.came && !s.call) {
      if (Math.hypot(p.x - CENTRE[0], p.y - CENTRE[1]) < .06 || t.time - s.came > 3) {
        s.call = t.time;
        t.face(HERALD[0], HERALD[1]);
        t.hold(1.6);
        t.sound('horn');
      } else t.walkTo(CENTRE[0], CENTRE[1]);
    }
    if (s.call && !s.reading && t.time - s.call > 1.6) {
      s.reading = t.time;
      t.say(VERSES.decree, 1);
      t.say(VERSES.census, 1);
      t.say(VERSES.register, Infinity);
    }
    // the scroll open while the decree is read, rolled up again once "everyone went to his own town" is on screen
    const reading = s.reading && !s.read;
    if (s.reading && !s.read && showing(VERSES.register)) { s.read = t.time; s.turned = t.time; }
    const want = reading ? 1 : 0;
    scroll.open = REDUCED ? want : scroll.open + Math.sign(want - scroll.open) * Math.min(Math.abs(want - scroll.open), dt * 1.2);
    if (s.turned && !s.turnedEnd && t.time - s.turned > 5) s.turnedEnd = t.time;
    if (s.turned) murmurs.show(t, s);
    // no name tags under the bubbles
    if (s.turned) t.quiet(!!document.querySelector('.murmur[data-shown="1"]'));
    // with the reading done, she turns to the road south, the way out of the square
    if (s.read && !s.ready && t.time - s.read > 1.5) {
      s.ready = t.time;
      t.face(SOUTH[0], SOUTH[1]);
      t.hold(1);
    }
  },
};

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function arrive(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(CENTRE[0], CENTRE[1]);
}

// Over the people, in this scene only, placed each frame: small pixel speech bubbles with a "~" over a few of them,
// one after another (Day 3's and Day 14's murmurs), each with a few low voices. Shown then gone, without the fades,
// under reduced motion.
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
    show(t, s) {
      const box = canvas.getBoundingClientRect(), scale = box.width / W;
      while (bubbles.length < MURMUR.length) bubbles.push(makeBubble());
      const age = t.time - s.turned, hold = s.turnedEnd ? s.turnedEnd - s.turned : Infinity;
      MURMUR.forEach((who, n) => {
        const node = bubbles[n], b = Math.min(fade(age - .4 - n * .5, 2.2), fade(age, Math.max(3, hold)));
        node.style.opacity = String(b);
        if (b > 0 && node.dataset.shown !== '1') t.sound('murmur'); // each bubble with a few low voices
        node.dataset.shown = b > 0 ? '1' : '';
        if (!b) return;
        const [x, y] = PEOPLE[who].at, bob = STILL ? 0 : Math.floor((t.time + n * .3) * 2.5) % 2;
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
