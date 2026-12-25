// Teddy Clinic: rounds played by finger at every level (cures tapped and dragged, spoons of medicine counted, the
// waiting room called in turn), and the game surviving what an iPad does to it. Set TC_SHOTS to a folder to keep
// screenshots of each step.
import fs from 'node:fs';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'paintpots:v2:game:teddy-clinic:';
// What's on the screen: the stage's marks, the cures on the shelf, the patient, the waiting room, the done row.
const STATE = `(() => {
  const g = document.getElementById('game-teddy-clinic'), d = g.querySelector('.play-stage').dataset;
  const vis = (e) => !e.hidden && e.getClientRects().length, at = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const pat = g.querySelector('.tc-pat');
  return { phase: d.phase, level: +d.level, i: +d.i, kind: d.kind, need: (d.need || '').split(',').filter(Boolean), spoons: d.spoons, next: d.next,
    cures: [...g.querySelectorAll('.tc-cure')].filter(vis).map((e) => ({ id: e.dataset.cure, glow: e.classList.contains('glow'), ...at(e) })),
    pat: vis(pat) ? at(pat) : null, seats: [...g.querySelectorAll('.tc-seat')].filter(vis).map((e) => ({ seat: +e.dataset.seat, ticket: +e.dataset.ticket, ...at(e) })),
    panes: [...g.querySelectorAll('.tc-pane')].map((e) => ({ prob: e.dataset.prob, got: e.dataset.got === 'true' })), done: !g.querySelector('.done').hidden };
})()`;
const state = (b) => b.ev(STATE);
// Her turn: a patient in the bed waiting for a cure, or the waiting room waiting to be called, or the round done.
async function ready(b, ms = 12000) {
  await b.until(`(() => { const s = ${STATE}; return s.done || s.phase === 'call' || (s.phase === 'cure' && !!s.pat && s.need.length > 0); })()`, ms);
  await b.until(`(() => { const s = document.querySelector('#game-teddy-clinic .play-stage'); return !document.querySelector('#game-teddy-clinic .tc-fly') &&
    document.getElementById('game-teddy-clinic').getAnimations({ subtree: true }).every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity); })()`, 4000);
  return state(b);
}
let shots = 0;
async function shot(b, name) {
  const dir = process.env.TC_SHOTS;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  await b.shot(path.join(dir, `${String(++shots).padStart(2, '0')}-${name}.png`));
}
async function openAt(b, level, tag, extra = '') {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}level', '${level}'); ${extra}`);
  await b.open(`?${tag}#teddy-clinic`);
  await b.until(`!!document.querySelector('#game-teddy-clinic .tc-cure')`, 10000);
  return ready(b);
}
// One step: call the next patient in, or give a cure it needs (tapped, or dragged onto it), or one it doesn't.
async function step(b, { wrong = false, drag = false } = {}) {
  const s = await ready(b);
  if (s.done) return s;
  if (s.phase === 'call') {
    const seat = s.seats.find((q) => (wrong ? q.seat !== +s.next : q.seat === +s.next));
    if (seat) await b.tap(seat.x, seat.y);
  } else {
    const c = s.cures.find((q) => (wrong ? !s.need.includes(q.id) : q.id === s.need[0]));
    if (c && drag) await b.swipe([[c.x, c.y], [s.pat.x, s.pat.y]], 8);
    else if (c) await b.tap(c.x, c.y);
  }
  await sleep(250);
  return state(b);
}
async function playOut(b, name = '') {
  for (let k = 0; k < 40; k++) {
    const s = await ready(b, 15000);
    if (s.done) return s;
    if (name && k < 5) await shot(b, `${name}-${k}-${s.phase}`);
    await step(b, { drag: k % 2 === 1 });
  }
  return state(b);
}
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'teddy-clinic').length; } catch (e) { return -1; } })()`);
const inStage = `(() => { const s = document.querySelector('#game-teddy-clinic .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('#game-teddy-clinic .tc-room, #game-teddy-clinic .tc-shelf, #game-teddy-clinic .tc-cure, #game-teddy-clinic .tc-seat')].filter((e) => !e.hidden && e.getClientRects().length).every((e) => {
    const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }) &&
    [...document.querySelectorAll('#game-teddy-clinic .tc-cure, #game-teddy-clinic .tc-seat')].filter((e) => !e.hidden).every((e) => e.getBoundingClientRect().width >= 56); })()`;
const AWAY = `Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`;
const BACK = `delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`;

export default {
  'teddy-clinic': {
    about: 'Teddy Clinic at 4 by finger: a patient shows what\'s wrong, the wrong cure changes nothing and then the right one glows, a tapped or dragged cure makes it better, and three patients make a round',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 4, 'four');
      await shot(b, 'four-start');
      b.check('at 4, a patient in the bed with one thing wrong in its bubble, and five cures on the shelf', s.phase === 'cure' && !!s.pat && s.panes.length === 1 && s.cures.length === 5 && s.need.length === 1,
        JSON.stringify({ phase: s.phase, panes: s.panes, cures: s.cures.map((c) => c.id), need: s.need }));
      s = await step(b, { wrong: true });
      await sleep(500);
      s = await state(b);
      b.check('a cure it doesn\'t need: nothing changes', s.phase === 'cure' && s.i === 0 && s.need.length === 1 && !s.panes[0].got, JSON.stringify(s));
      s = await step(b, { wrong: true });
      await sleep(500);
      s = await state(b);
      b.check('after two, the cure it needs glows', s.cures.some((c) => c.glow && s.need.includes(c.id)), JSON.stringify(s.cures));
      s = await step(b, { drag: true });
      b.check('the right cure dragged onto the patient makes it better, and it goes home', await b.until(`(${STATE}).i === 1`, 3000) >= 0, JSON.stringify(await state(b)));
      s = await ready(b, 15000);
      b.check('the next patient comes in', s.phase === 'cure' && s.i === 1 && !!s.pat, JSON.stringify(s));
      s = await playOut(b, 'four');
      await sleep(800);
      await shot(b, 'four-done');
      b.check('three patients and the round is done, with one sticker', s.done && await earned(b) === 1, `${JSON.stringify(s)} ${await earned(b)}`);
      await b.ev(`document.querySelector('#game-teddy-clinic .done .btn').click()`);
      s = await ready(b);
      b.check('play again brings a new patient', !s.done && s.phase === 'cure' && s.i === 0);
      // a cure dropped away from the patient goes back, and nothing changes
      const c = s.cures.find((q) => q.id === s.need[0]), away = await b.ev(`(() => { const r = document.querySelector('#game-teddy-clinic .tc-room').getBoundingClientRect(); return [r.left + r.width * 0.12, r.top + r.height * 0.1]; })()`);
      await b.swipe([[c.x, c.y], away], 6);
      await sleep(500);
      s = await state(b);
      b.check('a cure dropped away from the patient goes back to the shelf', s.need.length === 1 && s.i === 0 && !(await b.ev(`!!document.querySelector('#game-teddy-clinic .tc-float')`)));
    },
  },
  'teddy-clinic-levels': {
    about: 'Teddy Clinic at 5 (two things wrong, spoons of medicine counted) and 6+ (a waiting room, called in turn by ticket); the level buttons',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 5, 'five');
      await shot(b, 'five-start');
      b.check('at 5, two things wrong, eight cures on the shelf', s.panes.length === 2 && s.cures.length === 8, JSON.stringify({ panes: s.panes, cures: s.cures.length }));
      // play to the patient with a tummy ache, then give its spoons one by one
      let spoons = null;
      for (let k = 0; k < 20 && !s.done; k++) {
        s = await ready(b, 15000);
        if (s.need.includes('medicine')) {
          const [given, n] = s.spoons.split('/').map(Number);
          const med = s.cures.find((q) => q.id === 'medicine');
          await shot(b, 'five-spoons');
          const counts = [];
          for (let j = given; j < n; j++) { await b.tap(med.x, med.y); await b.until(`!document.querySelector('#game-teddy-clinic .tc-fly')`, 3000); await sleep(400); counts.push((await state(b)).spoons); }
          spoons = { n, counts };
          break;
        }
        await step(b);
      }
      b.check('medicine is given a spoon at a time, counted up to the spoons in the bubble', spoons && spoons.counts.length >= 1 && spoons.counts.slice(0, -1).every((c, j) => c === `${j + 1 + (spoons.n - spoons.counts.length)}/${spoons.n}`),
        JSON.stringify(spoons));
      s = await playOut(b, 'five');
      b.check('the round at 5 ends', s.done);
      s = await openAt(b, 6, 'six');
      await shot(b, 'six-start');
      b.check('at 6+, three patients wait with tickets, and ten cures on the shelf', s.phase === 'call' && s.seats.length === 3 && s.cures.length === 10 &&
        s.seats.map((q) => q.ticket).sort().join() === '1,2,3', JSON.stringify(s));
      s = await step(b, { wrong: true });
      await sleep(400);
      s = await state(b);
      b.check('calling one whose turn it isn\'t: still waiting', s.phase === 'call' && s.seats.length === 3);
      s = await step(b);
      s = await ready(b);
      b.check('the one with ticket 1 comes in, the others wait', s.phase === 'cure' && s.seats.length === 2 && s.panes.length === 2, JSON.stringify(s));
      await shot(b, 'six-first');
      s = await playOut(b, 'six');
      b.check('all three seen in turn, and the round is done', s.done);
      const btn = await b.at('#game-teddy-clinic .size[data-n="4"]');
      await b.tap(btn.x, btn.y);
      s = await ready(b);
      b.check('the first level button gives one thing wrong again, and is remembered', s.panes.length === 1 && (await b.ev(`localStorage.getItem('${KEY}level')`)) === '4');
    },
  },
  'teddy-clinic-sticker': {
    about: 'Teddy Clinic: the iPad turned, or the game left, between the last cure and the celebration, and the round still earns one sticker',
    quick: true,
    async run(b) {
      await b.ipad();
      const lastCure = async (tag) => {
        await openAt(b, 4, tag);
        for (let k = 0; k < 20; k++) {
          const s = await ready(b, 15000);
          if (s.i === 2 && s.phase === 'cure') { const c = s.cures.find((q) => q.id === s.need[0]); await b.tap(c.x, c.y); return true; }
          await step(b);
        }
        return false;
      };
      const did = await lastCure('turn');
      await sleep(700);
      await b.rotate();
      const done = await b.until(`(${STATE}).done`, 8000) >= 0;
      await sleep(1500);
      b.check('turned in the moment after the last cure, the round earns its sticker, once', did && done && await earned(b) === 1, `${did} ${done} ${await earned(b)}`);
      await b.rotate();
      const did2 = await lastCure('leave');
      await sleep(700);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'teddy-clinic'`);
      const back = await b.until(`(${STATE}).done`, 5000) >= 0;
      await sleep(1200);
      b.check('left in that moment, the sticker is in her book, and coming back to the finished round earns no more', did2 && kept === 1 && back && await earned(b) === 1, `${did2} ${kept} ${back} ${await earned(b)}`);
    },
  },
  'teddy-clinic-life': {
    about: 'Teddy Clinic kept while away, after a reload and a turn; a hint; a cure held when the iPad is put away; lost fingers; broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 5, 'life');
      const hint = await b.until(`document.querySelector('.hand')?.getAnimations().length > 0`, 17000);
      b.check('after about 12 quiet seconds, a hand carries the cure to the patient', hint > 9000, `${hint} ms`);
      // one of its two things made better
      s = await step(b);
      s = await ready(b);
      const was = JSON.stringify({ i: s.i, kind: s.kind, need: s.need, panes: s.panes, spoons: s.spoons });
      const same = (t) => JSON.stringify({ i: t.i, kind: t.kind, need: t.need, panes: t.panes, spoons: t.spoons }) === was;
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const quiet = await b.ev(`document.getElementById('game-teddy-clinic').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length === 0`);
      await b.ev(`location.hash = 'teddy-clinic'`);
      s = await ready(b);
      b.check('left halfway and opened again, the patient is as it was, and nothing moved while away', same(s) && quiet, `${was} → ${JSON.stringify(s)}`);
      await b.reload();
      await b.until(`!!document.querySelector('#game-teddy-clinic .tc-cure')`, 10000);
      s = await ready(b);
      b.check('after a reload the patient is as it was', same(s), `${was} → ${JSON.stringify(s)}`);
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      const fit = await b.ev(`${inStage} && document.documentElement.scrollWidth <= innerWidth`);
      await shot(b, 'life-sideways');
      const n0 = s.need.length;
      s = await step(b, { drag: true });
      s = await ready(b, 15000);
      b.check('turned sideways, it all fits, and a dragged cure still works', fit && (s.i > 0 || s.need.length < n0 || s.spoons !== JSON.parse(was).spoons), `fits ${fit}, ${JSON.stringify(s)}`);
      await b.rotate();
      await b.frames(3);
      b.check('turned back upright, it all fits again', await b.ev(inStage));
      // a cure held up when the iPad is put away: it goes back, and the next finger works
      s = await ready(b, 15000);
      if (s.phase === 'cure') {
        const c = s.cures[0];
        await b.fingers('touchStart', [[c.x, c.y]]);
        for (let k = 1; k <= 3; k++) await b.fingers('touchMove', [[c.x, c.y - k * 30]]);
        await b.frames(2);
        const held = await b.ev(`!!document.querySelector('#game-teddy-clinic .tc-float')`);
        await b.ev(AWAY);
        const gone = await b.ev(`!document.querySelector('#game-teddy-clinic .tc-float')`);
        await b.ev(BACK);
        await b.fingers('touchEnd');
        const before = JSON.stringify((await state(b)).need) + (await state(b)).spoons + (await state(b)).i;
        await step(b);
        const gave = await b.until(`(() => { const t = ${STATE}; return JSON.stringify(t.need) + t.spoons + t.i !== ${JSON.stringify(before)}; })()`, 6000);
        b.check('a cure held when the iPad is put away goes back, and the next finger gives a cure', held && gone && gave >= 0, `held ${held}, gone ${gone}, gave ${gave}`);
      }
      // a finger whose lift was lost, then a new one (the shelf rests for 1.1 s after a cure)
      s = await ready(b, 15000);
      await sleep(1200);
      if (s.phase === 'cure') {
        const c = s.cures[1];
        await b.ev(`(() => { const e = document.querySelector('#game-teddy-clinic .tc-cure[data-cure="${c.id}"]'); e.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 4242, isPrimary: true, bubbles: true, clientX: ${c.x}, clientY: ${c.y}, pointerType: 'touch' })); })()`);
        const before = JSON.stringify(s.need) + s.spoons + s.i;
        await step(b);
        const gave = await b.until(`(() => { const t = ${STATE}; return JSON.stringify(t.need) + t.spoons + t.i !== ${JSON.stringify(before)}; })()`, 6000);
        b.check('after a lost touch, the next finger still gives a cure', gave >= 0, `${before} → ${JSON.stringify(await state(b))}`);
      }
      // broken saved data
      const bad = [];
      for (const val of ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"level":4,"list":[{"kind":"teddy","probs":["nope"],"spoons":0}],"i":0,"got":[false],"given":0,"phase":"cure"}',
        '{"v":1,"level":4,"list":[{"kind":"teddy","probs":["scrape"],"spoons":0},{"kind":"cat","probs":["sneeze"],"spoons":0},{"kind":"fox","probs":["cough"],"spoons":0}],"i":7,"got":[false],"given":0,"phase":"cure"}',
        '{"v":1,"level":4,"list":[{"kind":"teddy","probs":["scrape"],"spoons":0},{"kind":"cat","probs":["sneeze"],"spoons":0},{"kind":"fox","probs":["cough"],"spoons":0}],"i":0,"got":[true],"given":0,"phase":"cure"}',
        '{"v":1,"level":4,"list":[{"kind":"dog","probs":["scrape"],"spoons":0},{"kind":"cat","probs":["sneeze"],"spoons":0},{"kind":"fox","probs":["cough"],"spoons":0}],"i":0,"got":[false],"given":0,"phase":"call"}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}round', ${JSON.stringify(val)}); localStorage.setItem('${KEY}level', '"x"')`);
        await b.open(`?broken=${bad.length}#teddy-clinic`);
        await b.until(`!!document.querySelector('#game-teddy-clinic .tc-cure')`, 10000);
        s = await ready(b);
        const t = await step(b);
        await sleep(900);
        const u = await state(b);
        if (!(s.phase === 'cure' && s.panes.length === 1 && (u.i === 1 || u.need.length === 0)) || b.errors.length) bad.push(val + ' ' + (b.errors[0] || JSON.stringify(s) + JSON.stringify(t)));
      }
      b.check('broken saved rounds and levels give a fresh round that plays', !bad.length, bad.join('; '));
    },
  },
  'teddy-clinic-again': {
    about: 'Teddy Clinic at 6+: after a round with all three called from the waiting room, the next round\'s waiting room shows its patients; and nobody is ever too cold and too hot at once',
    quick: true,
    async run(b) {
      const src = fs.readFileSync(new URL('../../games/teddy-clinic.js', import.meta.url), 'utf8');
      const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const { makeRound } = new Function('shuffle', `${src.slice(src.indexOf('// The cures on the shelf'), src.indexOf('// A saved round, checked through'))}\nreturn { makeRound };`)(mix);
      const N = 3000, rounds = Array.from({ length: N }, () => makeRound(6)), of = (f) => rounds.filter((R) => R.list.some(f)).length;
      const both = of((p) => p.probs.includes('hot') && p.probs.includes('shiver')), one = of((p) => p.probs.length < 2);
      b.check(`in ${N} rounds at 6+ no patient is both too cold and too hot, and in nearly all each has two things wrong`, !both && one < N * 0.02, `${both} with both, ${one} with a patient with one thing`);
      await b.ipad();
      const list = [['teddy', 'scrape', 1], ['cat', 'sneeze', 2], ['fox', 'bump', 0]].map(([kind, p, seat], i) => ({ kind, probs: [p], spoons: 0, ticket: i + 1, seat }));
      let s = await openAt(b, 6, 'again', `localStorage.setItem('${KEY}round', ${JSON.stringify(JSON.stringify({ v: 1, level: 6, list, i: 0, got: [false], given: 0, phase: 'call' }))})`);
      for (const cure of ['plaster', 'tissue', 'coldpack']) {
        const seat = s.seats.find((q) => q.seat === +s.next);
        await b.tap(seat.x, seat.y);
        await b.until(`(${STATE}).phase === 'cure'`, 8000);
        s = await ready(b);
        const c = s.cures.find((q) => q.id === cure);
        await b.tap(c.x, c.y);
        await b.until(`(() => { const t = ${STATE}; return t.done || t.phase === 'call'; })()`, 12000);
        s = await ready(b);
      }
      b.check('three called and made better: the round is done', s.done);
      await b.ev(`document.querySelector('#game-teddy-clinic .done .btn').click()`);
      s = await ready(b);
      const seen = await b.ev(`[...document.querySelectorAll('#game-teddy-clinic .tc-seat')].filter((e) => !e.hidden).map((e) => { const c = getComputedStyle(e); return [c.opacity, c.scale].join(); })`);
      b.check('in the next round all three are there to be seen, waiting', s.phase === 'call' && seen.length === 3 && seen.every((v) => v === '1,none' || v === '1,1'), seen.join(' '));
    },
  },
};
