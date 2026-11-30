# Adding a day

Each day is self-contained: one folder under `scenes/` and one line in `days.js`. Any day can be swapped or moved without touching the others.

## Which day is next
```bash
node scripts/next-day.mjs
```
It prints the lowest day, 1 to 25, that isn't built yet, with its planned title and reference (`Day 2 · Zechariah’s question · Luke 1:14–20`), and exits 0. When all 25 are built it prints `all built` and exits 1. A day counts as built when its `days.js` line names a scene folder that exists and holds an `index.html`. Planned days have `scene: null`; titles and references come from `days.js`, or from `DAYS.md` if `days.js` has no line for that day.

## Steps
1. Copy a scene folder (`scenes/the-manger/` is a good start) to `scenes/<new-id>/`. Keep its `index.html` as it is.
2. Rewrite `scene.js`: the place, the people, the one moment, and its verses.
3. In `days.js`, set `scene: '<new-id>'` on that day's line. The calendar, the day and title at the bottom left ("DAY 2 · LUKE 1:14–20", "Zechariah’s question") and the lock all come from that line.
4. Mark its one interaction `guide: true` with a `done` check (see "How every scene behaves").
5. Give the few things a visitor would ask about a `label` (see "Props").
6. Check it with `?preview=1`. Run the browser check if you have it, and look at it on a phone width: the walking hint shows then goes, the arrow shows then goes, walking in triggers the moment, labels show on hover and on walking near, and a long verse pages with ▼.

## Rules for the content
- Keep to the text of Luke 1–2 and Matthew 1–2. Show what the verses describe and nothing more: no invented events, no comedy.
- Quote the King James Version (public domain). Story lines are the words only: no citation such as `(Luke 2:14, KJV)` in the text, since the day's reference already shows at the bottom left (Caleb, 30 Nov 2026). Keep a line's verse as a comment beside it in `scene.js`.
- Figures are small, robed and faceless. Nothing should read as cartoonish.
- A heavenly visitor is shown as light (`show` on a light), never as a drawn figure.
- No music.

## How every scene behaves
Set by Caleb on Day 1 (29 Nov 2026), so every day plays the same way. The runtime (`tableau.js`) does all of this; a scene only marks its hooks.

1. **How to walk, at the start.** W/A/S/D key caps sit under the player when the scene loads; on a touch screen a "tap to walk" cap shows instead. Both fade out on the first move: a key, a click or a tap. Reset brings them back. Nothing to write in the scene.
2. **The guide arrow.** The scene's one interaction (the altar, the middle of the field, the manger) has the yellow arrow over it from the moment the scene loads, and the arrow goes once it has been triggered. Mark that hook `guide: true` and give it `done: t => !!t.state.<flag>`. There is one guide per scene.
3. **Walk in, no click.** Walking into a hook triggers it: a zone hook when you enter its zone, a prop hook when you come within its `reach`. No key or click is needed. Space, clicking and tapping still work as extras, so a phone can tap from anywhere. Once a hook's `done` is true it stops showing its arrow and prompt and stops firing. A zone guide's arrow points at the zone's centre (its tip is that exact pixel), so keep the zone small (radius under 1) when the spot matters, or walk the player onto the centre with `t.walkTo` when it fires, as Day 3 does.
4. **Labels name things.** Set by Caleb on 29 Nov 2026. A prop with `label` (and a seen light with `label`) shows its name in a small tag just above it while the mouse is over it, while the player stands near it, or for a moment after a tap. Labels never draw the yellow arrow and never fire anything: a hook still fires on walk-in, and its label can show at the same time. Label the few things a visitor would ask about; leave out walls, posts and floor.
5. **The page.** Set by Caleb on 29 Nov 2026. A back arrow to the calendar at the top left and reset at the top right; the scene raised, with the story centred under it in a box two lines high; the day and reference ("DAY 1 · LUKE 1:8–13") over the title at the bottom left. On a phone the story box runs the full width under the scene. Every `t.say` line goes into the story box, wrapped so no word sits alone on the last line: a longer line pages, with ▼ to show there is more, and a click or tap on the box, or space, turns the page (pages also turn by themselves after a reading time). Nothing to write in the scene.
6. **Light strength.** Lamps and holy light take `strength` (default 1) for how bright they are, besides `radius` for how far they reach. Tune a light with these two rather than its colour. A holy light seen as light (`show`) takes `core`: the bright centre's height in tiles, where 2 is about a grown-up's height.

## The grid
The ground is a square seen from a fixed isometric camera. Coordinates are `[x, y]` in tiles, with `[0, 0]` in the middle and the edges at ± `ground.half` (9.7 by default). One tile is about 60 cm; a grown-up is about 2 tiles tall.

- **+x** runs down and to the right on screen; **+y** runs down and to the left.
- The two **back edges** (`x = -half` and `y = -half`) are where walls go. The **front edges** dissolve into the page colour; keep tall things away from them.
- W/up walks up the screen, D/right walks right.
- `facing` is in degrees: 0 faces +x (down-right), 90 faces +y (down-left), -90 faces -y (up-right), 180 faces -x (up-left).

## The description
```js
window.TABLEAU = {
  title: 'The manger',                  // used if the scene isn't in days.js
  alt: 'A stable at night by lamplight…', // what a screen reader hears for the picture
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 }, // zoom 1.3 with ground.half 7.4 for a room
  page: { bg: '#131521', ink: '#ece4d2', muted: '#958f9e' },     // page and caption colours
  stars: 4,                             // stars per thousand sky pixels; 0 indoors

  ground: { base: 'flat', color: '#8f7552', half: 7.4, patches: [ … ] },
  light: { ambient: [.42, .38, .55], lights: [ … ] },
  player: { style: 'robe', at: [3.8, 3.8], facing: -135, staff: true, colors: { … } },
  props: [ … ],
  hooks: [ … ],

  hint: (t, touch) => '…',  // optional: the line in the story box once you've started walking, when no verse is showing
  tapSky: t => {},          // optional: a tap on the sky above the place
  start(t) {},              // optional: runs at load and on every reset
  update(t, dt) {},         // optional: runs every frame
};
```
Keep the scene's own helpers (verse text, a `moment(t)` function) in `scene.js` too.

### Ground
`base` covers the whole square; each patch covers the rectangle `from` one corner `to` the other, and later patches win. Kinds: `grass` (lawn with tufts that sway; `stripes: false` for a field), `stone` (paving), `deck` (planks), `soil` (earth, straw), `flat` (any plain floor). All but grass take a `color`.

### Lights
Every pixel is multiplied by `ambient` plus every light that reaches it, so `ambient` sets the night and the lights warm it. Flames and stars are left alone.

```js
light: {
  ambient: [.3, .36, .62],               // night blue; [1, 1, 1] is daylight
  lights: [
    { id: 'fire', at: [2.5, -2, .6], color: [1.35, .82, .42], radius: 4.4, flicker: .18 },
    { id: 'lamp', at: [-4.3, .3, 1.9], color: [1.05, .8, .5], radius: 7.5, strength: 1.3 }, // brighter than 1
    { id: 'glory', at: [0, 0, 2], color: [.82, .78, .56], radius: 13, on: 0 },      // starts off
    { id: 'heaven', at: [0, 0, 10], color: [1, .9, .6], radius: 9, on: 0, sky: true, // lights the sky too
      show: { w: 1.3, h: 2.8 } },                                                  // and is seen as a soft column
    { id: 'angel', at: [2.7, -5.1, 1.1], color: [1.1, 1, .74], radius: 8.5, strength: 1.1, on: 0,
      show: { w: .9, h: 2.4, core: 2.1 } },                                        // bright centre about a man's height
  ],
}
```
- `rays: { count, slant, strength, color }` (beside `ambient`, optional): soft shafts of daylight slanting down from the top left, dithered, fading in from the top of the picture and gone by its foot. `count` (5) shafts, `slant` (.5) pixels across per pixel down, `strength` (.5). Day 3 uses `rays: { count: 5, slant: .55, strength: .55 }` with `ambient: [.92, .89, .82]` for a court by day.
- `strength` (1): how brightly it lights what it reaches. `radius`: how far, in tiles.
- `show: { w, h, core }`: the light is also seen, as a soft dithered column `w` wide and `h` tall around `at`. `core` is the height in tiles of its bright centre (2 is a grown-up); leave it out for a small bright middle. Put a standing figure of light at `z` ≈ `core / 2` so it stands on the floor.

A light's `at` can be an array the scene keeps and changes, so a light can follow someone (Day 3's pool of light on Zechariah sets it to `t.player` in `update`).

A hook fades a light with `t.light('glory', 1, 3.5)` (to full over 3.5 seconds). Reset puts every light back to its `on` value.

### Player
`style: 'robe'` draws a robed figure; `staff: true` gives it a shepherd's staff. Colours: `robe`, `belt`, `mantle` (the head cloth), `skin`, `feet`, `staff`.

### Props
Every prop takes an optional `id` (needed for hooks) and `solid` to override whether you walk around it.

Any prop can also take `label`, its name as a visitor would say it (`label: 'Table of showbread'`), and `labelReach`, how near in tiles the player must be for it to show (default: the reach of the prop's hook, else 1.2). A light with `show` takes `label` and `labelReach` too; its label shows only while the light is lit, so a heavenly visitor is named only once it has appeared:
```js
{ type: 'table', id: 'table', label: 'Table of showbread', at: [4.6, .6], along: 'x' },
{ id: 'angel', at: [3, -3.5, 1.1], /* … */ on: 0, show: { w: .9, h: 2.4, core: 2.1 }, label: 'Angel of the Lord', labelReach: 1.6 },
```

| Type | Fields (defaults) | Notes |
|---|---|---|
| `person` | `at`, `facing` (45), `pose` ('stand', 'staff', 'kneel', 'pray'), `scale` (1), `colors` | A still robed figure, as the player |
| `sheep` | `at`, `facing`, `lying`, `wool`, `face` | |
| `animal` | `kind` ('ox' or 'donkey'), `at`, `facing`, `lying`, `color` | |
| `manger` | `at`, `along` ('x' or 'y'), `length`, `width`, `height` | Wooden manger with hay and the swaddled child |
| `fire` | `at` | Ring of stones, sticks and a flickering flame; pair it with a light |
| `lamp` | `at`, `height` (1.3; 0 on the ground) | Clay oil lamp on a post |
| `wall` | `from`, `to`, `height` (3), `style` ('boards', 'stone' or 'gold'), `color`, `motifs` | A wall along x or y; 'gold' is carved with cherubim, palm trees and open flowers (`motifs: false` for plain gold) |
| `stairs` | `from`, `to`, `steps` (4), `height` (1), `landing` (.8), `up` ('-y' or '-x'), `color` | A broad flight of steps rising to a back wall; not walkable |
| `stones` | `from`, `to` | A low dry-stone wall, like a sheepfold |
| `rock` | `at`, `r` | |
| `altar` | `at`, `size`, `height` | The golden altar of incense; set `t.prop(id).burning = true` for smoke |
| `lampstand` | `at`, `along`, `height`, `gold`, `flame` | The golden lampstand, seven lamps |
| `table` | `at`, `along` | The table of showbread |
| `curtain` | `from`, `to`, `height`, `base`, `colors` | The veil: blue, purple and scarlet; `base` hangs it above the floor (on top of stairs) |
| `house`, `door`, `fence`, `tree`, `bush`, `flowers`, `box` | as in life-tableaus | `tree` is an olive-like tree; `box` makes eaves, hay bales, steps |

New kinds of thing (a house in Nazareth, a well, a camel) go into `props.js` once and are then there for every scene.

### Hooks
**Things you use:** `{ prop: 'manger', prompt: 'kneel', reach: 1.3, use: t => moment(t) }`. Walking within `reach` uses it; so do space when you're close, and a click or tap from anywhere (the player walks over). `walkIn: false` turns off the walk-in for a thing you should only use on purpose. A hook shows a small arrow when you come within reach; `arrow: false` leaves it out (for a labelled thing, so the scene's one guide arrow stands alone).

**Zones you walk into:** `{ zone: [x, y, r], enter: t => moment(t) }` (a circle) or `zone: [x0, y0, x1, y1]` (a rectangle). An optional `leave` runs on the way out.

**The scene's one interaction** also takes `guide: true` and `done` (see "How every scene behaves"):
```js
{ prop: 'altar', guide: true, prompt: 'burn incense', reach: 1.2, use: t => burn(t), done: t => !!t.state.burned },
{ zone: [0, 0, 2], guide: true, enter: t => glory(t), done: t => !!t.state.glory }, // arrow over the zone's centre; `guideAt: [x, y, z]` moves it
```

**What a hook can do** (`t`):

| | |
|---|---|
| `t.say(text, seconds = 4)` | A line in the story box under the scene. Lines wait their turn: a new line follows once the one showing has been read, so none is cut short. `Infinity` keeps it (a later line covers it, then it comes back) |
| `t.light(id, value, seconds)` | Fades a light |
| `t.pose('kneel')` | Kneels the player until they walk again |
| `t.face(x, y)` | Turns the player towards a point |
| `t.hold(seconds)` | Keeps the player still for a moment |
| `t.walkTo(x, y)` | Walks the player somewhere |
| `t.player` | `{ x, y, mode }` |
| `t.prop(id)` | The prop's description (its fields can be changed, e.g. `burning`) |
| `t.state` | The scene's own memory; reset clears it |
| `t.time` | Seconds since load |

Make the moment fire once (`if (t.state.done) return;`) and from more than one way in (walking in and a tap), so it works with keys and on a phone.

## Size
A scene's own files are 3–4 KB; the shared code is about 75 KB uncompressed and loads once. Keep a scene to a few dozen props.
