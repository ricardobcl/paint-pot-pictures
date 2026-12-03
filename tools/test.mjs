// Browser tests: each runs in a fresh headless Chrome with its sound muted, on a local server for index.html.
//
//   node tools/test.mjs              the quick tests: load, shelves, paint, stuck, refresh
//   node tools/test.mjs soak         a long session of opening and closing pictures (or name any tests)
//
// Set CHROME to the browser if it isn't Google Chrome in /Applications. What the tests expect (how many cards,
// which shelf holds what, where Next goes) is read from index.html, so adding pictures needs no change here.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'tools', 'out');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const PICS = JSON.parse(page.match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
const themesSrc = page.slice(page.indexOf('const THEMES'), page.indexOf('];', page.indexOf('const THEMES')));
const THEMES = [...themesSrc.matchAll(/\{ id: '([\w-]+)', title: '([^']+)'/g)].map((m) => ({ id: m[1], title: m[2] }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TESTS = {
  // Every card gets its picture, cut by one worker, without errors.
  async load(b) {
    const t = await b.open('#paint', { worker: true });
    const ms = await b.until(`document.querySelectorAll('.card').length === ${PICS.length} && !document.querySelector('.card.is-loading')`, 120000);
    b.check(`all ${PICS.length} cards drawn`, ms >= 0, `${ms} ms`);
    b.check('one worker cut them', (await b.ev('window.__workers')) === 1);
    b.check('heap after loading', true, `${await b.heapMB()} MB`);
    return t;
  },
  // A picture whose card is drawn (and whose cut was let go) opens at once, even while the shelf is still filling.
  async reopen(b) {
    await b.open('#paint');
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length}`, 30000);
    await b.until(`!document.querySelector('.card').classList.contains('is-loading')`, 20000);
    const first = PICS.find((p) => p.theme === THEMES[0].id).id;
    await b.ev(`location.hash = '${first}'`);
    const ms = await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 10000);
    const waiting = await b.ev(`document.querySelectorAll('.card.is-loading').length`);
    b.check('a picture already cut once opens before the waiting cards', ms >= 0 && ms < 3000 && waiting > 0, `${ms} ms, ${waiting} cards still waiting`);
  },
  // A card scrolled into view is cut before the cards above it that are still waiting.
  async scroll(b) {
    await b.open('#paint');
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length}`, 30000);
    await b.ev(`[...document.querySelectorAll('.card')].at(-1).scrollIntoView()`);
    const ms = await b.until(`!document.querySelectorAll('.card')[${PICS.length - 1}].classList.contains('is-loading')`, 60000);
    const waiting = await b.ev(`document.querySelectorAll('.card.is-loading').length`);
    b.check('the last card fills in first when scrolled to', ms >= 0 && waiting > PICS.length / 3, `${ms} ms, ${waiting} cards above still waiting`);
  },
  // The games screen opens first, and each game's tile leads to it and back.
  async hub(b) {
    await b.open('');
    await b.until(`document.readyState === 'complete'`, 5000);
    b.check('the games screen opens first', await b.ev(`!document.getElementById('hub-screen').hidden && document.querySelectorAll('.game').length === 6`));
    b.check('nothing is cut up until a game needs it', (await b.ev(`document.querySelectorAll('.card').length`)) === 0);
    for (const [tile, screen] of [['go-paint', 'shelf-screen'], ['go-puzzles', 'puzzles-screen'], ['go-memory', 'memory-screen'],
      ['go-dots', 'dots-screen'], ['go-stickers', 'stickers-screen'], ['go-dressup', 'dressup-screen']]) {
      const t = await b.box(tile);
      await b.click(t.x + t.w / 2, t.y + t.h / 2);
      const ok = await b.until(`!document.getElementById('${screen}').hidden && document.getElementById('hub-screen').hidden`, 5000) >= 0;
      await b.ev(`document.querySelector('#${screen} a[href="#"]').click()`);
      const back = await b.until(`!document.getElementById('hub-screen').hidden`, 5000) >= 0;
      b.check(`${tile.slice(3)} opens and goes back`, ok && back);
    }
  },
  // Drag every piece of a 9-piece puzzle to its place: they snap in and the puzzle is done.
  async jigsaw(b) {
    await b.open('');
    const big = PICS.find((p) => p.level === 6).id;
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ pieces: 9 })); localStorage.setItem('paintpots:v2:${big}', '1111')`);
    await b.open('?settings#puzzles');  // a new address, so the page loads again and reads the settings
    const ms = await b.until(`document.querySelectorAll('#puzzle-shelf .card').length > 0 && !document.querySelector('#puzzle-shelf .card').classList.contains('is-loading')`, 20000);
    b.check('the puzzle shelf fills in', ms >= 0, `${ms} ms, ${await b.ev(`document.querySelectorAll('#puzzle-shelf .card').length`)} puzzles`);
    b.check('a finished painting comes first', await b.ev(`document.querySelector('#puzzle-shelf h2').textContent === 'You painted these' && document.querySelector('#puzzle-shelf .card').dataset.pic === '${big}'`));
    await b.ev(`document.querySelector('#puzzle-shelf .card').click()`);
    const ready = await b.until(`document.querySelectorAll('.piece').length === 9 && document.getElementById('jig-loading').hidden`, 20000);
    b.check('the puzzle is cut into 9 pieces', ready >= 0);
    await sleep(300);
    for (let i = 0; i < 9; i++) {
      // the topmost loose piece, dragged from its middle to where it belongs
      const m = await b.ev(`(() => {
        const pcs = [...document.querySelectorAll('.piece')].filter((e) => e.style.zIndex !== '1');
        if (!pcs.length) return null;
        const e = pcs.sort((a, b) => b.style.zIndex - a.style.zIndex)[0], r = e.getBoundingClientRect(), bd = document.getElementById('jig-board').getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, tx: bd.left + (+e.dataset.c + 0.5) * bd.width / 3, ty: bd.top + (+e.dataset.r + 0.5) * bd.height / 3 };
      })()`);
      if (!m) break;
      await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: m.x, y: m.y, button: 'left', buttons: 1, clickCount: 1 });
      for (let s = 1; s <= 6; s++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: m.x + ((m.tx - m.x) * s) / 6, y: m.y + ((m.ty - m.y) * s) / 6, button: 'left', buttons: 1 });
      await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: m.tx, y: m.ty, button: 'left', buttons: 0, clickCount: 1 });
      await sleep(60);
    }
    const done = await b.until(`!document.getElementById('jig-done').hidden`, 3000);
    b.check('every piece snaps in and the puzzle is done', done >= 0, `${await b.ev(`document.querySelectorAll('.piece.placed').length`)} placed`);
  },
  // Turn up two cards that don't match (they turn back), then every pair.
  async memory(b) {
    await b.open('');
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ pairs: 3 }))`);
    await b.open('?settings#memory');
    b.check('3 pairs make 6 cards', await b.until(`document.querySelectorAll('.mcard').length === 6`, 5000) >= 0);
    await sleep(500);
    const cards = await b.ev(`[...document.querySelectorAll('.mcard')].map((e) => { const r = e.getBoundingClientRect(); return { pic: e.dataset.pic, x: r.left + r.width / 2, y: r.top + r.height / 2 }; })`);
    const tap = (c) => b.click(c.x, c.y);
    const a = cards[0], other = cards.find((c) => c.pic !== a.pic);
    await tap(a);
    await tap(other);
    await sleep(100);
    const up = await b.ev(`document.querySelectorAll('.mcard.up').length`);
    await sleep(1500);
    const down = await b.ev(`document.querySelectorAll('.mcard.up').length`);
    b.check('two cards that differ turn back over', up === 2 && down === 0, `${up} up, then ${down}`);
    for (const pic of [...new Set(cards.map((c) => c.pic))]) {
      for (const c of cards.filter((c) => c.pic === pic)) await tap(c);
      await sleep(150);
    }
    const won = await b.until(`!document.getElementById('mem-done').hidden`, 3000);
    b.check('finding every pair wins', won >= 0, `${await b.ev(`document.querySelectorAll('.mcard.matched').length`)} matched`);
    b.check('the faces are drawn', await b.ev(`[...document.querySelectorAll('.mcard canvas')].every((c) => c.width > 0)`));
  },
  // Join every dot of a 10-dot picture in order, tapping where the pulsing ring is: the picture shows up.
  async dots(b) {
    await b.open('');
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ dots: 10 }))`);
    await b.open('?settings#dots');
    const ms = await b.until(`document.querySelectorAll('#dots-shelf .card').length > 30 && !document.querySelector('#dots-shelf .card.is-loading')`, 30000);
    b.check('the hidden pictures fill in', ms >= 0, `${ms} ms, ${await b.ev(`document.querySelectorAll('#dots-shelf .card').length`)} pictures`);
    const pic = await b.ev(`document.querySelector('#dots-shelf .card').dataset.pic`);
    await b.ev(`document.querySelector('#dots-shelf .card').click()`);
    b.check('the dots open', await b.until(`!document.getElementById('dot-next').hidden`, 10000) >= 0);
    let taps = 0;
    for (; taps < 12; taps++) {
      const at = await b.ev(`(() => { const e = document.getElementById('dot-next'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      if (!at) break;
      await b.click(at.x, at.y);
    }
    const done = await b.until(`!document.getElementById('dot-done').hidden`, 5000);
    b.check('10 taps join the 10 dots and show the picture', done >= 0 && taps === 10, `${taps} taps`);
    b.check('it remembers the picture is found', await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:dots') || '[]').includes('${pic}')`));
  },
  // Tap a sticker in the tray, drag it across the scene, and find it there after a reload; then take it off.
  async stickers(b) {
    await b.open('#stickers');
    await b.until(`document.querySelectorAll('.tray-sticker').length > 30 && document.querySelectorAll('.scene-btn').length === 6`, 10000);
    const t = await b.ev(`(() => { const r = document.querySelectorAll('.tray-sticker')[2].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await b.click(t.x, t.y);
    b.check('a tap puts a sticker on the scene', (await b.ev(`document.querySelectorAll('.placed').length`)) === 1);
    const p0 = await b.ev(`(() => { const r = document.querySelector('.placed').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p0.x, y: p0.y, button: 'left', buttons: 1, clickCount: 1 });
    for (let i = 1; i <= 5; i++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p0.x - i * 30, y: p0.y + i * 12, button: 'left', buttons: 1 });
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p0.x - 150, y: p0.y + 60, button: 'left', buttons: 0, clickCount: 1 });
    const p1 = await b.ev(`(() => { const r = document.querySelector('.placed').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    b.check('dragging moves it', Math.abs(p1.x - (p0.x - 150)) < 3 && Math.abs(p1.y - (p0.y + 60)) < 3, `${Math.round(p0.x)},${Math.round(p0.y)} -> ${Math.round(p1.x)},${Math.round(p1.y)}`);
    await b.open('?again#stickers');
    b.check('it is still there after a reload', await b.until(`document.querySelectorAll('.placed').length === 1`, 5000) >= 0);
    await sleep(300);  // the tray settles into its rows and the scene is laid out again
    const p2 = await b.ev(`(() => { const r = document.querySelector('.placed').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await b.click(p2.x, p2.y);
    await b.until(`!document.getElementById('sticker-tools').hidden`, 2000);
    await b.ev(`document.querySelector('#sticker-tools [data-act="remove"]').click()`);
    b.check('the trash button takes it off', (await b.ev(`document.querySelectorAll('.placed').length`)) === 0);
    const t2 = await b.ev(`(() => { const r = document.querySelectorAll('.tray-sticker')[5].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    const to = await b.ev(`(() => { const r = document.getElementById('scene-cv').getBoundingClientRect(); return { x: r.left + r.width * 0.3, y: r.top + r.height * 0.4 }; })()`);
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: t2.x, y: t2.y, button: 'left', buttons: 1, clickCount: 1 });
    for (let i = 1; i <= 8; i++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: t2.x + ((to.x - t2.x) * i) / 8, y: t2.y + ((to.y - t2.y) * i) / 8, button: 'left', buttons: 1 });
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: to.x, y: to.y, button: 'left', buttons: 0, clickCount: 1 });
    const p3 = await b.ev(`(() => { const e = document.querySelector('.placed'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    b.check('a sticker pulled up out of the tray lands where it is dropped', !!p3 && Math.hypot(p3.x - to.x, p3.y - to.y) < 4, p3 ? `${Math.round(p3.x)},${Math.round(p3.y)}` : 'none');
  },
  // Pick a dress, a hair color and a surprise outfit: each one changes and is remembered.
  async dressup(b) {
    await b.open('#dressup');
    await b.until(`document.querySelectorAll('.dress-tab').length === 5 && document.querySelectorAll('.dress-opt').length > 3`, 5000);
    const pick = () => b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:dressup') || '{}')`);
    const opt = await b.ev(`document.querySelectorAll('.dress-opt')[2].dataset.style`);
    const box = async (sel, i) => b.ev(`(() => { const r = document.querySelectorAll('${sel}')[${i}].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    let c = await box('.dress-opt', 2);
    await b.click(c.x, c.y);
    b.check('a dress button dresses her', (await pick()).styles?.dress === opt, opt);
    c = await box('.dress-tab', 1);
    await b.click(c.x, c.y);
    c = await box('.swatch', 3);
    await b.click(c.x, c.y);
    b.check('the hair tab changes her hair color', (await pick()).colors?.hair === 3);
    const before = JSON.stringify(await pick());
    let changed = false;
    for (let i = 0; i < 3 && !changed; i++) { await b.ev(`document.getElementById('dress-random').click()`); changed = JSON.stringify(await pick()) !== before; }
    b.check('surprise picks a new outfit', changed);
    b.check('she is drawn', await b.ev(`document.getElementById('dress-cv').width > 100`));
  },
  // The shelves hold the pictures in index.html's order, and Next stays on the shelf, going round at the end.
  async shelves(b) {
    await b.open('#paint');
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length}`, 30000);
    const want = [
      ...THEMES.map((t) => ({ title: t.title, names: PICS.filter((p) => p.theme === t.id).map((p) => p.name) })),
      ...[1, 2, 3, 4, 5, 6].map((n) => ({ title: `Level ${n}`, names: PICS.filter((p) => !p.theme && p.level === n).map((p) => p.name) })),
    ];
    const got = await b.ev(`[...document.querySelectorAll('section.level')].map((s) => ({ title: s.querySelector('h2').textContent, names: [...s.querySelectorAll('.card-name')].map((n) => n.textContent) }))`);
    b.check('shelves in order, each with its pictures', JSON.stringify(got) === JSON.stringify(want), got.map((s) => `${s.title} (${s.names.length})`).join(', '));
    for (const theme of [...THEMES.map((t) => t.id), undefined]) {
      const mates = PICS.filter((p) => p.theme === theme);
      for (const i of [0, mates.length - 1]) {
        const from = mates[i].id, to = mates[(i + 1) % mates.length].id;
        await b.ev(`location.hash = '${from}'`);
        await b.until(`location.hash === '#${from}' && document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
        await b.ev(`document.getElementById('next').click()`);
        const ok = await b.until(`location.hash === '#${to}'`, 3000) >= 0;
        b.check(`Next after ${from} goes to ${to}`, ok, ok ? '' : `went to ${await b.ev('location.hash')}`);
      }
    }
  },
  // Taps paint on the biggest picture, and a trackpad pinch zooms in.
  async paint(b) {
    const big = PICS.reduce((a, p) => ((p.res || 240) >= (a.res || 240) && p.shapes.length > a.shapes.length ? p : a));
    await b.open('#' + big.id);
    await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 30000);
    await sleep(500);
    const box = await b.box('cv');
    const m0 = await b.meter();
    let seed = 3; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 80; i++) await b.click(box.x + rand() * box.w, box.y + rand() * box.h);
    await sleep(500);
    const m1 = await b.meter();
    b.check(`80 taps on ${big.id} paint`, m1 > m0, `meter ${m0}% -> ${m1}%`);
    for (let i = 0; i < 25; i++) { await b.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: box.x + box.w * 0.7, y: box.y + box.h * 0.3, deltaX: 0, deltaY: -6, modifiers: 2 }); await sleep(16); }
    await sleep(300);
    b.check('a trackpad pinch zooms in', await b.ev(`!document.getElementById('zoom-out').disabled`));
  },
  // iPads sometimes never send the end of a touch; taps and pinches must keep working after one.
  async stuck(b) {
    await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await b.open('#' + PICS[0].id, { pointers: true });
    await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
    await sleep(500);
    const taps = async (n, seed0) => {
      const m0 = await b.meter();
      await b.ev(`(() => { const b = document.getElementById('cv').getBoundingClientRect(); let s = ${seed0}; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < ${n}; i++) { const x = b.left + r() * b.width, y = b.top + r() * b.height, id = ${seed0} * 1000 + i; __pe('pointerdown', id, x, y, true); __pe('pointerup', id, x, y, true); } })()`);
      await sleep(300);
      return [m0, await b.meter()];
    };
    let [a, z] = await taps(25, 7);
    b.check('taps paint', z > a, `meter ${a}% -> ${z}%`);
    await b.ev(`(() => { const r = document.getElementById('cv').getBoundingClientRect(); __pe('pointerdown', 4242, r.left + 50, r.top + 50, true); })()`);
    [a, z] = await taps(25, 11);
    b.check('taps still paint after a touch that never ended', z > a, `meter ${a}% -> ${z}%`);
    const box = await b.box('cv'), cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const tp = (pts) => pts.map(([x, y], i) => ({ x, y, id: i + 1 }));
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp([[cx - 30, cy], [cx + 30, cy]]) });
    for (let s = 1; s <= 10; s++) { await b.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp([[cx - 30 - s * 12, cy], [cx + 30 + s * 12, cy]]) }); await sleep(16); }
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(400);
    b.check('a two-finger pinch zooms in', await b.ev(`!document.getElementById('zoom-out').disabled`));
    // Zoomed in, the view may hold no section of the chosen paint. Tapping the chosen pot again glides to one,
    // the way a child would find it; then tap around the middle.
    await b.ev(`document.querySelector('#pots [aria-checked="true"]').click()`);
    await sleep(800);
    a = await b.meter();
    let seed = 99; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) {
      const x = box.x + (0.3 + 0.4 * rand()) * box.w, y = box.y + (0.3 + 0.4 * rand()) * box.h;
      await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 7 }] });
      await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await sleep(400);
    z = await b.meter();
    b.check('touch taps paint after the pinch', z > a, `meter ${a}% -> ${z}%`);
  },
  // Played from this computer the game stays silent, and the refresh button reloads the page.
  async refresh(b) {
    await b.open('#' + PICS[0].id, { audio: true });
    await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
    const box = await b.box('cv');
    for (let i = 0; i < 10; i++) await b.click(box.x + (i + 1) * box.w / 12, box.y + box.h / 2);
    await sleep(300);
    b.check('no sound starts on a local page', (await b.ev('window.__ctx')) === 0, `sound button: ${await b.ev(`document.querySelector('.sound').title`)}`);
    await b.ev(`location.hash = ''`);
    await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
    await b.ev('window.__marker = 1');
    const r = await b.box('refresh');
    await b.click(r.x + r.w / 2, r.y + r.h / 2);
    const ms = await b.until(`window.__marker === undefined && !document.getElementById('hub-screen').hidden`, 15000);
    b.check('the refresh button reloads', ms >= 0, `${ms} ms`);
  },
  // Not run by default: opens pictures 40 times, checking memory and event listeners don't pile up.
  async soak(b) {
    await b.open('#paint', { listeners: true });
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length} && !document.querySelector('.card.is-loading')`, 120000);
    const heavy = [...PICS].sort((p, q) => (q.res || 240) - (p.res || 240) || q.shapes.length - p.shapes.length).slice(0, 5).map((p) => p.id);
    const ids = [PICS[0].id, ...heavy];
    const h0 = await b.heapMB(), l0 = await b.ev('window.__listeners');
    for (let r = 0; r < 40; r++) {
      await b.ev(`location.hash = '${ids[r % ids.length]}'`);
      await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
      await b.ev(`document.getElementById('zoom-in').click()`);
      await sleep(150);
      await b.ev(`location.hash = 'paint'`);
      await b.until(`!document.getElementById('shelf-screen').hidden`, 5000);
    }
    const h1 = await b.heapMB(), l1 = await b.ev('window.__listeners');
    b.check('memory stays flat over 40 opens', h1 - h0 < 20, `${h0} MB -> ${h1} MB`);
    b.check('listeners on lasting targets stay the same', l1 === l0, `${l0} -> ${l1}`);
  },
};

// One fresh browser per test.
async function browser(base) {
  const profile = fs.mkdtempSync(path.join(OUT, 'chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let port;
  for (let i = 0; i < 100 && !port; i++) { try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); } }
  if (!port) throw new Error(`Chrome didn't start: ${CHROME}`);
  let target;
  for (let i = 0; i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await sleep(100); } }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const waiting = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } });
  const b = {
    checks: [],
    send: (method, params = {}) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); }),
    ev: async (expr) => (await b.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value,
    async until(expr, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await b.ev(expr)) return Date.now() - t0; await sleep(50); } return -1; },
    check(name, ok, detail = '') { b.checks.push({ name, ok: !!ok, detail }); },
    async open(hash, spy = {}) {
      await b.send('Page.enable');
      await b.send('Runtime.enable');
      await b.send('Performance.enable');
      await b.send('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 2, mobile: !!spy.pointers });
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__errs = []; addEventListener('error', (e) => window.__errs.push(e.message));
        ${spy.worker ? `const RW = window.Worker; window.__workers = 0; window.Worker = function (u) { window.__workers++; return new RW(u); };` : ''}
        ${spy.audio ? `window.__ctx = 0; const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ctx++; } };` : ''}
        ${spy.pointers ? `window.__pe = (type, id, x, y, primary) => document.getElementById('cv').dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: primary, clientX: x, clientY: y, bubbles: true, cancelable: true }));` : ''}
        ${spy.listeners ? `window.__listeners = 0; const lasting = (t) => t === window || t === document || (t instanceof Element && (t.id || t.closest('header, #stage, .bar')));
          const ael = EventTarget.prototype.addEventListener, rel = EventTarget.prototype.removeEventListener;
          EventTarget.prototype.addEventListener = function (...a) { if (lasting(this)) window.__listeners++; return ael.apply(this, a); };
          EventTarget.prototype.removeEventListener = function (...a) { if (lasting(this)) window.__listeners--; return rel.apply(this, a); };` : ''}` });
      await b.send('Page.navigate', { url: base + hash });
      await b.until(`document.readyState === 'complete'`, 10000);
    },
    async click(x, y) { for (const type of ['mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(20); },
    box: (elId) => b.ev(`(() => { const r = document.getElementById('${elId}').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`),
    meter: async () => +(await b.ev(`document.querySelector('#board-screen .meter').getAttribute('aria-valuenow')`)),
    async heapMB() { await b.send('HeapProfiler.collectGarbage'); const m = (await b.send('Performance.getMetrics')).result.metrics; return +(m.find((x) => x.name === 'JSHeapUsedSize').value / 1e6).toFixed(1); },
    async close() {
      ws.close();
      const gone = new Promise((r) => proc.once('exit', r));
      proc.kill();
      await Promise.race([gone, sleep(3000)]);
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    },
  };
  return b;
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : ['hub', 'load', 'shelves', 'scroll', 'reopen', 'paint', 'stuck', 'refresh', 'jigsaw', 'memory', 'dots', 'stickers', 'dressup'];
const unknown = names.filter((n) => !TESTS[n]);
if (unknown.length) { console.error(`no test called ${unknown.join(', ')}; there are ${Object.keys(TESTS).join(', ')}`); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': { '.html': 'text/html', '.png': 'image/png' }[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
let failed = 0;
for (const name of names) {
  const b = await browser(base);
  try {
    await TESTS[name](b);
    const errs = await b.ev('window.__errs');
    b.check('no page errors', errs && !errs.length, errs && errs.length ? errs.join('; ') : '');
  } catch (e) {
    b.check('ran to the end', false, e.message);
  } finally {
    await b.close();
  }
  console.log(name);
  for (const c of b.checks) { console.log(`  ${c.ok ? 'ok  ' : 'FAIL'} ${c.name}${c.detail ? ` (${c.detail})` : ''}`); if (!c.ok) failed++; }
}
server.close();
console.log(failed ? `${failed} checks failed` : 'all checks passed');
process.exit(failed ? 1 : 0);
