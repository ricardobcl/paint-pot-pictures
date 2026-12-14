// Finding games on the games screen: the paint pot's ideas, the mark on games added since she started, the shelves'
// pictures, and the arrow that says there are more games below.
const OPENED = 'paintpots:v2:opened';
const opened = (b) => b.ev(`(() => { try { return JSON.parse(localStorage.getItem('${OPENED}')); } catch (e) { return 'junk'; } })()`);
const IDEA = `document.getElementById('games').dataset.idea`;
// Tap the paint pot (or click it, with tap false), and the id of the game it offers. With look, wait for the hand to
// come, and say whether the bubble with the game is all on the screen.
async function askPot(b, { tap = true, look = true } = {}) {
  const p = await b.at('#mascot');
  if (tap) await b.tap(p.x, p.y); else await b.click(p.x, p.y);
  await b.until(`!!${IDEA}`, 2000);
  const id = await b.ev(IDEA);
  if (!look) return { id };
  await b.until(`!!document.querySelector('.hand')`, 4000);
  const seen = await b.settle(`(() => { const e = document.getElementById('idea'), r = e.getBoundingClientRect();
    return !e.hidden && e.dataset.id === '${id}' && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && r.width > 100; })()`);
  return { id, seen };
}
// How many games the games screen has, and how many of them the paint pot offers (not the sticker book, nor the
// game for little visitors).
const TILES = `document.querySelectorAll('.game').length`;
const OFFERED = `document.querySelectorAll('.game:not(#go-sticker-book):not(#go-peekaboo-farm)').length`;
// A place on the games screen with nothing to tap: beside the first shelf's name.
const EMPTY = `(() => { const r = document.querySelector('.shelf-say').getBoundingClientRect(); return { x: r.right + 60, y: r.top + r.height / 2 }; })()`;

// The grown-ups' gate: tap the button, answer the sum.
async function key(b, k) { const p = await b.at(`.gate-keys [data-k="${k}"]`); await b.tap(p.x, p.y); }
async function openCorner(b) {
  const c = await b.at('#corner');
  await b.tap(c.x, c.y);
  await b.until(`!!document.querySelector('.gate-q')`, 3000);
  const sum = await b.ev(`(() => { const [a, c] = document.querySelector('.gate-q').textContent.match(/\\d+/g).map(Number); return a + c; })()`);
  for (const d of String(sum)) await key(b, d);
  await key(b, 'ok');
  return (await b.until(`!!document.querySelector('.gate .corner-games .corner-game')`, 3000)) >= 0;
}

export default {
  'finding-ideas': {
    about: "The paint pot, tapped, offers a game she hasn't opened in a bubble that opens it, and rings its tile; each tap offers another, never the game she just left",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:game:bakery:level', '1'); localStorage.setItem('paintpots:v2:dots', '["heart"]')`);
      await b.reload();
      await b.showing('hub', 5000);
      const o = await opened(b), tiles = await b.ev(TILES), n = await b.ev(OFFERED);
      b.check('the first time, every game is one she knows, and her saved play counts as opened', o && o.known.length === tiles && o.at.bakery === 1 && o.at.dots === 1 && Object.keys(o.at).length === 2, JSON.stringify(o));
      b.check('no game has the new mark', await b.ev(`document.querySelectorAll('.game.is-new').length`) === 0);
      // before she opens anything, the games with saved play aren't "the one she just left": they come round last
      const first = [];
      for (let k = 0; k < n; k++) first.push((await askPot(b, { look: false })).id);
      b.check('every game comes round, those with saved play last', new Set(first).size === n && first.slice(n - 2).sort().join() === 'bakery,dots', first.join());
      await b.reload();
      await b.showing('hub', 5000);
      const offered = [];
      for (let k = 0; k < 4; k++) {
        const { id, seen } = await askPot(b);
        offered.push(id);
        b.check(`idea ${k + 1}: ${id} pops up beside the paint pot, a hand taps it, and its tile is ringed`, seen && await b.ev(`document.querySelectorAll('.game.idea').length === 1 && document.getElementById('go-${id}').classList.contains('idea')`));
      }
      b.check('each idea is a game she has never opened, and none comes twice', new Set(offered).size === 4 && offered.every((id) => !['bakery', 'dots', 'sticker-book'].includes(id)), offered.join());
      // a touch anywhere else takes the idea away
      const e = await b.ev(EMPTY);
      await b.tap(e.x, e.y);
      b.check('a touch somewhere else takes the idea away', await b.until(`!document.querySelector('.game.idea') && !${IDEA} && document.getElementById('idea').hidden`, 2000) >= 0);
      b.check('and stays on the games screen', await b.showing('hub', 500) >= 0);
      // she taps the bubble, and comes back: that game is now the one she just left, so it isn't offered
      const last = (await askPot(b)).id;
      const bub = await b.at('#idea');
      await b.tap(bub.x, bub.y);
      b.check('tapping the bubble opens its game', await b.until(`document.getElementById('hub-screen').hidden && !document.getElementById('game-${last}')?.hidden`, 5000) >= 0, last);
      const at = (await opened(b))?.at?.[last];
      b.check('opening a game notes when', at > 1e12, String(at));
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      // the games not offered yet come once each, those she played long ago last; then they come round again
      const again = [], rest = n - offered.length - 1;
      for (let k = 0; k < n; k++) again.push((await askPot(b, { look: false })).id);
      const round = again.slice(0, rest);
      b.check('the games not offered yet come once each, those she has played last', new Set(round).size === rest && !round.some((id) => offered.includes(id) || id === last) && round.slice(rest - 2).sort().join() === 'bakery,dots', again.join());
      b.check('the game she just left is never offered', !again.includes(last), again.join());
      // leaving the games screen while the hand is on its way: nothing is left behind
      await askPot(b, { look: false });
      await b.ev(`location.hash = 'memory'`);
      await b.showing('memory', 5000);
      await b.ev(`new Promise((r) => setTimeout(r, 1000))`);
      b.check('leaving takes the idea and the hand away', await b.ev(`!document.querySelector('.game.idea') && !document.querySelector('.hand') && document.getElementById('idea').hidden`));
    },
  },
  'finding-new': {
    about: 'A game added since she started has the mark of fresh paint, the paint pot offers it first, and opening it takes the mark away',
    quick: true,
    async run(b) {
      await b.open('');
      await b.ev(`localStorage.clear(); const ids = [...document.querySelectorAll('.game')].map((e) => e.id.slice(3));
        localStorage.setItem('${OPENED}', JSON.stringify({ known: ids.filter((id) => id !== 'echo-bells' && id !== 'paint'), at: { 'tidy-up': 5 } }))`);
      await b.reload();
      await b.showing('hub', 5000);
      const marked = await b.ev(`[...document.querySelectorAll('.game.is-new')].map((e) => e.id.slice(3)).sort().join()`);
      b.check('the two games she has never seen have the mark', marked === 'echo-bells,paint', marked);
      b.check('the mark shows', await b.ev(`getComputedStyle(document.querySelector('#go-paint .game-new')).display !== 'none' && getComputedStyle(document.querySelector('#go-memory .game-new')).display === 'none'`));
      const first = (await askPot(b, { tap: false })).id, second = (await askPot(b, { tap: false })).id;
      b.check('the paint pot offers the new games first', [first, second].sort().join() === 'echo-bells,paint', `${first}, ${second}`);
      await b.ev(`location.hash = 'paint'`);
      await b.showing('shelf', 10000);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('opening it takes its mark away', await b.ev(`!document.getElementById('go-paint').classList.contains('is-new') && document.getElementById('go-echo-bells').classList.contains('is-new')`));
      await b.reload();
      await b.showing('hub', 5000);
      b.check('and it stays away', await b.ev(`[...document.querySelectorAll('.game.is-new')].map((e) => e.id).join()`) === 'go-echo-bells');
      // junk in the store: the games screen still works, and starts keeping track afresh
      await b.ev(`localStorage.setItem('${OPENED}', '{"known": 5, "at": []')`);
      await b.reload();
      await b.showing('hub', 5000);
      const o = await opened(b);
      b.check('junk saved is replaced, and nothing is marked', o && o.known.length === await b.ev(TILES) && await b.ev(`document.querySelectorAll('.game.is-new').length`) === 0, JSON.stringify(o));
    },
  },
  'finding-corner': {
    about: "The grown-ups' corner shows every game, faded where it was never opened, with the day it last was; a game tapped there is the paint pot's next idea",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear(); const ids = [...document.querySelectorAll('.game')].map((e) => e.id.slice(3));
        localStorage.setItem('${OPENED}', JSON.stringify({ known: ids, at: { bakery: Date.now() - 86400000, dots: 1 } }))`);
      await b.open('?gate#');
      await b.showing('hub', 5000);
      b.check('the gate opens on the corner', await openCorner(b));
      const tiles = await b.ev(TILES);
      const seen = await b.ev(`(() => { const g = [...document.querySelectorAll('.gate .corner-game')], when = (id) => g.find((e) => e.dataset.id === id).querySelector('.corner-when').textContent;
        return { n: g.length, never: g.filter((e) => e.classList.contains('never')).length, bakery: when('bakery'), dots: when('dots'), memory: when('memory') }; })()`);
      b.check('every game is there, faded but for the two she has played', seen.n === tiles && seen.never === tiles - 2, JSON.stringify(seen));
      b.check('with the day she last played, "Played" for saved play from before, and "Not yet"', /\d/.test(seen.bakery) && seen.dots === 'Played' && seen.memory === 'Not yet', JSON.stringify(seen));
      const pick = async (id) => { await b.ev(`document.querySelector('.gate .corner-game[data-id="${id}"]').scrollIntoView({ block: 'center' })`); const p = await b.at(`.gate .corner-game[data-id="${id}"]`); await b.tap(p.x, p.y); };
      await pick('echo-bells');
      b.check('tapped, a game is the next idea, and the corner says so', await b.ev(`localStorage.getItem('paintpots:v2:next-idea') === 'echo-bells' && document.querySelector('.gate .corner-game[data-id="echo-bells"]').getAttribute('aria-pressed') === 'true' && /Echo Bells/.test(document.querySelector('.gate .corner-next').textContent)`));
      await pick('echo-bells');
      b.check('tapped again, it isn\'t', await b.ev(`!localStorage.getItem('paintpots:v2:next-idea') && document.querySelector('.gate .corner-next').hidden && !document.querySelector('.gate .corner-game[aria-pressed="true"]')`));
      await pick('memory');
      await b.ev(`document.querySelector('.gate-close').click()`);
      await b.until(`!document.querySelector('.gate')`, 2000);
      const first = (await askPot(b, { look: false })).id, second = (await askPot(b, { look: false })).id;
      b.check('the paint pot offers it next, once', first === 'memory' && second !== 'memory' && !(await b.ev(`localStorage.getItem('paintpots:v2:next-idea')`)), `${first}, ${second}`);
    },
  },
  'finding-rows': {
    about: 'Each shelf is one row that she swipes sideways; a long row shows part of its next tile at the edge, and keeps where she left it',
    quick: true,
    async run(b) {
      for (const size of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }, { width: 744, height: 1133 }]) {
        await b.ipad(size);
        await b.open('');
        await b.showing('hub', 5000);
        const tag = `${size.width}x${size.height}`;
        await b.ev(`new Promise((r) => setTimeout(r, 1500))`);   // the tiles have popped in
        const rows = await b.ev(`[...document.querySelectorAll('.game-shelf .games')].map((r) => { const t = [...r.children].map((e) => e.getBoundingClientRect());
          return { one: [...r.children].every((e) => e.offsetTop === r.children[0].offsetTop), w: r.children[0].offsetWidth, peek: t.some((x) => x.left < innerWidth - 30 && x.right > innerWidth + 10), long: r.scrollWidth > r.clientWidth + 2 }; })`);
        b.check(`${tag}: every shelf is one row of tiles at least 140 px wide`, rows.every((r) => r.one && r.w >= 140), JSON.stringify(rows));
        b.check(`${tag}: a row too long for the screen shows part of its next tile at the edge`, rows.filter((r) => r.long).every((r) => r.peek) && rows.some((r) => r.long), JSON.stringify(rows));
        b.check(`${tag}: and the page never scrolls sideways`, await b.ev(`document.getElementById('hub-screen').scrollWidth <= document.getElementById('hub-screen').clientWidth`));
      }
      // she swipes the puzzles row along, opens a game and comes back: the row is where she left it
      await b.ev(`document.getElementById('shelf-look').scrollIntoView({ block: 'center' })`);
      const t = await b.at('#go-memory');
      await b.swipe([[t.x + 60, t.y], [t.x - 200, t.y]], 8);
      const x = await b.settle(`document.querySelector('#shelf-look .games').scrollLeft`);
      b.check('a swipe moves the row along', x > 100, String(x));
      await b.ev(`location.hash = 'memory'`);
      await b.showing('memory', 5000);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      const back = await b.ev(`document.querySelector('#shelf-look .games').scrollLeft`);
      b.check('back from a game, the row is where she left it', Math.abs(back - x) < 2, `${x} -> ${back}`);
      // the paint pot's idea for a game out of sight along its row brings it into sight, sideways only
      await b.ev(`document.querySelector('#shelf-look .games').scrollLeft = 0; document.getElementById('hub-screen').scrollTop = 0`);
      const last = await b.ev(`[...document.querySelectorAll('.game-shelf .games')].find((r) => r.scrollWidth > r.clientWidth + 2).lastElementChild.id.slice(3)`);
      await b.ev(`localStorage.setItem('paintpots:v2:next-idea', '${last}')`);
      const top = await b.ev(`document.getElementById('hub-screen').scrollTop`);
      b.check(`the paint pot's idea, ${last}, is at the end of a row`, (await askPot(b, { look: false })).id === last);
      b.check('its tile is brought into sight along its row', await b.until(`(() => { const r = document.getElementById('go-${last}').getBoundingClientRect(), row = document.getElementById('go-${last}').parentElement.getBoundingClientRect(); return r.left >= row.left - 1 && r.right <= row.right + 1; })()`, 3000) >= 0);
      b.check('and the page stays where it was', await b.ev(`document.getElementById('hub-screen').scrollTop`) === top);
    },
  },
  'finding-more': {
    about: "The shelves' names have pictures and are said when tapped; a round arrow shows there are more games below, until she scrolls",
    quick: true,
    async run(b) {
      for (const size of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }, { width: 744, height: 1133 }]) {
        await b.ipad(size);
        await b.open('');
        await b.showing('hub', 5000);
        const tag = `${size.width}x${size.height}`;
        b.check(`${tag}: the arrow shows on the first screen`, await b.until(`!document.getElementById('more-games').hidden`, 3000) >= 0);
        const m = await b.at('#more-games');
        b.check(`${tag}: it sits low in the middle, clear of the corners`, m && m.y > size.height - 120 && m.y < size.height - 30 && Math.abs(m.x - size.width / 2) < 2, JSON.stringify(m));
        await b.tap(m.x, m.y);
        const top = await b.settle(`document.getElementById('hub-screen').scrollTop`);
        b.check(`${tag}: tapped, it scrolls down most of a screen, and goes`, top > size.height * 0.5 && await b.ev(`document.getElementById('more-games').hidden`), String(top));
        await b.ev(`document.getElementById('hub-screen').scrollTo(0, 0)`);
        b.check(`${tag}: back at the top, it's there again`, await b.until(`!document.getElementById('more-games').hidden`, 2000) >= 0);
        await b.ev(`document.getElementById('hub-screen').scrollTo(0, 1e5)`);
        b.check(`${tag}: at the bottom, it's gone`, await b.until(`document.getElementById('more-games').hidden`, 2000) >= 0);
      }
      const shelves = await b.ev(`[...document.querySelectorAll('.game-shelf')].map((s) => !!s.querySelector('.shelf-say svg path') && s.querySelector('.shelf-say').getBoundingClientRect().height >= 50)`);
      b.check('every shelf has a picture by its name, on a button big enough for a finger', shelves.length >= 5 && shelves.every(Boolean), shelves.join());
      await b.ev(`document.getElementById('shelf-think').scrollIntoView({ block: 'center' })`);
      const h = await b.at('#shelf-think .shelf-say');
      await b.tap(h.x, h.y);
      const [moving, all] = await b.ev(`[[...document.querySelectorAll('#shelf-think .game')].filter((t) => t.getAnimations().length).length, document.querySelectorAll('#shelf-think .game').length]`);
      b.check("a shelf's name, tapped, makes its games wave", moving === all && all >= 5, `${moving} of ${all}`);
      b.check('and stays on the games screen', (await b.showing('hub', 1000)) >= 0);
    },
  },
};
