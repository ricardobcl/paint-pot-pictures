// Finding games on the games screen: its places, the paint pot's ideas, and the mark on games added since she started.
const OPENED = 'paintpots:v2:opened';
const opened = (b) => b.ev(`(() => { try { return JSON.parse(localStorage.getItem('${OPENED}')); } catch (e) { return 'junk'; } })()`);
const IDEA = `document.getElementById('games').dataset.idea`;
// Tap the paint pot (or click it, with tap false), and the id of the game it offers. With look, wait for the hand to
// come, and say whether the game's tile is all on the screen with the hand on it.
async function askPot(b, { tap = true, look = true } = {}) {
  const p = await b.at('#mascot');
  if (tap) await b.tap(p.x, p.y); else await b.click(p.x, p.y);
  await b.until(`!!${IDEA}`, 2000);
  const id = await b.ev(IDEA);
  if (!look) return { id };
  await b.until(`!!document.querySelector('.hand')`, 4000);
  const seen = await b.settle(`(() => { const r = document.getElementById('go-${id}').getBoundingClientRect();
    return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && r.width > 100; })()`);
  return { id, seen };
}
// How many games the games screen has, and how many of them the paint pot offers (not the sticker book, nor the
// game for little visitors).
const TILES = `document.querySelectorAll('.game').length`;
const OFFERED = `document.querySelectorAll('.game:not(#go-sticker-book):not(#go-peekaboo-farm)').length`;
// Somewhere on the games screen with nothing to tap: beside the open place's name.
const EMPTY = `(() => { const r = document.querySelector('.game-shelf:not([hidden]) .room-name').getBoundingClientRect(); return { x: r.right + 60, y: r.top + r.height / 2 }; })()`;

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
    about: "The paint pot, tapped, offers a game she hasn't opened: its place opens and a hand taps its ringed tile; each tap offers another, never the game she just left",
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
        b.check(`idea ${k + 1}: ${id}'s place opens, and a hand taps its ringed tile`, seen && await b.ev(`document.querySelectorAll('.game.idea').length === 1 && document.getElementById('go-${id}').classList.contains('idea') && document.querySelector('.place[aria-current="true"]').dataset.id === document.getElementById('go-${id}').closest('.game-shelf').id.slice(6)`));
      }
      b.check('each idea is a game she has never opened, and none comes twice', new Set(offered).size === 4 && offered.every((id) => !['bakery', 'dots', 'sticker-book'].includes(id)), offered.join());
      // a touch anywhere else takes the idea away
      const e = await b.ev(EMPTY);
      await b.tap(e.x, e.y);
      b.check('a touch somewhere else takes the idea away', await b.until(`!document.querySelector('.game.idea') && !${IDEA}`, 2000) >= 0);
      b.check('and stays on the games screen', await b.showing('hub', 500) >= 0);
      // she taps the tile, and comes back: that game is now the one she just left, so it isn't offered
      const last = (await askPot(b)).id;
      const tile = await b.at('.game.idea');
      await b.tap(tile.x, tile.y);
      b.check('tapping the ringed tile opens its game', await b.until(`document.getElementById('hub-screen').hidden && !document.getElementById('game-${last}')?.hidden`, 5000) >= 0, last);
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
      b.check('leaving takes the idea and the hand away', await b.ev(`!document.querySelector('.game.idea') && !document.querySelector('.hand')`));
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
      const places = () => b.ev(`[...document.querySelectorAll('.place')].filter((e) => getComputedStyle(e.querySelector('.game-new')).display !== 'none').map((e) => e.dataset.id).join()`);
      b.check('and on the places they live in', await places() === 'studio,music', await places());
      const first = (await askPot(b, { tap: false })).id, second = (await askPot(b, { tap: false })).id;
      b.check('the paint pot offers the new games first', [first, second].sort().join() === 'echo-bells,paint', `${first}, ${second}`);
      await b.ev(`location.hash = 'paint'`);
      await b.showing('shelf', 10000);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('opening it takes its mark away', await b.ev(`!document.getElementById('go-paint').classList.contains('is-new') && document.getElementById('go-echo-bells').classList.contains('is-new')`));
      b.check('and its place\'s', await places() === 'music', await places());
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
  'finding-places': {
    about: 'Every game is in one place; each place shows all its games at once on an iPad, with nothing to scroll and no name cut short, in both languages',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      for (const lang of ['en', 'pt']) {
        await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${lang}' }))`);
        for (const [width, height] of [[744, 1133], [1133, 744], [820, 1180], [1180, 820], [1024, 1366], [1366, 1024]]) {
          await b.ipad({ width, height });
          await b.open(`?${lang}#`);
          await b.showing('hub', 5000);
          const seen = await b.ev(`(async () => {
            await document.fonts.ready;
            const hub = document.getElementById('hub-screen'), out = [], games = [];
            for (const p of document.querySelectorAll('.place')) {
              p.click();
              await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              const open = [...document.querySelectorAll('.game-shelf:not([hidden])')], tiles = open.length === 1 ? [...open[0].querySelectorAll('.game')] : [];
              const r = p.getBoundingClientRect(), foot = document.querySelector('.grown-ups').offsetTop, names = [p.querySelector('.place-name'), ...tiles.map((t) => t.querySelector('.game-name'))];
              games.push(...tiles.map((t) => t.id));
              if (!tiles.length) out.push(p.dataset.id + ' does not open');
              if (hub.scrollHeight > hub.clientHeight || hub.scrollWidth > hub.clientWidth) out.push(p.dataset.id + ' scrolls');
              if (tiles.some((t) => t.offsetWidth < 140)) out.push(p.dataset.id + ' has small tiles');
              if (tiles.some((t) => t.offsetTop + t.offsetHeight > foot)) out.push(p.dataset.id + ' runs into the last line');
              if (names.some((n) => n.scrollWidth > n.parentElement.clientWidth)) out.push(p.dataset.id + ' has a name cut short');
              if (r.width < 90 || r.height < 80 || r.left < 0 || r.bottom > innerHeight + 1) out.push(p.dataset.id + ' is small or off the screen');
              if (p.getAttribute('aria-current') !== 'true' || document.querySelectorAll('.place[aria-current="true"]').length !== 1) out.push(p.dataset.id + ' is not the one marked');
            }
            return { out, n: games.length, once: new Set(games).size, all: ${TILES} };
          })()`);
          b.check(`${lang} ${width}x${height}: every game in sight in its place`, !seen.out.length && seen.n === seen.all && seen.once === seen.all, JSON.stringify(seen));
        }
      }
    },
  },
  'finding-place': {
    about: "A place opens when tapped, its picture on a button big enough for a finger; tapped again its games wave; it's open again after a game, a reload and a turn; on a phone it scrolls",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.showing('hub', 5000);
      const open = () => b.ev(`[...document.querySelectorAll('.game-shelf:not([hidden])')].map((e) => e.id.slice(6)).join()`);
      b.check('the art studio is open the first time', await open() === 'studio', await open());
      b.check('every place has a picture and a name', await b.ev(`[...document.querySelectorAll('.place')].every((p) => p.querySelector('svg path') && p.getAttribute('aria-label') === p.querySelector('.place-name').textContent && p.textContent.trim())`));
      const tap = async (id) => { const p = await b.at(`.place[data-id="${id}"]`); await b.tap(p.x, p.y); };
      await tap('toys');
      b.check('a place tapped opens', await b.until(`!document.getElementById('place-toys').hidden`, 2000) >= 0 && await open() === 'toys', await open());
      await b.ev(`new Promise((r) => setTimeout(r, 1000))`);   // the tiles have popped in
      const waving = `[...document.querySelectorAll('#place-toys .game')].filter((t) => t.getAnimations().length).length`;
      const before = await b.ev(waving);
      await tap('toys');
      const now = await b.ev(waving), all = await b.ev(`document.querySelectorAll('#place-toys .game').length`);
      b.check('tapped while open, its games wave', !before && now === all && all >= 5, `${before}, ${now} of ${all}`);
      b.check('and it stays on the games screen', await b.showing('hub', 1000) >= 0 && await open() === 'toys');
      const t = await b.tile('memory');
      await b.tap(t.x, t.y);
      await b.showing('memory', 5000);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('back from a game, the place is still open', await open() === 'toys', await open());
      await b.reload();
      await b.showing('hub', 5000);
      b.check('after a reload too', await open() === 'toys', await open());
      const wide = () => b.ev(`document.querySelector('#place-toys .game').offsetWidth`);
      const w0 = await wide();
      await b.ipad({ width: 1180, height: 820 });
      await b.settle(`document.querySelector('#place-toys .game').offsetWidth`);
      b.check('turned, its tiles are sized again and all in sight', await wide() !== w0 && await b.ev(`document.getElementById('hub-screen').scrollHeight <= document.getElementById('hub-screen').clientHeight`), `${w0}, ${await wide()}`);
      await b.ev(`localStorage.setItem('paintpots:v2:place', 'no-such-place')`);
      await b.reload();
      await b.showing('hub', 5000);
      b.check('junk saved opens the first place', await open() === 'studio', await open());
      await b.ipad({ width: 390, height: 844 });
      await tap('toys');
      await b.settle(`document.querySelector('#place-toys .game').offsetWidth`);
      const phone = await b.ev(`(() => { const h = document.getElementById('hub-screen'); h.scrollTop = 1e5; const l = document.querySelector('#place-toys .game:last-child').getBoundingClientRect(), p = document.querySelector('.places').getBoundingClientRect();
        return { w: document.querySelector('#place-toys .game').offsetWidth, sideways: h.scrollWidth > h.clientWidth, last: l.bottom <= innerHeight && l.top > 0, places: Math.abs(p.top) < 1 && Math.abs(p.bottom - innerHeight) < 1 }; })()`);
      b.check('on a phone the tiles stay big enough for a finger, the place scrolls, and the places stay put', phone.w >= 110 && !phone.sideways && phone.last && phone.places, JSON.stringify(phone));
    },
  },
};
