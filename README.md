# Advent tableaus

An advent calendar of small interactive pixel scenes from the Christmas story, one for each day from 1 to 25 December. Each scene is an isometric place you walk into, with one quiet moment: a light, and a verse in the caption. Built on the life-tableaus engine. No build step, no dependencies, no image assets.

Local only for now: there is no GitHub repo yet.

## Run
Requires [Node.js](https://nodejs.org/); nothing to install.

```bash
node serve.mjs
```

Then open http://127.0.0.1:5310/ (set `PORT` to change it). Any static file server works.

## The date lock and preview
Door N opens on N December (`year` in `days.js`) at midnight in the viewer's time zone. Before then it shows "opens 1 Dec", and its scene page sends you back to the calendar.

- **Preview** (every door open, for building): add `?preview=1`, e.g. http://127.0.0.1:5310/?preview=1, or set `preview: true` in `days.js`. Off by default.
- **Pretend it's another day** (to check the lock): `?today=2026-12-01`.

Both carry over when you follow a door and come back. Neither is a secret: the lock only sets the pace of the calendar.

## Play
- **Walk:** WASD or the arrow keys, or click or tap the ground.
- **Use things:** walk up to something with an arrow over it and press space, or click or tap it from anywhere and you walk over.
- **Reset:** the reset button or R.

## Files
| File | What |
|---|---|
| `index.html` | The calendar: 25 doors |
| `days.js` | The 25 days: title, reference, and the scene folder once built (`scene: null` until then) |
| `advent.js` | The date lock and preview rules, shared by the calendar and the scenes |
| `DAYS.md` | The suggested list with a line on each day; Caleb edits it |
| `engine.js` | Pixel renderer from Pixel Plays via life-tableaus |
| `props.js` | Props a scene places: people, animals, a stable, a fire, the temple furniture |
| `tableau.js` | Scene runtime: ground, player, lights, touch, hooks, caption card, reset |
| `tableau.css` | Page style for the calendar and the scenes |
| `scenes/<id>/` | One scene: `index.html` (the same for every scene) and `scene.js` (the description) |
| `scripts/next-day.mjs` | Prints the next day to build |
| `SCENES.md` | How to add a day |

## Scripture
Quotations are from the King James Version (public domain), and each one shows its reference. The scenes show only what the text describes.

## Credits and license
The renderer comes from [Pixel Plays](https://github.com/calebsylvest/pixel-plays): concept by [abhi](https://x.com/awwbhi2), game and engine by [AmirMushich](https://x.com/AmirMushich), under the MIT License (see [LICENSE](LICENSE)). The scene format, props and runtime come from life-tableaus.
