// Echo Bells: the tests learn each tune by watching which bell lights up while the bells sing (as she would), then
// tap it back with a finger.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'paintpots:v2:game:echo-bells:';
const STAGE = `document.querySelector('#game-echo-bells .play-stage')`;
const phase = (b) => b.ev(`${STAGE}?.dataset.phase`);
const isPhase = (p) => `${STAGE}?.dataset.phase === '${p}'`;
// Installed before the page starts: the bells that light up while they sing (the phase 'listen'), in order.
const EARS = `window.__heard = [];
  new MutationObserver((ms) => { for (const m of ms) {
    const t = m.target;
    if (!t.closest || !t.closest('#game-echo-bells')) continue;
    if (m.attributeName === 'data-phase') { if (t.dataset.phase === 'listen') window.__heard = []; continue; }
    if (t.classList.contains('ebl-bell') && t.classList.contains('lit') && !(m.oldValue || '').split(' ').includes('lit') && t.closest('.play-stage').dataset.phase === 'listen') window.__heard.push(+t.dataset.bell);
  } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class', 'data-phase'], attributeOldValue: true });`;

async function start(b, hash = '#echo-bells', settings = {}) {
  await b.ipad();
  if (!b.ears) { b.ears = true; await b.send('Page.addScriptToEvaluateOnNewDocument', { source: EARS }); }
  await b.open('');
  await b.ev(`localStorage.clear(); ${Object.entries(settings).map(([k, v]) => `localStorage.setItem('${KEY}${k}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open('?eb' + hash);
}
// Wait for the bells to finish singing and her turn to come; the tune they sang, or null.
async function hear(b, ms = 20000) {
  if (await b.until(isPhase('turn'), ms) < 0) return null;
  return b.ev('window.__heard.slice()');
}
async function tapBell(b, i) {
  const p = await b.ev(`(() => { const r = document.querySelector('#game-echo-bells .ebl-bell[data-bell="${i}"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.58 }; })()`);
  await b.tap(p.x, p.y);
}
async function copy(b, tune) { for (const i of tune) await tapBell(b, i); }
const stars = (b) => b.ev(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length`);
const dots = (b) => b.ev(`document.querySelectorAll('#game-echo-bells .ebl-dot').length`);
const bells = (b) => b.ev(`document.querySelectorAll('#game-echo-bells .ebl-bell').length`);
// Every bell, the hand and the tune's dots are inside the play area.
const INSIDE = `(() => { const s = ${STAGE}.getBoundingClientRect();
  return [...document.querySelectorAll('#game-echo-bells .ebl-bell, #game-echo-bells .ebl-dot, #game-echo-bells .ebl-again, #game-echo-bells .ebl-star')].every((e) => {
    const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }); })()`;
// Where the play area and everything in it are: a turn lays them out again a frame or two later, so tests wait for
// this to hold still before looking.
const PLACES = `[${STAGE}, ...document.querySelectorAll('#game-echo-bells .ebl-bell, #game-echo-bells .ebl-dot, #game-echo-bells .ebl-again, #game-echo-bells .ebl-star')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(); }).join(' ')`;

// A seeded flurry of small hands on one game: taps on its own targets, slides, several fingers at once, level changes,
// turning, leaving and coming back, reloading. Returns the moves made and the seed (--seed n replays it).
async function chaos(b, id, targets, moves, seconds) {
  const seed = b.seed;
  let s = seed;
  const R = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const spot = async () => {
    const all = await b.ev(`[...document.querySelectorAll(${JSON.stringify(targets)})].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4 && r.bottom > 0 && r.top < innerHeight).map((r) => [r.left, r.top, r.width, r.height])`).catch(() => []);
    if (!all.length || R() < 0.15) return [10 + R() * (b.view.width - 20), 10 + R() * (b.view.height - 20)];
    const [x, y, w, h] = all[Math.floor(R() * all.length)];
    return [Math.max(1, Math.min(b.view.width - 1, x + R() * w)), Math.max(1, Math.min(b.view.height - 1, y + R() * h))];
  };
  const log = [], end = Date.now() + seconds * 1000;
  for (let i = 0; i < moves && Date.now() < end && !b.errors.length; i++) {
    const r = R();
    try {
      if (r < 0.55) { const [x, y] = await spot(); await b.tap(x, y); log.push('tap'); }
      else if (r < 0.68) { const [x, y] = await spot(), [x1, y1] = await spot(); await b.swipe([[x, y], [x1, y1]], 3 + Math.floor(R() * 5)); log.push('slide'); }
      else if (r < 0.76) {
        const pts = [await spot(), await spot(), await spot()].slice(0, 2 + Math.floor(R() * 2)).map(([x, y], k) => [x, y, k + 1]);
        for (let k = 1; k <= pts.length; k++) await b.fingers('touchStart', pts.slice(0, k));
        while (pts.length) await b.fingers('touchEnd', [pts.splice(Math.floor(R() * pts.length), 1)[0]]);
        log.push('fingers');
      } else if (r < 0.84) { await new Promise((ok) => setTimeout(ok, 50 + R() * 900)); log.push('wait'); }
      else if (r < 0.89) { await b.rotate(); log.push('turn'); }
      else if (r < 0.95) { await b.ev(`location.hash = ''`); await new Promise((ok) => setTimeout(ok, 100 + R() * 600)); await b.ev(`location.hash = '${id}'`); log.push('away and back'); }
      else if (r < 0.97) { await b.reload(); log.push('reload'); }
      else { const sz = await b.ev(`document.querySelectorAll('#game-${id} .size').length`); await b.ev(`document.querySelectorAll('#game-${id} .size')[${Math.floor(R() * 3)} % ${sz || 1}]?.click()`); log.push('level'); }
    } catch (e) { log.push('failed: ' + e.message); await b.fingers('touchEnd').catch(() => {}); }
  }
  return { seed, log };
}

export default {
  'echo-bells': {
    about: 'Echo Bells: copy a tune and the next is one longer; a slip replays it slowly, two make it shorter; a round ends in a concert',
    quick: true,
    async run(b) {
      await start(b);
      b.check('3 bells on the easiest level, by default', await b.until(`document.querySelectorAll('#game-echo-bells .ebl-bell').length === 3`, 5000) >= 0);
      const t1 = await hear(b);
      b.check('the bells sing a tune of 2 notes, lighting up, then it is her turn', t1 && t1.length === 2 && (await dots(b)) === 2, JSON.stringify(t1));
      await copy(b, t1);
      const right = await b.until(`${isPhase('wait')} && document.querySelectorAll('#game-echo-bells .ebl-dot.lit').length === 2`, 3000) >= 0;
      b.check('copying it lights every dot and earns a star', right && (await b.until(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length === 1`, 2000)) >= 0);
      const t2 = await hear(b);
      b.check('the next tune is one note longer', t2 && t2.length === 3 && (await dots(b)) === 3, JSON.stringify(t2));
      // a slip: a wrong bell first
      await tapBell(b, (t2[0] + 1) % 3);
      b.check('a wrong bell is a soft slip: the bells take over again', await b.until(isPhase('wait'), 1000) >= 0);
      const t3 = await hear(b);
      b.check('after a slip the same tune plays again, at the same length', JSON.stringify(t3) === JSON.stringify(t2), `${JSON.stringify(t2)} then ${JSON.stringify(t3)}`);
      await tapBell(b, t3[0]);
      await tapBell(b, (t3[1] + 1) % 3);
      const t4 = await hear(b);
      b.check('after two slips the tune is one note shorter', t4 && t4.length === 2 && JSON.stringify(t4) === JSON.stringify(t2.slice(0, 2)) && (await dots(b)) === 2, JSON.stringify(t4));
      await copy(b, t4);
      await b.until(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length === 2`, 3000);
      const t5 = await hear(b);
      b.check('then right again: one note longer', t5 && t5.length === 3, JSON.stringify(t5));
      b.check('no stars for slips: 2 stars for 2 tunes', (await stars(b)) === 2);
      // the last tune of a round: 7 done already
      const seven = Array.from({ length: 7 }, (_, i) => [i % 3, (i + 1) % 3]);
      await start(b, '#echo-bells', { round: { n: 3, done: seven, tune: [2, 0, 1], slips: 0 } });
      const last = await hear(b);
      b.check('a round saved with 7 tunes goes on at the 8th, with 7 stars', JSON.stringify(last) === '[2,0,1]' && (await stars(b)) === 7, JSON.stringify(last));
      await copy(b, last);
      const concert = await b.until(isPhase('concert'), 4000) >= 0;
      b.check('the 8th tune starts the concert, with confetti', concert && await b.ev(`!document.getElementById('fx').hidden`));
      const lit = await b.until(`document.querySelectorAll('#game-echo-bells .ebl-bell.lit').length > 0`, 4000) >= 0;
      b.check('the bells play her tunes in the concert', lit);
      const done = await b.until(`${isPhase('done')} && !document.querySelector('#game-echo-bells .done').hidden`, 30000) >= 0;
      b.check('then the well-done row', done && (await stars(b)) === 8);
      b.check('the finished round is no longer saved', (await b.ev(`localStorage.getItem('${KEY}round')`)) === 'null');
      await tapBell(b, 1);
      b.check('after the round the bells ring freely', await b.until(`document.querySelector('#game-echo-bells .ebl-bell[data-bell="1"]').classList.contains('lit')`, 1000) >= 0);
      const again = await b.at('#game-echo-bells .done .btn.primary');
      await b.tap(again.x, again.y);
      b.check('play again: a new round, no stars, a 2-note tune', (await hear(b)) && (await stars(b)) === 0 && (await dots(b)) === 2);
    },
  },
  'echo-levels': {
    about: 'Echo Bells: each level (3, 4 and 5 bells) plays, the choice is kept, and on the hardest two bells swap places before her turn',
    quick: true,
    async run(b) {
      await start(b);
      await hear(b);
      for (const [n, len] of [[4, 3], [5, 3]]) {
        const btn = await b.at(`#game-echo-bells .size[data-n="${n}"]`);
        await b.tap(btn.x, btn.y);
        const t = await hear(b);
        b.check(`${n} bells start at ${len} notes`, (await bells(b)) === n && t && t.length === len, JSON.stringify(t));
        if (n === 4) {
          await copy(b, t);
          b.check('4 bells: copied', await b.until(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length === 1`, 3000) >= 0);
        }
      }
      await b.reload();
      b.check('the level is kept after a reload', await b.until(`document.querySelectorAll('#game-echo-bells .ebl-bell').length === 5 && document.querySelector('#game-echo-bells .size[aria-checked="true"]').dataset.n === '5'`, 5000) >= 0);
      const order = `[...document.querySelectorAll('#game-echo-bells .ebl-bell')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top / 50), r.left, +e.dataset.bell]; }).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((x) => x[2]).join()`;
      const t1 = await hear(b);
      const before = await b.ev(order);
      await copy(b, t1);
      // the second tune: watch for the swap after the bells sing
      const swapped = await b.until(isPhase('swap'), 12000) >= 0;
      const t2 = await hear(b);
      await b.settle(order);
      const after = await b.ev(order);
      b.check('on the hardest level two bells swap places before her turn', swapped && before !== after && before.split(',').sort().join() === after.split(',').sort().join(), `${before} -> ${after}`);
      await copy(b, t2);
      b.check('she follows the bells, not the places: the tune still counts', await b.until(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length === 2`, 3000) >= 0);
      // the keys 1 to 5 ring the bells in their places, left to right
      const t3 = await hear(b);
      const keys = await b.ev(`(() => { const e = [...document.querySelectorAll('#game-echo-bells .ebl-bell')].map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.top / 50), r.left, +x.dataset.bell]; }).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((x) => x[2]); return ${JSON.stringify(t3)}.map((i) => e.indexOf(i) + 1); })()`);
      for (const k of keys) await b.key(String(k));
      b.check('the number keys play the bells too', await b.until(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length === 3`, 3000) >= 0, keys.join());
    },
  },
  'echo-robust': {
    about: 'Echo Bells: leaving mid-tune stops it and coming back replays it; a reload keeps the round; turning the iPad; broken saves; two fingers',
    quick: true,
    async run(b) {
      await start(b);
      const t1 = await hear(b);
      await copy(b, t1);
      await b.until(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length === 1`, 3000);
      await b.until(isPhase('listen'), 5000);
      await sleep(500);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      await b.ev(`window.__lit = 0; new MutationObserver(() => { if (document.querySelector('#game-echo-bells .ebl-bell.lit')) window.__lit++; }).observe(document.getElementById('game-echo-bells'), { subtree: true, attributes: true })`);
      await sleep(2500);
      b.check('leaving mid-tune stops the bells', (await b.ev('window.__lit')) === 0 && (await phase(b)) === 'idle' && !(await b.ev(`document.querySelector('#game-echo-bells .ebl-bell.lit')`)));
      await b.ev(`location.hash = 'echo-bells'`);
      const t2 = await hear(b);
      b.check('coming back, the tune she was on plays again from the start', t2 && t2.length === 3 && (await stars(b)) === 1, JSON.stringify(t2));
      await b.reload();
      const t3 = await hear(b);
      b.check('after a reload: the same round, the same tune', (await stars(b)) === 1 && JSON.stringify(t3) === JSON.stringify(t2), `${JSON.stringify(t2)} then ${JSON.stringify(t3)}`);
      // turning the iPad on her turn
      await b.rotate();
      await b.frames(3);
      await sleep(200);
      b.check('turned sideways, everything is inside the play area', await b.ev(INSIDE));
      await copy(b, t3);
      b.check('and the bells still answer her fingers', await b.until(`document.querySelectorAll('#game-echo-bells .ebl-star.on').length === 2`, 3000) >= 0);
      await b.rotate();
      await b.frames(3);
      b.check('turned back upright, everything is inside the play area', await b.ev(INSIDE));
      // two fingers at once, one never lifted, then a new tap
      const t4 = await hear(b);
      const p = await b.ev(`(() => [...document.querySelectorAll('#game-echo-bells .ebl-bell')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.58, +e.dataset.bell]; }))()`);
      const a = p.find((q) => q[2] === t4[0]), c = p.find((q) => q[2] !== t4[0] && q[2] !== t4[1]);
      await b.fingers('touchStart', [[a[0], a[1], 1]]);
      await b.fingers('touchStart', [[a[0], a[1], 1], [c[0], c[1], 2]]);
      await b.fingers('touchEnd', [[c[0], c[1], 2]]);
      b.check('two fingers on two bells: both ring, and a wrong one is a slip', await b.until(isPhase('wait'), 1500) >= 0);
      await b.fingers('touchEnd').catch(() => {});
      b.check('no bell is left pressed down', await b.until(`!document.querySelector('#game-echo-bells .ebl-bell.down')`, 1500) >= 0);
      // a finger whose lift never arrives, then a new first finger somewhere else
      await hear(b);
      await b.ev(`__pe('pointerdown', 41, ${a[0]}, ${a[1]}, true, ${STAGE})`);
      const stuck = await b.ev(`!!document.querySelector('#game-echo-bells .ebl-bell.down')`);
      await b.ev(`__pe('pointerdown', 42, 5, ${STAGE}.getBoundingClientRect().bottom - 5, true, ${STAGE}); __pe('pointerup', 42, 5, ${STAGE}.getBoundingClientRect().bottom - 5, true, ${STAGE})`);
      b.check('a lost lift is cleared by the next finger', stuck && !(await b.ev(`!!document.querySelector('#game-echo-bells .ebl-bell.down')`)));
      // broken saves, key by key
      const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"n":3,"done":[[9,9]],"tune":[0]}', '{"n":3,"done":"x","tune":[0,1]}', '{"n":4,"done":[],"tune":[]}', '{"n":3,"done":[[0,1]],"tune":[0.5,1],"slips":"x"}'];
      const bad = [];
      for (const [i, v] of BROKEN.entries()) {
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}round', ${JSON.stringify(v)}); localStorage.setItem('${KEY}level', ${JSON.stringify(v)})`);
        await b.open(`?broken=${i}#echo-bells`);
        const ok = await b.until(`${isPhase('listen')} && document.querySelectorAll('#game-echo-bells .ebl-bell').length >= 3 && document.querySelectorAll('#game-echo-bells .ebl-dot').length >= 1`, 5000) >= 0;
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v} ${errs[0] || ''}`);
      }
      b.check(`broken saves (${BROKEN.length} kinds) start a fresh round`, !bad.length, bad.join('  '));
    },
  },
  'echo-chaos': {
    about: 'Echo Bells: a seeded flurry of taps, slides, fingers, turns, levels, leaving and reloads; then a tune still plays and copies (--seed n replays)',
    quick: true,
    async run(b) {
      await start(b);
      const { seed, log } = await chaos(b, 'echo-bells', '#game-echo-bells .ebl-bell, #game-echo-bells .ebl-again, #game-echo-bells .done .btn', 160, 40);
      b.check(`${log.length} wild moves without an error (seed ${seed}; replay with: node tools/test.mjs ${b.name} --seed ${seed})`, !b.errors.length, log.slice(-8).join(', '));
      await b.ev(`location.hash = 'echo-bells'`);
      const one = await b.until(`[...document.querySelectorAll('.screen')].filter((x) => !x.hidden).map((x) => x.id).join() === 'game-echo-bells'`, 5000) >= 0;
      await b.settle(PLACES);   // the last move may have been a turn
      b.check('then only the bells are showing, laid out inside their play area', one && await b.ev(INSIDE));
      if (await phase(b) === 'done') { const p = await b.at('#game-echo-bells .done .btn.primary'); await b.tap(p.x, p.y); }
      const again = await b.at('#game-echo-bells .ebl-again');
      if (await b.until(isPhase('turn'), 20000) >= 0) await b.tap(again.x, again.y);   // hear it again, from the start
      const t = await hear(b);
      if (t) await copy(b, t);
      b.check('and a tune still plays, and her copy of it counts', !!t && await b.until(`${isPhase('wait')} || ${isPhase('concert')}`, 3000) >= 0, JSON.stringify(t));
    },
  },
};
