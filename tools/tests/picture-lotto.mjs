// Picture Lotto: whole rounds played by touch at each level, alone and with two, three and four boards round the iPad;
// a wrong square, the pile tapped twice, leaving and coming back with a card up, reloading, turning, broken saves; the
// opposites and the names in the other language at 6+; and the bar fitting its name upright.
import fs from 'node:fs';
import path from 'node:path';

const S = '#game-picture-lotto';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const K = (k) => `paintpots:v2:game:picture-lotto:${k}`;
const st = (b) => b.ev(`(() => { const d = document.querySelector('${S} .play-stage')?.dataset || {};
  return { level: +d.level, mode: d.mode || '', players: +d.players, phase: d.phase || '', up: d.up || '', upkey: d.upkey || '', covered: +d.covered, total: +d.total, left: +d.left, square: +d.square }; })()`);
const doneShown = (b) => b.ev(`!document.querySelector('${S} .done').hidden`);
const level = (b) => b.ev(`document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n`);
// The middle of the first empty square that takes the card up (or doesn't, with wrong), on the screen.
const squareFor = (b, wrong = false) => b.ev(`(() => { const k = document.querySelector('${S} .play-stage').dataset.upkey;
  const q = [...document.querySelectorAll('${S} .pl-sq')].find((e) => !e.dataset.covered && (e.dataset.key === k) !== ${wrong}); if (!q) return null;
  const r = q.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, board: +q.dataset.board, i: +q.dataset.i, pic: q.dataset.pic }; })()`);
// Every board and the pile on the stage, none overlapping another, and every square at least 56 px.
const fits = (b) => b.ev(`(() => { const s = document.querySelector('${S} .play-stage'), a = s.getBoundingClientRect(), box = (e) => e.getBoundingClientRect();
  const parts = [...document.querySelectorAll('${S} .pl-board, ${S} .pl-deck')].filter((e) => !e.hidden && e.getClientRects().length).map(box);
  const inside = parts.every((r) => r.left >= a.left - 1 && r.right <= a.right + 1 && r.top >= a.top - 1 && r.bottom <= a.bottom + 1);
  let clash = false;
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) { const p = parts[i], q = parts[j]; if (p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) clash = true; }
  const small = [...document.querySelectorAll('${S} .pl-sq')].some((e) => box(e).width < 56 || box(e).height < 56);
  return { ok: inside && !clash && !small, inside, clash, small, square: +s.dataset.square }; })()`);

async function start(b, { level = 4, players = 1, round = null, lang = 'en', next6 = null, voice = false } = {}) {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${K('level')}', '${level}'); localStorage.setItem('${K('players')}', '${players}');
    localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${lang}' }));
    ${round ? `localStorage.setItem('${K('round')}', ${JSON.stringify(JSON.stringify(round))});` : ''}
    ${next6 ? `localStorage.setItem('${K('next6')}', '"${next6}"');` : ''}`);
  await b.open(`?t=${Math.random()}#picture-lotto`);
  await b.until(`!!document.querySelector('${S} .play-stage')?.dataset.phase`, 8000);
  if (voice) await giveVoice(b);
  await sleep(400);   // past the guard against the second tap of a double tap
}
// A voice for every language, and the sound on: the headless browser has none, and starts quiet.
// What the voice says is kept in window.__said, as 'language:words'.
const giveVoice = (b) => b.ev(`(() => { window.__said = [];
  speechSynthesis.getVoices = () => [{ lang: 'en-GB', name: 'E' }, { lang: 'pt-PT', name: 'P' }];
  speechSynthesis.speak = (u) => { window.__said.push(u.lang + ':' + u.text); setTimeout(() => u.onend && u.onend(), 30); };
  speechSynthesis.cancel = () => {};
  const s = document.querySelector('${S} .sound'); if (s.getAttribute('aria-pressed') !== 'true') s.click(); })()`);
async function flip(b) {
  const d = await b.at(`${S} .pl-card`);
  await b.tap(d.x, d.y);
  return (await b.until(`['up', 'call'].includes(document.querySelector('${S} .play-stage').dataset.phase)`, 3000)) >= 0;
}
// Her move, whatever the round waits for: turn a card over, or put the card up on its square.
async function move(b) {
  const s = await st(b);
  if (s.phase === 'deck') { await flip(b); return 'flip'; }
  if (s.phase === 'up' || s.phase === 'call') {
    const q = await squareFor(b);
    if (q) { await b.tap(q.x, q.y); await b.until(`+document.querySelector('${S} .play-stage').dataset.covered > ${s.covered}`, 2000); return 'cover'; }
  }
  return '';
}
async function playOut(b, ms = 60000) {
  const end = Date.now() + ms;
  while (Date.now() < end && !(await doneShown(b))) { await move(b); await sleep(60); }
  return (await b.until(`!document.querySelector('${S} .done').hidden`, 3000)) >= 0;
}

export default {
  'picture-lotto': {
    about: 'Picture Lotto, age 4, one player: a board of six different stickers, the pile turns a card over, a wrong square costs nothing, the right one is covered, and a full board ends the round',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b);
      let s = await st(b);
      b.check('it opens on one board of six squares, waiting for a tap on the pile', s.phase === 'deck' && s.players === 1 && s.total === 6 && s.left === 6 && s.covered === 0, JSON.stringify(s));
      b.check('the same picture is the easiest level, and the default', (await level(b)) === '4' && s.mode === 'same');
      const pics = await b.ev(`[...document.querySelectorAll('${S} .pl-sq')].map((e) => e.dataset.pic)`);
      b.check('six different pictures', new Set(pics).size === 6, pics.join());
      b.check('upright, the board and the pile fit and every square is big', (await fits(b)).ok, JSON.stringify(await fits(b)));
      // a square tapped before any card is up: nothing
      let q = await b.at(`${S} .pl-sq`);
      await b.tap(q.x, q.y);
      await sleep(200);
      b.check('a square tapped with no card up covers nothing', (await st(b)).covered === 0);
      b.check('a tap on the pile turns a card over', await flip(b));
      s = await st(b);
      b.check('the card up is one of the board\'s pictures', pics.includes(s.up) && s.left === 5, JSON.stringify(s));
      // the wrong square: a soft no, the card stays up
      const w = await squareFor(b, true);
      await b.tap(w.x, w.y);
      await sleep(300);
      s = await st(b);
      b.check('a wrong square: nothing covered, the card still waits', s.covered === 0 && s.phase === 'up' && !!s.up, JSON.stringify(s));
      // the pile tapped again while a card waits: the same card, no new one
      const up = s.up;
      await flip(b);
      s = await st(b);
      b.check('the pile tapped again while a card waits keeps that card', s.up === up && s.left === 5, JSON.stringify(s));
      // the right square
      q = await squareFor(b);
      await b.tap(q.x, q.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.covered === '1'`, 2000);
      s = await st(b);
      b.check('the right square is covered by the card, and the pile waits again', s.covered === 1 && s.phase === 'deck' && !s.up &&
        (await b.ev(`document.querySelectorAll('${S} .pl-sq')[${q.i}].dataset.covered === '1'`)), JSON.stringify(s));
      await b.until(`!document.querySelector('${S} .pl-cover.landing') && !document.querySelector('${S} .pl-fly')`, 2000);
      b.check('the card lands on its square and stays there', (await b.ev(`!!document.querySelectorAll('${S} .pl-sq')[${q.i}].querySelector('.pl-cover')`)));
      b.check('a whole round: the board fills and the well done shows', await playOut(b), JSON.stringify(await st(b)));
      s = await st(b);
      b.check('every square covered, the pile empty', s.covered === 6 && s.left === 0 && s.phase === 'done', JSON.stringify(s));
      b.check('the round earns a sticker for her book', (await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]').filter((x) => x.from === 'picture-lotto').length`)) === 1);
      const again = await b.at(`${S} .done .btn`);
      await b.tap(again.x, again.y);
      await sleep(200);
      s = await st(b);
      b.check('play again: a new board, nothing covered', s.covered === 0 && s.left === 6 && s.phase === 'deck' && await b.ev(`document.querySelector('${S} .done').hidden`), JSON.stringify(s));
    },
  },
  'lotto-together': {
    about: 'Picture Lotto with others: the players button goes round 1 to 4, each board at its own edge facing out, the kinds at 5, leaving and coming back with a card up, a reload, turning the iPad, and a four-player round played out',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 5, players: 1 });
      b.check('one of the same kind: level 5', (await st(b)).mode === 'kind' && (await level(b)) === '5');
      // the players button: 2, 3, 4, then back to 1, remembered, and each a new round with that many boards
      const seats = [];
      for (const n of [2, 3, 4, 1]) {
        const who = await b.at(`${S} .pl-who`);
        await b.tap(who.x, who.y);
        await b.until(`document.querySelector('${S} .play-stage').dataset.players === '${n}'`, 2000);
        const s = await st(b);
        const turns = await b.ev(`[...document.querySelectorAll('${S} .pl-board')].map((e) => e.dataset.seat + ':' + getComputedStyle(e).rotate).join()`);
        seats.push(turns);
        b.check(`${n} player${n > 1 ? 's' : ''}: ${n} boards of ${n > 2 ? 4 : 6}, a card for every square, remembered`, s.players === n && s.total === n * (n > 2 ? 4 : 6) && s.left === s.total &&
          (await b.ev(`document.querySelectorAll('${S} .pl-board').length`)) === n && (await b.ev(`localStorage.getItem('${K('players')}')`)) === String(n), JSON.stringify(s));
        b.check(`${n} player${n > 1 ? 's' : ''}: everything fits, and every square is at least 56 px`, (await fits(b)).ok, JSON.stringify(await fits(b)));
      }
      b.check('the boards face their edges: bottom, top turned round, the sides turned a quarter', seats[0] === 'B:0deg,T:180deg' && seats[1] === 'B:0deg,L:90deg,R:-90deg' && seats[2] === 'B:0deg,L:90deg,T:180deg,R:-90deg', seats.join(' | '));
      // two players, level 5: each board's kinds are all different, and a card covers any square of its kind
      await start(b, { level: 5, players: 2 });
      const kinds = await b.ev(`[0, 1].map((k) => [...document.querySelectorAll('${S} .pl-board[data-board="' + k + '"] .pl-sq')].map((e) => e.dataset.key))`);
      b.check('two boards, each with six different kinds', kinds.every((ks) => new Set(ks).size === 6), JSON.stringify(kinds));
      await flip(b);
      let s = await st(b);
      const q = await squareFor(b);
      b.check('the card up is a different picture of a kind on a board', !!q && q.pic !== s.up, `${s.up} -> ${q && q.pic}`);
      // leaving with the card up, and coming back: still up
      await b.ev(`location.hash = ''`);
      await sleep(500);
      await b.ev(`location.hash = 'picture-lotto'`);
      await b.until(`!document.getElementById('game-picture-lotto').hidden`, 3000);
      await sleep(500);
      const s2 = await st(b);
      b.check('back from the games: the same card still waits', s2.up === s.up && s2.phase === 'up', JSON.stringify(s2));
      await b.tap(q.x, q.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.covered === '1'`, 2000);
      await flip(b);
      s = await st(b);
      // a reload keeps the covered square and the card up
      await b.reload();
      await b.until(`!!document.querySelector('${S} .play-stage')?.dataset.phase`, 6000);
      const s3 = await st(b);
      b.check('a reload keeps the boards, the covered square and the card up', s3.covered === 1 && s3.up === s.up && s3.left === s.left && s3.players === 2 &&
        JSON.stringify(await b.ev(`[0, 1].map((k) => [...document.querySelectorAll('${S} .pl-board[data-board="' + k + '"] .pl-sq')].map((e) => e.dataset.key))`)) === JSON.stringify(kinds), JSON.stringify(s3));
      // turned sideways: everything still fits, and the round goes on
      await b.rotate();
      await sleep(600);
      b.check('turned sideways: everything fits, every square at least 56 px', (await fits(b)).ok, JSON.stringify(await fits(b)));
      b.check('a whole two-player round at 5, sideways', await playOut(b), JSON.stringify(await st(b)));
      // after the round, a reload puts it back as it was, finished, and earns nothing more
      const earned = await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]').length`);
      await b.reload();
      await b.until(`!!document.querySelector('${S} .play-stage')?.dataset.phase`, 6000);
      b.check('a finished round reloads finished, with no new sticker', (await st(b)).phase === 'done' && await doneShown(b) &&
        (await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]').length`)) === earned);
      await b.rotate();
      // four players, upright, at 5: played out
      await start(b, { level: 5, players: 4 });
      b.check('four players upright: everything fits', (await fits(b)).ok, JSON.stringify(await fits(b)));
      b.check('a whole four-player round', await playOut(b, 90000), JSON.stringify(await st(b)));
      b.check('all sixteen squares covered', (await st(b)).covered === 16);
      // three players sideways
      await b.rotate();
      await start(b, { level: 4, players: 3 });
      b.check('three players sideways: everything fits', (await fits(b)).ok, JSON.stringify(await fits(b)));
      b.check('a whole three-player round', await playOut(b, 90000), JSON.stringify(await st(b)));
      await b.rotate();
    },
  },
  'lotto-opposites': {
    about: 'Picture Lotto at 6+: opposites, where the same picture is the wrong one, then a round of names in the other language, face down until tapped or turned; and broken saves',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 6, players: 4 });
      let s = await st(b);
      b.check('6+ starts with opposites', s.mode === 'opp' && (await level(b)) === '6', JSON.stringify(s));
      const sides = await b.ev(`[...document.querySelectorAll('${S} .pl-sq')].map((e) => e.dataset.pic)`);
      b.check('sixteen different pictures, no board with both sides of a pair', new Set(sides).size === 16 &&
        (await b.ev(`[0, 1, 2, 3].every((k) => { const p = [...document.querySelectorAll('${S} .pl-board[data-board="' + k + '"] .pl-sq')]; return p.every((e) => !p.some((f) => f.dataset.pic === e.dataset.key)); })`)), sides.join());
      await flip(b);
      s = await st(b);
      b.check('the card up shows the sign for "the other one"', !!(await b.ev(`document.querySelector('${S} .pl-card .pl-swap')`)));
      // the same picture is the trap: with four boards both sides are out, so it's there
      const same = await b.ev(`(() => { const q = [...document.querySelectorAll('${S} .pl-sq')].find((e) => e.dataset.pic === '${s.up}'); if (!q) return null; const r = q.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      if (same) { await b.tap(same.x, same.y); await sleep(250); }
      b.check('the same picture is not the opposite: nothing covered', !!same && (await st(b)).covered === 0 && (await st(b)).up === s.up);
      const q = await squareFor(b);
      b.check('the opposite square is the other side of the pair', !!q && (await b.ev(`({ day: 'night', night: 'day', hot: 'cold', cold: 'hot', big: 'small', small: 'big', full: 'empty', empty: 'full', up: 'down', down: 'up', awake: 'asleep', asleep: 'awake', open: 'shut', shut: 'open', on: 'off', off: 'on' })['${s.up}']`)) === q.pic, `${s.up} -> ${q && q.pic}`);
      b.check('a whole round of opposites, four boards', await playOut(b, 90000), JSON.stringify(await st(b)));
      // the next round: names in the other language, when the iPad has a voice for it
      await giveVoice(b);
      const again = await b.at(`${S} .done .btn`);
      await b.tap(again.x, again.y);
      await sleep(300);
      s = await st(b);
      b.check('the next round at 6+: names in the other language', s.mode === 'lang' && s.phase === 'deck', JSON.stringify(s));
      await flip(b);
      s = await st(b);
      b.check('the card turns over face down, calling its name', s.phase === 'call' && !!(await b.ev(`document.querySelector('${S} .pl-callmark')`)), JSON.stringify(s));
      const said = await b.ev(`window.__said.slice(-1)[0]`);
      b.check('in English, the card calls its name in Portuguese, with a Portuguese voice', /^pt-PT:\S/.test(said || ''), `${said} for ${s.up}`);
      const card = await b.at(`${S} .pl-card`);
      await b.tap(card.x, card.y);
      await sleep(200);
      b.check('a tap on the calling card turns its face up', (await st(b)).phase === 'up');
      // the next card: a wrong square while it calls turns it up too
      let q2 = await squareFor(b);
      await b.tap(q2.x, q2.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.covered === '1'`, 2000);
      await flip(b);
      const w = await squareFor(b, true);
      await b.tap(w.x, w.y);
      await sleep(600);
      b.check('a wrong square while it calls: nothing covered, and the card shows its face', (await st(b)).phase === 'up' && (await st(b)).covered === 1, JSON.stringify(await st(b)));
      // the right square while it still calls counts
      q2 = await squareFor(b);
      await b.tap(q2.x, q2.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.covered === '2'`, 2000);
      await flip(b);
      q2 = await squareFor(b);
      await b.tap(q2.x, q2.y);
      b.check('the right square while the card still calls is covered', await b.until(`document.querySelector('${S} .play-stage').dataset.covered === '3'`, 2000) >= 0);
      b.check('a whole round of names in the other language', await playOut(b, 90000), JSON.stringify(await st(b)));
      // with no voice for the other language, 6+ is opposites
      await start(b, { level: 6, players: 1, next6: 'lang' });
      b.check('no voice for the other language: a round of opposites', (await st(b)).mode === 'opp');
      // broken saves start a fresh round, at the easiest level and alone when the level and players are junk too
      for (const junk of ['{oops', 'null', '7', '[]', '"x"', '{"v":1,"level":4,"mode":"same","players":1,"boards":[],"deck":[]}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); ['round', 'level', 'players', 'next6'].forEach((k) => localStorage.setItem('paintpots:v2:game:picture-lotto:' + k, ${JSON.stringify(junk)}));`);
        await b.open(`?junk=${Math.random()}#picture-lotto`);
        const ok = await b.until(`(() => { const d = document.querySelector('${S} .play-stage')?.dataset; return d && d.phase === 'deck' && d.covered === '0' && d.level === '4' && d.players === '1'; })()`, 5000) >= 0;
        b.check(`saved ${junk} starts a fresh round`, ok);
      }
      // saved rounds that don't add up start a fresh round too
      const board = (ps, c = []) => ps.map((p, i) => ({ p, c: c[i] || null, t: 0 }));
      const six = ['bunny', 'kitten', 'puppy', 'car', 'train', 'sun'];
      const bad = [
        { v: 1, level: 4, mode: 'same', players: 1, boards: [board(six)], deck: ['bunny', 'kitten', 'puppy', 'car', 'train', 'moon'], up: null, face: true },
        { v: 1, level: 4, mode: 'same', players: 1, boards: [board(six, ['kitten'])], deck: ['kitten', 'puppy', 'car', 'train', 'sun'], up: null, face: true },
        { v: 1, level: 4, mode: 'same', players: 2, boards: [board(six)], deck: six, up: null, face: true },
        { v: 1, level: 5, mode: 'same', players: 1, boards: [board(six)], deck: six, up: null, face: true },
        { v: 1, level: 4, mode: 'same', players: 1, boards: [board(six)], deck: six.slice(1), up: 'nothing', face: true },
      ];
      for (const r of bad) {
        await start(b, { level: 4, players: 1, round: r });
        const s4 = await st(b);
        b.check(`a saved round that doesn't add up starts afresh (${JSON.stringify(r).slice(0, 60)}…)`, s4.covered === 0 && s4.left === 6 && s4.phase === 'deck' &&
          (await b.ev(`[...document.querySelectorAll('${S} .pl-sq')].map((e) => e.dataset.pic).join()`)) !== six.join(), JSON.stringify(s4));
      }
      // and one that does opens where it was
      await start(b, { level: 4, players: 1, round: { v: 1, level: 4, mode: 'same', players: 1, boards: [board(six, [null, 'kitten'])], deck: ['car', 'bunny', 'train', 'sun'], up: 'puppy', face: true } });
      s = await st(b);
      b.check('a saved round opens where it was', s.covered === 1 && s.up === 'puppy' && s.left === 4 &&
        (await b.ev(`[...document.querySelectorAll('${S} .pl-sq')].map((e) => e.dataset.pic).join()`)) === six.join(), JSON.stringify(s));
    },
  },
  'lotto-bar': {
    about: 'Picture Lotto upright: the bar fits the game\'s name, its players button and its three levels, in English and Portuguese, on an iPad Air and an iPad mini',
    quick: true,
    async run(b) {
      for (const [width, height] of [[820, 1180], [744, 1133]]) {
        await b.ipad({ width, height });
        for (const lang of ['en', 'pt']) {
          await start(b, { lang });
          const r = await b.ev(`(() => { const s = document.getElementById('game-picture-lotto'), bar = s.querySelector('.bar'), h = s.querySelector('h2'), box = (e) => e.getBoundingClientRect();
            const last = [...bar.querySelectorAll('.btn, .size')].reduce((m, e) => Math.max(m, box(e).right), 0), c = document.createElement('canvas').getContext('2d');
            c.font = getComputedStyle(h).font;
            const spare = Math.floor(h.clientWidth - c.measureText(h.textContent).width);
            return { title: h.textContent, cut: h.scrollWidth > h.clientWidth || spare < 10, spare, over: bar.scrollWidth > bar.clientWidth || last > box(bar).right + 1,
              clash: box(h).right > box(s.querySelector('.game-tools')).left, small: [...bar.querySelectorAll('.game-tools .btn, .game-tools .size')].some((e) => box(e).height < 44) }; })()`);
          b.check(`${width}x${height} in ${lang}: "${r.title}" shows whole, and the buttons fit beside it`, !r.cut && !r.over && !r.clash && !r.small, JSON.stringify(r));
        }
      }
    },
  },
  // Not in the default run: pictures of the game mid-play, for looking at (tools/out/lotto-look/).
  'lotto-look': {
    about: 'Picture Lotto mid-play, shot at each level with one to four boards, upright and sideways, in both languages and themes',
    async run(b) {
      const dir = path.join(process.cwd(), 'tools', 'out', 'lotto-look');
      fs.mkdirSync(dir, { recursive: true });
      for (const [w, h] of [[820, 1180], [1180, 820], [744, 1133]]) {
        await b.ipad({ width: w, height: h });
        for (const [lvl, pl, lang, dark] of [[4, 1, 'en', false], [5, 2, 'pt', false], [6, 3, 'en', true], [5, 4, 'pt', false], [6, 2, 'pt', true]]) {
          await start(b, { level: lvl, players: pl, lang });
          if (dark) await b.ev(`document.documentElement.dataset.theme = 'dark'`);
          for (let k = 0; k < pl * 2 + 1; k++) { await move(b); await sleep(80); }
          if ((await st(b)).phase === 'deck') await flip(b);
          await sleep(900);
          await b.shot(path.join(dir, `lotto-${lvl}-${pl}p-${lang}-${w}x${h}${dark ? '-dark' : ''}.png`));
        }
      }
      // every drawing of our own, on one board at a time
      await b.ipad({ width: 820, height: 1180 });
      const sheet = (level, mode, ps, deck) => ({ v: 1, level, mode, players: 1, boards: [ps.map((p) => ({ p, c: null, t: 0 }))], deck, up: null, face: true });
      const O = { day: 'night', night: 'day', hot: 'cold', cold: 'hot', big: 'small', small: 'big', full: 'empty', empty: 'full', up: 'down', down: 'up', awake: 'asleep', asleep: 'awake', open: 'shut', shut: 'open', on: 'off', off: 'on' };
      const sheets = [
        sheet(6, 'opp', ['day', 'night', 'hot', 'cold', 'big', 'small'], ['day', 'night', 'hot', 'cold', 'big', 'small'].map((p) => O[p])),
        sheet(6, 'opp', ['full', 'empty', 'up', 'down', 'awake', 'asleep'], ['full', 'empty', 'up', 'down', 'awake', 'asleep'].map((p) => O[p])),
        sheet(6, 'opp', ['open', 'shut', 'on', 'off', 'day', 'night'], ['open', 'shut', 'on', 'off', 'day', 'night'].map((p) => O[p])),
        sheet(5, 'kind', ['apple', 'banana', 'strawberry', 'pear', 'orange', 'cherries'], ['grapes', 'watermelon', 'apple', 'banana', 'pear', 'orange']),
        sheet(5, 'kind', ['grapes', 'watermelon', 'moon', 'cloud', 'boat', 'bus'], ['apple', 'cherries', 'sun', 'star', 'car', 'train']),
      ];
      for (let k = 0; k < sheets.length; k++) {
        await start(b, { level: sheets[k].level, players: 1, round: sheets[k] });
        await sleep(500);
        await b.shot(path.join(dir, `art-${k + 1}.png`));
      }
      b.check('shots taken', true);
    },
  },
};
