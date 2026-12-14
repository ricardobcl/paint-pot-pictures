// Icing Pipes, played with taps on an iPad: turning pieces so the icing creeps from the bag, a turn that cuts it off,
// a tray at each level (two icings and a bridge at 6+), and the game surviving a reload, a visit elsewhere, a turn of
// the iPad, leaving mid-celebration and broken saved data.
import { fileURLToPath } from 'node:url';

const ST = '#game-icing-pipes .play-stage';
const KEY = 'paintpots:v2:game:icing-pipes:';
const SHOTS = new URL('../out/', import.meta.url);
const ready = (b) => b.until(`!document.getElementById('game-icing-pipes').hidden && !!document.querySelector('${ST} .ip-piece') && document.querySelector('${ST} .ip-board').width > 0`, 10000);
const data = (b, k) => b.ev(`document.querySelector('${ST}').dataset.${k}`);
const won = (b, ms = 8000) => b.until(`document.querySelector('${ST}').dataset.won === '1' && !document.querySelector('#game-icing-pipes .done').hidden`, ms);
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'icing-pipes').length; } catch (e) { return -1; } })()`);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// Each piece: its cell, kind, how it lies now and how it should, and whether it's on a bag's way.
const pieces = (b) => b.ev(`[...document.querySelectorAll('${ST} .ip-piece')].map((e) => ({ k: +e.dataset.cell, t: e.dataset.type, rot: +e.dataset.rot, sol: +e.dataset.sol, way: +e.dataset.way, fill: e.dataset.fill }))`);
const tapsFor = (p) => (p.t === 'X' || p.way < 0 ? 0 : p.t === 'I' ? (p.sol - p.rot + 4) % 2 : (p.sol - p.rot + 4) % 4);
async function tapPiece(b, k) {
  const p = await b.at(`${ST} .ip-piece[data-cell="${k}"]`);
  if (!p) throw new Error('no piece at ' + k);
  await b.tap(p.x, p.y);
}
// Turn every piece of the bags' ways the way it should lie (the spare pieces stay as they are).
async function solve(b, skip = -1) {
  for (const p of await pieces(b)) {
    if (p.k === skip) continue;
    for (let n = tapsFor(p); n > 0; n--) await tapPiece(b, p.k);
  }
}
async function tap(b, sel) {
  await b.settle(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; })()`, 1500);
  const p = await b.at(sel);
  if (!p) throw new Error('nothing to tap at ' + sel);
  await b.tap(p.x, p.y);
}
const level = (b, n) => tap(b, `#game-icing-pipes .tools .size[data-n="${n}"]`);
// Everything on the stage fits inside it, and the pieces are big enough for a finger.
const fits = (b) => b.ev(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect();
  const all = [...document.querySelectorAll('${ST} .ip-board, ${ST} .ip-piece, ${ST} .ip-bag, ${ST} .ip-cake, ${ST} .ip-spout')].map((e) => e.getBoundingClientRect());
  return { inside: all.every((r) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1), cell: +document.querySelector('${ST}').dataset.cell }; })()`);

export default {
  'icing-pipes': {
    about: 'Icing Pipes opens at 4 with a row of straight pieces; turning the first lets the icing in, turning it back cuts it off, and turning them all ices the cupcake; then a 4 x 4 tray with corners at 5, and two icings with a bridge at 6+',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.open('?pipes#icing-pipes');
      await ready(b);
      b.check('the easiest level opens first', await b.ev(`document.querySelector('#game-icing-pipes .size[aria-checked="true"]').dataset.n === '4' && document.querySelector('${ST}').dataset.level === '4'`));
      let ps = await pieces(b);
      b.check('at 4, a row of three or four straight pieces', ps.length >= 3 && ps.length <= 4 && ps.every((p) => p.t === 'I'), ps.map((p) => p.t).join(''));
      // the piece next to the bag, turned right: icing creeps into it
      const first = ps.find((p) => p.k === 0);
      for (let n = tapsFor(first); n > 0; n--) await tapPiece(b, 0);
      if (!tapsFor(first)) { await tapPiece(b, 0); await tapPiece(b, 0); }
      const inA = await b.until(`+document.querySelector('${ST}').dataset.full >= 1`, 3000) >= 0;
      await tapPiece(b, 0);
      const out = await b.until(`+document.querySelector('${ST}').dataset.full === 0`, 1500) >= 0;
      b.check('turned to join the bag, the first piece fills with icing; turned again, it empties', inA && out, `${await data(b, 'full')} full`);
      b.check('a wrong turn is no loss: the cupcake is still waiting', (await data(b, 'won')) === '' && (await data(b, 'iced')) === '0');
      const s0 = await earned(b);
      await solve(b);
      b.check('turning every piece the right way ices the cupcake and finishes the tray', await won(b) >= 0 && (await data(b, 'iced')) === '1');
      b.check('and earns a sticker', (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await b.shot(fileURLToPath(new URL('icing-pipes-4.png', SHOTS)));
      await tap(b, '#game-icing-pipes .done .btn.primary');
      b.check('Next tray opens the next puzzle', await b.until(`document.querySelector('${ST}').dataset.puzzle === '1' && document.querySelector('${ST}').dataset.won === ''`, 3000) >= 0);
      // age 5: corners on 4 x 4
      await level(b, 5);
      await b.until(`document.querySelector('${ST}').dataset.level === '5'`, 3000);
      await ready(b);
      ps = await pieces(b);
      b.check('at 5, corners on a 4 x 4 tray', ps.filter((p) => p.t === 'L').length >= 3 && ps.every((p) => p.k < 16), ps.map((p) => p.t).join(''));
      await b.shot(fileURLToPath(new URL('icing-pipes-5.png', SHOTS)));
      await solve(b);
      b.check('level 5: turned right, the icing reaches the cupcake', await won(b) >= 0);
      // age 6+: two icings and a bridge; one way joined up ices only its own cupcake
      await level(b, 6);
      await b.until(`document.querySelector('${ST}').dataset.level === '6'`, 3000);
      await ready(b);
      ps = await pieces(b);
      b.check('at 6+, two bags, two cupcakes and a bridge on a 5 x 5 tray', ps.some((p) => p.t === 'X') && (await b.ev(`document.querySelectorAll('${ST} .ip-bag').length === 2 && document.querySelectorAll('${ST} .ip-cake').length === 2`)));
      await b.shot(fileURLToPath(new URL('icing-pipes-6.png', SHOTS)));
      const bridge = ps.find((p) => p.t === 'X');
      await tapPiece(b, bridge.k);
      b.check('a bridge stays as it is', (await pieces(b)).find((p) => p.k === bridge.k).rot === 0);
      for (const p of ps.filter((q) => q.way === 0)) for (let n = tapsFor(p); n > 0; n--) await tapPiece(b, p.k);
      b.check('one way joined up: one cupcake iced, and the tray not done yet', await b.until(`document.querySelector('${ST}').dataset.iced === '1'`, 4000) >= 0 && (await data(b, 'won')) === '');
      await solve(b);
      b.check('both ways joined: both cupcakes iced', await won(b) >= 0 && (await data(b, 'iced')) === '2');
      await b.shot(fileURLToPath(new URL('icing-pipes-6-won.png', SHOTS)));
      b.check('the chosen level is remembered', (await b.ev(`localStorage.getItem('${KEY}level')`)) === '6');
    },
  },
  'icing-pipes-keeps': {
    about: 'Icing Pipes keeps how the pieces lie over a reload and a visit elsewhere, fits and plays on through a turn of the iPad, keeps the sticker when she leaves mid-celebration, and opens with broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY}level', '5'); localStorage.setItem('${KEY}p5', '{"i":3}')`);
      await b.open('?keeps#icing-pipes');
      await ready(b);
      const ps = await pieces(b), some = ps.slice(0, 3);
      for (const p of some) await tapPiece(b, p.k);
      const lie = JSON.stringify((await pieces(b)).map((p) => p.rot));
      await b.reload();
      await ready(b);
      b.check('the pieces lie as she left them after a reload', JSON.stringify((await pieces(b)).map((p) => p.rot)) === lie && (await data(b, 'puzzle')) === '3');
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'icing-pipes'`);
      await ready(b);
      b.check('and after a visit to the games', JSON.stringify((await pieces(b)).map((p) => p.rot)) === lie);
      // turned sideways, mid-game: it fits, and plays on
      await b.rotate();
      await b.settle(`[...document.querySelectorAll('${ST} .ip-board, ${ST} .ip-cake')].map((e) => Math.round(e.getBoundingClientRect().left))`);
      let f = await fits(b);
      b.check('turned sideways, the tray fits the screen and the pieces stay big', f.inside && f.cell >= 56, JSON.stringify(f));
      await solve(b);
      b.check('and the tray can be finished sideways', await won(b) >= 0);
      await b.rotate();
      // leaving between the win and the celebration: the sticker is kept, and only one
      await tap(b, '#game-icing-pipes .done .btn.primary');
      await b.until(`document.querySelector('${ST}').dataset.won === ''`, 3000);
      await ready(b);
      const s0 = await earned(b);
      await solve(b);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await pause(1500);
      await b.ev(`location.hash = 'icing-pipes'`);
      await ready(b);
      b.check('left mid-celebration: coming back, the tray is done and one sticker earned', await won(b, 3000) >= 0 && (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await b.reload();
      await ready(b);
      b.check('a finished tray reloads finished, and earns nothing more', await won(b, 3000) >= 0 && (await earned(b)) === s0 + 1);
      // every level and size fits, with pieces big enough for a finger
      const bad = [];
      for (const [w, h] of [[820, 1180], [1180, 820], [744, 1133], [1133, 744]]) {
        await b.device({ width: w, height: h });
        for (const n of [4, 5, 6]) {
          await level(b, n);
          await b.until(`document.querySelector('${ST}').dataset.level === '${n}'`, 3000);
          await b.settle(`[...document.querySelectorAll('${ST} .ip-board, ${ST} .ip-cake')].map((e) => Math.round(e.getBoundingClientRect().left))`);
          f = await fits(b);
          if (!f.inside || f.cell < 56) bad.push(`${w}x${h} level ${n}: ${JSON.stringify(f)}`);
        }
      }
      await b.device({ width: 820, height: 1180 });
      b.check('every level fits upright and sideways, on an iPad Air and mini, with pieces of 56 px or more', !bad.length, bad.join('; '));
      // broken saved data, key by key
      const broken = ['{oops', '"x"', '42', 'null', '[null]', '{"i":-5,"rots":[1,2,"x",null]}', '{"i":"3","rots":{}}', '{"i":2,"rots":[9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9],"won":true}', '{"i":1,"rots":[0,0,0],"won":true}'];
      const no = [];
      for (const v of broken) {
        await b.ev(`localStorage.clear(); ['level', 'p4', 'p5', 'p6'].forEach((k) => localStorage.setItem('${KEY}' + k, ${JSON.stringify(v)}));`);
        await b.open(`?broken=${encodeURIComponent(v)}#icing-pipes`);
        let ok = await ready(b) >= 0;
        for (const n of [4, 5, 6]) {
          if (!ok) break;
          await level(b, n);
          ok = await b.until(`document.querySelector('${ST}').dataset.level === '${n}' && document.querySelector('${ST} .ip-board').width > 0`, 3000) >= 0;
        }
        const errs = b.takeErrors();
        if (!ok || errs.length) no.push(`${v}: ${errs[0] || 'did not open'}`);
      }
      b.check(`broken saved data (${broken.length} kinds) still opens every level`, !no.length, no.join('; '));
    },
  },
};
