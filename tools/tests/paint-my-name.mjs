// Paint My Name, played by finger on an iPad: letters traced stroke by stroke from the green dot.
const S = '#game-paint-my-name';
const K = (k) => `paintpots:v2:game:paint-my-name:${k}`;
// The stroke to paint now, on screen: the green dot where its paint stopped (where it's going, as it glides from stroke
// to stroke), the way on from there, and whether it's a dot to tap. Null between letters.
const STROKE = `(() => { const e = document.querySelector('${S} .pmn-start'); if (!e || e.hidden || !e.getClientRects().length) return null;
  const r = e.parentElement.getBoundingClientRect(), at = e.dataset.at.split(',').map(Number);
  at[0] += r.left; at[1] += r.top;
  const path = JSON.parse(e.dataset.path || '[]').map(([x, y]) => [x + r.left, y + r.top]);
  let i0 = 0; path.forEach((p, i) => { if (Math.hypot(p[0] - at[0], p[1] - at[1]) < Math.hypot(path[i0][0] - at[0], path[i0][1] - at[1])) i0 = i; });
  return { key: e.dataset.key, dot: e.dataset.dot === '1', at, path: path.slice(i0) }; })()`;
const DONE = `!document.querySelector('${S} .done').hidden`;
const flags = (state) => `document.querySelectorAll('${S} .pmn-flag${state ? `[data-state="${state}"]` : ''}').length`;
const nowFlag = `[...document.querySelectorAll('${S} .pmn-flag')].findIndex((f) => f.dataset.state === 'now')`;
// a picture of the painting, to tell whether anything was painted
const SIG = `(() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.drawImage(document.querySelector('${S} .pmn-cv'), 0, 0, 32, 32); return x.getImageData(0, 0, 32, 32).data.join(); })()`;

// One stroke, as a finger: from the green dot along the letter (part of the way if part < 1), or a tap on a dot. True
// if the page took it in: a green dot showing takes her finger at once.
async function stroke(b, part = 1) {
  if (await b.until(STROKE, 3000) < 0) return false;
  const s = await b.ev(STROKE);
  if (s.dot) await b.tap(...s.at);
  else {
    // every other point of the way is enough: the finger's moves are followed in small steps in between
    const way = s.path.slice(0, Math.max(2, Math.round(s.path.length * part)));
    await b.swipe(way.filter((_, i) => i % 2 === 0 || i === way.length - 1), 1);
  }
  // the page has taken the finger in: a whole stroke moves on (or ends the letter), part of one moves the dot
  const moved = part < 1 ? `Math.hypot(s.at[0] - ${s.at[0]}, s.at[1] - ${s.at[1]}) > 4` : `s.key !== ${JSON.stringify(s.key)}`;
  return (await b.until(`(() => { const s = ${STROKE}; return !s || ${moved}; })()`, 3000)) >= 0;
}
// Stroke after stroke until the word is painted (true), or a stroke isn't taken, or it stops going anywhere.
async function paintWord(b, max = 60) {
  for (let i = 0; i < max; i++) {
    if (await b.until(`${DONE} || !!${STROKE}`, 3000) < 0) return false;
    if (await b.ev(DONE)) return true;
    if (!(await stroke(b))) return false;
  }
  return b.ev(DONE);
}
async function strokes(b, n) { for (let i = 0; i < n; i++) if (!(await stroke(b))) return false; return true; }
async function openFresh(b, store = {}) {
  await b.ev(`localStorage.clear(); ${Object.entries(store).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ')}`);
  await b.open(`?t=${Math.random()}#paint-my-name`);
  return (await b.until(STROKE, 8000)) >= 0;
}
async function pickLevel(b, n) {
  const s = await b.at(`${S} .size[data-n="${n}"]`);
  await b.tap(s.x, s.y);
  await b.until(`document.querySelector('${S} .size[aria-checked="true"]').dataset.n === '${n}'`, 2000);
  return (await b.until(STROKE, 5000)) >= 0;
}

export default {
  'paint-my-name': {
    about: 'Paint My Name: a wrong start paints nothing, letters are traced stroke by stroke at each level, and names come in through the grown-ups\' gate',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      b.check('it opens on the alphabet, at the easiest level', await openFresh(b) &&
        await b.ev(`document.querySelector('${S} .size[aria-checked="true"]').dataset.n === '4' && ${flags()} === 26 && ${nowFlag} === 0`));
      // a tap far from the green dot: a soft oops, and no paint
      const s0 = await b.ev(STROKE), sig0 = await b.ev(SIG), paper = await b.at(`${S} .pmn-paper`);
      await b.tap(paper.x + paper.w * 0.45, paper.y + paper.h * 0.42);
      await b.frames(2);
      b.check('a start away from the green dot paints nothing', (await b.ev(STROKE)).key === s0.key && (await b.ev(SIG)) === sig0);
      // half a stroke, then the rest: the paint stays, and the stroke carries on from where it stopped
      await stroke(b, 0.5);
      const half = await b.ev(STROKE);
      b.check('half a stroke leaves paint, and the green dot where it stopped', half.key === s0.key && (await b.ev(SIG)) !== sig0 && Math.hypot(half.at[0] - s0.at[0], half.at[1] - s0.at[1]) > 40);
      const done = await paintWord(b);
      b.check('A is painted, stroke by stroke, and lands on its flag', done && await b.ev(`${flags('painted')} === 1 && document.querySelector('${S} .pmn-flag').dataset.state === 'painted'`) &&
        (await b.ev(`localStorage.getItem('${K('abc')}')`)) === '"A"');
      await b.ev(`document.querySelector('${S} .done .btn.primary').click()`);
      b.check('Next goes on to B', await b.until(`!(${DONE}) && ${nowFlag} === 1 && !!${STROKE}`, 4000) >= 0);
      // the gate: a wrong sum keeps it shut, the right one opens the names
      let g = await b.at(`${S} .pmn-gate-btn`);
      await b.tap(g.x, g.y);
      await b.until(`!!document.querySelector('${S} .pmn-q')`, 2000);
      for (const k of ['1', 'ok']) await b.ev(`document.querySelector('${S} [data-k="${k}"]').click()`);
      const shut = await b.ev(`!!document.querySelector('${S} .pmn-q') && !document.querySelector('${S} .pmn-gate input')`);
      const sum = await b.ev(`document.querySelector('${S} .pmn-q').textContent.match(/\\d+/g).map(Number).reduce((a, c) => a + c, 0)`);
      for (const k of [...String(sum), 'ok']) await b.ev(`document.querySelector('${S} [data-k="${k}"]').click()`);
      const open = await b.until(`!!document.querySelector('${S} .pmn-gate input')`, 2000) >= 0;
      b.check('the grown-ups\' gate opens only for the right sum', shut && open);
      await b.ev(`(() => { const i = document.querySelector('${S} .pmn-gate input'); i.value = ' ana  lu! 7'; i.dispatchEvent(new Event('input')); })()`);
      await b.ev(`document.querySelector('${S} .pmn-add').click()`);
      await b.ev(`(() => { const i = [...document.querySelectorAll('${S} .pmn-gate input')].at(-1); i.value = 'Zoë'; i.dispatchEvent(new Event('input')); })()`);
      await b.ev(`document.querySelector('${S} .pmn-save').click()`);
      await b.until(`document.querySelector('${S} .pmn-gate').hidden && !!${STROKE}`, 3000);
      const saved = await b.ev(`localStorage.getItem('${K('names')}')`);
      b.check('names are kept to their letters, and her first letter is the one to paint', saved === '["Ana Lu","Zoe"]' &&
        await b.ev(`${flags()} === 5 && ${nowFlag} === 0 && ${flags('print')} === 4`), saved);
      b.check('level 4: her first letter', await paintWord(b) && await b.ev(`${flags('painted')} === 1`));
      // level 5: her whole name
      await pickLevel(b, 5);
      const all5 = await paintWord(b);
      b.check('level 5: her whole name, letter by letter, becomes a banner', all5 && await b.ev(`${flags('painted')} === 5 && document.querySelector('${S} .done h3').textContent.includes('Ana Lu')`));
      // level 6: her name in small letters (its first letter painted here), then a little word with its picture
      await pickLevel(b, 6);
      const tall = await b.ev(`document.querySelector('${S} .pmn-paper').getBoundingClientRect().height`);
      const small = await b.ev(`${flags()} === 5 && ${nowFlag} === 0`) && await strokes(b, 3) && await b.until(`${flags('painted')} === 1 && ${nowFlag} === 1`, 3000) >= 0;
      await b.ev(`localStorage.setItem('${K('at')}', '{"6":1}')`);
      await b.reload();
      await b.until(STROKE, 8000);
      const pic = await b.ev(`!document.querySelector('${S} .pmn-pic').hidden && !!document.querySelector('${S} .pmn-pic canvas') && ${flags()} === 3`);
      const word = await paintWord(b);
      b.check('level 6: her name in small letters, then a little word with its picture', small && pic && word, `paper ${Math.round(tall)} px`);
      b.check('the level she picked is kept', await b.ev(`localStorage.getItem('${K('level')}') === '6' && document.querySelector('${S} .size[aria-checked="true"]').dataset.n === '6'`));
    },
  },
  'paint-my-name-keeps': {
    about: 'Paint My Name keeps going: broken storage, leaving and coming back, a reload, turning the iPad mid-stroke and a lost finger',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      const broken = { [K('names')]: '{oops', [K('level')]: '"x"', [K('at')]: '[1,2]', [K('abc')]: '42', [K('cur')]: '"zz"' };
      let ok = await openFresh(b, broken) && await stroke(b) && (await b.ev(`localStorage.getItem('${K('names')}')`)) === '{oops';
      const odd = { [K('names')]: '[42, null, "Inês", "", "???", "Ana Maria Luísa Joana"]', [K('level')]: '5', [K('at')]: '{"5": -3, "4": "x"}', [K('cur')]: '{"level":5,"text":"INÊS","step":99}' };
      ok = ok && await openFresh(b, odd) && await b.ev(`${flags()} === 4 && ${nowFlag} === 0`) && await stroke(b);
      b.check('broken or odd saved data: it still opens and paints', ok);
      // her name at level 5; one letter painted, then away and back
      await openFresh(b, { [K('names')]: '["Ana"]', [K('level')]: '5' });
      await strokes(b, 3);
      await b.until(`${flags('painted')} === 1 && !!${STROKE}`, 4000);
      const half0 = await b.ev(STROKE);
      await stroke(b, 0.5);
      const half = await b.ev(STROKE);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      const quiet = await b.ev(`!document.querySelector('${S} .pmn-brush.on') && document.getAnimations().filter((a) => a.effect?.target?.closest?.('${S}')).length === 0`);
      await b.ev(`location.hash = 'paint-my-name'`);
      await b.until(STROKE, 3000);
      const back = await b.ev(STROKE);
      const flagsOk = await b.ev(`${flags('painted')} === 1 && ${nowFlag} === 1`);
      b.check('leaving mid-letter and coming back: the letter and its paint are still there', quiet && half.key === half0.key && back.key.split(':')[1] === half.key.split(':')[1] &&
        Math.hypot(back.at[0] - half.at[0], back.at[1] - half.at[1]) < 3 && flagsOk,
      `quiet ${quiet}, keys ${half0.key} > ${half.key} > ${back.key}, dot ${half.at.map(Math.round)} > ${back.at.map(Math.round)}, flags ${flagsOk}`);
      await b.reload();
      b.check('after a reload she carries on from the letter she was on', await b.until(`!!${STROKE} && ${flags('painted')} === 1 && ${nowFlag} === 1`, 8000) >= 0);
      // turning the iPad mid-stroke: the letter is laid out again and the stroke carries on
      await stroke(b, 0.5);
      const before = await b.ev(STROKE);
      await b.rotate();
      await b.frames(4);
      await b.until(`(() => { const s = ${STROKE}; return s && s.key !== ${JSON.stringify(before.key)}; })()`, 3000);
      const fits = await b.ev(`(() => { const p = document.querySelector('${S} .pmn-paper').getBoundingClientRect(), d = document.querySelector('${S} .pmn-start').getBoundingClientRect();
        return p.right <= innerWidth + 1 && p.bottom <= innerHeight + 1 && d.left >= p.left && d.right <= p.right && d.top >= p.top && d.bottom <= p.bottom; })()`);
      b.check('turned mid-stroke: everything fits, and the word can still be finished', fits && await paintWord(b) && await b.ev(`${flags('painted')} === 3`));
      // a finger whose lift got lost: the next touch still paints
      await b.ev(`document.querySelector('${S} .done .btn.primary').click()`);
      await b.until(`!(${DONE}) && !!${STROKE}`, 4000);
      const s1 = await b.ev(STROKE);
      await b.ev(`__pe('pointerdown', 4242, ${s1.at[0]}, ${s1.at[1]}, true, document.querySelector('${S} .play-stage'))`);
      const sig = await b.ev(SIG);
      await stroke(b);
      await b.frames(2);
      b.check('after a lost touch, a finger still paints', (await b.ev(SIG)) !== sig);
      // two fingers at once: only one brush, and nothing breaks
      const s2 = await b.ev(STROKE);
      if (s2 && !s2.dot) {
        await b.fingers('touchStart', [[s2.at[0], s2.at[1], 1]]);
        await b.fingers('touchStart', [[s2.at[0], s2.at[1], 1], [s2.at[0] + 200, s2.at[1] + 100, 2]]);
        for (let i = 1; i < Math.min(8, s2.path.length); i++) await b.fingers('touchMove', [[...s2.path[i], 1], [s2.at[0] + 200 - i * 10, s2.at[1] + 100, 2]]);
        await b.frames(1);
        await b.fingers('touchEnd');
      }
      b.check('two fingers at once: it keeps painting with one', await paintWord(b));
    },
  },
};
