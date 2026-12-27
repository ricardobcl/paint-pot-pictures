// games/mirror-magic.js: Mirror Magic. Symmetric pictures and blank pages with a mirror down the middle, colored with
// the pencil case. At 4 the mirror colors the other side as she colors, like an ink blot. At 5 she colors one side, and
// each shape she colors glows on the other side until she fills it to match, in the same color. At 6+ she joins dots
// to draw the missing half of the picture, then colors it. The blank page has one mirror at 4, two at 5, and at 6+ it
// is a kaleidoscope of four or six. Her coloring of every page is kept, and shows on its card in the book.
const store = gameStore('mirror-magic');
const GAME = 'mirror-magic';
let G = null;   // the game while it's built: its elements, the pad, the page open

/* ---------- the pages: the pictures (tools/gen/game_mirror_magic.py) and the blank ones ---------- */
const ART = (ART_DATA.games && ART_DATA.games[GAME]) || [];
const ORDER = ['heart', 'butterfly', 'ladybug', 'flower', 'crown', 'owl', 'cake', 'rocket', 'mask', 'castle',
  'frog', 'bee', 'bear', 'bunny', 'balloon', 'snowman', 'turtle', 'unicorn', 'tree', 'robot'];
const PICS_MM = ORDER.map((id) => ART.find((a) => a.id === id)).filter(Boolean);
const PT_NAMES = { heart: 'Coração', butterfly: 'Borboleta', ladybug: 'Joaninha', flower: 'Flor', crown: 'Coroa', owl: 'Coruja', cake: 'Bolo', rocket: 'Foguetão', mask: 'Máscara', castle: 'Castelo',
  frog: 'Sapo', bee: 'Abelha', bear: 'Urso', bunny: 'Coelho', balloon: 'Balão', snowman: 'Boneco de neve', turtle: 'Tartaruga', unicorn: 'Unicórnio', tree: 'Árvore de Natal', robot: 'Robô' };
const PT_THE = { heart: 'o coração', butterfly: 'a borboleta', ladybug: 'a joaninha', flower: 'a flor', crown: 'a coroa', owl: 'a coruja', cake: 'o bolo', rocket: 'o foguetão', mask: 'a máscara', castle: 'o castelo',
  frog: 'o sapo', bee: 'a abelha', bear: 'o urso', bunny: 'o coelho', balloon: 'o balão', snowman: 'o boneco de neve', turtle: 'a tartaruga', unicorn: 'o unicórnio', tree: 'a árvore de Natal', robot: 'o robô' };
// Blank pages: n mirrors through the middle. One is the ink blot, two make four copies, four and six a kaleidoscope.
const BLANKS = { mirror: { n: 1 }, mirror2: { n: 2 }, kaleido4: { n: 4 }, kaleido6: { n: 6 } };
const BOOK_BLANKS = { 4: ['mirror'], 5: ['mirror2'], 6: ['kaleido4', 'kaleido6'] };
// The levels: how the pictures play (live mirror, matching, dots), and the tools' width, times their own.
const LEVELS = [
  { n: 4, shown: '4', mode: 'live', keep: 'area', tap: true, size: 1.45 },
  { n: 5, shown: '5', mode: 'match', keep: 'area', tap: false, size: 1.12 },
  { n: 6, shown: '6+', mode: 'dots', keep: null, tap: false, size: 0.8 },
];
const TOOLS = ['crayon', 'pencil', 'marker', 'brush', 'glitter', 'rainbow', 'fill', 'eraser'];
const FAIR = 0.4;          // the share of a picture (its background aside) colored before it can be finished
const FAIR_BLANK = 0.05;   // and of a blank page: something real on it
const L_PAGE = 400;        // the grid a picture's areas are worked out on
const WORDS = {
  pick: { en: 'Pick a page!', pt: 'Escolhe uma página!' },
  live: { en: 'Color one side, and the mirror colors the other!', pt: 'Pinta um lado, e o espelho pinta o outro!' },
  match: { en: 'Color this side, then make the other side the same!', pt: 'Pinta este lado, e depois faz o outro lado igual!' },
  dots: { en: 'Join the dots to draw the other half!', pt: 'Une os pontos para desenhar a outra metade!' },
  nowColor: { en: 'Now color it!', pt: 'Agora pinta!' },
  other: { en: 'Now the other side!', pt: 'Agora o outro lado!' },
  firstHere: { en: 'Color this side first!', pt: 'Pinta primeiro deste lado!' },
  blank: { en: 'Draw, and the mirror draws too!', pt: 'Desenha, e o espelho desenha também!' },
  kaleido: { en: 'Draw a little, and watch the pattern grow!', pt: 'Desenha um pouco e vê o padrão a crescer!' },
  done: { en: 'What a beautiful picture!', pt: 'Que desenho tão bonito!' },
  same: { en: 'Both sides are the same!', pt: 'Os dois lados são iguais!' },
  finished: { en: "I've finished", pt: 'Já acabei' },
  undo: { en: 'Undo', pt: 'Desfazer' },
  more: { en: 'More pages', pt: 'Mais páginas' },
  keep: { en: 'Keep coloring', pt: 'Continuar a pintar' },
  loading: { en: 'Getting the page ready…', pt: 'A preparar a página…' },
  pages: { en: 'Pages', pt: 'Páginas' },
  allPages: { en: 'All the pages', pt: 'Todas as páginas' },
  page: { en: 'The page to color', pt: 'A página para pintar' },
  mirror: { en: 'A blank page with a mirror', pt: 'Uma página em branco com um espelho' },
  mirror2: { en: 'A blank page with two mirrors', pt: 'Uma página em branco com dois espelhos' },
  kaleido4: { en: 'A kaleidoscope with four mirrors', pt: 'Um caleidoscópio com quatro espelhos' },
  kaleido6: { en: 'A kaleidoscope with six mirrors', pt: 'Um caleidoscópio com seis espelhos' },
  level: [
    { en: 'Age 4: a magic mirror colors the other side too', pt: '4 anos: um espelho mágico pinta também o outro lado' },
    { en: 'Age 5: color one side, then make the other side match', pt: '5 anos: pinta um lado, e depois o outro lado igual' },
    { en: 'Age 6 and up: join the dots to draw the other half; kaleidoscopes', pt: '6 anos ou mais: une os pontos para desenhar a outra metade; caleidoscópios' },
  ],
};

/* ---------- what's kept: the level, the tool and color, and each page's drawing and progress ---------- */
const level = () => { const n = store.get('level', 4); return LEVELS.find((l) => l.n === n) || LEVELS[0]; };
const keptTool = () => { const t = store.get('tool', 'crayon'); return TOOLS.includes(t) ? t : 'crayon'; };
const keptColor = () => { const c = store.get('color', PALETTE[8].c); return PALETTE.some((x) => x.c === c) ? c : PALETTE[8].c; };
const isColor = (c) => PALETTE.some((x) => x.c === c);
// A page as she plays it at a level: a blank page is the same at every level; a picture plays each level's way.
function pageInfo(id, lv) {
  if (BLANKS[id]) { const n = BLANKS[id].n; return { id, key: id, kind: 'blank', n, mode: n === 1 ? 'live' : 'fold', lv }; }
  const art = PICS_MM.find((a) => a.id === id);
  if (!art) return null;
  const L0 = LEVELS.find((l) => l.n === lv) || LEVELS[0];
  return { id, key: `${id}@${L0.n}`, kind: 'pic', art, n: 1, mode: L0.mode, lv: L0.n };
}
const validKey = (k) => !!BLANKS[k] || (/^[a-z]+@[456]$/.test(k) && ORDER.includes(k.split('@')[0]));
// Each page's progress, by key: { fin, more (colored more since), used ({ left area: [colors] }), matched ([areas]),
// k (dots joined), joined }. Anything else in it is dropped.
function records() {
  if (G && G.recs) return G.recs;
  const raw = store.get('pages', {}), out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, r] of Object.entries(raw)) {
      if (!validKey(k) || !r || typeof r !== 'object' || Array.isArray(r)) continue;
      const o = {};
      if (r.fin === true) { o.fin = true; o.more = r.more === true; }
      if (r.used && typeof r.used === 'object' && !Array.isArray(r.used)) {
        const used = {};
        for (const [a, list] of Object.entries(r.used)) if (/^\d{1,3}$/.test(a) && Array.isArray(list)) { const cs = [...new Set(list.filter(isColor))].slice(0, 16); if (cs.length) used[a] = cs; }
        if (Object.keys(used).length) o.used = used;
      }
      if (Array.isArray(r.matched)) { const m = [...new Set(r.matched.filter((b) => Number.isInteger(b) && b >= 0 && b < 1000))].slice(0, 400); if (m.length) o.matched = m; }
      if (Number.isInteger(r.k) && r.k > 0 && r.k < 200) o.k = r.k;
      if (r.joined === true) o.joined = true;
      if (Object.keys(o).length) out[k] = o;
    }
  }
  if (G) G.recs = out;
  return out;
}
const saveRecords = () => store.set('pages', records());
const rec = () => { const R = records(), k = G.page.key; return R[k] || (R[k] = {}); };

/* ---------- pictures for the bar and the tile ---------- */
const HEART = heartD(20, 21, 13);
const MLINE = (x = 20) => `<path d="M${x} 2v36" stroke="#4FB3F0" stroke-width="2" stroke-dasharray="3.2 2.6"/>`;
const LEVEL_ICON = [
  // both halves colored at once: the ink blot
  `<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="mm-l4"><path d="${HEART}"/></clipPath><path d="${HEART}" fill="#fff"/>
    <g clip-path="url(#mm-l4)" stroke="#FF5C93" stroke-width="5.5" stroke-linecap="round"><path d="M6 12l10 4M5 20l11 4M8 28l8 3M34 12l-10 4M35 20l-11 4M32 28l-8 3"/></g>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/>${MLINE()}</svg>`,
  // one half colored, the other glowing, waiting to match
  `<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="mm-l5"><path d="M0 0h20v40H0z"/></clipPath><path d="${HEART}" fill="#fff"/>
    <path d="${HEART}" fill="#FF5C93" clip-path="url(#mm-l5)"/><path d="${HEART}" fill="none" stroke="#FFD21F" stroke-width="5" opacity=".75"/>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/>${MLINE()}</svg>`,
  // one half drawn, the other as dots
  `<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="mm-l6"><path d="M0 0h20v40H0z"/></clipPath><path d="${HEART}" fill="#fff" stroke="#fff" stroke-width="3"/>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round" clip-path="url(#mm-l6)"/>
    ${[[26.5, 9.5], [32, 12], [32.5, 19], [27, 26], [20, 33.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="#2A3350"/>`).join('')}${MLINE()}</svg>`,
];
const UNDO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const DONE_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${starD(24, 25, 21, 9.5)}" fill="#fff" stroke="#2A3350" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M16 25.5l5.5 5.5L32.5 19" fill="none" stroke="#1FA35B" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// The tile: a butterfly whose two halves match, either side of a dashed mirror, with a crayon at the left wing.
const TILE = (() => {
  const wing = `<path d="M58 54C52 40 42 24 26 20 12 17 8 32 14 44c5 10 22 14 44 12z" fill="#FF7FB6" ${INKLINE}/>
    <path d="M58 64c-14-2-30 2-36 14-5 11 3 22 14 20 12-2 20-16 22-30z" fill="#8E5CE6" ${INKLINE}/>
    <circle cx="30" cy="36" r="7" fill="#FFD447" ${INKLINE}/><circle cx="36" cy="82" r="5" fill="#5BC4F1" ${INKLINE}/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <g>${wing}</g><g transform="translate(120 0) scale(-1 1)">${wing}</g>
    <ellipse cx="60" cy="64" rx="6" ry="30" fill="#5B4FC4" ${INKLINE}/><circle cx="60" cy="31" r="8" fill="#8E7BEF" ${INKLINE}/>
    <path d="M57 25q-4-10-12-14M63 25q4-10 12-14" fill="none" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
    <path d="M60 4v112" stroke="#4FB3F0" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round" opacity=".9"/>
    <path d="M98 12l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#FFD447" stroke="#2A3350" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M106 34l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z" fill="#FFD447" stroke="#2A3350" stroke-width="1.4" stroke-linejoin="round"/>
  </svg>`;
})();

/* ---------- a picture's page, its areas, and its other half's dots ---------- */
// The page (artPage, mirrored so both sides match exactly; split at 5, so each half has areas of its own), kept for
// the last two pictures opened.
function pageFor(art, split) {
  const k = art.id + (split ? ':split' : '');
  let pg = G.built.get(k);
  if (!pg) {
    pg = artPage(art, { L: L_PAGE, mirror: true, split });
    G.built.set(k, pg);
    while (G.built.size > 2) G.built.delete(G.built.keys().next().value);
  } else { G.built.delete(k); G.built.set(k, pg); }
  return pg;
}
// Each area of the left half and its mirror image on the right.
function partnersOf(A) {
  const to = new Map(), from = new Map();
  for (let a = 0; a < A.n; a++) {
    const [x, y] = A.mid[a];
    if (x >= 50) continue;
    const b = A.at(100 - x, y);
    if (b >= 0 && b !== a) { to.set(a, b); from.set(b, a); }
  }
  return { to, from };
}
// The dots for the missing half: round the outside of the picture's right half, from the top of the middle line to its
// bottom, at its corners and every so often between, in sheet units.
function dotsOf(pg) {
  if (pg.dots !== undefined) return pg.dots;
  pg.dots = null;
  const g = pg.g, Lg = g.L, N = Lg * Lg, paper = pg.colors.length - 1, m = new Uint8Array(N), lab = new Int32Array(N).fill(-1), stack = new Int32Array(N);
  for (let i = 0; i < N; i++) if (g.col[i] !== paper) m[i] = 1;
  let best = -1, bestN = 0;
  for (let s = 0, k = 0; s < N; s++) {   // the biggest piece of the picture
    if (!m[s] || lab[s] >= 0) continue;
    let n = 0, top = 0;
    lab[s] = k;
    stack[top++] = s;
    while (top) {
      const i = stack[--top], x = i % Lg;
      n++;
      for (const j of [x > 0 ? i - 1 : -1, x < Lg - 1 ? i + 1 : -1, i >= Lg ? i - Lg : -1, i < N - Lg ? i + Lg : -1]) if (j >= 0 && m[j] && lab[j] < 0) { lab[j] = k; stack[top++] = j; }
    }
    if (n > bestN) { bestN = n; best = k; }
    k++;
  }
  if (best < 0) return null;
  for (let i = 0; i < N; i++) m[i] = lab[i] === best ? 1 : 0;
  const raw = traceOuter(m, Lg), cnt = raw.length / 2;
  if (cnt < 40) return null;
  const right = (i) => raw[(((i % cnt) + cnt) % cnt) * 2] >= Lg / 2;
  let s0 = 0;
  while (s0 < cnt && right(s0)) s0++;
  if (s0 >= cnt) return null;
  let start = -1, len = 0;
  for (let i = s0 + 1, run = 0, from = 0; i <= s0 + cnt; i++) {
    if (right(i)) { if (!run) from = i; run++; if (run > len) { len = run; start = from; } } else run = 0;
  }
  if (len < 20) return null;
  const pts = [];
  for (let j = 0; j < len; j++) { const q = ((start + j) % cnt) * 2; pts.push([((raw[q] + 0.5) * 100) / Lg, ((raw[q + 1] + 0.5) * 100) / Lg]); }
  pts[0][0] = 50;
  pts[pts.length - 1][0] = 50;
  // the corners (Douglas-Peucker), as few as make the shape, then none too close and none too far apart
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };
  const simplify = (eps) => {
    const keep = new Uint8Array(pts.length), st = [[0, pts.length - 1]];
    keep[0] = keep[pts.length - 1] = 1;
    while (st.length) {
      const [a, b] = st.pop();
      let far = -1, fd = eps;
      for (let i = a + 1; i < b; i++) { const d = segD(pts[i], pts[a], pts[b]); if (d > fd) { fd = d; far = i; } }
      if (far >= 0) { keep[far] = 1; st.push([a, far], [far, b]); }
    }
    return pts.filter((_, i) => keep[i]);
  };
  let eps = 1.6, out = simplify(eps);
  for (let k = 0; k < 12 && out.length > 15; k++) out = simplify((eps *= 1.25));
  const spaced = [out[0]];
  for (let i = 1; i < out.length; i++) {
    const p = out[i], q = spaced[spaced.length - 1], last = i === out.length - 1;
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 5.5) { if (last) spaced[spaced.length - 1] = p; continue; }
    spaced.push(p);
  }
  const dots = [spaced[0]];
  for (let i = 1; i < spaced.length; i++) {
    const a = spaced[i - 1], b = spaced[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14);
    for (let k = 1; k <= n; k++) dots.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  pg.dots = dots.length >= 4 ? dots.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]) : null;
  return pg.dots;
}

/* ---------- the book: every page, as she left it ---------- */
function bookPages(lv) { return [...BOOK_BLANKS[lv], ...PICS_MM.map((a) => a.id)]; }
function showBook() {
  leavePage();
  G.view = 'pages';
  const st = G.el.stage;
  st.dataset.view = 'pages';
  st.dataset.state = 'pages';
  delete st.dataset.page;
  delete st.dataset.mode;
  delete st.dataset.areas;
  backTo('pages');
  G.book.hidden = false;
  G.frame.hidden = G.pad.el.hidden = G.case.hidden = G.clear.hidden = G.ov.hidden = G.kv.hidden = G.catcher.hidden = true;
  G.loading.hidden = true;
  G.done.hide();
  renderBook();
  if (!G.saidPick) { G.saidPick = true; say(WORDS.pick); }
  armHint();
}
function renderBook() {
  const lv = level().n, ids = bookPages(lv), recs = records();
  if (G.bookLv !== lv) {
    G.bookLv = lv;
    G.grid.innerHTML = '';
    G.cards = new Map();
    ids.forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mm-page';
      b.dataset.page = id;
      b.innerHTML = `<canvas></canvas><span class="mm-star" hidden>${STAR}</span>`;
      b.addEventListener('click', () => go(`${GAME}/${id}`));
      G.grid.append(b);
      G.cards.set(id, b);
    });
  }
  words();
  ids.forEach((id) => {
    const b = G.cards.get(id), info = pageInfo(id, lv), r = recs[info.key];
    b.querySelector('.mm-star').hidden = !(r && r.fin);
    b.dataset.fin = r && r.fin ? '1' : '0';
    drawCard(b, info);
  });
}
// A page's card: her coloring, under the picture's lines, or the blank page's mirrors over hers.
function drawCard(b, info) {
  const tok = (b.tok = {});
  loadDrawing(keptDrawing(GAME, info.key)).then((img) => {
    if (b.tok !== tok || !G.shown || G.view !== 'pages') return;
    const S = 150, cv = b.querySelector('canvas'), c = fitCanvas(cv, S, S);
    cv.style.width = cv.style.height = '';   // (the card sizes it)
    c.fillStyle = PAPER;
    c.fillRect(0, 0, S, S);
    if (info.mode === 'fold') { if (img) compose(c, img, S, info.n); mirrorLines(c, S, info.n, 1.4); }
    else {
      if (img) c.drawImage(img, 0, 0, S, S);
      if (info.kind === 'pic') { c.globalCompositeOperation = 'multiply'; c.drawImage(lineArt(info.art), 0, 0, S, S); c.globalCompositeOperation = 'source-over'; }
      mirrorLines(c, S, 1, 1.4);
    }
    b.dataset.colored = img ? '1' : '0';   // (for the tests: what the card shows)
  });
}
// A picture as line art, for its card: white all over, with its outlines and details.
function lineArt(art) {
  let cv = G.lineArt.get(art.id);
  if (!cv) {
    cv = document.createElement('canvas');
    const S = 300;
    cv.width = cv.height = S;
    const c = cv.getContext('2d'), white = { ...art, colors: art.colors.map(() => '#FFFFFF') };
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, S, S);
    c.scale(S / 100, S / 100);
    drawArt(c, white, white, null, 0.9);
    G.lineArt.set(art.id, cv);
  }
  return cv;
}
function freeBook() {
  if (!G.cards) return;
  G.cards.forEach((b) => { b.tok = null; const cv = b.querySelector('canvas'); cv.width = cv.height = 0; });
}

/* ---------- the mirrors ---------- */
// The mirror lines, dashed, on a sheet S px across: n of them through the middle, one of them upright.
function mirrorLines(c, S, n, lw = Math.max(2, S / 260)) {
  c.save();
  c.lineCap = 'round';
  if (n > 1) c.globalAlpha = 0.6;
  const seg = (a) => { const dx = Math.cos(a) * S, dy = Math.sin(a) * S; c.moveTo(S / 2 - dx, S / 2 - dy); c.lineTo(S / 2 + dx, S / 2 + dy); };
  c.beginPath();
  for (let k = 0; k < n; k++) seg(Math.PI / 2 + (k * Math.PI) / n);
  if (n === 1) {   // one mirror: on a white band, to stand out over her coloring
    c.strokeStyle = 'rgba(255,255,255,.75)';
    c.lineWidth = lw * 2.6;
    c.stroke();
  }
  c.strokeStyle = '#4FB3F0';
  c.lineWidth = lw;
  c.setLineDash([lw * 3.4, lw * 2.6]);
  c.stroke();
  c.restore();
}
// Folding: a point anywhere on the sheet, as the one in the first wedge (between straight down and the next mirror,
// going round to the left) that the mirrors show there. With n mirrors there are 2n wedges, each a mirror image of the
// next.
function foldPt(x, y, n) {
  const dx = x - 50, dy = y - 50, r = Math.hypot(dx, dy);
  if (r < 1e-6) return [x, y];
  const w = Math.PI / n;
  let psi = Math.atan2(dy, dx) - Math.PI / 2;
  psi = ((psi % (2 * w)) + 2 * w) % (2 * w);
  if (psi > w) psi = 2 * w - psi;
  return [50 + r * Math.cos(psi + Math.PI / 2), 50 + r * Math.sin(psi + Math.PI / 2)];
}
// With six mirrors the first wedge reaches past the sheet's edge (the corners fold onto it), so the drawing behind it
// covers a bigger square, this many times the sheet, scaled down.
const SPAN = (n) => (n === 6 ? 1.42 : 1);
const toPad = ([x, y], n) => { const s = SPAN(n); return [50 + (x - 50) / s, 50 + (y - 50) / s]; };
// The kaleidoscope: the first wedge of src (her drawing, folded) shown in all 2n, turned and mirrored, on a context of a
// sheet S px across.
function compose(c, src, S, n) {
  const w = Math.PI / n, R = (S / 2) * SPAN(n), d = 0.012;
  c.save();
  c.fillStyle = PAPER;
  c.fillRect(0, 0, S, S);
  for (let k = 0; k < n; k++) for (const flip of [false, true]) {
    const a0 = 2 * k * w - (flip ? w : 0) - d, a1 = a0 + w + 2 * d;
    c.save();
    c.beginPath();
    c.moveTo(S / 2, S / 2);
    for (let q = 0; q <= 10; q++) { const p = a0 + ((a1 - a0) * q) / 10 + Math.PI / 2; c.lineTo(S / 2 + S * Math.cos(p), S / 2 + S * Math.sin(p)); }
    c.closePath();
    c.clip();
    c.translate(S / 2, S / 2);
    c.rotate(2 * k * w);
    if (flip) c.scale(-1, 1);
    c.drawImage(src, -R, -R, 2 * R, 2 * R);
    c.restore();
  }
  c.restore();
}
// The sheet as she sees it in a kaleidoscope, drawn again while she draws and a moment after.
function foldSoon(ms = 0) {
  G.foldUntil = Math.max(G.foldUntil, performance.now() + ms);
  if (!G.foldRaf) G.foldRaf = requestAnimationFrame(foldFrame);
}
function foldFrame() {
  G.foldRaf = 0;
  if (!G.page || G.page.mode !== 'fold' || !G.pad.ready || !G.at) return;
  const S = G.at.S, c = fitCanvas(G.kv, S, S);
  compose(c, G.pad.canvas, S, G.page.n);
  mirrorLines(c, S, G.page.n);
  if (G.pad.drawing || performance.now() < G.foldUntil) G.foldRaf = requestAnimationFrame(foldFrame);
}

/* ---------- a page ---------- */
function openPage(id) {
  const info = pageInfo(id, level().n);
  if (!info) { go(GAME); return; }
  if (G.view === 'page' && G.page && G.page.key === info.key) { layout(); return; }
  leavePage();
  G.view = 'page';
  G.page = info;
  const st = G.el.stage;
  st.dataset.view = 'page';
  st.dataset.state = 'loading';
  st.dataset.page = id;
  st.dataset.mode = info.mode;
  st.dataset.share = st.dataset.colored = '0';
  delete st.dataset.areas;
  delete st.dataset.dots;
  backTo('book');
  G.book.hidden = true;
  G.frame.hidden = G.case.hidden = G.clear.hidden = false;
  G.pad.el.hidden = G.ov.hidden = G.kv.hidden = G.catcher.hidden = true;
  G.loading.hidden = info.kind !== 'pic';
  G.fin.hidden = true;
  G.done.hide();
  G.share = 0;
  G.unsaved = false;
  G.A = null;
  G.pairs = null;
  G.dots = null;
  G.reveal = 1;
  G.glowFlash = null;
  // the paint pot only where there are shapes to fill
  G.box.tools.querySelector('[data-tool="fill"]').hidden = info.kind !== 'pic';
  if (info.kind !== 'pic' && G.pad.tool === 'fill') { G.box.set('crayon', G.box.color); G.pad.tool = 'crayon'; }
  const tok = G.tok = {};
  layout();
  later(() => { if (G.tok === tok && G.shown) ready(info, tok); }, info.kind === 'pic' ? 30 : 0);
}
async function ready(info, tok) {
  const pad = G.pad, st = G.el.stage, r = rec();
  pad.areas = null;
  pad.onLines = null;
  pad.mirror = info.mode === 'live';
  if (info.kind === 'pic') {
    const pg = pageFor(info.art, info.mode === 'match'), A = pictureAreas(pg);
    if (!A) { go(GAME); return; }
    G.A = A;
    pad.areas = A;
    // for the tests: each area as [x, y] well inside it, its share of the sheet in %, the sheet's sides it touches, and
    // its box, in sheet units
    const r1 = (v) => Math.round(v * 10) / 10, U = A.L / 100;
    st.dataset.areas = JSON.stringify(A.mid.map((m, a) => [r1(m[0]), r1(m[1]), r1((A.size[a] / (A.L * A.L)) * 100), A.edge[a], ...A.box[a].map((v, i) => r1((v + (i > 1 ? 1 : 0)) / U))]));
    if (info.mode === 'match') {
      G.pairs = partnersOf(A);
      st.dataset.pairs = JSON.stringify([...G.pairs.to]);
      G.used = new Map();
      G.matched = new Set();
      if (r.used) for (const [a, cs] of Object.entries(r.used)) if (G.pairs.to.has(+a)) G.used.set(+a, new Set(cs));
      if (r.matched) r.matched.forEach((b) => { if (G.pairs.from.has(b)) G.matched.add(b); });
    }
    if (info.mode === 'dots') {
      G.dots = dotsOf(pg);
      G.dotK = G.dots ? Math.max(1, Math.min(G.dots.length, r.k || 1)) : 0;
      G.joined = !G.dots || r.joined === true || G.dotK >= G.dots.length;
      if (G.joined && G.dots) G.dotK = G.dots.length;
      G.reveal = G.joined ? 1 : 0;
      st.dataset.dots = JSON.stringify(G.dots || []);
    }
  }
  pad.onLines = (c, S) => sheetLines(c, S);
  G.loading.hidden = true;
  if (info.mode === 'fold') { G.kv.hidden = false; pad.el.style.visibility = 'hidden'; }
  else { pad.el.style.visibility = ''; }
  pad.el.hidden = false;
  pad.enabled = false;
  layout();
  pad.redrawLines();
  useLevel();
  const img = await loadDrawing(keptDrawing(GAME, info.key));
  if (G.tok !== tok || !G.shown) return;
  pad.load(img);
  if (info.mode === 'fold') foldSoon(100);
  setMode();
  measure();
  const fin = r.fin && !r.more && (G.share >= (info.kind === 'pic' ? FAIR : FAIR_BLANK) || allMatched());
  if (fin) { G.done.show(doneWords(), false); st.dataset.state = 'done'; G.fin.hidden = true; }
  else {
    const said = info.kind === 'pic' ? info.mode : info.mode === 'fold' && info.n > 2 ? 'kaleido' : 'blank';
    if (!G.said.has(said)) { G.said.add(said); say(said === 'dots' && G.joined ? WORDS.nowColor : WORDS[said]); }
  }
  if (!store.get('taught', false) && G.share === 0 && st.dataset.state === 'color') later(() => { if (G.page === info && !pad.strokes) demo(); }, 1600);
  drawOverlay();
  armHint();
}
// What she can do now: color (the pad), join dots (the catcher, all over), fill the other side (the catcher, on the
// right half) or draw in a kaleidoscope (the catcher, folding her strokes).
function setMode() {
  const info = G.page, st = G.el.stage, pad = G.pad;
  const dots = info.mode === 'dots' && !G.joined;
  pad.enabled = info.mode !== 'fold' && !dots;
  G.catcher.hidden = !(dots || info.mode === 'fold' || info.mode === 'match');
  G.catcher.dataset.part = info.mode === 'match' ? 'right' : 'all';
  G.ov.hidden = !(info.mode === 'match' || info.mode === 'dots');
  st.dataset.state = dots ? 'dots' : 'color';
  st.dataset.dotk = G.dotK || 0;
  layout();
  overlaySoon();
}
// Leaving a page: what she drew is kept.
function leavePage() {
  if (G.view !== 'page') return;
  endFold();
  G.pad.cancel();
  disarmClear();
  saveNow();
  G.tok = null;
  G.A = null;
  G.pad.areas = null;
  G.pad.onLines = null;
  G.pad.mirror = false;
  G.view = null;
  G.page = null;
  G.drag = null;
  cancelAnimationFrame(G.ovRaf);
  G.ovRaf = 0;
  cancelAnimationFrame(G.foldRaf);
  G.foldRaf = 0;
  stopHint();
  G.done.hide();
}
function useLevel() {
  const lv = level(), pad = G.pad, info = G.page;
  if (!info) return;
  const pic = info.kind === 'pic';
  pad.keepIn = pic ? lv.keep : null;
  pad.tapFills = pic && lv.tap;
  pad.size = lv.size * (info.mode === 'fold' ? SPAN(info.n) : 1);
  G.el.stage.dataset.level = lv.n;
}

/* ---------- the lines over the coloring: the picture's, and the mirror ---------- */
function sheetLines(c, S) {
  const info = G.page;
  if (!info) return;
  // the mirror: under the picture's lines, which stay crisp; at 5 over them, as the halves' own line runs down it
  if (info.mode !== 'fold' && info.mode !== 'match') mirrorLines(c, S, info.n);
  if (G.A) {
    if (info.mode === 'dots' && G.reveal < 1) {
      // the left half drawn, the right half still to find (it fades in once the dots are joined)
      c.save();
      c.beginPath();
      c.rect(0, 0, S / 2, S);
      c.clip();
      G.A.drawLines(c, S);
      c.restore();
      if (G.reveal > 0) {
        c.save();
        c.globalAlpha = G.reveal;
        c.beginPath();
        c.rect(S / 2, 0, S / 2, S);
        c.clip();
        G.A.drawLines(c, S);
        c.restore();
      }
    } else G.A.drawLines(c, S);
  }
  if (info.mode === 'match') mirrorLines(c, S, info.n);
}

/* ---------- the overlay: the glow of shapes to match (5), and the dots (6+) ---------- */
function overlaySoon() { if (!G.ovRaf) G.ovRaf = requestAnimationFrame(overlayFrame); }
function overlayFrame(now) {
  G.ovRaf = 0;
  const busy = drawOverlay(now);
  if (busy && !REDUCED && G.shown && !document.hidden) G.ovRaf = requestAnimationFrame(overlayFrame);
}
// Returns whether something on it pulses, and so wants another frame.
function drawOverlay(now = performance.now()) {
  if (!G.page || !G.at || G.ov.hidden) return false;
  const S = G.at.S, c = fitCanvas(G.ov, S, S), info = G.page;
  c.clearRect(0, 0, S, S);
  const pulse = REDUCED ? 0.6 : 0.5 + 0.5 * Math.sin(now / 420);
  let busy = false;
  if (info.mode === 'match' && G.A) {
    const A = G.A, list = pending();
    if (G.glowFlash && now < G.glowFlash.until) list.push(G.glowFlash.a);
    G.el.stage.dataset.pending = JSON.stringify(pending());
    if (list.length) {
      busy = true;
      c.save();
      c.scale(S / A.L, S / A.L);
      list.forEach((b) => {
        const big = A.edge[b] >= 2 ? 0.45 : 1;   // the paper round the picture: a gentler glow
        c.fillStyle = `rgba(255, 214, 71, ${(0.22 + 0.2 * pulse) * big})`;
        c.fill(A.path[b], 'evenodd');
        c.strokeStyle = `rgba(255, 196, 20, ${0.55 + 0.4 * pulse})`;
        c.lineWidth = (S / 90) * (A.L / S);
        c.lineJoin = 'round';
        c.stroke(A.path[b]);
      });
      c.restore();
    }
  }
  if (info.mode === 'dots' && G.dots && G.reveal < 1) {
    const d = G.dots, s = S / 100, k = G.dotK, a = 1 - G.reveal, R = Math.max(5, S / 120);
    c.save();
    c.globalAlpha = a;
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = DOT_INK;
    c.lineWidth = Math.max(3, S / 200);
    c.beginPath();
    for (let i = 0; i < k; i++) c[i ? 'lineTo' : 'moveTo'](d[i][0] * s, d[i][1] * s);
    c.stroke();
    d.forEach(([x, y], i) => {
      c.fillStyle = i < k ? DOT_INK : '#2A3350';
      c.beginPath();
      c.arc(x * s, y * s, i === k ? R * 1.35 : R, 0, 2 * Math.PI);
      c.fill();
    });
    if (k < d.length && !G.joined) {   // the next one: a ring that breathes
      busy = true;
      const [x, y] = d[k];
      c.strokeStyle = DOT_INK;
      c.lineWidth = 2.5;
      c.globalAlpha = a * (0.35 + 0.5 * (1 - pulse));
      c.beginPath();
      c.arc(x * s, y * s, R * (2.2 + 1.2 * pulse), 0, 2 * Math.PI);
      c.stroke();
    }
    c.restore();
  }
  return busy;
}

/* ---------- at 5: the other side, filled to match ---------- */
// Filling a shape on the right copies her coloring of its partner across, as a mirror shows it: the copy is a fill
// with a tool of this game's own, whose paint is a mirrored picture of the left side, kept by number in G.copies.
addPencil('mm-copy', {
  w: 0, fills: true, alpha: 1, name: { en: 'Mirror', pt: 'Espelho' },
  paint(c, j) {
    const im = G && G.copies.get(j.ps.color);
    if (!im) return;
    const [x0, y0, x1, y1] = im.box;
    j.each(c, () => c.drawImage(im.cv, x0, y0, x1 - x0, y1 - y0));
  },
});
function copyAcross(b, x, y) {
  const pad = G.pad, A = G.A, W = pad.canvas.width, H = pad.canvas.height, U = W / A.L, bx = A.box[b];
  pad.cancel();
  const x0 = Math.max(0, Math.floor(bx[0] * U) - 2), y0 = Math.max(0, Math.floor(bx[1] * U) - 2);
  const x1 = Math.min(W, Math.ceil((bx[2] + 1) * U) + 2), y1 = Math.min(H, Math.ceil((bx[3] + 1) * U) + 2);
  if (x1 <= x0 || y1 <= y0) return;
  const cv = document.createElement('canvas');
  cv.width = x1 - x0;
  cv.height = y1 - y0;
  const c = cv.getContext('2d');
  c.setTransform(-1, 0, 0, 1, W - x0, -y0);
  c.drawImage(pad.canvas, 0, 0);
  const id = 'mm-copy:' + G.copyN++;
  G.copies.set(id, { cv, box: [x0, y0, x1, y1] });
  if (G.copies.size > 40) G.copies.delete(G.copies.keys().next().value);   // long since drawn for good (24 can be undone)
  const tool = pad.tool, col = pad.color;
  pad.tool = 'mm-copy';
  pad.color = id;
  try { pad.fillAt(x, y); } finally { pad.tool = tool; pad.color = col; }
}
// The shapes on the right whose partner on the left she has colored, and that aren't filled yet.
function pending() {
  if (!G.pairs) return [];
  const out = [];
  G.pairs.to.forEach((b, a) => { if (G.used.has(a) && !G.matched.has(b)) out.push(b); });
  return out;
}
function allMatched() {
  if (!G.pairs || !G.A) return false;
  let any = false;
  for (const [a, b] of G.pairs.to) { if (G.A.edge[a] >= 2) continue; any = true; if (!G.used.has(a) || !G.matched.has(b)) return false; }
  return any;
}
// A finger on the right half: the shape there fills, if its partner is colored and she has its color.
function matchTap(x, y) {
  G.pad.cancel();   // a fill still spreading on the left: done now, so its partner knows its color
  const A = G.A, b = A ? A.at(x, y) : -1, a = b >= 0 && G.pairs ? G.pairs.from.get(b) : undefined;
  stopHint();
  disarmClear();
  if (a === undefined) return;
  const pad = G.pad, cols = G.used.get(a);
  if (pad.tool === 'eraser') {   // rubbing out the other side works too
    pad.fillAt(x, y);
    G.matched.delete(b);
    saveMatch();
    changed();
    return;
  }
  if (!cols) {   // its partner isn't colored yet: that one glows for a moment
    sfx.oops();
    G.glowFlash = { a, until: performance.now() + 1400 };
    overlaySoon();
    if (!G.saidFirst) { G.saidFirst = true; say(WORDS.firstHere); }
    armHint();
    return;
  }
  if (!cols.has(pad.color)) {   // another color: it doesn't take, and the one it wants wiggles
    sfx.oops();
    const want = [...cols].pop(), sw = G.box.colors.querySelector(`.pc-swatch[data-color="${want}"]`);
    if (sw && !REDUCED) sw.animate([{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '12deg' }, { rotate: '-8deg' }, { rotate: '0deg' }], { duration: 600, easing: 'ease-in-out' });
    G.wrong = (G.wrong || 0) + 1;
    const nm = paletteName(want);
    if (nm && G.wrong % 2 === 1) say(nm);
    armHint();
    return;
  }
  copyAcross(b, x, y);
  G.matched.add(b);
  sfx.mmMatch(G.matched.size);
  const r = G.el.stage.getBoundingClientRect();
  sparkle(r.left + G.at.x + (A.mid[b][0] * G.at.S) / 100, r.top + G.at.y + (A.mid[b][1] * G.at.S) / 100, [pad.color, ...SPARKS], 6, 34);
  saveMatch();
  changed();
  if (allMatched()) later(() => { if (G.page && G.page.mode === 'match' && allMatched() && G.done.el.hidden) finish(); }, 500);
}
function saveMatch() {
  const r = rec();
  r.used = {};
  G.used.forEach((cs, a) => { r.used[a] = [...cs]; });
  r.matched = [...G.matched];
  saveRecords();
}

/* ---------- at 6+: joining the dots ---------- */
function dotsDown(e, x, y) {
  if (G.drag && (!e.isPrimary || G.drag.id === e.pointerId)) return;
  G.drag = { id: e.pointerId };
  try { G.catcher.setPointerCapture(e.pointerId); } catch (err) { /* taps still work */ }
  reachDot(x, y, true);
}
function reachDot(x, y, tap) {
  const d = G.dots;
  if (!d || G.joined || G.dotK >= d.length) return;
  const s = G.at.S / 100, far = (i) => Math.hypot((d[i][0] - x) * s, (d[i][1] - y) * s);
  if (far(G.dotK) < 34) { joinDot(); return; }
  if (tap && d.some((_, i) => i > G.dotK && far(i) < 26)) { sfx.oops(); G.nudge = performance.now(); armHint(); }
}
function joinDot() {
  const d = G.dots, k = G.dotK, r = G.el.stage.getBoundingClientRect(), [x, y] = d[k];
  stopHint();
  sfx.dot(k);
  sparkle(r.left + G.at.x + (x * G.at.S) / 100, r.top + G.at.y + (y * G.at.S) / 100, SPARKS, 5, 30);
  G.dotK = k + 1;
  G.el.stage.dataset.dotk = G.dotK;
  rec().k = G.dotK;
  if (G.dotK >= d.length) {
    G.joined = true;
    rec().joined = true;
    saveRecords();
    later(revealHalf, 300);
  } else saveRecords();
  overlaySoon();
  armHint();
}
// Joined up: the other half's lines fade in, then she colors it.
function revealHalf() {
  if (!G.page || G.page.mode !== 'dots') return;
  const page = G.page, t0 = performance.now();
  sfx.magic();
  const step = (now) => {
    if (G.page !== page) return;
    G.reveal = REDUCED ? 1 : Math.min(1, (now - t0) / 1100);
    G.pad.redrawLines();
    drawOverlay(now);
    if (G.reveal < 1) G.revRaf = requestAnimationFrame(step);
    else {
      setMode();
      const r = G.el.stage.getBoundingClientRect();
      sparkle(r.left + G.at.x + G.at.S * 0.75, r.top + G.at.y + G.at.S * 0.5, SPARKS, 10, 70);
      say(WORDS.nowColor);
      armHint();
    }
  };
  G.revRaf = requestAnimationFrame(step);
}

/* ---------- in a kaleidoscope: her strokes, folded into the first wedge ---------- */
function foldDown(e, x, y) {
  if (G.drag) { if (!e.isPrimary || G.drag.id === e.pointerId) return; endFold(); }
  try { G.catcher.setPointerCapture(e.pointerId); } catch (err) { /* it still draws without */ }
  G.drag = { id: e.pointerId, fold: true };
  const n = G.page.n;
  G.pad.begin(...toPad(foldPt(x, y, n), n));
  foldSoon();
}
function foldMove(e) {
  const n = G.page.n, list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const q of list.length ? list : [e]) { const [x, y] = sheetPt(q); G.pad.to(...toPad(foldPt(x, y, n), n)); }
  if (e.timeStamp - G.lastSound > 85) { G.lastSound = e.timeStamp; sfx.mmScratch(G.pad.tool, Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 14)); }
  foldSoon();
}
function endFold() {
  if (!G.drag || !G.drag.fold) return;
  G.drag = null;
  G.pad.end();
  foldSoon(700);
}

/* ---------- the catcher: fingers on the sheet when the pad isn't the one listening ---------- */
const sheetPt = (e) => { const r = G.el.stage.getBoundingClientRect(); return [((e.clientX - r.left - G.at.x) / G.at.S) * 100, ((e.clientY - r.top - G.at.y) / G.at.S) * 100]; };
function catchDown(e) {
  if (!G.page || !G.at || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault();
  const [x, y] = sheetPt(e), mode = G.page.mode;
  if (mode === 'fold') foldDown(e, x, y);
  else if (mode === 'dots' && !G.joined) dotsDown(e, x, y);
  else if (mode === 'match' && (e.isPrimary || !G.pad.drawing)) matchTap(x, y);   // a palm there leaves her stroke alone
}
function catchMove(e) {
  if (!G.drag || e.pointerId !== G.drag.id || !G.page) return;
  if (G.drag.fold) foldMove(e);
  else { const [x, y] = sheetPt(e); reachDot(x, y, false); }
}
function catchUp(e) {
  if (!G.drag || e.pointerId !== G.drag.id) return;
  if (G.drag.fold) {
    if (e.type === 'pointerup') { const n = G.page.n, [x, y] = sheetPt(e); G.pad.to(...toPad(foldPt(x, y, n), n)); }
    endFold();
  } else G.drag = null;
}

/* ---------- keeping her coloring ---------- */
function saveSoon() { clearTimeout(G.saveTimer); G.saveTimer = setTimeout(saveNow, 1200); }
function saveNow() {
  clearTimeout(G.saveTimer);
  const info = G.page;
  if (!info || !G.unsaved || !G.pad.ready) return;
  if (G.pad.drawing) { saveSoon(); return; }   // after this stroke
  G.unsaved = false;
  const cov = G.pad.coverage();
  if (cov.all < 0.002) { forgetDrawing(GAME, info.key); G.el.stage.dataset.saved = '1'; }
  else G.el.stage.dataset.saved = keepDrawing(GAME, info.key, G.pad) ? '1' : '0';
}
// How much she has colored: of a picture, its background aside (or of the sheet, if that's more); of a blank page, of
// the sheet (in a kaleidoscope, of all the wedges).
function measure() {
  const info = G.page, st = G.el.stage;
  if (!info || !G.pad.ready) return;
  const cov = G.pad.coverage(), A = G.A;
  if (A && cov.areas) {
    let fg = 0, on = 0;
    A.size.forEach((sz, a) => { if (A.edge[a] < 2) { fg += sz; on += sz * cov.areas[a]; } });
    G.share = Math.max(fg ? on / fg : 0, cov.all);
    if (G.pairs && G.recheck) {   // after the eraser or undo: a shape on the left with no color left isn't colored, one on the right not filled
      const only = G.recheck.area;
      let moved = false;
      G.used.forEach((_, a) => { if ((only === undefined || only === a) && cov.areas[a] < (only === undefined ? 0.004 : 0.03) && A.size[a] > 30) { G.used.delete(a); moved = true; } });
      // (a copy across has as much color as its partner, so one with much less was undone)
      if (only === undefined) G.matched.forEach((b) => { if (cov.areas[b] < Math.max(0.01, 0.5 * (cov.areas[G.pairs.from.get(b)] || 0)) && A.size[b] > 30) { G.matched.delete(b); moved = true; } });
      if (moved) saveMatch();
    }
    G.recheck = null;
    if (G.pairs) { st.dataset.matched = G.matched.size; st.dataset.used = G.used.size; }
  } else G.share = info.mode === 'fold' ? Math.min(1, cov.all * info.n * 2) : cov.all;
  st.dataset.colored = Math.round(cov.all * 100);
  st.dataset.share = Math.round(G.share * 100);
  st.dataset.strokes = G.pad.strokes;
  G.undoBtn.disabled = !G.pad.canUndo;
  const fair = info.kind === 'pic' ? FAIR : FAIR_BLANK;
  const can = G.share >= fair && G.done.el.hidden && st.dataset.state === 'color' && !(info.mode === 'match' && pending().length);
  if (can && G.fin.hidden && !REDUCED) G.fin.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  G.fin.hidden = !can;
  st.dataset.finishable = can ? '1' : '0';
  overlaySoon();
}
function changed() {
  G.unsaved = true;
  if (!G.done.el.hidden) {   // more coloring after the celebration: the panel makes way
    G.done.hide();
    const r = rec();
    if (r.fin) { r.more = true; saveRecords(); }
  }
  if (G.el.stage.dataset.state === 'done') G.el.stage.dataset.state = 'color';
  measure();
  saveSoon();
  armHint();
}
// She finished a stroke or a fill on the pad: at 5, a shape on the left she colors has a partner to fill.
function stroked(o) {
  if (o.fill && o.tool !== 'mm-copy') sfx.mmFill();
  if (o.tool === 'mm-copy') return;   // (matchTap does the rest)
  if (o.tool === 'eraser' && o.area >= 0) { G.recheck = { area: o.area }; if (G.pairs && G.pairs.to.has(o.area)) G.matched.delete(G.pairs.to.get(o.area)); }
  if (G.pairs && o.area >= 0 && G.pairs.to.has(o.area) && o.tool !== 'eraser') {
    const fresh = !G.used.has(o.area);
    if (fresh) G.used.set(o.area, new Set());
    G.used.get(o.area).add(G.pad.color);
    G.matched.delete(G.pairs.to.get(o.area));   // changed: the other side glows again, to be made the same
    saveMatch();
    if (fresh && !G.saidOther) { G.saidOther = true; say(WORDS.other); }
  }
  if (G.page && G.page.mode === 'fold') foldSoon(700);
  changed();
}
const picName = (info) => ({ en: info.art.name, pt: PT_NAMES[info.id] || info.art.name });
const doneWords = () => {
  const info = G.page;
  if (info.kind === 'pic' && info.mode === 'match') return WORDS.same;
  if (info.kind === 'pic') return { en: fill(UI.youColored.en, { name: 'the ' + info.art.name.toLowerCase() }), pt: fill(UI.youColored.pt, { name: PT_THE[info.id] || info.art.name }) };
  return WORDS.done;
};
function finish() {
  const info = G.page;
  if (!info || !G.done.el.hidden) return;
  const fair = info.kind === 'pic' ? FAIR : FAIR_BLANK;
  if (!(info.mode === 'match' ? allMatched() || (G.share >= fair && !pending().length) : G.share >= fair)) return;
  G.pad.cancel();
  saveNow();
  const r = rec(), first = !r.fin;
  r.fin = true;
  r.more = false;
  saveRecords();
  G.fin.hidden = true;
  G.el.stage.dataset.state = 'done';
  G.el.stage.dataset.finishable = '0';
  sfx.fanfare();
  confetti(PALETTE.slice(0, 9).map((x) => x.c));
  G.done.show(doneWords(), true, first);
  say(info.mode === 'match' ? WORDS.same : WORDS.done);
  stopHint();
}
function keepColoring() {
  G.done.hide();
  G.el.stage.dataset.state = 'color';
  if (G.page) { const r = rec(); if (r.fin) { r.more = true; saveRecords(); } }
  measure();
}

/* ---------- starting again: tap twice ---------- */
function disarmClear() {
  clearTimeout(G.armTimer);
  G.armTimer = 0;
  G.clear.classList.remove('armed');
  G.clear.querySelector('.lbl').textContent = t('startOver');
}
function tapClear() {
  const info = G.page;
  if (!info || !G.pad.ready) return;
  if (G.armTimer) {
    disarmClear();
    endFold();
    G.pad.clear();
    forgetDrawing(GAME, info.key);
    const R = records();
    delete R[info.key];
    saveRecords();
    G.unsaved = false;
    G.done.hide();
    if (G.pairs) { G.used.clear(); G.matched.clear(); }
    if (info.mode === 'dots' && G.dots) { G.dotK = 1; G.joined = false; G.reveal = 0; G.pad.redrawLines(); }
    sfx.clear();
    setMode();
    if (info.mode === 'fold') foldSoon(100);
    measure();
    return;
  }
  if (!G.pad.strokes && G.share === 0 && !(G.dotK > 1)) return;
  G.clear.classList.add('armed');
  G.clear.querySelector('.lbl').textContent = t('tapAgainClear');
  G.armTimer = setTimeout(disarmClear, 3000);
}

/* ---------- showing her how, and hints ---------- */
function later(f, ms) { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; }
function stopHint() { clearTimeout(G.hint); G.hint = 0; hideHand(); }
const scr = (x, y) => { const r = G.el.stage.getBoundingClientRect(); return [r.left + G.at.x + (x * G.at.S) / 100, r.top + G.at.y + (y * G.at.S) / 100]; };
// After a quiet spell: in the book, a hand taps the first page; on a blank page it colors; at 5 it taps a shape that
// glows; at 6+ the next dot; on a page colored enough, the finished button, once. Never more than once each.
function armHint() {
  clearTimeout(G.hint);
  G.hint = setTimeout(() => {
    if (!G.shown || G.pad.drawing || G.drag) return;
    const st = G.el.stage, info = G.page;
    if (G.view === 'pages' && !G.hinted.has('pages') && ![...G.cards.values()].some((b) => b.dataset.colored === '1')) {
      G.hinted.add('pages');
      const first = G.grid.firstElementChild;
      if (first && first.getBoundingClientRect().top < innerHeight) showHand({ tap: first });
    } else if (G.view === 'page' && info && G.at) {
      const key = info.key;
      if (st.dataset.state === 'dots' && G.dots && !G.hinted.has('dot' + G.dotK + key)) { G.hinted.add('dot' + G.dotK + key); showHand({ tap: scr(...G.dots[G.dotK]) }); }
      else if (st.dataset.state === 'color') {
        const wait = pending();
        if (wait.length && !G.hinted.has('match' + wait[0] + key)) { G.hinted.add('match' + wait[0] + key); showHand({ tap: scr(...G.A.mid[wait[0]]) }); }
        else if (G.share === 0 && !G.hinted.has('color' + key)) { G.hinted.add('color' + key); demo(); }
        else if (!G.fin.hidden && !G.hinted.has('fin' + key)) { G.hinted.add('fin' + key); showHand({ tap: G.fin }); }
      }
    }
  }, 12000);
}
// A hand colors to and fro: across the biggest shape on the left, or on a blank page's left side.
function demo() {
  if (!G.page || !G.pad.ready || G.view !== 'page' || !G.at) return;
  store.set('taught', true);
  const A = G.A;
  let pts = [[18, 40], [38, 46], [20, 54], [36, 60]];
  if (A) {
    let best = -1;
    for (let a = 0; a < A.n; a++) if (A.edge[a] < 2 && A.mid[a][0] < 47 && (best < 0 || A.size[a] > A.size[best])) best = a;
    if (best >= 0) {
      const [mx, my] = A.mid[best], b = A.box[best], U = A.L / 100, w = (b[2] - b[0]) / U, h = (b[3] - b[1]) / U;
      pts = [[-0.3, -0.12], [0.3, -0.05], [-0.25, 0.05], [0.28, 0.12]].map(([fx, fy]) => { const x = mx + fx * Math.min(w, 30), y = my + fy * Math.min(h, 24); return A.at(x, y) === best ? [x, y] : [mx, my]; });
    }
  } else if (G.page.mode === 'fold') pts = [[30, 70], [42, 82], [24, 86], [36, 94]];
  showHand({ drag: pts.map(([x, y]) => scr(x, y)), size: 64 });
}

/* ---------- the way back: to the book from a page, to the games from the book ---------- */
function backTo(where) {
  const a = G.back, lbl = a.querySelector('.lbl');
  if (where === 'book') {
    a.setAttribute('href', '#' + GAME);
    delete a.dataset.tAria;
    delete lbl.dataset.t;
    a.setAttribute('aria-label', tr(WORDS.allPages));
    lbl.textContent = tr(WORDS.pages);
  } else {
    a.setAttribute('href', '#');
    a.dataset.tAria = 'allGames';
    lbl.dataset.t = 'games';
    a.setAttribute('aria-label', t('allGames'));
    lbl.textContent = t('games');
  }
}

/* ---------- laying out: the page and the pencil case beside it, or under it when the iPad is upright ---------- */
function layout() {
  if (!G || !G.shown) return;
  const st = G.el.stage, sw = st.clientWidth, sh = st.clientHeight;
  if (!sw || !sh || G.view !== 'page') return;
  const side = sw > sh * 1.08, cs = G.case, gap = 8, pad = 10;
  cs.classList.toggle('side', side);
  cs.classList.toggle('below', !side);
  let B = 56;
  if (side) B = Math.max(40, Math.min(56, Math.floor((sh - 32 - 5 * gap - 14) / 5), Math.floor((sw * 0.42 - 5 * gap - 16) / 6)));
  else B = Math.max(36, Math.min(56, Math.floor((sw - 16 - 9 * gap - 28) / 10)));
  cs.style.setProperty('--pc-s', B + 'px');
  cs.style.setProperty('--pc-gap', gap + 'px');
  const cw = cs.offsetWidth, ch = cs.offsetHeight;
  let S, x, y, kx, ky;
  if (side) {
    S = Math.floor(Math.min(sh - 16 - 2 * pad, sw - cw - 40 - 2 * pad));
    const total = S + 2 * pad + 28 + cw;
    x = Math.max(8, (sw - total) / 2);
    y = (sh - S - 2 * pad) / 2;
    kx = x + S + 2 * pad + 28;
    ky = (sh - ch) / 2;
  } else {
    S = Math.floor(Math.min(sw - 16 - 2 * pad, sh - ch - 28 - 2 * pad));
    const total = S + 2 * pad + 18 + ch;
    y = Math.max(6, (sh - total) / 2);
    x = (sw - S - 2 * pad) / 2;
    kx = (sw - cw) / 2;
    ky = y + S + 2 * pad + 18;
  }
  S = Math.max(120, S);
  G.frame.style.translate = `${x}px ${y}px`;
  G.frame.style.width = G.frame.style.height = S + 2 * pad + 'px';
  cs.style.translate = `${Math.round(kx)}px ${Math.round(ky)}px`;
  G.at = { x: x + pad, y: y + pad, S };
  const info = G.page;
  if (!G.pad.el.hidden) {
    // in a kaleidoscope with six mirrors the drawing behind the sheet is bigger than it (see SPAN), and out of sight
    const sp = info && info.mode === 'fold' ? SPAN(info.n) : 1;
    G.pad.place(x + pad - (S * (sp - 1)) / 2, y + pad - (S * (sp - 1)) / 2, S * sp);
  }
  for (const el of [G.ov, G.kv]) { el.style.translate = `${x + pad}px ${y + pad}px`; el.style.width = el.style.height = S + 'px'; }
  const half = G.catcher.dataset.part === 'right';
  G.catcher.style.translate = `${x + pad + (half ? S / 2 : 0)}px ${y + pad}px`;
  G.catcher.style.width = (half ? S / 2 : S) + 'px';
  G.catcher.style.height = S + 'px';
  if (info && info.mode === 'fold' && G.pad.ready) foldSoon();
  if (!G.ov.hidden) drawOverlay();
}

/* ---------- words, in her language ---------- */
function words() {
  if (!G) return;
  G.loading.textContent = tr(WORDS.loading);
  G.undoBtn.setAttribute('aria-label', tr(WORDS.undo));
  G.fin.setAttribute('aria-label', tr(WORDS.finished));
  G.pad.el.setAttribute('aria-label', tr(WORDS.page));
  G.catcher.setAttribute('aria-label', tr(WORDS.page));
  if (G.cards) G.cards.forEach((b, id) => { const info = pageInfo(id, level().n); b.setAttribute('aria-label', info.kind === 'pic' ? tr(picName(info)) : tr(WORDS[id])); });
  if (G.view === 'page') backTo('book');
  if (!G.armTimer) G.clear.querySelector('.lbl').textContent = t('startOver');
  renderBar();
}
function renderBar() {
  rankedSizes(G.sizes, LEVELS, level().n, (x) => LEVEL_ICON[LEVELS.indexOf(x)], (x) => tr(WORDS.level[LEVELS.indexOf(x)]), (n) => {
    store.set('level', n);
    renderBar();
    if (G.view === 'pages') renderBook();
    else if (G.view === 'page' && G.page) {
      if (G.page.kind === 'pic') openPage(G.page.id);   // a picture plays each level its own way
      else { useLevel(); armHint(); }
    }
  });
}

/* ---------- the sounds ---------- */
const SCRATCH = {
  crayon: { f: 1500, q: 0.7, vol: 0.05, dur: 0.1 }, rainbow: { f: 1500, q: 0.7, vol: 0.05, dur: 0.1 },
  pencil: { f: 3600, q: 1.1, vol: 0.035, dur: 0.08 }, marker: { f: 2400, q: 2.2, vol: 0.025, dur: 0.09 },
  brush: { f: 700, q: 0.5, vol: 0.04, dur: 0.16 }, glitter: { f: 5200, q: 1.5, vol: 0.03, dur: 0.07 }, eraser: { f: 1100, q: 0.6, vol: 0.05, dur: 0.12 },
};

const P = '#game-mirror-magic';
addGame({
  id: 'mirror-magic',
  name: { en: 'Mirror Magic', pt: 'Espelho Mágico' },
  tile: { color: '#E4F1FF', art: TILE },
  css: `
    ${P} .mm-book { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; padding: 10px 4px 24px; }
    ${P} .mm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; max-width: 1080px; margin-inline: auto; }
    ${P} .mm-page { position: relative; appearance: none; border: 0; padding: 8px; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); cursor: pointer;
      touch-action: manipulation; transition: scale .12s ease; aspect-ratio: 1; }
    ${P} .mm-page:active { scale: .94; }
    ${P} .mm-page canvas { display: block; width: 100%; height: 100%; border-radius: 10px; }
    ${P} .mm-star { position: absolute; right: -6px; top: -8px; width: 40px; height: 40px; color: var(--sun); filter: drop-shadow(0 2px 0 rgba(30, 41, 68, .35)); }
    ${P} .mm-star svg { width: 100%; height: 100%; stroke: #2A3350; stroke-width: 1.4; }
    ${P} .mm-frame { position: absolute; left: 0; top: 0; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); pointer-events: none; }
    ${P} .cpad { border-radius: 4px; overflow: hidden; }
    ${P} .mm-ov, ${P} .mm-kv { position: absolute; left: 0; top: 0; pointer-events: none; border-radius: 4px; }
    ${P} .mm-catch { position: absolute; left: 0; top: 0; touch-action: none; cursor: crosshair; -webkit-user-select: none; user-select: none; }
    ${P} .mm-case { position: absolute; left: 0; top: 0; display: grid; gap: 14px; align-items: center; justify-items: center; }
    ${P} .mm-case.below { grid-template-columns: auto auto auto; grid-template-areas: "undo tools fin" ". colors ."; column-gap: 14px; }
    ${P} .mm-case.below .pc-tools, ${P} .mm-case.below .pc-colors { --pc-cols: 8; }
    ${P} .mm-case.side { grid-template-columns: auto auto; grid-template-areas: "tools colors" "undo fin"; column-gap: 22px; }
    ${P} .mm-case.side .pc-tools { --pc-cols: 2; }
    ${P} .mm-case.side .pc-colors { --pc-cols: 4; }
    ${P} .pc-tools { grid-area: tools; }
    ${P} .pc-colors { grid-area: colors; }
    ${P} .pc-tool[hidden] { display: none; }
    ${P} .mm-undo { grid-area: undo; width: var(--pc-s, 56px); height: var(--pc-s, 56px); border-radius: 50%; padding: 0; }
    ${P} .mm-undo svg { width: 58%; height: 58%; }
    ${P} .mm-fin-slot { grid-area: fin; width: calc(var(--pc-s, 56px) * 1.25); height: calc(var(--pc-s, 56px) * 1.25); display: grid; place-items: center; }
    ${P} .mm-fin { appearance: none; border: 0; padding: 0; width: 100%; height: 100%; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
      background: var(--sun); box-shadow: var(--gloss), 0 0 0 3px var(--ink), var(--shadow); touch-action: manipulation; transition: scale .12s ease; }
    ${P} .mm-fin:active { scale: .9; }
    ${P} .mm-fin svg { width: 76%; height: 76%; }
    ${P} .mm-clear .lbl { display: none; }
    ${P} .mm-clear.armed .lbl { display: inline; }
    ${P} .mm-clear.armed { padding: 0 12px; width: auto; }
    @media (max-width: 600px) { ${P} .bar-title h2 { visibility: hidden; } ${P} .game-tools .size { padding: 6px; } ${P} .game-tools .size span { display: none; } }
  `,
  sounds: {
    mmScratch: (m, t0, tool, v) => { const s = SCRATCH[tool]; if (s) hiss(m, t0, { f: s.f * (0.9 + Math.random() * 0.2), q: s.q, vol: s.vol * (0.5 + 0.5 * v), dur: s.dur, rise: 0.02 }); },
    mmFill: (m, t0) => { bubble(m, t0, 300, 0.1); hiss(m, t0 + 0.02, { f: 600, to: 1400, q: 0.8, vol: 0.05, dur: 0.3, rise: 0.05, echo: 0.2 }); },
    // a shape filled to match its partner: a little rising chime, a step higher each time
    mmMatch: (m, t0, i) => { bell(m, t0, penta(2 + (i % 6)), 0.07); bell(m, t0 + 0.09, penta(4 + (i % 6)), 0.06); },
  },
  build(el) {
    G = {
      el, shown: false, view: null, page: null, tok: null, A: null, pairs: null, used: new Map(), matched: new Set(), dots: null, dotK: 0, joined: false, reveal: 1,
      built: new Map(), lineArt: new Map(), cards: null, bookLv: 0, recs: null, share: 0, unsaved: false, timers: new Set(), hint: 0, hinted: new Set(),
      armTimer: 0, saveTimer: 0, saidPick: false, said: new Set(), saidOther: false, saidFirst: false, lastSound: 0, drag: null, at: null,
      ovRaf: 0, foldRaf: 0, foldUntil: 0, revRaf: 0, glowFlash: null, wrong: 0, copies: new Map(), copyN: 0,
    };
    G.back = el.bar.querySelector('a.has-lbl');
    el.stage.innerHTML = `<div class="mm-book" hidden><div class="mm-grid"></div></div><div class="mm-frame" hidden></div>
      <canvas class="mm-kv" hidden></canvas><canvas class="mm-ov" hidden></canvas><div class="mm-catch" hidden></div>
      <div class="mm-case" hidden><button class="btn mm-undo" type="button">${UNDO_ICON}</button><div class="mm-fin-slot"><button class="mm-fin" type="button" hidden>${DONE_ICON}</button></div></div>
      <p class="loading" hidden></p>`;
    const $s = (q) => el.stage.querySelector(q);
    G.book = $s('.mm-book');
    G.grid = $s('.mm-grid');
    G.frame = $s('.mm-frame');
    G.kv = $s('.mm-kv');
    G.ov = $s('.mm-ov');
    G.catcher = $s('.mm-catch');
    G.case = $s('.mm-case');
    G.undoBtn = $s('.mm-undo');
    G.fin = $s('.mm-fin');
    G.loading = $s('.loading');
    // the sheet she colors, under the overlay and the catcher, and the pencil case
    const pad = G.pad = colorPad();
    pad.el.hidden = true;
    el.stage.insertBefore(pad.el, G.kv);
    G.box = pencilCase({
      tools: TOOLS, tool: keptTool(), color: keptColor(),
      pick({ tool, color, by }) {
        pad.tool = tool;
        pad.color = color;
        store.set('tool', tool);
        store.set('color', color);
        if (by === 'color') { const nm = paletteName(color); if (nm) say(nm); }
      },
    });
    pad.tool = G.box.tool;
    pad.color = G.box.color;
    G.case.prepend(G.box.tools, G.box.colors);
    pad.onStart = () => { stopHint(); disarmClear(); };
    pad.onStroke = stroked;
    pad.el.addEventListener('pointermove', (e) => {
      if (!pad.drawing || e.timeStamp - G.lastSound < 85) return;
      G.lastSound = e.timeStamp;
      sfx.mmScratch(pad.tool, Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 14));
    });
    G.catcher.addEventListener('pointerdown', catchDown);
    G.catcher.addEventListener('pointermove', catchMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => G.catcher.addEventListener(type, catchUp));
    G.undoBtn.addEventListener('click', () => {
      endFold();
      if (G.pad.undo()) { sfx.swish(); G.recheck = {}; if (G.page && G.page.mode === 'fold') foldSoon(100); changed(); }
    });
    G.fin.addEventListener('click', finish);
    // the bar: the levels, and starting the page again
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes mm-sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    G.clear = document.createElement('button');
    G.clear.type = 'button';
    G.clear.className = 'btn has-lbl mm-clear';
    G.clear.innerHTML = `${ICON.reset}<span class="lbl"></span>`;
    G.clear.dataset.tAria = 'startOver';
    G.clear.hidden = true;
    G.clear.addEventListener('click', tapClear);
    el.tools.append(G.sizes, G.clear);
    G.done = donePanel(el.tray, [
      { label: WORDS.more, icon: 'arrow', primary: true, onClick: () => go(GAME) },
      { label: WORDS.keep, onClick: keepColoring },
    ]);
    words();
    onLang(words);
  },
  show(arg) {
    G.shown = true;
    renderBar();
    if (arg && pageInfo(arg, level().n)) openPage(arg);
    else if (G.view !== 'pages') showBook();
    else { renderBook(); layout(); }
  },
  hide() {
    if (!G) return;
    leavePage();
    G.shown = false;
    G.view = null;
    G.timers.forEach((id) => clearTimeout(id));
    G.timers.clear();
    stopHint();
    clearTimeout(G.saveTimer);
    cancelAnimationFrame(G.revRaf);
    // canvases are a lot of memory for a hidden screen: they're drawn again on coming back
    G.pad.free();
    G.pad.el.hidden = true;
    for (const cv of [G.ov, G.kv]) cv.width = cv.height = 0;
    G.built.clear();
    G.copies.clear();
    freeBook();
    G.bookLv = 0;
    backTo('pages');
  },
  layout,
  // the iPad put away: her coloring is kept now, and a finger that was down lets go
  away() { if (G.view === 'page') { endFold(); G.drag = null; G.pad.cancel(); saveNow(); } },
  // back again: if the iPad dropped the drawing's pixels meanwhile, it comes back from what was kept
  back() {
    if (G.view === 'page' && G.page && G.pad.ready && G.pad.lost()) {
      const info = G.page, tok = G.tok;
      G.pad.enabled = false;
      loadDrawing(keptDrawing(GAME, info.key)).then((img) => {
        if (G.tok !== tok || G.page !== info) return;
        G.pad.load(img);
        G.pad.redrawLines();
        setMode();
        if (info.mode === 'fold') foldSoon(100);
        measure();
      });
    }
    if (G.view === 'page') overlaySoon();
  },
});
