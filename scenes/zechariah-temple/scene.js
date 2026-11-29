// Day 1 · Zechariah in the temple · Luke 1:8–13 (King James Version).
// The holy place: the veil, the golden altar of incense before it, the lampstand and the table of showbread.
// You are Zechariah, a priest in white linen. Burn the incense at the altar; a light stands at its right side,
// and the caption gives the angel's words. Nothing is shown beyond what the text describes.
const VERSES = {
  lot: 'According to the custom of the priest’s office, his lot was to burn incense when he went into the temple of the Lord. (Luke 1:9, KJV)',
  appeared: 'And there appeared unto him an angel of the Lord standing on the right side of the altar of incense. (Luke 1:11, KJV)',
  fear: 'Fear not, Zacharias: for thy prayer is heard; and thy wife Elisabeth shall bear thee a son, and thou shalt call his name John. (Luke 1:13, KJV)',
};
const ALTAR = [0, -4.8], LAMPSTAND = [-4.3, .3];

window.TABLEAU = {
  title: 'Zechariah in the temple',
  alt: 'The holy place of the temple at night: a priest in white walks to the golden altar of incense before a blue and purple veil.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#15131b', ink: '#ece4d2', muted: '#9a93a0' },

  ground: { base: 'stone', color: '#c4b8a0', half: 7.4 },

  light: {
    ambient: [.46, .42, .52],
    lights: [
      { id: 'lampstand', at: [LAMPSTAND[0], LAMPSTAND[1], 1.9], color: [1.05, .8, .5], radius: 7.5, strength: 1.3, flicker: .06 },
      // the altar is cold until Zechariah burns the incense (Luke 1:9); then a warm red light on floor, veil and walls
      { id: 'coals', at: [ALTAR[0], ALTAR[1], 1.6], color: [1, .34, .16], radius: 5.4, strength: 1.3, flicker: .14, on: 0 },
      // on the right side of the altar (Luke 1:11), clear of it and of Zechariah; the bright core is about
      // a man's height (core: 2.1 tiles) and its light reaches well across the floor and walls
      { id: 'angel', at: [2.7, -5.1, 1.1], color: [1.1, 1, .74], radius: 8.5, strength: 1.1, on: 0, show: { w: .9, h: 2.4, core: 2.1 } },
    ],
  },

  player: {
    style: 'robe', at: [2.6, 3.4], facing: -105,
    colors: { robe: '#ebe5d6', belt: '#4d5f9a', mantle: '#f1ece0', skin: '#c49270', feet: '#c49270' },
  },

  props: [
    { type: 'wall', style: 'stone', from: [-7.4, -7.4], to: [-7.4, 7.2], height: 3.4 },
    { type: 'wall', style: 'stone', from: [-7.4, -7.4], to: [-3.4, -7.4], height: 3.4 },
    { type: 'wall', style: 'stone', from: [3.4, -7.4], to: [7.2, -7.4], height: 3.4 },
    { type: 'curtain', id: 'veil', from: [-3.4, -7.3], to: [3.4, -7.3], height: 3.3 },
    { type: 'altar', id: 'altar', at: ALTAR },
    { type: 'lampstand', id: 'lampstand', at: LAMPSTAND, along: 'y' },
    { type: 'table', id: 'table', at: [5.2, -.4], along: 'x' }, // to the front, leaving the altar's right side for the angel
  ],

  hooks: [
    // the guide arrow is over the altar from the start; walking up to it burns the incense
    { prop: 'altar', guide: true, prompt: 'burn incense', reach: 1.2, use: t => burn(t), done: t => !!t.state.burned },
    { prop: 'veil', prompt: 'look', reach: 1.4, use: t => t.say('The veil of the temple, blue and purple and scarlet.', 4) },
  ],

  hint: t => t.state.burned ? '' : 'walk up to the golden altar',

  start(t) {
    t.prop('altar').burning = false;
  },

  update(t) {
    const s = t.state;
    if (!s.burned) return;
    if (!s.appeared && t.time - s.burned > 4.5) {
      s.appeared = t.time;
      t.light('angel', 1, 3);
      t.say(VERSES.appeared, 7.5);
    }
    if (s.appeared && !s.spoke && t.time - s.appeared > 7.5) {
      s.spoke = true;
      t.say(VERSES.fear, Infinity);
    }
  },
};

function burn(t) {
  if (t.state.burned) return;
  t.state.burned = t.time;
  t.prop('altar').burning = true;
  t.light('coals', 1, 1.2);
  t.hold(1.5);
  t.face(ALTAR[0], ALTAR[1]);
  t.say(VERSES.lot, 4.5);
}
