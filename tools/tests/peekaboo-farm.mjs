// Peekaboo Farm: every hiding place opened by finger at each level, the one asked for found, taps anywhere doing no
// harm, and the game surviving what an iPad (and a small child) does to it.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = (k) => `paintpots:v2:game:peekaboo-farm:${k}`;
const HOMES = { barn: ['cow', 'horse'], henhouse: ['hen'], gate: ['horse', 'sheep', 'puppy'], haystack: ['pig', 'kitten', 'bunny'], bush: ['bunny', 'sheep', 'kitten'], pond: ['duck', 'frog'] };
// What's on the screen: the hiding places (who is in each, open or not, found or not, and where), and the round.
const STATE = `(() => {
  const g = document.getElementById('game-peekaboo-farm'), s = g.querySelector('.play-stage'), d = s.dataset, sr = s.getBoundingClientRect();
  const places = [...g.querySelectorAll('.pf-place')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.place, animal: e.dataset.animal, open: e.dataset.open === '1',
    found: e.dataset.found === '1', x: r.left + r.width / 2, y: r.top + r.height * 0.62, w: r.width, h: r.height, inside: r.left >= sr.left - 1 && r.right <= sr.right + 1 && r.top >= sr.top - 1 && r.bottom <= sr.bottom + 1 }; });
  const b = g.querySelector('.pf-bubble');
  return { places, level: +d.level, ask: d.ask, finds: +d.finds, done: d.done === '1', panel: !g.querySelector('.done').hidden, bubble: !b.hidden, stage: { x: sr.left, y: sr.top, w: sr.width, h: sr.height } };
})()`;
const st = (b) => b.ev(STATE);
const place = (s, id) => s.places.find((p) => p.id === id);
async function openAt(b, tag, saved = {}) {
  await b.open('');
  await b.ev(`localStorage.clear(); ${Object.entries(saved).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ')}`);
  await b.open(`?${tag}#peekaboo-farm`);
  await b.until(`!!document.querySelector('#game-peekaboo-farm .pf-place canvas') && !!document.querySelector('#game-peekaboo-farm .play-stage').dataset.level`, 10000);
  await sleep(300);
  return st(b);
}
async function tapPlace(b, id) { const p = place(await st(b), id); await b.tap(p.x, p.y); await sleep(450); return st(b); }
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'peekaboo-farm').length; } catch (e) { return -1; } })()`);
const FLOWERS = `document.querySelectorAll('#game-peekaboo-farm .pf-flower').length`;

export default {
  'peekaboo-farm': {
    about: 'Peekaboo Farm at 1 and 2 by finger: every place hides an animal that lives there, a tap opens it, all found is a party with one sticker; the sky, the sun and the grass answer too',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 'one', { [KEY('seen')]: 'true' });
      b.check('it opens on the easiest level with six closed hiding places, all big enough for a toddler', s.level === 1 && s.places.length === 6 && s.places.every((p) => !p.open && p.w >= 120 && p.h >= 120 && p.inside),
        JSON.stringify(s.places.map((p) => [p.id, Math.round(p.w), Math.round(p.h)])));
      b.check('each place hides an animal that lives there', s.places.every((p) => HOMES[p.id].includes(p.animal)), JSON.stringify(s.places.map((p) => [p.id, p.animal])));
      s = await tapPlace(b, 'barn');
      b.check('a tap on the barn opens it and shows who is there', place(s, 'barn').open && place(s, 'barn').found &&
        (await b.ev(`getComputedStyle(document.querySelector('#game-peekaboo-farm .pf-place[data-place="barn"] .pf-animal')).opacity`)) > 0.5);
      const shut = await b.until(`!(${STATE}).places.find((p) => p.id === 'barn').open`, 6000);
      b.check('after a few seconds the barn closes again: peekaboo', shut > 2000, `${shut} ms`);
      // the sky, the sun and the grass
      const sun = await b.ev(`(() => { const r = document.querySelector('#game-peekaboo-farm .pf-sun').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      await b.tap(...sun);
      await b.tap(s.stage.x + s.stage.w * 0.5, s.stage.y + 30);
      const n0 = await b.ev(FLOWERS);
      await b.tap(s.stage.x + 12, s.stage.y + s.stage.h * 0.82);
      b.check('a tap on the grass grows a flower there, and the sun and the sky can be tapped too', (await b.ev(FLOWERS)) === n0 + 1 && !b.errors.length);
      for (const id of ['henhouse', 'gate', 'haystack', 'bush']) s = await tapPlace(b, id);
      b.check('five found, not done yet', !s.done && !s.panel);
      s = await tapPlace(b, 'pond');
      b.check('the last one found: everyone comes out to play', s.done && (await b.until(`(${STATE}).panel && (${STATE}).places.every((p) => p.open)`, 6000)) >= 0);
      await sleep(2500);
      b.check('the round earns one sticker', (await earned(b)) === 1, `${await earned(b)}`);
      s = await tapPlace(b, 'gate');
      b.check('taps on the party do no harm', s.done && !b.errors.length);
      await b.ev(`document.querySelector('#game-peekaboo-farm .done .btn').click()`);
      await sleep(400);
      s = await st(b);
      b.check('play again: everyone hides again', !s.done && !s.panel && s.places.every((p) => !p.open && !p.found));
      // the middle level: the same, with what they're doing
      const btn = await b.at('#game-peekaboo-farm .size[data-n="2"]');
      await b.tap(btn.x, btn.y);
      await sleep(400);
      s = await tapPlace(b, 'haystack');
      const moving = await b.ev(`document.querySelector('#game-peekaboo-farm .pf-place[data-place="haystack"] .pf-critter').getAnimations().length > 0`);
      b.check('the middle level opens places too, the animal moves, and the level is remembered', s.level === 2 && place(s, 'haystack').open && moving &&
        (await b.ev(`localStorage.getItem('${KEY('level')}')`)) === '2');
    },
  },
  'peekaboo-farm-ask': {
    about: 'Peekaboo Farm at 3: a bubble asks for an animal, a wrong place just peeks, the right one is found, they swap places, and four found ends the round',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 'three', { [KEY('level')]: '3', [KEY('seen')]: 'true' });
      b.check('the hardest level shows a bubble with the animal to find, and the pond has a water animal', s.level === 3 && s.bubble && !!s.ask && s.places.some((p) => p.animal === s.ask) &&
        ['duck', 'frog'].includes(place(s, 'pond').animal), JSON.stringify({ ask: s.ask, res: s.places.map((p) => p.animal) }));
      const wrong = s.places.find((p) => p.animal !== s.ask);
      s = await tapPlace(b, wrong.id);
      b.check('a wrong place opens for a peek, and nothing counts', place(s, wrong.id).open && s.finds === 0);
      const shut = await b.until(`!(${STATE}).places.find((p) => p.id === '${wrong.id}').open`, 5000);
      b.check('it hides again after a moment', shut >= 0, `${shut}`);
      const seen = [];
      for (let k = 1; k <= 4; k++) {
        s = await st(b);
        const ask = s.ask, right = s.places.find((p) => p.animal === ask);
        seen.push(s.places.map((p) => p.animal).join());
        s = await tapPlace(b, right.id);
        b.check(`find ${k}: the one asked for is found`, s.finds === k && place(s, right.id).open, `${s.finds}`);
        if (k < 4) {
          const next = await b.until(`(${STATE}).places.every((p) => !p.open) && (${STATE}).finds === ${k} && (${STATE}).places.every((p) => !p.found)`, 7000);
          s = await st(b);
          b.check(`find ${k}: they hide again and swap places, and the bubble asks for the next`, next >= 0 && s.bubble && !!s.ask && s.places.some((p) => p.animal === s.ask));
        }
      }
      b.check('the animals swapped hiding places between finds', new Set(seen).size > 1, seen.join(' | '));
      b.check('four found: everyone comes out and the round is done', (await b.until(`(${STATE}).panel && (${STATE}).done`, 7000)) >= 0);
    },
  },
  'peekaboo-farm-life': {
    about: 'Peekaboo Farm kept while away, after a reload and a turn; a hand of fingers at once; broken saved data; left between a find and the swap, and at the win',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 'life', { [KEY('level')]: '2' });
      // the first visit: a hand shows where to tap
      b.check('on the very first visit a hand shows where to tap', (await b.until(`!!document.querySelector('.hand')`, 4000)) >= 0);
      s = await tapPlace(b, 'gate');
      s = await tapPlace(b, 'bush');
      const was = s.places.map((p) => p.animal + (p.found ? '+' : '-')).join();
      const same = (t) => t.places.map((p) => p.animal + (p.found ? '+' : '-')).join() === was;
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const quiet = await b.ev(`document.getElementById('game-peekaboo-farm').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length === 0`);
      await b.ev(`location.hash = 'peekaboo-farm'`);
      await sleep(500);
      s = await st(b);
      b.check('left and opened again, the same animals hide in the same places, the found ones remembered, and nothing moved while away', same(s) && quiet && s.places.every((p) => !p.open), was);
      await b.reload();
      await b.until(`!!document.querySelector('#game-peekaboo-farm .play-stage').dataset.level`, 10000);
      await sleep(400);
      s = await st(b);
      b.check('after a reload the round is as it was', same(s), s.places.map((p) => p.animal + (p.found ? '+' : '-')).join());
      // turned with a place open
      s = await tapPlace(b, 'barn');
      await b.rotate();
      await b.frames(3);
      await sleep(300);
      s = await st(b);
      b.check('turned sideways, every place fits and is still big', s.places.every((p) => p.inside && p.w >= 120 && p.h >= 120) && await b.ev(`document.documentElement.scrollWidth <= innerWidth`),
        JSON.stringify(s.places.map((p) => [p.id, Math.round(p.w), Math.round(p.h), p.inside])));
      s = await tapPlace(b, 'pond');
      b.check('sideways, places still open', place(s, 'pond').open);
      await b.rotate();
      await b.frames(3);
      // broken saved data
      const bad = [];
      for (const val of ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"level":2,"res":["cow","hen","horse","pig","bunny","cow"],"found":[1,0,0,0,0,0]}',
        '{"v":1,"level":2,"res":["cow","hen","horse","pig","bunny","duck"],"found":[true,false]}', '{"v":1,"level":3,"res":["cow","hen","horse","pig","bunny","duck"],"found":[false,false,false,false,false,false],"ask":"lion","finds":99}']) {
        s = await openAt(b, `broken${bad.length}`, { [KEY('round')]: val, [KEY('level')]: '2', [KEY('seen')]: 'true' });
        s = await tapPlace(b, 'henhouse');
        if (!(s.level === 2 && place(s, 'henhouse').open && s.places.every((p) => p.animal)) || b.errors.length) bad.push(val + ' ' + (b.errors[0] || JSON.stringify({ level: s.level, open: place(s, 'henhouse').open, res: s.places.map((p) => p.animal) })));
      }
      s = await openAt(b, 'badlevel', { [KEY('level')]: '"x"' });
      if (s.level !== 1) bad.push('level "x": ' + s.level);
      b.check('broken saved rounds and levels give a farm that plays', !bad.length, bad.join('; '));
      // level 3, left between finding one and the swap: on coming back they've swapped and the next is asked for
      s = await openAt(b, 'swap', { [KEY('level')]: '3', [KEY('seen')]: 'true' });
      const first = s.ask;
      s = await tapPlace(b, s.places.find((p) => p.animal === first).id);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await b.ev(`location.hash = 'peekaboo-farm'`);
      await sleep(800);
      s = await st(b);
      b.check('left between a find and the swap, coming back finds them swapped with one found', s.finds === 1 && s.places.every((p) => !p.found) && !!s.ask && s.places.some((p) => p.animal === s.ask), JSON.stringify({ finds: s.finds, ask: s.ask }));
      // left the moment the last one is found: the sticker is hers, and coming back earns no more
      s = await openAt(b, 'leave', { [KEY('level')]: '1', [KEY('seen')]: 'true' });
      for (const p of s.places) { await b.tap(p.x, p.y); await sleep(120); }
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'peekaboo-farm'`);
      await sleep(1500);
      s = await st(b);
      b.check('left the moment all are found, the sticker is hers, and coming back shows the party and earns no more', kept === 1 && s.done && s.panel && (await earned(b)) === 1, `${kept} on leaving, done ${s.done}, ${await earned(b)} after`);
      // a whole hand at once, and the same place twice: no harm. (Last: after a second touch point, Chrome's touch
      // emulation drops the touches on the next few pages it opens.)
      s = await openAt(b, 'hand', { [KEY('level')]: '2', [KEY('seen')]: 'true' });
      const pts = s.places.slice(0, 5).map((p, i) => [p.x, p.y, i + 1]);
      for (let k = 1; k <= pts.length; k++) await b.fingers('touchStart', pts.slice(0, k));
      await b.fingers('touchEnd');
      await b.fingers('touchStart', [[pts[0][0], pts[0][1]]]);
      await b.fingers('touchEnd');
      await sleep(500);
      s = await st(b);
      b.check('five fingers at once open five places, and nothing breaks', s.places.slice(0, 5).every((p) => p.open || p.found) && !b.errors.length,
        JSON.stringify(s.places.map((p) => [p.id, p.open, p.found])));
    },
  },
};
