// games/paint-drop.js: Paint Drop Machines, a little physics toy. Ramps, springs and bumpers steer a paint drop from
// its tap into the pot of its color, and each drop that lands paints part of a picture. The physics runs in fixed
// steps, so a machine does exactly the same thing every time. There's also a free sandbox.
const store = gameStore('paint-drop');
let G = null;

/* ---------- the machine: a board of 7 x 8 cells, and its physics, all measured in cells ----------
   Taps hang in the top row and pots stand in the bottom one; parts go in the six rows between. */
const COLS = 7, ROWS = 8, RD = 0.2, DT = 1 / 240, GRAV = 20, VMAX = 15, DRAG = 1 - DT / 0.5, SLIDE = 1.4;
const TURNS = { ramp: true, spring: true, bumper: false };
// What a thing is made of, for the physics: capsules (a segment with a radius) and circles.
function solids(e) {
  const x = e.c, y = e.r, d = e.d || 1;
  if (e.k === 'ramp') return [{ ax: x + 0.03, ay: y + (d > 0 ? 0.3 : 0.7), bx: x + 0.97, by: y + (d > 0 ? 0.7 : 0.3), rad: 0.07, m: 'ramp' }];
  if (e.k === 'spring') return [{ ax: x + 0.2, ay: y + 0.6, bx: x + 0.8, by: y + 0.6, rad: 0.07, m: 'spring', d }, { ax: x + 0.5, ay: y + 0.66, bx: x + 0.5, by: y + 0.96, rad: 0.14, m: 'wall' }];
  if (e.k === 'bumper') return [{ x: x + 0.5, y: y + 0.5, rad: 0.3, m: 'bumper', e }];
  if (e.k === 'block') return [{ box: [x + 0.04, y + 0.04, x + 0.96, y + 0.96], m: 'wall' }];
  if (e.k === 'pot') return [{ ax: x + 0.08, ay: y + 0.2, bx: x + 0.15, by: y + 0.98, rad: 0.05, m: 'wall' }, { ax: x + 0.92, ay: y + 0.2, bx: x + 0.85, by: y + 0.98, rad: 0.05, m: 'wall' }];
  return [];
}
// Paint is thick: it doesn't bounce off a ramp, it slides down it at a steady pace (SLIDE). Bumpers kick it away.
const MAT = { ramp: { e: 0 }, wall: { e: 0.3, f: 0.01 }, bumper: { e: 0.6, kick: 4 }, spring: { e: 0 } };
const EDGES = [{ ax: 0, ay: -2, bx: 0, by: ROWS, rad: 0, m: 'wall' }, { ax: COLS, ay: -2, bx: COLS, by: ROWS, rad: 0, m: 'wall' }, { ax: 0, ay: 0, bx: COLS, by: 0, rad: 0, m: 'wall' }];
const solidList = (pz, placed) => EDGES.concat(...[...pz.fixed, ...placed, ...pz.pots.map((p) => ({ k: 'pot', c: p.c, r: ROWS - 1 }))].map(solids));
const newDrop = (tap, i) => ({ i, tap, x: tap.c + 0.5, y: 0.78, vx: 0, vy: 0, on: !tap.wait, end: null, still: 0, t: 0 });
// A run: every drop from its tap through the board. Same board, same run, every time.
function newRun(pz, placed) {
  return { pz, list: solidList(pz, placed), drops: pz.taps.map(newDrop), bells: pz.fixed.filter((e) => e.k === 'bell').map((b) => ({ c: b.c, r: b.r, rung: 0 })), t: 0, rang: false, events: [], done: false };
}
// The closest point of solid s to (px, py), how far it is, and where along a segment (0 to 1).
function closest(s, px, py) {
  let qx, qy, u = -1;
  if (s.box) { qx = Math.max(s.box[0], Math.min(s.box[2], px)); qy = Math.max(s.box[1], Math.min(s.box[3], py)); }
  else if (s.ax !== undefined) {
    const dx = s.bx - s.ax, dy = s.by - s.ay, L = dx * dx + dy * dy;
    u = L ? Math.max(0, Math.min(1, ((px - s.ax) * dx + (py - s.ay) * dy) / L)) : 0;
    qx = s.ax + u * dx;
    qy = s.ay + u * dy;
  } else { qx = s.x; qy = s.y; }
  return [qx, qy, Math.hypot(px - qx, py - qy), u];
}
function stepDrop(run, D) {
  D.vy += GRAV * DT;
  D.vx *= DRAG;
  const sp = Math.hypot(D.vx, D.vy);
  if (sp > VMAX) { D.vx *= VMAX / sp; D.vy *= VMAX / sp; }
  D.x += D.vx * DT;
  D.y += D.vy * DT;
  for (const s of run.list) {
    const [qx, qy, d, u] = closest(s, D.x, D.y), reach = RD + (s.box ? 0 : s.rad);
    if (d >= reach) continue;
    let nx = 0, ny = -1;
    if (d > 1e-9) { nx = (D.x - qx) / d; ny = (D.y - qy) / d; }
    // straight onto the top of a bumper: it rolls off to the right rather than balancing there for ever
    if (s.m === 'bumper' && ny < 0 && Math.abs(nx) < 0.08) { nx = nx < 0 ? -0.08 : 0.08; ny = -Math.sqrt(1 - nx * nx); }
    D.x = qx + nx * reach;
    D.y = qy + ny * reach;
    const vn = D.vx * nx + D.vy * ny, m = MAT[s.m];
    if (s.m === 'spring' && ny < -0.5) {
      if (vn < 0.5) { D.vx = s.d * 4.6; D.vy = -10.4; run.events.push({ t: 'boing', x: D.x, y: D.y }); }
      continue;
    }
    if (vn < 0) {
      D.vx -= (1 + m.e) * vn * nx;
      D.vy -= (1 + m.e) * vn * ny;
      if (m.kick) {
        const out = D.vx * nx + D.vy * ny;
        if (out < m.kick) { D.vx += (m.kick - out) * nx; D.vy += (m.kick - out) * ny; }
        run.events.push({ t: 'bonk', x: s.x, y: s.y });
      } else if (-vn > 1.5) run.events.push({ t: s.m === 'ramp' ? 'slide' : 'knock', x: D.x, y: D.y, v: -vn });
    }
    if (s.m === 'ramp' && ny < -0.3 && u > 0 && u < 1) {
      let tx = s.bx - s.ax, ty = s.by - s.ay;
      const L = Math.hypot(tx, ty), vn2 = D.vx * nx + D.vy * ny;
      tx /= L;
      ty /= L;
      if (ty < 0) { tx = -tx; ty = -ty; }
      D.vx = vn2 * nx + SLIDE * tx;
      D.vy = vn2 * ny + SLIDE * ty;
    } else if (m.f) {
      const tx = -ny, ty = nx, vt = D.vx * tx + D.vy * ty, vn2 = D.vx * nx + D.vy * ny;
      D.vx = vn2 * nx + vt * (1 - m.f) * tx;
      D.vy = vn2 * ny + vt * (1 - m.f) * ty;
    }
  }
}
// One step of the whole run. Bounces and landings go into run.events, for the sounds and pictures.
function tick(run) {
  if (run.done) return;
  run.t += DT;
  for (const D of run.drops) {
    if (D.end) continue;
    if (!D.on) { if (run.rang && D.tap.wait) { D.on = true; run.events.push({ t: 'release', d: D }); } else continue; }
    D.t += DT;
    stepDrop(run, D);
    // a bell rings as a drop goes past it, and lets the taps that wait for it pour
    for (const b of run.bells) if (!b.rung && Math.hypot(D.x - b.c - 0.5, D.y - b.r - 0.5) < 0.42) { b.rung = run.t; run.rang = true; run.events.push({ t: 'bell', b }); }
    const pot = run.pz.pots.find((p) => D.x > p.c + 0.1 && D.x < p.c + 0.9 && D.y > ROWS - 1 + 0.42);
    if (pot) { D.end = { pot, x: D.x, y: D.y }; run.events.push({ t: 'land', d: D, pot }); continue; }
    if (D.y >= ROWS - RD - 0.001) { D.end = { floor: true, x: D.x, y: D.y }; run.events.push({ t: 'splat', d: D }); continue; }
    D.still = Math.hypot(D.vx, D.vy) < 0.5 ? D.still + DT : 0;
    if (D.still > 0.8 || D.t > 9) { D.end = { stuck: true, x: D.x, y: D.y }; run.events.push({ t: 'stuck', d: D }); }
  }
  if (!run.free && run.drops.every((D) => D.end || (!D.on && !run.rang))) run.done = true;
}
// The whole run at once, for hints: does this machine work?
function works(pz, placed) {
  const run = newRun(pz, placed);
  for (let i = 0; i < 240 * 20 && !run.done; i++) tick(run);
  return run.drops.every((D) => D.end && D.end.pot && D.end.pot.target);
}

/* ---------- the puzzles, drawn as maps: 8 rows of 7 cells ----------
   T a tap, poured by tapping it; U a second tap that pours with it; W a tap that waits for the bell
   P the pot the drops must reach; p another pot
   r l  a ramp to place, sloping down to the right (\) or to the left (/);  R L  the same, fixed to the board
   s z  a spring to place, throwing to the right or to the left;            S Z  the same, fixed
   o    a bumper to place;   O  a fixed bumper;   #  a block;   B  a bell: a drop going past it opens the W taps
   Each one was checked with this physics: its parts as drawn land every drop in P (and still do with a drop that
   starts a little off), it fails with any part left out, and nothing at all doesn't work. Most have other answers. */
const PUZZLES = {
  4: [
    ['..T....', '.......', '.......', '..r....', '.......', '.......', '.......', '..pP...'],
    ['....T..', '.......', '.......', '.......', '....l..', '.......', '.......', '...Pp..'],
    ['..T....', '.......', '.......', '.......', '.......', '..s....', '.......', '.pp.P..'],
    ['...T...', '.......', '...R...', '.......', '....l..', '.......', '.......', '...Pp..'],
    ['....T..', '.......', '.......', '.......', '.......', '....z..', '.......', '..P.p..'],
    ['..T....', '.......', '..r....', '.......', '..#....', '.......', '.......', '..pP...'],
    ['...T...', '.......', '...R...', '....o..', '.......', '.......', '.......', '..pPp..'],
    ['.T.....', '.R.....', '..R....', '.......', '...r...', '.......', '.......', '..ppP..'],
    ['..T....', '.......', '.......', '.......', '.......', '..s#...', '...#...', '..p.P..'],
    ['.....T.', '.......', '.....l.', '....L..', '.......', '...L...', '.......', '..Pppp.'],
  ],
  5: [
    ['.T.....', '.......', '.r.....', '.......', '..r....', '.......', '.......', '.ppP...'],
    ['...T...', '.......', '...l...', '.......', '...#...', '..r....', '.......', '..pPp..'],
    ['...T...', '...l...', '...R...', '.......', '..l....', '.......', '.......', '.Pppp..'],
    ['T......', '.......', 's......', '.......', '..s....', '.......', '.......', 'pp.pP..'],
    ['.....T.', '.......', '.....l.', '.......', '....l..', '.......', '...l...', '.pPpp..'],
    ['T......', '.......', 'r......', '...o...', '.......', '.S.....', '.......', '.pPp...'],
    ['...T...', '.......', '...s...', '...#...', '...#.r.', '...#...', '...#...', '.p.p.pP'],
    ['.T.....', '.......', '.......', '.sO....', '.......', '....O..', '...r...', '.p.pPp.'],
    ['......T', '.......', '....z..', '......z', '.......', '.......', '.......', '..Pp.pp'],
    ['T......', '.......', 's......', '.......', '..s....', '....r..', '.......', 'ppp.pP.'],
  ],
  6: [
    ['..T.U..', '.......', '.......', '..r.l..', '.......', '.......', '.......', '.p.P.p.'],
    ['.T...U.', '.R...L.', '.......', '..r....', '....l..', '.......', '.......', 'pp.P.pp'],
    ['.T...U.', '.......', '.......', '.......', '.......', '.s...z.', '.......', 'pp.P.pp'],
    ['..T.U..', '..r.l..', '..#.#..', '.......', '.O...O.', '.......', '.......', 'p..P..p'],
    ['..W.T..', '.......', '....l..', '...B...', '.......', '..r....', '.......', 'pp.P.pp'],
    ['.T...U.', '.......', '.r...l.', '.......', '..r.l..', '.......', '.......', 'pp.P.pp'],
    ['T...W..', '.......', 'r...z..', '.B.....', '..l....', '.......', '.......', '.P.p.p.'],
    ['..W...T', '.......', '......l', '.......', '.....l.', '..s.B..', '.......', '.p..P.p'],
    ['...T..W', '.......', '...B..l', '.......', '...l.z.', '.......', '.......', '..P..pp'],
    ['.T...W.', '.......', '.......', '.s.....', '...B...', '.....l.', '....l..', '.p.P.p.'],
  ],
};
const KEYS = { r: ['ramp', 1], l: ['ramp', -1], s: ['spring', 1], z: ['spring', -1], o: ['bumper', 1], '#': ['block', 1], b: ['bell', 1] };
function parse(rows) {
  const pz = { taps: [], pots: [], fixed: [], parts: [] };
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if ('TUW'.includes(ch)) pz.taps.push({ c, wait: ch === 'W' });
    else if (ch === 'P' || ch === 'p') pz.pots.push({ c, target: ch === 'P' });
    else if (KEYS[ch.toLowerCase()]) {
      const [k, d] = KEYS[ch.toLowerCase()], loose = ch !== ch.toUpperCase();
      (loose ? pz.parts : pz.fixed).push({ k, c, r, d });
    }
  }));
  return pz;
}

/* ---------- paints and pictures ---------- */
const PAINT = { red: '#EF3E5C', orange: '#FF8A33', yellow: '#FFD447', green: '#57C15A', blue: '#4BA6E6', purple: '#9A6BEA', pink: '#FF8FB1', sky: '#8FD8FF', white: '#FFFFFF' };
// The level 6 pictures are painted in colors that two drops make together in the pot.
const MIXES = { orange: ['red', 'yellow'], green: ['yellow', 'blue'], purple: ['red', 'blue'], pink: ['red', 'white'], sky: ['blue', 'white'] };
const OTHERS = ['blue', 'yellow', 'red', 'green', 'purple', 'orange', 'pink'];
const ring = (cx, cy, ro, ri) => `M${cx - ro} ${cy}A${ro} ${ro} 0 0 1 ${cx + ro} ${cy}H${cx + ri}A${ri} ${ri} 0 0 0 ${cx - ri} ${cy}Z`;
const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const oval = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const cloud = (x, y, s) => [circ(x - 7 * s, y + 2 * s, 6 * s), circ(x, y - 3 * s, 8 * s), circ(x + 8 * s, y + 1 * s, 6.5 * s), `M${x - 12 * s} ${y + 3 * s}h${24 * s}v${5 * s}h${-24 * s}Z`];
const petals = (cx, cy, n, d, rx, ry) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = cx + d * Math.cos(a), y = cy + d * Math.sin(a), deg = (a * 180) / Math.PI + 90;
  return { d: oval(0, 0, rx, ry), at: [x, y, deg] };
});
// A picture is drawn in a 100 x 100 box: its parts, each painted by one drop, then fixed things (always in color)
// and ink details on top. A part is a list of shapes: a path, or { d, at: [x, y, deg] } for a turned one.
const PICTURES = [
  { id: 'rainbow', name: { en: 'rainbow', pt: 'o arco-íris' },
    parts: [['red', [ring(50, 74, 44, 37)]], ['orange', [ring(50, 74, 37, 30)]], ['yellow', [ring(50, 74, 30, 23)]], ['green', [ring(50, 74, 23, 16)]], ['blue', [ring(50, 74, 16, 9)]]],
    fixed: [['#FFFFFF', cloud(14, 76, 1.1)], ['#FFFFFF', cloud(86, 76, 1.1)], ['#FFD447', [circ(86, 20, 8)]]],
    ink: ['M86 6v-3M86 34v3M72 20h-3M100 20h-3M76 10l-2-2M96 30l2 2M96 10l2-2M76 30l-2 2'] },
  { id: 'balloon', name: { en: 'balloon', pt: 'o balão' },
    parts: [
      ['red', ['M50 6C28 6 14 22 14 40C14 58 34 68 40 78C26 58 26 14 50 6Z']],
      ['yellow', ['M50 6C26 14 26 58 40 78H46C40 58 40 18 50 6Z']],
      ['blue', ['M50 6C40 18 40 58 46 78H54C60 58 60 18 50 6Z']],
      ['green', ['M50 6C60 18 60 58 54 78H60C74 58 74 14 50 6Z']],
      ['purple', ['M50 6C74 14 74 58 60 78C66 68 86 58 86 40C86 22 72 6 50 6Z']]],
    fixed: [['#C98B4E', ['M38 86h24l-3 12H41Z']], ['#A9B8D0', ['M40 78h20v5H40Z']]],
    ink: ['M41 83l1 3M59 83l-1 3', 'M41 91h18'] },
  { id: 'flower', name: { en: 'flower', pt: 'a flor' },
    parts: [
      ['orange', ['M27 66H73V74H27Z', 'M30 74H70L66 97H34Z']],
      ['green', ['M48 66C48 56 51 48 49 40H53C55 48 52 56 52 66Z', 'M50 60C42 50 32 50 26 55C32 63 44 64 50 60Z', 'M51 56C58 46 68 45 75 49C70 58 58 60 51 56Z']],
      ['pink', petals(50, 28, 6, 12.5, 7.5, 10)],
      ['yellow', [circ(50, 28, 8)]],
      ['red', ['M78 34a7 7 0 1 0 0.1 0Z']]],
    fixed: [['#2A3350', [circ(78, 34.5, 3.4)]]],
    ink: ['M78 41v10', 'M74 40a1.6 1.6 0 1 0 .1 0M82 40a1.6 1.6 0 1 0 .1 0M76 46a1.6 1.6 0 1 0 .1 0M80 46a1.6 1.6 0 1 0 .1 0', 'M46 27.5h.1M54 27.5h.1', 'M47 31q3 2.5 6 0'] },
  { id: 'icecream', name: { en: 'ice cream', pt: 'o gelado' },
    parts: [
      ['orange', ['M32 58L50 98L68 58Z']],
      ['pink', ['M32 58C30 44 40 38 50 38C60 38 70 44 68 58C64 62 60 56 56 62C52 56 48 64 44 58C40 64 36 56 32 58Z']],
      ['green', [circ(50, 36, 14)]],
      ['purple', [circ(50, 20, 11)]],
      ['red', [circ(53, 7, 5.5)]]],
    fixed: [],
    ink: ['M38 64l16 24M46 62l12 18M62 64l-14 22M54 62l-10 16', 'M55 2q3-3 7-2'] },
  { id: 'butterfly', name: { en: 'butterfly', pt: 'a borboleta' },
    parts: [
      ['sky', [circ(50, 52, 46)]],
      ['orange', ['M48 48C32 18 8 20 12 40C14 52 32 56 48 52Z', 'M52 48C68 18 92 20 88 40C86 52 68 56 52 52Z']],
      ['purple', ['M48 54C30 56 18 68 24 80C30 90 44 78 48 60Z', 'M52 54C70 56 82 68 76 80C70 90 56 78 52 60Z']],
      ['pink', [circ(28, 38, 6), circ(72, 38, 6), circ(33, 70, 4.5), circ(67, 70, 4.5)]],
      ['green', [oval(50, 55, 5, 20), circ(50, 31, 6.5)]]],
    fixed: [],
    ink: ['M48 26q-6-12-12-14M52 26q6-12 12-14', 'M47.5 30h.1M52.5 30h.1', 'M47.5 34q2.5 2 5 0'] },
  { id: 'cake', name: { en: 'cake', pt: 'o bolo' },
    parts: [
      ['sky', [oval(50, 90, 44, 7)]],
      ['pink', ['M16 64H84V86Q50 92 16 86Z']],
      ['purple', ['M26 42H74V64H26Z']],
      ['green', ['M14 60H86V67Q82 73 78 67Q74 74 70 67Q66 73 62 67Q58 74 54 67Q50 73 46 67Q42 74 38 67Q34 73 30 67Q26 74 22 67Q18 73 14 67Z',
        'M24 38H76V45Q72 51 68 45Q64 52 60 45Q56 51 52 45Q48 52 44 45Q40 51 36 45Q32 52 28 45Q26 50 24 45Z']],
      ['orange', ['M34 22h6v16h-6Z', 'M47 18h6v20h-6Z', 'M60 22h6v16h-6Z']]],
    fixed: [['#FFD447', ['M37 20c-3-4-2-7 0-10c2 3 3 6 0 10Z', 'M50 16c-3-4-2-7 0-10c2 3 3 6 0 10Z', 'M63 20c-3-4-2-7 0-10c2 3 3 6 0 10Z']]],
    ink: [] },
];
// Which picture and part a puzzle paints: two pictures to a level, five puzzles each.
const LEVEL_PICS = { 4: [0, 1], 5: [2, 3], 6: [4, 5] };
const picOf = (lv, i) => PICTURES[LEVEL_PICS[lv][Math.floor(i / 5)]];

/* ---------- drawing: flat colors and dark rounded outlines, like the app's tiles and stickers ---------- */
const INKC = '#2A3350';
const paths = new Map();
const P2 = (d) => { let p = paths.get(d); if (!p) { p = new Path2D(d); paths.set(d, p); } return p; };
// Shapes of one color: outline them all, then fill them all, so only the outer edge stays inked.
function inked(c, shapes, fill, w) {
  c.lineJoin = c.lineCap = 'round';
  const each = (f) => shapes.forEach((s) => {
    if (typeof s === 'string') { f(P2(s)); return; }
    c.save();
    c.translate(s.at[0], s.at[1]);
    c.rotate((s.at[2] * Math.PI) / 180);
    f(P2(s.d));
    c.restore();
  });
  c.strokeStyle = INKC;
  c.lineWidth = 2 * w;
  each((p) => c.stroke(p));
  c.fillStyle = fill;
  each((p) => c.fill(p));
}
// A picture with its first n parts painted, and part `also` too (the one the next drop paints, for its glow).
function drawPic(c, P, S, n, also) {
  c.save();
  c.clearRect(0, 0, S, S);
  c.scale(S / 100, S / 100);
  const w = Math.max(0.9, 150 / S);
  P.parts.forEach(([col, shapes], i) => inked(c, shapes, i < n ? PAINT[col] : i === also ? tint(PAINT[col], 0.75) : '#FFFFFF', w));
  P.fixed.forEach(([col, shapes]) => inked(c, shapes, col, w));
  c.strokeStyle = INKC;
  c.lineWidth = w * 1.1;
  P.ink.forEach((d) => c.stroke(P2(d)));
  c.restore();
}
const tint = (hex, t) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(255 + (v - 255) * t); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function stroke(c, w) { c.strokeStyle = INKC; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); }

// The parts, each drawn in a 1 x 1 cell. w is the outline width in cells.
function drawRamp(c, d, w) {
  c.save();
  c.translate(0.5, 0.5);
  c.rotate(Math.atan2(0.4 * d, 0.94));
  rrect(c, -0.5, -0.075, 1, 0.15, 0.075);
  c.fillStyle = '#E8A75D';
  c.fill();
  stroke(c, w);
  c.beginPath();
  c.moveTo(-0.3, 0.01);
  c.lineTo(0.12, 0.01);
  c.strokeStyle = '#C98B4E';
  c.lineWidth = w * 0.8;
  c.stroke();
  for (const x of [-0.39, 0.39]) { c.beginPath(); c.arc(x, 0, 0.03, 0, 7); c.fillStyle = '#8A5A2B'; c.fill(); }
  c.restore();
}
function drawSpring(c, d, w, squash = 0) {
  const top = 0.6 + squash * 0.12;
  rrect(c, 0.24, 0.86, 0.52, 0.12, 0.05);
  c.fillStyle = '#A9B8D0';
  c.fill();
  stroke(c, w);
  c.beginPath();
  const n = 4, y0 = 0.87, y1 = top + 0.05;
  c.moveTo(0.5, y0);
  for (let i = 0; i < n; i++) { const y = y0 - ((i + 0.5) * (y0 - y1)) / n; c.lineTo(i % 2 ? 0.66 : 0.34, y); }
  c.lineTo(0.5, y1);
  stroke(c, w * 1.6);
  c.save();
  c.translate(0.5, top);
  c.rotate(-0.22 * d);
  rrect(c, -0.32, -0.07, 0.64, 0.13, 0.065);
  c.fillStyle = '#EF3E5C';
  c.fill();
  stroke(c, w);
  // a little arrow on the pad: which way it throws
  c.beginPath();
  c.moveTo(-0.1 * d, -0.025);
  c.lineTo(0.08 * d, -0.005);
  c.lineTo(-0.1 * d, 0.015);
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = w * 0.9;
  c.stroke();
  c.restore();
}
function drawBumper(c, w, glow = 0) {
  c.beginPath();
  c.arc(0.5, 0.5, 0.3 + glow * 0.05, 0, 7);
  c.fillStyle = glow ? '#FFB3CC' : '#FF6FA0';
  c.fill();
  stroke(c, w);
  c.beginPath();
  c.arc(0.5, 0.5, 0.19, 0, 7);
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.lineWidth = 0.045;
  c.stroke();
  starPath(c, 0.5, 0.5, 0.11, 0.05);
  c.fillStyle = '#FFD447';
  c.fill();
}
function starPath(c, x, y, R, r) {
  c.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? r : R; c[k ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); }
  c.closePath();
}
const BLOCKS = ['#7FC8F8', '#FFB347', '#9BE07A', '#C3A6FF'];
function drawBlock(c, w, i) {
  rrect(c, 0.05, 0.05, 0.9, 0.9, 0.14);
  c.fillStyle = BLOCKS[i % BLOCKS.length];
  c.fill();
  stroke(c, w);
  rrect(c, 0.24, 0.24, 0.52, 0.52, 0.08);
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.fill();
}
function drawBell(c, w, swing) {
  c.save();
  c.translate(0.5, 0.12);
  c.rotate(swing);
  c.beginPath();
  c.moveTo(0, -0.12);
  c.lineTo(0, 0.08);
  stroke(c, w);
  c.beginPath();
  c.moveTo(-0.27, 0.5);
  c.quadraticCurveTo(-0.24, 0.12, 0, 0.1);
  c.quadraticCurveTo(0.24, 0.12, 0.27, 0.5);
  c.closePath();
  c.fillStyle = '#FFD447';
  c.fill();
  stroke(c, w);
  c.beginPath();
  c.arc(0, 0.53, 0.07, 0, 7);
  c.fillStyle = '#E8A800';
  c.fill();
  stroke(c, w);
  c.restore();
}
// A drop: round, pulled into a tear along the way it moves.
function drawDrop(c, x, y, col, vx, vy, w, s = 1) {
  const sp = Math.hypot(vx, vy), k = Math.min(0.5, sp / 24);
  c.save();
  c.translate(x, y);
  if (sp > 0.5) c.rotate(Math.atan2(vy, vx) + Math.PI / 2);
  c.scale(s * (1 - k * 0.3), s * (1 + k));
  c.beginPath();
  c.arc(0, 0, RD, 0, 7);
  c.fillStyle = col;
  c.fill();
  stroke(c, w / s);
  c.beginPath();
  c.arc(-RD * 0.35, -RD * 0.35, RD * 0.28, 0, 7);
  c.fillStyle = 'rgba(255,255,255,.75)';
  c.fill();
  c.restore();
}
// A paint pot like the one on the games screen: the one that wants this paint looks up with its mouth open.
function drawPot(c, col, mood, w, fill) {
  c.beginPath();
  c.moveTo(0.1, 0.22);
  c.lineTo(0.9, 0.22);
  c.lineTo(0.85, 0.9);
  c.quadraticCurveTo(0.84, 0.98, 0.76, 0.98);
  c.lineTo(0.24, 0.98);
  c.quadraticCurveTo(0.16, 0.98, 0.15, 0.9);
  c.closePath();
  c.fillStyle = '#FFFFFF';
  c.fill();
  stroke(c, w);
  if (fill > 0) {
    // the paint caught so far, seen through a stripe on the front
    c.save();
    c.clip();
    c.fillStyle = col;
    c.globalAlpha = 0.9;
    c.fillRect(0, 0.98 - fill * 0.3, 1, 1);
    c.restore();
  }
  c.beginPath();
  c.ellipse(0.5, 0.22, 0.42, 0.1, 0, 0, 7);
  c.fillStyle = col;
  c.fill();
  stroke(c, w);
  c.beginPath();
  c.moveTo(0.24, 0.28);
  c.quadraticCurveTo(0.24, 0.42, 0.28, 0.42);
  c.quadraticCurveTo(0.32, 0.42, 0.32, 0.3);
  c.moveTo(0.64, 0.29);
  c.quadraticCurveTo(0.64, 0.38, 0.68, 0.38);
  c.quadraticCurveTo(0.72, 0.38, 0.71, 0.3);
  c.fillStyle = col;
  c.fill();
  stroke(c, w * 0.9);
  // the face
  const ey = mood === 'want' ? 0.55 : 0.6;
  c.fillStyle = INKC;
  if (mood === 'calm') {
    c.beginPath();
    c.arc(0.38, ey, 0.045, Math.PI * 0.15, Math.PI * 0.85);
    c.moveTo(0.665, ey);
    c.arc(0.62, ey, 0.045, Math.PI * 0.15, Math.PI * 0.85);
    stroke(c, w * 0.9);
  } else {
    c.beginPath(); c.arc(0.38, ey, 0.05, 0, 7); c.arc(0.62, ey, 0.05, 0, 7); c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.arc(0.395, ey - 0.02, 0.018, 0, 7); c.arc(0.635, ey - 0.02, 0.018, 0, 7); c.fill();
  }
  c.fillStyle = 'rgba(255,143,177,.6)';
  c.beginPath(); c.ellipse(0.27, 0.72, 0.06, 0.035, 0, 0, 7); c.ellipse(0.73, 0.72, 0.06, 0.035, 0, 0, 7); c.fill();
  c.beginPath();
  if (mood === 'want') { c.ellipse(0.5, 0.75, 0.045, 0.055, 0, 0, 7); c.fillStyle = INKC; c.fill(); }
  else { c.arc(0.5, 0.7, mood === 'happy' ? 0.1 : 0.06, Math.PI * 0.15, Math.PI * 0.85); stroke(c, w * 0.9); }
}
// A tap at the top: a pipe from the edge, a handle in the drop's color, and the drop waiting under the spout.
function drawTap(c, col, w, wait) {
  rrect(c, 0.36, -0.2, 0.28, 0.42, 0.06);
  c.fillStyle = '#A9B8D0';
  c.fill();
  stroke(c, w);
  rrect(c, 0.26, 0.18, 0.48, 0.2, 0.08);
  c.fillStyle = '#C3CEDF';
  c.fill();
  stroke(c, w);
  rrect(c, 0.4, 0.34, 0.2, 0.22, 0.05);
  c.fillStyle = '#A9B8D0';
  c.fill();
  stroke(c, w);
  // the handle
  c.beginPath();
  c.ellipse(0.5, 0.12, 0.2, 0.07, 0, 0, 7);
  c.fillStyle = col;
  c.fill();
  stroke(c, w);
  if (wait) {
    // a tap that waits for the bell wears a little bell
    c.save();
    c.translate(0.68, 0.02);
    c.scale(0.45, 0.45);
    drawBell(c, w / 0.45, 0);
    c.restore();
  }
}

/* ---------- sounds ---------- */
const SOUNDS = {
  pdDrip: (m, t0) => { bubble(m, t0, 620, 0.12); blip(m, t0 + 0.04, { f: 1300, to: 520, vol: 0.05, dur: 0.12 }); },
  pdSlide: (m, t0) => hiss(m, t0, { filter: 'lowpass', f: 1400, to: 500, vol: 0.05, dur: 0.18, rise: 0.02 }),
  pdKnock: (m, t0) => { blip(m, t0, { f: 300, to: 180, vol: 0.12, dur: 0.07, rise: 0.002 }); },
  pdBoing: (m, t0) => { blip(m, t0, { type: 'triangle', f: 190, to: 720, glide: 0.16, vol: 0.13, dur: 0.32, echo: 0.2 }); blip(m, t0 + 0.05, { f: 380, to: 500, vol: 0.05, dur: 0.2 }); },
  pdBonk: (m, t0) => { mallet(m, t0, 784, 0.14, 0.3); blip(m, t0, { f: 320, to: 160, vol: 0.12, dur: 0.1, rise: 0.002 }); },
  pdBell: (m, t0) => { bell(m, t0, 1318.5, 0.13, 1.6); bell(m, t0 + 0.12, 1567.98, 0.06, 1.2); },
  pdSplash: (m, t0, n) => {
    hiss(m, t0, { filter: 'lowpass', f: 2600, to: 500, vol: 0.1, dur: 0.2, rise: 0.005 });
    for (let i = 0; i < 3; i++) bubble(m, t0 + 0.05 + i * 0.06, penta(4 + i * 2 + (n || 0)) / 2, 0.08);
    mallet(m, t0 + 0.1, penta(7 + (n || 0)), 0.14, 0.5);
  },
  pdSplat: (m, t0) => { blip(m, t0, { f: 220, to: 90, vol: 0.18, dur: 0.16, rise: 0.003 }); hiss(m, t0, { filter: 'lowpass', f: 700, to: 200, vol: 0.07, dur: 0.12 }); },
  pdPaint: (m, t0, i) => { hiss(m, t0, { f: 1500, to: 3500, q: 0.8, vol: 0.06, dur: 0.3, rise: 0.08 }); mallet(m, t0 + 0.2, penta(5 + (i % 5)), 0.16, 0.6); },
};

/* ---------- the game: state, layout and drawing ---------- */
const LEVELS = [{ n: 4, shown: ' ' }, { n: 5, shown: ' ' }, { n: 6, shown: ' ' }, { n: 0, shown: ' ' }];
const LEVEL_NAME = { 4: { en: 'Easy: one part', pt: 'Fácil: uma peça' }, 5: { en: 'Medium: two or three parts', pt: 'Médio: duas ou três peças' },
  6: { en: 'Hard: two drops mix', pt: 'Difícil: duas gotas misturam-se' }, 0: { en: 'Free play', pt: 'Brincar à vontade' } };
const WORDS = {
  start4: { en: 'Put the part on its shadow, then tap the tap!', pt: 'Põe a peça na sombra e depois toca na torneira!' },
  start5: { en: 'Help the drop into its pot!', pt: 'Ajuda a gota a chegar ao pote!' },
  start6: { en: 'Get both drops into the pot, to mix a new color!', pt: 'Leva as duas gotas ao pote para misturar uma cor nova!' },
  free: { en: 'Build a machine! Tap a tap to let a drop go.', pt: 'Constrói uma máquina! Toca numa torneira para soltar uma gota.' },
  painted: { en: 'You painted the {name}!', pt: 'Pintaste {name}!' },
  next: { en: 'Next picture', pt: 'Próximo desenho' },
  again: { en: 'Again', pt: 'Outra vez' },
  tap: { en: 'Tap to let the drop go', pt: 'Toca para soltar a gota' },
  clear: { en: 'Take everything off', pt: 'Tirar tudo' },
  part: { ramp: { en: 'Ramp', pt: 'Rampa' }, spring: { en: 'Spring', pt: 'Mola' }, bumper: { en: 'Bumper', pt: 'Bola saltitona' } },
};
const FREE_TAPS = [{ c: 1, col: 'red' }, { c: 3, col: 'yellow' }, { c: 5, col: 'blue' }];
const FREE_POTS = [0, 2, 4, 6];
const FREE_MAX = 18;
const FREE_KINDS = [['ramp', 1], ['ramp', -1], ['spring', 1], ['spring', -1], ['bumper', 1]];

const cellOk = (c, r) => Number.isInteger(c) && Number.isInteger(r) && c >= 0 && c < COLS && r >= 1 && r <= ROWS - 2;
function levelOf() { const n = store.get('level', 4); return [4, 5, 6, 0].includes(n) ? n : 4; }
// Saved progress: for each level, the puzzle she's on and where her parts are.
function progress() {
  const p = store.get('progress', null);
  return p && typeof p === 'object' && !Array.isArray(p) ? p : {};
}
function saveProgress() {
  if (!G || !G.level) return;
  const p = progress();
  p[G.level] = { i: G.idx, parts: G.parts.map((q) => [q.d, q.c, q.r]) };
  store.set('progress', p);
}
function saveFree() {
  if (!G || G.level) return;
  store.set('free', { parts: G.parts.map((q) => [q.k, q.d, q.c, q.r]), pots: G.free.pots.map((p) => p.mix) });
}

// A new board: puzzle i of the level, or the sandbox. Saved parts come back if they still fit.
function setup(lv, i, saved) {
  if (G.drag) cancelDrag();
  stopRun();
  G.level = lv;
  G.done.hide();
  G.misses = 0;
  G.fx = [];
  G.potFill = {};
  G.potMood = {};
  if (lv) {
    G.idx = Number.isInteger(i) && i >= 0 && i < PUZZLES[lv].length ? i : 0;
    G.pz = parse(PUZZLES[lv][G.idx]);
    G.pic = picOf(lv, G.idx);
    G.part = G.idx % 5;
    const want = G.pic.parts[G.part][0], mix = lv === 6 && G.pz.taps.length > 1 ? MIXES[want] : null;
    G.pz.taps.forEach((t, k) => { t.col = mix ? mix[k] : want; });
    const used = new Set([want, ...(mix || [])]);
    let o = G.idx;
    G.pz.pots.forEach((p) => {
      if (p.target) { p.col = want; return; }
      while (used.has(OTHERS[o % OTHERS.length])) o++;
      p.col = OTHERS[o % OTHERS.length];
      used.add(p.col);
    });
    // level 4 hands her the part already turned the right way; the others start sloping right, for her to turn
    G.parts = G.pz.parts.map((p, id) => ({ id, k: p.k, d: lv === 4 ? p.d : 1, c: null, r: null }));
    if (Array.isArray(saved)) saved.forEach((s, id) => {
      const q = G.parts[id];
      if (!q || !Array.isArray(s)) return;
      const [d, c, r] = s;
      if ((d === 1 || d === -1) && TURNS[q.k]) q.d = d;
      if (cellOk(c, r) && !blocked(c, r, q)) { q.c = c; q.r = r; }
    });
  } else {
    G.pz = { taps: FREE_TAPS.map((t) => ({ c: t.c, col: t.col })), pots: FREE_POTS.map((c) => ({ c, target: false, col: 'white' })), fixed: [], parts: [] };
    const s = store.get('free', null) || {};
    G.parts = [];
    (Array.isArray(s.parts) ? s.parts : []).slice(0, FREE_MAX).forEach((q) => {
      if (!Array.isArray(q)) return;
      const [k, d, c, r] = q;
      if (!Object.hasOwn(TURNS, k) || (d !== 1 && d !== -1) || !cellOk(c, r) || blocked(c, r)) return;
      G.parts.push({ id: G.parts.length, k, d: TURNS[k] ? d : 1, c, r });
    });
    G.free = { pots: FREE_POTS.map((c, i) => ({ c, mix: cleanMix(Array.isArray(s.pots) ? s.pots[i] : null) })) };
    G.run = newRun(G.pz, placedList());
    G.run.free = true;
    G.run.drops = [];
  }
  renderTray();
  layout();
  idle();
  mark(lv ? 'ready' : 'free');
  // the very first puzzle: the hand shows what to do before she has to wonder
  if (lv === 4 && G.idx === 0 && !G.parts.some((q) => q.c !== null)) later(() => hint(false), 2500);
}
const placedList = () => G.parts.filter((q) => q.c !== null && (!G.drag || G.drag.part !== q || !G.drag.moved)).map((q) => ({ k: q.k, c: q.c, r: q.r, d: q.d }));
// A cell already taken by something fixed or another part (other than q).
const blocked = (c, r, q) => G.pz.fixed.some((e) => e.c === c && e.r === r) || G.parts.some((p) => p !== q && p.c === c && p.r === r);
// The pots of the sandbox mix what lands in them: counts of red, yellow, blue and white, shown as one paint.
function cleanMix(m) { return Array.isArray(m) && m.length === 4 && m.every((v) => Number.isInteger(v) && v >= 0 && v < 1000) ? m : [0, 0, 0, 0]; }
// Paint-like mixing: red, yellow and blue are the corners of a color cube (as painters mix them), white lightens.
function mixColor(m) {
  const [r, y, b, w] = m, n = r + y + b + w;
  if (!n) return '#FFFFFF';
  const R = r / n, Y = y / n, B = b / n, s = R + Y + B;
  const C = [[255, 255, 255], [239, 62, 92], [255, 212, 71], [255, 138, 51], [75, 166, 230], [154, 107, 234], [87, 193, 90], [90, 70, 60]];
  let rgb = [255, 255, 255];
  if (s) {
    const x = R / s, yy = Y / s, z = B / s, k = Math.max(x, yy, z), u = x / k, v = yy / k, q = z / k;
    rgb = [0, 1, 2].map((ch) => {
      const l = (a, bb, t) => a + (bb - a) * t;
      const c00 = l(C[0][ch], C[1][ch], u), c10 = l(C[2][ch], C[3][ch], u), c01 = l(C[4][ch], C[5][ch], u), c11 = l(C[6][ch], C[7][ch], u);
      return l(l(c00, c10, v), l(c01, c11, v), q);
    });
  }
  const white = w / n;
  return `rgb(${rgb.map((v) => Math.round(v + (255 - v) * white * 0.7)).join(',')})`;
}

function build(el) {
  G = {
    el, open: false, level: 4, idx: 0, parts: [], drag: null, run: null, raf: 0, acc: 0, last: 0, fx: [], timers: [],
    potFill: {}, potMood: {}, hintT: 0, misses: 0,
  };
  el.stage.classList.add('pd-stage');
  el.stage.innerHTML = `<canvas class="pd-board"></canvas><div class="pd-taps"></div><div class="pd-ghosts"></div>
    <div class="pd-tray" role="group"></div><div class="pd-card"><canvas class="pd-pic"></canvas><canvas class="pd-wash"></canvas></div>
    <canvas class="pd-float" hidden></canvas><canvas class="pd-carry" hidden></canvas>
    <svg class="pd-hand" viewBox="0 0 60 60" hidden aria-hidden="true"><path d="M22 56c-6-6-12-14-14-20-1-4 3-6 6-3l6 6V10a4 4 0 0 1 8 0v18a4 4 0 0 1 8 0v3a4 4 0 0 1 8 0v3a4 4 0 0 1 8 0v10c0 6-3 10-6 12Z" fill="#FFE0C2" stroke="#2A3350" stroke-width="3" stroke-linejoin="round"/></svg>`;
  G.cv = el.stage.querySelector('.pd-board');
  G.tapsEl = el.stage.querySelector('.pd-taps');
  G.ghostsEl = el.stage.querySelector('.pd-ghosts');
  G.trayEl = el.stage.querySelector('.pd-tray');
  G.card = el.stage.querySelector('.pd-card');
  G.picCv = el.stage.querySelector('.pd-pic');
  G.washCv = el.stage.querySelector('.pd-wash');
  G.floatCv = el.stage.querySelector('.pd-float');
  G.hand = el.stage.querySelector('.pd-hand');
  G.carry = el.stage.querySelector('.pd-carry');
  G.sizes = document.createElement('div');
  G.sizes.className = 'sizes pd-sizes';
  G.clearBtn = document.createElement('button');
  G.clearBtn.type = 'button';
  G.clearBtn.className = 'btn icon pd-clear';
  G.clearBtn.innerHTML = ICON.trash;
  G.clearBtn.addEventListener('click', clearFree);
  el.tools.append(G.sizes, G.clearBtn);
  G.done = donePanel(el.tray, [
    { label: WORDS.again, icon: 'reset', onClick: () => { sfx.whoosh(); setup(G.level, G.idx - (G.idx % 5), null); saveProgress(); } },
    { label: WORDS.next, icon: 'arrow', primary: true, onClick: () => { sfx.whoosh(); setup(G.level, (G.idx - (G.idx % 5) + 5) % PUZZLES[G.level].length, null); saveProgress(); startWords(); } },
  ]);
  const st = el.stage;
  st.addEventListener('pointerdown', onDown);
  st.addEventListener('pointermove', onMove);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => st.addEventListener(t, onUp));
  onLang(() => { if (G.built && G.pz) { renderSizes2(); renderTray(); if (G.slot) drawTraySlots(); renderTaps(); if (G.ps) drawCard(); } });
  G.built = true;
}
function renderSizes2() {
  const icon = (x) => LEVEL_ICON[x.n];
  renderSizes(G.sizes, LEVELS, G.level, icon, (x) => tr(LEVEL_NAME[x.n]), (n) => {
    store.set('level', n);
    const p = progress()[n];
    setup(n, p && p.i, p && p.parts);
    renderSizes2();
    startWords();
  });
  G.clearBtn.hidden = !!G.level;
  G.clearBtn.setAttribute('aria-label', tr(WORDS.clear));
  G.clearBtn.title = tr(WORDS.clear);
}
const LEVEL_ICON = {
  4: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="20" width="30" height="7" rx="3.5" transform="rotate(20 20 23.5)" fill="#E8A75D" stroke="#2A3350" stroke-width="2.4"/><circle cx="12" cy="10" r="5" fill="#EF3E5C" stroke="#2A3350" stroke-width="2.4"/></svg>`,
  5: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="12" width="20" height="6" rx="3" transform="rotate(20 13 15)" fill="#E8A75D" stroke="#2A3350" stroke-width="2.4"/><path d="M27 36h10M32 36l-4-3 8-3-8-3 8-3-4-2" fill="none" stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round"/><rect x="25" y="17" width="14" height="5" rx="2.5" fill="#EF3E5C" stroke="#2A3350" stroke-width="2.2"/><circle cx="9" cy="6" r="4" fill="#4BA6E6" stroke="#2A3350" stroke-width="2.2"/></svg>`,
  6: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="11" cy="8" r="5" fill="#EF3E5C" stroke="#2A3350" stroke-width="2.4"/><circle cx="29" cy="8" r="5" fill="#FFD447" stroke="#2A3350" stroke-width="2.4"/><path d="M8 22h24l-2 15H10Z" fill="#fff" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="20" cy="22" rx="12" ry="3.5" fill="#FF8A33" stroke="#2A3350" stroke-width="2.4"/></svg>`,
  0: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="9" cy="10" r="5" fill="#EF3E5C" stroke="#2A3350" stroke-width="2.4"/><circle cx="20" cy="22" r="5" fill="#FFD447" stroke="#2A3350" stroke-width="2.4"/><circle cx="31" cy="12" r="5" fill="#4BA6E6" stroke="#2A3350" stroke-width="2.4"/><path d="M6 32q7-6 14 0t14 0" fill="none" stroke="#57C15A" stroke-width="3.4" stroke-linecap="round"/></svg>`,
};

// Where everything goes: the board as big as fits, and beside it (sideways) or under it (upright) the tray of parts
// and the picture being painted.
function layout() {
  if (!G || !G.open) return;
  const st = G.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 80 || H < 80) return;
  // a new size (the iPad turned) puts back a part she's moving; the same size again (the stage's resize reported a frame
  // after a new puzzle laid it out) leaves her drag alone
  if (G.drag && (W !== G.W || H !== G.H)) cancelDrag();
  const tall = H > W * 1.05, pad = 8;
  let cell, panel;
  if (tall) {
    panel = Math.round(Math.max(130, Math.min(H * 0.24, 250)));
    cell = Math.floor(Math.min((W - 2 * pad) / COLS, (H - panel - 3 * pad) / ROWS));
  } else {
    panel = Math.round(Math.max(170, Math.min(W * 0.34, 420)));
    cell = Math.floor(Math.min((W - panel - 3 * pad) / COLS, (H - 2 * pad) / ROWS));
  }
  cell = Math.max(24, cell);
  const BW = cell * COLS, BH = cell * ROWS;
  const bx = tall ? Math.round((W - BW) / 2) : Math.round(Math.max(pad, (W - panel - BW - pad) / 2)), by = tall ? pad : Math.round((H - BH) / 2);
  Object.assign(G, { W, H, tall, cell, BW, BH, bx, by });
  G.cv.style.transform = `translate(${bx}px, ${by}px)`;
  // the tray and the picture
  const n = Math.max(1, G.trayEl.children.length);
  let slot, tx, ty, tw, th, px, py, ps;
  if (tall) {
    const top = by + BH + pad, ph = H - top - pad;
    ps = Math.max(60, Math.min(ph, W * 0.32));
    slot = Math.max(56, Math.min(ph - 8, cell * 1.15, (W - ps - 4 * pad - 70) / n - 10));
    tw = n * slot + (n - 1) * 10;
    th = slot;
    px = W - ps - Math.max(pad, (W - BW) / 2);
    py = top + (ph - ps) / 2;
    tx = Math.max(64, (px - tw) / 2);
    ty = top + (ph - th) / 2;
  } else {
    const left = bx + BW + pad * 2, pw = W - left - pad;
    const cols = n > 3 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / cols);
    slot = Math.max(56, Math.min(cell * 1.15, (pw - (cols - 1) * 10) / cols, (H * 0.42) / rows));
    tw = cols * slot + (cols - 1) * 10;
    th = rows * slot + (rows - 1) * 10;
    tx = left + (pw - tw) / 2;
    ty = Math.max(pad, by);
    ps = Math.max(60, Math.min(pw - 8, H - (ty + th) - 3 * pad - 40));
    px = left + (pw - ps) / 2;
    py = ty + th + (H - ty - th - ps) / 2;
  }
  Object.assign(G, { slot });
  Object.assign(G.trayEl.style, { left: `${tx}px`, top: `${ty}px`, width: `${tw}px`, height: `${th}px` });
  G.trayEl.style.setProperty('--slot', `${Math.floor(slot)}px`);
  Object.assign(G.card.style, { left: `${px}px`, top: `${py}px`, width: `${ps}px`, height: `${ps}px` });
  G.card.hidden = !G.level;
  G.ps = ps;
  drawCard();
  drawTraySlots();
  renderTaps();
  renderGhosts();
  draw();
}
const boardPt = (x, y) => ({ x: G.bx + x * G.cell, y: G.by + y * G.cell });
const stagePt = (e) => { const b = G.el.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };

function drawCard() {
  if (!G.level) return;
  const S = Math.floor(G.ps - 16), n = G.painted !== undefined ? G.painted : G.part;
  drawPic(fitCanvas(G.picCv, S), G.pic, S, n, -1);
  // over it, the same picture with the part this drop paints filled in, fading in and out: that's where it goes
  const w = fitCanvas(G.washCv, S);
  if (n < G.pic.parts.length && !G.won) drawPic(w, G.pic, S, n, n);
  else w.clearRect(0, 0, S, S);
  G.card.setAttribute('aria-label', tr(G.pic.name));
}

// The tray: the parts not on the board (puzzles), or a box of every kind (sandbox).
function renderTray() {
  G.trayEl.textContent = '';
  const list = G.level ? G.parts.map((q) => ({ k: q.k, d: q.d, id: q.id })) : FREE_KINDS.map(([k, d], i) => ({ k, d, id: 'new' + i }));
  list.forEach((x) => {
    const b = document.createElement('div');
    b.className = 'pd-slot';
    b.dataset.id = x.id;
    b.dataset.k = x.k;
    b.setAttribute('role', 'img');
    b.setAttribute('aria-label', tr(WORDS.part[x.k]));
    b.append(document.createElement('canvas'));
    G.trayEl.append(b);
  });
  G.trayEl.classList.toggle('free', !G.level);
}
function drawTraySlots() {
  const S = Math.floor(G.slot - 8);
  [...G.trayEl.children].forEach((b) => {
    const id = b.dataset.id, q = G.level ? G.parts[+id] : null, box = !q && FREE_KINDS[+id.slice(3)];
    const part = q || { k: box[0], d: box[1] }, on = !q || q.c === null || (G.drag && G.drag.part === q && G.drag.moved);
    b.classList.toggle('empty', !on);
    const c = fitCanvas(b.firstChild, S);
    c.clearRect(0, 0, S, S);
    if (!on) return;
    c.save();
    c.scale(S, S);
    drawPart(c, part, 2.4 / S);
    c.restore();
  });
}
function drawPart(c, q, w, glow) {
  if (q.k === 'ramp') drawRamp(c, q.d, w);
  else if (q.k === 'spring') drawSpring(c, q.d, w, glow || 0);
  else if (q.k === 'bumper') drawBumper(c, w, glow || 0);
}
// The taps are buttons over the top row: tapping one pours.
function renderTaps() {
  G.tapsEl.textContent = '';
  if (!G.cell) return;
  G.pz.taps.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pd-tap';
    b.dataset.i = i;
    b.setAttribute('aria-label', tr(WORDS.tap));
    const p = boardPt(t.c, 0);
    Object.assign(b.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${G.cell}px`, height: `${G.cell * 1.1}px` });
    b.addEventListener('click', () => pour(i));
    G.tapsEl.append(b);
  });
  markTaps();
}
function markTaps() {
  const ready = !G.run || G.run.free;
  G.tapsEl.querySelectorAll('.pd-tap').forEach((b) => {
    const t = G.pz.taps[+b.dataset.i];
    b.disabled = !ready || !!(G.level && t.wait);
    b.classList.toggle('ready', ready && !!G.level && !t.wait && G.parts.every((q) => q.c !== null));
  });
}
// Shadows where the parts go: always shown on level 4, and on the others as a hint.
function renderGhosts() {
  G.ghostsEl.textContent = '';
  if (!G.level || !G.cell) return;
  G.pz.parts.forEach((p, id) => {
    const g = document.createElement('div');
    g.className = 'pd-ghost';
    g.dataset.id = id;
    g.dataset.k = p.k;
    g.dataset.c = p.c;
    g.dataset.r = p.r;
    g.dataset.d = p.d;
    const pt = boardPt(p.c, p.r);
    Object.assign(g.style, { left: `${pt.x}px`, top: `${pt.y}px`, width: `${G.cell}px`, height: `${G.cell}px` });
    const cv = document.createElement('canvas');
    g.append(cv);
    g.addEventListener('animationend', (e) => { if (e.animationName === 'pd-flash') g.classList.remove('flash'); });
    const c = fitCanvas(cv, G.cell);
    c.scale(G.cell, G.cell);
    c.globalAlpha = 0.3;
    drawPart(c, p, 2.2 / G.cell);
    G.ghostsEl.append(g);
  });
  markGhosts();
}
function markGhosts() {
  G.ghostsEl.querySelectorAll('.pd-ghost').forEach((g) => {
    const p = G.pz.parts[+g.dataset.id], there = G.parts.some((q) => q.k === p.k && q.c === p.c && q.r === p.r && (q.d === p.d || !TURNS[q.k]));
    g.classList.toggle('on', G.level === 4 && !there && !G.won);
  });
}

// The board: its cells, the fixed things, her parts, the pots, the taps, and the drops on their way.
function draw() {
  if (!G || !G.cell) return;
  const { cell, BW, BH } = G, now = performance.now();
  const c = fitCanvas(G.cv, BW, BH), w = Math.max(1.6, cell / 34) / cell;
  c.clearRect(0, 0, BW, BH);
  c.save();
  c.scale(cell, cell);
  rrect(c, 0.02, 0.02, COLS - 0.04, ROWS - 0.04, 0.3);
  c.fillStyle = '#FFF8EC';
  c.fill();
  c.save();
  c.clip();
  // a sky-blue strip up top for the taps, and a wooden shelf for the pots to stand on
  c.fillStyle = '#E3F3FF';
  c.fillRect(0, 0, COLS, 0.92);
  c.fillStyle = '#E8C99A';
  c.fillRect(0, ROWS - 0.07, COLS, 0.1);
  c.restore();
  // the cells parts can go in
  c.fillStyle = 'rgba(214,190,150,.16)';
  for (let r = 1; r < ROWS - 1; r++) for (let x = 0; x < COLS; x++) { rrect(c, x + 0.12, r + 0.12, 0.76, 0.76, 0.16); c.fill(); }
  const at = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
  G.pz.fixed.forEach((e, i) => at(e.c, e.r, () => {
    if (e.k === 'block') drawBlock(c, w, e.c + e.r * 2);
    else if (e.k === 'bell') {
      const b = G.run && G.run.bells && G.run.bells.find((x) => x.c === e.c && x.r === e.r), age = b && b.rung ? (now - (G.bellAt || now)) / 1000 : 9;
      drawBell(c, w, age < 1.2 ? Math.sin(age * 16) * 0.4 * (1 - age / 1.2) : 0);
    } else drawPart(c, e, w, glowOf(e, now));
  }));
  G.parts.forEach((q) => { if (q.c !== null && !(G.drag && G.drag.part === q && G.drag.moved)) at(q.c, q.r, () => drawPart(c, q, w, glowOf(q, now))); });
  G.pz.pots.forEach((p) => at(p.c, ROWS - 1, () => {
    const free = !G.level, col = free ? mixColor(G.free.pots.find((x) => x.c === p.c).mix) : PAINT[p.col];
    const mood = G.potMood[p.c] || (free ? 'calm' : p.target ? 'want' : 'calm');
    drawPot(c, col, mood, w, free ? Math.min(1, G.free.pots.find((x) => x.c === p.c).mix.reduce((a, b) => a + b, 0) / 8) : G.potFill[p.c] || 0);
  }));
  G.pz.taps.forEach((t) => at(t.c, 0, () => drawTap(c, PAINT[t.col], w, t.wait)));
  // drops waiting under their taps, then the ones falling
  const falling = G.run ? G.run.drops : [];
  G.pz.taps.forEach((t, i) => {
    const D = falling.find((x) => x.tap === t && !x.end);
    if (G.level && D && D.on) return;
    if (G.level && G.run && G.run.drops[i] && G.run.drops[i].end) return;
    drawDrop(c, t.c + 0.5, 0.74, PAINT[t.col], 0, 0, w, 0.85);
  });
  falling.forEach((D) => { if (D.on && !D.end) drawDrop(c, D.x, D.y, PAINT[D.tap.col], D.vx, D.vy, w); });
  // splats, splashes and rings
  G.fx = G.fx.filter((f) => now - f.t0 < f.life);
  G.fx.forEach((f) => {
    const a = (now - f.t0) / f.life;
    c.save();
    if (f.k === 'splat') {
      c.globalAlpha = a < 0.7 ? 1 : 1 - (a - 0.7) / 0.3;
      c.translate(f.x, ROWS - 0.08);
      c.scale(1, 0.45);
      c.beginPath();
      for (let i = 0; i < 9; i++) { const ang = (i / 9) * Math.PI * 2, r = (i % 2 ? 0.2 : 0.32) * Math.min(1, a * 6); c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); }
      c.closePath();
      c.fillStyle = f.col;
      c.fill();
      stroke(c, w * 2);
    } else if (f.k === 'ring') {
      c.globalAlpha = 1 - a;
      c.beginPath();
      c.arc(f.x, f.y, 0.2 + a * 0.5, 0, 7);
      c.strokeStyle = f.col;
      c.lineWidth = 0.06;
      c.stroke();
    } else if (f.k === 'splash') {
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI / 2 + (i - 2) * 0.45, d = a * 0.8;
        c.globalAlpha = 1 - a;
        c.beginPath();
        c.arc(f.x + Math.cos(ang) * d, f.y + Math.sin(ang) * d + a * a * 0.6, 0.07, 0, 7);
        c.fillStyle = f.col;
        c.fill();
      }
    }
    c.restore();
  });
  c.restore();
  rrectOutline(c, BW, BH, cell);
  const busy = (G.run && (!G.run.done || (G.run.free && G.run.drops.length))) || G.fx.length || hasGlow(now) || (G.bellAt && now - G.bellAt < 1300);
  if (busy && G.open && !G.raf) G.raf = requestAnimationFrame(frame);
}
function rrectOutline(c, BW, BH, cell) {
  c.save();
  c.lineWidth = Math.max(2, cell / 30);
  c.strokeStyle = INKC;
  c.globalAlpha = 0.85;
  rrect(c, 1, 1, BW - 2, BH - 2, cell * 0.3);
  c.stroke();
  c.restore();
}
// Springs squash and bumpers light up for a moment when a drop hits them.
const glowKey = (e) => `${e.c},${e.r}`;
function glowOf(e, now) { const t = G.glow && G.glow[glowKey(e)]; if (!t) return 0; const a = (now - t) / 260; return a < 1 ? 1 - a : 0; }
function hasGlow(now) { return G.glow && Object.values(G.glow).some((t) => now - t < 260); }

/* ---------- pouring: the run, stepped in fixed steps whatever the frame rate ---------- */
function pour(i) {
  if (!G || !G.open) return;
  idle();
  const t = G.pz.taps[i];
  if (!t) return;
  if (!G.level) {
    // the sandbox: every tap pours as often as she likes, up to a few drops at once
    if (G.run.drops.filter((D) => !D.end).length >= 6) return;
    G.run.list = solidList(G.pz, placedList());
    const D = newDrop(t, G.run.drops.length);
    G.run.drops.push(D);
    sfx.pdDrip();
    tapBob(i);
    kick();
    return;
  }
  if (G.run || G.won) return;
  if (G.drag) cancelDrag();
  G.run = newRun(G.pz, placedList());
  G.potMood = {};
  G.acc = 0;
  G.last = performance.now();
  sfx.pdDrip();
  G.pz.taps.forEach((x, k) => { if (!x.wait) tapBob(k); });
  markTaps();
  hideHand();
  mark('running');
  kick();
}
function tapBob(i) {
  const b = G.tapsEl.children[i];
  if (b && !REDUCED) b.animate([{ transform: 'none' }, { transform: 'translateY(-4px) scale(1.06)' }, { transform: 'none' }], { duration: 260 });
}
function kick() { if (!G.raf && G.open) { G.last = performance.now(); G.raf = requestAnimationFrame(frame); } }
function frame(now) {
  G.raf = 0;
  if (!G.open) return;
  const R = G.run;
  if (R && !R.done) {
    G.acc += Math.min(0.06, Math.max(0, (now - G.last) / 1000));
    for (let n = 0; G.acc >= DT && n < 30; n++) { tick(R); G.acc -= DT; }
    if (G.acc > DT) G.acc = 0;
    events(R);
  }
  G.last = now;
  if (R && R.free) R.drops = R.drops.filter((D) => !D.end);
  draw();
  if (R && R.done && !R.over) { R.over = true; endRun(R); }
}
const throttle = {};
function soundOnce(name, ms, ...a) { const now = performance.now(); if (now - (throttle[name] || 0) > ms) { throttle[name] = now; sfx[name](...a); } }
function events(R) {
  const now = performance.now();
  G.glow = G.glow || {};
  R.events.splice(0).forEach((ev) => {
    if (ev.t === 'release') { sfx.pdDrip(); tapBob(G.pz.taps.indexOf(ev.d.tap)); }
    else if (ev.t === 'boing') { soundOnce('pdBoing', 120); G.glow[glowKey({ c: Math.floor(ev.x), r: Math.floor(ev.y + 0.3) })] = now; }
    else if (ev.t === 'bonk') { soundOnce('pdBonk', 100); G.glow[glowKey({ c: Math.floor(ev.x), r: Math.floor(ev.y) })] = now; G.fx.push({ k: 'ring', x: ev.x, y: ev.y, col: '#FF6FA0', t0: now, life: 360 }); }
    else if (ev.t === 'slide') soundOnce('pdSlide', 200);
    else if (ev.t === 'knock') soundOnce('pdKnock', 120);
    else if (ev.t === 'bell') { sfx.pdBell(); G.bellAt = now; sparkAt(ev.b.c + 0.5, ev.b.r + 0.4, ['#FFD447', '#FFFFFF'], 6, 0.6); }
    else if (ev.t === 'land') {
      const p = ev.pot, col = PAINT[ev.d.tap.col];
      G.fx.push({ k: 'splash', x: p.c + 0.5, y: ROWS - 1 + 0.25, col, t0: now, life: 500 });
      if (!G.level) {
        const pot = G.free.pots.find((x) => x.c === p.c), k = ['red', 'yellow', 'blue', 'white'].indexOf(ev.d.tap.col);
        if (pot && k >= 0) { pot.mix[k]++; if (pot.mix.reduce((a, b) => a + b, 0) > 40) pot.mix = pot.mix.map((v) => Math.round(v / 2)); }
        sfx.pdSplash(k);
        saveFree();
      } else {
        sfx.pdSplash(G.part);
        G.potFill[p.c] = Math.min(1, (G.potFill[p.c] || 0) + 0.5);
        G.potMood[p.c] = p.target ? 'happy' : 'calm';
      }
    } else if (ev.t === 'splat') {
      sfx.pdSplat();
      G.fx.push({ k: 'splat', x: ev.d.x, col: PAINT[ev.d.tap.col], t0: now, life: G.level ? 1400 : 900 });
    }
  });
}
function sparkAt(x, y, cols, n, reach) {
  const b = G.el.stage.getBoundingClientRect(), p = boardPt(x, y);
  sparkle(b.left + p.x, b.top + p.y, cols, n, reach * G.cell);
}
// What the board is doing, for anyone looking from outside (the tests): ready, running, won or done.
function mark(state) {
  const st = G.el.stage.dataset;
  st.state = state;
  st.level = G.level;
  st.idx = G.level ? G.idx : '';
  st.placed = G.parts.filter((q) => q.c !== null).length;
}
function stopRun() {
  if (!G) return;
  cancelAnimationFrame(G.raf);
  G.raf = 0;
  G.run = null;
  G.won = false;
  G.painted = undefined;
  G.timers.forEach(clearTimeout);
  G.timers = [];
}
const later = (f, ms) => { const id = setTimeout(() => { G.timers = G.timers.filter((x) => x !== id); f(); }, ms); G.timers.push(id); };
function endRun(R) {
  const ok = R.drops.every((D) => D.end && D.end.pot && D.end.pot.target);
  if (ok) { win(); return; }
  // a miss costs nothing: a soft "uh-oh", and the drop is back under its tap
  G.misses++;
  later(() => { sfx.oops(); }, 250);
  later(() => {
    if (G.run !== R) return;
    G.run = null;
    G.potMood = {};
    G.potFill = {};
    markTaps();
    draw();
    mark('ready');
    // missed twice: the shadow of a part that isn't in its place yet shows the way
    if (G.misses >= 2 && G.level !== 4) hint(true);
  }, 1100);
}
function win() {
  G.won = true;
  mark('won');
  markGhosts();
  const pot = G.pz.pots.find((p) => p.target);
  sparkAt(pot.c + 0.5, ROWS - 0.7, [PAINT[pot.col], ...SPARKS], 10, 0.9);
  later(() => flyPaint(pot), 450);
}
// The paint flies from the pot to the picture, and fills its part.
function flyPaint(pot) {
  const st = G.el.stage, from = boardPt(pot.c + 0.5, ROWS - 0.8), card = G.card.getBoundingClientRect(), b = st.getBoundingClientRect();
  const to = { x: card.left - b.left + card.width / 2, y: card.top - b.top + card.height / 2 };
  const blob = document.createElement('i');
  blob.className = 'pd-blob';
  blob.style.background = PAINT[pot.col];
  st.append(blob);
  const done = () => {
    blob.remove();
    if (!G.won) return;
    G.painted = G.part + 1;
    drawCard();
    sfx.pdPaint(G.part);
    sparkle(card.left + card.width / 2, card.top + card.height / 2, [PAINT[pot.col], ...SPARKS], 10, card.width * 0.45);
    if (!REDUCED) G.card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
    later(() => next(), 1100);
  };
  if (REDUCED) { done(); return; }
  const run = blob.animate([
    { transform: `translate(${from.x}px, ${from.y}px) scale(.6)` },
    { transform: `translate(${(from.x + to.x) / 2}px, ${Math.min(from.y, to.y) - 60}px) scale(1.1)`, offset: 0.5 },
    { transform: `translate(${to.x}px, ${to.y}px) scale(.8)` },
  ], { duration: 650, easing: 'ease-in-out' });
  run.onfinish = done;
  run.oncancel = () => blob.remove();
}
function next() {
  if (!G.won) return;
  const last = G.part === G.pic.parts.length - 1;
  if (last) { finishPicture(); return; }
  setup(G.level, G.idx + 1, null);
  saveProgress();
  if (!REDUCED) G.cv.animate([{ opacity: 0.2, transform: `${G.cv.style.transform} scale(.97)` }, { opacity: 1, transform: G.cv.style.transform }], { duration: 300, easing: 'ease-out' });
}
function finishPicture() {
  G.painted = G.pic.parts.length;
  G.won = true;
  drawCard();
  // she's done this picture: next time the level opens on the next one
  const p = progress();
  p[G.level] = { i: (G.idx + 1) % PUZZLES[G.level].length, parts: [] };
  store.set('progress', p);
  const msg = { en: WORDS.painted.en.replace('{name}', G.pic.name.en), pt: WORDS.painted.pt.replace('{name}', G.pic.name.pt) };
  G.done.show(msg);
  sfx.fanfare();
  confetti(G.pic.parts.map(([col]) => PAINT[col]));
  later(() => say(msg), 500);
  markTaps();
  mark('done');
}

/* ---------- moving parts: drag from the tray to the board, around it and back; tap to turn ---------- */
function partAt(pt, target) {
  const s = target && target.closest && target.closest('.pd-slot');
  if (s && G.trayEl.contains(s) && !s.classList.contains('empty')) {
    if (!G.level) { const [k, d] = FREE_KINDS[+s.dataset.id.slice(3)]; return { part: { id: -1, k, d, c: null, r: null }, fresh: true, slot: s }; }
    return { part: G.parts[+s.dataset.id], slot: s };
  }
  const x = (pt.x - G.bx) / G.cell, y = (pt.y - G.by) / G.cell;
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  // a finger near a part still picks it up
  let best = null, bd = 0.75;
  G.parts.forEach((q) => { if (q.c === null) return; const d = Math.hypot(x - q.c - 0.5, y - q.r - 0.5); if (d < bd) { bd = d; best = q; } });
  return best ? { part: best } : null;
}
function onDown(e) {
  if (!G || !G.open || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (G.drag && e.isPrimary) cancelDrag();  // the first finger of a new touch: the last one's lift got lost
  if (G.drag || e.target.closest('button')) return;
  const pt = stagePt(e), hit = partAt(pt, e.target);
  if (!hit) return;
  e.preventDefault();
  idle();
  hideHand();
  if (G.level && (G.run || G.won)) return;  // parts hold still while the drops run
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  G.drag = { id: e.pointerId, part: hit.part, fresh: !!hit.fresh, x0: pt.x, y0: pt.y, moved: false, c: hit.part.c, r: hit.part.r, inTray: hit.part.c === null };
}
function onMove(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  const pt = stagePt(e);
  if (!D.moved) {
    if (Math.hypot(pt.x - D.x0, pt.y - D.y0) < 10) return;
    D.moved = true;
    sfx.lift();
    const S = Math.round(G.cell * 1.08), c = fitCanvas(G.floatCv, S);
    c.clearRect(0, 0, S, S);
    c.save();
    c.scale(S, S);
    drawPart(c, D.part, 2 / S);
    c.restore();
    G.floatCv.hidden = false;
    drawTraySlots();
    draw();
  }
  D.x = pt.x;
  D.y = pt.y;
  const S = G.cell * 1.08;
  // the part rides a little above the finger, so the finger doesn't hide where it's going
  G.floatCv.style.transform = `translate(${(pt.x - S / 2).toFixed(1)}px, ${(pt.y - S * 0.75).toFixed(1)}px)`;
}
function onUp(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  if (!D.moved) {
    G.drag = null;
    if (e.type === 'pointerup') turnPart(D.part, D.fresh);
    return;
  }
  dropPart(e.type === 'pointerup' ? stagePt(e) : null);
}
function cancelDrag() {
  const D = G.drag;
  if (!D) return;
  G.drag = null;
  G.floatCv.hidden = true;
  if (D.moved && !D.fresh) { D.part.c = D.c; D.part.r = D.r; }
  drawTraySlots();
  draw();
}
// Where a part let go at pt lands: the nearest free cell within reach, its shadow if it's close (level 4), or the tray.
function landing(part, pt) {
  const x = (pt.x - G.bx) / G.cell, y = (pt.y - G.cell * 0.25 - G.by) / G.cell;
  if (G.level === 4) {
    const g = G.pz.parts[part.id];
    if (g && Math.hypot(x - g.c - 0.5, y - g.r - 0.5) < 1.5 && !blocked(g.c, g.r, part)) return [g.c, g.r];
  }
  let best = null, bd = 0.95;
  for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) {
    if (G.pz.fixed.some((f) => f.c === c && f.r === r)) continue;
    const d = Math.hypot(x - c - 0.5, y - r - 0.5);
    if (d < bd) { bd = d; best = [c, r]; }
  }
  return best;
}
function dropPart(pt) {
  const D = G.drag;
  G.drag = null;
  G.floatCv.hidden = true;
  const part = D.part, at = pt && landing(part, pt);
  if (at) {
    const other = G.parts.find((q) => q !== part && q.c === at[0] && q.r === at[1]);
    if (other) {
      // a part already there swaps places with this one (or goes back to the tray)
      if (G.level) { other.c = D.inTray ? null : D.c; other.r = D.inTray ? null : D.r; }
      else { G.parts.splice(G.parts.indexOf(other), 1); G.parts.forEach((q, i) => { q.id = i; }); }
    }
    if (D.fresh) {
      if (G.parts.length >= FREE_MAX) { sfx.oops(); changed(); return; }
      part.id = G.parts.length;
      G.parts.push(part);
    }
    part.c = at[0];
    part.r = at[1];
    sfx.snap(G.parts.filter((q) => q.c !== null).length + 2);
    pop(part);
  } else if (D.fresh) {
    sfx.drop();
  } else if (G.level) {
    part.c = part.r = null;
    sfx.drop();
  } else {
    // off the board in the sandbox: back in the box
    G.parts.splice(G.parts.indexOf(part), 1);
    G.parts.forEach((q, i) => { q.id = i; });
    sfx.bin();
  }
  changed();
}
function turnPart(part, fresh) {
  if (fresh) {
    // in the sandbox, a tap on a part in the box drops one in the first free cell under the middle tap
    for (let r = 1; r < ROWS - 1; r++) for (const c of [3, 2, 4, 1, 5, 0, 6]) {
      if (!blocked(c, r) && G.parts.length < FREE_MAX) {
        part.c = c; part.r = r; part.id = G.parts.length;
        G.parts.push(part);
        sfx.snap(3);
        pop(part);
        changed();
        return;
      }
    }
    sfx.oops();
    return;
  }
  if (!TURNS[part.k]) { pop(part); sfx.pdBonk(); return; }
  part.d = -part.d;
  sfx.whoosh();
  pop(part);
  changed();
}
function pop(part) {
  if (part.c === null) {
    const s = G.trayEl.querySelector(`.pd-slot[data-id="${part.id}"]`);
    if (s) boing(s, 'none', 1.12);
    return;
  }
  sparkAt(part.c + 0.5, part.r + 0.5, SPARKS, 5, 0.5);
}
function changed() {
  if (G.level) { renderTray(); saveProgress(); } else { saveFree(); if (G.run) G.run.list = solidList(G.pz, placedList()); }
  drawTraySlots();
  markTaps();
  markGhosts();
  draw();
  idle();
  mark(G.level ? G.el.stage.dataset.state || 'ready' : 'free');
}
function clearFree() {
  if (!G || G.level) return;
  G.parts = [];
  G.free.pots.forEach((p) => { p.mix = [0, 0, 0, 0]; });
  G.run.drops = [];
  G.run.list = solidList(G.pz, []);
  sfx.clear();
  saveFree();
  drawTraySlots();
  draw();
}

/* ---------- hints: after a quiet while, a hand shows the next step ---------- */
function idle() {
  if (!G) return;
  clearTimeout(G.hintT);
  if (G.open) G.hintT = setTimeout(() => hint(false), 12000);
}
function hint(now) {
  if (!G || !G.open || G.drag || G.won || (G.run && !G.run.free)) { idle(); return; }
  if (!G.level) { if (!G.parts.length) handMove(slotMid(0), boardPt(3.5, 3.5)); idle(); return; }
  // already a working machine: the taps glow
  if (works(G.pz, placedList())) { handTap(boardPt(G.pz.taps[0].c + 0.5, 0.5)); idle(); return; }
  // the first part of the answer not in its place: its shadow shows, and the hand moves a part there
  const k = G.pz.parts.findIndex((p) => !G.parts.some((q) => q.k === p.k && q.c === p.c && q.r === p.r && (q.d === p.d || !TURNS[q.k])));
  if (k < 0) { idle(); return; }
  const p = G.pz.parts[k], g = G.ghostsEl.children[k];
  if (g && !g.classList.contains('on')) {
    g.classList.remove('flash');
    void g.offsetWidth;
    g.classList.add('flash');
  }
  const there = G.parts.find((q) => q.k === p.k && q.c === p.c && q.r === p.r);
  if (there) handTap(boardPt(p.c + 0.5, p.r + 0.5));  // in place but the wrong way round: tap it
  else {
    // a part of that kind from the tray, else one on the board that isn't on a shadow of its own
    const onShadow = (x) => G.pz.parts.some((g) => g.k === x.k && g.c === x.c && g.r === x.r);
    const q = G.parts.find((x) => x.k === p.k && x.c === null) || G.parts.find((x) => x.k === p.k && !onShadow(x)) || G.parts.find((x) => x.k === p.k);
    const from = q.c === null ? slotMid(q.id) : boardPt(q.c + 0.5, q.r + 0.5);
    handMove(from, boardPt(p.c + 0.5, p.r + 0.5), { k: p.k, d: p.d });
  }
  if (now) sfx.magic();
  idle();
}
function slotMid(id) {
  const s = G.trayEl.querySelector(`.pd-slot[data-id="${G.level ? id : 'new0'}"]`), b = G.el.stage.getBoundingClientRect();
  if (!s) return { x: G.W / 2, y: G.H - 40 };
  const r = s.getBoundingClientRect();
  return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 };
}
// The hand picks a part up at a and carries it to z, the part faded in its fingers.
function handMove(a, z, part) {
  if (REDUCED) return;
  const h = G.hand, S = Math.max(48, G.cell * 0.7), C = G.cell;
  h.style.width = h.style.height = `${S}px`;
  h.removeAttribute('hidden');  // an svg has no .hidden
  const at = (p, s) => `translate(${(p.x - S * 0.35).toFixed(1)}px, ${(p.y - S * 0.12).toFixed(1)}px) scale(${s})`;
  const frames = (f) => [
    { transform: f(a, 1), opacity: 0 }, { transform: f(a, 1), opacity: 1, offset: 0.12 }, { transform: f(a, 0.88), offset: 0.22 },
    { transform: f(z, 0.88), offset: 0.7 }, { transform: f(z, 1), opacity: 1, offset: 0.82 }, { transform: f(z, 1), opacity: 0 },
  ];
  const opts = { duration: 2200, easing: 'ease-in-out', iterations: 2 };
  const run = h.animate(frames(at), opts);
  run.onfinish = run.oncancel = () => h.setAttribute('hidden', '');
  if (part) {
    const c = fitCanvas(G.carry, C);
    c.clearRect(0, 0, C, C);
    c.scale(C, C);
    c.globalAlpha = 0.75;
    drawPart(c, part, 2.4 / C);
    G.carry.removeAttribute('hidden');
    const carried = G.carry.animate(frames((p, s) => `translate(${(p.x - C / 2).toFixed(1)}px, ${(p.y - C / 2).toFixed(1)}px) scale(${s})`), opts);
    carried.onfinish = carried.oncancel = () => G.carry.setAttribute('hidden', '');
  }
}
function handTap(p) {
  G.tapsEl.querySelectorAll('.pd-tap').forEach((b) => { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); });
  if (REDUCED) return;
  const h = G.hand, S = Math.max(48, G.cell * 0.7);
  h.style.width = h.style.height = `${S}px`;
  h.removeAttribute('hidden');  // an svg has no .hidden
  const at = (s, dy) => `translate(${(p.x - S * 0.35).toFixed(1)}px, ${(p.y - S * 0.12 + dy).toFixed(1)}px) scale(${s})`;
  const run = h.animate([{ transform: at(1, 30), opacity: 0 }, { transform: at(1, 10), opacity: 1, offset: 0.3 }, { transform: at(0.85, 0), offset: 0.5 }, { transform: at(1, 10), opacity: 1, offset: 0.7 }, { transform: at(1, 30), opacity: 0 }],
    { duration: 1400, iterations: 2 });
  run.onfinish = run.oncancel = () => h.setAttribute('hidden', '');
}
function hideHand() {
  [G.hand, G.carry].forEach((e) => { e.getAnimations().forEach((a) => a.cancel()); e.setAttribute('hidden', ''); });
}
function startWords() {
  if (!G) return;
  say(G.level ? WORDS['start' + G.level] : WORDS.free);
}

addGame({
  id: 'paint-drop',
  name: { en: 'Paint Drop', pt: 'Gotas de Tinta' },
  tile: {
    color: '#DCEBFF',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="20" y="-4" width="16" height="20" rx="4" fill="#A9B8D0" ${INKLINE}/>
      <rect x="8" y="12" width="40" height="16" rx="8" fill="#C3CEDF" ${INKLINE}/>
      <rect x="21" y="26" width="14" height="11" rx="3" fill="#A9B8D0" ${INKLINE}/>
      <ellipse cx="28" cy="7" rx="15" ry="5.5" fill="#EF3E5C" ${INKLINE}/>
      <path d="M28 40c-6 8-8 11-8 14a8 8 0 0 0 16 0c0-3-2-6-8-14z" fill="#EF3E5C" ${INKLINE}/>
      <circle cx="25" cy="54" r="2.4" fill="#fff" opacity=".8"/>
      <rect x="8" y="62" width="66" height="12" rx="6" transform="rotate(20 41 68)" fill="#E8A75D" ${INKLINE}/>
      <circle cx="16" cy="58" r="1.8" fill="#8A5A2B"/><circle cx="66" cy="76" r="1.8" fill="#8A5A2B"/>
      <path d="M70 88h46l-4 24q-1 6-7 6H81q-6 0-7-6z" fill="#fff" ${INKLINE}/>
      <ellipse cx="93" cy="88" rx="23" ry="6.5" fill="#EF3E5C" ${INKLINE}/>
      <path d="M78 92q0 7 3 7t3-6M100 93q0 6 3 6t3-5" fill="#EF3E5C" stroke="#2A3350" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="86" cy="103" r="2.8" fill="#2A3350"/><circle cx="100" cy="103" r="2.8" fill="#2A3350"/>
      <path d="M88 109q5 5 10 0" fill="none" ${INKLINE}/>
      <ellipse cx="80" cy="108" rx="3.5" ry="2" fill="#FF9DB5"/><ellipse cx="106" cy="108" rx="3.5" ry="2" fill="#FF9DB5"/>
      <path d="M98 20l3.5 7.5 7.5 3.5-7.5 3.5-3.5 7.5-3.5-7.5-7.5-3.5 7.5-3.5z" fill="#FFD447" ${INKLINE}/>
      <path d="M62 40l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#4BA6E6"/>
    </svg>`,
  },
  css: `
    #game-paint-drop .pd-stage > * { position: absolute; left: 0; top: 0; }
    #game-paint-drop .pd-board { border-radius: 14px; box-shadow: var(--shadow); }
    #game-paint-drop .pd-taps, #game-paint-drop .pd-ghosts { inset: 0; pointer-events: none; }
    #game-paint-drop .pd-tap {
      position: absolute; appearance: none; border: 0; padding: 0; background: none; border-radius: 30%;
      pointer-events: auto; cursor: pointer; touch-action: manipulation;
    }
    #game-paint-drop .pd-tap:disabled { cursor: default; }
    #game-paint-drop .pd-tap.ready::after, #game-paint-drop .pd-tap.nudge::after {
      content: ""; position: absolute; left: 50%; top: 66%; width: 62%; aspect-ratio: 1; translate: -50% -50%;
      border-radius: 50%; border: 4px solid var(--accent); animation: pd-ping 1.3s ease-out infinite; pointer-events: none;
    }
    #game-paint-drop .pd-tap.nudge:not(.ready)::after { animation-iteration-count: 3; }
    @keyframes pd-ping { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
    #game-paint-drop .pd-ghost { position: absolute; opacity: 0; transition: opacity .3s ease; }
    #game-paint-drop .pd-ghost canvas { display: block; }
    #game-paint-drop .pd-ghost::before {
      content: ""; position: absolute; inset: 6%; border-radius: 22%; border: 3px dashed rgba(42, 51, 80, .55);
    }
    #game-paint-drop .pd-ghost.on { opacity: 1; animation: pd-breathe 1.6s ease-in-out infinite; }
    #game-paint-drop .pd-ghost.flash { animation: pd-flash 4.5s ease-in-out both; }
    @keyframes pd-breathe { 50% { transform: scale(1.07); } }
    @keyframes pd-flash { 0%, 100% { opacity: 0; } 12%, 85% { opacity: 1; } 30%, 60% { transform: scale(1.08); } }
    #game-paint-drop .pd-tray { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-content: center; }
    #game-paint-drop .pd-slot {
      width: var(--slot); height: var(--slot); border-radius: 18px; background: var(--card); box-shadow: var(--shadow);
      display: grid; place-items: center; cursor: grab; touch-action: none;
    }
    #game-paint-drop .pd-slot canvas { display: block; pointer-events: none; }
    #game-paint-drop .pd-slot.empty { background: transparent; box-shadow: inset 0 0 0 3px var(--edge); cursor: default; }
    #game-paint-drop .pd-card { box-sizing: border-box; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); padding: 8px; }
    #game-paint-drop .pd-card canvas { display: block; }
    #game-paint-drop .pd-wash { position: absolute; left: 8px; top: 8px; animation: pd-glow 2.2s ease-in-out infinite; pointer-events: none; }
    @keyframes pd-glow { 0%, 100% { opacity: 0; } 50% { opacity: .85; } }
    #game-paint-drop .pd-float { pointer-events: none; z-index: 5; filter: drop-shadow(0 8px 8px rgba(30, 41, 68, .35)); }
    #game-paint-drop .pd-carry { pointer-events: none; z-index: 5; }
    #game-paint-drop .pd-hand { pointer-events: none; z-index: 6; overflow: visible; filter: drop-shadow(0 3px 3px rgba(30, 41, 68, .3)); }
    #game-paint-drop .pd-blob { width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 50%; box-shadow: 0 0 0 3px #2A3350; z-index: 7; pointer-events: none; }
    #game-paint-drop .pd-sizes .size { padding: 4px 8px; }
    #game-paint-drop .pd-sizes .size span { display: none; }
    @media (max-width: 600px) { #game-paint-drop .pd-sizes { gap: 4px; flex-wrap: nowrap; } #game-paint-drop .pd-sizes .size { padding: 3px 5px; } }
  `,
  sounds: SOUNDS,
  build,
  show() {
    G.open = true;
    const lv = levelOf();
    if (G.level !== lv || !G.pz) {
      G.won = false;
      const p = progress()[lv];
      setup(lv, p && p.i, p && p.parts);
      startWords();
    } else layout();
    renderSizes2();
    idle();
  },
  hide() {
    if (!G) return;
    if (G.drag) cancelDrag();
    if (G.level && G.won && G.done.el.hidden) {
      // the paint was on its way to the picture: it counts, and coming back opens the next puzzle
      G.idx = (G.idx + 1) % PUZZLES[G.level].length;
      G.parts = [];
      G.pz = null;
    } else if (G.level && G.run && !G.won) {
      // drops in the middle of falling are dropped: coming back, they wait under their taps again
      G.run = null;
      G.potMood = {};
      G.potFill = {};
    }
    G.open = false;
    cancelAnimationFrame(G.raf);
    G.raf = 0;
    G.timers.forEach(clearTimeout);
    G.timers = [];
    clearTimeout(G.hintT);
    hideHand();
    G.el.stage.querySelectorAll('.pd-blob').forEach((b) => b.remove());
    if (G.level) { if (G.done.el.hidden) saveProgress(); } else { if (G.run) G.run.drops = []; saveFree(); }
  },
  layout,
});
