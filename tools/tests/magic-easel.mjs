// Magic Easel: the draw-alongs (a stroke drawn over its dotted line, near enough; a start in the wrong place does
// nothing; open strokes from either end; the rest appearing by magic; then coloring it, with a sticker), 3, 6 and 10
// strokes at 4, 5 and 6+; the blank page (the paint pot filling the shapes she drew, even with a small gap, stamps of
// shapes and stickers, at three sizes, in a trail), its gallery, and everything kept through leaving, a reload, a turn
// of the iPad, junk in storage and a full one. SHOTS=<dir> writes screenshots of the play there.
import path from 'node:path';

const S = '#game-magic-easel';
const STAGE = `document.querySelector('${S} .play-stage')`;
const KEY = (k) => `paintpots:v2:game:magic-easel:${k}`;
const RED = [232, 56, 61], BLUE = [47, 111, 214], YELLOW = [255, 210, 31];
const SHOTS = process.env.SHOTS;
const shot = async (b, name) => { if (SHOTS) await b.shot(path.join(SHOTS, `${name}.png`)); };
const data = (b) => b.ev(`({ ...${STAGE}.dataset })`);
const state = (b, want, ms = 10000) => b.until(`!document.getElementById('game-magic-easel').hidden && ${JSON.stringify([].concat(want))}.includes(${STAGE}.dataset.state)`, ms);
const atHome = (b, ms = 10000) => b.until(`!document.getElementById('game-magic-easel').hidden && ${STAGE}.dataset.view === 'home' && document.querySelectorAll('${S} .me-along').length === 24`, ms);
const px = (b, x, y, r = 3) => b.ev(`(() => { const c = document.querySelector('${S} .cpad-cv'); if (!c || !c.width) return null;
  const X = Math.round(${x} * c.width / 100), Y = Math.round(${y} * c.height / 100), d = c.getContext('2d').getImageData(X - ${r}, Y - ${r}, ${2 * r + 1}, ${2 * r + 1}).data, s = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } const n = d.length / 4; return s.map((v) => Math.round(v / n)); })()`);
// how many of the pixels within r are near a color (stamps are spotty: shine and outline)
const share = (b, x, y, want, r = 6) => b.ev(`(() => { const c = document.querySelector('${S} .cpad-cv'), X = Math.round(${x} * c.width / 100), Y = Math.round(${y} * c.height / 100), d = c.getContext('2d').getImageData(X - ${r}, Y - ${r}, ${2 * r + 1}, ${2 * r + 1}).data;
  let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - ${want[0]}) < 40 && Math.abs(d[i + 1] - ${want[1]}) < 40 && Math.abs(d[i + 2] - ${want[2]}) < 40) n++; return n / (d.length / 4); })()`);
const paper = (c) => !!c && c.every((v) => v >= 246);
const near = (c, want, tol = 40) => !!c && c.every((v, i) => Math.abs(v - want[i]) <= tol);
const tinted = (c, want) => !!c && !paper(c) && want.map((v, i) => (255 - v) * (255 - c[i])).reduce((a, q) => a + q, 0) > 0;
const at = (b, x, y) => b.ev(`(() => { const r = document.querySelector('${S} .me-frame').getBoundingClientRect(), p = 10, s = r.width - 2 * p; return [r.left + p + ${x} * s / 100, r.top + p + ${y} * s / 100]; })()`);
const tapEl = async (b, sel, touch = true) => { const p = await b.at(sel); if (!p) return false; if (touch) await b.tap(p.x, p.y); else await b.click(p.x, p.y); return true; };
const tool = (b, id) => tapEl(b, `${S} .pc-tool[data-tool="${id}"]`);
const color = (b, hex) => tapEl(b, `${S} .pc-swatch[data-color="${hex}"]`);
const level = async (b, n) => { await tapEl(b, `${S} .me-levels .size[data-n="${n}"]`); return b.until(`document.querySelector('${S} .me-levels .size[aria-checked="true"]')?.dataset.n === '${n}'`, 3000); };
async function stroke(b, pts, steps = 6) {
  const scr = [];
  for (const [x, y] of pts) scr.push(await at(b, x, y));
  await b.swipe(scr, steps);
  await b.frames(2);
}
async function tapSheet(b, x, y) {
  const [sx, sy] = await at(b, x, y);
  await b.tap(sx, sy);
  await b.ev(`new Promise((r) => setTimeout(r, 650))`);
}
const step = async (b) => JSON.parse((await data(b)).step || 'null');
// Draws the stroke shown now, as a finger would, over its points (backwards if asked), wobbling a little off them.
async function trace(b, { back = false, wobble = 1.2, from = 0, sparse = false } = {}) {
  const st = await step(b);
  let pts = st.pts.slice();
  if (back) pts.reverse();
  pts = pts.slice(from).map(([x, y], i) => [x + (i % 2 ? wobble : -wobble), y]);
  if (sparse) pts = pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1);
  await stroke(b, pts, sparse ? 1 : 2);
}
const areas = async (b) => (await b.ev(`JSON.parse(${STAGE}.dataset.areas || '[]')`)).map((q, i) => ({ i, x: q[0], y: q[1], share: q[2], edge: q[3], box: q.slice(4) }));
const sticks = (b) => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'magic-easel').length`);
async function fresh(b, hash, store = {}) {
  await b.ipad();
  await b.open('');
  await b.clearDrawings();
  await b.ev(`localStorage.clear(); ${Object.entries({ taught: true, ...store }).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?${Math.random().toString(36).slice(2)}#${hash}`);
}
const fits = (min = 56) => `(() => { const s = ${STAGE}.getBoundingClientRect(), sh = document.querySelector('${S} .me-frame').getBoundingClientRect();
  const els = [...document.querySelectorAll('${S} .pc-tool, ${S} .pc-swatch, ${S} .me-undo, ${S} .me-fin, ${S} .me-stampbtn')].filter((e) => e.getClientRects().length);
  const inS = (r) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1;
  const bad = els.filter((e) => { const r = e.getBoundingClientRect(); return !inS(r) || r.width < ${min} - 0.5 || (r.left < sh.right && r.right > sh.left && r.top < sh.bottom && r.bottom > sh.top); });
  return inS(sh) && !bad.length && document.documentElement.scrollWidth <= innerWidth ? true : bad.map((e) => e.className).join(' ') || 'sheet'; })()`;

export default {
  'magic-easel-along': {
    about: 'Magic Easel\'s draw-along at 4: the cat\'s strokes over their dotted lines, a start in the wrong place doing nothing, an open one from its far end; left mid-way and back, the strokes stay; drawn, the rest appears, the paint pot fills a shape she drew, and finishing shows a sticker, once',
    quick: true,
    async run(b) {
      await fresh(b, 'magic-easel');
      await atHome(b);
      b.check('the easel: a new page, then 24 draw-alongs, still hidden', await b.ev(`document.querySelectorAll('${S} .me-new').length === 1 && [...document.querySelectorAll('${S} .me-along')].every((e) => e.dataset.k === '0')`) &&
        await b.ev(`document.querySelector('${S} .bar a').getAttribute('href')`) === '#');
      await shot(b, 'me-home');
      await tapEl(b, `${S} .me-along[data-page="cat"]`);
      await state(b, 'trace');
      const d0 = await data(b);
      b.check('a draw-along opens with its first stroke dotted, 3 strokes at 4', d0.k === '0' && d0.count === '3' && !!(await step(b)), JSON.stringify(d0));
      await shot(b, 'me-trace-start');
      // a start far from the line does nothing
      await stroke(b, [[10, 90], [20, 92]]);
      b.check('a start far from the dotted line draws nothing', (await data(b)).k === '0');
      await trace(b);
      b.check('drawn over its dots, the stroke is done and the next one shows', (await data(b)).k === '1');
      await shot(b, 'me-trace-one');
      // leave and come back
      await b.ev(`location.hash = 'magic-easel'`);
      await atHome(b);
      b.check('in the easel, its card shows the stroke drawn', await b.ev(`document.querySelector('${S} .me-along[data-page="cat"]').dataset.k`) === '1');
      await b.ev(`location.hash = 'magic-easel/cat'`);
      await state(b, 'trace');
      b.check('back again, the stroke is still drawn', (await data(b)).k === '1');
      await trace(b, { wobble: 2 });
      // the tail, an open stroke, from its far end
      const st = await step(b);
      b.check('the third stroke is open', st && !st.closed);
      await trace(b, { back: true });
      b.check('drawn: the rest appears, and it\'s hers to color', await state(b, 'color', 4000) >= 0);
      b.check('her sticker is in her book at once', await sticks(b) === 1);
      await b.ev(`new Promise((r) => setTimeout(r, 400))`);
      await shot(b, 'me-trace-done');
      const list = await areas(b), head = list.filter((a) => a.edge < 2).sort((p, q) => q.share - p.share)[0];
      b.check('its shapes are areas to color', list.length >= 6 && !!head, `${list.length}`);
      await tool(b, 'fill');
      await color(b, '#FFD21F');
      await tapSheet(b, head.x, head.y);
      b.check('the paint pot fills a shape she drew, and not past its line', near(await px(b, head.x, head.y), YELLOW, 20) && paper(await px(b, 4, 4)));
      await tool(b, 'crayon');
      await color(b, '#E8383D');
      await stroke(b, [[head.x - 3, head.y + 3], [head.x + 3, head.y + 4], [Math.min(99, head.box[2] + 6), head.y + 4]]);
      b.check('at 4 a crayon stroke stays inside the shape', paper(await px(b, Math.min(98, head.box[2] + 4), head.y + 4)));
      await shot(b, 'me-trace-colored');
      await tapEl(b, `${S} .me-fin`);
      b.check('finished: the panel, and no second sticker', await b.until(`!document.querySelector('${S} .done').hidden`, 3000) >= 0 && await sticks(b) === 1);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await tapEl(b, `${S} .done .btn.primary`);
      await atHome(b);
      b.check('in the easel, the cat\'s card shows it drawn and colored, with a star', await b.until(`(() => { const c = document.querySelector('${S} .me-along[data-page="cat"]'); return c.dataset.k === '3' && c.dataset.colored === '1' && !c.querySelector('.me-star').hidden; })()`, 5000) >= 0);
      await b.reload();
      await atHome(b);
      await b.ev(`location.hash = 'magic-easel/cat'`);
      await state(b, ['color', 'done']);
      b.check('after a reload the cat is as she left it', near(await px(b, head.x, head.y), YELLOW, 20) && await b.ev(`!document.querySelector('${S} .done').hidden`) && await sticks(b) === 1);
      await b.ev(`location.hash = ''`);
    },
  },
  'magic-easel-levels': {
    about: 'Magic Easel\'s draw-alongs have 3 strokes at 4, 6 at 5 and 10 at 6+, each level kept apart',
    quick: true,
    async run(b) {
      await fresh(b, 'magic-easel/bunny', { level: 5 });
      await state(b, 'trace');
      b.check('at 5 the bunny has 6 strokes', (await data(b)).count === '6');
      await level(b, 6);
      await state(b, 'trace');
      b.check('at 6+ it has 10', (await data(b)).count === '10');
      for (let i = 0; i < 10; i++) { await trace(b, { wobble: 0.8, sparse: true }); if ((await data(b)).state !== 'trace') break; }
      b.check('all ten drawn: the bunny is ready to color', await state(b, 'color', 4000) >= 0, JSON.stringify(await data(b)));
      await shot(b, 'me-bunny6');
      await level(b, 4);
      await state(b, 'trace');
      b.check('at 4 it starts again, its own 3 strokes', (await data(b)).k === '0' && (await data(b)).count === '3');
      await b.ev(`location.hash = ''`);
    },
  },
  ...Object.assign({}, ...[0, 1, 2, 3].map((part) => ({
  ['magic-easel-subjects' + (part ? '-' + (part + 1) : '')]: {
    about: 'Magic Easel\'s draw-alongs, six of them (part ' + (part + 1) + ' of 4): each can be drawn at 6+ by following its dots, and then has areas to color',
    async run(b) {
      await fresh(b, 'magic-easel', { level: 6 });
      await atHome(b);
      const ids = (await b.ev(`[...document.querySelectorAll('${S} .me-along')].map((e) => e.dataset.page)`)).slice(part * 6, part * 6 + 6);
      const bad = [];
      for (const id of ids) {
        await b.ev(`location.hash = 'magic-easel/${id}'`);
        if (await b.until(`${STAGE}.dataset.page === '${id}' && ${STAGE}.dataset.state === 'trace'`, 5000) < 0) { bad.push(`${id}: no trace`); continue; }
        for (let i = 0; i < 10 && (await data(b)).state === 'trace'; i++) {
          const k = (await data(b)).k;
          await trace(b, { wobble: 0.6, sparse: true });
          if ((await data(b)).k === k && (await data(b)).state === 'trace') { bad.push(`${id}: stroke ${k} didn't take`); break; }
        }
        if (await state(b, 'color', 4000) < 0) bad.push(`${id}: not drawn`);
        else if ((await areas(b)).length < 5) bad.push(`${id}: ${(await areas(b)).length} areas`);
      }
      b.check('each can be drawn by following its dots, and colored', ids.length === 6 && !bad.length, bad.join('; ') || ids.join(' '));
      await b.ev(`location.hash = ''`);
    },
  },
  }))),
  'magic-easel-free': {
    about: 'Magic Easel\'s blank page: the paint pot fills a shape she drew (with a small gap too) and not the rest; stamps of a shape and a sticker, a trail of them, sizes, undo; finishing with a sticker; the gallery of drawings through a reload, the oldest going after twelve',
    quick: true,
    async run(b) {
      await fresh(b, 'magic-easel');
      await atHome(b);
      await tapEl(b, `${S} .me-new`);
      b.check('a new page opens, blank, with no finish yet', await state(b, 'color') >= 0 && (await data(b)).kind === 'free' && (await data(b)).finishable === '0' && paper(await px(b, 50, 50, 6)));
      const id = (await data(b)).page;
      await tool(b, 'marker');
      await color(b, '#2B2630');
      // a closed loop, and one with a gap at its top
      const loop = (cx, cy, r, gap) => Array.from({ length: 25 }, (_, k) => { const a = -Math.PI / 2 + gap + (k * (2 * Math.PI - 2 * gap)) / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      await stroke(b, loop(28, 30, 14, 0), 3);
      await stroke(b, loop(72, 30, 14, 0.035), 3);
      await tool(b, 'fill');
      await color(b, '#FFD21F');
      await tapSheet(b, 28, 30);
      b.check('the paint pot fills the shape she drew, and not outside it', near(await px(b, 28, 30), YELLOW, 25) && paper(await px(b, 50, 30)) && paper(await px(b, 28, 50)));
      await color(b, '#E8383D');
      await tapSheet(b, 72, 30);
      b.check('a small gap in her line still holds the paint in', near(await px(b, 72, 30), RED, 25) && paper(await px(b, 72, 50)) && paper(await px(b, 90, 30)));
      await shot(b, 'me-free-fill');
      // stamps
      await tapEl(b, `${S} .me-stampbtn`);
      b.check('the stamp button opens the stamps: shapes and the 40 stickers', await b.until(`!document.querySelector('${S} .me-picker').hidden`, 2000) >= 0 && await b.ev(`document.querySelectorAll('${S} .me-stamp').length`) === 48);
      await shot(b, 'me-stamps');
      await tapEl(b, `${S} .me-size:nth-child(3)`);
      await tapEl(b, `${S} .me-stamp[data-stamp="star"]`);
      await color(b, '#2F6FD6');
      b.check('a stamp picked: the drawer closes', await b.until(`document.querySelector('${S} .me-picker').hidden`, 2000) >= 0);
      await tapSheet(b, 30, 72);
      b.check('a tap stamps a star in her color', await share(b, 30, 73, BLUE, 8) > 0.4, `${await share(b, 30, 73, BLUE, 8)}`);
      const n0 = +(await data(b)).strokes;
      await tapEl(b, `${S} .me-stampbtn`);
      await tapEl(b, `${S} .me-size:nth-child(1)`);
      await b.ev(`document.querySelector('${S} .me-stamp[data-stamp^="s/"]').scrollIntoView({ block: 'nearest' })`);
      await tapEl(b, `${S} .me-stamp[data-stamp^="s/"]`);
      await stroke(b, [[50, 60], [62, 66], [74, 72], [86, 78]], 4);
      const trail = await b.ev(`(() => { const c = document.querySelector('${S} .cpad-cv'), out = []; for (const [x, y] of [[50, 60], [65.4, 67.7], [80.8, 75.4]]) { const d = c.getContext('2d').getImageData(Math.round(x * c.width / 100) - 6, Math.round(y * c.height / 100) - 6, 13, 13).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.max(Math.abs(d[i] - 255), Math.abs(d[i + 1] - 255), Math.abs(d[i + 2] - 255)) > 30) n++; out.push(n); } return out; })()`);
      b.check('a stroke with a sticker stamps a trail of them', trail.every((n) => n > 10) && +(await data(b)).strokes === n0 + 1, `${trail}`);
      await shot(b, 'me-free-stamps');
      await tapEl(b, `${S} .me-undo`);
      await b.frames(2);
      b.check('undo takes the trail back', paper(await px(b, 68, 69)));
      b.check('drawn on: the finished button', (await data(b)).finishable === '1');
      await tapEl(b, `${S} .me-fin`);
      b.check('finished: the panel, and a sticker', await b.until(`!document.querySelector('${S} .done').hidden`, 3000) >= 0 && await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await tapEl(b, `${S} .done .btn.primary`);
      await atHome(b);
      b.check('in the easel, the drawing is in her gallery, with a star', await b.until(`(() => { const c = document.querySelector('${S} .me-drawing[data-page="${id}"]'); return c && c.dataset.colored === '1' && !c.querySelector('.me-star').hidden; })()`, 5000) >= 0);
      await shot(b, 'me-gallery');
      await b.reload();
      await atHome(b);
      await tapEl(b, `${S} .me-drawing[data-page="${id}"]`);
      await state(b, ['color', 'done']);
      b.check('after a reload it opens again as she left it', near(await px(b, 28, 30), YELLOW, 25) && await sticks(b) === 1);
      // a blank page left blank isn't kept; twelve drawings are, and the thirteenth pushes the oldest out
      await b.ev(`location.hash = 'magic-easel'`);
      await atHome(b);
      await tapEl(b, `${S} .me-new`);
      await state(b, 'color');
      await b.ev(`location.hash = 'magic-easel'`);
      await atHome(b);
      b.check('a new page left blank isn\'t kept', await b.ev(`document.querySelectorAll('${S} .me-drawing').length`) === 1);
      for (let i = 0; i < 12; i++) {
        await b.ev(`location.hash = 'magic-easel/dtest${i}x'`);
        await state(b, 'color');
        await tool(b, 'crayon');
        await stroke(b, [[20 + i * 4, 30], [30 + i * 4, 60]], 3);
        await b.ev(`location.hash = 'magic-easel'`);
        await atHome(b);
      }
      const ids = await b.ev(`[...document.querySelectorAll('${S} .me-drawing')].map((e) => e.dataset.page)`);
      b.check('twelve drawings are kept, newest first, and the oldest went', ids.length === 12 && ids[0] === 'dtest11x' && !ids.includes(id) && await b.until(`!localStorage.getItem('${KEY('draw:' + id)}')`, 2000) >= 0, ids.join(' '));
      await b.ev(`location.hash = ''`);
    },
  },
  'magic-easel-ipad': {
    about: 'Magic Easel on an iPad: it fits upright, sideways and on a small iPad with 56 px buttons; turning the iPad mid-stroke of a draw-along, a lost touch, and the iPad put away mid-drawing keep everything',
    quick: true,
    async run(b) {
      await fresh(b, 'magic-easel/house');
      await state(b, 'trace');
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      b.check('upright, the page and the pencil case fit, with buttons of 56 px', (await b.ev(fits())) === true, String(await b.ev(fits())));
      // half a stroke, turn, the rest
      const st = await step(b), half = Math.floor(st.pts.length / 2), scr = [];
      for (const p of st.pts.slice(0, half)) scr.push(await at(b, ...p));
      await b.fingers('touchStart', [scr[0]]);
      for (const p of scr.slice(1)) await b.fingers('touchMove', [p]);
      await b.rotate();
      await b.frames(3);
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      await b.fingers('touchEnd');
      b.check('sideways, it fits, with buttons of 56 px', (await b.ev(fits())) === true, String(await b.ev(fits())));
      await trace(b, { from: half - 1 });
      b.check('turned mid-stroke: she carries on from where the line got to, and it\'s done', (await data(b)).k === '1', JSON.stringify(await data(b)));
      // a lost touch, then the next stroke still draws
      const l0 = await at(b, 10, 10);
      await b.ev(`__pe('pointerdown', 4242, ${l0[0]}, ${l0[1]}, true, document.querySelector('${S} .me-catch'))`);
      await trace(b);
      b.check('after a lost touch, a finger still draws the strokes', (await data(b)).k === '2');
      await trace(b);
      await state(b, 'color', 4000);
      // a free page, put away mid-stroke
      await b.ev(`location.hash = 'magic-easel/dipad01'`);
      await state(b, 'color');
      const c0 = await at(b, 20, 50);
      await b.fingers('touchStart', [c0]);
      for (let s = 1; s <= 8; s++) await b.fingers('touchMove', [[c0[0] + s * 20, c0[1] + s * 4]]);
      await b.ev(`window.__kept = (dispatchEvent(new PageTransitionEvent('pagehide')), (localStorage.getItem('${KEY('draw:dipad01')}') || '').includes('data:image/') && (localStorage.getItem('${KEY('drawings')}') || '').includes('dipad01'))`);
      b.check('the iPad put away mid-drawing: it is kept at once, and in the gallery', await b.ev('window.__kept === true'));
      await b.ev(`dispatchEvent(new PageTransitionEvent('pageshow'))`);
      await b.fingers('touchEnd');
      await b.device({ width: 744, height: 1133 });
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      const up = await b.ev(fits());
      await b.rotate();
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      const side = await b.ev(fits());
      b.check('on a small iPad it fits upright and sideways too', up === true && side === true, `${up} / ${side}`);
      await b.ev(`location.hash = ''`);
    },
  },
  'magic-easel-storage': {
    about: 'Magic Easel with junk in every key still plays; with storage full or blocked, her drawing stays while the app is open',
    quick: true,
    async run(b) {
      const JUNK = {
        level: ['"x"', '{oops', '9', 'null'], tool: ['"laser"', '[]', '7'], color: ['"#123"', '42', '{}'], stamp: ['"s/nope"', '7', '"star"'], stampSize: ['9', '"big"', '-1'],
        drawings: ['[1,2]', '[{"id":"../x"},{"id":"dabcde","at":"y"},{"id":"dabcde"}]', '{oops', '"x"', 'null'],
        pages: ['[1,2]', '{"along:cat@4":{"k":99},"draw:dabcde":{"fin":"yes"},"nope":{"k":2}}', '{oops', '{"along:cat@4":{"k":2,"won":1}}'],
        'along:cat@4': ['{"img":"data:text/html,<b>hi</b>"}', '{"img":"data:image/png;base64,AAAA"}', 'null', '"x"', '{oops'],
      };
      const bad = [];
      for (let i = 0; i < 5; i++) {
        await b.open('');
        await b.clearDrawings();
        await b.ev(`localStorage.clear(); ${Object.entries(JUNK).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(v[i % v.length])});`).join(' ')}`);
        await b.open(`?junk=${i}#magic-easel`);
        if (await atHome(b) < 0) { bad.push(`${i}: no easel`); continue; }
        for (const page of ['cat', 'dabcde']) {
          await b.ev(`location.hash = 'magic-easel/${page}'`);
          if (await state(b, ['color', 'trace', 'done']) < 0) { bad.push(`${i}: no ${page}`); continue; }
          const [x, y] = await at(b, 40, 40);
          await b.click(x, y);
        }
        const errs = b.takeErrors();
        if (errs.length) bad.push(`${i}: ${errs[0]}`);
      }
      b.check('with junk in every key it still plays', !bad.length, bad.join('; '));
      for (const mode of ['full', 'blocked']) {
        await b.clearDrawings();
        await b.ev(`localStorage.clear()`).catch(() => {});
        await b.open(`?storage=${mode}#magic-easel/dstore1`);
        await state(b, 'color');
        const [x0, y0] = await at(b, 30, 40), [x1, y1] = await at(b, 70, 40);
        await b.drag(x0, y0, x1, y1, 8);
        await b.ev(`location.hash = 'magic-easel'`);
        await atHome(b);
        const card = await b.until(`document.querySelector('${S} .me-drawing[data-page="dstore1"]')?.dataset.colored === '1'`, 5000) >= 0;
        await b.ev(`location.hash = 'magic-easel/dstore1'`);
        await state(b, 'color');
        const back = !paper(await px(b, 50, 40));
        const errs = b.takeErrors();
        b.check(`with storage ${mode}, her drawing stays while the app is open, on the page and in the gallery`, card && back && !errs.length, errs[0] || `${card} ${back}`);
      }
    },
  },
};
