// Coloring Book, and the coloring kit it's made of: the pencil case's tools on a page, the help at each level, the
// paint pot, undo and the eraser; the book of pages, finishing a page, and her coloring kept through leaving, a reload,
// a turn of the iPad, junk in storage and a full one.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const PICS = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
const PAGES = [1, 2, 3].flatMap((lv) => PICS.filter((p) => p.level === lv)).map((p) => p.id);
const S = '#game-coloring-book';
const STAGE = `document.querySelector('${S} .play-stage')`;
const KEY = (k) => `paintpots:v2:game:coloring-book:${k}`;
const RED = [232, 56, 61], BLUE = [47, 111, 214];
const data = (b) => b.ev(`({ ...${STAGE}.dataset })`);
const coloring = (b, ms = 20000) => b.until(`!document.getElementById('game-coloring-book').hidden && ['color', 'done'].includes(${STAGE}.dataset.state)`, ms);
const inBook = (b, ms = 10000) => b.until(`!document.getElementById('game-coloring-book').hidden && ${STAGE}.dataset.view === 'pages' && document.querySelectorAll('${S} .cb-page').length > 0`, ms);
// Her coloring at a point of the sheet (in sheet units, 0 to 100): the average color of the pixels within r px.
const px = (b, x, y, r = 3) => b.ev(`(() => { const c = document.querySelector('${S} .cpad-cv'); if (!c || !c.width) return null;
  const X = Math.round(${x} * c.width / 100), Y = Math.round(${y} * c.height / 100), d = c.getContext('2d').getImageData(X - ${r}, Y - ${r}, ${2 * r + 1}, ${2 * r + 1}).data, s = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } const n = d.length / 4; return s.map((v) => Math.round(v / n)); })()`);
const paper = (c) => !!c && c.every((v) => v >= 248);
const near = (c, want, tol = 40) => !!c && c.every((v, i) => Math.abs(v - want[i]) <= tol);
// toward a color: more of it than of the paper, by its strongest difference from white
const tinted = (c, want) => !!c && !paper(c) && want.map((v, i) => (255 - v) * (255 - c[i])).reduce((a, q) => a + q, 0) > 0;
// A point of the sheet on the screen.
const at = (b, x, y) => b.ev(`(() => { const r = document.querySelector('${S} .cpad').getBoundingClientRect(); return [r.left + ${x} * r.width / 100, r.top + ${y} * r.height / 100]; })()`);
const tapEl = async (b, sel, touch) => { const p = await b.at(sel); if (!p) return false; if (touch) await b.tap(p.x, p.y); else await b.click(p.x, p.y); return true; };
const tool = (b, id, touch) => tapEl(b, `${S} .pc-tool[data-tool="${id}"]`, touch);
const color = (b, hex, touch) => tapEl(b, `${S} .pc-swatch[data-color="${hex}"]`, touch);
const level = async (b, n, touch) => { await tapEl(b, `${S} .cb-sizes .size[data-n="${n}"]`, touch); return b.until(`${STAGE}.dataset.level === '${n}'`, 3000); };
// A stroke through points of the sheet: a mouse, or a finger on an iPad.
async function stroke(b, pts, touch) {
  const scr = [];
  for (const [x, y] of pts) scr.push(await at(b, x, y));
  if (touch) { await b.swipe(scr, 6); await b.frames(2); return; }
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: scr[0][0], y: scr[0][1], button: 'left', buttons: 1, clickCount: 1 });
  for (let k = 1; k < scr.length; k++) {
    const [x0, y0] = scr[k - 1], [x1, y1] = scr[k], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10));
    for (let s = 1; s <= n; s++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + ((x1 - x0) * s) / n, y: y0 + ((y1 - y0) * s) / n, button: 'left', buttons: 1 });
  }
  const [xe, ye] = scr[scr.length - 1];
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: xe, y: ye, button: 'left', buttons: 0, clickCount: 1 });
  await b.frames(2);
}
async function tapSheet(b, x, y, touch) {
  const [sx, sy] = await at(b, x, y);
  if (touch) await b.tap(sx, sy); else await b.click(sx, sy);
  await b.ev(`new Promise((r) => setTimeout(r, 700))`);   // the paint spreads
}
// The page's areas: [x, y] well inside, share of the sheet in %, sides of the sheet touched, paint, box.
const areas = async (b) => (await b.ev(`JSON.parse(${STAGE}.dataset.areas || '[]')`)).map((q, i) => ({ i, x: q[0], y: q[1], share: q[2], edge: q[3], paint: q[4], box: q.slice(5) }));
const main = (list) => list.filter((a) => a.edge < 2).sort((p, q) => q.share - p.share)[0];
async function fresh(b, hash, store = {}, touch = false) {
  if (touch) await b.ipad();
  await b.open('');
  await b.clearDrawings();
  await b.ev(`localStorage.clear(); ${Object.entries({ taught: true, ...store }).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?${Math.random().toString(36).slice(2)}#${hash}`);
}
// Every button and the sheet inside the stage, nothing overlapping the sheet, and every button at least 56 px (or 40 on
// a small screen).
const fits = (min = 56) => `(() => { const s = ${STAGE}.getBoundingClientRect(), sh = document.querySelector('${S} .cb-sheet').getBoundingClientRect();
  const els = [...document.querySelectorAll('${S} .pc-tool, ${S} .pc-swatch, ${S} .cb-undo, ${S} .cb-fin')].filter((e) => e.getClientRects().length);
  const inS = (r) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1;
  const bad = els.filter((e) => { const r = e.getBoundingClientRect(); return !inS(r) || r.width < ${min} - 0.5 || (r.left < sh.right && r.right > sh.left && r.top < sh.bottom && r.bottom > sh.top); });
  return inS(sh) && !bad.length && document.documentElement.scrollWidth <= innerWidth ? true : bad.map((e) => e.className).join(' ') || 'sheet'; })()`;

export default {
  'coloring-kit': {
    about: 'The coloring kit on a page: every tool leaves paint; at 4 and 5 a stroke stays inside the shape it began in, at 6+ it goes over the line; a tap fills at 4 only; the paint pot fills a shape, undo takes it back, and the eraser gives back the paper',
    quick: true,
    async run(b) {
      await fresh(b, 'coloring-book/heart', { level: 6 });
      b.check('the page opens on the picture in its address, blank, ready to color', await coloring(b) >= 0 && (await data(b)).pic === 'heart' && paper(await px(b, 50, 50, 6)));
      const list = await areas(b), heart = main(list);
      b.check('the heart is cut into areas: the patches of one paint', list.length >= 4 && !!heart && heart.share > 15, JSON.stringify(list.map((a) => [a.share, a.edge])));
      // each tool, a line of its own across the white above and below the heart
      const rows = { crayon: [6, '#E8383D', RED], pencil: [10, '#2F6FD6', BLUE], marker: [14, '#1FA35B', [31, 163, 91]], brush: [88, '#8E5CE6', [142, 92, 230]], glitter: [92, '#FF7FB6', [255, 127, 182]], rainbow: [96.5, '#FFD21F', null] };
      const bad = [];
      for (const [id, [y, hex, want]] of Object.entries(rows)) {
        await tool(b, id);
        await color(b, hex);
        await stroke(b, [[33, y], [50, y], [67, y]]);
        const c = await px(b, 50, y, 2);
        if (!(want ? tinted(c, want) : !paper(c))) bad.push(`${id} left ${c}`);
      }
      b.check('every tool leaves paint where it goes', !bad.length, bad.join('; '));
      b.check('each stroke can be taken back', +(await data(b)).strokes === 6);
      // at 6+ a stroke from inside the heart goes over its line
      const [x1, y1] = [heart.box[2] + 5, heart.y];
      await tool(b, 'crayon');
      await color(b, '#E8383D');
      await stroke(b, [[heart.x, heart.y], [x1, y1]]);
      b.check('at 6+ a stroke goes over the line, as on paper', tinted(await px(b, heart.x + 3, heart.y), RED) && tinted(await px(b, x1 - 1, y1), RED));
      // at 5 and 4 it stays in the heart
      for (const [n, y] of [[5, heart.y - 6], [4, heart.y + 6]]) {
        await level(b, n);
        await color(b, '#2F6FD6');
        b.check(`at ${n}, beside the heart is still white before`, paper(await px(b, x1 - 1, y)));
        await stroke(b, [[heart.x, y], [x1, y]]);
        b.check(`at ${n} a stroke that began inside the heart stays inside its line`, tinted(await px(b, heart.x + 3, y), BLUE) && paper(await px(b, x1 - 1, y)), `${await px(b, x1 - 1, y)}`);
      }
      // a stroke begun right on the outline belongs to the side it goes into, either way
      const edge = await b.ev(`(() => { const c = document.querySelector('${S} .cpad-lines'), y = Math.round(${heart.y + 10} * c.height / 100), d = c.getContext('2d').getImageData(0, y, c.width, 1).data;
        for (let x = 0; x < c.width; x++) if (d[x * 4 + 3] > 200) return (x + 1.5) * 100 / c.width; return null; })()`);
      await color(b, '#1FA35B');
      await stroke(b, [[edge, heart.y + 10], [edge + 5, heart.y + 10]]);
      await stroke(b, [[edge, heart.y + 14], [edge - 5, heart.y + 14]]);
      b.check('a stroke begun on the line colors the side it goes into', !!edge && tinted(await px(b, edge + 4, heart.y + 10, 1), [31, 163, 91]) && tinted(await px(b, edge - 4, heart.y + 14, 1), [31, 163, 91]) &&
        !tinted(await px(b, edge - 3, heart.y + 10, 1), [31, 163, 91]), `outline at ${edge}`);
      // a tap at 4 fills the shape under it; the small top-right star
      const star = list.filter((a) => a.edge === 0 && a.share < 3 && a.share > 0.3 && a.x > 60 && a.y < 40)[0];
      if (star) {
        await tapSheet(b, star.x, star.y);
        b.check('at 4 a tap fills the shape under it, and nothing else', tinted(await px(b, star.x, star.y), BLUE) && paper(await px(b, star.box[0] - 2, star.y)));
        await level(b, 5);
        const s2 = list.filter((a) => a.edge === 0 && a.share < 3 && a.share > 0.3 && a.y > 60)[0];
        if (s2) { await tapSheet(b, s2.x, s2.y); b.check('at 5 a tap with a crayon only makes a dot', paper(await px(b, s2.x + (s2.box[2] - s2.box[0]) * 0.3, s2.y))); }
      } else b.check('a small star to fill', false, JSON.stringify(list));
      // the paint pot: a tap fills the whole heart, flat, and undo takes it back
      const spot = [heart.x - 8, heart.y + 10];
      await tool(b, 'fill');
      await color(b, '#E8383D');
      await tapSheet(b, heart.x, heart.y);
      b.check('the paint pot fills the whole shape with its color', near(await px(b, ...spot), RED, 12) && near(await px(b, heart.x, heart.y + (heart.box[3] - heart.y) * 0.6), RED, 12));
      const n0 = +(await data(b)).strokes;
      await tapEl(b, `${S} .cb-undo`);
      await b.frames(2);
      b.check('undo takes the last thing back', paper(await px(b, ...spot)) && +(await data(b)).strokes === n0 - 1, `${await px(b, ...spot)}`);
      // the eraser gives the paper back, inside the shape it began in
      await tapSheet(b, heart.x, heart.y);
      await tool(b, 'eraser');
      await stroke(b, [[heart.x - 10, heart.y + 10], [heart.x + 10, heart.y + 10]]);
      b.check('the eraser rubs the color out, back to the paper', paper(await px(b, heart.x, heart.y + 10)) && near(await px(b, heart.x, heart.y - 10), RED, 12));
      // a tap at 4 with the rainbow fills the shape with all its colors, corner to corner (the fill style keeps its size)
      await level(b, 4);
      await tool(b, 'rainbow');
      await tapSheet(b, heart.x, heart.y);
      const [bx0, by0, bx1, by1] = heart.box, lobe = await px(b, bx0 + (bx1 - bx0) * 0.25, by0 + (by1 - by0) * 0.35), tip = await px(b, heart.x, by0 + (by1 - by0) * 0.8);
      b.check('a rainbow tap at 4 fills the shape with the rainbow across it', !paper(lobe) && !paper(tip) && lobe.some((v, i) => Math.abs(v - tip[i]) > 60), `${lobe} and ${tip}`);
      await b.ev(`location.hash = ''`);
    },
  },
  'coloring-book': {
    about: 'The book of pages, easiest level first; a page opens from it and leads back to it; a blank page has no finished button, a colored one does, and finishing celebrates with a sticker, once; the page and its star come back after a reload; coloring more after finishing, undo, and starting again, asked twice',
    quick: true,
    async run(b) {
      await fresh(b, 'coloring-book');
      const book = await inBook(b) >= 0 && await b.until(`document.querySelectorAll('${S} .cb-page:not(.is-loading)').length >= 8`, 20000) >= 0;
      const first = await b.ev(`[...document.querySelectorAll('${S} .cb-page')].map((e) => e.dataset.pic)`);
      b.check(`the book has a page for each of the ${PAGES.length} easy and middling pictures, simplest first`, book && first.length === PAGES.length && first[0] === PAGES[0], `${first.length} pages, first ${first[0]}`);
      b.check('the easiest level is chosen to start with, and the way back goes to the games',
        await b.ev(`document.querySelector('${S} .cb-sizes .size[aria-checked="true"]')?.dataset.n`) === '4' && await b.ev(`document.querySelector('${S} .bar a').getAttribute('href')`) === '#');
      await tapEl(b, `${S} .cb-page[data-pic="heart"]`);
      b.check('a page tapped opens it to color, with the way back to the book', await coloring(b) >= 0 && await b.ev(`location.hash`) === '#coloring-book/heart' &&
        await b.ev(`document.querySelector('${S} .bar a').getAttribute('href')`) === '#coloring-book');
      b.check('a blank page has no finished button, and nothing to undo', await b.ev(`document.querySelector('${S} .cb-fin').hidden && document.querySelector('${S} .cb-undo').disabled`));
      const heart = main(await areas(b));
      await tapSheet(b, heart.x, heart.y);
      await b.ev(`new Promise((r) => setTimeout(r, 300))`);
      const d1 = await data(b);
      b.check('colored a fair share (a tap fills the heart at 4), the finished button comes', d1.finishable === '1' && !(await b.ev(`document.querySelector('${S} .cb-fin').hidden`)), JSON.stringify({ ...d1, areas: '' }));
      const sticks = () => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'coloring-book').length`);
      await tapEl(b, `${S} .cb-fin`);
      b.check('finished: the well-done panel, and a sticker for her book', await b.until(`!document.querySelector('${S} .done').hidden && ${STAGE}.dataset.state === 'done'`, 3000) >= 0 &&
        await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);   // the sticker pops up and goes into the book
      await tapEl(b, `${S} .done .btn.primary`);
      const star = await inBook(b) >= 0 && await b.until(`(() => { const c = document.querySelector('${S} .cb-page[data-pic="heart"]'); return c.dataset.fin === '1' && c.dataset.colored === '1' && !c.querySelector('.cb-star').hidden && !c.classList.contains('is-loading'); })()`, 8000) >= 0;
      const thumb = await b.ev(`(() => { const c = document.querySelector('${S} .cb-page[data-pic="heart"] canvas'), d = c.getContext('2d').getImageData(Math.round(c.width * ${heart.x - 6} / 100), Math.round(c.height * ${heart.y + 8} / 100), 1, 1).data; return [d[0], d[1], d[2]]; })()`);
      b.check('"More pages" goes back to the book, where the page shows her coloring and a star', star && tinted(thumb, RED), `${thumb}`);
      // a reload: the page, its coloring, the star and the level she picked all come back
      await level(b, 5);
      await b.reload();
      await inBook(b);
      await b.ev(`location.hash = 'coloring-book/heart'`);
      await coloring(b);
      b.check('after a reload her coloring comes back, the panel as it was, and the level she picked', tinted(await px(b, heart.x - 6, heart.y + 8), RED) && await b.ev(`!document.querySelector('${S} .done').hidden`) &&
        (await data(b)).level === '5' && await sticks() === 1);
      // more coloring after finishing: the panel makes way, and finishing again earns nothing more
      await tool(b, 'marker');
      await color(b, '#2F6FD6');
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().top`);
      await stroke(b, [[heart.x - 10, heart.y], [heart.x + 10, heart.y]]);
      b.check('coloring more puts the panel away and brings the finished button back', await b.until(`document.querySelector('${S} .done').hidden && !document.querySelector('${S} .cb-fin').hidden`, 2000) >= 0);
      await tapEl(b, `${S} .cb-fin`);
      await b.until(`!document.querySelector('${S} .done').hidden`, 3000);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      b.check('finishing the same page again celebrates, with no second sticker', await sticks() === 1);
      await tapEl(b, `${S} .done .btn:not(.primary)`);
      // undo, at 6+ where a stroke goes anywhere
      await level(b, 6);
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().top`);
      const before = await px(b, heart.x, heart.y + 3, 1);
      await stroke(b, [[heart.x - 4, heart.y + 3], [heart.x + 4, heart.y + 3]]);
      const drawn = await px(b, heart.x, heart.y + 3, 1);
      await tapEl(b, `${S} .cb-undo`);
      await b.frames(2);
      b.check('undo takes back the last stroke', !near(drawn, before, 6) && near(await px(b, heart.x, heart.y + 3, 1), before, 3), `${before} → ${drawn} → ${await px(b, heart.x, heart.y + 3, 1)}`);
      // starting again: the first tap only asks
      await tapEl(b, `${S} .cb-clear`);
      b.check('start again asks first: one tap only arms it', await b.ev(`document.querySelector('${S} .cb-clear').classList.contains('armed')`) && tinted(await px(b, heart.x - 6, heart.y + 8), RED));
      await tapEl(b, `${S} .cb-clear`);
      await b.frames(2);
      b.check('the second tap clears the page, its star and the finished button', paper(await px(b, heart.x - 6, heart.y + 8)) && await b.ev(`document.querySelector('${S} .cb-fin').hidden && document.querySelector('${S} .done').hidden`) &&
        await b.until(`!localStorage.getItem('${KEY('page:heart')}')`, 2000) >= 0 && !(await b.ev(`localStorage.getItem('${KEY('pages')}') || ''`)).includes('heart'));
      await b.ev(`location.hash = ''`);
    },
  },
  'coloring-book-ipad': {
    about: 'Coloring Book on an iPad: it fits upright, sideways and on a small iPad, with 56 px buttons; each level picked by finger; turning the iPad mid-stroke, leaving mid-stroke, the iPad put away mid-stroke and a lost touch all keep the coloring, and it goes on',
    quick: true,
    async run(b) {
      await fresh(b, 'coloring-book/heart', {}, true);
      await coloring(b);
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      b.check('upright, the page and the pencil case fit, beside nothing, with buttons of 56 px', (await b.ev(fits())) === true, String(await b.ev(fits())));
      for (const n of [5, 6, 4]) b.check(`level ${n} picked with a finger`, await level(b, n, true) >= 0);
      await level(b, 5, true);
      const heart = main(await areas(b));
      await tool(b, 'crayon', true);
      await color(b, '#2F6FD6', true);
      // turning mid-stroke: the stroke goes on, and everything fits the other way
      const p0 = await at(b, heart.x - 12, heart.y - 4), p1 = await at(b, heart.x - 2, heart.y - 4);
      await b.fingers('touchStart', [p0]);
      for (let s = 1; s <= 5; s++) await b.fingers('touchMove', [[p0[0] + ((p1[0] - p0[0]) * s) / 5, p0[1]]]);
      await b.rotate();
      await b.frames(3);
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      const q0 = await at(b, heart.x + 2, heart.y - 4), q1 = await at(b, heart.x + 12, heart.y - 4);
      for (let s = 0; s <= 5; s++) await b.fingers('touchMove', [[q0[0] + ((q1[0] - q0[0]) * s) / 5, q0[1]]]);
      await b.frames(1);
      await b.fingers('touchEnd');
      await b.frames(2);
      // (turning cancels the touch, as on an iPad, or the stroke carries on: either way what she drew is kept)
      await b.swipe([await at(b, heart.x + 4, heart.y - 4), await at(b, heart.x + 12, heart.y - 4)], 5);
      await b.frames(2);
      const left = await px(b, heart.x - 8, heart.y - 4), right = await px(b, heart.x + 8, heart.y - 4);
      b.check('turned mid-stroke: what she drew is kept, and she colors on the other way round', tinted(left, BLUE) && tinted(right, BLUE), `${left} / ${right}`);
      b.check('sideways, the page and the pencil case fit, with buttons of 56 px', (await b.ev(fits())) === true, String(await b.ev(fits())));
      // leaving mid-stroke: it's kept, and there when she comes back
      const a0 = await at(b, heart.x - 10, heart.y + 6), a1 = await at(b, heart.x + 10, heart.y + 6);
      await b.fingers('touchStart', [a0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[a0[0] + ((a1[0] - a0[0]) * s) / 6, a0[1]]]);
      await b.ev(`location.hash = 'coloring-book'`);
      await b.fingers('touchEnd');
      await inBook(b);
      await b.ev(`location.hash = 'coloring-book/heart'`);
      await coloring(b);
      b.check('left mid-stroke: the stroke is kept, and the page comes back with it', tinted(await px(b, heart.x, heart.y + 6), BLUE));
      // put away mid-stroke (the page hidden): the coloring is kept in storage at once
      const c0 = await at(b, heart.x - 10, heart.y + 12);
      await b.fingers('touchStart', [c0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[c0[0] + s * 12, c0[1]]]);
      await b.ev(`localStorage.removeItem('${KEY('page:heart')}'); window.__kept = (dispatchEvent(new PageTransitionEvent('pagehide')), (localStorage.getItem('${KEY('page:heart')}') || '').includes('data:image/'))`);
      b.check('the iPad put away mid-stroke: the coloring is kept in storage at once', await b.ev('window.__kept === true'));
      await b.ev(`dispatchEvent(new PageTransitionEvent('pageshow'))`);
      await b.fingers('touchEnd');
      // a touch whose lift was lost doesn't stop the next one
      const l0 = await at(b, heart.x - 6, heart.y - 12);
      await b.ev(`__pe('pointerdown', 4242, ${l0[0]}, ${l0[1]}, true, document.querySelector('${S} .cpad'))`);
      await color(b, '#E8383D', true);
      await b.swipe([await at(b, heart.x - 10, heart.y - 14), await at(b, heart.x + 10, heart.y - 14)], 6);
      await b.frames(2);
      b.check('after a lost touch, a finger still colors', tinted(await px(b, heart.x, heart.y - 14), RED));
      // a small iPad, both ways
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
  'coloring-book-storage': {
    about: 'Coloring Book with junk in every key still plays and starts each page blank; with storage full or blocked, her coloring stays while the app is open; a busy drawing is kept within its size',
    quick: true,
    async run(b) {
      const JUNK = {
        level: ['"x"', '{oops', '9', 'null'], tool: ['"laser"', '[]', '7'], color: ['"#123"', '42', '{}'],
        pages: ['[1,2]', '{"heart":{"fin":"yes"},"nope":{"fin":true}}', '{oops', '"x"', 'null'],
        'page:heart': ['{"img":"data:text/html,<b>hi</b>"}', '{"img":"data:image/png;base64,AAAA"}', 'null', '"x"', '{"img":42}', '{oops'],
      };
      const bad = [];
      for (let i = 0; i < 6; i++) {
        await b.open('');
        await b.clearDrawings();
        await b.ev(`localStorage.clear(); ${Object.entries(JUNK).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(v[i % v.length])});`).join(' ')}`);
        await b.open(`?junk=${i}#coloring-book`);
        if (await inBook(b) < 0) { bad.push(`${i}: no book`); continue; }
        await b.ev(`location.hash = 'coloring-book/heart'`);
        if (await coloring(b) < 0) { bad.push(`${i}: no page`); continue; }
        if (!paper(await px(b, 50, 50, 4))) bad.push(`${i}: not blank`);
        await tapSheet(b, 50, 50);
        const errs = b.takeErrors();
        if (errs.length) bad.push(`${i}: ${errs[0]}`);
      }
      b.check('with junk in every key it still plays, each page starting blank', !bad.length, bad.join('; '));
      for (const mode of ['full', 'blocked']) {
        await b.clearDrawings();
        await b.ev(`localStorage.clear()`).catch(() => {});
        await b.open(`?storage=${mode}#coloring-book/heart`);
        await coloring(b);
        const heart = main(await areas(b));
        await tapSheet(b, heart.x, heart.y);
        await b.ev(`location.hash = 'coloring-book'`);
        await inBook(b);
        const card = await b.until(`document.querySelector('${S} .cb-page[data-pic="heart"]').dataset.colored === '1'`, 5000) >= 0;
        await b.ev(`location.hash = 'coloring-book/heart'`);
        await coloring(b);
        const back = tinted(await px(b, heart.x, heart.y + 5), RED);
        const errs = b.takeErrors();
        b.check(`with storage ${mode}, her coloring stays while the app is open, on the page and in the book`, card && back && !errs.length, errs[0] || `${card} ${back}`);
      }
      // a busy drawing (glitter all over) is kept, and kept small
      await b.clearDrawings();
      await b.ev(`localStorage.clear()`).catch(() => {});
      await b.open(`?busy#coloring-book/heart`);
      await coloring(b);
      await tool(b, 'glitter');
      for (const a of (await areas(b)).filter((q) => q.share > 0.3)) await tapSheet(b, a.x, a.y);
      await b.ev(`location.hash = 'coloring-book'`);
      await inBook(b);
      const size = await b.ev(`new Promise((res) => { const r = indexedDB.open('paintpots-drawings'); r.onsuccess = () => { const q = r.result.transaction('drawings').objectStore('drawings').get('${KEY('page:heart')}');
        q.onsuccess = () => { r.result.close(); res(q.result ? q.result.img.length : 0); }; }; })`);
      b.check('a page full of glitter is kept, under 160,000 characters', size > 1000 && size < 160000, `${size} characters`);
    },
  },
};
