// games/shadow-fill.js: Shadow Shapes. Flat shapes dragged from a tray fill a shadow; full, it turns into a little
// character in colour, with eyes, that moves and joins a gallery. Three levels: 2 or 3 pieces with their outlines shown,
// 4 or 5 pieces some of which need turning, and tangram sets that need turning and flipping.
const store = gameStore('shadow-fill');
let G = null;   // the game while it is open: its elements, saved progress and the round on the board

/*FIGS*/
// Each figure: parts are polygons (p: x, y, x, y, ...) or half circles (semi: [cx, cy, r, bulge]; bulge 0 is up,
// 90 right, 180 down, 270 left), in units, with the colour they turn when the figure comes alive. e: eyes, er: eye
// size, m: a smile [x, y, width], dots: [x, y, r] spots in white, anim: how it moves when it's done. v: the shape's
// version, once it has been redrawn, so a half-filled one saved before isn't put back into the new shape.
// Pieces meet along their edges, never only at a corner: the test in tools/tests/shadow-fill.mjs measures it.
const rect = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];
const FIGS = [
  // ---- level 1: 2 or 3 big pieces, already the right way round, with their outlines drawn in the shadow
  { id: 'house', lvl: 1, name: { en: 'House', pt: 'Casa' }, a: { en: 'a house', pt: 'uma casa' }, anim: 'hop',
    parts: [{ p: rect(0.5, 3, 5, 4), c: '#FFD447' }, { p: [0, 3, 6, 3, 3, 0], c: '#EF3E5C' }],
    e: [[2.1, 4.7], [3.9, 4.7]], er: 0.42, m: [3, 5.55, 1] },
  { id: 'ice-cream', lvl: 1, name: { en: 'Ice Cream', pt: 'Gelado' }, a: { en: 'an ice cream', pt: 'um gelado' }, anim: 'wiggle',
    parts: [{ semi: [3, 3, 2.5, 0], c: '#FF8FB1' }, { p: [0.5, 3, 5.5, 3, 3, 8.5], c: '#F2B15E' }],
    e: [[2.2, 1.95], [3.8, 1.95]], er: 0.38, m: [3, 2.5, 0.8], dots: [[1.6, 2.7, 0.18], [4.5, 2.6, 0.18], [3, 1.1, 0.18]] },
  { id: 'rocket', lvl: 1, name: { en: 'Rocket', pt: 'Foguetão' }, a: { en: 'a rocket', pt: 'um foguetão' }, anim: 'fly',
    parts: [{ p: rect(1, 3, 3, 4.5), c: '#E3EAF6' }, { p: [1, 3, 4, 3, 2.5, 0.5], c: '#EF3E5C' }, { semi: [2.5, 7.5, 1.5, 180], c: '#FF8A33' }],
    e: [[2, 4.7], [3, 4.7]], er: 0.36, m: [2.5, 5.45, 0.8] },
  { id: 'mushroom', lvl: 1, name: { en: 'Mushroom', pt: 'Cogumelo' }, a: { en: 'a mushroom', pt: 'um cogumelo' }, anim: 'hop',
    parts: [{ semi: [3, 3.5, 3, 0], c: '#EF3E5C' }, { p: rect(1.8, 3.5, 2.4, 3.5), c: '#FFF1D6' }],
    e: [[2.45, 4.75], [3.55, 4.75]], er: 0.34, m: [3, 5.45, 0.7], dots: [[1.5, 2.5, 0.45], [3, 1.4, 0.5], [4.5, 2.5, 0.45]] },
  { id: 'tree', lvl: 1, name: { en: 'Tree', pt: 'Árvore' }, a: { en: 'a tree', pt: 'uma árvore' }, anim: 'sway',
    parts: [{ p: [0, 5, 6, 5, 3, 0], c: '#57C15A' }, { p: rect(2.2, 5, 1.6, 2.5), c: '#A0673B' }],
    e: [[2.4, 3.45], [3.6, 3.45]], er: 0.36, m: [3, 4.15, 0.8] },
  { id: 'fish', lvl: 1, v: 2, name: { en: 'Fish', pt: 'Peixe' }, a: { en: 'a fish', pt: 'um peixe' }, anim: 'swim',
    parts: [{ p: [0, 2.5, 2.5, 0, 4.5, 1.5, 4.5, 3.5, 2.5, 5], c: '#FF8A33' }, { p: [4.5, 1.5, 6.8, 0.3, 6.8, 4.7, 4.5, 3.5], c: '#FFD447' }],
    e: [[1.55, 2.05]], er: 0.42, m: [1.2, 2.95, 0.6] },
  { id: 'cat', lvl: 1, name: { en: 'Cat', pt: 'Gato' }, a: { en: 'a cat', pt: 'um gato' }, anim: 'wiggle',
    parts: [{ p: rect(0, 2, 5, 4.5), c: '#FF9F45' }, { p: [0, 2, 2, 2, 0, 0], c: '#FF9F45' }, { p: [5, 2, 3, 2, 5, 0], c: '#FF9F45' }],
    e: [[1.55, 3.8], [3.45, 3.8]], er: 0.42, m: [2.5, 4.75, 0.9], whiskers: [2.5, 4.55] },
  { id: 'boat', lvl: 1, name: { en: 'Boat', pt: 'Barco' }, a: { en: 'a boat', pt: 'um barco' }, anim: 'rock',
    parts: [{ semi: [3.5, 5, 3.5, 180], c: '#4BA6E6' }, { p: [1, 5, 3.3, 5, 3.3, 1], c: '#FFFFFF' }, { p: [3.7, 5, 5.8, 5, 3.7, 2], c: '#FFD447' }],
    e: [[2.6, 6.1], [4.4, 6.1]], er: 0.4, m: [3.5, 6.85, 0.9] },

  // ---- level 2: 4 or 5 pieces, some of them turned, and only the shadow's outer edge
  { id: 'castle', lvl: 2, name: { en: 'Castle', pt: 'Castelo' }, a: { en: 'a castle', pt: 'um castelo' }, anim: 'wiggle',
    parts: [{ p: rect(0, 2, 2, 6), c: '#FF8FB1' }, { p: rect(5, 2, 2, 6), c: '#FF8FB1' }, { p: rect(2, 4, 3, 4), c: '#FFC2D6' },
      { p: [0, 2, 2, 2, 1, 0], c: '#8E5CE6' }, { p: [5, 2, 7, 2, 6, 0], c: '#8E5CE6' }],
    e: [[3, 5.4], [4, 5.4]], er: 0.34, m: [3.5, 6.1, 0.8] },
  { id: 'butterfly', lvl: 2, name: { en: 'Butterfly', pt: 'Borboleta' }, a: { en: 'a butterfly', pt: 'uma borboleta' }, anim: 'flap',
    parts: [{ p: rect(3.3, 0.8, 1.4, 5.4), c: '#6A4FA3' }, { semi: [3.3, 2.5, 1.7, 270], c: '#FF8FB1' }, { semi: [4.7, 2.5, 1.7, 90], c: '#FF8FB1' },
      { p: [3.3, 4.2, 3.3, 6.2, 1.3, 4.2], c: '#8E5CE6' }, { p: [4.7, 4.2, 6.7, 4.2, 4.7, 6.2], c: '#8E5CE6' }],
    e: [[3.68, 1.55], [4.32, 1.55]], er: 0.25, m: [4, 2.15, 0.5] },
  { id: 'bird', lvl: 2, name: { en: 'Bird', pt: 'Passarinho' }, a: { en: 'a bird', pt: 'um passarinho' }, anim: 'hop',
    parts: [{ semi: [3, 4, 3, 180], c: '#4BA6E6' }, { p: rect(3.5, 1.5, 2.5, 2.5), c: '#4BA6E6' }, { p: [6, 2.1, 7.5, 2.75, 6, 3.4], c: '#FFC83D' },
      { p: [0, 4, 2, 4, 0, 2], c: '#2F7FD8' }],
    e: [[4.95, 2.55]], er: 0.4, m: [5.3, 3.35, 0.5] },
  { id: 'train', lvl: 2, name: { en: 'Train', pt: 'Comboio' }, a: { en: 'a train', pt: 'um comboio' }, anim: 'hop',
    parts: [{ p: rect(0, 1, 2.5, 4), c: '#EF3E5C' }, { p: rect(2.5, 2.5, 4, 2.5), c: '#4BA6E6' }, { p: rect(4.8, 1, 1, 1.5), c: '#4F5D7C' },
      { semi: [1.3, 5, 1.1, 180], c: '#FFD447' }, { semi: [4.9, 5, 1.1, 180], c: '#FFD447' }],
    e: [[0.85, 2.3], [1.65, 2.3]], er: 0.32, m: [1.25, 3.05, 0.7] },
  { id: 'snail', lvl: 2, name: { en: 'Snail', pt: 'Caracol' }, a: { en: 'a snail', pt: 'um caracol' }, anim: 'hop',
    parts: [{ semi: [3, 4.5, 2.5, 0], c: '#8E5CE6' }, { p: rect(0, 4.5, 7.3, 1.2), c: '#FFD447' }, { p: rect(5.5, 2, 1.8, 2.5), c: '#FFD447' },
      { p: [0, 4.5, 0, 5.7, -1.5, 5.7], c: '#FFD447' }],
    e: [[6.05, 2.85], [6.75, 2.85]], er: 0.28, m: [6.4, 3.6, 0.6] },
  { id: 'tulip', lvl: 2, v: 2, name: { en: 'Tulip', pt: 'Tulipa' }, a: { en: 'a tulip', pt: 'uma tulipa' }, anim: 'sway',
    parts: [{ p: [1, 3, 5, 3, 4.75, 4.1, 4.1, 4.75, 3.3, 5, 2.7, 5, 1.9, 4.75, 1.25, 4.1], c: '#EF3E5C' }, { p: [1, 3, 3, 3, 1, 1], c: '#EF3E5C' }, { p: [3, 3, 5, 3, 5, 1], c: '#EF3E5C' },
      { p: rect(2.7, 5, 0.6, 4), c: '#57C15A' }, { p: [2.7, 8.6, 2.7, 6.6, 0.8, 5.9], c: '#57C15A' }],
    e: [[2.3, 3.75], [3.7, 3.75]], er: 0.34, m: [3, 4.35, 0.7] },
  { id: 'robot', lvl: 2, name: { en: 'Robot', pt: 'Robô' }, a: { en: 'a robot', pt: 'um robô' }, anim: 'hop',
    parts: [{ semi: [2.5, 1, 0.7, 0], c: '#EF3E5C' }, { p: rect(1, 1, 3, 3), c: '#B8C4D9' }, { p: rect(0.5, 4, 4, 3.5), c: '#4BA6E6' },
      { p: rect(1, 7.5, 1.2, 1.5), c: '#4F5D7C' }, { p: rect(2.8, 7.5, 1.2, 1.5), c: '#4F5D7C' }],
    e: [[2, 2.3], [3, 2.3]], er: 0.36, m: [2.5, 3.1, 0.8] },
  { id: 'car', lvl: 2, name: { en: 'Car', pt: 'Carro' }, a: { en: 'a car', pt: 'um carro' }, anim: 'hop',
    parts: [{ p: rect(0, 2.5, 7, 2), c: '#EF3E5C' }, { p: rect(1.6, 0.8, 3.2, 1.7), c: '#EF3E5C' }, { p: [4.8, 0.8, 6.5, 2.5, 4.8, 2.5], c: '#7FD1FF' },
      { semi: [1.7, 4.5, 1.1, 180], c: '#4F5D7C' }, { semi: [5.3, 4.5, 1.1, 180], c: '#4F5D7C' }],
    e: [[2.6, 1.6], [3.8, 1.6]], er: 0.34, m: [3.2, 3.45, 0.9] },

  // ---- level 3: a tangram set of 6 or 7 pieces, turned every which way, and the parallelogram may need flipping
  { id: 'cottage', lvl: 3, name: { en: 'Cottage', pt: 'Casinha' }, a: { en: 'a little house', pt: 'uma casinha' }, anim: 'hop',
    parts: [{ p: [0, 2, 4, 2, 2, 0], c: '#EF3E5C' }, { p: [0, 2, 4, 2, 2, 4], c: '#FFD447' }, { p: [0, 2, 0, 4, 2, 4], c: '#FFD447' },
      { p: [4, 2, 4, 4, 3, 3], c: '#FFD447' }, { p: [2, 4, 4, 4, 3, 3], c: '#FFD447' }, { p: [3, -1, 4, 0, 4, 2, 3, 1], c: '#A0673B' }],
    e: [[1.4, 2.85], [2.6, 2.85]], er: 0.3, m: [2, 3.45, 0.7] },
  { id: 'kitty', lvl: 3, v: 2, name: { en: 'Kitty', pt: 'Gatinho' }, a: { en: 'a kitty', pt: 'um gatinho' }, anim: 'wiggle',
    parts: [{ p: [4, 1, 5, 2, 4, 3, 3, 2], c: '#FF9F45' }, { p: [3, 2, 4, 1, 3, 0], c: '#FF9F45' }, { p: [4, 1, 5, 2, 5, 0], c: '#FF9F45' },
      { p: [5, 2, 5, 6, 3, 4], c: '#FF9F45' }, { p: [1, 6, 5, 6, 3, 4], c: '#FF9F45' }, { p: [1, 6, 3, 4, 1, 4], c: '#FFC48A' },
      { p: [5, 4, 5, 6, 6, 5, 6, 3], c: '#E8822A' }],
    e: [[3.65, 1.95], [4.35, 1.95]], er: 0.22, m: [4, 2.45, 0.4] },
  { id: 'goldfish', lvl: 3, name: { en: 'Goldfish', pt: 'Peixinho' }, a: { en: 'a goldfish', pt: 'um peixinho' }, anim: 'swim',
    parts: [{ p: [0, 2, 4, 2, 2, 0], c: '#FF8A33' }, { p: [0, 2, 4, 2, 2, 4], c: '#FF8A33' }, { p: [4, 2, 6, 2, 6, 0], c: '#FFD447' },
      { p: [4, 2, 6, 2, 5, 3], c: '#FFD447' }, { p: [6, 2, 6, 4, 5, 3], c: '#FFD447' },
      { p: [4, 2, 5, 3, 4, 4, 3, 3], c: '#FFD447' }],
    e: [[1.2, 1.75]], er: 0.32, m: [0.85, 2.45, 0.45] },
  { id: 'sailboat', lvl: 3, name: { en: 'Sailboat', pt: 'Veleiro' }, a: { en: 'a sailboat', pt: 'um veleiro' }, anim: 'rock',
    parts: [{ p: [2, 1, 2, 5, 4, 3], c: '#FFFFFF' }, { p: [2, 5, 4, 5, 3, 4], c: '#FFFFFF' }, { p: [4, 3, 4, 5, 3, 4], c: '#FFFFFF' },
      { p: [0, 5, 2, 5, 2, 3], c: '#FFD447' }, { p: [0, 5, 4, 5, 2, 7], c: '#4BA6E6' }, { p: [2, -1, 3, 0, 3, 2, 2, 1], c: '#EF3E5C' }],
    e: [[1.5, 5.6], [2.5, 5.6]], er: 0.26, m: [2, 6.1, 0.5] },
  { id: 'big-rocket', lvl: 3, name: { en: 'Rocket', pt: 'Foguetão' }, a: { en: 'a rocket', pt: 'um foguetão' }, anim: 'fly',
    parts: [{ p: [1, 1, 3, 1, 2, 0], c: '#EF3E5C' }, { p: [1, 1, 1, 5, 3, 3], c: '#E3EAF6' }, { p: [1, 1, 3, 1, 3, 3], c: '#E3EAF6' },
      { p: [3, 3, 3, 5, 1, 5], c: '#E3EAF6' }, { p: [-1, 5, 1, 5, 1, 3], c: '#EF3E5C' }, { p: [3, 3, 3, 5, 5, 5], c: '#EF3E5C' },
      { p: [1, 5, 3, 5, 2, 6], c: '#FF8A33' }],
    e: [[1.6, 2.3], [2.4, 2.3]], er: 0.24, m: [2, 2.85, 0.45] },
  { id: 'duck', lvl: 3, v: 2, name: { en: 'Duck', pt: 'Pato' }, a: { en: 'a duck', pt: 'um pato' }, anim: 'hop',
    parts: [{ p: [1, 0, 2, 1, 1, 2, 0, 1], c: '#FFD447' }, { p: [-1, 0, 1, 0, 0, 1], c: '#FF8A33' }, { p: [1, 2, 1, 4, 2, 3, 2, 1], c: '#FFD447' },
      { p: [0, 5, 4, 5, 2, 3], c: '#FFD447' }, { p: [0, 5, 4, 5, 2, 7], c: '#FFD447' }, { p: [2, 3, 4, 3, 4, 5], c: '#F2B705' },
      { p: [4, 3, 4, 5, 5, 4], c: '#F2B705' }],
    e: [[1.1, 0.95]], er: 0.26, m: [0.75, 1.35, 0.35] },
  { id: 'rabbit', lvl: 3, v: 2, name: { en: 'Rabbit', pt: 'Coelho' }, a: { en: 'a rabbit', pt: 'um coelho' }, anim: 'hop',
    parts: [{ p: [1, 3, 2, 4, 1, 5, 0, 4], c: '#F4F0EA' }, { p: [1, 1, 2, 2, 2, 4, 1, 3], c: '#F4F0EA' }, { p: [2, 2, 2, 4, 3, 3], c: '#FFB3C6' },
      { p: [0, 6, 4, 6, 2, 4], c: '#F4F0EA' }, { p: [0, 6, 4, 6, 2, 8], c: '#F4F0EA' }, { p: [2, 8, 4, 8, 4, 6], c: '#F4F0EA' },
      { p: [4, 6, 4, 8, 5, 7], c: '#FFFFFF' }],
    e: [[0.7, 3.95], [1.3, 3.95]], er: 0.2, m: [1, 4.4, 0.35] },
  { id: 'dinosaur', lvl: 3, name: { en: 'Dinosaur', pt: 'Dinossauro' }, a: { en: 'a dinosaur', pt: 'um dinossauro' }, anim: 'hop',
    parts: [{ p: [1, 5, 5, 5, 3, 3], c: '#57C15A' }, { p: [1, 3, 3, 3, 1, 5], c: '#57C15A' }, { p: [4, 2, 5, 3, 5, 5, 4, 4], c: '#57C15A' },
      { p: [5, 1, 6, 2, 5, 3, 4, 2], c: '#57C15A' }, { p: [1, 5, 3, 5, 2, 6], c: '#3E9E46' }, { p: [3, 5, 5, 5, 4, 6], c: '#3E9E46' },
      { p: [1, 1, 1, 5, -1, 3], c: '#3E9E46' }],
    e: [[4.8, 1.85], [5.3, 1.85]], er: 0.18, m: [5.05, 2.3, 0.3] },
];
/*ENDFIGS*/

const LEVELS = [
  { n: 1, shown: '3', turn: false, flip: false, inner: true },
  { n: 2, shown: '5', turn: true, flip: false, inner: false },
  { n: 3, shown: '7', turn: true, flip: true, inner: false },
];
const TOOL = 68;   // how big the turn and flip buttons are, px
const PLAY = ['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#FF8A33', '#8E5CE6', '#FF8FB1'];
const SHADOW = '#3E4C6E';
const LINE_INK = '#2A3350';
const WORDS = {
  fill: { en: 'Fill the shadow with the shapes!', pt: 'Enche a sombra com as formas!' },
  turn: { en: 'Turn it round!', pt: 'Roda a forma!' },
  turnBtn: { en: 'Turn', pt: 'Rodar' },
  flipBtn: { en: 'Flip', pt: 'Virar' },
  done: { en: "It's {a}!", pt: 'É {a}!' },
  next: { en: 'Next', pt: 'Outra' },
  level: { en: '{n} pieces', pt: '{n} peças' },
  mystery: { en: 'A shadow to fill', pt: 'Uma sombra para encher' },
};

// ---------- geometry: a part's key points (corners; a half circle's two ends and the top of its curve) ----------
function keysOf(q) {
  if (q.p) { const k = []; for (let i = 0; i < q.p.length; i += 2) k.push([q.p[i], q.p[i + 1]]); return k; }
  const [cx, cy, r, deg] = q.semi, a = (deg * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a);
  return [[cx - r * ux, cy - r * uy], [cx + r * ux, cy + r * uy], [cx + r * uy, cy - r * ux]];
}
// The outline of a shape given by its key points (relative or not), as a Path2D scaled by s.
function shapePathOf(k, semi, s) {
  const P = new Path2D();
  if (!semi) { k.forEach(([x, y], i) => P[i ? 'lineTo' : 'moveTo'](x * s, y * s)); P.closePath(); return P; }
  const cx = (k[0][0] + k[1][0]) / 2, cy = (k[0][1] + k[1][1]) / 2, r = Math.hypot(k[0][0] - cx, k[0][1] - cy);
  const a = Math.atan2(k[2][1] - cy, k[2][0] - cx);
  P.arc(cx * s, cy * s, r * s, a - Math.PI / 2, a + Math.PI / 2);
  P.closePath();
  return P;
}
// Points along the outline, for extents.
function outlineOf(k, semi) {
  if (!semi) return k;
  const cx = (k[0][0] + k[1][0]) / 2, cy = (k[0][1] + k[1][1]) / 2, r = Math.hypot(k[0][0] - cx, k[0][1] - cy);
  const a = Math.atan2(k[2][1] - cy, k[2][0] - cx), pts = [];
  for (let i = 0; i <= 16; i++) { const t = a - Math.PI / 2 + (i * Math.PI) / 16; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return pts;
}
// Turned k eighths clockwise, after a mirror if f.
const turnPt = ([x, y], k, f) => {
  const a = (k * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), X = f ? -x : x;
  return [X * c - y * s, X * s + y * c];
};
const sameKeys = (a, b) => a.length === b.length && a.every(([x, y]) => b.some(([u, v]) => Math.abs(x - u) < 0.06 && Math.abs(y - v) < 0.06));

function prep(f) {
  if (f.slots) return f;
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  f.slots = f.parts.map((q, i) => {
    const keys = keysOf(q), semi = !!q.semi;
    const ref = [keys.reduce((n, p) => n + p[0], 0) / keys.length, keys.reduce((n, p) => n + p[1], 0) / keys.length];
    const rel = keys.map(([x, y]) => [x - ref[0], y - ref[1]]);
    const line = outlineOf(rel, semi);
    line.forEach(([x, y]) => { b[0] = Math.min(b[0], x + ref[0]); b[1] = Math.min(b[1], y + ref[1]); b[2] = Math.max(b[2], x + ref[0]); b[3] = Math.max(b[3], y + ref[1]); });
    return { i, semi, ref, rel, line, R: Math.max(...line.map(([x, y]) => Math.hypot(x, y))), c: q.c };
  });
  f.box = b;
  return f;
}
const figsOf = (lvl) => FIGS.filter((f) => f.lvl === lvl);
const figById = (id) => FIGS.find((f) => f.id === id);
const level = () => LEVELS[G.lvl - 1];
const relNow = (pc) => pc.rel.map((p) => turnPt(p, ((pc.turns % 8) + 8) % 8, pc.f));
// A shape that its mirror image can't be turned into (the parallelogram): only flipping makes it fit.
const chiral = (pc) => ![0, 1, 2, 3, 4, 5, 6, 7].some((k) => sameKeys(pc.rel.map((p) => turnPt(p, k, 1)), pc.rel));
const fits = (pc, slot) => pc.semi === slot.semi && sameKeys(relNow(pc), slot.rel);
// The turn and flip that make a piece fit a slot, or null (a twin's slot, or the piece's own)
function fitWay(pc, slot) {
  if (pc.semi !== slot.semi) return null;
  for (let f = 0; f < 2; f++) for (let k = 0; k < 8; k++) if (sameKeys(pc.rel.map((p) => turnPt(p, k, f)), slot.rel)) return { k, f };
  return null;
}

// ---------- drawing ----------
function drawShape(c, k, semi, s, fill, w) {
  const P = shapePathOf(k, semi, s);
  c.lineJoin = c.lineCap = 'round';
  c.fillStyle = fill;
  c.fill(P);
  c.strokeStyle = LINE_INK;
  c.lineWidth = w;
  c.stroke(P);
}
// The finished figure: its parts in their own colours with one ink outline round the outside, spots, a smile and
// whiskers (the eyes are separate, so they can blink). s is px per unit; the figure's box starts at 0, 0.
function drawFinal(c, f, s, w, eyes) {
  const P = f.slots.map((sl) => shapePathOf(sl.rel.map(([x, y]) => [x + sl.ref[0] - f.box[0], y + sl.ref[1] - f.box[1]]), sl.semi, s));
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = LINE_INK;
  c.lineWidth = w * 2;
  P.forEach((p) => c.stroke(p));
  f.slots.forEach((sl, i) => { c.fillStyle = sl.c; c.fill(P[i]); c.strokeStyle = sl.c; c.lineWidth = 1; c.stroke(P[i]); });
  const at = (x, y) => [(x - f.box[0]) * s, (y - f.box[1]) * s];
  (f.dots || []).forEach(([x, y, r]) => { c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(...at(x, y), r * s, 0, 2 * Math.PI); c.fill(); });
  const er = (f.er || 0.4) * s;
  if (f.whiskers) {
    const [x, y] = at(...f.whiskers);
    c.strokeStyle = LINE_INK;
    c.lineWidth = Math.max(1.5, w * 0.7);
    [-1, 1].forEach((d) => [-0.25, 0.25].forEach((t) => { c.beginPath(); c.moveTo(x + d * er * 2.2, y + t * er * 2); c.lineTo(x + d * er * 4.6, y + t * er * 3.4); c.stroke(); }));
  }
  if (f.m) {
    const [x, y] = at(f.m[0], f.m[1] - f.m[2] * 0.35), r = f.m[2] * 0.5 * s;
    c.strokeStyle = LINE_INK;
    c.lineWidth = Math.max(1.5, w * 0.85);
    c.beginPath();
    c.arc(x, y, r, 0.25 * Math.PI, 0.75 * Math.PI);
    c.stroke();
    [-1, 1].forEach((d) => { if ((f.e || []).length > 1) { c.fillStyle = 'rgba(255,120,150,.45)'; c.beginPath(); c.ellipse(x + d * r * 1.9, y + r * 0.35, er * 0.75, er * 0.45, 0, 0, 2 * Math.PI); c.fill(); } });
  }
  if (eyes) (f.e || []).forEach(([x, y]) => drawEye(c, ...at(x, y), er, w));
  c.restore();
}
function drawEye(c, x, y, er, w) {
  c.fillStyle = '#fff';
  c.strokeStyle = LINE_INK;
  c.lineWidth = Math.max(1.2, w * 0.8);
  c.beginPath(); c.ellipse(x, y, er, er * 1.18, 0, 0, 2 * Math.PI); c.fill(); c.stroke();
  c.fillStyle = '#1E2944';
  c.beginPath(); c.arc(x + er * 0.12, y + er * 0.18, er * 0.62, 0, 2 * Math.PI); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(x - er * 0.1, y - er * 0.1, er * 0.24, 0, 2 * Math.PI); c.fill();
}
// The shadow: every slot filled dark; on the easiest level, each slot's outline dashed in.
function drawShadow(c, f, s, inner) {
  const P = f.slots.map((sl) => shapePathOf(sl.rel.map(([x, y]) => [x + sl.ref[0] - f.box[0], y + sl.ref[1] - f.box[1]]), sl.semi, s));
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.fillStyle = c.strokeStyle = SHADOW;
  c.lineWidth = 2;
  P.forEach((p) => { c.fill(p); c.stroke(p); });
  if (inner) {
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.lineWidth = Math.max(2, s * 0.045);
    c.setLineDash([s * 0.16, s * 0.13]);
    P.forEach((p) => c.stroke(p));
  }
  c.restore();
}
const TURN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3.5v5h-5"/></svg>';
const HAND = `<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M22 66c-6-6-15-16-17-22-2-5 3-8 7-5l6 6V10c0-4 6-4 6 0v20c0-4 6-4 6 0v3c0-4 6-4 6 0v3c0-4 6-4 6 0v14c0 8-3 13-6 16z" fill="#FFE0C2" stroke="${LINE_INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;

// ---------- level buttons: a little picture of each level's pieces ----------
const INK2 = `stroke="${LINE_INK}" stroke-width="1.8" stroke-linejoin="round"`;
const LEVEL_ICON = [
  `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 19L20 5l16 14z" fill="#EF3E5C" ${INK2}/><rect x="8" y="19" width="24" height="16" fill="#FFD447" ${INK2}/></svg>`,
  `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 13l4-8 4 8z" fill="#8E5CE6" ${INK2}/><path d="M29 13l4-8 4 8z" fill="#8E5CE6" ${INK2}/><rect x="3" y="13" width="8" height="23" fill="#FF8FB1" ${INK2}/><rect x="29" y="13" width="8" height="23" fill="#FF8FB1" ${INK2}/><rect x="11" y="20" width="18" height="16" fill="#4BA6E6" ${INK2}/></svg>`,
  (() => {
    const T = [[[0, 0, 4, 0, 2, 2], '#EF3E5C'], [[0, 0, 2, 2, 0, 4], '#4BA6E6'], [[4, 4, 4, 2, 2, 4], '#57C15A'], [[4, 0, 4, 2, 3, 1], '#FFD447'],
      [[2, 2, 3, 3, 1, 3], '#FF8FB1'], [[2, 2, 3, 1, 4, 2, 3, 3], '#FF8A33'], [[0, 4, 1, 3, 3, 3, 2, 4], '#8E5CE6']];
    return `<svg viewBox="0 0 40 40" aria-hidden="true">${T.map(([p, c]) => `<path d="M${p.map((v) => 4 + v * 8).join(' ')}Z" fill="${c}" ${INK2}/>`).join('')}</svg>`;
  })(),
];

// ---------- saved state, checked: it may be missing or junk ----------
// play: each level's figure in progress, { fig, v, slots: the slots filled }. It used to be one figure, { fig, slots },
// for whichever level was open; that still loads, into its figure's level. One saved before its figure was redrawn
// (another v) is dropped: the figure starts again.
function playOf(x, lvl) {
  const f = x && typeof x === 'object' && typeof x.fig === 'string' && Array.isArray(x.slots) ? figById(x.fig) : null;
  return f && (lvl === undefined || f.lvl === lvl) && (x.v === undefined ? 1 : x.v) === (f.v || 1) ? { fig: f.id, v: f.v || 1, slots: x.slots } : null;
}
function loadState() {
  const lv = store.get('level', 1);
  const done = store.get('done', {}), cur = store.get('cur', {});
  const ok = {}, at = {}, play = {}, saved = store.get('play', null), one = playOf(saved);
  [1, 2, 3].forEach((n) => {
    const ids = new Set(figsOf(n).map((f) => f.id)), list = done && typeof done === 'object' ? done[n] : null;
    ok[n] = new Set(Array.isArray(list) ? list.filter((id) => typeof id === 'string' && ids.has(id)) : []);
    at[n] = cur && typeof cur === 'object' && typeof cur[n] === 'string' && ids.has(cur[n]) ? cur[n] : figsOf(n)[0].id;
    const p = one ? (figById(one.fig).lvl === n ? one : null) : playOf(saved && typeof saved === 'object' ? saved[n] : null, n);
    if (p) play[n] = p;
  });
  return { lvl: [1, 2, 3].includes(lv) ? lv : 1, done: ok, cur: at, play };
}
// What she has done on a figure in progress: the slots filled.
const progressOf = (R) => ({ fig: R.fig.id, v: R.fig.v || 1, slots: R.pieces.filter((pc) => pc.placed >= 0).map((pc) => pc.placed) });
function saveState() {
  if (!G) return;
  const R = G.round, play = { ...G.play };
  if (R && !R.finished) play[R.fig.lvl] = progressOf(R);
  store.set('level', G.lvl);
  store.set('done', Object.fromEntries([1, 2, 3].map((n) => [n, [...G.done[n]]])));
  store.set('cur', G.cur);
  store.set('play', play);
}

// ---------- the game ----------
function later(fn, ms) { const t = setTimeout(() => { G.timers.delete(t); if (G.on) fn(); }, ms); G.timers.add(t); return t; }
function clearTimers() { G.timers.forEach((t) => clearTimeout(t)); G.timers.clear(); clearTimeout(G.hintT); }

function renderLevels() {
  const L = G.el;
  rankedSizes(L.sizes, LEVELS, G.lvl, (x) => LEVEL_ICON[x.n - 1], (x) => tr(WORDS.level, { n: x.shown }), (n) => {
    G.lvl = n;
    saveState();
    renderLevels();
    startFigure(figById(G.cur[n]), true);
  });
}

// Start a figure; resume: with the pieces she had put in it, if it was in progress. The figure it replaces, if it was
// in progress, is kept for its level, so changing level and coming back finds it as she left it.
function startFigure(f, resume) {
  const E = G.el, was = G.round;
  endDrag(true);
  clearTimers();
  stopShow();
  if (was && !was.finished) G.play[was.fig.lvl] = progressOf(was);
  if (was) was.pieces.forEach((pc) => { pc.el.width = pc.el.height = 0; pc.el.remove(); });
  prep(f);
  G.cur[f.lvl] = f.id;
  const lv = level();
  const pieces = f.slots.map((sl) => {
    const el = document.createElement('canvas');
    el.className = 'sf-piece';
    el.dataset.slot = sl.i;
    E.stage.insertBefore(el, E.tools);
    return { slot: sl.i, rel: sl.rel, semi: sl.semi, R: sl.R, line: sl.line, color: PLAY[sl.i % PLAY.length], turns: 0, f: 0, placed: -1, parked: -1, el, x: 0, y: 0, s: 1, z: 10 + sl.i };
  });
  // how each piece starts in the tray: the right way up on the easiest level; on the middle one, some turned by a
  // quarter or a half; on the hardest, all turned by one to four eighths, and the parallelogram maybe flipped
  if (lv.n === 2) {
    let turned = 0;
    shuffle(pieces.slice()).forEach((pc) => {
      if (turned >= Math.ceil(pieces.length / 2)) return;
      const k = [2, 4, 6][(Math.random() * 3) | 0];
      pc.turns = k;
      if (fits(pc, f.slots[pc.slot])) pc.turns = 0; else turned++;
    });
    if (!turned) { const pc = pieces.find((q) => { q.turns = 2; if (fits(q, f.slots[q.slot])) { q.turns = 0; return false; } return true; }); if (!pc) pieces[0].turns = 4; }
  } else if (lv.n === 3) {
    pieces.forEach((pc) => {
      pc.turns = 8 - (1 + ((Math.random() * 4) | 0));
      if (chiral(pc) && Math.random() < 0.6) pc.f = 1;
    });
  }
  G.round = { fig: f, pieces, order: shuffle(pieces.slice()), left: pieces.length, finished: false, turnSaid: false, hints: 0 };
  const kept = G.play[f.lvl];
  delete G.play[f.lvl];
  if (resume && kept && kept.fig === f.id && kept.v === (f.v || 1)) {
    const want = [...new Set(kept.slots.filter((i) => Number.isInteger(i) && i >= 0 && i < f.slots.length))];
    want.forEach((i) => {
      const sl = f.slots[i], pc = pieces.find((q) => q.slot === i && q.placed < 0) || pieces.find((q) => q.placed < 0 && fitWay(q, sl));
      const way = pc && fitWay(pc, sl);
      if (!way || pieces.some((q) => q.placed === i)) return;
      Object.assign(pc, { turns: way.k, f: way.f, placed: i, z: 1 });
      pc.el.classList.add('sf-in');
      G.round.left--;
    });
    if (!G.round.left) { G.done[f.lvl].add(f.id); G.round.finished = true; startFigure(nextFig(f), false); return; }
  }
  G.sel = null;
  E.done.hide();
  E.gallery.hidden = true;
  E.stage.dataset.fig = f.id;
  E.stage.dataset.left = G.round.left;
  drawPieces();
  saveState();
  layout();
  armHint();
  if (!G.greeted) { G.greeted = true; later(() => say(WORDS.fill), 500); }
  if (!G.done[G.lvl].size && !G.demoed[G.lvl]) { G.demoed[G.lvl] = true; later(() => showHint(true), 1300); }
}
function nextFig(f) {
  const list = figsOf(f.lvl), i = list.indexOf(f), after = list.slice(i + 1).concat(list.slice(0, i + 1));
  return after.find((x) => !G.done[f.lvl].has(x.id)) || after[0];
}

// Each piece is drawn once per size, the right way up; CSS turns, flips and moves it.
function drawPieces() {
  const R = G.round;
  if (!R || !G.U) return;
  R.pieces.forEach((pc) => {
    const D = Math.ceil(2 * (pc.R * G.U + 6));
    pc.D = D;
    const c = fitCanvas(pc.el, D, D);
    c.clearRect(0, 0, D, D);
    c.translate(D / 2, D / 2);
    drawShape(c, pc.rel, pc.semi, G.U, pc.color, Math.max(2.5, G.U * 0.05));
  });
}
function place(pc, glide = true) {
  const t = `translate(${(pc.x - pc.D / 2).toFixed(1)}px, ${(pc.y - pc.D / 2).toFixed(1)}px) rotate(${pc.turns * 45}deg) scaleX(${pc.f ? -1 : 1}) scale(${pc.s.toFixed(3)})`;
  if (!glide) pc.el.style.transition = 'none';
  pc.el.style.transform = t;
  pc.el.style.zIndex = pc.z;
  if (!glide) { void pc.el.offsetWidth; pc.el.style.transition = ''; }
  const sl = G.round.fig.slots[pc.slot], p = slotAt(sl);
  pc.el.dataset.tx = p[0].toFixed(1);
  pc.el.dataset.ty = p[1].toFixed(1);
  pc.el.dataset.ok = fits(pc, sl) ? '1' : '0';
  pc.el.dataset.placed = pc.placed >= 0 ? '1' : '0';
  pc.el.dataset.turn = (((pc.turns % 8) + 8) % 8) + (pc.f ? 'f' : '');
}
const slotAt = (sl) => [G.fx + (sl.ref[0] - G.round.fig.box[0]) * G.U, G.fy + (sl.ref[1] - G.round.fig.box[1]) * G.U];
// How big a piece is now, turned as it is: its box in units around its reference point.
function extent(pc) {
  const pts = pc.line.map((p) => turnPt(p, ((pc.turns % 8) + 8) % 8, pc.f));
  return [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
}

function layout() {
  if (!G || !G.round || !G.on) return;
  const E = G.el, W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 60 || H < 60) return;
  // the screen turned or the window changed while a piece is in her hand: it stays in her hand, where it was on the
  // stage (as a share of its width and height)
  const d = G.drag, held = d && { x: d.pc.x / (G.W || W), y: d.pc.y / (G.H || H), U: G.U };
  const R = G.round, f = R.fig, fw = f.box[2] - f.box[0], fh = f.box[3] - f.box[1];
  const tall = H >= W * 0.9, done = R.finished;
  // the board takes about 55% of the stage (all of it once the figure is done), the tray the rest
  const bw = tall || done ? W - 24 : Math.round(W * 0.56), bh = tall && !done ? Math.round(H * 0.56) : H - 20;
  const pad = Math.max(16, Math.min(bw, bh) * 0.07);
  const U = Math.max(8, Math.min((bw - 2 * pad) / fw, (bh - 2 * pad) / fh, 760 / Math.max(fw, fh)));
  const cw = Math.round(fw * U + 2 * pad), ch = Math.round(fh * U + 2 * pad);
  const bx = tall || done ? Math.round((W - cw) / 2) : Math.round((bw - cw) / 2) + 6, by = tall && !done ? Math.round((bh - ch) / 2) + 6 : Math.round((H - ch) / 2);
  const resized = G.U !== U;
  Object.assign(G, { W, H, U, tall, bx, by, cw, ch, fx: bx + pad, fy: by + pad, tol: Math.max(34, U * 0.8) });
  G.tray = tall ? { x0: 10, y0: by + ch + 12, x1: W - 10, y1: H - 8 } : { x0: bx + cw + 18, y0: 10, x1: W - 10, y1: H - 10 };
  // the turn and flip buttons have a place of their own, always the same: a strip off the tray, one above the other at
  // its right-hand end (off the bottom corner), or side by side over it when it stands beside the board
  if (level().turn) {
    const T = G.tray, n = level().flip ? 2 : 1, long = n * TOOL + (n - 1) * 10;
    G.tools = tall ? { x: T.x1 - TOOL, y: Math.max(T.y0, Math.min((T.y0 + T.y1 - long) / 2, H - 90 - long)) } : { x: (T.x0 + T.x1 - long) / 2, y: T.y0 };
    if (tall) T.x1 -= TOOL + 16; else T.y0 += TOOL + 16;
    E.tools.style.flexDirection = tall ? 'column' : 'row';
  }
  const c = fitCanvas(E.board, cw, ch);
  c.fillStyle = '#FFFFFF';
  c.fillRect(0, 0, cw, ch);
  c.translate(pad, pad);
  drawShadow(c, f, U, level().inner);
  E.board.style.transform = `translate(${bx}px, ${by}px)`;
  if (resized) drawPieces();
  // loose pieces sit in the tray, in the same order and turned as they were (the tray moves when the screen turns);
  // placed and parked ones sit on their slots
  const loose = R.order.filter((pc) => pc.placed < 0 && pc.parked < 0);
  pack(loose);
  R.pieces.forEach((pc) => {
    if (pc.placed >= 0 || pc.parked >= 0) { [pc.x, pc.y] = slotAt(f.slots[pc.placed >= 0 ? pc.placed : pc.parked]); pc.s = 1; }
    pc.el.hidden = done;
    place(pc, false);
  });
  if (held) {
    // the one in her hand: its place in the tray (or the slot it waited on) is where it goes if the finger is lost
    const pc = d.pc, k = held.U ? U / held.U : 1, p = d.was.parked >= 0 ? slotAt(f.slots[d.was.parked]) : [pc.hx, pc.hy];
    d.was = { x: p[0], y: p[1], s: d.was.parked >= 0 ? 1 : pc.ts, parked: d.was.parked };
    d.dx *= k;
    d.dy *= k;
    Object.assign(pc, { x: Math.max(0, Math.min(W, held.x * W)), y: Math.max(0, Math.min(H, held.y * H)), s: 1 });
    place(pc, false);
  }
  if (done) drawFigure();
  placeTools();
  E.glow.setAttribute('hidden', '');
}
// Shelf-pack the loose pieces into the tray, as big as they fit (full size at most), spread evenly.
function pack(list) {
  if (!list.length) return;
  const T = G.tray, TW = T.x1 - T.x0, TH = T.y1 - T.y0, gap = 16, U = G.U;
  const items = list.map((pc) => ({ pc, b: extent(pc) }));
  const rowsFor = (ts) => {
    const rows = [];
    let row = null;
    for (const it of items) {
      const w = (it.b[2] - it.b[0]) * U * ts + 10, h = (it.b[3] - it.b[1]) * U * ts + 10;
      if (!row || row.w + gap + w > TW) { row = { w: -gap, h: 0, items: [] }; rows.push(row); }
      row.items.push({ ...it, w, h });
      row.w += gap + w;
      row.h = Math.max(row.h, h);
    }
    const total = rows.reduce((n, r) => n + r.h, 0) + gap * (rows.length - 1);
    return total <= TH && rows.every((r) => r.w <= TW) ? rows : null;
  };
  let ts = 1, rows = rowsFor(1);
  if (!rows) {
    let lo = 0.15, hi = 1;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, r = rowsFor(m); if (r) { lo = m; rows = r; } else hi = m; }
    ts = lo;
    rows = rows || rowsFor(lo) || [{ w: 0, h: 0, items: items.map((it) => ({ ...it, w: 0, h: 0 })) }];
  }
  const used = rows.reduce((n, r) => n + r.h, 0), vgap = (TH - used) / (rows.length + 1);
  let y = T.y0 + vgap;
  rows.forEach((r) => {
    const free = TW - r.items.reduce((n, it) => n + it.w, 0), hgap = free / (r.items.length + 1);
    let x = T.x0 + hgap;
    r.items.forEach((it) => {
      const pc = it.pc;
      pc.ts = ts;
      pc.hx = x + 5 + -it.b[0] * U * ts;
      pc.hy = y + (r.h - it.h) / 2 + 5 + -it.b[1] * U * ts;
      Object.assign(pc, { x: pc.hx, y: pc.hy, s: ts });
      x += it.w + hgap;
    });
    y += r.h + vgap;
  });
}

// ---------- picking up, dragging and dropping ----------
const stagePt = (e) => { const b = G.el.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
function pieceAt(x, y) {
  const R = G.round, loose = R.pieces.filter((pc) => pc.placed < 0).sort((a, b) => b.z - a.z);
  const hit = G.hit || (G.hit = document.createElement('canvas').getContext('2d'));
  for (const pc of loose) {
    const a = (-pc.turns * Math.PI) / 4, dx = (x - pc.x) / pc.s, dy = (y - pc.y) / pc.s;
    let lx = dx * Math.cos(a) - dy * Math.sin(a);
    const ly = dx * Math.sin(a) + dy * Math.cos(a);
    if (pc.f) lx = -lx;
    const P = shapePathOf(pc.rel, pc.semi, G.U);
    hit.lineWidth = 22 / pc.s;
    if (hit.isPointInPath(P, lx, ly) || hit.isPointInStroke(P, lx, ly)) return pc;
  }
  let best = null, bd = Infinity;
  loose.forEach((pc) => { const d = Math.hypot(x - pc.x, y - pc.y) - pc.R * G.U * pc.s * 0.7; if (d < bd) { bd = d; best = pc; } });
  return bd < 26 ? best : null;
}
function onDown(e) {
  if (!G || !G.round || !G.on || G.round.finished || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.target.closest('.sf-tools')) return;
  if (G.drag && e.isPrimary) endDrag(false);  // a new touch: the old finger's lift got lost
  if (G.drag) return;
  const pt = stagePt(e), pc = pieceAt(pt.x, pt.y);
  if (!pc) { if (G.sel) { select(null); } return; }
  e.preventDefault();
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* dragging works without it */ }
  stopHint();
  G.drag = { pc, id: e.pointerId, dx: (pc.x - pt.x) / pc.s, dy: (pc.y - pt.y) / pc.s, x0: pt.x, y0: pt.y, moved: false, was: { x: pc.x, y: pc.y, s: pc.s, parked: pc.parked } };
  pc.el.getAnimations().forEach((a) => a.cancel());
  Object.assign(pc, { s: 1, x: pt.x + G.drag.dx, y: pt.y + G.drag.dy, z: ++G.z, parked: -1 });
  pc.el.classList.add('held');
  G.el.tools.hidden = true;
  place(pc, false);
  sfx.lift();
  armHint();
}
function onMove(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  const pt = stagePt(e);
  if (!d.moved && Math.hypot(pt.x - d.x0, pt.y - d.y0) > 8) d.moved = true;
  d.pc.x = Math.max(0, Math.min(G.W, pt.x + d.dx));
  d.pc.y = Math.max(0, Math.min(G.H, pt.y + d.dy));
  place(d.pc, false);
}
function onUp(e) { if (G && G.drag && G.drag.id === e.pointerId) endDrag(e.type !== 'pointerup'); }
// Let go of the piece being dragged. lost: the finger went away (cancelled, or a new touch began): it goes home.
function endDrag(lost) {
  const d = G && G.drag;
  if (!d) return;
  G.drag = null;
  const pc = d.pc;
  pc.el.classList.remove('held');
  if (!d.moved || lost) {
    // a tap: pick it (a second tap on the picked piece turns it); it stays where it was
    Object.assign(pc, { x: d.was.x, y: d.was.y, s: d.was.s, parked: d.was.parked });
    place(pc);
    if (!lost && G.round && !G.round.finished) {
      if (G.sel === pc && level().turn) turn(pc, 1);
      else { select(pc); boing(pc.el, pc.el.style.transform, 1.08); }
    }
    return;
  }
  drop(pc);
}
function drop(pc) {
  const R = G.round, f = R.fig, free = f.slots.filter((sl) => !R.pieces.some((q) => q.placed === sl.i));
  const near = (sl) => { const [x, y] = slotAt(sl); return Math.hypot(pc.x - x, pc.y - y); };
  const fit = free.filter((sl) => fits(pc, sl) && near(sl) < G.tol).sort((a, b) => near(a) - near(b))[0];
  if (fit) { snapIn(pc, fit); return; }
  const shape = level().turn && free.filter((sl) => near(sl) < G.tol * 1.3 && fitWay(pc, sl)).sort((a, b) => near(a) - near(b))[0];
  if (shape) {
    // the right place, turned the wrong way: it waits there, and the turn button bounces
    pc.parked = shape.i;
    [pc.x, pc.y] = slotAt(shape);
    pc.s = 1;
    place(pc);
    select(pc);
    sfx.oops();
    nudgeTools();
    if (!R.turnSaid) { R.turnSaid = true; say(WORDS.turn); }
    return;
  }
  // anywhere else: back to its place in the tray; over the shadow, with a soft "uh-oh"
  const overShadow = G.hit && f.slots.some((sl) => { const [x, y] = slotAt(sl); return G.hit.isPointInPath(shapePathOf(sl.rel, sl.semi, G.U), pc.x - x, pc.y - y); });
  if (overShadow) sfx.oops(); else sfx.drop();
  toTray(pc);
  place(pc);
  select(pc);
}
// A piece in its place in the tray: however it's turned, it stays inside the tray, off the buttons.
function toTray(pc) {
  const T = G.tray, b = extent(pc), k = G.U * pc.ts, within = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  Object.assign(pc, { x: within(pc.hx, T.x0 - b[0] * k, T.x1 - b[2] * k), y: within(pc.hy, T.y0 - b[1] * k, T.y1 - b[3] * k), s: pc.ts, parked: -1 });
}
function snapIn(pc, sl) {
  const R = G.round;
  const way = fitWay(pc, sl);
  // keep the turn she sees, just make it the one that fits this slot exactly
  if (way && !fits(pc, sl)) { pc.turns += (way.k - (((pc.turns % 8) + 8) % 8) + 8) % 8; pc.f = way.f; }
  Object.assign(pc, { placed: sl.i, parked: -1, s: 1, z: 1 });
  [pc.x, pc.y] = slotAt(sl);
  pc.el.classList.add('sf-in');
  pc.el.classList.remove('sf-sel');
  if (G.sel === pc) select(null);
  place(pc);
  boing(pc.el, pc.el.style.transform, 1.1);
  const b = G.el.stage.getBoundingClientRect();
  sparkle(b.left + pc.x, b.top + pc.y, SPARKS, 8, Math.max(30, pc.R * G.U * 0.8));
  R.left--;
  G.el.stage.dataset.left = R.left;
  sfx.snap(R.pieces.length - R.left);
  saveState();
  if (!R.left) {
    G.el.done.won();   // the sticker is hers now, even if she leaves before the panel shows
    later(() => finish(), 380);
  } else armHint();
}

// ---------- turning and flipping ----------
function select(pc) {
  G.sel = pc;
  G.round.pieces.forEach((q) => q.el.classList.toggle('sf-sel', q === pc && level().turn));
  placeTools();
}
function placeTools() {
  const E = G.el, pc = G.sel, lv = level();
  E.tools.hidden = !pc || !lv.turn || !!G.drag || pc.placed >= 0 || !G.round || G.round.finished;
  E.flip.hidden = !lv.flip;
  if (E.tools.hidden) return;
  E.tools.style.transform = `translate(${Math.round(G.tools.x)}px, ${Math.round(G.tools.y)}px)`;
}
function nudgeTools() {
  const E = G.el;
  if (REDUCED || E.tools.hidden) return;
  E.turn.animate([{ transform: 'none' }, { transform: 'scale(1.25) rotate(25deg)', offset: 0.35 }, { transform: 'scale(1.1) rotate(-10deg)', offset: 0.65 }, { transform: 'none' }], { duration: 650, easing: 'ease-out', iterations: 2 });
}
function turn(pc, how) {
  if (!pc || pc.placed >= 0 || !G.round || G.round.finished) return;
  if (how === 'flip') { pc.f ^= 1; sfx.whoosh(); } else { pc.turns += 1; sfx.turn(pc.turns); }
  if (pc.parked < 0) toTray(pc);
  place(pc);
  armHint();
  // turned the right way where it waits: in it goes
  const R = G.round, f = R.fig;
  const sl = f.slots.filter((s) => !R.pieces.some((q) => q.placed === s.i) && fits(pc, s)).find((s) => { const [x, y] = slotAt(s); return Math.hypot(pc.x - x, pc.y - y) < G.tol; });
  if (sl) { later(() => { if (pc.placed < 0 && G.round === R) snapIn(pc, sl); }, 260); return; }
  placeTools();
}

// ---------- hints: after a quiet spell, a hand shows where a piece goes ----------
function armHint() { clearTimeout(G.hintT); G.hintT = setTimeout(() => { if (G.on) showHint(false); }, 12000); }
function stopHint() {
  const E = G.el;
  E.glow.setAttribute('hidden', '');
  [E.hand, E.ghost].forEach((x) => { x.getAnimations().forEach((a) => a.cancel()); x.hidden = true; });
}
function showHint(demo) {
  const R = G.round;
  if (!R || R.finished || G.drag || G.el.screen.hidden) { armHint(); return; }
  armHint();
  R.hints++;
  const free = R.fig.slots.filter((sl) => !R.pieces.some((q) => q.placed === sl.i));
  const loose = R.pieces.filter((pc) => pc.placed < 0);
  // the piece to show: one already the right way round first, so the very first hint is just a drag
  let pick = null;
  for (const pc of [...loose].sort((a, b) => (fits(b, R.fig.slots[b.slot]) ? 1 : 0) - (fits(a, R.fig.slots[a.slot]) ? 1 : 0))) {
    const sl = free.find((s) => s.i === pc.slot) || free.find((s) => fitWay(pc, s));
    if (sl) { pick = { pc, sl }; break; }
  }
  if (!pick) return;
  const { pc, sl } = pick, E = G.el, [tx, ty] = slotAt(sl);
  // the slot lights up, in the shape and turn the piece needs
  const way = fitWay(pc, sl) || { k: 0, f: 0 };
  const k = sl.rel.map(([x, y]) => [x * G.U + tx, y * G.U + ty]);
  E.glow.setAttribute('viewBox', `0 0 ${G.W} ${G.H}`);
  E.glow.setAttribute('width', G.W);
  E.glow.setAttribute('height', G.H);
  E.glowPath.setAttribute('d', svgPath(k, sl.semi));
  E.glow.classList.remove('on');
  E.glow.removeAttribute('hidden');  // an svg has no .hidden
  void E.glow.getBoundingClientRect();
  E.glow.classList.add('on');
  later(() => E.glow.setAttribute('hidden', ''), 3200);
  if (REDUCED) return;
  if (!demo && R.hints < 2) {
    pc.el.animate([0, -12, 10, -7, 4, 0].map((d) => ({ transform: `${pc.el.style.transform} rotate(${d}deg)` })), { duration: 900, easing: 'ease-in-out' });
    if (!fits(pc, sl) && level().turn) { select(pc); later(nudgeTools, 200); }
    return;
  }
  if (!fits(pc, sl) && level().turn) { select(pc); later(nudgeTools, 2700); }
  // a hand picks a ghost of the piece up and carries it, turning, into its place
  const D = pc.D, g = fitCanvas(E.ghost, D, D);
  g.clearRect(0, 0, D, D);
  g.translate(D / 2, D / 2);
  g.globalAlpha = 0.6;
  drawShape(g, pc.rel, pc.semi, G.U, pc.color, 3);
  E.ghost.hidden = E.hand.hidden = false;
  const turnTo = pc.turns + ((way.k - (((pc.turns % 8) + 8) % 8) + 8) % 8);
  const at = (x, y, deg, fx, s) => `translate(${(x - D / 2).toFixed(1)}px, ${(y - D / 2).toFixed(1)}px) rotate(${deg}deg) scaleX(${fx}) scale(${s})`;
  const a0 = at(pc.x, pc.y, pc.turns * 45, pc.f ? -1 : 1, pc.s), a1 = at(pc.x, pc.y, pc.turns * 45, pc.f ? -1 : 1, 1), a2 = at(tx, ty, turnTo * 45, way.f ? -1 : 1, 1);
  const T = 2600, opt = { duration: T, easing: 'ease-in-out', fill: 'both' };
  E.ghost.animate([{ transform: a0, opacity: 0 }, { transform: a1, opacity: 1, offset: 0.18 }, { transform: a2, opacity: 1, offset: 0.7 }, { transform: a2, opacity: 0 }], opt);
  const h = (x, y, s) => `translate(${(x - 27).toFixed(1)}px, ${(y - 10).toFixed(1)}px) scale(${s})`;
  E.hand.animate([{ transform: h(pc.x, pc.y + 40, 1), opacity: 0 }, { transform: h(pc.x, pc.y, 0.9), opacity: 1, offset: 0.18 }, { transform: h(tx, ty, 0.9), opacity: 1, offset: 0.7 },
    { transform: h(tx, ty + 30, 1), opacity: 0 }], opt);
  later(() => { E.ghost.hidden = E.hand.hidden = true; }, T + 50);
}
function svgPath(k, semi) {
  if (!semi) return 'M' + k.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
  const cx = (k[0][0] + k[1][0]) / 2, cy = (k[0][1] + k[1][1]) / 2, r = Math.hypot(k[0][0] - cx, k[0][1] - cy);
  // from one end round through the top of the curve to the other end
  const cross = (k[1][0] - k[0][0]) * (k[2][1] - k[0][1]) - (k[1][1] - k[0][1]) * (k[2][0] - k[0][0]);
  return `M${k[0][0].toFixed(1)} ${k[0][1].toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${cross < 0 ? 1 : 0} ${k[1][0].toFixed(1)} ${k[1][1].toFixed(1)}Z`;
}

// ---------- done: the shadow fills with colour, gets eyes and moves, then joins the gallery ----------
const MOVES = {
  hop: { o: '50% 100%', k: [{ transform: 'none' }, { transform: 'scale(1.08, .9)', offset: 0.15 }, { transform: 'translateY(-14%) scale(.95, 1.06)', offset: 0.45 }, { transform: 'scale(1.06, .94)', offset: 0.75 }, { transform: 'none' }], d: 700, n: 2 },
  wiggle: { o: '50% 60%', k: [{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: 0.25 }, { transform: 'rotate(7deg)', offset: 0.6 }, { transform: 'none' }], d: 600, n: 3 },
  fly: { o: '50% 50%', k: [{ transform: 'none' }, { transform: 'translateY(4%) scale(1.04, .96)', offset: 0.15 }, { transform: 'translateY(-22%)', offset: 0.55 }, { transform: 'translateY(-18%) rotate(3deg)', offset: 0.7 }, { transform: 'none' }], d: 1500, n: 1 },
  swim: { o: '50% 50%', k: [{ transform: 'none' }, { transform: 'translateX(-6%) rotate(-5deg)', offset: 0.3 }, { transform: 'translateX(6%) rotate(5deg)', offset: 0.7 }, { transform: 'none' }], d: 900, n: 2 },
  rock: { o: '50% 100%', k: [{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: 0.3 }, { transform: 'rotate(8deg)', offset: 0.7 }, { transform: 'none' }], d: 900, n: 2 },
  sway: { o: '50% 100%', k: [{ transform: 'none' }, { transform: 'rotate(-6deg)', offset: 0.3 }, { transform: 'rotate(6deg)', offset: 0.7 }, { transform: 'none' }], d: 800, n: 2 },
  flap: { o: '50% 50%', k: [{ transform: 'none' }, { transform: 'scaleX(.7)', offset: 0.25 }, { transform: 'none', offset: 0.5 }, { transform: 'scaleX(.7)', offset: 0.75 }, { transform: 'none' }], d: 800, n: 2 },
};
function drawFigure() {
  const E = G.el, f = G.round.fig, w = Math.round((f.box[2] - f.box[0]) * G.U), h = Math.round((f.box[3] - f.box[1]) * G.U), m = 12;
  const was = !E.figure.hidden && E.figure.offsetWidth ? { x: G.figX, y: G.figY, w: E.figure.offsetWidth } : null;
  G.figX = Math.round(G.fx - m);
  G.figY = Math.round(G.fy - m);
  const c = fitCanvas(E.final, w + 2 * m, h + 2 * m);
  c.clearRect(0, 0, w + 2 * m, h + 2 * m);
  c.translate(m, m);
  drawFinal(c, f, G.U, Math.max(2.5, G.U * 0.05), false);
  E.figure.style.width = w + 2 * m + 'px';
  E.figure.style.height = h + 2 * m + 'px';
  E.figure.style.transform = `translate(${G.figX}px, ${G.figY}px)`;
  // moved (the stage changed size): glide there from where it was
  if (was && !REDUCED && (was.x !== G.figX || was.y !== G.figY || was.w !== w + 2 * m)) {
    E.figure.animate([{ transform: `translate(${was.x}px, ${was.y}px) scale(${(was.w / (w + 2 * m)).toFixed(3)})` }, { transform: E.figure.style.transform }],
      { duration: 450, easing: 'cubic-bezier(.3, 1.3, .5, 1)' });
  }
  const er = (f.er || 0.4) * G.U;
  E.eyes.setAttribute('viewBox', `0 0 ${w + 2 * m} ${h + 2 * m}`);
  E.eyes.innerHTML = (f.e || []).map(([x, y]) => {
    const X = m + (x - f.box[0]) * G.U, Y = m + (y - f.box[1]) * G.U;
    return `<g class="sf-eye"><ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="${er.toFixed(1)}" ry="${(er * 1.18).toFixed(1)}" fill="#fff" stroke="${LINE_INK}" stroke-width="${Math.max(1.5, G.U * 0.04).toFixed(1)}"/>` +
      `<circle cx="${(X + er * 0.12).toFixed(1)}" cy="${(Y + er * 0.18).toFixed(1)}" r="${(er * 0.62).toFixed(1)}" fill="#1E2944"/><circle cx="${(X - er * 0.1).toFixed(1)}" cy="${(Y - er * 0.1).toFixed(1)}" r="${(er * 0.24).toFixed(1)}" fill="#fff"/></g>`;
  }).join('');
}
function finish() {
  const R = G.round, E = G.el, f = R.fig;
  if (R.finished) return;
  R.finished = true;
  stopHint();
  clearTimeout(G.hintT);
  select(null);
  G.done[f.lvl].add(f.id);
  G.cur[f.lvl] = nextFig(f).id;
  saveState();
  sfx.magic();
  E.figure.hidden = false;
  E.figure.classList.remove('alive');
  drawFigure();
  E.figure.style.opacity = '0';
  void E.figure.offsetWidth;
  E.figure.style.opacity = '1';
  later(() => {
    R.pieces.forEach((pc) => { pc.el.hidden = true; });
    E.figure.classList.add('alive');
    sfx.alive();
    const mv = MOVES[f.anim] || MOVES.hop;
    E.art.style.transformOrigin = mv.o;
    if (!REDUCED) E.art.animate(mv.k, { duration: mv.d, iterations: mv.n, easing: 'ease-in-out' });
    const b = E.stage.getBoundingClientRect();
    sparkle(b.left + G.fx + ((f.box[2] - f.box[0]) * G.U) / 2, b.top + G.fy + ((f.box[3] - f.box[1]) * G.U) / 2, [...new Set(f.slots.map((s) => s.c))], 12, 110);
  }, 650);
  later(() => {
    showDone(true);
    sfx.fanfare();
    confetti([...new Set(f.slots.map((s) => s.c)), ...SPARKS]);
    later(() => say(tr(WORDS.done, { a: tr(f.a) })), 700);
  }, 1500);
}
// The end: the figure in colour, awake, the well-done panel and the gallery. Left before it, it's all there when she's back.
function showDone(fresh) {
  const E = G.el;
  E.figure.classList.add('alive');
  E.stage.dataset.left = 0;
  E.done.show(WORDS.done, fresh);
  setDoneText();
  renderGallery(fresh ? G.round.fig.id : null);
  E.gallery.hidden = false;
}
function setDoneText() {
  const R = G.round, h = G.el.tray.querySelector('.done h3');
  if (R && R.finished && h) h.textContent = tr(WORDS.done, { a: tr(R.fig.a) });
}
function stopShow() {
  const E = G.el;
  stopHint();
  [E.art, E.figure].forEach((x) => x.getAnimations().forEach((a) => a.cancel()));
  E.figure.hidden = true;
  E.figure.classList.remove('alive');
}
// The level's figures in a row: the ones she has made in colour, the others still shadows. Tapping one plays it.
function renderGallery(fresh) {
  const E = G.el, row = E.gallery;
  row.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  row.textContent = '';
  figsOf(G.lvl).forEach((f) => {
    prep(f);
    const b = document.createElement('button'), made = G.done[G.lvl].has(f.id);
    b.type = 'button';
    b.className = 'sf-thumb' + (G.round && G.round.fig === f ? ' on' : '');
    b.dataset.fig = f.id;
    b.setAttribute('aria-label', made ? tr(f.name) : tr(WORDS.mystery));
    const cv = document.createElement('canvas'), S = 52, fw = f.box[2] - f.box[0], fh = f.box[3] - f.box[1], s = (S - 8) / Math.max(fw, fh);
    b.append(cv);
    const c = fitCanvas(cv, S, S);
    c.translate((S - fw * s) / 2, (S - fh * s) / 2);
    if (made) drawFinal(c, f, s, 1.2, true); else drawShadow(c, f, s, false);
    b.addEventListener('click', () => { if (G.round && G.round.fig === f && !G.round.finished) return; sfx.pick(figsOf(G.lvl).indexOf(f)); startFigure(f, true); });
    row.append(b);
    if (f.id === fresh && !REDUCED) {
      b.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.25)', offset: 0.6 }, { transform: 'none' }], { duration: 600, delay: 250, easing: 'ease-out', fill: 'backwards' });
      later(() => sparkle(...mid(b), SPARKS, 7, 40), 600);
    }
  });
}

addGame({
  id: 'shadow-fill',
  name: { en: 'Shadow Shapes', pt: 'Sombras' },
  tile: {
    color: '#E3E9FF',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="12" y="56" width="72" height="56" fill="${SHADOW}"/>
      <path d="M12 56h72v56H12z" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="7 6"/>
      <path d="M4 56L48 12l44 44z" fill="#EF3E5C" ${INKLINE}/>
      <circle cx="38" cy="40" r="6" fill="#fff" ${INKLINE}/><circle cx="58" cy="40" r="6" fill="#fff" ${INKLINE}/>
      <circle cx="39" cy="41.5" r="3" fill="#1E2944"/><circle cx="59" cy="41.5" r="3" fill="#1E2944"/>
      <g transform="rotate(-16 88 86)"><rect x="64" y="62" width="48" height="48" rx="3" fill="#FFD447" ${INKLINE}/></g>
      <path d="M92 18a26 26 0 0 1 17 24" fill="none" stroke="#2F6BFF" stroke-width="5" stroke-linecap="round"/><path d="M101 38l8 7 5-9" fill="none" stroke="#2F6BFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
  css: `
    #game-shadow-fill .play-stage { touch-action: none; }
    #game-shadow-fill .sf-board { position: absolute; left: 0; top: 0; border-radius: 18px; box-shadow: var(--shadow); }
    #game-shadow-fill .sf-piece {
      position: absolute; left: 0; top: 0; transform-origin: 50% 50%; pointer-events: none;
      filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .35)); transition: transform .24s ease;
    }
    #game-shadow-fill .sf-piece.held { filter: drop-shadow(0 10px 10px rgba(30, 41, 68, .4)); transition: none; }
    #game-shadow-fill .sf-piece.sf-sel { filter: drop-shadow(0 0 0 #fff) drop-shadow(0 0 6px #2F6BFF) drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    #game-shadow-fill .sf-piece.sf-in { filter: none; }
    #game-shadow-fill .sf-figure { position: absolute; left: 0; top: 0; z-index: 5; pointer-events: none; transform-origin: 0 0; transition: opacity .5s ease; }
    #game-shadow-fill .sf-figure > div, #game-shadow-fill .sf-figure canvas, #game-shadow-fill .sf-figure svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    #game-shadow-fill .sf-eye { transform-box: fill-box; transform-origin: 50% 50%; }
    #game-shadow-fill .sf-figure.alive .sf-eye { animation: sf-blink 4.2s 1.2s infinite; }
    @keyframes sf-blink { 0%, 93%, 100% { transform: none; } 96% { transform: scaleY(.1); } }
    #game-shadow-fill .sf-tools { position: absolute; left: 0; top: 0; z-index: 900; display: flex; gap: 10px; }
    #game-shadow-fill .sf-tools .btn { width: ${TOOL}px; height: ${TOOL}px; padding: 0; border-radius: 50%; background: var(--sun); color: var(--on-sun); box-shadow: var(--shadow), var(--gloss); }
    #game-shadow-fill .sf-tools .btn svg { width: 38px; height: 38px; }
    #game-shadow-fill .sf-glow { position: absolute; left: 0; top: 0; z-index: 700; overflow: visible; pointer-events: none; }
    #game-shadow-fill .sf-glow path { fill: rgba(255, 200, 61, .45); stroke: var(--sun); stroke-width: 5; stroke-linejoin: round; }
    #game-shadow-fill .sf-glow.on { animation: sf-glow 1.5s ease-in-out 2 both; }
    @keyframes sf-glow { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
    #game-shadow-fill .sf-ghost, #game-shadow-fill .sf-hand { position: absolute; left: 0; top: 0; pointer-events: none; }
    #game-shadow-fill .sf-ghost { z-index: 800; transform-origin: 50% 50%; }
    #game-shadow-fill .sf-hand { z-index: 850; width: 76px; height: 89px; transform-origin: 27px 10px; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    #game-shadow-fill .sf-gallery { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 2px 0 10px; }
    #game-shadow-fill .sf-thumb {
      appearance: none; border: 0; padding: 4px; width: 60px; height: 60px; border-radius: 16px; cursor: pointer;
      background: var(--paper); box-shadow: var(--shadow); touch-action: manipulation; transition: scale .12s ease;
    }
    #game-shadow-fill .sf-thumb:active { scale: .9; }
    #game-shadow-fill .sf-thumb.on { box-shadow: 0 0 0 3px var(--sun), 0 0 0 6px var(--ink), var(--shadow); }
    #game-shadow-fill .sf-thumb canvas { display: block; pointer-events: none; }
    @media (max-width: 600px) { #game-shadow-fill .sf-thumb { width: 52px; height: 52px; padding: 0; } }
  `,
  sounds: {
    // a piece turning: a little ratchet click and a note
    turn: (m, t0, i) => { hiss(m, t0, { filter: 'highpass', f: 3000, vol: 0.08, dur: 0.03, rise: 0.001 }); hiss(m, t0 + 0.06, { filter: 'highpass', f: 3000, vol: 0.07, dur: 0.03, rise: 0.001 }); mallet(m, t0 + 0.02, penta(3 + (i % 5)), 0.1, 0.3); },
    // the figure comes alive: two hops up
    alive: (m, t0) => { [0, 0.16, 0.32].forEach((d, i) => bubble(m, t0 + d, penta(5 + i * 2), 0.12)); mallet(m, t0 + 0.4, penta(12), 0.12, 0.6); },
  },
  build(el) {
    const tools = document.createElement('div');
    tools.className = 'sizes';
    tools.setAttribute('role', 'radiogroup');
    el.tools.append(tools);
    const board = document.createElement('canvas');
    board.className = 'sf-board';
    const figure = document.createElement('div');
    figure.className = 'sf-figure';
    figure.hidden = true;
    figure.innerHTML = '<div><canvas></canvas><svg aria-hidden="true"></svg></div>';
    const glow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    glow.setAttribute('class', 'sf-glow');
    glow.setAttribute('aria-hidden', 'true');
    glow.innerHTML = '<path/>';
    glow.setAttribute('hidden', '');
    const ghost = document.createElement('canvas');
    ghost.className = 'sf-ghost';
    ghost.hidden = true;
    const hand = document.createElement('div');
    hand.className = 'sf-hand';
    hand.innerHTML = HAND;
    hand.hidden = true;
    const bubble = document.createElement('div');
    bubble.className = 'sf-tools';
    bubble.hidden = true;
    bubble.innerHTML = `<button class="btn" type="button" data-act="turn">${TURN_ICON}</button><button class="btn" type="button" data-act="flip">${ICON.flip}</button>`;
    el.stage.append(board, figure, glow, ghost, hand, bubble);
    const gallery = document.createElement('div');
    gallery.className = 'sf-gallery';
    gallery.hidden = true;
    el.tray.append(gallery);
    const done = donePanel(el.tray, [{ label: WORDS.next, icon: 'arrow', primary: true, onClick: () => { if (G && G.round) { sfx.whoosh(); startFigure(nextFig(G.round.fig), true); } } }]);
    const st = loadState();
    G = {
      el: { ...el, sizes: tools, board, figure, art: figure.firstChild, final: figure.querySelector('canvas'), eyes: figure.querySelector('svg'), glow, glowPath: glow.firstChild, ghost, hand,
        tools: bubble, turn: bubble.querySelector('[data-act="turn"]'), flip: bubble.querySelector('[data-act="flip"]'), gallery, done },
      lvl: st.lvl, done: st.done, cur: st.cur, play: st.play, round: null, drag: null, sel: null, on: false, timers: new Set(), hintT: 0, z: 20, U: 0, greeted: false, demoed: {},
    };
    bubble.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b && G.sel) turn(G.sel, b.dataset.act === 'flip' ? 'flip' : 1);
    });
    const label = () => {
      G.el.turn.setAttribute('aria-label', tr(WORDS.turnBtn));
      G.el.flip.setAttribute('aria-label', tr(WORDS.flipBtn));
      renderLevels();
      setDoneText();
      if (G.round && G.round.finished) renderGallery(null);
    };
    onLang(label);
    label();
    el.stage.addEventListener('pointerdown', onDown);
    el.stage.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, onUp));
  },
  show(arg) {
    G.on = true;
    const want = arg && figById(arg);
    if (want && (!G.round || G.round.fig !== want)) {
      G.lvl = want.lvl;
      renderLevels();
      startFigure(want, true);
    } else if (!G.round) startFigure(figById(G.cur[G.lvl]), true);
    else {
      layout();
      if (G.round.left) armHint();
      else if (!G.round.finished) finish();
      else if (G.el.done.el.hidden) showDone(false);
    }
  },
  hide() {
    if (!G) return;
    endDrag(true);
    clearTimers();
    stopHint();
    [G.el.art, G.el.figure, G.el.turn].forEach((x) => x.getAnimations().forEach((a) => a.cancel()));
    if (G.round) G.round.pieces.forEach((pc) => pc.el.getAnimations().forEach((a) => a.cancel()));
    G.on = false;
    saveState();
  },
  layout() { layout(); },
});
