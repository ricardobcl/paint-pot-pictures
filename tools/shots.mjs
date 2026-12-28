// Screenshots of the app as it really is, in a muted headless Chrome: any addresses, in either language, upright or
// sideways, light or dark. Writes the pictures and an index.html contact sheet of them to tools/out/shots/.
//
//   node tools/shots.mjs hub tea-count snail-parade        the games screen and two games, in English, upright
//   --lang en,pt                       languages (default en)
//   --size 820x1180,1180x820           window sizes in CSS px (default 820x1180, an iPad Air upright)
//   --theme light,dark                 (default light)
//   --out tools/out/look               where to write them
//
// Every address is shot in every combination. "hub" is the games screen, and "hub:palace" is it with that place open (the
// ids in HUB, or hub:all for each of them). An address can end in @ms, how long to wait
// before the shot (default 1500), and then @full for the whole scrolling screen rather than the window:
// 'paint@3000', 'hub@1500@full'. Set CHROME to the browser if it isn't Google Chrome in /Applications.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SILENT } from './silent.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2), flag = (f, d) => { const i = args.indexOf(f); return i < 0 ? d : args.splice(i, 2)[1]; };
const LANGS = flag('--lang', 'en').split(','), SIZES = flag('--size', '820x1180').split(','), THEMES = flag('--theme', 'light').split(',');
const OUT = path.resolve(flag('--out', path.join(ROOT, 'tools', 'out', 'shots')));
const PLACES = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const HUB = \[([\s\S]*?)\n\];/)[1].matchAll(/^  \{ id: '(\w+)'/gm)].map((m) => m[1]);
args.splice(0, args.length, ...args.flatMap((a) => (a.startsWith('hub:all') ? PLACES.map((p) => a.replace('all', p)) : [a])));
if (!args.length) { console.log('Name the addresses to shoot, such as: node tools/shots.mjs hub tea-count'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html' }); fs.createReadStream(path.join(ROOT, 'index.html')).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const profile = fs.mkdtempSync(path.join(OUT, 'chrome-'));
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
  if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d.result); waiting.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR', (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 300));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }))?.result?.value;
await send('Runtime.enable');
await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: SILENT });  // --mute-audio leaves the Mac's voice on

const shots = [];
for (const theme of THEMES) for (const size of SIZES) for (const lang of LANGS) {
  const [W, H] = size.split('x').map(Number);
  const view = (height) => send('Emulation.setDeviceMetricsOverride', { width: W, height, deviceScaleFactor: 1, mobile: false });
  await view(H);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
  await send('Page.navigate', { url: base });
  await sleep(800);
  await ev(`(() => { let s = {}; try { s = JSON.parse(localStorage.getItem('paintpots:v2:settings')) || {}; } catch {} s.lang = '${lang}'; localStorage.setItem('paintpots:v2:settings', JSON.stringify(s)); })()`);
  for (const a of args) {
    const [where, wait = '1500', full] = a.split('@');
    const hash = /^hub\b/.test(where) ? '' : where;
    if (where.startsWith('hub:')) await ev(`localStorage.setItem('paintpots:v2:place', '${where.slice(4)}')`);
    await send('Page.navigate', { url: `${base}?${Math.random()}#${hash}` });
    await sleep(+wait);
    await ev('document.fonts.ready.then(() => true)');
    const tall = full ? await ev(`Math.max(innerHeight, ...[...document.querySelectorAll('.screen:not([hidden]), .screen:not([hidden]) *')].map((e) => e.scrollHeight))`) : 0;
    if (full) { await view(tall); await sleep(800); }
    const r = await send('Page.captureScreenshot', { format: 'png' });
    if (full) await view(H);
    const file = `${(where || 'hub').replace(/[/:]/g, '_')}-${lang}-${W}x${H}-${theme}.png`;
    fs.writeFileSync(path.join(OUT, file), Buffer.from(r.data, 'base64'));
    shots.push(file);
    console.log(path.join(OUT, file));
  }
}
ws.close();
proc.kill();
server.close();
await sleep(300);
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });

fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Shots</title><style>
  body { margin: 0; padding: 8px; background: #888; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; align-items: start; }
  figure { margin: 0; } img { width: 100%; display: block; } figcaption { font: 14px system-ui; color: #fff; padding: 2px 0; }
</style>${shots.map((f) => `<figure><img src="${f}"><figcaption>${f}</figcaption></figure>`).join('')}`);
console.log(path.join(OUT, 'index.html'));
