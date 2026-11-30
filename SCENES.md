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

1. **How to walk, at the start.** W/A/S/D key caps sit under the player when the scene loads; on a touch screen a "tap to walk" cap shows instead. Both fade out on the first move: a key, a click or a tap. Replay brings them back. Nothing to write in the scene.
2. **The guide arrow.** The scene's one interaction (the altar, the middle of the field, the manger) has the yellow arrow over it from the moment the scene loads, and the arrow goes once it has been triggered. Mark that hook `guide: true` and give it `done: t => !!t.state.<flag>`. There is one guide per scene.
3. **Walk in, no click.** Walking into a hook triggers it: a zone hook when you enter its zone, a prop hook when you come within its `reach`. No key or click is needed. Space, clicking and tapping still work as extras, so a phone can tap from anywhere. Once a hook's `done` is true it stops showing its arrow and prompt and stops firing. A zone guide's arrow points at the zone's centre (its tip is that exact pixel), so keep the zone small (radius under 1) when the spot matters, or walk the player onto the centre with `t.walkTo` when it fires, as Day 3 does.
4. **Labels name things.** Set by Caleb on 29 Nov 2026. A prop with `label` (and a seen light with `label`) shows its name in a small tag just above it while the mouse is over it, while the player stands near it (once they have started walking: no label shows on load, Caleb, 30 Nov 2026), or for a moment after a tap. Labels never draw the yellow arrow and never fire anything: a hook still fires on walk-in, and its label can show at the same time. Label the few things a visitor would ask about; leave out walls, posts and floor.
5. **The page.** Set by Caleb on 29 Nov 2026. A back arrow to the calendar at the top left and "replay" at the top right (it starts the scene over, as R does; it read "reset" until Caleb renamed it on 30 Nov 2026); the scene raised, with the story centred under it in a box two lines high; the day and reference ("DAY 1 · LUKE 1:8–13") over the title at the bottom left. A scene with sound (7, below) has a speaker beside "replay". On a phone the story box runs the full width under the scene. Every `t.say` line goes into the story box, wrapped so no word sits alone on the last line: a longer line pages, with ▼ to show there is more, and a click or tap on the box, or space, turns the page (pages also turn by themselves after a reading time). Nothing to write in the scene.
6. **Light strength.** Lamps and holy light take `strength` (default 1) for how bright they are, besides `radius` for how far they reach. Tune a light with these two rather than its colour. A holy light seen as light (`show`) takes `core`: the bright centre's height in tiles, where 2 is about a grown-up's height.
7. **Sound, in every scene.** Caleb tried it on Day 1, then (30 Nov 2026) "add sound to other scenes". Small sounds made in code with Web Audio (`sound.js`), no audio files and no music. Every scene's `index.html` loads `<script src="../../sound.js"></script>` before `tableau.js` (copy an existing scene's `index.html` and it does), and the runtime then plays a soft footstep every other step, a quiet blip as each page of the story comes in, a tiny click when you turn a page (▼), and a faint tick when a name tag shows. **A new scene gives `sound: { floor, ambience }`** and a sound for its moment (below). `floor` is `'gold'`, `'stone'`, `'plaster'`, `'wood'`, `'earth'` or `'grass'` (left out, it follows `ground.base`); `ambience` is a loop kept barely there: `'lamp'` (a faint crackle, indoors at night), `'breeze'` (air in a court or house by day), `'wind'` (a hillside at night), `'night'` (a stable: a lamp and a few crickets far off). The scene plays its own moments with `t.sound(name)` and `t.loop(name, on)` (see "What a hook can do"): **wherever the angel appears or speaks, `t.sound('angel')`** (Caleb's choice, the low hum that blooms into a bright tone); a light warming, `'warm'`; someone kneeling, `'rustle'`; a crowd's low voices, `'murmur'`; a lamp taken up, `'lift'`; a fire, `'whoosh'` then `t.loop('fire')`; a hand mill, `t.loop('quern', on)`. One or two moments a scene, no more. Nothing plays on load: the sound starts with the first key, click or tap. The speaker at the top right mutes it, and the browser remembers that. Muting, or hiding the tab, stops every loop; replay stops the scene's loops and starts its ambience again.

   | Day | Floor, ambience | Its moments |
   |---|---|---|
   | 1 | gold, lamp | the incense catches (`whoosh`, then the `fire` loop); the angel (`angel`) |
   | 2 | gold, lamp; the altar's `fire` from the start | the angel speaks (`angel`) |
   | 3 | stone, breeze | the light gathers on him (`warm`); a `murmur` with each bubble over the people |
   | 4 | plaster, breeze | she kneels (`rustle`); the day goes quiet and her lamp warms (`warm`, the breeze stops, the `lamp` loop) |
   | 5 | earth, breeze | the hand mill turns (`quern` loop); the light in the gateway (`angel`) |
   | 6 | earth, breeze | he speaks (`angel`); she kneels (`rustle`); the name in light (`angel` with `{ variant: 'chimes' }`); the light warms (`warm`) |
   | 7 | earth, lamp | she takes up the lamp (`lift`); the light overshadows her (`angel`) |
   | 24 | grass, wind; the shepherds' `fire` | the glory (`angel`); the heavenly host (`angel` with `{ variant: 'choir' }`) |
   | 25 | earth, night | the shepherd kneels (`rustle`); the light at the manger warms (`warm`) |

   **Tuning the levels:** add `?mixer=1` to a scene's address (e.g. `scenes/zechariah-temple/?preview=1&mixer=1`) for a mixer in the bottom-right corner: a level for each sound and the master, each with ▶ to hear it, and a choice of the angel's sound (`'shimmer'`, a rising chord; `'chimes'`, soft bells; `'choir'`, a swell of voices; `'bloom'`, a low hum opening into a bright tone). It plays live and is kept in that browser, for the mixer only (without `?mixer=1` the scene plays the defaults); "Copy settings" copies the levels as JSON, to bake in as `DEFAULTS` in `sound.js`. Visitors never see it. The defaults are Caleb's tuning of 30 Nov 2026: the whoosh at 0.4, the fire's crackle at 0.1, everything else at 1, and the angel as `'bloom'`.

## The grid
The ground is a square seen from a fixed isometric camera. Coordinates are `[x, y]` in tiles, with `[0, 0]` in the middle and the edges at ± `ground.half` (9.7 by default). One tile is about 60 cm; a grown-up is about 2 tiles tall.

- **+x** runs down and to the right on screen; **+y** runs down and to the left.
- The two **back edges** (`x = -half` and `y = -half`) are where walls go. The **front edges** dissolve into the page colour; keep tall things away from them.
- W/up walks up the screen, D/right walks right.
- `facing` is in degrees: 0 faces +x (down-right), 90 faces +y (down-left), -90 faces -y (up-right), 180 faces -x (up-left).
- The player stops about three quarters of a tile short of the floor's edge, so a spot you walk to must be at least that far in from a wall on the edge.

### Rooms: a floor that isn't one square
Set by Caleb on 30 Nov 2026: a scene need not be the same square every day. A house can be one small room, or several rooms with doorways. Give `ground.rooms`, a list of rectangles `[x0, y0, x1, y1]`, instead of `half`; they make one floor together (rooms that touch have no seam between them), an L or any other shape. Its front edges dissolve as the square's do.

```js
ground: { base: 'stone', color: '#bba88a', rooms: [[-5.5, -3.8, 5.5, 3.8]] },            // a house of 11 by 7.6 tiles
ground: { base: 'soil', rooms: [[-5, -3.5, 1, 2], [1, -3.5, 6.5, 3.6]] },                // a room and its courtyard: an L
```
With `rooms`, the camera frames them by itself, on a desktop and a phone: centred, and zoomed in as far as they fit, up to `view.zoomMax` (2.4). A small room shows larger. `view.zoom` still fixes the zoom; `view.originY` nudges the picture down (or up, if negative); `view.wallHeight` (3) is the height of the back walls it leaves room for.

Inside, put the outer walls on the back edges, full height, and the walls between rooms (and on the near side) low, about 1 tile, so you can see in: a full-height wall hides about four tiles of floor behind it. A door in a wall (below) leaves a gap you can walk through, and a click or tap walks the player round through the doorways.

Day 4 (Elizabeth's house of two rooms) and Days 5–7 (Mary's house and courtyard) are the examples.

## The description
```js
window.TABLEAU = {
  title: 'The manger',                  // used if the scene isn't in days.js
  alt: 'A stable at night by lamplight…', // what a screen reader hears for the picture
  view: { zoom: 1.3, originY: 30, shadowX: .7, shadowY: -.45 }, // zoom 1.3 with ground.half 7.4 for a room
  page: { bg: '#131521', ink: '#ece4d2', muted: '#958f9e' },     // page and caption colours
  stars: 4,                             // stars per thousand sky pixels; 0 indoors
  sound: { floor: 'earth', ambience: 'night' }, // footsteps and a faint ambience (see "How every scene behaves", 7)

  ground: { base: 'flat', color: '#8f7552', half: 7.4, patches: [ … ] },
  light: { ambient: [.42, .38, .55], lights: [ … ] },
  player: { style: 'robe', at: [3.8, 3.8], facing: -135, staff: true, colors: { … } },
  props: [ … ],
  hooks: [ … ],

  hint: (t, touch) => '…',  // optional: the line in the story box once you've started walking, when no verse is showing
  tapSky: t => {},          // optional: a tap on the sky above the place
  start(t) {},              // optional: runs at load and on every replay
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

A light's `at` can be an array the scene keeps and changes, so a light can follow someone (Day 3's pool of light on Zechariah sets it to `t.player` in `update`; Day 5's angel moves along a path; Day 7's lamp light goes where Mary holds it, `t.hand`).

**Daylight through windows.** `sun` (beside `ambient`) lets daylight in through every window in the scene's walls (wall `openings`, below):
```js
light: {
  ambient: [.66, .6, .63],
  sun: { dir: [1.15, 1.15], color: [1.25, .92, .58], strength: .62, glow: .75, beam: '#ffd8a0' },
}
```
Each window throws a faint dithered shaft down to the floor and a brighter patch, the shape of the window, where it lands; a mat lying on the floor takes the patch too, but a figure standing in the way doesn't. `dir` is how far the light travels across the floor for each tile it falls: `[.45, .65]` for a high midday sun (a short patch near the wall), `[1.15, 1.15]` or more for a low evening sun (a long one). It always travels into the room. `strength` (.6) is how bright the shaft and patch are; `color` and `glow` (.7) are a light the runtime adds where each patch lands, so the things around it are lit too; `beam` is the shaft's colour. A window with an `id` can be faded like any light, `t.light('daylight', .35, 4)` (Day 4 dims the main room's window as Elizabeth withdraws); windows without one are `window-1`, `window-2`… in the order they are placed. Several lights may share an id; `t.light` fades them together.

A hook fades a light with `t.light('glory', 1, 3.5)` (to full over 3.5 seconds). Replay puts every light back to its `on` value.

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
| `lamp` | `at`, `height` (1.3; 0 on the ground), `post` (true above .1), `movable`, `taken`, `lit` | Clay oil lamp on a post. `post: false` sets it on a niche or table at that height. `movable: true` lets the scene take it away (`t.prop(id).taken = true`; its label goes too) or put it out (`lit: false`) |
| `wall` | `from`, `to`, `height` (3), `style` ('boards', 'stone', 'plaster', 'rubble' or 'gold'), `color`, `thick` (.24), `openings`, `wood`, `sky`, `outside`, `motifs` | A wall along x or y. 'plaster' is smooth whitewash with a darker foot (Elizabeth's house); 'rubble' is rough fieldstone in mud mortar (Mary's); 'gold' is carved with cherubim, palm trees and open flowers (`motifs: false` for plain gold). See "Walls with windows and doors" |
| `stairs` | `from`, `to`, `steps` (4), `height` (1), `landing` (.8), `up` ('-y' or '-x'), `color` | A broad flight of steps rising to a back wall; not walkable |
| `stones` | `from`, `to` | A low dry-stone wall, like a sheepfold |
| `rock` | `at`, `r` | |
| `altar` | `at`, `size`, `height` | The golden altar of incense; set `t.prop(id).burning = true` for smoke |
| `lampstand` | `at`, `along`, `height`, `gold`, `flame` | The golden lampstand, seven lamps |
| `table` | `at`, `along` | The table of showbread |
| `curtain` | `from`, `to`, `height`, `base`, `colors` | The veil: blue, purple and scarlet; `base` hangs it above the floor (on top of stairs) |
| `house`, `door`, `fence`, `tree`, `bush`, `flowers`, `box` | as in life-tableaus | `tree` is an olive-like tree; `box` makes eaves, hay bales, steps, a chest |
| `jar` | `at`, `height` (1), `r`, `color`, `handles` | A clay storage or water jar |
| `basket` | `at`, `r` (.32), `height` (.3), `fill` ('wool', 'grain', 'bread', 'flour' or a colour), `spindle` | A round woven basket; `spindle: true` lays a spindle across it |
| `mat` | `from`, `to`, `color`, `stripe`, `rolled` | A woven mat you walk on (shadows and the sun's patch land on it); `rolled: true` is a mat rolled up against a wall, and solid |
| `bed` | `from`, `to`, `height` (.4), `head` ('-x' or '-y'), `wood`, `cloth`, `blanket` | A low bed: frame, mattress, blanket and pillow |
| `loom` | `at`, `along` ('x' or 'y'), `out` (1 or -1), `width` (1.8), `height` (2.4), `cloth`, `band`, `warp` | An upright loom leaning on a wall: posts and beam, the woven cloth, the warp threads and their clay weights. `at` is the middle of its foot at the wall; `out` is the side the room is on |
| `quern` | `at`, `r` (.3), `turning` | A hand mill; set `t.prop(id).turning = true` to turn its upper stone |
| `oven` | `at`, `r` (.6), `lit` | A clay bread oven (a tabun) with firewood beside it; `lit` glows in its mouth. Pair it with a light |
| `lowtable` | `from`, `to`, `height` (.45), `things` | A low table with bowls and a loaf (`things: false` for a bare one) |
| `ladder` | `at`, `along`, `out`, `height` (3) | A ladder leaning on a wall |

New kinds of thing (a well, a camel) go into `props.js` once and are then there for every scene.

### Walls with windows and doors
A wall takes `openings`, each `{ kind, at, width, sill, height }`, where `at` is where it starts along the wall (an x for a wall along x, a y for a wall along y):

| Kind | Defaults | What it is |
|---|---|---|
| `window` | width .8, sill 1.3, height .9 | An opening with a wooden lintel, a sill and a lattice of bars (`lattice: false` for none). Daylight shows through it (`sky` on the opening or the wall sets its colour), and with a `sun` it lets light in. `id` names its light; `beam: false` leaves the light out |
| `door` | width 1.2, height 2.1 | A gap you can walk through, with a lintel and a threshold; daylight shows through it unless `fill: false` (a doorway between rooms). `shut: true` fills it with a plank door you can't walk through. `beam: true` lets the sun in through it |
| `niche` | width .5, sill 1.1, height .5 | A recess half the wall deep, for a lamp (`lamp` with `post: false` and `height` at the sill) |

An opening is never taller than its wall; in a low wall a door is just the gap. `outside` (-1 or 1) says which side of the wall is outdoors, for the sill and the light: by default the far side of a wall on a back edge. Days 4–7 have examples:
```js
{ type: 'wall', style: 'plaster', from: [-5.5, -3.8], to: [5.5, -3.8], height: 3, openings: [
  { kind: 'niche', at: -3.2, width: .5, sill: 1.1, height: .55 },
  { kind: 'window', id: 'daylight', at: .7, width: 1, sill: 1.25, height: 1 },
  { kind: 'door', at: 3.1, width: 1.2, shut: true },
] },
{ type: 'wall', style: 'plaster', from: [-1.5, -3.8], to: [-1.5, .4], height: 1.1, thick: .2, outside: 1, openings: [
  { kind: 'door', at: -2.4, width: 1.3, fill: false }, // the doorway into the inner room, in a low partition
] },
```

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
| `t.pose(name)` | Holds the player in a pose until they walk again: `'kneel'`; `'beckon'`, both arms raised (Day 3's Zechariah); `'work'`, kneeling with both hands at work before her, moving (Day 5's Mary at the hand mill); `null` to stand |
| `t.carry('lamp')` | The player holds up a lit clay lamp in the right hand until `t.carry(null)`; `t.hand` is `[x, y, z]` of that hand, for a light to follow (Day 7) |
| `t.quiet(on)` | Hides the name tags (labels) while the scene shows a bubble of its own over the figures, so the two never overlap: Day 3's "..." and murmurs, Day 6's name in light, Day 7's "?". Replay turns it off |
| `t.sound(name, opts)` | Plays a sound for a moment: `'angel'` (the angel appearing or speaking; `{ variant: 'chimes' }` or `'choir'` for another of the angel's sounds), `'warm'` (a light warming), `'rustle'` (kneeling), `'murmur'` (a crowd's low voices), `'lift'` (a lamp taken up), `'whoosh'` (a fire catching). Silent before the first key, click or tap, and while muted |
| `t.loop(name, on = true)` | Starts or stops a loop: `'fire'` (a low soft crackle while something burns), `'quern'` (a hand mill turning), or an ambience (`'lamp'`, `'breeze'`, `'wind'`, `'night'`). Replay stops it |
| `t.face(x, y)` | Turns the player towards a point |
| `t.hold(seconds)` | Keeps the player still for a moment |
| `t.walkTo(x, y)` | Walks the player somewhere, round walls through the doorways if the straight way is blocked |
| `t.player` | `{ x, y, mode, pose }` |
| `t.prop(id)` | The prop's description (its fields can be changed, e.g. `burning`) |
| `t.state` | The scene's own memory; replay clears it |
| `t.time` | Seconds since load |

Make the moment fire once (`if (t.state.done) return;`) and from more than one way in (walking in and a tap), so it works with keys and on a phone.

## Size
A scene's own files are 3–9 KB (a house with its furnishings is the larger end); the shared code is about 140 KB uncompressed and loads once, with `sound.js` (about 27 KB) for the sounds. Keep a scene to a few dozen props.
