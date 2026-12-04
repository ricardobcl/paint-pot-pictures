// games/arrow-trail.js: Arrow Trail, early coding. Arrow cards steer the princess's carriage across a garden to a
// castle or a friend. At 4 each arrow drives at once; at 5 she lays a few cards in a row, presses the big green button
// and watches the carriage follow them, picking things up in order; at 6+ there are repeat cards, a key for a gate,
// and a sparkle for the shortest way. A bump stops the carriage softly and lights up the card to fix.
// Arrows always mean directions on the screen, never "turn left".
const saved = gameStore('arrow-trail');
let G = null;   // the board being played
let E = null;   // the screen's parts

const LINE_C = '#2A3350';
const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const DIRS = ['up', 'left', 'down', 'right'];
const ROT = { right: 0, down: 90, left: 180, up: -90 };
const DCOL = { up: '#4BA6E6', right: '#57C15A', down: '#8E5CE6', left: '#FF8A33' };
const LEVELS = [
  { n: 1, size: 5, drive: true, label: { en: 'Drive: each arrow moves at once', pt: 'Conduzir: cada seta anda logo' } },
  { n: 2, size: 6, label: { en: 'Plan a few arrows, then go', pt: 'Planear algumas setas e depois andar' } },
  { n: 3, size: 7, repeat: true, label: { en: 'Repeat cards, keys and gates', pt: 'Cartões de repetir, chaves e portões' } },
];
const W = {
  name: { en: 'Arrow Trail', pt: 'Caminho das Setas' },
  drive: { en: 'Tap the arrows to drive {to}!', pt: 'Toca nas setas para ires {to}!' },
  plan: { en: 'Put arrows in the row, then press the green button!', pt: 'Põe setas na fila e depois carrega no botão verde!' },
  order: { en: 'Pick up {a}, then {b}!', pt: 'Apanha {a} e depois {b}!' },
  repeat: { en: 'A yellow card does an arrow again!', pt: 'Um cartão amarelo repete uma seta!' },
  key: { en: 'Get the key to open the gate!', pt: 'Apanha a chave para abrir o portão!' },
  bump: { en: 'Oops! Something is in the way.', pt: 'Ups! Há qualquer coisa no caminho.' },
  edge: { en: 'Oops! That is the end of the garden.', pt: 'Ups! Ali acaba o jardim.' },
  gate: { en: 'The gate is locked. Get the key first!', pt: 'O portão está fechado. Primeiro apanha a chave!' },
  first: { en: 'First {a}!', pt: 'Primeiro {a}!' },
  short: { en: 'Almost! Add more arrows.', pt: 'Quase! Põe mais setas.' },
  win: { en: 'You made it!', pt: 'Conseguiste!' },
  best: { en: 'The shortest way!', pt: 'O caminho mais curto!' },
  next: { en: 'Next trail', pt: 'Próximo caminho' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  go: { en: 'Go', pt: 'Vai' },
  up: { en: 'Up', pt: 'Para cima' },
  down: { en: 'Down', pt: 'Para baixo' },
  left: { en: 'Left', pt: 'Para a esquerda' },
  right: { en: 'Right', pt: 'Para a direita' },
  times: { en: '{n} times', pt: '{n} vezes' },
  card: { en: '{d}, {n} times. Tap to take it away', pt: '{d}, {n} vezes. Toca para tirar' },
  slot: { en: 'An empty place for a card', pt: 'Um lugar vazio para um cartão' },
};
const ITEMS = {
  flower: { en: 'the flower', pt: 'a flor' },
  cupcake: { en: 'the cupcake', pt: 'o bolinho' },
  heart: { en: 'the heart', pt: 'o coração' },
  present: { en: 'the present', pt: 'o presente' },
  'ice-cream': { en: 'the ice cream', pt: 'o gelado' },
  balloon: { en: 'the balloon', pt: 'o balão' },
  crown: { en: 'the crown', pt: 'a coroa' },
  star: { en: 'the star', pt: 'a estrela' },
};
const GOALS = {
  castle: { en: 'to the castle', pt: 'até ao castelo' },
  bunny: { en: 'to the bunny', pt: 'até ao coelhinho' },
  kitten: { en: 'to the kitten', pt: 'até ao gatinho' },
  puppy: { en: 'to the puppy', pt: 'até ao cãozinho' },
  teddy: { en: 'to the teddy', pt: 'até ao ursinho' },
  frog: { en: 'to the frog', pt: 'até ao sapinho' },
  duckling: { en: 'to the duckling', pt: 'até ao patinho' },
  unicorn: { en: 'to the unicorn', pt: 'até ao unicórnio' },
};

// The first boards of each level, drawn by hand: S the carriage, G where it goes, * a star to pick up on the way,
// 1 and 2 things to pick up in that order, K a key, D its gate, B a bush, R a rock, P a pond, H a hedge.
const HAND = {
  1: [
    { goal: 'castle', map: ['.....', '.B..R', 'S.*.G', '.....', '..P..'] },
    { goal: 'bunny', map: ['S..B.', '.R.*.', '...BG', '.P...', '.....'] },
    { goal: 'kitten', map: ['..R.G', '.B.B.', '*....', '.PP.B', 'S..*.'] },
  ],
  2: [
    { goal: 'castle', slots: 3, map: ['......', '..B...', '.S..G.', '....R.', '.P....', '......'] },
    { goal: 'puppy', items: ['flower'], map: ['......', '.S1...', '.BB.R.', '...G..', '.P...B', '......'] },
    { goal: 'bunny', items: ['cupcake', 'heart'], map: ['......', 'S1....', '.B2...', '.BG.R.', '....P.', '......'] },
  ],
  3: [
    { goal: 'castle', slots: 2, map: ['.......', '.B...R.', '.......', 'S.....G', '.......', '..P..B.', '.......'] },
    { goal: 'unicorn', map: ['S..H...', '...H.G.', 'K..D...', '.R.H.B.', '...H...', '.P.H...', '...H...'] },
    { goal: 'teddy', items: ['flower'], map: ['.......', '.S..K..', '.R.....', 'HHHDHHH', '...1.B.', '.P.....', '...G...'] },
  ],
};

// ---------- boards: hand-made first, then made up from the board's number, always solvable ----------
const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lvOf = (n) => LEVELS.find((l) => l.n === n) || LEVELS[0];

function parseBoard(spec, lv, seed) {
  const N = spec.map.length, cells = [], items = [];
  let start = null, goal = null, key = null, gate = null;
  spec.map.forEach((row, y) => [...row].forEach((ch, x) => {
    let k = '.';
    if (ch === 'S') start = { x, y };
    else if (ch === 'G') goal = { x, y };
    else if (ch === 'K') key = { x, y };
    else if (ch === 'D') { gate = { x, y }; k = 'D'; }
    else if (ch === '*') items.push({ x, y, kind: 'star' });
    else if (/[1-9]/.test(ch)) items[+ch - 1] = { x, y, kind: (spec.items || [])[+ch - 1] || 'flower' };
    else if ('BRPH'.includes(ch)) k = ch;
    cells.push(k);
  }));
  const b = { N, cells, start, goal, goalKind: GOALS[spec.goal] ? spec.goal : 'castle', items: items.filter(Boolean), ordered: !lv.drive, key, gate, seed, map: spec.map };
  const run = lv.repeat ? 3 : 1, sol = solve(b, startState(b), run);
  if (!start || !goal || !sol) return null;
  b.best = run > 1 ? solve(b, startState(b), 1).length : sol.length;   // steps on the shortest way
  b.cards = sol.length;
  b.slots = lv.drive ? 0 : Math.max(1, Math.min(spec.slots || sol.length + 1, lv.repeat ? 7 : 6));
  b.route = sol;
  return b;
}
const startState = (b) => ({ x: b.start.x, y: b.start.y, got: 0, stars: 0, key: false });
// One step from state s: where it lands, what happens there, or why it can't go.
function tryMove(b, s, dir) {
  const x = s.x + STEP[dir][0], y = s.y + STEP[dir][1], out = { ...s, x, y, ok: true, ev: null };
  if (x < 0 || y < 0 || x >= b.N || y >= b.N) return { ...out, ok: false, why: 'edge' };
  const k = b.cells[y * b.N + x];
  if ('BRPH'.includes(k)) return { ...out, ok: false, why: 'block' };
  if (k === 'D' && !s.key) return { ...out, ok: false, why: 'gate' };
  if (k === 'D') out.ev = 'gate';
  if (b.key && !s.key && x === b.key.x && y === b.key.y) { out.key = true; out.ev = 'key'; }
  const ii = b.items.findIndex((it) => it.x === x && it.y === y);
  if (ii >= 0) {
    if (b.ordered) {
      if (ii > s.got) return { ...out, ok: false, why: 'order', item: s.got };
      if (ii === s.got) { out.got = s.got + 1; out.ev = 'item'; out.item = ii; }
    } else if (!((s.stars >> ii) & 1)) { out.stars = s.stars | (1 << ii); out.ev = 'item'; out.item = ii; }
  }
  if (x === b.goal.x && y === b.goal.y) {
    if (b.ordered && out.got < b.items.length) return { ...out, ok: false, why: 'early', item: out.got };
    out.ev = 'goal';
  }
  return out;
}
const sKey = (s) => `${s.x},${s.y},${s.got},${s.key ? 1 : 0}`;
// The fewest cards from s to the goal, each card an arrow done 1 to run times: a list of { d, t }, or null.
function solve(b, s0, run) {
  const seen = new Set([sKey(s0)]);
  let front = [{ s: s0, cards: [] }];
  for (let depth = 0; depth < 40 && front.length; depth++) {
    const next = [];
    for (const { s, cards } of front) {
      for (const d of DIRS) {
        let cur = s;
        for (let t = 1; t <= run; t++) {
          const r = tryMove(b, cur, d);
          if (!r.ok) break;
          cur = r;
          const list = [...cards, { d, t }];
          if (r.ev === 'goal') return list;
          const k = sKey(cur);
          if (!seen.has(k)) { seen.add(k); next.push({ s: cur, cards: list }); }
        }
      }
    }
    front = next;
  }
  return null;
}
const turnsOf = (path) => path.slice(2).filter((p, i) => (p[0] - path[i + 1][0]) !== (path[i + 1][0] - path[i][0]) || (p[1] - path[i + 1][1]) !== (path[i + 1][1] - path[i][1])).length;
// A wandering path that never runs alongside itself, so it reads as one trail.
function walk(R, N, len, start, straight) {
  for (let t = 0; t < 60; t++) {
    const path = [start];
    let dir = null;
    while (path.length <= len) {
      const [x, y] = path[path.length - 1];
      const opts = DIRS.filter((d) => {
        const nx = x + STEP[d][0], ny = y + STEP[d][1];
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) return false;
        return path.every(([px, py], i) => (i === path.length - 1 ? px !== nx || py !== ny : Math.abs(px - nx) + Math.abs(py - ny) > 1));
      });
      if (!opts.length) break;
      dir = dir && opts.includes(dir) && R() < straight ? dir : opts[Math.floor(R() * opts.length)];
      path.push([x + STEP[dir][0], y + STEP[dir][1]]);
    }
    if (path.length === len + 1) return path;
  }
  return null;
}
const pickOf = (R, list) => list[Math.floor(R() * list.length)];
// Bushes, rocks and ponds on cells off the trail, most of them beside it.
function scatter(R, grid, path, n, kinds) {
  const N = grid.length, on = new Set(path.map(([x, y]) => y * N + x)), pool = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (grid[y][x] !== '.' || on.has(y * N + x)) continue;
    const near = path.some(([px, py]) => Math.abs(px - x) + Math.abs(py - y) === 1);
    for (let k = near ? 3 : 1; k > 0; k--) pool.push([x, y]);
  }
  for (let i = 0; i < n && pool.length; i++) {
    const [x, y] = pickOf(R, pool);
    grid[y][x] = pickOf(R, kinds);
    for (let j = pool.length - 1; j >= 0; j--) if (pool[j][0] === x && pool[j][1] === y) pool.splice(j, 1);
  }
}
const GOAL_KINDS = Object.keys(GOALS);
const ITEM_KINDS = ['flower', 'cupcake', 'heart', 'present', 'ice-cream', 'balloon', 'crown'];
function makeBoard(lv, i) {
  const seed = lv.n * 7919 + i * 104729 + 17, R = seeded(seed), N = lv.size;
  for (let tries = 0; tries < 300; tries++) {
    const grid = Array.from({ length: N }, () => Array(N).fill('.')), cell = () => [Math.floor(R() * N), Math.floor(R() * N)];
    const goal = pickOf(R, GOAL_KINDS);
    let spec = null;
    if (lv.drive) {
      const len = 5 + Math.floor(R() * 3), path = walk(R, N, len, cell(), 0.55);
      if (!path || turnsOf(path) < 1) continue;
      path.slice(1, -1).sort(() => R() - 0.5).slice(0, 2).forEach(([x, y]) => { grid[y][x] = '*'; });
      grid[path[0][1]][path[0][0]] = 'S';
      grid[path[len][1]][path[len][0]] = 'G';
      scatter(R, grid, path, 4 + Math.floor(R() * 3), ['B', 'B', 'R', 'P']);
      spec = { goal, map: grid.map((r) => r.join('')) };
    } else if (!lv.repeat) {
      const len = 3 + (i % 3), path = walk(R, N, len, cell(), 0.45);
      if (!path || (len > 3 && turnsOf(path) < 1)) continue;
      const a = 1 + Math.floor(R() * (len - 2)), c = a + 1 + Math.floor(R() * (len - 1 - a));
      grid[path[a][1]][path[a][0]] = '1';
      grid[path[c][1]][path[c][0]] = '2';
      grid[path[0][1]][path[0][0]] = 'S';
      grid[path[len][1]][path[len][0]] = 'G';
      scatter(R, grid, path, 5 + Math.floor(R() * 3), ['B', 'B', 'R', 'P']);
      const kinds = ITEM_KINDS.slice().sort(() => R() - 0.5);
      spec = { goal, items: kinds.slice(0, 2), map: grid.map((r) => r.join('')) };
    } else if (i % 3 === 1) {
      // a long trail with straight runs: repeat cards make it short
      const len = 7 + Math.floor(R() * 4), path = walk(R, N, len, cell(), 0.85);
      if (!path) continue;
      grid[path[0][1]][path[0][0]] = 'S';
      grid[path[len][1]][path[len][0]] = 'G';
      if (R() < 0.5) { const [x, y] = path[2 + Math.floor(R() * (len - 3))]; grid[y][x] = '1'; }
      scatter(R, grid, path, 6 + Math.floor(R() * 4), ['B', 'R', 'P', 'B']);
      spec = { goal, items: [pickOf(R, ITEM_KINDS)], map: grid.map((r) => r.join('')) };
    } else {
      // a hedge across the garden with a locked gate, and the key on the carriage's side
      const vert = R() < 0.5, c = 2 + Math.floor(R() * (N - 4)), g = Math.floor(R() * N);
      for (let k = 0; k < N; k++) { const [x, y] = vert ? [c, k] : [k, c]; grid[y][x] = k === g ? 'D' : 'H'; }
      const side = (a) => { for (let k = 0; k < 200; k++) { const [x, y] = cell(); if ((vert ? x : y) !== c && ((vert ? x : y) < c) === a && grid[y][x] === '.') return [x, y]; } return null; };
      const s = side(true), gl = side(false);
      if (!s || !gl) continue;
      grid[s[1]][s[0]] = 'S';
      grid[gl[1]][gl[0]] = 'G';
      const k = side(true);
      if (!k || Math.abs(k[0] - s[0]) + Math.abs(k[1] - s[1]) < 2) continue;
      grid[k[1]][k[0]] = 'K';
      const items = [];
      const f = R() < 0.4 && side(R() < 0.5);
      if (f) { grid[f[1]][f[0]] = '1'; items.push(pickOf(R, ITEM_KINDS)); }
      const gx = vert ? c : g, gy = vert ? g : c, nearGate = (x, y) => Math.abs(x - gx) + Math.abs(y - gy) <= 1;
      for (let n = 3 + Math.floor(R() * 4); n > 0;) {
        const [x, y] = cell();
        if (grid[y][x] !== '.' || nearGate(x, y)) continue;
        grid[y][x] = pickOf(R, ['B', 'R', 'P']);
        n--;
      }
      spec = { goal, items, map: grid.map((r) => r.join('')) };
    }
    const b = parseBoard(spec, lv, seed);
    if (!b) continue;
    if (lv.drive && b.best < 4) continue;
    if (!lv.drive && !lv.repeat && (b.best < 3 || b.best > 5)) continue;
    if (lv.repeat && (b.best < 6 || b.best > 13 || b.cards > 6 || b.best - b.cards < 2)) continue;
    return b;
  }
  return null;
}
function boardFor(lv, i) {
  const hand = HAND[lv.n];
  if (i < hand.length) return parseBoard(hand[i], lv, lv.n * 31 + i);
  return makeBoard(lv, i) || parseBoard(hand[i % hand.length], lv, lv.n * 31 + i);
}

// ---------- art: flat bright shapes with dark rounded outlines, like the tiles and stickers ----------
// A canvas sized for the screen and wiped clean (fitCanvas keeps the old drawing when the size is the same).
const fresh = (cv, w, h = w) => { const c = fitCanvas(cv, w, h); c.clearRect(0, 0, w, h); return c; };
const path2 = (f) => { const p = new Path2D(); f(p); return p; };
const circleP = (x, y, r) => path2((p) => p.arc(x, y, r, 0, Math.PI * 2));
const ellP = (x, y, rx, ry, a = 0) => path2((p) => p.ellipse(x, y, rx, ry, a, 0, Math.PI * 2));
const rrectP = (x, y, w, h, r) => path2((p) => { r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); });
// Paths filled with one paint and outlined as one: every outline first, then every fill over the inner half.
function inked(c, paths, fill, ink) {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = LINE_C;
  c.lineWidth = ink * 2;
  paths.forEach((p) => c.stroke(p));
  c.fillStyle = fill;
  paths.forEach((p) => c.fill(p));
}
function drawBush(c, x, y, s, ink, R) {
  const cx = x + s / 2, cy = y + s * 0.54, r = s * 0.2;
  const blobs = [[-0.95, 0.3, 1], [0.95, 0.3, 1], [0, -0.35, 1.18], [-0.1, 0.55, 1]].map(([a, b, k]) => [cx + a * r, cy + b * r, r * k]);
  inked(c, blobs.map(([a, b, rr]) => circleP(a, b, rr)), '#57C15A', ink);
  c.fillStyle = '#86DB7A';
  blobs.slice(0, 3).forEach(([a, b, rr]) => c.fill(circleP(a - rr * 0.28, b - rr * 0.3, rr * 0.4)));
  c.fillStyle = '#EF3E5C';
  for (let k = 0; k < 3; k++) {
    const a = R() * Math.PI * 2, d = r * (0.3 + R() * 0.9);
    c.fill(circleP(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, Math.max(2, s * 0.035)));
  }
}
function drawRock(c, x, y, s, ink, R) {
  const cx = x + s / 2, cy = y + s * 0.56, pts = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + R() * 0.3, rr = s * (0.27 + R() * 0.07);
    pts.push([cx + Math.cos(a) * rr * 1.15, cy + Math.sin(a) * rr * 0.85]);
  }
  const rock = path2((p) => {
    const m = (i) => pts[(i + pts.length) % pts.length], mid = (i) => [(m(i)[0] + m(i + 1)[0]) / 2, (m(i)[1] + m(i + 1)[1]) / 2];
    p.moveTo(...mid(0));
    for (let i = 1; i <= pts.length; i++) p.quadraticCurveTo(...m(i), ...mid(i));
    p.closePath();
  });
  inked(c, [rock], '#B7C1D3', ink);
  c.save();
  c.clip(rock);
  c.fillStyle = '#97A3B8';
  c.fill(ellP(cx + s * 0.08, cy + s * 0.22, s * 0.36, s * 0.14));
  c.fillStyle = '#DCE3EE';
  c.fill(ellP(cx - s * 0.1, cy - s * 0.12, s * 0.12, s * 0.06, -0.4));
  c.restore();
  c.strokeStyle = LINE_C;
  c.lineWidth = ink * 0.8;
  c.beginPath();
  c.moveTo(cx + s * 0.05, cy - s * 0.2);
  c.lineTo(cx + s * 0.1, cy - s * 0.08);
  c.lineTo(cx + s * 0.04, cy + s * 0.02);
  c.stroke();
}
function drawPond(c, x, y, s, ink) {
  const cx = x + s / 2, cy = y + s / 2, pond = ellP(cx, cy, s * 0.43, s * 0.36);
  inked(c, [pond], '#7FD1FF', ink);
  c.save();
  c.clip(pond);
  c.strokeStyle = 'rgba(255,255,255,.8)';
  c.lineWidth = Math.max(2, s * 0.03);
  c.beginPath();
  c.arc(cx + s * 0.14, cy + s * 0.12, s * 0.09, Math.PI * 1.1, Math.PI * 1.7);
  c.stroke();
  c.beginPath();
  c.arc(cx + s * 0.18, cy + s * 0.14, s * 0.17, Math.PI * 1.15, Math.PI * 1.55);
  c.stroke();
  c.restore();
  const lx = cx - s * 0.15, ly = cy - s * 0.04, lr = s * 0.15;
  const pad = path2((p) => { p.moveTo(lx, ly); p.arc(lx, ly, lr, 0.35, Math.PI * 2 - 0.15); p.closePath(); });
  inked(c, [pad], '#57C15A', ink * 0.8);
  c.fillStyle = '#FF8FB1';
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; c.fill(ellP(lx - lr * 0.2 + Math.cos(a) * s * 0.035, ly - lr * 0.15 + Math.sin(a) * s * 0.035, s * 0.035, s * 0.022, a)); }
  c.fillStyle = '#FFD447';
  c.fill(circleP(lx - lr * 0.2, ly - lr * 0.15, s * 0.022));
}
// A hedge across the garden: the cells join into one long hedge, with leafy tops and little white flowers.
function drawHedge(c, b, L, ink, R) {
  const cells = [], at = (x, y) => x >= 0 && y >= 0 && x < b.N && y < b.N && 'HD'.includes(b.cells[y * b.N + x]);
  b.cells.forEach((k, i) => { if (k === 'H') cells.push([i % b.N, Math.floor(i / b.N)]); });
  if (!cells.length) return;
  const s = L.tile, inset = s * 0.14, paths = cells.map(([x, y]) => {
    const x0 = L.bm + x * s, y0 = L.bm + y * s;
    const l = at(x - 1, y) ? -inset * 0.2 : inset, r = at(x + 1, y) ? -inset * 0.2 : inset, t = at(x, y - 1) ? -inset * 0.2 : inset, bt = at(x, y + 1) ? -inset * 0.2 : inset;
    return rrectP(x0 + l, y0 + t, s - l - r, s - t - bt, s * 0.22);
  });
  inked(c, paths, '#3FA34A', ink);
  c.fillStyle = '#5DBF5A';
  cells.forEach(([x, y]) => {
    const x0 = L.bm + x * s, y0 = L.bm + y * s;
    for (let k = 0; k < 4; k++) c.fill(circleP(x0 + s * (0.25 + 0.5 * (k % 2)), y0 + s * (0.3 + 0.38 * (k >> 1)), s * 0.14));
  });
  c.fillStyle = '#FFFFFF';
  cells.forEach(([x, y]) => {
    if (R() < 0.5) return;
    const fx = L.bm + (x + 0.25 + R() * 0.5) * s, fy = L.bm + (y + 0.25 + R() * 0.5) * s;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; c.fill(circleP(fx + Math.cos(a) * s * 0.035, fy + Math.sin(a) * s * 0.035, s * 0.028)); }
  });
}
function drawGate(c, S, open, ink) {
  // posts either side, and a little picket gate with a padlock; open, it swings to one side
  const post = (x) => rrectP(x, S * 0.16, S * 0.13, S * 0.7, S * 0.04);
  inked(c, [post(S * 0.08), post(S * 0.79)], '#B06F3A', ink);
  c.fillStyle = '#FFD447';
  c.fill(circleP(S * 0.145, S * 0.17, S * 0.05));
  c.fill(circleP(S * 0.855, S * 0.17, S * 0.05));
  if (open) {
    const planks = [0, 1, 2].map((k) => rrectP(S * (0.21 + k * 0.035), S * (0.3 + k * 0.01), S * 0.05, S * (0.5 - k * 0.02), S * 0.02));
    inked(c, planks, '#E8B27A', ink * 0.8);
    return;
  }
  const planks = [0, 1, 2, 3].map((k) => path2((p) => {
    const x = S * (0.24 + k * 0.135), w = S * 0.11;
    p.moveTo(x, S * 0.34); p.lineTo(x + w / 2, S * 0.27); p.lineTo(x + w, S * 0.34); p.lineTo(x + w, S * 0.8); p.lineTo(x, S * 0.8); p.closePath();
  }));
  const bars = [rrectP(S * 0.2, S * 0.4, S * 0.6, S * 0.08, S * 0.03), rrectP(S * 0.2, S * 0.64, S * 0.6, S * 0.08, S * 0.03)];
  inked(c, [...planks, ...bars], '#E8B27A', ink * 0.8);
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
  // a red bow on the ring
  const bow = [ellP(S * 0.22, S * 0.24, S * 0.09, S * 0.055, -0.5), ellP(S * 0.36, S * 0.2, S * 0.09, S * 0.055, 0.5)];
  inked(c, bow, '#EF3E5C', ink * 0.8);
  inked(c, [circleP(S * 0.29, S * 0.22, S * 0.035)], '#EF3E5C', ink * 0.8);
}
// The princess's carriage, in a 100 x 100 box: pink, with gold wheels and her face at the window.
function drawCarriage(c, S, flip, face, key) {
  c.save();
  c.scale(S / 100, S / 100);
  if (flip) { c.translate(100, 0); c.scale(-1, 1); }
  const ink = 2.4;
  c.fillStyle = 'rgba(30,41,68,.16)';
  c.fill(ellP(51, 92, 36, 5.5));
  const wheel = (x, y, r) => {
    inked(c, [circleP(x, y, r)], '#FFD447', ink);
    c.strokeStyle = '#C98B12';
    c.lineWidth = 2.2;
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; c.beginPath(); c.moveTo(x - Math.cos(a) * r * 0.72, y - Math.sin(a) * r * 0.72); c.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); c.stroke(); }
    inked(c, [circleP(x, y, r * 0.28)], '#FF8A33', ink * 0.7);
  };
  wheel(27, 78, 13);
  wheel(75, 78, 13);
  const body = path2((p) => { p.moveTo(17, 46); p.bezierCurveTo(15, 64, 22, 73, 32, 73); p.lineTo(70, 73); p.bezierCurveTo(80, 73, 87, 64, 85, 46); p.bezierCurveTo(84, 34, 76, 29, 66, 29); p.lineTo(36, 29); p.bezierCurveTo(26, 29, 18, 34, 17, 46); p.closePath(); });
  inked(c, [body], '#F48FB8', ink);
  c.save();
  c.clip(body);
  c.fillStyle = '#D96A98';
  c.fillRect(0, 63, 100, 20);
  c.fillStyle = '#FFC2DA';
  c.fill(ellP(30, 40, 7, 4, -0.5));
  c.restore();
  c.strokeStyle = '#FFD447';
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(20, 63);
  c.lineTo(82, 63);
  c.stroke();
  const win = path2((p) => { p.moveTo(36, 59); p.lineTo(36, 46); p.bezierCurveTo(36, 37, 43, 34, 51, 34); p.bezierCurveTo(59, 34, 66, 37, 66, 46); p.lineTo(66, 59); p.closePath(); });
  inked(c, [win], '#D3ECFF', ink);
  if (face && face.width) {
    c.save();
    c.clip(win);
    c.drawImage(face, 33, 27, 36, 36);
    c.restore();
    c.strokeStyle = LINE_C;
    c.lineWidth = ink;
    c.stroke(win);
  }
  const crown = path2((p) => { p.moveTo(39, 30); p.lineTo(37, 17); p.lineTo(44.5, 23); p.lineTo(51, 12); p.lineTo(57.5, 23); p.lineTo(65, 17); p.lineTo(63, 30); p.closePath(); });
  inked(c, [crown], '#FFD447', ink);
  c.fillStyle = '#EF3E5C';
  c.fill(circleP(51, 23, 2.4));
  c.fillStyle = '#FFFFFF';
  c.fill(circleP(51, 12, 2));
  inked(c, [circleP(87, 50, 4.5)], '#FFD447', ink * 0.8);
  c.restore();
  if (key) {
    c.save();
    c.translate(S * 0.62, -S * 0.02);
    drawKey(c, S * 0.42, ink * S / 100);
    c.restore();
  }
}
// Arrow cards, repeat cards and the go button, as pictures.
const cardSvg = (d) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="22" fill="${DCOL[d]}" stroke="${LINE_C}" stroke-width="5"/>` +
  `<rect x="13" y="12" width="74" height="10" rx="5" fill="#fff" opacity=".28"/>` +
  `<path d="M18 41H49V21L84 50L49 79V59H18Z" fill="#fff" stroke="${LINE_C}" stroke-width="5" stroke-linejoin="round" transform="rotate(${ROT[d]} 50 50)"/></svg>`;
const repSvg = (n) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="22" fill="#FFD447" stroke="${LINE_C}" stroke-width="5"/>` +
  `<path d="M74 34A30 30 0 1 0 79 58" fill="none" stroke="${LINE_C}" stroke-width="7" stroke-linecap="round"/><path d="M64 33L78 37L80 22" fill="none" stroke="${LINE_C}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<text x="49" y="64" text-anchor="middle" font-family="Grandstander, Chalkboard SE, sans-serif" font-weight="800" font-size="34" fill="${LINE_C}">×${n}</text></svg>`;
const badgeSvg = (n) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#FFD447" stroke="${LINE_C}" stroke-width="3.5"/>` +
  `<text x="20" y="27" text-anchor="middle" font-family="Grandstander, Chalkboard SE, sans-serif" font-weight="800" font-size="19" fill="${LINE_C}">×${n}</text></svg>`;
const GO_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#57C15A" stroke="${LINE_C}" stroke-width="5"/>` +
  `<path d="M22 30A32 32 0 0 1 50 14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/>` +
  `<path d="M40 29L73 50L40 71Z" fill="#fff" stroke="${LINE_C}" stroke-width="5" stroke-linejoin="round"/></svg>`;
const HAND_SVG = `<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M23 9c0-6 10-6 10 0v24c1-5 10-5 10 1v2c1-5 10-5 10 1v2c1-5 9-4 9 2v15c0 12-9 21-21 21h-5c-8 0-12-3-16-10L8 52c-3-5 3-10 8-6l7 7z" fill="#FFFFFF" stroke="${LINE_C}" stroke-width="3.5" stroke-linejoin="round"/>` +
  `<path d="M33 34v10M43 37v8M53 40v7" stroke="${LINE_C}" stroke-width="2.5" stroke-linecap="round" opacity=".45"/></svg>`;

// ---------- the tile ----------
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M20 100H52V46H98" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M20 100H52V46H98" fill="none" stroke="#C98B4E" stroke-width="3.5" stroke-dasharray="0.1 8" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="rotate(9 84 34)"><rect x="62" y="12" width="44" height="44" rx="11" fill="#4BA6E6" ${INKLINE}/>
    <path d="M73 33h12v-8l13 9-13 9v-8H73z" fill="#fff" ${INKLINE} transform="rotate(-90 84 34)"/></g>
  <g transform="rotate(-8 40 66)"><rect x="12" y="38" width="56" height="56" rx="13" fill="#57C15A" ${INKLINE}/>
    <path d="M24 59h17V48l19 18-19 18V73H24z" fill="#fff" ${INKLINE}/></g>
  <path d="M98 88l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFD447" ${INKLINE}/>
</svg>`;

// ---------- level buttons ----------
const levelIcon = (lv) => {
  const card = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${cardSvg(d).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
  if (lv.n === 1) return `<svg viewBox="0 0 40 40" aria-hidden="true">${card(5, 5, 30, 'right')}</svg>`;
  if (lv.n === 2) return `<svg viewBox="0 0 40 40" aria-hidden="true">${card(0, 13, 14, 'right')}${card(13, 13, 14, 'up')}${card(26, 13, 14, 'right')}</svg>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${card(1, 4, 22, 'right')}<g transform="translate(19 17) scale(.2)">${repSvg(3).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
};
function renderLevels() {
  renderSizes(E.tools, LEVELS.map((l) => ({ n: l.n, shown: '​' })), G ? G.lv.n : 1, (x) => levelIcon(lvOf(x.n)), (x) => tr(lvOf(x.n).label), (n) => {
    saved.set('level', n);
    hideHand();
    openLevel(n);
    renderLevels();
  });
}

// ---------- saving: per level, which board and the cards on it, or where the carriage drove ----------
function loadLevel(n) {
  const v = saved.get('p' + n, null), o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const i = Number.isInteger(o.i) && o.i >= 0 && o.i < 100000 ? o.i : 0;
  const prog = Array.isArray(o.prog) ? o.prog.filter((c) => Array.isArray(c) && DIRS.includes(c[0]) && [1, 2, 3].includes(c[1])).map(([d, t]) => ({ d, t })) : [];
  const rec = Array.isArray(o.rec) ? o.rec.filter((d) => DIRS.includes(d)) : [];
  const car = o.car && typeof o.car === 'object' ? o.car : null;
  return { i, prog, rec, car };
}
function saveLevel() {
  if (!G) return;
  const o = { i: G.i, prog: G.prog.map((c) => [c.d, c.t]) };
  if (G.lv.drive && !G.won) { o.rec = G.rec.slice(-40); o.car = { x: G.rs.x, y: G.rs.y, stars: G.rs.stars }; }
  saved.set('p' + G.lv.n, o);
}

// ---------- a board in play ----------
function openLevel(n, fresh) {
  stopRun();
  const lv = lvOf(n), st = loadLevel(lv.n);
  openBoard(lv, st.i, fresh ? null : st);
}
function openBoard(lv, i, st) {
  stopRun();
  if (G) clearTimeout(G.hintT);
  clearSprites();
  const b = boardFor(lv, i);
  G = { lv, i, b, prog: [], rec: [], rs: startState(b), car: { x: b.start.x, y: b.start.y, flip: false }, running: false, won: false, marks: new Set(),
    queue: [], timers: new Set(), moving: false, drag: null, said: false, spr: {}, tutor: i === 0 };
  if (st) {
    if (lv.drive && st.car && Number.isInteger(st.car.x) && Number.isInteger(st.car.y) && st.car.x >= 0 && st.car.y >= 0 && st.car.x < b.N && st.car.y < b.N &&
      !'BRPHD'.includes(b.cells[st.car.y * b.N + st.car.x]) && !(st.car.x === b.goal.x && st.car.y === b.goal.y)) {
      G.rs = { ...G.rs, x: st.car.x, y: st.car.y, stars: Number.isInteger(st.car.stars) ? st.car.stars & ((1 << b.items.length) - 1) : 0 };
      G.car = { x: st.car.x, y: st.car.y, flip: false };
      G.rec = st.rec.slice(-40);
    }
    if (!lv.drive) G.prog = st.prog.filter((c) => lv.repeat || c.t === 1).slice(0, b.slots);
  }
  E.done.hide();
  E.trailCtx = null;
  E.stage.dataset.level = lv.n;
  E.stage.dataset.board = i;
  E.stage.dataset.route = b.route.map((c) => c.d + (c.t > 1 ? '*' + c.t : '')).join(',');
  E.stage.dataset.map = b.map.join('/');
  E.stage.dataset.won = '';
  E.panel.classList.toggle('at-drive', !!lv.drive);
  E.reps.hidden = !lv.repeat;
  E.go.hidden = !!lv.drive;
  saveLevel();
  layout();
  armHint(G.tutor ? 1500 : 12000);
  const first = b.items[0], second = b.items[1];
  G.speech = lv.drive ? { en: fill(W.drive.en, { to: GOALS[b.goalKind].en }), pt: fill(W.drive.pt, { to: GOALS[b.goalKind].pt }) }
    : b.key ? W.key : lv.repeat && i === 0 ? W.repeat : second ? pair(W.order, { a: ITEMS[first.kind], b: ITEMS[second.kind] }) : W.plan;
  speakSoon();
}
// a { en, pt } line with { en, pt } words filled in
const pair = (line, vars) => ({ en: fill(line.en, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v.en]))), pt: fill(line.pt, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v.pt]))) });
function speakSoon() {
  if (!G || G.said) return;
  G.said = true;
  later(() => say(G.speech), 500);
}
// timers that hide() stops
function later(f, ms) {
  const g = G, id = setTimeout(() => { if (G === g) { g.timers.delete(id); f(); } }, ms);
  G.timers.add(id);
  return id;
}
function clearTimers() { if (G) { G.timers.forEach((id) => clearTimeout(id)); G.timers.clear(); } }

// ---------- layout ----------
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const Ws = E.stage.clientWidth, Hs = E.stage.clientHeight;
  if (Ws < 120 || Hs < 120) return;
  const lv = G.lv, b = G.b, drive = !!lv.drive, rep = !!lv.repeat, goals = goalList().length > 0;
  const m = Math.max(8, Math.min(18, Math.round(Math.min(Ws, Hs) * 0.016)));
  let best = null;
  for (const side of [false, true]) {
    for (let c = drive ? 120 : 100; c >= 56; c -= 2) {
      const g = Math.round(c * 0.14), sp = Math.round(g * 0.9), cs = drive ? Math.round(c * 0.6) : c;
      const padW = 3 * c + 2 * g + (rep ? c + g * 1.5 : 0), goW = drive ? 0 : Math.round(c * 1.55), ctrlW = padW + (goW ? goW + g * 2 : 0), ctrlH = 2 * c + g;
      const gbH = goals ? Math.round(c * 0.74) : 0;
      let P, cols, rows, B;
      if (!side) {
        P = Ws - 2 * m;
        cols = Math.max(1, Math.floor((P - 2 * sp + g) / (cs + g)));
        if (!drive) cols = Math.min(cols, b.slots);
        rows = drive ? 1 : Math.ceil(b.slots / cols);
        if (ctrlW > P) continue;
      } else {
        cols = drive ? Math.max(3, Math.floor((ctrlW - 2 * sp + g) / (cs + g))) : b.slots <= 5 ? b.slots : Math.ceil(b.slots / 2);
        P = Math.max(ctrlW, cols * (cs + g) - g + 2 * sp);
        rows = drive ? 1 : Math.ceil(b.slots / cols);
      }
      const stripH = rows * cs + (rows - 1) * g + 2 * sp, panelH = (goals ? gbH + g * 1.5 : 0) + stripH + g * 1.5 + ctrlH;
      B = side ? Math.min(Hs - 2 * m, Ws - 3 * m - P) : Math.min(Ws - 2 * m, Hs - 3 * m - panelH);
      if (side && panelH > Hs - 2 * m) continue;
      B = Math.floor(Math.min(B, 900));
      if (B < 150) continue;
      const score = B + 2.2 * c + (side ? 0 : 1);
      if (!best || score > best.score) best = { side, c, g, sp, cs, P, cols, rows, B, panelH, score, gbH };
    }
  }
  if (!best) best = { side: false, c: 56, g: 8, sp: 7, cs: drive ? 34 : 56, P: Ws - 2 * m, cols: drive ? 6 : Math.max(1, b.slots), rows: 1, B: Math.max(120, Math.min(Ws, Hs) - 260), panelH: 230, gbH: 0 };
  const L = G.L = { ...best, m, Ws, Hs };
  L.bm = Math.round(L.B * 0.03);
  L.tile = (L.B - 2 * L.bm) / b.N;
  if (L.side) {
    const total = L.B + m + L.P, left = Math.max(m, Math.round((Ws - total) / 2));
    L.ox = left;
    L.oy = Math.round((Hs - L.B) / 2);
    L.px = left + L.B + m;
    L.py = Math.max(m, Math.round((Hs - L.panelH) / 2));
  } else {
    const total = L.B + m + L.panelH, top = Math.max(m, Math.round((Hs - total) / 2));
    L.ox = Math.round((Ws - L.B) / 2);
    L.oy = top;
    L.px = m;
    L.py = top + L.B + m;
  }
  const p = E.panel.style;
  p.setProperty('--c', L.c + 'px');
  p.setProperty('--g', L.g + 'px');
  p.setProperty('--cs', L.cs + 'px');
  p.setProperty('--sp', L.sp + 'px');
  p.width = L.P + 'px';
  p.transform = `translate(${L.px}px, ${L.py}px)`;
  E.strip.style.width = `${L.cols * (L.cs + L.g) - L.g + 2 * L.sp}px`;
  E.board.style.transform = E.trail.style.transform = `translate(${L.ox}px, ${L.oy}px)`;
  drawBoard();
  drawSprites();
  redrawTrail();
  renderGoals();
  renderStrip();
  placeCar(false);
  updateFocus();
}
const cellXY = (x, y) => [G.L.ox + G.L.bm + (x + 0.5) * G.L.tile, G.L.oy + G.L.bm + (y + 0.5) * G.L.tile];

function drawBoard() {
  const b = G.b, L = G.L, B = L.B, c = fresh(E.board, B), s = L.tile, ink = Math.max(1.2, s * 0.022), R = seeded(b.seed);
  c.clearRect(0, 0, B, B);
  const frame = rrectP(1.5, 1.5, B - 3, B - 3, B * 0.045);
  c.fillStyle = '#8DCB6C';
  c.fill(frame);
  c.save();
  c.clip(rrectP(L.bm, L.bm, B - 2 * L.bm, B - 2 * L.bm, B * 0.03));
  for (let y = 0; y < b.N; y++) for (let x = 0; x < b.N; x++) {
    c.fillStyle = (x + y) % 2 ? '#B6E38B' : '#C6EB9E';
    c.fillRect(L.bm + x * s, L.bm + y * s, s + 0.5, s + 0.5);
  }
  // little tufts of grass and daisies on the empty grass
  for (let y = 0; y < b.N; y++) for (let x = 0; x < b.N; x++) {
    const k = b.cells[y * b.N + x], r = R(), r2 = R(), r3 = R();
    if (k !== '.' || (x === b.start.x && y === b.start.y) || (x === b.goal.x && y === b.goal.y)) continue;
    const fx = L.bm + (x + 0.2 + r2 * 0.6) * s, fy = L.bm + (y + 0.2 + r3 * 0.6) * s;
    if (r < 0.35) {
      c.strokeStyle = '#86C463';
      c.lineWidth = Math.max(1.5, s * 0.025);
      c.beginPath();
      c.moveTo(fx - s * 0.06, fy - s * 0.06); c.lineTo(fx - s * 0.02, fy + s * 0.04); c.lineTo(fx + s * 0.01, fy - s * 0.08); c.lineTo(fx + s * 0.04, fy + s * 0.04); c.lineTo(fx + s * 0.09, fy - s * 0.05);
      c.stroke();
    } else if (r < 0.55) {
      c.fillStyle = '#FFFFFF';
      for (let q = 0; q < 5; q++) { const a = (q / 5) * Math.PI * 2; c.fill(circleP(fx + Math.cos(a) * s * 0.03, fy + Math.sin(a) * s * 0.03, s * 0.024)); }
      c.fillStyle = '#FFC83D';
      c.fill(circleP(fx, fy, s * 0.02));
    }
  }
  c.restore();
  c.lineWidth = 3;
  c.strokeStyle = LINE_C;
  c.stroke(frame);
  c.lineWidth = 1.5;
  c.strokeStyle = 'rgba(42,51,80,.35)';
  c.stroke(rrectP(L.bm, L.bm, B - 2 * L.bm, B - 2 * L.bm, B * 0.03));
  // where the carriage starts: a little paved square
  const sx = L.bm + b.start.x * s, sy = L.bm + b.start.y * s;
  c.fillStyle = 'rgba(255,240,205,.9)';
  c.fill(rrectP(sx + s * 0.1, sy + s * 0.1, s * 0.8, s * 0.8, s * 0.18));
  c.strokeStyle = 'rgba(176,111,58,.45)';
  c.lineWidth = Math.max(1.5, s * 0.025);
  c.setLineDash([s * 0.06, s * 0.06]);
  c.stroke(rrectP(sx + s * 0.1, sy + s * 0.1, s * 0.8, s * 0.8, s * 0.18));
  c.setLineDash([]);
  b.cells.forEach((k, i) => {
    const x = L.bm + (i % b.N) * s, y = L.bm + Math.floor(i / b.N) * s;
    if (k === 'B') drawBush(c, x, y, s, ink, R);
    else if (k === 'R') drawRock(c, x, y, s, ink, R);
    else if (k === 'P') drawPond(c, x, y, s, ink);
  });
  drawHedge(c, b, L, ink, R);
}

// Things on the board that change: the goal, things to pick up, the key and the gate. Each is its own canvas.
function sprite(name) {
  if (!G.spr[name]) {
    const cv = document.createElement('canvas');
    cv.className = 'at-sprite';
    E.layer.append(cv);
    G.spr[name] = cv;
  }
  return G.spr[name];
}
function clearSprites() {
  if (!E) return;
  E.layer.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; cv.remove(); });
}
function placeSprite(cv, x, y, w, h, dy = 0, dx = 0) {
  const [cx, cy] = cellXY(x, y);
  cv.style.translate = `${(cx - w / 2 + dx).toFixed(1)}px ${(cy - h / 2 + dy).toFixed(1)}px`;
}
// Arrived: the carriage and the friend stand side by side in the goal's square.
const arrival = () => (G.won && G.car.x === G.b.goal.x && G.car.y === G.b.goal.y ? (G.car.flip ? -1 : 1) * G.L.tile * 0.24 : 0);
function stickerInto(cv, id, S) {
  const a = STICKS.get(id);
  if (!a) { fresh(cv, S); return; }
  paintSticker(cv, a, S, S, false);
}
function drawSprites() {
  const b = G.b, s = G.L.tile, ink = Math.max(1.2, s * 0.022);
  const g = sprite('goal'), gs = Math.round(s * 1.08);
  stickerInto(g, b.goalKind, gs);
  placeSprite(g, b.goal.x, b.goal.y, gs, gs, -s * 0.08, arrival() * 1.1);
  g.dataset.x = b.goal.x;
  g.dataset.y = b.goal.y;
  g.classList.add('at-goal');
  b.items.forEach((it, i) => {
    const cv = sprite('item' + i), S = Math.round(s * (it.kind === 'star' ? 0.66 : 0.78));
    stickerInto(cv, it.kind, S);
    if (b.ordered && b.items.length > 1) {
      const c = cv.getContext('2d'), r = Math.min(3, window.devicePixelRatio || 1);
      c.setTransform(r, 0, 0, r, 0, 0);
      inked(c, [circleP(S * 0.8, S * 0.8, S * 0.17)], '#FFFFFF', Math.max(1.2, S * 0.025));
      c.fillStyle = LINE_C;
      c.font = `800 ${Math.round(S * 0.24)}px Grandstander, "Chalkboard SE", sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(i + 1), S * 0.8, S * 0.82);
    }
    placeSprite(cv, it.x, it.y, S, S);
    cv.classList.add('at-item');
  });
  if (b.key) {
    const cv = sprite('key'), S = Math.round(s * 0.8);
    drawKey(fresh(cv, S), S, ink);
    placeSprite(cv, b.key.x, b.key.y, S, S);
  }
  if (b.gate) {
    const cv = sprite('gate'), S = Math.round(s);
    G.gateDrawn = null;
    cv.dataset.s = S;
    placeSprite(cv, b.gate.x, b.gate.y, S, S);
  }
  const car = sprite('car');
  car.classList.add('at-car');
  E.layer.append(car);  // on top
  G.carDrawn = null;
  showState();
}
// What the board shows for the state now: things picked up are gone, the gate open or shut, the carriage's key.
function showState() {
  const b = G.b, s = G.rs;
  b.items.forEach((it, i) => {
    const cv = G.spr['item' + i];
    if (!cv) return;
    const got = b.ordered ? i < s.got : (s.stars >> i) & 1;
    cv.hidden = !!got;
    cv.classList.toggle('at-next', !got && b.ordered && i === s.got);
  });
  if (G.spr.key) G.spr.key.hidden = s.key;
  if (G.spr.gate) {
    const open = !!s.gateOpen, S = +G.spr.gate.dataset.s;
    if (G.gateDrawn !== open) { G.gateDrawn = open; drawGate(fresh(G.spr.gate, S), S, open, Math.max(1.2, G.L.tile * 0.022)); }
  }
  G.spr.goal.classList.toggle('at-next', !b.ordered || s.got >= b.items.length);
  renderGoals();
}
function placeCar(animate) {
  const cv = G.spr.car;
  if (!cv || !G.L) return;
  const s = G.L.tile, S = Math.round(s * 1.02), want = `${S}:${G.car.flip}:${G.rs.key}`;
  if (G.carDrawn !== want) {
    G.carDrawn = want;
    drawCarriage(fresh(cv, S), S, G.car.flip, faceCanvas(S), G.rs.key);
  }
  cv.classList.toggle('at-moving', !!animate && !REDUCED);
  placeSprite(cv, G.car.x, G.car.y, S, S, -s * 0.04, -arrival());
  cv.dataset.x = G.car.x;
  cv.dataset.y = G.car.y;
}
// The princess's face for the carriage window, in the outfit she last picked in Dress Up.
function princessPick() {
  if (dress && dress.pick) return dress.pick;
  let pick = dressDefault();
  try {
    const s = JSON.parse(store.get(DRESS_KEY) || 'null');
    if (s && typeof s === 'object') pick = { styles: { ...pick.styles, ...(s.styles && typeof s.styles === 'object' ? s.styles : {}) }, colors: { ...(s.colors && typeof s.colors === 'object' ? s.colors : {}) } };
  } catch (e) { /* the default outfit */ }
  return pick;
}
function faceCanvas(S) {
  const px = Math.round(S * 0.36);
  if (!E.face) E.face = document.createElement('canvas');
  const key = px + JSON.stringify(princessPick());
  if (E.faceKey !== key) {
    E.faceKey = key;
    try { drawDressInto(E.face, princessPick(), [28, 10, 72, 54], px, px); } catch (e) { E.face.width = E.face.height = 0; }
  }
  return E.face;
}
// The wheel tracks the carriage leaves behind it.
function redrawTrail() {
  const L = G.L;
  E.trailCtx = fitCanvas(E.trail, L.B);
  E.trailCtx.clearRect(0, 0, L.B, L.B);
  (G.tracks || []).forEach(([a, b]) => drawTrack(a, b));
}
function drawTrack(a, b) {
  const L = G.L, c = E.trailCtx, s = L.tile;
  if (!c) return;
  const p = (q) => [L.bm + (q[0] + 0.5) * s, L.bm + (q[1] + 0.5) * s], [x0, y0] = p(a), [x1, y1] = p(b), nx = -(y1 - y0) / s, ny = (x1 - x0) / s;
  c.save();
  c.strokeStyle = 'rgba(150,100,50,.32)';
  c.lineWidth = Math.max(3, s * 0.06);
  c.lineCap = 'round';
  c.setLineDash([s * 0.08, s * 0.1]);
  for (const k of [-0.2, 0.2]) {
    c.beginPath();
    c.moveTo(x0 + nx * s * k, y0 + ny * s * k);
    c.lineTo(x1 + nx * s * k, y1 + ny * s * k);
    c.stroke();
  }
  c.restore();
}
function addTrack(a, b) {
  (G.tracks ||= []).push([a, b]);
  drawTrack(a, b);
}

// ---------- the panel: what to pick up, the program, the arrows and the go button ----------
function goalList() {
  const b = G.b;
  if (!b.ordered) return [];
  const list = [];
  if (b.key) list.push({ kind: 'key', got: G.rs.key });
  b.items.forEach((it, i) => list.push({ kind: it.kind, got: i < G.rs.got }));
  if (list.length) list.push({ kind: b.goalKind, goal: true, got: false });
  return list;
}
function renderGoals() {
  const list = goalList(), L = G.L;
  E.goals.hidden = !list.length;
  if (!list.length || !L) return;
  const S = Math.round(L.c * 0.62), sig = list.map((x) => x.kind + x.got).join() + S;
  if (E.goals.dataset.sig === sig) return;
  E.goals.dataset.sig = sig;
  E.goals.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  E.goals.textContent = '';
  list.forEach((x, i) => {
    if (i) E.goals.insertAdjacentHTML('beforeend', '<i class="at-then" aria-hidden="true"></i>');
    const cell = document.createElement('span');
    cell.className = 'at-want' + (x.got ? ' at-got' : '');
    const cv = document.createElement('canvas');
    if (x.kind === 'key') drawKey(fresh(cv, S), S, Math.max(1, S * 0.03));
    else stickerInto(cv, x.kind, S);
    cell.append(cv);
    if (x.got) cell.insertAdjacentHTML('beforeend', `<b class="at-tick">${ICON.check}</b>`);
    E.goals.append(cell);
  });
}
function renderStrip() {
  const L = G.L, drive = !!G.lv.drive;
  E.strip.textContent = '';
  if (drive) {
    // the trail she has driven, as cards: the newest at the end
    const show = G.rec.slice(-L.cols);
    for (let i = 0; i < L.cols; i++) {
      const slot = document.createElement('span');
      slot.className = 'at-slot at-rec';
      if (show[i]) slot.innerHTML = `<span class="at-mini">${cardSvg(show[i])}</span>`;
      E.strip.append(slot);
    }
    return;
  }
  for (let i = 0; i < G.b.slots; i++) {
    const slot = document.createElement('span');
    slot.className = 'at-slot';
    slot.dataset.i = i;
    const card = G.prog[i];
    if (card) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'at-card';
      b.dataset.i = i;
      b.dataset.dir = card.d;
      b.dataset.t = card.t;
      b.style.setProperty('--dc', DCOL[card.d]);
      b.setAttribute('aria-label', tr(W.card, { d: tr(W[card.d]), n: card.t }));
      b.innerHTML = (card.t > 1 ? '<span class="at-stack" aria-hidden="true"></span>'.repeat(card.t - 1) : '') + cardSvg(card.d) + (card.t > 1 ? `<span class="at-badge">${badgeSvg(card.t)}</span>` : '');
      if (G.marks.has(i)) b.classList.add('at-bad');
      slot.append(b);
    } else {
      slot.setAttribute('aria-label', tr(W.slot));
      if (i === G.prog.length && !G.running && !G.won) slot.classList.add('at-open');
    }
    E.strip.append(slot);
  }
  E.go.classList.toggle('at-ready', G.prog.length > 0 && !G.running && !G.won);
}
function updateFocus() {
  const busy = G.running || G.won;
  E.panel.classList.toggle('at-busy', busy);
  E.pad.querySelectorAll('button').forEach((b) => { b.disabled = G.won || (G.running && !G.lv.drive); });
  E.go.disabled = busy;
}

// ---------- editing the program ----------
function edited() {
  G.marks.clear();
  saveLevel();
  renderStrip();
  armHint(G.tutor ? 8000 : 12000);
}
function addCard(d, at = G.prog.length) {
  if (G.prog.length >= G.b.slots) { fullStrip(); return false; }
  G.prog.splice(Math.max(0, Math.min(at, G.prog.length)), 0, { d, t: 1 });
  sfx.trailCard(G.prog.length);
  edited();
  const el = E.strip.querySelector(`.at-card[data-i="${Math.min(at, G.prog.length - 1)}"]`);
  if (el) boing(el, '', 1.15);
  return true;
}
function fullStrip() {
  sfx.oops();
  if (!REDUCED) E.strip.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 });
}
function removeCard(i) {
  if (!G.prog[i]) return;
  const el = E.strip.querySelector(`.at-card[data-i="${i}"]`);
  if (el) sparkle(...mid(el), ['#FFFFFF', '#D5DCE8', '#AEB9CC'], 6, 30);
  G.prog.splice(i, 1);
  sfx.trailOff();
  edited();
}
function setTimes(i, t) {
  const card = G.prog[i];
  if (!card) { sfx.oops(); return; }
  card.t = card.t === t ? 1 : t;
  sfx.trailRepeat(card.t);
  edited();
  const el = E.strip.querySelector(`.at-card[data-i="${i}"]`);
  if (el) { boing(el, '', 1.15); sparkle(...mid(el), SPARKS, 5, 30); }
}

// ---------- driving and running ----------
// Age 4: an arrow moves the carriage at once. Taps during a move wait their turn.
function drive(d) {
  if (G.won) return;
  if (G.moving) { if (G.queue.length < 2) G.queue.push(d); return; }
  const from = { x: G.rs.x, y: G.rs.y }, r = tryMove(G.b, G.rs, d);
  armHint(12000);
  if (!r.ok) { bump(r, d, null); return; }
  G.rec.push(d);
  moveTo(r, d, from, () => {
    if (r.ev === 'goal') { win(); return; }
    saveLevel();
    const q = G.queue.shift();
    if (q) drive(q);
  });
}
function moveTo(r, d, from, then) {
  G.moving = true;
  if (d === 'left' || d === 'right') G.car.flip = d === 'left';
  G.car.x = r.x;
  G.car.y = r.y;
  G.rs = { x: r.x, y: r.y, got: r.got, stars: r.stars, key: r.key, gateOpen: !!(r.gateOpen || r.ev === 'gate') };
  placeCar(true);
  addTrack([from.x, from.y], [r.x, r.y]);
  G.steps = (G.steps || 0) + 1;
  sfx.trailStep(G.steps);
  if (!REDUCED) G.spr.car.animate([{ rotate: '0deg' }, { rotate: '-5deg', offset: 0.3 }, { rotate: '4deg', offset: 0.7 }, { rotate: '0deg' }], { duration: 380 });
  if (G.lv.drive) renderStrip();
  G.pending = r;
  later(() => {
    G.moving = false;
    G.pending = null;
    if (r.ev === 'item') pickUp(r.item);
    if (r.ev === 'key') pickKey();
    if (r.ev === 'gate') { sfx.trailGate(); showState(); }
    then();
  }, REDUCED ? 200 : 390);
}
function pickUp(i) {
  const cv = G.spr['item' + i];
  if (cv && !cv.hidden) sparkle(...mid(cv), SPARKS, 8, G.L.tile * 0.6);
  sfx.trailPick(i);
  showState();
}
function pickKey() {
  const cv = G.spr.key;
  if (cv) sparkle(...mid(cv), ['#FFD447', '#FFF0B8', '#FFC83D'], 8, G.L.tile * 0.6);
  sfx.trailKey();
  G.carDrawn = null;
  showState();
  placeCar(false);
}
// The carriage nudges towards what's in the way and settles back, the card that did it lights up.
function bump(r, d, card) {
  const cv = G.spr.car, s = G.L.tile;
  G.moving = true;
  sfx.trailBump();
  if (d === 'left' || d === 'right') { G.car.flip = d === 'left'; placeCar(false); }
  if (!REDUCED) cv.animate([{ transform: 'none' }, { transform: `translate(${STEP[d][0] * s * 0.22}px, ${STEP[d][1] * s * 0.22}px) scale(.94, 1.04)`, offset: 0.35 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  if (r.why === 'early' || r.why === 'order') { const t = G.spr['item' + r.item]; if (t) wiggle(t); wiggle(G.spr.goal); }
  if (r.why === 'gate') { wiggle(G.spr.gate); if (G.spr.key && !G.spr.key.hidden) wiggle(G.spr.key); }
  const pad = E.pad.querySelector(`[data-dir="${d}"]`);
  if (G.lv.drive && pad) wiggle(pad);
  const words = r.why === 'gate' ? W.gate : r.why === 'edge' ? W.edge : r.why === 'order' || r.why === 'early' ? pair(W.first, { a: ITEMS[G.b.items[r.item].kind] }) : W.bump;
  if (!G.lastSay || performance.now() - G.lastSay > 6000) { G.lastSay = performance.now(); later(() => say(words), 350); }
  if (card != null) { G.marks.add(card); renderStrip(); }
  later(() => {
    G.moving = false;
    G.queue = [];
    if (!G.lv.drive) backToStart(true);
  }, 650);
}
function wiggle(el) {
  if (!el || REDUCED) return;
  el.animate([{ transform: 'none' }, { transform: 'rotate(-10deg) scale(1.08)' }, { transform: 'rotate(8deg) scale(1.08)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 600, easing: 'ease-in-out' });
}
function expand(prog) {
  const steps = [];
  prog.forEach((c, i) => { for (let k = 0; k < c.t; k++) steps.push({ d: c.d, card: i }); });
  return steps;
}
function runProgram() {
  if (G.running || G.won || G.moving) return;
  hideHand();
  if (!G.prog.length) {
    sfx.oops();
    const open = E.strip.querySelector('.at-open');
    if (open) wiggle(open);
    return;
  }
  G.marks.clear();
  G.running = true;
  G.run = { steps: expand(G.prog), k: 0 };
  G.steps = 0;
  renderStrip();
  updateFocus();
  sfx.trailGo();
  boing(E.go, '', 1.15);
  later(stepRun, 420);
}
function stepRun() {
  const R = G.run, st = R.steps[R.k];
  E.strip.querySelectorAll('.at-now').forEach((el) => el.classList.remove('at-now'));
  if (!st) {
    // the cards ran out before the carriage got there
    G.running = false;
    sfx.trailHmm();
    if (!G.lastSay || performance.now() - G.lastSay > 6000) { G.lastSay = performance.now(); say(W.short); }
    later(() => backToStart(true, true), 700);
    return;
  }
  const el = E.strip.querySelector(`.at-card[data-i="${st.card}"]`);
  if (el) el.classList.add('at-now');
  const from = { x: G.rs.x, y: G.rs.y }, r = tryMove(G.b, G.rs, st.d);
  if (!r.ok) { G.running = false; bump(r, st.d, st.card); return; }
  R.k++;
  moveTo(r, st.d, from, () => {
    if (r.ev === 'goal') { win(); return; }
    later(stepRun, 70);
  });
}
// After a run that didn't get there, the carriage glides home and everything goes back where it was.
function backToStart(slow, short) {
  if (!G) return;
  G.running = false;
  G.moving = false;
  E.strip.querySelectorAll('.at-now').forEach((el) => el.classList.remove('at-now'));
  const at = G.car.x !== G.b.start.x || G.car.y !== G.b.start.y;
  G.rs = startState(G.b);
  G.car = { x: G.b.start.x, y: G.b.start.y, flip: false };
  G.tracks = [];
  G.steps = 0;
  if (slow && at) sfx.trailBack();
  if (E.trailCtx) E.trailCtx.clearRect(0, 0, G.L.B, G.L.B);
  G.carDrawn = null;
  showState();
  placeCar(slow && at);
  renderStrip();
  updateFocus();
  if (short) {
    const open = E.strip.querySelector('.at-open');
    if (open) { open.classList.add('at-hint'); later(() => open.classList.remove('at-hint'), 3000); }
  }
  armHint(G.tutor ? 6000 : 12000);
}
function stopRun() {
  if (!G) return;
  clearTimers();
  hideHand();
  cancelDrag();
  const was = G.running || G.moving, pending = G.pending;
  G.running = G.moving = false;
  G.pending = null;
  G.queue = [];
  if (!was || !G.L) return;
  if (!G.lv.drive) { if (!G.won) backToStart(false); clearTimeout(G.hintT); return; }
  // driving, and stopped mid-move: the move still counts, quietly
  placeCar(false);
  showState();
  if (pending && pending.ev === 'goal') quietWin(); else saveLevel();
  updateFocus();
}
function quietWin() {
  G.won = true;
  layout();
  E.stage.dataset.won = '1';
  updateFocus();
  renderStrip();
  E.done.show(W.win, false);
  saved.set('p' + G.lv.n, { i: G.i + 1, prog: [] });
}
function win() {
  G.won = true;
  G.running = G.moving = false;
  E.stage.dataset.won = '1';
  clearTimers();
  E.strip.querySelectorAll('.at-now').forEach((el) => el.classList.remove('at-now'));
  updateFocus();
  renderStrip();
  const g = G.spr.goal, best = G.lv.repeat && G.steps <= G.b.best;
  placeCar(true);
  if (g) placeSprite(g, G.b.goal.x, G.b.goal.y, Math.round(G.L.tile * 1.08), Math.round(G.L.tile * 1.08), -G.L.tile * 0.08, arrival() * 1.1);
  if (g && !REDUCED) g.animate([{ transform: 'none' }, { transform: 'translateY(-18%) scale(1.12)', offset: 0.3 }, { transform: 'none', offset: 0.6 }, { transform: 'translateY(-10%)', offset: 0.8 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
  if (g) sparkle(...mid(g), SPARKS, 12, G.L.tile);
  sfx.fanfare();
  confetti(['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#F48FB8', '#8E5CE6']);
  if (best) {
    later(() => {
      sfx.magic();
      const cv = G.spr.car;
      if (cv) for (let k = 0; k < 3; k++) later(() => sparkle(...mid(cv), ['#FFD447', '#FFF0B8', '#FFFFFF'], 10, G.L.tile * (0.8 + k * 0.3)), k * 220);
    }, 700);
  }
  E.stage.dataset.best = best ? '1' : '';
  const msg = best ? W.best : W.win;
  E.done.show(msg);
  later(() => say(msg), 600);
  // the next visit starts on the next board
  saved.set('p' + G.lv.n, { i: G.i + 1, prog: [] });
}
function nextBoard() { if (G) openBoard(G.lv, G.won ? G.i + 1 : G.i, null); }
function againBoard() { if (G) openBoard(G.lv, G.i, null); }

// ---------- hints: a hand shows what to do next ----------
function armHint(ms) {
  if (!G) return;
  clearTimeout(G.hintT);
  G.hintT = setTimeout(() => { if (G && E && !E.screen.hidden) hint(); }, ms);
}
function hideHand() {
  if (!E) return;
  E.hand.getAnimations().forEach((a) => a.cancel());
  E.hand.hidden = true;
  E.ghost.hidden = !(G && G.drag && G.drag.ghost);
  E.stage.querySelectorAll('.at-hint').forEach((el) => el.classList.remove('at-hint'));
}
// What would help most now: in drive mode the next arrow; else a card to take away, a repeat to add, the next card,
// or the go button.
function nextMove() {
  const b = G.b, run = G.lv.repeat ? 3 : 1;
  if (G.lv.drive) {
    const sol = solve(b, G.rs, 1);
    return sol ? { kind: 'tap', el: E.pad.querySelector(`[data-dir="${sol[0].d}"]`) } : null;
  }
  let s = startState(b);
  for (let i = 0; i < G.prog.length; i++) {
    for (let k = 0; k < G.prog[i].t; k++) {
      const r = tryMove(b, s, G.prog[i].d);
      if (!r.ok) return { kind: 'tap', el: E.strip.querySelector(`.at-card[data-i="${i}"]`), bad: i };
      s = r;
      if (r.ev === 'goal') return { kind: 'tap', el: E.go };
    }
  }
  const left = b.slots - G.prog.length, sol = solve(b, s, run);
  if (sol && sol.length <= left) {
    if (left > 0) return { kind: 'drag', from: E.pad.querySelector(`[data-dir="${sol[0].d}"]`), to: E.strip.querySelector(`.at-slot[data-i="${G.prog.length}"]`) };
  }
  // the last card done more times?
  const last = G.prog.length - 1;
  if (G.lv.repeat && last >= 0 && G.prog[last].t < 3) {
    for (let t = G.prog[last].t + 1; t <= 3; t++) {
      const trial = G.prog.map((c, i) => (i === last ? { d: c.d, t } : c));
      const end = simulate(b, trial);
      if (end.goal) return { kind: 'drag', from: E.reps.querySelector(`[data-times="${t}"]`), to: E.strip.querySelector(`.at-card[data-i="${last}"]`) };
      if (end.ok) { const more = solve(b, end.s, run); if (more && more.length <= left) return { kind: 'drag', from: E.reps.querySelector(`[data-times="${t}"]`), to: E.strip.querySelector(`.at-card[data-i="${last}"]`) }; }
    }
  }
  // else the first card that leads the wrong way
  for (let k = G.prog.length - 1; k >= 0; k--) {
    const end = simulate(b, G.prog.slice(0, k)), more = end.ok && solve(b, end.s, run);
    if (more && more.length <= b.slots - k) return { kind: 'tap', el: E.strip.querySelector(`.at-card[data-i="${k}"]`), bad: k };
  }
  return null;
}
function simulate(b, prog) {
  let s = startState(b);
  for (const c of prog) for (let k = 0; k < c.t; k++) {
    const r = tryMove(b, s, c.d);
    if (!r.ok) return { ok: false, s };
    s = r;
    if (r.ev === 'goal') return { ok: true, goal: true, s };
  }
  return { ok: true, s };
}
function hint() {
  if (!G || E.screen.hidden || G.won) return;
  if (G.running || G.moving || G.drag || !G.L) { armHint(6000); return; }
  armHint(15000);
  const h = nextMove();
  if (!h) return;
  const at = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const goal = G.spr.goal;
  if (goal) { goal.classList.add('at-hint'); later(() => goal.classList.remove('at-hint'), 3200); }
  const hand = E.hand, hw = Math.round(G.L.c * 0.8);
  hand.style.width = hw + 'px';
  hand.hidden = false;
  // the fingertip is a little right of the hand's left edge, at its top; near the bottom of the screen the hand
  // comes from above instead, pointing down
  const low = (y) => y + hw * 1.3 > innerHeight;
  const tip = (x, y, extra = '') => (low(h.kind === 'drag' && h.to ? at(h.to)[1] : y)
    ? `translate(${(x + hw * 0.44).toFixed(1)}px, ${(y + hw * 0.06).toFixed(1)}px) rotate(180deg) ${extra}`
    : `translate(${(x - hw * 0.4).toFixed(1)}px, ${(y - hw * 0.06).toFixed(1)}px) ${extra}`);
  if (h.kind === 'tap' && h.el) {
    const [x, y] = at(h.el);
    h.el.classList.add('at-hint');
    later(() => h.el.classList.remove('at-hint'), 3200);
    if (h.bad != null) { G.marks.add(h.bad); h.el.classList.add('at-bad'); }
    const a = hand.animate([
      { transform: tip(x + 30, y + (low(y) ? -50 : 50)), opacity: 0 },
      { transform: tip(x, y), opacity: 1, offset: 0.3 },
      { transform: tip(x, y, 'scale(.86)'), offset: 0.42 },
      { transform: tip(x, y), offset: 0.54 },
      { transform: tip(x, y, 'scale(.86)'), offset: 0.66 },
      { transform: tip(x, y), opacity: 1, offset: 0.8 },
      { transform: tip(x + 20, y + (low(y) ? -30 : 30)), opacity: 0 },
    ], { duration: REDUCED ? 1 : 2200, easing: 'ease-in-out' });
    a.onfinish = () => { hand.hidden = true; };
  } else if (h.kind === 'drag' && h.from && h.to) {
    const [x0, y0] = at(h.from), [x1, y1] = at(h.to), gh = E.demo;
    gh.innerHTML = h.from.innerHTML;
    gh.style.width = gh.style.height = h.from.getBoundingClientRect().width + 'px';
    gh.hidden = false;
    h.from.classList.add('at-hint');
    later(() => h.from.classList.remove('at-hint'), 3200);
    const gw = h.from.getBoundingClientRect().width, gpos = (x, y) => `translate(${(x - gw / 2).toFixed(1)}px, ${(y - gw / 2).toFixed(1)}px)`;
    const kf = [[x0, y0, 0], [x0, y0, 1, 0.2], [x0, y0, 1, 0.3], [x1, y1, 1, 0.75], [x1, y1, 1, 0.85], [x1, y1, 0, 1]];
    const a = hand.animate(kf.map(([x, y, o, off]) => ({ transform: tip(x, y), opacity: o, ...(off != null ? { offset: off } : {}) })), { duration: REDUCED ? 1 : 2600, easing: 'ease-in-out' });
    gh.animate(kf.map(([x, y, o, off], i) => ({ transform: gpos(x, y), opacity: i < 2 || i > 4 ? 0 : 0.75, ...(off != null ? { offset: off } : {}) })), { duration: REDUCED ? 1 : 2600, easing: 'ease-in-out' });
    a.onfinish = () => { hand.hidden = true; gh.hidden = true; };
  } else hand.hidden = true;
}

// ---------- pointers: tap a card to add it, drag it to a place, tap a card in the row to take it away ----------
const stagePt = (e) => { const r = E.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
function onDown(e) {
  if (!G || !G.L || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary && G.drag) cancelDrag();  // a new touch: the last one's lift got lost
  if (G.drag) return;
  armHint(G.tutor ? 8000 : 12000);
  const t = e.target.closest('.at-arrow, .at-rep, .at-card, .at-go');
  if (!t) return;
  hideHand();
  if (t.disabled || G.won || (G.running && !G.lv.drive)) return;
  e.preventDefault();
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* taps work without it */ }
  G.drag = { id: e.pointerId, el: t, x0: e.clientX, y0: e.clientY, moved: false, ghost: false };
  t.classList.add('at-press');
}
function onMove(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  if (!D.ghost && Math.hypot(e.clientX - D.x0, e.clientY - D.y0) > 12 && !G.lv.drive && !D.el.classList.contains('at-go') && !G.running) {
    D.ghost = true;
    D.el.classList.remove('at-press');
    const w = D.el.getBoundingClientRect().width;
    E.ghost.innerHTML = D.el.classList.contains('at-card') ? cardSvg(D.el.dataset.dir) + (+D.el.dataset.t > 1 ? `<span class="at-badge">${badgeSvg(D.el.dataset.t)}</span>` : '') : D.el.innerHTML;
    E.ghost.style.width = E.ghost.style.height = w + 'px';
    E.ghost.hidden = false;
    D.w = w;
    if (D.el.classList.contains('at-card')) D.el.classList.add('at-lifted');
    sfx.lift();
  }
  if (!D.ghost) return;
  const p = stagePt(e);
  E.ghost.style.transform = `translate(${(p.x - D.w / 2).toFixed(1)}px, ${(p.y - D.w / 2).toFixed(1)}px) rotate(-4deg) scale(1.08)`;
  const tgt = dropTarget(D, e);
  E.strip.querySelectorAll('.at-drop').forEach((el) => { if (el !== tgt) el.classList.remove('at-drop'); });
  if (tgt) tgt.classList.add('at-drop');
}
function onUp(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  G.drag = null;
  D.el.classList.remove('at-press', 'at-lifted');
  E.ghost.hidden = true;
  E.strip.querySelectorAll('.at-drop').forEach((el) => el.classList.remove('at-drop'));
  if (e.type !== 'pointerup') { renderStrip(); return; }
  if (!D.ghost) { tapOn(D.el); return; }
  const tgt = dropTarget(D, e), el = D.el;
  if (el.classList.contains('at-arrow')) {
    if (tgt) addCard(el.dataset.dir, +tgt.dataset.i); else sfx.drop();
  } else if (el.classList.contains('at-rep')) {
    if (tgt && tgt.classList.contains('at-card')) setTimes(+tgt.dataset.i, +el.dataset.times); else sfx.drop();
  } else if (el.classList.contains('at-card')) {
    const from = +el.dataset.i, card = G.prog[from];
    if (!card) return;
    if (!tgt) { removeCard(from); return; }
    G.prog.splice(from, 1);
    G.prog.splice(Math.min(+tgt.dataset.i, G.prog.length), 0, card);
    sfx.drop();
    edited();
  }
}
// Where a dragged card would land: a place in the row near the finger (a near miss counts). Repeat cards land on cards.
function dropTarget(D, e) {
  const rs = E.strip.getBoundingClientRect(), pad = G.L.c * 0.7;
  if (e.clientX < rs.left - pad || e.clientX > rs.right + pad || e.clientY < rs.top - pad || e.clientY > rs.bottom + pad) return null;
  const rep = D.el.classList.contains('at-rep'), list = [...E.strip.querySelectorAll(rep ? '.at-card' : '.at-slot')];
  let best = null, bd = Infinity;
  list.forEach((el) => {
    const r = el.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    if (d < bd) { bd = d; best = el; }
  });
  if (!best) return null;
  if (!rep && +best.dataset.i > G.prog.length) best = E.strip.querySelector(`.at-slot[data-i="${D.el.classList.contains('at-card') ? G.prog.length - 1 : G.prog.length}"]`) || best;
  return best;
}
function tapOn(el) {
  if (el.classList.contains('at-go')) { runProgram(); return; }
  if (el.classList.contains('at-arrow')) {
    if (G.lv.drive) { boing(el, '', 1.1); drive(el.dataset.dir); return; }
    if (addCard(el.dataset.dir)) boing(el, '', 1.1);
    return;
  }
  if (el.classList.contains('at-rep')) {
    if (!G.prog.length) { sfx.oops(); wiggle(E.strip.querySelector('.at-open')); return; }
    setTimes(G.prog.length - 1, +el.dataset.times);
    return;
  }
  if (el.classList.contains('at-card')) removeCard(+el.dataset.i);
}
function cancelDrag() {
  if (!G || !G.drag || !E) return;
  G.drag.el.classList.remove('at-press', 'at-lifted');
  G.drag = null;
  E.ghost.hidden = true;
  E.strip.querySelectorAll('.at-drop').forEach((el) => el.classList.remove('at-drop'));
}
// Keys: the arrow keys drive or add cards, Backspace takes the last card away, Enter goes.
function onKey(e) {
  if (!G || !G.L || !E || E.screen.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
  if (d && !G.won && !G.drag) {
    e.preventDefault();
    hideHand();
    if (G.lv.drive) drive(d); else if (!G.running) addCard(d);
  } else if (e.key === 'Backspace' && !G.lv.drive && !G.running && !G.won && G.prog.length) { e.preventDefault(); removeCard(G.prog.length - 1); }
}

addGame({
  id: 'arrow-trail',
  name: W.name,
  tile: { color: '#DCEFFF', art: TILE },
  css: `
#game-arrow-trail .at-board, #game-arrow-trail .at-trail { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-arrow-trail .at-board { border-radius: 14px; box-shadow: var(--shadow); }
#game-arrow-trail .at-layer { position: absolute; inset: 0; pointer-events: none; }
#game-arrow-trail .at-sprite { position: absolute; left: 0; top: 0; pointer-events: none; transform-origin: 50% 80%; }
#game-arrow-trail .at-car { filter: drop-shadow(0 3px 2px rgba(30, 41, 68, .25)); }
#game-arrow-trail .at-car.at-moving { transition: translate .38s ease-in-out; }
#game-arrow-trail .at-next { animation: at-bob 2.2s ease-in-out infinite; }
#game-arrow-trail .at-sprite.at-hint { animation: at-glow 1s ease-in-out 3; }
@keyframes at-bob { 50% { scale: 1.08; } }
@keyframes at-glow { 50% { scale: 1.18; filter: drop-shadow(0 0 8px #FFC83D); } }
#game-arrow-trail .at-panel { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: calc(var(--g) * 1.5); }
#game-arrow-trail .at-goals { display: flex; align-items: center; gap: calc(var(--g) * .6); height: calc(var(--c) * .74); padding: 0 calc(var(--g) * 1.2);
  border-radius: 99px; background: var(--card); box-shadow: var(--shadow); }
#game-arrow-trail .at-want { position: relative; display: grid; place-items: center; }
#game-arrow-trail .at-want canvas { display: block; }
#game-arrow-trail .at-got canvas { opacity: .45; }
#game-arrow-trail .at-tick { position: absolute; right: -6px; bottom: -6px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center;
  background: #57C15A; color: #fff; box-shadow: 0 0 0 2px var(--card); }
#game-arrow-trail .at-tick svg { width: 17px; height: 17px; stroke-width: 3.4; }
#game-arrow-trail .at-then { width: 0; height: 0; border-left: 9px solid var(--ink-soft); border-block: 7px solid transparent; opacity: .5; }
#game-arrow-trail .at-strip { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--g); padding: var(--sp); box-sizing: border-box;
  border-radius: calc(var(--cs) * .32); background: var(--card); box-shadow: var(--shadow); }
#game-arrow-trail .at-slot { position: relative; width: var(--cs); height: var(--cs); border-radius: calc(var(--cs) * .24); box-sizing: border-box;
  border: 3px dashed rgba(127, 140, 168, .45); border: 3px dashed color-mix(in srgb, var(--ink-soft) 40%, transparent); }
#game-arrow-trail .at-slot:has(.at-card) { border-color: transparent; }
#game-arrow-trail .at-slot.at-rec { border: 0; background: rgba(127, 140, 168, .14); }
#game-arrow-trail .at-slot.at-rec:has(.at-mini) { background: none; }
#game-arrow-trail .at-slot.at-open { border-color: var(--accent); animation: at-breathe 1.8s ease-in-out infinite; }
#game-arrow-trail .at-slot.at-drop { border-color: var(--sun); background: rgba(255, 200, 61, .3); }
#game-arrow-trail .at-slot.at-hint, #game-arrow-trail .at-card.at-hint, #game-arrow-trail .at-arrow.at-hint, #game-arrow-trail .at-rep.at-hint, #game-arrow-trail .at-go.at-hint {
  animation: at-glow 1s ease-in-out 3; }
@keyframes at-breathe { 50% { scale: 1.06; } }
#game-arrow-trail .at-mini, #game-arrow-trail .at-mini svg { display: block; width: 100%; height: 100%; }
#game-arrow-trail .at-card, #game-arrow-trail .at-arrow, #game-arrow-trail .at-rep, #game-arrow-trail .at-go {
  appearance: none; border: 0; padding: 0; margin: 0; background: none; cursor: pointer; touch-action: none; position: relative; display: block;
  -webkit-touch-callout: none; transition: scale .12s ease, opacity .2s ease; }
#game-arrow-trail .at-card { position: absolute; inset: -3px; width: calc(100% + 6px); height: calc(100% + 6px); }
#game-arrow-trail .at-card svg, #game-arrow-trail .at-arrow svg, #game-arrow-trail .at-rep svg, #game-arrow-trail .at-go svg { display: block; width: 100%; height: 100%; pointer-events: none; }
#game-arrow-trail .at-card > svg, #game-arrow-trail .at-arrow > svg, #game-arrow-trail .at-rep > svg { filter: drop-shadow(0 3px 0 rgba(30, 41, 68, .22)); }
#game-arrow-trail .at-stack { position: absolute; inset: 5%; border-radius: 22%; background: var(--dc); border: 3px solid ${LINE_C}; box-sizing: border-box; translate: 12% -9%; rotate: 7deg; }
#game-arrow-trail .at-stack + .at-stack { translate: 22% -16%; rotate: 14deg; }
#game-arrow-trail .at-card > svg { position: relative; }
#game-arrow-trail .at-badge { position: absolute; right: -10%; top: -14%; width: 46%; height: 46%; pointer-events: none; }
#game-arrow-trail .at-press { scale: .9; }
#game-arrow-trail .at-lifted { opacity: .3; }
#game-arrow-trail .at-card.at-now { scale: 1.12; filter: drop-shadow(0 0 0 #fff) drop-shadow(0 0 7px #FFC83D); z-index: 2; }
#game-arrow-trail .at-card.at-bad { animation: at-shake .5s ease 2; filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 8px #FF5A5F); }
@keyframes at-shake { 25% { rotate: -8deg; } 75% { rotate: 8deg; } }
#game-arrow-trail .at-ctrl { display: flex; align-items: center; justify-content: center; gap: calc(var(--g) * 2); }
#game-arrow-trail .at-pad { display: grid; grid-template-columns: repeat(3, var(--c)); grid-template-rows: repeat(2, var(--c)); gap: var(--g); }
#game-arrow-trail .at-arrow { width: var(--c); height: var(--c); }
#game-arrow-trail .at-arrow[data-dir="up"] { grid-area: 1 / 2; }
#game-arrow-trail .at-arrow[data-dir="left"] { grid-area: 2 / 1; }
#game-arrow-trail .at-arrow[data-dir="down"] { grid-area: 2 / 2; }
#game-arrow-trail .at-arrow[data-dir="right"] { grid-area: 2 / 3; }
#game-arrow-trail .at-reps { display: grid; grid-template-rows: repeat(2, var(--c)); gap: var(--g); margin-left: calc(var(--g) * -.5); }
#game-arrow-trail .at-rep { width: var(--c); height: var(--c); }
#game-arrow-trail .at-go { width: calc(var(--c) * 1.55); height: calc(var(--c) * 1.55); filter: drop-shadow(0 4px 0 rgba(30, 41, 68, .25)); }
#game-arrow-trail .at-go.at-ready { animation: at-breathe 1.6s ease-in-out infinite; }
#game-arrow-trail .at-busy .at-arrow, #game-arrow-trail .at-busy .at-rep, #game-arrow-trail .at-busy .at-go { opacity: .45; }
#game-arrow-trail .at-drive.at-busy .at-arrow { opacity: 1; }
#game-arrow-trail button:disabled { cursor: default; }
#game-arrow-trail .at-ghost { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 30; }
#game-arrow-trail .at-demo { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 40; }
#game-arrow-trail .at-ghost svg, #game-arrow-trail .at-demo svg { display: block; width: 100%; height: 100%; }
#game-arrow-trail .at-ghost .at-badge, #game-arrow-trail .at-demo .at-badge { position: absolute; }
#game-arrow-trail .at-hand { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 41; transform-origin: 0 0; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
#game-arrow-trail .at-hand svg { display: block; width: 100%; height: auto; }
#game-arrow-trail .tools .size { padding: 4px 8px; }
#game-arrow-trail .tools .size span { display: none; }
`,
  sounds: {
    // a step: a wooden clip-clop and a note that climbs as the trail goes on
    trailStep: (m, t0, i) => {
      blip(m, t0, { f: 900, to: 520, vol: 0.09, dur: 0.05, rise: 0.001 });
      blip(m, t0 + 0.09, { f: 760, to: 440, vol: 0.07, dur: 0.05, rise: 0.001 });
      mallet(m, t0 + 0.02, penta(i % 11), 0.13, 0.4);
    },
    // bumping into a bush: a soft thump and a little "uh-oh"
    trailBump: (m, t0) => {
      blip(m, t0, { type: 'triangle', f: 240, to: 110, vol: 0.2, dur: 0.18, rise: 0.004 });
      hiss(m, t0, { filter: 'lowpass', f: 700, vol: 0.06, dur: 0.12 });
      mallet(m, t0 + 0.18, 392, 0.08, 0.25);
      mallet(m, t0 + 0.32, 329.63, 0.07, 0.4);
    },
    // a card put in the row
    trailCard: (m, t0, n) => { hiss(m, t0, { filter: 'highpass', f: 2600, vol: 0.08, dur: 0.03, rise: 0.001 }); mallet(m, t0 + 0.02, penta(3 + (n % 8)), 0.15, 0.35); },
    // a card taken away
    trailOff: (m, t0) => { hiss(m, t0, { f: 2400, to: 700, q: 1.2, vol: 0.12, dur: 0.12 }); blip(m, t0, { f: 700, to: 400, vol: 0.07, dur: 0.1 }); },
    // a repeat card added: the note again, two or three times
    trailRepeat: (m, t0, t) => { for (let k = 0; k < t; k++) mallet(m, t0 + k * 0.09, penta(5 + k * 2), 0.13, 0.3); },
    // off we go
    trailGo: (m, t0) => { [2, 4, 7].forEach((k, i) => mallet(m, t0 + i * 0.07, penta(k), 0.13, 0.35)); hiss(m, t0, { f: 500, to: 2200, q: 0.9, vol: 0.08, dur: 0.3, rise: 0.1 }); },
    // something picked up
    trailPick: (m, t0, i) => { bubble(m, t0, penta(7 + i), 0.1); bell(m, t0 + 0.05, penta(10 + i * 2), 0.07, 0.8); bell(m, t0 + 0.14, penta(12 + i * 2), 0.05, 0.8); },
    // the key: a jingle
    trailKey: (m, t0) => { for (let k = 0; k < 4; k++) bell(m, t0 + k * 0.05, [2093, 2637, 2349.3, 3136][k], 0.04, 0.5); },
    // the gate swings open: a creak up and a bell
    trailGate: (m, t0) => { blip(m, t0, { type: 'triangle', f: 330, to: 620, vol: 0.06, dur: 0.35, rise: 0.05, glide: 0.3 }); hiss(m, t0, { f: 1600, to: 900, q: 3, vol: 0.03, dur: 0.3 }); bell(m, t0 + 0.3, 1046.5, 0.06, 0.9); },
    // home again
    trailBack: (m, t0) => hiss(m, t0, { f: 2600, to: 500, q: 0.9, vol: 0.1, dur: 0.35, rise: 0.06, echo: 0.2 }),
    // the cards ran out: a questioning two notes, up
    trailHmm: (m, t0) => { mallet(m, t0, 523.25, 0.09, 0.3); mallet(m, t0 + 0.16, 587.33, 0.09, 0.45); },
  },
  build(el) {
    E = { ...el };
    const st = el.stage;
    const mk = (tag, cls, parent = st) => { const x = document.createElement(tag); x.className = cls; parent.append(x); return x; };
    E.board = mk('canvas', 'at-board');
    E.trail = mk('canvas', 'at-trail');
    E.layer = mk('div', 'at-layer');
    E.panel = mk('div', 'at-panel');
    E.goals = mk('div', 'at-goals', E.panel);
    E.strip = mk('div', 'at-strip', E.panel);
    E.ctrl = mk('div', 'at-ctrl', E.panel);
    E.pad = mk('div', 'at-pad', E.ctrl);
    DIRS.forEach((d) => {
      const b = mk('button', 'at-arrow', E.pad);
      b.type = 'button';
      b.dataset.dir = d;
      b.innerHTML = cardSvg(d);
    });
    E.reps = mk('div', 'at-reps', E.ctrl);
    [2, 3].forEach((t) => {
      const b = mk('button', 'at-rep', E.reps);
      b.type = 'button';
      b.dataset.times = t;
      b.innerHTML = repSvg(t);
    });
    E.go = mk('button', 'at-go', E.ctrl);
    E.go.type = 'button';
    E.go.innerHTML = GO_SVG;
    E.ghost = mk('div', 'at-ghost');
    E.ghost.hidden = true;
    E.demo = mk('div', 'at-demo', el.screen);
    E.demo.hidden = true;
    E.hand = mk('div', 'at-hand', el.screen);
    E.hand.innerHTML = HAND_SVG;
    E.hand.hidden = true;
    E.done = donePanel(el.tray, [
      { label: W.next, icon: 'arrow', primary: true, onClick: nextBoard },
      { label: W.again, icon: 'reset', onClick: againBoard },
    ]);
    const labels = () => {
      DIRS.forEach((d) => E.pad.querySelector(`[data-dir="${d}"]`).setAttribute('aria-label', tr(W[d])));
      E.reps.querySelectorAll('.at-rep').forEach((b) => b.setAttribute('aria-label', tr(W.times, { n: b.dataset.times })));
      E.go.setAttribute('aria-label', tr(W.go));
      if (G && G.L) renderStrip();
      if (G && !E.screen.hidden) renderLevels();
    };
    labels();
    onLang(labels);
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => st.addEventListener(t, onUp));
    // a key press on a focused button (Enter or Space) arrives as a click with no pointer
    st.addEventListener('click', (e) => {
      if (e.detail !== 0 || !G) return;
      const t = e.target.closest('.at-arrow, .at-rep, .at-card, .at-go');
      if (t && !t.disabled && !G.won && !(G.running && !G.lv.drive)) tapOn(t);
    });
    document.addEventListener('keydown', onKey);
  },
  show() {
    const n = saved.get('level', 1);
    if (!G) openLevel(LEVELS.some((l) => l.n === n) ? n : 1);
    else { layout(); armHint(G.won ? 15000 : 4000); }
    renderLevels();
    if (G && !G.won) speakSoon();
  },
  hide() {
    if (!G) return;
    stopRun();
    clearTimeout(G.hintT);
    hideHand();
    // the moves and wiggles made here; the screen's own CSS animations stop with it
    E.stage.querySelectorAll('*').forEach((el) => el.getAnimations().forEach((a) => {
      if (!(typeof CSSAnimation !== 'undefined' && a instanceof CSSAnimation) && !(typeof CSSTransition !== 'undefined' && a instanceof CSSTransition)) a.cancel();
    }));
  },
  layout() { layout(); },
});
