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
