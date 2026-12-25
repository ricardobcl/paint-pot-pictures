// Weather Wardrobe: days played by finger at every level, a funny walk home in the wrong clothes, and the game surviving
// what an iPad does to it.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = (k) => `paintpots:v2:game:weather-wardrobe:${k}`;
// What's on the screen: the round as the stage says it, each piece of clothing and where it is, and the door.
const STATE = `(() => {
  const g = document.getElementById('game-weather-wardrobe'), s = g.querySelector('.play-stage'), d = s.dataset, list = (v) => (v ? v.split(',') : []);
  const sb = s.getBoundingClientRect(), mid = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const items = {};
  g.querySelectorAll('.ww-item').forEach((e) => {
    const on = e.dataset.state === 'worn';
    items[e.dataset.id] = { state: e.dataset.state, slot: e.dataset.slot, glow: e.classList.contains('glow'), ...(on ? { x: sb.left + +e.dataset.onx, y: sb.top + +e.dataset.ony } : mid(e)) };
  });
  const bag = g.querySelector('.ww-bag');
  return { level: +d.level, now: d.now, later: d.later, need: list(d.need), pack: list(d.pack), worn: list(d.worn), bag: list(d.bag), offer: list(d.offer),
    phase: d.phase, outcome: d.outcome || '', items, door: mid(g.querySelector('.ww-door')), her: mid(g.querySelector('.ww-her')),
    bagAt: bag.hidden ? null : mid(bag), done: !g.querySelector('.done').hidden };
})()`;
// The game's own moving things have stopped (the kit's pointing hand and the stars are outside it).
const CALM = `[...document.querySelectorAll('#game-weather-wardrobe .ww-fly, #game-weather-wardrobe .ww-item, #game-weather-wardrobe .ww-her')].every((e) => e.getAnimations().every((a) => a.playState !== 'running'))`;
async function ready(b) { await b.until(CALM, 4000); await sleep(80); return b.ev(STATE); }
const AWAY = `Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`;
const BACK = `delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`;
async function openAt(b, level, tag, extra = '') {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('level')}', '${level}'); ${extra}`);
  await b.open(`?${tag}#weather-wardrobe`);
  await b.until(`!!document.querySelector('#game-weather-wardrobe .ww-item')`, 10000);
  return ready(b);
}
// Tap a piece of clothing (on in the wardrobe or the bag: it goes on her; on her: it comes off).
async function tapItem(b, id) { const s = await ready(b), it = s.items[id]; await b.tap(it.x, it.y); return ready(b); }
async function drag(b, id, to) { const s = await ready(b), it = s.items[id]; await b.swipe([[it.x, it.y], [to.x, to.y]], 8); return ready(b); }
// Out of the door: the walk's outcome, once it has gone (back home, or the day done).
async function walk(b) {
  const s = await ready(b);
  await b.tap(s.door.x, s.door.y);
  await b.until(`document.querySelector('#game-weather-wardrobe .play-stage').dataset.phase === 'walk'`, 3000);
  const out = await b.ev(`document.querySelector('#game-weather-wardrobe .play-stage').dataset.outcome`);
  await b.until(`(${STATE}).phase !== 'walk' && ((${STATE}).phase === 'dress' || (${STATE}).done)`, 20000);
  return { out, s: await ready(b) };
}
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'weather-wardrobe').length; } catch (e) { return -1; } })()`);
const inStage = `(() => { const s = document.querySelector('#game-weather-wardrobe .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('#game-weather-wardrobe .ww-item, #game-weather-wardrobe .ww-door, #game-weather-wardrobe .ww-window, #game-weather-wardrobe .ww-her, #game-weather-wardrobe .ww-ward')]
    .filter((e) => !e.hidden && e.getClientRects().length).every((e) => { const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }); })()`;
const big = `[...document.querySelectorAll('#game-weather-wardrobe .ww-item:not([hidden]), #game-weather-wardrobe .ww-door')].every((e) => { const r = e.getBoundingClientRect(); return r.width >= 56 && r.height >= 56; })`;

// A day at 4 or 5: something wrong goes on, out she goes and comes home without it; then the right things, and the day is done.
async function playDay(b, level) {
  let s = await openAt(b, level, `day${level}`);
  const n = level === 4 ? 2 : 3;
  b.check(`level ${level}: ${n} things to wear, the wardrobe offering ${n * 2}, the window showing ${s.now}`, s.need.length === n && s.offer.length === n * 2 && s.phase === 'dress', JSON.stringify({ need: s.need, offer: s.offer }));
  b.check(`level ${level}: the clothes and the door are big enough for a finger, and everything is on the stage`, await b.ev(big) && await b.ev(inStage));
  // something wrong for the weather, that the right things won't take the place of
  const wrong = s.offer.find((x) => !s.need.includes(x) && !s.need.some((y) => s.items[y].slot === s.items[x].slot)) || s.offer.find((x) => !s.need.includes(x));
  s = await tapItem(b, wrong);
  b.check(`level ${level}: tapping ${wrong} puts it on her`, s.items[wrong].state === 'worn' && s.worn.includes(wrong));
  // the right things, the first dragged onto her and the rest tapped (one may take the wrong one's place)
  s = await drag(b, s.need[0], s.her);
  for (const id of s.need.slice(1)) s = await tapItem(b, id);
  b.check(`level ${level}: dragged and tapped, the right things are on`, s.need.every((x) => s.items[x].state === 'worn'), JSON.stringify(s.worn));
  let w = { out: 'ok', s };
  if (s.worn.includes(wrong)) {
    w = await walk(b);
    b.check(`level ${level}: out in ${wrong}, something funny happens and she comes home, ${wrong} back in the wardrobe, and the rest still on`,
      w.out === `wrong:${wrong}` && w.s.phase === 'dress' && !w.s.done && w.s.items[wrong].state === 'wardrobe' && w.s.need.every((x) => w.s.items[x].state === 'worn'), JSON.stringify(w));
  }
  w = await walk(b);
  b.check(`level ${level}: dressed right, the walk ends the day with the done row`, w.out === 'ok' && w.s.done && w.s.phase === 'done', JSON.stringify({ out: w.out, done: w.s.done }));
  return w.s;
}

export default {
  'weather-wardrobe': {
    about: 'Weather Wardrobe at 4 and 5 by finger: tap or drag clothes on, a walk in the wrong thing comes home without it, the right things finish the day; a missing thing glows',
    quick: true,
    async run(b) {
      await b.ipad();
      await playDay(b, 4);
      b.check('the finished day earned one sticker', await earned(b) === 1, `${await earned(b)}`);
      await playDay(b, 5);
      // leaving something needed at home: she comes back, and it glows in the wardrobe
      let s = await openAt(b, 4, 'missing');
      s = await tapItem(b, s.need[0]);
      const w = await walk(b);
      b.check('out without something the weather needs, she comes home and it glows', w.out === `missing:${s.need[1]}` && w.s.phase === 'dress' && w.s.items[s.need[1]].glow, JSON.stringify({ out: w.out, glow: w.s.items[s.need[1]] }));
      // taking a thing off: tap it on her
      s = await ready(b);
      s = await tapItem(b, s.need[0]);
      b.check('tapping a thing on her takes it off, back to its spot', s.items[s.need[0]].state === 'wardrobe' && !s.worn.length);
      // the window says the weather; the level buttons
      const win = await b.at('#game-weather-wardrobe .ww-window');
      await b.tap(win.x, win.y);
      const btn = await b.at('#game-weather-wardrobe .size[data-n="6"]');
      await b.tap(btn.x, btn.y);
      s = await ready(b);
      b.check('the third level button gives a day with a bag, and is remembered', s.level === 6 && !!s.bagAt && s.later && (await b.ev(`localStorage.getItem('${KEY('level')}')`)) === '6');
    },
  },
  'weather-wardrobe-day': {
    about: 'Weather Wardrobe at 6+: wear for now and pack the bag for later; the weather changes on the walk and the bag\'s things come out',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 6, 'six');
      b.check('at 6+, a day card of two weathers, two things to wear and two to pack', !!s.later && s.later !== s.now && s.need.length === 2 && s.pack.length === 2 && !!s.bagAt,
        JSON.stringify({ now: s.now, later: s.later, need: s.need, pack: s.pack }));
      // a thing for later packed in the bag by dragging, the other worn now by mistake
      s = await drag(b, s.pack[0], s.bagAt);
      b.check('dragged onto the bag, a thing goes in it', s.items[s.pack[0]].state === 'bag' && s.bag.includes(s.pack[0]));
      for (const id of s.need) s = await tapItem(b, id);
      // packing only one: the walk goes as far as the change, and she comes home for the other
      let w = await walk(b);
      b.check('with something for later left at home, she walks, the weather changes, and she comes home for it, which glows', w.out === `missing:${s.pack[1]}` && w.s.phase === 'dress' && w.s.items[s.pack[1]].glow, w.out);
      s = await drag(b, s.pack[1], w.s.bagAt);
      b.check('both things for later in the bag', s.pack.every((x) => s.items[x].state === 'bag'), JSON.stringify(s.bag));
      // a packed thing tapped comes out of the bag again, and goes back in
      s = await tapItem(b, s.pack[1]);
      b.check('tapping a thing in the bag puts it on her', s.items[s.pack[1]].state === 'worn');
      s = await drag(b, s.pack[1], s.bagAt);
      // (put on, it may have taken the place of something for now: that goes back on)
      for (const id of s.need) if (s.items[id].state !== 'worn') s = await tapItem(b, id);
      w = await walk(b);
      b.check('dressed for now and the bag packed for later, the whole day is done', w.out === 'ok' && w.s.done, w.out);
      b.check('it earned a sticker', await earned(b) === 1);
      // play again: another day
      await b.ev(`document.querySelector('#game-weather-wardrobe .done .btn').click()`);
      s = await ready(b);
      b.check('another day is a new round, back in the room', s.phase === 'dress' && !s.done && !s.worn.length && s.level === 6);
    },
  },
  'weather-wardrobe-sticker': {
    about: 'Weather Wardrobe: left, or turned, in the middle of the winning walk, the day still earns one sticker and ends done',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 4, 'turn');
      for (const id of s.need) s = await tapItem(b, id);
      await b.tap(s.door.x, s.door.y);
      await sleep(1500);
      await b.rotate();
      await b.frames(3);
      const fits = await b.ev(`(() => { const c = document.querySelector('#game-weather-wardrobe .ww-walk'), s = document.querySelector('#game-weather-wardrobe .play-stage'); return Math.abs(c.clientWidth - s.clientWidth) < 2 && Math.abs(c.clientHeight - s.clientHeight) < 2; })()`);
      const done = await b.until(`(${STATE}).done`, 15000) >= 0;
      b.check('turned mid-walk, the walk fills the turned stage and the day ends done, with one sticker', fits && done && await earned(b) === 1, `fits ${fits}, done ${done}, ${await earned(b)}`);
      await b.rotate();
      // left in the middle of the walk, and back
      s = await openAt(b, 4, 'leave', `localStorage.setItem('paintpots:v2:sticker-book', '[]')`);
      for (const id of s.need) s = await tapItem(b, id);
      await b.tap(s.door.x, s.door.y);
      await sleep(1200);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'weather-wardrobe'`);
      const back = await b.until(`(${STATE}).done`, 5000) >= 0;
      await sleep(1200);
      b.check('left mid-walk, the sticker is in her book already, and back again the day is done and earns no more', kept === 1 && back && await earned(b) === 1, `${kept} on leaving, back ${back}, ${await earned(b)} after`);
      await b.reload();
      await b.until(`!!document.querySelector('#game-weather-wardrobe .ww-item')`, 10000);
      const again = await b.until(`(${STATE}).done`, 5000) >= 0;
      await sleep(1000);
      b.check('after a reload the finished day shows done, and earns nothing', again && await earned(b) === 1);
    },
  },
  'weather-wardrobe-life': {
    about: 'Weather Wardrobe kept while away, after a reload and a turn; a hint when idle; lost and held fingers; broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 5, 'life');
      s = await tapItem(b, s.need[0]);
      const hint = await b.until(`document.querySelector('.hand')?.getAnimations().length > 0`, 16000);
      b.check('after about 12 quiet seconds, a hand shows what to do', hint > 9000, `${hint} ms`);
      const was = { now: s.now, worn: s.worn.join(), offer: s.offer.join() }, same = (t) => t.now === was.now && t.worn.join() === was.worn && t.offer.join() === was.offer;
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await b.ev(`location.hash = 'weather-wardrobe'`);
      s = await ready(b);
      b.check('left and opened again, the day is as it was', same(s), JSON.stringify({ was, now: s.worn }));
      await b.reload();
      await b.until(`!!document.querySelector('#game-weather-wardrobe .ww-item')`, 10000);
      s = await ready(b);
      b.check('after a reload the day is as it was', same(s));
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      const fit = await b.ev(`${inStage} && ${big} && document.documentElement.scrollWidth <= innerWidth`);
      s = await tapItem(b, s.need[1]);
      b.check('turned sideways, everything fits, and dressing goes on', fit && s.items[s.need[1]].state === 'worn', `fits ${fit}`);
      await b.rotate();
      await b.frames(3);
      b.check('turned back upright, it all fits again', await b.ev(inStage));
      // a finger whose lift was lost, then a new one
      s = await ready(b);
      const id = s.need[2], it = s.items[id];
      await b.ev(`__pe('pointerdown', 4242, ${it.x}, ${it.y}, true, document.querySelector('#game-weather-wardrobe .play-stage'))`);
      s = await tapItem(b, id);
      b.check('after a lost touch, the next finger still dresses her', s.items[id].state === 'worn');
      // a thing held up when the iPad is put away: it goes back, and the next finger works
      const other = s.offer.find((x) => s.items[x].state === 'wardrobe'), o = s.items[other];
      await b.fingers('touchStart', [[o.x, o.y]]);
      for (let k = 1; k <= 4; k++) await b.fingers('touchMove', [[o.x - k * 20, o.y - k * 25]]);
      await b.frames(2);
      const held = await b.ev(`!!document.querySelector('#game-weather-wardrobe .ww-fly')`);
      await b.ev(AWAY);
      const down = await b.ev(`!document.querySelector('#game-weather-wardrobe .ww-fly')`);
      await b.ev(BACK);
      await b.fingers('touchEnd');
      s = await ready(b);
      const still = s.items[other].state === 'wardrobe';
      s = await tapItem(b, other);
      b.check('a thing held up when the iPad is put away goes back, and the next finger works', held && down && still && s.items[other].state === 'worn', `held ${held}, down ${down}, still ${still}`);
      // broken saved data: the game still opens and plays
      const bad = [];
      for (const val of ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"level":4,"now":"hail","later":null,"offer":["sunHat"],"need":["sunHat"],"pack":[],"worn":[],"bag":[],"phase":"dress"}',
        '{"v":1,"level":4,"now":"rain","later":null,"offer":["raincoat","wellies","sunHat","sandals"],"need":["raincoat","wellies"],"pack":[],"worn":["sandals","wellies"],"bag":[],"phase":"dress"}',
        '{"v":1,"level":6,"now":"rain","later":"rain","offer":["raincoat"],"need":["raincoat"],"pack":[],"worn":[],"bag":["nope"],"phase":"walk"}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('round')}', ${JSON.stringify(val)}); localStorage.setItem('${KEY('level')}', '"x"'); localStorage.setItem('${KEY('count')}', '-3')`);
        await b.open(`?broken=${bad.length}${val.length}#weather-wardrobe`);
        await b.until(`!!document.querySelector('#game-weather-wardrobe .ww-item')`, 10000);
        s = await ready(b);
        const first = s.need[0];
        s = first ? await tapItem(b, first) : s;
        if (!(s.level === 4 && s.phase === 'dress' && first && s.items[first].state === 'worn') || b.errors.length) bad.push(val + ' ' + (b.errors[0] || JSON.stringify({ level: s.level, phase: s.phase, need: s.need })));
      }
      b.check('broken saved days, levels and counts give a fresh day that plays', !bad.length, bad.join('; '));
      // two fingers at once: the first one's thing goes on, the second is ignored
      s = await openAt(b, 4, 'fingers');
      const [p, q] = s.offer.map((x) => s.items[x]), pid = s.offer[0], qid = s.offer[1];
      await b.fingers('touchStart', [[p.x, p.y, 1]]);
      await b.fingers('touchStart', [[p.x, p.y, 1], [q.x, q.y, 2]]);
      for (let k = 1; k <= 6; k++) await b.fingers('touchMove', [[p.x + ((s.her.x - p.x) * k) / 6, p.y + ((s.her.y - p.y) * k) / 6, 1], [q.x + k * 10, q.y - k * 12, 2]]);
      await b.frames(1);
      await b.fingers('touchEnd');
      s = await ready(b);
      b.check('with two fingers down, only the first one\'s thing moves', s.items[pid].state === 'worn' && s.items[qid].state === 'wardrobe', `${s.items[pid].state} / ${s.items[qid].state}`);
    },
  },
  'weather-wardrobe-wind': {
    about: 'Weather Wardrobe on a windy day dressed without a kite: the well-done words don\'t speak of one, on the walk or after a reload; with the kite, they do',
    quick: true,
    async run(b) {
      await b.ipad();
      const words = () => b.ev(`document.querySelector('#game-weather-wardrobe .done h3').textContent`);
      for (const lang of ['en', 'pt']) {
        const got = {};
        for (const [what, need] of [['none', ['scarf', 'warmCoat']], ['kite', ['kite', 'warmCoat']]]) {
          const round = { v: 1, level: 4, now: 'wind', later: null, offer: [...need, 'umbrella', 'sandals'], need, pack: [], worn: need, bag: [], phase: 'dress', glow: [] };
          await openAt(b, 4, `wind-${lang}-${what}`, `localStorage.setItem('paintpots:v2:settings', '{"lang":"${lang}"}'); localStorage.setItem('${KEY('round')}', ${JSON.stringify(JSON.stringify(round))})`);
          await walk(b);
          got[what] = await words();
          await b.reload();
          await b.until(`!document.querySelector('#game-weather-wardrobe .done').hidden`, 10000);
          got[what + 2] = await words();
        }
        const re = /kite|papagaio/i;
        b.check(`${lang}: no kite, no word of one; with a kite, it flies`, !re.test(got.none) && got.none2 === got.none && re.test(got.kite) && got.kite2 === got.kite && got.none.length > 5, JSON.stringify(got));
      }
    },
  },
};
