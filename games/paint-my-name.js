// games/paint-my-name.js: Paint My Name. She paints big letters with a brush, from a green start dot along an arrow,
// stroke by stroke: the first letter of her name (4), her whole name (5), then names in small letters and little
// words with a picture (6+). A grown-up types the names behind a gate; until then she paints the alphabet and family
// words. Each finished letter flies up onto a banner of flags.
const store = gameStore('paint-my-name');
let G = null;   // this game's state while it is open

/* ---------- the letters: simple school print, as strokes in the order they're written ----------
   Units: a capital is 100 tall, from y 0 down to the baseline at y 100. Small letters are 50 tall (y 50 to 100), their
   tall strokes reach y 0 and their tails y 150. A stroke is a list of moves: M(x, y) starts it, L(x, y) is a line,
   A(cx, cy, rx, ry, from, to) an arc between two angles (degrees: 0 points right, 90 down, so growing angles turn
   clockwise), P(points) a wiggle through points, and D(x, y) a dot, made with a tap. */
const M = (x, y) => ['M', x, y], L = (x, y) => ['L', x, y], D = (x, y) => ['D', x, y], P = (pts) => ['P', pts];
const A = (cx, cy, rx, ry, a0, a1) => ['A', cx, cy, rx, ry, a0, a1];
const RAD = Math.PI / 180, STEP = 2;
const RING_A = [A(31, 75, 24, 25, -20, -380)];   // the round part of a, d, g and q
const BOWL_B = [A(34, 75, 24, 25, 180, 540)];    // the round part of b and p, from the stem, over the top
const SHAPES = {
  A: [[M(45, 0), L(5, 100)], [M(45, 0), L(85, 100)], [M(19, 66), L(71, 66)]],
  B: [[M(10, 0), L(10, 100)], [M(10, 0), L(40, 0), A(40, 24, 24, 24, -90, 90), L(10, 48)], [M(10, 48), L(44, 48), A(44, 74, 26, 26, -90, 90), L(10, 100)]],
  C: [[A(46, 50, 42, 50, -40, -320)]],
  D: [[M(10, 0), L(10, 100)], [M(10, 0), L(34, 0), A(34, 50, 46, 50, -90, 90), L(10, 100)]],
  E: [[M(12, 0), L(12, 100)], [M(12, 0), L(70, 0)], [M(12, 50), L(60, 50)], [M(12, 100), L(70, 100)]],
  F: [[M(12, 0), L(12, 100)], [M(12, 0), L(70, 0)], [M(12, 50), L(60, 50)]],
  G: [[A(46, 50, 42, 50, -40, -340), L(86, 56), L(58, 56)]],
  H: [[M(10, 0), L(10, 100)], [M(74, 0), L(74, 100)], [M(10, 50), L(74, 50)]],
  I: [[M(40, 0), L(40, 100)], [M(14, 0), L(66, 0)], [M(14, 100), L(66, 100)]],
  J: [[M(62, 0), L(62, 70), A(37, 70, 25, 30, 0, 160)]],
  K: [[M(10, 0), L(10, 100)], [M(70, 0), L(12, 54), L(74, 100)]],
  L: [[M(12, 0), L(12, 100), L(68, 100)]],
  M: [[M(10, 0), L(10, 100)], [M(10, 0), L(48, 76), L(86, 0), L(86, 100)]],
  N: [[M(10, 0), L(10, 100)], [M(10, 0), L(74, 100), L(74, 0)]],
  O: [[A(48, 50, 44, 50, -90, -448)]],
  P: [[M(10, 0), L(10, 100)], [M(10, 0), L(40, 0), A(40, 26, 26, 26, -90, 90), L(10, 52)]],
  Q: [[A(48, 50, 44, 50, -90, -448)], [M(56, 68), L(90, 104)]],
  R: [[M(10, 0), L(10, 100)], [M(10, 0), L(40, 0), A(40, 26, 26, 26, -90, 90), L(10, 52)], [M(36, 52), L(76, 100)]],
  S: [[A(44, 25, 32, 25, -30, -270), A(44, 75, 34, 25, -90, 150)]],
  T: [[M(8, 0), L(80, 0)], [M(44, 0), L(44, 100)]],
  U: [[M(10, 0), L(10, 64), A(44, 64, 34, 36, 180, 0), L(78, 0)]],
  V: [[M(6, 0), L(44, 100), L(82, 0)]],
  W: [[M(4, 0), L(26, 100), L(50, 30), L(74, 100), L(96, 0)]],
  X: [[M(8, 0), L(76, 100)], [M(76, 0), L(8, 100)]],
  Y: [[M(6, 0), L(42, 50)], [M(78, 0), L(42, 50), L(42, 100)]],
  Z: [[M(8, 0), L(76, 0), L(8, 100), L(78, 100)]],
  a: [RING_A, [M(55, 50), L(55, 100)]],
  b: [[M(10, 0), L(10, 100)], BOWL_B],
  c: [[A(32, 75, 25, 25, -40, -320)]],
  d: [RING_A, [M(55, 0), L(55, 100)]],
  e: [[M(8, 75), L(58, 75), A(33, 75, 25, 25, 0, -320)]],
  f: [[A(38, 22, 16, 20, -30, -180), L(22, 100)], [M(6, 50), L(46, 50)]],
  g: [RING_A, [M(55, 50), L(55, 130), A(33, 130, 22, 20, 0, 160)]],
  h: [[M(10, 0), L(10, 100)], [M(10, 72), A(32, 72, 22, 22, 180, 360), L(54, 100)]],
  i: [[M(14, 50), L(14, 100)], [D(14, 28)]],
  ı: [[M(14, 50), L(14, 100)]],
  j: [[M(36, 50), L(36, 132), A(20, 132, 16, 18, 0, 160)], [D(36, 28)]],
  k: [[M(10, 0), L(10, 100)], [M(50, 50), L(12, 78), L(54, 100)]],
  l: [[M(14, 0), L(14, 100)]],
  m: [[M(10, 50), L(10, 100)], [M(10, 68), A(26, 68, 16, 18, 180, 360), L(42, 100)], [M(42, 68), A(58, 68, 16, 18, 180, 360), L(74, 100)]],
  n: [[M(10, 50), L(10, 100)], [M(10, 70), A(31, 70, 21, 20, 180, 360), L(52, 100)]],
  o: [[A(30, 75, 25, 25, -90, -448)]],
  p: [[M(10, 50), L(10, 150)], BOWL_B],
  q: [RING_A, [M(55, 50), L(55, 150)]],
  r: [[M(10, 50), L(10, 100)], [M(10, 72), A(31, 72, 21, 21, 180, 310)]],
  s: [[A(30, 62, 21, 12, -30, -270), A(30, 87, 23, 13, -90, 150)]],
  t: [[M(22, 20), L(22, 88), A(34, 88, 12, 12, 180, 20)], [M(6, 50), L(44, 50)]],
  u: [[M(10, 50), L(10, 80), A(30, 80, 20, 20, 180, 0), L(50, 50)], [M(50, 50), L(50, 100)]],
  v: [[M(6, 50), L(30, 100), L(54, 50)]],
  w: [[M(4, 50), L(20, 100), L(38, 64), L(56, 100), L(72, 50)]],
  x: [[M(8, 50), L(54, 100)], [M(54, 50), L(8, 100)]],
  y: [[M(8, 50), L(35, 99)], [M(58, 50), L(14, 150)]],
  z: [[M(8, 50), L(52, 50), L(8, 100), L(54, 100)]],
};
// Accents, written after their letter, over it at x (or, the cedilla, under it).
const wave = (x, y, w, h) => P(Array.from({ length: 13 }, (_, i) => [x - w / 2 + (w * i) / 12, y - h * Math.sin((2 * Math.PI * i) / 12)]));
const MARKS = {
  up: {
    '´': (x) => [M(x + 9, -32), L(x - 7, -10)],
    '`': (x) => [M(x - 9, -32), L(x + 7, -10)],
    '^': (x) => [M(x - 17, -8), L(x, -30), L(x + 17, -8)],
    '~': (x) => [wave(x, -19, 38, 6)],
    '¸': (x) => [M(x + 1, 101), L(x, 111), A(x, 118, 9, 7, -90, 150)],
  },
  low: {
    '´': (x) => [M(x + 8, 22), L(x - 6, 40)],
    '`': (x) => [M(x - 8, 22), L(x + 6, 40)],
    '^': (x) => [M(x - 13, 40), L(x, 23), L(x + 13, 40)],
    '~': (x) => [wave(x, 32, 30, 5)],
    '¸': (x) => [M(x + 1, 101), L(x, 108), A(x, 114, 7, 6, -90, 150)],
  },
};
const ACCENTED = {
  Á: ['A', '´', 45], À: ['A', '`', 45], Â: ['A', '^', 45], Ã: ['A', '~', 45], Ç: ['C', '¸', 46], É: ['E', '´', 41], Ê: ['E', '^', 41],
  Í: ['I', '´', 40], Ó: ['O', '´', 48], Ô: ['O', '^', 48], Õ: ['O', '~', 48], Ú: ['U', '´', 44],
  á: ['a', '´', 31], à: ['a', '`', 31], â: ['a', '^', 31], ã: ['a', '~', 31], ç: ['c', '¸', 32], é: ['e', '´', 33], ê: ['e', '^', 33],
  í: ['ı', '´', 14], ó: ['o', '´', 30], ô: ['o', '^', 30], õ: ['o', '~', 30], ú: ['u', '´', 30],
};
const CAN = new Set([...Object.keys(SHAPES).filter((k) => k !== 'ı'), ...Object.keys(ACCENTED)]);
const isUpper = (ch) => ch !== ch.toLowerCase();

// A stroke cut into points STEP apart, with the distance along it to each.
function cut(moves) {
  const pts = [];
  let cur = null;
  const add = (x, y) => { pts.push([x, y]); cur = [x, y]; };
  const to = (x, y) => {
    if (!cur) { add(x, y); return; }
    const [x0, y0] = cur, d = Math.hypot(x - x0, y - y0);
    if (d < 0.01) return;
    const n = Math.max(1, Math.ceil(d / STEP));
    for (let i = 1; i <= n; i++) add(x0 + ((x - x0) * i) / n, y0 + ((y - y0) * i) / n);
  };
  let dot = false;
  for (const m of moves) {
    if (m[0] === 'M' || m[0] === 'L') to(m[1], m[2]);
    else if (m[0] === 'D') { to(m[1], m[2]); dot = true; }
    else if (m[0] === 'P') m[1].forEach(([x, y]) => to(x, y));
    else {
      const [, cx, cy, rx, ry, a0, a1] = m, at = (a) => [cx + rx * Math.cos(a * RAD), cy + ry * Math.sin(a * RAD)];
      to(...at(a0));
      const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * RAD * Math.max(rx, ry)) / STEP));
      for (let i = 1; i <= n; i++) add(...at(a0 + ((a1 - a0) * i) / n));
    }
  }
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, len, total: len[len.length - 1], dot };
}
const glyphs = new Map();
function glyph(ch) {
  if (!glyphs.has(ch)) {
    let moves = SHAPES[ch];
    const acc = ACCENTED[ch];
    if (acc) moves = [...SHAPES[acc[0]], MARKS[isUpper(ch) ? 'up' : 'low'][acc[1]](acc[2])];
    const strokes = moves.map(cut), all = strokes.flatMap((s) => s.pts);
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    glyphs.set(ch, { ch, strokes, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
  return glyphs.get(ch);
}

/* ---------- words ---------- */
// What she paints with no names typed in: the alphabet (4), family words (5), and little words with a picture (6+).
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const FAMILY = { en: ['MUM', 'DAD', 'BABY', 'LOVE'], pt: ['MÃE', 'PAI', 'BEBÉ', 'AVÓ', 'AVÔ'] };
const PICTURE_WORDS = {
  en: [['cat', 'kitten'], ['sun', 'sun'], ['dog', 'puppy'], ['bee', 'bee'], ['car', 'car'], ['fish', 'fish'], ['star', 'star'], ['frog', 'frog'],
    ['duck', 'duckling'], ['tree', 'tree'], ['ball', 'ball'], ['kite', 'kite'], ['bird', 'bird']],
  pt: [['gato', 'kitten'], ['sol', 'sun'], ['pato', 'duckling'], ['bola', 'ball'], ['cão', 'puppy'], ['sapo', 'frog'], ['flor', 'flower'],
    ['casa', 'house'], ['urso', 'teddy'], ['peixe', 'fish'], ['carro', 'car'], ['coroa', 'crown']],
};
// Letter names, for the voice: a lone letter is often said as a word.
const NAMES = {
  en: { A: 'ay', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'ef', G: 'jee', H: 'aitch', I: 'eye', J: 'jay', K: 'kay', L: 'el', M: 'em', N: 'en', O: 'oh', P: 'pee',
    Q: 'cue', R: 'ar', S: 'ess', T: 'tee', U: 'you', V: 'vee', W: 'double you', X: 'ex', Y: 'why', Z: 'zed' },
  pt: { A: 'á', B: 'bê', C: 'cê', D: 'dê', E: 'é', F: 'efe', G: 'guê', H: 'agá', I: 'i', J: 'jota', K: 'capa', L: 'ele', M: 'eme', N: 'ene', O: 'ó', P: 'pê',
    Q: 'quê', R: 'erre', S: 'esse', T: 'tê', U: 'u', V: 'vê', W: 'dâblio', X: 'xis', Y: 'ípsilon', Z: 'zê' },
};
const MARK_NAMES = {
  en: { '´': 'with an accent', '`': 'with an accent', '^': 'with a hat', '~': 'with a wave', '¸': 'with a tail' },
  pt: { '´': 'com acento', '`': 'com acento grave', '^': 'com chapéu', '~': 'com til', '¸': 'cedilhado' },
};
function letterName(ch) {
  const up = ch.toUpperCase(), acc = ACCENTED[up], l = lang === 'pt' ? 'pt' : 'en';
  if (!acc) return NAMES[l][up] || up;
  return `${NAMES[l][acc[0]]} ${MARK_NAMES[l][acc[1]]}`;
}
// A typed name, kept to the letters there are shapes for: other accents drop off ("Zoë" is "Zoe"), anything else goes.
function cleanName(s) {
  if (typeof s !== 'string') return '';
  let out = '';
  for (const ch of s.normalize('NFC')) {
    if (CAN.has(ch)) out += ch;
    else if (/\s|-/.test(ch)) { if (out && !out.endsWith(' ')) out += ' '; }
    else { const base = ch.normalize('NFD')[0]; if (CAN.has(base)) out += base; }
  }
  out = out.trim();
  // at most 12 letters
  let n = 0, cut12 = '';
  for (const ch of out) { if (ch !== ' ') n++; if (n > 12) break; cut12 += ch; }
  return cut12.trim();
}
const proper = (s) => s.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
function savedNames() {
  const v = store.get('names', []);
  return (Array.isArray(v) ? v : []).map(cleanName).filter(Boolean).slice(0, 6);
}
const LEVELS = [{ n: 4 }, { n: 5 }, { n: 6 }];
function savedLevel() { const v = store.get('level', 4); return [4, 5, 6].includes(v) ? v : 4; }
function savedAt() {
  const v = store.get('at', {}), out = {};
  [4, 5, 6].forEach((k) => { const x = v && typeof v === 'object' ? v[k] : 0; out[k] = Number.isInteger(x) && x >= 0 ? x : 0; });
  return out;
}

// The words of a level, in order: each is { text (shown and painted), say (for the voice), paint (which letters she
// paints; the others are printed for her), pic (a sticker), abc (the alphabet's own banner) }.
function queue(level) {
  const names = G.names, l = lang === 'pt' ? 'pt' : 'en';
  if (level === 4) {
    if (names.length) return names.map((nm) => ({ text: nm.toUpperCase(), say: proper(nm), paint: [0] }));
    return [...ABC].map((ch) => ({ text: ch, say: ch, paint: [0], abc: true }));
  }
  if (level === 5) {
    const list = names.length ? names : FAMILY[l];
    return list.map((nm) => { const t = nm.toUpperCase(); return { text: t, say: proper(nm), paint: letterSpots(t) }; });
  }
  const out = [];
  PICTURE_WORDS[l].forEach(([w, pic], i) => {
    if (names.length && i % 2 === 0) { const nm = proper(names[(i / 2) % names.length]); out.push({ text: nm, say: nm, paint: letterSpots(nm) }); }
    out.push({ text: w, say: w, pic, paint: letterSpots(w) });
  });
  return out;
}
const letterSpots = (t) => [...t].map((ch, i) => (ch === ' ' ? -1 : i)).filter((i) => i >= 0);

/* ---------- looks ---------- */
const PAINTS = ['#EF3E5C', '#FF8A33', '#F2B705', '#57C15A', '#2FB8A8', '#4BA6E6', '#8E5CE6', '#F06BA8'];
const OUTLINE = '#2A3350';
const ROAD = '#F3F5FA';
const LINES = '#BFD8F2';
const GO = '#57C15A';
const ROAD_W = { 4: 26, 5: 20, 6: 16 };     // the letter's width, in letter units
const NEAR = { 4: 24, 5: 19, 6: 16 };       // how far from the line a finger still paints, in letter units
const AHEAD = 30;                           // how far along a stroke one move may jump, in letter units
const BRUSH = `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(40 6 58)" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round">
  <rect x="0.5" y="-6" width="11" height="34" rx="5.5" fill="#FFD447"/><rect x="-0.5" y="26" width="13" height="10" fill="#C3CAD6"/>
  <path class="tip" d="M-0.5 36h13c1 9-2 16-6.5 22c-4.5-6-7.5-13-6.5-22z" fill="#EF3E5C"/></g></svg>`;
const CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const GATE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="9" cy="7.5" r="3.5"/><path d="M2.5 20c0-4 3-6.5 6.5-6.5 1.6 0 3 .5 4.1 1.3"/><path d="m14 21 1-3.6 5-5a1.8 1.8 0 0 1 2.6 2.6l-5 5z"/></svg>`;
function levelIcon(n) {
  const first = ((G && G.names[0] ? G.names[0].toUpperCase().replace(/ /g, '') : '') + 'ABC').slice(0, 3);
  const tile = (x, y, sz, ch, c) => `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" rx="${sz * 0.28}" fill="${c}" stroke="${OUTLINE}" stroke-width="1.6"/>` +
    `<text x="${x + sz / 2}" y="${y + sz * 0.76}" text-anchor="middle" font-family="Grandstander, 'Chalkboard SE', sans-serif" font-weight="800" font-size="${sz * 0.72}" fill="#fff">${ch}</text>`;
  let out;
  if (n === 4) out = tile(15, 3, 34, first[0], PAINTS[0]);
  else out = [0, 1, 2].map((i) => tile(1 + i * 20, 11, 18, n === 5 ? first[i] : first[i].toLowerCase(), PAINTS[(n === 5 ? 1 : 4) + i])).join('');
  return `<svg viewBox="0 0 62 40" aria-hidden="true">${out}</svg>`;
}
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="10" y="14" width="88" height="96" rx="10" fill="#fff" ${INKLINE}/>
  <path d="M20 40h68M20 92h68" stroke="#BFD8F2" stroke-width="2.5"/><path d="M20 66h68" stroke="#BFD8F2" stroke-width="2.5" stroke-dasharray="5 5"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M54 38L32 92M54 38L76 92M41 72h26" stroke="#2A3350" stroke-width="17"/>
    <path d="M54 38L32 92M54 38L76 92M41 72h26" stroke="#F3F5FA" stroke-width="11"/>
    <path d="M54 38L32 92M54 38L68 72" stroke="#EF3E5C" stroke-width="9"/>
  </g>
  <circle cx="41" cy="72" r="6" fill="#57C15A" stroke="#2A3350" stroke-width="2.5"/>
  <g transform="translate(70 70) rotate(40)" stroke="#2A3350" stroke-width="3" stroke-linejoin="round">
    <path d="M-7 0h14c1 10-2 17-7 24c-5-7-8-14-7-24z" fill="#EF3E5C" transform="translate(0 0)"/>
    <rect x="-8" y="-11" width="16" height="11" fill="#C3CAD6"/><rect x="-6" y="-46" width="12" height="35" rx="6" fill="#FFD447"/>
  </g>
  <path d="M100 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFC83D" ${INKLINE}/>
</svg>`;

const CSS = `
#game-paint-my-name .pmn-paper { position: absolute; left: 0; top: 0; border-radius: 22px; background: var(--paper); box-shadow: var(--shadow); }
#game-paint-my-name .pmn-cv { position: absolute; left: 0; top: 0; }
#game-paint-my-name .pmn-start { position: absolute; left: 0; top: 0; border-radius: 50%; pointer-events: none; background: ${GO};
  box-shadow: 0 0 0 4px #fff, 0 0 0 7px ${OUTLINE}; transition: left .25s ease, top .25s ease; }
#game-paint-my-name .pmn-start::after { content: ""; position: absolute; inset: -14px; border-radius: 50%; border: 5px solid ${GO}; animation: pmn-ping 1.3s ease-out infinite; }
#game-paint-my-name .pmn-start.nudge { animation: pmn-nudge .6s ease; }
#game-paint-my-name .pmn-start.dragging { transition: none; opacity: 0; }
@keyframes pmn-ping { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
@keyframes pmn-nudge { 25% { transform: scale(1.45); } 50% { transform: scale(.9); } 75% { transform: scale(1.2); } }
#game-paint-my-name .pmn-brush { position: absolute; left: 0; top: 0; width: 76px; height: 76px; pointer-events: none; opacity: 0; z-index: 5; transition: opacity .2s ease;
  filter: drop-shadow(0 3px 3px rgba(30, 41, 68, .3)); }
#game-paint-my-name .pmn-brush.on { opacity: 1; }
#game-paint-my-name .pmn-banner { position: absolute; left: 0; top: 0; width: 100%; pointer-events: none; }
#game-paint-my-name .pmn-banner > svg { position: absolute; left: 0; top: 0; overflow: visible; }
#game-paint-my-name .pmn-flag { position: absolute; left: 0; top: 0; transform-origin: 50% 0; }
#game-paint-my-name .pmn-flag svg { display: block; width: 100%; height: 100%; overflow: visible; }
#game-paint-my-name .pmn-flag.now svg { animation: pmn-sway 1.8s ease-in-out infinite; transform-origin: 50% 0; filter: drop-shadow(0 0 5px #FFC83D); }
#game-paint-my-name .pmn-flag.wave svg { animation: pmn-wave .9s ease-in-out 2; transform-origin: 50% 0; }
@keyframes pmn-sway { 50% { transform: rotate(5deg) translateY(3px); } }
@keyframes pmn-wave { 25% { transform: rotate(-9deg); } 75% { transform: rotate(9deg); } }
#game-paint-my-name .pmn-pic { position: absolute; left: 0; top: 0; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); pointer-events: none; }
#game-paint-my-name .pmn-pic canvas { display: block; }
#game-paint-my-name .pmn-fly { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 6; transform-origin: 0 0; }
#game-paint-my-name .size { padding: 6px 8px; }
#game-paint-my-name .tools .size svg { width: 46px; height: 30px; }
#game-paint-my-name .size span { display: none; }
#game-paint-my-name .pmn-gate-btn { flex: none; }
#game-paint-my-name .pmn-gate { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; padding: 12px;
  background: color-mix(in srgb, var(--mat) 82%, transparent); overflow-y: auto; touch-action: pan-y; }
#game-paint-my-name .pmn-card { position: relative; width: min(440px, 100%); padding: 22px 20px 20px; border-radius: 22px; background: var(--card); color: var(--ink);
  box-shadow: var(--shadow); text-align: center; -webkit-user-select: text; user-select: text; }
#game-paint-my-name .pmn-card h3 { margin: 0 44px 6px; font: 800 24px/1.15 var(--font-display); }
#game-paint-my-name .pmn-card p { margin: 0 0 12px; color: var(--ink-soft); font-size: 15px; }
#game-paint-my-name .pmn-close { position: absolute; right: 10px; top: 10px; }
#game-paint-my-name .pmn-q { font: 800 30px/1.2 var(--font-display); color: var(--ink); margin: 6px 0; }
#game-paint-my-name .pmn-typed { min-height: 46px; margin: 4px auto 12px; width: 120px; border-radius: 12px; background: var(--paper); color: #1E2944;
  font: 800 30px/46px var(--font-display); box-shadow: inset 0 0 0 2px var(--edge); }
#game-paint-my-name .pmn-typed.no { animation: pmn-shake .4s ease; }
@keyframes pmn-shake { 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
#game-paint-my-name .pmn-keys { display: grid; grid-template-columns: repeat(3, 64px); gap: 10px; justify-content: center; }
#game-paint-my-name .pmn-keys .btn { height: 56px; font: 800 24px/1 var(--font-display); }
#game-paint-my-name .pmn-row { display: flex; gap: 8px; margin-bottom: 10px; }
#game-paint-my-name .pmn-row input { flex: 1; min-width: 0; height: 48px; padding: 0 14px; border: 0; border-radius: 12px; background: var(--paper); color: #1E2944;
  font: 700 20px/1 var(--font-body); box-shadow: inset 0 0 0 2px var(--edge); -webkit-user-select: text; user-select: text; }
#game-paint-my-name .pmn-row input:focus { outline: 3px solid var(--accent); outline-offset: 1px; }
#game-paint-my-name .pmn-acts { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 6px; }
`;

/* ---------- sounds ---------- */
const SOUNDS_PMN = {
  // the brush moving along: a soft bubble that climbs as the stroke goes
  brush: (m, t0, k) => bubble(m, t0, penta(3 + (k % 8)), 0.05),
  // one stroke finished
  stroke: (m, t0, n) => { mallet(m, t0, penta(4 + (n % 6)), 0.16, 0.5); bell(m, t0 + 0.06, penta(9 + (n % 6)), 0.035, 0.6); },
  // a letter lands on its flag
  flag: (m, t0, i) => { bubble(m, t0, penta(5 + (i % 6)), 0.08); mallet(m, t0 + 0.03, penta(7 + (i % 6)), 0.14, 0.4); },
};

/* ---------- the game ---------- */
addGame({
  id: 'paint-my-name',
  name: { en: 'Paint My Name', pt: 'Pinta o Nome' },
  tile: { color: '#D8F3EE', art: TILE },
  css: CSS,
  sounds: SOUNDS_PMN,
  build(el) {
    G = { el, names: savedNames(), level: savedLevel(), at: savedAt(), abc: savedAbc(), round: null, drag: null, raf: 0, timers: new Set(), anims: [] };
    const st = el.stage;
    st.innerHTML = `<div class="pmn-banner"></div><div class="pmn-paper"></div><canvas class="pmn-cv"></canvas><div class="pmn-pic" hidden></div>
      <span class="pmn-start" hidden></span><span class="pmn-brush">${BRUSH}</span><div class="pmn-gate" hidden></div>`;
    G.banner = st.querySelector('.pmn-banner');
    G.paper = st.querySelector('.pmn-paper');
    G.cv = st.querySelector('.pmn-cv');
    G.pic = st.querySelector('.pmn-pic');
    G.start = st.querySelector('.pmn-start');
    G.brush = st.querySelector('.pmn-brush');
    G.gate = st.querySelector('.pmn-gate');
    // the level buttons and the grown-ups' button
    el.tools.innerHTML = `<div class="sizes pmn-sizes" role="radiogroup"></div><button class="btn has-lbl pmn-gate-btn" type="button">${GATE_ICON}<span class="lbl"></span></button>`;
    G.sizes = el.tools.querySelector('.pmn-sizes');
    G.gateBtn = el.tools.querySelector('.pmn-gate-btn');
    G.gateBtn.addEventListener('click', () => openGate());
    const words = () => {
      G.gateBtn.querySelector('.lbl').textContent = tr(T.grownups);
      G.gateBtn.setAttribute('aria-label', tr(T.grownupsLong));
      G.sizes.setAttribute('aria-label', tr(T.level));
      renderLevels();
      if (G.gateOpen) renderGate();
    };
    words();
    onLang(words);
    G.done = donePanel(el.tray, [
      { label: { en: 'Next', pt: 'Seguinte' }, icon: 'arrow', primary: true, onClick: () => { if (G && G.round && G.round.done) nextWord(1); } },
      { label: { en: 'Again', pt: 'Outra vez' }, icon: 'reset', onClick: () => { if (G && G.round && G.round.done) nextWord(0); } },
    ]);
    st.addEventListener('pointerdown', down);
    st.addEventListener('pointermove', move);
    // a finger lifted: where it lifted counts too (a busy iPad can fold the last moves into the lift)
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => st.addEventListener(t, (e) => {
      if (!G || !G.drag || G.drag.id !== e.pointerId) return;
      if (t === 'pointerup') move(e);
      if (G.drag) endDrag();
    }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && G && G.gateOpen && curGame && curGame.id === 'paint-my-name') closeGate(); });
  },
  show() {
    G.names = savedNames();
    renderLevels();
    if (!G.round || G.round.lang !== lang || G.round.level !== G.level) newRound(true);
    else { layout(); armHint(); }
  },
  hide() {
    closeGate();
    stopAll();
  },
  layout() { layout(); },
});

const T = {
  grownups: { en: 'Grown-ups', pt: 'Adultos' },
  grownupsLong: { en: 'For grown-ups: type names', pt: 'Para adultos: escrever nomes' },
  level: { en: 'Level', pt: 'Nível' },
  age: { en: 'Age {n}', pt: '{n} anos' },
  paintLetter: { en: 'Paint the letter {l}!', pt: 'Pinta a letra {l}!' },
  startsWith: { en: '{w} starts with {l}. Paint it!', pt: '{w} começa com a letra {l}. Pinta-a!' },
  paintWord: { en: "Let's paint {w}!", pt: 'Vamos pintar {w}!' },
  hint: { en: 'Start at the green dot, and follow the arrow.', pt: 'Começa no ponto verde e segue a seta.' },
  hintDot: { en: 'Start at the green dot.', pt: 'Começa no ponto verde.' },
  wellDone: { en: '{w}! Well done!', pt: '{w}! Muito bem!' },
  painted: { en: 'You painted {w}!', pt: 'Pintaste {w}!' },
  forGrownups: { en: 'For grown-ups', pt: 'Para adultos' },
  sum: { en: 'What is {a} + {b}?', pt: 'Quanto é {a} + {b}?' },
  sumNote: { en: 'Answer to type the names to paint.', pt: 'Responde para escreveres os nomes a pintar.' },
  namesTitle: { en: 'Names to paint', pt: 'Nomes para pintar' },
  namesNote: { en: "The child's own name first, then the family's. Letters only. Kept on this device, and nowhere else.",
    pt: 'Primeiro o nome da criança, depois os da família. Só letras. Ficam guardados neste aparelho e em mais nenhum sítio.' },
  childName: { en: "Child's name", pt: 'Nome da criança' },
  familyName: { en: 'Mum, Dad, Grandma…', pt: 'Mãe, Pai, Avó…' },
  addName: { en: 'Add a name', pt: 'Juntar um nome' },
  save: { en: 'Done', pt: 'Feito' },
  close: { en: 'Close', pt: 'Fechar' },
  remove: { en: 'Remove this name', pt: 'Tirar este nome' },
};

function savedAbc() { const v = store.get('abc', ''); return new Set(typeof v === 'string' ? [...v].filter((c) => ABC.includes(c)) : []); }
function renderLevels() {
  if (!G) return;
  renderSizes(G.sizes, LEVELS, G.level, (x) => levelIcon(x.n), (x) => tr(T.age, { n: x.n === 6 ? '6+' : x.n }), (n) => {
    G.level = n;
    store.set('level', n);
    renderLevels();
    newRound(true);
  });
}
function later(f, ms) {
  const id = setTimeout(() => { G && G.timers.delete(id); f(); }, ms);
  G.timers.add(id);
  return id;
}
function stopAll() {
  if (!G) return;
  G.timers.forEach(clearTimeout);
  G.timers.clear();
  cancelAnimationFrame(G.raf);
  G.raf = 0;
  if (G.drag) endDrag();
  stopDemo();
  landFly(true);
  hush();
  // any little motion still going (a flag's bounce): stopped, so nothing runs on once she's gone
  G.el.stage.getAnimations({ subtree: true }).forEach((a) => { if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.cancel(); });
  // a letter between its last stroke and its flag: it's done
  const R = G.round;
  if (R && R.hold) { R.hold = null; if (R.step >= R.paint.length && !R.done) wordDone(true); }
}

/* ---------- a round: one word (or one letter) ---------- */
function newRound(fresh) {
  stopAll();
  const level = G.level, list = queue(level), i = G.at[level] % list.length, item = list[i];
  const letters = [...item.text].map((ch, k) => ({ ch, k, g: ch === ' ' ? null : glyph(ch), si: 0, prog: 0, alpha: 1 }));
  const paint = item.paint.slice();
  const R = { level, lang, item, index: i, letters, paint, step: 0, done: false, color: (k) => PAINTS[(item.abc ? ABC.indexOf(item.text) : k) % PAINTS.length], hintN: 0 };
  // a word left half painted (this visit, or saved): carry on from the letter she was on
  const cur = store.get('cur', null);
  if (cur && typeof cur === 'object' && cur.level === level && cur.text === item.text && Number.isInteger(cur.step) && cur.step > 0 && cur.step < paint.length) {
    R.step = cur.step;
    for (let s = 0; s < R.step; s++) { const L0 = letters[paint[s]]; L0.si = L0.g.strokes.length; }
  }
  // level 6+: the guide fades from letter to letter
  if (level === 6) paint.forEach((k, s) => { letters[k].alpha = Math.max(0.22, 1 - s * 0.32); });
  G.round = R;
  G.done.hide();
  G.hintMs = 12000;
  buildBanner();
  layout();
  if (fresh) {
    later(() => intro(), 350);
  }
  armHint();
}
function intro() {
  const R = G.round;
  if (!R || R.done) return;
  const L0 = R.letters[R.paint[R.step]];
  let words;
  if (R.item.abc) words = tr(T.paintLetter, { l: letterName(L0.ch) });
  else if (R.level === 4) words = tr(T.startsWith, { w: R.item.say, l: letterName(L0.ch) });
  else words = tr(T.paintWord, { w: R.item.say });
  say(words);
  // the first letter of a round: the brush shows the first stroke
  if (R.level < 6 || R.step === 0) later(() => demo(), 700);
}
function nextWord(by) {
  if (by) G.at[G.level] = (G.at[G.level] || 0) + by;
  store.set('at', G.at);
  newRound(true);
}
const curLetter = () => { const R = G.round; return R && !R.done ? R.letters[R.paint[R.step]] : null; };
const curStroke = () => { const Lt = curLetter(); return Lt ? Lt.g.strokes[Lt.si] : null; };

/* ---------- layout ---------- */
function layout() {
  if (!G || !G.round || G.el.screen.hidden) return;
  const st = G.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 80 || H < 80) return;
  landFly();
  const R = G.round, pad = W < 500 ? 8 : 14, was = [G.s, G.px, G.py, G.gy, G.pw].join();
  // the banner: one flag per letter along a drooping string, in two rows if they don't fit in one
  const n = R.flags.length, picW = R.item.pic ? Math.round(Math.min(110, Math.max(64, H * 0.13))) : 0;
  const left = pad + (picW ? picW + 12 : 0), bw = W - pad - left, rows = n * 40 > bw ? 2 : 1, per = Math.ceil(n / rows);
  const fw = Math.min(86, (bw / per) * 0.86, (H * 0.2) / rows / 1.25), fh = fw * 1.22, slot = Math.min(bw / per, fw * 1.32);
  const rowH = fh + 26;
  const bh = Math.max(picW ? picW + 10 : 0, rows * rowH + 6);
  Object.assign(G, { W, H, pad, fw, fh });
  let svg = '';
  R.flags.forEach((f, i) => {
    const r = Math.floor(i / per), k = i - r * per, inRow = Math.min(per, n - r * per);
    // the string runs a little past the first and last flags, and droops in the middle
    const span = inRow * slot + slot * 0.8, xs = left + (bw - span) / 2, sag = Math.min(18, span * 0.04), y0 = 8 + r * rowH;
    const x = xs + slot * (k + 0.9), t = (x - xs) / span, y = y0 + sag * 4 * t * (1 - t), slope = (sag * 4 * (1 - 2 * t)) / span;
    f.x = x;
    f.y = y;
    f.el.style.width = `${fw}px`;
    f.el.style.height = `${fh}px`;
    f.el.style.transform = `translate(${(x - fw / 2).toFixed(1)}px, ${(y - 3).toFixed(1)}px) rotate(${(Math.atan(slope) / RAD).toFixed(1)}deg)`;
    if (k === 0) svg += `<path d="M${xs.toFixed(1)} ${y0}Q${(xs + span / 2).toFixed(1)} ${y0 + 2 * sag} ${(xs + span).toFixed(1)} ${y0}" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>` +
      `<circle cx="${xs.toFixed(1)}" cy="${y0}" r="4" fill="${OUTLINE}"/><circle cx="${(xs + span).toFixed(1)}" cy="${y0}" r="4" fill="${OUTLINE}"/>`;
  });
  G.banner.querySelector('svg').innerHTML = svg;
  G.banner.querySelector('svg').setAttribute('width', W);
  G.banner.querySelector('svg').setAttribute('height', bh);
  G.banner.style.height = `${bh}px`;
  G.pic.hidden = !picW;
  if (picW) {
    G.pic.style.transform = `translate(${pad}px, 6px)`;
    G.pic.style.width = G.pic.style.height = `${picW}px`;
    const cv = G.pic.querySelector('canvas') || G.pic.appendChild(document.createElement('canvas')), a = STICKS.get(R.item.pic);
    if (a && G.picDrawn !== `${R.item.pic}:${picW}`) { paintSticker(cv, a, picW - 12, picW - 12, false); cv.style.margin = '6px'; G.picDrawn = `${R.item.pic}:${picW}`; }
  }
  // the paper: everything under the banner
  const top = bh + 8, ph = H - top - pad;
  // the scale: the same for every letter of the word, so they match
  const gl = R.letters.filter((l) => l.g), road = ROAD_W[R.level];
  const y0 = Math.min(0, ...gl.map((l) => l.g.y0)) - road / 2 - 6, y1 = Math.max(100, ...gl.map((l) => l.g.y1)) + road / 2 + 6;
  const wide = Math.max(...gl.map((l) => l.g.x1 - l.g.x0)) + road + 16;
  let s;
  if (R.done) {
    // the whole word, side by side
    const total = gl.reduce((a, l) => a + (l.g.x1 - l.g.x0) + road * 1.45 + 8, 0) + (R.letters.length - gl.length) * 30;
    s = Math.min((ph - 16) / (y1 - y0), (W - 2 * pad - 24) / total);
    R.wordW = total;
  } else s = Math.min((ph - 16) / (y1 - y0), (W - 2 * pad - 24) / wide);
  s = Math.max(0.5, s);
  const pw = R.done ? Math.min(W - 2 * pad, R.wordW * s + 40) : Math.min(W - 2 * pad, Math.max(wide * s + 40, Math.min(ph * 1.15, W - 2 * pad)));
  const px = Math.round((W - pw) / 2), py = top;
  Object.assign(G, { s, px, py, pw, ph, y0, y1, road });
  G.paper.style.transform = `translate(${px}px, ${py}px)`;
  G.paper.style.width = `${pw}px`;
  G.paper.style.height = `${ph}px`;
  G.cv.style.transform = `translate(${px}px, ${py}px)`;
  fitCanvas(G.cv, pw, ph);
  // where letter units start on the paper: centred up and down
  G.gy = (ph - (y1 - y0) * s) / 2 - y0 * s;
  // the letter moved or changed size (the iPad turned): a finger on it lets go. Laid out the same, it paints on.
  if (G.drag && was !== [G.s, G.px, G.py, G.gy, G.pw].join()) endDrag();
  drawFlags();
  draw();
}
// Letter units to stage px, for the letter Lt (centred on the paper).
function gx(Lt) { return G.px + G.pw / 2 - ((Lt.g.x0 + Lt.g.x1) / 2) * G.s; }
const toStage = (Lt, p) => [gx(Lt) + p[0] * G.s, G.py + G.gy + p[1] * G.s];

/* ---------- drawing ---------- */
function requestDraw() { if (G && !G.raf) G.raf = requestAnimationFrame(() => { G.raf = 0; draw(); }); }
function strokePath(c, st, upto, ox, oy, s) {
  const pts = st.pts, last = Math.min(pts.length - 1, Math.floor(upto));
  c.beginPath();
  c.moveTo(ox + pts[0][0] * s, oy + pts[0][1] * s);
  for (let i = 1; i <= last; i++) c.lineTo(ox + pts[i][0] * s, oy + pts[i][1] * s);
  const f = upto - last;
  if (f > 0 && last + 1 < pts.length) c.lineTo(ox + (pts[last][0] + (pts[last + 1][0] - pts[last][0]) * f) * s, oy + (pts[last][1] + (pts[last + 1][1] - pts[last][1]) * f) * s);
  if (last === 0 && f <= 0) c.lineTo(ox + pts[0][0] * s + 0.01, oy + pts[0][1] * s);
}
// The letter's road: an outline with a pale inside, like a bubble letter waiting for paint.
function drawRoad(c, g, ox, oy, s, road, alpha) {
  const rw = road * s, ink = Math.max(2.5, Math.min(5, s * 1.3));
  // a fading guide: its outline paler, so the outline never shows through the inside
  const line = `rgb(${[42, 51, 80].map((v) => Math.round(255 + (v - 255) * alpha)).join()})`;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  [[line, rw + 2 * ink], [ROAD, rw]].forEach(([col, w]) => {
    c.strokeStyle = c.fillStyle = col;
    c.lineWidth = w;
    g.strokes.forEach((st) => {
      if (st.dot) { c.beginPath(); c.arc(ox + st.pts[0][0] * s, oy + st.pts[0][1] * s, w / 2, 0, Math.PI * 2); c.fill(); return; }
      strokePath(c, st, st.pts.length - 1, ox, oy, s);
      c.stroke();
    });
  });
  c.restore();
}
function drawPaint(c, Lt, color, ox, oy, s, road) {
  const g = Lt.g, w = road * s * 0.8;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  g.strokes.forEach((st, i) => {
    const upto = i < Lt.si ? st.pts.length - 1 : i === Lt.si ? Lt.prog : -1;
    if (upto < 0 || (i === Lt.si && upto <= 0 && !st.dot)) return;
    if (st.dot) {
      if (i >= Lt.si) return;
      c.fillStyle = color;
      c.beginPath(); c.arc(ox + st.pts[0][0] * s, oy + st.pts[0][1] * s, w / 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)';
      c.beginPath(); c.arc(ox + st.pts[0][0] * s - w * 0.14, oy + st.pts[0][1] * s - w * 0.14, w * 0.16, 0, Math.PI * 2); c.fill();
      return;
    }
    c.strokeStyle = color;
    c.lineWidth = w;
    strokePath(c, st, upto, ox, oy, s);
    c.stroke();
    // a glossy streak along the paint
    c.strokeStyle = 'rgba(255,255,255,.38)';
    c.lineWidth = w * 0.22;
    strokePath(c, st, upto, ox - w * 0.17, oy - w * 0.17, s);
    c.stroke();
  });
  c.restore();
}
function drawLines(c) {
  const s = G.s, oy = G.gy, R = G.round;
  const tails = R.letters.some((l) => l.g && l.g.y1 > 110);
  c.save();
  c.lineWidth = 2;
  c.strokeStyle = LINES;
  [0, 100].concat(tails ? [150] : []).forEach((v) => { c.beginPath(); c.moveTo(14, oy + v * s); c.lineTo(G.pw - 14, oy + v * s); c.stroke(); });
  c.setLineDash([8, 8]);
  c.beginPath(); c.moveTo(14, oy + 50 * s); c.lineTo(G.pw - 14, oy + 50 * s); c.stroke();
  c.restore();
}
// Little arrows along the part of the stroke still to paint, and each stroke's number by its start.
function drawArrows(c, Lt, ox, oy, s) {
  const st = Lt.g.strokes[Lt.si];
  if (!st || st.dot) return;
  const gap = 20, sz = Math.max(7, G.road * s * 0.2), from = st.len[Math.floor(Lt.prog)] + gap * 0.9;
  c.save();
  c.strokeStyle = '#8E9AB3';
  c.lineWidth = Math.max(3, sz * 0.42);
  c.lineCap = c.lineJoin = 'round';
  for (let d = from; d < st.total - 6; d += gap) {
    let i = st.len.findIndex((v) => v >= d);
    if (i < 1) continue;
    const [x0, y0] = st.pts[Math.max(0, i - 2)], [x1, y1] = st.pts[Math.min(st.pts.length - 1, i + 1)], a = Math.atan2(y1 - y0, x1 - x0);
    const x = ox + st.pts[i][0] * s, y = oy + st.pts[i][1] * s;
    c.beginPath();
    c.moveTo(x - Math.cos(a - 0.7) * sz, y - Math.sin(a - 0.7) * sz);
    c.lineTo(x, y);
    c.lineTo(x - Math.cos(a + 0.7) * sz, y - Math.sin(a + 0.7) * sz);
    c.stroke();
  }
  c.restore();
}
function drawNumbers(c, Lt, ox, oy, s) {
  const r = Math.max(12, Math.min(18, G.road * s * 0.22));
  c.save();
  c.font = `800 ${Math.round(r * 1.25)}px Grandstander, "Chalkboard SE", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  Lt.g.strokes.forEach((st, i) => {
    if (i < Lt.si) return;
    const [x0, y0] = st.pts[0], [x1, y1] = st.pts[Math.min(3, st.pts.length - 1)];
    let nx = -(y1 - y0), ny = x1 - x0;
    const l = Math.hypot(nx, ny) || 1;
    // beside the start, on the side away from the letter's middle
    nx /= l; ny /= l;
    const mx = (Lt.g.x0 + Lt.g.x1) / 2, my = 50;
    if ((x0 - mx) * nx + (y0 - my) * ny < 0) { nx = -nx; ny = -ny; }
    const d = G.road * s * 0.5 + r + 8, x = ox + x0 * s + nx * d, y = oy + y0 * s + ny * d;
    c.fillStyle = i === Lt.si ? GO : '#fff';
    c.strokeStyle = OUTLINE;
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = i === Lt.si ? '#fff' : OUTLINE;
    c.fillText(String(i + 1), x, y + 1);
  });
  c.restore();
}
function draw() {
  if (!G || !G.round || !G.s) return;
  const R = G.round, s = G.s, c = G.cv.getContext('2d'), r = Math.min(3, window.devicePixelRatio || 1);
  c.setTransform(r, 0, 0, r, 0, 0);
  c.clearRect(0, 0, G.pw, G.ph);
  drawLines(c);
  const oy = G.gy;
  if (R.done) {
    // the finished word, painted
    let x = (G.pw - R.wordW * s) / 2;
    R.letters.forEach((Lt) => {
      if (!Lt.g) { x += 30 * s; return; }
      const w = Lt.g.x1 - Lt.g.x0 + G.road * 1.45 + 8, ox = x + (w / 2 - (Lt.g.x0 + Lt.g.x1) / 2) * s;
      drawRoad(c, Lt.g, ox, oy, s, G.road, 1);
      if (R.paint.includes(Lt.k)) drawPaint(c, Lt, R.color(Lt.k), ox, oy, s, G.road);
      else drawPaint(c, { g: Lt.g, si: Lt.g.strokes.length, prog: 0 }, '#C9D0DE', ox, oy, s, G.road);
      x += w * s;
    });
    G.start.hidden = true;
    return;
  }
  if (R.hold) {
    // a letter just finished: on its way to its flag, or (with less motion) waiting here a moment
    if (!R.hold.flown) { const H0 = R.hold, ox0 = gx(H0) - G.px; drawRoad(c, H0.g, ox0, oy, s, G.road, H0.alpha); drawPaint(c, H0, R.color(H0.k), ox0, oy, s, G.road); }
    G.start.hidden = true;
    return;
  }
  const Lt = curLetter(), ox = gx(Lt) - G.px;
  drawRoad(c, Lt.g, ox, oy, s, G.road, Lt.alpha);
  if (R.level === 4) { c.save(); c.setLineDash([6, 9]); c.strokeStyle = '#C8CFDC'; c.lineWidth = 2; c.lineCap = 'round';
    Lt.g.strokes.forEach((st) => { if (!st.dot) { strokePath(c, st, st.pts.length - 1, ox, oy, s); c.stroke(); } }); c.restore(); }
  drawPaint(c, Lt, R.color(Lt.k), ox, oy, s, G.road);
  if (R.level === 4) { drawArrows(c, Lt, ox, oy, s); drawNumbers(c, Lt, ox, oy, s); }
  placeStart();
}
function placeStart() {
  const Lt = curLetter(), st = curStroke();
  if (!Lt || !st || G.gateOpen || G.round.hold) { G.start.hidden = true; return; }
  const i = Math.floor(Lt.prog), [x, y] = toStage(Lt, st.pts[Math.min(st.pts.length - 1, i)]), d = Math.max(30, Math.min(54, G.road * G.s * 0.72));
  // it glides from stroke to stroke, but jumps when everything is laid out again (the iPad turned)
  const jump = G.start.hidden || G.start.dataset.geo !== `${G.s}:${G.px}:${G.py}`;
  G.start.dataset.geo = `${G.s}:${G.px}:${G.py}`;
  if (jump) G.start.style.transition = 'none';
  G.start.hidden = false;
  G.start.style.width = G.start.style.height = `${d}px`;
  G.start.style.margin = `${-d / 2}px 0 0 ${-d / 2}px`;
  G.start.style.left = `${x.toFixed(1)}px`;
  G.start.style.top = `${y.toFixed(1)}px`;
  G.start.dataset.at = `${Math.round(x)},${Math.round(y)}`;   // where it's gliding to, on the stage
  if (jump) { void G.start.offsetWidth; G.start.style.transition = ''; }
  G.start.classList.toggle('dragging', !!G.drag);
  // where the stroke runs, on the stage: for the tests, which trace it as a finger would
  const key = `${G.round.step}:${Lt.si}:${G.s}:${G.px}:${G.py}`;
  if (G.start.dataset.key !== key) {
    G.start.dataset.key = key;
    G.start.dataset.dot = st.dot ? '1' : '';
    G.start.dataset.path = JSON.stringify(st.pts.filter((_, k) => k % 4 === 0 || k === st.pts.length - 1).map((q) => toStage(Lt, q).map((v) => Math.round(v))));
  }
}

/* ---------- the banner ---------- */
function buildBanner() {
  const R = G.round;
  G.banner.innerHTML = '<svg aria-hidden="true"></svg>';
  if (R.item.abc) R.flags = [...ABC].map((ch, i) => ({ ch, k: i, abc: true }));
  else R.flags = R.letters.filter((l) => l.g).map((l) => ({ ch: l.ch, k: l.k }));
  R.flags.forEach((f) => {
    f.el = document.createElement('div');
    f.el.className = 'pmn-flag';
    G.banner.append(f.el);
  });
}
function flagState(f) {
  const R = G.round;
  if (f.abc) return f.ch === R.item.text ? (R.done ? 'painted' : 'now') : G.abc.has(f.ch) ? 'painted' : 'ghost';
  const s = R.paint.indexOf(f.k);
  if (s < 0) return 'print';
  if (R.done || s < R.step) return 'painted';
  return s === R.step ? 'now' : 'ghost';
}
function flagSvg(f, state) {
  const g = glyph(f.ch), R = G.round, color = f.abc ? PAINTS[f.k % PAINTS.length] : R.color(f.k);
  const fill = state === 'painted' ? color : '#FFFFFF', line = state === 'ghost' ? 'rgba(42,51,80,.4)' : OUTLINE;
  // the letter, fitted into the flag
  const h = Math.max(100, g.y1 - Math.min(0, g.y0)), k = Math.min(56 / h, 58 / (g.x1 - g.x0 + 10)), cx = 50 - ((g.x0 + g.x1) / 2) * k;
  const cy = 12 + (56 - (g.y1 - Math.min(0, g.y0)) * k) / 2 - Math.min(0, g.y0) * k;
  const d = g.strokes.map((st) => (st.dot ? `M${(cx + st.pts[0][0] * k).toFixed(1)} ${(cy + st.pts[0][1] * k).toFixed(1)}h0.01` :
    'M' + st.pts.filter((_, i) => i % 2 === 0 || i === st.pts.length - 1).map((p) => `${(cx + p[0] * k).toFixed(1)} ${(cy + p[1] * k).toFixed(1)}`).join('L'))).join('');
  const ink = state === 'painted' ? `<path d="${d}" stroke="${OUTLINE}" stroke-width="15"/><path d="${d}" stroke="#fff" stroke-width="9"/>`
    : `<path d="${d}" stroke="${state === 'print' ? '#6A7489' : state === 'now' ? '#C3CAD6' : '#DCE1EA'}" stroke-width="9"/>`;
  return `<svg viewBox="0 0 100 122" aria-hidden="true"><path d="M5 4H95V74L50 118L5 74Z" fill="${fill}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/>` +
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${ink}</g></svg>`;
}
function drawFlags() {
  const R = G.round;
  R.flags.forEach((f) => {
    const st = flagState(f);
    if (f.drawn !== st) { f.el.innerHTML = flagSvg(f, st); f.drawn = st; f.el.dataset.state = st; }
    f.el.classList.toggle('now', st === 'now');
  });
}
function flagOf(Lt) { const R = G.round; return R.flags.find((f) => (R.item.abc ? f.ch === Lt.ch : f.k === Lt.k)); }

/* ---------- tracing ---------- */
const stagePt = (e) => { const b = G.el.stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
// a stage point in the current letter's units
function toUnits(Lt, p) { return [(p[0] - gx(Lt)) / G.s, (p[1] - G.py - G.gy) / G.s]; }
function down(e) {
  if (!G || !G.round || G.gateOpen || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.target.closest('.pmn-gate')) return;
  if (G.drag && e.isPrimary) endDrag();   // the first finger of a new touch: the last one's lift got lost
  if (G.drag) return;                      // a second finger: only one brush
  const Lt = curLetter(), st = curStroke();
  if (!Lt || !st || G.round.hold) return;   // the letter before may still be flying to its flag: the green dot is hers
  e.preventDefault();
  stopDemo();
  armHint();
  // she starts where the paint stopped, or back at the stroke's own start (the paint already there stays)
  const p = stagePt(e), u = toUnits(Lt, p), at = st.pts[Math.min(st.pts.length - 1, Math.floor(Lt.prog))], tol = NEAR[G.round.level] * 1.35 + 28 / G.s;
  const near = (q) => Math.hypot(u[0] - q[0], u[1] - q[1]) <= tol;
  if (!near(at) && !near(st.pts[0])) { wrongStart(); return; }
  if (st.dot) { strokeDone(Lt); return; }
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* tracing works without it */ }
  G.drag = { id: e.pointerId, last: u, at: near(at) ? Math.floor(Lt.prog) : 0, ticks: Math.floor(st.len[Math.floor(Lt.prog)] / 16) };
  G.brush.classList.add('on');
  moveBrush(p);
  placeStart();
  follow(Lt, u);
  requestDraw();
}
function move(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  const Lt = curLetter();
  if (!Lt) return;
  const p = stagePt(e), u = toUnits(Lt, p), n = Math.max(1, Math.ceil(Math.hypot(u[0] - d.last[0], u[1] - d.last[1]) / 3));
  // in small steps from where the finger was, so a quick swipe still follows the letter
  for (let i = 1; i <= n && G.drag && curLetter() === Lt; i++) follow(Lt, [d.last[0] + ((u[0] - d.last[0]) * i) / n, d.last[1] + ((u[1] - d.last[1]) * i) / n]);
  if (G.drag) G.drag.last = u;
  moveBrush(p);
  armHint();
  requestDraw();
}
// The finger at u: the paint runs on to the nearest point of the stroke a little way ahead, if the finger is near it.
function follow(Lt, u) {
  const st = Lt.g.strokes[Lt.si];
  if (!st || st.dot) return;
  const near = NEAR[G.round.level] + 16 / G.s, from = G.drag ? G.drag.at : Math.floor(Lt.prog), lim = st.len[from] + AHEAD;
  let best = -1, bd = near;
  for (let j = from; j < st.pts.length && st.len[j] <= lim; j++) {
    const dd = Math.hypot(st.pts[j][0] - u[0], st.pts[j][1] - u[1]);
    if (dd <= bd) { bd = dd; best = j; }
  }
  if (best < 0) return;
  if (G.drag) G.drag.at = best;   // the finger's place along the stroke: it can go over paint already there
  if (best <= Lt.prog) return;
  Lt.prog = best;
  const tick = Math.floor(st.len[best] / 16);
  if (G.drag && tick > G.drag.ticks) { G.drag.ticks = tick; sfx.brush(tick); }
  if (st.len[best] >= st.total - Math.max(3, st.total * 0.05)) strokeDone(Lt);
}
function strokeDone(Lt) {
  const st = Lt.g.strokes[Lt.si], [x, y] = toStage(Lt, st.pts[st.pts.length - 1]), b = G.el.stage.getBoundingClientRect();
  Lt.si++;
  Lt.prog = 0;
  if (G.drag) { G.drag.ticks = 0; G.drag.at = 0; }
  if (Lt.si < Lt.g.strokes.length) {
    sfx.stroke(Lt.si);
    sparkle(b.left + x, b.top + y, SPARKS, 4, 26);
    requestDraw();
    return;
  }
  letterDone(Lt);
}
function wrongStart() {
  sfx.oops();
  G.start.classList.remove('nudge');
  void G.start.offsetWidth;
  G.start.classList.add('nudge');
  later(() => G.start.classList.remove('nudge'), 700);
  G.misses = (G.misses || 0) + 1;
  if (G.misses % 3 === 0) { say(T.hintDot); later(() => demo(), 300); }
}
function endDrag() {
  if (!G || !G.drag) return;
  const id = G.drag.id;
  G.drag = null;
  try { if (G.el.stage.hasPointerCapture(id)) G.el.stage.releasePointerCapture(id); } catch (e) { /* already gone */ }
  G.brush.classList.remove('on');
  placeStart();
  requestDraw();
}
function moveBrush(p) { G.brush.style.transform = `translate(${(p[0] - 7).toFixed(1)}px, ${(p[1] - 69).toFixed(1)}px)`; }

/* ---------- a letter done, a word done ---------- */
function letterDone(Lt) {
  const R = G.round, b = G.el.stage.getBoundingClientRect();
  G.misses = 0;
  endDrag();
  sfx.chime();
  // stars all over the letter
  sparkle(b.left + G.px + G.pw / 2, b.top + G.py + G.gy + 50 * G.s, SPARKS, 12, Math.min(160, 60 * G.s));
  say(letterName(Lt.ch));
  if (R.item.abc) { G.abc.add(Lt.ch); store.set('abc', [...G.abc].join('')); }
  R.step++;
  R.hold = Lt;
  const last = R.step >= R.paint.length;
  store.set('cur', last ? null : { level: R.level, text: R.item.text, step: R.step });
  flyToFlag(Lt);
  draw();
  if (last) { later(() => { R.hold = null; wordDone(); }, REDUCED ? 500 : 1150); return; }
  // the next letter, once this one is on its way
  later(() => {
    if (G.round !== R) return;
    R.hold = null;
    draw();
    drawFlags();
    armHint();
    if (R.level === 5 && R.step === 1) later(() => demo(), 500);
  }, REDUCED ? 500 : 650);
}
// The painted letter shrinks and flies up onto its flag.
function flyToFlag(Lt) {
  landFly();   // the one before, if it's still on its way
  const f = flagOf(Lt);
  if (!f || REDUCED) { drawFlags(); sfx.flag(Lt.k); return; }
  const s = G.s, g = Lt.g, pad = G.road, w = (g.x1 - g.x0 + 2 * pad) * s, h = (g.y1 - Math.min(0, g.y0) + 2 * pad) * s;
  const cv = document.createElement('canvas');
  cv.className = 'pmn-fly';
  const c = fitCanvas(cv, w, h), ox = (pad - g.x0) * s, oy = (pad - Math.min(0, g.y0)) * s;
  drawPaint(c, { g, si: g.strokes.length, prog: 0 }, G.round.color(Lt.k), ox, oy, s, G.road);
  const x0 = gx(Lt) - ox, y0 = G.py + G.gy - oy;
  const k = (G.fw * 0.55) / Math.max(w, h * 0.8), x1 = f.x - (w * k) / 2, y1 = f.y + G.fh * 0.42 - (h * k) / 2;
  G.el.stage.append(cv);
  const run = cv.animate([
    { transform: `translate(${x0}px, ${y0}px) scale(1)` },
    { transform: `translate(${x0 - w * 0.03}px, ${y0 - h * 0.03}px) scale(1.06)`, offset: 0.2 },
    { transform: `translate(${x0}px, ${y0}px) scale(1)`, offset: 0.3 },
    { transform: `translate(${x1}px, ${y1}px) scale(${k})`, opacity: 0.9 },
  ], { duration: 950, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' });
  G.flying = { cv, run, Lt };
  Lt.flown = true;
  run.onfinish = () => { if (G && G.flying && G.flying.run === run) landFly(); };
}
function landFly(quiet) {
  const F = G && G.flying;
  if (!F) return;
  G.flying = null;
  F.run.cancel();
  F.cv.width = F.cv.height = 0;
  F.cv.remove();
  if (!G.round) return;
  drawFlags();
  const f = flagOf(F.Lt);
  if (f && !quiet && !G.el.screen.hidden) {
    sfx.flag(F.Lt.k);
    const b = G.el.stage.getBoundingClientRect();
    sparkle(b.left + f.x, b.top + f.y + G.fh * 0.4, SPARKS, 5, 30);
    boing(f.el, f.el.style.transform, 1.15);
  }
}
function wordDone(quiet) {
  const R = G.round;
  if (!R || R.done) return;
  landFly(true);
  R.done = true;
  R.hold = null;
  G.at[R.level] = R.index;   // where she is: Next moves on from here
  store.set('at', G.at);
  store.set('cur', null);
  clearTimeout(G.hint);
  const w = R.item.abc ? R.item.text : R.item.say;
  G.done.show({ en: T.painted.en.replace('{w}', w), pt: T.painted.pt.replace('{w}', w) }, !quiet);
  layout();
  drawFlags();
  if (quiet) return;
  R.flags.forEach((f, i) => { f.el.classList.remove('wave'); later(() => f.el.classList.add('wave'), i * 70); });
  sfx.fanfare();
  confetti(PAINTS);
  say(tr(T.wellDone, { w: R.item.abc ? letterName(R.item.text) : R.item.say }));
}

/* ---------- showing how: the brush paints the stroke by itself ---------- */
function demo() {
  const Lt = curLetter(), st = curStroke();
  if (!Lt || !st || G.drag || G.gateOpen || G.el.screen.hidden || REDUCED) return;
  stopDemo();
  const from = Math.floor(Lt.prog), pts = st.pts.slice(from);
  const frames = (st.dot ? [st.pts[0], st.pts[0]] : pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1)).map((p) => {
    const [x, y] = toStage(Lt, p);
    return { transform: `translate(${(x - 7).toFixed(1)}px, ${(y - 69).toFixed(1)}px)` };
  });
  if (frames.length < 2) return;
  const dur = st.dot ? 700 : Math.max(800, Math.min(2200, (st.total - st.len[from]) * G.s * 2.4));
  G.brush.classList.add('on');
  const run = G.brush.animate([{ ...frames[0], offset: 0 }, { ...frames[0], offset: 0.15 }, ...frames.slice(1).map((f, i, a) => ({ ...f, offset: 0.15 + 0.75 * ((i + 1) / a.length) })), { ...frames.at(-1), offset: 1 }],
    { duration: dur + 500, easing: 'ease-in-out' });
  G.demoRun = run;
  run.onfinish = () => { if (G && G.demoRun === run) { G.demoRun = null; if (!G.drag) G.brush.classList.remove('on'); } };
}
function stopDemo() {
  if (!G || !G.demoRun) return;
  const run = G.demoRun;
  G.demoRun = null;
  run.cancel();
  if (!G.drag) G.brush.classList.remove('on');
}
// Nothing for a while: the brush shows the way again, and a faded guide comes back.
function armHint() {
  if (!G) return;
  clearTimeout(G.hint);
  G.timers.delete(G.hint);
  if (!G.round || G.round.done) return;
  G.hint = later(() => {
    const Lt = curLetter();
    if (!Lt || G.drag || G.gateOpen || G.el.screen.hidden) { armHint(); return; }
    Lt.alpha = 1;
    draw();
    say(G.round.level === 4 ? T.hint : T.hintDot);
    demo();
    G.hintMs = Math.min(30000, G.hintMs + 8000);   // and less often after that: never nag
    armHint();
  }, G.hintMs || 12000);
}

/* ---------- for grown-ups: a sum, then the names ---------- */
function openGate() {
  if (!G) return;
  if (G.drag) endDrag();
  stopDemo();
  G.gateOpen = 'ask';
  G.sum = { a: 11 + Math.floor(Math.random() * 9), b: 4 + Math.floor(Math.random() * 6), typed: '' };
  renderGate();
  G.gate.hidden = false;
  placeStart();
}
function closeGate() {
  if (!G || !G.gateOpen) return;
  G.gateOpen = null;
  const f = G.gate.querySelector(':focus');
  if (f) f.blur();
  G.gate.hidden = true;
  G.gate.textContent = '';
  placeStart();
  armHint();
}
function renderGate() {
  const g = G.gate;
  if (G.gateOpen === 'ask') {
    const S0 = G.sum;
    g.innerHTML = `<div class="pmn-card" role="dialog" aria-modal="true"><button class="btn icon pmn-close" type="button" aria-label="${tr(T.close)}">${CLOSE}</button>
      <h3>${tr(T.forGrownups)}</h3><p>${tr(T.sumNote)}</p><div class="pmn-q">${tr(T.sum, { a: S0.a, b: S0.b })}</div><div class="pmn-typed" aria-live="polite">${S0.typed}</div>
      <div class="pmn-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button class="btn" type="button" data-k="${d}">${d}</button>`).join('')}
      <button class="btn" type="button" data-k="del" aria-label="⌫">⌫</button><button class="btn" type="button" data-k="0">0</button>
      <button class="btn primary" type="button" data-k="ok" aria-label="OK">${ICON.check}</button></div></div>`;
    g.querySelector('.pmn-close').onclick = closeGate;
    g.querySelector('.pmn-keys').onclick = (e) => {
      const b = e.target.closest('button'), S = G.sum;   // the sum shown now: a wrong answer brings a new one
      if (!b || !S) return;
      const k = b.dataset.k, typed = g.querySelector('.pmn-typed');
      if (k === 'del') S.typed = S.typed.slice(0, -1);
      else if (k === 'ok') {
        if (+S.typed === S.a + S.b) { G.gateOpen = 'names'; renderGate(); return; }
        sfx.oops();
        typed.classList.remove('no');
        void typed.offsetWidth;
        typed.classList.add('no');
        G.sum = { a: 11 + Math.floor(Math.random() * 9), b: 4 + Math.floor(Math.random() * 6), typed: '' };
        g.querySelector('.pmn-q').textContent = tr(T.sum, { a: G.sum.a, b: G.sum.b });
        typed.textContent = '';
        return;
      } else if (S.typed.length < 3) S.typed += k;
      typed.textContent = S.typed;
    };
    return;
  }
  // the names: as typed so far (kept while the gate is open), or as saved
  if (!G.draft) G.draft = G.names.length ? G.names.map(proper) : [''];
  const rows = G.draft.map((v, i) => `<div class="pmn-row"><input type="text" maxlength="16" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false"
      enterkeyhint="done" data-i="${i}" aria-label="${tr(i ? T.familyName : T.childName)}" placeholder="${tr(i ? T.familyName : T.childName)}">
      <button class="btn icon" type="button" data-rm="${i}" aria-label="${tr(T.remove)}">${ICON.trash}</button></div>`).join('');
  g.innerHTML = `<div class="pmn-card" role="dialog" aria-modal="true"><button class="btn icon pmn-close" type="button" aria-label="${tr(T.close)}">${CLOSE}</button>
    <h3>${tr(T.namesTitle)}</h3><p>${tr(T.namesNote)}</p><div class="pmn-list">${rows}</div>
    <div class="pmn-acts">${G.draft.length < 6 ? `<button class="btn pmn-add" type="button">${ICON.plus}<span>${tr(T.addName)}</span></button>` : ''}
    <button class="btn primary pmn-save" type="button">${ICON.check}<span>${tr(T.save)}</span></button></div></div>`;
  g.querySelectorAll('input').forEach((inp) => {
    inp.value = G.draft[+inp.dataset.i] || '';
    inp.addEventListener('input', () => { G.draft[+inp.dataset.i] = inp.value; });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
  });
  g.querySelector('.pmn-close').onclick = () => { G.draft = null; closeGate(); };
  g.querySelector('.pmn-list').onclick = (e) => {
    const b = e.target.closest('[data-rm]');
    if (!b) return;
    G.draft.splice(+b.dataset.rm, 1);
    if (!G.draft.length) G.draft.push('');
    renderGate();
  };
  const add = g.querySelector('.pmn-add');
  if (add) add.onclick = () => { G.draft.push(''); renderGate(); const all = g.querySelectorAll('input'); all[all.length - 1].focus(); };
  g.querySelector('.pmn-save').onclick = () => {
    const names = G.draft.map(cleanName).filter(Boolean).map(proper).slice(0, 6);
    G.draft = null;
    const changed = names.join('|') !== G.names.join('|');
    G.names = names;
    store.set('names', names);
    closeGate();
    if (changed) {
      G.at = { 4: 0, 5: 0, 6: 0 };
      store.set('at', G.at);
      store.set('cur', null);
      renderLevels();
      newRound(true);
    }
  };
}
