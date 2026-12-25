// games/teddy-clinic.js: Teddy Clinic. Toys and pets come in one at a time and sit up in the clinic's little bed, each
// showing what's wrong in a thought bubble (a sore paw, a sneeze, the shivers), as the Bakery's customers show their
// orders. She picks the cure from the shelf, tapped or dragged onto the patient: a plaster, a tissue, a blanket, a
// warm drink. When all's well the patient waves and goes home happy. At 4 each has one thing wrong; at 5 two, and
// medicine to give a spoon at a time, counted; at 6+ the patients wait their turn in a waiting room, by their tickets.
// Nothing hurts here: no needles, no blood, nobody gets worse and nobody minds waiting.
const store = gameStore('teddy-clinic');
let G = null;   // the round and what's on the screen, while the game is open
let E = null;   // its elements, made once in build()

/* ---------- what can be wrong, and what makes it better ---------- */
const INKC = '#2A3350';
// The cures on the shelf, in the order they stand there, and the level they come in at.
const CURES = {
  plaster: { lv: 4, name: { en: 'A bandage', pt: 'Um penso' } },
  tissue: { lv: 4, name: { en: 'A tissue', pt: 'Um lenço' } },
  blanket: { lv: 4, name: { en: 'A blanket', pt: 'Uma manta' } },
  mug: { lv: 4, name: { en: 'A warm drink', pt: 'Uma bebida quente' } },
  brush: { lv: 4, name: { en: 'A brush', pt: 'Uma escova' } },
  sling: { lv: 5, name: { en: 'A sling', pt: 'Um apoio para o braço' } },
  coldpack: { lv: 5, name: { en: 'A cold pack', pt: 'Um saco de gelo' } },
  medicine: { lv: 5, name: { en: 'Medicine', pt: 'Xarope' } },
  stethoscope: { lv: 6, name: { en: 'A stethoscope', pt: 'Um estetoscópio' } },
  thermometer: { lv: 6, name: { en: 'A thermometer', pt: 'Um termómetro' } },
};
const CURE_IDS = Object.keys(CURES);
// What's wrong: its cure, what it says, the parts of the patient it uses (two problems at once never share one; its
// warmth is one, as nobody is too cold and too hot at once), and the bit of the patient its picture in the bubble shows:
// [x, y, size] in the patient's 100 x 100.
const PROBS = {
  scrape: { cure: 'plaster', uses: ['pawL'], view: [36, 86, 40], says: { en: 'Ouch! My {paw} is sore.', pt: 'Ai! Dói-me a {paw}.' } },
  sneeze: { cure: 'tissue', uses: ['nose'], view: [50, 0, 44], says: { en: 'Achoo! I keep sneezing.', pt: 'Atchim! Estou sempre a espirrar.' } },
  shiver: { cure: 'blanket', uses: ['body', 'warmth'], view: [50, 52, 100], says: { en: 'Brr! I feel cold.', pt: 'Brr! Tenho frio.' } },
  cough: { cure: 'mug', uses: ['pawR', 'mouth'], view: [58, 4, 48], says: { en: 'Cough, cough! My throat is sore.', pt: 'Cof, cof! Dói-me a garganta.' } },
  tangles: { cure: 'brush', uses: ['top'], view: [50, 30, 52], says: { en: 'My {fur} is all tangled.', pt: 'Tenho o {fur} todo emaranhado.' } },
  sorearm: { cure: 'sling', uses: ['pawR', 'body'], view: [68, 82, 44], says: { en: 'Ouch! My arm hurts.', pt: 'Ai! Dói-me o braço.' } },
  bump: { cure: 'coldpack', uses: ['top'], view: [44, -6, 40], says: { en: 'Ouch! I bumped my head.', pt: 'Ai! Bati com a cabeça.' } },
  tummy: { cure: 'medicine', uses: ['mouth', 'body'], view: [50, 84, 40], says: { en: 'My tummy hurts.', pt: 'Dói-me a barriga.' } },
  heart: { cure: 'stethoscope', uses: ['body'], view: [56, 78, 40], says: { en: 'Can you listen to my heart?', pt: 'Podes ouvir o meu coração?' } },
  hot: { cure: 'thermometer', uses: ['mouth', 'warmth'], view: [50, 0, 52], says: { en: 'I feel too hot.', pt: 'Estou com muito calor.' } },
};
const PROB_IDS = Object.keys(PROBS);
const probsAt = (level) => PROB_IDS.filter((p) => CURES[PROBS[p].cure].lv <= level);
const curesAt = (level) => CURE_IDS.filter((c) => CURES[c].lv <= level);
// The patients: Feelings Friends' friends (their art is in tools/gen/game_feelings_friends.py), with where their eyes
// are. A teddy comes to every round.
const KINDS = {
  teddy: { y: 43 }, puppy: { y: 44 }, bunny: { y: 45 }, bear: { y: 43 }, cat: { y: 45 }, fox: { y: 44 }, unicorn: { y: 45 }, dragon: { y: 43 },
  princess: { y: 48, hand: true },
};
const KIND_IDS = Object.keys(KINDS);
const PAW = { en: 'paw', pt: 'pata' }, HAND = { en: 'hand', pt: 'mão' }, FUR = { en: 'fur', pt: 'pelo' }, HAIR = { en: 'hair', pt: 'cabelo' };
const SPOON_WORDS = { en: ['', 'One', 'Two', 'Three', 'Four', 'Five'], pt: ['', 'Uma', 'Duas', 'Três', 'Quatro', 'Cinco'] };
const SPOONS = { 5: [1, 3], 6: [2, 5] };
const ROUND = 3;   // patients in a round
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_NAMES = { 4: { en: 'One thing to make better', pt: 'Uma coisa para tratar' }, 5: { en: 'Two things, and spoons of medicine', pt: 'Duas coisas e colheres de xarope' },
  6: { en: 'A waiting room: one at a time', pt: 'Uma sala de espera: um de cada vez' } };
const WORDS = {
  hello: { en: 'Hello! Can you help me?', pt: 'Olá! Podes ajudar-me?' },
  spoons: { en: '{n} spoons of medicine.', pt: '{n} colheres de xarope.' },
  spoon: { en: 'One spoon of medicine.', pt: 'Uma colher de xarope.' },
  better: { en: 'All better! Bye-bye!', pt: 'Já estou melhor! Adeus!' },
  next: { en: 'Who\'s next?', pt: 'Quem é o próximo?' },
  done: { en: 'Everyone\'s all better!', pt: 'Já estão todos melhores!' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  ahh: { en: 'Mmm, that\'s better.', pt: 'Hum, assim está melhor.' },
};

/* ---------- a round ----------
   { v: 1, level, list: [{ kind, probs: [problem ids], spoons: how many (for a tummy ache), ticket: its number in the
   waiting room at 6 }], i: the patient now, got: [cured, for each of its problems], given: spoons given so far, phase:
   'call' (at 6: she calls the next from the waiting room), 'cure' or 'done' }. */
const any = (a) => a[(Math.random() * a.length) | 0];
const rand = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);
function makeRound(level) {
  const kinds = ['teddy', ...shuffle(KIND_IDS.filter((k) => k !== 'teddy')).slice(0, ROUND - 1)];
  shuffle(kinds);
  const pool = probsAt(level), per = level === 4 ? 1 : 2, used = [];
  // a tummy ache in every round at 5 and up, for the spoons; the rest different from patient to patient where they can be
  const tummyAt = level >= 5 ? rand(0, ROUND - 1) : -1;
  const list = kinds.map((kind, i) => {
    const probs = [];
    if (i === tummyAt) probs.push('tummy');
    for (let t = 0; t < 60 && probs.length < per; t++) {
      const fresh = pool.filter((p) => !used.includes(p) && p !== 'tummy'), p = any(fresh.length ? fresh : pool.filter((q) => q !== 'tummy'));
      if (!probs.includes(p) && !probs.some((q) => PROBS[q].uses.some((u) => PROBS[p].uses.includes(u)))) probs.push(p);
    }
    probs.forEach((p) => used.push(p));
    return { kind, probs, spoons: probs.includes('tummy') ? rand(...SPOONS[level]) : 0 };
  });
  if (level === 6) { const t = shuffle([1, 2, 3]); list.forEach((p, i) => { p.ticket = i + 1; p.seat = t[i] - 1; }); }
  return { v: 1, level, list, i: 0, got: list[0].probs.map(() => false), given: 0, phase: level === 6 ? 'call' : 'cure' };
}
// A saved round, checked through; anything wrong with it and a new one is made.
function goodRound(R) {
  if (!R || typeof R !== 'object' || R.v !== 1 || ![4, 5, 6].includes(R.level) || !Array.isArray(R.list) || R.list.length !== ROUND) return false;
  const pool = probsAt(R.level), per = R.level === 4 ? 1 : 2;
  const okP = (p) => p && typeof p === 'object' && Object.prototype.hasOwnProperty.call(KINDS, p.kind) && Array.isArray(p.probs) && p.probs.length >= 1 && p.probs.length <= per &&
    p.probs.every((q) => typeof q === 'string' && pool.includes(q)) && new Set(p.probs).size === p.probs.length &&
    (p.probs.includes('tummy') ? Number.isInteger(p.spoons) && p.spoons >= 1 && p.spoons <= 5 : p.spoons === 0) &&
    (R.level !== 6 || (Number.isInteger(p.ticket) && Number.isInteger(p.seat) && p.seat >= 0 && p.seat < ROUND));
  if (!R.list.every(okP)) return false;
  if (R.level === 6 && (new Set(R.list.map((p) => p.seat)).size !== ROUND || !R.list.every((p, i) => p.ticket === i + 1))) return false;
  if (!Number.isInteger(R.i) || R.i < 0 || R.i >= ROUND || !['call', 'cure', 'done'].includes(R.phase)) return false;
  if (R.phase === 'call' && R.level !== 6) return false;
  const p = R.list[R.i];
  if (!Array.isArray(R.got) || R.got.length !== p.probs.length || !R.got.every((g) => typeof g === 'boolean')) return false;
  if (!Number.isInteger(R.given) || R.given < 0 || R.given > (p.spoons || 0)) return false;
  if (R.phase === 'done' && (R.i !== ROUND - 1 || !R.got.every(Boolean))) return false;
  if (R.phase !== 'done' && R.got.every(Boolean)) return false;
  if (R.phase === 'call' && R.got.some(Boolean)) return false;
  return true;
}
const levelNow = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
const save = () => { if (G) store.set('round', G.R); };
const patientNow = () => G.R.list[G.R.i];
// what the patient still needs: a cure for each problem not yet better
const needs = () => patientNow().probs.filter((p, k) => !G.R.got[k]);

/* ---------- drawing a patient: the friend, what's wrong, its face, and the cures it has on ---------- */
const artIn = (game, id) => ((ART_DATA.games && ART_DATA.games[game]) || []).find((a) => a.id === id);
function drawPiece(c, game, id, x, y, w, deg = 0) {
  const a = artIn(game, id);
  if (!a) return;
  const s = w / a.box[0];
  c.save();
  c.translate(x, y);
  if (deg) c.rotate((deg * Math.PI) / 180);
  c.scale(s, s);
  c.translate(-a.box[0] / 2, -a.box[1] / 2);
  drawArt(c, a, a, null, 1.1 / s);
  c.restore();
}
// A face in the art's units, (x, y) between the eyes: poorly (a bit sorry for itself) or happy.
function drawFace(c, x, y, feel) {
  c.save();
  c.lineCap = c.lineJoin = 'round';
  const dot = (cx, cy, rx, ry) => { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  const L = x - 9.5, R = x + 9.5;
  c.fillStyle = '#FF9FB8';
  dot(L - 6, y + 8, 4.2, 2.7);
  dot(R + 6, y + 8, 4.2, 2.7);
  c.strokeStyle = c.fillStyle = INKC;
  if (feel === 'happy') {
    c.lineWidth = 2.3;
    [L, R].forEach((ex) => { c.beginPath(); c.arc(ex, y + 1.6, 3.6, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); });
    c.fillStyle = '#B23A5A';
    c.beginPath(); c.arc(x, y + 9.6, 6, 0, Math.PI); c.closePath(); c.fill();
    c.lineWidth = 1.3; c.stroke();
    c.fillStyle = '#FF8FA8'; dot(x, y + 13, 3, 1.6);
  } else {
    [L, R].forEach((ex) => { c.fillStyle = INKC; dot(ex, y + 1, 2.9, 3.4); c.fillStyle = '#FFFFFF'; dot(ex - 1, y - 0.3, 1.1, 1.1); });
    c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(L - 4, y - 4.6); c.lineTo(L + 2.8, y - 6.6); c.moveTo(R + 4, y - 4.6); c.lineTo(R - 2.8, y - 6.6); c.stroke();
    c.lineWidth = 1.9;
    c.beginPath(); c.arc(x, y + 14.6, 4, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke();
  }
  c.restore();
}
// What's wrong, drawn on the patient (ey: its eyes' height).
function drawMark(c, prob, ey, given, spoons) {
  c.save();
  c.lineCap = c.lineJoin = 'round';
  const stroke = (col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); f(); c.stroke(); };
  const ouch = (x, y, r) => stroke('#FF6F7F', 1.8, () => { [-60, -20, 20, 200, 240].forEach((d) => { const a = (d * Math.PI) / 180; c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4)); }); });
  if (prob === 'scrape') {
    c.fillStyle = '#FF9C9C'; c.beginPath(); c.ellipse(33, 92, 5, 3, -0.3, 0, Math.PI * 2); c.fill();
    stroke('#E8607A', 0.9, () => { c.moveTo(30, 92); c.lineTo(35, 90.6); c.moveTo(31, 93.6); c.lineTo(36, 92.2); });
    ouch(33, 92, 9);
  } else if (prob === 'sneeze') {
    c.fillStyle = '#FF6F7F'; c.beginPath(); c.ellipse(50, ey + 7.2, 3.6, 2.8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#BFE6FF';
    [[60, ey + 6, 1.6], [64, ey + 3, 1.2], [63, ey + 9, 1.3], [67, ey + 6.5, 1]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); });
    stroke('#7FB8E6', 1.2, () => { c.moveTo(57, ey + 3); c.lineTo(61, ey); c.moveTo(57.5, ey + 10.5); c.lineTo(61.5, ey + 12.5); });
  } else if (prob === 'shiver') {
    [[13, 64], [87, 64], [10, 80], [90, 80]].forEach(([x, y]) => stroke('#5BB4F0', 1.8, () => { c.moveTo(x, y); c.lineTo(x + 2, y + 3); c.lineTo(x - 2, y + 6); c.lineTo(x, y + 9); }));
    stroke('#8FD3FF', 1.6, () => { for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; c.moveTo(82 + Math.cos(a) * 5, 24 + Math.sin(a) * 5); c.lineTo(82 - Math.cos(a) * 5, 24 - Math.sin(a) * 5); } });
  } else if (prob === 'cough') {
    c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = '#9AA3B8'; c.lineWidth = 0.9;
    [[61, ey + 13, 2.4], [66, ey + 11, 3], [72.5, ey + 9.5, 3.6]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke(); });
  } else if (prob === 'tangles') {
    stroke('#6B4A30', 1.3, () => { for (let k = 0; k <= 40; k++) { const t = k / 40, x = 38 + t * 24 + Math.sin(t * 31) * 4, y = 27 + Math.cos(t * 23) * 4 + Math.sin(t * 7) * 2; if (k) c.lineTo(x, y); else c.moveTo(x, y); } });
  } else if (prob === 'sorearm') {
    c.fillStyle = '#FFB3C2'; c.beginPath(); c.ellipse(72, 82, 5, 3.6, 0.5, 0, Math.PI * 2); c.fill();
    ouch(72, 82, 8);
  } else if (prob === 'bump') {
    c.fillStyle = '#FFB3C2'; c.strokeStyle = INKC; c.lineWidth = 1.1;
    c.beginPath(); c.arc(41, ey - 10, 4.2, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFD447';
    [[33, ey - 18], [47, ey - 20]].forEach(([x, y]) => { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.2 : 3, a = -Math.PI / 2 + (k * Math.PI) / 5; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 0.6; c.stroke(); });
  } else if (prob === 'tummy') {
    stroke('#7A5BC8', 1.6, () => { for (let k = 0; k <= 30; k++) { const a = k * 0.42, r = 0.4 + k * 0.17; const x = 50 + Math.cos(a) * r, y = 84 + Math.sin(a) * r; if (k) c.lineTo(x, y); else c.moveTo(x, y); } });
  } else if (prob === 'heart') {
    const x = 58, y = 79;
    c.fillStyle = '#FF6F7F'; c.strokeStyle = INKC; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y + 4.5); c.bezierCurveTo(x - 7, y - 0.5, x - 4, y - 6, x, y - 2.5); c.bezierCurveTo(x + 4, y - 6, x + 7, y - 0.5, x, y + 4.5); c.fill(); c.stroke();
    stroke('#FF6F7F', 1.2, () => { c.arc(x, y, 8, -0.6, 0.6); c.moveTo(x - 6.6, y - 4.5); c.arc(x, y, 8, Math.PI - 0.6, Math.PI + 0.6); });
  } else if (prob === 'hot') {
    c.fillStyle = 'rgba(255,80,80,.55)';
    [[34.5, ey + 8], [65.5, ey + 8]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 5.4, 3.4, 0, 0, Math.PI * 2); c.fill(); });
    [42, 50, 58].forEach((x) => stroke('#FF8A33', 1.5, () => { c.moveTo(x, 20); c.quadraticCurveTo(x + 2.5, 17, x, 14); c.quadraticCurveTo(x - 2.5, 11, x, 8); }));
    c.fillStyle = '#9FD8FF'; c.beginPath(); c.moveTo(71, ey - 8); c.quadraticCurveTo(74, ey - 3, 71, ey - 2); c.quadraticCurveTo(68, ey - 3, 71, ey - 8); c.fill();
  }
  c.restore();
}
// The cures that stay on a patient once they're on.
function drawCured(c, prob, ey) {
  if (prob === 'scrape') drawPiece(c, 'teddy-clinic', 'plaster', 33, 91, 17, -10);
  else if (prob === 'shiver') drawPiece(c, 'teddy-clinic', 'shawl', 50, 50, 100);
  else if (prob === 'sorearm') drawPiece(c, 'teddy-clinic', 'sling-on', 50, 50, 100);
  else if (prob === 'cough') drawPiece(c, 'teddy-clinic', 'mug', 70, 84, 20);
  else if (prob === 'bump') drawPiece(c, 'teddy-clinic', 'coldpack', 41, ey - 12, 19, -12);
  else if (prob === 'tangles') {
    c.save(); c.fillStyle = '#FFFFFF'; c.strokeStyle = '#FFD447'; c.lineWidth = 0.8;
    [[40, 26, 2.4], [60, 24, 2], [50, 21, 1.6]].forEach(([x, y, r]) => { c.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? r * 0.35 : r, a = (k * Math.PI) / 4; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); });
    c.restore();
  }
}
// The whole patient, in its 100 x 100: o = { probs, got, feel, given, spoons }.
function drawPatient(c, kind, o) {
  const a = artIn('feelings-friends', 'friend-' + kind), ey = KINDS[kind].y;
  if (a) drawArt(c, a, a, null, 1.25);
  const on = (p, k) => o.got[k];
  o.probs.forEach((p, k) => { if (on(p, k) && (p === 'shiver' || p === 'sorearm')) drawCured(c, p, ey); });
  drawFace(c, 50, ey, o.feel);
  o.probs.forEach((p, k) => { if (!on(p, k)) drawMark(c, p, ey); });
  o.probs.forEach((p, k) => { if (on(p, k) && p !== 'shiver' && p !== 'sorearm') drawCured(c, p, ey); });
}
function paintPatient(cv, kind, o, px) {
  const c = fitCanvas(cv, px, px), s = px / 100;
  c.clearRect(0, 0, px, px);
  c.save();
  c.scale(s, s);
  drawPatient(c, kind, o);
  c.restore();
}
// A cure's picture, in a canvas w px square.
function paintCure(cv, id, w) {
  const c = fitCanvas(cv, w, w);
  c.clearRect(0, 0, w, w);
  drawPiece(c, 'teddy-clinic', id, w / 2, w / 2, w);
}

/* ---------- the tile, the level buttons ---------- */
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <circle cx="30" cy="30" r="15" fill="#D9A066" ${INKLINE}/><circle cx="30" cy="30" r="7" fill="#C98B4E"/>
  <circle cx="90" cy="30" r="15" fill="#D9A066" ${INKLINE}/><circle cx="90" cy="30" r="7" fill="#C98B4E"/>
  <circle cx="60" cy="66" r="44" fill="#D9A066" ${INKLINE}/>
  <ellipse cx="60" cy="84" rx="18" ry="14" fill="#FBEBD2" ${INKLINE}/>
  <ellipse cx="60" cy="76" rx="6" ry="4.5" fill="#5A3520"/><path d="M60 80v6M52 88q8 6 16 0" fill="none" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
  <path d="M38 58q6-7 12 0M70 58q6-7 12 0" fill="none" stroke="#2A3350" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="34" cy="74" rx="7" ry="4.5" fill="#FF9FB8"/><ellipse cx="86" cy="74" rx="7" ry="4.5" fill="#FF9FB8"/>
  <g transform="rotate(-28 78 36)"><rect x="56" y="27" width="44" height="18" rx="9" fill="#F6C48E" ${INKLINE}/><rect x="70" y="29" width="16" height="14" rx="3" fill="#FFF1DC"/>
  <circle cx="62" cy="36" r="1.6" fill="#D99A5E"/><circle cx="94" cy="36" r="1.6" fill="#D99A5E"/></g></svg>`;
function levelIcon(n) {
  const plaster = (x, y, s, d) => `<g transform="rotate(${d} ${x} ${y})"><rect x="${x - 9 * s}" y="${y - 4 * s}" width="${18 * s}" height="${8 * s}" rx="${4 * s}" fill="#F6C48E" stroke="#2A3350" stroke-width="1.6"/><rect x="${x - 3 * s}" y="${y - 3 * s}" width="${6 * s}" height="${6 * s}" rx="1" fill="#FFF1DC"/></g>`;
  const spoon = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.5" fill="#FF8FC0" stroke="#2A3350" stroke-width="1.6"/><path d="M${x} ${y + 6.5}v10" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>`;
  const chair = (x) => `<rect x="${x - 5}" y="17" width="10" height="12" rx="3" fill="#8FC7FF" stroke="#2A3350" stroke-width="1.6"/><rect x="${x - 6}" y="27" width="12" height="5" rx="2" fill="#5BA8E8" stroke="#2A3350" stroke-width="1.6"/>
    <circle cx="${x}" cy="11" r="4.5" fill="#fff" stroke="#2A3350" stroke-width="1.4"/>`;
  const out = n === 4 ? plaster(20, 20, 1.4, -30) : n === 5 ? plaster(13, 14, 1, -30) + spoon(28, 17) : chair(8) + chair(20) + chair(32);
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
}

const CSS = `
#game-teddy-clinic .play-stage { isolation: isolate; }
#game-teddy-clinic .size { padding: 4px 8px; }
#game-teddy-clinic .tc-room { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 26px; box-shadow: 0 0 0 4px #2A3350, 0 12px 26px -16px rgba(30,41,68,.6); }
#game-teddy-clinic .tc-room > * { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-teddy-clinic .tc-pat { transform-origin: 50% 100%; }
#game-teddy-clinic .tc-pat canvas { display: block; }
#game-teddy-clinic .tc-bubble { background: #fff; border: 3px solid #2A3350; border-radius: 34px; box-shadow: 0 8px 18px -10px rgba(30,41,68,.5); }
#game-teddy-clinic .tc-bubble > i { position: absolute; border-radius: 50%; background: #fff; border: 3px solid #2A3350; }
#game-teddy-clinic .tc-pane { position: absolute; display: grid; justify-items: center; align-content: start; gap: 2px; }
#game-teddy-clinic .tc-pane canvas { display: block; border-radius: 18%; background: #F2F8FF; box-shadow: inset 0 0 0 2px #D6E4F5; }
#game-teddy-clinic .tc-marks { display: flex; gap: 3px; align-items: center; justify-content: center; font: 800 16px/1 var(--font-display); color: #2A3350; }
#game-teddy-clinic .tc-marks svg { display: block; }
#game-teddy-clinic .tc-shelf { position: absolute; left: 0; top: 0; border-radius: 22px; background: #E9C38F;
  box-shadow: 0 0 0 4px #2A3350, inset 0 -8px 0 #C98B4E, 0 12px 0 -4px rgba(30,41,68,.15); }
#game-teddy-clinic .tc-cure { position: absolute; left: 0; top: 0; padding: 0; border: 0; border-radius: 22px; background: #FFFDF7; cursor: pointer;
  box-shadow: 0 0 0 3.5px #2A3350, 0 6px 0 0 rgba(30,41,68,.18); touch-action: none; display: grid; place-items: center; }
#game-teddy-clinic .tc-cure canvas { display: block; pointer-events: none; }
#game-teddy-clinic .tc-cure:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
#game-teddy-clinic .tc-cure.out { opacity: .35; }
#game-teddy-clinic .tc-cure.glow { animation: tc-glow 1.1s ease-in-out 3; }
@keyframes tc-glow { 50% { box-shadow: 0 0 0 3.5px #2A3350, 0 0 0 10px #FFC83D, 0 0 26px 12px rgba(255,200,61,.8); } }
#game-teddy-clinic .tc-float { position: fixed; left: 0; top: 0; z-index: 70; pointer-events: none; filter: drop-shadow(0 10px 8px rgba(30,41,68,.35)); }
#game-teddy-clinic .tc-wait { position: absolute; left: 0; top: 0; border-radius: 22px; background: #CDEBE4; box-shadow: 0 0 0 4px #2A3350; }
#game-teddy-clinic .tc-seat { position: absolute; left: 0; top: 0; padding: 0; border: 0; background: none; cursor: pointer; touch-action: manipulation; border-radius: 20px; }
#game-teddy-clinic .tc-seat canvas { display: block; pointer-events: none; }
#game-teddy-clinic .tc-seat:focus-visible { outline: 3px solid var(--accent); }
#game-teddy-clinic .tc-ticket { position: absolute; left: 50%; top: 0; translate: -50% 0; display: grid; place-items: center; gap: 2px; padding: 4px 8px 5px;
  border-radius: 12px; background: #FFFDF7; box-shadow: 0 0 0 3px #2A3350; font: 800 22px/1 var(--font-display); color: #2A3350; pointer-events: none; }
#game-teddy-clinic .tc-ticket i { display: flex; gap: 3px; }
#game-teddy-clinic .tc-ticket b { width: 7px; height: 7px; border-radius: 50%; background: #FF6FA0; }
#game-teddy-clinic .tc-seat.glow .tc-ticket { animation: tc-glow 1.1s ease-in-out 3; }
#game-teddy-clinic .tc-heart { position: absolute; left: 0; top: 0; width: 34px; height: 34px; pointer-events: none; z-index: 20; }
`;

/* ---------- the screen ---------- */
function build(el) {
  E = { ...el, sizes: document.createElement('div') };
  E.sizes.className = 'sizes';
  E.sizes.setAttribute('role', 'radiogroup');
  el.tools.append(E.sizes);
  const mk = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent.append(e); return e; };
  E.wait = mk('div', 'tc-wait', el.stage);
  E.room = mk('div', 'tc-room', el.stage);
  E.bg = mk('canvas', '', E.room);
  E.pat = mk('div', 'tc-pat', E.room);
  E.patCv = mk('canvas', '', E.pat);
  E.front = mk('canvas', '', E.room);   // the bed's cover, over the patient's lap
  E.bubble = mk('div', 'tc-bubble', E.room);
  E.bubble.innerHTML = '<i></i><i></i>';
  E.shelf = mk('div', 'tc-shelf', el.stage);
  E.cures = CURE_IDS.map((id) => {
    const b = mk('button', 'tc-cure', el.stage);
    b.type = 'button';
    b.dataset.cure = id;
    b.append(document.createElement('canvas'));
    b.addEventListener('pointerdown', cureDown);
    // a keyboard's Enter or Space
    b.addEventListener('click', (e) => { if (e.detail === 0) giveCure(id, mid(b)); });
    return { id, el: b, px: 0 };
  });
  E.seats = [0, 1, 2].map((k) => {
    const b = mk('button', 'tc-seat', el.stage);
    b.type = 'button';
    b.dataset.seat = k;
    b.innerHTML = '<canvas></canvas><span class="tc-ticket"><span></span><i></i></span>';
    b.addEventListener('click', () => callSeat(k));
    return { el: b, cv: b.querySelector('canvas'), key: '' };
  });
  E.done = donePanel(el.tray, [{ label: WORDS.again, icon: 'reset', primary: true, onClick: () => { if (G) begin(makeRound(G.R.level), true); } }]);
  addEventListener('pointermove', cureMove);
  ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, cureUp));
  const labels = () => {
    E.cures.forEach((c) => c.el.setAttribute('aria-label', tr(CURES[c.id].name)));
  };
  labels();
  onLang(() => { labels(); if (G && !E.screen.hidden) { renderLevels(); renderSeats(); } });
}
function renderLevels() {
  rankedSizes(E.sizes, LEVELS, G.R.level, (x) => levelIcon(x.n), (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    begin(makeRound(n), true);
  });
}

/* ---------- timers and moving things, all stopped on the way out ---------- */
const timers = new Set(), moving = new Set();
function later(ms, f) {
  const t = setTimeout(() => { timers.delete(t); if (G && E && !E.screen.hidden) f(); }, ms);
  timers.add(t);
}
function anim(el, frames, opts) {
  if (REDUCED || !el) return null;
  try {
    const a = el.animate(frames, opts);
    moving.add(a);
    const off = () => moving.delete(a);
    a.addEventListener('finish', off);
    a.addEventListener('cancel', off);
    return a;
  } catch (e) { return null; }
}
function stopAll() {
  timers.forEach(clearTimeout);
  timers.clear();
  moving.forEach((a) => { try { a.cancel(); } catch (e) { /* gone already */ } });
  moving.clear();
  if (G) clearTimeout(G.hint);
  document.querySelectorAll('#game-teddy-clinic .tc-float, #game-teddy-clinic .tc-heart, #game-teddy-clinic .tc-fly').forEach((e) => e.remove());
  hideHand();
}
const busy = () => !G || performance.now() < G.busy;

/* ---------- a round ---------- */
function begin(R, fresh) {
  stopAll();
  if (G && G.drag) dropDrag();
  G = { R, busy: 0, hint: 0, hints: 0, wrong: 0, drag: null, feel: 'poorly', here: false, leaving: null };
  E.done.hide();
  save();
  if (E.screen.hidden) return;
  renderLevels();
  layout();
  resume(fresh);
}
// Carry on from wherever the round is: a patient coming in, being cured, or the round done.
function resume(fresh) {
  const R = G.R;
  if (R.phase === 'done') {
    G.here = true;
    G.feel = 'happy';
    drawAll();
    mark();
    E.done.show(WORDS.done, false);
    return;
  }
  if (R.phase === 'call') { G.here = false; drawAll(); mark(); later(fresh ? 500 : 200, () => say(WORDS.next)); armHint(); return; }
  // a patient being cured: in the bed already if she'd started, else it comes in
  G.feel = 'poorly';
  if (R.got.some(Boolean) || R.given > 0) { G.here = true; drawAll(); mark(); armHint(); return; }
  arrive();
}
// What's going on, for tests: on the stage, data-level, data-phase (call, arrive, cure, leave, done), data-i,
// data-need (the cures still needed), data-spoons (given/how many, for a tummy ache), data-next (the seat whose
// ticket is next, at 6).
function mark(phase) {
  if (!G) return;
  const s = E.stage.dataset, R = G.R, p = patientNow();
  s.level = R.level;
  s.phase = phase || R.phase;
  s.i = R.i;
  s.kind = (G.leaving || p).kind;
  s.need = R.phase === 'cure' ? [...new Set(needs().map((q) => PROBS[q].cure))].join(',') : '';
  s.spoons = p.spoons ? `${R.given}/${p.spoons}` : '';
  s.next = R.phase === 'call' ? p.seat : '';
}

/* ---------- laying it out: the room (100 x 75 units), the shelf of cures, and at 6 the waiting room ---------- */
const ROOM = { patX: 56, F: 44, base: 70, door: [3, 26, 16, 42] };
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 80 || H < 80) return;
  if (G.drag) dropDrag();
  moving.forEach((a) => { try { a.finish(); } catch (e) { /* gone */ } });
  const R = G.R, cures = curesAt(R.level), n = cures.length, six = R.level === 6, wide = W > H * 1.1;
  const pad = Math.round(Math.max(10, Math.min(20, W * 0.02))), gap = Math.round(Math.max(10, Math.min(16, W * 0.016)));
  let room, shelf, wait = null, cols, rows, cell;
  if (wide) {
    cols = n > 5 ? 2 : 1;
    rows = Math.ceil(n / cols);
    cell = Math.floor(Math.max(64, Math.min(124, (H - 2 * pad - 2 * gap - (rows - 1) * gap) / rows)));
    const shW = cols * cell + (cols + 1) * gap, waitW = six ? Math.round(Math.max(120, Math.min(170, W * 0.14))) : 0;
    const rw = Math.min(W - shW - waitW - (six ? 4 : 3) * pad, (H - 2 * pad) * 4 / 3), total = waitW + (six ? pad : 0) + rw + pad + shW;
    const x0 = (W - total) / 2;
    if (six) wait = { x: x0, y: (H - (rw * 0.75)) / 2, w: waitW, h: rw * 0.75 };
    room = { x: x0 + (six ? waitW + pad : 0), y: (H - rw * 0.75) / 2, w: rw, h: rw * 0.75 };
    const shH = rows * cell + (rows + 1) * gap;
    shelf = { x: room.x + rw + pad, y: (H - shH) / 2, w: shW, h: shH };
  } else {
    cols = Math.min(n, 5);
    rows = Math.ceil(n / cols);
    cell = Math.floor(Math.max(64, Math.min(124, (W - 2 * pad - (cols + 1) * gap) / cols)));
    const shH = rows * cell + (rows + 1) * gap, waitH = six ? Math.round(Math.max(120, Math.min(170, H * 0.16))) : 0;
    const rw = Math.min(W - 2 * pad, (H - shH - waitH - (six ? 4 : 3) * pad) * 4 / 3), total = waitH + (six ? pad : 0) + rw * 0.75 + pad + shH;
    const y0 = Math.max(pad, (H - total) / 2);
    if (six) wait = { x: (W - rw) / 2, y: y0, w: rw, h: waitH };
    room = { x: (W - rw) / 2, y: y0 + (six ? waitH + pad : 0), w: rw, h: rw * 0.75 };
    const shW = cols * cell + (cols + 1) * gap;
    shelf = { x: (W - shW) / 2, y: room.y + room.h + pad, w: shW, h: shH };
  }
  G.room = room;
  G.u = room.w / 100;
  G.wait = wait;
  Object.assign(E.room.style, { width: room.w + 'px', height: room.h + 'px', transform: `translate(${room.x}px, ${room.y}px)` });
  Object.assign(E.shelf.style, { width: shelf.w + 'px', height: shelf.h + 'px', transform: `translate(${shelf.x}px, ${shelf.y}px)` });
  E.cures.forEach((c) => {
    const k = cures.indexOf(c.id);
    c.el.hidden = k < 0;
    if (k < 0) return;
    const col = wide ? k % cols : k % cols, row = Math.floor(k / cols);
    const x = shelf.x + gap + col * (cell + gap), y = shelf.y + gap + row * (cell + gap);
    Object.assign(c.el.style, { width: cell + 'px', height: cell + 'px', transform: `translate(${x}px, ${y}px)` });
    c.at = [x + cell / 2, y + cell / 2];
    const px = Math.round(cell * 0.8);
    if (c.px !== px) { paintCure(c.el.firstChild, c.id, px); c.px = px; }
  });
  E.wait.hidden = !six;
  if (six) Object.assign(E.wait.style, { width: wait.w + 'px', height: wait.h + 'px', transform: `translate(${wait.x}px, ${wait.y}px)` });
  drawRoom();
  drawAll();
}
function drawRoom() {
  const u = G.u, w = G.room.w, h = G.room.h, c = fitCanvas(E.bg, w, h);
  c.clearRect(0, 0, w, h);
  c.save();
  c.scale(u, u);
  c.lineJoin = c.lineCap = 'round';
  const ink = (lw = 0.6) => { c.strokeStyle = INKC; c.lineWidth = lw; c.stroke(); };
  const rr = (x, y, rw, rh, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, rw, rh, r); else c.rect(x, y, rw, rh); };
  // the wall, a stripe, the floor
  c.fillStyle = '#E4F5EF'; c.fillRect(0, 0, 100, 75);
  c.fillStyle = '#CDEBE4'; c.fillRect(0, 44, 100, 18);
  c.fillStyle = '#B9E0D6'; c.fillRect(0, 44, 100, 1.2);
  c.fillStyle = '#F3DDB8'; c.fillRect(0, 62, 100, 13);
  c.strokeStyle = '#E2C596'; c.lineWidth = 0.5;
  for (let x = 6; x < 100; x += 14) { c.beginPath(); c.moveTo(x, 62); c.lineTo(x - 3, 75); c.stroke(); }
  c.fillStyle = '#E2C596'; c.fillRect(0, 62, 100, 0.8);
  // the door, round topped, with a heart window
  const [dx, dy, dw, dh] = ROOM.door;
  c.fillStyle = '#FFB26B';
  c.beginPath(); c.moveTo(dx, dy + dh); c.lineTo(dx, dy + dw / 2); c.arc(dx + dw / 2, dy + dw / 2, dw / 2, Math.PI, 0); c.lineTo(dx + dw, dy + dh); c.closePath(); c.fill(); ink(0.7);
  c.fillStyle = '#FFE9C7'; c.beginPath(); c.arc(dx + dw / 2, dy + dw / 2 + 2, 3.6, 0, Math.PI * 2); c.fill(); ink(0.5);
  c.fillStyle = '#FF6FA0'; c.beginPath(); const hx = dx + dw / 2, hy = dy + dw / 2 + 2.8;
  c.moveTo(hx, hy + 1.6); c.bezierCurveTo(hx - 2.6, hy - 0.2, hx - 1.5, hy - 2.4, hx, hy - 1); c.bezierCurveTo(hx + 1.5, hy - 2.4, hx + 2.6, hy - 0.2, hx, hy + 1.6); c.fill();
  c.fillStyle = '#FFD447'; c.beginPath(); c.arc(dx + dw - 3, dy + dh * 0.62, 1.2, 0, Math.PI * 2); c.fill(); ink(0.4);
  // the window, with a sunny sky and a cloud
  rr(24, 7, 18, 16, 2); c.fillStyle = '#FFFFFF'; c.fill(); ink(0.7);
  rr(25.4, 8.4, 15.2, 13.2, 1.2); c.fillStyle = '#BFE6FF'; c.fill();
  c.fillStyle = '#FFFFFF'; [[30, 15, 2.6], [33, 14, 3], [36, 15.4, 2.2]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = '#FFFFFF'; c.fillRect(32.6, 8.4, 0.8, 13.2); c.fillRect(25.4, 14.6, 15.2, 0.8);
  // a little poster: a heart with a smile
  rr(86, 46, 10, 12, 1.4); c.fillStyle = '#FFFDF7'; c.fill(); ink(0.6);
  c.fillStyle = '#FF8FB1'; c.beginPath(); c.moveTo(91, 55.4); c.bezierCurveTo(86.6, 52.4, 88.4, 48.2, 91, 50.2); c.bezierCurveTo(93.6, 48.2, 95.4, 52.4, 91, 55.4); c.fill();
  // the bed's headboard and pillow, behind the patient
  const bx = ROOM.patX;
  rr(bx - 25, 34, 50, 40, 8); c.fillStyle = '#8FC7FF'; c.fill(); ink(0.8);
  rr(bx - 21, 38, 42, 30, 6); c.fillStyle = '#A9D4FA'; c.fill();
  c.fillStyle = '#5BA8E8'; c.beginPath(); c.arc(bx, 44, 2.4, 0, Math.PI * 2); c.fill();
  rr(bx - 19, 52, 38, 14, 6); c.fillStyle = '#FFFFFF'; c.fill(); ink(0.6);
  c.restore();
  // the cover over the patient's lap, in front
  const f = fitCanvas(E.front, w, h);
  f.clearRect(0, 0, w, h);
  f.save();
  f.scale(u, u);
  f.lineJoin = 'round';
  f.beginPath(); if (f.roundRect) f.roundRect(bx - 29, ROOM.base - 1.5, 58, 14, 4); else f.rect(bx - 29, ROOM.base - 1.5, 58, 14);
  f.fillStyle = '#FFB3D0'; f.fill(); f.strokeStyle = INKC; f.lineWidth = 0.8; f.stroke();
  f.fillStyle = '#FFFFFF'; f.fillRect(bx - 29, ROOM.base + 2, 58, 1.6);
  [-18, -6, 6, 18].forEach((dx2) => { f.fillStyle = '#FF8FB1'; f.beginPath(); f.arc(bx + dx2, ROOM.base + 7, 1.4, 0, Math.PI * 2); f.fill(); });
  f.restore();
}
// The patient in the bed (or not), its thought bubble, and at 6 the waiting room.
function drawAll() {
  if (!G || !G.room) return;
  const u = G.u, R = G.R, F = ROOM.F, px = Math.round(F * u), p = G.leaving || (R.phase === 'done' ? { ...patientNow(), got: patientNow().probs.map(() => true) } : { ...patientNow(), got: R.got });
  E.pat.hidden = !G.here && !G.leaving;
  if (!E.pat.hidden) {
    paintPatient(E.patCv, p.kind, { probs: p.probs, got: p.got, feel: G.feel }, px);
    E.pat.style.transform = `translate(${(ROOM.patX - F / 2) * u}px, ${(ROOM.base - F) * u}px)`;
    E.pat.dataset.kind = p.kind;
  }
  drawBubble();
  renderSeats();
}
// The thought bubble: a picture of each thing that's wrong, with a heart under it that fills once it's better; for
// medicine, a spoon for each spoonful to give, filled as she gives them (and at 6 the number too).
function drawBubble() {
  const R = G.R, p = patientNow(), u = G.u, show = G.here && !G.leaving && R.phase === 'cure';
  E.bubble.hidden = !show;
  E.bubble.querySelectorAll('.tc-pane').forEach((e) => e.remove());
  if (!show) return;
  const n = p.probs.length, pane = 17, gap = 3, bw = n * pane + (n - 1) * gap + 6, bh = pane + 10, x = 97 - bw, y = 2;
  Object.assign(E.bubble.style, { width: bw * u + 'px', height: bh * u + 'px', transform: `translate(${x * u}px, ${y * u}px)` });
  p.probs.forEach((q, k) => {
    const d = document.createElement('div');
    d.className = 'tc-pane';
    d.dataset.prob = q;
    d.dataset.got = R.got[k];
    Object.assign(d.style, { left: (3 + k * (pane + gap)) * u - 3 + 'px', top: 2 * u - 3 + 'px', width: pane * u + 'px' });
    const cv = document.createElement('canvas'), s = Math.round(pane * u), c = fitCanvas(cv, s, s), [vx, vy0, vs] = PROBS[q].view, vy = vy0 + (vy0 < 20 ? KINDS[p.kind].y : 0);
    c.clearRect(0, 0, s, s);
    c.save();
    c.beginPath(); c.rect(0, 0, s, s); c.clip();
    c.scale(s / vs, s / vs);
    c.translate(-(vx - vs / 2), -(vy - vs / 2));
    drawPatient(c, p.kind, { probs: [q], got: [R.got[k]], feel: R.got[k] ? 'happy' : 'poorly' });
    c.restore();
    d.append(cv);
    const marks = document.createElement('div');
    marks.className = 'tc-marks';
    const hs = Math.round(Math.max(18, Math.min(34, 4.6 * u)));
    const heart = (full) => `<svg viewBox="0 0 40 40" width="${hs}" height="${hs}"><path d="${heartD(20, 20, 15)}" fill="${full ? '#FF6FA0' : '#fff'}" stroke="#2A3350" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
    if (q === 'tummy') {
      const sp = (full) => `<svg viewBox="0 0 24 40" width="${hs * 0.6}" height="${hs}"><ellipse cx="12" cy="12" rx="8" ry="10" fill="${full ? '#FF8FC0' : '#fff'}" stroke="#2A3350" stroke-width="3"/><path d="M12 22v14" stroke="#2A3350" stroke-width="4" stroke-linecap="round"/></svg>`;
      const given = R.got[k] ? p.spoons : R.given;
      marks.innerHTML = (R.level === 6 ? `<span style="font-size:${hs}px">${p.spoons}</span>` : '') + Array.from({ length: p.spoons }, (_, j) => sp(j < given)).join('');
      marks.dataset.spoons = p.spoons;
    } else marks.innerHTML = heart(R.got[k]);
    d.append(marks);
    E.bubble.append(d);
  });
  // the little thought circles, down towards the patient's head
  const [a, b] = E.bubble.querySelectorAll('i'), hx = (ROOM.patX + 8 - x) * u, hy = (ROOM.base - ROOM.F * 0.8 - y) * u;
  [[a, 1.8 * u, 0.35], [b, 1.2 * u, 0.7]].forEach(([el, r, t]) => {
    const cx = bw * u * 0.25 + (hx - bw * u * 0.25) * t, cy = bh * u + (hy - bh * u) * t;
    Object.assign(el.style, { width: r * 2 + 'px', height: r * 2 + 'px', left: cx - r - 3 + 'px', top: cy - r - 3 + 'px' });
  });
}
// The waiting room at 6: those still waiting, each with its ticket.
function renderSeats() {
  const R = G.R, six = R.level === 6 && G.wait;
  E.seats.forEach((s, k) => {
    const idx = six ? R.list.findIndex((p) => p.seat === k) : -1, p = R.list[idx];
    const waiting = idx >= 0 && (idx > R.i || (idx === R.i && R.phase === 'call'));
    s.el.hidden = !waiting;
    if (!waiting) return;
    s.el.getAnimations().forEach((a) => a.cancel());  // the last one called from this seat faded away
    const W2 = G.wait, wide = W2.h > W2.w, cw = wide ? W2.w : W2.w / 3, ch = wide ? W2.h / 3 : W2.h;
    const size = Math.round(Math.max(60, Math.min(cw * 0.86, ch * 0.92))), x = W2.x + (wide ? 0 : k * cw) + (cw - size) / 2, y = W2.y + (wide ? k * ch : 0) + (ch - size) / 2;
    Object.assign(s.el.style, { width: size + 'px', height: size + 'px', transform: `translate(${x}px, ${y}px)` });
    s.el.dataset.ticket = p.ticket;
    s.el.dataset.kind = p.kind;
    s.el.setAttribute('aria-label', String(p.ticket));
    const key = p.kind + size;
    if (s.key !== key) {
      const ps = Math.round(size * 0.78);
      paintPatient(s.cv, p.kind, { probs: [], got: [], feel: 'poorly' }, ps);
      s.cv.style.margin = `${size - ps}px auto 0`;
      s.key = key;
    }
    const t = s.el.querySelector('.tc-ticket');
    t.querySelector('span').textContent = p.ticket;
    t.querySelector('i').innerHTML = '<b></b>'.repeat(p.ticket);
    t.style.fontSize = Math.round(size * 0.2) + 'px';
  });
}

/* ---------- patients come and go ---------- */
function arrive() {
  const u = G.u;
  G.here = true;
  G.feel = 'poorly';
  G.wrong = 0;
  drawAll();
  E.bubble.hidden = true;
  mark('arrive');
  G.busy = performance.now() + 1500;
  // in through the door, hop, hop, and into the bed
  const end = E.pat.style.transform, door = `translate(${(ROOM.door[0] + ROOM.door[2] / 2 - ROOM.F * 0.3) * u}px, ${(ROOM.base - ROOM.F * 0.75) * u}px) scale(.6)`;
  const midT = `translate(${(30 - ROOM.F / 2) * u}px, ${(ROOM.base - ROOM.F - 8) * u}px) scale(.85)`;
  anim(E.pat, [{ transform: door, opacity: 0 }, { transform: door, opacity: 1, offset: 0.15 }, { transform: midT, offset: 0.55 }, { transform: end }], { duration: 1100, easing: 'ease-in-out' });
  sfx.tcHop();
  later(550, () => sfx.tcHop());
  later(1150, () => {
    drawBubble();
    anim(E.bubble, [{ transform: `${E.bubble.style.transform} scale(.2)`, opacity: 0 }, { transform: `${E.bubble.style.transform} scale(1.06)`, opacity: 1, offset: 0.7 }, { transform: E.bubble.style.transform }], { duration: 420, easing: 'ease-out' });
    sfx.pop(3);
    mark();
    G.busy = 0;
    sayProblems(true);
    armHint();
  });
}
// The patient says hello and what's wrong (and how many spoons).
function sayProblems(hello) {
  const p = patientNow(), left = needs(), hand = KINDS[p.kind].hand;
  const parts = left.map((q) => {
    const w = PROBS[q].says, v = { paw: hand ? HAND : PAW, fur: hand ? HAIR : FUR };
    let en = tr(w.en, { paw: v.paw.en, fur: v.fur.en }), pt = tr(w.pt, { paw: v.paw.pt, fur: v.fur.pt });
    if (q === 'tummy' && p.spoons) {
      const n = p.spoons - G.R.given, sw = n === 1 ? WORDS.spoon : WORDS.spoons;
      en += ' ' + tr(sw.en, { n: SPOON_WORDS.en[n] }); pt += ' ' + tr(sw.pt, { n: SPOON_WORDS.pt[n] });
    }
    return { en, pt };
  });
  if (hello) parts.unshift(WORDS.hello);
  say({ en: parts.map((x) => x.en).join(' '), pt: parts.map((x) => x.pt).join(' ') });
}
// At 6: she taps a patient in the waiting room. The one with the next ticket comes in; another just shows its ticket.
function callSeat(k) {
  if (!G || G.R.phase !== 'call' || busy()) return;
  poke();
  const R = G.R, p = patientNow(), s = E.seats[k];
  if (p.seat !== k) {
    sfx.oops();
    anim(s.el, [0, -6, 6, -3, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 420, easing: 'ease-in-out' });
    if (++G.wrong >= 2) { const e = E.seats[p.seat].el; e.classList.remove('glow'); void e.offsetWidth; e.classList.add('glow'); later(3400, () => e.classList.remove('glow')); }
    return;
  }
  R.phase = 'cure';
  save();
  mark('arrive');
  sfx.pick(p.ticket + 2);
  anim(s.el, [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.6' }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
  later(300, () => { s.el.hidden = true; arrive(); });
  G.busy = performance.now() + 2000;
}

/* ---------- giving a cure ---------- */
// A finger on a cure on the shelf: a tap gives it, a drag carries it to the patient.
function cureDown(e) {
  if (!G || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (G.drag && e.isPrimary) dropDrag();
  if (G.drag || G.R.phase !== 'cure' || busy() || !G.here) return;
  const b = e.currentTarget;
  e.preventDefault();
  try { b.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  poke();
  G.drag = { id: e.pointerId, cure: b.dataset.cure, btn: b, x0: e.clientX, y0: e.clientY, moved: false, fl: null };
  sfx.lift();
}
function cureMove(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 10) {
    d.moved = true;
    const size = Math.round(d.btn.offsetWidth * 0.95), fl = document.createElement('canvas');
    fl.className = 'tc-float';
    paintCure(fl, d.cure, size);
    E.screen.append(fl);
    d.fl = fl;
    d.size = size;
    d.btn.classList.add('out');
  }
  if (d.fl) d.fl.style.transform = `translate(${e.clientX - d.size / 2}px, ${e.clientY - d.size * 0.6}px)`;
}
function cureUp(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  G.drag = null;
  d.btn.classList.remove('out');
  if (e.type !== 'pointerup') { flyBack(d); return; }
  if (!d.moved) { if (d.fl) d.fl.remove(); giveCure(d.cure, mid(d.btn)); return; }
  // dropped: on the patient (or near it) it's given; anywhere else it goes back
  const r = E.pat.getBoundingClientRect(), slack = r.width * 0.25;
  const on = !E.pat.hidden && e.clientX > r.left - slack && e.clientX < r.right + slack && e.clientY > r.top - slack && e.clientY < r.bottom + slack;
  const at = [e.clientX, e.clientY - d.size * 0.1];
  d.fl.remove();
  if (on) giveCure(d.cure, at);
  else { sfx.drop(); flyBack({ ...d, fl: null }, at); }
}
// Let go of a drag whose finger was lost (a turn, the iPad put away, a new touch): the cure goes back to its place.
function dropDrag() {
  const d = G && G.drag;
  if (!d) return;
  G.drag = null;
  d.btn.classList.remove('out');
  if (d.fl) d.fl.remove();
}
function flyBack(d, from) {
  if (d.fl) d.fl.remove();
  if (!from) return;
  const size = d.size || 80, fl = document.createElement('canvas');
  fl.className = 'tc-float tc-fly';
  paintCure(fl, d.cure, size);
  E.screen.append(fl);
  const [tx, ty] = mid(d.btn);
  const a = anim(fl, [{ transform: `translate(${from[0] - size / 2}px, ${from[1] - size / 2}px)` }, { transform: `translate(${tx - size / 2}px, ${ty - size / 2}px) scale(.8)` }], { duration: 280, easing: 'ease-in', fill: 'forwards' });
  if (a) a.addEventListener('finish', () => fl.remove()); else fl.remove();
  later(320, () => fl.remove());
}
// Where on the patient a cure goes, in the room's units.
function spotOf(prob) {
  const ey = KINDS[patientNow().kind].y, F = ROOM.F, x0 = ROOM.patX - F / 2, y0 = ROOM.base - F;
  const at = { scrape: [33, 91], sneeze: [50, ey + 7], shiver: [50, 74], cough: [62, ey + 12], tangles: [50, 26], sorearm: [72, 84], bump: [41, ey - 11], tummy: [50, ey + 12], heart: [58, 79], hot: [50, ey + 12] }[prob];
  return [x0 + (at[0] * F) / 100, y0 + (at[1] * F) / 100];
}
function giveCure(id, from) {
  if (!G || G.R.phase !== 'cure' || busy() || !G.here) return;
  poke();
  const R = G.R, p = patientNow(), k = p.probs.findIndex((q, j) => !R.got[j] && PROBS[q].cure === id);
  const btn = E.cures.find((c) => c.id === id).el, b = E.room.getBoundingClientRect(), u = G.u;
  if (k < 0) {
    // not what this patient needs: a little shake of the head, and the cure goes back
    sfx.oops();
    anim(E.pat, [0, -3, 3, -2, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 600, easing: 'ease-in-out' });
    anim(btn, [0, -8, 7, -4, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 420, easing: 'ease-in-out' });
    if (++G.wrong >= 2) glowCure(PROBS[needs()[0]].cure);
    return;
  }
  const q = p.probs[k], spoon = q === 'tummy';
  G.wrong = 0;
  if (spoon) R.given++;
  const done = !spoon || R.given >= p.spoons;
  if (done) R.got[k] = true;
  const all = R.got.every(Boolean);
  // all better: the round moves on at once, saved, while this patient says goodbye
  if (all) {
    G.leaving = { kind: p.kind, probs: p.probs, got: R.got.slice() };
    if (R.i === ROUND - 1) { R.phase = 'done'; E.done.won(); }
    else { R.i++; R.got = patientNow().probs.map(() => false); R.given = 0; R.phase = R.level === 6 ? 'call' : 'cure'; }
  }
  save();
  mark(all ? 'leave' : 'cure');
  G.busy = performance.now() + (spoon && !done ? 700 : 1100);
  // the cure flies from the shelf (or the finger) to where it goes
  const [sx, sy] = spotOf(q), size = Math.round(Math.max(50, 15 * u)), fl = document.createElement('canvas');
  fl.className = 'tc-float tc-fly';
  if (spoon) drawSpoonInto(fl, size); else paintCure(fl, id, size);
  E.screen.append(fl);
  const to = `translate(${b.left + sx * u - size / 2}px, ${b.top + sy * u - size / 2}px)`;
  const motion = { brush: [{ transform: `${to} rotate(-20deg)` }, { transform: `${to} translateX(${size * 0.3}px) rotate(15deg)` }, { transform: `${to} translateX(-${size * 0.3}px) rotate(-15deg)` }, { transform: `${to} rotate(0deg)` }],
    tissue: [{ transform: `${to}` }, { transform: `${to} translateY(-${size * 0.1}px) scale(1.1)` }, { transform: `${to}` }],
    stethoscope: [{ transform: `${to}` }, { transform: `${to} scale(1.1)` }, { transform: `${to}` }, { transform: `${to} scale(1.1)` }, { transform: `${to}` }],
    thermometer: [{ transform: `${to} rotate(-60deg)` }, { transform: `${to} rotate(-60deg)` }] }[spoon ? '' : id];
  fl.style.transform = to;
  const a = anim(fl, [{ transform: `translate(${from[0] - size / 2}px, ${from[1] - size / 2}px) scale(1.1)` }, { transform: `${to} scale(1.05)`, offset: 0.85 }, { transform: to }], { duration: 480, easing: 'ease-in-out' });
  const after = () => {
    if (motion) anim(fl, motion, { duration: 700, easing: 'ease-in-out' });
    later(motion ? 700 : 120, () => fl.remove());
  };
  if (a) a.addEventListener('finish', after); else after();
  later(1400, () => fl.remove());
  later(480, () => {
    soundOf(id);
    if (spoon) {
      say({ en: SPOON_WORDS.en[R.given] || String(R.given), pt: SPOON_WORDS.pt[R.given] || String(R.given) });
      sparkle(b.left + sx * u, b.top + sy * u, ['#FF8FC0', '#FFFFFF'], 4, 24);
    }
    if (id === 'stethoscope') hearts(1, 2);
  });
  later(spoon && !done ? 520 : motion ? 1100 : 600, () => {
    if (!all) drawAll();
    if (done) {
      sparkle(b.left + sx * u, b.top + sy * u, SPARKS, 8, 50);
      anim(E.pat, [{ scale: '1 1' }, { scale: '1.04 .96' }, { scale: '1 1' }], { duration: 300, easing: 'ease-out' });
    }
    if (!all) { if (done) { sfx.pick(5); if (!spoon) say(WORDS.ahh); } return; }
    better();
  });
}
function drawSpoonInto(cv, size) {
  const c = fitCanvas(cv, size, size);
  c.clearRect(0, 0, size, size);
  drawPiece(c, 'teddy-clinic', 'spoon', size / 2, size / 2, size, -30);
}
function soundOf(id) {
  const s = { plaster: 'tcStick', tissue: 'tcSneeze', blanket: 'swish', mug: 'tcSip', brush: 'tcBrush', sling: 'swish', coldpack: 'tcCool', medicine: 'tcSip', stethoscope: 'tcBeat', thermometer: 'tcCool' }[id];
  if (s && sfx[s]) sfx[s]();
}
function glowCure(id) {
  const c = E.cures.find((x) => x.id === id);
  if (!c) return;
  c.el.classList.remove('glow');
  void c.el.offsetWidth;
  c.el.classList.add('glow');
  later(3400, () => c.el.classList.remove('glow'));
}
// All better: a happy face, hearts, a wave, and home through the door; then the next patient.
function better() {
  const R = G.R;
  G.feel = 'happy';
  G.leaving.got = G.leaving.got.map(() => true);
  drawAll();
  E.bubble.hidden = true;
  sfx.chime();
  hearts(4, 0);
  say(WORDS.better);
  anim(E.pat, [{ translate: '0 0' }, { translate: '0 -5%' }, { translate: '0 0' }, { translate: '0 -3%' }, { translate: '0 0' }], { duration: 700, easing: 'ease-out' });
  G.busy = performance.now() + 60000;
  // the last patient of the round stays for the party
  if (R.phase === 'done') { later(1900, () => { G.leaving = null; G.here = true; celebrate(); }); return; }
  later(1900, () => {
    // out through the door
    const u = G.u, door = `translate(${(ROOM.door[0] + ROOM.door[2] / 2 - ROOM.F * 0.3) * u}px, ${(ROOM.base - ROOM.F * 0.75) * u}px) scale(.6)`;
    anim(E.pat, [{ transform: E.pat.style.transform, opacity: 1 }, { transform: `translate(${(30 - ROOM.F / 2) * u}px, ${(ROOM.base - ROOM.F - 8) * u}px) scale(.85)`, offset: 0.45 }, { transform: door, opacity: 1, offset: 0.85 }, { transform: door, opacity: 0 }],
      { duration: 1000, easing: 'ease-in-out', fill: 'forwards' });
    sfx.tcHop();
  });
  later(2950, () => {
    E.pat.getAnimations().forEach((a) => a.cancel());
    G.leaving = null;
    next();
  });
}
// The next patient: called from the waiting room at 6, else in through the door.
function next() {
  const R = G.R;
  G.here = false;
  G.busy = 0;
  drawAll();
  if (R.phase === 'call') { mark(); say(WORDS.next); armHint(); } else arrive();
}
function celebrate() {
  if (!G || G.R.phase !== 'done') return;
  G.feel = 'happy';
  G.busy = 0;
  drawAll();
  mark();
  sfx.fanfare();
  confetti(['#FF8FB1', '#8FC7FF', '#FFD447', '#9BE3C1', '#D2B7F8']);
  E.done.show(WORDS.done);
  later(400, () => say(WORDS.done));
}
// Hearts float up from the patient.
function hearts(n, delay) {
  const u = G.u;
  for (let k = 0; k < n; k++) {
    const el = document.createElement('div');
    el.className = 'tc-heart';
    el.innerHTML = `<svg viewBox="0 0 40 40"><path d="${heartD(20, 20, 16)}" fill="${['#FF6FA0', '#FF8FB1', '#FF4F9A', '#FFB3D0'][k % 4]}" ${INKLINE}/></svg>`;
    const x = (ROOM.patX + (k - (n - 1) / 2) * 7) * u - 17, y = (ROOM.base - ROOM.F * 0.9) * u;
    el.style.transform = `translate(${x}px, ${y}px)`;
    el.style.opacity = '0';
    E.room.append(el);
    const a = anim(el, [{ transform: `translate(${x}px, ${y + 30}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(${x + (k % 2 ? 10 : -10)}px, ${y - 60}px) scale(.9)`, opacity: 0 }],
      { duration: 1500, delay: delay + k * 140, easing: 'ease-out' });
    if (a) a.addEventListener('finish', () => el.remove()); else el.remove();
    later(1700 + delay + k * 140, () => el.remove());
  }
}

/* ---------- showing her how ---------- */
function armHint() {
  if (!G) return;
  clearTimeout(G.hint);
  if (G.hints >= 3 || !['call', 'cure'].includes(G.R.phase)) return;
  G.hint = setTimeout(() => {
    if (!G || E.screen.hidden || busy() || G.drag) { armHint(); return; }
    G.hints++;
    if (G.R.phase === 'call') showHand({ tap: E.seats[patientNow().seat].el });
    else if (G.here) {
      // the hand carries the cure from the shelf to the patient
      const id = PROBS[needs()[0]].cure, c = E.cures.find((x) => x.id === id), carry = document.createElement('canvas');
      paintCure(carry, id, 70);
      showHand({ drag: [c.el, E.pat], carry });
    }
    armHint();
  }, 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

addGame({
  id: 'teddy-clinic',
  name: { en: 'Teddy Clinic', pt: 'Clínica dos Peluches' },
  tile: { color: '#FFE6EE', art: TILE },
  css: CSS,
  sounds: {
    // a patient hops along
    tcHop: (m, t0) => { blip(m, t0, { f: 300, to: 520, vol: 0.08, dur: 0.12, rise: 0.01 }); blip(m, t0 + 0.12, { f: 240, to: 160, vol: 0.12, dur: 0.08 }); },
    // a plaster pressed on
    tcStick: (m, t0) => { hiss(m, t0, { f: 2400, to: 900, vol: 0.08, dur: 0.12 }); mallet(m, t0 + 0.08, penta(7), 0.14, 0.4); },
    // a little sneeze into the tissue
    tcSneeze: (m, t0) => { hiss(m, t0, { f: 900, to: 1400, vol: 0.04, dur: 0.2, rise: 0.15 }); hiss(m, t0 + 0.25, { f: 2400, to: 800, q: 0.7, vol: 0.1, dur: 0.18 }); },
    // a sip of something warm, or a spoonful
    tcSip: (m, t0) => { bubble(m, t0, 520, 0.08); bubble(m, t0 + 0.12, 620, 0.07); mallet(m, t0 + 0.2, penta(5), 0.1, 0.4); },
    // brushing
    tcBrush: (m, t0) => [0, 0.22, 0.44].forEach((d) => hiss(m, t0 + d, { f: 3000, to: 5000, vol: 0.04, dur: 0.16, rise: 0.05 })),
    // something cool
    tcCool: (m, t0) => { bell(m, t0, penta(9), 0.05, 0.9); bell(m, t0 + 0.1, penta(11), 0.04, 0.9); },
    // a heart: ba-dum, ba-dum
    tcBeat: (m, t0) => [0, 0.16, 0.7, 0.86].forEach((d, i) => blip(m, t0 + d, { f: i % 2 ? 70 : 85, to: 50, vol: 0.3, dur: 0.12, rise: 0.005 })),
  },
  build,
  show() {
    if (!G) {
      const R = store.get('round', null), lv = levelNow();
      let ok = false;
      try { ok = goodRound(R) && R.level === lv; } catch (e) { ok = false; }
      begin(ok ? R : makeRound(lv), true);
    } else {
      G.leaving = null;
      renderLevels();
      layout();
      resume(false);
    }
  },
  hide() {
    if (!G) return;
    if (G.drag) dropDrag();
    stopAll();
    G.busy = 0;
    hush();
    save();
  },
  away() { if (G && G.drag) dropDrag(); save(); },
  layout,
});
