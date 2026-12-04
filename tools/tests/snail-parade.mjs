// Snail Parade: whole games played by touch at each level, one player with the friendly snail and two players,
// tapping each hop, choosing which snail goes, leaving and coming back mid-move, reloading, turning, broken saves.
const S = '#game-snail-parade';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const K = (k) => `paintpots:v2:game:snail-parade:${k}`;
const st = (b) => b.ev(`(() => { const d = document.querySelector('${S} .play-stage')?.dataset || {}; return { pos: (d.pos || '0,0').split(',').map(Number), turn: +d.turn, phase: d.phase || '', players: +d.players }; })()`);
const doneShown = (b) => b.ev(`!document.querySelector('${S} .done').hidden`);

async function start(b, { level = 10, players = 1, game = null } = {}) {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${K('level')}', '${level}'); localStorage.setItem('${K('players')}', '${players}');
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
// Play until both snails are at the party (or ms runs out).
async function playOut(b, ms, pick) {
  const end = Date.now() + ms;
  while (Date.now() < end && !(await doneShown(b))) { await move(b, pick); await sleep(150); }
  return doneShown(b);
}

export default {
  'snail-parade': {
    about: 'Snail Parade, age 4, one player: tap the die, hops counted along a 1 to 10 track, the friendly snail plays its turns, both reach the party',
    quick: true,
    async run(b) {
      await b.ipad();
      b.check('it opens on the pink snail\'s turn, both at the start', await start(b) >= 0 && JSON.stringify((await st(b)).pos) === '[0,0]');
      b.check('ten squares and a die of 1 to 3', (await b.ev(`document.querySelectorAll('${S} .size[aria-checked="true"]')[1].dataset.n`)) === '10');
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
    about: 'Snail Parade, age 6+: two dice added up, she picks which snail goes, rows of ten to 50, and broken saved games',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 50, players: 2, game: { level: 50, pos: [3, 12], turn: 0, specials: { 5: 'flower', 20: 'puddle' }, over: false } });
      b.check('a saved game opens where it was', JSON.stringify((await st(b)).pos) === '[3,12]');
      b.check('fifty squares, in rows of ten', (await b.ev(`document.querySelectorAll('${S} .size[aria-checked="true"]')[1].dataset.n`)) === '50');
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
        const ok = await b.until(`document.querySelector('${S} .play-stage')?.dataset.pos === '0,0' && document.querySelectorAll('${S} .size[aria-checked="true"]')[1]?.dataset.n === '10'`, 5000) >= 0;
        b.check(`saved game ${junk} starts a fresh one`, ok);
      }
      // the end of a game at 50, with the friendly snail: both reach the party
      await start(b, { level: 50, players: 1, game: { level: 50, pos: [36, 40], turn: 0, specials: { 44: 'flower', 47: 'puddle' }, over: false } });
      b.check('the last rows to 50 with the friendly snail, to the party', await playOut(b, 70000, 0), JSON.stringify(await st(b)));
      // the players button: one player, the blue snail plays by itself
      const two = await b.at(`${S} .size[data-n="2"]`);
      await b.tap(two.x, two.y);
      b.check('the players button switches to two, and is remembered', (await b.ev(`localStorage.getItem('${K('players')}')`)) === '2');
    },
  },
};
