// Day 22 · No room in the inn · Luke 2:7 (Berean Standard Bible).
// A house in Bethlehem at night, of two levels shown as two rooms. Up a step through a doorway is the guest room (the
// inn): plastered, lamplit, and full, guests on every mat (unlabelled). Below it is the lower room where the animals
// are kept, the stable of Day 25: board walls, straw, an ox and a donkey, a sheep, the manger, and a lamp on its
// post, not yet lit; Mary is there in the dark. You are Joseph: go to the guest room's door. The guests there murmur:
// there is no room. He turns away to the lower room and lights its lamp; its light comes up, and the verse is said.
// When the page with "laid Him in a manger" is on screen, the light at the manger warms. Nothing is shown beyond what
// the text describes. The lower room matches Day 25 (scenes/the-manger): its walls, straw, lamp, manger and animals.
const VERSES = {
  born: 'And she gave birth to her firstborn, a Son. She wrapped Him in swaddling cloths and laid Him in a manger,', // Luke 2:7
  room: 'because there was no room for them in the inn.', // Luke 2:7
};

const PLASTER = '#d8ccb2', BOARDS = '#7a5e44', TIMBER = '#5a4230';
const JOSEPH = { robe: '#7a6046', belt: '#4a3a2a', mantle: '#bca47c', skin: '#b98a66', feet: '#5a4636', staff: '#6b5137' };
const MARY = { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' };
// the guest room (up a step, at the back left) and the lower room (the stable, at the front right)
const GUEST = [-6.2, -4.2, -1.2, 1.4], LOWER = [-1.2, -4.2, 4.8, 2.6];
const DOORWAY = [-2.5, -1.2];         // the guest room's doorway, in the partition along x -1.2: y from, y to
const AT_DOOR = [-.5, -1.85];         // where he stands at the guest room's door (the arrow's tip, the zone's centre)
const LAMP = [.1, -3.75];              // the lower room's lamp on its post
const LIGHT_IT = [-.5, -3.0];         // where he stands to light it
const MANGER = [1.75, -3.0];          // the manger, along x
const MARY_AT = [1.55, -1.85];        // Mary, kneeling in prayer by the manger
const START = [3.6, -1.6];            // Joseph, come in at the outer door
// the guests, every one turned in to the room; `kneel` sits them on their mats
const GUESTS = [
  { at: [-2.4, -.4], face: -160, pose: 'stand', colors: { robe: '#8c7a62', belt: '#5a4a38', mantle: '#d6c8a8', skin: '#b98a66', feet: '#6a5440' } },
  { at: [-3.3, -2.9], face: 30, pose: 'kneel', colors: { robe: '#6e5e74', belt: '#4a3e4e', mantle: '#cfc2a6', skin: '#c49270', feet: '#6a5440' } },
  { at: [-4.6, -1.6], face: 0, pose: 'kneel', colors: { robe: '#7c8466', belt: '#4e5440', mantle: '#e0d6bc', skin: '#a87c5c', feet: '#5a4636' } },
  { at: [-5.2, -3.3], face: 40, pose: 'kneel', colors: { robe: '#5e6a7e', belt: '#3e4656', mantle: '#d8ccb0', skin: '#c49270', feet: '#6a5440' } },
  { at: [-4.1, .4], face: -60, pose: 'kneel', colors: { robe: '#8a6a52', belt: '#4e3a2c', mantle: '#cdbf9e', skin: '#b98a66', feet: '#5a4636' } },
  { at: [-2.6, -3.5], face: 120, pose: 'stand', colors: { robe: '#6a5e50', belt: '#443a30', mantle: '#bfae8c', skin: '#a87c5c', feet: '#5a4636' } },
];
const MURMUR = [0, 5];                // the two guests nearest the door who answer him, in turn
const toward = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
// from the guest room's door to the lamp, one smooth curve
const WAY = curve([AT_DOOR, [-.25, -2.5], LIGHT_IT], 10);

window.TABLEAU = {
  title: 'No room in the inn',
  alt: 'A house in Bethlehem at night, of two rooms. Up a step, the guest room is plastered and lamplit and full of guests on their mats. Below it, in the lower room where the animals are kept, a man in a brown robe turns from the guest room’s door and lights a lamp on its post; its light comes up on straw, an ox and a donkey, and a young woman in a blue head cloth kneeling by the manger.',
  view: { originY: 2, shadowX: .7, shadowY: -.45 },
  page: { bg: '#131521', ink: '#ece4d2', muted: '#958f9e' },
  stars: 2,

  ground: { base: 'flat', color: '#8f7552', rooms: [GUEST, LOWER], patches: [
    // the guest room's floor, plastered
    { kind: 'flat', from: [GUEST[0], GUEST[1]], to: [GUEST[2], GUEST[3]], color: '#b4a68a' },
    // straw in the lower room (Day 25's)
    { kind: 'soil', from: [-.9, -4.2], to: [3.0, -1.2], color: '#c4a25a' },
    { kind: 'soil', from: [2.8, -.6], to: [4.8, 2.0], color: '#b8984f' },
  ] },
  // steps on the floor, the lamps at night; the guests' low voices; the lamp lit (sound.js)
  sound: { floor: 'stone', ambience: 'lamp' },

  light: {
    ambient: [.3, .3, .46],
    lights: [
      // the guest room's lamps, burning
      { id: 'guest1', at: [-4.0, -4.0, 1.4], color: [1.2, .86, .52], radius: 3.4, strength: 1.1, flicker: .07 },
      { id: 'guest2', at: [-5.6, .2, 1.4], color: [1.2, .86, .52], radius: 3, strength: 1, flicker: .07 },
      // the lower room's lamp, unlit until he lights it
      { id: 'lamp', at: [LAMP[0], LAMP[1], 1.6], color: [1.2, .86, .52], radius: 5, strength: 1, flicker: .07, on: 0 },
      // the light at the manger, warming with its page
      { id: 'manger', at: [MANGER[0], MANGER[1], 1.1], color: [1, .8, .5], radius: 3.6, strength: 1, on: 0 },
      // the night at the outer door
      { id: 'night', at: [3.4, -4.8, 1.5], color: [.4, .44, .62], radius: 2.4, strength: 1 },
    ],
  },

  // Joseph, just in at the outer door, with his staff
  player: { style: 'robe', at: START, facing: toward(START, AT_DOOR), staff: true, colors: JOSEPH },
  props: [
    // the guest room: plastered walls, a lamp in a niche, a small window on the night, mats
    { type: 'wall', style: 'plaster', color: PLASTER, wood: TIMBER, from: [GUEST[0], GUEST[1]], to: [GUEST[2], GUEST[1]], height: 2.8, openings: [
      { kind: 'niche', at: -4.25, width: .5, sill: 1.1, height: .55 },
    ] },
    { type: 'wall', style: 'plaster', color: PLASTER, wood: TIMBER, from: [GUEST[0], GUEST[1]], to: [GUEST[0], GUEST[3]], height: 2.8, openings: [
      { kind: 'window', at: -1.6, width: .6, sill: 1.4, height: .5, sky: '#232842', lattice: false },
    ] },
    { type: 'lamp', at: [-4.0, -4.12], height: 1.12, post: false, solid: false },
    { type: 'lamp', at: [-5.6, .2], height: .9 },
    { type: 'mat', from: [-5.9, -3.9], to: [-4.6, -2.8], color: '#a8905e', stripe: '#6e5a3c' },
    { type: 'mat', from: [-3.9, -3.5], to: [-2.8, -2.4], color: '#9a7e58', stripe: '#5e4a34' },
    { type: 'mat', from: [-5.2, -2.1], to: [-4.0, -1.1], color: '#a8905e', stripe: '#6e5a3c' },
    { type: 'mat', from: [-4.7, -.1], to: [-3.5, .9], color: '#9a7e58', stripe: '#5e4a34' },
    { type: 'jar', at: [-1.65, -3.85], height: .8, color: '#9c6a48' },
    // the partition, low, with the guest room's doorway up a step; the guest room's near wall, low
    { type: 'wall', style: 'plaster', color: PLASTER, from: [-1.2, -4.2], to: [-1.2, 1.4], height: 1.1, thick: .26, outside: 1, openings: [
      { kind: 'door', at: DOORWAY[0], width: DOORWAY[1] - DOORWAY[0], fill: false },
    ] },
    { type: 'box', from: [-1.75, DOORWAY[0], 0], to: [-1.33, DOORWAY[1], .22], color: '#a89a80' },
    { type: 'wall', style: 'plaster', color: PLASTER, from: [GUEST[0], GUEST[3]], to: [-1.2, GUEST[3]], height: .6, thick: .26, outside: 1 },
    ...GUESTS.map(g => ({ type: 'person', at: g.at, facing: g.face, pose: g.pose, colors: g.colors })),
    // the lower room (Day 25's stable): board walls, the outer door open on the night, the eaves' beam, hay
    { type: 'wall', from: [-1.2, LOWER[1]], to: [LOWER[2], LOWER[1]], height: 2.8, color: BOARDS, openings: [
      { kind: 'door', at: 2.9, width: 1.1, sky: '#1c2036' },
    ] },
    { type: 'box', from: [-1.3, -4.3, 2.7], to: [LOWER[2], -3.9, 2.95], color: '#6a5442', shadow: false },
    { type: 'wall', from: [-1.2, LOWER[3]], to: [LOWER[2], LOWER[3]], height: .6, color: BOARDS, thick: .22, outside: 1 },
    { type: 'wall', from: [LOWER[2], LOWER[1]], to: [LOWER[2], LOWER[3]], height: .6, color: BOARDS, thick: .22, outside: 1 },
    { type: 'box', from: [4.0, -1.0, 0], to: [4.6, .4, .7], color: '#c8a55a' },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: LAMP, height: 1.3, movable: true, lit: false, labelReach: 1.1 },
    { type: 'manger', id: 'manger', label: 'The manger', at: MANGER, along: 'x', labelReach: 1.1 },
    { type: 'person', id: 'mary', label: 'Mary', labelReach: 1.3, at: MARY_AT, facing: -95, pose: 'pray', colors: MARY },
    { type: 'animal', kind: 'ox', label: 'Ox', at: [3.6, .9], facing: -150, lying: true },
    { type: 'animal', kind: 'donkey', label: 'Donkey', at: [-.4, 1.4], facing: -40 },
    { type: 'sheep', at: [2.2, 1.7], facing: 200, lying: true },
  ],

  hooks: [
    // the one beat: the guest room's door; walk up to it (a small zone, the arrow's tip on its centre)
    { zone: [AT_DOOR[0], AT_DOOR[1], .55], guide: true, enter: t => ask(t), done: t => !!t.state.came },
  ],

  hint: (t, touch) => t.state.came ? '' : touch ? 'go to the guest room’s door, or tap the floor before it' : 'go to the guest room’s door',

  start(t) {
    murmurs.hide();
    t.prop('lamp').lit = false;
  },

  update(t) {
    const s = t.state, p = t.player;
    // he steps onto the spot at the door (a key still held only delays it) and looks in; the guests answer, in turn
    if (s.came && !s.asked) {
      if (Math.hypot(p.x - AT_DOOR[0], p.y - AT_DOOR[1]) < .06 || t.time - s.came > 6) {
        s.asked = t.time;
        t.face(-3, -1.85);
        t.hold(4.5);
      } else t.walkTo(AT_DOOR[0], AT_DOOR[1]);
    }
    if (s.asked) murmurs.show(t, s.asked);
    // there is no room: he turns away, down to the lamp in the lower room, along one smooth curve
    if (s.asked && !s.turned && t.time - s.asked > 4.6) { s.turned = t.time; s.leg = 1; }
    if (s.turned && !s.lit) {
      while (s.leg < WAY.length - 1 && Math.hypot(p.x - WAY[s.leg][0], p.y - WAY[s.leg][1]) < .35) s.leg++;
      if ((s.leg === WAY.length - 1 && Math.hypot(p.x - LIGHT_IT[0], p.y - LIGHT_IT[1]) < .06) || t.time - s.turned > 5) {
        // he lights the lamp: its flame, and its light comes up over the lower room
        s.lit = t.time;
        t.face(LAMP[0], LAMP[1]);
        t.hold(2);
        t.prop('lamp').lit = true;
        t.light('lamp', 1, 2.5);
        t.sound('warm');
        t.say(VERSES.born, 1);
        t.say(VERSES.room, Infinity);
      } else if (s.aim !== s.leg) { s.aim = s.leg; t.walkTo(WAY[s.leg][0], WAY[s.leg][1]); }
    }
    // the light at the manger warms with the page that names it ("laid Him in a manger"); he turns to it
    if (s.lit && !s.warm && showing(VERSES.born) && onPage('manger') && t.time - s.lit > 1) {
      s.warm = t.time;
      t.light('manger', 1, 3);
      t.face(MANGER[0], MANGER[1]);
    }
    // no name tags under the bubbles
    t.quiet(!!document.querySelector('.murmur[data-shown="1"]'));
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };
// the page of the story box on screen holds the word (a long line pages at phone width)
const onPage = word => { const n = document.querySelector('#story p'); return !!n && n.textContent.includes(word); };

function ask(t) {
  if (t.state.came) return;
  t.state.came = t.time;
  t.walkTo(AT_DOOR[0], AT_DOOR[1]);
}

// a smooth curve through the given points (a Catmull-Rom spline), as many short straight steps between each pair
function curve(pts, steps) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out = [pts[0]];
  for (let n = 1; n < P.length - 2; n++) for (let s = 1; s <= steps; s++) {
    const t = s / steps, t2 = t * t, t3 = t2 * t;
    out.push([0, 1].map(i => .5 * (2 * P[n][i] + (P[n + 1][i] - P[n - 1][i]) * t
      + (2 * P[n - 1][i] - 5 * P[n][i] + 4 * P[n + 1][i] - P[n + 2][i]) * t2 + (3 * P[n][i] - P[n - 1][i] - 3 * P[n + 1][i] + P[n + 2][i]) * t3)));
  }
  return out;
}

// Over the guests, in this scene only, placed each frame: small pixel speech bubbles with a "~" over two of them, one
// after the other (Day 19's murmurs), each with a few low voices. Shown then gone, without the fades, under reduced
// motion.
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
    show(t, from) {
      const box = canvas.getBoundingClientRect(), scale = box.width / W;
      while (bubbles.length < MURMUR.length) bubbles.push(makeBubble());
      MURMUR.forEach((who, n) => {
        const node = bubbles[n], b = fade(t.time - from - .4 - n * 1.2, 2);
        node.style.opacity = String(b);
        if (b > 0 && node.dataset.shown !== '1') t.sound('murmur'); // each bubble with a few low voices
        node.dataset.shown = b > 0 ? '1' : '';
        if (!b) return;
        const [x, y] = GUESTS[who].at, bob = STILL ? 0 : Math.floor((t.time + n * .3) * 2.5) % 2;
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
