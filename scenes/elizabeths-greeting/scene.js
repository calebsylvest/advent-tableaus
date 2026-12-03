// Day 10 · Elizabeth's greeting · Luke 1:41–45 (King James Version).
// Elizabeth's house in the hill country of Day 4, the same two rooms, in the morning: the outer door stands open with
// the day in it, because Mary has just come in, and she stands inside it. You are Elizabeth, at her loom. Go to meet
// Mary: Elizabeth stops a step before her and faces her, and the story gives her words. When the page with "filled
// with the Holy Ghost" is on screen, a warm-white light comes up on her; when she speaks out with a loud voice, she
// raises her arms, and lowers them with her question. On her blessing the light eases to a glow. There is no angel
// here, so no angel's sound. Nothing is shown beyond what the text describes. The house is copied from
// scenes/elizabeth-hides (ELIZABETH_HOUSE), with the door open and the lamps out.
const VERSES = {
  filled: 'And it came to pass, that, when Elizabeth heard the salutation of Mary, the babe leaped in her womb; and Elizabeth was filled with the Holy Ghost:', // Luke 1:41
  loud: 'And she spake out with a loud voice, and said, Blessed art thou among women, and blessed is the fruit of thy womb.', // Luke 1:42
  whence: 'And whence is this to me, that the mother of my Lord should come to me?', // Luke 1:43
  lo: 'For, lo, as soon as the voice of thy salutation sounded in mine ears, the babe leaped in my womb for joy.', // Luke 1:44
  believed: 'And blessed is she that believed: for there shall be a performance of those things which were told her from the Lord.', // Luke 1:45
};

// ---- Elizabeth's house (x -5.5..5.5, y -3.8..3.8; the inner room is the back-left corner, x < -1.5, y < .4) ----
// copied from scenes/elizabeth-hides; today the outer door stands open (no `shut`) and the lamps are out
const PLASTER = '#e8dcc4', WOOD = '#6a4c36';
const NICHE = [-2.95, -3.72]; // the lamp in the niche of the inner room's back wall
const ELIZABETH_HOUSE = {
  rooms: [[-5.5, -3.8, 5.5, 3.8]],
  ground: [
    // the inner room's floor is beaten earth, smoothed with lime; the main room is laid with stone
    { kind: 'flat', from: [-5.5, -3.8], to: [-1.5, .4], color: '#b49670' },
  ],
  props: [
    // the outer walls, on the two back edges: a window and the door, open, in the main room; a high window in the inner room
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [-5.5, -3.8], to: [5.5, -3.8], height: 3, openings: [
      { kind: 'niche', at: -3.2, width: .5, sill: 1.1, height: .55 },
      { kind: 'window', id: 'daylight', at: .7, width: 1, sill: 1.25, height: 1 },
      { kind: 'door', id: 'doorlight', at: 3.1, width: 1.2, beam: true },
    ] },
    { type: 'wall', style: 'plaster', color: PLASTER, wood: WOOD, from: [-5.5, -3.8], to: [-5.5, 3.8], height: 3, openings: [
      { kind: 'window', id: 'quiet', at: -3.3, width: .7, sill: 1.55, height: .6, lattice: false },
    ] },
    // the low partition round the inner room, with its doorway
    { type: 'wall', style: 'plaster', color: PLASTER, from: [-1.5, -3.8], to: [-1.5, .4], height: 1.1, thick: .2, outside: 1, openings: [
      { kind: 'door', at: -2.4, width: 1.3, fill: false },
    ] },
    { type: 'wall', style: 'plaster', color: PLASTER, from: [-5.5, .4], to: [-1.4, .4], height: .75, thick: .2, outside: 1 },

    // the main room
    { type: 'loom', id: 'loom', label: 'Loom', at: [-.5, -3.66], along: 'x', width: 1.5, height: 2.3, cloth: '#c8b48c', band: '#6e4040' },
    { type: 'basket', id: 'wool', label: 'Basket of wool', at: [1.9, -3.2], fill: 'wool', spindle: true },
    { type: 'lowtable', id: 'table', label: 'Low table', from: [.4, -.4], to: [1.9, .6] },
    { type: 'mat', from: [-.1, .9], to: [2.4, 1.7], color: '#a88a5c', stripe: '#7a5440' },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: [2.9, .2], height: 1.2, lit: false },
    { type: 'box', id: 'chest', label: 'Chest', from: [4.5, -3.55, 0], to: [5.3, -2.7, .7], color: '#8a6a48' },
    // the storage corner, at the front of the house beside the inner room
    { type: 'jar', id: 'jars', label: 'Storage jars', at: [-4.7, 1.3], height: 1.2, handles: true },
    { type: 'jar', at: [-3.9, 1.1], height: 1.05, color: '#a87048', handles: true },
    { type: 'jar', at: [-4.6, 2.2], height: .7, color: '#b88258' },
    { type: 'basket', id: 'grain', label: 'Basket of grain', at: [-3.1, 1.5], r: .36, fill: 'grain' },

    // the inner room
    { type: 'bed', id: 'bed', label: 'Bed', from: [-5.3, -3.55], to: [-3.6, -2.6], head: '-x', blanket: '#7a4a44' },
    { type: 'mat', id: 'mat', from: [-4.3, -1.8], to: [-2.7, -.4], color: '#c0a46e', stripe: '#8e6a44' },
    { type: 'lamp', id: 'niche', label: 'Lamp in the niche', at: NICHE, height: 1.12, post: false, solid: false, labelReach: 1.6, lit: false },
  ],
  // morning: the sun higher than Day 4's and whiter, so it comes in shorter through the window and the open door
  sun: { dir: [.8, .9], color: [1.08, 1.02, .9], strength: .66, glow: .7, beam: '#f4ecd8' },
  ambient: [.72, .7, .72],
  elizabeth: { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' },
};
// ---- end of the house ----

const MARY = [2.85, -3.05];           // Mary, just come in, beside the open door (left of it on screen, so it shows)
const MEET = [2.3, -1.85];            // a step before her on the room side, to her left on screen and nearer: the arrow's tip
const GLOW = [MEET[0], MEET[1], 1.3]; // the light on Elizabeth; it follows her

window.TABLEAU = {
  title: 'Elizabeth’s greeting',
  alt: 'Elizabeth’s house of two rooms in the morning: whitewashed walls, a loom by a lattice window, a low table, storage jars, and the outer door standing open with daylight in it. A young woman in a blue head cloth stands just inside the door; an older woman in a dark red-brown robe comes from the loom to meet her, a warm light comes upon her, and she lifts her arms as she speaks.',
  view: { originY: 4 },
  page: { bg: '#15141a', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: '#bba88a', rooms: ELIZABETH_HOUSE.rooms, patches: ELIZABETH_HOUSE.ground },
  // soft steps on the plastered floor and air from the morning outside; the light fills her (sound.js)
  sound: { floor: 'plaster', ambience: 'breeze' },

  light: {
    ambient: ELIZABETH_HOUSE.ambient,
    sun: { ...ELIZABETH_HOUSE.sun, sky: '#cfdce8' },
    lights: [
      // the light that comes upon Elizabeth when she is filled with the Holy Ghost: off until that page
      { id: 'filled', at: GLOW, color: [1.12, 1.02, .82], radius: 2.4, strength: 1.15, on: 0 },
    ],
  },

  // Elizabeth, dressed as on Day 4, at her loom
  player: { style: 'robe', at: [-.2, -2.3], facing: -105, colors: ELIZABETH_HOUSE.elizabeth },
  props: [
    ...ELIZABETH_HOUSE.props,
    // Mary, dressed as on Days 5–9, just come in at the open door
    { type: 'person', id: 'mary', label: 'Mary', labelReach: 1.7, at: MARY, facing: 115, pose: 'stand',
      colors: { robe: '#d8cfc0', belt: '#4f6a9a', mantle: '#4f6a9a', skin: '#c49270', feet: '#7a5a42' } },
  ],

  hooks: [
    // the one beat: the spot a step before Mary; walk in, or click or tap it (a figure can't be tapped, so the spot is
    // the way in by touch). The zone is small, so it fires where the
    // arrow points, and Elizabeth then steps onto the spot itself.
    { zone: [MEET[0], MEET[1], .6], guide: true, enter: t => meet(t), done: t => !!t.state.met },
  ],

  hint: (t, touch) => t.state.met ? '' : touch ? 'go to meet Mary at the door, or tap the floor before her' : 'go to meet Mary at the door',

  update(t) {
    const s = t.state, p = t.player;
    // she steps onto the spot before Mary (a key still held when she arrived only delays it), faces her and holds
    if (s.met && !s.settled) {
      if (Math.hypot(p.x - MEET[0], p.y - MEET[1]) < .06 || t.time - s.met > 3) {
        s.settled = t.time;
        t.hold(2);
        t.face(MARY[0], MARY[1]);
      } else t.walkTo(MEET[0], MEET[1]);
    }
    // the light stays on her
    GLOW[0] = p.x; GLOW[1] = p.y;
    if (!s.settled) return;
    // "filled with the Holy Ghost": the light comes upon her with the page that says it, not before (Caleb, 30 Nov 2026)
    if (!s.filled && showing(VERSES.filled) && onPage('Holy Ghost')) { s.filled = t.time; t.light('filled', 1, 2); t.sound('warm'); }
    // "she spake out with a loud voice": she raises her arms; with her question she lowers them
    if (!s.raised && showing(VERSES.loud)) { s.raised = t.time; t.pose('beckon'); }
    if (s.raised && !s.lowered && (showing(VERSES.whence) || showing(VERSES.lo) || showing(VERSES.believed))) {
      s.lowered = t.time;
      if (p.pose === 'beckon') t.pose(null);
    }
    // her blessing: the light on her eases to a glow
    if (!s.glow && showing(VERSES.believed)) { s.glow = t.time; t.light('filled', .6, 4); }
  },
};

const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };
// the page of the story box on screen holds this text (a long line pages)
const onPage = text => { const n = document.querySelector('#story p'); return !!n && n.textContent.includes(text); };

function meet(t) {
  if (t.state.met) return;
  t.state.met = t.time;
  t.walkTo(MEET[0], MEET[1]);
  t.say(VERSES.filled, 1);
  t.say(VERSES.loud, 1);
  t.say(VERSES.whence, 1);
  t.say(VERSES.lo, 1);
  t.say(VERSES.believed, Infinity);
}
