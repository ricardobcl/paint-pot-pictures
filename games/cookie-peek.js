// games/cookie-peek.js: Cookie Peek. Cookies sit on a baking tray in rows of five, and a tea towel falls over some of
// them: how many are hiding? She answers by tapping a card of cookies (with its numeral beside them), and may lift the
// towel to peek whenever she likes. A wrong card lifts it for her, counts what's under it, and she chooses again.
// Levels: trays of 3 to 5 (4); the tray of ten (5); and at 6+ the tray of ten, filling it up to ten, and two plates
// that must match. The cookies on a card fly into the tray when she fills it, so a wrong guess shows what it would do.
const store = gameStore('cookie-peek');
let G = null;   // the game while it's built: its elements, the round and the puzzle on the counter

const INK = '#2A3350';
const ROUND = 5;   // puzzles in a round
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_NAMES = {
  4: { en: 'Easy: up to five', pt: 'Fácil: até cinco' },
  5: { en: 'Medium: up to ten', pt: 'Médio: até dez' },
  6: { en: 'Harder: fill to ten, and plates that match', pt: 'Mais difícil: encher até dez, e pratos iguais' },
};
const T = {
  look: { en: 'Look at the cookies!', pt: 'Olha para as bolachas!' },
  total: { en: '{n} cookies!', pt: '{n} bolachas!' },
  hide: { en: 'Some are hiding! How many are under the towel?', pt: 'Algumas estão escondidas! Quantas estão debaixo do pano?' },
  fill: { en: 'How many more to fill the tray?', pt: 'Quantas faltam para encher o tabuleiro?' },
  match: { en: 'The two plates must have the same. How many are under the towel?', pt: 'Os dois pratos têm de ter o mesmo. Quantas estão debaixo do pano?' },
  peekHint: { en: 'Lift the towel and peek!', pt: 'Levanta o pano e espreita!' },
  letsLook: { en: "Let's look!", pt: 'Vamos espreitar!' },
  one: { en: 'One was hiding!', pt: 'Estava uma escondida!' },
  many: { en: '{n} were hiding!', pt: 'Estavam {n} escondidas!' },
  make: { en: '{a} and {b} make {c}!', pt: '{a} e {b} fazem {c}!' },
  full: { en: '{a} and {b} make ten! The tray is full!', pt: '{a} e {b} fazem dez! O tabuleiro está cheio!' },
  same: { en: '{a} and {b} make {c}, just like the other plate!', pt: '{a} e {b} fazem {c}, tal como o outro prato!' },
  notFull: { en: 'Not full yet! Look at the empty places.', pt: 'Ainda não está cheio! Olha para os lugares vazios.' },
  tooMany: { en: 'Too many! There is no room for them all.', pt: 'Demasiadas! Não há lugar para todas.' },
  done: { en: 'You found every cookie!', pt: 'Encontraste as bolachas todas!' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  card: { en: '{n} cookies', pt: '{n} bolachas' },
  towel: { en: 'The towel: tap to peek', pt: 'O pano: toca para espreitar' },
};

/* ---------- numbers as words, for the voice ---------- */
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const PT1 = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const word = (n, l, fem) => (l === 'pt' ? (fem && n === 1 ? 'uma' : fem && n === 2 ? 'duas' : PT1[n] || String(n)) : EN1[n] || String(n));
// A sentence with numbers in it, in both languages: nums is { key: n } or { key: [n, 'f'] } for a feminine word.
function words(pair, nums = {}) {
  const out = {};
  ['en', 'pt'].forEach((l) => {
    const s = pair[l].replace(/\{(\w+)\}/g, (m, k) => {
      if (!(k in nums)) return m;
      const v = Array.isArray(nums[k]) ? nums[k] : [nums[k]];
      return word(v[0], l, v[1] === 'f');
    });
    out[l] = s.charAt(0).toUpperCase() + s.slice(1);
  });
  return out;
}
const numSay = (n) => ({ en: word(n, 'en'), pt: word(n, 'pt', true) });

/* ---------- the puzzles ---------- */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// What she must find: the cookies under the towel, or how many more fill the tray.
const answer = (p) => (p.kind === 'fill' ? 10 - p.have : p.hide);
// Three cards in a row, the answer somewhere among them, all from 1 to the most there could be.
function choicesFor(ans, most) {
  const starts = [ans - 2, ans - 1, ans].filter((s) => s >= 1 && s + 2 <= Math.max(3, most));
  const s = starts.length ? starts[rnd(0, starts.length - 1)] : 1;
  return [s, s + 1, s + 2];
}
function makePuzzle(kind, level, last) {
  let p;
  if (kind === 'peek' && level === 4) {
    const total = [3, 4, 4, 5, 5][rnd(0, 4)];
    let hide;
    do hide = rnd(1, total - 1); while (hide === last && total > 2);
    p = { kind, total, hide, most: total };
  } else if (kind === 'peek') {
    let hide;
    do hide = level === 5 ? rnd(1, 9) : rnd(2, 8); while (hide === last);
    p = { kind, total: 10, hide, most: 10 };
  } else if (kind === 'fill') {
    let have;
    do have = rnd(3, 8); while (10 - have === last);
    p = { kind, have, most: 9 };
  } else {
    let a, hide;
    do { a = rnd(5, 9); hide = rnd(1, Math.min(5, a - 2)); } while (hide === last);
    p = { kind: 'match', a, hide, most: a };
  }
  p.choices = choicesFor(answer(p), p.most);
  return p;
}
function makeRound(level) {
  const kinds = level === 6 ? ['peek', 'fill', 'match', ...shuffle(['peek', 'fill', 'match']).slice(0, 2)] : Array(ROUND).fill('peek');
  const list = [];
  kinds.forEach((k) => list.push(makePuzzle(k, level, list.length ? answer(list[list.length - 1]) : -1)));
  // level 5: every answer different, so the round walks round the partners of ten
  if (level === 5) shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ROUND).forEach((h, i) => { list[i].hide = h; list[i].choices = choicesFor(h, 10); });
  return { level, list, i: 0, tried: [], seen: -1 };   // seen: the puzzle whose arrival she has watched
}
// A puzzle read back from storage, checked: null if anything is off.
function goodPuzzle(p, level) {
  if (!p || typeof p !== 'object') return null;
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  let q = null;
  if (p.kind === 'peek' && level === 4 && int(p.total, 3, 5) && int(p.hide, 1, p.total - 1)) q = { kind: 'peek', total: p.total, hide: p.hide, most: p.total };
  else if (p.kind === 'peek' && level > 4 && p.total === 10 && int(p.hide, 1, 9)) q = { kind: 'peek', total: 10, hide: p.hide, most: 10 };
  else if (p.kind === 'fill' && level === 6 && int(p.have, 1, 9)) q = { kind: 'fill', have: p.have, most: 9 };
  else if (p.kind === 'match' && level === 6 && int(p.a, 2, 10) && int(p.hide, 1, p.a - 1)) q = { kind: 'match', a: p.a, hide: p.hide, most: p.a };
  if (!q) return null;
  const c = p.choices;
  q.choices = Array.isArray(c) && c.length === 3 && c.every((v, i) => int(v, 1, 10) && (!i || v === c[i - 1] + 1)) && c.includes(answer(q)) ? c.slice() : choicesFor(answer(q), q.most);
  return q;
}
function loadRound(level) {
  const r = store.get('round', null);
  if (!r || typeof r !== 'object' || r.level !== level || !Array.isArray(r.list) || r.list.length !== ROUND) return null;
  const list = r.list.map((p) => goodPuzzle(p, level));
  if (list.some((p) => !p) || !Number.isInteger(r.i) || r.i < 0 || r.i > ROUND) return null;
  const now = list[Math.min(r.i, ROUND - 1)];
  const tried = Array.isArray(r.tried) ? r.tried.filter((v) => now.choices.includes(v) && v !== answer(now)).slice(0, 2) : [];
  return { level, list, i: r.i, tried: r.i < ROUND ? [...new Set(tried)] : [], seen: r.seen === r.i ? r.i : -1 };
}
const levelNow = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
const save = () => { if (G && G.R) store.set('round', G.R); };
const puzzle = () => (G.R && G.R.i < ROUND ? G.R.list[G.R.i] : null);

/* ---------- pictures ---------- */
// A cookie, 100 x 100: a golden edge, its top, chocolate chips and a shine. look 1 is a chocolate cookie with white chips.
function cookieSVG(look = 0) {
  const [edge, top, chip] = look === 1 ? ['#6E4426', '#8E5B3B', '#FFF3DC'] : ['#C4823F', '#EBA95B', '#5A3420'];
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="54" r="43" fill="${edge}" stroke="${INK}" stroke-width="5"/>
    <circle cx="50" cy="49" r="43" fill="${top}" stroke="${INK}" stroke-width="5"/>
    <g fill="${chip}"><ellipse cx="35" cy="36" rx="6.5" ry="5" transform="rotate(-20 35 36)"/><ellipse cx="62" cy="31" rx="5.5" ry="4.5"/>
    <ellipse cx="70" cy="55" rx="6" ry="5" transform="rotate(25 70 55)"/><ellipse cx="44" cy="62" rx="6.5" ry="5"/><ellipse cx="30" cy="54" rx="4" ry="3.4"/><ellipse cx="56" cy="74" rx="4.5" ry="3.6"/></g>
    <ellipse cx="34" cy="24" rx="11" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 34 24)"/></svg>`;
}
// A card's cookies: v of them in rows of five (one row up to five), as one picture. Every card's picture is five
// cookies wide, so a cookie is the same size on every card (fewer never look bigger); tight, as wide as its cookies.
const CS = 20;   // a card cookie's size and spacing, in the picture's units
const cardBox = (v, tight) => [(tight ? Math.min(v, 5) : 5) * CS + 2, (v > 5 ? 2 : 1) * CS + 2];
const cardSpot = (j, v, tight) => [1 + (tight ? 0 : ((5 - Math.min(v, 5)) * CS) / 2) + (j % 5) * CS + CS / 2, 1 + Math.floor(j / 5) * CS + CS / 2];
function cardArt(v, tight) {
  const [W, H] = cardBox(v, tight), inner = cookieSVG(0).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  let out = '';
  for (let j = 0; j < v; j++) { const [x, y] = cardSpot(j, v, tight); out += `<g transform="translate(${x - CS * 0.46} ${y - CS * 0.46}) scale(${(CS * 0.92) / 100})">${inner}</g>`; }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`;
}
// A baking tray w x h with its rows of dimples: tint is the sheet's colour (plates have their own).
function traySVG(t) {
  const { w, h, cell, cols, rows, n, tint } = t, pad = (w - cols * cell) / 2, padY = (h - rows * cell) / 2;
  let spots = '';
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols, x = pad + (c + 0.5) * cell, y = padY + (r + 0.5) * cell;
    spots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(cell * 0.4).toFixed(1)}" fill="${tint[2]}" stroke="rgba(42,51,80,.35)" stroke-width="2" stroke-dasharray="5 4"/>`;
  }
  const r = Math.min(26, cell * 0.28);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
    <rect x="2" y="8" width="${w - 4}" height="${h - 10}" rx="${r}" fill="${tint[3]}" stroke="${INK}" stroke-width="3"/>
    <rect x="2" y="2" width="${w - 4}" height="${h - 10}" rx="${r}" fill="${tint[0]}" stroke="${INK}" stroke-width="3"/>
    <rect x="${cell * 0.12 + 2}" y="${cell * 0.12 + 2}" width="${w - cell * 0.24 - 4}" height="${h - cell * 0.24 - 10}" rx="${r * 0.7}" fill="${tint[1]}"/>
    ${spots}</svg>`;
}
const TINTS = { tray: ['#C9D2E3', '#DDE4EF', '#C3CCDD', '#A9B4C9'], pink: ['#FFC2D6', '#FFDCE8', '#F7B3CA', '#E890AE'], blue: ['#B5D7F7', '#D3E8FB', '#A7CDF2', '#83B3E3'] };
// The tea towel over some places of a tray: a soft pad over each row's run of places, red gingham, outlined round the
// outside only (every outline first, twice as wide, then every fill over them).
function towelSVG(runs, cell, w, h) {
  const m = cell * 0.08, rr = cell * 0.3, rects = runs.map(([x, y, n]) => [x - m, y - m, n * cell + 2 * m, cell + 2 * m]);
  const rect = (r, extra) => `<rect x="${r[0].toFixed(1)}" y="${r[1].toFixed(1)}" width="${r[2].toFixed(1)}" height="${r[3].toFixed(1)}" rx="${rr.toFixed(1)}" ${extra}/>`;
  const sq = Math.max(10, cell * 0.2);
  let folds = '';
  rects.forEach((r) => { for (let k = 1; k < 3; k++) folds += `<path d="M${(r[0] + r[2] * (k / 3) - 6).toFixed(1)} ${(r[1] + 8).toFixed(1)}q8 ${(r[3] * 0.4).toFixed(1)} 2 ${(r[3] - 16).toFixed(1)}" fill="none" stroke="rgba(120,20,40,.25)" stroke-width="3" stroke-linecap="round"/>`; });
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
    <defs><pattern id="cpk-ging" width="${sq * 2}" height="${sq * 2}" patternUnits="userSpaceOnUse"><rect width="${sq * 2}" height="${sq * 2}" fill="#FFF8F4"/>
    <rect width="${sq}" height="${sq * 2}" fill="rgba(239,62,92,.42)"/><rect width="${sq * 2}" height="${sq}" fill="rgba(239,62,92,.42)"/></pattern></defs>
    ${rects.map((r) => rect(r, `fill="none" stroke="${INK}" stroke-width="6"`)).join('')}
    ${rects.map((r) => rect(r, 'fill="url(#cpk-ging)"')).join('')}
    ${folds}
    ${rects.map((r) => `<path d="M${(r[0] + rr).toFixed(1)} ${(r[1] + 7).toFixed(1)}h${Math.max(0, r[2] - 2 * rr).toFixed(1)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`).join('')}
  </svg>`;
}
// The tile: a tray of cookies with a gingham towel over the end of it, and one cookie peeking out.
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="6" y="40" width="108" height="58" rx="12" fill="#A9B4C9" ${INKLINE}/>
  <rect x="6" y="34" width="108" height="58" rx="12" fill="#C9D2E3" ${INKLINE}/>
  ${[[24, 50], [48, 50], [24, 76], [48, 76]].map(([x, y]) => `<g transform="translate(${x - 11} ${y - 11}) scale(.22)">${cookieSVG(0).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/stroke-width="5"/g, 'stroke-width="12"')}</g>`).join('')}
  <path d="M60 30h52c4 0 6 3 6 7v60c0 5-3 8-8 8H66c-5 0-8-3-8-8l-4-58c0-5 2-9 6-9z" fill="#FFF8F4" ${INKLINE}/>
  <path d="M68 31v73M84 31v73M100 31v73M58 46h58M58 62h58M58 78h58M58 94h58" stroke="#EF3E5C" stroke-width="6" opacity=".45"/>
  <path d="M74 40q6 26 0 56M96 40q6 26 0 56" fill="none" stroke="rgba(120,20,40,.3)" stroke-width="3" stroke-linecap="round"/>
  <circle cx="60" cy="18" r="5" fill="#FFD447" ${INKLINE}/><path d="M60 6v-3M70 11l2-2M50 11l-2-2" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
</svg>`;
function levelIcon(n) {
  const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#EBA95B" stroke="${INK}" stroke-width="1.6"/>`;
  const towel = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#FFB3C2" stroke="${INK}" stroke-width="1.8"/>`;
  if (n === 4) return `<svg viewBox="0 0 40 40" aria-hidden="true">${[6, 15, 24].map((x) => c(x, 20, 4)).join('')}${towel(27, 13, 12, 14)}</svg>`;
  if (n === 5) return `<svg viewBox="0 0 40 40" aria-hidden="true">${[5, 12.5, 20, 27.5, 35].map((x) => c(x, 14, 3.4)).join('')}${[5, 12.5].map((x) => c(x, 26, 3.4)).join('')}${towel(16, 20, 23, 12)}</svg>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="4" width="38" height="14" rx="4" fill="#FFC2D6" stroke="${INK}" stroke-width="1.6"/>
    <rect x="1" y="22" width="38" height="14" rx="4" fill="#B5D7F7" stroke="${INK}" stroke-width="1.6"/>${[8, 16, 24, 32].map((x) => c(x, 11, 3)).join('')}${[8, 16].map((x) => c(x, 29, 3)).join('')}${towel(20, 23, 17, 12)}</svg>`;
}

/* ---------- sounds ---------- */
const SOUNDS_CP = {
  cpkPop: (m, t0, i) => { bubble(m, t0, penta(i % 10) * 0.75, 0.07); mallet(m, t0 + 0.02, penta(i % 10), 0.1, 0.3); },
  cpkCount: (m, t0, i) => { mallet(m, t0, penta(3 + (i % 8)), 0.15, 0.45); bell(m, t0 + 0.03, penta(3 + (i % 8)) * 2, 0.03, 0.5); },
  cpkTowel: (m, t0, up) => hiss(m, t0, { f: up ? 900 : 2600, to: up ? 2800 : 700, q: 0.9, vol: 0.12, dur: 0.24, rise: 0.05 }),
  cpkFly: (m, t0, i) => { blip(m, t0, { type: 'triangle', f: 600 + i * 60, to: 1000 + i * 60, vol: 0.06, dur: 0.12, rise: 0.01 }); },
};

/* ---------- timers, frames and moving things, all stopped on the way out ---------- */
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
// Say it, then go on: once the voice has finished (or at once with no voice), and never sooner than ms.
function sayThen(w, ms, f) {
  const g = G.gen;
  let spoke = !canSay(), timeUp = false, went = false;
  const go = () => { if (!went && spoke && timeUp && G.gen === g) { went = true; later(0, f); } };
  say(w, { then: () => { spoke = true; go(); } });
  later(ms, () => { timeUp = true; go(); });
  later(Math.max(ms, 7000), () => { spoke = true; timeUp = true; go(); });
}

/* ---------- the shop around the tray: the wall, bunting, the counter top and its front ---------- */
function drawBg() {
  const { W, H, wallY, frontY, s } = G.geo, c = fitCanvas(G.bg, W, H);
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#FFF4E8';
  c.fillRect(0, 0, W, wallY);
  const sw = 34 * s;
  c.fillStyle = '#FFE7EF';
  for (let x = 0; x < W; x += sw * 2) c.fillRect(x, 0, sw, wallY);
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
  // the counter top, with a faint grain, and its edge
  c.fillStyle = '#FFE0C2';
  c.fillRect(0, wallY, W, frontY - wallY);
  c.strokeStyle = 'rgba(196,130,63,.16)';
  c.lineWidth = 2;
  for (let y = wallY + 26 * s; y < frontY - 8; y += 34 * s) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y - 6 * s, W * 0.6, y + 6 * s, W, y); c.stroke(); }
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, wallY); c.lineTo(W, wallY); c.stroke();
  // the front: pink panels under a scalloped white edge
  c.fillStyle = '#F7A8BE';
  c.fillRect(0, frontY, W, H - frontY);
  const pw = 150 * s;
  c.strokeStyle = 'rgba(42,51,80,.16)';
  for (let x = 0; x < W; x += pw) c.strokeRect(x + 12 * s, frontY + 22 * s, pw - 24 * s, H - frontY - 30 * s);
  const r = 12 * s;
  c.fillStyle = '#FFFFFF';
  c.strokeStyle = INK;
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(0, frontY);
  for (let x = 0; x < W + 2 * r; x += 2 * r) c.arc(x + r, frontY, r, Math.PI, 0, true);
  c.lineTo(W, frontY);
  c.closePath();
  c.fill();
  c.stroke();
}

/* ---------- laying out: the wall, the tray or plates on the counter, and the cards on its front ---------- */
// The trays of a puzzle: { cols, rows, n (places), tint }.
function traysOf(p) {
  if (p.kind === 'peek' && G.R.level === 4) return [{ cols: p.total, rows: 1, n: p.total, tint: TINTS.tray }];
  if (p.kind === 'match') return [{ cols: 5, rows: 2, n: 10, tint: TINTS.pink }, { cols: 5, rows: 2, n: 10, tint: TINTS.blue }];
  return [{ cols: 5, rows: 2, n: 10, tint: TINTS.tray }];
}
function layout() {
  if (!G || !G.open) return;
  const W = G.stage.clientWidth, H = G.stage.clientHeight;
  if (W < 80 || H < 80) return;
  const moved = G.geo && (G.geo.W !== W || G.geo.H !== H);
  if (moved) snapAnims();
  const s = Math.max(0.7, Math.min(1.4, Math.min(W / 820, H / 700)));
  const tok = Math.round(Math.max(26, 34 * s)), wallY = Math.round(Math.max(96, 112 * s));
  // the cards: as wide as fits (a card is five cookies wide, so its cookies are as big as they can be), not too tall
  const cardW = Math.round(Math.min(300, (W - 64) / 3.3)), cardH = Math.round(Math.max(80, Math.min(cardW * 0.64, H * 0.2)));
  const frontY = H - cardH - Math.round(40 * s);
  G.geo = { W, H, s, tok, wallY, frontY, cardW, cardH, wide: W > H * 1.05 };
  drawBg();
  // the progress cookies along the wall, under the bunting
  G.tokens.style.setProperty('--tok', tok + 'px');
  G.tokens.style.translate = `0px ${Math.round(wallY - tok - 12 * s)}px`;
  // the cards on the counter's front
  const gap = Math.round(Math.min(26, (W - cardW * 3) / 4));
  G.cards.forEach((b, i) => {
    b.style.width = cardW + 'px';
    b.style.height = cardH + 'px';
    b.style.translate = `${Math.round(W / 2 + (i - 1) * (cardW + gap) - cardW / 2)}px ${Math.round(frontY + (H - frontY - cardH) / 2 + 6 * s)}px`;
  });
  G.handW = Math.round(Math.max(56, 66 * s));
  if (G.R) placeAll();
}
// Where the trays go, and how big their places are, in the counter's space: side by side when that makes them bigger.
function trayGeo(list, plaque) {
  const { W, wallY, frontY, s } = G.geo, top = wallY + 16 * s, bottom = frontY - 22 * s, aw = W - 36 * s, ah = bottom - top;
  const fit = (cols, rows, w, h) => Math.min(w / (cols + 0.5), h / (rows + 0.55), 150 * s);
  if (list.length === 1) {
    const t = list[0], cell = fit(t.cols, t.rows + (plaque ? 0.9 : 0), aw, ah);
    return [{ ...t, cell, w: (t.cols + 0.5) * cell, h: (t.rows + 0.55) * cell }];
  }
  const side = fit(5, 2, (aw - 30 * s) / 2, ah), stack = fit(5, 2, aw, (ah - 26 * s) / 2), cell = Math.max(side, stack);
  return list.map((t) => ({ ...t, cell, w: 5.5 * cell, h: 2.55 * cell, wide: side >= stack }));
}
// Every piece of the puzzle in its place for the state it's in (after a turn of the iPad, or a puzzle put back).
function placeAll() {
  const P = G.P;
  if (!P || !G.geo) return;
  const geo = trayGeo(P.trays.map((t) => t.def), !!P.plaque), { W, wallY, frontY, s } = G.geo;
  const top = wallY + 16 * s, bottom = frontY - 22 * s;
  if (geo.length === 1) {
    const g = geo[0], ph = P.plaque ? Math.round(g.cell * 0.62) : 0, room = bottom - top - g.h - (ph ? ph * 1.45 : 0);
    g.x = (W - g.w) / 2;
    g.y = top + (ph ? ph * 1.45 : 0) + Math.max(0, room * 0.5);
    if (P.plaque) placePlaque(g.x + g.w / 2, g.y - ph * 0.3, ph);
  } else if (geo[0].wide) {
    const gap = (W - geo[0].w * 2) / 3;
    geo.forEach((g, i) => { g.x = gap + i * (g.w + gap); g.y = top + (bottom - top - g.h) / 2; });
  } else {
    const gap = (bottom - top - geo[0].h * 2) / 3;
    geo.forEach((g, i) => { g.x = (W - g.w) / 2; g.y = top + gap + i * (g.h + gap); });
  }
  P.trays.forEach((t, i) => {
    Object.assign(t, geo[i]);
    t.el.innerHTML = traySVG(t);
    t.el.style.width = t.w + 'px';
    t.el.style.height = t.h + 'px';
    t.el.style.translate = `${t.x}px ${t.y}px`;
  });
  P.cookies.forEach((k) => placeCookie(k));
  if (P.towel) placeTowel();
  G.handW = Math.round(Math.max(56, P.trays[0].cell * 0.7));
}
// The middle of place i of tray t, on the stage.
function spotAt(t, i) {
  const pad = (t.w - t.cols * t.cell) / 2, padY = (t.h - t.rows * t.cell) / 2, r = Math.floor(i / t.cols), c = i % t.cols;
  return [t.x + pad + (c + 0.5) * t.cell, t.y + padY + (r + 0.5) * t.cell];
}
function placeCookie(k, x, y) {
  const t = G.P.trays[k.t], d = t.cell * 0.84;
  if (x === undefined) [x, y] = spotAt(t, k.i);
  k.x = x;
  k.y = y;
  k.el.style.width = k.el.style.height = d + 'px';
  k.el.style.translate = `${(x - d / 2).toFixed(1)}px ${(y - d / 2).toFixed(1)}px`;
}
// The towel over places a to b - 1 of its tray, as a run in each row it touches.
function placeTowel() {
  const P = G.P, tw = P.towel, t = P.trays[tw.t], runs = [], pad = (t.w - t.cols * t.cell) / 2, padY = (t.h - t.rows * t.cell) / 2;
  for (let r = 0; r < t.rows; r++) {
    const c0 = Math.max(tw.a, r * t.cols) - r * t.cols, c1 = Math.min(tw.b, (r + 1) * t.cols) - r * t.cols;
    if (c1 > c0) runs.push([pad + c0 * t.cell, padY + r * t.cell, c1 - c0]);
  }
  const m = t.cell * 0.14, x0 = Math.min(...runs.map((q) => q[0])) - m, y0 = Math.min(...runs.map((q) => q[1])) - m;
  const x1 = Math.max(...runs.map((q) => q[0] + q[2] * t.cell)) + m, y1 = Math.max(...runs.map((q) => q[1] + t.cell)) + m;
  tw.box = { x: t.x + x0, y: t.y + y0, w: x1 - x0, h: y1 - y0 };
  tw.el.innerHTML = towelSVG(runs.map(([x, y, n]) => [x - x0, y - y0, n]), t.cell, x1 - x0, y1 - y0);
  tw.el.style.width = tw.box.w + 'px';
  tw.el.style.height = tw.box.h + 'px';
  tw.el.style.translate = `${tw.box.x.toFixed(1)}px ${tw.box.y.toFixed(1)}px`;
  tw.el.classList.toggle('up', tw.state === 'up');
  tw.el.hidden = tw.state === 'gone' || tw.state === 'off';
  G.stage.dataset.towel = tw.state;
}
// The sign on the wall that says how many cookies the tray holds: its cookies in a row, and the numeral.
function placePlaque(cx, bottom, h) {
  const el = G.P.plaque, n = G.P.total;
  el.style.height = h + 'px';
  el.style.setProperty('--ph', h + 'px');
  el.innerHTML = `<span class="cpk-pq-n">${n}</span>${cardArt(n, true)}`;
  const w = el.offsetWidth || h * 3;
  el.style.translate = `${Math.round(cx - w / 2)}px ${Math.round(bottom - h)}px`;
}
// The stage was laid out again (a turn): whatever was moving gets where it was going at once.
function snapAnims() {
  G.anims.filter((a) => a.playState === 'running').forEach((a) => { try { a.finish(); } catch (e) { /* never ends */ } });
  G.stage.querySelectorAll('.cpk-fly').forEach((e) => e.remove());
}

/* ---------- a puzzle on the counter ---------- */
function clearPuzzle() {
  if (!G.P) return;
  G.P.trays.forEach((t) => t.el.remove());
  G.P.cookies.forEach((k) => k.el.remove());
  if (G.P.towel) G.P.towel.el.remove();
  if (G.P.plaque) G.P.plaque.remove();
  G.stage.querySelectorAll('.cpk-fly, .cpk-tag').forEach((e) => e.remove());
  G.P = null;
}
function mkCookie(t, i, hidden) {
  const el = document.createElement('div');
  el.className = 'cpk-cookie';
  el.innerHTML = cookieSVG(0);
  el.dataset.t = t;
  el.dataset.i = i;
  if (hidden) el.dataset.hid = '1';
  G.layer.append(el);
  return { el, t, i, hidden };
}
// Lay out the puzzle: fresh, it arrives (cookies pop on, the towel falls, a question); put back, it's ready at once.
function setPuzzle(fresh) {
  stopAll();
  clearPuzzle();
  const p = puzzle();
  G.panel.hide();
  renderTokens();
  if (!p) return;
  const defs = traysOf(p);
  G.P = { trays: defs.map((def) => { const el = document.createElement('div'); el.className = 'cpk-tray'; G.layer.append(el); return { def, el, ...def }; }), cookies: [], towel: null, plaque: null, total: 0 };
  const P = G.P;
  // the cookies on each tray, and which of them the towel will cover
  if (p.kind === 'peek') { for (let i = 0; i < p.total; i++) P.cookies.push(mkCookie(0, i, i >= p.total - p.hide)); P.total = p.total; }
  else if (p.kind === 'fill') for (let i = 0; i < p.have; i++) P.cookies.push(mkCookie(0, i, false));
  else {
    for (let i = 0; i < p.a; i++) P.cookies.push(mkCookie(0, i, false));
    for (let i = 0; i < p.a; i++) P.cookies.push(mkCookie(1, i, i >= p.a - p.hide));
  }
  if (p.kind !== 'fill') {
    const t = p.kind === 'match' ? 1 : 0, n = p.kind === 'match' ? p.a : p.total;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'cpk-towel';
    el.setAttribute('aria-label', tr(T.towel));
    el.addEventListener('click', () => tapTowel());
    G.layer.append(el);
    P.towel = { el, t, a: n - p.hide, b: n, state: fresh ? 'off' : 'down' };
  }
  if (p.kind === 'peek') {
    P.plaque = document.createElement('div');
    P.plaque.className = 'cpk-plaque';
    P.plaque.hidden = fresh;
    G.layer.append(P.plaque);
  }
  renderCards(p);
  G.stage.dataset.kind = p.kind;
  G.stage.dataset.answer = answer(p);
  G.stage.dataset.puzzle = G.R.i;
  layout();
  if (!fresh) { if (P.plaque) P.plaque.hidden = false; placeAll(); ready(); return; }
  // arriving: the cookies pop on one by one; a peek says how many; then the towel falls and she's asked
  setPhase('intro');
  P.cookies.forEach((k) => { k.el.style.opacity = '0'; });
  const step = REDUCED ? 0 : p.kind === 'peek' ? 260 : 110;
  P.cookies.forEach((k, j) => later(250 + j * step, () => {
    k.el.style.opacity = '';
    sfx.cpkPop(j);
    anim(k.el, [{ transform: 'scale(.2)' }, { transform: 'scale(1.12)', offset: 0.6 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
  }));
  const after = 250 + P.cookies.length * step + 350;
  if (p.kind === 'peek') {
    later(after, () => {
      P.plaque.hidden = false;
      placeAll();
      anim(P.plaque, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.06)', offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'ease-out' });
      sayThen(words(T.total, { n: [p.total, 'f'] }), 900, () => dropTowel(() => ask(T.hide)));
    });
  } else if (p.kind === 'match') later(after, () => dropTowel(() => ask(T.match)));
  else later(after, () => ask(T.fill));
}
function dropTowel(then) {
  const tw = G.P.towel;
  tw.state = 'down';
  placeTowel();
  sfx.cpkTowel(false);
  anim(tw.el, [{ transform: `translateY(${-tw.box.h * 0.9}px) rotate(-8deg)`, opacity: 0 }, { transform: 'translateY(4px) rotate(1deg)', opacity: 1, offset: 0.75 }, { transform: 'none' }], { duration: 520, easing: 'ease-in' });
  later(REDUCED ? 100 : 600, then);
}
function ask(w) {
  G.R.seen = G.R.i;
  save();
  setPhase('ask');
  showCards(true);
  say(w);
  armHint();
}
// Ready to answer straight away (a puzzle put back after a reload, or coming back to the game).
function ready() {
  setPhase('ask');
  showCards(false);
  armHint();
}
function setPhase(ph) {
  G.phase = ph;
  G.stage.dataset.phase = ph;
  G.cards.forEach((b) => { b.disabled = ph !== 'ask' || b.classList.contains('no'); });
}

/* ---------- the cards she answers with ---------- */
function renderCards(p) {
  G.cards.forEach((b, i) => {
    const v = p.choices[i];
    b.dataset.v = v;
    b.innerHTML = `<span class="cpk-num">${v}</span><span class="cpk-art">${cardArt(v)}</span>`;
    b.setAttribute('aria-label', tr(T.card, { n: v }));
    b.classList.toggle('no', G.R.tried.includes(v));
    b.classList.remove('yes', 'dim');
    b.hidden = true;
  });
}
function showCards(pop) {
  G.cards.forEach((b, i) => {
    b.hidden = false;
    b.disabled = G.phase !== 'ask' || b.classList.contains('no');
    if (pop) anim(b, [{ transform: 'translateY(30%) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 90, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
  });
}
function tapCard(b) {
  if (!G || G.phase !== 'ask' || b.disabled) return;
  const p = puzzle(), v = +b.dataset.v;
  clearTimeout(G.hintTimer);
  hideHand();
  if (v === answer(p)) right(p, b);
  else wrong(p, b, v);
}

/* ---------- peeking: the towel lifts, and falls back a moment later ---------- */
function tapTowel() {
  const P = G && G.P, tw = P && P.towel;
  if (!tw || tw.state !== 'down' || G.phase !== 'ask') {
    if (tw && tw.state === 'up' && G.phase === 'ask') { clearTimeout(G.peekTimer); G.timers.delete(G.peekTimer); towelDown(); }
    return;
  }
  hideHand();
  G.peeks = (G.peeks || 0) + 1;
  towelUp();
  G.peekTimer = later(2200, towelDown);
  armHint();
}
function towelUp() {
  const tw = G.P.towel;
  tw.state = 'up';
  G.stage.dataset.towel = 'up';
  sfx.cpkTowel(true);
  tw.el.classList.add('up');
  if (REDUCED) return;
  anim(tw.el, [{ transform: 'none' }, { transform: 'translateY(16%) scaleY(.12)', offset: 0.8 }, { transform: 'translateY(12%) scaleY(.18)' }], { duration: 380, easing: 'ease-out' });
}
function towelDown() {
  const tw = G.P && G.P.towel;
  if (!tw || tw.state !== 'up') return;
  tw.state = 'down';
  G.stage.dataset.towel = 'down';
  sfx.cpkTowel(false);
  tw.el.classList.remove('up');
  anim(tw.el, [{ transform: 'translateY(12%) scaleY(.18)' }, { transform: 'scaleY(1.04)', offset: 0.8 }, { transform: 'none' }], { duration: 380, easing: 'ease-in' });
}

/* ---------- answers ---------- */
// Count some cookies out loud, a numeral on each as it hops, then go on.
function countOff(list, from, then) {
  const step = canSay() ? 760 : 420;
  list.forEach((k, j) => later(j * step, () => {
    const n = from + j;
    sfx.cpkCount(n);
    say(numSay(n));
    anim(k.el, [{ transform: 'none' }, { transform: 'translateY(-22%) scale(1.08)', offset: 0.4 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    tag(k, n);
  }));
  later(list.length * step + 250, then);
}
function tag(k, n) {
  const t = document.createElement('span');
  t.className = 'cpk-tag';
  t.textContent = n;
  k.el.append(t);
}
const clearTags = () => G.stage.querySelectorAll('.cpk-tag').forEach((e) => e.remove());

function right(p, b) {
  setPhase('right');
  b.classList.add('yes');
  G.cards.forEach((x) => { if (x !== b) x.classList.add('dim'); });
  sfx.match();
  sparkle(...mid(b), SPARKS, 8, b.offsetWidth * 0.6);
  // it counts at once: leaving now or turning the iPad can't lose it
  G.R.i++;
  G.R.tried = [];
  const last = G.R.i >= ROUND;
  if (last) G.panel.won();
  save();
  clearTimeout(G.peekTimer);
  const done = (w) => sayThen(w, 1300, () => {
    renderTokens(true);
    if (last) later(500, finish);
    else later(900, () => setPuzzle(true));
  });
  if (p.kind === 'fill') {
    flyIn(b, 10 - p.have, () => {
      sparkleTray(0);
      done(words(T.full, { a: p.have, b: 10 - p.have }));
    });
    return;
  }
  const P = G.P, tw = P.towel, hid = P.cookies.filter((k) => k.hidden);
  tw.state = 'gone';
  sfx.cpkTowel(true);
  const a = anim(tw.el, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-110%) rotate(-12deg)', opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
  if (!a) tw.el.hidden = true;
  later(450, () => {
    tw.el.hidden = true;
    countOff(hid, 1, () => {
      sparkleTray(tw.t);
      const seen = (p.kind === 'match' ? p.a : p.total) - p.hide;
      const w = p.kind === 'match' ? words(T.same, { a: seen, b: p.hide, c: p.a }) : words(T.make, { a: seen, b: p.hide, c: p.total });
      sayThen(p.hide === 1 ? T.one : words(T.many, { n: [p.hide, 'f'] }), 700, () => done(w));
    });
  });
}
function sparkleTray(i) {
  const t = G.P.trays[i], r = G.stage.getBoundingClientRect();
  sparkle(r.left + t.x + t.w / 2, r.top + t.y + t.h / 2, SPARKS, 10, t.w * 0.45);
}
function wrong(p, b, v) {
  setPhase('look');
  b.classList.add('no');
  b.disabled = true;
  G.R.tried = [...new Set([...G.R.tried, v])];
  save();
  sfx.oops();
  anim(b, [{ transform: 'none' }, { transform: 'translateX(-6%) rotate(-3deg)' }, { transform: 'translateX(5%) rotate(2deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
  if (p.kind === 'fill') { tryFill(b, v); return; }
  // a gentle look again: the towel lifts, what's under it is counted, and it falls back
  const P = G.P, tw = P.towel, hid = P.cookies.filter((k) => k.hidden);
  clearTimeout(G.peekTimer);
  later(350, () => sayThen(T.letsLook, 500, () => {
    if (tw.state !== 'up') towelUp();
    later(450, () => countOff(hid, 1, () => later(700, () => {
      clearTags();
      towelDown();
      later(400, () => { setPhase('ask'); armHint(); });
    })));
  }));
}
// The card's cookies fly to the empty places, one by one, counting on from what's there.
function flyIn(b, n, then) {
  const P = G.P, t = P.trays[0], have = P.cookies.length, st = G.stage.getBoundingClientRect();
  const art = b.querySelector('.cpk-art svg'), ar = art ? art.getBoundingClientRect() : b.getBoundingClientRect();
  const [VW, VH] = cardBox(n), k0 = Math.min(ar.width / VW, ar.height / VH);
  const ox = ar.left - st.left + (ar.width - VW * k0) / 2, oy = ar.top - st.top + (ar.height - VH * k0) / 2;
  const from = (j) => { const [x, y] = cardSpot(j, n); return [ox + x * k0, oy + y * k0]; };   // card cookie j, on the stage
  const step = canSay() ? 740 : 380, room = 10 - have;
  for (let j = 0; j < n; j++) {
    later(j * step, () => {
      const i = have + j, [x0, y0] = from(j), k = mkCookie(0, i, false);
      k.el.classList.add('cpk-new');
      if (i < 10) {
        P.cookies.push(k);
        placeCookie(k);
        const [x1, y1] = spotAt(t, i), d = t.cell * 0.84;
        anim(k.el, [{ translate: `${x0 - d / 2}px ${y0 - d / 2}px`, transform: 'scale(.35)' }, { translate: `${x1 - d / 2}px ${y1 - d / 2}px`, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.4,.1,.4,1)' });
        sfx.cpkCount(i + 1);
        say(numSay(i + 1));
        later(390, () => tag(k, i + 1));
      } else {
        // no place for it: it hovers over the tray's edge, wobbling
        k.over = true;
        P.cookies.push(k);
        const d = t.cell * 0.84, x1 = t.x + t.w + d * 0.1 - (j - room) * d * 0.35, y1 = t.y - d * 0.15 - (j - room) * d * 0.25;
        placeCookie(k, Math.min(G.geo.W - d / 2, x1), Math.max(d / 2, y1));
        k.el.classList.add('cpk-over');
        anim(k.el, [{ translate: `${x0 - d / 2}px ${y0 - d / 2}px`, transform: 'scale(.35)' }, { translate: k.el.style.translate, transform: 'none' }], { duration: 380, easing: 'ease-out' });
        sfx.cpkFly(j);
      }
    });
  }
  later(n * step + 300, then);
}
function tryFill(b, v) {
  const p = puzzle(), P = G.P, need = 10 - p.have;
  later(300, () => flyIn(b, v, () => {
    if (v < need) {
      P.trays[0].el.classList.add('cpk-empty');
      sayThen(T.notFull, 1400, back);
    } else sayThen(T.tooMany, 1400, back);
  }));
  // the card's cookies go back to it
  function back() {
    P.trays[0].el.classList.remove('cpk-empty');
    clearTags();
    const extra = P.cookies.splice(p.have);
    const r = b.getBoundingClientRect(), st = G.stage.getBoundingClientRect(), bx = r.left - st.left + r.width / 2, by = r.top - st.top + r.height / 2;
    extra.forEach((k, j) => {
      const a = anim(k.el, [{ translate: k.el.style.translate, transform: 'none', opacity: 1 }, { translate: `${bx - k.el.offsetWidth / 2}px ${by - k.el.offsetHeight / 2}px`, transform: 'scale(.3)', opacity: 0.2 }],
        { duration: 360, delay: j * 40, easing: 'ease-in', fill: 'forwards' });
      if (a) ['finish', 'cancel'].forEach((t) => a.addEventListener(t, () => k.el.remove())); else k.el.remove();
      later(420 + j * 40, () => k.el.remove());
    });
    later(500 + extra.length * 40, () => { setPhase('ask'); armHint(); });
  }
}

/* ---------- the round: progress cookies along the wall, and the end ---------- */
function renderTokens(pop) {
  const n = G.R ? G.R.i : 0;
  G.tokenEls.forEach((e, i) => {
    const was = e.classList.contains('on');
    e.classList.toggle('on', i < n);
    if (pop && !was && i < n) anim(e, [{ transform: 'scale(.3) rotate(-30deg)' }, { transform: 'scale(1.25)', offset: 0.6 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
  });
  G.stage.dataset.solved = n;
}
function finish() {
  setPhase('done');
  G.cards.forEach((b) => { b.hidden = true; });
  sfx.fanfare();
  confetti(['#EBA95B', '#EF3E5C', '#FFD447', '#FF8FB1']);
  G.panel.show(T.done);
}
function newRound(level) {
  G.R = makeRound(level);
  save();
  setPuzzle(true);
}

/* ---------- hints: the hand lifts the towel, or the empty places glow ---------- */
function armHint() {
  clearTimeout(G.hintTimer);
  if (!G.open || G.phase !== 'ask') return;
  G.hintTimer = setTimeout(hint, G.hints ? 20000 : 12000);
}
function hint() {
  if (!G || !G.open || G.phase !== 'ask' || G.el.screen.hidden) return;
  G.hints = (G.hints || 0) + 1;
  const P = G.P;
  if (P.towel && P.towel.state === 'down') {
    const b = P.towel.box;
    anim(P.towel.el, [{ transform: 'none' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { duration: 600 });
    showHand({ tap: [b.x + b.w / 2, b.y + b.h / 2], on: G.stage, size: G.handW });
    say(T.peekHint);
  } else if (!P.towel) {
    P.trays[0].el.classList.remove('cpk-empty');
    void P.trays[0].el.offsetWidth;
    P.trays[0].el.classList.add('cpk-empty');
    later(3000, () => P.trays[0].el.classList.remove('cpk-empty'));
    say(T.fill);
  }
  if (G.hints < 3) armHint();
}

/* ---------- the game ---------- */
function renderLevels() {
  rankedSizes(G.sizes, LEVELS, G.R ? G.R.level : levelNow(), (x) => levelIcon(x.n), (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    G.hints = 0;
    newRound(n);
    renderLevels();
  });
}
function build(el) {
  const stage = el.stage;
  stage.classList.add('cpk-stage');
  stage.innerHTML = '<canvas class="cpk-bg"></canvas><div class="cpk-tokens" aria-hidden="true"></div><div class="cpk-layer"></div>';
  const sizes = document.createElement('div');
  sizes.className = 'sizes';
  sizes.setAttribute('role', 'radiogroup');
  el.tools.append(sizes);
  G = { el, stage, sizes, bg: stage.querySelector('.cpk-bg'), layer: stage.querySelector('.cpk-layer'), tokens: stage.querySelector('.cpk-tokens'),
    timers: new Set(), anims: [], gen: 0, open: false, R: null, P: null, phase: 'idle', hints: 0, geo: null };
  G.tokenEls = Array.from({ length: ROUND }, () => { const e = document.createElement('span'); e.className = 'cpk-tok'; e.innerHTML = cookieSVG(0); G.tokens.append(e); return e; });
  G.cards = [0, 1, 2].map((i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cpk-card';
    b.dataset.i = i;
    b.hidden = true;
    b.addEventListener('click', () => tapCard(b));
    stage.append(b);
    return b;
  });
  G.panel = donePanel(el.tray, [{ label: T.again, icon: 'reset', primary: true, onClick: () => { G.hints = 0; newRound(G.R ? G.R.level : levelNow()); } }]);
  // a tap on the towel's place, near enough, peeks too (a finger a little off the towel still counts)
  stage.addEventListener('pointerdown', (e) => {
    if (!G || G.phase !== 'ask' || (e.target.closest && e.target.closest('button'))) return;
    const tw = G.P && G.P.towel;
    if (!tw || !tw.box) return;
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = tw.box, m = 24;
    if (x > b.x - m && x < b.x + b.w + m && y > b.y - m - (tw.state === 'up' ? b.h : 0) && y < b.y + b.h + m) tapTowel();
  });
  onLang(() => {
    if (!G) return;
    renderLevels();
    G.cards.forEach((b) => b.setAttribute('aria-label', tr(T.card, { n: +b.dataset.v })));
    if (G.P && G.P.towel) G.P.towel.el.setAttribute('aria-label', tr(T.towel));
  });
}
function show() {
  G.open = true;
  const level = levelNow();
  if (!G.R || G.R.level !== level) G.R = loadRound(level) || makeRound(level);
  renderLevels();
  layout();
  if (G.R.i >= ROUND) {
    // a round finished before: as it was, with its well-done row
    stopAll();
    clearPuzzle();
    renderTokens();
    G.cards.forEach((b) => { b.hidden = true; });
    setPhase('done');
    G.panel.show(T.done, false);
    return;
  }
  save();
  // a puzzle she has watched arrive is put back ready; one she hasn't, arrives
  setPuzzle(G.R.seen !== G.R.i);
}
function hide() {
  if (!G) return;
  stopAll();
  G.open = false;
  // coming back lays the puzzle out again from the round: the towel down, nothing flying
  clearPuzzle();
  setPhase('idle');
  save();
}

addGame({
  id: 'cookie-peek',
  name: { en: 'Cookie Peek', pt: 'Bolachas Escondidas' },
  tile: { color: '#FFEBD2', art: TILE },
  css: `
    #game-cookie-peek .play-stage { border-radius: 18px; touch-action: none; }
    #game-cookie-peek .cpk-bg { position: absolute; left: 0; top: 0; pointer-events: none; }
    #game-cookie-peek .cpk-layer { position: absolute; inset: 0; pointer-events: none; }
    #game-cookie-peek .cpk-tray, #game-cookie-peek .cpk-cookie, #game-cookie-peek .cpk-towel, #game-cookie-peek .cpk-plaque, #game-cookie-peek .cpk-card {
      position: absolute; left: 0; top: 0; }
    #game-cookie-peek .cpk-tray svg { display: block; overflow: visible; }
    #game-cookie-peek .cpk-tray.cpk-empty circle { animation: cpk-glow 1s ease-in-out 3; }
    @keyframes cpk-glow { 50% { fill: #FFF2A8; stroke: #E0A800; stroke-width: 4; } }
    #game-cookie-peek .cpk-cookie { filter: drop-shadow(0 3px 0 rgba(42, 51, 80, .18)); }
    #game-cookie-peek .cpk-cookie svg { display: block; width: 100%; height: 100%; }
    #game-cookie-peek .cpk-cookie.cpk-over { z-index: 4; }
    #game-cookie-peek .cpk-tag { position: absolute; right: -8%; top: -10%; min-width: 1.5em; height: 1.5em; padding: 0 .25em; box-sizing: border-box; display: grid; place-items: center;
      border-radius: .75em; background: #fff; color: ${INK}; box-shadow: 0 0 0 3px ${INK}; font: 800 clamp(14px, 2.4vmin, 22px)/1 var(--font-display); }
    #game-cookie-peek .cpk-towel { appearance: none; border: 0; padding: 0; margin: 0; background: transparent; cursor: pointer; pointer-events: auto; z-index: 3;
      transform-origin: 50% 100%; filter: drop-shadow(0 6px 6px rgba(42, 51, 80, .25)); touch-action: manipulation; }
    #game-cookie-peek .cpk-towel svg { display: block; overflow: visible; }
    #game-cookie-peek .cpk-towel.up { transform: translateY(12%) scaleY(.18); }
    #game-cookie-peek .cpk-towel:focus-visible { outline: 3px solid var(--accent); border-radius: 12px; }
    #game-cookie-peek .cpk-plaque { display: flex; align-items: center; gap: .3em; padding: 0 .45em; box-sizing: border-box; background: #FFFDF6; border-radius: 14px;
      box-shadow: 0 0 0 3px ${INK}, 0 5px 0 rgba(42, 51, 80, .18); color: ${INK}; font: 800 calc(var(--ph) * .62)/1 var(--font-display); }
    #game-cookie-peek .cpk-plaque svg { height: 70%; width: auto; display: block; }
    #game-cookie-peek .cpk-tokens { position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: center; gap: calc(var(--tok) * .25); pointer-events: none; }
    #game-cookie-peek .cpk-tok { width: var(--tok); height: var(--tok); opacity: .3; filter: grayscale(1); transition: opacity .3s ease, filter .3s ease; }
    #game-cookie-peek .cpk-tok svg { display: block; width: 100%; height: 100%; }
    #game-cookie-peek .cpk-tok.on { opacity: 1; filter: none; }
    #game-cookie-peek .cpk-card { appearance: none; border: 0; margin: 0; padding: 8px 10px; box-sizing: border-box; cursor: pointer; z-index: 5; touch-action: manipulation;
      display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 20px; background: #FFFFFF; color: ${INK};
      box-shadow: 0 0 0 3px ${INK}, 0 6px 0 rgba(42, 51, 80, .25); transition: scale .12s ease, opacity .3s ease, filter .3s ease; }
    #game-cookie-peek .cpk-card:active { scale: .94; }
    #game-cookie-peek .cpk-card .cpk-num { position: absolute; left: 10px; top: 6px; font: 800 clamp(16px, 2.6vmin, 24px)/1 var(--font-display); opacity: .75; }
    #game-cookie-peek .cpk-card .cpk-art { display: flex; width: 90%; height: 74%; align-items: center; justify-content: center; margin-top: 7%; }
    #game-cookie-peek .cpk-card .cpk-art svg { width: 100%; height: 100%; display: block; }
    #game-cookie-peek .cpk-card.no { opacity: .35; filter: grayscale(.8); }
    #game-cookie-peek .cpk-card.dim { opacity: .4; }
    #game-cookie-peek .cpk-card.yes { box-shadow: 0 0 0 4px var(--sun), 0 0 0 7px ${INK}, 0 6px 0 rgba(42, 51, 80, .25); }
    #game-cookie-peek .cpk-card:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
  `,
  sounds: SOUNDS_CP,
  build(el) { build(el); },
  show() { show(); },
  hide() { hide(); },
  layout() { layout(); },
  // the iPad may close the page at any moment: the round is saved as it is (a puzzle she answered counts already)
  away() { if (G && G.open) save(); },
  back() { if (G && G.open && G.phase === 'ask') armHint(); },
});
