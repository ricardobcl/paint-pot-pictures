// games/mix-a-color.js: Mix-a-Color. Drops from paint pots go into a bowl and get stirred, mixing like paint: red and
// yellow make orange, white makes it paler. Each colour she matches paints the blank part of a little picture and
// joins her palette. Three pictures make a round. Levels: two primaries make a third colour; pale shades where the
// amount of white matters; and browns, olive, pink, grey and dark green, with black, choosing the pots first.
const store = gameStore('mix-a-color');
let G = null;   // the game while it is open: its elements, the round, the bowl and what's moving

const INK_LINE = '#2A3350';
const POTS = {
  r: { hex: '#E8383D', name: { en: 'Red', pt: 'Vermelho' } },
  y: { hex: '#FFD21F', name: { en: 'Yellow', pt: 'Amarelo' } },
  b: { hex: '#2F6FD6', name: { en: 'Blue', pt: 'Azul' } },
  w: { hex: '#FFFFFF', name: { en: 'White', pt: 'Branco' } },
  k: { hex: '#2B2630', name: { en: 'Black', pt: 'Preto' } },
};
const KEYS = ['r', 'y', 'b', 'w', 'k'];
// tol: how close (in OKLab) a mix must be. On the easiest level the right two paints in any amounts from 1:2 to 2:1 count.
const LEVELS = [
  { n: 1, pots: ['r', 'y', 'b', 'w'], tol: 0.03, guess: false },
  { n: 2, pots: ['r', 'y', 'b', 'w'], tol: 0.021, guess: false },
  { n: 3, pots: ['r', 'y', 'b', 'w', 'k'], tol: 0.026, guess: true },
];
// Each colour to make: its recipe (drops of each pot) and the pictures that want it (tools/gen/game_mix_a_color.py).
const TARGETS = [
  { id: 'orange', lvl: 1, mix: { r: 1, y: 1 }, name: { en: 'orange', pt: 'cor de laranja' }, pics: ['carrot', 'pumpkin'] },
  { id: 'green', lvl: 1, mix: { y: 1, b: 1 }, name: { en: 'green', pt: 'verde' }, pics: ['frog', 'cactus'] },
  { id: 'purple', lvl: 1, mix: { r: 1, b: 1 }, name: { en: 'purple', pt: 'roxo' }, pics: ['grapes', 'eggplant'] },
  { id: 'pale-pink', lvl: 2, mix: { r: 1, w: 2 }, name: { en: 'pale pink', pt: 'cor-de-rosa clarinho' }, pics: ['pig'] },
  { id: 'sky-blue', lvl: 2, mix: { b: 1, w: 1 }, name: { en: 'sky blue', pt: 'azul-céu' }, pics: ['whale'] },
  { id: 'mint', lvl: 2, mix: { y: 1, b: 1, w: 2 }, name: { en: 'mint green', pt: 'verde-menta' }, pics: ['mint-ice'] },
  { id: 'lilac', lvl: 2, mix: { r: 1, b: 1, w: 2 }, name: { en: 'lilac', pt: 'lilás' }, pics: ['flower'] },
  { id: 'peach', lvl: 2, mix: { r: 1, y: 1, w: 2 }, name: { en: 'peach', pt: 'cor de pêssego' }, pics: ['peach'] },
  { id: 'cream', lvl: 2, mix: { y: 1, w: 1 }, name: { en: 'cream', pt: 'creme' }, pics: ['sheep'] },
  { id: 'brown', lvl: 3, mix: { r: 1, y: 1, b: 1 }, name: { en: 'brown', pt: 'castanho' }, pics: ['teddy'] },
  { id: 'olive', lvl: 3, mix: { r: 1, y: 2, b: 1 }, name: { en: 'olive green', pt: 'verde-azeitona' }, pics: ['olives'] },
  { id: 'pink', lvl: 3, mix: { r: 1, w: 1 }, name: { en: 'pink', pt: 'cor-de-rosa' }, pics: ['flamingo'] },
  { id: 'grey', lvl: 3, mix: { w: 2, k: 1 }, name: { en: 'grey', pt: 'cinzento' }, pics: ['elephant'] },
  { id: 'dark-green', lvl: 3, mix: { y: 1, b: 1, k: 1 }, name: { en: 'dark green', pt: 'verde-escuro' }, pics: ['pine'] },
];
const WORDS = {
  make: { en: "Let's make {c}!", pt: 'Vamos fazer {c}!' },
  made: { en: 'You made {c}!', pt: 'Fizeste {c}!' },
  stir: { en: 'Stir it round!', pt: 'Mexe a tinta!' },
  guess: { en: 'Which paints will you need?', pt: 'De que tintas vais precisar?' },
  good: { en: 'Good thinking!', pt: 'Bem pensado!' },
  done: { en: 'You mixed them all!', pt: 'Misturaste todas!' },
  next: { en: 'More colors', pt: 'Mais cores' },
  empty: { en: 'Empty the bowl', pt: 'Esvaziar a taça' },
  go: { en: 'Ready', pt: 'Pronto' },
  level: { en: 'Level {n}', pt: 'Nível {n}' },
  bowl: { en: 'Mixing bowl', pt: 'Taça de misturar' },
};
const MAX_DROPS = 16;

// ---------- the paint: RYB mixing ----------
// Red, yellow and blue blend through the corners of a colour cube (orange, green, purple, and brown in the far corner),
// in proportion to the strongest; white then tints it paler by its share of the drops, and black darkens it.
const CUBE = { '000': [255, 255, 255], '100': [232, 56, 61], '010': [255, 210, 31], '001': [47, 111, 214], '110': [255, 140, 26], '011': [61, 170, 74], '101': [132, 70, 196], '111': [107, 66, 40] };
const DARK = [30, 26, 34];
const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function cube(r, y, b) {
  const c = (k) => CUBE[k];
  const x00 = mixRgb(c('000'), c('100'), r), x10 = mixRgb(c('010'), c('110'), r), x01 = mixRgb(c('001'), c('101'), r), x11 = mixRgb(c('011'), c('111'), r);
  return mixRgb(mixRgb(x00, x10, y), mixRgb(x01, x11, y), b);
}
function paint(m) {
  const r = m.r || 0, y = m.y || 0, b = m.b || 0, w = m.w || 0, k = m.k || 0, pig = r + y + b, n = pig + w + k;
  if (!n) return null;
  let c = [255, 255, 255];
  if (pig) { const top = Math.max(r, y, b); c = mixRgb([255, 255, 255], cube(r / top, y / top, b / top), pig / (pig + w)); }
  if (k) c = mixRgb(c, DARK, (k / n) * 0.9);
  return c.map((v) => Math.round(v));
}
const toLin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
function oklab([R, G2, B]) {
  const r = toLin(R), g = toLin(G2), b = toLin(B);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817104871 * g + 0.6299787494 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const far = (a, b) => { const p = oklab(a), q = oklab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const fromHex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const drops = (m) => KEYS.reduce((n, k) => n + (m[k] || 0), 0);
const used = (m) => KEYS.filter((k) => m[k] > 0);
const plus = (a, b) => Object.fromEntries(KEYS.map((k) => [k, (a[k] || 0) + (b[k] || 0)]));
const target = () => TARGETS.find((t) => t.id === G.round.items[G.round.cur].t);
const level = () => LEVELS[G.lvl - 1];
function matches(m, t) {
  const c = paint(m);
  if (!c) return false;
  if (far(c, paint(t.mix)) < level().tol) return true;
  if (level().n !== 1) return false;
  const want = used(t.mix), have = used(m);
  return want.length === have.length && want.every((k) => have.includes(k)) && Math.max(...have.map((k) => m[k])) <= 2 * Math.min(...have.map((k) => m[k]));
}

// ---------- drawing ----------
const POT_SVG = (k) => `<svg viewBox="0 0 100 112" aria-hidden="true"><g stroke="${INK_LINE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M14 36h72v50c0 14-9 21-22 21H36c-13 0-22-7-22-21z" fill="#E6ECF5"/>
  <path d="M14 62h72v14H14z" fill="${POTS[k].hex}" stroke="none"/><path d="M14 62h72M14 76h72" fill="none" stroke-width="2.5" opacity=".35"/>
  <ellipse cx="50" cy="36" rx="36" ry="11" fill="${POTS[k].hex}"/>
  <path d="M24 42c0 10 2 17 6 17s5-7 5-14M64 44c0 12 2 19 6 19s5-8 5-17" fill="${POTS[k].hex}"/></g>
  <ellipse cx="44" cy="33" rx="16" ry="3.5" fill="#fff" opacity=".45"/>
  <g class="mx-lid" stroke="${INK_LINE}" stroke-width="4" stroke-linejoin="round"><ellipse cx="50" cy="33" rx="40" ry="12" fill="#C3CDDD"/><rect x="40" y="13" width="20" height="13" rx="5" fill="#C3CDDD"/></g></svg>`;
const DROP_SVG = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 2C9 9 3 14 3 20a9 9 0 0 0 18 0c0-6-6-11-9-18z" fill="currentColor" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const EMPTY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(38 10 9)"><path d="M2 7h15a7.5 6.5 0 0 1-15 0z" fill="#E3E9F3"/></g>
  <path d="M19 14c-1 1.5-1.6 2.5-1.6 3.3a1.6 1.6 0 0 0 3.2 0c0-.8-.6-1.8-1.6-3.3z" fill="#FF8C1A"/><path d="M15 18.5c-.7 1-1.1 1.7-1.1 2.2a1.1 1.1 0 0 0 2.2 0c0-.5-.4-1.2-1.1-2.2z" fill="#FF8C1A"/></svg>`;
const HAND = `<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M22 66c-6-6-15-16-17-22-2-5 3-8 7-5l6 6V10c0-4 6-4 6 0v20c0-4 6-4 6 0v3c0-4 6-4 6 0v3c0-4 6-4 6 0v14c0 8-3 13-6 16z" fill="#FFE0C2" stroke="${INK_LINE}" stroke-width="3" stroke-linejoin="round"/></svg>`;
const LEVEL_ICON = (a, b, out) => `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${INK_LINE}" stroke-width="1.8" stroke-linejoin="round">
  ${a.map((c, i) => `<path transform="translate(${(i - (a.length - 1) / 2) * 11 + 15} 2) scale(.42)" d="M12 2C9 9 3 14 3 20a9 9 0 0 0 18 0c0-6-6-11-9-18z" fill="${c}"/>`).join('')}
  <path d="M6 22h28a14 10 0 0 1-28 0z" fill="#fff"/><ellipse cx="20" cy="22" rx="12" ry="3" fill="${out}"/></g>${b}</svg>`;
const LEVEL_ICONS = [
  LEVEL_ICON(['#E8383D', '#FFD21F'], '', '#FF8C1A'),
  LEVEL_ICON(['#2F6FD6', '#FFFFFF'], '', '#97B7EB'),
  LEVEL_ICON(['#E8383D', '#FFD21F', '#2F6FD6'], '', '#6B4228'),
];

const ARTS = () => new Map((ART_DATA.games['mix-a-color'] || []).map((a) => [a.id, a]));
// A picture, its blank part (paint 1) in the given colour; with a reveal (0 to 1), the new colour spreads from the middle.
function drawCard(cv, art, S, fill, from, reveal = 1) {
  const c = fitCanvas(cv, S, S), s = S / 100;
  c.clearRect(0, 0, S, S);
  const one = (hex) => { const a = { ...art, colors: [hex, ...art.colors.slice(1)] }; c.save(); c.scale(s, s); drawArt(c, a, a, null, Math.max(1.6, S / 70) / s); c.restore(); };
  if (reveal >= 1) { one(fill); return; }
  one(from);
  c.save();
  c.beginPath();
  c.arc(S / 2, S / 2, Math.max(0, S * 0.75 * reveal), 0, 2 * Math.PI);
  c.clip();
  one(fill);
  c.restore();
}

// ---------- saved state, checked: it may be missing or junk ----------
function loadState() {
  const lv = store.get('level', 1), pal = store.get('palette', []), round = store.get('round', null), bowl = store.get('bowl', null);
  const arts = ARTS();
  const okHex = (h) => typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h);
  const lvl = [1, 2, 3].includes(lv) ? lv : 1;
  let R = null;
  if (round && typeof round === 'object' && round.lvl === lvl && Array.isArray(round.items) && round.items.length === 3 && Number.isInteger(round.cur) && round.cur >= 0 && round.cur < 3) {
    const items = round.items.map((it) => {
      const t = it && TARGETS.find((x) => x.id === it.t && x.lvl === lvl);
      return t && typeof it.pic === 'string' && t.pics.includes(it.pic) && arts.has(it.pic) ? { t: t.id, pic: it.pic, made: okHex(it.made) ? it.made : null } : null;
    });
    if (items.every(Boolean) && new Set(items.map((x) => x.t)).size === 3 && items.slice(0, round.cur).every((x) => x.made) && !items[round.cur].made) R = { lvl, items, cur: round.cur, done: false };
  }
  const counts = {};
  if (bowl && typeof bowl === 'object') KEYS.forEach((k) => { const v = bowl[k]; if (Number.isInteger(v) && v > 0 && v <= MAX_DROPS) counts[k] = v; });
  return { lvl, palette: Array.isArray(pal) ? pal.filter(okHex).slice(-10) : [], round: R, bowl: R && drops(counts) <= MAX_DROPS ? counts : {} };
}
function saveState() {
  if (!G) return;
  store.set('level', G.lvl);
  store.set('palette', G.palette);
  const R = G.round;
  // a colour just made (still flying to its picture) counts as done
  const cur = R ? R.cur + (R.items[R.cur].made ? 1 : 0) : 3;
  store.set('round', R && !R.done && cur < 3 ? { lvl: R.lvl, items: R.items, cur } : null);
  store.set('bowl', R && !R.done && cur === R.cur ? plus(G.bowl.done, G.bowl.wait) : null);
}

// ---------- the game ----------
function later(fn, ms) { const t = setTimeout(() => { G.timers.delete(t); if (G.on) fn(); }, ms); G.timers.add(t); return t; }
function clearTimers() { G.timers.forEach((t) => clearTimeout(t)); G.timers.clear(); clearTimeout(G.hintT); clearTimeout(G.stirT); }
const freshBowl = (done = {}) => ({ done: { ...done }, wait: {}, blobs: [], p: 0, spoon: -0.6, rings: [], level: drops(done) ? 1 : 0, auto: null, tilt: 0, face: 0 });

function renderLevels() {
  renderSizes(G.el.sizes, LEVELS.map((l) => ({ n: l.n })), G.lvl, (x) => LEVEL_ICONS[x.n - 1], (x) => tr(WORDS.level, { n: x.n }), (n) => {
    G.lvl = n;
    newRound();
  });
}
function newRound() {
  const list = shuffle(TARGETS.filter((t) => t.lvl === G.lvl)).slice(0, 3);
  G.round = { lvl: G.lvl, items: list.map((t) => ({ t: t.id, pic: t.pics[(Math.random() * t.pics.length) | 0], made: null })), cur: 0, done: false };
  startRound();
}
function startRound() {
  const E = G.el;
  clearTimers();
  endPress();
  E.done.hide();
  G.bowl = freshBowl(G.bowl0 || {});
  G.bowl0 = null;
  G.busy = false;
  renderLevels();
  buildPots();
  buildCards();
  startTarget(true);
  layout();
}
function startTarget(first) {
  const E = G.el, t = target();
  G.guess = level().guess ? { picking: true, picked: new Set(), open: new Set() } : null;
  if (G.guess && drops(plus(G.bowl.done, G.bowl.wait))) { G.guess.picking = false; used(plus(G.bowl.done, G.bowl.wait)).forEach((k) => G.guess.open.add(k)); level().pots.forEach((k) => G.guess.open.add(k)); }
  G.misses = 0;
  E.recipe.hidden = true;
  E.stage.dataset.target = t.id;
  refreshPots();
  refreshCards();
  saveState();
  armHint();
  later(() => say(prompt(t)), first ? 600 : 300);
  if (first && !G.palette.length && !G.demoed && G.lvl === 1) { G.demoed = true; later(() => showHand('pot', used(t.mix)[0]), 1600); }
}

// What to say for a colour: "Let's make orange!", and on the hardest level, which paints?
function prompt(t) {
  const g = G.guess && G.guess.picking;
  return { en: WORDS.make.en.replace('{c}', t.name.en) + (g ? ' ' + WORDS.guess.en : ''), pt: WORDS.make.pt.replace('{c}', t.name.pt) + (g ? ' ' + WORDS.guess.pt : '') };
}
function buildPots() {
  const E = G.el;
  E.pots.forEach((b) => b.remove());
  E.pots = level().pots.map((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mx-pot';
    b.dataset.pot = k;
    b.innerHTML = POT_SVG(k);
    b.addEventListener('click', (e) => { if (e.detail === 0) usePot(k); });  // a keyboard press; fingers and mice come in as pointers
    E.stage.insertBefore(b, E.bowlCv);
    return b;
  });
  labelPots();
}
function labelPots() { G.el.pots.forEach((b) => b.setAttribute('aria-label', tr(POTS[b.dataset.pot].name))); }
function refreshPots() {
  const g = G.guess;
  G.el.pots.forEach((b) => {
    const k = b.dataset.pot;
    b.classList.toggle('mx-shut', !!g && (g.picking || !g.open.has(k)));
    b.classList.toggle('mx-pick', !!g && g.picking && g.picked.has(k));
    b.classList.toggle('mx-off', !!g && !g.picking && !g.open.has(k));
    b.setAttribute('aria-pressed', String(!!g && g.picking && g.picked.has(k)));
  });
  G.el.go.hidden = !g || !g.picking;
  G.el.go.disabled = !g || !g.picked.size;
}
function buildCards() {
  const E = G.el;
  E.cards.forEach((c) => { c.querySelector('canvas').width = 0; c.remove(); });
  E.cards = G.round.items.map((it, i) => {
    const d = document.createElement('div');
    d.className = 'mx-card';
    d.dataset.i = i;
    d.innerHTML = '<canvas></canvas><span class="mx-swatch" aria-hidden="true"></span><span class="mx-star" aria-hidden="true">' + STAR + '</span>';
    d.addEventListener('click', () => { if (G.round && i === G.round.cur && !G.round.done) { say(prompt(target())); wiggle(d.querySelector('.mx-swatch')); } });
    E.stage.insertBefore(d, E.bowlCv);
    return d;
  });
}
function refreshCards() {
  const R = G.round, arts = ARTS();
  G.el.cards.forEach((d, i) => {
    const it = R.items[i], t = TARGETS.find((x) => x.id === it.t), art = arts.get(it.pic), S = +d.dataset.size || 100;
    d.classList.toggle('on', i === R.cur && !R.done);
    d.classList.toggle('made', !!it.made);
    d.setAttribute('aria-label', tr(t.name));
    d.dataset.target = t.id;
    d.querySelector('.mx-swatch').style.setProperty('--c', toHex(paint(t.mix)));
    if (art && !(G.reveal && G.reveal.i === i)) drawCard(d.querySelector('canvas'), art, S, it.made || '#FFFFFF');
  });
  // her palette: the colours she made last, as many as fit
  const pal = G.el.palette, n = G.slots || 10, show = G.palette.slice(-n);
  pal.textContent = '';
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i');
    if (show[i]) b.style.setProperty('--c', show[i]); else b.className = 'none';
    pal.append(b);
  }
}

// Everything jumps to its place, except that the pictures glide when the next one comes up (glide).
function layout(glide) {
  if (!G || !G.round || !G.on) return;
  const E = G.el, W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 60 || H < 60) return;
  E.stage.classList.toggle('mx-still', !glide);
  const tall = H >= W * 0.95, n = E.pots.length;
  let cardBox, potBox, bowlBox, palBox;
  if (tall) {
    // top to bottom: the pictures, the pots, the bowl, the palette, with the spare room shared out between them
    const ch = Math.round(Math.min(270, H * 0.22, (W - 60) / 2.2 / 0.95)), pot = Math.round(Math.max(64, Math.min(112, (W - 40) / (n + 1.2), H * 0.1)));
    let BW = Math.min(W - 150, 600);
    const fixed = ch + pot * 1.12 + 52 + 18;
    BW = Math.max(160, Math.min(BW, (H - fixed - 40) / 0.9));
    const gap = Math.max(10, (H - fixed - BW * 0.9) / 4);
    cardBox = { x: 8, y: 18 + gap * 0.5, w: W - 16, h: ch };
    potBox = { x: 8, y: cardBox.y + ch + gap, w: W - 16, h: pot * 1.12, s: pot };
    bowlBox = { x: 8, y: potBox.y + potBox.h + gap * 0.8, w: W - 16, h: BW * 0.9, bw: BW };
    palBox = { x: 8, y: Math.min(H - 56, bowlBox.y + bowlBox.h + gap * 0.9), w: W - 16, h: 48 };
  } else {
    const lw = Math.round(Math.min(W * 0.32, 340));
    cardBox = { x: 8, y: 18, w: lw - 8, h: H - 92 };
    palBox = { x: 8, y: H - 60, w: lw - 8, h: 48 };
    const pot = Math.round(Math.max(64, Math.min(104, (W - lw - 40) / (n + 1.2), H * 0.14)));
    const BW = Math.max(160, Math.min(W - lw - 170, (H - pot * 1.12 - 50) / 0.9, 600));
    const gap = Math.max(8, (H - pot * 1.12 - BW * 0.9) / 3);
    potBox = { x: lw + 8, y: gap * 0.8, w: W - lw - 16, h: pot * 1.12, s: pot };
    bowlBox = { x: lw + 8, y: potBox.y + potBox.h + gap, w: W - lw - 16, h: BW * 0.9, bw: BW };
  }
  Object.assign(G, { W, H, tall, slots: Math.max(4, Math.min(10, Math.floor((palBox.w - 34) / (W <= 600 ? 24 : 32)))) });
  // cards: the current one big with its paint swatch, the others smaller
  const R = G.round, k = R.done ? -1 : R.cur;
  const big = tall ? Math.min(cardBox.h, (cardBox.w - 24) / 2.2) : Math.min(cardBox.w * 0.84, cardBox.h * 0.55);
  const small = Math.round(Math.min(big * 0.6, tall ? big : (cardBox.w - 36) / 2));
  const sizes = R.items.map((_, i) => Math.round(i === k ? big : small));
  if (tall) {
    const total = sizes.reduce((a, b) => a + b, 0) + 22 * (sizes.length - 1);
    let x = cardBox.x + (cardBox.w - total) / 2;
    E.cards.forEach((d, i) => { placeCard(d, x, cardBox.y + (cardBox.h - sizes[i]) / 2, sizes[i]); x += sizes[i] + 22; });
  } else {
    const order = [k, ...R.items.map((_, i) => i).filter((i) => i !== k)].filter((i) => i >= 0);
    const bigY = cardBox.y + 8, rowY = bigY + (k >= 0 ? big + 22 : 0);
    let col = 0;
    order.forEach((i) => {
      if (i === k) { placeCard(E.cards[i], cardBox.x + (cardBox.w - big) / 2, bigY, sizes[i]); return; }
      const others = order.filter((j) => j !== k).length, gap = (cardBox.w - others * sizes[i]) / (others + 1);
      placeCard(E.cards[i], cardBox.x + gap + col * (sizes[i] + gap), rowY, sizes[i]);
      col++;
    });
  }
  // the pots in a row, then the bowl, with its empty button beside it
  const ps = potBox.s, pg = Math.min(26, (potBox.w - n * ps) / (n + 1));
  let px = potBox.x + (potBox.w - (n * ps + (n - 1) * pg)) / 2;
  G.potHome = {};
  E.pots.forEach((b) => {
    b.style.width = ps + 'px';
    b.style.height = Math.round(ps * 1.12) + 'px';
    G.potHome[b.dataset.pot] = { x: Math.round(px), y: Math.round(potBox.y) };
    b.style.translate = `${Math.round(px)}px ${Math.round(potBox.y)}px`;
    px += ps + pg;
  });
  const BW = Math.round(bowlBox.bw), BH = Math.round(BW * 0.9);
  const bx = Math.round(bowlBox.x + (bowlBox.w - BW) / 2), by = Math.round(bowlBox.y);
  G.bowlAt = { x: bx, y: by, w: BW, h: BH, cx: bx + BW / 2, cy: by + BW * 0.42, rx: BW * 0.42, ry: BW * 0.115 };
  // placed with translate, not transform, so a wiggle or a tip (rotate, scale) turns them where they stand
  E.bowlCv.style.translate = `${bx}px ${by}px`;
  const eb = 66;
  E.empty.style.translate = `${Math.round(Math.min(W - eb - 8, bx + BW * 0.95))}px ${Math.round(by + BW * 0.48)}px`;
  E.go.style.translate = `${Math.round(bx + BW / 2 - 40)}px ${Math.round(by + BW * 0.42 - 40)}px`;
  E.palette.style.transform = `translate(${Math.round(palBox.x + palBox.w / 2)}px, ${Math.round(palBox.y)}px) translateX(-50%)`;
  refreshCards();
  placeRecipe();
  drawBowl();
  if (!glide) { void E.stage.offsetWidth; E.stage.classList.remove('mx-still'); }
}
function placeCard(d, x, y, S) {
  d.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  d.style.width = d.style.height = S + 'px';
  d.dataset.size = S;
  d.dataset.x = Math.round(x);
  d.dataset.y = Math.round(y);
}

// ---------- the bowl, drawn each frame while something in it moves ----------
function drawBowl() {
  const E = G.el, A = G.bowlAt;
  if (!A) return;
  const B = G.bowl, W = A.w, Hh = A.h, c = fitCanvas(E.bowlCv, W, Hh), now = performance.now();
  c.clearRect(0, 0, W, Hh);
  const cx = W / 2, cy = W * 0.42, rx = W * 0.42, ry = W * 0.115, deep = W * 0.38;
  c.lineJoin = c.lineCap = 'round';
  // inside, then the paint in it
  c.save();
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
  c.fillStyle = '#E3E9F3';
  c.fill();
  c.clip();
  const all = plus(B.done, B.wait), before = paint(B.done), after = paint(all);
  const sx = rx * 0.94, sy = ry * 0.86, sc = cy + ry * 0.12;
  if (after && B.level > 0) {
    const col = before ? mixRgb(before, after, B.p) : after;
    c.globalAlpha = before ? B.level : Math.min(1, B.p * 1.4) * B.level;
    c.fillStyle = toHex(col);
    c.beginPath();
    c.ellipse(cx, sc, sx, sy, 0, 0, 2 * Math.PI);
    c.fill();
    c.globalAlpha = 1;
  }
  // unstirred drops, swirling as she stirs
  B.blobs.forEach((d) => {
    if (now < d.t) return;
    const fade = Math.max(0, 1 - B.p * 1.15) * B.level;
    if (fade <= 0) return;
    const a = d.a + B.spoon * 0.9, r = d.r;
    c.globalAlpha = fade;
    c.strokeStyle = c.fillStyle = POTS[d.k].hex;
    const len = 0.25 + B.p * 2.4, w = Math.max(3, W * 0.05 * (1 - B.p * 0.6));
    c.lineWidth = w;
    c.beginPath();
    c.ellipse(cx, sc, sx * r, sy * r, 0, a, a + len);
    c.stroke();
    if (d.k === 'w') { c.globalAlpha = fade * 0.5; c.strokeStyle = INK_LINE; c.lineWidth = 1; c.stroke(); }
    c.globalAlpha = 1;
  });
  // splash rings where drops land
  B.rings = B.rings.filter((g) => now - g.t < 600);
  B.rings.forEach((g) => {
    const t = Math.max(0, (now - g.t) / 600);
    c.globalAlpha = 1 - t;
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(g.x, g.y, 6 + t * W * 0.12, (6 + t * W * 0.12) * 0.3, 0, 0, 2 * Math.PI);
    c.stroke();
    c.globalAlpha = 1;
  });
  c.restore();
  // the front of the bowl, with a stripe and a face
  c.beginPath();
  c.moveTo(cx - rx, cy);
  c.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
  c.ellipse(cx, cy, rx, deep, 0, 0, Math.PI);
  c.closePath();
  c.fillStyle = '#FFFFFF';
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = '#7FD1FF';
  c.beginPath();
  c.ellipse(cx, cy + deep * 0.12, rx * 1.02, deep * 0.62, 0, 0, Math.PI);
  c.ellipse(cx, cy + deep * 0.12, rx * 1.02, deep * 0.5, 0, Math.PI, 0, true);
  c.fill();
  c.restore();
  c.strokeStyle = INK_LINE;
  c.lineWidth = Math.max(3, W * 0.011);
  c.beginPath();
  c.moveTo(cx - rx, cy);
  c.ellipse(cx, cy, rx, deep, 0, Math.PI, 0, true);
  c.stroke();
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
  c.stroke();
  // foot
  c.beginPath();
  c.ellipse(cx, cy + deep - 2, rx * 0.36, W * 0.03, 0, 0, Math.PI);
  c.stroke();
  // face: happy, or a wobbly "uh-oh" just after a wrong colour
  const fy = cy + deep * 0.5, er = W * 0.028, sad = now < B.face;
  [-1, 1].forEach((d) => {
    const ex = cx + d * W * 0.09;
    c.fillStyle = INK_LINE;
    c.beginPath(); c.ellipse(ex, fy, er, er * 1.25, 0, 0, 2 * Math.PI); c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(ex - er * 0.3, fy - er * 0.45, er * 0.4, 0, 2 * Math.PI); c.fill();
    c.fillStyle = 'rgba(255,140,170,.55)';
    c.beginPath(); c.ellipse(cx + d * W * 0.16, fy + er * 2, er * 1.4, er * 0.8, 0, 0, 2 * Math.PI); c.fill();
  });
  c.strokeStyle = INK_LINE;
  c.lineWidth = Math.max(2.5, W * 0.008);
  c.beginPath();
  if (sad) { c.moveTo(cx - er * 2, fy + er * 3); c.quadraticCurveTo(cx - er, fy + er * 2, cx, fy + er * 3); c.quadraticCurveTo(cx + er, fy + er * 4, cx + er * 2, fy + er * 3); }
  else c.arc(cx, fy + er * 1.2, er * 1.8, 0.2 * Math.PI, 0.8 * Math.PI);
  c.stroke();
  // the spoon: its bowl in the paint, the handle up out of the bowl
  const sa = B.spoon, hx = cx + Math.cos(sa) * rx * 0.5, hy = sc + Math.sin(sa) * ry * 0.5;
  const tx = hx + W * 0.2, ty = hy - W * 0.3;
  c.lineWidth = Math.max(9, W * 0.032);
  c.strokeStyle = INK_LINE;
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke();
  c.lineWidth = Math.max(9, W * 0.032) - 5;
  c.strokeStyle = '#D9A066';
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke();
  c.fillStyle = '#D9A066';
  c.strokeStyle = INK_LINE;
  c.lineWidth = 3;
  c.beginPath(); c.ellipse(hx, hy, W * 0.05, W * 0.03, Math.atan2(ty - hy, tx - hx), 0, 2 * Math.PI); c.fill(); c.stroke();
  E.bowlCv.dataset.color = after && B.p >= 1 ? toHex(after) : before && !drops(B.wait) ? toHex(before) : '';
}
function animate() { if (!G.raf) G.raf = requestAnimationFrame(frame); }
function frame(now) {
  G.raf = 0;
  if (!G.on) return;
  const B = G.bowl;
  let more = B.rings.length > 0 || B.blobs.some((d) => now < d.t + 50);
  if (B.auto) {
    const t = Math.max(0, Math.min(1, (now - B.auto.t0) / B.auto.ms));
    const ease = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    B.spoon = B.auto.a0 + ease * Math.PI * 3;
    stirBy(0, ease * 1.02 - B.auto.done);
    B.auto.done = ease * 1.02;
    if (t >= 1) B.auto = null;
    more = true;
  }
  if (B.drain) {
    const t = Math.max(0, Math.min(1, (now - B.drain.t0) / 700));
    B.level = 1 - t;
    if (t >= 1) { const keep = B.drain.then; G.bowl = freshBowl(); if (keep) keep(); } else more = true;
  }
  if (now < B.face) more = true;
  if (G.reveal) {
    const r = G.reveal, t = Math.max(0, Math.min(1, (now - r.t0) / 650)), d = G.el.cards[r.i], it = G.round.items[r.i];
    const art = ARTS().get(it.pic);
    if (art) drawCard(d.querySelector('canvas'), art, +d.dataset.size, it.made, '#FFFFFF', t);
    if (t >= 1) G.reveal = null; else more = true;
  }
  drawBowl();
  if (more) animate();
}

// ---------- pouring and stirring ----------
function usePot(k) {
  if (!G.round || G.round.done || G.busy) return;
  const g = G.guess;
  if (g && g.picking) {
    if (g.picked.has(k)) g.picked.delete(k); else g.picked.add(k);
    sfx.pick(KEYS.indexOf(k) + 2);
    refreshPots();
    armHint();
    return;
  }
  if (g && !g.open.has(k)) { sfx.oops(); wiggle(potEl(k)); wiggle(G.el.empty); return; }
  pour(k);
}
const potEl = (k) => G.el.pots.find((b) => b.dataset.pot === k);
function wiggle(el) {
  if (!el || REDUCED) return;
  el.animate([{ rotate: '0deg' }, { rotate: '-12deg', scale: '1.1', offset: 0.25 }, { rotate: '10deg', scale: '1.1', offset: 0.55 }, { rotate: '-5deg', offset: 0.8 }, { rotate: '0deg' }], { duration: 600, easing: 'ease-in-out' });
}
function pour(k, from) {
  const B = G.bowl, A = G.bowlAt;
  if (!A) return;
  if (drops(plus(B.done, B.wait)) >= MAX_DROPS) { sfx.oops(); B.face = performance.now() + 1200; wiggle(G.el.empty); animate(); return; }
  B.wait[k] = (B.wait[k] || 0) + 1;
  B.p *= 0.4;
  B.level = 1;
  const pot = potEl(k), home = G.potHome[k], ps = pot.offsetWidth;
  const sx = from ? from.x : home.x + ps / 2, sy = from ? from.y : home.y + ps * 0.3;
  const a = Math.random() * Math.PI * 2, r = 0.25 + Math.random() * 0.5;
  const lx = A.cx + Math.cos(a) * A.rx * 0.9 * r, ly = A.cy + A.ry * 0.12 + Math.sin(a) * A.ry * 0.85 * r;
  const ms = REDUCED ? 1 : 460;
  B.blobs.push({ k, a, r, t: performance.now() + ms });
  if (!from && !REDUCED) pot.animate([{ rotate: '0deg' }, { rotate: `${sx < A.cx ? 28 : -28}deg`, offset: 0.4 }, { rotate: '0deg' }], { duration: 520, easing: 'ease-in-out' });
  const d = document.createElement('span');
  d.className = 'mx-drop';
  d.style.color = POTS[k].hex;
  d.innerHTML = DROP_SVG;
  G.el.stage.append(d);
  const mid = { x: (sx + lx) / 2, y: Math.min(sy, ly) - 40 };
  const run = d.animate([
    { transform: `translate(${sx - 12}px, ${sy - 15}px) scale(.6)` },
    { transform: `translate(${mid.x - 12}px, ${mid.y - 15}px) scale(1)`, offset: 0.45 },
    { transform: `translate(${lx - 12}px, ${ly - 15}px) scale(.8, 1.1)` }], { duration: ms, easing: 'ease-in' });
  run.onfinish = run.oncancel = () => {
    d.remove();
    if (!G.on) return;
    B.rings.push({ x: lx - A.x, y: ly - A.y, t: performance.now() });
    sfx.drip(KEYS.indexOf(k));
    animate();
  };
  animate();
  saveState();
  armHint();
  // poured and not stirred: after a moment the spoon asks to be used
  clearTimeout(G.stirT);
  G.stirT = later(() => { if (drops(G.bowl.wait)) stirHint(); }, 4500);
}
function stirBy(dA, dp) {
  const B = G.bowl;
  if (!drops(B.wait)) { B.spoon += dA; return; }
  B.spoon += dA;
  B.p = Math.min(1, B.p + (dp !== undefined ? dp : Math.abs(dA) / (Math.PI * 2.4)));
  const turn = Math.floor(B.spoon / (Math.PI / 2));
  if (turn !== G.lastSwish) { G.lastSwish = turn; sfx.stir(); }
  if (B.p >= 1) mixed();
}
// Everything in the bowl is stirred in: is it the colour?
function mixed() {
  const B = G.bowl;
  B.done = plus(B.done, B.wait);
  B.wait = {};
  B.blobs = [];
  B.p = 0;
  clearTimeout(G.stirT);
  G.el.hand.hidden = true;
  drawBowl();
  saveState();
  const t = target(), c = paint(B.done);
  if (matches(B.done, t)) { success(c); return; }
  G.misses++;
  const off = used(B.done).filter((k) => !(t.mix[k] > 0));
  if (off.length) {
    // a paint that doesn't belong: a soft "uh-oh", and the empty button bounces
    sfx.oops();
    B.face = performance.now() + 1400;
    later(() => wiggle(G.el.empty), 300);
    animate();
    return;
  }
  sfx.blend();
  later(nudge, 900);
}
// The pot that would bring the bowl closest to the colour gives a little wiggle.
function nudge() {
  const t = target(), B = G.bowl, want = paint(t.mix), now = paint(B.done);
  if (!now || G.round.done) return;
  const open = level().pots.filter((k) => !G.guess || G.guess.open.has(k));
  let best = null, bd = far(now, want);
  open.forEach((k) => { const d = far(paint(plus(B.done, { [k]: 1 })), want); if (d < bd - 0.002) { bd = d; best = k; } });
  wiggle(best ? potEl(best) : G.el.empty);
}
function success(c) {
  const R = G.round, i = R.cur, it = R.items[i], t = target(), hex = toHex(c), card = G.el.cards[i], A = G.bowlAt;
  G.busy = true;
  clearTimeout(G.hintT);
  G.el.recipe.hidden = true;
  it.made = hex;
  // a splash of the paint flies from the bowl to the picture, which fills with it
  const fly = document.createElement('span');
  fly.className = 'mx-fly';
  fly.style.background = hex;
  G.el.stage.append(fly);
  const cx = +card.dataset.x + +card.dataset.size / 2, cy = +card.dataset.y + +card.dataset.size / 2;
  const run = fly.animate([{ transform: `translate(${A.cx - 30}px, ${A.cy - 30}px) scale(.6)` }, { transform: `translate(${(A.cx + cx) / 2 - 30}px, ${Math.min(A.cy, cy) - 90}px) scale(1.2)`, offset: 0.5 },
    { transform: `translate(${cx - 30}px, ${cy - 30}px) scale(1.6)`, opacity: 0.2 }], { duration: REDUCED ? 1 : 650, easing: 'ease-in-out' });
  run.onfinish = run.oncancel = () => {
    fly.remove();
    if (!G.on || G.round !== R) return;
    G.reveal = { i, t0: performance.now() };
    sfx.chime();
    const b = G.el.stage.getBoundingClientRect();
    sparkle(b.left + cx, b.top + cy, [hex, ...SPARKS], 10, +card.dataset.size * 0.6);
    refreshCards();
    const blob = G.el.palette.children[Math.min(G.palette.length, G.slots) - 1];
    if (blob && !REDUCED) blob.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.4)', offset: 0.6 }, { transform: 'none' }], { duration: 500, delay: 200, easing: 'ease-out', fill: 'backwards' });
    animate();
  };
  G.palette = [...G.palette.filter((h) => h !== hex), hex].slice(-10);
  sfx.splash();
  G.bowl.drain = { t0: performance.now(), then: null };
  animate();
  say({ en: WORDS.made.en.replace('{c}', t.name.en), pt: WORDS.made.pt.replace('{c}', t.name.pt) });
  later(advance, 1700);
  saveState();
}
// On to the next colour, or the round is done.
function advance() {
  const R = G.round;
  G.busy = false;
  G.reveal = null;
  if (R.cur < R.items.length - 1) { R.cur++; G.bowl = freshBowl(); startTarget(false); layout(true); return; }
  R.done = true;
  G.bowl = freshBowl();
  saveState();
  layout();
  G.el.done.show(WORDS.done);
  sfx.fanfare();
  confetti([...R.items.map((x) => x.made), ...SPARKS]);
}
function emptyBowl() {
  const B = G.bowl;
  if (!G.round || G.round.done || G.busy) return;
  G.el.recipe.hidden = true;
  if (!drops(plus(B.done, B.wait)) && !(G.guess && !G.guess.picking)) { wiggle(G.el.bowlCv); return; }
  sfx.glug();
  if (!REDUCED) G.el.bowlCv.animate([{ rotate: '0deg' }, { rotate: '-28deg', offset: 0.4 }, { rotate: '-28deg', offset: 0.6 }, { rotate: '0deg' }], { duration: 800, easing: 'ease-in-out' });
  B.drain = { t0: performance.now(), then: () => { if (level().guess) { startTarget(false); } saveState(); drawBowl(); } };
  animate();
  armHint();
}
function guessed() {
  const g = G.guess, t = target();
  if (!g || !g.picking || !g.picked.size) return;
  g.picking = false;
  g.open = new Set(g.picked);
  refreshPots();
  const want = used(t.mix);
  if (want.length === g.open.size && want.every((k) => g.open.has(k))) {
    sfx.magic();
    sparkle(...mid(G.el.go), SPARKS, 10, 60);
    say(WORDS.good);
  }
  armHint();
}

// ---------- hints ----------
function armHint() { clearTimeout(G.hintT); G.hintT = setTimeout(() => { if (G.on) showHint(); }, 12000); }
function stirHint() {
  wiggle(G.el.bowlCv);
  if (!G.stirSaid) { G.stirSaid = true; say(WORDS.stir); showHand('stir'); }
}
function showHint() {
  if (!G.round || G.round.done || G.busy || G.press) { armHint(); return; }
  armHint();
  if (drops(G.bowl.wait)) { showHand('stir'); return; }
  const t = target(), want = used(t.mix);
  if (G.guess && G.guess.picking) { want.forEach((k, i) => later(() => wiggle(potEl(k)), i * 250)); return; }
  // the recipe, as drops beside the picture
  const R = G.el.recipe;
  R.innerHTML = KEYS.filter((k) => t.mix[k]).map((k) => `<span class="mx-rc" style="color:${POTS[k].hex}">${DROP_SVG.repeat(t.mix[k])}</span>`).join('<b>+</b>');
  R.hidden = false;
  placeRecipe();
  if (!REDUCED) R.animate([{ transform: `${R.style.transform} scale(.3)`, opacity: 0 }, { transform: R.style.transform, opacity: 1 }], { duration: 300, easing: 'ease-out' });
  later(() => { R.hidden = true; }, 6500);
  if (drops(G.bowl.done)) later(nudge, 600); else later(() => showHand('pot', want[0]), 500);
}
function placeRecipe() {
  const R = G.el.recipe, card = G.el.cards[G.round.cur];
  if (!card || R.hidden) return;
  const x = +card.dataset.x, y = +card.dataset.y, S = +card.dataset.size;
  const rw = R.offsetWidth, rh = R.offsetHeight;
  let rx = x + S / 2 - rw / 2, ry = y + S + 6;
  if (ry + rh > G.H - 70) ry = y + S - rh - 4;
  rx = Math.max(6, Math.min(G.W - rw - 6, rx));
  R.style.transform = `translate(${Math.round(rx)}px, ${Math.round(ry)}px)`;
}
// A hand shows what to do: tap a pot, or stir round the bowl.
function showHand(kind, k) {
  const H = G.el.hand, A = G.bowlAt;
  if (REDUCED || !A || G.press) return;
  H.getAnimations().forEach((a) => a.cancel());
  H.hidden = false;
  const at = (x, y, s = 1) => `translate(${(x - 27).toFixed(1)}px, ${(y - 10).toFixed(1)}px) scale(${s})`;
  let run;
  if (kind === 'pot' && k && potEl(k)) {
    const h = G.potHome[k], ps = potEl(k).offsetWidth, x = h.x + ps / 2, y = h.y + ps * 0.7;
    run = H.animate([{ transform: at(x, y + 60), opacity: 0 }, { transform: at(x, y), opacity: 1, offset: 0.3 }, { transform: at(x, y, 0.85), offset: 0.45 }, { transform: at(x, y), offset: 0.6 },
      { transform: at(x, y, 0.85), offset: 0.72 }, { transform: at(x, y), offset: 0.85 }, { transform: at(x, y + 40), opacity: 0 }], { duration: 2200, easing: 'ease-in-out', fill: 'both' });
    wiggle(potEl(k));
  } else {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 4; pts.push({ transform: at(A.cx + Math.cos(a) * A.rx * 0.55, A.cy + A.ry * 0.2 + Math.sin(a) * A.ry * 0.6), opacity: i === 0 || i === 16 ? 0 : 1 }); }
    run = H.animate(pts, { duration: 2400, easing: 'linear', fill: 'both' });
  }
  run.onfinish = () => { H.hidden = true; };
}

// ---------- fingers ----------
const stagePt = (e) => { const b = G.el.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
const inBowl = (p) => { const A = G.bowlAt; return A && ((p.x - A.cx) / (A.rx * 1.15)) ** 2 + ((p.y - (A.cy + A.w * 0.12)) / (A.w * 0.4)) ** 2 <= 1; };
function onDown(e) {
  if (!G || !G.on || !G.round || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (G.press && e.isPrimary) endPress();  // a new touch: the old finger's lift got lost
  if (G.press || G.round.done || G.busy) return;
  const pt = stagePt(e), pot = e.target.closest('.mx-pot');
  if (pot) {
    G.press = { kind: 'pot', k: pot.dataset.pot, el: pot, id: e.pointerId, x0: pt.x, y0: pt.y, moved: false };
  } else if (inBowl(pt) && !e.target.closest('button')) {
    const A = G.bowlAt;
    G.press = { kind: 'stir', id: e.pointerId, a: Math.atan2((pt.y - A.cy) / A.ry, (pt.x - A.cx) / A.rx), x0: pt.x, y0: pt.y, moved: false, turned: 0 };
  } else return;
  e.preventDefault();
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* it works without */ }
  G.el.hand.hidden = true;
  armHint();
}
function onMove(e) {
  const P = G && G.press;
  if (!P || P.id !== e.pointerId) return;
  const pt = stagePt(e);
  if (!P.moved && Math.hypot(pt.x - P.x0, pt.y - P.y0) > 10) {
    P.moved = true;
    if (P.kind === 'pot' && !(G.guess && G.guess.picking)) { P.el.classList.add('held'); sfx.lift(); }
  }
  if (!P.moved) return;
  if (P.kind === 'pot') {
    if (G.guess && G.guess.picking) return;
    const h = G.potHome[P.k];
    P.el.style.translate = `${Math.round(h.x + pt.x - P.x0)}px ${Math.round(h.y + pt.y - P.y0)}px`;
    P.at = pt;
    return;
  }
  const A = G.bowlAt, a = Math.atan2((pt.y - A.cy) / A.ry, (pt.x - A.cx) / A.rx);
  let d = a - P.a;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  P.a = a;
  P.turned += Math.abs(d);
  stirBy(d);
  animate();
}
function onUp(e) {
  const P = G && G.press;
  if (!P || P.id !== e.pointerId) return;
  endPress(e.type === 'pointerup' ? stagePt(e) : null);
}
// The finger lifts (at pt), or went away (no pt): a pot pours if tapped or let go over the bowl, then goes home; a
// tap in the bowl stirs it round by itself.
function endPress(pt) {
  const P = G && G.press;
  if (!P) return;
  G.press = null;
  if (P.kind === 'pot') {
    P.el.classList.remove('held');
    const h = G.potHome && G.potHome[P.k];
    if (h) P.el.style.translate = `${h.x}px ${h.y}px`;
    if (!pt || G.round.done) return;
    if (!P.moved) usePot(P.k);
    else if (inBowl(pt) || (P.at && inBowl({ x: P.at.x, y: P.at.y + P.el.offsetWidth * 0.4 }))) {
      if (G.guess && !G.guess.picking && !G.guess.open.has(P.k)) usePot(P.k);
      else if (!(G.guess && G.guess.picking)) pour(P.k, { x: pt.x, y: pt.y - 10 });
    } else sfx.drop();
    return;
  }
  if (pt && !P.moved && drops(G.bowl.wait) && !G.bowl.auto) {
    G.bowl.auto = { t0: performance.now(), ms: REDUCED ? 1 : 1100, a0: G.bowl.spoon, done: 0 };
    animate();
  } else if (pt && !P.moved && !drops(G.bowl.wait)) wiggle(G.el.bowlCv);
}

addGame({
  id: 'mix-a-color',
  name: { en: 'Mix-a-Color', pt: 'Misturar Cores' },
  tile: {
    color: '#FFE9D6',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M30 16C26 25 19 31 19 39a11 11 0 0 0 22 0c0-8-7-14-11-23z" fill="#E8383D" ${INKLINE}/>
      <path d="M62 8C58 17 51 23 51 31a11 11 0 0 0 22 0c0-8-7-14-11-23z" fill="#FFD21F" ${INKLINE}/>
      <path d="M90 52l10-38" stroke="#2A3350" stroke-width="11" stroke-linecap="round"/><path d="M90 52l10-38" stroke="#D9A066" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="60" cy="62" rx="50" ry="14" fill="#E3E9F3" ${INKLINE}/>
      <ellipse cx="60" cy="64" rx="44" ry="10" fill="#FF8C1A"/>
      <path d="M38 62c8 6 22 6 30 0" fill="none" stroke="#E8383D" stroke-width="4" stroke-linecap="round" opacity=".8"/>
      <path d="M10 62a50 50 0 0 0 100 0a50 14 0 0 1-100 0z" fill="#fff" ${INKLINE}/>
      <path d="M12 76c10 18 86 18 96 0l-2 8c-14 16-78 16-92 0z" fill="#7FD1FF"/>
      <ellipse cx="48" cy="88" rx="3.4" ry="4.2" fill="#2A3350"/><ellipse cx="72" cy="88" rx="3.4" ry="4.2" fill="#2A3350"/>
      <path d="M54 95q6 5 12 0" fill="none" ${INKLINE}/>
    </svg>`,
  },
  css: `
    #game-mix-a-color .play-stage { touch-action: none; }
    #game-mix-a-color .mx-still .mx-pot, #game-mix-a-color .mx-still .mx-card { transition: none; }
    #game-mix-a-color .mx-pot {
      position: absolute; left: 0; top: 0; z-index: 30; appearance: none; border: 0; padding: 0; background: none; cursor: pointer;
      touch-action: none; transform-origin: 50% 90%; transition: translate .25s ease, opacity .2s ease, filter .2s ease;
      filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3));
    }
    #game-mix-a-color .mx-pot svg { display: block; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
    #game-mix-a-color .mx-pot.held { transition: none; z-index: 60; filter: drop-shadow(0 10px 10px rgba(30, 41, 68, .4)); }
    #game-mix-a-color .mx-pot .mx-lid { display: none; transition: transform .25s ease; transform-box: fill-box; transform-origin: 0 100%; }
    #game-mix-a-color .mx-pot.mx-shut .mx-lid { display: inline; }
    #game-mix-a-color .mx-pot.mx-pick .mx-lid { transform: translate(6px, -16px) rotate(-18deg); }
    #game-mix-a-color .mx-pot.mx-pick svg { filter: drop-shadow(0 0 0 #fff) drop-shadow(0 0 6px var(--sun)) drop-shadow(0 0 3px var(--sun)); }
    #game-mix-a-color .mx-pot.mx-off { opacity: .45; }
    #game-mix-a-color .mx-pot:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; border-radius: 16px; }
    #game-mix-a-color .mx-bowl { position: absolute; left: 0; top: 0; z-index: 10; transform-origin: 50% 80%; pointer-events: none; }
    #game-mix-a-color .mx-card {
      position: absolute; left: 0; top: 0; z-index: 20; border-radius: 22px; background: var(--paper); box-shadow: var(--shadow);
      transition: transform .3s ease, width .3s ease, height .3s ease;
    }
    #game-mix-a-color .mx-card canvas { display: block; width: 100%; height: 100%; }
    #game-mix-a-color .mx-card:not(.on):not(.made) { opacity: .75; }
    #game-mix-a-color .mx-card.on { box-shadow: 0 0 0 4px var(--sun), var(--shadow); animation: mx-bob 2.6s ease-in-out infinite; }
    @keyframes mx-bob { 50% { translate: 0 -5px; } }
    #game-mix-a-color .mx-swatch {
      position: absolute; right: -14px; top: -14px; width: 36%; height: 36%; display: none;
      background: var(--c); border: 3.5px solid #2A3350; border-radius: 58% 42% 55% 45% / 50% 58% 42% 50%;
      box-shadow: inset 6px 6px 0 rgba(255, 255, 255, .45), 0 3px 6px rgba(30, 41, 68, .3);
    }
    #game-mix-a-color .mx-card.on .mx-swatch { display: block; }
    #game-mix-a-color .mx-star { position: absolute; right: -8px; top: -8px; width: 34px; height: 34px; display: none; color: var(--sun); filter: drop-shadow(0 1px 0 #2A3350) drop-shadow(0 -1px 0 #2A3350) drop-shadow(1px 0 0 #2A3350) drop-shadow(-1px 0 0 #2A3350); }
    #game-mix-a-color .mx-star svg { width: 100%; height: 100%; }
    #game-mix-a-color .mx-card.made .mx-star { display: block; }
    #game-mix-a-color .mx-tool { position: absolute; left: 0; top: 0; z-index: 40; width: 66px; height: 66px; padding: 0; border-radius: 50%; box-shadow: var(--shadow), var(--gloss); }
    #game-mix-a-color .mx-tool svg { width: 36px; height: 36px; }
    #game-mix-a-color .mx-go { width: 80px; height: 80px; background: var(--sun); color: var(--on-sun); }
    #game-mix-a-color .mx-go svg { width: 46px; height: 46px; stroke-width: 3; }
    #game-mix-a-color .mx-drop { position: absolute; left: 0; top: 0; z-index: 50; width: 24px; height: 30px; pointer-events: none; }
    #game-mix-a-color .mx-drop svg { width: 100%; height: 100%; display: block; }
    #game-mix-a-color .mx-fly { position: absolute; left: 0; top: 0; z-index: 50; width: 60px; height: 60px; pointer-events: none; border: 3px solid #2A3350; border-radius: 58% 42% 55% 45% / 50% 58% 42% 50%; }
    #game-mix-a-color .mx-palette {
      position: absolute; left: 0; top: 0; z-index: 15; display: flex; gap: 6px; padding: 8px 14px; pointer-events: none;
      background: #F6E3C8; border: 3px solid #2A3350; border-radius: 26px 40px 30px 36px; box-shadow: var(--shadow);
    }
    #game-mix-a-color .mx-palette i { width: 26px; height: 26px; border-radius: 55% 45% 52% 48% / 48% 55% 45% 52%; background: var(--c); border: 2.5px solid #2A3350; }
    #game-mix-a-color .mx-palette i.none { background: none; border: 2.5px dashed rgba(42, 51, 80, .3); }
    #game-mix-a-color .mx-recipe {
      position: absolute; left: 0; top: 0; z-index: 45; display: flex; align-items: center; gap: 6px; padding: 8px 12px; pointer-events: none;
      background: var(--paper); border-radius: 18px; box-shadow: var(--shadow); color: #2A3350; font: 800 22px/1 var(--font-display);
    }
    #game-mix-a-color .mx-rc { display: flex; gap: 2px; }
    #game-mix-a-color .mx-rc svg { width: 26px; height: 32px; }
    #game-mix-a-color .mx-hand { position: absolute; left: 0; top: 0; z-index: 70; width: 76px; height: 89px; pointer-events: none; transform-origin: 27px 10px; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    @media (max-width: 600px) { #game-mix-a-color .mx-palette i { width: 20px; height: 20px; } #game-mix-a-color .mx-palette { gap: 4px; padding: 6px 10px; } }
  `,
  sounds: {
    // a drop lands in the bowl: a plop, a note for each paint
    drip: (m, t0, i) => { blip(m, t0, { f: 900, to: 300, vol: 0.12, dur: 0.09, rise: 0.002 }); bubble(m, t0 + 0.03, penta(2 + i * 2), 0.1); },
    // stirring: a soft swish
    stir: (m, t0) => hiss(m, t0, { filter: 'lowpass', f: 900, to: 500, vol: 0.05, dur: 0.18, rise: 0.05 }),
    // stirred, not the colour yet: a soft, thinking note
    blend: (m, t0) => { mallet(m, t0, penta(4), 0.08, 0.3); mallet(m, t0 + 0.1, penta(6), 0.07, 0.35); },
    // the paint flies to the picture
    splash: (m, t0) => { hiss(m, t0, { f: 600, to: 2400, q: 0.8, vol: 0.12, dur: 0.3, rise: 0.04, echo: 0.2 }); bubble(m, t0 + 0.1, penta(7), 0.1); },
    // the bowl tipped out: bubbles going down
    glug: (m, t0) => { for (let i = 0; i < 5; i++) bubble(m, t0 + i * 0.09, penta(7 - i), 0.09); },
  },
  build(el) {
    const sizes = document.createElement('div');
    sizes.className = 'sizes';
    sizes.setAttribute('role', 'radiogroup');
    el.tools.append(sizes);
    const bowlCv = document.createElement('canvas');
    bowlCv.className = 'mx-bowl';
    const empty = document.createElement('button');
    empty.type = 'button';
    empty.className = 'btn mx-tool mx-empty';
    empty.dataset.act = 'empty';
    empty.innerHTML = EMPTY_ICON;
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'btn mx-tool mx-go';
    go.dataset.act = 'go';
    go.innerHTML = ICON.check;
    go.hidden = true;
    const palette = document.createElement('div');
    palette.className = 'mx-palette';
    palette.setAttribute('aria-hidden', 'true');
    const recipe = document.createElement('div');
    recipe.className = 'mx-recipe';
    recipe.hidden = true;
    const hand = document.createElement('div');
    hand.className = 'mx-hand';
    hand.innerHTML = HAND;
    hand.hidden = true;
    el.stage.append(bowlCv, empty, go, palette, recipe, hand);
    const done = donePanel(el.tray, [{ label: WORDS.next, icon: 'arrow', primary: true, onClick: () => { if (G && G.round) { sfx.whoosh(); newRound(); } } }]);
    const st = loadState();
    G = {
      el: { ...el, sizes, bowlCv, empty, go, palette, recipe, hand, done, pots: [], cards: [] },
      lvl: st.lvl, palette: st.palette, round: st.round, bowl0: st.bowl, bowl: freshBowl(), guess: null, press: null, busy: false,
      on: false, timers: new Set(), hintT: 0, stirT: 0, raf: 0, misses: 0, demoed: false, stirSaid: false, reveal: null,
    };
    empty.addEventListener('click', emptyBowl);
    go.addEventListener('click', guessed);
    const label = () => {
      empty.setAttribute('aria-label', tr(WORDS.empty));
      go.setAttribute('aria-label', tr(WORDS.go));
      bowlCv.setAttribute('aria-label', tr(WORDS.bowl));
      renderLevels();
      if (G.round) { labelPots(); refreshCards(); }
    };
    onLang(label);
    label();
    el.stage.addEventListener('pointerdown', onDown);
    el.stage.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, onUp));
  },
  show() {
    G.on = true;
    if (!G.round) newRound();
    else if (!G.el.pots.length) startRound();
    else if (G.advanceOnShow) { G.advanceOnShow = false; advance(); }
    else { layout(); if (!G.round.done) armHint(); }
  },
  hide() {
    if (!G) return;
    endPress();
    if (G.bowl.drain) { const then = G.bowl.drain.then; G.bowl = freshBowl(); if (then) then(); }
    clearTimers();
    cancelAnimationFrame(G.raf);
    G.raf = 0;
    G.el.hand.hidden = true;
    G.el.recipe.hidden = true;
    G.el.stage.querySelectorAll('.mx-drop, .mx-fly').forEach((d) => { d.getAnimations().forEach((a) => { a.onfinish = a.oncancel = null; a.cancel(); }); d.remove(); });
    // the script's own animations (the cards' gentle bob is CSS, and stays)
    [G.el.bowlCv, G.el.empty, G.el.hand, G.el.recipe, ...G.el.pots, ...G.el.cards, ...G.el.cards.map((c) => c.querySelector('.mx-swatch'))]
      .forEach((x) => x.getAnimations().forEach((a) => { if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.cancel(); }));
    const B = G.bowl;
    if (B.auto || B.p > 0) { B.auto = null; }
    G.reveal = null;
    if (G.busy) G.advanceOnShow = true;  // left while a colour flew to its picture: carry on when she's back
    G.on = false;
    saveState();
  },
  layout() { layout(); },
});
