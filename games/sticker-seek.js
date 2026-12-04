// games/sticker-seek.js: Sticker Seek, I-spy. One of the sticker scenes, scattered with 15 to 26 stickers, and a card of
// three things to find, which the voice names. Each one found flies into the card with stars; a full card ends the round.
// At 4 the card shows the very stickers to find; at 5 a kind or a count ("three animals", "three hearts"); at 6+ two
// features at once ("something small and pink").
const store = gameStore('sticker-seek');

const LEVELS = [
  { n: 4, shown: '4', count: 15 },
  { n: 5, shown: '5', count: 20 },
  { n: 6, shown: '6+', count: 26 },
];
// The 40 stickers' names, for the voice: English, its plural, Portuguese, its plural, and the Portuguese gender.
const NAMES = {
  bunny: ['bunny', 'bunnies', 'coelho', 'coelhos', 'm'],
  teddy: ['teddy bear', 'teddy bears', 'ursinho', 'ursinhos', 'm'],
  kitten: ['kitten', 'kittens', 'gatinho', 'gatinhos', 'm'],
  puppy: ['puppy', 'puppies', 'cãozinho', 'cãezinhos', 'm'],
  unicorn: ['unicorn', 'unicorns', 'unicórnio', 'unicórnios', 'm'],
  butterfly: ['butterfly', 'butterflies', 'borboleta', 'borboletas', 'f'],
  ladybug: ['ladybug', 'ladybugs', 'joaninha', 'joaninhas', 'f'],
  bee: ['bee', 'bees', 'abelha', 'abelhas', 'f'],
  bird: ['bird', 'birds', 'passarinho', 'passarinhos', 'm'],
  fish: ['fish', 'fish', 'peixe', 'peixes', 'm'],
  turtle: ['turtle', 'turtles', 'tartaruga', 'tartarugas', 'f'],
  frog: ['frog', 'frogs', 'sapo', 'sapos', 'm'],
  duckling: ['duckling', 'ducklings', 'patinho', 'patinhos', 'm'],
  flower: ['flower', 'flowers', 'flor', 'flores', 'f'],
  tree: ['tree', 'trees', 'árvore', 'árvores', 'f'],
  rainbow: ['rainbow', 'rainbows', 'arco-íris', 'arco-íris', 'm'],
  sun: ['sun', 'suns', 'sol', 'sóis', 'm'],
  heart: ['heart', 'hearts', 'coração', 'corações', 'm'],
  star: ['star', 'stars', 'estrela', 'estrelas', 'f'],
  balloon: ['balloon', 'balloons', 'balão', 'balões', 'm'],
  princess: ['princess', 'princesses', 'princesa', 'princesas', 'f'],
  mermaid: ['mermaid', 'mermaids', 'sereia', 'sereias', 'f'],
  castle: ['castle', 'castles', 'castelo', 'castelos', 'm'],
  crown: ['crown', 'crowns', 'coroa', 'coroas', 'f'],
  wand: ['magic wand', 'magic wands', 'varinha mágica', 'varinhas mágicas', 'f'],
  house: ['house', 'houses', 'casa', 'casas', 'f'],
  car: ['car', 'cars', 'carro', 'carros', 'm'],
  train: ['train', 'trains', 'comboio', 'comboios', 'm'],
  rocket: ['rocket', 'rockets', 'foguetão', 'foguetões', 'm'],
  planet: ['planet', 'planets', 'planeta', 'planetas', 'm'],
  snowman: ['snowman', 'snowmen', 'boneco de neve', 'bonecos de neve', 'm'],
  'xmas-tree': ['Christmas tree', 'Christmas trees', 'árvore de Natal', 'árvores de Natal', 'f'],
  present: ['present', 'presents', 'presente', 'presentes', 'm'],
  gingerbread: ['gingerbread man', 'gingerbread men', 'boneco de gengibre', 'bonecos de gengibre', 'm'],
  cupcake: ['cupcake', 'cupcakes', 'queque', 'queques', 'm'],
  'ice-cream': ['ice cream', 'ice creams', 'gelado', 'gelados', 'm'],
  donut: ['donut', 'donuts', 'dónute', 'dónutes', 'm'],
  dinosaur: ['dinosaur', 'dinosaurs', 'dinossauro', 'dinossauros', 'm'],
  ball: ['ball', 'balls', 'bola', 'bolas', 'f'],
  kite: ['kite', 'kites', 'papagaio de papel', 'papagaios de papel', 'm'],
};
// The kinds, for "find three animals": the stickers that are one, and the ones a child might count or not (a bee is an
// animal too, a balloon goes up in the sky), which stay out of a round that asks for that kind.
const KINDS = {
  animal: { one: ['an animal', 'um animal'], many: ['animals', 'animais'], g: 'm',
    has: ['bunny', 'kitten', 'puppy', 'bird', 'fish', 'turtle', 'frog', 'duckling', 'dinosaur'], maybe: ['teddy', 'unicorn', 'butterfly', 'ladybug', 'bee', 'mermaid'] },
  bug: { one: ['a bug', 'um inseto'], many: ['bugs', 'insetos'], g: 'm', has: ['butterfly', 'ladybug', 'bee'], maybe: [] },
  sweet: { one: ['a sweet treat', 'um doce'], many: ['sweet treats', 'doces'], g: 'm', has: ['cupcake', 'ice-cream', 'donut', 'gingerbread'], maybe: [] },
  sky: { one: ['something in the sky', 'uma coisa do céu'], many: ['things in the sky', 'coisas do céu'], g: 'f',
    has: ['sun', 'star', 'rainbow', 'planet'], maybe: ['rocket', 'balloon', 'kite', 'bird', 'butterfly', 'bee'] },
  xmas: { one: ['something for Christmas', 'uma coisa de Natal'], many: ['Christmas things', 'coisas de Natal'], g: 'f',
    has: ['snowman', 'xmas-tree', 'present', 'gingerbread'], maybe: ['star'] },
  royal: { one: ['something for a princess', 'uma coisa de princesa'], many: ['princess things', 'coisas de princesa'], g: 'f',
    has: ['princess', 'castle', 'crown', 'wand', 'mermaid', 'unicorn'], maybe: ['heart'] },
  toy: { one: ['a toy', 'um brinquedo'], many: ['toys', 'brinquedos'], g: 'm', has: ['teddy', 'ball', 'kite'], maybe: ['balloon', 'train', 'car', 'rocket', 'unicorn', 'puppy'] },
};
// Each sticker's main colour, where there's one a child would name at once.
const COLOUR_OF = {
  ladybug: 'red', balloon: 'red', car: 'red', flower: 'pink', heart: 'pink', donut: 'pink',
  bee: 'yellow', duckling: 'yellow', sun: 'yellow', star: 'yellow', crown: 'yellow',
  turtle: 'green', frog: 'green', tree: 'green', 'xmas-tree': 'green', dinosaur: 'green',
  bird: 'blue', fish: 'blue', present: 'blue', teddy: 'brown', gingerbread: 'brown', kitten: 'orange', planet: 'orange',
  bunny: 'white', snowman: 'white', princess: 'purple',
};
// The colours asked for at 6+ (each has three stickers or more), as paint, and in words ("uma coisa ... cor-de-rosa").
const COLOURS = {
  red: { hex: '#EF3E5C', en: 'red', pt: 'vermelha' },
  pink: { hex: '#FF7FB0', en: 'pink', pt: 'cor-de-rosa' },
  yellow: { hex: '#FFD447', en: 'yellow', pt: 'amarela' },
  green: { hex: '#57C15A', en: 'green', pt: 'verde' },
  blue: { hex: '#4BA6E6', en: 'blue', pt: 'azul' },
};
const SIZES = { small: { en: 'small', pt: 'pequena', s: 8.6 }, big: { en: 'big', pt: 'grande', s: 15.5 } };
// Stickers that come three at a time for "find three hearts".
const TRIOS = ['heart', 'star', 'flower', 'fish', 'balloon', 'ladybug', 'bee', 'duckling', 'bird', 'ball', 'butterfly', 'cupcake', 'frog', 'bunny', 'sun', 'car', 'present', 'kitten', 'donut', 'crown'];

const EN_NUM = ['zero', 'one', 'two', 'three'];
const ptNum = (n, g) => (n === 1 ? (g === 'f' ? 'uma' : 'um') : n === 2 ? (g === 'f' ? 'duas' : 'dois') : n === 3 ? 'três' : String(n));
const aEn = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (a, and) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + and + ' ' + a[a.length - 1]);
const named = (id) => STICKS.has(id) && !!NAMES[id];
const WORDS = {
  done: { en: 'You found them all!', pt: 'Encontraste tudo!' },
  card: { en: 'Things to find', pt: 'Coisas para encontrar' },
  level: [
    { en: 'Age 4: find these stickers', pt: '4 anos: encontra estes autocolantes' },
    { en: 'Age 5: find kinds of things and how many', pt: '5 anos: encontra tipos de coisas e quantas' },
    { en: 'Age 6 and up: find by size and colour', pt: '6 anos ou mais: encontra pelo tamanho e pela cor' },
  ],
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let G = null;  // the screen and what's on it
let R = null;  // the round being played

/* ---------- what a card asks for, and what fits ---------- */

const fits = (sl, it) => (sl.t === 'id' || sl.t === 'same' ? it.id === sl.id : sl.t === 'kind' ? KINDS[sl.kind].has.includes(it.id)
  : COLOUR_OF[it.id] === sl.colour && it.z === sl.size);
// What the voice says for the whole card at the start.
function cardWords() {
  const S = R.slots;
  if (S[0].t === 'id') {
    return { en: 'Find ' + list(S.map((s) => 'the ' + NAMES[s.id][0]), 'and') + '!', pt: 'Encontra ' + list(S.map((s) => (NAMES[s.id][4] === 'f' ? 'a ' : 'o ') + NAMES[s.id][2]), 'e') + '!' };
  }
  if (S[0].t === 'same') { const n = NAMES[S[0].id]; return { en: `Find three ${n[1]}!`, pt: `Encontra três ${n[3]}!` }; }
  if (S[0].t === 'kind') {
    const groups = [];
    S.forEach((s) => { const g = groups.find((x) => x.kind === s.kind); if (g) g.n++; else groups.push({ kind: s.kind, n: 1 }); });
    const en = groups.map(({ kind, n }) => (n === 1 ? KINDS[kind].one[0] : EN_NUM[n] + ' ' + KINDS[kind].many[0]));
    const pt = groups.map(({ kind, n }) => (n === 1 ? KINDS[kind].one[1] : ptNum(n, KINDS[kind].g) + ' ' + KINDS[kind].many[1]));
    return { en: 'Find ' + list(en, 'and') + '!', pt: 'Encontra ' + list(pt, 'e') + '!' };
  }
  return {
    en: 'Find ' + S.map((s) => `something ${SIZES[s.size].en} and ${COLOURS[s.colour].en}!`).join(' '),
    pt: 'Encontra ' + S.map((s) => `uma coisa ${SIZES[s.size].pt} e ${COLOURS[s.colour].pt}!`).join(' '),
  };
}
// What the voice says for one thing on the card (tapped, or as a hint).
function slotWords(s) {
  if (s.t === 'id') return { en: cap('the ' + NAMES[s.id][0]) + '!', pt: cap((NAMES[s.id][4] === 'f' ? 'a ' : 'o ') + NAMES[s.id][2]) + '!' };
  if (s.t === 'same') return { en: cap(aEn(NAMES[s.id][0])) + '!', pt: cap(ptNum(1, NAMES[s.id][4]) + ' ' + NAMES[s.id][2]) + '!' };
  if (s.t === 'kind') return { en: cap(KINDS[s.kind].one[0]) + '!', pt: cap(KINDS[s.kind].one[1]) + '!' };
  return { en: `Something ${SIZES[s.size].en} and ${COLOURS[s.colour].en}!`, pt: `Uma coisa ${SIZES[s.size].pt} e ${COLOURS[s.colour].pt}!` };
}
const itemWords = (it) => ({ en: cap(NAMES[it.id][0]) + '!', pt: cap(NAMES[it.id][2]) + '!' });

/* ---------- a round: the scene, the stickers on it, and the card ---------- */

function makeRound(lvl, sceneId, tries = 0) {
  const rnd = Math.random, pick = (a) => a[(rnd() * a.length) | 0];
  const ids = [...STICKS.keys()].filter(named);
  const lv = LEVELS.find((x) => x.n === lvl) || LEVELS[0];
  const others = (no) => shuffle(ids.filter((id) => !no.includes(id)));
  let slots, items;
  const mk = (id, s, z) => ({ id, s, z });
  if (lvl === 4) {
    const pool = shuffle(ids.slice());
    slots = pool.slice(0, 3).map((id) => ({ t: 'id', id }));
    items = pool.slice(0, lv.count).map((id) => mk(id, 14 + rnd() * 2.5));
  } else if (lvl === 5) {
    const kinds = Object.keys(KINDS), type = pick(['kind', 'kind', 'same', 'mix']);
    const size = () => 11 + rnd() * 2.5;
    if (type === 'same') {
      const id = pick(TRIOS.filter(named));
      slots = [0, 1, 2].map(() => ({ t: 'same', id }));
      items = [id, id, id, ...others([id]).slice(0, lv.count - 3)].map((x) => mk(x, size()));
    } else {
      // one kind three times, or two kinds; a sticker that's both, or might be either, stays out
      let ks;
      for (let t = 0; t < 30 && !ks; t++) {
        const a = pick(kinds), b = pick(kinds);
        if (type === 'kind') ks = [a, a, a];
        else if (a !== b) ks = [a, a, b];
      }
      if (!ks) ks = [kinds[0], kinds[0], kinds[0]];
      const used = [...new Set(ks)], out = new Set(used.flatMap((k) => [...KINDS[k].has, ...KINDS[k].maybe]));
      const own = (k) => shuffle(KINDS[k].has.filter((id) => named(id) && used.every((o) => o === k || (!KINDS[o].has.includes(id) && !KINDS[o].maybe.includes(id)))));
      const want = used.map((k) => ({ k, n: ks.filter((x) => x === k).length, has: own(k) }));
      if (want.some((w) => w.has.length < w.n)) return makeRound(tries < 20 ? lvl : 4, sceneId, tries + 1);
      slots = ks.map((kind) => ({ t: 'kind', kind }));
      const placed = want.flatMap((w) => w.has.slice(0, Math.min(w.has.length, w.n + (rnd() < 0.6 ? 1 : 0))));
      items = [...placed, ...shuffle(ids.filter((id) => !out.has(id))).slice(0, lv.count - placed.length)].map((x) => mk(x, size()));
    }
  } else {
    // three colours, each small or big; a sticker of each, others of its colour the other size, and the rest in other colours
    const cs = shuffle(Object.keys(COLOURS)).slice(0, 3), zs = cs.map(() => (rnd() < 0.5 ? 'small' : 'big'));
    if (zs.every((z) => z === zs[0])) zs[(rnd() * 3) | 0] = zs[0] === 'small' ? 'big' : 'small';
    slots = cs.map((colour, i) => ({ t: 'feat', colour, size: zs[i] }));
    const of = (c) => shuffle(ids.filter((id) => COLOUR_OF[id] === c));
    const other = (z) => (z === 'small' ? 'big' : 'small');
    const sz = (z) => SIZES[z].s * (0.94 + rnd() * 0.12);
    items = [];
    cs.forEach((c, i) => {
      const m = of(c);
      items.push(mk(m[0], sz(zs[i]), zs[i]));
      if (rnd() < 0.3 && m[1]) items.push(mk(m[1], sz(zs[i]), zs[i]));
      m.slice(0, 1 + (rnd() < 0.6 ? 1 : 0)).forEach((id) => items.push(mk(id, sz(other(zs[i])), other(zs[i]))));
    });
    const rest = shuffle(ids.filter((id) => !cs.includes(COLOUR_OF[id])));
    for (let i = 0; items.length < lv.count && rest.length; i++) { const z = rnd() < 0.5 ? 'small' : 'big'; items.push(mk(rest[i % rest.length], sz(z), z)); }
  }
  scatter(items, rnd);
  const order = shuffle(items);  // the pile's order: which sticker sits on top where two touch
  order.forEach((it) => { it.f = rnd() < 0.35; it.r = Math.round((rnd() - 0.5) * 26); it.got = -1; });
  const scenes = ART_DATA.scenes, last = store.get('scene', null);
  const scene = scenes.find((s) => s.id === sceneId) || pick(scenes.filter((s) => s.id !== last).length ? scenes.filter((s) => s.id !== last) : scenes);
  return { scene, level: lvl, items: order, slots: slots.map((s) => ({ ...s, got: -1 })), done: false };
}
// Spread the stickers over the scene (100 x 75), biggest first, each where it's furthest from the rest.
function scatter(items, rnd) {
  const placed = [];
  items.slice().sort((a, b) => b.s - a.s).forEach((it) => {
    const h = it.s / 2 + 1;
    let best = null, bq = -Infinity;
    for (let t = 0; t < 50; t++) {
      const x = h + rnd() * (100 - 2 * h), y = h + rnd() * (75 - 2 * h);
      let q = 100;
      placed.forEach((o) => { q = Math.min(q, Math.hypot(o.x - x, (o.y - y) * 1.15) - (o.s + it.s) * 0.5); });
      if (q > bq) { bq = q; best = [x, y]; }
    }
    it.x = best[0];
    it.y = best[1];
    placed.push(it);
  });
}

/* ---------- saving: a round left halfway is still there next time ---------- */

const level = () => { const n = store.get('level', 4); return LEVELS.some((x) => x.n === n) ? n : 4; };
function save() {
  if (!R) return;
  store.set('round', {
    scene: R.scene.id, level: R.level, done: R.done,
    items: R.items.map((it) => ({ id: it.id, x: +it.x.toFixed(2), y: +it.y.toFixed(2), s: +it.s.toFixed(2), z: it.z || null, f: it.f ? 1 : 0, r: it.r, got: it.got })),
    slots: R.slots.map(({ t, id, kind, colour, size }) => ({ t, id, kind, colour, size })),
  });
}
// A saved round, if it's whole and can still be finished; anything else means a new one.
function restore() {
  const s = store.get('round', null);
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.done === true) return null;
  const scene = ART_DATA.scenes.find((x) => x.id === s.scene), num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  if (!scene || !LEVELS.some((x) => x.n === s.level) || !Array.isArray(s.items) || !Array.isArray(s.slots) || s.slots.length !== 3) return null;
  if (s.items.length < 3 || s.items.length > 40) return null;
  const items = [];
  for (const o of s.items) {
    if (!o || !named(o.id) || !num(o.x, 0, 100) || !num(o.y, 0, 75) || !num(o.s, 4, 30) || !num(o.r, -90, 90) || !(o.got === -1 || [0, 1, 2].includes(o.got))) return null;
    if (o.z != null && !SIZES[o.z]) return null;
    items.push({ id: o.id, x: o.x, y: o.y, s: o.s, z: o.z || undefined, f: !!o.f, r: o.r, got: o.got });
  }
  const slots = [];
  for (const o of s.slots) {
    if (!o) return null;
    if ((o.t === 'id' || o.t === 'same') && named(o.id)) slots.push({ t: o.t, id: o.id, got: -1 });
    else if (o.t === 'kind' && Object.hasOwn(KINDS, o.kind)) slots.push({ t: o.t, kind: o.kind, got: -1 });
    else if (o.t === 'feat' && Object.hasOwn(COLOURS, o.colour) && Object.hasOwn(SIZES, o.size)) slots.push({ t: o.t, colour: o.colour, size: o.size, got: -1 });
    else return null;
  }
  for (const [k, it] of items.entries()) {
    if (it.got < 0) continue;
    const sl = slots[it.got];
    if (sl.got >= 0 || !fits(sl, it)) return null;
    sl.got = k;
  }
  // every empty place on the card still has a sticker to fill it
  const left = items.filter((it) => it.got < 0);
  if (slots.some((sl) => sl.got < 0 && !left.some((it) => fits(sl, it)))) return null;
  if (slots.every((sl) => sl.got >= 0)) return null;
  return { scene, level: s.level, items, slots, done: false };
}

/* ---------- drawing and laying out: the scene as big as fits, the card beside it or under it ---------- */

function emblem(sl) {
  if (sl.t === 'feat') {
    const k = sl.size === 'small' ? 0.46 : 0.92;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 50) scale(${k}) translate(-50 -50)">` +
      `<path d="${BLOB}" fill="${COLOURS[sl.colour].hex}" stroke="#2A3350" stroke-width="${(4.5 / k).toFixed(1)}" stroke-linejoin="round"/>` +
      '<ellipse cx="36" cy="34" rx="9" ry="6" transform="rotate(-30 36 34)" fill="#fff" opacity=".55"/></g></svg>';
  }
  return EMBLEMS[sl.kind] || '';
}
function renderCard() {
  G.card.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  G.slots.forEach((b, i) => {
    const sl = R.slots[i];
    b.dataset.want = sl.t === 'feat' ? `feat:${sl.colour}:${sl.size}` : sl.t === 'kind' ? 'kind:' + sl.kind : 'id:' + sl.id;
    b.querySelector('.ss-want').innerHTML = sl.t === 'id' || sl.t === 'same' ? '<canvas></canvas>' : emblem(sl);
    b.classList.toggle('got', sl.got >= 0);
    if (sl.got >= 0) b.dataset.got = sl.got; else delete b.dataset.got;
    b.setAttribute('aria-label', tr(slotWords(sl)));
    sl.painted = 0;
  });
}
function paintSlot(i) {
  const sl = R.slots[i], b = G.slots[i], q = G.q, cv = b.querySelector('.ss-want canvas');
  b.classList.toggle('got', sl.got >= 0);
  if (sl.painted === q) return;
  sl.painted = q;
  const fit = (canvas, a, L) => { const d = stickerDims(a); paintSticker(canvas, a, d.w >= d.h ? L : (L * d.w) / d.h, d.h >= d.w ? L : (L * d.h) / d.w, false); };
  if (cv) fit(cv, STICKS.get(sl.id), Math.round(q * 0.76));
  const got = b.querySelector('.ss-got');
  if (sl.got >= 0) fit(got, STICKS.get(R.items[sl.got].id), Math.round(q * 0.8));
  else got.width = got.height = 0;
}
function makeItems() {
  G.items.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  G.items.textContent = '';
  R.items.forEach((it, k) => {
    it.k = k;
    it.el = document.createElement('canvas');
    it.el.className = 'ss-item';
    it.el.dataset.id = it.id;
    it.el.dataset.k = k;
    if (COLOUR_OF[it.id]) it.el.dataset.colour = COLOUR_OF[it.id];
    if (it.z) it.el.dataset.size = it.z;
    it.el.dataset.kinds = Object.keys(KINDS).filter((x) => KINDS[x].has.includes(it.id)).join(' ');
    it.el.hidden = it.got >= 0;
    it.painted = '';
    G.items.append(it.el);
  });
}
function placeItem(it) {
  const a = STICKS.get(it.id), d = stickerDims(a), Lp = it.s * G.k;
  const w = Math.max(10, Math.round(d.w >= d.h ? Lp : (Lp * d.w) / d.h)), h = Math.max(10, Math.round(d.h >= d.w ? Lp : (Lp * d.h) / d.w));
  const key = `${w}x${h}`;
  if (it.painted !== key) { paintSticker(it.el, a, w, h, it.f); it.painted = key; }
  it.w = w;
  it.h = h;
  it.cx = G.ox + it.x * G.k;
  it.cy = G.oy + it.y * G.k;
  it.el.style.transform = `translate(${(it.cx - w / 2).toFixed(1)}px, ${(it.cy - h / 2).toFixed(1)}px) rotate(${it.r}deg)`;
}
function layout() {
  if (!G || !G.shown || !R) return;
  const st = G.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 80 || H < 80) return;
  landAll();
  stopHand();
  // a wiggle or a pop-in holds the old place: let it go
  R.items.forEach((it) => it.el.getAnimations().forEach((a) => a.cancel()));
  const m = 8, gap = Math.round(clamp(Math.min(W, H) * 0.025, 10, 22)), cp = 10, sg = 10;
  // the card beside the scene, or under it: whichever leaves the scene bigger
  const qa = Math.floor(clamp(Math.min((H - 2 * m - 2 * cp - 3 * sg) / 3.6, W * 0.17, 170), 56, 170));
  const swA = Math.min(W - 2 * m - gap - (qa + 2 * cp), ((H - 2 * m) * 4) / 3);
  const qb = Math.floor(clamp(Math.min((W - 2 * m - 2 * cp - 3 * sg) / 3.6, H * 0.17, 170), 56, 170));
  const swB = Math.min(W - 2 * m, ((H - 2 * m - gap - (qb + 2 * cp)) * 4) / 3);
  const beside = swA >= swB;
  const sw = Math.floor(beside ? swA : swB), sh = Math.round((sw * 3) / 4);
  let q = beside ? qa : qb;
  if (!beside) q = Math.floor(clamp(Math.min(H - 2 * m - gap - sh - 2 * cp, (W - 2 * m - 2 * cp - 3 * sg) / 3.5), 56, 230));
  const gl = Math.round(q * (beside ? 0.6 : 0.5)), cw = beside ? q + 2 * cp : 2 * cp + gl + 3 * q + 3 * sg, ch = beside ? 2 * cp + gl + 3 * q + 3 * sg : q + 2 * cp;
  let ox, oy, cx, cy;
  if (beside) {
    ox = Math.round((W - sw - gap - cw) / 2);
    oy = Math.round((H - sh) / 2);
    cx = ox + sw + gap;
    cy = Math.round((H - ch) / 2);
  } else {
    ox = Math.round((W - sw) / 2);
    oy = Math.round((H - sh - gap - ch) / 2);
    cx = Math.round((W - cw) / 2);
    cy = oy + sh + gap;
  }
  Object.assign(G, { W, H, sw, sh, ox, oy, k: sw / 100, q });
  const c = fitCanvas(G.scene, sw, sh);
  c.scale(G.k, G.k);
  c.beginPath();
  c.rect(0, 0, 100, 75);
  c.clip();
  drawArt(c, R.scene, R.scene, null, 1.3 / G.k);
  G.scene.style.transform = `translate(${ox}px, ${oy}px)`;
  R.items.forEach(placeItem);
  G.card.classList.toggle('row', !beside);
  G.card.style.setProperty('--q', q + 'px');
  G.card.style.setProperty('--gl', gl + 'px');
  G.card.style.transform = `translate(${cx}px, ${cy}px)`;
  R.slots.forEach((_, i) => paintSlot(i));
}

/* ---------- playing ---------- */

// The sticker under a finger: where two overlap, the one whose middle is nearer. A near miss still counts.
function itemAt(x, y) {
  let best = null, bq = Infinity;
  R.items.forEach((it) => {
    if (it.got >= 0) return;
    const dx = Math.abs(x - it.cx) - it.w / 2, dy = Math.abs(y - it.cy) - it.h / 2;
    if (Math.max(dx, dy) > 18) return;
    const q = Math.hypot((x - it.cx) / it.w, (y - it.cy) / it.h) + (dx > 0 || dy > 0 ? 1 : 0);
    if (q < bq) { bq = q; best = it; }
  });
  return best;
}
function onDown(e) {
  if (!R || R.done || !G.k || e.target.closest('.ss-card') || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const b = G.el.stage.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (x < G.ox - 16 || y < G.oy - 16 || x > G.ox + G.sw + 16 || y > G.oy + G.sh + 16) return;
  e.preventDefault();
  G.idle = 0;
  armHint();
  const it = itemAt(x, y);
  if (!it) return;
  const sl = R.slots.find((s) => s.got < 0 && fits(s, it));
  if (!sl) { nope(it); return; }
  take(it, R.slots.indexOf(sl));
}
// Not one of the things on the card: a soft "uh-oh" and a little shake.
function nope(it) {
  sfx.oops();
  if (!REDUCED) it.el.animate([0, -9, 8, -5, 3, 0].map((d) => ({ transform: `${it.el.style.transform} rotate(${d}deg)` })), { duration: 480, easing: 'ease-in-out' });
}
function take(it, i) {
  const sl = R.slots[i];
  it.got = i;
  sl.got = it.k;
  G.slots[i].dataset.got = it.k;
  if (!store.get('taught', false)) store.set('taught', true);
  stopHand();
  clearPings();
  save();
  sfx.ssTake(R.slots.filter((s) => s.got >= 0).length);
  const sb = G.el.stage.getBoundingClientRect();
  sparkle(sb.left + it.cx, sb.top + it.cy, SPARKS, 7, Math.max(36, it.w * 0.6));
  G.el.stage.dataset.found = R.slots.filter((s) => s.got >= 0).length;
  fly(it, i);
  if (R.slots.every((s) => s.got >= 0)) {
    R.done = true;
    save();
    clearTimeout(G.timer);
    G.finish = setTimeout(finish, REDUCED ? 500 : 1100);
  } else say(itemWords(it));
}
// The sticker lifts off the scene and flies into its place on the card.
function fly(it, i) {
  const b = G.slots[i].getBoundingClientRect(), sb = G.el.stage.getBoundingClientRect();
  const tx = b.left - sb.left + b.width / 2, ty = b.top - sb.top + b.height / 2, sc = (G.q * 0.8) / Math.max(it.w, it.h);
  const landed = () => land(it, i);
  if (REDUCED) { landed(); return; }
  it.el.classList.add('flying');
  const from = it.el.style.transform, at = (x, y, r, s) => `translate(${(x - it.w / 2).toFixed(1)}px, ${(y - it.h / 2).toFixed(1)}px) rotate(${r}deg) scale(${s})`;
  const a = it.el.animate([
    { transform: from },
    { transform: at(it.cx, it.cy - 18, 0, 1.25), offset: 0.28 },
    { transform: at(tx, ty, 0, sc) },
  ], { duration: 720, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
  a.onfinish = a.oncancel = landed;
  G.flights.set(it, a);
}
function land(it, i) {
  const a = G.flights.get(it);
  if (a) { G.flights.delete(it); a.onfinish = a.oncancel = null; a.cancel(); }
  if (it.landed) return;
  it.landed = true;
  it.el.hidden = true;
  it.el.classList.remove('flying');
  if (!R || R.slots[i].got !== it.k) return;
  R.slots[i].painted = 0;
  paintSlot(i);
  const b = G.slots[i];
  if (!REDUCED) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
  if (G.shown) { sfx.ssLand(i); sparkle(...mid(b), SPARKS, 9, b.offsetWidth * 0.62); }
}
// Anything still flying lands at once (the screen turned, she left).
function landAll() { [...G.flights.keys()].forEach((it) => land(it, it.got)); }
function finish() {
  if (!G || !G.shown || !R || !R.done) return;
  sfx.fanfare();
  confetti([...new Set(R.items.filter((it) => it.got >= 0).flatMap((it) => STICKS.get(it.id).colors.slice(0, 2))), ...SPARKS]);
  showDone(true);
  setTimeout(() => { if (G.shown && R && R.done) say(WORDS.done); }, 500);
}
function showDone(fresh) {
  G.done.show(WORDS.done, fresh);
  G.el.stage.dataset.state = 'done';
}

/* ---------- hints: a sticker that fits wiggles after a quiet spell; at first a hand shows what to do ---------- */

function armHint() {
  clearTimeout(G.timer);
  if (!R || R.done || !G.shown) return;
  G.timer = setTimeout(hint, G.idle ? 18000 : 12000);
}
function matchFor(sl) {
  const m = R.items.filter((it) => it.got < 0 && fits(sl, it));
  return m[(Math.random() * m.length) | 0];
}
function hint() {
  if (!G.shown || !R || R.done) return;
  const i = R.slots.findIndex((s) => s.got < 0);
  const it = i >= 0 && matchFor(R.slots[i]);
  if (!it) return;
  G.idle++;
  pulse(i);
  ping(it);
  sfx.ssHint();
  say(slotWords(R.slots[i]));
  armHint();
}
function pulse(i) {
  if (!REDUCED) G.slots[i].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 700, iterations: 2, easing: 'ease-in-out' });
}
// A ring of light round a sticker, and a wiggle.
function ping(it) {
  clearPings();
  const p = document.createElement('i');
  p.className = 'ss-ping';
  const r = Math.max(it.w, it.h) * 0.62 + 6;
  p.style.left = (it.cx - r).toFixed(1) + 'px';
  p.style.top = (it.cy - r).toFixed(1) + 'px';
  p.style.width = p.style.height = (2 * r).toFixed(1) + 'px';
  G.el.stage.append(p);
  G.pingOff = setTimeout(clearPings, 3400);
  if (!REDUCED) it.el.animate([0, -10, 10, -7, 5, 0].map((d, k) => ({ transform: `${it.el.style.transform} rotate(${d}deg) scale(${k % 5 ? 1.12 : 1})` })), { duration: 900, iterations: 2, easing: 'ease-in-out' });
}
function clearPings() {
  clearTimeout(G.pingOff);
  G.el.stage.querySelectorAll('.ss-ping').forEach((p) => p.remove());
}
// The first time: a hand goes from the card to a sticker that fits it and taps it.
function demo() {
  if (!G.shown || !R || R.done || store.get('taught', false) || R.slots.some((s) => s.got >= 0)) return;
  const it = matchFor(R.slots[0]);
  if (!it) return;
  const sb = G.el.stage.getBoundingClientRect(), b = G.slots[0].getBoundingClientRect();
  const fx = b.left - sb.left + b.width / 2, fy = b.top - sb.top + b.height / 2;
  const at = (x, y, s = 1) => `translate(${(x - 30).toFixed(1)}px, ${(y - 3).toFixed(1)}px) scale(${s})`;
  G.hand.hidden = false;
  pulse(0);
  if (REDUCED) { G.hand.style.transform = at(it.cx, it.cy); ping(it); G.handOff = setTimeout(stopHand, 2600); return; }
  G.handAnim = G.hand.animate([
    { transform: at(fx, fy), opacity: 0 },
    { transform: at(fx, fy), opacity: 1, offset: 0.12 },
    { transform: at(it.cx, it.cy), opacity: 1, offset: 0.5 },
    { transform: at(it.cx, it.cy, 0.86), opacity: 1, offset: 0.6 },
    { transform: at(it.cx, it.cy), opacity: 1, offset: 0.7 },
    { transform: at(it.cx, it.cy, 0.86), opacity: 1, offset: 0.78 },
    { transform: at(it.cx, it.cy), opacity: 1, offset: 0.86 },
    { transform: at(it.cx, it.cy), opacity: 0 },
  ], { duration: 2800, easing: 'ease-in-out', fill: 'both' });
  G.handAnim.onfinish = stopHand;
  G.handOff = setTimeout(() => ping(it), 1500);
}
function stopHand() {
  if (!G) return;
  clearTimeout(G.handOff);
  if (G.handAnim) { G.handAnim.onfinish = null; G.handAnim.cancel(); G.handAnim = null; }
  G.hand.hidden = true;
}

/* ---------- rounds ---------- */

function startRound(r, fresh = true) {
  stopRound();
  R = r;
  R.fresh = fresh;
  store.set('scene', R.scene.id);
  save();
  G.done.hide();
  G.idle = 0;
  G.el.stage.dataset.state = R.done ? 'done' : 'play';
  G.el.stage.dataset.scene = R.scene.id;
  G.el.stage.dataset.found = R.slots.filter((s) => s.got >= 0).length;
  makeItems();
  renderCard();
  G.ready = true;
  play();
}
function play() {
  layout();
  if (R.done) { showDone(false); return; }
  if (R.fresh) {
    R.fresh = false;
    say(cardWords());
    if (!REDUCED) R.items.forEach((it) => { if (it.got < 0) it.el.animate([{ opacity: 0, transform: `${it.el.style.transform} scale(.4)` }, { opacity: 1, transform: it.el.style.transform }], { duration: 320, delay: 40 + Math.random() * 380, easing: 'cubic-bezier(.3, 1.5, .5, 1)', fill: 'backwards' }); });
  }
  clearTimeout(G.demoTimer);
  if (!store.get('taught', false)) G.demoTimer = setTimeout(demo, 2200);
  armHint();
}
function stopRound() {
  if (!G) return;
  clearTimeout(G.timer);
  clearTimeout(G.finish);
  clearTimeout(G.demoTimer);
  clearPings();
  stopHand();
  if (R) landAll();
}
function renderLevels() {
  const icon = (x) => `<svg viewBox="0 0 40 40" aria-hidden="true">${LEVEL_ICONS[x.n]}</svg>`;
  renderSizes(G.sizes, LEVELS, level(), icon, (x) => tr(WORDS.level[LEVELS.indexOf(x)]), (n) => {
    store.set('level', n);
    renderLevels();
    startRound(makeRound(n, R ? R.scene.id : null));
  });
}

const OUTLINE = 'stroke="#2A3350" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const BLOB = 'M52 10c15-1 28 8 33 21 5 12 1 21 5 31 4 11-4 23-17 26-11 3-17 9-30 6-13-3-22-13-27-25-5-13-2-27 7-38 8-11 16-20 29-21z';
// The kinds as pictures: a paw for animals, a bug, a sweet, a cloud, a snowflake, a tiara and a toy block.
const EMBLEMS = {
  animal: `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#B9783F" ${OUTLINE}><ellipse cx="50" cy="66" rx="23" ry="19"/>` +
    '<ellipse cx="22" cy="42" rx="9" ry="11.5" transform="rotate(-24 22 42)"/><ellipse cx="39" cy="25" rx="9" ry="12" transform="rotate(-8 39 25)"/>' +
    '<ellipse cx="61" cy="25" rx="9" ry="12" transform="rotate(8 61 25)"/><ellipse cx="78" cy="42" rx="9" ry="11.5" transform="rotate(24 78 42)"/></g>' +
    '<ellipse cx="42" cy="60" rx="7" ry="4" fill="#fff" opacity=".35"/></svg>',
  bug: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M42 22c-4-9-10-12-16-12M58 22c4-9 10-12 16-12M28 46H12M28 62l-14 8M72 46h16M72 62l14 8M30 78l-10 10M70 78l10 10" fill="none" ${OUTLINE}/>` +
    `<circle cx="50" cy="28" r="12" fill="#3A3F52" ${OUTLINE}/><ellipse cx="50" cy="62" rx="24" ry="28" fill="#57C15A" ${OUTLINE}/>` +
    '<path d="M50 36v54" stroke="#2A3350" stroke-width="3.5"/><circle cx="39" cy="54" r="5" fill="#3E9B4F"/><circle cx="61" cy="70" r="5" fill="#3E9B4F"/></svg>',
  sweet: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 50L8 32l4 18-4 18z" fill="#FFD447" ${OUTLINE}/><path d="M70 50l22-18-4 18 4 18z" fill="#FFD447" ${OUTLINE}/>` +
    `<ellipse cx="50" cy="50" rx="25" ry="21" fill="#FF7FB0" ${OUTLINE}/><path d="M38 33c-7 11-7 23 0 34M52 30c-7 13-7 27 0 40M64 34c-6 10-6 22 0 32" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>`,
  sky: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M70 14a20 20 0 1 0 14 30 16 16 0 0 1-14-30z" fill="#FFF1A8" ${OUTLINE}/>` +
    `<path d="M26 76c-10 0-16-7-16-15s7-15 16-14c1-12 11-20 22-19 9 1 16 7 18 15 10-1 19 6 19 16 0 10-8 17-18 17z" fill="#fff" ${OUTLINE}/></svg>`,
  xmas: '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke-linecap="round" fill="none">' +
    [0, 60, 120].map((a) => `<g transform="rotate(${a} 50 50)"><path d="M50 10v80M40 18l10 10 10-10M40 82l10-10 10 10" stroke="#2A3350" stroke-width="11"/><path d="M50 10v80M40 18l10 10 10-10M40 82l10-10 10 10" stroke="#7FD3F5" stroke-width="5.5"/></g>`).join('') +
    `</g><circle cx="50" cy="50" r="8" fill="#fff" ${OUTLINE}/></svg>`,
  royal: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 60l-2 26h9l3-20z" fill="#7FC8F0" ${OUTLINE}/>` +
    `<path d="M12 46c0-8 9-10 15-6 12 9 22 19 40 19 14 0 25 4 25 14 0 6-5 9-12 9H46c-8 0-14-6-19-14l-6-1c-6-2-9-10-9-21z" fill="#BFE9FF" ${OUTLINE}/>` +
    `<path d="M24 50c10 8 22 16 38 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="58" r="7" fill="#FF7AB6" ${OUTLINE}/>` +
    '<path d="M84 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFD447"/></svg>',
  toy: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 34l16-14h44L66 34z" fill="#FFD447" ${OUTLINE}/><path d="M66 34l16-14v44L66 80z" fill="#4BA6E6" ${OUTLINE}/>` +
    `<rect x="22" y="34" width="44" height="46" rx="3" fill="#EF3E5C" ${OUTLINE}/><path d="M44 46l3.5 7.5 8 1-6 5.5 1.6 8L44 64l-7.1 4 1.6-8-6-5.5 8-1z" fill="#fff"/></svg>`,
};
const GLASS = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M62 62l24 24" stroke="#2A3350" stroke-width="17" stroke-linecap="round"/>` +
  '<path d="M62 62l24 24" stroke="#FF8A33" stroke-width="10" stroke-linecap="round"/>' +
  `<circle cx="42" cy="42" r="30" fill="#8E5CE6" ${OUTLINE}/><circle cx="42" cy="42" r="21" fill="#E6F6FF" ${OUTLINE}/><path d="M30 34a14 14 0 0 1 10-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
const STAR_FACE = (x, y, R) => `<path d="${starD(x, y, R, R * 0.48)}" fill="#FFD447" stroke="#2A3350" stroke-width="${(R / 9).toFixed(2)}" stroke-linejoin="round"/>` +
  `<circle cx="${x - R * 0.25}" cy="${y}" r="${R * 0.08}" fill="#2A3350"/><circle cx="${x + R * 0.25}" cy="${y}" r="${R * 0.08}" fill="#2A3350"/>`;
const LEVEL_ICONS = {
  4: STAR_FACE(20, 21.5, 17),
  5: STAR_FACE(9.5, 24, 8.4) + STAR_FACE(20, 15, 8.4) + STAR_FACE(30.5, 24, 8.4),
  6: `<path d="${BLOB}" transform="translate(2 18) scale(.17)" fill="#FF7FB0" stroke="#2A3350" stroke-width="12"/><path d="${BLOB}" transform="translate(13 5) scale(.27)" fill="#4BA6E6" stroke="#2A3350" stroke-width="8"/>`,
};
const HAND = `<svg viewBox="0 0 60 72" aria-hidden="true"><path d="M24 7c0-3.6 2.7-6.3 6-6.3s6 2.7 6 6.3v23.5c1.2-2.4 3.6-3.6 6-3 2.6.6 4.2 2.8 4.3 5.4 1.3-1.8 3.6-2.6 5.8-2 2.4.7 3.9 3 3.9 5.5v14.3C56 64 47.6 71 38.4 71H33c-6.4 0-11.3-3-14.5-8.5L7.6 44.2c-1.7-3-.8-6.6 2-8.2 2.8-1.6 6.3-.7 8 2L24 46z" fill="#fff" stroke="#2A3350" stroke-width="3" stroke-linejoin="round"/><path d="M36 30v10M46.3 33v8" fill="none" stroke="#2A3350" stroke-width="2.5" stroke-linecap="round"/></svg>`;

const P = '#game-sticker-seek';
addGame({
  id: 'sticker-seek',
  name: { en: 'Sticker Seek', pt: 'Caça aos Autocolantes' },
  tile: {
    color: '#FFF0CF',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <g transform="rotate(-14 96 26)"><path d="${heartD(96, 28, 13)}" ${DIECUT}/><path d="${heartD(96, 28, 13)}" fill="#EF3E5C" ${INKLINE}/></g>
      <g transform="rotate(10 22 96)"><circle cx="22" cy="96" r="12" ${DIECUT}/><circle cx="22" cy="96" r="12" fill="#4BA6E6" ${INKLINE}/><path d="M12 93q10 7 20 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>
      <path d="M77 77l26 26" stroke="#2A3350" stroke-width="17" stroke-linecap="round"/><path d="M77 77l26 26" stroke="#FF8A33" stroke-width="10" stroke-linecap="round"/>
      <circle cx="54" cy="54" r="36" fill="#8E5CE6" ${INKLINE}/><circle cx="54" cy="54" r="27" fill="#E6F6FF" ${INKLINE}/>
      <path d="${starD(54, 56, 19, 9)}" fill="#FFD447" ${INKLINE}/>
      <circle cx="49" cy="56" r="2.2" fill="#2A3350"/><circle cx="59" cy="56" r="2.2" fill="#2A3350"/><path d="M50 62q4 3.5 8 0" fill="none" ${INKLINE}/>
      <path d="M36 42a20 20 0 0 1 12-11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
  },
  css: `
    ${P} .ss-scene { position: absolute; left: 0; top: 0; border-radius: 14px; box-shadow: var(--shadow); background: var(--paper); }
    ${P} .ss-items { position: absolute; left: 0; top: 0; pointer-events: none; }
    ${P} .ss-item { position: absolute; left: 0; top: 0; transform-origin: 50% 50%; pointer-events: none; filter: drop-shadow(0 3px 3px rgba(30, 41, 68, .3)); }
    ${P} .ss-item.flying { z-index: 20; filter: drop-shadow(0 10px 10px rgba(30, 41, 68, .35)); }
    ${P} .ss-card { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 10px;
      border-radius: 22px; background: var(--card); box-shadow: var(--shadow); z-index: 10; }
    ${P} .ss-card.row { flex-direction: row; }
    ${P} .ss-glass { width: var(--gl); height: var(--gl); flex: none; }
    ${P} .ss-glass svg { width: 100%; height: 100%; }
    ${P} .ss-slot { appearance: none; position: relative; flex: none; width: var(--q); height: var(--q); padding: 0; border: 0; border-radius: 18px; cursor: pointer;
      display: grid; place-items: center; background: var(--paper); box-shadow: inset 0 0 0 3px rgba(30, 41, 68, .14); touch-action: manipulation; }
    ${P} .ss-slot::after { content: ""; position: absolute; inset: 6px; border-radius: 14px; border: 3px dashed rgba(30, 41, 68, .22); pointer-events: none; }
    ${P} .ss-want, ${P} .ss-got { grid-area: 1 / 1; display: grid; place-items: center; pointer-events: none; }
    ${P} .ss-want { width: 76%; height: 76%; }
    ${P} .ss-want canvas { opacity: .5; filter: saturate(.75); }
    ${P} .ss-want svg { width: 100%; height: 100%; }
    ${P} .ss-slot.got { background: #FFF4CC; box-shadow: inset 0 0 0 4px var(--sun); }
    ${P} .ss-slot.got::after, ${P} .ss-slot.got .ss-want { display: none; }
    ${P} .ss-slot:not(.got) .ss-got { display: none; }
    ${P} .ss-tick { position: absolute; right: -7px; top: -7px; width: 30px; height: 30px; border-radius: 50%; display: none; place-items: center;
      background: var(--sun); color: #fff; box-shadow: var(--gloss), 0 2px 4px rgba(30, 41, 68, .3); }
    ${P} .ss-tick svg { width: 20px; height: 20px; }
    ${P} .ss-slot.got .ss-tick { display: grid; }
    ${P} .ss-ping { position: absolute; border-radius: 50%; pointer-events: none; z-index: 6; border: 5px solid var(--sun);
      box-shadow: 0 0 0 3px rgba(255, 255, 255, .75), 0 0 22px 4px rgba(255, 200, 61, .85); animation: ss-pulse 1.1s ease-in-out 3 both; }
    @keyframes ss-pulse { 0%, 100% { transform: scale(.85); opacity: 0; } 50% { transform: scale(1.05); opacity: 1; } }
    @media (max-width: 520px) { ${P} .bar-title h2 { visibility: hidden; } }
    ${P} .ss-hand { position: absolute; left: 0; top: 0; width: 60px; height: 72px; pointer-events: none; z-index: 30; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
    ${P} .ss-hand svg { width: 100%; height: 100%; }
  `,
  sounds: {
    // a sticker picked off the scene: a pop and a bell, a little higher for each one on the card
    ssTake: (m, t0, n) => { bubble(m, t0, penta(4 + n * 2), 0.1); bell(m, t0 + 0.05, penta(6 + n * 2), 0.07, 0.8); },
    // it lands on the card: a soft pat and a sparkle
    ssLand: (m, t0, i) => { blip(m, t0, { f: 300, to: 180, vol: 0.18, dur: 0.09, rise: 0.002 }); for (let k = 0; k < 3; k++) bell(m, t0 + 0.04 + k * 0.06, penta(8 + i + k * 2), 0.04, 0.6); },
    // a hint: a soft twinkle
    ssHint: (m, t0) => { bell(m, t0, penta(9), 0.035, 0.8); bell(m, t0 + 0.16, penta(11), 0.03, 0.9); },
  },
  build(el) {
    G = { el, shown: false, ready: false, idle: 0, flights: new Map(), k: 0, q: 0 };
    el.stage.innerHTML = `<canvas class="ss-scene"></canvas><div class="ss-items"></div>
      <div class="ss-card" role="group"><span class="ss-glass">${GLASS}</span>
        ${[0, 1, 2].map((i) => `<button class="ss-slot" type="button" data-i="${i}"><span class="ss-want"></span><canvas class="ss-got"></canvas><span class="ss-tick">${STAR}</span></button>`).join('')}
      </div><div class="ss-hand" hidden>${HAND}</div>`;
    G.scene = el.stage.querySelector('.ss-scene');
    G.items = el.stage.querySelector('.ss-items');
    G.card = el.stage.querySelector('.ss-card');
    G.slots = [...el.stage.querySelectorAll('.ss-slot')];
    G.hand = el.stage.querySelector('.ss-hand');
    G.done = donePanel(el.tray, [{ label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', primary: true, onClick: () => startRound(makeRound(level(), null)) }]);
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    el.tools.append(G.sizes);
    const words = () => {
      G.card.setAttribute('aria-label', tr(WORDS.card));
      if (R) G.slots.forEach((b, i) => b.setAttribute('aria-label', tr(slotWords(R.slots[i]))));
      renderLevels();
    };
    words();
    onLang(words);
    el.stage.addEventListener('pointerdown', onDown);
    G.slots.forEach((b, i) => b.addEventListener('click', () => {
      if (!R) return;
      G.idle = 0;
      armHint();
      sfx.pick(i + 3);
      say(slotWords(R.slots[i]));
      if (!REDUCED) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    }));
  },
  show(arg) {
    G.shown = true;
    renderLevels();
    const scene = arg && ART_DATA.scenes.find((s) => s.id === arg);
    if (scene && (!R || R.scene !== scene)) { startRound(makeRound(level(), scene.id)); return; }
    if (!R) { const s = restore(); startRound(s || makeRound(level(), null), !s); return; }
    // back again: everything is drawn afresh
    R.items.forEach((it) => { it.painted = ''; });
    R.slots.forEach((sl) => { sl.painted = 0; });
    play();
  },
  hide() {
    if (!G) return;
    G.shown = false;
    stopRound();
    // the drawings are a lot of memory for a hidden screen: they're drawn again when she comes back
    G.scene.width = G.scene.height = 0;
    G.el.stage.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
    if (R) { R.items.forEach((it) => { it.painted = ''; }); R.slots.forEach((sl) => { sl.painted = 0; }); }
  },
  layout,
});
