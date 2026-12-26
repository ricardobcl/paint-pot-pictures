// Pixel Pictures, played with a finger on an iPad: a level won square by square and the others by dragging across the
// whole grid, a wrong square, the pots, the secrets on the shelf, a hand resting on the sheet, and her progress over a
// reload, a visit elsewhere, a turn of the iPad, leaving as she wins, and broken data.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const S = '#game-pixel-pictures', ST = `${S} .play-stage`, KEY = 'paintpots:v2:game:pixel-pictures:';
const LOOK = fileURLToPath(new URL('../out/pixel-look/', import.meta.url));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const data = (b) => b.ev(`({ ...document.querySelector('${ST}').dataset })`);
const onShelf = (b) => b.until(`!document.querySelector('${S}').hidden && document.querySelector('${ST}').dataset.view === 'shelf' && document.querySelectorAll('${S} .px-tile').length === 16`, 10000);
const onPicture = (b, id = '') => b.until(`!document.querySelector('${S}').hidden && document.querySelector('${ST}').dataset.view === 'picture' && (!'${id}' || document.querySelector('${ST}').dataset.pic === '${id}')`, 10000);
const celebrated = (b, ms = 10000) => b.until(`document.querySelector('${ST}').dataset.won === '1' && !document.querySelector('${S} .done').hidden`, ms);
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'pixel-pictures').length; } catch (e) { return -1; } })()`);
// Every square: its paint (t) and whether it's painted; and where the grid is.
const grid = (b) => b.ev(`(() => { const e = [...document.querySelectorAll('${S} .px-sq')], r = e[0].getBoundingClientRect(), n = Math.sqrt(e.length);
  return { n, x: r.left, y: r.top, s: document.querySelector('${ST}').dataset.cell * 1, t: e.map((q) => +q.dataset.t), on: e.map((q) => q.classList.contains('on')) }; })()`);
const mid = (g, k, dx = 0, dy = 0) => [g.x + ((k % g.n) + 0.5 + dx) * g.s, g.y + (Math.floor(k / g.n) + 0.5 + dy) * g.s];
const still = (b) => b.settle(`(() => { const r = document.querySelector('${S} .px-board').getBoundingClientRect(); return [r.left, r.top, r.width]; })()`);
const tapSquare = async (b, g, k) => { const [x, y] = mid(g, k); await b.tap(x, y); };
const tapOn = async (b, sel, i = 0) => { const p = await b.at(sel, i); await b.tap(p.x, p.y); };
const pot = (b, t) => tapOn(b, `${S} .pot[data-t="${t}"]`);
const count = (b) => b.ev(`document.querySelectorAll('${S} .px-sq.on').length`);
// One finger to and fro over every row, across every square of the grid; or only over the rows with paint t in them.
const sweep = (b, g, t = -1) => {
  const rows = [...Array(g.n).keys()].filter((r) => t < 0 || g.t.slice(r * g.n, (r + 1) * g.n).includes(t));
  return b.swipe(rows.flatMap((r, i) => (i % 2 ? [g.n - 1, 0] : [0, g.n - 1]).map((c) => mid(g, r * g.n + c))), 1);
};
// Every paint in turn, each with one sweep; but the last n, left for the test.
async function sweepAll(b, leave = 0) {
  const g = await grid(b), m = Math.max(...g.t) + 1;
  for (let t = 0; t < m - leave; t++) {
    if ((await data(b)).left.split(',')[t] === '0') continue;
    if (+(await data(b)).sel !== t) await pot(b, t);
    await sweep(b, g, t);
  }
  return g;
}
const fits = (b) => b.ev(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(), q = document.querySelector('${S} .px-board').getBoundingClientRect(), p = [...document.querySelectorAll('${S} .pot')].map((e) => e.getBoundingClientRect());
  const inside = [q, ...p].every((r) => r.left >= s.left - 1 && r.top >= s.top - 1 && r.right <= s.right + 1 && r.bottom <= s.bottom + 1);
  const apart = p.every((r) => r.left >= q.right || r.top >= q.bottom);
  return { inside, apart, cell: +document.querySelector('${ST}').dataset.cell, pot: Math.round(Math.min(...p.map((r) => r.width))) }; })()`);
// Every picture, level by level, as the shelf lists them; it ends on the last level's shelf.
const LV = [4, 5, 6];
async function allPictures(b) {
  const out = {};
  for (const lv of LV) {
    if ((await data(b)).level !== String(lv)) { await tapOn(b, `${S} .size[data-n="${lv}"]`); await b.until(`document.querySelector('${ST}').dataset.level === '${lv}'`, 3000); }
    out[lv] = await b.ev(`[...document.querySelectorAll('${S} .px-tile')].map((e) => e.dataset.pic)`);
  }
  return out;
}
const seed = async (b, values) => { await b.open(''); await b.ev(`Object.entries(${JSON.stringify(values)}).forEach(([k, v]) => localStorage.setItem('${KEY}' + k, v))`); };

export default {
  'pixel-pictures': {
    about: 'Pixel Pictures opens on sixteen secrets; on the easiest a picture is won square by square, a wrong square is only a soft no, a drag paints just its own squares and keeps its paint, a finished pot is ticked, the chosen pot shows a square, and the secret comes out',
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await seed(b, { taught: 'true' });
      await b.open('?px#pixel-pictures');
      await onShelf(b);
      b.check('it opens on the easiest level, with sixteen secrets', (await data(b)).level === '4' && await b.ev(`[...document.querySelectorAll('${S} .px-tile')].every((e) => e.dataset.fin === '0' && !e.querySelector('.px-star'))`));
      b.check('and nothing on them says what they are', await b.ev(`(() => { const a = [...document.querySelectorAll('${S} .px-tile')].map((e) => (e.querySelector('svg').innerHTML.match(/<rect/g) || []).length + e.getAttribute('aria-label').replace(/\\d+/, '')); return new Set(a).size === 1; })()`));
      await tapOn(b, `${S} .px-tile[data-pic="duck"]`);
      b.check('a tapped tile opens its picture', await onPicture(b, 'duck') >= 0);
      await still(b);
      let g = await grid(b), f = await fits(b);
      b.check('8 x 8 squares, each with its number and tinted with its paint', g.n === 8 && await b.ev(`[...document.querySelectorAll('${S} .px-sq')].every((e) => e.textContent === String(+e.dataset.t + 1)) && new Set([...document.querySelectorAll('${S} .px-sq:not(.lit)')].map((e) => getComputedStyle(e).backgroundColor)).size === 3`));
      b.check('big squares, and it all fits', f.inside && f.apart && f.cell >= 70 && f.pot >= 56, JSON.stringify(f));
      const wrong = g.t.findIndex((t, k) => t === 3 && k > 0 && g.t[k + 1] === 3 && g.t[k + 8] === 3 && g.t[k - 1] === 3), right = g.t.indexOf(0);
      await tapSquare(b, g, wrong < 0 ? 0 : wrong);
      b.check('a square of another paint stays empty, with a soft no', await count(b) === 0 && (await data(b)).wrong === '1');
      await tapSquare(b, g, right);
      b.check('one of the chosen paint fills', (await grid(b)).on[right] && await count(b) === 1);
      const k2 = g.t.findIndex((t, k) => t === 0 && k > right + 8 && g.t[k + 1] !== 0 && (k + 1) % 8);
      const [x2, y2] = mid(g, k2, 0.62, 0);
      await b.tap(x2, y2);
      b.check('a near miss counts', (await grid(b)).on[k2], `square ${k2}`);
      // the chosen pot again
      await pot(b, 0);
      const w1 = +(await data(b)).wink;
      await pot(b, 0);
      const w2 = +(await data(b)).wink, now = await grid(b);
      b.check('the chosen pot tapped again: one of its empty squares winks, then another', w1 !== w2 && [w1, w2].every((k) => g.t[k] === 0 && !now.on[k]) && await b.ev(`document.querySelectorAll('${S} .px-sq.wink').length`) === 1, `${w1}, ${w2}`);
      // a drag across all of it, with the second paint: two squares
      await pot(b, 1);
      const n0 = await count(b);
      await sweep(b, g);
      let d = await data(b), after = await grid(b);
      b.check('a drag over every square fills only the ones of its paint', await count(b) === n0 + 2 && after.t.every((t, k) => t !== 1 || after.on[k]) && d.wrong === '1', `${n0} -> ${await count(b)}, wrong ${d.wrong}`);
      b.check('its pot is ticked, and the next one is chosen', d.sel === '2' && await b.ev(`(() => { const p = document.querySelector('${S} .pot[data-t="1"]'); return p.classList.contains('is-done') && p.disabled && getComputedStyle(p.querySelector('svg')).display !== 'none'; })()`), JSON.stringify(d));
      const s0 = await earned(b);
      for (const t of [2, 0, 3]) {
        if (+(await data(b)).sel !== t) await pot(b, t);
        after = await grid(b);
        for (let k = 0; k < 64; k++) if (after.t[k] === t && !after.on[k]) await tapSquare(b, after, k);
      }
      b.check('the last square tapped: it celebrates', await celebrated(b) >= 0);
      b.check('with one sticker, and what it was', (await earned(b)) === s0 + 1 && (await b.ev(`document.querySelector('${S} .done h3').textContent`)) === "It's a duck!", `${s0} -> ${await earned(b)}`);
      await still(b);
      await tapOn(b, `${S} .done .btn.primary`);
      b.check('Next picture opens one she has not finished', await b.until(`document.querySelector('${ST}').dataset.pic === 'mushroom' && !document.querySelector('${ST}').dataset.won`, 5000) >= 0);
      await tapOn(b, `${S} .bar a.has-lbl`);
      await onShelf(b);
      b.check('back on the shelf, the duck shows and the others are still secrets', await b.ev(`[...document.querySelectorAll('${S} .px-tile')].map((e) => e.dataset.pic + e.dataset.fin + (e.querySelector('.px-star') ? '*' : '')).join()`) === 'egg0,apple0,smiley0,ghost0,sun0,flower0,house0,sailboat0,heart0,duck1*,mushroom0,fish0,ice-cream0,frog0,present0,penguin0');
      await tapOn(b, `${S} .bar a.has-lbl`);
      b.check('and the way back from the shelf leads to the games', await b.until(`!document.getElementById('hub-screen').hidden`, 3000) >= 0);
    },
  },
  'pixel-pictures-levels': {
    about: 'Pixel Pictures at two and three dots: 10 x 10 and 13 x 13 with numbers and no tints, squares of 40 px or more on an iPad mini, won by dragging over everything; a stroke keeps its paint when that runs out; and Next leads to what is unfinished, then to the shelf',
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await seed(b, { taught: 'true' });
      await b.open('?px#pixel-pictures');
      await onShelf(b);
      const every = Object.values(await allPictures(b)).flat();
      await seed(b, { level: '4', done: JSON.stringify(every.filter((id) => !['cat', 'unicorn', 'fish'].includes(id))) });
      await b.open('?px2#pixel-pictures');
      await onShelf(b);
      await tapOn(b, `${S} .size[data-n="5"]`);
      b.check('two dots: other pictures', await b.until(`document.querySelector('${ST}').dataset.level === '5' && !!document.querySelector('${S} .px-tile[data-pic="cat"]')`, 3000) >= 0);
      await tapOn(b, `${S} .px-tile[data-pic="cat"]`);
      await onPicture(b, 'cat');
      await still(b);
      let g = await grid(b), f = await fits(b), s0 = await earned(b);
      b.check('10 x 10, numbers with no tints: only the chosen paint is lit', g.n === 10 && f.inside && f.apart && f.cell >= 50 && await b.ev(`new Set([...document.querySelectorAll('${S} .px-sq')].map((e) => getComputedStyle(e).backgroundColor)).size`) === 2, JSON.stringify(f));
      await sweep(b, g);
      const d = await data(b), now = await grid(b);
      b.check('a stroke that runs out of squares paints no others with the next paint', d.sel === '1' && now.on.every((on, k) => on === (now.t[k] === 0)), JSON.stringify(d));
      await sweepAll(b);
      b.check('two dots, won by dragging', await celebrated(b) >= 0 && (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await still(b);
      await tapOn(b, `${S} .done .btn.primary`);
      b.check('nothing left at this level: Next goes to the next one', await onPicture(b, 'unicorn') >= 0 && (await data(b)).level === '6', JSON.stringify(await data(b)));
      await still(b);
      g = await grid(b);
      f = await fits(b);
      b.check('13 x 13 on an iPad mini: squares of 40 px or more, seven pots, all in sight', g.n === 13 && f.inside && f.apart && f.cell >= 40 && f.pot >= 56 && await b.ev(`document.querySelectorAll('${S} .pot').length`) === 7, JSON.stringify(f));
      await b.rotate();
      await still(b);
      f = await fits(b);
      b.check('and on its side', f.inside && f.apart && f.cell >= 40 && f.pot >= 56, JSON.stringify(f));
      s0 = await earned(b);
      await sweepAll(b);
      b.check('three dots, won by dragging', await celebrated(b) >= 0 && (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await still(b);
      await tapOn(b, `${S} .done .btn.primary`);
      b.check('then the one left at the first level', await onPicture(b, 'fish') >= 0);
      await still(b);
      await sweepAll(b);
      await celebrated(b);
      b.check('all 48 done: the button says where it leads', (await b.ev(`document.querySelector('${S} .done .btn.primary').textContent.trim()`)) === 'All pictures');
      await still(b);
      await tapOn(b, `${S} .done .btn.primary`);
      b.check('to the shelf, with every picture out', await onShelf(b) >= 0 && await b.ev(`[...document.querySelectorAll('${S} .px-tile')].every((e) => e.dataset.fin === '1')`));
    },
  },
  'pixel-pictures-keeps': {
    about: 'Pixel Pictures keeps every square over a reload, a visit elsewhere and a turn mid-drag; starts over only on a second tap; gives the sticker when she leaves as she wins, once; and opens with broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      await seed(b, { taught: 'true' });
      await b.open('?px#pixel-pictures/strawberry');
      await onPicture(b, 'strawberry');
      await still(b);
      let g = await grid(b), now;
      await sweep(b, g);
      await pot(b, 2);
      await tapSquare(b, g, g.t.indexOf(2));
      const had = JSON.stringify((await grid(b)).on), n = await count(b);
      await b.reload();
      await onPicture(b, 'strawberry');
      b.check('every square is there after a reload', n > 20 && JSON.stringify((await grid(b)).on) === had, `${n} -> ${await count(b)}`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'pixel-pictures'`);
      await onShelf(b);
      b.check('the shelf is at its level, and shows that the secret is begun, not what it is', (await data(b)).level === '5' && await b.ev(`(() => { const e = document.querySelector('${S} .px-tile[data-pic="strawberry"]'); return e.dataset.fin === '0' && !!e.querySelector('.px-meter') && document.querySelectorAll('${S} .px-meter').length === 1; })()`));
      await still(b);
      await tapOn(b, `${S} .px-tile[data-pic="strawberry"]`);
      await onPicture(b, 'strawberry');
      b.check('and it opens as she left it', JSON.stringify((await grid(b)).on) === had);
      // the iPad turns with a finger down, mid-drag
      await still(b);
      g = await grid(b);
      await pot(b, 1);
      await b.fingers('touchStart', [mid(g, 0)]);
      await b.fingers('touchMove', [mid(g, 3)]);
      await b.frames(2);
      const mid0 = await count(b);
      await b.rotate();
      await still(b);
      await b.fingers('touchMove', [mid(g, 99)]);
      await b.fingers('touchEnd');
      await b.frames(2);
      b.check('turned mid-drag, the finger lets go', await count(b) === mid0, `${mid0} -> ${await count(b)}`);
      const f = await fits(b);
      b.check('on its side it all fits', f.inside && f.apart && f.cell >= 50, JSON.stringify(f));
      g = await grid(b);
      await sweep(b, g);
      b.check('and she can go on', (await data(b)).left.split(',')[1] === '0', JSON.stringify(await data(b)));
      // the paint carried from its pot, as a child may try
      const q = await b.at(`${S} .pot[data-t="3"]`), sky = await grid(b);
      await b.swipe([[q.x, q.y], mid(sky, 9), mid(sky, 0)], 4);
      now = await grid(b);
      b.check('a finger that slides from a pot onto the squares paints with it', (await data(b)).sel === '3' && [0, 1, 2, 3, 6, 7, 8, 9].every((k) => now.on[k]) && now.on.every((on, k) => on === sky.on[k] || now.t[k] === 3), JSON.stringify(now.on.slice(0, 10)));
      // starting over
      await tapOn(b, `${S} .px-clear`);
      b.check('start over asks for a second tap', await count(b) > mid0 && await b.ev(`document.querySelector('${S} .px-clear').classList.contains('armed')`));
      await tapOn(b, `${S} .px-clear`);
      b.check('which a quick double tap is not', await count(b) > mid0);
      await pause(600);
      await tapOn(b, `${S} .px-clear`);
      b.check('the second tap clears it', await b.until(`document.querySelectorAll('${S} .px-sq.on').length === 0`, 2000) >= 0 && !/1/.test(await b.ev(`localStorage.getItem('${KEY}p:strawberry')`)));
      // leaving at the moment she wins
      await b.ev(`location.hash = 'pixel-pictures/heart'`);
      await onPicture(b, 'heart');
      await still(b);
      const s0 = await earned(b);
      await b.ev(`new MutationObserver((m, o) => { if (document.querySelector('${ST}').dataset.won === '1') { o.disconnect(); location.hash = ''; } }).observe(document.querySelector('${ST}'), { attributes: true })`);
      await sweepAll(b);
      b.check('she leaves at the moment she wins, before the celebration', await b.until(`!document.getElementById('hub-screen').hidden`, 5000) >= 0 && await b.ev(`document.querySelector('${S} .done').hidden`));
      b.check('the sticker is hers', (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await b.ev(`location.hash = 'pixel-pictures/heart'`);
      b.check('coming back, the picture is done, and earns no other', await celebrated(b) >= 0 && (await earned(b)) === s0 + 1);
      await b.reload();
      b.check('nor after a reload', await celebrated(b) >= 0 && (await earned(b)) === s0 + 1);
      await still(b);
      await tapOn(b, `${S} .done .btn`, 1);
      await pause(600);
      b.check('color again asks for a second tap too', await count(b) === 64);
      await tapOn(b, `${S} .done .btn`, 1);
      b.check('and then the squares are empty', await b.until(`document.querySelectorAll('${S} .px-sq.on').length === 0 && document.querySelector('${S} .done').hidden`, 2000) >= 0);
      // junk
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`Object.entries({ level: '"x"', done: '{"a":1}', 'p:heart': '"01"', 'p:duck': '[1,2', 'p:mushroom': '"${'2'.repeat(64)}"', 'p:fish': '{"length":64}', taught: '7' }).forEach(([k, v]) => localStorage.setItem('${KEY}' + k, v))`);
      await b.open('?junk#pixel-pictures');
      b.check('with junk saved, it opens on the easiest level with its secrets', await onShelf(b) >= 0 && (await data(b)).level === '4' && await b.ev(`document.querySelectorAll('${S} .px-tile[data-fin="0"]').length === 16 && !document.querySelector('${S} .px-meter')`));
      for (const id of ['heart', 'duck', 'mushroom', 'fish']) {
        await b.ev(`location.hash = 'pixel-pictures/${id}'`);
        await onPicture(b, id);
        b.check(`and the ${id} starts empty`, await count(b) === 0 && await b.ev(`document.querySelectorAll('${S} .px-sq').length`) === 64);
      }
    },
  },
  'pixel-pictures-palm': {
    about: 'In Pixel Pictures a hand resting on the sheet paints nothing and stops nothing: a finger still taps and drags beside it; and a touch that is lost or cancelled leaves nothing stuck',
    quick: true,
    async run(b) {
      await b.ipad({ width: 1133, height: 744 });
      await seed(b, { taught: 'true' });
      await b.open('?px#pixel-pictures/ladybug');
      await onPicture(b, 'ladybug');
      await still(b);
      const g = await grid(b), reds = g.t.map((t, k) => (t === 0 ? k : -1)).filter((k) => k >= 0), palmAt = reds[reds.length - 1], palm = [...mid(g, palmAt), 1];
      // the hand first, lying on a red square, then a finger
      await b.fingers('touchStart', [palm]);
      await pause(700);
      await b.fingers('touchStart', [palm, [...mid(g, reds[0]), 2]]);
      await b.fingers('touchEnd', [[...mid(g, reds[0]), 2]]);
      await b.frames(2);
      let now = await grid(b);
      b.check('with a hand resting on the sheet, a tapped square fills', now.on[reds[0]] && !now.on[palmAt]);
      // a hand that shifts a little while a finger drags
      const row = [30, 39].map((k) => mid(g, k)), q3 = await b.at(`${S} .pot[data-t="3"]`), q0 = await b.at(`${S} .pot[data-t="0"]`);
      for (const [q, t] of [[q3, '3'], [q0, '0']]) {
        await b.fingers('touchStart', [palm, [q.x, q.y, 4]]);
        await b.fingers('touchEnd', [[q.x, q.y, 4]]);
        await b.frames(1);
        b.check(`a pot tapped beside the hand is chosen (${t})`, (await data(b)).sel === t, JSON.stringify(await data(b)));
      }
      await b.fingers('touchStart', [palm, [...row[0], 3]]);
      for (let i = 1; i <= 8; i++) await b.fingers('touchMove', [[palm[0] + i, palm[1] - i, 1], [row[0][0] + ((row[1][0] - row[0][0]) * i) / 8, row[0][1], 3]]);
      await b.frames(2);
      await b.fingers('touchEnd', [[...row[1], 3]]);
      await b.frames(2);
      now = await grid(b);
      b.check('and a drag fills its row', reds.filter((k) => Math.floor(k / 10) === 3).every((k) => now.on[k]) && !now.on[palmAt], JSON.stringify(now.on.slice(30, 40)));
      const n = await count(b);
      await b.fingers('touchEnd');
      await b.frames(2);
      b.check('the hand lifts, and has painted nothing', await count(b) === n && (await data(b)).wrong === undefined, `${n} -> ${await count(b)}`);
      // a hand that slides as it lands, then rests
      const a = mid(g, 60), z = mid(g, 60, 0.4, 0);
      await b.fingers('touchStart', [[...a, 1]]);
      await b.fingers('touchMove', [[...z, 1]]);
      await pause(400);
      const row5 = [50, 59].map((k) => mid(g, k));
      await b.fingers('touchStart', [[...z, 1], [...row5[0], 2]]);
      for (let i = 1; i <= 8; i++) await b.fingers('touchMove', [[...z, 1], [row5[0][0] + ((row5[1][0] - row5[0][0]) * i) / 8, row5[0][1], 2]]);
      await b.frames(2);
      await b.fingers('touchEnd');
      now = await grid(b);
      b.check('one that slid as it landed gives way to the finger', reds.filter((k) => Math.floor(k / 10) === 5).every((k) => now.on[k]), JSON.stringify(now.on.slice(50, 60)));
      // a broad touch is a hand, however it moves
      const n2 = await count(b), wide = (type, k) => b.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: mid(g, k)[0], y: mid(g, k)[1], id: 1, radiusX: 50, radiusY: 44, force: 1 }] });
      await wide('touchStart', 70); await wide('touchMove', 73); await wide('touchMove', 79); await wide('touchEnd');
      await b.frames(2);
      b.check('a touch as broad as a hand paints nothing', await count(b) === n2, `${n2} -> ${await count(b)}`);
      // a lift that never came, and a cancelled drag
      const [lx, ly] = mid(g, palmAt);
      await b.ev(`__pe('pointerdown', 4242, ${lx}, ${ly}, true, document.querySelector('${S} .px-board'))`);
      const free = reds.find((k) => !now.on[k] && k !== palmAt);
      await tapSquare(b, g, free);
      b.check('after a lost touch, a finger still paints', (await grid(b)).on[free]);
      await b.fingers('touchStart', [mid(g, 70)]);
      await b.fingers('touchMove', [mid(g, 71)]);
      await b.frames(2);
      await b.fingers('touchCancel');
      await b.frames(2);
      const n3 = await count(b);
      await sweep(b, g);
      b.check('and after a cancelled drag', await count(b) > n3 && (await data(b)).left.split(',')[0] === '0', JSON.stringify(await data(b)));
    },
  },
  'pixel-pictures-all': {
    about: "Pixel Pictures' 48 pictures: sixteen a level, from the shortest to the longest, each with a square for every paint; on an iPad mini, both ways up, every square is 38 px or more and all the pots are in sight; and the shortest and the longest are won",
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await seed(b, { taught: 'true' });
      await b.open('?px#pixel-pictures');
      await onShelf(b);
      const every = await allPictures(b), ids = Object.values(every).flat(), size = {}, bad = [];
      b.check('48 different pictures, sixteen a level', new Set(ids).size === 48 && LV.every((lv) => every[lv].length === 16), JSON.stringify(every));
      for (const turn of ['upright', 'sideways']) {
        if (turn === 'sideways') { await b.rotate(); await still(b); }
        for (const id of ids) {
          await b.ev(`location.hash = 'pixel-pictures/${id}'`);
          await onPicture(b, id);
          const g = await grid(b), f = await fits(b), pots = await b.ev(`document.querySelectorAll('${S} .pot').length`);
          size[id] = g.n;
          if (g.t.length !== g.n * g.n || g.t.some((t) => !(t >= 0 && t < pots)) || new Set(g.t).size !== pots) bad.push(`${id}: ${g.t.length} squares, ${new Set(g.t).size} of ${pots} paints used`);
          if (!f.inside || !f.apart || f.cell < 38 || f.pot < 56) bad.push(`${id} ${turn}: ${JSON.stringify(f)}`);
        }
      }
      b.check('each fits, with squares of 38 px or more, pots of 56 px or more, and a square for every paint', !bad.length, bad.join('; '));
      const run = LV.map((lv) => every[lv].map((id) => size[id]));
      b.check('from the shortest to the longest: 6 to 8 across, then 9 to 11, then 12 to 16', run.every((r) => r.every((n, i) => !i || n >= r[i - 1])) && run.map((r) => `${r[0]}-${r[15]}`).join() === '6-8,9-11,12-16', JSON.stringify(run));
      for (const id of ['egg', 'dragon']) {
        await b.ev(`location.hash = 'pixel-pictures/${id}'`);
        await onPicture(b, id);
        await still(b);
        const s0 = await earned(b);
        await sweepAll(b);
        b.check(`the ${id}, ${size[id]} x ${size[id]}, is won by dragging`, await celebrated(b) >= 0 && await earned(b) === s0 + 1);
      }
      // the shelves of sixteen
      const small = [];
      for (const [w, h] of [[744, 1133], [1133, 744], [820, 1180], [1180, 820], [1366, 1024]]) {
        await b.device({ width: w, height: h });
        await b.ev(`location.hash = 'pixel-pictures'`);
        await onShelf(b);
        const f = await b.settle(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(), r = [...document.querySelectorAll('${S} .px-tile')].map((e) => e.getBoundingClientRect()); return [r.every((q) => q.left >= s.left && q.right <= s.right && q.top >= s.top && q.bottom <= s.bottom), Math.round(Math.min(...r.map((q) => q.width)))]; })()`);
        if (!f[0] || f[1] < 130) small.push(`${w}x${h}: ${f}`);
      }
      b.check('all sixteen of a level are in sight at once, 130 px or more, on every iPad', !small.length, small.join('; '));
    },
  },
  // Not in the default run: pictures of the game for looking at (tools/out/pixel-look/).
  'pixel-pictures-look': {
    about: 'Pixel Pictures shot for looking at: each shelf with secrets and with its pictures out, upright and sideways, and a few pictures half painted and finished',
    async run(b) {
      fs.mkdirSync(LOOK, { recursive: true });
      const shot = async (name) => { await pause(300); await b.shot(`${LOOK}${name}.png`); };
      const theme = (dark) => b.ev(`document.documentElement.dataset.theme = '${dark ? 'dark' : 'light'}'`);
      await b.ipad({ width: 744, height: 1133 });
      await seed(b, { taught: 'true' });
      await b.open('?px#pixel-pictures');
      await onShelf(b);
      const every = await allPictures(b);
      for (const [i, id] of ['ghost', 'sun', 'crab', 'train', 'dragon', 'balloon-ride'].entries()) {
        if (i % 2) await b.rotate();
        await theme(i % 2);
        await b.ev(`location.hash = 'pixel-pictures/${id}'`);
        await onPicture(b, id);
        await still(b);
        const g = await sweepAll(b, 2);
        await shot(`${id}-half`);
        for (let t = Math.max(...g.t) - 1; t <= Math.max(...g.t); t++) { if (+(await data(b)).sel !== t) await pot(b, t); await sweep(b, g); }
        b.check(`${id} finished`, await celebrated(b) >= 0);
        await pause(3200);
        await shot(`${id}-done`);
      }
      for (const what of ['some', 'all']) {
        if (what === 'all') await b.ev(`localStorage.setItem('${KEY}done', ${JSON.stringify(JSON.stringify(Object.values(every).flat()))})`);
        for (const lv of LV) {
          await b.ev(`localStorage.setItem('${KEY}level', '${lv}')`);
          await b.open(`?${what}${lv}#pixel-pictures`);
          await onShelf(b);
          await theme(lv === 5);
          await shot(`shelf-${what}-${lv}`);
          await b.rotate();
          await onShelf(b);
        }
      }
    },
  },
};
