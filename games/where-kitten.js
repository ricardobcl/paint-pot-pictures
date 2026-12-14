// games/where-kitten.js: Where's the Kitten? A card shows where the kitten goes, in a small picture of the kitten
// and the thing, and the voice says it: "under the table". She drags the kitten there. At 4, in, on and under, with a
// see-through kitten where it goes; at 5, behind, in front of, next to and between; at 6+, she hides the kitten where
// the princess, at the back of the room, can't see it, and then the room turns round to look from the princess's side.
// Position words in English and in Portuguese: debaixo, atrás, à frente, ao lado, entre.
const saved = gameStore('where-kitten');
let G = null;   // the round being played
let E = null;   // the screen's parts

const INK = '#2A3350';
const RW = 110;   // the room is 110 units across; its height fits the screen, from 72 to 110
const KH = 10.5;  // the kitten's canvas is this tall at its full size, in room units
// The furniture: how wide each is, its name, and the places a kitten can be at it, each as where its feet go (x
// from the middle of the thing, y up from the floor line, so negative is higher), its size, and how deep in the room.
const THINGS = {
  table: { w: 22, name: { en: 'the table', pt: 'a mesa', de: 'da mesa' }, spots: { on: [0, -14.6, 0.9], under: [0, 0, 0.85] } },
  bed: { w: 26, name: { en: 'the bed', pt: 'a cama', de: 'da cama' }, spots: { on: [3, -14.2, 0.85], under: [0, 0, 0.72] } },
  chair: { w: 14, name: { en: 'the chair', pt: 'a cadeira', de: 'da cadeira' }, spots: { on: [-1, -11.5, 0.85], under: [-0.6, 0, 0.72] } },
  box: { w: 16, open: true, name: { en: 'the box', pt: 'a caixa', de: 'da caixa' }, spots: { in: [0, -9.6, 0.9], behind: [6, -9, 0.85], front: [0, 6, 1] } },
  basket: { w: 16, open: true, name: { en: 'the basket', pt: 'o cesto', de: 'do cesto' }, spots: { in: [0, -7, 0.9], behind: [6, -9, 0.85], front: [0, 6, 1] } },
};
const THING_IDS = Object.keys(THINGS);
// Where each kind of place is drawn: behind the thing, in it (between its back and its front), or in front of it all.
const LAYER = { behind: 'z-behind', in: 'z-in' };
const RELS = {
  on: { en: 'on {a}', pt: 'em cima {d}' },
  under: { en: 'under {a}', pt: 'debaixo {d}' },
  in: { en: 'in {a}', pt: 'dentro {d}' },
  behind: { en: 'behind {a}', pt: 'atrás {d}' },
  front: { en: 'in front of {a}', pt: 'à frente {d}' },
  next: { en: 'next to {a}', pt: 'ao lado {d}' },
  between: { en: 'between {a} and {b}', pt: 'entre {pa} e {pb}' },
};
const LEVELS = [
  { n: 4, tasks: 3, label: { en: 'In, on and under, with a hint', pt: 'Dentro, em cima e debaixo, com uma ajuda' } },
  { n: 5, tasks: 3, label: { en: 'Behind, in front, next to, between', pt: 'Atrás, à frente, ao lado, entre' } },
  { n: 6, tasks: 2, label: { en: "Hide it where the princess can't see", pt: 'Esconde-o onde a princesa não o vê' } },
];
const lvOf = (n) => LEVELS.find((l) => l.n === n) || LEVELS[0];
const W = {
  name: { en: "Where's the Kitten?", pt: 'Onde Está o Gatinho?' },
  put: { en: 'Put the kitten {r}!', pt: 'Põe o gatinho {r}!' },
  yes: { en: 'Yes! {r}!', pt: 'Boa! {r}!' },
  hide: { en: "Hide the kitten where the princess can't see it!", pt: 'Esconde o gatinho num sítio onde a princesa não o veja!' },
  look: { en: "Let's look from the princess's side!", pt: 'Vamos ver do lado da princesa!' },
  cant: { en: "Where's the kitten? I can't see it!", pt: 'Onde está o gatinho? Não o vejo!' },
  can: { en: 'I can see the kitten!', pt: 'Estou a ver o gatinho!' },
  again: { en: "Hide it again, where she can't see it!", pt: 'Esconde-o outra vez, onde ela não o veja!' },
  knows: { en: 'I know that hiding place!', pt: 'Já conheço esse esconderijo!' },
  other: { en: 'Now hide it somewhere else!', pt: 'Agora esconde-o noutro sítio!' },
  done: { en: 'The kitten is purring!', pt: 'O gatinho está a ronronar!' },
  hidden: { en: 'Well hidden!', pt: 'Bem escondido!' },
  play: { en: 'Play again', pt: 'Jogar outra vez' },
  card: { en: 'Where the kitten goes. Tap to hear it again.', pt: 'Onde vai o gatinho. Toca para ouvir outra vez.' },
  kitten: { en: 'The kitten', pt: 'O gatinho' },
};
const fillPair = (line, en, pt) => ({ en: fill(line.en, en), pt: fill(line.pt, pt) });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// The words for a task: "under the table" / "debaixo da mesa".
function relWords(t) {
  const a = THINGS[t.obj].name, b = t.obj2 ? THINGS[t.obj2].name : a;
  return fillPair(RELS[t.rel], { a: a.en, b: b.en }, { d: a.de, pa: a.pt, pb: b.pt });
}

// ---------- rounds ----------
const any = (a) => a[Math.floor(Math.random() * a.length)];
// The places a kitten can be in this room: every thing's own, and the floor in each gap between and beside them.
function spotsOf(objs) {
  const out = [];
  objs.forEach((id, j) => Object.keys(THINGS[id].spots).forEach((kind) => out.push(`${kind}:${j}`)));
  for (let g = 0; g <= objs.length; g++) out.push(`gap:${g}`);
  return out;
}
// The places that count for a task.
function wantOf(t) {
  if (t.rel === 'hide') return [];
  if (t.rel === 'next') return [`gap:${t.j}`, `gap:${t.j + 1}`];
  if (t.rel === 'between') return [`gap:${t.j + 1}`];
  return [`${t.rel}:${t.j}`];
}
function newRound(n) {
  const lv = lvOf(n);
  let objs;
  if (n === 6) objs = shuffle(['box', 'basket', any(['table', 'bed', 'chair'])]);
  else if (n === 5) objs = shuffle([any(['box', 'basket']), ...shuffle(THING_IDS.slice()).filter((x) => x !== 'box' && x !== 'basket').slice(0, 1), any(['box', 'basket', 'table', 'bed', 'chair'])]);
  else objs = shuffle(THING_IDS.slice()).slice(0, 3);
  // no two the same in a room
  objs = [...new Set(objs)];
  while (objs.length < 3) { const x = any(THING_IDS); if (!objs.includes(x)) objs.splice(Math.floor(Math.random() * 3), 0, x); }
  const easy = [], hard = [];
  objs.forEach((id, j) => {
    Object.keys(THINGS[id].spots).forEach((rel) => (rel === 'behind' || rel === 'front' ? hard : easy).push({ rel, obj: id, j }));
    hard.push({ rel: 'next', obj: id, j });
  });
  for (let j = 0; j + 1 < objs.length; j++) hard.push({ rel: 'between', obj: objs[j], obj2: objs[j + 1], j });
  let tasks;
  if (n === 6) tasks = [{ rel: 'hide' }, { rel: 'hide', other: true }];
  else {
    for (let tries = 0; tries < 50; tries++) {
      tasks = n === 4 ? shuffle(easy.slice()).slice(0, 3)
        : shuffle([...shuffle(hard.filter((t) => t.rel !== 'between')).slice(0, 1), ...shuffle(hard.filter((t) => t.rel === 'between' || t.rel === 'behind' || t.rel === 'front')).slice(0, 1), any(easy)]);
      // three different words, not the same thing twice running, and never a task the kitten has already done by
      // being where the last one put it (after "between the box and the bed", "next to the box")
      const ok = new Set(tasks.map((t) => t.rel)).size === tasks.length && tasks.every((t, k) => !k || t.obj !== tasks[k - 1].obj)
        && tasks.every((t, k) => !k || !wantOf(t).some((s) => wantOf(tasks[k - 1]).includes(s)));
      if (ok) break;
    }
  }
  return { level: lv.n, objs, tasks: tasks.slice(0, lv.tasks), t: 0, at: 'sill', hid: [], done: false };
}
// A round read back from storage, checked: null if it isn't one.
function validRound(R, n) {
  if (!R || typeof R !== 'object' || R.level !== n || !Array.isArray(R.objs) || R.objs.length !== 3 || !R.objs.every((x) => THINGS[x])) return null;
  if (new Set(R.objs).size !== 3 || !Array.isArray(R.tasks) || !R.tasks.length || R.tasks.length > 3) return null;
  const spots = spotsOf(R.objs);
  for (const t of R.tasks) {
    if (!t || typeof t !== 'object') return null;
    if (t.rel === 'hide') { if (n !== 6) return null; continue; }
    if (!RELS[t.rel] || !Number.isInteger(t.j) || R.objs[t.j] !== t.obj) return null;
    if (t.rel === 'between' && R.objs[t.j + 1] !== t.obj2) return null;
    if (!wantOf(t).every((s) => spots.includes(s))) return null;
  }
  if (!Number.isInteger(R.t) || R.t < 0 || R.t > R.tasks.length) return null;
  if (R.at !== 'sill' && !spots.includes(R.at)) return null;
  return { level: n, objs: R.objs.slice(), tasks: R.tasks.map((t) => ({ ...t })), t: R.t, at: R.at, hid: Array.isArray(R.hid) ? R.hid.filter((s) => spots.includes(s)).slice(0, 3) : [], done: R.t >= R.tasks.length };
}
const save = () => { if (G) saved.set('round', G.R); };

// ---------- drawing ----------
const path2 = (f) => { const p = new Path2D(); f(p); return p; };
const rrectP = (x, y, w, h, r) => path2((p) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); });
function inked(c, paths, fill, lw) {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = lw * 2;
  paths.forEach((p) => c.stroke(p));
  c.fillStyle = fill;
  paths.forEach((p) => c.fill(p));
}
// Each thing drawn round the middle of its foot on the floor, in room units, with lw as its ink: the part behind a
// kitten in it ('back'), or the part in front ('front'). Only the box and the basket have a front.
const ART = {
  table(c, part, lw) {
    if (part !== 'back') return;
    inked(c, [rrectP(-9.6, -12, 1.6, 12, 0.4), rrectP(8, -12, 1.6, 12, 0.4)], '#A86F3A', lw);
    inked(c, [rrectP(-11, -14.2, 22, 2.4, 0.6)], '#C98B4E', lw);
    // a cloth with a scalloped edge
    const cloth = path2((p) => { p.moveTo(-11.6, -14.6); p.lineTo(11.6, -14.6); p.lineTo(11.6, -12); for (let k = 0; k < 8; k++) { const x = 11.6 - (k + 0.5) * 2.9; p.quadraticCurveTo(x, -10.4, x - 1.45, -12); } p.lineTo(-11.6, -14.6); p.closePath(); });
    inked(c, [cloth], '#FF9CC2', lw);
    c.fillStyle = '#FFFFFF';
    for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(-9.4 + k * 3.1, -13.3, 0.45, 0, 7); c.fill(); }
  },
  bed(c, part, lw) {
    if (part !== 'back') return;
    inked(c, [rrectP(-13, -21, 2.6, 21, 1.2), rrectP(10.4, -15.5, 2.6, 15.5, 1.2)], '#B9783F', lw);
    inked(c, [rrectP(-10.6, -10.2, 21, 1.8, 0.4)], '#B9783F', lw);
    inked(c, [rrectP(-10.6, -13.6, 21, 3.6, 1.2)], '#FFFFFF', lw);
    inked(c, [path2((p) => p.ellipse(-7.4, -14.2, 3, 1.7, 0, 0, 7))], '#FFFFFF', lw);
    const blanket = rrectP(-4.5, -14.4, 15.4, 5.3, 1.4);
    inked(c, [blanket], '#8EC2FF', lw);
    c.save(); c.clip(blanket); c.fillStyle = 'rgba(255,255,255,.55)';
    for (let x = -3; x < 11; x += 3) c.fillRect(x, -14.4, 1, 5.3);
    c.restore();
    c.fillStyle = '#FFD447';
    c.beginPath(); c.arc(-11.7, -19.3, 0.7, 0, 7); c.fill();
  },
  chair(c, part, lw) {
    if (part !== 'back') return;
    inked(c, [rrectP(3.2, -22.5, 1.9, 22.5, 0.8), rrectP(-5.6, -10, 1.6, 10, 0.5)], '#4BA6E6', lw);
    inked(c, [rrectP(3.2, -22.5, 1.9, 6, 0.9)], '#4BA6E6', lw);
    inked(c, [rrectP(-6.4, -10.8, 12, 1.8, 0.6)], '#4BA6E6', lw);
    inked(c, [rrectP(-5.8, -12, 10.4, 1.6, 0.8)], '#FFD447', lw);
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.fillRect(3.6, -21.5, 0.5, 9);
  },
  box(c, part, lw) {
    if (part === 'back') {
      // the inside, and the back flaps standing up
      const fl = (x0, x1) => path2((p) => { p.moveTo(x0, -12.2); p.lineTo(x0 + (x0 < 0 ? -1.5 : 1.5), -16.5); p.lineTo(x1 + (x0 < 0 ? -0.5 : 0.5), -16.5); p.lineTo(x1, -12.2); p.closePath(); });
      inked(c, [fl(-8, -0.4), fl(8, 0.4)], '#E3B27A', lw);
      inked(c, [rrectP(-8, -13.6, 16, 2, 0.3)], '#9C6A3A', lw);
      return;
    }
    const front = rrectP(-8, -12.2, 16, 12.2, 0.5);
    inked(c, [front], '#D9A066', lw);
    c.fillStyle = '#F3D9A8';
    c.fillRect(-1.2, -12.2, 2.4, 5.2);
    c.strokeStyle = 'rgba(42,51,80,.25)';
    c.lineWidth = lw;
    c.beginPath(); c.moveTo(-8, -10.4); c.lineTo(8, -10.4); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fillRect(-7, -9.5, 1.2, 8);
  },
  basket(c, part, lw) {
    if (part === 'back') {
      const handle = path2((p) => { p.moveTo(-6.6, -10); p.bezierCurveTo(-6.6, -21, 6.6, -21, 6.6, -10); });
      c.lineCap = 'round';
      c.strokeStyle = INK; c.lineWidth = 2.4 + lw * 2; c.stroke(handle);
      c.strokeStyle = '#D9A55B'; c.lineWidth = 2.4; c.stroke(handle);
      inked(c, [path2((p) => p.ellipse(0, -10, 8, 1.9, 0, 0, 7))], '#8F6430', lw);
      return;
    }
    const body = path2((p) => { p.moveTo(-8, -10); p.lineTo(8, -10); p.lineTo(6.4, 0); p.lineTo(-6.4, 0); p.closePath(); });
    inked(c, [body], '#D9A55B', lw);
    c.save(); c.clip(body); c.strokeStyle = '#B98340'; c.lineWidth = lw * 1.2;
    for (let y = -8; y < 0; y += 2.2) { c.beginPath(); c.moveTo(-9, y); c.lineTo(9, y); c.stroke(); }
    for (let x = -7; x < 8; x += 2.4) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x * 0.82, 0); c.stroke(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = lw * 2; c.stroke(body);
    inked(c, [path2((p) => { p.ellipse(0, -10, 8.2, 1.9, 0, 0, Math.PI); })], '#E8BE7A', lw);
  },
};
// The kitten, painted once, big enough to draw at any size the game needs.
let KIT = null;
function kitImage() {
  if (KIT) return KIT;
  const a = STICKS.get('kitten'), cv = document.createElement('canvas');
  if (!a) return null;
  const d = stickerDims(a), h = 240, w = Math.round((h * d.w) / d.h);
  paintSticker(cv, a, w, h, false);
  // the kitten's feet are this far up from the bottom of the picture (its white edge), as a share of its height
  KIT = { cv, w, h, aspect: d.w / d.h, foot: (d.h - (d.b[3] - d.b[1])) / 2 / d.h };
  return KIT;
}
// Draw the kitten with its feet at (x, y), scale s, in the units of context c.
function drawKit(c, x, y, s, alpha = 1) {
  const K = kitImage();
  if (!K) return;
  const h = KH * s, w = h * K.aspect;
  c.save();
  c.globalAlpha = alpha;
  c.drawImage(K.cv, x - w / 2, y - h * (1 - K.foot), w, h);
  c.restore();
}
// The room's wall and floor, RW x RH units, from our side (a window, where the kitten waits on the sill) or from the
// princess's side (a door).
function drawRoom(c, RH, view) {
  const F = RH - 9, base = F - 12;
  c.fillStyle = view ? '#FBE3EC' : '#FFF3D9';
  c.fillRect(0, 0, RW, base);
  c.fillStyle = view ? 'rgba(255,255,255,.45)' : 'rgba(255,214,150,.35)';
  for (let x = 3; x < RW; x += 8) c.fillRect(x, 0, 3, base);
  c.fillStyle = '#E8B27A';
  c.fillRect(0, base, RW, RH - base);
  c.strokeStyle = 'rgba(160,100,50,.35)';
  c.lineWidth = 0.3;
  for (let y = base + 3; y < RH; y += 3.2) { c.beginPath(); c.moveTo(0, y); c.lineTo(RW, y); c.stroke(); }
  inked(c, [rrectP(-1, base - 1.4, RW + 2, 1.8, 0.4)], '#FFFFFF', 0.25);
  if (!view) {
    // the window, and its sill
    const wx = RW - 38;
    inked(c, [rrectP(wx, 5, 30, 22, 1.4)], '#BFE4FF', 0.3);
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath(); c.ellipse(wx + 9, 12, 4.5, 2.2, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(wx + 13, 11, 3.5, 2, 0, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 0.6;
    c.beginPath(); c.moveTo(wx + 15, 5); c.lineTo(wx + 15, 27); c.moveTo(wx, 16); c.lineTo(wx + 30, 16); c.stroke();
    inked(c, [rrectP(wx - 2, 26.6, 34, 2.4, 0.6)], '#FFFFFF', 0.3);
  } else {
    const dx = 8;
    inked(c, [rrectP(dx, base - 30, 16, 30, 1.2)], '#C98B4E', 0.3);
    inked(c, [rrectP(dx + 2, base - 27.5, 12, 11, 0.8), rrectP(dx + 2, base - 14, 12, 11, 0.8)], '#D9A066', 0.25);
    inked(c, [path2((p) => p.arc(dx + 13.4, base - 15, 0.9, 0, 7))], '#FFD447', 0.25);
  }
}

// ---------- the tile and the level buttons ----------
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M8 94H112V108H8Z" fill="#E8B27A" ${INKLINE}/>
  <rect x="14" y="40" width="92" height="9" rx="3" fill="#C98B4E" ${INKLINE}/>
  <path d="M12 37H108V46Q102 52 96 46Q90 52 84 46Q78 52 72 46Q66 52 60 46Q54 52 48 46Q42 52 36 46Q30 52 24 46Q18 52 12 46Z" fill="#FF9CC2" ${INKLINE}/>
  <rect x="20" y="52" width="8" height="44" rx="2" fill="#A86F3A" ${INKLINE}/>
  <rect x="92" y="52" width="8" height="44" rx="2" fill="#A86F3A" ${INKLINE}/>
  <path d="M42 67L45 52L54 61Z M78 67L75 52L66 61Z" fill="#FFA552" ${INKLINE}/>
  <ellipse cx="60" cy="82" rx="17" ry="14" fill="#FFA552" ${INKLINE}/>
  <ellipse cx="60" cy="70" rx="18" ry="14" fill="#FFA552" ${INKLINE}/>
  <ellipse cx="60" cy="75" rx="6" ry="4" fill="#FFE6C9"/>
  <circle cx="53" cy="68" r="2.6" fill="#2A3350"/><circle cx="67" cy="68" r="2.6" fill="#2A3350"/>
  <path d="M58 72.5H62L60 75Z" fill="#FF7FA3"/>
  <path d="M76 90q14 2 12-14" fill="none" stroke="#2A3350" stroke-width="9" stroke-linecap="round"/>
  <path d="M76 90q14 2 12-14" fill="none" stroke="#FFA552" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M32 20h18v12H32z" fill="#BFE4FF" ${INKLINE}/>
  <path d="M84 8l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="#FFD447" ${INKLINE}/>
</svg>`;
// The level buttons: the kitten in a box, the kitten between two things, and an eye that can't see it.
function levelIcon(n) {
  const kit = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -4L-5 -10L-1 -6ZM6 -4L5 -10L1 -6Z" fill="#FFA552" stroke="#2A3350" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<ellipse cx="0" cy="-2" rx="7" ry="5.6" fill="#FFA552" stroke="#2A3350" stroke-width="1.4"/><circle cx="-2.4" cy="-2.6" r="1" fill="#2A3350"/><circle cx="2.4" cy="-2.6" r="1" fill="#2A3350"/></g>`;
  let out;
  if (n === 4) out = kit(20, 22, 1.2) + '<rect x="8" y="22" width="24" height="14" rx="1.5" fill="#D9A066" stroke="#2A3350" stroke-width="1.8"/><rect x="18.5" y="22" width="3" height="6" fill="#F3D9A8"/>';
  else if (n === 5) out = '<rect x="2" y="20" width="10" height="16" rx="1.5" fill="#D9A066" stroke="#2A3350" stroke-width="1.8"/><path d="M28 24h10l-1.6 12h-6.8z" fill="#D9A55B" stroke="#2A3350" stroke-width="1.8" stroke-linejoin="round"/>' + kit(20, 34, 0.95);
  else out = '<rect x="13" y="18" width="14" height="18" rx="1.5" fill="#D9A066" stroke="#2A3350" stroke-width="1.8"/><path d="M4 30q3-4 6 0" fill="none" stroke="#FFA552" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M27 14q6-6 12 0q-6 6-12 0z" fill="#fff" stroke="#2A3350" stroke-width="1.6"/><circle cx="33" cy="14" r="2" fill="#2A3350"/><path d="M30 28l7-4" stroke="#2A3350" stroke-width="1.4" stroke-dasharray="2 2"/>';
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
}
function renderLevels() {
  renderSizes(E.tools, LEVELS.map((l) => ({ n: l.n, shown: '' })), G ? G.R.level : 4, (x) => levelIcon(x.n), (x) => tr(lvOf(x.n).label), (n) => {
    saved.set('level', n);
    begin(newRound(n), true);
    renderLevels();
  });
}

// ---------- the room on the screen ----------
// Where everything is, in room units: each thing's middle, the floor line, and every place a kitten can be.
function plan(view) {
  const R = G.R, RH = G.L.RH, F = RH - 9, ws = R.objs.map((id) => THINGS[id].w), gap = (RW - ws.reduce((s, w) => s + w, 0)) / (R.objs.length + 1);
  let x = gap;
  const xs = ws.map((w) => { const m = x + w / 2; x += w + gap; return m; });
  const mx = (v) => (view ? RW - v : v);
  const spots = {};
  R.objs.forEach((id, j) => Object.entries(THINGS[id].spots).forEach(([kind, [dx, dy, s]]) => {
    // from the princess's side, what was in front of a thing is behind it, and what was behind is in front
    const k = view ? { front: 'behind', behind: 'front' }[kind] || kind : kind, v = THINGS[id].spots[k] || [dx, dy, s];
    spots[`${kind}:${j}`] = { x: mx(xs[j] + v[0]), y: F + v[1], s: v[2], layer: LAYER[k] || 'z-top', kind: k, j };
  }));
  const edges = [0, ...xs.map((m, j) => [m - ws[j] / 2, m + ws[j] / 2]).flat(), RW];
  for (let g = 0; g <= R.objs.length; g++) spots[`gap:${g}`] = { x: mx((edges[2 * g] + edges[2 * g + 1]) / 2), y: F, s: 0.95, layer: 'z-top', kind: 'gap' };
  spots.sill = { x: RW - 23, y: 26.6, s: 0.95, layer: 'z-top', kind: 'sill' };
  return { F, xs: xs.map(mx), spots };
}
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const Ws = E.stage.clientWidth, Hs = E.stage.clientHeight;
  if (Ws < 120 || Hs < 120) return;
  const mg = Math.max(8, Math.min(20, Math.round(Math.min(Ws, Hs) * 0.02)));
  let u = (Ws - 2 * mg) / RW;
  const RH = Math.max(72, Math.min(110, (Hs - 2 * mg) / u));
  u = Math.min(u, (Hs - 2 * mg) / RH);
  const w = Math.round(RW * u), h = Math.round(RH * u);
  G.L = { u, RH, w, h, ox: Math.round((Ws - w) / 2), oy: Math.round((Hs - h) / 2), Ws, Hs };
  Object.assign(E.room.style, { width: w + 'px', height: h + 'px', translate: `${G.L.ox}px ${G.L.oy}px` });
  draw();
}
// Draw the room from one side or the other: the wall and floor, the things, the princess, the kitten, the card.
function draw() {
  const L = G.L, u = L.u, view = G.view, P = plan(view);
  G.P = P;
  let c = fitCanvas(E.bg, L.w, L.h);
  c.clearRect(0, 0, L.w, L.h);
  c.scale(u, u);
  drawRoom(c, L.RH, view);
  const lw = 0.28;
  G.R.objs.forEach((id, j) => {
    ['back', 'front'].forEach((part) => {
      const cv = E.things[j][part], bw = 32, bh = 28;
      c = fitCanvas(cv, Math.round(bw * u), Math.round(bh * u));
      c.clearRect(0, 0, cv.width, cv.height);
      c.scale(u, u);
      c.translate(bw / 2, bh - 2);
      if (view) c.scale(-1, 1);
      ART[id](c, part, lw);
      cv.style.translate = `${((P.xs[j] - bw / 2) * u).toFixed(1)}px ${((P.F - bh + 2) * u).toFixed(1)}px`;
    });
    E.things[j].back.dataset.thing = id;
    E.things[j].back.dataset.j = j;
  });
  // the princess stands at the back, by the wall, facing us; from her side, her face in a ring says whose view it is
  E.pr.hidden = G.R.level !== 6 || view === 1;
  if (!E.pr.hidden) {
    const [bw, bh] = DU.box, ph = 30 * u, pw = (ph * bw) / bh;
    try { drawDressInto(E.pr, dressPick(), [0, 0, bw, bh], Math.round(pw), Math.round(ph)); } catch (e) { fitCanvas(E.pr, 1, 1); }
    E.pr.style.translate = `${(RW / 2 * u - pw / 2).toFixed(1)}px ${((P.F - 12.6) * u - ph).toFixed(1)}px`;
  }
  E.badge.hidden = view !== 1;
  if (view === 1) {
    const S = Math.round((G.L.RH >= 95 ? 30 : 22) * u), [bw] = DU.box;
    try { drawDressInto(E.badgeCv, dressPick(), [bw * 0.22, 2, bw * 0.78, 58], S, S); } catch (e) { fitCanvas(E.badgeCv, S, S); }
    Object.assign(E.badge.style, { width: S + 'px', height: S + 'px', left: Math.round(4 * u) + 'px', top: Math.round(4 * u) + 'px' });
  }
  E.card.hidden = view === 1;
  drawCard();
  placeKit();
  placeGhost();
  E.stage.dataset.spots = Object.entries(G.P.spots).map(([id, s]) => `${id}@${((s.x) * u + L.ox).toFixed(0)},${((s.y - KH * s.s * 0.45) * u + L.oy).toFixed(0)}`).join(';');
}
// The kitten where it is: its feet on its place, in front of or behind the things as the place says.
function placeKit(at = G.R.at) {
  const s = G.P.spots[at] || G.P.spots.sill, u = G.L.u, K = kitImage();
  if (!K) return;
  const h = Math.round(KH * s.s * u), w = Math.round(h * K.aspect);
  const hiddenNow = G.view === 1 && s.kind === 'behind' && THINGS[G.R.objs[s.j]] && THINGS[G.R.objs[s.j]].open;
  if (E.kit.dataset.h !== String(h)) { const c = fitCanvas(E.kit, w, h); c.clearRect(0, 0, w, h); c.drawImage(K.cv, 0, 0, w, h); E.kit.dataset.h = h; }
  G.kw = w;
  G.kh = h;
  E.kit.style.translate = `${(s.x * u - w / 2).toFixed(1)}px ${(s.y * u - h * (1 - K.foot)).toFixed(1)}px`;
  E.kit.className = 'wk-kit ' + s.layer;
  E.kit.hidden = hiddenNow;
  // hidden behind a thing from the princess's side: just the tip of its tail shows beside it
  E.tail.hidden = !hiddenNow;
  if (hiddenNow) {
    const T = Math.round(6 * u), c = fitCanvas(E.tail, T, T), mid = G.P.xs[s.j], side = s.x < mid ? -1 : 1;
    c.clearRect(0, 0, T, T);
    c.scale(u, u);
    c.lineCap = 'round';
    const p = path2((q) => { q.moveTo(side < 0 ? 5 : 1, 5.5); q.quadraticCurveTo(side < 0 ? 1 : 5, 5, side < 0 ? 1.6 : 4.4, 1.4); });
    c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(p);
    c.strokeStyle = '#FFA552'; c.lineWidth = 1.3; c.stroke(p);
    E.tail.style.translate = `${((mid + side * 9.2) * u - T / 2).toFixed(1)}px ${((G.P.F - 5.5) * u).toFixed(1)}px`;
  }
  E.kit.dataset.at = at;
  E.stage.dataset.at = at;
}
// At 4, a see-through kitten where it goes.
function placeGhost() {
  const t = curTask(), want = t && G.R.level === 4 && !G.R.done && G.view === 0 ? wantOf(t)[0] : null;
  E.ghost.hidden = !want || G.R.at === want;
  if (E.ghost.hidden) return;
  const s = G.P.spots[want], u = G.L.u, K = kitImage(), h = Math.round(KH * s.s * u), w = Math.round(h * K.aspect);
  const c = fitCanvas(E.ghost, w, h);
  c.clearRect(0, 0, w, h);
  c.drawImage(K.cv, 0, 0, w, h);
  // a pale silhouette: the kitten's shape, washed out
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.fillRect(0, 0, w, h);
  E.ghost.style.translate = `${(s.x * u - w / 2).toFixed(1)}px ${(s.y * u - h * (1 - K.foot)).toFixed(1)}px`;
  E.ghost.className = 'wk-ghost ' + s.layer;
}
const curTask = () => (G && G.R.t < G.R.tasks.length ? G.R.tasks[G.R.t] : null);
// The card: a small picture of where the kitten goes. At 6+, the kitten hiding behind a box from the princess.
function drawCard() {
  // upright, the wall is tall, so the card can be bigger
  const u = G.L.u, big = G.L.RH >= 95 ? 1.45 : 1, cw = 36 * big, ch = 25 * big, S = [Math.round(cw * u), Math.round(ch * u)];
  Object.assign(E.card.style, { width: S[0] + 'px', height: S[1] + 'px', left: Math.round(4 * u) + 'px', top: Math.round(4 * u) + 'px' });
  const c = fitCanvas(E.cardCv, S[0], S[1]), t = curTask();
  c.clearRect(0, 0, S[0], S[1]);
  E.card.setAttribute('aria-label', tr(W.card));
  if (!t) return;
  c.scale(u, u);
  const lw = 0.3;
  c.fillStyle = '#E8B27A';
  c.fillRect(0, ch * 0.72, cw, ch * 0.28);
  // what to draw, in units round a middle at (0, floor)
  let things, kit, wide;
  if (t.rel === 'hide') {
    things = [['box', 0]];
    wide = 44;
  } else if (t.rel === 'between') { things = [[t.obj, -15], [t.obj2, 15]]; kit = { x: 0, y: 0, s: 0.95, layer: 'z-top' }; wide = 62; }
  else if (t.rel === 'next') { things = [[t.obj, -6]]; kit = { x: -6 + THINGS[t.obj].w / 2 + 6.5, y: 0, s: 0.95, layer: 'z-top' }; wide = 46; }
  else {
    const [dx, dy, s] = THINGS[t.obj].spots[t.rel];
    things = [[t.obj, 0]];
    kit = { x: dx, y: dy, s, layer: LAYER[t.rel] || 'z-top' };
    wide = 38;
  }
  const k = Math.min(cw / wide, (ch * 0.78) / 26);
  c.save();
  c.translate(cw / 2, ch * 0.82);
  c.scale(k, k);
  const thing = (part) => things.forEach(([id, x]) => { c.save(); c.translate(x, 0); ART[id](c, part, lw / k * 0.8); c.restore(); });
  if (kit && kit.layer === 'z-behind') drawKit(c, kit.x, kit.y, kit.s);
  thing('back');
  if (kit && kit.layer === 'z-in') drawKit(c, kit.x, kit.y, kit.s);
  thing('front');
  if (kit && kit.layer === 'z-top') drawKit(c, kit.x, kit.y, kit.s);
  if (t.rel === 'hide') {
    // the princess on one side looking, the box in the way, and the kitten's tail on the other side
    c.lineCap = 'round';
    const tail = path2((q) => { q.moveTo(-8.6, -0.6); q.quadraticCurveTo(-12.5, -1, -11.6, -5); });
    c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(tail);
    c.strokeStyle = '#FFA552'; c.lineWidth = 1.3; c.stroke(tail);
    c.setLineDash([1, 1.4]);
    c.strokeStyle = INK; c.lineWidth = 0.6;
    c.beginPath(); c.moveTo(13, -15); c.lineTo(8.5, -8); c.stroke();
    c.setLineDash([]);
    if (E.prCard && E.prCard.width) c.drawImage(E.prCard, 10, -27, 12, 16.8);
  }
  c.restore();
  E.card.dataset.rel = t.rel;
}

// ---------- a round ----------
function begin(R, fresh) {
  stopAll();
  G = { R, view: 0, drag: null, busy: false, timers: new Set(), hintT: 0, hints: 0, wrong: 0, L: G && G.L };
  E.things.forEach((t) => { t.back.remove(); t.front.remove(); });
  E.things = R.objs.map(() => {
    const back = document.createElement('canvas'), front = document.createElement('canvas');
    back.className = 'wk-thing wk-back';
    front.className = 'wk-thing wk-front';
    E.room.insertBefore(front, E.kit);
    E.room.insertBefore(back, front);
    return { back, front };
  });
  if (R.level === 6) {
    // the princess's face for the card
    E.prCard = E.prCard || document.createElement('canvas');
    try { const [bw] = DU.box; drawDressInto(E.prCard, dressPick(), [bw * 0.15, 0, bw * 0.85, 98], 50, 70); } catch (e) { /* no face on the card */ }
  }
  E.done.hide();
  save();
  E.stage.dataset.level = R.level;
  if (E.screen.hidden) return;
  renderLevels();
  layout();
  showTask(fresh);
  if (R.done) E.done.show(R.level === 6 ? W.hidden : W.done, false);
}
function showTask(fresh) {
  const t = curTask();
  E.stage.dataset.task = G.R.t;
  E.stage.dataset.want = t ? wantOf(t).join(' ') : '';
  E.stage.dataset.rel = t ? t.rel : '';
  E.stage.dataset.done = G.R.done ? '1' : '';
  if (!t) return;
  if (fresh && !REDUCED) E.card.animate([{ transform: 'rotateY(90deg) scale(.9)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
  G.wrong = 0;
  G.hints = 0;
  armHint(G.R.t === 0 && G.R.level === 4 ? 9000 : 13000);
  later(sayTask, fresh ? 450 : 250);
}
function taskWords(t) {
  if (!t) return null;
  if (t.rel === 'hide') return t.other && G.R.hid.length ? W.other : W.hide;
  const r = relWords(t);
  return fillPair(W.put, { r: r.en }, { r: r.pt });
}
function sayTask() { const w = taskWords(curTask()); if (w) say(w); }
function later(f, ms) {
  const g = G, id = setTimeout(() => { if (G === g) { g.timers.delete(id); f(); } }, ms);
  G.timers.add(id);
  return id;
}
function stopAll() {
  if (!G) return;
  if (G.drag) endDrag(null);
  G.timers.forEach((id) => clearTimeout(id));
  G.timers.clear();
  clearTimeout(G.hintT);
  hideHand();
  if (E) E.room.getAnimations().forEach((a) => a.cancel());
}

// ---------- the finger ----------
function stagePt(e) { const r = E.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
// The point in room units.
const roomPt = (p) => ({ x: (p.x - G.L.ox) / G.L.u, y: (p.y - G.L.oy) / G.L.u });
function onKitten(p) {
  if (E.kit.hidden) return false;
  const r = E.kit.getBoundingClientRect(), s = E.stage.getBoundingClientRect(), x = p.x + s.left, y = p.y + s.top, sl = Math.max(10, r.width * 0.15);
  return x > r.left - sl && x < r.right + sl && y > r.top - sl && y < r.bottom + sl;
}
function onDown(e) {
  if (!G || !G.L || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary && G.drag) endDrag(null);   // a new touch: the last one's lift got lost
  if (G.drag || G.busy || G.R.done) return;
  hideHand();
  G.hints = 0;
  armHint(13000);
  const p = stagePt(e);
  if (onKitten(p)) {
    e.preventDefault();
    try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
    const at = G.P.spots[G.R.at] || G.P.spots.sill, u = G.L.u, cx = at.x * u + G.L.ox, cy = (at.y - KH * at.s * 0.45) * u + G.L.oy;
    G.drag = { id: e.pointerId, dx: cx - p.x, dy: cy - p.y, sx: p.x, sy: p.y, moved: false, from: G.R.at };
    E.kit.classList.add('wk-up');
    E.kit.className = 'wk-kit wk-up';
    sfx.wkMew(0);
    moveKit(p);
    return;
  }
  // the card says it again; a thing says its name
  const r = E.card.getBoundingClientRect(), s = E.stage.getBoundingClientRect();
  if (!E.card.hidden && p.x + s.left > r.left && p.x + s.left < r.right && p.y + s.top > r.top && p.y + s.top < r.bottom) {
    if (!REDUCED) E.card.animate([{ transform: 'none' }, { transform: 'scale(1.06) rotate(-2deg)' }, { transform: 'none' }], { duration: 320 });
    sfx.tap();
    sayTask();
    return;
  }
  const q = roomPt(p), j = G.P.xs.findIndex((x, k) => Math.abs(q.x - x) < THINGS[G.R.objs[k]].w / 2 && q.y > G.P.F - 24 && q.y < G.P.F + 2);
  if (j >= 0) { sfx.tap(); say(cap1(THINGS[G.R.objs[j]].name)); }
}
const cap1 = (n) => ({ en: cap(n.en), pt: cap(n.pt) });
function moveKit(p) {
  const D = G.drag, u = G.L.u, h = G.kh;
  const x = p.x + D.dx - G.L.ox, y = p.y + D.dy - G.L.oy;
  D.x = x / u;
  D.y = y / u;
  E.kit.style.translate = `${(x - G.kw / 2).toFixed(1)}px ${(y - h * 0.55).toFixed(1)}px`;
}
function onMove(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  const p = stagePt(e);
  if (!D.moved && Math.hypot(p.x - D.sx, p.y - D.sy) > 8) D.moved = true;
  moveKit(p);
}
function onUp(e) {
  const D = G && G.drag;
  if (!D || D.id !== e.pointerId) return;
  if (e.type === 'pointerup') { const p = stagePt(e); if (Math.hypot(p.x - D.sx, p.y - D.sy) > 8) D.moved = true; moveKit(p); }
  endDrag(e.type === 'pointerup' ? e : null);
}
// The place nearest the kitten's middle, if near enough: generous, so a near miss counts.
function spotNear(x, y) {
  let best = null, bd = Infinity;
  Object.entries(G.P.spots).forEach(([id, s]) => {
    const d = Math.hypot(x - s.x, (y - (s.y - KH * s.s * 0.45)) * 1.15);
    if (d < bd) { bd = d; best = id; }
  });
  return bd < 13 ? best : null;
}
// Let go of the kitten: e is the lift, or null for a lost touch (then it goes back where it was).
function endDrag(e) {
  const D = G.drag;
  G.drag = null;
  E.kit.classList.remove('wk-up');
  if (!e || !D.moved) { placeKit(); return; }
  const to = spotNear(D.x, D.y), t = curTask();
  if (!to || !t || (to === G.R.at && (t.rel === 'hide' || !wantOf(t).includes(to)))) { placeKit(); sfx.drop(); return; }
  if (t.rel === 'hide') { hideAt(to); return; }
  const ok = wantOf(t).includes(to);
  G.R.at = to;
  placeKit();
  sfx.wkLand();
  if (ok) { right(t); return; }
  // not there: it sits a moment, then hops back
  G.busy = true;
  G.wrong++;
  later(() => {
    sfx.oops();
    G.R.at = D.from;
    hop();
    placeKit();
    placeGhost();
    G.busy = false;
    if (!REDUCED) E.card.animate([{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.05)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { duration: 420 });
    if (G.wrong === 1) later(sayTask, 400);
    if (G.wrong >= 2) later(demo, 600);
  }, 650);
}
function hop() { if (!REDUCED) E.kit.animate([{ transform: 'none' }, { transform: 'translateY(-18%)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); }
function right(t) {
  G.busy = true;
  G.R.t++;
  const last = G.R.t >= G.R.tasks.length;
  if (last) { G.R.done = true; E.done.won(); }
  save();
  placeGhost();
  const r = E.kit.getBoundingClientRect();
  sparkle(r.left + r.width / 2, r.top + r.height / 2, SPARKS, 9, r.width * 0.8);
  sfx.wkPurr();
  hop();
  const w = relWords(t);
  say({ en: fill(W.yes.en, { r: cap(w.en) }), pt: fill(W.yes.pt, { r: cap(w.pt) }) });
  later(() => { G.busy = false; if (last) finish(); else { drawCard(); showTask(true); } }, 1500);
}
function finish() {
  E.stage.dataset.done = '1';
  E.stage.dataset.task = G.R.t;
  sfx.fanfare();
  confetti(['#FFA552', '#FFD447', '#FF9CC2', '#8EC2FF', '#FFFFFF']);
  E.done.show(G.R.level === 6 ? W.hidden : W.done);
  later(() => say(G.R.level === 6 ? W.hidden : W.done), 500);
}

// ---------- 6+: hiding from the princess, and looking from her side ----------
function hideAt(to) {
  G.R.at = to;
  G.busy = true;
  placeKit();
  sfx.wkLand();
  save();
  const s = G.P.spots[to], thing = s && Number.isInteger(s.j) ? THINGS[G.R.objs[s.j]] : null;
  const hidden = !!thing && thing.open && s.kind === 'front', knows = hidden && G.R.hid.includes(to);
  G.look = { to, hidden: hidden && !knows, knows };
  E.stage.dataset.look = '';
  later(() => { say(W.look); turn(1); }, 700);
  later(() => {
    E.stage.dataset.look = G.look.hidden ? 'hidden' : 'seen';
    if (G.look.hidden) { E.qm.hidden = false; say(W.cant); sfx.wkWonder(); }
    else { ring(); say(G.look.knows ? W.knows : W.can); sfx.wkGiggle(); }
  }, 2000);
  later(() => turn(0), 4300);
  later(lookDone, 4900);
}
// The room turns round to the other side, or back.
function turn(view) {
  if (G.view === view) return;
  const swap = () => { G.view = view; E.qm.hidden = true; E.ring.hidden = true; draw(); };
  if (REDUCED) { swap(); return; }
  const a = E.room.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 260, easing: 'ease-in' });
  sfx.whoosh();
  a.onfinish = () => { if (!G) return; swap(); E.room.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 260, easing: 'ease-out' }); };
}
// From her side, the kitten she can see gets a ring round it (or its tail, in a hiding place she knows).
function ring() {
  const el = E.kit.hidden ? E.tail : E.kit;
  if (el.hidden) return;
  const r = el.getBoundingClientRect(), s = E.room.getBoundingClientRect(), d = Math.max(r.width, r.height) * (el === E.tail ? 1.8 : 1.25);
  Object.assign(E.ring.style, { width: d + 'px', height: d + 'px', left: (r.left - s.left + r.width / 2 - d / 2) + 'px', top: (r.top - s.top + r.height / 2 - d / 2) + 'px' });
  E.ring.hidden = false;
}
// After looking: hidden, and it's a hide well done; seen, and the kitten goes back to the window to try again.
function lookDone() {
  const L = G.look;
  G.look = null;
  G.view = 0;
  E.qm.hidden = E.ring.hidden = true;
  if (!L) return;
  if (L.hidden) {
    G.R.hid.push(L.to);
    G.R.t++;
    const last = G.R.t >= G.R.tasks.length;
    if (last) { G.R.done = true; E.done.won(); }
    save();
    draw();
    hop();
    const r = E.kit.getBoundingClientRect();
    sparkle(r.left + r.width / 2, r.top + r.height / 2, SPARKS, 9, r.width * 0.8);
    sfx.wkPurr();
    later(() => {
      G.busy = false;
      if (last) { finish(); return; }
      G.R.at = 'sill';
      save();
      draw();
      showTask(true);
    }, 1300);
    return;
  }
  G.R.at = 'sill';
  save();
  draw();
  hop();
  G.busy = false;
  later(() => say(W.again), 300);
  G.wrong++;
  if (G.wrong >= 2) later(demo, 2200);
}
// Left in the middle of looking: it ends at once, quietly.
function settleLook() {
  if (!G || !G.look) return;
  const L = G.look;
  G.look = null;
  G.view = 0;
  G.busy = false;
  if (L.hidden) {
    G.R.hid.push(L.to);
    G.R.t++;
    if (G.R.t >= G.R.tasks.length) { G.R.done = true; E.done.won(); }
    else G.R.at = 'sill';
  } else G.R.at = 'sill';
  save();
}

// ---------- hints: a hand carries the kitten to its place ----------
function armHint(ms) {
  if (!G) return;
  clearTimeout(G.hintT);
  G.hintT = setTimeout(() => { if (G && E && !E.screen.hidden) hint(); }, ms);
}
function hint() {
  if (!G || G.busy || G.R.done || G.drag || G.hints >= 3) return;
  G.hints++;
  armHint(15000);
  if (!REDUCED) E.card.animate([{ transform: 'none' }, { transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 500 });
  demo();
}
function demo() {
  const t = curTask();
  if (!t || G.busy || G.drag || !G.L) return;
  const to = t.rel === 'hide' ? Object.keys(G.P.spots).find((id) => id.startsWith('front:') && THINGS[G.R.objs[+id.slice(6)]].open && !G.R.hid.includes(id)) : wantOf(t)[0];
  const s = to && G.P.spots[to];
  if (!s) return;
  const u = G.L.u, from = G.P.spots[G.R.at] || G.P.spots.sill, pt = (q) => [q.x * u + G.L.ox, (q.y - KH * q.s * 0.45) * u + G.L.oy];
  const carry = document.createElement('canvas'), K = kitImage(), h = Math.round(KH * s.s * u), w = Math.round(h * K.aspect);
  fitCanvas(carry, w, h).drawImage(K.cv, 0, 0, w, h);
  showHand({ drag: [pt(from), pt(s)], on: E.stage, carry, size: Math.max(52, Math.min(80, u * 7)) });
}

addGame({
  id: 'where-kitten',
  name: W.name,
  tile: { color: '#FFE6D2', art: TILE },
  css: `
#game-where-kitten .wk-room { position: absolute; left: 0; top: 0; border-radius: 22px; overflow: hidden; box-shadow: var(--shadow); isolation: isolate; transform-origin: 50% 50%; }
#game-where-kitten .wk-room > * { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-where-kitten .wk-bg { z-index: 0; }
#game-where-kitten .wk-pr { z-index: 1; }
#game-where-kitten .z-behind { z-index: 2; }
#game-where-kitten .wk-back { z-index: 3; }
#game-where-kitten .z-in { z-index: 4; }
#game-where-kitten .wk-front { z-index: 5; }
#game-where-kitten .z-top { z-index: 6; }
#game-where-kitten .wk-tail { z-index: 6; }
#game-where-kitten .wk-kit { filter: drop-shadow(0 2px 1.5px rgba(30,41,68,.3)); }
#game-where-kitten .wk-kit.wk-up { z-index: 10; filter: drop-shadow(0 10px 8px rgba(30,41,68,.35)); scale: 1.08; }
#game-where-kitten .wk-ghost { animation: wk-ghost 1.6s ease-in-out infinite; }
@keyframes wk-ghost { 50% { opacity: .55; } }
#game-where-kitten .wk-card { z-index: 8; border-radius: 16px; background: #FFFFFF; box-shadow: 0 0 0 3px ${INK}, 0 6px 0 2px rgba(30,41,68,.15); overflow: hidden; }
#game-where-kitten .wk-card canvas { display: block; }
#game-where-kitten .wk-badge { z-index: 8; border-radius: 50%; background: #FFFFFF; box-shadow: 0 0 0 3px ${INK}; overflow: hidden; }
#game-where-kitten .wk-badge canvas { display: block; }
#game-where-kitten .wk-qm { z-index: 9; font: 800 64px/1 var(--font-display); color: #8E5CE6; left: 50%; top: 18%; translate: -50% 0; text-shadow: 0 3px 0 #fff, 0 -3px 0 #fff, 3px 0 0 #fff, -3px 0 0 #fff;
  animation: wk-bob 1.2s ease-in-out infinite; }
@keyframes wk-bob { 50% { transform: translateY(-8px) rotate(-6deg); } }
#game-where-kitten .wk-ring { z-index: 9; border-radius: 50%; box-shadow: 0 0 0 5px #FFC83D, 0 0 22px 8px rgba(255,200,61,.7); }
#game-where-kitten .tools .size { padding: 4px 8px; }
`,
  sounds: {
    // the kitten picked up: a little mew
    wkMew: (m, t0) => blip(m, t0, { type: 'triangle', f: 900, to: 1300, vol: 0.05, dur: 0.18, rise: 0.03, glide: 0.12 }),
    // set down: a soft pat
    wkLand: (m, t0) => { hiss(m, t0, { filter: 'lowpass', f: 800, vol: 0.07, dur: 0.06 }); blip(m, t0, { f: 260, to: 180, vol: 0.08, dur: 0.08 }); },
    // the right place: a purr and a happy rising note
    wkPurr: (m, t0) => { for (let i = 0; i < 6; i++) hiss(m, t0 + i * 0.07, { filter: 'lowpass', f: 300, vol: 0.05, dur: 0.06 }); [0, 2, 4].forEach((k, i) => bell(m, t0 + 0.1 + i * 0.08, penta(5 + k), 0.06, 0.8)); },
    // the princess wondering where it is
    wkWonder: (m, t0) => blip(m, t0, { type: 'triangle', f: 440, to: 660, vol: 0.06, dur: 0.4, rise: 0.05, glide: 0.35 }),
    // the princess found it: a giggle
    wkGiggle: (m, t0) => { for (let i = 0; i < 5; i++) bubble(m, t0 + i * 0.08, penta(8 - (i % 2) * 2), 0.07); },
  },
  build(el) {
    E = { ...el, things: [] };
    const room = document.createElement('div');
    room.className = 'wk-room';
    el.stage.append(room);
    E.room = room;
    const mk = (tag, cls) => { const x = document.createElement(tag); x.className = cls; room.append(x); return x; };
    E.bg = mk('canvas', 'wk-bg');
    E.pr = mk('canvas', 'wk-pr');
    E.kit = mk('canvas', 'wk-kit');
    E.kit.setAttribute('role', 'img');
    E.ghost = mk('canvas', 'wk-ghost');
    E.tail = mk('canvas', 'wk-tail');
    E.card = mk('div', 'wk-card');
    E.card.setAttribute('role', 'img');
    E.cardCv = document.createElement('canvas');
    E.card.append(E.cardCv);
    E.badge = mk('div', 'wk-badge');
    E.badgeCv = document.createElement('canvas');
    E.badge.append(E.badgeCv);
    E.qm = mk('div', 'wk-qm');
    E.qm.textContent = '?';
    E.qm.hidden = true;
    E.ring = mk('div', 'wk-ring');
    E.ring.hidden = true;
    E.done = donePanel(el.tray, [{ label: W.play, icon: 'reset', primary: true, onClick: () => { if (G) begin(newRound(G.R.level), true); } }]);
    onLang(() => { if (G && !E.screen.hidden) { renderLevels(); E.kit.setAttribute('aria-label', tr(W.kitten)); E.card.setAttribute('aria-label', tr(W.card)); } });
    E.kit.setAttribute('aria-label', tr(W.kitten));
    el.stage.addEventListener('pointerdown', onDown);
    el.stage.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, onUp));
  },
  show() {
    let n = saved.get('level', 4);
    if (![4, 5, 6].includes(n)) n = 4;
    if (!G) {
      const R = validRound(saved.get('round', null), n);
      begin(R || newRound(n), !R);
      return;
    }
    renderLevels();
    layout();
    if (G.R.done) { if (E.done.el.hidden) E.done.show(G.R.level === 6 ? W.hidden : W.done); return; }
    showTask(false);
  },
  hide() {
    if (!G) return;
    stopAll();
    settleLook();
    G.busy = false;
    G.view = 0;
    E.qm.hidden = E.ring.hidden = true;
    save();
  },
  away() { if (G) { if (G.drag) endDrag(null); save(); } },
  layout() {
    if (!G || !E) return;
    if (G.L && G.L.Ws === E.stage.clientWidth && G.L.Hs === E.stage.clientHeight) return;
    if (G.drag) endDrag(null);
    layout();
  },
});
