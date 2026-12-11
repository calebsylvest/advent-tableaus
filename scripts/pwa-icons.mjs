// Makes the app icons the web app manifest (manifest.webmanifest) names, from the favicon's pixel star
// (assets/favicon.svg, a 32 × 32 grid of rects), scaled up by whole pixels so it stays crisp. No dependencies:
// it reads the rects and writes the PNGs itself.
//   assets/icon-192.png           the star at 6 × (192 px), corners as in the favicon
//   assets/icon-512.png           the star at 16 × (512 px)
//   assets/icon-maskable-512.png  the star at 10 × (320 px) centred on a full night-blue square, inside the
//                                 maskable safe zone (the middle 80% circle), for Android's shaped icons
// assets/apple-touch-icon.png (180) was made earlier from the same star and stays as it is.
//   node scripts/pwa-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const BG = '#121726'; // the site's --paper, the manifest's background and theme colour
const rects = [...readFileSync(assets + 'favicon.svg', 'utf8').matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#[0-9a-f]{6})"\/>/g)]
  .map(m => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], c: m[5] }));
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

// a size × size RGBA image: an optional full background, then the star's rects at `scale`, offset by `off`
function draw(size, scale, off, bg) {
  const px = Buffer.alloc(size * size * 4);
  const fill = (x0, y0, w, h, c) => {
    const [r, g, b] = rgb(c);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const i = (y * size + x) * 4;
      px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = 255;
    }
  };
  if (bg) fill(0, 0, size, size, bg);
  for (const r of rects) fill(off + r.x * scale, off + r.y * scale, r.w * scale, r.h * scale, r.c);
  return png(size, px);
}

// a minimal PNG: one IDAT, filter 0 on every row
function png(size, px) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const out = { 'icon-192.png': draw(192, 6, 0), 'icon-512.png': draw(512, 16, 0), 'icon-maskable-512.png': draw(512, 10, 96, BG) };
for (const [name, buf] of Object.entries(out)) { writeFileSync(assets + name, buf); console.log('wrote assets/' + name + ' (' + buf.length + ' bytes)'); }
