// Prints the next day to build: the lowest day, 1 to 25, whose scene isn't built yet.
// Built means days.js has an entry for the day with a scene folder that exists and holds an index.html.
// The planned title and reference come from that day's days.js entry, or from its line in DAYS.md.
// Run from anywhere:  node scripts/next-day.mjs (paths are relative to this script, not the current folder)
// Prints "Day N · title · reference" and, on a second line, the link to that day's card in SCENES.md
// ("Card: SCENES.md#day-N", with its line number) when the card is there; exits 0. Or prints "all built" and exits 1.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)); // the repo root, wherever this is run from
const sandbox = { window: {} };
runInNewContext(readFileSync(join(root, 'days.js'), 'utf8'), sandbox, { filename: 'days.js' });
const days = (sandbox.window.ADVENT && sandbox.window.ADVENT.days) || [];

const planned = new Map(); // day -> { title, ref } from DAYS.md: "N · title · reference · description"
if (existsSync(join(root, 'DAYS.md'))) {
  for (const line of readFileSync(join(root, 'DAYS.md'), 'utf8').split('\n')) {
    const m = line.match(/^(\d{1,2}) · (.+?) · (.+?) · /);
    if (m) planned.set(Number(m[1]), { title: m[2], ref: m[3] });
  }
}

const built = d => d && d.scene && existsSync(join(root, 'scenes', d.scene, 'index.html'));
for (let n = 1; n <= 25; n++) {
  const entry = days.find(d => d.day === n);
  if (built(entry)) continue;
  const plan = entry || planned.get(n) || {};
  console.log(['Day ' + n, plan.title || '(no title planned)', plan.ref || '(no reference planned)'].join(' · '));
  // the day's card in SCENES.md: its anchor is <a id="day-N"></a>
  if (existsSync(join(root, 'SCENES.md'))) {
    const at = readFileSync(join(root, 'SCENES.md'), 'utf8').split('\n').findIndex(l => l.includes('id="day-' + n + '"'));
    if (at >= 0) console.log('Card: SCENES.md#day-' + n + ' (line ' + (at + 1) + ')');
  }
  process.exit(0);
}
console.log('all built');
process.exit(1);
