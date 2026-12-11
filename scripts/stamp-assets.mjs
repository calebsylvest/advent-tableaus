// Stamps every local script and stylesheet link in the pages with ?v=<version>, so a deploy is never mixed with
// old copies a cache still holds (Caleb, 1 Dec 2026: "Yes, add and publish", after Cloudflare at calebsylvest.com
// kept old .js for up to 4 hours). One version for the whole bundle: a short hash of every file a page can load
// (the shared runtime, days.js, mixer.js and every scenes/<id>/scene.js), so a change to any of them changes every
// link at once and a page never pairs a new tableau.js with an old sound.js. sound.js passes its own ?v= on to
// mixer.js. The site has no ES modules (only classic scripts), so the links in the pages are all there is to stamp.
// The share images get their own ?v=: each og:image and twitter:image (and an <img> of a day's card, as on the Parts
// page) carries 8 hex characters of that image's own SHA-256, so a link preview fetches the card again when it changes
// and only then (Caleb, 4 Dec 2026: "add og:image ?v= cache busting"). The tags stay absolute https URLs.
//   node scripts/stamp-assets.mjs          stamps index.html, all-scenes/ and parts/, day-N/index.html and scenes/<id>/index.html;
//                                          prints what changed
//   node scripts/stamp-assets.mjs --check  writes nothing; exits 1 if a page's links or share images are missing the current version
// scripts/day-pages.mjs stamps the pages it writes, scripts/next-day.mjs runs both, and scripts/og-days.mjs stamps
// the pages again after it makes the share images.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const SITE = 'https://www.calebsylvest.com/experiments/advent-tableaus/'; // where the share tags point
const SHARED = ['days.js', 'advent.js', 'engine.js', 'props.js', 'sound.js', 'mixer.js', 'track.js', 'tableau.js', 'calendar.js', 'tableau.css',
  'views.css', 'all-scenes/all-scenes.js', 'parts/parts.js', // these three: the behind-the-scenes pages
  'pwa.js', 'sw.js', 'manifest.webmanifest']; // the installable app: a change here is a new service worker (sw.js?v=)
const dirs = name => existsSync(join(root, name)) ? readdirSync(join(root, name), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort() : [];
const scenes = () => dirs('scenes').filter(id => existsSync(join(root, 'scenes', id, 'scene.js'))).map(id => 'scenes/' + id + '/scene.js');

// the bundle's version: 8 hex characters of a SHA-256 over each file's path and bytes, in a fixed order
export function version() {
  const h = createHash('sha256');
  for (const rel of [...SHARED, ...scenes()]) {
    if (!existsSync(join(root, rel))) continue;
    h.update(rel + '\0').update(readFileSync(join(root, rel))).update('\0');
  }
  return h.digest('hex').slice(0, 8);
}

// a share image's version: 8 hex characters of a SHA-256 over its bytes; null if the file isn't here
export function imageVersion(rel) {
  const file = join(root, rel);
  return existsSync(file) ? createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8) : null;
}

// adds (or replaces) ?v= on every local .js or .css in a src="" or href="" of the page, with the bundle's version;
// and on each share image, with its own: an og:image or twitter:image on this site, or an <img src> of assets/og/.
// Leaves other links alone, and an image that isn't in the repo as it is.
export function stamp(html, v = version()) {
  return html
    .replace(/\b(src|href)="([^"?#:]+\.(?:js|css))(?:\?v=[0-9a-f]*)?"/g, (m, attr, path) => attr + '="' + path + '?v=' + v + '"')
    .replace(/(<meta (?:property|name)="(?:og:image|twitter:image)" content=")([^"?#]+)(?:\?v=[0-9a-f]*)?"/g, (m, pre, url) => {
      const iv = url.startsWith(SITE) && imageVersion(url.slice(SITE.length));
      return iv ? pre + url + '?v=' + iv + '"' : m;
    })
    .replace(/\bsrc="((?:\.\.\/)*)(assets\/og\/[^"?#:]+\.png)(?:\?v=[0-9a-f]*)?"/g, (m, up, path) => {
      const iv = imageVersion(path);
      return iv ? 'src="' + up + path + '?v=' + iv + '"' : m;
    });
}

export const pages = () => [
  'index.html',
  'all-scenes/index.html',
  'parts/index.html',
  ...dirs('.').filter(d => /^day-\d+$/.test(d) && existsSync(join(root, d, 'index.html'))).map(d => d + '/index.html'),
  ...dirs('scenes').filter(id => existsSync(join(root, 'scenes', id, 'index.html'))).map(id => 'scenes/' + id + '/index.html'),
];

// stamps (or, with check, only lists) every page; returns how many were stale
export function stampAll({ check = false, log = console.log } = {}) {
  const v = version();
  let stale = 0;
  for (const rel of pages()) {
    const file = join(root, rel), html = readFileSync(file, 'utf8'), next = stamp(html, v);
    if (next === html) continue;
    stale++;
    if (check) log('unstamped: ' + rel);
    else { writeFileSync(file, next); log('stamped ' + rel + ' (v=' + v + ')'); }
  }
  return stale;
}

export function main(argv = process.argv) {
  const check = argv.includes('--check');
  const stale = stampAll({ check });
  if (check && stale) process.exit(1);
  if (!stale) console.log('all pages stamped (v=' + version() + ')');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
