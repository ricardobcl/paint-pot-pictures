// games/icing-pipes.js: Icing Pipes. Pipe pieces lie on a baking tray; a tap turns a piece a quarter turn, and icing
// creeps from the piping bag through every piece joined to it, until it reaches the cupcake and ices it. At 4, a row
// of three or four straight pieces; at 5, corners on a 4 x 4 tray; at 6+, two bags of different icing for two
// cupcakes on a 5 x 5 tray, with a bridge where their pipes cross and a few spare pieces. Every puzzle is made from
// its number, so it is always the same one, and always has a way through. There are no locked levels.
const saved = gameStore('icing-pipes');
let G = null;   // the puzzle being played
let E = null;   // the screen's parts

const INK = '#2A3350';
// Sides and directions: 0 up, 1 right, 2 down, 3 left. A piece's openings are bits: 1 up, 2 right, 4 down, 8 left.
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const OPP = (d) => (d + 2) % 4;
const turnMask = (m, r) => { r &= 3; return ((m << r) | (m >> (4 - r))) & 15; };
const BASE = { I: 0b0101, L: 0b0011 };   // a straight piece up and down, a corner up and right, before turning
const LEVELS = [
  { n: 4, label: { en: 'A row of straight pieces', pt: 'Uma fila de peças direitas' } },
  { n: 5, label: { en: 'Corners on a bigger tray', pt: 'Curvas num tabuleiro maior' } },
  { n: 6, label: { en: 'Two icings, two cupcakes, and a bridge', pt: 'Duas coberturas, dois queques e uma ponte' } },
];
const lvOf = (n) => LEVELS.find((l) => l.n === n) || LEVELS[0];
// The icings: the pipe's fill, its darker edge, and a light streak.
const ICINGS = {
  pink: { c: '#FF8FC0', d: '#E2679F', l: '#FFD0E5', name: { en: 'pink', pt: 'cor-de-rosa', ptm: 'cor-de-rosa' } },
  blue: { c: '#7DB8FF', d: '#4F8FE0', l: '#D3E7FF', name: { en: 'blue', pt: 'azul', ptm: 'azul' } },
  lemon: { c: '#FFE066', d: '#E5B92E', l: '#FFF4BF', name: { en: 'yellow', pt: 'amarela', ptm: 'amarelo' } },
  mint: { c: '#8FE0B5', d: '#4FBF86', l: '#D6F7E5', name: { en: 'green', pt: 'verde', ptm: 'verde' } },
  choc: { c: '#9A6644', d: '#714428', l: '#C9A07F', name: { en: 'chocolate', pt: 'de chocolate', ptm: 'de chocolate' } },
};
const MIX = { c: '#C7A2F0', d: '#9C74D6', l: '#ECDDFF' };   // two icings that met
const ONE = ['pink', 'blue', 'lemon', 'mint', 'choc'];
// Two icings for two cupcakes: never two a child could mix up, and each has its own mark (a heart, a star).
const PAIRS = [['pink', 'blue'], ['lemon', 'choc'], ['mint', 'pink'], ['blue', 'lemon'], ['pink', 'choc'], ['mint', 'blue']];
const MARKS = ['heart', 'star'];
const CASES = ['#FF9CC2', '#A3CCFF', '#FFE48A', '#9BE3C1', '#D2B7F8', '#FFC59E'];
const W = {
  name: { en: 'Icing Pipes', pt: 'Canos de Cobertura' },
  go: { en: 'Turn the pieces, so the icing gets to the cupcake!', pt: 'Roda as peças, para a cobertura chegar ao queque!' },
  go2: { en: 'The {a} icing to the {a} cupcake, and the {b} icing to the {b} one!', pt: 'A cobertura {a} para o queque {am}, e a {b} para o queque {bm}!' },
  win: { en: 'Yummy! All iced!', pt: 'Que delícia! Tudo coberto!' },
  next: { en: 'Next tray', pt: 'Próximo tabuleiro' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  piece: { en: 'A pipe piece. Tap to turn it.', pt: 'Uma peça de cano. Toca para a rodar.' },
  bridge: { en: 'A bridge. It stays as it is.', pt: 'Uma ponte. Fica como está.' },
};

// ---------- puzzles ----------
const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pickOf = (R, a) => a[Math.floor(R() * a.length)];
const stepOf = (P, c, d) => { const x = (c % P.w) + DX[d], y = Math.floor(c / P.w) + DY[d]; return x < 0 || y < 0 || x >= P.w || y >= P.h ? -1 : y * P.w + x; };
function shuffled(R, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// A winding way from cell `start` to cell `goal` that visits no cell twice and stays out of `avoid`, except to cross
// one of its straight pieces at right angles when `cross` (a map of cell: its piece's openings) allows: then the way
// goes straight over it, as a bridge. Its cells, or null.
function wayFrom(R, P, start, goal, avoid, cross, minLen, maxLen) {
  let budget = 4000;
  const path = [start], seen = new Set([start]);
  const go = (c) => {
    if (--budget < 0) return false;
    if (c === goal) return path.length >= minLen;
    if (path.length >= maxLen) return false;
    for (const d of shuffled(R, [0, 1, 2, 3])) {
      const n = stepOf(P, c, d);
      if (n < 0 || seen.has(n)) continue;
      if (avoid.has(n)) {
        // over a straight piece of the other way, at right angles, and straight on out of it
        const m = cross && cross.get(n), across = d % 2 ? 0b0101 : 0b1010;
        if (m !== across || n === goal) continue;
        const n2 = stepOf(P, n, d);
        if (n2 < 0 || seen.has(n2) || avoid.has(n2)) continue;
        path.push(n, n2); seen.add(n); seen.add(n2);
        if (go(n2)) return true;
        path.length -= 2; seen.delete(n); seen.delete(n2);
        continue;
      }
      path.push(n); seen.add(n);
      if (go(n)) return true;
      path.pop(); seen.delete(n);
    }
    return false;
  };
  return go(start) ? path : null;
}
// The piece each cell of a way needs: in from side `inSide` of the first cell, out of side `outSide` of the last.
function piecesOf(P, way, inSide, outSide) {
  return way.map((c, k) => {
    const into = k ? sideTo(P, c, way[k - 1]) : inSide, out = k < way.length - 1 ? sideTo(P, c, way[k + 1]) : outSide;
    const m = (1 << into) | (1 << out);
    if (m === 0b0101 || m === 0b1010) return { t: 'I', sol: m === 0b0101 ? 0 : 1, m };
    return { t: 'L', sol: [0, 1, 2, 3].find((r) => turnMask(BASE.L, r) === m), m };
  });
}
const sideTo = (P, a, b) => [0, 1, 2, 3].find((d) => stepOf(P, a, d) === b);
function makePuzzle(lv, i) {
  const seed = lv.n * 7919 + i * 104729 + 13, R = seeded(seed);
  for (let tries = 0; tries < 400; tries++) {
    let P;
    if (lv.n === 4) {
      const len = 3 + Math.floor(R() * 2), across = R() < 0.6;
      P = { w: across ? len : 1, h: across ? 1 : len };
      const way = Array.from({ length: len }, (_, k) => k);
      P.cells = Array.from({ length: len }, () => null);
      piecesOf(P, way, across ? 3 : 0, across ? 1 : 2).forEach((p, k) => { P.cells[way[k]] = { t: p.t, sol: p.sol, way: 0 }; });
      P.ways = [way];
      P.srcs = [{ cell: 0, d: across ? 3 : 0, ic: pickOf(R, ONE) }];
      P.sinks = [{ cell: len - 1, d: across ? 1 : 2, src: 0 }];
    } else if (lv.n === 5) {
      P = { w: 4, h: 4 };
      P.cells = Array(16).fill(null);
      const fromTop = R() < 0.35, toBottom = R() < 0.4;
      const sx = Math.floor(R() * 4), gx = Math.floor(R() * 4);
      const start = fromTop ? sx : sx * 4, goal = toBottom ? 12 + gx : gx * 4 + 3;
      if (start === goal) continue;
      const way = wayFrom(R, P, start, goal, new Set(), null, 6, 11);
      if (!way) continue;
      const ps = piecesOf(P, way, fromTop ? 0 : 3, toBottom ? 2 : 1);
      if (ps.filter((p) => p.t === 'L').length < 3) continue;
      ps.forEach((p, k) => { P.cells[way[k]] = { t: p.t, sol: p.sol, way: 0 }; });
      P.ways = [way];
      P.srcs = [{ cell: start, d: fromTop ? 0 : 3, ic: pickOf(R, ONE) }];
      P.sinks = [{ cell: goal, d: toBottom ? 2 : 1, src: 0 }];
    } else {
      P = { w: 5, h: 5 };
      P.cells = Array(25).fill(null);
      // two bags on the left, two cupcakes on the right; the ways swap rows, so they cross
      const a = Math.floor(R() * 2), b = 3 + Math.floor(R() * 2), ga = 3 + Math.floor(R() * 2), gb = Math.floor(R() * 2);
      const wayA = wayFrom(R, P, a * 5, ga * 5 + 4, new Set(), null, 5, 9);
      if (!wayA) continue;
      const psA = piecesOf(P, wayA, 3, 1), cross = new Map(wayA.map((c, k) => [c, psA[k].m]));
      if (cross.has(b * 5) || cross.has(gb * 5 + 4)) continue;
      const wayB = wayFrom(R, P, b * 5, gb * 5 + 4, new Set(wayA), cross, 6, 10);
      if (!wayB) continue;
      const bridges = wayB.filter((c) => cross.has(c));
      if (bridges.length < 1 || bridges.length > 2) continue;
      const psB = piecesOf(P, wayB, 3, 1);
      if (psA.concat(psB).filter((p) => p.t === 'L').length < 4) continue;
      psA.forEach((p, k) => { P.cells[wayA[k]] = { t: p.t, sol: p.sol, way: 0 }; });
      psB.forEach((p, k) => { P.cells[wayB[k]] = bridges.includes(wayB[k]) ? { t: 'X', sol: 0, way: 2 } : { t: p.t, sol: p.sol, way: 1 }; });
      // a few spare pieces in the gaps, which go nowhere in particular
      const gaps = shuffled(R, P.cells.map((c, k) => (c ? -1 : k)).filter((k) => k >= 0));
      gaps.slice(0, 2 + Math.floor(R() * 2)).forEach((k) => { P.cells[k] = { t: R() < 0.5 ? 'I' : 'L', sol: -1, way: -1 }; });
      P.ways = [wayA, wayB];
      const pair = pickOf(R, PAIRS);
      P.srcs = [{ cell: a * 5, d: 3, ic: pair[0], mark: MARKS[0] }, { cell: b * 5, d: 3, ic: pair[1], mark: MARKS[1] }];
      P.sinks = [{ cell: ga * 5 + 4, d: 1, src: 0 }, { cell: gb * 5 + 4, d: 1, src: 1 }];
    }
    P.seed = seed;
    P.cases = P.sinks.map((s) => (P.srcs[s.src].mark ? ICINGS[P.srcs[s.src].ic].c : pickOf(R, CASES)));
    P.rots = scramble(P, R);
    if (!P.rots) continue;
    return P;
  }
  return null;
}
function puzzleFor(lv, i) { return makePuzzle(lv, i) || makePuzzle(lv, i + 1000) || makePuzzle(lv, 0); }
const rightTurn = (cl, r) => (cl.t === 'I' ? (r - cl.sol) % 2 === 0 : cl.t === 'L' ? r === cl.sol : true);
// How the pieces lie at the start: nearly all of the way's pieces turned wrong, and never already joined up.
function scramble(P, R) {
  for (let t = 0; t < 40; t++) {
    const rots = P.cells.map((cl) => {
      if (!cl || cl.t === 'X') return 0;
      if (cl.way < 0) return Math.floor(R() * 4);
      if (R() < (P.w * P.h <= 4 ? 0.12 : 0.18)) return cl.sol;
      const wrong = [0, 1, 2, 3].filter((r) => !rightTurn(cl, r));
      return pickOf(R, wrong);
    });
    const wrongs = P.cells.filter((cl, k) => cl && cl.way >= 0 && cl.t !== 'X' && !rightTurn(cl, rots[k])).length;
    if (wrongs < Math.min(2, P.cells.filter((cl) => cl && cl.t !== 'X').length) || flowOf(P, rots).won) continue;
    return rots;
  }
  return null;
}

// ---------- the icing's way ----------
// A cell's channels: one for a straight piece or a corner, two for a bridge (across, and over it).
function chans(P, rots, c) {
  const cl = P.cells[c];
  if (!cl) return [];
  if (cl.t === 'X') return [0b1010, 0b0101];
  return [turnMask(BASE[cl.t], rots[c])];
}
// Where each bag's icing gets to: each channel's icings (by bag) and how far along it is, and each cupcake's icings.
function flowOf(P, rots) {
  const reach = new Map(), far = new Map(), got = P.sinks.map(() => new Set());
  P.srcs.forEach((s, si) => {
    const seen = new Map(), q = [];
    const enter = (c, side, dist) => {
      const k = chans(P, rots, c).findIndex((m) => m & (1 << side));
      if (k < 0) return;
      const key = c * 2 + k;
      if (seen.has(key)) return;
      seen.set(key, dist);
      q.push([c, k, dist]);
    };
    enter(s.cell, s.d, 0);
    while (q.length) {
      const [c, k, dist] = q.shift(), m = chans(P, rots, c)[k];
      for (let d = 0; d < 4; d++) {
        if (!(m & (1 << d))) continue;
        const n = stepOf(P, c, d);
        if (n < 0) { P.sinks.forEach((sk, j) => { if (sk.cell === c && sk.d === d) got[j].add(si); }); continue; }
        enter(n, OPP(d), dist + 1);
      }
    }
    seen.forEach((dist, key) => {
      if (!reach.has(key)) reach.set(key, new Set());
      reach.get(key).add(si);
      far.set(key, Math.min(far.has(key) ? far.get(key) : 99, dist));
    });
  });
  const iced = P.sinks.map((sk, j) => got[j].size === 1 && got[j].has(sk.src));
  return { reach, far, got, iced, won: iced.every(Boolean) };
}
const icingOf = (P, set) => (!set || !set.size ? null : set.size > 1 ? 'mix' : P.srcs[[...set][0]].ic);
const paintOf = (k) => (k === 'mix' ? MIX : ICINGS[k]);

// ---------- saving: per level, which puzzle, how its pieces lie, and whether it's done ----------
function loadLevel(n) {
  const v = saved.get('p' + n, null), o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  return {
    i: Number.isInteger(o.i) && o.i >= 0 && o.i < 100000 ? o.i : 0,
    rots: Array.isArray(o.rots) && o.rots.length <= 25 && o.rots.every((r) => Number.isInteger(r) && r >= 0 && r < 4) ? o.rots : null,
    won: o.won === true,
  };
}
function saveLevel() {
  if (G) saved.set('p' + G.lv.n, { i: G.i, rots: G.rots.slice(), won: G.won });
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
// One channel of a piece, as it lies before turning: m is its openings (up and down, left and right, or a corner).
// Drawn as a tube of cream, or full of icing with a light streak, outlined along its sides; open at the cell's edges.
function drawTube(c, S, m, fill, over) {
  const w = S * 0.36, r = S * 0.5, ink = Math.max(1.4, S * 0.022);
  const P = fill ? paintOf(fill) : null;
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  const body = new Path2D(), sides = [], streak = new Path2D();
  if (m === 0b0101 || m === 0b1010) {
    const v = m === 0b0101;
    if (v) { body.rect(r - w / 2, 0, w, S); sides.push([[r - w / 2, 0], [r - w / 2, S]], [[r + w / 2, 0], [r + w / 2, S]]); streak.moveTo(r - w * 0.18, 0); streak.lineTo(r - w * 0.18, S); }
    else { body.rect(0, r - w / 2, S, w); sides.push([[0, r - w / 2], [S, r - w / 2]], [[0, r + w / 2], [S, r + w / 2]]); streak.moveTo(0, r - w * 0.18); streak.lineTo(S, r - w * 0.18); }
  } else {
    // a corner: a quarter ring round the corner of the cell between its two openings
    const open = [0, 1, 2, 3].filter((d) => m & (1 << d)), cx = open.includes(1) ? S : 0, cy = open.includes(2) ? S : 0;
    // the angles from that corner to the middles of the two openings
    let [s0, s1] = open.map((d) => Math.atan2(r + DY[d] * r - cy, r + DX[d] * r - cx));
    if (Math.abs(s1 - s0) > Math.PI) { if (s1 < s0) s1 += Math.PI * 2; else s0 += Math.PI * 2; }
    const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
    body.arc(cx, cy, r + w / 2, lo, hi);
    body.arc(cx, cy, r - w / 2, hi, lo, true);
    body.closePath();
    sides.push({ arc: [cx, cy, r + w / 2, lo, hi] }, { arc: [cx, cy, r - w / 2, lo, hi] });
    streak.arc(cx, cy, r - w * 0.18, lo, hi);
  }
  if (over) {
    // a bridge: a soft shadow under it first
    c.save();
    c.shadowColor = 'rgba(30,41,68,.35)';
    c.shadowBlur = S * 0.06;
    c.fillStyle = '#FFFFFF';
    c.fill(body);
    c.restore();
  }
  c.fillStyle = P ? P.c : '#FFF6E6';
  c.fill(body);
  if (P) {
    c.strokeStyle = P.l;
    c.lineWidth = w * 0.16;
    c.lineCap = 'round';
    c.stroke(streak);
    c.lineCap = 'butt';
  } else {
    // an empty tube: a soft shadow inside along one side
    c.strokeStyle = 'rgba(201,160,99,.28)';
    c.lineWidth = w * 0.18;
    c.stroke(streak);
  }
  c.strokeStyle = INK;
  c.lineWidth = ink * 2;
  sides.forEach((s) => {
    c.beginPath();
    if (s.arc) c.arc(...s.arc);
    else { c.moveTo(...s[0]); c.lineTo(...s[1]); }
    c.stroke();
  });
  // a silver collar at each end, where it joins the next piece: the joins show how a piece lies
  for (let d = 0; d < 4; d++) {
    if (!(m & (1 << d))) continue;
    const cw = w * 1.32, cl = S * 0.09, mx = r + DX[d] * r, my = r + DY[d] * r;
    const box = d % 2 ? [d === 1 ? S - cl : 0, my - cw / 2, cl, cw] : [mx - cw / 2, d === 2 ? S - cl : 0, cw, cl];
    const p = rrectP(...box, S * 0.025);
    c.fillStyle = '#E3E9F5';
    c.fill(p);
    c.lineWidth = ink * 1.6;
    c.stroke(p);
  }
}
function drawPiece(k) {
  const cl = G.P.cells[k], el = E.pieces[k], S = G.L.cs;
  if (!cl || !el) return;
  const c = fresh(el, S);
  if (cl.t === 'X') {
    drawTube(c, S, 0b1010, G.disp.get(k * 2) || null, false);
    drawTube(c, S, 0b0101, G.disp.get(k * 2 + 1) || null, true);
    // the bridge's little rails
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1.2, S * 0.02);
    c.setLineDash([S * 0.03, S * 0.06]);
    [S * 0.27, S * 0.73].forEach((x) => { c.beginPath(); c.moveTo(x, S * 0.16); c.lineTo(x, S * 0.84); c.stroke(); });
    c.setLineDash([]);
    return;
  }
  drawTube(c, S, BASE[cl.t], G.disp.get(k * 2) || null, false);
}
// The tray: a square of biscuit for every cell, sprinkles on the empty ones.
function drawBoard() {
  const P = G.P, L = G.L, cs = L.cs, c = fresh(E.board, L.bw, L.bh), R = seeded(P.seed + 3), ink = Math.max(1.4, cs * 0.02);
  const tray = rrectP(1.5, 1.5, L.bw - 3, L.bh - 3, cs * 0.22);
  c.fillStyle = '#C9D3E6';
  c.fill(tray);
  c.lineWidth = 3;
  c.strokeStyle = INK;
  c.stroke(tray);
  c.fillStyle = 'rgba(255,255,255,.45)';
  c.fill(rrectP(cs * 0.08, cs * 0.06, L.bw - cs * 0.16, cs * 0.07, cs * 0.03));
  const g = L.gap;
  for (let k = 0; k < P.w * P.h; k++) {
    const x = L.pad + (k % P.w) * cs, y = L.pad + Math.floor(k / P.w) * cs, cl = P.cells[k];
    const sq = rrectP(x + g, y + g, cs - 2 * g, cs - 2 * g, cs * 0.14);
    inked(c, [sq], cl ? '#F6D9A8' : '#EBC791', ink);
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fill(rrectP(x + g * 2.2, y + g * 2.2, cs - 4.4 * g, cs * 0.06, cs * 0.03));
    if (!cl) {
      const cols = ['#FF6FA0', '#4BA6E6', '#FFD447', '#57C15A', '#B98CFF', '#FFFFFF'];
      for (let s = 0; s < 6; s++) {
        c.save();
        c.translate(x + cs * (0.25 + R() * 0.5), y + cs * (0.25 + R() * 0.5));
        c.rotate(R() * 3);
        c.fillStyle = cols[s % cols.length];
        c.fill(rrectP(-cs * 0.05, -cs * 0.017, cs * 0.1, cs * 0.034, cs * 0.017));
        c.restore();
      }
    }
  }
}
// A piping bag, its nozzle pointing right, S long: the bag full of icing, a twist at its end, a silver nozzle.
function drawBag(cv, S, ic, mark) {
  const c = fresh(cv, S), P = ICINGS[ic], ink = Math.max(1.3, S * 0.022);
  const bag = path2((p) => { p.moveTo(S * 0.1, S * 0.2); p.quadraticCurveTo(S * 0.45, S * 0.22, S * 0.72, S * 0.42); p.lineTo(S * 0.72, S * 0.58); p.quadraticCurveTo(S * 0.45, S * 0.78, S * 0.1, S * 0.8); p.quadraticCurveTo(S * 0.02, S * 0.5, S * 0.1, S * 0.2); p.closePath(); });
  inked(c, [bag], P.c, ink);
  c.fillStyle = 'rgba(255,255,255,.5)';
  c.beginPath(); c.ellipse(S * 0.32, S * 0.35, S * 0.13, S * 0.04, 0.12, 0, 7); c.fill();
  const twist = path2((p) => { p.moveTo(S * 0.11, S * 0.3); p.lineTo(S * 0.02, S * 0.24); p.lineTo(S * 0.0 + ink, S * 0.5); p.lineTo(S * 0.02, S * 0.76); p.lineTo(S * 0.11, S * 0.7); p.closePath(); });
  inked(c, [twist], P.d, ink * 0.8);
  const noz = path2((p) => { p.moveTo(S * 0.7, S * 0.38); p.lineTo(S * 0.98, S * 0.44); p.lineTo(S * 0.98, S * 0.56); p.lineTo(S * 0.7, S * 0.62); p.closePath(); });
  inked(c, [noz], '#DCE4F2', ink);
  c.strokeStyle = 'rgba(42,51,80,.35)';
  c.lineWidth = ink;
  [0.79, 0.88].forEach((x) => { c.beginPath(); c.moveTo(S * x, S * (0.4 + (x - 0.7) * 0.2)); c.lineTo(S * x, S * (0.6 - (x - 0.7) * 0.2)); c.stroke(); });
  if (mark) drawMark(c, mark, S * 0.38, S * 0.53, S * 0.2, ink * 0.8);
}
// A heart or a star, the mark on a bag and on the cupcake its icing is for.
function drawMark(c, mark, x, y, s, ink) {
  const p = new Path2D();
  if (mark === 'heart') {
    p.moveTo(x, y + s * 0.42);
    p.bezierCurveTo(x - s * 0.62, y + s * 0.02, x - s * 0.42, y - s * 0.5, x, y - s * 0.18);
    p.bezierCurveTo(x + s * 0.42, y - s * 0.5, x + s * 0.62, y + s * 0.02, x, y + s * 0.42);
  } else {
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = (k % 2 ? 0.22 : 0.52) * s; p[k ? 'lineTo' : 'moveTo'](x + d * Math.cos(a), y + d * Math.sin(a) + s * 0.04); }
  }
  p.closePath();
  inked(c, [p], '#FFFFFF', ink);
}
// A cupcake standing in a case of colour `cas`, on a canvas S across and 1.25 S tall, its feet at the bottom: plain,
// or with a swirl of icing and a cherry.
function drawCupcake(cv, S, cas, ic, mark) {
  const c = fresh(cv, S, Math.round(S * 1.25)), ink = Math.max(1.3, S * 0.022), x = S / 2, y = S * 1.18, ht = 0.36 * S, tw = 0.36 * S, bw = 0.26 * S;
  c.lineJoin = c.lineCap = 'round';
  const cs = path2((p) => { p.moveTo(x - tw, y - ht); p.lineTo(x + tw, y - ht); p.lineTo(x + bw, y); p.quadraticCurveTo(x, y + 0.04 * S, x - bw, y); p.closePath(); });
  inked(c, [cs], cas, ink);
  c.save(); c.clip(cs); c.strokeStyle = 'rgba(42,51,80,.22)'; c.lineWidth = ink;
  for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x + (k / 3.5) * tw, y - ht); c.lineTo(x + (k / 3.5) * bw, y + 0.05 * S); c.stroke(); }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = ink * 2; c.stroke(cs);
  const dome = path2((p) => { p.moveTo(x - tw * 1.06, y - ht); p.bezierCurveTo(x - tw, y - ht - 0.3 * S, x + tw, y - ht - 0.3 * S, x + tw * 1.06, y - ht); p.closePath(); });
  inked(c, [dome], '#E8A257', ink);
  if (mark) drawMark(c, mark, x, y - ht * 0.5, S * 0.2, ink * 0.8);
  if (!ic) return;
  const P = paintOf(ic), base = y - ht - 0.08 * S;
  // three rings of icing, smaller and smaller, and a tip
  const rings = [[0.42, 0.1, 0], [0.32, 0.09, 0.12], [0.21, 0.08, 0.23]].map(([rw, rh, up]) => path2((p) => p.ellipse(x, base - up * S, rw * S, rh * S, 0, 0, 7)));
  const tip = path2((p) => { p.moveTo(x - 0.1 * S, base - 0.26 * S); p.quadraticCurveTo(x - 0.03 * S, base - 0.42 * S, x + 0.08 * S, base - 0.4 * S); p.quadraticCurveTo(x + 0.02 * S, base - 0.33 * S, x + 0.1 * S, base - 0.26 * S); p.closePath(); });
  [...rings, tip].forEach((r) => inked(c, [r], P.c, ink));
  c.fillStyle = P.l;
  [[-0.2, 0.02], [-0.14, -0.1], [-0.07, -0.21]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse(x + dx * S, base + dy * S, 0.06 * S, 0.025 * S, -0.3, 0, 7); c.fill(); });
  // sprinkles
  const cols = ['#FF6FA0', '#4BA6E6', '#FFD447', '#57C15A', '#B98CFF', '#FFFFFF'];
  [[-0.24, 0.03, 0.6], [0.2, 0.02, -0.5], [0.05, 0.05, 1.3], [-0.12, -0.09, 2], [0.16, -0.1, 0.3], [0, -0.2, -1], [-0.03, -0.01, 0.9]].forEach(([dx, dy, a], i) => {
    c.save(); c.translate(x + dx * S, base + dy * S); c.rotate(a);
    c.fillStyle = cols[i % cols.length]; c.fill(rrectP(-0.035 * S, -0.012 * S, 0.07 * S, 0.024 * S, 0.012 * S));
    c.restore();
  });
}

// Where the icing leaves the tray: a short pipe, out of the bottom (side 2) or out to the right and bending down (side
// 1), ending in a nozzle pointing down at the cupcake. Full of icing once the icing gets there.
function drawSpout(cv, S, d, fill) {
  const c = fresh(cv, S), w = S * 0.36, ink = Math.max(1.4, S * 0.022), P = fill ? paintOf(fill) : null;
  const tube = new Path2D();
  let tipX = S / 2, tipY = S * 0.42;
  if (d === 2) tube.rect(S / 2 - w / 2, 0, w, S * 0.22);
  else {
    // out to the right, then round a bend and down
    const r0 = S * 0.18, cx = S * 0.18, cy = S / 2 + r0 + w / 2;
    tube.moveTo(0, S / 2 - w / 2);
    tube.lineTo(cx, S / 2 - w / 2);
    tube.arc(cx, cy, r0 + w, -Math.PI / 2, 0);
    tube.lineTo(cx + r0, cy);
    tube.arc(cx, cy, r0, 0, -Math.PI / 2, true);
    tube.lineTo(0, S / 2 + w / 2);
    tube.closePath();
    tipX = cx + r0 + w / 2;
    tipY = cy + S * 0.2;
  }
  c.lineJoin = 'round';
  c.fillStyle = P ? P.c : '#FFF6E6';
  c.fill(tube);
  c.strokeStyle = INK;
  c.lineWidth = ink * 2;
  c.stroke(tube);
  // the nozzle, silver, its tip pointing down
  const top = d === 2 ? S * 0.2 : tipY - S * 0.2;
  const noz = path2((p) => { p.moveTo(tipX - w * 0.62, top); p.lineTo(tipX + w * 0.62, top); p.lineTo(tipX + w * 0.2, tipY); p.lineTo(tipX - w * 0.2, tipY); p.closePath(); });
  inked(c, [noz], '#DCE4F2', ink);
  c.strokeStyle = 'rgba(42,51,80,.35)';
  c.lineWidth = ink;
  c.beginPath(); c.moveTo(tipX - w * 0.42, top + (tipY - top) * 0.45); c.lineTo(tipX + w * 0.42, top + (tipY - top) * 0.45); c.stroke();
  if (P) {
    // a drop of icing at the tip
    c.fillStyle = P.c;
    c.beginPath(); c.ellipse(tipX, tipY + S * 0.02, w * 0.18, S * 0.035, 0, 0, 7); c.fill();
  }
}

// ---------- the tile and the level buttons ----------
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="20" y="12" width="42" height="42" rx="8" fill="#F6D9A8" ${INKLINE}/>
  <rect x="62" y="12" width="42" height="42" rx="8" fill="#F6D9A8" ${INKLINE}/>
  <path d="M20 25.5H62" stroke="#2A3350" stroke-width="3"/><path d="M20 40.5H62" stroke="#2A3350" stroke-width="3"/>
  <rect x="20" y="27" width="42" height="12" fill="#FF8FC0"/>
  <path d="M62 27A27 27 0 0 1 89 54H75A13 13 0 0 0 62 41Z" fill="#FF8FC0"/>
  <path d="M62 25.5A28.5 28.5 0 0 1 90.5 54M62 40.5A13.5 13.5 0 0 1 75.5 54" fill="none" stroke="#2A3350" stroke-width="3"/>
  <path d="M24 30.5H60M64 30.5A22 22 0 0 1 85 52" fill="none" stroke="#FFD0E5" stroke-width="3" stroke-linecap="round"/>
  <path d="M4 20Q4 33 4 46L14 41V25Z" fill="#E2679F" ${INKLINE}/>
  <path d="M11 22Q18 26 21 33V37Q18 44 11 48Z" fill="#FF8FC0" ${INKLINE}/>
  <path d="M64 86H104L97 112H71Z" fill="#A3CCFF" ${INKLINE}/>
  <path d="M60 86Q84 60 108 86Z" fill="#E8A257" ${INKLINE}/>
  <ellipse cx="84" cy="78" rx="21" ry="8" fill="#FF8FC0" ${INKLINE}/>
  <ellipse cx="84" cy="70" rx="15" ry="7" fill="#FF8FC0" ${INKLINE}/>
  <path d="M77 66Q81 54 90 57Q85 61 91 66Z" fill="#FF8FC0" ${INKLINE}/>
  <path d="M86 57Q88 52 92 50" fill="none" stroke="#2A3350" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="86" cy="58" r="5" fill="#D92B43" ${INKLINE}/>
</svg>`;
const levelIcon = (lv) => {
  const sq = (x, y) => `<rect x="${x}" y="${y}" width="12" height="12" rx="2.5" fill="#F6D9A8" stroke="#2A3350" stroke-width="1.6"/>`;
  let out = '';
  if (lv.n === 4) out = [2, 14, 26].map((x) => sq(x, 14)).join('') + '<path d="M2 20H38" stroke="#2A3350" stroke-width="6.5"/><path d="M2 20H38" stroke="#FF8FC0" stroke-width="3.5"/>';
  else if (lv.n === 5) out = sq(4, 4) + sq(16, 4) + sq(16, 16) + sq(16, 28) + sq(28, 28) + '<path d="M4 10H22V34H38" fill="none" stroke="#2A3350" stroke-width="6.5" stroke-linejoin="round"/><path d="M4 10H22V34H38" fill="none" stroke="#FF8FC0" stroke-width="3.5" stroke-linejoin="round"/>';
  else out = [4, 16, 28].map((y) => sq(16, y)).join('') + sq(4, 16) + sq(28, 16) + '<path d="M2 22H38" stroke="#2A3350" stroke-width="6.5"/><path d="M2 22H38" stroke="#7DB8FF" stroke-width="3.5"/>' +
    '<path d="M22 2V38" stroke="#2A3350" stroke-width="7.5"/><path d="M22 2V38" stroke="#FF8FC0" stroke-width="3.5"/>';
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
};
function renderLevels() {
  renderSizes(E.tools, LEVELS.map((l) => ({ n: l.n, shown: '' })), G ? G.lv.n : 4, (x) => levelIcon(lvOf(x.n)), (x) => tr(lvOf(x.n).label), (n) => {
    saved.set('level', n);
    openLevel(n);
    renderLevels();
  });
}

// ---------- a puzzle in play ----------
function openLevel(n) {
  const lv = lvOf(n), st = loadLevel(lv.n);
  openPuzzle(lv, st.i, st.rots, st.won);
}
function openPuzzle(lv, i, rots, won) {
  stopAll();
  const P = puzzleFor(lv, i);
  const ok = rots && rots.length === P.w * P.h;
  G = { lv, i, P, rots: ok ? rots.slice() : P.rots.slice(), turns: null, disp: new Map(), won: false, timers: new Set(), pend: [], tutor: i === 0, said: false, hints: 0, iced: P.sinks.map(() => false) };
  G.turns = G.rots.slice();
  // a saved puzzle marked done that isn't joined up (junk) is played again
  const f = flowOf(P, G.rots);
  G.won = won && f.won;
  if (!G.won && f.won) G.rots = P.rots.slice(), G.turns = G.rots.slice();
  build3();
  E.done.hide();
  E.stage.dataset.level = lv.n;
  E.stage.dataset.puzzle = i;
  E.stage.dataset.won = G.won ? '1' : '';
  // what the icing reaches now, shown at once
  const now = flowOf(P, G.rots);
  now.reach.forEach((set, key) => G.disp.set(key, icingOf(P, set)));
  G.iced = now.iced.slice();
  G.spout = now.got.map((set) => icingOf(P, set));
  saveLevel();
  layout();
  if (G.won) { E.done.show(W.win, false); return; }
  armHint(G.tutor ? 2500 : 12000);
  G.speech = P.srcs.length > 1 ? pairWords(W.go2, { a: ICINGS[P.srcs[0].ic].name, b: ICINGS[P.srcs[1].ic].name }) : W.go;
  speakSoon();
}
// The words for two icings: in Portuguese "a cobertura amarela" but "o queque amarelo", so each has both forms.
const pairWords = (line, vars) => ({ en: fill(line.en, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v.en]))),
  pt: fill(line.pt, Object.fromEntries(Object.entries(vars).flatMap(([k, v]) => [[k, v.pt], [k + 'm', v.ptm]]))) });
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
  G.timers.forEach((id) => clearTimeout(id));
  G.timers.clear();
  clearTimeout(G.hintT);
  hideHand();
}
// The pieces, bags and cupcakes for this puzzle, as elements on the stage.
function build3() {
  E.layer.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  E.layer.textContent = '';
  const P = G.P;
  E.pieces = P.cells.map((cl, k) => {
    if (!cl) return null;
    const cv = document.createElement('canvas');
    cv.className = 'ip-piece' + (cl.t === 'X' ? ' ip-bridge' : '');
    cv.dataset.cell = k;
    cv.dataset.type = cl.t;
    cv.dataset.sol = cl.sol;
    cv.dataset.way = cl.way;
    cv.setAttribute('role', 'img');
    cv.tabIndex = 0;
    E.layer.append(cv);
    return cv;
  });
  E.bags = P.srcs.map((s, j) => { const cv = document.createElement('canvas'); cv.className = 'ip-bag'; cv.dataset.src = j; E.layer.append(cv); return cv; });
  E.cakes = P.sinks.map((s, j) => { const cv = document.createElement('canvas'); cv.className = 'ip-cake'; cv.dataset.sink = j; E.layer.append(cv); return cv; });
  E.spouts = P.sinks.map((s, j) => { const cv = document.createElement('canvas'); cv.className = 'ip-spout'; cv.dataset.sink = j; E.layer.append(cv); return cv; });
  E.stage.dataset.pieces = E.pieces.filter(Boolean).length;
}

// ---------- layout ----------
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const Ws = E.stage.clientWidth, Hs = E.stage.clientHeight;
  if (Ws < 120 || Hs < 120) return;
  const P = G.P, side = (d) => P.srcs.some((s) => s.d === d) || P.sinks.some((s) => s.d === d);
  // room round the tray for the bags (left or top) and the cupcakes under their spouts (right or below)
  const lowE = P.sinks.some((s) => s.d === 1 && Math.floor(s.cell / P.w) === P.h - 1);
  const ml = side(3) ? 1.05 : 0.3, mr = side(1) ? 1.05 : 0.3, mt = side(0) ? 1.05 : 0.3, mb = side(2) ? 1.4 : lowE ? 0.82 : 0.3;
  const mg = Math.max(10, Math.min(24, Math.round(Math.min(Ws, Hs) * 0.025)));
  const cs = Math.floor(Math.min(170, (Ws - 2 * mg) / (P.w + ml + mr + 0.3), (Hs - 2 * mg) / (P.h + mt + mb + 0.3)));
  const pad = Math.round(cs * 0.15), bw = cs * P.w + 2 * pad, bh = cs * P.h + 2 * pad;
  const tw = bw + (ml + mr) * cs, th = bh + (mt + mb) * cs;
  const ox = Math.round((Ws - tw) / 2 + ml * cs), oy = Math.round((Hs - th) / 2 + mt * cs);
  G.L = { cs, pad, bw, bh, ox, oy, gap: Math.max(2, cs * 0.04) };
  E.board.style.translate = `${ox}px ${oy}px`;
  drawBoard();
  P.cells.forEach((cl, k) => {
    const el = E.pieces[k];
    if (!el) return;
    const [x, y] = cellXY(k);
    el.style.translate = `${(x - cs / 2).toFixed(1)}px ${(y - cs / 2).toFixed(1)}px`;
    setTurn(k, false);
    drawPiece(k);
  });
  P.srcs.forEach((s, j) => {
    const el = E.bags[j], S = Math.round(cs * 1.05), [x, y] = cellXY(s.cell), d = s.d;
    drawBag(el, S, s.ic, s.mark);
    // the nozzle's tip at the tray's edge, pointing in
    const ex = x + DX[d] * (cs / 2 + pad), ey = y + DY[d] * (cs / 2 + pad);
    const cx = ex + DX[d] * S * 0.47, cy = ey + DY[d] * S * 0.47;
    el.style.translate = `${(cx - S / 2).toFixed(1)}px ${(cy - S / 2).toFixed(1)}px`;
    el.style.rotate = `${[90, 180, 270, 0][d]}deg`;
  });
  // each cupcake stands under its spout: below a spout pointing down, or under the bend of one out to the right
  P.sinks.forEach((s, j) => {
    const el = E.cakes[j], sp = E.spouts[j], S = cs, [x, y] = cellXY(s.cell), d = s.d;
    if (d === 2) {
      const top = y + cs / 2 + pad;
      sp.style.translate = `${(x - cs / 2).toFixed(1)}px ${top.toFixed(1)}px`;
      el.style.translate = `${(x - S / 2).toFixed(1)}px ${(top + cs * 0.08).toFixed(1)}px`;
    } else {
      const left = x + cs / 2 + pad;
      sp.style.translate = `${left.toFixed(1)}px ${(y - cs / 2).toFixed(1)}px`;
      el.style.translate = `${(left + cs * 0.48 - S / 2).toFixed(1)}px ${(y + cs * 0.01).toFixed(1)}px`;
    }
    el.dataset.s = S;
    sp.dataset.s = cs;
    drawSink(j);
  });
  E.stage.dataset.cell = cs;
  showState();
}
const cellXY = (k) => [G.L.ox + G.L.pad + ((k % G.P.w) + 0.5) * G.L.cs, G.L.oy + G.L.pad + (Math.floor(k / G.P.w) + 0.5) * G.L.cs];
function drawSink(j) {
  const P = G.P, el = E.cakes[j], S = +el.dataset.s, src = P.srcs[P.sinks[j].src];
  if (!S) return;
  drawCupcake(el, S, P.cases[j], G.iced[j] ? src.ic : null, src.mark);
  drawSpout(E.spouts[j], +E.spouts[j].dataset.s, P.sinks[j].d, G.spout[j]);
  el.dataset.iced = G.iced[j] ? '1' : '';
}
function setTurn(k, anim) {
  const el = E.pieces[k];
  if (!el) return;
  if (!anim) { el.style.transition = 'none'; void el.offsetWidth; }
  el.style.rotate = `${G.turns[k] * 90}deg`;
  if (!anim) { void el.offsetWidth; el.style.transition = ''; }
  el.dataset.rot = G.rots[k];
}
// For the tests and screen readers: what each piece shows, and whether the board is done.
function showState() {
  let full = 0;
  E.pieces.forEach((el, k) => {
    if (!el) return;
    const f = G.disp.get(k * 2) || G.disp.get(k * 2 + 1) || '';
    el.dataset.fill = f;
    if (f) full++;
    el.setAttribute('aria-label', tr(G.P.cells[k].t === 'X' ? W.bridge : W.piece));
  });
  E.stage.dataset.full = full;
  E.stage.dataset.iced = G.iced.filter(Boolean).length;
}

// ---------- turning a piece, and the icing creeping on ----------
function turn(k) {
  const cl = G.P.cells[k];
  if (!cl || G.won) return;
  hideHand();
  G.hints = 0;
  armHint(12000);
  if (cl.t === 'X') { wiggle(E.pieces[k]); sfx.tap(); return; }
  G.turns[k]++;
  G.rots[k] = (G.rots[k] + 1) & 3;
  G.tutor = false;
  setTurn(k, !REDUCED);
  sfx.ipTurn(k);
  E.pieces[k].classList.remove('ip-hint');
  saveLevel();
  update();
}
function update() {
  const P = G.P, f = flowOf(P, G.rots);
  G.pend.forEach((id) => { clearTimeout(id); G.timers.delete(id); });
  G.pend = [];
  // what's no longer reached empties at once; what's newly reached fills in order, from the bag outwards
  const want = new Map();
  f.reach.forEach((set, key) => want.set(key, icingOf(P, set)));
  const keys = new Set([...G.disp.keys(), ...want.keys()]), redraw = new Set(), adds = [];
  keys.forEach((key) => {
    const was = G.disp.get(key) || null, now = want.get(key) || null;
    if (was === now) return;
    if (!now || was) { if (now) G.disp.set(key, now); else G.disp.delete(key); redraw.add(key >> 1); }
    else adds.push([f.far.get(key), key, now]);
  });
  redraw.forEach((k) => drawPiece(k));
  adds.sort((a, b) => a[0] - b[0]);
  const d0 = adds.length ? adds[0][0] : 0, step = REDUCED ? 0 : 85;
  adds.forEach(([dist, key, col], n) => {
    const id = later(() => { G.disp.set(key, col); drawPiece(key >> 1); showState(); sfx.ipFill(Math.min(9, dist)); }, (dist - d0) * step + 40);
    G.pend.push(id);
  });
  const lastFill = adds.length ? (adds[adds.length - 1][0] - d0) * step + 40 : 0;
  // the icing reaching a cupcake's spout, or no longer: the right icing ices it, the wrong one doesn't
  f.got.forEach((set, j) => {
    const now = icingOf(P, set), on = f.iced[j];
    if (now === G.spout[j] && on === G.iced[j]) return;
    if (!now || G.spout[j]) { G.spout[j] = now; G.iced[j] = on; drawSink(j); return; }
    const id = later(() => {
      G.spout[j] = now;
      G.iced[j] = on;
      drawSink(j);
      showState();
      if (!on) { wiggle(E.cakes[j]); sfx.oops(); return; }
      pop(E.cakes[j]);
      const r = E.cakes[j].getBoundingClientRect();
      sparkle(r.left + r.width / 2, r.top + r.height * 0.4, [ICINGS[P.srcs[P.sinks[j].src].ic].c, ...SPARKS], 9, G.L.cs * 0.7);
      sfx.ipIced(j);
    }, lastFill + 160);
    G.pend.push(id);
  });
  showState();
  if (f.won) win(lastFill + 160);
}
function win(wait) {
  G.won = true;
  E.stage.dataset.won = '1';
  saveLevel();
  E.done.won();   // the sticker is hers now, even if she leaves before the panel shows
  clearTimeout(G.hintT);
  hideHand();
  later(() => {
    sfx.fanfare();
    const cols = [...new Set(G.P.srcs.map((s) => ICINGS[s.ic].c))];
    confetti([...cols, '#FFD447', '#FFFFFF', '#EF3E5C']);
    E.cakes.forEach((el, j) => later(() => pop(el), j * 160));
    E.done.show(W.win);
    later(() => say(W.win), 500);
  }, wait + 700);
}
// Left in the middle of the icing creeping or the celebration: everything as it ends.
function finishNow() {
  const P = G.P, f = flowOf(P, G.rots);
  G.disp.clear();
  f.reach.forEach((set, key) => G.disp.set(key, icingOf(P, set)));
  G.iced = f.iced.slice();
  G.spout = f.got.map((set) => icingOf(P, set));
  G.pend = [];
  if (G.L) { E.pieces.forEach((el, k) => el && drawPiece(k)); E.cakes.forEach((_, j) => drawSink(j)); showState(); }
  if (G.won && E.done.el.hidden) E.done.show(W.win);
}
function pop(el) {
  if (!el || REDUCED) return;
  el.animate([{ scale: '1' }, { scale: '1.15' }, { scale: '1' }], { duration: 380, easing: 'ease-out' });
}
function wiggle(el) {
  if (!el || REDUCED) return;
  el.animate([{ transform: 'none' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 360, easing: 'ease-in-out' });
}
function nextPuzzle() { if (G) openPuzzle(G.lv, G.won ? G.i + 1 : G.i, null, false); }
function againPuzzle() { if (G) openPuzzle(G.lv, G.i, null, false); }

// ---------- hints: a hand taps the next piece to turn ----------
function armHint(ms) {
  if (!G) return;
  clearTimeout(G.hintT);
  G.hintT = setTimeout(() => { if (G && E && !E.screen.hidden) hint(); }, ms);
}
// The piece to turn next: along each bag's way, the first one turned wrong; the nearer its bag, the sooner.
function nextWrong() {
  let best = -1, bd = 99;
  G.P.ways.forEach((way) => {
    const at = way.findIndex((k) => G.P.cells[k].t !== 'X' && !rightTurn(G.P.cells[k], G.rots[k]));
    if (at >= 0 && at < bd) { bd = at; best = way[at]; }
  });
  return best;
}
function hint() {
  if (!G || E.screen.hidden || G.won || !G.L) return;
  if (G.hints >= 3) return;
  G.hints++;
  armHint(15000);
  const k = nextWrong();
  if (k < 0) return;
  const el = E.pieces[k];
  el.classList.remove('ip-hint');
  void el.offsetWidth;
  el.classList.add('ip-hint');
  later(() => el.classList.remove('ip-hint'), 3200);
  showHand({ tap: el, size: Math.max(48, Math.min(80, G.L.cs * 0.6)) });
}

// ---------- the finger ----------
function stagePt(e) { const r = E.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
// The piece under a point: the cell it's in, or a near miss beside the tray.
function cellAt(p) {
  const L = G.L, P = G.P, fx = (p.x - L.ox - L.pad) / L.cs, fy = (p.y - L.oy - L.pad) / L.cs;
  if (fx < -0.25 || fy < -0.25 || fx > P.w + 0.25 || fy > P.h + 0.25) return -1;
  const x = Math.max(0, Math.min(P.w - 1, Math.floor(fx))), y = Math.max(0, Math.min(P.h - 1, Math.floor(fy)));
  return y * P.w + x;
}
function onDown(e) {
  if (!G || !G.L || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const p = stagePt(e);
  // a bag says what to do again; a cupcake wiggles
  const bag = E.bags.findIndex((el) => hit(el, e)), cake = E.cakes.findIndex((el) => hit(el, e));
  if (bag >= 0 && !G.won) { wiggle(E.bags[bag]); sfx.ipSquish(); say(G.speech); return; }
  if (cake >= 0) { wiggle(E.cakes[cake]); sfx.tap(); return; }
  const k = cellAt(p);
  if (k < 0 || G.won) return;
  e.preventDefault();
  if (!G.P.cells[k]) { sfx.tap(); return; }
  turn(k);
}
function hit(el, e) { const r = el.getBoundingClientRect(); return e.clientX > r.left + r.width * 0.15 && e.clientX < r.right - r.width * 0.15 && e.clientY > r.top + r.height * 0.15 && e.clientY < r.bottom - r.height * 0.1; }
// A key on a focused piece turns it too.
function onKey(e) {
  if (!G || G.won || (e.key !== 'Enter' && e.key !== ' ')) return;
  const k = E.pieces.indexOf(document.activeElement);
  if (k >= 0) { e.preventDefault(); turn(k); }
}

addGame({
  id: 'icing-pipes',
  name: W.name,
  tile: { color: '#FFE3EC', art: TILE },
  css: `
#game-icing-pipes .ip-board { position: absolute; left: 0; top: 0; pointer-events: none; border-radius: 18px; box-shadow: var(--shadow); }
#game-icing-pipes .ip-layer { position: absolute; inset: 0; pointer-events: none; }
#game-icing-pipes .ip-piece, #game-icing-pipes .ip-bag, #game-icing-pipes .ip-cake, #game-icing-pipes .ip-spout { position: absolute; left: 0; top: 0; pointer-events: none; transform-origin: 50% 50%; }
#game-icing-pipes .ip-piece { transition: rotate .2s cubic-bezier(.3,1.3,.5,1); }
#game-icing-pipes .ip-bridge { filter: drop-shadow(0 2px 1px rgba(30,41,68,.25)); }
#game-icing-pipes .ip-cake { transform-origin: 50% 90%; filter: drop-shadow(0 3px 2px rgba(30,41,68,.25)); }
#game-icing-pipes .ip-piece:focus-visible { outline: 3px solid var(--accent); outline-offset: -4px; border-radius: 12px; }
#game-icing-pipes .ip-piece.ip-hint { animation: ip-glow 1s ease-in-out 3; }
@keyframes ip-glow { 50% { filter: drop-shadow(0 0 7px #FFC83D) drop-shadow(0 0 3px #FFC83D); } }
#game-icing-pipes .tools .size { padding: 4px 8px; }
`,
  sounds: {
    // a piece clicks round a quarter turn
    ipTurn: (m, t0, k) => { blip(m, t0, { type: 'triangle', f: 520 + (k % 5) * 40, to: 700, vol: 0.07, dur: 0.07, rise: 0.003 }); hiss(m, t0, { f: 3000, q: 1, vol: 0.03, dur: 0.05 }); },
    // icing squeezes into a piece: soft, a little higher the further along
    ipFill: (m, t0, n) => { bubble(m, t0, penta(n + 2) * 0.5, 0.06); },
    // the bag squeezed
    ipSquish: (m, t0) => { hiss(m, t0, { filter: 'lowpass', f: 700, vol: 0.08, dur: 0.18, rise: 0.04 }); bubble(m, t0 + 0.1, 330, 0.07); },
    // a cupcake iced
    ipIced: (m, t0, j) => { [0, 2, 4].forEach((k, i) => bell(m, t0 + i * 0.07, penta(5 + k + j * 2), 0.07, 0.8)); },
  },
  build(el) {
    E = { ...el, pieces: [], bags: [], cakes: [] };
    const st = el.stage, mk = (tag, cls) => { const x = document.createElement(tag); x.className = cls; st.append(x); return x; };
    E.board = mk('canvas', 'ip-board');
    E.layer = mk('div', 'ip-layer');
    E.done = donePanel(el.tray, [
      { label: W.next, icon: 'arrow', primary: true, onClick: nextPuzzle },
      { label: W.again, icon: 'reset', onClick: againPuzzle },
    ]);
    onLang(() => { if (G && !E.screen.hidden) { renderLevels(); showState(); } });
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('keydown', onKey);
  },
  show() {
    const n = saved.get('level', 4);
    if (!G) openLevel(LEVELS.some((l) => l.n === n) ? n : 4);
    else { finishNow(); layout(); if (!G.won) armHint(4000); }
    renderLevels();
    if (G && !G.won) speakSoon();
  },
  hide() {
    if (!G) return;
    stopAll();
    G.pend = [];
  },
  away() { if (G) saveLevel(); },
  layout() { layout(); },
});
