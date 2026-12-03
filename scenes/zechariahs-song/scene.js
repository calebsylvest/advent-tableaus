// Day 15 · Zechariah’s song · Luke 1:67–80 (Berean Standard Bible).
// The courtyard before Elizabeth's house of Day 4, seen from outside at the end of the night: the house's
// whitewashed wall at the left with its door open on a lamp within, a ladder up to the roof, a clay oven gone cold,
// and a low wall along the far side, facing east over the hills. Elizabeth kneels at the door with the child beside
// her. You are Zechariah, with a lit lamp in your hand. Walk out to the east wall and set the lamp on it: he is
// filled with the Holy Spirit and prophesies. When the page with "the Dawn will visit us from on high" is on screen,
// dawn comes up in the east over the wall and outshines his lamp. The last line, the child growing, stays. Nothing
// is shown beyond what the text describes. The plaster and wood are Elizabeth's house's (scenes/elizabeth-hides).
const VERSES = {
  filled: 'Then his father Zechariah was filled with the Holy Spirit and prophesied:', // Luke 1:67
  blessed: '“Blessed be the Lord, the God of Israel, because He has visited and redeemed His people.', // Luke 1:68
  horn: 'He has raised up a horn of salvation for us in the house of His servant David, … to show mercy to our fathers and to remember His holy covenant, … that we may serve Him without fear, in holiness and righteousness before Him all the days of our lives.', // Luke 1:69, 1:72, 1:74–75, shortened
  prophet: 'And you, child, will be called a prophet of the Most High; for you will go on before the Lord to prepare the way for Him, to give to His people the knowledge of salvation through the forgiveness of their sins,', // Luke 1:76–77
  dawn: 'because of the tender mercy of our God, by which the Dawn will visit us from on high,', // Luke 1:78
  shine: 'to shine on those who live in darkness and in the shadow of death, to guide our feet into the path of peace.”', // Luke 1:79
  grew: 'And the child grew and became strong in spirit; and he lived in the wilderness until the time of his public appearance to Israel.', // Luke 1:80
};

// Elizabeth's house, from outside: the plaster and wood of scenes/elizabeth-hides
const PLASTER = '#e8dcc4', WOOD = '#6a4c36';
const HOUSE_X = -4.6;                // the house wall, on the back-left edge
const DOOR = [-.5, 1.2];             // its doorway: from y -.5, 1.2 wide
const EAST_Y = -3.6;                 // the courtyard's low east wall, on the back-right edge
const COURT = [[HOUSE_X, EAST_Y, 3.8, 3.6]];
const SET = [.7, -2.75];             // where he stands to set the lamp on the wall: the arrow's tip
const ON_WALL = [.7, -3.6, 1.06];    // where the lamp stands, on top of the wall
const LAMP = ON_WALL.slice();        // the carried lamp's light: in his hand, then on the wall
const SUN = [-5.4, -6.8, .6];        // the dawn, low in the east beyond the wall; it rises as it comes
const SUN_Z = [0, .6];               // how high it rises
const ELIZABETH = [-3.85, .35];      // kneeling at the open door, the child beside her
const CHILD = [-3.55, 1.35];
const START = [-3.2, -1.3];          // Zechariah, just out of the door
const ZECHARIAH = { robe: '#ebe5d6', belt: '#4d5f9a', mantle: '#f1ece0', skin: '#c49270', feet: '#c49270' };
const ELIZABETH_COLORS = { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' };
const CLOTH = '#ece4d2', BANDS = '#cfc2a6';

window.TABLEAU = {
  title: 'Zechariah’s song',
  alt: 'The courtyard before a whitewashed house in the hill country at the end of the night, a lamp burning within its open door, where an older woman kneels with a newborn child. An older man in white carries a lit lamp out across the courtyard and sets it on the low wall facing east; as he prophesies, dawn comes up over the hills beyond the wall and fills the courtyard with light.',
  view: { originY: 6 },
  page: { bg: '#121320', ink: '#ece4d2', muted: '#958f9e' },
  stars: 3,

  ground: { base: 'soil', color: '#8e7c62', rooms: COURT, patches: [
    // a worn way of flat stones from the door to the east wall
    { kind: 'stone', from: [-4.3, -.4], to: [-2.6, .8], color: '#a89a80' },
    { kind: 'stone', from: [-.2, -3.3], to: [1.6, -2.2], color: '#a89a80' },
  ] },
  // steps on the courtyard's earth, the wind over the hillside at night; the dawn comes (sound.js)
  sound: { floor: 'earth', ambience: 'wind' },

  light: {
    ambient: [.3, .32, .52],
    lights: [
      // the lamp within the house, through its open door
      { id: 'within', at: [HOUSE_X - .3, DOOR[0] + DOOR[1] / 2, 1.1], color: [1.2, .84, .5], radius: 3.2, strength: 1, flicker: .07 },
      // the lamp in Zechariah's hand, then on the wall
      { id: 'carried', at: LAMP, color: [1.2, .84, .5], radius: 3.4, strength: 1.05, flicker: .08 },
      // the dawn, low in the east beyond the wall: on the sky over the hills, and over the courtyard
      { id: 'dawn', at: SUN, color: [1.15, .78, .58], radius: 3.6, strength: 1.35, on: 0, sky: true },
      { id: 'dawn', at: [-1.5, -5, 2.2], color: [1.05, .8, .62], radius: 13, strength: 1.7, on: 0 },
    ],
  },

  // Zechariah, in white as on Days 1–3 and 14, just out of the door with a lit lamp in his hand
  player: { style: 'robe', at: START, facing: -60, colors: ZECHARIAH },
  props: [
    // the house wall, its door open on the lamp within
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [HOUSE_X, EAST_Y], to: [HOUSE_X, 3.6], height: 2.9, outside: -1, openings: [
      { kind: 'door', at: DOOR[0], width: DOOR[1], height: 2.1, fill: false },
      { kind: 'window', at: -2.7, width: .8, sill: 1.3, height: .8, sky: '#5a4030', beam: false },
    ] },
    { type: 'box', id: 'doorway', label: 'House of Zechariah', labelReach: 1.4,
      from: [HOUSE_X - .4, DOOR[0], 0], to: [HOUSE_X - .1, DOOR[0] + DOOR[1], 2.1], color: '#3a2a1e' },
    { type: 'box', from: [HOUSE_X - .16, DOOR[0] - .12, 0], to: [HOUSE_X + .14, DOOR[0], 2.1], color: WOOD },
    { type: 'box', from: [HOUSE_X - .16, DOOR[0] + DOOR[1], 0], to: [HOUSE_X + .14, DOOR[0] + DOOR[1] + .12, 2.1], color: WOOD },
    ...[-3.1, -2.1, -1.2, 1.3, 2.2, 3.1].map(y => ({ type: 'box', from: [HOUSE_X - .1, y - .09, 2.62], to: [HOUSE_X + .3, y + .09, 2.78], color: WOOD, solid: false })),
    // the ladder up to the flat roof (Day 11's)
    { type: 'ladder', id: 'ladder', label: 'Ladder to the roof', at: [HOUSE_X, 2.5], along: 'y', out: 1, height: 2.9 },
    // the low east wall, of fieldstone, the hills beyond it
    { type: 'wall', style: 'rubble', color: '#a49478', from: [HOUSE_X, EAST_Y], to: [3.8, EAST_Y], height: 1, thick: .3 },
    // the lamp he sets on it (drawn only once it is there)
    { type: 'lamp', id: 'walllamp', label: 'Oil lamp', labelReach: .5, at: ON_WALL.slice(0, 2), height: ON_WALL[2] - .03, post: false, solid: false, movable: true, taken: true },
    // the courtyard: a clay oven, cold, a water jar, an olive tree
    { type: 'oven', id: 'oven', label: 'Clay oven', at: [2.4, 1.4], r: .55 },
    { type: 'jar', id: 'water', label: 'Water jar', at: [-3.9, -2.6], height: .9, color: '#b88a62', handles: true },
    { type: 'tree', id: 'olive', label: 'Olive tree', at: [-1.7, -2.9], scale: .55, seed: 4, labelReach: 1.4 },
    // Elizabeth, kneeling at the door, the child beside her
    { type: 'mat', from: [-4.35, -.2], to: [-3.1, 1.85], color: '#c0a46e', stripe: '#8e6a44' },
    { type: 'person', id: 'elizabeth', label: 'Elizabeth', labelReach: 1.6, at: ELIZABETH, facing: -20, pose: 'kneel', colors: ELIZABETH_COLORS },
    { type: 'mat', id: 'child', label: 'The child', labelReach: 1.5, rolled: true, from: [CHILD[0] - .3, CHILD[1] - .13], to: [CHILD[0] + .3, CHILD[1] + .13], color: CLOTH, stripe: BANDS },
    { type: 'box', from: [CHILD[0] - .47, CHILD[1] - .09, .03], to: [CHILD[0] - .3, CHILD[1] + .09, .22], color: '#c79a78' },
  ],

  hooks: [
    // the one beat: the spot before the east wall, where he sets the lamp down; walk in, or click or tap it
    { zone: [SET[0], SET[1], .6], guide: true, enter: t => setDown(t), done: t => !!t.state.going },
  ],

  hint: (t, touch) => t.state.going ? '' : touch ? 'set your lamp on the east wall, or tap the ground before it' : 'set your lamp on the east wall',

  start(t) {
    SUN[2] = SUN_Z[0];
    t.prop('walllamp').taken = true;
    t.carry('lamp');
    LAMP[0] = ON_WALL[0]; LAMP[1] = ON_WALL[1]; LAMP[2] = ON_WALL[2];
  },

  update(t) {
    const s = t.state, p = t.player;
    // the lamp's light goes where he holds it, until it is on the wall
    if (!s.set && t.hand) { const h = t.hand; LAMP[0] = h[0]; LAMP[1] = h[1]; LAMP[2] = h[2] + .3; }
    // he steps onto the spot before the wall (a key still held only delays it), and faces east
    if (s.going && !s.there) {
      if (Math.hypot(p.x - SET[0], p.y - SET[1]) < .06 || t.time - s.going > 3) {
        s.there = t.time;
        t.face(ON_WALL[0], ON_WALL[1]);
        t.hold(2.4);
      } else t.walkTo(SET[0], SET[1]);
    }
    // a moment, then the lamp is on the wall, and the song begins
    if (s.there && !s.set && t.time - s.there > .8) {
      s.set = t.time;
      s.from = LAMP.slice();
      t.carry(null);
      t.prop('walllamp').taken = false;
      t.say(VERSES.filled, 1);
      t.say(VERSES.blessed, 1);
      t.say(VERSES.horn, 1);
      t.say(VERSES.prophet, 1);
      t.say(VERSES.dawn, 1);
      t.say(VERSES.shine, 1);
      t.say(VERSES.grew, Infinity);
    }
    if (s.set) {
      const k = Math.min(1, (t.time - s.set) / .5);
      for (let i = 0; i < 3; i++) LAMP[i] = s.from[i] + (ON_WALL[i] - s.from[i]) * k;
    }
    // the dawn rises as it comes
    if (s.dawn) SUN[2] = SUN_Z[0] + (SUN_Z[1] - SUN_Z[0]) * (REDUCED ? 1 : Math.min(1, (t.time - s.dawn) / 9));
    // "And you, child": he turns to the child at the door; then back to the east
    if (s.set && !s.child && showing(VERSES.prophet)) { s.child = t.time; t.face(CHILD[0], CHILD[1]); }
    // "the Dawn will visit us from on high": with that page, dawn comes up in the east and outshines the lamp
    if (s.set && !s.dawn && showing(VERSES.dawn) && onPage('Dawn')) {
      s.dawn = t.time;
      t.face(SUN[0] + 3, SUN[1]);
      t.light('dawn', 1, REDUCED ? .01 : 7);
      t.light('carried', .45, REDUCED ? .01 : 7);
      t.light('within', .5, REDUCED ? .01 : 7);
      t.sound('warm');
    }
  },
};

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };
// the page of the story box on screen holds this text (a long line pages)
const onPage = text => { const n = document.querySelector('#story p'); return !!n && n.textContent.includes(text); };

function setDown(t) {
  if (t.state.going) return;
  t.state.going = t.time;
  t.walkTo(SET[0], SET[1]);
}
