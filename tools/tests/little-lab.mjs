// Little Lab: rounds played by finger at every level (every thing doing what the real one does in water), a wrong tray,
// the clay boat and its cupcakes, and the game surviving what an iPad does to it.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = (k) => `paintpots:v2:game:little-lab:${k}`;
// What's on the stage (a canvas, so the game writes it on the stage's data): points are on the screen.
const STATE = `(() => {
  const s = document.querySelector('#game-little-lab .play-stage'), d = s.dataset, r = s.getBoundingClientRect(), pt = (p) => (p ? { x: r.left + p[0], y: r.top + p[1] } : null);
  const J = (v, f) => { try { return JSON.parse(v); } catch (e) { return f; } }, tr = J(d.trays, {}), bd = d.board ? J(d.board, null) : null;
  return { phase: d.phase, level: +d.level, calm: d.calm === '1', things: J(d.things, []).map((t) => ({ ...t, xy: pt(t.xy) })), trays: { float: pt(tr.float), sink: pt(tr.sink) },
    tub: pt(J(d.tub, null)), board: bd && { id: bd.id, xy: pt(bd.xy) }, plate: J(d.plate, []).map(pt), cakes: +d.cakes, shape: +d.shape,
    done: !document.querySelector('#game-little-lab .done').hidden };
})()`;
async function ready(b, ms = 8000) { await b.until(`(${STATE}).calm`, ms); await sleep(60); return b.ev(STATE); }
const AWAY = `Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`;
const BACK = `delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`;
async function openAt(b, level, tag, extra = '') {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('level')}', '${level}'); ${extra}`);
  await b.open(`?${tag}#little-lab`);
  await b.until(`!!document.querySelector('#game-little-lab .play-stage').dataset.things`, 10000);
  return ready(b);
}
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'little-lab').length; } catch (e) { return -1; } })()`);
// Guess for what's on the board (by tapping a tray) and wait for it to be tested: the state after.
async function guessOnce(b, tray) {
  let s = await ready(b);
  const was = s.board && s.board.id;
  await b.tap(s.trays[tray].x, s.trays[tray].y);
  await b.until(`(() => { const t = ${STATE}; return t.calm && (!t.board || t.board.id !== ${JSON.stringify(was)} || t.phase !== ${JSON.stringify(s.phase)}); })()`, 12000);
  s = await ready(b);
  return s;
}
// The real answers: what floats and what sinks.
const HONEST = { apple: 1, orange: 1, peeled: 0, grapes: 0, watermelon: 1, log: 1, pencil: 1, block: 1, cork: 1, pinecone: 1, spoon: 0, key: 0, coin: 0, duck: 1, ball: 1, boat: 1, beachball: 1,
  stone: 0, marble: 0, shell: 0, leaf: 1, sponge: 1, ice: 1, clay: 0, clayboat: 1 };
const inStage = `(() => { const c = document.querySelector('#game-little-lab .ll-cv'), s = document.querySelector('#game-little-lab .play-stage');
  return Math.abs(c.clientWidth - s.clientWidth) < 2 && Math.abs(c.clientHeight - s.clientHeight) < 2 && document.documentElement.scrollWidth <= innerWidth; })()`;

async function playFour(b, tag) {
  let s = await openAt(b, 4, tag);
  b.check('at 4, four things on the shelf, two that float and two that sink', s.things.length === 4 && s.things.every((t) => t.at === 'shelf') && s.things.filter((t) => t.floats).length === 2, JSON.stringify(s.things.map((t) => t.id)));
  // the first dragged into the water, the rest tapped
  const [first, ...rest] = s.things;
  await b.swipe([[first.xy.x, first.xy.y], [s.tub.x, s.tub.y - 40]], 8);
  for (const t of rest) { await b.tap(t.xy.x, t.xy.y); await sleep(150); }
  await b.until(`(${STATE}).phase === 'sort'`, 15000);
  s = await ready(b);
  const fl = s.things.filter((t) => t.floats), sk = s.things.filter((t) => !t.floats);
  b.check('dropped in, each does what the real thing does: the floating ones at the top, the sinking ones on the bottom',
    s.things.every((t) => t.at === 'tub' && HONEST[t.id] === (t.floats ? 1 : 0)) && Math.max(...fl.map((t) => t.xy.y)) < Math.min(...sk.map((t) => t.xy.y)), JSON.stringify(s.things.map((t) => [t.id, Math.round(t.xy.y)])));
  // a wrong tray: back into the water it goes
  const f0 = fl[0];
  await b.swipe([[f0.xy.x, f0.xy.y], [s.trays.sink.x, s.trays.sink.y]], 8);
  s = await ready(b);
  b.check('a floating thing put on the sinks tray goes back into the water', s.things.find((t) => t.id === f0.id).at === 'tub' && !s.done);
  for (const id of s.things.map((t) => t.id)) {
    const t = (await ready(b)).things.find((x) => x.id === id), tr = (await b.ev(STATE)).trays[t.floats ? 'float' : 'sink'];
    await b.swipe([[t.xy.x, t.xy.y], [tr.x, tr.y]], 8);
  }
  const done = await b.until(`(${STATE}).done`, 6000) >= 0;
  s = await ready(b);
  b.check('sorted onto the right trays, the round is done', done && s.things.every((t) => t.at === (t.floats ? 'float' : 'sink')), JSON.stringify(s.things.map((t) => [t.id, t.at])));
}

export default {
  'little-lab': {
    about: 'Little Lab at 4 and 5 by finger: things dropped in float or sink as the real ones do, a wrong tray, sorting; guessing first, things in boxes by material',
    quick: true,
    async run(b) {
      await b.ipad();
      await playFour(b, 'four');
      b.check('the round earned a sticker', await earned(b) === 1);
      // 5: guess first, a box at a time
      let s = await openAt(b, 5, 'five');
      const mats = s.things.map((t) => t.id);
      b.check('at 5, six things, the first on the diving board', s.things.length === 6 && s.board && s.board.id === mats[0], JSON.stringify({ things: mats, board: s.board }));
      let surprises = 0;
      for (let i = 0; i < 6; i++) {
        const id = s.board.id, g = i % 2 ? 'sink' : 'float';
        s = await guessOnce(b, g);
        const t = s.things.find((x) => x.id === id);
        if ((g === 'float') !== t.floats) surprises++;
        if (t.at !== (HONEST[id] ? 'float' : 'sink') || t.guess !== g) { b.check(`${id} goes on the tray of what it really did, with her guess`, false, JSON.stringify(t)); break; }
        if (i < 5 && !s.board) break;
      }
      const done = await b.until(`(${STATE}).done`, 6000) >= 0;
      s = await ready(b);
      b.check('every thing guessed and tested, each on its tray, and the round done (a wrong guess is only a surprise)', done && s.things.every((t) => t.at === (HONEST[t.id] ? 'float' : 'sink')), `${surprises} surprises`);
      // each box's things go one after another, and do the same
      const first = s.things.slice(0, 3).map((t) => t.at), second = s.things.slice(3).map((t) => t.at);
      b.check('the things in each box (wood, metal, plastic, stone) all do the same', new Set(first).size === 1 && new Set(second).size === 1, JSON.stringify([first, second]));
      // the level buttons
      const btn = await b.at('#game-little-lab .size[data-n="6"]');
      await b.tap(btn.x, btn.y);
      s = await ready(b);
      b.check('the third level button gives the tricky things, and is remembered', s.level === 6 && s.things.length === 3 && (await b.ev(`localStorage.getItem('${KEY('level')}')`)) === '6');
    },
  },
  'little-lab-clay': {
    about: 'Little Lab at 6+: a big thing floats and a little one sinks; a clay ball sinks, squashed into a boat it floats, and carries cupcakes until one too many',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 6, 'six');
      const ids = s.things.map((t) => t.id);
      b.check('at 6+, a big thing that floats, a little one that sinks, and one more', ids.length === 3 && HONEST[ids[0]] === 1 && HONEST[ids[1]] === 0, ids.join());
      for (let i = 0; i < 3; i++) s = await guessOnce(b, 'float');
      b.check('all three on the trays of what they really did, and the clay ball on the board', s.things.every((t) => t.at === (HONEST[t.id] ? 'float' : 'sink')) && s.phase === 'clay' && s.board && s.board.id === 'clay', JSON.stringify({ phase: s.phase, board: s.board }));
      s = await guessOnce(b, 'float');
      b.check('the clay ball sinks (a surprise), and comes back to the board to be shaped', s.phase === 'shape' && s.board && s.board.id === 'clay', s.phase);
      for (let i = 0; i < 3; i++) { s = await ready(b); await b.tap(s.board.xy.x, s.board.xy.y); await sleep(250); }
      s = await ready(b);
      b.check('three taps squash it into a boat', s.shape === 3 && s.phase === 'boat' && s.board && s.board.id === 'clayboat', `${s.shape} ${s.phase}`);
      s = await guessOnce(b, 'sink');
      b.check('the clay boat floats', s.phase === 'load' && s.plate.length === 6, s.phase);
      // cupcakes: one dragged, the rest tapped; four ride, the fifth sinks it
      s = await ready(b);
      await b.swipe([[s.plate[0].x, s.plate[0].y], [s.tub.x, s.tub.y - 60]], 8);
      for (let i = 1; i < 5; i++) { s = await ready(b); if (s.phase !== 'load') break; await sleep(400); await b.tap(s.plate[0].x, s.plate[0].y); await sleep(300); }
      const done = await b.until(`(${STATE}).done`, 10000) >= 0;
      s = await ready(b);
      const msg = await b.ev(`document.querySelector('#game-little-lab .done h3').textContent`);
      b.check('the fifth cupcake sinks the boat, and the round ends: it carried four', done && s.cakes === 5 && /4/.test(msg), `${s.cakes} cakes, "${msg}"`);
      b.check('it earned a sticker', await earned(b) === 1);
      await b.ev(`document.querySelector('#game-little-lab .done .btn').click()`);
      s = await ready(b);
      b.check('more things: a new round at 6+', s.phase === 'guess' && !s.done && s.things.every((t) => t.at === 'shelf'));
    },
  },
  'little-lab-life': {
    about: 'Little Lab kept while away, after a reload and a turn; left mid-splash; a hint when idle; lost and held fingers; broken saved data; one sticker',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 4, 'life');
      await b.tap(s.things[0].xy.x, s.things[0].xy.y);
      const hint = await b.until(`document.querySelector('.hand')?.getAnimations().length > 0`, 16000);
      b.check('after about 12 quiet seconds, a hand shows what to do', hint > 9000, `${hint} ms`);
      s = await ready(b);
      // left in the middle of a splash, and back: it's settled where it was going
      await b.tap(s.things[1].xy.x, s.things[1].xy.y);
      await sleep(200);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await b.ev(`location.hash = 'little-lab'`);
      s = await ready(b);
      const was = s.things.map((t) => t.id + ':' + t.at).join();
      b.check('left mid-splash and back, the thing is settled in the water', s.things[1].at === 'tub' && s.things.filter((t) => t.at === 'tub').length === 2, was);
      await b.reload();
      await b.until(`!!document.querySelector('#game-little-lab .play-stage').dataset.things`, 10000);
      s = await ready(b);
      b.check('after a reload, the round is as it was', s.things.map((t) => t.id + ':' + t.at).join() === was);
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      const fit = await b.ev(inStage);
      await b.tap(s.things[2].xy.x, s.things[2].xy.y);
      s = await ready(b);
      b.check('turned sideways, it fills the stage and play goes on', fit && s.things[2].at === 'tub', `fits ${fit}`);
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      b.check('turned back upright, it fills the stage again', await b.ev(inStage));
      // a lost touch, then a new finger
      const t3 = s.things[3];
      await b.ev(`__pe('pointerdown', 4242, ${t3.xy.x}, ${t3.xy.y}, true, document.querySelector('#game-little-lab .play-stage'))`);
      await b.tap(t3.xy.x, t3.xy.y);
      await b.until(`(${STATE}).phase === 'sort'`, 10000);
      s = await ready(b);
      b.check('after a lost touch, the next finger still drops things in', s.things[3].at === 'tub' && s.phase === 'sort');
      // a thing held up when the iPad is put away: it goes back, and the next finger sorts
      const t0 = s.things[0];
      await b.fingers('touchStart', [[t0.xy.x, t0.xy.y]]);
      for (let k = 1; k <= 4; k++) await b.fingers('touchMove', [[t0.xy.x + k * 25, t0.xy.y - k * 10]]);
      await b.ev(AWAY);
      await b.ev(BACK);
      await b.fingers('touchEnd');
      s = await ready(b);
      const back = s.things[0].at === 'tub', tr = s.trays[t0.floats ? 'float' : 'sink'];
      await b.swipe([[s.things[0].xy.x, s.things[0].xy.y], [tr.x, tr.y]], 8);
      s = await ready(b);
      b.check('a thing held up when the iPad is put away stays in the water, and the next finger sorts it', back && s.things[0].at === (t0.floats ? 'float' : 'sink'), `back ${back}, ${s.things[0].at}`);
      // finish, leave in the moment before the celebration, and come back: one sticker
      for (const id of s.things.map((t) => t.id)) {
        const t = (await ready(b)).things.find((x) => x.id === id);
        if (t.at !== 'tub') continue;
        const to = (await b.ev(STATE)).trays[t.floats ? 'float' : 'sink'];
        await b.swipe([[t.xy.x, t.xy.y], [to.x, to.y]], 8);
      }
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'little-lab'`);
      const done = await b.until(`(${STATE}).done`, 5000) >= 0;
      await sleep(1200);
      b.check('left the moment it was sorted, the sticker is hers, and back again the round is done and earns no more', kept === 1 && done && await earned(b) === 1, `${kept}, done ${done}, ${await earned(b)}`);
      // broken saved data
      const bad = [];
      for (const val of ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"level":4,"things":[{"id":"apple","at":"sink"}],"phase":"drop"}',
        '{"v":1,"level":4,"things":[{"id":"apple","at":"shelf","u":null,"guess":null},{"id":"rock","at":"shelf","u":null,"guess":null}],"phase":"drop","mats":[],"clay":{"guess":null,"shape":0,"boatGuess":null,"cakes":0}}',
        '{"v":1,"level":4,"things":[{"id":"apple","at":"shelf","u":null,"guess":null},{"id":"coin","at":"tub","u":7,"guess":null}],"phase":"sort","mats":[],"clay":{"guess":null,"shape":9,"boatGuess":null,"cakes":0}}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('round')}', ${JSON.stringify(val)}); localStorage.setItem('${KEY('level')}', '"x"'); localStorage.setItem('${KEY('count')}', '-3')`);
        await b.open(`?broken=${bad.length}${val.length}#little-lab`);
        await b.until(`!!document.querySelector('#game-little-lab .play-stage').dataset.things`, 10000);
        s = await ready(b);
        const t = s.things[0];
        if (t) await b.tap(t.xy.x, t.xy.y);
        s = await ready(b);
        if (!(s.level === 4 && s.phase === 'drop' && s.things[0] && s.things[0].at === 'tub') || b.errors.length) bad.push(val + ' ' + (b.errors[0] || JSON.stringify({ level: s.level, phase: s.phase })));
      }
      b.check('broken saved rounds, levels and counts give a fresh round that plays', !bad.length, bad.join('; '));
      // two fingers: the first drops its thing in, the second does nothing
      s = await openAt(b, 4, 'fingers');
      const [p, q] = s.things;
      await b.fingers('touchStart', [[p.xy.x, p.xy.y, 1]]);
      await b.fingers('touchStart', [[p.xy.x, p.xy.y, 1], [q.xy.x, q.xy.y, 2]]);
      for (let k = 1; k <= 6; k++) await b.fingers('touchMove', [[p.xy.x + ((s.tub.x - p.xy.x) * k) / 6, p.xy.y + ((s.tub.y - p.xy.y) * k) / 6, 1], [q.xy.x + k * 8, q.xy.y + k * 12, 2]]);
      await b.frames(1);
      await b.fingers('touchEnd');
      s = await ready(b);
      b.check('with two fingers down, only the first one\'s thing goes in', s.things[0].at === 'tub' && s.things[1].at === 'shelf', `${s.things[0].at} / ${s.things[1].at}`);
    },
  },
  'little-lab-last': {
    about: 'Little Lab at 4: closed just as the last thing drops into the water, it opens ready to sort; and so does a save left stuck by that',
    quick: true,
    async run(b) {
      await b.ipad();
      const round = (last) => JSON.stringify({ v: 1, level: 4, things: [['duck', 0.125], ['stone', 0.375], ['apple', 0.625], ['coin', 0.875]].map(([id, u]) => ({ id, at: id === 'coin' ? last : 'tub', u: id === 'coin' && last === 'shelf' ? null : u, guess: null })),
        phase: 'drop', mats: [], clay: { guess: null, shape: 0, boatGuess: null, cakes: 0 } });
      const sorts = async (what) => {
        let s = await ready(b);
        const at = s.phase, d = s.things.find((t) => t.id === 'duck');
        await b.swipe([[d.xy.x, d.xy.y], [s.trays.float.x, s.trays.float.y]], 8);
        s = await ready(b);
        b.check(`${what}: the things can be sorted`, at === 'sort' && s.things.find((t) => t.id === 'duck').at === 'float', `${at}, ${JSON.stringify(s.things.map((t) => [t.id, t.at]))}`);
      };
      let s = await openAt(b, 4, 'last', `localStorage.setItem('${KEY('round')}', ${JSON.stringify(round('shelf'))})`);
      const c = s.things.find((t) => t.id === 'coin');
      await b.tap(c.xy.x, c.xy.y);
      await b.until(`JSON.parse(localStorage.getItem('${KEY('round')}')).things.every((t) => t.at === 'tub')`, 5000);
      await b.reload();
      await b.until(`!!document.querySelector('#game-little-lab .play-stage').dataset.things`, 10000);
      await sorts('reloaded with the last thing still falling');
      s = await openAt(b, 4, 'stuck', `localStorage.setItem('${KEY('round')}', ${JSON.stringify(round('tub'))})`);
      await sorts('a save with everything in the water and nothing said about sorting');
    },
  },
};
