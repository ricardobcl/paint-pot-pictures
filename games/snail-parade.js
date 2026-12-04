// games/snail-parade.js: Snail Parade, a board game to play together. Two snails hop along a straight number track,
// in rows of ten, to a party at its end: a big die to tap, and every hop counted aloud with its square's number.
// A flower means roll again; a puddle just splashes. Nobody loses: each snail is cheered in, and both reach the
// party. Two players side by side, or one with a friendly snail that plays by itself. Levels: 1 to 10 with a die of
// 1 to 3; 1 to 20, tapping each hop; 1 to 50 with two dice to add and a choice of which snail goes.
const saved = gameStore('snail-parade');
const SART = {};
((ART_DATA.games || {})['snail-parade'] || []).forEach((a) => { SART[a.id] = a; });
const LINE_C = '#2A3350';

const LEVELS = [
  { n: 10, shown: '10', dice: 1, faces: 3, label: { en: '1 to 10, a die of 1 to 3', pt: '1 a 10, um dado de 1 a 3' } },
  { n: 20, shown: '20', dice: 1, faces: 6, label: { en: '1 to 20, tap each hop', pt: '1 a 20, toca em cada salto' } },
  { n: 50, shown: '50', dice: 2, faces: 6, label: { en: '1 to 50, two dice', pt: '1 a 50, dois dados' } },
];
const PLAYERS = [
  { n: 1, shown: '1', label: { en: 'One player, with a friendly snail', pt: 'Um jogador, com um caracol amigo' } },
  { n: 2, shown: '2', label: { en: 'Two players', pt: 'Dois jogadores' } },
];
const SNAILS = [
  { name: { en: 'pink', pt: 'cor-de-rosa' }, shell: ['#FF8FBF', '#FFC9E1'], ring: '#EF3E5C' },
  { name: { en: 'blue', pt: 'azul' }, shell: ['#64B5F0', '#C2E3FB'], ring: '#2F7FD6' },
];
const ROWS = ['#FFD6E6', '#FFF0B3', '#D2F0FF', '#D9F5CF', '#E8DCFF'];   // each row of ten its own colour
const ROWS2 = ['#FFC2D8', '#FFE68A', '#B8E4FB', '#C2ECB4', '#D8C7FF'];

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
function savedLevel() { const n = saved.get('level', 10); return LEVELS.some((x) => x.n === n) ? n : 10; }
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

/* ---------- the board: rows of ten, back and forth, from the start leaf to the party ---------- */
function measure() {
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 160 || H < 220) return null;
  const R = G.n / 10, strip = Math.round(clamp(H * 0.17, 104, 160));
  const box = { x: 6, y: 4, w: W - 12, h: H - strip - 10 };
  // ten squares across, with a margin each side for the start, the party and the turns between rows
  const cw = box.w / 11.9;
  let rh = box.h / R;
  const sw = Math.min(cw * 0.92, rh * 0.62), sh = Math.min(sw * (R === 1 ? 1.45 : 1.3), rh * 0.5);
  const snail = Math.min(sw * 1.4, rh * 0.58);
  // rows no further apart than they need to be; the garden fills the rest, above and below
  rh = Math.min(rh, (sh + snail) * 1.45 + 24);
  const y0 = box.y + (box.h - rh * R) / 2;
  // each row: the squares sit low in their band, with room above for a snail
  const rowY = (r) => y0 + rh * r + rh * 0.5 + sh * 0.3;
  const colX = (c) => box.x + cw * (1.45 + c);
  const dir = (r) => (r % 2 ? -1 : 1);
  const cell = (k) => {   // square k, 1..n
    const r = ((k - 1) / 10) | 0, i = (k - 1) % 10, c = dir(r) > 0 ? i : 9 - i;
    return { k, r, x: colX(c), y: rowY(r), w: sw, h: sh, dir: dir(r) };
  };
  const endR = R - 1, end = dir(endR);
  const start = { x: box.x + cw * 0.66, y: rowY(0), dir: 1 };
  const party = { x: end > 0 ? box.x + box.w - cw * 0.55 : box.x + cw * 0.55, y: rowY(endR), dir: end };
  return { W, H, R, box, strip, cw, rh, sw, sh, snail, cell, start, party, rowY, colX, dir };
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function drawBoard(g) {
  const c = fitCanvas(E.board, g.W, g.H), B = g.box;
  c.clearRect(0, 0, g.W, g.H);
  // the garden
  c.save();
  roundRect(c, B.x, B.y, B.w, g.H - B.y - 4, 22);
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
  roundRect(c, B.x, B.y, B.w, g.H - B.y - 4, 22);
  c.stroke();
  // the road: one line through every square, turning at the ends of the rows
  const pts = [g.start, ...Array.from({ length: G.n }, (_, i) => g.cell(i + 1)), g.party];
  const road = new Path2D();
  road.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (Math.abs(a.y - b.y) < 1) road.lineTo(b.x, b.y);
    else {   // down to the next row, round the end
      const ex = a.x + a.dir * g.cw * 1.05;
      road.bezierCurveTo(ex, a.y, ex, b.y, b.x, b.y);
    }
  }
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = LINE_C;
  c.lineWidth = g.sh * 0.62 + 6;
  c.stroke(road);
  c.strokeStyle = '#F3E2C0';
  c.lineWidth = g.sh * 0.62;
  c.stroke(road);
  c.setLineDash([2, g.sw * 0.34]);
  c.strokeStyle = 'rgba(176,122,74,.35)';
  c.lineWidth = 4;
  c.stroke(road);
  c.setLineDash([]);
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
  const fs = Math.round(clamp(g.sh * 0.36, 13, 34));
  for (let k = 1; k <= G.n; k++) {
    const q = g.cell(k), r = q.r % ROWS.length;
    c.fillStyle = k % 2 ? ROWS[r] : ROWS2[r];
    c.strokeStyle = LINE_C;
    c.lineWidth = 2.5;
    roundRect(c, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, Math.min(14, q.w * 0.22));
    c.fill();
    c.stroke();
    const sp = G.specials[k];
    if (sp === 'flower') artAt(c, STICKS.get('flower'), q.x, q.y - q.h * 0.12, Math.min(q.w, q.h) * 0.8, true);
    if (sp === 'puddle') artAt(c, SART.puddle, q.x, q.y - q.h * 0.05, q.w * 0.92);
    c.font = `800 ${fs}px ${getComputedStyle(E.stage).getPropertyValue('--font-display') || 'sans-serif'}`;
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
  c.beginPath(); c.ellipse(P.x, P.y + g.sh * 0.08, g.cw * 0.48, Math.max(g.sh * 0.42, 18), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  artAt(c, STICKS.get('balloon'), P.x - ps * 0.2, P.y - g.snail * 0.75 - ps * 0.3, ps * 0.5, true);
  artAt(c, STICKS.get('balloon'), P.x + ps * 0.2, P.y - g.snail * 0.75 - ps * 0.42, ps * 0.44, true);
  artAt(c, STICKS.get('cupcake'), P.x, P.y - g.snail * 0.62, ps * 0.4, true);
}

// Flowers, trees, bugs and the sun, in the bands of garden the track leaves free. The same garden each time.
function decorate(c, g) {
  const B = g.box, bands = [], top = (r) => g.rowY(r) - g.sh / 2 - g.snail * 0.95, bottom = (r) => g.rowY(r) + g.sh / 2 + 6;
  bands.push([B.y + 4, top(0)]);
  for (let r = 0; r + 1 < g.R; r++) bands.push([bottom(r), top(r + 1)]);
  bands.push([bottom(g.R - 1), g.H - g.strip - 8]);
  let seed = G.n * 7 + 3;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const kinds = ['flower', 'tree', 'flower', 'butterfly', 'ladybug', 'flower', 'bee', 'tree', 'flower', 'bird'];
  bands.forEach(([y0, y1], b) => {
    const H0 = y1 - y0, lines = H0 > 300 ? 2 : 1;
    for (let ln = 0; ln < lines; ln++) {
      const ya = y0 + (H0 * ln) / lines, yb = y0 + (H0 * (ln + 1)) / lines, h = yb - ya;
      if (h < 46) return;
      const size = Math.min(h * 0.86, 140), x0 = B.x + g.cw * 1.3, x1 = B.x + B.w - g.cw * 1.3;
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
  if (p > G.n) return { x: g.party.x + (i ? 1 : -1) * g.cw * 0.16, y: g.party.y + g.sh * 0.12 - (i ? 0 : g.snail * 0.3), dir: i ? -1 : 1, k: 0.74 };
  const q = g.cell(p), both = G.pos[0] === G.pos[1];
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
    const lift = g.snail * 0.45;
    S.el.animate([{ transform: from }, { transform: `${to} translateY(${-lift}px) scale(1.05, .95)`, offset: 0.5 }, { transform: to }],
      { duration: 360, easing: 'ease-in-out' });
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
function layoutStrip(g) {
  const S = E.strip, h = g.strip, y = g.H - h - 2;
  S.style.top = y + 'px';
  S.style.height = h + 'px';
  // two dice have their sum above them: room for it
  const sumFont = Math.round(clamp(h * 0.2, 16, 30)), die = Math.round(clamp(G.dice > 1 ? Math.min(h * 0.78, h - sumFont * 1.5 - 18) : h * 0.78, 56, 128));
  E.dice.forEach((d) => { d.style.width = d.style.height = die + 'px'; });
  E.dice[1].hidden = G.dice < 2;
  const ps = Math.round(clamp(h * 0.7, 64, 116));
  E.faces.forEach((f, i) => {
    f.style.width = f.style.height = ps + 'px';
    drawSnail(f.querySelector('canvas'), i, Math.round(ps * 0.86));
  });
  E.sum.style.fontSize = sumFont + 'px';
}
function markTurn() {
  const who = G.mover ?? moverFor(G.turn);
  // where things stand, for anyone looking at the page
  Object.assign(E.stage.dataset, { pos: G.pos.join(), turn: G.turn, phase: G.phase, players: G.players,
    flowers: Object.keys(G.specials).filter((k) => G.specials[k] === 'flower').join() });
  E.faces.forEach((f, i) => {
    f.classList.toggle('on', i === who && G.phase !== 'done');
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
// The snail a turn moves: the player's own, or, once it is at the party, the other one.
function moverFor(turn) { return G.pos[turn] > G.n ? 1 - turn : turn; }
// The friendly snail plays its own turns, while both snails are still on the way.
const isAuto = () => G.players === 1 && G.turn === 1 && G.pos[0] <= G.n && G.pos[1] <= G.n;
function newGame(level, players) {
  stopAll();
  const L = levelOf(level);
  G = { level, n: L.n, dice: L.dice, faces: L.faces, players, pos: [0, 0], turn: 0, specials: makeSpecials(L.n), phase: 'roll', roll: [], left: 0, used: 0,
    mover: null, timers: new Set(), hintT: 0, hints: 0, away: false, said: -1, geo: null };
  E.done.hide();
  save();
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
  saved.set('game', { level: G.level, pos: G.pos, turn: G.turn, specials: G.specials, over: G.phase === 'done' });
}
// A game saved before: its positions, whose turn, and its flowers and puddles, if they all make sense.
function restore(level, players) {
  const s = saved.get('game', null), n = levelOf(level).n;
  if (!s || typeof s !== 'object' || s.over || s.level !== level || !Array.isArray(s.pos) || s.pos.length !== 2) return false;
  if (!s.pos.every((p) => Number.isInteger(p) && p >= 0 && p <= n + 1) || (s.turn !== 0 && s.turn !== 1)) return false;
  if (s.pos[0] > n && s.pos[1] > n) return false;
  const sp = {};
  if (s.specials && typeof s.specials === 'object') Object.entries(s.specials).forEach(([k, v]) => { const q = +k; if (Number.isInteger(q) && q > 1 && q < n && (v === 'flower' || v === 'puddle')) sp[q] = v; });
  stopAll();
  const L = levelOf(level);
  G = { level, n, dice: L.dice, faces: L.faces, players, pos: s.pos.slice(), turn: s.turn, specials: sp, phase: 'roll', roll: [], left: 0, used: 0,
    mover: null, timers: new Set(), hintT: 0, hints: 0, away: false, said: -1, geo: null };
  E.done.hide();
  renderTools();
  relayout(false);
  showDice([1, 1]);
  beginTurn(true);
  return true;
}
function beginTurn(first) {
  if (!G) return;
  if (G.pos[0] > G.n && G.pos[1] > G.n) { allHome(); return; }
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
  const both = G.pos[0] <= G.n && G.pos[1] <= G.n;
  if (G.dice > 1 && both && G.pos[0] !== G.pos[1]) {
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
    const land = (i) => Math.min(G.n + 1, G.pos[i] + G.total);
    let pick = [0, 1].find((i) => G.specials[land(i)] === 'flower');
    if (pick === undefined) pick = G.pos[0] <= G.pos[1] ? 0 : 1;
    later(() => { if (G.phase === 'choose' && isAuto()) go(pick); }, 1300);
    return;
  }
  say(SAY.choose);
  armHint();
}
function placeGhosts() {
  [0, 1].forEach((i) => {
    const to = Math.min(G.n + 1, G.pos[i] + G.total), g = G.geo;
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
function clearGhosts() { E.ghosts.forEach((el) => { el.hidden = true; }); E.snails.forEach((s) => s.el.classList.remove('pick')); }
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
  if (G.left > 0) {
    if (G.phase === 'hop') { showNext(); armHint(); } else later(step, hopMs());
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
    const land = (i) => Math.min(G.n + 1, G.pos[i] + G.total);
    let i = [0, 1].find((k) => G.specials[land(k)] === 'flower');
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
function renderTools() {
  if (!E) return;
  const lvl = G ? G.level : savedLevel(), pl = G ? G.players : savedPlayers();
  renderSizes(E.levels, LEVELS, lvl, (x) => `<svg viewBox="0 0 40 40" aria-hidden="true">${x.dice > 1
    ? `<g transform="translate(1 8) scale(.24)">${dieSVG(x.n === 50 ? 3 : 2).replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(17 12) scale(.24)">${dieSVG(4).replace(/<\/?svg[^>]*>/g, '')}</g>`
    : `<g transform="translate(4 4) scale(.32)">${dieSVG(x.faces).replace(/<\/?svg[^>]*>/g, '')}</g>`}</svg>`,
  (x) => tr(x.label), (n) => { hush(); saved.set('level', n); newGame(n, G ? G.players : savedPlayers()); });
  renderSizes(E.players, PLAYERS, pl, (x) => playersIcon(x.n), (x) => tr(x.label), (n) => {
    saved.set('players', n);
    if (G) { G.players = n; save(); renderTools(); markTurn(); if (G.phase === 'roll') { clearTimeout(G.hintT); beginTurn(false); } }
    else renderTools();
  });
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
    #game-snail-parade .sp-next { position: absolute; z-index: 4; pointer-events: none; border-radius: 50%; box-sizing: border-box;
      border: 5px solid var(--ring); animation: sp-ping 1.2s ease-out infinite; }
    #game-snail-parade .sp-next.nudge { border-color: #FFC83D; animation-duration: .4s; }
    @keyframes sp-ping { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(1.25); opacity: 0; } }
    #game-snail-parade .sp-pop { position: absolute; z-index: 8; pointer-events: none; padding: .05em .35em; border-radius: .6em; background: #FFFFFF;
      color: #2A3350; box-shadow: 0 0 0 3px #2A3350; font: 800 24px/1.1 var(--font-display); transform: translate(-50%, 0); }
    #game-snail-parade .sp-strip { position: absolute; left: 0; right: 0; z-index: 9; display: flex; align-items: center; justify-content: center; gap: 4%;
      pointer-events: none; }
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
    @media (max-width: 700px) { #game-snail-parade .game-tools .sizes { gap: 6px; } #game-snail-parade .tools .size { padding: 4px 8px 4px 4px; } }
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
    E.players = document.createElement('div');
    E.players.className = 'sizes';
    E.players.setAttribute('role', 'radiogroup');
    E.levels = document.createElement('div');
    E.levels.className = 'sizes';
    E.levels.setAttribute('role', 'radiogroup');
    el.tools.append(E.players, E.levels);
    E.done = donePanel(el.tray, [{ label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', primary: true, onClick: () => { if (G) newGame(G.level, G.players); } }]);
    const labels = () => {
      renderTools();
      E.players.setAttribute('aria-label', tr({ en: 'Players', pt: 'Jogadores' }));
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
