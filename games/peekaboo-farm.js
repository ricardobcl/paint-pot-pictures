// games/peekaboo-farm.js: Peekaboo Farm, for a visitor of 2 or 3. The barn's doors, the henhouse, a gate, a haystack,
// a bush and the reeds by the pond each hide a farm animal; a tap anywhere on one opens it and shows who's there. Nothing
// can go wrong, and a tap on the sky, the sun or the grass does something too. Levels: 1, who's hiding (the animal's
// sound and name); 2, what they're doing, shown and said ("The duck is splashing!"); 3, find the one the voice and a
// thought bubble ask for, with the animals swapping hiding places after each one found.
const store = gameStore('peekaboo-farm');
let G = null;   // the game while it is open: its elements, the round and what's in flight

const OUT = '#2A3350';
const ART = (id) => (ART_DATA.games['peekaboo-farm'] || []).find((a) => a.id === id) || STICKS.get(id) || null;

// ---------- the animals: their drawing (with a prop), what they do, their sound and their words ----------
// scene: the little picture's size, in units; animal and prop: where each goes in it, [x, y, w, h].
const ANIMALS = {
  cow: { art: 'cow', prop: 'hay', scene: [104, 86], animal: [0, 4, 100, 80], at: [62, 58, 40, 28], act: 'eat', snd: 'pfMoo',
    a: { en: 'Moo! A cow!', pt: 'Muuu! Uma vaca!' }, doing: { en: 'The cow is eating!', pt: 'A vaca está a comer!' },
    where: { en: "Where's the cow?", pt: 'Onde está a vaca?' }, name: { en: 'Cow', pt: 'Vaca' } },
  pig: { art: 'pig', prop: 'mud', scene: [100, 86], animal: [6, 0, 88, 70], at: [0, 60, 100, 26], act: 'roll', snd: 'pfOink',
    a: { en: 'Oink! A pig!', pt: 'Oinc! Um porco!' }, doing: { en: 'The pig is rolling in the mud!', pt: 'O porco está a rebolar na lama!' },
    where: { en: "Where's the pig?", pt: 'Onde está o porco?' }, name: { en: 'Pig', pt: 'Porco' } },
  hen: { art: 'hen', prop: 'nest', scene: [84, 88], animal: [2, 0, 80, 70], at: [2, 56, 80, 30], act: 'sit', snd: 'pfCluck',
    a: { en: 'Cluck! A hen!', pt: 'Có-có! Uma galinha!' }, doing: { en: 'The hen is sitting on her eggs!', pt: 'A galinha está sentada nos ovos!' },
    where: { en: "Where's the hen?", pt: 'Onde está a galinha?' }, name: { en: 'Hen', pt: 'Galinha' } },
  horse: { art: 'horse', prop: 'log', scene: [100, 96], animal: [0, 4, 100, 90], at: [24, 76, 52, 19], act: 'jump', snd: 'pfNeigh',
    a: { en: 'Neigh! A horse!', pt: 'Um cavalo!' }, doing: { en: 'The horse is jumping!', pt: 'O cavalo está a saltar!' },
    where: { en: "Where's the horse?", pt: 'Onde está o cavalo?' }, name: { en: 'Horse', pt: 'Cavalo' } },
  sheep: { art: 'sheep', prop: 'grass', scene: [100, 80], animal: [0, 6, 100, 70], at: [0, 58, 100, 22], act: 'sleep', snd: 'pfBaa',
    a: { en: 'Baa! A sheep!', pt: 'Mééé! Uma ovelha!' }, doing: { en: 'The sheep is sleeping!', pt: 'A ovelha está a dormir!' },
    where: { en: "Where's the sheep?", pt: 'Onde está a ovelha?' }, name: { en: 'Sheep', pt: 'Ovelha' } },
  duck: { art: 'duckling', prop: null, scene: [100, 100], animal: [0, 0, 100, 100], act: 'splash', snd: 'pfQuack',
    a: { en: 'Quack! A duck!', pt: 'Quá quá! Um pato!' }, doing: { en: 'The duck is splashing!', pt: 'O pato está a chapinhar!' },
    where: { en: "Where's the duck?", pt: 'Onde está o pato?' }, name: { en: 'Duck', pt: 'Pato' } },
  frog: { art: 'frog', prop: null, scene: [100, 100], animal: [0, 4, 100, 96], act: 'sing', snd: 'pfRibbit',
    a: { en: 'Ribbit! A frog!', pt: 'Croac! Uma rã!' }, doing: { en: 'The frog is singing!', pt: 'A rã está a cantar!' },
    where: { en: "Where's the frog?", pt: 'Onde está a rã?' }, name: { en: 'Frog', pt: 'Rã' } },
  bunny: { art: 'bunny', prop: 'grass', scene: [100, 112], animal: [12, 0, 76, 100], at: [0, 90, 100, 22], act: 'hop', snd: 'pfBoing',
    a: { en: 'A bunny!', pt: 'Um coelho!' }, doing: { en: 'The bunny is hopping!', pt: 'O coelho está aos saltos!' },
    where: { en: "Where's the bunny?", pt: 'Onde está o coelho?' }, name: { en: 'Bunny', pt: 'Coelho' } },
  kitten: { art: 'kitten', prop: 'yarn', scene: [124, 100], animal: [0, 0, 100, 100], at: [92, 70, 30, 30], act: 'play', snd: 'pfMeow',
    a: { en: 'Meow! A kitten!', pt: 'Miau! Um gatinho!' }, doing: { en: 'The kitten is playing!', pt: 'O gatinho está a brincar!' },
    where: { en: "Where's the kitten?", pt: 'Onde está o gatinho?' }, name: { en: 'Kitten', pt: 'Gatinho' } },
  puppy: { art: 'puppy', prop: null, scene: [100, 100], animal: [0, 0, 100, 100], act: 'bark', snd: 'pfWoof',
    a: { en: 'Woof! A puppy!', pt: 'Ão ão! Um cãozinho!' }, doing: { en: 'The puppy is barking!', pt: 'O cãozinho está a ladrar!' },
    where: { en: "Where's the puppy?", pt: 'Onde está o cãozinho?' }, name: { en: 'Puppy', pt: 'Cãozinho' } },
};
const WATER = ['duck', 'frog'];
const LAND = ['cow', 'pig', 'hen', 'horse', 'sheep', 'bunny', 'kitten', 'puppy'];

// ---------- the hiding places, each in its own units (w x h): what's behind (base), where the animal shows (box), and
// what covers it, each part with how it moves aside ----------
const PLACES = [
  { id: 'barn', w: 100, h: 100, base: { art: 'barn', r: [0, 0, 100, 100] }, box: [20, 40, 60, 60],
    covers: [{ art: 'barn-door', r: [26, 50, 24, 50], how: 'swingL' }, { art: 'barn-door', r: [50, 50, 24, 50], flip: true, how: 'swingR' }] },
  { id: 'henhouse', w: 100, h: 100, base: { art: 'henhouse', r: [0, 0, 100, 100] }, box: [14, 38, 72, 62],
    covers: [{ art: 'hen-door', r: [28, 44, 44, 56], how: 'swingL' }] },
  { id: 'gate', w: 100, h: 70, base: null, box: [12, 0, 76, 70],
    covers: [{ art: 'gate', src: [0, 0, 50, 70], r: [0, 0, 50, 70], how: 'swingL' }, { art: 'gate', src: [50, 0, 50, 70], r: [50, 0, 50, 70], how: 'swingR' }] },
  { id: 'haystack', w: 100, h: 80, base: null, box: [6, 4, 88, 76], covers: [{ art: 'haystack', r: [0, 0, 100, 80], how: 'back' }] },
  { id: 'bush', w: 100, h: 80, base: null, box: [6, 4, 88, 76],
    covers: [{ art: 'bush', src: [0, 0, 50, 80], r: [0, 0, 50, 80], how: 'slideL' }, { art: 'bush', src: [50, 0, 50, 80], r: [50, 0, 50, 80], how: 'slideR' }] },
  { id: 'pond', w: 100, h: 66, base: { art: 'pond', r: [0, 16, 100, 50] }, box: [27, 0, 46, 46],
    covers: [{ art: 'reeds', r: [21, 0, 31, 38], how: 'slideL' }, { art: 'reeds', r: [48, 0, 31, 38], flip: true, how: 'slideR' }] },
];
const HOMES = { barn: ['cow', 'horse'], henhouse: ['hen'], gate: ['horse', 'sheep', 'puppy'], haystack: ['pig', 'kitten', 'bunny'], bush: ['bunny', 'sheep', 'kitten'] };
// Where each place stands: [middle x, bottom y, widest (share of the stage's width), tallest (share of its height)].
const SLOTS = {
  tall: { sky: 0.2, tree: [0.52, 0.36, 0.2], sun: [0.88, 0.07, 0.1],
    barn: [0.28, 0.45, 0.46, 0.27], henhouse: [0.76, 0.43, 0.36, 0.25], gate: [0.27, 0.69, 0.46, 0.19], haystack: [0.74, 0.69, 0.38, 0.21],
    pond: [0.3, 0.97, 0.52, 0.27], bush: [0.76, 0.97, 0.4, 0.23] },
  wide: { sky: 0.28, tree: [0.69, 0.45, 0.26], sun: [0.93, 0.1, 0.085],
    barn: [0.15, 0.56, 0.26, 0.42], gate: [0.48, 0.56, 0.3, 0.3], henhouse: [0.85, 0.55, 0.24, 0.38],
    pond: [0.18, 0.97, 0.32, 0.36], haystack: [0.5, 0.97, 0.26, 0.36], bush: [0.82, 0.97, 0.28, 0.38] },
};
const FINDS = 4;   // animals asked for in a round of the hardest level

const WORDS = {
  all: { en: 'Everyone came out to play!', pt: 'Vieram todos brincar!' },
  found: { en: 'You found them all!', pt: 'Encontraste-os todos!' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
  yes: { en: 'There it is!', pt: 'Está aqui!' },
  peek: { en: "Who's hiding?", pt: 'Quem está escondido?' },
};
const PLACE_NAMES = { barn: { en: 'Barn', pt: 'Celeiro' }, henhouse: { en: 'Henhouse', pt: 'Capoeira' }, gate: { en: 'Gate', pt: 'Portão' },
  haystack: { en: 'Haystack', pt: 'Monte de palha' }, bush: { en: 'Bush', pt: 'Arbusto' }, pond: { en: 'Pond', pt: 'Lago' } };
const LEVEL_NAMES = { 1: { en: "Who's hiding?", pt: 'Quem está escondido?' }, 2: { en: 'What are they doing?', pt: 'O que estão a fazer?' }, 3: { en: 'Find the one I ask for', pt: 'Encontra o que eu peço' } };
const LEVELS = [{ n: 1, shown: '' }, { n: 2, shown: '' }, { n: 3, shown: '' }];
const INK2 = `stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"`;
const LEVEL_ICON = {
  1: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 37V16L20 5l15 11v21z" fill="#E8453C" ${INK2}/><rect x="12" y="20" width="16" height="17" fill="#4A2E2B" ${INK2}/>
    <circle cx="17" cy="27" r="2.6" fill="#fff"/><circle cx="23" cy="27" r="2.6" fill="#fff"/><circle cx="17.4" cy="27.5" r="1.3" fill="${OUT}"/><circle cx="23.4" cy="27.5" r="1.3" fill="${OUT}"/></svg>`,
  2: `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="33" rx="15" ry="4" fill="#7FC8F5"/><ellipse cx="20" cy="24" rx="10" ry="8" fill="#FFD447" ${INK2}/>
    <circle cx="25" cy="15" r="6" fill="#FFD447" ${INK2}/><path d="M30 14l5 1.5-5 1.5z" fill="#FF8A33" ${INK2}/><circle cx="26" cy="13.5" r="1.2" fill="${OUT}"/>
    <path d="M6 17q-2-4 1-7M10 14q-1-3 1-5" fill="none" stroke="#4BA6E6" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  3: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 26c-5 0-6-7-1-8-1-6 7-9 10-5 3-5 11-4 12 1 5 0 6 7 1 9 0 4-5 5-8 3-3 3-9 3-11 0z" fill="#fff" ${INK2}/>
    <circle cx="9" cy="33" r="2.6" fill="#fff" ${INK2}/><circle cx="4.5" cy="37" r="1.5" fill="#fff" ${INK2}/>
    <circle cx="16" cy="20" r="3.4" fill="#F6F0E2" ${INK2}/><circle cx="21" cy="19" r="3.6" fill="#F6F0E2" ${INK2}/><circle cx="25.5" cy="21" r="3" fill="#F6F0E2" ${INK2}/>
    <ellipse cx="27.5" cy="19.5" rx="2.6" ry="3" fill="#6B6577" ${INK2}/></svg>`,
};
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M8 112V52l20-34h64l20 34v60z" fill="#E8453C" ${INKLINE}/>
  <path d="M8 52l20-34h64l20 34" fill="none" stroke="#7A3A35" stroke-width="7" stroke-linejoin="round"/>
  <path d="M8 52l20-34h64l20 34" fill="none" ${INKLINE}/>
  <rect x="46" y="28" width="28" height="18" fill="#FFE07A" ${INKLINE}/>
  <rect x="30" y="62" width="60" height="50" fill="#4A2E2B" ${INKLINE}/>
  <rect x="30" y="62" width="25" height="50" fill="#E8453C" ${INKLINE}/><path d="M30 62l25 50M55 62l-25 50" stroke="#fff" stroke-width="4"/>
  <path d="M90 62l18-6v62l-18-6z" fill="#E8453C" ${INKLINE}/>
  <path d="M58 80c0-12 8-18 16-18s16 6 16 18v32H58z" fill="#fff" ${INKLINE}/>
  <path d="M76 64c8 0 12 5 13 11-6 2-11-3-13-11z" fill="#2F2F3A"/>
  <ellipse cx="74" cy="98" rx="13" ry="9" fill="#FFB3C1" ${INKLINE}/><circle cx="69" cy="98" r="1.8" fill="#C2607A"/><circle cx="79" cy="98" r="1.8" fill="#C2607A"/>
  <circle cx="67" cy="82" r="3.4" fill="${OUT}"/><circle cx="81" cy="82" r="3.4" fill="${OUT}"/><circle cx="66" cy="81" r="1.2" fill="#fff"/><circle cx="80" cy="81" r="1.2" fill="#fff"/>
  <path d="M60 70q-6-6-2-11M88 70q6-6 2-11" fill="none" stroke="#FFD447" stroke-width="4" stroke-linecap="round"/>
</svg>`;

// ---------- who hides where ----------
const pickOne = (list) => list[(Math.random() * list.length) | 0];
// On the first two levels each place hides an animal that lives there; on the third, any farm animal can be anywhere
// on land, and the pond always has a water animal.
function residents(level) {
  const res = { pond: pickOne(WATER) };
  if (level < 3) {
    const used = new Set();
    ['henhouse', 'barn', 'gate', 'haystack', 'bush'].forEach((p) => {
      const a = shuffle(HOMES[p].filter((x) => !used.has(x)))[0] || shuffle(LAND.filter((x) => !used.has(x)))[0];
      res[p] = a;
      used.add(a);
    });
  } else {
    const land = shuffle(LAND.slice());
    ['barn', 'henhouse', 'gate', 'haystack', 'bush'].forEach((p, i) => { res[p] = land[i]; });
  }
  return PLACES.map((p) => res[p.id]);
}
const newRound = (level) => ({ v: 1, level, res: residents(level), found: PLACES.map(() => false), ask: level === 3 ? null : undefined, asked: [], finds: 0, done: false });
function nextAsk(R) {
  const left = R.res.filter((a) => !R.asked.includes(a));
  R.ask = pickOne(left.length ? left : R.res);
  R.asked.push(R.ask);
}
// A saved round, checked through: anything wrong and a new one is dealt.
function loadRound(level) {
  const x = store.get('round', null);
  if (!x || typeof x !== 'object' || x.v !== 1 || x.level !== level || !Array.isArray(x.res) || x.res.length !== PLACES.length) return null;
  if (!x.res.every((a, i) => typeof a === 'string' && (PLACES[i].id === 'pond' ? WATER : LAND).includes(a)) || new Set(x.res).size !== x.res.length) return null;
  if (!Array.isArray(x.found) || x.found.length !== PLACES.length || !x.found.every((f) => typeof f === 'boolean')) return null;
  const R = { v: 1, level, res: x.res.slice(), found: x.found.slice(), ask: null, asked: [], finds: 0, done: x.done === true };
  if (level === 3) {
    R.finds = Number.isInteger(x.finds) && x.finds >= 0 && x.finds <= FINDS ? x.finds : 0;
    R.asked = Array.isArray(x.asked) ? x.asked.filter((a) => ANIMALS[a]).slice(-10) : [];
    if (typeof x.ask === 'string' && R.res.includes(x.ask)) R.ask = x.ask; else nextAsk(R);
    if (R.finds >= FINDS) R.done = true;
  } else if (R.found.every(Boolean)) R.done = true;
  return R;
}
const save = () => { if (G && G.R) store.set('round', G.R); };
const levelNow = () => { const n = store.get('level', 1); return [1, 2, 3].includes(n) ? n : 1; };

// ---------- drawing ----------
// An Art in the rectangle [x, y, w, h], as big as fits, standing on its bottom edge, maybe mirrored.
function drawIn(c, art, x, y, w, h, flip, lw = 2.2) {
  if (!art) return;
  const [aw, ah] = art.box || [100, 100], s = Math.min(w / aw, h / ah);
  c.save();
  c.translate(x + (w - aw * s) / 2 + (flip ? aw * s : 0), y + h - ah * s);
  c.scale(flip ? -s : s, s);
  drawArt(c, art, art, null, lw / s);
  c.restore();
}
// Part src = [x, y, w, h] of an Art, filling a canvas w x h px.
function drawPart(cv, art, src, w, h, flip) {
  const c = fitCanvas(cv, w, h), s = w / src[2];
  c.clearRect(0, 0, w, h);
  if (!art) return;
  c.save();
  if (flip) { c.translate(w, 0); c.scale(-1, 1); }
  c.scale(s, s);
  c.translate(-src[0], -src[1]);
  drawArt(c, art, art, null, 2.2 / s);
  c.restore();
}
function drawBackground() {
  const E = G.el, { W, H, S } = G.L, c = fitCanvas(E.bg, W, H), gy = S.sky * H;
  c.clearRect(0, 0, W, H);
  let g = c.createLinearGradient(0, 0, 0, gy);
  g.addColorStop(0, '#9FD8FA'); g.addColorStop(1, '#DDF2FF');
  c.fillStyle = g; c.fillRect(0, 0, W, gy + 40);
  // clouds
  c.fillStyle = '#FFFFFF';
  [[0.12, 0.35], [0.5, 0.2], [0.7, 0.55]].forEach(([fx, fy]) => {
    const x = W * fx, y = gy * fy, r = Math.max(14, Math.min(W, H) * 0.028);
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.arc(x + r * 1.2, y - r * 0.5, r * 1.3, 0, Math.PI * 2); c.arc(x + r * 2.5, y, r * 1.05, 0, Math.PI * 2); c.fill();
  });
  // far hills, then the field, lighter towards the back
  c.fillStyle = '#B9E3A0';
  c.beginPath(); c.moveTo(0, gy + 20);
  for (let k = 0; k <= 20; k++) c.lineTo((W * k) / 20, gy - 6 - Math.sin(k * 0.8 + 0.5) * 18 - Math.sin(k * 2.1) * 8);
  c.lineTo(W, gy + 20); c.closePath(); c.fill();
  g = c.createLinearGradient(0, gy, 0, H);
  g.addColorStop(0, '#A8E07E'); g.addColorStop(1, '#7CCB5B');
  c.fillStyle = g; c.fillRect(0, gy + 8, W, H - gy);
  c.fillStyle = '#A8E07E';
  c.beginPath(); c.ellipse(W * 0.5, gy + 12, W * 0.62, 14, 0, Math.PI, 0); c.fill();
  // tufts of grass and little flowers here and there
  const rnd = ((s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(7);
  c.strokeStyle = '#5FB443'; c.lineWidth = 2.5; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = gy + 30 + rnd() * (H - gy - 40);
    c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x - 8, y - 9); c.moveTo(x, y); c.lineTo(x, y - 12); c.moveTo(x + 5, y); c.lineTo(x + 8, y - 9); c.stroke();
  }
  ['#FFFFFF', '#FF8FB8', '#FFE45C'].forEach((col, k) => {
    for (let i = 0; i < 5; i++) {
      const x = rnd() * W, y = gy + 40 + rnd() * (H - gy - 50);
      c.fillStyle = col;
      for (let p = 0; p < 5; p++) { const a = (p * Math.PI * 2) / 5; c.beginPath(); c.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.2, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = k === 2 ? '#FF8A33' : '#FFD447'; c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2); c.fill();
    }
  });
  // the apple tree, behind everything
  const [tx, tb, th] = S.tree, tH = th * H, tW = tH * (100 / 120);
  drawIn(c, ART('tree'), W * tx - tW / 2, tb * H - tH, tW, tH);
}

// ---------- the screen ----------
function build(el) {
  const sizes = document.createElement('div');
  sizes.className = 'sizes';
  sizes.setAttribute('role', 'radiogroup');
  el.tools.append(sizes);
  const bg = document.createElement('canvas');
  bg.className = 'pf-bg';
  const sun = document.createElement('canvas');
  sun.className = 'pf-sun';
  const field = document.createElement('div');
  field.className = 'pf-field';
  el.stage.append(bg, sun, field);
  const places = PLACES.map((P, i) => {
    const w = document.createElement('div');
    w.className = 'pf-place';
    w.dataset.place = P.id;
    w.dataset.i = i;
    w.setAttribute('role', 'button');
    w.tabIndex = 0;
    const base = P.base ? document.createElement('canvas') : null;
    if (base) { base.className = 'pf-base'; w.append(base); }
    const an = document.createElement('div');
    an.className = 'pf-animal';
    an.innerHTML = '<canvas class="pf-prop"></canvas><canvas class="pf-critter"></canvas><div class="pf-fx"></div>';
    w.append(an);
    const covers = P.covers.map((cv) => { const c = document.createElement('canvas'); c.className = 'pf-cover'; c.dataset.how = cv.how; w.append(c); return c; });
    field.append(w);
    return { P, el: w, base, an, prop: an.children[0], critter: an.children[1], fx: an.children[2], covers, drawn: '', key: '', closeT: 0, last: -1e9 };
  });
  const bubble = document.createElement('div');
  bubble.className = 'pf-bubble';
  bubble.hidden = true;
  bubble.innerHTML = `<svg viewBox="0 0 200 160" aria-hidden="true"><path d="M40 112c-26 0-32-34-8-40-6-30 34-44 52-24 14-24 58-20 62 6 26 0 32 36 8 44 2 22-26 30-40 16-14 16-46 18-56 0-6 4-12 0-18-2z" fill="#fff" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="36" cy="132" r="11" fill="#fff" stroke="${OUT}" stroke-width="5"/><circle cx="18" cy="152" r="6" fill="#fff" stroke="${OUT}" stroke-width="4"/></svg><canvas></canvas>`;
  el.stage.append(bubble);
  const done = donePanel(el.tray, [{ label: WORDS.again, icon: 'reset', primary: true, onClick: () => { if (G && G.R) { sfx.whoosh(); begin(newRound(G.R.level), true); } } }]);
  G = { el: { ...el, sizes, bg, sun, field, bubble, bubbleCv: bubble.querySelector('canvas'), done }, places, R: null, L: null, on: false, timers: new Set(), anims: new Set(), hintT: 0, hints: 0,
    flowers: [], busy: 0 };
  const label = () => { places.forEach((p) => p.el.setAttribute('aria-label', tr(PLACE_NAMES[p.P.id]))); if (G.R) { renderLevels(); labelBubble(); } };
  onLang(label);
  label();
  el.stage.addEventListener('pointerdown', onDown);
  el.stage.addEventListener('keydown', (e) => {
    const w = e.target.closest && e.target.closest('.pf-place');
    if (!w || !G.on || !G.R || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    poke();
    tapPlace(+w.dataset.i);
  });
}
function renderLevels() {
  rankedSizes(G.el.sizes, LEVELS, G.R ? G.R.level : levelNow(), (x) => LEVEL_ICON[x.n], (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    begin(newRound(n), true);
  });
}
function labelBubble() { const R = G.R; if (R && R.ask) G.el.bubble.setAttribute('aria-label', tr(ANIMALS[R.ask].where)); }

// ---------- timers and moving things, all stopped on the way out ----------
function later(ms, fn) { const t = setTimeout(() => { G.timers.delete(t); if (G.on) fn(); }, ms); G.timers.add(t); return t; }
function anim(el, frames, opts) {
  if (REDUCED || !el) return null;
  try { const a = el.animate(frames, opts); G.anims.add(a); const off = () => G.anims.delete(a); a.addEventListener('finish', off); a.addEventListener('cancel', off); return a; } catch (e) { return null; }
}
function stopAll() {
  G.timers.forEach(clearTimeout); G.timers.clear();
  G.anims.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } }); G.anims.clear();
  clearTimeout(G.hintT);
  G.places.forEach((p) => { p.fx.textContent = ''; });
  G.flowers.forEach((f) => f.remove());
  G.flowers = [];
  hideHand();
}

// ---------- a round ----------
function begin(R, fresh) {
  stopAll();
  G.R = R;
  if (R.level === 3 && !R.ask) nextAsk(R);
  G.places.forEach((p) => { p.el.classList.remove('open'); p.el.dataset.open = '0'; });
  G.el.done.hide();
  renderLevels();
  save();
  layout();
  refreshMarks();
  if (R.done) { finale(false); return; }
  // left (or reloaded) between finding one and the swap: they swap now
  if (R.level === 3 && R.found.some(Boolean)) { swap(); return; }
  if (R.level === 3) { showBubble(fresh); if (fresh) later(600, () => say(ANIMALS[R.ask].where)); }
  else { G.el.bubble.hidden = true; if (fresh && !R.found.some(Boolean)) later(500, () => say(WORDS.peek)); }
  if (fresh && !store.get('seen', false)) { store.set('seen', true); later(1500, () => hint(true)); }
  armHint();
}
function refreshMarks() {
  const R = G.R, S = G.el.stage;
  G.places.forEach((p, i) => { p.el.dataset.animal = R.res[i]; p.el.dataset.found = R.found[i] ? '1' : '0'; });
  S.dataset.level = R.level;
  S.dataset.ask = R.ask || '';
  S.dataset.finds = R.finds;
  S.dataset.done = R.done ? '1' : '0';
  S.dataset.found = R.found.filter(Boolean).length;
}

// ---------- laying it out ----------
function layout() {
  if (!G || !G.R || !G.on) return;
  const E = G.el, W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 120 || H < 120) return;
  const S = H >= W * 0.95 ? SLOTS.tall : SLOTS.wide, key = W + 'x' + H;
  G.L = { W, H, S };
  // no gliding into the new places
  E.stage.classList.add('pf-instant');
  drawBackground();
  const [sx, sy, sr] = S.sun, sd = Math.round(sr * Math.max(W, H));
  const sc = fitCanvas(E.sun, sd, sd);
  sc.clearRect(0, 0, sd, sd);
  drawIn(sc, STICKS.get('sun'), 0, 0, sd, sd);
  E.sun.style.translate = `${Math.round(W * sx - sd / 2)}px ${Math.round(H * sy)}px`;
  G.places.forEach((p, i) => {
    const P = p.P, [cx, by, mw, mh] = S[P.id];
    const w = Math.round(Math.min(mw * W, (mh * H * P.w) / P.h)), h = Math.round((w * P.h) / P.w), k = w / P.w;
    const x = Math.round(cx * W - w / 2), y = Math.round(by * H - h);
    p.box = { x, y, w, h, k };
    Object.assign(p.el.style, { width: w + 'px', height: h + 'px', translate: `${x}px ${y}px`, zIndex: String(Math.round(by * 100)) });
    const px = (r) => r.map((v) => Math.round(v * k));
    if (p.key !== key + w) {
      p.key = key + w;
      if (P.base) {
        const [bx, bY, bw, bh] = px(P.base.r);
        Object.assign(p.base.style, { left: bx + 'px', top: bY + 'px' });
        const c = fitCanvas(p.base, bw, bh);
        c.clearRect(0, 0, bw, bh);
        drawIn(c, ART(P.base.art), 0, 0, bw, bh);
      }
      P.covers.forEach((cv, j) => {
        const [cxx, cy, cw, ch] = px(cv.r), art = ART(cv.art);
        Object.assign(p.covers[j].style, { left: cxx + 'px', top: cy + 'px' });
        drawPart(p.covers[j], art, cv.src || [0, 0, ...(art ? art.box : [cv.r[2], cv.r[3]])], cw, ch, cv.flip);
      });
      p.drawn = '';
    }
    const [ax, ay, aw, ah] = px(P.box);
    Object.assign(p.an.style, { left: ax + 'px', top: ay + 'px', width: aw + 'px', height: ah + 'px' });
    paintAnimal(p, i);
  });
  placeBubble();
  G.flowers.forEach((f) => f.remove());
  G.flowers = [];
  requestAnimationFrame(() => requestAnimationFrame(() => E.stage.classList.remove('pf-instant')));
}
// The animal hiding in place i, drawn with its prop into its box.
function paintAnimal(p, i) {
  const id = G.R.res[i], A = ANIMALS[id], w = parseFloat(p.an.style.width), h = parseFloat(p.an.style.height), key = id + w + 'x' + h;
  if (p.drawn === key) return;
  p.drawn = key;
  const [SW, SH] = A.scene, s = Math.min(w / SW, h / SH), ox = (w - SW * s) / 2, oy = h - SH * s;
  const at = (r) => [ox + r[0] * s, oy + r[1] * s, r[2] * s, r[3] * s];
  const pc = fitCanvas(p.prop, w, h), cc = fitCanvas(p.critter, w, h);
  pc.clearRect(0, 0, w, h);
  cc.clearRect(0, 0, w, h);
  if (A.prop) drawIn(pc, ART(A.prop), ...at(A.at));
  const r = at(A.animal);
  drawIn(cc, ART(A.art), ...r);
  // it moves about its feet
  p.critter.style.transformOrigin = `${Math.round(r[0] + r[2] / 2)}px ${Math.round(r[1] + r[3])}px`;
  p.foot = [r[0] + r[2] / 2, r[1] + r[3]];
  p.size = r[2];
  p.an.dataset.animal = id;
}
function placeBubble() {
  const E = G.el, L = G.L, R = G.R;
  if (!L || !R || R.level !== 3) return;
  const bw = Math.round(Math.max(150, Math.min(230, Math.min(L.W, L.H) * 0.24))), bh = Math.round(bw * 0.8);
  const x = Math.round(L.W * 0.5 - bw / 2), y = 6;
  Object.assign(E.bubble.style, { width: bw + 'px', height: bh + 'px', translate: `${x}px ${y}px` });
  const s = Math.round(bw * 0.46), c = fitCanvas(E.bubbleCv, s, s);
  Object.assign(E.bubbleCv.style, { left: Math.round(bw * 0.5 - s / 2) + 'px', top: Math.round(bh * 0.18) + 'px' });
  c.clearRect(0, 0, s, s);
  const A = ANIMALS[R.ask];
  if (A) drawIn(c, ART(A.art), 0, 0, s, s);
}
function showBubble(fresh) {
  const E = G.el;
  E.bubble.hidden = false;
  placeBubble();
  labelBubble();
  if (fresh) anim(E.bubble, [{ scale: 0.3, opacity: 0 }, { scale: 1.08, opacity: 1, offset: 0.7 }, { scale: 1, opacity: 1 }], { duration: 450, easing: 'ease-out' });
}

// ---------- tapping ----------
function onDown(e) {
  if (!G || !G.on || !G.R || !G.L || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const pt = (() => { const r = G.el.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; })();
  poke();
  const t = e.target;
  if (t.closest && t.closest('.pf-bubble')) { anim(G.el.bubble, [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 420 }); say(ANIMALS[G.R.ask].where); return; }
  const w = t.closest && t.closest('.pf-place');
  if (w) { tapPlace(+w.dataset.i); return; }
  if (t === G.el.sun) { tapSun(); return; }
  if (pt.y < G.L.S.sky * G.L.H) tapSky(pt); else tapGrass(pt);
}
function tapPlace(i) {
  const R = G.R, p = G.places[i], now = performance.now();
  if (now - p.last < 350) return;   // two fingers, or a bounce of one: once is enough
  p.last = now;
  if (R.done) { act(p, i, true); return; }
  if (p.el.classList.contains('open')) { act(p, i, true); return; }   // still open: once more
  if (R.level === 3 && now < G.busy) { wiggle(p); return; }
  open(i, true);
}
// Open place i: the cover moves aside, the animal pops out, does its thing, makes its sound, and the voice says it.
function open(i, tapped) {
  const R = G.R, p = G.places[i], id = R.res[i], A = ANIMALS[id];
  clearTimeout(p.closeT);
  p.el.classList.add('open');
  p.el.dataset.open = '1';
  sfx.pfOpen(i);
  later(220, () => sfx[A.snd]());
  if (R.level === 3) {
    if (id === R.ask) { found(i); return; }
    // not the one asked for: just a peek, and it hides again
    later(400, () => act(p, i, false));
    later(450, () => say(A.a));
    p.closeT = later(2400, () => close(i));
    return;
  }
  const fresh = !R.found[i];
  R.found[i] = true;
  save();
  refreshMarks();
  later(380, () => act(p, i, R.level === 2));
  later(450, () => say(R.level === 2 ? A.doing : A.a));
  if (fresh && R.found.every(Boolean)) { G.el.done.won(); R.done = true; save(); refreshMarks(); later(2600, () => finale(true)); return; }
  p.closeT = later(R.level === 2 ? 4800 : 3800, () => close(i));
}
function close(i) {
  const p = G.places[i];
  if (!p.el.classList.contains('open') || (G.R && G.R.done)) return;
  p.el.classList.remove('open');
  p.el.dataset.open = '0';
  p.critter.getAnimations().forEach((a) => a.cancel());
  p.fx.textContent = '';
  sfx.pfClose();
}
// The one asked for: a little celebration, then everyone hides again, they swap places, and the next one is asked for.
function found(i) {
  const R = G.R, p = G.places[i], A = ANIMALS[R.ask];
  R.finds++;
  R.found[i] = true;
  G.busy = performance.now() + 3600;
  const last = R.finds >= FINDS;
  if (last) { G.el.done.won(); R.done = true; }
  save();
  refreshMarks();
  later(380, () => { act(p, i, true); const r = p.el.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height * 0.4, SPARKS, 10, r.width * 0.5); sfx.chime(); });
  later(500, () => say(A.doing));
  anim(G.el.bubble, [{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], { duration: 400, delay: 300 });
  if (last) { later(3000, () => finale(true)); return; }
  later(3400, () => {
    G.places.forEach((q, j) => close(j));
    sfx.whoosh();
    later(500, swap);
  });
}
// They all swap hiding places, and the next one is asked for.
function swap() {
  const R = G.R;
  R.res = residents(3);
  R.found = PLACES.map(() => false);
  nextAsk(R);
  save();
  refreshMarks();
  G.places.forEach((q, j) => { paintAnimal(q, j); anim(q.el, [0, -3, 3, -2, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 500, delay: j * 60 }); });
  showBubble(true);
  later(500, () => say(ANIMALS[R.ask].where, { after: true }));
  armHint();
}
// Everyone out: every place open, everyone doing their thing, and the well-done row.
function finale(fresh) {
  const R = G.R, E = G.el;
  R.done = true;
  save();
  refreshMarks();
  E.bubble.hidden = true;
  G.places.forEach((p, i) => { clearTimeout(p.closeT); p.el.classList.add('open'); p.el.dataset.open = '1'; if (fresh) later(300 + i * 150, () => act(p, i, true)); });
  const msg = R.level === 3 ? WORDS.found : WORDS.all;
  E.done.show(msg, fresh);
  if (fresh) {
    sfx.fanfare();
    confetti(['#E8453C', '#FFD447', '#7FC8F5', '#A8E07E', '#FF8FB8', ...SPARKS]);
    later(700, () => say(msg));
  }
  clearTimeout(G.hintT);
}

// ---------- what each animal does ----------
const MOVES = {
  eat: { k: [0, 4, -1, 4, 0].map((d) => ({ rotate: `${d}deg` })), d: 1200, n: 2 },
  roll: { k: [{ rotate: '0deg' }, { rotate: '-16deg' }, { rotate: '14deg' }, { rotate: '0deg' }], d: 1100, n: 2 },
  sit: { k: [{ translate: '0 0' }, { translate: '0 -22%', offset: 0.35 }, { translate: '0 -22%', offset: 0.6 }, { translate: '0 0' }], d: 1700, n: 1 },
  jump: { k: [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -38%', rotate: '-8deg', offset: 0.45 }, { translate: '0 -30%', rotate: '6deg', offset: 0.65 }, { translate: '0 0', rotate: '0deg' }], d: 1000, n: 2 },
  sleep: { k: [{ scale: '1 1' }, { scale: '1.02 1.05' }, { scale: '1 1' }], d: 1800, n: 2 },
  splash: { k: [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -10%', rotate: '-7deg' }, { translate: '0 0', rotate: '6deg' }, { translate: '0 0', rotate: '0deg' }], d: 600, n: 3 },
  sing: { k: [{ scale: '1 1' }, { scale: '1.08 .94' }, { scale: '1 1' }], d: 500, n: 3 },
  hop: { k: [{ translate: '0 0' }, { translate: '0 -30%', offset: 0.45 }, { translate: '0 0', offset: 0.9 }, { translate: '0 0' }], d: 560, n: 3 },
  play: { k: [{ rotate: '0deg' }, { rotate: '8deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], d: 700, n: 2 },
  bark: { k: [{ scale: 1 }, { scale: 1.1, offset: 0.3 }, { scale: 1 }], d: 420, n: 3 },
  pop: { k: [{ translate: '0 0' }, { translate: '0 -12%' }, { translate: '0 0' }], d: 420, n: 1 },
};
// The animal in place p does its thing (doing: its action, else just a happy hop), with a little picture of it.
function act(p, i, doing) {
  const id = G.R.res[i], A = ANIMALS[id], M = MOVES[doing ? A.act : 'pop'];
  p.critter.getAnimations().forEach((a) => a.cancel());
  anim(p.critter, M.k, { duration: M.d, iterations: M.n, easing: 'ease-in-out' });
  if (!doing) return;
  if (A.act === 'play') anim(p.prop, [{ translate: '0 0', rotate: '0deg' }, { translate: '6% 0', rotate: '40deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 700, iterations: 2, easing: 'ease-in-out' });
  const fx = { splash: ['drop', '#7FC8F5', 6], roll: ['drop', '#8A5A3B', 5], sleep: ['zzz', '#4F5D7C', 3], sing: ['note', '#57C15A', 3], bark: ['ring', '#4F5D7C', 3],
    eat: ['drop', '#A8E07E', 3], hop: ['drop', '#A8E07E', 3], sit: ['heart', '#FF8FB8', 2], jump: ['drop', '#A8E07E', 4], play: ['heart', '#FF8FB8', 2] }[A.act];
  if (fx) for (let k = 0; k < fx[2]; k++) later(k * (fx[0] === 'drop' ? 90 : 400), () => puff(p, fx[0], fx[1], k));
}
// One of the little things that go with an action: a drop, a Z, a note, a ring of sound or a heart, from the animal.
const FX_ART = {
  zzz: (c) => `<svg viewBox="0 0 20 20"><path d="M4 4h12L4 16h12" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  note: (c) => `<svg viewBox="0 0 20 24"><path d="M8 19V4l9-2v14" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="5.5" cy="19.5" rx="4" ry="3.2" fill="${c}" stroke="${OUT}" stroke-width="2"/><ellipse cx="14.5" cy="16.5" rx="4" ry="3.2" fill="${c}" stroke="${OUT}" stroke-width="2"/></svg>`,
  ring: (c) => `<svg viewBox="0 0 20 20"><path d="M6 3q8 7 0 14M11 1q11 9 0 18" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  heart: (c) => `<svg viewBox="0 0 20 20"><path d="${heartD(10, 9, 7)}" fill="${c}" stroke="${OUT}" stroke-width="2"/></svg>`,
};
function puff(p, kind, color, k) {
  if (REDUCED || !p.foot) return;
  const e = document.createElement('i'), s = p.size, [fx, fy] = p.foot;
  e.className = 'pf-puff';
  const z = Math.max(10, s * (kind === 'drop' ? 0.07 : 0.16));
  if (kind === 'drop') { e.style.background = color; e.style.borderRadius = '50%'; } else e.innerHTML = FX_ART[kind](color);
  e.style.width = e.style.height = Math.round(z) + 'px';
  p.fx.append(e);
  let from, to;
  if (kind === 'drop') {
    const side = k % 2 ? 1 : -1, x0 = fx + side * s * 0.25, y0 = fy - s * 0.1;
    from = `${x0}px ${y0}px`; to = `${x0 + side * s * (0.15 + Math.random() * 0.2)}px ${y0 - s * (0.25 + Math.random() * 0.2)}px`;
  } else {
    const x0 = fx + s * (kind === 'ring' ? 0.42 : 0.2), y0 = fy - s * (kind === 'ring' ? 0.55 : 0.6);
    from = `${x0}px ${y0}px`; to = `${x0 + s * 0.15}px ${y0 - s * 0.35}px`;
  }
  const a = anim(e, [{ translate: from, opacity: 0, scale: 0.4 }, { translate: from, opacity: 1, scale: 1, offset: 0.2 }, { translate: to, opacity: 0, scale: 1.1 }],
    { duration: kind === 'drop' ? 700 : 1300, easing: 'ease-out' });
  if (a) a.addEventListener('finish', () => e.remove()); else e.remove();
}
function wiggle(p) { p.covers.concat(p.base || []).forEach((c) => anim(c, [0, -4, 4, -3, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 500, easing: 'ease-in-out' })); }

// ---------- the sun, the sky and the grass: a tap there does something small ----------
function tapSun() {
  anim(G.el.sun, [{ rotate: '0deg', scale: 1 }, { rotate: '40deg', scale: 1.12 }, { rotate: '0deg', scale: 1 }], { duration: 700, easing: 'ease-in-out' });
  sfx.pfTwinkle(4);
}
function tapSky(pt) {
  const r = G.el.stage.getBoundingClientRect();
  sparkle(r.left + pt.x, r.top + pt.y, ['#FFFFFF', '#7FD1FF', '#FFC83D'], 6, 34);
  sfx.pfTwinkle((pt.x / G.L.W) * 6);
}
// A flower pops up where she taps, and goes again after a while.
function tapGrass(pt) {
  const f = document.createElement('i'), cols = ['#FF8FB8', '#FFFFFF', '#FFE45C', '#B98CFF'], c = cols[(Math.random() * cols.length) | 0], z = 44;
  f.className = 'pf-flower';
  f.innerHTML = `<svg viewBox="0 0 40 40"><path d="M20 38V24" stroke="#3E9E46" stroke-width="3.5" stroke-linecap="round"/><path d="M20 32c-6-1-9-4-9-8 5 0 8 3 9 8z" fill="#57C15A" stroke="${OUT}" stroke-width="2"/>` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${(20 + 7 * Math.cos(((a - 90) * Math.PI) / 180)).toFixed(1)}" cy="${(16 + 7 * Math.sin(((a - 90) * Math.PI) / 180)).toFixed(1)}" r="5.5" fill="${c}" stroke="${OUT}" stroke-width="2"/>`).join('') +
    `<circle cx="20" cy="16" r="4.2" fill="#FFC83D" stroke="${OUT}" stroke-width="2"/></svg>`;
  f.style.width = f.style.height = z + 'px';
  f.style.translate = `${Math.round(pt.x - z / 2)}px ${Math.round(pt.y - z * 0.9)}px`;
  G.el.field.append(f);
  G.flowers.push(f);
  while (G.flowers.length > 8) G.flowers.shift().remove();
  anim(f, [{ scale: 0 }, { scale: 1.2, offset: 0.6 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });
  sfx.pfPop(G.flowers.length);
  later(6000, () => { const a = anim(f, [{ opacity: 1 }, { opacity: 0 }], { duration: 600 }); const go = () => { f.remove(); G.flowers = G.flowers.filter((x) => x !== f); }; if (a) a.addEventListener('finish', go); else go(); });
}

// ---------- hints: after a quiet spell, a hiding place wiggles, and then a hand taps it ----------
function poke() { if (G) { G.hints = 0; armHint(); } }
function armHint() {
  clearTimeout(G.hintT);
  if (!G.R || G.R.done || G.hints >= 4) return;
  G.hintT = setTimeout(() => { if (G && G.on && !G.el.screen.hidden) { G.hints++; hint(G.hints >= 2); armHint(); } }, 12000);
}
function hint(hand) {
  const R = G.R;
  if (!R || R.done) return;
  let i;
  if (R.level === 3) {
    if (G.hints === 1) { anim(G.el.bubble, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 500 }); say(ANIMALS[R.ask].where); return; }
    i = R.res.indexOf(R.ask);
  } else {
    const closed = G.places.map((p, j) => j).filter((j) => !G.places[j].el.classList.contains('open'));
    i = closed.find((j) => !R.found[j]);
    if (i === undefined) i = closed[0];
  }
  const p = G.places[i];
  if (!p) return;
  wiggle(p);
  if (hand) showHand({ tap: p.covers[0], size: 70 });
}

addGame({
  id: 'peekaboo-farm',
  name: { en: 'Peekaboo Farm', pt: 'Quinta do Cucu' },
  tile: { color: '#E4F6D8', art: TILE },
  css: `
    #game-peekaboo-farm .play-stage { touch-action: none; isolation: isolate; border-radius: 22px; }
    #game-peekaboo-farm .size { padding: 4px 8px; }
    #game-peekaboo-farm .pf-bg, #game-peekaboo-farm .pf-sun { position: absolute; left: 0; top: 0; }
    #game-peekaboo-farm .pf-sun { z-index: 1; cursor: pointer; }
    #game-peekaboo-farm .pf-field { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
    #game-peekaboo-farm .pf-place { position: absolute; left: 0; top: 0; cursor: pointer; pointer-events: auto; -webkit-tap-highlight-color: transparent; border-radius: 18px; outline: none; }
    #game-peekaboo-farm .pf-place:focus-visible { box-shadow: 0 0 0 4px var(--accent); }
    #game-peekaboo-farm .pf-base, #game-peekaboo-farm .pf-cover { position: absolute; pointer-events: none; }
    #game-peekaboo-farm .pf-cover { z-index: 2; transition: transform .5s cubic-bezier(.3, 1.25, .5, 1), filter .5s ease; backface-visibility: visible; }
    #game-peekaboo-farm .pf-cover[data-how="back"] { z-index: 0; transform-origin: 50% 100%; }
    #game-peekaboo-farm .pf-cover[data-how="swingL"] { transform-origin: 0 50%; }
    #game-peekaboo-farm .pf-cover[data-how="swingR"] { transform-origin: 100% 50%; }
    #game-peekaboo-farm .open .pf-cover[data-how="swingL"] { transform: perspective(600px) rotateY(-108deg); }
    #game-peekaboo-farm .open .pf-cover[data-how="swingR"] { transform: perspective(600px) rotateY(108deg); }
    #game-peekaboo-farm .open .pf-cover[data-how="slideL"] { transform: translateX(-62%) rotate(-5deg); }
    #game-peekaboo-farm .open .pf-cover[data-how="slideR"] { transform: translateX(62%) rotate(5deg); }
    #game-peekaboo-farm .open .pf-cover[data-how="back"] { transform: translateY(-16%) scale(.8); filter: brightness(.94); }
    #game-peekaboo-farm .pf-animal { position: absolute; z-index: 1; pointer-events: none; opacity: 0; transform: translateY(16%) scale(.7); transform-origin: 50% 100%;
      transition: opacity .2s ease, transform .45s cubic-bezier(.3, 1.6, .5, 1); }
    #game-peekaboo-farm .open .pf-animal { opacity: 1; transform: none; transition-delay: .12s; }
    #game-peekaboo-farm .pf-animal canvas { position: absolute; left: 0; top: 0; }
    #game-peekaboo-farm .pf-prop { transform-origin: 85% 85%; }
    #game-peekaboo-farm .pf-fx { position: absolute; inset: 0; overflow: visible; }
    #game-peekaboo-farm .pf-puff { position: absolute; left: 0; top: 0; display: block; pointer-events: none; }
    #game-peekaboo-farm .pf-puff svg, #game-peekaboo-farm .pf-flower svg { display: block; width: 100%; height: 100%; overflow: visible; }
    #game-peekaboo-farm .pf-flower { position: absolute; left: 0; top: 0; display: block; pointer-events: none; transform-origin: 50% 90%; }
    #game-peekaboo-farm .pf-bubble { position: absolute; left: 0; top: 0; z-index: 200; cursor: pointer; filter: drop-shadow(0 6px 8px rgba(30, 41, 68, .25)); }
    #game-peekaboo-farm .pf-bubble svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    #game-peekaboo-farm .pf-bubble canvas { position: absolute; pointer-events: none; }
    #game-peekaboo-farm .pf-instant .pf-cover, #game-peekaboo-farm .pf-instant .pf-animal { transition: none !important; }
    @media (prefers-reduced-motion: reduce) { #game-peekaboo-farm .pf-cover, #game-peekaboo-farm .pf-animal { transition: none !important; } }
  `,
  sounds: {
    // the farm's own sounds, all soft: cartoon animal voices from simple waves
    pfMoo: (m, t0) => { blip(m, t0, { type: 'triangle', f: 210, to: 165, vol: 0.12, dur: 0.85, rise: 0.18 }); blip(m, t0, { f: 420, to: 330, vol: 0.03, dur: 0.8, rise: 0.2 }); },
    pfOink: (m, t0) => [0, 0.2].forEach((d) => { blip(m, t0 + d, { type: 'triangle', f: 420, to: 300, vol: 0.1, dur: 0.13, rise: 0.01 }); hiss(m, t0 + d, { f: 700, q: 4, vol: 0.05, dur: 0.12 }); }),
    pfQuack: (m, t0) => [0, 0.22].forEach((d) => { blip(m, t0 + d, { type: 'triangle', f: 700, to: 430, vol: 0.09, dur: 0.15, rise: 0.01 }); hiss(m, t0 + d, { f: 1400, q: 3, vol: 0.04, dur: 0.12 }); }),
    pfCluck: (m, t0) => [0, 0.13, 0.26].forEach((d, i) => blip(m, t0 + d, { type: 'triangle', f: 980 - i * 60, to: 640, vol: 0.07, dur: 0.07, rise: 0.005 })),
    pfNeigh: (m, t0) => { for (let i = 0; i < 6; i++) blip(m, t0 + i * 0.07, { type: 'triangle', f: 980 - i * 70 + (i % 2) * 60, to: 860 - i * 70, vol: 0.06, dur: 0.09, rise: 0.01 }); },
    pfBaa: (m, t0) => { for (let i = 0; i < 4; i++) blip(m, t0 + i * 0.085, { type: 'triangle', f: 500 - i * 8, to: 470 - i * 8, vol: 0.07, dur: i === 3 ? 0.3 : 0.09, rise: 0.01 }); },
    pfRibbit: (m, t0) => { bubble(m, t0, 260, 0.1); bubble(m, t0 + 0.14, 300, 0.1); },
    pfBoing: (m, t0) => blip(m, t0, { type: 'triangle', f: 300, to: 700, vol: 0.08, dur: 0.22, rise: 0.01, echo: 0.2 }),
    pfMeow: (m, t0) => blip(m, t0, { type: 'triangle', f: 560, to: 900, glide: 0.18, vol: 0.07, dur: 0.4, rise: 0.05 }),
    pfWoof: (m, t0) => [0, 0.2].forEach((d) => { blip(m, t0 + d, { type: 'triangle', f: 330, to: 190, vol: 0.12, dur: 0.11, rise: 0.005 }); hiss(m, t0 + d, { filter: 'lowpass', f: 900, vol: 0.05, dur: 0.08 }); }),
    // a door or a bush opening, and closing again
    pfOpen: (m, t0, i) => { hiss(m, t0, { f: 600, to: 1600, q: 1, vol: 0.06, dur: 0.22, rise: 0.05 }); mallet(m, t0 + 0.1, penta(4 + (i % 5)), 0.08, 0.4); },
    pfClose: (m, t0) => blip(m, t0, { f: 300, to: 200, vol: 0.06, dur: 0.1, rise: 0.005 }),
    // a twinkle in the sky, a flower popping up
    pfTwinkle: (m, t0, n) => { bell(m, t0, penta(7 + (Math.round(n) % 5)), 0.05, 0.7); bell(m, t0 + 0.08, penta(9 + (Math.round(n) % 5)), 0.035, 0.6); },
    pfPop: (m, t0, n) => { bubble(m, t0, penta(3 + (n % 6)), 0.08); },
  },
  build,
  show() {
    G.on = true;
    if (!G.R) {
      const lv = levelNow(), R = loadRound(lv);
      begin(R || newRound(lv), !R);
    } else {
      renderLevels();
      layout();
      if (G.R.done) finale(false);
      else if (G.R.level === 3 && G.R.found.some(Boolean)) swap();
      else armHint();
    }
  },
  hide() {
    if (!G) return;
    stopAll();
    // everyone hides again while she's away (a finished round stays out to play)
    if (G.R && !G.R.done) G.places.forEach((p) => { p.el.classList.remove('open'); p.el.dataset.open = '0'; });
    G.busy = 0;
    G.on = false;
    save();
  },
  away() { save(); },
  layout() { layout(); },
});
