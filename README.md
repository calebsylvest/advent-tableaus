# Advent Tableau

An advent calendar of small interactive pixel scenes from the Christmas story, one for each day from 1 to 25 December. Each scene is an isometric place you walk into, with one quiet moment: a light, and a verse in the caption. No build step, no dependencies, no image or audio assets.

**Play it:** https://calebsylvest.github.io/advent-tableaus/

The calendar is a road at night from the temple in Jerusalem to the stable in Bethlehem, with a lamp for each day. An open day lights its lamp and the road up to it; the places along the way light their windows as their days open. New scenes are added through December, so an open day without its scene yet says "coming". On a wide landscape screen (900px and up) the road runs left to right across a band as wide as the window; on phones and portrait screens it zigzags down the page.

## Run it locally
Requires [Node.js](https://nodejs.org/); there is nothing to install.

```bash
git clone https://github.com/calebsylvest/advent-tableaus.git
cd advent-tableaus
node serve.mjs
```

Then open http://127.0.0.1:5310/ (set `PORT` to change it). Any static file server works, served from the root or from a subfolder: every path in the site is relative.

## Install it
Advent Tableau is an installable web app: it opens full screen from the home screen, and the days already opened on a device keep working offline.

- **iPhone or iPad (Safari):** open the calendar, tap Share, then **Add to Home Screen**, then **Add**.
- **Android (Chrome):** open the calendar, then tap **Install app** in the ⋮ menu (or **Add to Home screen**, then **Install**).
- **Desktop Chrome or Edge:** the install button at the right of the address bar.

A new day still opens on its date, and fixes arrive whenever there's a network: pages are always fetched fresh first, and the cached copy is only used offline. The date lock runs on the device as before.

## The date lock and preview
Door N opens on N December (`year` in `days.js`) at midnight in the viewer's time zone. Before then its lamp is dark and its number says "Opens 1 Dec", and its page sends you back to the calendar.

Each day has its own address, `/day-N/`: Day 8 is https://www.calebsylvest.com/experiments/advent-tableaus/day-8/ (or http://127.0.0.1:5310/day-8/ locally). The scene folders' old addresses (`/scenes/<id>/`, shared before 1 December) still work and send you on to `/day-N/`.

- **Preview** (every door open): add `?preview=1`, e.g. http://127.0.0.1:5310/?preview=1, or set `preview: true` in `days.js`. Off by default.
- **Pretend it's another day** (to check the lock): add `?today=2026-12-01`.

Both carry over when you follow a door and come back. Neither is a secret: the lock only sets the pace of the calendar.

## Play
- **Walk:** WASD or the arrow keys, or click or tap the ground.
- **Use things:** walk up to something with an arrow over it, or press space beside it, or click or tap it from anywhere and you walk over.
- **See what things are:** hover over something, walk up to it, or tap it, and its name shows above it.
- **Read on:** when the story box under the scene shows ▼, click or tap the box, or press space, for the rest of the verse.
- **Replay:** the replay button or R starts the scene over. The arrow at the top left goes back to the calendar.
- **Sound:** on the calendar, only a sheep's bleat when you tap or hover over one (after your first tap, click or key, and never when muted). Every scene has small sounds, made in code (footsteps, the story, a quiet ambience, and its moment: a fire, the angel's light, a lamp). They start with your first key, click or tap; the speaker at the top right mutes them, and the browser remembers.

## Files
| File | What |
|---|---|
| `index.html` | The calendar page |
| `calendar.js` | The calendar's picture (the road, the places, the lamps, drawn in code) and its 25 day links. The picture lives a little: the temple's lamps twinkle, each window has its own brightness, a light fog drifts, and the sheep shift; hover over or tap a sheep and it steps aside and bleats (held still under reduced motion) |
| `days.js` | The 25 days: title, reference, and the scene folder once built (`scene: null` until then) |
| `advent.js` | The date lock and preview rules, shared by the calendar and the scenes |
| `DAYS.md` | The list of days in story order, with a line on each |
| `engine.js` | Pixel renderer from Pixel Plays via life-tableaus |
| `props.js` | Props a scene places: people, animals, a stable, a fire, the temple furniture, walls with windows and doors, and the things of a house |
| `tableau.js` | Scene runtime: ground, player, lights, touch, hooks, labels, the story box, replay |
| `sound.js` | Small sounds made with Web Audio for every scene (footsteps, story blips, ambience, each scene's moments); mute is remembered |
| `mixer.js` | A mixer for tuning the sound levels, loaded only with `?mixer=1` in a day's address |
| `tableau.css` | Page style for the scenes and the calendar |
| `day-N/` | Day N's page, at `/day-N/`: written by `scripts/day-pages.mjs` from `days.js`; it loads the shared runtime and the day's `scene.js`, and carries the app tags (manifest, iOS) |
| `scenes/<id>/` | One scene's code: `scene.js` (the description). Its `index.html` is the old address and sends you on to `day-N/`, keeping the query |
| `scripts/day-pages.mjs` | Writes every built day's page and old address, with the title and share tags, pointing at the day's own share image once it's made (`--check` only checks) |
| `scripts/stamp-assets.mjs` | Adds `?v=<hash>` to every script and stylesheet link in the pages, one version for the whole bundle, so a cache never mixes old and new files; and to each `og:image` and `twitter:image`, from that image's own hash, so link previews fetch a changed card (`--check` only checks) |
| `scripts/og-days.mjs` | Makes each built day's share image, `assets/og/day-N.png`: the wordmark, title and reference beside the day's scene at its moment, drawn by the real runtime (layout in `scripts/og-day.html`; needs Playwright and the site served) |
| `scripts/next-day.mjs` | Prints the next day to build, after writing any built day's page that is missing |
| `SCENES.md` | The scene recipe: the rules for every scene, a card for each day, and the technical format. Read it before building or editing a scene |
| `manifest.webmanifest` | The web app manifest: name, icons, colours, standalone; `start_url` and `scope` are `./`, so the app is the advent folder wherever it's served |
| `sw.js` | The service worker: pages and day data network first (the cached copy offline), stamped scripts and styles cache first, images refreshed in the background; scope is only the advent folder, and an update waits until old tabs close |
| `pwa.js` | Registers `sw.js` with the bundle's `?v=` once the page has loaded; every page loads it last |
| `scripts/pwa-icons.mjs` | Makes the manifest's icons (`assets/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) from the favicon's pixel star |
| `serve.mjs` | A tiny local static server |
| `all-scenes/` | Behind the scenes: every open day stacked down one page, each scene playing only while in view (days still to come show only their title and date; `?preview=1` shows all). Linked from the calendar's About dialog |
| `parts/` | Behind the scenes: everything the scenes draw and reuse (people and poses, props, walls and floors, lights, the calendar's places and lamps), each drawn on its own by the real runtime, with the days that use it |
| `views.css` | Page style for `all-scenes/` and `parts/` |

The site deploys to GitHub Pages straight from `main` (the repo root); `.nojekyll` makes Pages serve the files as they are.

## Building a scene
Read [SCENES.md](SCENES.md) before building or editing a scene. It holds the rules every scene follows, a card for each day (what is built, and what each unbuilt day should be), and the technical format. `node scripts/next-day.mjs` prints the next day to build and the link to its card.

**Tracking:** each day, its revisions and the to-do list are [GitHub issues](https://github.com/calebsylvest/advent-tableaus/issues): one issue per day (label `day`), with to-dos under `todo`, `backlog` and `on-hold`.

## Scripture
Quotations are from the Berean Standard Bible (BSB), which is in the public domain (the verses quoted are kept in `data/bsb-luke-matthew.json`, with their source); each scene shows its day's reference under the picture. The scenes show only what the text describes.

## Credits and license
By Caleb Sylvest, under the MIT License (see [LICENSE](LICENSE)).

The pixel renderer comes from [Pixel Plays](https://github.com/calebsylvest/pixel-plays): concept by [abhi](https://x.com/awwbhi2), game and engine by [AmirMushich](https://x.com/AmirMushich), under the MIT License; its notice is kept in [LICENSE](LICENSE). The scene format, props and runtime come from life-tableaus, an earlier experiment on the same engine.
