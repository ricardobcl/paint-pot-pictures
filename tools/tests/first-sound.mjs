// First-Sound Hunt, played by finger on an iPad: the drum, rhymes, first sounds and spelling.
const S = '#game-first-sound';
const K = (k) => `paintpots:v2:game:first-sound:${k}`;
// What the question is: its kind (syl, rhyme, first, spell), its word (w), the right card (a) and its beats (n).
const Q = `({ ...document.querySelector('${S} .fs-target').dataset })`;
const DONE = `!document.querySelector('${S} .done').hidden`;
const DOTS = `document.querySelectorAll('${S} .fs-dots i.on').length`;
const IDLE = `!document.querySelector('${S} .fs-hand.on')`;   // no demonstration running
const tile = (ch) => `[...document.querySelectorAll('${S} .fs-tile:not(.in)')].findIndex((t) => t.textContent === ${JSON.stringify(ch)})`;

async function openFresh(b, store = {}) {
  await b.ev(`localStorage.clear(); ${Object.entries(store).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ')}`);
  await b.open(`?t=${Math.random()}#first-sound`);
  await b.until(`!!document.querySelector('${S} .fs-target')`, 5000);
}
// The sound is off on this computer: the big speaker asks for it, and she can play on without.
async function silent(b) {
  if (await b.until(`!document.querySelector('${S} .fs-sound').hidden`, 3000) < 0) return false;
  const p = await b.at(`${S} .fs-silent`);
  await b.tap(p.x, p.y);
  return (await b.until(`document.querySelector('${S} .fs-sound').hidden`, 2000)) >= 0;
}
async function tapEl(b, sel, i = 0) { const p = await b.at(sel, i); if (!p) return false; await b.tap(p.x, p.y); return true; }
// Drag a letter tile by finger to the place for letter k.
async function dragTile(b, i, k) {
  const t = await b.at(`${S} .fs-tile:not(.in)`, i), s = await b.at(`${S} .fs-slot`, k);
  await b.swipe([[t.x, t.y], [s.x, s.y]], 6);
}
// Answer the question as she would: right, or wrong.
async function answer(b, right = true) {
  await b.until(IDLE, 12000);
  const q = await b.ev(Q);
  if (q.kind === 'syl') {
    const d = await b.at(`${S} .fs-drum`);
    for (let i = 0; i < (right ? +q.n : +q.n + 1); i++) await b.tap(d.x, d.y + d.h * 0.1);
    await tapEl(b, `${S} .fs-check`);
  } else if (q.kind === 'spell') {
    // the first letter dragged, the rest tapped (a tap sends a tile to the next empty place); places fill from the left
    const placed = await b.ev(`document.querySelectorAll('${S} .fs-tile.in').length`);
    for (const [k, ch] of [...q.w].entries()) {
      if (k < placed) continue;
      if (!right) { const j = await b.ev(`[...document.querySelectorAll('${S} .fs-tile:not(.in)')].findIndex((t) => !${JSON.stringify(q.w)}.includes(t.textContent))`); await dragTile(b, j, 0); return q; }
      const j = await b.ev(tile(ch));
      if (k === 0) await dragTile(b, j, 0); else await tapEl(b, `${S} .fs-tile:not(.in)`, j);
      await b.frames(2);
    }
  } else {
    const i = await b.ev(`[...document.querySelectorAll('${S} .fs-opts .fs-card')].findIndex((c) => !c.classList.contains('out') && (c.dataset.w === ${JSON.stringify(q.a)}) === ${right})`);
    await tapEl(b, `${S} .fs-opts .fs-card`, i);
  }
  return q;
}
// Right answers until the round is done; true if it is.
async function playRound(b, max = 8) {
  for (let i = 0; i < max && !(await b.ev(DONE)); i++) {
    const q = await answer(b);
    await b.until(`${DONE} || document.querySelector('${S} .fs-target').dataset.w !== ${JSON.stringify(q.w)}`, 8000);
  }
  return b.ev(DONE);
}
async function pickLevel(b, n) {
  await tapEl(b, `${S} .size[data-n="${n}"]`);
  return (await b.until(`document.querySelector('${S} .size[aria-checked="true"]').dataset.n === '${n}' && !(${DONE})`, 3000)) >= 0;
}

// How many stickers in her book came from First-Sound Hunt.
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'first-sound').length; } catch (e) { return -1; } })()`);

export default {
  'first-sound-sticker': {
    about: 'First-Sound Hunt: leaving right after the last answer of a round, before it ends, still earns the round its sticker; coming back to it earns no more',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await openFresh(b);
      await silent(b);
      let last = false;
      for (let i = 0; i < 8 && !last; i++) {
        await b.until(IDLE, 12000);
        last = await b.ev(`(() => { const d = document.querySelectorAll('${S} .fs-dots i'); return d.length > 0 && d[d.length - 1].classList.contains('now'); })()`);
        const q = await answer(b);
        if (!last) await b.until(`${DONE} || document.querySelector('${S} .fs-target').dataset.w !== ${JSON.stringify(q.w)}`, 8000);
      }
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'first-sound'`);
      const done = await b.until(DONE, 5000) >= 0;
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      b.check('left right after the last answer, the round is done and its sticker is in her book, once', last && kept === 1 && done && await earned(b) === 1, `last ${last}, ${kept} on leaving, done ${done}, ${await earned(b)} after`);
    },
  },
  'first-sound': {
    about: 'First-Sound Hunt level 4: the drum shows a missed count, a rhyme takes a wrong card softly, and the round ends in a celebration',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await openFresh(b);
      b.check('with the sound off, a big speaker asks for it, and she can play on without', await silent(b) &&
        await b.ev(`document.querySelector('${S} .size[aria-checked="true"]').dataset.n === '4'`));
      // the drum: the first word is shown first, then a wrong count gets empty beats to fill, then the right count wins
      let q = await b.ev(Q);
      const shown = q.kind === 'syl' && await b.until(`${IDLE} && document.querySelectorAll('${S} .fs-beat').length === 0`, 8000) >= 0;
      await answer(b, false);
      const ghosts = await b.until(`${IDLE} && document.querySelectorAll('${S} .fs-beat.ghost').length === ${q.n}`, 8000) >= 0;
      await answer(b, true);
      const won = await b.until(`document.querySelectorAll('${S} .fs-beat b').length === ${q.n} && document.querySelector('${S} .fs-target').classList.contains('right')`, 3000) >= 0;
      b.check('the drum: shown once, a wrong count shows the beats to fill, the right count wins', shown && ghosts && won, `${q.w}: ${q.n} beats`);
      await b.until(`${DOTS} === 1 && document.querySelector('${S} .fs-target').dataset.kind === 'rhyme'`, 6000);
      // rhymes: a wrong card goes pale and can't be picked again; the right one wins
      q = await answer(b, false);
      const out = await b.ev(`document.querySelectorAll('${S} .fs-opts .fs-card.out').length === 1 && !document.querySelector('${S} .fs-target').classList.contains('right')`);
      await answer(b, true);
      const right = await b.until(`document.querySelector('${S} .fs-opts .fs-card.right')?.dataset.w === ${JSON.stringify(q.a)}`, 2000) >= 0;
      b.check('a rhyme: a wrong card fades, the right one wins', out && right, `${q.w} / ${q.a}`);
      const r4 = await playRound(b);
      b.check('level 4 ends in a celebration with every picture of the round', r4 && await b.ev(`${DOTS} === 6 && document.querySelectorAll('${S} .fs-mini').length === 6`));
      await tapEl(b, `${S} .done .btn.primary`);
      b.check('play again starts a new round', await b.until(`!(${DONE}) && ${DOTS} === 0 && !!document.querySelector('${S} .fs-target:not([hidden])')`, 3000) >= 0);
    },
  },
  // Levels 5 and 6 on their own: each question waits for the one before to be cheered, so a test of every level in a
  // row takes most of a minute; two run side by side.
  'first-sound-levels': {
    about: 'First-Sound Hunt levels 5 and 6: first sounds all the way through, spelling takes tiles and sends a wrong letter back, and the level is kept',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await openFresh(b);
      await silent(b);
      // level 5: first sounds
      await pickLevel(b, 5);
      let q = await b.ev(Q);
      const first = q.kind === 'first' && await b.ev(`(() => { const o = [...document.querySelectorAll('${S} .fs-opts .fs-card')].map((c) => c.dataset.w); return o.length === 3 && o.includes(${JSON.stringify(q.a)}) && !o.includes(${JSON.stringify(q.w)}); })()`);
      b.check('level 5: first sounds, all the way through', first && await playRound(b));
      // level 6: spelling
      await pickLevel(b, 6);
      q = await b.ev(Q);
      await answer(b, false);
      const back = await b.ev(`document.querySelectorAll('${S} .fs-tile.in').length === 0`);
      await answer(b, true);
      const spelt = await b.until(`document.querySelectorAll('${S} .fs-tile.in').length === ${[...q.w].length}`, 2000) >= 0;
      b.check('spelling: a wrong letter goes back, the right ones stay in their places', q.kind === 'spell' && back && spelt, q.w);
      b.check('level 6: spelling, all the way through', await playRound(b));
      await b.reload();
      await b.until(`!!document.querySelector('${S} .size[aria-checked="true"]')`, 5000);
      b.check('the level she picked is kept', await b.ev(`document.querySelector('${S} .size[aria-checked="true"]').dataset.n === '6'`));
    },
  },
  'first-sound-keeps': {
    about: 'First-Sound Hunt keeps going: broken storage, leaving and coming back, a reload, turning the iPad, a lost finger, and the sound switched on',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      let ok = true;
      for (const bad of [{ [K('level')]: '"x"', [K('round')]: '{oops' }, { [K('level')]: '5', [K('round')]: '{"level":5,"lang":"en","i":2,"qs":[{"k":"first","w":"nope"}]}' },
        { [K('level')]: '4', [K('round')]: '{"level":4,"lang":"en","i":9,"qs":[1,2,3,4,5,6]}' }, { [K('round')]: '[]', 'paintpots:v2:settings': '{"lang":7}' }]) {
        await openFresh(b, bad);
        ok = ok && await silent(b) && !!(await answer(b)) && await b.until(`${DOTS} === 1`, 8000) >= 0;
      }
      b.check('broken saved data: it still opens and plays', ok);
      // two questions answered, then away and back: the same question
      await openFresh(b, { [K('level')]: '5' });
      await silent(b);
      await playRound(b, 2);
      const q = await b.ev(Q), opts = await b.ev(`[...document.querySelectorAll('${S} .fs-opts .fs-card')].map((c) => c.dataset.w).join()`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'first-sound'`);
      await b.until(`!document.querySelector('${S}').hidden`, 3000);
      b.check('leaving mid-round and coming back: the same question', await b.until(`${DOTS} === 2 && document.querySelector('${S} .fs-target').dataset.w === ${JSON.stringify(q.w)}`, 3000) >= 0 &&
        (await b.ev(`[...document.querySelectorAll('${S} .fs-opts .fs-card')].map((c) => c.dataset.w).join()`)) === opts);
      await b.reload();
      await silent(b);
      b.check('after a reload, the round goes on where it was', await b.until(`${DOTS} === 2 && document.querySelector('${S} .fs-target').dataset.w === ${JSON.stringify(q.w)}`, 3000) >= 0);
      // turned: everything still fits, and the question can still be answered
      await b.rotate();
      await b.frames(4);
      const fits = await b.ev(`(() => { const s = document.querySelector('${S} .play-stage').getBoundingClientRect();
        return [...document.querySelectorAll('${S} .fs-card')].every((c) => { const r = c.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }); })()`);
      await answer(b);
      b.check('turned mid-question: the cards fit, and it plays on', fits && await b.until(`${DOTS} === 3`, 6000) >= 0);
      // spelling, with a finger whose lift got lost, and a turn in the middle of a drag
      await pickLevel(b, 6);
      await b.until(IDLE, 3000);
      const sq = await b.ev(Q), t0 = await b.at(`${S} .fs-tile`, 0);
      await b.ev(`__pe('pointerdown', 4242, ${t0.x}, ${t0.y}, true, document.querySelector('${S} .fs-tile'))`);
      await b.ev(`__pe('pointermove', 4242, ${t0.x + 60}, ${t0.y - 80}, true, document.querySelector('${S} .fs-tile'))`);
      const j = await b.ev(tile(sq.w[0]));
      await dragTile(b, j, 0);
      const first = await b.until(`document.querySelectorAll('${S} .fs-tile.in').length === 1 && !document.querySelector('${S} .fs-tile.held')`, 2000) >= 0;
      const k = await b.ev(tile(sq.w[1])), t1 = await b.at(`${S} .fs-tile:not(.in)`, k);
      await b.fingers('touchStart', [[t1.x, t1.y]]);
      await b.fingers('touchMove', [[t1.x + 30, t1.y - 40]]);
      await b.rotate();
      await b.frames(3);
      await b.fingers('touchEnd');
      const home = await b.until(`!document.querySelector('${S} .fs-tile.held') && document.querySelectorAll('${S} .fs-tile.in').length === 1`, 2000) >= 0;
      await answer(b);
      b.check('a lost finger and a turn mid-drag: the tiles still go in, and the word is spelt', first && home && await b.until(`${DOTS} === 1`, 6000) >= 0);
      // the big speaker switches the sound on, through the app's own switch
      await openFresh(b);
      await tapEl(b, `${S} .fs-sound-on`);
      const on = await b.until(`document.querySelector('${S} .fs-sound').hidden && JSON.parse(localStorage.getItem('paintpots:v2:settings')).sound === true`, 2000) >= 0;
      b.check('the big speaker turns the sound on', on && await b.ev(`document.querySelector('#game-first-sound .sound').getAttribute('aria-pressed') === 'true'`));
      await answer(b);
      b.check('with the sound on, it still plays on', await b.until(`${DOTS} === 1`, 12000) >= 0);
    },
  },
  'first-sound-touch': {
    about: 'Left right after the last letter of a word, it goes on to the next word; a slap on the drum with a flat hand is one beat',
    quick: true,
    async run(b) {
      const BEATS = `document.querySelectorAll('${S} .fs-beat:not(.ghost)').length`;
      const round = (level, list) => ({ [K('level')]: String(level), [K('round')]: JSON.stringify({ level, lang: 'en', i: 0, qs: list.map(([k, w, a, o]) => ({ k, w, a: a || null, o: o || null })) }) });
      await b.ipad();
      await b.open('');
      // spelling: the last letter goes in, and she leaves at once
      await openFresh(b, round(6, ['sun', 'cat', 'dog', 'bee', 'fish'].map((w) => ['spell', w])));
      await silent(b);
      await b.until(`${IDLE} && ${Q}.w === 'sun' && document.querySelectorAll('${S} .fs-tile').length > 2`, 12000);
      await b.settle(`[...document.querySelectorAll('${S} .fs-tile')].map((e) => e.getBoundingClientRect().left)`);
      for (const ch of 'sun') {
        await tapEl(b, `${S} .fs-tile:not(.in)`, await b.ev(tile(ch)));
        if (ch !== 'n') await b.ev(`new Promise((r) => setTimeout(r, 400))`);
      }
      const all = await b.ev(`document.querySelectorAll('${S} .fs-tile.in').length`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'first-sound'`);
      const on = await b.until(`${Q}.w === 'cat' && ${DOTS} === 1`, 4000);
      b.check('left right after the last letter of a word, the next word is there when she comes back', all === 3 && on >= 0, `${all} letters in, then ${await b.ev(`${Q}.w`)} with ${await b.ev(DOTS)} dots`);
      // the drum, last: Chrome sends no touches to the page opened after several fingers at once
      await openFresh(b, round(4, [['syl', 'dog'], ['rhyme', 'cat', 'hat', ['hat', 'sun', 'bee']], ['syl', 'bunny'], ['rhyme', 'moon', 'spoon', ['spoon', 'sun', 'bee']], ['syl', 'fish'], ['rhyme', 'cake', 'snake', ['snake', 'sun', 'bee']]]));
      await silent(b);
      await b.until(`${IDLE} && ${Q}.w === 'dog'`, 12000);
      await b.ev(`new Promise((r) => setTimeout(r, 600))`);
      await b.until(IDLE, 12000);
      const d = await b.at(`${S} .fs-drum`), hand = [[d.x - 60, d.y, 1], [d.x, d.y - 20, 2], [d.x + 60, d.y, 3]];
      for (const n of [1, 2, 3]) await b.fingers('touchStart', hand.slice(0, n));
      await b.fingers('touchEnd');
      const slap = await b.ev(BEATS);
      await b.until(`${DOTS} === 1 || ${Q}.w !== 'dog'`, 6000);
      b.check('a slap with three fingers is one beat, the right answer for "dog"', slap === 1 && await b.ev(`${DOTS} >= 1 || ${Q}.w !== 'dog'`), `${slap} beats`);
    },
  },
};
