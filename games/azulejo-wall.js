// games/azulejo-wall.js: Tile Wall. She paints one tile, and a whole wall of tiles changes with it, since every tile on
// the wall is hers, turned a quarter at a time so that four of them make a rosette. At level 1 a tile has 3 to 5 big
// areas, and it's done when each has a paint. At 2 it has 7 or 8, and then four tiles of the wall come out turned wrong: a
// tap turns one a quarter, and it settles with a click when it's right. At 3 a small finished wall shows the paints to
// copy. Nothing she paints is wrong. Her last 12 walls hang in a little gallery, kept as a tile's name and its paints.
const store = gameStore('azulejo-wall');
let E = null;   // the screen's parts
let G = null;   // the wall being painted

/* ---------- the paints: a letter each, which is how a painted tile is kept ---------- */
const PAINTS = [
  { k: 'c', c: '#1F4E9E', name: { en: 'Dark blue', pt: 'Azul-escuro' } },
  { k: 'b', c: '#3F8FE0', name: { en: 'Blue', pt: 'Azul' } },
  { k: 's', c: '#A8D8F5', name: { en: 'Light blue', pt: 'Azul-claro' } },
  { k: 'y', c: '#FFCB3A', name: { en: 'Yellow', pt: 'Amarelo' } },
  { k: 'w', c: '#FFFFFF', name: { en: 'White', pt: 'Branco' } },
  { k: 'g', c: '#3DAA6D', name: { en: 'Green', pt: 'Verde' } },
  { k: 'o', c: '#F07F3C', name: { en: 'Orange', pt: 'Cor de laranja' } },
  { k: 'r', c: '#D93A48', name: { en: 'Red', pt: 'Vermelho' } },
  { k: 'p', c: '#F78FBB', name: { en: 'Pink', pt: 'Cor-de-rosa' } },
  { k: 'v', c: '#8E5CE6', name: { en: 'Purple', pt: 'Roxo' } },
];
const paintAt = (k) => PAINTS.findIndex((x) => x.k === k);
const BARE = '-', CLAY = '#E8CDB0', LINE_C = '#1B3468';
const colorOf = (k) => (k === BARE ? CLAY : PAINTS[paintAt(k)].c);

/* ---------- the tiles ----------
   Each is 100 x 100. On the wall its bottom right corner is the middle of a rosette, and its top left corner is where
   four rosettes meet. Turned a quarter, its right edge meets its own bottom edge, and its left edge its own top edge: so
   a line that leaves the right edge at a height must leave the bottom edge at the same distance along, and the same goes
   for the top and the left. (A drawing that mirrors across the diagonal from top left to bottom right always does.)
   An area is [curve, close, at]: the curve is its inked outline inside the tile, close is how it shuts along the tile's
   edges, with no ink, and `at` is a point well inside it, for the hand. Later areas lie over earlier ones, and the first
   is the ground, the whole tile. */
const GROUND = (x, y) => ['', 'M0 0H100V100H0Z', [x, y]];
const ROUND = (r, at) => [`M100 ${100 - r}A${r} ${r} 0 0 0 ${100 - r} 100`, 'L100 100Z', [at, at]];   // round the rosette's middle
const CORNER = (r, at) => [`M${r} 0A${r} ${r} 0 0 1 0 ${r}`, 'L0 0Z', [at, at]];                      // round where four rosettes meet
const TILES = [
  // level 1
  { id: 'petal', lv: 1, areas: [
    GROUND(82, 16),
    CORNER(30, 11),
    ['M100 100C100 58 66 28 24 24C28 66 58 100 100 100Z', '', [52, 52]],
    ROUND(34, 88),
  ] },
  { id: 'spark', lv: 1, areas: [
    GROUND(60, 40),
    CORNER(44, 16),
    ['M100 18Q86 86 18 100', 'L100 100Z', [87, 87]],
  ] },
  { id: 'dahlia', lv: 1, areas: [
    GROUND(14, 14),
    ['M100 20A22 22 0 0 0 60 30.7A22 22 0 0 0 30.7 60A22 22 0 0 0 20 100', 'L100 100Z', [47, 47]],
    ROUND(60, 67),
    ROUND(32, 88),
  ] },
  { id: 'star', lv: 1, areas: [
    GROUND(66, 18),
    ['M34 0L0 34', 'L0 0Z', [11, 11]],
    ['M100 18L76 42H42V76L18 100', 'L100 100Z', [56, 56]],
    ROUND(34, 88),
  ] },
  { id: 'swirl', lv: 1, areas: [
    GROUND(24, 72),
    ['M100 100C34 100 66 0 0 0', 'H100Z', [90, 58]],
    ['M91 25A16 16 0 1 0 59 25A16 16 0 1 0 91 25Z', '', [75, 25]],
    CORNER(28, 10),
    ROUND(34, 88),
  ] },
  // level 2
  { id: 'rose', lv: 2, areas: [
    GROUND(58, 14),
    CORNER(27, 10),
    ['M100 2C72 12 72 40 100 52', 'Z', [89, 27]],
    ['M2 100C12 72 40 72 52 100', 'Z', [27, 89]],
    ['M100 100C100 56 66 24 22 22Z', '', [62, 46]],
    ['M100 100C56 100 24 66 22 22Z', '', [46, 62]],
    ROUND(42, 77),
    ROUND(22, 92),
  ] },
  { id: 'compass', lv: 2, areas: [
    GROUND(62, 16),
    CORNER(25, 9),
    ['M100 48L76 25L100 2', 'Z', [89, 25]],
    ['M48 100L25 76L2 100', 'Z', [25, 89]],
    ['M100 100L100 56L21 21Z', '', [72, 58]],
    ['M100 100L56 100L21 21Z', '', [58, 72]],
    ROUND(27, 90),
  ] },
  { id: 'lace', lv: 2, areas: [
    GROUND(52, 52),
    CORNER(52, 27),
    CORNER(26, 9),
    ['M72 0A28 28 0 0 0 100 28', 'L100 0Z', [90, 10]],
    ['M0 72A28 28 0 0 1 28 100', 'L0 100Z', [10, 90]],
    ['M100 42L42 100', 'L100 100Z', [77, 77]],
    ['M100 70L70 100', 'L100 100Z', [91, 91]],
  ] },
  { id: 'tulip', lv: 2, areas: [
    GROUND(76, 12),
    CORNER(24, 8),
    ['M100 70C78 60 78 34 100 24', 'Z', [92, 47]],
    ['M70 100C60 78 34 78 24 100', 'Z', [47, 92]],
    ['M76 76C88 58 78 24 48 8C42 26 48 52 76 76Z', '', [62, 28]],
    ['M76 76C58 88 24 78 8 48C26 42 52 48 76 76Z', '', [28, 62]],
    ['M78 78C74 52 52 26 23 23C26 52 52 74 78 78Z', '', [50, 50]],
    ROUND(28, 89),
  ] },
  { id: 'trellis', lv: 2, areas: [
    GROUND(44, 44),
    ['M62 0L0 62', 'L0 0Z', [25, 25]],
    ['M34 0L0 34', 'L0 0Z', [10, 10]],
    ['M54 54C58 30 74 12 96 6C98 32 82 52 54 54Z', '', [78, 28]],
    ['M54 54C30 58 12 74 6 96C32 98 52 82 54 54Z', '', [28, 78]],
    ['M100 30Q90 90 30 100', 'L100 100Z', [80, 80]],
    ROUND(24, 91),
  ] },
];
const tileOf = (id) => TILES.find((t) => t.id === id);
// Level 3: the walls to copy, a tile and its paints, easiest first.
const COPIES = [
  ['petal', 'wybc'], ['star', 'sywb'], ['spark', 'ycw'], ['swirl', 'scwyy'], ['dahlia', 'cwyo'], ['compass', 'wyssbcy'],
  ['lace', 'wcyoocw'], ['rose', 'sygggpwy'], ['trellis', 'wbyggcy'], ['tulip', 'wcggryoc'],
];
const areaD = ([curve, close]) => curve + close;
// The parts of one tile: each area in its paint and then its ink, so an area covers the ink of the ones under it.
const tileParts = (T, p, lw, ink = LINE_C) => T.areas.map((a, i) => `<path class="az-area" data-a="${i}" d="${areaD(a)}" fill="${colorOf(p[i] || BARE)}"/>` +
  (a[0] && `<path class="az-line" d="${a[0]}" fill="none" stroke="${ink}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round"/>`)).join('');

/* ---------- the wall: 4 x 4 tiles, each turned so that every four make a rosette ---------- */
const N = 4;
const turnOf = (k) => { const c = k % N % 2, r = Math.floor(k / N) % 2; return r ? (c ? 2 : 3) : c; };
// A whole wall as one drawing: the wall to copy, and the ones in the gallery.
function wallSvg(T, p, lw = 2) {
  let out = '';
  for (let k = 0; k < N * N; k++) out += `<g transform="translate(${(k % N) * 100} ${Math.floor(k / N) * 100}) rotate(${turnOf(k) * 90} 50 50)">${tileParts(T, p, lw)}</g>`;
  return `<svg viewBox="0 0 ${N * 100} ${N * 100}" aria-hidden="true">${out}<path d="${[1, 2, 3].map((i) => `M${i * 100} 0V400M0 ${i * 100}H400`).join('')}" stroke="#F3EBDD" stroke-width="2.4" fill="none"/></svg>`;
}

/* ---------- the levels and the words ---------- */
const LEVELS = [
  { n: 1, label: { en: 'Paint a tile', pt: 'Pintar um azulejo' } },
  { n: 2, label: { en: 'Paint a tile, then turn four on the wall', pt: 'Pintar um azulejo e depois rodar quatro na parede' } },
  { n: 3, label: { en: 'Copy a wall', pt: 'Copiar uma parede' } },
];
const lvOf = (n) => LEVELS.find((l) => l.n === n) || LEVELS[0];
const tilesFor = (n) => TILES.filter((t) => t.lv === n);
const W = {
  name: { en: 'Tile Wall', pt: 'Parede de Azulejos' },
  go: { en: 'Paint the tile, and the whole wall changes!', pt: 'Pinta o azulejo e a parede toda muda!' },
  turn: { en: 'Oh! Four tiles are turned the wrong way. Tap them to turn them!', pt: 'Olha! Quatro azulejos ficaram mal virados. Toca neles para os rodar!' },
  copy: { en: 'Paint your tile, to make a wall like this one!', pt: 'Pinta o teu azulejo, para fazeres uma parede igual a esta!' },
  win: { en: 'What a beautiful wall!', pt: 'Que parede tão bonita!' },
  same: { en: 'It\'s the same! What a beautiful wall!', pt: 'Ficou igual! Que parede tão bonita!' },
  next: { en: 'Next wall', pt: 'Próxima parede' },
  again: { en: 'Paint it again', pt: 'Pintar outra vez' },
  walls: { en: 'My walls', pt: 'As minhas paredes' },
  wallN: { en: 'Wall {n}', pt: 'Parede {n}' },
  close: { en: 'Close', pt: 'Fechar' },
  paints: { en: 'Paints', pt: 'Tintas' },
  tile: { en: 'Your tile', pt: 'O teu azulejo' },
  wall: { en: 'The wall', pt: 'A parede' },
  model: { en: 'The wall to copy', pt: 'A parede para copiar' },
};

/* ---------- what is kept: each level's round, and the last walls finished ---------- */
const KEEP = 12;
const isPaints = (p, n, bare) => typeof p === 'string' && p.length === n && [...p].every((k) => paintAt(k) >= 0 || (bare && k === BARE));
const roundTile = (n, i) => (n === 3 ? tileOf(COPIES[i % COPIES.length][0]) : tilesFor(n)[i % tilesFor(n).length]);
const targetOf = (n, i) => (n === 3 ? COPIES[i % COPIES.length][1] : null);
// { i: which tile, p: its paints, off: [[place on the wall, quarters it's turned too far], ...] or null, won, t }, checked.
function loadRound(n) {
  const v = store.get('r' + n, null), o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const i = Number.isInteger(o.i) && o.i >= 0 && o.i < 100000 ? o.i : 0, len = roundTile(n, i).areas.length;
  const out = { i, p: BARE.repeat(len), off: null, won: false, t: 0 };
  if (!isPaints(o.p, len, true)) return out;
  if (o.p.includes(BARE)) { out.p = o.p; return out; }
  // all painted: it's won, or at level 2 its tiles are being turned, or at level 3 it isn't the same wall yet
  const off = n === 2 && Array.isArray(o.off) ? o.off.filter((x) => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && x[0] < N * N && [1, 2, 3].includes(x[1])) : [];
  if (o.won === true) return { ...out, p: o.p, won: true, t: Number.isFinite(o.t) ? o.t : 0 };
  if (off.length && off.length <= 4 && new Set(off.map((x) => x[0])).size === off.length) return { ...out, p: o.p, off };
  return n === 3 && o.p !== targetOf(3, i) ? { ...out, p: o.p } : out;
}
function saveRound() {
  if (G) store.set('r' + G.n, { i: G.i, p: G.p.join(''), off: G.off ? [...G.off] : null, won: G.won, t: G.t });
}
function loadWalls() {
  const v = store.get('walls', null);
  return (Array.isArray(v) ? v : []).filter((w) => w && typeof w === 'object' && tileOf(w.d) && isPaints(w.p, tileOf(w.d).areas.length, false))
    .map((w) => ({ d: w.d, p: w.p, t: Number.isFinite(w.t) ? w.t : 0 })).slice(0, KEEP);
}

/* ---------- a round ---------- */
const later = (f, ms) => { const g = G, id = setTimeout(() => { g.timers.delete(id); if (G === g) f(); }, ms); g.timers.add(id); };
function stopAll() {
  if (!G) return;
  G.timers.forEach(clearTimeout);
  G.timers.clear();
  clearTimeout(G.hintT);
  hideHand();
}
function openLevel(n) { const r = loadRound(n); openRound(n, r); }
function openRound(n, r) {
  stopAll();
  closeGallery();
  letGoAll();
  const T = roundTile(n, r.i);
  G = { n, i: r.i, T, p: [...r.p], target: targetOf(n, r.i), off: r.off ? new Map(r.off) : null, won: r.won, t: r.t, timers: new Set(), hintT: 0, hints: 0, fresh: false, said: false };
  E.done.hide();
  buildTile();
  showState();
  layout();
  if (G.won) { E.done.show(winWords(), false); return; }
  armHint(G.i === 0 && !G.off && G.p.every((k) => k === BARE) ? 2600 : 12000);
}
const winWords = () => (G.n === 3 ? W.same : W.win);
// The big tile, the wall and the wall to copy, drawn for this round's tile.
function buildTile() {
  const svg = (lw) => `<svg viewBox="0 0 100 100" aria-hidden="true">${tileParts(G.T, G.p, lw)}</svg>`;
  E.big.innerHTML = svg(1.3) + '<i class="az-glaze"></i>';
  G.T.areas.forEach((a, i) => { E.big.querySelector(`[data-a="${i}"]`).dataset.at = a[2].join(); });
  E.cells.forEach((cell, k) => {
    cell.tile.innerHTML = svg(1.7);
    cell.areas = [...cell.tile.querySelectorAll('.az-area')];
    setTurn(k, false);
  });
  E.model.hidden = !G.target;
  E.modelPic.innerHTML = G.target ? wallSvg(G.T, G.target, 2.2) : '';
}
// How a tile on the wall lies: turned as the rosette needs, and by any quarters it's off. It always turns clockwise.
function setTurn(k, anim) {
  const cell = E.cells[k], off = (G.off && G.off.get(k)) || 0, want = turnOf(k) + off;
  cell.turn = anim && cell.turn !== undefined ? cell.turn + ((((want - cell.turn) % 4) + 4) % 4) : want;
  cell.tile.classList.toggle('az-still', !anim || REDUCED);
  cell.tile.style.rotate = `${cell.turn * 90}deg`;
  cell.el.dataset.off = off;
}
// For the tests: the level, the tile, its paints, and what she's doing.
function showState() {
  const d = E.stage.dataset;
  d.level = G.n;
  d.tile = G.T.id;
  d.round = G.i;
  d.paints = G.p.join('');
  d.target = G.target || '';
  d.phase = G.won ? 'won' : G.off ? 'turn' : 'paint';
  d.off = G.off ? G.off.size : 0;
  E.wall.classList.toggle('az-turning', d.phase === 'turn');
}
function speakSoon() {
  if (!G || G.said || G.won) return;
  G.said = true;
  later(() => say(G.off ? W.turn : G.target ? W.copy : W.go), 500);
}

/* ---------- painting: one tap on the tile, and all the wall changes ---------- */
function paintArea(a) {
  const k = E.paint, was = G.p[a];
  touched();
  if (was === k) { sfx.azPaint(paintAt(k), true); return; }
  G.p[a] = k;
  const c = colorOf(k), at = G.T.areas[a][2];
  E.big.querySelector(`[data-a="${a}"]`).setAttribute('fill', c);
  E.cells.forEach((cell, n) => {
    cell.areas[a].setAttribute('fill', c);
    // a wave through the wall, out from its middle: quick, so the change is all at once
    if (!REDUCED) cell.el.animate([{ scale: 1 }, { scale: 1.09, offset: 0.35 }, { scale: 1 }], { duration: 300, delay: ringOf(n) * 45, easing: 'ease-out' });
  });
  if (G.target && right(a) && !G.won) {
    sfx.azMatch(a);
    const r = E.big.getBoundingClientRect();
    sparkle(r.left + (at[0] / 100) * r.width, r.top + (at[1] / 100) * r.height, [c, ...SPARKS], 7, 46);
  } else sfx.azPaint(paintAt(k), false);
  if (G.won) {   // a finished wall is still hers to change, and it changes in the gallery too
    const walls = loadWalls(), w = walls.find((x) => x.t === G.t);
    if (w) { w.p = G.p.join(''); store.set('walls', walls); }
  } else if (!G.off && !G.p.includes(BARE)) {
    if (G.n === 2) turnSome();
    else if (!G.target || G.p.join('') === G.target) win();
  }
  saveRound();
  showState();
}
const ringOf = (k) => { const x = Math.abs((k % N) - 1.5), y = Math.abs(Math.floor(k / N) - 1.5); return x + y - 1; };

/* ---------- level 2: four tiles have come out turned wrong ---------- */
// One in each rosette, a different place in each, one, two or three taps from right.
function turnSome() {
  const spots = shuffle([0, 1, 2, 3]), quarters = shuffle([3, 3, 2, 1]);
  G.off = new Map([0, 2, 8, 10].map((k, b) => [k + (spots[b] % 2) + N * (spots[b] >> 1), quarters[b]]));
  // she sees her wall finished first, then they turn
  later(() => {
    G.off.forEach((_, k) => setTurn(k, true));
    sfx.azLoose();
    say(W.turn);
    G.said = true;
    armHint(6000);
  }, 750);
}
function turnTile(k) {
  touched();
  const cell = E.cells[k];
  if (!G.off || !G.off.has(k)) { wiggle(cell.el); sfx.tap(); return; }
  const left = (G.off.get(k) + 1) % 4;
  if (left) G.off.set(k, left); else G.off.delete(k);
  setTurn(k, true);
  if (left) sfx.azTurn();
  else {
    sfx.azSet(4 - G.off.size);
    if (!REDUCED) cell.el.animate([{ scale: 1 }, { scale: 1.14, offset: 0.4 }, { scale: 0.97, offset: 0.75 }, { scale: 1 }], { duration: 420, delay: 120, easing: 'ease-out' });
    sparkle(...mid(cell.el), SPARKS, 7, 60);
    if (!G.off.size) { G.off = null; win(); }
  }
  saveRound();
  showState();
}
function wiggle(el) { if (!REDUCED) el.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 260, easing: 'ease-in-out' }); }

/* ---------- finished: the wall ripples tile by tile and shines, and hangs in the gallery ---------- */
function win() {
  G.won = G.fresh = true;
  G.t = Date.now();
  store.set('walls', [{ d: G.T.id, p: G.p.join(''), t: G.t }, ...loadWalls()].slice(0, KEEP));
  E.done.won();   // the sticker is hers now, even if she leaves before the panel shows
  clearTimeout(G.hintT);
  hideHand();
  showGalleryBtn();
  later(ripple, 420);
  later(celebrate, REDUCED ? 700 : 1700);
}
function ripple() {
  sfx.azRipple();
  if (REDUCED) return;
  E.cells.forEach((cell, k) => cell.el.animate([{ scale: 1 }, { scale: 0.82, offset: 0.25 }, { scale: 1.1, offset: 0.6 }, { scale: 1 }],
    { duration: 520, delay: ((k % N) + Math.floor(k / N)) * 85, easing: 'ease-in-out' }));
  E.shine.animate([{ translate: '-130% 0', opacity: 1 }, { translate: '130% 0', opacity: 1 }], { duration: 1000, delay: 250, easing: 'ease-in-out' });
}
function celebrate() {
  if (!G.fresh) return;
  G.fresh = false;
  sfx.fanfare();
  confetti([...new Set(G.p.map(colorOf)), '#FFD447', '#FFFFFF']);
  E.done.show(winWords());
  later(() => say(winWords()), 500);
}
// The tile after this one, or this one again, bare.
function bareTile(i) {
  openRound(G.n, { i, p: BARE.repeat(roundTile(G.n, i).areas.length), off: null, won: false, t: 0 });
  saveRound();
}

/* ---------- hints: a hand, after a while with nothing tapped; three at most ---------- */
function touched() { hideHand(); G.hints = 0; if (!G.won) armHint(12000); }
function armHint(ms) { clearTimeout(G.hintT); const g = G; G.hintT = setTimeout(() => { if (G === g) hint(); }, ms); }
const areaPoint = (a) => { const r = E.big.getBoundingClientRect(), [x, y] = G.T.areas[a][2]; return [r.left + (x / 100) * r.width, r.top + (y / 100) * r.height]; };
// Whether an area needs nothing more: painted, or at level 3 painted as on the wall to copy.
const right = (i) => (G.target ? G.p[i] === G.target[i] : G.p[i] !== BARE);
function hint() {
  if (!G || G.won || E.screen.hidden || !E.gallery.hidden || G.hints >= 3) return;
  G.hints++;
  armHint(14000);
  if (G.off) {
    const k = [...G.off.keys()][0];
    wiggle(E.cells[k].el);
    showHand({ tap: E.cells[k].el, size: 72 });
    return;
  }
  // something in the middle of the tile first, where one tap shows the most, and the ground last
  const left = [...G.p.keys()].filter((i) => !right(i)), a = left.includes(2) ? 2 : left.find((i) => i > 0) ?? left[0];
  if (a === undefined) return;
  if (G.target) {
    // where it is on the wall to copy, then its paint, then its place on the tile
    if (!REDUCED) E.modelPic.querySelectorAll(`[data-a="${a}"]`).forEach((x) => x.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 900, iterations: 2 }));
    if (E.paint !== G.target[a]) { showHand({ tap: E.pots[paintAt(G.target[a])], size: 64 }); return; }
  }
  showHand({ tap: areaPoint(a), size: 72 });
}

/* ---------- the paints ---------- */
function pickPaint(k) {
  E.paint = k;
  E.pots.forEach((el, i) => el.setAttribute('aria-checked', String(PAINTS[i].k === k)));
}

/* ---------- the gallery: her last walls, small, and one of them big when she taps it ---------- */
function showGalleryBtn() { E.galleryBtn.hidden = !loadWalls().length; }
function openGallery() {
  E.walls = loadWalls();
  if (!E.walls.length) return;
  letGoAll();
  hideHand();
  E.wallsRow.innerHTML = E.walls.map((w, i) => `<button class="az-pic" type="button" data-g="${i}" aria-label="${tr(W.wallN, { n: i + 1 })}">${wallSvg(tileOf(w.d), w.p, 2.6)}</button>`).join('');
  E.gallery.hidden = false;
  E.galleryBtn.setAttribute('aria-pressed', 'true');
  look(-1);
  layoutGallery();
  if (!REDUCED) E.wallsRow.querySelectorAll('.az-pic').forEach((el, i) => el.animate([{ scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 240, delay: i * 35, easing: 'ease-out', fill: 'backwards' }));
}
function closeGallery() {
  if (E.gallery.hidden) return;
  E.gallery.hidden = true;
  E.galleryBtn.setAttribute('aria-pressed', 'false');
  E.wallsRow.textContent = E.lookPic.textContent = '';
  if (G && !G.won) armHint(12000);
}
function look(i) {
  const w = E.walls[i];
  E.lookPic.hidden = !w;
  E.wallsRow.hidden = !!w;
  E.gallery.dataset.look = w ? i : '';
  E.lookPic.innerHTML = w ? wallSvg(tileOf(w.d), w.p, 1.7) : '';
  if (w && !REDUCED) E.lookPic.animate([{ scale: 0.7, opacity: 0.4 }, { scale: 1, opacity: 1 }], { duration: 260, easing: 'ease-out' });
}
function layoutGallery() {
  if (E.gallery.hidden) return;
  const w = E.stage.clientWidth, h = E.stage.clientHeight, n = E.walls.length, gap = 18;
  // as few columns as make the pictures biggest, under the close button's row
  let best = 0, cols = 1;
  for (let c = 1; c <= n; c++) { const s = Math.min((w - 24 - gap * (c - 1)) / c, (h - 88 - gap * (Math.ceil(n / c) - 1)) / Math.ceil(n / c)); if (s > best) { best = s; cols = c; } }
  E.wallsRow.style.setProperty('--n', cols);
  E.wallsRow.style.setProperty('--s', Math.floor(Math.min(best, 300)) + 'px');
  E.lookPic.style.setProperty('--s', Math.floor(Math.min(w - 24, h - 88)) + 'px');
}

/* ---------- layout: the wall, with the tile and the paints beside it, or below it when the iPad is upright ---------- */
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const w = E.stage.clientWidth, h = E.stage.clientHeight;
  if (w < 120 || h < 120) return;
  const m = 8, g = 20, wide = w > h * 1.05, model = !!G.target, HANG = 20;
  const ps = Math.max(56, Math.min(66, Math.round(Math.min(w, h) * 0.092))), pg = 10;
  const rows = Math.max(1, Math.min(5, Math.floor(((wide ? h : h * 0.5) - 2 * m + pg) / (ps + pg)))), cols = Math.ceil(PAINTS.length / rows);
  const pw = cols * ps + (cols - 1) * pg, ph = rows * ps + (rows - 1) * pg;
  const put = (el, x, y, s) => { el.style.translate = `${Math.round(x)}px ${Math.round(y)}px`; if (s) { el.style.width = el.style.height = Math.round(s) + 'px'; } };
  let wall, big, mod = 0;
  if (wide) {
    const room = w - 2 * m - 2 * g - pw;
    wall = Math.min(h - 2 * m, room * 0.64);
    big = Math.min(h - 2 * m, room - wall, wall);
    const side = Math.max(big, ph), x0 = (w - wall - big - pw - 2 * g) / 2;
    if (model) {
      mod = Math.min(270, h - 2 * m - side - g - HANG);
      if (mod < 120) { mod = Math.min(120, h * 0.3); big = Math.min(big, h - 2 * m - mod - g - HANG); }
    }
    const top = (h - Math.max(big, ph) - (model ? mod + HANG + g : 0)) / 2, low = model ? top + mod + HANG + g : top, hh = Math.max(big, ph);
    put(E.wall, x0, (h - wall) / 2, wall);
    put(E.big, x0 + wall + g, low + (hh - big) / 2, big);
    put(E.paints, x0 + wall + g + big + g, low + (hh - ph) / 2);
    if (model) put(E.model, x0 + wall + g + (big + g + pw - mod) / 2, top + HANG, mod);
  } else {
    const room = w - 2 * m - g - pw;
    if (model) { mod = Math.min(230, room * 0.36); big = room - g - mod; } else big = room;
    big = Math.min(big, h * 0.37, 440);
    const low = Math.max(big, ph);
    wall = Math.min(w - 2 * m, h - 2 * m - g - low);
    const y0 = (h - wall - g - low) / 2, y1 = y0 + wall + g, x0 = (w - big - g - pw - (model ? mod + g : 0)) / 2, x1 = x0 + (model ? mod + g : 0);
    put(E.wall, (w - wall) / 2, y0, wall);
    if (model) put(E.model, x0, y1 + (low - mod + HANG) / 2, mod);
    put(E.big, x1, y1 + (low - big) / 2, big);
    put(E.paints, x1 + big + g, y1 + (low - ph) / 2);
  }
  E.paints.style.setProperty('--cols', cols);
  E.paints.style.setProperty('--ps', ps + 'px');
  layoutGallery();
}

/* ---------- fingers ----------
   A tap counts when the finger lifts, so a palm put down to rest does nothing: it's wide, or it stays down, or another
   finger comes down while it's there. Each finger is followed by itself, so she can tap with a palm on the glass. A finger
   that brushes over the tile, as with a paintbrush, paints the area where it began. */
const downs = new Map();   // the pointers down: { on: what they came down on, x, y, at }
function letGo(id) { const d = downs.get(id); if (d) { downs.delete(id); d.on.el?.classList.remove('is-down'); } return d; }
function letGoAll() { [...downs.keys()].forEach(letGo); }
const inside = (r, x, y, by) => x > r.left - by && x < r.right + by && y > r.top - by && y < r.bottom + by;
// What a finger came down on; just beside a paint, the tile or the wall counts too.
function under(e) {
  const t = e.target instanceof Element ? e.target : E.stage, x = e.clientX, y = e.clientY;
  if (!E.gallery.hidden) {
    const b = t.closest('.az-pic, .az-look, .az-close');
    return b ? { what: b.dataset.g !== undefined ? 'pic' : 'shut', i: +b.dataset.g, el: b } : null;
  }
  const pot = t.closest('.az-paint') || (t.closest('.az-big, .az-cell') ? null : E.pots.find((el) => inside(el.getBoundingClientRect(), x, y, 7)));
  if (pot) return { what: 'paint', k: pot.dataset.paint, el: pot };
  if (t.closest('.az-model')) return { what: 'model', el: E.model };
  const r = E.big.getBoundingClientRect();
  if (inside(r, x, y, 18)) {
    let area = t.closest('.az-area');
    if (!area || !E.big.contains(area)) area = document.elementsFromPoint(Math.max(r.left + 3, Math.min(r.right - 3, x)), Math.max(r.top + 3, Math.min(r.bottom - 3, y))).find((q) => q.classList.contains('az-area') && E.big.contains(q));
    if (area) return { what: 'area', a: +area.dataset.a, el: area };
  }
  const wr = E.cells[0].el.getBoundingClientRect(), wz = E.cells[N * N - 1].el.getBoundingClientRect();
  if (inside({ left: wr.left, top: wr.top, right: wz.right, bottom: wz.bottom }, x, y, 14)) {
    const at = (v, a, z) => Math.max(0, Math.min(N - 1, Math.floor(((v - a) / (z - a)) * N))), k = at(y, wr.top, wz.bottom) * N + at(x, wr.left, wz.right);
    return { what: 'cell', k, el: E.cells[k].el };
  }
  return null;
}
function onDown(e) {
  if (!G || (e.pointerType === 'mouse' && e.button !== 0)) return;
  // the first finger down: any other still here lost its lift; a later one: whatever rested here before it is a palm
  [...downs].forEach(([id, d]) => { if (e.isPrimary || e.timeStamp - d.at > 250) letGo(id); });
  if (e.pointerType === 'touch' && Math.max(e.width || 0, e.height || 0) > 90) return;   // a palm
  const on = under(e);
  if (!on) return;
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* gone already */ }
  downs.set(e.pointerId, { on, x: e.clientX, y: e.clientY, at: e.timeStamp });
  on.el.classList.add('is-down');
}
const wentFar = (d, e, far) => Math.hypot(e.clientX - d.x, e.clientY - d.y) > far;
function onMove(e) {
  const d = downs.get(e.pointerId);
  if (d && G && d.on.what === 'area' && wentFar(d, e, 26)) { letGoAll(); act(d.on); }
}
function onUp(e) {
  const d = letGo(e.pointerId);
  if (!d || !G || e.timeStamp - d.at > 1800 || wentFar(d, e, 44)) return;
  letGoAll();   // whatever else is down is a palm
  act(d.on);
}
function act(on) {
  if (on.what === 'paint') { touched(); pickPaint(on.k); store.set('paint', on.k); sfx.pick(paintAt(on.k)); } else if (on.what === 'area') paintArea(on.a);
  else if (on.what === 'cell') {
    if (G.off) turnTile(on.k);
    else { wiggle(E.cells[on.k].el); sfx.tap(); }
  } else if (on.what === 'model') { wiggle(E.model); sfx.tap(); say(W.copy); } else if (on.what === 'pic') { sfx.azPaint(on.i, false); look(on.i); } else if (on.what === 'shut') {
    sfx.tap();
    if (E.gallery.dataset.look) look(-1); else closeGallery();
  }
}

/* ---------- pictures: the tile on the games screen, the levels' and the gallery's buttons ---------- */
const HUB_TILE = (() => {
  const one = (x, y, t) => `<g transform="translate(${x} ${y}) scale(.48) rotate(${t * 90} 50 50)"><clipPath id="az-hub-${t}"><rect width="100" height="100"/></clipPath><g clip-path="url(#az-hub-${t})">${tileParts(tileOf('petal'), 'wybc', 5, '#2A3350')}</g><rect width="100" height="100" rx="3" fill="none" stroke="#2A3350" stroke-width="6.2" stroke-linejoin="round"/></g>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${one(8, 8, 0)}${one(56, 8, 1)}${one(56, 56, 2)}${one(8, 56, 3)}
    <g transform="translate(80 77) rotate(-42) scale(1.12)"><path d="M-8 15Q-8 3 0-6Q8 3 8 15Z" fill="#FFCB3A" ${INKLINE}/><rect x="-8" y="15" width="16" height="9" fill="#C3CAD6" ${INKLINE}/><rect x="-5.5" y="24" width="11" height="27" rx="5.5" fill="#EF3E5C" ${INKLINE}/></g></svg>`;
})();
const levelIcon = (n) => {
  const tile = (x, y, s, t, p = 'wybc') => `<g transform="translate(${x} ${y}) scale(${s / 100}) rotate(${t * 90} 50 50)">${tileParts(tileOf('petal'), p, 4)}<rect width="100" height="100" fill="none" stroke="#2A3350" stroke-width="${160 / s}"/></g>`;
  const four = (x, y, s, p) => tile(x, y, s, 0, p) + tile(x + s, y, s, 1, p) + tile(x + s, y + s, s, 2, p) + tile(x, y + s, s, 3, p);
  if (n === 1) return `<svg viewBox="0 0 40 40" aria-hidden="true">${tile(4, 4, 32, 0)}</svg>`;
  if (n === 2) return `<svg viewBox="0 0 40 40" aria-hidden="true">${tile(9, 9, 22, 0)}<g transform="matrix(-1 0 0 1 40 0)"><path d="M5 25A16.5 16.5 0 0 0 29 34M35 15A16.5 16.5 0 0 0 11 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M27.5 28.5L35.5 31L29.5 38.5ZM12.5 11.5L4.5 9L10.5 1.5Z" fill="currentColor"/></g></svg>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${four(1.5, 16, 6.5)}${four(18, 9, 10.5)}<path d="M3.5 15L8 10L12.5 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
const GALLERY_ICON = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 11L20 4L28 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="5" y="11" width="30" height="25" rx="4" fill="#FFCB3A" stroke="#2A3350" stroke-width="2"/>
  <rect x="9.5" y="15.5" width="21" height="16" fill="#fff" stroke="#2A3350" stroke-width="1.6"/><path d="M20 23.5C16 23.5 13 21 12.5 17.5C17 18 20 20 20 23.5C20 20 23 18 27.5 17.5C27 21 24 23.5 20 23.5C24 23.5 27 26 27.5 29.5C23 29 20 27 20 23.5C20 27 17 29 12.5 29.5C13 26 16 23.5 20 23.5Z" fill="#3F8FE0"/></svg>`;
function renderLevels() {
  rankedSizes(E.sizes, LEVELS, G ? G.n : 1, (x) => levelIcon(x.n), (x) => tr(x.label), (n) => {
    store.set('level', n);
    openLevel(n);
    renderLevels();
    speakSoon();
  });
}
function words() {
  E.paints.setAttribute('aria-label', tr(W.paints));
  E.pots.forEach((el, i) => el.setAttribute('aria-label', tr(PAINTS[i].name)));
  E.big.setAttribute('aria-label', tr(W.tile));
  E.wall.setAttribute('aria-label', tr(W.wall));
  E.model.setAttribute('aria-label', tr(W.model));
  E.closeBtn.setAttribute('aria-label', tr(W.close));
  E.galleryBtn.setAttribute('aria-label', tr(W.walls));
  E.galleryBtn.title = tr(W.walls);
  if (G) renderLevels();
}

const S = '#game-azulejo-wall';
addGame({
  id: 'azulejo-wall',
  name: W.name,
  tile: { color: '#FFE9CC', art: HUB_TILE },
  css: `
${S} .az-wall, ${S} .az-big, ${S} .az-paints, ${S} .az-model { position: absolute; left: 0; top: 0; box-sizing: border-box; }
${S} .az-wall { padding: 10px; border-radius: 16px; background: #F3EBDD; box-shadow: 0 0 0 4px var(--card), var(--shadow); overflow: hidden; }
${S} .az-wall.az-turning { box-shadow: 0 0 0 5px var(--sun), var(--shadow); }
${S} .az-grid { display: grid; grid-template: repeat(${N}, 1fr) / repeat(${N}, 1fr); gap: 2px; width: 100%; height: 100%; }
${S} .az-cell { position: relative; min-width: 0; min-height: 0; }
${S} .az-cell::after { content: ""; position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 2px 2px rgba(255,255,255,.5), inset 0 -2px 2px rgba(30,41,68,.13); }
${S} .az-tile { width: 100%; height: 100%; transition: rotate .26s cubic-bezier(.3,1.35,.5,1); }
${S} .az-tile.az-still { transition: none; }
${S} .az-turning .az-cell { cursor: pointer; }
${S} .az-cell.is-down .az-tile { filter: brightness(1.06); }
${S} svg { display: block; }
${S} :is(.az-tile, .az-big, .az-model, .az-pic, .az-look) svg { width: 100%; height: 100%; overflow: hidden; }
${S} .az-line { pointer-events: none; }
${S} .az-shine { position: absolute; inset: 0; translate: -130% 0; pointer-events: none; background: linear-gradient(105deg, transparent 32%, rgba(255,255,255,.75) 50%, transparent 68%); }
${S} .az-big { border-radius: 12px; overflow: hidden; cursor: pointer; background: #F3EBDD; box-shadow: 0 0 0 5px var(--card), 0 0 0 7px var(--edge), var(--shadow); }
${S} .az-big .az-area { transition: fill .14s ease-out; }
${S} .az-big .az-area.is-down { opacity: .78; }
${S} .az-glaze { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(135deg, transparent 52%, rgba(255,255,255,.13) 52% 60%, transparent 60%); box-shadow: inset 0 3px 3px rgba(255,255,255,.55), inset 0 -4px 3px rgba(30,41,68,.14); }
${S} .az-paints { display: grid; grid-template-columns: repeat(var(--cols, 2), var(--ps, 60px)); gap: 10px; }
${S} .az-paint { appearance: none; border: 0; padding: 0; width: var(--ps, 60px); height: var(--ps, 60px); border-radius: 50%; cursor: pointer; background: var(--c);
  box-shadow: inset 0 0 0 1.5px var(--edge), 0 0 0 4px var(--card), inset 0 -5px 0 rgba(0,0,0,.12), var(--shadow); transition: scale .14s ease; -webkit-touch-callout: none; }
${S} .az-paint.is-down { scale: .92; }
${S} .az-paint[aria-checked="true"] { scale: 1.04; box-shadow: inset 0 0 0 1.5px var(--edge), 0 0 0 3px var(--card), 0 0 0 7px var(--ink), inset 0 -5px 0 rgba(0,0,0,.12); }
${S} .az-paint:focus-visible { outline: 3px solid var(--accent); outline-offset: 8px; }
${S} .az-model { padding: 9px; border-radius: 8px; background: #C98B4E; box-shadow: inset 0 0 0 2px rgba(42,51,80,.35), var(--shadow); }
${S} .az-model::before { content: ""; position: absolute; left: 50%; top: -20px; width: 60px; height: 20px; translate: -50% 0;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 20'%3E%3Cpath d='M4 20L30 6L56 20' fill='none' stroke='%238C6A45' stroke-width='3'/%3E%3Ccircle cx='30' cy='6' r='4.5' fill='%238A97AD'/%3E%3C/svg%3E") center / contain no-repeat; }
${S} .az-gallery { position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; background: var(--mat); }
${S} .az-top { flex: none; align-self: stretch; display: flex; justify-content: flex-end; padding: 6px 4px 10px; }
${S} .az-walls { margin: auto; display: grid; grid-template-columns: repeat(var(--n, 4), var(--s, 160px)); gap: 18px; }
${S} .az-pic, ${S} .az-look { appearance: none; border: 0; box-sizing: border-box; width: var(--s, 160px); height: var(--s, 160px); padding: 8px; border-radius: 10px; background: #C98B4E; cursor: pointer;
  box-shadow: inset 0 0 0 2px rgba(42,51,80,.35), var(--shadow); -webkit-touch-callout: none; }
${S} .az-look { margin: auto; padding: 14px; }
${S} .az-pic.is-down { scale: .96; }
${S} .az-gallery-btn svg { width: 38px; height: 38px; }
${S} .az-gallery-btn[aria-pressed="true"] { background: var(--sun); color: var(--on-sun); }
${S} .game-tools .size { padding: 4px 8px; }
@media (max-width: 800px) { ${S} .game-tools .sizes { gap: 7px; } ${S} .bar { gap: 9px; } ${S} .bar-title h2 { font-size: 24px; } }
@media (max-width: 600px) { ${S} .bar-title h2 { visibility: hidden; } ${S} .bar .lbl { display: none; } }
`,
  sounds: {
    // a brush on the tile, a note for the paint, and the wall answering, softly, a moment later
    azPaint: (m, t0, i, again) => {
      hiss(m, t0, { f: 1500, to: 3400, q: 1, vol: 0.05, dur: 0.12, rise: 0.03 });
      mallet(m, t0 + 0.02, penta(i % 10), again ? 0.06 : 0.14, 0.45);
      if (!again) [2, 4, 7].forEach((n, k) => bell(m, t0 + 0.09 + k * 0.05, penta((i % 10) + n), 0.022, 0.5));
    },
    // the same paint as on the wall to copy
    azMatch: (m, t0, a) => { mallet(m, t0, penta(5 + (a % 5)), 0.14, 0.4); bell(m, t0 + 0.09, penta(8 + (a % 5)), 0.06, 0.8); },
    // four tiles come loose and turn
    azLoose: (m, t0) => { for (let i = 0; i < 4; i++) { blip(m, t0 + i * 0.07, { type: 'triangle', f: 620 - i * 60, to: 420 - i * 40, vol: 0.08, dur: 0.09, rise: 0.003 }); hiss(m, t0 + i * 0.07, { f: 1400, to: 700, q: 1.2, vol: 0.05, dur: 0.09 }); } },
    // a tile turns a quarter: fired clay on clay
    azTurn: (m, t0) => { hiss(m, t0, { f: 900, to: 1900, q: 1.3, vol: 0.09, dur: 0.12, rise: 0.02 }); blip(m, t0 + 0.1, { type: 'triangle', f: 480, to: 380, vol: 0.09, dur: 0.06, rise: 0.002 }); },
    // and clicks into its place, a note higher each time
    azSet: (m, t0, n) => {
      hiss(m, t0, { f: 900, to: 1900, q: 1.3, vol: 0.07, dur: 0.1, rise: 0.02 });
      hiss(m, t0 + 0.13, { filter: 'highpass', f: 2600, vol: 0.13, dur: 0.035, rise: 0.001 });
      blip(m, t0 + 0.13, { f: 1500, to: 900, vol: 0.08, dur: 0.04, rise: 0.001 });
      bell(m, t0 + 0.17, penta(4 + n), 0.09, 0.9);
    },
    // the finished wall, tile by tile
    azRipple: (m, t0) => { for (let i = 0; i < 7; i++) { mallet(m, t0 + i * 0.085, penta(i + 1), 0.06, 0.4); bell(m, t0 + i * 0.085, penta(i + 6), 0.02, 0.6); } },
  },
  build(el) {
    E = { ...el, walls: [] };
    el.stage.insertAdjacentHTML('beforeend', `<div class="az-wall" role="img"><div class="az-grid">${'<div class="az-cell"><div class="az-tile"></div></div>'.repeat(N * N)}</div><i class="az-shine"></i></div>
      <div class="az-model" role="img" hidden></div><div class="az-big" role="img"></div>
      <div class="az-paints" role="radiogroup">${PAINTS.map((x) => `<button class="az-paint" type="button" role="radio" data-paint="${x.k}" style="--c:${x.c}"></button>`).join('')}</div>
      <div class="az-gallery" hidden><div class="az-top"><button class="btn icon az-close" type="button">${ICON.close}</button></div><div class="az-walls"></div><div class="az-look" hidden></div></div>`);
    const $s = (q) => el.stage.querySelector(q);
    E.wall = $s('.az-wall');
    E.shine = $s('.az-shine');
    E.cells = [...el.stage.querySelectorAll('.az-cell')].map((c, k) => { c.dataset.k = k; return { el: c, tile: c.firstChild, areas: [], turn: undefined }; });
    E.model = E.modelPic = $s('.az-model');
    E.big = $s('.az-big');
    E.paints = $s('.az-paints');
    E.pots = [...el.stage.querySelectorAll('.az-paint')];
    E.gallery = $s('.az-gallery');
    E.wallsRow = $s('.az-walls');
    E.lookPic = $s('.az-look');
    E.closeBtn = $s('.az-close');
    E.sizes = document.createElement('div');
    E.sizes.className = 'sizes';
    E.sizes.setAttribute('role', 'radiogroup');
    E.galleryBtn = document.createElement('button');
    E.galleryBtn.type = 'button';
    E.galleryBtn.className = 'btn icon az-gallery-btn';
    E.galleryBtn.setAttribute('aria-pressed', 'false');
    E.galleryBtn.innerHTML = GALLERY_ICON;
    E.galleryBtn.addEventListener('click', () => { if (E.gallery.hidden) openGallery(); else closeGallery(); });
    el.tools.append(E.sizes, E.galleryBtn);
    E.done = donePanel(el.tray, [
      { label: W.next, icon: 'arrow', primary: true, onClick: () => { bareTile(G.i + 1); speakSoon(); } },
      { label: W.again, icon: 'reset', onClick: () => bareTile(G.i) },
    ]);
    const kept = store.get('paint', 'c');
    pickPaint(paintAt(kept) >= 0 ? kept : 'c');
    words();
    onLang(words);
    const st = el.stage;
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('pointermove', onMove);
    st.addEventListener('pointerup', onUp);
    st.addEventListener('pointercancel', (e) => letGo(e.pointerId));
    st.addEventListener('lostpointercapture', (e) => letGo(e.pointerId));
    // a button pressed with a key or by a screen reader comes as a click with no finger
    st.addEventListener('click', (e) => { if (e.detail === 0 && G) { const on = under(e); if (on) act(on); } });
  },
  show() {
    showGalleryBtn();
    const n = store.get('level', 1);
    if (!G) openLevel(lvOf(n).n);
    else {
      // left in the middle of tiles coming loose or of the celebration: everything as it ends
      E.cells.forEach((_, k) => setTurn(k, false));
      layout();
      if (G.fresh) celebrate();
      else if (!G.won) armHint(8000);
    }
    renderLevels();
    speakSoon();
  },
  hide() {
    stopAll();
    letGoAll();
    closeGallery();
    if (G) clearTimeout(G.hintT);
  },
  layout,
  away() { letGoAll(); },   // every tap is saved as it's made
});
