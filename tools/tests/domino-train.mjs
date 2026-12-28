// Domino Train: whole games played by touch at each level, one player with the friendly teddy and two players; a
// domino that doesn't fit, one dragged to the track, the driver's domino for a hand with none that fits; leaving and
// coming back, reloading, turning the iPad mid-game and mid-ride, broken saves; and the bar fitting its name upright.
const S = '#game-domino-train';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const K = (k) => `paintpots:v2:game:domino-train:${k}`;
const st = (b) => b.ev(`(() => { const d = document.querySelector('${S} .play-stage')?.dataset || {};
  return { phase: d.phase || '', turn: +d.turn, laid: +d.laid, len: +d.len, open: +d.open, need: +d.need, kind: d.kind, level: +d.level, players: +d.players, hands: d.hands }; })()`);
const doneShown = (b) => b.ev(`!document.querySelector('${S} .done').hidden`);
const savedGame = (b) => b.ev(`JSON.parse(localStorage.getItem('${K('game')}'))`);
// Every pair of touching ends in a saved track joins by its kind's rule.
const joined = (g) => g.track.every((d, i) => !i || (g.kind === 'six' ? g.track[i - 1].v[1] + d.v[0] === 6 : g.track[i - 1].v[1] === d.v[0]));

async function start(b, { level = 4, players = 1, game = null, lang = 'en', next6 = null } = {}) {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${K('level')}', '${level}'); localStorage.setItem('${K('players')}', '${players}');
    localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${lang}' }));
    ${next6 ? `localStorage.setItem('${K('next6')}', '"${next6}"');` : ''}
    ${game ? `localStorage.setItem('${K('game')}', ${JSON.stringify(JSON.stringify(game))});` : ''}`);
  await b.open(`?t=${Math.random()}#domino-train`);
  return b.until(`!!document.querySelector('${S} .play-stage')?.dataset.phase && document.querySelectorAll('${S} .dt-dom').length > 3`, 8000);
}
// Her move, if it's a person's turn: tap a domino of the playing hand that fits (or one that doesn't, with wrong).
async function move(b, wrong = false) {
  const s = await st(b);
  if (s.phase !== 'turn') return '';
  const d = await b.at(`${S} .dt-dom.in-hand[data-side="${s.turn}"][data-fits="${wrong ? 0 : 1}"]`);
  if (!d) return '';
  await b.tap(d.x, d.y);
  return 'tap';
}
async function playOut(b, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end && !(await doneShown(b))) { await move(b); await sleep(200); }
  return doneShown(b);
}
// The dominoes, the train and the faces all inside the stage, and every domino in a hand at least 56 px tall.
const fits = (b) => b.ev(`(() => { const s = document.querySelector('${S} .play-stage').getBoundingClientRect();
  const els = [...document.querySelectorAll('${S} .dt-dom, ${S} .dt-train, ${S} .dt-face')];
  const inside = els.every((e) => { const r = e.getBoundingClientRect(); return r.left >= s.left - 2 && r.right <= s.right + 2 && r.top >= s.top - 2 && r.bottom <= s.bottom + 2; });
  const small = [...document.querySelectorAll('${S} .dt-dom.in-hand')].map((e) => e.getBoundingClientRect().height).filter((h) => h < 56);
  return inside && !small.length; })()`);

export default {
  'domino-train': {
    about: 'Domino Train, age 4, one player: colored dominoes of 0 to 3 dots, she taps one that matches the end, the teddy plays its own turns, the track reaches the station and the train rides there',
    quick: true,
    async run(b) {
      await b.ipad();
      b.check('it opens with the driver\'s domino on the track and her hand glowing', await start(b) >= 0 &&
        await b.until(`document.querySelector('${S} .play-stage').dataset.laid === '0' && document.querySelectorAll('${S} .dt-tray.on').length === 1`, 3000) >= 0);
      let s = await st(b);
      b.check('level 4: colors, three dominoes in each hand, six to lay', s.kind === 'col' && s.hands.startsWith('3') && s.len === 6, JSON.stringify(s));
      b.check('upright, everything is on the stage and the dominoes in the hands are big enough', await fits(b));
      // wait for her turn (the driver may first hand her a domino)
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'turn'`, 6000);
      const open = (await st(b)).open;
      await move(b);
      b.check('a domino that fits goes on the track, its matching half against the end', await b.until(`JSON.parse(localStorage.getItem('${K('game')}')).track.length === 2`, 3000) >= 0 &&
        (await savedGame(b)).track[1].v[0] === open, JSON.stringify((await savedGame(b)).track));
      b.check('her hand is dealt another', await b.until(`document.querySelectorAll('${S} .dt-dom.in-hand[data-side="0"]').length === 3`, 3000) >= 0);
      b.check('the teddy plays its turn by itself', await b.until(`+document.querySelector('${S} .play-stage').dataset.laid >= 2`, 9000) >= 0, JSON.stringify(await st(b)));
      b.check('a whole game: the track reaches the station', await playOut(b, 60000), JSON.stringify(await st(b)));
      s = await st(b);
      const g = await savedGame(b);
      b.check('seven dominoes, every end matching the next, and the train at the station', s.laid === 6 && g.track.length === 7 && joined(g) && s.phase === 'done', JSON.stringify(g.track));
      const tr = await b.ev(`(() => { const t = document.querySelector('${S} .dt-train').getBoundingClientRect(), p = document.querySelector('${S} .dt-pass').getBoundingClientRect(); return Math.abs((t.left + t.right) / 2 - (p.left + p.right) / 2) < t.width; })()`);
      b.check('the engine stopped at the station', tr);
      const again = await b.at(`${S} .done .btn`);
      await b.tap(again.x, again.y);
      b.check('play again: a new track, with only the driver\'s domino', await b.until(`document.querySelector('${S} .play-stage').dataset.laid === '0' && document.querySelector('${S} .done').hidden`, 4000) >= 0);
    },
  },
  'domino-moves': {
    about: 'Domino Train: a domino that doesn\'t fit goes back, one dragged to the track is laid, the driver hands one over when none fits, and it all survives leaving, reloading and turning the iPad',
    quick: true,
    async run(b) {
      await b.ipad();
      // her hand has nothing that fits the 2 at the end: the driver gives her one
      await start(b, { level: 4, players: 1, game: { level: 4, kind: 'col', track: [{ v: [2, 2], n: [false, false] }], hands: [[{ v: [1, 3], n: [false, false] }, { v: [0, 1], n: [false, false] }, { v: [3, 3], n: [false, false] }],
        [{ v: [1, 1], n: [false, false] }, { v: [0, 3], n: [false, false] }, { v: [2, 3], n: [false, false] }]], turn: 0, over: false } });
      b.check('no domino fits: the driver hands her one that does', await b.until(`document.querySelectorAll('${S} .dt-dom.in-hand[data-side="0"]').length === 4 && !!document.querySelector('${S} .dt-dom.gift[data-fits="1"]')`, 6000) >= 0);
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'turn'`, 3000);
      // a wrong one: nothing laid, an oops, and it's still her turn
      await move(b, true);
      await sleep(500);
      let s = await st(b);
      b.check('a domino that doesn\'t fit goes back to her hand', s.laid === 0 && s.phase === 'turn' && s.hands.startsWith('4'), JSON.stringify(s));
      // dragged onto the track: laid
      const d = await b.at(`${S} .dt-dom.in-hand[data-side="0"][data-fits="1"]`), slot = await b.at(`${S} .dt-next`);
      await b.swipe([[d.x, d.y], [slot.x, slot.y]], 10);
      b.check('a domino dragged to the track is laid', await b.until(`document.querySelector('${S} .play-stage').dataset.laid === '1'`, 3000) >= 0);
      b.check('after the driver\'s domino, her hand is back to three', (await st(b)).hands.startsWith('3'));
      // leaving while the teddy is about to play, and coming back: it plays on
      await b.ev(`location.hash = ''`);
      await sleep(800);
      await b.ev(`location.hash = 'domino-train'`);
      await b.until(`!document.getElementById('game-domino-train').hidden`, 3000);
      b.check('back mid-game: the teddy plays its turn', await b.until(`+document.querySelector('${S} .play-stage').dataset.laid >= 2 && document.querySelector('${S} .play-stage').dataset.phase === 'turn'`, 10000) >= 0, JSON.stringify(await st(b)));
      // a reload keeps the track and the hands
      const before = await savedGame(b);
      await b.reload();
      await b.until(`document.querySelector('${S} .play-stage')?.dataset.phase === 'turn'`, 8000);
      const after = await savedGame(b);
      b.check('a reload keeps the track, the hands and whose turn it is', JSON.stringify(before.track) === JSON.stringify(after.track) && JSON.stringify(before.hands) === JSON.stringify(after.hands) &&
        (await st(b)).laid === before.track.length - 1, `${JSON.stringify(before.track)} -> ${JSON.stringify(after.track)}`);
      // turned sideways mid-game: everything on the stage, and the game goes on
      await b.rotate();
      await sleep(700);
      b.check('turned sideways: everything is on the stage', await fits(b));
      await move(b);
      b.check('sideways, a tap still lays a domino', await b.until(`+document.querySelector('${S} .play-stage').dataset.laid >= ${after.track.length}`, 3000) >= 0);
      b.check('a whole game sideways, to the station', await playOut(b, 60000), JSON.stringify(await st(b)));
      // turning back upright at the station
      await b.rotate();
      await sleep(700);
      b.check('turned upright at the station: everything on the stage, the done panel still there', await fits(b) && await doneShown(b));
      // after the station, a reload starts a new track
      await b.reload();
      b.check('after the station, a reload starts a new track', await b.until(`document.querySelector('${S} .play-stage')?.dataset.laid === '0' && document.querySelector('${S} .done').hidden`, 6000) >= 0);
    },
  },
  'domino-levels': {
    about: 'Domino Train at 5 and 6+, and for two: dots and numbers to 6, ends that make 6, big dots of five and more, two players taking turns, leaving mid-ride, the players button, and broken saves',
    quick: true,
    async run(b) {
      await b.ipad();
      // level 5, two players: both hands are played by touch; a 3 shown as a number matches three dots
      const D = (v, n = [false, false]) => ({ v, n });
      await start(b, { level: 5, players: 2, game: { level: 5, kind: 'dots', track: [D([3, 3])], hands: [[D([3, 5], [true, false]), D([1, 6]), D([0, 2], [false, true]), D([4, 4])],
        [D([5, 2]), D([6, 6], [true, true]), D([1, 4]), D([0, 0])]], turn: 0, over: false } });
      let s = await st(b);
      b.check('level 5: dots to 6, four dominoes in each hand, eight to lay', s.kind === 'dots' && s.hands.startsWith('4') && s.len === 8 && s.open === 3, JSON.stringify(s));
      b.check('a half can show its number instead of dots', (await b.ev(`[...document.querySelectorAll('${S} .dt-dom.in-hand[data-side="0"] text')].map((t) => t.textContent).join()`)) === '3,2');
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'turn'`, 6000);
      b.check('the number 3 is the one that fits three dots', (await b.ev(`[...document.querySelectorAll('${S} .dt-dom.in-hand[data-side="0"][data-fits="1"]')].map((e) => e.dataset.v).join('|')`)) === '3,5');
      await move(b);
      b.check('laid, the 3 against the three dots, the 5 at the end', await b.until(`document.querySelector('${S} .play-stage').dataset.open === '5'`, 3000) >= 0);
      b.check('two players: then it\'s the blue side\'s turn, waiting for a tap', await b.until(`(() => { const d = document.querySelector('${S} .play-stage').dataset; return d.turn === '1' && d.phase === 'turn'; })()`, 8000) >= 0, JSON.stringify(await st(b)));
      // the other side's domino can't be played out of turn
      const pink = await b.at(`${S} .dt-dom.in-hand[data-side="0"]`);
      await b.tap(pink.x, pink.y);
      await sleep(300);
      b.check('a domino of the hand that isn\'t playing stays put', (await st(b)).laid === 1);
      b.check('a whole two-player game at 5', await playOut(b, 90000), JSON.stringify(await st(b)));
      b.check('every end matches the next', joined(await savedGame(b)));
      // 6+: make six
      await start(b, { level: 6, players: 1, next6: 'six' });
      s = await st(b);
      b.check('6+: ends that make six', s.kind === 'six' && s.need === 6 - s.open, JSON.stringify(s));
      b.check('a whole game making six', await playOut(b, 90000), JSON.stringify(await st(b)));
      let g = await savedGame(b);
      b.check('every pair of touching ends adds up to six', g.kind === 'six' && joined(g) && g.track.length === 9, JSON.stringify(g.track));
      // and the next game at 6+: big dots, matched
      const again = await b.at(`${S} .done .btn`);
      await b.tap(again.x, again.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.laid === '0'`, 4000);
      s = await st(b);
      b.check('the next game at 6+: big dots, five and more', s.kind === 'big' && s.open >= 5 && s.open <= 9 && s.need === s.open, JSON.stringify(s));
      // the iPad turned during the ride: the train rides on from where it had got to, on the new screen's track
      const near = { level: 4, kind: 'col', track: Array.from({ length: 6 }, () => ({ v: [2, 2], n: [false, false] })), hands: [Array.from({ length: 3 }, () => ({ v: [2, 2], n: [false, false] })), Array.from({ length: 3 }, () => ({ v: [2, 2], n: [false, false] }))], turn: 0, over: false };
      await start(b, { level: 4, players: 1, game: near });
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'turn'`, 5000);
      await move(b);
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'ride'`, 5000);
      await sleep(1400);
      const TRAIN = `(() => { const t = document.querySelector('${S} .dt-train'), r = t.getBoundingClientRect(), s = document.querySelector('${S} .play-stage').getBoundingClientRect(), a = t.getAnimations()[0];
        return { inside: r.left >= s.left - 2 && r.right <= s.right + 2 && r.top >= s.top - 2 && r.bottom <= s.bottom + 2, at: a ? a.currentTime / a.effect.getTiming().duration : -1, phase: document.querySelector('${S} .play-stage').dataset.phase }; })()`;
      const r0 = await b.ev(TRAIN);
      await b.rotate();
      await b.frames(6);
      const r1 = await b.ev(TRAIN);
      b.check('turned during the ride, the train rides on from where it was', r0.phase === 'ride' && r1.phase === 'ride' && r1.inside && r1.at >= r0.at && r1.at > 0.1, JSON.stringify([r0, r1]));
      b.check('and it gets to the station', await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'done'`, 8000) >= 0 && await fits(b));
      await b.rotate();
      // leave during the ride to the station: the train is there when she comes back, and the sticker was hers already
      await start(b, { level: 6, players: 1, game: { level: 6, kind: 'big', track: [5, 7, 9, 6, 8, 5, 9, 7].reduce((t, v) => t.concat([{ v: [t.length ? t[t.length - 1].v[1] : v, v], n: [false, false] }]), []),
        hands: [[{ v: [7, 6], n: [false, false] }, { v: [5, 5], n: [false, false] }, { v: [8, 9], n: [false, false] }, { v: [6, 6], n: [false, false] }], [{ v: [5, 6], n: [false, false] }, { v: [9, 9], n: [false, false] }, { v: [5, 8], n: [false, false] }, { v: [6, 8], n: [false, false] }]], turn: 0, over: false } });
      const books = await b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]')).length`);
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'turn'`, 6000);
      await move(b);
      b.check('the last domino starts the ride', await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'ride'`, 5000) >= 0);
      b.check('the sticker is hers as the last domino lands', (await b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]')).length`)) === books + 1);
      await b.ev(`location.hash = ''`);
      await sleep(600);
      await b.ev(`location.hash = 'domino-train'`);
      b.check('back after leaving mid-ride: the train is at the station', await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'done' && !document.querySelector('${S} .done').hidden`, 4000) >= 0);
      b.check('and no second sticker', (await b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]')).length`)) === books + 1);
      // the players button: one player and the teddy, or two; remembered
      await start(b, { level: 4, players: 1 });
      b.check('one player: the button shows one person, and the teddy plays across the top', (await b.ev(`document.querySelector('${S} .dt-who').dataset.n`)) === '1' &&
        (await b.ev(`document.querySelectorAll('${S} .dt-face')[1].classList.contains('auto')`)));
      const who = await b.at(`${S} .dt-who`);
      await b.tap(who.x, who.y);
      b.check('the players button switches to two, and is remembered', (await b.ev(`localStorage.getItem('${K('players')}')`)) === '2' && !(await b.ev(`document.querySelectorAll('${S} .dt-face')[1].classList.contains('auto')`)));
      // the level buttons
      await b.ev(`document.querySelector('${S} .size[data-n="5"]').click()`);
      b.check('a level button starts a game at that level, and is remembered', (await st(b)).kind === 'dots' && (await b.ev(`localStorage.getItem('${K('level')}')`)) === '5');
      // broken saves start a fresh game at the easiest level
      for (const junk of ['{oops', 'null', '7', '[]', '{"level":4,"kind":"col","track":[],"hands":[[],[]],"turn":0}',
        '{"level":4,"kind":"col","track":[{"v":[1,1],"n":[false,false]},{"v":[2,3],"n":[false,false]}],"hands":[[],[]],"turn":0}',
        '{"level":4,"kind":"dots","track":[{"v":[1,1],"n":[false,false]}],"hands":[[],[]],"turn":0}', '{"level":4,"kind":"col","track":[{"v":[9,9],"n":[false,false]}],"hands":[[],[]],"turn":0}',
        '{"level":4,"kind":"col","track":[{"v":[1,1],"n":[false,false]}],"hands":[[],[]],"turn":3}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${K('game')}', ${JSON.stringify(junk)}); localStorage.setItem('${K('level')}', ${JSON.stringify(junk)}); localStorage.setItem('${K('players')}', ${JSON.stringify(junk)});`);
        await b.open(`?junk=${Math.random()}#domino-train`);
        const ok = await b.until(`document.querySelector('${S} .play-stage')?.dataset.laid === '0' && document.querySelector('${S} .play-stage').dataset.kind === 'col' && document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n === '4'`, 5000) >= 0;
        b.check(`saved game ${junk} starts a fresh one`, ok && !b.takeErrors().length);
      }
    },
  },
  'domino-bar': {
    about: 'Domino Train upright: the bar fits the game\'s name, its players button and its three levels, in English and Portuguese, on an iPad Air and an iPad mini',
    quick: true,
    async run(b) {
      for (const [width, height] of [[820, 1180], [744, 1133]]) {
        await b.ipad({ width, height });
        for (const lang of ['en', 'pt']) {
          await start(b, { lang });
          const r = await b.ev(`(() => { const s = document.getElementById('game-domino-train'), bar = s.querySelector('.bar'), h = s.querySelector('h2'), box = (e) => e.getBoundingClientRect();
            const last = [...bar.querySelectorAll('.btn, .size')].reduce((m, e) => Math.max(m, box(e).right), 0), c = document.createElement('canvas').getContext('2d');
            c.font = getComputedStyle(h).font;
            const spare = Math.floor(h.clientWidth - c.measureText(h.textContent).width);
            return { title: h.textContent, cut: h.scrollWidth > h.clientWidth || spare < 10, spare, over: bar.scrollWidth > bar.clientWidth || last > box(bar).right + 1,
              clash: box(h).right > box(s.querySelector('.game-tools')).left, small: [...bar.querySelectorAll('.game-tools .btn, .game-tools .size')].some((e) => box(e).height < 44) }; })()`);
          b.check(`${width}x${height} in ${lang}: "${r.title}" shows whole, and the buttons fit beside it`, !r.cut && !r.over && !r.clash && !r.small, JSON.stringify(r));
          b.check(`${width}x${height} in ${lang}: everything on the stage, hand dominoes at least 56 px`, await fits(b));
        }
      }
    },
  },
};
