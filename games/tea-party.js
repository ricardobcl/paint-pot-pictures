// games/tea-party.js: Tea Party Count. The princess and her animal friends come to tea, one little job at a time:
// a cup for each guest, cakes to count while a voice counts along, "how many?" answered with a dot card, fingers or
// a number, the plate with more (or fewer), a tray of ten to fill, five made from two colours, two more guests at
// the door, and cakes shared fairly. Bunting flags along the top show the jobs done. Levels: up to 5, 10 and 20.
const saved = gameStore('tea-party');
const TART = {};
((ART_DATA.games || {})['tea-party'] || []).forEach((a) => { TART[a.id] = a; });
const LINE_C = '#2A3350';

const LEVELS = [
  { n: 5, shown: '5', label: { en: 'Up to 5', pt: 'Até 5' } },
  { n: 10, shown: '10', label: { en: 'Up to 10', pt: 'Até 10' } },
  { n: 20, shown: '20', label: { en: 'Up to 20', pt: 'Até 20' } },
];
// The jobs at each level's party, in order.
const PLANS = {
  5: ['cups', 'count', 'dots', 'fingers', 'tray'],
  10: ['cups', 'count', 'numbers', 'compare', 'make5', 'tray'],
  20: ['arrive', 'count', 'numbers', 'compare', 'tray', 'share'],
};
const ANIMALS = ['bunny', 'teddy', 'kitten', 'puppy', 'frog', 'duckling', 'unicorn', 'turtle', 'bird'];
const CAKES = [
  { icing: ['#FF8FBF', '#FFC2DE'], paper: ['#7FC3F0', '#B5DDF7'] },
  { icing: ['#FFD447', '#FFEDA0'], paper: ['#FF9AC8', '#FFC9E0'] },
  { icing: ['#8FE0B8', '#C9F3DD'], paper: ['#B98CFF', '#DCC6FF'] },
  { icing: ['#B98CFF', '#DCC6FF'], paper: ['#FFD447', '#FFEDA0'] },
  { icing: ['#7FC8F5', '#BFE3FA'], paper: ['#FF9A6B', '#FFC2A3'] },
];
const PINK = 0, YELLOW = 1;
const CUPS = ['#FF9AC8', '#7FC8F5', '#FFD447', '#8FE0B8', '#B98CFF', '#FF9A6B', '#FFB3C6'];
const FLAGS = ['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#B98CFF', '#FF8A33'];

const SAY = {
  cups: { en: 'Give each friend a cup!', pt: 'Dá uma chávena a cada amigo!' },
  cupsDone: { en: '{n} friends, {c} cups!', pt: '{n} amigos, {c} chávenas!' },
  count: { en: "Let's count the cakes! Tap each one.", pt: 'Vamos contar os bolos! Toca em cada um.' },
  countDone: { en: '{n} cakes!', pt: '{n} bolos!' },
  howMany: { en: 'How many cakes are there?', pt: 'Quantos bolos há?' },
  yesCakes: { en: 'Yes! {n} cakes!', pt: 'Sim! {n} bolos!' },
  together: { en: "Let's count them together.", pt: 'Vamos contá-los juntos.' },
  more: { en: 'Which plate has more cakes?', pt: 'Que prato tem mais bolos?' },
  fewer: { en: 'Which plate has fewer cakes?', pt: 'Que prato tem menos bolos?' },
  isMore: { en: '{a} is more than {b}!', pt: '{a} é mais do que {b}!' },
  isFewer: { en: '{a} is less than {b}!', pt: '{a} é menos do que {b}!' },
  tray: { en: 'Fill the tray with cakes!', pt: 'Enche o tabuleiro de bolos!' },
  trayDone: { en: '{n}! The tray is full!', pt: '{n}! O tabuleiro está cheio!' },
  make5: { en: 'Make five with pink and yellow cakes!', pt: 'Faz cinco com bolos cor-de-rosa e amarelos!' },
  make5Done: { en: '{a} pink and {b} yellow make five!', pt: '{a} cor-de-rosa e {b} amarelos fazem cinco!' },
  arrive: { en: '{b} more friends are here! How many friends now?', pt: 'Chegaram mais {b} amigos! Quantos amigos há agora?' },
  arriveDone: { en: '{a} and {b} make {c}!', pt: '{a} mais {b} são {c}!' },
  share: { en: 'Share the cakes. The same for everyone!', pt: 'Reparte os bolos. O mesmo para todos!' },
  shareDone: { en: '{n} each! That is fair!', pt: '{n} para cada um! Assim é justo!' },
  unfair: { en: 'Hmm. Does everyone have the same?', pt: 'Hum. Têm todos o mesmo?' },
  party: { en: 'What a lovely party!', pt: 'Que festa tão bonita!' },
};

/* ---------- numbers in words, for the voice ---------- */
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const PT1 = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze',
  'quinze', 'dezasseis', 'dezassete', 'dezoito', 'dezanove'];
const PT10 = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
// A number as words: in Portuguese, fem gives "uma" and "duas" (uma chávena, duas chávenas).
function numWord(n, l, fem) {
  if (l === 'pt') {
    const u = (k) => (fem && k === 1 ? 'uma' : fem && k === 2 ? 'duas' : PT1[k]);
    return n < 20 ? u(n) : n >= 100 ? 'cem' : PT10[(n / 10) | 0] + (n % 10 ? ' e ' + u(n % 10) : '');
  }
  return n < 20 ? EN1[n] : n >= 100 ? 'one hundred' : EN10[(n / 10) | 0] + (n % 10 ? '-' + EN1[n % 10] : '');
}
const num = (n, fem) => ({ en: numWord(n, 'en'), pt: numWord(n, 'pt', fem) });
// A sentence with numbers in it, in both languages: nums is { key: n } or { key: [n, 'f'] } for a feminine word.
function words(pair, nums = {}) {
  const out = {};
  ['en', 'pt'].forEach((l) => {
    const s = pair[l].replace(/\{(\w+)\}/g, (m, k) => {
      if (!(k in nums)) return m;
      const v = Array.isArray(nums[k]) ? nums[k] : [nums[k]];
      return numWord(v[0], l, v[1] === 'f');
    });
    out[l] = s.charAt(0).toUpperCase() + s.slice(1);
  });
  return out;
}

/* ---------- small helpers ---------- */
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ink = (s) => clamp(s / 40, 1.5, 2.6);
let G = null;   // the party while the game is open
let E = null;   // the screen's parts

function savedLevel() {
  const n = saved.get('level', 5);
  return LEVELS.some((x) => x.n === n) ? n : 5;
}

/* ---------- drawing ---------- */
function drawThing(cv, kind, look, size) {
  const c = fitCanvas(cv, size, size), a = TART[kind];
  c.clearRect(0, 0, size, size);
  if (!a) {  // the art is missing: a plain round thing still counts
    c.fillStyle = kind === 'cup' ? CUPS[look % CUPS.length] : CAKES[look % CAKES.length].icing[0];
    c.strokeStyle = LINE_C;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(size / 2, size / 2, size * 0.38, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    return;
  }
  let colors = a.colors.slice();
  if (kind === 'cake') { const k = CAKES[look % CAKES.length]; colors = [k.paper[0], k.paper[1], k.icing[0], k.icing[1], ...colors.slice(4)]; }
  if (kind === 'cup') colors[0] = CUPS[look % CUPS.length];
  const [bw, bh] = a.box, s = (size * 0.94) / Math.max(bw, bh);
  c.translate((size - bw * s) / 2, (size - bh * s) / 2);
  c.scale(s, s);
  drawArt(c, { ...a, colors }, a, null, ink(size) / s);
}
// The princess from Dress Up, in whatever she last put on her.
function outfit() {
  try { if (typeof dress !== 'undefined' && dress && dress.pick) return dress.pick; } catch (e) { /* not opened yet */ }
  let pick = dressDefault();
  try {
    const s = JSON.parse(store.get(DRESS_KEY) || 'null');
    if (s && typeof s === 'object') {
      const ok = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
      pick = { styles: { ...pick.styles, ...ok(s.styles) }, colors: { ...ok(s.colors) } };
    }
  } catch (e) { /* the first outfit */ }
  return pick;
}
function drawGuest(cv, id, size) {
  if (id === 'princess') { drawDressInto(cv, outfit(), [15, 0, 85, 74], size, size); return; }
  const a = STICKS.get(id);
  if (a) paintSticker(cv, a, size, size, false);
}
function dotsSVG(n, color = '#EF3E5C') {
  const P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[30, 20], [70, 20], [30, 50], [70, 50], [30, 80], [70, 80]] };
  const pts = P[n] || [];
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${n > 5 ? 10.5 : 11.5}" fill="${color}" stroke="${LINE_C}" stroke-width="3"/>`).join('')}</svg>`;
}
// A hand showing n fingers (1 to 5): the pointing finger first, then the middle, ring and little fingers, then the thumb.
function fingersSVG(n) {
  const skin = '#FFD3B0', L = `stroke="${LINE_C}" stroke-width="3" stroke-linejoin="round"`;
  const F = [[40, 44], [53, 48], [66, 44], [78, 36]];   // x of each finger, and its length up
  let back = '', front = '';
  F.forEach(([x, len], i) => {
    if (i < n) back += `<rect x="${x - 6}" y="${58 - len}" width="12" height="${len + 14}" rx="6" fill="${skin}" ${L}/>`;
    else front += `<rect x="${x - 6}" y="50" width="12" height="15" rx="6" fill="${skin}" ${L}/>`;
  });
  const thumb = n >= 5
    ? `<rect x="-6" y="-26" width="12" height="32" rx="6" fill="${skin}" ${L} transform="translate(28 78) rotate(-48)"/>`
    : '';
  const tuck = n < 5 ? `<rect x="-6" y="-11" width="12" height="24" rx="6" fill="${skin}" ${L} transform="translate(44 80) rotate(-70)"/>` : '';
  return `<svg viewBox="8 2 84 104" aria-hidden="true">${back}${thumb}
    <path d="M32 56h52v22c0 14-9 23-22 23h-8c-14 0-22-10-22-23z" fill="${skin}" ${L}/>${front}${tuck}
    <rect x="42" y="96" width="30" height="9" rx="3" fill="${skin}" ${L}/></svg>`;
}
// Dots in frames of five: 5, 10 or 20 places, n of them filled (in colors, if given).
function frameSVG(n, cap, colors) {
  const rows = cap <= 5 ? 1 : cap <= 10 ? 2 : 4, cell = 20, gap = 6, w = 5 * cell + 4, h = rows * cell + (rows > 2 ? gap : 0) + 4;
  let out = '';
  for (let k = 0; k < rows * 5; k++) {
    const r = (k / 5) | 0, x = 2 + (k % 5) * cell, y = 2 + r * cell + (r >= 2 ? gap : 0);
    out += `<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" rx="5" fill="#FFF8EE" stroke="rgba(42,51,80,.28)" stroke-width="1.5"/>`;
    if (k < n) out += `<circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="6.6" fill="${(colors && colors[k]) || '#EF3E5C'}" stroke="${LINE_C}" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${out}</svg>`;
}
const capOf = (n) => (n <= 5 ? 5 : n <= 10 ? 10 : 20);
const HAND = `<svg viewBox="0 0 70 92" aria-hidden="true"><g transform="rotate(-16 24 4)" fill="#FFD3B0" stroke="${LINE_C}" stroke-width="3.5" stroke-linejoin="round">
  <rect x="16" y="3" width="16" height="48" rx="8"/>
  <path d="M14 44c0-6 4-8 8-8h28c6 0 10 4 10 10v14c0 15-10 26-24 26h-2c-12 0-20-9-20-21z"/>
  <path d="M33 37c0-5 3-7 6-7s6 2 6 7M44 39c0-5 3-7 6-7s6 2 6 7" fill="none"/>
  <path d="M15 62c-6-2-9-8-6-13s9-4 13 0l12 10c3 3 2 8-2 9z"/></g></svg>`;
const BUBBLE = (more) => {
  const cake = (x, y) => `<path d="M${x - 7} ${y}h14l-2.5 9h-9z" fill="#7FC3F0" stroke="${LINE_C}" stroke-width="2"/><circle cx="${x}" cy="${y - 2}" r="7.5" fill="#FF8FBF" stroke="${LINE_C}" stroke-width="2"/>`;
  const pile = more ? [[34, 52], [50, 52], [66, 52], [42, 38], [58, 38], [50, 24]] : [[50, 50]];
  return `<svg viewBox="0 0 100 80" aria-hidden="true"><ellipse cx="50" cy="64" rx="38" ry="9" fill="#FFFFFF" stroke="${LINE_C}" stroke-width="2.5"/>${pile.map(([x, y]) => cake(x, y)).join('')}</svg>`;
};

/* ---------- the room: wall, bunting, the table and the counter ---------- */
function measure() {
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 140 || H < 200) return null;
  const room = { x: 6, y: 4, w: W - 12, h: H - 8 };
  const bh = clamp(H * 0.07, 40, 66);
  const gh = clamp(Math.min(H * 0.22, W * 0.26), 74, 230);
  const tableTop = Math.round(room.y + bh + gh * 0.8);
  const ts = Math.round(clamp(H * 0.115, 62, 140)), dh = Math.round(clamp(H * 0.04, 20, 40));
  const tableBottom = tableTop + ts + dh;
  const tx0 = room.x + 12, tx1 = room.x + room.w - 12;
  const zone = { x: room.x + 14, y: tableBottom + 14, w: room.w - 28, h: room.y + room.h - tableBottom - 26 };
  return { W, H, room, bh, gh, tableTop, ts, dh, tableBottom, tx0, tx1, zone };
}
// The work area split into a main part and a side part: side by side when it is wide, else one above the other.
function split(z, side) {
  if (z.w / z.h > 1.45) {
    const mw = Math.round(z.w * (1 - side));
    return { wide: true, main: { x: z.x, y: z.y, w: mw, h: z.h }, side: { x: z.x + mw, y: z.y, w: z.w - mw, h: z.h } };
  }
  const mh = Math.round(z.h * (1 - side));
  return { wide: false, main: { x: z.x, y: z.y, w: z.w, h: mh }, side: { x: z.x, y: z.y + mh, w: z.w, h: z.h - mh } };
}
function seatsOf(g, n) {
  const w = (g.tx1 - g.tx0) / n, size = Math.round(Math.min(g.gh, w * 1.08));
  return Array.from({ length: n }, (_, i) => {
    const x = g.tx0 + w * (i + 0.5);
    return { x, w, size, gy: g.tableTop + size * 0.2, py: g.tableTop + g.ts * 0.5 };
  });
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
}
function drawRoom(g) {
  const c = fitCanvas(E.back, g.W, g.H), R = g.room;
  c.clearRect(0, 0, g.W, g.H);
  c.save();
  roundRect(c, R.x, R.y, R.w, R.h, 22);
  c.clip();
  c.fillStyle = '#FFF3E1';
  c.fillRect(R.x, R.y, R.w, R.h);
  c.fillStyle = '#FFE9CC';
  for (let x = R.x + 14; x < R.x + R.w; x += 44) c.fillRect(x, R.y, 18, g.tableTop - R.y);
  c.fillStyle = 'rgba(255,255,255,.55)';
  for (let x = R.x + 23, k = 0; x < R.x + R.w; x += 44, k++) for (let y = R.y + 30 + (k % 2) * 22; y < g.tableTop; y += 44) { c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); }
  // the counter in front, where things wait to be used
  const cy = g.tableBottom - 6;
  c.fillStyle = '#F6D7AE';
  c.fillRect(R.x, cy, R.w, R.y + R.h - cy);
  c.strokeStyle = 'rgba(176,122,74,.25)';
  c.lineWidth = 2;
  for (let y = cy + 46; y < R.y + R.h; y += 46) { c.beginPath(); c.moveTo(R.x, y); c.lineTo(R.x + R.w, y); c.stroke(); }
  c.fillStyle = '#EBC28F';
  c.fillRect(R.x, cy, R.w, 10);
  c.restore();
  c.lineWidth = 3;
  c.strokeStyle = LINE_C;
  roundRect(c, R.x, R.y, R.w, R.h, 22);
  c.stroke();
  // the bunting's string
  const y0 = R.y + 14, sag = Math.min(26, g.bh * 0.35);
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(R.x + 10, y0);
  c.quadraticCurveTo(R.x + R.w / 2, y0 + sag * 2, R.x + R.w - 10, y0);
  c.stroke();
  g.rope = (t) => { const x0 = R.x + 10, x1 = R.x + R.w - 10, xm = R.x + R.w / 2; return { x: (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * xm + t * t * x1, y: (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * (y0 + sag * 2) + t * t * y0 }; };
}
function drawPlate(c, x, y, rx, ry, rim = '#FFFFFF', well = '#F1F4FA') {
  c.fillStyle = 'rgba(42,51,80,.14)';
  c.beginPath(); c.ellipse(x + 2, y + Math.min(8, ry * 0.2), rx, ry, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = rim;
  c.strokeStyle = LINE_C;
  c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = well;
  c.strokeStyle = 'rgba(42,51,80,.16)';
  c.lineWidth = 2;
  c.beginPath(); c.ellipse(x, y + ry * 0.04, rx * 0.74, ry * 0.7, 0, 0, Math.PI * 2); c.fill(); c.stroke();
}
function drawTray(c, t) {
  c.fillStyle = 'rgba(42,51,80,.14)';
  roundRect(c, t.x + 4, t.y + 8, t.w, t.h, t.cell * 0.3); c.fill();
  c.fillStyle = '#FFB3D1';
  c.strokeStyle = LINE_C;
  c.lineWidth = 2.5;
  roundRect(c, t.x, t.y, t.w, t.h, t.cell * 0.3); c.fill(); c.stroke();
  t.cells.forEach((p) => {
    c.fillStyle = '#FFF6FA';
    c.strokeStyle = 'rgba(42,51,80,.3)';
    c.lineWidth = 2;
    roundRect(c, p.x - t.cell * 0.44, p.y - t.cell * 0.44, t.cell * 0.88, t.cell * 0.88, t.cell * 0.2); c.fill(); c.stroke();
  });
}
function drawFront(g) {
  const T = G.task, c = fitCanvas(E.front, g.W, g.H);
  c.clearRect(0, 0, g.W, g.H);
  // the table: a gingham cloth, its front hanging down in scallops
  const x0 = g.tx0, x1 = g.tx1, y0 = g.tableTop, y1 = y0 + g.ts, y2 = y1 + g.dh, sq = clamp(g.ts / 5, 12, 22);
  const cloth = new Path2D();
  cloth.moveTo(x0 + 10, y0);
  cloth.lineTo(x1 - 10, y0);
  cloth.quadraticCurveTo(x1, y0, x1, y0 + 10);
  cloth.lineTo(x1 + 4, y2 - sq);
  const n = Math.max(4, Math.round((x1 - x0) / (sq * 3)));
  for (let i = n; i > 0; i--) {
    const a = x0 - 4 + ((x1 - x0 + 8) * i) / n, b = x0 - 4 + ((x1 - x0 + 8) * (i - 1)) / n;
    cloth.quadraticCurveTo((a + b) / 2, y2 + sq * 0.7, b, y2 - sq);
  }
  cloth.lineTo(x0, y0 + 10);
  cloth.quadraticCurveTo(x0, y0, x0 + 10, y0);
  cloth.closePath();
  c.fillStyle = 'rgba(42,51,80,.16)';
  c.save(); c.translate(0, 8); c.fill(cloth); c.restore();
  c.fillStyle = '#FFFFFF';
  c.fill(cloth);
  c.save();
  c.clip(cloth);
  c.fillStyle = 'rgba(255,143,191,.32)';
  for (let x = x0; x < x1 + 10; x += sq * 2) c.fillRect(x, y0, sq, y2 + sq - y0);
  for (let y = y0; y < y2 + sq; y += sq * 2) c.fillRect(x0 - 6, y, x1 - x0 + 12, sq);
  c.fillStyle = 'rgba(42,51,80,.07)';
  c.fillRect(x0 - 6, y1, x1 - x0 + 12, y2 + sq - y1);
  c.restore();
  c.strokeStyle = LINE_C;
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.stroke(cloth);
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(42,51,80,.35)';
  c.beginPath(); c.moveTo(x0 + 2, y1); c.lineTo(x1 - 2, y1); c.stroke();
  if (T && T.kind !== 'cups' && T.kind !== 'arrive') {
    seatsOf(g, G.guests.length).forEach((s, i) => {
      const rx = Math.min(s.w * 0.34, g.ts * 0.55), size = Math.min(s.w * 0.5, g.ts * 0.8);
      drawPlate(c, s.x, s.py + g.ts * 0.22, rx, rx * 0.34, '#FFFFFF', '#FFE3EE');
      drawCup(c, s.x, s.py - size * 0.06, size, (i * 3 + G.step) % CUPS.length);
    });
  }
  if (T && TASKS[T.kind].furniture) TASKS[T.kind].furniture(c, T, g);
}
function drawCup(c, x, y, size, look) {
  const a = TART.cup;
  if (!a) return;
  const colors = a.colors.slice(), [bw, bh] = a.box, s = (size * 0.94) / Math.max(bw, bh);
  colors[0] = CUPS[look % CUPS.length];
  c.save();
  c.translate(x - (bw * s) / 2, y - (bh * s) / 2);
  c.scale(s, s);
  drawArt(c, { ...a, colors }, a, null, ink(size) / s);
  c.restore();
}

/* ---------- things on the table: cups and cakes, each a canvas in a box moved by its transform ---------- */
function addItem(kind, look, extra = {}) {
  const el = document.createElement('div');
  el.className = 'tp-item';
  const cv = document.createElement('canvas');
  el.append(cv);
  E.stage.append(el);
  const it = { kind, look, el, cv, x: 0, y: 0, hx: 0, hy: 0, size: 0, drawn: '', tag: null, fresh: true, ...extra };
  el.dataset.kind = kind;
  if (extra.side !== undefined) el.dataset.side = extra.side;
  if (extra.at !== undefined) el.dataset.at = extra.at;
  G.items.push(it);
  return it;
}
function sizeItem(it, size) {
  size = Math.max(20, Math.round(size));
  const key = size + ':' + it.look;
  if (it.drawn !== key) { drawThing(it.cv, it.kind, it.look, size); it.drawn = key; }
  it.size = size;
  it.el.style.width = it.el.style.height = size + 'px';
}
const at = (x, y, s) => `translate(${(x - s / 2).toFixed(1)}px, ${(y - s / 2).toFixed(1)}px)`;
function place(it) { it.el.style.transform = at(it.x, it.y, it.size); }
// Move a thing to its resting place, flying there in a little arc if asked.
function settle(it, fly) {
  const x0 = it.x, y0 = it.y;
  it.x = it.hx;
  it.y = it.hy;
  it.el.getAnimations().forEach((a) => a.cancel());
  place(it);
  if (it.fresh) {
    it.fresh = false;
    if (fly && !REDUCED) {
      const base = it.el.style.transform;
      it.el.animate([{ transform: `${base} scale(.2)`, opacity: 0 }, { transform: `${base} scale(1.12)`, opacity: 1, offset: 0.6 }, { transform: base, opacity: 1 }],
        { duration: 360, delay: 120 + 40 * (G.items.indexOf(it) % 12), easing: 'ease-out', fill: 'backwards' });
    }
    return;
  }
  if (!fly || REDUCED || Math.hypot(x0 - it.x, y0 - it.y) < 2) return;
  const lift = Math.min(90, Math.hypot(x0 - it.x, y0 - it.y) * 0.3);
  it.el.animate([
    { transform: at(x0, y0, it.size) },
    { transform: `${at((x0 + it.x) / 2, (y0 + it.y) / 2 - lift, it.size)} scale(1.12)`, offset: 0.5 },
    { transform: at(it.x, it.y, it.size) },
  ], { duration: 420, easing: 'ease-in-out' });
}
function hop(el, base, big = 1.1) {
  if (REDUCED) return;
  el.animate([{ transform: base }, { transform: `${base} translateY(-16%) scale(${big})`, offset: 0.4 }, { transform: base }], { duration: 420, easing: 'ease-out' });
}
function wiggle(el, base = '') {
  if (REDUCED) return;
  el.animate([0, -9, 8, -5, 3, 0].map((d) => ({ transform: `${base} rotate(${d}deg)` })), { duration: 520, easing: 'ease-in-out' });
}
function setTag(it, n) {
  if (!it.tag) { it.tag = document.createElement('span'); it.tag.className = 'tp-tag'; it.el.append(it.tag); }
  it.tag.textContent = String(n);
  it.tag.style.fontSize = clamp(it.size * 0.3, 13, 26) + 'px';
  if (!REDUCED) it.tag.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.25)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
}
function dropTag(it) { if (it.tag) { it.tag.remove(); it.tag = null; } }

/* ---------- guests ---------- */
function setGuests(ids) {
  const keep = [];
  G.guests.forEach((g) => {
    if (ids.includes(g.id)) { keep.push(g); return; }
    const el = g.el, base = el.style.transform;
    if (REDUCED) { el.remove(); return; }
    const a = el.animate([{ transform: base, opacity: 1 }, { transform: `${base} translateY(30%) scale(.6)`, opacity: 0 }], { duration: 300, easing: 'ease-in' });
    a.onfinish = () => el.remove();
    a.oncancel = () => el.remove();
  });
  G.guests = ids.map((id, i) => {
    const old = keep.find((g) => g.id === id);
    if (old) return old;
    const el = document.createElement('div');
    el.className = 'tp-guest';
    const cv = document.createElement('canvas');
    el.append(cv);
    E.stage.insertBefore(el, E.front);
    return { id, el, cv, size: 0, x: 0, y: 0, fresh: true, delay: i };
  });
}
function placeGuests(g, fly) {
  const seats = seatsOf(g, G.guests.length);
  let k = 0;
  G.guests.forEach((gu, i) => {
    const s = seats[i];
    if (gu.size !== s.size) { drawGuest(gu.cv, gu.id, s.size); gu.size = s.size; }
    const x0 = gu.x, base = `translate(${(s.x - s.size / 2).toFixed(1)}px, ${(s.gy - s.size).toFixed(1)}px)`;
    gu.x = s.x;
    gu.y = s.gy;
    gu.el.getAnimations().forEach((a) => a.cancel());
    gu.el.style.transform = base;
    gu.base = base;
    if (gu.fresh) {
      gu.fresh = false;
      if (!REDUCED && fly) {
        gu.el.animate([{ transform: `${base} translateY(40%) scale(.3)`, opacity: 0 }, { transform: `${base} translateY(-8%) scale(1.06)`, opacity: 1, offset: 0.6 }, { transform: base, opacity: 1 }],
          { duration: 480, delay: k * 160, easing: 'ease-out', fill: 'backwards' });
      }
      const n = k++;
      if (fly) later(() => sfx.hello(n % 9), n * 160 + 60);
    } else if (fly && !REDUCED && Math.abs(x0 - s.x) > 2) {
      gu.el.animate([{ transform: `translate(${(x0 - s.size / 2).toFixed(1)}px, ${(s.gy - s.size).toFixed(1)}px)` }, { transform: base }], { duration: 380, easing: 'ease-in-out' });
    }
  });
  return seats;
}
const cheer = (list = G.guests) => list.forEach((gu, i) => later(() => hop(gu.el, gu.base, 1.06), i * 90));
function pickGuests(n) {
  const now = G.guests.map((g) => g.id).filter((id) => id !== 'princess');
  const fresh = shuffle(ANIMALS.filter((id) => !now.includes(id)));
  const animals = [...shuffle(now.slice()).slice(0, Math.max(0, n - 2)), ...fresh].slice(0, n - 1);
  const ids = shuffle(animals);
  ids.splice(Math.floor(ids.length / 2), 0, 'princess');
  return ids;
}

/* ---------- the count shown with dots and a number, and the cards she answers with ---------- */
function showBadge(n, cap, box, colors) {
  const b = E.badge;
  b.innerHTML = `<span class="tp-num">${n}</span>${frameSVG(n, cap, colors)}`;
  const w = Math.round(clamp(Math.min(box.w * 0.8, box.h * (cap > 10 ? 0.75 : 1.1)), 96, 200));
  b.style.width = w + 'px';
  b.style.fontSize = Math.round(w * 0.36) + 'px';
  b.style.left = Math.round(box.x + box.w / 2 - w / 2) + 'px';
  b.style.top = Math.round(box.y + box.h / 2) + 'px';
  b.hidden = false;
  b.style.marginTop = -Math.round(b.offsetHeight / 2) + 'px';
}
function bumpBadge() { if (!REDUCED && !E.badge.hidden) E.badge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' }); }
function makeCards(T, values, face) {
  T.cards = values.map((v) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tp-card';
    b.dataset.v = v;
    b.setAttribute('aria-label', String(v));
    b.innerHTML = face(v);
    b.addEventListener('click', () => { poke(); if (G && G.task === T && !T.done) TASKS[T.kind].answer(T, v, b); });
    E.stage.append(b);
    return b;
  });
}
function layoutCards(T, box) {
  const n = T.cards.length, gap = 14;
  const row = Math.min((box.w - gap * (n + 1)) / n, box.h - 2 * gap), col = Math.min(box.w - 2 * gap, (box.h - gap * (n + 1)) / n);
  const across = row >= col, s = Math.round(clamp(across ? row : col, 64, 170));
  T.cards.forEach((b, i) => {
    const x = across ? box.x + box.w / 2 + (i - (n - 1) / 2) * (s + gap) : box.x + box.w / 2;
    const y = across ? box.y + box.h / 2 : box.y + box.h / 2 + (i - (n - 1) / 2) * (s + gap);
    b.style.width = b.style.height = s + 'px';
    b.style.padding = Math.round(s * 0.09) + 'px';
    b.style.fontSize = Math.round(s * 0.22) + 'px';
    b.style.left = Math.round(x - s / 2) + 'px';
    b.style.top = Math.round(y - s / 2) + 'px';
  });
}
// Three answers: the right one and two close to it, in order.
function choices(n, lo, hi) {
  const out = new Set([n]);
  const near = shuffle([n - 1, n + 1, n - 2, n + 2].filter((v) => v >= lo && v <= hi));
  for (const v of near) { if (out.size < 3) out.add(v); }
  for (let v = lo; out.size < 3 && v <= hi; v++) out.add(v);
  return [...out].sort((a, b) => a - b);
}
const numberFace = (dots) => (v) => `<span class="tp-cnum">${v}</span>${dots ? frameSVG(v, G.level) : ''}`;

/* ---------- cakes laid out on a plate or in rows of five ---------- */
// Spots for n things inside a w x h box: rows of five when asked (grouped in tens), else a loose grid.
function spots(n, box, fives) {
  const out = [];
  if (fives) {
    const tens = Math.ceil(n / 10), wide = box.w / box.h > 1.6 && tens > 1;
    const cols = wide ? 10 : 5, rows = wide ? 2 : Math.ceil(n / 5);
    const gapRows = wide ? 0 : Math.max(0, tens - 1), gapCols = wide ? 1 : 0;
    const cell = Math.min(box.w / (cols + gapCols * 0.5 + 0.4), box.h / (rows + gapRows * 0.4 + 0.3));
    const w = cell * (cols + gapCols * 0.5), h = cell * (rows + gapRows * 0.4);
    for (let k = 0; k < n; k++) {
      const ten = (k / 10) | 0, inTen = k % 10;
      let c, r;
      if (wide) { c = ten * 5 + (inTen % 5); r = (inTen / 5) | 0; } else { c = inTen % 5; r = ten * 2 + ((inTen / 5) | 0); }
      const gx = wide && c >= 5 ? cell * 0.5 : 0, gy = !wide ? Math.floor(r / 2) * cell * 0.4 : 0;
      out.push({ x: box.x + box.w / 2 - w / 2 + gx + (c + 0.5) * cell, y: box.y + box.h / 2 - h / 2 + gy + (r + 0.5) * cell });
    }
    return { pts: out, cell };
  }
  let best = { cell: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), cell = Math.min(box.w / cols, box.h / rows);
    if (cell > best.cell) best = { cell, cols, rows };
  }
  const { cell, cols, rows } = best, w = cell * cols, h = cell * rows;
  for (let k = 0; k < n; k++) {
    const r = (k / cols) | 0, inRow = Math.min(cols, n - r * cols), c = k % cols;
    out.push({ x: box.x + box.w / 2 - (inRow * cell) / 2 + (c + 0.5) * cell, y: box.y + box.h / 2 - h / 2 + (r + 0.5) * cell });
  }
  return { pts: out, cell };
}
// A plate around a box of things, drawn on the counter; or, for cakes in rows of five, a cake board.
function plateAround(c, box) {
  if (!box.board) { drawPlate(c, box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2); return; }
  const r = Math.min(26, box.h * 0.12);
  c.fillStyle = 'rgba(42,51,80,.14)';
  roundRect(c, box.x + 3, box.y + 7, box.w, box.h, r); c.fill();
  c.fillStyle = '#FFFFFF';
  c.strokeStyle = LINE_C;
  c.lineWidth = 2.5;
  roundRect(c, box.x, box.y, box.w, box.h, r); c.fill(); c.stroke();
  c.fillStyle = '#EAF5FD';
  c.strokeStyle = 'rgba(42,51,80,.16)';
  c.lineWidth = 2;
  roundRect(c, box.x + 9, box.y + 9, box.w - 18, box.h - 18, r * 0.7); c.fill(); c.stroke();
}
function inset(b, k) { return { x: b.x + b.w * k, y: b.y + b.h * k, w: b.w * (1 - 2 * k), h: b.h * (1 - 2 * k) }; }
function fit(b, aspect) {   // the biggest aspect (w / h) box centered in b
  const w = Math.min(b.w, b.h * aspect), h = w / aspect;
  return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h };
}
// A plate of cakes, the cakes laid out inside it.
function cakePlate(items, box, fives) {
  const n = items.length;
  if (fives) {
    // rows of five on a cake board, grouped in tens
    const room = inset(box, 0.03), tens = Math.ceil(n / 10), wide = room.w / room.h > 1.6 && tens > 1;
    const cols = wide ? 10.5 : 5, rows = wide ? 2 : Math.ceil(n / 5) + (tens > 1 ? 0.4 : 0);
    const cell = Math.min(room.w / (cols + 0.6), room.h / (rows + 0.6), 150), w = cell * (cols + 0.6), h = cell * (rows + 0.6);
    const board = { x: room.x + (room.w - w) / 2, y: room.y + (room.h - h) / 2, w, h, board: true };
    const sp = spots(n, inset(board, 0.035), true);
    items.forEach((it, i) => { sizeItem(it, Math.min(sp.cell * 0.96, 150)); it.hx = sp.pts[i].x; it.hy = sp.pts[i].y; });
    return board;
  }
  const want = clamp(box.w / box.h, fives && n > 10 && box.w / box.h > 1.6 ? 2.4 : 1.0, fives ? 3 : n <= 3 ? 2.4 : 2.1);
  const plate = fit(inset(box, 0.04), want);
  const inner = { x: plate.x + plate.w * 0.15, y: plate.y + plate.h * 0.15, w: plate.w * 0.7, h: plate.h * 0.66 };
  const sp = spots(n, inner, fives);
  items.forEach((it, i) => { sizeItem(it, Math.min(sp.cell * 0.98, 150)); it.hx = sp.pts[i].x; it.hy = sp.pts[i].y; });
  return plate;
}

/* ---------- the jobs ---------- */
const TASKS = {};

// Give each guest a cup: cups wait on a trolley, and go onto the saucers in front of the guests.
TASKS.cups = {
  start(T) {
    T.n = G.level === 5 ? rand(2, 5) : rand(3, 6);
    T.guests = pickGuests(T.n);
    T.saucers = new Array(T.n).fill(null);
    const extra = G.level === 5 ? 0 : rand(1, 2), first = rand(0, CUPS.length - 1);
    T.cups = Array.from({ length: T.n + extra }, (_, i) => addItem('cup', (first + i) % CUPS.length, { slot: i }));
    T.say = SAY.cups;
  },
  layout(T, g) {
    const seats = (T.seats = seatsOf(g, T.n)), cup = Math.min(seats[0].w * 0.62, g.ts * 0.95, 120);
    const L = split(g.zone, 0.3);
    T.side = L.side;
    const m = T.cups.length, room = inset(L.main, 0.06), cs = Math.min(room.h * 0.6, (room.w * 0.8) / m, 150);
    const tw = Math.min(room.w, cs * (m * 1.08 + 0.7)), tray = { x: room.x + (room.w - tw) / 2, y: room.y + room.h / 2 - cs * 0.8, w: tw, h: cs * 1.5 };
    T.trolley = tray;
    T.cups.forEach((it) => {
      if (it.seat !== undefined) { sizeItem(it, cup); it.hx = seats[it.seat].x; it.hy = seats[it.seat].py - cup * 0.08; return; }
      sizeItem(it, cs);
      it.hx = tray.x + tray.w / 2 + (it.slot - (m - 1) / 2) * (tray.w * 0.84 / m);
      it.hy = tray.y + tray.h * 0.6;
    });
    const n = T.saucers.filter(Boolean).length;
    if (n) showBadge(n, capOf(T.n), L.side); else E.badge.hidden = true;
  },
  furniture(c, T, g) {
    T.seats.forEach((s, i) => {
      const rx = Math.min(s.w * 0.4, g.ts * 0.62), ry = rx * 0.34;
      drawPlate(c, s.x, s.py + g.ts * 0.22, rx, ry, '#FFFFFF', '#FFE3EE');
      if (!T.saucers[i]) {
        c.save();
        c.setLineDash([6, 6]);
        c.strokeStyle = 'rgba(42,51,80,.35)';
        c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(s.x, s.py, rx * 0.5, rx * 0.42, 0, 0, Math.PI * 2); c.stroke();
        c.restore();
      }
    });
    const t = T.trolley, ty = t.y + t.h * 0.58, th = t.h * 0.36, hw = Math.min(34, t.w * 0.06);
    c.fillStyle = 'rgba(42,51,80,.14)';
    c.beginPath(); c.ellipse(t.x + t.w / 2 + 3, ty + th / 2 + 7, t.w / 2 + hw * 0.6, th / 2, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = LINE_C;
    c.lineWidth = 2.5;
    [-1, 1].forEach((d) => {   // the handles
      c.fillStyle = '#C9D5E6';
      c.beginPath(); c.ellipse(t.x + t.w / 2 + d * (t.w / 2 + hw * 0.2), ty + th / 2, hw, th * 0.28, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    });
    c.fillStyle = '#DDE6F2';
    c.beginPath(); c.ellipse(t.x + t.w / 2, ty + th / 2, t.w / 2, th / 2, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#F3F7FC';
    c.strokeStyle = 'rgba(42,51,80,.2)';
    c.beginPath(); c.ellipse(t.x + t.w / 2, ty + th / 2, t.w / 2 - 12, th / 2 - 8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  },
  touchable: (T, it) => it.seat === undefined,
  tap(T, it) { const i = T.saucers.indexOf(null); if (i >= 0) this.give(T, it, i); },
  drop(T, it, pt) {
    let best = -1, bd = Infinity;
    T.seats.forEach((s, i) => { const d = Math.hypot(pt.x - s.x, (pt.y - s.py) * 1.5); if (!T.saucers[i] && d < bd) { bd = d; best = i; } });
    if (best < 0 || (pt.y > G.geo.tableBottom + 40 && bd > T.seats[0].w)) return false;
    this.give(T, it, best);
    return true;
  },
  give(T, it, i) {
    T.saucers[i] = it;
    it.seat = i;
    it.el.dataset.placed = '1';
    const n = T.saucers.filter(Boolean).length;
    relayout(true);
    sfx.teaClink(n);
    say(num(n, true));
    later(() => { setTag(it, n); bumpBadge(); hop(G.guests[i].el, G.guests[i].base, 1.04); }, 380);
    if (n === T.n) later(() => finish(T, words(SAY.cupsDone, { n: T.n, c: [T.n, 'f'] }), mid(E.badge)), 900);
  },
  hint(T) {
    const i = T.saucers.indexOf(null), it = T.cups.find((c) => c.seat === undefined);
    if (i < 0 || !it) return;
    ring(T.seats[i].x, T.seats[i].py, T.seats[i].size * 0.5);
    showHand({ x: it.x, y: it.y }, { x: T.seats[i].x, y: T.seats[i].py }, it);
  },
};

// Count the cakes on a plate by tapping each one; the voice counts along, and the last number is how many there are.
TASKS.count = {
  start(T) {
    T.n = G.level === 5 ? rand(3, 5) : G.level === 10 ? rand(6, 10) : rand(11, 20);
    T.guests = pickGuests(G.level === 5 ? 3 : 4);
    const look = rand(0, CAKES.length - 1);
    T.cakes = Array.from({ length: T.n }, () => addItem('cake', look));
    T.k = 0;
    T.say = SAY.count;
  },
  layout(T, g) {
    const L = split(g.zone, 0.26);
    T.plate = cakePlate(T.cakes, L.main, T.n > 10);
    if (T.k) showBadge(T.k, capOf(T.n), L.side); else E.badge.hidden = true;
    T.side = L.side;
  },
  furniture(c, T) { plateAround(c, T.plate); },
  touchable: () => true,
  tap(T, it) {
    if (it.counted) { wiggle(it.el, it.el.style.transform); say(num(it.counted)); return; }
    it.counted = ++T.k;
    setTag(it, T.k);
    hop(it.el, it.el.style.transform);
    sfx.teaCount(T.k);
    say(num(T.k));
    showBadge(T.k, capOf(T.n), T.side);
    bumpBadge();
    if (T.k === T.n) {
      T.locked = true;
      later(() => { T.cakes.forEach((c, i) => later(() => hop(c.el, c.el.style.transform), i * 40)); finish(T, words(SAY.countDone, { n: T.n }), mid(E.badge)); }, 700);
    }
  },
  hint(T) { const it = T.cakes.find((c) => !c.counted); if (it) { ring(it.x, it.y, it.size * 0.6); showHand({ x: it.x, y: it.y }); } },
};

// How many? Cakes on a plate, and three cards: dots (age 4), fingers (age 4), or numbers (with dots at 5).
function howMany(face, range) {
  return {
    start(T) {
      const [lo, hi] = range();
      T.n = rand(lo, hi);
      T.guests = pickGuests(3);
      const look = rand(0, CAKES.length - 1);
      T.cakes = Array.from({ length: T.n }, () => addItem('cake', look));
      makeCards(T, choices(T.n, G.level === 5 ? 1 : 2, G.level === 5 ? 5 : G.level === 10 ? 10 : 20), face);
      T.say = SAY.howMany;
      T.k = 0;
    },
    layout(T, g) {
      const L = split(g.zone, 0.36);
      T.plate = cakePlate(T.cakes, L.main, T.n > 10);
      layoutCards(T, L.side);
      T.side = L.side;
      if (T.done) showBadge(T.n, capOf(T.n), { x: L.main.x + L.main.w * 0.76, y: L.main.y, w: L.main.w * 0.24, h: L.main.h * 0.42 });
    },
    furniture(c, T) { plateAround(c, T.plate); },
    touchable: () => true,
    // tapping the cakes counts them, as in the counting job, but says nothing about the answer
    tap(T, it) {
      if (it.counted) { wiggle(it.el, it.el.style.transform); return; }
      it.counted = ++T.k;
      setTag(it, T.k);
      hop(it.el, it.el.style.transform);
      sfx.teaCount(T.k);
      say(num(T.k));
    },
    answer(T, v, b) {
      if (v === T.n) {
        b.classList.add('yes');
        T.cards.forEach((x) => { if (x !== b) x.classList.add('no'); });
        sfx.match();
        sparkle(...mid(b), SPARKS, 10, b.offsetWidth * 0.7);
        T.done = true;
        relayout(false);
        finish(T, words(SAY.yesCakes, { n: T.n }), mid(b));
        return;
      }
      sfx.oops();
      wiggle(b);
      b.classList.add('no');
      later(() => { say(SAY.together); countAlong(T); }, 500);
    },
    hint(T) { countAlong(T); },
  };
}
// Count the cakes out loud, one by one, tagging each.
function countAlong(T) {
  if (T.along) return;
  T.along = true;
  const step = settings.sound ? 650 : 420;
  T.cakes.forEach((it) => { dropTag(it); it.counted = 0; });
  T.k = 0;
  T.cakes.forEach((it, i) => later(() => {
    it.counted = ++T.k;
    setTag(it, T.k);
    hop(it.el, it.el.style.transform);
    sfx.teaCount(T.k);
    say(num(T.k));
    if (i === T.cakes.length - 1) later(() => { T.along = false; T.cards.forEach((b) => b.classList.remove('no')); }, 300);
  }, 900 + i * step));
}
TASKS.dots = howMany((v) => dotsSVG(v), () => [2, 5]);
TASKS.fingers = howMany((v) => fingersSVG(v), () => [1, 5]);
TASKS.numbers = howMany((v) => numberFace(G.level === 10)(v), () => (G.level === 10 ? [5, 10] : [11, 20]));

// Which plate has more (or fewer)? A guest thinks of a big pile, or of just one cake; she taps a plate.
TASKS.compare = {
  start(T) {
    const hi = G.level === 10 ? 10 : 20, gap = G.level === 10 ? 2 : 3;
    do { T.a = rand(1, hi); T.b = rand(1, hi); } while (Math.abs(T.a - T.b) < gap);
    T.more = G.level === 10 ? Math.random() < 0.7 : Math.random() < 0.5;
    T.guests = pickGuests(3);
    T.cakesA = Array.from({ length: T.a }, () => addItem('cake', PINK, { side: 0 }));
    T.cakesB = Array.from({ length: T.b }, () => addItem('cake', 2, { side: 1 }));
    T.say = T.more ? SAY.more : SAY.fewer;
    T.who = 0;
  },
  layout(T, g) {
    const z = g.zone, half = (i) => ({ x: z.x + (z.w / 2) * i, y: z.y, w: z.w / 2, h: z.h });
    const fives = Math.max(T.a, T.b) > 10;
    T.plates = [cakePlate(T.cakesA, inset(half(0), 0.03), fives), cakePlate(T.cakesB, inset(half(1), 0.03), fives)];
    // both plates' cakes the same size, so neither looks bigger
    const s = Math.min(...[...T.cakesA, ...T.cakesB].map((it) => it.size));
    [...T.cakesA, ...T.cakesB].forEach((it) => sizeItem(it, s));
    const gu = G.guests[1] || G.guests[0];
    T.thinker = gu;
    const seat = seatsOf(g, G.guests.length)[G.guests.indexOf(gu)];
    const bw = clamp(seat.size * 0.85, 70, 130);
    E.bubble.style.width = bw + 'px';
    E.bubble.style.left = Math.round(Math.min(g.W - bw - 8, seat.x + seat.size * 0.18)) + 'px';
    E.bubble.style.top = Math.round(Math.max(4, seat.gy - seat.size - bw * 0.42)) + 'px';
    E.bubble.innerHTML = BUBBLE(T.more);
    E.bubble.dataset.more = T.more ? '1' : '0';
    E.bubble.hidden = !!T.done;
    if (T.shown) labels(T);
  },
  furniture(c, T) { T.plates.forEach((p) => plateAround(c, p)); },
  touchable: (T) => !T.done,
  tap(T, it) { this.answer(T, it.side); },
  tapAt(T, pt) { T.plates.forEach((p, i) => { if (pt.x > p.x && pt.x < p.x + p.w && pt.y > p.y && pt.y < p.y + p.h) this.answer(T, i); }); },
  answer(T, side) {
    if (T.done) return;
    const want = (T.a > T.b) === T.more ? 0 : 1;
    if (side !== want) {
      sfx.oops();
      (side ? T.cakesB : T.cakesA).forEach((it) => wiggle(it.el, it.el.style.transform));
      if (!T.shown) { T.shown = true; later(() => labels(T), 400); }
      return;
    }
    T.done = true;
    const mine = side ? T.cakesB : T.cakesA, gu = T.thinker;
    E.bubble.hidden = true;
    T.shown = true;
    labels(T);
    sfx.match();
    // the plate goes to the guest who wanted it
    mine.forEach((it, i) => later(() => {
      it.hx = gu.x + (Math.random() - 0.5) * 30;
      it.hy = G.geo.tableTop + G.geo.ts * 0.4;
      settle(it, true);
      later(() => { it.el.style.opacity = '0'; }, 400);
    }, i * 50));
    later(() => { sfx.teaNom(); hop(gu.el, gu.base, 1.08); }, 450 + mine.length * 50);
    const [x, y] = side ? [T.b, T.a] : [T.a, T.b];
    finish(T, words(T.more ? SAY.isMore : SAY.isFewer, { a: x, b: y }), [gu.x + E.stage.getBoundingClientRect().left, gu.y - 40 + E.stage.getBoundingClientRect().top], 1200);
  },
  hint(T) {
    if (!T.shown) { T.shown = true; labels(T); }
    if (!REDUCED) E.bubble.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 500 });
    say(T.say);
  },
};
// How many on each plate, under the plates.
function labels(T) {
  T.labels = T.labels || [0, 1].map(() => { const d = document.createElement('div'); d.className = 'tp-label'; E.stage.append(d); return d; });
  [T.a, T.b].forEach((v, i) => {
    const d = T.labels[i], p = T.plates[i], w = clamp(p.w * 0.36, 80, 150);
    d.innerHTML = `<span class="tp-num">${v}</span>${frameSVG(v, capOf(Math.max(T.a, T.b)))}`;
    d.style.width = w + 'px';
    d.style.fontSize = Math.round(w * 0.3) + 'px';
    d.style.left = Math.round(p.x + p.w / 2 - w / 2) + 'px';
    d.style.top = Math.round(p.y + p.h - Math.min(p.h * 0.2, 40)) + 'px';
  });
}

// Fill a tray of five, ten or twenty from a plate of cakes; the voice counts on from the cakes already there.
TASKS.tray = {
  start(T) {
    T.cap = G.level === 5 ? 5 : G.level === 10 ? 10 : 20;
    T.pre = G.level === 5 ? rand(1, 2) : G.level === 10 ? rand(3, 7) : rand(10, 15);
    T.guests = pickGuests(G.level === 5 ? 3 : 4);
    const look = rand(0, CAKES.length - 1), more = T.cap - T.pre + (G.level === 5 ? 0 : rand(1, 2));
    T.cells = new Array(T.cap).fill(null);
    for (let i = 0; i < T.pre; i++) { const it = addItem('cake', look, { cell: i }); it.el.dataset.placed = '1'; T.cells[i] = it; }
    T.loose = Array.from({ length: more }, (_, i) => addItem('cake', look, { slot: i }));
    T.say = SAY.tray;
  },
  layout(T, g) {
    const L = split(g.zone, 0.34), rows = T.cap / 5, gap = rows > 2 ? 0.35 : 0;
    const area = inset(L.main, 0.04), cell = Math.min(area.w / 5.5, area.h / (rows + gap + 0.5), 120);
    const w = cell * 5.4, h = cell * (rows + gap + 0.4), x = area.x + (area.w - w) / 2, y = area.y + (area.h - h) / 2;
    T.tray = { x, y, w, h, cell, cells: T.cells.map((_, k) => { const r = (k / 5) | 0; return { x: x + cell * (0.7 + (k % 5)), y: y + cell * (0.7 + r + (r >= 2 ? gap : 0)) }; }) };
    T.cells.forEach((it, k) => { if (it) { sizeItem(it, cell * 0.84); it.hx = T.tray.cells[k].x; it.hy = T.tray.cells[k].y; } });
    const src = L.side, left = T.loose.filter((it) => it.cell === undefined);
    const badgeBox = L.wide ? { ...src, h: src.h * 0.36 } : { ...src, w: src.w * 0.3 };
    const plateBox = L.wide ? { ...src, y: src.y + src.h * 0.36, h: src.h * 0.64 } : { ...src, x: src.x + src.w * 0.3, w: src.w * 0.7 };
    T.plate = cakePlate(left, plateBox, false);
    left.forEach((it) => sizeItem(it, Math.min(it.size, cell * 0.84)));
    showBadge(T.cells.filter(Boolean).length, T.cap, badgeBox);
  },
  furniture(c, T) { drawTray(c, T.tray); plateAround(c, T.plate); },
  touchable: (T, it) => it.cell === undefined && !T.done,
  tap(T, it) { const i = T.cells.indexOf(null); if (i >= 0) this.put(T, it, i); },
  drop(T, it, pt) {
    const t = T.tray;
    if (pt.x < t.x - t.cell || pt.x > t.x + t.w + t.cell || pt.y < t.y - t.cell || pt.y > t.y + t.h + t.cell) return false;
    let best = -1, bd = Infinity;
    t.cells.forEach((p, k) => { const d = Math.hypot(pt.x - p.x, pt.y - p.y); if (!T.cells[k] && d < bd) { bd = d; best = k; } });
    if (best < 0) return false;
    this.put(T, it, best);
    return true;
  },
  put(T, it, k) {
    T.cells[k] = it;
    it.cell = k;
    it.el.dataset.placed = '1';
    const n = T.cells.filter(Boolean).length;
    relayout(true);
    sfx.teaCount(n);
    say(num(n));
    later(() => { setTag(it, n); bumpBadge(); }, 380);
    later(() => dropTag(it), 1500);
    if (n === T.cap) later(() => finish(T, words(SAY.trayDone, { n: T.cap }), mid(E.badge)), 800);
  },
  hint(T) {
    const k = T.cells.indexOf(null), it = T.loose.find((c) => c.cell === undefined);
    if (k < 0 || !it) return;
    const p = T.tray.cells[k];
    ring(p.x, p.y, T.tray.cell * 0.55);
    showHand({ x: it.x, y: it.y }, p, it);
  },
  begin(T) { say(words({ en: '{n} cakes. ' + SAY.tray.en, pt: '{n} bolos. ' + SAY.tray.pt }, { n: T.pre })); },
};

// Make five from two colours: pink and yellow cakes on two plates, five places on a tray.
TASKS.make5 = {
  start(T) {
    T.guests = pickGuests(3);
    T.cells = new Array(5).fill(null);
    T.pink = Array.from({ length: 5 }, () => addItem('cake', PINK));
    T.yellow = Array.from({ length: 5 }, () => addItem('cake', YELLOW));
    T.say = SAY.make5;
  },
  layout(T, g) {
    const L = split(g.zone, 0.42), area = inset(L.main, 0.05), cell = Math.min(area.w / 5.6, area.h / 1.6, 130);
    const w = cell * 5.4, h = cell * 1.4, x = area.x + (area.w - w) / 2, y = area.y + (area.h - h) / 2;
    T.tray = { x, y, w, h, cell, cells: T.cells.map((_, k) => ({ x: x + cell * (0.7 + k), y: y + cell * 0.7 })) };
    T.cells.forEach((it, k) => { if (it) { sizeItem(it, cell * 0.84); it.hx = T.tray.cells[k].x; it.hy = T.tray.cells[k].y; } });
    const s = L.side, half = (i) => (L.wide ? { x: s.x, y: s.y + (s.h / 2) * i, w: s.w, h: s.h / 2 } : { x: s.x + (s.w / 2) * i, y: s.y, w: s.w / 2, h: s.h });
    T.plates = [T.pink, T.yellow].map((list, i) => cakePlate(list.filter((it) => it.cell === undefined), inset(half(i), 0.04), false));
    [...T.pink, ...T.yellow].forEach((it) => { if (it.cell === undefined) sizeItem(it, Math.min(it.size, cell * 0.84)); });
    if (T.sum) showSum(T, L.main);
  },
  furniture(c, T) { drawTray(c, T.tray); T.plates.forEach((p) => plateAround(c, p)); },
  touchable: (T, it) => it.cell === undefined && !T.done,
  tap(T, it) { const i = T.cells.indexOf(null); if (i >= 0) this.put(T, it, i); },
  drop: (T, it, pt) => TASKS.tray.drop.call(TASKS.make5, T, it, pt),
  put(T, it, k) {
    T.cells[k] = it;
    it.cell = k;
    it.el.dataset.placed = '1';
    const n = T.cells.filter(Boolean).length;
    relayout(true);
    sfx.teaCount(n);
    say(num(n));
    if (n === 5) {
      const a = T.cells.filter((c) => c.look === PINK).length;
      T.sum = { a, b: 5 - a };
      later(() => { relayout(false); finish(T, words(SAY.make5Done, { a, b: 5 - a }), mid(E.sum)); }, 700);
    }
  },
  hint(T) {
    const k = T.cells.indexOf(null), it = [...T.pink, ...T.yellow].find((c) => c.cell === undefined);
    if (k < 0 || !it) return;
    ring(T.tray.cells[k].x, T.tray.cells[k].y, T.tray.cell * 0.55);
    showHand({ x: it.x, y: it.y }, T.tray.cells[k], it);
  },
};
function showSum(T, box) {
  const s = E.sum, { a, b } = T.sum, c = T.sum.c ?? a + b;
  s.innerHTML = T.sum.html || `<span style="color:#E0609C">${a}</span><span>+</span><span style="color:#D9A400">${b}</span><span>=</span><span>${c}</span>`;
  const w = clamp(box.w * 0.6, 180, 360);
  s.style.width = w + 'px';
  s.style.fontSize = Math.round(w * 0.16) + 'px';
  s.style.left = Math.round(box.x + box.w / 2 - w / 2) + 'px';
  s.style.top = Math.round(T.tray ? T.tray.y + T.tray.h + 8 : box.y + box.h / 2) + 'px';
  s.hidden = false;
}

// Two more guests ring the bell: how many friends at the table now?
TASKS.arrive = {
  start(T) {
    T.a = rand(3, 5);
    T.b = 2;
    T.guests = pickGuests(T.a);
    T.newcomers = shuffle(ANIMALS.filter((id) => !T.guests.includes(id))).slice(0, T.b);
    T.cups = T.guests.map((_, i) => addItem('cup', i % CUPS.length, { seat: i }));
    T.cups.forEach((it) => { it.el.dataset.placed = '1'; });
    makeCards(T, choices(T.a + T.b, 3, 9), numberFace(false));
    T.cards.forEach((b) => { b.hidden = true; });
    T.sum = { a: T.a, b: T.b, c: '?' };
    T.say = null;
    later(() => {
      sfx.teaBell();
      later(() => {
        T.all = [...T.guests, ...T.newcomers];
        setGuests(T.all);
        T.cups.forEach((it, i) => { it.seat = i; });
        T.cards.forEach((b) => { b.hidden = false; });
        relayout(true);
        T.say = words(SAY.arrive, { b: T.b });
        say(T.say);
        armHint();
      }, 700);
    }, 1400);
  },
  layout(T, g) {
    const n = G.guests.length, seats = seatsOf(g, n), cup = Math.min(seats[0].w * 0.6, g.ts * 0.9, 110);
    T.seats = seats;
    T.cups.forEach((it) => { sizeItem(it, cup); it.hx = seats[it.seat].x; it.hy = seats[it.seat].py - cup * 0.08; });
    const L = split(g.zone, 0.45);
    layoutCards(T, L.side);
    const box = L.main, s = E.sum;
    showSum(T, { ...box, y: box.y + box.h / 2 - 40 });
    s.style.top = Math.round(box.y + box.h / 2 - s.offsetHeight / 2) + 'px';
  },
  furniture(c, T, g) {
    T.seats.forEach((s) => drawPlate(c, s.x, s.py + g.ts * 0.22, Math.min(s.w * 0.4, g.ts * 0.62), Math.min(s.w * 0.4, g.ts * 0.62) * 0.34, '#FFFFFF', '#FFE3EE'));
  },
  touchable: () => false,
  answer(T, v, b) {
    if (!T.all) return;
    const c = T.a + T.b;
    if (v === c) {
      b.classList.add('yes');
      T.cards.forEach((x) => { if (x !== b) x.classList.add('no'); });
      T.sum.c = c;
      sfx.match();
      // cups for the newcomers
      for (let i = T.a; i < c; i++) {
        const it = addItem('cup', (i + 2) % CUPS.length, { seat: i });
        T.cups.push(it);
      }
      relayout(true);
      T.cups.slice(T.a).forEach((it) => { if (!REDUCED) it.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); });
      sparkle(...mid(b), SPARKS, 10, b.offsetWidth * 0.7);
      finish(T, words(SAY.arriveDone, { a: T.a, b: T.b, c }), mid(E.sum));
      return;
    }
    sfx.oops();
    wiggle(b);
    b.classList.add('no');
    later(() => this.hint(T), 500);
  },
  hint(T) {
    if (!T.all || T.along) return;
    T.along = true;
    const step = settings.sound ? 650 : 420;
    G.guests.forEach((gu, i) => later(() => {
      hop(gu.el, gu.base, 1.06);
      sfx.teaCount(i + 1);
      say(num(i + 1));
      if (i === G.guests.length - 1) later(() => { T.along = false; T.cards.forEach((x) => x.classList.remove('no')); }, 300);
    }, 300 + i * step));
  },
};

// Share the cakes fairly: each guest has a plate on the counter in front of them; a tap on a plate gives it a cake.
TASKS.share = {
  start(T) {
    const first = !G.shared;
    G.shared = true;
    [T.n, T.g] = first ? [6, 3] : pickOne([[6, 3], [8, 2], [9, 3], [8, 4], [10, 2], [12, 3], [6, 2]]);
    T.guests = pickGuests(T.g);
    T.cakes = Array.from({ length: T.n }, (_, i) => addItem('cake', i % 2 ? 1 : 2, { at: -1 }));
    T.say = SAY.share;
  },
  layout(T, g) {
    const seats = seatsOf(g, T.g), z = g.zone, lh = clamp(z.h * 0.14, 48, 86), top = { x: z.x, y: z.y, w: z.w, h: z.h * 0.52 - lh }, low = { x: z.x, y: z.y + z.h * 0.52, w: z.w, h: z.h * 0.48 };
    T.small = seats.map((s) => { const b = inset({ x: s.x - s.w / 2, y: top.y, w: s.w, h: top.h }, 0.05); return fit(b, clamp(b.w / b.h, 1.2, 1.6)); });
    T.lh = lh;
    const most = Math.ceil(T.n / T.g) + 2, cols = most <= 4 ? 2 : 3, rows = Math.ceil(most / cols);
    const cell = Math.min(...T.small.map((p) => Math.min((p.w * 0.68) / cols, (p.h * 0.62) / rows)));
    const big = T.cakes.filter((it) => it.at < 0);
    T.big = fit(inset(low, 0.04), 2);
    const bs = spots(T.n, { x: T.big.x + T.big.w * 0.17, y: T.big.y + T.big.h * 0.16, w: T.big.w * 0.66, h: T.big.h * 0.62 }, false);
    const s = Math.min(cell * 0.98, 110), sb = Math.min(bs.cell * 0.95, 110);
    big.forEach((it, i) => { sizeItem(it, sb); it.hx = bs.pts[i].x; it.hy = bs.pts[i].y; });
    T.small.forEach((p, gi) => {
      const mine = T.cakes.filter((it) => it.at === gi), sp = spots(Math.max(1, mine.length), { x: p.x + p.w * 0.17, y: p.y + p.h * 0.18, w: p.w * 0.66, h: p.h * 0.6 }, false);
      mine.forEach((it, i) => { sizeItem(it, Math.min(s, sp.cell * 0.98)); it.hx = sp.pts[i].x; it.hy = sp.pts[i].y; });
    });
    shareLabels(T);
  },
  furniture(c, T) { T.small.forEach((p) => plateAround(c, p)); plateAround(c, T.big); },
  touchable: (T) => !T.done,
  tap(T, it) { if (it.at >= 0) this.move(T, it, -1); else { hop(it.el, it.el.style.transform); sfx.tap(); } },
  tapAt(T, pt) {
    T.small.forEach((p, gi) => {
      if (pt.x < p.x || pt.x > p.x + p.w || pt.y < p.y || pt.y > p.y + p.h) return;
      const it = T.cakes.find((c) => c.at < 0);
      if (it) this.move(T, it, gi); else sfx.tap();
    });
  },
  drop(T, it, pt) {
    let best = null, bd = Infinity;
    [...T.small.map((p, gi) => [p, gi]), [T.big, -1]].forEach(([p, gi]) => {
      const d = Math.hypot(pt.x - (p.x + p.w / 2), pt.y - (p.y + p.h / 2)) / Math.max(p.w, p.h);
      if (d < bd) { bd = d; best = gi; }
    });
    if (best === null || bd > 0.9) return false;
    if (best === it.at) return false;
    this.move(T, it, best);
    return true;
  },
  move(T, it, gi) {
    it.at = gi;
    it.el.dataset.at = gi;
    relayout(true);
    const counts = T.small.map((_, k) => T.cakes.filter((c) => c.at === k).length);
    if (gi >= 0) { sfx.teaCount(counts[gi]); say(num(counts[gi])); later(() => { const gu = G.guests[gi]; if (gu) hop(gu.el, gu.base, 1.04); }, 380); } else sfx.drop();
    if (T.cakes.some((c) => c.at < 0)) return;
    if (counts.every((n) => n === counts[0])) {
      T.done = true;
      later(() => finish(T, words(SAY.shareDone, { n: counts[0] }), mid(T.labels[0])), 600);
    } else later(() => { if (!T.done) { sfx.miss(); say(SAY.unfair); const gi2 = counts.indexOf(Math.max(...counts)); T.cakes.filter((c) => c.at === gi2).forEach((c) => wiggle(c.el, c.el.style.transform)); } }, 600);
  },
  hint(T) {
    const left = T.cakes.find((c) => c.at < 0), counts = T.small.map((_, k) => T.cakes.filter((c) => c.at === k).length);
    const lo = counts.indexOf(Math.min(...counts)), hi = counts.indexOf(Math.max(...counts));
    const from = left || T.cakes.find((c) => c.at === hi), p = T.small[lo];
    if (!from || (!left && lo === hi)) return;
    showHand({ x: from.x, y: from.y }, { x: p.x + p.w / 2, y: p.y + p.h / 2 }, from);
  },
};
function shareLabels(T) {
  T.labels = T.labels || T.small.map((_, gi) => { const d = document.createElement('div'); d.className = 'tp-label small'; d.dataset.gi = gi; E.stage.append(d); return d; });
  T.small.forEach((p, gi) => {
    const n = T.cakes.filter((c) => c.at === gi).length, d = T.labels[gi], h = T.lh - 6, w = Math.round(h * 1.9);
    d.innerHTML = `<span class="tp-num">${n}</span>${frameSVG(n, capOf(Math.ceil(T.n / T.g) + 2))}`;
    d.classList.add('row');
    d.style.width = w + 'px';
    d.style.height = h + 'px';
    d.style.fontSize = Math.round(h * 0.62) + 'px';
    d.style.left = Math.round(p.x + p.w / 2 - w / 2) + 'px';
    d.style.top = Math.round(p.y + p.h + 4) + 'px';
  });
}

/* ---------- hints: a ring where to go, and a hand that shows how ---------- */
function ring(x, y, r) {
  const el = document.createElement('span');
  el.className = 'tp-ring';
  el.style.width = el.style.height = Math.round(r * 2) + 'px';
  el.style.left = Math.round(x - r) + 'px';
  el.style.top = Math.round(y - r) + 'px';
  E.stage.append(el);
  later(() => el.remove(), 3600);
  if (G.task) (G.task.rings ||= []).push(el);
}
// The hand: a tap at from, or a drag from from to to, carrying a see-through copy of a thing.
function showHand(from, to, thing) {
  const h = E.hand;
  h.getAnimations().forEach((a) => a.cancel());
  const ghost = h.querySelector('canvas');
  if (thing && to) {
    drawThing(ghost, thing.kind, thing.look, thing.size);
    ghost.style.left = -thing.size / 2 + 'px';
    ghost.style.top = -thing.size / 2 + 'px';
    ghost.hidden = false;
  } else ghost.hidden = true;
  const p = (q) => `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
  h.hidden = false;
  if (REDUCED) { h.style.transform = p(to || from); h.style.opacity = '1'; later(() => { h.hidden = true; }, 1600); return; }
  const frames = to
    ? [{ transform: `${p(from)} scale(1.1)`, opacity: 0 }, { transform: `${p(from)} scale(1.1)`, opacity: 1, offset: 0.15 }, { transform: `${p(from)} scale(.95)`, opacity: 1, offset: 0.25 },
      { transform: `${p(to)} scale(.95)`, opacity: 1, offset: 0.75 }, { transform: `${p(to)} scale(1.1)`, opacity: 1, offset: 0.85 }, { transform: `${p(to)} scale(1.1)`, opacity: 0 }]
    : [{ transform: `${p(from)} scale(1.1)`, opacity: 0 }, { transform: `${p(from)} scale(1.1)`, opacity: 1, offset: 0.25 }, { transform: `${p(from)} scale(.9)`, opacity: 1, offset: 0.45 },
      { transform: `${p(from)} scale(1.1)`, opacity: 1, offset: 0.65 }, { transform: `${p(from)} scale(.9)`, opacity: 1, offset: 0.8 }, { transform: `${p(from)} scale(1.1)`, opacity: 0 }];
  const a = h.animate(frames, { duration: to ? 2000 : 1500, easing: 'ease-in-out' });
  a.onfinish = () => { h.hidden = true; };
}
function hideHand() { E.hand.getAnimations().forEach((a) => a.cancel()); E.hand.hidden = true; }
// Nothing done for a while: a hint, then a longer wait before the next one, and no more than three.
function armHint() {
  if (!G) return;
  clearTimeout(G.hintT);
  if (G.hints >= 3 || !G.task || G.task.done || G.over) return;
  G.hintT = setTimeout(() => {
    if (!G || !G.task || G.task.done || G.away || G.drag) return;
    G.hints++;
    const T = G.task;
    TASKS[T.kind].hint(T);
    if (G.hints === 1 && T.say && T.kind !== 'compare') say(T.say);   // the first hint says the job again too
    armHint();
  }, G.hints ? 18000 : 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

/* ---------- timers that stop when she leaves, and start again when she comes back ---------- */
function later(fn, ms) {
  const g = G;
  if (!g) return null;
  const t = { fn: () => { g.timers.delete(t); if (G === g && !g.away) fn(); }, id: 0 };
  t.id = setTimeout(t.fn, ms);
  g.timers.add(t);
  return t;
}

/* ---------- the party: jobs one after another, bunting flags for the jobs done ---------- */
function newParty(level, step = 0) {
  clearParty();
  G = { level, plan: PLANS[level], step, task: null, guests: [], items: [], timers: new Set(), drag: null, hintT: 0, hints: 0, over: false, away: false, shared: false, geo: null };
  saved.set('party', { level, step, over: false });
  renderLevels();
  E.done.hide();
  makeFlags();
  startTask(step, true);
}
function clearParty() {
  if (!G) return;
  G.timers.forEach((t) => clearTimeout(t.id));
  clearTimeout(G.hintT);
  clearTask();
  G.guests.forEach((g) => g.el.remove());
  G.guests = [];
  G = null;
}
function clearTask() {
  const T = G.task;
  G.drag = null;
  hideHand();
  E.badge.hidden = true;
  E.sum.hidden = true;
  E.bubble.hidden = true;
  G.items.forEach((it) => { it.cv.width = it.cv.height = 0; it.el.remove(); });
  G.items = [];
  if (T) {
    (T.cards || []).forEach((b) => b.remove());
    (T.labels || []).forEach((d) => d.remove());
    (T.rings || []).forEach((d) => d.remove());
  }
  G.task = null;
}
function makeFlags() {
  E.flags.textContent = '';
  G.plan.forEach((_, i) => {
    const f = document.createElement('span');
    f.className = 'tp-flag';
    f.style.setProperty('--c', FLAGS[i % FLAGS.length]);
    f.innerHTML = `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M3 2h34L20 44z" fill="var(--c)" stroke="${LINE_C}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path class="tp-star" d="M20 9l3 6.4 7 .9-5.1 4.8 1.3 6.9L20 24.6l-6.2 3.4 1.3-6.9L10 16.3l7-.9z" fill="#FFFFFF" stroke="${LINE_C}" stroke-width="2" stroke-linejoin="round"/></svg>`;
    E.flags.append(f);
  });
  markFlags();
}
function markFlags() {
  [...E.flags.children].forEach((f, i) => {
    f.classList.toggle('won', i < G.step || (i === G.step && G.task && G.task.done) || G.over);
    f.classList.toggle('now', i === G.step && !G.over);
  });
}
function placeFlags(g) {
  const n = G.plan.length, w = clamp(g.bh * 0.62, 26, 42);
  [...E.flags.children].forEach((f, i) => {
    const t = 0.12 + (0.76 * (i + 0.5)) / n, p = g.rope(t);
    f.style.width = w + 'px';
    f.style.left = Math.round(p.x - w / 2) + 'px';
    f.style.top = Math.round(p.y - 3) + 'px';
  });
}
function startTask(i, arriving) {
  if (!G) return;
  clearTask();
  G.step = i;
  G.hints = 0;
  saved.set('party', { level: G.level, step: i, over: false });
  const kind = G.plan[i], T = { kind, done: false };
  G.task = T;
  E.stage.dataset.job = kind;
  E.stage.dataset.step = i;
  TASKS[kind].start(T);
  setGuests(T.guests);
  markFlags();
  relayout(true);
  const go = () => {
    if (G && G.task === T && !T.done) {
      if (TASKS[kind].begin) TASKS[kind].begin(T); else if (T.say) say(T.say);
    }
  };
  later(go, arriving ? 1100 : 600);
  // the first job of each kind shows how it is done
  if (!G.seen) G.seen = new Set();
  if (!G.seen.has(kind) && TASKS[kind].hint && kind !== 'arrive' && kind !== 'compare') {
    G.seen.add(kind);
    later(() => { if (G && G.task === T && !T.done && !G.drag) TASKS[kind].hint(T); }, arriving ? 2600 : 2000);
  }
  armHint();
}
// A job done: the voice says what she did, a star goes on its flag, the guests cheer, and on to the next one.
function finish(T, words, spot, wait = 900) {
  if (!G || G.task !== T) return;
  T.done = true;
  clearTimeout(G.hintT);
  hideHand();
  say(words);
  cheer();
  later(() => {
    markFlags();
    sfx.chime();
    const f = E.flags.children[G.step];
    if (f) sparkle(...mid(f), SPARKS, 8, 36);
    if (spot) sparkle(spot[0], spot[1], SPARKS, 10, 70);
  }, 200);
  later(() => {
    if (G.step + 1 < G.plan.length) startTask(G.step + 1, false);
    else partyOver();
  }, wait + 2200);
}
function partyOver() {
  G.over = true;
  clearTimeout(G.hintT);
  saved.set('party', { level: G.level, step: 0, over: true });
  markFlags();
  E.done.show(SAY.party);
  sfx.fanfare();
  confetti(['#FF8FBF', '#FFD447', '#7FC8F5', '#8FE0B8', '#B98CFF']);
  cheer();
  later(() => say(SAY.party), 400);
}

/* ---------- laying it all out ---------- */
function relayout(fly) {
  if (!G || !E || E.screen.hidden) return;
  const g = measure();
  if (!g) return;
  G.geo = g;
  if (G.drag) dropDrag(false);
  drawRoom(g);
  placeFlags(g);
  placeGuests(g, fly);
  const T = G.task;
  if (T) TASKS[T.kind].layout(T, g);
  drawFront(g);
  G.items.forEach((it) => settle(it, fly && it.flying !== false));
}

/* ---------- touch: drag a cup or a cake, or tap it ---------- */
const stagePt = (e) => { const b = E.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
function itemAt(pt) {
  const T = G.task, K = TASKS[T.kind];
  let best = null, bd = Infinity;
  for (let i = G.items.length - 1; i >= 0; i--) {
    const it = G.items[i];
    if (!K.touchable || !K.touchable(T, it) || it.el.style.opacity === '0') continue;
    const d = Math.hypot(pt.x - it.x, pt.y - it.y) / it.size;
    if (d < 0.5) return it;
    if (d < bd) { bd = d; best = it; }
  }
  return bd < 0.72 ? best : null;
}
function onDown(e) {
  if (!G || !G.task || G.over || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.target.closest('.tp-card')) return;
  if (G.drag) {
    if (!e.isPrimary) return;
    dropDrag(false);  // the first finger of a new touch: the old one's lift got lost
  }
  poke();
  const T = G.task;
  if (T.done || T.locked) return;
  const pt = stagePt(e), it = itemAt(pt);
  if (!it) { if (TASKS[T.kind].tapAt) TASKS[T.kind].tapAt(T, pt); return; }
  e.preventDefault();
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  G.drag = { it, id: e.pointerId, x0: pt.x, y0: pt.y, dx: it.x - pt.x, dy: it.y - pt.y, moved: false };
}
function onMove(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId || !G.task) return;
  const pt = stagePt(e);
  if (!D.moved) {
    if (Math.hypot(pt.x - D.x0, pt.y - D.y0) < 10 || !TASKS[G.task.kind].drop) return;
    D.moved = true;
    D.it.el.getAnimations().forEach((a) => a.cancel());
    D.it.el.classList.add('held');
    hideHand();
    sfx.lift();
  }
  D.it.x = clamp(pt.x + D.dx, 0, G.geo.W);
  D.it.y = clamp(pt.y + D.dy, 0, G.geo.H);
  place(D.it);
}
function onUp(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  if (e.type !== 'pointerup') { dropDrag(false); return; }
  dropDrag(true, stagePt(e));
}
// Let go of what's held: dropped somewhere it fits, tapped, or (lost, cancelled, or nowhere useful) back home.
function dropDrag(real, pt) {
  const D = G.drag, T = G.task;
  G.drag = null;
  D.it.el.classList.remove('held');
  if (!T || T.done) { settle(D.it, true); return; }
  const K = TASKS[T.kind];
  if (real && !D.moved) { K.tap(T, D.it); return; }
  if (real && K.drop && K.drop(T, D.it, pt)) return;
  if (D.moved) { sfx.drop(); settle(D.it, true); }
}

/* ---------- the level buttons ---------- */
function levelIcon(x) {
  const rows = x.n === 5 ? 1 : x.n === 10 ? 2 : 4;
  return gridIcon(5, rows, (r) => (rows === 4 && r >= 2 ? '#FFD447' : '#FF8FBF'));
}
function renderLevels() {
  if (!E) return;
  renderSizes(E.levels, LEVELS, G ? G.level : savedLevel(), levelIcon, (x) => tr(x.label), (n) => {
    saved.set('level', n);
    hush();
    newParty(n);
  });
}

// #tea-party is already the Tea Party colouring picture's address, and the routing tries pictures first. So this
// game lives at #tea-party/ (its own address with nothing after the '/'), and its tile on the games screen points
// there: patched once the tile exists, and a tap on it caught on the way, whichever comes first.
const HOME = 'tea-party/';
const fixTile = () => { const a = document.getElementById('go-tea-party'); if (a && a.getAttribute('href') !== '#' + HOME) a.setAttribute('href', '#' + HOME); };
Promise.resolve().then(fixTile);
setTimeout(fixTile, 0);
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('#go-tea-party');
  if (!a || e.defaultPrevented) return;
  fixTile();
}, true);

addGame({
  id: 'tea-party',
  name: { en: 'Tea Party Count', pt: 'Festa do Chá' },
  tile: {
    color: '#FFE3EC',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M40 30c-6-6 6-10 0-17M54 28c-6-6 6-10 0-17" fill="none" stroke="#9AA6C2" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="52" cy="96" rx="44" ry="11" fill="#fff" ${INKLINE}/>
      <ellipse cx="52" cy="95" rx="28" ry="6" fill="#FFE3EE" stroke="#2A3350" stroke-width="2" opacity=".9"/>
      <circle cx="86" cy="62" r="11" fill="none" stroke="#2A3350" stroke-width="12"/><circle cx="86" cy="62" r="11" fill="none" stroke="#FF9AC8" stroke-width="6"/>
      <path d="M14 40h76c0 26-14 52-38 52S14 66 14 40z" fill="#FF9AC8" ${INKLINE}/>
      <ellipse cx="52" cy="40" rx="38" ry="9" fill="#fff" ${INKLINE}/>
      <ellipse cx="52" cy="41" rx="31" ry="6" fill="#C9814A"/>
      <path d="${heartD(52, 64, 10)}" fill="#EF3E5C" ${INKLINE}/>
      <g transform="translate(78 66) scale(.44)"><path d="M20 56h60l-9 40H29z" fill="#7FC3F0" ${INKLINE.replace('3"', '8"')}/>
      <path d="M12 58c0-12 8-18 12-18-2-10 10-16 16-14 2-10 18-14 24-4 8-2 18 6 14 16 8 2 12 10 10 20z" fill="#FFD447" ${INKLINE.replace('3"', '8"')}/>
      <circle cx="54" cy="16" r="9" fill="#EF3E5C" ${INKLINE.replace('3"', '8"')}/></g>
    </svg>`,
  },
  css: `
    #game-tea-party .play-stage { touch-action: none; }
    #game-tea-party .tp-cv { position: absolute; left: 0; top: 0; pointer-events: none; }
    #game-tea-party .tp-back { z-index: 0; }
    #game-tea-party .tp-flags { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
    #game-tea-party .tp-flag { position: absolute; display: block; transform-origin: 50% 0; }
    #game-tea-party .tp-flag svg { display: block; width: 100%; height: auto; opacity: .45; transition: opacity .3s ease; }
    #game-tea-party .tp-flag .tp-star { opacity: 0; transition: opacity .3s ease; }
    #game-tea-party .tp-flag.won svg { opacity: 1; }
    #game-tea-party .tp-flag.won .tp-star { opacity: 1; }
    #game-tea-party .tp-flag.now svg { opacity: 1; }
    #game-tea-party .tp-flag.now { animation: tp-swing 1.8s ease-in-out infinite; }
    @keyframes tp-swing { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
    #game-tea-party .tp-guest { position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; }
    #game-tea-party .tp-guest canvas { display: block; }
    #game-tea-party .tp-front { z-index: 3; }
    #game-tea-party .tp-ring { position: absolute; z-index: 4; border-radius: 50%; border: 5px solid #FFC83D; pointer-events: none; box-sizing: border-box;
      animation: tp-ping 1.2s ease-out 3 both; }
    @keyframes tp-ping { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(1.3); opacity: 0; } }
    #game-tea-party .tp-item { position: absolute; left: 0; top: 0; z-index: 5; pointer-events: none; transition: opacity .3s ease; }
    #game-tea-party .tp-item canvas { display: block; width: 100%; height: 100%; }
    #game-tea-party .tp-item.held { z-index: 20; filter: drop-shadow(0 10px 8px rgba(30, 41, 68, .35)); }
    #game-tea-party .tp-tag { position: absolute; right: -4%; top: -6%; min-width: 1.6em; height: 1.6em; padding: 0 .3em; box-sizing: border-box;
      display: grid; place-items: center; border-radius: .8em; background: #FFFFFF; color: #2A3350; box-shadow: 0 0 0 3px #2A3350;
      font: 800 16px/1 var(--font-display); }
    #game-tea-party .tp-badge, #game-tea-party .tp-label, #game-tea-party .tp-sum { position: absolute; z-index: 7; pointer-events: none;
      display: flex; flex-direction: column; align-items: center; gap: .1em; padding: .18em .22em .26em; box-sizing: border-box;
      background: #FFFFFF; color: #2A3350; border-radius: 18px; box-shadow: 0 0 0 3px #2A3350, 0 5px 0 rgba(42, 51, 80, .18); }
    #game-tea-party .tp-num { font: 800 1em/1 var(--font-display); }
    #game-tea-party .tp-label.row { flex-direction: row; justify-content: center; gap: .25em; padding: .1em .3em; }
    #game-tea-party .tp-label.row svg { width: auto; height: 70%; flex: 1; min-width: 0; }
    #game-tea-party .tp-badge svg, #game-tea-party .tp-label svg { width: 100%; height: auto; display: block; }
    #game-tea-party .tp-sum { flex-direction: row; justify-content: center; gap: .3em; font: 800 1em/1.1 var(--font-display); padding: .2em .4em; }
    #game-tea-party .tp-card { position: absolute; z-index: 8; appearance: none; border: 0; padding: 10px; margin: 0; box-sizing: border-box; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4%;
      background: #FFFFFF; color: #2A3350; border-radius: 22px; box-shadow: 0 0 0 3px #2A3350, 0 6px 0 rgba(42, 51, 80, .25);
      touch-action: manipulation; transition: scale .12s ease, opacity .3s ease, box-shadow .2s ease; }
    #game-tea-party .tp-card svg { width: 100%; flex: 1; min-height: 0; display: block; }
    #game-tea-party .tp-card:active { scale: .93; }
    #game-tea-party .tp-card.no { opacity: .45; }
    #game-tea-party .tp-card.yes { box-shadow: 0 0 0 3px #2A3350, 0 0 0 9px #FFC83D, 0 6px 0 rgba(42, 51, 80, .25); }
    #game-tea-party .tp-cnum { font: 800 2.7em/1 var(--font-display); }
    #game-tea-party .tp-card .tp-cnum:only-child { font-size: 3.4em; }
    #game-tea-party .tp-bubble { position: absolute; z-index: 6; pointer-events: none; padding: 6px 8px 4px; box-sizing: border-box; background: #FFFFFF;
      border-radius: 50%; box-shadow: 0 0 0 3px #2A3350; transform-origin: 0 100%; }
    #game-tea-party .tp-bubble::before, #game-tea-party .tp-bubble::after { content: ""; position: absolute; border-radius: 50%; background: #FFFFFF; box-shadow: 0 0 0 3px #2A3350; }
    #game-tea-party .tp-bubble::before { width: 14px; height: 14px; left: 4px; bottom: -14px; }
    #game-tea-party .tp-bubble::after { width: 8px; height: 8px; left: -6px; bottom: -26px; }
    #game-tea-party .tp-bubble svg { display: block; width: 100%; height: auto; }
    #game-tea-party .tp-hand { position: absolute; left: 0; top: 0; z-index: 30; width: 0; height: 0; pointer-events: none; }
    #game-tea-party .tp-hand svg { position: absolute; left: -24px; top: -5px; width: 62px; height: 82px; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    #game-tea-party .tp-hand canvas { position: absolute; opacity: .55; }
    @media (max-width: 600px) { #game-tea-party .tools .size { padding: 4px 8px 4px 4px; } }
  `,
  sounds: {
    // a cup set down on its saucer: a little clink, a touch higher each time
    teaClink: (m, t0, n) => { bell(m, t0, 1568 * (1 + (n % 6) * 0.05), 0.06, 0.5); blip(m, t0, { f: 3400, to: 2600, vol: 0.05, dur: 0.05, rise: 0.001 }); },
    // counting: one step up the scale for each number
    teaCount: (m, t0, n) => { mallet(m, t0, penta(Math.max(0, n - 1)) / 2, 0.2, 0.5); bubble(m, t0, penta(Math.max(0, n - 1)), 0.05); },
    // a guest eating cake
    teaNom: (m, t0) => { for (let i = 0; i < 3; i++) hiss(m, t0 + i * 0.12, { filter: 'lowpass', f: 900, to: 380, vol: 0.12, dur: 0.07 }); },
    // the doorbell: ding-dong
    teaBell: (m, t0) => { bell(m, t0, 783.99, 0.1, 0.9); bell(m, t0 + 0.34, 622.25, 0.1, 1.2); },
  },
  build(el) {
    E = el;
    E.back = document.createElement('canvas');
    E.back.className = 'tp-cv tp-back';
    E.front = document.createElement('canvas');
    E.front.className = 'tp-cv tp-front';
    E.flags = document.createElement('div');
    E.flags.className = 'tp-flags';
    E.badge = document.createElement('div');
    E.badge.className = 'tp-badge';
    E.badge.hidden = true;
    E.sum = document.createElement('div');
    E.sum.className = 'tp-sum';
    E.sum.hidden = true;
    E.bubble = document.createElement('div');
    E.bubble.className = 'tp-bubble';
    E.bubble.hidden = true;
    E.hand = document.createElement('div');
    E.hand.className = 'tp-hand';
    E.hand.hidden = true;
    E.hand.innerHTML = `<canvas></canvas>${HAND}`;
    el.stage.append(E.back, E.flags, E.front, E.badge, E.sum, E.bubble, E.hand);
    E.levels = document.createElement('div');
    E.levels.className = 'sizes';
    E.levels.setAttribute('role', 'radiogroup');
    el.tools.append(E.levels);
    E.done = donePanel(el.tray, [{ label: { en: 'New party', pt: 'Nova festa' }, icon: 'reset', primary: true, onClick: () => { if (G) newParty(G.level); } }]);
    onLang(() => { renderLevels(); E.levels.setAttribute('aria-label', tr({ en: 'How many', pt: 'Quantos' })); });
    E.levels.setAttribute('aria-label', tr({ en: 'How many', pt: 'Quantos' }));
    el.stage.addEventListener('pointerdown', onDown);
    el.stage.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, onUp));
  },
  show() {
    if (G) {
      // back mid-party: everything as it was, and anything that was about to happen happens now
      G.away = false;
      const waiting = [...G.timers].map((t) => t.fn);
      G.timers.clear();
      renderLevels();
      relayout(false);
      waiting.forEach((fn) => { const t = { fn: () => { G && G.timers.delete(t); fn(); }, id: 0 }; t.id = setTimeout(t.fn, 300); G.timers.add(t); });
      if (G.over) E.done.show(SAY.party, false);
      armHint();
      return;
    }
    const level = savedLevel(), p = saved.get('party', null);
    const ok = p && typeof p === 'object' && p.level === level && !p.over && Number.isInteger(p.step) && p.step >= 0 && p.step < PLANS[level].length;
    newParty(level, ok ? p.step : 0);
  },
  hide() {
    if (!G) return;
    G.away = true;
    G.timers.forEach((t) => clearTimeout(t.id));
    clearTimeout(G.hintT);
    if (G.drag) dropDrag(false);
    hideHand();
    try { E.stage.getAnimations({ subtree: true }).forEach((a) => { try { a.finish(); } catch (e) { a.cancel(); } }); } catch (e) { /* nothing running */ }
    // hand the big canvases' memory back; they are drawn again on the way back in
    E.back.width = E.back.height = 0;
    E.front.width = E.front.height = 0;
  },
  layout() { relayout(false); },
});
