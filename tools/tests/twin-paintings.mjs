// Twin Paintings: spot the difference between two copies of a painting, or what changed in one from memory.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const PICS = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
const EASY = PICS.filter((p) => p.level === 1).map((p) => p.id);
const KEY = (k) => `paintpots:v2:game:twin-paintings:${k}`;
const STAGE = `document.querySelector('#game-twin-paintings .play-stage')`;
const state = () => `${STAGE}?.dataset.state`;
const found = (b) => b.ev(`+${STAGE}.dataset.found`);
const total = (b) => b.ev(`+${STAGE}.dataset.total`);
const playing = (b, ms = 20000) => b.until(`${STAGE}?.dataset.state === 'play' && !document.getElementById('game-twin-paintings').hidden`, ms);
const phase = () => `${STAGE}?.dataset.phase`;
const checked = (group) => `document.querySelector('#game-twin-paintings .${group} .size[aria-checked="true"]')?.dataset.n`;
// The middle of change i's ring on copy k (rings are there, hidden, from the start).
const ring = (b, k, i) => b.ev(`(() => { const sh = document.querySelectorAll('#game-twin-paintings .tp-sheet')[${k}], g = sh && sh.querySelector('[data-i="${i}"]');
  if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
const unfound = (b) => b.ev(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')[0].querySelectorAll('.tp-ring:not(.on)')].map((g) => +g.dataset.i)`);
// A spot on copy k far from every change: the corner of a 9 x 9 grid furthest from the rings.
const blank = (b, k) => b.ev(`(() => {
  const sh = document.querySelectorAll('#game-twin-paintings .tp-sheet')[${k}], c = sh.querySelector('canvas').getBoundingClientRect();
  const rings = [...sh.querySelectorAll('.tp-ring')].map((g) => g.getBoundingClientRect());
  let best = null, bd = -1;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    const x = c.left + (i + 0.5) * c.width / 9, y = c.top + (j + 0.5) * c.height / 9;
    const d = Math.min(...rings.map((r) => Math.max(r.left - x, x - r.right, r.top - y, y - r.bottom)));
    if (d > bd) { bd = d; best = { x, y, d }; }
  }
  return best; })()`);
// Find every change left, taking turns between the copies.
async function findAll(b) {
  let n = 0;
  for (const i of await unfound(b)) { const p = await ring(b, n++ % 2, i); await b.tap(p.x, p.y); }
  return n;
}
const fits = `(() => { const s = ${STAGE}.getBoundingClientRect(); return [...document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)')].every((e) => {
  const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }) && document.documentElement.scrollWidth <= innerWidth; })()`;

// Faces, found here from the pictures' own details rather than with the game's code: eyes are dark round details with a
// white shine (or upright ovals), or short dark arcs (closed eyes), in level pairs; in sheet units.
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dark = (h) => { const [r, g, b] = hexRgb(h); return 0.299 * r + 0.587 * g + 0.114 * b < 70; };
function facesIn(p) {
  const eyes = [];
  p.deco.forEach((s) => {
    if (!dark(s.c)) return;
    if ((s.e || s.o) && !s.l) {
      const [x, y] = s.e || s.o, r = s.e ? Math.max(s.e[2], s.e[3]) : s.o[2];
      const shine = p.deco.some((q) => q.o && hexRgb(q.c).every((v) => v > 200) && Math.hypot(q.o[0] - x, q.o[1] - y) < r && q.o[2] < r);
      if (r < 6 && (shine || (s.e && s.e[3] > s.e[2] * 1.2))) eyes.push({ x, y, r, arc: false });
    } else if (s.l && s.l.length >= 6) {
      const xs = s.l.filter((_, i) => i % 2 === 0), ys = s.l.filter((_, i) => i % 2 === 1), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      if (w >= 1.5 && w <= 6 && h < w) eyes.push({ x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2, r: w / 2, arc: true });
    }
  });
  const faces = [];
  eyes.forEach((a, i) => eyes.forEach((b, k) => {
    if (k <= i || a.arc !== b.arc || Math.abs(a.y - b.y) > 1 || Math.abs(a.r - b.r) > 0.25 * Math.max(a.r, b.r)) return;
    const d = Math.abs(a.x - b.x);
    if (d >= 2 * a.r && d <= 10 * a.r) faces.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d, eyes: [a, b] });
  }));
  return faces;
}
// Whether a face or skin differs between the copies. The eyes and the middle of each face (nose, mouth, cheeks) must be the
// same on both; and nowhere may a patch that differs be the colour of skin (taken between the eyes), except under a
// sticker that was added, taken off or swapped. A patch is a pixel and its neighbours of one colour, so the blend at an
// outline's edge doesn't count.
const faceCheck = (faces) => `(() => {
  const cv = [...document.querySelectorAll('#game-twin-paintings .tp-sheet canvas')], W = cv[0].width, H = cv[0].height;
  if (!W || W !== cv[1].width) return { n: 1, bad: ['no copies drawn'], types: [] };
  const px = cv.map((c) => c.getContext('2d').getImageData(0, 0, W, H).data), u = W / 100;
  const at = (k, x, y) => { const i = (Math.min(H - 1, Math.round(y)) * W + Math.min(W - 1, Math.round(x))) * 4; return [px[k][i], px[k][i + 1], px[k][i + 2]]; };
  const diff = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
  const faces = ${JSON.stringify(faces)}, bad = [], cb = cv[0].getBoundingClientRect(), f = W / cb.width, sheet = cv[0].parentElement;
  const skip = [...sheet.querySelectorAll('.tp-ring[data-t="add"], .tp-ring[data-t="swap"]')].map((g) => { const r = g.getBoundingClientRect(); return [(r.left - cb.left) * f - 10, (r.top - cb.top) * f - 10, (r.right - cb.left) * f + 10, (r.bottom - cb.top) * f + 10]; });
  faces.forEach((fc, n) => {
    const spots = [...fc.eyes.map((e) => [e.x, e.y, e.r * 1.3]), [fc.x, fc.y + fc.d * 0.35, fc.d * 0.45]];
    for (const [cx, cy, r] of spots) for (let y = Math.max(0, (cy - r) * u); y <= Math.min(H - 1, (cy + r) * u); y += 2) for (let x = Math.max(0, (cx - r) * u); x <= Math.min(W - 1, (cx + r) * u); x += 2) {
      if (Math.hypot(x / u - cx, y / u - cy) > r || diff(at(0, x, y), at(1, x, y)) <= 48) continue;
      bad.push('face ' + n + ' at ' + (x / u).toFixed(1) + ',' + (y / u).toFixed(1));
      return;
    }
  });
  const skin = faces.map((fc) => at(0, fc.x * u, (fc.y + fc.d * 0.18) * u)).filter((c) => Math.max(...c) >= 70);
  scan: for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
    const a = at(0, x, y), b = at(1, x, y);
    if (diff(a, b) <= 48 || skip.some((s) => x > s[0] && x < s[2] && y > s[1] && y < s[3])) continue;
    const solid = (k, c) => [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, -2], [0, 2], [-2, 0], [2, 0]].every(([dx, dy]) => diff(at(k, x + dx, y + dy), c) <= 10);
    const k = skin.find((s) => (diff(s, a) <= 16 && solid(0, a)) || (diff(s, b) <= 16 && solid(1, b)));
    if (k) { bad.push('skin at ' + (x / u).toFixed(1) + ',' + (y / u).toFixed(1) + ' (' + a + ' / ' + b + ' near ' + k + ')'); break scan; }
  }
  return { n: bad.length, bad, types: [...sheet.querySelectorAll('.tp-ring')].map((g) => g.dataset.t) };
})()`;
// Pictures with faces: people, animals and a heart, simple and busy; and the rounds to play on each, as [mode, level].
const FACES = ['princess-face', 'heart', 'cat', 'happy-kid', 'mom-and-baby', 'bear-face', 'piggy', 'unicorn-face', 'fox-cub', 'teddy', 'princess', 'family-photo', 'santa', 'mermaid'];
const ROUNDS = [['0', '4'], ['0', '5'], ['0', '6'], ['0', '4'], ['0', '5'], ['0', '6'], ['1', '6'], ['1', '4'], ['1', '5'], ['1', '6'], ['1', '4'], ['1', '5']];
const tapEye = async (b) => { const e = await b.at('#game-twin-paintings .tp-ready'); if (e) await b.tap(e.x, e.y); return b.until(`${STAGE}.dataset.phase === 'spot'`, 5000); };
const tapRing = async (b, i) => { const p = await ring(b, 1, i); await b.tap(p.x, p.y); };

export default {
  'twin-paintings': {
    about: 'Each level: a tap on nothing does nothing, a hint comes after a quiet spell, each change tapped on either copy rings on both, and all of them end the round',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      await b.open(`?play#twin-paintings/${EASY[0]}`);
      await playing(b);
      await b.settle(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect().top)`);
      b.check('it opens on the picture in its address, with two copies side by side or one above the other', await playing(b) >= 0 &&
        await b.ev(`${STAGE}.dataset.pic === '${EASY[0]}' && document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)').length === 2`) && await b.ev(fits));
      b.check('the easiest level is first, with two changes', (await b.ev(checked('tp-sizes'))) === '4' && await b.ev(checked('tp-modes')) === '0' && await total(b) === 2);
      // upright, the copies take the height, and the stars stand beside them
      const room = await b.ev(`(() => { const s = ${STAGE}.getBoundingClientRect(), c = [...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect());
        return { used: (c[1].bottom - c[0].top) / s.height, beside: !!${STAGE}.querySelector('.tp-pips.beside'), w: Math.round(c[0].width) }; })()`);
      b.check('upright, the two copies fill the height, with the stars beside them rather than under', room.used > 0.93 && room.beside, JSON.stringify(room));
      // a tap on nothing in particular: nothing found
      const nothing = await blank(b, 0);
      await b.tap(nothing.x, nothing.y);
      await b.frames(2);
      b.check('a tap away from the changes finds nothing', await found(b) === 0, `${Math.round(nothing.d)} px from the nearest ring`);
      // left alone, a ring of light shows where a change is
      const hint = await b.until(`!!document.querySelector('#game-twin-paintings .tp-hint')`, 13000);
      b.check('after a quiet spell, a hint glows over a change', hint >= 0, `${hint} ms`);
      // a change tapped on the second copy rings it on both
      const [first] = await unfound(b), p = await ring(b, 1, first);
      await b.tap(p.x, p.y);
      b.check('a change tapped on one copy is ringed on both, and its star fills in', await found(b) === 1 &&
        await b.ev(`[...document.querySelectorAll('#game-twin-paintings [data-i="${first}"]')].every((g) => g.classList.contains('on')) && document.querySelectorAll('#game-twin-paintings .tp-pip.on').length === 1`));
      await b.tap(p.x, p.y);
      b.check('tapping a ringed change again counts nothing', await found(b) === 1);
      await findAll(b);
      b.check('finding both ends the round, with the well-done panel', await b.until(`${state()} === 'done' && !document.querySelector('#game-twin-paintings .done').hidden`, 3000) >= 0);
      // the other levels, picked with the buttons in the bar
      for (const [n, lo, hi] of [[5, 3, 5], [6, 6, 7]]) {
        const c = await b.at(`#game-twin-paintings .tp-sizes .size[data-n="${n}"]`);
        await b.tap(c.x, c.y);
        await playing(b);
        const t = await total(b);
        b.check(`level ${n} has ${lo} to ${hi} changes`, t >= lo && t <= hi, `${t} changes`);
        const taps = await findAll(b);
        b.check(`level ${n} can be finished`, await b.until(`${state()} === 'done'`, 3000) >= 0, `${taps} taps`);
      }
      const next = await b.at('#game-twin-paintings .done .btn.primary');
      await b.tap(next.x, next.y);
      b.check('"Next picture" starts a new round on another picture', await playing(b) >= 0 && await b.ev(`${STAGE}.dataset.pic !== '${EASY[0]}'`) && await found(b) === 0);
      await b.reload();
      b.check('the level she picked is remembered', await playing(b) >= 0 && (await b.ev(checked('tp-sizes'))) === '6');
    },
  },
  'twin-paintings-memory': {
    about: 'Memory mode: picked with its picture button and remembered; a hand shows the eye; she looks as long as she likes, taps the eye, the painting turns over and comes back changed; a wrong tap costs nothing, a hint comes after a quiet spell, and finding the change ends the round with the painting before beside the one after; leaving, a reload and a turn keep the round',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      await b.open(`?memory#twin-paintings/${EASY[2]}`);
      await playing(b);
      const mb = await b.at('#game-twin-paintings .tp-modes .size[data-n="1"]');
      await b.tap(mb.x, mb.y);
      await playing(b);
      const look = await b.ev(`({ mode: ${STAGE}.dataset.mode, phase: ${STAGE}.dataset.phase, shown: document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)').length,
        eye: !document.querySelector('#game-twin-paintings .tp-ready').hidden, pic: ${STAGE}.dataset.pic })`);
      b.check('the eye picture button starts the memory mode: one painting to look at, with a big eye button', look.mode === 'memory' && look.phase === 'look' && look.shown === 1 && look.eye &&
        look.pic === EASY[2] && await total(b) === 1 && await b.ev(fits), JSON.stringify(look));
      // while she looks: a tap on the painting finds nothing, nothing hides it by itself, and the first time a hand shows the eye
      const c = await b.at('#game-twin-paintings .tp-sheet:not(.away) canvas');
      await b.tap(c.x, c.y);
      const hand = await b.until(`(() => { const h = document.querySelector('.hand'), e = document.querySelector('#game-twin-paintings .tp-ready');
        if (!h) return false; const a = h.getBoundingClientRect(), r = e.getBoundingClientRect(); return Math.hypot(a.left + a.width / 2 - (r.left + r.width / 2), a.top + 10 - (r.top + r.height / 2)) < 45; })()`, 9000);
      b.check('the first time, after a few seconds of looking, a hand shows her to tap the eye', hand >= 0, `${hand} ms`);
      await b.ev(`new Promise((r) => setTimeout(r, 2500))`);
      b.check('a tap on the painting while she looks changes nothing, and it stays until she is ready', await b.ev(phase()) === 'look' && await found(b) === 0);
      const eye = await b.at('#game-twin-paintings .tp-ready');
      await b.tap(eye.x, eye.y);
      const back = await b.until(`!!document.querySelector('#game-twin-paintings .tp-back:not([hidden])')`, 2000);
      const spot = await b.until(`${phase()} === 'spot'`, 5000);
      b.check('the eye turns the painting over, its back shows for a moment, and it comes back to find what changed', back >= 0 && spot >= 0 &&
        await b.ev(`document.querySelectorAll('#game-twin-paintings .tp-sheet')[1].matches(':not(.away)') && document.querySelectorAll('#game-twin-paintings .tp-sheet')[0].matches('.away') && document.querySelector('#game-twin-paintings .tp-ready').hidden`), `back at ${back} ms, back again at ${spot} ms`);
      // a wrong tap costs nothing; left alone, a hint
      const nothing = await blank(b, 1);
      await b.tap(nothing.x, nothing.y);
      b.check('a tap away from the change finds nothing and just ripples', await found(b) === 0 && await b.ev(`!!document.querySelector('#game-twin-paintings .tp-tap')`), `${Math.round(nothing.d)} px from the ring`);
      const hint = await b.until(`!!document.querySelector('#game-twin-paintings .tp-hint')`, 13000);
      b.check('after a quiet spell, a hint glows where the change is', hint >= 0, `${hint} ms`);
      const [i] = await unfound(b);
      await tapRing(b, i);
      const end = await b.until(`${state()} === 'done' && !document.querySelector('#game-twin-paintings .done').hidden`, 3000);
      b.check('finding it ends the round: the well-done panel, and the painting before beside the one after, both ringed', end >= 0 &&
        await b.ev(`document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)').length === 2 && [...document.querySelectorAll('#game-twin-paintings [data-i="${i}"]')].every((g) => g.classList.contains('on'))`) && await b.ev(fits));
      // at 5, two changes: one found, then she leaves and comes back
      const l5 = await b.at('#game-twin-paintings .tp-sizes .size[data-n="5"]');
      await b.tap(l5.x, l5.y);
      await playing(b);
      b.check('at 5 there are two changes, and the round starts with a look', await total(b) === 2 && await b.ev(phase()) === 'look' && await b.ev(`${STAGE}.dataset.pic`) === EASY[2]);
      await tapEye(b);
      const [a, z] = await unfound(b);
      await tapRing(b, a);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      await b.ev(`location.hash = 'twin-paintings'`);
      await playing(b);
      b.check('coming back, she looks at the painting again, and the change she found stays found', await found(b) === 1 && await b.ev(phase()) === 'look' &&
        await b.ev(`${STAGE}.dataset.pic === '${EASY[2]}' && document.querySelectorAll('#game-twin-paintings [data-i="${a}"].on').length === 2 && getComputedStyle(document.querySelector('#game-twin-paintings .tp-marks')).visibility === 'hidden'`));
      await tapEye(b);
      await tapRing(b, z);
      b.check('then she finds the other, and the round ends', await b.until(`${state()} === 'done'`, 3000) >= 0);
      // at 6+, three changes, a reload and a turn of the iPad
      const l6 = await b.at('#game-twin-paintings .tp-sizes .size[data-n="6"]');
      await b.tap(l6.x, l6.y);
      await playing(b);
      const t6 = await total(b);
      await tapEye(b);
      const [s1] = await unfound(b);
      await tapRing(b, s1);
      await b.reload();
      b.check('at 6+ there are three changes; after a reload it is still the memory mode, the same round, with a look first', t6 === 3 && await playing(b) >= 0 && await total(b) === 3 &&
        await found(b) === 1 && await b.ev(phase()) === 'look' && await b.ev(checked('tp-modes')) === '1' && await b.ev(checked('tp-sizes')) === '6');
      await b.rotate();
      await b.frames(3);
      await b.settle(`document.querySelector('#game-twin-paintings .tp-sheet').getBoundingClientRect().width`);
      const turned = await b.ev(fits);
      await tapEye(b);
      for (const k of await unfound(b)) await tapRing(b, k);
      b.check('turned, it still fits, and the rest can be found', turned && await b.until(`${state()} === 'done'`, 3000) >= 0 && await b.ev(fits));
      await b.rotate();
      // and back to two copies
      const m0 = await b.at('#game-twin-paintings .tp-modes .size[data-n="0"]');
      await b.tap(m0.x, m0.y);
      await playing(b);
      await b.settle(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect().bottom)`);
      b.check('the two-copies button goes back to the copies side by side', await b.ev(`${STAGE}.dataset.mode`) === 'twin' && await b.ev(`document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)').length`) === 2 && await b.ev(fits));
    },
  },
  'twin-paintings-faces': {
    about: 'Over many rounds, in both modes and at every level, on pictures of people, animals and a heart: no face or skin is ever repainted, taken off or covered, and the rounds still change things',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true'); localStorage.setItem('${KEY('taughtReady')}', 'true')`);
      const bad = [], kinds = {};
      let rounds = 0, faces = 0;
      for (const id of FACES) {
        const fc = facesIn(PICS.find((q) => q.id === id));
        faces += fc.length;
        await b.ev(`localStorage.setItem('${KEY('mode')}', '"twin"'); localStorage.setItem('${KEY('level')}', '4'); localStorage.removeItem('${KEY('round')}')`);
        await b.open(`?faces=${id}#twin-paintings/${id}`);
        await playing(b);
        for (const [md, lv] of ROUNDS) {
          if (await b.ev(checked('tp-modes')) !== md) await b.ev(`document.querySelector('#game-twin-paintings .tp-modes .size[data-n="${md}"]').click()`);
          if (await b.ev(checked('tp-sizes')) !== lv) await b.ev(`document.querySelector('#game-twin-paintings .tp-sizes .size[data-n="${lv}"]').click()`);
          await playing(b);
          const r = await b.ev(faceCheck(fc));
          rounds++;
          r.types.forEach((t) => { kinds[t] = (kinds[t] || 0) + 1; });
          if (r.n) bad.push(`${id}, ${md === '1' ? 'memory' : 'copies'} at ${lv}, seed ${await b.ev(`JSON.parse(localStorage.getItem('${KEY('round')}')).seed`)}: ${r.bad.join(', ')}`);
        }
      }
      b.check(`in ${rounds} rounds on ${FACES.length} pictures with ${faces} faces, no face or skin changed`, !bad.length && faces >= FACES.length, bad.slice(0, 4).join('; '));
      b.check('and the rounds changed things all the same: things repainted and gone, details, stickers', ['part', 'gone', 'deco', 'add', 'swap'].every((t) => kinds[t] > 0), JSON.stringify(kinds));
    },
  },
  'twin-paintings-keep': {
    about: 'A round survives leaving, a reload and a turn of the iPad; lost touches and two fingers; broken storage; her finished paintings come first; one copy at a time on a phone',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true'); localStorage.setItem('${KEY('level')}', '5')`);
      await b.open(`?keep#twin-paintings/${EASY[1]}`);
      await playing(b);
      const [a] = await unfound(b);
      let p = await ring(b, 0, a);
      await b.tap(p.x, p.y);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('leaving lets the picture go: its copies are emptied', await b.ev(`[...document.querySelectorAll('#game-twin-paintings canvas')].every((c) => c.width === 0)`));
      await b.ev(`location.hash = 'twin-paintings'`);
      b.check('coming back, the same round is there with its ring', await playing(b) >= 0 && await found(b) === 1 &&
        await b.ev(`${STAGE}.dataset.pic === '${EASY[1]}' && document.querySelector('#game-twin-paintings [data-i="${a}"]').classList.contains('on')`));
      const t0 = await total(b);
      await b.reload();
      b.check('after a reload too', await playing(b) >= 0 && await found(b) === 1 && await total(b) === t0 && await b.ev(`${STAGE}.dataset.pic === '${EASY[1]}'`));
      // turned mid-round: still fits, still plays, both ways
      await b.rotate();
      await b.frames(3);
      await b.settle(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect().width)`);
      let [c] = await unfound(b);
      p = await ring(b, 1, c);
      await b.tap(p.x, p.y);
      const turned = await b.ev(fits) && await found(b) === 2;
      await b.rotate();
      await b.frames(3);
      await b.settle(`[...document.querySelectorAll('#game-twin-paintings .tp-sheet')].map((e) => e.getBoundingClientRect().width)`);
      b.check('turned halfway, both copies fit and taps still find changes, both ways up', turned && await b.ev(fits) && await found(b) === 2);
      // a finger whose lift was lost, then two fingers at once on two changes
      const left = await unfound(b);
      if (left.length >= 2) {
        await b.ev(`__pe('pointerdown', 4242, 5, 5, true, ${STAGE})`);
        const q1 = await ring(b, 0, left[0]), q2 = await ring(b, 1, left[1]);
        await b.fingers('touchStart', [[q1.x, q1.y, 1]]);
        await b.fingers('touchStart', [[q1.x, q1.y, 1], [q2.x, q2.y, 2]]);
        await b.fingers('touchEnd');
        b.check('after a lost touch, two fingers on two changes find both', await found(b) === 4, `${await found(b)} found`);
      }
      await findAll(b);
      b.check('and the round can be finished', await b.until(`${state()} === 'done'`, 3000) >= 0);
      // broken saved data, key by key
      const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"pic":"nope","level":5,"seed":1}', `{"pic":"${EASY[0]}","level":9,"seed":1.5,"found":"x"}`,
        `{"pic":"${EASY[0]}","level":4,"seed":7,"found":[0,99,-1,"a",null]}`, `{"pic":"${EASY[0]}","level":6,"mode":"memory","seed":7,"found":[0,1,2,3],"pinned":"yes"}`, '"memory"'];
      const bad = [];
      for (const [i, v] of BROKEN.entries()) {
        await b.ev(`localStorage.clear(); ['round', 'level', 'recent', 'taught', 'mode', 'taughtReady'].forEach((k) => localStorage.setItem('paintpots:v2:game:twin-paintings:' + k, ${JSON.stringify(v)}))`);
        await b.open(`?broken=${i}#twin-paintings`);
        const ok = await playing(b) >= 0;
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v} → ${errs[0] || 'not playable'}`);
      }
      b.check(`saved data holding ${BROKEN.length} broken values still opens a round`, !bad.length, bad.join('; '));
      // her own finished painting is picked first
      const mine = PICS.find((q) => q.level === 2).id;
      await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:${mine}', '1111')`);
      await b.open('?mine#twin-paintings');
      b.check('a painting she finished is picked before the others', await playing(b) >= 0 && await b.ev(`${STAGE}.dataset.pic === '${mine}'`));
      // a phone: one copy at a time and a button to flip
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      await b.device({ width: 390, height: 700 });
      await b.open(`?phone#twin-paintings/${EASY[0]}`);
      await playing(b);
      const flip = await b.at('#game-twin-paintings .tp-flip');
      const one = await b.ev(`document.querySelectorAll('#game-twin-paintings .tp-sheet:not(.away)').length === 1`);
      if (flip) await b.tap(flip.x, flip.y);
      const flipped = await b.ev(`document.querySelectorAll('#game-twin-paintings .tp-sheet')[1].matches(':not(.away)') && document.querySelectorAll('#game-twin-paintings .tp-sheet')[0].matches('.away')`);
      const [d] = await unfound(b);
      p = await ring(b, 1, d);
      await b.tap(p.x, p.y);
      b.check('on a phone one copy shows at a time, the big button flips to the other, and taps find changes there', !!flip && one && flipped && await found(b) === 1 && await b.ev(fits));
    },
  },
  'twin-paintings-leave': {
    about: 'Twin Paintings left just as the last change is found: the sticker is hers, once; and its name fits the bar on an iPad mini, in both languages',
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      const cut = [];
      for (const lang of ['en', 'pt']) {
        await b.ev(`localStorage.setItem('paintpots:v2:settings', '{"lang":"${lang}"}')`);
        await b.open(`?name=${lang}#twin-paintings`);
        await playing(b);
        const t = await b.ev(`(() => { const h = document.querySelector('#game-twin-paintings .bar-title h2'), r = document.createRange(); r.selectNodeContents(h);
          const small = [...document.querySelectorAll('#game-twin-paintings .bar .size')].map((e) => { const q = e.getBoundingClientRect(); return Math.round(Math.min(q.width, q.height)); });
          return { words: h.textContent, has: h.clientWidth, needs: h.scrollWidth, small: Math.min(...small), bar: document.querySelector('#game-twin-paintings .bar').scrollWidth <= innerWidth }; })()`);
        if (t.needs > t.has || t.small < 44 || !t.bar) cut.push(JSON.stringify(t));
      }
      b.check('on an iPad mini held upright its name shows whole, in English and Portuguese, and the buttons are big enough', !cut.length, cut.join(' '));
      const book = () => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'twin-paintings').length`);
      await findAll(b);
      const early = await b.ev(`document.querySelector('#game-twin-paintings .done').hidden`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await book();
      await b.ev(`location.hash = 'twin-paintings'`);
      const done = await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('#game-twin-paintings .done').hidden`, 10000) >= 0;
      await new Promise((r) => setTimeout(r, 1300));
      b.check('left just as the last change is found, the sticker is hers, and back again the round is done with no other', early && kept === 1 && done && await book() === 1, `early ${early}, ${kept}, done ${done}, ${await book()}`);
    },
  },
};
