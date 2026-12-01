// Writes each built scene's title and share tags into its index.html, from days.js: the title
// "Day N · <title> · Advent Tableaus", a description with the day's title and King James reference, and the Open Graph
// and Twitter tags with the shared image (assets/og-image.png). Share previews don't run scripts, so these sit in
// the page itself, between the two "share" comments. Run it after setting a day's scene in days.js:
//   node scripts/scene-heads.mjs          writes the blocks (only files that change), prints what it did
//   node scripts/scene-heads.mjs --check  writes nothing; exits 1 if a built scene's block is missing or stale
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';

export const SITE = 'https://www.calebsylvest.com/experiments/advent-tableaus/';
const root = fileURLToPath(new URL('..', import.meta.url));
const sandbox = { window: {} };
runInNewContext(readFileSync(join(root, 'days.js'), 'utf8'), sandbox, { filename: 'days.js' });
const days = sandbox.window.ADVENT.days;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const OPEN = '<!-- share: written by scripts/scene-heads.mjs from days.js; edit days.js and run it again -->';
const CLOSE = '<!-- /share -->';

const block = d => {
  const title = 'Day ' + d.day + ' · ' + d.title + ' · Advent Tableaus';
  const desc = d.title + ' · ' + d.ref + ' (King James Version)';
  const url = SITE + 'scenes/' + d.scene + '/';
  return [
    OPEN,
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(desc) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Advent Tableaus">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(desc) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + SITE + 'assets/og-image.png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Advent Tableaus: a pixel road at night from the temple to a lit stable in Bethlehem, under a star">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:creator" content="@calebsylvest">',
    '<meta name="twitter:title" content="' + esc(title) + '">',
    '<meta name="twitter:description" content="' + esc(desc) + '">',
    CLOSE,
  ].join('\n');
};

const check = process.argv.includes('--check');
let stale = 0;
for (const d of days) {
  if (!d.scene) continue;
  const file = join(root, 'scenes', d.scene, 'index.html');
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  const a = html.indexOf(OPEN), b = html.indexOf(CLOSE);
  let next;
  if (a >= 0 && b > a) next = html.slice(0, a) + block(d) + html.slice(b + CLOSE.length);
  else if (/<title>[^<]*<\/title>/.test(html)) next = html.replace(/<title>[^<]*<\/title>/, block(d)); // first run: replace the plain title
  else { console.log('no <title> in scenes/' + d.scene + '/index.html'); stale++; continue; }
  if (next === html) continue;
  stale++;
  if (check) console.log('stale: scenes/' + d.scene + '/index.html');
  else { writeFileSync(file, next); console.log('wrote scenes/' + d.scene + '/index.html'); }
}
if (check && stale) process.exit(1);
if (!stale) console.log('all scene heads up to date');
