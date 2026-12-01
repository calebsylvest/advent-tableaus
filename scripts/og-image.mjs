// Makes the share image, assets/og-image.png (1200 × 630): screenshots scripts/og.html, the wide calendar map as of
// 25 December with the wordmark over it, in Chrome for Testing at one device pixel per CSS pixel, with reduced
// motion so the lamps hold still. Our own art only: the map is drawn by calendar.js, the wordmark is Caleb's SVG.
// Run with the site served:  node serve.mjs  then  node scripts/og-image.mjs
// Needs Playwright: installed here (npm i -D playwright), or point PLAYWRIGHT_PKG at a package.json beside one.
import { createRequire } from 'node:module';
import { statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(process.env.PLAYWRIGHT_PKG || import.meta.url);
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:' + (process.env.PORT || 5310) + '/';
const out = fileURLToPath(new URL('../assets/og-image.png', import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + 'scripts/og.html?today=2026-12-25');
await page.waitForLoadState('load');
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
const map = await page.evaluate(() => { const c = document.getElementById('map'), b = c.getBoundingClientRect(); return { w: c.width, h: c.height, cssW: b.width, cssH: b.height, top: b.top, left: b.left }; });
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('map', map.w + '×' + map.h, 'picture px at', (map.cssW / map.w).toFixed(3) + '× from', map.left + ',' + map.top);
console.log('wrote assets/og-image.png,', Math.round(statSync(out).size / 1024) + ' KB');
