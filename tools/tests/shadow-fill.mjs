// Shadow Shapes (games/shadow-fill.js), played with fingers on an iPad; and the figures' shapes, measured.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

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
// Drag the first piece still out to its slot with a finger; turn it (and flip it) with the buttons if it needs that. True if it went in.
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
const SHOTS = new URL('../out/', import.meta.url);
const shot = (b, name) => b.shot(fileURLToPath(new URL(`shadow-fill-${name}.png`, SHOTS)));
const FIG = `document.querySelector('${SF} .play-stage').dataset.fig`;
const IN = `[...document.querySelectorAll('${SF} .sf-piece')].filter((e) => e.dataset.placed === '1').length`;
// Tap a level's button, and wait for its figure
async function toLevel(b, n) {
  const l = await b.at(`${SF} .size[data-n="${n}"]`);
  await b.tap(l.x, l.y);
  await b.until(`document.querySelector('${SF} .size[aria-checked="true"]')?.dataset.n === '${n}' && ${READY}`, 5000);
  await b.settle(PIECES);
  return { fig: await b.ev(FIG), placed: await b.ev(IN) };
}

// ---------- the figures' shapes ----------
// Every figure, read from the game (between /*FIGS*/ and /*ENDFIGS*/).
const FIGS = (() => {
  const src = fs.readFileSync(new URL('../../games/shadow-fill.js', import.meta.url), 'utf8');
  return new Function(`${src.slice(src.indexOf('/*FIGS*/'), src.indexOf('/*ENDFIGS*/'))}\nreturn FIGS;`)();
})();
const NEAR = 0.01;   // units: closer than this counts as touching (a figure is about 6 units across, 60 to 100 px a unit)
// A part: a polygon, or a half circle with the angle its curve bulges towards (as the game draws it)
function partOf(q) {
  if (q.p) { const k = []; for (let i = 0; i < q.p.length; i += 2) k.push([q.p[i], q.p[i + 1]]); return { poly: k }; }
  const [cx, cy, r, deg] = q.semi;
  return { semi: { cx, cy, r, a: ((deg - 90) * Math.PI) / 180 } };
}
// Points round a part's outline, NEAR apart
function outline(s) {
  const out = [], line = (p, q) => { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / NEAR)); for (let i = 0; i < n; i++) out.push([p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n]); };
  if (s.poly) s.poly.forEach((p, i) => line(p, s.poly[(i + 1) % s.poly.length]));
  else {
    const { cx, cy, r, a } = s.semi, n = Math.ceil((Math.PI * r) / NEAR), at = (t) => [cx + r * Math.cos(t), cy + r * Math.sin(t)];
    for (let i = 0; i < n; i++) out.push(at(a - Math.PI / 2 + (i * Math.PI) / n));
    line(at(a + Math.PI / 2), at(a - Math.PI / 2));
  }
  return out;
}
// How far a point is from a part's outline: negative inside it
function dist(s, [x, y]) {
  if (s.poly) {
    const P = s.poly;
    let inside = false, d = Infinity;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], ex = P[j][0] - xi, ey = P[j][1] - yi, t = Math.max(0, Math.min(1, ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey)));
      if ((yi > y) !== (P[j][1] > y) && x < (ex * (y - yi)) / ey + xi) inside = !inside;
      d = Math.min(d, Math.hypot(x - xi - ex * t, y - yi - ey * t));
    }
    return inside ? -d : d;
  }
  const { cx, cy, r, a } = s.semi, ux = Math.cos(a), uy = Math.sin(a), dx = x - cx, dy = y - cy, along = dx * ux + dy * uy;
  if (along >= 0) return Math.max(Math.hypot(dx, dy) - r, -along);
  const c = Math.max(-r, Math.min(r, -dx * uy + dy * ux));
  return Math.hypot(dx + uy * c, dy - ux * c);
}
// What is wrong with how a figure's pieces meet. Two pieces that touch share an edge (at least half a unit of
// outline within NEAR of each other); or, where they touch only at a point, the pieces round that point close up, so
// the shadow doesn't narrow to the point. Every piece is joined to the rest along edges, and none overlap.
function joins(f) {
  const S = f.parts.map(partOf), B = S.map(outline), bad = [], edges = [];
  const covered = (p) => S.some((s) => dist(s, p) <= NEAR);
  for (let i = 0; i < S.length; i++) {
    for (let j = i + 1; j < S.length; j++) {
      if (B[i].some((p) => dist(S[j], p) < -0.05) || B[j].some((p) => dist(S[i], p) < -0.05)) bad.push(`pieces ${i} and ${j} overlap`);
      const near = B[i].filter((p) => Math.abs(dist(S[j], p)) <= NEAR);
      if (!near.length) continue;
      if (near.length * NEAR >= 0.5) { edges.push([i, j]); continue; }
      // only at a point (or two): round each, is the shadow one piece, or two meeting there?
      const spots = near.filter((p, k) => !k || Math.hypot(p[0] - near[k - 1][0], p[1] - near[k - 1][1]) > 0.1);
      for (const [x, y] of spots) {
        const N = 360, on = Array.from({ length: N }, (_, k) => covered([x + 0.1 * Math.cos((2 * Math.PI * k) / N), y + 0.1 * Math.sin((2 * Math.PI * k) / N)]));
        if (on.filter((v, k) => v && !on[(k + N - 1) % N]).length > 1) bad.push(`pieces ${i} and ${j} touch only at ${x.toFixed(1)}, ${y.toFixed(1)}`);
      }
    }
  }
  const joined = new Set([0]);
  for (let grew = true; grew;) { grew = false; edges.forEach(([p, q]) => { if (joined.has(p) !== joined.has(q)) { joined.add(p); joined.add(q); grew = true; } }); }
  if (joined.size < S.length) bad.push(`pieces ${[...S.keys()].filter((i) => !joined.has(i)).join(', ')} not joined to the rest along an edge`);
  return bad;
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
      b.check('a piece turned the wrong way stays out where it was dropped, with a big turn button', !waits.placed && Math.hypot(waits.x - wrong.tx, waits.y - wrong.ty) < 2 && !!turnBtn);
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
      await b.until(`document.getElementById('fx').hidden`, 5000);
      await shot(b, 'kitty-done');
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
  'shadow-fill-figures': {
    about: 'Shadow Shapes: in every figure the pieces meet along edges, never only at a corner, and none overlap; the redrawn figures can be played',
    quick: true,
    async run(b) {
      const bad = FIGS.flatMap((f) => joins(f).map((x) => `${f.id}: ${x}`));
      b.check(`in all ${FIGS.length} figures no two pieces touch only at a point, and every piece is joined along an edge`, !bad.length, bad.join('; '));
      // a check of the check: the kitty as it was, with its head and its tail each on a corner
      const old = { parts: [{ p: [2, 1, 3, 2, 2, 3, 1, 2] }, { p: [1, 2, 2, 1, 1, 0] }, { p: [3, 2, 2, 1, 3, 0] }, { p: [2, 3, 2, 7, 4, 5] }, { p: [2, 7, 6, 7, 4, 5] },
        { p: [0, 7, 2, 7, 2, 5] }, { p: [6, 7, 7, 6, 9, 6, 8, 7] }] };
      const oldBad = joins(old);
      b.check('the old kitty fails it, at its neck and its tail', oldBad.some((x) => x.includes('2.0, 3.0')) && oldBad.some((x) => x.includes('6.0, 7.0')), oldBad.join('; '));
      // the redrawn figures, as shadows, and two of them played to the end
      await b.ipad();
      await b.open('?figs#shadow-fill');
      await b.until(READY, 10000);
      for (const id of ['kitty', 'duck', 'rabbit', 'tulip', 'fish']) {
        await open(b, `shadow-fill/${id}`);
        await shot(b, id);
      }
      const n = await solve(b);
      b.check('the new fish can be filled', n === 2 && await b.until(DONE, 5000) >= 0, `${n} of 2 in`);
      await b.until(`document.getElementById('fx').hidden`, 5000);
      await shot(b, 'fish-done');
      await open(b, 'shadow-fill/tulip');
      const m = await solve(b);
      b.check('the new tulip can be filled', m === 5 && await b.until(DONE, 5000) >= 0, `${m} of 5 in`);
      await b.until(`document.getElementById('fx').hidden`, 5000);
      await shot(b, 'tulip-done');
    },
  },
  'shadow-fill-switch': {
    about: "Shadow Shapes keeps each level's figure in progress: changing level and back finds it as she left it, after a reload too; older saves load safely",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('level')}', '2'); localStorage.setItem('${KEY('cur')}', '{"2":"castle"}')`);
      await b.open('?sw#shadow-fill');
      await b.until(READY, 10000);
      await fitOne(b);
      await fitOne(b);
      b.check('two pieces into the castle', (await b.ev(IN)) === 2);
      let at = await toLevel(b, 1);
      b.check('the easiest level opens its own figure', at.fig === 'house' && at.placed === 0, JSON.stringify(at));
      await fitOne(b);
      at = await toLevel(b, 2);
      b.check('back to the middle level, the castle is there with its two pieces in', at.fig === 'castle' && at.placed === 2 && (await b.ev(LEFT)) === 3, JSON.stringify(at));
      at = await toLevel(b, 1);
      b.check('and back again, the house has its piece in', at.fig === 'house' && at.placed === 1, JSON.stringify(at));
      await b.reload();
      await b.until(READY, 10000);
      await b.settle(PIECES);
      at = { fig: await b.ev(FIG), placed: await b.ev(IN) };
      const after = await toLevel(b, 2);
      b.check('after a reload, both are still there', at.fig === 'house' && at.placed === 1 && after.fig === 'castle' && after.placed === 2, `${JSON.stringify(at)}, ${JSON.stringify(after)}`);
      // finished, a level goes on to its next figure
      await solve(b);
      await b.until(DONE, 5000);
      await b.until(`document.getElementById('fx').hidden`, 5000);
      await toLevel(b, 1);
      at = await toLevel(b, 2);
      b.check('a figure finished, changing level and back brings the next one', at.fig === 'butterfly' && at.placed === 0, JSON.stringify(at));
      // saves from before: one figure in progress, for whichever level; and one in a shape since redrawn
      const older = [
        ['{"fig":"castle","slots":[0,1]}', 2, 'castle', 2],
        ['{"fig":"kitty","slots":[0,1,2]}', 3, 'kitty', 0],
        ['{"3":{"fig":"kitty","v":2,"slots":[0,3]},"1":{"fig":"cat","v":1,"slots":[0]}}', 3, 'kitty', 2],
        ['{"3":{"fig":"kitty","slots":[0,3]},"2":{"fig":"house","v":1,"slots":[0]}}', 3, 'kitty', 0],
      ];
      const wrong = [];
      for (const [play, lvl, fig, n] of older) {
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('level')}', '${lvl}'); localStorage.setItem('${KEY('cur')}', '{"${lvl}":"${fig}"}'); localStorage.setItem('${KEY('play')}', ${JSON.stringify(play)})`);
        await b.open(`?older=${encodeURIComponent(play)}#shadow-fill`);
        if (await b.until(READY, 5000) < 0) { wrong.push(`${play}: doesn't open`); continue; }
        await b.settle(PIECES);
        const got = { fig: await b.ev(FIG), placed: await b.ev(IN) }, errs = b.takeErrors();
        if (got.fig !== fig || got.placed !== n || errs.length) wrong.push(`${play}: ${JSON.stringify(got)} ${errs[0] || ''}`);
      }
      b.check(`older saves (${older.length} kinds) load: as they were, or afresh for a redrawn figure`, !wrong.length, wrong.join('; '));
    },
  },
  'shadow-fill-turn': {
    about: 'Shadow Shapes through the iPad turning: pieces in stay in, one waiting on its slot waits there, the tray keeps its pieces and their turns, and one in her hand stays in her hand',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('level')}', '2')`);
      await b.open('?turn#shadow-fill/castle');
      await b.until(READY, 10000);
      await fitOne(b, (list) => list.find((p) => !p.placed && p.ok) || list.find((p) => !p.placed));
      // one dropped on its slot turned the wrong way: it waits there
      let list = await b.ev(PIECES);
      const wait = list.find((p) => !p.placed && !p.ok);
      await b.swipe([[wait.x, wait.y], [wait.tx, wait.ty]], 8);
      await b.settle(PIECES);
      // one turned in the tray, and later one in her hand: the two in the tray farthest apart, as a piece turned where it
      // lies can stick out over the one beside it
      list = await b.ev(PIECES);
      const loose = list.filter((p) => !p.placed && p.i !== wait.i), far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
      const [tray, other] = loose.flatMap((p) => loose.map((q) => [p, q])).sort(([p, q], [r, s]) => far(r, s) - far(p, q))[0];
      await b.tap(tray.x, tray.y);
      await b.settle(PIECES);
      const t = await b.ev(TOOL('turn'));
      if (t) await b.tap(t.x, t.y);
      await b.settle(PIECES);
      const hand = (await b.ev(PIECES)).find((p) => p.i === other.i);
      const TURNS = `Object.fromEntries([...document.querySelectorAll('${SF} .sf-piece')].map((e) => [e.dataset.slot, e.dataset.turn]))`;
      const STAGE = `(() => { const r = document.querySelector('${SF} .play-stage').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`;
      const HELD = `(() => { const e = document.querySelector('${SF} .sf-piece.held'); return e ? +e.dataset.slot : -1; })()`;
      const turns0 = await b.ev(TURNS), st0 = await b.ev(STAGE);
      await b.fingers('touchStart', [[hand.x, hand.y]]);
      const lift = [hand.x + (st0.x + st0.w / 2 - hand.x) * 0.5, hand.y - 60];
      for (let k = 1; k <= 6; k++) await b.fingers('touchMove', [[hand.x + ((lift[0] - hand.x) * k) / 6, hand.y + ((lift[1] - hand.y) * k) / 6]]);
      await b.frames(2);
      const held0 = (await b.ev(PIECES)).find((p) => p.i === hand.i);
      const where = (p, st) => [(p.x - st.x) / st.w, (p.y - st.y) / st.h];
      await shot(b, 'turn-before');
      for (const [k, name] of [[1, 'sideways'], [2, 'upright again']]) {
        await b.rotate();
        await b.frames(3);
        await b.settle(PIECES);
        await shot(b, `turn-${k}`);
        const now = await b.ev(PIECES), st = await b.ev(STAGE), board = await b.ev(`(() => { const r = document.querySelector('${SF} .sf-board').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`);
        const p = (i) => now.find((q) => q.i === i), turns = await b.ev(TURNS);
        const inPlace = now.filter((q) => q.placed).every((q) => Math.hypot(q.x - q.tx, q.y - q.ty) < 2) && now.filter((q) => q.placed).length === 1;
        const waits = !p(wait.i).placed && Math.hypot(p(wait.i).x - p(wait.i).tx, p(wait.i).y - p(wait.i).ty) < 2;
        const offBoard = (q) => q.x < board.x || q.x > board.x + board.w || q.y < board.y || q.y > board.y + board.h;
        const trayOk = now.filter((q) => !q.placed && q.i !== wait.i && q.i !== hand.i).every((q) => offBoard(q) && q.x > st.x && q.x < st.x + st.w && q.y > st.y && q.y < st.y + st.h);
        const [hx, hy] = where(p(hand.i), st), [ox, oy] = where(held0, st0);
        b.check(`turned ${name}: the piece in stays in, and the one dropped turned wrong still waits on its slot`, inPlace && waits);
        b.check(`turned ${name}: the tray's pieces are in the tray, on screen, each turned as it was`, trayOk && JSON.stringify(turns) === JSON.stringify(turns0), `${JSON.stringify(turns0)} -> ${JSON.stringify(turns)}`);
        b.check(`turned ${name}: the piece in her hand is still in her hand, at the same place on the stage`, (await b.ev(HELD)) === hand.i && Math.abs(hx - ox) < 0.02 && Math.abs(hy - oy) < 0.02,
          `at ${hx.toFixed(3)}, ${hy.toFixed(3)}, was ${ox.toFixed(3)}, ${oy.toFixed(3)}`);
      }
      // the finger carries on, and lets go on the piece's place: it goes in, or waits there to be turned
      const goal = (await b.ev(PIECES)).find((q) => q.i === hand.i);
      for (let k = 1; k <= 8; k++) await b.fingers('touchMove', [[lift[0] + ((goal.tx - lift[0]) * k) / 8, lift[1] + ((goal.ty - lift[1]) * k) / 8]]);
      await b.frames(2);
      await b.fingers('touchEnd');
      await b.settle(PIECES);
      const end = (await b.ev(PIECES)).find((q) => q.i === hand.i);
      b.check('the finger carries the piece on to its place after the turns', Math.hypot(end.x - end.tx, end.y - end.ty) < 2 && (await b.ev(HELD)) < 0, `${Math.round(end.x - end.tx)}, ${Math.round(end.y - end.ty)} from it`);
    },
  },
  'shadow-fill-leave': {
    about: 'Shadow Shapes left just as the last piece goes in, or while the figure comes to life: back again it\'s finished, with a way on and one sticker; a save with every piece in opens a figure to play',
    quick: true,
    async run(b) {
      await b.ipad();
      const book = () => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'shadow-fill').length`);
      const house = async (slots, tag) => {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('play')}', '${JSON.stringify({ 1: { fig: 'house', v: 1, slots } })}')`);
        await b.open(`?${tag}#shadow-fill`);
        await b.until(READY, 10000);
        await b.settle(PIECES);
      };
      for (const wait of [80, 900]) {
        await house([0], `leave${wait}`);
        const pc = (await b.ev(PIECES)).find((p) => !p.placed);
        await b.swipe([[pc.x, pc.y], [pc.tx, pc.ty]], 6);
        await new Promise((r) => setTimeout(r, wait));
        const early = (await b.ev(LEFT)) === 0 && !(await b.ev(DONE));
        await b.ev(`location.hash = ''`);
        await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
        const kept = await book();
        await b.ev(`location.hash = 'shadow-fill'`);
        const done = await b.until(DONE, 5000) >= 0;
        await new Promise((r) => setTimeout(r, 1300));
        const on = await b.ev(`(() => { const f = document.querySelector('${SF} .sf-figure'); return !document.querySelector('${SF} .sf-gallery').hidden && !f.hidden && f.classList.contains('alive') && getComputedStyle(f).opacity === '1' && [...document.querySelectorAll('${SF} .sf-piece')].every((e) => e.hidden); })()`);
        b.check(`left ${wait} ms after the last piece: the sticker is hers, and back again the house is finished, with no other sticker`, early && kept === 1 && done && on && await book() === 1, `early ${early}, ${kept}, done ${done}, all shown ${on}, ${await book()}`);
        await b.ev(`document.querySelector('${SF} .done .btn.primary').click()`);
        await b.settle(PIECES);
        b.check('and the way on opens the next figure', (await b.ev(LEFT)) > 0 && (await b.ev(FIG)) !== 'house' && !(await b.ev(DONE)), await b.ev(FIG));
      }
      await house([0, 1], 'full');
      b.check('a save with every piece in opens the next figure, to play', (await b.ev(LEFT)) > 0 && (await b.ev(FIG)) !== 'house', await b.ev(FIG));
    },
  },
  'shadow-fill-buttons': {
    about: 'Shadow Shapes at 5 and 7 pieces on an iPad mini, both ways up: the turn and flip buttons never sit on another piece, whichever is picked, turned or waiting on its place, and stay on the stage, off its bottom corners',
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await b.open('');
      // What the buttons cover: for each loose piece but the picked one, how many points of the buttons (5 px apart) lie
      // on its paint; and whether they're on the stage and off its bottom corners. null if they're not showing.
      const COVER = `(() => { const t = document.querySelector('${SF} .sf-tools'); if (t.hidden) return null;
        t.getAnimations({ subtree: true }).forEach((m) => m.finish());   // where they rest, not mid-wiggle
        const st = document.querySelector('${SF} .play-stage').getBoundingClientRect(), at = [...t.querySelectorAll('button')].filter((e) => !e.hidden).map((e) => e.getBoundingClientRect());
        const on = [...document.querySelectorAll('${SF} .sf-piece:not(.sf-in):not(.sf-sel)')].map((e) => { const D = e.offsetWidth, m = new DOMMatrix(getComputedStyle(e).transform).inverse(), k = e.width / D;
          const px = e.getContext('2d').getImageData(0, 0, e.width, e.height).data; let n = 0;
          at.forEach((r) => { for (let x = r.left + 3; x < r.right; x += 5) for (let y = r.top + 3; y < r.bottom; y += 5) {
            if (Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) > r.width / 2) continue;
            const p = m.transformPoint(new DOMPoint(x - st.left - D / 2, y - st.top - D / 2)), u = Math.floor((p.x + D / 2) * k), v = Math.floor((p.y + D / 2) * k);
            if (u >= 0 && v >= 0 && u < e.width && v < e.height && px[(v * e.width + u) * 4 + 3] > 60) n++; } });
          return n; });
        const ok = at.every((r) => r.left >= st.left && r.right <= st.right && r.top >= st.top && r.bottom <= st.bottom && !(r.bottom > st.bottom - 90 && (r.left < st.left + 90 || r.right > st.right - 90)));
        return { n: at.length, covered: on.reduce((a, c) => a + c, 0), ok }; })()`;
      const bad = [];
      let looks = 0;
      const look = async (what) => { await b.settle(PIECES); const c = await b.ev(COVER); looks++; if (!c || c.covered || !c.ok) bad.push(`${what}: ${JSON.stringify(c)}`); };
      const picked = ['kitty', 'big-rocket', 'castle'].map((id) => FIGS.find((f) => f.id === id));
      for (const [k, f] of picked.entries()) {
        const way = k % 2 ? 'sideways' : 'upright';
        await b.device({ mobile: true, width: k % 2 ? 1133 : 744, height: k % 2 ? 744 : 1133 });
        await b.open(`?b=${f.id}#shadow-fill/${f.id}`);
        await b.until(READY, 10000);
        await b.settle(PIECES);
        const n = (await b.ev(PIECES)).length;
        for (let i = 0; i < n; i++) {
          let p = (await b.ev(PIECES)).find((q) => q.i === i);
          if (p.placed) continue;
          await b.tap(p.x, p.y);
          await look(`${f.id} ${way}, piece ${i} picked`);
          // turned where it lies, a corner of it reaches further
          const t = await b.ev(TOOL('turn'));
          if (t) { await b.tap(t.x, t.y); await look(`${f.id} ${way}, piece ${i} turned`); }
        }
        // two left waiting on their places the wrong way round, another picked
        const wait = (await b.ev(PIECES)).filter((q) => !q.placed && !q.ok).slice(0, 2);
        for (const p of wait) { await b.swipe([[p.x, p.y], [p.tx, p.ty]], 5); await look(`${f.id} ${way}, piece ${p.i} waiting on its place`); }
        const next = (await b.ev(PIECES)).find((q) => !q.placed && !wait.some((p) => p.i === q.i));
        if (next) { await b.tap(next.x, next.y); await look(`${f.id} ${way}, with ${wait.length} waiting, piece ${next.i} picked`); }
        if (k < 2) await shot(b, `buttons-${way}`);
      }
      b.check(`in ${looks} looks at ${picked.length} figures, the buttons cover no other piece, on the stage and off its bottom corners`, !bad.length, `${bad.length} bad: ${bad.slice(0, 6).join('; ')}`);
    },
  },
};
