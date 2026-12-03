// Day 2 · Zechariah’s question · Luke 1:14–20 (King James Version).
// The same holy place as Day 1, a moment later: the incense burns on the golden altar and the angel stands as light
// at its right side. You are Zechariah, standing at the altar. Walk to the spot before the light: the angel tells of the son
// to come, Zechariah asks how he shall know it, and Gabriel answers that he shall be dumb until it comes to pass.
// A small "…" over Zechariah marks his silence. The room is copied from Day 1 (scenes/zechariah-temple) so each
// day stands on its own. Nothing is shown beyond what the text describes.
const VERSES = {
  joy: 'And thou shalt have joy and gladness; and many shall rejoice at his birth.', // Luke 1:14
  great: 'For he shall be great in the sight of the Lord, … and he shall be filled with the Holy Ghost, even from his mother’s womb.', // Luke 1:15, abridged
  turn: 'And many of the children of Israel shall he turn to the Lord their God.', // Luke 1:16
  elias: 'And he shall go before him in the spirit and power of Elias, … to make ready a people prepared for the Lord.', // Luke 1:17, abridged
  question: 'And Zechariah said unto the angel, Whereby shall I know this? for I am an old man, and my wife well stricken in years.', // Luke 1:18
  gabriel: 'And the angel answering said unto him, I am Gabriel, that stand in the presence of God; and am sent to speak unto thee, and to show thee these glad tidings.', // Luke 1:19
  dumb: 'And, behold, thou shalt be dumb, and not able to speak, until the day that these things shall be performed, because thou believest not my words, which shall be fulfilled in their season.', // Luke 1:20
};
// the room, as on Day 1: stairs and veil centred on the back wall, the altar on the same axis in front
const STAIRS = { x0: -2.6, x1: 2.6, front: -4.85, top: 1.4 }, VEIL = 2.05;
const ALTAR = [0, -3.2], LAMPSTAND = [-5.6, .3], ANGEL = [3, -3.5];
// the spot before the angel where Zechariah stops: the guide arrow's tip is on it, and its zone is small
const MEET = [2.05, -2.7];
const GOLD = '#c29a42';

window.TABLEAU = {
  title: 'Zechariah’s question',
  alt: 'The holy place of the temple at night, overlaid with gold: incense burns red on the golden altar, a tall soft light stands at its right side, and a priest in white stands before it.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#15131b', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: '#b39250', half: 7.4 },
  // footsteps on the gold floor, the lamps faint; the incense burns on the altar from the start (sound.js)
  sound: { floor: 'gold', ambience: 'lamp' },

  light: {
    ambient: [.42, .37, .44],
    lights: [
      { id: 'lampstand', at: [LAMPSTAND[0], LAMPSTAND[1], 1.9], color: [1.05, .8, .5], radius: 7, strength: 1.15, flicker: .06 },
      // the incense is already burning
      { id: 'coals', at: [ALTAR[0], ALTAR[1], 1.6], color: [1, .34, .16], radius: 5.4, strength: 1.3, flicker: .14 },
      // the angel stands at the right side of the altar (Luke 1:11), named Gabriel in 1:19
      { id: 'angel', at: [ANGEL[0], ANGEL[1], 1.1], color: [1.1, 1, .74], radius: 8.5, strength: 1.1, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Gabriel', labelReach: 1.6 },
    ],
  },

  // Zechariah stands at the altar, a little in front of it and to the right
  player: {
    style: 'robe', at: [.9, -1.7], facing: -90,
    colors: { robe: '#ebe5d6', belt: '#4d5f9a', mantle: '#f1ece0', skin: '#c49270', feet: '#c49270' },
  },

  props: [
    { type: 'wall', style: 'gold', color: GOLD, from: [-7.4, -7.4], to: [-7.4, 7.2], height: 3.4 },
    { type: 'wall', style: 'gold', color: GOLD, from: [-7.4, -7.4], to: [-VEIL, -7.4], height: 3.4 },
    { type: 'wall', style: 'gold', color: GOLD, from: [VEIL, -7.4], to: [7.2, -7.4], height: 3.4 },
    { type: 'stairs', id: 'stairs', from: [STAIRS.x0, -7.28], to: [STAIRS.x1, STAIRS.front], steps: 4, height: STAIRS.top, color: GOLD },
    { type: 'curtain', id: 'veil', label: 'The veil', from: [-VEIL, -7.3], to: [VEIL, -7.3], base: STAIRS.top, height: 3.4,
      colors: ['#6a359e', '#6a359e', '#3a58a0', '#6a359e', '#6a359e', '#9a3038'] },
    { type: 'box', from: [-VEIL - .3, -7.4, 0], to: [-VEIL, -7.05, 3.4], color: '#c49a48' },
    { type: 'box', from: [VEIL, -7.4, 0], to: [VEIL + .3, -7.05, 3.4], color: '#c49a48' },
    { type: 'altar', id: 'altar', label: 'Altar of incense', at: ALTAR },
    { type: 'lampstand', id: 'lampstand', label: 'Lampstand (menorah)', at: LAMPSTAND, along: 'y', gold: '#e6bc58', height: 1.9, flame: .075 },
    { type: 'table', id: 'table', label: 'Table of showbread', at: [4.6, .6], along: 'x' },
  ],

  hooks: [
    // the one beat: walk to the spot before the angel (or click or tap it, and Zechariah walks over). The zone is
    // small, so it fires where the arrow points, and Zechariah then steps onto the spot itself (as Day 3).
    { zone: [MEET[0], MEET[1], .6], guide: true, enter: t => speak(t), done: t => !!t.state.met },
    { prop: 'veil', prompt: 'look', reach: 3.1, walkIn: false, arrow: false, use: t => t.say('The veil of the temple, blue and purple and scarlet.', 4) },
  ],

  hint: (t, touch) => t.state.met ? '' : touch ? 'go and stand before the light, or tap the floor before it' : 'go and stand before the light at the altar’s right side',

  start(t) {
    t.prop('altar').burning = true;
    t.loop('fire');
    silence.hide();
  },

  update(t) {
    const s = t.state, p = t.player;
    // he steps onto the spot (a key still held when he arrived only delays it), stops and turns to the angel
    if (s.met && !s.settled) {
      if (Math.hypot(p.x - MEET[0], p.y - MEET[1]) < .06 || t.time - s.met > 3) {
        s.settled = true;
        t.hold(1.2);
        t.face(ANGEL[0], ANGEL[1]);
      } else t.walkTo(MEET[0], MEET[1]);
    }
    // when the last line begins, Zechariah is struck silent: a small "…" over him that fades
    if (s.met && !s.silent && silence.lineShowing(VERSES.dumb)) {
      s.silent = t.time;
      t.hold(2.5);
    }
    if (s.silent) {
      silence.show(t, t.time - s.silent);
      t.quiet(document.getElementById('silence').dataset.shown === '1'); // no name tag while the "…" shows
    }
  },
};

function speak(t) {
  if (t.state.met) return;
  t.state.met = t.time;
  t.sound('angel'); // the angel speaks: the hum that blooms into light (Caleb's choice for the angel)
  t.walkTo(MEET[0], MEET[1]);
  for (const k of ['joy', 'great', 'turn', 'elias', 'question', 'gabriel']) t.say(VERSES[k], 1);
  t.say(VERSES.dumb, Infinity);
}

// The "…" over Zechariah: a small tag like the object labels, placed over his head each frame, in this scene only.
const silence = (() => {
  let node = null;
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function make() {
    node = document.createElement('div');
    node.id = 'silence';
    node.setAttribute('aria-hidden', 'true');
    node.textContent = '…';
    Object.assign(node.style, {
      position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', font: '13px/15px ui-monospace, Menlo, monospace',
      padding: '1px 7px 3px', color: '#1c1b19', background: '#eee8da', border: '1px solid #1c1b19', boxShadow: 'inset 0 -2px 0 #b9b1a8', opacity: '0',
    });
    document.body.append(node);
  }
  return {
    lineShowing: text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; },
    hide() { if (node) { node.style.opacity = '0'; node.dataset.shown = ''; } },
    // fade in over .3 s, hold, fade out by 4.5 s (shown then gone, without the fades, under reduced motion)
    show(t, age) {
      if (!node) make();
      const a = STILL ? (age < 4 ? 1 : 0) : age < .3 ? age / .3 : age < 3.5 ? 1 : Math.max(0, 1 - (age - 3.5));
      node.style.opacity = String(a);
      node.dataset.shown = a > 0 ? '1' : '';
      if (!a) return;
      const p = project(t.player.x, t.player.y, 2.1), b = canvas.getBoundingClientRect();
      const x = b.left + p.sx * b.width / W, y = b.top + p.sy * b.height / H;
      // to the left of his head, clear of the label over the angel at his right
      node.style.transform = `translate(${Math.round(x - node.offsetWidth - 6)}px, ${Math.round(y - node.offsetHeight / 2)}px)`;
    },
  };
})();
