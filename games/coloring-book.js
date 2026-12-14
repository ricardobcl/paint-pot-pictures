// games/coloring-book.js: Coloring Book. The app's pictures as line art, to color freely with the pencil case: a crayon,
// a colored pencil, a felt-tip, a paintbrush, a glitter pen, a rainbow crayon, a paint pot and an eraser. At 4 the
// color stays inside the shape where the stroke began, and a tap fills a shape; at 5 it stays inside, and only the
// paint pot fills; at 6+ it goes wherever she puts it, as on paper, with thinner tools. Her coloring of every page is
// kept, and shows on the page's picture in the book. A "finished" button comes once she has colored a fair share.
const store = gameStore('coloring-book');
let G = null;   // the game while it's built: its elements, the pad, the page open

// The three ways to color: size is the tools' width, times their own.
const LEVELS = [
  { n: 4, shown: '4', keep: 'area', tap: true, size: 1.45 },
  { n: 5, shown: '5', keep: 'area', tap: false, size: 1.12 },
  { n: 6, shown: '6+', keep: null, tap: false, size: 0.8 },
];
const TOOLS = ['crayon', 'pencil', 'marker', 'brush', 'glitter', 'rainbow', 'fill', 'eraser'];
// The pages: the simplest pictures first (one big thing in big areas), then busier ones.
const PAGES = [1, 2, 3].flatMap((lv) => PICS.filter((p) => p.level === lv));
const FAIR = 0.4;          // the share of the picture (its background aside) colored before it can be finished
const KEY = (p) => 'page:' + p.id;
const WORDS = {
  pick: { en: 'Pick a page to color!', pt: 'Escolhe uma página para pintar!' },
  start: { en: 'Pick a color, and color the picture!', pt: 'Escolhe uma cor e pinta o desenho!' },
  startTap: { en: 'Color inside a shape, or tap it to fill it!', pt: 'Pinta dentro de uma forma, ou toca nela para a encher!' },
  done: { en: 'What a beautiful picture!', pt: 'Que desenho tão bonito!' },
  finished: { en: "I've finished", pt: 'Já acabei' },
  undo: { en: 'Undo', pt: 'Desfazer' },
  more: { en: 'More pages', pt: 'Mais páginas' },
  keep: { en: 'Keep coloring', pt: 'Continuar a pintar' },
  loading: { en: 'Getting the page ready…', pt: 'A preparar a página…' },
  pages: { en: 'Pages', pt: 'Páginas' },
  allPages: { en: 'All the pages', pt: 'Todas as páginas' },
  page: { en: 'The page to color', pt: 'A página para pintar' },
  level: [
    { en: 'Age 4: the color stays inside the lines, and a tap fills a shape', pt: '4 anos: a cor fica dentro das linhas, e um toque enche uma forma' },
    { en: 'Age 5: the color stays inside the lines', pt: '5 anos: a cor fica dentro das linhas' },
    { en: 'Age 6 and up: color anywhere, as on paper, with thinner pencils', pt: '6 anos ou mais: pinta onde quiseres, como no papel, com lápis mais finos' },
  ],
};

/* ---------- what's kept: the level, the tool and color, and each page's drawing and whether it's finished ---------- */
const level = () => { const n = store.get('level', 4); return LEVELS.find((l) => l.n === n) || LEVELS[0]; };
const keptTool = () => { const t = store.get('tool', 'crayon'); return TOOLS.includes(t) ? t : 'crayon'; };
const keptColor = () => { const c = store.get('color', PALETTE[0].c); return PALETTE.some((x) => x.c === c) ? c : PALETTE[0].c; };
// Pages she finished: { id: { fin: true, more: true if she colored more since } }. Anything else in it is dropped.
function records() {
  if (G && G.recs) return G.recs;
  const raw = store.get('pages', {}), out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [id, r] of Object.entries(raw)) if (PICS.some((p) => p.id === id) && r && r.fin === true) out[id] = { fin: true, more: r.more === true };
  }
  if (G) G.recs = out;
  return out;
}
const saveRecords = () => store.set('pages', records());

/* ---------- pictures for the bar: the levels, the way back, starting again ---------- */
const HEART = heartD(20, 21, 13);
const LEVEL_ICON = [
  // a fat stroke kept inside the heart, with a sparkle: the magic edges
  `<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="cb-l4"><path d="${HEART}"/></clipPath><path d="${HEART}" fill="#fff"/>
    <path d="M4 13 32 6M2 21l34-8M4 29l30-8" stroke="#FF5C93" stroke-width="7" stroke-linecap="round" clip-path="url(#cb-l4)"/>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M33 3.5q.8 3.6 4.2 4.3-3.4.7-4.2 4.3-.8-3.6-4.2-4.3 3.4-.7 4.2-4.3z" fill="#FFD447" stroke="#2A3350" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  // a middling stroke, still inside
  `<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="cb-l5"><path d="${HEART}"/></clipPath><path d="${HEART}" fill="#fff"/>
    <path d="M6 14l26-6M5 20l30-7M7 26l26-6M10 31l20-5" stroke="#FF5C93" stroke-width="4.2" stroke-linecap="round" clip-path="url(#cb-l5)"/>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  // a thin scribble, over the line too
  `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${HEART}" fill="#fff"/>
    <path d="M5 15c6-3 14-6 25-8-8 4-18 8-26 13 9-3 19-7 31-10-10 5-19 9-27 14 7-2 14-5 21-7-5 3-10 6-14 9" fill="none" stroke="#FF5C93" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${HEART}" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
];
const UNDO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const DONE_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${starD(24, 25, 21, 9.5)}" fill="#fff" stroke="#2A3350" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M16 25.5l5.5 5.5L32.5 19" fill="none" stroke="#1FA35B" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// The tile: a page with a heart half colored in, and the crayon doing it.
const TILE = (() => {
  const h = heartD(50, 52, 23);
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <g transform="rotate(-7 52 60)"><rect x="12" y="13" width="78" height="94" rx="9" fill="#fff" ${INKLINE}/>
      <clipPath id="cb-tile"><path d="${h}"/></clipPath>
      <g clip-path="url(#cb-tile)" stroke="#FF4F7E" stroke-width="9" stroke-linecap="round"><path d="M18 30l44-12M16 44l50-14M18 58l44-12M22 72l34-9"/></g>
      <path d="${h}" fill="none" ${INKLINE}/>
      <path d="M22 94h18M46 94h28" stroke="#C9D3E3" stroke-width="3" stroke-linecap="round"/></g>
    <g transform="rotate(38 92 72)"><path d="M84 42l4-11q4-5 8 0l4 11z" fill="#FF4F7E" ${INKLINE}/><rect x="84" y="42" width="16" height="54" rx="3" fill="#FF4F7E" ${INKLINE}/>
      <path d="M84 49h16M84 88h16" stroke="#2A3350" stroke-width="2.4" opacity=".5"/><rect x="87.5" y="55" width="9" height="27" rx="2" fill="#fff" opacity=".55"/></g>
  </svg>`;
})();

/* ---------- the book: every page, as she left it ---------- */
function showPages() {
  leavePage();
  G.view = 'pages';
  const st = G.el.stage;
  st.dataset.view = 'pages';
  st.dataset.state = 'pages';
  delete st.dataset.pic;
  delete st.dataset.areas;
  backTo('pages');
  G.book.hidden = false;
  G.sheet.hidden = G.pad.el.hidden = G.case.hidden = G.clear.hidden = true;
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
      b.className = 'cb-page is-loading';
      b.dataset.pic = p.id;
      b.innerHTML = `<canvas></canvas><span class="cb-star" hidden>${STAR}</span>`;
      b.addEventListener('click', () => go('coloring-book/' + p.id));
      G.grid.append(b);
      G.cards.set(p.id, b);
    });
  }
  words();
  const recs = records();
  PAGES.forEach((p) => {
    const b = G.cards.get(p.id);
    b.querySelector('.cb-star').hidden = !(recs[p.id] && recs[p.id].fin);
    b.dataset.fin = recs[p.id] && recs[p.id].fin ? '1' : '0';
  });
  // Each page's picture is drawn as it comes near the screen: a picture not cut yet is cut first, so only the pages
  // she scrolls to are cut, not all of them at once.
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
// A page's picture: the outlines, with her coloring under them.
function drawCard(p) {
  const b = G.cards.get(p.id), url = keptDrawing('coloring-book', KEY(p)), tok = (G.cardTok[p.id] = {});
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
  st.dataset.share = st.dataset.colored = '0';
  delete st.dataset.areas;
  backTo('book');
  G.book.hidden = true;
  G.sheet.hidden = G.case.hidden = G.clear.hidden = false;
  G.pad.el.hidden = true;
  G.loading.hidden = !!p.g;
  G.fin.hidden = true;
  G.done.hide();
  G.share = 0;
  G.unsaved = false;
  G.held = p;
  const tok = G.tok = {};
  layout();
  hold(p).then(() => { if (G.tok === tok && G.shown) ready(p, tok); });
}
async function ready(p, tok) {
  const A = pictureAreas(p);
  if (!A) return;
  G.areas = A;
  // for the tests: each area as [x, y] well inside it, its share of the sheet in %, the sheet's sides it touches, its
  // paint, and its box, in sheet units
  const r1 = (v) => Math.round(v * 10) / 10, U = A.L / 100;
  G.el.stage.dataset.areas = JSON.stringify(A.mid.map((m, a) => [r1(m[0]), r1(m[1]), r1((A.size[a] / (A.L * A.L)) * 100), A.edge[a], A.color[a], ...A.box[a].map((v, i) => r1((v + (i > 1 ? 1 : 0)) / U))]));
  const pad = G.pad;
  pad.areas = A;
  pad.onLines = (c, S) => A.drawLines(c, S);
  pad.enabled = false;
  G.pad.el.hidden = false;
  G.loading.hidden = true;
  layout();
  pad.redrawLines();
  useLevel();
  const img = await loadDrawing(keptDrawing('coloring-book', KEY(p)));
  if (G.tok !== tok || !G.shown) return;
  pad.load(img);
  pad.enabled = true;
  G.el.stage.dataset.state = 'color';
  measure();
  const rec = records()[p.id];
  if (rec && rec.fin && !rec.more && G.share >= FAIR) { G.done.show(doneWords(), false); G.el.stage.dataset.state = 'done'; G.fin.hidden = true; }
  else if (!G.saidStart) { G.saidStart = true; say(level().tap ? WORDS.startTap : WORDS.start); }
  if (!store.get('taught', false) && G.share === 0) later(() => { if (G.p === p && !G.pad.strokes) demo(); }, 1600);
  armHint();
}
// Leaving a page: what she drew is kept, and the picture let go.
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
  G.view = null;
  G.p = null;
  stopHint();
  G.done.hide();
}
function useLevel() {
  const lv = level(), pad = G.pad;
  pad.keepIn = lv.keep;
  pad.tapFills = lv.tap;
  pad.size = lv.size;
  G.el.stage.dataset.level = lv.n;
}

/* ---------- keeping her coloring ---------- */
function saveSoon() { clearTimeout(G.saveTimer); G.saveTimer = setTimeout(saveNow, 1200); }
function saveNow() {
  clearTimeout(G.saveTimer);
  const p = G.p;
  if (!p || !G.unsaved || !G.pad.ready) return;
  if (G.pad.drawing) { saveSoon(); return; }   // after this stroke
  G.unsaved = false;
  const cov = G.pad.coverage();
  if (cov.all < 0.002) { forgetDrawing('coloring-book', KEY(p)); G.el.stage.dataset.saved = '1'; }
  else G.el.stage.dataset.saved = keepDrawing('coloring-book', KEY(p), G.pad) ? '1' : '0';
  G.stale.add(p.id);
}
// How much she has colored: the share of the picture, its background aside, or of the whole sheet if that's more.
function measure() {
  const A = G.areas, st = G.el.stage;
  if (!A || !G.pad.ready) return;
  const cov = G.pad.coverage();
  let fg = 0, on = 0;
  if (cov.areas) A.size.forEach((sz, a) => { if (A.edge[a] < 2) { fg += sz; on += sz * cov.areas[a]; } });
  G.share = Math.max(fg ? on / fg : 0, cov.all);
  st.dataset.colored = Math.round(cov.all * 100);
  st.dataset.share = Math.round(G.share * 100);
  st.dataset.strokes = G.pad.strokes;
  G.undoBtn.disabled = !G.pad.canUndo;
  const can = G.share >= FAIR && G.done.el.hidden;
  if (can && G.fin.hidden && !REDUCED) G.fin.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  G.fin.hidden = !can;
  st.dataset.finishable = can ? '1' : '0';
}
function changed() {
  G.unsaved = true;
  if (!G.done.el.hidden) {   // more coloring after the celebration: the panel makes way
    G.done.hide();
    const rec = records()[G.p.id];
    if (rec) { rec.more = true; saveRecords(); }
  }
  G.el.stage.dataset.state = 'color';
  measure();
  saveSoon();
  armHint();
}
// "You colored the heart!", in both languages.
const doneWords = () => ({ en: fill(UI.youColored.en, { name: 'the ' + G.p.name.toLowerCase() }), pt: fill(UI.youColored.pt, { name: (PT.pictures || {})[G.p.id] || G.p.name }) });
function finish() {
  if (!G.p || G.share < FAIR || !G.done.el.hidden) return;
  G.pad.cancel();
  saveNow();
  const recs = records(), first = !(recs[G.p.id] && recs[G.p.id].fin);
  recs[G.p.id] = { fin: true, more: false };
  saveRecords();
  G.fin.hidden = true;
  G.el.stage.dataset.state = 'done';
  G.el.stage.dataset.finishable = '0';
  sfx.fanfare();
  confetti(PALETTE.slice(0, 9).map((x) => x.c));
  G.done.show(doneWords(), true, first);
  say(WORDS.done);
  stopHint();
}
function keepColoring() {
  G.done.hide();
  G.el.stage.dataset.state = 'color';
  const rec = records()[G.p && G.p.id];
  if (rec) { rec.more = true; saveRecords(); }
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
  if (!G.p || !G.pad.ready) return;
  if (G.armTimer) {
    disarmClear();
    G.pad.clear();
    forgetDrawing('coloring-book', KEY(G.p));
    const recs = records();
    delete recs[G.p.id];
    saveRecords();
    G.unsaved = false;
    G.stale.add(G.p.id);
    G.done.hide();
    G.el.stage.dataset.state = 'color';
    sfx.clear();
    measure();
    return;
  }
  if (!G.pad.strokes && G.share === 0) return;
  G.clear.classList.add('armed');
  G.clear.querySelector('.lbl').textContent = t('tapAgainClear');
  G.armTimer = setTimeout(disarmClear, 3000);
}

/* ---------- showing her how, and hints ---------- */
// Timers that hide() stops.
function later(f, ms) { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; }
function stopHint() { clearTimeout(G.hint); G.hint = 0; hideHand(); }
// After a quiet spell: in the book, a hand taps the first page; on a blank page it colors a shape; on a page colored
// enough, it taps the finished button, once. Never more than once each.
function armHint() {
  clearTimeout(G.hint);
  G.hint = setTimeout(() => {
    if (!G.shown || G.pad.drawing) return;
    if (G.view === 'pages' && !G.hinted.has('pages') && ![...G.cards.values()].some((b) => b.dataset.colored === '1')) {
      G.hinted.add('pages');
      const first = G.cards.get(PAGES[0].id);
      if (first && first.getBoundingClientRect().top < innerHeight) showHand({ tap: first });
    } else if (G.view === 'page' && G.el.stage.dataset.state === 'color') {
      if (G.share === 0 && !G.hinted.has('color' + G.p.id)) { G.hinted.add('color' + G.p.id); demo(); }
      else if (!G.fin.hidden && !G.hinted.has('fin' + G.p.id)) { G.hinted.add('fin' + G.p.id); showHand({ tap: G.fin }); }
    }
  }, 12000);
}
// A hand colors to and fro across the biggest shape that isn't the background.
function demo() {
  const A = G.areas;
  if (!A || !G.pad.ready || G.view !== 'page') return;
  store.set('taught', true);
  let best = -1;
  for (let a = 0; a < A.n; a++) if (A.edge[a] < 2 && (best < 0 || A.size[a] > A.size[best])) best = a;
  if (best < 0) best = A.size.indexOf(Math.max(...A.size));
  const [mx, my] = A.mid[best], b = A.box[best], U = A.L / 100, w = (b[2] - b[0]) / U, h = (b[3] - b[1]) / U;
  const pts = [[-0.3, -0.12], [0.3, -0.05], [-0.25, 0.05], [0.28, 0.12]].map(([fx, fy]) => {
    const x = mx + fx * Math.min(w, 40), y = my + fy * Math.min(h, 30);
    return A.at(x, y) === best ? [x, y] : [mx, my];
  });
  const r = G.pad.el.getBoundingClientRect(), s = r.width / 100;
  showHand({ drag: pts.map(([x, y]) => [r.left + x * s, r.top + y * s]), size: 64 });
}

/* ---------- the way back: to the book from a page, to the games from the book ---------- */
function backTo(where) {
  const a = G.back, lbl = a.querySelector('.lbl');
  if (where === 'book') {
    a.setAttribute('href', '#coloring-book');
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
  // 56 px buttons, smaller only where the screen is too small for them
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
  G.sheet.style.translate = `${x}px ${y}px`;
  G.sheet.style.width = G.sheet.style.height = S + 2 * pad + 'px';
  cs.style.translate = `${Math.round(kx)}px ${Math.round(ky)}px`;
  G.loading.style.translate = '';
  if (!G.pad.el.hidden) G.pad.place(x + pad, y + pad, S);
}

/* ---------- words, in her language ---------- */
function words() {
  if (!G) return;
  G.loading.textContent = tr(WORDS.loading);
  G.undoBtn.setAttribute('aria-label', tr(WORDS.undo));
  G.fin.setAttribute('aria-label', tr(WORDS.finished));
  G.pad.el.setAttribute('aria-label', tr(WORDS.page));
  if (G.cards) G.cards.forEach((b, id) => b.setAttribute('aria-label', nameOf(PICS.find((p) => p.id === id))));
  if (G.view === 'page') backTo('book');
  if (!G.armTimer) G.clear.querySelector('.lbl').textContent = t('startOver');
  renderBar();
}
function renderBar() {
  renderSizes(G.sizes, LEVELS, level().n, (x) => LEVEL_ICON[LEVELS.indexOf(x)], (x) => tr(WORDS.level[LEVELS.indexOf(x)]), (n) => {
    store.set('level', n);
    renderBar();
    if (G.view === 'page') { useLevel(); armHint(); }
  });
}

/* ---------- the sound of coloring ---------- */
const SCRATCH = {
  crayon: { f: 1500, q: 0.7, vol: 0.05, dur: 0.1 }, rainbow: { f: 1500, q: 0.7, vol: 0.05, dur: 0.1 },
  pencil: { f: 3600, q: 1.1, vol: 0.035, dur: 0.08 }, marker: { f: 2400, q: 2.2, vol: 0.025, dur: 0.09 },
  brush: { f: 700, q: 0.5, vol: 0.04, dur: 0.16 }, glitter: { f: 5200, q: 1.5, vol: 0.03, dur: 0.07 }, eraser: { f: 1100, q: 0.6, vol: 0.05, dur: 0.12 },
};

const P = '#game-coloring-book';
addGame({
  id: 'coloring-book',
  name: { en: 'Coloring Book', pt: 'Livro de Colorir' },
  tile: { color: '#FFE6EE', art: TILE },
  css: `
    ${P} .cb-book { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; padding: 10px 4px 24px; }
    ${P} .cb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; max-width: 1080px; margin-inline: auto; }
    ${P} .cb-page { position: relative; appearance: none; border: 0; padding: 8px; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); cursor: pointer;
      touch-action: manipulation; transition: scale .12s ease; aspect-ratio: 1; }
    ${P} .cb-page:active { scale: .94; }
    ${P} .cb-page canvas { display: block; width: 100%; height: 100%; border-radius: 10px; }
    ${P} .cb-page.is-loading canvas { visibility: hidden; }
    ${P} .cb-page.is-loading { background: linear-gradient(110deg, var(--paper) 40%, #EEF2F8 50%, var(--paper) 60%) 0 0 / 300% 100%; animation: cb-wait 1.6s linear infinite; }
    @keyframes cb-wait { to { background-position: -150% 0; } }
    ${P} .cb-star { position: absolute; right: -6px; top: -8px; width: 40px; height: 40px; color: var(--sun); filter: drop-shadow(0 2px 0 rgba(30, 41, 68, .35)); }
    ${P} .cb-star svg { width: 100%; height: 100%; stroke: #2A3350; stroke-width: 1.4; }
    ${P} .cb-sheet { position: absolute; left: 0; top: 0; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); pointer-events: none; }
    ${P} .cpad { border-radius: 4px; overflow: hidden; }
    ${P} .cb-case { position: absolute; left: 0; top: 0; display: grid; gap: 14px; align-items: center; justify-items: center; }
    ${P} .cb-case.below { grid-template-columns: auto auto auto; grid-template-areas: "undo tools fin" ". colors ."; column-gap: 14px; }
    ${P} .cb-case.below .pc-tools, ${P} .cb-case.below .pc-colors { --pc-cols: 8; }
    ${P} .cb-case.side { grid-template-columns: auto auto; grid-template-areas: "tools colors" "undo fin"; column-gap: 22px; }
    ${P} .cb-case.side .pc-tools { --pc-cols: 2; }
    ${P} .cb-case.side .pc-colors { --pc-cols: 4; }
    ${P} .pc-tools { grid-area: tools; }
    ${P} .pc-colors { grid-area: colors; }
    ${P} .cb-undo { grid-area: undo; width: var(--pc-s, 56px); height: var(--pc-s, 56px); border-radius: 50%; padding: 0; }
    ${P} .cb-undo svg { width: 58%; height: 58%; }
    ${P} .cb-fin-slot { grid-area: fin; width: calc(var(--pc-s, 56px) * 1.25); height: calc(var(--pc-s, 56px) * 1.25); display: grid; place-items: center; }
    ${P} .cb-fin { appearance: none; border: 0; padding: 0; width: 100%; height: 100%; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
      background: var(--sun); box-shadow: var(--gloss), 0 0 0 3px var(--ink), var(--shadow); touch-action: manipulation; transition: scale .12s ease; }
    ${P} .cb-fin:active { scale: .9; }
    ${P} .cb-fin svg { width: 76%; height: 76%; }
    ${P} .cb-clear .lbl { display: none; }
    ${P} .cb-clear.armed .lbl { display: inline; }
    ${P} .cb-clear.armed { padding: 0 12px; width: auto; }
    @media (max-width: 600px) { ${P} .bar-title h2 { visibility: hidden; } ${P} .game-tools .size { padding: 6px; } ${P} .game-tools .size span { display: none; } }
  `,
  sounds: {
    // a crayon on paper: a soft scratch, louder when she goes faster
    cbScratch: (m, t0, tool, v) => { const s = SCRATCH[tool]; if (s) hiss(m, t0, { f: s.f * (0.9 + Math.random() * 0.2), q: s.q, vol: s.vol * (0.5 + 0.5 * v), dur: s.dur, rise: 0.02 }); },
    // paint poured into a shape
    cbFill: (m, t0) => { bubble(m, t0, 300, 0.1); hiss(m, t0 + 0.02, { f: 600, to: 1400, q: 0.8, vol: 0.05, dur: 0.3, rise: 0.05, echo: 0.2 }); },
  },
  build(el) {
    G = {
      el, shown: false, view: null, p: null, held: null, tok: null, areas: null, cards: null, drawn: new Set(), stale: new Set(), cardTok: {},
      watch: null, recs: null, share: 0, unsaved: false, timers: new Set(), hint: 0, hinted: new Set(), armTimer: 0, saveTimer: 0, saidPick: false, saidStart: false,
      lastSound: 0,
    };
    G.back = el.bar.querySelector('a.has-lbl');
    el.stage.innerHTML = `<div class="cb-book" hidden><div class="cb-grid"></div></div><div class="cb-sheet" hidden></div>
      <div class="cb-case" hidden><button class="btn cb-undo" type="button">${UNDO_ICON}</button><div class="cb-fin-slot"><button class="cb-fin" type="button" hidden>${DONE_ICON}</button></div></div>
      <p class="loading" hidden></p>`;
    G.book = el.stage.querySelector('.cb-book');
    G.grid = el.stage.querySelector('.cb-grid');
    G.sheet = el.stage.querySelector('.cb-sheet');
    G.case = el.stage.querySelector('.cb-case');
    G.undoBtn = el.stage.querySelector('.cb-undo');
    G.fin = el.stage.querySelector('.cb-fin');
    G.loading = el.stage.querySelector('.loading');
    // the sheet she colors, over the white card, and the pencil case
    const pad = G.pad = colorPad();
    pad.el.hidden = true;
    el.stage.insertBefore(pad.el, G.case);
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
    pad.onStroke = (o) => { if (o.fill) sfx.cbFill(); changed(); };
    // the sound of coloring, every so often as she moves
    pad.el.addEventListener('pointermove', (e) => {
      if (!pad.drawing || e.timeStamp - G.lastSound < 85) return;
      const v = Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 14);
      G.lastSound = e.timeStamp;
      sfx.cbScratch(pad.tool, v);
    });
    G.undoBtn.addEventListener('click', () => { if (G.pad.undo()) { sfx.swish(); changed(); } });
    G.fin.addEventListener('click', finish);
    // the bar: the levels, and starting the page again
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes cb-sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    G.clear = document.createElement('button');
    G.clear.type = 'button';
    G.clear.className = 'btn has-lbl cb-clear';
    G.clear.innerHTML = `${ICON.reset}<span class="lbl"></span>`;
    G.clear.dataset.tAria = 'startOver';
    G.clear.hidden = true;
    G.clear.addEventListener('click', tapClear);
    el.tools.append(G.sizes, G.clear);
    G.done = donePanel(el.tray, [
      { label: WORDS.more, icon: 'arrow', primary: true, onClick: () => go('coloring-book') },
      { label: WORDS.keep, onClick: keepColoring },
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
    // canvases are a lot of memory for a hidden screen: they're drawn again on coming back
    G.pad.free();
    G.pad.el.hidden = true;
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
      loadDrawing(keptDrawing('coloring-book', KEY(p))).then((img) => {
        if (G.tok !== tok || G.p !== p) return;
        G.pad.load(img);
        G.pad.redrawLines();
        G.pad.enabled = true;
        measure();
      });
    }
  },
});
