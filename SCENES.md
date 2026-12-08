# Scenes

**Read this before building or editing any scene.** This file is the recipe for every day of the calendar, and the one place an agent (or anyone) looks before making or changing a scene. It has three parts, in the order you need them: [Part 1](#part-1-the-rules-for-every-scene) is the rules every scene follows, gathered from what Caleb has asked for (a rule with a date is his own); [Part 2](#part-2-the-days) is a card for each of the 25 days, describing what is built and proposing what each unbuilt day should be; and [Part 3](#part-3-the-technical-format) is the technical format (the scene description, props, labels, lights, rooms, hooks). `node scripts/next-day.mjs` prints the next day to build and the link to its card. Caleb edits the cards: change a card before its day is built and the build follows it.

---

## Part 1: the rules for every scene

### Address
- [ ] A day lives at `/day-N/`: `day-8/` is Day 8, e.g. https://www.calebsylvest.com/experiments/advent-tableaus/day-8/ (Caleb, 1 Dec 2026: "yes, switch to /day-N"). Its code stays in its scene folder, `scenes/<id>/scene.js`.
- [ ] `day-N/index.html` and the old address `scenes/<id>/index.html` (which sends you on to `../../day-N/`, keeping `?preview=1` and `?today=`) are written by `node scripts/day-pages.mjs` from `days.js`. Never write or edit them by hand.
- [ ] Every script and stylesheet link in a page carries the bundle's version, `?v=<hash>` (Caleb, 1 Dec 2026: "Yes, add and publish", after Cloudflare at calebsylvest.com kept old `.js` for up to 4 hours). `node scripts/stamp-assets.mjs` writes it; `day-pages.mjs` and `next-day.mjs` run it. A new day changes the version, so `index.html` and every other `day-N/index.html` get the new `?v=` too: that is expected.
- [ ] Every link to a day, and its share tags and canonical address, use `day-N/`, never `scenes/<id>/`. Every path in a page is relative, so it works on GitHub Pages and through calebsylvest.com.

### Text
- [ ] Berean Standard Bible (BSB) only, quoted word for word from the public-domain text (Caleb, 3 Dec 2026, through the Chief: "okay. us BSB", replacing the KJV). Luke 1–2 and Matthew 1–2 are in `data/bsb-luke-matthew.json`, verse by verse, with their source: take each line from there. Verse text only: no BSB section headings, footnotes or cross-references. No other translation, no paraphrase.
- [ ] Keep the spellings **Zechariah** and **Elizabeth**, in every form, possessives too, and **show/showed** (never "shew"): the BSB already has them (Caleb, 1 Dec 2026: "i prefer the modern spellings for the names"; 3 Dec 2026: "modernize it to show"). Every other word stays exactly BSB.
- [ ] Keep the BSB's punctuation, quotation marks and capitals ("He", "His" for the Lord and the child). Where a speech starts or ends in a verse the day doesn't quote, add only the missing “ or ” at the line's edge so the day's quotes pair up (Day 1's 1:13 and Day 2's 1:14 do).
- [ ] No verse citations inside the story text. The reference shows only in the bottom-left meta ("DAY 4 · LUKE 1:24–25"). Keep each line's verse as a comment beside it in `scene.js` (Caleb, 30 Nov 2026).
- [ ] Keep to the Gospel text (Luke 1–2, Matthew 1–2) and stay respectful. Show what the verses describe and nothing more: no invented events, no comedy, nothing cartoonish. A long verse may be shortened with "…" (Day 2 does), never reworded.
- [ ] Quote only verses within the day's reference. The story box pages a long line by itself. Where a BSB verse begins mid-sentence ("he was chosen by lot…"), take in the verse before it if it is in the day's reference (Day 1 says 1:8–9 as one line).
- [ ] No single word alone on a story line. The runtime wraps lines to avoid it; check it at phone width.
- [ ] The scene ends on its whole last verse, not a fragment (Caleb, 7 Dec 2026). The last line is the one said with `Infinity`; once it reaches its last page the runtime shows it whole, wrapped by the browser. Keep it short enough to sit under the picture on a phone without crowding the title (check at 390).
- [ ] Figures are small, robed and faceless. A heavenly visitor is light, never a drawn figure.

### Layout (the shared runtime does this; nothing to write in a scene)
- [ ] Back arrow top left, back to the calendar.
- [ ] "replay" (or R: starts the scene over) and the speaker (mute) top right, with the share button first: the system's share sheet with the day's title and its calebsylvest.com `day-N/` address where there is one, else it copies the address and shows "Link copied" for a moment.
- [ ] The scene raised, the story centred under it in a paged box two lines high. ▼ shows when there is more; click or tap the box, or press space, to turn the page.
- [ ] Bottom left: "DAY N · REF" in capitals, the title under it, both from the day's line in `days.js`.
- [ ] On a phone the story box runs the full width under the scene.
- [ ] On a big screen (a 1920 × 1080 stream: 1100 wide and 990 high or more, where the picture is drawn at 3×) the story is larger in a wider column, so short lines don't wrap, and the day and title are larger to match (Caleb, 7 Dec 2026). 1440 and phones keep the smaller sizes. `tableau.css` does it.

### Controls
- [ ] The WASD key caps (centred letters) under the player on load, or "tap to walk" on a touch screen, until the first move. Replay brings them back.
- [ ] Walking in triggers things; no click is needed. Space, click and tap still work, so a phone can tap from anywhere.
- [ ] **The yellow guide arrow is on the main interaction only.** One per scene: `guide: true` with a `done` check. Every other hook has `arrow: false`.
- [ ] The arrow's tip sits exactly on the trigger spot, and the trigger zone there is small (radius under 1, or a prop hook with a small `reach`). If the moment needs the player on an exact spot, `t.walkTo` them onto it when it fires (Days 3–7).
- [ ] The moment fires once (`if (t.state.x) return;`) and from more than one way in (walking in, and a tap).

### Labels (name tags)
- [ ] Hover, or walking near, shows a prop's name in a small pixel tag. A label never has an arrow and never fires anything.
- [ ] No label on load: walk-in labels start after the first move (Caleb, 30 Nov 2026).
- [ ] No walk-near label once the moment has played: from when the scene's last line (said with `Infinity`) comes in, walking near names nothing, so no tag sits over the ending's picture. Hover and tap still name things (Caleb, 7 Dec 2026). The runtime does this.
- [ ] Hide the name tags (`t.quiet(true)`) while the scene's own bubble or light-text shows: a "…", a "?", a murmur, a name in light.
- [ ] Don't label crowds ("The people" was removed). Label the few things a visitor would ask about; never walls, posts or floor.
- [ ] A character's label shows only once they appear (a light's label shows only while it is lit).

### Space
- [ ] A scene need not be one big square. Size and shape the place to fit it with `ground.rooms`: a small room, a house of several rooms, a courtyard, a field, a winding path (Caleb, 30 Nov 2026).
- [ ] Furnish it with first-century detail that fits the place: jars, baskets, mats, a loom, a hand mill, an oven, lamps in niches. Give rooms windows and light.
- [ ] Each home is distinct. Elizabeth's is a plastered Judean house of two rooms with a stone floor; Mary's is a fieldstone Nazareth house with an earth floor and a courtyard. A new home gets its own look.
- [ ] The same place on a later day is the same place: copy its block (`ELIZABETH_HOUSE`, `MARY_HOUSE`) into the new scene so each day stands on its own, and frame it differently.
- [ ] Outdoors: no back wall where it makes no sense; daytime where the text implies it.
- [ ] Inside: full-height outer walls on the back edges; low walls (about 1 tile) between rooms and on the near side, so you can see in.

### Light
- [ ] Start dim enough that the key light (fire, angel, lamp, window) reads. Gold glows only where light falls.
- [ ] An angel is a human-height glow (`show: { w: .9, h: 2.4, core: 2.1 }` at z ≈ 1.1) that casts light on what is near it.
- [ ] Day 1's temple is the style reference: mostly gold inside, centred stairs up to the purple, blue and scarlet veil, one seven-branched lampstand, the table of showbread, the altar of incense.
- [ ] Tune a light with `strength` and `radius`, not its colour.

### Interaction
- [ ] Not "walk to a spot" every day. Vary it: working at a task (Day 5 grinds), kneeling (Days 4 and 6), lifting a lamp (Day 7), setting something down, a dialogue beat, writing, tending a fire, putting out a lamp.
- [ ] Whatever moves (the player led by `t.walkTo`, an angel's light along a path) moves on a smooth curve (Day 5's `curve` and `along`), never in right-angle turns.
- [ ] At the key moment no figure or light covers another. Check it in a screenshot.
- [ ] What the runtime can move: the player, and lights (by changing their `at`). Other people (`person` props) and animals are drawn once at load: they can't move, turn or change pose, and they are there from the start. Plan around that, or the day needs a runtime change (see Process).
- [ ] Honour reduced motion in a scene's own overlays (shown then gone, without the fades), as Days 2, 3, 6 and 7 do.

### Timing
- [ ] A visual reveal happens with the story page that names it, not before (Caleb, 30 Nov 2026). Day 6's name JESUS shows when the page with the name is on screen; Day 7's great light comes with the angel's answer. Check the page in the story box (`#story p`), not only the line.
- [ ] No dead waits (Caleb, 7 Dec 2026: "tighten them"). Say the next line as soon as its beat fires, not on a timer: lines wait their turn by themselves, so a player who clicks through goes straight on, and a reveal still waits for its page. When a beat brings a line that should come soon, say it with `{ cut: true }` so the line before it reads its last pages sooner (Days 1 and 24). Keep a light's travel short: Day 5's crossing is 4.5 s.

### Sound
Every scene has small sounds, made in code with Web Audio (`sound.js`): no audio files, no music (Caleb, 30 Nov 2026: "add sound to other scenes"). Part 3, "How every scene behaves" 7, has the names, the per-day table and the mixer.
- [ ] The day's page loads `sound.js` before `tableau.js` (`scripts/day-pages.mjs` writes it so).
- [ ] `sound: { floor, ambience }`. The floor fits the ground: `'gold'`, `'stone'`, `'plaster'`, `'wood'`, `'earth'` or `'grass'`. The ambience is barely there: `'lamp'` (indoors at night), `'breeze'` (a court or house by day), `'wind'` (a hillside at night), `'night'` (a stable).
- [ ] The page blip, the page-turn click, the label tick and the footsteps: the runtime plays these.
- [ ] One or two gentle sounds for the moment, no more: `'warm'` for a light warming, `'rustle'` for kneeling, `'lift'` for a lamp taken up, `'murmur'` for a crowd's low voices, `'whoosh'` then `t.loop('fire')` for a fire, `t.loop('quern')` for a hand mill, `'horn'` for a herald's call (Day 19).
- [ ] `t.sound('angel')` ("bloom") wherever an angel appears or speaks, as its light comes. A heavenly host is `t.sound('angel', { variant: 'choir' })`.
- [ ] Caleb's levels are the defaults: whoosh 0.4, fire crackle 0.1, everything else 1. A scene doesn't change them.
- [ ] Nothing plays before the first key, click or tap. Mute is remembered.
- [ ] A new kind of sound is a change to `sound.js`, the shared runtime: Caleb hears it first.

### Analytics
A new scene gets its analytics events from the runtime, with nothing to write (Caleb, 1 Dec 2026: analytics through the portfolio's GA4, with Advent events). Part 3, "Analytics events", lists them.
- [ ] The day's page loads `track.js` before `tableau.js` (`scripts/day-pages.mjs` writes it so).
- [ ] The guide hook (`guide: true`) is the scene's moment, and the line said with `Infinity` its ending: the runtime reports both from those.
- [ ] Never load GA, set cookies or send anything yourself.

### Never
- [ ] Outside assets: images, fonts or audio files. Everything is drawn or made in code.
- [ ] Music.
- [ ] A translation that isn't public domain.
- [ ] Changes to the date lock (`advent.js`, and `year` and `preview` in `days.js`) or to another day's scene, unless that is the task.
- [ ] `docs/`, `screenshots/` or `DAYS.md` in a commit. DAYS.md is Caleb's working list.

### Process
1. **Next day:** `node scripts/next-day.mjs` prints it and the link to its card below.
2. **Read** the day's card, Part 1, Part 3, and the scene the card says to copy.
3. **Build in your own worktree**, on its own branch, never in the main checkout.
4. **Test** with Playwright in Chrome for Testing, at desktop and phone widths, from a gitignored folder or outside the repo:
   - the WASD hint (or "tap to walk") shows on load and goes on the first move;
   - the arrow sits on the trigger spot (its tip on the spot's pixel) and goes once it is done;
   - the interaction fires by walking in and by a tap, once;
   - labels: none on load, then on hover and walking near, hidden while the scene's own bubbles show;
   - the story pages with ▼, and no word sits alone on a line;
   - reveals come with their page;
   - sound events in `TableauSound.log` (footsteps, blip, the main moment; nothing, and `TableauSound.state` null, before the first gesture);
   - no console errors; replay puts it all back.
5. **Repo checks:** `node --check` on every changed `.js`; `node scripts/day-pages.mjs --check` passes (the new day's page `day-N/index.html` and its old address are written); `node scripts/stamp-assets.mjs --check` passes (every page's links carry the current `?v=`; if not, run `node scripts/stamp-assets.mjs` and commit what it changes); `node scripts/next-day.mjs` moves on to the next day once the scene is in `days.js`; the calendar's lamp opens `day-N/` with `?preview=1`.
6. **Screenshots** go in `screenshots/` (gitignored). Look at them: the moment, nothing covered, at phone width.
7. **Commit** with the noreply author and committer (`4457883+calebsylvest@users.noreply.github.com`). Stage only the scene folder, the day's `day-N/` folder, its share image `assets/og/day-N.png`, `days.js`, and the `?v=` stamps `stamp-assets.mjs` updated in `index.html` and the other `day-N/index.html` files, where nothing else changes (`day-N/index.html` carries the title and share tags, from step 3 of "Steps" in Part 3).
8. **Leak scan** the commit before any push: no home-folder paths (`/Users/`), user names, personal email addresses, or private project or people names.
9. **Push or hold:**
   - **A new day's scene** (its folder, its `day-N/` page, its share image `assets/og/day-N.png`, its `days.js` line, and the `?v=` stamp updates in the other pages, nothing else) may go to `main` under Caleb's standing approval ("Yes push", 29 Nov 2026; the share image added with "Yes", 3 Dec 2026): after the checks and the leak scan, fast-forward only, never force.
   - **Anything else** (an edit to a live scene, `tableau.js`, `props.js`, `sound.js`, `engine.js`, the calendar, this file) stays on a local branch for Caleb to look at first. If a new day needs a new prop, pose or sound, build that on a branch for Caleb and build the scene without it, or hold the scene too.

---

## Part 2: the days

Each card gives the setting and the shape of the space, the time and light, the characters, the props and labels, the main interaction (the one with the arrow) and how it ends, the main sound, and continuity. Built days describe what exists; planned days are a proposal to build from. Coordinates are a starting point, not a rule: frame it so it reads.

**Places across the month:** the temple (Days 1–3) · Elizabeth's house in the hill country (Day 4, then 9–15) · Mary's house in Nazareth (Days 5–8, 18, 20) · Joseph's house in Nazareth (Days 16–17) · the village square of Nazareth (Day 19) · Bethlehem (Days 21–22) · the field (Days 23–24) · the stable (Days 22 and 25).

<a id="day-1"></a>
### Day 1 · Zechariah in the temple · Luke 1:8–13
**Built and live** · `scenes/zechariah-temple` · the style reference
- **Space:** the holy place, a square room (`half: 7.4`), gold floor, gold walls carved with cherubim, palms and flowers on the two back edges.
- **Time and light:** night, dim (`ambient [.42, .37, .44]`): the lampstand's light, then the altar's red coals, then the angel.
- **Characters:** Zechariah (player) in white linen. The angel as light at the altar's right side once it appears, labelled "Angel of the Lord".
- **Props and labels:** centred stairs up to the veil ("The veil"), the golden altar ("Altar of incense"), one seven-branched lampstand ("Lampstand (menorah)"), the table of showbread ("Table of showbread").
- **Main interaction:** walk up to the altar (prop hook, reach 1.2): he burns the incense, the coals glow red, and the angel's light comes with the page of 1:11 ("Just then an angel of the Lord appeared"), once 1:8–9 has been read (1:11 is said with the burning, `cut`, so 1:8–9 reads sooner; 1:13 is said as the angel comes, so a click goes straight on). Lines 1:8–9, 1:11, 1:13. The veil has a look hook with no arrow.
- **Sound:** gold floor, lamp ambience; the incense catches (`whoosh`, then the `fire` loop); the angel (`angel`).
- **Continuity:** Day 2 is the same room.

<a id="day-2"></a>
### Day 2 · Zechariah's question · Luke 1:14–20
**Built and live** · `scenes/zechariah-question`
- **Space:** Day 1's holy place, copied.
- **Time and light:** night; the incense already burning; the angel already there.
- **Characters:** Zechariah (player) at the altar; Gabriel as light ("Gabriel").
- **Props and labels:** as Day 1: The veil, Altar of incense, Lampstand (menorah), Table of showbread.
- **Main interaction:** walk to the spot on the floor before the light (`MEET [2.05, -2.7]`, a zone of radius .6 with the arrow's tip on it). Zechariah steps onto the spot and turns to the angel; the angel speaks (1:14–17, two lines shortened with "…"), Zechariah asks (1:18), Gabriel answers (1:19–20; 1:20's "you will be silent and unable to speak"), and a small "…" over Zechariah marks his silence, with the name tags hidden while it shows.
- **Sound:** gold floor, lamp ambience, the altar's `fire` loop from the start; the angel speaks (`angel`).
- **Continuity:** Day 3 is outside the same temple.

<a id="day-3"></a>
### Day 3 · The people waiting outside · Luke 1:21–23
**Built and live** · `scenes/people-waiting`
- **Space:** the stone court before the temple, open on the left; the temple wall and its dark doorway behind three steps ("The temple").
- **Time and light:** day: near-white ambient and slanting `rays`, two small lamps on posts, and a pool of light that gathers on Zechariah.
- **Characters:** Zechariah (player) at the foot of the steps; eight people waiting, unlabelled.
- **Main interaction:** walk down to the spot before the people (zone radius .7, the arrow on it). He steps onto it, turns to them and raises his arms (`beckon`); a "..." over him comes dot by dot while the people murmur in small bubbles; then he lowers his arms. Lines 1:21 (on load), 1:22, 1:23.
- **Sound:** stone floor, breeze; the light gathers on him (`warm`); a `murmur` with each bubble over the people.
- **Continuity:** the temple of Days 1–2, from outside.

<a id="day-4"></a>
### Day 4 · Elizabeth hides herself · Luke 1:24–25
**Built and live** · `scenes/elizabeth-hides` · `ELIZABETH_HOUSE` is defined here
- **Space:** Elizabeth's house in the hill country, two rooms in 11 × 7.6 tiles: a stone-floored main room and, through a doorway in a low partition, a small inner room with an earth floor. Whitewashed plaster walls.
- **Time and light:** late afternoon: a low warm sun through a lattice window and a high small window; a lamp on a stand; a lamp in the inner room's niche.
- **Characters:** Elizabeth (player), older, in a dark red-brown robe and a pale head cloth.
- **Props and labels:** Loom, Basket of wool, Low table, Oil lamp, Chest, Storage jars, Basket of grain, Bed, Lamp in the niche; a shut wooden door.
- **Main interaction:** go through into the inner room and onto the mat (prop hook, reach .05): she kneels facing the niche, the main room's daylight fades, the niche lamp warms. Lines 1:24, 1:25.
- **Sound:** plaster floor, breeze; she kneels (`rustle`); the day goes quiet and her lamp warms (`warm`, the breeze stops, the `lamp` loop).
- **Continuity:** the house for Days 9–15.

<a id="day-5"></a>
### Day 5 · Gabriel comes to Nazareth · Luke 1:26–29
**Built and live** · `scenes/gabriel-nazareth` · `MARY_HOUSE` is defined here
- **Space:** Mary's house in Nazareth: one room of rough fieldstone with an earth floor, and its courtyard (an L of two rooms), with a gateway in the courtyard wall.
- **Time and light:** morning: sun slanting in at the small window, open sky over the courtyard, the clay oven lit.
- **Characters:** Mary (player), in a pale robe and a blue head cloth. Gabriel as light, named only once lit.
- **Props and labels:** Hand mill, Basket of grain, Storage jars, Sleeping mats, Oil lamp (in a niche); outside, Clay oven, Olive tree, Water jar, a basket of bread.
- **Main interaction:** go in to the hand mill (reach .9): she kneels and grinds (`work`, the stone turns). 2 s after she kneels the light gathers in the gateway (1 s) and comes across the courtyard in one smooth curve (4.5 s) to stop before the house; she rises and turns to him. Lines 1:26 (on load), 1:27, 1:28, 1:29.
- **Sound:** earth floor, breeze; the hand mill turns (`quern` loop); the light in the gateway (`angel`).
- **Continuity:** Mary's house for Days 6–8, 18 and 20.

<a id="day-6"></a>
### Day 6 · The name Jesus · Luke 1:30–33
**Built and live** · `scenes/name-jesus`
- **Space:** Mary's room, and a step of the courtyard.
- **Time and light:** midday, the sun steep through the window; Gabriel standing in that light by the back wall.
- **Main interaction:** go to the mat before him (reach .05) and kneel. When the page with the name is on screen, JESUS shows in small letters of light above him; the light grows warmer with "the throne of His father David". The BSB prints the name "Jesus"; the light shows it in capitals, JESUS. Lines 1:30 (on load), 1:31, 1:32, 1:33.
- **Sound:** earth floor, breeze; he speaks (`angel`); she kneels (`rustle`); the name in light (`angel`, `{ variant: 'chimes' }`); the light warms (`warm`).

<a id="day-7"></a>
### Day 7 · Mary's question · Luke 1:34–37
**Built and live** · `scenes/marys-question`
- **Space:** Mary's room only.
- **Time and light:** towards evening: the window pale, the lamp burning in its niche; Gabriel standing in the room.
- **Main interaction:** take up the lamp from the niche (reach 1): she lifts it (`t.carry('lamp')`, its light follows her hand) and turns to him, with a "?" over her while her question is read. With the angel's answer, a light far greater than her lamp fills the room. Lines 1:34, 1:35, 1:36, 1:37.
- **Sound:** earth floor, lamp ambience; she takes up the lamp (`lift`); the light overshadows her (`angel`).
- **Continuity:** Day 8 starts where this ends: evening, Mary holding the lamp.

<a id="day-8"></a>
### Day 8 · The Lord’s servant · Luke 1:38
**Built and live** · `scenes/handmaid` · copied from `scenes/gabriel-nazareth`
- **Space:** Mary's house as on Day 5, room and courtyard both (`rooms: [MARY_HOUSE.room, MARY_HOUSE.courtyard]`), so the angel can leave the way he came.
- **Time and light:** evening going into night, after Day 7: dusk ambient `[.4, .4, .56]`, the window deep blue-violet (`sky: '#7c74a0'`) with a weak evening `sun`, the oven's embers low (strength .4), `stars: 3`. Gabriel's light standing in the room by the back wall (`[-.9, -2.5]`), labelled "Gabriel".
- **Characters:** Mary (player), holding the lit lamp from load (`taken = true`, `t.carry('lamp')` in `start`, its light following `t.hand`). She starts at `[-1.6, .7]`, a little right of the card's `[-2.3, .5]`, because from there the guide arrow stood on her head on screen.
- **Props and labels:** Day 5's: Hand mill, Basket of grain, Storage jars, Sleeping mats, Clay oven, Olive tree, Water jar; "Oil lamp" only once it is back in the niche.
- **Main interaction (the arrow):** a zone of radius .6 on the spot before the niche (`[-4.2, -.95]`). On enter she is walked onto it, faces the niche and holds; the lamp goes back (`t.carry(null)`, `taken = false`) and its light eases into the niche (`warm`). She turns to Gabriel and both lines of 1:38 are said. A click or tap on the niche (its wall, or the lamp) does the same, with no arrow (`nichewall` and `lamp` hooks, `walkIn: false`).
- **Ending:** when "Then the angel left her." is on screen, his light moves out along one smooth curve (Day 5's way in, reversed): out through the doorway, across the courtyard past the oven, to the gateway, over 8 s, eased; there it fades over 2 s and its label goes with it. The room is left lit by her lamp in the niche.
- **Sound:** earth floor, lamp ambience; the lamp set down (`warm`). No sound as he departs.
- **Continuity:** follows Day 7. Day 9 leaves this house for the hill country.

<a id="day-9"></a>
### Day 9 · Into the hill country · Luke 1:39–40
**Built and live** · `scenes/hill-country` · the plaster and wood colours from `scenes/elizabeth-hides`
- **Text:**
  - "In those days Mary got ready and hurried to a town in the hill country of Judah," (1:39), on load
  - "where she entered the home of Zechariah and greeted Elizabeth." (1:40)
- **Space:** no room: the last stretch of a path up through the hill country to the door of Zechariah's house. Shape the floor as the path itself with `ground.rooms`: three or four overlapping rectangles that step up from the front right to the back left, a little wider at the top where the house stands. Pale earth (`base: 'soil'`, a limestone-dust colour) with a worn path of `stone` patches up the middle, and small terraces either side held by low dry-stone walls (`stones`). No back wall but the house.
- **The house:** Elizabeth's house of Day 4 from outside: a whitewashed plaster wall (`PLASTER '#e8dcc4'`, `WOOD '#6a4c36'`) on the back edge at the top of the path, about 6 tiles long, with a dark open doorway (a dark box with wooden posts and a lintel, as Day 3's temple door) and a lattice window whose `sky` is a dark warm colour, the room within. A water jar by the door. The doorway is labelled "House of Zechariah".
- **Time and light:** day (the text gives no hour, and haste reads as travelling by day). Near-white ambient with Day 3's slanting `rays`. One warm light just inside the doorway, off at first (`id: 'within'`).
- **Characters:** Mary (player), dressed as on Days 5–7, at the foot of the path (front right). No one else in sight: Elizabeth is within.
- **Props and labels:** two olive trees on the terraces ("Olive tree"), rocks, a bush or two, the terrace walls (unlabelled), the water jar ("Water jar").
- **Main interaction (the arrow): she greets the house at its door.** A zone of radius .6 on the threshold before the doorway, its centre under the arrow's tip. On enter: `t.walkTo` onto it; she faces the doorway and holds; a small speech bubble with a "~" over her (Day 3's murmur bubble, drawn in this scene) while 1:40 is read, with `t.quiet(true)`; the light within comes up warm across the threshold and onto her (`t.light('within', 1, 2.5)`).
- **Ending:** the bubble fades once the line has been read; she stands in the warm light of the doorway; 1:40 stays (`Infinity`).
- **Hint:** "go up to the house" (touch: "…, or tap its door").
- **Sound:** `floor: 'earth'`, `ambience: 'breeze'`; the light within comes up (`warm`).
- **Runtime needed:** none.
- **Check:** the path reads as a way up, not a square; the walk up is smooth, with no right-angle corner where the rectangles meet; the arrow on the threshold; the bubble clear of the doorway's label.
- **Continuity:** Day 10 is inside the same house, at the same moment.
- **As built:** the floor is four rectangles (`PATH`) overlapping widely, so the way up from Mary's start (`[5.5, -.3]`) to the threshold (`MEET [-5.2, 0]`) is one straight run with no corner. The house wall is at `x -6.2`, its doorway a wall opening (`fill: false`) with a dark box behind it and wooden posts; six roof-beam ends stand out along the top of the wall so it reads as a flat-roofed house. Shadows fall mostly behind things (`view: { shadowX: .25, shadowY: -.9 }`): with the default direction the wall shaded the whole top of the path into dusk. The light within and its `warm` sound come when 1:40 is on screen and she stands on the threshold. A click or tap on the doorway (`doorway` hook, no arrow, `walkIn: false`) does the same as the zone. The bubble holds until 1:40's last page has been up 3.5 s (4 s at least), then fades.

<a id="day-10"></a>
### Day 10 · Elizabeth's greeting · Luke 1:41–45
**Built and live** · `scenes/elizabeths-greeting` · copied from `scenes/elizabeth-hides` (`ELIZABETH_HOUSE`)
- **Text** (five lines, each in full):
  - "When Elizabeth heard Mary’s greeting, the baby leaped in her womb, and Elizabeth was filled with the Holy Spirit." (1:41)
  - "In a loud voice she exclaimed, “Blessed are you among women, and blessed is the fruit of your womb!" (1:42)
  - "And why am I so honored, that the mother of my Lord should come to me?" (1:43)
  - "For as soon as the sound of your greeting reached my ears, the baby in my womb leaped for joy." (1:44)
  - "Blessed is she who has believed that the Lord’s word to her will be fulfilled.”" (1:45)
- **Space:** Elizabeth's house of Day 4, the same two rooms, framed as there. One change: the outer door stands open (no `shut`) with daylight in it, because Mary has just come in.
- **Time and light:** morning: the `sun` higher than Day 4's (about `dir [.8, .9]`, a cooler white); the window and the open door bright; the niche lamp out. A warm-white light that follows Elizabeth (as Day 3's pool of light on Zechariah), off at first (`id: 'filled'`).
- **Characters:** Elizabeth (player) at the loom, dressed as on Day 4. Mary (a `person` in Day 5's colours, `pose: 'stand'`) just inside the open door, facing into the room, labelled "Mary".
- **Props and labels:** Day 4's, as there.
- **Main interaction (the arrow): she goes to meet Mary.** A zone of radius .6 about 1.2 tiles before Mary on the room side, its centre under the arrow's tip. On enter: `t.walkTo` onto it; she faces Mary and holds; lines 1:41 to 1:45 are said in turn.
- **Reveals with their pages:** when 1:41's page with "filled with the Holy Spirit" is on screen, the light on Elizabeth comes up (`t.light('filled', 1, 2)`). When 1:42 shows ("In a loud voice she exclaimed"), she raises her arms (`t.pose('beckon')`), and lowers them when 1:43 shows. Elizabeth and Mary stand clear of each other on screen: Mary to the right, Elizabeth a step to her left and nearer.
- **Ending:** 1:45 stays (`Infinity`); the light on her eases to a glow.
- **Hint:** "go to meet Mary at the door".
- **Sound:** `floor: 'plaster'` (as Day 4), `ambience: 'breeze'`; `t.sound('warm')` as the light fills her (not the angel's bloom: there is no angel here).
- **Runtime needed:** none.
- **Check:** the door open with daylight; the light and the raised arms come with their pages; nobody covered.
- **Continuity:** follows Day 9's greeting at the door. Mary stays in this house through Day 12.
- **As built:** Mary stands beside the open door rather than in it (`MARY [2.85, -3.05]`, facing 115), so the doorway's daylight shows to her right on screen; standing in it she hid it. The meeting spot is `MEET [2.3, -1.85]` (zone radius .6, the arrow's tip on it), a step before her, to her left on screen and nearer. The door is open with `beam: true` and a pale blue sky (`'#cfdce8'`) so it reads against the plaster. Both lamps are out (the niche lamp, as the card says, and the lamp on its stand, since it is morning). The light on Elizabeth (`filled`) follows her; it comes up over 2 s when 1:41's last page (the one with "filled with the Holy Spirit") is on screen, with `warm`; she raises her arms when 1:42 shows and lowers them when 1:43 shows; with 1:45 the light eases to .6 over 4 s. A figure can't be clicked in the runtime, so there is no "tap Mary" hook: on a phone you tap the spot (hint: "go to meet Mary at the door, or tap the floor before her").

<a id="day-11"></a>
### Day 11 · Mary's song · Luke 1:46–55
**Built and live** · `scenes/marys-song` · the plaster colours and the house's footprint from `scenes/elizabeth-hides`
- **Text** (ten verses as six lines; check each against `data/bsb-luke-matthew.json`):
  - "Then Mary said: “My soul magnifies the Lord, and my spirit rejoices in God my Savior!" (1:46–47)
  - "For He has looked with favor on the humble state of His servant. From now on all generations will call me blessed." (1:48)
  - "For the Mighty One has done great things for me. Holy is His name. His mercy extends to those who fear Him, from generation to generation." (1:49–50)
  - "He has performed mighty deeds with His arm; He has scattered those who are proud in the thoughts of their hearts." (1:51)
  - "He has brought down rulers from their thrones, but has exalted the humble. He has filled the hungry with good things, but has sent the rich away empty." (1:52–53)
  - "He has helped His servant Israel, remembering to be merciful, as He promised to our fathers, to Abraham and his descendants forever.”" (1:54–55)
- **Space:** the flat roof of Elizabeth's house, the same footprint as Day 4 (`[-5.5, -3.8, 5.5, 3.8]`), plastered and beaten flat (`base: 'flat'`, a pale clay colour). A low parapet all round (plaster `wall`s about .8 high, the back ones low too, so the sky shows over them). The ladder's top at the front corner (a dark hatch and the ladder's rails, built from `box`es). On the roof: figs drying on a mat (a `mat` and a `basket` filled with a fig colour), a water jar, a lamp on the parapet.
- **Time and light:** evening, the sun just down. A dusk ambient (about `[.5, .46, .6]`); a low warm afterglow from beyond the back-left parapet (`id: 'afterglow'`, orange-rose, wide, `sky: true` so it warms the sky); `stars: 3`; the lamp on the parapet lit, small.
- **Characters:** Mary (player) by the ladder's top. Elizabeth (a `person` in Day 4's colours, `pose: 'kneel'`) on a mat, facing the back-left parapet, labelled "Elizabeth".
- **Props and labels:** "Figs drying", "Water jar", "Oil lamp"; not the parapet.
- **Main interaction (the arrow): she goes to the parapet and lifts her hands.** A zone of radius .6 at the back-left parapet, a little to Elizabeth's left, its centre under the arrow's tip. On enter: `t.walkTo` onto it; she faces out over the parapet to the afterglow and raises her arms (`t.pose('beckon')`); the six lines are said in turn.
- **Reveals with their pages:** with each new page the afterglow steps down (`t.light('afterglow', …)`, from 1 to about .2 over the six lines) and the lamp warms a step, so the song goes from dusk into night as she speaks it. On the last line she lowers her arms.
- **Ending:** the last line stays; night on the roof, the lamp the only warm light.
- **Hint:** "go to the edge of the roof".
- **Sound:** `floor: 'plaster'` (a plastered roof), `ambience: 'breeze'`; no moment sound: her words are the moment, and there is no music.
- **Runtime needed:** none. (The `ladder` prop leans on a wall, which the roof doesn't have, so the ladder's top is built from boxes.)
- **Check:** Mary and Elizabeth clear of each other with her arms raised; the light steps with the pages; the long lines page cleanly at phone width.
- **As built:** the roof is `base: 'flat'` (`'#cbb894'`) on Day 4's footprint, with plaster parapets .8 high on the back edges and .6 on the front ones. The hatch is a dark patch and a flat dark box at the front corner (`[4.1, 2.5]` to `[5.1, 3.5]`), with two rails and a rung of the ladder rising out of it. Figs are small dark boxes on a mat (labelled "Figs drying") beside a basket of them. Mary starts at `[2.6, 1.2]`, a little in from the hatch, so she doesn't stand over it on screen. Elizabeth kneels at `[-3.3, .9]` facing out (180); the spot at the parapet is `[-4.6, 1.4]` (zone radius .6, the arrow's tip on it). The afterglow (`[-8.5, .5, 1.2]`, radius 10.5, strength 1.15) lights the roof but **not the sky**: with `sky: true` its glow stopped at the picture's edge in a hard rectangle. With each new page (tracked from the story box's line and page) it steps from 1 down to .2 over the six lines, and the lamp from .4 up to 1.2; on the last line she lowers her arms. Touch hint: "go to the edge of the roof, or tap the spot there". No moment sound, as the card says.

<a id="day-12"></a>
### Day 12 · Three months together · Luke 1:56
**Built and live** · `scenes/three-months` · copied from `scenes/elizabeth-hides` (`ELIZABETH_HOUSE`)
- **Text** (one verse, as two lines so the reveal can follow it):
  - "Mary stayed with Elizabeth for about three months" (1:56)
  - "and then returned home." (1:56)
- **Space:** Elizabeth's house of Day 4, both rooms, the outer door open as on Day 10.
- **Time and light:** morning to start, as Day 10. During the first line the days pass (below). It ends on a clear early morning, the door bright.
- **Characters:** Mary (player) in the main room. Elizabeth (a `person`, `pose: 'stand'`) at the loom, facing it, labelled "Elizabeth".
- **Props and labels:** Day 4's, the basket of wool with its spindle by the loom.
- **Main interaction (the arrow): she sits down to spin beside Elizabeth.** The basket of wool as a prop hook with a small reach (about .5), the arrow on it. On fire: `t.walkTo` the spot beside it, a little to Elizabeth's left; she faces the basket and works (`t.pose('work')`); the first line is said.
- **Reveal, the days pass:** while "Mary stayed with Elizabeth for about three months" is on screen, the light goes from day to night and back three times, slowly (about 3 s each): the window's daylight down and the niche lamp up, then back. Under reduced motion there is no cycling: one slow fade to evening and back.
- **Ending:** when "and then returned home." shows, Mary rises (`t.pose(null)`) and turns to the open door, and the light in the doorway brightens (a light just outside it). She can walk out to it; nothing else fires.
- **Hint:** "sit and spin with Elizabeth" (touch: "…, or tap the basket of wool").
- **Sound:** `floor: 'plaster'`, `ambience: 'breeze'`; she sits down to the work (`rustle`). No spinning sound (that would be new in `sound.js`).
- **Runtime needed:** none.
- **Check:** three clear days, not a flicker, and nothing flashes; the door's light comes with the second line.
- **Continuity:** her leaving ends Mary's stay; Days 13–15 are in this house without her.
- **As built:** the door open as on Day 10 (`beam: true`, pale blue sky). To let the light go from day to night, the ambient is a night one (`[.44, .43, .52]`) and the day is a broad soft light over the house (`id: 'day'`) that fades with the windows' and the door's sunlight; the niche lamp and the lamp on its stand go up as they go down. Elizabeth stands at `[0, -2.9]`, a little right along the loom, and the basket of wool is moved beside the loom on her left (`[-.95, -2.65]`): at the card's place, and with her in front of the loom, the basket and its arrow were hidden behind her. Its hook's reach is .65, not .5: a tap stops half a tile short of a solid thing, which is just outside .5, so the tap never fired. Mary kneels to work at `[-.75, -1.85]`, facing the basket, with `rustle`. The first line is held 11 s; the three days are smooth cosine cycles of 3.2 s each (no flashing), the second line comes after them; under reduced motion one slow fade to evening (60%) and back. With the second line she rises, faces the door, and a light just outside it comes up over 2.5 s. The window and door openings themselves stay pale through the nights: the runtime can't change an opening's sky colour.

<a id="day-13"></a>
### Day 13 · John is born · Luke 1:57–58
**Built and live** · `scenes/john-is-born` · copied from `scenes/elizabeth-hides` (`ELIZABETH_HOUSE`)
- **Text:** "When the time came for Elizabeth to have her child, she gave birth to a son." (1:57) "Her neighbors and relatives heard that the Lord had shown her great mercy, and they rejoiced with her." (1:58)
- **Space:** Elizabeth's house, with the inner room at its heart: the bed, and the child swaddled beside her.
- **Time and light:** night, lamps lit: the niche lamp, the lamp on its stand, and the lamps the neighbours bring.
- **Characters:** a neighbour (player), come from the next house. Elizabeth (`person`, `pose: 'kneel'`) by the bed with the child; a few neighbours and cousins standing in the main room, unlabelled.
- **Main interaction:** the neighbour carries a lit lamp in (`t.carry('lamp')` from load) and sets it on the low table (a small zone before the table): the room warms with one more light, and the lines.
- **Sound:** plaster floor, lamp ambience; the room warms (`warm`).
- **Runtime needed:** a swaddled child outside a manger (a small `child` prop, made from the manger's child). That is a `props.js` change: build it on a branch for Caleb before the day.
- **As built:** there is no `child` prop yet (the runtime change wasn't made), so the child is made in `scene.js` from props that exist: a small rolled `mat` in pale cloth with darker bands (labelled "The child") and a small skin-coloured `box` for the head. Swap it for the `child` prop once Caleb has one. The outer door is open on the night (no `beam`, `sky: '#2c2e46'` on both outer walls); ambient `[.38, .37, .5]`, `stars: 0`. Elizabeth kneels at `[-3.1, -2.0]` by the foot of the bed, facing 142, with the child on the mat at `[-4.0, -1.3]`, to her left on screen (behind her, as first placed, it was hidden). Three neighbours stand in the main room (`[.35, -2.85]`, `[-.75, -.65]`, `[.25, 1.6]`), unlabelled; the lamps they brought are one on the chest and one on the floor among them. The neighbour (player, an olive robe and pale head cloth) starts just in at the door (`[3.7, -2.9]`) with the lamp in her hand (`t.carry('lamp')` in `start`, its light following `t.hand`). The spot is `SET [.85, -1.15]`, behind the table (zone radius .6, the arrow's tip on it): at the card's front side, and further right, the lamp stand's post stood in front of her on screen. On enter she is walked onto it and faces the table; after .8 s the lamp is on the table (`t.carry(null)`, a `movable` lamp there shows, its light eases onto it over .5 s), `warm`, and a broad warm light (`warmth`) comes up over 2.5 s. Then she turns to Elizabeth and 1:57 and 1:58 are said, 1:58 staying (`Infinity`). A click or tap on the table does the same (`table` hook, no arrow, `walkIn: false`). Hint: "set your lamp on the low table" (touch: "…, or tap the table").

<a id="day-14"></a>
### Day 14 · "His name is John" · Luke 1:59–66
**Built and live** · `scenes/his-name-is-john` · copied from `scenes/elizabeth-hides` (`ELIZABETH_HOUSE`), framed on the main room
- **Text:** 1:59–64 in full or shortened with "…"; 1:65–66 shortened. Leave out nothing that changes the meaning. 1:59: "On the eighth day, when they came to circumcise the child, they were going to name him after his father Zechariah."
- **Space:** Elizabeth's house, the main room, the door open, neighbours inside.
- **Time and light:** the eighth day, by day.
- **Characters:** Zechariah (player), silent since Day 2. Elizabeth (`person`) with the child; neighbours, unlabelled.
- **Main interaction:** writing. He goes to the low table where the writing tablet lies (a small wooden board built from a `box`, labelled "Writing table"), kneels and writes (`t.pose('work')`). When the page with "“His name is John.”" (1:63) is on screen, HIS NAME IS JOHN shows on the tablet in small pixel letters (as Day 6's name in light, but dark on wood).
- **Ending:** "Immediately Zechariah’s mouth was opened" (1:64): he rises and raises his arms (`beckon`), praising God. Days 2–3's "…" is gone for good.
- **Sound:** plaster floor, breeze; the neighbours' `murmur` as they make signs to his father.
- **Runtime needed:** none.
- **As built:** the text is 1:59 on load, then 1:60, 1:61, 1:62, 1:63 and 1:64 in full, and 1:65–66 as one line with 1:65 shortened ("All their neighbors were filled with awe, … And all who heard this wondered …"), staying (`Infinity`). The house is framed on the main room alone (`rooms: [[-1.5, -3.8, 5.5, 3.8]]`): the partition to the inner room stands as the left wall, full height, with its doorway dim (`sky: '#5a4a3c'`); the outer door is open with `beam: true` as on Day 10, the lamps out, the storage jars moved to the left wall. The low table is bare (`things: false`), and the tablet is a small wooden `box` in its middle (`[1.22, .1]`), labelled "Writing tablet" (the card's "Writing table" read as a slip); in the middle it is in reach (.95) from every side of the table. Elizabeth kneels on a mat at `[4.0, .2]` with the child (made as on Day 13: a rolled `mat` and a small head) beside her at `[3.7, 1.2]`; three neighbours stand round the room, unlabelled. Zechariah (Day 3's white and blue) starts at the front, `[3.0, 2.9]`, so the walking keys don't sit on the table's arrow. On the guide he goes round the table by its corners (a straight walk stuck on its corner) to `WRITE [1.22, -.98]` behind it and turns to Elizabeth; then 1:60–1:62 are said, and with 1:62 three small "~" bubbles come over the neighbours in turn, each with `murmur` (Day 3's). With 1:63 he turns to the tablet, kneels and works (`t.pose('work')`, `rustle`); once the page with "His name is John" is on screen, HIS NAME IS JOHN is written letter by letter in dark pixel letters on a wooden board drawn just over the tablet (the board on the table is too small to carry letters at the scene's scale); all at once under reduced motion; it goes when the line is done. With 1:64 he rises, turns to Elizabeth and lifts his arms (`beckon`). Name tags are hidden while the bubbles or the words show. Hint: "go to the writing tablet on the table" (touch: "go to the writing tablet, or tap it").

<a id="day-15"></a>
### Day 15 · Zechariah's song · Luke 1:67–80
**Built and live** · `scenes/zechariahs-song` · Elizabeth's house from outside, its plaster and wood from `scenes/elizabeth-hides`
- **Text:** fourteen verses as six or seven lines: keep 1:68, 1:76, 1:78–79 and 1:80, and shorten the rest with "…". 1:67: "Then his father Zechariah was filled with the Holy Spirit and prophesied:"
- **Space:** the courtyard before Elizabeth's house, facing east over the hills.
- **Time and light:** the end of the night: dark, one lamp. When "the Dawn will visit us from on high" (1:78) is on screen, dawn comes: a light low in the east (`sky: true`) rises over the courtyard.
- **Characters:** Zechariah (player) with a lit lamp (`t.carry('lamp')`). Elizabeth (`person`) with the child in the doorway.
- **Main interaction:** setting the lamp down. He walks out to the courtyard wall facing east and sets the lamp on it (`t.carry(null)`, and a `movable` lamp there shows); the song begins; the dawn comes with its page and outshines the lamp.
- **Ending:** 1:80 stays: the child grows and lives in the wilderness.
- **Sound:** earth floor, `wind` (a hillside at night); the dawn comes (`warm`).
- **Runtime needed:** none, unless Elizabeth holds the child (Day 13's `child` prop).
- **As built:** seven lines: 1:67; 1:68; 1:69, 1:72 and 1:74–75 as one line shortened with "…"; 1:76–77 in full; 1:78; 1:79; 1:80, staying (`Infinity`). The courtyard is one floor of earth (`rooms: [[-4.6, -3.6, 3.8, 3.6]]`) with a worn way of flat stones; the house's plaster wall stands on the back-left edge, its door open on a lamp within, a small window, the roof-beam ends, and a ladder up to the roof (Day 11's, labelled "Ladder to the roof"); the low east wall of fieldstone (`rubble`, 1 high) runs along the back-right edge; a cold clay oven, a water jar and an olive tree in the courtyard. Night: ambient `[.3, .32, .52]`, `stars: 3`. Elizabeth can't hold the child (a `person` has no such pose), so she kneels on a mat at the door with the child (made as on Day 13) lying beside her. Zechariah (Day 3's white and blue) starts just out of the door with the lit lamp in his hand (`t.carry('lamp')`, its light following `t.hand`). The spot is `SET [.7, -2.75]` (zone radius .6, the arrow's tip on it): he is walked onto it, faces the wall, and after .8 s the lamp is on the wall (`t.carry(null)`, a `movable` lamp there shows, its light eases onto it), and the song begins. With "And you, child" he turns to the child; once the page with "the Dawn will visit us from on high" is on screen, dawn comes over 7 s (`warm`): a glow low in the east on the sky beyond the house's corner (`sky: true`, radius 3.6, so it stays inside the picture: a larger one stopped in a hard edge at the picture's side), rising a little as it comes, and a broad warm light over the courtyard; his lamp and the lamp within dim to about half. He turns to the dawn. Under reduced motion the dawn comes at once. Hint: "set your lamp on the east wall" (touch: "…, or tap the ground before it").

<a id="day-16"></a>
### Day 16 · Joseph considers · Matthew 1:18–19
**Built and live** · `scenes/joseph-considers` · `JOSEPH_HOUSE` is defined here
- **Text:** 1:18, 1:19.
- **Space:** Joseph's house and workshop: a fieldstone room like Mary's but larger and rougher, and beside it an open-fronted work area under a roof of beams (no front wall), with a plank floor (`deck`). A workbench built from `box`es, beams and boards stacked against the wall, a pale patch of shavings, a ladder, a lamp on a post. Distinct from Mary's house: timber everywhere.
- **Time and light:** night: one lamp at the bench, the rest dark.
- **Characters:** Joseph (player), in a working man's robe, browner and plainer than the priests'.
- **Main interaction:** working at a task. He goes to the bench and works (`t.pose('work')`) while 1:18 is read; when 1:19 shows ("he resolved to divorce her quietly"), he stops (`t.pose(null)`) and stands still (`t.hold`), and the lamp burns lower.
- **Sound:** `floor: 'wood'`, `ambience: 'lamp'`.
- **Runtime needed:** none.
- **Continuity:** the same house on Day 17.
- **As built:** two floors in an L of rooms: the room (`[-5.5, -3.5, -.5, 2.5]`, earth, `soil`) and the work area beside it (`[-.5, -3.5, 4.6, 2.1]`, planks, `deck`), with a pale patch of shavings under the bench. Rough fieldstone (`rubble`, `'#9a8c76'`, darker than Mary's) full height on the back edges, a small dark window and a niche with its lamp out; the walls between the room and the work area and on the room's near side are low, with a doorway through (y -2.2 to -.8). The work area has no front wall; its roof of beams shows only as five beam ends set in the top of the back wall (drawn whole, the roof would hide the bench from this camera). A low workbench (a `box` .55 high with a lighter board on it, "Workbench"), beams and boards stacked against the back wall at the right ("Beams and boards") and lying along the far side, a ladder ("Ladder"), and the one lamp on a post at the bench's left end (`[.7, -2.95]`; nearer the doorway it stood in the way to the bench). In the room: a sleeping mat ("Sleeping mat"), storage jars, a basket of grain. Night: ambient `[.33, .33, .5]`, `stars: 2`, the lamp radius 6, strength 1.5. Joseph (`robe '#7a6046'`, mantle `'#bca47c'`) starts in the room at `[-2.6, .6]`. The guide is the bench (prop hook, reach .7): he is walked to `WORK [2.05, -1.75]`, kneels facing the bench and works (`t.pose('work')`, `rustle`), and 1:18 is read. When 1:19 is on screen he rises (`t.pose(null)`), stays facing the bench and holds still (`t.hold(6)`), and the lamp burns down to half over 6 s (at once under reduced motion). 1:19 stays. Hint: "go to the workbench" (touch: "…, or tap it").

<a id="day-17"></a>
### Day 17 · Joseph's dream · Matthew 1:20–21
**Built and live** · `scenes/josephs-dream` · copied from `scenes/joseph-considers` (`JOSEPH_HOUSE`)
- **Text:** 1:20, 1:21. The name JESUS comes with its page, as on Day 6.
- **Space:** Joseph's room: his sleeping mat, a lamp in a niche.
- **Time and light:** late night.
- **Characters:** Joseph (player). The angel of the Lord as light, in the dream.
- **Main interaction:** putting out the lamp. He goes to the lamp in its niche and puts it out (`lit: false`, its light fading to nothing), then kneels on his mat. In the dark the angel's light comes beside him (`t.sound('angel')`), and the lines.
- **Sound:** earth floor, lamp ambience (stopped with the lamp); he kneels (`rustle`); the angel (`angel`).
- **Runtime needed:** none (a lying-down pose would be new; kneeling on the mat does).
- **As built:** Joseph's room alone (`rooms: [JOSEPH_HOUSE.room]`), Day 16's house block copied whole: the back wall cut at the room's corner, the doorway in the low wall leading out to the dark; no patches (the work area isn't in the picture). Late night: ambient `[.27, .28, .45]`, `stars: 2` as Day 16. The one lamp burns in the niche (`movable`, labelled "Oil lamp"; its light `niche`, radius 5.5, strength 1.35). Joseph starts by the doorway (`[-1.6, -.3]`). The guide is the niche lamp (prop hook, reach .95: he stops three quarters of a tile short of the wall, so a smaller reach never fires): he is walked to `[-4.62, -1.15]` before it, faces it, the flame goes (`lit: false`) and its light fades to nothing over 1.6 s (at once under reduced motion), and the lamp ambience stops with it (`t.loop('lamp', false)`). He then walks to the middle of his mat (`[-4.3, .75]`), kneels facing the angel's place, `rustle`, and 1:20 and 1:21 are said, 1:21 staying (`Infinity`). With 1:20 on screen ("an angel of the Lord appeared to him in a dream" is on its first page) the angel's light comes beside him at `[-2.85, -.45]` over 2.5 s, with `angel`, labelled "Angel of the Lord". Once the page of 1:21 with "Jesus" is on screen, JESUS shows in small letters of light above the angel (Day 6's, with the chimes) and the light brightens; it goes with that page. Name tags are hidden while he kneels (the mat's tag sat on him) and under the name in light. Putting out a lamp has no sound of its own (`sound.js` has none), so the moment's sounds are the lamp's crackle stopping, `rustle` and the angel. Hint: "put out the lamp in the niche" (touch: "…, or tap it").

<a id="day-18"></a>
### Day 18 · Immanuel · Matthew 1:22–25
**Built and live** · `scenes/emmanuel` · a lane in Nazareth between Joseph's house and Mary's; the stone from `scenes/joseph-considers`, the courtyard wall from `scenes/gabriel-nazareth`
- **Text:** 1:22–23, 1:24, 1:25 (as written, respectfully).
- **Space:** a short lane between houses: Joseph's door at one end, and at the other Mary's courtyard wall and gateway (Day 5's, from outside).
- **Time and light:** morning after the dream, clear daylight.
- **Characters:** Joseph (player) at his own door. Mary (`person`) in her gateway.
- **Main interaction:** Joseph walks the lane, which curves, to Mary's gateway and stops before her. When the page with "God with us" is on screen, GOD WITH US shows for a moment in light over the gateway (as Day 6).
- **Sound:** earth floor.
- **Runtime needed:** none.
- **As built:** three lines: 1:22–23 as one line in full, 1:24, and 1:25, staying (`Infinity`). The lane is three overlapping stretches (`LANE`) stepping from Joseph's door at the back right, past a neighbour's house where it turns, to Mary's courtyard wall at the back left, so the way round is a bend and not a corridor. Joseph's house is a full-height wall of Day 16's stone and timber along the back edge, with his door, a small dark window, beam ends and a water jar ("Water jar"); the neighbour's house has a shut door; Mary's courtyard wall is Day 5's (`'#b0a288'`, 1.5 high, `rubble`), its gateway open on the courtyard's daylight, with the olive tree ("Olive tree") showing over the wall. Morning: Day 3's daylight (`ambient [.93, .9, .84]`, `rays`), shadows behind things as Day 9. Mary (a `person` in Day 5's colours, labelled "Mary") stands in her gateway (`[-5.05, .8]`). Joseph starts just out of his door (`[3.95, -2.75]`). The spot before her is `MEET [-4.0, -.25]` (zone radius .6, the arrow's tip on it), a step to her right on screen: straight before her he covered her. On enter he is walked onto it, faces her and holds, and the lines are said. Once the last page of 1:22–23 (the one with "God with us") is on screen, GOD WITH US shows in small letters of light over the gateway (Day 6's way, the words drawn in this scene) with a soft light there (`gate`) and `warm`; both go with that page. Name tags are hidden while the words show. No angel sound: no angel is in this scene. Hint: "walk the lane to Mary’s gateway" (touch: "…, or tap the spot before her"). Titled "Immanuel", the BSB's spelling (Caleb, 3 Dec 2026: "Immanuel (match the BSB)"); the scene folder keeps its first name, `scenes/emmanuel`, so its old address still redirects.

<a id="day-19"></a>
### Day 19 · The decree of Caesar Augustus · Luke 2:1–3
**Built and live** · `scenes/decree` · the village square of Nazareth, a new place
- **Text:** 2:1, 2:2, 2:3.
- **Space:** a small open square between houses: a public notice board on posts (built from `box`es) with the decree, the walls of houses round two sides, a few people, unlabelled.
- **Time and light:** day.
- **Characters:** Mary (player); Joseph (`person`) by their bundles.
- **Main interaction:** she comes up the road into the square and walks into the middle of the crowd, where the herald's reading begins; when 2:3 shows ("everyone went to his own town to register"), the people murmur and she turns south, to the road out of the square.
- **Sound:** stone floor.
- **Runtime needed:** none.
- **As built (first version, replaced):** a square of worn paving (`base: 'stone'`, `SQUARE [-4.6, -4.2, 4.4, 3.4]`) and the road out of it to the south, a strip of beaten earth running off the front left (`ROAD`). Fieldstone houses on the two back edges, full height, with doors (open and dark, or shut), small windows and beam ends; an olive tree in the back corner ("Olive tree"), a water jar by a door ("Water jar"), a jar and a basket by the left-hand house, a low stone bench by the wall. Day: Day 3's daylight and `rays`, shadows behind things as Day 9. The notice stands on two wooden posts in the square, facing into it: a board with a pale sheet and four lines of dark writing on it, labelled "The decree". Four townspeople stand about the square, unlabelled, each in their own colours. Joseph (Day 16's robe) starts at the front right (`[2.6, 1.9]`). The guide is the notice (prop hook, reach .8): he is walked to `READ [1.0, -1.72]` before it, faces it and holds; 2:1, 2:2 and 2:3 are said, 2:3 staying (`Infinity`). The card's "dialogue beat" is the people's murmur: when 2:3 is on screen, small "~" bubbles come over three of the people in turn, each with `murmur` (Day 14's), and he turns south, to the road out of the square. Name tags are hidden while the bubbles show. Hint: "go and read the notice" (touch: "…, or tap it").
- **As built (second version, 3 Dec 2026, replaced):** the decree is proclaimed. The square is as before (paving, the two fieldstone houses, the olive tree, the road of beaten earth running out to the south at the front left), without the notice board or the bench. A low stone step stands against the back wall, and on it the herald, a Roman soldier with a scroll ("Herald"); three foot soldiers stand near him ("Roman soldier"). All four are a new `soldier` prop in `props.js`: a short red tunic with the legs below it, a helmet with a red crest, a long curved red shield with a brass boss and a spear (the herald has neither, both hands before him holding a scroll that opens as far as `open`, 0 to 1). Five townspeople stand turned to the herald, unlabelled. Joseph (Day 16's robe) starts among them (`[-.6, -.4]`), and Mary (Day 5's colours, "Mary") stands at the edge of the crowd by the road, beside their bundles for the road: a cloth bundle tied with cord ("Bundles for the road"), a bedroll and a water jar. Once Joseph first moves (a key, a click or a tap), a horn calls (`horn`, a new short 8-bit call in `sound.js`, three notes rising, quiet, on the scene moments' channel), and 1.6 s later the herald unrolls the scroll and 2:1, 2:2 and 2:3 are said, 2:3 staying (`Infinity`). The scroll stays open while 2:1 and 2:2 are on screen and rolls up when 2:3 is; with 2:3 small "~" bubbles come over three of the people in turn, each with `murmur`. The guide is the bundles (prop hook, reach .75): he is walked to `TIE [1.45, 1.85]`, kneels and ties them (`work`, `rustle`); once the reading is done he rises and turns to the road south beside her. Name tags are hidden under the bubbles and while he kneels at the bundles. Under reduced motion the scroll opens and closes at once. Hint: "go to Mary and the bundles for the road" (touch: "…, or tap them"). Caleb's words for it (3 Dec 2026): "what if the scene introduces a roman soldier reading from a scroll. maybe some foot soldiers nearby."
- **As built (third version, 8 Dec 2026, after Caleb: "having the lady walk to a basket, sit, and work seems odd" and "instead have the lady start at the path and walk to the center of the group to trigger the story"):** no tying of bundles: the walk into the crowd is the moment. The square, the herald on his step, the three foot soldiers, the five townspeople and the scroll are as in the second version. Joseph (Day 16's robe) starts on the road of beaten earth at the front left (`START [-.5, 4.6]`), facing up it into the square. The guide is the open middle of the crowd, between the townspeople and the soldiers (`CENTRE [-.6, -.4]`, zone radius .6, the arrow's tip on it). Walking in, or a tap on the spot, walks him onto it; he faces the herald and stands, a horn calls (`horn`), and 1.6 s later the herald unrolls the scroll and 2:1, 2:2 and 2:3 are said, 2:3 staying (`Infinity`). Nothing plays and no story comes before he reaches the spot. The scroll is open while 2:1 and 2:2 are on screen and rolls up when 2:3 is; with 2:3 the "~" bubbles come over three of the people in turn, each with `murmur`, and 1.5 s after it he turns south, to the road. Mary ("Mary") stands at the edge of the crowd by the road (`[.3, 1.95]`, moved right so the way up the road is clear), beside their bundles for the road (still there and labelled, no longer the guide). Name tags are hidden under the bubbles. Hint: "walk into the middle of the crowd" (touch: "…, or tap the spot"). Then, the same day, Caleb: "Mary instead": Mary (Day 5's colours) is the one who walks in, as above, and Joseph (Day 16's robe, a still `person` labelled "Joseph") stands where Mary stood, at the edge of the crowd by the road (`JOSEPH_AT [.3, 1.95]`) beside the bundles, turned to the herald, clear of the road and her way in. The share image shows Mary in the middle of the crowd as the herald reads.

<a id="day-20"></a>
### Day 20 · Leaving Nazareth · Luke 2:4–5
**Built and live** · `scenes/leaving-nazareth` · copied from `scenes/gabriel-nazareth` (`MARY_HOUSE`'s courtyard and gateway)
- **Text:** 2:4, 2:5.
- **Space:** the courtyard and gateway of Mary's house, and the start of the road beyond.
- **Time and light:** early morning, the oven cold.
- **Characters:** Joseph (player). Mary (`person`) by the gateway, "expecting a child" (no more shown than a robe).
- **Main interaction:** making ready: Joseph lifts the bundles (a zone at the bundles by the house), then goes out through the gateway onto the road.
- **Taste, for Caleb:** a donkey is the custom but isn't in the text (Day 25's stable has one). Leave it out unless Caleb says so.
- **Sound:** earth floor.
- **Runtime needed:** none.
- **As built:** two lines, 2:4 and 2:5, 2:5 staying (`Infinity`); none on load. Framed on the courtyard and the road beyond it (`rooms: [courtyard, BEYOND]`), not the room: the room's low near wall stands as the house's outer wall, full height (2.6), seen from the courtyard, its door open on a lamp burning inside, a small window and the roof's beam ends. Day 5's courtyard wall and gateway as there (1.5 high); beyond the gateway the start of the road, a strip of paler earth (`ROAD`) running up into the hills over rough ground with a couple of bushes and rocks. Early morning, before sunrise: ambient `[.68, .67, .76]`, a broad cool light over the courtyard, the clay oven cold (`lit: false`, no oven light), and the first light low over the far end of the road (`dawn`, `sky: true`, radius 3.4, so its glow stays inside the picture; a larger one stopped in a hard edge). Day 5's olive tree is moved a little into the corner (`[6.15, -3.0]`, scale .55): at Day 5's place it hid the gateway from this framing. Mary (Day 5's colours, "Mary") waits on the road just beyond the gateway (`[2.75, -6.0]`), turned to it. Joseph (Day 16's robe) carries a traveller's staff, ready for the road, and starts by the oven (`[3.7, 2.5]`). The bundles lie by the house door (`[1.65, .45]`), labelled "Bundles for the road". **They are built from small round pieces** (unlit `movable` lamps in cloth colours, 15 of them): a `box` or a `mat` is baked once and can't be taken away, and a movable lamp can (`taken`), so the bundles go from the ground when he lifts them. **The runtime can't put a load on the player**, so he is not seen carrying them: they go as he rises. The guide is a zone at `LIFT [2.4, -.1]` (radius .55, the arrow's tip on it), beside the bundles on screen so he doesn't cover them; a click or tap on the bundles does the same, with no arrow. On enter he is walked onto it, faces the bundles, kneels and works (`work`, `rustle`) for 2.6 s; then the bundles go, he rises (`lift`) and 2:4 is said; he walks out through the gateway and up the road to her side (`BESIDE [3.6, -6.3]`) along one smooth curve (a spline of short `walkTo` steps), and there turns up the road towards Judea and 2:5 is said. Name tags are hidden while he kneels. Hint: "take up the bundles by the house door" (touch: "…, or tap them"). No donkey, as the card says.
- **Changes against the card:** the room is left out of the picture (the card names only the courtyard, gateway and road); the olive tree moved into the corner; the bundles are taken up but not seen carried (the runtime); Mary waits on the road just beyond the gateway rather than in it, so Joseph comes out to her; Joseph has a staff; the sounds are `rustle` and `lift` besides the earth floor (the card names only the floor), with a `breeze` ambience.

<a id="day-21"></a>
### Day 21 · Arriving in Bethlehem · Luke 2:6
**Built and live** · `scenes/arriving-bethlehem` · a new place: Bethlehem, its gate and a street
- **Text:** 2:6.
- **Space:** the gate of a small hill town and the street inside it, crowded with travellers come for the census (unlabelled).
- **Time and light:** evening: lamps in doorways and windows, the first stars.
- **Characters:** Joseph (player); Mary (`person`) waiting by the gate.
- **Main interaction:** a walk with a turn: Joseph goes up the street looking for lodging, past lit doorways full of people; the arrow is at the far end of the street, where Day 22's house stands.
- **Sound:** stone floor.
- **Runtime needed:** none.
- **As built:** one line, 2:6, said once he reaches the far house and staying (`Infinity`); none on load. The street is two overlapping stretches (`STREET_IN` along x from the gate, `STREET_UP` turning up to the far end), so the way up has one turn and isn't a square, paved (`base: 'stone'`), worn darker where people walk, with beaten earth outside the gate. The town gate is two tall stone posts (one labelled "Town gate") with a stretch of town wall either side, at the front right. Fieldstone houses stand full height on the back edges of both stretches, with beam ends; three doorways stand open and lamplit (a warm `sky`, and a lamp light spilling onto the street before each), two windows lit, one door shut; the near sides are low walls (.6) so you can see in. The house at the far end (Day 22's) is a paler wall across the street with its door and an oil lamp on a post beside it ("Oil lamp"). Evening: ambient `[.47, .48, .62]`, `stars: 3`, the last of the dusk over the gate. Five people stand in and before the doorways and two travellers with their bundles in the street, unlabelled. Mary (Day 5's colours, "Mary") waits just inside the gate; Joseph (Day 16's robe, with a staff for the road, as on Day 20) starts beside her (`[5.8, .45]`). As he passes each of the three crowded doorways (within 1.2 tiles, once he has moved), a small "~" bubble comes over one of the people there, with `murmur` (Day 19's bubbles); name tags are hidden while one shows. The guide is a zone before the far house's door (`GOAL [-1.15, -5.55]`, radius .6, the arrow's tip on it): on enter he is walked onto it and faces the door, the lamp by it burns brighter (strength .7 to 1.5 over 2.5 s, `warm`), and 2:6 is said. Hint: "go up the street, looking for lodging" (touch: "…, or tap its far end").
- **Changes against the card:** the people in the doorways murmur as he passes (the card has them only standing there); the far house's lamp brightening is the ending (the card names only where the arrow is); the ambience is `breeze` and the moment sounds `murmur` and `warm` besides the stone floor; Joseph carries his staff, as from Day 20.

<a id="day-22"></a>
### Day 22 · No room in the inn · Luke 2:7
**Built and live** · `scenes/no-room` · a house in Bethlehem: its guest room, and the lower room of Day 25's stable
- **Text:** 2:7, ending on "because there was no room for them in the inn."
- **Space:** a house of two levels shown as two rooms: the guest room (the inn), crowded and lamplit; and the lower room with mangers and straw, the stable of Day 25.
- **Time and light:** night.
- **Characters:** Joseph (player); the guests, unlabelled.
- **Main interaction:** a dialogue beat at the guest room's door: there is no room; then the lamp in the lower room is lit and its light comes up.
- **Sound:** stone floor; lamp ambience.
- **Continuity:** build the lower room to match Day 25's stable.
- **As built:** 2:7 in full, as two lines so the reveal can follow it: "And she gave birth … laid Him in a manger," and "because there was no room for them in the inn.", the second staying (`Infinity`). Two rooms side by side (`GUEST [-6.2, -4.2, -1.2, 1.4]`, `LOWER [-1.2, -4.2, 4.8, 2.6]`). The guest room, at the back left, is plastered (Day 4's style, a warmer colour), with a lamp in a niche and one on a stand, both lit, a small window on the night, four mats and six guests (four kneeling on their mats, two standing), unlabelled; it is "up a step": its doorway in the low partition (1.1) has a stone step in it. The lower room, at the front right, is Day 25's stable: board walls (the outer door open on the night), the eaves' beam, straw, a hay bale, the oil lamp on its post ("Oil lamp", unlit: a `movable` lamp with `lit: false`), the manger with the child ("The manger", along x, as Day 25), Mary kneeling in prayer by it ("Mary", Day 25's pose), an ox lying ("Ox"), a donkey ("Donkey") and a sheep. Night: ambient `[.3, .3, .46]`, `stars: 2`. Joseph (Day 16's robe, with his staff) starts just in at the outer door. The guide is a zone at the guest room's door (`AT_DOOR [-.5, -1.85]`, radius .55, the arrow's tip on it): he is walked onto it and looks in; two of the guests answer in turn with a "~" bubble and `murmur` (Day 19's bubbles), the name tags hidden while they show: there is no room. He turns away and walks to the lamp along one smooth curve (`LIGHT_IT [-.5, -3.0]`, beside the lamp on screen so he doesn't cover it), lights it (`lit: true`, its light up over 2.5 s, `warm`), and the verse is said. Once the page with "laid Him in a manger" is on screen, the light at the manger warms (Day 25's `manger` light) and he turns to it. Hint: "go to the guest room’s door" (touch: "…, or tap the floor before it").
- **Changes against the card:** Joseph lights the lower room's lamp himself (the card says only that it is lit); Mary and the child in the manger are in the lower room from the start, in the dark (a figure can't appear in the runtime), and the light at the manger warms with its page; the guests' "no room" is shown as their murmured answer, no words; the floor sounds `stone` as the card says, though the lower room is straw on earth as on Day 25.

<a id="day-23"></a>
### Day 23 · Keeping watch by night · Luke 2:8
**Built and live** · `scenes/keeping-watch` · copied from `scenes/shepherds-field` (Day 24's field)
- **Text:** 2:8.
- **Space:** Day 24's field, the same place, before the glory.
- **Time and light:** night: the fire low, starlight.
- **Characters:** a shepherd (player, with a staff); Day 24's two shepherds and the sheep.
- **Main interaction:** tending the fire. The shepherd kneels at the fire and feeds it (`t.pose('work')`); it catches (`t.sound('whoosh')`, `t.loop('fire')`) and its light grows out to the sheep. Then the quiet watch.
- **Sound:** `floor: 'grass'`, `ambience: 'wind'`; the `whoosh` and the `fire` loop.
- **Runtime needed:** none.
- **As built:** one line, 2:8, said as the fire catches and staying (`Infinity`); none on load. Day 24's field copied whole: the same grass, sheepfold ("Sheepfold"), olive tree ("Olive tree"), rocks and bushes, the fire ("Fire") at `[2.5, -2]`, the two shepherds ("Shepherd") and the eight sheep in the same places, and the shepherd (player, with his staff) at Day 24's start. No angel, no glory. Night: ambient `[.28, .34, .6]`, `stars: 9`. The fire has burned low: its light is a small glow (`embers`, radius 2.2, strength .8). **The flame itself can't be made low**: the `fire` prop always draws the same flickering flame, so "low" is its light only. The guide is the fire (prop hook, reach .95): he is walked to `FEED [1.62, -1.45]`, beside it on screen, kneels facing it and works (`work`, `rustle`); 1.8 s later it catches (`whoosh`, then the `fire` loop) and its light grows out over the flock over 3.5 s (`fire`, radius 6.6, strength 1.35, at once under reduced motion), and 2:8 is said; 2.6 s later he rises and turns to the sheep to keep watch. The fire's name tag is hidden while he kneels. Hint: "tend the fire" (touch: "…, or tap it").
- **Changes against the card:** the flame is drawn at its full size throughout (the runtime); the fire's light, not the flame, is what grows; he rises at the end to stand watch facing the flock.

<a id="day-24"></a>
### Day 24 · The shepherds · Luke 2:8–14
**Built and live** · `scenes/shepherds-field`
- **Space:** a hillside field, a full square of grass (open country, so no walls), a low stone fold along the back.
- **Time and light:** night, the shepherds' fire; then the angel's light and the glory round about; then the host, a soft light high in the sky.
- **Characters:** a shepherd (player, with a staff); two shepherds by the fire ("Shepherd"); eight sheep, unlabelled. The angel of the Lord as a light of a man's height, standing in the field to the left (`[-3.1, .5]`), labelled "Angel of the Lord" once it comes.
- **Props and labels:** Fire, Olive tree, Sheepfold.
- **Main interaction:** walk to the middle of the field (a zone of radius .6 with the arrow's tip on it; a tap on the sky walks you there). The shepherd steps onto the spot; the angel's light comes and the glory shines round about with the page of 2:9 ("an angel of the Lord stood before them"), once 2:8 has been read (2:9 is said with `cut`, so 2:8 reads its last page sooner); he turns to it and kneels, terrified. Lines 2:8 (on load), 2:9, 2:10, 2:11, 2:12, 2:13, 2:14. When the page of 2:13 ("a great multitude of the heavenly host") is on screen, the host's light opens in the sky and the glory brightens.
- **Sound:** grass floor, wind; the shepherds' `fire` loop; the angel comes (`angel`); he kneels (`rustle`); the heavenly host (`angel`, `{ variant: 'choir' }`), with its page.
- **Gaps against Part 1:** a square floor (it suits a field).
- **Continuity:** Day 23 is this field before the glory.

<a id="day-25"></a>
### Day 25 · The manger · Luke 2:7, 16
**Built and live** · `scenes/the-manger`
- **Space:** a plain stable, a square room with board walls on the back edges, straw.
- **Time and light:** night, one lamp; the light at the manger warms at the moment.
- **Characters:** a shepherd (player); Mary (praying, "Mary"), Joseph (with a staff, "Joseph"), the child in the manger; an ox ("Ox"), a donkey ("Donkey"), sheep (unlabelled).
- **Props and labels:** The manger, Oil lamp.
- **Main interaction:** walk up to the manger (its one hook, reach 1, the arrow over it). The shepherd goes round to the manger's end (`KNEEL [-.35, -3.75]`, to the right of Mary so nobody is covered), faces the child and kneels; the light warms. Lines 2:16, 2:7.
- **Sound:** earth floor, night (the lamp, a few crickets); the shepherd kneels (`rustle`); the light at the manger warms (`warm`).
- **Gaps against Part 1:** a square floor; Day 22's lower room, when built, should match it.
- **Continuity:** the lower room of Day 22's house.

---

# Part 3: the technical format
How a scene is made: the folder, the description, the grid, props, labels, lights, rooms and hooks.

Each day is self-contained: one folder under `scenes/` (its `scene.js`) and one line in `days.js`. The day is served at `day-N/`, a page `scripts/day-pages.mjs` writes from that line: it loads the shared runtime and `../scenes/<id>/scene.js`. The scene folder's own `index.html` is only the old address, which sends you on to `day-N/`. Any day can be swapped or moved without touching the others: change its line in `days.js` and run `node scripts/day-pages.mjs`.

## Which day is next
```bash
node scripts/next-day.mjs
```
It prints the lowest day, 1 to 25, that isn't built yet, with its planned title and reference (`Day 2 · Zechariah’s question · Luke 1:14–20`), the address it will have (`Page: day-2/`), then the link to that day's card in Part 2 (`SCENES.md#day-2`), and exits 0. When all 25 are built it prints `all built` and exits 1. A day counts as built when its `days.js` line names a scene folder that exists and holds a `scene.js`. Before printing, it writes any built day's page that is missing or stale (as `node scripts/day-pages.mjs` does) and prints "wrote day-N/index.html" for each. Planned days have `scene: null`; titles and references come from `days.js`, or from `DAYS.md` if `days.js` has no line for that day.

## Steps
1. Copy the scene folder the day's card names (Part 2) to `scenes/<new-id>/`, or the nearest built day if it names none (Days 3–7 follow the newest rules; Days 24 and 25 are older). Its `index.html` is rewritten in step 3.
2. Rewrite `scene.js`: the place, the people, the one moment, and its verses.
3. In `days.js`, set `scene: '<new-id>'` on that day's line. The calendar, the day and title at the bottom left ("DAY 2 · LUKE 1:14–20", "Zechariah’s question") and the lock all come from that line. Then run `node scripts/day-pages.mjs`: from that line it writes the day's page `day-N/index.html`, with its `<title>` ("Day 2 · Zechariah’s question · Advent Tableau"), its canonical address and share tags (description, Open Graph and Twitter, `og:url` at `day-N/`, with the day's own share image `assets/og/day-N.png` once it is made in step 7, and the site's `assets/og-image.png` until then), and the scripts in the order `tableau.js` expects; and it rewrites `scenes/<new-id>/index.html` as the old address, sending you on to `day-N/`. Share previews don't run scripts, so the tags must be in the page. `node scripts/day-pages.mjs --check` exits 1 if any built day's page or old address is missing or stale. (`scripts/scene-heads.mjs` is its old name and still runs it.) It also stamps every page's script and stylesheet links with the bundle's version (`?v=<hash>`, from `scripts/stamp-assets.mjs`), so caches never serve an old `tableau.js` with a new page.
4. Mark its one interaction `guide: true` with a `done` check (see "How every scene behaves").
5. Give the few things a visitor would ask about a `label` (see "Props").
6. Check it at `day-N/?preview=1`. Run the browser check if you have it, and look at it on a phone width: the walking hint shows then goes, the arrow shows then goes, walking in triggers the moment, labels show on hover and on walking near, and a long verse pages with ▼.
7. **The share image.** With the site served (`node serve.mjs`), run `node scripts/og-days.mjs --day N` (Playwright, as for `scripts/og-image.mjs`). It opens the day with `?preview=1`, clicks the `guide: true` hook as a player would, steps the runtime on until the moment is done and its story has run, and lays the scene's picture (no story box, labels or hint) beside the wordmark, the title and the reference from `days.js`, in `assets/og/day-N.png` (1200 × 630, under 300 KB; it fails if not). Look at the picture: if the light is best before the story ends (a light that leaves, arms that lower), add the day to `MOMENT` in the script with the state key to wait for and the seconds after it. Then run `node scripts/day-pages.mjs` again: it points the day's `og:image` and `twitter:image` at the new file, with alt text from the day and the scene's `alt`, and `?v=` from the image's own hash (`og-days.mjs` stamps the pages too when it finishes), so a link preview fetches a changed card again. Commit the PNG with the page, never the page without it; it goes out with the day's push (Part 1, step 9). Run it with no `--day` to make every built day's image again (after a change to the layout in `scripts/og-day.html`). The calendar, `all-scenes/` and `parts/` keep the site's image.
8. **Before committing, stamp the pages:** `node scripts/stamp-assets.mjs`, then `node scripts/stamp-assets.mjs --check` must pass. The version is a hash of every file a page loads (the shared runtime, `days.js`, `mixer.js` and every `scene.js`), so any change to them, a new day's included, changes the `?v=` in `index.html` and every `day-N/index.html`. Run it last, after every edit to `scene.js`, and commit those stamp changes with the day. It also stamps each `og:image` and `twitter:image` (and the Parts page's example card) with its image's own `?v=`, and `--check` fails when one is stale, so run it again after making a share image.

## Rules for the content
- Keep to the text of Luke 1–2 and Matthew 1–2. Show what the verses describe and nothing more: no invented events, no comedy.
- Quote the Berean Standard Bible (public domain), from `data/bsb-luke-matthew.json`. Story lines are the words only: no citation such as `(Luke 2:14, BSB)` in the text, since the day's reference already shows at the bottom left (Caleb, 30 Nov 2026). Keep a line's verse as a comment beside it in `scene.js`.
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
7. **Sound, in every scene.** Caleb tried it on Day 1, then (30 Nov 2026) "add sound to other scenes". Small sounds made in code with Web Audio (`sound.js`), no audio files and no music. Every day's page loads `<script src="../sound.js"></script>` before `tableau.js` (`scripts/day-pages.mjs` writes it so), and the runtime then plays a soft footstep every other step, a quiet blip as each page of the story comes in, a tiny click when you turn a page (▼), and a faint tick when a name tag shows. **A new scene gives `sound: { floor, ambience }`** and a sound for its moment (below). `floor` is `'gold'`, `'stone'`, `'plaster'`, `'wood'`, `'earth'` or `'grass'` (left out, it follows `ground.base`); `ambience` is a loop kept barely there: `'lamp'` (a faint crackle, indoors at night), `'breeze'` (air in a court or house by day), `'wind'` (a hillside at night), `'night'` (a stable: a lamp and a few crickets far off). The scene plays its own moments with `t.sound(name)` and `t.loop(name, on)` (see "What a hook can do"): **wherever the angel appears or speaks, `t.sound('angel')`** (Caleb's choice, the low hum that blooms into a bright tone); a light warming, `'warm'`; someone kneeling, `'rustle'`; a crowd's low voices, `'murmur'`; a lamp taken up, `'lift'`; a fire, `'whoosh'` then `t.loop('fire')`; a hand mill, `t.loop('quern', on)`. One or two moments a scene, no more. Nothing plays on load: the sound starts with the first key, click or tap. The speaker at the top right mutes it, and the browser remembers that. Muting, or hiding the tab, stops every loop; replay stops the scene's loops and starts its ambience again.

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

   **Tuning the levels:** add `?mixer=1` to a day's address (e.g. `day-1/?preview=1&mixer=1`) for a mixer in the bottom-right corner: a level for each sound and the master, each with ▶ to hear it, and a choice of the angel's sound (`'shimmer'`, a rising chord; `'chimes'`, soft bells; `'choir'`, a swell of voices; `'bloom'`, a low hum opening into a bright tone). It plays live and is kept in that browser, for the mixer only (without `?mixer=1` the scene plays the defaults); "Copy settings" copies the levels as JSON, to bake in as `DEFAULTS` in `sound.js`. Visitors never see it. The defaults are Caleb's tuning of 30 Nov 2026: the whoosh at 0.4, the fire's crackle at 0.1, everything else at 1, and the angel as `'bloom'`.

## Analytics events
Analytics go through the GA4 tag of Caleb's portfolio (Caleb, 1 Dec 2026). The portfolio's proxy injects its gtag tag into the pages it serves at calebsylvest.com/experiments/advent-tableaus/; Advent never loads GA itself. `track.js` sends each event with `window.gtag('event', name, params)` only when `window.gtag` is a function, so on GitHub Pages and locally it does nothing. It keeps no cookies or storage of its own and sends no personal data, and it never throws. The calendar page and every day's page load it (`track.js` before `calendar.js` or `tableau.js`).

| Event | Params | When |
|---|---|---|
| `day_open` | `day`, `title`, `from` | A day's link is followed on the calendar: `from: 'calendar'` for a lamp on the road, `'today'` for "Walk in" under the newest day |
| `info_open` | none | The About dialog opens (the "i" button) |
| `outbound_click` | `link_url` | A link in the About dialog is clicked |
| `scene_start` | `day` | A scene loads (once a page view) |
| `scene_first_move` | `day` | The first move: a key, a click or a tap (once a page view) |
| `scene_moment` | `day` | The guide hook (`guide: true`) fires: the scene's main interaction (once a page view) |
| `story_complete` | `day` | The last page of the line said with `Infinity` shows, with nothing queued after it (once a page view) |
| `scene_replay` | `day` | Replay, by the button or R |
| `sound_toggle` | `day`, `muted` | The speaker is pressed; `muted` is the new state |
| `share` | `day`, `method`, `content_type`, `item_id` | The share button worked: `method: 'native'` when the share sheet was used (not when it was closed), `'copy'` when the address was copied; `content_type: 'day'`, `item_id: 'day-N'` |

The scene events come from `tableau.js`, so every scene, and every new one, sends them with nothing in `scene.js`. Replay doesn't send the once-a-page-view events again. A scene page not in `days.js` (one opened from its own folder, under test) sends `scene` (its folder) in place of `day`. To check them, stub `window.gtag` before the page loads and record its calls.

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
| `soldier` | `at`, `facing` (45), `z` (0), `scale` (1), `scroll`, `open` (0), `colors` (`tunic`, `belt`, `helmet`, `crest`, `shield`, `boss`, `skin`, `feet`, `spear`) | A still Roman foot soldier: short red tunic, crested helmet, curved shield and spear. `scroll: true` makes him a herald holding a scroll, unrolled as far as `open` (a scene may change it); `z` stands him on a step (Day 19) |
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
| `t.say(text, seconds = 4, opts)` | A line in the story box under the scene. Lines wait their turn: a new line follows once the one showing has been read. `Infinity` keeps it (a later line covers it, then it comes back); it is the scene's last line: once it reaches its last page it shows whole, and walk-near name tags stop. `{ cut: true }`: the lines ahead of this one read their remaining pages in 60% of their time (2 s a page at least), for the line a beat brings (Days 1 and 24) |
| `t.light(id, value, seconds)` | Fades a light |
| `t.pose(name)` | Holds the player in a pose until they walk again: `'kneel'`; `'beckon'`, both arms raised (Day 3's Zechariah); `'work'`, kneeling with both hands at work before her, moving (Day 5's Mary at the hand mill); `null` to stand |
| `t.carry('lamp')` | The player holds up a lit clay lamp in the right hand until `t.carry(null)`; `t.hand` is `[x, y, z]` of that hand, for a light to follow (Day 7) |
| `t.quiet(on)` | Hides the name tags (labels) while the scene shows a bubble of its own over the figures, so the two never overlap: Day 3's "..." and murmurs, Day 6's name in light, Day 7's "?". Replay turns it off |
| `t.sound(name, opts)` | Plays a sound for a moment: `'angel'` (the angel appearing or speaking; `{ variant: 'chimes' }` or `'choir'` for another of the angel's sounds), `'warm'` (a light warming), `'rustle'` (kneeling), `'murmur'` (a crowd's low voices), `'lift'` (a lamp taken up), `'whoosh'` (a fire catching), `'horn'` (a herald's short call). Silent before the first key, click or tap, and while muted |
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
