// Magic Crayon: the magic crayon colors each place in the picture's own color (4); the tints and the crayon box of the
// picture's colors, where a crayon that doesn't match doesn't take and a stroke stays in its shape (5); the little
// picture to copy, where a stroke goes over the line but counts only inside (6+). A shape colored enough fills in, the
// last one finishes the page with a sticker once, and her pages come back after leaving, a reload, a turn of the iPad
// and junk in storage.
const S = '#game-magic-crayon';
const STAGE = `document.querySelector('${S} .play-stage')`;
const KEY = (k) => `paintpots:v2:game:magic-crayon:${k}`;
const RED = '#EF3E5C', YELLOW = '#FFD447', PINK = '#FF9AAE';
const data = (b) => b.ev(`({ ...${STAGE}.dataset, areas: '' })`);
const coloring = (b, ms = 20000) => b.until(`!document.getElementById('game-magic-crayon').hidden && ['color', 'done'].includes(${STAGE}.dataset.state)`, ms);
const inBook = (b, ms = 10000) => b.until(`!document.getElementById('game-magic-crayon').hidden && ${STAGE}.dataset.view === 'pages' && document.querySelectorAll('${S} .mc-page').length > 0`, ms);
// Her coloring at a point of the sheet (in sheet units, 0 to 100): the average color of the pixels within r px.
const px = (b, x, y, r = 3) => b.ev(`(() => { const c = document.querySelector('${S} .cpad-cv'); if (!c || !c.width) return null;
  const X = Math.round(${x} * c.width / 100), Y = Math.round(${y} * c.height / 100), d = c.getContext('2d').getImageData(X - ${r}, Y - ${r}, ${2 * r + 1}, ${2 * r + 1}).data, s = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } const n = d.length / 4; return s.map((v) => Math.round(v / n)); })()`);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const paper = (c) => !!c && c.every((v) => v >= 248);
const near = (c, want, tol = 40) => !!c && c.every((v, i) => Math.abs(v - rgb(want)[i]) <= tol);
// toward a color from the white paper, and not toward another
const toward = (c, want) => { if (!c || paper(c)) return false; const w = rgb(want), d = c.map((v) => 255 - v), e = w.map((v) => 255 - v), n = Math.hypot(...d) * Math.hypot(...e); return n > 0 && (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / n > 0.93; };
const at = (b, x, y) => b.ev(`(() => { const r = document.querySelector('${S} .cpad').getBoundingClientRect(); return [r.left + ${x} * r.width / 100, r.top + ${y} * r.height / 100]; })()`);
const tapEl = async (b, sel, touch) => { const p = await b.at(sel); if (!p) return false; if (touch) await b.tap(p.x, p.y); else await b.click(p.x, p.y); return true; };
const crayon = (b, hex, touch) => tapEl(b, `${S} .mc-crayon[data-color="${hex}"]`, touch);
const level = async (b, n, touch) => { await tapEl(b, `${S} .mc-sizes .size[data-n="${n}"]`, touch); return b.until(`${STAGE}.dataset.level === '${n}'`, 3000); };
// A stroke through points of the sheet: a mouse, or a finger on an iPad.
async function stroke(b, pts, touch) {
  const scr = [];
  for (const [x, y] of pts) scr.push(await at(b, x, y));
  if (touch) { await b.swipe(scr, 5); await b.frames(2); return; }
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: scr[0][0], y: scr[0][1], button: 'left', buttons: 1, clickCount: 1 });
  for (let k = 1; k < scr.length; k++) {
    const [x0, y0] = scr[k - 1], [x1, y1] = scr[k], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 20));
    for (let s = 1; s <= n; s++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + ((x1 - x0) * s) / n, y: y0 + ((y1 - y0) * s) / n, button: 'left', buttons: 1 });
  }
  const [xe, ye] = scr[scr.length - 1];
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: xe, y: ye, button: 'left', buttons: 0, clickCount: 1 });
  await b.frames(2);
}
// To and fro across an area, row by row within its box, from a point well inside it.
async function scribble(b, a, touch, rows = Math.max(4, Math.round(Math.sqrt(a.share) * 3))) {
  const [x0, y0, x1, y1] = a.box, pts = [[a.x, a.y]];
  for (let i = 0; i <= rows; i++) pts.push([i % 2 ? x1 - 0.5 : x0 + 0.5, y0 + ((y1 - y0) * (i + 0.5)) / (rows + 1)]);
  await stroke(b, pts, touch);
}
// The page's areas: [x, y] well inside, share of the sheet in %, sides touched, paint, box, and what it needs.
const areas = async (b) => (await b.ev(`JSON.parse(${STAGE}.dataset.areas || '[]')`)).map((q, i) => ({ i, x: q[0], y: q[1], share: q[2], edge: q[3], paint: q[4], box: q.slice(5, 9), need: q[9] }));
const complete = async (b) => (await b.ev(`${STAGE}.dataset.complete || ''`)).split(',').filter(Boolean).map(Number);
const sticks = (b) => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'magic-crayon').length`);
async function fresh(b, hash, store = {}, touch = false) {
  if (touch) await b.ipad();
  await b.open('');
  await b.clearDrawings();
  await b.ev(`localStorage.clear(); ${Object.entries({ taught: true, ...store }).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?${Math.random().toString(36).slice(2)}#${hash}`);
}
// Every crayon and the sheet inside the stage, nothing overlapping the sheet, every crayon at least 44 px wide (56 where
// there's room) and the page's 56 px tall.
const fits = (min = 44) => `(() => { const s = ${STAGE}.getBoundingClientRect(), sh = document.querySelector('${S} .mc-sheet').getBoundingClientRect();
  const els = [...document.querySelectorAll('${S} .mc-crayon, ${S} .mc-model, ${S} .mc-magic')].filter((e) => e.getClientRects().length);
  const inS = (r) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1;
  const bad = els.filter((e) => { const r = e.getBoundingClientRect(); return !inS(r) || (e.classList.contains('mc-crayon') && (r.width < ${min} - 0.5 || r.height < 56)) || (r.left < sh.right && r.right > sh.left && r.top < sh.bottom && r.bottom > sh.top); });
  return inS(sh) && !bad.length && document.documentElement.scrollWidth <= innerWidth ? true : bad.map((e) => e.className).join(' ') || 'sheet'; })()`;

export default {
  'magic-crayon': {
    about: 'The book of pages, simplest first; at 4 the magic crayon colors each place in the picture\'s own color, a shape rubbed enough fills in, and the last one fills the background and finishes the page with a sticker, once; the star in the book, the finished page after a reload, and coloring it again',
    quick: true,
    async run(b) {
      await fresh(b, 'magic-crayon');
      const book = await inBook(b) >= 0 && await b.until(`document.querySelectorAll('${S} .mc-page:not(.is-loading)').length >= 8`, 20000) >= 0;
      b.check('the book opens with the easiest level chosen, simplest pages first', book && await b.ev(`document.querySelector('${S} .mc-page').dataset.pic`) === 'heart' &&
        await b.ev(`document.querySelector('${S} .mc-sizes .size[aria-checked="true"]')?.dataset.n`) === '4');
      await tapEl(b, `${S} .mc-page[data-pic="heart"]`);
      b.check('a page tapped opens it, blank, with the magic crayon and no crayon box', await coloring(b) >= 0 && paper(await px(b, 50, 50, 6)) &&
        await b.ev(`!document.querySelector('${S} .mc-magic').hidden && document.querySelector('${S} .mc-box').hidden`));
      const list = await areas(b), heart = list.filter((a) => a.need === 1).sort((p, q) => q.share - p.share)[0], bg = list.find((a) => a.edge >= 2);
      b.check('the heart is cut into its shapes; its white shine and pale background need no coloring of hers', !!heart && heart.paint === RED && !!bg && bg.need === 0 && list.filter((a) => a.need === 0).length >= 2);
      // one stroke from the heart out over the background: each place in its own color
      await stroke(b, [[50, 70], [8, 70]]);
      const inside = await px(b, 46, 70, 1), outside = await px(b, 10, 70, 1);
      b.check('the magic crayon colors the heart red and the background its own pink, in one stroke', toward(inside, RED) && toward(outside, bg.paint), `${inside} / ${outside}`);
      b.check('one stroke is not enough to finish the heart', !(await complete(b)).includes(heart.i));
      await scribble(b, heart);
      await b.until(`(${STAGE}.dataset.complete || '').split(',').includes('${heart.i}')`, 2000);
      b.check('rubbed enough, the heart fills in, all of it, in its own red', (await complete(b)).includes(heart.i) && near(await px(b, heart.box[0] + 6, heart.y + 4), RED, 50), `${await px(b, heart.box[0] + 6, heart.y + 4)}`);
      // the rest, shape by shape: the last one finishes the page
      for (const a of list.filter((q) => q.need === 1 && q.i !== heart.i)) {
        if (!(await complete(b)).includes(a.i)) await scribble(b, a, false, 4);
      }
      const won = await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('${S} .done').hidden`, 5000) >= 0;
      b.check('the last shape finishes the page: the background fills in, the panel shows, and a sticker', won && await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0 &&
        toward(await px(b, 3, 3), bg.paint) && +(await data(b)).left === 0, JSON.stringify(await data(b)));
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await tapEl(b, `${S} .done .btn.primary`);
      const star = await inBook(b) >= 0 && await b.until(`(() => { const c = document.querySelector('${S} .mc-page[data-pic="heart"]'); return c.dataset.fin === '1' && c.dataset.colored === '1' && !c.querySelector('.mc-star').hidden; })()`, 8000) >= 0;
      b.check('"More pages" goes back to the book, where the heart has its coloring and a star', star);
      // a reload: the finished page comes back as it was, the panel showing, nothing more earned
      await b.reload();
      await inBook(b);
      await b.ev(`location.hash = 'magic-crayon/heart'`);
      await coloring(b);
      await b.ev(`new Promise((r) => setTimeout(r, 400))`);
      b.check('after a reload the finished heart comes back, with its panel and no second sticker', near(await px(b, heart.box[0] + 6, heart.y + 4), RED, 50) &&
        await b.ev(`!document.querySelector('${S} .done').hidden`) && (await data(b)).state === 'done' && await sticks(b) === 1);
      // coloring it again: a clean page; finishing it again earns nothing more
      await tapEl(b, `${S} .done .btn:not(.primary)`);
      await b.frames(2);
      b.check('"Color it again" gives a clean page', paper(await px(b, heart.x, heart.y, 4)) && await b.ev(`document.querySelector('${S} .done').hidden`) && +(await data(b)).left > 0);
      for (const a of list.filter((q) => q.need === 1)) if (!(await complete(b)).includes(a.i)) await scribble(b, a, false, a.i === heart.i ? undefined : 4);
      await b.until(`!document.querySelector('${S} .done').hidden`, 5000);
      await b.ev(`new Promise((r) => setTimeout(r, 800))`);
      b.check('finishing the same page again celebrates, with no second sticker', await sticks(b) === 1);
      await b.ev(`location.hash = ''`);
    },
  },
  'magic-crayon-levels': {
    about: 'At 5 each shape shows its tint, the box holds just the picture\'s colors, a crayon that doesn\'t match leaves no mark and the right one wiggles, and a stroke stays in its shape; at 6+ the little picture shows, a wrong crayon makes its shape blink there, and a stroke goes over the line but only counts inside',
    quick: true,
    async run(b) {
      await fresh(b, 'magic-crayon/heart', { level: 5 });
      await coloring(b);
      const list = await areas(b), heart = list.filter((a) => a.need === 1).sort((p, q) => q.share - p.share)[0];
      const box = await b.ev(`[...document.querySelectorAll('${S} .mc-crayon')].map((e) => e.dataset.color)`);
      b.check('at 5 the crayon box holds just the picture\'s colors', box.length >= 3 && box.includes(RED) && box.includes(YELLOW) && box.every((c) => list.some((a) => a.need && a.paint === c)), box.join());
      const tint = await b.ev(`(() => { const c = document.querySelector('${S} .mc-tint'), r = c.getBoundingClientRect(), x = Math.round(${heart.x} * c.width / 100), y = Math.round(${heart.y} * c.height / 100); const d = c.getContext('2d').getImageData(x, y, 1, 1).data; return [...d]; })()`);
      b.check('each shape shows a pale tint of its color', tint[3] > 200 && toward(tint.slice(0, 3), RED) && tint[1] > 150, `${tint}`);
      // the wrong crayon: no mark, and the right one wiggles
      await crayon(b, YELLOW);
      await stroke(b, [[44, 70], [56, 70]]);
      const d1 = await data(b);
      b.check('a crayon that doesn\'t match leaves no mark, and the right crayon is shown', paper(await px(b, 50, 70, 2)) && d1.refused === '1' && d1.nudged === RED && +d1.strokes === 0, JSON.stringify(d1));
      // the right one: it colors, and stays inside the heart
      await crayon(b, RED);
      const out = heart.box[2] + 4;
      await stroke(b, [[62, 40], [out, 40]]);
      b.check('the matching crayon colors, and its stroke stays inside the heart', toward(await px(b, 68, 40, 3), RED) && paper(await px(b, out - 1, 40, 1)), `${await px(b, out - 1, 40, 1)}`);
      // 6+: the little picture, a blink for a wrong crayon, and a stroke over the line that counts only inside
      await level(b, 6);
      b.check('at 6+ the tints go and the little picture shows', await b.ev(`!document.querySelector('${S} .mc-model').hidden && document.querySelector('${S} .mc-tint').width === 0`) &&
        await b.ev(`(() => { const c = document.querySelector('${S} .mc-copy'); return c.width > 0 && c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data[0] > 180; })()`));
      await crayon(b, PINK);
      // a wrong crayon within 700 ms of the last one is refused quietly, with no second oops
      await b.ev(`new Promise((r) => setTimeout(r, 800))`);
      await stroke(b, [[45, 75], [55, 75]]);
      const d2 = await data(b);
      b.check('at 6+ a wrong crayon leaves no mark, and its shape blinks on the little picture', paper(await px(b, 50, 75, 2)) && d2.blinked === String(heart.i), JSON.stringify(d2));
      await crayon(b, RED);
      await stroke(b, [[62, 33], [heart.box[2] + 8, 33]]);
      b.check('at 6+ the matching crayon goes over the line, as on paper', toward(await px(b, heart.box[2] + 6, 33, 3), RED), `${await px(b, heart.box[2] + 6, 33, 1)}`);
      // red all over a yellow star: it doesn't count as coloring the star
      const star = list.filter((a) => a.need === 1 && a.paint === YELLOW).sort((p, q) => q.share - p.share)[0];
      for (let k = 0; k < 3; k++) await stroke(b, [[50, 70], ...[0, 1, 2, 3, 4, 5].map((i) => [i % 2 ? star.box[2] : star.box[0], star.box[1] + ((star.box[3] - star.box[1]) * (i + 0.5)) / 6])]);
      b.check('red over a yellow star doesn\'t count as coloring it', toward(await px(b, star.x, star.y, 3), RED) && !(await complete(b)).includes(star.i), (await complete(b)).join());
      await b.ev(`location.hash = ''`);
    },
  },
  'magic-crayon-ipad': {
    about: 'Magic Crayon on an iPad: each level picked by finger fits upright, sideways and on a small iPad; turning the iPad mid-stroke, leaving mid-stroke and the iPad put away keep her coloring, and a reload brings back the shapes she finished',
    quick: true,
    async run(b) {
      await fresh(b, 'magic-crayon/cat', {}, true);
      await coloring(b);
      const bad = [];
      for (const n of [5, 6, 4]) {
        await level(b, n, true);
        for (let turn = 0; turn < 2; turn++) {
          const f = await b.settle(fits());
          if (f !== true) bad.push(`level ${n} ${turn ? 'sideways' : 'upright'}: ${f}`);
          await b.rotate();
        }
      }
      b.check('every level fits upright and sideways, with crayons a finger can take', !bad.length, bad.join('; '));
      await level(b, 5, true);
      const list = await areas(b), head = list.filter((a) => a.need === 1).sort((p, q) => q.share - p.share)[0];
      await crayon(b, head.paint, true);
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      // turning mid-stroke: the stroke goes on, or ends, and what she drew is kept (the cat's forehead, about y 35)
      const p0 = await at(b, 36, 35), p1 = await at(b, 48, 35);
      await b.fingers('touchStart', [p0]);
      for (let s = 1; s <= 5; s++) await b.fingers('touchMove', [[p0[0] + ((p1[0] - p0[0]) * s) / 5, p0[1]]]);
      await b.rotate();
      await b.frames(3);
      await b.fingers('touchEnd');
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      await stroke(b, [[52, 37], [64, 37]], true);
      b.check('turned mid-stroke: what she drew is kept, and she colors on', toward(await px(b, 40, 35, 3), head.paint) && toward(await px(b, 58, 37, 3), head.paint), `${await px(b, 40, 35, 1)} ${await px(b, 58, 37, 1)}`);
      // leaving mid-stroke, then back
      const a0 = await at(b, 36, 31);
      await b.fingers('touchStart', [a0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[a0[0] + s * 12, a0[1]]]);
      await b.ev(`location.hash = 'magic-crayon'`);
      await b.fingers('touchEnd');
      await inBook(b);
      await b.ev(`location.hash = 'magic-crayon/cat'`);
      await coloring(b);
      b.check('left mid-stroke: the stroke is kept, and the page comes back with it', toward(await px(b, 40, 31, 3), head.paint));
      // put away mid-stroke: kept in storage at once
      const c0 = await at(b, 36, 40);
      await b.fingers('touchStart', [c0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[c0[0] + s * 10, c0[1]]]);
      await b.ev(`localStorage.removeItem('${KEY('page:cat')}'); window.__kept = (dispatchEvent(new PageTransitionEvent('pagehide')), (localStorage.getItem('${KEY('page:cat')}') || '').includes('data:image/'))`);
      b.check('the iPad put away mid-stroke: her coloring is kept in storage at once', await b.ev('window.__kept === true'));
      await b.ev(`dispatchEvent(new PageTransitionEvent('pageshow'))`);
      await b.fingers('touchEnd');
      // a shape finished survives a reload
      const ear = list.filter((a) => a.need === 1 && a.paint === '#FF8FA8').sort((p, q) => q.share - p.share)[0];
      await crayon(b, ear.paint, true);
      await scribble(b, ear, true, 5);
      const done1 = await b.until(`(${STAGE}.dataset.complete || '').split(',').includes('${ear.i}')`, 2000) >= 0;
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await b.reload();
      await coloring(b);
      await b.until(`${STAGE}.dataset.complete !== undefined`, 3000);
      b.check('a shape she finished is still finished after a reload, and the level she picked', done1 && (await complete(b)).includes(ear.i) && (await data(b)).level === '5', JSON.stringify(await data(b)));
      // a touch whose lift was lost doesn't stop the next one
      const l0 = await at(b, 40, 28);
      await b.ev(`__pe('pointerdown', 4242, ${l0[0]}, ${l0[1]}, true, document.querySelector('${S} .cpad'))`);
      await crayon(b, head.paint, true);
      await stroke(b, [[38, 27], [62, 27]], true);
      b.check('after a lost touch, a finger still colors', toward(await px(b, 50, 27, 3), head.paint));
      // a small iPad, both ways
      await b.device({ width: 744, height: 1133 });
      const up = await b.settle(fits());
      await b.rotate();
      const side = await b.settle(fits());
      b.check('on a small iPad it fits upright and sideways too', up === true && side === true, `${up} / ${side}`);
      await b.ev(`location.hash = ''`);
    },
  },
  'magic-crayon-storage': {
    about: 'Magic Crayon with junk in every key still plays and starts each page blank; with storage full or blocked, her coloring stays while the app is open',
    quick: true,
    async run(b) {
      const JUNK = {
        level: ['"x"', '{oops', '9', 'null'], taught: ['"no"', '{'],
        pages: ['[1,2]', '{"heart":{"fin":"yes"},"nope":{"fin":true}}', '{oops', '"x"', 'null'],
        'page:heart': ['{"img":"data:text/html,<b>hi</b>"}', '{"img":"data:image/png;base64,AAAA"}', 'null', '"x"', '{"img":42}', '{oops'],
      };
      const bad = [];
      for (let i = 0; i < 6; i++) {
        await b.open('');
        await b.clearDrawings();
        await b.ev(`localStorage.clear(); ${Object.entries(JUNK).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(v[i % v.length])});`).join(' ')}`);
        await b.open(`?junk=${i}#magic-crayon`);
        if (await inBook(b) < 0) { bad.push(`${i}: no book`); continue; }
        if (await b.ev(`document.querySelector('${S} .mc-page[data-pic="heart"]').dataset.fin`) === '1') bad.push(`${i}: junk finished the heart`);
        await b.ev(`location.hash = 'magic-crayon/heart'`);
        if (await coloring(b) < 0) { bad.push(`${i}: no page`); continue; }
        if (!paper(await px(b, 50, 50, 4))) bad.push(`${i}: not blank`);
        await stroke(b, [[30, 50], [70, 50]]);
        const errs = b.takeErrors();
        if (errs.length) bad.push(`${i}: ${errs[0]}`);
      }
      b.check('with junk in every key it still plays, each page starting blank', !bad.length, bad.join('; '));
      for (const mode of ['full', 'blocked']) {
        await b.clearDrawings();
        await b.ev(`localStorage.clear()`).catch(() => {});
        await b.open(`?storage=${mode}#magic-crayon/heart`);
        await coloring(b);
        await stroke(b, [[30, 50], [70, 50]]);
        await b.ev(`location.hash = 'magic-crayon'`);
        await inBook(b);
        const card = await b.until(`document.querySelector('${S} .mc-page[data-pic="heart"]').dataset.colored === '1'`, 5000) >= 0;
        await b.ev(`location.hash = 'magic-crayon/heart'`);
        await coloring(b);
        const back = toward(await px(b, 50, 50, 3), RED);
        const errs = b.takeErrors();
        b.check(`with storage ${mode}, her coloring stays while the app is open`, card && back && !errs.length, errs[0] || `${card} ${back}`);
      }
    },
  },
  'magic-crayon-next-page': {
    about: 'Another page in the same visit comes out in its own colors and finishes; with a thumb resting beside the page, a crayon that doesn\'t match still doesn\'t take',
    quick: true,
    async run(b) {
      const big = async () => (await areas(b)).filter((q) => q.need === 1).sort((p, q) => q.share - p.share)[0];
      await fresh(b, 'magic-crayon/heart', { level: 4 }, true);
      await coloring(b);
      await scribble(b, await big(), true, 2);
      await b.ev(`location.hash = 'magic-crayon'`);
      await inBook(b);
      await b.ev(`location.hash = 'magic-crayon/cat'`);
      await b.until(`${STAGE}.dataset.pic === 'cat'`, 3000);
      await coloring(b);
      let a = await big();
      await scribble(b, a, true, 16);
      const c = await px(b, a.x, a.y), full = await complete(b);
      b.check('the second page of a visit is colored in its own colors, and its shape finishes', near(c, a.paint) && full.includes(a.i), `${c} for ${a.paint}, finished ${full}`);
      // the thumb of the hand that holds the iPad, on its edge, and the wrong crayon
      await fresh(b, 'magic-crayon/heart', { level: 5 }, true);
      await coloring(b);
      a = await big();
      const wrong = await b.ev(`[...document.querySelectorAll('${S} .mc-crayon')].map((e) => e.dataset.color).find((c) => c !== '${a.paint}')`);
      await crayon(b, wrong, true);
      await b.frames(2);
      const p = await at(b, a.x - 6, a.y), q = await at(b, a.x + 6, a.y), thumb = [8, await b.ev('innerHeight') - 120, 1];
      const draw = async () => {
        await b.fingers('touchStart', [thumb]);
        await b.fingers('touchStart', [thumb, [...p, 2]]);
        for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [thumb, [p[0] + ((q[0] - p[0]) * s) / 6, p[1], 2]]);
        await b.fingers('touchEnd', [[...q, 2]]);
        await b.fingers('touchEnd', [thumb]);
        await b.frames(2);
      };
      await draw();
      const no = await px(b, a.x, a.y), refused = (await data(b)).refused;
      await crayon(b, a.paint, true);
      await b.frames(2);
      await draw();
      const yes = await px(b, a.x, a.y);
      b.check('with a thumb resting beside the page, the wrong crayon doesn\'t take and the right one does', paper(no) && refused === '1' && toward(yes, a.paint), `wrong ${no}, refused ${refused}; right ${yes}`);
    },
  },
};
