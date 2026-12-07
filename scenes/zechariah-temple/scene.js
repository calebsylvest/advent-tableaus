// Day 1 · Zechariah in the temple · Luke 1:8–13 (Berean Standard Bible).
// The holy place, overlaid with gold and carved with cherubim, palm trees and open flowers (1 Kings 6:29–30):
// steps rise in the back corner to the veil, the golden altar of incense stands before them, the lampstand is by
// the left wall and the table of showbread to the front. You are Zechariah, a priest in white linen. Burn the
// incense at the altar; a light stands at its right side, and the caption gives the angel's words. Nothing is
// shown beyond what the text describes.
const VERSES = {
  lot: 'One day while Zechariah’s division was on duty and he was serving as priest before God, he was chosen by lot, according to the custom of the priesthood, to enter the temple of the Lord and burn incense.', // Luke 1:8–9
  appeared: 'Just then an angel of the Lord appeared to Zechariah, standing at the right side of the altar of incense.', // Luke 1:11
  fear: '“Do not be afraid, Zechariah, because your prayer has been heard. Your wife Elizabeth will bear you a son, and you are to give him the name John.”', // Luke 1:13
};
// the stairs and the veil at their top are centred on the back wall; the altar stands on the same axis in front
const STAIRS = { x0: -2.6, x1: 2.6, front: -4.85, top: 1.4 }, VEIL = 2.05; // the veil spans -VEIL..VEIL
const ALTAR = [0, -3.2], LAMPSTAND = [-5.6, .3];
const GOLD = '#c29a42';

window.TABLEAU = {
  title: 'Zechariah in the temple',
  alt: 'The holy place of the temple at night, its walls and floor overlaid with gold and carved with cherubim and palm trees: a priest in white walks to the golden altar of incense, before steps that rise to a purple veil.',
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 },
  page: { bg: '#15131b', ink: '#ece4d2', muted: '#9a93a0' },

  // a floor of gold slabs (1 Kings 6:30)
  ground: { base: 'stone', color: '#b39250', half: 7.4 },

  // soft footsteps on the gold floor, and the lampstand's lamps barely heard across the room (sound.js; Caleb,
  // 30 Nov 2026: "yes, try it on Day 1")
  sound: { floor: 'gold', ambience: 'lamp' },

  light: {
    // dim, so the gold glows only where a light falls and the fire's red and the angel's white still read
    ambient: [.42, .37, .44],
    lights: [
      { id: 'lampstand', at: [LAMPSTAND[0], LAMPSTAND[1], 1.9], color: [1.05, .8, .5], radius: 7, strength: 1.15, flicker: .06 },
      // the altar is cold until Zechariah burns the incense (Luke 1:9); then a warm red light on the floor, steps and veil
      { id: 'coals', at: [ALTAR[0], ALTAR[1], 1.6], color: [1, .34, .16], radius: 5.4, strength: 1.3, flicker: .14, on: 0 },
      // on the right side of the altar (Luke 1:11), beside the foot of the stairs and clear of Zechariah; the bright
      // core is about a man's height (core: 2.1 tiles) and its light reaches well across the floor and walls
      // its label shows only once it has appeared
      { id: 'angel', at: [3, -3.5, 1.1], color: [1.1, 1, .74], radius: 8.5, strength: 1.1, on: 0, show: { w: .9, h: 2.4, core: 2.1 },
        label: 'Angel of the Lord', labelReach: 1.6 },
    ],
  },

  player: {
    style: 'robe', at: [2.6, 3.4], facing: -105,
    colors: { robe: '#ebe5d6', belt: '#4d5f9a', mantle: '#f1ece0', skin: '#c49270', feet: '#c49270' },
  },

  props: [
    { type: 'wall', style: 'gold', color: GOLD, from: [-7.4, -7.4], to: [-7.4, 7.2], height: 3.4 },
    { type: 'wall', style: 'gold', color: GOLD, from: [-7.4, -7.4], to: [-VEIL, -7.4], height: 3.4 },
    { type: 'wall', style: 'gold', color: GOLD, from: [VEIL, -7.4], to: [7.2, -7.4], height: 3.4 },
    { type: 'stairs', id: 'stairs', from: [STAIRS.x0, -7.28], to: [STAIRS.x1, STAIRS.front], steps: 4, height: STAIRS.top, color: GOLD },
    // the veil hangs above the top of the stairs: purple, with blue and scarlet in it (Exodus 26:31)
    { type: 'curtain', id: 'veil', label: 'The veil', from: [-VEIL, -7.3], to: [VEIL, -7.3], base: STAIRS.top, height: 3.4,
      colors: ['#6a359e', '#6a359e', '#3a58a0', '#6a359e', '#6a359e', '#9a3038'] },
    // gold posts either side of the veil
    { type: 'box', from: [-VEIL - .3, -7.4, 0], to: [-VEIL, -7.05, 3.4], color: '#c49a48' },
    { type: 'box', from: [VEIL, -7.4, 0], to: [VEIL + .3, -7.05, 3.4], color: '#c49a48' },
    { type: 'altar', id: 'altar', label: 'Altar of incense', at: ALTAR },
    // one lampstand, seven lamps (Exodus 25:31–37), brighter than the walls so it stands out from them
    { type: 'lampstand', id: 'lampstand', label: 'Lampstand (menorah)', at: LAMPSTAND, along: 'y', gold: '#e6bc58', height: 1.9, flame: .075 },
    // to the front right, with its two stacks of loaves
    { type: 'table', id: 'table', label: 'Table of showbread', at: [4.6, .6], along: 'x' },
  ],

  hooks: [
    // the guide arrow is over the altar from the start; walking up to it burns the incense
    { prop: 'altar', guide: true, prompt: 'burn incense', reach: 1.2, use: t => burn(t), done: t => !!t.state.burned },
    // the veil is up the stairs, so it is looked at from their foot (space, click or tap), not walked into;
    // its label names it, so it has no arrow: only the altar does (Caleb, 29 Nov 2026)
    { prop: 'veil', prompt: 'look', reach: 3.1, walkIn: false, arrow: false, use: t => t.say('The veil of the temple, blue and purple and scarlet.', 4) },
  ],

  hint: t => t.state.burned ? '' : 'walk up to the golden altar',

  start(t) {
    t.prop('altar').burning = false;
  },

  update(t) {
    const s = t.state;
    if (!s.burned) return;
    // 1:11 waits its turn behind 1:8–9 (queued when the incense burns, so 1:8–9 reads sooner and a click goes straight
    // on); the angel's light comes once its page is on screen, not before, and 1:13 is queued then, with no timer to wait
    // out (Caleb, 7 Dec 2026)
    if (!s.appeared && showing(VERSES.appeared)) {
      s.appeared = t.time;
      t.light('angel', 1, 3);
      t.sound('angel'); // the angel's light: the sound chosen in the mix (sound.js ANGELS)
      t.say(VERSES.fear, Infinity);
    }
  },
};

// the line the story box is showing (its whole text, as the screen reader hears it)
const showing = text => { const n = document.querySelector('#story .sr'); return !!n && n.textContent === text; };

function burn(t) {
  if (t.state.burned) return;
  t.state.burned = t.time;
  t.prop('altar').burning = true;
  t.light('coals', 1, 1.2);
  t.sound('whoosh'); // the incense catching, then a low crackle while it burns
  t.loop('fire');
  t.hold(1.5);
  t.face(ALTAR[0], ALTAR[1]);
  t.say(VERSES.lot, 4.5);
  t.say(VERSES.appeared, 7.5, { cut: true });
}
