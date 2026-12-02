// Day 7 · Mary’s question · Luke 1:34–37 (King James Version).
// Mary's house in Nazareth, as on Days 5 and 6, now towards evening: only the room, the window gone pale, the lamp
// burning in its niche. The angel, seen only as light, stands in the room. You are Mary. Go and take up the lamp:
// she lifts it and turns to him, and asks how this shall be; a small "?" over her marks her question. He answers
// that the power of the Highest shall overshadow her, and a light far greater than her lamp fills the room. Nothing
// is shown beyond what the text describes. The house is copied from Day 5 (scenes/gabriel-nazareth) so each day
// stands on its own.
const VERSES = {
  how: 'Then said Mary unto the angel, How shall this be, seeing I know not a man?', // Luke 1:34
  overshadow: 'And the angel answered and said unto her, The Holy Ghost shall come upon thee, and the power of the Highest shall overshadow thee: therefore also that holy thing which shall be born of thee shall be called the Son of God.', // Luke 1:35
  elizabeth: 'And, behold, thy cousin Elizabeth, she hath also conceived a son in her old age: and this is the sixth month with her, who was called barren.', // Luke 1:36
  nothing: 'For with God nothing shall be impossible.', // Luke 1:37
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

const ANGEL = [-.9, -2.5];      // standing in the room, by the back wall
const LAMP = [-4.92, -.95, 1.3]; // the lamp's light: in the niche, then in her hand
const REACH = [-4.2, -.95];      // where she stands to take it from the niche

window.TABLEAU = {
  title: 'Mary’s question',
  alt: 'The room of a village house in Nazareth towards evening, the small window pale, a lamp burning in a niche in the wall. A tall soft light stands in the room. A young woman in a blue head cloth takes up the lamp and turns to the light, and a soft light far greater than the lamp fills the whole room.',
  view: { originY: 0 },
  page: { bg: '#14141c', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'soil', color: '#8a6e50', rooms: [MARY_HOUSE.room], patches: MARY_HOUSE.ground },
  // steps on the earth floor, the lamp faint; the lamp taken up, and the light that overshadows her (sound.js)
  sound: { floor: 'earth', ambience: 'lamp' },
  light: {
    // towards evening: a cool dim room, the window's light faint and long
    ambient: [.44, .44, .58],
    sun: { dir: [1.5, 1.3], color: [.62, .58, .78], strength: .3, glow: .45, beam: '#d6cce8' },
    lights: [
      { id: 'lamp', at: LAMP, color: [1.2, .84, .5], radius: 3.4, strength: 1.05, flicker: .08 },
      { id: 'angel', at: [ANGEL[0], ANGEL[1], 1.1], color: [1.1, 1, .78], radius: 5, strength: .9, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Gabriel', labelReach: 1.6 },
      // "the power of the Highest shall overshadow thee" (Luke 1:35): a light over the whole room, far greater than her
      // lamp; off at first
      { id: 'overshadow', at: [-2.2, -1, 3.4], color: [1, .94, .76], radius: 10, strength: 1.5, on: 0 },
    ],
  },

  // Mary stands where she knelt, before the mat
  player: { style: 'robe', at: [-2.6, .9], facing: -60, colors: MARY_HOUSE.mary },
  props: MARY_HOUSE.walls.map(w => w.openings && w.openings[0].kind === 'window' ? { ...w, sky: '#b4a8c8' } : w).concat(MARY_HOUSE.inside),

  hooks: [
    // the one beat: go to the lamp in the niche (or click or tap it), and she takes it up
    { prop: 'lamp', guide: true, prompt: 'take up the lamp', reach: 1, use: t => lift(t), done: t => !!t.state.going },
  ],

  hint: (t, touch) => t.state.going ? '' : touch ? 'take up the lamp, or tap it' : 'go and take up the lamp',

  start(t) {
    t.prop('lamp').taken = false;
    LAMP[0] = -4.92; LAMP[1] = -.95; LAMP[2] = 1.3;
    question.hide();
  },

  update(t) {
    const s = t.state, p = t.player;
    // she steps up to the niche (a key still held only delays it), and takes the lamp in her hand
    if (s.going && !s.lifted) {
      if (Math.hypot(p.x - REACH[0], p.y - REACH[1]) < .06 || t.time - s.going > 3) {
        s.lifted = t.time;
        t.face(-5, REACH[1]);
        t.hold(.8);
        t.prop('lamp').taken = true;
        t.carry('lamp');
        t.sound('lift');
      } else t.walkTo(REACH[0], REACH[1]);
    }
    // the lamp's light goes where she holds it
    if (s.lifted) { const h = t.hand; LAMP[0] = h[0]; LAMP[1] = h[1]; LAMP[2] = h[2] + .3; }
    // she turns to him with the lamp and asks: a "?" over her while her question is read
    if (s.lifted && !s.asked && t.time - s.lifted > .7) {
      s.asked = t.time;
      t.face(ANGEL[0], ANGEL[1]);
      t.hold(1.5);
      t.say(VERSES.how, 1);
      t.say(VERSES.overshadow, 1);
      t.say(VERSES.elizabeth, 1);
      t.say(VERSES.nothing, Infinity);
    }
    if (s.asked && !s.q && showing(VERSES.how)) s.q = t.time;
    if (s.q && !s.qEnd && !showing(VERSES.how)) s.qEnd = t.time;
    if (s.q) {
      question.show(t, t.time - s.q, s.qEnd ? s.qEnd - s.q : Infinity);
      t.quiet(document.getElementById('question').dataset.shown === '1'); // no name tag over the "?"
    }
    // when the angel answers, a light far greater than her lamp fills the room
    if (s.asked && !s.overshadowed && showing(VERSES.overshadow)) {
      s.overshadowed = t.time;
      t.light('overshadow', 1, 6);
      t.sound('angel');
      t.light('angel', 1.2, 4);
    }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function lift(t) {
  if (t.state.going) return;
  t.state.going = t.time;
  t.walkTo(REACH[0], REACH[1]);
}

// A small "?" over Mary while her question is read, a tag like the object labels (as Day 3's "..."), in this scene only
const question = (() => {
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let node = null;
  function make() {
    node = document.createElement('div');
    node.id = 'question';
    node.setAttribute('aria-hidden', 'true');
    node.textContent = '?';
    Object.assign(node.style, {
      position: 'fixed', left: '0', top: '0', zIndex: 2, pointerEvents: 'none', font: '13px/15px ui-monospace, Menlo, monospace',
      padding: '1px 7px 3px', color: '#1c1b19', background: '#eee8da', border: '1px solid #1c1b19', boxShadow: 'inset 0 -2px 0 #b9b1a8', opacity: '0',
    });
    document.body.append(node);
  }
  const fade = (age, hold) => age < 0 ? 0 : STILL ? (age < hold + .5 ? 1 : 0) : age < .3 ? age / .3 : age < hold ? 1 : Math.max(0, 1 - (age - hold));
  return {
    hide() { if (node) { node.style.opacity = '0'; node.dataset.shown = ''; } },
    show(t, age, hold) {
      if (!node) make();
      const a = fade(age, Math.max(3, hold));
      node.style.opacity = String(a);
      node.dataset.shown = a > 0 ? '1' : '';
      if (!a) return;
      const box = canvas.getBoundingClientRect(), scale = box.width / W, p = project(t.player.x, t.player.y, 2.4);
      node.style.transform = `translate(${Math.round(box.left + p.sx * scale - node.offsetWidth / 2)}px, ${Math.round(box.top + p.sy * scale - node.offsetHeight)}px)`;
    },
  };
})();
