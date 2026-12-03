// Cuts pictures with the game's own code and checks them; can also draw contact sheets to look at.
//
//   node tools/check.mjs                         every picture in index.html
//   node tools/check.mjs --pics tools/out/x.json  pictures from a JSON list instead (tools/preview.py writes one)
//     --only id,id     just these pictures
//     --sheet prefix   write prefix.png (painted), prefix-outline.png (as the child first sees it, at --size)
//                      and prefix-small.png (close-ups of the sections too small to tap, tinted red)
//     --size 360       sheet size of one picture, in px     --cols 3   pictures per row
//     --quiet          only print pictures with problems or warnings
//
// Problems (exit code 1): a paint pot no section uses, or broken section outlines.
// Warnings, for pictures not locked yet: section and color counts outside the level's range, the wrong cutting grid,
// too many tiny sections, or slow cutting.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const opt = { size: 360, cols: 3 };
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i].replace(/^--/, '');
  if (a === 'quiet') opt.quiet = true;
  else opt[a] = process.argv[++i];
}
const S = +opt.size, COLS = +opt.cols;
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const gen = page.match(/\/\*GEN\*\/([\s\S]*?)\/\*ENDGEN\*\//)[1];
const { build, buildGeometry } = new Function(gen + '\nreturn { build, buildGeometry };')();
let pics = JSON.parse(opt.pics ? fs.readFileSync(opt.pics, 'utf8') : page.match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
if (opt.only) { const only = opt.only.split(','); pics = pics.filter((p) => only.includes(p.id)); }
const locked = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'locked.json'), 'utf8'));

// What each level aims for. A section is "small" when the widest circle inside it is under 4.5 grid px across
// in radius: too small for a number even when zoomed in, and fiddly to tap.
const LEVEL = {
  1: { sections: [30, 60], colors: [5, 7], res: 240, small: 2 },
  2: { sections: [45, 75], colors: [6, 8], res: 240, small: 2 },
  3: { sections: [140, 200], colors: [8, 10], res: 480, small: 10 },
  4: { sections: [200, 300], colors: [14, 20], res: 480, small: 10 },
  5: { sections: [290, 620], colors: [28, 40], res: 600, small: 20 },
  6: { sections: [520, 820], colors: [29, 52], res: 800, small: 25 },
};
const SMALL = 4.5, SLOW_MS = 1500;
const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };

let problems = 0, warned = 0;
const cut = pics.map((p) => {
  const t0 = performance.now();
  const g = build(p);
  const ms = performance.now() - t0;
  const geo = buildGeometry(g);
  const per = p.colors.map(() => 0);
  for (let r = 0; r < g.n; r++) per[g.color[r]]++;
  const small = [];
  for (let r = 0; r < g.n; r++) if (g.rIn[r] < SMALL) small.push(r);
  const bad = geo.regionLoops.some((loops) => !loops.length || loops.some((pts) => pts.length < 6 || pts.some((v) => !Number.isFinite(v))));
  const issues = [];
  per.forEach((n, i) => { if (!n) issues.push(`paint ${i + 1} is in no section`); });
  if (bad) issues.push('broken section outlines');
  const warns = [];
  const lv = LEVEL[p.level];
  if (!(p.id in locked) && lv) {
    if (g.n < lv.sections[0] || g.n > lv.sections[1]) warns.push(`${g.n} sections, level ${p.level} aims for ${lv.sections.join('-')} (a bigger sp means fewer)`);
    if (p.colors.length < lv.colors[0] || p.colors.length > lv.colors[1]) warns.push(`${p.colors.length} colors, level ${p.level} aims for ${lv.colors.join('-')}`);
    if ((p.res || 240) !== lv.res) warns.push(`res ${p.res || 240}, level ${p.level} uses ${lv.res}`);
    if (small.length > lv.small) warns.push(`${small.length} small sections, level ${p.level} allows about ${lv.small}`);
    if (ms > SLOW_MS) warns.push(`cutting took ${ms.toFixed(0)} ms`);
  }
  problems += issues.length ? 1 : 0;
  warned += warns.length ? 1 : 0;
  if (!opt.quiet || issues.length || warns.length) {
    console.log(`${p.id.padEnd(16)} L${p.level} ${String(p.colors.length).padStart(2)} colors ${String(g.n).padStart(3)} sections ${String(small.length).padStart(2)} small  ${ms.toFixed(0)} ms${p.id in locked ? '  locked' : ''}`);
    if (small.length && !opt.quiet) console.log('   small: ' + small.map((r) => `paint ${g.color[r] + 1} at (${(g.lx[r] * 100 / g.L).toFixed(0)},${(g.ly[r] * 100 / g.L).toFixed(0)})`).join('; '));
    issues.forEach((s) => console.log('   PROBLEM: ' + s));
    warns.forEach((s) => console.log('   warning: ' + s));
  }
  return { p, g, small };
});
console.log(`${pics.length} pictures checked: ${problems ? problems + ' with problems' : 'no problems'}${warned ? `, ${warned} with warnings` : ''}`);

if (opt.sheet) {
  fs.mkdirSync(path.dirname(path.resolve(opt.sheet)), { recursive: true });
  const files = [paintedSheet(), outlineSheet(), smallSheet()].filter(Boolean);
  console.log('sheets: ' + files.join(', '));
}
process.exit(problems ? 1 : 0);

/* ---------- drawing ---------- */
function hex(h) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
function image(w, h) { const px = Buffer.alloc(w * h * 3, 225); return { w, h, px, set(x, y, c) { if (x < 0 || y < 0 || x >= w || y >= h) return; const o = (y * w + x) * 3; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; } }; }
function grid(n, size) { const gap = 12, cols = Math.min(COLS, n); return { gap, cols, w: cols * (size + gap) + gap, h: Math.ceil(n / cols) * (size + gap) + gap, at: (i) => [gap + (i % cols) * (size + gap), gap + Math.floor(i / cols) * (size + gap)] }; }

// The sheet as painted: flat colors, dark lines between colors, lighter lines between sections, a dot per number.
function paintedSheet() {
  const L0 = grid(cut.length, S), img = image(L0.w, L0.h);
  cut.forEach(({ p, g }, idx) => {
    const [ox, oy] = L0.at(idx), sc = g.L / S, st = Math.ceil(sc);
    const pal = p.colors.map(hex), deco = p.deco.map((d) => hex(d.c));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const gx = Math.floor(x * sc), gy = Math.floor(y * sc), i = gy * g.L + gx;
      let c = g.mask[i] ? deco[g.mask[i] - 1] : pal[g.col[i]];
      const rb = (gx < g.L - st && g.reg[i + st] !== g.reg[i]) || (gy < g.L - st && g.reg[i + st * g.L] !== g.reg[i]);
      const cb = (gx < g.L - st && g.col[i + st] !== g.col[i]) || (gy < g.L - st && g.col[i + st * g.L] !== g.col[i]);
      if (cb) c = [42, 51, 80]; else if (rb) c = c.map((v) => Math.round(v * 0.62));
      img.set(ox + x, oy + y, c);
    }
    for (let r = 0; r < g.n; r++) dot(img, ox + Math.floor(g.lx[r] / sc), oy + Math.floor(g.ly[r] / sc), 1, [20, 20, 20]);
  });
  return png(img, opt.sheet + '.png');
}

// The sheet before any paint, as the game draws it at --size: outlines, details, and the numbers that fit (a dot
// where the child has to zoom in first).
function outlineSheet() {
  const L0 = grid(cut.length, S), img = image(L0.w, L0.h);
  const paper = hex('#FFFFFF'), line = hex('#2A3350'), thin = [200, 203, 212], ink = hex('#6A7489');
  cut.forEach(({ p, g }, idx) => {
    const [ox, oy] = L0.at(idx), sc = g.L / S, st = Math.ceil(sc);
    const deco = p.deco.map((d) => hex(d.c));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const gx = Math.floor(x * sc), gy = Math.floor(y * sc), i = gy * g.L + gx;
      const rb = (gx < g.L - st && g.reg[i + st] !== g.reg[i]) || (gy < g.L - st && g.reg[i + st * g.L] !== g.reg[i]);
      const cb = (gx < g.L - st && g.col[i + st] !== g.col[i]) || (gy < g.L - st && g.col[i + st * g.L] !== g.col[i]);
      img.set(ox + x, oy + y, g.mask[i] ? deco[g.mask[i] - 1] : cb ? line : rb ? thin : paper);
    }
    for (let r = 0; r < g.n; r++) {
      const t = g.color[r], natural = g.rIn[r] / sc * (t >= 9 ? 0.85 : 1.1);
      const x = ox + Math.floor(g.lx[r] / sc), y = oy + Math.floor(g.ly[r] / sc);
      if (natural < 7.5) dot(img, x, y, 1, ink);
      else digits(img, String(t + 1), x, y, Math.max(1, Math.round(Math.min(28, natural) * 0.7 / 5)), ink);
    }
  });
  return png(img, opt.sheet + '-outline.png');
}

// Close-ups of the small sections, up to 12 per picture and one picture per row, the small section tinted red.
function smallSheet() {
  const rows = cut.filter((c) => c.small.length);
  if (!rows.length) return null;
  const CROP = 120, WIN = 40, PER = 12, gap = 12;
  const img = image(PER * (CROP + gap) + gap, rows.length * (CROP + gap) + gap);
  rows.forEach(({ p, g, small }, row) => {
    console.log(`small close-ups, row ${row + 1}: ${p.id}`);
    const pal = p.colors.map(hex), deco = p.deco.map((d) => hex(d.c)), sc = WIN / CROP;
    small.slice(0, PER).forEach((r, k) => {
      const ox = gap + k * (CROP + gap), oy = gap + row * (CROP + gap);
      const x0 = Math.round(g.lx[r] - WIN / 2), y0 = Math.round(g.ly[r] - WIN / 2);
      for (let y = 0; y < CROP; y++) for (let x = 0; x < CROP; x++) {
        const gx = x0 + Math.floor(x * sc), gy = y0 + Math.floor(y * sc);
        if (gx < 0 || gy < 0 || gx >= g.L - 1 || gy >= g.L - 1) { img.set(ox + x, oy + y, [255, 255, 255]); continue; }
        const i = gy * g.L + gx;
        let c = g.mask[i] ? deco[g.mask[i] - 1] : pal[g.col[i]];
        if (g.reg[i] === r && !g.mask[i]) c = c.map((v, j) => Math.round(v * 0.45 + [255, 0, 0][j] * 0.55));
        const rb = g.reg[i + 1] !== g.reg[i] || g.reg[i + g.L] !== g.reg[i];
        const cb = g.col[i + 1] !== g.col[i] || g.col[i + g.L] !== g.col[i];
        if (cb) c = [42, 51, 80]; else if (rb) c = c.map((v) => Math.round(v * 0.62));
        img.set(ox + x, oy + y, c);
      }
    });
  });
  return png(img, opt.sheet + '-small.png');
}

function dot(img, x, y, r, c) { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) img.set(x + dx, y + dy, c); }

// Numbers in a 3 x 5 pixel font (FONT, at the top), centred on (x, y).
function digits(img, s, x, y, k, c) {
  const w = (s.length * 4 - 1) * k, h = 5 * k, x0 = x - Math.floor(w / 2), y0 = y - Math.floor(h / 2);
  [...s].forEach((ch, n) => {
    for (let i = 0; i < 15; i++) if (FONT[ch][i] === '1') for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) img.set(x0 + (n * 4 + i % 3) * k + dx, y0 + Math.floor(i / 3) * k + dy, c);
  });
}

function png(img, file) {
  const { w, h, px } = img;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
  return file;
}
