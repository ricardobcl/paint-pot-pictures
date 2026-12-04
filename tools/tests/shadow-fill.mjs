// Shadow Shapes (games/shadow-fill.js), played with fingers on an iPad.
const SF = '#game-shadow-fill';
const KEY = (k) => `paintpots:v2:game:shadow-fill:${k}`;
const READY = `!!document.querySelector('${SF} .sf-piece[data-tx]') && document.querySelector('${SF} .sf-board').width > 0`;
// Every piece: where it is, where its own slot is (both on screen), whether it's turned right, and whether it's in.
const PIECES = `(() => { const s = document.querySelector('${SF} .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('${SF} .sf-piece')].map((e) => { const r = e.getBoundingClientRect();
    return { i: +e.dataset.slot, x: r.left + r.width / 2, y: r.top + r.height / 2, tx: s.left + +e.dataset.tx, ty: s.top + +e.dataset.ty, ok: e.dataset.ok === '1', placed: e.dataset.placed === '1' }; }); })()`;
const LEFT = `+document.querySelector('${SF} .play-stage').dataset.left`;
const DONE = `!!document.querySelector('${SF} .done:not([hidden])')`;
const TOOL = (act) => `(() => { const e = document.querySelector('${SF} .sf-tools [data-act="${act}"]'); if (!e || e.closest('[hidden]') || e.hidden) return null;
  const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`;

async function open(b, hash) {
  await b.ev(`location.hash = ${JSON.stringify(hash)}`);
  await b.until(`!document.getElementById('game-shadow-fill')?.hidden && ${READY}`, 10000);
  await b.settle(PIECES);
}
// Drag the first piece still out to its slot with a finger; turn it (and flip it) with the buttons beside it if it
// needs that. True if it went in.
async function fitOne(b, pick = (list) => list.find((p) => !p.placed)) {
  await b.settle(PIECES);
  const pc = pick(await b.ev(PIECES));
  if (!pc) return false;
  await b.swipe([[pc.x, pc.y], [pc.tx, pc.ty]], 8);
  for (let k = 0; k < 18; k++) {
    await b.settle(PIECES, 1500);
    const now = (await b.ev(PIECES)).find((p) => p.i === pc.i);
    if (now.placed) return true;
    const t = await b.ev(TOOL(k === 8 ? 'flip' : 'turn'));
    if (!t) return false;
    await b.tap(t.x, t.y);
  }
  return false;
}
async function solve(b) {
  let n = 0;
  for (let i = 0; i < 9 && await fitOne(b); i++) n++;
  return n;
}

export default {
  'shadow-fill': {
    about: 'Shadow Shapes: a finger drags the pieces into the shadow, a wrong one goes back, the figure comes alive and joins the gallery, Next goes on',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?sf#shadow-fill');
      await b.until(READY, 10000);
      b.check('it opens on the easiest level, its button picked', await b.ev(`document.querySelector('${SF} .size[aria-checked="true"]')?.dataset.n === '1'`));
      await open(b, 'shadow-fill/house');
      // a wrong move: the walls dropped on the roof's place don't go in, and go back to the tray
      const [walls, roof] = await b.ev(PIECES);
      await b.swipe([[walls.x, walls.y], [roof.tx, roof.ty]], 8);
      await b.settle(PIECES);
      const back = (await b.ev(PIECES))[0];
      b.check('a piece dropped on the wrong part of the shadow stays out and goes back to the tray', !back.placed && Math.hypot(back.x - walls.x, back.y - walls.y) < 3 && (await b.ev(LEFT)) === 2,
        `moved ${Math.round(back.x - walls.x)},${Math.round(back.y - walls.y)}`);
      // a near miss still counts
      await b.swipe([[roof.x, roof.y], [roof.tx + 18, roof.ty - 14]], 8);
      await b.settle(PIECES);
      b.check('a piece dropped near its place snaps in', (await b.ev(PIECES))[1].placed && (await b.ev(LEFT)) === 1);
      const n = await solve(b);
      const done = await b.until(DONE, 5000) >= 0;
      b.check('the last piece fills the shadow: the figure comes alive and the well-done row shows', n === 1 && done && await b.ev(`!document.querySelector('${SF} .sf-figure').hidden`));
      b.check('the house joins the gallery, in colour', await b.ev(`document.querySelectorAll('${SF} .sf-thumb').length === 8 && document.querySelector('${SF} .sf-thumb[data-fig="house"]').getAttribute('aria-label') === 'House'`));
      b.check('the message names it', await b.ev(`document.querySelector('${SF} .done h3').textContent === "It's a house!"`));
      await b.until(`document.getElementById('fx').hidden`, 5000);
      const next = await b.at(`${SF} .done .btn.primary`);
      await b.tap(next.x, next.y);
      await b.until(`!(${DONE}) && ${READY} && document.querySelector('${SF} .play-stage').dataset.fig !== 'house'`, 5000);
      const fig = await b.ev(`document.querySelector('${SF} .play-stage').dataset.fig`);
      b.check('Next brings the next shadow', fig === 'ice-cream', fig);
      // a gallery figure can be played again
      await solve(b);
      await b.until(DONE, 5000);
      await b.until(`document.getElementById('fx').hidden`, 5000);
      const thumb = await b.at(`${SF} .sf-thumb[data-fig="house"]`);
      await b.tap(thumb.x, thumb.y);
      b.check('tapping a figure in the gallery plays it', await b.until(`document.querySelector('${SF} .play-stage').dataset.fig === 'house' && ${LEFT} === 2`, 5000) >= 0);
    },
  },
  'shadow-fill-levels': {
    about: 'Shadow Shapes: the middle level needs turning and the hardest needs turning and flipping, both can be won, and the level is remembered',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?sf#shadow-fill');
      await b.until(READY, 10000);
      const lvl = await b.at(`${SF} .size[data-n="2"]`);
      await b.tap(lvl.x, lvl.y);
      await b.until(`document.querySelector('${SF} .size[aria-checked="true"]')?.dataset.n === '2' && ${READY}`, 5000);
      await b.settle(PIECES);
      const list = await b.ev(PIECES);
      b.check('the middle level has 4 or 5 pieces, some turned the wrong way', list.length >= 4 && list.length <= 5 && list.some((p) => !p.ok), `${list.length} pieces, ${list.filter((p) => !p.ok).length} turned`);
      // the wrong way round, near its place: it waits there with a turn button, and turning it puts it in
      const wrong = list.find((p) => !p.ok);
      await b.swipe([[wrong.x, wrong.y], [wrong.tx, wrong.ty]], 8);
      await b.settle(PIECES);
      const waits = (await b.ev(PIECES)).find((p) => p.i === wrong.i);
      const turnBtn = await b.ev(TOOL('turn'));
      b.check('a piece turned the wrong way stays out where it was dropped, with a big turn button beside it', !waits.placed && Math.hypot(waits.x - wrong.tx, waits.y - wrong.ty) < 2 && !!turnBtn);
      const big = await b.at(`${SF} .sf-tools [data-act="turn"]`);
      b.check('the turn button is big enough for a small finger', big && big.w >= 56 && big.h >= 56, big && `${big.w} px`);
      let turns = 0;
      for (; turns < 8 && !(await b.ev(PIECES)).find((p) => p.i === wrong.i).placed; turns++) {
        const t = await b.ev(TOOL('turn'));
        if (!t) break;
        await b.tap(t.x, t.y);
        await b.settle(PIECES, 1500);
      }
      b.check('turned the right way, it goes in', (await b.ev(PIECES)).find((p) => p.i === wrong.i).placed, `${turns} turns`);
      b.check('the middle level can be won', (await solve(b)) >= 2 && await b.until(DONE, 5000) >= 0);
      // the hardest level: a tangram set, every piece turned; the parallelogram may need flipping
      await b.ev(`localStorage.setItem('${KEY('level')}', '3')`);
      await b.open('?again#shadow-fill/kitty');
      await b.until(READY, 10000);
      await b.settle(PIECES);
      const hard = await b.ev(PIECES);
      b.check('the hardest level is remembered, and has 7 pieces, turned', await b.ev(`document.querySelector('${SF} .size[aria-checked="true"]')?.dataset.n === '3'`) && hard.length === 7 && hard.filter((p) => !p.ok).length >= 5);
      const t0 = await b.at(`${SF} .sf-piece[data-ok="0"]`);
      await b.tap(t0.x, t0.y);
      b.check('the hardest level has a flip button too', !!(await b.ev(TOOL('flip'))) && !!(await b.ev(TOOL('turn'))));
      const n = await solve(b);
      b.check('the hardest level can be won', n === 7 && await b.until(DONE, 5000) >= 0, `${n} of 7 in`);
      await b.reload();
      await b.until(READY, 10000);
      b.check('after a reload the level stays, and the kitty is in the gallery', await b.ev(`document.querySelector('${SF} .size[aria-checked="true"]')?.dataset.n === '3' && JSON.parse(localStorage.getItem('${KEY('done')}'))[3].includes('kitty')`));
    },
  },
  'shadow-fill-keep': {
    about: 'Shadow Shapes keeps a half-filled shadow when she leaves, reloads or turns the iPad, survives a lost touch, and opens with junk in its storage',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?sf#shadow-fill/rocket');
      await b.until(READY, 10000);
      await fitOne(b);
      const one = async () => (await b.ev(PIECES)).filter((p) => p.placed).length;
      b.check('one piece in', (await one()) === 1);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await open(b, 'shadow-fill');
      b.check('leaving and coming back keeps the piece in', (await one()) === 1 && (await b.ev(`document.querySelector('${SF} .play-stage').dataset.fig`)) === 'rocket');
      await b.reload();
      await b.until(READY, 10000);
      await b.settle(PIECES);
      b.check('a reload keeps the piece in', (await one()) === 1 && (await b.ev(`document.querySelector('${SF} .play-stage').dataset.fig`)) === 'rocket');
      // turning the iPad: everything stays on screen, the piece in stays on its slot, and it can still be finished
      await b.rotate();
      await b.frames(3);
      await b.settle(PIECES);
      const turned = await b.ev(PIECES), vw = b.view.width, vh = b.view.height;
      const inView = turned.every((p) => p.x > 0 && p.y > 0 && p.x < vw && p.y < vh);
      const onSlot = turned.filter((p) => p.placed).every((p) => Math.hypot(p.x - p.tx, p.y - p.ty) < 2);
      b.check('turned sideways, the pieces stay on screen and the one in stays on its slot', inView && onSlot);
      // a finger whose lift was lost, then a real drag
      const st = await b.box('game-shadow-fill');
      const pc = (await b.ev(PIECES)).find((p) => !p.placed);
      await b.ev(`__pe('pointerdown', 4545, ${pc.x}, ${pc.y}, true, document.querySelector('${SF} .play-stage'))`);
      const n = await solve(b);
      b.check('after a lost touch, fingers still finish it', n === 2 && await b.until(DONE, 5000) >= 0 && await b.ev(`!document.querySelector('${SF} .held')`), `${n} more in; ${st.w} px wide`);
      await b.rotate();
      await b.frames(3);
      b.check('the finished figure fits the screen turned back', await b.ev(`(() => { const r = document.querySelector('${SF} .sf-figure').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight; })()`));
      // junk in every key
      const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"1":"house","2":[7],"fig":3,"slots":"x"}', '{"fig":"house","slots":[0,0,1,9,-1,"a",null]}'];
      const bad = [];
      for (const [i, val] of BROKEN.entries()) {
        await b.ev(`localStorage.clear(); ['level', 'done', 'cur', 'play'].forEach((k) => localStorage.setItem('paintpots:v2:game:shadow-fill:' + k, ${JSON.stringify(val)}))`);
        await b.open(`?junk=${i}#shadow-fill`);
        if (await b.until(READY, 5000) < 0) { bad.push(`${val}: doesn't open`); continue; }
        if (!(await fitOne(b))) bad.push(`${val}: can't play`);
        const errs = b.takeErrors();
        if (errs.length) bad.push(`${val}: ${errs[0]}`);
      }
      b.check(`with ${BROKEN.length} kinds of junk in its storage, it opens and plays`, !bad.length, bad.join('; '));
    },
  },
};
