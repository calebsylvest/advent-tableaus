// Day 19 · The decree of Caesar Augustus · Luke 2:1–3 (Berean Standard Bible).
// A new place: the village square of Nazareth, by day. A small open square of worn paving between fieldstone houses on
// two sides, a few people standing about in it, an olive tree, and a notice on two posts with the decree on it; a
// road leads out of the square to the south. You are Joseph. Go up to the notice and read it: the verses are said,
// and when "And everyone went to his own town to register" is on screen, the people murmur and he turns south, to the
// road out of the square. Nothing is shown beyond what the text describes. Joseph is dressed as on Days 16–18.
const VERSES = {
  decree: 'Now in those days a decree went out from Caesar Augustus that a census should be taken of the whole empire.', // Luke 2:1
  census: 'This was the first census to take place while Quirinius was governor of Syria.', // Luke 2:2
  register: 'And everyone went to his own town to register.', // Luke 2:3
};

const STONE = '#a89a84', DARK_STONE = '#9a8c76', TIMBER = '#5a4230', PAVING = '#b9ac92';
const JOSEPH = { robe: '#7a6046', belt: '#4a3a2a', mantle: '#bca47c', skin: '#b98a66', feet: '#5a4636' };
// the square, and the road out of it to the south (the front left on screen)
const SQUARE = [-4.6, -4.2, 4.4, 3.4], ROAD = [-1.6, 3.0, .6, 6.4];
const NOTICE = [1.0, -2.66];          // the middle of the notice board, facing into the square
const READ = [1.0, -1.72];            // where he stands to read it
const SOUTH = [-.5, 6.2];             // the road out of the square
const START = [2.6, 1.9];             // Joseph, come into the square
// the people of the town (unlabelled), standing about the square
const PEOPLE = [
  { at: [-2.7, -1.5], facing: 20, colors: { robe: '#8c7a62', belt: '#5a4a38', mantle: '#d6c8a8', skin: '#b98a66', feet: '#6a5440' } },
  { at: [-1.7, -2.3], facing: 130, colors: { robe: '#6e5e74', belt: '#4a3e4e', mantle: '#cfc2a6', skin: '#c49270', feet: '#6a5440' } },
  { at: [.9, 1.7], facing: -100, colors: { robe: '#7c8466', belt: '#4e5440', mantle: '#e0d6bc', skin: '#a87c5c', feet: '#5a4636' } },
  { at: [-2.4, 1.7], facing: -40, colors: { robe: '#5e6a7e', belt: '#3e4656', mantle: '#d8ccb0', skin: '#c49270', feet: '#6a5440' } },
];
const MURMUR = [0, 2, 3];             // which of them murmur, in turn: spread so no two bubbles touch
const SHEET = '#e4d8b8', WRITING = '#4a3a2c';

window.TABLEAU = {
  title: 'The decree of Caesar Augustus',
  alt: 'The small village square of Nazareth by day: worn paving between rough fieldstone houses, an olive tree, and a few people standing about. A man in a brown working robe goes up to a notice on two wooden posts and reads it; the people murmur, and he turns to the road leading out of the square.',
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

  // Joseph, come into the square
  player: { style: 'robe', at: START, facing: -120, colors: JOSEPH },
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
    // the notice: a board on two posts, a pale sheet on it with lines of writing
    { type: 'box', from: [.1, -2.76, 0], to: [.24, -2.62, 1.95], color: '#6a4c36' },
    { type: 'box', from: [1.76, -2.76, 0], to: [1.9, -2.62, 1.95], color: '#6a4c36' },
    { type: 'box', id: 'notice', label: 'The decree', from: [.05, -2.74, .95], to: [1.95, -2.6, 1.85], color: '#8a6a4a', labelReach: 1 },
    { type: 'box', label: 'The decree', from: [.3, -2.6, 1.08], to: [1.7, -2.56, 1.74], color: SHEET, solid: false, labelReach: 1 },
    ...[1.6, 1.48, 1.36, 1.24].map((z, n) => ({ type: 'box', from: [.45, -2.555, z], to: [n === 3 ? 1.1 : 1.55, -2.55, z + .04], color: WRITING, solid: false })),
    // the square's things
    { type: 'tree', id: 'tree', label: 'Olive tree', at: [-3.4, -3.0], scale: .66, seed: 9 },
    { type: 'jar', id: 'water', label: 'Water jar', at: [-1.6, -3.75], height: .9, color: '#b88a62', handles: true },
    { type: 'jar', at: [-4.1, 2.4], height: .8, color: '#a8724c' },
    { type: 'basket', at: [-3.9, 1.9], r: .3, fill: 'grain' },
    { type: 'box', from: [3.0, -3.95, 0], to: [4.2, -3.45, .45], color: '#9c8e76' },  // a low stone bench by the wall
    { type: 'rock', at: [3.9, 2.8], r: .3 },
    ...PEOPLE.map(p => ({ type: 'person', at: p.at, facing: p.facing, pose: 'stand', colors: p.colors })),
  ],

  hooks: [
    // the one beat: the notice; walk up to it, or click or tap it, and he reads it
    { prop: 'notice', guide: true, prompt: 'read', reach: .8, use: t => readNotice(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'go and read the notice, or tap it' : 'go and read the notice',

  start() { murmurs.hide(); },

  update(t) {
    const s = t.state, p = t.player;
    // he steps before the notice (a key still held only delays it), faces it and reads; the verses are said
    if (s.came && !s.settled) {
      if (Math.hypot(p.x - READ[0], p.y - READ[1]) < .06 || t.time - s.came > 4) {
        s.settled = t.time;
        t.hold(2);
        t.face(NOTICE[0], NOTICE[1]);
        t.say(VERSES.decree, 1);
        t.say(VERSES.census, 1);
        t.say(VERSES.register, Infinity);
      } else t.walkTo(READ[0], READ[1]);
    }
    // "And everyone went to his own town to register": the people murmur, and he turns south, to the road out
    if (s.settled && !s.turned && showing(VERSES.register)) {
      s.turned = t.time;
      t.face(SOUTH[0], SOUTH[1]);
      t.hold(1);
    }
    if (s.turned && !s.turnedEnd && t.time - s.turned > 4.5) s.turnedEnd = t.time;
    if (s.turned) {
      murmurs.show(t, s);
      t.quiet(!!document.querySelector('.murmur[data-shown="1"]')); // no name tag under the bubbles
    }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function readNotice(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(READ[0], READ[1]);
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
