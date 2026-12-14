// Cupcake Grid, played with a finger on an iPad: a topping that clashes slides back and shows the clash, the right
// ones stay, a tap on a topping then a cupcake puts it there too, a tray at each level (cases and toppings at 6+),
// and the game surviving a reload, a visit elsewhere, a turn of the iPad, leaving mid-celebration and broken data.
import { fileURLToPath } from 'node:url';

const ST = '#game-cupcake-grid .play-stage';
const KEY = 'paintpots:v2:game:cupcake-grid:';
const SHOTS = new URL('../out/', import.meta.url);
const ready = (b) => b.until(`!document.getElementById('game-cupcake-grid').hidden && !!document.querySelector('${ST} .cg-cake') && document.querySelector('${ST} .cg-board').width > 0`, 10000);
const data = (b, k) => b.ev(`document.querySelector('${ST}').dataset.${k}`);
const won = (b, ms = 8000) => b.until(`document.querySelector('${ST}').dataset.won === '1' && !document.querySelector('#game-cupcake-grid .done').hidden`, ms);
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'cupcake-grid').length; } catch (e) { return -1; } })()`);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const cakes = (b) => b.ev(`[...document.querySelectorAll('${ST} .cg-cake')].map((e) => ({ k: +e.dataset.k, top: e.dataset.top, want: e.dataset.want, cas: e.dataset.case, wantcase: e.dataset.wantcase }))`);
const choices = (b, kind) => b.ev(`[...document.querySelectorAll('${ST} .cg-choice[data-kind="${kind}"]')].map((e) => e.dataset.v)`);
// Drag choice (kind, v) from the shelf onto cupcake k.
async function put(b, kind, v, k) {
  const from = await b.at(`${ST} .cg-choice[data-kind="${kind}"][data-v="${v}"]`), to = await b.at(`${ST} .cg-cake[data-k="${k}"]`);
  await b.swipe([[from.x, from.y], [(from.x + to.x) / 2, (from.y + to.y) / 2 - 30], [to.x, to.y]], 6);
  await pause(60);
}
// Fill every gap the right way; at 6+ the cases first.
async function solve(b) {
  for (const c of await cakes(b)) if (c.wantcase && !c.cas) await put(b, 'case', c.wantcase, c.k);
  for (const c of await cakes(b)) if (!c.top) await put(b, 'top', c.want, c.k);
}
async function tap(b, sel) {
  await b.settle(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; })()`, 1500);
  const p = await b.at(sel);
  if (!p) throw new Error('nothing to tap at ' + sel);
  await b.tap(p.x, p.y);
}
const level = (b, n) => tap(b, `#game-cupcake-grid .tools .size[data-n="${n}"]`);
const fits = (b) => b.ev(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect();
  const all = [...document.querySelectorAll('${ST} .cg-board, ${ST} .cg-cake, ${ST} .cg-bar, ${ST} .cg-choice')].map((e) => e.getBoundingClientRect());
  const shelf = document.querySelector('${ST} .cg-bar').getBoundingClientRect(), board = document.querySelector('${ST} .cg-board').getBoundingClientRect();
  const apart = shelf.left >= board.right - 1 || shelf.top >= board.bottom - 1;
  return { inside: all.every((r) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1), apart,
    cell: +document.querySelector('${ST}').dataset.cell, item: +document.querySelector('${ST}').dataset.item }; })()`);

export default {
  'cupcake-grid': {
    about: 'Cupcake Grid opens at 4 on a 3 x 3 tray; a clashing topping slides back and its row glows, the right one stays, a tap then a tap puts one too, and a full tray celebrates; then 4 x 4 at 5, and cases and toppings at 6+',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.open('?grid#cupcake-grid');
      await ready(b);
      b.check('the easiest level opens first, a 3 x 3 tray with three gaps', await b.ev(`document.querySelector('#game-cupcake-grid .size[aria-checked="true"]').dataset.n === '4'`) && (await cakes(b)).length === 9 && (await data(b, 'gaps')) === '3');
      let cs = await cakes(b), gap = cs.find((c) => !c.top), wrong = (await choices(b, 'top')).find((v) => v !== gap.want);
      await put(b, 'top', wrong, gap.k);
      const clash = await b.until(`[...document.querySelectorAll('${ST} .cg-band')].some((e) => !e.hidden) && !!document.querySelector('${ST} .cg-clash')`, 1500) >= 0;
      b.check('a topping already in that row or column slides back, and the clash glows', clash && !(await cakes(b)).find((c) => c.k === gap.k).top && (await data(b, 'gaps')) === '3');
      await b.shot(fileURLToPath(new URL('cupcake-grid-clash.png', SHOTS)));
      await put(b, 'top', gap.want, gap.k);
      b.check('the right topping stays', (await cakes(b)).find((c) => c.k === gap.k).top === gap.want && (await data(b, 'gaps')) === '2');
      // a tap on a topping, then a tap on the cupcake
      gap = (await cakes(b)).find((c) => !c.top);
      await tap(b, `${ST} .cg-choice[data-kind="top"][data-v="${gap.want}"]`);
      b.check('a tapped topping is picked up', await b.until(`!!document.querySelector('${ST} .cg-choice.cg-armed')`, 1000) >= 0);
      await tap(b, `${ST} .cg-cake[data-k="${gap.k}"]`);
      b.check('then a tap on a cupcake puts it there', (await cakes(b)).find((c) => c.k === gap.k).top === gap.want);
      const s0 = await earned(b);
      await solve(b);
      b.check('a full tray with no clash celebrates', await won(b) >= 0);
      b.check('and earns a sticker', (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await tap(b, '#game-cupcake-grid .done .btn.primary');
      b.check('Next tray opens the next one', await b.until(`document.querySelector('${ST}').dataset.tray === '1' && document.querySelector('${ST}').dataset.won === ''`, 3000) >= 0);
      await level(b, 5);
      await b.until(`document.querySelector('${ST}').dataset.level === '5'`, 3000);
      await ready(b);
      cs = await cakes(b);
      b.check('at 5, a 4 x 4 tray of four toppings', cs.length === 16 && (await choices(b, 'top')).length === 4 && cs.filter((c) => !c.top).length >= 6);
      await b.shot(fileURLToPath(new URL('cupcake-grid-5.png', SHOTS)));
      await solve(b);
      b.check('level 5: filled right, the tray celebrates', await won(b) >= 0);
      await level(b, 6);
      await b.until(`document.querySelector('${ST}').dataset.level === '6'`, 3000);
      await ready(b);
      cs = await cakes(b);
      b.check('at 6+, some cupcakes are missing their topping and some their colored case', cs.some((c) => !c.top) && cs.some((c) => !c.cas) && (await choices(b, 'case')).length === 4);
      await b.shot(fileURLToPath(new URL('cupcake-grid-6.png', SHOTS)));
      const cg = cs.find((c) => !c.cas), wc = (await choices(b, 'case')).find((v) => v !== cg.wantcase);
      await put(b, 'case', wc, cg.k);
      b.check('a case color already in that row or column slides back', !(await cakes(b)).find((c) => c.k === cg.k).cas);
      await put(b, 'top', cs.find((c) => c.top).top, cg.k);
      b.check('a topping on a cupcake that has one stays off', (await cakes(b)).find((c) => c.k === cg.k).top === cs.find((c) => c.k === cg.k).top);
      await solve(b);
      b.check('level 6: cases and toppings right, the tray celebrates', await won(b) >= 0);
      await b.shot(fileURLToPath(new URL('cupcake-grid-6-won.png', SHOTS)));
      b.check('the chosen level is remembered', (await b.ev(`localStorage.getItem('${KEY}level')`)) === '6');
    },
  },
  'cupcake-grid-keeps': {
    about: 'Cupcake Grid keeps the toppings she put over a reload and a visit elsewhere, fits and plays on through a turn, keeps the sticker when she leaves mid-celebration, survives a lost touch, and opens with broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY}level', '5'); localStorage.setItem('${KEY}p5', '{"i":2}')`);
      await b.open('?keeps#cupcake-grid');
      await ready(b);
      const gaps = (await cakes(b)).filter((c) => !c.top);
      for (const c of gaps.slice(0, 2)) await put(b, 'top', c.want, c.k);
      const tops = JSON.stringify((await cakes(b)).map((c) => c.top));
      await b.reload();
      await ready(b);
      b.check('the toppings she put stay after a reload', JSON.stringify((await cakes(b)).map((c) => c.top)) === tops && (await data(b, 'tray')) === '2');
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'cupcake-grid'`);
      await ready(b);
      b.check('and after a visit to the games', JSON.stringify((await cakes(b)).map((c) => c.top)) === tops);
      // a finger whose lift was lost mid-drag doesn't stop the next one
      const ch = await b.at(`${ST} .cg-choice[data-kind="top"]`);
      await b.ev(`__pe('pointerdown', 4242, ${ch.x}, ${ch.y}, true, document.querySelector('${ST}'))`);
      const g3 = gaps[2];
      await put(b, 'top', g3.want, g3.k);
      const got = (await cakes(b)).find((c) => c.k === g3.k);
      b.check('after a lost touch, a topping still goes on', got.top === g3.want, `${g3.want} wanted on ${g3.k}, it has '${got.top}'; last put ${await data(b, 'put')}`);
      await b.rotate();
      await b.settle(`[...document.querySelectorAll('${ST} .cg-board, ${ST} .cg-bar')].map((e) => Math.round(e.getBoundingClientRect().left))`);
      let f = await fits(b);
      b.check('turned sideways, the tray and the toppings fit, side by side, big enough for a finger', f.inside && f.apart && f.cell >= 56 && f.item >= 56, JSON.stringify(f));
      await solve(b);
      b.check('and the tray can be finished sideways', await won(b) >= 0);
      await b.rotate();
      await tap(b, '#game-cupcake-grid .done .btn.primary');
      await b.until(`document.querySelector('${ST}').dataset.won === ''`, 3000);
      await ready(b);
      const s0 = await earned(b);
      await solve(b);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await pause(1500);
      await b.ev(`location.hash = 'cupcake-grid'`);
      await ready(b);
      b.check('left mid-celebration: coming back, the tray is done and one sticker earned', await won(b, 3000) >= 0 && (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await b.reload();
      await ready(b);
      b.check('a finished tray reloads finished, and earns nothing more', await won(b, 3000) >= 0 && (await earned(b)) === s0 + 1);
      const bad = [];
      for (const [w, h] of [[820, 1180], [1180, 820], [744, 1133], [1133, 744]]) {
        await b.device({ width: w, height: h });
        for (const n of [4, 5, 6]) {
          await level(b, n);
          await b.until(`document.querySelector('${ST}').dataset.level === '${n}'`, 3000);
          await b.settle(`[...document.querySelectorAll('${ST} .cg-board, ${ST} .cg-bar')].map((e) => Math.round(e.getBoundingClientRect().left))`);
          f = await fits(b);
          if (!f.inside || !f.apart || f.cell < 56 || f.item < 56) bad.push(`${w}x${h} level ${n}: ${JSON.stringify(f)}`);
        }
      }
      await b.device({ width: 820, height: 1180 });
      b.check('every level fits upright and sideways, on an iPad Air and mini, with targets of 56 px or more', !bad.length, bad.join('; '));
      const broken = ['{oops', '"x"', '42', 'null', '[null]', '{"i":-5,"t":[1,2,"x",null]}', '{"i":"3","t":{},"c":7}', '{"i":2,"t":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,99],"won":true}', '{"i":1,"t":[],"won":true}'];
      const no = [];
      for (const v of broken) {
        await b.ev(`localStorage.clear(); ['level', 'p4', 'p5', 'p6'].forEach((k) => localStorage.setItem('${KEY}' + k, ${JSON.stringify(v)}));`);
        await b.open(`?broken=${encodeURIComponent(v)}#cupcake-grid`);
        let ok = await ready(b) >= 0;
        for (const n of [4, 5, 6]) {
          if (!ok) break;
          await level(b, n);
          ok = await b.until(`document.querySelector('${ST}').dataset.level === '${n}' && document.querySelector('${ST} .cg-board').width > 0`, 3000) >= 0;
        }
        const errs = b.takeErrors();
        if (!ok || errs.length) no.push(`${v}: ${errs[0] || 'did not open'}`);
      }
      b.check(`broken saved data (${broken.length} kinds) still opens every level`, !no.length, no.join('; '));
    },
  },
};
