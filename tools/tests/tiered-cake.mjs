// Tiered Cake: the stage says which loose piece is right next (data-next), and each piece where it stands (its
// bottom middle, data-ax/ay, in the stage's pixels); the tests tap and drag them with a finger.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'paintpots:v2:game:tiered-cake:';
const ST = `document.querySelector('#game-tiered-cake .play-stage')`;
const data = (b, k) => b.ev(`${ST}?.dataset.${k}`);
const isPhase = (p) => `${ST}?.dataset.phase === '${p}'`;
const play = (b, ms = 10000) => b.until(isPhase('play'), ms);
let opened = 0;
async function start(b, saved = {}) {
  await b.ipad();
  await b.open('');
  await b.ev(`localStorage.clear(); ${Object.entries(saved).map(([k, v]) => `localStorage.setItem('${KEY}${k}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?tc${++opened}#tiered-cake`);
}
// Piece i: its middle on the screen, and its bottom middle on the stage.
const piece = (b, i) => b.ev(`(() => { const e = document.querySelector('#game-tiered-cake .tc-piece[data-i="${i}"]'), r = e.getBoundingClientRect(), s = ${ST}.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, ax: +e.dataset.ax, ay: +e.dataset.ay, sx: s.left, sy: s.top, placed: e.dataset.placed === '1' }; })()`);
const loose = (b) => b.ev(`[...document.querySelectorAll('#game-tiered-cake .tc-piece[data-placed="0"]')].map((e) => +e.dataset.i)`);
const placed = (b) => b.ev(`document.querySelectorAll('#game-tiered-cake .tc-piece[data-placed="1"]').length`);
async function tapPiece(b, i) { const p = await piece(b, i); await b.tap(p.x, p.y); }
// Tap the right next piece, and wait for the move to finish.
async function right(b) {
  const i = +(await data(b, 'next')), k = await placed(b);
  await tapPiece(b, i);
  return b.until(`document.querySelectorAll('#game-tiered-cake .tc-piece[data-placed="1"]').length === ${k + 1} && (${isPhase('play')} || ${isPhase('won')})`, 5000);
}
// Tap a loose piece that is not the right one: it goes, wobbles, and comes back.
async function wrong(b) {
  const nx = +(await data(b, 'next')), i = (await loose(b)).find((x) => x !== nx), k = await placed(b);
  await tapPiece(b, i);
  const went = await b.until(isPhase('move'), 1500) >= 0;
  const back = await b.until(`${isPhase('play')} && document.querySelectorAll('#game-tiered-cake .tc-piece[data-placed="1"]').length === ${k}`, 5000) >= 0;
  return went && back;
}
const job = (b) => data(b, 'job');
const INSIDE = `(() => { const s = ${ST}.getBoundingClientRect();
  return [...document.querySelectorAll('#game-tiered-cake .tc-piece:not([hidden]), #game-tiered-cake .tc-stand:not([hidden]), #game-tiered-cake .tc-jar:not([hidden])')].every((e) => {
    const r = e.getBoundingClientRect(); return r.left >= s.left - 2 && r.right <= s.right + 2 && r.top >= s.top - 2 && r.bottom <= s.bottom + 2; }); })()`;
const PLACES = `[...document.querySelectorAll('#game-tiered-cake .tc-piece')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); }).join(' ')`;
const SIX = [{ kind: 'stack', n: 7, order: [3, 0, 6, 2, 5, 1, 4], colors: [0, 1, 2, 3, 4, 5, 6] }, { kind: 'middle', order: [2, 0, 1], colors: [0, 1, 2, 3, 4] },
  { kind: 'line', n: 5, order: [2, 4, 0, 3, 1], looks: [{ me: true }, { dress: 'tutu', dc: 3, hc: 2, sc: 1 }, { dress: 'mermaid', dc: 6, hc: 5, sc: 3 }, { dress: 'stars', dc: 8, hc: 0, sc: 4 }, { dress: 'puffy', dc: 1, hc: 7, sc: 2 }] },
  { kind: 'insert', n: 7, miss: 3, colors: [6, 5, 4, 3, 2, 1, 0] }, { kind: 'measure', len: 5 }];

export default {
  'tiered-cake': {
    about: 'Tiered Cake at 4: three layers stacked biggest first (a wrong one wobbles back), three princesses lined up tallest first, and the round ends',
    quick: true,
    async run(b) {
      await start(b);
      b.check('the easiest level first: three layers waiting on the shelves', await play(b) >= 0 && (await job(b)) === '0' && (await data(b, 'kind')) === 'stack'
        && (await loose(b)).length === 3 && (await b.ev(`document.querySelector('#game-tiered-cake .size[aria-checked="true"]').dataset.n`)) === '4');
      b.check('a layer out of order goes on, wobbles, and slides back to its shelf', await wrong(b));
      b.check('the biggest goes on the stand and stays', await right(b) >= 0 && (await data(b, 'k')) === '1');
      // the next one dragged onto the cake
      const i = +(await data(b, 'next')), p = await piece(b, i), [sx, sy] = (await data(b, 'stand')).split(',').map(Number);
      await b.swipe([[p.x, p.y], [p.sx + sx, p.sy + sy - 120]], 10);
      b.check('dragged onto the cake, the next one stays too', await b.until(`${ST}.dataset.k === '2' && ${isPhase('play')}`, 4000) >= 0);
      await right(b);
      b.check('three layers: the cake is done, and then the princesses', await b.until(`${ST}.dataset.job === '1' && ${isPhase('play')}`, 15000) >= 0 && (await data(b, 'kind')) === 'line');
      b.check('three princesses waiting', (await b.ev(`document.querySelectorAll('#game-tiered-cake .tc-princess').length`)) === 3);
      b.check('a shorter one first giggles and goes back', await wrong(b));
      const t = +(await data(b, 'next')), q = await piece(b, t);
      await b.swipe([[q.x, q.y], [q.x + 30, q.sy + q.ay + 260]], 10);
      b.check('the tallest dragged down takes the first place', await b.until(`${ST}.dataset.k === '1' && ${isPhase('play')}`, 4000) >= 0);
      await right(b);
      await right(b);
      b.check('all three in a line: a photo, and the last cake', await b.until(`${ST}.dataset.job === '2' && ${isPhase('play')}`, 15000) >= 0);
      for (let k = 0; k < 3; k++) await right(b);
      b.check('the round ends with the well-done row', await b.until(`${isPhase('done')} && !document.querySelector('#game-tiered-cake .done').hidden`, 15000) >= 0
        && (await b.ev(`document.querySelectorAll('#game-tiered-cake .tc-tok.on').length`)) === 3);
      const again = await b.at('#game-tiered-cake .done .btn.primary');
      await b.tap(again.x, again.y);
      b.check('play again: a new round', await play(b) >= 0 && (await job(b)) === '0' && (await data(b, 'k')) === '0');
    },
  },
  'tiered-cake-levels': {
    about: 'Tiered Cake: five layers at 5, and at 6+ seven layers, the middle-sized one, five princesses, a forgotten layer slotted in, and the table measured in cookies',
    quick: true,
    async run(b) {
      await start(b, { level: 5 });
      b.check('5: five layers', await play(b) >= 0 && (await loose(b)).length === 5);
      await right(b);
      await b.reload();
      b.check('a reload keeps the level and the layer on the cake', await play(b) >= 0 && (await loose(b)).length === 4 && (await data(b, 'k')) === '1'
        && (await b.ev(`document.querySelector('#game-tiered-cake .size[aria-checked="true"]').dataset.n`)) === '5');
      await start(b, { level: 6, round: { level: 6, i: 0, k: 5, tasks: SIX } });
      await play(b);
      b.check('6+: seven layers, five on already', (await b.ev(`document.querySelectorAll('#game-tiered-cake .tc-tier').length`)) === 7 && (await placed(b)) === 5);
      b.check('the sixth out of order wobbles back', await wrong(b));
      await right(b);
      await right(b);
      b.check('seven layers make the cake, then the middle-sized one', await b.until(`${ST}.dataset.job === '1' && ${isPhase('play')}`, 15000) >= 0 && (await data(b, 'kind')) === 'middle');
      const big = await b.ev(`+document.querySelector('#game-tiered-cake .tc-tier[data-size="big"]').dataset.i`);
      await tapPiece(b, big);
      b.check('the too-big one wobbles back', await b.until(isPhase('move'), 1500) >= 0 && await b.until(`${isPhase('play')} && document.querySelectorAll('#game-tiered-cake .tc-piece[data-placed="1"]').length === 2`, 5000) >= 0);
      await right(b);
      b.check('the middle-sized one goes in the middle, and then five princesses', await b.until(`${ST}.dataset.job === '2' && ${isPhase('play')}`, 15000) >= 0
        && (await b.ev(`document.querySelectorAll('#game-tiered-cake .tc-princess').length`)) === 5);
      for (let k = 0; k < 5; k++) await right(b);
      b.check('then a cake with a forgotten layer', await b.until(`${ST}.dataset.job === '3' && ${isPhase('play')}`, 15000) >= 0 && (await placed(b)) === 6);
      // dragged to the top: not there
      const m = +(await data(b, 'next')), [sx, sy] = (await data(b, 'stand')).split(',').map(Number), h = +(await data(b, 'h'));
      const dropAt = async (slot) => {
        const p = await piece(b, m), dy = p.ay - (p.y - p.sy), endY = sy - slot * h + 0.3 * h - dy;
        await b.swipe([[p.x, p.y], [p.sx + sx + 30, p.sy + endY - 60], [p.sx + sx, p.sy + endY]], 8);
      };
      await dropAt(6);
      b.check('dropped on the top: not there, it wobbles out', await b.until(isPhase('move'), 1500) >= 0 && await b.until(`${isPhase('play')} && document.querySelectorAll('#game-tiered-cake .tc-piece[data-placed="1"]').length === 6`, 5000) >= 0);
      await dropAt(3);
      b.check('dropped between the right two layers: it slides in', await b.until(`${ST}.dataset.job === '4'`, 15000) >= 0);
      b.check('then the table to measure', await play(b) >= 0 && (await data(b, 'kind')) === 'measure');
      const [jx, jy] = (await data(b, 'jar')).split(',').map(Number), s0 = await piece(b, 0);
      for (let k = 0; k < 5; k++) { await b.tap(s0.sx + jx, s0.sy + jy); await b.until(`${ST}.dataset.k === '${k + 1}'`, 2000); }
      b.check('five cookies along it: measured, counted, and the round ends', await b.until(`document.querySelectorAll('#game-tiered-cake .tc-tag').length === 5`, 8000) >= 0
        && await b.until(`${isPhase('done')} && !document.querySelector('#game-tiered-cake .done').hidden`, 15000) >= 0);
    },
  },
  'tiered-cake-robust': {
    about: 'Tiered Cake: leaving mid-cake and coming back, turning the iPad, a lost finger mid-drag, and junk in its storage',
    quick: true,
    async run(b) {
      await start(b, { level: 5 });
      await play(b);
      await right(b);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      await b.ev(`location.hash = 'tiered-cake'`);
      b.check('coming back: the same cake, one layer on', await play(b, 4000) >= 0 && (await placed(b)) === 1 && (await data(b, 'k')) === '1');
      await b.rotate();
      await b.settle(PLACES);
      b.check('turned sideways, everything is inside the play area', await b.ev(INSIDE));
      b.check('and the next layer still goes on', await right(b) >= 0 && (await data(b, 'k')) === '2');
      // a finger that drags a layer and never lifts, then a new finger
      const i = +(await data(b, 'next')), p = await piece(b, i);
      await b.ev(`__pe('pointerdown', 91, ${p.x}, ${p.y}, true, ${ST}); __pe('pointermove', 91, ${p.x + 40}, ${p.y + 60}, true, ${ST})`);
      await sleep(100);
      await b.rotate();
      await b.settle(PLACES);
      b.check('turned back upright mid-drag, everything is inside', await b.ev(INSIDE));
      b.check('a lost finger is let go: the next tap still puts the layer on', await right(b) >= 0 && (await data(b, 'k')) === '3');
      // the line-up sideways
      await start(b, { level: 6, round: { level: 6, i: 2, k: 1, tasks: SIX } });
      await play(b);
      b.check('five princesses fit upright', await b.ev(INSIDE));
      await b.rotate();
      await b.settle(PLACES);
      b.check('and sideways', await b.ev(INSIDE));
      await b.rotate();
      const JUNK = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"level":4,"tasks":[],"i":0}', '{"level":4,"i":1,"k":2,"tasks":[1,2,3]}',
        '{"level":4,"i":0,"k":0,"tasks":[{"kind":"stack","n":3,"order":[0,0,1],"colors":[0,1,2]},{},{}]}', '{"level":6,"i":3,"k":0,"tasks":[{"kind":"insert","n":7,"miss":9}]}'];
      const bad = [];
      for (const [k, v] of JUNK.entries()) {
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}round', ${JSON.stringify(v)}); localStorage.setItem('${KEY}level', ${JSON.stringify(v)})`);
        await b.open(`?junk=${k}#tiered-cake`);
        const ok = await play(b) >= 0 && (await job(b)) === '0' && (await loose(b)).length === 3;
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v} ${errs[0] || ''}`);
      }
      b.check(`junk in its storage (${JUNK.length} kinds) starts a fresh round`, !bad.length, bad.join('  '));
    },
  },
};
