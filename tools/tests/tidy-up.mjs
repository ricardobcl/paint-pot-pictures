// Tidy-Up Baskets: rounds played by finger at every level, and the game surviving what an iPad does to it.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// What's on the screen: the toys on the floor, the baskets (with what each takes), the odd-one-out choices.
const STATE = `(() => {
  const vis = (e) => !e.hidden && e.getClientRects().length, at = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const feats = (e) => ({ color: e.dataset.color, kind: e.dataset.kind, shape: e.dataset.shape });
  const g = document.getElementById('game-tidy-up');
  const items = [...g.querySelectorAll('.tu-item')].filter((e) => vis(e) && !e.classList.contains('tu-in')).map((e) => ({ a: e.dataset.a, ...feats(e), ...at(e) }));
  const sorted = [...g.querySelectorAll('.tu-item.tu-in')].filter(vis).length;
  const bks = [...g.querySelectorAll('.tu-bk')].filter(vis).map((e) => { const r = e.getBoundingClientRect(); return { ...feats(e), x: r.left + r.width / 2, y: r.top + r.height * 0.45 }; });
  const picks = [...g.querySelectorAll('.tu-pick')].filter(vis).map((e) => ({ a: e.dataset.a, ...feats(e), ...at(e) }));
  const done = !g.querySelector('.done').hidden;
  return { items, sorted, bks, picks, done, phase: done ? 'done' : picks.length ? 'odd' : 'sort' };
})()`;
const fits = (it, bk) => ['color', 'kind', 'shape'].every((f) => !bk[f] || bk[f] === it[f]);
const key = (bks) => bks.map((q) => [q.color, q.kind, q.shape].filter(Boolean).join('+')).join(' | ');
// The state once the game's toys and baskets have stopped moving (they spill out of the box, and the box is busy
// until then). The stars don't count, nor the kit's pointing hand, which is outside the game.
const CALM = `document.getElementById('game-tidy-up').getAnimations({ subtree: true }).every((a) => a.playState !== 'running' ||
  a.effect?.getComputedTiming().iterations === Infinity)`;
async function ready(b) { await b.until(CALM, 6000); await sleep(120); await b.until(CALM, 6000); return b.ev(STATE); }
// The iPad put away (the page hidden), and taken out again.
const AWAY = `Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`;
const BACK = `delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`;
// Drag the first toy on the floor to its basket (or to a wrong one): the state after.
async function sortOne(b, wrong = false) {
  const s = await ready(b), it = s.items[0];
  if (!it) return s;
  const to = s.bks.find((q) => (wrong ? !fits(it, q) : fits(it, q)));
  if (to) await b.swipe([[it.x, it.y], [to.x, to.y]], 6);
  return ready(b);
}
// Sort the toys on the floor now (not the ones that come out after the switch).
async function sortAll(b) { const n = (await ready(b)).items.length; for (let i = 0; i < n; i++) await sortOne(b); }
// The one of the four that differs from the other three in some feature.
function oddOne(picks) {
  for (const f of ['color', 'kind', 'shape']) {
    const n = {};
    picks.forEach((p) => { if (p[f]) n[p[f]] = (n[p[f]] || 0) + 1; });
    const three = Object.keys(n).find((k) => n[k] === 3);
    if (three) { const i = picks.findIndex((p) => p[f] !== three); if (i >= 0) return i; }
  }
  return -1;
}
async function openAt(b, level, tag, extra = '') {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:game:tidy-up:level', '${level}'); ${extra}`);
  await b.open(`?${tag}#tidy-up`);
  await b.until(`!!document.querySelector('#game-tidy-up .tu-bk')`, 10000);
  return ready(b);
}
const inStage = `(() => { const s = document.querySelector('#game-tidy-up .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('#game-tidy-up .tu-item:not(.tu-in), #game-tidy-up .tu-bk, #game-tidy-up .tu-pick')].filter((e) => !e.hidden && e.getClientRects().length).every((e) => {
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > s.left && x < s.right && y > s.top && y < s.bottom; }); })()`;

async function playLevels(b, levels) {
  for (const [level, n] of levels) {
    let s = await openAt(b, level, `l${level}`);
    b.check(`level ${level}: ${n} baskets, each with a picture, and toys on the floor`, s.bks.length === n && s.items.length >= 4 &&
      (await b.ev(`[...document.querySelectorAll('#game-tidy-up .tu-bk:not([hidden]) .tu-tag canvas')].every((c) => c.width > 0)`)), `${s.bks.length} baskets, ${s.items.length} toys`);
    const count = s.items.length;
    s = await sortOne(b, true);
    b.check(`level ${level}: a toy dropped on the wrong basket bounces back to the floor`, s.items.length === count && s.sorted === 0, `${s.items.length} on the floor, ${s.sorted} sorted`);
    s = await sortOne(b);
    b.check(`level ${level}: a toy dropped on its basket goes in`, s.sorted === 1 && s.items.length === count - 1);
    const first = key(s.bks);
    await sortAll(b);
    if (level > 4) {
      s = await ready(b);
      await b.until(`(${STATE}).items.length > 0`, 4000);
      s = await ready(b);
      b.check(`level ${level}: halfway, the baskets change and more toys spill out`, s.phase === 'sort' && key(s.bks) !== first && s.items.length >= 4 && s.sorted === 0, `${first} → ${key(s.bks)}`);
      await sortAll(b);
    }
    const odd = await b.until(`(${STATE}).picks.length === 4`, 5000) >= 0;
    s = await ready(b);
    const i = oddOne(s.picks);
    b.check(`level ${level}: the round ends with four things, one of them different`, odd && i >= 0, JSON.stringify(s.picks.map((p) => p.a)));
    if (i < 0) continue;
    const wrong = s.picks[(i + 1) % 4];
    await b.tap(wrong.x, wrong.y);
    await sleep(300);
    b.check(`level ${level}: tapping one that belongs does nothing worse than a wiggle`, (await b.ev(STATE)).phase === 'odd');
    await b.tap(s.picks[i].x, s.picks[i].y);
    b.check(`level ${level}: tapping the odd one out finishes the round`, await b.until(`(${STATE}).phase === 'done'`, 4000) >= 0);
  }
}

// How many stickers in her book came from Tidy-Up Baskets.
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'tidy-up').length; } catch (e) { return -1; } })()`);
// A round at 4 played up to the odd one out, which is tapped: true if it was found.
async function findOdd(b, tag) {
  await openAt(b, 4, tag);
  await sortAll(b);
  if (await b.until(`(${STATE}).picks.length === 4`, 5000) < 0) return false;
  const s = await ready(b), i = oddOne(s.picks);
  if (i < 0) return false;
  await b.tap(s.picks[i].x, s.picks[i].y);
  return true;
}

export default {
  'tidy-up-sticker': {
    about: 'Tidy-Up Baskets: the iPad turned, or the game left, between finding the odd one out and the celebration, and the round still earns one sticker',
    quick: true,
    async run(b) {
      await b.ipad();
      // turned at once: the done row comes with the new layout, and its sticker pops up over it
      const found = await findOdd(b, 'turn');
      await b.rotate();
      const done = await b.until(`(${STATE}).done`, 4000) >= 0;
      const pops = await b.until(`!!document.querySelector('.earned')`, 3000) >= 0;
      await b.until(`!document.querySelector('.earned')`, 5000);
      await sleep(1200);
      b.check('turned in the moment after the odd one out is found, the round earns its sticker, once, and it pops up', found && done && pops && await earned(b) === 1, `found ${found}, done ${done}, pops ${pops}, ${await earned(b)} earned`);
      await b.rotate();
      // left at once, and back
      const found2 = await findOdd(b, 'leave');
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'tidy-up'`);
      const back = await b.until(`(${STATE}).done`, 5000) >= 0;
      await sleep(1500);
      b.check('left in that moment, the sticker is in her book already, and coming back to the finished round earns no more', found2 && kept === 1 && back && await earned(b) === 1, `found ${found2}, ${kept} on leaving, back ${back}, ${await earned(b)} after`);
    },
  },
  'tidy-up': {
    about: 'Tidy-Up Baskets at 4 and 5 by finger: a wrong basket bounces back, the rule switches at 5, and the odd one out ends the round',
    quick: true,
    async run(b) {
      await b.ipad();
      await playLevels(b, [[4, 2], [5, 3]]);
    },
  },
  'tidy-up-grid': {
    about: 'Tidy-Up Baskets at 6+: four baskets by two features, a switch with no sparkle; then play again and the level buttons',
    quick: true,
    async run(b) {
      await b.ipad();
      await playLevels(b, [[6, 4]]);
      // play again, and the level buttons
      await b.ev(`document.querySelector('#game-tidy-up .done .btn').click()`);
      let s = await ready(b);
      b.check('play again deals a new round', s.phase === 'sort' && s.items.length >= 4 && s.sorted === 0);
      const btn = await b.at('#game-tidy-up .size[data-n="5"]');
      await b.tap(btn.x, btn.y);
      s = await ready(b);
      b.check('the middle level button gives three baskets, and is remembered', s.bks.length === 3 && (await b.ev(`localStorage.getItem('paintpots:v2:game:tidy-up:level')`)) === '5');
    },
  },
  'tidy-up-life': {
    about: 'Tidy-Up Baskets kept while away, after a reload and a turn; lost and extra fingers; broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 5, 'life');
      await sortOne(b);
      // left alone, after a quiet spell a hand shows a toy going into its basket
      const hint = await b.until(`document.querySelector('.hand')?.getAnimations().length > 0`, 16000);
      b.check('after about 12 quiet seconds, a hand shows what to do', hint > 9000, `${hint} ms`);
      s = await sortOne(b);
      const was = { sorted: s.sorted, bks: key(s.bks), floor: s.items.map((i) => i.a).sort().join() };
      const same = (t) => t.sorted === was.sorted && key(t.bks) === was.bks && t.items.map((i) => i.a).sort().join() === was.floor;
      // away to the games and back
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const quiet = await b.ev(`document.getElementById('game-tidy-up').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length === 0`);
      await b.ev(`location.hash = 'tidy-up'`);
      s = await ready(b);
      b.check('left halfway and opened again, the round is as it was, and nothing moved while away', same(s) && quiet, JSON.stringify({ was, now: { sorted: s.sorted, bks: key(s.bks) } }));
      await b.reload();
      await b.until(`!!document.querySelector('#game-tidy-up .tu-bk')`, 10000);
      s = await ready(b);
      b.check('after a reload the round is as it was', same(s), `${s.sorted} sorted, ${key(s.bks)}`);
      // turned mid-game
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      const fit = await b.ev(`${inStage} && document.documentElement.scrollWidth <= innerWidth`);
      s = await sortOne(b);
      b.check('turned sideways, the toys and baskets fit, and sorting goes on', fit && s.sorted === was.sorted + 1, `fits ${fit}, ${s.sorted} sorted`);
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      b.check('turned back upright, it all fits again', await b.ev(inStage));
      // a finger whose lift was lost, then a new one
      let it = s.items[0];
      await b.ev(`__pe('pointerdown', 4242, ${it.x}, ${it.y}, true, document.querySelector('#game-tidy-up .play-stage'))`);
      const n0 = s.sorted;
      s = await sortOne(b);
      b.check('after a lost touch, the next finger still sorts', s.sorted === n0 + 1, `${n0} → ${s.sorted}`);
      // a toy held up when the iPad is put away: it goes back down, and the next finger sorts
      it = s.items[0];
      await b.fingers('touchStart', [[it.x, it.y]]);
      for (let k = 1; k <= 3; k++) await b.fingers('touchMove', [[it.x + k * 12, it.y - k * 15]]);
      await b.frames(2);
      const held = await b.ev(`!!document.querySelector('#game-tidy-up .tu-up')`);
      await b.ev(AWAY);
      const down = await b.ev(`!document.querySelector('#game-tidy-up .tu-up')`);
      await b.ev(BACK);
      await b.fingers('touchEnd');
      const n1 = (await ready(b)).sorted;
      s = await sortOne(b);
      b.check('a toy held up when the iPad is put away goes back down, and the next finger sorts', held && down && s.sorted === n1 + 1, `held ${held}, down ${down}, ${n1} → ${s.sorted}`);
      // broken saved data: the game still opens and plays
      const bad = [];
      for (const val of ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"level":5,"type":"sticker","halves":[{"feats":["color"],"baskets":[{},{}],"items":[{"a":"nope"}]}],"half":0,"phase":"sort"}',
        '{"v":1,"level":4,"type":"block","halves":[{"feats":["shape"],"baskets":[{"shape":"star"},{"shape":"heart"}],"items":[{"a":"block:red:star","fx":9,"fy":null,"b":1}]}],"half":0,"phase":"odd","odd":{"f":"shape","items":[],"ans":7}}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:game:tidy-up:round', ${JSON.stringify(val)}); localStorage.setItem('paintpots:v2:game:tidy-up:level', '"x"'); localStorage.setItem('paintpots:v2:game:tidy-up:count', '-3')`);
        await b.open(`?broken=${bad.length}${val.length}#tidy-up`);
        await b.until(`!!document.querySelector('#game-tidy-up .tu-bk')`, 10000);
        const s0 = await ready(b);
        s = await sortOne(b);
        if (!(s.bks.length === 2 && s.sorted === 1) || b.errors.length) bad.push(val + ' ' + (b.errors[0] || `${s.bks.length} baskets, ${s.sorted} sorted; ${JSON.stringify(s0.items[0])} ${JSON.stringify(s0.bks)} ${await b.ev('innerWidth + "x" + innerHeight')}`));
      }
      b.check('broken saved rounds, levels and counts give a fresh round that plays', !bad.length, bad.join('; '));
      // two fingers at once: the first drags its toy in, the second is ignored. (Last: after a second touch point,
      // Chrome's touch emulation drops every touch on the next few pages it opens.)
      s = await openAt(b, 4, 'fingers');
      if (s.items.length >= 2) {
        const [p, q] = s.items, to = s.bks.find((k) => fits(p, k)), n1 = s.sorted;
        await b.fingers('touchStart', [[p.x, p.y, 1]]);
        await b.fingers('touchStart', [[p.x, p.y, 1], [q.x, q.y, 2]]);
        for (let k = 1; k <= 6; k++) await b.fingers('touchMove', [[p.x + ((to.x - p.x) * k) / 6, p.y + ((to.y - p.y) * k) / 6, 1], [q.x + k * 12, q.y - k * 10, 2]]);
        await b.frames(1);
        await b.fingers('touchEnd');
        s = await ready(b);
        const q1 = s.items.find((i) => i.a === q.a);
        b.check('with two fingers down, only the first one\'s toy moves', s.sorted === n1 + 1 && !!q1 && Math.hypot(q1.x - q.x, q1.y - q.y) < 4, `${s.sorted - n1} sorted`);
      }
    },
  },
  'tidy-up-floor': {
    about: 'Tidy-Up Baskets started with the iPad one way up and opened again the other way: the toys still on the floor spread out over it, none on top of another',
    quick: true,
    async run(b) {
      const RK = 'paintpots:v2:game:tidy-up:round', saved = () => b.ev(`JSON.parse(localStorage.getItem('${RK}'))`);
      // how close the closest two toys lie, in toys: 1 is side by side
      const near = (s) => b.ev(`Math.max(...[...document.querySelectorAll('#game-tidy-up .tu-item:not([hidden])')].map((e) => Math.max(e.offsetWidth, e.offsetHeight)))`).then((S) => {
        let d = Infinity;
        s.items.forEach((p, i) => s.items.forEach((q, k) => { if (k > i) d = Math.min(d, Math.hypot(p.x - q.x, p.y - q.y)); }));
        return d / S;
      });
      const again = async (w, h) => {
        await b.device({ mobile: true, width: w, height: h });
        await b.reload();
        await b.until(`!!document.querySelector('#game-tidy-up .tu-bk')`, 10000);
        const s = await ready(b);
        return { n: s.items.length, d: await near(s), at: JSON.stringify((await saved()).halves[0].items.map((it) => [it.fx, it.fy])) };
      };
      // the toys in rows, as they spill out of the box: apart on a floor of one shape, and piling up on the other
      for (const [w, h, cols, rows] of [[744, 1133, [0.5, 0.85], [0.17, 0.5, 0.83]], [1133, 744, [0.45, 0.6, 0.75], [0.25, 0.75]]]) {
        await b.ipad({ width: w, height: h });
        await openAt(b, 4, `floor${w}`);
        await b.ev(`(() => { const R = JSON.parse(localStorage.getItem('${RK}')), at = ${JSON.stringify(rows.flatMap((y) => cols.map((x) => [x, y])))};
          R.halves[0].items.forEach((it, i) => { [it.fx, it.fy] = at[i % at.length]; }); window.__put = JSON.stringify(R); addEventListener('pagehide', () => localStorage.setItem('${RK}', window.__put)); localStorage.setItem('${RK}', window.__put); })()`);
        const put = JSON.stringify((await saved()).halves[0].items.map((it) => [it.fx, it.fy]));
        const same = await again(w, h), turned = await again(h, w), stay = await again(h, w);
        b.check(`started at ${w} x ${h} and opened again so: the ${same.n} toys lie where they did, apart`, same.at === put && same.d > 0.9, `the closest two ${same.d.toFixed(2)} of a toy apart`);
        b.check(`opened again at ${h} x ${w}: they spread out over that floor, and stay so`, turned.n === same.n && turned.d > 0.9 && stay.at === turned.at, `the closest two ${turned.d.toFixed(2)} of a toy apart`);
      }
    },
  },
};
