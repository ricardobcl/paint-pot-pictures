// games/cupcake-grid.js: Cupcake Grid, a picture sudoku. A tray of cupcakes, some already topped; she drags
// toppings onto the others so that no row and no column has two the same. A topping that clashes won't stay: it slides
// back, and the one it clashes with wiggles in its glowing row or column. At 4, a 3 x 3 tray with one gap a row; at 5,
// 4 x 4; at 6+, 4 x 4 with two things at once, the topping and the colour of the paper case. Every empty cupcake can
// be worked out from the ones already topped, so a wrong topping always has a clash to show. Every tray is made from
// its number, so it is always the same one.
const saved = gameStore('cupcake-grid');
let G = null;   // the tray being played
let E = null;   // the screen's parts

const INK = '#2A3350';
const LEVELS = [
  { n: 4, size: 3, gaps: 3, label: { en: 'Three in a row, one to add in each', pt: 'Três numa fila, falta um em cada' } },
  { n: 5, size: 4, gaps: 7, label: { en: 'Four in a row', pt: 'Quatro numa fila' } },
  { n: 6, size: 4, gaps: 5, cases: 5, label: { en: 'Toppings and colors at once', pt: 'Decorações e cores ao mesmo tempo' } },
];
const lvOf = (n) => LEVELS.find((l) => l.n === n) || LEVELS[0];
const TOPS = [
  { id: 'cherry', name: { en: 'a cherry', pt: 'uma cereja' } },
  { id: 'star', name: { en: 'a star', pt: 'uma estrela' } },
  { id: 'heart', name: { en: 'a heart', pt: 'um coração' } },
  { id: 'flower', name: { en: 'a flower', pt: 'uma flor' } },
  { id: 'choc', name: { en: 'a chocolate drop', pt: 'uma gota de chocolate' } },
];
// The paper cases at 6+: each colour has a pattern too, so they can be told apart without the colour.
const CASES = [
  { id: 'pink', c: '#FF9CC2', d: '#E46F9C', pat: 'dots', name: { en: 'a pink one', pt: 'uma cor-de-rosa' } },
  { id: 'blue', c: '#8EC2FF', d: '#5E9BE6', pat: 'zig', name: { en: 'a blue one', pt: 'uma azul' } },
  { id: 'yellow', c: '#FFE07A', d: '#E2B93A', pat: 'band', name: { en: 'a yellow one', pt: 'uma amarela' } },
  { id: 'green', c: '#9BE3B0', d: '#5FBF7E', pat: 'cross', name: { en: 'a green one', pt: 'uma verde' } },
];
const PLAIN = ['#FFC9DD', '#CFE4FF', '#FFE9B0', '#D4F2DE', '#E6DAFF'];   // one case colour for a whole tray at 4 and 5
const FOIL = { c: '#E3E9F5', d: '#B9C4DA', pat: 'foil' };
const W = {
  name: { en: 'Cupcake Grid', pt: 'Grelha de Queques' },
  go: { en: 'Every row and every column gets one of each topping!', pt: 'Cada fila e cada coluna leva uma decoração de cada!' },
  go6: { en: 'Every row and every column gets one of each topping, and one of each color!', pt: 'Cada fila e cada coluna leva uma decoração de cada, e uma cor de cada!' },
  row: { en: 'There is already {a} in this row!', pt: 'Já há {a} nesta fila!' },
  col: { en: 'There is already {a} in this column!', pt: 'Já há {a} nesta coluna!' },
  win: { en: 'Yummy! Every row is different!', pt: 'Que delícia! Cada fila é diferente!' },
  next: { en: 'Next tray', pt: 'Próximo tabuleiro' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  cake: { en: 'A cupcake', pt: 'Um queque' },
};

// ---------- trays ----------
const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function shuffled(R, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// A latin square of size N, as a flat list: every row and every column holds each of 0 .. N-1 once.
function latin(R, N) {
  const rows = shuffled(R, [...Array(N).keys()]), cols = shuffled(R, [...Array(N).keys()]), sym = shuffled(R, [...Array(N).keys()]);
  // at 4, sometimes the square that isn't a shifted row (the Klein one), so trays vary more
  const base = N === 4 && R() < 0.5 ? (r, c) => r ^ c : (r, c) => (r + c) % N;
  return Array.from({ length: N * N }, (_, k) => sym[base(rows[Math.floor(k / N)], cols[k % N])]);
}
// Whether every empty cell (in `gaps`) can be worked out from the full ones in its row and column: they hold every
// value but its own. Then a wrong value always clashes with one already there.
function forced(N, sol, gaps) {
  return [...gaps].every((k) => {
    const r = Math.floor(k / N), c = k % N, seen = new Set();
    for (let j = 0; j < N; j++) {
      const a = r * N + j, b = j * N + c;
      if (!gaps.has(a)) seen.add(sol[a]);
      if (!gaps.has(b)) seen.add(sol[b]);
    }
    return seen.size === N - 1;
  });
}
// Take out as many as `want` cells, keeping every one of them worked out from the rest.
function gapsFor(R, N, sol, want, avoid = new Set()) {
  const gaps = new Set();
  for (const k of shuffled(R, [...Array(N * N).keys()])) {
    if (gaps.size >= want) break;
    if (avoid.has(k)) continue;
    gaps.add(k);
    if (!forced(N, sol, gaps)) gaps.delete(k);
  }
  return gaps;
}
function makeTray(lv, i) {
  const seed = lv.n * 6151 + i * 92821 + 5, R = seeded(seed), N = lv.size;
  for (let tries = 0; tries < 200; tries++) {
    const P = { N, seed, sol: latin(R, N), solC: null, tops: shuffled(R, [...Array(TOPS.length).keys()]).slice(0, N), plain: PLAIN[Math.floor(R() * PLAIN.length)] };
    let gapT;
    if (lv.n === 4) {
      // one gap a row, each in a column of its own
      const cols = shuffled(R, [0, 1, 2]);
      gapT = new Set(cols.map((c, r) => r * 3 + c));
    } else gapT = gapsFor(R, N, P.sol, lv.gaps);
    if (gapT.size < Math.min(lv.gaps, lv.n === 5 ? 6 : lv.gaps)) continue;
    let gapC = new Set();
    if (lv.cases) {
      P.solC = latin(R, N);
      // the colours mustn't just follow the toppings (every cherry pink), or there'd be only one thing to think about
      const follows = [...Array(N).keys()].every((t) => new Set(P.sol.map((v, k) => (v === t ? P.solC[k] : -1)).filter((x) => x >= 0)).size === 1);
      if (follows) continue;
      // mostly other cupcakes than the topping gaps, so most cupcakes are missing one thing
      gapC = gapsFor(R, N, P.solC, lv.cases, R() < 0.5 ? gapT : new Set());
      if (gapC.size < lv.cases - 1) continue;
      P.cases = shuffled(R, [0, 1, 2, 3]);
    }
    P.gapT = [...gapT].sort((a, b) => a - b);
    P.gapC = [...gapC].sort((a, b) => a - b);
    return P;
  }
  return null;
}
function trayFor(lv, i) { return makeTray(lv, i) || makeTray(lv, i + 1000) || makeTray(lv, 0); }

// ---------- saving: per level, which tray, which cupcakes she has filled, and whether it's done ----------
function loadLevel(n) {
  const v = saved.get('p' + n, null), o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const list = (a) => (Array.isArray(a) ? a.filter((k) => Number.isInteger(k) && k >= 0 && k < 16).slice(0, 16) : []);
  return { i: Number.isInteger(o.i) && o.i >= 0 && o.i < 100000 ? o.i : 0, t: list(o.t), c: list(o.c), won: o.won === true };
}
function saveLevel() {
  if (!G) return;
  saved.set('p' + G.lv.n, { i: G.i, t: G.P.gapT.filter((k) => G.top[k] >= 0), c: G.P.gapC.filter((k) => G.cas[k] >= 0), won: G.won });
}

// ---------- drawing ----------
const fresh = (cv, w, h = w) => { const c = fitCanvas(cv, w, h); c.clearRect(0, 0, w, h); return c; };
const path2 = (f) => { const p = new Path2D(); f(p); return p; };
const rrectP = (x, y, w, h, r) => path2((p) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); });
function inked(c, paths, fill, ink) {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = ink * 2;
  paths.forEach((p) => c.stroke(p));
  c.fillStyle = fill;
  paths.forEach((p) => c.fill(p));
}
// The toppings, each drawn round (0, 0) about a unit across, with the context's line width as its ink.
const TOP_ART = {
  cherry(c) {
    const lw = c.lineWidth;
    c.lineWidth = lw * 2.2; c.beginPath(); c.moveTo(0, -0.1); c.quadraticCurveTo(0.02, -0.38, 0.2, -0.5); c.stroke();
    c.strokeStyle = '#6B8E3A'; c.lineWidth = lw * 0.9; c.stroke(); c.strokeStyle = INK; c.lineWidth = lw;
    const leaf = new Path2D('M.18-.48C.3-.6 .44-.54 .46-.44 .34-.38 .24-.4 .18-.48Z');
    c.fillStyle = '#5DBB46'; c.fill(leaf); c.stroke(leaf);
    c.beginPath(); c.arc(0, 0.12, 0.3, 0, 7); c.fillStyle = '#D92B43'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-0.1, 0.02, 0.06, 0.1, 0.5, 0, 7); c.fill();
  },
  star(c) {
    const p = new Path2D();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? 0.2 : 0.46; p[k ? 'lineTo' : 'moveTo'](d * Math.cos(a), d * Math.sin(a) + 0.03); }
    p.closePath();
    c.fillStyle = '#FFD447'; c.fill(p); c.stroke(p);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-0.08, -0.08, 0.04, 0.07, 0.5, 0, 7); c.fill();
  },
  heart(c) {
    const p = new Path2D('M0 .4C-.52 .06-.4-.4 0-.18 .4-.4 .52 .06 0 .4Z');
    c.fillStyle = '#FF5FA0'; c.fill(p); c.stroke(p);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-0.17, -0.12, 0.05, 0.08, 0.6, 0, 7); c.fill();
  },
  flower(c) {
    c.fillStyle = '#C9A8FF';
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; c.beginPath(); c.arc(Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.18, 0, 7); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 0.15, 0, 7); c.fillStyle = '#FFC83D'; c.fill(); c.stroke();
  },
  choc(c) {
    const p = new Path2D('M0-.44C.1-.22 .42-.02 .4 .2 .36 .38 .18 .42 0 .42-.18 .42-.36 .38-.4 .2-.42-.02-.1-.22 0-.44Z');
    c.fillStyle = '#7A4A2E'; c.fill(p); c.stroke(p);
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-0.14, 0.08, 0.05, 0.12, 0.3, 0, 7); c.fill();
  },
};
function drawTop(c, t, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineWidth = Math.max(1.4, s * 0.025) / s * 1.6;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  TOP_ART[TOPS[t].id](c);
  c.restore();
}
// A paper case at (x, y) (the middle of its rim), s across: its colour, its pleats, and at 6+ its pattern. Foil, empty
// at 6+, is silver and crinkled.
function drawCase(c, cs, x, y, s, ink) {
  const ht = 0.42 * s, tw = 0.5 * s, bw = 0.36 * s;
  const body = path2((p) => { p.moveTo(x - tw, y); p.lineTo(x + tw, y); p.lineTo(x + bw, y + ht); p.quadraticCurveTo(x, y + ht + 0.05 * s, x - bw, y + ht); p.closePath(); });
  inked(c, [body], cs.c, ink);
  c.save();
  c.clip(body);
  c.strokeStyle = cs.pat === 'foil' ? 'rgba(42,51,80,.3)' : 'rgba(42,51,80,.18)';
  c.lineWidth = ink;
  for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(x + (k / 4.5) * tw, y); c.lineTo(x + (k / 4.5) * bw, y + ht + 0.05 * s); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.9)';
  c.strokeStyle = 'rgba(255,255,255,.95)';
  if (cs.pat === 'dots') [[-0.28, 0.12], [0, 0.1], [0.28, 0.12], [-0.15, 0.27], [0.15, 0.27]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * s, y + b * s, 0.045 * s, 0, 7); c.fill(); });
  if (cs.pat === 'zig') { c.lineWidth = 0.05 * s; c.beginPath(); for (let k = 0; k <= 8; k++) c[k ? 'lineTo' : 'moveTo'](x - tw + (k / 8) * 2 * tw, y + (k % 2 ? 0.13 : 0.24) * s); c.stroke(); }
  if (cs.pat === 'band') { c.fillRect(x - tw, y + 0.1 * s, 2 * tw, 0.06 * s); c.fillRect(x - tw, y + 0.24 * s, 2 * tw, 0.06 * s); }
  if (cs.pat === 'cross') { c.lineWidth = 0.04 * s; [[-0.26, 0.15], [0, 0.22], [0.26, 0.15]].forEach(([a, b]) => { const px = x + a * s, py = y + b * s, d = 0.055 * s; c.beginPath(); c.moveTo(px - d, py); c.lineTo(px + d, py); c.moveTo(px, py - d); c.lineTo(px, py + d); c.stroke(); }); }
  if (cs.pat === 'foil') { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x - 0.25 * s, y + 0.12 * s, 0.05 * s, 0.13 * s, -0.2, 0, 7); c.fill(); }
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = ink * 2;
  c.stroke(body);
}
const caseOf = (v) => (v < 0 ? FOIL : CASES[G.P.cases[v]]);
// One cupcake in its cell, S across: its case, a swirl of vanilla icing, and its topping, or a ring where one goes.
function drawCake(k) {
  const el = E.cells[k], S = G.L.cs, c = fresh(el, S), ink = Math.max(1.3, S * 0.018), x = S / 2;
  const cs = G.P.solC ? caseOf(G.cas[k]) : { c: G.P.plain, pat: '' };
  drawCase(c, cs, x, S * 0.56, S * 0.72, ink);
  const base = S * 0.56;
  const rings = [[0.36, 0.09, 0], [0.28, 0.08, 0.1], [0.18, 0.07, 0.19]].map(([rw, rh, up]) => path2((p) => p.ellipse(x, base - up * S, rw * S, rh * S, 0, 0, 7)));
  rings.forEach((r) => inked(c, [r], '#FFFBF2', ink));
  c.fillStyle = '#F1E6FF';
  [[-0.18, 0.03], [-0.13, -0.07], [-0.07, -0.16]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse(x + dx * S, base + dy * S, 0.055 * S, 0.02 * S, -0.3, 0, 7); c.fill(); });
  const t = G.top[k];
  if (t >= 0) drawTop(c, G.P.tops[t], x, S * 0.27, S * 0.36);
  else {
    // where a topping goes: a soft dashed ring on the icing
    c.setLineDash([S * 0.025, S * 0.03]);
    c.strokeStyle = 'rgba(42,51,80,.45)';
    c.lineWidth = Math.max(1.5, S * 0.016);
    c.beginPath(); c.ellipse(x, S * 0.32, S * 0.14, S * 0.09, 0, 0, 7); c.stroke();
    c.setLineDash([]);
  }
  el.dataset.top = t >= 0 ? TOPS[G.P.tops[t]].id : '';
  el.dataset.want = TOPS[G.P.tops[G.P.sol[k]]].id;
  if (G.P.solC) { el.dataset.case = G.cas[k] >= 0 ? CASES[G.P.cases[G.cas[k]]].id : ''; el.dataset.wantcase = CASES[G.P.cases[G.P.solC[k]]].id; }
  el.setAttribute('aria-label', tr(W.cake) + (t >= 0 ? ', ' + tr(TOPS[G.P.tops[t]].name) : ''));
}
// What a choice shows: a topping, or an empty paper case.
function drawChoice(cv, kind, v, S) {
  const c = fresh(cv, S), ink = Math.max(1.3, S * 0.022);
  if (kind === 'top') drawTop(c, G.P.tops[v], S / 2, S / 2, S * 0.78);
  else drawCase(c, CASES[G.P.cases[v]], S / 2, S * 0.3, S * 0.9, ink);
}
// The tray: a baking tray with a hole for each cupcake.
function drawBoard() {
  const L = G.L, N = G.P.N, cs = L.cs, c = fresh(E.board, L.bw, L.bh);
  const tray = rrectP(1.5, 1.5, L.bw - 3, L.bh - 3, cs * 0.18);
  c.fillStyle = '#C9D3E6';
  c.fill(tray);
  c.lineWidth = 3;
  c.strokeStyle = INK;
  c.stroke(tray);
  c.fillStyle = 'rgba(255,255,255,.45)';
  c.fill(rrectP(cs * 0.1, cs * 0.05, L.bw - cs * 0.2, cs * 0.05, cs * 0.025));
  for (let k = 0; k < N * N; k++) {
    const x = L.pad + (k % N) * cs, y = L.pad + Math.floor(k / N) * cs;
    c.fillStyle = '#B3BFD6';
    c.beginPath(); c.ellipse(x + cs / 2, y + cs * 0.62, cs * 0.4, cs * 0.14, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(42,51,80,.35)';
    c.lineWidth = 2;
    c.stroke();
  }
}

// ---------- the tile and the level buttons ----------
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="6" y="14" width="108" height="98" rx="16" fill="#C9D3E6" ${INKLINE}/>
  ${[[34, 38, 'c', '#FF9CC2'], [86, 38, 's', '#FF9CC2'], [34, 86, 's', '#FF9CC2'], [86, 86, 'c', '#FF9CC2']].map(([x, y, t, col]) => `
  <path d="M${x - 19} ${y + 2}H${x + 19}L${x + 13} ${y + 20}H${x - 13}Z" fill="${col}" ${INKLINE}/>
  <ellipse cx="${x}" cy="${y}" rx="20" ry="8" fill="#FFFBF2" ${INKLINE}/>
  <ellipse cx="${x}" cy="${y - 7}" rx="14" ry="6.5" fill="#FFFBF2" ${INKLINE}/>
  ${t === 'c' ? `<path d="M${x} ${y - 14}q1-7 7-10" fill="none" stroke="#2A3350" stroke-width="2.5" stroke-linecap="round"/><circle cx="${x}" cy="${y - 11}" r="7" fill="#D92B43" ${INKLINE}/>`
    : `<path d="${starD(x, y - 13, 11, 5)}" fill="#FFD447" ${INKLINE}/>`}`).join('')}
</svg>`;
const levelIcon = (lv) => {
  const N = lv.size, s = 36 / N, cols = ['#D92B43', '#FFD447', '#FF5FA0', '#C9A8FF'], cas = ['#FF9CC2', '#8EC2FF', '#FFE07A', '#9BE3B0'];
  let out = '';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const v = (r + c) % N, x = 2 + c * s, y = 2 + r * s, gap = lv.n === 4 ? c === (r + 1) % N : (r * 3 + c * 2) % 5 === 0;
    if (lv.n === 6) out += `<rect x="${(x + s * 0.12).toFixed(1)}" y="${(y + s * 0.12).toFixed(1)}" width="${(s * 0.76).toFixed(1)}" height="${(s * 0.76).toFixed(1)}" rx="2" fill="${cas[(r + 2 * c + 1) % N]}"/>`;
    out += gap ? `<circle cx="${(x + s / 2).toFixed(1)}" cy="${(y + s / 2).toFixed(1)}" r="${(s * 0.24).toFixed(1)}" fill="none" stroke="#2A3350" stroke-width="1.3" stroke-dasharray="2 2"/>`
      : `<circle cx="${(x + s / 2).toFixed(1)}" cy="${(y + s / 2).toFixed(1)}" r="${(s * 0.28).toFixed(1)}" fill="${cols[v]}" stroke="#2A3350" stroke-width="1.3"/>`;
  }
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
};
function renderLevels() {
  renderSizes(E.tools, LEVELS.map((l) => ({ n: l.n, shown: '' })), G ? G.lv.n : 4, (x) => levelIcon(lvOf(x.n)), (x) => tr(lvOf(x.n).label), (n) => {
    saved.set('level', n);
    openLevel(n);
    renderLevels();
  });
}

// ---------- a tray in play ----------
function openLevel(n) {
  const lv = lvOf(n), st = loadLevel(lv.n);
  openTray(lv, st.i, st);
}
function openTray(lv, i, st) {
  stopAll();
  const P = trayFor(lv, i), N = P.N;
  G = { lv, i, P, top: [], cas: [], won: false, drag: null, armed: null, timers: new Set(), tutor: i === 0, said: false, hints: 0, lastSay: 0 };
  G.top = P.sol.map((v, k) => (P.gapT.includes(k) && !(st && st.t.includes(k)) ? -1 : v));
  G.cas = P.sol.map((_, k) => (!P.solC ? 0 : P.gapC.includes(k) && !(st && st.c.includes(k)) ? -1 : P.solC[k]));
  G.won = !!(st && st.won) && full();
  E.layer.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  E.layer.textContent = '';
  E.cells = P.sol.map((_, k) => {
    const cv = document.createElement('canvas');
    cv.className = 'cg-cake';
    cv.dataset.k = k;
    cv.dataset.r = Math.floor(k / N);
    cv.dataset.c = k % N;
    cv.setAttribute('role', 'img');
    E.layer.append(cv);
    return cv;
  });
  E.choices = [];
  const add = (kind, v) => {
    const d = document.createElement('div');
    d.className = 'cg-choice';
    d.dataset.kind = kind;
    d.dataset.v = kind === 'top' ? TOPS[P.tops[v]].id : CASES[P.cases[v]].id;
    d.append(document.createElement('canvas'));
    E.bar.append(d);
    E.choices.push({ el: d, cv: d.firstChild, kind, v });
  };
  E.bar.textContent = '';
  for (let v = 0; v < N; v++) add('top', v);
  if (P.solC) for (let v = 0; v < N; v++) add('case', v);
  E.done.hide();
  E.stage.dataset.level = lv.n;
  E.stage.dataset.tray = i;
  E.stage.dataset.won = G.won ? '1' : '';
  saveLevel();
  layout();
  if (G.won) { E.done.show(W.win, false); return; }
  armHint(G.tutor ? 2500 : 12000);
  G.speech = P.solC ? W.go6 : W.go;
  speakSoon();
}
const full = () => G.top.every((t) => t >= 0) && G.cas.every((c) => c >= 0);
const gapsLeft = () => G.top.filter((t) => t < 0).length + G.cas.filter((c) => c < 0).length;
function speakSoon() {
  if (!G || G.said) return;
  G.said = true;
  later(() => say(G.speech), 500);
}
function later(f, ms) {
  const g = G, id = setTimeout(() => { if (G === g) { g.timers.delete(id); f(); } }, ms);
  G.timers.add(id);
  return id;
}
function stopAll() {
  if (!G) return;
  if (G.drag) dropDrag(null);
  G.timers.forEach((id) => clearTimeout(id));
  G.timers.clear();
  clearTimeout(G.hintT);
  hideHand();
  E.bands.forEach((b) => { b.hidden = true; });
}

// ---------- layout: the tray, and the choices under it (upright) or beside it (sideways) ----------
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const Ws = E.stage.clientWidth, Hs = E.stage.clientHeight;
  if (Ws < 120 || Hs < 120) return;
  const P = G.P, N = P.N, rows = P.solC ? 2 : 1, wide = Ws > Hs * 1.05;
  const mg = Math.max(10, Math.min(24, Math.round(Math.min(Ws, Hs) * 0.025))), gap = Math.max(8, Math.round(mg * 0.7));
  // choices about 60% of a cupcake, between 60 and 104 px; the tray takes what's left
  let item = 96, B = 0;
  for (let t = 0; t < 6; t++) {
    const bar = rows * item + (rows - 1) * gap + 2 * gap;
    B = Math.floor(Math.min(wide ? Ws - bar - 3 * mg : Ws - 2 * mg, wide ? Hs - 2 * mg : Hs - bar - 3 * mg, N * 175));
    item = Math.round(Math.max(60, Math.min(104, (B / N) * 0.62)));
  }
  const bar = rows * item + (rows - 1) * gap + 2 * gap, len = N * item + (N - 1) * gap + 2 * gap;
  const pad = Math.round(B * 0.03), cs = Math.floor((B - 2 * pad) / N), bw = cs * N + 2 * pad;
  const total = wide ? bw + mg + bar : bw + mg + bar;
  const ox = wide ? Math.round((Ws - total) / 2) : Math.round((Ws - bw) / 2), oy = wide ? Math.round((Hs - bw) / 2) : Math.round((Hs - total) / 2);
  G.L = { cs, pad, bw, bh: bw, ox, oy, item, wide, Ws, Hs };
  E.board.style.translate = `${ox}px ${oy}px`;
  drawBoard();
  E.cells.forEach((el, k) => {
    el.style.translate = `${ox + pad + (k % N) * cs}px ${oy + pad + Math.floor(k / N) * cs}px`;
    drawCake(k);
  });
  // the choices: a rounded shelf, one row each of toppings and cases
  const bx = wide ? ox + bw + mg : Math.round((Ws - len) / 2), by = wide ? Math.round((Hs - len) / 2) : oy + bw + mg;
  Object.assign(E.bar.style, { translate: `${bx}px ${by}px`, width: (wide ? bar : len) + 'px', height: (wide ? len : bar) + 'px' });
  E.choices.forEach((ch, j) => {
    const row = ch.kind === 'case' ? 1 : 0, at = ch.v, a = gap + at * (item + gap), b = gap + row * (item + gap);
    Object.assign(ch.el.style, { width: item + 'px', height: item + 'px', left: (wide ? b : a) + 'px', top: (wide ? a : b) + 'px' });
    drawChoice(ch.cv, ch.kind, ch.v, Math.round(item * 0.86));
    ch.el.classList.toggle('cg-armed', !!G.armed && G.armed.kind === ch.kind && G.armed.v === ch.v);
  });
  E.stage.dataset.cell = cs;
  E.stage.dataset.item = item;
  E.stage.dataset.gaps = gapsLeft();
}
const cellMid = (k) => [G.L.ox + G.L.pad + ((k % G.P.N) + 0.5) * G.L.cs, G.L.oy + G.L.pad + (Math.floor(k / G.P.N) + 0.5) * G.L.cs];
// where a topping sits on a cupcake, and a case
const spotOf = (k, kind) => { const [x, y] = cellMid(k); return [x, y + G.L.cs * (kind === 'top' ? -0.23 : 0.24)]; };

// ---------- dragging a topping or a case ----------
function stagePt(e) { const r = E.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function choiceAt(p) {
  const s = E.stage.getBoundingClientRect();
  let best = null, bd = Infinity;
  E.choices.forEach((ch) => {
    const r = ch.el.getBoundingClientRect(), cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height / 2, d = Math.hypot(p.x - cx, p.y - cy);
    if (Math.abs(p.x - cx) < r.width * 0.6 && Math.abs(p.y - cy) < r.height * 0.6 && d < bd) { bd = d; best = ch; }
  });
  return best;
}
function cellAt(p, slack) {
  const L = G.L, N = G.P.N, fx = (p.x - L.ox - L.pad) / L.cs, fy = (p.y - L.oy - L.pad) / L.cs;
  if (fx < -slack || fy < -slack || fx > N + slack || fy > N + slack) return -1;
  return Math.max(0, Math.min(N - 1, Math.floor(fy))) * N + Math.max(0, Math.min(N - 1, Math.floor(fx)));
}
// The cupcake a thing dropped at p goes to: the nearest one still missing it, if near enough; else the one under p.
function dropCell(p, kind) {
  const list = kind === 'top' ? G.top : G.cas;
  let best = -1, bd = Infinity;
  list.forEach((v, k) => {
    if (v >= 0) return;
    const [x, y] = spotOf(k, kind), [mx, my] = cellMid(k), d = Math.min(Math.hypot(p.x - x, p.y - y), Math.hypot(p.x - mx, p.y - my));
    if (d < bd) { bd = d; best = k; }
  });
  if (best >= 0 && bd < G.L.cs * 0.72) return best;
  return cellAt(p, 0.1);
}
function ghostFor(ch) {
  const S = Math.round(ch.kind === 'top' ? G.L.cs * 0.42 : G.L.cs * 0.64);
  drawChoice(E.ghost, ch.kind, ch.v, S);
  E.ghost.hidden = false;
  E.ghost.dataset.s = S;
  return S;
}
const placeGhost = (x, y) => { const S = +E.ghost.dataset.s; E.ghost.style.translate = `${(x - S / 2).toFixed(1)}px ${(y - S / 2).toFixed(1)}px`; };
function onDown(e) {
  if (!G || !G.L || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary && G.drag) dropDrag(null);   // a new touch: the last one's lift got lost
  if (G.drag || G.won) return;
  hideHand();
  G.hints = 0;
  armHint(12000);
  const p = stagePt(e), ch = choiceAt(p);
  if (ch) {
    e.preventDefault();
    try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* dragging works without it */ }
    const S = ghostFor(ch), off = ch.kind === 'top' ? S * 0.45 : S * 0.2;
    G.drag = { ch, id: e.pointerId, sx: p.x, sy: p.y, x: p.x, y: p.y - off, off, moved: false };
    placeGhost(p.x, p.y - off);
    ch.el.classList.add('cg-lift');
    sfx.lift();
    return;
  }
  // a tap on a cupcake: with a choice picked up by a tap, it goes there; else the cupcake wiggles
  const k = cellAt(p, 0);
  if (k < 0) return;
  if (G.armed) { const a = G.armed; arm(null); const [x, y] = spotOf(k, a.kind); ghostFor(a); placeGhost(x, y); tryPut(a, a.kind === 'top' ? (G.top[k] < 0 ? k : dropCell({ x, y }, 'top')) : G.cas[k] < 0 ? k : dropCell({ x, y }, 'case'), x, y); return; }
  wiggle(E.cells[k]);
  sfx.tap();
}
function onMove(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  const p = stagePt(e);
  if (!D.moved && Math.hypot(p.x - D.sx, p.y - D.sy) > 10) D.moved = true;
  D.x = p.x;
  D.y = p.y - D.off;
  placeGhost(D.x, D.y);
}
function onUp(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  dropDrag(e.type === 'pointerup' ? e : null);
}
// Let go: onto a cupcake, or back to the shelf. A tap without moving picks the choice up, to tap a cupcake with.
function dropDrag(e) {
  const D = G.drag;
  G.drag = null;
  D.ch.el.classList.remove('cg-lift');
  if (!e) { E.ghost.hidden = true; return; }
  // where the finger lifted: the last move may not have come yet
  const p = stagePt(e);
  if (Math.hypot(p.x - D.sx, p.y - D.sy) > 10) { D.moved = true; D.x = p.x; D.y = p.y - D.off; placeGhost(D.x, D.y); }
  if (!D.moved) { E.ghost.hidden = true; arm(G.armed && G.armed === D.ch ? null : D.ch); return; }
  arm(null);
  tryPut(D.ch, dropCell({ x: D.x, y: D.y }, D.ch.kind), D.x, D.y);
}
function arm(ch) {
  G.armed = ch;
  E.choices.forEach((c) => c.el.classList.toggle('cg-armed', c === ch));
  if (ch) sfx.pick(2);
}
// The ghost slides back to its place on the shelf and goes.
function slideBack(ch, x, y) {
  const r = ch.el.getBoundingClientRect(), s = E.stage.getBoundingClientRect(), S = +E.ghost.dataset.s;
  const tx = r.left - s.left + r.width / 2 - S / 2, ty = r.top - s.top + r.height / 2 - S / 2;
  if (REDUCED) { E.ghost.hidden = true; return; }
  const a = E.ghost.animate([{ translate: `${x - S / 2}px ${y - S / 2}px` }, { translate: `${tx}px ${ty}px`, opacity: 0.4 }], { duration: 380, easing: 'ease-in-out' });
  a.onfinish = () => { if (!G || !G.drag) E.ghost.hidden = true; };
}
// Put choice ch on cupcake k: it stays if it fits; else it slides back, and any clash shows.
function tryPut(ch, k, x, y) {
  const list = ch.kind === 'top' ? G.top : G.cas, sol = ch.kind === 'top' ? G.P.sol : G.P.solC;
  E.stage.dataset.put = `${ch.kind} ${ch.v} on ${k}`;   // for the tests: the last thing let go, and where
  if (k < 0 || list[k] >= 0) { slideBack(ch, x, y); sfx.drop(); return; }
  const N = G.P.N, r = Math.floor(k / N), c = k % N;
  const inRow = [...Array(N).keys()].map((j) => r * N + j).filter((q) => q !== k && list[q] === ch.v);
  const inCol = [...Array(N).keys()].map((j) => j * N + c).filter((q) => q !== k && list[q] === ch.v);
  if (inRow.length || inCol.length || sol[k] !== ch.v) {
    slideBack(ch, x, y);
    sfx.oops();
    G.wrong = (G.wrong || 0) + 1;
    if (inRow.length) band('row', r, inRow);
    if (inCol.length) band('col', c, inCol);
    const now = performance.now();
    if ((inRow.length || inCol.length) && now - G.lastSay > 5000) {
      G.lastSay = now;
      const what = ch.kind === 'top' ? TOPS[G.P.tops[ch.v]].name : CASES[G.P.cases[ch.v]].name, line = inRow.length ? W.row : W.col;
      say({ en: fill(line.en, { a: what.en }), pt: fill(line.pt, { a: what.pt }) });
    }
    return;
  }
  list[k] = ch.v;
  E.ghost.hidden = true;
  drawCake(k);
  pop(E.cells[k]);
  const s = E.stage.getBoundingClientRect(), [sx, sy] = spotOf(k, ch.kind);
  sparkle(s.left + sx, s.top + sy, SPARKS, 6, G.L.cs * 0.4);
  sfx.cgPut(G.P.N * G.P.N - gapsLeft());
  G.tutor = false;
  E.stage.dataset.gaps = gapsLeft();
  saveLevel();
  if (full()) win();
}
// A row or column glows softly, and the ones it clashes with wiggle.
function band(kind, i, clash) {
  const b = E.bands[kind === 'row' ? 0 : 1], L = G.L, N = G.P.N;
  const x = L.ox + L.pad + (kind === 'col' ? i * L.cs : 0), y = L.oy + L.pad + (kind === 'row' ? i * L.cs : 0);
  Object.assign(b.style, { translate: `${x}px ${y}px`, width: (kind === 'col' ? L.cs : L.cs * N) + 'px', height: (kind === 'row' ? L.cs : L.cs * N) + 'px' });
  b.hidden = false;
  b.classList.remove('cg-on');
  void b.offsetWidth;
  b.classList.add('cg-on');
  later(() => { b.hidden = true; }, 1800);
  clash.forEach((q) => { wiggle(E.cells[q]); E.cells[q].classList.add('cg-clash'); later(() => E.cells[q].classList.remove('cg-clash'), 1800); });
}
function pop(el) { if (el && !REDUCED) el.animate([{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 320, easing: 'ease-out' }); }
function wiggle(el) { if (el && !REDUCED) el.animate([{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' }); }

// ---------- the end of a tray ----------
function win() {
  G.won = true;
  E.stage.dataset.won = '1';
  saveLevel();
  E.done.won();   // the sticker is hers now, even if she leaves before the panel shows
  clearTimeout(G.hintT);
  hideHand();
  const N = G.P.N;
  // each row in turn bounces, with a rising note
  for (let r = 0; r < N; r++) later(() => { for (let c = 0; c < N; c++) pop(E.cells[r * N + c]); sfx.cgRow(r); }, 300 + r * 260);
  later(() => {
    sfx.fanfare();
    confetti(['#D92B43', '#FFD447', '#FF5FA0', '#C9A8FF', '#FFFFFF']);
    E.done.show(W.win);
    later(() => say(W.win), 500);
  }, 300 + N * 260 + 200);
}
function nextTray() { if (G) openTray(G.lv, G.won ? G.i + 1 : G.i, null); }
function againTray() { if (G) openTray(G.lv, G.i, null); }

// ---------- hints: a hand carries the right topping to a cupcake ----------
function armHint(ms) {
  if (!G) return;
  clearTimeout(G.hintT);
  G.hintT = setTimeout(() => { if (G && E && !E.screen.hidden) hint(); }, ms);
}
function hint() {
  if (!G || E.screen.hidden || G.won || !G.L || G.hints >= 3) return;
  if (G.drag) { armHint(6000); return; }
  G.hints++;
  armHint(15000);
  // the first cupcake still missing a topping (or a case), and what it needs
  let kind = 'top', k = G.top.findIndex((t) => t < 0);
  if (k < 0) { kind = 'case'; k = G.cas.findIndex((c) => c < 0); }
  if (k < 0) return;
  const v = kind === 'top' ? G.P.sol[k] : G.P.solC[k], ch = E.choices.find((c) => c.kind === kind && c.v === v);
  if (!ch) return;
  const carry = document.createElement('canvas');
  drawChoice(carry, kind, v, Math.round(kind === 'top' ? G.L.cs * 0.42 : G.L.cs * 0.64));
  showHand({ drag: [ch.el, spotOf(k, kind)], on: E.stage, carry, size: Math.max(52, Math.min(80, G.L.cs * 0.5)) });
}

addGame({
  id: 'cupcake-grid',
  name: W.name,
  tile: { color: '#FFF1C2', art: TILE },
  css: `
#game-cupcake-grid .play-stage { isolation: isolate; }
#game-cupcake-grid .cg-board { position: absolute; left: 0; top: 0; pointer-events: none; border-radius: 18px; box-shadow: var(--shadow); }
#game-cupcake-grid .cg-layer { position: absolute; inset: 0; pointer-events: none; }
#game-cupcake-grid .cg-cake { position: absolute; left: 0; top: 0; pointer-events: none; transform-origin: 50% 80%; z-index: 2; }
#game-cupcake-grid .cg-band { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 1; border-radius: 14px; background: rgba(255, 214, 80, .55);
  box-shadow: 0 0 0 4px rgba(255, 200, 61, .9); }
#game-cupcake-grid .cg-band.cg-on { animation: cg-band 1.8s ease-in-out both; }
@keyframes cg-band { 0% { opacity: 0; } 15%, 75% { opacity: 1; } 100% { opacity: 0; } }
#game-cupcake-grid .cg-clash { filter: drop-shadow(0 0 6px #FFB020) drop-shadow(0 0 2px #FFB020); }
#game-cupcake-grid .cg-bar { position: absolute; left: 0; top: 0; border-radius: 26px; background: var(--card); box-shadow: var(--shadow); }
#game-cupcake-grid .cg-choice { position: absolute; display: grid; place-items: center; border-radius: 20px; background: #FFF8EC; box-shadow: inset 0 0 0 3px rgba(42,51,80,.12); }
#game-cupcake-grid .cg-choice.cg-lift canvas { opacity: .35; }
#game-cupcake-grid .cg-choice.cg-armed { box-shadow: 0 0 0 4px #FFC83D, 0 0 18px 4px rgba(255, 200, 61, .6); animation: cg-bob 1.2s ease-in-out infinite; }
@keyframes cg-bob { 50% { translate: 0 -5px; } }
#game-cupcake-grid .cg-choice canvas { display: block; pointer-events: none; }
#game-cupcake-grid .cg-ghost { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 5; filter: drop-shadow(0 8px 6px rgba(30,41,68,.3)); }
#game-cupcake-grid .tools .size { padding: 4px 8px; }
`,
  sounds: {
    // a topping set down: a soft pop, a note higher as the tray fills
    cgPut: (m, t0, n) => { bubble(m, t0, penta(2 + (n % 10)), 0.09); mallet(m, t0 + 0.04, penta(4 + (n % 10)), 0.1, 0.4); },
    // a row done, at the end
    cgRow: (m, t0, r) => { bell(m, t0, penta(5 + r * 2), 0.08, 0.8); bell(m, t0 + 0.08, penta(7 + r * 2), 0.06, 0.8); },
  },
  build(el) {
    E = { ...el, cells: [], choices: [] };
    const st = el.stage, mk = (tag, cls) => { const x = document.createElement(tag); x.className = cls; st.append(x); return x; };
    E.board = mk('canvas', 'cg-board');
    E.bands = [mk('div', 'cg-band'), mk('div', 'cg-band')];
    E.bands.forEach((b) => { b.hidden = true; });
    E.layer = mk('div', 'cg-layer');
    E.bar = mk('div', 'cg-bar');
    E.ghost = mk('canvas', 'cg-ghost');
    E.ghost.hidden = true;
    E.done = donePanel(el.tray, [
      { label: W.next, icon: 'arrow', primary: true, onClick: nextTray },
      { label: W.again, icon: 'reset', onClick: againTray },
    ]);
    onLang(() => { if (G && !E.screen.hidden) { renderLevels(); E.cells.forEach((_, k) => drawCake(k)); } });
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => st.addEventListener(t, onUp));
  },
  show() {
    const n = saved.get('level', 4);
    if (!G) openLevel(LEVELS.some((l) => l.n === n) ? n : 4);
    else {
      layout();
      // left between the win and the celebration
      if (G.won && E.done.el.hidden) E.done.show(W.win);
      if (!G.won) armHint(4000);
    }
    renderLevels();
    if (G && !G.won) speakSoon();
  },
  hide() {
    if (!G) return;
    stopAll();
    arm(null);
    E.ghost.hidden = true;
  },
  away() { if (G) { if (G.drag) dropDrag(null); saveLevel(); } },
  // the stage changed size (a turn, the done panel coming or going): a drag in progress is put back
  layout() {
    if (!G || !E) return;
    if (G.L && G.L.Ws === E.stage.clientWidth && G.L.Hs === E.stage.clientHeight) return;
    if (G.drag) dropDrag(null);
    layout();
  },
});
