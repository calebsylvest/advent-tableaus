// Makes each built day's share image, assets/og/day-N.png (1200 × 630), from Caleb's layout (rough cut, 3 Dec 2026):
// the wordmark, the day's title and reference on the left, and the day's scene on the right at its moment. The scene
// is drawn by the real runtime: the day's page opens with ?preview=1, the scene's guide hook (its one interaction,
// `guide: true`) is clicked as a player would, and the runtime is stepped on (__tableau.step) until the moment is
// done and its story has run (the story box turned to its last page). The picture is the scene's own canvas, so no
// story box, labels or hint; then scripts/og-day.html lays out the card and it is screenshotted in Chrome for Testing
// at one device pixel per CSS pixel, with reduced motion so lights and stars hold still.
// The title and reference come from days.js. scripts/day-pages.mjs points each day page's og:image at its file.
// Run with the site served:  node serve.mjs  then  node scripts/og-days.mjs   (or  --day 6  for one day)
// Needs Playwright: installed here (npm i -D playwright), or point PLAYWRIGHT_PKG at a package.json beside one.
import { createRequire } from 'node:module';
import { statSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { days, built } from './day-pages.mjs';
import { stampAll } from './stamp-assets.mjs';
const require = createRequire(process.env.PLAYWRIGHT_PKG || import.meta.url);
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:' + (process.env.PORT || 5310) + '/';
const OUT = fileURLToPath(new URL('../assets/og/', import.meta.url));
const MAX_KB = 300;

// When the picture is taken. By default the scene runs 24 seconds on from its moment, its story turned to the last
// page: lit, after the main beat. A day whose light is at its best earlier names the scene state (a key the scene
// sets in t.state) and the seconds after it; `turn: false` lets the story's pages run at their own pace.
const MOMENT = {
  6: { state: 'named', after: 1.5 },               // the name JESUS in light, on its page (it goes when the page does)
  8: { state: 'answered', after: 2.5, turn: false }, // her answer, before the angel's light leaves
  11: { state: 'settled', after: 2.5, turn: false }, // her hands lifted to the afterglow, before she lowers them
};

const argv = process.argv.slice(2), only = argv.includes('--day') ? +argv[argv.indexOf('--day') + 1] : null;
const todo = days.filter(d => built(d) && (only == null || d.day === only));
if (!todo.length) { console.error('no built day' + (only ? ' ' + only : '')); process.exit(1); }
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
let failed = 0;
for (const d of todo) {
  const errors = [];
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(BASE + 'day-' + d.day + '/?preview=1');
  await page.waitForLoadState('load');
  await page.waitForTimeout(400);

  // click the guide hook's spot: the middle of a prop's footprint on the ground (its top can sit over something
  // behind it), or a zone's arrow spot; the player walks there and the moment fires
  const spot = await page.evaluate(() => {
    const h = (window.TABLEAU.hooks || []).find(e => e.guide);
    if (!h) return null;
    let at;
    if (h.prop) { const p = __tableau.props.get(h.prop), f = p.foot; at = f && f.x0 != null ? [(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, 0] : [p.top[0], p.top[1], 0]; }
    else at = h.guideAt || (h.zone.length === 3 ? [h.zone[0], h.zone[1], 0] : [(h.zone[0] + h.zone[2]) / 2, (h.zone[1] + h.zone[3]) / 2, 0]);
    const p = project(...at), b = canvas.getBoundingClientRect();
    return { x: b.left + p.sx * b.width / W, y: b.top + p.sy * b.height / H, hook: h.prop || 'zone' };
  });
  if (!spot) { console.error('day ' + d.day + ': no guide hook'); failed++; await page.close(); continue; }
  await page.mouse.click(spot.x, spot.y);

  // step on (a second of the scene per call, turning the story's pages if `turn`) until the moment is done; then on
  // to the day's MOMENT: until its state is set and `after` seconds more, or by default 24 seconds with the pages turned
  const run = (secs, turn, key) => page.evaluate(([secs, turn, key]) => {
    for (let i = 0; i < secs * 30; i++) {
      if (key && __tableau.api.state[key]) break;
      __tableau.step(1 / 30);
      const s = __tableau.story;
      if (turn && s && s.more) __tableau.turnPage();
    }
    return { done: !__tableau.guideShown, at: key ? !!__tableau.api.state[key] : true };
  }, [secs, turn, key]);
  const m = MOMENT[d.day] || { turn: true, after: 24 }, turn = m.turn ?? true;
  let r = { done: false };
  for (let s = 0; s < 40 && !r.done; s++) r = await run(1, turn);
  if (!r.done) { console.error('day ' + d.day + ': the moment did not fire (clicked ' + spot.hook + ')'); failed++; await page.close(); continue; }
  if (m.state) {
    for (let s = 0; s < 60 && !(r = await run(1, turn, m.state)).at; s++);
    if (!r.at) { console.error('day ' + d.day + ': state.' + m.state + ' was never set'); failed++; await page.close(); continue; }
  }
  await run(m.after, !m.state && turn);
  // the picture: the scene's canvas, with any pixel overlay the scene shows over it in the page (an SVG of 1 × 1 rects
  // marked data-shown, like Day 6's name in light) copied onto its pixels, with a soft halo for its glow
  const scene = await page.evaluate(() => {
    __tableau.step(0);
    const out = document.createElement('canvas');
    out.width = W; out.height = H;
    const c = out.getContext('2d'), box = canvas.getBoundingClientRect(), k = W / box.width;
    c.drawImage(canvas, 0, 0);
    for (const node of document.querySelectorAll('body > [data-shown="1"]')) {
      const svg = node.querySelector('svg');
      if (!svg || +getComputedStyle(node).opacity === 0) continue;
      const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, sx = r.width * k / vb.width, sy = r.height * k / vb.height;
      const x0 = (r.left - box.left) * k, y0 = (r.top - box.top) * k, rects = [...svg.querySelectorAll('rect')];
      const each = (pad, color) => {
        c.fillStyle = color;
        for (const e of rects) c.fillRect(Math.round(x0 + +e.getAttribute('x') * sx) - pad, Math.round(y0 + +e.getAttribute('y') * sy) - pad, Math.round(sx) + 2 * pad, Math.round(sy) + 2 * pad);
      };
      each(1, 'rgba(255, 226, 150, .45)');
      each(0, svg.getAttribute('fill') || '#fff6dc');
    }
    return { url: out.toDataURL(), bg: window.TABLEAU.page && window.TABLEAU.page.bg };
  });
  await page.goto(BASE + 'scripts/og-day.html');
  await page.waitForLoadState('load');
  const info = await page.evaluate(([d, scene]) => compose(d, scene), [d, scene]);
  const out = join(OUT, 'day-' + d.day + '.png');
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await page.close();
  const kb = Math.round(statSync(out).size / 1024);
  if (errors.length) { console.error('day ' + d.day + ':\n  ' + errors.join('\n  ')); failed++; }
  if (kb > MAX_KB) { console.error('day ' + d.day + ': ' + kb + ' KB, over ' + MAX_KB); failed++; }
  console.log('wrote assets/og/day-' + d.day + '.png, ' + kb + ' KB · ' + info.lines.join(' / ') + ' · scene ' + JSON.stringify(info.sceneBox));
}
await browser.close();
stampAll(); // the pages' og:image ?v= follows each image's own hash, so a changed card is fetched again
if (failed) process.exit(1);
