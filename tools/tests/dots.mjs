// Dot to Dot's bigger sizes (30 and 50 dots, round harder pictures too), painting the picture found, and its ABC dots.
// The game's first tests, at 10 and 20 dots, are in tools/test.mjs (dots, persist, touch, rotate, storage, races).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const PICS = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
const LEVEL = Object.fromEntries(PICS.map((p) => [p.id, p.level]));
const MINI = { width: 744, height: 1133 };  // an iPad mini, upright: the smallest board

const settings = (s) => `localStorage.setItem('paintpots:v2:settings', ${JSON.stringify(JSON.stringify(s))})`;
const LAYOUT = `JSON.parse(document.getElementById('dot-board').dataset.layout || 'null')`;
const RING = `(() => { const e = document.getElementById('dot-next'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`;
const DONE = `!document.getElementById('dot-done').hidden`;
const CHECKED = (group) => `document.querySelector('#${group} [aria-checked="true"]')?.dataset.n`;
const SHELF = `document.querySelectorAll('#dots-shelf .card').length > 0 && !document.querySelector('#dots-shelf .card.is-loading')`;
const cards = (b) => b.ev(`[...document.querySelectorAll('#dots-shelf .card')].map((c) => c.dataset.pic)`);
const earned = (b) => b.ev(`(() => { try { return JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]').filter((x) => x.from === 'dots').length; } catch (e) { return -1; } })()`);
// A dot on the board, on the screen.
const dotAt = (b, i) => b.ev(`(() => { const L = ${LAYOUT}, r = document.getElementById('dot-board').getBoundingClientRect(); return { x: r.left + L.dots[${i}][0], y: r.top + L.dots[${i}][1] }; })()`);
// What's wrong with the board's labels: off the board, over another label, over a dot, or nearer another dot than its own.
const LABELS_BAD = `(() => {
  const L = ${LAYOUT}, B = document.getElementById('dot-board').getBoundingClientRect().width, bad = [];
  L.labels.forEach((q, i) => {
    if (q[0] < 0 || q[1] < 0 || q[2] > B || q[3] > B) bad.push((i + 1) + ' off the board');
    L.labels.forEach((o, j) => { if (j > i && q[0] < o[2] && o[0] < q[2] && q[1] < o[3] && o[1] < q[3]) bad.push((i + 1) + ' over ' + (j + 1)); });
    const cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2, own = Math.hypot(cx - L.dots[i][0], cy - L.dots[i][1]);
    L.dots.forEach(([x, y], j) => {
      if (Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3])) < L.r) bad.push((i + 1) + ' over dot ' + (j + 1));
      else if (j !== i && Math.hypot(cx - x, cy - y) < own) bad.push((i + 1) + ' nearer dot ' + (j + 1));
    });
  });
  return bad;
})()`;
// Tap the ring until the dot to dot is done (or n taps): how many it took.
async function join(b, n = 60) {
  let taps = 0;
  for (; taps < n; taps++) {
    const at = await b.ev(RING);
    if (!at) break;
    await b.tap(at.x, at.y);
  }
  return taps;
}
async function openShelf(b, s, tag) {
  await b.open('');
  await b.ev(settings(s));
  await b.open(`?${tag}#dots`);
  return b.until(SHELF, 60000);
}
// Open a picture's dots, and wait for its board (not the last one's, still there until the address is followed).
async function openPic(b, id) {
  await b.ev(`location.hash = 'dots/${id}'`);
  return b.until(`!document.getElementById('dot-next').hidden && ${LAYOUT}?.pic === '${id}' && ${LAYOUT}.k === 0`, 20000);
}

export default {
  'dots-sizes': {
    about: 'Dot to Dot at 10, 20, 30 and 50 dots: the harder pictures only at 30 and 50, and new ones first',
    quick: true,
    async run(b) {
      const seen = {};
      for (const n of [10, 20, 30, 50]) {
        const ok = await openShelf(b, { dots: n }, `n${n}`) >= 0;
        seen[n] = ok ? await cards(b) : [];
        b.check(`${n} dots: its size is the one chosen, and its shelf fills in`, ok && (await b.ev(CHECKED('dot-sizes'))) === String(n), `${seen[n].length} pictures`);
      }
      const levels = (n) => seen[n].map((id) => LEVEL[id]);
      b.check('10 and 20 dots: only the easy pictures (levels 1 and 2)', [10, 20].every((n) => levels(n).length > 30 && levels(n).every((l) => l <= 2)),
        [10, 20].map((n) => `${n}: levels ${[...new Set(levels(n))].sort()}`).join('; '));
      const hard30 = seen[30].filter((id) => LEVEL[id] === 3), hard50 = seen[50].filter((id) => LEVEL[id] >= 3);
      b.check('30 dots: harder pictures too (level 3, none of 4)', hard30.length >= 8 && levels(30).every((l) => l <= 3), `${hard30.length} at level 3: ${hard30.join(', ')}`);
      b.check('50 dots: harder pictures too (levels 3 and 4)', hard50.length >= 8 && levels(50).some((l) => l === 4) && levels(50).every((l) => l <= 4), `${hard50.length}: ${hard50.join(', ')}`);
      const easy = new Set([...seen[10], ...seen[20]]), first = (n) => seen[n].findIndex((id) => easy.has(id)), after = (n) => seen[n].slice(first(n)).some((id) => !easy.has(id));
      b.check('at 30 and 50, the pictures not on the 10 and 20 shelves come first', [30, 50].every((n) => first(n) > 5 && !after(n)), `first familiar one at ${first(30)} and ${first(50)}`);
      b.check('the 50-dot shelf has pictures new to it, not on the 10, 20 or 30 shelves', seen[50].some((id) => !easy.has(id) && !seen[30].includes(id)));
    },
  },
  // On an iPad mini (the smallest boards), every picture of the 30 and 50 shelves: 30 or 50 labels, all on the board,
  // none over another or over a dot, each nearer its own dot than any other. The labels are placed as parts of the
  // board and sized with it, so a bigger board has the same layout, its labels if anything a little smaller.
  'dots-labels': {
    about: 'At 30 and 50 dots on an iPad mini: every picture\'s labels are on the board, readable, and over nothing',
    quick: true,
    async run(b) {
      await b.ipad(MINI);
      for (const [n, size] of [[30, MINI], [50, { width: MINI.height, height: MINI.width }]]) {
        await b.device(size);
        if (await openShelf(b, { dots: n }, `l${n}x${size.width}`) < 0) { b.check(`${n} dots: the shelf fills in`, false); continue; }
        const bad = [], ids = await cards(b);
        let fs = 99;
        for (const id of ids) {
          if (await openPic(b, id) < 0) { bad.push(`${id} doesn't open`); continue; }
          const L = await b.ev(LAYOUT), wrong = await b.ev(LABELS_BAD);
          fs = Math.min(fs, L.fs);
          if (L.n !== n || L.labels.length !== n) bad.push(`${id}: ${L.n} dots`);
          if (wrong.length) bad.push(`${id}: ${wrong.slice(0, 3).join(', ')}`);
        }
        b.check(`${n} dots, ${size.width} x ${size.height}: every picture's ${n} labels on the board, clear of the others and of the dots, and at least 15 px`,
          !bad.length && fs >= 15 && ids.length > 30, bad.slice(0, 4).join('; ') || `${ids.length} pictures, smallest labels ${fs} px`);
      }
    },
  },
  'dots-fifty': {
    about: 'At 50 dots on an iPad mini, a finger joins every dot, a finger left on a joined dot joins no more, and the sticker comes once',
    quick: true,
    async run(b) {
      await b.ipad(MINI);
      await openShelf(b, { dots: 50 }, 'fifty');
      const id = (await cards(b))[0];
      b.check('a 50-dot picture opens', await openPic(b, id) >= 0 && (await b.ev(LAYOUT)).n === 50, id);
      // the two dots in a row nearest each other: join up to the first, then a finger on it again
      const L = await b.ev(LAYOUT);
      let j = 0;
      for (let i = 1; i < 49; i++) if (Math.hypot(L.dots[i + 1][0] - L.dots[i][0], L.dots[i + 1][1] - L.dots[i][1]) < Math.hypot(L.dots[j + 1][0] - L.dots[j][0], L.dots[j + 1][1] - L.dots[j][1])) j = i;
      const gap = Math.hypot(L.dots[j + 1][0] - L.dots[j][0], L.dots[j + 1][1] - L.dots[j][1]);
      const taps = await join(b, j + 1);
      const on = await dotAt(b, j);
      await b.tap(on.x, on.y);
      await b.tap(on.x, on.y);
      const k = (await b.ev(LAYOUT)).k;
      b.check(`a finger tapping dot ${j + 1} again, ${gap.toFixed(0)} px from the next one, doesn't join the next`, taps === j + 1 && k === j + 1 && gap < 32, `${k} joined`);
      // a slide from the dot just joined to the next joins it
      const next = await dotAt(b, j + 1);
      await b.swipe([[on.x, on.y], [next.x, next.y]], 6);
      b.check('a finger sliding on to the next dot joins it', (await b.ev(LAYOUT)).k === j + 2);
      const rest = await join(b);
      b.check('every other dot is joined by a tap of a finger on the ring, and the picture shows', rest === 50 - j - 2 && await b.until(DONE, 5000) >= 0, `${rest} taps`);
      b.check('the sticker for it is earned once', await earned(b) === 1, `${await earned(b)}`);
      b.check('the picture is found', await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:dots')).includes('${id}')`));
    },
  },
  'dots-turn': {
    about: 'A 50-dot picture turned halfway on an iPad mini keeps its joined dots and its ring on the next, fits, and can be finished',
    quick: true,
    async run(b) {
      await b.ipad(MINI);
      await openShelf(b, { dots: 50 }, 'turn');
      const id = (await cards(b)).at(-1);
      await openPic(b, id);
      const joined = await join(b, 20);
      const ringOn = async (i) => { await b.settle(`document.getElementById('dot-next').style.left + document.getElementById('dot-next').style.top`); const r = await b.ev(RING), d = await dotAt(b, i); return Math.hypot(r.x - d.x, r.y - d.y); };
      const before = await ringOn(20);
      await b.rotate();
      await b.frames(3);
      const off = await ringOn(20), L = await b.ev(LAYOUT), bad = await b.ev(LABELS_BAD);
      const fits = await b.ev(`(() => { const s = document.getElementById('dot-stage').getBoundingClientRect(), r = document.getElementById('dot-board').getBoundingClientRect();
        return r.left >= s.left - 1 && r.top >= s.top - 1 && r.right <= s.right + 1 && r.bottom <= s.bottom + 1 && document.documentElement.scrollWidth <= innerWidth; })()`);
      b.check('turned sideways after 20 dots: still 20 joined, the ring on dot 21, the board in the screen, its labels clear',
        joined === 20 && L.k === 20 && before < 1 && off < 1 && fits && !bad.length, `${L.k} joined, ring ${off.toFixed(1)} px off, fits ${fits}, ${bad.slice(0, 2).join(', ')}`);
      const rest = await join(b);
      await b.rotate();
      b.check('the other 30 dots join and the picture shows, then turns back', rest === 30 && await b.until(DONE, 5000) >= 0 && await b.until(DONE, 1000) >= 0, `${rest} taps`);
      b.check('one sticker for it', await earned(b) === 1);
    },
  },
  'dots-settings': {
    about: 'Dot to Dot\'s old settings (10 and 20 dots) and its found pictures still work, and junk in its settings falls back to 10 numbers',
    quick: true,
    async run(b) {
      const cases = [
        [{ dots: 10 }, '10', '0'], [{ dots: 20 }, '20', '0'], [{ dots: 50 }, '50', '0'],
        [{ dots: 'x', dotMode: 7, dotsAbc: [26] }, '10', '0'], [{ dots: 26 }, '10', '0'], [{ dots: '30' }, '10', '0'], [{ dots: null, dotMode: {} }, '10', '0'],
        [{ dotMode: 'abc', dotsAbc: 50 }, '10', '1'], [{ dotMode: 'abc', dotsAbc: 26, dots: 50 }, '26', '1'], [{ dotMode: 'ABC', dotsAbc: 20 }, '10', '0'],
      ];
      const bad = [];
      for (const [i, [s, size, mode]] of cases.entries()) {
        if (await openShelf(b, s, `s${i}`) < 0) { bad.push(`${JSON.stringify(s)}: no shelf`); continue; }
        const got = [await b.ev(CHECKED('dot-sizes')), await b.ev(CHECKED('dot-modes'))];
        if (got.join() !== [size, mode].join()) bad.push(`${JSON.stringify(s)}: ${got.join(' ')}`);
      }
      b.check(`${cases.length} settings, old and broken: each opens on the size it should`, !bad.length && !b.errors.length, bad.join('; '));
      // pictures found before: starred, at every size
      await b.open('');
      await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:dots', '["cat","castle","nope",7]')`);
      const starred = [];
      for (const n of [10, 50]) {
        await openShelf(b, { dots: n }, `f${n}`);
        starred.push(await b.ev(`[...document.querySelectorAll('#dots-shelf .card')].filter((c) => c.querySelector('.badge')).map((c) => c.dataset.pic).sort().join()`));
      }
      b.check('pictures found before keep their star, at 10 dots and at 50', starred[0] === 'cat' && starred[1] === 'castle,cat', starred.join(' | '));
    },
  },
  'dots-paint': {
    about: 'A finished dot to dot\'s paint button, a picture named in both languages, opens that picture to colour by number, and leads back to the dots',
    quick: true,
    async run(b) {
      await b.ipad();
      await openShelf(b, { dots: 10 }, 'paint');
      const id = (await cards(b))[2];
      await openPic(b, id);
      const btn = `document.getElementById('dot-paint')`, label = () => b.ev(`[${btn}.getAttribute('aria-label'), ${btn}.title, !!${btn}.querySelector('svg'), ${btn}.textContent.trim()]`);
      b.check('no paint button while the dots are being joined', await b.ev(`${btn}.getClientRects().length === 0`));
      await join(b);
      await b.until(DONE, 5000);
      const en = await label();
      await b.ev(`document.getElementById('lang').click()`);
      const pt = await label();
      b.check('when the picture shows, a paint button: a picture, no words, named in English and in Portuguese',
        en.join() === 'Paint this picture,Paint this picture,true,' && pt.join() === 'Pintar este desenho,Pintar este desenho,true,', `${en.join(' / ')} | ${pt.join(' / ')}`);
      const p = await b.at('#dot-paint');
      b.check('it is big enough for a finger', p && p.w >= 56 && p.h >= 56, p ? `${p.w} x ${p.h}` : 'not shown');
      await b.tap(p.x, p.y);
      const painting = await b.showing('board', 20000) >= 0 && (await b.ev('location.hash')) === `#${id}`;
      const back = await b.ev(`[document.getElementById('back').getAttribute('aria-label'), document.querySelector('#back .lbl').textContent]`);
      b.check('it opens that picture to paint, with the way back to the dots', painting && back.join() === 'Todos os liga os pontos,Pontos', `${await b.ev('location.hash')}, back: ${back.join(' / ')}`);
      await b.ev(`document.getElementById('cv').focus()`);
      for (let i = 0; i < 3; i++) await b.key('Enter');
      const m = await b.meter();
      const bk = await b.at('#back');
      await b.tap(bk.x, bk.y);
      const shelfBack = await b.showing('dots', 10000) >= 0 && await b.until(`!!document.querySelector('#dots-shelf .card[data-pic="${id}"] .badge')`, 10000) >= 0;
      b.check('back goes to the dots, where the picture is found', shelfBack, await b.ev('location.hash'));
      b.check('one sticker for the dot to dot, none for opening its painting', await earned(b) === 1, `${await earned(b)}`);
      // the same picture opened from the paintings: its way back is to the pictures, and it kept her paint
      await b.ev(`location.hash = 'paint'`);
      await b.showing('shelf', 20000);
      await b.ev(`location.hash = '${id}'`);
      await b.showing('board', 20000);
      const back2 = await b.ev(`document.querySelector('#back .lbl').textContent`);
      await b.ev(`document.getElementById('back').click()`);
      b.check('opened from the paintings, the painting keeps her paint and goes back to the pictures', m > 0 && (await b.meter()) === m && back2 === 'Desenhos' && await b.until(`location.hash === '#paint'`, 5000) >= 0,
        `${m}%, back: ${back2}, ${await b.ev('location.hash')}`);
    },
  },
  'dots-abc': {
    about: 'Dot to Dot\'s ABC dots: a picture button for letters, A to J, A to T or A to Z, kept after a reload; letters in order, each said, and a wrong one nudged',
    quick: true,
    async run(b) {
      await b.ipad();
      await openShelf(b, { dots: 50 }, 'abc');
      const modes = await b.ev(`[...document.querySelectorAll('#dot-modes .size')].map((e) => [e.dataset.n, e.getAttribute('aria-label'), e.textContent.trim(), !!e.querySelector('svg')].join('/'))`);
      b.check('two picture buttons, numbers and letters, numbers chosen', modes.join() === '0/Numbers: 1, 2, 3/123/true,1/Letters: A, B, C/ABC/true' && (await b.ev(CHECKED('dot-modes'))) === '0', modes.join(' | '));
      let c = await b.at('#dot-modes .size[data-n="1"]');
      await b.tap(c.x, c.y);
      await b.until(SHELF, 30000);
      const sizes = await b.ev(`[...document.querySelectorAll('#dot-sizes .size')].map((e) => e.dataset.n + ' ' + e.textContent.trim()).join(', ')`);
      b.check('letters: A to J, A to T or A to Z, the first chosen, and the words say A, B, C', sizes === '10 A–J, 20 A–T, 26 A–Z' && (await b.ev(CHECKED('dot-sizes'))) === '10' &&
        (await b.ev(`document.getElementById('dots-help').textContent`)).includes('A, B, C'), sizes);
      c = await b.at('#dot-sizes .size[data-n="26"]');
      await b.tap(c.x, c.y);
      await b.until(SHELF, 60000);
      await b.open('?again#dots');
      await b.until(SHELF, 60000);
      const kept = [await b.ev(CHECKED('dot-modes')), await b.ev(CHECKED('dot-sizes'))];
      const list = await cards(b);
      b.check('after a reload: still letters, A to Z, round harder pictures too', kept.join() === '1,26' && list.some((id) => LEVEL[id] === 3), `${kept.join(' ')}; ${list.length} pictures`);
      // A to Z, in order, each letter said as it is joined
      await openPic(b, list[0]);
      const L = await b.ev(LAYOUT);
      b.check('26 dots, labelled A to Z', L.n === 26 && L.text === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').join(' '), L.text);
      await b.ev(`window.__said = []; speechSynthesis.speak = (u) => window.__said.push(u.text); speechSynthesis.cancel = () => {}`);
      await b.ev(`document.querySelector('#dotplay-screen .sound').click()`);
      await join(b, 3);
      const saidEn = await b.ev('window.__said.join()');
      // a wrong letter: a later dot, away from the next one and from those joined
      const far = await b.ev(`(() => { const L = ${LAYOUT}; const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
        return L.dots.findIndex((p, i) => i > L.k + 2 && d(p, L.dots[L.k]) > 60 && L.dots.every((q, j) => j >= L.k || d(p, q) > 40)); })()`);
      const wrong = await dotAt(b, far);
      await b.tap(wrong.x, wrong.y);
      const nudged = await b.ev(`document.getElementById('dot-next').classList.contains('nudge')`), k = (await b.ev(LAYOUT)).k;
      b.check('a tap on a later letter joins nothing and nudges the ring, as a wrong number does', far > 0 && nudged && k === 3, `letter ${String.fromCharCode(65 + far)}: nudged ${nudged}, ${k} joined`);
      await b.ev(`document.getElementById('lang').click()`);
      await join(b, 3);
      const saidPt = await b.ev('window.__said.join()');
      b.check('each letter\'s name is said as it is joined, in English and in Portuguese', saidEn === 'ay,bee,see' && saidPt === 'ay,bee,see,dê,é,efe', saidPt);
      const rest = await join(b);
      b.check('the rest join, up to Z, and the picture shows', rest === 20 && await b.until(DONE, 5000) >= 0, `${rest} taps`);
      // numbers again: their size was kept apart
      await b.ev(`location.hash = 'dots'`);
      await b.until(SHELF, 60000);
      c = await b.at('#dot-modes .size[data-n="0"]');
      await b.tap(c.x, c.y);
      await b.until(SHELF, 60000);
      b.check('back to numbers, at the 50 dots chosen before', (await b.ev(CHECKED('dot-sizes'))) === '50' && (await b.ev(`[...document.querySelectorAll('#dot-sizes .size')].map((e) => e.dataset.n).join()`)) === '10,20,30,50');
    },
  },
};
