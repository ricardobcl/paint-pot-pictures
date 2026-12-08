// games/snail-parade.js: Snail Parade, a board game to play together. Two snails hop along a number track to a party
// at its end: a big die to tap, and every hop counted aloud with its square's number. A flower means roll again; a
// puddle just splashes. Nobody loses: each snail is cheered in, and both reach the party. Two players side by side,
// or one with a friendly snail that plays by itself. Levels: 1 to 10 in one straight line, with a die of 1 to 3;
// 1 to 20, tapping each hop; and 1 to 100 on a hundred board, with two dice to add and a choice of which snail goes,
// played as two rounds: to a picnic at 50, then on to the party.
const saved = gameStore('snail-parade');
const SART = {};
((ART_DATA.games || {})['snail-parade'] || []).forEach((a) => { SART[a.id] = a; });
const LINE_C = '#2A3350';

// stops: where a round ends on the way, everyone resting there before the next round goes on. The hundred board's
// first round is the track to 50 it replaced, so a game saved on that track carries on as its first round.
const LEVELS = [
  { n: 10, shown: '10', dice: 1, faces: 3, stops: [], label: { en: '1 to 10, a die of 1 to 3', pt: '1 a 10, um dado de 1 a 3' } },
  { n: 20, shown: '20', dice: 1, faces: 6, stops: [], label: { en: '1 to 20, tap each hop', pt: '1 a 20, toca em cada salto' } },
  { n: 100, shown: '100', dice: 2, faces: 6, stops: [50], label: { en: '1 to 100, two dice, a picnic at 50', pt: '1 a 100, dois dados, um piquenique no 50' } },
];
const PLAYERS = [
  { n: 1, shown: '1', label: { en: 'One player, with a friendly snail', pt: 'Um jogador, com um caracol amigo' } },
  { n: 2, shown: '2', label: { en: 'Two players', pt: 'Dois jogadores' } },
];
const SNAILS = [
  { name: { en: 'pink', pt: 'cor-de-rosa' }, shell: ['#FF8FBF', '#FFC9E1'], ring: '#EF3E5C' },
  { name: { en: 'blue', pt: 'azul' }, shell: ['#64B5F0', '#C2E3FB'], ring: '#2F7FD6' },
];
// each ten its own colour, its squares light and deeper in turn, and the square that ends it deeper still
const ROWS = ['#FFD6E6', '#FFF0B3', '#D2F0FF', '#D9F5CF', '#E8DCFF', '#FFE2C7', '#CFF3EA', '#FFD7D2', '#EBF5C4', '#DDE4FF'];
const ROWS2 = ['#FFC2D8', '#FFE68A', '#B8E4FB', '#C2ECB4', '#D8C7FF', '#FFD0A8', '#B2EADD', '#FFC1B9', '#DDEDA2', '#C8D3FF'];
const TENS = ['#FF9EC2', '#FFD54F', '#86CDF5', '#97DB82', '#BFA4FF', '#FFB27A', '#7FD9C4', '#FF9E92', '#C5E070', '#A5B6FF'];

const SAY = {
  turn: { en: 'The {s} snail!', pt: 'O caracol {s}!' },
  tapDie: { en: 'Tap the die!', pt: 'Toca no dado!' },
  sum: { en: '{a} and {b} make {c}!', pt: '{a} mais {b} são {c}!' },
  choose: { en: 'Which snail goes?', pt: 'Que caracol vai andar?' },
  hop: { en: 'Tap the next square for each hop!', pt: 'Toca no quadrado seguinte em cada salto!' },
  flower: { en: 'A flower! Roll again!', pt: 'Uma flor! Lança outra vez!' },
  puddle: { en: 'Splash!', pt: 'Chape!' },
  party: { en: 'Party!', pt: 'Festa!' },
  arrived: { en: 'Hooray! The {s} snail is at the party!', pt: 'Viva! O caracol {s} chegou à festa!' },
  help: { en: "Let's help the {s} snail get there!", pt: 'Vamos ajudar o caracol {s} a chegar!' },
  all: { en: 'Everyone is at the party!', pt: 'Chegaram todos à festa!' },
  rest: { en: 'The {s} snail is at the picnic!', pt: 'O caracol {s} chegou ao piquenique!' },
  picnic: { en: 'Picnic time! Halfway there!', pt: 'Piquenique! Já vamos a meio!' },
};

/* ---------- numbers in words, for the voice ---------- */
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const PT1 = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze',
  'quinze', 'dezasseis', 'dezassete', 'dezoito', 'dezanove'];
const PT10 = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
function numWord(n, l) {
  if (l === 'pt') return n < 20 ? PT1[n] : n >= 100 ? 'cem' : PT10[(n / 10) | 0] + (n % 10 ? ' e ' + PT1[n % 10] : '');
  return n < 20 ? EN1[n] : n >= 100 ? 'one hundred' : EN10[(n / 10) | 0] + (n % 10 ? '-' + EN1[n % 10] : '');
}
const num = (n) => ({ en: numWord(n, 'en'), pt: numWord(n, 'pt') });
// A sentence in both languages, with numbers ({a}: 3) and snail colours ({s}: 0 or 1) filled in.
function words(pair, vars = {}) {
  const out = {};
  ['en', 'pt'].forEach((l) => {
    const s = pair[l].replace(/\{(\w+)\}/g, (m, k) => (!(k in vars) ? m : k === 's' ? SNAILS[vars.s].name[l] : numWord(vars[k], l)));
    out[l] = s.charAt(0).toUpperCase() + s.slice(1);
  });
  return out;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
let G = null;   // the game while it is open
let E = null;   // the screen's parts

const levelOf = (n) => LEVELS.find((x) => x.n === n) || LEVELS[0];
function savedLevel() { const n = saved.get('level', 10); return n === 50 ? 100 : LEVELS.some((x) => x.n === n) ? n : 10; }
function savedPlayers() { const n = saved.get('players', 1); return n === 2 ? 2 : 1; }

/* ---------- drawing ---------- */
function snailArt(i) {
  const a = SART.snail;
  if (!a) return null;
  const colors = a.colors.slice();
  colors[0] = SNAILS[i].shell[0];
  colors[1] = SNAILS[i].shell[1];
  return { ...a, colors };
}
function drawSnail(cv, i, size) {
  const c = fitCanvas(cv, size, size), a = SART.snail;
  c.clearRect(0, 0, size, size);
  if (!a) {   // no art: a round shell on a foot still reads as a snail
    c.fillStyle = SNAILS[i].shell[0];
    c.strokeStyle = LINE_C;
    c.lineWidth = 2;
    c.beginPath(); c.arc(size * 0.45, size * 0.5, size * 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
    return;
  }
  const [bw, bh] = a.box, s = (size * 0.96) / Math.max(bw, bh);
  c.translate((size - bw * s) / 2, (size - bh * s) / 2 + size * 0.04);
  c.scale(s, s);
  drawArt(c, snailArt(i), a, null, clamp(size / 40, 1.5, 2.6) / s);
}
// An Art drawing (a sticker, or this game's own) centred at x, y, size across, onto a canvas.
function artAt(c, a, x, y, size, sticker) {
  if (!a) return;
  const b = artBounds([a]), w = b[2] - b[0], h = b[3] - b[1], s = size / Math.max(w, h);
  c.save();
  c.translate(x - ((b[0] + b[2]) / 2) * s, y - ((b[1] + b[3]) / 2) * s);
  c.scale(s, s);
  drawArt(c, a, a, null, clamp(size / 45, 1.2, 2.2) / s, sticker ? 2.5 / s : undefined);
  c.restore();
}
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[30, 24], [70, 24], [30, 50], [70, 50], [30, 76], [70, 76]] };
function dieSVG(v, used = 0, color = LINE_C) {
  const pts = PIPS[v] || [];
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="22" fill="#FFFFFF" stroke="${LINE_C}" stroke-width="5"/>` +
    pts.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${v > 5 ? 9.5 : 10.5}" fill="${k < used ? 'rgba(42,51,80,.16)' : color}"/>`).join('') + '</svg>';
}
const PERSON = (x, c) => `<circle cx="${x}" cy="13" r="7" fill="${c}" stroke="${LINE_C}" stroke-width="2.5"/><path d="M${x - 10} 36c0-8 4-13 10-13s10 5 10 13z" fill="${c}" stroke="${LINE_C}" stroke-width="2.5" stroke-linejoin="round"/>`;
const playersIcon = (n) => `<svg viewBox="0 0 40 40" aria-hidden="true">${n === 1 ? PERSON(20, '#FF8FBF') : PERSON(11, '#FF8FBF') + PERSON(29, '#64B5F0')}</svg>`;
const HAND = `<svg viewBox="0 0 70 92" aria-hidden="true"><g transform="rotate(-16 24 4)" fill="#FFD3B0" stroke="${LINE_C}" stroke-width="3.5" stroke-linejoin="round">
  <rect x="16" y="3" width="16" height="48" rx="8"/>
  <path d="M14 44c0-6 4-8 8-8h28c6 0 10 4 10 10v14c0 15-10 26-24 26h-2c-12 0-20-9-20-21z"/>
  <path d="M33 37c0-5 3-7 6-7s6 2 6 7M44 39c0-5 3-7 6-7s6 2 6 7" fill="none"/>
  <path d="M15 62c-6-2-9-8-6-13s9-4 13 0l12 10c3 3 2 8-2 9z"/></g></svg>`;
const HAT = `<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 3L6 40h28z" fill="#FFD447" stroke="${LINE_C}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M13 22l14 0M10 31l20 0" stroke="#EF3E5C" stroke-width="4"/><circle cx="20" cy="4" r="4.5" fill="#EF3E5C" stroke="${LINE_C}" stroke-width="2.5"/></svg>`;

/* ---------- the board ---------- */
function measure() {
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 160 || H < 220) return null;
  return G.n > 50 ? gridGeo(W, H) : rowsGeo(W, H);
}
// Ten and twenty: rows of ten, back and forth, from the start leaf to the party, with the dice under them. Ten squares
// in one straight line can't be wider upright, so there they grow taller, and so do the snails and the numbers.
function rowsGeo(W, H) {
  const R = G.n / 10, strip = Math.round(clamp(H * 0.17, 104, 160));
  const garden = { x: 6, y: 4, w: W - 12, h: H - 8 }, box = { x: 6, y: 4, w: W - 12, h: H - strip - 10 }, up = box.h > box.w;
  // ten squares across, with a margin each side for the start, the party and the turns between rows
  const cw = box.w / (up ? 11.6 : 11.9);
  let rh = box.h / R;
  const sw = Math.min(cw * (up ? 0.94 : 0.92), rh * 0.62), sh = Math.min(sw * (R === 1 ? 1.45 : 1.3) * (up ? 1.4 : 1), rh * 0.5);
  const snail = Math.min(sw * (up ? 1.6 : 1.4), rh * 0.58);
  // rows no further apart than they need to be; the garden fills the rest, above and below
  rh = Math.min(rh, (sh + snail) * 1.45 + 24);
  const y0 = box.y + (box.h - rh * R) / 2;
  // each row: the squares sit low in their band, with room above for a snail
  const rowY = (r) => y0 + rh * r + rh * 0.5 + sh * 0.3;
  const colX = (c) => box.x + cw * ((up ? 1.3 : 1.45) + c);
  const dir = (r) => (r % 2 ? -1 : 1);
  const cell = (k) => {   // square k, 1..n
    const r = ((k - 1) / 10) | 0, i = (k - 1) % 10, c = dir(r) > 0 ? i : 9 - i;
    return { k, r, x: colX(c), y: rowY(r), w: sw, h: sh, dir: dir(r) };
  };
  const endR = R - 1, end = dir(endR), pm = cw * (up ? 0.45 : 0.55);
  const start = { x: box.x + cw * (up ? 0.55 : 0.66), y: rowY(0), dir: 1 };
  const party = { x: end > 0 ? box.x + box.w - pm : box.x + pm, y: rowY(endR), dir: end };
  // the garden left free: bands above, between and below the rows
  const top = (r) => rowY(r) - sh / 2 - snail * 0.95, bottom = (r) => rowY(r) + sh / 2 + 6, band = (y0, y1) => ({ x0: box.x + cw * 1.3, x1: box.x + box.w - cw * 1.3, y0, y1 });
  const free = [band(box.y + 4, top(0))];
  for (let r = 0; r + 1 < R; r++) free.push(band(bottom(r), top(r + 1)));
  free.push(band(bottom(R - 1), H - strip - 8));
  return { W, H, R, garden, box, strip, side: false, grid: false, cw, rh, sw, sh, snail, fs: numSize(sw, sh, 0.62), road: up ? Math.min(sh, sw) * 0.62 : sh * 0.62,
    turn: cw * (up ? 0.95 : 1.05), mat: cw * (up ? 0.42 : 0.48), cell, start, party, rowY, colX, dir, free };
}
// A hundred: a hundred board, ten rows of ten, each read left to right like a line in a book. Each row is one ten, in
// its own colour, the tens line up in columns, and a dotted road runs back under each row to the start of the next.
// Sideways the dice stand at the right and the start and the party either side of the board, so it has all the
// height; upright the dice are under it, and the start and the party above and below it, so it has all the width.
function gridGeo(W, H) {
  const side = W > H * 1.1, strip = side ? Math.round(clamp(W * 0.13, 116, 170)) : Math.round(clamp(H * 0.14, 104, 150));
  const garden = { x: 6, y: 4, w: W - 12, h: H - 8 };
  const box = side ? { x: 6, y: 4, w: W - strip - 14, h: H - 8 } : { x: 6, y: 4, w: W - 12, h: H - strip - 10 };
  const cw = box.w / (side ? 12 : 10.3), rh = box.h / (side ? 10.05 : 12.25);
  const sw = cw * 0.92, sh = Math.min(rh * 0.88, sw * 1.15), snail = Math.min(sw * 0.88, sh * 0.95);
  const x0 = box.x + (side ? cw * 1.05 : (box.w - cw * 10) / 2) + cw / 2, y0 = box.y + (side ? (box.h - rh * 10) / 2 : rh * 1.15) + rh / 2;
  const colX = (c) => x0 + cw * c, rowY = (r) => y0 + rh * r, dir = () => 1;
  const cell = (k) => { const r = ((k - 1) / 10) | 0; return { k, r, x: colX((k - 1) % 10), y: rowY(r), w: sw, h: sh, dir: 1 }; };
  const start = side ? { x: box.x + cw * 0.55, y: rowY(0), dir: 1 } : { x: colX(0) + cw * 0.2, y: box.y + rh * 0.95, dir: 1 };
  const party = side ? { x: colX(9) + cw * 0.98, y: rowY(9), dir: 1 } : { x: colX(9) - cw * 0.2, y: rowY(9) + rh * 1.05, dir: 1 };
  // the garden left free: the margins sideways, and beside the start and the party upright
  const free = side ? [{ x0: box.x + 4, x1: box.x + cw * 1.05, y0: rowY(1) - rh * 0.3, y1: box.y + box.h }, { x0: colX(9) + cw * 0.5, x1: box.x + box.w, y0: box.y, y1: rowY(7) + rh * 0.2 }]
    : [{ x0: colX(2), x1: box.x + box.w, y0: box.y + 2, y1: rowY(0) - sh / 2 - 4 }, { x0: box.x + 4, x1: colX(6), y0: rowY(9) + sh / 2 + 4, y1: H - strip - 8 }];
  return { W, H, R: 10, garden, box, strip, side, grid: true, cw, rh, sw, sh, snail, fs: numSize(sw, sh, 0.4), road: sh * 0.5, mat: cw * (side ? 0.46 : 0.6),
    cell, start, party, rowY, colX, dir, free };
}
// The squares' numbers: as big as the square allows, for two digits across it (wide 0.62) or three (0.4).
const numSize = (sw, sh, wide) => Math.round(clamp(Math.min(sh * 0.36, sw * wide), 13, 38));
function roundRect(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function drawBoard(g) {
  const c = fitCanvas(E.board, g.W, g.H), B = g.garden;
  c.clearRect(0, 0, g.W, g.H);
  // the garden
  c.save();
  roundRect(c, B.x, B.y, B.w, B.h, 22);
  c.clip();
  const sky = c.createLinearGradient(0, B.y, 0, g.H);
  sky.addColorStop(0, '#DFF4D4');
  sky.addColorStop(1, '#BFE5A8');
  c.fillStyle = sky;
  c.fillRect(B.x, B.y, B.w, g.H);
  c.fillStyle = 'rgba(255,255,255,.28)';
  for (let k = 0; k < 40; k++) {
    const x = B.x + ((k * 97) % 100) / 100 * B.w, y = B.y + ((k * 61) % 100) / 100 * (g.H - B.y);
    c.beginPath(); c.ellipse(x, y, 7, 3, -0.4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  decorate(c, g);
  c.lineWidth = 3;
  c.strokeStyle = LINE_C;
  roundRect(c, B.x, B.y, B.w, B.h, 22);
  c.stroke();
  c.lineCap = c.lineJoin = 'round';
  const sand = (road) => {
    c.strokeStyle = LINE_C;
    c.lineWidth = g.road + 6;
    c.stroke(road);
    c.strokeStyle = '#F3E2C0';
    c.lineWidth = g.road;
    c.stroke(road);
    c.setLineDash([2, g.sw * 0.34]);
    c.strokeStyle = 'rgba(176,122,74,.35)';
    c.lineWidth = 4;
    c.stroke(road);
    c.setLineDash([]);
  };
  if (g.grid) gridRoad(c, g, sand);
  else {
    // the road: one line through every square, turning at the ends of the rows
    const pts = [g.start, ...Array.from({ length: G.n }, (_, i) => g.cell(i + 1)), g.party];
    const road = new Path2D();
    road.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (Math.abs(a.y - b.y) < 1) road.lineTo(b.x, b.y);
      else {   // down to the next row, round the end
        const ex = a.x + a.dir * g.turn;
        road.bezierCurveTo(ex, a.y, ex, b.y, b.x, b.y);
      }
    }
    sand(road);
  }
  // the start: a big leaf
  const lf = Math.min(g.cw * 0.58, g.snail * 0.7);
  c.save();
  c.translate(g.start.x, g.start.y);
  c.rotate(-0.25);
  c.fillStyle = '#7ACB5B';
  c.strokeStyle = LINE_C;
  c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(0, 0, lf, lf * 0.55, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = '#4E9E3A';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(-lf * 0.8, 0); c.lineTo(lf * 0.8, 0); c.stroke();
  c.restore();
  // the squares, numbered, a colour for each ten
  const fs = g.fs;
  c.font = `800 ${fs}px ${getComputedStyle(E.stage).getPropertyValue('--font-display') || 'sans-serif'}`;
  for (let k = 1; k <= G.n; k++) {
    const q = g.cell(k), r = q.r % ROWS.length, ten = k % 10 === 0, rad = Math.min(14, q.w * 0.22);
    c.fillStyle = ten ? TENS[r] : k % 2 ? ROWS[r] : ROWS2[r];
    c.strokeStyle = LINE_C;
    c.lineWidth = ten ? 3.5 : 2.5;
    roundRect(c, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, rad);
    c.fill();
    if (G.stops.includes(k)) picnicCloth(c, q, rad);
    c.stroke();
    const sp = G.specials[k];
    if (g.grid) {   // small squares: the flower or the puddle in the room above the number
      const top = q.y - q.h / 2 + 3, room = q.y + q.h / 2 - fs * 1.02 - top;
      if (sp === 'flower') artAt(c, STICKS.get('flower'), q.x, top + room / 2, Math.min(q.w * 0.8, room), true);
      if (sp === 'puddle') artAt(c, SART.puddle, q.x, top + room / 2, Math.min(q.w * 0.9, room * 1.9));
    } else {
      if (sp === 'flower') artAt(c, STICKS.get('flower'), q.x, q.y - q.h * 0.12, Math.min(q.w, q.h) * 0.8, true);
      if (sp === 'puddle') artAt(c, SART.puddle, q.x, q.y - q.h * 0.05, q.w * 0.92);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 4;
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.fillStyle = LINE_C;
    const ny = q.y + q.h / 2 - fs * 0.62;
    c.strokeText(String(k), q.x, ny);
    c.fillText(String(k), q.x, ny);
  }
  // the party at the end: balloons, a cake and bunting
  const P = g.party, ps = Math.min(g.cw * 1.3, g.rh * 0.9, 170);
  c.fillStyle = '#FFF6D6';
  c.strokeStyle = LINE_C;
  c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(P.x, P.y + g.sh * 0.08, g.mat, Math.max(g.sh * 0.42, 18), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  if (g.grid && !g.side) {   // under the last row: the balloons and the cake beside the mat
    const bx = P.x - g.mat - ps * 0.5, by = P.y + g.sh * 0.08;
    artAt(c, STICKS.get('balloon'), bx - ps * 0.2, by - ps * 0.22, ps * 0.5, true);
    artAt(c, STICKS.get('balloon'), bx + ps * 0.12, by - ps * 0.3, ps * 0.44, true);
    artAt(c, STICKS.get('cupcake'), bx + ps * 0.02, by + ps * 0.06, ps * 0.38, true);
    return;
  }
  artAt(c, STICKS.get('balloon'), P.x - ps * 0.2, P.y - g.snail * 0.75 - ps * 0.3, ps * 0.5, true);
  artAt(c, STICKS.get('balloon'), P.x + ps * 0.2, P.y - g.snail * 0.75 - ps * 0.42, ps * 0.44, true);
  artAt(c, STICKS.get('cupcake'), P.x, P.y - g.snail * 0.62, ps * 0.4, true);
}
// The hundred board's roads: each row a straight road, and from its end a dotted road back under it, to the start of
// the next row. The start leaf joins the first square and the last square the party.
function gridRoad(c, g, sand) {
  const road = new Path2D(), a = g.cell(1), z = g.cell(G.n);
  road.moveTo(g.start.x, g.start.y);
  if (g.side) road.lineTo(a.x, a.y); else road.bezierCurveTo(g.start.x, a.y, g.start.x, a.y, a.x, a.y);
  for (let r = 0; r < 10; r++) { road.moveTo(g.colX(0), g.rowY(r)); road.lineTo(g.colX(9), g.rowY(r)); }
  road.moveTo(z.x, z.y);
  if (g.side) road.lineTo(g.party.x, g.party.y); else road.bezierCurveTo(z.x, g.party.y, z.x, g.party.y, g.party.x, g.party.y);
  sand(road);
  const room = Math.min(g.box.x + g.box.w - g.colX(9) - g.sw / 2, g.colX(0) - g.sw / 2 - g.box.x) - 5;
  const back = new Path2D(), d = clamp(room / 1.1, 3, Math.min(g.cw * 0.3, 16));
  for (let r = 0; r < 9; r++) {
    const y = g.rowY(r), m = y + g.rh / 2, y2 = g.rowY(r + 1), xr = g.colX(9) + g.sw / 2, xl = g.colX(0) - g.sw / 2;
    back.moveTo(xr - 4, y);
    back.bezierCurveTo(xr + d * 1.4, y, xr + d * 1.4, m, xr - 4, m);
    back.lineTo(xl + 4, m);
    back.bezierCurveTo(xl - d * 1.4, m, xl - d * 1.4, y2, xl + 4, y2);
  }
  c.strokeStyle = '#B07A4A';
  c.lineWidth = 3;
  c.setLineDash([1, 8]);
  c.stroke(back);
  c.setLineDash([]);
}
// A stop on the way: a red and white picnic cloth, and a doughnut for the snails.
function picnicCloth(c, q, rad) {
  c.save();
  roundRect(c, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, rad);
  c.clip();
  c.fillStyle = '#FFFFFF';
  c.fillRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h);
  c.fillStyle = 'rgba(239,62,92,.42)';
  const n = 5, sx = q.w / n, sy = q.h / n;
  for (let i = 0; i < n; i += 2) {
    c.fillRect(q.x - q.w / 2 + i * sx, q.y - q.h / 2, sx, q.h);
    c.fillRect(q.x - q.w / 2, q.y - q.h / 2 + i * sy, q.w, sy);
  }
  c.restore();
  artAt(c, STICKS.get('donut'), q.x, q.y - q.h * 0.18, Math.min(q.w, q.h) * 0.48, true);
}

// Flowers, trees, bugs and the sun, in the garden the track leaves free. The same garden each time.
function decorate(c, g) {
  let seed = G.n * 7 + 3;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const kinds = ['flower', 'tree', 'flower', 'butterfly', 'ladybug', 'flower', 'bee', 'tree', 'flower', 'bird'];
  g.free.forEach(({ x0, x1, y0, y1 }, b) => {
    if (x1 - x0 < y1 - y0) {   // a column, down a margin
      const size = Math.min((x1 - x0) * 0.86, 140), n = Math.floor((y1 - y0) / (size * 1.4));
      if (size < 40) return;
      for (let k = 0; k < n; k++) {
        const kind = kinds[(k * 3 + b * 5 + G.n) % kinds.length], sz = size * (kind === 'tree' ? 1 : 0.6 + rnd() * 0.25);
        artAt(c, STICKS.get(kind), (x0 + x1) / 2, y0 + ((y1 - y0) * (k + 0.5)) / n, sz, true);
      }
      return;
    }
    const H0 = y1 - y0, lines = H0 > 300 ? 2 : 1;
    for (let ln = 0; ln < lines; ln++) {
      const ya = y0 + (H0 * ln) / lines, yb = y0 + (H0 * (ln + 1)) / lines, h = yb - ya;
      if (h < 46) return;
      const size = Math.min(h * 0.86, 140);
      const n = Math.max(1, Math.floor((x1 - x0) / (size * 1.25)));
      for (let k = 0; k < n; k++) {
        let kind = kinds[(k * 3 + b * 5 + ln * 7 + G.n) % kinds.length];
        if (b === 0 && ln === 0 && k === 0 && h > 70) kind = 'sun';
        const sz = size * (kind === 'tree' ? 1 : kind === 'sun' ? 0.8 : 0.55 + rnd() * 0.25);
        const x = x0 + ((x1 - x0) * (k + 0.5)) / n + (rnd() - 0.5) * size * 0.4, y = yb - sz / 2 - (kind === 'butterfly' || kind === 'bird' || kind === 'sun' ? h - sz : 0) * rnd();
        artAt(c, STICKS.get(kind), x, Math.max(ya + sz / 2, y), sz, true);
      }
    }
  });
}

/* ---------- the snails ---------- */
function spotOf(g, i) {
  const p = spotRaw(g, i), half = g.snail * 0.5 * (p.k || 1);
  p.x = clamp(p.x, g.box.x + half, g.box.x + g.box.w - half);
  return p;
}
function spotRaw(g, i) {
  const p = G.pos[i];
  if (p <= 0) return { x: g.start.x + (i ? g.cw * 0.08 : -g.cw * 0.05), y: g.start.y - g.snail * (i ? 0.02 : 0.3), dir: 1 };
  // at the party they're a little smaller, side by side on its mat
  if (p > G.n) return { x: g.party.x + (i ? 1 : -1) * g.cw * (g.grid ? 0.3 : 0.16), y: g.party.y + g.sh * 0.12 - (i || g.grid ? 0 : g.snail * 0.3), dir: i ? -1 : 1, k: g.grid ? 0.9 : 0.74 };
  const q = g.cell(p), both = G.pos[0] === G.pos[1];
  // on the hundred board a snail stands on its square, and two on one square share it, side by side
  // (its foot just clear of the number: the drawing reaches 0.1 of a snail below the point it stands on)
  if (g.grid) return { x: q.x + (both ? (i ? 1 : -1) * q.w * 0.28 : 0), y: q.y + q.h / 2 - g.fs * 1.02 - 2 - g.snail * 0.106, dir: both && i ? -1 : 1, k: both ? 0.84 : 1 };
  return { x: q.x + (both ? (i ? 1 : -1) * q.w * 0.18 : 0), y: q.y - q.h * 0.12 - (both && !i ? g.snail * 0.16 : 0), dir: q.dir };
}
const snailT = (x, y, s) => `translate(${(x - s / 2).toFixed(1)}px, ${(y - s * 0.78).toFixed(1)}px)`;
function placeSnail(i, fly) {
  const g = G.geo, S = E.snails[i], p = spotOf(g, i), s = g.snail;
  if (S.size !== s) { drawSnail(S.cv, i, s); S.size = s; S.el.style.width = S.el.style.height = s + 'px'; }
  S.cv.style.transform = p.dir < 0 ? 'scaleX(-1)' : '';
  const k = p.k || 1, from = S.at, to = snailT(p.x, p.y, s) + (k !== 1 ? ` scale(${k})` : '');
  S.el.getAnimations().forEach((a) => a.cancel());
  S.el.style.transform = to;
  S.el.style.zIndex = i === G.mover ? 6 : 5;
  S.at = to;
  S.x = p.x;
  S.y = p.y;
  if (fly && from && from !== to && !REDUCED) {
    const at = G.pos[i], lift = g.snail * 0.45;
    if (g.grid && at > 10 && at <= G.n && at % 10 === 1) {
      // to the next row of the hundred board: back along the dotted road under the row, like a typewriter's return
      const m = g.rowY((at - 2) / 10 | 0) + g.rh / 2, xr = g.colX(9) + g.sw / 2, xl = g.colX(0) - g.sw / 2;
      S.el.animate([{ transform: from }, { transform: snailT(xr, m, s), offset: 0.22 }, { transform: snailT(xl, m, s), offset: 0.78 }, { transform: to }],
        { duration: 620, easing: 'ease-in-out' });
    } else {
      S.el.animate([{ transform: from }, { transform: `${to} translateY(${-lift}px) scale(1.05, .95)`, offset: 0.5 }, { transform: to }],
        { duration: 360, easing: 'ease-in-out' });
    }
  }
  // the hat sits on the top of the shell (the box's middle is 0.28 of a size above the foot)
  const h = E.hats[i], hw = s * 0.34 * k, sx = p.x + (p.dir < 0 ? 0.08 : -0.08) * s * k, sy = p.y - 0.28 * s - 0.23 * s * k;
  h.style.width = Math.round(hw) + 'px';
  h.style.left = Math.round(sx - hw / 2) + 'px';
  h.style.top = Math.round(sy - hw * 1.05) + 'px';
  h.hidden = G.pos[i] <= G.n;
}
const hopIn = (el, base) => { if (!REDUCED) el.animate([{ transform: base }, { transform: `${base} translateY(-22%)`, offset: 0.4 }, { transform: base }], { duration: 440, easing: 'ease-out' }); };

/* ---------- the strip: both snails' pictures, and the die ---------- */
// Under the board, or, beside the hundred board sideways, down its right side.
function layoutStrip(g) {
  const S = E.strip, h = g.strip;
  S.classList.toggle('side', g.side);
  Object.assign(S.style, g.side ? { left: g.W - h - 6 + 'px', top: '0px', width: h + 'px', height: g.H + 'px' }
    : { left: '0px', top: g.H - h - 2 + 'px', width: g.W + 'px', height: h + 'px' });
  // two dice have their sum above them: room for it
  const sumFont = Math.round(clamp(h * (g.side ? 0.14 : 0.2), 16, 30)), ps = Math.round(clamp(h * (g.side ? 0.62 : 0.7), 64, 116));
  const die = Math.round(clamp(g.side ? Math.min(h * 0.66, (g.H - ps * 2 - sumFont * 1.5 - 70) / 2.2)
    : G.dice > 1 ? Math.min(h * 0.78, h - sumFont * 1.5 - 18) : h * 0.78, 56, 128));
  E.dice.forEach((d) => { d.style.width = d.style.height = die + 'px'; });
  E.dice[1].hidden = G.dice < 2;
  E.faces.forEach((f, i) => {
    f.style.width = f.style.height = ps + 'px';
    drawSnail(f.querySelector('canvas'), i, Math.round(ps * 0.86));
  });
  E.sum.style.fontSize = sumFont + 'px';
}
function markTurn() {
  const who = G.mover ?? moverFor(G.turn);
  // where things stand, for anyone looking at the page
  Object.assign(E.stage.dataset, { pos: G.pos.join(), turn: G.turn, phase: G.phase, players: G.players, goal: G.goal,
    flowers: Object.keys(G.specials).filter((k) => G.specials[k] === 'flower').join(),
    square: G.geo ? `${Math.round(G.geo.sw)}x${Math.round(G.geo.sh)}` : '',
    // the hundred board's first square, and the steps to the next column and row
    grid: G.geo && G.geo.grid ? [G.geo.colX(0), G.geo.rowY(0), G.geo.cw, G.geo.rh].map((v) => v.toFixed(1)).join() : '' });
  E.faces.forEach((f, i) => {
    f.classList.toggle('on', i === who && G.phase !== 'done' && G.phase !== 'rest');
    f.classList.toggle('home', G.pos[i] > G.n);
    f.classList.toggle('auto', i === 1 && G.players === 1);
  });
  const col = SNAILS[who] ? SNAILS[who].ring : LINE_C;
  E.dice.forEach((d) => { d.style.setProperty('--ring', col); });
  E.dice.forEach((d) => d.classList.toggle('ready', G.phase === 'roll' && !isAuto()));
}
function showDice(vals, used = 0) {
  const col = SNAILS[G.mover ?? moverFor(G.turn)].ring;
  let left = used;
  E.dice.forEach((d, k) => {
    if (k >= G.dice) return;
    const v = vals[k] || 1, u = Math.max(0, Math.min(v, left));
    left -= u;
    d.innerHTML = dieSVG(v, u, col);
    d.dataset.v = v;
  });
}

/* ---------- turns ---------- */
function setPhase(p) { G.phase = p; E.stage.dataset.phase = p; }
// Where this round ends: the party, or a stop on the way. A snail there waits for the other.
const home = (i) => G.pos[i] >= G.goal;
const goalAfter = (L, at) => L.stops.find((k) => k > at) || L.n + 1;
// The snail a turn moves: the player's own, or, once it is home, the other one.
function moverFor(turn) { return home(turn) ? 1 - turn : turn; }
// The friendly snail plays its own turns, while both snails are still on the way.
const isAuto = () => G.players === 1 && G.turn === 1 && !home(0) && !home(1);
function newGame(level, players) {
  const L = levelOf(level);
  begin(L, players, [0, 0], 0, makeSpecials(L.n), goalAfter(L, 0));
  save();
}
function begin(L, players, pos, turn, specials, goal) {
  stopAll();
  G = { level: L.n, n: L.n, dice: L.dice, faces: L.faces, stops: L.stops, players, pos, turn, specials, goal, phase: 'roll', roll: [], left: 0, used: 0,
    mover: null, timers: new Set(), hintT: 0, hints: 0, away: false, said: -1, geo: null };
  E.done.hide();
  E.rest.hide();
  renderTools();
  relayout(false);
  showDice([1, 1]);
  beginTurn(true);
}
function makeSpecials(n) {
  const out = {}, per = 2;
  for (let r = 0; r < n / 10; r++) {
    const free = [];
    for (let k = r * 10 + 2; k <= r * 10 + 9 && k < n; k++) free.push(k);
    shuffle(free);
    const taken = [];
    for (const k of free) {
      if (taken.length >= per) break;
      if (taken.some((t) => Math.abs(t - k) < 2)) continue;
      taken.push(k);
    }
    taken.forEach((k, i) => { out[k] = i % 2 ? 'puddle' : 'flower'; });
  }
  return out;
}
function save() {
  if (!G) return;
  saved.set('level', G.level);
  saved.set('players', G.players);
  saved.set('game', { level: G.level, pos: G.pos, turn: G.turn, specials: G.specials, goal: G.goal, over: G.phase === 'done' });
}
// A game saved before: its positions, whose turn, where its round ends, and its flowers and puddles, if they all make
// sense. A round that ended at a stop carries on from there. A game on the old track to 50 is the hundred board's
// first round.
function restore(level, players) {
  const s = saved.get('game', null), L = levelOf(level), n = L.n;
  if (!s || typeof s !== 'object' || s.over || !Array.isArray(s.pos) || s.pos.length !== 2) return false;
  const old = s.level === 50 && level === 100;
  if (s.level !== level && !old) return false;
  if (!s.pos.every((p) => Number.isInteger(p) && p >= 0 && p <= (old ? 51 : n + 1)) || (s.turn !== 0 && s.turn !== 1)) return false;
  const pos = s.pos.map((p) => (old ? Math.min(p, 50) : p));
  let goal = old ? 50 : s.goal === undefined ? goalAfter(L, 0) : s.goal;
  if (goal !== n + 1 && !L.stops.includes(goal)) return false;
  if (pos.some((p) => p > goal) || pos.every((p) => p >= goal && goal > n)) return false;
  let turn = s.turn;
  if (pos.every((p) => p >= goal)) { goal = goalAfter(L, goal); turn = 0; }
  const sp = {};
  if (s.specials && typeof s.specials === 'object') Object.entries(s.specials).forEach(([k, v]) => { const q = +k; if (Number.isInteger(q) && q > 1 && q < n && !L.stops.includes(q) && (v === 'flower' || v === 'puddle')) sp[q] = v; });
  if (old) Object.entries(makeSpecials(n)).forEach(([k, v]) => { if (+k > 50) sp[k] = v; });
  begin(L, players, pos, turn, sp, goal);
  if (old) save();
  return true;
}
function beginTurn(first) {
  if (!G) return;
  if (home(0) && home(1)) { if (G.goal > G.n) allHome(); else rested(); return; }
  setPhase('roll');
  G.mover = null;
  G.used = 0;
  hideNext();
  clearGhosts();
  markTurn();
  showDice(G.roll.length ? G.roll : [G.faces > 3 ? 6 : 3, 5]);
  const m = moverFor(G.turn);
  if (isAuto()) { later(() => { if (isAuto()) roll(); }, first ? 1600 : 1100); return; }
  // two players hear whose turn it is; one player hears it at the start
  if (first || (G.players === 2 && G.said !== G.turn)) {
    G.said = G.turn;
    later(() => { if (G.phase === 'roll') say(first ? { en: words(SAY.turn, { s: m }).en + ' ' + SAY.tapDie.en, pt: words(SAY.turn, { s: m }).pt + ' ' + SAY.tapDie.pt } : words(SAY.turn, { s: m })); }, first ? 700 : 300);
  }
  armHint();
}
function roll() {
  if (!G || G.phase !== 'roll') return;
  setPhase('rolling');
  clearTimeout(G.hintT);
  hideHand();
  markTurn();
  const vals = Array.from({ length: G.dice }, () => rand(1, G.faces));
  G.roll = vals;
  sfx.snailRoll();
  E.sum.hidden = true;
  if (!REDUCED) E.dice.forEach((d, k) => { if (k < G.dice) d.animate([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-200deg) scale(1.15)', offset: 0.5 }, { transform: 'rotate(-360deg) scale(1)' }], { duration: 650, easing: 'ease-out' }); });
  for (let t = 0; t < 6; t++) later(() => showDice(Array.from({ length: G.dice }, () => rand(1, G.faces))), t * 90);
  later(() => rolled(vals), 640);
}
function rolled(vals) {
  showDice(vals);
  sfx.snailLand();
  const total = vals.reduce((a, b) => a + b, 0);
  if (vals.length > 1) {
    E.sum.innerHTML = `<span>${vals[0]}</span><span>+</span><span>${vals[1]}</span><span>=</span><b>${total}</b>`;
    E.sum.hidden = false;
    say(words(SAY.sum, { a: vals[0], b: vals[1], c: total }));
  } else say(num(total));
  G.total = total;
  if (G.dice > 1 && !home(0) && !home(1) && G.pos[0] !== G.pos[1]) {
    later(() => choose(), vals.length > 1 ? 1500 : 800);
    return;
  }
  later(() => go(moverFor(G.turn)), vals.length > 1 ? 1500 : 800);
}
// Two dice: either snail may take the hops. Ghosts show where each would land.
function choose() {
  setPhase('choose');
  G.mover = null;
  markTurn();
  placeGhosts();
  if (isAuto()) {
    // the friendly snail chooses: a flower if it can reach one, else whoever is behind
    let pick = [0, 1].find((i) => G.specials[landing(i)] === 'flower');
    if (pick === undefined) pick = G.pos[0] <= G.pos[1] ? 0 : 1;
    later(() => { if (G.phase === 'choose' && isAuto()) go(pick); }, 1300);
    return;
  }
  say(SAY.choose);
  armHint();
}
// Where snail i would land with this roll: no further than the end of the round.
const landing = (i) => Math.min(G.goal, G.pos[i] + G.total);
function placeGhosts() {
  [0, 1].forEach((i) => {
    const to = landing(i), g = G.geo;
    const p = to > G.n ? g.party : g.cell(to), el = E.ghosts[i];
    el.style.setProperty('--ring', SNAILS[i].ring);
    el.style.left = Math.round(p.x - g.sw * 0.55) + 'px';
    el.style.top = Math.round(p.y - (to > G.n ? g.sh * 0.6 : g.sh * 0.55)) + 'px';
    el.style.width = Math.round(g.sw * 1.1) + 'px';
    el.style.height = Math.round(to > G.n ? g.sh * 1.2 : g.sh * 1.1) + 'px';
    el.hidden = false;
    E.snails[i].el.classList.add('pick');
  });
}
function clearGhosts() { E.ghosts.forEach((el) => { el.hidden = true; el.classList.remove('nudge'); }); E.snails.forEach((s) => s.el.classList.remove('pick')); }
function nudgeGhosts() {
  E.ghosts.forEach((el) => { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); });
  later(() => E.ghosts.forEach((el) => el.classList.remove('nudge')), 900);
}
function go(i) {
  if (!G) return;
  clearGhosts();
  G.mover = i;
  G.left = G.total;
  G.used = 0;
  markTurn();
  // tapping each hop is for the middle level, on her own turns
  G.manual = G.level === 20 && !isAuto();
  if (G.manual) {
    setPhase('hop');
    showNext();
    armHint();
    if (!G.shownHop) { G.shownHop = true; later(() => { if (G.phase === 'hop') hint(); }, 1400); }
  } else {
    setPhase('moving');
    later(step, 200);
  }
}
const hopMs = () => (settings.sound ? 640 : 420);
function step() {
  if (!G || (G.phase !== 'moving' && G.phase !== 'hop')) return;
  const i = G.mover, to = G.pos[i] + 1;
  G.pos[i] = to;
  G.left--;
  G.used++;
  E.stage.dataset.pos = G.pos.join();
  showDice(G.roll, G.used);
  placeSnail(i, true);
  if (Math.abs(G.pos[1 - i] - to) <= 1) placeSnail(1 - i, false);
  if (to > G.n) {
    G.left = 0;
    setPhase('moving');
    sfx.snailHop(10);
    say(SAY.party);
    hideNext();
    later(() => arrived(i), 520);
    return;
  }
  sfx.snailHop((to - 1) % 10);
  say(num(to));
  popNumber(to);
  if (to >= G.goal) {   // a stop: the rest of the hops wait for the next round
    G.left = 0;
    hideNext();
    setPhase('moving');
    later(() => atStop(i), 700);
    return;
  }
  if (G.left > 0) {
    // (back to the start of the next row on the hundred board takes the snail a little longer)
    if (G.phase === 'hop') { showNext(); armHint(); } else later(step, hopMs() + (G.n > 50 && to % 10 === 1 ? 260 : 0));
    return;
  }
  hideNext();
  setPhase('moving');
  later(landed, 450);
}
// Where the hops ended: a flower to roll again, a puddle to splash in, or the next turn.
function landed() {
  if (!G) return;
  const i = G.mover, at = G.pos[i], sp = G.specials[at];
  save();
  if (sp === 'flower') {
    sfx.magic();
    const [x, y] = screenAt(E.snails[i].x, E.snails[i].y);
    sparkle(x, y - 20, ['#FF8FB1', '#FFD447', '#B98CFF', '#7FD1FF'], 10, 60);
    hopIn(E.snails[i].el, E.snails[i].at);
    say(SAY.flower);
    later(() => { G.said = G.turn; beginTurn(false); }, 1500);
    return;
  }
  if (sp === 'puddle') {
    sfx.snailSplash();
    const [x, y] = screenAt(E.snails[i].x, E.snails[i].y);
    sparkle(x, y, ['#7FC8F5', '#B8E3FB', '#FFFFFF', '#4BA6E6'], 12, 50);
    hopIn(E.snails[i].el, E.snails[i].at);
    say(SAY.puddle);
    later(nextTurn, 1300);
    return;
  }
  later(nextTurn, 250);
}
function nextTurn() { if (!G) return; G.turn = 1 - G.turn; save(); beginTurn(false); }
// A snail at the party: everyone cheers, and if the other is still on the way, they help it there.
function arrived(i) {
  if (!G) return;
  save();
  placeSnail(i, false);
  sfx.snailCheer();
  const [x, y] = screenAt(G.geo.party.x, G.geo.party.y);
  sparkle(x, y - 30, SPARKS, 12, 80);
  E.faces.forEach((f) => hopIn(f, ''));
  [0, 1].forEach((k) => later(() => hopIn(E.snails[k].el, E.snails[k].at), 150 + k * 150));
  if (G.pos[0] > G.n && G.pos[1] > G.n) { say(words(SAY.arrived, { s: i })); later(allHome, 1600); return; }
  say(words(SAY.arrived, { s: i }));
  later(() => say(words(SAY.help, { s: 1 - i })), 2200);
  later(nextTurn, 2400);
}
// A snail at a stop on the way: a cheer, and the same help for the other as at the party.
function atStop(i) {
  if (!G) return;
  save();
  sfx.snailCheer();
  const [x, y] = screenAt(E.snails[i].x, E.snails[i].y);
  sparkle(x, y - 20, SPARKS, 10, 60);
  hopIn(E.snails[i].el, E.snails[i].at);
  say(words(SAY.rest, { s: i }));
  if (home(1 - i)) { later(rested, 1600); return; }
  later(() => say(words(SAY.help, { s: 1 - i })), 2200);
  later(nextTurn, 2400);
}
// Both snails at the stop: this round ends with a picnic, and the next goes on from here.
function rested() {
  if (!G || G.phase === 'rest') return;
  setPhase('rest');
  clearTimeout(G.hintT);
  hideHand();
  hideNext();
  save();
  markTurn();
  E.rest.show(SAY.picnic);
  sfx.fanfare();
  confetti(['#EF3E5C', '#FFFFFF', '#FFD447', '#FF8FBF', '#64B5F0']);
  later(() => say(SAY.picnic), 300);
  [0, 1].forEach((k) => later(() => hopIn(E.snails[k].el, E.snails[k].at), 400 + k * 200));
}
function carryOn() {
  if (!G || G.phase !== 'rest') return;
  hush();
  E.rest.hide();
  G.goal = goalAfter(levelOf(G.level), G.goal);
  G.turn = 0;
  G.roll = [];
  G.said = -1;
  save();
  beginTurn(true);
}
function allHome() {
  if (!G || G.phase === 'done') return;
  setPhase('done');
  clearTimeout(G.hintT);
  hideHand();
  hideNext();
  save();
  markTurn();
  E.done.show(SAY.all);
  sfx.fanfare();
  confetti(['#FF8FBF', '#64B5F0', '#FFD447', '#8FE0B8', '#B98CFF']);
  later(() => say(SAY.all), 300);
  [0, 1].forEach((k) => later(() => hopIn(E.snails[k].el, E.snails[k].at), 400 + k * 200));
}

/* ---------- taps on the board: the next square (or the snail) for each hop, or a snail to choose ---------- */
const stagePt = (e) => { const b = E.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
const screenAt = (x, y) => { const b = E.stage.getBoundingClientRect(); return [b.left + x, b.top + y]; };
function onDown(e) {
  if (!G || !G.geo || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('button')) return;
  poke();
  const pt = stagePt(e), g = G.geo;
  if (G.phase === 'hop') {
    e.preventDefault();
    const i = G.mover, next = Math.min(G.n + 1, G.pos[i] + 1), q = next > G.n ? g.party : g.cell(next), S = E.snails[i];
    const near = (x, y, r) => Math.hypot(pt.x - x, pt.y - y) < r;
    if (near(q.x, q.y, Math.max(g.sw * 0.75, 44)) || near(S.x, S.y - g.snail * 0.3, Math.max(g.snail * 0.6, 44))) { step(); return; }
    // a square further on: show the next one
    for (let k = next + 1; k <= Math.min(G.n, next + 12); k++) {
      const c = g.cell(k);
      if (near(c.x, c.y, g.sw * 0.6)) { sfx.oops(); nudgeNext(); return; }
    }
    return;
  }
  if (G.phase === 'choose' && !isAuto()) {
    for (const i of [0, 1]) {
      const S = E.snails[i], gh = E.ghosts[i], r = gh.getBoundingClientRect(), b = E.stage.getBoundingClientRect();
      const onGhost = pt.x > r.left - b.left - 10 && pt.x < r.right - b.left + 10 && pt.y > r.top - b.top - 10 && pt.y < r.bottom - b.top + 10;
      if (onGhost || Math.hypot(pt.x - S.x, pt.y - (S.y - g.snail * 0.3)) < Math.max(g.snail * 0.6, 44)) { e.preventDefault(); sfx.pick(i * 3 + 2); go(i); return; }
    }
    // another square: the snails go where the dice say, so the two places they could land glow
    for (let k = 1; k <= G.n; k++) {
      const c = g.cell(k);
      if (Math.abs(pt.x - c.x) < c.w / 2 && Math.abs(pt.y - c.y) < c.h / 2) { e.preventDefault(); sfx.oops(); nudgeGhosts(); return; }
    }
  }
}
function showNext() {
  const g = G.geo, i = G.mover, next = G.pos[i] + 1, q = next > G.n ? g.party : g.cell(next), r = Math.max(g.sw, g.sh) * 0.62;
  const el = E.next;
  el.style.width = el.style.height = Math.round(r * 2) + 'px';
  el.style.left = Math.round(q.x - r) + 'px';
  el.style.top = Math.round(q.y - r) + 'px';
  el.style.setProperty('--ring', SNAILS[i].ring);
  el.hidden = false;
}
function hideNext() { if (E.next) E.next.hidden = true; }
function nudgeNext() {
  E.next.classList.remove('nudge');
  void E.next.offsetWidth;
  E.next.classList.add('nudge');
  later(() => E.next.classList.remove('nudge'), 900);
}
// The number of the square a snail just reached, popping up over it.
function popNumber(k) {
  const g = G.geo, q = g.cell(k), el = document.createElement('span');
  el.className = 'sp-pop';
  el.textContent = String(k);
  el.style.fontSize = Math.round(clamp(g.sh * 0.5, 18, 40)) + 'px';
  el.style.left = Math.round(q.x) + 'px';
  el.style.top = Math.round(q.y - g.snail * 0.95) + 'px';
  E.stage.append(el);
  if (REDUCED) { later(() => el.remove(), 700); return; }
  const a = el.animate([{ transform: 'translate(-50%, 0) scale(.4)', opacity: 0 }, { transform: 'translate(-50%, -30%) scale(1.15)', opacity: 1, offset: 0.3 },
    { transform: 'translate(-50%, -60%) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%, -90%) scale(1)', opacity: 0 }], { duration: 900, easing: 'ease-out' });
  a.onfinish = a.oncancel = () => el.remove();
}

/* ---------- hints: the hand shows what to tap ---------- */
function showHand(x, y) {
  const h = E.hand, p = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  h.getAnimations().forEach((a) => a.cancel());
  h.hidden = false;
  if (REDUCED) { h.style.transform = p; h.style.opacity = '1'; later(() => { h.hidden = true; }, 1600); return; }
  const a = h.animate([{ transform: `${p} scale(1.1)`, opacity: 0 }, { transform: `${p} scale(1.1)`, opacity: 1, offset: 0.25 }, { transform: `${p} scale(.9)`, opacity: 1, offset: 0.45 },
    { transform: `${p} scale(1.1)`, opacity: 1, offset: 0.65 }, { transform: `${p} scale(.9)`, opacity: 1, offset: 0.8 }, { transform: `${p} scale(1.1)`, opacity: 0 }], { duration: 1500, easing: 'ease-in-out' });
  a.onfinish = () => { h.hidden = true; };
}
function hideHand() { if (!E) return; E.hand.getAnimations().forEach((a) => a.cancel()); E.hand.hidden = true; }
function hint() {
  if (!G || !G.geo || G.away) return;
  const g = G.geo, b = E.stage.getBoundingClientRect();
  if (G.phase === 'roll' && !isAuto()) {
    const r = E.dice[0].getBoundingClientRect();
    if (!REDUCED) E.dice.forEach((d, k) => { if (k < G.dice) d.animate([0, -12, 10, -6, 3, 0].map((v) => ({ transform: `rotate(${v}deg)` })), { duration: 700 }); });
    showHand(r.left - b.left + r.width * 0.55, r.top - b.top + r.height * 0.55);
    say(SAY.tapDie);
  } else if (G.phase === 'hop') {
    const i = G.mover, next = G.pos[i] + 1, q = next > G.n ? g.party : g.cell(next);
    nudgeNext();
    showHand(q.x, q.y);
    if (G.hints <= 1) say(SAY.hop);
  } else if (G.phase === 'choose') {
    let i = [0, 1].find((k) => G.specials[landing(k)] === 'flower');
    if (i === undefined) i = G.pos[0] <= G.pos[1] ? 0 : 1;
    E.snails.forEach((s) => hopIn(s.el, s.at));
    showHand(E.snails[i].x, E.snails[i].y - g.snail * 0.3);
    if (G.hints <= 1) say(SAY.choose);
  }
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hintT);
  if (G.hints >= 3 || G.phase === 'done') return;
  G.hintT = setTimeout(() => {
    if (!G || G.away) return;
    if (G.phase !== 'roll' && G.phase !== 'hop' && G.phase !== 'choose') return;
    G.hints++;
    hint();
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
function stopAll() {
  if (!G) return;
  G.timers.forEach((t) => clearTimeout(t.id));
  G.timers.clear();
  clearTimeout(G.hintT);
  hideHand();
  hideNext();
  clearGhosts();
  G = null;
}

/* ---------- laying it out ---------- */
function relayout(fly) {
  if (!G || !E || E.screen.hidden) return;
  const g = measure();
  if (!g) return;
  G.geo = g;
  drawBoard(g);
  layoutStrip(g);
  [0, 1].forEach((i) => placeSnail(i, fly));
  if (G.phase === 'hop') showNext();
  if (G.phase === 'choose') placeGhosts();
  markTurn();
}
// The bar: one button for one player or two, showing which it is now, and a picture button for each track. They
// are small enough upright for the game's name to fit beside them, in both languages.
function renderTools() {
  if (!E) return;
  const lvl = G ? G.level : savedLevel(), pl = G ? G.players : savedPlayers();
  renderSizes(E.levels, LEVELS, lvl, (x) => `<svg viewBox="0 0 40 40" aria-hidden="true">${x.dice > 1
    ? `<g transform="translate(1 8) scale(.24)">${dieSVG(3).replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(17 12) scale(.24)">${dieSVG(4).replace(/<\/?svg[^>]*>/g, '')}</g>`
    : `<g transform="translate(4 4) scale(.32)">${dieSVG(x.faces).replace(/<\/?svg[^>]*>/g, '')}</g>`}</svg>`,
  (x) => tr(x.label), (n) => { hush(); saved.set('level', n); newGame(n, G ? G.players : savedPlayers()); });
  E.who.innerHTML = playersIcon(pl);
  E.who.dataset.n = pl;
  E.who.setAttribute('aria-pressed', String(pl === 2));
  E.who.setAttribute('aria-label', tr(PLAYERS[1].label));
  E.who.title = tr(PLAYERS[pl - 1].label);
}
function setPlayers(n) {
  saved.set('players', n);
  if (G) { G.players = n; save(); renderTools(); markTurn(); if (G.phase === 'roll') { clearTimeout(G.hintT); beginTurn(false); } }
  else renderTools();
}

addGame({
  id: 'snail-parade',
  name: { en: 'Snail Parade', pt: 'Desfile de Caracóis' },
  tile: {
    color: '#E2F5D5',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      ${[0, 1, 2].map((k) => `<rect x="${3 + k * 39}" y="88" width="35" height="28" rx="7" fill="${k % 2 ? '#FFC2D8' : '#FFD6E6'}" ${INKLINE}/>` +
        `<text x="${20.5 + k * 39}" y="108.5" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="15" fill="#2A3350">${k + 1}</text>`).join('')}
      <path d="M8 86c22-1 52-2 70-3 12-1 20-8 20-21 0-11-7-18-15-18s-15 6-15 15v10" fill="#FFE08A" ${INKLINE}/>
      <path d="M79 47l-7-24M90 47l5-24" fill="none" stroke="#2A3350" stroke-width="8" stroke-linecap="round"/>
      <path d="M79 47l-7-24M90 47l5-24" fill="none" stroke="#FFE08A" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="72" cy="21" r="7" fill="#FFE08A" ${INKLINE}/><circle cx="96" cy="21" r="7" fill="#FFE08A" ${INKLINE}/>
      <circle cx="72" cy="21" r="3.4" fill="#2A3350"/><circle cx="96" cy="21" r="3.4" fill="#2A3350"/>
      <circle cx="71" cy="19.6" r="1.3" fill="#fff"/><circle cx="95" cy="19.6" r="1.3" fill="#fff"/>
      <circle cx="44" cy="56" r="29" fill="#FF8FBF" ${INKLINE}/>
      <path d="M44 56m-3 1a4 4 0 1 1 7 -2a10 10 0 1 1 -17 2a16 16 0 1 1 31 -3" fill="none" stroke="#FFC9E1" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="32" cy="38" rx="7" ry="3.5" transform="rotate(-35 32 38)" fill="#fff" opacity=".7"/>
      <path d="M83 62q5 5 10 0" fill="none" ${INKLINE}/><ellipse cx="78" cy="60" rx="3.6" ry="2.4" fill="#FF9FB8"/><ellipse cx="98" cy="59" rx="3" ry="2.2" fill="#FF9FB8"/>
    </svg>`,
  },
  css: `
    #game-snail-parade .play-stage { touch-action: none; }
    #game-snail-parade .sp-board { position: absolute; left: 0; top: 0; z-index: 0; pointer-events: none; }
    #game-snail-parade .sp-snail { position: absolute; left: 0; top: 0; z-index: 5; pointer-events: none; }
    #game-snail-parade .sp-snail canvas { display: block; width: 100%; height: 100%; }
    #game-snail-parade .sp-snail.pick canvas { filter: drop-shadow(0 0 6px #FFFFFF) drop-shadow(0 0 10px #FFC83D); animation: sp-bob 1s ease-in-out infinite; }
    @keyframes sp-bob { 50% { translate: 0 -8%; } }
    #game-snail-parade .sp-hat { position: absolute; z-index: 7; pointer-events: none; }
    #game-snail-parade .sp-hat svg { display: block; width: 100%; height: auto; }
    #game-snail-parade .sp-ghost { position: absolute; z-index: 4; pointer-events: none; border-radius: 16px; box-sizing: border-box;
      border: 5px dashed var(--ring); box-shadow: 0 0 0 3px #FFFFFF, inset 0 0 0 3px #FFFFFF; animation: sp-glow 1.2s ease-in-out infinite; }
    @keyframes sp-glow { 50% { box-shadow: 0 0 0 6px #FFFFFF, inset 0 0 0 3px #FFFFFF, 0 0 18px 6px var(--ring); } }
    #game-snail-parade .sp-ghost.nudge { border-color: #FFC83D; animation-duration: .4s; }
    #game-snail-parade .sp-next { position: absolute; z-index: 4; pointer-events: none; border-radius: 50%; box-sizing: border-box;
      border: 5px solid var(--ring); animation: sp-ping 1.2s ease-out infinite; }
    #game-snail-parade .sp-next.nudge { border-color: #FFC83D; animation-duration: .4s; }
    @keyframes sp-ping { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(1.25); opacity: 0; } }
    #game-snail-parade .sp-pop { position: absolute; z-index: 8; pointer-events: none; padding: .05em .35em; border-radius: .6em; background: #FFFFFF;
      color: #2A3350; box-shadow: 0 0 0 3px #2A3350; font: 800 24px/1.1 var(--font-display); transform: translate(-50%, 0); }
    #game-snail-parade .sp-strip { position: absolute; left: 0; z-index: 9; display: flex; align-items: center; justify-content: center; gap: 4%;
      pointer-events: none; }
    #game-snail-parade .sp-strip.side, #game-snail-parade .sp-strip.side .sp-dice-row { flex-direction: column; }
    #game-snail-parade .sp-strip.side { gap: 3%; }
    #game-snail-parade .sp-face { position: relative; display: grid; place-items: center; border-radius: 50%; background: #FFFFFF; box-sizing: border-box;
      box-shadow: 0 0 0 3px #2A3350; opacity: .55; transition: opacity .3s ease, transform .3s ease; }
    #game-snail-parade .sp-face.on { opacity: 1; transform: scale(1.12); box-shadow: 0 0 0 3px #2A3350, 0 0 0 9px #FFC83D; }
    #game-snail-parade .sp-face canvas { display: block; }
    #game-snail-parade .sp-face .sp-hat { display: none; position: absolute; width: 36%; left: 52%; top: -26%; }
    #game-snail-parade .sp-face.home .sp-hat { display: block; }
    #game-snail-parade .sp-face .sp-auto { display: none; position: absolute; right: -8%; bottom: -6%; width: 34%; }
    #game-snail-parade .sp-face.auto .sp-auto { display: block; }
    #game-snail-parade .sp-dice { display: flex; flex-direction: column; align-items: center; gap: 6px; }
    #game-snail-parade .sp-dice-row { display: flex; gap: 10px; }
    #game-snail-parade .sp-die { appearance: none; border: 0; padding: 0; margin: 0; background: none; cursor: pointer; pointer-events: auto; border-radius: 26%;
      box-shadow: 0 0 0 5px var(--ring, #2A3350), 0 7px 0 rgba(42, 51, 80, .3); touch-action: manipulation; transition: scale .12s ease; }
    #game-snail-parade .sp-die svg { display: block; width: 100%; height: 100%; }
    #game-snail-parade .sp-die:active { scale: .92; }
    #game-snail-parade .sp-die.ready { animation: sp-ready 1.6s ease-in-out infinite; }
    @keyframes sp-ready { 0%, 70%, 100% { transform: none; } 80% { transform: rotate(-8deg) scale(1.06); } 90% { transform: rotate(6deg) scale(1.06); } }
    #game-snail-parade .sp-sum { display: flex; gap: .3em; padding: .1em .5em; border-radius: .6em; background: #FFFFFF; color: #2A3350;
      box-shadow: 0 0 0 3px #2A3350; font: 800 24px/1.1 var(--font-display); }
    #game-snail-parade .sp-sum b { color: #EF3E5C; }
    #game-snail-parade .sp-hand { position: absolute; left: 0; top: 0; z-index: 30; width: 0; height: 0; pointer-events: none; }
    #game-snail-parade .sp-hand svg { position: absolute; left: -24px; top: -5px; width: 62px; height: 82px; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    #game-snail-parade .game-tools .sizes { gap: 6px; flex-wrap: nowrap; }
    #game-snail-parade .tools .size { padding: 4px 9px 4px 4px; gap: 4px; }
    #game-snail-parade .tools .size svg { width: 28px; height: 28px; }
    #game-snail-parade .sp-who svg { width: 32px; height: 32px; }
    @media (max-width: 560px) { #game-snail-parade .tools .size span { display: none; } #game-snail-parade .tools .size { padding: 4px 8px; } }
  `,
  sounds: {
    // the die tumbling: a few quick knocks
    snailRoll: (m, t0) => { for (let i = 0; i < 6; i++) { hiss(m, t0 + i * 0.09, { filter: 'bandpass', f: 1800 + i * 160, q: 2, vol: 0.12, dur: 0.04, rise: 0.002 }); blip(m, t0 + i * 0.09, { f: 300 + (i % 2) * 60, to: 200, vol: 0.06, dur: 0.05, rise: 0.002 }); } },
    // the die stops
    snailLand: (m, t0) => { blip(m, t0, { f: 260, to: 150, vol: 0.22, dur: 0.1, rise: 0.002 }); bell(m, t0 + 0.04, 1046.5, 0.05, 0.5); },
    // a hop: a bubble and a note, one step up the scale for each square along a row
    snailHop: (m, t0, k) => { bubble(m, t0, penta(k % 10) * 0.75, 0.08); mallet(m, t0 + 0.05, penta(k % 10), 0.17, 0.4); },
    // a puddle
    snailSplash: (m, t0) => { hiss(m, t0, { filter: 'lowpass', f: 3000, to: 400, vol: 0.2, dur: 0.35, rise: 0.01 }); for (let i = 0; i < 5; i++) bubble(m, t0 + 0.05 + i * 0.06, 700 + i * 140, 0.07); },
    // a snail at the party
    snailCheer: (m, t0) => { [0, 2, 4, 7, 9, 12].forEach((k, i) => bell(m, t0 + i * 0.08, penta(k), 0.07, 0.7)); bubble(m, t0 + 0.5, 1200, 0.08); },
  },
  build(el) {
    E = el;
    E.board = document.createElement('canvas');
    E.board.className = 'sp-board';
    el.stage.append(E.board);
    E.snails = [0, 1].map((i) => {
      const d = document.createElement('div');
      d.className = 'sp-snail';
      const cv = document.createElement('canvas');
      d.append(cv);
      el.stage.append(d);
      return { el: d, cv, size: 0, at: '', x: 0, y: 0, i };
    });
    E.hats = [0, 1].map(() => { const h = document.createElement('span'); h.className = 'sp-hat'; h.innerHTML = HAT; h.hidden = true; el.stage.append(h); return h; });
    E.ghosts = [0, 1].map(() => { const g = document.createElement('span'); g.className = 'sp-ghost'; g.hidden = true; el.stage.append(g); return g; });
    E.next = document.createElement('span');
    E.next.className = 'sp-next';
    E.next.hidden = true;
    el.stage.append(E.next);
    E.strip = document.createElement('div');
    E.strip.className = 'sp-strip';
    E.faces = [0, 1].map((i) => {
      const f = document.createElement('span');
      f.className = 'sp-face';
      f.innerHTML = `<canvas></canvas><span class="sp-hat">${HAT}</span>` +
        (i ? `<svg class="sp-auto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#FFD447" stroke="${LINE_C}" stroke-width="2"/><path d="M12 5l1.6 4.4L18 11l-4.4 1.6L12 17l-1.6-4.4L6 11l4.4-1.6z" fill="#FFFFFF" stroke="${LINE_C}" stroke-width="1.5" stroke-linejoin="round"/></svg>` : '');
      return f;
    });
    const dice = document.createElement('div');
    dice.className = 'sp-dice';
    E.sum = document.createElement('div');
    E.sum.className = 'sp-sum';
    E.sum.hidden = true;
    const row = document.createElement('div');
    row.className = 'sp-dice-row';
    E.dice = [0, 1].map(() => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-die';
      b.addEventListener('click', () => { poke(); if (G && G.phase === 'roll' && !isAuto()) roll(); });
      row.append(b);
      return b;
    });
    dice.append(E.sum, row);
    E.strip.append(E.faces[0], dice, E.faces[1]);
    el.stage.append(E.strip);
    E.hand = document.createElement('div');
    E.hand.className = 'sp-hand';
    E.hand.hidden = true;
    E.hand.innerHTML = HAND;
    el.stage.append(E.hand);
    E.who = document.createElement('button');
    E.who.type = 'button';
    E.who.className = 'btn icon sp-who';
    E.who.addEventListener('click', () => setPlayers((G ? G.players : savedPlayers()) === 2 ? 1 : 2));
    E.levels = document.createElement('div');
    E.levels.className = 'sizes';
    E.levels.setAttribute('role', 'radiogroup');
    el.tools.append(E.who, E.levels);
    E.done = donePanel(el.tray, [{ label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', primary: true, onClick: () => { if (G) newGame(G.level, G.players); } }]);
    E.rest = donePanel(el.tray, [{ label: { en: 'Carry on', pt: 'Continuar' }, icon: 'arrow', primary: true, onClick: carryOn }]);
    E.rest.el.classList.add('sp-rest');
    const labels = () => {
      renderTools();
      E.levels.setAttribute('aria-label', tr({ en: 'Track', pt: 'Percurso' }));
      E.dice.forEach((d) => d.setAttribute('aria-label', tr({ en: 'Roll the die', pt: 'Lançar o dado' })));
    };
    labels();
    onLang(labels);
    el.stage.addEventListener('pointerdown', onDown);
    // the squares' numbers are drawn in the app's font: draw them again once it has arrived
    if (document.fonts && document.fonts.load) document.fonts.load('800 20px Grandstander').then(() => { if (G && !E.screen.hidden) relayout(false); }, () => {});
  },
  show() {
    if (G) {
      // back mid-game: as it was, and whatever was about to happen happens now
      G.away = false;
      const waiting = [...G.timers].map((t) => t.fn);
      G.timers.clear();
      renderTools();
      relayout(false);
      if (G.phase === 'done') E.done.show(SAY.all, false);
      if (G.phase === 'rest') E.rest.show(SAY.picnic, false);
      waiting.forEach((fn) => { const t = { fn: () => { if (G) G.timers.delete(t); fn(); }, id: 0 }; t.id = setTimeout(t.fn, 300); G.timers.add(t); });
      armHint();
      return;
    }
    const level = savedLevel(), players = savedPlayers();
    if (!restore(level, players)) newGame(level, players);
  },
  hide() {
    if (!G) return;
    G.away = true;
    G.timers.forEach((t) => clearTimeout(t.id));
    clearTimeout(G.hintT);
    hideHand();
    try { E.stage.getAnimations({ subtree: true }).forEach((a) => { try { a.finish(); } catch (e) { a.cancel(); } }); } catch (e) { /* nothing running */ }
    E.board.width = E.board.height = 0;   // drawn again on the way back
  },
  layout() { relayout(false); },
});
