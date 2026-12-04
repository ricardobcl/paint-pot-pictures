// games/bead-patterns.js: Bead Patterns. A string of beads with gaps: she drags beads from the tray into the gaps
// to carry the pattern on. The finished string becomes a necklace or a crown on the dress-up princess, and is kept in
// her jewellery box. "Your turn" lets her start a pattern for a grown-up to carry on, with nothing checked.
const saved = gameStore('bead-patterns');
let G = null;   // this game's state while it is open
let E = null;   // its elements, made once in build()
let taught = false;   // she has placed a bead this visit: no more demonstrations at the start

/* ---------- beads ---------- */
const OUT = '#2A3350';
const GOLD = '#FFD447', GOLD2 = '#E8A915';
const COLORS = ['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#FF8FC8', '#8E5CE6', '#FF8A33'];
const COLOR_NAMES = ['red', 'yellow', 'blue', 'green', 'pink', 'purple', 'orange'];
const SHAPES = ['round', 'star', 'heart', 'square'];
// Colours too alike to tell apart in one pattern: red and pink, red and orange, yellow and orange, blue and purple,
// pink and purple.
const NEAR = [[0, 4], [0, 6], [1, 6], [2, 5], [4, 5]];
const near = (a, b) => NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const same = (p, q) => !!p && !!q && p[0] === q[0] && p[1] === q[1];
const any = (a) => a[(Math.random() * a.length) | 0];
const validBead = (b) => Array.isArray(b) && b.length === 2 && Number.isInteger(b[0]) && b[0] >= 0 && b[0] < COLORS.length && Number.isInteger(b[1]) && b[1] >= 0 && b[1] < SHAPES.length;
// n colours, none too alike.
function colors(n) {
  for (let t = 0; t < 100; t++) {
    const c = shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, n);
    if (!c.some((a, i) => c.some((b, j) => i < j && near(a, b)))) return c;
  }
  return [0, 2, 1, 3].slice(0, n);
}

/* ---------- patterns ----------
   A round is plain data, saved as it goes: the beads the string should have, which places are gaps, which gaps
   are filled, and the beads in the tray. */
const MODES = [{ n: 4 }, { n: 5 }, { n: 6 }, { n: 1 }];   // 1: your turn
const FREE = 1, FREE_LEN = 12;
// Letters to positions: 'AAB' x 4 -> 0,0,1,0,0,1,...
const unitOf = (u, len) => Array.from({ length: len }, (_, i) => u.charCodeAt(i % u.length) - 65);
function makeRound(mode, n) {
  const R = { v: 1, mode, beads: [], gaps: [], got: [], opts: [], phase: 'play', wear: null, tab: 0, kind: '' };
  if (mode === FREE) { R.tab = 0; return R; }
  if (mode === 4) {
    // AB in colour, round beads, two or three to finish at the end; at least two whole repeats show
    const [a, b, d] = colors(3), len = 8 + (n % 2);
    R.beads = unitOf('AB', len).map((k) => [[a, b][k], 0]);
    R.gaps = Array.from({ length: 2 + (n % 2) }, (_, i) => len - 2 - (n % 2) + i);
    R.opts = shuffle([[a, 0], [b, 0], [d, 0]]);
    R.kind = 'end';
  } else if (mode === 5) {
    // AAB, ABB or ABC, four times, in colour, in shape, or both; gaps in the middle two repeats only
    const u = any(['AAB', 'ABC', 'ABB', 'ABC']), how = ['color', 'shape', 'both'][n % 3], k = u.includes('C') ? 3 : 2;
    const cs = colors(k + 1), ss = shuffle([0, 1, 2, 3]), c0 = any([0, 1, 2, 3, 5]), s0 = any([0, 1, 2, 3]);
    const letter = (i) => (how === 'color' ? [cs[i], s0] : how === 'shape' ? [c0, ss[i]] : [cs[i], ss[i]]);
    R.beads = unitOf(u, 12).map(letter);
    R.gaps = shuffle([3, 4, 5, 6, 7, 8]).slice(0, 3).sort((x, y) => x - y);
    const need = Array.from({ length: k }, (_, i) => letter(i));
    // the one extra bead looks like the others: a new colour, a new shape, or a mix of two of them
    const extra = how === 'color' ? [cs[k], s0] : how === 'shape' ? [c0, ss[k]] : [cs[0], ss[1]];
    R.opts = shuffle([...need, extra]);
    R.kind = 'middle';
  } else if (n % 2 === 0) {
    // colour and shape repeat on different beats: AB in one, ABC or AAB in the other
    const [p, q] = any([['AB', any(['ABC', 'AAB'])], [any(['ABC', 'AAB']), 'AB']]), cs = colors(3), ss = shuffle([0, 1, 2, 3]);
    const ci = unitOf(p, 12), si = unitOf(q, 12);
    R.beads = ci.map((c, i) => [cs[c], ss[si[i]]]);
    R.gaps = any([[9, 10, 11], [7, 9, 11], [6, 8, 10], [8, 10, 11]]);
    const cu = [...new Set(ci)].map((c) => cs[c]), su = [...new Set(si)].map((s) => ss[s]);
    R.opts = shuffle(cu.flatMap((c) => su.map((s) => [c, s])));
    R.kind = 'end';
  } else {
    // growing: A B AA B AAA B, then the next group, AAAA B
    const byShape = Math.random() < 0.4, [a, b, d] = colors(3), [s1, s2, s3] = shuffle([0, 1, 2, 3]);
    const A = byShape ? [a, s1] : [a, 0], B = byShape ? [a, s2] : [b, 0], D = byShape ? [a, s3] : [d, 0];
    R.beads = [A, B, A, A, B, A, A, A, B, A, A, A, A, B];
    R.gaps = [9, 10, 11, 12, 13];
    R.opts = shuffle([A, B, D]);
    R.kind = 'grow';
  }
  return R;
}
// A saved round, checked through: anything wrong with it and a new one is made instead.
function validRound(R) {
  if (!R || typeof R !== 'object' || R.v !== 1 || !MODES.some((m) => m.n === R.mode) || !['play', 'pick', 'worn'].includes(R.phase)) return false;
  if (!Array.isArray(R.beads) || !R.beads.every(validBead) || !Array.isArray(R.got) || !Array.isArray(R.gaps) || !Array.isArray(R.opts)) return false;
  if (!Number.isInteger(R.tab) || R.tab < 0 || R.tab >= SHAPES.length) return false;
  if (R.wear !== null && R.wear !== 'n' && R.wear !== 'c') return false;
  if (R.phase === 'worn' && !R.wear) return false;
  if (R.mode === FREE) return R.beads.length <= FREE_LEN && (R.phase === 'play' || R.beads.length >= 2);
  const n = R.beads.length, idx = (a) => a.every((i) => Number.isInteger(i) && i >= 0 && i < n) && new Set(a).size === a.length;
  return n >= 4 && n <= 16 && R.gaps.length >= 1 && idx(R.gaps) && idx(R.got) && R.got.every((i) => R.gaps.includes(i)) &&
    R.opts.length >= 2 && R.opts.length <= 8 && R.opts.every(validBead) && R.gaps.every((i) => R.opts.some((o) => same(o, R.beads[i]))) &&
    (R.phase === 'play' || R.got.length === R.gaps.length);
}
// The beads on the string now (null: still a gap).
const onString = (R) => (R.mode === FREE ? R.beads.slice() : R.beads.map((b, i) => (!R.gaps.includes(i) || R.got.includes(i) ? b : null)));
const slotCount = (R) => (R.mode === FREE ? FREE_LEN : R.beads.length);
// The next place to fill: the first gap left, or the next free place in "your turn".
const nextSlot = (R) => (R.mode === FREE ? (R.beads.length < FREE_LEN ? R.beads.length : -1) : R.gaps.filter((i) => !R.got.includes(i)).sort((a, b) => a - b)[0] ?? -1);

/* ---------- drawing ---------- */
function beadPath(s, x, y, r) {
  const p = new Path2D();
  if (s === 0) p.arc(x, y, r, 0, Math.PI * 2);
  else if (s === 1) {
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? r * 0.56 : r * 1.16;
      p[k ? 'lineTo' : 'moveTo'](x + d * Math.cos(a), y + r * 0.08 + d * Math.sin(a));
    }
    p.closePath();
  } else if (s === 2) {
    const yy = y + r * 0.08, q = r * 1.02;
    p.moveTo(x, yy + q * 0.95);
    p.bezierCurveTo(x - q * 1.7, yy - q * 0.12, x - q * 1.02, yy - q * 1.3, x, yy - q * 0.42);
    p.bezierCurveTo(x + q * 1.02, yy - q * 1.3, x + q * 1.7, yy - q * 0.12, x, yy + q * 0.95);
    p.closePath();
  } else {
    const h = r * 0.88, k = r * 0.3;
    p.moveTo(x - h + k, y - h);
    p.arcTo(x + h, y - h, x + h, y + h, k); p.arcTo(x + h, y + h, x - h, y + h, k); p.arcTo(x - h, y + h, x - h, y - h, k); p.arcTo(x - h, y - h, x + h, y - h, k);
    p.closePath();
  }
  return p;
}
// One bead: its shape in its colour, an ink outline, a shine, and a hole for the string on round and square beads.
function drawBead(c, x, y, r, b, lift = 0) {
  const [ci, s] = b, p = beadPath(s, x, y - lift, r);
  c.save();
  c.lineJoin = 'round';
  c.strokeStyle = OUT;
  c.lineWidth = Math.max(1.6, r * 0.13);
  c.stroke(p);
  c.fillStyle = COLORS[ci];
  c.fill(p);
  c.clip(p);
  c.fillStyle = 'rgba(255,255,255,.45)';
  c.beginPath();
  c.ellipse(x - r * 0.36, y - lift - r * 0.4, r * 0.3, r * 0.17, -0.6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(30,41,68,.13)';
  c.beginPath();
  c.ellipse(x + r * 0.3, y - lift + r * 0.62, r * 0.75, r * 0.3, -0.3, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
// The cord through points pts (an ink line under a gold one).
function cord(c, pts, w) {
  if (pts.length < 2) return;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = OUT;
  c.lineWidth = w + 3;
  c.stroke();
  c.strokeStyle = GOLD2;
  c.lineWidth = w;
  c.stroke();
  c.restore();
}
// A finished piece in a 100 x 100 box (scaled by the caller): a necklace hangs in a U; a crown stands its beads up
// in points on a gold band.
function drawPiece(c, kind, beads) {
  const n = Math.max(2, beads.length);
  if (kind === 'c') {
    // the beads stand in an arch over a gold band, on a gold cord that rises from the band's ends, with a gold
    // point under every other bead
    const a0 = Math.PI * 1.1, a1 = Math.PI * 1.9, R = 40, cx = 50, cy = 76;
    const pts = beads.map((_, i) => { const a = a0 + ((a1 - a0) * i) / (n - 1); return [cx + R * Math.cos(a), cy + R * 0.92 * Math.sin(a)]; });
    const r = Math.min(9, ((a1 - a0) * R) / (n - 1) * 0.6);
    c.save();
    c.lineJoin = c.lineCap = 'round';
    const points = new Path2D();
    pts.forEach(([x, y], i) => { if (i % 2 === 0 && i > 0 && i < n - 1) { points.moveTo(x - 6, cy - 6); points.lineTo(x, y + r * 0.5); points.lineTo(x + 6, cy - 6); points.closePath(); } });
    c.strokeStyle = OUT; c.lineWidth = 3; c.stroke(points);
    c.fillStyle = GOLD; c.fill(points);
    c.restore();
    cord(c, [[8, 72], ...pts, [92, 72]], 3.4);
    c.save();
    c.lineJoin = c.lineCap = 'round';
    const band = new Path2D();
    band.moveTo(6, 70); band.quadraticCurveTo(50, 62, 94, 70); band.lineTo(94, 84); band.quadraticCurveTo(50, 76, 6, 84); band.closePath();
    c.strokeStyle = OUT; c.lineWidth = 3.5; c.stroke(band);
    c.fillStyle = GOLD; c.fill(band);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(14, 72.2); c.quadraticCurveTo(50, 65.5, 86, 72.2); c.stroke();
    c.fillStyle = '#EF3E5C'; c.strokeStyle = OUT; c.lineWidth = 1.6;
    c.beginPath(); c.arc(50, 74.8, 3.4, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
    beads.forEach((b, i) => drawBead(c, pts[i][0], pts[i][1], r, b));
    return;
  }
  // necklace: a U from (12, 8) to (88, 8), its bottom at about 78
  const at = (t) => [(1 - t) ** 2 * 12 + 2 * (1 - t) * t * 50 + t * t * 88, (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 148 + t * t * 8];
  const dense = Array.from({ length: 201 }, (_, i) => at(i / 200)), cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const L = cum[cum.length - 1], gap = Math.min(16, (L * 0.82) / n), r = Math.min(8.5, gap * 0.62), s0 = (L - gap * (n - 1)) / 2;
  const point = (s) => { let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [dense[i - 1][0] + (dense[i][0] - dense[i - 1][0]) * f, dense[i - 1][1] + (dense[i][1] - dense[i - 1][1]) * f]; };
  cord(c, dense, 2.6);
  c.save();
  c.strokeStyle = OUT; c.lineWidth = 2.5; c.fillStyle = GOLD;
  [dense[0], dense[200]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.4, 0, Math.PI * 2); c.fill(); c.stroke(); });
  c.restore();
  beads.forEach((b, i) => { const [x, y] = point(s0 + i * gap); drawBead(c, x, y, r, b); });
}
// Her outfit from Dress Up: the one open there, else the saved one, checked; the crown left off under a bead crown.
function outfit(noCrown) {
  let pick = typeof dress !== 'undefined' && dress && dress.pick ? dress.pick : null;
  if (!pick) {
    pick = dressDefault();
    try {
      const s = JSON.parse(localStorage.getItem('paintpots:v2:dressup') || 'null');
      if (s && typeof s === 'object') {
        if (s.styles && typeof s.styles === 'object' && !Array.isArray(s.styles)) Object.entries(s.styles).forEach(([k, v]) => { if (typeof v === 'string') pick.styles[k] = v; });
        if (s.colors && typeof s.colors === 'object' && !Array.isArray(s.colors)) Object.entries(s.colors).forEach(([k, v]) => { if (Number.isInteger(v) && v >= 0) pick.colors[k] = v; });
      }
    } catch (e) { /* the default outfit */ }
  }
  pick = { styles: { ...pick.styles }, colors: { ...pick.colors } };
  if (noCrown) pick.styles.crown = 'none';
  return pick;
}
// The princess wearing a piece, w x h px, from crop (in her units). A necklace sits on her shoulders, a crown on her head.
const CROP = [8, -6, 92, 104];
function drawWearing(cv, piece, w, h, crop = CROP) {
  drawDressInto(cv, outfit(piece && piece.k === 'c'), crop, w, h);
  if (!piece) return;
  const c = cv.getContext('2d'), r = Math.min(3, window.devicePixelRatio || 1), s = Math.min(w / (crop[2] - crop[0]), h / (crop[3] - crop[1]));
  c.save();
  c.setTransform(r, 0, 0, r, 0, 0);
  c.translate(w / 2, h / 2);
  c.scale(s, s);
  c.translate(-(crop[0] + crop[2]) / 2, -(crop[1] + crop[3]) / 2);
  if (piece.k === 'c') { c.translate(31, -3.5); c.scale(0.38, 0.38); } else { c.translate(34, 48.5); c.scale(0.32, 0.32); }
  drawPiece(c, piece.k, piece.b);
  c.restore();
}

/* ---------- art for the screen ---------- */
const HAND = `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M22 34V9a5 5 0 0 1 10 0v21a4.6 4.6 0 0 1 9 .5a4.6 4.6 0 0 1 9 1.5a4.2 4.2 0 0 1 8 2.5V50c0 11-7 18-18 18H34c-8 0-12-4-16-10L8 44c-2.2-3.4 1.6-7.6 5.2-5.2L22 45Z"
  fill="#FFFFFF" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/><path d="M32 30v8M41 31v7M50 33v6" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const beadSvg = (x, y, r, ci, s) => {
  const f = COLORS[ci], st = `fill="${f}" stroke="${OUT}" stroke-width="${Math.max(1.4, r * 0.28).toFixed(1)}" stroke-linejoin="round"`;
  if (s === 1) return `<path d="${starD(x, y + r * 0.1, r * 1.2, r * 0.58)}" ${st}/>`;
  if (s === 2) return `<path d="${heartD(x, y + r * 0.05, r * 1.0)}" ${st}/>`;
  if (s === 3) return `<rect x="${x - r * 0.9}" y="${y - r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="${r * 0.35}" ${st}/>`;
  return `<circle cx="${x}" cy="${y}" r="${r}" ${st}/>`;
};
const TILE = (() => {
  const at = (t) => [(1 - t) ** 2 * 14 + 2 * (1 - t) * t * 60 + t * t * 106, (1 - t) ** 2 * 22 + 2 * (1 - t) * t * 132 + t * t * 22];
  const d = 'M' + Array.from({ length: 41 }, (_, i) => at(i / 40).map((v) => v.toFixed(1)).join(' ')).join('L');
  const beads = [[0, 0], [1, 1], [0, 0], [1, 1], [0, 0], [1, 1], [0, 0]];
  let out = `<path d="${d}" fill="none" stroke="#2A3350" stroke-width="6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GOLD2}" stroke-width="3" stroke-linecap="round"/>`;
  beads.forEach(([c, s], i) => { const [x, y] = at(0.08 + (i * 0.84) / 7); out += beadSvg(x, y, 9.5, c ? 1 : 0, s); });
  const [gx, gy] = at(0.08 + 0.84);
  out += `<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="10" fill="#fff" stroke="#2A3350" stroke-width="2.5" stroke-dasharray="4 3.5"/>`;
  out += `<g transform="translate(0 -6)">${beadSvg(96, 72, 10, 1, 1)}</g><path d="M86 52l3-5M100 50l-1-6M108 56l4-4" stroke="#8E5CE6" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${out}</svg>`;
})();
// The mode buttons: AB in colour; three in colours and shapes; colour and shape on different beats; and "your turn",
// a hand with a bead.
function modeIcon(n) {
  if (n === FREE) return `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="translate(5 9) scale(.5)">${HAND.replace(/<\/?svg[^>]*>/g, '')}</g>${beadSvg(30, 12, 6, 4, 2)}</svg>`;
  const row = n === 4 ? [[0, 0], [2, 0], [0, 0]] : n === 5 ? [[5, 0], [5, 0], [1, 1]] : [[3, 2], [4, 1], [3, 0]];
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M1 21H39" stroke="${OUT}" stroke-width="3.4" stroke-linecap="round"/><path d="M1 21H39" stroke="${GOLD2}" stroke-width="1.6" stroke-linecap="round"/>${row.map(([c, s], i) => beadSvg(7.5 + i * 12.5, 21, 5.6, c, s)).join('')}</svg>`;
}
const BOX_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.5h17v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="#FF8FC8" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M3 7.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3z" fill="#B07CE8" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 13l2 2.4-2 2.4-2-2.4z" fill="${GOLD}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const MODE_NAMES = { 4: { en: 'Two colours', pt: 'Duas cores' }, 5: { en: 'Gaps in the middle', pt: 'Espaços no meio' }, 6: { en: 'Colours and shapes', pt: 'Cores e formas' }, 1: { en: 'Your turn', pt: 'A tua vez' } };
const WORDS = {
  end: { en: 'What comes next?', pt: 'O que vem a seguir?' },
  middle: { en: 'Which beads are missing?', pt: 'Que contas faltam?' },
  grow: { en: 'What comes next?', pt: 'O que vem a seguir?' },
  free: { en: 'Make your own pattern. Then a grown-up carries on!', pt: 'Faz o teu padrão. Depois, um adulto continua!' },
  pick: { en: 'A necklace or a crown?', pt: 'Um colar ou uma coroa?' },
  worn: { en: 'So pretty!', pt: 'Que lindo!' },
  done: { en: 'Beautiful!', pt: 'Que bonito!' },
  box: { en: 'Your jewellery box', pt: 'A tua caixa de joias' },
  empty: { en: 'Finish a pattern to keep it here.', pt: 'Acaba um padrão para o guardares aqui.' },
};

const CSS = `
#game-bead-patterns .play-stage { isolation: isolate; }
#game-bead-patterns .size { padding: 4px 8px; }
#game-bead-patterns .size span { display: none; }
#game-bead-patterns .bp-felt { position: absolute; inset: 6px; z-index: 0; border-radius: 34px; background: #FBE3F1;
  box-shadow: inset 0 0 0 9px #F6CDE4, inset 0 0 0 12px #FBE3F1, inset 0 0 0 14px #EBB3D2, 0 10px 24px -16px rgba(30,41,68,.5); }
#game-bead-patterns .bp-cv { position: absolute; left: 0; top: 0; z-index: 1; pointer-events: none; }
#game-bead-patterns .bp-ring { position: absolute; left: 0; top: 0; z-index: 2; border-radius: 50%; pointer-events: none;
  border: 4px dashed #B48AA6; background: rgba(255,255,255,.7); box-sizing: border-box; }
#game-bead-patterns .bp-ring.next { border-color: #2F6BFF; border-style: solid; background: rgba(255,255,255,.85); }
#game-bead-patterns .bp-ring.next::after { content: ""; position: absolute; inset: -12px; border-radius: 50%; border: 5px solid #2F6BFF; animation: bp-ping 1.3s ease-out infinite; }
#game-bead-patterns .bp-ring.hot { background: #FFF2B8; border-color: #E8A915; }
@keyframes bp-ping { 0% { transform: scale(.7); opacity: 1; } 100% { transform: scale(1.25); opacity: 0; } }
#game-bead-patterns .bp-tray { position: absolute; left: 0; top: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 10px 14px; border-radius: 26px; background: #F7E2C2; box-shadow: inset 0 0 0 4px #E9C48F, 0 8px 18px -12px rgba(30,41,68,.6); }
#game-bead-patterns .bp-row { display: flex; gap: var(--gap, 10px); align-items: center; justify-content: center; }
#game-bead-patterns .bp-opt { width: var(--opt, 72px); height: var(--opt, 72px); border-radius: 50%; background: #FFFDF7; display: grid; place-items: center;
  box-shadow: 0 3px 0 rgba(30,41,68,.15); cursor: grab; touch-action: none; }
#game-bead-patterns .bp-opt canvas { display: block; pointer-events: none; }
#game-bead-patterns .bp-opt.out { opacity: .35; }
#game-bead-patterns .bp-opt.glow { animation: bp-glow 1s ease-in-out 3; }
@keyframes bp-glow { 50% { box-shadow: 0 0 0 6px #FFC83D, 0 0 22px 8px rgba(255,200,61,.8); transform: scale(1.08); } }
#game-bead-patterns .bp-tab, #game-bead-patterns .bp-tools .btn { width: 56px; height: 56px; border-radius: 18px; padding: 0; background: #FFFDF7; color: ${OUT};
  box-shadow: 0 3px 0 rgba(30,41,68,.18); }
#game-bead-patterns .bp-tab svg { width: 40px; height: 40px; }
#game-bead-patterns .bp-tools .btn svg { width: 28px; height: 28px; stroke-width: 2.8; }
#game-bead-patterns .bp-tools .btn.primary { background: var(--sun); }
#game-bead-patterns .bp-tab[aria-pressed="true"] { background: var(--sun); box-shadow: 0 0 0 3px ${OUT}, 0 3px 0 rgba(30,41,68,.18); }
#game-bead-patterns .tools .btn[aria-pressed="true"] { background: var(--sun); color: var(--on-sun); }
#game-bead-patterns .bp-choice { position: absolute; left: 0; top: 0; z-index: 4; display: flex; gap: 22px; }
#game-bead-patterns .bp-pick { width: var(--pick, 150px); height: var(--pick, 150px); border-radius: 32px; padding: 8px; border: 0; cursor: pointer;
  background: #FFFDF7; box-shadow: 0 0 0 4px ${OUT}, 0 8px 0 rgba(30,41,68,.2); touch-action: manipulation; animation: bp-wave 2.2s ease-in-out infinite; }
#game-bead-patterns .bp-pick:nth-child(2) { animation-delay: -1.1s; }
#game-bead-patterns .bp-pick canvas { display: block; width: 100%; height: 100%; pointer-events: none; }
@keyframes bp-wave { 50% { transform: translateY(-8px) rotate(-3deg); } }
#game-bead-patterns .bp-her { position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; }
#game-bead-patterns .bp-box { position: absolute; inset: 0; z-index: 5; display: flex; gap: 16px; padding: 10px 0; }
#game-bead-patterns .bp-box.tall { flex-direction: column; }
#game-bead-patterns .bp-box.tall .bp-mirror { flex-grow: 1.6; }
#game-bead-patterns .bp-mirror { position: relative; flex: 1 1 0; min-width: 0; min-height: 0; border-radius: 28px; background: #FCE9F4;
  box-shadow: inset 0 0 0 5px #F7CFE5; }
#game-bead-patterns .bp-mirror canvas { position: absolute; left: 0; top: 0; }
#game-bead-patterns .bp-shelf { flex: 1 1 0; min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 14px; align-content: start; padding: 18px; touch-action: pan-y;
  border-radius: 28px; background: #C6A4F2; box-shadow: inset 0 0 0 5px #A47BE6, inset 0 6px 18px rgba(30,41,68,.25); }
#game-bead-patterns .bp-piece { aspect-ratio: 1; border: 0; border-radius: 22px; padding: 6px; background: #FBE3F1; box-shadow: 0 4px 0 rgba(30,41,68,.25); cursor: pointer; touch-action: pan-y; }
#game-bead-patterns .bp-piece canvas { display: block; width: 100%; height: 100%; pointer-events: none; }
#game-bead-patterns .bp-piece[aria-pressed="true"] { background: var(--sun); box-shadow: 0 0 0 3px ${OUT}, var(--shadow); }
#game-bead-patterns .bp-empty { grid-column: 1 / -1; margin: 18px 6px; color: #FFFFFF; font: 700 18px/1.3 var(--font-display); text-align: center; }
#game-bead-patterns .bp-ghost { position: absolute; left: 0; top: 0; z-index: 10; pointer-events: none; filter: drop-shadow(0 10px 8px rgba(30,41,68,.35)); }
#game-bead-patterns .bp-hand { position: absolute; left: 0; top: 0; width: 64px; height: 72px; z-index: 12; pointer-events: none; opacity: 0; }
#game-bead-patterns .bp-hand svg { width: 100%; height: 100%; display: block; }
#game-bead-patterns .bp-tools { display: flex; gap: 8px; }
`;

/* ---------- the screen ---------- */
function build(el) {
  const stage = el.stage;
  E = { ...el, sizes: document.createElement('div') };
  E.sizes.className = 'sizes';
  E.sizes.setAttribute('role', 'radiogroup');
  E.boxBtn = document.createElement('button');
  E.boxBtn.type = 'button';
  E.boxBtn.className = 'btn icon';
  E.boxBtn.innerHTML = BOX_ICON;
  E.boxBtn.addEventListener('click', () => go(G && G.view === 'box' ? 'bead-patterns' : 'bead-patterns/box'));
  el.tools.append(E.sizes, E.boxBtn);
  E.felt = document.createElement('div');
  E.felt.className = 'bp-felt';
  E.cv = document.createElement('canvas');
  E.cv.className = 'bp-cv';
  E.rings = document.createElement('div');
  E.tray = document.createElement('div');
  E.tray.className = 'bp-tray';
  E.choice = document.createElement('div');
  E.choice.className = 'bp-choice';
  E.picks = ['n', 'c'].map((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bp-pick';
    b.dataset.k = k;
    b.append(document.createElement('canvas'));
    b.addEventListener('click', () => wear(k));
    E.choice.append(b);
    return b;
  });
  E.her = document.createElement('canvas');
  E.her.className = 'bp-her';
  E.box = document.createElement('div');
  E.box.className = 'bp-box';
  E.box.innerHTML = '<div class="bp-mirror"><canvas></canvas></div><div class="bp-shelf"></div>';
  E.ghost = document.createElement('canvas');
  E.ghost.className = 'bp-ghost';
  E.ghost.hidden = true;
  E.hand = document.createElement('div');
  E.hand.className = 'bp-hand';
  E.hand.innerHTML = HAND;
  stage.append(E.felt, E.cv, E.rings, E.her, E.tray, E.choice, E.box, E.ghost, E.hand);
  E.done = donePanel(el.tray, [
    { label: { en: 'Make another', pt: 'Fazer outro' }, icon: 'reset', primary: true, onClick: () => { if (G) begin(newRound(G.R.mode), true); } },
    { label: { en: 'Jewellery box', pt: 'Caixa de joias' }, icon: 'arrow', onClick: () => go('bead-patterns/box') },
  ]);
  // in the jewellery box, the way back to the beads
  E.back = document.createElement('div');
  E.back.className = 'done bp-back';
  E.back.hidden = true;
  E.back.innerHTML = `<div class="done-actions"><button type="button" class="btn primary"><span></span>${ICON.arrow}</button></div>`;
  const backLbl = E.back.querySelector('span'), label = () => { backLbl.textContent = tr({ en: 'Make jewellery', pt: 'Fazer joias' }); };
  label();
  onLang(label);
  E.back.querySelector('button').addEventListener('click', () => go('bead-patterns'));
  el.tray.append(E.back);
  E.box.querySelector('.bp-shelf').addEventListener('click', (e) => {
    const b = e.target.closest('.bp-piece');
    if (!b || !G) return;
    G.sel = +b.dataset.i;
    sfx.swish();
    renderBox(true);
  });
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => stage.addEventListener(t, up));
  document.addEventListener('visibilitychange', () => { if (G && G.drag) endDrag(null); });
  onLang(() => { if (G && !E.screen.hidden) { renderModes(); if (G.view === 'box') renderBox(false); } });
}
function renderModes() {
  renderSizes(E.sizes, MODES, G.R.mode, (x) => modeIcon(x.n), (x) => tr(MODE_NAMES[x.n]), (n) => {
    saved.set('mode', n);
    if (G.view === 'box') { G.R = newRound(n); save(); go('bead-patterns'); return; }
    begin(newRound(n), true);
  });
  E.boxBtn.setAttribute('aria-label', tr(WORDS.box));
  E.boxBtn.title = tr(WORDS.box);
}
const modeNow = () => { const n = saved.get('mode', 4); return MODES.some((m) => m.n === n) ? n : 4; };
function newRound(mode) {
  let n = saved.get('count', 0);
  if (!Number.isInteger(n) || n < 0 || n > 1e6) n = 0;
  saved.set('count', n + 1);
  return makeRound(mode, n);
}
const save = () => { if (G) saved.set('round', G.R); };
// The jewellery box: up to 40 pieces, newest first. Anything malformed is left out.
function jewels() {
  const v = saved.get('box', []);
  return (Array.isArray(v) ? v : []).filter((p) => p && (p.k === 'n' || p.k === 'c') && Array.isArray(p.b) && p.b.length >= 2 && p.b.length <= 16 && p.b.every(validBead)).slice(0, 40);
}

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
  if (G) { clearTimeout(G.hint); G.sing = -1; G.busy = 0; }
  if (E) { E.hand.style.opacity = '0'; E.ghost.hidden = true; }
}

/* ---------- a round ---------- */
function begin(R, fresh) {
  stopAll();
  const view = G ? G.view : 'play';
  G = { R, view, drag: null, busy: 0, hint: 0, hints: 0, wrong: {}, sing: -1, sel: 0, slots: [], r: 30 };
  E.done.hide();
  save();
  if (E.screen.hidden) return;
  renderModes();
  layout();
  if (fresh && R.phase === 'play' && G.view === 'play') {
    later(400, () => say(WORDS[R.mode === FREE ? 'free' : R.kind] || WORDS.end));
    if (!taught) later(1300, () => { if (!taught && G && !G.drag) demo(); });  // unless she has started already
  }
  armHint();
}

/* ---------- laying it out ---------- */
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 80 || H < 80) return;
  if (G.drag) endDrag(null);
  const R = G.R, box = G.view === 'box', worn = !box && R.phase === 'worn';
  E.box.hidden = !box;
  E.back.hidden = !box;
  [E.cv, E.rings, E.tray, E.choice].forEach((x) => { x.hidden = box || worn; });
  E.felt.hidden = box;
  E.her.hidden = box || !worn;
  E.boxBtn.setAttribute('aria-pressed', String(box));
  if (box) { if (!E.done.el.hidden) E.done.hide(); layoutBox(); return; }
  if (worn) { layoutWorn(W, H); return; }
  if (!E.done.el.hidden) E.done.hide();
  E.choice.hidden = R.phase !== 'pick';
  layoutTray(W, H);
  layoutString(W, H);
  if (R.phase === 'pick') layoutChoice(W, H);
}
function layoutTray(W, H) {
  const R = G.R, free = R.mode === FREE, opts = free ? COLORS.map((_, i) => [i, R.tab]) : R.opts;
  const n = opts.length, gap = W < 620 ? 8 : 12;
  const size = Math.round(Math.max(52, Math.min(84, (Math.min(W, 900) - 40 - gap * (n - 1)) / n)));
  E.tray.style.setProperty('--opt', size + 'px');
  E.tray.style.setProperty('--gap', gap + 'px');
  const key = JSON.stringify([opts, size, free, R.beads.length >= 2]);
  if (E.trayKey !== key) {
    E.trayKey = key;
    E.tray.querySelectorAll('canvas').forEach((c) => { c.width = c.height = 0; });
    E.tray.textContent = '';
    if (free) {
      const row = document.createElement('div');
      row.className = 'bp-row';
      SHAPES.forEach((s, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn bp-tab';
        b.setAttribute('aria-pressed', String(i === R.tab));
        b.setAttribute('aria-label', s);
        b.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${beadSvg(20, 20, 13, 5, i)}</svg>`;
        b.addEventListener('click', () => { if (G.R.tab !== i) { G.R.tab = i; save(); sfx.pick(i + 2); layout(); } });
        row.append(b);
      });
      const tools = document.createElement('div');
      tools.className = 'bp-tools';
      tools.innerHTML = `<button type="button" class="btn icon bp-undo">${ICON.back}</button><button type="button" class="btn icon primary bp-finish">${ICON.check}</button>`;
      tools.querySelector('.bp-undo').addEventListener('click', undo);
      tools.querySelector('.bp-finish').addEventListener('click', () => finish());
      const lbl = (b, words) => { b.setAttribute('aria-label', tr(words)); b.title = tr(words); };
      lbl(tools.querySelector('.bp-undo'), { en: 'Take the last bead off', pt: 'Tirar a última conta' });
      lbl(tools.querySelector('.bp-finish'), { en: 'Finished', pt: 'Acabei' });
      row.append(tools);
      E.tray.append(row);
    }
    const row = document.createElement('div');
    row.className = 'bp-row';
    opts.forEach((o, i) => {
      const d = document.createElement('div');
      d.className = 'bp-opt';
      d.dataset.i = i;
      d.dataset.bead = o.join(',');
      d.setAttribute('role', 'button');
      d.setAttribute('aria-label', `${COLOR_NAMES[o[0]]} ${SHAPES[o[1]]}`);
      const cv = document.createElement('canvas'), s = Math.round(size * 0.86);
      drawBead(fitCanvas(cv, s, s), s / 2, s / 2, s * 0.34, o);
      d.append(cv);
      row.append(d);
    });
    E.tray.append(row);
  }
  const tools = E.tray.querySelector('.bp-tools');
  if (tools) {
    tools.querySelector('.bp-undo').disabled = !R.beads.length || R.phase !== 'play';
    tools.querySelector('.bp-finish').disabled = R.beads.length < 2 || R.phase !== 'play';
  }
  // measured even when it's put away (while she picks necklace or crown), so the string stays where it was
  E.tray.hidden = false;
  const tw = E.tray.offsetWidth, th = E.tray.offsetHeight;
  E.tray.hidden = R.phase !== 'play';
  G.trayBox = { x: Math.round((W - tw) / 2), y: H - th - 6, w: tw, h: th };
  E.tray.style.transform = `translate(${G.trayBox.x}px, ${G.trayBox.y}px)`;
}
// The string hangs in a U across the space above the tray; the beads sit along it, evenly spaced.
function layoutString(W, H) {
  const R = G.R, n = slotCount(R), pad = 14;
  const area = { x: pad, y: pad, w: W - 2 * pad, h: G.trayBox.y - 2 * pad };
  let r = Math.max(22, Math.min(50, Math.min(area.w, area.h) / 8, (area.w * 1.9) / (n * 2.4)));
  let curve = null;
  for (let pass = 0; pass < 3; pass++) {
    const sp = r * 2.45, want = sp * (n - 1) + 2 * r;
    const w = Math.max(r * 4, Math.min(area.w - 2.4 * r, want * 0.62)), maxD = Math.max(0, area.h - 2.8 * r);
    const make = (d) => {
      const x0 = area.x + (area.w - w) / 2, x1 = x0 + w, y0 = area.y + r * 1.4 + Math.max(0, (maxD - d) / 2);
      const pts = Array.from({ length: 241 }, (_, i) => {
        const t = i / 240, u = 1 - t;
        return [u ** 3 * x0 + 3 * u * u * t * (x0 + w * 0.02) + 3 * u * t * t * (x1 - w * 0.02) + t ** 3 * x1, u ** 3 * y0 + 3 * u * u * t * (y0 + d * 1.33) + 3 * u * t * t * (y0 + d * 1.33) + t ** 3 * y0];
      });
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { pts, cum, L: cum[cum.length - 1] };
    };
    let lo = 0, hi = maxD;
    for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (make(m).L < want) lo = m; else hi = m; }
    curve = make(hi);
    if (curve.L >= want * 0.98 || r <= 22) break;
    r = Math.max(22, (curve.L - 2 * r) / (2.45 * (n - 1)) * 0.98);
  }
  const sp = Math.min(r * 2.45, (curve.L - 2 * r) / Math.max(1, n - 1)), s0 = (curve.L - sp * (n - 1)) / 2;
  const point = (s) => {
    const { pts, cum } = curve;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  };
  G.r = r;
  G.sp = sp;
  G.slots = Array.from({ length: n }, (_, i) => point(s0 + i * sp));
  G.curve = curve;
  G.cordEnds = [s0 - r * 1.6, s0 + sp * (n - 1) + r * 1.6];
  drawString();
}
function drawString() {
  const W = E.stage.clientWidth, H = G.trayBox ? G.trayBox.y : E.stage.clientHeight, R = G.R, r = G.r;
  const c = fitCanvas(E.cv, W, Math.max(10, H));
  c.clearRect(0, 0, W, H);
  const { pts, cum } = G.curve, [a, b] = G.cordEnds;
  cord(c, pts.filter((_, i) => cum[i] >= a && cum[i] <= b), Math.max(3, r * 0.14));
  // a knot at the start and a gold clasp at the end
  const first = pts.find((_, i) => cum[i] >= a), last = [...pts].reverse().find((_, i, arr) => cum[cum.length - 1 - i] <= b);
  c.save();
  c.strokeStyle = OUT; c.lineWidth = 3; c.fillStyle = GOLD;
  c.beginPath(); c.arc(first[0], first[1], r * 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
  c.beginPath(); c.arc(last[0], last[1] - r * 0.25, r * 0.32, 0, Math.PI * 2); c.lineWidth = r * 0.16 + 3; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = r * 0.16; c.stroke();
  c.restore();
  const beads = onString(R);
  beads.forEach((bd, i) => { if (bd) drawBead(c, G.slots[i][0], G.slots[i][1], r, bd, i === G.sing ? r * 0.35 : 0); });
  // the rings: a dashed one at every place still to fill, and the next one pulsing
  const want = R.mode === FREE ? (R.phase === 'play' && nextSlot(R) >= 0 ? [nextSlot(R)] : []) : R.gaps.filter((i) => !R.got.includes(i));
  const next = R.phase === 'play' ? nextSlot(R) : -1, d = Math.round(r * 2.3);
  while (E.rings.children.length < want.length) { const x = document.createElement('div'); x.className = 'bp-ring'; E.rings.append(x); }
  [...E.rings.children].forEach((x, k) => {
    const i = want[k];
    x.hidden = i === undefined;
    if (i === undefined) return;
    x.dataset.i = i;
    if (R.mode !== FREE) x.dataset.want = R.beads[i].join(',');
    else delete x.dataset.want;
    x.classList.toggle('next', i === next);
    Object.assign(x.style, { width: d + 'px', height: d + 'px', transform: `translate(${(G.slots[i][0] - d / 2).toFixed(1)}px, ${(G.slots[i][1] - d / 2).toFixed(1)}px)` });
  });
}
function layoutChoice(W, H) {
  const size = Math.round(Math.max(110, Math.min(200, W * 0.26, H * 0.24)));
  E.choice.style.setProperty('--pick', size + 'px');
  const beads = onString(G.R).filter(Boolean);
  E.picks.forEach((b) => {
    const cv = b.firstChild, s = size - 16, c = fitCanvas(cv, s, s);
    c.clearRect(0, 0, s, s);
    c.save();
    c.scale(s / 100, s / 100);
    drawPiece(c, b.dataset.k, beads);
    c.restore();
    b.setAttribute('aria-label', tr(b.dataset.k === 'n' ? { en: 'Necklace', pt: 'Colar' } : { en: 'Crown', pt: 'Coroa' }));
  });
  // where the tray was, under the string
  const cw = size * 2 + 22, bottom = Math.max(...G.slots.map((p) => p[1])) + G.r * 1.6;
  const y = Math.max(Math.min(bottom, H - size - 14), H - size - 14 - Math.max(0, (H - bottom - size) / 2));
  E.choice.style.transform = `translate(${Math.round((W - cw) / 2)}px, ${Math.round(y)}px)`;
}
function layoutWorn(W, H) {
  const R = G.R, piece = { k: R.wear, b: onString(R).filter(Boolean) };
  const ar = (CROP[2] - CROP[0]) / (CROP[3] - CROP[1]), h = Math.floor(Math.min(H - 16, (W - 16) / ar)), w = Math.floor(h * ar);
  drawWearing(E.her, piece, w, h);
  E.her.style.transform = `translate(${Math.round((W - w) / 2)}px, ${Math.round((H - h) / 2)}px)`;
  E.her.dataset.wear = R.wear;
  if (E.done.el.hidden && performance.now() > G.busy) E.done.show(WORDS.done, false);
}

/* ---------- the jewellery box ---------- */
function layoutBox() {
  E.box.classList.toggle('tall', E.stage.clientHeight > E.stage.clientWidth * 1.05);
  renderBox(false);
}
function renderBox(changed) {
  const list = jewels(), shelf = E.box.querySelector('.bp-shelf');
  if (G.sel >= list.length) G.sel = 0;
  const key = JSON.stringify(list) + lang;
  if (shelf.dataset.key !== key) {
    shelf.dataset.key = key;
    shelf.querySelectorAll('canvas').forEach((c) => { c.width = c.height = 0; });
    shelf.textContent = '';
    if (!list.length) shelf.innerHTML = `<p class="bp-empty"></p>`, shelf.firstChild.textContent = tr(WORDS.empty);
    list.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bp-piece';
      b.dataset.i = i;
      b.setAttribute('aria-label', tr(p.k === 'n' ? { en: 'Necklace', pt: 'Colar' } : { en: 'Crown', pt: 'Coroa' }));
      const cv = document.createElement('canvas'), c = fitCanvas(cv, 90, 90);
      c.scale(0.9, 0.9);
      drawPiece(c, p.k, p.b);
      cv.style.width = cv.style.height = '';
      b.append(cv);
      shelf.append(b);
    });
  }
  shelf.querySelectorAll('.bp-piece').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === G.sel)));
  const mirror = E.box.querySelector('.bp-mirror'), cv = mirror.querySelector('canvas');
  const W = mirror.clientWidth - 16, H = mirror.clientHeight - 16;
  if (W < 40 || H < 40) return;
  const ar = (CROP[2] - CROP[0]) / (CROP[3] - CROP[1]), h = Math.floor(Math.min(H, W / ar)), w = Math.floor(h * ar);
  drawWearing(cv, list[G.sel] || null, w, h);
  cv.style.transform = `translate(${Math.round(8 + (W - w) / 2)}px, ${Math.round(8 + (H - h) / 2)}px)`;
  if (changed && list[G.sel]) {
    anim(cv, [{ transform: cv.style.transform }, { transform: `${cv.style.transform} scale(1.03, .98)` }, { transform: cv.style.transform }], { duration: 320, easing: 'ease-out' });
    const r = cv.getBoundingClientRect();
    sparkle(r.left + r.width / 2, r.top + r.height * (list[G.sel].k === 'c' ? 0.12 : 0.5), SPARKS, 8, 60);
  }
}

/* ---------- dragging beads ---------- */
const stagePt = (e) => { const b = E.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
function optAt(e) {
  const d = e.target.closest && e.target.closest('.bp-opt');
  return d && E.tray.contains(d) ? d : null;
}
// The place on the string nearest a point, if it's close enough to count (a near miss counts).
function slotAt(x, y) {
  const R = G.R;
  if (R.mode === FREE) {
    const i = nextSlot(R);
    if (i < 0) return -1;
    const [sx, sy] = G.slots[i];
    // anywhere near the string will do: the bead goes on at the end
    return Math.hypot(x - sx, y - sy) < Math.max(G.sp * 1.2, 80) || G.slots.some(([px, py]) => Math.hypot(x - px, y - py) < G.r * 1.6) ? i : -1;
  }
  let best = -1, bd = Infinity;
  R.gaps.filter((i) => !R.got.includes(i)).forEach((i) => { const d = Math.hypot(x - G.slots[i][0], y - G.slots[i][1]); if (d < bd) { bd = d; best = i; } });
  return bd < Math.max(G.sp * 0.8, G.r * 1.8, 56) ? best : -1;
}
function down(e) {
  if (!G || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (G.drag && e.isPrimary) endDrag(null);  // the first finger of a new touch: the old one's lift got lost
  const d = optAt(e);
  if (G.drag || !d || G.view !== 'play' || G.R.phase !== 'play' || performance.now() < G.busy) return;
  e.preventDefault();
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  poke();
  stopDemo();
  const o = (G.R.mode === FREE ? COLORS.map((_, i) => [i, G.R.tab]) : G.R.opts)[+d.dataset.i], pt = stagePt(e);
  const s = Math.round(G.r * 2.7);
  drawBead(fitCanvas(E.ghost, s, s), s / 2, s / 2, G.r * 1.05, o);
  E.ghost.hidden = false;
  G.drag = { o, opt: d, id: e.pointerId, sx: pt.x, sy: pt.y, x: pt.x, y: pt.y, moved: false, s };
  d.classList.add('out');
  placeGhost(G.drag, pt.x, pt.y - (e.pointerType === 'touch' ? G.r * 0.6 : 0), 1.1);
  sfx.lift();
}
// The bead being carried (d), at x, y.
function placeGhost(d, x, y, k = 1) {
  d.x = x;
  d.y = y;
  E.ghost.style.transform = `translate(${(x - d.s / 2).toFixed(1)}px, ${(y - d.s / 2).toFixed(1)}px) scale(${k})`;
}
function move(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  const pt = stagePt(e);
  if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > 10) d.moved = true;
  // on a finger, the bead rides just above it, where she can see it
  placeGhost(d, pt.x, pt.y - (e.pointerType === 'touch' ? G.r * 0.6 : 0), 1.1);
  const i = d.moved ? slotAt(d.x, d.y) : -1;
  [...E.rings.children].forEach((x) => x.classList.toggle('hot', +x.dataset.i === i && !x.hidden));
}
function up(e) {
  if (G && G.drag && G.drag.id === e.pointerId) endDrag(e.type === 'pointerup' ? e : null);
}
// Let go: onto a place on the string; a tap, which sends it to the next place; or anywhere else, back to the tray.
function endDrag(e) {
  const d = G.drag;
  G.drag = null;
  d.opt.classList.remove('out');
  [...E.rings.children].forEach((x) => x.classList.remove('hot'));
  if (!e) { E.ghost.hidden = true; return; }
  poke();
  const i = d.moved ? slotAt(d.x, d.y) : nextSlot(G.R);
  if (i < 0) { flyBack(d); sfx.drop(); return; }
  if (!d.moved) {
    // a tap: the bead flies from the tray to the next place
    const [tx, ty] = G.slots[i], from = E.ghost.style.transform;
    placeGhost(d, tx, ty, 1);
    const a = anim(E.ghost, [{ transform: from }, { transform: E.ghost.style.transform }], { duration: 260, easing: 'ease-out' });
    G.busy = performance.now() + 280;
    let landed = false;
    const land = () => { if (landed || !G) return; landed = true; if (!G.drag) E.ghost.hidden = true; put(i, d); };
    if (a) a.addEventListener('finish', land); else land();
    later(320, land);
    return;
  }
  E.ghost.hidden = true;
  put(i, d);
}
function flyBack(d) {
  const r = d.opt.getBoundingClientRect(), s = E.stage.getBoundingClientRect(), from = E.ghost.style.transform;
  placeGhost(d, r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, 0.7);
  const a = anim(E.ghost, [{ transform: from, opacity: 1 }, { transform: E.ghost.style.transform, opacity: 0.2 }], { duration: 300, easing: 'ease-in' });
  const hide = () => { if (G && !G.drag) E.ghost.hidden = true; };  // unless a new bead has been picked up meanwhile
  if (a) a.addEventListener('finish', hide); else hide();
  later(340, hide);
}
// A bead offered to place i: on it goes, or (the wrong bead) it hops back to the tray.
function put(i, d) {
  const R = G.R;
  if (R.mode === FREE) {
    R.beads.push(d.o);
    clicked(i, d.o);
    save();
    layout();
    if (R.beads.length >= FREE_LEN) later(500, () => finish());
    return;
  }
  if (!same(R.beads[i], d.o)) {
    sfx.oops();
    const ring = [...E.rings.children].find((x) => +x.dataset.i === i);
    if (ring) anim(ring, [0, -8, 7, -4, 0].map((x) => ({ transform: `${ring.style.transform} translateX(${x}px)` })), { duration: 380, easing: 'ease-in-out' });
    E.ghost.hidden = false;
    placeGhost(d, G.slots[i][0], G.slots[i][1], 1);
    flyBack(d);
    G.wrong[i] = (G.wrong[i] || 0) + 1;
    if (G.wrong[i] >= 2) glowRight(i);
    return;
  }
  R.got.push(i);
  clicked(i, d.o);
  save();
  drawString();
  if (R.got.length === R.gaps.length) later(350, sing);
}
function clicked(i, o) {
  taught = true;
  const [x, y] = G.slots[i], s = E.stage.getBoundingClientRect();
  sfx.beadClick(o[0], o[1]);
  sparkle(s.left + x, s.top + y, SPARKS, 6, G.r * 1.4);
}
function glowRight(i) {
  const want = G.R.beads[i], d = [...E.tray.querySelectorAll('.bp-opt')].find((x) => x.dataset.bead === want.join(','));
  if (!d) return;
  d.classList.remove('glow');
  void d.offsetWidth;
  d.classList.add('glow');
  later(3200, () => d.classList.remove('glow'));
}
function undo() {
  const R = G && G.R;
  if (!R || R.mode !== FREE || !R.beads.length || R.phase !== 'play') return;
  R.beads.pop();
  save();
  sfx.drop();
  layout();
  poke();
}

/* ---------- finished: the string sings, then necklace or crown ---------- */
function finish() {
  const R = G.R;
  if (R.phase !== 'play' || (R.mode === FREE && R.beads.length < 2)) return;
  sing();
}
function sing() {
  const R = G.R;
  if (R.phase !== 'play') return;
  R.phase = 'pick';
  save();
  clearTimeout(G.hint);
  layoutTray(E.stage.clientWidth, E.stage.clientHeight);
  const beads = onString(R), step = 170;
  G.busy = performance.now() + beads.length * step + 400;
  beads.forEach((b, i) => later(i * step, () => { if (!b) return; G.sing = i; drawString(); sfx.beadSing(b[0], b[1]); }));
  later(beads.length * step, () => { G.sing = -1; drawString(); sfx.chime(); });
  later(beads.length * step + 350, () => { layout(); showChoice(); });
}
function showChoice() {
  if (!G || G.R.phase !== 'pick') return;
  E.picks.forEach((b, i) => anim(b, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 420, delay: i * 140, easing: 'ease-out', fill: 'backwards' }));
  say(WORDS.pick);
  armHint();
}
function wear(k) {
  const R = G && G.R;
  if (!R || R.phase !== 'pick' || performance.now() < G.busy) return;
  R.phase = 'worn';
  R.wear = k;
  G.busy = performance.now() + 900;
  const list = jewels();
  list.unshift({ k, b: onString(R).filter(Boolean) });
  saved.set('box', list.slice(0, 40));
  G.sel = 0;
  save();
  clearTimeout(G.hint);
  layout();
  anim(E.her, [{ transform: `${E.her.style.transform} scale(.85)`, opacity: 0 }, { transform: `${E.her.style.transform} scale(1.03)`, opacity: 1, offset: 0.6 }, { transform: E.her.style.transform }], { duration: 520, easing: 'ease-out' });
  sfx.magic();
  const r = E.her.getBoundingClientRect(), y = r.top + r.height * (k === 'c' ? 0.1 : 0.55);
  later(250, () => { sparkle(r.left + r.width / 2, y, SPARKS, 12, r.width * 0.35); say(WORDS.worn); });
  later(700, () => { sfx.fanfare(); confetti([...new Set(onString(R).filter(Boolean).map((b) => COLORS[b[0]]))].concat(SPARKS)); E.done.show(WORDS.done); });
}

/* ---------- showing her how ---------- */
function stopDemo() {
  if (!E) return;
  E.hand.getAnimations().forEach((a) => a.cancel());
  E.hand.style.opacity = '0';
  if (!G || !G.drag) { E.ghost.getAnimations().forEach((a) => a.cancel()); E.ghost.hidden = true; }
}
// The hand takes the right bead from the tray to the next place on the string.
function demo() {
  if (!G || G.drag || G.view !== 'play' || G.R.phase !== 'play' || E.screen.hidden || REDUCED) return;
  const R = G.R, i = nextSlot(R);
  if (i < 0) return;
  const want = R.mode === FREE ? null : R.beads[i].join(',');
  const opts = [...E.tray.querySelectorAll('.bp-opt')], d = want ? opts.find((x) => x.dataset.bead === want) : opts[0];
  if (!d) return;
  const s = E.stage.getBoundingClientRect(), r = d.getBoundingClientRect(), fx = r.left - s.left + r.width / 2, fy = r.top - s.top + r.height / 2;
  const [tx, ty] = G.slots[i], size = Math.round(G.r * 2.7), o = d.dataset.bead.split(',').map(Number);
  drawBead(fitCanvas(E.ghost, size, size), size / 2, size / 2, G.r * 1.05, o);
  E.ghost.hidden = false;
  const at = (x, y, k) => `translate(${x - size / 2}px, ${y - size / 2}px) scale(${k})`, hand = (x, y) => `translate(${x - 27}px, ${y - 3}px)`;
  const opts2 = { duration: 2000, easing: 'ease-in-out' };
  const a = anim(E.ghost, [{ transform: at(fx, fy, 0.6), opacity: 0 }, { transform: at(fx, fy, 0.8), opacity: 0.75, offset: 0.2 }, { transform: at(tx, ty, 1), opacity: 0.75, offset: 0.75 }, { transform: at(tx, ty, 1), opacity: 0 }], opts2);
  anim(E.hand, [{ transform: hand(fx + 30, fy + 40), opacity: 0 }, { transform: hand(fx, fy), opacity: 1, offset: 0.2 }, { transform: hand(tx, ty), opacity: 1, offset: 0.75 }, { transform: hand(tx + 20, ty + 30), opacity: 0 }], opts2);
  const hide = () => { if (G && !G.drag) E.ghost.hidden = true; };
  if (a) a.addEventListener('finish', hide); else hide();
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hint);
  if (G.hints >= 3 || G.view !== 'play' || G.R.phase === 'worn' || (G.R.mode === FREE && G.R.beads.length)) return;
  G.hint = setTimeout(() => {
    if (!G || E.screen.hidden || G.drag) return;
    G.hints++;
    if (G.R.phase === 'play') demo();
    else if (G.R.phase === 'pick') E.picks.forEach((b) => anim(b, [{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { duration: 500, easing: 'ease-in-out' }));
    armHint();
  }, 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

addGame({
  id: 'bead-patterns',
  name: { en: 'Bead Patterns', pt: 'Padrões de Contas' },
  tile: { color: '#F9E1F4', art: TILE },
  css: CSS,
  sounds: {
    // a bead clicks onto the string: a little glassy tick and its own note
    beadClick: (m, t0, c, s) => {
      hiss(m, t0, { filter: 'highpass', f: 3200, vol: 0.1, dur: 0.03, rise: 0.001 });
      bell(m, t0 + 0.02, penta(2 + c + (s === 1 ? 5 : 0)), 0.08, 0.7);
    },
    // the finished string sings its pattern: each colour a note, each shape a sound
    beadSing: (m, t0, c, s) => {
      const f = penta(2 + c);
      if (s === 0) mallet(m, t0, f, 0.16, 0.45);
      else if (s === 1) bell(m, t0, f * 2, 0.07, 0.8);
      else if (s === 2) { bubble(m, t0, f, 0.08); mallet(m, t0 + 0.03, f, 0.12, 0.4); }
      else blip(m, t0, { type: 'triangle', f, vol: 0.12, dur: 0.3, echo: 0.2 });
    },
  },
  build,
  show(arg) {
    if (!G) {
      const R = saved.get('round', null), mode = modeNow();
      let ok = false;
      try { ok = validRound(R) && R.mode === mode; } catch (e) { ok = false; }
      G = { view: arg === 'box' ? 'box' : 'play' };
      begin(ok ? R : newRound(mode), !ok && arg !== 'box');
      if (G.view === 'play' && G.R.phase === 'pick') showChoice();
      return;
    }
    const view = arg === 'box' ? 'box' : 'play';
    if (view !== G.view) {
      G.view = view;
      if (G.drag) endDrag(null);
      stopAll();
      if (view === 'box') { G.sel = 0; say(WORDS.box); }
    }
    renderModes();
    layout();
    if (G.view === 'play' && G.R.phase === 'play' && G.R.mode !== FREE && G.R.got.length === G.R.gaps.length) sing();
    else if (G.view === 'play' && G.R.phase === 'pick') showChoice();
    armHint();
  },
  hide() {
    if (!G || !G.R) return;
    if (G.drag) endDrag(null);
    stopAll();
    // left while the string was singing: it's finished, so it's ready for necklace or crown
    save();
  },
  layout,
});
