// games/hedge-maze.js: Hedge Maze Party. She draws the princess's path through a garden maze with a finger. The path
// snaps to the paths between the hedges, so a wobbly finger doesn't matter, and it never goes through a hedge. Then the
// princess walks it to a party. At 4 the maze is small with wide paths; at 5 it has dead ends and a key for a gate; at
// 6+ she runs errands in order on the way (a flower, then a cake), in a bigger maze with loops. Every maze is made
// from its number, so it is always the same one, and always solvable.
const saved = gameStore('hedge-maze');
let G = null;   // the maze being played
let E = null;   // the screen's parts

const LINE_C = '#2A3350';
const DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];   // dx, dy, the wall bit this way, and back
const LEVELS = [
  { n: 1, w: 4, h: 5, hedge: 0.2, most: 12, label: { en: 'A small maze with wide paths', pt: 'Um labirinto pequeno com caminhos largos' } },
  { n: 2, w: 5, h: 6, hedge: 0.27, key: true, most: 28, label: { en: 'Dead ends, and a key for the gate', pt: 'Becos sem saída e uma chave para o portão' } },
  { n: 3, w: 6, h: 8, hedge: 0.29, errands: 2, loops: 4, most: 38, label: { en: 'Errands in order', pt: 'Recados por ordem' } },
];
const W = {
  name: { en: 'Hedge Maze', pt: 'Labirinto' },
  draw: { en: 'Draw a path for the princess to the party!', pt: 'Desenha o caminho da princesa até à festa!' },
  key: { en: 'Find the key for the gate!', pt: 'Encontra a chave do portão!' },
  errands: { en: 'First {a}, then {b}, then the party!', pt: 'Primeiro {a}, depois {b} e depois a festa!' },
  gate: { en: 'The gate is locked. Find the key!', pt: 'O portão está fechado. Encontra a chave!' },
  first: { en: 'First {a}!', pt: 'Primeiro {a}!' },
  win: { en: 'Party time!', pt: 'Hora da festa!' },
  next: { en: 'Next maze', pt: 'Próximo labirinto' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  maze: { en: 'A hedge maze. Draw a path from the princess to the party.', pt: 'Um labirinto de sebes. Desenha um caminho da princesa até à festa.' },
};
const ITEMS = {
  flower: { en: 'the flower', pt: 'a flor' },
  cupcake: { en: 'the cake', pt: 'o bolo' },
  present: { en: 'the present', pt: 'o presente' },
  'ice-cream': { en: 'the ice cream', pt: 'o gelado' },
  crown: { en: 'the crown', pt: 'a coroa' },
  heart: { en: 'the heart', pt: 'o coração' },
};
const ERRANDS = [['flower', 'cupcake'], ['present', 'cupcake'], ['flower', 'crown'], ['heart', 'present'], ['flower', 'ice-cream'], ['crown', 'cupcake']];
const FRIENDS = ['bunny', 'kitten', 'puppy', 'teddy', 'frog', 'duckling', 'unicorn'];

// ---------- mazes ----------
const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lvOf = (n) => LEVELS.find((l) => l.n === n) || LEVELS[0];
const bits = (v) => (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1) + ((v >> 3) & 1);
// A maze carved by a wandering walk that backs up at dead ends: long winding paths, few junctions.
function carve(R, w, h) {
  const open = new Uint8Array(w * h), seen = new Uint8Array(w * h), stack = [Math.floor(R() * w * h)];
  seen[stack[0]] = 1;
  while (stack.length) {
    const c = stack[stack.length - 1], x = c % w, y = Math.floor(c / w);
    const opts = DIRS.filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < w && ny < h && !seen[ny * w + nx]; });
    if (!opts.length) { stack.pop(); continue; }
    const [dx, dy, a, b] = opts[Math.floor(R() * opts.length)], n = (y + dy) * w + x + dx;
    open[c] |= a;
    open[n] |= b;
    seen[n] = 1;
    stack.push(n);
  }
  return open;
}
const stepOf = (m, c, d) => { const x = (c % m.w) + DIRS[d][0], y = Math.floor(c / m.w) + DIRS[d][1]; return x < 0 || y < 0 || x >= m.w || y >= m.h ? -1 : y * m.w + x; };
const dirTo = (m, a, b) => DIRS.findIndex((_, d) => stepOf(m, a, d) === b);
const gateAt = (m, a, b) => !!m.gate && ((m.gate[0] === a && m.gate[1] === b) || (m.gate[0] === b && m.gate[1] === a));
// One step from cell `from` in direction d, carrying st (has the key, errands done): where it gets to, or why not.
function canStep(m, st, from, d) {
  if (!(m.open[from] & DIRS[d][2])) return { ok: false, why: 'hedge' };
  const to = stepOf(m, from, d);
  if (to < 0) return { ok: false, why: 'hedge' };
  if (gateAt(m, from, to) && !st.key) return { ok: false, why: 'gate' };
  if (to === m.goal && st.done < m.errands.length) return { ok: false, why: 'early' };
  return { ok: true, to, st: { key: st.key || to === m.key, done: st.done + (m.errands[st.done] === to ? 1 : 0) } };
}
const ST0 = (m) => ({ key: m.start === m.key, done: 0 });
const sk = (c, st) => c * 8 + (st.key ? 4 : 0) + st.done;
// The shortest way on from cell c with st to the party, as cells (not counting c), or null. Or, with `to`, to that cell.
function route(m, c, st, to = -1, most = 999) {
  const seen = new Map([[sk(c, st), null]]);
  let front = [[c, st]];
  for (let depth = 0; depth < most && front.length; depth++) {
    const next = [];
    for (const [cell, s] of front) {
      for (let d = 0; d < 4; d++) {
        const r = canStep(m, s, cell, d);
        if (!r.ok) continue;
        const k = sk(r.to, r.st);
        if (seen.has(k)) continue;
        seen.set(k, [cell, s]);
        if (r.to === (to < 0 ? m.goal : to)) {
          const out = [r.to];
          for (let q = seen.get(k); q && q[0] !== undefined && sk(q[0], q[1]) !== sk(c, st); q = seen.get(sk(q[0], q[1]))) out.unshift(q[0]);
          return out;
        }
        next.push([r.to, r.st]);
      }
    }
    front = next;
  }
  return null;
}
function distances(m, from) {
  const d = new Int16Array(m.w * m.h).fill(-1), q = [from];
  d[from] = 0;
  while (q.length) {
    const c = q.shift();
    for (let k = 0; k < 4; k++) {
      if (!(m.open[c] & DIRS[k][2])) continue;
      const n = stepOf(m, c, k);
      if (n >= 0 && d[n] < 0) { d[n] = d[c] + 1; q.push(n); }
    }
  }
  return d;
}
function makeMaze(lv, i) {
  const seed = lv.n * 5381 + i * 2654435 + 7, R = seeded(seed);
  for (let tries = 0; tries < 300; tries++) {
    const w = lv.w, h = lv.h, open = carve(R, w, h);
    if (lv.loops) {
      // knock a few holes in hedges so there's more than one way round
      for (let k = 0, n = 0; k < 60 && n < lv.loops; k++) {
        const c = Math.floor(R() * w * h), d = 1 + Math.floor(R() * 2), to = stepOf({ w, h }, c, d);
        if (to < 0 || open[c] & DIRS[d][2]) continue;
        open[c] |= DIRS[d][2];
        open[to] |= DIRS[d][3];
        n++;
      }
    }
    // she starts top left, which stays top left when the maze is shown turned: never in a bottom corner
    const start = 0;
    const m = { w, h, open, start, goal: -1, key: -1, gate: null, errands: [], kinds: [], seed, friend: FRIENDS[Math.floor(R() * FRIENDS.length)] };
    const d0 = distances(m, start);
    let far = 0;
    d0.forEach((v, c) => { if (v > d0[far] || (v === d0[far] && R() < 0.3)) far = c; });
    m.goal = far;
    if (lv.n === 1) {
      const junctions = [...open].filter((v) => bits(v) >= 3).length;
      if (junctions < 1 || junctions > 2 || d0[far] < 7) continue;
    }
    if (lv.key) {
      const path = [start, ...route(m, start, ST0(m))], len = path.length;
      const k = Math.ceil(len * 0.45) + Math.floor(R() * Math.max(1, len - 2 - Math.ceil(len * 0.45)));
      if (k < 2 || k > len - 2) continue;
      m.gate = [path[k - 1], path[k]];
      // the cells she can reach before the gate, off the way to the party: the key goes in a dead end there
      const reach = new Set([start]), q = [start];
      while (q.length) {
        const c = q.shift();
        for (let dd = 0; dd < 4; dd++) {
          if (!(open[c] & DIRS[dd][2])) continue;
          const n = stepOf(m, c, dd);
          if (n >= 0 && !reach.has(n) && !gateAt(m, c, n)) { reach.add(n); q.push(n); }
        }
      }
      const onPath = new Set(path);
      const spots = [...reach].filter((c) => !onPath.has(c) && bits(open[c]) === 1 && c !== start);
      // how far each spot is from the way: walk back until the way
      const depth = (c) => { const dd = distances(m, c); let best = 99; onPath.forEach((p) => { if (dd[p] >= 0 && dd[p] < best) best = dd[p]; }); return best; };
      const good = spots.filter((c) => { const dd = depth(c); return dd >= 2 && dd <= 7; });
      if (!good.length) continue;
      m.key = good[Math.floor(R() * good.length)];
    }
    if (lv.errands) {
      const ends = [];
      for (let c = 0; c < w * h; c++) if (c !== start && c !== m.goal && bits(open[c]) === 1 && d0[c] >= 3) ends.push(c);
      if (ends.length < 2) continue;
      const a = ends.splice(Math.floor(R() * ends.length), 1)[0];
      const rest = ends.filter((c) => Math.abs((c % w) - (a % w)) + Math.abs(Math.floor(c / w) - Math.floor(a / w)) > 2);
      if (!rest.length) continue;
      const b = rest[Math.floor(R() * rest.length)];
      m.errands = [a, b];
      m.kinds = ERRANDS[Math.floor(R() * ERRANDS.length)];
    }
    const sol = route(m, start, ST0(m));
    if (!sol || sol.length > lv.most) continue;
    m.sol = sol;
    return m;
  }
  return null;
}
function mazeFor(lv, i) { return makeMaze(lv, i) || makeMaze(lv, i + 1000) || makeMaze(lv, 0); }
// A side way off `way` (a list of cells) that ends in a dead end with nothing in it: where it leaves the way, and its
// cells from there to its end. For the tests.
function spurOf(m, way) {
  const onWay = new Set(way), busy = new Set([m.goal, m.key, ...m.errands]);
  for (let k = 1; k < way.length - 1; k++) {
    for (let d = 0; d < 4; d++) {
      const c = way[k], n = stepOf(m, c, d);
      if (n < 0 || !(m.open[c] & DIRS[d][2]) || onWay.has(n) || gateAt(m, c, n)) continue;
      const cells = [n], seen = new Set([c, n]);
      for (let ok = true; ok && cells.length < 8;) {
        const at = cells[cells.length - 1], on = [0, 1, 2, 3].map((e) => (m.open[at] & DIRS[e][2] ? stepOf(m, at, e) : -1)).filter((x) => x >= 0 && !seen.has(x));
        if (busy.has(at) || on.some((x) => onWay.has(x))) ok = false;
        else if (!on.length) return { k, cells };
        else { cells.push(on[0]); seen.add(on[0]); }
      }
    }
  }
  return null;
}
// A way round a loop in the maze from a cell of `way` back to it, with nothing in it and off the way before that cell:
// where it starts on the way, and its cells (the last is the cell it started from). For the tests.
function loopOf(m, way) {
  const busy = new Set([m.goal, m.key, ...m.errands]);
  for (let k = 1; k < way.length - 1; k++) {
    const c = way[k], before = new Set(way.slice(0, k));
    for (let d = 0; d < 4; d++) {
      const n = stepOf(m, c, d);
      if (n < 0 || !(m.open[c] & DIRS[d][2]) || before.has(n) || busy.has(n) || gateAt(m, c, n)) continue;
      const from = new Map([[n, -1]]), q = [n];
      while (q.length && !from.has(c)) {
        const at = q.shift();
        for (let e = 0; e < 4; e++) {
          const t = stepOf(m, at, e);
          if (t < 0 || !(m.open[at] & DIRS[e][2]) || from.has(t) || before.has(t) || busy.has(t) || gateAt(m, at, t) || (at === n && t === c)) continue;
          from.set(t, at);
          q.push(t);
        }
      }
      if (!from.has(c)) continue;
      const cells = [c];
      while (cells[0] !== n) cells.unshift(from.get(cells[0]));
      if (cells.length <= 12) return { k, cells };
    }
  }
  return null;
}

// ---------- art ----------
const fresh = (cv, w, h = w) => { const c = fitCanvas(cv, w, h); c.clearRect(0, 0, w, h); return c; };
const path2 = (f) => { const p = new Path2D(); f(p); return p; };
const circleP = (x, y, r) => path2((p) => p.arc(x, y, r, 0, Math.PI * 2));
const ellP = (x, y, rx, ry, a = 0) => path2((p) => p.ellipse(x, y, rx, ry, a, 0, Math.PI * 2));
const rrectP = (x, y, w, h, r) => path2((p) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); });
function inked(c, paths, fill, ink) {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = LINE_C;
  c.lineWidth = ink * 2;
  paths.forEach((p) => c.stroke(p));
  c.fillStyle = fill;
  paths.forEach((p) => c.fill(p));
}
function drawKey(c, S, ink) {
  c.save();
  c.translate(S / 2, S / 2);
  c.rotate(-0.6);
  const ring = circleP(-S * 0.2, 0, S * 0.15), shaft = rrectP(-S * 0.08, -S * 0.05, S * 0.42, S * 0.1, S * 0.04);
  const teeth = [rrectP(S * 0.18, S * 0.02, S * 0.07, S * 0.13, S * 0.02), rrectP(S * 0.27, S * 0.02, S * 0.06, S * 0.1, S * 0.02)];
  inked(c, [ring, shaft, ...teeth], '#FFD447', ink);
  c.fillStyle = '#FFF0B8';
  c.fill(circleP(-S * 0.24, -S * 0.05, S * 0.04));
  c.fillStyle = LINE_C;
  c.fill(circleP(-S * 0.2, 0, S * 0.05));
  c.restore();
  inked(c, [ellP(S * 0.22, S * 0.24, S * 0.09, S * 0.055, -0.5), ellP(S * 0.36, S * 0.2, S * 0.09, S * 0.055, 0.5)], '#EF3E5C', ink * 0.8);
  inked(c, [circleP(S * 0.29, S * 0.22, S * 0.035)], '#EF3E5C', ink * 0.8);
}
// A little wooden gate with a padlock, across a path between two hedges; unlocked, the padlock is gone; open, it has
// swung back against its post.
function drawGate(c, S, state, ink) {
  const post = (x) => rrectP(x, S * 0.16, S * 0.13, S * 0.7, S * 0.04);
  inked(c, [post(S * 0.04), post(S * 0.83)], '#B06F3A', ink);
  c.fillStyle = '#FFD447';
  c.fill(circleP(S * 0.105, S * 0.17, S * 0.05));
  c.fill(circleP(S * 0.895, S * 0.17, S * 0.05));
  if (state === 'open') {
    inked(c, [0, 1, 2].map((k) => rrectP(S * (0.17 + k * 0.035), S * (0.3 + k * 0.01), S * 0.05, S * (0.5 - k * 0.02), S * 0.02)), '#E8B27A', ink * 0.8);
    return;
  }
  const planks = [0, 1, 2, 3, 4].map((k) => path2((p) => {
    const x = S * (0.18 + k * 0.13), w = S * 0.11;
    p.moveTo(x, S * 0.34); p.lineTo(x + w / 2, S * 0.27); p.lineTo(x + w, S * 0.34); p.lineTo(x + w, S * 0.8); p.lineTo(x, S * 0.8); p.closePath();
  }));
  inked(c, [...planks, rrectP(S * 0.15, S * 0.4, S * 0.7, S * 0.08, S * 0.03), rrectP(S * 0.15, S * 0.64, S * 0.7, S * 0.08, S * 0.03)], '#E8B27A', ink * 0.8);
  if (state === 'locked') {
    const lock = rrectP(S * 0.39, S * 0.47, S * 0.22, S * 0.19, S * 0.04), loop = path2((p) => p.arc(S * 0.5, S * 0.47, S * 0.07, Math.PI, 0));
    c.strokeStyle = LINE_C;
    c.lineWidth = S * 0.05;
    c.stroke(loop);
    c.strokeStyle = '#C9CED8';
    c.lineWidth = S * 0.025;
    c.stroke(loop);
    inked(c, [lock], '#FFD447', ink * 0.8);
    c.fillStyle = LINE_C;
    c.fill(circleP(S * 0.5, S * 0.545, S * 0.025));
    c.fillRect(S * 0.49, S * 0.55, S * 0.02, S * 0.06);
  }
}
// The party: a checked picnic blanket with a cake on it and a bunch of balloons.
function drawParty(c, S, ink, cake) {
  const blanket = ellP(S * 0.5, S * 0.62, S * 0.42, S * 0.25);
  inked(c, [blanket], '#FFFFFF', ink);
  c.save();
  c.clip(blanket);
  c.fillStyle = '#FF8FB1';
  for (let k = -6; k < 8; k++) { c.fillRect(S * (0.08 + k * 0.12), 0, S * 0.06, S); c.fillRect(0, S * (0.34 + k * 0.12), S, S * 0.06); }
  c.restore();
  c.strokeStyle = LINE_C;
  c.lineWidth = ink;
  c.stroke(blanket);
  if (cake) {
    // a little layer cake with a candle
    inked(c, [rrectP(S * 0.36, S * 0.5, S * 0.28, S * 0.16, S * 0.04)], '#F9D9A8', ink * 0.8);
    inked(c, [rrectP(S * 0.36, S * 0.46, S * 0.28, S * 0.07, S * 0.035)], '#FFFFFF', ink * 0.8);
    inked(c, [rrectP(S * 0.485, S * 0.36, S * 0.03, S * 0.1, S * 0.01)], '#4BA6E6', ink * 0.6);
    c.fillStyle = '#FFC83D';
    c.fill(ellP(S * 0.5, S * 0.34, S * 0.022, S * 0.035));
    c.fillStyle = '#EF3E5C';
    [0.41, 0.5, 0.59].forEach((x) => c.fill(circleP(S * x, S * 0.47, S * 0.016)));
  }
  // balloons on strings
  const bl = [[0.18, 0.2, '#EF3E5C'], [0.3, 0.12, '#FFD447'], [0.8, 0.18, '#4BA6E6']];
  c.strokeStyle = LINE_C;
  c.lineWidth = Math.max(1, ink * 0.6);
  bl.forEach(([x, y]) => { c.beginPath(); c.moveTo(S * x, S * (y + 0.1)); c.quadraticCurveTo(S * (x + 0.04), S * (y + 0.3), S * (x < 0.5 ? 0.16 : 0.84), S * 0.56); c.stroke(); });
  bl.forEach(([x, y, col]) => {
    inked(c, [ellP(S * x, S * y, S * 0.075, S * 0.095)], col, ink * 0.8);
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.fill(ellP(S * (x - 0.025), S * (y - 0.035), S * 0.02, S * 0.03, -0.4));
  });
}
const HAND_SVG = `<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M23 9c0-6 10-6 10 0v24c1-5 10-5 10 1v2c1-5 10-5 10 1v2c1-5 9-4 9 2v15c0 12-9 21-21 21h-5c-8 0-12-3-16-10L8 52c-3-5 3-10 8-6l7 7z" fill="#FFFFFF" stroke="${LINE_C}" stroke-width="3.5" stroke-linejoin="round"/>` +
  `<path d="M33 34v10M43 37v8M53 40v7" stroke="${LINE_C}" stroke-width="2.5" stroke-linecap="round" opacity=".45"/></svg>`;
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="10" y="10" width="100" height="100" rx="18" fill="#3FA34A" ${INKLINE}/>
  <path d="M30 30H90V58H50V88H90" fill="none" stroke="#2A3350" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 30H90V58H50V88H90" fill="none" stroke="#F7E6BE" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 30H90V58H50V88H78" fill="none" stroke="#FF6F9C" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="22" cy="72" r="4" fill="#5DBF5A"/><circle cx="72" cy="44" r="4" fill="#5DBF5A"/><circle cx="100" cy="72" r="4" fill="#5DBF5A"/>
  <circle cx="30" cy="30" r="8" fill="#F48FB8" ${INKLINE}/>
  <path d="M95 80c0-9 6-15 12-15" fill="none" stroke="#2A3350" stroke-width="2.5"/>
  <ellipse cx="97" cy="62" rx="10" ry="12" fill="#FFD447" ${INKLINE}/>
  <ellipse cx="86" cy="70" rx="9" ry="11" fill="#EF3E5C" ${INKLINE}/>
</svg>`;
const levelIcon = (lv) => {
  const route = ['M8 10H32V20H8V31H32', 'M8 10H32V20H8V31H32', 'M8 10H32V20H8V31H32'][lv.n - 1];
  const extra = lv.n === 2 ? '<circle cx="8" cy="20" r="4.5" fill="#FFD447" stroke="#2A3350" stroke-width="2"/>'
    : lv.n === 3 ? '<circle cx="32" cy="20" r="4" fill="#FF8FB1" stroke="#2A3350" stroke-width="2"/><circle cx="8" cy="31" r="4" fill="#FFD447" stroke="#2A3350" stroke-width="2"/>' : '';
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="1.5" y="1.5" width="37" height="37" rx="8" fill="#3FA34A" stroke="#2A3350" stroke-width="2.5"/>` +
    `<path d="${route}" fill="none" stroke="#F7E6BE" stroke-width="${lv.n === 1 ? 8 : 6.5}" stroke-linecap="round" stroke-linejoin="round"/>${extra}</svg>`;
};
function renderLevels() {
  renderSizes(E.tools, LEVELS.map((l) => ({ n: l.n, shown: '​' })), G ? G.lv.n : 1, (x) => levelIcon(lvOf(x.n)), (x) => tr(lvOf(x.n).label), (n) => {
    saved.set('level', n);
    openLevel(n);
    renderLevels();
  });
}

// ---------- saving: per level, which maze and the path drawn on it ----------
function loadLevel(n) {
  const v = saved.get('p' + n, null), o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  return { i: Number.isInteger(o.i) && o.i >= 0 && o.i < 100000 ? o.i : 0, path: Array.isArray(o.path) ? o.path.filter(Number.isInteger) : [] };
}
function saveLevel() {
  if (G) saved.set('p' + G.lv.n, { i: G.i, path: G.won ? [] : G.path.slice(0, 400) });
}

// ---------- a maze in play ----------
function openLevel(n) {
  const lv = lvOf(n), st = loadLevel(lv.n);
  openMaze(lv, st.i, st.path);
}
function openMaze(lv, i, path) {
  stopAll();
  if (G) clearTimeout(G.hintT);
  clearSprites();
  const m = mazeFor(lv, i);
  G = { lv, i, m, path: [m.start], states: [ST0(m)], pins: new Set(), drag: null, walking: false, won: false, timers: new Set(), spr: {}, tutor: i === 0, said: false };
  // the path she drew last time, if it still makes sense
  if (path && path[0] === m.start) {
    for (let k = 1; k < path.length; k++) { const d = dirTo(m, G.path[G.path.length - 1], path[k]); if (d < 0 || !push(path[k], d, true)) break; }
    if (G.path[G.path.length - 1] === m.goal) { G.path = [m.start]; G.states = [ST0(m)]; G.pins.clear(); }
  }
  E.done.hide();
  E.stage.dataset.level = lv.n;
  E.stage.dataset.maze = i;
  E.stage.dataset.won = '';
  saveLevel();
  layout();
  armHint(G.tutor ? 1500 : 12000);
  G.speech = lv.errands ? pairOf(W.errands, { a: ITEMS[m.kinds[0]], b: ITEMS[m.kinds[1]] }) : lv.key ? W.key : W.draw;
  speakSoon();
}
const pairOf = (line, vars) => ({ en: fill(line.en, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v.en]))), pt: fill(line.pt, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v.pt]))) });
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
  cancelAnimationFrame(G.raf);
  hideHand();
  if (G.drag) dropDrag();
  if (G.walking) {
    // left mid-walk: she gets there anyway, quietly
    G.walking = false;
    G.won = true;
    quietWin();
  }
}

// ---------- the path ----------
// Add cell `to` (one step in direction d from the end) to the path, if the maze and the rules allow it.
function push(to, d, quiet) {
  const last = G.path[G.path.length - 1], st = G.states[G.states.length - 1], r = canStep(G.m, st, last, d);
  if (!r.ok) return null;
  G.path.push(to);
  G.states.push(r.st);
  if (r.st.key !== st.key || r.st.done !== st.done) G.pins.add(G.path.length - 1);
  if (!quiet) {
    sfx.mazeDraw(G.path.length);
    if (r.st.key !== st.key) { sfx.mazeKey(); sparkleAt(to, ['#FFD447', '#FFF0B8']); }
    if (r.st.done !== st.done) { sfx.mazePick(st.done); sparkleAt(to, SPARKS); }
  }
  return r;
}
function truncate(n) {
  while (G.path.length > n) { G.path.pop(); G.states.pop(); G.pins.delete(G.path.length); }
}
// Move the end of the path one cell to `to`. Back onto the path rubs out everything after that cell, so the line only
// ever shows the way from the princess to the finger: backing out of a dead end rubs it out, and coming round a loop
// onto the line cuts the loop off. But never past something picked up: fetching the key from a dead end and coming
// back out draws the way back, beside the way in.
function reach(to) {
  const P = G.path, n = P.length, last = P[n - 1];
  if (to === last) return 'same';
  const d = dirTo(G.m, last, to);
  if (d < 0) return 'far';
  const st = G.states[n - 1], r = canStep(G.m, st, last, d);
  if (!r.ok) return r.why;
  const j = P.lastIndexOf(to);
  if (j >= 0 && ![...G.pins].some((k) => k > j)) { truncate(j + 1); sfx.mazeBack(G.path.length); return 'ok'; }
  push(to, d);
  return 'ok';
}
// The end of the path follows the finger to cell c: straight there if it's next door, else along the maze if that's
// only a few steps (a quick finger, or one cutting a corner).
function follow(c) {
  const last = G.path[G.path.length - 1];
  if (c === last) return;
  const d = dirTo(G.m, last, c);
  let out;
  if (d >= 0) out = reach(c);
  else {
    const way = route(G.m, last, G.states[G.states.length - 1], c, 4);
    if (!way) return;
    for (const cell of way) { out = reach(cell); if (out !== 'ok') break; }
  }
  if (out === 'hedge') blocked('hedge');
  else if (out === 'gate') blocked('gate');
  else if (out === 'early') blocked('early');
  changed();
  if (G.path[G.path.length - 1] === G.m.goal) arrive();
}
function blocked(why) {
  const now = performance.now();
  if (G.lastBlock && now - G.lastBlock < (why === 'hedge' ? 500 : 1200)) return;
  G.lastBlock = now;
  if (why === 'hedge') { sfx.mazeRustle(); nudgeEnd(); return; }
  sfx.oops();
  if (why === 'gate') { wiggle(G.spr.gate); if (G.spr.key) G.spr.key.classList.add('hm-hint'); later(() => G.spr.key && G.spr.key.classList.remove('hm-hint'), 3000); }
  if (why === 'early') {
    const next = G.spr['errand' + G.states[G.states.length - 1].done];
    wiggle(G.spr.party);
    if (next) { next.classList.add('hm-hint'); later(() => next.classList.remove('hm-hint'), 3000); }
  }
  if (!G.lastSay || now - G.lastSay > 6000) {
    G.lastSay = now;
    say(why === 'gate' ? W.gate : pairOf(W.first, { a: ITEMS[G.m.kinds[G.states[G.states.length - 1].done]] }));
  }
}
function changed() {
  E.stage.dataset.len = G.path.length;
  drawPath();
  placeEnd();
  showState();
  saveLevel();
}

// ---------- layout ----------
// The maze is made taller than wide; turned sideways, it is shown turned too (mirrored on its diagonal), so it always
// fills the screen.
const view = (c) => { const x = c % G.m.w, y = Math.floor(c / G.m.w); return G.L.flip ? [y, x] : [x, y]; };
const centre = (c) => { const [x, y] = view(c); return [G.L.ox + G.L.pad + (x + 0.5) * G.L.cs, G.L.oy + G.L.pad + (y + 0.5) * G.L.cs]; };
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const Ws = E.stage.clientWidth, Hs = E.stage.clientHeight;
  if (Ws < 120 || Hs < 120) return;
  const m = G.m, flip = Ws > Hs * 1.05, vw = flip ? m.h : m.w, vh = flip ? m.w : m.h;
  const mg = Math.max(8, Math.min(18, Math.round(Math.min(Ws, Hs) * 0.016)));
  const list = goalList(), bar = list.length ? Math.round(Math.max(52, Math.min(76, Math.min(Ws, Hs) * 0.075))) : 0;
  const padK = lvOf(G.lv.n).hedge * 0.75 + 0.12;
  const cs = Math.floor(Math.min((Ws - 2 * mg) / (vw + 2 * padK), (Hs - 2 * mg - (bar ? bar + mg : 0)) / (vh + 2 * padK)));
  const pad = Math.round(cs * padK), bw = cs * vw + 2 * pad, bh = cs * vh + 2 * pad;
  const total = bh + (bar ? bar + mg : 0), top = Math.max(mg, Math.round((Hs - total) / 2));
  G.L = { flip, vw, vh, cs, pad, bw, bh, ox: Math.round((Ws - bw) / 2), oy: top + (bar ? bar + mg : 0), bar, Ws, Hs, t: cs * G.lv.hedge };
  E.board.style.transform = E.pathCv.style.transform = `translate(${G.L.ox}px, ${G.L.oy}px)`;
  E.goals.style.transform = `translate(-50%, 0) translate(${Math.round(Ws / 2)}px, ${top}px)`;
  E.goals.style.height = bar + 'px';
  E.board.setAttribute('aria-label', tr(W.maze));
  drawMaze();
  drawSprites();
  drawPath();
  placeEnd();
  renderGoals();
  // where each cell of the way to the party is, for the tests: fractions of the maze picture
  const fr = (c) => { const [x, y] = view(c); return [((G.L.pad + (x + 0.5) * cs) / bw).toFixed(4), ((G.L.pad + (y + 0.5) * cs) / bh).toFixed(4)].join(','); };
  E.stage.dataset.route = [m.start, ...m.sol].map(fr).join(';');
  // and, for the tests of wrong moves: the first cell on the way with a hedge beside it (its place on the way, and the
  // cell behind the hedge), and the shortest way that forgets the key or the errands (it stops at the gate or the party)
  const way = [m.start, ...m.sol], hk = way.findIndex((c) => [0, 1, 2, 3].some((d) => stepOf(m, c, d) >= 0 && !(m.open[c] & DIRS[d][2])));
  const hd = hk < 0 ? -1 : [0, 1, 2, 3].find((d) => stepOf(m, way[hk], d) >= 0 && !(m.open[way[hk]] & DIRS[d][2]));
  E.stage.dataset.hedge = hk < 0 ? '' : `${hk}|${fr(stepOf(m, way[hk], hd))}`;
  const direct = route(m, m.start, { key: true, done: m.errands.length });
  E.stage.dataset.direct = direct ? [m.start, ...direct].map(fr).join(';') : '';
  // and for backing out of a dead end: a side way off the way to the party with nothing in it (where it leaves the
  // way, and its cells to its end); and a way round a loop back onto the way
  const spur = spurOf(m, way), loop = loopOf(m, way);
  E.stage.dataset.spur = spur ? `${spur.k}|${spur.cells.map(fr).join(';')}` : '';
  E.stage.dataset.loop = loop ? `${loop.k}|${loop.cells.map(fr).join(';')}` : '';
  E.stage.dataset.cell = cs;
  E.stage.dataset.len = G.path.length;
}
function drawMaze() {
  const m = G.m, L = G.L, c = fresh(E.board, L.bw, L.bh), cs = L.cs, t = L.t, ink = Math.max(1.4, cs * 0.02), R = seeded(m.seed);
  // the hedge: one big block, with leafy bumps
  const block = rrectP(1.5, 1.5, L.bw - 3, L.bh - 3, cs * 0.3);
  c.fillStyle = '#3FA34A';
  c.fill(block);
  c.save();
  c.clip(block);
  c.fillStyle = '#4FB650';
  for (let k = 0; k < (L.vw + 2) * (L.vh + 2) * 5; k++) c.fill(circleP(R() * L.bw, R() * L.bh, cs * (0.06 + R() * 0.07)));
  c.fillStyle = '#2F8F3E';
  for (let k = 0; k < (L.vw + 2) * (L.vh + 2) * 2; k++) c.fill(circleP(R() * L.bw, R() * L.bh, cs * 0.035));
  c.restore();
  c.lineWidth = 3;
  c.strokeStyle = LINE_C;
  c.stroke(block);
  // the paths between the hedges: every cell and every opening, outlined as one
  const x0 = (x) => L.pad + x * cs, ways = [], w2 = t / 2;
  for (let cell = 0; cell < m.w * m.h; cell++) {
    const [x, y] = view(cell);
    ways.push(rrectP(x0(x) + w2, x0(y) + w2, cs - t, cs - t, cs * 0.16));
    for (const d of [1, 2]) {
      if (!(m.open[cell] & DIRS[d][2])) continue;
      const to = stepOf(m, cell, d), [tx, ty] = view(to);
      const ax = Math.min(x, tx), ay = Math.min(y, ty), bx = Math.max(x, tx), by = Math.max(y, ty);
      ways.push(rrectP(x0(ax) + w2, x0(ay) + w2, (bx - ax + 1) * cs - t, (by - ay + 1) * cs - t, cs * 0.16));
    }
  }
  inked(c, ways, '#F7E6BE', ink);
  // little pebbles on the paths
  c.fillStyle = 'rgba(201,160,99,.35)';
  for (let cell = 0; cell < m.w * m.h; cell++) {
    const [x, y] = view(cell);
    for (let k = 0; k < 3; k++) c.fill(ellP(x0(x) + w2 + R() * (cs - t), x0(y) + w2 + R() * (cs - t), cs * 0.02, cs * 0.014, R() * 3));
  }
  // flowers on the hedges where the hedges meet
  for (let gy = 0; gy <= L.vh; gy++) for (let gx = 0; gx <= L.vw; gx++) {
    if (R() > 0.28) continue;
    const fx = x0(gx), fy = x0(gy), col = R() < 0.5 ? '#FFFFFF' : '#FF8FB1', r = cs * 0.035;
    c.fillStyle = col;
    for (let q = 0; q < 5; q++) { const a = (q / 5) * Math.PI * 2; c.fill(circleP(fx + Math.cos(a) * r * 1.2, fy + Math.sin(a) * r * 1.2, r)); }
    c.fillStyle = '#FFC83D';
    c.fill(circleP(fx, fy, r * 0.8));
  }
}
const sparkleAt = (cell, colors) => { const r = E.stage.getBoundingClientRect(), [x, y] = centre(cell); sparkle(r.left + x, r.top + y, colors, 8, G.L.cs * 0.6); };

// ---------- things on the maze: the princess, the party, the key, the gate and the errands ----------
function sprite(name, cls = '') {
  if (!G.spr[name]) {
    const cv = document.createElement('canvas');
    cv.className = 'hm-sprite ' + cls;
    E.layer.append(cv);
    G.spr[name] = cv;
  }
  return G.spr[name];
}
function clearSprites() {
  if (!E) return;
  E.layer.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; cv.remove(); });
}
const placeAt = (cv, x, y, w, h) => { cv.style.translate = `${(x - w / 2).toFixed(1)}px ${(y - h / 2).toFixed(1)}px`; };
function stickerInto(cv, id, S) {
  const a = STICKS.get(id);
  if (a) paintSticker(cv, a, S, S, false); else fresh(cv, S);
}
function princessPick() {
  if (dress && dress.pick) return dress.pick;
  let pick = dressDefault();
  try {
    const s = JSON.parse(store.get(DRESS_KEY) || 'null');
    if (s && typeof s === 'object') pick = { styles: { ...pick.styles, ...(s.styles && typeof s.styles === 'object' ? s.styles : {}) }, colors: { ...(s.colors && typeof s.colors === 'object' ? s.colors : {}) } };
  } catch (e) { /* the default outfit */ }
  return pick;
}
function drawSprites() {
  const m = G.m, cs = G.L.cs, ink = Math.max(1.2, cs * 0.022);
  const party = sprite('party'), PS = Math.round(cs * 1.0);
  drawParty(fresh(party, PS), PS, ink, !m.errands.length);
  placeAt(party, ...centre(m.goal), PS, PS);
  const fr = sprite('friend'), FS = Math.round(cs * 0.62);
  stickerInto(fr, m.friend, FS);
  const [gx, gy] = centre(m.goal);
  placeAt(fr, gx + cs * 0.2, gy - cs * 0.02, FS, FS);
  if (m.key >= 0) {
    const k = sprite('key', 'hm-bob'), KS = Math.round(cs * 0.72);
    drawKey(fresh(k, KS), KS, ink);
    placeAt(k, ...centre(m.key), KS, KS);
  }
  if (m.gate) {
    const g = sprite('gate', 'hm-gate'), GS = Math.round(cs * 0.86), [ax, ay] = centre(m.gate[0]), [bx, by] = centre(m.gate[1]);
    g.dataset.s = GS;
    G.gateDrawn = null;
    placeAt(g, (ax + bx) / 2, (ay + by) / 2, GS, GS);
    // across the path: a path running sideways gets the gate turned on its side
    g.style.rotate = Math.abs(ay - by) < 1 ? '90deg' : '0deg';
  }
  m.errands.forEach((cell, i) => {
    const e = sprite('errand' + i), S = Math.round(cs * 0.72);
    stickerInto(e, m.kinds[i], S);
    const c = e.getContext('2d'), r = Math.min(3, window.devicePixelRatio || 1);
    c.setTransform(r, 0, 0, r, 0, 0);
    inked(c, [circleP(S * 0.8, S * 0.8, S * 0.17)], '#FFFFFF', Math.max(1.2, S * 0.025));
    c.fillStyle = LINE_C;
    c.font = `800 ${Math.round(S * 0.24)}px Grandstander, "Chalkboard SE", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(i + 1), S * 0.8, S * 0.82);
    placeAt(e, ...centre(cell), S, S);
  });
  const pr = sprite('princess', 'hm-princess'), [bw, bh] = DU.box, PH = Math.round(cs * 1.12), PW = Math.round((PH * bw) / bh);
  try { drawDressInto(pr, princessPick(), [0, 0, bw, bh], PW, PH); } catch (e) { fresh(pr, PW, PH); }
  pr.dataset.w = PW;
  pr.dataset.h = PH;
  E.layer.append(pr);  // on top
  placePrincess(G.walking ? G.walkAt || 0 : G.won ? G.path.length - 1 : 0);
  if (G.won) placePals(false);
  showState();
}
// At the party, friends hop in round the princess.
function placePals(pop) {
  const cs = G.L.cs, [gx, gy] = centre(G.m.goal);
  (G.pals ||= FRIENDS.filter((f) => f !== G.m.friend).sort(() => Math.random() - 0.5).slice(0, 2)).forEach((id, k) => {
    const cv = sprite('pal' + k, 'hm-pal'), S = Math.round(cs * 0.7);
    stickerInto(cv, id, S);
    placeAt(cv, gx + (k ? 1 : -1) * cs * 0.55, gy + cs * 0.12, S, S);
    if (pop && !REDUCED) cv.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 450, delay: 200 + k * 180, easing: 'ease-out', fill: 'backwards' });
  });
}
// The princess stands on a cell, feet a little below its middle; at = how far along the path (in cells) while walking.
function placePrincess(at) {
  const pr = G.spr.princess;
  if (!pr || !G.L) return;
  const P = G.path, k = Math.min(P.length - 1, Math.floor(at)), f = Math.min(1, at - k), a = centre(P[k]), b = centre(P[Math.min(P.length - 1, k + 1)]);
  const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, w = +pr.dataset.w, h = +pr.dataset.h;
  const bob = G.walking && !REDUCED ? Math.abs(Math.sin(at * Math.PI)) * G.L.cs * 0.06 : 0;
  pr.style.translate = `${(x - w / 2).toFixed(1)}px ${(y - h * 0.78 - bob).toFixed(1)}px`;
  pr.style.rotate = G.walking && !REDUCED ? `${(Math.sin(at * Math.PI * 2) * 4).toFixed(1)}deg` : '0deg';
}
function drawGateSprite() {
  const g = G.spr.gate;
  if (!g) return;
  const st = G.states[G.states.length - 1], state = G.won || (G.walking && G.passedGate) ? 'open' : st.key ? 'unlocked' : 'locked', S = +g.dataset.s;
  if (G.gateDrawn === state) return;
  G.gateDrawn = state;
  drawGate(fresh(g, S), S, state, Math.max(1.2, G.L.cs * 0.022));
}
// What the maze shows for the path now: the key and errands she has reached are ticked, the gate unlocked.
function showState() {
  const st = G.states[G.states.length - 1], m = G.m;
  if (G.spr.key) { G.spr.key.classList.toggle('hm-got', st.key); G.spr.key.classList.toggle('hm-bob', !st.key); G.spr.key.hidden = G.walking ? G.walkKey : G.won; }
  m.errands.forEach((c, i) => {
    const e = G.spr['errand' + i];
    if (!e) return;
    e.classList.toggle('hm-got', i < st.done);
    e.classList.toggle('hm-bob', i === st.done);
    e.hidden = G.walking ? i < (G.walkDone || 0) : G.won;
  });
  if (G.spr.party) G.spr.party.classList.toggle('hm-bob', st.done >= m.errands.length && !G.won && !G.walking);
  drawGateSprite();
  renderGoals();
}
function goalList() {
  const m = G.m, st = G.states[G.states.length - 1];
  if (m.key >= 0) return [{ kind: 'key', got: st.key }, { kind: 'party', got: false }];
  if (m.errands.length) return [...m.kinds.map((k, i) => ({ kind: k, got: i < st.done })), { kind: 'party', got: false }];
  return [];
}
function renderGoals() {
  const list = goalList(), L = G.L;
  E.goals.hidden = !list.length;
  if (!list.length || !L) return;
  const S = Math.round(L.bar * 0.8), sig = list.map((x) => x.kind + x.got).join() + S;
  if (E.goals.dataset.sig === sig) return;
  E.goals.dataset.sig = sig;
  E.goals.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  E.goals.textContent = '';
  list.forEach((x, i) => {
    if (i) E.goals.insertAdjacentHTML('beforeend', '<i class="hm-then" aria-hidden="true"></i>');
    const cell = document.createElement('span');
    cell.className = 'hm-want' + (x.got ? ' hm-done' : '');
    const cv = document.createElement('canvas');
    if (x.kind === 'key') drawKey(fresh(cv, S), S, Math.max(1, S * 0.03));
    else if (x.kind === 'party') drawParty(fresh(cv, S), S, Math.max(1, S * 0.025), false);
    else stickerInto(cv, x.kind, S);
    cell.append(cv);
    if (x.got) cell.insertAdjacentHTML('beforeend', `<b class="hm-tick">${ICON.check}</b>`);
    E.goals.append(cell);
  });
}
// Which side of the path each step of it runs on: 0 down the middle; 1 or -1 to the right or the left of the way it
// goes, for the steps into a dead end and back out (to fetch the key or an errand), so the way in and the way back
// run side by side. pts are the cells' middles on screen.
function lanesOf(P, pts) {
  const n = P.length, lane = new Array(Math.max(0, n - 1)).fill(0);
  const dir = (a, b) => [Math.sign(pts[b][0] - pts[a][0]), Math.sign(pts[b][1] - pts[a][1])];
  for (let k = 1; k < n - 1; k++) {
    if (P[k - 1] !== P[k + 1] || lane[k]) continue;
    // back the way it came at k: how far back the way in and the way out stay together
    let T = 1;
    while (k - T - 1 >= 0 && k + T + 1 < n && P[k - T - 1] === P[k + T + 1]) T++;
    // where they part: the way in keeps to the side the path came from, so the two never cross
    const m0 = k - T, [hx, hy] = dir(m0, m0 + 1);
    const side = (q) => { if (q < 0 || q >= n) return 0; const [ax, ay] = dir(m0, q); return ax * -hy + ay * hx; };
    const s = side(m0 - 1) || -side(k + T + 1) || 1;
    for (let i = m0; i < k + T; i++) lane[i] = s;
  }
  // anything else gone over twice (only an old saved path could): to the right
  const edge = (i) => Math.min(P[i], P[i + 1]) + ',' + Math.max(P[i], P[i + 1]), count = new Map();
  lane.forEach((_, i) => count.set(edge(i), (count.get(edge(i)) || 0) + 1));
  lane.forEach((v, i) => { if (!v && count.get(edge(i)) > 1) lane[i] = 1; });
  return lane;
}
// The ribbon's middle line through pts, each step moved o to its side: a corner where it turns, a little bend where it
// moves over to a side, and a round end where it doubles back.
function ribbonLine(pts, lane, o) {
  const n = pts.length, out = [];
  const step = (i) => { const dx = Math.sign(pts[i + 1][0] - pts[i][0]), dy = Math.sign(pts[i + 1][1] - pts[i][1]), off = lane[i] * o; return { dx, dy, nx: -dy * off, ny: dx * off }; };
  let a = step(0);
  out.push([pts[0][0] + a.nx, pts[0][1] + a.ny]);
  for (let i = 1; i < n - 1; i++) {
    const b = step(i), [cx, cy] = pts[i];
    if (a.dx === b.dx && a.dy === b.dy) {
      if (a.nx !== b.nx || a.ny !== b.ny) out.push([cx - a.dx * o + a.nx, cy - a.dy * o + a.ny], [cx + b.dx * o + b.nx, cy + b.dy * o + b.ny]);
    } else if (a.dx === -b.dx && a.dy === -b.dy) {
      // half a circle from the way in to the way back, round the far side of the cell
      const sx = cx + a.nx, sy = cy + a.ny, ex = cx + b.nx, ey = cy + b.ny, mx = (sx + ex) / 2, my = (sy + ey) / 2, r = Math.hypot(ex - sx, ey - sy) / 2;
      if (r < 0.5) out.push([cx, cy]);
      else for (let q = 0; q <= 10; q++) { const t = (q / 10) * Math.PI, u = Math.cos(t), v = Math.sin(t); out.push([mx + ((sx - mx) * u) + a.dx * r * v, my + ((sy - my) * u) + a.dy * r * v]); }
    } else out.push([cx + a.nx + b.nx, cy + a.ny + b.ny]);
    a = b;
  }
  out.push([pts[n - 1][0] + a.nx, pts[n - 1][1] + a.ny]);
  return out;
}
// The path: a pink ribbon through the middle of the paths, from the princess to where the finger is. Into a dead end
// and back out, it goes up one side and comes back down the other, round the end, so the way back can be seen.
function drawPath() {
  const L = G.L, c = fresh(E.pathCv, L.bw, L.bh), P = G.path, cs = L.cs;
  E.stage.dataset.lanes = 0;
  if (P.length < 2) return;
  const pts = P.map((cell) => { const [x, y] = view(cell); return [L.pad + (x + 0.5) * cs, L.pad + (y + 0.5) * cs]; });
  const lanes = lanesOf(P, pts), w = cs * 0.22;
  const line = path2((p) => ribbonLine(pts, lanes, cs * 0.17).forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)));
  E.stage.dataset.lanes = lanes.filter((v) => v).length;
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = LINE_C;
  c.lineWidth = w + 4;
  c.stroke(line);
  c.strokeStyle = '#FF6F9C';
  c.lineWidth = w;
  c.stroke(line);
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.lineWidth = cs * 0.06;
  c.setLineDash([0.1, cs * 0.22]);
  c.stroke(line);
  c.setLineDash([]);
}
// A ring at the end of the path: draw on from here.
function placeEnd() {
  const end = E.end, L = G.L;
  end.hidden = G.walking || G.won;
  if (end.hidden) return;
  const [x, y] = centre(G.path[G.path.length - 1]), s = Math.round(L.cs * 0.7);
  end.style.width = end.style.height = s + 'px';
  end.style.left = `${(x - s / 2).toFixed(1)}px`;
  end.style.top = `${(y - s / 2).toFixed(1)}px`;
}
function nudgeEnd() {
  if (REDUCED) return;
  E.end.animate([{ transform: 'scale(1)' }, { transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 260 });
}
function wiggle(el) {
  if (!el || REDUCED) return;
  el.animate([{ transform: 'none' }, { transform: 'rotate(-10deg) scale(1.08)' }, { transform: 'rotate(8deg) scale(1.08)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 600, easing: 'ease-in-out' });
}

// ---------- the walk and the party ----------
function arrive() {
  if (G.walking || G.won) return;
  if (G.drag) { try { E.stage.releasePointerCapture(G.drag.id); } catch (e) { /* already gone */ } G.drag = null; }
  clearTimeout(G.hintT);
  hideHand();
  G.walking = true;
  G.walkAt = 0;
  G.walkKey = false;
  G.walkDone = 0;
  G.passedGate = false;
  placeEnd();
  saveLevel();
  sfx.mazeGo();
  later(walk, 350);
}
function walk() {
  const P = G.path, speed = 3.1;   // cells a second
  let t0 = performance.now(), pause = 0, lastCell = 0;
  const step = (now) => {
    if (!G || !G.walking) return;
    const dt = Math.min(0.1, (now - t0) / 1000);
    t0 = now;
    if (pause > 0) pause -= dt;
    else G.walkAt = Math.min(P.length - 1, G.walkAt + dt * speed);
    const k = Math.floor(G.walkAt + 1e-6);
    while (lastCell < k) {
      lastCell++;
      const cell = P[lastCell], before = G.states[lastCell - 1], now2 = G.states[lastCell];
      sfx.mazeStep(lastCell);
      if (gateAt(G.m, P[lastCell - 1], cell) && !G.passedGate) { G.passedGate = true; sfx.mazeGate(); drawGateSprite(); }
      if (now2.key && !before.key) { G.walkKey = true; pause = 0.3; sparkleAt(cell, ['#FFD447', '#FFF0B8']); sfx.mazeKey(); }
      if (now2.done > before.done) { G.walkDone = now2.done; pause = 0.3; sparkleAt(cell, SPARKS); sfx.mazePick(before.done); }
      showState();
    }
    placePrincess(REDUCED ? Math.floor(G.walkAt) : G.walkAt);   // less motion: a cell at a time
    if (G.walkAt >= P.length - 1 && pause <= 0) { G.walking = false; party(); return; }
    G.raf = requestAnimationFrame(step);
  };
  G.raf = requestAnimationFrame(step);
}
function party() {
  G.won = true;
  E.stage.dataset.won = '1';
  placePrincess(G.path.length - 1);
  showState();
  placeEnd();
  const pr = G.spr.princess, cs = G.L.cs;
  if (pr && !REDUCED) pr.animate([{ transform: 'none' }, { transform: 'translateY(-18%)', offset: 0.3 }, { transform: 'none', offset: 0.6 }, { transform: 'translateY(-9%)', offset: 0.8 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
  const [gx, gy] = centre(G.m.goal);
  placePals(true);
  const fr = G.spr.friend;
  if (fr && !REDUCED) fr.animate([{ transform: 'none' }, { transform: 'translateY(-25%) rotate(-8deg)', offset: 0.4 }, { transform: 'none' }], { duration: 600, iterations: 2 });
  if (G.spr.party && !REDUCED) G.spr.party.animate([{ transform: 'none' }, { transform: 'scale(1.1)', offset: 0.4 }, { transform: 'none' }], { duration: 500 });
  const r = E.stage.getBoundingClientRect();
  sparkle(r.left + gx, r.top + gy, SPARKS, 12, cs);
  sfx.mazeParty();
  later(() => sfx.fanfare(), 250);
  confetti(['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#F48FB8', '#8E5CE6']);
  E.done.show(W.win);
  later(() => say(W.win), 700);
  saved.set('p' + G.lv.n, { i: G.i + 1, path: [] });
}
function quietWin() {
  E.stage.dataset.won = '1';
  E.done.show(W.win, false);
  saved.set('p' + G.lv.n, { i: G.i + 1, path: [] });
  if (G.L) { placePrincess(G.path.length - 1); placePals(false); showState(); placeEnd(); }
}
function nextMaze() { if (G) openMaze(G.lv, G.won ? G.i + 1 : G.i, null); }
function againMaze() { if (G) openMaze(G.lv, G.i, null); }

// ---------- hints: a hand draws the next bit of the way ----------
function armHint(ms) {
  if (!G) return;
  clearTimeout(G.hintT);
  G.hintT = setTimeout(() => { if (G && E && !E.screen.hidden) hint(); }, ms);
}
function hideHand() {
  if (!E) return;
  E.hand.getAnimations().forEach((a) => a.cancel());
  E.hand.hidden = true;
}
function hint() {
  if (!G || E.screen.hidden || G.won || G.walking) return;
  if (G.drag || !G.L) { armHint(6000); return; }
  armHint(15000);
  const last = G.path[G.path.length - 1], way = route(G.m, last, G.states[G.states.length - 1]);
  if (!way) return;
  const pts = [last, ...way.slice(0, 3)].map(centre), r = E.stage.getBoundingClientRect(), hw = Math.round(Math.max(48, Math.min(80, G.L.cs * 0.75)));
  E.end.classList.add('hm-hint');
  later(() => E.end.classList.remove('hm-hint'), 3000);
  const next = G.m.key >= 0 && !G.states[G.states.length - 1].key ? G.spr.key : G.spr['errand' + G.states[G.states.length - 1].done] || G.spr.party;
  if (next) { next.classList.add('hm-hint'); later(() => next.classList.remove('hm-hint'), 3000); }
  const hand = E.hand;
  hand.style.width = hw + 'px';
  hand.hidden = false;
  const tip = (x, y) => `translate(${(r.left + x - hw * 0.4).toFixed(1)}px, ${(r.top + y - hw * 0.06).toFixed(1)}px)`;
  const kf = [{ transform: tip(pts[0][0] + 20, pts[0][1] + 40), opacity: 0 }, { transform: tip(...pts[0]), opacity: 1, offset: 0.15 }];
  pts.slice(1).forEach((p, k) => kf.push({ transform: tip(...p), opacity: 1, offset: 0.25 + (0.55 * (k + 1)) / (pts.length - 1) }));
  kf.push({ transform: tip(...pts[pts.length - 1]), opacity: 0 });
  const a = hand.animate(kf, { duration: REDUCED ? 1 : 2800, easing: 'ease-in-out' });
  a.onfinish = () => { hand.hidden = true; };
}

// ---------- the finger ----------
function stagePt(e) { const r = E.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
// The cell under a point, in the maze's own cells. Loose: the nearest cell, a near miss counts. Strict: only well
// inside a cell, so a finger on the line between two cells doesn't flicker between them.
function cellAt(p, strict) {
  const L = G.L, fx = (p.x - L.ox - L.pad) / L.cs, fy = (p.y - L.oy - L.pad) / L.cs;
  if (fx < -0.6 || fy < -0.6 || fx > L.vw + 0.6 || fy > L.vh + 0.6) return -1;
  const x = Math.max(0, Math.min(L.vw - 1, Math.floor(fx))), y = Math.max(0, Math.min(L.vh - 1, Math.floor(fy)));
  if (strict) { const ex = fx - x, ey = fy - y; if (ex < 0.12 || ex > 0.88 || ey < 0.12 || ey > 0.88) return -2; }
  const [mx, my] = G.L.flip ? [y, x] : [x, y];
  return my * G.m.w + mx;
}
function onDown(e) {
  if (!G || !G.L || G.walking || G.won || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary && G.drag) dropDrag();  // a new touch: the last one's lift got lost
  if (G.drag) return;
  armHint(G.tutor ? 9000 : 12000);
  hideHand();
  const c = cellAt(stagePt(e), false);
  if (c < 0) return;
  e.preventDefault();
  const j = G.path.lastIndexOf(c), keep = { path: G.path.slice(), states: G.states.slice(), pins: new Set(G.pins) };
  if (j >= 0) truncate(j + 1);
  else {
    // a little way past the end of the path still counts: it reaches there
    const way = route(G.m, G.path[G.path.length - 1], G.states[G.states.length - 1], c, 3);
    if (!way) { nudgeEnd(); E.end.classList.add('hm-hint'); later(() => E.end.classList.remove('hm-hint'), 2000); return; }
    for (const cell of way) if (reach(cell) !== 'ok') break;
  }
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* drawing works without it */ }
  G.drag = { id: e.pointerId, keep, moved: j < 0, at: c };
  changed();
  if (G.path[G.path.length - 1] === G.m.goal) arrive();
}
// Forget a touch: one that never drew rubbed nothing out either.
function dropDrag() {
  const D = G.drag;
  G.drag = null;
  if (D && !D.moved) { G.path = D.keep.path; G.states = D.keep.states; G.pins = D.keep.pins; if (G.L) changed(); }
}
function onMove(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId || G.walking) return;
  const c = cellAt(stagePt(e), true);
  if (c < 0 || c === D.at) return;
  D.at = c;
  D.moved = true;
  follow(c);
}
function onUp(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  G.drag = null;
  // a tap on the path, without drawing: nothing rubbed out
  if (!D.moved && e.type === 'pointerup') { G.path = D.keep.path; G.states = D.keep.states; G.pins = D.keep.pins; changed(); }
  saveLevel();
}

addGame({
  id: 'hedge-maze',
  name: W.name,
  tile: { color: '#E2F5D5', art: TILE },
  css: `
#game-hedge-maze .hm-board, #game-hedge-maze .hm-path { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-hedge-maze .hm-board { border-radius: 16px; box-shadow: var(--shadow); }
#game-hedge-maze .hm-layer { position: absolute; inset: 0; pointer-events: none; }
#game-hedge-maze .hm-sprite { position: absolute; left: 0; top: 0; pointer-events: none; transform-origin: 50% 85%; }
#game-hedge-maze .hm-gate { transform-origin: 50% 50%; }
#game-hedge-maze .hm-princess { filter: drop-shadow(0 3px 2px rgba(30, 41, 68, .3)); }
#game-hedge-maze .hm-bob { animation: hm-bob 2.2s ease-in-out infinite; }
#game-hedge-maze .hm-got { opacity: .35; }
#game-hedge-maze .hm-sprite.hm-hint, #game-hedge-maze .hm-end.hm-hint { animation: hm-glow 1s ease-in-out 3; }
@keyframes hm-bob { 50% { scale: 1.08; } }
@keyframes hm-glow { 50% { scale: 1.22; filter: drop-shadow(0 0 8px #FFC83D); } }
#game-hedge-maze .hm-end { position: absolute; left: 0; top: 0; border-radius: 50%; box-sizing: border-box; border: 5px solid #FF6F9C; pointer-events: none;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, .7); animation: hm-ping 1.4s ease-out infinite; }
@keyframes hm-ping { 0% { scale: .7; opacity: 1; } 100% { scale: 1.3; opacity: .1; } }
#game-hedge-maze .hm-goals { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 8px; padding: 0 16px; box-sizing: border-box;
  border-radius: 99px; background: var(--card); box-shadow: var(--shadow); }
#game-hedge-maze .hm-want { position: relative; display: grid; place-items: center; }
#game-hedge-maze .hm-want canvas { display: block; }
#game-hedge-maze .hm-done canvas { opacity: .45; }
#game-hedge-maze .hm-tick { position: absolute; right: -6px; bottom: -6px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center;
  background: #57C15A; color: #fff; box-shadow: 0 0 0 2px var(--card); }
#game-hedge-maze .hm-tick svg { width: 17px; height: 17px; stroke-width: 3.4; }
#game-hedge-maze .hm-then { width: 0; height: 0; border-left: 10px solid var(--ink-soft); border-block: 8px solid transparent; opacity: .5; }
#game-hedge-maze .hm-hand { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 41; transform-origin: 0 0; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
#game-hedge-maze .hm-hand svg { display: block; width: 100%; height: auto; }
#game-hedge-maze .tools .size { padding: 4px 8px; }
#game-hedge-maze .tools .size span { display: none; }
`,
  sounds: {
    // the path grows: a soft note a cell, climbing and falling round the scale
    mazeDraw: (m, t0, n) => { const k = n % 16, i = k < 8 ? k : 16 - k; blip(m, t0, { f: penta(i + 2), vol: 0.07, dur: 0.12, rise: 0.003, echo: 0.15 }); },
    // rubbing it out: a quieter note, down
    mazeBack: (m, t0, n) => blip(m, t0, { f: penta(n % 8) / 2, vol: 0.05, dur: 0.08, rise: 0.003 }),
    // into a hedge: leaves rustling
    mazeRustle: (m, t0) => { hiss(m, t0, { f: 2600, to: 1400, q: 0.7, vol: 0.07, dur: 0.18, rise: 0.02 }); hiss(m, t0 + 0.08, { f: 1900, q: 0.8, vol: 0.05, dur: 0.12, rise: 0.02 }); },
    // the key: a jingle
    mazeKey: (m, t0) => { for (let k = 0; k < 4; k++) bell(m, t0 + k * 0.05, [2093, 2637, 2349.3, 3136][k], 0.04, 0.5); },
    // an errand done
    mazePick: (m, t0, i) => { bubble(m, t0, penta(7 + i), 0.1); bell(m, t0 + 0.05, penta(10 + i * 2), 0.07, 0.8); bell(m, t0 + 0.14, penta(12 + i * 2), 0.05, 0.8); },
    // off she goes
    mazeGo: (m, t0) => [0, 2, 4, 7].forEach((k, i) => mallet(m, t0 + i * 0.07, penta(k + 2), 0.12, 0.3)),
    // a footstep: a soft pat, and a little note
    mazeStep: (m, t0, i) => { hiss(m, t0, { filter: 'lowpass', f: 900, vol: 0.06, dur: 0.05 }); blip(m, t0, { f: i % 2 ? 330 : 294, to: 200, vol: 0.08, dur: 0.07, rise: 0.002 }); },
    // the gate swings open
    mazeGate: (m, t0) => { blip(m, t0, { type: 'triangle', f: 330, to: 620, vol: 0.06, dur: 0.35, rise: 0.05, glide: 0.3 }); bell(m, t0 + 0.3, 1046.5, 0.06, 0.9); },
    // the party: giggles and a pop of balloons
    mazeParty: (m, t0) => { for (let i = 0; i < 6; i++) bubble(m, t0 + i * 0.075, penta(7 + (i % 2) * 2 + (i >> 1)), 0.09); },
  },
  build(el) {
    E = { ...el };
    const st = el.stage, mk = (tag, cls, parent = st) => { const x = document.createElement(tag); x.className = cls; parent.append(x); return x; };
    E.board = mk('canvas', 'hm-board');
    E.board.setAttribute('role', 'img');
    E.pathCv = mk('canvas', 'hm-path');
    E.layer = mk('div', 'hm-layer');
    E.end = mk('span', 'hm-end');
    E.end.hidden = true;
    E.goals = mk('div', 'hm-goals');
    E.hand = mk('div', 'hm-hand', el.screen);
    E.hand.innerHTML = HAND_SVG;
    E.hand.hidden = true;
    E.done = donePanel(el.tray, [
      { label: W.next, icon: 'arrow', primary: true, onClick: nextMaze },
      { label: W.again, icon: 'reset', onClick: againMaze },
    ]);
    onLang(() => { if (G && !E.screen.hidden) { renderLevels(); E.board.setAttribute('aria-label', tr(W.maze)); } });
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => st.addEventListener(t, onUp));
  },
  show() {
    const n = saved.get('level', 1);
    if (!G) openLevel(LEVELS.some((l) => l.n === n) ? n : 1);
    else { layout(); if (!G.won) armHint(4000); }
    renderLevels();
    if (G && !G.won) speakSoon();
  },
  hide() {
    if (!G) return;
    stopAll();
    clearTimeout(G.hintT);
    E.stage.querySelectorAll('*').forEach((el) => el.getAnimations().forEach((a) => {
      if (!(typeof CSSAnimation !== 'undefined' && a instanceof CSSAnimation) && !(typeof CSSTransition !== 'undefined' && a instanceof CSSTransition)) a.cancel();
    }));
  },
  layout() { layout(); },
});
