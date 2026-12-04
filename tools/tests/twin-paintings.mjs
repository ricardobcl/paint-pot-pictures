// Twin Paintings: spot the difference between two copies of a painting.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const PICS = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
const EASY = PICS.filter((p) => p.level === 1).map((p) => p.id);
const KEY = (k) => `paintpots:v2:game:twin-paintings:${k}`;
const STAGE = `document.querySelector('#game-twin-paintings .play-stage')`;
const state = () => `${STAGE}?.dataset.state`;
const found = (b) => b.ev(`+${STAGE}.dataset.found`);
const total = (b) => b.ev(`+${STAGE}.dataset.total`);
const playing = (b, ms = 20000) => b.until(`${STAGE}?.dataset.state === 'play' && !document.getElementById('game-twin-paintings').hidden`, ms);
// The middle of change i's ring on copy k (rings are there, hidden, from the start).
const ring = (b, k, i) => b.ev(`(() => { const sh = document.querySelectorAll('#game-twin-paintings .tp-sheet')[${k}], g = sh && sh.querySelector('[data-i="${i}"]');
  if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
const unfound = (b) => b.ev(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')[0].querySelectorAll('.tp-ring:not(.on)')].map((g) => +g.dataset.i)`);
// A spot on copy k far from every change: the corner of a 9 x 9 grid furthest from the rings.
const blank = (b, k) => b.ev(`(() => {
  const sh = document.querySelectorAll('#game-twin-paintings .tp-sheet')[${k}], c = sh.querySelector('canvas').getBoundingClientRect();
  const rings = [...sh.querySelectorAll('.tp-ring')].map((g) => g.getBoundingClientRect());
  let best = null, bd = -1;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    const x = c.left + (i + 0.5) * c.width / 9, y = c.top + (j + 0.5) * c.height / 9;
    const d = Math.min(...rings.map((r) => Math.max(r.left - x, x - r.right, r.top - y, y - r.bottom)));
    if (d > bd) { bd = d; best = { x, y, d }; }
  }
  return best; })()`);
// Find every change left, taking turns between the copies.
async function findAll(b) {
  let n = 0;
  for (const i of await unfound(b)) { const p = await ring(b, n++ % 2, i); await b.tap(p.x, p.y); }
  return n;
}
const fits = `(() => { const s = ${STAGE}.getBoundingClientRect(); return [...document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)')].every((e) => {
  const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }) && document.documentElement.scrollWidth <= innerWidth; })()`;

export default {
  'twin-paintings': {
    about: 'Each level: a tap on nothing does nothing, a hint comes after a quiet spell, each change tapped on either copy rings on both, and all of them end the round',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      await b.open(`?play#twin-paintings/${EASY[0]}`);
      await playing(b);
      await b.settle(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect().top)`);
      b.check('it opens on the picture in its address, with two copies side by side or one above the other', await playing(b) >= 0 &&
        await b.ev(`${STAGE}.dataset.pic === '${EASY[0]}' && document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)').length === 2`) && await b.ev(fits));
      b.check('the easiest level is first, with two changes', (await b.ev(`document.querySelector('#game-twin-paintings .size[aria-checked="true"]').dataset.n`)) === '4' && await total(b) === 2);
      // a tap on nothing in particular: nothing found
      const nothing = await blank(b, 0);
      await b.tap(nothing.x, nothing.y);
      await b.frames(2);
      b.check('a tap away from the changes finds nothing', await found(b) === 0, `${Math.round(nothing.d)} px from the nearest ring`);
      // left alone, a ring of light shows where a change is
      const hint = await b.until(`!!document.querySelector('#game-twin-paintings .tp-hint')`, 13000);
      b.check('after a quiet spell, a hint glows over a change', hint >= 0, `${hint} ms`);
      // a change tapped on the second copy rings it on both
      const [first] = await unfound(b), p = await ring(b, 1, first);
      await b.tap(p.x, p.y);
      b.check('a change tapped on one copy is ringed on both, and its star fills in', await found(b) === 1 &&
        await b.ev(`[...document.querySelectorAll('#game-twin-paintings [data-i="${first}"]')].every((g) => g.classList.contains('on')) && document.querySelectorAll('#game-twin-paintings .tp-pip.on').length === 1`));
      await b.tap(p.x, p.y);
      b.check('tapping a ringed change again counts nothing', await found(b) === 1);
      await findAll(b);
      b.check('finding both ends the round, with the well-done panel', await b.until(`${state()} === 'done' && !document.querySelector('#game-twin-paintings .done').hidden`, 3000) >= 0);
      // the other levels, picked with the buttons in the bar
      for (const [n, lo, hi] of [[5, 3, 5], [6, 6, 7]]) {
        const c = await b.at(`#game-twin-paintings .size[data-n="${n}"]`);
        await b.tap(c.x, c.y);
        await playing(b);
        const t = await total(b);
        b.check(`level ${n} has ${lo} to ${hi} changes`, t >= lo && t <= hi, `${t} changes`);
        const taps = await findAll(b);
        b.check(`level ${n} can be finished`, await b.until(`${state()} === 'done'`, 3000) >= 0, `${taps} taps`);
      }
      const next = await b.at('#game-twin-paintings .done .btn.primary');
      await b.tap(next.x, next.y);
      b.check('"Next picture" starts a new round on another picture', await playing(b) >= 0 && await b.ev(`${STAGE}.dataset.pic !== '${EASY[0]}'`) && await found(b) === 0);
      await b.reload();
      b.check('the level she picked is remembered', await playing(b) >= 0 && (await b.ev(`document.querySelector('#game-twin-paintings .size[aria-checked="true"]').dataset.n`)) === '6');
    },
  },
  'twin-paintings-keep': {
    about: 'A round survives leaving, a reload and a turn of the iPad; lost touches and two fingers; broken storage; her finished paintings come first; one copy at a time on a phone',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true'); localStorage.setItem('${KEY('level')}', '5')`);
      await b.open(`?keep#twin-paintings/${EASY[1]}`);
      await playing(b);
      const [a] = await unfound(b);
      let p = await ring(b, 0, a);
      await b.tap(p.x, p.y);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('leaving lets the picture go: its copies are emptied', await b.ev(`[...document.querySelectorAll('#game-twin-paintings canvas')].every((c) => c.width === 0)`));
      await b.ev(`location.hash = 'twin-paintings'`);
      b.check('coming back, the same round is there with its ring', await playing(b) >= 0 && await found(b) === 1 &&
        await b.ev(`${STAGE}.dataset.pic === '${EASY[1]}' && document.querySelector('#game-twin-paintings [data-i="${a}"]').classList.contains('on')`));
      const t0 = await total(b);
      await b.reload();
      b.check('after a reload too', await playing(b) >= 0 && await found(b) === 1 && await total(b) === t0 && await b.ev(`${STAGE}.dataset.pic === '${EASY[1]}'`));
      // turned mid-round: still fits, still plays, both ways
      await b.rotate();
      await b.frames(3);
      await b.settle(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect().width)`);
      let [c] = await unfound(b);
      p = await ring(b, 1, c);
      await b.tap(p.x, p.y);
      const turned = await b.ev(fits) && await found(b) === 2;
      await b.rotate();
      await b.frames(3);
      await b.settle(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect().width)`);
      b.check('turned halfway, both copies fit and taps still find changes, both ways up', turned && await b.ev(fits) && await found(b) === 2);
      // a finger whose lift was lost, then two fingers at once on two changes
      const left = await unfound(b);
      if (left.length >= 2) {
        await b.ev(`__pe('pointerdown', 4242, 5, 5, true, ${STAGE})`);
        const q1 = await ring(b, 0, left[0]), q2 = await ring(b, 1, left[1]);
        await b.fingers('touchStart', [[q1.x, q1.y, 1]]);
        await b.fingers('touchStart', [[q1.x, q1.y, 1], [q2.x, q2.y, 2]]);
        await b.fingers('touchEnd');
        b.check('after a lost touch, two fingers on two changes find both', await found(b) === 4, `${await found(b)} found`);
      }
      await findAll(b);
      b.check('and the round can be finished', await b.until(`${state()} === 'done'`, 3000) >= 0);
      // broken saved data, key by key
      const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"pic":"nope","level":5,"seed":1}', `{"pic":"${EASY[0]}","level":9,"seed":1.5,"found":"x"}`, `{"pic":"${EASY[0]}","level":4,"seed":7,"found":[0,99,-1,"a",null]}`];
      const bad = [];
      for (const [i, v] of BROKEN.entries()) {
        await b.ev(`localStorage.clear(); ['round', 'level', 'recent', 'taught'].forEach((k) => localStorage.setItem('paintpots:v2:game:twin-paintings:' + k, ${JSON.stringify(v)}))`);
        await b.open(`?broken=${i}#twin-paintings`);
        const ok = await playing(b) >= 0;
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v} → ${errs[0] || 'not playable'}`);
      }
      b.check(`saved data holding ${BROKEN.length} broken values still opens a round`, !bad.length, bad.join('; '));
      // her own finished painting is picked first
      const mine = PICS.find((q) => q.level === 2).id;
      await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:${mine}', '1111')`);
      await b.open('?mine#twin-paintings');
      b.check('a painting she finished is picked before the others', await playing(b) >= 0 && await b.ev(`${STAGE}.dataset.pic === '${mine}'`));
      // a phone: one copy at a time and a button to flip
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      await b.device({ width: 390, height: 700 });
      await b.open(`?phone#twin-paintings/${EASY[0]}`);
      await playing(b);
      const flip = await b.at('#game-twin-paintings .tp-flip');
      const one = await b.ev(`document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)').length === 1`);
      if (flip) await b.tap(flip.x, flip.y);
      const flipped = await b.ev(`document.querySelectorAll('#game-twin-paintings .tp-sheet')[1].matches(':not(.away)') && document.querySelectorAll('#game-twin-paintings .tp-sheet')[0].matches('.away')`);
      const [d] = await unfound(b);
      p = await ring(b, 1, d);
      await b.tap(p.x, p.y);
      b.check('on a phone one copy shows at a time, the big button flips to the other, and taps find changes there', !!flip && one && flipped && await found(b) === 1 && await b.ev(fits));
    },
  },
};
