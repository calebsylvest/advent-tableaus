// Day 18 · Immanuel · Matthew 1:22–25 (Berean Standard Bible).
// A lane in Nazareth on the morning after the dream: it runs from Joseph's door, past a neighbour's house, and turns
// to Mary's courtyard wall and its gateway (Day 5's, seen from outside), where Mary stands. Clear daylight. You are
// Joseph, at his own door. Walk the lane to her gateway and stop before her; the verses are said, and when the page
// with "God with us" is on screen, GOD WITH US shows for a moment in light over the gateway, as Day 6's name did.
// Nothing is shown beyond what the text describes. Joseph's stone and timber from Day 16 (scenes/joseph-considers);
// Mary's courtyard wall, gateway and colours from Day 5 (scenes/gabriel-nazareth).
const VERSES = {
  prophet: 'All this took place to fulfill what the Lord had said through the prophet: “Behold, the virgin will be with child and will give birth to a son, and they will call Him Immanuel” (which means, “God with us”).', // Matthew 1:22–23
  woke: 'When Joseph woke up, he did as the angel of the Lord had commanded him and embraced Mary as his wife.', // Matthew 1:24
  name: 'But he had no union with her until she gave birth to a Son. And he gave Him the name Jesus.', // Matthew 1:25
};

// Joseph's house (Day 16's stone and timber), a neighbour's, and Mary's courtyard wall (Day 5's)
const STONE = '#9a8c76', TIMBER = '#5a4230';
const FIELDSTONE = '#a89a84', COURT = '#b0a288';
const MARY = { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' };
const JOSEPH = { robe: '#7a6046', belt: '#4a3a2a', mantle: '#bca47c', skin: '#b98a66', feet: '#5a4636' };

// The lane: three overlapping stretches stepping from Joseph's door (back right) round to Mary's gateway (back left)
const LANE = [[-.6, -3.6, 5.2, -.5], [-3.2, -2.6, 1.8, 1.0], [-5.4, -1.4, -1.2, 2.9]];
const JDOOR = [3.4, 4.5];             // Joseph's door, in his house's wall along y -3.6: x from, x to
const GATE = [.2, 1.4];               // Mary's gateway, in her courtyard wall along x -5.4: y from, y to
const MARY_AT = [-5.05, .8];          // Mary, standing in her gateway
const MEET = [-4.0, -.25];           // the spot before her, to her right on screen, where he stops
const START = [3.95, -2.75];          // Joseph, just out of his door

window.TABLEAU = {
  title: 'Immanuel',
  alt: 'A narrow lane between fieldstone houses in Nazareth in clear morning light. A man in a brown working robe walks from his own door along the lane, round its turn, to a courtyard wall with a gateway, where a young woman in a blue head cloth stands, and stops before her; for a moment the words GOD WITH US show in light over the gateway.',
  view: { originY: 2, shadowX: .25, shadowY: -.9 },
  page: { bg: '#17161c', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'soil', color: '#b8a582', rooms: LANE, patches: [
    // the worn middle of the lane, and a few flat stones
    { kind: 'soil', from: [-.4, -2.6], to: [5.0, -1.8], color: '#ab9772' },
    { kind: 'soil', from: [-2.9, -2.0], to: [.4, -.6], color: '#ab9772' },
    { kind: 'soil', from: [-4.6, -.8], to: [-2.4, 2.4], color: '#ab9772' },
    { kind: 'stone', from: [3.5, -3.3], to: [4.4, -2.9], color: '#a89c84' },
    { kind: 'stone', from: [-5.2, .3], to: [-4.6, 1.3], color: '#a89c84' },
  ] },
  // steps on the beaten earth of the lane, air by day (sound.js)
  sound: { floor: 'earth', ambience: 'breeze' },

  light: {
    ambient: [.93, .9, .84],
    rays: { count: 5, slant: .55, strength: .45 },
    lights: [
      // a soft light gathering over the gateway as the words show
      { id: 'gate', at: [-5.0, .8, 2.4], color: [1.1, 1, .78], radius: 3.2, strength: .9, on: 0 },
    ],
  },

  // Joseph, just out of his own door
  player: { style: 'robe', at: START, facing: 110, colors: JOSEPH },
  props: [
    // Joseph's house: its front wall along the lane, his door in it, and the house's corner
    { type: 'wall', style: 'rubble', color: STONE, wood: TIMBER, from: [-.6, -3.6], to: [5.2, -3.6], height: 2.8, outside: 1, openings: [
      { kind: 'window', at: 1.4, width: .6, sill: 1.5, height: .5, lattice: false, sky: '#2e2a2a' },
      { kind: 'door', at: JDOOR[0], width: JDOOR[1] - JDOOR[0], sky: '#2e2622' },
    ] },
    ...[.6, 2.0, 2.9, 4.9].map(x => ({ type: 'box', from: [x - .09, -3.6, 2.6], to: [x + .09, -3.25, 2.76], color: TIMBER, solid: false })),
    { type: 'wall', style: 'rubble', color: STONE, wood: TIMBER, from: [-.6, -3.6], to: [-.6, -2.6], height: 2.8 },
    // a neighbour's house where the lane turns
    { type: 'wall', style: 'rubble', color: FIELDSTONE, wood: TIMBER, from: [-3.2, -2.6], to: [-.6, -2.6], height: 2.6, outside: 1, openings: [
      { kind: 'door', at: -2.2, width: 1, shut: true },
    ] },
    { type: 'wall', style: 'rubble', color: FIELDSTONE, wood: TIMBER, from: [-3.2, -2.6], to: [-3.2, -1.4], height: 2.6 },
    // Mary's courtyard wall, as on Day 5, and its gateway; the olive tree in the courtyard shows over it
    { type: 'wall', style: 'rubble', color: COURT, from: [-5.4, -1.4], to: [-3.2, -1.4], height: 1.5, thick: .4 },
    { type: 'wall', style: 'rubble', color: COURT, from: [-5.4, -1.4], to: [-5.4, 2.9], height: 1.5, thick: .4, outside: 1, openings: [
      { kind: 'door', at: GATE[0], width: GATE[1] - GATE[0], sky: '#d8c8a4' },
    ] },
    { type: 'tree', id: 'tree', label: 'Olive tree', at: [-4.0, -2.95], scale: .62, seed: 5, solid: false },
    // by the doors
    { type: 'jar', id: 'water', label: 'Water jar', at: [2.8, -3.2], height: .9, color: '#b88a62', handles: true },
    { type: 'basket', at: [-2.85, -2.3], r: .3, fill: 'grain' },
    { type: 'rock', at: [4.9, -1.4], r: .25 },
    { type: 'rock', at: [-1.9, 2.5], r: .3 },
    { type: 'bush', at: [-2.0, 1.9], r: .4 },
    // Mary, in her gateway
    { type: 'person', id: 'mary', label: 'Mary', at: MARY_AT, facing: 0, pose: 'stand', colors: MARY, labelReach: 1.6 },
  ],

  hooks: [
    // the one beat: walk the lane to Mary's gateway, and stop before her
    { zone: [MEET[0], MEET[1], .6], guide: true, enter: t => meet(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'walk the lane to Mary’s gateway, or tap the spot before her' : 'walk the lane to Mary’s gateway',

  start() { wordsInLight.hide(); },

  update(t) {
    const s = t.state, p = t.player;
    // he steps onto the spot (a key still held only delays it), faces her and stands; the verses are said
    if (s.came && !s.settled) {
      if (Math.hypot(p.x - MEET[0], p.y - MEET[1]) < .06 || t.time - s.came > 3) {
        s.settled = t.time;
        t.hold(2);
        t.face(MARY_AT[0], MARY_AT[1]);
        t.say(VERSES.prophet, 1);
        t.say(VERSES.woke, 1);
        t.say(VERSES.name, Infinity);
      } else t.walkTo(MEET[0], MEET[1]);
    }
    // "God with us": the words in light over the gateway, once the page with them is on screen, gone with it
    if (s.settled && !s.shown && showing(VERSES.prophet) && onPage('God with us')) {
      s.shown = t.time;
      t.light('gate', 1, REDUCED ? .01 : 1.2);
      t.sound('warm');
    }
    if (s.shown && !s.shownEnd && !(showing(VERSES.prophet) && onPage('God with us'))) { s.shownEnd = t.time; t.light('gate', 0, REDUCED ? .01 : 2); }
    if (s.shown) {
      wordsInLight.show(t, t.time - s.shown, s.shownEnd ? s.shownEnd - s.shown : Infinity);
      t.quiet(document.getElementById('words-in-light').dataset.shown === '1'); // no name tag under the words in light
    }
  },
};

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };
// the page of the story box on screen holds this text (a long line pages, and "God with us" is on its last page)
const onPage = text => { const n = document.querySelector('#story p'); return !!n && n.textContent.replace(/\s+/g, ' ').includes(text); };

function meet(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(MEET[0], MEET[1]);
}

// The words, in small letters of light over the gateway, in this scene only (Day 6's way): drawn on the scene's own
// pixel grid, two scene pixels to a letter pixel, faded in while the page with them is read, then gone. Without the
// fades under reduced motion.
const wordsInLight = (() => {
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches, K = 2;
  const GLYPHS = {
    G: ['.XXXX', 'X....', 'X..XX', 'X...X', '.XXX.'], O: ['.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'],
    D: ['XXXX.', 'X...X', 'X...X', 'X...X', 'XXXX.'], W: ['X...X', 'X...X', 'X.X.X', 'XX.XX', 'X...X'],
    I: ['XXXXX', '..X..', '..X..', '..X..', 'XXXXX'], T: ['XXXXX', '..X..', '..X..', '..X..', '..X..'],
    H: ['X...X', 'X...X', 'XXXXX', 'X...X', 'X...X'], U: ['X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
    S: ['.XXXX', 'X....', '.XXX.', '....X', 'XXXX.'], ' ': ['...', '...', '...', '...', '...'],
  };
  const WORDS = 'GOD WITH US';
  const xs = []; let wide = 0;
  for (const ch of WORDS) { xs.push(wide); wide += GLYPHS[ch][0].length + 1; }
  const WIDE = wide - 1;
  let node = null;
  function make() {
    node = document.createElement('div');
    node.id = 'words-in-light';
    node.setAttribute('aria-hidden', 'true'); // the story box already says them
    Object.assign(node.style, { position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', opacity: '0', lineHeight: '0',
      filter: 'drop-shadow(0 0 1px #c89a3c) drop-shadow(0 0 2px #ffe7a8) drop-shadow(0 0 6px rgba(255, 226, 150, .8))' });
    let rects = '';
    [...WORDS].forEach((ch, n) => GLYPHS[ch].forEach((row, y) => [...row].forEach((c, x) => {
      if (c === 'X') rects += `<rect x="${xs[n] + x}" y="${y}" width="1" height="1"/>`;
    })));
    node.innerHTML = `<svg viewBox="0 0 ${WIDE} 5" shape-rendering="crispEdges" fill="#fff6dc">${rects}</svg>`;
    document.body.append(node);
  }
  const fade = (age, hold) => age < 0 ? 0 : STILL ? (age < hold + .5 ? 1 : 0) : age < .8 ? age / .8 : age < hold ? 1 : Math.max(0, 1 - (age - hold) / 1.5);
  return {
    hide() { if (node) { node.style.opacity = '0'; node.dataset.shown = ''; } },
    show(t, age, hold) {
      if (!node) make();
      const a = fade(age, Math.max(3, hold));
      node.style.opacity = String(a);
      node.dataset.shown = a > 0 ? '1' : '';
      if (!a) return;
      const box = canvas.getBoundingClientRect(), scale = box.width / W;
      // over the gateway, above Mary's head, rising a little as it shows; snapped to the scene's pixels
      const rise = STILL ? 0 : Math.round(Math.min(1, age / 1.2) * 3);
      const p = project(-5.2, (GATE[0] + GATE[1]) / 2 - .6, 2.75), px = Math.round(p.sx - WIDE * K / 2), py = Math.round(p.sy) - 5 * K - rise;
      node.firstChild.style.width = WIDE * K * scale + 'px';
      node.firstChild.style.height = 5 * K * scale + 'px';
      node.style.transform = `translate(${box.left + px * scale}px, ${box.top + py * scale}px)`;
    },
  };
})();
