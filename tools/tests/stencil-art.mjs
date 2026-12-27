// Stencil Art: a stencil put down (4), moved, turned and sized (5), or placed to copy a picture card (6+); color lands on
// the card and through its cut-out only, lifting it leaves the crisp shape, and the new tools (spray, sponge, chalk)
// each leave their mark; finishing, the card's checks, undo, and her picture kept through leaving, a reload, a turn of
// the iPad and junk in storage.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const S = '#game-stencil-art';
const STAGE = `document.querySelector('${S} .play-stage')`;
const KEY = (k) => `paintpots:v2:game:stencil-art:${k}`;
const PINK = '#FF7FB6', BLUE = '#2F6FD6', YELLOW = '#FFD21F', RED = '#E8383D', PURPLE = '#8E5CE6', GREEN = '#1FA35B';
const data = (b) => b.ev(`({ ...${STAGE}.dataset })`);
const ready = (b, ms = 20000) => b.until(`!document.getElementById('game-stencil-art').hidden && ['play', 'done'].includes(${STAGE}.dataset.state)`, ms);
const card = async (b) => { const c = (await data(b)).card; return c ? JSON.parse(c) : null; };
// The paper at a point of the sheet (sheet units, 0 to 100): the average color of the pixels within r px.
const px = (b, x, y, r = 3) => b.ev(`(() => { const c = document.querySelector('${S} .cpad-cv'); if (!c || !c.width) return null;
  const X = Math.round(${x} * c.width / 100), Y = Math.round(${y} * c.height / 100), d = c.getContext('2d').getImageData(X - ${r}, Y - ${r}, ${2 * r + 1}, ${2 * r + 1}).data, s = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } const n = d.length / 4; return s.map((v) => Math.round(v / n)); })()`);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const paper = (c) => !!c && c.every((v) => v >= 246);
// toward a color from the white paper (or from what was there), and not toward another
const toward = (c, want, from = [255, 255, 255]) => { if (!c) return false; const w = rgb(want), d = c.map((v, i) => from[i] - v), e = w.map((v, i) => from[i] - v), n = Math.hypot(...d) * Math.hypot(...e); return Math.hypot(...d) > 20 && n > 0 && (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / n > 0.9; };
const at = (b, x, y) => b.ev(`(() => { const r = document.querySelector('${S} .cpad').getBoundingClientRect(); return [r.left + ${x} * r.width / 100, r.top + ${y} * r.height / 100]; })()`);
const tapEl = async (b, sel, touch) => { const p = await b.at(sel); if (!p) return false; if (touch) await b.tap(p.x, p.y); else await b.click(p.x, p.y); await b.frames(2); return true; };
const tool = (b, id, touch) => tapEl(b, `${S} .pc-tool[data-tool="${id}"]`, touch);
const color = (b, hex, touch) => tapEl(b, `${S} .pc-swatch[data-color="${hex}"]`, touch);
const pick = (b, id, touch) => tapEl(b, `${S} .sa-pick[data-shape="${id}"]`, touch);
const level = async (b, n, touch) => { await tapEl(b, `${S} .sa-sizes .size[data-n="${n}"]`, touch); return b.until(`${STAGE}.dataset.level === '${n}'`, 3000); };
const lift = async (b, touch) => { await tapEl(b, `${S} .sa-lift`, touch); await b.until(`${STAGE}.dataset.phase === 'pick'`, 2000); await b.ev(`new Promise((r) => setTimeout(r, 850))`); };
async function stroke(b, pts, touch) {
  const scr = [];
  for (const [x, y] of pts) scr.push(await at(b, x, y));
  if (touch) { await b.swipe(scr, 4); await b.frames(2); return; }
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: scr[0][0], y: scr[0][1], button: 'left', buttons: 1, clickCount: 1 });
  for (let k = 1; k < scr.length; k++) {
    const [x0, y0] = scr[k - 1], [x1, y1] = scr[k], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 24));
    for (let s = 1; s <= n; s++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + ((x1 - x0) * s) / n, y: y0 + ((y1 - y0) * s) / n, button: 'left', buttons: 1 });
  }
  const [xe, ye] = scr[scr.length - 1];
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: xe, y: ye, button: 'left', buttons: 0, clickCount: 1 });
  await b.frames(2);
}
// To and fro over the whole card that's down: x, y its middle, s its shape's size.
async function scrub(b, c, touch, rows = 8) {
  const [x, y, , s] = c, r = s * 0.6, pts = [];
  for (let i = 0; i <= rows; i++) pts.push([i % 2 ? x + r : x - r, y - r + (2 * r * i) / rows]);
  await stroke(b, pts, touch);
}
// Drag the stencil's handle so the card's middle goes to x, y.
async function moveTo(b, x, y, touch = true) {
  const g = await b.at(`${S} .sa-grip`), u = await b.ev(`document.querySelector('${S} .cpad').getBoundingClientRect().width / 100`), c = await card(b);
  const to = [g.x + (x - c[0]) * u, g.y + (y - c[1]) * u];
  if (touch) await b.swipe([[g.x, g.y], to], 8); else await b.drag(g.x, g.y, to[0], to[1], 8);
  await b.frames(2);
}
const sticks = (b) => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'stencil-art').length`);
async function fresh(b, store = {}, touch = false) {
  if (touch) await b.ipad();
  await b.open('');
  await b.clearDrawings();
  await b.ev(`localStorage.clear(); ${Object.entries({ taught: true, ...store }).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?${Math.random().toString(36).slice(2)}#stencil-art`);
}
// Every button and the sheet inside the stage, nothing over the sheet, buttons at least min px.
const fits = (min = 56) => `(() => { const s = ${STAGE}.getBoundingClientRect(), sh = document.querySelector('${S} .sa-sheet').getBoundingClientRect();
  const els = [...document.querySelectorAll('${S} .pc-tool, ${S} .pc-swatch, ${S} .sa-pick, ${S} .sa-lift, ${S} .sa-undo, ${S} .sa-fin, ${S} .sa-ctrl .btn, ${S} .sa-model')].filter((e) => e.getClientRects().length);
  const inS = (r) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1;
  const bad = els.filter((e) => { const r = e.getBoundingClientRect(); return !inS(r) || (!e.classList.contains('sa-model') && r.width < ${min} - 0.5) || (r.left < sh.right && r.right > sh.left && r.top < sh.bottom && r.bottom > sh.top); });
  return inS(sh) && !bad.length && document.documentElement.scrollWidth <= innerWidth ? true : bad.map((e) => e.className).join(' ') || 'sheet'; })()`;

// The picture cards, as the game has them: [{ id, t: [[shape, x, y, color], …] }, …].
const CARDS = new Function(fs.readFileSync(new URL('../../games/stencil-art.js', import.meta.url), 'utf8').match(/const CARDS = \[[\s\S]*?\n\];/)[0] + ' return CARDS;')();

export default {
  'stencil-art': {
    about: 'At 4 a heart stencil is put down for her; color lands on the card and through its cut-out, and never beside the card; lifted, the crisp heart stays and the card\'s color goes with it; with no stencil down a stroke leaves nothing; spray, sponge and chalk each print; after a few the finished button earns a sticker, once; the picture after a reload, and a new one',
    quick: true,
    async run(b) {
      await fresh(b);
      await ready(b);
      const c0 = await card(b), d0 = await data(b);
      b.check('at 4 a heart stencil is down for her, in the middle, on blank paper', d0.phase === 'placed' && d0.shape === 'heart' && c0[0] === 50 && paper(await px(b, 50, 50, 6)) && paper(await px(b, 10, 50)), JSON.stringify(d0));
      await tool(b, 'crayon');
      await color(b, BLUE);
      // over the card and past it on both sides
      await stroke(b, [[8, 50], [92, 50], [92, 54], [8, 54], [8, 66], [92, 66], [92, 34], [8, 34]]);
      b.check('coloring lays the card down: the color is on the card, through the cut-out, and nowhere beside the card',
        (await data(b)).phase === 'laid' && toward(await px(b, 50, 50), BLUE) && toward(await px(b, 30, 66), BLUE, rgb('#F9CFDC')) && paper(await px(b, 8, 50)) && paper(await px(b, 92, 66)),
        `${await px(b, 50, 50)} ${await px(b, 30, 66)} ${await px(b, 8, 50)}`);
      await scrub(b, c0);
      await lift(b);
      const d1 = await data(b);
      b.check('lifted: the heart stays, crisp, and the card and its color are gone', d1.phase === 'pick' && +d1.prints === 1 && toward(await px(b, 50, 50), BLUE) && paper(await px(b, 30, 66)) && paper(await px(b, 72, 29)) &&
        await b.ev(`document.querySelectorAll('${S} .sa-pick').length`) >= 12 && await b.ev(`document.querySelector('${S} .sa-fin').hidden`), JSON.stringify(d1));
      // no stencil down: nothing lands
      await stroke(b, [[10, 90], [40, 90]]);
      b.check('with no stencil down a stroke leaves no mark, and the stencils are shown', paper(await px(b, 25, 90)) && +(await data(b)).nudged >= 1);
      // three more, each with a new tool: each prints its shape at the next place
      const prints = [['star', 'saSponge', PINK], ['moon', 'saSpray', PURPLE], ['flower', 'saChalk', YELLOW]], bad = [];
      for (const [shape, t, hex] of prints) {
        await pick(b, shape);
        const c = await card(b);
        await tool(b, t);
        await color(b, hex);
        await scrub(b, c, false, 9);
        if (t === 'saSpray') await scrub(b, c, false, 11);
        await lift(b);
        const d = await data(b);
        if (+d.lastCover < 30 || d.lastColor !== hex) bad.push(`${shape} with ${t}: ${d.lastCover}% ${d.lastColor}`);
      }
      b.check('a star, a moon and a flower print with the sponge, the spray can and chalk, each in its own color and place', !bad.length, bad.join('; '));
      b.check('after a few stencils the finished button comes', await b.until(`!document.querySelector('${S} .sa-fin').hidden && ${STAGE}.dataset.finishable === '1'`, 2000) >= 0);
      await tapEl(b, `${S} .sa-fin`);
      b.check('finished: the well-done panel and a sticker', await b.until(`!document.querySelector('${S} .done').hidden && ${STAGE}.dataset.state === 'done'`, 3000) >= 0 &&
        await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await b.reload();
      await ready(b);
      await b.ev(`new Promise((r) => setTimeout(r, 300))`);
      b.check('after a reload her picture is back, with its panel, nothing more earned', toward(await px(b, 50, 50), BLUE) && await b.ev(`!document.querySelector('${S} .done').hidden`) && await sticks(b) === 1);
      // keep going, print once more, and finish again: no second sticker
      await tapEl(b, `${S} .done .btn:not(.primary)`);
      await pick(b, 'cat');
      await scrub(b, await card(b));
      await lift(b);
      await tapEl(b, `${S} .sa-fin`);
      await b.until(`!document.querySelector('${S} .done').hidden`, 3000);
      await b.ev(`new Promise((r) => setTimeout(r, 1200))`);
      b.check('more stencils and finished again: a celebration, no second sticker', await sticks(b) === 1);
      // a new picture: blank paper, the heart down again
      await tapEl(b, `${S} .done .btn.primary`);
      await b.frames(2);
      const d2 = await data(b);
      b.check('"New picture" gives blank paper with the heart down for her', paper(await px(b, 50, 50)) && d2.phase === 'placed' && d2.shape === 'heart' && +d2.prints === 0, JSON.stringify(d2));
      await b.ev(`location.hash = ''`);
    },
  },
  'stencil-art-moves': {
    about: 'At 5 she picks a stencil and moves it by its handle, turns it and sizes it with big buttons, and its print is where and how she put it; once she colors, it stays put and the handle lifts it; undo takes back the last print',
    quick: true,
    async run(b) {
      await fresh(b, { level: 5 }, true);
      await ready(b);
      b.check('at 5 she starts with the stencils to pick from, none down', (await data(b)).phase === 'pick' && await b.ev(`document.querySelectorAll('${S} .sa-pick').length`) >= 12);
      await pick(b, 'star', true);
      const c0 = await card(b);
      await moveTo(b, 30, 70);
      const c1 = await card(b);
      b.check('dragging the handle moves the stencil', Math.abs(c1[0] - 30) < 2 && Math.abs(c1[1] - 70) < 2, `${c0} → ${c1}`);
      await tapEl(b, `${S} .sa-turn`, true);
      await tapEl(b, `${S} .sa-bigger`, true);
      const c2 = await card(b);
      b.check('the turn and size buttons turn it and make it bigger', c2[2] === 30 && c2[3] > c1[3], `${c2}`);
      await tool(b, 'crayon', true);
      await color(b, RED, true);
      await scrub(b, c2, true, 9);
      b.check('once she colors, the turn and size buttons go', await b.ev(`document.querySelector('${S} .sa-turn').hidden && document.querySelector('${S} .sa-bigger').hidden`));
      // the handle now lifts it
      const g = await b.at(`${S} .sa-grip`);
      await b.swipe([[g.x, g.y], [g.x + 60, g.y - 60]], 6);
      await b.until(`${STAGE}.dataset.phase === 'pick'`, 2000);
      await b.ev(`new Promise((r) => setTimeout(r, 850))`);
      b.check('dragged off by its handle, the stencil lifts, and its print is where she put it', toward(await px(b, 30, 70), RED) && paper(await px(b, 50, 48)) && +(await data(b)).prints === 1);
      await tapEl(b, `${S} .sa-undo`, true);
      b.check('undo takes back the last print', paper(await px(b, 30, 70)) && +(await data(b)).prints === 0);
      await b.ev(`location.hash = ''`);
    },
  },
  'stencil-art-copy': {
    about: 'At 6+ a picture card to copy: a stencil dropped near its place goes there; lifted in the right color it\'s ticked on the card, in the wrong one the card shows what it wants; undo and again; every place ticked finishes the card with a sticker, kept after a reload',
    quick: true,
    async run(b) {
      await fresh(b, { level: 6 }, true);
      await ready(b);
      const d0 = await data(b);
      b.check('at 6+ the garden card shows, with its stencils to pick', d0.target === 'garden' && await b.ev(`!document.querySelector('${S} .sa-model').hidden`) &&
        await b.ev(`[...document.querySelectorAll('${S} .sa-pick')].map((e) => e.dataset.shape).slice(0, 3).join()`) === 'sun,butterfly,flower');
      const T = [['sun', 24, 24, YELLOW], ['butterfly', 72, 30, PURPLE], ['flower', 27, 72, PINK], ['flower', 70, 72, RED]];
      await tool(b, 'saSponge', true);
      for (const [i, [shape, x, y, hex]] of T.entries()) {
        await pick(b, shape, true);
        await moveTo(b, x + 4, y - 3);
        const c = await card(b);
        if (i === 0) b.check('let go near its place on the card, the sun goes there', c[0] === x && c[1] === y, `${c}`);
        const wrong = i === 3;
        await color(b, wrong ? BLUE : hex, true);
        await scrub(b, c, true, 9);
        await lift(b, true);
        const d = await data(b);
        if (wrong) {
          b.check('the wrong color: no tick, and the card shows the place and color it wants', d.checked === 'color' && d.ticks === '0,1,2' && d.pulsed === '3', JSON.stringify(d));
          await tapEl(b, `${S} .sa-undo`, true);
          b.check('undo takes the wrong print back', paper(await px(b, 70, 64)));
          await pick(b, shape, true);
          await moveTo(b, x - 3, y + 3);
          await color(b, hex, true);
          await scrub(b, await card(b), true, 9);
          await lift(b, true);
        } else if (i === 0) b.check('the sun in yellow, in its place: ticked', d.checked === 'ok' && d.ticks === '0' && toward(await px(b, 24, 24), YELLOW), JSON.stringify(d));
      }
      b.check('every place ticked: the card is matched, with a sticker', await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('${S} .done').hidden`, 4000) >= 0 &&
        (await data(b)).ticks.split(',').length === 4 && await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await b.reload();
      await ready(b);
      b.check('after a reload the matched card comes back as it was', (await data(b)).ticks.split(',').length === 4 && await b.ev(`!document.querySelector('${S} .done').hidden`) && toward(await px(b, 27, 66), PINK) && paper(await px(b, 27, 72, 1)) && await sticks(b) === 1, `${JSON.stringify(await data(b))} ${await px(b, 27, 66)}`);
      await tapEl(b, `${S} .done .btn.primary`, true);
      await ready(b);
      b.check('"Next card" brings the next picture card, on fresh paper', (await data(b)).target === 'night' && paper(await px(b, 24, 24)) && (await data(b)).ticks === '');
      await b.ev(`location.hash = ''`);
    },
  },
  'stencil-art-cards': {
    about: 'Every picture card of Stencil Art: its stencils lie on the paper, clear of each other, from three to nine of them; it fits an iPad mini both ways up; and the longest, nine stencils, can be matched',
    quick: true,
    async run(b) {
      const bad = [], n = CARDS.map((c) => c.t.length);
      for (const { id, t } of CARDS) {
        if (t.some(([, x, y]) => Math.min(x, y) < 15 || Math.max(x, y) > 85)) bad.push(`${id}: off the paper`);
        t.forEach(([, x, y], i) => t.slice(i + 1).forEach(([, x2, y2]) => { if (Math.hypot(x - x2, y - y2) < 26) bad.push(`${id}: two too close, at ${x},${y} and ${x2},${y2}`); }));
      }
      b.check('17 cards, their stencils on the paper and apart', CARDS.length === 17 && new Set(CARDS.map((c) => c.id)).size === 17 && !bad.length, bad.join('; '));
      b.check('the twelve new ones go from three stencils to nine', n.slice(5).every((v, i, a) => !i || v >= a[i - 1]) && n[5] === 3 && n[16] === 9, n.join());
      await b.ipad({ width: 744, height: 1133 });
      await fresh(b, { level: 6 });
      const misfit = [];
      for (const turn of ['upright', 'sideways']) {
        if (turn === 'sideways') await b.rotate();
        for (const [i, c] of CARDS.entries()) {
          await b.ev(`location.hash = ''`);
          await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
          await b.ev(`localStorage.setItem('${KEY('card')}', '${i}'); location.hash = 'stencil-art'`);
          await b.until(`${STAGE}.dataset.target === '${c.id}'`, 5000);
          await ready(b);
          const f = await b.settle(fits(48)), has = await b.ev(`[...document.querySelectorAll('${S} .sa-pick')].map((e) => e.dataset.shape)`);
          if (f !== true || !c.t.every(([s]) => has.includes(s))) misfit.push(`${c.id} ${turn}: ${f}, ${has.join()}`);
        }
      }
      b.check('each fits an iPad mini, with the stencils it needs', !misfit.length, misfit.join('; '));
      await tool(b, 'saSponge', true);
      for (const [shape, x, y, hex] of CARDS[16].t) {
        await pick(b, shape, true);
        await moveTo(b, x + 2, y - 2);
        await color(b, hex, true);
        await scrub(b, await card(b), true, 9);
        await lift(b, true);
      }
      b.check('all nine of the last one matched, with a sticker', await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('${S} .done').hidden`, 5000) >= 0 && await sticks(b) === 1, JSON.stringify(await data(b)));
    },
  },
  // Not in the default run: pictures of the game for looking at (tools/out/stencil-art-*.png).
  'stencil-art-look': {
    about: 'Stencil Art shot for looking at: every stencil, and every picture card',
    async run(b) {
      const shot = (name) => b.shot(fileURLToPath(new URL(`../out/stencil-art-${name}.png`, import.meta.url)));
      await b.ipad({ width: 744, height: 1133 });
      for (const [name, turn] of [['up', false], ['side', true]]) {
        if (turn) await b.rotate();
        for (const lv of [5, 6]) { await fresh(b, { level: lv, card: 16 }); await ready(b); await b.frames(8); await shot(`${lv}-${name}`); }
      }
      const pics = [];
      for (const i of CARDS.keys()) { await b.ev(`localStorage.setItem('${KEY('card')}', '${i}')`); await b.open(`?c${i}#stencil-art`); await ready(b); await b.frames(4); pics.push(await b.ev(`(() => { const c = document.querySelector('${S} .sa-model').matches('canvas') ? document.querySelector('${S} .sa-model') : document.querySelector('${S} .sa-model canvas'); return c.toDataURL(); })()`)); }
      await b.ev(`document.body.innerHTML = '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px;background:#999">' + ${JSON.stringify(pics)}.map((p) => '<img style="width:100%;background:#fff" src="' + p + '">').join('') + '</div>'`);
      await b.frames(4);
      await shot('cards');
      b.check('shot', true);
    },
  },
  'stencil-art-ipad': {
    about: 'Stencil Art on an iPad: every level fits upright, sideways and on a small iPad; turning the iPad mid-stroke, leaving with a stencil down and the iPad put away all keep her print; a lost touch doesn\'t stop the next',
    quick: true,
    async run(b) {
      await fresh(b, {}, true);
      await ready(b);
      const bad = [];
      for (const n of [5, 6, 4]) {
        await level(b, n, true);
        if (n !== 4 && (await data(b)).phase === 'pick') await tapEl(b, `${S} .sa-pick`, true);
        for (let turn = 0; turn < 2; turn++) {
          const f = await b.settle(fits());
          if (f !== true) bad.push(`level ${n} ${turn ? 'sideways' : 'upright'} with a stencil down: ${f}`);
          await b.rotate();
        }
        if (n !== 4) { await lift(b, true); const f = await b.settle(fits()); if (f !== true) bad.push(`level ${n} picking: ${f}`); }
      }
      b.check('every level fits upright and sideways, with 56 px buttons', !bad.length, bad.join('; '));
      // at 4, the heart down: turning the iPad mid-stroke
      await ready(b);
      if ((await data(b)).phase !== 'placed') await pick(b, 'heart', true);
      const c = await card(b);
      await tool(b, 'crayon', true);
      await color(b, GREEN, true);
      const p0 = await at(b, c[0] - 10, c[1]), p1 = await at(b, c[0] + 10, c[1]);
      await b.fingers('touchStart', [p0]);
      for (let s = 1; s <= 5; s++) await b.fingers('touchMove', [[p0[0] + ((p1[0] - p0[0]) * s) / 5, p0[1]]]);
      await b.rotate();
      await b.frames(3);
      await b.fingers('touchEnd');
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      await stroke(b, [[c[0] - 10, c[1] + 4], [c[0] + 10, c[1] + 4]], true);
      b.check('turned mid-stroke: her color is kept, and she colors on', toward(await px(b, c[0] - 4, c[1], 5), GREEN) && toward(await px(b, c[0] + 4, c[1] + 4, 5), GREEN) && (await data(b)).phase === 'laid', `${c} ${await px(b, c[0] - 4, c[1], 5)} ${await px(b, c[0] + 4, c[1] + 4, 5)}`);
      // leaving with the stencil down, mid-stroke: the print is kept
      const a0 = await at(b, c[0] - 10, c[1] + 8);
      await b.fingers('touchStart', [a0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[a0[0] + s * 10, a0[1]]]);
      await b.ev(`location.hash = ''`);
      await b.fingers('touchEnd');
      await b.showing('hub');
      await b.ev(`location.hash = 'stencil-art'`);
      await ready(b);
      b.check('left with a stencil down: back again, its print is on the paper, crisp, and the card gone', toward(await px(b, c[0], c[1], 5), GREEN) && paper(await px(b, c[0] - 22, c[1] + 20)) && +(await data(b)).prints === 1);
      // put away with a stencil down: kept in storage at once, as if lifted
      if ((await data(b)).phase !== 'placed') await pick(b, 'star', true);
      const c2 = await card(b), q0 = await at(b, c2[0] - 8, c2[1]);
      await b.fingers('touchStart', [q0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[q0[0] + s * 8, q0[1]]]);
      await b.ev(`localStorage.removeItem('${KEY('pic:free')}'); window.__kept = (dispatchEvent(new PageTransitionEvent('pagehide')), (localStorage.getItem('${KEY('pic:free')}') || '').includes('data:image/'))`);
      b.check('the iPad put away with a stencil down: her picture is kept in storage at once', await b.ev('window.__kept === true'));
      await b.ev(`dispatchEvent(new PageTransitionEvent('pageshow'))`);
      await b.fingers('touchEnd');
      // a touch whose lift was lost doesn't stop the next one
      const l0 = await at(b, c2[0], c2[1] - 6);
      await b.ev(`__pe('pointerdown', 4242, ${l0[0]}, ${l0[1]}, true, document.querySelector('${S} .cpad'))`);
      await color(b, PURPLE, true);
      await stroke(b, [[c2[0] - 6, c2[1] + 3], [c2[0] + 6, c2[1] + 3]], true);
      b.check('after a lost touch, a finger still colors', toward(await px(b, c2[0], c2[1] + 3, 1), PURPLE, await px(b, c2[0] - 30, c2[1] + 30, 1)) || toward(await px(b, c2[0], c2[1] + 3, 1), PURPLE));
      // a small iPad, both ways
      await b.device({ width: 744, height: 1133 });
      const up = await b.settle(fits(44));
      await b.rotate();
      const side = await b.settle(fits(40));
      b.check('on a small iPad it fits upright and sideways too', up === true && side === true, `${up} / ${side}`);
      await b.ev(`location.hash = ''`);
    },
  },
  'stencil-art-storage': {
    about: 'Stencil Art with junk in every key still plays on blank paper; with storage full or blocked, her picture stays while the app is open',
    quick: true,
    async run(b) {
      const JUNK = {
        level: ['"x"', '{oops', '9', 'null'], tool: ['"laser"', '[]'], color: ['"#123"', '42'], card: ['-1', '"x"', '99', '1.5'], taught: ['"no"'],
        pics: ['[1,2]', '{"free":{"prints":"lots","fin":"yes","ticks":[1,2]},"card:garden":{"ticks":[0,9,"x"]}}', '{oops', '"x"', 'null', '{"free":{"prints":-4,"spot":1e9}}'],
        'pic:free': ['{"img":"data:text/html,<b>hi</b>"}', '{"img":"data:image/png;base64,AAAA"}', 'null', '"x"', '{"img":42}', '{oops'],
      };
      const bad = [];
      for (let i = 0; i < 6; i++) {
        await b.open('');
        await b.clearDrawings();
        await b.ev(`localStorage.clear(); ${Object.entries(JUNK).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(v[i % v.length])});`).join(' ')}`);
        await b.open(`?junk=${i}#stencil-art`);
        if (await ready(b) < 0) { bad.push(`${i}: no paper`); continue; }
        if (!paper(await px(b, 50, 50, 4))) bad.push(`${i}: not blank`);
        if ((await data(b)).phase === 'pick') await tapEl(b, `${S} .sa-pick`);
        const c = await card(b);
        if (!c) { bad.push(`${i}: no stencil`); continue; }
        await scrub(b, c, false, 5);
        await lift(b);
        if (+(await data(b)).prints < 1 || +(await data(b)).prints > 1) bad.push(`${i}: prints ${(await data(b)).prints}`);
        const errs = b.takeErrors();
        if (errs.length) bad.push(`${i}: ${errs[0]}`);
      }
      b.check('with junk in every key it plays on blank paper and counts from nothing', !bad.length, bad.join('; '));
      for (const mode of ['full', 'blocked']) {
        await b.clearDrawings();
        await b.ev(`localStorage.clear()`).catch(() => {});
        await b.open(`?storage=${mode}#stencil-art`);
        await ready(b);
        await tool(b, 'crayon');
        await color(b, BLUE);
        await scrub(b, await card(b));
        await lift(b);
        await b.ev(`location.hash = ''`);
        await b.showing('hub');
        await b.ev(`location.hash = 'stencil-art'`);
        await ready(b);
        const back = toward(await px(b, 50, 50), BLUE), errs = b.takeErrors();
        b.check(`with storage ${mode}, her picture stays while the app is open`, back && !errs.length, errs[0] || `${await px(b, 50, 50)}`);
      }
    },
  },
  'stencil-art-card-again': {
    about: 'A picture card made before, started over and matched again, celebrates without another sticker; a print colored but not lifted when the app closes, or another level is tapped, is ticked, and so is the same color over itself; a thumb resting beside the paper doesn\'t color without a stencil, nor stop her moving one',
    quick: true,
    async run(b) {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const star = async (up = true) => {
        await pick(b, 'star', true);
        await moveTo(b, 31, 73);
        await tool(b, 'saSponge', true);
        await color(b, PINK, true);
        await scrub(b, await card(b), true, 9);
        if (up) await lift(b, true);
      };
      const pics = (o) => ({ 'card:sea': { prints: 2, fin: false, more: false, spot: 0, ticks: [], ...o } });
      await fresh(b, { level: 6, card: 2, pics: pics({ fin: true, ticks: [0, 1] }) }, true);
      await ready(b);
      await star();
      const again = await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('${S} .done').hidden`, 4000);
      await sleep(700);
      b.check('a card matched again celebrates and offers the next one, with no second sticker', again >= 0 && (await data(b)).ticks === '0,1,2' && await sticks(b) === 0, `ticks ${(await data(b)).ticks}, ${await sticks(b)} stickers`);
      // the app closes with the stencil still down over the last place
      await fresh(b, { level: 6, card: 2, pics: pics({ ticks: [0, 1] }) }, true);
      await ready(b);
      await star(false);
      await b.ev(`dispatchEvent(new Event('pagehide'))`);
      await sleep(200);
      await b.reload();
      await ready(b);
      const back = await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('${S} .done').hidden`, 4000);
      await sleep(700);
      const d = await data(b);
      b.check('a print not lifted when the app closed is on the paper and ticked, and finishes the card', back >= 0 && d.ticks === '0,1,2' && toward(await px(b, 30, 74), PINK) && await sticks(b) === 1, `${d.state}, ticks ${d.ticks}, ${await px(b, 30, 74)}, ${await sticks(b)} stickers`);
      // the star is on the paper, with no tick: colored again in its color
      await b.ev(`localStorage.setItem('${KEY('pics')}', ${JSON.stringify(JSON.stringify(pics({})))})`);
      await b.open('?same#stencil-art');
      await ready(b);
      const was = (await data(b)).ticks;
      await star();
      b.check('the right color over the same color is ticked', was === '' && (await data(b)).ticks === '2', JSON.stringify(await data(b)));
      // an orange fish on its place, and another level tapped before she lifts it
      await pick(b, 'fish', true);
      await moveTo(b, 31, 27);
      await color(b, '#FF8A1F', true);
      await scrub(b, await card(b), true, 9);
      await level(b, 5, true);
      await ready(b);
      await level(b, 6, true);
      await ready(b);
      b.check('a print not lifted when she taps another level is ticked too', (await data(b)).ticks === '2,0', (await data(b)).ticks);
      // a thumb on the edge of the iPad
      await fresh(b, { level: 6, card: 2 }, true);
      await ready(b);
      await color(b, PINK, true);
      const p = await at(b, 40, 50), q = await at(b, 60, 50), thumb = [8, await b.ev('innerHeight') - 120, 1];
      await b.fingers('touchStart', [thumb]);
      await b.fingers('touchStart', [thumb, [...p, 2]]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [thumb, [p[0] + ((q[0] - p[0]) * s) / 6, p[1], 2]]);
      await b.fingers('touchEnd', [[...q, 2]]);
      await b.fingers('touchEnd', [thumb]);
      await b.frames(2);
      const bare = await px(b, 50, 50);
      await pick(b, 'star', true);
      const g = await b.at(`${S} .sa-grip`), c0 = await card(b);
      await b.fingers('touchStart', [thumb]);
      await b.fingers('touchStart', [thumb, [g.x, g.y, 2]]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [thumb, [g.x, g.y - 20 * s, 2]]);
      await b.fingers('touchEnd', [[g.x, g.y - 120, 2]]);
      await b.fingers('touchEnd', [thumb]);
      await b.frames(2);
      const c1 = await card(b);
      b.check('with a thumb resting beside the paper, nothing is colored without a stencil, and a stencil still moves', paper(bare) && c1[1] < c0[1] - 8, `${bare}; from ${c0} to ${c1}`);
    },
  },
};
