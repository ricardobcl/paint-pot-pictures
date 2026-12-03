// Draws stickers, scenes and the dress-up princess onto one sheet, with the game's own drawing code, in a muted
// headless Chrome. Usually run by tools/preview_art.py.
//
//   node tools/art-sheet.mjs tools/out/x-art.json tools/out/x-art.png
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [src, dest] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const draw = page.match(/\/\*ARTDRAW\*\/([\s\S]*?)\/\*ENDARTDRAW\*\//)[1];
const data = fs.readFileSync(src, 'utf8');

const html = `<!doctype html><meta charset="utf-8"><style>
  body { margin: 0; padding: 16px; background: #CDE9DD; font: 14px system-ui; color: #1E2944; width: 1200px; }
  h2 { margin: 18px 0 8px; } .row { display: flex; flex-wrap: wrap; gap: 12px; }
  figure { margin: 0; background: #fff; border-radius: 10px; padding: 6px; text-align: center; }
  .sticker { background: #9FC9B6; } figcaption { font-size: 12px; margin-top: 4px; }
</style><body><script>
${draw}
const DATA = ${data};
function add(row, w, h, cls, caption, paint) {
  const f = document.createElement('figure'), cv = document.createElement('canvas');
  f.className = cls; cv.width = w * 2; cv.height = h * 2; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const c = cv.getContext('2d'); c.scale(2, 2); paint(c);
  f.append(cv); const t = document.createElement('figcaption'); t.textContent = caption; f.append(t); row.append(f);
}
function section(title) { const h = document.createElement('h2'); h.textContent = title; document.body.append(h); const r = document.createElement('div'); r.className = 'row'; document.body.append(r); return r; }
if (DATA.stickers) {
  const row = section('Stickers (' + DATA.stickers.length + ')');
  DATA.stickers.forEach((a) => add(row, 150, 150, 'sticker', a.id, (c) => {
    const b = artBounds([a]), pad = 6, s = Math.min((150 - 2 * pad) / (b[2] - b[0]), (150 - 2 * pad) / (b[3] - b[1]));
    c.translate(75 - ((b[0] + b[2]) / 2) * s, 75 - ((b[1] + b[3]) / 2) * s); c.scale(s, s);
    drawArt(c, a, a, null, 1.6 / s, 4 / s);
  }));
}
if (DATA.scenes) {
  const row = section('Scenes (' + DATA.scenes.length + ')');
  DATA.scenes.forEach((a) => add(row, 380, 380 * a.box[1] / a.box[0], '', a.id, (c) => {
    const s = 380 / a.box[0]; c.scale(s, s); c.save(); c.beginPath(); c.rect(0, 0, a.box[0], a.box[1]); c.clip();
    drawArt(c, a, a, null, 1.4 / s); c.restore();
  }));
}
if (DATA.dressup) {
  const D = DATA.dressup, W = 150, H = W * D.box[1] / D.box[0];
  const base = { styles: Object.fromEntries(D.categories.map((k) => [k.id, k.styles[0] && k.styles[0].id])), colors: {} };
  const fig = (row, pick, caption) => add(row, W, H, '', caption, (c) => { const s = W / D.box[0]; c.scale(s, s); drawDressUp(c, D, pick, 1.5 / s); });
  D.categories.forEach((cat) => {
    const row = section(cat.name + (cat.slot ? ' (colors: ' + cat.slot + ')' : ''));
    const n = Math.max(cat.styles.length, cat.slot ? D.slots[cat.slot].length : 0);
    for (let i = 0; i < n; i++) {
      const st = cat.styles[i % Math.max(1, cat.styles.length)];
      const pick = { styles: { ...base.styles }, colors: {} };
      if (st) pick.styles[cat.id] = st.id;
      if (cat.slot) pick.colors[cat.slot] = i % D.slots[cat.slot].length;
      fig(row, pick, (st ? st.id : '') + (cat.slot ? ' / ' + cat.slot + ' ' + (i % D.slots[cat.slot].length) : ''));
    }
  });
}
document.title = 'ready';
</script>`;

const out = path.join(ROOT, 'tools', 'out');
fs.mkdirSync(out, { recursive: true });
const htmlPath = path.join(out, 'art-sheet.html');
fs.writeFileSync(htmlPath, html);
const profile = fs.mkdtempSync(path.join(out, 'chrome-'));
const proc = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let port; for (let i = 0; i < 100 && !port; i++) { try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); } }
  let target; for (let i = 0; i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await sleep(100); } }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const waiting = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result?.result?.value;
  await send('Page.enable');
  await send('Page.navigate', { url: 'file://' + htmlPath });
  for (let i = 0; i < 100 && (await ev('document.title')) !== 'ready'; i++) {
    const err = await ev(`window.__err`);
    if (err) throw new Error(err);
    await sleep(100);
  }
  const h = await ev('document.documentElement.scrollHeight');
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1232, height: h, scale: 1 } });
  if (!shot.result) throw new Error('no screenshot: ' + JSON.stringify(shot.error || {}));
  fs.writeFileSync(dest, Buffer.from(shot.result.data, 'base64'));
  const errs = await ev(`document.title === 'ready' ? '' : 'the sheet did not finish drawing'`);
  if (errs) throw new Error(errs);
  console.log(`wrote ${path.relative(ROOT, dest)}`);
  ws.close();
} finally {
  proc.kill();
  await sleep(500);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
