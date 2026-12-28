// games/domino-train.js: Domino Train, a domino game to play together. Two players take turns laying dominoes end to
// end, each one matching the end of the track, until the track reaches the station; then the train rides all the way
// there. Playing alone, she plays with a friendly teddy who takes its own turns. Nobody wins: the train always
// arrives. A hand with nothing that fits gets one that does from the train's driver, so there's never a dead end.
// Levels: colors and 0 to 3 dots; dot patterns to 6, some shown as numbers; and, at 6+, ends that make 6 together, on
// six-dot frames, taking turns with big dots seen as five and some more.
const saved = gameStore('domino-train');
const LINE_C = '#2A3350';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// hand: dominoes in each hand; len: dominoes the players lay to reach the station (after the driver's first one)
const LEVELS = [
  { n: 4, hand: 3, len: 6, label: { en: 'Colors, and 0 to 3 dots', pt: 'Cores, e 0 a 3 pintas' } },
  { n: 5, hand: 4, len: 8, label: { en: 'Dots to 6, and numbers', pt: 'Pintas até 6, e números' } },
  { n: 6, hand: 4, len: 8, label: { en: 'Make 6, and lots of dots', pt: 'Fazer 6, e muitas pintas' } },
];
const PLAYERS = [
  { n: 1, label: { en: 'One player, with a friendly teddy', pt: 'Um jogador, com um ursinho amigo' } },
  { n: 2, label: { en: 'Two players', pt: 'Dois jogadores' } },
];
// The kinds of track: the values on the dominoes, and how two ends join (the same, or making 6 together).
//   col: level 4, 0 to 3, each with its own color; dots: level 5, 0 to 6, some halves showing the number instead;
//   six: level 6, 0 to 6 on frames of six, joining ends make 6; big: level 6, 5 to 9 on frames of ten, five and more.
const KIND = { col: { lo: 0, hi: 3 }, dots: { lo: 0, hi: 6 }, six: { lo: 0, hi: 6 }, big: { lo: 5, hi: 9 } };
const kindsOf = (level) => (level === 4 ? ['col'] : level === 5 ? ['dots'] : ['six', 'big']);
// The two sides: hers along the bottom in pink, and across the top a second player in blue, or the teddy.
const SIDES = [
  { tint: '#FFE3EF', ring: '#EF3E5C', body: '#FF8FBF', name: { en: 'pink', pt: 'cor-de-rosa' } },
  { tint: '#DCEEFF', ring: '#2F7FD6', body: '#64B5F0', name: { en: 'blue', pt: 'azul' } },
];
const TEDDY = { tint: '#FFEFD6', ring: '#C98B4E' };
// Level 4's values have a color each as well as their dots: blank, red, yellow and blue.
const VCOL = ['#FFFFFF', '#EF3E5C', '#FFC21A', '#3B9BE6'];
const VTINT = ['#FFFFFF', '#FFDDE3', '#FFF1BF', '#D8ECFC'];
const RED = '#EF3E5C', BLUE = '#3B9BE6', RING = '#C3CAD8';

const SAY = {
  intro: { en: 'Build the track to the station! Find a domino that matches the end.', pt: 'Faz a linha até à estação! Encontra um dominó igual à ponta.' },
  introSix: { en: 'Make six! The two ends that touch make six together.', pt: 'Faz seis! As duas pontas que se tocam fazem seis.' },
  introBig: { en: 'Lots of dots! Five, and some more.', pt: 'Muitas pintas! Cinco, e mais algumas.' },
  your: { en: 'Your turn!', pt: 'É a tua vez!' },
  side: { en: '{s}, your turn!', pt: '{s}, é a tua vez!' },
  which: { en: 'Which one matches the end?', pt: 'Qual é igual à ponta?' },
  whichSix: { en: 'Which one makes six?', pt: 'Qual faz seis?' },
  gift: { en: "Here's one that fits!", pt: 'Toma, este serve!' },
  six: { en: '{a} and {b} make six!', pt: '{a} mais {b} são seis!' },
  big: { en: '{a}! Five and {b}!', pt: '{a}! Cinco e {b}!' },
  ride: { en: 'All aboard! Toot toot!', pt: 'Todos a bordo! Pouca-terra, pouca-terra!' },
  done: { en: 'The train is at the station!', pt: 'O comboio chegou à estação!' },
};
const EN_N = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const PT_N = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const num = (n) => ({ en: EN_N[n] || String(n), pt: PT_N[n] || String(n) });
// A sentence in both languages, with numbers ({a}: 3) and side colors ({s}: 0 or 1) filled in, and a capital first.
function words(pair, vars = {}) {
  const out = {};
  ['en', 'pt'].forEach((l) => {
    const s = pair[l].replace(/\{(\w+)\}/g, (m, k) => (!(k in vars) ? m : k === 's' ? SIDES[vars.s].name[l] : (l === 'en' ? EN_N : PT_N)[vars[k]]));
    out[l] = s.charAt(0).toUpperCase() + s.slice(1);
  });
  return out;
}

let G = null;   // the game while it's open
let E = null;   // the screen's parts

const levelOf = (n) => LEVELS.find((x) => x.n === n) || LEVELS[0];
function savedLevel() { const n = saved.get('level', 4); return LEVELS.some((x) => x.n === n) ? n : 4; }
function savedPlayers() { const n = saved.get('players', 1); return n === 2 ? 2 : 1; }

/* ---------- sound: the game's own volume, which leaving turns off ---------- */
let mix = null;
function voice(make) {
  play((m, t0) => {
    if (!mix || mix.a !== m.a) {
      const out = m.a.createGain(), room = m.a.createGain();
      out.connect(m.out);
      room.connect(m.room);
      mix = { a: m.a, out, room, noise: m.noise };
    }
    make(mix, t0);
  });
}
function silence() {
  const x = mix;
  mix = null;
  if (!x) return;
  try {
    const t = x.a.currentTime;
    [x.out, x.room].forEach((g) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.04); });
    setTimeout(() => { try { x.out.disconnect(); x.room.disconnect(); } catch (e) { /* already gone */ } }, 150);
  } catch (e) { /* no sound to stop */ }
}
const SND = {
  // a domino laid: two wooden clacks, and a note that climbs as the track grows
  clack: (m, t, i) => {
    hiss(m, t, { filter: 'bandpass', f: 2600, q: 3, vol: 0.22, dur: 0.035, rise: 0.001 });
    blip(m, t, { f: 760, to: 430, vol: 0.16, dur: 0.06, rise: 0.001 });
    blip(m, t + 0.075, { f: 1150, to: 820, vol: 0.07, dur: 0.04, rise: 0.001 });
    mallet(m, t + 0.06, penta(i % 10), 0.12, 0.45);
  },
  // the train's whistle: two soft toots of a chord
  toot: (m, t) => {
    [[0, 0.2], [0.28, 0.42]].forEach(([d, len]) => {
      blip(m, t + d, { type: 'triangle', f: 622.25, vol: 0.075, dur: len, rise: 0.03, echo: 0.2 });
      blip(m, t + d, { type: 'triangle', f: 783.99, vol: 0.06, dur: len, rise: 0.03, echo: 0.2 });
      hiss(m, t + d, { f: 2400, q: 2, vol: 0.025, dur: len, rise: 0.03 });
    });
  },
  // chuffs of steam
  chug: (m, t, n = 4) => { for (let i = 0; i < n; i++) hiss(m, t + i * 0.17, { filter: 'bandpass', f: i % 2 ? 950 : 650, q: 0.9, vol: i % 2 ? 0.07 : 0.11, dur: 0.12, rise: 0.012 }); },
  // the driver hands over a domino: a twinkle
  gift: (m, t) => [4, 7, 9].forEach((k, i) => bell(m, t + i * 0.08, penta(k), 0.06, 0.7)),
  // a new domino in a hand
  deal: (m, t) => hiss(m, t, { f: 900, to: 2600, q: 1.2, vol: 0.09, dur: 0.1, rise: 0.02 }),
};
const snd = (name, ...a) => voice((m, t0) => SND[name](m, t0, ...a));

/* ---------- drawing the dominoes ---------- */
const PIPS = { 0: [], 1: [[50, 50]], 2: [[27, 27], [73, 73]], 3: [[25, 25], [50, 50], [75, 75]], 4: [[27, 27], [73, 27], [27, 73], [73, 73]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], 6: [[29, 22], [71, 22], [29, 50], [71, 50], [29, 78], [71, 78]] };
const SIX = [[24, 32], [50, 32], [76, 32], [24, 68], [50, 68], [76, 68]];
const TEN = [14, 32, 50, 68, 86].map((x) => [x, 33]).concat([14, 32, 50, 68, 86].map((x) => [x, 67]));
// One half of a domino, 100 x 100 from x: its dots, colors or number.
function halfSVG(x, v, kind, numeral) {
  const dot = (px, py, r, fill, sw = 0) => `<circle cx="${x + px}" cy="${py}" r="${r}" fill="${fill}"${sw ? ` stroke="${LINE_C}" stroke-width="${sw}"` : ''}/>`;
  const ring = (px, py, r) => `<circle cx="${x + px}" cy="${py}" r="${r}" fill="none" stroke="${RING}" stroke-width="3.2"/>`;
  if (kind === 'col') return (v ? `<rect x="${x + 9}" y="9" width="82" height="82" rx="13" fill="${VTINT[v]}"/>` : '') + PIPS[v].map(([px, py]) => dot(px, py, 12.5, VCOL[v], 3.2)).join('');
  if (kind === 'dots') {
    if (numeral) return `<text x="${x + 50}" y="53" text-anchor="middle" dominant-baseline="central" font-family="Grandstander, sans-serif" font-weight="800" font-size="70" fill="${LINE_C}">${v}</text>`;
    return PIPS[v].map(([px, py]) => dot(px, py, 10.5, LINE_C)).join('');
  }
  if (kind === 'six') return SIX.map(([px, py], k) => (k < v ? dot(px, py, 11, RED, 3) : ring(px, py, 9.5))).join('');
  return TEN.map(([px, py], k) => (k < 5 ? dot(px, py, 8, RED, 2.4) : k - 5 < v - 5 ? dot(px, py, 8, BLUE, 2.4) : ring(px, py, 6.8))).join('');
}
// A domino lying down, left half and right half.
function domSVG(l, r, kind, nl, nr) {
  return `<svg viewBox="0 0 200 100" aria-hidden="true"><rect x="3" y="3" width="194" height="94" rx="17" fill="#FFFDF4" stroke="${LINE_C}" stroke-width="5"/>
    <path d="M100 15V85" stroke="${LINE_C}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>${halfSVG(0, l, kind, nl)}${halfSVG(100, r, kind, nr)}</svg>`;
}
// The engine, facing right, 140 x 100: the cab with its driver, the boiler, the funnel and three wheels on the rails at
// the bottom (y 94).
const ENGINE = `<svg viewBox="0 0 140 100" aria-hidden="true"><g stroke="${LINE_C}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M95 40V23h-4l-2-9h24l-2 9h-4v17z" fill="#3D4870"/>
  <rect x="52" y="38" width="76" height="38" rx="13" fill="#EF3E5C"/>
  <path d="M77 38c0-9 4.5-13 10-13s10 4 10 13z" fill="#FFD447"/>
  <circle cx="129" cy="50" r="6.5" fill="#FFF3A6"/>
  <rect x="12" y="24" width="46" height="52" rx="6" fill="#4BA6E6"/>
  <path d="M5 25h60l-5-11H10z" fill="#FFD447"/>
  <rect x="20" y="31" width="30" height="23" rx="5" fill="#FFFFFF"/>
  <rect x="6" y="72" width="128" height="10" rx="4" fill="#3D4870"/>
  <path d="M126 76l12 10h-17z" fill="#FFD447"/>
  <circle cx="30" cy="82" r="12" fill="#3D4870"/><circle cx="68" cy="82" r="12" fill="#3D4870"/><circle cx="104" cy="82" r="12" fill="#3D4870"/></g>
  <path d="M60 46v24M108 46v24" stroke="#FFD447" stroke-width="5" opacity=".9"/>
  <path d="M60 50h64" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
  <circle cx="30" cy="82" r="4.5" fill="#C3CAD8"/><circle cx="68" cy="82" r="4.5" fill="#C3CAD8"/><circle cx="104" cy="82" r="4.5" fill="#C3CAD8"/>
  <circle cx="35" cy="47" r="8.5" fill="#FFD9B8" stroke="${LINE_C}" stroke-width="2.5"/>
  <path d="M26 44c0-7 4-10 9-10s9 3 9 10z" fill="#2F5FA8" stroke="${LINE_C}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M41 44h7" stroke="${LINE_C}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="32" cy="47.5" r="1.4" fill="${LINE_C}"/><circle cx="38" cy="47.5" r="1.4" fill="${LINE_C}"/>
  <path d="M32 51q3 2.4 6 0" fill="none" stroke="${LINE_C}" stroke-width="1.8" stroke-linecap="round"/>
</svg>`;
const PERSON = (x, c, s = 1) => `<g transform="translate(${x} 0) scale(${s})"><circle cx="0" cy="13" r="7" fill="${c}" stroke="${LINE_C}" stroke-width="2.5"/><path d="M-10 36c0-8 4-13 10-13s10 5 10 13z" fill="${c}" stroke="${LINE_C}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
const playersIcon = (n) => `<svg viewBox="0 0 40 40" aria-hidden="true">${n === 1 ? PERSON(20, '#FF8FBF') : PERSON(11, '#FF8FBF') + PERSON(29, '#64B5F0')}</svg>`;
const AUTO = `<svg class="dt-auto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#FFD447" stroke="${LINE_C}" stroke-width="2"/><path d="M12 5l1.6 4.4L18 11l-4.4 1.6L12 17l-1.6-4.4L6 11l4.4-1.6z" fill="#FFFFFF" stroke="${LINE_C}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
// The level buttons: a domino standing up, of the level's kind.
function levelIcon(x) {
  const k = kindsOf(x.n)[0], halves = x.n === 4 ? [1, 2] : x.n === 5 ? [5, 3] : [2, 4];
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="translate(29 2) rotate(90) scale(.18)">${domSVG(halves[0], halves[1], k, false, x.n === 5).replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;
}

/* ---------- the dominoes: values, and how they join ---------- */
const need = (open, kind = G.kind) => (kind === 'six' ? 6 - open : open);
const openVal = () => G.track[G.track.length - 1].v[1];
const fitsEnd = (d, open = openVal()) => d.v.includes(need(open));
const joins = (a, b, kind) => (kind === 'six' ? a + b === 6 : a === b);
function newDom(v, n) {
  const d = { id: ++G.ids, v, n: n || [false, false], el: null, at: null };
  if (G.kind === 'dots' && !n) d.n = [Math.random() < 0.35, Math.random() < 0.35];
  return d;
}
// A random domino for a hand, not the same as one it has already.
function dealOne(hand) {
  const K = KIND[G.kind];
  for (let tries = 0; tries < 30; tries++) {
    const v = [rand(K.lo, K.hi), rand(K.lo, K.hi)];
    if (!hand.some((h) => (h.v[0] === v[0] && h.v[1] === v[1]) || (h.v[0] === v[1] && h.v[1] === v[0])) || tries === 29) return newDom(v);
  }
  return null;
}
// The driver's first domino: a double, whose dots show (never a number).
function starter() {
  const K = KIND[G.kind], v = rand(G.kind === 'col' ? 1 : K.lo, K.hi);
  return newDom([v, v], [false, false]);
}

/* ---------- the board ---------- */
// Upright and sideways alike: a hand along the top and one along the bottom, and between them the track, in rows
// back and forth, from the train to the station. The rows are as long as makes the dominoes biggest.
function measure() {
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 240 || H < 300) return null;
  const L = levelOf(G.level), T = G.len + 1;
  // the hands: the dominoes a hand is dealt, side by side (with the driver's one more, they shrink to fit)
  const face = clamp(Math.min(W * 0.11, H * 0.1), 58, 92), areaW = W - 12 - face - 34;
  const across = (c) => areaW / (2 * c + 0.2 * (c - 1));
  const hh = Math.round(clamp(Math.min(across(L.hand), 110) + 30, 88, 150)), hd = Math.min(across(L.hand), hh - 30);
  const trays = [{ x: 6, y: H - hh, w: W - 12, h: hh - 6 }, { x: 6, y: 6, w: W - 12, h: hh - 6 }];
  trays.forEach((t) => { t.face = face; t.areaX = t.x + face + 22; t.areaW = t.w - face - 30; });
  const top = hh + 4, bot = H - hh - 4, MH = bot - top;
  let best = null;
  for (let k = 2; k <= 7; k++) {
    const rows = Math.ceil(T / k), d = Math.min(W / (2 * k + 0.1 * (k - 1) + 2.8), MH / (rows * 1.85 + 0.3), 118);
    if (!best || d > best.d + 0.5) best = { k, rows, d };
  }
  const { k, rows, d } = best, gap = d * 0.1, pitch = d * 1.85;
  const rowW = k * 2 * d + (k - 1) * gap, x0 = (W - rowW) / 2;
  const y0 = top + (MH - rows * pitch) / 2 + pitch / 2 + d * 0.2;
  const dirOf = (r) => (r % 2 ? -1 : 1);
  const slot = (i) => { const r = (i / k) | 0, c = i % k, col = dirOf(r) > 0 ? c : k - 1 - c; return { i, r, x: x0 + col * (2 * d + gap) + d, y: y0 + r * pitch, dir: dirOf(r) }; };
  const m = x0;   // the margin either side of the rows
  const ew = Math.min(m * 0.88, d * 1.45), eh = (ew * 100) / 140;
  const last = slot(T - 1), sw = Math.min(m * 0.92, d * 1.35);
  const start = { x: x0 - ew * 0.5 - d * 0.04, y: y0 };
  const station = { x: last.x + last.dir * (d + gap + sw * 0.5), y: last.y, dir: last.dir };
  const g = { W, H, T, k, rows, d, gap, pitch, x0, y0, slot, trays, hd, across, hh, top, bot, ew, eh, sw, start, station };
  g.route = route(g);
  return g;
}
// The rails, as points every few pixels from the train to the station, each with how far along it is.
function route(g) {
  const segs = [], L = (a, b) => segs.push([a[0], a[1], a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3, a[0] + ((b[0] - a[0]) * 2) / 3, a[1] + ((b[1] - a[1]) * 2) / 3, b[0], b[1]]);
  let at = [g.start.x - g.ew * 0.3, g.start.y];
  for (let i = 0; i < g.T; i++) {
    const s = g.slot(i);
    if (i > 0 && g.slot(i - 1).r !== s.r) {   // round the end of the row, to the row below
      const a = g.slot(i - 1), e = a.x + a.dir * (g.d + g.gap / 2), ex = a.x + a.dir * (g.d + g.pitch * 0.62);
      L(at, [e, a.y]);
      segs.push([e, a.y, ex, a.y, ex, s.y, e, s.y]);
      at = [e, s.y];
    }
    L(at, [s.x, s.y]);
    at = [s.x, s.y];
  }
  L(at, [g.station.x + g.station.dir * g.sw * 0.3, g.station.y]);
  const bez = (q, t) => { const u = 1 - t; return [u * u * u * q[0] + 3 * u * u * t * q[2] + 3 * u * t * t * q[4] + t * t * t * q[6], u * u * u * q[1] + 3 * u * u * t * q[3] + 3 * u * t * t * q[5] + t * t * t * q[7]]; };
  const pts = [];
  segs.forEach((q) => {
    const n = Math.max(2, Math.ceil(Math.hypot(q[6] - q[0], q[7] - q[1]) / 5) + (q[2] === q[4] ? 12 : 0));
    for (let s = pts.length ? 1 : 0; s <= n; s++) pts.push(bez(q, s / n));
  });
  let len = 0;
  return pts.map((p, i) => { if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return { x: p[0], y: p[1], s: len }; });
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function drawBoard(g) {
  const c = fitCanvas(E.board, g.W, g.H);
  c.clearRect(0, 0, g.W, g.H);
  // a meadow
  c.save();
  roundRect(c, 4, 4, g.W - 8, g.H - 8, 22);
  c.clip();
  const sky = c.createLinearGradient(0, 0, 0, g.H);
  sky.addColorStop(0, '#E6F6DC');
  sky.addColorStop(1, '#C6E8B2');
  c.fillStyle = sky;
  c.fillRect(0, 0, g.W, g.H);
  c.fillStyle = 'rgba(255,255,255,.3)';
  for (let k = 0; k < 46; k++) {
    const x = ((k * 97) % 100) / 100 * g.W, y = ((k * 61) % 100) / 100 * g.H;
    c.beginPath(); c.ellipse(x, y, 7, 3, -0.4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.strokeStyle = LINE_C;
  c.lineWidth = 3;
  roundRect(c, 4, 4, g.W - 8, g.H - 8, 22);
  c.stroke();
  decorate(c, g);
  // the bed of the track, its sleepers and its two rails
  const P = g.route, d = g.d;
  const path = new Path2D();
  P.forEach((p, i) => (i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y)));
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = LINE_C;
  c.lineWidth = d * 0.86 + 5;
  c.stroke(path);
  c.strokeStyle = '#DCCCAE';
  c.lineWidth = d * 0.86;
  c.stroke(path);
  const at = (s) => { let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], t = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: Math.atan2(b.y - a.y, b.x - a.x) }; };
  const total = P[P.length - 1].s, step = d * 0.34;
  c.fillStyle = '#A8743F';
  c.strokeStyle = 'rgba(42,51,80,.55)';
  c.lineWidth = 1.5;
  for (let s = step / 2; s < total; s += step) {
    const p = at(s);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.a);
    c.fillRect(-d * 0.065, -d * 0.36, d * 0.13, d * 0.72);
    c.strokeRect(-d * 0.065, -d * 0.36, d * 0.13, d * 0.72);
    c.restore();
  }
  const rail = (off) => {
    const r = new Path2D();
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const x = p.x - ((b.y - a.y) / l) * off, y = p.y + ((b.x - a.x) / l) * off;
      if (i) r.lineTo(x, y); else r.moveTo(x, y);
    });
    return r;
  };
  [-1, 1].forEach((side) => {
    const r = rail(side * d * 0.24);
    c.strokeStyle = '#5E6878';
    c.lineWidth = Math.max(3, d * 0.075);
    c.stroke(r);
    c.strokeStyle = '#B9C2CF';
    c.lineWidth = Math.max(1.2, d * 0.03);
    c.stroke(r);
  });
  // the places still to fill: dashed outlines on the track
  c.setLineDash([8, 7]);
  c.lineWidth = 3;
  for (let i = G.track.length; i < g.T; i++) {
    const s = g.slot(i);
    roundRect(c, s.x - d + 3, s.y - d / 2 + 3, 2 * d - 6, d - 6, d * 0.16);
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.fill();
    c.strokeStyle = 'rgba(42,51,80,.45)';
    c.stroke();
  }
  c.setLineDash([]);
  drawStation(c, g);
}
// The station at the end of the track: a platform under a striped canopy, and the buffers where the rails end. It
// fits in the room between its row and the row above (1.35 of a domino's height over the rails).
function drawStation(c, g) {
  const S = g.station, d = g.d, w = g.sw, x = S.x, y = S.y;
  c.lineJoin = 'round';
  c.strokeStyle = LINE_C;
  c.lineWidth = 2.5;
  // the platform, just behind the rails
  c.fillStyle = '#EDE6D6';
  roundRect(c, x - w / 2, y - d * 0.72, w, d * 0.26, 6);
  c.fill(); c.stroke();
  // posts and the canopy
  c.fillStyle = '#9A6B3C';
  [-0.4, 0.4].forEach((f) => { roundRect(c, x + w * f - d * 0.045, y - d * 1.2, d * 0.09, d * 0.52, 3); c.fill(); c.stroke(); });
  const rx = x - w * 0.54, rw = w * 1.08, ry = y - d * 1.33, rh = d * 0.16, n = 6;
  c.save();
  c.beginPath(); c.moveTo(rx + rw * 0.1, ry); c.lineTo(rx + rw * 0.9, ry); c.lineTo(rx + rw, ry + rh); c.lineTo(rx, ry + rh); c.closePath();
  c.clip();
  for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#EF3E5C'; c.fillRect(rx + (rw * i) / n, ry, rw / n + 1, rh); }
  c.restore();
  c.beginPath(); c.moveTo(rx + rw * 0.1, ry); c.lineTo(rx + rw * 0.9, ry); c.lineTo(rx + rw, ry + rh); c.lineTo(rx, ry + rh); c.closePath();
  c.stroke();
  // scallops under the canopy
  c.fillStyle = '#EF3E5C';
  for (let i = 0; i < n; i++) { c.beginPath(); c.arc(rx + (rw * (i + 0.5)) / n, ry + rh, Math.min(rw / n / 2, d * 0.09), 0, Math.PI); c.fill(); c.stroke(); }
  // the buffers
  const bx = x + S.dir * (w * 0.42);
  c.fillStyle = '#EF3E5C';
  roundRect(c, bx - d * 0.09, y - d * 0.42, d * 0.18, d * 0.62, 4);
  c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF';
  roundRect(c, bx - d * 0.09, y - d * 0.2, d * 0.18, d * 0.12, 2);
  c.fill(); c.stroke();
}
// An Art drawing (a sticker) centred at x, y, size across, onto a canvas.
function artAt(c, a, x, y, size) {
  if (!a) return;
  const b = artBounds([a]), w = b[2] - b[0], h = b[3] - b[1], s = size / Math.max(w, h);
  c.save();
  c.translate(x - ((b[0] + b[2]) / 2) * s, y - ((b[1] + b[3]) / 2) * s);
  c.scale(s, s);
  drawArt(c, a, a, null, clamp(size / 45, 1.2, 2.2) / s, 2.5 / s);
  c.restore();
}
// Trees and flowers in the meadow: in the margin between two rows on the side with no turn, and under the last row
// if there's room. The same each time.
function decorate(c, g) {
  const d = g.d, spots = [], band = g.pitch - d * 0.95;
  for (let r = 0; r + 1 < g.rows; r++) {
    const s = g.slot(r * g.k), x = s.dir > 0 ? g.x0 / 2 : g.W - g.x0 / 2, size = Math.min(g.x0 * 0.8, band);
    if (Math.abs(x - g.station.x) < g.sw && r + 1 === g.rows - 1) continue;   // the station's room
    spots.push([x, s.y + g.pitch / 2, size]);
  }
  const lastY = g.slot(g.T - 1).y, room = g.bot - (lastY + d * 0.5) - 14;
  if (room > d * 0.6) for (let k = 0; k < 3; k++) spots.push([g.W * (0.2 + k * 0.3), lastY + d * 0.5 + 6 + room / 2, Math.min(room, d * 1.2)]);
  const kinds = ['tree', 'flower', 'bird', 'flower', 'tree', 'butterfly'];
  spots.forEach(([x, y, size], i) => {
    if (size < 40) return;
    const kind = kinds[(i + g.rows) % kinds.length];
    artAt(c, STICKS.get(kind), x, y, kind === 'tree' ? size : size * 0.72);
  });
}

/* ---------- placing things ---------- */
// A domino's box on the stage: centred at x, y, w across.
function setDom(d, p, fly) {
  const el = d.el, from = d.at, to = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
  el.getAnimations().forEach((a) => a.cancel());
  el.style.width = p.w + 'px';
  el.style.height = p.h + 'px';
  el.style.translate = `${to.x.toFixed(1)}px ${to.y.toFixed(1)}px`;
  if (fly && from && !REDUCED && (Math.abs(from.x - to.x) > 1 || Math.abs(from.y - to.y) > 1)) {
    const k = from.w / p.w, fx = from.x + from.w / 2 - p.w / 2, fy = from.y + from.h / 2 - p.h / 2;
    el.animate([{ translate: `${fx}px ${fy}px`, scale: `${k}` }, { translate: `${to.x}px ${to.y}px`, scale: '1' }], { duration: 320, easing: 'ease-out' });
  }
  d.at = to;
}
// Where each domino of a hand goes: in a row in its tray, beside the player's face.
function handSpots(side) {
  const g = G.geo, T = g.trays[side], hand = G.hands[side], hd = Math.min(g.hd, g.across(Math.max(1, hand.length))), hw = hd * 2, sp = hd * 0.2;
  const total = hand.length * hw + Math.max(0, hand.length - 1) * sp, xa = T.areaX + (T.areaW - total) / 2;
  return hand.map((_, k) => ({ x: xa + k * (hw + sp) + hd, y: T.y + T.h / 2, w: hw, h: hd }));
}
function layoutHand(side, fly) {
  const spots = handSpots(side);
  G.hands[side].forEach((d, k) => {
    if (G.drag && G.drag.d === d) return;
    paintHand(d);
    setDom(d, spots[k], fly);
  });
}
const trackSpot = (i) => { const s = G.geo.slot(i); return { x: s.x, y: s.y, w: G.geo.d * 2, h: G.geo.d, dir: s.dir }; };
// A domino in a hand shows its halves in their order; on the track, the half that joins faces the one before it.
function paintHand(d) {
  if (d.shown === 'hand') return;
  d.el.innerHTML = domSVG(d.v[0], d.v[1], G.kind, d.n[0], d.n[1]);
  d.shown = 'hand';
  d.el.dataset.v = d.v.join();
  d.el.classList.add('in-hand');
  d.el.classList.remove('on-track');
}
function paintTrack(d, i) {
  const dir = G.geo ? G.geo.slot(i).dir : 1, key = 'track' + dir;
  if (d.shown === key) return;
  d.el.innerHTML = dir > 0 ? domSVG(d.v[0], d.v[1], G.kind, d.n[0], d.n[1]) : domSVG(d.v[1], d.v[0], G.kind, d.n[1], d.n[0]);
  d.shown = key;
  d.el.dataset.v = d.v.join();
  d.el.classList.remove('in-hand', 'dim', 'gift', 'nudge');
  d.el.classList.add('on-track');
}
function makeEl(d) {
  const el = document.createElement('div');
  el.className = 'dt-dom';
  el.dataset.id = d.id;
  d.el = el;
  d.shown = '';
  E.layer.append(el);
  return el;
}
function placeTrain() {
  const g = G.geo, T = E.train, at = G.phase === 'done' ? trainEnd(g) : { x: g.start.x, y: g.start.y, dir: 1 };
  T.getAnimations().forEach((a) => a.cancel());
  E.trainIn.getAnimations().forEach((a) => a.cancel());
  T.style.width = g.ew + 'px';
  T.style.height = g.eh + 'px';
  T.style.translate = trainT(g, at.x, at.y);
  E.trainIn.style.scale = at.dir < 0 ? '-1 1' : '';
}
const trainT = (g, x, y) => `${(x - g.ew / 2).toFixed(1)}px ${(y + g.d * 0.12 - g.eh * 0.94).toFixed(1)}px`;
const trainEnd = (g) => ({ x: g.station.x - g.station.dir * g.ew * 0.12, y: g.station.y, dir: g.station.dir });
function placePassengers() {
  const g = G.geo, S = g.station, size = g.d * 0.44;
  E.pass.forEach((p, i) => {
    const x = S.x + (i ? 1 : -1) * g.sw * 0.2, y = S.y - g.d * 0.67 - size / 2;
    p.style.width = p.style.height = size + 'px';
    p.style.translate = `${(x - size / 2).toFixed(1)}px ${(y - size / 2).toFixed(1)}px`;
    if (p.dataset.key !== G.riders[i] + Math.round(size)) {
      p.dataset.key = G.riders[i] + Math.round(size);
      const c = fitCanvas(p.firstChild, size, size);
      c.clearRect(0, 0, size, size);
      artAt(c, STICKS.get(G.riders[i]), size / 2, size / 2, size * 0.96);
    }
  });
}
function layoutTrays() {
  const g = G.geo;
  [0, 1].forEach((side) => {
    const T = g.trays[side], el = E.trays[side], f = E.faces[side];
    Object.assign(el.style, { left: T.x + 'px', top: T.y + 'px', width: T.w + 'px', height: T.h + 'px' });
    const fs = Math.min(T.face, T.h - 14);
    Object.assign(f.style, { left: T.x + 12 + 'px', top: T.y + (T.h - fs) / 2 + 'px', width: fs + 'px', height: fs + 'px' });
  });
  drawFaces();
}
// Her face is a pink person; across the top, a blue person, or the teddy who plays by itself.
function drawFaces() {
  const teddy = G.players === 1;
  E.faces.forEach((f, side) => {
    const key = side && teddy ? 'teddy' : 'p' + side, fs = Math.round(f.clientWidth || 70);
    if (f.dataset.key === key + fs) return;
    f.dataset.key = key + fs;
    if (key === 'teddy') {
      f.innerHTML = `<canvas></canvas>${AUTO}`;
      const c = fitCanvas(f.firstChild, fs * 0.86, fs * 0.86);
      artAt(c, STICKS.get('teddy'), fs * 0.43, fs * 0.45, fs * 0.8);
    } else f.innerHTML = `<svg viewBox="-20 -2 40 40" aria-hidden="true">${PERSON(0, SIDES[side].body, 0.95)}</svg>`;
  });
  E.trays[1].style.setProperty('--tint', teddy ? TEDDY.tint : SIDES[1].tint);
  E.trays[1].style.setProperty('--ring', teddy ? TEDDY.ring : SIDES[1].ring);
  E.trays[0].style.setProperty('--tint', SIDES[0].tint);
  E.trays[0].style.setProperty('--ring', SIDES[0].ring);
}
function relayout() {
  if (!G || !E || E.screen.hidden) return;
  const g = measure();
  if (!g) return;
  G.geo = g;   // (a finger already on a domino keeps it: it's played or put back when it lifts)
  drawBoard(g);
  layoutTrays();
  G.track.forEach((d, i) => { paintTrack(d, i); setDom(d, trackSpot(i), false); });
  [0, 1].forEach((s) => layoutHand(s, false));
  placeTrain();
  if (G.phase === 'ride' && G.riding) rollTrain();
  placePassengers();
  markTurn();
}

/* ---------- whose turn, and where the next domino goes ---------- */
const isAuto = (side) => side === 1 && G.players === 1;
function markTurn() {
  if (!G) return;
  const side = G.turn, live = G.phase !== 'done' && G.phase !== 'ride';
  E.trays.forEach((t, s) => t.classList.toggle('on', live && s === side));
  E.faces.forEach((f, s) => { f.classList.toggle('on', live && s === side); f.classList.toggle('auto', s === 1 && G.players === 1); });
  const open = G.track.length ? openVal() : 0;
  G.hands.forEach((h, s) => h.forEach((d) => {
    d.el.classList.toggle('dim', !live || s !== side);
    d.el.dataset.side = s;
    d.el.dataset.fits = fitsEnd(d, open) ? '1' : '0';
  }));
  Object.assign(E.stage.dataset, { level: G.level, kind: G.kind, players: G.players, turn: G.turn, phase: G.phase, laid: G.track.length - 1, len: G.len,
    open, need: need(open), hands: G.hands.map((h) => h.length).join() });
  showNext();
}
// The empty place after the last domino glows in the color of whoever plays next, and the end it must match glows too.
function showNext() {
  const g = G.geo;
  if (!g) return;
  const i = G.track.length, live = i < g.T && G.phase !== 'done' && G.phase !== 'ride';
  E.next.hidden = E.open.hidden = !live;
  if (!live) return;
  const s = g.slot(i), d = g.d, ring = G.turn === 1 && G.players === 1 ? TEDDY.ring : SIDES[G.turn].ring;
  Object.assign(E.next.style, { left: s.x - d + 'px', top: s.y - d / 2 + 'px', width: d * 2 + 'px', height: d + 'px' });
  E.next.style.setProperty('--ring', ring);
  const p = g.slot(i - 1), hx = p.x + p.dir * d * 0.5;
  Object.assign(E.open.style, { left: hx - d / 2 + 'px', top: p.y - d / 2 + 'px', width: d + 'px', height: d + 'px' });
}
function nudgeNext() {
  [E.next, E.open].forEach((el) => { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); });
  later(() => [E.next, E.open].forEach((el) => el.classList.remove('nudge')), 900);
}

/* ---------- the game ---------- */
function setPhase(p) { G.phase = p; E.stage.dataset.phase = p; }
function newGame(level, players) {
  const kinds = kindsOf(level);
  let kind = kinds[0];
  if (kinds.length > 1) { const k = saved.get('next6', 'six'); kind = kinds.includes(k) ? k : kinds[0]; saved.set('next6', kinds[(kinds.indexOf(kind) + 1) % kinds.length]); }
  begin(level, players, kind, null, null, 0);
  save();
  intro();
}
// Starts a game: a fresh deal (track and hands null), or one put back as it was saved.
function begin(level, players, kind, track, hands, turn) {
  stopAll();
  const L = levelOf(level);
  G = { level, players, kind, len: L.len, track: [], hands: [[], []], turn, phase: 'wait', ids: 0, timers: new Set(), hintT: 0, hints: 0, wrongs: 0, away: false,
    said: -1, drag: null, geo: null, riders: shuffle(['bunny', 'kitten', 'puppy', 'duckling']).slice(0, 2) };
  E.layer.textContent = '';
  E.done.hide();
  G.track = track ? track.map((d) => newDom(d.v, d.n)) : [starter()];
  G.hands = hands ? hands.map((h) => h.map((d) => newDom(d.v, d.n))) : [[], []];
  for (const h of G.hands) while (h.length < L.hand) h.push(dealOne(h));
  G.track.forEach(makeEl);
  G.hands.forEach((h) => h.forEach(makeEl));
  renderTools();
  relayout();
}
function save() {
  if (!G) return;
  saved.set('level', G.level);
  saved.set('players', G.players);
  const pack = (d) => ({ v: d.v, n: d.n });
  saved.set('game', { level: G.level, kind: G.kind, track: G.track.map(pack), hands: G.hands.map((h) => h.map(pack)), turn: G.turn, over: G.phase === 'done' });
}
// A game saved before, if it all makes sense: dominoes of its kind, a track whose ends join, hands of the right size.
function restore(level, players) {
  const s = saved.get('game', null), L = levelOf(level);
  if (!s || typeof s !== 'object' || s.over || s.level !== level || !kindsOf(level).includes(s.kind)) return false;
  const K = KIND[s.kind], okV = (x) => Number.isInteger(x) && x >= K.lo && x <= K.hi;
  const okD = (d) => d && typeof d === 'object' && Array.isArray(d.v) && d.v.length === 2 && d.v.every(okV) && Array.isArray(d.n) && d.n.length === 2 && d.n.every((x) => typeof x === 'boolean');
  if (!Array.isArray(s.track) || s.track.length < 1 || s.track.length > L.len + 1 || !s.track.every(okD)) return false;
  for (let i = 1; i < s.track.length; i++) if (!joins(s.track[i - 1].v[1], s.track[i].v[0], s.kind)) return false;
  if (!Array.isArray(s.hands) || s.hands.length !== 2 || !s.hands.every((h) => Array.isArray(h) && h.length <= L.hand + 1 && h.every(okD))) return false;
  if (s.turn !== 0 && s.turn !== 1) return false;
  begin(level, players, s.kind, s.track, s.hands, s.turn);
  if (G.track.length >= G.len + 1) {   // the track was finished, and the sticker earned: the train is at the station
    setPhase('done');
    relayout();
    E.done.show(SAY.done, false);
    save();
    return true;
  }
  beginTurn(true);
  return true;
}
function intro() {
  const first = { col: SAY.intro, dots: SAY.intro, six: SAY.introSix, big: SAY.introBig }[G.kind];
  G.said = G.turn;
  later(() => say(first), 500);
  beginTurn(true, true);
}
function beginTurn(first, quiet) {
  if (!G) return;
  if (G.track.length >= G.len + 1) { ride(); return; }
  const side = G.turn;
  G.wrongs = 0;
  setPhase('wait');
  markTurn();
  if (!G.hands[side].some((d) => fitsEnd(d))) { later(() => gift(side), first ? 1600 : 700); return; }
  if (isAuto(side)) { setPhase('partner'); markTurn(); later(partnerPlay, first ? 1800 : 1100); return; }
  setPhase('turn');
  markTurn();
  armHint();
  if (!quiet && G.said !== side) {
    G.said = side;
    later(() => { if (G.phase === 'turn') say(G.players === 2 ? words(SAY.side, { s: side }) : SAY.your, { after: true }); }, 250);
  }
}
function nextTurn() { if (!G) return; G.turn = 1 - G.turn; save(); beginTurn(false); }

// The driver hands a domino that fits to a hand with none: the train whistles, and it flies over from the engine.
function gift(side) {
  if (!G) return;
  setPhase('gift');
  const K = KIND[G.kind], want = need(openVal()), other = rand(K.lo, K.hi);
  const d = newDom(Math.random() < 0.5 ? [want, other] : [other, want]);
  G.hands[side].push(d);
  makeEl(d);
  paintHand(d);
  const g = G.geo;
  d.at = { x: g.start.x - g.hd, y: g.start.y - g.eh * 0.5 - g.hd / 2, w: g.hd * 2, h: g.hd };
  d.el.style.translate = `${d.at.x}px ${d.at.y}px`;
  layoutHand(side, true);
  d.el.classList.add('gift');
  snd('toot');
  later(() => snd('gift'), 380);
  hop(E.train, 'translate');
  puff(2);
  if (!isAuto(side)) say(SAY.gift, { after: true });
  save();
  markTurn();
  later(() => {
    if (isAuto(side)) { setPhase('partner'); markTurn(); later(partnerPlay, 900); return; }
    setPhase('turn');
    markTurn();
    armHint();
  }, 900);
}
// The teddy's turn: it picks a domino that fits, lifts it and lays it.
function partnerPlay() {
  if (!G || G.phase !== 'partner') return;
  const fits = G.hands[1].filter((d) => fitsEnd(d));
  if (!fits.length) { beginTurn(false); return; }
  const d = fits[rand(0, fits.length - 1)];
  G.said = 1;   // her turn comes next, and is said
  d.el.classList.add('lift');
  later(() => { d.el.classList.remove('lift'); place(1, d); }, 650);
}
// A domino that fits goes on the track, turned so its matching half meets the end.
function place(side, d) {
  setPhase('moving');
  clearTimeout(G.hintT);
  hideHand();
  E.next.hidden = E.open.hidden = true;
  const open = openVal(), want = need(open), keep = d.v[0] === want;
  const t = d;
  if (!keep) { t.v = [d.v[1], d.v[0]]; t.n = [d.n[1], d.n[0]]; }
  G.hands[side] = G.hands[side].filter((x) => x !== d);
  G.track.push(t);
  const i = G.track.length - 1, p = trackSpot(i), from = d.at;
  // turned end to end on the way if its halves swap sides: the half on the left in the hand, and on the track
  const shownLeft = p.dir > 0 ? t.v[0] : t.v[1], handLeft = keep ? t.v[0] : t.v[1];
  paintTrack(t, i);
  t.el.classList.remove('dim', 'gift', 'lift', 'nudge');
  const to = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
  t.el.getAnimations().forEach((a) => a.cancel());
  t.el.style.width = p.w + 'px';
  t.el.style.height = p.h + 'px';
  t.el.style.translate = `${to.x}px ${to.y}px`;
  t.el.style.zIndex = 9;
  t.at = to;
  if (from && !REDUCED) {
    const flip = t.v[0] !== t.v[1] && shownLeft !== handLeft, k = from.w / p.w;
    const fx = from.x + from.w / 2 - p.w / 2, fy = from.y + from.h / 2 - p.h / 2, mx = (fx + to.x) / 2, my = (fy + to.y) / 2 - p.h * 0.5;
    t.el.animate([{ translate: `${fx}px ${fy}px`, scale: `${k}`, rotate: flip ? '180deg' : '0deg' }, { translate: `${mx}px ${my}px`, scale: '1.12', rotate: flip ? '90deg' : '0deg', offset: 0.55 },
      { translate: `${to.x}px ${to.y}px`, scale: '1', rotate: '0deg' }], { duration: 560, easing: 'ease-in-out' });
  }
  layoutHand(side, true);
  markTurn();
  later(() => landed(side, t, open), REDUCED ? 120 : 580);
}
function landed(side, t, open) {
  if (!G) return;
  t.el.style.zIndex = '';
  const i = G.track.length - 1, p = trackSpot(i), d = G.geo.d;
  snd('clack', i);
  const jx = p.x - p.dir * d * 0.5;
  const [sx, sy] = screenAt(p.x - p.dir * d, p.y);
  sparkle(sx, sy, SPARKS, 7, d * 0.7);
  // what was matched, in a bubble over the join, and said
  const v = t.v[0];
  if (G.kind === 'six') { popText(`${open}+${v}=6`, jx, p.y - d * 0.55); say(words(SAY.six, { a: open, b: v })); }
  else if (G.kind === 'big') { popText(String(v), jx, p.y - d * 0.55); say(v > 5 ? words(SAY.big, { a: v, b: v - 5 }) : num(v)); }
  else { popText(String(v), jx, p.y - d * 0.55); say(num(v)); }
  puff(1);
  snd('chug', 2);
  // the hand is dealt a new domino, if it's short of one
  const L = levelOf(G.level);
  if (G.hands[side].length < L.hand && G.track.length < G.len + 1) {
    const n = dealOne(G.hands[side]);
    G.hands[side].push(n);
    makeEl(n);
    paintHand(n);
    const T = G.geo.trays[side];
    n.at = { x: T.x + T.w, y: T.y + T.h / 2 - G.geo.hd / 2, w: G.geo.hd * 2, h: G.geo.hd };
    n.el.style.translate = `${n.at.x}px ${n.at.y}px`;
    later(() => snd('deal'), 250);
  }
  layoutHand(side, true);
  save();
  markTurn();
  if (G.track.length >= G.len + 1) {
    E.done.won();   // the sticker is hers now: the ride to the station can't lose it
    later(ride, 1300);
    return;
  }
  later(nextTurn, 1200);
}
// A domino that doesn't fit: it shakes and goes back, and the end of the track glows.
function wrong(d, side) {
  sfx.oops();
  G.wrongs++;
  layoutHand(side, true);
  if (!REDUCED) d.el.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 450, delay: 200 });
  nudgeNext();
  if (G.wrongs >= 2) later(hint, 700);
  else armHint();
}
// A domino of a hand that isn't playing now: it wobbles, and the face of whoever's turn it is bounces.
function notYet(d) {
  if (!REDUCED) d.el.animate([{ translate: d.el.style.translate }, { translate: `${d.at.x}px ${d.at.y - 8}px` }, { translate: d.el.style.translate }], { duration: 260 });
  hop(E.faces[G.turn], 'transform');
}

// The track reaches the station: the train rides all of it, along every turn, and pulls in.
function ride() {
  if (!G || G.phase === 'ride' || G.phase === 'done') return;
  setPhase('ride');
  clearTimeout(G.hintT);
  hideHand();
  markTurn();
  const P = G.geo.route, ms = REDUCED ? 0 : clamp(P[rideEnd()].s * 4.2, 2600, 6200);
  say(SAY.ride, { after: true });
  snd('toot');
  if (ms) {
    G.riding = { t0: performance.now(), ms };
    rollTrain();
    for (let t = 0; t < ms - 300; t += 680) later(() => snd('chug', 4), t);
    for (let t = 300; t < ms - 200; t += 420) later(() => puff(1), t);
  }
  later(arrived, ms + 150);
}
// Where the ride stops: where the engine reaches the station.
function rideEnd() {
  const g = G.geo, P = g.route, end = trainEnd(g);
  const last = P.findIndex((p) => (end.dir > 0 ? p.x >= end.x : p.x <= end.x) && Math.abs(p.y - end.y) < 2);
  return last < 0 ? P.length - 1 : last;
}
// The train rolls along the track, from as far as it has got (the iPad can turn during the ride).
function rollTrain() {
  const g = G.geo, P = g.route, last = rideEnd(), { t0, ms } = G.riding, n = 48, frames = [], flips = [];
  let dir = 1;
  for (let k = 0; k <= n; k++) {
    const s = (P[last].s * k) / n;
    let i = 1;
    while (i < last && P[i].s < s) i++;
    const p = P[i], q = P[Math.max(0, i - 1)];
    if (Math.abs(p.x - q.x) > 0.5) dir = p.x < q.x ? -1 : 1;   // facing the way it goes (round a turn, it turns over)
    frames.push({ translate: trainT(g, p.x, p.y), offset: k / n });
    flips.push({ scale: dir < 0 ? '-1 1' : '1 1', offset: k / n });
  }
  E.train.style.translate = frames[n].translate;
  E.trainIn.style.scale = flips[n].scale;
  const so = Math.max(0, performance.now() - t0);
  [E.train.animate(frames, { duration: ms, easing: 'ease-in-out' }), E.trainIn.animate(flips, { duration: ms, easing: 'ease-in-out' })].forEach((a) => { a.currentTime = so; });
}
function arrived() {
  if (!G || G.phase === 'done') return;
  setPhase('done');
  placeTrain();
  markTurn();
  save();
  snd('toot');
  E.pass.forEach((p, i) => later(() => hop(p, 'translate'), 200 + i * 180));
  later(() => {
    E.done.show(SAY.done);
    sfx.fanfare();
    confetti(['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#FF8FBF']);
    say(SAY.done, { after: true });
  }, 500);
}

/* ---------- little things that happen ---------- */
const stagePt = (e) => { const b = E.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
const screenAt = (x, y) => { const b = E.stage.getBoundingClientRect(); return [b.left + x, b.top + y]; };
// A quick hop: el placed by its translate (prop 'translate') or not.
function hop(el, prop) {
  if (REDUCED || !el) return;
  if (prop === 'translate') {
    const t = el.style.translate || '0px 0px', [x, y] = t.split(' ').map(parseFloat);
    el.animate([{ translate: t }, { translate: `${x}px ${y - 14}px`, offset: 0.4 }, { translate: t }], { duration: 420, easing: 'ease-out' });
  } else el.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.06)', offset: 0.4 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
}
// Puffs of steam from the funnel, wherever the engine is now.
function puff(n) {
  if (!G || !G.geo || REDUCED) return;
  const g = G.geo, cs = getComputedStyle(E.train), [tx, ty] = (cs.translate || '0px 0px').split(' ').map(parseFloat);
  const flip = (getComputedStyle(E.trainIn).scale || '1').startsWith('-');
  const x = tx + g.ew * (flip ? 1 - 0.73 : 0.73), y = ty + g.eh * 0.12;
  for (let k = 0; k < n; k++) {
    const s = document.createElement('span'), r = g.d * (0.22 + k * 0.05);
    s.className = 'dt-puff';
    s.style.width = s.style.height = r * 2 + 'px';
    E.stage.append(s);
    const dx = (flip ? 1 : -1) * g.d * (0.25 + k * 0.1);
    const a = s.animate([{ translate: `${x - r}px ${y - r}px`, scale: '.4', opacity: 0.95 }, { translate: `${x - r + dx}px ${y - r - g.d * 0.9}px`, scale: '1.3', opacity: 0 }],
      { duration: 1300, delay: k * 220, easing: 'ease-out', fill: 'backwards' });
    a.onfinish = a.oncancel = () => s.remove();
  }
}
function popText(text, x, y) {
  const el = document.createElement('span');
  el.className = 'dt-pop';
  el.textContent = text;
  el.style.fontSize = Math.round(clamp(G.geo.d * 0.38, 18, 40)) + 'px';
  el.style.left = Math.round(x) + 'px';
  el.style.top = Math.round(y) + 'px';
  E.stage.append(el);
  if (REDUCED) { later(() => el.remove(), 1400); return; }
  const a = el.animate([{ transform: 'translate(-50%, -20%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%, -60%) scale(1.1)', opacity: 1, offset: 0.2 },
    { transform: 'translate(-50%, -70%) scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%, -110%) scale(1)', opacity: 0 }], { duration: 1700, easing: 'ease-out' });
  a.onfinish = a.oncancel = () => el.remove();
}

/* ---------- touch: tap a domino to play it, or drag it to the track ---------- */
function findHand(el) {
  for (const s of [0, 1]) { const d = G.hands[s].find((x) => x.el === el); if (d) return { d, side: s }; }
  return null;
}
function onDown(e) {
  if (!G || !G.geo || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('button')) return;
  if (e.isPrimary && G.drag) dropDrag(null);   // a new first finger: a lift that went missing is over
  poke();
  const el = e.target.closest('.dt-dom.in-hand'), h = el && findHand(el);
  if (!h) return;
  e.preventDefault();
  if (G.phase !== 'turn' || h.side !== G.turn || isAuto(h.side)) { notYet(h.d); return; }
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tap still counts */ }
  const p = stagePt(e);
  G.drag = { id: e.pointerId, d: h.d, side: h.side, x0: p.x, y0: p.y, moved: false, base: { ...h.d.at } };
  h.d.el.classList.add('lift');
  h.d.el.style.zIndex = 9;
}
function onMove(e) {
  const D = G && G.drag;
  if (!D || e.pointerId !== D.id) return;
  const p = stagePt(e), dx = p.x - D.x0, dy = p.y - D.y0;
  if (!D.moved && Math.hypot(dx, dy) < 10) return;
  D.moved = true;
  D.d.el.style.translate = `${D.base.x + dx}px ${D.base.y + dy}px`;
  D.d.at = { ...D.base, x: D.base.x + dx, y: D.base.y + dy };
}
function onUp(e) {
  const D = G && G.drag;
  if (!D || e.pointerId !== D.id) return;
  dropDrag(e.type === 'pointerup' ? stagePt(e) : null);
}
// The finger lifts: a tap plays the domino; so does a drag that ends over the track. Anything else puts it back.
function dropDrag(p) {
  const D = G.drag;
  G.drag = null;
  D.d.el.classList.remove('lift');
  D.d.el.style.zIndex = '';
  if (!p || G.phase !== 'turn') { layoutHand(D.side, true); return; }
  const g = G.geo, overTrack = p.y > g.top - g.d * 0.3 && p.y < g.bot + g.d * 0.3;
  if (D.moved && !overTrack) { layoutHand(D.side, true); return; }
  if (fitsEnd(D.d)) place(D.side, D.d);
  else wrong(D.d, D.side);
}

/* ---------- hints: the hand shows a domino that fits going to the track ---------- */
function hint() {
  if (!G || !G.geo || G.away || G.phase !== 'turn') return;
  const side = G.turn, f = G.hands[side].find((d) => fitsEnd(d));
  if (!f) return;
  f.el.classList.remove('nudge');
  void f.el.offsetWidth;
  f.el.classList.add('nudge');
  later(() => f.el.classList.remove('nudge'), 1400);
  const s = G.geo.slot(G.track.length);
  showHand({ drag: [f.el, [s.x, s.y]], on: E.stage, size: clamp(G.geo.d * 0.7, 56, 80) });
  if (G.hints <= 1) say(G.kind === 'six' ? SAY.whichSix : SAY.which);
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hintT);
  if (G.hints >= 3 || G.phase !== 'turn') return;
  G.hintT = setTimeout(() => {
    if (!G || G.away || G.phase !== 'turn') return;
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
  G = null;
}

/* ---------- the bar: one player or two, and the levels ---------- */
function renderTools() {
  if (!E) return;
  const lvl = G ? G.level : savedLevel(), pl = G ? G.players : savedPlayers();
  rankedSizes(E.levels, LEVELS.map((x) => ({ ...x, shown: '' })), lvl, levelIcon, (x) => tr(x.label), (n) => { hush(); saved.set('level', n); newGame(n, G ? G.players : savedPlayers()); });
  E.who.innerHTML = playersIcon(pl);
  E.who.dataset.n = pl;
  E.who.setAttribute('aria-pressed', String(pl === 2));
  E.who.setAttribute('aria-label', tr(PLAYERS[1].label));
  E.who.title = tr(PLAYERS[pl - 1].label);
}
function setPlayers(n) {
  saved.set('players', n);
  if (!G) { renderTools(); return; }
  G.players = n;
  save();
  renderTools();
  drawFaces();
  // the top hand's turn: now the teddy's to play, or a second player's
  if (G.turn === 1 && (G.phase === 'turn' || G.phase === 'partner')) {
    G.timers.forEach((t) => clearTimeout(t.id));
    G.timers.clear();
    G.hands[1].forEach((d) => d.el.classList.remove('lift'));
    G.said = -1;
    beginTurn(false);
  }
  else markTurn();
}

const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <g transform="translate(3 92) scale(.27)">${domSVG(2, 2, 'col').replace(/<\/?svg[^>]*>/g, '')}</g>
  <g transform="translate(63 92) scale(.27)">${domSVG(2, 3, 'col').replace(/<\/?svg[^>]*>/g, '')}</g>
  <g transform="translate(0 13) scale(.86)">${ENGINE.replace(/<\/?svg[^>]*>/g, '')}</g>
  <circle cx="92" cy="12" r="7" fill="#FFFFFF" stroke="#2A3350" stroke-width="2.5"/><circle cx="104" cy="7" r="5" fill="#FFFFFF" stroke="#2A3350" stroke-width="2.5"/>
</svg>`;

addGame({
  id: 'domino-train',
  name: { en: 'Domino Train', pt: 'Comboio de Dominós' },
  tile: { color: '#FFE9C9', art: TILE },
  css: `
    #game-domino-train .play-stage { touch-action: none; }
    #game-domino-train .dt-board { position: absolute; left: 0; top: 0; z-index: 0; pointer-events: none; }
    #game-domino-train .dt-tray { position: absolute; z-index: 1; border-radius: 22px; box-sizing: border-box; background: var(--tint);
      box-shadow: 0 0 0 3px ${LINE_C}; opacity: .62; transition: opacity .3s ease, box-shadow .3s ease; pointer-events: none; }
    #game-domino-train .dt-tray.on { opacity: 1; box-shadow: 0 0 0 3px ${LINE_C}, 0 0 0 8px var(--ring), 0 0 22px 8px var(--ring); }
    #game-domino-train .dt-face { position: absolute; z-index: 2; display: grid; place-items: center; border-radius: 50%; background: #FFFFFF; box-sizing: border-box;
      box-shadow: 0 0 0 3px ${LINE_C}; opacity: .6; transition: opacity .3s ease, scale .3s ease; pointer-events: none; }
    #game-domino-train .dt-face.on { opacity: 1; scale: 1.08; box-shadow: 0 0 0 3px ${LINE_C}, 0 0 0 8px #FFC83D; }
    #game-domino-train .dt-face svg:not(.dt-auto) { width: 78%; height: 78%; }
    #game-domino-train .dt-face canvas { display: block; }
    #game-domino-train .dt-face .dt-auto { display: none; position: absolute; right: -8%; bottom: -6%; width: 36%; }
    #game-domino-train .dt-face.auto .dt-auto { display: block; }
    #game-domino-train .dt-layer { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
    #game-domino-train .dt-dom { position: absolute; left: 0; top: 0; pointer-events: none; transition: opacity .3s ease, filter .3s ease; }
    #game-domino-train .dt-dom svg { display: block; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 3px 0 rgba(42, 51, 80, .28)); }
    #game-domino-train .dt-dom.in-hand { pointer-events: auto; cursor: pointer; z-index: 5; }
    #game-domino-train .dt-dom.dim { opacity: .58; }
    #game-domino-train .dt-dom.lift { scale: 1.1; z-index: 9; filter: drop-shadow(0 8px 8px rgba(42, 51, 80, .3)); }
    #game-domino-train .dt-dom.gift svg { animation: dt-gift 1.4s ease-in-out infinite; }
    @keyframes dt-gift { 50% { filter: drop-shadow(0 3px 0 rgba(42, 51, 80, .28)) drop-shadow(0 0 10px #FFC83D) drop-shadow(0 0 4px #FFC83D); } }
    #game-domino-train .dt-dom.nudge svg { animation: dt-nudge .7s ease-in-out 2; }
    @keyframes dt-nudge { 0%, 100% { transform: none; } 25% { transform: translateY(-12%) rotate(-5deg); } 75% { transform: translateY(-12%) rotate(5deg); } }
    #game-domino-train .dt-next { position: absolute; z-index: 2; pointer-events: none; border-radius: 16%/32%; box-sizing: border-box;
      border: 5px dashed var(--ring); box-shadow: 0 0 0 3px #FFFFFF, inset 0 0 0 3px #FFFFFF; animation: dt-glow 1.3s ease-in-out infinite; }
    #game-domino-train .dt-open { position: absolute; z-index: 4; pointer-events: none; border-radius: 22%; box-sizing: border-box;
      border: 5px solid #FFC83D; box-shadow: 0 0 12px 2px #FFC83D; opacity: .9; }
    @keyframes dt-glow { 50% { box-shadow: 0 0 0 6px #FFFFFF, inset 0 0 0 3px #FFFFFF, 0 0 18px 6px var(--ring); } }
    #game-domino-train .dt-next.nudge, #game-domino-train .dt-open.nudge { animation: dt-shake .45s ease 2; border-color: #FFC83D; }
    @keyframes dt-shake { 25% { translate: -5px 0; } 75% { translate: 5px 0; } }
    #game-domino-train .dt-train { position: absolute; left: 0; top: 0; z-index: 7; pointer-events: none; }
    #game-domino-train .dt-train-in, #game-domino-train .dt-train-in svg { display: block; width: 100%; height: 100%; }
    #game-domino-train .dt-pass { position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; }
    #game-domino-train .dt-pass canvas { display: block; }
    #game-domino-train .dt-puff { position: absolute; left: 0; top: 0; z-index: 8; pointer-events: none; border-radius: 50%; background: #FFFFFF;
      box-shadow: 0 0 0 2.5px rgba(42, 51, 80, .55); }
    #game-domino-train .dt-pop { position: absolute; z-index: 10; pointer-events: none; padding: .05em .4em; border-radius: .6em; background: #FFFFFF; white-space: nowrap;
      color: ${LINE_C}; box-shadow: 0 0 0 3px ${LINE_C}; font: 800 26px/1.15 var(--font-display); transform: translate(-50%, -60%); }
    #game-domino-train .game-tools .sizes { gap: 6px; flex-wrap: nowrap; }
    #game-domino-train .tools .size { padding: 4px 7px; }
    #game-domino-train .tools .size svg { width: 32px; height: 32px; }
    #game-domino-train .dt-who svg { width: 32px; height: 32px; }
  `,
  build(el) {
    E = el;
    E.board = document.createElement('canvas');
    E.board.className = 'dt-board';
    el.stage.append(E.board);
    E.trays = [0, 1].map(() => { const t = document.createElement('div'); t.className = 'dt-tray'; el.stage.append(t); return t; });
    E.faces = [0, 1].map(() => { const f = document.createElement('div'); f.className = 'dt-face'; el.stage.append(f); return f; });
    E.next = document.createElement('div');
    E.next.className = 'dt-next';
    E.open = document.createElement('div');
    E.open.className = 'dt-open';
    E.pass = [0, 1].map(() => { const p = document.createElement('div'); p.className = 'dt-pass'; p.innerHTML = '<canvas></canvas>'; el.stage.append(p); return p; });
    E.layer = document.createElement('div');
    E.layer.className = 'dt-layer';
    E.train = document.createElement('div');
    E.train.className = 'dt-train';
    E.train.innerHTML = `<div class="dt-train-in">${ENGINE}</div>`;
    E.trainIn = E.train.firstChild;
    el.stage.append(E.next, E.layer, E.open, E.train);
    E.who = document.createElement('button');
    E.who.type = 'button';
    E.who.className = 'btn icon dt-who';
    E.who.addEventListener('click', () => setPlayers((G ? G.players : savedPlayers()) === 2 ? 1 : 2));
    E.levels = document.createElement('div');
    E.levels.className = 'sizes';
    E.levels.setAttribute('role', 'radiogroup');
    el.tools.append(E.who, E.levels);
    E.done = donePanel(el.tray, [{ label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', primary: true, onClick: () => { if (G) { hush(); newGame(G.level, G.players); } } }]);
    const labels = () => { renderTools(); E.levels.setAttribute('aria-label', tr({ en: 'Level', pt: 'Nível' })); };
    labels();
    onLang(labels);
    el.stage.addEventListener('pointerdown', onDown);
    el.stage.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, onUp));
    // the numbers on the dominoes are in the app's font: draw them again once it has arrived
    if (document.fonts && document.fonts.load) document.fonts.load('800 20px Grandstander').then(() => { if (G && !E.screen.hidden) relayout(); }, () => {});
  },
  show() {
    if (G) {
      // back mid-game: as it was, and whatever was about to happen happens now
      G.away = false;
      const waiting = [...G.timers].map((t) => t.fn);
      G.timers.clear();
      renderTools();
      relayout();
      // left during the ride: the train got there meanwhile
      if (G.phase === 'ride') { waiting.length = 0; arrived(); }
      else if (G.phase === 'done') E.done.show(SAY.done, false);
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
    if (G.drag) dropDrag(null);
    G.timers.forEach((t) => clearTimeout(t.id));
    clearTimeout(G.hintT);
    hideHand();
    silence();
    try { E.stage.getAnimations({ subtree: true }).forEach((a) => { try { a.finish(); } catch (e) { a.cancel(); } }); } catch (e) { /* nothing running */ }
    E.stage.querySelectorAll('.dt-puff, .dt-pop').forEach((p) => p.remove());
    E.board.width = E.board.height = 0;   // drawn again on the way back
  },
  layout() { relayout(); },
  away() { if (G) { if (G.drag) dropDrag(null); save(); } },
});
