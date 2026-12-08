// games/sticker-book.js: the Sticker Book. Each round she finishes, in any game, earns her a sticker (earnSticker in
// index.html), and here they all are: pages of eight, in full colour, each in a place of its own. Tapped, a sticker
// wiggles and says its name. The ones still to come wait in their places as soft shapes: no locks, and no count.
// New ones land on their page, with stars, the next time the book opens.
const store = gameStore('sticker-book');
const PER = 8;                                                      // stickers on a page
const PAGES = Math.ceil(ART_DATA.stickers.length / PER);
const PAPERS = ['#FFF6DC', '#E6F3FF', '#FFECF2', '#E9F7E0', '#F0EBFF'];   // each page its own paper
const WAITING = 'rgba(42, 51, 80, .11)';                            // the soft shape of a sticker still to come
let G = null;   // the book: its screen, its slots, and what she has; G.on while it's open

const WORDS = {
  empty: { en: 'Finish a game, and a sticker comes for your book!', pt: 'Acaba um jogo, e vem um autocolante para a tua caderneta!' },
  toCome: { en: 'A sticker still to come', pt: 'Um autocolante ainda por vir' },
  page: { en: 'Page {n}', pt: 'Página {n}' },
  prev: { en: 'Page before', pt: 'Página anterior' },
  next: { en: 'Next page', pt: 'Página seguinte' },
};
// A sticker's name in her language ("bunny", "coelhinho"), and its resting tilt on the page, the same every time.
const stickerName = (a) => ptOr('stickers', a.id, a.name);
const tilt = (id) => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997; return (h % 15) - 7; };
const pageOf = (id) => Math.floor(ART_DATA.stickers.findIndex((a) => a.id === id) / PER);

function later(ms, f) {
  const t = setTimeout(() => { G.timers.delete(t); if (G.on) f(); }, ms);
  G.timers.add(t);
}

/* ---------- a page: its eight places, each a sticker or the shape of one to come ---------- */
function fill() {
  const list = ART_DATA.stickers.slice(G.page * PER, G.page * PER + PER);
  G.pageEl.style.setProperty('--pp', PAPERS[G.page % PAPERS.length]);
  G.slots.forEach((s, i) => {
    const a = list[i];
    s.el.hidden = !a;
    s.id = a ? a.id : null;
    s.got = !!a && G.have.has(a.id);
    s.el.classList.toggle('got', s.got);
    s.el.dataset.id = s.id || '';
    s.el.dataset.got = s.got ? '1' : '';
    s.el.style.rotate = s.got ? tilt(a.id) + 'deg' : '';
    s.cv.getAnimations().forEach((x) => x.cancel());
    s.cv.style.opacity = s.got && G.fresh.has(a.id) ? '0' : '';   // it lands in a moment
    if (a) draw(s);
  });
  G.el.stage.dataset.page = G.page;
  G.el.stage.dataset.got = G.have.size;
  G.prev.hidden = G.page === 0;
  G.next.hidden = G.page === PAGES - 1;
  G.dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === G.page)));
  words();
}
function draw(s) {
  if (!G.cell || !s.id) return;
  const a = STICKS.get(s.id), d = stickerDims(a), L = Math.round(G.cell * 0.8);
  paintSticker(s.cv, a, d.w >= d.h ? L : Math.round((L * d.w) / d.h), d.h >= d.w ? L : Math.round((L * d.h) / d.w), false);
  if (s.got) return;
  const c = s.cv.getContext('2d');
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = WAITING;
  c.fillRect(0, 0, s.cv.width, s.cv.height);
  c.restore();
}
function words() {
  G.slots.forEach((s) => { if (s.id) s.el.setAttribute('aria-label', s.got ? stickerName(STICKS.get(s.id)) : tr(WORDS.toCome)); });
  G.dots.forEach((d, i) => d.setAttribute('aria-label', tr(WORDS.page, { n: i + 1 })));
  G.prev.setAttribute('aria-label', tr(WORDS.prev));
  G.next.setAttribute('aria-label', tr(WORDS.next));
}

// Stickers earned since the book was last open land on the page, one by one, with stars.
function landNew() {
  const turns = G.turns;
  G.slots.filter((s) => s.got && G.fresh.has(s.id)).forEach((s, k) => later(k * 380, () => {
    if (G.turns !== turns) return;   // the page turned meanwhile: they land when it's back
    G.fresh.delete(s.id);
    G.seen.add(s.id);
    store.set('seen', [...G.seen]);
    s.cv.style.opacity = '';
    sfx.sbLand(k);
    if (REDUCED) return;
    s.cv.animate([{ transform: 'scale(1.8) rotate(-18deg)', opacity: 0 }, { transform: 'scale(.92) rotate(4deg)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }],
      { duration: 480, easing: 'ease-out' });
    later(260, () => sparkle(...mid(s.el), SPARKS, 9, G.cell * 0.55));
  }));
}

function turn(to) {
  to = Math.max(0, Math.min(PAGES - 1, to));
  if (to === G.page) return;
  const dir = to > G.page ? 1 : -1;
  G.page = to;
  G.turns++;
  store.set('page', to);
  sfx.flip(true);
  fill();
  if (!REDUCED) G.pageEl.animate([{ transform: `translateX(${dir * 70}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
  if (G.slots.some((s) => s.got && G.fresh.has(s.id))) later(320, landNew);
}

// Tapped: a sticker she has wiggles and says its name; a place still waiting gives a small shake, and no sound.
function tapSlot(s, i) {
  if (!s.id || performance.now() < G.noTap) return;
  if (!s.got) {
    if (!REDUCED) s.cv.animate([0, -5, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 320, easing: 'ease-in-out' });
    return;
  }
  const a = STICKS.get(s.id);
  sfx.pick(G.page * 3 + i);
  say(stickerName(a));
  if (!REDUCED) s.cv.animate([0, -12, 10, -7, 4, 0].map((r) => ({ transform: `rotate(${r}deg) scale(${r ? 1.08 : 1})` })), { duration: 620, easing: 'ease-in-out' });
}

function layout() {
  if (!G || !G.on) return;
  const W = G.el.stage.clientWidth, H = G.el.stage.clientHeight;
  if (W < 160 || H < 160) return;
  const A = W < 560 ? 56 : 64, side = A + (W < 560 ? 8 : 18), cols = W > H * 1.1 ? 4 : 2, rows = PER / cols;
  const pad = Math.round(Math.min(W, H) * 0.03) + 8, gap = Math.round(Math.min(W, H) * 0.015) + 6;
  const cell = Math.floor(Math.min((W - 2 * side - 2 * pad - (cols - 1) * gap) / cols, (H - 20 - 2 * pad - (rows - 1) * gap) / rows, 250));
  const pw = cols * cell + (cols - 1) * gap + 2 * pad, ph = rows * cell + (rows - 1) * gap + 2 * pad;
  const x = Math.round((W - pw) / 2), y = Math.round((H - ph) / 2);
  Object.entries({ '--cols': cols, '--cell': cell + 'px', '--gap': gap + 'px', '--pad': pad + 'px' }).forEach(([k, v]) => G.pageEl.style.setProperty(k, v));
  G.pageEl.style.translate = `${x}px ${y}px`;
  G.el.stage.style.setProperty('--arrow', A + 'px');
  G.prev.style.translate = `${Math.max(4, x - A - 12)}px ${Math.round(H / 2 - A / 2)}px`;
  G.next.style.translate = `${Math.min(W - A - 4, x + pw + 12)}px ${Math.round(H / 2 - A / 2)}px`;
  if (cell !== G.cell) { G.cell = cell; G.slots.forEach(draw); }
}

const P = '#game-sticker-book';
addGame({
  id: 'sticker-book',
  name: { en: 'Sticker Book', pt: 'Caderneta' },
  tile: { color: '#DCEEFF', art: BOOK_ART },
  css: `
    ${P} .sb-page { position: absolute; left: 0; top: 0; box-sizing: border-box; display: grid; grid-template-columns: repeat(var(--cols), var(--cell));
      grid-auto-rows: var(--cell); gap: var(--gap); padding: var(--pad); border-radius: 26px; background: var(--pp);
      box-shadow: inset 0 0 0 3px rgba(42, 51, 80, .07), 0 0 0 5px var(--card), var(--shadow); }
    ${P} .sb-slot { appearance: none; position: relative; margin: 0; padding: 0; border: 0; border-radius: 22px; background: none; cursor: pointer;
      display: grid; place-items: center; touch-action: manipulation; color: inherit; }
    ${P} .sb-slot::before { content: ""; position: absolute; inset: 4%; border-radius: 20px; border: 3px dashed rgba(42, 51, 80, .12); pointer-events: none; }
    ${P} .sb-slot.got::before { display: none; }
    ${P} .sb-slot canvas { display: block; pointer-events: none; }
    ${P} .sb-slot.got canvas { filter: drop-shadow(0 3px 3px rgba(30, 41, 68, .28)); }
    ${P} .sb-slot:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
    ${P} .sb-turn { position: absolute; left: 0; top: 0; width: var(--arrow, 64px); height: var(--arrow, 64px); border-radius: 50%; z-index: 2; }
    ${P} .sb-turn svg { width: 30px; height: 30px; }
    ${P} .sb-dots { display: flex; justify-content: center; }
    ${P} .sb-dot { appearance: none; border: 0; margin: 0; padding: 0; width: 56px; height: 52px; background: none; cursor: pointer;
      display: grid; place-items: center; touch-action: manipulation; }
    ${P} .sb-dot i { width: 16px; height: 16px; border-radius: 50%; background: var(--track); box-shadow: inset 0 0 0 2px var(--edge); transition: transform .2s ease; }
    ${P} .sb-dot[aria-selected="true"] i { background: var(--sun); transform: scale(1.3); }
  `,
  sounds: {
    // a new sticker landing on its page: a soft pat and a twinkle, a little higher for each one
    sbLand: (m, t0, k) => {
      blip(m, t0, { f: 300, to: 170, vol: 0.16, dur: 0.09, rise: 0.002 });
      bell(m, t0 + 0.05, penta(7 + k * 2), 0.06, 0.8);
      bell(m, t0 + 0.13, penta(9 + k * 2), 0.04, 0.8);
    },
  },
  build(el) {
    G = { el, on: false, timers: new Set(), page: 0, turns: 0, cell: 0, have: new Set(), seen: new Set(), fresh: new Set(), swipe: null, noTap: 0 };
    el.stage.innerHTML = `<div class="sb-page">${Array.from({ length: PER }, () => '<button class="sb-slot" type="button"><canvas></canvas></button>').join('')}</div>
      <button class="btn icon sb-turn sb-prev" type="button">${ICON.back}</button><button class="btn icon sb-turn sb-next" type="button">${ICON.arrow}</button>`;
    el.tray.innerHTML = `<div class="sb-dots" role="group">${Array.from({ length: PAGES }, (_, i) => `<button class="sb-dot" type="button" data-p="${i}"><i></i></button>`).join('')}</div>`;
    G.pageEl = el.stage.querySelector('.sb-page');
    G.slots = [...el.stage.querySelectorAll('.sb-slot')].map((b) => ({ el: b, cv: b.querySelector('canvas'), id: null, got: false }));
    G.prev = el.stage.querySelector('.sb-prev');
    G.next = el.stage.querySelector('.sb-next');
    G.dots = [...el.tray.querySelectorAll('.sb-dot')];
    G.slots.forEach((s, i) => s.el.addEventListener('click', () => tapSlot(s, i)));
    G.prev.addEventListener('click', () => turn(G.page - 1));
    G.next.addEventListener('click', () => turn(G.page + 1));
    G.dots.forEach((d, i) => d.addEventListener('click', () => turn(i)));
    onLang(() => { if (G.on) words(); });
    // a swipe across the page turns it
    el.stage.addEventListener('pointerdown', (e) => {
      if (!G.on || !e.isPrimary || e.target.closest('.sb-turn')) return;
      G.swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    document.addEventListener('pointerup', (e) => {
      const S = G.swipe;
      if (!G.on || !S || S.id !== e.pointerId) return;
      G.swipe = null;
      const dx = e.clientX - S.x, dy = e.clientY - S.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      G.noTap = performance.now() + 400;   // the lift ends on a sticker: that's no tap
      turn(G.page + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('pointercancel', (e) => { if (G.swipe && G.swipe.id === e.pointerId) G.swipe = null; });
    document.addEventListener('keydown', (e) => {
      if (!G.on || G.el.screen.hidden || e.target.closest?.('input, textarea')) return;
      if (e.key === 'ArrowLeft') turn(G.page - 1);
      else if (e.key === 'ArrowRight') turn(G.page + 1);
    });
  },
  show() {
    G.on = true;
    const earned = stickersEarned();
    G.have = new Set(earned.map((x) => x.id));
    const seen = store.get('seen', []);
    G.seen = new Set((Array.isArray(seen) ? seen : []).filter((id) => G.have.has(id)));
    G.fresh = new Set([...G.have].filter((id) => !G.seen.has(id)));
    const newest = [...earned].reverse().find((x) => G.fresh.has(x.id)), at = +store.get('page', 0);
    G.page = newest ? pageOf(newest.id) : Number.isInteger(at) && at >= 0 && at < PAGES ? at : 0;
    G.swipe = null;
    G.turns++;
    fill();
    layout();
    if (newest) later(450, landNew);
    else if (!earned.length) later(700, () => say(WORDS.empty));
  },
  hide() {
    if (!G) return;
    G.on = false;
    G.swipe = null;
    G.timers.forEach(clearTimeout);
    G.timers.clear();
    G.slots.forEach((s) => s.cv.getAnimations().forEach((x) => x.cancel()));
  },
  layout() { layout(); },
});
