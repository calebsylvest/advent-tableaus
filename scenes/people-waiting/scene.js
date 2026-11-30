// Day 3 · The people waiting outside · Luke 1:21–23 (King James Version).
// The court before the temple by day: open to the sky on the left, with the wall and the doorway of the holy place
// behind its steps on the right, lamps on posts, daylight coming down, and the people standing in the court,
// waiting. You are Zechariah, come out of the doorway. Walk down to the spot before the people: the light gathers on
// him, he cannot speak to them, he raises his arms to beckon, and remains speechless; a small "..." over him marks
// it, the dots coming one by one, and the people murmur among themselves. Nothing is shown beyond what the text
// describes.
const VERSES = {
  waited: 'And the people waited for Zacharias, and marvelled that he tarried so long in the temple.', // Luke 1:21
  speechless: 'And when he came out, he could not speak unto them: and they perceived that he had seen a vision in the temple: for he beckoned unto them, and remained speechless.', // Luke 1:22
  departed: 'And it came to pass, that, as soon as the days of his ministration were accomplished, he departed to his own house.', // Luke 1:23
};
const GOLD = '#c29a42', STONE = '#b8ab92', DOOR = 1.3; // the doorway spans -DOOR..DOOR on the back wall
// the people stand to the left of centre, toward the open side of the court
const PEOPLE = [[-2.8, 2.9], [-1.2, 4.2], [.6, 3.5], [1.6, 2.4], [-4.1, 1.2], [-.4, 5.4], [1.3, 5], [-2.7, 5.2]];
const CROWD = [-1, 3.7]; // the middle of the people, where Zechariah turns to
const MEET = [-.6, -.4]; // the spot before them where Zechariah stops: the guide arrow points at it
const SPOT = [MEET[0], MEET[1], .5]; // the pool of light on Zechariah; it follows him once he has stopped there
const MURMUR = [7, 6, 4, 1]; // which people murmur, in the order they start: spread out so no two bubbles touch, and clear of Zechariah

window.TABLEAU = {
  title: 'The people waiting outside',
  alt: 'The stone court before the temple by day, light coming down from above: people in robes stand waiting, facing the doorway at the top of a few steps, where a priest in white has come out.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#16151d', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: STONE, half: 7.4 },
  // footsteps on the stone court, air moving in it by day; the people murmur (sound.js)
  sound: { floor: 'stone', ambience: 'breeze' },

  light: {
    // daytime: near-white light, a touch warm, with soft shafts of daylight slanting down from above
    ambient: [.92, .89, .82],
    rays: { count: 5, slant: .55, strength: .55 },
    lights: [
      { id: 'lampL', at: [-4.6, -4.4, 1.9], color: [.5, .36, .2], radius: 2.2, strength: .6, flicker: .07 },
      { id: 'lampR', at: [4.6, -4.4, 1.9], color: [.5, .36, .2], radius: 2.2, strength: .6, flicker: .07 },
      // the light that gathers on Zechariah once he reaches the people
      { id: 'spot', at: SPOT, color: [.78, .68, .44], radius: 2.1, strength: 1, on: 0 },
    ],
  },

  // Zechariah has come out of the doorway, at the foot of the steps
  player: {
    style: 'robe', at: [0, -4.5], facing: 90,
    colors: { robe: '#ebe5d6', belt: '#4d5f9a', mantle: '#f1ece0', skin: '#c49270', feet: '#c49270' },
  },

  props: [
    // the wall of the holy place, on either side of the doorway; the court is open on the left
    { type: 'wall', style: 'stone', color: STONE, from: [-7.4, -7.4], to: [-DOOR - .3, -7.4], height: 3.4 },
    { type: 'wall', style: 'stone', color: STONE, from: [DOOR + .3, -7.4], to: [7.2, -7.4], height: 3.4 },
    // the doorway of the holy place: dark within, gold posts and lintel, three steps up to it
    { type: 'box', id: 'doorway', label: 'The temple', from: [-DOOR, -7.55, 0], to: [DOOR, -7.3, 3.4], color: '#3a2a22' },
    { type: 'box', from: [-DOOR - .3, -7.55, 0], to: [-DOOR, -7.1, 3.4], color: GOLD },
    { type: 'box', from: [DOOR, -7.55, 0], to: [DOOR + .3, -7.1, 3.4], color: GOLD },
    { type: 'box', from: [-DOOR - .3, -7.55, 3.05], to: [DOOR + .3, -7.1, 3.4], color: GOLD, shadow: false },
    { type: 'stairs', from: [-2.2, -7.28], to: [2.2, -5.4], steps: 3, height: .7, color: '#c9bea6' },
    { type: 'lamp', at: [-4.6, -4.4], height: 1.3 },
    { type: 'lamp', at: [4.6, -4.4], height: 1.3 },
    // the people, waiting and facing the doorway
    ...PEOPLE.map(([x, y], n) => ({
      type: 'person', at: [x, y], facing: Math.atan2(-6.4 - y, -x) * 180 / Math.PI + (n % 3 - 1) * 8,
      pose: n === 4 ? 'pray' : 'stand', scale: n === 5 ? .95 : 1,
      colors: [{ robe: '#7d6a52', mantle: '#b5a07a' }, { robe: '#5d6a82', mantle: '#a89a80' }, { robe: '#8a5a44', mantle: '#c2ad84' }, { robe: '#6b5a4a', mantle: '#d2c4a4' }][n % 4],
    })),
  ],

  hooks: [
    // the one beat: walk down to the spot before the people (or click or tap it). The zone is small, so it fires
    // where the arrow points, and Zechariah then steps onto the spot itself.
    { zone: [MEET[0], MEET[1], .7], guide: true, enter: t => meet(t), done: t => !!t.state.met },
  ],

  hint: (t, touch) => t.state.met ? '' : touch ? 'walk down to the people, or tap the ground before them' : 'walk down to the people',

  start(t) {
    overlay.hide();
    t.say(VERSES.waited, 6);
  },

  update(t) {
    const s = t.state, p = t.player;
    if (s.met && !s.settled) {
      // he steps onto the spot (a key still held when he arrived only delays it), stops, turns to the people, and
      // raises his arms to them: "he beckoned unto them" (Luke 1:22)
      if (Math.hypot(p.x - MEET[0], p.y - MEET[1]) < .06 || t.time - s.met > 3) {
        s.settled = true;
        t.hold(2);
        t.face(CROWD[0], CROWD[1]);
        t.pose('beckon');
      } else t.walkTo(MEET[0], MEET[1]);
    }
    // the pool of light stays on him
    if (s.met) { SPOT[0] = p.x; SPOT[1] = p.y; }
    // he remains speechless: a small "..." over him, and the people murmur, while that line shows. When the line
    // has been read, the "..." goes and he lowers his arms (walking on lowers them too).
    if (s.met && !s.silent && overlay.lineShowing(VERSES.speechless)) s.silent = t.time;
    if (s.silent && !s.spoke && !overlay.lineShowing(VERSES.speechless)) {
      s.spoke = t.time;
      if (p.pose === 'beckon') t.pose(null);
    }
    if (s.silent) {
      overlay.show(t, t.time - s.silent, s.spoke ? s.spoke - s.silent : Infinity);
      t.quiet(!!document.querySelector('#silence[data-shown="1"], .murmur[data-shown="1"]')); // no name tag over the bubbles
    }
  },
};

function meet(t) {
  if (t.state.met) return;
  t.state.met = t.time;
  t.walkTo(MEET[0], MEET[1]);
  t.light('spot', 1, .9);
  t.sound('warm'); // the light gathers on him
  t.say(VERSES.speechless, 1);
  t.say(VERSES.departed, Infinity);
}

// Over the figures, in this scene only, placed each frame: the "…" over Zechariah, a tag like the object labels,
// and small pixel speech bubbles with a "~" over a few of the people, one after another, then gone.
const overlay = (() => {
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let silence = null;
  const bubbles = [];
  // a bubble 11 by 9 art pixels: ink outline, cream fill, a "~" squiggle in two frames, and a tail down to the speaker
  const BUBBLE = [
    ['.ooooooooo.', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', 'oFFFFFFFFFo', '.oooFooooo.', '..oFo......', '...o.......'],
    ['..XX...XX..', '.X..X.X..X.', '.....X.....'], ['...XX...X..', '..X..X.X.X.', '.X....X....'],
  ];
  function pixelSvg(rows, colors) {
    let out = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (colors[c]) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[c]}"/>`; }));
    return out;
  }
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
  function makeSilence() {
    silence = document.createElement('div');
    silence.id = 'silence';
    silence.setAttribute('aria-hidden', 'true');
    silence.textContent = '...';
    // the tag is as wide as "..." from the start, so it stays put while the dots come one by one
    Object.assign(silence.style, {
      position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', font: '13px/15px ui-monospace, Menlo, monospace',
      padding: '1px 7px 3px', color: '#1c1b19', background: '#eee8da', border: '1px solid #1c1b19', boxShadow: 'inset 0 -2px 0 #b9b1a8', opacity: '0',
      width: 'calc(3ch + 16px)', textAlign: 'left', whiteSpace: 'pre',
    });
    document.body.append(silence);
  }
  // fade in over .3 s, hold, fade out over a second (shown then gone, without the fades, under reduced motion)
  const fade = (age, hold) => age < 0 ? 0 : STILL ? (age < hold + .5 ? 1 : 0) : age < .3 ? age / .3 : age < hold ? 1 : Math.max(0, 1 - (age - hold));
  return {
    lineShowing: text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; },
    hide() {
      if (silence) { silence.style.opacity = '0'; silence.dataset.shown = ''; }
      for (const b of bubbles) { b.style.opacity = '0'; b.dataset.shown = ''; }
    },
    show(t, age, hold) {
      if (!silence) makeSilence();
      while (bubbles.length < MURMUR.length) bubbles.push(makeBubble());
      const box = canvas.getBoundingClientRect(), scale = box.width / W;
      // the "..." over Zechariah: shown from the start of the line until it has been read (4 s at least), the dots
      // coming one by one, ".", "..", "...", over and over; all three, still, under reduced motion
      const a = fade(age, Math.max(4, hold));
      silence.style.opacity = String(a);
      silence.dataset.shown = a > 0 ? '1' : '';
      const dots = '.'.repeat(STILL ? 3 : 1 + Math.floor(age / .45) % 3).padEnd(3);
      if (silence.textContent !== dots) silence.textContent = dots;
      if (a) {
        const p = project(t.player.x, t.player.y, 2.3);
        const x = box.left + p.sx * scale, y = box.top + p.sy * scale;
        silence.style.transform = `translate(${Math.round(x - silence.offsetWidth / 2)}px, ${Math.round(y - silence.offsetHeight)}px)`;
      }
      // the murmurs: each starts a little after the last, stays about two seconds, then fades
      MURMUR.forEach((who, n) => {
        const node = bubbles[n], b = fade(age - .6 - n * .45, 2.2);
        node.style.opacity = String(b);
        if (b > 0 && node.dataset.shown !== '1') t.sound('murmur'); // each bubble with a few low voices
        node.dataset.shown = b > 0 ? '1' : '';
        if (!b) return;
        const [x, y] = PEOPLE[who], bob = STILL ? 0 : Math.floor((t.time + n * .3) * 2.5) % 2;
        const g = node.querySelector('g');
        const f = STILL ? 0 : Math.floor((t.time + n * .2) * 3) % 2;
        if (g.dataset.f !== String(f)) { g.innerHTML = frame(f); g.dataset.f = String(f); }
        // snap to the art-pixel grid so the bubble's pixels sit on the scene's pixels
        // just over the head: the one who prays is kneeling, so lower
        const p = project(x, y, (who === 4 ? 1.6 : 2.1) + .3), px = Math.round(p.sx) - 3, py = Math.round(p.sy) - 9 - bob;
        node.style.width = node.firstChild.style.width = 11 * scale + 'px';
        node.firstChild.style.height = 9 * scale + 'px';
        node.style.transform = `translate(${box.left + px * scale}px, ${box.top + py * scale}px)`;
      });
    },
  };
})();
