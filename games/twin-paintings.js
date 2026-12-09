// games/twin-paintings.js: Twin Paintings, spot the difference. Two copies of one of her paintings (or an easy picture,
// painted), side by side, or one above the other when the iPad is upright. A few things differ: a thing painted with
// another of the picture's colours, a thing gone, a detail gone, a sticker added, taken off or swapped. A difference
// tapped on either copy gets a ring of paint on both. On a small screen the copies take turns, and a big button flips
// between them. In the memory mode one copy shows for as long as she likes to look; she taps the eye, it turns over and
// comes back with one to three things changed, and she taps what changed. Faces and skin never change.
const store = gameStore('twin-paintings');

// About ages 4, 5 and 6+. part: a thing's share of the sheet (smallest and largest, in %) and its narrowest side; deco: a
// detail's size (smallest and largest); stick: a sticker's longer side; base: stickers the same on both copies. Sizes are
// in sheet units: the sheet is 100 x 100. At 6+ the pictures are busier, and the colours change more softly.
const LEVELS = [
  { n: 4, shown: '4', need: 2, part: [2.5, 32, 9], deco: [9, 34], stick: 25, base: 1 },
  { n: 5, shown: '5', need: 3, part: [1.1, 18, 5.5], deco: [4.5, 26], stick: 19, base: 2 },
  { n: 6, shown: '6+', need: 6, part: [0.35, 4.5, 3], deco: [2.6, 13], stick: 12, base: 2, soft: true },
];
// The memory mode at the same ages: one, two or three changes to find, which is about as much as she can hold in mind,
// and bigger ones.
const MEMORY = [
  { n: 4, shown: '4', need: 1, part: [2.5, 32, 9], deco: [9, 34], stick: 25, base: 1 },
  { n: 5, shown: '5', need: 2, part: [1.8, 24, 7], deco: [6, 30], stick: 21, base: 1 },
  { n: 6, shown: '6+', need: 3, part: [1.1, 18, 5.5], deco: [4.5, 26], stick: 18, base: 2 },
];
const MODES = [{ n: 0, shown: '​' }, { n: 1, shown: '​' }];   // 0: two copies, 1: memory
// Which pictures suit a round, by picture level (1 to 6): her own finished paintings within mine first, then any within
// pool. Busier pictures at 6+; simple ones to remember.
const PICK = {
  twin: { 4: { mine: [1, 6], pool: [1, 2] }, 5: { mine: [1, 6], pool: [1, 2] }, 6: { mine: [3, 6], pool: [3, 4] } },
  memory: { 4: { mine: [1, 2], pool: [1, 2] }, 5: { mine: [1, 3], pool: [1, 2] }, 6: { mine: [1, 4], pool: [2, 3] } },
};
const RINGS = ['#EF3E5C', '#2F9BD6', '#57C15A', '#FF8A33', '#8E5CE6', '#F2B705', '#FF5FA2'];
const COUNT = {
  en: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'],
  pt: ['Uma', 'Duas', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito'],
};
const WORDS = {
  find: (n) => (n === 1 ? { en: 'Find the difference!', pt: 'Encontra a diferença!' }
    : { en: `Find ${COUNT.en[n - 1].toLowerCase()} differences!`, pt: `Encontra ${COUNT.pt[n - 1].toLowerCase()} diferenças!` }),
  first: { en: 'Tap what is different!', pt: 'Toca no que é diferente!' },
  count: (n) => ({ en: COUNT.en[n - 1] + '!', pt: COUNT.pt[n - 1] + '!' }),
  done: (n) => (n === 1 ? { en: 'You found it!', pt: 'Encontraste!' } : { en: 'You found them all!', pt: 'Encontraste todas!' }),
  look: { en: 'Look carefully at the painting!', pt: 'Olha bem para a pintura!' },
  lookFirst: { en: 'Look carefully at the painting! Then tap the eye.', pt: 'Olha bem para a pintura! Depois toca no olho.' },
  changed: (n) => (n === 1 ? { en: 'Something changed! What is it?', pt: 'Uma coisa mudou! Qual foi?' }
    : { en: `${COUNT.en[n - 1]} things changed! Find them!`, pt: `Mudaram ${COUNT.pt[n - 1].toLowerCase()} coisas! Encontra-as!` }),
  loading: { en: 'Getting the picture ready…', pt: 'A preparar a pintura…' },
  flip: { en: 'Show the other copy', pt: 'Mostrar a outra cópia' },
  ready: { en: 'I have looked: hide the painting', pt: 'Já olhei: esconder a pintura' },
  copies: { en: 'Two copies of a painting', pt: 'Duas cópias de uma pintura' },
  modes: [
    { en: 'Two copies side by side', pt: 'Duas cópias lado a lado' },
    { en: 'Remember the painting, then spot what changed', pt: 'Lembra-te da pintura e depois encontra o que mudou' },
  ],
  level: [
    { en: 'Age 4: two big changes', pt: '4 anos: duas mudanças grandes' },
    { en: 'Age 5: three to five changes', pt: '5 anos: três a cinco mudanças' },
    { en: 'Age 6 and up: six or seven small changes, on busier paintings', pt: '6 anos ou mais: seis ou sete mudanças pequenas, em pinturas com mais coisas' },
  ],
  memoLevel: [
    { en: 'Age 4: one change to remember', pt: '4 anos: uma mudança para lembrar' },
    { en: 'Age 5: two changes to remember', pt: '5 anos: duas mudanças para lembrar' },
    { en: 'Age 6 and up: three changes to remember', pt: '6 anos ou mais: três mudanças para lembrar' },
  ],
};

// A small seeded random number generator (mulberry32): a round is its picture, its level, its mode and its seed.
const seeded = (s) => () => {
  s = (s + 0x6D2B79F5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const newSeed = () => (Math.random() * 2147483647) | 0;
// How different two colours look, roughly as the eye sees it ("redmean").
const cdist = (a, b) => {
  const r = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return Math.sqrt((2 + r / 256) * dr * dr + 4 * dg * dg + (2 + (255 - r) / 256) * db * db);
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let G = null;  // the screen and what's on it
let R = null;  // the round being played

/* ---------- what a picture is made of ---------- */

// The picture's parts: sections of one colour that touch, like a petal or a hat, with their size, their neighbours'
// colours and how much of their edge each colour shares; and, for each section, the part it belongs to.
function partsOf(p) {
  const g = p.g, L = g.L, n = g.n, reg = g.reg, col = g.color, N = L * L, U = L / 100;
  const up = new Int32Array(n);
  for (let r = 0; r < n; r++) up[r] = r;
  const find = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) up[a] = b; };
  for (let i = 0; i < N; i++) {
    const r = reg[i];
    if (i % L < L - 1 && reg[i + 1] !== r && col[reg[i + 1]] === col[r]) join(r, reg[i + 1]);
    if (i < N - L && reg[i + L] !== r && col[reg[i + L]] === col[r]) join(r, reg[i + L]);
  }
  const idx = new Int32Array(n).fill(-1), parts = [];
  for (let r = 0; r < n; r++) {
    const k = find(r);
    if (idx[k] < 0) { idx[k] = parts.length; parts.push({ c: col[r], regions: [], area: 0, x0: L, y0: L, x1: -1, y1: -1, nb: new Set(), touch: new Map(), rim: 0 }); }
    idx[r] = idx[k];
    parts[idx[r]].regions.push(r);
  }
  for (let i = 0; i < N; i++) {
    const a = idx[reg[i]], P = parts[a], x = i % L, y = (i / L) | 0;
    P.area++;
    if (x < P.x0) P.x0 = x;
    if (x > P.x1) P.x1 = x;
    if (y < P.y0) P.y0 = y;
    if (y > P.y1) P.y1 = y;
    for (const j of [x < L - 1 ? i + 1 : -1, i < N - L ? i + L : -1]) {
      if (j < 0) continue;
      const b = idx[reg[j]];
      if (b === a) continue;
      const Q = parts[b];
      P.nb.add(Q.c);
      Q.nb.add(P.c);
      P.touch.set(Q.c, (P.touch.get(Q.c) || 0) + 1);
      Q.touch.set(P.c, (Q.touch.get(P.c) || 0) + 1);
      P.rim++;
      Q.rim++;
    }
  }
  return {
    idx,
    parts: parts.map((P, i) => ({
      ...P, i, share: (P.area / N) * 100, w: (P.x1 - P.x0 + 1) / U, h: (P.y1 - P.y0 + 1) / U,
      x: (P.x0 + P.x1 + 1) / 2 / U, y: (P.y0 + P.y1 + 1) / 2 / U,
      // how many sides of the sheet it touches: two or more, and it's the background (the sky, the grass)
      edges: (P.x0 === 0) + (P.y0 === 0) + (P.x1 === L - 1) + (P.y1 === L - 1),
      cells: 0, own: [], ownCells: 0, thing: false, guard: false, skinish: false, under: -1,
    })),
  };
}

// The faces. Eyes are dark round details, with a shine or in a level pair of the same size, or short dark arcs in a level
// pair (closed eyes). A face is the round patch from the eyes down to the mouth: { x, y, r }, in sheet units.
function facesOf(p) {
  const eyes = [], shines = [];
  p.deco.forEach((s) => {
    let b, c;
    try { b = artBounds([{ deco: [s] }]); c = lum(hexRgb(s.c)); } catch (e) { return; }
    if (!b.every(Number.isFinite)) return;
    const w = b[2] - b[0], h = b[3] - b[1], x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2;
    if (!s.l && c > 0.5) shines.push({ x, y, w });
    if (c > 0.08 || Math.max(w, h) > 12 || Math.min(w, h) < 0.7) return;
    if ((s.e || s.o) && !s.l) eyes.push({ x, y, s: Math.max(w, h), arc: false });
    else if (s.l && s.l.length >= 6 && Math.max(w, h) <= 7) eyes.push({ x, y, s: Math.max(w, h), arc: true });
  });
  const faces = [], used = new Set();
  eyes.forEach((a, i) => {
    if (used.has(i)) return;
    let best = -1, bd = Infinity;
    eyes.forEach((b, k) => {
      if (k === i || used.has(k) || a.arc !== b.arc) return;
      const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
      if (Math.max(a.s, b.s) > 1.35 * Math.min(a.s, b.s) || dy > Math.max(0.8, dx * 0.45) || dx < a.s * 1.05 || dx > a.s * 5.5 + 3) return;
      const d = Math.hypot(dx, dy);
      if (d < bd) { bd = d; best = k; }
    });
    if (best < 0) return;
    used.add(i);
    used.add(best);
    const b = eyes[best];
    faces.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + bd * 0.3, r: Math.max(bd, Math.max(a.s, b.s) * 2.2) });
  });
  // one eye, seen from the side, with its shine (a fish, a duck)
  eyes.forEach((a, i) => {
    if (used.has(i) || a.arc || !shines.some((q) => Math.abs(q.x - a.x) < a.s / 2 && Math.abs(q.y - a.y) < a.s / 2 && q.w < a.s)) return;
    faces.push({ x: a.x, y: a.y, r: a.s * 2.2 });
  });
  return faces;
}

// Worked out once for each picture, as it's the same every round. Which parts are whole things a child would name (a hat,
// a door, a flower), rather than a slice of a shaded shape or what's left of a background; which belong to a face or to
// skin, and so never change; what's behind each thing, for when it's gone; and which details must stay.
function study(p) {
  if (G.study && G.study.p === p && G.study.g === p.g) return G.study;
  const g = p.g, L = g.L, U = L / 100, sh = p.shapes, n = sh.length, GRID = 200;
  const { parts, idx } = partsOf(p);
  const partAt = (x, y) => parts[idx[g.reg[clamp(Math.floor(y * U), 0, L - 1) * L + clamp(Math.floor(x * U), 0, L - 1)]]];
  // which shape is on top at each point of a grid two to a unit: a part made of shapes that all show in it, and mostly
  // show, is a whole thing
  sh.forEach(prepShape);
  const rows = Array.from({ length: GRID }, () => []);
  for (let k = n - 1; k >= 0; k--) {
    const b = sh[k].bb;
    for (let gy = Math.max(0, Math.floor(b[1] * 2)); gy <= Math.min(GRID - 1, Math.floor(b[3] * 2)); gy++) rows[gy].push(k);
  }
  const seen = new Int32Array(n), mine = new Map();
  for (let gy = 0; gy < GRID; gy++) for (let gx = 0; gx < GRID; gx++) {
    const x = (gx + 0.5) / 2, y = (gy + 0.5) / 2, P = partAt(x, y);
    let top = -1;
    for (const k of rows[gy]) if (contains(sh[k], x, y)) { top = k; break; }
    P.cells++;
    if (top < 0) continue;
    seen[top]++;
    const key = P.i * n + top;
    mine.set(key, (mine.get(key) || 0) + 1);
  }
  for (const [key, c] of mine) {
    const P = parts[Math.floor(key / n)], k = key % n;
    if (!sh[k].band && c >= 0.8 * seen[k]) { P.own.push(k); P.ownCells += c; }
  }
  const fullArea = (s) => {
    let f = 0;
    const b = s.bb;
    for (let gy = Math.max(0, Math.floor(b[1] * 2)); gy <= Math.min(GRID - 1, Math.ceil(b[3] * 2)); gy++)
      for (let gx = Math.max(0, Math.floor(b[0] * 2)); gx <= Math.min(GRID - 1, Math.ceil(b[2] * 2)); gx++) if (contains(s, (gx + 0.5) / 2, (gy + 0.5) / 2)) f++;
    return f;
  };
  parts.forEach((P) => {
    if (!P.cells || P.ownCells < 0.85 * P.cells) return;
    const full = P.own.reduce((t, k) => t + fullArea(sh[k]), 0), shows = P.own.reduce((t, k) => t + seen[k], 0);
    P.thing = full > 0 && shows >= 0.45 * full;
  });
  // a face: the part that fills most of it, and the parts that sit mostly inside it (cheeks, a nose, the whites of the
  // eyes); everything in the colour of the face or of a big part of it (a muzzle) is skin or fur
  const faces = facesOf(p), skin = new Set();
  faces.forEach((f) => {
    const inside = new Map();
    let all = 0;
    for (let y = Math.max(0.25, f.y - f.r); y < Math.min(100, f.y + f.r); y += 0.5) for (let x = Math.max(0.25, f.x - f.r); x < Math.min(100, f.x + f.r); x += 0.5) {
      if (Math.hypot(x - f.x, y - f.y) > f.r) continue;
      const P = partAt(x, y);
      inside.set(P, (inside.get(P) || 0) + 1);
      all++;
    }
    let most = null, mn = 0;
    for (const [P, c] of inside) {
      if (c > mn) { mn = c; most = P; }
      if (c < 0.35 * P.cells) continue;
      P.guard = true;
      if (c >= 0.15 * all && !P.edges) skin.add(P.c);
    }
    if (most) { most.guard = true; skin.add(most.c); }
  });
  // anything in the colour of skin, or close to it, stays as it is too (a sticker may cover it, if it's not a face)
  const skinRgb = [...skin].map((c) => p.rgb[c]), skinLike = (c) => skinRgb.some((s) => cdist(s, c) < 60);
  parts.forEach((P) => { P.guard = P.guard || skin.has(P.c); P.skinish = P.guard || skinLike(p.rgb[P.c]); });
  // the colours of the backgrounds (the sky, the sea): a thing painted in one would look like a hole
  const backRgb = parts.filter((P) => P.edges >= 2 && P.share >= 5).map((P) => p.rgb[P.c]);
  const backLike = (c) => backRgb.some((s) => cdist(s, c) < 45);
  // what's behind a thing: the shape under it, if it's one plain colour all round, not skin, and what the thing mostly
  // touches (a cloud in the sky, a window in a wall; not boots under a coat, nor a crown with a jewel on it)
  parts.forEach((P) => {
    if (!P.thing || P.skinish) return;
    const own = new Set(P.own), tally = new Map();
    let all = 0;
    for (let gy = Math.floor(P.y0 * 2 / U); gy <= Math.min(GRID - 1, Math.ceil((P.y1 + 1) * 2 / U)); gy++) for (let gx = Math.floor(P.x0 * 2 / U); gx <= Math.min(GRID - 1, Math.ceil((P.x1 + 1) * 2 / U)); gx++) {
      const x = (gx + 0.5) / 2, y = (gy + 0.5) / 2;
      if (partAt(x, y) !== P) continue;
      let under = -1;
      for (const k of rows[gy]) if (!own.has(k) && contains(sh[k], x, y)) { under = colorAt(sh[k], x, y); break; }
      tally.set(under, (tally.get(under) || 0) + 1);
      all++;
    }
    for (const [c, t] of tally) if (c >= 0 && c !== P.c && t >= 0.92 * all && (P.touch.get(c) || 0) >= 0.85 * P.rim && !skinLike(p.rgb[c])) P.under = c;
  });
  // details that stay: on or near a face (eyes, a mouth, whiskers), or on skin even in part
  const boxes = p.deco.map((s) => { try { const b = artBounds([{ deco: [s] }]); return b.every(Number.isFinite) ? b : null; } catch (e) { return null; } });
  const decoPart = boxes.map((b) => (b ? partAt((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) : null));
  const onSkin = (s, b) => {
    const d = { ...s };
    prepShape(d);
    for (let y = b[1]; y <= b[3]; y += Math.max(0.25, (b[3] - b[1]) / 8)) for (let x = b[0]; x <= b[2]; x += Math.max(0.25, (b[2] - b[0]) / 8)) if (contains(d, x, y) && partAt(x, y).skinish) return true;
    return false;
  };
  const keepDeco = new Set();
  boxes.forEach((b, j) => {
    if (b && !faces.some((f) => Math.hypot((b[0] + b[2]) / 2 - f.x, (b[1] + b[3]) / 2 - f.y) < f.r * 1.35) && !onSkin(p.deco[j], b)) return;
    keepDeco.add(j);
  });
  // whether a sticker of radius r at x, y would cover any face, skin, or a detail that stays
  const clear = (x, y, r) => {
    for (const j of keepDeco) { const b = boxes[j]; if (b && x + r > b[0] && x - r < b[2] && y + r > b[1] && y - r < b[3]) return false; }
    for (let dy = -r; dy <= r; dy += r / 4) for (let dx = -r; dx <= r; dx += r / 4) {
      if (dx * dx + dy * dy > r * r || x + dx < 0 || y + dy < 0 || x + dx >= 100 || y + dy >= 100) continue;
      if (partAt(x + dx, y + dy).guard) return false;
    }
    return true;
  };
  return G.study = { p, g, parts, faces, skinLike, backLike, decoPart, keepDeco, clear, sides: null };
}

// The details drawn on top (eyes, whiskers, buttons), gathered into the groups that touch, like an eye and its shine.
function decoGroups(p) {
  const bx = p.deco.map((s) => { try { return artBounds([{ deco: [s] }]); } catch (e) { return null; } });
  const up = bx.map((_, i) => i), find = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; };
  const near = (a, b) => a && b && a[0] - 0.8 < b[2] && b[0] - 0.8 < a[2] && a[1] - 0.8 < b[3] && b[1] - 0.8 < a[3];
  for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) if (near(bx[i], bx[j])) { const a = find(i), b = find(j); if (a !== b) up[a] = b; }
  const groups = new Map();
  bx.forEach((b, i) => {
    if (!b || !b.every(Number.isFinite)) return;
    const k = find(i);
    let gr = groups.get(k);
    if (!gr) groups.set(k, gr = { items: [], x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, main: i, mainA: -1 });
    gr.items.push(i);
    gr.x0 = Math.min(gr.x0, b[0]); gr.y0 = Math.min(gr.y0, b[1]); gr.x1 = Math.max(gr.x1, b[2]); gr.y1 = Math.max(gr.y1, b[3]);
    const area = (b[2] - b[0]) * (b[3] - b[1]);
    if (area > gr.mainA) { gr.mainA = area; gr.main = i; }
  });
  return [...groups.values()].map((gr) => ({ ...gr, size: Math.max(gr.x1 - gr.x0, gr.y1 - gr.y0), x: (gr.x0 + gr.x1) / 2, y: (gr.y0 + gr.y1) / 2 }));
}

// The colour under a point of the sheet.
function colourAt(p, x, y) {
  const g = p.g, L = g.L, U = L / 100, i = clamp(Math.floor(y * U), 0, L - 1) * L + clamp(Math.floor(x * U), 0, L - 1);
  return p.rgb[g.color[g.reg[i]]];
}

/* ---------- the changes ---------- */

// The round's changes, from its seed: what differs (diffs, each with the ring that marks it), and what each copy shows.
// In the memory mode copy 0 is the painting before it hides, and copy 1 after.
function plan(p, level, seed, mode) {
  const memo = mode === 'memory', list = memo ? MEMORY : LEVELS, lv = list.find((x) => x.n === level) || list[0];
  const rnd = seeded(seed), pick = (a) => a[(rnd() * a.length) | 0];
  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const S = study(p);
  const taken = [];  // rings already used: nothing else goes there
  const free = (x, y, r) => taken.every((q) => Math.hypot(q.x - x, q.y - y) >= (q.r + r) * 0.85);
  const diffs = [], over = [new Map(), new Map()], off = [new Set(), new Set()], sticks = [[], []], gone = [new Set(), new Set()];
  const side = () => (rnd() < 0.5 ? 0 : 1);
  const add = (d) => { diffs.push(d); taken.push(d); return true; };
  const ringOf = (P) => {
    const lo = level === 4 ? 9 : 6, big = Math.max(P.w, P.h) * 0.55 + 2.5;
    const rx = Math.max(lo, P.w * 0.55 + 2.5, big * 0.6), ry = Math.max(lo, P.h * 0.55 + 2.5, big * 0.6);
    return { x: P.x, y: P.y, rx, ry, r: Math.max(rx, ry) };
  };
  // what may change, for sizes q: whole things (never a face, skin or the background), and details away from faces
  let C;
  const choices = (q) => {
    const fits = (P) => P.thing && !P.skinish && P.edges < 2 && P.share >= q.part[0] && P.share <= q.part[1] && Math.min(P.w, P.h) >= q.part[2];
    const parts = mix(S.parts.filter(fits)), things = mix(S.parts.filter((P) => fits(P) && P.under >= 0));
    if (level === 4) { parts.sort((a, b) => b.area - a.area).splice(6); things.sort((a, b) => b.area - a.area).splice(6); }
    const groups = mix(decoGroups(p).filter((gr) => gr.size >= q.deco[0] && gr.size <= q.deco[1] && !gr.items.some((j) => S.keepDeco.has(j))));
    return { parts, things, groups, stick: q.stick };
  };
  C = choices(lv);

  // a thing painted with another of the picture's colours: one that looks clearly different, in lightness too; never a
  // skin colour, the background's, or the colour of something it touches (it would melt into it); at 6+ a softer change
  const newColour = (P) => {
    const c0 = p.rgb[P.c];
    const opts = p.rgb.map((c, j) => ({ j, q: j === P.c || P.nb.has(j) || S.skinLike(c) || S.backLike(c) ? -1 : cdist(c0, c) + 280 * Math.abs(lum(c0) - lum(c)) }))
      .filter((o) => o.q >= 170);
    if (!opts.length) return null;
    if (lv.soft) {
      const soft = opts.filter((o) => o.q <= 330);
      return p.colors[(soft.length ? pick(soft) : opts.sort((a, b) => a.q - b.q)[0]).j];
    }
    return p.colors[pick(opts.sort((a, b) => b.q - a.q).slice(0, 3)).j];
  };
  const tryPart = () => {
    while (C.parts.length) {
      const P = C.parts.shift(), ring = ringOf(P);
      if (!free(P.x, P.y, ring.r)) continue;
      const hex = newColour(P);
      if (!hex) continue;
      const k = side();
      P.regions.forEach((q) => over[k].set(q, hex));
      return add({ t: 'part', k, ...ring, set: new Set(P.regions) });
    }
    return false;
  };
  // a thing gone: painted over with what's behind it, with its outline and its details
  const tryGone = () => {
    while (C.things.length) {
      const P = C.things.shift(), ring = ringOf(P);
      if (!free(P.x, P.y, ring.r)) continue;
      const k = memo ? 1 : side(), hex = p.colors[P.under];
      P.regions.forEach((q) => { over[k].set(q, hex); gone[k].add(q); });
      S.decoPart.forEach((Q, j) => { if (Q === P) off[k].add(j); });
      return add({ t: 'gone', k, ...ring, set: new Set(P.regions) });
    }
    return false;
  };
  // a detail gone: big enough to notice, and in a colour that stands out from what's under it
  const tryDeco = () => {
    while (C.groups.length) {
      const gr = C.groups.shift(), r = Math.max(5.5, gr.size * 0.6 + 2.5), rx = Math.max(5.5, r * 0.6, (gr.x1 - gr.x0) * 0.6 + 2.5), ry = Math.max(5.5, r * 0.6, (gr.y1 - gr.y0) * 0.6 + 2.5);
      if (!free(gr.x, gr.y, r)) continue;
      let c;
      try { c = hexRgb(p.deco[gr.main].c); } catch (e) { continue; }
      if (cdist(c, colourAt(p, gr.x, gr.y)) < 110) continue;
      const k = side();
      gr.items.forEach((j) => off[k].add(j));
      return add({ t: 'deco', k, x: gr.x, y: gr.y, r, rx, ry });
    }
    return false;
  };
  // stickers: put on one copy only, or swapped for another on one copy; never over a face or skin
  const ids = mix([...STICKS.keys()]);
  const spot = (s) => {
    const r = s * 0.6;
    let best = null, bq = -Infinity;
    for (let t = 0; t < 60; t++) {
      const x = r * 0.75 + rnd() * (100 - r * 1.5), y = r * 0.75 + rnd() * (100 - r * 1.5);
      if (!S.clear(x, y, s * 0.62 + 2)) continue;
      let q = 200;
      taken.forEach((o) => { q = Math.min(q, Math.hypot(o.x - x, o.y - y) - (o.r + r) * 0.85); });
      if (q > bq) { bq = q; best = { x, y, r }; }
    }
    return best && bq >= 0 ? best : null;
  };
  const sticker = (s, at) => ({ id: ids.pop(), x: at.x, y: at.y, s, rot: Math.round((rnd() - 0.5) * 30), f: rnd() < 0.3 });
  const tryStick = (swap) => {
    const s = C.stick * (0.9 + rnd() * 0.2), at = spot(s);
    if (!at || ids.length < 2) return false;
    const k = side(), a = sticker(s, at);
    sticks[k].push(a);
    if (swap) sticks[1 - k].push({ ...a, id: ids.pop() });
    return add({ t: swap ? 'swap' : 'add', k, x: at.x, y: at.y, r: at.r });
  };
  const TRY = { part: tryPart, gone: tryGone, deco: tryDeco, add: () => tryStick(false), swap: () => tryStick(true) };
  const NEXT = { part: ['gone', 'deco', 'add'], gone: ['part', 'deco', 'add'], deco: ['part', 'gone', 'add'], add: [], swap: ['add'] };

  let want;
  if (memo) want = mix(level === 4 ? ['part', 'gone', 'add'] : level === 5 ? ['part', 'gone', 'add', 'deco'] : ['part', 'gone', 'add', 'swap', 'deco']).slice(0, lv.need);
  else if (level === 4) want = pick([['part', 'add'], ['part', 'add'], ['part', 'part'], ['part', 'deco'], ['deco', 'add'], ['gone', 'add'], ['part', 'gone']]);
  else if (level === 5) want = ['swap', 'part', ...mix(['deco', 'part', 'add', 'gone']), 'deco'].slice(0, pick([3, 4, 4, 5]));
  else want = ['swap', 'add', 'part', 'gone', 'part', 'deco', 'deco', 'part'].slice(0, pick([6, 7]));
  // the things and details have their places; the stickers find room around them
  const order = (t) => (t === 'add' || t === 'swap' ? 1 : 0);
  want.sort((a, b) => order(a) - order(b)).forEach((t) => { if (!TRY[t]()) NEXT[t].some((u) => TRY[u]()); });
  // a picture with little to change (a face that fills it): smaller things and stickers will do
  if (diffs.length < lv.need) {
    C = choices({ part: [0.35, Math.max(lv.part[1], 18), 3], deco: [2.6, 34], stick: lv.stick * 0.75 });
    for (const t of ['part', 'gone', 'add', 'deco', 'part', 'add', 'gone', 'add']) if (diffs.length < lv.need) TRY[t]();
    C.stick = lv.stick * 0.5;
    for (let i = 0; i < 4 && diffs.length < lv.need; i++) TRY.add();
  }
  // a sticker or two the same on both copies, to make the swaps fair
  for (let i = 0; i < lv.base; i++) {
    const s = lv.stick * (0.85 + rnd() * 0.2), at = spot(s);
    if (!at || !ids.length) break;
    const a = sticker(s, at);
    sticks[0].push(a);
    sticks[1].push(a);
    taken.push(at);
  }
  // each change's ring: a loop of paint, drawn by hand
  diffs.forEach((d, i) => {
    d.rx = d.rx || d.r;
    d.ry = d.ry || d.r;
    d.ring = ringPath(d.x, d.y, d.rx, d.ry, seeded(seed + 7919 * (i + 1)));
    d.colour = RINGS[(i + (seed % 3)) % RINGS.length];
  });
  return { diffs, over, off, sticks, gone };
}

// A loop of paint round a spot, a little more than once round, a little tilted and wobbly, as a hand would draw it.
function ringPath(x, y, rx, ry, rnd) {
  const a0 = rnd() * Math.PI * 2, turn = 1.13, n = 56, sq = 0.92 + rnd() * 0.12, tilt = (rnd() - 0.5) * 0.3, ph = rnd() * 6;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + t * turn * 2 * Math.PI, grow = 1 + 0.045 * Math.sin(a * 3 + ph) + (t > 0.82 ? ((t - 0.82) / 0.18) * 0.13 : 0);
    const ex = rx * grow * Math.cos(a), ey = ry * grow * Math.sin(a) * sq;
    d += (i ? 'L' : 'M') + (x + ex * Math.cos(tilt) - ey * Math.sin(tilt)).toFixed(2) + ' ' + (y + ex * Math.sin(tilt) + ey * Math.cos(tilt)).toFixed(2);
  }
  return d;
}

/* ---------- drawing ---------- */

// One copy: the picture painted all over (with this copy's own colours), its outlines, its details (less the ones taken
// off this copy) and its stickers.
function drawCopy(k) {
  const sh = G.sheets[k], S = G.S, p = R.p, g = p.g, geo = geometry(p), u = S / g.L, U = g.L / 100;
  const c = fitCanvas(sh.cv, S, S), over = R.over[k], off = R.off[k];
  c.save();
  c.fillStyle = PAPER;
  c.fillRect(0, 0, S, S);
  c.scale(u, u);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 0.6;
  for (let r = 0; r < g.n; r++) {
    c.fillStyle = c.strokeStyle = over.get(r) || p.colors[g.color[r]];
    c.fill(geo.regions[r], 'evenodd');
    c.stroke(geo.regions[r]);
  }
  c.strokeStyle = LINE;
  c.lineWidth = Math.max(1.4, Math.min(2.6, S / 290)) / u;
  c.stroke(R.gone[k].size ? outlines(k) : geo.bold);
  c.scale(U, U);
  geo.deco.forEach((d, j) => {
    if (off.has(j)) return;
    c.save();
    if (d.clip) c.clip(d.clip);
    if (d.w) { c.strokeStyle = d.c; c.lineWidth = d.w; c.stroke(d.path); } else { c.fillStyle = d.c; c.fill(d.path); }
    c.restore();
  });
  c.restore();
  R.sticks[k].forEach((st) => drawSticker(c, st, S));
}
// The outlines of copy k without the ones round a thing that's gone: where both sides are now the same colour.
function outlines(k) {
  const p = R.p, g = p.g, geo = geometry(p), S = study(p), over = R.over[k], gone = R.gone[k];
  if (!S.sides) {
    S.sides = new Int32Array(geo.chains.length * 2).fill(-1);
    geo.edges.forEach((list, r) => list.forEach((ci) => { S.sides[ci * 2 + (S.sides[ci * 2] < 0 ? 0 : 1)] = r; }));
  }
  const colour = (r) => (r < 0 ? '' : over.get(r) || p.colors[g.color[r]]), path = new Path2D();
  geo.chains.forEach((ch, ci) => {
    if (ch.kind !== 2) return;
    const a = S.sides[ci * 2], b = S.sides[ci * 2 + 1];
    if ((gone.has(a) || gone.has(b)) && colour(a) === colour(b)) return;
    addPts(path, ch.pts, ch.closed);
  });
  return path;
}
// A sticker stuck on a copy, with its white edge and a soft shadow.
function drawSticker(c, st, S) {
  const a = STICKS.get(st.id);
  if (!a) return;
  const d = stickerDims(a), Lp = (st.s * S) / 100, w = d.w >= d.h ? Lp : (Lp * d.w) / d.h, h = d.h >= d.w ? Lp : (Lp * d.h) / d.w;
  const tmp = document.createElement('canvas'), dpr = Math.min(3, window.devicePixelRatio || 1);
  paintSticker(tmp, a, w, h, st.f);
  c.save();
  c.translate((st.x * S) / 100, (st.y * S) / 100);
  c.rotate((st.rot * Math.PI) / 180);
  c.shadowColor = 'rgba(30,41,68,.32)';
  c.shadowBlur = 5 * dpr;
  c.shadowOffsetY = 2 * dpr;
  c.drawImage(tmp, -w / 2, -h / 2, w, h);
  c.restore();
  tmp.width = tmp.height = 0;
}
// The rings, one for each change, on both copies; hidden until found.
function drawRings() {
  G.sheets.forEach((sh) => {
    sh.marks.innerHTML = R.diffs.map((d, i) => {
      const w = clamp(1.25 + Math.min(d.rx, d.ry) * 0.05, 1.4, 2.6);
      return `<g class="tp-ring${R.found.has(i) ? ' on' : ''}" data-i="${i}" data-t="${d.t}"><path class="o" d="${d.ring}" pathLength="100" stroke-width="${(w + 1.1).toFixed(2)}"/>` +
        `<path class="c" d="${d.ring}" pathLength="100" stroke="${d.colour}" stroke-width="${w.toFixed(2)}"/></g>`;
    }).join('');
  });
}
// One star for each change, filled in as they're found.
function drawPips() {
  const n = R && R.diffs ? R.diffs.length : 0;
  G.pips.innerHTML = Array.from({ length: n }, (_, i) => `<span class="tp-pip${R.found.size > i ? ' on' : ''}">${STAR}</span>`).join('');
  G.pips.hidden = !n || R.done;
}

/* ---------- laying out: two copies when they fit, else one at a time with a button to flip; one in the memory mode ---------- */

function layout() {
  if (!G || !G.shown) return;
  const st = G.el.stage, memo = !!R && R.mode === 'memory' && !R.done;
  // upright, the stars stand beside the copies instead of under them, so the copies can be bigger
  const beside = !!R && R.mode === 'twin' && !R.done && innerHeight > innerWidth * 1.1 && innerWidth >= 600;
  if (beside !== G.beside) {
    G.beside = beside;
    G.pips.classList.toggle('beside', beside);
    if (beside) st.append(G.pips); else G.el.tray.prepend(G.pips);
  }
  const W = st.clientWidth, H = st.clientHeight;
  if (W < 80 || H < 80) return;
  stopHand();
  const m = 10, pad = Math.round(clamp(Math.min(W, H) * 0.014, 6, 12)), gap = Math.round(clamp(Math.min(W, H) * 0.03, 12, 28));
  const sgap = beside ? 14 : gap, fd = memo ? 104 : 84, btn = memo ? 96 : 84, room = beside ? 2 * 62 : 0;
  const side = Math.min((W - 2 * m - gap) / 2, H - 2 * m) - 2 * pad;
  const stack = Math.min(W - 2 * m - room, (H - 2 * m - sgap) / 2) - 2 * pad;
  const wide = W >= H;
  const single = (wide ? Math.min(W - 2 * m - fd - gap, H - 2 * m) : Math.min(W - 2 * m, H - 2 * m - fd - gap)) - 2 * pad;
  const pair = Math.max(side, stack);
  G.view = memo ? 'memo' : pair < 280 && single >= pair * 1.25 ? 'single' : 'pair';
  const S = Math.floor(Math.min(G.view === 'memo' ? 900 : 760, G.view === 'pair' ? pair : single)), B = S + 2 * pad;
  let at;
  if (G.view === 'pair' && side >= stack) {
    const x0 = Math.round((W - 2 * B - gap) / 2), y0 = Math.round((H - B) / 2);
    at = [[x0, y0], [x0 + B + gap, y0]];
  } else if (G.view === 'pair') {
    // the copies and the stars beside them, centred together
    const x0 = Math.round((W - B - room / 2) / 2), y0 = Math.round((H - 2 * B - sgap) / 2);
    at = [[x0, y0], [x0, y0 + B + sgap]];
    if (beside) G.pips.style.translate = `${x0 + B + room / 4}px ${Math.round(H / 2)}px`;
  } else {
    const x0 = Math.round(wide ? (W - B - gap - fd) / 2 : (W - B) / 2), y0 = Math.round(wide ? (H - B) / 2 : (H - B - gap - fd) / 2);
    at = [[x0, y0], [x0, y0]];
    const b = G.view === 'memo' ? G.readyBtn : G.flip;
    b.style.translate = wide ? `${x0 + B + gap + Math.round((fd - btn) / 2)}px ${Math.round((H - btn) / 2)}px` : `${Math.round((W - btn) / 2)}px ${y0 + B + gap + Math.round((fd - btn) / 2)}px`;
  }
  G.flip.hidden = G.view !== 'single' || !R || !R.ready;
  G.readyBtn.hidden = G.view !== 'memo' || !R || !R.ready || R.phase !== 'look';
  G.sheets.forEach((sh, k) => {
    sh.w.style.setProperty('--pad', pad + 'px');
    sh.w.style.translate = `${at[k][0]}px ${at[k][1]}px`;
    for (const e of [sh.marks, sh.glow, sh.back]) e.style.width = e.style.height = S + 'px';
  });
  G.pad = pad;
  showSide();
  if (!R || !R.ready || !R.p.g) return;
  if (S !== G.S || G.dirty) {
    if (S !== G.S) clearHints();
    G.S = S;
    G.dirty = false;
    drawCopy(0);
    drawCopy(1);
  }
}
// Which copies show: both; the one she flipped to; or, in the memory mode, the painting before or after it hides.
function showSide() {
  const shows = (k) => (G.view === 'pair' ? true : G.view === 'memo' ? k === G.memoSide : k === G.side);
  G.sheets.forEach((sh, k) => sh.w.classList.toggle('away', !shows(k)));
  G.flip.querySelectorAll('.tp-dots i').forEach((d, k) => d.classList.toggle('on', k === G.side));
}
function flipCopies() {
  if (!G || G.view !== 'single' || !R || !R.ready) return;
  G.side ^= 1;
  sfx.flip(G.side === 1);
  showSide();
  if (!REDUCED) G.sheets[G.side].w.animate([{ transform: 'perspective(900px) rotateY(80deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  armHint();
}

/* ---------- the memory mode: look, it turns over, it comes back changed ---------- */

// A copy turned edge-on and back, as a card turns over: halfway, swap() changes what shows; then done().
function turnOver(swap, done) {
  stopTurn();
  if (REDUCED) { swap(); G.turnOff = setTimeout(done, 200); return; }
  const turn = (sh, a, b, easing) => sh.w.animate([{ transform: `perspective(900px) rotateY(${a}deg)` }, { transform: `perspective(900px) rotateY(${b}deg)` }], { duration: 210, easing, fill: 'forwards' });
  const first = turn(G.sheets[G.memoSide], 0, 90, 'ease-in');
  G.turn = first;
  first.onfinish = () => {
    swap();
    const back = turn(G.sheets[G.memoSide], -90, 0, 'ease-out');
    first.cancel();
    G.turn = back;
    back.onfinish = () => { back.cancel(); G.turn = null; done(); };
  };
}
function stopTurn() {
  clearTimeout(G.turnOff);
  clearTimeout(G.hold);
  if (G.turn) { G.turn.onfinish = null; G.turn.cancel(); G.turn = null; }
}
// She's done looking: the painting turns over, something changes while it's turned, and it turns back.
function hidePainting() {
  if (!R || !R.ready || R.done || R.mode !== 'memory' || R.phase !== 'look') return;
  R.phase = 'hide';
  G.el.stage.dataset.phase = 'hide';
  if (!store.get('taughtReady', false)) store.set('taughtReady', true);
  clearTimeout(G.timer);
  clearTimeout(G.demoTimer);
  stopHand();
  clearHints();
  hush();
  G.readyBtn.classList.remove('nudge');
  G.readyBtn.classList.add('shut');
  sfx.flip(false);
  turnOver(() => {
    G.memoSide = 1;
    G.sheets[1].back.hidden = false;
    showSide();
  }, () => {
    G.readyBtn.hidden = true;
    sfx.magic();
    G.hold = setTimeout(() => {
      sfx.flip(true);
      turnOver(() => { G.sheets[1].back.hidden = true; }, showChanged);
    }, 1100);
  });
}
// The painting is back, changed: now she finds what changed.
function showChanged() {
  if (!G.shown || !R || R.mode !== 'memory' || R.done) return;
  R.phase = 'spot';
  G.el.stage.dataset.phase = 'spot';
  say(WORDS.changed(R.diffs.length - R.found.size));
  clearTimeout(G.demoTimer);
  if (!store.get('taught', false) && !R.found.size) G.demoTimer = setTimeout(demo, 1800);
  armHint();
}
// While she looks: after a while the eye button gently pulses, and the first time a hand shows her to tap it.
function armLook() {
  clearTimeout(G.timer);
  if (!R || !R.ready || R.done || R.phase !== 'look' || !G.shown) return;
  const taught = store.get('taughtReady', false);
  G.timer = setTimeout(() => {
    nudgeReady();
    if (!taught) handTo(G.readyBtn);
    G.timer = setTimeout(nudgeReady, 20000);
  }, taught ? 12000 : 5000);
}
function nudgeReady() {
  if (!G.shown || !R || R.phase !== 'look' || REDUCED) return;
  G.readyBtn.classList.remove('nudge');
  void G.readyBtn.offsetWidth;
  G.readyBtn.classList.add('nudge');
}

/* ---------- playing ---------- */

const visibleSheets = () => G.sheets.filter((sh) => !sh.w.classList.contains('away'));
function onDown(e) {
  if (!R || !R.ready || R.done || e.target.closest('.tp-flip, .tp-ready') || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (R.mode === 'memory' && R.phase !== 'spot') {
    // while she's looking, a tap on the painting points her to the eye
    if (R.phase === 'look' && e.target.closest('.tp-sheet')) nudgeReady();
    return;
  }
  let k = -1, ux = 0, uy = 0;
  for (const sh of visibleSheets()) {
    const b = sh.cv.getBoundingClientRect();
    if (b.width && e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 14 && e.clientY < b.bottom + 14) {
      k = G.sheets.indexOf(sh);
      ux = ((e.clientX - b.left) / b.width) * 100;
      uy = ((e.clientY - b.top) / b.height) * 100;
      break;
    }
  }
  if (k < 0) return;
  e.preventDefault();
  G.idle = 0;
  armHint();
  const i = hitAt(ux, uy);
  if (i < 0) { tapMark(k, ux, uy); return; }
  found(i);
}
// The change at a point of the sheet: inside its ring, a little outside it, or on the thing it repainted.
function hitAt(ux, uy) {
  let best = -1, bq = Infinity;
  R.diffs.forEach((d, i) => {
    if (R.found.has(i)) return;
    let q = Math.hypot((ux - d.x) / (d.rx + 3), (uy - d.y) / (d.ry + 3));
    if (q > 1 && d.set && R.p.g) {
      const g = R.p.g, U = g.L / 100;
      for (const [dx, dy] of [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]]) {
        const x = clamp(Math.floor((ux + dx) * U), 0, g.L - 1), y = clamp(Math.floor((uy + dy) * U), 0, g.L - 1);
        if (d.set.has(g.reg[y * g.L + x])) { q = 0.999; break; }
      }
    }
    if (q <= 1 && q < bq) { bq = q; best = i; }
  });
  return best;
}
// A tap on nothing in particular: just a faint ripple, so she knows it was felt.
function tapMark(k, ux, uy) {
  const m = document.createElement('i');
  m.className = 'tp-tap';
  m.style.left = (G.pad + (ux * G.S) / 100).toFixed(1) + 'px';
  m.style.top = (G.pad + (uy * G.S) / 100).toFixed(1) + 'px';
  G.sheets[k].w.append(m);
  setTimeout(() => m.remove(), 600);
}
function found(i) {
  const d = R.diffs[i];
  R.found.add(i);
  if (!store.get('taught', false)) store.set('taught', true);
  save();
  stopHand();
  clearHints();
  G.sheets.forEach((sh) => {
    const ring = sh.marks.querySelector(`[data-i="${i}"]`);
    if (ring) ring.classList.add('on', 'fresh');
  });
  sfx.tpFound(R.found.size);
  visibleSheets().forEach((sh) => {
    const b = sh.cv.getBoundingClientRect();
    sparkle(b.left + (d.x / 100) * b.width, b.top + (d.y / 100) * b.height, [d.colour, ...SPARKS], 8, Math.max(40, (d.r / 100) * b.width));
  });
  const pip = G.pips.children[R.found.size - 1];
  if (pip) pip.classList.add('on');
  G.el.stage.dataset.found = R.found.size;
  if (R.found.size >= R.diffs.length) {
    R.done = true;
    save();
    clearTimeout(G.timer);
    G.finish = setTimeout(finish, 750);
  } else say(WORDS.count(R.found.size));
}
function finish() {
  if (!G || !G.shown || !R || !R.done) return;
  sfx.fanfare();
  confetti(R.p.colors);
  showDone(true);
  setTimeout(() => { if (G.shown && R && R.done) say(WORDS.done(R.diffs.length)); }, 500);
}
// The end: the well-done panel; in the memory mode the painting before it hid comes back beside the one after, both
// ringed, to see what changed.
function showDone(fresh) {
  G.pips.hidden = true;
  G.done.show(WORDS.done(R.diffs.length), fresh);
  G.el.stage.dataset.state = 'done';
  G.el.stage.dataset.phase = 'done';
  if (R.mode !== 'memory') return;
  G.readyBtn.hidden = true;
  layout();
  if (fresh && !REDUCED) G.sheets[0].w.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' });
}

/* ---------- hints: a ring of light where a change is, after a quiet spell; at first a hand shows what to do ---------- */

function armHint() {
  clearTimeout(G.timer);
  if (!R || !R.ready || R.done || !G.shown || (R.mode === 'memory' && R.phase !== 'spot')) return;
  G.timer = setTimeout(hint, G.idle ? 16000 : R.level === 4 ? 10000 : 13000);
}
function hint() {
  if (!G.shown || !R || !R.ready || R.done || (R.mode === 'memory' && R.phase !== 'spot')) return;
  const left = R.diffs.map((_, i) => i).filter((i) => !R.found.has(i));
  if (!left.length) return;
  const d = R.diffs[left[(Math.random() * left.length) | 0]];
  // older children get a broad glow first, near the change but not on it; the exact place comes the time after
  const soft = R.level > 4 && !G.idle;
  G.idle++;
  let x = d.x, y = d.y, r = Math.min(d.rx, d.ry) * 0.6 + Math.max(d.rx, d.ry) * 0.5 + 2;
  if (soft) {
    // a broad patch round it, kept inside the picture
    const a = Math.random() * Math.PI * 2;
    r = Math.min(30, d.r * 1.8 + 8);
    x = clamp(d.x + Math.cos(a) * d.r * 0.6, r, 100 - r);
    y = clamp(d.y + Math.sin(a) * d.r * 0.6, r, 100 - r);
  }
  showHint(x, y, r, soft);
  sfx.tpHint();
  armHint();
}
function showHint(x, y, r, soft) {
  clearHints();
  G.sheets.forEach((sh) => {
    const h = document.createElement('i');
    h.className = 'tp-hint' + (soft ? ' soft' : '');
    const px = (v) => ((v * G.S) / 100).toFixed(1) + 'px';
    h.style.left = px(x - r);
    h.style.top = px(y - r);
    h.style.width = h.style.height = ((2 * r * G.S) / 100).toFixed(1) + 'px';
    sh.glow.append(h);
  });
  G.hintOff = setTimeout(clearHints, 3600);
}
function clearHints() {
  clearTimeout(G.hintOff);
  G.el.stage.querySelectorAll('.tp-hint').forEach((h) => h.remove());
}
// The first time: a hand glides to a change and taps it, and the change glows.
function demo() {
  if (!G.shown || !R || !R.ready || R.done || R.found.size || store.get('taught', false) || (R.mode === 'memory' && R.phase !== 'spot')) return;
  const i = R.diffs.findIndex((_, j) => !R.found.has(j));
  if (i < 0) return;
  const d = R.diffs[i], sh = G.sheets[G.view === 'single' ? G.side : G.view === 'memo' ? G.memoSide : d.k], b = sh.cv.getBoundingClientRect();
  showHint(d.x, d.y, Math.min(d.rx, d.ry) * 0.6 + Math.max(d.rx, d.ry) * 0.5 + 2, false);
  handTo(null, b.left + (d.x / 100) * b.width, b.top + (d.y / 100) * b.height);
}
// A hand glides to a button (or a point on the screen) and taps it twice.
function handTo(el, cx, cy) {
  if (!G.shown) return;
  stopHand();
  const stB = G.el.stage.getBoundingClientRect();
  if (el) { const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
  const tx = cx - stB.left, ty = cy - stB.top;
  const hand = G.hand, at = (x, y, s = 1) => `translate(${(x - 30).toFixed(1)}px, ${(y - 3).toFixed(1)}px) scale(${s})`;
  hand.hidden = false;
  if (REDUCED) { hand.style.transform = at(tx, ty); G.handOff = setTimeout(stopHand, 2600); return; }
  const fx = tx + (tx + 120 < G.el.stage.clientWidth ? 90 : -90), fy = Math.min(G.el.stage.clientHeight - 40, ty + 150);
  G.handAnim = hand.animate([
    { transform: at(fx, fy), opacity: 0 },
    { transform: at(fx, fy), opacity: 1, offset: 0.12 },
    { transform: at(tx, ty), opacity: 1, offset: 0.5 },
    { transform: at(tx, ty, 0.86), opacity: 1, offset: 0.6 },
    { transform: at(tx, ty), opacity: 1, offset: 0.7 },
    { transform: at(tx, ty, 0.86), opacity: 1, offset: 0.78 },
    { transform: at(tx, ty), opacity: 1, offset: 0.86 },
    { transform: at(tx, ty), opacity: 0 },
  ], { duration: 2600, easing: 'ease-in-out', fill: 'both' });
  G.handAnim.onfinish = stopHand;
}
function stopHand() {
  if (!G) return;
  clearTimeout(G.handOff);
  if (G.handAnim) { G.handAnim.onfinish = null; G.handAnim.cancel(); G.handAnim = null; }
  G.hand.hidden = true;
}

/* ---------- rounds ---------- */

const level = () => { const n = store.get('level', 4); return LEVELS.some((x) => x.n === n) ? n : 4; };
const mode = () => (store.get('mode', 'twin') === 'memory' ? 'memory' : 'twin');
const save = () => { if (R) store.set('round', { pic: R.p.id, level: R.level, mode: R.mode, seed: R.seed, found: [...R.found], done: R.done, pinned: R.pinned }); };
// A round saved before, if it can be played: anything missing or malformed means a new one.
function restore() {
  const s = store.get('round', null);
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.done === true) return null;
  const p = typeof s.pic === 'string' && PICS.find((q) => q.id === s.pic);
  if (!p || !LEVELS.some((x) => x.n === s.level) || !Number.isInteger(s.seed) || (s.mode || 'twin') !== mode()) return null;
  const found = Array.isArray(s.found) ? s.found.filter((i) => Number.isInteger(i) && i >= 0 && i < 12) : [];
  return { p, level: s.level, seed: s.seed, found, pinned: s.pinned === true };
}
// Whether a picture suits the level and mode: her own finished paintings within one range, the others within another.
function suits(p, lvl, md) {
  const want = PICK[md][lvl] || PICK.twin[4], [a, b] = isFinished(p) ? want.mine : want.pool;
  return p.level >= a && p.level <= b;
}
// Her own finished paintings first, then the pictures that suit, not the ones played lately.
function nextPicture(not, lvl = level(), md = mode()) {
  const raw = store.get('recent', []), recent = Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  const want = PICK[md][lvl] || PICK.twin[4], within = ([a, b]) => (p) => p.level >= a && p.level <= b;
  const mine = PICS.filter((p) => within(want.mine)(p) && isFinished(p)), pool = PICS.filter(within(want.pool));
  for (const list of [mine, pool, PICS.filter(within([1, 4]))]) {
    const fresh = list.filter((p) => p !== not && !recent.includes(p.id));
    if (fresh.length) return fresh[(Math.random() * fresh.length) | 0];
  }
  return pool.find((p) => p !== not) || PICS[0];
}
function startRound(p, lvl, md = mode(), { seed = newSeed(), found = [], fresh = true, pinned = false } = {}) {
  stopRound();
  R = { p, level: lvl, mode: md, seed, found: new Set(found), done: false, ready: false, diffs: null, fresh, pinned, phase: md === 'memory' ? 'look' : 'spot' };
  const raw = store.get('recent', []), recent = (Array.isArray(raw) ? raw : []).filter((x) => typeof x === 'string' && x !== p.id);
  store.set('recent', [p.id, ...recent].slice(0, 8));
  save();
  G.done.hide();
  G.pips.textContent = '';
  G.side = 0;
  G.memoSide = 0;
  G.idle = 0;
  G.el.stage.dataset.pic = p.id;
  G.el.stage.dataset.mode = md;
  G.el.stage.dataset.found = found.length;
  G.sheets.forEach((sh) => { sh.marks.textContent = ''; sh.back.hidden = true; });
  usePicture();
}
// Hold the round's picture while it's on screen; it's drawn once it's cut.
function usePicture() {
  const p = R.p;
  if (G.held === p && p.g) { ready(); return; }
  if (G.held !== p) {
    letGoPicture();
    G.held = p;
    const tok = G.tok = {};
    G.el.stage.dataset.state = 'loading';
    G.loading.hidden = !!p.g;
    G.sheets.forEach((sh) => { sh.w.hidden = true; });
    G.flip.hidden = G.readyBtn.hidden = true;
    hold(p).then(() => { if (G.tok === tok && G.shown && R && R.p === p) ready(); });
  }
}
function letGoPicture() {
  if (G.held) letGo(G.held);
  G.held = null;
  G.tok = null;
  G.study = null;
}
function ready() {
  if (!R.p.g) return;
  if (!R.diffs) {
    Object.assign(R, plan(R.p, R.level, R.seed, R.mode));
    R.found = new Set([...R.found].filter((i) => i < R.diffs.length));
    if (R.found.size >= R.diffs.length) R.found.clear();
  }
  R.ready = true;
  // in the memory mode a round always starts, and starts again after leaving, with a look at the painting
  if (R.mode === 'memory' && !R.done) { R.phase = 'look'; G.memoSide = 0; G.sheets[1].back.hidden = true; }
  G.readyBtn.classList.remove('shut', 'nudge');
  G.loading.hidden = true;
  G.sheets.forEach((sh) => { sh.w.hidden = false; });
  drawRings();
  drawPips();
  G.el.stage.dataset.found = R.found.size;
  G.el.stage.dataset.total = R.diffs.length;
  G.el.stage.dataset.phase = R.done ? 'done' : R.phase;
  G.dirty = true;
  layout();
  if (R.done) { showDone(false); return; }
  G.el.stage.dataset.state = 'play';
  const memo = R.mode === 'memory';
  if (R.fresh || memo) {
    if (memo) say(store.get('taughtReady', false) ? WORDS.look : WORDS.lookFirst);
    else {
      const first = !store.get('taught', false), find = WORDS.find(R.diffs.length);
      say(first ? { en: find.en + ' ' + WORDS.first.en, pt: find.pt + ' ' + WORDS.first.pt } : find);
    }
    if (R.fresh && !REDUCED) G.sheets.forEach((sh, k) => sh.w.animate([{ opacity: 0, transform: `translateY(${k ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: k * 90, easing: 'ease-out', fill: 'backwards' }));
    R.fresh = false;
  }
  clearTimeout(G.demoTimer);
  if (memo) { armLook(); return; }
  if (!store.get('taught', false) && !R.found.size) G.demoTimer = setTimeout(demo, 1800);
  armHint();
}
// Stop whatever the round has going: hints, the hand, the turning over, the finish.
function stopRound() {
  if (!G) return;
  clearTimeout(G.timer);
  clearTimeout(G.finish);
  clearTimeout(G.demoTimer);
  stopTurn();
  clearHints();
  stopHand();
}
// A new level or mode: a new round, on the same picture if it suits (or she asked for it), else on one that does.
function restart(lvl, md) {
  const p = R && (R.pinned || suits(R.p, lvl, md)) ? R.p : nextPicture(R && R.p, lvl, md);
  startRound(p, lvl, md, { pinned: !!R && R.pinned && p === R.p });
}
function levelIcon(x, md) {
  if (md === 'memory') {
    const rings = { 4: [[20, 19, 6.5]], 5: [[16, 15, 4.4], [24, 25, 4.4]], 6: [[15, 13, 3.4], [25, 17, 3.4], [17, 26, 3.4]] }[x.n];
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="6" width="26" height="28" rx="3.5" fill="#fff" stroke="#2A3350" stroke-width="2"/>` +
      rings.map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${RINGS[i]}" stroke-width="2.2"/>`).join('') + '</svg>';
  }
  const rings = { 4: [[29, 20, 6.5]], 5: [[27, 15, 4.2], [31, 27, 4.2]], 6: [[26, 13, 3], [32, 20, 3], [26, 28, 3]] }[x.n];
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2.5" y="9" width="16" height="22" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/>` +
    `<rect x="21.5" y="9" width="16" height="22" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/>` +
    `<circle cx="10.5" cy="20" r="4" fill="#FF7FB0"/>` +
    rings.map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${RINGS[i]}" stroke-width="2.2"/>`).join('') + '</svg>';
}
function renderBar() {
  const md = mode(), list = md === 'memory' ? MEMORY : LEVELS;
  renderSizes(G.modes, MODES, md === 'memory' ? 1 : 0, (x) => MODE_ICON[x.n], (x) => tr(WORDS.modes[x.n]), (n) => {
    store.set('mode', n ? 'memory' : 'twin');
    renderBar();
    restart(level(), mode());
  });
  renderSizes(G.sizes, list, level(), (x) => levelIcon(x, md), (x) => tr((md === 'memory' ? WORDS.memoLevel : WORDS.level)[list.indexOf(x)]), (n) => {
    store.set('level', n);
    renderBar();
    restart(n, mode());
  });
}

const HAND = `<svg viewBox="0 0 60 72" aria-hidden="true"><path d="M24 7c0-3.6 2.7-6.3 6-6.3s6 2.7 6 6.3v23.5c1.2-2.4 3.6-3.6 6-3 2.6.6 4.2 2.8 4.3 5.4 1.3-1.8 3.6-2.6 5.8-2 2.4.7 3.9 3 3.9 5.5v14.3C56 64 47.6 71 38.4 71H33c-6.4 0-11.3-3-14.5-8.5L7.6 44.2c-1.7-3-.8-6.6 2-8.2 2.8-1.6 6.3-.7 8 2L24 46z" fill="#fff" stroke="#2A3350" stroke-width="3" stroke-linejoin="round"/><path d="M36 30v10M46.3 33v8" fill="none" stroke="#2A3350" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const FLIP = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="21" height="25" rx="4" fill="#fff" stroke="#2A3350" stroke-width="2.6"/><circle cx="15.5" cy="21.5" r="5" fill="#FF7FB0"/>` +
  `<rect x="22" y="15" width="21" height="25" rx="4" fill="#fff" stroke="#2A3350" stroke-width="2.6"/><circle cx="32.5" cy="27.5" r="5" fill="#4BA6E6"/>` +
  `<path d="M14 40c2 4 7 5.5 11 4.5M10 37l4 3.3 3.4-4" fill="none" stroke="#2A3350" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// An eye, open (she's looking) and shut (it's hidden).
const EYE_OPEN = `<g class="open"><path d="M6 33c7-11 16-17 26-17s19 6 26 17c-7 11-16 17-26 17S13 44 6 33z" fill="#fff" stroke="#2A3350" stroke-width="3.5" stroke-linejoin="round"/>` +
  `<circle cx="32" cy="33" r="10.5" fill="#4BA6E6" stroke="#2A3350" stroke-width="3"/><circle cx="32" cy="33" r="4.8" fill="#2A3350"/><circle cx="35.6" cy="29.4" r="2.5" fill="#fff"/>` +
  `<path d="M15 21l-4-5M23.5 16.5l-2-6M32 15V8.5M40.5 16.5l2-6M49 21l4-5" fill="none" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/></g>`;
const EYE_SHUT = `<g class="shut"><path d="M7 29c7 9.5 15.5 14 25 14s18-4.5 25-14" fill="none" stroke="#2A3350" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M14.5 37l-4 5.2M23 41.4l-2 6.2M32 43v6.6M41 41.4l2 6.2M49.5 37l4 5.2" fill="none" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/></g>`;
const MODE_ICON = [
  // two copies side by side, with something different
  `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2.5" y="9" width="16" height="22" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/><rect x="21.5" y="9" width="16" height="22" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/>` +
    `<circle cx="10.5" cy="20" r="4.3" fill="#FF7FB0"/><circle cx="29.5" cy="20" r="4.3" fill="#4BA6E6"/></svg>`,
  // one copy and an eye: look at it, then remember
  `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="4" width="20" height="25" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/><circle cx="13" cy="16.5" r="4.5" fill="#FF7FB0"/>` +
    `<path d="M15.5 29c3.6-5.2 7.6-7.8 11.8-7.8S35.5 23.8 39 29c-3.5 5.2-7.5 7.8-11.7 7.8S19.1 34.2 15.5 29z" fill="#fff" stroke="#2A3350" stroke-width="2" stroke-linejoin="round"/>` +
    `<circle cx="27.3" cy="29" r="4" fill="#4BA6E6" stroke="#2A3350" stroke-width="1.6"/><circle cx="27.3" cy="29" r="1.8" fill="#2A3350"/><circle cx="28.8" cy="27.6" r="1" fill="#fff"/></svg>`,
];

const P = '#game-twin-paintings';
addGame({
  id: 'twin-paintings',
  name: { en: 'Twin Paintings', pt: 'Pinturas Gémeas' },
  tile: {
    color: '#DDF3EE',
    art: (() => {
      const flower = (cx, cy, odd) => {
        let s = `<rect x="${cx - 2.2}" y="${cy + 6}" width="4.4" height="25" rx="2.2" fill="#57C15A" ${INKLINE}/>` +
          `<ellipse cx="${cx + 7}" cy="${cy + 22}" rx="6.5" ry="3.4" transform="rotate(-30 ${cx + 7} ${cy + 22})" fill="#57C15A" ${INKLINE}/>`;
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, x = cx + 9.5 * Math.cos(a), y = cy + 9.5 * Math.sin(a);
          s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.2" fill="${odd && i === 1 ? '#4BA6E6' : '#FF7FB0'}" ${INKLINE}/>`;
        }
        return s + `<circle cx="${cx}" cy="${cy}" r="6.5" fill="#FFD447" ${INKLINE}/>`;
      };
      const ring = ringPath(97, 43, 10.5, 10.5, seeded(5));
      return `<svg viewBox="0 0 120 120" aria-hidden="true">
        <g transform="rotate(-6 32 60)"><rect x="6" y="24" width="52" height="72" rx="8" fill="#fff" ${INKLINE}/>${flower(32, 46, false)}</g>
        <g transform="rotate(6 88 60)"><rect x="62" y="24" width="52" height="72" rx="8" fill="#fff" ${INKLINE}/>${flower(88, 46, true)}
          <path d="${ring}" fill="none" stroke="#2A3350" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${ring}" fill="none" stroke="#EF3E5C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
      </svg>`;
    })(),
  },
  css: `
    ${P} .tp-sheet { position: absolute; left: 0; top: 0; padding: var(--pad, 8px); border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); }
    ${P} .tp-sheet canvas { display: block; border-radius: 8px; }
    ${P} .tp-sheet.away { visibility: hidden; }
    ${P} .tp-glow { position: absolute; left: var(--pad, 8px); top: var(--pad, 8px); overflow: hidden; border-radius: 8px; pointer-events: none; }
    ${P} .tp-marks { position: absolute; left: var(--pad, 8px); top: var(--pad, 8px); overflow: visible; pointer-events: none; }
    ${P} .play-stage[data-phase="look"] .tp-marks { visibility: hidden; }
    ${P} .tp-back { position: absolute; left: var(--pad, 8px); top: var(--pad, 8px); border-radius: 8px; display: grid; place-items: center; pointer-events: none;
      background: radial-gradient(circle, rgba(255, 255, 255, .5) 0 16%, transparent 18%) 0 0 / 40px 40px, linear-gradient(135deg, #9FD8F7, #C3B2F7 55%, #F7B5D2); }
    ${P} .tp-back svg { width: 34%; height: 34%; filter: drop-shadow(0 4px 0 rgba(30, 41, 68, .18)); }
    ${P} .tp-ring { visibility: hidden; }
    ${P} .tp-ring.on { visibility: visible; }
    ${P} .tp-ring path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
    ${P} .tp-ring .o { stroke: #2A3350; }
    ${P} .tp-ring.fresh path { stroke-dasharray: 101 101; animation: tp-draw .6s cubic-bezier(.3, .6, .4, 1) both; }
    @keyframes tp-draw { from { stroke-dashoffset: 101; } to { stroke-dashoffset: 0; } }
    ${P} .tp-hint { position: absolute; border-radius: 50%; pointer-events: none; border: 5px solid var(--sun);
      box-shadow: 0 0 0 3px rgba(255, 255, 255, .75), 0 0 22px 4px rgba(255, 200, 61, .85); animation: tp-pulse 1.15s ease-in-out 3 both; }
    ${P} .tp-hint.soft { border: 4px solid rgba(255, 200, 61, .9); box-shadow: 0 0 0 3px rgba(255, 255, 255, .5); background: radial-gradient(circle, rgba(255, 236, 170, .5), rgba(255, 214, 102, .3) 70%); }
    @media (max-width: 520px) {
      ${P} .bar-title h2 { visibility: hidden; }
      ${P} .game-tools .sizes { flex-wrap: nowrap; gap: 5px; }
      ${P} .game-tools .size { padding: 6px; }
      ${P} .tp-sizes .size span { display: none; }
    }
    @keyframes tp-pulse { 0%, 100% { transform: scale(.86); opacity: 0; } 50% { transform: scale(1.04); opacity: 1; } }
    ${P} .tp-tap { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; border: 3px solid rgba(30, 41, 68, .3);
      pointer-events: none; animation: tp-tap .45s ease-out both; }
    @keyframes tp-tap { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.15); opacity: 0; } }
    ${P} .tp-flip, ${P} .tp-ready { position: absolute; left: 0; top: 0; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
      display: grid; place-items: center; background: var(--sun); color: var(--on-sun); box-shadow: var(--gloss), var(--shadow); touch-action: manipulation; }
    ${P} .tp-flip { width: 84px; height: 84px; }
    ${P} .tp-flip:active, ${P} .tp-ready:active { scale: .92; }
    ${P} .tp-flip svg { width: 50px; height: 50px; margin-top: -8px; }
    ${P} .tp-ready { width: 96px; height: 96px; }
    ${P} .tp-ready svg { width: 66px; height: 66px; }
    ${P} .tp-ready .shut, ${P} .tp-ready.shut .open { display: none; }
    ${P} .tp-ready.shut .shut { display: inline; }
    ${P} .tp-ready.nudge { animation: tp-nudge 1.3s ease-in-out 3; }
    @keyframes tp-nudge { 50% { scale: 1.1; box-shadow: var(--gloss), 0 0 0 9px rgba(255, 200, 61, .45), var(--shadow); } }
    ${P} .tp-dots { position: absolute; bottom: 9px; display: flex; gap: 6px; }
    ${P} .tp-dots i { width: 9px; height: 9px; border-radius: 50%; background: rgba(30, 41, 68, .25); }
    ${P} .tp-dots i.on { background: #2A3350; }
    ${P} .tp-hand { position: absolute; left: 0; top: 0; width: 60px; height: 72px; pointer-events: none; z-index: 5; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    ${P} .tp-hand svg { width: 100%; height: 100%; }
    ${P} .tp-pips { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; padding-top: 8px; }
    ${P} .tp-pips.beside { position: absolute; left: 0; top: 0; flex-direction: column; flex-wrap: nowrap; padding: 0; transform: translate(-50%, -50%); pointer-events: none; }
    ${P} .tp-pip { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--card); color: var(--ink-soft); box-shadow: var(--shadow); }
    ${P} .tp-pip:not(.on) svg { opacity: .3; }
    ${P} .tp-pip svg { width: 28px; height: 28px; }
    ${P} .tp-pip.on { color: var(--sun); animation: tp-pop .5s cubic-bezier(.3, 1.6, .5, 1); }
    @keyframes tp-pop { from { transform: scale(.3) rotate(-40deg); } }
    ${P} .tp-modes .size span { display: none; }
    ${P} .tp-modes .size { padding: 6px 8px; }
    ${P} .tp-gap { width: 4px; flex: none; }
  `,
  sounds: {
    // a change found: a brush stroke round it and two bells, a little higher each time
    tpFound: (m, t0, n) => {
      hiss(m, t0, { f: 700, to: 2800, q: 1, vol: 0.07, dur: 0.24, rise: 0.06, echo: 0.2 });
      bell(m, t0 + 0.1, penta(3 + n), 0.09, 1);
      bell(m, t0 + 0.22, penta(5 + n), 0.06, 1);
    },
    // a hint: a soft twinkle
    tpHint: (m, t0) => { bell(m, t0, penta(9), 0.035, 0.8); bell(m, t0 + 0.16, penta(11), 0.03, 0.9); },
  },
  build(el) {
    G = { el, shown: false, view: 'pair', side: 0, memoSide: 0, S: 0, pad: 8, idle: 0, held: null, tok: null, dirty: true, study: null, beside: false };
    const sheet = `<div class="tp-sheet" hidden><canvas></canvas><div class="tp-glow"></div><svg class="tp-marks" viewBox="0 0 100 100" aria-hidden="true"></svg>` +
      `<div class="tp-back" hidden><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fff"/>${EYE_SHUT}</svg></div></div>`;
    el.stage.innerHTML = `${sheet}${sheet}
      <button class="tp-flip" type="button" hidden>${FLIP}<span class="tp-dots"><i></i><i></i></span></button>
      <button class="tp-ready" type="button" hidden><svg viewBox="0 0 64 64" aria-hidden="true">${EYE_OPEN}${EYE_SHUT}</svg></button>
      <div class="tp-hand" hidden>${HAND}</div>
      <p class="loading" hidden></p>`;
    G.sheets = [...el.stage.querySelectorAll('.tp-sheet')].map((w) => ({ w, cv: w.querySelector('canvas'), marks: w.querySelector('svg'), glow: w.querySelector('.tp-glow'), back: w.querySelector('.tp-back') }));
    G.flip = el.stage.querySelector('.tp-flip');
    G.readyBtn = el.stage.querySelector('.tp-ready');
    G.hand = el.stage.querySelector('.tp-hand');
    G.loading = el.stage.querySelector('.loading');
    G.pips = document.createElement('div');
    G.pips.className = 'tp-pips';
    el.tray.append(G.pips);
    G.done = donePanel(el.tray, [
      { label: { en: 'Next picture', pt: 'Outra pintura' }, icon: 'arrow', primary: true, onClick: () => { if (R) startRound(nextPicture(R.p), level()); } },
      { label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', onClick: () => { if (R) startRound(R.p, level(), mode(), { pinned: R.pinned }); } },
    ]);
    G.modes = document.createElement('div');
    G.modes.className = 'sizes tp-modes';
    G.modes.setAttribute('role', 'radiogroup');
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes tp-sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    const gap = document.createElement('span');
    gap.className = 'tp-gap';
    el.tools.append(G.modes, gap, G.sizes);
    const words = () => {
      G.loading.textContent = tr(WORDS.loading);
      G.flip.setAttribute('aria-label', tr(WORDS.flip));
      G.readyBtn.setAttribute('aria-label', tr(WORDS.ready));
      G.sheets.forEach((sh) => sh.cv.setAttribute('aria-label', tr(WORDS.copies)));
      renderBar();
    };
    words();
    onLang(words);
    el.stage.addEventListener('pointerdown', onDown);
    G.flip.addEventListener('click', flipCopies);
    G.readyBtn.addEventListener('click', hidePainting);
  },
  show(arg) {
    G.shown = true;
    renderBar();
    const want = arg && PICS.find((q) => q.id === arg);
    if (want && (!R || R.p !== want)) { startRound(want, level(), mode(), { pinned: true }); return; }
    if (!R) {
      const s = restore();
      if (s) startRound(s.p, s.level, mode(), { seed: s.seed, found: s.found, fresh: false, pinned: s.pinned });
      else startRound(nextPicture(), level());
      return;
    }
    usePicture();
  },
  hide() {
    if (!G) return;
    G.shown = false;
    stopRound();
    letGoPicture();
    // the copies are drawn again when she comes back: their pixels are a lot of memory for a hidden screen
    G.sheets.forEach((sh) => { sh.cv.width = sh.cv.height = 0; });
    G.S = 0;
    if (R) R.ready = false;
  },
  layout,
});
