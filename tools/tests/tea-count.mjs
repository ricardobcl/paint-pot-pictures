// Tea Party Count: real play through every job at each level, wrong answers, leaving and coming back, reloading
// mid-party, turning the iPad, a lost finger, and broken saved data.
const S = '#game-tea-count';
const HOME = '#tea-count';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const K = (k) => `paintpots:v2:game:tea-count:${k}`;
const job = (b) => b.ev(`document.querySelector('${S} .play-stage')?.dataset.job || ''`);
const step = (b) => b.ev(`+(document.querySelector('${S} .play-stage')?.dataset.step ?? -1)`);
const won = (b) => b.ev(`document.querySelectorAll('${S} .tp-flag.won').length`);
const items = (b, sel = '') => b.ev(`[...document.querySelectorAll('${S} .tp-item${sel}')].filter((e) => e.style.opacity !== '0').map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, placed: e.dataset.placed === '1', side: e.dataset.side, at: e.dataset.at }; })`);
const cards = (b) => b.ev(`[...document.querySelectorAll('${S} .tp-card:not([hidden])')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, v: +e.dataset.v, no: e.classList.contains('no') }; })`);
const doneShown = (b) => b.ev(`!document.querySelector('${S} .done').hidden`);

// Start a party at a level (and job), as if she'd left it there.
async function party(b, level, at = 0, extra = '') {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${K('level')}', '${level}'); localStorage.setItem('${K('party')}', JSON.stringify({ level: ${level}, step: ${at}, over: false })); ${extra}`);
  await b.open(`?t=${Math.random()}${HOME}`);
  return b.until(`document.querySelectorAll('${S} .tp-item').length > 0 || document.querySelectorAll('${S} .tp-card').length > 0`, 8000);
}
// Wait for the next job (or the end), up to ms.
const nextJob = (b, from, ms = 9000) => b.until(`+(document.querySelector('${S} .play-stage').dataset.step) !== ${from} || !document.querySelector('${S} .done').hidden`, ms);

// Play whatever job is on now, the right way (and a wrong move first, when asked). Returns the job's kind.
async function play(b, wrong = false) {
  const kind = await job(b), at = await step(b);
  if (kind === 'cups' || kind === 'tray' || kind === 'make5') {
    if (wrong && kind === 'cups') {
      // a cup dropped back on the counter, far from any saucer: it goes home, nothing counted
      const c = (await items(b)).find((i) => !i.placed);
      await b.swipe([[c.x, c.y], [c.x + 30, c.y + 20]], 4);
      await sleep(500);
      b.check('a cup dropped nowhere useful goes back, uncounted', (await items(b)).filter((i) => i.placed).length === 0);
    }
    for (let k = 0; k < 30 && (await step(b)) === at && !(await doneShown(b)); k++) {
      const loose = (await items(b)).filter((i) => !i.placed);
      if (!loose.length) break;
      await b.tap(loose[0].x, loose[0].y);
      await sleep(450);
      if (await b.ev(`document.querySelector('${S} .play-stage') && [...document.querySelectorAll('${S} .tp-flag')][${at}].classList.contains('won')`)) break;
    }
  } else if (kind === 'count') {
    const list = await items(b);
    if (wrong) { await b.tap(list[0].x, list[0].y); await sleep(200); }   // the same cake twice counts once
    for (const it of list) { await b.tap(it.x, it.y); await sleep(120); }
    if (wrong) {
      const n = await b.ev(`+document.querySelector('${S} .tp-badge .tp-num').textContent`);
      b.check('counting: each cake counts once, tapped twice or not', n === list.length, `${n} of ${list.length}`);
    }
  } else if (['dots', 'fingers', 'numbers'].includes(kind)) {
    const n = (await items(b)).length, cs = await cards(b);
    if (wrong) {
      const bad = cs.find((c) => c.v !== n);
      await b.tap(bad.x, bad.y);
      await sleep(400);
      b.check(`${kind}: a wrong card is only dimmed, and the job goes on`, (await step(b)) === at && (await cards(b)).find((c) => c.v === bad.v).no);
    }
    const good = cs.find((c) => c.v === n);
    await b.tap(good.x, good.y);
  } else if (kind === 'compare') {
    const list = await items(b), a = list.filter((i) => i.side === '0'), c = list.filter((i) => i.side === '1');
    const more = await b.ev(`document.querySelector('${S} .tp-bubble').dataset.more === '1'`);
    const right = (a.length > c.length) === more ? a : c, wrongOne = right === a ? c : a;
    if (wrong) {
      await b.tap(wrongOne[0].x, wrongOne[0].y);
      await sleep(600);
      b.check('the wrong plate: the job goes on, and each plate shows how many', (await step(b)) === at && (await b.ev(`document.querySelectorAll('${S} .tp-label').length`)) === 2);
    }
    await b.tap(right[0].x, right[0].y);
  } else if (kind === 'arrive') {
    await b.until(`[...document.querySelectorAll('${S} .tp-card')].every((e) => !e.hidden)`, 6000);
    const n = await b.ev(`document.querySelectorAll('${S} .tp-guest').length`), cs = await cards(b);
    if (wrong) { const bad = cs.find((c) => c.v !== n); await b.tap(bad.x, bad.y); await sleep(300); }
    const good = cs.find((c) => c.v === n);
    await b.tap(good.x, good.y);
    b.check('two more guests: the right number of friends is the answer', !!good, good ? '' : `${n} guests, cards ${cs.map((c) => c.v)}`);
  } else if (kind === 'share') {
    const plates = await b.ev(`[...document.querySelectorAll('${S} .tp-label[data-gi]')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top - 30 }; })`);
    const n = (await items(b)).length;
    if (wrong) {
      // all to the first plate: not fair, so not done; then one at a time back, and on to someone else
      for (let k = 0; k < n; k++) { await b.tap(plates[0].x, plates[0].y); await sleep(120); }
      await sleep(900);
      b.check('sharing: all the cakes on one plate is not finished', (await step(b)) === at && !(await doneShown(b)));
      const each = n / plates.length;
      for (let k = 0; k < n - each; k++) {
        const mine = (await items(b)).find((i) => i.at === '0'), to = plates[1 + Math.floor(k / each)];
        await b.tap(mine.x, mine.y);
        await sleep(450);
        await b.tap(to.x, to.y);
        await sleep(450);
      }
      return kind;
    }
    for (let k = 0; k < n; k++) { await b.tap(plates[k % plates.length].x, plates[k % plates.length].y); await sleep(450); }
  }
  return kind;
}

// Every job of a level, each opened where she'd have left it, played with a wrong move first; the last one ends the party.
async function playLevel(b, level, plan) {
  const kinds = [], age = level === 10 ? '5' : '6+';
  for (let j = 0; j < plan.split(',').length; j++) {
    await party(b, level, j);
    await sleep(1200);
    kinds.push(await play(b, true));
    const ok = await nextJob(b, j) >= 0;
    b.check(`age ${age}: ${kinds.at(-1)} is played to the end`, ok, ok ? '' : `still ${await job(b)}`);
  }
  b.check(`age ${age} has its jobs`, kinds.join() === plan, kinds.join());
  b.check('the last job ends the party', await b.until(`!document.querySelector('${S} .done').hidden`, 6000) >= 0);
}

export default {
  'tea-count': {
    about: 'Tea Party Count, age 4: a whole party played by touch, with wrong moves; stars on the flags, then the celebration',
    quick: true,
    async run(b) {
      await b.ipad();
      b.check('it opens at #tea-count, on its first job', await party(b, 5) >= 0 && (await job(b)) === 'cups');
      const kinds = [];
      for (let j = 0; j < 5 && !(await doneShown(b)); j++) {
        const at = await step(b);
        kinds.push(await play(b, true));
        const ok = await nextJob(b, at) >= 0;
        b.check(`job ${j + 1} (${kinds.at(-1)}) done and the next one starts`, ok, ok ? '' : `still on ${await job(b)}`);
      }
      b.check('the age-4 party: cups, counting, dots, fingers and a tray', kinds.join() === 'cups,count,dots,fingers,tray', kinds.join());
      b.check('the party ends with the celebration', await b.until(`!document.querySelector('${S} .done').hidden`, 6000) >= 0);
      b.check('every flag has its star', (await won(b)) === 5, `${await won(b)} of 5`);
      const again = await b.at(`${S} .done .btn`);
      await b.tap(again.x, again.y);
      b.check('a new party starts', await b.until(`document.querySelector('${S} .done').hidden && document.querySelector('${S} .play-stage').dataset.job === 'cups'`, 5000) >= 0);
    },
  },
  'tea-age5': {
    about: 'Tea Party Count, age 5: picked with its button and kept after a reload; every job played, with wrong moves',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear()`);
      await b.open(`?fresh${HOME}`);
      await b.until(`document.querySelectorAll('${S} .size').length === 3`, 5000);
      b.check('the easiest level is picked at first', (await b.ev(`document.querySelector('${S} .size[aria-checked="true"]').dataset.n`)) === '5');
      const l10 = await b.at(`${S} .size[data-n="10"]`);
      await b.tap(l10.x, l10.y);
      await b.until(`document.querySelector('${S} .size[aria-checked="true"]').dataset.n === '10'`, 2000);
      await b.reload();
      b.check('the level is kept after a reload', await b.until(`document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n === '10'`, 5000) >= 0);
      await playLevel(b, 10, 'cups,count,numbers,compare,make5,tray');
    },
  },
  'tea-age6': {
    about: 'Tea Party Count, age 6+: two more guests, counting to 20, comparing, a tray of twenty and sharing, with wrong moves',
    quick: true,
    async run(b) {
      await b.ipad();
      await playLevel(b, 20, 'arrive,count,numbers,compare,tray,share');
    },
  },
  'tea-sturdy': {
    about: 'Tea Party Count: leaving and coming back, reloading mid-party, turning the iPad, a lost finger, a drag, and broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      await party(b, 5, 1);
      await sleep(600);
      const n0 = (await items(b)).length, first = (await items(b))[0];
      await b.tap(first.x, first.y);
      await sleep(300);
      // away to the games and back: the same job, the same cakes, the count kept
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await sleep(400);
      await b.ev(`location.hash = 'tea-count'`);
      await b.until(`!document.getElementById('game-tea-count').hidden`, 3000);
      await sleep(500);
      b.check('back mid-job: the same job and cakes, the count kept', (await job(b)) === 'count' && (await items(b)).length === n0 &&
        (await b.ev(`+document.querySelector('${S} .tp-badge .tp-num').textContent`)) === 1);
      // a reload mid-party picks up at the same job, with the flags before it starred
      await b.reload();
      b.check('a reload mid-party goes on from the same job', await b.until(`document.querySelector('${S} .play-stage')?.dataset.job === 'count'`, 5000) >= 0 && (await won(b)) === 1);
      // turned sideways mid-job: everything stays on the stage, and it still plays
      await b.rotate();
      await sleep(700);
      const inside = await b.ev(`(() => { const s = document.querySelector('${S} .play-stage').getBoundingClientRect(); return [...document.querySelectorAll('${S} .tp-item, ${S} .tp-guest')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= s.left - 2 && r.right <= s.right + 2 && r.top >= s.top - 2 && r.bottom <= s.bottom + 2; }); })()`);
      b.check('turned sideways, every cake and guest is on the stage', inside);
      const at = await step(b);
      await play(b);
      b.check('turned sideways, the job still plays to the end', await nextJob(b, at) >= 0);
      await b.rotate();
      // a finger whose lift is lost on a cake, then a new touch: the next job still plays
      await party(b, 5, 4);
      await sleep(800);
      const loose = (await items(b)).filter((i) => !i.placed);
      await b.ev(`__pe('pointerdown', 4242, ${loose[0].x}, ${loose[0].y}, true, document.querySelector('${S} .play-stage'))`);
      await b.ev(`__pe('pointermove', 4242, ${loose[0].x + 40}, ${loose[0].y - 40}, true, document.querySelector('${S} .play-stage'))`);
      const at4 = await step(b);
      await play(b);
      const fine = await b.until(`!document.querySelector('${S} .done').hidden`, 8000) >= 0;
      b.check('after a lost touch, cakes still go into the tray', fine, fine ? '' : `job ${await job(b)} step ${await step(b)} (was ${at4})`);
      // a drag: a cup pulled onto a saucer lands there
      await party(b, 5, 0);
      await sleep(1500);
      const cup = (await items(b)).find((i) => !i.placed), saucer = await b.ev(`(() => { const g = document.querySelector('${S} .tp-guest').getBoundingClientRect(); return { x: g.left + g.width / 2, y: g.bottom + 30 }; })()`);
      await b.swipe([[cup.x, cup.y], [(cup.x + saucer.x) / 2, (cup.y + saucer.y) / 2], [saucer.x, saucer.y]], 6);
      await sleep(600);
      b.check('a cup dragged to a saucer stays there', (await items(b)).filter((i) => i.placed).length === 1);
      // two fingers at once on two cups: no error, and at most both go
      const two = (await items(b)).filter((i) => !i.placed).slice(0, 2);
      if (two.length === 2) {
        await b.fingers('touchStart', [[two[0].x, two[0].y, 1]]);
        await b.fingers('touchStart', [[two[0].x, two[0].y, 1], [two[1].x, two[1].y, 2]]);
        await b.fingers('touchEnd');
        await sleep(600);
      }
      b.check('two fingers at once leave it playable', (await items(b)).filter((i) => i.placed).length >= 1 && (await job(b)) === 'cups');
      // broken saved data: it opens at the first job of the easiest level
      for (const junk of ['{oops', 'null', '42', '"x"', '[]', '{"level":5,"step":99}', '{"level":"5","step":"1"}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${K('party')}', ${JSON.stringify(junk)}); localStorage.setItem('${K('level')}', ${JSON.stringify(junk)});`);
        await b.open(`?junk=${Math.random()}${HOME}`);
        const ok = await b.until(`document.querySelector('${S} .play-stage')?.dataset.job === 'cups' && document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n === '5'`, 5000) >= 0;
        b.check(`saved data ${junk} opens a fresh age-4 party`, ok);
      }
      // nothing keeps going after leaving: no timer brings the next job while she's away
      await party(b, 5, 1);
      await sleep(600);
      for (const it of await items(b)) { await b.tap(it.x, it.y); await sleep(80); }
      await b.ev(`location.hash = ''`);
      await sleep(4000);
      b.check('left just as a job ended: it waits for her', (await b.ev(`document.querySelector('${S} .play-stage').dataset.job`)) === 'count');
      await b.ev(`location.hash = 'tea-count'`);
      b.check('and goes on when she is back', await b.until(`document.querySelector('${S} .play-stage').dataset.job === 'dots'`, 6000) >= 0);
      // the games screen's tile leads here
      await b.ev(`location.hash = ''`);
      await b.until(`!!document.getElementById('go-tea-count')`, 3000);
      await b.ev(`document.getElementById('go-tea-count').scrollIntoView({ block: 'center' })`);
      await sleep(400);  // past the double-tap guard, and the scroll settled
      const tile = await b.at('#go-tea-count');
      await b.tap(tile.x, tile.y);
      const opened = await b.until(`!document.getElementById('game-tea-count').hidden`, 4000) >= 0;
      b.check('the tile on the games screen opens the game, not the colouring picture', opened, opened ? '' : await b.ev('location.hash'));
    },
  },
  'tea-voice': {
    about: 'Tea Party Count, listened to: the count stops when the right card is tapped, a cake tapped while the voice counts keeps its number, and one cake is "one cake" and "um bolo"',
    quick: true,
    async run(b) {
      const listen = () => b.ev(`(() => { window.__said = []; speechSynthesis.speak = (u) => window.__said.push(u.text); speechSynthesis.cancel = () => {};
        const s = document.querySelector('${S} .sound'); if (s.getAttribute('aria-pressed') !== 'true') s.click(); window.__said = []; })()`);
      const said = () => b.ev('window.__said'), lang = (l) => `localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${l}' }));`;
      const tags = () => b.ev(`[...document.querySelectorAll('${S} .tp-tag')].map((e) => +e.textContent)`);
      await b.ipad();
      for (const [at, yes, what] of [[2, /^Yes!/, 'cakes'], [0, / make /, 'friends']]) {
        await party(b, 20, at, lang('en'));
        await listen();
        await b.until(`document.querySelectorAll('${S} .tp-card:not([hidden])').length > 0`, 6000);
        const n = at ? (await items(b)).length : await b.ev(`document.querySelectorAll('${S} .tp-guest').length`), cs = await cards(b);
        const bad = cs.find((c) => c.v !== n), good = cs.find((c) => c.v === n);
        await b.tap(bad.x, bad.y);
        await sleep(at ? 2500 : 1700);
        await b.tap(good.x, good.y);
        await sleep(2700);
        const all = await said(), i = all.findIndex((t) => yes.test(t));
        b.check(`counting the ${what} stops at the right answer`, i > 0 && i === all.length - 1, all.join(' | '));
      }
      // the last cake tapped while the voice is at the first ones
      await party(b, 5, 2, lang('pt'));
      await listen();
      const list = await items(b), n = list.length, bad = (await cards(b)).find((c) => c.v !== n), last = list[n - 1];
      await b.tap(bad.x, bad.y);
      await b.until(`document.querySelectorAll('${S} .tp-tag').length >= 1`, 5000);
      await b.tap(last.x, last.y);
      await sleep(700 * n + 300);
      const got = await tags(), words = (await said()).join(' | ');
      b.check(`a cake tapped during the count: ${n} cakes are still counted 1 to ${n}`, [...got].sort((p, q) => p - q).join() === Array.from({ length: n }, (_, k) => k + 1).join(), `${got} (${words})`);
      // the tray after the fingers, with luck that starts it with one cake
      for (const [l, one] of [['en', 'One cake. Fill the tray with cakes!'], ['pt', 'Um bolo. Enche o tabuleiro de bolos!']]) {
        await party(b, 5, 3, lang(l));
        await listen();
        await sleep(500);
        await b.ev(`window.__rnd = Math.random; Math.random = () => window.__rnd() * 0.4`);
        await play(b);
        await b.until(`document.querySelector('${S} .play-stage').dataset.job === 'tray'`, 9000);
        await sleep(1200);
        const s = await said();
        b.check(`a tray with one cake on it: "${one}"`, s.includes(one), s.join(' | '));
      }
    },
  },
  'tea-share': {
    about: 'Tea Party Count, sharing: tapping again on a friend\'s plate, cakes and all, gives another cake each time; with none left, a tap on a cake takes it back',
    quick: true,
    async run(b) {
      await b.ipad();
      await party(b, 20, 5);
      await sleep(1200);
      const on = async () => (await items(b)).filter((i) => i.at === '0').length, n = (await items(b)).length;
      const l = await b.ev(`(() => { const r = document.querySelector('${S} .tp-label[data-gi="0"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; })()`);
      await b.tap(l.x, l.y - 45);
      await sleep(600);
      const seq = [await on()];
      for (let k = 1; k < n; k++) { const c = (await items(b)).find((i) => i.at === '0') || { x: l.x, y: l.y - 45 }; await b.tap(c.x, c.y); await sleep(600); seq.push(await on()); }
      b.check('each tap on her plate gives one more, also on the cakes', seq.join() === Array.from({ length: n }, (_, k) => k + 1).join(), seq.join());
      const c = (await items(b)).find((i) => i.at === '0') || l;
      await b.tap(c.x, c.y);
      await sleep(600);
      b.check('none left to give: a tapped cake goes back', (await on()) === n - 1, `${await on()} of ${n}`);
    },
  },
};
