// Day 17 · Joseph's dream · Matthew 1:20–21 (Berean Standard Bible).
// Joseph's house in Nazareth, as on Day 16, framed on its room: rough fieldstone, an earth floor, his sleeping mat,
// storage jars, and one lamp burning in a niche in the wall; a doorway through to the dark work area. Late night.
// You are Joseph. Go to the lamp in its niche and put it out: the room goes dark, and he goes to his mat and
// kneels there. In the dark the angel of the Lord comes beside him as light, in the dream, and speaks; when the page
// with the name is on screen, the name shows for a moment in light above him, as on Day 6. Nothing is shown beyond
// what the text describes. JOSEPH_HOUSE is copied from Day 16 (scenes/joseph-considers) so each day stands on its own.
const VERSES = {
  dream: 'But after he had pondered these things, an angel of the Lord appeared to him in a dream and said, “Joseph, son of David, do not be afraid to embrace Mary as your wife, for the One conceived in her is from the Holy Spirit.', // Matthew 1:20
  jesus: 'She will give birth to a Son, and you are to give Him the name Jesus, because He will save His people from their sins.”', // Matthew 1:21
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

const NICHE = [-5.42, -1.15];         // the lamp in its niche
const BEFORE = [-4.62, -1.15];        // where he stands to put it out
const MAT = [-4.3, .75];              // the middle of his mat, where he kneels
const ANGEL = [-2.85, -.45];          // beside him, in the dark
const START = [-1.6, -.3];            // Joseph, in from the work area by the doorway

// framed on the room alone: the back wall cut at its corner; the niche lamp burning and labelled
const houseWalls = JOSEPH_HOUSE.walls.map(w => w.to[0] === 4.6 ? { ...w, to: [-.5, w.to[1]] } : w);
const roomThings = JOSEPH_HOUSE.room_things.map(p => p.id === 'niche' ? { ...p, lit: true, movable: true, label: 'Oil lamp', labelReach: 1.1 } : p);

window.TABLEAU = {
  title: 'Joseph’s dream',
  alt: 'Joseph’s house in Nazareth late at night: a rough fieldstone room with an earth floor, storage jars and a sleeping mat, lit by one lamp in a niche in the wall. A man in a brown working robe puts the lamp out and kneels on his mat in the dark, and a tall soft light comes beside him; for a moment the name JESUS shows in light above it.',
  view: { originY: 4 },
  page: { bg: '#0f101b', ink: '#ece4d2', muted: '#918b9a' },
  stars: 2,

  ground: { base: 'soil', color: '#6e5a44', rooms: [JOSEPH_HOUSE.room], patches: [] },
  // steps on the earth floor; the lamp's faint crackle until he puts it out (sound.js)
  sound: { floor: 'earth', ambience: 'lamp' },

  light: {
    ambient: [.27, .28, .45],
    lights: [
      // the one lamp, in its niche
      { id: 'niche', at: [-5.05, -1.15, 1.25], color: [1.18, .84, .5], radius: 5.5, strength: 1.35, flicker: .09 },
      // the angel of the Lord, in the dream: seen only as light, beside him once the room is dark
      { id: 'angel', at: [ANGEL[0], ANGEL[1], 1.1], color: [1.1, 1, .78], radius: 6.5, strength: 1.15, on: 0,
        show: { w: .9, h: 2.4, core: 2.1 }, label: 'Angel of the Lord', labelReach: 1.6 },
    ],
  },

  // Joseph, in his working robe, come in from the work area
  player: { style: 'robe', at: START, facing: 160, colors: JOSEPH_HOUSE.joseph },
  props: [...houseWalls, ...roomThings],

  hooks: [
    // the one beat: the lamp in the niche; walk up to it, or click or tap it, and he puts it out
    { prop: 'niche', guide: true, prompt: 'put out the lamp', reach: .95, use: t => putOut(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'put out the lamp in the niche, or tap it' : 'put out the lamp in the niche',

  start(t) {
    nameInLight.hide();
    t.prop('niche').lit = true;
  },

  update(t) {
    const s = t.state, p = t.player;
    // he steps before the niche (a key still held only delays it), faces it, and puts the lamp out
    if (s.came && !s.out) {
      if (Math.hypot(p.x - BEFORE[0], p.y - BEFORE[1]) < .06 || t.time - s.came > 4) {
        s.out = t.time;
        t.hold(1.4);
        t.face(NICHE[0], NICHE[1]);
        t.prop('niche').lit = false;
        t.light('niche', 0, REDUCED ? .01 : 1.6);
        t.loop('lamp', false); // the lamp's crackle goes with its flame
      } else t.walkTo(BEFORE[0], BEFORE[1]);
    }
    // in the dark he goes to his mat and kneels there
    if (s.out && !s.toMat && t.time - s.out > 1.4) { s.toMat = t.time; t.walkTo(MAT[0], MAT[1]); }
    if (s.toMat && !s.knelt) {
      if (Math.hypot(p.x - MAT[0], p.y - MAT[1]) < .06 || t.time - s.toMat > 4) {
        s.knelt = t.time;
        t.hold(2);
        t.face(ANGEL[0], ANGEL[1]);
        t.pose('kneel');
        t.sound('rustle');
        t.say(VERSES.dream, 1);
        t.say(VERSES.jesus, Infinity);
      } else t.walkTo(MAT[0], MAT[1]);
    }
    // "an angel of the Lord appeared to him in a dream": the light comes beside him with that page
    if (s.knelt && !s.angel && showing(VERSES.dream)) { // its first page, which has "appeared"
      s.angel = t.time;
      t.light('angel', 1, REDUCED ? .01 : 2.5);
      t.sound('angel');
    }
    // the name, in light above him, once the page with it is on screen (as Day 6), and gone with that page
    if (s.angel && !s.named && showing(VERSES.jesus) && (onPage('Jesus') || !onPage('She will give'))) { s.named = t.time; t.light('angel', 1.3, 1.5); t.sound('angel', { variant: 'chimes' }); }
    if (s.named && !s.namedEnd && !(showing(VERSES.jesus) && onPage('Jesus'))) s.namedEnd = t.time;
    if (s.named) nameInLight.show(t, t.time - s.named, s.namedEnd ? s.namedEnd - s.named : Infinity);
    // no name tags while he kneels in the dream (the mat's would sit on him) or under the name in light
    if (s.knelt) t.quiet(p.pose === 'kneel' || document.getElementById('name-in-light')?.dataset.shown === '1');
  },
};

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };
// the page of the story box on screen holds this text (a long line pages)
const onPage = text => { const n = document.querySelector('#story p'); return !!n && n.textContent.includes(text); };

function putOut(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(BEFORE[0], BEFORE[1]);
}

// The name, in small letters of light above the angel, in this scene only (Day 6's): drawn on the scene's own pixel
// grid, two scene pixels to a letter pixel, faded in while the page that gives the name is read, then gone. Without
// the fades under reduced motion.
const nameInLight = (() => {
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches, K = 2;
  const GLYPHS = {
    J: ['..XXX', '...X.', '...X.', 'X..X.', '.XX..'], E: ['XXXXX', 'X....', 'XXXX.', 'X....', 'XXXXX'],
    S: ['.XXXX', 'X....', '.XXX.', '....X', 'XXXX.'], U: ['X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
  };
  const WORD = 'JESUS', WIDE = WORD.length * 6 - 1;
  let node = null;
  function make() {
    node = document.createElement('div');
    node.id = 'name-in-light';
    node.setAttribute('aria-hidden', 'true'); // the story box already says the name
    Object.assign(node.style, { position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', opacity: '0', lineHeight: '0',
      filter: 'drop-shadow(0 0 2px #ffe7a8) drop-shadow(0 0 6px rgba(255, 226, 150, .7))' });
    let rects = '';
    [...WORD].forEach((ch, n) => GLYPHS[ch].forEach((row, y) => [...row].forEach((c, x) => {
      if (c === 'X') rects += `<rect x="${n * 6 + x}" y="${y}" width="1" height="1"/>`;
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
      // over the light's bright core, rising a little as it shows; snapped to the scene's pixels
      const rise = STILL ? 0 : Math.round(Math.min(1, age / 1.2) * 3);
      const p = project(ANGEL[0], ANGEL[1], 3.1), px = Math.round(p.sx - WIDE * K / 2), py = Math.round(p.sy) - 5 * K - rise;
      node.firstChild.style.width = WIDE * K * scale + 'px';
      node.firstChild.style.height = 5 * K * scale + 'px';
      node.style.transform = `translate(${box.left + px * scale}px, ${box.top + py * scale}px)`;
    },
  };
})();
