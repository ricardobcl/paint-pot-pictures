// games/twin-paintings.js: Twin Paintings, spot the difference. Two copies of one of her paintings (or an easy picture,
// painted), side by side, or one above the other when the iPad is upright. A few things differ: a part painted with
// another of the picture's colours, a detail gone, a sticker added, taken off or swapped. A difference tapped on either
// copy gets a ring of paint on both. On a small screen the copies take turns, and a big button flips between them.
const store = gameStore('twin-paintings');

// About ages 4, 5 and 6+. part: a part's share of the sheet (smallest and largest, in %) and its narrowest side; deco: a
// detail's size (smallest and largest); stick: a sticker's longer side; base: stickers the same on both copies. Sizes are
// in sheet units: the sheet is 100 x 100.
const LEVELS = [
  { n: 4, shown: '4', part: [2.5, 32, 9], deco: [9, 34], stick: 25, base: 1 },
  { n: 5, shown: '5', part: [1.1, 18, 5.5], deco: [4.5, 26], stick: 19, base: 2 },
  { n: 6, shown: '6+', part: [0.35, 6.5, 3.2], deco: [2.6, 15], stick: 13, base: 2 },
];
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
  done: { en: 'You found them all!', pt: 'Encontraste todas!' },
  loading: { en: 'Getting the picture ready…', pt: 'A preparar a pintura…' },
  flip: { en: 'Show the other copy', pt: 'Mostrar a outra cópia' },
  copies: { en: 'Two copies of a painting', pt: 'Duas cópias de uma pintura' },
  level: [
    { en: 'Age 4: two big changes', pt: '4 anos: duas mudanças grandes' },
    { en: 'Age 5: three to five changes', pt: '5 anos: três a cinco mudanças' },
    { en: 'Age 6 and up: six or seven small changes', pt: '6 anos ou mais: seis ou sete mudanças pequenas' },
  ],
};

// A small seeded random number generator (mulberry32): a round is its picture, its level and its seed.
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

/* ---------- the changes ---------- */

// The picture's parts: sections of one colour that touch, like a petal or a hat, with their size and neighbours' colours.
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
    if (idx[k] < 0) { idx[k] = parts.length; parts.push({ c: col[r], regions: [], area: 0, x0: L, y0: L, x1: -1, y1: -1, nb: new Set() }); }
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
      if (b !== a) { P.nb.add(parts[b].c); parts[b].nb.add(P.c); }
    }
  }
  return parts.map((P) => ({
    ...P, share: (P.area / N) * 100, w: (P.x1 - P.x0 + 1) / U, h: (P.y1 - P.y0 + 1) / U,
    x: (P.x0 + P.x1 + 1) / 2 / U, y: (P.y0 + P.y1 + 1) / 2 / U,
  }));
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

// The round's changes, from its seed: what differs (diffs, each with the ring that marks it), and what each copy shows.
function plan(p, level, seed) {
  const lv = LEVELS.find((x) => x.n === level) || LEVELS[0], rnd = seeded(seed), pick = (a) => a[(rnd() * a.length) | 0];
  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const taken = [];  // rings already used: nothing else goes there
  const free = (x, y, r) => taken.every((q) => Math.hypot(q.x - x, q.y - y) >= (q.r + r) * 0.85);
  const diffs = [], over = [new Map(), new Map()], off = [new Set(), new Set()], sticks = [[], []];
  const side = () => (rnd() < 0.5 ? 0 : 1);
  const add = (d) => { diffs.push(d); taken.push(d); return true; };

  // a part painted with another of the picture's colours: one that looks clearly different, in lightness too
  const parts = mix(partsOf(p).filter((P) => P.share >= lv.part[0] && P.share <= lv.part[1] && Math.min(P.w, P.h) >= lv.part[2]));
  if (level === 4) parts.sort((a, b) => b.area - a.area).splice(6);
  const newColour = (P) => {
    const c0 = p.rgb[P.c];
    const opts = p.rgb.map((c, j) => ({ j, q: j === P.c ? -1 : cdist(c0, c) + 280 * Math.abs(lum(c0) - lum(c)) - (P.nb.has(j) ? 90 : 0) }))
      .filter((o) => o.q >= 170).sort((a, b) => b.q - a.q);
    return opts.length ? p.colors[pick(opts.slice(0, 3)).j] : null;
  };
  const tryPart = () => {
    while (parts.length) {
      const P = parts.shift(), lo = level === 4 ? 9 : 6, big = Math.max(P.w, P.h) * 0.55 + 2.5;
      const rx = Math.max(lo, P.w * 0.55 + 2.5, big * 0.6), ry = Math.max(lo, P.h * 0.55 + 2.5, big * 0.6), r = Math.max(rx, ry);
      if (!free(P.x, P.y, r)) continue;
      const hex = newColour(P);
      if (!hex) continue;
      const k = side();
      P.regions.forEach((q) => over[k].set(q, hex));
      return add({ t: 'part', k, x: P.x, y: P.y, r, rx, ry, set: new Set(P.regions) });
    }
    return false;
  };
  // a detail gone: big enough to notice, and in a colour that stands out from what's under it
  const groups = mix(decoGroups(p).filter((gr) => gr.size >= lv.deco[0] && gr.size <= lv.deco[1]));
  const tryDeco = () => {
    while (groups.length) {
      const gr = groups.shift(), r = Math.max(5.5, gr.size * 0.6 + 2.5), rx = Math.max(5.5, r * 0.6, (gr.x1 - gr.x0) * 0.6 + 2.5), ry = Math.max(5.5, r * 0.6, (gr.y1 - gr.y0) * 0.6 + 2.5);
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
  // stickers: put on one copy only, or swapped for another on one copy
  const ids = mix([...STICKS.keys()]);
  const spot = (s) => {
    const r = s * 0.6;
    let best = null, bq = -Infinity;
    for (let t = 0; t < 60; t++) {
      const x = r * 0.75 + rnd() * (100 - r * 1.5), y = r * 0.75 + rnd() * (100 - r * 1.5);
      let q = 200;
      taken.forEach((o) => { q = Math.min(q, Math.hypot(o.x - x, o.y - y) - (o.r + r) * 0.85); });
      if (q > bq) { bq = q; best = { x, y, r }; }
    }
    return best && bq >= 0 ? best : null;
  };
  const sticker = (s, at) => ({ id: ids.pop(), x: at.x, y: at.y, s, rot: Math.round((rnd() - 0.5) * 30), f: rnd() < 0.3 });
  const tryStick = (swap) => {
    const s = lv.stick * (0.9 + rnd() * 0.2), at = spot(s);
    if (!at || ids.length < 2) return false;
    const k = side(), a = sticker(s, at);
    sticks[k].push(a);
    if (swap) sticks[1 - k].push({ ...a, id: ids.pop() });
    return add({ t: swap ? 'swap' : 'add', k, x: at.x, y: at.y, r: at.r });
  };
  const TRY = { part: tryPart, deco: tryDeco, add: () => tryStick(false), swap: () => tryStick(true) };
  const NEXT = { part: ['deco', 'add'], deco: ['part', 'add'], add: [], swap: ['add'] };

  let want;
  if (level === 4) want = pick([['part', 'add'], ['part', 'add'], ['part', 'part'], ['part', 'deco'], ['deco', 'add']]);
  else if (level === 5) want = ['swap', 'part', ...mix(['deco', 'part', 'add']), 'deco'].slice(0, pick([3, 4, 4, 5]));
  else want = ['swap', 'add', 'part', 'part', 'deco', 'deco', 'part'].slice(0, pick([6, 7]));
  // the parts and details have their places; the stickers find room around them
  const order = (t) => (t === 'part' || t === 'deco' ? 0 : 1);
  want.sort((a, b) => order(a) - order(b)).forEach((t) => { if (!TRY[t]()) NEXT[t].some((u) => TRY[u]()); });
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
  return { diffs, over, off, sticks };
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
  c.stroke(geo.bold);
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
      return `<g class="tp-ring${R.found.has(i) ? ' on' : ''}" data-i="${i}"><path class="o" d="${d.ring}" pathLength="100" stroke-width="${(w + 1.1).toFixed(2)}"/>` +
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

/* ---------- laying out: two copies when they fit, else one at a time with a button to flip ---------- */

function layout() {
  if (!G || !G.shown) return;
  const st = G.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 80 || H < 80) return;
  stopHand();
  const m = 10, pad = Math.round(clamp(Math.min(W, H) * 0.014, 6, 12)), gap = Math.round(clamp(Math.min(W, H) * 0.03, 12, 28)), fd = 84;
  const side = Math.min((W - 2 * m - gap) / 2, H - 2 * m) - 2 * pad;
  const stack = Math.min(W - 2 * m, (H - 2 * m - gap) / 2) - 2 * pad;
  const wide = W >= H;
  const single = (wide ? Math.min(W - 2 * m - fd - gap, H - 2 * m) : Math.min(W - 2 * m, H - 2 * m - fd - gap)) - 2 * pad;
  const pair = Math.max(side, stack);
  G.mode = pair < 280 && single >= pair * 1.25 ? 'single' : 'pair';
  const S = Math.floor(Math.min(760, G.mode === 'pair' ? pair : single)), B = S + 2 * pad;
  let at;
  if (G.mode === 'pair' && side >= stack) {
    const x0 = Math.round((W - 2 * B - gap) / 2), y0 = Math.round((H - B) / 2);
    at = [[x0, y0], [x0 + B + gap, y0]];
  } else if (G.mode === 'pair') {
    const x0 = Math.round((W - B) / 2), y0 = Math.round((H - 2 * B - gap) / 2);
    at = [[x0, y0], [x0, y0 + B + gap]];
  } else {
    const x0 = Math.round(wide ? (W - B - gap - fd) / 2 : (W - B) / 2), y0 = Math.round(wide ? (H - B) / 2 : (H - B - gap - fd) / 2);
    at = [[x0, y0], [x0, y0]];
    G.flip.style.transform = wide ? `translate(${x0 + B + gap}px, ${Math.round((H - fd) / 2)}px)` : `translate(${Math.round((W - fd) / 2)}px, ${y0 + B + gap}px)`;
  }
  G.flip.hidden = G.mode !== 'single' || !R || !R.ready;
  G.sheets.forEach((sh, k) => {
    sh.w.style.setProperty('--pad', pad + 'px');
    sh.w.style.transform = `translate(${at[k][0]}px, ${at[k][1]}px)`;
    sh.marks.style.width = sh.marks.style.height = sh.glow.style.width = sh.glow.style.height = S + 'px';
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
// Which copies show: both, or the one she flipped to.
function showSide() {
  G.sheets.forEach((sh, k) => sh.w.classList.toggle('away', G.mode === 'single' && k !== G.side));
  G.flip.querySelectorAll('.tp-dots i').forEach((d, k) => d.classList.toggle('on', k === G.side));
}
function flipCopies() {
  if (!G || G.mode !== 'single' || !R || !R.ready) return;
  G.side ^= 1;
  sfx.flip(G.side === 1);
  showSide();
  const sh = G.sheets[G.side].w;
  if (!REDUCED) sh.animate([{ transform: `${sh.style.transform} perspective(900px) rotateY(80deg)` }, { transform: sh.style.transform }], { duration: 260, easing: 'ease-out' });
  armHint();
}

/* ---------- playing ---------- */

const visibleSheets = () => G.sheets.filter((sh) => !sh.w.classList.contains('away'));
function onDown(e) {
  if (!R || !R.ready || R.done || e.target.closest('.tp-flip') || (e.pointerType === 'mouse' && e.button !== 0)) return;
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
// The change at a point of the sheet: inside its ring, a little outside it, or on the part it repainted.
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
  setTimeout(() => { if (G.shown && R && R.done) say(WORDS.done); }, 500);
}
function showDone(fresh) {
  G.pips.hidden = true;
  G.done.show(WORDS.done, fresh);
  G.el.stage.dataset.state = 'done';
}

/* ---------- hints: a ring of light where a change is, after a quiet spell; at first a hand shows what to do ---------- */

function armHint() {
  clearTimeout(G.timer);
  if (!R || !R.ready || R.done || !G.shown) return;
  G.timer = setTimeout(hint, G.idle ? 16000 : R.level === 4 ? 10000 : 13000);
}
function hint() {
  if (!G.shown || !R || !R.ready || R.done) return;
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
  if (!G.shown || !R || !R.ready || R.done || R.found.size || store.get('taught', false)) return;
  const i = R.diffs.findIndex((_, j) => !R.found.has(j));
  if (i < 0) return;
  const d = R.diffs[i], sh = G.sheets[G.mode === 'single' ? G.side : d.k], stB = G.el.stage.getBoundingClientRect(), b = sh.cv.getBoundingClientRect();
  const tx = b.left - stB.left + (d.x / 100) * b.width, ty = b.top - stB.top + (d.y / 100) * b.height;
  const hand = G.hand, at = (x, y, s = 1) => `translate(${(x - 30).toFixed(1)}px, ${(y - 3).toFixed(1)}px) scale(${s})`;
  hand.hidden = false;
  showHint(d.x, d.y, Math.min(d.rx, d.ry) * 0.6 + Math.max(d.rx, d.ry) * 0.5 + 2, false);
  if (REDUCED) { hand.style.transform = at(tx, ty); G.handOff = setTimeout(stopHand, 2600); return; }
  const fx = tx + 90, fy = Math.min(G.el.stage.clientHeight - 40, ty + 150);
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
const save = () => { if (R) store.set('round', { pic: R.p.id, level: R.level, seed: R.seed, found: [...R.found], done: R.done }); };
// A round saved before, if it can be played: anything missing or malformed means a new one.
function restore() {
  const s = store.get('round', null);
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.done === true) return null;
  const p = typeof s.pic === 'string' && PICS.find((q) => q.id === s.pic);
  if (!p || !LEVELS.some((x) => x.n === s.level) || !Number.isInteger(s.seed)) return null;
  const found = Array.isArray(s.found) ? s.found.filter((i) => Number.isInteger(i) && i >= 0 && i < 12) : [];
  return { p, level: s.level, seed: s.seed, found };
}
// Her own finished paintings first, then the easy pictures, not the ones played lately.
function nextPicture(not) {
  const raw = store.get('recent', []), recent = Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  const mine = PICS.filter(isFinished), easy = PICS.filter((p) => p.level <= 2);
  for (const pool of [mine, easy, PICS]) {
    const fresh = pool.filter((p) => p !== not && !recent.includes(p.id));
    if (fresh.length) return fresh[(Math.random() * fresh.length) | 0];
  }
  return easy.find((p) => p !== not) || PICS[0];
}
function startRound(p, lvl, seed = newSeed(), found = [], fresh = true) {
  stopRound();
  R = { p, level: lvl, seed, found: new Set(found), done: false, ready: false, diffs: null, fresh };
  const raw = store.get('recent', []), recent = (Array.isArray(raw) ? raw : []).filter((x) => typeof x === 'string' && x !== p.id);
  store.set('recent', [p.id, ...recent].slice(0, 8));
  save();
  G.done.hide();
  G.pips.textContent = '';
  G.side = 0;
  G.idle = 0;
  G.el.stage.dataset.pic = p.id;
  G.el.stage.dataset.found = found.length;
  G.sheets.forEach((sh) => { sh.marks.textContent = ''; });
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
    G.flip.hidden = true;
    hold(p).then(() => { if (G.tok === tok && G.shown && R && R.p === p) ready(); });
  }
}
function letGoPicture() {
  if (G.held) letGo(G.held);
  G.held = null;
  G.tok = null;
}
function ready() {
  if (!R.p.g) return;
  if (!R.diffs) {
    Object.assign(R, plan(R.p, R.level, R.seed));
    R.found = new Set([...R.found].filter((i) => i < R.diffs.length));
    if (R.found.size >= R.diffs.length) R.found.clear();
  }
  R.ready = true;
  G.loading.hidden = true;
  G.sheets.forEach((sh) => { sh.w.hidden = false; });
  drawRings();
  drawPips();
  G.el.stage.dataset.found = R.found.size;
  G.el.stage.dataset.total = R.diffs.length;
  G.dirty = true;
  layout();
  if (R.done) { showDone(false); return; }
  G.el.stage.dataset.state = 'play';
  if (R.fresh) {
    R.fresh = false;
    const first = !store.get('taught', false);
    say(first ? { en: WORDS.find(R.diffs.length).en + ' ' + WORDS.first.en, pt: WORDS.find(R.diffs.length).pt + ' ' + WORDS.first.pt } : WORDS.find(R.diffs.length));
    if (!REDUCED) G.sheets.forEach((sh, k) => sh.w.animate([{ opacity: 0, translate: `0 ${k ? 24 : -24}px` }, { opacity: 1, translate: '0 0' }], { duration: 380, delay: k * 90, easing: 'ease-out', fill: 'backwards' }));
  }
  clearTimeout(G.demoTimer);
  if (!store.get('taught', false) && !R.found.size) G.demoTimer = setTimeout(demo, 1800);
  armHint();
}
// Stop whatever the round has going: hints, the hand, the finish.
function stopRound() {
  if (!G) return;
  clearTimeout(G.timer);
  clearTimeout(G.finish);
  clearTimeout(G.demoTimer);
  clearHints();
  stopHand();
}
function renderLevels() {
  const icon = (x) => {
    const rings = { 4: [[29, 20, 6.5]], 5: [[27, 15, 4.2], [31, 27, 4.2]], 6: [[26, 13, 3], [32, 20, 3], [26, 28, 3]] }[x.n];
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2.5" y="9" width="16" height="22" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/>` +
      `<rect x="21.5" y="9" width="16" height="22" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/>` +
      `<circle cx="10.5" cy="20" r="4" fill="#FF7FB0"/>` +
      rings.map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${RINGS[i]}" stroke-width="2.2"/>`).join('') + '</svg>';
  };
  renderSizes(G.sizes, LEVELS, level(), icon, (x) => tr(WORDS.level[LEVELS.indexOf(x)]), (n) => {
    store.set('level', n);
    renderLevels();
    startRound(R ? R.p : nextPicture(), n);
  });
}

const HAND = `<svg viewBox="0 0 60 72" aria-hidden="true"><path d="M24 7c0-3.6 2.7-6.3 6-6.3s6 2.7 6 6.3v23.5c1.2-2.4 3.6-3.6 6-3 2.6.6 4.2 2.8 4.3 5.4 1.3-1.8 3.6-2.6 5.8-2 2.4.7 3.9 3 3.9 5.5v14.3C56 64 47.6 71 38.4 71H33c-6.4 0-11.3-3-14.5-8.5L7.6 44.2c-1.7-3-.8-6.6 2-8.2 2.8-1.6 6.3-.7 8 2L24 46z" fill="#fff" stroke="#2A3350" stroke-width="3" stroke-linejoin="round"/><path d="M36 30v10M46.3 33v8" fill="none" stroke="#2A3350" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const FLIP = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="21" height="25" rx="4" fill="#fff" stroke="#2A3350" stroke-width="2.6"/><circle cx="15.5" cy="21.5" r="5" fill="#FF7FB0"/>` +
  `<rect x="22" y="15" width="21" height="25" rx="4" fill="#fff" stroke="#2A3350" stroke-width="2.6"/><circle cx="32.5" cy="27.5" r="5" fill="#4BA6E6"/>` +
  `<path d="M14 40c2 4 7 5.5 11 4.5M10 37l4 3.3 3.4-4" fill="none" stroke="#2A3350" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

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
    ${P} .tp-ring { visibility: hidden; }
    ${P} .tp-ring.on { visibility: visible; }
    ${P} .tp-ring path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
    ${P} .tp-ring .o { stroke: #2A3350; }
    ${P} .tp-ring.fresh path { stroke-dasharray: 101 101; animation: tp-draw .6s cubic-bezier(.3, .6, .4, 1) both; }
    @keyframes tp-draw { from { stroke-dashoffset: 101; } to { stroke-dashoffset: 0; } }
    ${P} .tp-hint { position: absolute; border-radius: 50%; pointer-events: none; border: 5px solid var(--sun);
      box-shadow: 0 0 0 3px rgba(255, 255, 255, .75), 0 0 22px 4px rgba(255, 200, 61, .85); animation: tp-pulse 1.15s ease-in-out 3 both; }
    ${P} .tp-hint.soft { border: 4px solid rgba(255, 200, 61, .9); box-shadow: 0 0 0 3px rgba(255, 255, 255, .5); background: radial-gradient(circle, rgba(255, 236, 170, .5), rgba(255, 214, 102, .3) 70%); }
    @media (max-width: 520px) { ${P} .bar-title h2 { visibility: hidden; } }
    @keyframes tp-pulse { 0%, 100% { transform: scale(.86); opacity: 0; } 50% { transform: scale(1.04); opacity: 1; } }
    ${P} .tp-tap { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; border: 3px solid rgba(30, 41, 68, .3);
      pointer-events: none; animation: tp-tap .45s ease-out both; }
    @keyframes tp-tap { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.15); opacity: 0; } }
    ${P} .tp-flip { position: absolute; left: 0; top: 0; width: 84px; height: 84px; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
      display: grid; place-items: center; background: var(--sun); color: var(--on-sun); box-shadow: var(--gloss), var(--shadow); touch-action: manipulation; }
    ${P} .tp-flip:active { scale: .92; }
    ${P} .tp-flip svg { width: 50px; height: 50px; margin-top: -8px; }
    ${P} .tp-dots { position: absolute; bottom: 9px; display: flex; gap: 6px; }
    ${P} .tp-dots i { width: 9px; height: 9px; border-radius: 50%; background: rgba(30, 41, 68, .25); }
    ${P} .tp-dots i.on { background: #2A3350; }
    ${P} .tp-hand { position: absolute; left: 0; top: 0; width: 60px; height: 72px; pointer-events: none; z-index: 5; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    ${P} .tp-hand svg { width: 100%; height: 100%; }
    ${P} .tp-pips { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; padding-top: 8px; }
    ${P} .tp-pip { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--card); color: var(--ink-soft); box-shadow: var(--shadow); }
    ${P} .tp-pip:not(.on) svg { opacity: .3; }
    ${P} .tp-pip svg { width: 28px; height: 28px; }
    ${P} .tp-pip.on { color: var(--sun); animation: tp-pop .5s cubic-bezier(.3, 1.6, .5, 1); }
    @keyframes tp-pop { from { transform: scale(.3) rotate(-40deg); } }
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
    G = { el, shown: false, mode: 'pair', side: 0, S: 0, pad: 8, idle: 0, held: null, tok: null, dirty: true };
    el.stage.innerHTML = `
      <div class="tp-sheet" hidden><canvas></canvas><div class="tp-glow"></div><svg class="tp-marks" viewBox="0 0 100 100" aria-hidden="true"></svg></div>
      <div class="tp-sheet" hidden><canvas></canvas><div class="tp-glow"></div><svg class="tp-marks" viewBox="0 0 100 100" aria-hidden="true"></svg></div>
      <button class="tp-flip" type="button" hidden>${FLIP}<span class="tp-dots"><i></i><i></i></span></button>
      <div class="tp-hand" hidden>${HAND}</div>
      <p class="loading" hidden></p>`;
    G.sheets = [...el.stage.querySelectorAll('.tp-sheet')].map((w) => ({ w, cv: w.querySelector('canvas'), marks: w.querySelector('svg'), glow: w.querySelector('.tp-glow') }));
    G.flip = el.stage.querySelector('.tp-flip');
    G.hand = el.stage.querySelector('.tp-hand');
    G.loading = el.stage.querySelector('.loading');
    G.pips = document.createElement('div');
    G.pips.className = 'tp-pips';
    el.tray.append(G.pips);
    G.done = donePanel(el.tray, [
      { label: { en: 'Next picture', pt: 'Outra pintura' }, icon: 'arrow', primary: true, onClick: () => { if (R) startRound(nextPicture(R.p), level()); } },
      { label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', onClick: () => { if (R) startRound(R.p, level()); } },
    ]);
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    el.tools.append(G.sizes);
    const words = () => {
      G.loading.textContent = tr(WORDS.loading);
      G.flip.setAttribute('aria-label', tr(WORDS.flip));
      G.sheets.forEach((sh) => sh.cv.setAttribute('aria-label', tr(WORDS.copies)));
      renderLevels();
    };
    words();
    onLang(words);
    el.stage.addEventListener('pointerdown', onDown);
    G.flip.addEventListener('click', flipCopies);
  },
  show(arg) {
    G.shown = true;
    renderLevels();
    const want = arg && PICS.find((q) => q.id === arg);
    if (want && (!R || R.p !== want)) { startRound(want, level()); return; }
    if (!R) {
      const s = restore();
      if (s) startRound(s.p, s.level, s.seed, s.found, false);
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
