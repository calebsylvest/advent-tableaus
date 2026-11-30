// Day 6 · The name Jesus · Luke 1:30–33 (King James Version).
// Mary's house in Nazareth, as on Day 5, framed closer: the room itself at midday, the sun high, falling steep through
// the small window onto the earth floor. The angel, seen only as light, stands in that light by the back wall. You
// are Mary. "Fear not, Mary": go to the mat before him and kneel. As he speaks the name, the name shows for a moment
// in light above him; the light grows warmer as he speaks of the kingdom without end. Nothing is shown beyond what
// the text describes. The house is copied from Day 5 (scenes/gabriel-nazareth) so each day stands on its own.
const VERSES = {
  fear: 'And the angel said unto her, Fear not, Mary: for thou hast found favour with God.', // Luke 1:30
  jesus: 'And, behold, thou shalt conceive in thy womb, and bring forth a son, and shalt call his name JESUS.', // Luke 1:31
  great: 'He shall be great, and shall be called the Son of the Highest: and the Lord God shall give unto him the throne of his father David:', // Luke 1:32
  reign: 'And he shall reign over the house of Jacob for ever; and of his kingdom there shall be no end.', // Luke 1:33
};

// ---- Mary's house in Nazareth (the same in Days 5–7): the room x -5..1, y -3.5..2; the courtyard x 1..6.5 ----
const FIELDSTONE = '#a89a84', TIMBER = '#5e4632';
const DOOR = [1, -1.3, -.1];   // the doorway from the room to the courtyard: x 1, y -1.3..-.1
const QUERN = [-.55, -.7];     // the hand mill, inside by the door
const MARY_HOUSE = {
  room: [-5, -3.5, 1, 2],
  ground: [{ kind: 'soil', from: [-5, -3.5], to: [1, 2], color: '#8a6e50' }], // the room's floor of beaten earth
  walls: [
    { type: 'wall', style: 'rubble', color: FIELDSTONE, wood: TIMBER, from: [-5, -3.5], to: [1, -3.5], height: 2.6, openings: [
      { kind: 'window', id: 'window', at: -2.8, width: .6, sill: 1.45, height: .55, lattice: false },
    ] },
    { type: 'wall', style: 'rubble', color: FIELDSTONE, wood: TIMBER, from: [-5, -3.5], to: [-5, 2], height: 2.6, openings: [
      { kind: 'niche', at: -1.2, width: .5, sill: 1, height: .5 },
    ] },
    // the room's two near walls, cut low so you can see in; the doorway to the courtyard
    { type: 'wall', style: 'rubble', color: FIELDSTONE, from: [1, -3.5], to: [1, 2], height: 1, thick: .3, outside: 1, openings: [
      { kind: 'door', at: DOOR[1], width: DOOR[2] - DOOR[1], fill: false },
    ] },
    { type: 'wall', style: 'rubble', color: FIELDSTONE, from: [-5, 2], to: [1.15, 2], height: .6, thick: .3, outside: 1 },
  ],
  inside: [
    { type: 'quern', id: 'quern', label: 'Hand mill', at: QUERN, labelReach: .35 },
    { type: 'basket', id: 'grain', label: 'Basket of grain', at: [-.5, .4], r: .3, fill: 'grain', labelReach: .6 },
    { type: 'jar', id: 'jars', label: 'Storage jars', at: [-4.3, -2.9], height: 1.1 },
    { type: 'jar', at: [-3.6, -3.05], height: .8, color: '#9c6a48' },
    { type: 'mat', id: 'mats', label: 'Sleeping mats', from: [-4.75, .1], to: [-4.3, 1.7], rolled: true, color: '#b09464', labelReach: .6 },
    { type: 'mat', id: 'mat', from: [-2.4, -1.5], to: [-1.1, -.4], color: '#a8905e', stripe: '#6e5a3c' },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [-4.92, -.95], height: 1.02, post: false, solid: false, movable: true, labelReach: 1.4 },
  ],
  mary: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' },
};
// ---- end of the house ----

const ANGEL = [-1.7, -2.45]; // in the sunlight under the window
const MAT = [-1.75, -.95];   // the middle of the mat before him, where she kneels

window.TABLEAU = {
  title: 'The name Jesus',
  alt: 'The room of a village house in Nazareth at midday, rough fieldstone walls and an earth floor, sunlight falling steep through a small window. A tall soft light stands in the sunlight by the back wall; a young woman in a blue head cloth kneels on a mat before it, and for a moment the name JESUS shows in light above it.',
  view: { originY: 0 },
  page: { bg: '#16151c', ink: '#ece4d2', muted: '#9a93a0' },

  // the room, and a step of the courtyard outside the door
  ground: { base: 'soil', color: '#b09878', rooms: [MARY_HOUSE.room, [1, -3.5, 2.6, 2]], patches: MARY_HOUSE.ground },
  // steps on the earth floor, air by day; the angel speaks, soft bells for the name in light, the light warming (sound.js)
  sound: { floor: 'earth', ambience: 'breeze' },
  light: {
    ambient: [.74, .7, .7],
    // midday: the sun high, so the window's light falls steep and short
    sun: { dir: [.45, .65], color: [1.2, 1.08, .86], strength: .75, glow: .8, beam: '#fff4d8' },
    lights: [
      { id: 'day', at: [2.2, -.7, 2], color: [.5, .48, .42], radius: 3.5, strength: 1 }, // daylight at the door
      { id: 'lamp', at: [-4.6, -.95, 1.3], color: [1.1, .8, .5], radius: 2.2, strength: .5, flicker: .08 },
      // the angel is there, seen only as light
      { id: 'angel', at: [ANGEL[0], ANGEL[1], 1.1], color: [1.1, 1, .78], radius: 6, strength: 1, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Gabriel', labelReach: 1.1 },
    ],
  },

  // Mary stands by the door, where the angel greeted her
  player: { style: 'robe', at: [.3, 1.3], facing: -120, colors: MARY_HOUSE.mary },
  props: [...MARY_HOUSE.walls, { type: 'wall', style: 'rubble', color: '#b0a288', from: [1, -3.5], to: [2.6, -3.5], height: 1.5, thick: .4 }, ...MARY_HOUSE.inside],

  hooks: [
    // the one beat: go to the mat before him (or click or tap it), and she kneels
    { prop: 'mat', guide: true, prompt: 'kneel', reach: .05, use: t => kneel(t), done: t => !!t.state.knelt },
  ],

  hint: (t, touch) => t.state.knelt ? '' : touch ? 'go to the mat before him, or tap it' : 'go to the mat before him',

  start(t) {
    nameInLight.hide();
    t.say(VERSES.fear, 6);
  },

  update(t) {
    const s = t.state, p = t.player;
    // she steps to the middle of the mat (a key still held when she arrived only delays it), turns to him and kneels
    if (s.knelt && !s.settled) {
      if (Math.hypot(p.x - MAT[0], p.y - MAT[1]) < .06 || t.time - s.knelt > 3) {
        s.settled = true;
        t.hold(2);
        t.face(ANGEL[0], ANGEL[1]);
        t.pose('kneel');
        t.sound('rustle');
      } else t.walkTo(MAT[0], MAT[1]);
    }
    // as he gives the name, it shows in light above him, and the light brightens: once the page with the name is on
    // screen, not before (Caleb, 30 Nov 2026)
    if (s.knelt && !s.named && showing(VERSES.jesus) && onPage('JESUS')) { s.named = t.time; t.light('angel', 1.25, 1.5); t.sound('angel', { variant: 'chimes' }); }
    if (s.named && !s.namedEnd && !showing(VERSES.jesus)) s.namedEnd = t.time;
    if (s.named) {
      nameInLight.show(t, t.time - s.named, s.namedEnd ? s.namedEnd - s.named : Infinity);
      t.quiet(document.getElementById('name-in-light').dataset.shown === '1'); // no name tag under the name in light
    }
    // as he speaks of the kingdom without end, the light grows warmer
    if (s.knelt && !s.warm && showing(VERSES.great)) { s.warm = t.time; t.light('angel', 1.45, 4); t.sound('warm'); }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };
// the page of the story box on screen holds this text (a long line pages, and the name is on its last page)
const onPage = text => { const n = document.querySelector('#story p'); return !!n && n.textContent.includes(text); };

function kneel(t) {
  if (t.state.knelt) return;
  t.state.knelt = t.time;
  t.sound('angel'); // he speaks to her
  t.walkTo(MAT[0], MAT[1]);
  t.say(VERSES.jesus, 1);
  t.say(VERSES.great, 1);
  t.say(VERSES.reign, Infinity);
}

// The name, in small letters of light above the angel, in this scene only: drawn on the scene's own pixel grid, two
// scene pixels to a letter pixel, faded in while the line that gives the name is read, then gone. Without the fades
// under reduced motion.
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
