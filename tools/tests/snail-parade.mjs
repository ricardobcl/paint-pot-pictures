// Snail Parade: whole games played by touch at each level, one player with the friendly snail and two players,
// tapping each hop, choosing which snail goes, leaving and coming back mid-move, reloading, turning, broken saves;
// the hundred board's two rounds, to the picnic at 50 and on to the party; and the bar fitting its name upright.
const S = '#game-snail-parade';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const K = (k) => `paintpots:v2:game:snail-parade:${k}`;
const st = (b) => b.ev(`(() => { const d = document.querySelector('${S} .play-stage')?.dataset || {}; return { pos: (d.pos || '0,0').split(',').map(Number), turn: +d.turn, phase: d.phase || '', players: +d.players, goal: +d.goal, square: d.square }; })()`);
const doneShown = (b) => b.ev(`!document.querySelector('${S} .done').hidden`);
const restShown = (b) => b.ev(`!document.querySelector('${S} .sp-rest').hidden`);
const level = (b) => b.ev(`document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n`);
// The middle of square k on the hundred board, on the screen.
const square = (b, k) => b.ev(`(() => { const s = document.querySelector('${S} .play-stage'), [x, y, cw, rh] = s.dataset.grid.split(',').map(Number), r = s.getBoundingClientRect();
  return { x: r.left + x + cw * ((${k} - 1) % 10), y: r.top + y + rh * Math.floor((${k} - 1) / 10) }; })()`);
// The snails and the dice are all on the stage, and every square is at least 56 px each way.
const fits = (b) => b.ev(`(() => { const s = document.querySelector('${S} .play-stage'), a = s.getBoundingClientRect(), [w, h] = s.dataset.square.split('x').map(Number);
  return w >= 56 && h >= 56 && [...document.querySelectorAll('${S} .sp-snail, ${S} .sp-die')].filter((e) => e.getClientRects().length).every((e) => { const r = e.getBoundingClientRect(); return r.left >= a.left - 2 && r.right <= a.right + 2 && r.top >= a.top - 2 && r.bottom <= a.bottom + 2; }); })()`);

async function start(b, { level = 10, players = 1, game = null, lang = 'en' } = {}) {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${K('level')}', '${level}'); localStorage.setItem('${K('players')}', '${players}');
    localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${lang}' }));
    ${game ? `localStorage.setItem('${K('game')}', ${JSON.stringify(JSON.stringify(game))});` : ''}`);
  await b.open(`?t=${Math.random()}#snail-parade`);
  return b.until(`document.querySelector('${S} .play-stage')?.dataset.phase === 'roll'`, 8000);
}
// Her move, whatever the game is waiting for: roll the die, tap the next square, or pick a snail (pick: 0 or 1).
async function move(b, pick = 1) {
  const s = await st(b);
  if (s.phase === 'roll' && (await b.ev(`!!document.querySelector('${S} .sp-die.ready')`))) {
    const d = await b.at(`${S} .sp-die`);
    await b.tap(d.x, d.y);
    return 'roll';
  }
  if (s.phase === 'hop') { const n = await b.at(`${S} .sp-next`); if (n) await b.tap(n.x, n.y); return 'hop'; }
  if (s.phase === 'choose') {
    const g = await b.at(`${S} .sp-ghost`, pick);
    if (g) { await b.tap(g.x, g.y); return 'choose'; }
  }
  return '';
}
// Play until both snails are at the party, or at the picnic (or ms runs out).
async function playOut(b, ms, pick, until = doneShown) {
  const end = Date.now() + ms;
  while (Date.now() < end && !(await until(b))) { await move(b, pick); await sleep(150); }
  return until(b);
}

export default {
  'snail-parade': {
    about: 'Snail Parade, age 4, one player: tap the die, hops counted along a 1 to 10 track, the friendly snail plays its turns, both reach the party',
    quick: true,
    async run(b) {
      await b.ipad();
      b.check('it opens on the pink snail\'s turn, both at the start', await start(b) >= 0 && JSON.stringify((await st(b)).pos) === '[0,0]');
      b.check('ten squares and a die of 1 to 3', (await level(b)) === '10');
      const d = await b.at(`${S} .sp-die`);
      await b.tap(d.x, d.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase !== 'rolling' && document.querySelector('${S} .play-stage').dataset.phase !== 'roll'`, 3000);
      const v = +(await b.ev(`document.querySelector('${S} .sp-die').dataset.v`));
      await b.until(`document.querySelector('${S} .play-stage').dataset.pos.split(',')[0] === '${v}'`, 5000);
      b.check('the die shows 1 to 3 and the pink snail hops that many squares', v >= 1 && v <= 3 && (await st(b)).pos[0] === v, `die ${v}, at ${(await st(b)).pos}`);
      // the friendly snail takes its own turn without a tap (or she rolls again, after a flower)
      const moved = await b.until(`(() => { const d = document.querySelector('${S} .play-stage').dataset; return d.pos.split(',')[1] !== '0' || (d.turn === '0' && d.phase === 'roll'); })()`, 12000) >= 0;
      b.check('the friendly snail plays its turn by itself', moved);
      b.check('a whole game: both snails reach the party', await playOut(b, 90000), JSON.stringify(await st(b)));
      const s = await st(b);
      b.check('both snails are at the party', s.pos[0] === 11 && s.pos[1] === 11, s.pos.join());
      b.check('everyone wears a party hat', (await b.ev(`[...document.querySelectorAll('${S} .play-stage > .sp-hat')].filter((h) => !h.hidden).length`)) === 2);
      const again = await b.at(`${S} .done .btn`);
      await b.tap(again.x, again.y);
      b.check('play again: back at the start', await b.until(`document.querySelector('${S} .play-stage').dataset.pos === '0,0' && document.querySelector('${S} .done').hidden`, 4000) >= 0);
    },
  },
  'snail-hops': {
    about: 'Snail Parade, age 5, two players: 1 to 20, she taps each hop (a square too far is an oops), turns take turns, and it all survives leaving, reloading and turning',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 20, players: 2 });
      const d = await b.at(`${S} .sp-die`);
      await b.tap(d.x, d.y);
      b.check('after the roll, the next square is shown for her to tap', await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'hop'`, 4000) >= 0);
      const v = +(await b.ev(`document.querySelector('${S} .sp-die').dataset.v`));
      // a square further on doesn't count
      const far = await b.ev(`(() => { const n = document.querySelector('${S} .sp-next').getBoundingClientRect(); return { x: n.left + n.width / 2 + n.width * 2.2, y: n.top + n.height / 2 }; })()`);
      await b.tap(far.x, far.y);
      await sleep(200);
      b.check('a tap on a square too far on: no hop', (await st(b)).pos[0] === 0);
      // leaving mid-move and coming back: it waits, then goes on
      await b.ev(`location.hash = ''`);
      await sleep(600);
      await b.ev(`location.hash = 'snail-parade'`);
      await b.until(`!document.getElementById('game-snail-parade').hidden`, 3000);
      await sleep(500);
      b.check('back mid-move: still waiting for her hops', (await st(b)).phase === 'hop' && (await st(b)).pos[0] === 0);
      for (let k = 0; k < v; k++) { const n = await b.at(`${S} .sp-next`); if (!n) break; await b.tap(n.x, n.y); await sleep(120); }
      const s1 = await st(b);
      b.check('each tap is one hop: the pink snail hops as many squares as the die shows', s1.pos[0] === v, `die ${v}, at ${s1.pos}`);
      // two players: then it's the blue snail's turn (unless a flower gave pink another go)
      const turned = await b.until(`(() => { const d = document.querySelector('${S} .play-stage').dataset; return d.phase === 'roll'; })()`, 6000) >= 0;
      const s2 = await st(b), flower = (await b.ev(`document.querySelector('${S} .play-stage').dataset.flowers`)).split(',').includes(String(v));
      b.check('then the next turn: the blue snail, or pink again after a flower', turned && s2.turn === (flower ? 0 : 1), JSON.stringify(s2));
      // a reload keeps the positions and whose turn it is
      await b.reload();
      await b.until(`document.querySelector('${S} .play-stage')?.dataset.phase === 'roll'`, 6000);
      const s3 = await st(b);
      b.check('a reload keeps where the snails are and whose turn it is', s3.pos.join() === s2.pos.join() && s3.turn === s2.turn && s3.players === 2, `${JSON.stringify(s2)} -> ${JSON.stringify(s3)}`);
      // turned sideways: the snails stay on their squares and the game goes on
      await b.rotate();
      await sleep(600);
      const inside = await b.ev(`(() => { const s = document.querySelector('${S} .play-stage').getBoundingClientRect(); return [...document.querySelectorAll('${S} .sp-snail, ${S} .sp-die')].filter((e) => e.getClientRects().length).every((e) => { const r = e.getBoundingClientRect(); return r.left >= s.left - 2 && r.right <= s.right + 2 && r.top >= s.top - 2 && r.bottom <= s.bottom + 2; }); })()`);
      b.check('turned sideways, the snails and the die are on the stage', inside);
      b.check('a whole two-player game, tapping every hop', await playOut(b, 120000), JSON.stringify(await st(b)));
      // after a finished game, a reload starts a new one
      await b.reload();
      b.check('after the party, a reload starts a new game', await b.until(`document.querySelector('${S} .play-stage')?.dataset.pos === '0,0'`, 6000) >= 0);
      await b.rotate();
    },
  },
  'snail-dice': {
    about: 'Snail Parade, age 6+: two dice added up, she picks which snail goes, a hundred board, broken saved games, and the players button',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 100, players: 2, game: { level: 100, pos: [3, 12], turn: 0, specials: { 5: 'flower', 20: 'puddle' }, goal: 50, over: false } });
      b.check('a saved game opens where it was', JSON.stringify((await st(b)).pos) === '[3,12]');
      b.check('a hundred squares', (await level(b)) === '100');
      const d = await b.at(`${S} .sp-die`);
      await b.tap(d.x, d.y);
      b.check('two dice: she chooses which snail goes', await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'choose'`, 5000) >= 0);
      const [a, c] = await b.ev(`[...document.querySelectorAll('${S} .sp-die')].map((e) => +e.dataset.v)`);
      b.check('the dice are added up on screen', (await b.ev(`document.querySelector('${S} .sp-sum').textContent`)) === `${a}+${c}=${a + c}`, await b.ev(`document.querySelector('${S} .sp-sum').textContent`));
      // the blue snail's ghost: blue goes, by the sum
      const g = await b.at(`${S} .sp-ghost`, 1);
      await b.tap(g.x, g.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.pos.split(',')[1] === '${12 + a + c}'`, 12000);
      b.check('the chosen snail hops the sum of the dice', (await st(b)).pos[1] === 12 + a + c && (await st(b)).pos[0] === 3, JSON.stringify(await st(b)));
      // broken saved games start a fresh one, at the easiest level when the level is junk too
      for (const junk of ['{oops', 'null', '7', '[]', '{"level":50,"pos":[3,99],"turn":0}', '{"level":50,"pos":["a",1],"turn":0}', '{"level":50,"pos":[1,2],"turn":5}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${K('game')}', ${JSON.stringify(junk)}); localStorage.setItem('${K('level')}', ${JSON.stringify(junk)}); localStorage.setItem('${K('players')}', ${JSON.stringify(junk)});`);
        await b.open(`?junk=${Math.random()}#snail-parade`);
        const ok = await b.until(`document.querySelector('${S} .play-stage')?.dataset.pos === '0,0' && document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n === '10'`, 5000) >= 0;
        b.check(`saved game ${junk} starts a fresh one`, ok);
      }
      // the hundred board's saves that don't add up start a fresh one too
      for (const junk of [{ pos: [3, 12], goal: 60 }, { pos: [55, 12], goal: 50 }, { pos: [101, 101], goal: 101 }, { pos: [3, 12], goal: 'x' }]) {
        await start(b, { level: 100, players: 2, game: { level: 100, turn: 0, specials: {}, over: false, ...junk } });
        b.check(`saved game ${JSON.stringify(junk)} starts a fresh one`, (await st(b)).pos.join() === '0,0' && (await st(b)).goal === 50, JSON.stringify(await st(b)));
      }
      // the players button: one player and the friendly snail, or two; tapping it switches, and it is remembered
      await start(b, { level: 10, players: 1 });
      b.check('one player: the button shows one person, and the blue snail plays by itself', (await b.ev(`document.querySelector('${S} .sp-who').dataset.n`)) === '1' &&
        (await b.ev(`document.querySelectorAll('${S} .sp-face')[1].classList.contains('auto')`)));
      const who = await b.at(`${S} .sp-who`);
      await b.tap(who.x, who.y);
      b.check('the players button switches to two, and is remembered', (await b.ev(`localStorage.getItem('${K('players')}')`)) === '2' &&
        (await b.ev(`document.querySelector('${S} .sp-who').getAttribute('aria-pressed')`)) === 'true' && !(await b.ev(`document.querySelectorAll('${S} .sp-face')[1].classList.contains('auto')`)));
    },
  },
  'snail-hundred': {
    about: 'Snail Parade, the hundred board: a wrong square, turning and leaving mid-round, the picnic at 50 ending the first round, carrying on after a reload, the party at 100, and a game saved on the old track to 50',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 100, players: 2, game: { level: 100, pos: [41, 44], turn: 0, specials: { 45: 'flower', 47: 'puddle' }, goal: 50, over: false } });
      let s = await st(b);
      b.check('a round to the picnic at 50, where it was', s.pos.join() === '41,44' && s.goal === 50, JSON.stringify(s));
      b.check('upright, every square is at least 56 px and everything is on the stage', await fits(b), s.square);
      // two dice; a tap on a square that isn't where either snail would land moves nobody, and the two places glow
      const d = await b.at(`${S} .sp-die`);
      await b.tap(d.x, d.y);
      b.check('two dice: she chooses which snail goes', await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'choose'`, 5000) >= 0);
      const sum = (await b.ev(`[...document.querySelectorAll('${S} .sp-die')].map((e) => +e.dataset.v)`)).reduce((a, c) => a + c, 0);
      const wrong = await square(b, 2);
      await b.tap(wrong.x, wrong.y);
      await sleep(200);
      s = await st(b);
      b.check('a wrong square: nobody moves, and the two landing places glow', s.phase === 'choose' && s.pos.join() === '41,44' &&
        (await b.ev(`document.querySelectorAll('${S} .sp-ghost.nudge').length`)) === 2, JSON.stringify(s));
      b.check('no snail goes past the picnic: the landing places stop at 50', (await b.ev(`(() => { const [x, y, cw, rh] = document.querySelector('${S} .play-stage').dataset.grid.split(',').map(Number);
        return [...document.querySelectorAll('${S} .sp-ghost')].map((g) => { const r = g.offsetLeft + g.offsetWidth / 2, t = g.offsetTop + g.offsetHeight / 2; return Math.round((t - y) / rh) * 10 + Math.round((r - x) / cw) + 1; }).join(); })()`)) ===
        [41, 44].map((p) => Math.min(50, p + sum)).join());
      // the pink snail goes, and the iPad turns and she leaves and comes back while it hops
      const g = await b.at(`${S} .sp-ghost`, 0);
      await b.tap(g.x, g.y);
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'moving'`, 3000);
      await b.rotate();
      await sleep(500);
      b.check('turned sideways mid-hop: the dice stand at the side, every square is at least 56 px, and everything is on the stage',
        (await b.ev(`document.querySelector('${S} .sp-strip').classList.contains('side')`)) && await fits(b), (await st(b)).square);
      await b.ev(`location.hash = ''`);
      await sleep(600);
      await b.ev(`location.hash = 'snail-parade'`);
      await b.until(`!document.getElementById('game-snail-parade').hidden`, 3000);
      const to = Math.min(50, 41 + sum);
      b.check('back mid-hop: the pink snail carries on to where the dice said', await b.until(`document.querySelector('${S} .play-stage').dataset.pos.split(',')[0] === '${to}'`, 12000) >= 0, JSON.stringify(await st(b)));
      // both reach the picnic: the round ends there
      b.check('both snails reach the picnic, and the first round ends with a well done', await playOut(b, 60000, 1, restShown), JSON.stringify(await st(b)));
      s = await st(b);
      b.check('both at 50, resting', s.pos.join() === '50,50' && s.phase === 'rest', JSON.stringify(s));
      b.check('the picnic is saved', (await b.ev(`JSON.parse(localStorage.getItem('${K('game')}')).goal`)) === 50);
      // carry on, turn back upright, reload: the second round goes on from 50
      const on = await b.at(`${S} .sp-rest .btn`);
      await b.tap(on.x, on.y);
      s = await st(b);
      b.check('carry on: the next round goes on from 50 to the party', s.goal === 101 && s.phase === 'roll' && s.turn === 0 && await b.ev(`document.querySelector('${S} .sp-rest').hidden`), JSON.stringify(s));
      await b.rotate();
      await b.reload();
      await b.until(`document.querySelector('${S} .play-stage')?.dataset.phase === 'roll'`, 6000);
      s = await st(b);
      b.check('a reload keeps the second round', s.pos.join() === '50,50' && s.goal === 101, JSON.stringify(s));
      // a reload at the picnic itself carries on too
      await start(b, { level: 100, players: 1, game: { level: 100, pos: [50, 50], turn: 1, specials: {}, goal: 50, over: false } });
      s = await st(b);
      b.check('a game saved at the picnic opens on the next round', s.pos.join() === '50,50' && s.goal === 101, JSON.stringify(s));
      // the end: the last rows, with the friendly snail, to the party after 100
      await start(b, { level: 100, players: 1, game: { level: 100, pos: [86, 92], turn: 0, specials: { 94: 'flower', 97: 'puddle' }, goal: 101, over: false } });
      b.check('the last rows to 100 with the friendly snail, to the party', await playOut(b, 70000, 0), JSON.stringify(await st(b)));
      s = await st(b);
      b.check('both snails are at the party, wearing hats', s.pos.join() === '101,101' && (await b.ev(`[...document.querySelectorAll('${S} .play-stage > .sp-hat')].filter((h) => !h.hidden).length`)) === 2, JSON.stringify(s));
      const again = await b.at(`${S} .done .btn`);
      await b.tap(again.x, again.y);
      s = await st(b);
      b.check('play again: back at the start, heading for the picnic', s.pos.join() === '0,0' && s.goal === 50, JSON.stringify(s));
      // a game saved on the track to 50, before the hundred board: its first round
      await start(b, { level: 50, players: 1, game: { level: 50, pos: [12, 51], turn: 0, specials: { 15: 'flower' }, over: false } });
      s = await st(b);
      b.check('a game on the old track to 50 carries on as the first round to 100', (await level(b)) === '100' && s.pos.join() === '12,50' && s.goal === 50 &&
        (await b.ev(`localStorage.getItem('${K('level')}')`)) === '100', JSON.stringify(s));
    },
  },
  'snail-bar': {
    about: 'Snail Parade upright: the bar fits the game\'s name, its players button and its three tracks, in English and Portuguese, on an iPad Air and an iPad mini',
    quick: true,
    async run(b) {
      for (const [width, height] of [[820, 1180], [744, 1133]]) {
        await b.ipad({ width, height });
        for (const lang of ['en', 'pt']) {
          await start(b, { lang });
          const r = await b.ev(`(() => { const s = document.getElementById('game-snail-parade'), bar = s.querySelector('.bar'), h = s.querySelector('h2'), box = (e) => e.getBoundingClientRect();
            const last = [...bar.querySelectorAll('.btn, .size')].reduce((m, e) => Math.max(m, box(e).right), 0), c = document.createElement('canvas').getContext('2d');
            c.font = getComputedStyle(h).font;
            // the tests don't load the app's own font, which runs about 5 px wider here: room to spare for it
            const spare = Math.floor(h.clientWidth - c.measureText(h.textContent).width);
            return { title: h.textContent, cut: h.scrollWidth > h.clientWidth || spare < 10, spare, over: bar.scrollWidth > bar.clientWidth || last > box(bar).right + 1,
              clash: box(h).right > box(s.querySelector('.game-tools')).left, small: [...bar.querySelectorAll('.game-tools .btn, .game-tools .size')].some((e) => box(e).height < 44) }; })()`);
          b.check(`${width}x${height} in ${lang}: "${r.title}" shows whole, and the buttons fit beside it`, !r.cut && !r.over && !r.clash && !r.small, JSON.stringify(r));
        }
      }
    },
  },
  'snail-players': {
    about: 'Snail Parade at 100: two players become one while the blue snail is choosing who hops: the friendly snail chooses, and the game goes on; and back to two, she chooses',
    quick: true,
    async run(b) {
      await b.ipad();
      const saved = { level: 100, pos: [5, 12], turn: 1, specials: {}, goal: 50, over: false };
      await start(b, { level: 100, players: 2, game: saved });
      await move(b);
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'choose'`, 8000);
      const who = await b.at(`${S} .sp-who`);
      await b.tap(who.x, who.y);
      const went = await b.until(`document.querySelector('${S} .play-stage').dataset.phase !== 'choose'`, 4000) >= 0;
      const mine = went && await b.until(`(() => { const d = document.querySelector('${S} .play-stage').dataset; return d.phase === 'roll' && d.turn === '0'; })()`, 20000) >= 0;
      const s = await st(b);
      b.check('one player now: the friendly snail chooses, hops, and it is her turn', went && mine && s.pos.join() !== '5,12', JSON.stringify(s));
      // the save an older version left when it stuck there: the friendly snail rolls again; and two players again, she chooses
      await start(b, { level: 100, players: 1, game: saved });
      const rolled = await b.until(`document.querySelector('${S} .play-stage').dataset.phase === 'choose'`, 10000) >= 0;
      const one = await b.at(`${S} .sp-who`);
      await b.tap(one.x, one.y);
      await sleep(2200);
      const waits = await st(b);
      await move(b, 0);
      const goes = await b.until(`document.querySelector('${S} .play-stage').dataset.phase !== 'choose'`, 4000) >= 0;
      b.check('opened from that save, the friendly snail rolls; with two players again the choice waits for her', rolled && waits.phase === 'choose' && waits.players === 2 && goes, JSON.stringify(waits));
    },
  },
};
