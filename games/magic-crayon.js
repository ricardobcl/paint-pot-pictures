// games/magic-crayon.js: Magic Crayon. The app's pictures as line art, colored toward their own colors, with real
// crayon strokes. At 4 one magic crayon colors each place in the picture's own color, wherever she rubs; at 5 each
// shape shows a pale tint of its color and the crayon box holds just the picture's colors; at 6+ there are no tints, and
// a small colored copy of the picture beside the page shows what goes where. A crayon that doesn't match doesn't take:
// a soft "oops", the right crayon wiggles (at 6+, the shape blinks on the copy), and no mark. When most of a shape is
// colored it fills in neatly with a soft shimmer, and once every shape is, the background fills in too and the page is
// done. Her pages are kept, and a page finished for the first time earns a sticker.
const store = gameStore('magic-crayon');
let G = null;   // the game while it's built: its elements, the pad, the page open

// The three ways to color: size is the crayon's width, times its own; th the share of a shape colored to finish it.
const LEVELS = [
  { n: 4, shown: '4', magic: true, keep: null, size: 1.8, th: 0.42 },
  { n: 5, shown: '5', tint: true, keep: 'area', size: 1.3, th: 0.5 },
  { n: 6, shown: '6+', model: true, keep: null, size: 0.95, th: 0.5 },
];
// The pages: the simplest pictures first (one big thing in big areas), then busier ones.
const PAGES = [1, 2, 3].flatMap((lv) => PICS.filter((p) => p.level === lv));
const KEY = (p) => 'page:' + p.id;
const M = 120;            // the grid her coloring is measured on, M x M over the sheet
const SMALL = 40;         // a shape smaller than this many cells of it is finished at a lower share
const PALE = 32;          // a color this close to the paper (its strongest difference) is already there: nothing to color
const WORDS = {
  pick: { en: 'Pick a page to color!', pt: 'Escolhe uma página para pintar!' },
  magic: { en: 'Rub with the magic crayon, and the colors come out!', pt: 'Esfrega com o lápis mágico e as cores aparecem!' },
  tint: { en: 'Pick the crayon that matches, and color!', pt: 'Escolhe o lápis da mesma cor e pinta!' },
  model: { en: 'Color it like the little picture!', pt: 'Pinta como o desenho pequenino!' },
  done: { en: 'What a beautiful picture!', pt: 'Que desenho tão bonito!' },
  more: { en: 'More pages', pt: 'Mais páginas' },
  again: { en: 'Color it again', pt: 'Pintar outra vez' },
  loading: { en: 'Getting the page ready…', pt: 'A preparar a página…' },
  pages: { en: 'Pages', pt: 'Páginas' },
  allPages: { en: 'All the pages', pt: 'Todas as páginas' },
  page: { en: 'The page to color', pt: 'A página para pintar' },
  copy: { en: 'The picture to copy', pt: 'O desenho para copiar' },
  crayon: { en: 'The magic crayon', pt: 'O lápis mágico' },
  level: [
    { en: 'Age 4: a magic crayon colors everything in its own color', pt: '4 anos: um lápis mágico pinta tudo com a sua cor' },
    { en: 'Age 5: each shape shows a pale tint of its color, to match', pt: '5 anos: cada forma mostra a sua cor, clarinha, para combinar' },
    { en: 'Age 6 and up: copy the colors of a little picture', pt: '6 anos ou mais: copia as cores de um desenho pequenino' },
  ],
};

/* ---------- what's kept: the level, and the pages she finished ---------- */
const level = () => { const n = store.get('level', 4); return LEVELS.find((l) => l.n === n) || LEVELS[0]; };
// Pages she finished: { id: { fin: true } }. Anything else in it is dropped.
function records() {
  if (G && G.recs) return G.recs;
  const raw = store.get('pages', {}), out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [id, r] of Object.entries(raw)) if (PICS.some((p) => p.id === id) && r && r.fin === true) out[id] = { fin: true };
  }
  if (G) G.recs = out;
  return out;
}
const saveRecords = () => store.set('pages', records());

/* ---------- colors ---------- */
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
const strength = (rgb) => Math.max(255 - rgb[0], 255 - rgb[1], 255 - rgb[2]);
// The crayon box's name for a picture's color: the nearest of the palette's, for the voice and a screen reader.
function colorName(hex) {
  const c = hexRgb(hex);
  let best = PALETTE[0], bd = Infinity;
  for (const x of PALETTE) {
    const q = hexRgb(x.c), d = (q[0] - c[0]) ** 2 * 2 + (q[1] - c[1]) ** 2 * 4 + (q[2] - c[2]) ** 2 * 3;
    if (d < bd) { bd = d; best = x; }
  }
  return best.name;
}
// Whether the pixel at d[o] is the color c (as [r, g, b]) laid on white paper, more than a little: it lies on the way
// from the paper to the color, a fair part of the way along and not much past it.
function colored(d, o, c) {
  const pr = 255 - d[o], pg = 255 - d[o + 1], pb = 255 - d[o + 2], cr = 255 - c[0], cg = 255 - c[1], cb = 255 - c[2];
  const cc = cr * cr + cg * cg + cb * cb;
  if (cc < 1) return false;
  const t = (pr * cr + pg * cg + pb * cb) / cc;
  if (t < 0.3 || t > 1.6) return false;
  const er = pr - t * cr, eg = pg - t * cg, eb = pb - t * cb;
  return er * er + eg * eg + eb * eb <= (34 + 0.2 * Math.sqrt(cc)) ** 2;
}

/* ---------- pictures: the crayons, the levels, the tile ---------- */
const INK = 'stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
// A crayon standing up, tip at the top: 40 x 96.
const CRAYON = (fill) => `<svg viewBox="0 0 40 96" aria-hidden="true">
  <path d="M6.5 31 15 8.5q5-7 10 0l8.5 22.5z" fill="${fill}" ${INK}/><rect x="6.5" y="30" width="27" height="62" rx="4" fill="${fill}" ${INK}/>
  <rect x="10.5" y="45" width="19" height="31" rx="2.5" fill="#fff" opacity=".5"/><path d="M6.5 39h27M6.5 83h27" ${INK} opacity=".5"/>
  <path d="M12 26 16.5 12.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity=".55"/></svg>`;
const STRIPES = ['#EF3E5C', '#FF8A1F', '#FFD21F', '#57C15A', '#2F9BD6', '#8E5CE6'];
const TWINKLE = (x, y, r, fill = '#FFD447') => `<path d="M${x} ${y - r}q${r * 0.2} ${r * 0.8} ${r} ${r}q${-r * 0.8} ${r * 0.2} ${-r} ${r}q${-r * 0.2} ${-r * 0.8} ${-r} ${-r}q${r * 0.8} ${-r * 0.2} ${r} ${-r}z" fill="${fill}" stroke="#2A3350" stroke-width="1.6" stroke-linejoin="round"/>`;
// The magic crayon: rainbow stripes round its wrapper, a star on it, and twinkles.
const MAGIC = (id) => `<svg viewBox="0 0 120 120" aria-hidden="true">
  <defs><clipPath id="${id}"><rect x="47" y="34" width="26" height="74" rx="4"/></clipPath></defs>
  <g transform="rotate(32 60 66)">
    <path d="M47 35 54 11q6-9 12 0l7 24z" fill="#8E5CE6" ${INKLINE}/>
    <g clip-path="url(#${id})">${STRIPES.map((c, i) => `<rect x="40" y="${34 + i * 12.4}" width="40" height="12.6" fill="${c}"/>`).join('')}</g>
    <rect x="47" y="34" width="26" height="74" rx="4" fill="none" ${INKLINE}/>
    <path d="${starD(60, 70, 9.5, 4.2)}" fill="#fff" stroke="#2A3350" stroke-width="2" stroke-linejoin="round"/>
    <path d="M52.5 28 57 14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>
  </g>
  ${TWINKLE(24, 26, 9)}${TWINKLE(98, 92, 7, '#FF8FB8')}${TWINKLE(22, 86, 5.5, '#7FD3F7')}</svg>`;
const HEART = heartD(20, 21, 13);
const LEVEL_ICON = [
  // the heart, its own color coming out under a rainbow crayon
  `<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="mc-l4"><path d="${HEART}"/></clipPath><path d="${HEART}" fill="#fff"/>
    <path d="M3 18 32 9M2 26l33-9" stroke="#EF3E5C" stroke-width="7" stroke-linecap="round" clip-path="url(#mc-l4)"/>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/>${TWINKLE(33, 7, 4.6)}</svg>`,
  // the heart, pale with its tint, and a stroke of its color
  `<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="mc-l5"><path d="${HEART}"/></clipPath><path d="${HEART}" fill="#FBC6CE"/>
    <path d="M4 16 33 8M3 23l32-8" stroke="#EF3E5C" stroke-width="5" stroke-linecap="round" clip-path="url(#mc-l5)"/>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  // a little colored heart to copy, beside a white one
  `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${heartD(15, 23, 11)}" fill="#fff" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/>
    <rect x="25" y="3" width="13" height="13" rx="2.5" fill="#fff" stroke="#2A3350" stroke-width="1.8"/>
    <path d="${heartD(31.5, 10, 4.6)}" fill="#EF3E5C" stroke="#2A3350" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
];
// The tile: a page with a star, half its own yellow where the magic crayon has rubbed.
const TILE = (() => {
  const s = starD(46, 58, 33, 15);
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <g transform="rotate(-6 50 60)"><rect x="9" y="14" width="80" height="92" rx="9" fill="#fff" ${INKLINE}/>
      <clipPath id="mc-tile"><path d="${s}"/></clipPath>
      <g clip-path="url(#mc-tile)" stroke="#FFD21F" stroke-width="11" stroke-linecap="round"><path d="M10 40l60-16M10 54l64-17M14 68l50-14"/></g>
      <path d="${s}" fill="none" ${INKLINE}/></g>
    <g transform="translate(46 26) scale(.64)">${MAGIC('mc-tile-c').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  </svg>`;
})();

/* ---------- the book: every page, as she left it ---------- */
function showPages() {
  leavePage();
  G.view = 'pages';
  const st = G.el.stage;
  st.dataset.view = 'pages';
  st.dataset.state = 'pages';
  for (const k of ['pic', 'areas', 'left', 'complete']) delete st.dataset[k];
  backTo('pages');
  G.book.hidden = false;
  G.sheet.hidden = G.pad.el.hidden = G.side.hidden = G.clear.hidden = true;
  G.loading.hidden = true;
  G.done.hide();
  renderBook();
  if (!G.saidPick) { G.saidPick = true; say(WORDS.pick); }
  armHint();
}
function renderBook() {
  if (!G.cards) {
    G.cards = new Map();
    G.grid.innerHTML = '';
    PAGES.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mc-page is-loading';
      b.dataset.pic = p.id;
      b.innerHTML = `<canvas></canvas><span class="mc-star" hidden>${STAR}</span>`;
      b.addEventListener('click', () => go('magic-crayon/' + p.id));
      G.grid.append(b);
      G.cards.set(p.id, b);
    });
  }
  words();
  const recs = records();
  PAGES.forEach((p) => {
    const b = G.cards.get(p.id), fin = !!(recs[p.id] && recs[p.id].fin);
    b.querySelector('.mc-star').hidden = !fin;
    b.dataset.fin = fin ? '1' : '0';
  });
  // each page's picture is drawn as it comes near the screen, so only the pages she scrolls to are cut
  if (G.watch) G.watch.disconnect();
  const near = (p) => {
    if (G.drawn.has(p.id) && !G.stale.has(p.id)) return;
    if (p.th) drawCard(p);
    else prepare(p).then(() => { if (G.shown && G.view === 'pages') drawCard(p); });
  };
  if (!('IntersectionObserver' in window)) { PAGES.forEach(near); return; }
  const byCard = new Map(PAGES.map((p) => [G.cards.get(p.id), p]));
  G.watch = new IntersectionObserver((seen) => seen.forEach((en) => { if (en.isIntersecting) near(byCard.get(en.target)); }), { root: G.book, rootMargin: '300px 0px' });
  byCard.forEach((p, card) => G.watch.observe(card));
}
function drawCard(p) {
  const b = G.cards.get(p.id), url = keptDrawing('magic-crayon', KEY(p)), tok = (G.cardTok[p.id] = {});
  G.stale.delete(p.id);
  loadDrawing(url).then((img) => {
    if (G.cardTok[p.id] !== tok || !p.th || !G.shown) return;
    pageThumb(b.querySelector('canvas'), p, img);
    b.dataset.colored = img ? '1' : '0';   // (for the tests: what the picture shows)
    b.classList.remove('is-loading');
    G.drawn.add(p.id);
  });
}
function freeBook() {
  if (!G.cards) return;
  G.cards.forEach((b) => { const cv = b.querySelector('canvas'); cv.width = cv.height = 0; b.classList.add('is-loading'); });
  G.drawn.clear();
  G.cardTok = {};
  if (G.watch) G.watch.disconnect();
  G.watch = null;
}

/* ---------- a page to color ---------- */
function openPage(p) {
  if (G.view === 'page' && G.p === p) { layout(); return; }
  leavePage();
  G.view = 'page';
  G.p = p;
  const st = G.el.stage;
  st.dataset.view = 'page';
  st.dataset.state = 'loading';
  st.dataset.pic = p.id;
  for (const k of ['areas', 'left', 'complete']) delete st.dataset[k];
  backTo('book');
  G.book.hidden = true;
  G.sheet.hidden = G.side.hidden = G.clear.hidden = false;
  G.pad.el.hidden = true;
  G.loading.hidden = !!p.g;
  G.done.hide();
  G.unsaved = false;
  G.finished = false;
  G.held = p;
  const tok = G.tok = {};
  useLevel();
  layout();
  hold(p).then(() => { if (G.tok === tok && G.shown) ready(p, tok); });
}
async function ready(p, tok) {
  const A = pictureAreas(p);
  if (!A) return;
  G.areas = A;
  // what each shape needs: 0 nothing (white, or nearly), 1 coloring, 2 coloring too but it's the background, which
  // fills in by itself at the end
  G.rgb = A.color.map(hexRgb);
  G.need = A.color.map((c, a) => (strength(G.rgb[a]) < PALE ? 0 : A.edge[a] >= 2 ? 2 : 1));
  G.tintOf = G.rgb.map((c) => rgbCss(mix(c, WHITE, 0.68)));
  G.tot = new Float32Array(A.n);
  for (const a of A.cells(M)) G.tot[a]++;
  G.complete = new Uint8Array(A.n);
  G.colors = p.colors.filter((c) => A.color.some((x, a) => G.need[a] > 0 && same(x, c)));
  if (!G.colors.includes(G.color)) G.color = G.colors[0];
  // the picture in its own colors: the magic crayon colors with it, and the shapes fill in from it
  G.truth = G.truth || document.createElement('canvas');
  G.truth.width = G.truth.height = 1024;
  A.paintAll(G.truth.getContext('2d'), 1024);
  // for the tests: each area as [x, y] well inside it, its share of the sheet in %, the sheet's sides it touches, its
  // paint, its box in sheet units, and what it needs (0 nothing, 1 coloring, 2 the background)
  const r1 = (v) => Math.round(v * 10) / 10, U = A.L / 100;
  G.el.stage.dataset.areas = JSON.stringify(A.mid.map((m, a) => [r1(m[0]), r1(m[1]), r1((A.size[a] / (A.L * A.L)) * 100), A.edge[a], A.color[a], ...A.box[a].map((v, i) => r1((v + (i > 1 ? 1 : 0)) / U)), G.need[a]]));
  const pad = G.pad;
  pad.areas = A;
  pad.onLines = (c, S) => { A.drawLines(c, S); drawTint(S); };
  pad.enabled = false;
  pad.el.hidden = false;
  G.loading.hidden = true;
  renderCrayons();
  useLevel();
  layout();
  pad.redrawLines();
  drawModel();
  const img = await loadDrawing(keptDrawing('magic-crayon', KEY(p)));
  if (G.tok !== tok || !G.shown) return;
  pad.load(img);
  pad.enabled = true;
  G.el.stage.dataset.state = 'color';
  // shapes she had colored enough are finished, quietly
  const got = measure();
  A.color.forEach((c, a) => { if (G.need[a] && got[a] >= threshold(a)) { G.complete[a] = 1; if (got[a] < 0.9) fillArea(a); } });
  drawTint();
  status();
  if (left() === 0) { finishQuietly(); return; }
  if (!G.saidStart) { G.saidStart = true; say(level().magic ? WORDS.magic : level().tint ? WORDS.tint : WORDS.model); }
  if (!store.get('taught', false) && !img) later(() => { if (G.p === p && !G.pad.strokes) demo(); }, 1600);
  armHint();
}
function leavePage() {
  if (G.view !== 'page') return;
  G.pad.cancel();
  disarmClear();
  saveNow();
  G.tok = null;
  if (G.held) letGo(G.held);
  G.held = null;
  G.areas = null;
  G.pad.areas = null;
  G.pad.onLines = null;
  G.pad.colorImage = null;
  G.pad.free();   // with it goes this page's colors, which the pad keeps: the next page has its own
  G.view = null;
  G.p = null;
  G.shine = [];
  stopHint();
  G.timers.forEach((id) => clearTimeout(id));
  G.timers.clear();
  G.done.hide();
}
function useLevel() {
  const lv = level(), pad = G.pad, st = G.el.stage;
  st.dataset.level = lv.n;
  pad.keepIn = lv.keep;
  pad.size = lv.size;
  pad.tool = 'crayon';
  pad.color = lv.magic ? '#8E5CE6' : G.color || '#8E5CE6';
  pad.colorImage = lv.magic && G.areas ? G.truth : null;
  G.magic.hidden = !lv.magic;
  G.box.hidden = !!lv.magic;
  G.modelWrap.hidden = !lv.model;
  G.side.dataset.level = lv.n;
  drawTint();
}
// Whether the stage shows the shapes still to color, for the tests and the hint.
function status() {
  const st = G.el.stage;
  st.dataset.left = left();
  st.dataset.complete = [...G.complete].map((v, a) => (v ? a : -1)).filter((a) => a >= 0).join(',');
  st.dataset.strokes = G.pad.strokes;
}
// The shapes still to color: the ones that aren't the background.
const left = () => (G.areas ? G.need.reduce((n, v, a) => n + (v === 1 && !G.complete[a] ? 1 : 0), 0) : -1);
const threshold = (a) => (G.tot[a] < SMALL ? 0.3 : level().th);

/* ---------- how much of each shape is colored in its own color ---------- */
function measure() {
  const A = G.areas, out = new Float32Array(A ? A.n : 0);
  if (!A || !G.pad.ready) return out;
  const sm = G.small || (G.small = document.createElement('canvas'));
  sm.width = sm.height = M;
  const c = sm.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingQuality = 'high';
  c.drawImage(G.pad.canvas, 0, 0, M, M);
  const d = c.getImageData(0, 0, M, M).data, cells = A.cells(M);
  for (let i = 0; i < M * M; i++) { const a = cells[i]; if (G.need[a] && colored(d, i * 4, G.rgb[a])) out[a]++; }
  for (let a = 0; a < A.n; a++) out[a] = G.tot[a] ? out[a] / G.tot[a] : 0;
  return out;
}
// After each stroke: each shape colored enough fills in neatly, with a shimmer; when the last one does, the page is done.
function afterStroke() {
  if (!G.areas || G.finished) return;
  const got = measure(), now = [];
  G.areas.color.forEach((c, a) => { if (G.need[a] && !G.complete[a] && got[a] >= threshold(a)) now.push(a); });
  now.sort((p, q) => G.areas.size[q] - G.areas.size[p]);
  now.forEach((a, i) => {
    G.complete[a] = 1;
    fillArea(a);
    shimmer(a, i * 140);
    later(() => sfx.mcShine(G.chimes++), i * 140);
  });
  if (now.length) drawTint();
  status();
  if (now.length && left() === 0) finale();
}
// A shape filled in its own color, with the crayon, all over.
function fillArea(a) {
  const pad = G.pad, A = G.areas, was = [pad.tool, pad.color, pad.colorImage];
  G.filling = true;
  pad.tool = 'crayon';
  pad.color = A.color[a];
  pad.colorImage = null;
  try { pad.fillAt(A.mid[a][0], A.mid[a][1]); } finally {
    [pad.tool, pad.color, pad.colorImage] = was;
    G.filling = false;
  }
}
// The last shape: the background and the palest shapes fill in too, one after another, then the celebration.
function finale() {
  const p = G.p, recs = records(), first = !(recs[p.id] && recs[p.id].fin);
  G.finished = true;
  G.pad.cancel();
  G.pad.enabled = false;
  if (first) G.done.won();
  recs[p.id] = { fin: true };
  saveRecords();
  G.el.stage.dataset.state = 'finishing';
  stopHint();
  const rest = G.areas.color.map((c, a) => a).filter((a) => !G.complete[a] && (G.need[a] === 2 || (G.need[a] === 0 && strength(G.rgb[a]) > 4)));
  rest.sort((a, b) => G.areas.size[b] - G.areas.size[a]);
  rest.forEach((a) => { G.complete[a] = 1; fillArea(a); });
  rest.forEach((a, i) => shimmer(a, 260 + i * 120));
  drawTint();
  status();
  G.unsaved = true;
  saveNow();
  later(() => {
    G.pad.enabled = true;
    G.el.stage.dataset.state = 'done';
    sfx.fanfare();
    confetti(G.p.colors.filter((c) => strength(hexRgb(c)) > PALE).slice(0, 8));
    G.done.show(doneWords(), true, first);
    say(WORDS.done);
  }, 420 + rest.length * 120 + (REDUCED ? 0 : 500));
}
// Coming back to a page she had finished: as it was, the background filled, the panel showing, nothing earned.
function finishQuietly() {
  G.finished = true;
  G.areas.color.forEach((c, a) => { if (!G.complete[a] && (G.need[a] === 2 || (G.need[a] === 0 && strength(G.rgb[a]) > 4))) { G.complete[a] = 1; fillArea(a); G.unsaved = true; } });
  drawTint();
  status();
  saveNow();
  const recs = records(), first = !(recs[G.p.id] && recs[G.p.id].fin);
  recs[G.p.id] = { fin: true };
  saveRecords();
  G.el.stage.dataset.state = 'done';
  G.done.show(doneWords(), first, first);
}
const doneWords = () => ({ en: fill(UI.youColored.en, { name: 'the ' + G.p.name.toLowerCase() }), pt: fill(UI.youColored.pt, { name: (PT.pictures || {})[G.p.id] || G.p.name }) });
// Color it again: a clean page, the same picture.
function again() {
  if (!G.p) return;
  G.done.hide();
  wipePage();
}
function wipePage() {
  G.pad.clear();
  forgetDrawing('magic-crayon', KEY(G.p));
  G.stale.add(G.p.id);
  G.unsaved = false;
  G.finished = false;
  G.complete = new Uint8Array(G.areas ? G.areas.n : 0);
  G.shine = [];
  G.pad.enabled = true;
  G.el.stage.dataset.state = 'color';
  drawTint();
  drawShine();
  status();
  armHint();
}

/* ---------- a crayon that doesn't match doesn't take ---------- */
// The shape a stroke starting at x, y (sheet units) colors with color: ok if it's that shape's color (or a shape just
// beside, for a stroke begun on a line), else the shape it would be, or -1 for one with nothing to color.
function judge(x, y, color) {
  const A = G.areas, a = A.at(x, y);
  if (a < 0) return { ok: true };
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const b = A.at(x + dx, y + dy);
    if (b >= 0 && G.need[b] && same(A.color[b], color)) return { ok: true };
  }
  return { ok: false, a: G.need[a] ? a : -1 };
}
function guard(e) {
  if (G.view !== 'page' || !G.areas || !G.pad.ready || !G.pad.enabled || level().magic) return;
  if (!G.pad.el.contains(e.target) || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const r = G.pad.canvas.getBoundingClientRect(), x = ((e.clientX - r.left) / (r.width || 1)) * 100, y = ((e.clientY - r.top) / (r.height || 1)) * 100;
  const v = judge(x, y, G.pad.color);
  if (v.ok) return;
  e.stopPropagation();
  e.preventDefault();
  if (G.pad.drawing) {
    if (!e.isPrimary) return;   // a second finger, such as a palm, while she's coloring: no fuss
    G.pad.cancel();
  }
  stopHint();
  G.el.stage.dataset.refused = (+G.el.stage.dataset.refused || 0) + 1;
  if (v.a < 0 || e.timeStamp - G.lastNudge < 700) return;
  G.lastNudge = e.timeStamp;
  sfx.oops();
  nudge(v.a);
  armHint();
}
// The right crayon wiggles in the box, and at 6+ the shape blinks on the little picture.
function nudge(a) {
  const c = G.areas.color[a], btn = [...G.box.querySelectorAll('.mc-crayon')].find((b) => same(b.dataset.color, c));
  if (btn) {
    if (REDUCED) { btn.classList.add('mc-show'); later(() => btn.classList.remove('mc-show'), 1400); }
    else btn.animate([{ rotate: '0deg' }, { rotate: '-13deg' }, { rotate: '11deg' }, { rotate: '-7deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 700, easing: 'ease-in-out' });
  }
  if (level().model) blink(a);
  G.el.stage.dataset.nudged = c;
}

/* ---------- the tints (at 5), the little picture (at 6+), and the shimmer ---------- */
// Over her coloring, blended so that only the bare paper takes the tint: darker than the tint, her crayon shows as it is.
function drawTint(S = G.padS) {
  const cv = G.tint, A = G.areas;
  if (!cv) return;
  if (!A || !level().tint || !S) { cv.width = cv.height = 0; return; }
  const c = fitCanvas(cv, S, S);
  c.clearRect(0, 0, S, S);
  c.save();
  c.scale(S / A.L, S / A.L);
  c.lineWidth = 0.6;
  A.path.forEach((q, a) => {
    if (!G.need[a] || G.complete[a]) return;
    c.fillStyle = c.strokeStyle = G.tintOf[a];
    c.fill(q, 'evenodd');
    c.stroke(q);
  });
  c.restore();
}
function drawModel() {
  const A = G.areas, cv = G.model;
  if (!A || !level().model || !G.modelS) return;
  const S = G.modelS, c = fitCanvas(cv, S, S);
  c.fillStyle = PAPER;
  c.fillRect(0, 0, S, S);
  A.paintAll(c, S);
  A.drawLines(c, S, Math.max(1.2, S / 200));
  const h = G.modelHi;
  h.width = h.height = 0;
}
// A shape on the little picture: ringed and lit, twice, then gone.
function blink(a) {
  const A = G.areas, S = G.modelS, h = G.modelHi;
  if (!A || !S) return;
  const c = fitCanvas(h, S, S);
  c.clearRect(0, 0, S, S);
  c.save();
  c.scale(S / A.L, S / A.L);
  c.lineJoin = 'round';
  c.fillStyle = 'rgba(255,255,255,.45)';
  c.fill(A.path[a], 'evenodd');
  c.strokeStyle = '#FFD447';
  c.lineWidth = (5 * A.L) / S;
  c.stroke(A.path[a]);
  c.strokeStyle = LINE;
  c.lineWidth = (2 * A.L) / S;
  c.stroke(A.path[a]);
  c.restore();
  h.getAnimations().forEach((x) => x.cancel());
  if (REDUCED) { h.style.opacity = 1; later(() => { h.style.opacity = 0; }, 1500); }
  else h.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.15, offset: 0.45 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1500, easing: 'ease-in-out' });
  G.el.stage.dataset.blinked = a;
}
// The soft shimmer over a shape just filled: it comes up pale and clears, as a band of light sweeps across it.
function shimmer(a, delay = 0) {
  if (REDUCED || !G.areas) return;
  G.shine.push({ a, t0: performance.now() + delay });
  if (!G.shineRaf) G.shineRaf = requestAnimationFrame(drawShine);
}
function drawShine() {
  G.shineRaf = 0;
  const cv = G.glow, A = G.areas, S = G.padS;
  if (!cv || !S) return;
  const c = fitCanvas(cv, S, S), now = performance.now(), DUR = 750;
  c.clearRect(0, 0, S, S);
  if (!A) { G.shine = []; return; }
  G.shine = G.shine.filter((s) => now - s.t0 < DUR);
  const U = S / A.L;
  for (const s of G.shine) {
    const f = (now - s.t0) / DUR;
    if (f < 0) continue;
    const [x0, y0, x1, y1] = A.box[s.a].map((v, i) => (v + (i > 1 ? 1 : 0)) * U), w = x1 - x0, h = y1 - y0;
    c.save();
    c.scale(U, U);
    c.clip(A.path[s.a], 'evenodd');
    c.setTransform(fitScale(cv), 0, 0, fitScale(cv), 0, 0);
    c.globalAlpha = 0.5 * (1 - f) ** 2;
    c.fillStyle = '#fff';
    c.fillRect(x0, y0, w, h);
    const bx = x0 - w * 0.4 + (w + h) * 1.4 * f, g = c.createLinearGradient(bx - h * 0.5, y0, bx + h * 0.2, y1);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = Math.sin(Math.PI * Math.min(1, f * 1.15));
    c.fillStyle = g;
    c.fillRect(x0, y0, w, h);
    c.restore();
  }
  if (G.shine.length) G.shineRaf = requestAnimationFrame(drawShine);
}
// fitCanvas scales its context to CSS px: the scale it used, from the canvas's own size.
const fitScale = (cv) => cv.width / (parseFloat(cv.style.width) || cv.width || 1);

/* ---------- the crayon box: just the picture's colors ---------- */
function renderCrayons() {
  G.box.innerHTML = '';
  (G.colors || []).forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mc-crayon';
    b.dataset.color = c;
    b.setAttribute('role', 'radio');
    b.innerHTML = CRAYON(c);
    G.box.append(b);
  });
  markCrayon();
  words();
}
function markCrayon() {
  G.box.querySelectorAll('.mc-crayon').forEach((b) => b.setAttribute('aria-checked', same(b.dataset.color, G.color)));
}
function pickCrayon(c) {
  G.color = c;
  if (!level().magic) G.pad.color = c;
  markCrayon();
  sfx.pick(Math.max(0, G.colors.indexOf(c)));
  say(colorName(c));
  stopHint();
  armHint();
}

/* ---------- starting again: tap twice ---------- */
function disarmClear() {
  clearTimeout(G.armTimer);
  G.armTimer = 0;
  G.clear.classList.remove('armed');
  G.clear.querySelector('.lbl').textContent = t('startOver');
}
function tapClear() {
  if (!G.p || !G.pad.ready) return;
  if (G.armTimer) {
    disarmClear();
    G.done.hide();
    wipePage();
    sfx.clear();
    return;
  }
  if (!G.pad.strokes && !G.complete.some((v) => v) && !keptDrawing('magic-crayon', KEY(G.p))) return;
  G.clear.classList.add('armed');
  G.clear.querySelector('.lbl').textContent = t('tapAgainClear');
  G.armTimer = setTimeout(disarmClear, 3000);
}

/* ---------- keeping her coloring ---------- */
function saveSoon() { clearTimeout(G.saveTimer); G.saveTimer = setTimeout(saveNow, 1200); }
function saveNow() {
  clearTimeout(G.saveTimer);
  const p = G.p;
  if (!p || !G.unsaved || !G.pad.ready) return;
  if (G.pad.drawing) { saveSoon(); return; }   // after this stroke
  G.unsaved = false;
  G.el.stage.dataset.saved = keepDrawing('magic-crayon', KEY(p), G.pad) ? '1' : '0';
  G.stale.add(p.id);
}

/* ---------- showing her how, and hints ---------- */
function later(f, ms) { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; }
function stopHint() { clearTimeout(G.hint); G.hint = 0; hideHand(); }
// After a quiet spell: in the book, a hand taps the first page; on a page, it shows what to color next, once for each
// shape at most.
function armHint() {
  clearTimeout(G.hint);
  G.hint = setTimeout(() => {
    if (!G.shown || G.pad.drawing) return;
    if (G.view === 'pages' && !G.hinted.has('pages') && ![...G.cards.values()].some((b) => b.dataset.colored === '1')) {
      G.hinted.add('pages');
      const first = G.cards.get(PAGES[0].id);
      if (first && first.getBoundingClientRect().top < innerHeight) showHand({ tap: first });
    } else if (G.view === 'page' && G.el.stage.dataset.state === 'color') demo(true);
  }, 12000);
}
// The biggest shape still to color: with the right crayon in hand, a hand colors to and fro across it; else it taps the
// right crayon. At 6+ the shape blinks on the little picture too.
function demo(hint) {
  const A = G.areas;
  if (!A || !G.pad.ready || G.view !== 'page' || G.finished) return;
  let best = -1;
  for (let a = 0; a < A.n; a++) if (G.need[a] === 1 && !G.complete[a] && (best < 0 || A.size[a] > A.size[best])) best = a;
  if (best < 0) return;
  const lv = level();
  if (hint && G.hinted.has(best + ':' + G.pad.color)) return;
  G.hinted.add(best + ':' + G.pad.color);
  store.set('taught', true);
  if (!lv.magic && !same(G.pad.color, A.color[best])) {
    const btn = [...G.box.querySelectorAll('.mc-crayon')].find((b) => same(b.dataset.color, A.color[best]));
    if (btn) showHand({ tap: btn });
    if (lv.model) blink(best);
    return;
  }
  const [mx, my] = A.mid[best], b = A.box[best], U = A.L / 100, w = (b[2] - b[0]) / U, h = (b[3] - b[1]) / U;
  const pts = [[-0.3, -0.12], [0.3, -0.05], [-0.25, 0.05], [0.28, 0.12]].map(([fx, fy]) => {
    const x = mx + fx * Math.min(w, 40), y = my + fy * Math.min(h, 30);
    return A.at(x, y) === best ? [x, y] : [mx, my];
  });
  const r = G.pad.el.getBoundingClientRect(), s = r.width / 100;
  showHand({ drag: pts.map(([x, y]) => [r.left + x * s, r.top + y * s]), size: 64 });
  if (lv.model) blink(best);
}

/* ---------- the way back: to the book from a page, to the games from the book ---------- */
function backTo(where) {
  const a = G.back, lbl = a.querySelector('.lbl');
  if (where === 'book') {
    a.setAttribute('href', '#magic-crayon');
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

/* ---------- laying out: the page, and beside it (or under it when the iPad is upright) the crayons ---------- */
function layout() {
  if (!G || !G.shown) return;
  const st = G.el.stage, sw = st.clientWidth, sh = st.clientHeight;
  if (!sw || !sh || G.view !== 'page') return;
  const lv = level(), side = sw > sh * 1.08, sd = G.side, gap = 10, pad = 10, n = Math.max(1, (G.colors || []).length);
  sd.classList.toggle('side', side);
  sd.classList.toggle('below', !side);
  // crayons 56 px across, smaller only where the screen is too small for them
  let B = 56, cols = n, mS = 0, magicS = 0;
  if (side) {
    mS = lv.model ? Math.min(240, Math.round(sh * 0.3)) : 0;
    cols = Math.min(n, 3);
    const rows = Math.ceil(n / cols), room = sh - 24 - (mS ? mS + 18 : 0);
    B = Math.max(40, Math.min(56, Math.floor(room / rows / 1.62)));
    magicS = Math.min(200, Math.round(sh * 0.3));
  } else {
    mS = lv.model ? Math.min(170, Math.round(sh * 0.16)) : 0;
    const room = sw - 24 - (mS ? mS + 18 : 0);
    cols = Math.min(n, Math.max(1, Math.floor((room + gap) / (56 + gap))));
    if (cols < n && Math.ceil(n / cols) > 1) cols = Math.ceil(n / Math.ceil(n / cols));
    B = Math.max(44, Math.min(56, Math.floor((room + gap) / cols - gap)));
    magicS = Math.min(150, Math.round(sh * 0.14));
  }
  sd.style.setProperty('--mc-s', B + 'px');
  sd.style.setProperty('--mc-cols', cols);
  sd.style.setProperty('--mc-gap', gap + 'px');
  G.magic.style.width = G.magic.style.height = magicS + 'px';
  if (mS !== G.modelS) { G.modelS = mS; G.modelWrap.style.width = G.modelWrap.style.height = mS + 'px'; drawModel(); }
  const cw = sd.offsetWidth, ch = sd.offsetHeight;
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
  G.sheet.style.translate = `${x}px ${y}px`;
  G.sheet.style.width = G.sheet.style.height = S + 2 * pad + 'px';
  sd.style.translate = `${Math.round(kx)}px ${Math.round(ky)}px`;
  if (!G.pad.el.hidden) {
    const was = G.padS;
    G.padS = S;
    G.pad.place(x + pad, y + pad, S);
    if (was !== S) { drawTint(); drawShine(); }
  }
}

/* ---------- words, in her language ---------- */
function words() {
  if (!G) return;
  G.loading.textContent = tr(WORDS.loading);
  G.pad.el.setAttribute('aria-label', tr(WORDS.page));
  G.model.setAttribute('aria-label', tr(WORDS.copy));
  G.magic.setAttribute('aria-label', tr(WORDS.crayon));
  G.box.querySelectorAll('.mc-crayon').forEach((b) => b.setAttribute('aria-label', tr(colorName(b.dataset.color))));
  if (G.cards) G.cards.forEach((b, id) => b.setAttribute('aria-label', nameOf(PICS.find((p) => p.id === id))));
  if (G.view === 'page') backTo('book');
  if (!G.armTimer) G.clear.querySelector('.lbl').textContent = t('startOver');
  renderBar();
}
function renderBar() {
  rankedSizes(G.sizes, LEVELS, level().n, (x) => LEVEL_ICON[LEVELS.indexOf(x)], (x) => tr(WORDS.level[LEVELS.indexOf(x)]), (n) => {
    if (n === level().n) return;
    store.set('level', n);
    renderBar();
    if (G.view === 'page') {
      useLevel();
      layout();
      drawModel();
      G.hinted.clear();
      armHint();
    }
  });
}

/* ---------- the sound of coloring ---------- */
const P = '#game-magic-crayon';
addGame({
  id: 'magic-crayon',
  name: { en: 'Magic Crayon', pt: 'Lápis Mágico' },
  tile: { color: '#EDE4FF', art: TILE },
  css: `
    ${P} .mc-book { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; padding: 10px 4px 24px; }
    ${P} .mc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; max-width: 1080px; margin-inline: auto; }
    ${P} .mc-page { position: relative; appearance: none; border: 0; padding: 8px; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); cursor: pointer;
      touch-action: manipulation; transition: scale .12s ease; aspect-ratio: 1; }
    ${P} .mc-page:active { scale: .94; }
    ${P} .mc-page canvas { display: block; width: 100%; height: 100%; border-radius: 10px; }
    ${P} .mc-page.is-loading canvas { visibility: hidden; }
    ${P} .mc-page.is-loading { background: linear-gradient(110deg, var(--paper) 40%, #EEF2F8 50%, var(--paper) 60%) 0 0 / 300% 100%; animation: mc-wait 1.6s linear infinite; }
    @keyframes mc-wait { to { background-position: -150% 0; } }
    ${P} .mc-star { position: absolute; right: -6px; top: -8px; width: 40px; height: 40px; color: var(--sun); filter: drop-shadow(0 2px 0 rgba(30, 41, 68, .35)); }
    ${P} .mc-star svg { width: 100%; height: 100%; stroke: #2A3350; stroke-width: 1.4; }
    ${P} .mc-sheet { position: absolute; left: 0; top: 0; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); pointer-events: none; }
    ${P} .cpad { border-radius: 4px; overflow: hidden; isolation: isolate; }
    ${P} .cpad .mc-tint { mix-blend-mode: darken; pointer-events: none; }
    ${P} .cpad .mc-glow { pointer-events: none; }
    ${P} .mc-side { position: absolute; left: 0; top: 0; display: flex; align-items: center; justify-content: center; gap: 18px; }
    ${P} .mc-side.side { flex-direction: column; }
    ${P} .mc-magic { display: block; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .22)); }
    ${P} .mc-magic svg { width: 100%; height: 100%; display: block; }
    ${P} .mc-model { position: relative; padding: 6px; border-radius: 12px; background: var(--paper); box-shadow: var(--shadow); box-sizing: content-box; rotate: -2deg; }
    ${P} .mc-model canvas { position: absolute; left: 6px; top: 6px; display: block; border-radius: 4px; }
    ${P} .mc-model .mc-hi { opacity: 0; pointer-events: none; }
    ${P} .mc-box { display: grid; grid-template-columns: repeat(var(--mc-cols, 8), var(--mc-s, 56px)); gap: 12px var(--mc-gap, 10px); padding: 14px 12px 8px;
      border-radius: 18px; background: var(--card); box-shadow: var(--shadow); }
    ${P} .mc-crayon { appearance: none; border: 0; padding: 0; margin: 0; background: none; cursor: pointer; touch-action: manipulation;
      width: var(--mc-s, 56px); height: calc(var(--mc-s, 56px) * 1.5); display: grid; place-items: end center; transition: translate .15s ease, scale .12s ease; }
    ${P} .mc-crayon svg { height: 100%; width: auto; display: block; }
    ${P} .mc-crayon[aria-checked="true"] { translate: 0 -10px; }
    ${P} .mc-crayon[aria-checked="true"] svg { filter: drop-shadow(0 0 0 #2A3350) drop-shadow(0 5px 0 var(--sun)); }
    ${P} .mc-crayon:active { scale: .92; }
    ${P} .mc-crayon.mc-show { outline: 4px solid var(--sun); outline-offset: 2px; border-radius: 12px; }
    ${P} .mc-clear .lbl { display: none; }
    ${P} .mc-clear.armed .lbl { display: inline; }
    ${P} .mc-clear.armed { padding: 0 12px; width: auto; }
    @media (max-width: 600px) { ${P} .bar-title h2 { visibility: hidden; } ${P} .game-tools .size { padding: 6px; } ${P} .game-tools .size span { display: none; } }
  `,
  sounds: {
    // a crayon on paper: a soft scratch, louder when she goes faster
    mcScratch: (m, t0, v) => hiss(m, t0, { f: 1500 * (0.9 + Math.random() * 0.2), q: 0.7, vol: 0.05 * (0.5 + 0.5 * v), dur: 0.1, rise: 0.02 }),
    // a shape filling in: a little shimmer of bells, a step higher each time
    mcShine: (m, t0, i) => { bell(m, t0, penta(5 + (i % 6)), 0.05, 0.9); bell(m, t0 + 0.07, penta(7 + (i % 6)), 0.035, 0.8); hiss(m, t0, { f: 6000, q: 2, vol: 0.012, dur: 0.35, rise: 0.08 }); },
  },
  build(el) {
    G = {
      el, shown: false, view: null, p: null, held: null, tok: null, areas: null, cards: null, drawn: new Set(), stale: new Set(), cardTok: {},
      watch: null, recs: null, unsaved: false, timers: new Set(), hint: 0, hinted: new Set(), armTimer: 0, saveTimer: 0, saidPick: false, saidStart: false,
      lastSound: 0, lastNudge: -1e9, color: null, colors: [], complete: new Uint8Array(0), need: [], shine: [], shineRaf: 0, chimes: 0, padS: 0, modelS: 0,
      finished: false, filling: false,
    };
    G.back = el.bar.querySelector('a.has-lbl');
    el.stage.innerHTML = `<div class="mc-book" hidden><div class="mc-grid"></div></div><div class="mc-sheet" hidden></div>
      <div class="mc-side" hidden><div class="mc-model"><canvas class="mc-copy" role="img"></canvas><canvas class="mc-hi"></canvas></div>
        <div class="mc-magic" role="img">${MAGIC('mc-magic-c')}</div><div class="mc-box" role="radiogroup"></div></div>
      <p class="loading" hidden></p>`;
    G.book = el.stage.querySelector('.mc-book');
    G.grid = el.stage.querySelector('.mc-grid');
    G.sheet = el.stage.querySelector('.mc-sheet');
    G.side = el.stage.querySelector('.mc-side');
    G.modelWrap = el.stage.querySelector('.mc-model');
    G.model = el.stage.querySelector('.mc-copy');
    G.modelHi = el.stage.querySelector('.mc-hi');
    G.magic = el.stage.querySelector('.mc-magic');
    G.box = el.stage.querySelector('.mc-box');
    G.loading = el.stage.querySelector('.loading');
    // the sheet she colors, with the tints and the shimmer over her coloring
    const pad = G.pad = colorPad();
    pad.el.hidden = true;
    G.tint = document.createElement('canvas');
    G.tint.className = 'mc-tint';
    G.glow = document.createElement('canvas');
    G.glow.className = 'mc-glow';
    pad.el.insertBefore(G.tint, pad.lines);
    pad.el.append(G.glow);
    el.stage.insertBefore(pad.el, G.side);
    pad.onStart = () => { stopHint(); disarmClear(); };
    pad.onStroke = () => {
      if (G.filling) return;
      G.unsaved = true;
      saveSoon();
      afterStroke();
      armHint();
    };
    el.stage.addEventListener('pointerdown', guard, true);
    // the sound of coloring, every so often as she moves
    pad.el.addEventListener('pointermove', (e) => {
      if (!pad.drawing || e.timeStamp - G.lastSound < 85) return;
      const v = Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 14);
      G.lastSound = e.timeStamp;
      sfx.mcScratch(v);
    });
    G.box.addEventListener('click', (e) => { const b = e.target.closest('.mc-crayon'); if (b) pickCrayon(b.dataset.color); });
    // the bar: the levels, and starting the page again
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes mc-sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    G.clear = document.createElement('button');
    G.clear.type = 'button';
    G.clear.className = 'btn has-lbl mc-clear';
    G.clear.innerHTML = `${ICON.reset}<span class="lbl"></span>`;
    G.clear.dataset.tAria = 'startOver';
    G.clear.hidden = true;
    G.clear.addEventListener('click', tapClear);
    el.tools.append(G.sizes, G.clear);
    G.done = donePanel(el.tray, [
      { label: WORDS.more, icon: 'arrow', primary: true, onClick: () => go('magic-crayon') },
      { label: WORDS.again, icon: 'reset', onClick: again },
    ]);
    words();
    onLang(words);
  },
  show(arg) {
    G.shown = true;
    renderBar();
    const p = arg && PICS.find((q) => q.id === arg);   // the book's pages, or any picture by its address
    if (p) openPage(p);
    else if (G.view !== 'pages') showPages();
    else layout();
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
    cancelAnimationFrame(G.shineRaf);
    G.shineRaf = 0;
    // canvases are a lot of memory for a hidden screen: they're drawn again on coming back
    G.pad.free();
    G.pad.el.hidden = true;
    G.padS = 0;
    for (const cv of [G.tint, G.glow, G.model, G.modelHi]) cv.width = cv.height = 0;
    G.modelS = 0;
    if (G.truth) G.truth.width = G.truth.height = 0;
    freeBook();
    backTo('pages');
  },
  layout,
  // the iPad put away: her coloring is kept now, and a finger that was down lets go
  away() { if (G.view === 'page') { G.pad.cancel(); saveNow(); } },
  // back again: if the iPad dropped the drawing's pixels meanwhile, it comes back from what was kept
  back() {
    if (G.view === 'page' && G.p && G.pad.ready && G.pad.lost()) {
      const p = G.p, tok = G.tok;
      G.pad.enabled = false;
      loadDrawing(keptDrawing('magic-crayon', KEY(p))).then((img) => {
        if (G.tok !== tok || G.p !== p) return;
        G.pad.load(img);
        G.pad.redrawLines();
        G.pad.enabled = !G.finished || G.el.stage.dataset.state === 'done';
        drawModel();
      });
    }
  },
});
