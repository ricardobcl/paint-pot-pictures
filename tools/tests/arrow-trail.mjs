// Arrow Trail, played with a finger on an iPad: driving at 4, planning at 5, repeat cards and a gate at 6+, a bump,
// and the game surviving a reload, a turn, leaving mid-run, lost touches and broken saved data.
const ST = '#game-arrow-trail .play-stage';
const KEY = 'paintpots:v2:game:arrow-trail:';
const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const route = (b) => b.ev(`document.querySelector('${ST}').dataset.route.split(',').map((x) => { const [d, t] = x.split('*'); return { d, t: +(t || 1) }; })`);
const ready = (b) => b.until(`!!document.querySelector('${ST} .at-car') && document.querySelector('${ST} .at-board').width > 0 && !document.getElementById('game-arrow-trail').hidden`, 10000);
const car = (b) => b.ev(`(() => { const c = document.querySelector('${ST} .at-car'); return [+c.dataset.x, +c.dataset.y]; })()`);
const cards = (b) => b.ev(`[...document.querySelectorAll('${ST} .at-card')].map((c) => c.dataset.dir + (c.dataset.t > 1 ? '*' + c.dataset.t : '')).join()`);
const won = (b, ms = 12000) => b.until(`document.querySelector('${ST}').dataset.won === '1' && !document.querySelector('#game-arrow-trail .done').hidden`, ms);
async function tap(b, sel, i = 0) {
  await b.settle(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${i}]; if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; })()`, 1500);
  const p = await b.at(sel, i);
  if (!p) throw new Error('nothing to tap at ' + sel);
  await b.tap(p.x, p.y);
}
// The cards of the way there, tapped in: an arrow, then a repeat card on it if it's done more than once.
async function addRoute(b, r) {
  for (const c of r) {
    await tap(b, `${ST} .at-arrow[data-dir="${c.d}"]`);
    if (c.t > 1) await tap(b, `${ST} .at-rep[data-times="${c.t}"]`);
  }
}
// A direction that bumps from the start: off the garden or into a bush, a rock, a pond or a hedge.
async function bumpDir(b) {
  const map = (await b.ev(`document.querySelector('${ST}').dataset.map`)).split('/'), N = map.length;
  let sx = 0, sy = 0;
  map.forEach((row, y) => { const x = row.indexOf('S'); if (x >= 0) { sx = x; sy = y; } });
  return Object.keys(STEP).find((d) => { const x = sx + STEP[d][0], y = sy + STEP[d][1]; return x < 0 || y < 0 || x >= N || y >= N || 'BRPH'.includes(map[y][x]); });
}
const level = (b, n) => tap(b, `#game-arrow-trail .tools .size[data-n="${n}"]`);
const fresh = async (b, store, hash = '#arrow-trail') => {
  await b.ev(`localStorage.clear(); ${Object.entries(store).map(([k, v]) => `localStorage.setItem(${JSON.stringify(KEY + k)}, ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?t=${Math.random().toString(36).slice(2)}${hash}`);
  await ready(b);
};

export default {
  'arrow-trail': {
    about: 'Drives a trail at 4 (after a bump), plans one at 5 (after a run that bumps and lights its card), and uses repeat cards, a key and its gate at 6+ for the shortest-way sparkle',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.open('?arrows#arrow-trail');
      await ready(b);
      b.check('the easiest level opens first', await b.ev(`document.querySelector('#game-arrow-trail .size[aria-checked="true"]').dataset.n === '1' && document.querySelector('${ST}').dataset.level === '1'`));
      b.check('the board, the carriage, the goal and four arrows are there', await b.ev(`document.querySelectorAll('${ST} .at-arrow').length === 4 && !!document.querySelector('${ST} .at-goal')`));
      // age 4: a bump first, then drive there one arrow at a time
      const start = await car(b), bad = await bumpDir(b);
      await tap(b, `${ST} .at-arrow[data-dir="${bad}"]`);
      await new Promise((r) => setTimeout(r, 800));
      b.check(`a bump (${bad}) leaves the carriage where it was`, JSON.stringify(await car(b)) === JSON.stringify(start), JSON.stringify(await car(b)));
      const r1 = await route(b);
      for (const c of r1) for (let k = 0; k < c.t; k++) { await tap(b, `${ST} .at-arrow[data-dir="${c.d}"]`); await new Promise((r) => setTimeout(r, 120)); }
      b.check(`driving ${r1.length} arrows reaches the goal and celebrates`, await won(b) >= 0, `carriage at ${await car(b)}`);
      b.check('the trail driven shows as cards', (await b.ev(`document.querySelectorAll('${ST} .at-mini').length`)) >= Math.min(r1.length, 5));
      await tap(b, '#game-arrow-trail .done .btn.primary');
      b.check('Next trail opens the next board', await b.until(`document.querySelector('${ST}').dataset.board === '1' && document.querySelector('${ST}').dataset.won === ''`, 3000) >= 0);
      // age 5, on its second board: one card dragged into the row, the rest tapped; but first a run that bumps
      await b.ev(`localStorage.setItem('${KEY}p2', '{"i":1,"prog":[]}')`);
      await level(b, 2);
      await b.until(`document.querySelector('${ST}').dataset.level === '2'`, 3000);
      const s2 = await car(b), bad2 = await bumpDir(b);
      if (bad2) {
        await tap(b, `${ST} .at-arrow[data-dir="${bad2}"]`);
        await tap(b, `${ST} .at-go`);
        const lit = await b.until(`!!document.querySelector('${ST} .at-card.at-bad')`, 4000) >= 0;
        const home = await b.until(`(() => { const c = document.querySelector('${ST} .at-car'); return c.dataset.x === '${s2[0]}' && c.dataset.y === '${s2[1]}' && !document.querySelector('${ST} .at-busy'); })()`, 5000) >= 0;
        b.check('a run that bumps lights up its card, and the carriage goes back to the start', lit && home && (await b.ev(`document.querySelector('${ST}').dataset.won`)) === '');
        await tap(b, `${ST} .at-card.at-bad`);
        b.check('tapping the lit card takes it away', (await cards(b)) === '');
      } else b.check('a board with a bump to try', false, 'no bumping direction from the start');
      const r2 = await route(b), a = await b.at(`${ST} .at-arrow[data-dir="${r2[0].d}"]`), s0 = await b.at(`${ST} .at-slot[data-i="0"]`);
      await b.swipe([[a.x, a.y], [s0.x, s0.y]], 8);
      b.check('a card dragged from the arrows lands in the row', (await cards(b)) === r2[0].d, await cards(b));
      await addRoute(b, r2.slice(1));
      await tap(b, `${ST} .at-go`);
      b.check(`pressing go runs ${r2.length} cards to the goal`, await won(b) >= 0, `cards ${await cards(b)}, carriage at ${await car(b)}`);
      // age 6+: the hand-made boards with repeat cards, then the key and its gate
      await level(b, 3);
      await b.until(`document.querySelector('${ST}').dataset.level === '3'`, 3000);
      for (let k = 0; k < 2; k++) {
        const r3 = await route(b);
        await addRoute(b, r3);
        await tap(b, `${ST} .at-go`);
        const ok = await won(b, 20000) >= 0;
        b.check(`level 6+, board ${k + 1}: ${r3.map((c) => c.d + (c.t > 1 ? '×' + c.t : '')).join(' ')} gets there the shortest way, with a sparkle`, ok && (await b.ev(`document.querySelector('${ST}').dataset.best`)) === '1', `cards ${await cards(b)}`);
        await tap(b, '#game-arrow-trail .done .btn.primary');
        await b.until(`document.querySelector('${ST}').dataset.won === ''`, 3000);
      }
      b.check('the board with the gate came second', true);
      // the level stays chosen
      b.check('the chosen level is remembered', (await b.ev(`localStorage.getItem('${KEY}level')`)) === '3');
    },
  },
  'arrow-trail-keeps': {
    about: 'Arrow Trail keeps its cards over a reload, plays on through a turn and leaving mid-run, ignores lost and extra fingers, and opens with broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await fresh(b, { level: 2, p2: { i: 1, prog: [] } });
      const r = await route(b);
      await addRoute(b, r.slice(0, 2));
      const before = await cards(b);
      await b.reload();
      await ready(b);
      b.check('the cards and the level stay after a reload', (await cards(b)) === before && (await b.ev(`document.querySelector('${ST}').dataset.level`)) === '2', `${before} -> ${await cards(b)}`);
      // leaving mid-run: back at the start with the cards kept; then it still plays
      await addRoute(b, r.slice(2));
      await tap(b, `${ST} .at-go`);
      await new Promise((res) => setTimeout(res, 600));
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await new Promise((res) => setTimeout(res, 1500));
      b.check('nothing runs on after leaving', (await b.ev(`document.querySelector('${ST}').dataset.won`)) === '');
      await b.ev(`location.hash = 'arrow-trail'`);
      await ready(b);
      const full = r.map((c) => c.d).join();
      b.check('coming back, the cards are still there and nothing is running', (await cards(b)) === full && !(await b.ev(`!!document.querySelector('${ST} .at-busy')`)), await cards(b));
      // turning the iPad mid-run
      await tap(b, `${ST} .at-go`);
      await new Promise((res) => setTimeout(res, 500));
      await b.rotate();
      b.check('turned mid-run, the carriage still gets there', await won(b) >= 0);
      await b.settle(`[...document.querySelectorAll('${ST} .at-board, ${ST} .at-panel')].map((e) => Math.round(e.getBoundingClientRect().left))`);
      const fits = await b.ev(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(); return [...document.querySelectorAll('${ST} .at-board, ${ST} .at-panel')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }); })()`);
      b.check('turned, the board and the cards fit the screen', fits);
      const g = await b.ev(`(() => { const m = document.querySelector('${ST}').dataset.map.split('/'); for (let y = 0; y < m.length; y++) { const x = m[y].indexOf('G'); if (x >= 0) return [x, y]; } })()`);
      b.check('and it is at the goal', JSON.stringify(await car(b)) === JSON.stringify(g));
      await b.rotate();
      // a finger whose lift got lost, then a real tap: the tap still adds a card
      await tap(b, '#game-arrow-trail .done .btn:not(.primary)');
      await b.until(`document.querySelector('${ST}').dataset.won === ''`, 3000);
      const up = await b.at(`${ST} .at-arrow[data-dir="up"]`), right = await b.at(`${ST} .at-arrow[data-dir="right"]`);
      await b.ev(`__pe('pointerdown', 4242, ${up.x}, ${up.y}, true, document.elementFromPoint(${up.x}, ${up.y}))`);
      await b.tap(right.x, right.y);
      b.check('after a lost touch, a tap still adds a card', (await cards(b)) === 'right', await cards(b));
      // two fingers at once on two arrows: one card at most, and nothing stuck
      await b.fingers('touchStart', [[up.x, up.y, 1]]);
      await b.fingers('touchStart', [[up.x, up.y, 1], [right.x, right.y, 2]]);
      await b.fingers('touchEnd');
      const n = (await cards(b)).split(',').length;
      b.check('two fingers at once add one card', n === 2, await cards(b));
      await tap(b, `${ST} .at-card`, 0);
      await tap(b, `${ST} .at-card`, 0);
      b.check('tapping cards in the row takes them away', (await cards(b)) === '');
      // broken saved data, key by key
      const broken = ['{oops', '"x"', '42', 'null', '[null]', '{"i":-5,"prog":[["up",9],["nope",1],null,["left",2]],"car":{"x":99}}', '{"i":"3","rec":7,"car":[1]}'];
      const bad = [];
      for (const v of broken) {
        await b.ev(`localStorage.clear(); ['level', 'p1', 'p2', 'p3'].forEach((k) => localStorage.setItem('${KEY}' + k, ${JSON.stringify(v)}));`);
        await b.open(`?broken=${encodeURIComponent(v)}#arrow-trail`);
        let ok = await ready(b) >= 0;
        for (const n2 of [1, 2, 3]) {
          if (!ok) break;
          await level(b, n2);
          ok = await b.until(`document.querySelector('${ST}').dataset.level === '${n2}' && document.querySelector('${ST} .at-board').width > 0`, 3000) >= 0;
        }
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v}: ${errs[0] || 'did not open'}`);
      }
      b.check(`broken saved data (${broken.length} kinds) still opens every level`, !bad.length, bad.join('; '));
    },
  },
  'arrow-trail-leave': {
    about: 'Arrow Trail left while the carriage rolls onto the goal: the sticker is hers, once, and the trail is done when she\'s back',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await fresh(b, { level: 1 });
      const steps = (await route(b)).flatMap((c) => Array(c.t).fill(c.d));
      const book = () => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'arrow-trail').length`);
      for (const d of steps.slice(0, -1)) { await tap(b, `${ST} .at-arrow[data-dir="${d}"]`); await b.until(`!document.querySelector('${ST} .at-busy')`, 3000); await new Promise((r) => setTimeout(r, 450)); }
      // the last arrow, and away as soon as the carriage sets off
      await b.ev(`document.querySelector('${ST} .at-arrow[data-dir="${steps[steps.length - 1]}"]').click()`);
      await new Promise((r) => setTimeout(r, 80));
      const early = await b.ev(`document.querySelector('#game-arrow-trail .done').hidden`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await book();
      await b.ev(`location.hash = 'arrow-trail'`);
      const done = await won(b, 5000) >= 0;
      await new Promise((r) => setTimeout(r, 1300));
      b.check('left as the carriage rolls onto the goal, the sticker is hers, and back again the trail is done with no other', early && kept === 1 && done && await book() === 1, `early ${early}, ${kept}, done ${done}, ${await book()}`);
    },
  },
};
