// Writes each built day's page and its old address, from days.js. A day lives at day-N/ (Caleb, 1 Dec 2026:
// "yes, switch to /day-N"); its code stays in its scene folder, scenes/<id>/scene.js.
//   day-N/index.html          the page: title and share tags, then the shared runtime and ../scenes/<id>/scene.js
//   scenes/<id>/index.html    the old address: sends you on to ../../day-N/, keeping ?preview=1 and ?today=
// A day is built when its days.js line names a scene and scenes/<id>/scene.js exists. Every path is relative, so the
// pages work on GitHub Pages and through calebsylvest.com/experiments/advent-tableaus/. Share previews don't run
// scripts, so the title and the Open Graph and Twitter tags sit in the pages. Their image is the day's own card,
// assets/og/day-N.png (made by scripts/og-days.mjs), or the site's assets/og-image.png until the card is made.
// Run it after setting a day's scene in days.js:
//   node scripts/day-pages.mjs          writes the pages (only files that change), prints what it did
//   node scripts/day-pages.mjs --check  writes nothing; exits 1 if a built day's page or old address is missing or stale
// scripts/next-day.mjs runs it too (writePages), so a built day always gets its page. Every page it writes, and
// the calendar's index.html, gets its script and stylesheet links stamped with the bundle's ?v=, and its share image
// with the image's own ?v= (scripts/stamp-assets.mjs).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { stamp, stampAll, SITE } from './stamp-assets.mjs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';

export { SITE };
const root = fileURLToPath(new URL('..', import.meta.url));
const sandbox = { window: {} };
runInNewContext(readFileSync(join(root, 'days.js'), 'utf8'), sandbox, { filename: 'days.js' });
export const days = sandbox.window.ADVENT.days;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const built = d => !!(d && d.scene && existsSync(join(root, 'scenes', d.scene, 'scene.js')));

// The share image: the day's own card, assets/og/day-N.png (from scripts/og-days.mjs), once it's made; until then
// the site's image. Its alt text is the day, then the scene's own `alt: '…'` line from its scene.js (read, not run:
// a scene's code needs a browser).
const SITE_IMAGE = { path: 'assets/og-image.png', alt: 'Advent Tableau: a pixel road at night from the temple to a lit stable in Bethlehem, under a star' };
const sceneAlt = d => {
  const m = readFileSync(join(root, 'scenes', d.scene, 'scene.js'), 'utf8').match(/^\s*alt:\s*'((?:[^'\\\n]|\\.)*)'/m);
  return m ? m[1].replace(/\\(.)/g, '$1') : '';
};
export const shareImage = d => {
  const path = 'assets/og/day-' + d.day + '.png';
  if (!existsSync(join(root, path))) return SITE_IMAGE;
  const alt = sceneAlt(d);
  return { path, alt: 'Advent Tableau: Day ' + d.day + ', ' + d.title + ' (' + d.ref + ')' + (alt ? '. ' + alt : '') };
};

// the title, description, canonical address and share tags, the same on the day's page and its old address
const head = d => {
  const title = 'Day ' + d.day + ' · ' + d.title + ' · Advent Tableau';
  const desc = d.title + ' · ' + d.ref + ' (Berean Standard Bible)';
  const url = SITE + 'day-' + d.day + '/';
  const img = shareImage(d);
  return [
    '<!-- written by scripts/day-pages.mjs from days.js; edit days.js and run it again -->',
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(desc) + '">',
    '<link rel="canonical" href="' + url + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Advent Tableau">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(desc) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + SITE + img.path + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="' + esc(img.alt) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:creator" content="@calebsylvest">',
    '<meta name="twitter:title" content="' + esc(title) + '">',
    '<meta name="twitter:description" content="' + esc(desc) + '">',
    '<meta name="twitter:image" content="' + SITE + img.path + '">',
    '<meta name="twitter:image:alt" content="' + esc(img.alt) + '">',
  ].join('\n');
};

// the installable-app tags (manifest.webmanifest, sw.js via pwa.js), the same on every page of the site; `up` is the
// way back to the site's folder ('', '../' or '../../'). The calendar, all-scenes/ and parts/ carry the same lines.
export const appTags = up => [
  '<link rel="manifest" href="' + up + 'manifest.webmanifest">',
  '<meta name="theme-color" content="#121726">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Advent">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
].join('\n');

// the day's page; the load order is the one tableau.js expects (pwa.js last: it only registers the service worker)
export const dayPage = d => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${head(d)}
<link rel="icon" type="image/png" sizes="32x32" href="../assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="../assets/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="../assets/apple-touch-icon.png">
${appTags('../')}
<link rel="stylesheet" href="../tableau.css">
</head>
<body class="scene" data-day="${d.day}">
<main id="stage"><canvas id="c" tabindex="0"></canvas></main>
<script src="../days.js"></script>
<script src="../advent.js"></script>
<script src="../scenes/${d.scene}/scene.js"></script>
<script src="../engine.js"></script>
<script src="../props.js"></script>
<script src="../sound.js"></script>
<script src="../track.js"></script>
<script src="../tableau.js"></script>
<script src="../pwa.js"></script>
</body>
</html>
`;

// the old address (links to it were shared before 1 Dec 2026): straight on to the day's page, with its query
export const oldPage = d => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${head(d)}
${appTags('../../')}
<script>location.replace('../../day-${d.day}/' + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=../../day-${d.day}/">
</head>
<body>
<p><a href="../../day-${d.day}/">Day ${d.day} · ${esc(d.title)}</a></p>
</body>
</html>
`;

// writes (or, with check, only lists) every built day's page and old address; returns how many were missing or stale
export function writePages({ check = false, log = console.log } = {}) {
  let stale = 0;
  const put = (rel, text) => {
    const file = join(root, rel);
    if (existsSync(file) && readFileSync(file, 'utf8') === text) return;
    stale++;
    if (check) { log('stale: ' + rel); return; }
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
    log('wrote ' + rel);
  };
  for (const d of days) {
    if (!d.scene) continue;
    if (!built(d)) { log('day ' + d.day + ': scenes/' + d.scene + '/scene.js is missing'); stale++; continue; }
    put('day-' + d.day + '/index.html', stamp(dayPage(d)));
    put('scenes/' + d.scene + '/index.html', stamp(oldPage(d)));
  }
  for (let n = 1; n <= 25; n++) { // a day page left over from a day that's no longer built
    if (existsSync(join(root, 'day-' + n)) && !built(days.find(d => d.day === n))) { log('day-' + n + '/ is here, but day ' + n + ' is not built in days.js'); stale++; }
  }
  return stale + stampAll({ check, log }); // the calendar's page too, and any page left unstamped
}

export function main(argv = process.argv) {
  const check = argv.includes('--check');
  const stale = writePages({ check });
  if (check && stale) process.exit(1);
  if (!stale) console.log('all day pages up to date');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
