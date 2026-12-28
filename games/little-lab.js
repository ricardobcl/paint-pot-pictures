// games/little-lab.js: Little Lab. Things from her world go into a tub of water: does each float, or sink? Every thing
// does what the real one does (an apple floats, a coin sinks, a big log floats), and the water splashes and ripples.
// Levels: drop each in and watch, then sort them onto the floats shelf and the sinks shelf; guess first, with things in
// boxes by what they're made of (wood, metal, plastic, stone and glass); and tricky ones (a big log floats, a little
// coin sinks), then a clay ball that sinks, squashed into a boat that floats and carries cupcakes, until it has too many.
const store = gameStore('little-lab');
let G = null;   // the round, the tub and what's moving, while the game is open
let E = null;   // its elements, made once in build()
let taught = false;   // she has put something in the water this visit: no more demonstrations at the start

const OUT = '#2A3350';
const LART = {};
((ART_DATA.games || {})['little-lab'] || []).forEach((a) => { LART[a.id] = a; });

/* ---------- the things, and what they really do in water ----------
   rho: how heavy it is for its size, against water (below 1 it floats, and that much of it is under the surface).
   size: how big it is on screen, against an apple. flat: it flutters as it sinks. */
const THINGS = {
  apple: { rho: 0.8, size: 1, mat: 'fruit', name: { en: 'The apple', pt: 'A maçã' } },
  orange: { rho: 0.85, size: 1, mat: 'fruit', name: { en: 'The orange', pt: 'A laranja' } },
  peeled: { rho: 1.05, size: 0.95, mat: 'fruit', name: { en: 'The peeled orange', pt: 'A laranja descascada' } },
  grapes: { rho: 1.1, size: 0.85, mat: 'fruit', name: { en: 'The grapes', pt: 'As uvas' } },
  watermelon: { rho: 0.95, size: 1.65, mat: 'fruit', name: { en: 'The big watermelon', pt: 'A melancia grande' } },
  log: { rho: 0.6, size: 1.75, mat: 'wood', name: { en: 'The big log', pt: 'O tronco grande' } },
  pencil: { rho: 0.6, size: 1.1, mat: 'wood', name: { en: 'The pencil', pt: 'O lápis' } },
  block: { rho: 0.55, size: 0.95, mat: 'wood', name: { en: 'The wooden block', pt: 'O bloco de madeira' } },
  cork: { rho: 0.24, size: 0.75, mat: 'wood', name: { en: 'The cork', pt: 'A rolha' } },
  pinecone: { rho: 0.5, size: 0.95, mat: 'wood', name: { en: 'The pine cone', pt: 'A pinha' } },
  spoon: { rho: 7.8, size: 1.05, mat: 'metal', flat: true, name: { en: 'The spoon', pt: 'A colher' } },
  key: { rho: 8.5, size: 0.85, mat: 'metal', flat: true, name: { en: 'The key', pt: 'A chave' } },
  coin: { rho: 8.9, size: 0.62, mat: 'metal', flat: true, name: { en: 'The little coin', pt: 'A moedinha' } },
  duck: { rho: 0.15, size: 1, mat: 'plastic', name: { en: 'The rubber duck', pt: 'O patinho de borracha' } },
  ball: { rho: 0.1, size: 0.95, mat: 'plastic', name: { en: 'The ball', pt: 'A bola' } },
  boat: { rho: 0.25, size: 1.05, mat: 'plastic', name: { en: 'The toy boat', pt: 'O barquinho' } },
  beachball: { rho: 0.04, size: 1.6, mat: 'plastic', name: { en: 'The big beach ball', pt: 'A bola de praia grande' } },
  stone: { rho: 2.6, size: 0.9, mat: 'stone', name: { en: 'The stone', pt: 'A pedra' } },
  marble: { rho: 2.5, size: 0.62, mat: 'stone', name: { en: 'The little marble', pt: 'O berlinde pequenino' } },
  shell: { rho: 2.7, size: 0.85, mat: 'stone', name: { en: 'The shell', pt: 'A concha' } },
  leaf: { rho: 0.5, size: 0.95, mat: null, flat: true, name: { en: 'The leaf', pt: 'A folha' } },
  sponge: { rho: 0.2, size: 0.95, mat: null, name: { en: 'The sponge', pt: 'A esponja' } },
  ice: { rho: 0.92, size: 0.8, mat: null, name: { en: 'The ice cube', pt: 'O cubo de gelo' } },
  clay: { rho: 1.8, size: 0.9, mat: null, name: { en: 'A ball of clay', pt: 'Uma bola de plasticina' } },
  clayboat: { rho: 0.3, size: 1.5, mat: null, name: { en: 'A clay boat', pt: 'Um barco de plasticina' } },
};
const own = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(THINGS, id);
const floats = (id) => THINGS[id].rho < 1;
const MATS = {
  wood: { box: 'crate', name: { en: 'Wood!', pt: 'Madeira!' } },
  metal: { box: 'tin', name: { en: 'Metal!', pt: 'Metal!' } },
  plastic: { box: 'tub', name: { en: 'Plastic!', pt: 'Plástico!' } },
  stone: { box: 'jar', name: { en: 'Stone and glass!', pt: 'Pedra e vidro!' } },
};
const MAT_THINGS = { wood: ['pencil', 'block', 'cork', 'pinecone'], metal: ['spoon', 'key', 'coin'], plastic: ['duck', 'ball', 'boat'], stone: ['stone', 'marble', 'shell'] };
const L4_FLOAT = ['duck', 'apple', 'leaf', 'cork', 'sponge', 'ball', 'pinecone', 'block'], L4_SINK = ['stone', 'coin', 'key', 'spoon', 'marble', 'shell'];
const L5_PAIRS = [['wood', 'metal'], ['plastic', 'stone'], ['wood', 'stone'], ['plastic', 'metal']];
// at 6+: one big thing that floats, one little thing that sinks, and one surprise
const L6_BIG = ['log', 'beachball', 'watermelon'], L6_SMALL = ['coin', 'marble', 'grapes'], L6_ODD = ['peeled', 'ice', 'orange'];
const CAKES = 6, CARRY = 4;   // cupcakes on the plate, and how many the clay boat carries before the next one sinks it

const WORDS = {
  drop: { en: 'Drop each thing in the water. Does it float, or sink?', pt: 'Deixa cair cada coisa na água. Flutua ou afunda?' },
  sort: { en: 'Now sort them! Floating things up here, sinking things down here.', pt: 'Agora arruma! O que flutua aqui em cima, o que afunda aqui em baixo.' },
  guess: { en: 'Will it float, or sink?', pt: 'Flutua ou afunda?' },
  floats: { en: 'It floats!', pt: 'Flutua!' },
  sinks: { en: 'It sinks!', pt: 'Afunda!' },
  right: { en: 'You guessed it!', pt: 'Adivinhaste!' },
  surprise: { en: 'Surprise!', pt: 'Surpresa!' },
  shape: { en: 'Can we make the clay float? Tap it to squash it into a boat!', pt: 'Será que a plasticina consegue flutuar? Toca para a esmagar e fazer um barco!' },
  boat: { en: 'A clay boat! Will it float, or sink?', pt: 'Um barco de plasticina! Flutua ou afunda?' },
  load: { en: 'Put cupcakes on the boat! How many can it carry?', pt: 'Põe queques no barco! Quantos consegue levar?' },
  tooMany: { en: 'Glug, glug! Too many!', pt: 'Glu, glu! Demasiados!' },
  done4: { en: 'All sorted!', pt: 'Tudo arrumado!' },
  done5: { en: 'What a scientist!', pt: 'Que cientista!' },
  done6: { en: 'The clay boat carried {n} cupcakes!', pt: 'O barco de plasticina levou {n} queques!' },
  again: { en: 'More things', pt: 'Mais coisas' },
  floatTray: { en: 'Things that float', pt: 'Coisas que flutuam' },
  sinkTray: { en: 'Things that sink', pt: 'Coisas que afundam' },
  count: { en: ['One', 'Two', 'Three', 'Four', 'Five', 'Six'], pt: ['Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis'] },
};
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_NAMES = { 4: { en: 'Drop, watch, sort', pt: 'Deixa cair, vê, arruma' }, 5: { en: 'Guess first', pt: 'Adivinha primeiro' },
  6: { en: 'Tricky things, and a clay boat', pt: 'Coisas difíceis e um barco de plasticina' } };

/* ---------- making a round ----------
   Plain data, saved as it goes. Each thing is on the shelf, in the tub, or on a tray (at: 'float' or 'sink'); at 5
   and 6+ with the guess she made. At 6+ the clay comes after: its guess, how squashed it is, the boat's guess and the
   cupcakes on board. */
function makeRound(level, n) {
  const R = { v: 1, level, things: [], phase: level === 4 ? 'drop' : 'guess', mats: [], clay: { guess: null, shape: 0, boatGuess: null, cakes: 0 } };
  let ids;
  if (level === 4) ids = shuffle([...shuffle(L4_FLOAT.slice()).slice(0, 2), ...shuffle(L4_SINK.slice()).slice(0, 2)]);
  else if (level === 5) {
    R.mats = L5_PAIRS[n % L5_PAIRS.length].slice();
    // a box at a time, so she sees that the things in each one do the same
    ids = R.mats.flatMap((m) => shuffle(MAT_THINGS[m].slice()).slice(0, 3));
  } else {
    const big = L6_BIG[n % 3], small = L6_SMALL[(n + 1) % 3], odd = L6_ODD.filter((x) => x !== small)[n % 2];
    ids = [big, small, odd];
  }
  R.things = ids.map((id) => ({ id, at: 'shelf', u: null, guess: null }));
  return R;
}
const AT = ['shelf', 'tub', 'float', 'sink'], PHASES = ['drop', 'sort', 'guess', 'clay', 'shape', 'boat', 'load', 'done'];
function validRound(R) {
  if (!R || typeof R !== 'object' || R.v !== 1 || ![4, 5, 6].includes(R.level) || !PHASES.includes(R.phase)) return false;
  if (!Array.isArray(R.things) || R.things.length < 2 || R.things.length > 8) return false;
  const ok = R.things.every((t) => t && own(t.id) && AT.includes(t.at) && (t.at !== 'float' || floats(t.id)) && (t.at !== 'sink' || !floats(t.id)) &&
    (t.u === null || (Number.isFinite(t.u) && t.u >= 0 && t.u <= 1)) && [null, 'float', 'sink'].includes(t.guess));
  if (!ok || new Set(R.things.map((t) => t.id)).size !== R.things.length) return false;
  if (!Array.isArray(R.mats) || !R.mats.every((m) => Object.prototype.hasOwnProperty.call(MATS, m))) return false;
  const C = R.clay;
  if (!C || typeof C !== 'object' || ![null, 'float', 'sink'].includes(C.guess) || ![null, 'float', 'sink'].includes(C.boatGuess) ||
    !Number.isInteger(C.shape) || C.shape < 0 || C.shape > 3 || !Number.isInteger(C.cakes) || C.cakes < 0 || C.cakes > CARRY + 1) return false;
  // each phase only where its level has it, and with what it needs
  const L4 = ['drop', 'sort', 'done'], L5 = ['guess', 'done'], L6 = ['guess', 'clay', 'shape', 'boat', 'load', 'done'];
  if (!(R.level === 4 ? L4 : R.level === 5 ? L5 : L6).includes(R.phase)) return false;
  if (R.level === 4 && R.phase === 'sort' && R.things.some((t) => t.at === 'shelf')) return false;
  // closed while the last thing was falling in: they're all in the water, ready to sort
  if (R.phase === 'drop' && R.things.every((t) => t.at !== 'shelf')) R.phase = 'sort';
  if (R.level > 4 && R.things.some((t) => t.at === 'tub')) R.things.forEach((t) => { if (t.at === 'tub') t.at = floats(t.id) ? 'float' : 'sink'; });
  return true;
}

/* ---------- drawing ---------- */
const sprites = new Map();
// The box round a drawing, tight: the kit's artBounds takes an ellipse as a circle of its longer radius, and how deep
// a thing floats depends on its real height.
function tightBounds(a) {
  const b = artBounds([{ shapes: a.shapes.filter((s) => !s.e), deco: a.deco.filter((s) => !s.e) }]);
  [...a.shapes, ...a.deco].forEach((s) => {
    if (!s.e) return;
    const [x, y, rx, ry, deg = 0] = s.e, t = (deg * Math.PI) / 180, hx = Math.hypot(rx * Math.cos(t), ry * Math.sin(t)), hy = Math.hypot(rx * Math.sin(t), ry * Math.cos(t));
    b[0] = Math.min(b[0], x - hx); b[1] = Math.min(b[1], y - hy); b[2] = Math.max(b[2], x + hx); b[3] = Math.max(b[3], y + hy);
  });
  return b;
}
// A thing's picture, its longer side s px, cropped to the drawing: { cv, w, h }.
function sprite(id, s) {
  const key = id + '|' + Math.round(s);
  let sp = sprites.get(key);
  if (!sp) {
    if (sprites.size > 90) { sprites.forEach((x) => { x.cv.width = x.cv.height = 0; }); sprites.clear(); }
    const a = LART[id], b = a ? tightBounds(a) : [0, 0, 100, 100], bw = b[2] - b[0] + 6, bh = b[3] - b[1] + 6, k = s / Math.max(bw, bh);
    const w = Math.max(4, Math.round(bw * k)), h = Math.max(4, Math.round(bh * k)), r = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas');
    cv.width = Math.round(w * r);
    cv.height = Math.round(h * r);
    if (a) {
      const c = cv.getContext('2d');
      c.scale(k * r, k * r);
      c.translate(-b[0] + 3, -b[1] + 3);
      try { drawArt(c, a, a, null, Math.max(1.4, s / 55) / k); } catch (e) { /* as far as it went */ }
    }
    sp = { cv, w, h };
    sprites.set(key, sp);
  }
  return sp;
}
function drawThing(c, id, x, y, s, rot = 0, alpha = 1) {
  const sp = sprite(id, s);
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  if (rot) c.rotate(rot);
  c.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
  c.restore();
  return sp;
}
function rr(p, x, y, w, h, r) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  p.moveTo(x + k, y);
  p.arcTo(x + w, y, x + w, y + h, k);
  p.arcTo(x + w, y + h, x, y + h, k);
  p.arcTo(x, y + h, x, y, k);
  p.arcTo(x, y, x + w, y, k);
  p.closePath();
  return p;
}
function inked(c, path, fill, lw) {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = OUT;
  c.lineWidth = lw;
  c.stroke(path);
  c.fillStyle = fill;
  c.fill(path);
}
const hash = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// The picture on each tray's tag: a ball riding the waves, or a stone on the bottom.
function drawTag(c, x, y, r, kind, lw) {
  const disc = new Path2D();
  disc.arc(x, y, r, 0, Math.PI * 2);
  inked(c, disc, '#FFFFFF', lw);
  c.save();
  c.clip(disc);
  const wy = kind === 'float' ? y + r * 0.05 : y - r * 0.45;
  c.fillStyle = '#8EC5F0';
  c.beginPath();
  c.moveTo(x - r, wy);
  for (let i = 0; i <= 8; i++) c.quadraticCurveTo(x - r + (i + 0.5) * (r / 4), wy + (i % 2 ? 3 : -3), x - r + (i + 1) * (r / 4), wy);
  c.lineTo(x + r, y + r);
  c.lineTo(x - r, y + r);
  c.closePath();
  c.fill();
  c.fillStyle = '#F2D9A6';
  c.fillRect(x - r, y + r * 0.72, 2 * r, r);
  c.restore();
  c.save();
  c.clip(disc);
  if (kind === 'float') inked(c, (() => { const p = new Path2D(); p.arc(x, wy - r * 0.18, r * 0.3, 0, Math.PI * 2); return p; })(), '#EF3E5C', lw * 0.8);
  else inked(c, (() => { const p = new Path2D(); p.ellipse(x, y + r * 0.6, r * 0.38, r * 0.22, 0, 0, Math.PI * 2); return p; })(), '#9AA3B2', lw * 0.8);
  c.restore();
  // an arrow, up or down
  c.strokeStyle = OUT;
  c.lineWidth = lw * 1.2;
  c.lineCap = c.lineJoin = 'round';
  const ax = x + r * 0.55, ay = y - r * 0.05, d = kind === 'float' ? -1 : 1;
  c.beginPath();
  c.moveTo(ax, ay - d * r * 0.3);
  c.lineTo(ax, ay + d * r * 0.3);
  c.moveTo(ax - r * 0.14, ay + d * r * 0.16);
  c.lineTo(ax, ay + d * r * 0.3);
  c.lineTo(ax + r * 0.14, ay + d * r * 0.16);
  c.stroke();
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}

/* ---------- art for the screen ---------- */
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M14 30H106V100Q106 112 94 112H26Q14 112 14 100Z" fill="#E3F4FF" ${INKLINE}/>
  <path d="M17 58Q27 52 37 58T57 58T77 58T97 58T103 58V100Q103 109 94 109H26Q17 109 17 100Z" fill="#8EC5F0"/>
  <path d="M17 58Q27 52 37 58T57 58T77 58T97 58T103 58" fill="none" stroke="#2A3350" stroke-width="2.5" stroke-linecap="round"/>
  <g transform="translate(36 50)"><path d="M-14 4C-14-4-8-6-2-6C2-12 12-12 14-4C20-6 22 2 16 6C10 12-10 12-14 4Z" fill="#FFD447" ${INKLINE}/>
  <path d="M-16-4L-24-2L-16 2Z" fill="#FF8A33" ${INKLINE}/><circle cx="-10" cy="-6" r="7" fill="#FFD447" ${INKLINE}/><circle cx="-11" cy="-7" r="1.6" fill="#2A3350"/></g>
  <circle cx="80" cy="98" r="9" fill="#9AA3B2" ${INKLINE}/>
  <g fill="#fff" stroke="#2A3350" stroke-width="1.6"><circle cx="76" cy="80" r="3"/><circle cx="83" cy="70" r="2.2"/><circle cx="78" cy="62" r="1.6"/></g>
  <path d="M60 8V24M52 16L60 26L68 16" fill="none" stroke="#2A3350" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
function levelIcon(n) {
  const tub = `<path d="M3 12H37V33Q37 37 33 37H7Q3 37 3 33Z" fill="#E3F4FF" stroke="${OUT}" stroke-width="2"/><path d="M4.5 20Q9 17 13.5 20T22.5 20T31.5 20T35.5 20V33Q35.5 35.5 33 35.5H7Q4.5 35.5 4.5 33Z" fill="#8EC5F0"/>`;
  if (n === 4) return `<svg viewBox="0 0 40 40" aria-hidden="true">${tub}<circle cx="13" cy="19" r="4.5" fill="#EF3E5C" stroke="${OUT}" stroke-width="1.6"/><circle cx="27" cy="31" r="3.6" fill="#9AA3B2" stroke="${OUT}" stroke-width="1.6"/></svg>`;
  if (n === 5) return `<svg viewBox="0 0 40 40" aria-hidden="true">${tub}<circle cx="20" cy="27" r="5" fill="#FFD95A" stroke="${OUT}" stroke-width="1.6"/>
    <path d="M17 6.5Q17 2 21 2Q25 2 25 5.5Q25 8 21.5 9.5V11.5" fill="none" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${tub}<path d="M7 18H33L29 26H11Z" fill="#B07CE8" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M14 18V13H19V18M22 18V12H27V18" fill="#FF8FB8" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
}

const CSS = `
#game-little-lab .play-stage { isolation: isolate; }
#game-little-lab .size { padding: 4px 8px; }
#game-little-lab .ll-cv { position: absolute; left: 0; top: 0; display: block; }
`;

/* ---------- the screen ---------- */
function build(el) {
  E = { ...el, sizes: document.createElement('div'), cv: document.createElement('canvas') };
  E.sizes.className = 'sizes';
  E.sizes.setAttribute('role', 'radiogroup');
  el.tools.append(E.sizes);
  E.cv.className = 'll-cv';
  E.cv.setAttribute('role', 'img');
  el.stage.append(E.cv);
  E.done = donePanel(el.tray, [{ label: WORDS.again, icon: 'arrow', primary: true, onClick: () => { if (G) { sfx.whoosh(); begin(newRound(G.R.level), true); } } }]);
  el.stage.addEventListener('pointerdown', down);
  el.stage.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, up));
  onLang(() => { if (G && !E.screen.hidden) renderLevels(); });
}
function renderLevels() {
  rankedSizes(E.sizes, LEVELS, G.R.level, (x) => levelIcon(x.n), (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    begin(newRound(n), true);
  });
}
const levelNow = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
function newRound(level) {
  let n = store.get('count', 0);
  if (!Number.isInteger(n) || n < 0 || n > 1e6) n = 0;
  store.set('count', n + 1);
  return makeRound(level, n);
}
const save = () => { if (G) store.set('round', G.R); };

/* ---------- timers, all stopped on the way out ---------- */
const timers = new Set();
function later(ms, f) {
  const t = setTimeout(() => { timers.delete(t); if (G && !E.screen.hidden) f(); }, ms);
  timers.add(t);
}
function stopAll() {
  timers.forEach(clearTimeout);
  timers.clear();
  if (G) { cancelAnimationFrame(G.raf); G.raf = 0; clearTimeout(G.hint); }
  hideHand();
}

/* ---------- a round ---------- */
function begin(R, fresh) {
  stopAll();
  hush();
  if (!R) R = makeRound(4, 0);
  G = { R, raf: 0, last: 0, hint: 0, hints: 0, press: null, L: null, bodies: new Map(), drops: [], bubbles: [], puffs: [], ripples: [], flights: [], ghost: null,
    busy: 0, wrong: new Map(), tip: 0, sank: false, cakeBodies: [] };
  E.done.hide();
  // what's in the tub comes back settled where it was
  R.things.forEach((t, i) => { if (t.at === 'tub') G.bodies.set(t.id, settled(t.id, t.u ?? (i + 0.5) / R.things.length)); });
  if (R.level === 6 && (R.phase === 'load' || R.phase === 'done')) G.bodies.set('clayboat', settled('clayboat', 0.5));
  save();
  if (E.screen.hidden) return;
  renderLevels();
  layout();
  if (R.phase === 'done') { if (R.level === 6) sinkBoat(false); E.done.show(doneWords(), false); }
  else if (fresh) {
    later(450, () => say(R.level === 4 ? WORDS.drop : sayGuess()));
    if (!taught) later(3200, () => { if (!taught) demo(); });
  } else if (R.phase === 'guess' || R.phase === 'clay' || R.phase === 'boat') later(300, () => say(sayGuess()));
  kick();
  armHint();
}
const doneWords = () => (G.R.level === 4 ? WORDS.done4 : G.R.level === 5 ? WORDS.done5 : { en: tr0(WORDS.done6.en, G.R.clay.cakes - 1), pt: tr0(WORDS.done6.pt, G.R.clay.cakes - 1) });
const tr0 = (s, n) => s.replace('{n}', String(Math.max(0, Math.min(CARRY, n))));
// The thing on the board waiting for her guess: the next untested thing, then the clay, then the clay boat.
function onBoard() {
  const R = G.R;
  if (R.phase === 'guess') { const t = R.things.find((x) => x.at === 'shelf'); return t ? t.id : null; }
  if (R.phase === 'clay' || R.phase === 'shape') return 'clay';
  if (R.phase === 'boat') return 'clayboat';
  return null;
}
function sayGuess() {
  const id = onBoard();
  if (G.R.phase === 'boat') return WORDS.boat;
  if (G.R.phase === 'shape') return WORDS.shape;
  if (G.R.phase === 'load') return WORDS.load;
  if (!id) return WORDS.guess;
  const n = THINGS[id].name;
  return { en: `${n.en}! ${WORDS.guess.en}`, pt: `${n.pt}! ${WORDS.guess.pt}` };
}

/* ---------- the lab's layout: a shelf of things, the tub of water, and the two trays ---------- */
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 80 || H < 80) return;
  if (G.press) endPress(null);
  hideHand();
  const tall = H > W * 1.05, pad = Math.round(Math.max(10, Math.min(22, Math.min(W, H) * 0.024)));
  let shelf, tub, trayX, trayW;
  if (tall) {
    shelf = { x: pad, y: pad, w: W - 2 * pad, h: Math.round(Math.min(H * 0.16, 190)) };
    trayW = Math.round(Math.min(W * 0.3, 280));
    const top = shelf.y + shelf.h + Math.round(H * 0.13);
    tub = { x: pad, y: top, w: W - trayW - 3 * pad, h: Math.round(Math.min(H - top - pad * 2.5, (W - trayW - 3 * pad) * 1.15)) };
    trayX = tub.x + tub.w + pad;
  } else {
    shelf = { x: pad, y: pad, w: Math.round(Math.min(W * 0.2, 250)), h: H - 2 * pad };
    trayW = Math.round(Math.min(W * 0.24, 300));
    const left = shelf.x + shelf.w + pad * 1.5, top = pad + Math.round(H * 0.2);
    tub = { x: left, y: top, w: W - left - trayW - pad * 2.5, h: H - top - pad * 2 };
    trayX = tub.x + tub.w + pad * 1.2;
  }
  const wall = Math.max(8, tub.w * 0.03);
  tub.ix = tub.x + wall;
  tub.iw = tub.w - 2 * wall;
  tub.iy = tub.y;
  tub.ih = tub.h - wall;
  tub.surf = tub.iy + tub.ih * 0.22;
  const th = (tub.h - pad) / 2;
  const trays = { float: { x: trayX, y: tub.y, w: trayW, h: th }, sink: { x: trayX, y: tub.y + th + pad, w: trayW, h: th } };
  const base = Math.round(Math.max(64, Math.min(tub.iw * 0.24, tub.ih * 0.22, 150)));
  const board = { x: tub.ix + tub.iw * 0.32, y: tub.y - 6, w: tub.iw * 0.4 };
  G.L = { W, H, tall, pad, shelf, tub, trays, base, board, lw: Math.max(2.5, Math.min(W, H) * 0.004) };
  // resting things sit where their new size puts them
  G.bodies.forEach((b) => { if (b.mode === 'rest') b.v = rest(b); });
  fitCanvas(E.cv, W, H);
  E.cv.style.width = W + 'px';
  E.cv.style.height = H + 'px';
  draw(performance.now());
  stamp();
}
const sizeOf = (id) => Math.round(G.L.base * THINGS[id].size);
// Spots on the shelf for n things in a row (or, sideways, one above another): the middle of each, and the line of the
// plank it stands on.
const shelfRows = (n) => (G.L.tall ? 1 : Math.max(2, n));
function shelfSpots(n) {
  const S = G.L.shelf, tall = G.L.tall, out = [];
  for (let k = 0; k < n; k++) {
    if (tall) out.push([S.x + (S.w * (k + 0.5)) / n, S.y + S.h * 0.86]);
    else out.push([S.x + S.w / 2, S.y + (S.h * (k + 0.86)) / Math.max(2, n)]);
  }
  return out;
}
const standing = (y, id, s) => y - sprite(id, s).h / 2 - 2;
// Where everything that isn't in the water sits: { id: [x, y, s] }.
function places() {
  const R = G.R, L = G.L, out = {};
  const n0 = R.level === 5 ? 2 : R.things.length + (R.level === 6 ? 1 : 0), rows = shelfRows(n0);
  const max = L.tall ? Math.min(L.shelf.h * 0.78, (L.shelf.w / Math.max(4, n0)) * 0.85) : Math.min(L.shelf.w * 0.7, (L.shelf.h / rows) * 0.78);
  if (R.level === 5) {
    // two boxes, the things in each peeking out of the top
    shelfSpots(2).forEach(([x, y], i) => {
      const m = R.mats[i], list = R.things.filter((t) => THINGS[t.id].mat === m), bw = L.tall ? Math.min(L.shelf.w * 0.4, L.shelf.h * 1.2) : Math.min(L.shelf.w * 0.92, (L.shelf.h / 2) * 1.1);
      const bh = sprite(MATS[m].box, bw).h, s = Math.min(bw * 0.34, L.base * 0.85);
      out['box:' + m] = [x, y - bh / 2 - 2, bw, bh];
      list.forEach((t, k) => { if (t.at === 'shelf') out[t.id] = [x + (k - 1) * bw * 0.29, y - bh - 2 - sprite(t.id, s).h * 0.22, s]; });
    });
  } else {
    const spots = shelfSpots(n0);
    R.things.forEach((t, k) => { if (t.at === 'shelf') { const s = Math.min(max, sizeOf(t.id)); out[t.id] = [spots[k][0], standing(spots[k][1], t.id, s), s]; } });
    if (R.level === 6 && R.phase === 'guess') { const k = R.things.length, s = Math.min(max, sizeOf('clay')); out.clayShelf = [spots[k][0], standing(spots[k][1], 'clay', s), s]; }
    if (R.level === 6 && (R.phase === 'load' || R.phase === 'done')) {
      // the cupcakes, each on a little plate, where the things were
      const cs = Math.min(max * 0.8, L.base * 0.62), cols = L.tall ? CAKES : 2, cr = shelfSpots(n0);
      for (let k = R.clay.cakes; k < CAKES; k++) {
        const x = L.tall ? L.shelf.x + (L.shelf.w * (k + 0.5)) / cols : L.shelf.x + L.shelf.w * (k % 2 ? 0.72 : 0.28), y = L.tall ? cr[0][1] : cr[Math.floor(k / 2)][1];
        out['cake' + k] = [x, standing(y, 'cupcake', cs) - 4, cs, y];
      }
    }
  }
  // the board's thing (not while it's being tested, or flying)
  const b = onBoard();
  if (b && b !== G.testing && !G.flights.some((f) => f.id === b)) {
    const art = b === 'clay' && R.phase === 'shape' ? clayLook() : b, s = sizeOf(b);
    out[b] = [L.board.x + L.board.w * 0.55, L.board.y - sprite(art, s).h / 2, s];
  }
  // the trays: each thing on its tray, in a row (two rows when they're many)
  ['float', 'sink'].forEach((k) => {
    const T = L.trays[k], list = R.things.filter((t) => t.at === k && t.id !== G.testing && !G.flights.some((f) => f.id === t.id)), n = Math.max(3, list.length), cols = n > 4 ? Math.ceil(n / 2) : n, rows = n > 4 ? 2 : 1;
    const s = Math.min((T.w * 0.86) / cols, (T.h * 0.62) / rows);
    list.forEach((t, i) => { out[t.id] = [T.x + T.w * 0.07 + s * ((i % cols) + 0.5), T.y + T.h * 0.36 + s * (Math.floor(i / cols) + 0.5), s * 0.95]; });
  });
  return out;
}
// A thing settled in the water at u (across the tub), as it rests: floating at its line, or on the bottom.
function settled(id, u) { const b = { id, u, v: 0.5, vv: 0, rot: 0, mode: 'rest', t0: performance.now(), ph: Math.random() * 6 }; if (G.L) b.v = rest(b); return b; }
// Its height in the tub's units.
const halfV = (id) => { const sp = sprite(id, id === 'clayboat' ? sizeOf(id) : sizeOf(id)); return sp.h / 2 / G.L.tub.ih; };
const SURF = 0.22;
function rho(b) { if (b.id === 'clayboat') return b.flooded ? 1.6 : 0.3 + 0.13 * G.R.clay.cakes; return b.id.startsWith('cake') ? 0.6 : THINGS[b.id].rho; }
function rest(b) {
  const hv = b.id.startsWith('cake') ? 0.03 : halfV(b.id), r = rho(b);
  if (r < 1) return SURF + (2 * Math.min(0.9, Math.max(0.12, r)) - 1) * hv;
  return 1 - hv - 0.015;
}

/* ---------- the water: things falling in, splashing, bobbing and sinking ---------- */
function kick() { if (G && !G.raf && !E.screen.hidden) { G.last = performance.now(); G.raf = requestAnimationFrame(frame); } }
function frame(now) {
  G.raf = 0;
  if (!G || E.screen.hidden) return;
  const dt = Math.min(0.05, (now - G.last) / 1000);
  G.last = now;
  let moving = step(dt, now);
  draw(now);
  // settled (nothing falling, sinking or flying, and no guess being shown): written on the stage for the tests
  const calm = !moving && !G.testing;
  if (calm !== G.calm) { G.calm = calm; stamp(); }
  if (!REDUCED && [...G.bodies.values()].some((b) => rho(b) < 1)) moving = true;   // floating things bob
  if (moving) G.raf = requestAnimationFrame(frame);
}
function step(dt, now) {
  let moving = false;
  const L = G.L, T = L.tub;
  G.bodies.forEach((b) => {
    if (b.mode === 'rest') return;
    moving = true;
    const hv = b.id.startsWith('cake') ? 0.03 : halfV(b.id), r = rho(b), target = rest(b);
    if (b.mode === 'air') {
      b.vv += 2.8 * dt;
      b.v += b.vv * dt;
      if (b.v + hv * 0.4 >= SURF) {
        b.mode = 'water';
        splash(b.u, Math.min(1.6, b.vv * (0.6 + 0.4 * (THINGS[b.id] ? THINGS[b.id].size : 0.5))));
        b.vv *= r < 1 ? 0.5 : 0.35;
        b.tw = now;
      }
    } else if (r < 1) {
      // it bobs to its line, like a spring with a lot of water round it
      const a = 30 * (target - b.v) - 7.5 * b.vv;
      b.vv += a * dt;
      b.v += b.vv * dt;
      b.rot *= 1 - 3 * dt;
      if (Math.abs(b.v - target) < 0.0015 && Math.abs(b.vv) < 0.01) { b.mode = 'rest'; b.v = target; settle(b); }
    } else {
      // down it goes, quicker the heavier it is; a flat one flutters from side to side
      const vt = 0.1 + 0.2 * Math.min(1, (r - 1) / 1.8);
      b.vv += (vt - b.vv) * 3 * dt;
      b.v += b.vv * dt;
      if (THINGS[b.id]?.flat && !REDUCED) { const k = (now - b.tw) / 1000; b.rot = Math.sin(k * 5) * 0.5; b.u = Math.max(0.12, Math.min(0.88, b.u + Math.cos(k * 5) * 0.06 * dt)); }
      if (Math.random() < dt * 7) G.bubbles.push({ u: b.u + (Math.random() - 0.5) * 0.05, v: b.v - hv * 0.5, r: 0.006 + Math.random() * 0.006, vv: 0.25 + Math.random() * 0.1 });
      if (b.v >= target) { b.v = target; b.mode = 'rest'; b.rot = THINGS[b.id]?.flat ? 0.08 : 0; puff(b.u); settle(b); }
    }
  });
  // drops, bubbles, sand and ripples
  G.drops = G.drops.filter((d) => { d.vy += 1600 * dt * (L.H / 900); d.x += d.vx * dt; d.y += d.vy * dt; return d.y < T.surf + 4 || d.vy < 0; });
  G.bubbles = G.bubbles.filter((p) => { p.v -= p.vv * dt; p.u += Math.sin(p.v * 40) * 0.002; return p.v > SURF; });
  G.puffs = G.puffs.filter((p) => { p.age += dt; return p.age < 0.8; });
  G.ripples = G.ripples.filter((r) => { r.age = (now - r.t0) / 1000; return r.age < 2.5; });
  G.flights = G.flights.filter((f) => { const p = (now - f.t0) / f.ms; if (p >= 1) { f.done(); return false; } return true; });
  return moving || G.drops.length || G.bubbles.length || G.puffs.length || G.ripples.length || G.flights.length || (G.glow && now < G.glow.until);
}
function splash(u, k) {
  const T = G.L.tub, x = T.ix + u * T.iw;
  for (let i = 0; i < 6 + Math.round(6 * k); i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
    G.drops.push({ x: x + (Math.random() - 0.5) * G.L.base * 0.5, y: T.surf - 2, vx: Math.cos(a) * 240 * (0.4 + k * 0.5), vy: Math.sin(a) * 420 * (0.4 + k * 0.5), r: 3 + Math.random() * 4 });
  }
  G.ripples.push({ u, t0: performance.now(), amp: 0.012 + 0.012 * Math.min(1.5, k), age: 0 });
  sfx.llSplash(Math.min(1.5, k));
}
function puff(u) { G.puffs.push({ u, age: 0 }); sfx.llThunk(); }
// It has stopped: what comes next.
function settle(b) {
  if (b.then) { const f = b.then; b.then = null; f(); }
}
function surfaceAt(u, now) {
  let y = REDUCED ? 0 : Math.sin(now / 900 + u * 7) * 0.004;
  G.ripples.forEach((r) => {
    const d = Math.abs(u - r.u);
    y += r.amp * Math.exp(-r.age * 1.6) * Math.sin(d * 40 - r.age * 9) * Math.max(0, 1 - d * 1.4);
  });
  return SURF + y;
}

/* ---------- drawing the lab ---------- */
function draw(now) {
  const L = G.L;
  if (!L) return;
  const c = fitCanvas(E.cv, L.W, L.H), T = L.tub, lw = L.lw, R = G.R, P = places(), t = now / 1000;
  c.clearRect(0, 0, L.W, L.H);
  // the wall and the bench
  c.fillStyle = '#E3F4EE';
  c.fillRect(0, 0, L.W, L.H);
  c.fillStyle = 'rgba(255,255,255,.55)';
  for (let x = 20; x < L.W; x += 60) for (let y = 20; y < L.H; y += 60) c.fillRect(x, y, 26, 26);
  const benchY = T.y + T.h - 4;
  c.fillStyle = '#C98B4E';
  c.fillRect(0, benchY, L.W, L.H - benchY);
  c.fillStyle = '#B97F48';
  c.fillRect(0, benchY, L.W, 6);
  // the shelf
  const S = L.shelf;
  const plank = new Path2D(), n0 = R.level === 5 ? 2 : R.things.length + (R.level === 6 ? 1 : 0);
  if (L.tall) rr(plank, S.x - 4, S.y + S.h * 0.86, S.w + 8, 14, 6);
  else for (let k = 0; k < shelfRows(n0); k++) rr(plank, S.x, S.y + (S.h * (k + 0.86)) / shelfRows(n0), S.w, 12, 6);
  inked(c, plank, '#C98B4E', lw);
  // the trays, each with its tag
  ['float', 'sink'].forEach((k) => {
    const Tr = L.trays[k], p = new Path2D(), on = R.phase === 'sort' || R.level > 4 || R.things.some((x) => x.at === k);
    rr(p, Tr.x, Tr.y, Tr.w, Tr.h, 18);
    c.save();
    c.globalAlpha = on ? 1 : 0.5;
    inked(c, p, k === 'float' ? '#D7EEFC' : '#F3E6CF', lw);
    const tr = Math.min(Tr.h * 0.22, Tr.w * 0.17, 44);
    drawTag(c, Tr.x + tr + 10, Tr.y + tr + 10, tr, k, lw * 0.8);
    if (G.hot === k) { c.strokeStyle = '#FFC83D'; c.lineWidth = 6; c.stroke(p); }
    if (G.glow && G.glow.k === k && now < G.glow.until) { c.strokeStyle = `rgba(255,200,61,${0.5 + 0.5 * Math.sin(now / 150)})`; c.lineWidth = 8; c.stroke(p); }
    c.restore();
  });
  // her guess, a faint copy on the tray she picked
  if (G.ghost) { const Tr = L.trays[G.ghost.k]; drawThing(c, G.ghost.id, Tr.x + Tr.w * 0.62, Tr.y + Tr.h * 0.22, Math.min(Tr.h * 0.3, sizeOf(G.ghost.id) * 0.6), 0, 0.45); }
  // the tub: its back, the sand, the things in it, then the water over them, then its glass
  const tubP = new Path2D();
  rr(tubP, T.x, T.y, T.w, T.h, 22);
  inked(c, tubP, '#F4FBFF', lw * 1.3);
  c.save();
  c.clip(tubP);
  const sandY = T.iy + T.ih * 0.95;
  c.fillStyle = '#F2D9A6';
  c.fillRect(T.x, sandY, T.w, T.h);
  for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(201,139,78,.35)'; c.beginPath(); c.arc(T.ix + hash(i, 3) * T.iw, sandY + 6 + hash(i, 4) * (T.h * 0.03), 2.4, 0, Math.PI * 2); c.fill(); }
  const pos = (b) => [T.ix + b.u * T.iw, T.iy + b.v * T.ih];
  G.bodies.forEach((b) => {
    if (b.id === 'clayboat') return;
    if ((b.id.startsWith('cake') && b.onBoat) || b.lifted) return;
    const [x, y] = pos(b), bob = b.mode === 'rest' && rho(b) < 1 && !REDUCED ? Math.sin(t * 2 + b.ph) * T.ih * 0.004 : 0;
    drawThing(c, b.id.startsWith('cake') ? 'cupcake' : b.id, x, y + bob, b.id.startsWith('cake') ? L.base * 0.55 : sizeOf(b.id), b.rot + (bob ? Math.sin(t * 1.6 + b.ph) * 0.04 : 0));
  });
  const boat = G.bodies.get('clayboat');
  if (boat) drawBoat(c, boat, pos(boat), t);
  G.bubbles.forEach((p) => { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.6; c.beginPath(); c.arc(T.ix + p.u * T.iw, T.iy + p.v * T.ih, p.r * T.ih, 0, Math.PI * 2); c.stroke(); });
  G.puffs.forEach((p) => { c.fillStyle = `rgba(222,190,140,${0.6 * (1 - p.age / 0.8)})`; [-1, 1].forEach((d) => { c.beginPath(); c.arc(T.ix + p.u * T.iw + d * p.age * 50, sandY - p.age * 14, 6 + p.age * 10, 0, Math.PI * 2); c.fill(); }); });
  // the water, over what's under it
  const water = new Path2D();
  water.moveTo(T.x, T.iy + surfaceAt(0, now) * T.ih);
  for (let i = 0; i <= 40; i++) { const u = i / 40; water.lineTo(T.ix + u * T.iw, T.iy + surfaceAt(u, now) * T.ih); }
  water.lineTo(T.x + T.w, T.iy + surfaceAt(1, now) * T.ih);
  water.lineTo(T.x + T.w, T.y + T.h);
  water.lineTo(T.x, T.y + T.h);
  water.closePath();
  const g = c.createLinearGradient(0, T.surf, 0, T.y + T.h);
  g.addColorStop(0, 'rgba(110,182,240,.32)');
  g.addColorStop(1, 'rgba(47,134,198,.46)');
  c.fillStyle = g;
  c.fill(water);
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.lineWidth = Math.max(3, lw * 1.2);
  c.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40; c[i ? 'lineTo' : 'moveTo'](T.ix + u * T.iw, T.iy + surfaceAt(u, now) * T.ih); }
  c.stroke();
  c.restore();
  // the glass: a shine down one side, and the rim
  c.save();
  c.clip(tubP);
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.fillRect(T.x + T.w * 0.06, T.y + T.h * 0.1, T.w * 0.035, T.h * 0.8);
  c.restore();
  c.strokeStyle = OUT;
  c.lineWidth = lw * 1.3;
  c.stroke(tubP);
  const rim = new Path2D();
  rr(rim, T.x - 6, T.y - 6, T.w + 12, 14, 7);
  inked(c, rim, '#FFFFFF', lw);
  // drops flying out of the splash
  G.drops.forEach((d) => { c.fillStyle = '#8EC5F0'; c.strokeStyle = OUT; c.lineWidth = 1.5; c.beginPath(); c.arc(d.x, d.y, d.r, 0, Math.PI * 2); c.fill(); c.stroke(); });
  // the diving board, at 5 and 6+
  if (R.level > 4) {
    const B = L.board, bp = new Path2D();
    rr(bp, T.x - 10, B.y, B.x + B.w - T.x + 10, 12, 6);
    inked(c, bp, '#FF8A65', lw);
    const leg = new Path2D();
    rr(leg, T.x - 4, B.y, 14, T.y - B.y + 4, 4);
    inked(c, leg, '#E26A45', lw);
  }
  // the shelf's things, the boxes and the plate
  Object.entries(P).forEach(([k, p]) => {
    if (k.startsWith('box:') || k === 'clayShelf' || k.startsWith('cake')) return;
    if (G.press && G.press.moved && G.press.id === k) return;
    const squash = k === 'clay' && R.phase === 'shape' ? clayLook() : k;
    drawThing(c, squash, p[0], p[1], p[2], 0);
  });
  if (P.clayShelf) drawThing(c, 'clay', P.clayShelf[0], P.clayShelf[1], P.clayShelf[2] * 0.8);
  if (R.level === 5) R.mats.forEach((m) => { const p = P['box:' + m]; if (p) drawThing(c, MATS[m].box, p[0], p[1], p[2]); });
  Object.entries(P).forEach(([k, p]) => {
    if (!k.startsWith('cake')) return;
    const plate = new Path2D();
    plate.ellipse(p[0], p[3] - 5, p[2] * 0.5, 6, 0, 0, Math.PI * 2);
    inked(c, plate, '#FFFFFF', lw * 0.8);
    if (!(G.press && G.press.moved && G.press.id === k)) drawThing(c, 'cupcake', p[0], p[1], p[2]);
  });
  // things flying from one place to another
  G.flights.forEach((f) => {
    const p = Math.max(0, Math.min(1, (now - f.t0) / f.ms)), e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
    const x = f.from[0] + (f.to[0] - f.from[0]) * e, y = f.from[1] + (f.to[1] - f.from[1]) * e - Math.sin(p * Math.PI) * (f.arc || 0);
    drawThing(c, f.art || f.id, x, y, f.s0 + (f.s1 - f.s0) * e, 0);
  });
  // the thing in her fingers
  const P2 = G.press;
  if (P2 && P2.moved) drawThing(c, P2.art, P2.x, P2.y, P2.s * 1.1, 0);
}
// The clay boat afloat, its cupcakes on board.
function drawBoat(c, b, [x, y], t) {
  const s = sizeOf('clayboat'), bob = b.mode === 'rest' && !b.flooded && !REDUCED ? Math.sin(t * 2 + b.ph) * G.L.tub.ih * 0.004 : 0, sp = sprite('clayboat', s);
  const n = Math.min(G.R.clay.cakes, CARRY + 1), cs = G.L.base * 0.5;
  for (let i = 0; i < n; i++) {
    const cb = G.bodies.get('cake' + i);
    if (cb && !cb.onBoat) continue;
    const off = (i - (Math.min(n, CARRY) - 1) / 2) * cs * 0.62;
    drawThing(c, 'cupcake', x + (i < CARRY ? off : 0), y + bob - sp.h * 0.25 - cs * 0.35 - (i < CARRY ? 0 : cs * 0.55), cs);
  }
  drawThing(c, 'clayboat', x, y + bob, s, b.flooded ? 0.1 : 0);
}
const clayLook = () => ['clay', 'clay-flat', 'clay-bowl', 'clayboat'][Math.min(3, G.R.clay.shape)];

/* ---------- what tests and screen readers can't see on a canvas: written on the stage ---------- */
function stamp() {
  const R = G.R, L = G.L, P = places(), s = E.stage.dataset, T = L.tub;
  const at = (id) => { const p = P[id]; if (p) return [Math.round(p[0]), Math.round(p[1])]; const b = G.bodies.get(id); return b ? [Math.round(T.ix + b.u * T.iw), Math.round(T.iy + b.v * T.ih)] : null; };
  s.level = R.level;
  s.phase = R.phase;
  s.things = JSON.stringify(R.things.map((t) => ({ id: t.id, at: t.at, floats: floats(t.id), guess: t.guess, xy: at(t.id) })));
  s.trays = JSON.stringify(Object.fromEntries(['float', 'sink'].map((k) => [k, [Math.round(L.trays[k].x + L.trays[k].w / 2), Math.round(L.trays[k].y + L.trays[k].h / 2)]])));
  s.tub = JSON.stringify([Math.round(T.ix + T.iw / 2), Math.round(T.surf + (T.y + T.h - T.surf) * 0.4)]);
  const b = onBoard();
  s.board = b ? JSON.stringify({ id: b, xy: at(b) }) : '';
  s.cakes = R.level === 6 ? String(R.clay.cakes) : '';
  s.plate = JSON.stringify(Object.keys(P).filter((k) => k.startsWith('cake')).map((k) => at(k)));
  s.shape = String(R.clay.shape);
  s.calm = G.calm ? '1' : '';
  E.cv.setAttribute('aria-label', R.things.map((t) => `${tr(THINGS[t.id].name)}: ${t.at === 'float' ? tr(WORDS.floats) : t.at === 'sink' ? tr(WORDS.sinks) : '?'}`).join('. '));
}

/* ---------- her fingers ---------- */
const stagePt = (e) => { const b = E.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
const inRect = (p, r, s = 0) => p.x > r.x - s && p.x < r.x + r.w + s && p.y > r.y - s && p.y < r.y + r.h + s;
// What a finger is on: a thing (a near miss counts), a box, a tray, the tub.
function hitAt(p) {
  const R = G.R, L = G.L, P = places(), T = L.tub;
  let best = null, bd = Infinity;
  const consider = (k, x, y, s) => { const d = Math.hypot(p.x - x, p.y - y), reach = Math.max(36, s * 0.62); if (d < reach && d < bd) { bd = d; best = k; } };
  Object.entries(P).forEach(([k, q]) => { if (Array.isArray(q) && !k.startsWith('box:') && k !== 'clayShelf' && !R.things.some((t) => t.id === k && (t.at === 'float' || t.at === 'sink'))) consider(k, q[0], q[1], q[2]); });
  if (R.phase === 'sort') G.bodies.forEach((b, k) => { if (R.things.some((t) => t.id === k && t.at === 'tub')) consider(k, T.ix + b.u * T.iw, T.iy + b.v * T.ih, sizeOf(k)); });
  if (best) return { k: best };
  for (const k of ['float', 'sink']) if (inRect(p, L.trays[k])) return { tray: k };
  if (R.level === 5) for (const m of R.mats) { const q = P['box:' + m]; if (q && Math.abs(p.x - q[0]) < q[2] / 2 && Math.abs(p.y - q[1]) < q[3] / 2) return { box: m }; }
  return null;
}
function down(e) {
  if (!G || !G.L || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (G.press && e.isPrimary) endPress(null);
  if (G.press) return;
  const p = stagePt(e), h = hitAt(p), R = G.R;
  poke();
  if (!h || R.phase === 'done') return;
  if (h.box) { sfx.pick(3); say(MATS[h.box].name); return; }
  if (h.tray) { tapTray(h.tray); return; }
  if (performance.now() < G.busy) return;
  const k = h.k, P = places(), q = P[k];
  const art = k.startsWith('cake') ? 'cupcake' : k === 'clay' && R.phase === 'shape' ? clayLook() : k;
  // what can be picked up: a thing to drop in (4), a floating or sunk thing to sort, the board's thing (as a guess), a cupcake
  const can = (R.phase === 'drop' && R.things.some((t) => t.id === k && t.at === 'shelf')) || (R.phase === 'sort' && R.things.some((t) => t.id === k && t.at === 'tub')) ||
    (k === onBoard() && R.phase !== 'shape') || (R.phase === 'load' && k.startsWith('cake'));
  if (k === 'clay' && R.phase === 'shape') { squash(); return; }
  if (!can) { if (own(k)) { sfx.pick(2); say(THINGS[k].name); } return; }
  e.preventDefault();
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  const b = G.bodies.get(k), T = G.L.tub;
  const from = q ? [q[0], q[1]] : b ? [T.ix + b.u * T.iw, T.iy + b.v * T.ih] : [p.x, p.y];
  G.press = { id: k, art, pid: e.pointerId, sx: p.x, sy: p.y, x: from[0], y: from[1], dx: from[0] - p.x, dy: from[1] - p.y, moved: false, s: q ? q[2] : sizeOf(k) };
}
function move(e) {
  const P = G && G.press;
  if (!P || P.pid !== e.pointerId) return;
  const p = stagePt(e);
  if (!P.moved && Math.hypot(p.x - P.sx, p.y - P.sy) > 10) {
    P.moved = true;
    sfx.lift();
    if (G.R.phase === 'sort') { const b = G.bodies.get(P.id); if (b) b.lifted = true; }
  }
  if (!P.moved) return;
  P.x = p.x + P.dx;
  P.y = p.y + P.dy;
  const L = G.L;
  G.hot = ['float', 'sink'].find((k) => inRect({ x: P.x, y: P.y }, L.trays[k], 20)) || null;
  if (!G.raf) draw(performance.now());
}
function up(e) { const P = G && G.press; if (P && P.pid === e.pointerId) endPress(e.type === 'pointerup' ? stagePt(e) : null); }
// Let go: dropped somewhere (or tapped), or (no point) put back where it was.
function endPress(p) {
  const P = G.press, R = G.R, L = G.L;
  G.press = null;
  G.hot = null;
  const b = G.bodies.get(P.id);
  if (b) b.lifted = false;
  if (!p) { draw(performance.now()); return; }
  const at = { x: P.x, y: P.y }, tray = ['float', 'sink'].find((k) => inRect(at, L.trays[k], 24)), overTub = inRect(at, { x: L.tub.x, y: L.tub.y - L.base, w: L.tub.w, h: L.tub.h + L.base }, 10);
  if (R.phase === 'drop') {
    if (!P.moved) dropIn(P.id, null, [P.x, P.y]);
    else if (overTub) dropIn(P.id, (at.x - L.tub.ix) / L.tub.iw, [at.x, at.y]);
    else { sfx.drop(); draw(performance.now()); }
  } else if (R.phase === 'sort') {
    if (P.moved && tray) sortTo(P.id, tray, [at.x, at.y]);
    else { if (!P.moved) { sfx.pick(2); say(THINGS[P.id].name); } draw(performance.now()); }
  } else if (P.id === onBoard()) {
    if (P.moved && tray) guess(tray);
    else { if (!P.moved) say(sayGuess()); draw(performance.now()); }
  } else if (R.phase === 'load' && P.id.startsWith('cake')) {
    if (!P.moved || overTub) loadCake(P.id, [P.x, P.y]);
    else { sfx.drop(); draw(performance.now()); }
  }
  kick();
}
function tapTray(k) {
  const R = G.R;
  if (onBoard() && R.phase !== 'shape' && performance.now() >= G.busy) { guess(k); return; }
  sfx.pick(k === 'float' ? 5 : 1);
  say(k === 'float' ? WORDS.floatTray : WORDS.sinkTray);
}
const fly = (o) => { G.flights.push({ t0: performance.now(), ms: 420, arc: G.L.base * 0.5, ...o }); kick(); };

/* ---------- 4: drop each in, then sort ---------- */
function dropIn(id, u, from) {
  const R = G.R, t = R.things.find((x) => x.id === id);
  if (!t || t.at !== 'shelf') return;
  taught = true;
  hideHand();
  // its own lane across the tub: the free one nearest to where it was dropped
  const n = R.things.length, taken = R.things.filter((x) => x.at === 'tub').map((x) => Math.round((x.u ?? 0.5) * n - 0.5));
  let lane = Math.max(0, Math.min(n - 1, Math.round((u ?? (R.things.indexOf(t) + 0.5) / n) * n - 0.5)));
  for (let d = 0; d < n; d++) { const a = lane + d, b2 = lane - d; if (a < n && !taken.includes(a)) { lane = a; break; } if (b2 >= 0 && !taken.includes(b2)) { lane = b2; break; } }
  t.at = 'tub';
  t.u = (lane + 0.5) / n;
  save();
  const T = G.L.tub, hv = halfV(id), top = Math.max(-0.25, Math.min(SURF - hv - 0.06, (from[1] - T.iy) / T.ih));
  const fall = () => { G.bodies.set(id, { id, u: t.u, v: top, vv: 0.25, rot: 0, mode: 'air', ph: Math.random() * 6, then: () => afterDrop(id) }); kick(); };
  // from the shelf it flies over its lane first; dropped over the tub, it just falls
  const over = [T.ix + t.u * T.iw, T.iy + top * T.ih];
  if (Math.hypot(from[0] - over[0], from[1] - over[1]) > G.L.base * 0.4) fly({ id, from, to: over, s0: places()[id]?.[2] || sizeOf(id), s1: sizeOf(id), ms: 380, done: fall });
  else fall();
  stamp();
  armHint();
}
function afterDrop(id) {
  say(floats(id) ? WORDS.floats : WORDS.sinks);
  const R = G.R;
  if (R.phase === 'drop' && R.things.every((t) => t.at !== 'shelf') && !G.flights.length && [...G.bodies.values()].every((b) => b.mode === 'rest')) {
    R.phase = 'sort';
    save();
    later(1500, () => { sfx.magic(); say(WORDS.sort, { after: true }); stamp(); draw(performance.now()); if (!G.sortTaught) { G.sortTaught = true; later(3000, () => { if (G.R.phase === 'sort' && G.R.things.every((t) => t.at !== 'float' && t.at !== 'sink')) demo(); }); } });
  }
  stamp();
}
function sortTo(id, k, from) {
  const R = G.R, t = R.things.find((x) => x.id === id);
  if (!t || t.at !== 'tub') return;
  const right = floats(id) ? 'float' : 'sink';
  if (k !== right) {
    // back into the water it goes, and shows again what it does
    sfx.oops();
    const n = (G.wrong.get(id) || 0) + 1, b = G.bodies.get(id);
    G.wrong.set(id, n);
    if (b) { b.mode = 'air'; b.v = Math.max(-0.2, SURF - halfV(id) - 0.12); b.vv = 0.3; }
    if (n >= 2) G.glow = { k: right, until: performance.now() + 3200 };
    kick();
    return;
  }
  t.at = k;
  G.bodies.delete(id);
  const to = places()[id];
  sfx.llRight(R.things.filter((x) => x.at === 'float' || x.at === 'sink').length);
  if (to) fly({ id, from, to: [to[0], to[1]], s0: sizeOf(id), s1: to[2], arc: 0, ms: 260, done: () => {} });
  if (R.things.every((x) => x.at === 'float' || x.at === 'sink')) { R.phase = 'done'; E.done.won(); later(700, finish); }
  save();
  stamp();
  armHint();
}

/* ---------- 5 and 6+: guess, then watch ---------- */
// What it means is settled at once (and saved); the splash and the swim to the tray only show it.
function guess(k) {
  const R = G.R, id = onBoard();
  if (!id || R.phase === 'shape' || performance.now() < G.busy) return;
  taught = true;
  hideHand();
  const L = G.L, q = places()[id], T = L.tub, right = floats(id) ? 'float' : 'sink';
  G.busy = performance.now() + 60000;
  G.ghost = { id, k };
  G.testing = id;
  sfx.pick(k === 'float' ? 6 : 2);
  if (R.phase === 'guess') {
    const t = R.things.find((x) => x.id === id);
    t.guess = k;
    t.at = right;
    if (R.things.every((x) => x.at === 'float' || x.at === 'sink')) { if (R.level === 5) { R.phase = 'done'; E.done.won(); } else R.phase = 'clay'; }
  } else if (R.phase === 'clay') { R.clay.guess = k; R.phase = 'shape'; }
  else if (R.phase === 'boat') { R.clay.boatGuess = k; R.phase = 'load'; }
  save();
  // it hops off the board into the water
  G.bodies.set(id, { id, u: 0.5, v: q ? (q[1] - T.iy) / T.ih : -0.15, vv: -0.55, rot: 0, mode: 'air', ph: Math.random() * 6, then: () => later(250, () => result(id, k === right)) });
  stamp();
  kick();
}
// What it did, and whether she guessed it; then on to its tray (or back to the board, for the clay), and the next thing.
function result(id, right) {
  const R = G.R, what = floats(id) ? WORDS.floats : WORDS.sinks;
  G.ghost = null;
  if (right) { sfx.llRight(3); say({ en: `${what.en} ${WORDS.right.en}`, pt: `${what.pt} ${WORDS.right.pt}` }); }
  else { sfx.llWow(); say({ en: `${WORDS.surprise.en} ${what.en}`, pt: `${WORDS.surprise.pt} ${what.pt}` }); }
  draw(performance.now());
  if (id === 'clayboat') {
    // the boat stays afloat for the cupcakes
    later(1100, () => { G.busy = 0; G.testing = null; say(WORDS.load, { after: true }); stamp(); demoSoon(); armHint(); });
    return;
  }
  later(1100, () => {
    const b = G.bodies.get(id), T = G.L.tub;
    G.bodies.delete(id);
    G.testing = null;
    G.busy = 0;
    const to = places()[id];
    if (b && to) fly({ id, from: [T.ix + b.u * T.iw, T.iy + b.v * T.ih], to: [to[0], to[1]], s0: sizeOf(id), s1: to[2], done: () => {} });
    if (id === 'clay') later(500, () => { say(WORDS.shape, { after: true }); demoSoon(); });
    else if (R.phase === 'done') later(600, finish);
    else later(700, () => say(sayGuess(), { after: true }));
    stamp();
    armHint();
  });
}

/* ---------- 6+: the clay, the boat and the cupcakes ---------- */
function squash() {
  const R = G.R;
  if (R.phase !== 'shape' || R.clay.shape >= 3 || performance.now() < G.busy) return;
  taught = true;
  hideHand();
  R.clay.shape++;
  sfx.llSquish(R.clay.shape);
  if (R.clay.shape >= 3) { R.phase = 'boat'; later(700, () => { say(WORDS.boat, { after: true }); stamp(); armHint(); }); }
  save();
  stamp();
  kick();
  armHint();
}
function loadCake(k, from) {
  const R = G.R, boat = G.bodies.get('clayboat');
  if (R.phase !== 'load' || !boat || performance.now() < G.busy) return;
  taught = true;
  hideHand();
  const i = R.clay.cakes, T = G.L.tub;
  if (k !== 'cake' + i) k = 'cake' + i;
  G.busy = performance.now() + 360;
  const to = [T.ix + boat.u * T.iw, T.iy + boat.v * T.ih - sizeOf('clayboat') * 0.3];
  R.clay.cakes++;
  save();
  fly({ id: k, art: 'cupcake', from, to, s0: G.L.base * 0.6, s1: G.L.base * 0.5, ms: 380, done: () => {
    // the boat sits a little lower with each one
    boat.mode = 'water';
    boat.vv = 0.12;
    if (R.clay.cakes > CARRY) sinkBoat(true);
    else { sfx.llPlop(R.clay.cakes); say({ en: WORDS.count.en[R.clay.cakes - 1], pt: WORDS.count.pt[R.clay.cakes - 1] }); }
    stamp();
  } });
  stamp();
  armHint();
}
// One too many: water comes over the side, the boat goes to the bottom and the cupcakes bob up.
function sinkBoat(fresh) {
  const R = G.R, boat = G.bodies.get('clayboat') || settled('clayboat', 0.5);
  G.bodies.set('clayboat', boat);
  boat.flooded = true;
  for (let i = 0; i < R.clay.cakes; i++) {
    const cb = { id: 'cake' + i, u: 0.5 + (i - (R.clay.cakes - 1) / 2) * 0.13, v: fresh ? boat.v - 0.05 : SURF, vv: 0, rot: 0, mode: fresh ? 'water' : 'rest', ph: i };
    if (!fresh) cb.v = rest(cb);
    G.bodies.set('cake' + i, cb);
  }
  if (!fresh) { boat.mode = 'rest'; boat.v = rest(boat); return; }
  R.phase = 'done';
  E.done.won();
  save();
  boat.mode = 'water';
  boat.vv = 0.05;
  sfx.llGlug();
  say(WORDS.tooMany);
  boat.then = () => later(500, finish);
  kick();
}
function finish() {
  if (G.R.phase !== 'done') return;
  sfx.fanfare();
  confetti(['#8EC5F0', '#FFD447', '#EF3E5C', '#57C15A', '#B07CE8', ...SPARKS]);
  const words = doneWords();
  E.done.show(words);
  later(400, () => say(words, { after: true }));
  stamp();
}

/* ---------- showing her how ---------- */
function demoSoon() { if (!taught) later(2500, () => { if (!taught) demo(); }); }
function demo() {
  if (!G || !G.L || G.press || E.screen.hidden || G.R.phase === 'done' || performance.now() < G.busy) return;
  const R = G.R, L = G.L, P = places(), T = L.tub;
  const carry = (art, s) => { const cv = document.createElement('canvas'), sp = sprite(art, s), c = fitCanvas(cv, sp.w, sp.h); c.drawImage(sp.cv, 0, 0, sp.w, sp.h); return cv; };
  if (R.phase === 'drop') {
    const t = R.things.find((x) => x.at === 'shelf'), q = t && P[t.id];
    if (q) showHand({ drag: [[q[0], q[1]], [T.ix + T.iw * 0.5, T.y + T.h * 0.1]], carry: carry(t.id, q[2]), on: E.stage });
  } else if (R.phase === 'sort') {
    const t = R.things.find((x) => x.at === 'tub'), b = t && G.bodies.get(t.id);
    if (b) { const Tr = L.trays[floats(t.id) ? 'float' : 'sink']; showHand({ drag: [[T.ix + b.u * T.iw, T.iy + b.v * T.ih], [Tr.x + Tr.w / 2, Tr.y + Tr.h / 2]], carry: carry(t.id, sizeOf(t.id)), on: E.stage }); }
  } else if (R.phase === 'shape') { const q = P.clay; if (q) showHand({ tap: [q[0], q[1]], on: E.stage }); }
  else if (R.phase === 'load') { const k = Object.keys(P).find((x) => x.startsWith('cake')), q = k && P[k], boat = G.bodies.get('clayboat'); if (q && boat) showHand({ drag: [[q[0], q[1]], [T.ix + boat.u * T.iw, T.iy + boat.v * T.ih]], carry: carry('cupcake', q[2]), on: E.stage }); }
  else if (onBoard()) {
    // a guess is hers to make: the hand shows a tray to tap, one then the other
    const Tr = L.trays[G.hints % 2 ? 'sink' : 'float'];
    showHand({ tap: [Tr.x + Tr.w / 2, Tr.y + Tr.h / 2], on: E.stage });
  }
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hint);
  if (G.hints >= 3 || G.R.phase === 'done') return;
  G.hint = setTimeout(() => {
    if (!G || E.screen.hidden || G.press) return;
    G.hints++;
    demo();
    armHint();
  }, 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

addGame({
  id: 'little-lab',
  name: { en: 'Little Lab', pt: 'Pequeno Laboratório' },
  tile: { color: '#DDF3F7', art: TILE },
  css: CSS,
  sounds: {
    // into the water: a splosh, bigger for a bigger splash
    llSplash: (m, t0, k) => {
      hiss(m, t0, { filter: 'lowpass', f: 1800 + 900 * k, to: 400, vol: 0.1 + 0.08 * k, dur: 0.3 + 0.1 * k, rise: 0.004 });
      bubble(m, t0 + 0.03, 330 + 80 * k, 0.07);
    },
    // a sunk thing landing on the sand
    llThunk: (m, t0) => { blip(m, t0, { f: 160, to: 100, vol: 0.14, dur: 0.12 }); hiss(m, t0, { filter: 'lowpass', f: 600, vol: 0.05, dur: 0.12 }); },
    // the right tray: a note that climbs as they fill
    llRight: (m, t0, n) => { mallet(m, t0, penta(4 + (n % 6)), 0.15, 0.5); bell(m, t0 + 0.08, penta(9 + (n % 4)), 0.04, 0.6); },
    // a surprise: a little whistle up
    llWow: (m, t0) => { blip(m, t0, { type: 'triangle', f: 440, to: 990, vol: 0.07, dur: 0.35, rise: 0.04, echo: 0.3 }); bell(m, t0 + 0.3, penta(10), 0.05, 0.8); },
    // clay squashed
    llSquish: (m, t0, n) => { hiss(m, t0, { filter: 'lowpass', f: 900, to: 300, vol: 0.12, dur: 0.18, rise: 0.01 }); blip(m, t0, { f: 220 + 40 * n, to: 140, vol: 0.1, dur: 0.14 }); },
    // a cupcake on board: the boat dips with a plop
    llPlop: (m, t0, n) => { bubble(m, t0, penta(n + 1) * 0.6, 0.08); mallet(m, t0 + 0.05, penta(n + 3), 0.12, 0.4); },
    // the boat sinking: bubbles going down
    llGlug: (m, t0) => { for (let i = 0; i < 5; i++) bubble(m, t0 + i * 0.13, 520 - i * 60, 0.08); },
  },
  build,
  show() {
    if (!G) {
      const R = store.get('round', null), lv = levelNow();
      let ok = false;
      try { ok = validRound(R) && R.level === lv; } catch (e) { ok = false; }
      begin(ok ? R : newRound(lv), !ok);
      return;
    }
    renderLevels();
    // left in the middle of something moving: it's finished now
    const flights = G.flights, tested = G.testing;
    G.flights = [];
    flights.forEach((f) => f.done());
    G.bodies.forEach((b) => { if (b.mode !== 'rest') { const f = b.then; b.then = null; b.mode = 'rest'; b.v = rest(b); b.vv = 0; if (f && b.id !== tested) f(); } });
    // a guess being shown: it's on its tray (or the clay back on the board, or the boat afloat) already
    if (tested) { G.testing = null; if (tested !== 'clayboat') G.bodies.delete(tested); }
    G.ghost = null;
    G.busy = 0;
    if (G.R.phase === 'done' && E.done.el.hidden) { layout(); finish(); return; }
    layout();
    kick();
    armHint();
  },
  hide() {
    if (!G) return;
    if (G.press) endPress(null);
    stopAll();
    save();
  },
  away() { if (G && G.press) endPress(null); },
  layout,
});
