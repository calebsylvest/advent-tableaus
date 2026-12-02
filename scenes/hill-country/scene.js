// Day 9 · Into the hill country · Luke 1:39–40 (King James Version).
// No room today: the last stretch of a path up through the hill country of Judea, by day, to the door of Zechariah's
// house. The floor is the path itself, stepping up from the front right to the back left, pale limestone earth worn
// to stone up the middle, with small terraces either side held by low dry-stone walls, olive trees on them. At the top
// stands Elizabeth's house of Day 4, seen from outside: a whitewashed wall with a dark open doorway and a lattice
// window. You are Mary, come from Nazareth, at the foot of the path. Go up to the house: she stops on the threshold,
// faces the doorway and greets the house, a small speech bubble over her, and a warm light comes up within and falls
// across the threshold onto her. Elizabeth is within, so no one else is seen. Nothing is shown beyond what the text
// describes. The plaster and wood are Day 4's (scenes/elizabeth-hides).
const VERSES = {
  arose: 'And Mary arose in those days, and went into the hill country with haste, into a city of Juda;', // Luke 1:39
  entered: 'And entered into the house of Zechariah, and saluted Elizabeth.', // Luke 1:40
};

// ---- the path, from the front right (x 6.6) up to the house at the back left (x -6.2) ----
// four rectangles that step up and over, overlapping widely so the way up has no corner; wider at the top
const PATH = [[1.6, -2.6, 6.6, 1.2], [-1.8, -1.7, 2.6, 2.3], [-4.4, -2.8, -.8, 1.5], [-6.2, -3.3, -3.4, 3.3]];
const EARTH = '#cbbb9a', WORN = '#b8ab90', TERRACE = '#bfa985', DRYSTONE = '#a49a88';
// ---- Elizabeth's house from outside (the plaster and wood of Day 4) ----
const PLASTER = '#e8dcc4', WOOD = '#6a4c36';
const WALL_X = -6.2;           // the house wall, along y on the back edge at the top of the path
const DOOR = [-.6, 1.2];       // the doorway: from y -.6, 1.2 wide, 2.1 high
const MEET = [-5.2, 0];        // the threshold before the doorway: the guide arrow's tip is on it
const WITHIN = [-6.05, 0, 1.1]; // the warm light just inside the doorway
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

window.TABLEAU = {
  title: 'Into the hill country',
  alt: 'A path of pale earth and worn stone climbing through the hill country by day, between small terraces held by low dry-stone walls, with olive trees on them. At the top stands a whitewashed house with a dark open doorway and a lattice window, a water jar by the door. A young woman in a blue head cloth comes up the path, stops on the threshold and greets the house, and a warm light comes up within the doorway.',
  view: { originY: 6, shadowX: .25, shadowY: -.9 }, // shadows fall mostly behind things, so the house wall leaves only a band of shade at its foot
  page: { bg: '#16151d', ink: '#ece4d2', muted: '#9a93a0' },

  ground: {
    base: 'soil', color: EARTH, rooms: PATH,
    patches: [
      // the terraces either side, a little darker where the earth is turned
      { kind: 'soil', from: [2.2, -2.6], to: [6.6, -1.7], color: TERRACE },
      { kind: 'soil', from: [-4.4, -2.8], to: [-1, -1.9], color: TERRACE },
      { kind: 'soil', from: [-1.8, 1.4], to: [2.6, 2.3], color: TERRACE },
      // the worn path of stone up the middle, in stretches, and a paved threshold before the door
      { kind: 'stone', from: [4.2, -1.1], to: [5.8, -.2], color: WORN },
      { kind: 'stone', from: [2.5, -.9], to: [3.8, .1], color: WORN },
      { kind: 'stone', from: [.5, -.7], to: [2, .35], color: WORN },
      { kind: 'stone', from: [-1.5, -.8], to: [.1, .3], color: WORN },
      { kind: 'stone', from: [-3.7, -.6], to: [-2, .45], color: WORN },
      { kind: 'stone', from: [-5.9, -.9], to: [-4.2, .9], color: WORN },
    ],
  },
  // steps on the path's earth, air moving over the hillside by day; the light within comes up (sound.js)
  sound: { floor: 'earth', ambience: 'breeze' },

  light: {
    // daytime, as Day 3's court: near-white, a touch warm, with soft shafts of daylight slanting down
    ambient: [.92, .89, .82],
    rays: { count: 5, slant: .55, strength: .55 },
    lights: [
      // the light within the house, off until she greets it
      { id: 'within', at: WITHIN, color: [1.25, .86, .5], radius: 3.4, strength: 1.3, on: 0, flicker: .05 },
    ],
  },

  // Mary, dressed as on Days 5–8, at the foot of the path, looking up it
  player: {
    style: 'robe', at: [5.5, -.3], facing: 178,
    colors: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' },
  },

  props: [
    // the house wall on the back edge at the top of the path: the doorway open and dark, a lattice window
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [WALL_X, -3.1], to: [WALL_X, 3.1], height: 2.9, outside: -1, openings: [
      { kind: 'door', at: DOOR[0], width: DOOR[1], height: 2.1, fill: false },
      { kind: 'window', at: 1.6, width: .8, sill: 1.3, height: .8, sky: '#4a3628', beam: false },
    ] },
    // the room within, dark beyond the doorway, with wooden posts either side (as Day 3's temple door)
    { type: 'box', id: 'doorway', label: 'House of Zechariah', labelReach: 1.6,
      from: [WALL_X - .4, DOOR[0], 0], to: [WALL_X - .1, DOOR[0] + DOOR[1], 2.1], color: '#2e221a' },
    { type: 'box', from: [WALL_X - .16, DOOR[0] - .12, 0], to: [WALL_X + .14, DOOR[0], 2.1], color: WOOD },
    { type: 'box', from: [WALL_X - .16, DOOR[0] + DOOR[1], 0], to: [WALL_X + .14, DOOR[0] + DOOR[1] + .12, 2.1], color: WOOD },
    // the ends of the roof beams, through the top of the wall, as in a flat-roofed house
    ...[-2.6, -1.6, -.9, .9, 1.6, 2.6].map(y => ({ type: 'box', from: [WALL_X - .1, y - .09, 2.6], to: [WALL_X + .3, y + .09, 2.76], color: WOOD, solid: false })),
    { type: 'jar', id: 'water', label: 'Water jar', at: [-5.7, -1.25], height: .9, color: '#b88a62', handles: true },

    // the terraces: low dry-stone walls along the path, olive trees standing on the far ones
    { type: 'stones', from: [2.3, -1.75], to: [5.9, -1.75], color: DRYSTONE },
    { type: 'stones', from: [-4, -1.95], to: [-1.1, -1.95], color: DRYSTONE },
    { type: 'stones', from: [-1.4, 1.35], to: [2.2, 1.35], color: DRYSTONE },
    { type: 'stones', from: [-5.6, 1.7], to: [-3.9, 1.7], color: DRYSTONE },
    { type: 'tree', id: 'olive1', label: 'Olive tree', at: [4, -2.25], scale: .55, seed: 7, labelReach: 1.4 },
    { type: 'tree', id: 'olive2', label: 'Olive tree', at: [-2.6, -2.4], scale: .6, seed: 3, labelReach: 1.4 },
    { type: 'bush', at: [5.9, -2.15], r: .42, color: '#5a7048' },
    { type: 'bush', at: [.9, 1.9], r: .45, color: '#566a44' },
    { type: 'bush', at: [-5, 2.55], r: .4, color: '#5a7048' },
    { type: 'rock', at: [6.1, .75], r: .32, color: '#a29a8a' },
    { type: 'rock', at: [-.9, -1.3], r: .28, color: '#9e9686' },
    { type: 'rock', at: [-3.9, 2.6], r: .42, color: '#a29a8a' },
    { type: 'rock', at: [-1.2, 1.95], r: .22, color: '#9e9686' },
  ],

  hooks: [
    // the one beat: the threshold before the doorway; walk in, or click or tap it. The zone is small, so it fires
    // where the arrow points, and Mary then steps onto the spot itself.
    { zone: [MEET[0], MEET[1], .6], guide: true, enter: t => greet(t), done: t => !!t.state.met },
    // a click or tap on the doorway does the same; no arrow
    { prop: 'doorway', prompt: 'greet the house', arrow: false, walkIn: false, reach: 1.4, use: t => greet(t), done: t => !!t.state.met },
  ],

  hint: (t, touch) => t.state.met ? '' : touch ? 'go up to the house, or tap its door' : 'go up to the house',

  start(t) {
    bubble.hide();
    t.say(VERSES.arose, 6);
  },

  update(t) {
    const s = t.state, p = t.player;
    // she steps onto the threshold (a key still held when she arrived only delays it), faces the doorway and holds
    if (s.met && !s.settled) {
      if (Math.hypot(p.x - MEET[0], p.y - MEET[1]) < .06 || t.time - s.met > 3) {
        s.settled = t.time;
        t.hold(2);
        t.face(WALL_X - 1, MEET[1]);
      } else t.walkTo(MEET[0], MEET[1]);
    }
    // "and saluted Elizabeth": once that line is on screen and she stands at the door, the bubble over her and the
    // light within coming up across the threshold
    if (s.settled && !s.greeting && showing(VERSES.entered)) {
      s.greeting = t.time;
      t.light('within', 1, 2.5);
      t.sound('warm');
    }
    if (s.greeting) {
      // the bubble stays until the line has been read: its last page on screen for a reading time (4 s at least)
      const story = document.getElementById('story');
      if (!s.lastPage && story && !story.classList.contains('more')) s.lastPage = t.time;
      const hold = s.lastPage ? Math.max(4, s.lastPage - s.greeting + 3.5) : Infinity;
      const shown = bubble.show(t, t.time - s.greeting, hold);
      t.quiet(shown); // no name tag over the bubble
    }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function greet(t) {
  if (t.state.met) return;
  t.state.met = t.time;
  t.walkTo(MEET[0], MEET[1]);
  t.say(VERSES.entered, Infinity);
}

// Over Mary, in this scene only, placed each frame: a small pixel speech bubble with a "~" (Day 3's murmur bubble),
// faded in, held while the line is read, then gone (shown then gone, without the fades, under reduced motion)
const bubble = (() => {
  let node = null;
  // 11 by 9 art pixels: ink outline, cream fill, a "~" squiggle in two frames, and a tail down to the speaker
  const ART = [
    ['.ooooooooo.', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', '.oooFooooo.', '..oFo......', '...o.......'],
    ['..XX...XX..', '.X..X.X..X.', '.....X.....'], ['...XX...X..', '..X..X.X.X.', '.X....X....'],
  ];
  function pixelSvg(rows, colors) {
    let out = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (colors[c]) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[c]}"/>`; }));
    return out;
  }
  const frame = n => pixelSvg(ART[1 + n], { X: '#1c1b19' });
  function make() {
    node = document.createElement('div');
    node.className = 'murmur';
    node.id = 'greeting';
    node.setAttribute('aria-hidden', 'true');
    Object.assign(node.style, { position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', opacity: '0', lineHeight: '0' });
    node.innerHTML = `<svg viewBox="0 0 11 9" shape-rendering="crispEdges">${pixelSvg(ART[0], { o: '#1c1b19', F: '#eee8da' })}<g transform="translate(0 2)">${frame(0)}</g></svg>`;
    document.body.append(node);
  }
  const fade = (age, hold) => age < 0 ? 0 : REDUCED ? (age < hold ? 1 : 0) : age < .3 ? age / .3 : age < hold ? 1 : Math.max(0, 1 - (age - hold));
  return {
    hide() { if (node) { node.style.opacity = '0'; node.dataset.shown = ''; } },
    show(t, age, hold) {
      if (!node) make();
      const a = fade(age, hold);
      node.style.opacity = String(a);
      node.dataset.shown = a > 0 ? '1' : '';
      if (!a) return false;
      const box = canvas.getBoundingClientRect(), scale = box.width / W;
      const g = node.querySelector('g'), f = REDUCED ? 0 : Math.floor(t.time * 3) % 2, bob = REDUCED ? 0 : Math.floor(t.time * 2.5) % 2;
      if (g.dataset.f !== String(f)) { g.innerHTML = frame(f); g.dataset.f = String(f); }
      // just over her head, a little to the right so it stays clear of the doorway; snapped to the art-pixel grid
      const p = project(t.player.x, t.player.y, 2.4), px = Math.round(p.sx) - 3, py = Math.round(p.sy) - 9 - bob;
      node.style.width = node.firstChild.style.width = 11 * scale + 'px';
      node.firstChild.style.height = 9 * scale + 'px';
      node.style.transform = `translate(${box.left + px * scale}px, ${box.top + py * scale}px)`;
      return true;
    },
  };
})();
