// games/tiered-cake.js: Tiered Cake. Cake layers wait on the bakery's shelves, jumbled; she stacks them on the stand,
// the biggest at the bottom. One that's out of order lands, wobbles gently and slides back to its shelf, so she gets
// feedback with every move. The princess and her friends line up for a photo, the tallest first. At 6+ the cake has
// seven layers, then she finds the middle-sized layer among three, slots a forgotten layer into a finished cake, and
// measures the party table in cookies. Levels: 3 layers and 3 princesses (4); 5 and 4 (5); 7 and 5, and more (6+).
const store = gameStore('tiered-cake');
let G = null;   // the game while it's built

const INK = '#2A3350';
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_NAMES = {
  4: { en: 'Easy: three layers', pt: 'Fácil: três andares' },
  5: { en: 'Medium: five layers', pt: 'Médio: cinco andares' },
  6: { en: 'Harder: seven layers, the middle one, a forgotten one, and measuring', pt: 'Mais difícil: sete andares, o do meio, um esquecido, e medir' },
};
const PLANS = { 4: ['stack', 'line', 'stack'], 5: ['stack', 'line', 'stack'], 6: ['stack', 'middle', 'line', 'insert', 'measure'] };
const LAYERS = { 4: 3, 5: 5, 6: 7 };
const PRINCESSES = { 4: 3, 5: 4, 6: 5 };
// Each layer's width as a share of the biggest, for a cake of n layers: evenly smaller, so the steps are fair.
const widths = (n) => Array.from({ length: n }, (_, i) => (n === 3 ? 1 - i * 0.28 : n === 5 ? 1 - i * 0.16 : 1 - i * 0.1));
const heights = (n) => Array.from({ length: n }, (_, i) => (n === 3 ? 1 - i * 0.2 : n === 4 ? 1 - i * 0.15 : 1 - i * 0.12));
// Icing colours: [top, side, sponge].
const ICING = [['#FF9CC2', '#F47AAB'], ['#9BE3C1', '#6FCDA2'], ['#D2B7F8', '#B394EC'], ['#FFE48A', '#F2C94C'], ['#A3CCFF', '#78AEF4'], ['#FFC59E', '#F59E6C'], ['#FFFFFF', '#DCE4F2']];
const SPONGE = ['#F8C985', '#E8A257'];
const T = {
  stackAsk: { en: 'Build the cake: the biggest at the bottom!', pt: 'Monta o bolo: o maior em baixo!' },
  wobble: { en: 'Wobbly! A bigger one goes first.', pt: 'Abana! Primeiro vai um maior.' },
  stackDone: { en: 'Biggest at the bottom, smallest at the top!', pt: 'O maior em baixo, o mais pequeno em cima!' },
  lineAsk: { en: 'Line up for a photo: the tallest first!', pt: 'Em fila para a fotografia: primeiro a mais alta!' },
  lineWrong: { en: 'Hee hee! A taller one goes first.', pt: 'Hi hi! Primeiro vai uma mais alta.' },
  lineDone: { en: 'From the tallest to the shortest! Smile!', pt: 'Da mais alta para a mais baixa! Sorriam!' },
  middleAsk: { en: 'Which layer is middle-sized? Put it in the middle!', pt: 'Qual é o andar do meio? Põe-no no meio!' },
  tooBig: { en: 'Too big! It wobbles.', pt: 'Grande demais! Abana.' },
  tooSmall: { en: 'Too small! It wobbles.', pt: 'Pequeno demais! Abana.' },
  middleDone: { en: 'Big, middle-sized and small!', pt: 'Grande, médio e pequeno!' },
  insertAsk: { en: 'Oops, a layer was forgotten! Where does it go?', pt: 'Ups, ficou um andar esquecido! Onde fica?' },
  notThere: { en: 'Not there! Look at the sizes.', pt: 'Aí não! Olha para os tamanhos.' },
  insertDone: { en: 'Now every layer is in its place!', pt: 'Agora cada andar está no seu lugar!' },
  measureAsk: { en: 'How long is the party table? Measure it with cookies!', pt: 'Quanto mede a mesa da festa? Mede-a com bolachas!' },
  measureDone: { en: 'The table is {n} cookies long!', pt: 'A mesa mede {n} bolachas!' },
  done: { en: 'What a party!', pt: 'Que festa!' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  layer: { en: 'A cake layer', pt: 'Um andar de bolo' },
  princess: { en: 'A princess', pt: 'Uma princesa' },
  jar: { en: 'The cookie jar', pt: 'O frasco das bolachas' },
};
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const PT1 = ['zero', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const numSay = (n) => ({ en: EN1[n] || String(n), pt: PT1[n] || String(n) });
const fill = (pair, n) => ({ en: pair.en.replace('{n}', EN1[n] || n), pt: pair.pt.replace('{n}', PT1[n] || n) });

/* ---------- a round: its jobs, made up front so a reload finds the same ones ---------- */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// A shuffle that never leaves the layers already in order (or nearly), so there is always something to do.
function jumble(n) {
  let o;
  do o = shuffle([...Array(n).keys()]); while (n > 2 && o.every((v, i) => !i || v > o[i - 1]));
  return o;
}
function outfits(n) {
  const D = DU, cat = (id) => D.categories.find((c) => c.id === id), dress = cat('dress').styles.map((s) => s.id);
  const used = new Set();
  return Array.from({ length: n }, (_, i) => {
    if (i === 0) return { me: true };
    let dc;
    do dc = rnd(0, D.slots.dress.length - 1); while (used.has(dc) && used.size < D.slots.dress.length);
    used.add(dc);
    return { dress: dress[rnd(0, dress.length - 1)], dc, hc: rnd(0, D.slots.hair.length - 1), sc: rnd(0, D.slots.skin.length - 1) };
  });
}
function makeTask(kind, level) {
  const n = LAYERS[level], colors = shuffle([...Array(ICING.length).keys()]);
  if (kind === 'stack') return { kind, n, order: jumble(n), colors: colors.slice(0, n) };
  if (kind === 'line') { const p = PRINCESSES[level]; return { kind, n: p, order: jumble(p), looks: shuffle(outfits(p)) }; }
  if (kind === 'middle') return { kind, order: shuffle([0, 1, 2]), colors: colors.slice(0, 5) };
  if (kind === 'insert') return { kind, n: 7, miss: rnd(1, 5), colors: colors.slice(0, 7) };
  return { kind: 'measure', len: rnd(5, 8) };
}
function makeRound(level) { return { level, tasks: PLANS[level].map((k) => makeTask(k, level)), i: 0, k: 0 }; }
const perm = (o, n) => Array.isArray(o) && o.length === n && o.every((v) => Number.isInteger(v) && v >= 0 && v < n) && new Set(o).size === n;
const goodColors = (c, n) => Array.isArray(c) && c.length === n && c.every((v) => Number.isInteger(v) && v >= 0 && v < ICING.length);
function goodTask(t, kind, level) {
  if (!t || typeof t !== 'object' || t.kind !== kind) return null;
  if (kind === 'stack' && t.n === LAYERS[level] && perm(t.order, t.n) && goodColors(t.colors, t.n)) return { kind, n: t.n, order: t.order.slice(), colors: t.colors.slice() };
  if (kind === 'line' && t.n === PRINCESSES[level] && perm(t.order, t.n) && Array.isArray(t.looks) && t.looks.length === t.n) {
    const D = DU, dress = D.categories.find((c) => c.id === 'dress').styles.map((s) => s.id);
    const ok = (lk, hi) => Number.isInteger(lk) && lk >= 0 && lk < hi;
    const looks = t.looks.map((l) => (l && l.me ? { me: true } : l && dress.includes(l.dress) && ok(l.dc, D.slots.dress.length) && ok(l.hc, D.slots.hair.length) && ok(l.sc, D.slots.skin.length)
      ? { dress: l.dress, dc: l.dc, hc: l.hc, sc: l.sc } : null));
    if (looks.every(Boolean)) return { kind, n: t.n, order: t.order.slice(), looks };
  }
  if (kind === 'middle' && perm(t.order, 3) && goodColors(t.colors, 5)) return { kind, order: t.order.slice(), colors: t.colors.slice() };
  if (kind === 'insert' && t.n === 7 && Number.isInteger(t.miss) && t.miss >= 1 && t.miss <= 5 && goodColors(t.colors, 7)) return { kind, n: 7, miss: t.miss, colors: t.colors.slice() };
  if (kind === 'measure' && Number.isInteger(t.len) && t.len >= 3 && t.len <= 9) return { kind, len: t.len };
  return null;
}
function loadRound(level) {
  const r = store.get('round', null), plan = PLANS[level];
  if (!r || typeof r !== 'object' || r.level !== level || !Array.isArray(r.tasks) || r.tasks.length !== plan.length || !Number.isInteger(r.i) || r.i < 0 || r.i > plan.length) return null;
  const tasks = r.tasks.map((t, i) => goodTask(t, plan[i], level));
  if (tasks.some((t) => !t)) return null;
  const t = tasks[Math.min(r.i, plan.length - 1)], most = t.kind === 'measure' ? t.len : t.n || 0;
  const k = Number.isInteger(r.k) && r.k >= 0 && r.k < Math.max(1, most) && r.i < plan.length && (t.kind === 'stack' || t.kind === 'line' || t.kind === 'measure') ? r.k : 0;
  return { level, tasks, i: r.i, k };
}
const levelNow = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
const save = () => { if (G && G.R) store.set('round', G.R); };
const task = () => (G.R && G.cur >= 0 && G.cur < G.R.tasks.length ? G.R.tasks[G.cur] : null);
const rounds = () => (G.R ? G.R.tasks.length : 3);

/* ---------- drawing ---------- */
// A cake layer w wide (its side h tall), drawn into canvas cv: a sponge side with icing dripping down, its top, and a
// row of little dots. The canvas is w + 2p wide; the layer's bottom middle (the front of its base) is at anchor().
const PAD = 6;
const tierBox = (w, h) => { const ry = Math.max(4, w * 0.1); return { bw: Math.ceil(w + PAD * 2), bh: Math.ceil(h + ry * 2 + PAD * 2), ry, ax: w / 2 + PAD, ay: PAD + ry + h }; };
function drawTier(cv, w, h, col) {
  const b = tierBox(w, h), c = fitCanvas(cv, b.bw, b.bh), [top, side] = ICING[col % ICING.length], ry = b.ry, x0 = PAD, x1 = PAD + w, cx = PAD + w / 2, y0 = PAD + ry, y1 = y0 + h;
  c.clearRect(0, 0, b.bw, b.bh);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = Math.max(1.6, Math.min(3, w * 0.012));
  const body = new Path2D();
  body.moveTo(x0, y0); body.lineTo(x0, y1); body.ellipse(cx, y1, w / 2, ry, 0, Math.PI, 0, true); body.lineTo(x1, y0); body.closePath();
  c.fillStyle = SPONGE[0]; c.fill(body);
  c.save(); c.clip(body);
  // a band of cream through the middle of the sponge
  c.strokeStyle = '#FFF6E2'; c.lineWidth = h * 0.12;
  c.beginPath(); c.ellipse(cx, y0 + h * 0.62, w / 2, ry, 0, 0, Math.PI); c.stroke();
  // icing over the top edge, dripping
  const drips = new Path2D();
  drips.moveTo(x0 - 2, y0 - ry);
  const k = Math.max(5, Math.round(w / 28));
  for (let i = 0; i <= k; i++) {
    const x = x0 + (w * i) / k, a = (i / k) * Math.PI, d = h * (i % 2 ? 0.42 : 0.22) * (0.8 + 0.3 * Math.sin(i * 2.3 + col));
    drips.lineTo(x, y0 + Math.sin(a) * ry + d);
  }
  drips.lineTo(x1 + 2, y0 - ry); drips.closePath();
  c.fillStyle = side; c.fill(drips);
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = Math.max(1.6, Math.min(3, w * 0.012));
  c.stroke(body);
  c.beginPath(); c.ellipse(cx, y0, w / 2, ry, 0, 0, Math.PI * 2); c.fillStyle = top; c.fill(); c.stroke();
  // little sugar pearls along the front
  const dots = Math.max(3, Math.round(w / 34));
  for (let i = 0; i < dots; i++) {
    const t = (i + 0.5) / dots, x = x0 + w * t, y = y1 - h * 0.18 + Math.sin(t * Math.PI) * ry;
    c.beginPath(); c.arc(x, y, Math.max(2, h * 0.07), 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 1.2; c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,.5)';
  c.beginPath(); c.ellipse(cx - w * 0.2, y0 - ry * 0.25, w * 0.1, ry * 0.25, -0.2, 0, Math.PI * 2); c.fill();
}
function cookieSVG() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="54" r="43" fill="#C4823F" stroke="${INK}" stroke-width="5"/>
    <circle cx="50" cy="49" r="43" fill="#EBA95B" stroke="${INK}" stroke-width="5"/>
    <g fill="#5A3420"><ellipse cx="35" cy="36" rx="6.5" ry="5"/><ellipse cx="62" cy="31" rx="5.5" ry="4.5"/><ellipse cx="70" cy="55" rx="6" ry="5"/><ellipse cx="44" cy="62" rx="6.5" ry="5"/><ellipse cx="56" cy="74" rx="4.5" ry="3.6"/></g>
    <ellipse cx="34" cy="24" rx="11" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 34 24)"/></svg>`;
}
// A princess: her own outfit, or a friend's (her hair style and crown, so every one is the same shape, only taller
// or shorter; a different dress and colours).
function lookOf(l) {
  const me = dressPick();
  me.styles.extra = 'none';
  if (l.me) return me;
  return { styles: { ...me.styles, dress: l.dress, extra: 'none' }, colors: { ...me.colors, dress: l.dc, hair: l.hc, skin: l.sc } };
}
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M30 108h60l-6-8H36z" fill="#CFE0F6" ${INKLINE}/><ellipse cx="60" cy="100" rx="46" ry="7" fill="#F4F8FF" ${INKLINE}/>
  <path d="M18 76v20c0 4 19 6 42 6s42-2 42-6V76z" fill="#F8C985" ${INKLINE}/><path d="M18 76c0 4 19 7 42 7s42-3 42-7v9c-4 4-7-2-11 3s-7-2-11 3-8-2-12 2-7-3-11 0-6-3-10-1-6-3-9-1-5-3-8-2z" fill="#F47AAB" ${INKLINE}/>
  <ellipse cx="60" cy="76" rx="42" ry="8" fill="#FF9CC2" ${INKLINE}/>
  <path d="M30 56v18c0 4 13 6 30 6s30-2 30-6V56z" fill="#F8C985" ${INKLINE}/><path d="M30 56c0 4 13 6 30 6s30-2 30-6v8c-3 3-5-2-8 2s-6-2-9 2-6-2-9 1-6-2-8 0-5-3-8-1-5-2-8-1z" fill="#6FCDA2" ${INKLINE}/>
  <ellipse cx="60" cy="56" rx="30" ry="6" fill="#9BE3C1" ${INKLINE}/>
  <g transform="rotate(-9 60 30)"><path d="M41 28v15c0 3 8 5 19 5s19-2 19-5V28z" fill="#F8C985" ${INKLINE}/><path d="M41 28c0 3 8 5 19 5s19-2 19-5v7c-3 3-5-2-7 1s-5-2-7 1-5-2-7 0-4-2-7 0-4-2-6-1z" fill="#B394EC" ${INKLINE}/>
  <ellipse cx="60" cy="28" rx="19" ry="4.5" fill="#D2B7F8" ${INKLINE}/><circle cx="60" cy="20" r="5" fill="#D92B43" ${INKLINE}/></g>
  <path d="M90 20l6-4M94 30h7M87 12l2-6" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
</svg>`;
function levelIcon(n) {
  const k = LAYERS[n], ws = widths(k), h = 30 / k;
  let out = '';
  ws.forEach((w, i) => { const ww = 34 * w; out += `<rect x="${20 - ww / 2}" y="${36 - (i + 1) * h}" width="${ww}" height="${h - 0.8}" rx="${Math.min(2, h / 3)}" fill="${ICING[i][0]}" stroke="${INK}" stroke-width="1.3"/>`; });
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
}

/* ---------- sounds ---------- */
const SOUNDS_TC = {
  tcLand: (m, t0, i) => { blip(m, t0, { f: 210, to: 130, vol: 0.22, dur: 0.1, rise: 0.002 }); mallet(m, t0 + 0.03, penta(2 + (i % 9)), 0.13, 0.4); },
  tcWobble: (m, t0) => { for (let i = 0; i < 4; i++) blip(m, t0 + i * 0.16, { type: 'triangle', f: i % 2 ? 330 : 294, vol: 0.05, dur: 0.14, rise: 0.02 }); },
  tcSlide: (m, t0) => hiss(m, t0, { f: 900, to: 400, q: 1.1, vol: 0.08, dur: 0.3, rise: 0.04 }),
  tcHop: (m, t0, i) => { bubble(m, t0, penta(3 + (i % 8)), 0.09); },
  tcClick: (m, t0) => { hiss(m, t0, { filter: 'highpass', f: 3000, vol: 0.12, dur: 0.05, rise: 0.001 }); hiss(m, t0 + 0.09, { filter: 'highpass', f: 2200, vol: 0.08, dur: 0.06, rise: 0.001 }); },
  tcGiggle: (m, t0) => [0, 1, 2].forEach((i) => blip(m, t0 + i * 0.09, { f: 900 + i * 120, to: 1100 + i * 120, vol: 0.05, dur: 0.07, rise: 0.005 })),
};

/* ---------- timers and moving things ---------- */
function later(ms, f) {
  const g = G.gen, id = setTimeout(() => { G.timers.delete(id); if (G.open && G.gen === g) f(); }, ms);
  G.timers.add(id);
  return id;
}
function stopAll() {
  G.gen++;
  G.timers.forEach(clearTimeout);
  G.timers.clear();
  clearTimeout(G.hintTimer);
  G.anims.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
  G.anims = [];
  G.drag = null;
  hideHand();
  hush();
}
function anim(el, frames, opts) {
  if (REDUCED || !el) return null;
  const a = el.animate(frames, opts);
  G.anims.push(a);
  const gone = () => { G.anims = G.anims.filter((x) => x !== a); };
  a.addEventListener('finish', gone);
  a.addEventListener('cancel', gone);
  return a;
}
function sayThen(w, ms, f) {
  const g = G.gen;
  let spoke = !canSay(), timeUp = false, went = false;
  const go = () => { if (!went && spoke && timeUp && G.gen === g) { went = true; later(0, f); } };
  say(w, { then: () => { spoke = true; go(); } });
  later(ms, () => { timeUp = true; go(); });
  later(Math.max(ms, 7000), () => { spoke = true; timeUp = true; go(); });
}
// Move a piece to (x, y) (where its anchor goes), sliding there over ms along a little arc.
function moveTo(p, x, y, ms = 0, lift = 0) {
  const from = p.el.style.translate;
  p.x = x;
  p.y = y;
  const to = `${(x - p.ax).toFixed(1)}px ${(y - p.ay).toFixed(1)}px`;
  p.el.style.translate = to;
  if (!ms || !from || REDUCED) return null;
  const [fx, fy] = from.split(' ').map(parseFloat), mx = (fx + x - p.ax) / 2, my = Math.min(fy, y - p.ay) - lift;
  return anim(p.el, lift ? [{ translate: from }, { translate: `${mx}px ${my}px`, offset: 0.45 }, { translate: to }] : [{ translate: from }, { translate: to }], { duration: ms, easing: 'cubic-bezier(.35,.1,.35,1)' });
}

/* ---------- the shop ---------- */
function drawBg() {
  const g = G.geo, { W, H, s, counterY, frontY } = g, c = fitCanvas(G.bg, W, H), t = task();
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#FFF4E8';
  c.fillRect(0, 0, W, counterY);
  const sw = 36 * s;
  c.fillStyle = '#FFE7EF';
  for (let x = 0; x < W; x += sw * 2) c.fillRect(x, 0, sw, counterY);
  const flags = ['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#B98CFF', '#FF8A33'], fw = 40 * s, yAt = (x) => 6 * s + Math.sin((x / W) * Math.PI * 3) * 5 * s + 5 * s;
  c.strokeStyle = INK;
  c.lineWidth = 2;
  c.beginPath();
  for (let x = 0; x <= W; x += 8) (x ? c.lineTo(x, yAt(x)) : c.moveTo(x, yAt(x)));
  c.stroke();
  for (let i = 0, x = fw * 0.3; x < W; x += fw * 1.2, i++) {
    const y = yAt(x);
    c.beginPath(); c.moveTo(x - fw / 2, y); c.lineTo(x + fw / 2, y); c.lineTo(x, y + fw * 0.8); c.closePath();
    c.fillStyle = flags[i % flags.length]; c.fill(); c.stroke();
  }
  // shelves for the layers, a bench for the princesses, or the party table
  c.lineJoin = 'round';
  (g.shelves || []).forEach((sh) => {
    c.fillStyle = '#D99A5E'; c.strokeStyle = INK; c.lineWidth = 2.5;
    c.fillRect(sh.x, sh.y, sh.w, 12 * s); c.strokeRect(sh.x, sh.y, sh.w, 12 * s);
    [0.12, 0.88].forEach((f) => { c.beginPath(); c.moveTo(sh.x + sh.w * f, sh.y + 12 * s); c.lineTo(sh.x + sh.w * f, sh.y + 28 * s); c.lineTo(sh.x + sh.w * f + (f < 0.5 ? 16 : -16) * s, sh.y + 12 * s); c.stroke(); });
  });
  if (g.bench) {
    const b = g.bench;
    c.fillStyle = '#C98B4E'; c.strokeStyle = INK; c.lineWidth = 2.5;
    [0.08, 0.92].forEach((f) => { c.fillRect(b.x + b.w * f - 6 * s, b.y, 12 * s, 34 * s); c.strokeRect(b.x + b.w * f - 6 * s, b.y, 12 * s, 34 * s); });
    c.fillStyle = '#D99A5E'; c.fillRect(b.x, b.y - 4 * s, b.w, 14 * s); c.strokeRect(b.x, b.y - 4 * s, b.w, 14 * s);
  }
  // the counter
  c.fillStyle = '#FFE0C2';
  c.fillRect(0, counterY, W, frontY - counterY);
  c.fillStyle = '#F7A8BE';
  c.fillRect(0, frontY, W, H - frontY);
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, counterY); c.lineTo(W, counterY); c.stroke();
  const pw = 150 * s;
  c.strokeStyle = 'rgba(42,51,80,.18)';
  for (let x = 0; x < W; x += pw) c.strokeRect(x + 12 * s, frontY + 22 * s, pw - 24 * s, H - frontY - 30 * s);
  const r = 12 * s;
  c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(0, frontY);
  for (let x = 0; x < W + 2 * r; x += 2 * r) c.arc(x + r, frontY, r, Math.PI, 0, true);
  c.lineTo(W, frontY); c.closePath(); c.fill(); c.stroke();
  // the line-up's places: stars on the counter, the next one brighter
  (g.spots || []).forEach((sp, i) => {
    const R = sp.r, k = G.R ? G.R.k : 0;
    c.save(); c.translate(sp.x, sp.y); c.scale(1, 0.4);
    c.beginPath();
    for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + (j * Math.PI) / 5, d = j % 2 ? R * 0.45 : R; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
    c.closePath(); c.fillStyle = i === k ? '#FFD447' : '#FFB3C6'; c.fill(); c.lineWidth = 2.5 / 0.7; c.strokeStyle = INK; c.stroke();
    c.restore();
  });
  // the party table, its cloth, and a mark at each end
  if (g.table && t && t.kind === 'measure') {
    const tb = g.table;
    c.fillStyle = '#C98B4E'; c.strokeStyle = INK; c.lineWidth = 2.5;
    [tb.x + tb.w * 0.06, tb.x + tb.w * 0.94 - 14 * s].forEach((x) => { c.fillRect(x, tb.y, 14 * s, tb.legs); c.strokeRect(x, tb.y, 14 * s, tb.legs); });
    c.fillStyle = '#FFFFFF';
    c.fillRect(tb.x, tb.y - 4 * s, tb.w, 16 * s); c.strokeRect(tb.x, tb.y - 4 * s, tb.w, 16 * s);
    c.fillStyle = 'rgba(239,62,92,.35)';
    for (let x = tb.x; x < tb.x + tb.w - 1; x += 16 * s) c.fillRect(x, tb.y - 4 * s, Math.min(8 * s, tb.x + tb.w - x), 16 * s);
    c.strokeRect(tb.x, tb.y - 4 * s, tb.w, 16 * s);
  }
}

/* ---------- laying out each kind of job ---------- */
function layout() {
  if (!G || !G.open) return;
  const W = G.stage.clientWidth, H = G.stage.clientHeight;
  if (W < 80 || H < 80) return;
  // a turn of the iPad: whatever was moving gets there at once, and a layer in her hand goes back to its place
  if (G.geo && (G.geo.W !== W || G.geo.H !== H)) { snapAnims(); if (G.drag) endDrag(null); }
  const s = Math.max(0.7, Math.min(1.4, Math.min(W / 820, H / 700)));
  const frontH = Math.round(Math.max(44, Math.min(100, H * 0.09))), frontY = H - frontH, counterY = frontY - Math.round(Math.max(34, Math.min(66, H * 0.07)));
  G.geo = { W, H, s, frontY, counterY, base: (counterY + frontY) / 2, top: Math.round(58 * s), wide: W > H * 1.05, tok: Math.round(Math.max(24, 30 * s)) };
  G.tokens.style.setProperty('--tok', G.geo.tok + 'px');
  const t = task();
  if (t) {
    if (t.kind === 'line') layoutLine(t);
    else if (t.kind === 'measure') layoutMeasure(t);
    else layoutCake(t);
  }
  drawBg();
  G.handW = Math.round(Math.max(56, 66 * s));
  if (G.R) mark();
}
// The layers: on shelves (across the top when upright, on the left when sideways) and on the stand.
function layoutCake(t) {
  const g = G.geo, { W, s, top, base } = g, m = 16 * s, n = G.pieces.length, N = t.kind === 'middle' ? 3 : t.n;
  const ws = G.pieces.map((p) => p.wf);
  let best = null;
  for (let Wm = Math.min(W * 0.48, 440 * s); Wm > 50; Wm -= 4) {
    const h = 0.2 * Wm, stackH = N * h + 0.14 * Wm + 0.28 * Wm + 0.28 * Wm, pitch = h + 0.26 * Wm + 16 * s, gap = 0.08 * Wm;
    const area = g.wide ? { x: m, w: W - 1.3 * Wm - 4 * m, y: top + 10 * s } : { x: m, w: W - 2 * m, y: top + 10 * s };
    if (area.w < Wm * Math.max(...ws)) continue;
    // pack the loose layers into rows, in their jumbled order
    const rows = [];
    let row = [], rw = 0;
    G.pieces.filter((p) => !p.placed).forEach((p) => { const w = p.wf * Wm + gap; if (row.length && rw + w > area.w) { rows.push(row); row = []; rw = 0; } row.push(p); rw += w; });
    if (row.length) rows.push(row);
    const shelfH = Math.max(1, rows.length) * pitch;
    const ok = g.wide ? stackH <= base - top && shelfH <= base - area.y - 10 * s : shelfH + stackH + 20 * s <= base - area.y;
    if (ok) { best = { Wm, h, rows, pitch, gap, area, shelfH }; break; }
  }
  if (!best) return;
  const { Wm, h, rows, pitch, gap, area } = best;
  g.Wm = Wm;
  g.h = h;
  g.stand = { x: g.wide ? W - m - 0.65 * Wm : W / 2, y: base - 0.28 * Wm };
  g.stackTop = g.stand.y;
  g.shelves = [];
  // the shelves: one plank per row, each layer's place kept even when it's on the cake
  const slotOf = new Map();
  let y = area.y;
  rows.forEach((r) => {
    y += pitch;
    const rw = r.reduce((a, p) => a + p.wf * Wm + gap, -gap);
    let x = area.x + (area.w - rw) / 2;
    r.forEach((p) => { slotOf.set(p, [x + (p.wf * Wm) / 2, y]); x += p.wf * Wm + gap; });
    g.shelves.push({ x: area.x + (area.w - rw) / 2 - 14 * s, y, w: rw + 28 * s });
  });
  G.pieces.forEach((p) => {
    p.w = p.wf * Wm;
    p.h = h;
    const b = tierBox(p.w, h);
    Object.assign(p, { ax: b.ax, ay: b.ay, ry: b.ry });
    if (slotOf.has(p)) p.home = slotOf.get(p);
    else if (!p.home) p.home = [W / 2, area.y + pitch];
    p.el.style.width = b.bw + 'px';
    p.el.style.height = b.bh + 'px';
    drawTier(p.cv, p.w, h, p.col);
  });
  // the stand
  const sw = 1.25 * Wm, sh = 0.3 * Wm;
  G.stand.style.width = sw + 'px';
  G.stand.style.height = sh + 'px';
  G.stand.style.translate = `${g.stand.x - sw / 2}px ${g.stand.y - sh * 0.18}px`;
  G.stand.hidden = false;
  drawStand(G.stand, sw, sh);
  placePieces();
  placeTopper();
}
// The princesses: waiting on a bench, and their places for the photo, stars along the counter.
function layoutLine(t) {
  const g = G.geo, { W, s, top, base } = g, m = 16 * s, n = t.n;
  const benchY = top + 10 * s + (base - top - 10 * s) * 0.48;
  // the figures are narrower than their pictures' boxes, so they stand closer than a box apart
  const Hm = Math.max(60, Math.min((W - 2 * m) / (n * 0.56 + 0.15), benchY - top - 14 * s, base - benchY - 30 * s));
  g.Hm = Hm;
  const pitch = Math.min((W - 2 * m) / n, Hm * 0.8), x0 = W / 2 - (pitch * (n - 1)) / 2;
  g.bench = { x: x0 - pitch * 0.55, y: benchY, w: pitch * n + pitch * 0.1 };
  g.spots = Array.from({ length: n }, (_, i) => ({ x: x0 + i * pitch, y: base, r: Math.min(pitch * 0.42, 46 * s) }));
  G.pieces.forEach((p) => {
    p.h = Hm * p.hf;
    p.w = (p.h * DU.box[0]) / DU.box[1];
    Object.assign(p, { ax: p.w / 2, ay: p.h });
    p.home = [x0 + p.slot * pitch, benchY + 2 * s];
    p.el.style.width = p.w + 'px';
    p.el.style.height = p.h + 'px';
    try { drawDressInto(p.cv, p.look, [0, 0, DU.box[0], DU.box[1]], Math.round(p.w), Math.round(p.h)); } catch (e) { /* drawn plain next time */ }
  });
  G.stand.hidden = true;
  placePieces();
}
function layoutMeasure(t) {
  const g = G.geo, { W, s, base, counterY } = g, m = 16 * s;
  const cw = Math.min((W - 2 * m - 150 * s) / (t.len + 0.3), 96 * s), tw = cw * t.len;
  const y = counterY - Math.max(110 * s, (counterY - g.top) * 0.38);
  g.table = { x: (W - tw) / 2 - 30 * s, y, w: tw, legs: counterY - y, cw };
  g.table.x = Math.max(m, g.table.x);
  g.jar = { x: Math.min(W - m - 60 * s, g.table.x + tw + 90 * s), y: base, w: 110 * s };
  G.jar.style.width = g.jar.w + 'px';
  G.jar.style.height = g.jar.w * 1.15 + 'px';
  G.jar.style.translate = `${g.jar.x - g.jar.w / 2}px ${g.jar.y - g.jar.w * 1.15}px`;
  G.jar.hidden = false;
  G.stand.hidden = true;
  G.pieces.forEach((p) => {
    p.w = p.h = cw * 0.96;
    Object.assign(p, { ax: p.w / 2, ay: p.h });
    p.el.style.width = p.el.style.height = p.w + 'px';
  });
  placePieces();
}
// Every piece where it belongs now: on its shelf, bench or the jar, or on the cake, in the line, on the table.
function placePieces() {
  const t = task(), g = G.geo;
  if (!t) return;
  G.pieces.forEach((p) => {
    if (p === (G.drag && G.drag.p) || p.busy) return;
    const at = spotOf(p);
    moveTo(p, at[0], at[1]);
    p.el.style.zIndex = p.placed ? 2 + (p.stackAt ?? 0) : 1;
  });
  if (t.kind === 'measure') G.pieces.forEach((p) => { p.el.hidden = !p.placed; });
  void g;
}
function spotOf(p) {
  const t = task(), g = G.geo;
  if (t.kind === 'line') return p.placed ? [g.spots[p.at].x, g.spots[p.at].y] : p.home;
  if (t.kind === 'measure') return p.placed ? [g.table.x + (p.at + 0.5) * g.table.cw, g.table.y - 2] : [g.jar.x, g.jar.y - g.jar.w * 0.5];
  return p.placed ? [g.stand.x, g.stackTop - p.stackAt * g.h] : p.home;
}
function drawStand(cv, w, h) {
  const c = fitCanvas(cv, w, h), rx = w * 0.48, ry = rx * 0.16;
  c.clearRect(0, 0, w, h);
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.lineWidth = 2.5;
  c.fillStyle = '#CFE0F6';
  c.beginPath(); c.moveTo(w / 2 - w * 0.06, ry * 2); c.lineTo(w / 2 - w * 0.05, h - ry * 1.6); c.lineTo(w / 2 - w * 0.18, h - 3); c.lineTo(w / 2 + w * 0.18, h - 3); c.lineTo(w / 2 + w * 0.05, h - ry * 1.6); c.lineTo(w / 2 + w * 0.06, ry * 2); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(w / 2, ry + 6, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#F4F8FF';
  c.beginPath(); c.ellipse(w / 2, ry + 2, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();
}
// The finished cake's topper: a cherry on the top layer.
function placeTopper() {
  const t = task(), g = G.geo, on = G.pieces.filter((p) => p.placed), done = t && (t.kind === 'stack' || t.kind === 'insert' || t.kind === 'middle') && on.length && G.topped;
  G.topper.hidden = !done;
  if (!done) return;
  const top = on.reduce((a, p) => (p.stackAt > a.stackAt ? p : a)), sz = Math.max(28, g.Wm * 0.18);
  G.topper.style.width = G.topper.style.height = sz + 'px';
  G.topper.style.translate = `${g.stand.x - sz / 2}px ${g.stackTop - (top.stackAt + 1) * g.h - sz * 0.75}px`;
}
function snapAnims() {
  G.anims.filter((a) => a.playState === 'running').forEach((a) => { try { a.finish(); } catch (e) { /* never ends */ } });
}

/* ---------- a job on the counter ---------- */
function clearJob() {
  G.pieces.forEach((p) => p.el.remove());
  G.pieces = [];
  G.geo && Object.assign(G.geo, { shelves: [], bench: null, spots: null, table: null });
  G.jar.hidden = true;
  G.topper.hidden = true;
  G.stand.hidden = true;
}
function mkPiece(cls, label) {
  const el = document.createElement('div');
  el.className = 'tc-piece ' + cls;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', tr(label));
  G.layer.append(el);
  return el;
}
// Lay out job i: its pieces from the round, those already done in place (k of them).
function setJob(fresh) {
  stopAll();
  clearJob();
  G.panel.hide();
  G.cur = G.R.i < G.R.tasks.length ? G.R.i : -1;
  G.topped = false;
  G.tries = 0;
  G.hints = 0;
  renderTokens();
  const t = task();
  if (!t) return;
  const k = G.R.k;
  if (t.kind === 'stack') {
    const ws = widths(t.n);
    t.order.forEach((rank, j) => {
      const el = mkPiece('tc-tier', T.layer), cv = document.createElement('canvas');
      el.append(cv);
      const p = { el, cv, rank, wf: ws[rank], col: t.colors[rank], shelf: j, placed: rank < k, stackAt: rank < k ? rank : null };
      el.dataset.rank = rank;
      G.pieces.push(p);
    });
  } else if (t.kind === 'middle') {
    // the cake: the big layer and the small one; three loose ones: too big, middle-sized and too small
    const sizes = [1, 0.62, 0.3], loose = [1.18, 0.62, 0.18];
    [[0, sizes[0], 0], [2, sizes[2], 1]].forEach(([rank, wf, at], j) => {
      const el = mkPiece('tc-tier tc-cake', T.layer), cv = document.createElement('canvas');
      el.append(cv);
      G.pieces.push({ el, cv, rank, wf, col: t.colors[j], placed: true, stackAt: at, fixed: true });
    });
    t.order.forEach((v) => {
      const el = mkPiece('tc-tier', T.layer), cv = document.createElement('canvas');
      el.append(cv);
      el.dataset.size = ['big', 'middle', 'small'][v];
      G.pieces.push({ el, cv, rank: v === 0 ? -1 : v === 1 ? 1 : 3, wf: loose[v], col: t.colors[2 + v], placed: false, stackAt: null, cand: v });
    });
  } else if (t.kind === 'insert') {
    const ws = widths(7);
    for (let rank = 0; rank < 7; rank++) {
      const el = mkPiece('tc-tier' + (rank === t.miss ? '' : ' tc-cake'), T.layer), cv = document.createElement('canvas');
      el.append(cv);
      el.dataset.rank = rank;
      const placed = rank !== t.miss;
      G.pieces.push({ el, cv, rank, wf: ws[rank], col: t.colors[rank], placed, stackAt: placed ? (rank < t.miss ? rank : rank - 1) : null, fixed: placed });
    }
  } else if (t.kind === 'line') {
    const hs = heights(t.n);
    t.order.forEach((rank, j) => {
      const el = mkPiece('tc-princess', T.princess), cv = document.createElement('canvas');
      el.append(cv);
      el.dataset.rank = rank;
      G.pieces.push({ el, cv, rank, hf: hs[rank], look: lookOf(t.looks[rank]), slot: j, placed: rank < k, at: rank < k ? rank : null });
    });
  } else {
    for (let i = 0; i < t.len + 2; i++) {
      const el = mkPiece('tc-cookie', T.jar);
      el.innerHTML = cookieSVG();
      G.pieces.push({ el, placed: i < k, at: i < k ? i : null, i });
    }
  }
  G.stage.dataset.kind = t.kind;
  G.stage.dataset.job = G.cur;
  layout();
  mark();
  setPhase('play');
  const ask = { stack: T.stackAsk, line: T.lineAsk, middle: T.middleAsk, insert: T.insertAsk, measure: T.measureAsk }[t.kind];
  if (fresh) {
    // the pieces come in: a little hop each
    if (!REDUCED) G.pieces.filter((p) => !p.placed || t.kind === 'insert' || t.kind === 'middle').forEach((p, j) => anim(p.el, [{ transform: 'translateY(-30%) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 340, delay: j * 70, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }));
    later(400, () => say(ask));
  }
  armHint();
}
function setPhase(p) { G.phase = p; G.stage.dataset.phase = p; }
// For tests: how far the job has got, and what's where.
function mark() {
  const d = G.stage.dataset, t = task();
  d.k = G.R ? G.R.k : 0;
  d.solved = G.R ? G.R.i : 0;
  if (!t) return;
  const next = nextPiece();
  d.next = next ? G.pieces.indexOf(next) : -1;
  G.pieces.forEach((p, i) => { Object.assign(p.el.dataset, { i, placed: p.placed ? 1 : 0, ax: Math.round(p.x || 0), ay: Math.round(p.y || 0) }); });
  const g = G.geo;
  if (g && g.h) d.h = g.h.toFixed(1);
  if (g && g.stand && (t.kind === 'stack' || t.kind === 'middle' || t.kind === 'insert')) d.stand = [g.stand.x, g.stackTop].map(Math.round).join(',');
  if (g && g.jar && t.kind === 'measure') d.jar = [g.jar.x, g.jar.y - g.jar.w * 0.5].map(Math.round).join(',');
}
// The piece that is right next: the biggest layer left, the tallest princess left, the middle-sized layer, the
// forgotten one, the next cookie from the jar.
function nextPiece() {
  const t = task();
  if (!t) return null;
  const loose = G.pieces.filter((p) => !p.placed);
  if (t.kind === 'measure') return loose[0] || null;
  if (t.kind === 'middle') return loose.find((p) => p.cand === 1) || null;
  return loose.reduce((a, p) => (!a || p.rank < a.rank ? p : a), null);
}

/* ---------- trying a piece: it fits, or it wobbles and goes back ---------- */
function tryPiece(p, dropY) {
  const t = task();
  if (!t || G.phase !== 'play' || p.placed) return;
  hideHand();
  clearTimeout(G.hintTimer);
  if (t.kind === 'line') { tryLine(p); return; }
  if (t.kind === 'measure') { addCookie(); return; }
  const cake = G.pieces.filter((q) => q.placed).sort((a, b) => a.stackAt - b.stackAt);
  // where it goes: on top (a stack), in the middle, or the gap nearest where she let go
  let at = cake.length;
  if (t.kind === 'middle') at = 1;
  if (t.kind === 'insert' && dropY !== undefined) {
    const g = G.geo, j = Math.round((g.stackTop - dropY) / g.h);
    at = Math.max(0, Math.min(cake.length, j));
  }
  const below = cake[at - 1], above = cake[at];
  const fits = (!below || p.wf < below.wf) && (!above || p.wf > above.wf) && (t.kind !== 'stack' || p === nextPiece());
  setPhase('move');
  // the layers above make room
  cake.forEach((q) => { if (q.stackAt >= at) { q.stackAt++; const s = spotOf(q); moveTo(q, s[0], s[1], 260); } });
  p.placed = true;
  p.stackAt = at;
  p.el.style.zIndex = 30;
  const [x, y] = spotOf(p);
  sfx.tcSlide();
  moveTo(p, x, y, 420, G.geo.h * 1.5);
  later(430, () => {
    p.el.style.zIndex = 2 + at;
    if (fits) {
      sfx.tcLand(at);
      anim(p.el, [{ transform: 'none' }, { transform: 'scale(1.05, .9)', offset: 0.4 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      G.tries = 0;
      if (t.kind === 'stack') G.R.k = cake.length + 1;
      mark();
      // done: every layer on (for the middle-sized job, the middle one in; the other two go back in the cupboard)
      if (t.kind === 'middle' || G.pieces.every((q) => q.placed)) cakeDone(t);
      else { save(); setPhase('play'); armHint(); }
      return;
    }
    // out of order: it wobbles, gently, with whatever sits on it, and slides back
    G.tries++;
    sfx.tcWobble();
    const rock = [0, -6, 5, -4, 3, -1.5, 0].map((d) => ({ rotate: `${d}deg` }));
    [p, ...cake.filter((q) => q.stackAt > at)].forEach((q) => anim(q.el, rock, { duration: 900, easing: 'ease-in-out' }));
    if (G.tries <= 2 || t.kind !== 'stack') say(t.kind === 'stack' ? T.wobble : t.kind === 'middle' ? (p.wf > 0.62 ? T.tooBig : T.tooSmall) : T.notThere);
    later(950, () => {
      p.placed = false;
      p.stackAt = null;
      cake.forEach((q) => { if (q.stackAt > at) { q.stackAt--; const s = spotOf(q); moveTo(q, s[0], s[1], 300); } });
      sfx.tcSlide();
      moveTo(p, p.home[0], p.home[1], 480, G.geo.h);
      later(500, () => {
        p.el.style.zIndex = 1;
        setPhase('play');
        mark();
        if (G.tries >= 2) glow(nextPiece());
        armHint();
      });
    });
  });
}
function glow(p) {
  if (!p) return;
  p.el.classList.remove('tc-glow');
  void p.el.offsetWidth;
  p.el.classList.add('tc-glow');
  later(3200, () => p.el.classList.remove('tc-glow'));
}
function cakeDone(t) {
  setPhase('won');
  clearTimeout(G.hintTimer);
  G.topped = true;
  const last = advance();
  G.pieces.filter((q) => !q.placed).forEach((q) => { const a = anim(q.el, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.6)' }], { duration: 400, fill: 'forwards' }); if (!a) q.el.hidden = true; });
  later(350, () => {
    placeTopper();
    anim(G.topper, [{ transform: 'translateY(-60%) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    sfx.chime();
    const g = G.geo, r = G.stage.getBoundingClientRect();
    sparkle(r.left + g.stand.x, r.top + g.stackTop - G.pieces.length * g.h * 0.5, SPARKS, 12, g.Wm * 0.6);
    // the whole cake bounces once
    G.pieces.forEach((q) => anim(q.el, [{ transform: 'none' }, { transform: 'translateY(-4%)', offset: 0.4 }, { transform: 'none' }], { duration: 380, delay: q.stackAt * 40, easing: 'ease-out' }));
    sayThen(t.kind === 'stack' ? T.stackDone : t.kind === 'middle' ? T.middleDone : T.insertDone, 1800, () => next(last));
  });
}
// The job is done: the round counts it at once (so leaving now can't lose it), and the next comes after the praise.
function advance() {
  G.R.i++;
  G.R.k = 0;
  const last = G.R.i >= G.R.tasks.length;
  if (last) G.panel.won();
  save();
  mark();
  return last;
}
function next(last) {
  renderTokens(true);
  if (last) later(500, finish);
  else later(700, () => setJob(true));
}
function tryLine(p) {
  const t = task(), at = G.pieces.filter((q) => q.placed).length, right = p === nextPiece();
  setPhase('move');
  p.placed = true;
  p.at = at;
  p.el.style.zIndex = 30;
  sfx.tcHop(at);
  const [x, y] = spotOf(p);
  moveTo(p, x, y, 520, G.geo.Hm * 0.4);
  later(530, () => {
    p.el.style.zIndex = 2;
    if (right) {
      G.R.k = at + 1;
      G.tries = 0;
      anim(p.el, [{ transform: 'none' }, { transform: 'scale(1.04, .96)', offset: 0.4 }, { transform: 'none' }], { duration: 240 });
      drawBg();
      mark();
      if (G.R.k >= t.n) { lineDone(); return; }
      save();
      setPhase('play');
      armHint();
      return;
    }
    G.tries++;
    sfx.tcGiggle();
    anim(p.el, [0, -5, 5, -4, 3, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 700, easing: 'ease-in-out' });
    if (G.tries <= 2) say(T.lineWrong);
    later(750, () => {
      p.placed = false;
      p.at = null;
      moveTo(p, p.home[0], p.home[1], 520, G.geo.Hm * 0.3);
      later(540, () => { p.el.style.zIndex = 1; setPhase('play'); mark(); if (G.tries >= 2) glow(nextPiece()); armHint(); });
    });
  });
}
function lineDone() {
  setPhase('won');
  clearTimeout(G.hintTimer);
  const last = advance();
  later(300, () => {
    G.pieces.slice().sort((a, b) => a.at - b.at).forEach((q, i) => later(i * 90, () => { sfx.tcHop(i + 3); anim(q.el, [{ transform: 'none' }, { transform: 'translateY(-10%)', offset: 0.4 }, { transform: 'none' }], { duration: 400, easing: 'ease-out' }); }));
    later(600, () => {
      sayThen(T.lineDone, 1600, () => {
        // the photo: a click and a flash
        sfx.tcClick();
        G.flash.hidden = false;
        anim(G.flash, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' });
        later(REDUCED ? 200 : 620, () => { G.flash.hidden = true; next(last); });
      });
    });
  });
}
// A cookie from the jar to the next place along the table; when they reach its end, they're counted.
function addCookie() {
  const t = task(), at = G.pieces.filter((q) => q.placed).length;
  if (at >= t.len) {
    // the table is measured: one more has nowhere to go
    anim(G.jar, [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 400 });
    return;
  }
  const p = G.pieces.find((q) => !q.placed);
  p.placed = true;
  p.at = at;
  p.el.hidden = false;
  const g = G.geo;
  p.el.style.translate = `${g.jar.x - p.ax}px ${g.jar.y - g.jar.w * 0.6 - p.ay}px`;
  const [x, y] = spotOf(p);
  moveTo(p, x, y, 380, g.table.cw * 1.2);
  sfx.tcHop(at);
  G.R.k = at + 1;
  mark();
  later(390, () => sfx.tcLand(at));
  if (G.R.k >= t.len) {
    setPhase('won');
    clearTimeout(G.hintTimer);
    const last = advance();
    later(700, () => {
      const placed = G.pieces.filter((q) => q.placed).sort((a, b) => a.at - b.at), step = canSay() ? 650 : 360;
      placed.forEach((q, i) => later(i * step, () => {
        sfx.tcLand(i);
        say(numSay(i + 1));
        anim(q.el, [{ transform: 'none' }, { transform: 'translateY(-25%)', offset: 0.4 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
        const tg = document.createElement('span');
        tg.className = 'tc-tag';
        tg.textContent = i + 1;
        q.el.append(tg);
      }));
      later(placed.length * step + 300, () => sayThen(fill(T.measureDone, t.len), 1600, () => next(last)));
    });
    return;
  }
  save();
  armHint();
}
function finish() {
  setPhase('done');
  sfx.fanfare();
  confetti(['#FF9CC2', '#9BE3C1', '#D2B7F8', '#FFE48A']);
  G.panel.show(T.done);
}
function newRound(level) {
  G.R = makeRound(level);
  save();
  setJob(true);
}
function renderTokens(pop) {
  const n = G.R ? G.R.tasks.length : 0, done = G.R ? G.R.i : 0;
  if (G.tokenEls.length !== n) {
    G.tokens.textContent = '';
    G.tokenEls = Array.from({ length: n }, () => { const e = document.createElement('span'); e.className = 'tc-tok'; e.innerHTML = levelIcon(4); G.tokens.append(e); return e; });
  }
  G.tokenEls.forEach((e, i) => {
    const was = e.classList.contains('on');
    e.classList.toggle('on', i < done);
    if (pop && !was && i < done) anim(e, [{ transform: 'scale(.3)' }, { transform: 'scale(1.25)', offset: 0.6 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
  });
}

/* ---------- touch ---------- */
const stagePt = (e) => { const r = G.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
// The loose piece under a finger (generous: the nearest one, a little way off still counts), or the jar.
function pieceAt(pt) {
  const t = task();
  if (!t) return null;
  if (t.kind === 'measure') {
    const j = G.geo.jar;
    return j && Math.abs(pt.x - j.x) < j.w * 0.75 && pt.y > j.y - j.w * 1.4 && pt.y < j.y + 20 ? 'jar' : null;
  }
  let best = null, bd = Infinity;
  G.pieces.forEach((p) => {
    if (p.placed || p.busy) return;
    const cx = p.x, cy = p.y - (t.kind === 'line' ? p.h * 0.5 : p.h * 0.4), hw = p.w / 2 + 14, hh = (t.kind === 'line' ? p.h / 2 : p.h) + 16;
    const dx = Math.max(0, Math.abs(pt.x - cx) - hw), dy = Math.max(0, Math.abs(pt.y - cy) - hh), d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = p; }
  });
  return bd < 24 ? best : null;
}
// Let go over the cake (or the line, the table)? Generous: anywhere near.
function onTarget(x, y) {
  const t = task(), g = G.geo;
  if (t.kind === 'line') return y > g.bench.y + 10;
  if (t.kind === 'measure') return true;
  const half = g.Wm * 0.9, topY = g.stackTop - (G.pieces.length + 1.5) * g.h;
  return Math.abs(x - g.stand.x) < half && y > topY && y < g.base + 20;
}
function down(e) {
  if (!G || !G.open || (e.pointerType === 'mouse' && e.button !== 0) || (e.target.closest && e.target.closest('button'))) return;
  if (G.drag && e.isPrimary) endDrag(null);   // a new first finger: a lift that went missing is over
  if (G.drag || G.phase !== 'play') return;
  const pt = stagePt(e), p = pieceAt(pt);
  poke();
  if (!p) return;
  e.preventDefault();
  if (p === 'jar') { addCookie(); return; }
  try { G.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  G.drag = { p, id: e.pointerId, dx: p.x - pt.x, dy: p.y - pt.y, sx: pt.x, sy: pt.y, moved: false };
  p.el.style.zIndex = 40;
  p.el.classList.add('tc-held');
  sfx.pick(3);
}
function move(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  const pt = stagePt(e);
  if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > 10) d.moved = true;
  if (d.moved) moveTo(d.p, pt.x + d.dx, pt.y + d.dy);
}
function up(e) { if (G && G.drag && G.drag.id === e.pointerId) endDrag(e.type === 'pointerup' ? e : null); }
function endDrag(e) {
  const d = G.drag, p = d.p;
  G.drag = null;
  p.el.classList.remove('tc-held');
  p.el.style.zIndex = 1;
  if (e && (!d.moved || onTarget(p.x, p.y - p.h * 0.4))) { tryPiece(p, d.moved ? p.y - p.h * 0.3 : undefined); return; }
  // let go elsewhere (or a lost touch): it goes back to its place
  moveTo(p, p.home[0], p.home[1], e ? 300 : 0);
  if (e) sfx.drop();
}

/* ---------- hints ---------- */
function poke() { G.hints = 0; armHint(); }
function armHint() {
  clearTimeout(G.hintTimer);
  if (!G.open || G.phase !== 'play') return;
  G.hintTimer = setTimeout(() => { if (G && G.open && G.phase === 'play' && !G.el.screen.hidden) { hint(); if (++G.hints < 3) armHint(); } }, G.hints ? 20000 : 12000);
}
function hint() {
  const t = task(), g = G.geo, p = nextPiece();
  if (!t) return;
  const hand = (o) => showHand({ ...o, on: G.stage, size: G.handW });
  if (t.kind === 'measure') { hand({ tap: [g.jar.x, g.jar.y - g.jar.w * 0.5] }); return; }
  if (!p) return;
  const from = [p.x, p.y - (t.kind === 'line' ? p.h * 0.5 : p.h * 0.4)];
  if (t.kind === 'line') { const sp = g.spots[G.pieces.filter((q) => q.placed).length]; hand({ drag: [from, [sp.x, sp.y - p.h * 0.5]] }); return; }
  const cake = G.pieces.filter((q) => q.placed).sort((a, b) => a.stackAt - b.stackAt);
  let at = cake.length;
  if (t.kind === 'middle') at = 1;
  if (t.kind === 'insert') at = cake.filter((q) => q.wf > p.wf).length;
  hand({ drag: [from, [g.stand.x, g.stackTop - (at + 0.5) * g.h]] });
}

/* ---------- the game ---------- */
function renderLevels() {
  renderSizes(G.sizes, LEVELS, G.R ? G.R.level : levelNow(), (x) => levelIcon(x.n), (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    newRound(n);
    renderLevels();
  });
}
function build(el) {
  const stage = el.stage;
  stage.innerHTML = '<canvas class="tc-bg"></canvas><div class="tc-tokens" aria-hidden="true"></div><div class="tc-layer"></div><div class="tc-flash" hidden></div>';
  const sizes = document.createElement('div');
  sizes.className = 'sizes';
  sizes.setAttribute('role', 'radiogroup');
  el.tools.append(sizes);
  G = { el, stage, sizes, bg: stage.querySelector('.tc-bg'), layer: stage.querySelector('.tc-layer'), tokens: stage.querySelector('.tc-tokens'), flash: stage.querySelector('.tc-flash'),
    timers: new Set(), anims: [], gen: 0, open: false, R: null, cur: -1, pieces: [], tokenEls: [], geo: null, phase: 'idle', drag: null, hints: 0, tries: 0 };
  G.stand = document.createElement('canvas');
  G.stand.className = 'tc-stand';
  G.stand.hidden = true;
  G.layer.append(G.stand);
  G.topper = document.createElement('div');
  G.topper.className = 'tc-topper';
  G.topper.hidden = true;
  G.topper.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 14q2-8 10-10" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="20" cy="26" r="12" fill="#D92B43" stroke="${INK}" stroke-width="2.4"/><ellipse cx="15" cy="22" rx="3" ry="4.5" fill="#fff" opacity=".6"/></svg>`;
  G.layer.append(G.topper);
  G.jar = document.createElement('div');
  G.jar.className = 'tc-jar';
  G.jar.hidden = true;
  G.jar.innerHTML = `<svg viewBox="0 0 100 115" aria-hidden="true"><rect x="10" y="24" width="80" height="88" rx="18" fill="rgba(214,236,255,.85)" stroke="${INK}" stroke-width="4"/>
    ${[[30, 92], [52, 96], [72, 90], [40, 72], [62, 74], [50, 52]].map(([x, y]) => `<g transform="translate(${x - 13} ${y - 13}) scale(.26)">${cookieSVG().replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/stroke-width="5"/g, 'stroke-width="12"')}</g>`).join('')}
    <rect x="16" y="34" width="8" height="56" rx="4" fill="#fff" opacity=".6"/><rect x="4" y="8" width="92" height="20" rx="8" fill="#FF8FB1" stroke="${INK}" stroke-width="4"/><rect x="38" y="2" width="24" height="10" rx="5" fill="#FF8FB1" stroke="${INK}" stroke-width="4"/></svg>`;
  G.layer.append(G.jar);
  G.panel = donePanel(el.tray, [{ label: T.again, icon: 'reset', primary: true, onClick: () => newRound(G.R ? G.R.level : levelNow()) }]);
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => stage.addEventListener(t, up));
  addEventListener('blur', () => { if (G && G.open && G.drag) endDrag(null); });
  onLang(() => {
    if (!G) return;
    renderLevels();
    G.pieces.forEach((p) => p.el.setAttribute('aria-label', tr(p.el.classList.contains('tc-princess') ? T.princess : p.el.classList.contains('tc-cookie') ? T.jar : T.layer)));
  });
}
function show() {
  G.open = true;
  const level = levelNow();
  if (!G.R || G.R.level !== level) G.R = loadRound(level) || makeRound(level);
  renderLevels();
  if (G.R.i >= G.R.tasks.length) {
    stopAll();
    clearJob();
    G.cur = -1;
    renderTokens();
    layout();
    setPhase('done');
    G.panel.show(T.done, false);
    return;
  }
  save();
  setJob(G.R.seen !== G.R.i);
  G.R.seen = G.R.i;
  save();
}
function hide() {
  if (!G) return;
  if (G.drag) endDrag(null);
  stopAll();
  G.open = false;
  setPhase('idle');
  save();
}

addGame({
  id: 'tiered-cake',
  name: { en: 'Tiered Cake', pt: 'Bolo de Andares' },
  tile: { color: '#F3E6FF', art: TILE },
  css: `
    #game-tiered-cake .play-stage { border-radius: 18px; touch-action: none; }
    #game-tiered-cake .tc-bg { position: absolute; left: 0; top: 0; pointer-events: none; }
    #game-tiered-cake .tc-layer { position: absolute; inset: 0; pointer-events: none; }
    #game-tiered-cake .tc-piece, #game-tiered-cake .tc-stand, #game-tiered-cake .tc-topper, #game-tiered-cake .tc-jar { position: absolute; left: 0; top: 0; }
    #game-tiered-cake .tc-piece canvas { display: block; width: 100%; height: 100%; }
    #game-tiered-cake .tc-tier { transform-origin: 50% 85%; }
    #game-tiered-cake .tc-princess { transform-origin: 50% 100%; filter: drop-shadow(0 4px 0 rgba(42, 51, 80, .15)); }
    #game-tiered-cake .tc-cookie svg, #game-tiered-cake .tc-topper svg, #game-tiered-cake .tc-jar svg { display: block; width: 100%; height: 100%; }
    #game-tiered-cake .tc-cookie { z-index: 3; }
    #game-tiered-cake .tc-held { filter: drop-shadow(0 12px 10px rgba(42, 51, 80, .35)); }
    #game-tiered-cake .tc-glow { animation: tc-glow 1s ease-in-out 3; }
    @keyframes tc-glow { 50% { filter: drop-shadow(0 0 10px #FFC83D) drop-shadow(0 0 4px #FFC83D); } }
    #game-tiered-cake .tc-topper { z-index: 40; }
    #game-tiered-cake .tc-jar { transform-origin: 50% 100%; }
    #game-tiered-cake .tc-tag { position: absolute; right: -10%; top: -30%; min-width: 1.5em; height: 1.5em; padding: 0 .25em; box-sizing: border-box; display: grid; place-items: center;
      border-radius: .75em; background: #fff; color: ${INK}; box-shadow: 0 0 0 3px ${INK}; font: 800 clamp(13px, 2.2vmin, 20px)/1 var(--font-display); }
    #game-tiered-cake .tc-flash { position: absolute; inset: 0; background: #fff; pointer-events: none; z-index: 60; opacity: 0; }
    #game-tiered-cake .tc-tokens { position: absolute; right: 14px; top: calc(var(--tok) * 1.7); display: flex; gap: calc(var(--tok) * .2); pointer-events: none; }
    #game-tiered-cake .tc-tok { width: var(--tok); height: var(--tok); opacity: .3; filter: grayscale(1); transition: opacity .3s ease, filter .3s ease; }
    #game-tiered-cake .tc-tok svg { display: block; width: 100%; height: 100%; }
    #game-tiered-cake .tc-tok.on { opacity: 1; filter: none; }
  `,
  sounds: SOUNDS_TC,
  build(el) { build(el); },
  show() { show(); },
  hide() { hide(); },
  layout() { layout(); },
  // the iPad may close the page at any moment: a finger let go, and the job saved as it is
  away() { if (G && G.open) { if (G.drag) endDrag(null); save(); } },
  back() { if (G && G.open) armHint(); },
});
