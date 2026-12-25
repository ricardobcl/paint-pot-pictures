// games/windowsill-garden.js: Windowsill Garden. Pots on a sunny windowsill: each day she can plant one seed, water,
// and do one small job. Plants grow one stage for each day they were watered, and a missed day only pauses them:
// nothing wilts. Blooms are picked into a vase and kept in a pressed-flower book. Level 6 adds crossing flowers for new
// colors, a growth chart, and a neighbour who asks for a flower.
const store = gameStore('windowsill-garden');
let G = null;

/* ---------- days ---------- */
const DAY = 864e5;
// Today, counted in days. Every date the garden keeps comes from here, and it reads the clock through Date.now(), so a
// test can move the clock and see the garden on another day.
function today() { const d = new Date(Date.now()); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
const dayOfMonth = (n) => new Date(n * DAY).getUTCDate();

/* ---------- flowers ---------- */
const KINDS = ['tulip', 'daisy', 'poppy', 'sunflower'];
const BASE = ['red', 'yellow', 'blue', 'white'];
const COLORS = {
  red: '#EF3E5C', yellow: '#FFD447', blue: '#4BA6E6', white: '#FFFFFF', orange: '#FF8A33', purple: '#9A6BEA',
  pink: '#FF8FB1', sky: '#8FD8FF', green: '#8EDC5A', cream: '#FFF1B0',
};
// Crossing two blooms gives seeds of a color between them, as paints mix.
const CROSS = { 'red+yellow': 'orange', 'blue+red': 'purple', 'red+white': 'pink', 'blue+white': 'sky', 'blue+yellow': 'green', 'white+yellow': 'cream' };
const crossOf = (a, b) => CROSS[[a, b].sort().join('+')] || null;
const MAX = 4;  // stages: 0 a seed, 1 a sprout, 2 leaves, 3 a bud, 4 a flower
// One stage for every day before today that the plant was watered: a day without water just waits. Days after today
// (the iPad's clock was wrong then, or is now) don't count, but they stay in what's saved: once the clock is right
// again, so is the garden.
const stageOf = (pl, t) => Math.min(MAX, pl.w.filter((d) => d < t).length);
const plantedOn = (pl, t) => Math.min(pl.p, t);
const POTS = 4;
const TALL = { tulip: 1, daisy: 0.86, poppy: 1.12, sunflower: 1.38 };

const W_ = {
  name: { en: 'Windowsill Garden', pt: 'Jardim à Janela' },
  levels: { 4: { en: 'Plant, water and watch', pt: 'Semear, regar e ver crescer' }, 5: { en: 'Patterns and heights', pt: 'Padrões e alturas' },
    6: { en: 'New colors and a neighbor', pt: 'Cores novas e uma vizinha' } },
  days: [{ en: 'Yesterday', pt: 'Ontem' }, { en: 'Today', pt: 'Hoje' }, { en: 'Tomorrow', pt: 'Amanhã' }],
  hello: { en: 'Hello, garden! Plant a seed and give your plants some water.', pt: 'Olá, jardim! Semeia uma semente e rega as tuas plantas.' },
  choose: { en: 'Pick a flower to plant', pt: 'Escolhe uma flor para semear' },
  planted: { en: 'Water it, and come back tomorrow to see it grow!', pt: 'Rega-a e volta amanhã para a veres crescer!' },
  oneSeed: { en: 'One seed a day. More seeds tomorrow!', pt: 'Uma semente por dia. Amanhã há mais!' },
  grew: { en: 'Look! Your plants grew!', pt: 'Olha! As tuas plantas cresceram!' },
  bloomed: { en: 'A flower! Tap it to pick it.', pt: 'Uma flor! Toca-lhe para a colheres.' },
  picked: { en: 'Into the vase, and into your book!', pt: 'Para a jarra e para o teu livro!' },
  dayDone: { en: 'All done for today. See you tomorrow!', pt: 'Está tudo feito por hoje. Até amanhã!' },
  book: { en: 'My flower book', pt: 'O meu livro de flores' },
  bookEmpty: { en: 'The flowers you pick are pressed and kept here.', pt: 'As flores que colhes ficam guardadas aqui.' },
  chart: { en: 'Growth chart', pt: 'Gráfico de crescimento' },
  close: { en: 'Close', pt: 'Fechar' },
  can: { en: 'Watering can', pt: 'Regador' },
  cat: { en: 'The cat, asleep', pt: 'O gato a dormir' },
  vase: { en: 'Vase', pt: 'Jarra' },
  pot: { en: 'Pot {n}', pt: 'Vaso {n}' },
  job: { ladybug: { en: 'Catch the ladybugs!', pt: 'Apanha as joaninhas!' }, petals: { en: 'Count the petals!', pt: 'Conta as pétalas!' },
    heights: { en: 'Smallest to tallest!', pt: 'Do mais pequeno ao mais alto!' }, pattern: { en: 'Finish the pattern!', pt: 'Completa o padrão!' } },
  howMany: { en: 'How many petals?', pt: 'Quantas pétalas?' },
  thanks: { en: 'Thank you for your help!', pt: 'Obrigado pela ajuda!' },
  bee: { en: 'Tap two flowers of different colors', pt: 'Toca em duas flores de cores diferentes' },
  newColor: { en: 'Seeds of a new color!', pt: 'Sementes de uma cor nova!' },
  ask: { en: 'Bunny would love a flower like this one!', pt: 'A coelhinha gostava de uma flor assim!' },
  gift: { en: 'Thank you! Here are some sunflower seeds.', pt: 'Obrigada! Toma umas sementes de girassol.' },
  thankYou: { en: 'Thank you so much!', pt: 'Muito obrigada!' },
  kinds: { tulip: { en: 'Tulip', pt: 'Túlipa' }, daisy: { en: 'Daisy', pt: 'Margarida' }, poppy: { en: 'Poppy', pt: 'Papoila' }, sunflower: { en: 'Sunflower', pt: 'Girassol' } },
};

/* ---------- saved garden: checked piece by piece, since storage may hold anything ---------- */
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isColor = (c) => typeof c === 'string' && Object.hasOwn(COLORS, c);
const isDay = (v) => Number.isInteger(v) && v > 0 && v < 1e6;
function cleanPlant(p) {
  if (!isObj(p) || !KINDS.includes(p.k) || !isColor(p.c) || !isDay(p.p)) return null;
  const w = Array.isArray(p.w) ? [...new Set(p.w.filter(isDay))].sort((a, b) => a - b).slice(-40) : [];
  return { k: p.k, c: p.c, p: p.p, w };
}
const cleanFlower = (f) => (isObj(f) && KINDS.includes(f.k) && isColor(f.c) ? { k: f.k, c: f.c, d: isDay(f.d) ? f.d : 0 } : null);
// A job she started and closed: its day, level and kind, how far she got (n), and what each job needs to carry on (s).
const isSmall = (v) => Number.isInteger(v) && v >= 0 && v <= 12;
const cleanWip = (w) => (isObj(w) && isDay(w.d) && [4, 5, 6].includes(w.lv) && ['ladybug', 'petals', 'heights', 'pattern'].includes(w.k) && isSmall(w.n)
  && Array.isArray(w.s) && w.s.length <= 12 && w.s.every(isSmall) ? { d: w.d, lv: w.lv, k: w.k, n: w.n, s: w.s.slice() } : null);
function load() {
  const s = store.get('garden', null), o = isObj(s) ? s : {};
  const pots = Array.from({ length: POTS }, (_, i) => cleanPlant(Array.isArray(o.pots) ? o.pots[i] : null));
  const list = (v, n) => (Array.isArray(v) ? v.map(cleanFlower).filter(Boolean).slice(-n) : []);
  return {
    pots,
    planted: isDay(o.planted) ? o.planted : 0,
    job: isDay(o.job) ? o.job : 0,
    wip: cleanWip(o.wip),
    cheer: isDay(o.cheer) ? o.cheer : 0,
    colors: Array.isArray(o.colors) ? [...new Set(o.colors.filter((c) => isColor(c) && !BASE.includes(c)))] : [],
    kinds: Array.isArray(o.kinds) && o.kinds.includes('sunflower') ? ['sunflower'] : [],
    vase: list(o.vase, 5),
    book: list(o.book, 300),
    req: isObj(o.req) && KINDS.includes(o.req.k) && isColor(o.req.c) && isDay(o.req.d) ? { k: o.req.k, c: o.req.c, d: o.req.d } : null,
    reqDone: isDay(o.reqDone) ? o.reqDone : 0,
    seen: Array.from({ length: POTS }, (_, i) => (Array.isArray(o.seen) && Number.isInteger(o.seen[i]) ? o.seen[i] : -1)),
  };
}
const save = () => { if (G && G.g) store.set('garden', G.g); };
const levelOf = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };

/* ---------- drawing: flat colors and dark rounded outlines ---------- */
const INKC = '#2A3350';
const STEM = '#4FB548', LEAF = '#6CCB5F', SOIL = '#7A4E2D', WET = '#5A3820', CLAY = '#E57A4E', CLAY2 = '#F29466';
function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) { c.roundRect(x, y, w, h, r); return; }
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const ink = (c, w) => { c.strokeStyle = INKC; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
const fillInk = (c, col, w) => { c.fillStyle = col; c.fill(); ink(c, w); };
const ell = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); };
const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
const darker = (hex, t) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(v * (1 - t)); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
// A little face: on pots, flower middles and the neighbour.
function face(c, x, y, s, mood) {
  c.fillStyle = INKC;
  if (mood === 'sleep') {
    c.beginPath();
    c.arc(x - s, y, s * 0.45, 0.15 * Math.PI, 0.85 * Math.PI);
    c.moveTo(x + s * 1.45, y);
    c.arc(x + s, y, s * 0.45, 0.15 * Math.PI, 0.85 * Math.PI);
    ink(c, s * 0.32);
  } else { dot(c, x - s, y, s * 0.42); c.fill(); dot(c, x + s, y, s * 0.42); c.fill(); }
  c.beginPath();
  c.arc(x, y + s * 0.5, s * (mood === 'happy' ? 0.7 : 0.5), 0.15 * Math.PI, 0.85 * Math.PI);
  ink(c, s * 0.3);
  if (mood !== 'sleep') { c.fillStyle = 'rgba(255,143,177,.65)'; ell(c, x - s * 1.75, y + s * 0.65, s * 0.5, s * 0.3); c.fill(); ell(c, x + s * 1.75, y + s * 0.65, s * 0.5, s * 0.3); c.fill(); }
}
// A clay pot, its bottom middle at (0, 0), u wide. Soil shows dark once watered today.
function drawPot(c, u, wet, mood) {
  const w = u * 0.035;
  c.beginPath();
  c.moveTo(-0.48 * u, -0.7 * u);
  c.lineTo(0.48 * u, -0.7 * u);
  c.lineTo(0.38 * u, -0.04 * u);
  c.quadraticCurveTo(0.37 * u, 0, 0.32 * u, 0);
  c.lineTo(-0.32 * u, 0);
  c.quadraticCurveTo(-0.37 * u, 0, -0.38 * u, -0.04 * u);
  c.closePath();
  fillInk(c, CLAY, w);
  rr(c, -0.56 * u, -0.86 * u, 1.12 * u, 0.2 * u, 0.06 * u);
  fillInk(c, CLAY2, w);
  ell(c, 0, -0.86 * u, 0.48 * u, 0.07 * u);
  fillInk(c, wet ? WET : SOIL, w * 0.9);
  if (mood) face(c, 0, -0.42 * u, 0.07 * u, mood);
}
// A plant of kind k and color col at stage st, growing from (0, 0) upwards; u is the pot's width. stem, if given,
// sets the stem's height instead.
function drawPlant(c, k, col, st, u, stem) {
  const w = u * 0.03, H = stem || [0, 0.3, 0.68, 1.02, 1.28][st] * u * TALL[k], hex = COLORS[col];
  if (st === 0) {
    ell(c, 0, -0.03 * u, 0.09 * u, 0.06 * u, -0.3);
    fillInk(c, '#C98B4E', w * 0.9);
    c.beginPath();
    c.moveTo(-0.16 * u, 0.0);
    c.quadraticCurveTo(0, -0.07 * u, 0.16 * u, 0);
    ink(c, w * 0.8);
    return;
  }
  const tx = 0, ty = -H;
  // the stem
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(0.04 * u, -H * 0.5, tx, ty);
  c.strokeStyle = INKC;
  c.lineWidth = u * 0.075 + w * 2;
  c.lineCap = 'round';
  c.stroke();
  c.strokeStyle = STEM;
  c.lineWidth = u * 0.075;
  c.stroke();
  // leaves, two by two up the stem
  const leaf = (y, side, s) => {
    c.save();
    c.translate(0.02 * u * side, y);
    c.scale(side, 1);
    c.rotate(-0.55);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(s * 0.5, -s * 0.34, s, 0);
    c.quadraticCurveTo(s * 0.5, s * 0.34, 0, 0);
    fillInk(c, LEAF, w);
    c.restore();
  };
  if (st === 1) { leaf(ty + 0.02 * u, -1, 0.22 * u); leaf(ty + 0.02 * u, 1, 0.22 * u); return; }
  leaf(-H * 0.3, -1, 0.36 * u);
  leaf(-H * 0.42, 1, 0.34 * u);
  if (st === 2) { leaf(ty + 0.03 * u, -1, 0.24 * u); leaf(ty + 0.03 * u, 1, 0.24 * u); return; }
  leaf(-H * 0.62, -1, 0.26 * u);
  c.save();
  c.translate(tx, ty);
  if (st === 3) {
    // a closed bud, its color peeping out of green
    c.beginPath();
    c.moveTo(0, -0.26 * u);
    c.bezierCurveTo(0.17 * u, -0.14 * u, 0.15 * u, 0.04 * u, 0, 0.05 * u);
    c.bezierCurveTo(-0.15 * u, 0.04 * u, -0.17 * u, -0.14 * u, 0, -0.26 * u);
    fillInk(c, hex, w);
    c.beginPath();
    c.moveTo(-0.13 * u, -0.06 * u);
    c.lineTo(-0.05 * u, -0.12 * u);
    c.lineTo(0, -0.03 * u);
    c.lineTo(0.05 * u, -0.12 * u);
    c.lineTo(0.13 * u, -0.06 * u);
    c.quadraticCurveTo(0.1 * u, 0.06 * u, 0, 0.06 * u);
    c.quadraticCurveTo(-0.1 * u, 0.06 * u, -0.13 * u, -0.06 * u);
    fillInk(c, LEAF, w);
  } else drawHead(c, k, col, u, w);
  c.restore();
}
// The flower itself, centered on (0, 0).
function drawHead(c, k, col, u, w) {
  const hex = COLORS[col], R = u * (k === 'sunflower' ? 0.42 : 0.36), mid = col === 'yellow' || col === 'cream' ? '#FF8A33' : '#FFD447';
  if (k === 'tulip') {
    c.beginPath();
    c.moveTo(-R * 0.78, -R * 0.55);
    c.quadraticCurveTo(-R * 0.95, R * 0.75, 0, R * 0.72);
    c.quadraticCurveTo(R * 0.95, R * 0.75, R * 0.78, -R * 0.55);
    c.lineTo(R * 0.42, -R * 0.15);
    c.lineTo(0, -R * 0.85);
    c.lineTo(-R * 0.42, -R * 0.15);
    c.closePath();
    fillInk(c, hex, w);
    c.beginPath();
    c.moveTo(-R * 0.42, -R * 0.15);
    c.quadraticCurveTo(-R * 0.2, R * 0.45, 0, R * 0.55);
    c.quadraticCurveTo(R * 0.2, R * 0.45, R * 0.42, -R * 0.15);
    c.strokeStyle = darker(hex, 0.18);
    c.lineWidth = w * 1.2;
    c.stroke();
    face(c, 0, R * 0.15, R * 0.11, 'happy');
    return;
  }
  const n = k === 'daisy' ? 12 : k === 'sunflower' ? 14 : 5, pr = k === 'poppy' ? R * 0.5 : R * 0.5;
  const petal = (i) => {
    const a = (i / n) * Math.PI * 2;
    c.save();
    c.rotate(a);
    if (k === 'poppy') { dot(c, 0, -R * 0.52, pr); }
    else if (k === 'daisy') { ell(c, 0, -R * 0.6, R * 0.16, R * 0.42); }
    else { c.beginPath(); c.moveTo(-R * 0.2, -R * 0.45); c.quadraticCurveTo(0, -R * 1.25, R * 0.2, -R * 0.45); c.closePath(); }
    c.restore();
  };
  // outline every petal, then fill them all, so only the outer edge is inked
  c.strokeStyle = INKC;
  c.lineWidth = w * 2;
  for (let i = 0; i < n; i++) { petal(i); c.stroke(); }
  c.fillStyle = hex;
  for (let i = 0; i < n; i++) { petal(i); c.fill(); }
  if (k !== 'poppy') {
    c.strokeStyle = darker(hex, 0.12);
    c.lineWidth = w * 0.7;
    for (let i = 0; i < n; i++) { petal(i); c.stroke(); }
  }
  const cr = k === 'sunflower' ? R * 0.5 : k === 'daisy' ? R * 0.34 : R * 0.36;
  dot(c, 0, 0, cr);
  fillInk(c, k === 'sunflower' ? '#8A5A2B' : mid, w);
  face(c, 0, -cr * 0.08, cr * 0.22, 'happy');
}
// A flower pressed flat in the book: its head and stem, a little faded, held by a strip of tape.
function drawPressed(c, f, s, tilt) {
  c.save();
  c.rotate(tilt);
  c.globalAlpha = 0.92;
  c.beginPath();
  c.moveTo(0, 0.05 * s);
  c.quadraticCurveTo(0.05 * s, 0.4 * s, 0, 0.62 * s);
  c.strokeStyle = STEM;
  c.lineWidth = s * 0.05;
  c.lineCap = 'round';
  c.stroke();
  c.save();
  c.translate(0, 0.42 * s);
  c.rotate(-0.6);
  ell(c, 0.1 * s, 0, 0.12 * s, 0.05 * s);
  c.fillStyle = LEAF;
  c.fill();
  c.restore();
  c.translate(0, -0.06 * s);
  c.scale(1, 0.92);
  drawHead(c, f.k, f.c, s * 0.9, s * 0.02);
  c.restore();
  c.save();
  c.rotate(-0.5);
  c.fillStyle = 'rgba(255,255,255,.65)';
  c.fillRect(-0.12 * s, 0.3 * s, 0.24 * s, 0.08 * s);
  c.restore();
}
function drawCan(c, u, tilt) {
  const w = u * 0.035;
  c.save();
  c.rotate(-tilt);
  // spout, then body, handle and rose
  c.beginPath();
  c.moveTo(-0.18 * u, -0.08 * u);
  c.lineTo(-0.62 * u, -0.42 * u);
  c.lineTo(-0.58 * u, -0.48 * u);
  c.lineTo(-0.1 * u, -0.22 * u);
  c.closePath();
  fillInk(c, '#5DB0EA', w);
  rr(c, -0.74 * u, -0.56 * u, 0.2 * u, 0.13 * u, 0.04 * u);
  fillInk(c, '#A9B8D0', w);
  c.beginPath();
  c.moveTo(0.06 * u, -0.38 * u);
  c.quadraticCurveTo(0.2 * u, -0.66 * u, 0.36 * u, -0.38 * u);
  c.strokeStyle = INKC;
  c.lineWidth = u * 0.07 + w * 2;
  c.stroke();
  c.strokeStyle = '#5DB0EA';
  c.lineWidth = u * 0.07;
  c.stroke();
  rr(c, -0.2 * u, -0.42 * u, 0.62 * u, 0.42 * u, 0.1 * u);
  fillInk(c, '#7FC8F8', w);
  c.fillStyle = 'rgba(255,255,255,.45)';
  rr(c, -0.14 * u, -0.36 * u, 0.12 * u, 0.24 * u, 0.06 * u);
  c.fill();
  face(c, 0.12 * u, -0.22 * u, 0.045 * u, 'happy');
  c.restore();
}
function drawVase(c, u, flowers) {
  const w = u * 0.03;
  flowers.forEach((f, i) => {
    const n = flowers.length, a = (i - (n - 1) / 2) * 0.32;
    c.save();
    c.translate(0, -0.45 * u);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -0.62 * u);
    c.strokeStyle = INKC;
    c.lineWidth = u * 0.05 + w * 2;
    c.stroke();
    c.strokeStyle = STEM;
    c.lineWidth = u * 0.05;
    c.stroke();
    c.translate(0, -0.66 * u - (i % 2) * 0.1 * u);
    c.rotate(-a * 0.6);
    drawHead(c, f.k, f.c, u * 0.62, w * 0.8);
    c.restore();
  });
  c.beginPath();
  c.moveTo(-0.24 * u, -0.62 * u);
  c.quadraticCurveTo(-0.3 * u, -0.4 * u, -0.34 * u, -0.22 * u);
  c.quadraticCurveTo(-0.38 * u, 0, -0.18 * u, 0);
  c.lineTo(0.18 * u, 0);
  c.quadraticCurveTo(0.38 * u, 0, 0.34 * u, -0.22 * u);
  c.quadraticCurveTo(0.3 * u, -0.4 * u, 0.24 * u, -0.62 * u);
  c.closePath();
  c.fillStyle = 'rgba(190,232,255,.78)';
  c.fill();
  ink(c, w);
  c.beginPath();
  c.moveTo(-0.3 * u, -0.3 * u);
  c.quadraticCurveTo(0, -0.26 * u, 0.3 * u, -0.3 * u);
  c.strokeStyle = 'rgba(75,166,230,.6)';
  c.lineWidth = w;
  c.stroke();
  ell(c, 0, -0.62 * u, 0.24 * u, 0.05 * u);
  c.strokeStyle = INKC;
  c.lineWidth = w;
  c.stroke();
}
function drawLadybug(c, x, y, s, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const w = s * 0.08;
  dot(c, 0, -0.55 * s, 0.32 * s);
  fillInk(c, INKC, w);
  ell(c, 0, 0.05 * s, 0.58 * s, 0.66 * s);
  fillInk(c, '#EF3E5C', w);
  c.beginPath();
  c.moveTo(0, -0.6 * s);
  c.lineTo(0, 0.7 * s);
  ink(c, w);
  c.fillStyle = INKC;
  [[-0.28, -0.15], [0.28, -0.15], [-0.3, 0.32], [0.3, 0.32]].forEach(([dx, dy]) => { dot(c, dx * s, dy * s, 0.12 * s); c.fill(); });
  c.fillStyle = '#FFFFFF';
  dot(c, -0.12 * s, -0.62 * s, 0.07 * s); c.fill();
  dot(c, 0.12 * s, -0.62 * s, 0.07 * s); c.fill();
  c.restore();
}
function drawBee(c, s) {
  const w = s * 0.07;
  ell(c, -0.12 * s, -0.5 * s, 0.22 * s, 0.3 * s, -0.4);
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.fill();
  ink(c, w);
  ell(c, 0.16 * s, -0.5 * s, 0.22 * s, 0.3 * s, 0.4);
  c.fill();
  ink(c, w);
  ell(c, 0, 0, 0.5 * s, 0.36 * s);
  fillInk(c, '#FFD447', w);
  c.save();
  ell(c, 0, 0, 0.5 * s, 0.36 * s);
  c.clip();
  c.fillStyle = INKC;
  c.fillRect(-0.12 * s, -0.4 * s, 0.12 * s, 0.8 * s);
  c.fillRect(0.14 * s, -0.4 * s, 0.1 * s, 0.8 * s);
  c.restore();
  c.fillStyle = INKC;
  dot(c, -0.32 * s, -0.06 * s, 0.05 * s);
  c.fill();
}
// A cat curled up asleep on a cushion: it purrs when she pets it.
function drawCat(c, x, y, s, w) {
  ell(c, x, y - s * 0.12, s * 0.9, s * 0.16);
  fillInk(c, '#9A6BEA', w);
  c.fillStyle = 'rgba(255,255,255,.35)';
  ell(c, x - s * 0.2, y - s * 0.17, s * 0.4, s * 0.05);
  c.fill();
  ell(c, x + s * 0.05, y - s * 0.38, s * 0.55, s * 0.3);
  fillInk(c, '#FFB347', w);
  c.beginPath();
  c.moveTo(x + s * 0.55, y - s * 0.3);
  c.quadraticCurveTo(x + s * 0.85, y - s * 0.32, x + s * 0.7, y - s * 0.12);
  c.strokeStyle = INKC;
  c.lineWidth = s * 0.13 + w * 2;
  c.stroke();
  c.strokeStyle = '#FFB347';
  c.lineWidth = s * 0.13;
  c.stroke();
  const hx = x - s * 0.42, hy = y - s * 0.4;
  c.beginPath();
  c.moveTo(hx - s * 0.22, hy - s * 0.05);
  c.lineTo(hx - s * 0.2, hy - s * 0.33);
  c.lineTo(hx - s * 0.05, hy - s * 0.18);
  c.lineTo(hx + s * 0.08, hy - s * 0.32);
  c.lineTo(hx + s * 0.15, hy - s * 0.04);
  c.closePath();
  fillInk(c, '#FFB347', w);
  ell(c, hx, hy, s * 0.24, s * 0.2);
  fillInk(c, '#FFB347', w);
  c.strokeStyle = 'rgba(200,110,40,.6)';
  c.lineWidth = w;
  [[0.15, -0.55], [0.3, -0.58], [0.45, -0.55]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(x + dx * s - s * 0.1, y + dy * s + s * 0.05); c.lineTo(x + dx * s - s * 0.06, y + dy * s + s * 0.14); c.stroke(); });
  face(c, hx, hy - s * 0.01, s * 0.05, 'sleep');
}
function drawBunny(c, s) {
  const w = s * 0.05;
  ell(c, -0.2 * s, -0.75 * s, 0.12 * s, 0.35 * s, -0.15);
  fillInk(c, '#FFFFFF', w);
  ell(c, 0.2 * s, -0.75 * s, 0.12 * s, 0.35 * s, 0.15);
  fillInk(c, '#FFFFFF', w);
  ell(c, -0.2 * s, -0.72 * s, 0.05 * s, 0.22 * s, -0.15);
  c.fillStyle = '#FFB3C6';
  c.fill();
  ell(c, 0.2 * s, -0.72 * s, 0.05 * s, 0.22 * s, 0.15);
  c.fill();
  ell(c, 0, -0.2 * s, 0.42 * s, 0.36 * s);
  fillInk(c, '#FFFFFF', w);
  face(c, 0, -0.22 * s, 0.07 * s, 'happy');
}
// A little heart on a pot (drawn like the pot, u wide): the neighbour would love the flower growing in it.
function drawWish(c, u) {
  const p = new Path2D('M0 .38C-.5 .06-.38-.38 0-.18 .38-.38 .5 .06 0 .38Z');
  c.save();
  c.translate(0.3 * u, -0.3 * u);
  c.scale(0.36 * u, 0.36 * u);
  c.fillStyle = '#FF6FA0';
  c.fill(p);
  c.strokeStyle = INKC;
  c.lineWidth = 0.1;
  c.lineJoin = 'round';
  c.stroke(p);
  c.restore();
}

// The calendar's days in pictures: yesterday's sun going down, today's sun up and awake, and tomorrow's still asleep
// under the hills on a starry night. Between the days, a moon: one night's sleep.
const INKS = 'stroke="#2A3350" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const sleepy = (y) => `<path d="M11.6 ${y}q1.6 1.5 3.2 0M17.2 ${y}q1.6 1.5 3.2 0" fill="none" ${INKS} stroke-width="1.5"/>`;
const DAY_ICON = [
  `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 8.5l1.6 2.2M16 5.5v2.8M24 8.5l-1.6 2.2" fill="none" ${INKS} stroke-width="1.8"/><path d="M5.5 23a10.5 10.5 0 0 1 21 0Z" fill="#FF9D5C" ${INKS}/>${sleepy(18.5)}<path d="M2.5 23h27" fill="none" ${INKS}/></svg>`,
  `<svg viewBox="0 0 32 32" aria-hidden="true">${Array.from({ length: 8 }, (_, k) => { const a = (k * Math.PI) / 4, p = (r) => `${(16 + r * Math.cos(a)).toFixed(1)} ${(16 + r * Math.sin(a)).toFixed(1)}`; return `<path d="M${p(11)}L${p(14.6)}" fill="none" ${INKS}/>`; }).join('')}<circle cx="16" cy="16" r="8.4" fill="#FFD447" ${INKS}/><circle cx="13.2" cy="15" r="1.3" fill="#2A3350"/><circle cx="18.8" cy="15" r="1.3" fill="#2A3350"/><path d="M13 18.4q3 2.6 6 0" fill="none" ${INKS} stroke-width="1.6"/></svg>`,
  `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M25.5 4.5l.9 1.9 1.9.9-1.9.9-.9 1.9-.9-1.9-1.9-.9 1.9-.9Z" fill="#FFFFFF" ${INKS} stroke-width="1.1"/><path d="M8.5 25a7.5 7.5 0 0 1 15 0Z" fill="#FFF1B0" ${INKS} stroke-dasharray="2.6 2.4"/>${sleepy(21.5)}<path d="M2.5 25h27" fill="none" ${INKS}/></svg>`,
];
const NIGHT_ICON = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="#3E4C7E" ${INKS}/><path d="M17.5 7.5A9 9 0 1 0 23.5 21.5A7.4 7.4 0 0 1 17.5 7.5Z" fill="#FFE27A" ${INKS} stroke-width="1.4"/><path d="M23.5 8.5l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7Z" fill="#FFF7D6"/></svg>`;

/* ---------- sounds ---------- */
const SOUNDS = {
  wgWater: (m, t0) => { hiss(m, t0, { filter: 'lowpass', f: 2400, to: 900, vol: 0.09, dur: 0.6, rise: 0.08 }); for (let i = 0; i < 4; i++) bubble(m, t0 + 0.12 + i * 0.11, penta(3 + (i % 3)), 0.06); },
  wgPlant: (m, t0) => { blip(m, t0, { f: 240, to: 140, vol: 0.2, dur: 0.1, rise: 0.003 }); hiss(m, t0, { filter: 'lowpass', f: 900, vol: 0.06, dur: 0.08 }); bell(m, t0 + 0.12, penta(7), 0.06, 0.8); },
  wgBuzz: (m, t0) => { blip(m, t0, { type: 'sawtooth', f: 210, to: 240, vol: 0.025, dur: 0.5, rise: 0.06 }); blip(m, t0, { type: 'triangle', f: 420, to: 470, vol: 0.03, dur: 0.5, rise: 0.06 }); },
  wgCount: (m, t0, i) => mallet(m, t0, major(i % 14), 0.18, 0.5),
  wgPurr: (m, t0) => { for (let i = 0; i < 4; i++) hiss(m, t0 + i * 0.17, { filter: 'lowpass', f: 260, to: 180, q: 2, vol: 0.12, dur: 0.15, rise: 0.05 }); },
};

/* ---------- the game ---------- */
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_ICON = {
  4: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 26h16l-2 11H14Z" fill="#E57A4E" stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 26V15" stroke="#4FB548" stroke-width="3.4" stroke-linecap="round"/><path d="M20 19c-4-5-8-4-9-2 2 3 6 4 9 2Zm0-1c4-5 8-4 9-2-2 3-6 4-9 2Z" fill="#6CCB5F" stroke="#2A3350" stroke-width="1.8"/><path d="M31 6c-3 5-4 7-4 9a4 4 0 0 0 8 0c0-2-1-4-4-9Z" fill="#7FC8F8" stroke="#2A3350" stroke-width="2"/></svg>`,
  5: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="8" cy="10" r="5" fill="#EF3E5C" stroke="#2A3350" stroke-width="2"/><circle cx="20" cy="10" r="5" fill="#FFD447" stroke="#2A3350" stroke-width="2"/><circle cx="32" cy="10" r="5" fill="#EF3E5C" stroke="#2A3350" stroke-width="2"/><rect x="5" y="30" width="6" height="7" rx="1.5" fill="#6CCB5F" stroke="#2A3350" stroke-width="1.8"/><rect x="17" y="25" width="6" height="12" rx="1.5" fill="#6CCB5F" stroke="#2A3350" stroke-width="1.8"/><rect x="29" y="20" width="6" height="17" rx="1.5" fill="#6CCB5F" stroke="#2A3350" stroke-width="1.8"/></svg>`,
  6: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="9" cy="12" r="6" fill="#EF3E5C" stroke="#2A3350" stroke-width="2"/><circle cx="31" cy="12" r="6" fill="#FFD447" stroke="#2A3350" stroke-width="2"/><path d="M15 13h10M20 8v10" stroke="#2A3350" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="30" r="7" fill="#FF8A33" stroke="#2A3350" stroke-width="2"/></svg>`,
};
// The day's small job, a different one each day, from the level's list.
const JOBS = { 4: ['ladybug', 'petals'], 5: ['petals', 'heights', 'pattern'], 6: ['pattern', 'heights', 'petals', 'ladybug'] };
const jobToday = (t) => { const l = JOBS[G.level]; return l[t % l.length]; };
const JOB_ICON = {
  ladybug: (c, s) => drawLadybug(c, 0, 0, s * 0.42, 0.3),
  petals: (c, s) => { drawHead(c, 'poppy', 'pink', s * 1.2, s * 0.03); },
  heights: (c, s) => { [[-0.3, 0.12], [0, 0.26], [0.3, 0.4]].forEach(([x, h], i) => { c.save(); c.translate(x * s, 0.4 * s); c.save(); c.translate(0, -0.86 * s * 0.24); drawPlant(c, 'tulip', ['yellow', 'pink', 'red'][i], MAX, s * 0.24, h * s); c.restore(); drawPot(c, s * 0.24, false, null); c.restore(); }); },
  pattern: (c, s) => { ['red', 'yellow', 'red', 'yellow'].forEach((col, i) => { dot(c, (i - 1.5) * 0.26 * s, 0, 0.12 * s); fillInk(c, COLORS[col], s * 0.035); }); },
};

function build(el) {
  G = { el, open: false, level: 4, g: null, t: 0, focus: -1, timers: [], hintT: 0, drag: null, bee: null, over: null, raf: 0, cheerDue: false };
  el.stage.classList.add('wg-stage');
  el.stage.innerHTML = `<canvas class="wg-bg"></canvas>
    <div class="wg-cal" aria-hidden="true"></div>
    <button type="button" class="wg-book wg-icon"></button>
    <button type="button" class="wg-chart wg-icon" hidden></button>
    <button type="button" class="wg-job"><canvas></canvas></button>
    <button type="button" class="wg-bunny" hidden><canvas></canvas></button>
    <button type="button" class="wg-bee" hidden><canvas></canvas></button>
    <button type="button" class="wg-cat" hidden></button>
    <div class="wg-pots"></div>
    <canvas class="wg-vase" role="img"></canvas>
    <canvas class="wg-can" role="button" tabindex="0"></canvas>
    <div class="wg-over" hidden><div class="wg-panel"><button type="button" class="btn icon wg-x"></button><h3></h3><div class="wg-body"></div></div></div>`;
  const q = (s) => el.stage.querySelector(s);
  Object.assign(G, {
    bg: q('.wg-bg'), cal: q('.wg-cal'), bookBtn: q('.wg-book'), chartBtn: q('.wg-chart'), jobBtn: q('.wg-job'), bunny: q('.wg-bunny'), beeBtn: q('.wg-bee'),
    potsEl: q('.wg-pots'), vase: q('.wg-vase'), can: q('.wg-can'), over: q('.wg-over'), panel: q('.wg-panel'),
  });
  G.bookBtn.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 12q11-6 22 0v38q-11-6-22 0Z" fill="#FF8FB1" stroke="#2A3350" stroke-width="3" stroke-linejoin="round"/><path d="M52 12q-11-6-22 0v38q11-6 22 0Z" fill="#FFB3CC" stroke="#2A3350" stroke-width="3" stroke-linejoin="round"/><circle cx="19" cy="26" r="5" fill="#FFD447" stroke="#2A3350" stroke-width="2"/><path d="M19 31v9" stroke="#4FB548" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  G.chartBtn.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="6" y="6" width="48" height="48" rx="8" fill="#fff" stroke="#2A3350" stroke-width="3"/><rect x="13" y="34" width="8" height="13" rx="2" fill="#6CCB5F" stroke="#2A3350" stroke-width="2"/><rect x="26" y="25" width="8" height="22" rx="2" fill="#6CCB5F" stroke="#2A3350" stroke-width="2"/><rect x="39" y="15" width="8" height="32" rx="2" fill="#6CCB5F" stroke="#2A3350" stroke-width="2"/><circle cx="43" cy="13" r="4" fill="#EF3E5C" stroke="#2A3350" stroke-width="2"/></svg>`;
  q('.wg-x').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  G.sizes = document.createElement('div');
  G.sizes.className = 'sizes wg-sizes';
  el.tools.append(G.sizes);
  G.done = donePanel(el.tray, [{ label: W_.book, icon: 'arrow', primary: true, onClick: () => { sfx.flip(true); openBook(); } }]);
  G.bookBtn.addEventListener('click', () => { sfx.flip(true); openBook(); });
  G.chartBtn.addEventListener('click', () => { sfx.flip(true); openChart(); });
  G.jobBtn.addEventListener('click', startJob);
  G.bunny.addEventListener('click', tapBunny);
  G.beeBtn.addEventListener('click', tapBee);
  G.catBtn = el.stage.querySelector('.wg-cat');
  G.catBtn.addEventListener('click', () => {
    // nothing to do but a purr and a few hearts
    sfx.wgPurr();
    const r = G.catBtn.getBoundingClientRect();
    sparkle(r.left + r.width * 0.3, r.top + r.height * 0.2, ['#FF8FB1', '#FFB3CC', '#EF3E5C'], 5, 36);
    idle();
  });
  q('.wg-x').addEventListener('click', closeOver);
  G.over.addEventListener('click', (e) => { if (e.target === G.over) closeOver(); });
  G.can.addEventListener('pointerdown', canDown);
  el.stage.addEventListener('pointermove', canMove);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, canUp));
  el.stage.addEventListener('pointerdown', (e) => { if (G.drag && e.isPrimary && e.target !== G.can) dropCan(null); }, true);
  G.can.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waterNext(); } });
  for (let i = 0; i < POTS; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wg-pot';
    b.dataset.i = i;
    b.append(document.createElement('canvas'));
    b.addEventListener('click', () => tapPot(i));
    G.potsEl.append(b);
  }
  onLang(() => { if (G.open) { renderLevels(); drawCal(); labels(); if (!G.over.hidden) G.panel.querySelector('h3').textContent = tr(G.overTitle); } });
}
function renderLevels() {
  rankedSizes(G.sizes, LEVELS, G.level, (x) => LEVEL_ICON[x.n], (x) => tr(W_.levels[x.n]), (n) => {
    store.set('level', n);
    G.level = n;
    sfx.whoosh();
    beeHome();
    renderLevels();
    closeOver();
    layout();
    say(W_.levels[n]);
  });
}
function labels() {
  G.bookBtn.setAttribute('aria-label', tr(W_.book));
  G.chartBtn.setAttribute('aria-label', tr(W_.chart));
  G.can.setAttribute('aria-label', tr(W_.can));
  G.vase.setAttribute('aria-label', tr(W_.vase));
  G.catBtn.setAttribute('aria-label', tr(W_.cat));
  G.jobBtn.setAttribute('aria-label', tr(W_.job[jobToday(G.t)]));
  G.bunny.setAttribute('aria-label', tr(W_.ask));
  G.beeBtn.setAttribute('aria-label', tr(W_.bee));
  G.over.querySelector('.wg-x').setAttribute('aria-label', tr(W_.close));
  [...G.potsEl.children].forEach((b, i) => b.setAttribute('aria-label', tr(W_.pot, { n: i + 1 })));
}

// Where everything goes. The scene is a wall with a window; the calendar, the book (and on level 6 the chart) hang
// along the top, and the sill carries the vase, the pots and the watering can.
function layout() {
  if (!G || !G.open) return;
  const st = G.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 100 || H < 120) return;
  if (G.drag) dropCan(null);
  G.bunnyS = Math.round(Math.max(60, Math.min(Math.min(W, H) * 0.12, 110)));
  const tall = H > W * 1.05, top = Math.round(Math.max(96, Math.min(H * (tall ? 0.19 : 0.17), tall ? 220 : 150))), sill = Math.round(top + (H - top) * (tall ? 0.8 : 0.76));
  const sx = 6, sw = W - 12;
  const u = Math.floor(Math.max(50, Math.min(sw / 8, (sill - top) / 2.9, 150)));
  Object.assign(G, { W, H, top, sill, u, sx, sw });
  // the wall, the window and the sill
  const c = fitCanvas(G.bg, W, H);
  drawRoom(c, W, H);
  // along the sill: the vase, the pots and the can
  const xs = [], left = sx + u * 0.8, right = sx + sw - u * 0.95, gap = (right - left) / (POTS + 1);
  for (let i = 0; i < POTS; i++) xs.push(left + gap * (i + 1));
  G.potX = xs;
  [...G.potsEl.children].forEach((b, i) => {
    const bw = Math.round(u * 1.3), bh = Math.round(u * 3.35);
    Object.assign(b.style, { left: `${Math.round(xs[i] - bw / 2)}px`, top: `${sill - bh + Math.round(u * 0.06)}px`, width: `${bw}px`, height: `${bh}px` });
  });
  const vs = Math.round(u * 1.5);
  Object.assign(G.vase.style, { left: `${Math.round(left - vs / 2)}px`, top: `${sill - vs + Math.round(u * 0.04)}px` });
  G.vaseBox = vs;
  const cs = Math.round(u * 1.7);
  G.canBox = cs;
  G.canHome = { x: right + u * 0.15, y: sill + u * 0.02 };
  placeCan(G.canHome.x, G.canHome.y, 0);
  // the top: three calendar cards, the book, the chart
  const ib = Math.round(Math.min(top - 18, 76));
  Object.assign(G.bookBtn.style, { left: `${W - ib - 14}px`, top: `${Math.round((top - ib) / 2)}px`, width: `${ib}px`, height: `${ib}px` });
  G.chartBtn.hidden = G.level !== 6;
  Object.assign(G.chartBtn.style, { left: `${W - 2 * ib - 26}px`, top: `${Math.round((top - ib) / 2)}px`, width: `${ib}px`, height: `${ib}px` });
  const calW = W - (G.level === 6 ? 2 * ib + 40 : ib + 28) - 14;
  Object.assign(G.cal.style, { left: '12px', top: '6px', width: `${calW}px`, height: `${top - 12}px` });
  // on the window: the day's job, and on level 6 the bee and the neighbour across the street
  const win = G.win, js = Math.round(Math.max(60, Math.min(u * 0.95, 96)));
  Object.assign(G.jobBtn.style, { left: `${Math.round(win.x + win.w * 0.5 - js / 2)}px`, top: `${Math.round(win.y + win.h * 0.12)}px`, width: `${js}px`, height: `${js}px` });
  G.bunny.hidden = G.beeBtn.hidden = G.level !== 6;
  const bs = G.bunnyS, ba = G.bunnyAt || { x: win.x + win.w - bs * 1.25, y: win.y + win.h * 0.1 };
  Object.assign(G.bunny.style, { left: `${Math.round(ba.x)}px`, top: `${Math.round(ba.y)}px`, width: `${bs}px`, height: `${Math.round(bs * 1.25)}px` });
  Object.assign(G.beeBtn.style, { left: `${Math.round(win.x + win.w * 0.3)}px`, top: `${Math.round(win.y + 8)}px`, width: `${js}px`, height: `${js}px` });
  G.catBtn.hidden = !G.catAt;
  if (G.catAt) { const k = G.catAt; Object.assign(G.catBtn.style, { left: `${Math.round(k.x - k.s)}px`, top: `${Math.round(k.y - k.s * 0.4)}px`, width: `${Math.round(k.s * 2)}px`, height: `${Math.round(k.s * 0.75)}px` }); }
  drawAll();
}
function drawRoom(c, W, H) {
  const { top, sill, u } = G, w = Math.max(2, u * 0.035);
  c.clearRect(0, 0, W, H);
  rr(c, 1, 1, W - 2, H - 2, 18);
  c.fillStyle = '#FFF1DC';
  c.fill();
  c.save();
  c.clip();
  // wallpaper dots
  c.fillStyle = 'rgba(232,183,122,.22)';
  for (let y = top + 18; y < sill; y += 34) for (let x = ((y / 34) % 2) * 17 + 10; x < W; x += 34) { dot(c, x, y, 3); c.fill(); }
  // the window
  const win = { x: Math.round(W * 0.07), y: top + 6, w: Math.round(W * 0.86), h: sill - top - 18 };
  G.win = win;
  rr(c, win.x - 10, win.y - 10, win.w + 20, win.h + 22, 16);
  fillInk(c, '#FFFFFF', w);
  rr(c, win.x, win.y, win.w, win.h, 10);
  c.fillStyle = '#BFE6FF';
  c.fill();
  c.save();
  rr(c, win.x, win.y, win.w, win.h, 10);
  c.clip();
  // hills far away, clouds, and the sun with a face
  c.fillStyle = '#A8DE8A';
  c.beginPath();
  c.moveTo(win.x, win.y + win.h);
  c.quadraticCurveTo(win.x + win.w * 0.25, win.y + win.h * 0.72, win.x + win.w * 0.5, win.y + win.h * 0.86);
  c.quadraticCurveTo(win.x + win.w * 0.78, win.y + win.h * 0.66, win.x + win.w, win.y + win.h * 0.8);
  c.lineTo(win.x + win.w, win.y + win.h);
  c.fill();
  const cloud = (x, y, s) => { c.fillStyle = '#FFFFFF'; [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.25, 0.75]].forEach(([dx, dy, r]) => { dot(c, x + dx * s, y + dy * s, r * s); c.fill(); }); };
  cloud(win.x + win.w * 0.35, win.y + win.h * 0.2, u * 0.22);
  cloud(win.x + win.w * 0.7, win.y + win.h * 0.38, u * 0.18);
  const sr = u * 0.36, sxn = win.x + win.w * 0.22, syn = win.y + sr * 1.6;
  c.save();
  c.translate(sxn, syn);
  for (let k = 0; k < 10; k++) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(sr * 1.15, -sr * 0.16); c.lineTo(sr * 1.5, 0); c.lineTo(sr * 1.15, sr * 0.16); c.closePath(); fillInk(c, '#FFC83D', w * 0.8); }
  c.restore();
  dot(c, sxn, syn, sr);
  fillInk(c, '#FFD447', w);
  face(c, sxn, syn, sr * 0.2, 'happy');
  if (G.level === 6) {
    // the neighbour's house across the street, with the bunny at its window
    const bs = G.bunnyS, bx = win.x + win.w - bs * 1.25, by = win.y + win.h * 0.1;
    G.bunnyAt = { x: bx, y: by };
    const hx = bx - bs * 0.25, hw = win.x + win.w - hx + 20, hy = by + bs * 0.35;
    c.beginPath();
    c.moveTo(hx - bs * 0.15, hy);
    c.lineTo(hx + hw * 0.45, hy - bs * 0.45);
    c.lineTo(hx + hw + bs * 0.15, hy);
    c.closePath();
    fillInk(c, '#EF6F6C', w);
    rr(c, hx, hy, hw, win.h, 4);
    fillInk(c, '#FFE9C7', w);
    rr(c, bx - bs * 0.05, by + bs * 0.55, bs * 0.7, bs * 0.7, 6);
    fillInk(c, '#FFF7E6', w);
    c.fillRect(bx - bs * 0.12, by + bs * 1.22, bs * 0.84, bs * 0.08);
    c.strokeRect(bx - bs * 0.12, by + bs * 1.22, bs * 0.84, bs * 0.08);
  }
  c.restore();
  // the window bars
  c.fillStyle = '#FFFFFF';
  c.fillRect(win.x + win.w / 2 - 5, win.y, 10, win.h);
  c.fillRect(win.x, win.y + win.h * 0.45 - 5, win.w, 10);
  c.strokeStyle = INKC;
  c.lineWidth = w * 0.8;
  c.strokeRect(win.x + win.w / 2 - 5, win.y, 10, win.h);
  c.strokeRect(win.x, win.y + win.h * 0.45 - 5, win.w, 10);
  rr(c, win.x, win.y, win.w, win.h, 10);
  ink(c, w);
  // curtains
  [[win.x - 14, 1], [win.x + win.w + 14, -1]].forEach(([x, d]) => {
    c.beginPath();
    c.moveTo(x, win.y - 14);
    c.lineTo(x + d * win.w * 0.13, win.y - 14);
    c.quadraticCurveTo(x + d * win.w * 0.05, win.y + win.h * 0.35, x + d * win.w * 0.09, win.y + win.h * 0.62);
    c.lineTo(x, win.y + win.h * 0.62);
    c.closePath();
    fillInk(c, '#FFB3CC', w);
    c.fillStyle = 'rgba(255,255,255,.7)';
    for (let k = 0; k < 4; k++) { dot(c, x + d * win.w * 0.05, win.y + 14 + k * win.h * 0.13, 3.5); c.fill(); }
  });
  // the sill and the wall under it, with panels, and on the floor a cat asleep on its cushion
  c.fillStyle = '#F6DDBA';
  c.fillRect(0, sill + u * 0.2, W, H);
  const low = H - sill - u * 0.24;
  if (low > u * 0.5) {
    c.strokeStyle = 'rgba(212,154,91,.45)';
    c.lineWidth = 3;
    const n = Math.max(2, Math.round(W / 200)), pw = (W - 40) / n;
    for (let k = 0; k < n; k++) { rr(c, 20 + k * pw + 8, sill + u * 0.4, pw - 16, Math.max(10, low - u * 0.4 - 14), 10); c.stroke(); }
  }
  G.catAt = null;
  if (low > u * 1.05 && W > 360) {
    const cs = Math.min(u * 1.25, low * 0.75), cx = W * 0.5, cy = H - 10;
    G.catAt = { x: cx, y: cy - cs * 0.42, s: cs };
    drawCat(c, cx, cy, cs, w);
  }
  rr(c, 0, sill, W, u * 0.12, 4);
  fillInk(c, '#E8B77A', w);
  rr(c, 0, sill + u * 0.1, W, u * 0.14, 4);
  fillInk(c, '#D49A5B', w);
  c.restore();
}
function placeCan(x, y, tilt) {
  const s = G.canBox, c = fitCanvas(G.can, s, s);
  c.clearRect(0, 0, s, s);
  c.save();
  c.translate(s * 0.6, s * 0.78);
  drawCan(c, G.u * 0.95, tilt);
  c.restore();
  // (x, y) is the middle of the can's bottom
  G.can.style.transform = `translate(${(x - s * 0.6).toFixed(1)}px, ${(y - s * 0.78).toFixed(1)}px)`;
  G.canAt = { x, y, tilt };
}
function drawAll() { drawPots(); drawVaseNow(); drawCal(); drawIcons(); markJob(); }
function drawPots() {
  const t = G.t, rq = request();
  [...G.potsEl.children].forEach((b, i) => {
    const pl = G.g.pots[i], cv = b.firstChild, bw = parseFloat(b.style.width), bh = parseFloat(b.style.height), u = G.u;
    const c = fitCanvas(cv, bw, bh);
    c.clearRect(0, 0, bw, bh);
    c.save();
    c.translate(bw / 2, bh - u * 0.06);
    const wet = pl && pl.w.includes(t), st = pl ? stageOf(pl, t) : -1, wish = wished(pl, rq);
    if (pl) { c.save(); c.translate(0, -0.86 * u); drawPlant(c, pl.k, pl.c, st, u); c.restore(); }
    drawPot(c, u, wet, pl ? (wet ? 'happy' : 'calm') : 'sleep');
    if (wish) drawWish(c, u);
    c.restore();
    b.dataset.stage = st;
    b.dataset.wet = wet ? 1 : 0;
    b.dataset.wish = wish ? 1 : 0;
    b.classList.toggle('bloom', st === MAX);
    b.classList.toggle('empty', !pl);
    b.classList.toggle('thirsty', !!pl && !wet && st < MAX);
  });
}
function drawVaseNow() {
  const s = G.vaseBox, c = fitCanvas(G.vase, s, s);
  c.clearRect(0, 0, s, s);
  c.save();
  c.translate(s / 2, s - G.u * 0.06);
  drawVase(c, G.u * 0.9, G.g.vase);
  c.restore();
}
function drawIcons() {
  const jc = G.jobBtn.firstChild, js = parseFloat(G.jobBtn.style.width) - 12, job = jobToday(G.t);
  const c = fitCanvas(jc, js, js);
  c.clearRect(0, 0, js, js);
  c.save();
  c.translate(js / 2, js / 2);
  if (G.g.job === G.t) {
    c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? js * 0.18 : js * 0.4; c[k ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
    c.closePath();
    fillInk(c, '#FFC83D', js * 0.03);
  } else JOB_ICON[job](c, js);
  c.restore();
  if (G.level === 6) {
    const bc = G.beeBtn.firstChild, bs = parseFloat(G.beeBtn.style.width) - 8, x = fitCanvas(bc, bs, bs);
    x.clearRect(0, 0, bs, bs);
    x.save();
    x.translate(bs / 2, bs * 0.6);
    drawBee(x, bs * 0.7);
    x.restore();
    drawBunnyNow();
  }
}
function drawBunnyNow() {
  const bw = parseFloat(G.bunny.style.width), bh = parseFloat(G.bunny.style.height), c = fitCanvas(G.bunny.firstChild, bw, bh), rq = request();
  c.clearRect(0, 0, bw, bh);
  c.save();
  c.translate(bw * 0.3, bh * 0.96);
  drawBunny(c, bw * 0.55);
  c.restore();
  // a thought bubble with the flower she'd love
  c.save();
  c.translate(bw * 0.64, bh * 0.27);
  dot(c, 0, 0, bw * 0.32);
  fillInk(c, '#FFFFFF', bw * 0.025);
  dot(c, -bw * 0.28, bh * 0.24, bw * 0.05);
  fillInk(c, '#FFFFFF', bw * 0.02);
  if (rq) { c.translate(0, bw * 0.06); drawHead(c, rq.k, rq.c, bw * 0.5, bw * 0.015); }
  else { c.fillStyle = '#EF3E5C'; c.beginPath(); c.moveTo(0, bw * 0.12); c.bezierCurveTo(-bw * 0.2, -bw * 0.02, -bw * 0.08, -bw * 0.16, 0, -bw * 0.05); c.bezierCurveTo(bw * 0.08, -bw * 0.16, bw * 0.2, -bw * 0.02, 0, bw * 0.12); c.fill(); }
  c.restore();
}
// The calendar: yesterday, today and tomorrow, each card showing the plant she's looking after on that day. Tomorrow
// shows what it will be if it gets its water today. Pictures say which day is which (the sun going down, up, and not
// up yet), with a moon between them for the night's sleep; the date and the day's word are for grown-ups.
function drawCal() {
  const t = G.t, H0 = parseFloat(G.cal.style.height) || 80, W0 = parseFloat(G.cal.style.width) || 300;
  const ch = Math.round(H0), ns = Math.round(Math.max(20, Math.min(34, ch * 0.24))), ic = Math.round(Math.max(24, Math.min(44, ch * 0.25)));
  const cw = Math.round(Math.min(ch * 0.82, (W0 - 24 - 2 * (ns + 10)) / 3.15));
  G.cal.style.setProperty('--ic', `${ic}px`);
  if (!G.cards) {
    G.cards = DAY_ICON.map((icon, k) => {
      const d = document.createElement('div');
      d.className = 'wg-card ' + ['yesterday', 'today', 'tomorrow'][k];
      d.innerHTML = `<b><span>${icon}<em></em></span><small></small></b><canvas></canvas>`;
      return d;
    });
    const night = () => { const n = document.createElement('i'); n.className = 'wg-night'; n.innerHTML = NIGHT_ICON; return n; };
    G.cal.append(G.cards[0], night(), G.cards[1], night(), G.cards[2]);
  }
  G.cal.querySelectorAll('.wg-night').forEach((n) => { n.style.width = n.style.height = `${ns}px`; });
  const i = focusPot(), pl = i >= 0 ? G.g.pots[i] : null;
  G.cards.forEach((card, k) => {
    const day = t - 1 + k, big = k === 1, w = Math.round(cw * (big ? 1.1 : 0.95)), h = Math.round(ch * (big ? 1 : 0.88));
    Object.assign(card.style, { width: `${w}px`, height: `${h}px` });
    card.dataset.day = dayOfMonth(day);
    card.querySelector('em').textContent = dayOfMonth(day);
    card.querySelector('small').textContent = tr(W_.days[k]);
    const s = Math.round(Math.min(w - 6, h - ic - 18)), c = fitCanvas(card.querySelector('canvas'), s, s);
    c.clearRect(0, 0, s, s);
    const u = s * 0.3;
    c.save();
    c.translate(s / 2, s - 3);
    let st = -1, ghost = false;
    if (pl && day >= plantedOn(pl, t)) {
      if (k < 2) st = stageOf(pl, day);
      else { const now = stageOf(pl, t); st = Math.min(MAX, now + (pl.w.includes(t) ? 1 : 0)); ghost = !pl.w.includes(t) && now < MAX; }
    }
    if (st >= 0) { c.save(); c.translate(0, -0.86 * u); if (ghost) c.globalAlpha = 0.45; drawPlant(c, pl.k, pl.c, ghost ? Math.min(MAX, st + 1) : st, u); c.restore(); }
    drawPot(c, u, false, null);
    if (ghost) {
      // not watered yet today: a drop says what tomorrow needs
      c.translate(u * 0.55, -u * 2);
      c.beginPath();
      c.moveTo(0, -u * 0.28);
      c.bezierCurveTo(u * 0.2, -u * 0.02, u * 0.2, u * 0.16, 0, u * 0.16);
      c.bezierCurveTo(-u * 0.2, u * 0.16, -u * 0.2, -u * 0.02, 0, -u * 0.28);
      fillInk(c, '#7FC8F8', u * 0.04);
    }
    c.restore();
  });
}
// The plant the calendar follows: the one she touched last, else the youngest still growing.
function focusPot() {
  const P = G.g.pots;
  if (G.focus >= 0 && P[G.focus]) return G.focus;
  let best = -1;
  P.forEach((pl, i) => { if (pl && (best < 0 || stageOf(pl, G.t) < stageOf(P[best], G.t))) best = i; });
  return best;
}
function markJob() {
  const done = G.g.job === G.t, w = kept(jobToday(G.t));
  G.jobBtn.classList.toggle('done', done);
  G.jobBtn.dataset.job = jobToday(G.t);
  G.jobBtn.dataset.n = done ? '' : w ? w.n : 0;   // how far she got, for tests
}

/* ---------- a visit ---------- */
function newDay() {
  G.t = today();
  G.g = load();
  G.done.hide();
  closeOver();
  layout();
  grewSince();
  idle();
}
// Plants that grew since she last looked: they stretch, with stars.
function grewSince() {
  let grew = false, bloomed = false;
  G.g.pots.forEach((pl, i) => {
    const st = pl ? stageOf(pl, G.t) : -1;
    if (pl && G.g.seen[i] >= 0 && st > G.g.seen[i]) {
      grew = true;
      if (st === MAX) bloomed = true;
      later(() => { stretch(i); sparkleAt(i, st === MAX ? 12 : 6); }, 500 + i * 250);
    }
    G.g.seen[i] = st;
  });
  save();
  if (grew) { later(() => sfx.grow(true), 450); later(() => say(bloomed ? W_.bloomed : W_.grew), 900); }
  else say(W_.hello);
}
function stretch(i) {
  const b = G.potsEl.children[i];
  if (!REDUCED) b.animate([{ transform: 'scale(1, .82)' }, { transform: 'scale(1, 1.06)', offset: 0.6 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
}
function sparkleAt(i, n) {
  const b = G.potsEl.children[i].getBoundingClientRect(), pl = G.g.pots[i], st = pl ? stageOf(pl, G.t) : 0;
  const y = b.bottom - G.u * (0.9 + [0.1, 0.35, 0.75, 1.1, 1.4][st] * (pl ? TALL[pl.k] : 1));
  sparkle(b.left + b.width / 2, y, pl && st >= 3 ? [COLORS[pl.c], ...SPARKS] : SPARKS, n, G.u * 0.7);
}
const later = (f, ms) => { const id = setTimeout(() => { G.timers = G.timers.filter((x) => x !== id); if (G.open) f(); }, ms); G.timers.push(id); };
function tapPot(i) {
  if (!G.open || G.over.hidden === false) return;
  idle();
  const pl = G.g.pots[i];
  G.focus = i;
  if (G.bee) { beeTo(i); return; }
  if (!pl) {
    if (G.g.planted === G.t) {
      // one seed a day: the calendar's tomorrow card says when
      sfx.miss();
      nudge(G.cards[2]);
      say(W_.oneSeed);
      drawCal();
      return;
    }
    openChooser(i);
    return;
  }
  const st = stageOf(pl, G.t);
  if (st === MAX) { pick(i); return; }
  // a plant that isn't ready yet just wiggles happily
  sfx.pick(st + 2);
  const b = G.potsEl.children[i];
  if (!REDUCED) b.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 450, easing: 'ease-in-out' });
  drawCal();
}
function nudge(el) { if (el && !REDUCED) el.animate([{ transform: 'none' }, { transform: 'translateY(-8px) scale(1.06)' }, { transform: 'none' }, { transform: 'translateY(-5px)' }, { transform: 'none' }], { duration: 800 }); }
function plant(i, k, col) {
  G.g.pots[i] = { k, c: col, p: G.t, w: [] };
  G.g.planted = G.t;
  G.g.seen[i] = 0;
  G.focus = i;
  save();
  dayWon();
  closeOver();
  // the seed drops into the soil
  const b = G.potsEl.children[i], r = b.getBoundingClientRect(), st = G.el.stage.getBoundingClientRect();
  const seed = document.createElement('i');
  seed.className = 'wg-seed';
  G.el.stage.append(seed);
  const x = r.left - st.left + r.width / 2, y1 = r.bottom - st.top - G.u * 0.92;
  const fall = seed.animate([{ transform: `translate(${x}px, ${y1 - G.u * 1.2}px)`, opacity: 0 }, { transform: `translate(${x}px, ${y1 - G.u}px)`, opacity: 1, offset: 0.2 }, { transform: `translate(${x}px, ${y1}px)`, opacity: 1 }],
    { duration: REDUCED ? 1 : 520, easing: 'ease-in' });
  fall.onfinish = fall.oncancel = () => {
    seed.remove();
    if (!G.open) return;
    sfx.wgPlant();
    drawPots();
    drawCal();
    stretch(i);
    sparkleAt(i, 6);
    say(W_.planted);
    checkDay();
  };
}
// A bloom she grew over days and picked (into the vase, or for the neighbour) earns a sticker for her sticker book,
// once the app has one. Called once for each flower, as it leaves its pot; data-earned counts them, for tests.
function earned() {
  G.el.stage.dataset.earned = (+G.el.stage.dataset.earned || 0) + 1;
  if (typeof earnSticker === 'function') earnSticker('windowsill-garden');
}
function pick(i) {
  const pl = G.g.pots[i];
  G.g.pots[i] = null;
  G.g.seen[i] = -1;
  const f = { k: pl.k, c: pl.c, d: G.t };
  G.g.vase = [...G.g.vase, f].slice(-5);
  G.g.book = [...G.g.book, f].slice(-300);
  save();
  earned();
  // the flower flies to the vase
  const b = G.potsEl.children[i].getBoundingClientRect(), st = G.el.stage.getBoundingClientRect(), v = G.vase.getBoundingClientRect();
  const S = Math.round(G.u * 0.9), fly = document.createElement('canvas');
  fly.className = 'wg-fly';
  G.el.stage.append(fly);
  const c = fitCanvas(fly, S, S);
  c.translate(S / 2, S / 2);
  drawHead(c, pl.k, pl.c, G.u * 0.9, G.u * 0.03);
  const from = { x: b.left - st.left + b.width / 2 - S / 2, y: b.bottom - st.top - G.u * (0.9 + 1.28 * TALL[pl.k]) - S / 2 }, to = { x: v.left - st.left + v.width / 2 - S / 2, y: v.top - st.top };
  sfx.pop(5);
  drawPots();
  drawCal();
  const run = fly.animate([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: `translate(${(from.x + to.x) / 2}px, ${Math.min(from.y, to.y) - G.u * 0.6}px) rotate(-30deg) scale(1.1)` }, { transform: `translate(${to.x}px, ${to.y}px) scale(.6)` }],
    { duration: REDUCED ? 1 : 750, easing: 'ease-in-out' });
  run.onfinish = run.oncancel = () => {
    fly.width = fly.height = 0;
    fly.remove();
    if (!G.open) return;
    drawVaseNow();
    sfx.chime();
    sparkle(v.left + v.width / 2, v.top + v.height * 0.3, [COLORS[pl.c], ...SPARKS], 10, G.u * 0.8);
    boing(G.bookBtn, 'none', 1.18);
    say(W_.picked);
    checkDay();
  };
}

/* ---------- watering: drag the can over a plant, or tap the can and it waters the next thirsty one ---------- */
const thirsty = () => G.g.pots.map((pl, i) => (pl && !pl.w.includes(G.t) && stageOf(pl, G.t) < MAX ? i : -1)).filter((i) => i >= 0);
function canDown(e) {
  if (!G.open || (e.pointerType === 'mouse' && e.button !== 0) || G.pouring) return;
  if (G.drag) dropCan(null);
  e.preventDefault();
  idle();
  try { G.can.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  const st = G.el.stage.getBoundingClientRect();
  G.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: G.canAt.x - (e.clientX - st.left), dy: G.canAt.y - (e.clientY - st.top), moved: false, over: -1, since: 0 };
  sfx.lift();
}
function canMove(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  if (!D.moved && Math.hypot(e.clientX - D.x0, e.clientY - D.y0) < 10) return;
  D.moved = true;
  const st = G.el.stage.getBoundingClientRect(), x = e.clientX - st.left + D.dx, y = e.clientY - st.top + D.dy;
  const over = potUnder(x - G.u * 0.6, y);
  placeCan(Math.max(G.u * 0.6, Math.min(G.W - 10, x)), Math.max(G.u, Math.min(G.H - 10, y)), over >= 0 ? 0.55 : 0);
  if (over !== D.over) { D.over = over; D.since = performance.now(); if (over >= 0) pourFx(over, false); }
  else if (over >= 0 && performance.now() - D.since > 600) { D.since = Infinity; water(over); }
}
function canUp(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  dropCan(e.type === 'pointerup' ? e : null);
}
function dropCan(e) {
  const D = G.drag;
  G.drag = null;
  if (D && !D.moved && e) { waterNext(); return; }
  if (D && D.over >= 0 && D.since !== Infinity && e) water(D.over);
  // home again
  const from = G.canAt;
  placeCan(G.canHome.x, G.canHome.y, 0);
  if (from && !REDUCED && Math.hypot(from.x - G.canHome.x, from.y - G.canHome.y) > 4) {
    G.can.animate([{ translate: `${from.x - G.canHome.x}px ${from.y - G.canHome.y}px` }, { translate: '0 0' }], { duration: 280, easing: 'ease-out' });
  }
  if (D && D.moved) sfx.drop();
}
// The pot whose plant is under the can's spout (generously).
function potUnder(x, y) {
  let best = -1, bd = G.u * 0.95;
  G.potX.forEach((px, i) => { const d = Math.abs(px - x); if (d < bd && y < G.sill + G.u * 0.2 && y > G.sill - G.u * 3.6) { bd = d; best = i; } });
  return best;
}
function waterNext() {
  const list = thirsty();
  if (!list.length) {
    // nothing thirsty: a little splash at home, and a hop
    sfx.wgWater();
    boing(G.can, G.can.style.transform, 1.08);
    if (!G.g.pots.some(Boolean)) nudge(G.potsEl.children[0]);
    return;
  }
  const i = list[0], x = G.potX[i] + G.u * 0.75, y = G.sill - G.u * 1.25;
  G.pouring = true;
  const from = G.canAt;
  placeCan(x, y, 0.55);
  if (!REDUCED) G.can.animate([{ translate: `${from.x - x}px ${from.y - y}px`, rotate: '0deg' }, { translate: '0 0' }], { duration: 380, easing: 'ease-out' });
  later(() => { pourFx(i, true); water(i); }, REDUCED ? 0 : 400);
  later(() => { G.pouring = false; placeCan(G.canHome.x, G.canHome.y, 0); }, REDUCED ? 50 : 1300);
}
function pourFx(i, always) {
  if (REDUCED) return;
  const st = G.el.stage.getBoundingClientRect(), b = G.potsEl.children[i].getBoundingClientRect();
  const sx = G.canAt.x - G.u * 0.75, sy = G.canAt.y - G.u * 0.35, tx = b.left - st.left + b.width / 2, ty = b.bottom - st.top - G.u * 0.95;
  for (let k = 0; k < (always ? 8 : 4); k++) {
    const d = document.createElement('i');
    d.className = 'wg-drop';
    G.el.stage.append(d);
    const j = (k % 4 - 1.5) * G.u * 0.06;
    const a = d.animate([{ transform: `translate(${sx}px, ${sy}px) scale(.6)`, opacity: 1 }, { transform: `translate(${tx + j}px, ${ty}px) scale(1)`, opacity: 0.9 }],
      { duration: 380, delay: k * 70, easing: 'ease-in', fill: 'backwards' });
    a.onfinish = a.oncancel = () => d.remove();
  }
}
function water(i) {
  const pl = G.g.pots[i];
  if (!pl) { sfx.wgWater(); return; }
  sfx.wgWater();
  if (pl.w.includes(G.t) || stageOf(pl, G.t) >= MAX) { drawPots(); return; }
  pl.w.push(G.t);
  G.focus = i;
  save();
  dayWon();
  later(() => {
    drawPots();
    drawCal();
    sparkleAt(i, 5);
    boing(G.cards[2], 'none', 1.1);
    checkDay();
  }, 350);
}

/* ---------- the end of a visit: when the day's things are done, a cheer and "see you tomorrow" ---------- */
function dayDone() {
  const g = G.g, t = G.t;
  const watered = g.pots.every((pl) => !pl || pl.w.includes(t) || stageOf(pl, t) >= MAX);
  const planted = g.planted === t || g.pots.every(Boolean);
  return watered && planted && g.job === t && g.pots.some(Boolean);
}
// The last of them done: the day's sticker is hers now, even if she leaves before the cheer (checkDay, a moment later).
function dayWon() {
  if (!dayDone() || G.g.cheer === G.t) return;
  G.g.cheer = G.t;
  save();
  G.cheerDue = true;
  G.done.won();
}
function checkDay() {
  if (!dayDone()) return;
  dayWon();
  G.done.show(W_.dayDone, G.cheerDue);
  if (!G.cheerDue) return;
  G.cheerDue = false;
  later(() => { sfx.fanfare(); confetti(['#FFD447', '#FF8FB1', '#8EDC5A', '#7FC8F8']); }, 300);
  later(() => say(W_.dayDone), 900);
}

/* ---------- hints: after a quiet while, the next thing to do gives a little hop ---------- */
function idle() {
  clearTimeout(G.hintT);
  if (G.open) G.hintT = setTimeout(hint, 12000);
}
function hint() {
  if (!G.open || G.drag) return;
  idle();
  if (!G.over.hidden) { const p = G.over.querySelector('.pulse'); if (p) nudge(p); return; }
  const t = G.t, g = G.g, empty = g.pots.findIndex((p) => !p), th = thirsty(), bloom = g.pots.findIndex((p) => p && stageOf(p, t) === MAX);
  if (bloom >= 0 && g.pots.some((p) => wished(p, request()) && stageOf(p, t) === MAX)) nudge(G.bunny);   // the neighbour's flower is ready
  else if (bloom >= 0) nudge(G.potsEl.children[bloom]);
  else if (empty >= 0 && g.planted !== t) nudge(G.potsEl.children[empty]);
  else if (th.length) nudge(G.can);
  else if (g.job !== t) nudge(G.jobBtn);
}

/* ---------- panels over the scene: choosing a seed, the book, the chart and the jobs ---------- */
function openOver(title, cls) {
  closeOver();
  G.over.hidden = false;
  G.panel.className = 'wg-panel ' + (cls || '');
  G.panel.querySelector('h3').textContent = tr(title);
  G.overTitle = title;
  const body = G.panel.querySelector('.wg-body');
  body.textContent = '';
  idle();
  return body;
}
function closeOver() {
  if (!G || G.over.hidden) return;
  G.over.hidden = true;
  cancelAnimationFrame(G.raf);
  G.raf = 0;
  G.job = null;
  G.panel.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  G.panel.querySelector('.wg-body').textContent = '';
}
const panelSize = () => Math.min(G.W - 24, G.H - 24, 640);
function cvBtn(cls, w, h, draw, label) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  if (label) b.setAttribute('aria-label', label);
  const cv = document.createElement('canvas');
  b.append(cv);
  const c = fitCanvas(cv, w, h);
  draw(c, w, h);
  return b;
}
// Choosing a seed: the kinds of flower, drawn in the chosen color, and the colors she has.
function openChooser(i) {
  sfx.pick(3);
  const body = openOver(W_.choose, 'chooser'), cols = [...BASE, ...G.g.colors], kinds = ['tulip', 'daisy', 'poppy', ...G.g.kinds];
  let col = G.lastColor && cols.includes(G.lastColor) ? G.lastColor : cols[(G.t + i) % BASE.length];
  const P = panelSize(), fs = Math.floor(Math.min(150, (P - 40) / kinds.length - 12)), row = document.createElement('div'), sw = document.createElement('div');
  row.className = 'wg-row';
  sw.className = 'wg-row wg-swatches';
  const drawKinds = () => {
    row.textContent = '';
    kinds.forEach((k) => {
      const b = cvBtn('wg-choice pulse', fs, Math.round(fs * 1.15), (c, w, h) => { c.translate(w / 2, h * 0.97); drawPlant(c, k, col, MAX, h / 2.45); }, tr(W_.kinds[k]));
      b.dataset.k = k;
      b.addEventListener('click', () => { G.lastColor = col; plant(i, k, col); });
      row.append(b);
    });
  };
  cols.forEach((cc) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wg-swatch';
    b.dataset.c = cc;
    b.style.setProperty('--c', COLORS[cc]);
    b.setAttribute('aria-pressed', String(cc === col));
    b.addEventListener('click', () => { col = cc; sfx.pick(cols.indexOf(cc) + 2); sw.querySelectorAll('.wg-swatch').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.c === cc))); drawKinds(); });
    sw.append(b);
  });
  drawKinds();
  body.append(row, sw);
  say(W_.choose);
}
function openBook() {
  const body = openOver(W_.book, 'book'), list = G.g.book.slice().reverse();
  if (!list.length) {
    const p = document.createElement('p');
    p.className = 'wg-note';
    p.textContent = tr(W_.bookEmpty);
    body.append(p);
    return;
  }
  const grid = document.createElement('div');
  grid.className = 'wg-pages';
  const s = Math.max(70, Math.min(120, Math.floor((panelSize() - 60) / 4)));
  list.slice(0, 60).forEach((f, n) => {
    const card = document.createElement('div');
    card.className = 'wg-pressed';
    const cv = document.createElement('canvas');
    card.append(cv);
    const c = fitCanvas(cv, s, s * 1.15);
    c.translate(s / 2, s * 0.42);
    drawPressed(c, f, s * 0.75, ((n * 37) % 11 - 5) / 30);
    if (f.d) { const d = document.createElement('span'); d.textContent = new Date(f.d * DAY).toLocaleDateString(lang === 'pt' ? 'pt-PT' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }); card.append(d); }
    grid.append(card);
  });
  body.append(grid);
}
// The growth chart: each plant on each of the last seven days, as it was that day.
function openChart() {
  const body = openOver(W_.chart, 'chart'), t = G.t, days = 7, P = panelSize();
  const plants = G.g.pots.map((pl, i) => [pl, i]).filter(([pl]) => pl);
  const cell = Math.floor(Math.max(40, Math.min(86, (P - 40) / days)));
  const grid = document.createElement('div');
  grid.className = 'wg-chartgrid';
  grid.style.setProperty('--n', days);
  grid.style.setProperty('--cell', `${cell}px`);
  for (let k = 0; k < days; k++) { const h = document.createElement('b'); h.textContent = dayOfMonth(t - days + 1 + k); if (k === days - 1) h.className = 'now'; grid.append(h); }
  plants.forEach(([pl]) => {
    for (let k = 0; k < days; k++) {
      const day = t - days + 1 + k, cv = document.createElement('canvas'), c = fitCanvas(cv, cell, cell * 1.6);
      if (day >= plantedOn(pl, t)) {
        const u = cell * 0.42;
        c.translate(cell / 2, cell * 1.6 - 2);
        c.save();
        c.translate(0, -0.86 * u);
        drawPlant(c, pl.k, pl.c, stageOf(pl, day), u);
        c.restore();
        drawPot(c, u, pl.w.includes(day), null);
      }
      grid.append(cv);
    }
  });
  if (!plants.length) { const p = document.createElement('p'); p.className = 'wg-note'; p.textContent = tr(W_.bookEmpty); body.append(p); }
  body.append(grid);
}

/* ---------- the jobs ---------- */
function startJob() {
  if (!G.open) return;
  idle();
  const t = G.t;
  if (G.g.job === t) {
    // done for today: a twinkle
    sparkle(...mid(G.jobBtn), SPARKS, 6, 40);
    sfx.pick(7);
    return;
  }
  const job = jobToday(t), body = openOver(W_.job[job], 'job ' + job);
  G.job = { k: job, n: 0 };
  sfx.magic();
  say(W_.job[job]);
  ({ ladybug: jobLadybug, petals: jobPetals, heights: jobHeights, pattern: jobPattern })[job](body, t);
}
function jobDone() {
  if (!G.job) return;
  G.job = null;
  G.g.job = G.t;
  G.g.wip = null;
  save();
  dayWon();
  sfx.fanfare();
  later(() => { closeOver(); markJob(); drawIcons(); sparkle(...mid(G.jobBtn), SPARKS, 12, 60); say(W_.thanks); checkDay(); }, 1300);
}
// Closing a job half done keeps it: each step is saved, and the same day it opens again where she left off.
// kept(k): today's job k as far as she got, or null. keep(s): save how far she got, with what the job needs (s).
const kept = (k) => { const w = G.g.wip; return w && w.d === G.t && w.lv === G.level && w.k === k ? w : null; };
function keep(s) {
  G.g.wip = { d: G.t, lv: G.level, k: G.job.k, n: G.job.n, s };
  G.jobBtn.dataset.n = G.job.n;
  save();
}
const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mixed = (list, R) => list.map((v) => [R(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
// Three ladybugs wander over a leaf; a tap catches one, and off it flies.
function jobLadybug(body, t) {
  const P = panelSize(), S = Math.round(Math.min(P - 20, 520)), cv = document.createElement('canvas');
  cv.className = 'wg-leaf';
  body.append(cv);
  const R = rand(t * 31 + 7), bugs = Array.from({ length: 3 }, (_, i) => { const k = 0.28 + 0.22 * i, off = (R() - 0.5) * 0.16; return { x: S * (k + off), y: S * (1 - k + off), a: R() * 6.28, v: S * (0.05 + R() * 0.03), caught: 0 }; });
  const job = G.job, w = kept('ladybug');
  // the ones she caught before closing it have flown off already
  let got = w ? [...new Set(w.s)].filter((i) => i < 3) : [];
  if (got.length >= 3) got = [];
  got.forEach((i) => { bugs[i].caught = -1e9; });
  job.n = got.length;
  let last = performance.now();
  const frame = (now) => {
    if (G.job !== job) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const c = fitCanvas(cv, S, S);
    c.clearRect(0, 0, S, S);
    // the leaf
    c.beginPath();
    c.moveTo(S * 0.08, S * 0.9);
    c.bezierCurveTo(S * 0.05, S * 0.3, S * 0.5, S * 0.04, S * 0.94, S * 0.08);
    c.bezierCurveTo(S * 0.96, S * 0.55, S * 0.55, S * 0.96, S * 0.08, S * 0.9);
    fillInk(c, '#8EDC5A', 3);
    c.beginPath();
    c.moveTo(S * 0.1, S * 0.88);
    c.quadraticCurveTo(S * 0.5, S * 0.52, S * 0.9, S * 0.12);
    c.strokeStyle = '#6CCB5F';
    c.lineWidth = 4;
    c.stroke();
    bugs.forEach((b) => {
      if (b.caught) {
        const k = (now - b.caught) / 900;
        if (k < 1) drawLadybug(c, b.x + k * S * 0.2, b.y - k * S * 0.6, S * 0.06 * (1 - k * 0.5), b.a);
        return;
      }
      if (!REDUCED) {
        b.a += Math.sin(now / 700 + b.x) * dt * 1.2;
        const nx = b.x + Math.sin(b.a) * b.v * dt, ny = b.y - Math.cos(b.a) * b.v * dt;
        // they stay on the leaf: near its middle vein, between its tips
        if (Math.abs(nx + ny - S) / Math.SQRT2 > S * 0.17 || Math.abs(nx - ny) > S * 0.62) b.a += Math.PI * 0.75;
        else { b.x = nx; b.y = ny; }
      }
      drawLadybug(c, b.x, b.y, S * 0.07, b.a);
    });
    G.raf = requestAnimationFrame(frame);
  };
  // the first frame at once, so the panel opens at its full size: drawn a frame later, the leaf would grow and move
  // the close button onto it
  frame(last);
  cv.dataset.bugs = 3 - job.n;
  cv.addEventListener('pointerdown', (e) => {
    if (G.job !== job) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = Math.max(44, S * 0.12);
    bugs.forEach((b) => { if (!b.caught) { const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } } });
    if (!best) return;
    best.caught = performance.now();
    job.n++;
    got.push(bugs.indexOf(best));
    cv.dataset.bugs = 3 - job.n;
    sfx.wgCount(job.n + 3);
    sparkle(r.left + best.x, r.top + best.y, ['#EF3E5C', ...SPARKS], 7, 40);
    say(String(job.n));
    if (job.n === 3) jobDone(); else keep(got.slice());
  });
  // for tests and keyboards: the ladybugs' places
  cv.bugsAt = () => bugs.filter((b) => !b.caught).map((b) => ({ x: b.x, y: b.y }));
}
// Count the petals: each tap colors one, and a voice counts along. From level 5 she then picks the number.
function jobPetals(body, t) {
  const lv = G.level, R = rand(t * 13 + lv), n = lv === 4 ? 3 + Math.floor(R() * 3) : lv === 5 ? 4 + Math.floor(R() * 5) : 5 + Math.floor(R() * 6);
  const col = ['pink', 'red', 'purple', 'orange', 'blue'][t % 5], P = panelSize(), S = Math.round(Math.min(P - 40, 420));
  const wrap = document.createElement('div');
  wrap.className = 'wg-petals';
  wrap.style.width = wrap.style.height = `${S}px`;
  body.append(wrap);
  // on[i]: the number she counted petal i as (0: not yet), carried on from before she closed it
  const job = G.job, on = new Array(n).fill(0), cv = document.createElement('canvas'), w = kept('petals');
  const was = w && w.s.length === n ? w.s.filter(Boolean) : [];
  if (was.length && new Set(was).size === was.length && Math.max(...was) === was.length && (was.length < n || lv > 4)) w.s.forEach((v, i) => { on[i] = v; });
  job.n = on.filter(Boolean).length;
  wrap.append(cv);
  const draw = () => {
    const c = fitCanvas(cv, S, S);
    c.clearRect(0, 0, S, S);
    c.translate(S / 2, S / 2);
    for (let i = 0; i < n; i++) {
      c.save();
      c.rotate((i / n) * Math.PI * 2);
      ell(c, 0, -S * 0.27, S * Math.min(0.11, 0.9 / n), S * 0.17);
      fillInk(c, on[i] ? COLORS[col] : '#FFFFFF', 3);
      c.restore();
    }
    dot(c, 0, 0, S * 0.12);
    fillInk(c, '#FFD447', 3);
    face(c, 0, -S * 0.01, S * 0.025, 'happy');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 ${Math.round(S * 0.07)}px Grandstander, system-ui, sans-serif`;
    c.fillStyle = INKC;
    for (let i = 0; i < n; i++) if (on[i]) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; c.fillText(String(on[i]), Math.cos(a) * S * 0.27, Math.sin(a) * S * 0.27); }
  };
  draw();
  wrap.dataset.n = n;
  wrap.dataset.on = job.n;
  if (job.n === n) numberChoice(body, n, job);
  cv.addEventListener('pointerdown', (e) => {
    if (G.job !== job || job.n >= n) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left - S / 2, y = e.clientY - r.top - S / 2;
    if (Math.hypot(x, y) < S * 0.08) return;
    let a = Math.atan2(y, x) + Math.PI / 2;
    if (a < 0) a += Math.PI * 2;
    // the petal nearest the finger; if it's counted already, the nearest one that isn't
    let best = -1, bd = Infinity;
    for (let i = 0; i < n; i++) { if (on[i]) continue; let d = Math.abs(a - (i / n) * Math.PI * 2); d = Math.min(d, Math.PI * 2 - d); if (d < bd) { bd = d; best = i; } }
    if (best < 0) return;
    job.n++;
    on[best] = job.n;
    wrap.dataset.on = job.n;
    sfx.wgCount(job.n - 1);
    say(String(job.n));
    draw();
    if (job.n === n && lv === 4) { jobDone(); return; }
    keep(on.slice());
    if (job.n === n) later(() => numberChoice(body, n, job), 700);
  });
}
function numberChoice(body, n, job) {
  if (G.job !== job) return;
  G.panel.querySelector('h3').textContent = tr(W_.howMany);
  say(W_.howMany);
  const row = document.createElement('div');
  row.className = 'wg-row wg-numbers';
  const opts = shuffle([n - 1, n, n + 1].filter((v) => v > 0));
  opts.forEach((v) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wg-num';
    b.dataset.v = v;
    b.innerHTML = `<b>${v}</b><i>${'●'.repeat(v)}</i>`;
    b.addEventListener('click', () => {
      if (G.job !== job) return;
      if (v === n) { b.classList.add('right'); sparkle(...mid(b), SPARKS, 10, 50); jobDone(); }
      else { sfx.oops(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }
    });
    row.append(b);
  });
  body.append(row);
}
// Pots of different heights: tap them from the smallest to the tallest, and each goes onto the shelf in its turn.
function jobHeights(body, t) {
  const lv = G.level, n = lv === 6 ? 4 : 3, R = rand(t * 7 + 3), P = panelSize(), slot = Math.floor(Math.min(130, (P - 40) / n - 10));
  const kinds = ['tulip', 'daisy', 'poppy'], cols = ['red', 'yellow', 'blue', 'pink', 'orange', 'purple'];
  const plants = Array.from({ length: n }, (_, i) => ({ h: i, k: kinds[Math.floor(R() * 3)], c: cols[Math.floor(R() * cols.length)] }));
  let order = shuffle(plants.slice());
  if (order.every((p, i) => p.h === i)) order = order.reverse();
  const job = G.job, top = document.createElement('div'), shelf = document.createElement('div'), w = kept('heights');
  // reopened: the same order, and the ones on the shelf already stay there
  if (w && w.s.length === n && w.s.slice().sort((a, b) => a - b).every((h, i) => h === i)) { order = w.s.map((h) => plants[h]); job.n = Math.min(w.n, n - 1); }
  top.className = 'wg-row wg-heights';
  shelf.className = 'wg-row wg-shelf';
  // the plants make an even staircase: the shortest about a third of the card, the tallest nearly all of it
  const share = (hh) => 0.3 + (0.62 * hh) / (n - 1);
  const pic = (p) => (c, w, h) => {
    const u = w * 0.46, stem = Math.max(u * 0.3, h * share(p.h) - 0.86 * u - u * 0.36);
    c.translate(w / 2, h - 3);
    c.save();
    c.translate(0, -0.86 * u);
    drawPlant(c, p.k, p.c, MAX, u, stem);
    c.restore();
    drawPot(c, u, false, 'happy');
  };
  // the shelf below shows where each goes: a staircase of shadows, smallest first
  const slots = plants.map((p) => {
    const s = document.createElement('div');
    s.className = 'wg-slot';
    s.style.width = `${slot}px`;
    s.style.height = `${Math.round(slot * 1.7)}px`;
    s.style.setProperty('--h', `${Math.round(share(p.h) * 100)}%`);
    shelf.append(s);
    return s;
  });
  order.forEach((p) => {
    const b = cvBtn('wg-tall pulse', slot, Math.round(slot * 1.7), pic(p));
    if (p.h < job.n) { slots[p.h].append(b.firstChild); return; }
    b.dataset.h = p.h;
    b.addEventListener('click', () => {
      if (G.job !== job || b.disabled) return;
      if (p.h === job.n) {
        b.disabled = true;
        slots[job.n].append(b.firstChild);
        b.remove();
        sfx.snap(job.n + 3);
        sparkle(...mid(slots[job.n]), SPARKS, 6, 40);
        job.n++;
        if (job.n === n) jobDone(); else keep(order.map((q) => q.h));
      } else {
        sfx.oops();
        const right = top.querySelector(`[data-h="${job.n}"]`);
        nudge(right);
      }
    });
    top.append(b);
  });
  body.append(top, shelf);
}
// A window box planted in a pattern, with gaps at the end: pick the flower that comes next.
function jobPattern(body, t) {
  const lv = G.level, R = rand(t * 11 + 5);
  const units = lv === 6 ? [['A', 'B', 'C'], ['A', 'A', 'B'], ['A', 'B', 'B'], ['A', 'B', 'C']] : [['A', 'B'], ['A', 'B'], ['A', 'A', 'B'], ['A', 'B', 'B']];
  const unit = units[Math.floor(R() * units.length)], len = unit.length * 2 + (lv === 6 ? 2 : 1);
  // the day's own flowers, so the same pattern is there if she closes it and comes back
  const pool = mixed([['tulip', 'red'], ['daisy', 'yellow'], ['poppy', 'blue'], ['tulip', 'purple'], ['daisy', 'pink'], ['poppy', 'orange']], R);
  const map = { A: pool[0], B: pool[1], C: pool[2] }, seq = Array.from({ length: len }, (_, i) => map[unit[i % unit.length]]);
  const gaps = lv === 6 ? 2 : 1, P = panelSize(), cell = Math.floor(Math.min(84, (P - 30) / len - 4));
  const job = G.job, box = document.createElement('div'), choices = document.createElement('div');
  box.className = 'wg-row wg-box';
  choices.className = 'wg-row wg-picks';
  const flower = (f) => (c, w, h) => { c.translate(w / 2, h * 0.98); drawPlant(c, f[0], f[1], MAX, w * 0.5); };
  const spots = seq.map((f, i) => {
    const s = document.createElement('div');
    s.className = 'wg-spot' + (i >= len - gaps ? ' gap' : '');
    s.style.width = `${cell}px`;
    s.style.height = `${Math.round(cell * 1.5)}px`;
    if (i < len - gaps) { const cv = document.createElement('canvas'); flower(f)(fitCanvas(cv, cell, Math.round(cell * 1.5)), cell, Math.round(cell * 1.5)); s.append(cv); }
    box.append(s);
    return s;
  });
  const first = len - gaps, w = kept('pattern');
  job.n = w ? Math.min(w.n, gaps - 1) : 0;
  for (let k = 0; k < job.n; k++) {
    const cv = document.createElement('canvas');
    flower(seq[first + k])(fitCanvas(cv, cell, Math.round(cell * 1.5)), cell, Math.round(cell * 1.5));
    spots[first + k].classList.remove('gap');
    spots[first + k].append(cv);
  }
  spots[first + job.n].classList.add('next');
  const opts = shuffle([...new Set(Object.values(map).slice(0, unit.includes('C') ? 3 : 2).concat([pool[3]]))]);
  opts.forEach((f) => {
    const b = cvBtn('wg-pick pulse', Math.round(cell * 1.2), Math.round(cell * 1.7), flower(f));
    b.dataset.f = f.join('-');
    b.addEventListener('click', () => {
      if (G.job !== job) return;
      const at = first + job.n, want = seq[at];
      if (f === want) {
        const cv = document.createElement('canvas');
        flower(f)(fitCanvas(cv, cell, Math.round(cell * 1.5)), cell, Math.round(cell * 1.5));
        spots[at].classList.remove('gap', 'next');
        spots[at].append(cv);
        sfx.snap(job.n + 4);
        sparkle(...mid(spots[at]), SPARKS, 6, 40);
        job.n++;
        if (job.n === gaps) jobDone();
        else { spots[at + 1].classList.add('next'); keep([]); }
      } else { sfx.oops(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }
    });
    choices.append(b);
  });
  box.dataset.answer = seq.slice(first).map((f) => f.join('-')).join(',');
  body.append(box, choices);
}

/* ---------- level 6: crossing flowers with the bee, and the neighbour's request ---------- */
function tapBee() {
  if (!G.open) return;
  idle();
  if (G.bee) { beeHome(); return; }
  sfx.wgBuzz();
  const blooms = G.g.pots.filter((p) => p && stageOf(p, G.t) === MAX);
  say(W_.bee);
  if (blooms.length < 2) { nudge(G.beeBtn); return; }
  G.bee = { first: -1 };
  G.beeBtn.classList.add('on');
  G.potsEl.classList.add('bee');
}
function beeHome() { G.bee = null; G.beeBtn.classList.remove('on'); G.potsEl.classList.remove('bee'); }
function beeTo(i) {
  const pl = G.g.pots[i];
  if (!pl || stageOf(pl, G.t) !== MAX) { sfx.miss(); return; }
  sfx.wgBuzz();
  flyBee(i);
  if (G.bee.first < 0 || G.bee.first === i) { G.bee.first = i; return; }
  const a = G.g.pots[G.bee.first], c = crossOf(a.c, pl.c);
  beeHome();
  if (!c) { later(() => sfx.miss(), 500); return; }
  const fresh = !G.g.colors.includes(c);
  if (fresh) G.g.colors.push(c);
  save();
  later(() => {
    sfx.magic();
    sparkleAt(i, 14);
    // a seed packet of the new color pops up
    const st = G.el.stage.getBoundingClientRect(), b = G.potsEl.children[i].getBoundingClientRect();
    const pk = cvBtn('wg-packet', Math.round(G.u * 0.8), Math.round(G.u), (x, w, h) => { rr(x, 3, 3, w - 6, h - 6, 8); fillInk(x, '#FFFFFF', 3); x.translate(w / 2, h * 0.5); drawHead(x, 'poppy', c, w * 0.8, 1.5); });
    pk.tabIndex = -1;
    G.el.stage.append(pk);
    const x0 = b.left - st.left + b.width / 2 - G.u * 0.4, y0 = b.top - st.top + G.u * 0.4;
    const run = pk.animate([{ transform: `translate(${x0}px, ${y0}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x0}px, ${y0 - G.u * 0.6}px) scale(1.2)`, opacity: 1, offset: 0.3 }, { transform: `translate(${x0}px, ${y0 - G.u * 0.8}px) scale(1)`, opacity: 1, offset: 0.8 }, { transform: `translate(${x0}px, ${y0 - G.u}px) scale(1)`, opacity: 0 }],
      { duration: REDUCED ? 1 : 2200, easing: 'ease-out' });
    run.onfinish = run.oncancel = () => pk.remove();
    if (fresh) say(W_.newColor);
  }, 700);
}
function flyBee(i) {
  if (REDUCED) return;
  const b = G.potsEl.children[i].getBoundingClientRect(), bb = G.beeBtn.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (bb.left + bb.width / 2), dy = b.bottom - G.u * 2.6 - (bb.top + bb.height / 2);
  G.beeBtn.animate([{ translate: '0 0' }, { translate: `${dx * 0.5}px ${dy * 0.5 - 40}px`, offset: 0.4 }, { translate: `${dx}px ${dy}px`, offset: 0.7 }, { translate: '0 0' }], { duration: 1400, easing: 'ease-in-out' });
}
// The neighbour's request: a flower of a kind and color, kept until she's given one. A new one comes the next day.
// It's always one she can grow in a few days: one growing in a pot if there is one (the pot gets a heart), else one
// she can plant now, in a new color only once she has its seeds. An old request she couldn't meet makes way for one.
const canGrow = (g, k, c) => ['tulip', 'daisy', 'poppy', ...g.kinds].includes(k) && (BASE.includes(c) || g.colors.includes(c));
const wished = (pl, rq) => !!(pl && rq && pl.k === rq.k && pl.c === rq.c);
function request() {
  if (G.level !== 6) return null;
  const g = G.g, t = G.t;
  if (g.req && !canGrow(g, g.req.k, g.req.c)) g.req = null;
  if (!g.req && g.reqDone !== t) {
    const growing = g.pots.filter((p) => p && stageOf(p, t) < MAX && canGrow(g, p.k, p.c));
    const all = growing.length ? growing : ['tulip', 'daisy', 'poppy'].flatMap((k) => [...BASE, ...g.colors].map((c) => ({ k, c })));
    const f = all[(t * 5) % all.length];
    g.req = { k: f.k, c: f.c, d: t };
    save();
  }
  return g.req;
}
function tapBunny() {
  if (!G.open) return;
  idle();
  const rq = request();
  if (!rq) { sfx.hello(4); boing(G.bunny, 'none', 1.08); return; }
  const i = G.g.pots.findIndex((p) => wished(p, rq) && stageOf(p, G.t) === MAX);
  if (i < 0) {
    // not ready yet: she asks again, and the pot it's growing in gives a little hop
    sfx.hello(2);
    nudge(G.bunny);
    say(W_.ask);
    const w = G.g.pots.findIndex((p) => wished(p, rq));
    if (w >= 0) later(() => nudge(G.potsEl.children[w]), 600);
    return;
  }
  // a matching flower: off it goes across the street
  const pl = G.g.pots[i];
  G.g.pots[i] = null;
  G.g.seen[i] = -1;
  G.g.book = [...G.g.book, { k: pl.k, c: pl.c, d: G.t }].slice(-300);
  G.g.req = null;
  G.g.reqDone = G.t;
  const gift = !G.g.kinds.includes('sunflower');
  if (gift) G.g.kinds = ['sunflower'];
  save();
  earned();
  drawPots();
  drawBunnyNow();
  sfx.match();
  sparkle(...mid(G.bunny), [COLORS[pl.c], ...SPARKS], 14, 70);
  boing(G.bunny, 'none', 1.15);
  later(() => { sfx.fanfare(); say(gift ? W_.gift : W_.thankYou); }, 500);
}

addGame({
  id: 'windowsill-garden',
  name: W_.name,
  tile: {
    color: '#E4F6D8',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 76V44" stroke="#2A3350" stroke-width="9" stroke-linecap="round"/><path d="M60 76V44" stroke="#4FB548" stroke-width="5" stroke-linecap="round"/>
      <path d="M60 66c-8-10-20-10-24-6 6 9 16 10 24 6Z" fill="#6CCB5F" ${INKLINE}/><path d="M60 60c8-10 20-10 24-6-6 9-16 10-24 6Z" fill="#6CCB5F" ${INKLINE}/>
      ${Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return `<circle cx="${(60 + Math.sin(a) * 15).toFixed(1)}" cy="${(34 - Math.cos(a) * 15).toFixed(1)}" r="12" fill="#FF8FB1" stroke="#2A3350" stroke-width="6"/>`; }).join('')}
      ${Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return `<circle cx="${(60 + Math.sin(a) * 15).toFixed(1)}" cy="${(34 - Math.cos(a) * 15).toFixed(1)}" r="12" fill="#FF8FB1"/>`; }).join('')}
      <circle cx="60" cy="34" r="10" fill="#FFD447" ${INKLINE}/>
      <circle cx="56.5" cy="33" r="1.8" fill="#2A3350"/><circle cx="63.5" cy="33" r="1.8" fill="#2A3350"/><path d="M57 37q3 2.5 6 0" fill="none" ${INKLINE} stroke-width="2"/>
      <path d="M34 82h52l-7 32H41Z" fill="#E57A4E" ${INKLINE}/><rect x="29" y="74" width="62" height="12" rx="4" fill="#F29466" ${INKLINE}/>
      <circle cx="53" cy="98" r="2.4" fill="#2A3350"/><circle cx="67" cy="98" r="2.4" fill="#2A3350"/><path d="M55 103q5 4 10 0" fill="none" ${INKLINE} stroke-width="2.4"/>
      <path d="M96 12c-5 8-7 11-7 14a7 7 0 0 0 14 0c0-3-2-6-7-14Z" fill="#7FC8F8" ${INKLINE}/>
    </svg>`,
  },
  css: `
    #game-windowsill-garden .wg-stage > * { position: absolute; left: 0; top: 0; }
    #game-windowsill-garden .wg-bg { pointer-events: none; }
    #game-windowsill-garden .wg-cal { display: flex; align-items: flex-end; gap: 10px; pointer-events: none; }
    #game-windowsill-garden .wg-card {
      position: relative; display: flex; flex-direction: column; align-items: center; border-radius: 14px; background: #fff;
      box-shadow: 0 0 0 3px #2A3350, var(--shadow); color: #2A3350; overflow: hidden; opacity: .78;
    }
    #game-windowsill-garden .wg-card.today { opacity: 1; box-shadow: 0 0 0 3px #2A3350, 0 0 0 7px #FFC83D, var(--shadow); }
    #game-windowsill-garden .wg-card b { align-self: stretch; display: flex; flex-direction: column; align-items: center; background: #FFD9B8; padding: 2px 2px 1px; }
    #game-windowsill-garden .wg-card.today b { background: #BFE6FF; }
    #game-windowsill-garden .wg-card.tomorrow b { background: #D9C8FF; }
    #game-windowsill-garden .wg-card b span { display: flex; align-items: center; gap: 2px; font: 800 calc(var(--ic) * .6)/1 var(--font-display); }
    #game-windowsill-garden .wg-card b svg { width: var(--ic); height: var(--ic); flex: none; }
    #game-windowsill-garden .wg-card em { font-style: normal; }
    #game-windowsill-garden .wg-card small { font: 700 9px/1.25 var(--font-body); opacity: .72; white-space: nowrap; overflow: hidden; max-width: 100%; text-overflow: ellipsis; }
    #game-windowsill-garden .wg-card canvas { flex: 1; min-height: 0; }
    #game-windowsill-garden .wg-night { flex: none; align-self: center; margin-top: 8px; filter: drop-shadow(0 2px 2px rgba(30,41,68,.25)); }
    #game-windowsill-garden .wg-night svg { display: block; width: 100%; height: 100%; }
    #game-windowsill-garden :where(.play-stage) button { appearance: none; border: 0; padding: 0; background: none; cursor: pointer; touch-action: manipulation; font: inherit; color: inherit; }
    #game-windowsill-garden .wg-icon svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 3px 2px rgba(30,41,68,.25)); }
    #game-windowsill-garden .wg-job, #game-windowsill-garden .wg-bee, #game-windowsill-garden .wg-bunny { z-index: 2; }
    #game-windowsill-garden .wg-job { border-radius: 50%; background: rgba(255,255,255,.85); box-shadow: 0 0 0 3px #2A3350, var(--shadow); display: grid; place-items: center; animation: wg-bob 2.6s ease-in-out infinite; }
    #game-windowsill-garden .wg-job.done { animation: none; background: rgba(255,255,255,.5); }
    #game-windowsill-garden .wg-job canvas, #game-windowsill-garden .wg-bee canvas, #game-windowsill-garden .wg-bunny canvas, #game-windowsill-garden .wg-pot canvas { display: block; pointer-events: none; }
    @keyframes wg-bob { 50% { transform: translateY(-6px) rotate(-4deg); } }
    #game-windowsill-garden .wg-bee { animation: wg-bob 1.8s ease-in-out infinite; display: grid; place-items: center; border-radius: 50%; }
    #game-windowsill-garden .wg-bee.on { background: rgba(255,212,71,.45); box-shadow: 0 0 0 4px #FFC83D; }
    #game-windowsill-garden .wg-pot { position: absolute; transform-origin: 50% 100%; }
    #game-windowsill-garden .wg-pot canvas { animation: wg-sway 5s ease-in-out infinite; transform-origin: 50% 100%; }
    #game-windowsill-garden .wg-pot:nth-child(even) canvas { animation-delay: -2.5s; }
    @keyframes wg-sway { 50% { rotate: 1.5deg; } }
    #game-windowsill-garden .wg-pots.bee .wg-pot.bloom { filter: drop-shadow(0 0 10px #FFC83D); }
    #game-windowsill-garden .wg-can { cursor: grab; touch-action: none; z-index: 4; filter: drop-shadow(0 4px 3px rgba(30,41,68,.25)); }
    #game-windowsill-garden .wg-seed { width: 14px; height: 10px; margin: -5px 0 0 -7px; border-radius: 50%; background: #C98B4E; box-shadow: 0 0 0 2px #2A3350; z-index: 5; pointer-events: none; }
    #game-windowsill-garden .wg-drop { width: 9px; height: 12px; margin: -6px 0 0 -4px; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: #7FC8F8; box-shadow: 0 0 0 2px #2A3350; z-index: 5; pointer-events: none; }
    #game-windowsill-garden .wg-fly { z-index: 6; pointer-events: none; }
    #game-windowsill-garden .wg-packet { z-index: 6; pointer-events: none; }
    #game-windowsill-garden .wg-over { inset: 0; z-index: 10; display: grid; place-items: center; background: rgba(30, 41, 68, .45); }
    #game-windowsill-garden .wg-panel {
      position: relative; max-width: calc(100% - 20px); max-height: calc(100% - 20px); overflow: auto; box-sizing: border-box;
      padding: 16px 18px 20px; border-radius: 24px; background: var(--card); color: var(--ink); box-shadow: var(--shadow);
      display: flex; flex-direction: column; align-items: center; gap: 14px;
    }
    #game-windowsill-garden .wg-panel h3 { margin: 4px 56px 0; font: 800 clamp(20px, 3vw, 26px)/1.15 var(--font-display); text-align: center; text-wrap: balance; }
    #game-windowsill-garden .wg-x { position: absolute; right: 10px; top: 10px; }
    #game-windowsill-garden .wg-row { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
    #game-windowsill-garden .wg-choice, #game-windowsill-garden .wg-pick, #game-windowsill-garden .wg-tall {
      border-radius: 18px; background: #FFF8EC; box-shadow: 0 0 0 3px #2A3350, var(--shadow); padding: 4px;
    }
    #game-windowsill-garden .wg-choice canvas, #game-windowsill-garden .wg-pick canvas, #game-windowsill-garden .wg-tall canvas { display: block; pointer-events: none; }
    #game-windowsill-garden .wg-swatches { margin-top: 6px; }
    #game-windowsill-garden .wg-swatch { width: 54px; height: 54px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 3px #2A3350, var(--shadow); }
    #game-windowsill-garden .wg-swatch[aria-pressed="true"] { box-shadow: 0 0 0 3px #2A3350, 0 0 0 7px #FFC83D; transform: scale(1.08); }
    #game-windowsill-garden .wg-pages { display: grid; grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 12px; width: min(560px, 80vw); }
    #game-windowsill-garden .wg-pressed { display: flex; flex-direction: column; align-items: center; padding: 6px; border-radius: 10px; background: #FFF8E6; box-shadow: 0 0 0 2px #E8D8B8; color: #6A5A3A; font: 700 12px/1.2 var(--font-body); }
    #game-windowsill-garden .wg-note { margin: 8px 20px 16px; color: var(--ink-soft); font: 700 16px/1.3 var(--font-body); text-align: center; }
    #game-windowsill-garden .wg-chartgrid { display: grid; grid-template-columns: repeat(var(--n), var(--cell)); gap: 2px 6px; align-items: end; }
    #game-windowsill-garden .wg-chartgrid b { text-align: center; font: 800 15px/1.4 var(--font-display); border-radius: 8px; color: var(--ink-soft); }
    #game-windowsill-garden .wg-chartgrid b.now { background: #FFD447; color: #1E2944; }
    #game-windowsill-garden .wg-chartgrid canvas { border-bottom: 3px solid #D49A5B; }
    #game-windowsill-garden .wg-leaf { touch-action: none; display: block; }
    #game-windowsill-garden .wg-petals canvas { display: block; touch-action: none; }
    #game-windowsill-garden .wg-num { min-width: 86px; min-height: 86px; padding: 8px 12px; border-radius: 20px; background: #FFF8EC; color: #1E2944; box-shadow: 0 0 0 3px #2A3350, var(--shadow); display: flex; flex-direction: column; align-items: center; gap: 4px; }
    #game-windowsill-garden .wg-num b { font: 800 40px/1 var(--font-display); }
    #game-windowsill-garden .wg-num i { font-style: normal; font-size: 10px; letter-spacing: 1px; max-width: 70px; color: #EF3E5C; line-height: 1.1; }
    #game-windowsill-garden .nope { animation: wg-nope .45s ease; }
    @keyframes wg-nope { 25% { transform: translateX(-6px) rotate(-4deg); } 75% { transform: translateX(6px) rotate(4deg); } }
    #game-windowsill-garden .wg-num.right { background: #FFD447; }
    #game-windowsill-garden .wg-shelf { padding-top: 8px; border-top: 6px solid #D49A5B; }
    #game-windowsill-garden .wg-slot { position: relative; display: flex; align-items: flex-end; justify-content: center; }
    #game-windowsill-garden .wg-slot:empty::before { content: ""; width: 60%; height: calc(var(--h) - 6px); margin-bottom: 3px; border-radius: 40px 40px 8px 8px; border: 3px dashed var(--ink-soft); opacity: .7; }
    #game-windowsill-garden .wg-slot canvas { display: block; }
    #game-windowsill-garden .wg-box { gap: 4px; padding: 6px 10px 0; border-radius: 10px; background: linear-gradient(transparent 72%, #E57A4E 72%); box-shadow: inset 0 -3px 0 #2A3350; flex-wrap: nowrap; }
    #game-windowsill-garden .wg-spot { display: flex; align-items: flex-end; justify-content: center; }
    #game-windowsill-garden .wg-spot.gap::before { content: ""; width: 70%; height: 60%; margin-bottom: 30%; border-radius: 50%; border: 3px dashed var(--ink-soft); }
    #game-windowsill-garden .wg-spot.next::before { border-color: #2A3350; background: rgba(255,212,71,.5); animation: wg-pulse 1.2s ease-in-out infinite; }
    @keyframes wg-pulse { 50% { transform: scale(1.12); } }
    #game-windowsill-garden .wg-spot canvas { display: block; }
    #game-windowsill-garden .wg-sizes .size { padding: 4px 8px; }
  `,
  sounds: SOUNDS,
  build,
  show() {
    G.open = true;
    G.level = levelOf();
    renderLevels();
    G.t = today();
    G.g = load();
    labels();
    layout();
    grewSince();
    if (dayDone()) checkDay(); else G.done.hide();
    idle();
  },
  hide() {
    if (!G) return;
    G.open = false;
    if (G.drag) dropCan(null);
    closeOver();
    clearTimeout(G.hintT);
    G.timers.forEach(clearTimeout);
    G.timers = [];
    beeHome();
    G.pouring = false;
    G.el.stage.querySelectorAll('.wg-seed, .wg-drop, .wg-fly, .wg-packet').forEach((x) => x.remove());
    save();
  },
  // back to the iPad on another day: the garden moves on to it
  back() { if (G.open && today() !== G.t) newDay(); },
  layout,
});
