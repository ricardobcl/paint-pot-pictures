// The README's pictures, drawn from the app itself in a muted headless Chrome: each game caught mid-play, the games
// screen in both languages, the banner, the play buttons, and a short film of a picture being painted. They go to
// docs/readme/. Run it again when a game changes the way it looks, then read the pictures before committing them.
//
//   node tools/readme.mjs                        all of them
//   node tools/readme.mjs tea-count film banner  just these: a game's id, film, hubs, banner or buttons
//
// The banner is made from the game pictures, so make those first. Set CHROME to the browser if it isn't Google Chrome
// in /Applications.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SILENT } from './silent.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'docs', 'readme');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1180, H = 820;  // an iPad Air on its side, in CSS px
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

// ---------- the page, and a browser to drive it ----------
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const file = u.pathname.startsWith('/readme/') ? path.join(OUT, path.basename(u.pathname)) : path.join(ROOT, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': file.endsWith('.webp') ? 'image/webp' : file.endsWith('.png') ? 'image/png' : 'text/html' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const profile = fs.mkdtempSync(path.join(ROOT, 'tools', 'out', 'chrome-'));
const proc = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
let port, target;
for (let i = 0; i < 100 && !port; i++) { try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); } }
for (let i = 0; port && i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await sleep(100); } }
if (!target) { console.error(`Chrome didn't start: ${CHROME}`); proc.kill(); process.exit(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const waiting = new Map();
ws.addEventListener('message', (m) => {
  const d = JSON.parse(m.data);
  if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR', (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 300));
});
const send = (method, params = {}) => new Promise((r, no) => {
  const i = ++id;
  waiting.set(i, (d) => (d.error ? no(new Error(`${method}: ${d.error.message}`)) : r(d.result)));
  ws.send(JSON.stringify({ id: i, method, params }));
});
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(`in the page: ${(r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0]}`);
  return r.result.value;
};
const until = async (expr, ms = 10000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(expr).catch(() => false)) return true; await sleep(50); } return false; };
await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: SILENT });  // --mute-audio leaves the Mac's voice on
await send('Runtime.enable');
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
// The same rounds every time, so the pictures only change when the games do.
await send('Page.addScriptToEvaluateOnNewDocument', { source: `{ let s = 7; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }` });

let size = [W, H];
const view = (w, h, scale = 1) => {
  size = [w, h];
  return send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: true, screenOrientation: w > h ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } });
};
// The middle of the i-th element sel matches, or null.
const at = (sel, i = 0) => ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${i}]; if (!e || !e.getClientRects().length) return null;
  const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`);
const fingers = (type, pts = []) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1, radiusX: 6, radiusY: 6, force: 1 })) });
const frames = (n = 2) => ev(`new Promise((r) => { let k = ${n}; const f = () => (--k > 0 ? requestAnimationFrame(f) : r(true)); requestAnimationFrame(f); setTimeout(() => r(false), 1000); })`);
// A finger on an element (a selector, and which match) or a point.
async function tap(sel, i = 0) {
  const p = typeof sel === 'string' ? await at(sel, i) : sel;
  if (!p) throw new Error(`nothing to tap at ${sel} ${i}`);
  await fingers('touchStart', [[p.x, p.y]]);
  await fingers('touchEnd');
  await sleep(150);
}
// A finger along points, in steps between them.
async function swipe(pts, steps = 6) {
  await fingers('touchStart', [pts[0]]);
  for (let k = 1; k < pts.length; k++) for (let s = 1; s <= steps; s++) {
    await fingers('touchMove', [[pts[k - 1][0] + ((pts[k][0] - pts[k - 1][0]) * s) / steps, pts[k - 1][1] + ((pts[k][1] - pts[k - 1][1]) * s) / steps]]);
  }
  await frames(1);
  await fingers('touchEnd');
  await sleep(150);
}

// Open an address on a clean device: nothing saved but the language and what `saved` holds (key: value, both strings).
async function open(hash, { lang = 'en', saved = {}, w = W, h = H, scale = 1 } = {}) {
  await view(w, h, scale);
  await send('Page.navigate', { url: base });
  await until(`document.readyState === 'complete'`);
  await ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:settings', ${JSON.stringify(JSON.stringify({ lang }))});
    ${Object.entries(saved).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ')}`);
  await send('Page.navigate', { url: `${base}?${Math.random().toString(36).slice(2, 7)}#${hash}` });
  await until(`document.readyState === 'complete'`);
  await ev('document.fonts.ready.then(() => true)');
  await sleep(1200);  // the game settles, and a tap this soon would count as the second tap of the one that opened it
}

async function shot(file, { scale = 0.7, quality = 82, format = 'webp', clip } = {}) {
  await ev('document.fonts.ready.then(() => true)');
  const r = await send('Page.captureScreenshot', { format, quality: format === 'png' ? undefined : quality, captureBeyondViewport: false,
    clip: { x: 0, y: 0, width: size[0], height: size[1], ...clip, scale } });
  const data = Buffer.from(r.data, 'base64');
  if (file) { fs.writeFileSync(path.join(OUT, file), data); console.log(`docs/readme/${file}  ${Math.round(data.length / 1024)} KB`); }
  return data;
}

// ---------- painting ----------
// Paint the way a child would, through the page's own pointer events. On the board, the sections that want the chosen
// paint show as a pale wash of its colour: each patch of wash is one section, tapped once, at its point farthest from an
// edge, so no tap is a wrong one. Up to n sections, or with n = 0 about a quarter of those left, top to bottom. When the
// ones left are too small to find, it picks the next pot. How many sections it painted.
const PAINT_SOME = (n) => `(() => {
  const cv = document.getElementById('cv'), r = cv.getBoundingClientRect(), W = cv.width, H = cv.height;
  const img = cv.getContext('2d').getImageData(0, 0, W, H).data;
  const pot = document.querySelector('#pots [aria-checked="true"]:not(:disabled)');
  if (!pot) return 0;
  const hex = getComputedStyle(pot).getPropertyValue('--c').trim(), c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const hi = lum > 0.72 ? [96, 122, 170].map((v) => Math.round(255 + (v - 255) * 0.24)) : c.map((v) => Math.round(255 + (v - 255) * 0.4));
  // how far each wash pixel is from the edge of its patch, in two passes
  const d = new Uint16Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = Math.abs(img[i * 4] - hi[0]) <= 6 && Math.abs(img[i * 4 + 1] - hi[1]) <= 6 && Math.abs(img[i * 4 + 2] - hi[2]) <= 6 ? 9999 : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], (x ? d[i - 1] : 0) + 1, (y ? d[i - W] : 0) + 1); }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], (x < W - 1 ? d[i + 1] : 0) + 1, (y < H - 1 ? d[i + W] : 0) + 1); }
  // each patch, and its deepest point
  const seen = new Uint8Array(W * H), patches = [];
  for (let s = 0; s < W * H; s++) {
    if (!d[s] || seen[s]) continue;
    let best = s;
    const stack = [s];
    seen[s] = 1;
    while (stack.length) {
      const i = stack.pop(), x = i % W;
      if (d[i] > d[best]) best = i;
      for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && d[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
    }
    if (d[best] >= 2) patches.push(best);
  }
  const key = 'paintpots:v2:' + location.hash.slice(1), count = () => (localStorage.getItem(key) || '').split('1').length - 1;
  const start = count(), most = ${n} || Math.max(2, Math.ceil(patches.length / 4));
  let pid = window.__pid || 100;
  for (const i of patches.slice(0, most)) {
    const x = r.left + ((i % W) + 0.5) * r.width / W, y = r.top + (Math.floor(i / W) + 0.5) * r.height / H;
    for (const type of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(type, { pointerId: pid, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true }));
    pid++;
  }
  window.__pid = pid;
  if (count() === start) {
    const pots = [...document.querySelectorAll('#pots .pot')], next = pots.slice(pots.indexOf(pot) + 1).concat(pots).find((p) => p !== pot && !p.disabled);
    if (next) next.click();
  }
  return count() - start;
})()`;
const LEFT = `document.querySelectorAll('#pots .pot:not(:disabled)').length`;

async function openPicture(pic) {
  await open(pic);
  await until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden && document.getElementById('cv').width > 0`, 30000);
  await sleep(800);
}

// A frame of the film: a still WebP and how long it shows.
const film = [];
async function frame(ms) { film.push({ data: await shot(null, { scale: 0.55, quality: 66 }), ms }); }

// Still WebPs (as Chrome writes them) put together as one animated WebP that loops.
function animatedWebp(list) {
  const u24 = (v) => { const b = Buffer.alloc(3); b.writeUIntLE(v, 0, 3); return b; };
  const chunk = (tag, body) => { const head = Buffer.alloc(8); head.write(tag, 0, 'ascii'); head.writeUInt32LE(body.length, 4); return Buffer.concat([head, body, Buffer.alloc(body.length & 1)]); };
  const chunks = (data) => { const out = []; for (let o = 12; o + 8 <= data.length;) { const len = data.readUInt32LE(o + 4); out.push({ tag: data.toString('ascii', o, o + 4), raw: data.subarray(o, o + 8 + len + (len & 1)) }); o += 8 + len + (len & 1); } return out; };
  const vp8 = chunks(list[0].data).find((c) => c.tag === 'VP8 ').raw;
  const w = vp8.readUInt16LE(14) & 0x3fff, h = vp8.readUInt16LE(16) & 0x3fff;  // from the key frame's header
  const body = [Buffer.from('WEBP'), chunk('VP8X', Buffer.concat([Buffer.from([0x02, 0, 0, 0]), u24(w - 1), u24(h - 1)])),
    chunk('ANIM', Buffer.from([255, 255, 255, 255, 0, 0]))];
  for (const f of list) {
    const own = chunks(f.data).filter((c) => c.tag === 'VP8 ' || c.tag === 'ALPH' || c.tag === 'VP8L').map((c) => c.raw);
    body.push(chunk('ANMF', Buffer.concat([u24(0), u24(0), u24(w - 1), u24(h - 1), u24(f.ms), Buffer.from([0x02]), ...own])));
  }
  const all = Buffer.concat(body), head = Buffer.alloc(8);
  head.write('RIFF', 0, 'ascii');
  head.writeUInt32LE(all.length, 4);
  return Buffer.concat([head, all]);
}

// ---------- each game, caught mid-play ----------
const STAGES = {
  // the rainbow unicorn with its rainbow painted, and its sky and clouds still to do
  paint: async () => {
    await openPicture('rainbow-unicorn');
    await ev(`document.querySelector('#pots .pot[data-t="2"]').click()`);
    for (let i = 0; i < 60 && (await ev(`+document.querySelector('#pots [aria-checked="true"]').dataset.t`)) <= 7; i++) { await ev(PAINT_SOME(40)); await sleep(150); }
    await sleep(1200);
  },
  // the cat half colored, as a child would, with a different tool for each part
  'coloring-book': async () => {
    const S = '#game-coloring-book', key = (k) => `paintpots:v2:game:coloring-book:${k}`;
    await open('coloring-book/cat', { saved: { [key('level')]: '5', [key('taught')]: 'true' } });
    await until(`document.querySelector('${S} .play-stage').dataset.state === 'color'`, 30000);
    // each area: [x, y] well inside it, its share of the sheet, the sides it touches, its paint, and its box
    const areas = JSON.parse(await ev(`document.querySelector('${S} .play-stage').dataset.areas`));
    const r = await ev(`(() => { const b = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width }; })()`);
    const pt = (x, y) => [r.x + (x * r.w) / 100, r.y + (y * r.w) / 100];
    const find = (paint, f = () => true) => areas.filter((a) => a[4] === paint && f(a)).sort((p, q) => q[2] - p[2]);
    const scribble = async (a, rows, part = 1) => {
      const [x, y, , , , x0, y0, x1, y1] = a, pts = [pt(x, y)];
      for (let i = 0; i <= rows * part; i++) { const yy = y0 + ((y1 - y0) * (i + 0.5)) / (rows + 1); pts.push(pt(i % 2 ? x1 - 1 : x0 + 1, yy)); }
      await swipe(pts, 3);
    };
    const use = async (tool, color) => { await tap(`${S} .pc-tool[data-tool="${tool}"]`); await tap(`${S} .pc-swatch[data-color="${color}"]`); };
    await use('crayon', '#FF7FB6');
    for (const ear of find('#FF8FA8', (a) => a[1] < 40)) await scribble(ear, 6);
    await use('crayon', '#FF8A1F');
    await scribble(find('#F6A23F', (a) => a[1] < 70)[0], 16);
    await use('fill', '#8BD346');
    for (const eye of find('#7ACC5A')) await tap({ x: pt(eye[0], eye[1])[0], y: pt(eye[0], eye[1])[1] });
    await use('brush', '#5BC4F1');
    await scribble(find('#4BA6E6')[0], 4);
    await use('glitter', '#FFD21F');
    const bell = find('#FFD447')[0];
    await scribble(bell, 3);
    await use('marker', '#FF8A1F');
    await scribble(find('#F6A23F', (a) => a[1] > 80)[0], 8, 0.6);
    await sleep(900);
  },
  // the house at 5: the roof, the sun and the door colored in, the walls half done, the rest still pale tints
  'magic-crayon': async () => {
    const S = '#game-magic-crayon', key = (k) => `paintpots:v2:game:magic-crayon:${k}`;
    await open('magic-crayon/house', { saved: { [key('level')]: '5', [key('taught')]: 'true' } });
    await until(`document.querySelector('${S} .play-stage').dataset.state === 'color'`, 30000);
    // each area: [x, y] well inside it, its share of the sheet, the sides it touches, its paint, its box, what it needs
    const areas = JSON.parse(await ev(`document.querySelector('${S} .play-stage').dataset.areas`));
    const r = await ev(`(() => { const b = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width }; })()`);
    const pt = (x, y) => [r.x + (x * r.w) / 100, r.y + (y * r.w) / 100];
    const find = (paint) => areas.filter((a) => a[4] === paint).sort((p, q) => q[2] - p[2]);
    const scribble = async (a, rows, part = 1) => {
      const [x, y, , , , x0, y0, x1, y1] = a, pts = [pt(x, y)];
      for (let i = 0; i <= rows * part; i++) { const yy = y0 + ((y1 - y0) * (i + 0.5)) / (rows + 1); pts.push(pt(i % 2 ? x1 - 1 : x0 + 1, yy)); }
      await swipe(pts, 3);
    };
    for (const [paint, rows] of [['#E5484D', 9], ['#FFC21A', 4], ['#8B5A2B', 5]]) {
      await tap(`${S} .mc-crayon[data-color="${paint}"]`);
      for (const a of find(paint)) await scribble(a, rows);
    }
    await tap(`${S} .mc-crayon[data-color="#FFD9A8"]`);
    await scribble(find('#FFD9A8')[0], 12, 0.4);
    await sleep(1500);
  },
  // a sun, a cloud, a house and a flower printed, and a heart stencil down with pink spray over it
  'stencil-art': async () => {
    const S = '#game-stencil-art', key = (k) => `paintpots:v2:game:stencil-art:${k}`;
    await open('stencil-art', { saved: { [key('level')]: '5', [key('taught')]: 'true' } });
    await until(`document.querySelector('${S} .play-stage').dataset.state === 'play'`, 30000);
    const r = await ev(`(() => { const b = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width }; })()`);
    const pt = (x, y) => [r.x + (x * r.w) / 100, r.y + (y * r.w) / 100], u = r.w / 100;
    const card = async () => JSON.parse(await ev(`document.querySelector('${S} .play-stage').dataset.card`));
    const stencil = async (shape, x, y, tool, color, bigger) => {
      await tap(`${S} .sa-pick[data-shape="${shape}"]`);
      for (let i = 0; i < bigger; i++) await tap(`${S} .sa-bigger`);
      const g = await at(`${S} .sa-grip`), c = await card();
      await swipe([[g.x, g.y], [g.x + (x - c[0]) * u, g.y + (y - c[1]) * u]], 8);
      await tap(`${S} .pc-tool[data-tool="${tool}"]`);
      await tap(`${S} .pc-swatch[data-color="${color}"]`);
    };
    const scrub = async (rows, part = 1) => {
      const [x, y, , s] = await card(), h = s * 0.58, pts = [];
      const in2 = (v) => Math.max(2, Math.min(98, v));
      for (let i = 0; i <= rows * part; i++) pts.push(pt(in2(i % 2 ? x + h : x - h), in2(y - h + (2 * h * i) / rows)));
      await swipe(pts, 3);
    };
    for (const [shape, x, y, tool, color, bigger] of [['sun', 24, 24, 'saSponge', '#FFD21F', 0], ['cloud', 72, 22, 'saSpray', '#5BC4F1', 1], ['house', 32, 66, 'crayon', '#E8383D', 1],
      ['flower', 78, 78, 'saChalk', '#8E5CE6', 0]]) {
      await stencil(shape, x, y, tool, color, bigger);
      await scrub(9);
      if (tool === 'saSpray') await scrub(11);
      await tap(`${S} .sa-lift`);
      await sleep(1000);
    }
    await stencil('heart', 66, 50, 'saSpray', '#FF7FB6', 0);
    await scrub(9, 0.7);
    await sleep(900);
  },
  stickers: async () => {
    await open('stickers');
    await until(`document.querySelectorAll('.tray-sticker').length > 30`);
    const spots = [[0.22, 0.62], [0.5, 0.75], [0.75, 0.6], [0.4, 0.45], [0.86, 0.82], [0.12, 0.85]];
    const which = [0, 4, 7, 9, 11, 2];
    for (let k = 0; k < spots.length; k++) {
      const s = await at('.tray-sticker', which[k]), to = await ev(`(() => { const r = document.getElementById('scene-cv').getBoundingClientRect(); return [r.left + r.width * ${spots[k][0]}, r.top + r.height * ${spots[k][1]}]; })()`);
      await swipe([[s.x, s.y], [s.x, s.y - 60], to], 8);
    }
    const c = await ev(`(() => { const r = document.getElementById('scene-cv').getBoundingClientRect(); return { x: r.left + 10, y: r.top + 10 }; })()`);
    await tap(c);
  },
  dressup: async () => {
    await open('dressup');
    await until(`document.querySelectorAll('.dress-opt').length > 3`);
    for (let i = 0; i < 3; i++) { await ev(`document.getElementById('dress-random').click()`); await sleep(300); }
    await sleep(600);
  },
  'mix-a-color': async () => {
    await open('mix-a-color');
    await until(`!!document.querySelector('#game-mix-a-color .mx-pot') && !!document.querySelector('#game-mix-a-color .play-stage').dataset.target`);
    const target = await ev(`document.querySelector('#game-mix-a-color .play-stage').dataset.target`);
    const recipe = { orange: 'ry', green: 'yb', purple: 'rb' }[target] || 'ry';
    await tap(`#game-mix-a-color .mx-pot[data-pot="${recipe[0]}"]`);
    await sleep(700);
    await tap(`#game-mix-a-color .mx-pot[data-pot="${recipe[1]}"]`);
    await sleep(700);
    // a finger once round the bowl
    const c = await ev(`(() => { const r = document.querySelector('#game-mix-a-color .mx-bowl').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.width * 0.42, w: r.width }; })()`);
    await swipe(Array.from({ length: 19 }, (_, i) => [c.x + Math.cos((i / 12) * Math.PI * 2) * c.w * 0.25, c.y + Math.sin((i / 12) * Math.PI * 2) * c.w * 0.07]), 1);
    await sleep(900);
  },
  'pixel-pictures': async () => {
    const S = '#game-pixel-pictures';
    await open('pixel-pictures/unicorn', { saved: { 'paintpots:v2:game:pixel-pictures:taught': 'true' } });
    await until(`document.querySelectorAll('${S} .px-sq').length === 169`);
    const [x, y, s] = await ev(`(() => { const r = document.querySelector('${S} .px-sq').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; })()`);
    // the first three paints with a finger to and fro over it all, then half of the fourth
    for (const rows of [13, 13, 13, 6]) await swipe(Array.from({ length: rows * 2 }, (_, i) => [x + (i % 4 === 1 || i % 4 === 2 ? 12 * s : 0), y + (i >> 1) * s]), 1);
    await sleep(900);
  },
  // copying a wall: a flower tile with one petal still bare, on the whole wall, under the wall to copy
  'azulejo-wall': async () => {
    const key = (k) => `paintpots:v2:game:azulejo-wall:${k}`;
    await open('azulejo-wall', { saved: { [key('level')]: '3', [key('paint')]: '"p"', [key('r3')]: '{"i":7,"p":"syggg-wy"}' } });
    await until(`document.querySelectorAll('#game-azulejo-wall .az-cell .az-area').length > 0`);
    await sleep(1200);
  },
  band: async () => {
    await open('band');
    await until(`document.querySelectorAll('#game-band .bnd-cell').length > 0`);
    for (const [r, s] of [[0, 0], [0, 2], [1, 1], [1, 3], [0, 3]]) await tap(`#game-band .bnd-cell[data-row="${r}"][data-step="${s}"]`);
    await sleep(400);
  },
  bakery: async () => {
    // a birthday: the unicorn is 5, and once the cake is out of the oven its candles burn while friends in party hats sing
    const key = (k) => `paintpots:v2:game:bakery:${k}`;
    const order = { shape: 'round', tiers: 2, sponge: 0, frost: 0, tops: { candle: 5 }, bday: 5, need: ['tiers', 'frost', 'tops'] };
    await open('bakery', { saved: { [key('level')]: '5', [key('mode')]: '"orders"', [key('coins')]: '12',
      [key('orders')]: JSON.stringify({ level: 5, served: 0, queue: [{ who: 'unicorn', order }] }) } });
    await until(`document.getElementById('game-bakery').dataset.phase === 'build' && !!document.getElementById('game-bakery').dataset.order`);
    await tap('#game-bakery .bk-tab[data-tab="tiers"]');
    await tap('#game-bakery .bk-opt[data-opt="2"]');
    await tap('#game-bakery .bk-tab[data-tab="frost"]');
    await tap('#game-bakery .bk-opt[data-opt="0"]');
    await tap('#game-bakery .bk-tab[data-tab="tops"]');
    for (let i = 0; i < 5; i++) await tap('#game-bakery .bk-opt[data-top="candle"]');
    await tap('#game-bakery .bk-oven');
    await until(`document.getElementById('game-bakery').dataset.phase === 'party' && document.getElementById('game-bakery').dataset.friends === '2'`, 10000);
    await sleep(3000);
  },
  puzzles: async () => {
    await open('puzzles', { saved: { 'paintpots:v2:settings': JSON.stringify({ lang: 'en', pieces: 9 }) } });
    await until(`document.querySelectorAll('#puzzle-shelf .card').length > 0 && !document.querySelector('#puzzle-shelf .card').classList.contains('is-loading')`, 20000);
    await ev(`[...document.querySelectorAll('#puzzle-shelf .card')].find((c) => /Fish/.test(c.textContent)).click()`);
    await until(`document.querySelectorAll('.piece').length === 9 && document.getElementById('jig-loading').hidden`, 20000);
    await sleep(800);
    for (let i = 0; i < 4; i++) {
      const m = await ev(`(() => {
        const all = [...document.querySelectorAll('.piece')], pcs = all.filter((e) => e.style.zIndex !== '1' && !e.hidden);
        if (!pcs.length) return null;
        const cols = Math.max(...all.map((e) => +e.dataset.c)) + 1, rows = Math.max(...all.map((e) => +e.dataset.r)) + 1;
        const e = pcs.sort((a, b) => b.style.zIndex - a.style.zIndex)[0], r = e.getBoundingClientRect(), bd = document.getElementById('jig-board').getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, tx: bd.left + (+e.dataset.c + 0.5) * bd.width / cols, ty: bd.top + (+e.dataset.r + 0.5) * bd.height / rows };
      })()`);
      if (!m) break;
      await swipe([[m.x, m.y], [m.tx, m.ty]], 8);
      await sleep(600);
    }
  },
  memory: async () => {
    await open('memory', { saved: { 'paintpots:v2:settings': JSON.stringify({ lang: 'en', pairs: 6 }) } });
    await until(`document.querySelectorAll('.mcard').length === 12`);
    await sleep(500);
    const cards = await ev(`[...document.querySelectorAll('.mcard')].map((e) => e.dataset.pic)`);
    const pairs = [...new Set(cards)].slice(0, 3);
    for (const p of pairs) for (let i = 0; i < cards.length; i++) if (cards[i] === p) { await tap('.mcard', i); await sleep(250); }
    await sleep(900);
    const lone = cards.findIndex((c) => !pairs.includes(c));
    await tap('.mcard', lone);
    await sleep(700);
  },
  dots: async () => {
    await open('dots', { saved: { 'paintpots:v2:settings': JSON.stringify({ lang: 'en', dots: 20 }) } });
    await until(`document.querySelectorAll('#dots-shelf .card').length > 30 && !document.querySelector('#dots-shelf .card.is-loading')`, 30000);
    await ev(`document.querySelectorAll('#dots-shelf .card')[3].click()`);
    await until(`!document.getElementById('dot-next').hidden`);
    await sleep(500);
    for (let i = 0; i < 20; i++) { await tap('#dot-next'); await sleep(120); }
    await until(`!document.getElementById('dot-done').hidden`);
    await sleep(1500);
    // the sticker it earned pops up over the picture just then; the Sticker Book has a picture of its own
    await ev(`document.querySelectorAll('.earned').forEach((e) => e.remove())`);
  },
  'shadow-fill': async () => {
    await open('shadow-fill');
    await until(`!!document.querySelector('#game-shadow-fill .sf-piece[data-tx]') && document.querySelector('#game-shadow-fill .sf-board').width > 0`);
    await sleep(500);
    // the first piece that is already turned the right way, dragged into its place in the shadow
    const p = await ev(`(() => { const s = document.querySelector('#game-shadow-fill .play-stage').getBoundingClientRect();
      const e = [...document.querySelectorAll('#game-shadow-fill .sf-piece')].find((e) => e.dataset.ok === '1'); if (!e) return null;
      const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, tx: s.left + +e.dataset.tx, ty: s.top + +e.dataset.ty }; })()`);
    if (p) await swipe([[p.x, p.y], [p.tx, p.ty]], 10);
    await sleep(900);
  },
  'hedge-maze': async () => {
    await open('hedge-maze');
    await until(`!!document.querySelector('#game-hedge-maze .hm-princess') && document.querySelector('#game-hedge-maze .hm-board').width > 0`);
    const pts = await ev(`(() => { const r = document.querySelector('#game-hedge-maze .hm-board').getBoundingClientRect(), d = document.querySelector('#game-hedge-maze .play-stage').dataset.route;
      return d.split(';').map((p) => { const [x, y] = p.split(',').map(Number); return [r.left + x * r.width, r.top + y * r.height]; }); })()`);
    await swipe(pts.slice(0, Math.ceil(pts.length * 0.6)), 4);
    await sleep(800);
  },
  'castle-builder': async () => {
    // the gatehouse copied from its card, all but its flag and one tower's roof: the card lights up what's built
    await open('castle-builder/gatehouse', { saved: { 'paintpots:v2:game:castle-builder:built': '9' } });
    await until(`!!document.querySelector('#game-castle-builder .play-stage').dataset.board && !!document.querySelector('#game-castle-builder .cb-bin')`);
    const S = await ev(`(() => { const s = document.querySelector('#game-castle-builder .play-stage'), r = s.getBoundingClientRect(), [x0, gy, u] = s.dataset.board.split(',').map(Number);
      return { x0: r.left + x0, gy: r.top + gy, u, target: JSON.parse(s.dataset.target) }; })()`);
    const WIDE = { brick: 2, arch: 2, roof: 2 };
    for (const p of S.target.filter((q) => !(q.t === 'flag' || (q.t === 'cone' && q.c > 3))).sort((a, b) => a.r - b.r || a.c - b.c)) {
      const bin = await at(`#game-castle-builder .cb-bin[data-type="${p.t}"]`);
      await swipe([[bin.x, bin.y], [bin.x, bin.y - 40], [S.x0 + (p.c + (WIDE[p.t] || 1) / 2) * S.u, S.gy - 3 * S.u]], 6);
      await sleep(350);
    }
    await sleep(600);
  },
  'peekaboo-farm': async () => {
    // the middle level: the cow eating in the barn, the hen on her eggs and the duck splashing in the pond
    await open('peekaboo-farm', { saved: { 'paintpots:v2:game:peekaboo-farm:level': '2', 'paintpots:v2:game:peekaboo-farm:seen': 'true' } });
    await until(`!!document.querySelector('#game-peekaboo-farm .pf-place canvas')`);
    for (const id of ['barn', 'henhouse', 'pond']) {
      const p = await at(`#game-peekaboo-farm .pf-place[data-place="${id}"]`);
      await tap({ x: p.x, y: p.y + p.h * 0.1 });
    }
    await sleep(1000);
  },
  'arrow-trail': async () => {
    await open('arrow-trail');
    await until(`!!document.querySelector('#game-arrow-trail .at-car') && document.querySelector('#game-arrow-trail .at-board').width > 0`);
    await sleep(600);
  },
  'paint-drop': async () => {
    await open('paint-drop');
    await until(`!!document.querySelector('#game-paint-drop .pd-ghost')`);
    // three puzzles: each part dragged onto its shadow (it rides a quarter of a cell above the finger), then the tap
    // poured; the first two paint part of the picture, and the third is caught with its drop falling
    for (let k = 0; k < 3; k++) {
      await until(`document.querySelector('#game-paint-drop .pd-stage').dataset.state === 'ready' && !!document.querySelector('#game-paint-drop .pd-ghost')`);
      await sleep(400);
      const ghosts = await ev(`[...document.querySelectorAll('#game-paint-drop .pd-ghost')].map((g) => { const r = g.getBoundingClientRect(); return { id: g.dataset.id, x: r.left + r.width / 2, y: r.top + r.height / 2, cell: r.width }; })`);
      for (const g of ghosts) {
        const s = await at(`#game-paint-drop .pd-slot[data-id="${g.id}"]`);
        if (s) await swipe([[s.x, s.y], [g.x, g.y + g.cell / 4]], 10);
        await sleep(300);
      }
      await tap('#game-paint-drop .pd-tap:not(:disabled)');
      if (k < 2) await until(`document.querySelector('#game-paint-drop .pd-stage').dataset.idx === '${k + 1}'`, 15000);
    }
    await sleep(700);
  },
  'first-sound': async () => {
    await open('first-sound');
    if (await until(`!document.querySelector('#game-first-sound .fs-sound').hidden`, 3000)) await tap('#game-first-sound .fs-silent');
    await sleep(1500);
  },
  'windowsill-garden': async () => {
    // three flowers in bloom and a bud: a plant grows a stage for each day it was watered before today
    const d = new Date(), t = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    const grown = (k, c, p) => ({ k, c, p: t - p, w: Array.from({ length: p + 1 }, (_, i) => t - p + i) });
    const garden = { pots: [grown('tulip', 'red', 6), grown('sunflower', 'yellow', 6), grown('daisy', 'white', 3), grown('poppy', 'blue', 6)],
      planted: t - 6, job: 0, colors: [], kinds: [], vase: [], book: [], seen: [4, 4, 2, 4] };
    await open('windowsill-garden', { saved: { 'paintpots:v2:game:windowsill-garden:garden': JSON.stringify(garden) } });
    await until(`!!document.querySelector('#game-windowsill-garden .wg-pot canvas')?.width`);
    await sleep(1500);
  },
  // four dominoes laid, colors matching, her turn, with the teddy across the top
  'domino-train': async () => {
    const D = (v) => ({ v, n: [false, false] });
    const game = { level: 4, kind: 'col', track: [D([2, 2]), D([2, 3]), D([3, 1]), D([1, 1]), D([1, 0])], hands: [[D([0, 2]), D([3, 3]), D([1, 2])], [D([3, 1]), D([2, 2]), D([0, 3])]], turn: 0, over: false };
    await open('domino-train', { saved: { 'paintpots:v2:game:domino-train:level': '4', 'paintpots:v2:game:domino-train:players': '1', 'paintpots:v2:game:domino-train:game': JSON.stringify(game) } });
    await until(`document.querySelector('#game-domino-train .play-stage')?.dataset.phase === 'turn'`);
    await sleep(600);
  },
  // two boards at the same kind, four squares covered, and a card turned over in the middle
  'picture-lotto': async () => {
    await open('picture-lotto', { saved: { 'paintpots:v2:game:picture-lotto:level': '5', 'paintpots:v2:game:picture-lotto:players': '2' } });
    await until(`document.querySelector('#game-picture-lotto .play-stage')?.dataset.phase === 'deck'`);
    for (let k = 0; k < 5; k++) {
      await tap('#game-picture-lotto .pl-card');
      await until(`document.querySelector('#game-picture-lotto .play-stage').dataset.phase === 'up'`);
      if (k === 4) break;
      await tap(await ev(`(() => { const k = document.querySelector('#game-picture-lotto .play-stage').dataset.upkey;
        const r = [...document.querySelectorAll('#game-picture-lotto .pl-sq')].find((s) => !s.dataset.covered && s.dataset.key === k).getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`));
      await sleep(700);
    }
    await sleep(900);
  },
  // the music has stopped: a pose card, and the dancer frozen in its pose with snowflakes round her
  'freeze-statues': async () => {
    await open('freeze-statues', { saved: { 'paintpots:v2:game:freeze-statues:level': '5',
      'paintpots:v2:game:freeze-statues:round': JSON.stringify({ level: 5, done: 2, songs: [0, 3, 4], plan: Array(6).fill('copy') }) } });
    await tap('#game-freeze-statues .fz-silent');
    await sleep(500);
    await tap('#game-freeze-statues .fz-go');
    await until(`document.querySelector('#game-freeze-statues .play-stage').dataset.phase === 'frozen'`, 15000);
    await sleep(1500);
  },
  'weather-wardrobe': async () => {
    // a rainy day: the princess in her raincoat, the rain boots still in the wardrobe beside a sun hat and sunglasses
    const round = { v: 1, level: 4, now: 'rain', later: null, offer: ['sunHat', 'raincoat', 'wellies', 'sunglasses'], need: ['raincoat', 'wellies'], pack: [], worn: ['raincoat'], bag: [], phase: 'dress', glow: [] };
    await open('weather-wardrobe', { saved: { 'paintpots:v2:game:weather-wardrobe:level': '4', 'paintpots:v2:game:weather-wardrobe:round': JSON.stringify(round) } });
    await until(`!!document.querySelector('#game-weather-wardrobe .ww-item canvas')?.width`);
    await sleep(1200);
  },
  'little-lab': async () => {
    // 6+: the big log floated, the little coin and the peeled orange sank, and the clay boat carries three cupcakes
    const round = { v: 1, level: 6, things: [{ id: 'log', at: 'float', u: null, guess: 'sink' }, { id: 'coin', at: 'sink', u: null, guess: 'sink' }, { id: 'peeled', at: 'sink', u: null, guess: 'float' }],
      phase: 'load', mats: [], clay: { guess: 'sink', shape: 3, boatGuess: 'float', cakes: 3 } };
    await open('little-lab', { saved: { 'paintpots:v2:game:little-lab:level': '6', 'paintpots:v2:game:little-lab:round': JSON.stringify(round) } });
    await until(`document.querySelector('#game-little-lab .play-stage').dataset.calm === '1'`);
    await sleep(1200);
  },
  'sticker-book': async () => {
    // the first page with six stickers earned and two still to come, all seen already so nothing is landing
    await open('sticker-book');
    await until(`[...document.querySelectorAll('#game-sticker-book .sb-slot')].filter((s) => s.dataset.id).length === 8`);
    const ids = await ev(`[...document.querySelectorAll('#game-sticker-book .sb-slot')].map((s) => s.dataset.id)`);
    const got = ids.filter((_, i) => i !== 3 && i !== 6), book = got.map((id, i) => ({ id, from: 'paint', at: Date.now() - (got.length - i) * 864e5 }));
    await open('sticker-book', { saved: { 'paintpots:v2:sticker-book': JSON.stringify(book), 'paintpots:v2:game:sticker-book:seen': JSON.stringify(got) } });
    await until(`document.querySelector('#game-sticker-book [data-got]:not(.sb-slot)')?.dataset.got === '${got.length}'`);
    await sleep(800);
  },
  'icing-pipes': async () => {
    // two icings at 6+: the first way joined up and its cupcake iced, the second way joined from its bag partway
    await open('icing-pipes', { saved: { 'paintpots:v2:game:icing-pipes:level': '6' } });
    await until(`!!document.querySelector('#game-icing-pipes .ip-piece') && document.querySelector('#game-icing-pipes .ip-board').width > 0`);
    const ps = await ev(`[...document.querySelectorAll('#game-icing-pipes .ip-piece')].map((e) => ({ k: +e.dataset.cell, t: e.dataset.type, rot: +e.dataset.rot, sol: +e.dataset.sol, way: +e.dataset.way }))`);
    for (const p of ps) {
      if (p.t === 'X' || p.way < 0 || (p.way === 1 && p.k % 5 > 1)) continue;
      for (let n = p.t === 'I' ? (p.sol - p.rot + 4) % 2 : (p.sol - p.rot + 4) % 4; n > 0; n--) { await tap(`#game-icing-pipes .ip-piece[data-cell="${p.k}"]`); await sleep(150); }
    }
    await sleep(2500);
  },
  'cupcake-grid': async () => {
    // 6+: a few cases and toppings put on, the rest still to do
    await open('cupcake-grid', { saved: { 'paintpots:v2:game:cupcake-grid:level': '6' } });
    await until(`!!document.querySelector('#game-cupcake-grid .cg-cake') && document.querySelector('#game-cupcake-grid .cg-board').width > 0`);
    const cs = await ev(`[...document.querySelectorAll('#game-cupcake-grid .cg-cake')].map((e) => ({ k: +e.dataset.k, top: e.dataset.top, want: e.dataset.want, cas: e.dataset.case, wantcase: e.dataset.wantcase }))`);
    const put = async (kind, v, k) => {
      const a = await at(`#game-cupcake-grid .cg-choice[data-kind="${kind}"][data-v="${v}"]`), b = await at(`#game-cupcake-grid .cg-cake[data-k="${k}"]`);
      await swipe([[a.x, a.y], [(a.x + b.x) / 2, (a.y + b.y) / 2 - 30], [b.x, b.y]], 6);
      await sleep(400);
    };
    for (const c of cs.filter((x) => !x.cas).slice(0, 3)) await put('case', c.wantcase, c.k);
    for (const c of cs.filter((x) => !x.top).slice(0, 2)) await put('top', c.want, c.k);
    await sleep(1200);
  },
  'where-kitten': async () => {
    // 4: the kitten put where the first card said, and the next card up, with a see-through kitten where it goes
    await open('where-kitten');
    await until(`!!document.querySelector('#game-where-kitten .play-stage').dataset.spots && document.querySelector('#game-where-kitten .wk-bg').width > 0`);
    const want = (await ev(`document.querySelector('#game-where-kitten .play-stage').dataset.want`)).split(' ')[0];
    const to = await ev(`(() => { const r = document.querySelector('#game-where-kitten .play-stage').getBoundingClientRect(), s = document.querySelector('#game-where-kitten .play-stage').dataset.spots.split(';').find((x) => x.startsWith('${want}@'));
      const [x, y] = s.split('@')[1].split(',').map(Number); return [r.left + x, r.top + y]; })()`);
    const k = await at('#game-where-kitten .wk-kit');
    await swipe([[k.x, k.y], [(k.x + to[0]) / 2, Math.min(k.y, to[1]) - 40], to], 8);
    await until(`document.querySelector('#game-where-kitten .play-stage').dataset.task === '1'`);
    await sleep(1500);
  },
  // the bunny's ice cream has fallen: her sad face picked, and three ways to help
  'feelings-friends': async () => {
    const round = { v: 1, level: 4, list: [{ s: 'icecream', kinds: ['bunny'] }, { s: 'present', kinds: ['bear'] }, { s: 'rain', kinds: ['cat'] }], i: 0, phase: 'face', faces: [null], gift: null };
    await open('feelings-friends', { saved: { 'paintpots:v2:game:feelings-friends:round': JSON.stringify(round) } });
    await until(`document.querySelector('#game-feelings-friends .play-stage').dataset.phase === 'face'`, 10000);
    await sleep(500);
    await tap('#game-feelings-friends .ff-pick[data-feel="sad"]');
    await until(`document.querySelectorAll('#game-feelings-friends .ff-pick[data-help]').length === 3`, 6000);
    await sleep(900);
  },
  // the teddy with a plaster on its paw, still sneezing; one heart filled in its bubble
  'teddy-clinic': async () => {
    const round = { v: 1, level: 5, list: [{ kind: 'teddy', probs: ['scrape', 'sneeze'], spoons: 0 }, { kind: 'puppy', probs: ['tummy', 'tangles'], spoons: 3 },
      { kind: 'cat', probs: ['cough', 'bump'], spoons: 0 }], i: 0, got: [false, false], given: 0, phase: 'cure' };
    await open('teddy-clinic', { saved: { 'paintpots:v2:game:teddy-clinic:level': '5', 'paintpots:v2:game:teddy-clinic:round': JSON.stringify(round) } });
    await until(`document.querySelector('#game-teddy-clinic .play-stage').dataset.phase === 'cure'`, 10000);
    await sleep(300);
    await tap('#game-teddy-clinic .tc-cure[data-cure="plaster"]');
    await sleep(1800);
  },
  'cookie-peek': async () => {
    // the tray of ten, three under the towel, and the cards to answer with
    const key = (k) => `paintpots:v2:game:cookie-peek:${k}`, list = [3, 6, 2, 8, 5].map((hide) => ({ kind: 'peek', total: 10, hide, choices: [hide - 1, hide, hide + 1] }));
    await open('cookie-peek', { saved: { [key('level')]: '5', [key('round')]: JSON.stringify({ level: 5, i: 0, tried: [], seen: 0, list }) } });
    await until(`document.querySelector('#game-cookie-peek .play-stage').dataset.phase === 'ask'`);
    await sleep(600);
  },
  'bakery-scales': async () => {
    // three chocolate cookies and two pink ones on one pan, three of hers on the other: not level yet
    const key = (k) => `paintpots:v2:game:bakery-scales:${k}`, tasks = [{ kind: 'level', load: ['choc', 'choc', 'choc', 'pink', 'pink'] }, { kind: 'level', load: ['cupcake'] },
      { kind: 'level', load: ['choc', 'choc', 'pink'] }, { kind: 'level', load: ['cupcake', 'gold'] }];
    await open('bakery-scales', { saved: { [key('level')]: '5', [key('round')]: JSON.stringify({ level: 5, i: 0, st: { right: 3 }, facts: [], tasks }) } });
    await until(`document.querySelector('#game-bakery-scales .play-stage').dataset.phase === 'play'`);
    await sleep(1800);
  },
  'tiered-cake': async () => {
    // five layers: three on the stand, the two smallest still on the shelf
    const key = (k) => `paintpots:v2:game:tiered-cake:${k}`, stack = (order) => ({ kind: 'stack', n: 5, order, colors: [0, 1, 2, 3, 4] });
    const line = { kind: 'line', n: 4, order: [2, 0, 3, 1], looks: [{ me: true }, { dress: 'tutu', dc: 3, hc: 2, sc: 1 }, { dress: 'stars', dc: 8, hc: 0, sc: 4 }, { dress: 'puffy', dc: 5, hc: 7, sc: 2 }] };
    await open('tiered-cake', { saved: { [key('level')]: '5', [key('round')]: JSON.stringify({ level: 5, i: 0, k: 3, tasks: [stack([4, 1, 3, 0, 2]), line, stack([2, 0, 4, 1, 3])] }) } });
    await until(`document.querySelector('#game-tiered-cake .play-stage').dataset.phase === 'play'`);
    await sleep(1500);
  },
  // the butterfly at 5: its left side colored, its top wing and spots matched on the right, the bottom wing glowing
  'mirror-magic': async () => {
    const S = '#game-mirror-magic', key = (k) => `paintpots:v2:game:mirror-magic:${k}`;
    await open('mirror-magic/butterfly', { saved: { [key('level')]: '5', [key('taught')]: 'true', [key('tool')]: '"fill"' } });
    await until(`document.querySelector('${S} .play-stage').dataset.state === 'color'`, 30000);
    const d = JSON.parse(await ev(`JSON.stringify({ ...document.querySelector('${S} .play-stage').dataset })`)), areas = JSON.parse(d.areas);
    const r = await ev(`(() => { const b = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width }; })()`);
    const pt = (q) => ({ x: r.x + (q[0] * r.w) / 100, y: r.y + (q[1] * r.w) / 100 });
    const pairs = JSON.parse(d.pairs).map(([a, b]) => [areas[a], areas[b]]).filter(([a]) => a[3] < 2).sort((p, q) => q[0][2] - p[0][2]);
    const cols = ['#FF7FB6', '#8E5CE6', '#FFD21F', '#5BC4F1', '#8BD346', '#FF8A1F', '#2F6FD6'];
    for (let i = 0; i < pairs.length; i++) {
      await tap(`${S} .pc-swatch[data-color="${cols[i % cols.length]}"]`);
      await tap(pt(pairs[i][0]));
      if (i !== 1) await tap(pt(pairs[i][1]));
    }
    await sleep(1500);
  },
  // the cat at 5: its head and body drawn, and its tail half drawn over its dots
  'magic-easel': async () => {
    const S = '#game-magic-easel', key = (k) => `paintpots:v2:game:magic-easel:${k}`;
    await open('magic-easel/cat', { saved: { [key('level')]: '5', [key('taught')]: 'true', [key('pages')]: JSON.stringify({ 'along:cat@5': { k: 2 } }) } });
    await until(`document.querySelector('${S} .play-stage').dataset.state === 'trace'`, 10000);
    const st = JSON.parse(await ev(`document.querySelector('${S} .play-stage').dataset.step`));
    const r = await ev(`(() => { const b = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width }; })()`);
    await swipe(st.pts.slice(0, Math.ceil(st.pts.length * 0.45)).map(([x, y]) => [r.x + (x * r.w) / 100, r.y + (y * r.w) / 100]), 2);
    await sleep(1200);
  },
};
const GAME_IDS = ['paint', 'coloring-book', 'magic-crayon', 'mirror-magic', 'magic-easel', 'stencil-art',
  'mix-a-color', 'pixel-pictures', 'azulejo-wall', 'stickers', 'dressup', 'bakery', 'story-stage', 'band', 'teddy-clinic', 'puzzles', 'memory', 'dots',
  'twin-paintings', 'sticker-seek', 'shadow-fill', 'hedge-maze', 'castle-builder', 'echo-bells', 'tidy-up',
  'bead-patterns', 'arrow-trail', 'paint-drop', 'icing-pipes', 'cupcake-grid', 'tea-count', 'cookie-peek',
  'snail-parade', 'bakery-scales', 'tiered-cake', 'paint-my-name', 'first-sound', 'where-kitten', 'feelings-friends',
  'weather-wardrobe', 'little-lab', 'domino-train', 'picture-lotto', 'freeze-statues', 'peekaboo-farm',
  'windowsill-garden', 'sticker-book'];

// A picture made on the app's own grid paper, at twice the size for sharp screens: html is page code that may use
// blob(color, size, x, y), frame(picture, width, x, y, turn, z) for a game picture on an iPad, and chip(color, text, style).
async function compose(w, h, html) {
  await open('', { w, h, scale: 2 });
  await sleep(600);
  await ev(`(() => {
    const blob = (c, s, x, y) => '<i style="position:absolute;width:' + s + 'px;height:' + s + 'px;left:' + x + 'px;top:' + y + 'px;border-radius:50%;background:' + c + ';opacity:.22"></i>';
    const frame = (src, w, x, y, turn, z) => '<div style="position:absolute;left:' + x + 'px;top:' + y + 'px;z-index:' + z + ';padding:11px;background:#1E2944;border-radius:30px;' +
      'box-shadow:0 26px 50px -18px rgba(30,41,68,.55);transform:rotate(' + turn + 'deg)"><img src="/readme/' + src + '" style="display:block;width:' + w + 'px;border-radius:19px"></div>';
    window.chip = (c, text, style = '') => '<span style="display:inline-flex;align-items:center;gap:9px;padding:9px 16px;border-radius:999px;background:#fff;box-shadow:var(--shadow);' +
      'font:700 19px/1 var(--font-display);color:var(--ink);' + style + '"><b style="width:0.68em;height:0.68em;border-radius:50%;background:' + c + '"></b>' + text + '</span>';
    const b = document.createElement('div');
    b.style.cssText = 'position:fixed;inset:0;z-index:99;overflow:hidden;background-color:var(--mat);background-size:32px 32px;' +
      'background-image:linear-gradient(var(--mat-line) 1px,transparent 1px),linear-gradient(90deg,var(--mat-line) 1px,transparent 1px)';
    b.innerHTML = ${html};
    document.body.append(b);
  })()`);
  await until(`[...document.images].filter((i) => i.src.includes('/readme/')).every((i) => i.complete && i.naturalWidth > 0)`);
}

// ---------- what to make ----------
const JOBS = {
  async film() {
    film.length = 0;
    await openPicture('rainbow-unicorn');
    await ev(`document.querySelector('#pots .pot[data-t="2"]').click()`);  // the rainbow first, the sky and clouds last
    await sleep(300);
    await frame(1400);
    for (let k = 0; k < 400; k++) {
      const n = await ev(PAINT_SOME(0));
      if (!n && !(await ev(LEFT))) break;
      await sleep(90);
      if (n) await frame(130);
    }
    await sleep(250);
    for (let k = 0; k < 10; k++) { await frame(130); await sleep(80); }
    film[film.length - 1].ms = 2600;
    const data = animatedWebp(film);
    fs.writeFileSync(path.join(OUT, 'film.webp'), data);
    console.log(`docs/readme/film.webp  ${film.length} frames, ${Math.round(data.length / 1024)} KB`);
  },
  async hubs() {
    for (const lang of ['en', 'pt']) { await open('', { lang, w: 820, h: 1180 }); await sleep(800); await shot(`hub-${lang}.webp`, { scale: 0.8 }); }
    // both side by side, each on an iPad
    await compose(1280, 640, `blob('#FFD447', 240, -60, -80) + blob('#4BA6E6', 280, 1060, 400) + blob('#FF8FB1', 150, 590, 540) +
      frame('hub-en.webp', 320, 262, 92, -4, 1) + frame('hub-pt.webp', 320, 676, 92, 4, 1) +
      chip('#4BA6E6', 'English', 'position:absolute;left:345px;top:30px;z-index:2;font-size:26px') + chip('#57C15A', 'Português', 'position:absolute;left:742px;top:30px;z-index:2;font-size:26px')`);
    await shot('languages.webp', { scale: 1, quality: 84 });
    for (const lang of ['en', 'pt']) fs.rmSync(path.join(OUT, `hub-${lang}.webp`));
  },
  // The app's own mascot and rainbow name on its grid paper, with three games fanned out beside them.
  async banner() {
    await compose(1280, 640, `blob('#FF8FB1', 260, -90, 420) + blob('#FFD447', 190, 520, -70) + blob('#4BA6E6', 300, 1080, 420) + blob('#8E5CE6', 130, 610, 530) + blob('#57C15A', 170, 1150, -40) +
      frame('coloring-book.webp', 400, 690, 46, -7, 1) + frame('snail-parade.webp', 380, 880, 330, 6, 2) + frame('paint.webp', 420, 760, 168, -1.5, 3) +
      '<div id="rb-left" style="position:absolute;left:70px;top:96px;width:600px"></div>'`);
    await ev(`(() => {
      const brand = document.querySelector('.hub-brand'), left = document.getElementById('rb-left'), word = brand.querySelector('.wordmark');
      left.append(brand);
      brand.style.gap = '22px';
      brand.querySelector('.mascot').style.width = '168px';
      Object.assign(word.style, { fontSize: '86px', width: '430px', lineHeight: '0.98' });
      brand.querySelector('p').remove();
      left.insertAdjacentHTML('beforeend', '<p style="margin:38px 0 4px;font:800 40px/1.15 var(--font-display);color:var(--ink)">46 little games</p>' +
        '<p style="margin:0 0 26px;font:700 26px/1.2 var(--font-display);color:var(--ink-soft)">for children of 2 to 6, on an iPad</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:12px;max-width:560px">' + chip('#EF3E5C', 'No reading needed') + chip('#FF8A33', 'No timers, no losing') +
        chip('#4BA6E6', 'English + Português') + chip('#57C15A', 'Free, no ads') + '</div>');
    })()`);
    await sleep(300);
    await ev(`document.getAnimations().forEach((a) => a.pause())`);
    await shot('banner.webp', { scale: 1, quality: 86 });
  },
  // Big yellow play buttons in the app's own style, on nothing, to link to it.
  async buttons() {
    await open('', { w: 600, h: 200, scale: 2 });
    await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    for (const [lang, text] of [['en', 'Play now'], ['pt', 'Jogar agora']]) {
      const box = await ev(`(() => {
        document.documentElement.style.background = 'transparent';
        document.body.style.background = 'none';
        document.querySelectorAll('.screen, #rb-button').forEach((e) => { e.style.display = 'none'; });
        const b = document.createElement('div');
        b.id = 'rb-button';
        b.style.cssText = 'position:fixed;left:24px;top:24px;display:inline-flex;align-items:center;gap:16px;padding:16px 34px 18px 18px;border-radius:999px;' +
          'background:var(--sun);color:var(--ink);font:800 34px/1 var(--font-display);box-shadow:inset 0 -5px 0 rgba(0,0,0,.12),0 12px 22px -12px rgba(30,41,68,.6)';
        b.innerHTML = '<svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="27" fill="#fff"/><path d="M21 15.5 40 27 21 38.5Z" fill="#1E2944" stroke="#1E2944" stroke-width="4" stroke-linejoin="round"/></svg>${text}';
        document.body.append(b);
        const r = b.getBoundingClientRect();
        return { x: r.left - 14, y: r.top - 10, width: r.width + 28, height: r.height + 36 };
      })()`);
      await sleep(300);
      await shot(`play-${lang}.png`, { format: 'png', scale: 1, clip: box });
    }
    await send('Emulation.setDefaultBackgroundColorOverride', {});
  },
};
for (const g of GAME_IDS) JOBS[g] = async () => { await (STAGES[g] || (() => open(g)))(); await shot(`${g}.webp`); };

const asked = process.argv.slice(2);
for (const job of asked.length ? asked : [...GAME_IDS, 'film', 'hubs', 'banner', 'buttons']) {
  if (!JOBS[job]) { console.log(`no such picture: ${job}`); continue; }
  try { await JOBS[job](); } catch (e) { console.log(`${job}: ${e.message}`); }
}
ws.close();
proc.kill();
server.close();
await sleep(300);
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
