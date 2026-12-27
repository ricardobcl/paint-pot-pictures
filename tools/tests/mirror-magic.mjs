// Mirror Magic: the live mirror at 4 (strokes and fills drawn again on the other side), matching the other side at 5
// (a shape glows once its partner is colored, a wrong color doesn't take, the right one fills it, all matched
// finishes), joining the dots of the missing half at 6+ and then coloring it, the blank pages' one, two, four and six
// mirrors; the book, finishing with a sticker, and everything kept through leaving, a reload, a turn of the iPad, junk
// in storage and a full one. SHOTS=<dir> writes screenshots of the play there.
import fs from 'node:fs';
import path from 'node:path';

const S = '#game-mirror-magic';
const STAGE = `document.querySelector('${S} .play-stage')`;
const KEY = (k) => `paintpots:v2:game:mirror-magic:${k}`;
const RED = [232, 56, 61], BLUE = [47, 111, 214], PINK = [255, 127, 182];
const SHOTS = process.env.SHOTS;
const shot = async (b, name) => { if (SHOTS) await b.shot(path.join(SHOTS, `${name}.png`)); };
const data = (b) => b.ev(`({ ...${STAGE}.dataset })`);
const state = (b, want, ms = 15000) => b.until(`!document.getElementById('game-mirror-magic').hidden && ${JSON.stringify([].concat(want))}.includes(${STAGE}.dataset.state)`, ms);
const inBook = (b, ms = 10000) => b.until(`!document.getElementById('game-mirror-magic').hidden && ${STAGE}.dataset.view === 'pages' && document.querySelectorAll('${S} .mm-page').length > 0`, ms);
// The sheet's color at a point (sheet units, 0 to 100): the average within r px, of the drawing (or in a
// kaleidoscope, of what she sees).
const px = (b, x, y, r = 3, sel = '.cpad-cv') => b.ev(`(() => { const c = document.querySelector('${S} ${sel}'); if (!c || !c.width) return null;
  const X = Math.round(${x} * c.width / 100), Y = Math.round(${y} * c.height / 100), d = c.getContext('2d').getImageData(X - ${r}, Y - ${r}, ${2 * r + 1}, ${2 * r + 1}).data, s = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } const n = d.length / 4; return s.map((v) => Math.round(v / n)); })()`);
const paper = (c) => !!c && c.every((v) => v >= 246);
const near = (c, want, tol = 40) => !!c && c.every((v, i) => Math.abs(v - want[i]) <= tol);
const tinted = (c, want) => !!c && !paper(c) && want.map((v, i) => (255 - v) * (255 - c[i])).reduce((a, q) => a + q, 0) > 0;
// A point of the sheet on the screen.
const at = (b, x, y) => b.ev(`(() => { const r = document.querySelector('${S} .mm-frame').getBoundingClientRect(), p = 10, s = r.width - 2 * p; return [r.left + p + ${x} * s / 100, r.top + p + ${y} * s / 100]; })()`);
const tapEl = async (b, sel, touch) => { const p = await b.at(sel); if (!p) return false; if (touch) await b.tap(p.x, p.y); else await b.click(p.x, p.y); return true; };
const tool = (b, id, touch) => tapEl(b, `${S} .pc-tool[data-tool="${id}"]`, touch);
const color = (b, hex, touch) => tapEl(b, `${S} .pc-swatch[data-color="${hex}"]`, touch);
const level = async (b, n, touch) => { await tapEl(b, `${S} .mm-sizes .size[data-n="${n}"]`, touch); return b.until(`${STAGE}.dataset.level === '${n}' || ${STAGE}.dataset.view === 'pages'`, 3000); };
async function stroke(b, pts, touch = true) {
  const scr = [];
  for (const [x, y] of pts) scr.push(await at(b, x, y));
  if (touch) { await b.swipe(scr, 6); await b.frames(2); return; }
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: scr[0][0], y: scr[0][1], button: 'left', buttons: 1, clickCount: 1 });
  for (let k = 1; k < scr.length; k++) {
    const [x0, y0] = scr[k - 1], [x1, y1] = scr[k], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10));
    for (let s = 1; s <= n; s++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + ((x1 - x0) * s) / n, y: y0 + ((y1 - y0) * s) / n, button: 'left', buttons: 1 });
  }
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: scr[scr.length - 1][0], y: scr[scr.length - 1][1], button: 'left', buttons: 0, clickCount: 1 });
  await b.frames(2);
}
async function tapSheet(b, x, y, touch = true) {
  const [sx, sy] = await at(b, x, y);
  if (touch) await b.tap(sx, sy); else await b.click(sx, sy);
  await b.ev(`new Promise((r) => setTimeout(r, 650))`);   // the paint spreads
}
// The page's areas: [x, y] well inside, share of the sheet in %, sides of the sheet touched, box.
const areas = async (b) => (await b.ev(`JSON.parse(${STAGE}.dataset.areas || '[]')`)).map((q, i) => ({ i, x: q[0], y: q[1], share: q[2], edge: q[3], box: q.slice(4) }));
const pending = (b) => b.ev(`JSON.parse(${STAGE}.dataset.pending || '[]')`);
const sticks = (b) => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'mirror-magic').length`);
async function fresh(b, hash, store = {}, touch = true) {
  if (touch) await b.ipad();
  await b.open('');
  await b.clearDrawings();
  await b.ev(`localStorage.clear(); ${Object.entries({ taught: true, ...store }).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?${Math.random().toString(36).slice(2)}#${hash}`);
}
// Every button and the sheet inside the stage, nothing over the sheet, buttons at least min px.
const fits = (min = 56) => `(() => { const s = ${STAGE}.getBoundingClientRect(), sh = document.querySelector('${S} .mm-frame').getBoundingClientRect();
  const els = [...document.querySelectorAll('${S} .pc-tool, ${S} .pc-swatch, ${S} .mm-undo, ${S} .mm-fin')].filter((e) => e.getClientRects().length);
  const inS = (r) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1;
  const bad = els.filter((e) => { const r = e.getBoundingClientRect(); return !inS(r) || r.width < ${min} - 0.5 || (r.left < sh.right && r.right > sh.left && r.top < sh.bottom && r.bottom > sh.top); });
  return inS(sh) && !bad.length && document.documentElement.scrollWidth <= innerWidth ? true : bad.map((e) => e.className).join(' ') || 'sheet'; })()`;

export default {
  'mirror-magic-live': {
    about: 'Mirror Magic at 4: a stroke on one wing is drawn again on the other, kept inside it; a tap fills a shape and its mirror; colored enough, it finishes with a sticker, and its card in the book shows the coloring and a star',
    quick: true,
    async run(b) {
      await fresh(b, 'mirror-magic');
      await inBook(b);
      const cards = await b.ev(`[...document.querySelectorAll('${S} .mm-page')].map((e) => e.dataset.page)`);
      b.check('the book: a blank page with a mirror first, then the twenty pictures, simplest first', cards.length === 21 && cards[0] === 'mirror' && cards[1] === 'heart', cards.join(' '));
      b.check('the easiest level is chosen, and the way back goes to the games', await b.ev(`document.querySelector('${S} .mm-sizes .size[aria-checked="true"]')?.dataset.n`) === '4' && await b.ev(`document.querySelector('${S} .bar a').getAttribute('href')`) === '#');
      await tapEl(b, `${S} .mm-page[data-page="butterfly"]`, true);
      b.check('a card opens its picture, with the way back to the book', await state(b, 'color') >= 0 && (await data(b)).mode === 'live' && await b.ev(`document.querySelector('${S} .bar a').getAttribute('href')`) === '#mirror-magic');
      const list = await areas(b), wing = list.filter((a) => a.edge < 2 && a.x < 45).sort((p, q) => q.share - p.share)[0];
      b.check('the butterfly is in areas, the same either side', list.length >= 12 && !!wing, `${list.length} areas`);
      await color(b, '#2F6FD6', true);
      // a stroke across the wing, from inside it past its edge
      const y = wing.y, x0 = wing.x - 6, x1 = Math.max(2, wing.box[0] - 4);
      await stroke(b, [[x0, y], [x1, y]]);
      const here = await px(b, x0 - 1, y), there = await px(b, 100 - (x0 - 1), y), out = await px(b, x1 + 1, y), outThere = await px(b, 100 - (x1 + 1), y);
      b.check('a stroke on the left wing is drawn on the right wing too, as in a mirror', tinted(here, BLUE) && tinted(there, BLUE), `${here} / ${there}`);
      b.check('both stay inside the wing', paper(out) && paper(outThere), `${out} / ${outThere}`);
      await shot(b, 'mm-live-stroke');
      // a tap fills a shape, and its mirror image
      const low = list.filter((a) => a.edge < 2 && a.x < 45 && a.y > 60).sort((p, q) => q.share - p.share)[0];
      await color(b, '#FF7FB6', true);
      await tapSheet(b, low.x, low.y);
      b.check('a tap fills a shape on one side, and the same shape on the other', tinted(await px(b, low.x, low.y), PINK) && tinted(await px(b, 100 - low.x, low.y), PINK));
      b.check('nothing to finish yet', (await data(b)).finishable === '0');
      // enough to finish: the wings, both sides at once
      await tool(b, 'fill', true);
      await color(b, '#8E5CE6', true);
      for (const a of list.filter((q) => q.edge < 2 && q.x < 50 && q.share > 1.5)) await tapSheet(b, a.x, a.y);
      await b.until(`${STAGE}.dataset.finishable === '1'`, 3000);
      await shot(b, 'mm-live-colored');
      b.check('colored enough, the finished button comes', !(await b.ev(`document.querySelector('${S} .mm-fin').hidden`)), JSON.stringify({ ...(await data(b)), areas: '' }));
      await tapEl(b, `${S} .mm-fin`, true);
      b.check('finished: the well-done panel, and a sticker for her book', await b.until(`!document.querySelector('${S} .done').hidden && ${STAGE}.dataset.state === 'done'`, 3000) >= 0 && await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await shot(b, 'mm-live-done');
      await tapEl(b, `${S} .done .btn.primary`, true);
      const card = await inBook(b) >= 0 && await b.until(`(() => { const c = document.querySelector('${S} .mm-page[data-page="butterfly"]'); return c.dataset.fin === '1' && c.dataset.colored === '1' && !c.querySelector('.mm-star').hidden; })()`, 8000) >= 0;
      b.check('"More pages" goes back to the book, where its card shows the coloring and a star', card);
      await shot(b, 'mm-book');
      await b.reload();
      await inBook(b);
      await b.ev(`location.hash = 'mirror-magic/butterfly'`);
      await state(b, ['color', 'done']);
      b.check('after a reload the coloring and the panel are as she left them, with no second sticker', tinted(await px(b, x0 - 1, y), BLUE) && await b.ev(`!document.querySelector('${S} .done').hidden`) && await sticks(b) === 1);
      await b.ev(`location.hash = ''`);
    },
  },
  'mirror-magic-match': {
    about: 'Mirror Magic at 5: coloring the left leaves the right alone; its partner on the right glows; there a stroke or a tap in another color does nothing, and a tap in the color used copies her coloring across; undo takes it back; more coloring makes it glow again; a tap on a shape whose partner is blank does nothing; all matched finishes with a sticker, and it all comes back after a reload',
    quick: true,
    async run(b) {
      await fresh(b, 'mirror-magic/heart', { level: 5 });
      await state(b, 'color');
      const d0 = await data(b), list = await areas(b), pairs = JSON.parse(d0.pairs || '[]');
      b.check('at 5 the heart is split down the middle: each shape on the left has its partner on the right', d0.mode === 'match' && pairs.length >= 6, `${pairs.length} pairs`);
      const big = pairs.map(([a, q]) => ({ a: list[a], p: list[q] })).filter((x) => x.a.edge < 2).sort((p, q) => q.a.share - p.a.share)[0];
      await tool(b, 'crayon', true);
      await color(b, '#E8383D', true);
      await stroke(b, [[big.a.x, big.a.y - 2], [big.a.x - 5, big.a.y + 1], [big.a.x + 2, big.a.y + 3]]);
      b.check('coloring the left leaves the right white', tinted(await px(b, big.a.x, big.a.y + 1), RED) && paper(await px(b, big.p.x, big.p.y)));
      b.check('its partner on the right glows', (await pending(b)).includes(big.p.i), `${await pending(b)}`);
      await shot(b, 'mm-match-glow');
      // in another color: a stroke on the right doesn't draw, and a tap doesn't take
      await color(b, '#2F6FD6', true);
      await stroke(b, [[big.p.x - 4, big.p.y], [big.p.x + 4, big.p.y + 4]]);
      await tapSheet(b, big.p.x, big.p.y);
      b.check('on the right, a stroke or a tap in another color doesn\'t take', paper(await px(b, big.p.x, big.p.y)) && paper(await px(b, 100 - big.a.x, big.a.y + 1)) && (await pending(b)).includes(big.p.i));
      const other = pairs.map(([a, q]) => ({ a: list[a], p: list[q] })).find((x) => x.a.edge < 2 && x.p.i !== big.p.i && !(x.a.x > big.a.box[0] && x.a.x < big.a.box[2] && x.a.y > big.a.box[1] && x.a.y < big.a.box[3]));
      await tapSheet(b, other.p.x, other.p.y);
      b.check('a tap on a shape whose partner isn\'t colored does nothing', paper(await px(b, other.p.x, other.p.y)));
      await color(b, '#E8383D', true);
      await tapSheet(b, big.p.x, big.p.y);
      const copied = await px(b, 100 - big.a.x, big.a.y + 1), bare = await px(b, 100 - big.a.x, big.a.box[3] - 3);
      b.check('in the color she used, her coloring is copied across as in a mirror, and it stops glowing', tinted(copied, RED) && paper(bare) && !(await pending(b)).includes(big.p.i), `${copied} / ${bare}`);
      await tapEl(b, `${S} .mm-undo`, true);
      await b.frames(2);
      b.check('undo takes the copy back, and the shape glows again', paper(await px(b, 100 - big.a.x, big.a.y + 1)) && (await pending(b)).includes(big.p.i));
      await tapSheet(b, big.p.x, big.p.y);
      // more coloring on the left: its partner glows again, to be made the same
      await stroke(b, [[big.a.x - 2, big.a.y], [big.a.x + 1, big.a.y + 2]]);
      b.check('more coloring on the left makes its partner glow again', (await pending(b)).includes(big.p.i), `${await pending(b)}`);
      await tapSheet(b, big.p.x, big.p.y);
      b.check('and a tap copies it again', tinted(await px(b, 100 - big.a.x, big.a.y + 1), RED) && !(await pending(b)).includes(big.p.i));
      await shot(b, 'mm-match-one');
      // the rest: each shape on the left with the paint pot, then its partner
      await tool(b, 'fill', true);
      const cols = ['#FF7FB6', '#FFD21F', '#5BC4F1', '#8BD346', '#8E5CE6', '#FF8A1F'];
      let k = 0;
      for (const { a, p } of pairs.map(([a, q]) => ({ a: list[a], p: list[q] })).filter((x) => x.a.edge < 2 && x.a.i !== big.a.i)) {
        await color(b, cols[k++ % cols.length], true);
        await tapSheet(b, a.x, a.y);
        if ((await b.ev(`${STAGE}.dataset.state`)) === 'done') break;
        await tapSheet(b, p.x, p.y);
      }
      b.check('every shape matched: the well-done panel, and a sticker', await b.until(`!document.querySelector('${S} .done').hidden && ${STAGE}.dataset.state === 'done'`, 4000) >= 0 && await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      await shot(b, 'mm-match-done');
      await b.reload();
      await state(b, ['color', 'done']);
      b.check('after a reload, both sides and the panel come back, with no second sticker', tinted(await px(b, 100 - big.a.x, big.a.y + 1), RED) && await b.ev(`!document.querySelector('${S} .done').hidden`) && await sticks(b) === 1 && (await pending(b)).length === 0);
      await b.ev(`location.hash = ''`);
    },
  },
  'mirror-magic-dots': {
    about: 'Mirror Magic at 6+: half the picture and dots for the other half; a tap on a later dot does nothing, the next one joins; leaving and coming back keeps the dots joined; all joined, the other half appears and she colors it, anywhere',
    quick: true,
    async run(b) {
      await fresh(b, 'mirror-magic/butterfly', { level: 6 });
      await state(b, 'dots');
      const dots = JSON.parse((await data(b)).dots || '[]');
      b.check('dots for the missing half, from the top of the mirror to its bottom', dots.length >= 6 && dots.length <= 24 && dots[0][0] === 50 && dots[dots.length - 1][0] === 50 && dots.slice(1, -1).every(([x]) => x > 50), JSON.stringify(dots));
      b.check('the right half is still blank: no lines yet', await b.ev(`(() => { const c = document.querySelector('${S} .cpad-lines'), d = c.getContext('2d').getImageData(Math.round(c.width * 0.62), 0, Math.round(c.width * 0.36), c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) return false; return true; })()`));
      await shot(b, 'mm-dots-start');
      const tapDot = async (i) => { const [x, y] = await at(b, ...dots[i]); await b.tap(x, y); await b.frames(2); };
      await tapDot(4);
      b.check('a later dot doesn\'t join', (await data(b)).dotk === '1');
      for (let i = 1; i <= 4; i++) await tapDot(i);
      b.check('the next dots join, one by one', (await data(b)).dotk === '5');
      await shot(b, 'mm-dots-half');
      await b.ev(`location.hash = 'mirror-magic'`);
      await inBook(b);
      await b.ev(`location.hash = 'mirror-magic/butterfly'`);
      await state(b, 'dots');
      b.check('left and back: the dots joined are still joined', (await data(b)).dotk === '5');
      // the rest by sliding a finger from dot to dot
      const pts = [];
      for (let i = 5; i < dots.length; i++) pts.push(await at(b, ...dots[i]));
      await b.swipe([await at(b, ...dots[4]), ...pts], 5);
      b.check('all joined: the other half appears, and she colors', await state(b, 'color', 5000) >= 0);
      await b.ev(`new Promise((r) => setTimeout(r, 600))`);
      b.check('the right half has its lines now', await b.ev(`(() => { const c = document.querySelector('${S} .cpad-lines'), d = c.getContext('2d').getImageData(Math.round(c.width * 0.62), 0, Math.round(c.width * 0.36), c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) return true; return false; })()`));
      await shot(b, 'mm-dots-joined');
      const list = await areas(b), wing = list.filter((a) => a.edge < 2 && a.x > 55).sort((p, q) => q.share - p.share)[0];
      await color(b, '#1FA35B', true);
      await stroke(b, [[wing.x, wing.y], [Math.min(99, wing.box[2] + 4), wing.y]]);
      b.check('at 6+ a stroke goes over the line, as on paper, and isn\'t mirrored', tinted(await px(b, Math.min(98, wing.box[2] + 2), wing.y), [31, 163, 91]) && paper(await px(b, 100 - wing.x, wing.y)));
      await b.reload();
      await state(b, ['color', 'done']);
      b.check('after a reload the half stays drawn', (await data(b)).state === 'color');
      await b.ev(`location.hash = ''`);
    },
  },
  ...Object.assign({}, ...[0, 1].map((half) => ({
    ['mirror-magic-pictures' + (half ? '-2' : '')]: {
      about: `Mirror Magic: ${half ? 'the last' : 'the first'} ten pictures: at 5 every shape beside the mirror has its partner and is big enough for a finger, and at 6+ the dots go round the missing half, apart enough to tap; writes the halves with their dots to tools/out/`,
      quick: true,
      async run(b) {
        await fresh(b, 'mirror-magic', { level: 5 });
        await inBook(b);
        const ids = (await b.ev(`[...document.querySelectorAll('${S} .mm-page')].map((e) => e.dataset.page)`)).filter((id) => !/^(mirror|kaleido)/.test(id)).slice(half * 10, half * 10 + 10);
        const alone = [], small = [], dotted = [];
        const go = async (id, want) => { await b.ev(`location.hash = 'mirror-magic/${id}'`); return b.until(`${STAGE}.dataset.page === '${id}' && ${JSON.stringify(want)}.includes(${STAGE}.dataset.state) && !!${STAGE}.dataset.areas`, 8000); };
        for (const id of ids) {
          if (await go(id, ['color']) < 0) { alone.push(`${id} didn't open`); continue; }
          const list = await areas(b), pairs = JSON.parse((await data(b)).pairs || '[]'), has = new Set(pairs.flat());
          const lone = list.filter((a) => a.edge < 2 && !has.has(a.i));
          if (pairs.length < 5 || lone.length) alone.push(`${id}: ${pairs.length} pairs, without one: ${lone.map((a) => `${a.x},${a.y} (${a.share}%)`).join(' ')}`);
          for (const a of list) if (a.share < 0.12 && !['butterfly', 'owl'].includes(id))   // those two were published with a crumb each
            small.push(`${id}: ${a.x},${a.y} (${a.share}%)`);
        }
        b.check('at 5 every shape beside the mirror has its partner', ids.length === 10 && !alone.length, alone.join('; ') || ids.join(' '));
        b.check('and none is a crumb', !small.length, small.join('; '));
        await b.ev(`location.hash = 'mirror-magic'`);
        await inBook(b);
        await level(b, 6, true);
        await b.ev(`(() => { const c = window.__sheet = document.createElement('canvas'); c.width = 5 * 310; c.height = 2 * 310; const g = c.getContext('2d'); g.fillStyle = '#999'; g.fillRect(0, 0, c.width, c.height); })()`);
        for (const [k, id] of ids.entries()) {
          if (await go(id, ['dots']) < 0) { dotted.push(`${id} has no dots`); continue; }
          const dots = JSON.parse((await data(b)).dots || '[]'), gap = Math.min(...dots.slice(1).map(([x, y], i) => Math.hypot(x - dots[i][0], y - dots[i][1])));
          if (dots.length < 6 || dots.length > 26 || gap < 5 || dots[0][0] !== 50 || dots[dots.length - 1][0] !== 50) dotted.push(`${id}: ${dots.length} dots, ${gap.toFixed(1)} apart, ${dots[0]} to ${dots[dots.length - 1]}`);
          await b.frames(3);
          await b.ev(`(() => { const g = window.__sheet.getContext('2d'), x = ${(k % 5) * 310 + 5}, y = ${Math.floor(k / 5) * 310 + 5}; g.fillStyle = '#fff'; g.fillRect(x, y, 300, 300);
            for (const c of document.querySelectorAll('${S} .cpad-cv, ${S} .cpad-lines')) if (c.width) g.drawImage(c, x, y, 300, 300);
            g.fillStyle = '#E8383D'; for (const [px, py] of ${JSON.stringify(dots)}) { g.beginPath(); g.arc(x + px * 3, y + py * 3, 4, 0, 7); g.fill(); } })()`);
        }
        b.check('at 6+ each has dots round its missing half, from the top of the mirror to its bottom', !dotted.length, dotted.join('; '));
        fs.mkdirSync('tools/out', { recursive: true });
        fs.writeFileSync(`tools/out/mirror-magic-dots-${half + 1}.png`, Buffer.from((await b.ev(`window.__sheet.toDataURL('image/png')`)).split(',')[1], 'base64'));
        const errs = b.takeErrors();
        b.check('no errors', !errs.length, errs.join('; '));
      },
    },
  }))),

  'mirror-magic-blank': {
    about: 'Mirror Magic\'s blank pages: one mirror (an ink blot) at 4, two at 5, and kaleidoscopes of four and six at 6+, each stroke drawn in every wedge; drawn on, the page can be finished',
    quick: true,
    async run(b) {
      await fresh(b, 'mirror-magic/mirror');
      await state(b, 'color');
      b.check('the blank page has no paint pot', await b.ev(`document.querySelector('${S} .pc-tool[data-tool="fill"]').hidden`));
      await color(b, '#E8383D', true);
      await stroke(b, [[20, 30], [35, 40], [25, 55]]);
      b.check('one mirror: a stroke on the left is drawn on the right too', tinted(await px(b, 35, 40), RED) && tinted(await px(b, 65, 40), RED) && paper(await px(b, 35, 60)));
      await shot(b, 'mm-blank1');
      // two mirrors: four copies, on what she sees
      await b.ev(`location.hash = 'mirror-magic/mirror2'`);
      await state(b, 'color');
      await b.settle(`document.querySelector('${S} .mm-kv').getBoundingClientRect().width`);
      await color(b, '#2F6FD6', true);
      await stroke(b, [[20, 20], [32, 30]]);
      await b.ev(`new Promise((r) => setTimeout(r, 300))`);
      const four = [[26, 25], [74, 25], [26, 75], [74, 75]];
      const got = [];
      for (const [x, y] of four) got.push(await px(b, x, y, 2, '.mm-kv'));
      b.check('two mirrors: the stroke is in all four corners', got.every((c) => tinted(c, BLUE)), JSON.stringify(got));
      await shot(b, 'mm-blank2');
      for (const n of [4, 6]) {
        await b.ev(`location.hash = 'mirror-magic/kaleido${n}'`);
        await state(b, 'color');
        await b.settle(`document.querySelector('${S} .mm-kv').getBoundingClientRect().width`);
        await color(b, n === 4 ? '#1FA35B' : '#8E5CE6', true);
        await stroke(b, [[50, 70], [48, 84], [52, 92]]);
        await tool(b, 'rainbow', true);
        await stroke(b, [[44, 62], [40, 72], [46, 80]]);
        await tool(b, 'crayon', true);
        await b.ev(`new Promise((r) => setTimeout(r, 300))`);
        // the stroke at the bottom, turned round to every other mirror
        const at2 = [];
        for (let k = 0; k < 2 * n; k++) { const a = Math.PI / 2 + (k * Math.PI) / n; at2.push(await px(b, 50 + 34 * Math.cos(a), 50 + 34 * Math.sin(a), 2, '.mm-kv')); }
        b.check(`${n} mirrors: the stroke is drawn in all ${2 * n} wedges`, at2.filter((_, k) => k % 2 === 0).every((c) => !paper(c)), JSON.stringify(at2));
        await shot(b, `mm-kaleido${n}`);
      }
      const d = await data(b);
      b.check('drawn on, a kaleidoscope can be finished', d.finishable === '1', JSON.stringify(d));
      await tapEl(b, `${S} .mm-fin`, true);
      b.check('finished: the panel and a sticker', await b.until(`!document.querySelector('${S} .done').hidden`, 3000) >= 0 && await b.until(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).length === 1`, 3000) >= 0);
      await b.ev(`location.hash = 'mirror-magic'`);
      await inBook(b);
      await level(b, 6, true);
      await b.until(`document.querySelector('${S} .mm-page[data-page="kaleido6"]')?.dataset.colored === '1'`, 5000);
      await shot(b, 'mm-book6');
      b.check('at 6+ the book has both kaleidoscopes, the six shown as she drew it', await b.ev(`!!document.querySelector('${S} .mm-page[data-page="kaleido4"]') && document.querySelector('${S} .mm-page[data-page="kaleido6"]').dataset.colored === '1'`));
      await b.ev(`location.hash = ''`);
    },
  },
  'mirror-magic-ipad': {
    about: 'Mirror Magic on an iPad: it fits upright, sideways and on a small iPad with 56 px buttons; turning mid-stroke and leaving mid-stroke keep what she drew; the iPad put away mid-stroke keeps it in storage; a lost touch doesn\'t stop the next; in a kaleidoscope too',
    quick: true,
    async run(b) {
      await fresh(b, 'mirror-magic/owl');
      await state(b, 'color');
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      b.check('upright, the page and the pencil case fit, with buttons of 56 px', (await b.ev(fits())) === true, String(await b.ev(fits())));
      for (const n of [5, 6, 4]) b.check(`level ${n} picked with a finger`, await level(b, n, true) >= 0);
      await state(b, 'color');
      const list = await areas(b), body = list.filter((a) => a.edge < 2 && a.x < 50).sort((p, q) => q.share - p.share)[0];
      await color(b, '#2F6FD6', true);
      const p0 = await at(b, body.x - 6, body.y), p1 = await at(b, body.x + 2, body.y);
      await b.fingers('touchStart', [p0]);
      for (let s = 1; s <= 5; s++) await b.fingers('touchMove', [[p0[0] + ((p1[0] - p0[0]) * s) / 5, p0[1]]]);
      await b.rotate();
      await b.frames(3);
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().width`);
      await b.fingers('touchEnd');
      await b.frames(2);
      b.check('turned mid-stroke: what she drew is kept, on both sides', tinted(await px(b, body.x - 4, body.y), BLUE) && tinted(await px(b, 100 - (body.x - 4), body.y), BLUE));
      b.check('sideways, the page and the pencil case fit, with buttons of 56 px', (await b.ev(fits())) === true, String(await b.ev(fits())));
      await shot(b, 'mm-sideways');
      // leaving mid-stroke
      const a0 = await at(b, body.x - 6, body.y + 6), a1 = await at(b, body.x + 2, body.y + 6);
      await b.fingers('touchStart', [a0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[a0[0] + ((a1[0] - a0[0]) * s) / 6, a0[1]]]);
      await b.ev(`location.hash = 'mirror-magic'`);
      await b.fingers('touchEnd');
      await inBook(b);
      await b.ev(`location.hash = 'mirror-magic/owl'`);
      await state(b, 'color');
      b.check('left mid-stroke: the stroke is kept, and comes back with the page', tinted(await px(b, body.x - 2, body.y + 6), BLUE));
      // put away mid-stroke, in a kaleidoscope
      await b.ev(`location.hash = 'mirror-magic/kaleido4'`);
      await state(b, 'color');
      await b.settle(`document.querySelector('${S} .mm-kv').getBoundingClientRect().width`);
      const c0 = await at(b, 40, 80);
      await b.fingers('touchStart', [c0]);
      for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[c0[0] + s * 8, c0[1] + s * 3]]);
      await b.ev(`localStorage.removeItem('${KEY('kaleido4')}'); window.__kept = (dispatchEvent(new PageTransitionEvent('pagehide')), (localStorage.getItem('${KEY('kaleido4')}') || '').includes('data:image/'))`);
      b.check('the iPad put away mid-stroke: the kaleidoscope is kept in storage at once', await b.ev('window.__kept === true'));
      await b.ev(`dispatchEvent(new PageTransitionEvent('pageshow'))`);
      await b.fingers('touchEnd');
      // a lost touch
      const l0 = await at(b, 30, 30);
      await b.ev(`__pe('pointerdown', 4242, ${l0[0]}, ${l0[1]}, true, document.querySelector('${S} .mm-catch'))`);
      await color(b, '#E8383D', true);
      await b.swipe([await at(b, 46, 20), await at(b, 46, 32)], 6);
      await b.ev(`new Promise((r) => setTimeout(r, 300))`);
      b.check('after a lost touch, a finger still draws in the kaleidoscope', tinted(await px(b, 46, 26, 2, '.mm-kv'), RED) && tinted(await px(b, 54, 26, 2, '.mm-kv'), RED));
      await b.device({ width: 744, height: 1133 });
      await b.settle(`document.querySelector('${S} .mm-kv').getBoundingClientRect().width`);
      const up = await b.ev(fits());
      await b.rotate();
      await b.settle(`document.querySelector('${S} .mm-kv').getBoundingClientRect().width`);
      const side = await b.ev(fits());
      b.check('on a small iPad it fits upright and sideways too', up === true && side === true, `${up} / ${side}`);
      await b.ev(`location.hash = ''`);
    },
  },
  'mirror-magic-storage': {
    about: 'Mirror Magic with junk in every key still plays, each page starting blank; with storage full or blocked, her coloring and the matching stay while the app is open',
    quick: true,
    async run(b) {
      const JUNK = {
        level: ['"x"', '{oops', '9', 'null'], tool: ['"laser"', '[]', '7'], color: ['"#123"', '42', '{}'],
        pages: ['[1,2]', '{"heart@5":{"used":{"x":["#E8383D"],"2":"red"},"matched":["a",-1,9999],"k":"lots"},"nope":{"fin":true}}', '{oops', '"x"', 'null', '{"butterfly@6":{"k":9999,"joined":"yes"}}'],
        'heart@4': ['{"img":"data:text/html,<b>hi</b>"}', '{"img":"data:image/png;base64,AAAA"}', 'null', '"x"', '{"img":42}', '{oops'],
      };
      const bad = [];
      for (let i = 0; i < 6; i++) {
        await b.open('');
        await b.clearDrawings();
        await b.ev(`localStorage.clear(); ${Object.entries(JUNK).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(v[i % v.length])});`).join(' ')}`);
        await b.open(`?junk=${i}#mirror-magic`);
        if (await inBook(b) < 0) { bad.push(`${i}: no book`); continue; }
        for (const page of ['heart', 'butterfly']) {
          await b.ev(`location.hash = 'mirror-magic/${page}'`);
          if (await state(b, ['color', 'dots']) < 0) { bad.push(`${i}: no ${page}`); continue; }
          if (!paper(await px(b, 30, 50, 3))) bad.push(`${i}: ${page} not blank`);
          await tapSheet(b, 30, 50, false);
        }
        const errs = b.takeErrors();
        if (errs.length) bad.push(`${i}: ${errs[0]}`);
      }
      b.check('with junk in every key it still plays, each page starting blank', !bad.length, bad.join('; '));
      for (const mode of ['full', 'blocked']) {
        await b.clearDrawings();
        await b.ev(`localStorage.clear()`).catch(() => {});
        await b.open(`?storage=${mode}#mirror-magic/heart`);
        await state(b, 'color');
        const list = await areas(b), heart = list.filter((a) => a.edge < 2 && a.x < 50).sort((p, q) => q.share - p.share)[0];
        await tapSheet(b, heart.x, heart.y, false);
        await b.ev(`location.hash = 'mirror-magic'`);
        await inBook(b);
        const card = await b.until(`document.querySelector('${S} .mm-page[data-page="heart"]').dataset.colored === '1'`, 5000) >= 0;
        await b.ev(`location.hash = 'mirror-magic/heart'`);
        await state(b, ['color', 'done']);
        const back = tinted(await px(b, 100 - heart.x, heart.y), PINK);
        const errs = b.takeErrors();
        b.check(`with storage ${mode}, her coloring stays while the app is open, on the page and in the book`, card && back && !errs.length, errs[0] || `${card} ${back}`);
      }
    },
  },
  'mirror-magic-palm': {
    about: 'At 5, a palm landing on the other half while she draws doesn\'t cut her stroke short',
    quick: true,
    async run(b) {
      await fresh(b, 'mirror-magic/heart', { level: 5 });
      await state(b, 'color');
      await tool(b, 'crayon', true);
      const a = await at(b, 8, 94), z = await at(b, 44, 94), palm = [...await at(b, 80, 94), 2], x = (s) => a[0] + ((z[0] - a[0]) * s) / 12;
      await b.fingers('touchStart', [[...a, 1]]);
      for (let s = 1; s <= 12; s++) {
        if (s === 5) await b.fingers('touchStart', [[x(4), a[1], 1], palm]);
        await b.fingers('touchMove', s >= 5 ? [[x(s), a[1], 1], palm] : [[x(s), a[1], 1]]);
      }
      await b.fingers('touchEnd', [[...z, 1]]);
      await b.fingers('touchEnd', [palm]);
      await b.frames(3);
      const got = [];
      for (const u of [12, 26, 34, 42]) got.push(await px(b, u, 94, 2));
      b.check('her stroke is drawn to its end', got.every((c) => c && !paper(c)), got.join(' | '));
    },
  },
};
