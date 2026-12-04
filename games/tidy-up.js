// games/tidy-up.js: Tidy-Up Baskets. Toys spill out of a toy box and she drags each one into the basket whose
// picture fits it: a colour, a kind of thing or a shape. Midway the pictures change, so she sorts by a new rule, and
// each round ends with "which one doesn't belong?".
const saved = gameStore('tidy-up');
let G = null;   // this game's state while it is open
let E = null;   // its elements, made once in build()
let taught = false;   // she has put a toy in a basket this visit: no more demonstrations at the start

/* ---------- what things are ---------- */
const OUT = '#2A3350';      // the ink outline of all the art
const SHADE = '#3B4766';    // silhouettes on the basket tags
const COLORS = {
  red: { hex: '#EF3E5C', name: { en: 'Red ones', pt: 'Os vermelhos' } },
  yellow: { hex: '#FFD447', name: { en: 'Yellow ones', pt: 'Os amarelos' } },
  blue: { hex: '#4BA6E6', name: { en: 'Blue ones', pt: 'Os azuis' } },
  green: { hex: '#57C15A', name: { en: 'Green ones', pt: 'Os verdes' } },
  pink: { hex: '#FF8FC0', name: { en: 'Pink ones', pt: 'Os cor-de-rosa' } },
  purple: { hex: '#8E5CE6', name: { en: 'Purple ones', pt: 'Os roxos' } },
  orange: { hex: '#FF8A33', name: { en: 'Orange ones', pt: 'Os cor de laranja' } },
  brown: { hex: '#B9783F', name: { en: 'Brown ones', pt: 'Os castanhos' } },
  white: { hex: '#FFFFFF', name: { en: 'White ones', pt: 'Os brancos' } },
};
// Kinds of thing, each shown on its basket by the silhouette of one sticker. Plants are too few to sort by, but a
// tree that is also a Christmas tree still has to stay out of rounds with Christmas baskets.
const KINDS = {
  animal: { icon: 'bunny', name: { en: 'Animals', pt: 'Animais' } },
  food: { icon: 'cupcake', name: { en: 'Sweets', pt: 'Doces' } },
  vehicle: { icon: 'car', name: { en: 'Things that go', pt: 'Transportes' } },
  princess: { icon: 'crown', name: { en: 'Princess things', pt: 'Coisas de princesa' } },
  toy: { icon: 'teddy', name: { en: 'Toys', pt: 'Brinquedos' } },
  sky: { icon: 'sun', name: { en: 'In the sky', pt: 'No céu' } },
  christmas: { icon: 'xmas-tree', name: { en: 'Christmas', pt: 'Natal' } },
  plant: { icon: 'flower', name: { en: 'Plants', pt: 'Plantas' }, sort: false },
};
const SHAPES = {
  circle: { name: { en: 'Circles', pt: 'Círculos' } },
  square: { name: { en: 'Squares', pt: 'Quadrados' } },
  triangle: { name: { en: 'Triangles', pt: 'Triângulos' } },
  star: { name: { en: 'Stars', pt: 'Estrelas' } },
  heart: { name: { en: 'Hearts', pt: 'Corações' } },
};
const BLOCK_COLORS = ['red', 'yellow', 'blue', 'green', 'purple'];
// Colours a child could mix up on these stickers never share a round.
const CLASH = [['red', 'pink'], ['red', 'orange'], ['pink', 'purple'], ['yellow', 'orange'], ['orange', 'brown'], ['blue', 'purple']];
const clash = (a, b) => CLASH.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
// The 40 stickers: main colour (c), kind (k). cc: false when no one colour is clearly its own, so it never goes in a
// colour round. also: kinds a child could fairly say it is too, so it stays out of rounds with those baskets.
const STICKER = {
  bunny: { c: 'white', k: 'animal' },
  teddy: { c: 'brown', k: 'toy', also: ['animal'] },
  kitten: { c: 'orange', k: 'animal' },
  puppy: { c: 'brown', k: 'animal', cc: false },
  unicorn: { c: 'white', k: 'princess', also: ['animal'] },
  butterfly: { c: 'purple', k: 'animal', cc: false },
  ladybug: { c: 'red', k: 'animal' },
  bee: { c: 'yellow', k: 'animal' },
  bird: { c: 'blue', k: 'animal', also: ['sky'] },
  fish: { c: 'blue', k: 'animal' },
  turtle: { c: 'green', k: 'animal' },
  frog: { c: 'green', k: 'animal' },
  duckling: { c: 'yellow', k: 'animal' },
  flower: { c: 'pink', k: 'plant' },
  tree: { c: 'green', k: 'plant' },
  rainbow: { c: 'red', k: 'sky', cc: false },
  sun: { c: 'yellow', k: 'sky' },
  heart: { c: 'pink', k: null },
  star: { c: 'yellow', k: 'sky', also: ['christmas'] },
  balloon: { c: 'red', k: 'toy', also: ['sky'] },
  princess: { c: 'purple', k: 'princess' },
  mermaid: { c: 'purple', k: 'princess', cc: false, also: ['animal'] },
  castle: { c: 'pink', k: 'princess', cc: false },
  crown: { c: 'yellow', k: 'princess' },
  wand: { c: 'purple', k: 'princess', cc: false },
  house: { c: 'yellow', k: null, cc: false },
  car: { c: 'red', k: 'vehicle' },
  train: { c: 'red', k: 'vehicle', cc: false },
  rocket: { c: 'white', k: 'vehicle', cc: false, also: ['sky'] },
  planet: { c: 'orange', k: 'sky' },
  snowman: { c: 'white', k: 'christmas' },
  'xmas-tree': { c: 'green', k: 'christmas', also: ['plant'] },
  present: { c: 'blue', k: 'christmas', also: ['toy'] },
  gingerbread: { c: 'brown', k: 'food', also: ['christmas'] },
  cupcake: { c: 'pink', k: 'food', cc: false },
  'ice-cream': { c: 'pink', k: 'food', cc: false },
  donut: { c: 'pink', k: 'food' },
  dinosaur: { c: 'green', k: 'animal' },
  ball: { c: 'red', k: 'toy', cc: false },
  kite: { c: 'red', k: 'toy', cc: false, also: ['sky'] },
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const STICKER_IDS = Object.keys(STICKER).filter((id) => STICKS.has(id));
const BLOCK_IDS = BLOCK_COLORS.flatMap((c) => Object.keys(SHAPES).map((s) => `block:${c}:${s}`));
// An item is a sticker ('bunny') or one of this game's shape blocks ('block:red:heart').
const isBlock = (a) => a.startsWith('block:');
const blockOf = (a) => { const [, c, s] = a.split(':'); return { c, s }; };
const validArt = (a) => typeof a === 'string' && (isBlock(a) ? (BLOCK_IDS.includes(a)) : STICKER_IDS.includes(a));
const FEATS = { sticker: ['color', 'kind'], block: ['color', 'shape'] };
// The value of feature f for item a, or null when it has none a child would agree on.
function valOf(a, f) {
  if (isBlock(a)) { const b = blockOf(a); return f === 'color' ? b.c : f === 'shape' ? b.s : null; }
  const s = STICKER[a];
  if (f === 'color') return s.cc === false ? null : s.c;
  if (f === 'kind') return s.k || null;
  return null;
}
const nameOfVal = (f, v) => (f === 'color' ? COLORS : f === 'kind' ? KINDS : SHAPES)[v].name;

/* ---------- making a round ----------
   A round is plain data, saved as it goes: one or two halves (the rule changes between them), each with its
   baskets and its toys, then the odd one out. */
const any = (a) => a[(Math.random() * a.length) | 0];
const valuesOf = (type, f) => (f === 'color' ? (type === 'block' ? BLOCK_COLORS : Object.keys(COLORS))
  : f === 'kind' ? Object.keys(KINDS).filter((k) => KINDS[k].sort !== false) : Object.keys(SHAPES));
// The items that have every [feature, value] in conds, leaving out any a basket of this round (kinds ks) could also claim.
const fits = (type, conds, ks) => (type === 'block' ? BLOCK_IDS : STICKER_IDS).filter((a) => conds.every(([f, v]) => valOf(a, f) === v) &&
  !(isBlock(a) ? [] : STICKER[a].also || []).some((k) => ks.includes(k)));
// n values of f, each with at least per items, no two colours a child could mix up.
function chooseVals(type, f, n, per, ks0) {
  for (let t = 0; t < 200; t++) {
    const vals = shuffle(valuesOf(type, f).slice()).slice(0, n);
    if (f === 'color' && vals.some((v, i) => vals.some((w, j) => i < j && clash(v, w)))) continue;
    const ks = f === 'kind' ? [...ks0, ...vals] : ks0;
    if (vals.every((v) => fits(type, [[f, v]], ks).length >= per)) return vals;
  }
  return null;
}
// Pick items for each basket: per each, the ones prefer() likes and that weren't used yet first.
function itemsFor(type, feats, baskets, per, ks, used = [], prefer = () => false) {
  const out = [];
  baskets.forEach((bk) => {
    const rank = (a) => (prefer(a) ? 0 : 2) + (used.includes(a) ? 1 : 0);
    const cands = shuffle(fits(type, feats.map((f) => [f, bk[f]]), ks)).filter((a) => !out.includes(a)).sort((a, b) => rank(a) - rank(b));
    out.push(...cands.slice(0, per));
  });
  return shuffle(out).map((a) => ({ a, fx: null, fy: null, b: -1 }));
}
// Four things, three alike in feature f and one not, with no other way to pick a different one out.
function makeOdd(type, feats, hard) {
  const pool = (type === 'block' ? BLOCK_IDS : STICKER_IDS).filter((a) => isBlock(a) || !STICKER[a].also);
  for (let t = 0; t < 400; t++) {
    const f = any(feats), g = FEATS[type].find((x) => x !== f), v = any(valuesOf(type, f));
    let same = shuffle(pool.filter((a) => valOf(a, f) === v));
    const others = pool.filter((a) => { const w = valOf(a, f); return w && w !== v && !(f === 'color' && clash(v, w)); });
    if (same.length < 3 || !others.length) continue;
    // harder: the three look different in their other feature
    if (hard) { const seen = new Set(); same = same.filter((a) => { const k = valOf(a, g); if (seen.has(k)) return false; seen.add(k); return true; }); if (same.length < 3) continue; }
    const set = [...same.slice(0, 3), any(others)], odd = set[3], gv = set.map((a) => valOf(a, g)), count = {};
    gv.forEach((x) => { if (x) count[x] = (count[x] || 0) + 1; });
    const alone = set.filter((a, i) => gv[i] && count[gv[i]] === 1);
    if (Object.values(count).includes(3) && alone.length === 1 && alone[0] !== odd) continue;
    const items = shuffle(set);
    return { f, items, ans: items.indexOf(odd) };
  }
  return null;
}
// Which rounds come up at each level, in turn.
const PLAN = {
  4: [['sticker', 'color'], ['sticker', 'kind'], ['block', 'shape'], ['block', 'color']],
  5: ['sticker', 'block'],
  6: ['block', 'sticker', 'block'],
};
function tryRound(level, n) {
  const R = { v: 1, level, halves: [], half: 0, phase: 'sort', odd: null };
  if (level === 4) {
    const [type, f] = PLAN[4][n % 4], vals = chooseVals(type, f, 2, 3, []);
    if (!vals) return null;
    const ks = f === 'kind' ? vals : [], baskets = vals.map((v) => ({ [f]: v }));
    Object.assign(R, { type, odd: makeOdd(type, [f], false) });
    R.halves.push({ feats: [f], baskets, items: itemsFor(type, [f], baskets, 3, ks) });
  } else if (level === 5) {
    const type = PLAN[5][n % 2], [A, B] = shuffle(FEATS[type].slice());
    let VA, VB, ks = [];
    if (type === 'sticker') {
      // the kinds first, so nothing in either half could fairly go in two baskets
      const K = chooseVals(type, 'kind', 3, 2, []), C = K && chooseVals(type, 'color', 3, 2, K);
      if (!C) return null;
      [VA, VB, ks] = [A === 'kind' ? K : C, B === 'kind' ? K : C, K];
    } else [VA, VB] = [chooseVals(type, A, 3, 2, []), chooseVals(type, B, 3, 2, [])];
    if (!VA || !VB) return null;
    const b1 = VA.map((v) => ({ [A]: v })), b2 = VB.map((v) => ({ [B]: v }));
    const h1 = { feats: [A], baskets: b1, items: itemsFor(type, [A], b1, 2, ks) };
    // after the switch, things that the old rule would put somewhere else come first
    const h2 = { feats: [B], baskets: b2, items: itemsFor(type, [B], b2, 2, ks, h1.items.map((i) => i.a), (a) => VA.includes(valOf(a, A))) };
    Object.assign(R, { type, odd: makeOdd(type, [B], false) });
    R.halves.push(h1, h2);
  } else {
    const type = PLAN[6][n % 3], f2 = type === 'block' ? 'shape' : 'kind';
    for (let t = 0; t < 300 && !R.halves.length; t++) {
      const V1 = shuffle(valuesOf(type, 'color').slice()).slice(0, 2), V2 = shuffle(valuesOf(type, f2).slice()).slice(0, 2);
      if (clash(V1[0], V1[1])) continue;
      const ks = f2 === 'kind' ? V2 : [];
      const baskets = V1.flatMap((c) => V2.map((v) => ({ color: c, [f2]: v })));
      const cells = baskets.map((bk) => fits(type, [['color', bk.color], [f2, bk[f2]]], ks));
      const total = cells.reduce((s, c) => s + c.length, 0);
      if (cells.some((c) => !c.length) || total < 4) continue;
      // one for each basket, then more: stickers each once, blocks may come twice (a toy box has two red stars)
      const deal = (used) => {
        const out = cells.map((c) => shuffle(c.slice()).sort((a, b) => used.includes(a) - used.includes(b))[0]);
        const rest = type === 'block' ? shuffle(cells.flat()) : shuffle(cells.flat().filter((a) => !out.includes(a))).sort((a, b) => used.includes(a) - used.includes(b));
        return shuffle([...out, ...rest.slice(0, 6 - out.length)]).map((a) => ({ a, fx: null, fy: null, b: -1 }));
      };
      const h1 = { feats: ['color', f2], baskets, items: deal([]) };
      // the switch: the same baskets, moved round, and nothing says so
      const order = any([[2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0], [1, 3, 0, 2]]);
      const h2 = { feats: ['color', f2], baskets: order.map((i) => baskets[i]), items: deal(h1.items.map((i) => i.a)) };
      R.halves.push(h1, h2);
      Object.assign(R, { type, odd: makeOdd(type, ['color', f2], true) });
    }
  }
  return R.halves.length && R.odd && R.halves.every((h) => h.items.length >= 4) ? R : null;
}
function makeRound(level, n) {
  for (let t = 0; t < 12; t++) { const R = tryRound(level, n + t); if (R) return R; }
  for (let t = 0; t < 50; t++) { const R = tryRound(4, 2); if (R) return R; }  // shape blocks always sort
  return null;
}
// The basket an item belongs in, in its half (or -1).
const rightBasket = (h, a) => h.baskets.findIndex((bk) => h.feats.every((f) => valOf(a, f) === bk[f]));
// A saved round, checked through: anything wrong with it and a new one is made instead.
function validRound(R) {
  if (!R || typeof R !== 'object' || R.v !== 1 || ![4, 5, 6].includes(R.level) || !['sticker', 'block'].includes(R.type)) return false;
  if (!Array.isArray(R.halves) || R.halves.length < 1 || R.halves.length > 2 || !Number.isInteger(R.half) || R.half < 0 || R.half >= R.halves.length) return false;
  if (!['sort', 'odd', 'done'].includes(R.phase)) return false;
  const okHalf = (h) => h && Array.isArray(h.feats) && h.feats.length >= 1 && h.feats.length <= 2 && h.feats.every((f) => FEATS[R.type].includes(f)) &&
    Array.isArray(h.baskets) && h.baskets.length >= 2 && h.baskets.length <= 4 &&
    h.baskets.every((bk) => bk && typeof bk === 'object' && h.feats.every((f) => typeof bk[f] === 'string' && valuesOf(R.type, f).includes(bk[f]))) &&
    Array.isArray(h.items) && h.items.length >= 1 && h.items.length <= 12 &&
    h.items.every((it) => it && validArt(it.a) && rightBasket(h, it.a) >= 0 && (it.b === -1 || it.b === rightBasket(h, it.a)) &&
      ['fx', 'fy'].every((k) => it[k] === null || (Number.isFinite(it[k]) && it[k] >= 0 && it[k] <= 1)));
  if (!R.halves.every(okHalf)) return false;
  const o = R.odd;
  return !!o && typeof o === 'object' && FEATS[R.type].includes(o.f) && Array.isArray(o.items) && o.items.length === 4 && o.items.every(validArt) &&
    Number.isInteger(o.ans) && o.ans >= 0 && o.ans < 4;
}

/* ---------- drawing ---------- */
function pathOf(shape, cx, cy, r) {
  const p = new Path2D();
  if (shape === 'circle') p.arc(cx, cy, r, 0, Math.PI * 2);
  else if (shape === 'square') {
    const s = r * 0.86, k = r * 0.24, x0 = cx - s, y0 = cy - s, x1 = cx + s, y1 = cy + s;
    p.moveTo(x0 + k, y0); p.arcTo(x1, y0, x1, y1, k); p.arcTo(x1, y1, x0, y1, k); p.arcTo(x0, y1, x0, y0, k); p.arcTo(x0, y0, x1, y0, k); p.closePath();
  } else if (shape === 'triangle') {
    const pts = [[cx, cy - r * 1.05], [cx + r * 1.08, cy + r * 0.82], [cx - r * 1.08, cy + r * 0.82]], k = r * 0.2;
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[2], pts[0]);
    p.moveTo(s[0], s[1]);
    for (let i = 0; i < 3; i++) p.arcTo(pts[i][0], pts[i][1], pts[(i + 1) % 3][0], pts[(i + 1) % 3][1], k);
    p.closePath();
  } else if (shape === 'star') {
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? r * 0.52 : r * 1.1;
      p[k ? 'lineTo' : 'moveTo'](cx + d * Math.cos(a), cy + r * 0.08 + d * Math.sin(a));
    }
    p.closePath();
  } else {
    const y = cy + r * 0.05, s = r * 1.02;
    p.moveTo(cx, y + s * 0.95);
    p.bezierCurveTo(cx - s * 1.7, y - s * 0.12, cx - s * 1.02, y - s * 1.3, cx, y - s * 0.42);
    p.bezierCurveTo(cx + s * 1.02, y - s * 1.3, cx + s * 1.7, y - s * 0.12, cx, y + s * 0.95);
    p.closePath();
  }
  return p;
}
// A shape block: a chunky toy in one colour with a happy face, cut out like a sticker.
function drawBlock(c, S, color, shape) {
  const r = S * 0.37, cx = S / 2, cy = S / 2, p = pathOf(shape, cx, cy, r);
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = c.fillStyle = '#FFFFFF';
  c.lineWidth = r * 0.26;
  c.stroke(p);
  c.fill(p);
  c.strokeStyle = OUT;
  c.lineWidth = Math.max(2, r * 0.085);
  c.stroke(p);
  c.fillStyle = COLORS[color].hex;
  c.fill(p);
  c.save();
  c.clip(p);
  c.fillStyle = 'rgba(255,255,255,.4)';
  c.beginPath();
  c.ellipse(cx - r * 0.38, cy - r * 0.42, r * 0.3, r * 0.15, -0.6, 0, Math.PI * 2);
  c.fill();
  c.restore();
  const fy = cy + (shape === 'triangle' ? r * 0.3 : shape === 'star' ? r * 0.16 : shape === 'heart' ? -r * 0.04 : 0), e = r * 0.1;
  c.fillStyle = '#FF9DB5';
  [-1, 1].forEach((sx) => { c.beginPath(); c.ellipse(cx + sx * r * 0.42, fy + r * 0.2, r * 0.13, r * 0.08, 0, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = OUT;
  [-1, 1].forEach((sx) => { c.beginPath(); c.arc(cx + sx * r * 0.25, fy, e, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = '#FFFFFF';
  [-1, 1].forEach((sx) => { c.beginPath(); c.arc(cx + sx * r * 0.25 + e * 0.35, fy - e * 0.35, e * 0.38, 0, Math.PI * 2); c.fill(); });
  c.strokeStyle = OUT;
  c.lineWidth = Math.max(1.5, r * 0.07);
  c.beginPath();
  c.arc(cx, fy + r * 0.12, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
  c.stroke();
  c.restore();
}
// A blob of paint: the colour on a basket's tag.
function drawBlob(c, cx, cy, r, hex) {
  const p = new Path2D(), n = 56;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2, k = 1 + 0.08 * Math.sin(3 * t + 0.6) + 0.05 * Math.sin(5 * t + 2.1) + 0.025 * Math.sin(9 * t);
    p[i ? 'lineTo' : 'moveTo'](cx + r * k * Math.cos(t), cy + r * k * Math.sin(t));
  }
  p.closePath();
  p.moveTo(cx + r * 1.42, cy + r * 0.62);
  p.arc(cx + r * 1.27, cy + r * 0.62, r * 0.15, 0, Math.PI * 2);
  p.moveTo(cx - r * 1.08, cy - r * 0.86);
  p.arc(cx - r * 1.18, cy - r * 0.86, r * 0.1, 0, Math.PI * 2);
  c.save();
  c.lineJoin = 'round';
  c.strokeStyle = OUT;
  c.lineWidth = Math.max(2, r * 0.09);
  c.stroke(p);
  c.fillStyle = hex;
  c.fill(p);
  c.fillStyle = hex === '#FFFFFF' ? 'rgba(160,175,200,.35)' : 'rgba(255,255,255,.4)';
  c.beginPath();
  if (hex === '#FFFFFF') c.ellipse(cx + r * 0.25, cy + r * 0.35, r * 0.5, r * 0.28, -0.4, 0, Math.PI * 2);
  else c.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.32, r * 0.17, -0.6, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
// A sticker's or a shape's silhouette, w x h around (cx, cy).
const shadowCv = document.createElement('canvas');
function drawShadow(c, what, cx, cy, size) {
  const r = Math.min(3, window.devicePixelRatio || 1), px = Math.max(8, Math.round(size * r));
  shadowCv.width = shadowCv.height = px;
  const o = shadowCv.getContext('2d');
  o.setTransform(r, 0, 0, r, 0, 0);
  if (SHAPES[what]) o.fill(pathOf(what, size / 2, size / 2, size * 0.42));
  else {
    const a = STICKS.get(what), d = stickerDims(a), s = (size * 0.95) / Math.max(d.w, d.h);
    o.translate(size / 2, size / 2);
    o.scale(s, s);
    o.translate(-(d.b[0] + d.b[2]) / 2, -(d.b[1] + d.b[3]) / 2);
    drawArt(o, a, a, null, 1.2 / s);
  }
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = SHADE;
  o.fillRect(0, 0, px, px);
  o.globalCompositeOperation = 'source-over';
  c.drawImage(shadowCv, cx - size / 2, cy - size / 2, size, size);
}
// A basket's tag: what goes in it, one picture for each feature (colour first).
function drawTag(cv, bk, w, h) {
  const c = fitCanvas(cv, w, h), parts = ['color', 'kind', 'shape'].filter((f) => bk[f]);
  c.clearRect(0, 0, w, h);
  const cw = w / parts.length;
  parts.forEach((f, i) => {
    const cx = cw * (i + 0.5), cy = h / 2, size = Math.min(cw * 0.92, h * 0.9);
    if (f === 'color') drawBlob(c, cx, cy, size * 0.37, COLORS[bk.color].hex);
    else drawShadow(c, f === 'kind' ? KINDS[bk.kind].icon : bk.shape, cx, cy, size * 1.05);
  });
}
// An item drawn into its canvas, s CSS px on its longer side.
function paintItem(it, s) {
  if (it.painted === s) return;
  it.painted = s;
  if (isBlock(it.a)) {
    const b = blockOf(it.a);
    drawBlock(fitCanvas(it.el, s, s), s, b.c, b.s);
    it.w = it.h = s;
  } else {
    const a = STICKS.get(it.a), d = stickerDims(a);
    it.w = d.w >= d.h ? s : Math.round((s * d.w) / d.h);
    it.h = d.h >= d.w ? s : Math.round((s * d.h) / d.w);
    paintSticker(it.el, a, it.w, it.h, false);
  }
}

/* ---------- art for the screen ---------- */
const BASKET_BACK = `<svg class="tu-back" viewBox="0 0 200 170" aria-hidden="true"><ellipse cx="100" cy="46" rx="91" ry="19" fill="#8E5B33" stroke="${OUT}" stroke-width="4.5"/>
  <ellipse cx="100" cy="52" rx="76" ry="11" fill="#6E4325"/></svg>`;
const BASKET_FRONT = `<svg class="tu-front" viewBox="0 0 200 170" aria-hidden="true">
  <path d="M9 46Q100 78 191 46L171 156Q100 172 29 156Z" fill="#E9B872" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M15 78Q100 108 185 78M20 106Q100 135 180 106M25 134Q100 160 175 134" fill="none" stroke="#C98B4E" stroke-width="5" stroke-linecap="round"/>
  <path d="M50 64L56 154M100 70V160M150 64L144 154" fill="none" stroke="#D9A066" stroke-width="4" stroke-linecap="round"/>
  <path d="M9 46Q100 78 191 46" fill="none" stroke="${OUT}" stroke-width="17" stroke-linecap="round"/>
  <path d="M9 46Q100 78 191 46" fill="none" stroke="#D9955A" stroke-width="9" stroke-linecap="round"/>
  <path d="M30 51Q100 71 170 51" fill="none" stroke="#F0BE86" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="7 9"/></svg>`;
const TOYBOX = `<svg viewBox="0 0 200 170" aria-hidden="true">
  <rect x="24" y="56" width="152" height="34" rx="6" fill="#7A3E36" stroke="${OUT}" stroke-width="4"/>
  <g class="tu-lid"><rect x="12" y="38" width="176" height="32" rx="11" fill="#FFB547" stroke="${OUT}" stroke-width="4.5"/>
    <path d="M24 46h152" stroke="#FFD27F" stroke-width="5" stroke-linecap="round"/>
    <rect x="88" y="62" width="24" height="13" rx="4" fill="#FFD447" stroke="${OUT}" stroke-width="4"/></g>
  <rect x="20" y="70" width="160" height="94" rx="13" fill="#EF6F6C" stroke="${OUT}" stroke-width="4.5"/>
  <path d="M24 84h152" stroke="#F79A93" stroke-width="5" stroke-linecap="round"/>
  <path d="${starD(100, 120, 27, 12)}" fill="#FFD447" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="46" cy="140" r="7" fill="#4BA6E6" stroke="${OUT}" stroke-width="3.5"/><circle cx="154" cy="140" r="7" fill="#57C15A" stroke="${OUT}" stroke-width="3.5"/>
  <path d="M40 106l5 -7 5 7M150 104l5 -7 5 7" fill="none" stroke="#FFD447" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// A pointing hand: the hint that shows what to do. Its fingertip is at (27, 3) of 64 x 72.
const HAND = `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M22 34V9a5 5 0 0 1 10 0v21a4.6 4.6 0 0 1 9 .5a4.6 4.6 0 0 1 9 1.5a4.2 4.2 0 0 1 8 2.5V50c0 11-7 18-18 18H34c-8 0-12-4-16-10L8 44c-2.2-3.4 1.6-7.6 5.2-5.2L22 45Z"
  fill="#FFFFFF" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/><path d="M32 30v8M41 31v7M50 33v6" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <g transform="rotate(-14 38 40)"><path d="${starD(38, 40, 21, 9.5)}" fill="#FFD447" ${INKLINE}/></g>
  <circle cx="82" cy="40" r="17" fill="#4BA6E6" ${INKLINE}/><path d="M68 36q14 9 28 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="60" cy="60" rx="48" ry="11" fill="#8E5B33" ${INKLINE}/>
  <path d="M12 60Q60 78 108 60L98 108Q60 117 22 108Z" fill="#E9B872" ${INKLINE}/>
  <path d="M17 80Q60 96 103 80M21 98Q60 112 99 98" fill="none" stroke="#C98B4E" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M12 60Q60 78 108 60" fill="none" stroke="#2A3350" stroke-width="10" stroke-linecap="round"/>
  <path d="M12 60Q60 78 108 60" fill="none" stroke="#D9955A" stroke-width="4.5" stroke-linecap="round"/>
  <g transform="rotate(-4 60 89)"><rect x="41" y="74" width="38" height="30" rx="7" fill="#fff" ${INKLINE}/>
  <path d="M60 79c7 0 12 4 11 10c-1 6-6 9-11 8c-6 1-12-2-12-8c0-6 5-10 12-10z" fill="#EF3E5C" stroke="#2A3350" stroke-width="2.5"/></g>
</svg>`;
// The level buttons: two baskets, three, then four in a square.
function levelIcon(n) {
  const one = (x, y, w, c) => `<path d="M${x} ${y}h${w}l${-w * 0.14} ${w * 0.78}h${-w * 0.72}z" fill="#E9B872" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<circle cx="${x + w / 2}" cy="${y + w * 0.4}" r="${w * 0.2}" fill="${c}" stroke="${OUT}" stroke-width="1.2"/>`;
  const out = n === 4 ? one(2, 12, 17, '#EF3E5C') + one(21, 12, 17, '#FFD447')
    : n === 5 ? one(1, 14, 12, '#EF3E5C') + one(14, 14, 12, '#FFD447') + one(27, 14, 12, '#4BA6E6')
      : one(4, 2, 15, '#EF3E5C') + one(21, 2, 15, '#57C15A') + one(4, 21, 15, '#4BA6E6') + one(21, 21, 15, '#FFD447');
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
}
const LEVELS = [{ n: 4 }, { n: 5 }, { n: 6 }];
const LEVEL_NAMES = { 4: { en: 'Two baskets', pt: 'Dois cestos' }, 5: { en: 'Three baskets, and a switch', pt: 'Três cestos e uma troca' }, 6: { en: 'Four baskets, two things at once', pt: 'Quatro cestos, duas coisas ao mesmo tempo' } };
const WORDS = {
  start: { en: 'Put each toy in its basket!', pt: 'Põe cada brinquedo no seu cesto!' },
  changed: { en: 'Look! The baskets changed!', pt: 'Olha! Os cestos mudaram!' },
  odd: { en: "Which one doesn't belong?", pt: 'Qual é o diferente?' },
  done: { en: 'All tidy!', pt: 'Tudo arrumado!' },
};

const CSS = `
#game-tidy-up .play-stage { isolation: isolate; }
#game-tidy-up .size { padding: 4px 8px; }
#game-tidy-up .size span { display: none; }
#game-tidy-up .tu-rug { position: absolute; left: 0; top: 0; border-radius: 34px; background: #FDF0D6; z-index: 0;
  box-shadow: inset 0 0 0 10px #F9E2B8, inset 0 0 0 13px #FDF0D6, inset 0 0 0 16px #F3CF94, 0 10px 24px -16px rgba(30,41,68,.5); }
#game-tidy-up .tu-box { position: absolute; left: 0; top: 0; z-index: 3; pointer-events: none; }
#game-tidy-up .tu-box svg { width: 100%; height: 100%; overflow: visible; display: block; }
#game-tidy-up .tu-lid { transform-origin: 14px 70px; transition: transform .35s cubic-bezier(.3,1.4,.5,1); }
#game-tidy-up .tu-box.open .tu-lid { transform: translate(2px, -12px) rotate(-13deg); }
#game-tidy-up .tu-bk { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-tidy-up .tu-bk svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#game-tidy-up .tu-back { z-index: 1; }
#game-tidy-up .tu-front { z-index: 3; }
#game-tidy-up .tu-tag { position: absolute; z-index: 3; border-radius: 14px; background: #FFFDF7; box-shadow: 0 0 0 3.5px ${OUT}, 0 4px 0 2px rgba(30,41,68,.18);
  display: grid; place-items: center; }
#game-tidy-up .tu-tag canvas { display: block; }
#game-tidy-up .tu-bk.hot .tu-tag { background: #FFF2B8; }
#game-tidy-up .tu-tag.glow { animation: tu-glow 1.1s ease-in-out 3; }
@keyframes tu-glow { 50% { box-shadow: 0 0 0 3.5px ${OUT}, 0 0 0 9px #FFC83D, 0 0 26px 10px rgba(255,200,61,.8); } }
#game-tidy-up .tu-item { position: absolute; left: 0; top: 0; z-index: 4; transform-origin: 50% 50%; pointer-events: none;
  filter: drop-shadow(0 4px 3px rgba(30,41,68,.25)); }
#game-tidy-up .tu-item.tu-in { z-index: 2; filter: none; }
#game-tidy-up .tu-item.tu-up { z-index: 10; filter: drop-shadow(0 14px 10px rgba(30,41,68,.35)); }
#game-tidy-up .tu-hand { position: absolute; left: 0; top: 0; width: 64px; height: 72px; z-index: 20; pointer-events: none; opacity: 0; }
#game-tidy-up .tu-hand svg { width: 100%; height: 100%; display: block; }
#game-tidy-up .tu-ghost { position: absolute; left: 0; top: 0; z-index: 19; pointer-events: none; opacity: 0; }
#game-tidy-up .tu-odd { position: absolute; inset: 0; z-index: 6; pointer-events: none; }
#game-tidy-up .tu-shelf { position: absolute; left: 0; top: 0; border-radius: 12px; background: #C98B4E;
  box-shadow: 0 0 0 4px ${OUT}, inset 0 -8px 0 #A86F3A, 0 14px 0 -4px rgba(30,41,68,.15); }
#game-tidy-up .tu-pick { position: absolute; left: 0; top: 0; padding: 0; border: 0; background: none; cursor: pointer; pointer-events: auto;
  touch-action: manipulation; border-radius: 24px; display: grid; place-items: center; }
#game-tidy-up .tu-pick canvas { display: block; pointer-events: none; }
#game-tidy-up .tu-pick:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
#game-tidy-up .tu-pick.group { box-shadow: 0 0 0 5px #FFC83D, 0 0 22px 6px rgba(255,200,61,.6); }
#game-tidy-up .tu-q { position: absolute; left: 0; top: 0; display: grid; place-items: center; border-radius: 50%; background: #FFFFFF;
  box-shadow: 0 0 0 4px ${OUT}, var(--shadow); font: 800 54px/1 var(--font-display); color: #8E5CE6; animation: tu-bob 2.4s ease-in-out infinite; }
@keyframes tu-bob { 50% { transform: translateY(-8px) rotate(-6deg); } }
`;

/* ---------- the screen ---------- */
function build(el) {
  const stage = el.stage;
  E = { ...el, sizes: document.createElement('div'), bk: [], hot: -1 };
  E.sizes.className = 'sizes';
  E.sizes.setAttribute('role', 'radiogroup');
  el.tools.append(E.sizes);
  E.rug = document.createElement('div');
  E.rug.className = 'tu-rug';
  E.box = document.createElement('div');
  E.box.className = 'tu-box';
  E.box.innerHTML = TOYBOX;
  stage.append(E.rug, E.box);
  for (let i = 0; i < 4; i++) {
    const d = document.createElement('div');
    d.className = 'tu-bk';
    d.innerHTML = BASKET_BACK + BASKET_FRONT + '<div class="tu-tag"><canvas></canvas></div>';
    stage.append(d);
    E.bk.push({ el: d, tag: d.querySelector('.tu-tag'), cv: d.querySelector('.tu-tag canvas'), key: '' });
  }
  E.odd = document.createElement('div');
  E.odd.className = 'tu-odd';
  E.odd.innerHTML = '<div class="tu-shelf"></div><div class="tu-q" aria-hidden="true">?</div>';
  E.picks = [0, 1, 2, 3].map((i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tu-pick';
    b.dataset.i = i;
    b.append(document.createElement('canvas'));
    b.addEventListener('click', () => pickOdd(i));
    E.odd.append(b);
    return { el: b, cv: b.firstChild, painted: '' };
  });
  E.ghost = document.createElement('canvas');
  E.ghost.className = 'tu-ghost';
  E.hand = document.createElement('div');
  E.hand.className = 'tu-hand';
  E.hand.innerHTML = HAND;
  stage.append(E.odd, E.ghost, E.hand);
  E.done = donePanel(el.tray, [{ label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', primary: true, onClick: () => { if (G) begin(newRound(G.R.level), true); } }]);
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => stage.addEventListener(t, up));
  // the iPad put away or the app left: a finger that was down is gone
  document.addEventListener('visibilitychange', () => { if (G && G.drag) endDrag(null); });
  onLang(() => { if (G && !E.screen.hidden) renderLevels(); });
}
function renderLevels() {
  renderSizes(E.sizes, LEVELS, G.R.level, (x) => levelIcon(x.n), (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    saved.set('level', n);
    begin(newRound(n), true);
  });
}
const levelNow = () => { const n = saved.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
function newRound(level) {
  let n = saved.get('count', 0);
  if (!Number.isInteger(n) || n < 0 || n > 1e6) n = 0;
  saved.set('count', n + 1);
  return makeRound(level, n);
}
const save = () => { if (G) saved.set('round', G.R); };

/* ---------- timers and moving things, all stopped on the way out ---------- */
const timers = new Set(), moving = new Set();
function later(ms, f) {
  const t = setTimeout(() => { timers.delete(t); if (G && !E.screen.hidden) f(); }, ms);
  timers.add(t);
}
function anim(el, frames, opts) {
  if (REDUCED) return null;
  try {
    const a = el.animate(frames, opts);
    moving.add(a);
    const off = () => moving.delete(a);
    a.addEventListener('finish', off);
    a.addEventListener('cancel', off);
    return a;
  } catch (e) { return null; }
}
function stopAll() {
  timers.forEach(clearTimeout);
  timers.clear();
  moving.forEach((a) => { try { a.cancel(); } catch (e) { /* gone already */ } });
  moving.clear();
  if (E) { E.hand.style.opacity = '0'; E.ghost.style.opacity = '0'; E.box.classList.remove('open'); }
}

/* ---------- a round ---------- */
function begin(R, fresh) {
  stopAll();
  if (G) G.items.flat().forEach((it) => { it.el.width = it.el.height = 0; it.el.remove(); });
  if (!R) R = makeRound(4, 2);
  G = { R, items: [], drag: null, busy: 0, hint: 0, hints: 0, wrong: new Map(), wide: undefined, oddTries: 0 };
  G.items = R.halves.map((h, hi) => h.items.map((rec, i) => {
    const el = document.createElement('canvas');
    el.className = 'tu-item';
    el.dataset.a = rec.a;
    el.dataset.h = hi;
    FEATS[R.type].forEach((f) => { const v = valOf(rec.a, f); if (v) el.dataset[f] = v; });
    el.setAttribute('aria-label', isBlock(rec.a) ? `${blockOf(rec.a).c} ${blockOf(rec.a).s}` : ptOr('stickers', rec.a, STICKS.get(rec.a).name));
    E.stage.insertBefore(el, E.odd);
    return { rec, a: rec.a, el, h: hi, painted: 0, w: 0, h2: 0, x: 0, y: 0, tilt: Math.round((Math.random() - 0.5) * 14) };
  }));
  E.done.hide();
  save();
  if (E.screen.hidden) return;
  renderLevels();
  layout();
  if (fresh && R.phase === 'sort') {
    spill(curItems().filter((it) => it.rec.b < 0), 200);
    later(500, () => say(WORDS.start));
    if (!taught) later(1500 + curItems().length * 140, () => { if (!taught) demo(); });  // unless she has started already
  }
  armHint();
}
const curHalf = () => G.R.halves[G.R.half];
const curItems = () => G.items[G.R.half];

/* ---------- laying it out ---------- */
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 80 || H < 80) return;
  if (G.drag) endDrag(null);
  const R = G.R, half = curHalf(), grid = half.feats.length === 2, n = half.baskets.length, wide = W > H * 1.12;
  // turned the other way: the toys still on the floor spread out again over the new floor
  if (G.wide !== undefined && G.wide !== wide) curItems().forEach((it) => { if (it.rec.b < 0) it.rec.fx = it.rec.fy = null; });
  G.wide = wide;
  const pad = Math.round(Math.max(10, Math.min(22, W * 0.022)));
  const cols = grid ? 2 : n, rows = grid ? 2 : 1;
  const zone = grid && wide ? { x: W * 0.46, y: 0, w: W * 0.54, h: H }
    : { x: 0, w: W, h: grid ? H * 0.56 : Math.max(150, Math.min(H * (wide ? 0.5 : 0.38), 420)) };
  if (zone.y === undefined) zone.y = H - zone.h;
  // each basket: bw wide, 0.85 bw tall, with room above it for the toys peeking out
  const bw = Math.floor(Math.min((zone.w - pad * (cols + 1)) / cols, (zone.h - pad * (rows + 1)) / rows / 1.1, 320));
  const bh = Math.round(bw * 0.85), cellH = bw * 1.1;
  // along the bottom, the baskets take only the height they need
  if (!(grid && wide)) { zone.h = Math.min(zone.h, rows * cellH + (rows + 0.6) * pad); zone.y = H - zone.h; }
  const gx = zone.x + (zone.w - cols * bw - (cols - 1) * pad) / 2, gy = zone.y + (zone.h - rows * cellH - (rows - 1) * pad) / 2;
  G.bk = half.baskets.map((v, i) => ({ x: Math.round(gx + (i % cols) * (bw + pad)), y: Math.round(gy + Math.floor(i / cols) * (cellH + pad) + bw * 0.25), w: bw, h: bh, v }));
  const odd = R.phase !== 'sort';
  // the floor: beside or above the baskets, or all of it once they're put away
  const F = G.floor = odd ? { x: pad, y: pad, w: W - 2 * pad, h: H - 2 * pad }
    : grid && wide ? { x: pad, y: pad, w: zone.x - 2 * pad, h: H - 2 * pad } : { x: pad, y: pad, w: W - 2 * pad, h: zone.y - pad * 1.2 };
  // the rug: the whole room, the baskets standing on it too
  E.rug.style.width = W - pad + 'px';
  E.rug.style.height = H - pad + 'px';
  E.rug.style.transform = `translate(${pad / 2}px, ${pad / 2}px)`;
  // the toy box in the floor's top left corner
  const boxW = Math.round(Math.max(100, Math.min(210, Math.min(F.w, F.h) * 0.36))), boxH = Math.round(boxW * 0.85);
  G.box = { x: F.x + pad * 0.6, y: F.y + pad * 0.6 + boxW * 0.06, w: boxW, h: boxH };
  Object.assign(E.box.style, { left: G.box.x + 'px', top: G.box.y + 'px', width: boxW + 'px', height: boxH + 'px' });
  G.mouth = { x: G.box.x + boxW * 0.5, y: G.box.y + boxH * 0.38 };
  E.bk.forEach((b, i) => {
    const g = G.bk[i], on = !odd && !!g;
    b.el.hidden = !on;
    if (!on) return;
    Object.assign(b.el.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' });
    ['color', 'kind', 'shape'].forEach((f) => { if (g.v[f]) b.el.dataset[f] = g.v[f]; else delete b.el.dataset[f]; });
    b.el.dataset.i = i;
    const tw = Math.round(g.w * (grid ? 0.66 : 0.6)), th = Math.round(g.w * 0.4);
    Object.assign(b.tag.style, { width: tw + 'px', height: th + 'px', left: Math.round((g.w - tw) / 2) + 'px', top: Math.round(g.h * 0.4) + 'px', rotate: `${(i % 2 ? 2.5 : -2.5)}deg` });
    const key = JSON.stringify(g.v) + tw + 'x' + th;
    if (b.key !== key) { drawTag(b.cv, g.v, tw - 10, th - 10); b.key = key; }
    b.tag.setAttribute('aria-label', parts(g.v).map(tr).join(', '));
  });
  // the toys: the size that lets them spread over the floor without piling up
  const cnt = Math.max(4, curItems().length), free = Math.max(1, F.w * F.h - boxW * boxH);
  G.S = Math.round(Math.max(70, Math.min(165, Math.sqrt(free / (cnt * 2.6)), F.h * 0.42)));
  const fresh = curItems().filter((it) => it.rec.b < 0 && it.rec.fx === null);
  if (fresh.length) scatter(fresh);
  G.items.forEach((list, hi) => list.forEach((it) => placeItem(it, hi === R.half && !odd)));
  layoutOdd();
}
const parts = (v) => ['color', 'kind', 'shape'].filter((f) => v[f]).map((f) => nameOfVal(f, v[f]));
// Spread toys over the floor: a jittered grid, clear of the toy box, a spot each.
function scatter(list) {
  const F = G.floor, S = G.S, B = G.box, cand = [];
  const cols = Math.max(2, Math.floor(F.w / (S * 1.15))), rows = Math.max(1, Math.floor(F.h / (S * 1.1)));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = F.x + ((c + 0.5) * F.w) / cols, y = F.y + ((r + 0.5) * F.h) / rows;
    if (x < B.x + B.w + S * 0.35 && y < B.y + B.h + S * 0.3) continue;
    if (curItems().some((it) => it.rec.b < 0 && it.rec.fx !== null && !list.includes(it) && Math.hypot(it.x - x, it.y - y) < S * 0.7)) continue;
    cand.push([x, y]);
  }
  if (!cand.length) cand.push([F.x + F.w * 0.6, F.y + F.h * 0.6]);
  shuffle(cand);
  list.forEach((it, i) => {
    const [x, y] = cand[i % cand.length], j = i >= cand.length ? S * 0.3 : S * 0.12;
    it.rec.fx = Math.max(0, Math.min(1, (x + (Math.random() - 0.5) * j - F.x) / F.w));
    it.rec.fy = Math.max(0, Math.min(1, (y + (Math.random() - 0.5) * j - F.y) / F.h));
  });
  save();
}
const transformOf = (it, x, y, s, tilt) => `translate(${(x - it.w / 2).toFixed(1)}px, ${(y - it.h / 2).toFixed(1)}px) scale(${s}) rotate(${tilt}deg)`;
function floorSpot(it) {
  const F = G.floor, S = G.S;
  return { x: Math.max(F.x + S * 0.45, Math.min(F.x + F.w - S * 0.45, F.x + it.rec.fx * F.w)), y: Math.max(F.y + S * 0.45, Math.min(F.y + F.h - S * 0.45, F.y + it.rec.fy * F.h)) };
}
// Where a toy in basket j sits: along its rim, the k-th of m.
function basketSpot(it) {
  const list = curItems().filter((x) => x.rec.b === it.rec.b), k = list.indexOf(it), m = list.length, g = G.bk[it.rec.b];
  const spread = m < 2 ? 0 : (k / (m - 1) - 0.5) * Math.min(0.56, 0.2 * (m - 1));
  return { x: g.x + g.w * (0.5 + spread), y: g.y + g.h * 0.1 - (k % 2) * g.w * 0.04, s: (g.w * 0.5) / G.S };
}
function placeItem(it, on) {
  it.el.hidden = !on;
  if (!on) { it.el.classList.remove('tu-in', 'tu-up'); return; }
  paintItem(it, G.S);
  it.el.style.opacity = '';
  if (it.rec.b >= 0) {
    const p = basketSpot(it);
    Object.assign(it, { x: p.x, y: p.y });
    it.el.classList.add('tu-in');
    it.el.style.transform = transformOf(it, p.x, p.y, p.s, it.tilt);
  } else {
    const p = floorSpot(it);
    Object.assign(it, { x: p.x, y: p.y });
    it.el.classList.remove('tu-in');
    it.el.style.transform = transformOf(it, p.x, p.y, 1, it.tilt);
  }
}

/* ---------- dragging toys ---------- */
const stagePt = (e) => { const b = E.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
// The toy under a finger, the top one first; a near miss still picks up the closest.
function itemAt(pt) {
  const list = curItems().filter((it) => it.rec.b < 0).reverse();
  for (const it of list) if (Math.abs(pt.x - it.x) < it.w / 2 && Math.abs(pt.y - it.y) < it.h / 2) return it;
  let best = null, bd = Infinity;
  for (const it of list) { const d = Math.hypot(pt.x - it.x, pt.y - it.y); if (d < bd) { bd = d; best = it; } }
  return bd < G.S * 0.75 ? best : null;
}
// The basket at a point, generous: anywhere over it or just around it, the nearest one.
function basketAt(x, y, slack) {
  let best = -1, bd = Infinity;
  (G.bk || []).forEach((g, i) => {
    if (x < g.x - slack || x > g.x + g.w + slack || y < g.y - g.h * 0.4 - slack || y > g.y + g.h + slack) return;
    const d = Math.hypot(x - (g.x + g.w / 2), y - (g.y + g.h * 0.35));
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
function down(e) {
  if (!G || (e.pointerType === 'mouse' && e.button !== 0) || (e.target.closest && e.target.closest('button'))) return;
  if (G.drag && e.isPrimary) endDrag(null);  // the first finger of a new touch: the old one's lift got lost
  if (G.drag || G.R.phase !== 'sort' || performance.now() < G.busy) return;
  const pt = stagePt(e), it = itemAt(pt);
  poke();
  if (!it) { const j = basketAt(pt.x, pt.y, 0); if (j >= 0) tapBasket(j); return; }
  e.preventDefault();
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  stopDemo();
  it.el.getAnimations().forEach((a) => a.cancel());
  G.drag = { it, id: e.pointerId, dx: it.x - pt.x, dy: it.y - pt.y, sx: pt.x, sy: pt.y, moved: false };
  it.el.classList.add('tu-up');
  it.el.style.transform = transformOf(it, it.x, it.y, 1.15, 0);
  sfx.lift();
}
function move(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  const pt = stagePt(e);
  if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > 8) d.moved = true;
  d.it.x = pt.x + d.dx;
  d.it.y = pt.y + d.dy;
  d.it.el.style.transform = transformOf(d.it, d.it.x, d.it.y, 1.15, 0);
  hot(d.moved ? basketAt(d.it.x, d.it.y, G.bk[0].w * 0.2) : -1);
}
function up(e) {
  if (G && G.drag && G.drag.id === e.pointerId) endDrag(e.type === 'pointerup' ? e : null);
}
function hot(j) {
  if (E.hot === j) return;
  E.hot = j;
  E.bk.forEach((b, i) => b.el.classList.toggle('hot', i === j));
}
// Let go of the toy being dragged: dropped (e), or put back where it was (no e: a lost touch, a turn, leaving).
function endDrag(e) {
  const d = G.drag, it = d.it;
  G.drag = null;
  hot(-1);
  it.el.classList.remove('tu-up');
  poke();
  if (!e || !d.moved) {
    placeItem(it, true);
    if (e) { anim(it.el, [{ transform: it.el.style.transform }, { transform: transformOf(it, it.x, it.y - G.S * 0.15, 1.08, -it.tilt) }, { transform: it.el.style.transform }], { duration: 320, easing: 'ease-out' }); sfx.pick(3); }
    return;
  }
  const j = basketAt(it.x, it.y, G.bk[0].w * 0.2);
  if (j < 0) {
    // on the floor: it stays where it was put
    const F = G.floor;
    it.rec.fx = Math.max(0, Math.min(1, (it.x - F.x) / F.w));
    it.rec.fy = Math.max(0, Math.min(1, (it.y - F.y) / F.h));
    const from = it.el.style.transform;
    placeItem(it, true);
    anim(it.el, [{ transform: from }, { transform: it.el.style.transform }], { duration: 180, easing: 'ease-out' });
    sfx.drop();
    save();
    return;
  }
  const right = rightBasket(curHalf(), it.a);
  if (j === right) sortInto(it, j);
  else bounceBack(it, j, right);
}
function sortInto(it, j) {
  taught = true;
  const from = it.el.style.transform, n = curItems().filter((x) => x.rec.b >= 0).length;
  it.rec.b = j;
  curItems().filter((x) => x.rec.b === j).forEach((x) => { if (x !== it) placeItem(x, true); });
  placeItem(it, true);
  it.el.classList.add('tu-up');
  const a = anim(it.el, [{ transform: from }, { transform: it.el.style.transform }], { duration: 260, easing: 'cubic-bezier(.3,.7,.4,1)' });
  const settle = () => it.el.classList.remove('tu-up');
  if (a) a.addEventListener('finish', settle); else settle();
  later(300, settle);
  const g = G.bk[j], s = E.stage.getBoundingClientRect();
  sfx.tidyTuck(n);
  sparkle(s.left + g.x + g.w / 2, s.top + g.y + g.h * 0.15, SPARKS, 7, g.w * 0.45);
  E.bk[j].el.querySelectorAll('svg').forEach((v) => anim(v, [{ transform: 'none' }, { transform: 'scale(1.05, .95)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }));
  G.wrong.delete(it);
  save();
  if (curItems().every((x) => x.rec.b >= 0)) { G.busy = performance.now() + 900; later(650, afterHalf); }
}
// The wrong basket: the toy hops softly back to its spot, and after two tries its own basket's tag glows.
function bounceBack(it, j, right) {
  const from = it.el.style.transform;
  placeItem(it, true);
  const to = it.el.style.transform, mx = (it.x + G.bk[j].x + G.bk[j].w / 2) / 2;
  it.el.classList.add('tu-up');
  const a = anim(it.el, [{ transform: from }, { transform: transformOf(it, mx, Math.min(it.y, G.bk[j].y) - G.S * 0.5, 1.05, 10), offset: 0.45 }, { transform: to }], { duration: 560, easing: 'ease-in-out' });
  const settle = () => it.el.classList.remove('tu-up');
  if (a) a.addEventListener('finish', settle); else settle();
  later(600, settle);
  sfx.oops();
  anim(E.bk[j].tag, [0, -7, 6, -4, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 420, easing: 'ease-in-out' });
  const n = (G.wrong.get(it) || 0) + 1;
  G.wrong.set(it, n);
  if (n >= 2) glow(right);
}
function glow(j) {
  const t = E.bk[j] && E.bk[j].tag;
  if (!t) return;
  t.classList.remove('glow');
  void t.offsetWidth;
  t.classList.add('glow');
  later(3400, () => t.classList.remove('glow'));
}
// A tap on a basket: its tag wiggles and, with the sound on, says what goes in it.
function tapBasket(j) {
  const g = G.bk[j];
  if (!g) return;
  anim(E.bk[j].tag, [{ transform: 'scale(1)' }, { transform: 'scale(1.1) rotate(-4deg)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
  sfx.pick(j + 2);
  const p = parts(g.v);
  say({ en: p.map((x) => x.en).join('. '), pt: p.map((x) => x.pt).join('. ') });
}

/* ---------- the toy box: spilling out, putting away ---------- */
function spill(list, delay) {
  if (!list.length) return;
  E.box.classList.add('open');
  sfx.tidyLid(true);
  // hands off until the last one lands (and not a moment longer: a quick finger mustn't be ignored)
  G.busy = Math.max(G.busy, performance.now() + delay + (list.length - 1) * 140 + 560);
  list.forEach((it, i) => {
    const to = it.el.style.transform, from = transformOf(it, G.mouth.x, G.mouth.y, 0.3, 0);
    // the arc's top stays inside the room
    const peak = transformOf(it, (G.mouth.x + it.x) / 2, Math.max(G.S * 0.45, Math.min(G.mouth.y, it.y) - G.S * 0.9), 0.85, it.tilt * 2);
    const t = delay + i * 140;
    anim(it.el, [{ transform: from, opacity: 0 }, { transform: from, opacity: 1, offset: 0.05 }, { transform: peak, offset: 0.5 }, { transform: to }],
      { duration: 620, delay: t, easing: 'ease-out', fill: 'backwards' });
    later(t, () => sfx.tidySpill(i));
  });
  later(delay + list.length * 140 + 700, () => { E.box.classList.remove('open'); sfx.tidyLid(false); });
}
// Toys from the baskets fly back into the box.
function putAway(list) {
  if (!list.length) return;
  E.box.classList.add('open');
  sfx.whoosh();
  list.forEach((it, i) => {
    it.el.classList.remove('tu-in');
    it.el.classList.add('tu-up');
    const from = it.el.style.transform, to = transformOf(it, G.mouth.x, G.mouth.y, 0.3, 0);
    const peak = transformOf(it, (G.mouth.x + it.x) / 2, Math.max(G.S * 0.4, Math.min(G.mouth.y, it.y) - G.S), 0.7, 0);
    it.el.style.transform = to;
    it.el.style.opacity = '0';
    anim(it.el, [{ transform: from, opacity: 1 }, { transform: peak, opacity: 1, offset: 0.5 }, { transform: to, opacity: 1, offset: 0.92 }, { transform: to, opacity: 0 }],
      { duration: 600, delay: i * 60, easing: 'ease-in', fill: 'backwards' });
  });
  later(600 + list.length * 60, () => { list.forEach((it) => { it.el.hidden = true; it.el.classList.remove('tu-up'); }); E.box.classList.remove('open'); sfx.tidyLid(false); });
}
// Every toy of this half is sorted: on to the next half (the rule changes), or to the odd one out.
function afterHalf() {
  if (!G || G.R.phase !== 'sort' || !curItems().every((x) => x.rec.b >= 0)) return;
  const R = G.R, old = curItems().slice();
  G.wrong.clear();
  if (R.half + 1 < R.halves.length) {
    R.half++;
    save();
    G.busy = performance.now() + 2600;
    putAway(old);
    // the baskets change: with stars and a word at 5, quietly at 6
    const quiet = R.level >= 6;
    later(700, () => {
      layout();
      curItems().forEach((it) => { it.el.style.opacity = '0'; });
      E.bk.forEach((b, i) => {
        if (b.el.hidden) return;
        if (quiet) anim(b.tag, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        else {
          anim(b.tag, [{ transform: 'rotateY(90deg) scale(1.1)' }, { transform: 'rotateY(0deg) scale(1.1)', offset: 0.6 }, { transform: 'none' }], { duration: 600, delay: i * 120, easing: 'ease-out' });
          later(i * 120 + 200, () => sparkle(...mid(b.tag), SPARKS, 10, 70));
        }
      });
      if (!quiet) { sfx.magic(); later(500, () => say(WORDS.changed)); }
    });
    later(quiet ? 1100 : 1700, () => { curItems().forEach((it) => { it.el.style.opacity = ''; }); spill(curItems(), 0); });
    armHint();
    return;
  }
  R.phase = 'odd';
  save();
  G.busy = performance.now() + 1600;
  putAway(old);
  later(700, () => {
    E.bk.forEach((b) => { if (!b.el.hidden) anim(b.el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 300, easing: 'ease-in' }); });
  });
  later(1000, () => { layout(); showOdd(true); });
}

/* ---------- which one doesn't belong? ---------- */
function layoutOdd() {
  const R = G.R, on = R.phase !== 'sort';
  E.odd.hidden = !on;
  if (!on) return;
  const F = G.floor, B = G.box, top = B.y + B.h + 8, bottom = F.y + F.h - 16, gap = Math.max(10, Math.min(26, F.w * 0.025));
  const S = Math.floor(Math.max(66, Math.min((F.w * 0.9 - 5 * gap) / 4, (bottom - top) * 0.5, 200)));
  const qs = Math.round(Math.max(64, Math.min(110, S * 0.6))), shH = Math.round(S * 0.12 + 14);
  const y0 = Math.max(top, top + (bottom - top - (qs + 18 + S + shH)) / 2);
  const sw = 4 * S + 5 * gap, sx = F.x + (F.w - sw) / 2, base = y0 + qs + 18 + S - 8;
  const shelf = E.odd.querySelector('.tu-shelf'), q = E.odd.querySelector('.tu-q');
  Object.assign(shelf.style, { width: sw + 'px', height: shH + 'px', transform: `translate(${sx}px, ${base}px)` });
  Object.assign(q.style, { width: qs + 'px', height: qs + 'px', left: Math.round(F.x + F.w / 2 - qs / 2) + 'px', top: Math.round(y0) + 'px', fontSize: Math.round(qs * 0.6) + 'px' });
  E.odd.querySelector('.tu-q').hidden = R.phase === 'done';
  E.picks.forEach((p, i) => {
    const a = R.odd.items[i], gone = R.phase === 'done' && i === R.odd.ans;
    p.el.hidden = gone;
    p.el.dataset.a = a;
    ['color', 'kind', 'shape'].forEach((f) => { const v = valOf(a, f); if (v) p.el.dataset[f] = v; else delete p.el.dataset[f]; });
    p.el.setAttribute('aria-label', isBlock(a) ? `${blockOf(a).c} ${blockOf(a).s}` : ptOr('stickers', a, STICKS.get(a).name));
    const key = a + S;
    if (p.painted !== key) {
      p.painted = key;
      const it = { a, el: p.cv, painted: 0 };
      paintItem(it, S);
      p.w = it.w;
      p.h = it.h;
    }
    Object.assign(p.el.style, { width: S + 'px', height: S + 'px', transform: `translate(${sx + gap + i * (S + gap)}px, ${base - S + 8}px)` });
    p.el.classList.remove('group');
  });
  if (R.phase !== 'done' && !E.done.el.hidden) E.done.hide();
  if (R.phase === 'done' && E.done.el.hidden) E.done.show(WORDS.done, false);
}
function showOdd(fresh) {
  if (!G || G.R.phase !== 'odd') return;
  G.oddTries = 0;
  if (fresh) {
    E.picks.forEach((p, i) => anim(p.el, [{ transform: `${p.el.style.transform} scale(.2)`, opacity: 0 }, { transform: `${p.el.style.transform} scale(1.1)`, opacity: 1, offset: 0.7 }, { transform: p.el.style.transform }],
      { duration: 420, delay: i * 130, easing: 'ease-out', fill: 'backwards' }));
    E.picks.forEach((p, i) => later(i * 130, () => sfx.pop(i + 2)));
    later(700, () => say(WORDS.odd));
  }
  armHint();
}
function pickOdd(i) {
  if (!G || G.R.phase !== 'odd' || performance.now() < G.busy) return;
  poke();
  const p = E.picks[i], R = G.R;
  if (i !== R.odd.ans) {
    sfx.oops();
    anim(p.el, [0, -8, 7, -4, 0].map((d) => ({ transform: `${p.el.style.transform} rotate(${d}deg)` })), { duration: 450, easing: 'ease-in-out' });
    if (++G.oddTries >= 2) showGroup();
    return;
  }
  R.phase = 'done';
  saved.set('found', Math.min(1e6, (+saved.get('found', 0) || 0) + 1));
  save();
  clearTimeout(G.hint);
  // the odd one hops off the shelf and back into the toy box; the other three bounce together
  const from = p.el.style.transform, B = G.box, S = parseFloat(p.el.style.width) || 100;
  const to = `translate(${B.x + B.w / 2 - S / 2}px, ${B.y + B.h * 0.38 - S / 2}px) scale(.3)`;
  sparkle(...mid(p.el), SPARKS, 12, S * 0.8);
  sfx.chime();
  E.box.classList.add('open');
  const a = anim(p.el, [{ transform: from }, { transform: `${from} translateY(-${Math.round(S * 0.6)}px) scale(1.15)`, offset: 0.3 }, { transform: to, opacity: 1, offset: 0.9 }, { transform: to, opacity: 0 }], { duration: 900, easing: 'ease-in-out' });
  const gone = () => { p.el.hidden = true; };
  if (a) a.addEventListener('finish', gone); else gone();
  E.picks.forEach((q, k) => { if (k !== i) anim(q.el, [{ transform: q.el.style.transform }, { transform: `${q.el.style.transform} translateY(-18px)` }, { transform: q.el.style.transform }], { duration: 380, delay: 300 + k * 90, easing: 'ease-out' }); });
  later(950, () => { gone(); E.box.classList.remove('open'); sfx.tidyLid(false); });
  later(1100, celebrate);
}
function showGroup() {
  E.picks.forEach((q, k) => { if (k !== G.R.odd.ans) q.el.classList.add('group'); });
  later(2600, () => E.picks.forEach((q) => q.el.classList.remove('group')));
}
function celebrate() {
  if (!G || G.R.phase !== 'done') return;
  E.odd.querySelector('.tu-q').hidden = true;
  sfx.fanfare();
  const cols = [...new Set(G.R.odd.items.map((a) => valOf(a, 'color')).filter(Boolean).map((c) => COLORS[c].hex))];
  confetti([...cols, ...SPARKS]);
  E.done.show(WORDS.done);
  later(300, () => say(WORDS.done));
}

/* ---------- showing her how ---------- */
function stopDemo() {
  if (!E) return;
  [E.hand, E.ghost].forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.style.opacity = '0'; });
}
// The hand picks up a toy and carries a ghost of it to its basket.
function demo() {
  if (!G || G.drag || G.R.phase !== 'sort' || E.screen.hidden) return;
  const it = curItems().find((x) => x.rec.b < 0 && !x.el.hidden);
  if (!it || REDUCED) return;
  const j = rightBasket(curHalf(), it.a), g = G.bk[j];
  if (!g) return;
  const tx = g.x + g.w / 2, ty = g.y + g.h * 0.05;
  const gc = fitCanvas(E.ghost, it.w, it.h);
  gc.clearRect(0, 0, it.w, it.h);
  try { gc.drawImage(it.el, 0, 0, it.w, it.h); } catch (e) { /* not drawn yet */ }
  const at = (x, y, s) => transformOf(it, x, y, s, 0);
  const hand = (x, y, s = 1) => `translate(${x - 27}px, ${y - 3}px) scale(${s})`;
  const opts = { duration: 2000, easing: 'ease-in-out' };
  anim(E.ghost, [{ transform: at(it.x, it.y, 1), opacity: 0 }, { transform: at(it.x, it.y, 1.1), opacity: 0.75, offset: 0.2 }, { transform: at(tx, ty, 0.9), opacity: 0.75, offset: 0.75 }, { transform: at(tx, ty, 0.5), opacity: 0 }], opts);
  anim(E.hand, [{ transform: hand(it.x + 30, it.y + 40), opacity: 0 }, { transform: hand(it.x, it.y, 0.92), opacity: 1, offset: 0.2 }, { transform: hand(tx, ty, 0.92), opacity: 1, offset: 0.75 }, { transform: hand(tx + 20, ty + 30), opacity: 0 }], opts);
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hint);
  if (G.hints >= 3 || G.R.phase === 'done') return;
  G.hint = setTimeout(() => {
    if (!G || E.screen.hidden || G.drag) return;
    G.hints++;
    if (G.R.phase === 'sort') demo();
    else if (G.R.phase === 'odd') showGroup();
    armHint();
  }, 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

addGame({
  id: 'tidy-up',
  name: { en: 'Tidy-Up Baskets', pt: 'Hora de Arrumar' },
  tile: { color: '#DCF3EF', art: TILE },
  css: CSS,
  sounds: {
    // a toy lands in a basket: a soft wicker pat, and a note that climbs as the baskets fill
    tidyTuck: (m, t0, n) => {
      hiss(m, t0, { filter: 'lowpass', f: 900, vol: 0.1, dur: 0.08 });
      blip(m, t0, { f: 240, to: 150, vol: 0.16, dur: 0.12, rise: 0.003 });
      mallet(m, t0 + 0.05, penta(3 + (n % 8)), 0.17, 0.5);
    },
    // a toy tumbling out of the box, each one a little higher
    tidySpill: (m, t0, i) => { bubble(m, t0, penta(i % 9) * 0.75, 0.08); blip(m, t0 + 0.03, { f: 300, to: 180, vol: 0.08, dur: 0.08 }); },
    // the toy box lid, up or down
    tidyLid: (m, t0, open) => { blip(m, t0, { type: 'triangle', f: open ? 260 : 420, to: open ? 480 : 220, vol: 0.06, dur: 0.16, rise: 0.02 }); if (!open) blip(m, t0 + 0.14, { f: 180, to: 120, vol: 0.12, dur: 0.08 }); },
  },
  build,
  show() {
    if (!G) {
      const R = saved.get('round', null), lv = levelNow();
      let ok = false;
      try { ok = validRound(R) && R.level === lv; } catch (e) { ok = false; }
      begin(ok ? R : newRound(lv), !ok);
      if (!ok) return;
    } else {
      renderLevels();
      layout();
    }
    // left halfway through a step: finish it now
    if (G.R.phase === 'sort' && curItems().every((x) => x.rec.b >= 0)) afterHalf();
    else if (G.R.phase === 'odd') showOdd(false);
    armHint();
  },
  hide() {
    if (!G) return;
    if (G.drag) endDrag(null);
    clearTimeout(G.hint);
    stopAll();
    G.busy = 0;
    hot(-1);
    save();
  },
  layout,
});
