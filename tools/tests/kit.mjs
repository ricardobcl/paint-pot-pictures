// What the built-in games and the games share: rounds left half-done, stickers taken off by mistake, a palm on the
// coloring sheet, kept drawings, the language choice, a restore closed early, what is said and when, and canvases.
const V = 'paintpots:v2:';
const PLACED = `document.querySelectorAll('.piece.placed').length`;
const FOUND = `document.querySelectorAll('.mcard.matched').length`;
const K = `(JSON.parse(document.getElementById('dot-board').dataset.layout || '{}').k ?? -1)`;
const RING = `(() => { const e = document.getElementById('dot-next'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`;
const BOOK = `(() => { try { return JSON.parse(localStorage.getItem('${V}sticker-book') || '[]').length; } catch (e) { return -1; } })()`;
const saved = (what) => `localStorage.getItem('${V}round:${what}')`;
const go = async (b, hash, screen) => { await b.ev(`location.hash = '${hash}'`); return await b.showing(screen, 20000) >= 0; };
const wait = (b, ms) => b.ev(`new Promise((r) => setTimeout(r, ${ms}))`);
// Drag loose pieces home, n of them, the top one first.
async function place(b, n) {
  for (let i = 0; i < n; i++) {
    await b.settle(`[...document.querySelectorAll('.piece')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top]; })`);  // they fly to the tray first
    const h = await b.ev(`(() => { const bd = document.getElementById('jig-board').getBoundingClientRect(), P = [...document.querySelectorAll('.piece')];
      const cols = Math.max(...P.map((e) => +e.dataset.c)) + 1, rows = Math.max(...P.map((e) => +e.dataset.r)) + 1;
      const e = P.filter((e) => !e.classList.contains('placed')).sort((a, b) => b.style.zIndex - a.style.zIndex)[0], r = e.getBoundingClientRect();
      return { from: [r.left + r.width / 2, r.top + r.height / 2], to: [bd.left + (+e.dataset.c + 0.5) * bd.width / cols, bd.top + (+e.dataset.r + 0.5) * bd.height / rows] }; })()`);
    await b.swipe([h.from, h.to], 6);
    await b.settle(PLACED);
  }
}
const HOME = `[...document.querySelectorAll('.piece.placed')].map((e) => e.dataset.r + e.dataset.c).join()`;
const DECK = `[...document.querySelectorAll('.mcard')].map((c) => c.dataset.pic).join()`;
// Turn over the two cards of n pictures she hasn't found.
async function pair(b, n) {
  for (let i = 0; i < n; i++) {
    const was = await b.ev(FOUND), two = await b.ev(`(() => { const C = [...document.querySelectorAll('.mcard')], a = C.findIndex((c) => !c.classList.contains('up')); return [a, C.findIndex((c, i) => i > a && c.dataset.pic === C[a].dataset.pic)]; })()`);
    for (const i of two) { const c = await b.at('.mcard', i); await b.tap(c.x, c.y); }
    await b.until(`${FOUND} === ${was + 2}`, 3000);
  }
}
async function join(b, n) { for (let i = 0; i < n; i++) { const r = await b.ev(RING); if (!r) return; await b.tap(r.x, r.y); await b.frames(2); } }

const S = '#game-coloring-book';
const COLORING = `document.querySelector('${S} .play-stage')?.dataset.state === 'color'`;
const PAGE = (id) => `${V}game:coloring-book:page:${id}`;
// The drawings in their database: { key: characters }.
const IN_DB = `new Promise((res) => { const r = indexedDB.open('paintpots-drawings'); r.onupgradeneeded = () => r.transaction.abort(); r.onerror = (e) => { e.preventDefault(); res({}); };
  r.onsuccess = () => { const out = {}, tx = r.result.transaction('drawings'); tx.objectStore('drawings').openCursor().onsuccess = (e) => { const c = e.target.result; if (c) { out[c.key] = c.value.img.length; c.continue(); } };
    tx.oncomplete = () => { r.result.close(); res(out); }; }; })`;
const LEFT = `Object.keys(localStorage).filter((k) => (localStorage.getItem(k) || '').startsWith('{"img":"data:image/')).length`;
// Drawings of about 100,000 characters each, red all over with some noise, put in the storage as the app did before it had a database.
const OLD_DRAWINGS = (ids) => `(() => { const cv = document.createElement('canvas'); cv.width = cv.height = 640; const c = cv.getContext('2d'); let n = 0;
  for (const id of ${JSON.stringify(ids)}) { const d = c.createImageData(640, 640); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = 220; d.data[i + 1] = Math.random() * 110; d.data[i + 2] = Math.random() * 110; d.data[i + 3] = 255; } c.putImageData(d, 0, 0);
    localStorage.setItem('${V}game:coloring-book:page:' + id, JSON.stringify({ img: cv.toDataURL('image/jpeg', 0.6), at: 1 })); n += localStorage.getItem('${V}game:coloring-book:page:' + id).length; } return n; })()`;
const MIDDLE = `(() => { const c = document.querySelector('${S} .cpad-cv'); return [...c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data].slice(0, 3); })()`;
const red = (p) => !!p && p[0] > 150 && p[1] < 140 && p[2] < 140;
// The grown-ups' corner, opened as a grown-up does.
async function openCorner(b) {
  await b.ev(`(() => { document.getElementById('corner').click(); const [x, y] = document.querySelector('.gate-q').textContent.match(/\\d+/g).map(Number);
    for (const k of [...String(x + y), 'ok']) document.querySelector('.gate-keys [data-k="' + k + '"]').click(); })()`);
  await b.until(`!!document.querySelector('.gate .corner-sec')`, 3000);
}
const PICK = (text) => `(() => { const dt = new DataTransfer(); dt.items.add(new File([${text}], 'b.json')); const i = document.querySelector('.gate .corner-file'); i.files = dt.files; i.dispatchEvent(new Event('change')); return true; })()`;
const backup = (storage) => ({ app: 'paint-pot-pictures', backup: 1, saved: '2026-12-01T10:00:00.000Z', storage, voices: null });

export default {
  'kit-rounds': {
    about: 'A jigsaw, a memory game and a dot to dot left half-done come back as they were, on return and after a reload; won, the next one is fresh, and there was one sticker',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('#puzzle/heart');
      await b.showing('jigsaw', 20000);
      await place(b, 4);
      const home = await b.ev(HOME), cut = await b.ev(saved('puzzle:heart:6'));
      await go(b, 'puzzles', 'puzzles');
      await go(b, 'puzzle/heart', 'jigsaw');
      const back = await b.ev(HOME);
      await b.reload();
      await b.showing('jigsaw', 20000);
      const again = await b.ev(HOME);
      b.check('a puzzle keeps its placed pieces when she leaves, and when the page starts again', home.split(',').length === 4 && back === home && again === home, `${home} | ${back} | ${again}`);
      await place(b, 1);
      b.check('and the same cut', JSON.parse(cut).seed === JSON.parse(await b.ev(saved('puzzle:heart:6'))).seed);
      await place(b, 1);
      const won = await b.until(`!document.getElementById('jig-done').hidden`, 5000) >= 0, one = await b.ev(BOOK);
      await b.reload();
      await b.showing('jigsaw', 20000);
      b.check('put together, it earns one sticker, and the next time it starts afresh', won && one === 1 && await b.ev(PLACED) === 0 && await b.ev(BOOK) === 1 && await b.ev(saved('puzzle:heart:6')) === null, `${one} stickers, ${await b.ev(PLACED)} placed`);

      await go(b, 'memory', 'memory');
      await pair(b, 2);
      const deck = await b.ev(DECK);
      await go(b, '', 'hub');
      await go(b, 'memory', 'memory');
      const m1 = await b.ev(FOUND), d1 = await b.ev(DECK);
      await b.reload();
      await b.showing('memory', 20000);
      const m2 = await b.ev(FOUND), d2 = await b.ev(DECK);
      b.check('a memory game keeps its cards and the pairs she found', m1 === 4 && m2 === 4 && d1 === deck && d2 === deck, `${m1}, ${m2} matched`);
      await pair(b, 4);
      const all = await b.until(`!document.getElementById('mem-done').hidden`, 5000) >= 0, two = await b.ev(BOOK);
      await go(b, '', 'hub');
      await go(b, 'memory', 'memory');
      b.check('all found, it earns one sticker, and the next game is a new one', all && two === 2 && await b.ev(FOUND) === 0 && await b.ev(BOOK) === 2 && await b.ev(saved('memory:6')) === null, `${two} stickers`);

      await go(b, 'dots/cat', 'dotplay');
      await join(b, 6);
      await go(b, 'dots', 'dots');
      await go(b, 'dots/cat', 'dotplay');
      const k1 = await b.ev(K);
      await b.reload();
      await b.showing('dotplay', 20000);
      const k2 = await b.ev(K);
      b.check('a dot to dot keeps the dots she joined', k1 === 6 && k2 === 6, `${k1}, ${k2} joined`);
      await join(b, 4);
      const drawn = await b.until(`!document.getElementById('dot-done').hidden`, 6000) >= 0, three = await b.ev(BOOK);
      await go(b, 'dots', 'dots');
      await go(b, 'dots/cat', 'dotplay');
      b.check('all joined, it earns one sticker, and starts from the first dot next time', drawn && three === 3 && await b.ev(K) === 0 && await b.ev(BOOK) === 3 && await b.ev(saved('dots:cat:10')) === null, `${three} stickers, ${await b.ev(K)} joined`);
    },
  },
  'kit-rounds-junk': {
    about: 'Junk where a half-done puzzle, memory game or dot to dot is kept gives a fresh one, which plays',
    quick: true,
    async run(b) {
      await b.open('');
      const twice = ['heart', 'fish', 'cat'], bad = [];
      const JUNK = [
        ['{oops', '{oops', '{oops'], ['null', '7', '"x"'], ['{"seed":1,"placed":[0,1,2,3,4,5]}', '{"cards":["heart"],"found":["heart"]}', '{"k":10}'],
        ['{"seed":1,"placed":[0,99]}', JSON.stringify({ cards: [...twice, ...twice], found: twice }), '{"k":-3}'],
        ['{"seed":"a","placed":[0]}', JSON.stringify({ cards: ['nope', 'nope', 'cat', 'cat', 'fish', 'fish'], found: ['cat'] }), '{"k":2.5}'],
        ['{"seed":1,"placed":"0"}', JSON.stringify({ cards: ['cat', 'cat', 'cat', 'cat', 'fish', 'fish'], found: ['cat'] }), '{"k":"4"}'],
      ];
      for (const [i, [jig, mem, dots]] of JUNK.entries()) {
        await b.ev(`localStorage.setItem('${V}settings', '{"pairs":3}'); localStorage.setItem('${V}round:puzzle:heart:6', ${JSON.stringify(jig)}); localStorage.setItem('${V}round:memory:3', ${JSON.stringify(mem)}); localStorage.setItem('${V}round:dots:cat:10', ${JSON.stringify(dots)}); true`);
        await b.open(`?junk=${i}#puzzle/heart`);
        await b.showing('jigsaw', 20000);
        if (await b.ev(PLACED) !== 0 || await b.ev(`document.querySelectorAll('.piece').length`) !== 6) bad.push(`${i}: puzzle`);
        await go(b, 'memory', 'memory');
        if (await b.ev(FOUND) !== 0 || await b.ev(`document.querySelectorAll('.mcard').length`) !== 6) bad.push(`${i}: memory`);
        await go(b, 'dots/cat', 'dotplay');
        if (await b.ev(K) !== 0) bad.push(`${i}: dots`);
      }
      b.check(`${JUNK.length} kinds of junk each give a fresh round`, !bad.length, bad.join(', '));
    },
  },
  'kit-sticker-undo': {
    about: 'Stickers: a quick double tap on Clear takes nothing off, and what Clear or the bin takes off can be put back',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('#stickers');
      await b.showing('stickers', 10000);
      for (let i = 0; i < 5; i++) { const t = await b.at('.tray-sticker', i); await b.tap(t.x, t.y); }
      const LIST = `localStorage.getItem('${V}stickers:meadow')`, N = `document.querySelectorAll('.placed').length`, UNDO = `document.getElementById('sticker-undo')?.hidden === false`;
      const was = await b.ev(LIST), c = await b.at('#sticker-clear');
      await b.tap(c.x, c.y);
      await b.tap(c.x, c.y);
      await b.frames(2);
      b.check('two quick taps on Clear leave the stickers on', await b.ev(N) === 5 && await b.ev(LIST) === was, `${await b.ev(N)} of 5`);
      await wait(b, 650);
      await b.tap(c.x, c.y);
      await b.frames(2);
      b.check('a second, slower tap takes them all off, and an undo button shows', await b.ev(N) === 0 && await b.ev(LIST) === '[]' && await b.ev(UNDO));
      await wait(b, 650);
      let u = await b.at('#sticker-undo');
      if (u) await b.tap(u.x, u.y);
      await b.frames(2);
      b.check('it puts them all back as they were, and goes', await b.ev(LIST) === was && await b.ev(N) === 5 && !(await b.ev(UNDO)), `${await b.ev(N)} of 5`);
      const tools = await b.ev(`(() => { document.querySelector('#sticker-tools').hidden = false; const r = (a) => document.querySelector('#sticker-tools [data-act="' + a + '"]').getBoundingClientRect(); const gap = r('remove').left - r('flip').right; document.querySelector('#sticker-tools').hidden = true; return gap; })()`);
      b.check('the bin stands apart from the flip button', tools >= 20, `${tools} px`);
      const s = await b.ev(`(() => { const e = [...document.querySelectorAll('.placed')].at(-1).getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 }; })()`);
      await b.tap(s.x, s.y);
      await b.until(`!document.getElementById('sticker-tools').hidden`, 2000);
      const now = await b.ev(LIST);
      await b.ev(`document.querySelector('#sticker-tools [data-act="remove"]').click()`);
      const four = await b.ev(N);
      u = await b.at('#sticker-undo');
      if (u) await b.tap(u.x, u.y);
      await b.frames(2);
      b.check('a sticker taken off with its own bin comes back too', four === 4 && await b.ev(LIST) === now, `${four}, then ${await b.ev(N)}`);
      await b.tap(s.x, s.y);
      await b.until(`!document.getElementById('sticker-tools').hidden`, 2000);
      await b.ev(`document.querySelector('#sticker-tools [data-act="remove"]').click(); document.querySelectorAll('.scene-btn')[1].click()`);
      b.check('on another scene there is nothing to put back', !(await b.ev(UNDO)));
    },
  },
  'kit-palm': {
    about: 'Coloring with the palm on the sheet: the palm down first draws nothing, and the finger draws; a palm that lands after the finger is ignored',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${V}game:coloring-book:level', '5')`);  // where a tap doesn't fill
      await b.open('?five#coloring-book/heart');
      await b.until(`${COLORING} && document.querySelector('${S} .play-stage').dataset.level === '5'`, 20000);
      await b.settle(`document.querySelector('${S} .cpad').getBoundingClientRect().top`);
      const r = await b.ev(`(() => { const r = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; })()`);
      const at = (x, y) => [r.x + (x / 100) * r.w, r.y + (y / 100) * r.w];
      const ink = (x, y) => b.ev(`(() => { const c = document.querySelector('${S} .cpad-cv'), k = c.width / 100, d = c.getContext('2d').getImageData(Math.round(${x - 6} * k), Math.round(${y - 6} * k), Math.round(12 * k), Math.round(12 * k)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.min(d[i], d[i + 1], d[i + 2]) < 200) n++; return n; })()`);
      const strokes = () => b.ev(`+document.querySelector('${S} .play-stage').dataset.strokes || 0`);
      const palm = [...at(50, 62), 1];
      await b.fingers('touchStart', [palm]);
      await b.fingers('touchMove', [[palm[0] + 2, palm[1] + 1, 1]]);
      await b.frames(2);
      await b.fingers('touchStart', [palm, [...at(42, 40), 2]]);
      for (let s = 1; s <= 8; s++) await b.fingers('touchMove', [palm, [...at(42 + 2 * s, 40), 2]]);
      await b.fingers('touchEnd');
      await b.frames(3);
      const drawn = await ink(50, 40), under = await ink(50, 62), n = await strokes();
      b.check('a finger draws while the palm that came first rests on the sheet', drawn > 500, `${drawn} colored pixels`);
      b.check('and the palm leaves no mark', under === 0 && n === 1, `${under} pixels, ${n} strokes`);
      // the finger first, and a wide palm after it: made-up touches, since these have a size
      const [x0, y0] = at(38, 50), [px, py] = at(56, 74);
      await b.ev(`(() => { const el = document.querySelector('${S} .cpad'), ev = (type, id, x, y, first, w) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: first, clientX: x, clientY: y, width: w, height: w, bubbles: true, cancelable: true }));
        ev('pointerdown', 71, ${x0}, ${y0}, true, 22); ev('pointerdown', 72, ${px}, ${py}, false, 80);
        for (let i = 1; i <= 8; i++) { ev('pointermove', 71, ${x0} + i * 14, ${y0}, true, 22); ev('pointermove', 72, ${px} + i * 9, ${py}, false, 80); }
        ev('pointerup', 71, ${x0} + 112, ${y0}, true, 22); ev('pointerup', 72, ${px} + 72, ${py}, false, 80); return true; })()`);
      await b.frames(3);
      const f = await ink(45, 50), p = await ink(60, 74);
      b.check('a palm that lands after the finger is ignored', f > 300 && p === 0 && await strokes() === 2, `finger ${f}, palm ${p}, ${await strokes()} strokes`);
    },
  },
  'kit-drawings': {
    about: 'Kept drawings have a database of their own: the ones in the storage move there with none lost, far more fit than the storage holds, and one she makes or throws away stays so after a reload',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.showing('hub', 10000);
      const ids = (await b.ev(`(async () => { location.hash = 'coloring-book'; return true; })()`), await b.until(`document.querySelectorAll('${S} .cb-page').length > 60`, 10000), await b.ev(`[...document.querySelectorAll('${S} .cb-page')].map((e) => e.dataset.pic)`)).slice(0, 60);
      await go(b, '', 'hub');
      let chars = 0;
      for (let i = 0; i < 60; i += 20) {
        chars += await b.ev(OLD_DRAWINGS(ids.slice(i, i + 20)));
        await b.reload();
        await b.until(`${LEFT} === 0`, 15000);
      }
      const db = await b.ev(IN_DB), left = await b.ev(LEFT);
      b.check('sixty drawings from the storage are all in the database, and out of the storage', ids.every((id) => db[PAGE(id)] > 1000) && left === 0 && chars > 4e6, `${Object.keys(db).length} in the database, ${left} in the storage, ${(chars / 1e6).toFixed(1)} million characters`);
      // the page opened straight at one of them, before the database has answered
      await b.open(`?page#coloring-book/${ids[3]}`);
      await b.until(COLORING, 20000);
      const px = await b.ev(MIDDLE);
      b.check('a page opened at once shows its drawing', red(px), String(px));
      // one she makes now
      const r = await b.ev(`(() => { const r = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; })()`);
      await b.ev(`location.hash = 'coloring-book/${ids[0]}'`);
      await b.until(`${COLORING} && location.hash.endsWith('${ids[0]}')`, 20000);
      const size0 = db[PAGE(ids[0])];
      await b.swipe([[r.x + r.w * 0.3, r.y + r.w * 0.5], [r.x + r.w * 0.7, r.y + r.w * 0.5]], 8);
      await b.ev(`location.hash = 'coloring-book'`);
      const told = await b.ev(`document.querySelector('${S} .play-stage').dataset.saved`);
      await b.until(`${LEFT} === 0`, 5000);
      const size1 = (await b.ev(IN_DB))[PAGE(ids[0])];
      b.check('one she makes now goes the same way', told === '1' && size1 > 1000 && size1 !== size0, `${size0} -> ${size1} characters`);
      // and one thrown away: with "start again", tapped twice
      await b.ev(`location.hash = 'coloring-book/${ids[5]}'`);
      await b.until(`${COLORING} && location.hash.endsWith('${ids[5]}')`, 20000);
      await b.ev(`document.querySelector('${S} .cb-clear').click(); document.querySelector('${S} .cb-clear').click()`);
      await b.reload();
      await b.until(COLORING, 20000);
      const clean = await b.ev(MIDDLE);
      b.check('one she throws away stays away after a reload', !red(clean) && !(PAGE(ids[5]) in await b.ev(IN_DB)), String(clean));
    },
  },
  'kit-drawings-backup': {
    about: 'A backup carries the drawings from their database; a backup from before it, with drawings in the storage, puts them back, and takes away the others',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.showing('hub', 10000);
      await b.ev(OLD_DRAWINGS(['heart', 'fish', 'cat']));
      await b.reload();
      await b.until(`${LEFT} === 0`, 10000);
      await b.showing('hub', 5000);
      await b.ev(`navigator.canShare = () => false; true`);
      await openCorner(b);
      await b.until(`document.querySelector('.gate .corner-save')?.dataset.via === 'download'`, 8000);
      const file = await b.ev(`(async () => { const s = JSON.parse(await (await fetch(document.querySelector('.gate .corner-save a[download]').href)).text()); return { version: s.backup, keys: Object.keys(s.storage).filter((k) => s.storage[k].startsWith('{"img":"data:image/')).sort() }; })()`);
      b.check('the backup has all three drawings, as it did when they were in the storage', file.version === 1 && file.keys.join() === ['cat', 'fish', 'heart'].map(PAGE).join(), JSON.stringify(file));
      const big = await b.ev(`(() => { const cv = document.createElement('canvas'); cv.width = cv.height = 8; const c = cv.getContext('2d'); c.fillStyle = '#DD2020'; c.fillRect(0, 0, 8, 8);
        const img = JSON.stringify({ img: cv.toDataURL('image/jpeg'), at: 5 }); window.__old = JSON.stringify({ ...${JSON.stringify(backup({ [V + 'settings']: '{"pieces":9}' }))}, storage: { '${V}settings': '{"pieces":9}', '${V}heart': '1111', '${V}cat': '0100', '${PAGE('duck')}': img, '${PAGE('house')}': img } }); return __old.length; })()`);
      await b.ev(PICK('window.__old'));
      await b.until(`document.querySelector('.gate .corner-check').dataset.state === 'ask'`, 5000);
      const painted = await b.ev(`document.querySelectorAll('.gate .corner-table tbody tr')[1].cells[1].textContent`);
      b.check('only a picture painted to the end counts as painted', painted === '1', painted);
      await b.ev(`window.__marker = 1; document.querySelector('.gate .corner-yes').click()`);
      await b.until(`window.__marker === undefined && document.readyState === 'complete'`, 15000);
      const db = await b.ev(IN_DB);
      b.check('an old backup\'s drawings go into the database, in place of the ones there', big > 0 && Object.keys(db).sort().join() === ['duck', 'house'].map(PAGE).join() && await b.ev(LEFT) === 0, Object.keys(db).join());
      await b.open('?back#coloring-book/duck');
      await b.until(COLORING, 20000);
      b.check('and show on their pages', red(await b.ev(MIDDLE)), String(await b.ev(MIDDLE)));
    },
  },
  'kit-drawings-no-db': {
    about: 'With no database to use, or one that opens too late, drawings stay in the storage as before and still go into the backup; if it stops opening after drawings went there, the backup says it can\'t be made, and they are back once it opens',
    quick: true,
    async run(b) {
      const SHUT = `(() => { const open = indexedDB.open.bind(indexedDB); if (localStorage.getItem('shut')) indexedDB.open = (n, v) => { if (n === 'paintpots-drawings') throw new Error('no database'); return open(n, v); };
        // one that takes longer to open than the app waits for it (4 s)
        if (localStorage.getItem('slow')) indexedDB.open = (n, v) => { if (n !== 'paintpots-drawings') return open(n, v); const late = {}; setTimeout(() => { const r = open(n, v); for (const w of ['onupgradeneeded', 'onsuccess', 'onerror']) r[w] = (e) => { if (w !== 'onerror') late.result = r.result; late[w]?.(e); if (w === 'onsuccess') window.__opened = true; }; }, 4500); return late; }; })()`;
      const corner = async () => { await go(b, '', 'hub'); await b.ev(`navigator.canShare = () => false; true`); await openCorner(b); };
      const inFile = `(async () => { const a = document.querySelector('.gate .corner-save a[download]'); return a ? Object.keys(JSON.parse(await (await fetch(a.href)).text()).storage).filter((k) => k.includes(':page:')) : null; })()`;
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: SHUT });
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('shut', '1')`);
      await b.open('?shut#coloring-book/heart');
      await b.until(COLORING, 20000);
      const r = await b.ev(`(() => { const r = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; })()`);
      await b.swipe([[r.x + r.w * 0.3, r.y + r.w * 0.5], [r.x + r.w * 0.7, r.y + r.w * 0.5]], 8);
      await b.ev(`location.hash = 'coloring-book'`);
      await wait(b, 300);
      const kept = await b.ev(LEFT);
      await b.open('?shut2#coloring-book/heart');
      await b.until(COLORING, 20000);
      const px = await b.ev(MIDDLE);
      b.check('with no database a drawing stays in the storage, and shows after a reload', kept === 1 && Math.min(...px) < 200, `${kept} kept, ${px}`);
      await corner();
      await b.until(`document.querySelector('.gate .corner-save')?.dataset.via === 'download'`, 8000);
      const file = await b.ev(inFile);
      b.check('and the backup has it', !!file && file.join() === PAGE('heart'), String(file));
      await b.ev(`localStorage.removeItem('shut'); localStorage.setItem('slow', '1')`);
      await b.open('?slow');
      const late = await b.until('window.__opened', 10000) >= 0;
      await wait(b, 300);
      b.check('a database that opens too late: the drawing is still in the storage', late && await b.ev(LEFT) === 1, `opened late: ${late}; ${await b.ev(LEFT)} in the storage`);
      await b.ev(`localStorage.removeItem('slow')`);
      // the next time the app starts, it goes there (a crowded machine can open the database too late again)
      for (let k = 0; k < 3; k++) {
        await b.open(`?open${k}`);
        if (await b.until(`${LEFT} === 0`, 6000) >= 0) break;
      }
      const moved = Object.keys(await b.ev(IN_DB));
      await b.ev(`localStorage.setItem('shut', '1')`);
      await b.open('?shut3');
      await b.showing('hub', 10000);
      await corner();
      const says = await b.until(`!!document.querySelector('.gate .corner-say.bad:not([hidden])')`, 8000) >= 0, none = await b.ev(inFile);
      b.check('drawings in a database that won\'t open: no backup without them', moved.join() === PAGE('heart') && says && none === null, `moved ${moved}; said so: ${says}; in the file: ${none}`);
      await b.ev(`localStorage.removeItem('shut')`);
      await b.open('?open2#coloring-book/heart');
      await b.until(COLORING, 20000);
      b.check('and once it opens again, the drawing is there', Math.min(...await b.ev(MIDDLE)) < 200);
    },
  },
  'kit-restore-closed': {
    about: 'A restore whose voices failed, and the card closed with its X: the page starts again, and what she does next is kept',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.showing('hub', 10000);
      await b.ev(`(() => { const open = indexedDB.open.bind(indexedDB); indexedDB.open = (n, v) => { if (n === 'paintpots-story-stage') throw new Error('no database'); return open(n, v); }; return true; })()`);
      await openCorner(b);
      await b.ev(PICK(JSON.stringify(JSON.stringify({ ...backup({ [V + 'settings']: '{"pieces":9}' }), voices: [] }))));
      await b.until(`!!document.querySelector('.corner-yes')`, 5000);
      await b.ev(`window.__marker = 1; document.querySelector('.corner-yes').click()`);
      const told = await b.until(`!!document.querySelector('.corner-check .corner-say.bad')`, 5000) >= 0;
      await b.ev(`document.querySelector('.gate-close').click()`);
      const again = await b.until(`window.__marker === undefined && document.readyState === 'complete'`, 6000) >= 0;
      await go(b, 'stickers', 'stickers');
      for (let i = 0; i < 3; i++) { const t = await b.at('.tray-sticker', i); await b.tap(t.x, t.y); }
      await b.open('?again#stickers');
      await b.showing('stickers', 10000);
      const n = await b.ev(`document.querySelectorAll('.placed').length`);
      b.check('the page starts again by itself, and the stickers she puts on are kept', told && again && n === 3, `started again: ${again}, ${n} of 3 kept`);
    },
  },
  'kit-language': {
    about: 'The language is chosen in the grown-ups\' corner, at once and for good; with no choice made, the app follows the device',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.showing('hub', 10000);
      b.check('the games screen has no language button', !(await b.ev(`!!document.getElementById('lang')`)));
      const now = () => b.ev(`({ page: document.documentElement.lang, tile: document.querySelector('#go-dressup .game-name').textContent, title: document.querySelector('.gate h3')?.textContent, on: document.querySelector('.corner-lang [aria-checked="true"]')?.textContent, save: document.querySelector('.gate .corner-save')?.textContent.trim() })`);
      await openCorner(b);
      const en = await now();
      const p = await b.at('.corner-lang [data-l="pt"]');
      if (p) await b.tap(p.x, p.y);
      await b.until(`document.querySelector('.gate .corner-save')?.dataset.via`, 5000);
      const pt = await now();
      b.check('it starts in the device\'s language, English here', en.page === 'en' && en.title === 'Grown-ups\' corner' && en.on === 'English', JSON.stringify(en));
      b.check('Português turns the corner and the games to Portuguese at once', pt.page === 'pt-PT' && pt.title === 'Canto dos adultos' && pt.on === 'Português' && pt.tile === 'Vestir' && pt.save === 'Guardar uma cópia', JSON.stringify(pt));
      b.check('the buttons are big enough for a finger', p && p.w >= 56 && p.h >= 48, p ? `${p.w} x ${p.h}` : 'none');
      await b.reload();
      await b.showing('hub', 10000);
      b.check('and it stays so', (await now()).page === 'pt-PT');
      const words = await b.ev(`[...document.querySelectorAll('section')].map((e) => e.textContent).join(' ')`);
      b.check('one name for the grown-ups\' place, and puzzles in good Portuguese', words.includes('Para adultos') && !/crescidos|vira um puzzle/.test(words), (words.match(/.{12}(crescidos|vira um puzzle)/) || [''])[0]);
      await b.ev(`localStorage.clear()`);
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(navigator, 'language', { get: () => 'pt-PT' });` });
      await b.reload();
      await b.showing('hub', 10000);
      b.check('on a Portuguese device with no choice made, it is in Portuguese', (await now()).page === 'pt-PT');
    },
  },
  'kit-silent': {
    about: 'Nothing these tests say is heard: the voice is a silent stand-in, which starts, ends and stops like a real one',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.showing('hub', 10000);
      const r = await b.ev(`(async () => {
        const real = Object.getOwnPropertyDescriptor(SpeechSynthesis.prototype, 'speaking').get, log = [], heard = [];
        const u = (text) => { const x = new SpeechSynthesisUtterance(text); x.volume = 0; for (const e of ['start', 'end', 'error']) x['on' + e] = (v) => { log.push(text + ' ' + e + (v.error ? ' ' + v.error : '')); heard.push(real.call(speechSynthesis)); }; return x; };
        const wait = (n) => new Promise((ok) => { const t0 = performance.now(), f = () => (log.length >= n || performance.now() - t0 > 8000 ? ok() : setTimeout(f, 20)); f(); });
        speechSynthesis.speak(u('one')); speechSynthesis.speak(u('two'));
        const busy = speechSynthesis.speaking && speechSynthesis.pending;
        await wait(4);
        speechSynthesis.speak(u('three')); speechSynthesis.speak(u('four'));
        await wait(5);
        speechSynthesis.cancel();
        await wait(7);
        return { busy, log, heard: heard.some(Boolean), after: speechSynthesis.speaking, native: /native code/.test(speechSynthesis.speak) };
      })()`);
      b.check('the real voice is never asked', !r.heard && !r.native, JSON.stringify(r));
      b.check('one thing at a time, each with a start and an end', r.busy && r.log.slice(0, 4).join() === 'one start,one end,two start,two end', r.log.join());
      b.check('stopping it cuts what is being said and what waits', r.log.slice(4).join() === 'three start,three error interrupted,four error canceled' && !r.after, r.log.join());
    },
  },
  'kit-voice-best': {
    about: 'Of the voices a device lists, the games take the most natural one, and Portugal\'s before Brazil\'s',
    quick: true,
    async run(b) {
      // what a shelf's name is spoken with, on a device that has these voices: [name, language, address]
      const pick = (list) => b.ev(`(() => {
        window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        let v = null;
        speechSynthesis.speak = (u) => { v = u.voice; };
        speechSynthesis.getVoices = () => ${JSON.stringify(list.map(([name, lang, voiceURI = name]) => ({ name, lang, voiceURI })))};
        speechSynthesis.dispatchEvent(new Event('voiceschanged'));
        document.querySelector('#hub-screen .shelf-say').click();
        return v ? v.voiceURI + ' ' + v.lang : 'none';
      })()`);
      const play = async (lang) => {
        await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${lang}' }))`);
        await b.reload();
        await b.showing('hub', 10000);
        await b.ev(`document.querySelector('#hub-screen .sound').click()`);  // it starts quiet here
      };
      const is = async (text, list, want) => { const got = await pick(list); b.check(text, got === want, got); };
      const robots = [['Eddy (English (UK))', 'en-GB'], ['Grandma (English (UK))', 'en-GB'], ['Albert', 'en-US'], ['Bad News', 'en-US']];
      const joana = ['Joana', 'pt-PT', 'com.apple.voice.compact.pt-PT.Joana'], brazil = ['Luciana (Premium)', 'pt-BR'];
      await b.ipad();
      await b.open('');
      await play('en');
      await is('a person\'s voice before the robots and the jokes', [...robots, ['Samantha', 'en-US']], 'Samantha en-US');
      await is('British first when two are as good', [...robots, ['Samantha', 'en-US'], ['Daniel', 'en-GB']], 'Daniel en-GB');
      await is('a robot under another name is still a robot', [['Vovó', 'en-GB', 'com.apple.eloquence.en-GB.Grandma'], ['Samantha', 'en-US']], 'Samantha en-US');
      await is('a downloaded premium voice before all, whatever its accent', [['Daniel', 'en-GB'], ['Zoe (Enhanced)', 'en-US'], ['Ava (Premium)', 'en-US']], 'Ava (Premium) en-US');
      await is('a robot when there is nothing else', robots, 'Eddy (English (UK)) en-GB');
      await is('any English at last', [['Karen', 'en_AU'], joana], 'Karen en_AU');
      await play('pt');
      await is('Portuguese from Portugal, however good Brazil\'s is', [brazil, joana], 'com.apple.voice.compact.pt-PT.Joana pt-PT');
      await is('of two voices with one name, the enhanced one', [joana, ['Joana', 'pt-PT', 'com.apple.voice.enhanced.pt-PT.Joana'], brazil], 'com.apple.voice.enhanced.pt-PT.Joana pt-PT');
      await is('Brazil\'s when it is all there is', [brazil, ...robots], 'Luciana (Premium) pt-BR');
      await is('none when there is no Portuguese', robots, 'none');
    },
  },
  'kit-voice': {
    about: 'The voice wakes in the first tap with the sound on, and the paint pot\'s idea isn\'t said over a game she has opened',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.showing('hub', 10000);
      await b.ev(`window.__said = []; speechSynthesis.speak = (u) => { __said.push([location.hash, u.text, !!(window.event && window.event.type === 'click')]); }; speechSynthesis.cancel = () => {}; window.AudioContext = window.webkitAudioContext = undefined; localStorage.setItem('${V}next-idea', 'tea-count'); true`);
      const s = await b.at('#hub-screen .sound'), m = await b.at('#mascot');
      await b.tap(s.x, s.y);
      const before = await b.ev(`__said.length`);
      await b.tap(m.x, m.y);
      const woke = await b.ev(`__said.slice()`);
      b.check('the first tap with the sound on wakes the voice, saying nothing', before === 0 && woke.length === 1 && woke[0][1] === '' && woke[0][2], JSON.stringify(woke));
      await b.until(`!document.getElementById('idea').hidden`, 2000);
      await b.ev(`document.getElementById('idea').click()`);
      await b.showing('game-tea-count', 10000);
      await wait(b, 1500);
      const said = await b.ev(`__said`);
      b.check('the game opened from the thought bubble at once is not talked over', !said.some(([, t]) => /Try this|new:/.test(t)) && said.some(([h, t]) => h === '#tea-count' && t), JSON.stringify(said));
      await go(b, '', 'hub');
      await b.ev(`__said.length = 0; document.getElementById('mascot').click(); true`);
      b.check('left alone, the paint pot says its idea', await b.until(`__said.some(([, t]) => /^(Try this one|This one)/.test(t))`, 3000) >= 0, JSON.stringify(await b.ev(`__said`)));
    },
  },
  'kit-canvases': {
    about: 'Canvases dropped while the page was away are drawn again; a shelf built again hands its old ones back; dot to dot\'s previews are square',
    quick: true,
    async run(b) {
      // every canvas the page makes, attached or not
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const make = Document.prototype.createElement; window.__cvs = new Set(); Document.prototype.createElement = function (n, o) { const e = make.call(this, n, o); if (String(n).toLowerCase() === 'canvas') __cvs.add(e); return e; }; })()` });
      await b.ipad();
      await b.open('#puzzles');
      const shelf = (id) => `document.querySelectorAll('#${id} .card').length > 5 && !document.querySelector('#${id} .card.is-loading')`;
      await b.until(shelf('puzzle-shelf'), 40000);
      const room = await b.ev(`(() => { const e = document.querySelector('#piece-sizes .size'), s = e.closest('.screen'); return e.getBoundingClientRect().left - s.getBoundingClientRect().left - parseFloat(getComputedStyle(s).borderLeftWidth); })()`);
      b.check('the first piece-size button has room for its ring, 4 px', room >= 4, `${room} px`);
      await go(b, 'dots', 'dots');
      await b.until(shelf('dots-shelf'), 40000);
      const square = await b.ev(`[...document.querySelectorAll('#dots-shelf .thumb canvas')].slice(0, 12).map((c) => { const r = c.getBoundingClientRect(); return +(r.width / r.height).toFixed(3); })`);
      b.check('dot to dot\'s previews are as wide as they are high', square.length > 5 && square.every((x) => Math.abs(x - 1) < 0.02), square.join(' '));
      await b.ev(`window.__old = [...document.querySelectorAll('#dots-shelf canvas')]; true`);
      await b.ev(`document.querySelector('#dot-sizes .size[data-n="20"]').click()`);
      await b.until(shelf('dots-shelf'), 40000);
      const off = await b.ev(`[__old.length, __old.filter((c) => !c.isConnected && c.width).length]`);
      b.check('the shelf built again hands back the canvases it had', off[0] > 5 && off[1] === 0, `${off[1]} of ${off[0]} not emptied`);
      await go(b, 'stickers', 'stickers');
      await go(b, 'dressup', 'dressup');
      await go(b, 'puzzle/cat', 'jigsaw');
      // blank is see-through at every point; these are the canvases she looks at, by what they show
      const DRAWN = (sel) => `[...document.querySelectorAll('${sel}')].filter((c) => { if (!c.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 37) if (d[i]) return true; return false; }).length`;
      const sets = ['#puzzle-shelf canvas', '.scene-btn canvas', '.tray-sticker canvas', '.dress-opt canvas', '#jig-board, .piece'];
      const count = async () => { const out = []; for (const s of sets) out.push(await b.ev(DRAWN(s))); return out.join(); };
      const wipe = () => b.ev(`for (const c of [...__cvs, ...document.querySelectorAll('canvas')]) if (c.width) { const x = c.getContext('2d'); if (x) { x.save(); x.resetTransform(); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.restore(); } } true`);
      const hide = () => b.ev(`dispatchEvent(new PageTransitionEvent('pagehide'))`), drop = async () => { await hide(); await wipe(); };
      const back = async () => { await b.ev(`dispatchEvent(new PageTransitionEvent('pageshow'))`); await b.frames(3); };
      const was = await count();
      await drop();
      const none = await count();
      await back();
      const now = await count();
      b.check('back again: the puzzle, the puzzle shelf, the stickers and the outfits are all drawn', was === now && none === '0,0,0,0,0', `${was} -> ${none} -> ${now}`);
      await go(b, 'dressup', 'dressup');
      await wait(b, 500);   // laid out, which draws her once more
      await drop();
      await back();
      b.check('and the princess', await b.ev(DRAWN('#dress-cv')) === 1);
      await go(b, 'memory', 'memory');
      await drop();
      await back();
      const faces = await b.until(`${DRAWN('.mcard canvas')} === document.querySelectorAll('.mcard').length`, 8000) >= 0;
      b.check('and the memory cards', faces, `${await b.ev(DRAWN('.mcard canvas'))} drawn`);
      await hide();
      await back();
      await wipe();   // gone only once the page is back
      b.check('and dropped a moment after she is back, they are drawn all the same', await b.until(`${DRAWN('.mcard canvas')} === document.querySelectorAll('.mcard').length`, 8000) >= 0);
      await go(b, 'dots/cat', 'dotplay');
      await drop();
      await back();
      b.check('and the dots', await b.ev(DRAWN('#dot-board')) === 1);
      await go(b, 'dots', 'dots');
      b.check('and their shelf', await b.until(`${shelf('dots-shelf')} && ${DRAWN('#dots-shelf canvas')} === document.querySelectorAll('#dots-shelf .card').length`, 40000) >= 0);
      await go(b, 'coloring-book/heart', 'game-coloring-book');
      await b.until(COLORING, 20000);
      await drop();
      await back();
      await b.until(`!document.querySelector('${S} .cpad') || ${MIDDLE}[0] === 255`, 5000);
      const r = await b.ev(`(() => { const r = document.querySelector('${S} .cpad').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; })()`);
      await wait(b, 300);
      await b.swipe([[r.x + r.w * 0.4, r.y + r.w * 0.5], [r.x + r.w * 0.6, r.y + r.w * 0.5]], 8);
      await b.frames(3);
      const px = await b.ev(MIDDLE);
      b.check('and the crayon still colors', Math.min(...px) < 200, String(px));
    },
  },
  'kit-dark': {
    about: 'In the dark theme, what stands on white paper is dark enough to see: the next dot\'s ring and the "?" of a hidden picture; and dark hair shows in Dress Up',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
      await b.open('#dots');
      await b.until(`!!document.querySelector('#dots-shelf .mystery')`, 20000);
      const lum = (rgb) => { const [r, g, u] = rgb.match(/\d+/g).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * u; };
      const contrast = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const mark = await b.ev(`getComputedStyle(document.querySelector('#dots-shelf .mystery')).color`), ring = await b.ev(`getComputedStyle(document.getElementById('dot-next')).borderTopColor`);
      const c1 = contrast(mark, 'rgb(255, 255, 255)'), c2 = contrast(ring, 'rgb(255, 255, 255)');
      b.check('the "?" and the ring stand out from the paper, 3 to 1 or more', c1 >= 3 && c2 >= 3, `${c1.toFixed(2)}, ${c2.toFixed(2)}`);
      await go(b, 'dressup', 'dressup');
      const back = await b.ev(`(() => { for (let e = document.getElementById('dress-cv'); e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\\)$|transparent/.test(c)) return c; } })()`);
      const tab = await b.ev(`getComputedStyle(document.querySelector('.dress-tab[aria-selected="false"]')).backgroundColor`);
      const c3 = contrast('rgb(42, 36, 48)', back), c4 = contrast('rgb(42, 36, 48)', tab);
      b.check('black hair stands out from what is behind it, on her and on the tabs', c3 >= 4.5 && c4 >= 4.5, `${back} ${c3.toFixed(2)}, ${tab} ${c4.toFixed(2)}`);
      const arts = await b.ev(`[...document.querySelectorAll('.dress-tab')].map((t) => t.innerHTML)`);
      b.check('the five tabs each have a picture of their own', arts.length === 5 && new Set(arts).size === 5 && arts.every((a) => a.includes('<svg') && a.length > 100));
    },
  },
};
