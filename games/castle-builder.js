// games/castle-builder.js: Castle Builder. Toy blocks dragged from a tray build the castle on a picture card, seen from
// the side: blocks snap to a grid and rest on whatever is below (nothing topples), and a block dropped where it can't
// stand slides to the nearest place it can. When the castle matches, the princess walks in at the door and waves from
// the top. Levels: 4, outlines on the ground to fill; 5, copy the card; 6+, the card shows the castle upside down in
// the lake, or only how tall its towers are, with a star at the top, so she picks the blocks that make that height.
const store = gameStore('castle-builder');
let G = null;   // the game while it is open: its elements, the round and what's in flight

const COLS = 8, ROWS = 7;   // the building ground: columns across, rows up
const INK = '#2A3350';
// The blocks: size in cells (w x h), colour, and what can stand on them. A cap has a pointed top: nothing stands on
// it, except what it holds (a flag on a tower's cone).
const TYPES = {
  cube: { w: 1, h: 1, c: '#EF3E5C' },
  brick: { w: 2, h: 1, c: '#4BA6E6' },
  pillar: { w: 1, h: 2, c: '#FFD447' },
  arch: { w: 2, h: 1, c: '#57C15A' },
  door: { w: 1, h: 1, c: '#FFE1B0' },
  roof: { w: 2, h: 1, c: '#8E5CE6', cap: true },
  cone: { w: 1, h: 1, c: '#FF8FB1', cap: true, holds: ['flag'] },
  flag: { w: 1, h: 1, c: '#FF8A33', cap: true },
};
const ORDER = ['cube', 'brick', 'pillar', 'arch', 'door', 'roof', 'cone', 'flag'];
const FREE = ['cube', 'brick', 'pillar'];   // plain blocks: on a card that only shows heights, any of them will do
const STONE = '#C9D3E6';

// ---------- the castles: [type, column, row], rows counted up from the ground ----------
const P = (t, c, r) => [t, c, r];
const CASTLES = [
  // 4: three to five blocks, with their outlines on the ground
  { id: 'tower', set: 4, parts: [P('pillar', 0, 0), P('cone', 0, 2), P('flag', 0, 3)] },
  { id: 'gate', set: 4, parts: [P('arch', 0, 0), P('brick', 0, 1), P('roof', 0, 2)] },
  { id: 'cottage', set: 4, parts: [P('door', 0, 0), P('cube', 1, 0), P('roof', 0, 1)] },
  { id: 'twins', set: 4, parts: [P('pillar', 0, 0), P('pillar', 1, 0), P('cone', 0, 2), P('cone', 1, 2)] },
  { id: 'wall', set: 4, parts: [P('cube', 0, 0), P('door', 1, 0), P('cube', 2, 0), P('cone', 0, 1), P('cone', 2, 1)] },
  { id: 'lookout', set: 4, parts: [P('door', 0, 0), P('cube', 0, 1), P('cone', 0, 2), P('flag', 0, 3)] },
  { id: 'hall', set: 4, parts: [P('brick', 0, 0), P('brick', 0, 1), P('roof', 0, 2)] },
  { id: 'banners', set: 4, parts: [P('brick', 0, 0), P('flag', 0, 1), P('flag', 1, 1)] },
  // 5: five to eight blocks, copied from the card
  { id: 'gatehouse', set: 5, parts: [P('pillar', 0, 0), P('arch', 1, 0), P('pillar', 3, 0), P('brick', 1, 1), P('cone', 0, 2), P('cone', 3, 2), P('flag', 3, 3)] },
  { id: 'manor', set: 5, parts: [P('cube', 0, 0), P('door', 1, 0), P('cube', 2, 0), P('brick', 0, 1), P('cube', 2, 1), P('roof', 0, 2), P('cone', 2, 2)] },
  { id: 'two-towers', set: 5, parts: [P('pillar', 0, 0), P('door', 1, 0), P('pillar', 2, 0), P('cube', 1, 1), P('cone', 0, 2), P('cone', 2, 2), P('flag', 1, 2)] },
  { id: 'tall-tower', set: 5, parts: [P('door', 0, 0), P('pillar', 0, 1), P('cone', 0, 3), P('brick', 1, 0), P('roof', 1, 1)] },
  { id: 'keep', set: 5, parts: [P('brick', 0, 0), P('brick', 0, 1), P('cube', 0, 2), P('cube', 1, 2), P('cone', 0, 3), P('cone', 1, 3)] },
  { id: 'arches', set: 5, parts: [P('arch', 0, 0), P('arch', 2, 0), P('cube', 0, 1), P('brick', 1, 1), P('cube', 3, 1), P('roof', 1, 2), P('flag', 0, 2), P('flag', 3, 2)] },
  { id: 'cottage-tower', set: 5, parts: [P('door', 0, 0), P('cube', 1, 0), P('roof', 0, 1), P('pillar', 2, 0), P('cone', 2, 2), P('flag', 2, 3)] },
  { id: 'bridge', set: 5, parts: [P('cube', 0, 0), P('arch', 1, 0), P('cube', 3, 0), P('brick', 0, 1), P('brick', 2, 1), P('flag', 0, 2), P('flag', 3, 2)] },
  // 6+, in the lake: these and the ones above, upside down
  { id: 'palace', set: 6, parts: [P('pillar', 0, 0), P('arch', 1, 0), P('pillar', 3, 0), P('cube', 1, 1), P('cube', 2, 1), P('roof', 1, 2), P('cone', 0, 2), P('cone', 3, 2), P('flag', 0, 3), P('flag', 3, 3)] },
  { id: 'fortress', set: 6, parts: [P('pillar', 0, 0), P('door', 1, 0), P('cube', 2, 0), P('pillar', 3, 0), P('brick', 1, 1), P('cone', 0, 2), P('roof', 1, 2), P('cone', 3, 2), P('flag', 0, 3)] },
  { id: 'stairs', set: 6, parts: [P('cube', 0, 0), P('cube', 1, 0), P('cube', 1, 1), P('pillar', 2, 0), P('cube', 2, 2), P('cone', 0, 1), P('cone', 1, 2), P('cone', 2, 3), P('flag', 2, 4)] },
  // 6+, up to the star: only the doors, arches and roofs are shown; the plain blocks are one stone shape to build up
  { id: 'tall-twins', set: 'h', parts: [P('pillar', 0, 0), P('pillar', 0, 2), P('door', 1, 0), P('cube', 1, 1), P('pillar', 2, 0), P('pillar', 2, 2), P('cone', 0, 4), P('cone', 2, 4), P('flag', 1, 2)] },
  { id: 'big-tower', set: 'h', parts: [P('door', 0, 0), P('pillar', 0, 1), P('pillar', 0, 3), P('cone', 0, 5), P('arch', 1, 0), P('brick', 1, 1), P('roof', 1, 2)] },
  { id: 'three-towers', set: 'h', parts: [P('pillar', 0, 0), P('cube', 0, 2), P('cube', 1, 0), P('pillar', 2, 0), P('cube', 2, 2), P('cube', 3, 0), P('pillar', 4, 0), P('cube', 4, 2),
    P('cone', 0, 3), P('cone', 2, 3), P('cone', 4, 3), P('flag', 2, 4)] },
  { id: 'stair-towers', set: 'h', parts: [P('cube', 0, 0), P('pillar', 1, 0), P('pillar', 2, 0), P('cube', 2, 2), P('pillar', 3, 0), P('pillar', 3, 2), P('flag', 0, 1), P('cone', 1, 2), P('cone', 2, 3), P('cone', 3, 4)] },
];
CASTLES.forEach((k) => {
  k.parts = k.parts.map(([t, c, r]) => ({ t, c, r }));
  k.w = Math.max(...k.parts.map((p) => p.c + TYPES[p.t].w));
  k.h = Math.max(...k.parts.map((p) => p.r + TYPES[p.t].h));
});
const castleById = (id) => CASTLES.find((k) => k.id === id);
// Which castles each kind of round draws on, in turn.
const POOL = {
  ghost: CASTLES.filter((k) => k.set === 4),
  copy: CASTLES.filter((k) => k.set === 5),
  water: CASTLES.filter((k) => k.set === 6 || k.set === 5),
  height: CASTLES.filter((k) => k.set === 'h'),
};
const KINDS = { 4: ['ghost'], 5: ['copy'], 6: ['water', 'height'] };

const WORDS = {
  ghost: { en: 'Fill the shapes with blocks!', pt: 'Enche as formas com blocos!' },
  copy: { en: 'Build the castle on the card!', pt: 'Constrói o castelo do cartão!' },
  water: { en: 'The castle is in the lake, upside down. Build it the right way up!', pt: 'O castelo está no lago, de pernas para o ar. Constrói-o direito, com as torres para cima!' },
  height: { en: 'Build the towers up to the star!', pt: 'Constrói as torres até à estrela!' },
  done: { en: 'The princess moved in!', pt: 'A princesa já mora no castelo!' },
  next: { en: 'Another castle', pt: 'Outro castelo' },
  card: { en: 'The castle to build', pt: 'O castelo para construir' },
};
const LEVEL_NAMES = { 4: { en: 'Fill the shapes', pt: 'Encher as formas' }, 5: { en: 'Copy the card', pt: 'Copiar o cartão' }, 6: { en: 'The lake and the star', pt: 'O lago e a estrela' } };
const BLOCK_NAMES = {
  cube: { en: 'Cube', pt: 'Cubo' }, brick: { en: 'Long brick', pt: 'Tijolo comprido' }, pillar: { en: 'Tall block', pt: 'Bloco alto' }, arch: { en: 'Arch', pt: 'Arco' },
  door: { en: 'Door', pt: 'Porta' }, roof: { en: 'Roof', pt: 'Telhado' }, cone: { en: 'Tower roof', pt: 'Telhado da torre' }, flag: { en: 'Flag', pt: 'Bandeira' },
};
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];

// ---------- the grid: where blocks are, where one comes to rest ----------
function cellsOf(b) { const T = TYPES[b.t], out = []; for (let i = 0; i < T.w; i++) for (let j = 0; j < T.h; j++) out.push([b.c + i, b.r + j]); return out; }
function gridOf(blocks) { const g = new Map(); blocks.forEach((b) => cellsOf(b).forEach(([c, r]) => g.set(c + ',' + r, b))); return g; }
const topOf = (g, c) => { for (let k = ROWS - 1; k >= 0; k--) if (g.has(c + ',' + k)) return k + 1; return 0; };
// Where a block of type t let go over column c comes to rest, as { c, r }; null where it can't stand (off the ground,
// too high, or on a pointed top).
function restAt(blocks, t, c) {
  const T = TYPES[t];
  if (c < 0 || c + T.w > COLS) return null;
  const g = gridOf(blocks);
  let r = 0;
  for (let i = 0; i < T.w; i++) r = Math.max(r, topOf(g, c + i));
  if (r + T.h > ROWS) return null;
  if (r > 0) for (let i = 0; i < T.w; i++) { const s = g.get(c + i + ',' + (r - 1)); if (s && TYPES[s.t].cap && !(TYPES[s.t].holds || []).includes(t)) return null; }
  return { c, r };
}
// The nearest place it can stand, leaning to one side first (lean: 1 right, -1 left).
function landing(blocks, t, c, lean = 1) {
  for (let d = 0; d < COLS; d++) for (const s of d ? [c + d * lean, c - d * lean] : [c]) { const p = restAt(blocks, t, s); if (p) return p; }
  return null;
}
// Something rests on b: it can't be lifted until that's taken off.
const covered = (blocks, b) => { const g = gridOf(blocks), T = TYPES[b.t]; for (let i = 0; i < T.w; i++) if (g.has(b.c + i + ',' + (b.r + T.h))) return true; return false; };
// Blocks read back from storage, checked: each where it would rest when put down from the bottom up, or null.
function validBlocks(list) {
  if (!Array.isArray(list) || list.length > COLS * ROWS) return null;
  const out = [];
  const sorted = list.slice().sort((a, b) => (a && b ? a.r - b.r || a.c - b.c : 0));
  for (const b of sorted) {
    if (!b || typeof b !== 'object' || !TYPES[b.t] || !Number.isInteger(b.c) || !Number.isInteger(b.r)) return null;
    const p = restAt(out, b.t, b.c);
    if (!p || p.r !== b.r) return null;
    out.push({ t: b.t, c: b.c, r: b.r });
  }
  return out;
}

// ---------- matching her castle with the card ----------
// Each part must be there exactly, except on a card that shows heights, where the plain blocks are a shape of stone
// cells to fill with any plain blocks. dx: how far along the ground she built it.
const exactParts = (R) => R.castle.parts.filter((p) => R.kind !== 'height' || !FREE.includes(p.t));
function stoneCells(R) {
  const s = new Set();
  if (R.kind === 'height') R.castle.parts.filter((p) => FREE.includes(p.t)).forEach((p) => cellsOf(p).forEach(([c, r]) => s.add(c + ',' + r)));
  return s;
}
function scoreAt(R, dx) {
  const exact = exactParts(R), stone = stoneCells(R), hit = exact.map(() => false), wrong = [];
  let cells = 0;
  R.blocks.forEach((b) => {
    const i = exact.findIndex((p, k) => !hit[k] && p.t === b.t && p.c + dx === b.c && p.r === b.r);
    if (i >= 0) { hit[i] = true; return; }
    const cs = cellsOf(b);
    if (stone.size && FREE.includes(b.t) && cs.every(([c, r]) => stone.has(c - dx + ',' + r))) { cells += cs.length; return; }
    wrong.push(b);
  });
  const n = hit.filter(Boolean).length;
  return { dx, hit, cells, wrong, n, ok: n === exact.length && !wrong.length && cells === stone.size, score: n * 2 + cells - wrong.length * 2 };
}
const homeDx = (R) => Math.floor((COLS - R.castle.w) / 2);
// Where her castle lines up with the card best (on the easiest level, always on its outlines).
function bestMatch(R) {
  const home = homeDx(R);
  if (R.kind === 'ghost' || !R.blocks.length) return scoreAt(R, home);
  let best = null;
  for (let dx = -R.castle.w + 1; dx < COLS; dx++) {
    const s = scoreAt(R, dx);
    if (!best || s.score > best.score || (s.score === best.score && Math.abs(dx - home) < Math.abs(best.dx - home))) best = s;
  }
  return best;
}

// ---------- drawing ----------
function rrect(P, x, y, w, h, r) {
  P.moveTo(x + r, y); P.arcTo(x + w, y, x + w, y + h, r); P.arcTo(x + w, y + h, x, y + h, r); P.arcTo(x, y + h, x, y, r); P.arcTo(x, y, x + w, y, r); P.closePath();
  return P;
}
// A block's outline with its top left at (x, y), u px to a cell.
function blockPath(t, x, y, u) {
  const T = TYPES[t], i = Math.max(1, u * 0.035), w = T.w * u - 2 * i, h = T.h * u - 2 * i, X = x + i, Y = y + i, r = u * 0.1, P = new Path2D();
  if (t === 'arch') {
    const ra = u * 0.52, cx = X + w / 2;
    P.moveTo(X + r, Y); P.arcTo(X + w, Y, X + w, Y + h, r); P.lineTo(X + w, Y + h); P.lineTo(cx + ra, Y + h);
    P.arc(cx, Y + h, ra, 0, Math.PI, true); P.lineTo(X, Y + h); P.arcTo(X, Y, X + w, Y, r); P.closePath();
  } else if (t === 'roof' || t === 'cone') {
    P.moveTo(X, Y + h); P.lineTo(X + w / 2, Y + (t === 'cone' ? 0 : h * 0.06)); P.lineTo(X + w, Y + h); P.closePath();
  } else if (t === 'flag') {
    const px = X + w / 2;
    rrect(P, px - u * 0.045, Y + u * 0.1, u * 0.09, h - u * 0.1, u * 0.04);
  } else rrect(P, X, Y, w, h, r);
  return P;
}
// One block, its top left at (x, y). how: { ghost: dashed and see-through, glow: lit up on the card, alpha }.
function drawBlock(c, t, x, y, u, how = {}) {
  const T = TYPES[t], lw = Math.max(1.4, Math.min(3, u * 0.034)), P = blockPath(t, x, y, u);
  c.save();
  c.lineJoin = c.lineCap = 'round';
  if (how.alpha !== undefined) c.globalAlpha = how.alpha;
  if (how.ghost) {
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.fill(P);
    c.fillStyle = T.c + '66';
    c.fill(P);
    c.setLineDash([u * 0.12, u * 0.09]);
    c.strokeStyle = 'rgba(42,51,80,.7)';
    c.lineWidth = Math.max(2, u * 0.035);
    c.stroke(P);
    if (t === 'flag') { c.fillStyle = T.c + '66'; c.fill(pennant(x, y, u)); c.stroke(pennant(x, y, u)); }
    c.restore();
    return;
  }
  if (how.glow) { c.shadowColor = 'rgba(255,200,61,.95)'; c.shadowBlur = u * 0.45; }
  c.fillStyle = t === 'flag' ? '#DCE4F2' : T.c;
  c.fill(P);
  c.shadowBlur = 0;
  c.strokeStyle = INK;
  c.lineWidth = lw;
  c.stroke(P);
  const w = T.w * u, h = T.h * u;
  c.save();
  c.clip(P);
  if (t === 'flag') {
    // nothing more inside the pole
  } else if (t === 'roof' || t === 'cone') {
    // tiles: two bands across, a shade darker
    c.strokeStyle = 'rgba(42,51,80,.22)';
    c.lineWidth = lw;
    [0.45, 0.75].forEach((k) => { c.beginPath(); c.moveTo(x, y + h * k); c.lineTo(x + w, y + h * k); c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath(); c.moveTo(x + w / 2 - u * 0.05, y + h * 0.2); c.lineTo(x + w * 0.5 - u * 0.2, y + h * 0.62); c.lineTo(x + w * 0.5 - u * 0.12, y + h * 0.62); c.closePath(); c.fill();
  } else {
    // a little shine along the top left
    c.fillStyle = 'rgba(255,255,255,.42)';
    c.fill(rrect(new Path2D(), x + u * 0.14, y + u * 0.13, Math.min(w * 0.42, u * 0.5), u * 0.1, u * 0.05));
    if (t === 'pillar') c.fill(rrect(new Path2D(), x + u * 0.14, y + u * 0.3, u * 0.1, Math.min(h * 0.4, u * 0.6), u * 0.05));
    c.fillStyle = 'rgba(42,51,80,.12)';
    c.fillRect(x, y + h - u * 0.12, w, u * 0.12);
  }
  c.restore();
  if (t === 'door') {
    // an arched wooden door
    const D = new Path2D(), dx0 = x + u * 0.27, dw = u * 0.46, top = y + u * 0.34, bot = y + h - Math.max(1, u * 0.035);
    D.moveTo(dx0, bot); D.lineTo(dx0, top + dw / 2); D.arc(dx0 + dw / 2, top + dw / 2, dw / 2, Math.PI, 0); D.lineTo(dx0 + dw, bot); D.closePath();
    c.fillStyle = '#A0673B'; c.fill(D); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(D);
    c.strokeStyle = 'rgba(42,51,80,.35)'; c.lineWidth = lw * 0.7;
    c.beginPath(); c.moveTo(dx0 + dw / 2, top + u * 0.02); c.lineTo(dx0 + dw / 2, bot); c.stroke();
    c.fillStyle = '#FFD447'; c.beginPath(); c.arc(dx0 + dw * 0.72, top + dw * 0.95, Math.max(1.5, u * 0.035), 0, Math.PI * 2); c.fill();
  }
  if (t === 'flag') {
    const F = pennant(x, y, u);
    c.fillStyle = T.c; c.fill(F); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(F);
    c.fillStyle = '#FFD447'; c.beginPath(); c.arc(x + w / 2, y + u * 0.1, u * 0.07, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.restore();
}
const pennant = (x, y, u) => { const F = new Path2D(), px = x + u * 0.54; F.moveTo(px, y + u * 0.16); F.lineTo(x + u * 0.94, y + u * 0.32); F.lineTo(px, y + u * 0.5); F.closePath(); return F; };
// Plain stone cells as one shape, with its outer edge inked (a card that shows heights).
function drawStone(c, cells, x0, y0, u) {
  const lw = Math.max(1.4, Math.min(3, u * 0.034)), at = ([cc, r]) => [x0 + cc * u, y0 - (r + 1) * u];
  c.save();
  c.fillStyle = STONE;
  cells.forEach((k) => { const [x, y] = at(k.split(',').map(Number)); c.fillRect(x, y, u + 0.5, u + 0.5); });
  c.strokeStyle = 'rgba(42,51,80,.18)';
  c.lineWidth = lw * 0.7;
  cells.forEach((k) => {
    const [cc, r] = k.split(',').map(Number), [x, y] = at([cc, r]);
    c.beginPath(); c.moveTo(x + u * 0.15, y + u * 0.5); c.lineTo(x + u * 0.85, y + u * 0.5); c.moveTo(x + u * (r % 2 ? 0.35 : 0.65), y + u * 0.5); c.lineTo(x + u * (r % 2 ? 0.35 : 0.65), y + u); c.stroke();
  });
  c.strokeStyle = INK;
  c.lineWidth = lw;
  c.lineCap = 'round';
  cells.forEach((k) => {
    const [cc, r] = k.split(',').map(Number), [x, y] = at([cc, r]), has = (a, b) => cells.has(a + ',' + b);
    c.beginPath();
    if (!has(cc, r + 1)) { c.moveTo(x, y); c.lineTo(x + u, y); }
    if (!has(cc, r - 1) && r > 0) { c.moveTo(x, y + u); c.lineTo(x + u, y + u); }
    if (!has(cc - 1, r)) { c.moveTo(x, y); c.lineTo(x, y + u); }
    if (!has(cc + 1, r)) { c.moveTo(x + u, y); c.lineTo(x + u, y + u); }
    c.stroke();
  });
  c.restore();
}
function drawStar(c, x, y, R) {
  c.save();
  c.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? R * 0.48 : R; c[k ? 'lineTo' : 'moveTo'](x + d * Math.cos(a), y + d * Math.sin(a)); }
  c.closePath();
  c.fillStyle = '#FFD447'; c.fill();
  c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * 0.14); c.lineJoin = 'round'; c.stroke();
  c.restore();
}
// The height a card's stone reaches: the top of its tallest plain column.
const starRow = (R) => { let h = 0; stoneCells(R).forEach((k) => { h = Math.max(h, +k.split(',')[1] + 1); }); return h; };

// ---------- the card: the castle to build, small, on a sky, or upside down in the lake ----------
function drawCard() {
  const E = G.el, R = G.R, L = G.L;
  if (!L) return;
  const cw = L.card.w, ch = L.card.h, c = fitCanvas(E.cardCv, cw, ch), k = R.castle, water = R.kind === 'water';
  c.clearRect(0, 0, cw, ch);
  const pad = Math.max(10, cw * 0.06), gh = Math.max(8, ch * 0.09);
  // the castle's cell size on the card, with room for the princess's flag
  const u = Math.max(6, Math.min((cw - 2 * pad) / Math.max(3, k.w), (ch - 2 * pad - gh) / Math.max(3, k.h + 0.3)));
  const x0 = (cw - k.w * u) / 2;
  const m = bestMatch(R), exact = exactParts(R);
  c.save();
  c.beginPath(); c.roundRect(0, 0, cw, ch, 14); c.clip();
  if (water) {
    // a grassy bank along the top, then the lake with the castle upside down in it
    const bank = ch * 0.16;
    let g = c.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#7FC8F5'); g.addColorStop(1, '#3E8ED6');
    c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    c.fillStyle = '#8FD36A'; c.fillRect(0, 0, cw, bank);
    c.fillStyle = '#6DBE4E'; c.fillRect(0, bank - 4, cw, 4);
    const top = bank;
    const uu = Math.min(u, (ch - bank - pad * 0.6) / Math.max(3, k.h));
    const xx = (cw - k.w * uu) / 2;
    c.save();
    c.translate(0, top);
    c.scale(1, -1);
    // in flipped space, the ground line is y = 0 and the castle grows to negative y (downwards on the card)
    c.globalAlpha = 0.88;
    k.parts.forEach((p) => drawBlock(c, p.t, xx + p.c * uu, -(p.r + TYPES[p.t].h) * uu, uu, { glow: m.hit[exact.indexOf(p)] }));
    c.restore();
    // the water over it: a blue tint and ripples
    c.fillStyle = 'rgba(62,142,214,.22)';
    c.fillRect(0, top, cw, ch - top);
    c.strokeStyle = 'rgba(255,255,255,.75)';
    c.lineWidth = Math.max(1.5, uu * 0.06);
    c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const y = top + (ch - top) * (0.18 + i * 0.18), x = cw * (0.12 + ((i * 0.37) % 0.6));
      c.beginPath();
      for (let s = 0; s <= 12; s++) { const X = x + s * cw * 0.025, Y = y + Math.sin(s * 1.3) * uu * 0.06; c[s ? 'lineTo' : 'moveTo'](X, Y); }
      c.stroke();
    }
  } else {
    let g = c.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#BDE6FF'); g.addColorStop(1, '#EAF8FF');
    c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    const gy = ch - gh;
    c.fillStyle = '#8FD36A'; c.fillRect(0, gy, cw, gh);
    c.fillStyle = '#6DBE4E'; c.fillRect(0, gy, cw, 3);
    if (R.kind === 'height') {
      const st = stoneCells(R);
      drawStone(c, st, x0, gy, u);
      const sr = starRow(R);
      c.save();
      c.setLineDash([u * 0.18, u * 0.14]);
      c.strokeStyle = 'rgba(214,140,0,.9)'; c.lineWidth = Math.max(1.5, u * 0.06);
      c.beginPath(); c.moveTo(pad * 0.5, gy - sr * u); c.lineTo(cw - pad * 0.5 - u * 0.5, gy - sr * u); c.stroke();
      c.restore();
      drawStar(c, cw - pad * 0.5 - u * 0.3, gy - sr * u, Math.max(6, u * 0.32));
    }
    exact.forEach((p, i) => drawBlock(c, p.t, x0 + p.c * u, gy - (p.r + TYPES[p.t].h) * u, u, { glow: m.hit[i] }));
  }
  c.restore();
  E.card.dataset.kind = R.kind;
}

// ---------- the board: sky, ground, and on the easiest level the outlines to fill ----------
function drawBoard() {
  const E = G.el, R = G.R, L = G.L;
  if (!L) return;
  const { bw, bh, u, gy, x0 } = L.board, c = fitCanvas(E.board, bw, bh);
  c.clearRect(0, 0, bw, bh);
  c.save();
  c.beginPath(); c.roundRect(0, 0, bw, bh, 22); c.clip();
  const g = c.createLinearGradient(0, 0, 0, gy);
  g.addColorStop(0, '#A9DDFB'); g.addColorStop(1, '#E4F5FF');
  c.fillStyle = g; c.fillRect(0, 0, bw, gy);
  // two soft clouds, high up, and far hills along the ground
  c.fillStyle = 'rgba(255,255,255,.85)';
  [[0.18, 0.09, 1], [0.72, 0.14, 0.8]].forEach(([fx, fy, s]) => {
    const x = bw * fx, y = bh * fy, r = u * 0.32 * s, P = new Path2D();
    P.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); P.arc(x + r * 1.1, y - r * 0.4, r * 1.25, Math.PI * 1.1, Math.PI * 1.9); P.arc(x + r * 2.3, y, r, Math.PI * 1.5, Math.PI / 2); P.closePath();
    c.fill(P);
  });
  c.fillStyle = '#CBEBC0';
  c.beginPath(); c.moveTo(0, gy);
  for (let k = 0; k <= 24; k++) { const x = (bw * k) / 24; c.lineTo(x, gy - u * (0.55 + 0.35 * Math.sin(k * 0.7 + 1) + 0.2 * Math.sin(k * 1.9))); }
  c.lineTo(bw, gy); c.closePath(); c.fill();
  // the ground, with a mark under each column
  c.fillStyle = '#8FD36A'; c.fillRect(0, gy, bw, bh - gy);
  c.fillStyle = '#6DBE4E'; c.fillRect(0, gy, bw, Math.max(3, u * 0.05));
  c.fillStyle = 'rgba(255,255,255,.4)';
  for (let k = 0; k < COLS; k++) c.fill(rrect(new Path2D(), x0 + k * u + u * 0.3, gy + (bh - gy) * 0.42, u * 0.4, Math.max(4, u * 0.08), u * 0.04));
  c.restore();
  if (R.kind === 'ghost' && !R.won) {
    const dx = homeDx(R), have = new Set(R.blocks.map((b) => b.t + b.c + ',' + b.r));
    R.castle.parts.forEach((p) => { if (!have.has(p.t + (p.c + dx) + ',' + p.r)) drawBlock(c, p.t, x0 + (p.c + dx) * u, gy - (p.r + TYPES[p.t].h) * u, u, { ghost: true }); });
  }
  if (R.kind === 'height' && !R.won) {
    const y = gy - starRow(R) * u;
    c.save();
    c.setLineDash([u * 0.16, u * 0.12]);
    c.strokeStyle = 'rgba(214,140,0,.85)'; c.lineWidth = Math.max(2, u * 0.04);
    c.beginPath(); c.moveTo(u * 0.2, y); c.lineTo(bw - u * 0.6, y); c.stroke();
    c.restore();
    drawStar(c, bw - u * 0.34, y, u * 0.26);
  }
}

// ---------- the level buttons: outlines to fill, a card to copy, the lake ----------
const INK2 = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`;
const LEVEL_ICON = {
  4: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="20" width="13" height="16" rx="2" fill="#EF3E5C" ${INK2}/>
    <rect x="21" y="8" width="13" height="28" rx="2" fill="#FFD44755" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 2.4"/></svg>`,
  5: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="4" width="34" height="32" rx="5" fill="#fff" ${INK2}/>
    <rect x="9" y="17" width="7" height="14" fill="#FFD447" ${INK2}/><rect x="24" y="17" width="7" height="14" fill="#FFD447" ${INK2}/><rect x="16" y="23" width="8" height="8" fill="#EF3E5C" ${INK2}/>
    <path d="M9 17l3.5-7 3.5 7zM24 17l3.5-7 3.5 7z" fill="#FF8FB1" ${INK2}/></svg>`,
  6: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="21" width="36" height="17" rx="3" fill="#7FC8F5"/>
    <rect x="13" y="9" width="7" height="12" fill="#FFD447" ${INK2}/><path d="M13 9l3.5-6 3.5 6z" fill="#FF8FB1" ${INK2}/><rect x="20" y="14" width="8" height="7" fill="#EF3E5C" ${INK2}/>
    <g opacity=".6"><rect x="13" y="21" width="7" height="12" fill="#FFD447" ${INK2}/><path d="M13 33l3.5 6 3.5-6z" fill="#FF8FB1" ${INK2}/><rect x="20" y="21" width="8" height="7" fill="#EF3E5C" ${INK2}/></g>
    <path d="M30 8l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.1 1.7.6-3.5-2.6-2.5 3.6-.5z" fill="#FFD447" ${INK2}/></svg>`,
};
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M38 84h44v24H74a14 14 0 0 0-28 0H38z" fill="#57C15A" ${INKLINE}/>
  <rect x="38" y="60" width="44" height="24" rx="2.5" fill="#4BA6E6" ${INKLINE}/>
  <rect x="12" y="56" width="26" height="52" rx="2.5" fill="#FFD447" ${INKLINE}/>
  <rect x="82" y="56" width="26" height="52" rx="2.5" fill="#FFD447" ${INKLINE}/>
  <path d="M12 56L25 26l13 30zM82 56l13-30 13 30z" fill="#FF8FB1" ${INKLINE}/>
  <path d="M95 26V8" fill="none" ${INKLINE}/><path d="M96.5 9l17 5.5-17 5.5z" fill="#FF8A33" ${INKLINE}/>
  <path d="M17 62h8M87 62h8M43 66h12" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>
</svg>`;

// ---------- saved state, checked: it may be missing or junk ----------
// round: { v: 1, level, kind, castle (its id), blocks: [{ t, c, r }], won }
function loadRound(level) {
  const x = store.get('round', null);
  if (!x || typeof x !== 'object' || x.v !== 1 || x.level !== level || !KINDS[level].includes(x.kind)) return null;
  const k = castleById(x.castle);
  if (!k || !POOL[x.kind].includes(k)) return null;
  const blocks = validBlocks(x.blocks);
  if (!blocks) return null;
  const R = { v: 1, level, kind: x.kind, castle: k, blocks, won: false };
  if (R.kind === 'ghost') { const dx = homeDx(R); if (!blocks.every((b) => k.parts.some((p) => p.t === b.t && p.c + dx === b.c && p.r === b.r))) return null; }
  R.won = x.won === true && bestMatch(R).ok;
  return R;
}
function save() {
  if (!G || !G.R) return;
  const R = G.R;
  store.set('round', { v: 1, level: R.level, kind: R.kind, castle: R.castle.id, blocks: R.blocks.map((b) => ({ t: b.t, c: b.c, r: b.r })), won: R.won });
}
const levelNow = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
// The next castle for a level: each kind's castles in turn; at 6+ the lake and the star take turns.
function newRound(level, want) {
  let n = store.get('count', null);
  n = n && typeof n === 'object' && !Array.isArray(n) ? n : {};
  const i = Number.isInteger(n[level]) && n[level] >= 0 && n[level] < 1e6 ? n[level] : 0;
  n[level] = i + 1;
  store.set('count', n);
  const kinds = KINDS[level];
  let kind = kinds[i % kinds.length], k;
  if (want) { kind = kinds.find((q) => POOL[q].includes(want)) || kind; k = POOL[kind].includes(want) ? want : null; }
  if (!k) { const pool = POOL[kind]; k = pool[Math.floor(i / kinds.length) % pool.length]; }
  return { v: 1, level, kind, castle: k, blocks: [], won: false };
}

// ---------- timers, all stopped on the way out ----------
function later(ms, fn) { const t = setTimeout(() => { G.timers.delete(t); if (G.on) fn(); }, ms); G.timers.add(t); return t; }
function stopTimers() { G.timers.forEach(clearTimeout); G.timers.clear(); clearTimeout(G.hintT); }
function anim(el, frames, opts) {
  if (REDUCED || !el) return null;
  try { const a = el.animate(frames, opts); G.anims.add(a); const off = () => G.anims.delete(a); a.addEventListener('finish', off); a.addEventListener('cancel', off); return a; } catch (e) { return null; }
}
function stopAnims() {
  G.anims.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
  G.anims.clear();
  G.el.glow.hidden = true;   // cut short, it would stay lit, like a block that's there
}

// ---------- a round ----------
function begin(R, fresh) {
  const E = G.el;
  endDrag(null);
  stopTimers();
  stopAnims();
  hideHand();
  G.R = R;
  G.show = null;
  G.blockEls.forEach((el) => { el.width = el.height = 0; el.remove(); });
  G.blockEls = new Map();
  R.blocks.forEach((b) => G.blockEls.set(b, makeBlockEl(b)));
  E.princess.hidden = true;
  E.done.hide();
  E.stage.dataset.level = R.level;
  E.stage.dataset.kind = R.kind;
  E.stage.dataset.castle = R.castle.id;
  E.stage.dataset.won = R.won ? '1' : '0';
  renderBins();
  save();
  G.L = null;
  layout();
  if (R.won) { showMovedIn(false); return; }
  if (fresh) {
    later(450, () => say(WORDS[R.kind]));
    if (R.kind === 'ghost' && !store.get('built', 0) && !G.demoed) { G.demoed = true; later(1600, () => hint(true)); }
  }
  armHint();
}
function makeBlockEl(b) {
  const el = document.createElement('canvas');
  el.className = 'cb-block';
  el.dataset.type = b.t;
  el.dataset.col = b.c;
  el.dataset.row = b.r;
  G.el.blocks.append(el);
  return el;
}
// The tray: one bin for each kind of block the round needs (on the easiest level) or all of them.
function renderBins() {
  const E = G.el, R = G.R;
  const types = R.kind === 'ghost' ? ORDER.filter((t) => R.castle.parts.some((p) => p.t === t)) : ORDER.slice();
  E.bins.textContent = '';
  G.bins = types.map((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cb-bin';
    b.dataset.type = t;
    b.setAttribute('aria-label', tr(BLOCK_NAMES[t]));
    const cv = document.createElement('canvas');
    b.append(cv);
    E.bins.append(b);
    return { t, el: b, cv, size: 0 };
  });
}

// ---------- laying it out ----------
function layout() {
  if (!G || !G.R || !G.on) return;
  const E = G.el, W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 120 || H < 120) return;
  if (G.drag) endDrag(null);
  const R = G.R, tall = H >= W * 0.95, pad = Math.round(Math.max(10, Math.min(16, W * 0.016))), gap = pad;
  const nb = G.bins.length, binsOn = !R.won;
  let card, bins, area;
  if (tall) {
    const cardH = Math.round(Math.max(130, Math.min(240, H * 0.2))), cardW = Math.round(Math.min(W - 2 * pad, cardH * 1.45));
    const bs = binsOn ? Math.round(Math.max(64, Math.min(104, (W - 2 * pad - (nb - 1) * 8) / nb))) : 0;
    card = { x: Math.round((W - cardW) / 2), y: pad, w: cardW, h: cardH };
    bins = { x: pad, y: H - pad - bs, w: W - 2 * pad, h: bs, cols: nb, s: bs };
    area = { x: pad, y: card.y + cardH + gap, w: W - 2 * pad, h: H - (card.y + cardH + gap) - (binsOn ? bs + gap + pad : pad) };
  } else {
    const colW = Math.round(Math.max(210, Math.min(340, W * 0.27)));
    const cardH = Math.round(Math.min(colW * 0.8, H * 0.36));
    card = { x: pad, y: pad, w: colW, h: cardH };
    const cols = 2, rows = Math.ceil(nb / cols), room = H - pad - (cardH + gap + pad);
    const bs = binsOn ? Math.round(Math.max(60, Math.min(104, (colW - 8) / cols, (room - (rows - 1) * 8) / rows))) : 0;
    bins = { x: pad + (colW - (cols * bs + (cols - 1) * 8)) / 2, y: card.y + cardH + gap + Math.max(0, (room - rows * bs - (rows - 1) * 8) / 2), w: colW, h: room, cols, s: bs };
    area = { x: pad + colW + gap, y: pad, w: W - colW - gap - 2 * pad, h: H - 2 * pad };
  }
  // the board: COLS x ROWS cells and a strip of ground, as big as fits
  const u = Math.floor(Math.max(30, Math.min(area.w / COLS, area.h / (ROWS + 0.8), 120)));
  const bw = Math.min(area.w, Math.round(COLS * u + u * 0.6)), bh = Math.round(ROWS * u + u * 0.5 + u * 0.3);
  const bx = Math.round(area.x + (area.w - bw) / 2), by = Math.round(area.y + Math.max(0, (area.h - bh) / 2));
  const L = G.L = { W, H, tall, card, bins, board: { bx, by, bw, bh, u, gy: bh - Math.round(u * 0.5), x0: Math.round((bw - COLS * u) / 2) } };
  // the stage's own grid: where column 0's left edge and the ground are, and the cell size, for tests and hints
  L.X0 = bx + L.board.x0;
  L.GY = by + L.board.gy;
  E.stage.dataset.board = `${L.X0},${L.GY},${u}`;
  E.stage.dataset.target = JSON.stringify(R.castle.parts.map((p) => ({ t: p.t, c: p.c + homeDx(R), r: p.r })));
  Object.assign(E.card.style, { width: card.w + 'px', height: card.h + 'px', translate: `${card.x}px ${card.y}px` });
  E.board.style.translate = `${bx}px ${by}px`;
  drawBoard();
  drawCard();
  E.bins.hidden = !binsOn;
  G.bins.forEach((b, i) => {
    const s = bins.s, col = i % bins.cols, row = Math.floor(i / bins.cols);
    const x = tall ? bins.x + (bins.w - (nb * s + (nb - 1) * 8)) / 2 + i * (s + 8) : bins.x + col * (s + 8), y = tall ? bins.y : bins.y + row * (s + 8);
    Object.assign(b.el.style, { width: s + 'px', height: s + 'px', translate: `${Math.round(x)}px ${Math.round(y)}px` });
    b.x = x + s / 2; b.y = y + s / 2; b.s = s;
    if (b.size !== s) {
      b.size = s;
      const T = TYPES[b.t], k = (s * 0.72) / Math.max(T.w, T.h, 1.25), c = fitCanvas(b.cv, s, s);
      c.clearRect(0, 0, s, s);
      drawBlock(c, b.t, (s - T.w * k) / 2, (s - T.h * k) / 2, k);
    }
  });
  G.blockEls.forEach((el, b) => placeBlockEl(el, b));
  if (G.R.won) { placePrincess(); if (G.show && G.show.step < 3) finishShow(); }
  E.preview.hidden = true;
}
// A block's place on the stage, in px: its top left.
const blockXY = (b) => [G.L.X0 + b.c * G.L.board.u, G.L.GY - (b.r + TYPES[b.t].h) * G.L.board.u];
function paintBlockEl(el, t, u) {
  const T = TYPES[t];
  if (el.dataset.u === String(u) && el.dataset.type === t) return;
  el.dataset.u = u;
  el.dataset.type = t;
  const c = fitCanvas(el, T.w * u, T.h * u);
  c.clearRect(0, 0, T.w * u, T.h * u);
  drawBlock(c, t, 0, 0, u);
}
function placeBlockEl(el, b) {
  paintBlockEl(el, b.t, G.L.board.u);
  const [x, y] = blockXY(b);
  el.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
  el.dataset.col = b.c;
  el.dataset.row = b.r;
}

// ---------- dragging blocks ----------
const stagePt = (e) => { const r = G.el.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
function binAt(pt) {
  for (const b of G.bins) if (Math.abs(pt.x - b.x) <= b.s / 2 + 4 && Math.abs(pt.y - b.y) <= b.s / 2 + 4) return b;
  return null;
}
// The block on the board under a finger (top ones first), with a little slack round it.
function blockAt(pt, slack = 6) {
  const u = G.L.board.u;
  const list = G.R.blocks.slice().sort((a, b) => b.r - a.r);
  for (const b of list) {
    const [x, y] = blockXY(b), T = TYPES[b.t];
    if (pt.x >= x - slack && pt.x <= x + T.w * u + slack && pt.y >= y - slack && pt.y <= y + T.h * u + slack) return b;
  }
  return null;
}
function onDown(e) {
  if (!G || !G.on || !G.R || !G.L || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (G.drag && e.isPrimary) endDrag(null);   // a new touch: the old finger's lift got lost
  if (G.drag) return;
  const pt = stagePt(e);
  poke();
  if (G.R.won) { if (!G.el.princess.hidden && hits(G.el.princess, e)) wave(); return; }
  if (hits(G.el.card, e)) { anim(G.el.card, [{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], { duration: 300, easing: 'ease-out' }); sfx.pick(4); say(WORDS[G.R.kind]); return; }
  const bin = binAt(pt);
  let b = null;
  if (!bin) {
    b = blockAt(pt);
    if (!b) return;
    // on the easiest level a block in its outline stays; anywhere else, a block with something on it can't come out
    if (G.R.kind === 'ghost' || covered(G.R.blocks, b)) { wiggle(G.blockEls.get(b)); return; }
  }
  e.preventDefault();
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  hideHand();
  const u = G.L.board.u, t = bin ? bin.t : b.t, T = TYPES[t];
  const el = document.createElement('canvas');
  el.className = 'cb-block cb-held';
  paintBlockEl(el, t, u);
  G.el.stage.append(el);
  let ox, oy;
  if (b) {
    // lifted off the castle: it stays under the finger where she took it
    const [x, y] = blockXY(b);
    ox = x - pt.x; oy = y - pt.y;
    G.R.blocks.splice(G.R.blocks.indexOf(b), 1);
    const old = G.blockEls.get(b);
    G.blockEls.delete(b);
    old.width = old.height = 0;
    old.remove();
  } else {
    // out of the tray: held just above the fingertip, so she can see it and where it will land
    ox = -(T.w * u) / 2; oy = -T.h * u - u * 0.15;
    anim(bin.el, [{ scale: 1 }, { scale: 0.9 }, { scale: 1 }], { duration: 200 });
  }
  G.drag = { id: e.pointerId, t, el, ox, oy, from: b, x: pt.x + ox, y: pt.y + oy, sx: pt.x, sy: pt.y, moved: false };
  moveHeld(pt);
  sfx.lift();
}
const hits = (el, e) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
function onMove(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  moveHeld(stagePt(e));
}
function moveHeld(pt) {
  const d = G.drag;
  if (Math.hypot(pt.x - d.sx, pt.y - d.sy) > 8) d.moved = true;
  d.x = pt.x + d.ox;
  d.y = pt.y + d.oy;
  d.el.style.translate = `${Math.round(d.x)}px ${Math.round(d.y)}px`;
  d.spot = spotFor(d);
  const P = G.el.preview;
  if (!d.spot) { P.hidden = true; return; }
  paintBlockEl(P, d.t, G.L.board.u);
  const [x, y] = blockXY({ t: d.t, ...d.spot });
  P.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
  P.hidden = false;
}
// Where the held block would go if let go now: { c, r }, or null (back to the tray).
function spotFor(d) {
  const L = G.L, u = L.board.u, T = TYPES[d.t], R = G.R;
  const cx = d.x + (T.w * u) / 2, bottom = d.y + T.h * u;
  const over = cx > L.X0 - u * 0.6 && cx < L.X0 + COLS * u + u * 0.6 && bottom < L.GY + u * 0.6 && bottom > L.board.by - u * 0.5 + T.h * u * 0.5;
  if (!over) return null;
  const f = (d.x - L.X0) / u, c = Math.max(0, Math.min(COLS - T.w, Math.round(f)));
  if (R.kind !== 'ghost') return landing(R.blocks, d.t, c, f > c ? 1 : -1);
  // the easiest level: only into an outline of its own shape that can be filled now, the nearest within reach
  const dx = homeDx(R), row = (L.GY - bottom) / u;
  let best = null, bd = Infinity;
  R.castle.parts.forEach((p) => {
    if (p.t !== d.t || R.blocks.some((b) => b.t === p.t && b.c === p.c + dx && b.r === p.r)) return;
    const at = restAt(R.blocks, p.t, p.c + dx);
    if (!at || at.r !== p.r) return;
    const dist = Math.hypot(p.c + dx - f, Math.max(0, p.r - row) * 0.35);
    if (dist < bd) { bd = dist; best = { c: p.c + dx, r: p.r }; }
  });
  return bd <= 1.6 ? best : null;
}
function onUp(e) { if (G && G.drag && G.drag.id === e.pointerId) endDrag(e.type === 'pointerup' ? e : null); }
// Let go of the held block: dropped (e), or (no e: a lost touch, a turn, leaving) put back where it came from.
function endDrag(e) {
  const d = G && G.drag;
  if (!d) return;
  G.drag = null;
  G.el.preview.hidden = true;
  const R = G.R;
  let spot = e && d.moved ? spotFor(d) : null;
  if (!e && d.from) spot = { c: d.from.c, r: d.from.r };   // a lost finger: the block it lifted goes back
  if (!e || !d.moved) {
    if (d.from) { putDown(d, spot || { c: d.from.c, r: d.from.r }, false); return; }
    // a tap on the tray: the block hops, and on the easiest level its outline glows
    d.el.remove();
    if (e) { const bin = G.bins.find((b) => b.t === d.t); if (bin) anim(bin.el.firstChild, [{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' }); sfx.pick(ORDER.indexOf(d.t)); if (R.kind === 'ghost') glowGhost(d.t); }
    return;
  }
  if (spot) { putDown(d, spot, true); return; }
  // off the board: back into the tray
  if (R.kind === 'ghost') { sfx.oops(); glowGhost(d.t); }
  toTray(d);
}
function putDown(d, spot, fresh) {
  const R = G.R, b = { t: d.t, c: spot.c, r: spot.r };
  // the spot taken meanwhile (it can't be, but a lost touch is no reason to throw): back to the tray
  if (!restAt(R.blocks, b.t, b.c) || restAt(R.blocks, b.t, b.c).r !== b.r) { toTray(d); return; }
  R.blocks.push(b);
  const el = makeBlockEl(b);
  G.blockEls.set(b, el);
  placeBlockEl(el, b);
  const [x, y] = blockXY(b), from = d.el.style.translate || `${x}px ${y}px`;
  d.el.remove();
  const slid = fresh && Math.abs(x - d.x) > G.L.board.u * 0.6;
  // it falls (sliding over first if it couldn't stand where she let go), then lands with a little squash
  const a = anim(el, [{ translate: from }, ...(slid ? [{ translate: `${Math.round(x)}px ${Math.round(Math.min(d.y, y))}px`, offset: 0.45 }] : []), { translate: `${Math.round(x)}px ${Math.round(y)}px` }],
    { duration: slid ? 380 : 220, easing: 'ease-in' });
  const land = () => {
    anim(el, [{ scale: '1 1' }, { scale: '1.06 .92' }, { scale: '1 1' }], { duration: 200, easing: 'ease-out' });
  };
  if (a) a.addEventListener('finish', land);
  if (slid) sfx.cbSlide();
  later(slid ? 360 : 200, () => sfx.cbLand(R.blocks.length));
  if (fresh) { store.set('built', Math.min(1e6, (+store.get('built', 0) || 0) + 1)); }
  placed();
}
// The block goes back into its bin.
function toTray(d) {
  const bin = G.bins.find((b) => b.t === d.t), el = d.el;
  if (!bin || REDUCED) { el.remove(); return; }
  const T = TYPES[d.t], u = G.L.board.u, s = (bin.s * 0.72) / Math.max(T.w, T.h, 1.25) / u;
  const to = `${Math.round(bin.x - (T.w * u) / 2)}px ${Math.round(bin.y - (T.h * u) / 2)}px`;
  sfx.cbAway();
  const a = anim(el, [{ translate: el.style.translate, scale: 1, opacity: 1 }, { translate: to, scale: s, opacity: 0.2 }], { duration: 320, easing: 'ease-in' });
  // over, or cut short by leaving or by another level
  if (a) ['finish', 'cancel'].forEach((t) => a.addEventListener(t, () => el.remove())); else el.remove();
  later(400, () => el.remove());
  placed();
}
// After every change: the card lights up what's right, the outlines redraw, and a finished castle is a win.
function placed() {
  const R = G.R;
  save();
  drawCard();
  drawBoard();
  const m = bestMatch(R);
  G.el.stage.dataset.left = exactParts(R).length - m.n + (stoneCells(R).size - m.cells);
  if (m.ok && R.blocks.length) win();
  else armHint();
}
function wiggle(el) {
  if (!el) return;
  anim(el, [0, -5, 4, -2, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 360, easing: 'ease-in-out' });
}

// ---------- the easiest level's nudge: an outline of that block glows ----------
function glowGhost(t) {
  const R = G.R, dx = homeDx(R);
  const open = R.castle.parts.filter((p) => !R.blocks.some((b) => b.t === p.t && b.c === p.c + dx && b.r === p.r));
  const ready = (p) => { const at = restAt(R.blocks, p.t, p.c + dx); return at && at.r === p.r; };
  const p = open.find((q) => q.t === t && ready(q)) || open.filter(ready).sort((a, b) => a.r - b.r)[0];
  if (!p) return;
  const u = G.L.board.u, [x, y] = blockXY({ t: p.t, c: p.c + dx, r: p.r }), g = G.el.glow;
  paintBlockEl(g, p.t, u);
  g.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
  g.hidden = false;
  g.getAnimations().forEach((a) => a.cancel());
  const a = anim(g, [{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0.2 }, { opacity: 0.9 }, { opacity: 0 }], { duration: 2000, easing: 'ease-in-out' });
  if (a) a.addEventListener('finish', () => { g.hidden = true; }); else later(1500, () => { g.hidden = true; });
}

// ---------- hints: after a quiet spell, a hand shows the next block going in (or a wrong one coming off) ----------
function poke() { if (G) { G.hints = 0; armHint(); } }
function armHint() {
  clearTimeout(G.hintT);
  if (!G.R || G.R.won || G.hints >= 3) return;
  G.hintT = setTimeout(() => { if (G && G.on && !G.drag && !G.el.screen.hidden) { G.hints++; hint(false); armHint(); } }, 12000);
}
function hint(demo) {
  const R = G.R, L = G.L;
  if (!R || R.won || !L || G.drag) return;
  const m = bestMatch(R), u = L.board.u;
  // a block that doesn't belong, on top: back to the tray with it
  const wrong = m.wrong.find((b) => !covered(R.blocks, b));
  if (wrong) {
    const bin = G.bins.find((b) => b.t === wrong.t), [x, y] = blockXY(wrong), T = TYPES[wrong.t];
    wiggle(G.blockEls.get(wrong));
    if (bin) showHand({ drag: [[x + (T.w * u) / 2, y + (T.h * u) / 2], [bin.x, bin.y]], carry: carryOf(wrong.t), on: G.el.stage });
    return;
  }
  // the next block that can go in now: the lowest missing part whose place is ready
  const exact = exactParts(R), dx = m.dx, need = [];
  exact.forEach((p, i) => { if (!m.hit[i]) need.push({ t: p.t, c: p.c + dx, r: p.r }); });
  if (R.kind === 'height') {
    const have = gridOf(R.blocks);
    stoneCells(R).forEach((k) => { const [c, r] = k.split(',').map(Number); if (!have.has(c + dx + ',' + r)) need.push({ t: 'cube', c: c + dx, r }); });
  }
  const next = need.filter((p) => { const at = p.c >= 0 && restAt(R.blocks, p.t, p.c); return at && at.r === p.r; }).sort((a, b) => a.r - b.r || a.c - b.c)[0];
  if (!next) return;
  const bin = G.bins.find((b) => b.t === next.t);
  if (!bin) return;
  if (R.kind === 'ghost') glowGhost(next.t);
  const T = TYPES[next.t], [x, y] = blockXY(next);
  showHand({ drag: [[bin.x, bin.y], [x + (T.w * u) / 2, y + (T.h * u) / 2]], carry: carryOf(next.t), on: G.el.stage, times: demo ? 2 : 1 });
}
function carryOf(t) {
  const cv = document.createElement('canvas'), u = G.L.board.u, T = TYPES[t], c = fitCanvas(cv, T.w * u, T.h * u);
  drawBlock(c, t, 0, 0, u);
  return cv;
}

// ---------- the princess moves in ----------
// Where she stands at the end: on the highest flat top with nothing on it (nearest the middle), or, with none, in
// front of the top of the tallest tower.
function topSpot() {
  const R = G.R, g = gridOf(R.blocks);
  const xs = R.blocks.map((b) => b.c + TYPES[b.t].w / 2), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  let best = null;
  R.blocks.forEach((b) => {
    const T = TYPES[b.t];
    if (T.cap) return;
    for (let i = 0; i < T.w; i++) {
      if (g.has(b.c + i + ',' + (b.r + T.h))) continue;
      const s = { c: b.c + i + 0.5, r: b.r + T.h, on: true };
      if (!best || s.r > best.r || (s.r === best.r && Math.abs(s.c - mid) < Math.abs(best.c - mid))) best = s;
    }
  });
  if (best) return best;
  const flat = R.blocks.filter((b) => !TYPES[b.t].cap).sort((a, b) => b.r + TYPES[b.t].h - (a.r + TYPES[a.t].h))[0];
  return flat ? { c: flat.c + TYPES[flat.t].w / 2, r: flat.r, on: false } : { c: mid, r: 0, on: false };
}
function princessSize() { const h = Math.round(G.L.board.u * 1.55); return [Math.round((h * DU.box[0]) / DU.box[1]), h]; }
function drawPrincess() {
  const E = G.el, [w, h] = princessSize();
  if (E.princess.dataset.h === String(h)) return;
  E.princess.dataset.h = h;
  try { drawDressInto(E.princess, dressPick(), [0, 0, DU.box[0], DU.box[1]], w, h); } catch (e) { fitCanvas(E.princess, w, h); }
}
// At the end: on top, as a finished castle is put back.
function placePrincess() {
  const E = G.el, L = G.L, u = L.board.u, [w, h] = princessSize(), s = topSpot();
  drawPrincess();
  const x = L.X0 + s.c * u - w / 2, y = L.GY - s.r * u - h + (s.on ? u * 0.06 : 0);
  E.princess.style.translate = `${Math.round(x)}px ${Math.round(Math.max(-h * 0.3, y))}px`;
  E.princess.hidden = false;
  E.stage.dataset.princess = `${s.c},${s.r}`;
}
function win() {
  const R = G.R, E = G.el;
  if (R.won) return;
  R.won = true;
  E.done.won();   // the sticker is hers now, even if the iPad turns or she leaves before the panel shows
  store.set('castles', Math.min(1e6, (+store.get('castles', 0) || 0) + 1));
  save();
  clearTimeout(G.hintT);
  hideHand();
  E.stage.dataset.won = '1';
  G.show = { step: 0 };
  later(260, () => {
    const L = G.L, xs = R.blocks.map((b) => blockXY(b)), r = E.stage.getBoundingClientRect();
    const cx = xs.reduce((n, p) => n + p[0], 0) / xs.length + L.board.u / 2, cy = xs.reduce((n, p) => n + p[1], 0) / xs.length + L.board.u / 2;
    sparkle(r.left + cx, r.top + cy, SPARKS, 12, L.board.u * 2);
    sfx.magic();
    E.bins.hidden = true;
    drawCard();
    drawBoard();
  });
  later(800, walkIn);
}
// She walks in along the ground to the door (or the middle of the castle), goes in, and comes out on top, waving.
function walkIn() {
  const R = G.R, E = G.el, L = G.L, u = L.board.u, [w, h] = princessSize();
  G.show = { step: 1 };
  drawPrincess();
  // in at the door, else through the arch on the ground
  const door = R.blocks.filter((b) => b.t === 'door').sort((a, b) => a.r - b.r)[0] || R.blocks.find((b) => b.t === 'arch' && b.r === 0);
  const cs = R.blocks.map((b) => b.c), lo = Math.min(...cs), hi = Math.max(...R.blocks.map((b) => b.c + TYPES[b.t].w));
  const tx = L.X0 + (door ? door.c + TYPES[door.t].w / 2 : (lo + hi) / 2) * u - w / 2;
  const fromLeft = lo >= COLS - hi, sx = fromLeft ? L.X0 - w * 0.2 : L.X0 + COLS * u - w * 0.8;
  const gy = L.GY - h + (door ? u * 0.02 : 0) - (door ? door.r * u : 0);
  E.princess.hidden = false;
  E.princess.style.translate = `${Math.round(tx)}px ${Math.round(gy)}px`;
  const steps = 6, walk = [];
  for (let i = 0; i <= steps; i++) {
    const x = sx + ((tx - sx) * i) / steps;
    walk.push({ translate: `${Math.round(x)}px ${Math.round(gy - (i % 2 ? u * 0.08 : 0))}px`, scale: 1, opacity: i ? 1 : 0, offset: (i / steps) * 0.8 });
  }
  walk.push({ translate: `${Math.round(tx)}px ${Math.round(gy)}px`, scale: 0.6, opacity: 0, offset: 1 });
  for (let i = 0; i < 3; i++) later(250 + i * 380, () => sfx.cbStep(i));
  const a = anim(E.princess, walk, { duration: 1900, easing: 'linear', fill: 'forwards' });
  later(REDUCED ? 600 : 1950, () => { if (a) a.cancel(); popUp(); });
}
function popUp() {
  const E = G.el;
  G.show = { step: 2 };
  placePrincess();
  anim(E.princess, [{ scale: 0.2, opacity: 0 }, { scale: 1.12, opacity: 1, offset: 0.6 }, { scale: 1, opacity: 1 }], { duration: 420, easing: 'ease-out' });
  later(450, wave);
  later(1300, finishShow);
}
function wave() {
  const E = G.el;
  anim(E.princess, [0, -9, 8, -7, 6, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 1100, easing: 'ease-in-out' });
  const r = E.stage.getBoundingClientRect(), [x, y] = E.princess.style.translate.split(' ').map(parseFloat), [w] = princessSize();
  sparkle(r.left + x + w / 2, r.top + y + w * 0.3, ['#FF8FB1', '#FFC83D', '#B98CFF'], 8, w);
  sfx.cbHello();
}
function finishShow() {
  const E = G.el;
  if (!G.show || G.show.step >= 3) return;
  G.show = { step: 3 };
  E.princess.getAnimations().forEach((a) => a.cancel());
  placePrincess();
  E.done.show(WORDS.done);
  sfx.fanfare();
  confetti(['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#FF8FB1', ...SPARKS]);
  later(500, () => say(WORDS.done));
  E.stage.dataset.shown = '1';
}
// A finished castle put back as it was (coming back to it, a reload): the princess on top, the panel showing.
function showMovedIn() {
  const E = G.el;
  G.show = { step: 3 };
  E.bins.hidden = true;
  placePrincess();
  E.done.show(WORDS.done, false);
  E.stage.dataset.shown = '1';
}

function renderLevels() {
  rankedSizes(G.el.sizes, LEVELS, G.R ? G.R.level : levelNow(), (x) => LEVEL_ICON[x.n], (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    begin(newRound(n), true);
    renderLevels();
  });
}

addGame({
  id: 'castle-builder',
  name: { en: 'Castle Builder', pt: 'Construir Castelos' },
  tile: { color: '#DDEFFF', art: TILE },
  css: `
    #game-castle-builder .play-stage { touch-action: none; isolation: isolate; }
    #game-castle-builder .size { padding: 4px 8px; }
    #game-castle-builder .cb-board { position: absolute; left: 0; top: 0; z-index: 0; border-radius: 22px; box-shadow: var(--shadow); }
    #game-castle-builder .cb-card { position: absolute; left: 0; top: 0; z-index: 1; border-radius: 16px; background: #fff; padding: 0; border: 0;
      box-shadow: 0 0 0 4px #fff, 0 0 0 7px ${INK}, var(--shadow); rotate: -1.2deg; }
    #game-castle-builder .cb-card[data-kind="water"] { rotate: 1.2deg; }
    #game-castle-builder .cb-card canvas { display: block; border-radius: 14px; pointer-events: none; }
    #game-castle-builder .cb-blocks { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
    #game-castle-builder .cb-block { position: absolute; left: 0; top: 0; pointer-events: none; transform-origin: 50% 100%; }
    #game-castle-builder .cb-held { z-index: 20; filter: drop-shadow(0 10px 8px rgba(30, 41, 68, .35)); }
    #game-castle-builder .cb-preview { position: absolute; left: 0; top: 0; z-index: 3; opacity: .4; pointer-events: none; }
    #game-castle-builder .cb-glow { position: absolute; left: 0; top: 0; z-index: 3; pointer-events: none; filter: drop-shadow(0 0 8px #FFC83D) drop-shadow(0 0 4px #FFC83D); }
    #game-castle-builder .cb-princess { position: absolute; left: 0; top: 0; z-index: 6; pointer-events: none; transform-origin: 50% 100%;
      filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    #game-castle-builder .cb-bins { position: absolute; inset: 0; z-index: 5; pointer-events: none; }
    #game-castle-builder .cb-bin { position: absolute; left: 0; top: 0; padding: 0; border: 0; border-radius: 18px; background: #FFFDF7;
      box-shadow: var(--shadow), var(--gloss); display: grid; place-items: center; pointer-events: none; }
    #game-castle-builder .cb-bin canvas { display: block; pointer-events: none; }
  `,
  sounds: {
    // a block landing: a wooden knock and a note that climbs as the castle grows
    cbLand: (m, t0, n) => {
      hiss(m, t0, { filter: 'highpass', f: 1800, vol: 0.1, dur: 0.03, rise: 0.001 });
      blip(m, t0, { f: 330, to: 190, vol: 0.2, dur: 0.09, rise: 0.002 });
      mallet(m, t0 + 0.02, penta(2 + (n % 9)), 0.15, 0.4);
    },
    // sliding over to where it can stand
    cbSlide: (m, t0) => hiss(m, t0, { f: 900, to: 1800, q: 1.2, vol: 0.08, dur: 0.18, rise: 0.04 }),
    // back into the tray
    cbAway: (m, t0) => { blip(m, t0, { type: 'triangle', f: 760, to: 380, vol: 0.08, dur: 0.18, rise: 0.01 }); bubble(m, t0 + 0.05, penta(3), 0.05); },
    // the princess's footsteps
    cbStep: (m, t0, i) => bubble(m, t0, penta(4 + (i % 3)), 0.06),
    // her hello from the top
    cbHello: (m, t0) => { [7, 9, 12].forEach((n, i) => bell(m, t0 + i * 0.11, penta(n), 0.06, 0.8)); },
  },
  build(el) {
    const sizes = document.createElement('div');
    sizes.className = 'sizes';
    sizes.setAttribute('role', 'radiogroup');
    el.tools.append(sizes);
    const board = document.createElement('canvas');
    board.className = 'cb-board';
    const card = document.createElement('div');
    card.className = 'cb-card';
    card.setAttribute('role', 'img');
    const cardCv = document.createElement('canvas');
    card.append(cardCv);
    const blocks = document.createElement('div');
    blocks.className = 'cb-blocks';
    const preview = document.createElement('canvas');
    preview.className = 'cb-preview';
    preview.hidden = true;
    const glow = document.createElement('canvas');
    glow.className = 'cb-glow';
    glow.hidden = true;
    const princess = document.createElement('canvas');
    princess.className = 'cb-princess';
    princess.hidden = true;
    const bins = document.createElement('div');
    bins.className = 'cb-bins';
    el.stage.append(board, card, blocks, preview, glow, princess, bins);
    const done = donePanel(el.tray, [{ label: WORDS.next, icon: 'arrow', primary: true, onClick: () => { if (G && G.R) { sfx.whoosh(); begin(newRound(G.R.level), true); } } }]);
    G = { el: { ...el, sizes, board, card, cardCv, blocks, preview, glow, princess, bins, done }, R: null, L: null, bins: [], blockEls: new Map(), drag: null, timers: new Set(), anims: new Set(),
      hintT: 0, hints: 0, on: false, show: null, demoed: false };
    const label = () => { card.setAttribute('aria-label', tr(WORDS.card)); G.bins.forEach((b) => b.el.setAttribute('aria-label', tr(BLOCK_NAMES[b.t]))); if (G.R) renderLevels(); };
    onLang(label);
    label();
    el.stage.addEventListener('pointerdown', onDown);
    el.stage.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, onUp));
  },
  show(arg) {
    G.on = true;
    const want = arg && castleById(arg);
    if (want && (!G.R || G.R.castle !== want)) {
      const lv = want.set === 'h' || want.set === 6 ? 6 : want.set;
      store.set('level', lv);
      begin(newRound(lv, want), true);
    } else if (!G.R) {
      const lv = levelNow(), R = loadRound(lv);
      begin(R || newRound(lv), !R);
    } else {
      layout();
      // left in the middle of the princess moving in: she's at home now
      if (G.R.won && (!G.show || G.show.step < 3)) showMovedIn();
      if (!G.R.won) armHint();
    }
    renderLevels();
  },
  hide() {
    if (!G) return;
    endDrag(null);
    stopTimers();
    stopAnims();
    hideHand();
    G.on = false;
    save();
  },
  away() { if (G && G.drag) endDrag(null); save(); },
  layout() { layout(); },
});
