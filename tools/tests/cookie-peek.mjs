// Cookie Peek: the tests read the answer the stage shows them (data-answer) and tap the cards with a finger, as she
// would; a wrong card first, to see the towel lift and the round go on.
const KEY = 'paintpots:v2:game:cookie-peek:';
const ST = `document.querySelector('#game-cookie-peek .play-stage')`;
const data = (b, k) => b.ev(`${ST}?.dataset.${k}`);
const isPhase = (p) => `${ST}?.dataset.phase === '${p}'`;
let opened = 0;
async function start(b, saved = {}) {
  await b.ipad();
  await b.open('');
  await b.ev(`localStorage.clear(); ${Object.entries(saved).map(([k, v]) => `localStorage.setItem('${KEY}${k}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?cp${++opened}#cookie-peek`);
}
const ask = (b, ms = 20000) => b.until(isPhase('ask'), ms);
async function tapCard(b, v) {
  const p = await b.at(`#game-cookie-peek .cpk-card[data-v="${v}"]`);
  if (!p) return false;
  await b.tap(p.x, p.y);
  return true;
}
const cards = (b) => b.ev(`[...document.querySelectorAll('#game-cookie-peek .cpk-card')].filter((c) => !c.hidden).map((c) => ({ v: +c.dataset.v, off: c.disabled, no: c.classList.contains('no') }))`);
async function wrongCard(b) { const ans = +(await data(b, 'answer')); return (await cards(b)).find((c) => c.v !== ans && !c.off)?.v; }
// Answer the puzzle on the counter right, and wait for the next one (or the end).
async function solve(b) {
  const i = +(await data(b, 'solved')), ans = +(await data(b, 'answer'));
  await tapCard(b, ans);
  return b.until(`+${ST}.dataset.solved === ${i + 1} && (${isPhase('ask')} || ${isPhase('done')})`, 25000);
}
const cookies = (b, sel = '') => b.ev(`document.querySelectorAll('#game-cookie-peek .cpk-cookie${sel}').length`);
const towel = (b) => data(b, 'towel');
// Everything she plays with is inside the play area, and the cards are big enough for a finger.
const INSIDE = `(() => { const s = ${ST}.getBoundingClientRect();
  return [...document.querySelectorAll('#game-cookie-peek .cpk-tray, #game-cookie-peek .cpk-cookie, #game-cookie-peek .cpk-card:not([hidden]), #game-cookie-peek .cpk-plaque:not([hidden])')].every((e) => {
    const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; })
    && [...document.querySelectorAll('#game-cookie-peek .cpk-card:not([hidden])')].every((e) => e.getBoundingClientRect().height >= 56); })()`;
const PLACES = `[...document.querySelectorAll('#game-cookie-peek .cpk-tray, #game-cookie-peek .cpk-card')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); }).join(' ')`;

export default {
  'cookie-peek': {
    about: 'Cookie Peek: cookies on a tray, a towel over some; peeking lifts it; a wrong card looks again; five right answers end the round',
    quick: true,
    async run(b) {
      await start(b);
      b.check('the easiest level first: a tray of 3 to 5, a sign of how many, and the towel falls', await ask(b) >= 0
        && (await data(b, 'kind')) === 'peek' && (await b.ev(`document.querySelector('#game-cookie-peek .size[aria-checked="true"]').dataset.n`)) === '4'
        && (await towel(b)) === 'down' && await b.ev(`!document.querySelector('#game-cookie-peek .cpk-plaque').hidden`));
      const total = await cookies(b), hid = await cookies(b, '[data-hid]'), ans = +(await data(b, 'answer'));
      b.check('the cookies hidden are the answer', total >= 3 && total <= 5 && hid === ans, `${total} cookies, ${hid} hidden, answer ${ans}`);
      b.check('three cards of cookies, the answer among them', (await cards(b)).length === 3 && (await cards(b)).some((c) => c.v === ans));
      // a peek: the towel lifts, and falls back by itself
      const tw = await b.at('#game-cookie-peek .cpk-towel');
      await b.tap(tw.x, tw.y);
      const up = await b.until(`${ST}.dataset.towel === 'up'`, 1500) >= 0;
      b.check('tapping the towel lifts it to peek, then it falls back', up && await b.until(`${ST}.dataset.towel === 'down'`, 4000) >= 0);
      // a wrong card: the towel lifts, the hidden cookies are counted, and she chooses again
      const w = await wrongCard(b);
      await tapCard(b, w);
      const looked = await b.until(`${isPhase('look')} && ${ST}.dataset.towel === 'up'`, 3000) >= 0;
      const tags = await b.until(`document.querySelectorAll('#game-cookie-peek .cpk-tag').length === ${ans}`, 8000) >= 0;
      b.check('a wrong card is a gentle look again: the towel lifts and the hidden ones are counted', looked && tags);
      b.check('then the towel falls and she chooses again, the wrong card greyed', await ask(b, 10000) >= 0 && (await towel(b)) === 'down'
        && (await cards(b)).find((c) => c.v === w)?.off === true && (await data(b, 'solved')) === '0');
      b.check('the right card: the towel comes off, and the next puzzle arrives', await solve(b) >= 0 && (await data(b, 'puzzle')) === '1');
      b.check('one progress cookie baked', (await b.ev(`document.querySelectorAll('#game-cookie-peek .cpk-tok.on').length`)) === 1);
      for (let k = 0; k < 4; k++) await solve(b);
      b.check('five puzzles end the round with the well-done row', await b.until(`${isPhase('done')} && !document.querySelector('#game-cookie-peek .done').hidden`, 8000) >= 0
        && (await b.ev(`document.querySelectorAll('#game-cookie-peek .cpk-tok.on').length`)) === 5);
      const again = await b.at('#game-cookie-peek .done .btn.primary');
      await b.tap(again.x, again.y);
      b.check('play again: a new round from the first puzzle', await ask(b) >= 0 && (await data(b, 'solved')) === '0'
        && await b.ev(`document.querySelector('#game-cookie-peek .done').hidden`));
    },
  },
  'cookie-peek-levels': {
    about: 'Cookie Peek: the tray of ten at 5; at 6+ filling to ten (too few and too many shown, then right) and two plates that match',
    quick: true,
    async run(b) {
      await start(b);
      await ask(b);
      const five = await b.at('#game-cookie-peek .size[data-n="5"]');
      await b.tap(five.x, five.y);
      await ask(b);
      b.check('5: the tray of ten, full, with some under the towel', (await cookies(b)) === 10 && (await data(b, 'kind')) === 'peek'
        && +(await cookies(b, '[data-hid]')) === +(await data(b, 'answer')));
      b.check('5: a right answer counts', await solve(b) >= 0);
      await b.reload();
      b.check('the level is kept after a reload', await ask(b) >= 0 && (await b.ev(`document.querySelector('#game-cookie-peek .size[aria-checked="true"]').dataset.n`)) === '5'
        && (await data(b, 'solved')) === '1');
      // 6+: a fill, then a match, saved as the round
      const round = { level: 6, i: 0, tried: [], seen: -1, list: [
        { kind: 'fill', have: 6, choices: [3, 4, 5] }, { kind: 'match', a: 7, hide: 3, choices: [2, 3, 4] },
        { kind: 'peek', total: 10, hide: 4, choices: [3, 4, 5] }, { kind: 'fill', have: 8, choices: [1, 2, 3] }, { kind: 'match', a: 6, hide: 2, choices: [1, 2, 3] }] };
      await start(b, { level: 6, round });
      await ask(b);
      b.check('6+: fill the tray: six cookies and four empty places', (await data(b, 'kind')) === 'fill' && (await cookies(b)) === 6 && (await data(b, 'answer')) === '4');
      await tapCard(b, 3);
      b.check('too few: the card\'s cookies fly in, the tray is not full, and they go back', await b.until(`document.querySelectorAll('#game-cookie-peek .cpk-cookie').length === 9`, 6000) >= 0
        && await ask(b, 10000) >= 0 && (await cookies(b)) === 6);
      await tapCard(b, 5);
      b.check('too many: one has nowhere to go, and they go back', await b.until(`document.querySelectorAll('#game-cookie-peek .cpk-cookie.cpk-over').length === 1`, 6000) >= 0
        && await ask(b, 10000) >= 0 && (await cookies(b)) === 6);
      b.check('both wrong cards are greyed', (await cards(b)).filter((c) => c.off).length === 2);
      await tapCard(b, 4);
      b.check('four fill the tray to ten', await b.until(`document.querySelectorAll('#game-cookie-peek .cpk-cookie').length === 10`, 6000) >= 0);
      await b.until(`${ST}.dataset.puzzle === '1' && ${isPhase('ask')}`, 20000);
      b.check('then two plates that must match: seven on one, four and a towel on the other', (await data(b, 'kind')) === 'match'
        && (await b.ev(`document.querySelectorAll('#game-cookie-peek .cpk-tray').length`)) === 2 && (await cookies(b, '[data-t="0"]')) === 7
        && (await cookies(b, '[data-t="1"]')) === 7 && (await cookies(b, '[data-hid]')) === 3);
      b.check('the match is solved with three', await solve(b) >= 0 && (await data(b, 'kind')) === 'peek');
    },
  },
  'cookie-peek-robust': {
    about: 'Cookie Peek: leaving and coming back, a reload, turning the iPad mid-puzzle, and junk in its storage',
    quick: true,
    async run(b) {
      await start(b);
      await ask(b);
      const w = await wrongCard(b), ans = await data(b, 'answer');
      await tapCard(b, w);
      await b.until(isPhase('look'), 2000);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('leaving mid-look stops it', (await b.ev(`document.querySelectorAll('#game-cookie-peek .cpk-cookie').length`)) === 0);
      await b.ev(`location.hash = 'cookie-peek'`);
      b.check('coming back, the same puzzle is ready at once, the wrong card still greyed', await ask(b, 3000) >= 0 && (await data(b, 'answer')) === ans
        && (await cards(b)).find((c) => c.v === w)?.off === true && (await towel(b)) === 'down');
      await b.reload();
      b.check('after a reload: the same puzzle, ready', await ask(b, 4000) >= 0 && (await data(b, 'answer')) === ans && (await cards(b)).find((c) => c.v === w)?.off === true);
      await b.rotate();
      await b.settle(PLACES);
      b.check('turned sideways, everything is inside the play area', await b.ev(INSIDE));
      b.check('and the right card still counts', await solve(b) >= 0);
      // turning while the next puzzle arrives
      await b.rotate();
      await b.settle(PLACES);
      await ask(b);
      b.check('turned back upright, everything is inside the play area', await b.ev(INSIDE));
      // level 6 upright and sideways: the plates fit
      const round = { level: 6, i: 0, tried: [], seen: 0, list: [
        { kind: 'match', a: 9, hide: 4, choices: [3, 4, 5] }, { kind: 'fill', have: 6, choices: [3, 4, 5] }, { kind: 'peek', total: 10, hide: 4, choices: [3, 4, 5] },
        { kind: 'fill', have: 8, choices: [1, 2, 3] }, { kind: 'match', a: 6, hide: 2, choices: [1, 2, 3] }] };
      await start(b, { level: 6, round });
      await ask(b);
      b.check('two plates fit upright', await b.ev(INSIDE));
      await b.rotate();
      await b.settle(PLACES);
      b.check('and sideways', await b.ev(INSIDE));
      await b.rotate();
      // junk, key by key
      const JUNK = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"level":4,"list":[],"i":0}', '{"level":4,"i":2,"list":[1,2,3,4,5]}',
        '{"level":5,"i":0,"list":[{"kind":"peek","total":10,"hide":12},{},{},{},{}]}', '{"level":4,"i":9,"list":[{"kind":"peek","total":4,"hide":1},{"kind":"peek","total":4,"hide":1},{"kind":"peek","total":4,"hide":1},{"kind":"peek","total":4,"hide":1},{"kind":"peek","total":4,"hide":1}]}'];
      const bad = [];
      for (const [i, v] of JUNK.entries()) {
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}round', ${JSON.stringify(v)}); localStorage.setItem('${KEY}level', ${JSON.stringify(v)})`);
        await b.open(`?junk=${i}#cookie-peek`);
        const ok = await ask(b, 20000) >= 0 && (await data(b, 'kind')) === 'peek' && (await cards(b)).length === 3;
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v} ${errs[0] || ''}`);
      }
      b.check(`junk in its storage (${JUNK.length} kinds) starts a fresh round`, !bad.length, bad.join('  '));
    },
  },
};
