// Day 14 · “His name is John” · Luke 1:59–66 (Berean Standard Bible).
// Elizabeth's house in the hill country of Day 4, on the eighth day, by day: the main room only, its outer door open
// on the morning, the doorway to the inner room in the wall at the left. Elizabeth kneels on a mat with the child,
// swaddled, beside her; neighbours and relatives stand in the room. You are Zechariah, who has not spoken since the
// temple (Days 2–3). Go to the low table where the writing tablet lies: they ask what the child is to be called, and
// make signs to him; he kneels and writes, and HIS NAME IS JOHN shows on the tablet, letter by letter, with the page
// that says it. With "Immediately Zechariah’s mouth was opened" he rises and lifts his arms, praising God. Nothing
// is shown beyond what the text describes. The house is copied from scenes/elizabeth-hides (ELIZABETH_HOUSE), framed
// on the main room, with the door open as on Day 10. The child is made as on Day 13 (there is no `child` prop yet).
const VERSES = {
  eighth: 'On the eighth day, when they came to circumcise the child, they were going to name him after his father Zechariah.', // Luke 1:59
  no: 'But his mother replied, “No! He shall be called John.”', // Luke 1:60
  kindred: 'They said to her, “There is no one among your relatives who bears this name.”', // Luke 1:61
  signs: 'So they made signs to his father to find out what he wanted to name the child.', // Luke 1:62
  wrote: 'Zechariah asked for a tablet and wrote, “His name is John.” And they were all amazed.', // Luke 1:63
  opened: 'Immediately Zechariah’s mouth was opened and his tongue was released, and he began to speak, praising God.', // Luke 1:64
  awe: 'All their neighbors were filled with awe, … And all who heard this wondered in their hearts and asked, “What then will this child become?” For the Lord’s hand was with him.', // Luke 1:65–66, 1:65 shortened
};

// ---- Elizabeth's house (x -5.5..5.5, y -3.8..3.8; the inner room is the back-left corner, x < -1.5, y < .4) ----
// copied from scenes/elizabeth-hides. Today it is framed on the main room alone (x -1.5..5.5): the partition to the
// inner room stands as the room's left wall, full height, with its doorway dim; the outer door is open on the day
// (as on Day 10) and the lamps are out.
const PLASTER = '#e8dcc4', WOOD = '#6a4c36';
const ELIZABETH_HOUSE = {
  rooms: [[-1.5, -3.8, 5.5, 3.8]],
  ground: [],
  props: [
    // the outer wall on the back edge: the window and the door, open on the day
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [-1.5, -3.8], to: [5.5, -3.8], height: 3, openings: [
      { kind: 'window', id: 'daylight', at: .7, width: 1, sill: 1.25, height: 1 },
      { kind: 'door', id: 'doorlight', at: 3.1, width: 1.2, beam: true },
    ] },
    // the partition to the inner room, here the left wall, with the doorway through to it (dim within)
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, sky: '#5a4a3c', from: [-1.5, -3.8], to: [-1.5, 3.8], height: 3, outside: -1, openings: [
      { kind: 'door', at: -2.4, width: 1.3, beam: false },
    ] },

    // the main room
    { type: 'loom', id: 'loom', label: 'Loom', at: [-.5, -3.66], along: 'x', width: 1.5, height: 2.3, cloth: '#c8b48c', band: '#6e4040' },
    { type: 'basket', id: 'wool', label: 'Basket of wool', at: [1.9, -3.2], fill: 'wool', spindle: true },
    { type: 'lowtable', id: 'table', label: 'Low table', labelReach: .45, from: [.4, -.4], to: [1.9, .6], things: false },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [-.9, -1.0], height: 1.2, lit: false },
    { type: 'box', id: 'chest', label: 'Chest', from: [4.5, -3.55, 0], to: [5.3, -2.7, .7], color: '#8a6a48' },
    // the storage jars, today along the left wall of the main room
    { type: 'jar', id: 'jars', label: 'Storage jars', at: [-.95, 2.3], height: 1.2, handles: true },
    { type: 'jar', at: [-1.0, 3.1], height: .8, color: '#b88258' },
  ],
  // morning: the sun as on Day 10, coming in short through the window and the open door
  sun: { dir: [.8, .9], color: [1.08, 1.02, .9], strength: .66, glow: .7, beam: '#f4ecd8' },
  ambient: [.74, .72, .73],
  elizabeth: { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' },
};
// ---- end of the house ----

const TABLET = [1.22, .1];            // the writing tablet, in the middle of the low table (in reach from every side)
const WRITE = [1.22, -.98];           // where Zechariah kneels to write, behind the table
// the corners round the low table, in order (back left, back right, front right, front left): he goes round by
// them to the spot behind it, so he never stops against the table
const ROUND = [[-.2, -.9], [2.5, -.9], [2.5, 1.15], [-.2, 1.15]];
const ELIZABETH = [4.0, .2];          // kneeling on her mat, the child beside her
const CHILD = [3.7, 1.2];             // the child, swaddled, lying beside her, nearer on screen
const START = [3.0, 2.9];              // Zechariah, at the front of the room, clear of the table and its arrow
// the neighbours and relatives (unlabelled): standing round the room, turned to the table
const PEOPLE = [[1.0, -2.6], [4.7, -.9], [-.7, 1.7]];
const MURMUR = [0, 2, 1];          // which of them murmur, in turn: spread so no two bubbles touch
const ZECHARIAH = { robe: '#ebe5d6', belt: '#4d5f9a', mantle: '#f1ece0', skin: '#c49270', feet: '#c49270' };
const CLOTH = '#ece4d2', BANDS = '#cfc2a6';

window.TABLEAU = {
  title: '“His name is John”',
  alt: 'Elizabeth’s house by day, the outer door open on the morning: whitewashed walls, a loom by a lattice window, a low table with a small wooden writing tablet. An older woman kneels on a mat with a newborn child wrapped in swaddling cloths; neighbours and relatives stand round the room. An older man in white goes to the table, kneels and writes on the tablet, and the words HIS NAME IS JOHN appear on it; then he rises and lifts his arms.',
  view: { originY: 4 },
  page: { bg: '#15141a', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: '#bba88a', rooms: ELIZABETH_HOUSE.rooms, patches: ELIZABETH_HOUSE.ground },
  // soft steps on the plastered floor and air from the morning outside; the neighbours murmur (sound.js)
  sound: { floor: 'plaster', ambience: 'breeze' },

  light: {
    ambient: ELIZABETH_HOUSE.ambient,
    sun: { ...ELIZABETH_HOUSE.sun, sky: '#cfdce8' },
    lights: [],
  },

  // Zechariah, in white as on Days 1–3, at the front of the room
  player: { style: 'robe', at: START, facing: -110, colors: ZECHARIAH },
  props: [
    ...ELIZABETH_HOUSE.props,
    // the writing tablet: a small wooden board on the table
    { type: 'box', id: 'tablet', label: 'Writing tablet', labelReach: 1.3, solid: false,
      from: [TABLET[0] - .24, TABLET[1] - .13, .45], to: [TABLET[0] + .24, TABLET[1] + .13, .5], color: '#a8875c' },
    // Elizabeth, dressed as on Day 4, kneeling on a mat with the child beside her
    { type: 'mat', from: [3.0, -.5], to: [4.8, 1.8], color: '#c0a46e', stripe: '#8e6a44' },
    { type: 'person', id: 'elizabeth', label: 'Elizabeth', labelReach: 1.6, at: ELIZABETH, facing: 200, pose: 'kneel', colors: ELIZABETH_HOUSE.elizabeth },
    // the child, swaddled: a small bundle of cloth bound with bands, and a small head (as Day 13)
    { type: 'mat', id: 'child', label: 'The child', labelReach: 1.6, rolled: true, from: [CHILD[0] - .3, CHILD[1] - .13], to: [CHILD[0] + .3, CHILD[1] + .13], color: CLOTH, stripe: BANDS },
    { type: 'box', from: [CHILD[0] - .47, CHILD[1] - .09, .03], to: [CHILD[0] - .3, CHILD[1] + .09, .22], color: '#c79a78' },
    // neighbours and relatives, unlabelled
    ...PEOPLE.map(([x, y], n) => ({
      type: 'person', at: [x, y], facing: Math.atan2(TABLET[1] - y, TABLET[0] - x) * 180 / Math.PI + (n % 2 ? 10 : -10),
      colors: [
        { robe: '#5c5446', belt: '#3e362c', mantle: '#8a7458', skin: '#b98a66', feet: '#4e3e30' },
        { robe: '#7d6a5a', belt: '#4a3c30', mantle: '#c9bfa8', skin: '#c49270', feet: '#5a4636' },
        { robe: '#5a6070', belt: '#3c3a36', mantle: '#b4a88e', skin: '#b5835e', feet: '#4e3e30' },
      ][n],
    })),
  ],

  hooks: [
    // the one beat: the writing tablet on the low table; walk up to it, or click or tap it
    { prop: 'tablet', guide: true, prompt: 'write', reach: .95, use: t => come(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'go to the writing tablet, or tap it' : 'go to the writing tablet on the table',

  start(t) {
    overlay.hide();
    t.say(VERSES.eighth, 6);
  },

  update(t) {
    const s = t.state, p = t.player;
    // he steps to the spot behind the table (a key still held when he arrived only delays it) and turns to the room
    if (s.came && !s.settled) {
      while (s.path.length && Math.hypot(p.x - s.path[0][0], p.y - s.path[0][1]) < .25) s.path.shift();
      if (Math.hypot(p.x - WRITE[0], p.y - WRITE[1]) < .06 || t.time - s.came > 9) {
        s.settled = t.time;
        t.hold(2);
        t.face(ELIZABETH[0], ELIZABETH[1]);
        t.say(VERSES.no, 1);
        t.say(VERSES.kindred, 1);
        t.say(VERSES.signs, 1);
        t.say(VERSES.wrote, 1);
        t.say(VERSES.opened, 1);
        t.say(VERSES.awe, Infinity);
      } else if (s.path.length) t.walkTo(s.path[0][0], s.path[0][1]);
      else t.walkTo(WRITE[0], WRITE[1]);
    }
    if (!s.settled) return;
    // "they made signs to his father": the neighbours murmur in small bubbles while that line is read
    if (!s.signs && showing(VERSES.signs)) s.signs = t.time;
    if (s.signs && !s.signsEnd && !showing(VERSES.signs)) s.signsEnd = t.time;
    // "Zechariah asked for a tablet and wrote": he turns to the tablet, kneels and writes
    if (!s.writing && showing(VERSES.wrote)) {
      s.writing = t.time;
      t.face(TABLET[0], TABLET[1]);
      t.pose('work');
      t.sound('rustle');
      t.hold(1);
    }
    // the words on the tablet, letter by letter, once the page that says them is on screen (Caleb, 30 Nov 2026)
    if (s.writing && !s.named && showing(VERSES.wrote) && onPage('His name is John')) s.named = t.time;
    if (s.named && !s.namedEnd && !showing(VERSES.wrote)) s.namedEnd = t.time;
    // "Immediately Zechariah’s mouth was opened": he rises and lifts his arms, praising God
    if (!s.opened && showing(VERSES.opened)) {
      s.opened = t.time;
      t.face(ELIZABETH[0], ELIZABETH[1]);
      t.pose('beckon');
    }
    if (s.signs || s.named) {
      overlay.show(t, s);
      t.quiet(!!document.querySelector('#tablet-words[data-shown="1"], .murmur[data-shown="1"]')); // no name tag under them
    }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };
// the page of the story box on screen holds this text (a long line pages)
const onPage = text => { const n = document.querySelector('#story p'); return !!n && n.textContent.includes(text); };

function come(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  // behind the table already: straight to the spot; else from the nearest corner round to a back corner
  const p = t.player, path = [];
  if (p.y > -.6) {
    let i = 0;
    ROUND.forEach((c, n) => { if (Math.hypot(p.x - c[0], p.y - c[1]) < Math.hypot(p.x - ROUND[i][0], p.y - ROUND[i][1])) i = n; });
    path.push(ROUND[i]);
    if (i === 2) path.push(ROUND[1]);
    if (i === 3) path.push(ROUND[0]);
  }
  t.state.path = path;
}

// Over the figures, in this scene only, placed each frame: small pixel speech bubbles with a "~" over a few of the
// neighbours, one after another (Day 3's murmurs), and the words on the tablet: dark pixel letters on a wooden board,
// drawn larger than the tablet on the table, just over it, so they can be read. Shown then gone, without the fades,
// under reduced motion; the letters then come all at once.
const overlay = (() => {
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BUBBLE = [
    ['.ooooooooo.', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', '.oooFooooo.', '..oFo......', '...o.......'],
    ['..XX...XX..', '.X..X.X..X.', '.....X.....'], ['...XX...X..', '..X..X.X.X.', '.X....X....'],
  ];
  // letters three to five pixels wide and five high
  const GLYPHS = {
    H: ['X.X', 'X.X', 'XXX', 'X.X', 'X.X'], I: ['XXX', '.X.', '.X.', '.X.', 'XXX'], S: ['.XX', 'X..', '.X.', '..X', 'XX.'],
    N: ['X..X', 'XX.X', 'X.XX', 'X..X', 'X..X'], A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'], M: ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'],
    E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'], J: ['..X', '..X', '..X', 'X.X', '.X.'], O: ['.X.', 'X.X', 'X.X', 'X.X', '.X.'],
  };
  const LINES = ['HIS NAME', 'IS JOHN'];
  const pixelSvg = (rows, colors, dx = 0, dy = 0) => {
    let out = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (colors[c]) out += `<rect x="${x + dx}" y="${y + dy}" width="1" height="1" fill="${colors[c]}"/>`; }));
    return out;
  };
  // the letters laid out: each line centred on the board, a pixel between letters, three between words
  const lineWidth = line => [...line].reduce((w, ch) => w + (ch === ' ' ? 3 : GLYPHS[ch][0].length + 1), -1);
  const BW = Math.max(...LINES.map(lineWidth)) + 6, BH = LINES.length * 6 + 5;
  const letters = []; // in writing order
  LINES.forEach((line, n) => {
    let x = Math.floor((BW - lineWidth(line)) / 2);
    for (const ch of line) {
      if (ch === ' ') { x += 3; continue; }
      letters.push(pixelSvg(GLYPHS[ch], { X: '#2a1d14' }, x, 3 + n * 6));
      x += GLYPHS[ch][0].length + 1;
    }
  });
  const board = () => {
    const rows = [];
    for (let y = 0; y < BH; y++) {
      let r = '';
      for (let x = 0; x < BW; x++) {
        const edge = x === 0 || y === 0 || x === BW - 1 || y === BH - 1, corner = (x === 0 || x === BW - 1) && (y === 0 || y === BH - 1);
        r += corner ? '.' : edge ? 'o' : y === 1 ? 'L' : y === BH - 2 ? 'D' : 'W';
      }
      rows.push(r);
    }
    return pixelSvg(rows, { o: '#4a3424', W: '#b8946a', L: '#cfae80', D: '#9a7650' });
  };
  let words = null;
  const bubbles = [];
  const frame = n => pixelSvg(BUBBLE[1 + n], { X: '#1c1b19' });
  const fixed = (node, extra = {}) => Object.assign(node.style, { position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', opacity: '0', lineHeight: '0', ...extra });
  function makeBubble() {
    const node = document.createElement('div');
    node.className = 'murmur';
    node.setAttribute('aria-hidden', 'true');
    fixed(node);
    node.innerHTML = `<svg viewBox="0 0 11 9" shape-rendering="crispEdges">${pixelSvg(BUBBLE[0], { o: '#1c1b19', F: '#eee8da' })}<g transform="translate(0 2)">${frame(0)}</g></svg>`;
    document.body.append(node);
    return node;
  }
  function makeWords() {
    words = document.createElement('div');
    words.id = 'tablet-words';
    words.setAttribute('aria-hidden', 'true'); // the story box already says the words
    fixed(words, { filter: 'drop-shadow(0 1px 0 rgba(20, 14, 10, .45))' });
    words.innerHTML = `<svg viewBox="0 0 ${BW} ${BH}" shape-rendering="crispEdges">${board()}<g class="ink"></g></svg>`;
    document.body.append(words);
  }
  // fade in over .3 s, hold, fade out over a second
  const fade = (age, hold) => age < 0 ? 0 : STILL ? (age < hold + .5 ? 1 : 0) : age < .3 ? age / .3 : age < hold ? 1 : Math.max(0, 1 - (age - hold));
  const place = (node, px, py, w, h, scale, box) => {
    node.style.width = node.firstChild.style.width = w * scale + 'px';
    node.firstChild.style.height = h * scale + 'px';
    node.style.transform = `translate(${box.left + px * scale}px, ${box.top + py * scale}px)`;
  };
  return {
    hide() {
      if (words) { words.style.opacity = '0'; words.dataset.shown = ''; words.querySelector('.ink').innerHTML = ''; words.dataset.n = '0'; }
      for (const b of bubbles) { b.style.opacity = '0'; b.dataset.shown = ''; }
    },
    show(t, s) {
      const box = canvas.getBoundingClientRect(), scale = box.width / W;
      // the murmurs: each starts a little after the last, stays about two seconds, then fades; all gone by the
      // time the line has been read
      if (s.signs) {
        while (bubbles.length < MURMUR.length) bubbles.push(makeBubble());
        const age = t.time - s.signs, hold = s.signsEnd ? s.signsEnd - s.signs : Infinity;
        MURMUR.forEach((who, n) => {
          const node = bubbles[n], b = Math.min(fade(age - .4 - n * .5, 2.2), fade(age, Math.max(3, hold)));
          node.style.opacity = String(b);
          if (b > 0 && node.dataset.shown !== '1') t.sound('murmur'); // each bubble with a few low voices
          node.dataset.shown = b > 0 ? '1' : '';
          if (!b) return;
          const [x, y] = PEOPLE[who], bob = STILL ? 0 : Math.floor((t.time + n * .3) * 2.5) % 2;
          const g = node.querySelector('g'), f = STILL ? 0 : Math.floor((t.time + n * .2) * 3) % 2;
          if (g.dataset.f !== String(f)) { g.innerHTML = frame(f); g.dataset.f = String(f); }
          const p = project(x, y, 2.4);
          place(node, Math.round(p.sx) - 3, Math.round(p.sy) - 9 - bob, 11, 9, scale, box);
        });
      }
      // the words on the tablet: the board comes, then the letters one by one as he writes; they stay while the
      // line is read (4.5 s at least), then fade
      if (s.named) {
        if (!words) makeWords();
        const age = t.time - s.named, a = fade(age, Math.max(4.5, s.namedEnd ? s.namedEnd - s.named : Infinity));
        words.style.opacity = String(a);
        words.dataset.shown = a > 0 ? '1' : '';
        const n = STILL ? letters.length : Math.min(letters.length, Math.floor(Math.max(0, age - .35) / .16) + 1);
        if (words.dataset.n !== String(n)) { words.querySelector('.ink').innerHTML = letters.slice(0, n).join(''); words.dataset.n = String(n); }
        if (a) {
          const p = project(TABLET[0], TABLET[1], .5), rise = STILL ? 0 : Math.round(Math.min(1, age / .8) * 4);
          place(words, Math.round(p.sx - BW / 2), Math.round(p.sy) - BH - 3 - rise, BW, BH, scale, box);
        }
      }
    },
  };
})();
