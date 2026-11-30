// Day 4 · Elizabeth hides herself · Luke 1:24–25 (King James Version).
// Elizabeth's house in the hill country, in the evening: plain plastered walls, a closed wooden door, a bench, an
// oil lamp, and a mat in the quiet corner. You are Elizabeth. Walk to the quiet corner by the lamp: she kneels
// there, the lamp warms, and the story gives her words. The room is written to be copied by later days at her
// house (Days 9–15), so each day stands on its own. Nothing is shown beyond what the text describes.
const VERSES = {
  hid: 'And after those days his wife Elisabeth conceived, and hid herself five months, saying,', // Luke 1:24
  dealt: 'Thus hath the Lord dealt with me in the days wherein he looked on me, to take away my reproach among men.', // Luke 1:25
};
// Elizabeth's house: walls along the two back edges, the door on the back wall, the quiet corner at the back left
const PLASTER = '#dcc8a0', CORNER = [-4.9, -4.7], LAMP = [-2.7, -6.3];

window.TABLEAU = {
  title: 'Elizabeth hides herself',
  alt: 'A plain room in a house at evening: plastered walls, a closed wooden door, a bench and an oil lamp; an older woman in a robe and head cloth walks to a mat in the quiet corner and kneels.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#15141a', ink: '#ece4d2', muted: '#9a93a0' },

  ground: {
    base: 'flat', color: '#ab8f6a', half: 7.4,
    // a woven mat in the quiet corner
    patches: [{ kind: 'soil', from: [-6.6, -6.6], to: [-3.6, -3.4], color: '#b89a62' }],
  },

  light: {
    ambient: [.58, .52, .6],
    lights: [
      { id: 'lamp', at: [LAMP[0], LAMP[1], 1.6], color: [1.2, .86, .52], radius: 8.5, strength: 1.15, flicker: .07 },
      // the last of the evening, a soft cool fill over the room
      { id: 'evening', at: [1, 1, 2.5], color: [.6, .55, .62], radius: 10, strength: .7 },
    ],
  },

  // Elizabeth, older, in a dark red-brown robe and a pale head cloth, just inside the door
  player: {
    style: 'robe', at: [3.6, -5], facing: 135,
    colors: { robe: '#7a4f4a', belt: '#5b4a3a', mantle: '#ddd3c0', skin: '#c08d68', feet: '#5a4636' },
  },

  props: [
    { type: 'wall', style: 'stone', color: PLASTER, from: [-7.4, -7.4], to: [-7.4, 7.2], height: 3 },
    { type: 'wall', style: 'stone', color: PLASTER, from: [-7.4, -7.4], to: [7.2, -7.4], height: 3 },
    // a plain wooden door, shut
    { type: 'box', id: 'door', label: 'The door', from: [2.9, -7.6, 0], to: [4.5, -7.2, 2.3], color: '#6b4f38' },
    { type: 'box', from: [2.75, -7.6, 2.3], to: [4.65, -7.15, 2.5], color: '#5a4230', shadow: false },
    { type: 'lamp', id: 'lamp', label: 'Oil lamp', at: LAMP, height: 1.3 },
    { type: 'box', id: 'bench', label: 'Bench', from: [-7.1, .6, 0], to: [-6.3, 3.4, .45], color: '#8a6a48' },
    { type: 'box', from: [5.6, -6.9, 0], to: [6.7, -5.9, .8], color: '#a88a5a' }, // a chest by the wall
  ],

  hooks: [
    // the one beat: walk to the quiet corner (or click or tap the mat). The zone is small, so it fires where the
    // arrow points, and Elisabeth then steps onto the spot itself before she kneels.
    { zone: [CORNER[0], CORNER[1], .7], guide: true, enter: t => withdraw(t), done: t => !!t.state.hid },
  ],

  hint: (t, touch) => t.state.hid ? '' : touch ? 'walk to the quiet corner by the lamp, or tap it' : 'walk to the quiet corner by the lamp',

  update(t) {
    const s = t.state, p = t.player;
    // she steps onto the spot (a key still held when she arrived only delays it), turns to the corner and kneels
    if (s.hid && !s.settled) {
      if (Math.hypot(p.x - CORNER[0], p.y - CORNER[1]) < .06 || t.time - s.hid > 3) {
        s.settled = true;
        t.hold(2);
        t.face(CORNER[0] - 1, CORNER[1] - 1);
        t.pose('kneel');
      } else t.walkTo(CORNER[0], CORNER[1]);
    }
  },
};

function withdraw(t) {
  if (t.state.hid) return;
  t.state.hid = t.time;
  t.walkTo(CORNER[0], CORNER[1]);
  t.light('lamp', 1.3, 3);
  t.say(VERSES.hid, 1);
  t.say(VERSES.dealt, Infinity);
}
