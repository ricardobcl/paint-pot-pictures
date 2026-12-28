// games/bakery.js: Paint Pot Bakery. She makes a cake at a counter (a tin shape, layers, a sponge flavour, icing,
// toppings dragged on, and lines piped with an icing pen) and bakes it in the oven; or cupcakes or cookies, baked first,
// then iced and topped one by one, with a bell rung when they're done. In free mode she shows it off and it joins the
// shelf; with customers, each shows what it wants in a thought bubble, is delighted when it gets it, and pays coins into
// a jar. Now and then a customer has a birthday: candles to count, a song, and the flames to blow out. Coins unlock
// toppings.
const store = gameStore('bakery');
let G = null;   // this game's state once built

/* ---------- what cakes are made of ---------- */
const SHAPES = ['round', 'square', 'heart'];
const FROSTS = [
  { id: 'pink', top: '#FF9CC2', side: '#F47AAB', name: { en: 'Pink icing', pt: 'Cobertura cor-de-rosa' } },
  { id: 'choc', top: '#8E5B3B', side: '#744428', name: { en: 'Chocolate icing', pt: 'Cobertura de chocolate' } },
  { id: 'white', top: '#FFFFFF', side: '#DCE4F2', name: { en: 'White icing', pt: 'Cobertura branca' } },
  { id: 'mint', top: '#9BE3C1', side: '#6FCDA2', name: { en: 'Mint icing', pt: 'Cobertura de menta' } },
  { id: 'blue', top: '#A3CCFF', side: '#78AEF4', name: { en: 'Blueberry icing', pt: 'Cobertura de mirtilo' } },
  { id: 'lilac', top: '#D2B7F8', side: '#B394EC', name: { en: 'Lavender icing', pt: 'Cobertura de lavanda' } },
];
// Toppings; `at` is how many coins in the jar bring it out (0: always there).
const TOPS = [
  { id: 'strawberry', at: 0, name: { en: 'Strawberry', pt: 'Morango' } },
  { id: 'cherry', at: 0, name: { en: 'Cherry', pt: 'Cereja' } },
  { id: 'candle', at: 0, name: { en: 'Candle', pt: 'Vela' } },
  { id: 'star', at: 0, name: { en: 'Star', pt: 'Estrela' } },
  { id: 'sprinkles', at: 0, name: { en: 'Sprinkles', pt: 'Granulado' } },
  { id: 'heart', at: 8, name: { en: 'Heart', pt: 'Coração' } },
  { id: 'flower', at: 20, name: { en: 'Flower', pt: 'Flor' } },
  { id: 'crown', at: 36, name: { en: 'Crown', pt: 'Coroa' } },
  { id: 'gummy', at: 46, name: { en: 'Gummy bear', pt: 'Ursinho de goma' } },
  { id: 'rainbow', at: 58, name: { en: 'Rainbow', pt: 'Arco-íris' } },
  { id: 'horn', at: 72, name: { en: 'Unicorn horn', pt: 'Chifre de unicórnio' } },
  { id: 'butterfly', at: 88, name: { en: 'Butterfly', pt: 'Borboleta' } },
];
const TOP_IDS = TOPS.map((t) => t.id);
const ORDER_TOPS = ['strawberry', 'cherry', 'candle', 'star', 'sprinkles'];
const CUSTOMERS = ['bunny', 'bear', 'cat', 'fox', 'panda', 'princess', 'unicorn', 'dragon'];
// The sponge's flavour, as it is before baking (raw) and after; strawberry has specks of fruit in it.
const SPONGES = [
  { id: 'vanilla', raw: { top: '#FFF1CC', side: '#FBE0A4' }, baked: { top: '#F8C985', side: '#E8A257' }, name: { en: 'Vanilla sponge', pt: 'Massa de baunilha' } },
  { id: 'choc', raw: { top: '#C99B78', side: '#B07A55' }, baked: { top: '#A26B49', side: '#8A5636' }, name: { en: 'Chocolate sponge', pt: 'Massa de chocolate' } },
  { id: 'berry', raw: { top: '#FFD6DD', side: '#FBB8C5' }, baked: { top: '#F9B3BF', side: '#EC93A6' }, specks: '#E0384F', name: { en: 'Strawberry sponge', pt: 'Massa de morango' } },
];
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];   // about her age: 4, 5, 6 and up
const TABS = ['shape', 'tiers', 'sponge', 'frost', 'tops', 'pen'];   // the tray's tabs, for a cake
const ALL_TABS = ['shape', 'tiers', 'sponge', 'batter', 'cutter', 'frost', 'tops', 'pen'];   // and for cupcakes and cookies too
// The icing pen's colours. Its lines are kept with the cake as strokes, { c: colour, p: [x0, y0, x1, y1, …] }, in
// hundredths of the top layer's half width, seen from straight above (so they stay on the top when the cake changes
// shape or layers). A few, so a cake stays small in storage.
const INKS = [
  { c: '#FFFFFF', name: { en: 'White icing pen', pt: 'Manga de cobertura branca' } },
  { c: '#FF4F93', name: { en: 'Pink icing pen', pt: 'Manga de cobertura cor-de-rosa' } },
  { c: '#FFD12E', name: { en: 'Yellow icing pen', pt: 'Manga de cobertura amarela' } },
  { c: '#3DBB5A', name: { en: 'Green icing pen', pt: 'Manga de cobertura verde' } },
  { c: '#3C8FE8', name: { en: 'Blue icing pen', pt: 'Manga de cobertura azul' } },
  { c: '#5A3420', name: { en: 'Chocolate icing pen', pt: 'Manga de cobertura de chocolate' } },
];
// Cupcakes and cookies (see "cupcakes and cookies" below): what she can bake in free mode; the cookie cutters; the six
// places on the tin or tray, in bottom-tier widths from the cake's place (two rows of three, the back row higher), and
// the order they fill in (the front row first); the paper cases' colours; how flat cookies look (less squashed than a
// cake's top, so their shapes read); and cookie dough, raw and baked.
const KINDS = ['cake', 'cupcakes', 'cookies'];
const CUTTERS = ['round', 'heart', 'star', 'man'];
const SLOT_AT = [[-0.34, -0.26], [0, -0.26], [0.34, -0.26], [-0.34, 0], [0, 0], [0.34, 0]];
const FILL = [3, 4, 5, 0, 1, 2];
const LINERS = ['#FF9CC2', '#A3CCFF', '#FFE48A', '#9BE3C1', '#D2B7F8', '#FFC59E'];
const KC = 0.68;
const DOUGH = { raw: { top: '#F3D6A4', side: '#DDB57B' }, baked: { top: '#E9A65A', side: '#C4823F' } };
const PEN = { strokes: 24, points: 480, step: 3 };   // at most 24 lines and 480 points on a cake; a point every 3 hundredths
// Birthdays: how old a birthday customer is at each level (as many candles), and where a party hat sits on each
// customer: its brim's middle and its tilt, in the art's 100 x 100.
const AGES = { 4: [2, 3, 4, 5], 5: [3, 4, 5, 6], 6: [4, 5, 6, 7, 8] };
const HATS = { bunny: [61, 27, 26], bear: [50, 27, 0], cat: [50, 27, 0], fox: [50, 28, 0], panda: [50, 27, 0], princess: [68, 30, 34], unicorn: [68, 30, 32], dragon: [68, 30, 32] };
// Happy Birthday (the tune is in the public domain): [frequency, beats], in 3/4; and a bass note under some of them.
const TUNE = [[392, 0.75], [392, 0.25], [440, 1], [392, 1], [523.25, 1], [493.88, 2], [392, 0.75], [392, 0.25], [440, 1], [392, 1], [587.33, 1], [523.25, 2],
  [392, 0.75], [392, 0.25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440, 2], [698.46, 0.75], [698.46, 0.25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2.5]];
const BASS = { 2: 130.81, 5: 98, 8: 98, 11: 130.81, 14: 130.81, 17: 174.61, 21: 130.81, 23: 98, 24: 130.81 };
const BEAT = 0.26, TUNE_MS = Math.round(TUNE.reduce((s, n) => s + n[1], 0) * BEAT * 1000) + 300;
const ROUND = { 4: 3, 5: 3, 6: 2 };              // customers in a round
const MAX_TOPS = 30;
const INKC = '#2A3350', CREAM = '#FFFDF6';
const TIER_W = [1, 0.76, 0.54], TIER_H = 0.19, K = 0.36;   // tier widths and side height, in bottom-tier widths
const TOP_SIZE = { strawberry: 0.17, cherry: 0.16, candle: 0.17, star: 0.18, sprinkles: 0.2, heart: 0.17, flower: 0.18, crown: 0.19,
  gummy: 0.18, rainbow: 0.22, horn: 0.19, butterfly: 0.2 };
const NUM = { en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], pt: ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'] };

const T = {
  name: { en: 'Bakery', pt: 'Pastelaria' },
  free: { en: 'Make my own cake', pt: 'Fazer o meu bolo' },
  orders: { en: 'Cakes for customers', pt: 'Bolos para clientes' },
  lv4: { en: 'Easy: one thing to get right', pt: 'Fácil: uma coisa' },
  lv5: { en: 'Medium: a few things, and counting', pt: 'Médio: várias coisas, e contar' },
  lv6: { en: 'Harder: two customers to remember, and change', pt: 'Mais difícil: dois clientes para lembrar, e o troco' },
  reset: { en: 'New cake', pt: 'Bolo novo' },
  resetArmed: { en: 'Tap again', pt: 'Toca outra vez' },
  shape: { en: 'Cake tin', pt: 'Forma' },
  tiers: { en: 'Layers', pt: 'Andares' },
  sponge: { en: 'Sponge', pt: 'Massa' },
  helloBday: { en: "Hello! It's my birthday! Can you make me this cake?", pt: 'Olá! Hoje faço anos! Fazes-me este bolo?' },
  blow: { en: 'Blow out the candles!', pt: 'Sopra as velas!' },
  bday: { en: 'Happy birthday!', pt: 'Parabéns!' },
  pen: { en: 'Icing pen', pt: 'Manga de pasteleiro' },
  batter: { en: 'Cupcake cases', pt: 'Formas de cupcakes' },
  cutter: { en: 'Cookie cutters', pt: 'Cortadores de bolachas' },
  bell: { en: 'Ring the bell: all done', pt: 'Tocar a campainha: está pronto' },
  kind_cake: { en: 'A cake', pt: 'Um bolo' },
  kind_cupcakes: { en: 'Cupcakes', pt: 'Cupcakes' },
  kind_cookies: { en: 'Cookies', pt: 'Bolachas' },
  cup0: { en: 'Vanilla cupcake', pt: 'Cupcake de baunilha' },
  cup1: { en: 'Chocolate cupcake', pt: 'Cupcake de chocolate' },
  cup2: { en: 'Strawberry cupcake', pt: 'Cupcake de morango' },
  cut_round: { en: 'Round cookie', pt: 'Bolacha redonda' },
  cut_heart: { en: 'Heart cookie', pt: 'Bolacha em coração' },
  cut_star: { en: 'Star cookie', pt: 'Bolacha em estrela' },
  cut_man: { en: 'Gingerbread person', pt: 'Boneco de gengibre' },
  startCupcakes: { en: 'Fill the cases, bake them, then ice them!', pt: 'Enche as formas, põe-nas no forno e depois decora!' },
  startCookies: { en: 'Cut out cookies, bake them, then decorate them!', pt: 'Corta bolachas, põe-nas no forno e depois decora-as!' },
  helloCupcakes: { en: 'Hello! Can you make me these cupcakes?', pt: 'Olá! Fazes-me estes cupcakes?' },
  helloCookies: { en: 'Hello! Can you make me these cookies?', pt: 'Olá! Fazes-me estas bolachas?' },
  bakeCupcakes: { en: 'Yes! Now bake them!', pt: 'Isso! Agora põe-nos no forno!' },
  bakeCookies: { en: 'Yes! Now bake them!', pt: 'Isso! Agora põe-nas no forno!' },
  iceCupcakes: { en: 'Now ice the cupcakes!', pt: 'Agora decora os cupcakes!' },
  iceCookies: { en: 'Now ice the cookies!', pt: 'Agora decora as bolachas!' },
  ringIt: { en: 'Perfect! Now ring the bell!', pt: 'Perfeito! Agora toca a campainha!' },
  notYetTreat: { en: 'Not yet! Look at my picture.', pt: 'Ainda não! Olha para o meu desenho.' },
  showOffCupcakes: { en: 'Ta-da! What beautiful cupcakes!', pt: 'Tcharan! Que cupcakes tão bonitos!' },
  showOffCookies: { en: 'Ta-da! What beautiful cookies!', pt: 'Tcharan! Que bolachas tão bonitas!' },
  wowCupcakes: { en: 'What cupcakes!', pt: 'Que cupcakes!' },
  wowCookies: { en: 'What cookies!', pt: 'Que bolachas!' },
  undo: { en: 'Take the last line off', pt: 'Tirar a última linha' },
  frost: { en: 'Icing', pt: 'Cobertura' },
  tops: { en: 'Toppings', pt: 'Decorações' },
  round: { en: 'Round', pt: 'Redondo' },
  square: { en: 'Square', pt: 'Quadrado' },
  heart: { en: 'Heart', pt: 'Coração' },
  tier1: { en: 'One layer', pt: 'Um andar' },
  tier2: { en: 'Two layers', pt: 'Dois andares' },
  tier3: { en: 'Three layers', pt: 'Três andares' },
  oven: { en: 'Bake it in the oven', pt: 'Pôr no forno' },
  customer: { en: 'The customer', pt: 'O cliente' },
  coin: { en: 'A coin', pt: 'Uma moeda' },
  freeStart: { en: 'Make a cake, then bake it in the oven!', pt: 'Faz um bolo e depois põe-no no forno!' },
  hello: { en: 'Hello! Can you make me this cake?', pt: 'Olá! Fazes-me este bolo?' },
  helloTwo: { en: 'Hello! Remember our two cakes!', pt: 'Olá! Lembra-te dos nossos dois bolos!' },
  perfect: { en: 'Perfect! Now bake it!', pt: 'Perfeito! Agora põe-no no forno!' },
  notYet: { en: 'Not yet! Look at my cake.', pt: 'Ainda não! Olha para o meu bolo.' },
  thanks: { en: 'Yummy! Thank you!', pt: 'Que delícia! Obrigado!' },
  change: { en: 'Too many coins! Give the extra ones back.', pt: 'Moedas a mais! Devolve as que sobram.' },
  showOff: { en: 'Ta-da! What a beautiful cake!', pt: 'Tcharan! Que bolo tão bonito!' },
  newTop: { en: 'A new topping!', pt: 'Uma decoração nova!' },
  bakeAnother: { en: 'Bake another', pt: 'Fazer outro' },
  playAgain: { en: 'Play again', pt: 'Jogar outra vez' },
  done2: { en: 'Two happy customers!', pt: 'Dois clientes felizes!' },
  done3: { en: 'Three happy customers!', pt: 'Três clientes felizes!' },
  wow: { en: 'What a cake!', pt: 'Que bolo!' },
};

const plainCake = () => ({ shape: 'round', tiers: 1, sponge: 0, frost: -1, tops: [], baked: false });
const pick = (a) => a[(Math.random() * a.length) | 0];
// fem: counting something feminine in Portuguese (uma cereja, duas cerejas).
const num = (n, fem) => tr({ en: NUM.en[n] || String(n), pt: (fem && { 1: 'uma', 2: 'duas' }[n]) || NUM.pt[n] || String(n) });
const FEM_TOPS = ['cherry', 'candle', 'star'];

/* ---------- saved things: each read is checked, since storage can hold anything ---------- */
function goodCake(o) {
  if (!o || typeof o !== 'object') return null;
  const c = plainCake();
  if (SHAPES.includes(o.shape)) c.shape = o.shape;
  if ([1, 2, 3].includes(o.tiers)) c.tiers = o.tiers;
  if (Number.isInteger(o.sponge) && o.sponge >= 0 && o.sponge < SPONGES.length) c.sponge = o.sponge;   // saved before flavours: vanilla
  if (Number.isInteger(o.frost) && o.frost >= -1 && o.frost < FROSTS.length) c.frost = o.frost;
  c.baked = o.baked === true;
  if (Array.isArray(o.tops)) {
    c.tops = o.tops.filter((t) => t && TOP_IDS.includes(t.k) && Number.isFinite(t.u) && Number.isFinite(t.v) && Math.abs(t.u) < 1 && t.v > -1.2 && t.v < 0.5)
      .slice(0, MAX_TOPS).map((t) => (t.k === 'candle' && t.o === 1 ? { k: t.k, u: t.u, v: t.v, o: 1 } : { k: t.k, u: t.u, v: t.v }));   // o: blown out
  }
  const pen = goodPen(o.pen, PEN.strokes, PEN.points);
  if (pen.length) c.pen = pen;
  return c;
}
// Icing pen lines read back: whole numbers in range, at most n lines and pts points in all; anything else dropped.
function goodPen(list, n, pts) {
  if (!Array.isArray(list)) return [];
  const out = [];
  let left = pts;
  for (const s of list) {
    if (out.length >= n || left < 2) break;
    if (!s || !Number.isInteger(s.c) || s.c < 0 || s.c >= INKS.length || !Array.isArray(s.p)) continue;
    const p = s.p.length % 2 ? s.p.slice(0, -1) : s.p;
    if (p.length < 2 || !p.every((v) => Number.isInteger(v) && Math.abs(v) <= 150)) continue;
    const kept = p.slice(0, left * 2);
    out.push({ c: s.c, p: kept });
    left -= kept.length / 2;
  }
  return out;
}
const penPoints = (pen) => (pen || []).reduce((n, s) => n + s.p.length / 2, 0);
function goodOrder(o) {
  if (!o || typeof o !== 'object') return null;
  if (isTreat(o)) return goodTreatOrder(o);
  const c = goodCake({ shape: o.shape, tiers: o.tiers, sponge: o.sponge, frost: o.frost });
  const tops = {};
  if (o.tops && typeof o.tops === 'object') ORDER_TOPS.forEach((k) => { const n = o.tops[k]; if (Number.isInteger(n) && n > 0 && n <= 6) tops[k] = n; });
  const need = Array.isArray(o.need) ? o.need.filter((x) => ['shape', 'tiers', 'sponge', 'frost', 'tops'].includes(x)) : [];
  const out = { shape: c.shape, tiers: c.tiers, sponge: c.sponge, frost: c.frost, tops, need };
  // a birthday: how old, and as many candles
  if (Number.isInteger(o.bday) && o.bday >= 1 && o.bday <= 9) { out.bday = o.bday; tops.candle = o.bday; if (!need.includes('tops')) need.push('tops'); }
  return out;
}
// A customer part way through paying: at levels 4 and 5 the coins still to come (due); at 6 the price, the change,
// the coins in the jar and given back so far, and which coins are still on the counter (left).
function goodPay(p, level) {
  if (!p || typeof p !== 'object') return null;
  const n = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : NaN);
  if (level < 6) { const due = n(p.due, 0, 3); return Number.isNaN(due) ? null : { due, price: 0, back: 0, paid: 0, given: 0, left: [] }; }
  const price = n(p.price, 3, 5), back = n(p.back, 1, 2), paid = n(p.paid, 0, price), given = n(p.given, 0, paid < price ? 0 : back);
  const left = Array.isArray(p.left) ? [...new Set(p.left)].filter((i) => Number.isInteger(i) && i >= 0 && i < price + back) : [];
  if ([price, back, paid, given].some(Number.isNaN) || left.length !== price + back - paid - given) return null;
  return { due: 0, price, back, paid, given, left };
}
function loadState() {
  const level = [4, 5, 6].includes(store.get('level')) ? store.get('level') : 4;
  const mode = store.get('mode') === 'free' ? 'free' : 'orders';
  const coins = Number.isInteger(store.get('coins')) ? Math.max(0, Math.min(9999, store.get('coins'))) : 0;
  const past = (Array.isArray(store.get('past')) ? store.get('past') : []).map(goodBake).filter(Boolean).slice(0, 4);
  const kind = KINDS.includes(store.get('kind')) ? store.get('kind') : 'cake';
  const treats = { cupcakes: plainTreat('cupcakes'), cookies: plainTreat('cookies') };
  ['cupcakes', 'cookies'].forEach((k) => { const t = store.get('treat-' + k); if (t && typeof t === 'object' && t.kind === k) treats[k] = goodTreat(t); });
  const raw = store.get('orders');
  let queue = [], served = 0, pay = null;
  if (raw && typeof raw === 'object' && Array.isArray(raw.queue)) {
    queue = raw.queue.filter((q) => q && CUSTOMERS.includes(q.who)).map((q) => ({ who: q.who, order: goodOrder(q.order) })).filter((q) => q.order).slice(0, 2);
    served = Number.isInteger(raw.served) ? Math.max(0, Math.min(5, raw.served)) : 0;
    if (raw.level !== level) { queue = []; served = 0; }
    else if (queue.length) pay = goodPay(raw.pay, level);
  }
  const cakes = { free: goodCake(store.get('cake-free')) || plainCake(), orders: goodBake(store.get('cake-orders')) || plainCake() };
  // the counter has what the customer at it wants: a cake, cupcakes or cookies
  if (queue[0] && (isTreat(queue[0].order) ? queue[0].order.kind : 'cake') !== (cakes.orders.kind || 'cake')) { cakes.orders = freshFor(queue[0].order); pay = null; }
  return { level, mode, coins, past, queue, served, pay, kind, treats, cakes };
}
// What is going on, on the screen element, for tests: data-phase, data-mode, data-level, data-coins, data-served,
// data-paying (a customer part way through paying), data-cake (the cake as it is) and data-order (what the customer at
// the counter wants).
function mark() {
  const d = G.el.screen.dataset, c = cake(), q = G.queue[0];
  Object.assign(d, { phase: G.phase, mode: G.mode, level: G.level, coins: G.coins, served: G.served, paying: G.paying ? 1 : 0, price: G.phase === 'change' ? G.price : 0,
    blow: G.blowable && G.phase === 'party' ? 1 : 0, friends: G.friendEls ? G.friendEls.filter((e) => !e.hidden).length : 0 });
  d.kind = G.mode === 'free' ? G.kind : c.kind || 'cake';
  d.cake = JSON.stringify(isTreat(c) ? { kind: c.kind, baked: c.baked, done: c.done, n: c.items.length, items: inFill(c).map((it) => ({ b: it.b, f: it.f, t: it.t, pen: (it.pen || []).length })), ...trayPen(c) }
    : { kind: 'cake', shape: c.shape, tiers: c.tiers, sponge: c.sponge, frost: c.frost, baked: c.baked, pen: (c.pen || []).length, penPts: penPoints(c.pen), tops: Object.fromEntries(TOP_IDS.map((k) => [k, countOf(c, k)]).filter(([, n]) => n)) });
  d.order = G.mode === 'orders' && q ? JSON.stringify(q.order) : '';
  d.order2 = G.mode === 'orders' && G.queue[1] ? JSON.stringify(G.queue[1].order) : '';
}
let saveTimer = 0;
function save(now) {
  if (G) mark();
  clearTimeout(saveTimer);
  const write = () => {
    if (!G) return;
    store.set('level', G.level);
    store.set('mode', G.mode);
    store.set('coins', G.coins);
    store.set('past', G.past);
    store.set('cake-free', G.cakes.free);
    store.set('cake-orders', G.cakes.orders);
    store.set('kind', G.kind);
    store.set('treat-cupcakes', G.treats.cupcakes);
    store.set('treat-cookies', G.treats.cookies);
    store.set('orders', { level: G.level, served: G.served, queue: G.queue.map((q) => ({ who: q.who, order: q.order })),
      pay: G.paying ? { due: G.due, price: G.price, back: G.back, paid: G.paid, given: G.given, left: G.left } : null });
  };
  if (now) write(); else saveTimer = setTimeout(write, 250);
}

/* ---------- orders: what a customer wants, and whether the cake is it ---------- */
// A customer's order at a level; avoid: the other customer's, whose icing it mostly won't share; bday: a birthday,
// whose cake has as many candles as they are old (candles are for birthdays now, so other orders don't ask for them).
function makeOrder(level, avoid, bday) {
  const o = { shape: 'round', tiers: 1, sponge: 0, frost: -1, tops: {}, need: [] };
  const TOPS_ASKED = ORDER_TOPS.filter((k) => k !== 'candle');
  const colour = () => { let f; do { f = (Math.random() * FROSTS.length) | 0; } while (avoid && f === (isTreat(avoid) ? avoid.f : avoid.frost) && Math.random() < 0.8); return f; };
  // half the customers want a cake (every birthday does), a quarter cupcakes and a quarter cookies
  const kind = bday ? 'cake' : pick(['cake', 'cake', 'cupcakes', 'cookies']);
  if (kind !== 'cake') return makeTreatOrder(level, kind, colour, TOPS_ASKED);
  if (level === 4) {
    const what = pick(['shape', 'tiers', 'frost', 'frost', 'tops', 'tops']);
    o.need = [what];
    if (what === 'shape') o.shape = pick(['square', 'heart']);
    else if (what === 'tiers') o.tiers = pick([2, 3]);
    else if (what === 'frost') o.frost = colour();
    else o.tops[pick(TOPS_ASKED)] = 1;
  } else if (level === 5) {
    o.need = ['frost', 'tops'];
    o.frost = colour();
    o.tops[pick(TOPS_ASKED)] = 2 + ((Math.random() * 4) | 0);
    const more = pick(['', 'shape', 'tiers', 'sponge']);
    if (more === 'shape') { o.shape = pick(['square', 'heart']); o.need.push('shape'); }
    if (more === 'tiers') { o.tiers = 2; o.need.push('tiers'); }
    if (more === 'sponge') { o.sponge = pick([1, 2]); o.need.push('sponge'); }
  } else {
    o.need = ['shape', 'tiers', 'sponge', 'frost', 'tops'];
    o.shape = pick(SHAPES);
    o.tiers = pick([1, 2, 2, 3]);
    o.sponge = pick([0, 1, 2]);
    o.frost = colour();
    const kinds = shuffle(TOPS_ASKED.slice()).slice(0, Math.random() < 0.5 ? 1 : 2);
    let left = 2 + ((Math.random() * 5) | 0);
    kinds.forEach((k, i) => { const n = i === kinds.length - 1 ? left : Math.max(1, Math.min(left - 1, 1 + ((Math.random() * (left - 1)) | 0))); o.tops[k] = n; left -= n; });
  }
  if (bday) {
    // the candles are the thing to count: at 4 they're all that's asked, at 5 they're the toppings, at 6 there may be
    // one more topping, one or two of it
    o.bday = pick(AGES[level]);
    if (level === 4) Object.assign(o, { shape: 'round', tiers: 1, sponge: 0, frost: -1, need: ['tops'] });
    const other = level === 6 && Math.random() < 0.5 ? Object.keys(o.tops)[0] : null;
    o.tops = { candle: o.bday };
    if (other) o.tops[other] = 1 + ((Math.random() * 2) | 0);
    if (!o.need.includes('tops')) o.need.push('tops');
  }
  return o;
}
// Now and then a customer has a birthday: about one in four, never two waiting at once, never two in a row.
const birthday = () => Math.random() < 0.25 && !G.queue.some((q) => q.order.bday) && !G.lastBday;
const countOf = (cake, k) => cake.tops.filter((t) => t.k === k).length;
// Which parts of the order the cake gets right. Easy orders only look at what they ask for; the others want the
// cake to look just like the picture, so a topping nobody asked for counts against it.
function checkOrder(cake, o, level) {
  const strict = level > 4, st = { parts: [] };
  const part = (id, ok) => { st[id] = ok; st.parts.push(ok); };
  if (strict || o.need.includes('shape')) part('shape', cake.shape === o.shape);
  if (strict || o.need.includes('tiers')) part('tiers', cake.tiers === o.tiers);
  if (strict || o.need.includes('sponge')) part('sponge', cake.sponge === o.sponge);
  if (strict || o.need.includes('frost')) part('frost', cake.frost === o.frost);
  st.tops = {};
  ORDER_TOPS.concat(strict ? TOP_IDS.filter((k) => !ORDER_TOPS.includes(k)) : []).forEach((k) => {
    const want = o.tops[k] || 0, have = countOf(cake, k);
    if (!want && !strict) return;
    const ok = strict || (k === 'candle' && o.bday) ? have === want : have >= 1;   // a birthday's candles are counted at every level
    st.tops[k] = ok;
    if (want) st.parts.push(ok);
    else if (!ok) st.parts.push(false);
  });
  st.all = st.parts.every(Boolean);
  return st;
}
// The order as a cake, for the bubble: its toppings where a tap would put them.
function orderCake(o) {
  const c = { shape: o.shape, tiers: o.tiers, sponge: o.sponge, frost: o.frost, tops: [], baked: false };
  Object.entries(o.tops).forEach(([k, n]) => { for (let i = 0; i < n; i++) { const p = autoSpot(c, k); c.tops.push({ k, u: p[0], v: p[1] }); } });
  return c;
}
const PARTS = ['shape', 'tiers', 'sponge', 'frost'];
const orderParts = (o) => PARTS.filter((p) => o.need.includes(p)).length + Object.keys(o.tops).length;

/* ---------- drawing cakes ---------- */
// A tier's top, w wide, seen from a little above: points around its middle, the front towards +y.
function outline(shape, w) {
  const r = w / 2, pts = [];
  if (shape === 'heart') {
    for (let i = 0; i < 56; i++) {
      const t = (i / 56) * 2 * Math.PI, x = 16 * Math.sin(t) ** 3;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([(x / 16) * r * 1.02, ((y - 2.5) / 16) * r * K * 1.2]);
    }
  } else if (shape === 'square') {
    const c = 0.3 * r;
    [[r - c, r - c, 0], [c - r, r - c, 90], [c - r, c - r, 180], [r - c, c - r, 270]].forEach(([cx, cy, a0]) => {
      for (let k = 0; k <= 8; k++) { const a = ((a0 + (90 * k) / 8) * Math.PI) / 180; pts.push([(cx + c * Math.cos(a)) * 0.94, (cy + c * Math.sin(a)) * K]); }
    });
  } else for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI; pts.push([r * Math.cos(a), r * K * Math.sin(a)]); }
  return pts;
}
// The front half of an outline, left to right: where the side of the tier hangs down from.
function frontChain(pts) {
  const n = pts.length;
  let L = 0, R = 0;
  pts.forEach(([x, y], i) => {
    if (x < pts[L][0] - 1e-6 || (Math.abs(x - pts[L][0]) < 1e-6 && y > pts[L][1])) L = i;
    if (x > pts[R][0] + 1e-6 || (Math.abs(x - pts[R][0]) < 1e-6 && y > pts[R][1])) R = i;
  });
  const walk = (d) => { const out = []; for (let i = L, k = 0; k <= n; i = (i + d + n) % n, k++) { out.push(pts[i]); if (i === R) break; } return out; };
  const a = walk(1), b = walk(-1), my = (q) => q.reduce((s, p) => s + p[1], 0) / q.length;
  return my(a) >= my(b) ? a : b;
}
// Each tier's top and side, for a cake whose bottom tier is W wide, around (0, 0) on the stand.
function tiersOf(cake, W) {
  const out = [], h = W * TIER_H;
  for (let i = 0; i < cake.tiers; i++) {
    const w = W * TIER_W[i], top = -(i + 1) * h;
    const pts = outline(cake.shape, w).map(([x, y]) => [x, y + top]);
    const front = frontChain(pts);
    out.push({ w, h, top, pts, front, side: front.concat(front.slice().reverse().map(([x, y]) => [x, y + h])) });
  }
  return out;
}
const pathOf = (pts, close = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; };
function inPoly(q, x, y) {
  let inside = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [xi, yi] = q[i], [xj, yj] = q[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Is (u, v), in bottom-tier widths, on the cake?
function onCake(cake, u, v) { return tiersOf(cake, 1).some((t) => inPoly(t.pts, u, v) || inPoly(t.side, u, v)); }
// The nearest spot on the cake to (u, v), a little way in from its edge.
function snapOn(cake, u, v) {
  if (onCake(cake, u, v)) return [u, v];
  let best = null, bd = Infinity;
  tiersOf(cake, 1).forEach((t) => [t.pts, t.side].forEach((q) => {
    for (let i = 0; i < q.length; i++) {
      const [ax, ay] = q[i], [bx, by] = q[(i + 1) % q.length], dx = bx - ax, dy = by - ay;
      const f = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
      const x = ax + f * dx, y = ay + f * dy, d = (x - u) ** 2 + (y - v) ** 2;
      if (d < bd) { bd = d; best = [x, y, t]; }
    }
  }));
  const [x, y, t] = best, cy = t.top + t.h * 0.4;
  for (let s = 0.04; s < 0.5; s += 0.04) { const nx = x * (1 - s), ny = y + (cy - y) * s; if (onCake(cake, nx, ny)) return [nx, ny]; }
  return [0, cy];
}
// Where a tapped topping goes: in rows, along the front of the top, then behind it, then along the sides of the
// tiers from the top down (candles only on top), each far enough from the others to count them; then anywhere free.
// The small top of three layers takes nine candles: four in front, and five behind that show between them.
function autoSpot(cake, k) {
  const ts = tiersOf(cake, 1), top = ts[ts.length - 1], candle = k === 'candle', small = candle && ts.length === 3, gap = small ? 0.09 : candle ? 0.12 : 0.22, spots = [];
  const row = (span, y) => {
    const n = Math.max(1, Math.floor(span / gap) + 1);
    for (let i = 0; i < n; i++) spots.push([n === 1 ? 0 : -span / 2 + (span * i) / (n - 1), y]);
  };
  const ry = (top.w / 2) * K;
  if (small) {
    [-0.05, 0.05, -0.15, 0.15].forEach((x) => spots.push([x, top.top + ry * 0.2]));
    [0, -0.1, 0.1, -0.2, 0.2].forEach((x) => spots.push([x, top.top - ry * 0.5]));
  } else {
    row(top.w * 0.66, top.top + ry * 0.32);
    row(top.w * 0.4, top.top - ry * 0.5);
  }
  if (!candle) {
    for (let i = ts.length - 1; i >= 0; i--) {
      const t = ts[i], span = t.w * 0.66, n = Math.max(1, Math.floor(span / gap) + 1);
      for (let j = 0; j < n; j++) {
        const x = n === 1 ? 0 : -span / 2 + (span * j) / (n - 1), q = t.front;
        let y = t.top;
        for (let m = 0; m + 1 < q.length; m++) if ((q[m][0] - x) * (q[m + 1][0] - x) <= 0) { y = Math.max(q[m][1], q[m + 1][1]); break; }
        spots.push([x, y + t.h * 0.52]);
      }
    }
  }
  const free = (p) => cake.tops.every((t) => Math.hypot(t.u - p[0], t.v - p[1]) > gap * 0.8);
  for (const p of spots) { const q = snapOn(cake, p[0], p[1]); if (free(q)) return q; }
  if (candle) {   // the roomiest place left on the top
    let best = null, far = -1;
    for (let i = -10; i <= 10; i++) for (let j = -3; j <= 3; j++) {
      const p = [top.w * 0.04 * i, top.top + ry * 0.2 * j], d = Math.min(...cake.tops.map((t) => Math.hypot(t.u - p[0], t.v - p[1])));
      if (d > far && inPoly(top.pts, p[0], p[1])) { far = d; best = p; }
    }
    if (best) return best;
  }
  for (let tries = 0; tries < 60; tries++) {
    const t = ts[(Math.random() * ts.length) | 0], p = [(Math.random() - 0.5) * t.w * 0.8, t.top + (Math.random() - 0.3) * t.h];
    if (onCake(cake, p[0], p[1]) && free(p)) return p;
  }
  return snapOn(cake, (Math.random() - 0.5) * top.w * 0.5, top.top);
}

// The stand under the cake, its plate top at (0, 0).
function drawStand(c, W, lw) {
  const rx = W * 0.62, ry = rx * K, th = W * 0.035, footY = W * 0.2;
  c.lineWidth = lw;
  c.strokeStyle = INKC;
  c.fillStyle = '#CFE0F6';
  c.beginPath();
  c.moveTo(-W * 0.09, ry * 0.5);
  c.lineTo(-W * 0.06, footY - W * 0.03);
  c.lineTo(-W * 0.2, footY);
  c.ellipse(0, footY, W * 0.2, W * 0.05, 0, Math.PI, 0, true);
  c.lineTo(W * 0.06, footY - W * 0.03);
  c.lineTo(W * 0.09, ry * 0.5);
  c.closePath();
  c.fill();
  c.stroke();
  c.beginPath();
  c.ellipse(0, th, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#F4F8FF';
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
}
// A whole cake on (0, 0), its bottom tier W wide. o: { stand, lit (candles burning), skip (a topping to leave out) }.
function drawCake(c, cake, W, o = {}) {
  const lw = Math.max(1.2, W * 0.011);
  c.save();
  c.lineJoin = c.lineCap = 'round';
  if (o.stand) drawStand(c, W, lw);
  const f = cake.frost >= 0 ? FROSTS[cake.frost] : null, fl = SPONGES[cake.sponge] || SPONGES[0], sp = cake.baked ? fl.baked : fl.raw;
  const ts = tiersOf(cake, W);
  ts.forEach((t, i) => {
    const side = pathOf(t.side), top = pathOf(t.pts);
    c.fillStyle = sp.side;
    c.fill(side);
    c.save();
    c.clip(side);
    if (fl.specks) {
      // bits of strawberry in the sponge, low on the side where the icing doesn't reach
      c.fillStyle = fl.specks;
      for (let k = 0; k < 9; k++) {
        const x = -t.w * 0.44 + (t.w * 0.88 * (k + 0.5)) / 9, y = t.front.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m))[1] + t.h * (k % 2 ? 0.72 : 0.84);
        c.beginPath(); c.ellipse(x, y, W * 0.008, W * 0.011, 0.4, 0, 7); c.fill();
      }
    }
    if (f) {
      const drips = t.front.concat(t.front.slice().reverse().map(([x, y]) => [x, y + t.h * (0.3 + 0.34 * Math.max(0, Math.sin((x / t.w) * Math.PI * 6.5 + i * 1.7)) ** 1.5)]));
      c.fillStyle = f.side;
      c.fill(pathOf(drips));
      c.strokeStyle = INKC;
      c.lineWidth = lw * 0.7;
      c.stroke(pathOf(drips.slice(t.front.length), false));
    } else {
      c.strokeStyle = CREAM;
      c.lineWidth = t.h * 0.16;
      c.stroke(pathOf(t.front.map(([x, y]) => [x, y + t.h * 0.52]), false));
    }
    c.restore();
    c.fillStyle = f ? f.top : sp.top;
    c.fill(top);
    c.strokeStyle = INKC;
    c.lineWidth = lw;
    c.stroke(side);
    c.stroke(top);
    if (f) {
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.ellipse(-t.w * 0.2, t.top - t.w * 0.06 * K, t.w * 0.1, t.w * 0.03, -0.15, 0, Math.PI * 2);
      c.fill();
    }
  });
  if (cake.pen) drawPen(c, cake.pen, ts[ts.length - 1], W);
  cake.tops.slice().sort((a, b) => a.v - b.v).forEach((t) => { if (t !== o.skip) drawTop(c, t.k, t.u * W, t.v * W, W * TOP_SIZE[t.k] * (o.big || 1), o.lit && !t.o); });
  c.restore();
}

// The icing pen's lines on the top layer t of a cake W wide, clipped to its top: each point (x, y), in hundredths of
// the layer's half width seen from above, lands on the top as the game's perspective squashes it.
function drawPen(c, pen, t, W) {
  const hw = t.w / 2;
  c.save();
  c.clip(pathOf(t.pts));
  penLines(c, pen, (x, y) => [(x / 100) * hw, t.top + (y / 100) * hw * K], Math.max(1.4, W * 0.017));
  c.restore();
}
// Piped lines: a soft dark edge, the icing, and a shine along it. at(x, y) is where a point goes; w the line's width.
function penLines(c, pen, at, w) {
  c.lineJoin = c.lineCap = 'round';
  pen.forEach((s) => {
    const p = new Path2D();
    for (let i = 0; i < s.p.length; i += 2) { const [x, y] = at(s.p[i], s.p[i + 1]); if (i) p.lineTo(x, y); else p.moveTo(x, y); }
    if (s.p.length === 2) { const [x, y] = at(s.p[0], s.p[1]); p.lineTo(x + 0.01, y); }   // a dot
    c.strokeStyle = 'rgba(42,51,80,.5)';
    c.lineWidth = w + Math.max(1.2, w * 0.4);
    c.stroke(p);
    c.strokeStyle = s.col || INKS[s.c].c;
    c.lineWidth = w;
    c.stroke(p);
    c.save();
    c.translate(-w * 0.1, -w * 0.16);
    c.strokeStyle = 'rgba(255,255,255,.45)';
    c.lineWidth = w * 0.28;
    c.stroke(p);
    c.restore();
  });
}
// A piped wave from (x, y), w long and h high, for the tray's pictures.
function squiggle(c, x, y, w, h, col) {
  const p = [];
  for (let i = 0; i <= 12; i++) p.push(x + (w * i) / 12, y - h / 2 - (h / 2) * Math.sin((i / 12) * Math.PI * 3));
  penLines(c, [{ col, p }], (a, b) => [a, b], 4.2);
}
// The pen's rubber: takes the last line off.
function drawEraser(cv) {
  const c = fitCanvas(cv, 68, 68);
  c.clearRect(0, 0, 68, 68);
  c.save();
  c.translate(34, 36);
  c.rotate(-0.5);
  c.lineJoin = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = 2.4;
  c.fillStyle = '#FF9CC2';
  c.beginPath(); c.roundRect ? c.roundRect(-22, -11, 26, 22, 4) : c.rect(-22, -11, 26, 22); c.fill(); c.stroke();
  c.fillStyle = '#7FB8F5';
  c.beginPath(); c.roundRect ? c.roundRect(4, -11, 18, 22, 4) : c.rect(4, -11, 18, 22); c.fill(); c.stroke();
  c.restore();
  squiggle(c, 6, 60, 20, 5, '#FF4F93');
}
// A piping bag, its nozzle at (x, y), s tall, full of icing of colour col.
function drawBag(c, x, y, s, col) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = Math.max(1.6, s * 0.05) / s;
  const bag = new Path2D('M0 0 .16-.62C.3-.74 .52-.7 .6-.56L.08.02Z');
  c.fillStyle = col; c.fill(bag); c.stroke(bag);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(.3, -.48, .05, .14, -.5, 0, 7); c.fill();
  const tie = new Path2D('M.16-.62C.2-.82 .36-.9 .5-.86 .5-.78 .56-.66 .6-.56Z');
  c.fillStyle = '#FFFFFF'; c.fill(tie); c.stroke(tie);
  const tip = new Path2D('M0 0-.06.12.06.14.08.02Z');
  c.fillStyle = '#C9D2E3'; c.fill(tip); c.stroke(tip);
  c.restore();
}

/* ---------- toppings, each drawn round (0, 0) in units of its size ---------- */
const TOP_ART = {
  strawberry(c) {
    const b = new Path2D('M0 .44C-.3 .34-.44 .04-.4-.12-.36-.28-.14-.3 0-.24 .14-.3 .36-.28 .4-.12 .44 .04 .3 .34 0 .44Z');
    c.fillStyle = '#F2445E'; c.fill(b); c.stroke(b);
    c.fillStyle = '#FFE48A';
    [[-.17, -.04], [.15, -.06], [0, .08], [-.12, .2], [.12, .2], [0, -.12]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, .028, .045, 0, 0, 7); c.fill(); });
    const l = new Path2D('M0-.2-.24-.32-.1-.33-.16-.46 0-.36 .16-.46 .1-.33 .24-.32Z');
    c.fillStyle = '#5DBB46'; c.fill(l); c.stroke(l);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-.2, -.06, .05, .09, .4, 0, 7); c.fill();
  },
  cherry(c) {
    const lw = c.lineWidth;
    c.lineWidth = lw * 2.2; c.beginPath(); c.moveTo(0, -.12); c.quadraticCurveTo(.02, -.4, .2, -.52); c.stroke();
    c.strokeStyle = '#6B8E3A'; c.lineWidth = lw * 0.9; c.stroke(); c.strokeStyle = INKC; c.lineWidth = lw;
    const leaf = new Path2D('M.18-.5C.3-.62 .44-.56 .46-.46 .34-.4 .24-.42 .18-.5Z');
    c.fillStyle = '#5DBB46'; c.fill(leaf); c.stroke(leaf);
    c.beginPath(); c.arc(0, .1, .3, 0, 7); c.fillStyle = '#D92B43'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.1, 0, .06, .1, .5, 0, 7); c.fill();
  },
  candle(c, lit) {
    const body = new Path2D(); body.rect(-.11, -.62, .22, .78);
    c.fillStyle = '#FFFFFF'; c.fill(body);
    c.save(); c.clip(body); c.strokeStyle = '#FF7FAA'; c.lineWidth = .08;
    for (let y = -.8; y < .4; y += .2) { c.beginPath(); c.moveTo(-.2, y + .2); c.lineTo(.2, y); c.stroke(); }
    c.restore();
    c.strokeStyle = INKC; c.stroke(body);
    c.beginPath(); c.moveTo(0, -.62); c.lineTo(0, -.72); c.stroke();
    if (lit) {
      const g = c.createRadialGradient(0, -.86, .02, 0, -.86, .3); g.addColorStop(0, 'rgba(255,214,80,.55)'); g.addColorStop(1, 'rgba(255,214,80,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, -.86, .3, 0, 7); c.fill();
      const fl = new Path2D('M0-1.04C.1-.92 .1-.8 0-.74-.1-.8-.1-.92 0-1.04Z');
      c.fillStyle = '#FFD447'; c.fill(fl); c.lineWidth *= .7; c.stroke(fl);
      c.fillStyle = '#FF8A33'; c.beginPath(); c.ellipse(0, -.81, .03, .05, 0, 0, 7); c.fill();
    }
  },
  star(c) {
    const p = new Path2D();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? .19 : .44; p[k ? 'lineTo' : 'moveTo'](d * Math.cos(a), d * Math.sin(a) + .02); }
    p.closePath();
    c.fillStyle = '#FFD447'; c.fill(p); c.stroke(p);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-.08, -.1, .04, .07, .5, 0, 7); c.fill();
  },
  sprinkles(c) {
    const cols = ['#FF6FA0', '#4BA6E6', '#FFD447', '#57C15A', '#B98CFF', '#FF8A33', '#FFFFFF'];
    [[-.22, -.12, .6], [.05, -.24, -.4], [.24, -.06, 1.2], [-.06, .04, 2], [.18, .2, .3], [-.24, .18, -1], [.02, .3, .9]].forEach(([x, y, a], i) => {
      c.save(); c.translate(x, y); c.rotate(a);
      const b = new Path2D(); b.roundRect ? b.roundRect(-.1, -.035, .2, .07, .035) : b.rect(-.1, -.035, .2, .07);
      c.fillStyle = cols[i]; c.fill(b); c.lineWidth *= .55; c.stroke(b); c.restore();
    });
  },
  heart(c) {
    const p = new Path2D('M0 .38C-.5 .06-.38-.38 0-.18 .38-.38 .5 .06 0 .38Z');
    c.fillStyle = '#FF6FA0'; c.fill(p); c.stroke(p);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.16, -.12, .05, .08, .6, 0, 7); c.fill();
  },
  flower(c) {
    c.fillStyle = '#FFFFFF';
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; c.beginPath(); c.arc(Math.cos(a) * .22, Math.sin(a) * .22, .17, 0, 7); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, 0, .15, 0, 7); c.fillStyle = '#FFC83D'; c.fill(); c.stroke();
  },
  crown(c) {
    const p = new Path2D('M-.4 .22-.42-.22-.2 0 0-.34 .2 0 .42-.22 .4 .22Z');
    c.fillStyle = '#FFC83D'; c.fill(p); c.stroke(p);
    [[-.2, .1, '#EF3E5C'], [0, .1, '#4BA6E6'], [.2, .1, '#57C15A']].forEach(([x, y, col]) => { c.beginPath(); c.arc(x, y, .055, 0, 7); c.fillStyle = col; c.fill(); });
    [[-.42, -.24], [0, -.36], [.42, -.24]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, .055, 0, 7); c.fillStyle = '#FFF2B3'; c.fill(); c.stroke(); });
  },
  gummy(c) {
    const parts = [[0, -.2, .19, .18], [-.15, -.36, .08, .08], [.15, -.36, .08, .08], [0, .12, .19, .23], [-.2, .02, .09, .06], [.2, .02, .09, .06], [-.12, .34, .09, .08], [.12, .34, .09, .08]]
      .map(([x, y, rx, ry]) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, 7); return p; });
    outlined(c, parts, '#FF5D73');
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-.08, -.26, .045, .07, .5, 0, 7); c.fill(); c.beginPath(); c.ellipse(-.08, .04, .04, .09, .3, 0, 7); c.fill();
    c.fillStyle = '#9E1F35'; [[-.07, -.2], [.07, -.2]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, .025, 0, 7); c.fill(); });
  },
  rainbow(c) {
    const cols = ['#EF3E5C', '#FF9F45', '#FFD447', '#57C15A', '#4BA6E6'], R0 = .44, w = .055;
    cols.forEach((col, i) => { c.beginPath(); c.arc(0, .22, R0 - i * w, Math.PI, 0); c.arc(0, .22, R0 - (i + 1) * w, 0, Math.PI, true); c.closePath(); c.fillStyle = col; c.fill(); });
    c.beginPath(); c.arc(0, .22, R0, Math.PI, 0); c.arc(0, .22, R0 - cols.length * w, 0, Math.PI, true); c.closePath(); c.stroke();
    [-1, 1].forEach((s) => outlined(c, [[s * .3, .24, .1], [s * .4, .26, .08], [s * .21, .27, .07]].map(([x, y, r]) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; }), '#FFFFFF'));
  },
  horn(c) {
    const cone = new Path2D('M-.15 .38L0-.5 .15 .38Z');
    c.fillStyle = '#FFD447'; c.fill(cone);
    c.save(); c.clip(cone); c.strokeStyle = '#E0A800'; c.lineWidth *= 1.2;
    for (let y = -.32; y < .4; y += .15) { c.beginPath(); c.moveTo(-.2, y + .1); c.lineTo(.2, y - .02); c.stroke(); }
    c.restore();
    c.stroke(cone);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.05, .05, .025, .14, .15, 0, 7); c.fill();
    c.beginPath(); c.ellipse(0, .38, .17, .05, 0, 0, 7); c.fillStyle = '#FF9CC8'; c.fill(); c.stroke();
  },
  butterfly(c) {
    [[-1, '#FF8FC8'], [1, '#B79CF5']].forEach(([s, col]) => {
      const up = new Path2D(); up.ellipse(s * .2, -.12, .2, .15, s * -.6, 0, 7);
      const low = new Path2D(); low.ellipse(s * .15, .16, .13, .1, s * .5, 0, 7);
      outlined(c, [up, low], col);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(s * .24, -.14, .05, 0, 7); c.fill();
    });
    const body = new Path2D(); body.ellipse(0, .02, .045, .25, 0, 0, 7);
    c.fillStyle = '#4A3A5A'; c.fill(body); c.stroke(body);
    c.beginPath(); c.moveTo(-.02, -.2); c.quadraticCurveTo(-.06, -.36, -.14, -.4); c.moveTo(.02, -.2); c.quadraticCurveTo(.06, -.36, .14, -.4); c.stroke();
  },
};
// Several shapes as one: outlined round the outside only (the strokes first, twice as wide, then the fills over them).
function outlined(c, paths, fill) {
  const lw = c.lineWidth;
  c.lineWidth = lw * 2;
  paths.forEach((p) => c.stroke(p));
  c.fillStyle = fill;
  paths.forEach((p) => c.fill(p));
  c.lineWidth = lw;
}
function drawTop(c, k, x, y, size, lit) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = Math.max(1.1, size * 0.06) / size;
  TOP_ART[k](c, lit);
  c.restore();
}

/* ---------- art from tools/gen/game_bakery.py ---------- */
const artById = (id) => ((ART_DATA.games && ART_DATA.games.bakery) || []).find((a) => a.id === id);
function paintArt(cv, id, w, h, cut) {
  const a = artById(id), c = fitCanvas(cv, w, h);
  c.clearRect(0, 0, w, h);
  if (!a) return;
  const s = w / a.box[0];
  c.save();
  c.scale(s, s);
  if (cut) { c.beginPath(); c.rect(0, 0, a.box[0], cut / s); c.clip(); }
  drawArt(c, a, a, null, 1.25 / s);
  c.restore();
}

/* ---------- layout: two shapes of shop, wide and tall, scaled to fit ---------- */
const WIDE = {
  W: 1000, H: 526, counter: 430, depth: 26,
  cust: { cx: 165, w: 250 }, cust2: { cx: 335, w: 185 }, bubble: { x: 16, y: 2, w: 330, h: 200 },
  jar: { cx: 362, w: 74, h: 96 }, cake: { cx: 590, W: 300 }, oven: { x: 782, w: 196, y: 0 }, shelf: { x: 28, y: 196, w: 430 },
  price: { cx: 362, y: 228 },
};
const TALL = {
  W: 640, H: 700, counter: 590, depth: 26,
  cust: { cx: 144, w: 212 }, cust2: { cx: 44, w: 150 }, bubble: { x: 14, y: 160, w: 304, h: 216 },
  jar: { cx: 604, w: 62, h: 84 }, cake: { cx: 404, W: 290 }, oven: { x: 452, w: 172, y: 112 }, shelf: { x: 18, y: 262, w: 380 },
  price: { cx: 520, y: 412 },
};

/* ---------- sounds of the bakery ---------- */
const SOUNDS_BK = {
  bkDing: (m, t0) => { bell(m, t0, 1318.51, 0.12, 1.6); bell(m, t0 + 0.02, 2637.02, 0.03, 0.8); },
  bkTick: (m, t0, i) => blip(m, t0, { f: i % 2 ? 1700 : 1400, vol: 0.05, dur: 0.03, rise: 0.001 }),
  bkCoin: (m, t0, i) => { bell(m, t0, penta(8 + (i % 6)), 0.07, 0.5); blip(m, t0, { type: 'triangle', f: 2900, to: 3400, vol: 0.03, dur: 0.06 }); },
  bkSquish: (m, t0, i) => { bubble(m, t0, penta(i % 8) * 0.75, 0.09); mallet(m, t0 + 0.03, penta(i % 8), 0.12, 0.3); },
  bkSplat: (m, t0, i) => { hiss(m, t0, { filter: 'lowpass', f: 1100, to: 300, vol: 0.12, dur: 0.2, rise: 0.01 }); mallet(m, t0 + 0.05, penta(3 + (i % 5)), 0.1, 0.35); },
  bkYum: (m, t0) => [0, 2, 4, 7].forEach((k, i) => mallet(m, t0 + i * 0.08, penta(5 + k), 0.12, 0.35)),
  bkBell: (m, t0) => { bell(m, t0, 1318.51, 0.08, 0.9); bell(m, t0 + 0.26, 1046.5, 0.08, 1.1); },
  bkHum: (m, t0) => hiss(m, t0, { filter: 'lowpass', f: 380, to: 620, vol: 0.06, dur: 1.7, rise: 0.4 }),
  bkNod: (m, t0) => { mallet(m, t0, 783.99, 0.1, 0.25); mallet(m, t0 + 0.1, 1046.5, 0.1, 0.35); },
  // a candle blown out: a breath, and a note a little lower for each one
  bkBlow: (m, t0, i) => { hiss(m, t0, { filter: 'lowpass', f: 2400, to: 500, vol: 0.13, dur: 0.32, rise: 0.04 }); mallet(m, t0 + 0.08, penta(9 - (i % 8)), 0.09, 0.4); },
  // a candle lit again: the strike of a match and a twinkle
  bkLight: (m, t0) => { hiss(m, t0, { filter: 'highpass', f: 3000, to: 5000, vol: 0.06, dur: 0.1, rise: 0.005 }); bell(m, t0 + 0.06, 1567.98, 0.05, 0.6); },
  // a cookie cutter pressed into the dough: a soft thud and a little pop
  bkCut: (m, t0, i) => { blip(m, t0, { f: 220, to: 140, vol: 0.2, dur: 0.09, rise: 0.002 }); bubble(m, t0 + 0.05, penta(2 + (i % 8)), 0.08); },
  // the icing pen squeezed: a soft squish and a little bubble, a note higher as the line goes on
  bkPipe: (m, t0, i) => { hiss(m, t0, { f: 650 + (i % 7) * 70, to: 950, q: 2, vol: 0.05, dur: 0.12, rise: 0.02 }); bubble(m, t0 + 0.02, penta(i % 8) * 0.5, 0.05); },
};

/* ---------- the game ---------- */
addGame({
  id: 'bakery',
  name: { en: 'Bakery', pt: 'Pastelaria' },
  tile: {
    color: '#FFE3EC',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M48 104h24l-4-10H52z" fill="#CFE0F6" ${INKLINE}/>
      <ellipse cx="60" cy="96" rx="47" ry="9" fill="#F4F8FF" ${INKLINE}/>
      <path d="M20 66v24c0 5 18 8 40 8s40-3 40-8V66z" fill="#F8C985" ${INKLINE}/>
      <path d="M20 66c0 5 18 9 40 9s40-4 40-9v10c-3 4-6-2-9 3-3 6-6-1-10 4-4 5-7-2-11 3-4 5-7-3-11 2-4 4-7-4-11 0-4 4-6-3-10-1-4 2-6-4-9-1-3 2-6-3-9-2z" fill="#F47AAB" ${INKLINE}/>
      <ellipse cx="60" cy="66" rx="40" ry="10" fill="#FF9CC2" ${INKLINE}/>
      <path d="M34 42v18c0 4 12 6 26 6s26-2 26-6V42z" fill="#F8C985" ${INKLINE}/>
      <path d="M34 42c0 4 12 7 26 7s26-3 26-7v9c-3 4-5-2-8 2-3 5-5-1-8 3-3 4-5-2-8 1-3 3-5-3-8 0-3 3-5-2-8 0-2 2-4-2-6-1z" fill="#F47AAB" ${INKLINE}/>
      <ellipse cx="60" cy="42" rx="26" ry="7" fill="#FF9CC2" ${INKLINE}/>
      <rect x="56" y="18" width="8" height="22" rx="2" fill="#fff" ${INKLINE}/>
      <path d="M56 26l8-4M56 33l8-4" stroke="#FF7FAA" stroke-width="2.4"/>
      <path d="M60 4c5 5 5 9 0 11-5-2-5-6 0-11z" fill="#FFD447" ${INKLINE}/>
      <path d="M28 64c-6-3-7-10-3-13 3-2 6 0 7 2 1-2 4-4 7-2 3 3 1 10-5 13z" fill="#F2445E" ${INKLINE}/>
      <path d="M86 64c-6-3-7-10-3-13 3-2 6 0 7 2 1-2 4-4 7-2 3 3 1 10-5 13z" fill="#F2445E" ${INKLINE}/>
      <ellipse cx="44" cy="44" rx="5" ry="2" fill="#fff" opacity=".55"/>
    </svg>`,
  },
  css: `
    #game-bakery .play-stage { border-radius: 18px; }
    #game-bakery .bk-bg, #game-bakery .bk-layer { position: absolute; left: 0; top: 0; pointer-events: none; }
    #game-bakery .bk-who { position: absolute; left: 0; top: 0; pointer-events: none; transform-origin: 50% 100%; }
    #game-bakery .bk-who canvas { display: block; transform-origin: 50% 100%; animation: bk-breathe 2.8s ease-in-out infinite; }
    #game-bakery .bk-who.second canvas { animation-delay: -1.3s; }
    @keyframes bk-breathe { 50% { transform: scale(1.012, 0.985); } }
    #game-bakery .bk-hit { position: absolute; left: 0; top: 0; appearance: none; border: 0; padding: 0; margin: 0; background: transparent; border-radius: 24px; cursor: pointer; touch-action: manipulation; }
    #game-bakery .bk-hit:focus-visible { outline: 3px solid var(--accent); }
    #game-bakery .bk-bubble { position: absolute; left: 0; top: 0; pointer-events: none; background: #fff; border: 3px solid #2A3350; border-radius: 34px;
      box-shadow: 0 8px 18px -10px rgba(30, 41, 68, .5); transform-origin: 30% 100%; display: grid; place-items: center; }
    #game-bakery .bk-bubble canvas { display: block; }
    #game-bakery .bk-bubble i { position: absolute; border-radius: 50%; background: #fff; border: 3px solid #2A3350; }
    #game-bakery .bk-bubble .bk-think { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 12%; }
    #game-bakery .bk-bubble .bk-think b { width: 14%; aspect-ratio: 1; border-radius: 50%; background: #9AA3B8; animation: bk-think 1.2s ease-in-out infinite; }
    #game-bakery .bk-bubble .bk-think b:nth-child(2) { animation-delay: .2s; } #game-bakery .bk-bubble .bk-think b:nth-child(3) { animation-delay: .4s; }
    @keyframes bk-think { 50% { transform: translateY(-25%); background: #6F7A94; } }
    #game-bakery .bk-hearts { position: absolute; left: 0; right: 0; bottom: 8px; display: flex; justify-content: center; gap: 6px; }
    #game-bakery .bk-hearts svg { width: 22px; height: 22px; }
    #game-bakery .bk-glow { position: absolute; left: 0; top: 0; pointer-events: none; border-radius: 14%; opacity: 0;
      background: radial-gradient(ellipse at 50% 70%, rgba(255, 196, 80, .95), rgba(255, 120, 40, .65) 55%, rgba(255, 90, 30, .2)); mix-blend-mode: screen; }
    #game-bakery .bk-glow.on { animation: bk-glow 0.9s ease-in-out infinite alternate; }
    @keyframes bk-glow { from { opacity: .55; } to { opacity: .9; } }
    #game-bakery .bk-coin { position: absolute; left: 0; top: 0; appearance: none; padding: 0; margin: 0; border-radius: 50%; border: 2.5px solid #2A3350;
      background: radial-gradient(circle at 35% 30%, #FFF3B0 0 18%, #FFD447 19% 58%, #F2B800 59%); box-shadow: inset 0 0 0 3px rgba(255,255,255,.35); z-index: 12; }
    #game-bakery button.bk-coin { cursor: pointer; touch-action: none; }
    #game-bakery .bk-coin::after { content: ""; position: absolute; inset: 26%; border-radius: 50%; border: 2px solid rgba(160, 110, 0, .55); }
    #game-bakery .bk-price { position: absolute; left: 0; top: 0; display: flex; gap: 4px; padding: 6px 8px; border-radius: 14px; background: #fff;
      border: 3px solid #2A3350; pointer-events: none; z-index: 11; }
    #game-bakery .bk-price i { width: 24px; height: 24px; border-radius: 50%; border: 2.5px dashed #8A93AA; }
    #game-bakery .bk-price i.full { border: 2.5px solid #2A3350; background: radial-gradient(circle at 35% 30%, #FFF3B0 0 18%, #FFD447 19% 58%, #F2B800 59%); }
    #game-bakery .bk-float { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 70; filter: drop-shadow(0 8px 8px rgba(30,41,68,.35)); }
    #game-bakery .bk-pulse { animation: bk-pulse 0.9s ease-in-out 3; }
    @keyframes bk-pulse { 50% { transform: scale(1.14); box-shadow: 0 0 0 4px var(--sun), var(--shadow); } }
    #game-bakery .bk-steam { position: absolute; left: 0; top: 0; width: 18px; height: 18px; border-radius: 50%; background: rgba(255,255,255,.85); pointer-events: none; }
    #game-bakery .bk-sway canvas { animation: bk-sway .78s ease-in-out infinite alternate; }
    @keyframes bk-sway { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
    #game-bakery .bk-note { position: absolute; left: 0; top: 0; pointer-events: none; font: 800 30px/1 var(--font-display); text-shadow: 0 0 3px #fff, 0 0 6px #fff; z-index: 6; }
    #game-bakery .bk-steam.bk-puff { background: rgba(140, 150, 172, .7); }
    #game-bakery .bk-spot { position: absolute; left: 0; top: 0; pointer-events: none; opacity: 0;
      background: radial-gradient(ellipse at 50% 100%, rgba(255, 248, 200, .75), rgba(255, 248, 200, 0) 70%); }
    #game-bakery .tray { padding-block: 0 10px; }
    #game-bakery .bk-kit { display: flex; align-items: center; gap: 14px; padding: 6px 2px 0; }
    #game-bakery .bk-kit.narrow { flex-direction: column; align-items: stretch; gap: 6px; }
    #game-bakery .bk-tabs { display: flex; gap: 8px; flex: none; justify-content: center; }
    #game-bakery .bk-tab { appearance: none; border: 0; cursor: pointer; width: 62px; height: 62px; padding: 4px; border-radius: 18px;
      background: var(--card); box-shadow: var(--shadow); touch-action: manipulation; transition: scale .12s ease; }
    #game-bakery .bk-tab[aria-selected="true"] { background: var(--sun); box-shadow: 0 0 0 3px var(--ink), var(--shadow); }
    #game-bakery .bk-opts { display: flex; gap: 10px; flex: 1; min-width: 0; overflow-x: auto; overflow-y: hidden; padding: 7px 6px 9px; scrollbar-width: thin; touch-action: pan-x; }
    #game-bakery .bk-kit.narrow .bk-opts { justify-content: safe center; }
    #game-bakery .bk-opt { appearance: none; border: 0; cursor: pointer; flex: none; width: 76px; height: 76px; padding: 4px; border-radius: 18px;
      background: var(--paper); box-shadow: var(--shadow); touch-action: manipulation; transition: scale .12s ease; }
    #game-bakery .bk-opt.drag { touch-action: pan-x; }
    #game-bakery .bk-bell { margin-left: 8px; background: #FFF6D6; box-shadow: 0 0 0 3px #E8B400, var(--shadow); }
    #game-bakery .bk-tab[hidden] { display: none; }
    #game-bakery .bk-opt[aria-checked="true"] { box-shadow: 0 0 0 3px var(--sun), 0 0 0 6px var(--ink), var(--shadow); }
    #game-bakery .bk-tab canvas, #game-bakery .bk-opt canvas { display: block; width: 100%; height: 100%; pointer-events: none; }
    #game-bakery .bk-tab:active, #game-bakery .bk-opt:active { scale: .9; }
    #game-bakery .bk-opt.new { animation: bk-new 0.7s ease-in-out 4; }
    @keyframes bk-new { 50% { transform: translateY(-8px) rotate(-6deg); box-shadow: 0 0 0 4px var(--sun), var(--shadow); } }
    #game-bakery .game-tools .sizes { flex-wrap: nowrap; gap: 6px; }
    #game-bakery .game-tools .size { padding: 6px 7px; min-width: 46px; justify-content: center; }
    #game-bakery .bk-gap { width: 6px; flex: none; }
    #game-bakery .bk-reset.armed { background: var(--warn); color: var(--on-warn); }
    @media (max-width: 600px) { #game-bakery .bk-tab { width: 54px; height: 54px; } #game-bakery .bk-opt { width: 66px; height: 66px; } }
  `,
  sounds: SOUNDS_BK,
  build(el) { build(el); },
  show() { show(); },
  hide() { hide(); },
  // the iPad may close the page at any moment: what's waiting to be saved is saved now, and a finger let go
  away() { if (G.open) { save(true); dropAll(); } },
  layout() { layout(); },
});

function build(el) {
  const { pay, ...s } = loadState();
  // paying: a customer has the cake and is part way through paying (see goodPay for due, price, back, paid, given and
  // left); owed: coins flying to the jar, counted already but not drawn in it yet; inOven: the cake is in the oven
  G = {
    el, ...s, open: false, phase: 'build', tab: 'shape', timers: new Set(), anims: [], drag: null, press: null,
    P: null, armed: 0, spoke: false, ink: 1, penStack: [], peek: -1, paying: !!pay, due: 0, paid: 0, back: 0, price: 0, given: 0, left: [], owed: 0, inOven: false, ...pay,
  };
  const st = el.stage;
  const mk = (tag, cls, parent = st) => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e; };
  G.bg = mk('canvas', 'bk-bg');
  G.whoEl = [0, 1].map((i) => { const w = mk('div', 'bk-who' + (i ? ' second' : '')); w.append(document.createElement('canvas')); w.hidden = true; return w; });
  // the second customer stands behind the first: put it before
  st.insertBefore(G.whoEl[1], G.whoEl[0]);
  G.jar = mk('canvas', 'bk-layer');
  G.spot = mk('div', 'bk-spot');
  G.cakeCv = mk('canvas', 'bk-layer');
  // a birthday's friends, in front of the counter
  G.friendEls = [0, 1].map(() => { const w = mk('div', 'bk-who bk-friend'); w.append(document.createElement('canvas')); w.hidden = true; return w; });
  G.glow = mk('div', 'bk-glow');
  G.bubble = mk('div', 'bk-bubble');
  G.bubble.innerHTML = '<canvas></canvas><div class="bk-hearts"></div><div class="bk-think"><b></b><b></b><b></b></div><i></i><i></i>';
  G.bubble.hidden = true;
  G.tag = mk('div', 'bk-price');
  G.tag.hidden = true;
  G.ovenBtn = mk('button', 'bk-hit bk-oven');
  G.ovenBtn.type = 'button';
  G.ovenBtn.addEventListener('click', () => bake());
  G.whoBtn = [0, 1].map((i) => {
    const b = mk('button', 'bk-hit bk-cust');
    b.type = 'button';
    b.hidden = true;
    b.addEventListener('click', () => tapCustomer(i));
    return b;
  });
  // the bar: free or customers, and how hard the orders are
  G.modeEl = document.createElement('div');
  G.modeEl.className = 'sizes';
  G.modeEl.setAttribute('role', 'radiogroup');
  G.levelEl = document.createElement('div');
  G.levelEl.className = 'sizes';
  G.levelEl.setAttribute('role', 'radiogroup');
  const gap = document.createElement('span');
  gap.className = 'bk-gap';
  G.resetBtn = document.createElement('button');
  G.resetBtn.type = 'button';
  G.resetBtn.className = 'btn icon bk-reset';
  G.resetBtn.innerHTML = ICON.reset;
  G.resetBtn.addEventListener('click', tapReset);
  G.kindEl = document.createElement('div');
  G.kindEl.className = 'sizes bk-kinds';
  G.kindEl.setAttribute('role', 'radiogroup');
  el.tools.append(G.modeEl, gap, G.levelEl, G.kindEl, G.resetBtn);
  // the tray: four picture tabs, and the choices for the one that is open
  G.kit = document.createElement('div');
  G.kit.className = 'bk-kit';
  G.kit.innerHTML = '<div class="bk-tabs" role="tablist"></div><div class="bk-opts" role="radiogroup"></div>';
  el.tray.append(G.kit);
  G.tabsEl = G.kit.querySelector('.bk-tabs');
  G.optsEl = G.kit.querySelector('.bk-opts');
  ALL_TABS.forEach((id, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bk-tab';
    b.dataset.tab = id;
    b.setAttribute('role', 'tab');
    b.append(document.createElement('canvas'));
    b.addEventListener('click', () => { if (G.tab !== id) { G.tab = id; sfx.pick(i + 2); renderKit(); armHint(); } });
    G.tabsEl.append(b);
  });
  // cupcakes and cookies, iced and topped: the bell that says they're done
  G.bellBtn = document.createElement('button');
  G.bellBtn.type = 'button';
  G.bellBtn.className = 'bk-tab bk-bell';
  G.bellBtn.append(document.createElement('canvas'));
  G.bellBtn.addEventListener('click', ring);
  G.tabsEl.append(G.bellBtn);
  iconBell(G.bellBtn.firstChild);
  G.doneFree = donePanel(el.tray, [{ label: T.bakeAnother, icon: 'reset', primary: true, onClick: newFreeCake }]);
  G.doneOrders = donePanel(el.tray, [{ label: T.playAgain, icon: 'reset', primary: true, onClick: () => newRound(true) }]);
  // pointers: on the stage, toppings on the cake and coins; from the tray, toppings pulled up
  st.addEventListener('pointerdown', stageDown);
  G.optsEl.addEventListener('pointerdown', trayDown);
  document.addEventListener('pointermove', moveAny);
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, upAny));
  addEventListener('blur', () => { if (G.open) dropAll(); });
  onLang(() => { if (G.built) { renderBar(); renderKit(); labelHits(); } });
  G.built = true;
}

/* ---------- timers that hide() can stop ---------- */
function later(ms, f) {
  const id = setTimeout(() => { G.timers.delete(id); if (G.open) f(); }, ms);
  G.timers.add(id);
  return id;
}
function stopTimers() { G.timers.forEach(clearTimeout); G.timers.clear(); }
function anim(elm, frames, opts) {
  if (REDUCED || !elm) return null;
  const a = elm.animate(frames, opts);
  G.anims.push(a);
  const gone = () => { G.anims = G.anims.filter((x) => x !== a); };
  a.addEventListener('finish', gone);
  a.addEventListener('cancel', gone);
  return a;
}
// The shop was laid out again at a new size (the iPad turned): whatever is flying from place to place gets there at
// once, rather than finishing its trip at the old layout's places. Each lands where the new layout puts it (the cake
// in the oven, coins in the jar), since what's left after an animation is placed by the layout.
function snapAnims() {
  G.anims.filter((a) => a.playState === 'running').forEach((a) => { try { a.finish(); } catch (err) { /* one that never ends: none here */ } });
  G.el.stage.querySelectorAll('i.bk-coin, .bk-steam, .bk-note').forEach((e) => e.remove());
}

function show() {
  G.open = true;
  renderBar();
  renderKit();
  labelHits();
  layout();
  if (G.mode === 'orders') {
    if (G.phase === 'roundDone') hideCustomers();
    else if (!G.queue.length) newRound(false);
    else if (G.paying) resumePay();
    else if (partyDue()) resumeParty();
    else { G.phase = restPhase(); hideCustomers(); showCustomers('still'); }
  } else { G.phase = restPhase(); hideCustomers(); }
  syncDone();
  if (!G.spoke) { G.spoke = true; later(500, () => { if (G.mode === 'free') sayStart(); else if (!G.paying) greet(); }); }
  armHint();
}
// Stops whatever is under way, for leaving the game or switching mode: a cake in the oven comes out unbaked, ready to
// bake again; a customer part way through paying waits, to go on from there (resumePay); and every animation the
// game started stops (not the CSS ones that just breathe and pulse).
function pause() {
  dropAll();
  if (G.phase === 'baking') { G.phase = 'build'; cake().baked = false; }
  if (G.phase === 'showoff') G.phase = 'shown';
  G.inOven = false;
  hushTune();
  unsway();
  stopTimers();
  document.getAnimations().forEach((a) => {
    const t = a.effect && a.effect.target;
    if (t && G.el.screen.contains(t) && !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition)) a.cancel();
  });
  G.anims = [];
  G.owed = 0;   // coins on their way to the jar are counted in it already
  G.cakeCv.style.opacity = '';
  G.cakeCv.style.transform = '';
  G.el.stage.querySelectorAll('.bk-coin, .bk-steam, .bk-note').forEach((e) => e.remove());
  G.tag.hidden = true;
  G.glow.classList.remove('on');
  hideHand();
  disarm();
  clearPulses();
}
function hide() {
  if (!G) return;
  pause();
  G.open = false;
  save(true);
}

/* ---------- the bar ---------- */
const modeIcon = (n) => n ? `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="17" cy="23" r="12" fill="#FBF8F6" stroke="#2A3350" stroke-width="2.2"/><ellipse cx="11" cy="9" rx="3.4" ry="8" fill="#FBF8F6" stroke="#2A3350" stroke-width="2.2"/><ellipse cx="21" cy="8" rx="3.4" ry="8" fill="#FBF8F6" stroke="#2A3350" stroke-width="2.2" transform="rotate(12 21 8)"/><circle cx="13" cy="22" r="1.8" fill="#2A3350"/><circle cx="21" cy="22" r="1.8" fill="#2A3350"/><path d="M15 27q2 2 4 0" fill="none" stroke="#2A3350" stroke-width="1.8" stroke-linecap="round"/><circle cx="33" cy="9" r="5.5" fill="#fff" stroke="#2A3350" stroke-width="2"/><circle cx="29" cy="17" r="2.2" fill="#fff" stroke="#2A3350" stroke-width="1.6"/></svg>`
  : `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 22v8c0 3 5 5 12 5s12-2 12-5v-8z" fill="#F8C985" stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="20" cy="22" rx="12" ry="4" fill="#FF9CC2" stroke="#2A3350" stroke-width="2.2"/><path d="M20 18c-6-4-6-9-3-10 1.4-.4 2.4.4 3 1.4.6-1 1.6-1.8 3-1.4 3 1 3 6-3 10z" fill="#EF3E5C" stroke="#2A3350" stroke-width="2" stroke-linejoin="round"/><path d="M34 6l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#FFD447"/></svg>`;
function levelIcon(n) {
  const cakeAt = (x, y, s, berries) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0v7c0 2.4 4.5 4 10 4s10-1.6 10-4V0z" fill="#F8C985" stroke="#2A3350" stroke-width="2.2"/><ellipse cx="0" cy="0" rx="10" ry="3.4" fill="#FF9CC2" stroke="#2A3350" stroke-width="2.2"/>${berries.map((bx) => `<circle cx="${bx}" cy="-2.5" r="2.8" fill="#F2445E" stroke="#2A3350" stroke-width="1.6"/>`).join('')}</g>`;
  if (n === 4) return `<svg viewBox="0 0 40 40" aria-hidden="true">${cakeAt(20, 22, 1.45, [0])}</svg>`;
  if (n === 5) return `<svg viewBox="0 0 40 40" aria-hidden="true">${cakeAt(20, 22, 1.45, [-5.5, 0, 5.5])}</svg>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${cakeAt(11, 25, 0.95, [-3, 3])}${cakeAt(29, 25, 0.95, [0])}<circle cx="20" cy="8" r="5" fill="#FFD447" stroke="#2A3350" stroke-width="2"/></svg>`;
}
function renderBar() {
  renderSizes(G.modeEl, [{ n: 0, shown: '' }, { n: 1, shown: '' }], G.mode === 'orders' ? 1 : 0, (x) => modeIcon(x.n), (x) => tr(x.n ? T.orders : T.free), (n) => setMode(n ? 'orders' : 'free'));
  rankedSizes(G.levelEl, LEVELS, G.level, (x) => levelIcon(x.n), (x) => tr(T['lv' + x.n]), setLevel);
  G.levelEl.hidden = G.mode !== 'orders';
  renderSizes(G.kindEl, KINDS.map((k, n) => ({ n, shown: '' })), KINDS.indexOf(G.kind), (x) => kindIcon(KINDS[x.n]), (x) => tr(T['kind_' + KINDS[x.n]]), (n) => setKind(KINDS[n]));
  G.kindEl.hidden = G.mode !== 'free';
  G.bellBtn.setAttribute('aria-label', tr(T.bell));
  G.resetBtn.setAttribute('aria-label', tr(G.armed ? T.resetArmed : T.reset));
  G.resetBtn.title = tr(T.reset);
}
const kindIcon = (k) => k === 'cake' ? modeIcon(0)
  : k === 'cupcakes' ? `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 22h20l-3 14H13z" fill="#A3CCFF" stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 23l1 12M24 23l-1 12" stroke="#2A3350" stroke-width="1.2" opacity=".4"/><path d="M9 23c0-6 5-9 11-9s11 3 11 9z" fill="#FF9CC2" stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 16c1-5 4-7 7-7s6 2 7 7" fill="#FF9CC2" stroke="#2A3350" stroke-width="2.2"/><circle cx="20" cy="8" r="4" fill="#D92B43" stroke="#2A3350" stroke-width="2"/></svg>`
  : `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6l4.2 8.6 9.4 1.3-6.8 6.6 1.6 9.4L20 27.5l-8.4 4.4 1.6-9.4-6.8-6.6 9.4-1.3z" fill="#E9A65A" stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 11l2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.8z" fill="#FF9CC2"/><circle cx="20" cy="20" r="2" fill="#FFFFFF" stroke="#2A3350" stroke-width="1.4"/></svg>`;
// Free mode: what she bakes. Each keeps its own, half made or done, to come back to.
function setKind(k) {
  if (G.mode !== 'free' || G.kind === k) return;
  pause();
  G.kind = k;
  sfx.whoosh();
  G.phase = restPhase();
  G.tab = tabsNow()[0];
  renderBar();
  renderKit();
  layout();
  syncDone();
  anim(G.cakeCv, [{ transform: 'translateX(-30%) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'ease-out' });
  sayStart();
  armHint();
  save(true);
}
const startWords = () => (G.kind === 'cupcakes' ? T.startCupcakes : G.kind === 'cookies' ? T.startCookies : T.freeStart);
function sayStart() { if (G.phase === 'build') say(startWords()); }   // not over a bake that's already out of the oven
// The phase the bake on the counter is in when she comes to it: being made, baked (a cake on show in free mode, at a
// birthday party at the customers'), or cupcakes or cookies being decorated or done.
function restPhase() {
  const c = cake();
  if (isTreat(c)) return c.done && G.mode === 'free' ? 'shown' : c.baked ? 'decorate' : 'build';
  if (G.mode === 'free') return c.baked ? 'shown' : 'build';
  return partyDue() ? 'party' : 'build';
}
// The tray's tabs for what's on the counter now.
function tabsNow() {
  const c = cake();
  if (!isTreat(c)) return TABS;
  if (c.baked) return c.kind === 'cookies' ? ['frost', 'tops', 'pen'] : ['frost', 'tops'];
  return [c.kind === 'cupcakes' ? 'batter' : 'cutter'];
}
function labelHits() {
  G.ovenBtn.setAttribute('aria-label', tr(T.oven));
  G.whoBtn.forEach((b) => b.setAttribute('aria-label', tr(T.customer)));
}
function setMode(m) {
  if (G.mode === m) return;
  pause();
  G.mode = m;
  sfx.whoosh();
  hideCustomers();
  if (m === 'free') { G.phase = restPhase(); sayStart(); }
  else if (!G.paying) G.phase = restPhase();
  G.tab = tabsNow()[0];
  renderBar();
  renderKit();
  layout();
  // back to the customers: one that was paying goes on paying
  if (m === 'orders') { if (G.paying) resumePay(); else if (partyDue()) resumeParty(); else if (!G.queue.length) newRound(true); else { showCustomers('walk'); later(900, greet); } }
  syncDone();
  armHint();
  save(true);
}
function setLevel(n) {
  if (G.level === n) return;
  G.level = n;
  renderBar();
  newRound(true);
  save(true);
}
function disarm() {
  clearTimeout(G.armed);
  G.armed = 0;
  G.resetBtn.classList.remove('armed');
  G.resetBtn.setAttribute('aria-label', tr(T.reset));
}
function tapReset() {
  if (!['build', 'shown', 'decorate'].includes(G.phase)) return;
  if (!G.armed) {
    G.armed = setTimeout(disarm, 3000);
    G.resetBtn.classList.add('armed');
    G.resetBtn.setAttribute('aria-label', tr(T.resetArmed));
    return;
  }
  disarm();
  if (G.mode === 'free') newFreeCake();
  else { G.cakes.orders = freshFor(G.queue[0] && G.queue[0].order); G.phase = 'build'; G.tab = tabsNow()[0]; sfx.clear(); renderCake(); renderKit(); reactAll(); save(); }
}

/* ---------- the tray ---------- */
// What is on the counter: the customer's cake, cupcakes or cookies; in free mode, what she chose to bake.
const cake = () => (G.mode === 'orders' ? G.cakes.orders : G.kind === 'cake' ? G.cakes.free : G.treats[G.kind]);
function iconCake(cv, w, h, c, W, y) {
  const x = fitCanvas(cv, w, h);
  x.clearRect(0, 0, w, h);
  x.translate(w / 2, y);
  drawCake(x, c, W, {});
}
function renderKit() {
  G.kit.hidden = ['shown', 'roundDone'].includes(G.phase);
  G.kit.style.visibility = ['build', 'decorate'].includes(G.phase) ? '' : 'hidden';
  const ck = cake(), treat = isTreat(ck), shown = tabsNow();
  if (!shown.includes(G.tab)) G.tab = shown[0];
  G.bellBtn.hidden = G.phase !== 'decorate';
  G.tabsEl.querySelectorAll('.bk-tab[data-tab]').forEach((b) => {
    const id = b.dataset.tab, cv = b.firstChild;
    b.hidden = !shown.includes(id);
    b.setAttribute('aria-selected', String(id === G.tab));
    b.setAttribute('aria-label', tr(T[id]));
    const look = id === 'frost' ? ck.kind || 'cake' : '1';
    if (b.dataset.drawn === look) return;
    b.dataset.drawn = look;
    if (id === 'shape') iconCake(cv, 54, 54, { ...plainCake(), shape: 'heart' }, 40, 34);
    else if (id === 'tiers') iconCake(cv, 54, 54, { ...plainCake(), tiers: 3 }, 40, 44);
    else if (id === 'sponge') iconCake(cv, 54, 54, { ...plainCake(), tiers: 2, sponge: 1 }, 42, 40);
    else if (id === 'batter') iconTreat(cv, 'cupcakes', { s: 1, b: 0, f: -1, t: '' }, false, 54);
    else if (id === 'cutter') iconCutter(cv, 'star', 54);
    else if (id === 'frost' && treat) iconTreat(cv, ck.kind, { s: 0, b: ck.kind === 'cupcakes' ? 0 : 'round', f: 0, t: '' }, true, 54);
    else if (id === 'frost') iconCake(cv, 54, 54, { ...plainCake(), frost: 0 }, 40, 36);
    else if (id === 'pen') { const c = fitCanvas(cv, 54, 54); c.clearRect(0, 0, 54, 54); squiggle(c, 6, 46, 30, 6, INKS[1].c); drawBag(c, 18, 40, 38, INKS[1].c); }
    else { const c = fitCanvas(cv, 54, 54); c.clearRect(0, 0, 54, 54); drawTop(c, 'strawberry', 27, 29, 40); }
  });
  const opts = G.optsEl;
  opts.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
  opts.textContent = '';
  const add = (label, checked, draw, onClick, extra) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bk-opt' + (extra ? ' ' + extra : '');
    b.setAttribute('aria-label', tr(label));
    if (checked !== null) { b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(checked)); }
    const cv = document.createElement('canvas');
    b.append(cv);
    draw(cv);
    if (onClick) b.addEventListener('click', onClick);
    opts.append(b);
    return b;
  };
  // a choice she can tap or pull up and drop where she likes: a topping, a cupcake case, a cookie cutter, an icing
  const drag = (label, draw, what, k) => {
    const b = add(label, null, draw, (e) => { if (e.detail === 0) applyTap(what, k); }, 'drag' + (what === 'top' && G.fresh === k ? ' new' : ''));
    b.dataset.drag = what;
    b.dataset.k = k;
    if (what === 'top') b.dataset.top = k; else b.dataset.opt = k;
    return b;
  };
  if (G.tab === 'batter') SPONGES.forEach((f, i) => drag(T['cup' + i], (cv) => iconTreat(cv, 'cupcakes', { s: i, b: i, f: -1, t: '' }, true), 'batter', i));
  else if (G.tab === 'cutter') CUTTERS.forEach((k) => drag(T['cut_' + k], (cv) => iconCutter(cv, k), 'cutter', k));
  else if (G.tab === 'frost' && treat) FROSTS.forEach((f, i) => drag(f.name, (cv) => iconTreat(cv, ck.kind, { s: 0, b: ck.kind === 'cupcakes' ? 0 : 'round', f: i, t: '' }, true), 'frost', i));
  else if (G.tab === 'shape') SHAPES.forEach((s) => { const b = add(T[s], ck.shape === s, (cv) => iconCake(cv, 68, 68, { ...plainCake(), shape: s }, 54, 44), () => setShape(s)); b.dataset.opt = s; });
  else if (G.tab === 'tiers') [1, 2, 3].forEach((n) => { const b = add(T['tier' + n], ck.tiers === n, (cv) => iconCake(cv, 68, 68, { ...plainCake(), shape: ck.shape, tiers: n }, 50, 56), () => setTiers(n)); b.dataset.opt = n; });
  else if (G.tab === 'sponge') SPONGES.forEach((f, i) => { const b = add(f.name, ck.sponge === i, (cv) => iconCake(cv, 68, 68, { ...plainCake(), shape: ck.shape, tiers: 2, sponge: i }, 52, 50), () => setSponge(i)); b.dataset.opt = i; });
  else if (G.tab === 'pen') {
    INKS.forEach((k, i) => {
      const b = add(k.name, G.ink === i, (cv) => { const c = fitCanvas(cv, 68, 68); c.clearRect(0, 0, 68, 68); squiggle(c, 8, 58, 44, 8, k.c); drawBag(c, 22, 50, 46, k.c); }, () => { if (G.ink !== i) { G.ink = i; sfx.pick(i + 3); renderKit(); armHint(); } });
      b.dataset.ink = i;
    });
    const u = add(T.undo, null, (cv) => drawEraser(cv), undoPen, 'bk-undo');
    u.dataset.opt = 'undo';
  } else if (G.tab === 'frost') FROSTS.forEach((f, i) => { const b = add(f.name, ck.frost === i, (cv) => iconCake(cv, 68, 68, { ...plainCake(), shape: ck.shape, frost: i }, 54, 44), () => setFrost(i)); b.dataset.opt = i; });
  else TOPS.filter((t) => G.coins >= t.at).forEach((t) => drag(t.name, (cv) => { const c = fitCanvas(cv, 68, 68); c.clearRect(0, 0, 68, 68); drawTop(c, t.id, 34, t.id === 'candle' ? 42 : 36, 52, false); }, 'top', t.id));
  if (G.tab === 'tops' && ['build', 'decorate'].includes(G.phase)) G.fresh = null;   // seen: only once the tray shows it
  layoutKit();
  mark();
}
function layoutKit() {
  G.kit.classList.toggle('narrow', G.el.tray.clientWidth < [...G.tabsEl.children].filter((b) => !b.hidden).length * 70 + 6 * 86 + 40);
}

/* ---------- changing the cake ---------- */
function changed(what, extra) {
  renderCake();
  renderKit();
  save();
  if (G.mode === 'orders') react(what, extra);
  armHint();
}
function setShape(s) {
  const c = cake();
  if (c.shape === s || G.phase !== 'build') return;
  c.shape = s;
  c.tops.forEach((t) => { [t.u, t.v] = snapOn(c, t.u, t.v); });
  sfx.pick(SHAPES.indexOf(s) + 3);
  boingCake();
  changed('shape');
}
function setTiers(n) {
  const c = cake();
  if (c.tiers === n || G.phase !== 'build') return;
  const up = n > c.tiers;
  c.tiers = n;
  c.tops.forEach((t) => { [t.u, t.v] = snapOn(c, t.u, t.v); });
  sfx.grow(up);
  boingCake();
  changed('tiers');
}
function setSponge(i) {
  const c = cake();
  if (c.sponge === i || G.phase !== 'build') return;
  c.sponge = i;
  sfx.bkSquish(i + 2);
  boingCake();
  changed('sponge');
}
function setFrost(i) {
  const c = cake();
  if (c.frost === i || G.phase !== 'build') return;
  c.frost = i;
  sfx.bkSplat(i);
  boingCake();
  const r = G.cakeCv.getBoundingClientRect();
  sparkle(r.left + r.width / 2, r.top + r.height * 0.45, [FROSTS[i].top, '#FFFFFF', FROSTS[i].side], 7, r.width * 0.35);
  changed('frost');
}
function addTop(k, u, v, how) {
  const c = cake();
  if (G.phase !== 'build') return false;
  if (c.tops.length >= MAX_TOPS) { sfx.oops(); return false; }
  const t = { k, u, v };
  c.tops.push(t);
  sfx.bkSquish(c.tops.length);
  renderCake();
  const P = G.P, r = G.el.stage.getBoundingClientRect();
  sparkle(r.left + P.cake.cx + u * P.cake.W, r.top + P.cake.y + v * P.cake.W, SPARKS, how === 'tap' ? 5 : 4, P.cake.W * 0.12);
  changed('tops', k);
  return true;
}
function boingCake() { anim(G.cakeCv, [{ transform: 'scale(1.06, .94)' }, { transform: 'scale(.98, 1.03)', offset: 0.5 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); }

/* ---------- customers ---------- */
const roundSize = () => ROUND[G.level];
function newRound(fresh) {
  pause();
  G.mode = 'orders';
  G.served = 0;
  G.paying = false;
  const first = shuffle(CUSTOMERS.slice());
  G.queue = [];
  G.queue.push({ who: first[0], order: makeOrder(G.level, null, birthday()) });
  if (G.level === 6) G.queue.push({ who: first[1], order: makeOrder(G.level, G.queue[0].order, birthday()) });
  G.cakes.orders = freshFor(G.queue[0].order);
  G.phase = 'build';
  G.tab = tabsNow()[0];
  renderBar();
  renderKit();
  syncDone();
  hideCustomers();
  layout();
  showCustomers('walk');
  if (fresh) later(800, greet);
  save();
  armHint();
}
function greet() {
  if (G.mode !== 'orders' || !G.queue.length || G.phase !== 'build') return;
  const o = G.queue[0].order;
  say(G.level === 6 && G.queue.length > 1 ? T.helloTwo : o.bday ? T.helloBday : o.kind === 'cupcakes' ? T.helloCupcakes : o.kind === 'cookies' ? T.helloCookies : T.hello, { after: true });
}
function hideCustomers() {
  G.whoEl.concat(G.friendEls).forEach((w) => { w.hidden = true; });
  G.whoBtn.forEach((b) => { b.hidden = true; });
  G.bubble.hidden = true;
}
// The customers come to the counter: 'walk' in from the side, 'step' up from second in the queue, or are 'still'
// there (coming back to the game). The one at the counter shows its order; at level 6 both do, one after the other,
// and then the bubbles close, to be remembered (a tap on a customer peeks again).
function showCustomers(how) {
  if (G.mode !== 'orders') return;
  G.queue.forEach((q, i) => {
    const w = G.whoEl[i];
    w.hidden = false;
    G.whoBtn[i].hidden = false;
    q.happy = false;
    const st = orderCheck(cake(), q.order, G.level);
    q.all = st.all;
    q.pre = st.pre;
    paintCustomer(i);
    if (how === 'walk') anim(w, [{ transform: 'translateX(-120%)' }, { transform: 'translateX(5%) translateY(-5%)', offset: 0.7 }, { transform: 'none' }], { duration: 700 + i * 300, easing: 'ease-out' });
    if (how === 'step' && i === 0) {
      const P = G.P, dx = P.cust2.cx - P.cust.cx;
      anim(w, [{ transform: `translateX(${dx}px) scale(${P.cust2.w / P.cust.w})` }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
    }
  });
  if (how === 'walk') sfx.bkBell();
  const wait = how === 'walk' ? 900 : how === 'step' ? 600 : 0;
  if (G.level === 6) {
    if (how === 'walk' && G.queue.length > 1) {
      showBubble(0, wait);
      later(wait + 3800, () => showBubble(1, 0));
      later(wait + 7600, () => closeBubble());
    } else if (how === 'step') later(wait, () => { closeBubble(); G.bubble.hidden = false; anim(G.bubble, [{ transform: 'scale(.3)' }, { transform: 'none' }], { duration: 300 }); });
    else { showBubble(0, wait); later(wait + 4200, () => closeBubble()); }
  } else showBubble(0, wait);
}
function paintCustomer(i) {
  const q = G.queue[i], w = G.whoEl[i], P = G.P;
  if (!q || !P) return;
  const box = i ? P.cust2 : P.cust;
  w.dataset.who = q.who;
  w.dataset.bday = q.order.bday || '';
  paintArt(w.firstChild, q.who + (q.happy ? '-happy' : ''), box.w, box.cut, box.cut);
  if (q.order.bday) partyHat(w.firstChild, q.who, box.w, q.order.bday);
}
// A party hat on a customer drawn w wide on canvas cv, and with age, a rosette on their front saying how old they are.
function partyHat(cv, who, w, age) {
  const r = cv.width / parseFloat(cv.style.width), c = cv.getContext('2d'), [x, y, deg] = HATS[who] || [50, 25, 0];
  c.save();
  c.setTransform((r * w) / 100, 0, 0, (r * w) / 100, 0, 0);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = 1.25;
  c.save();
  c.translate(x, y);
  c.rotate((deg * Math.PI) / 180);
  const cone = new Path2D('M-10 0L0-22 10 0Q0 3.6-10 0Z');
  c.fillStyle = '#FFD447'; c.fill(cone);
  c.save(); c.clip(cone); c.strokeStyle = '#FF6FA0'; c.lineWidth = 3.4;
  for (let k = -26; k < 10; k += 7) { c.beginPath(); c.moveTo(-14, k + 7); c.lineTo(14, k - 4); c.stroke(); }
  c.restore();
  c.stroke(cone);
  c.fillStyle = '#4BA6E6';
  [[-5, -2.5], [3, -8.5], [-1, -15]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 1.4, 0, 7); c.fill(); });
  c.beginPath(); c.arc(0, -23, 3.6, 0, 7); c.fillStyle = '#FF6FA0'; c.fill(); c.stroke();
  c.restore();
  if (age) {
    // the rosette: ribbons, a ring of petals, and the number
    c.fillStyle = '#4BA6E6';
    [[-1, 1], [1, 1]].forEach(([sx]) => { c.beginPath(); c.moveTo(50, 86); c.lineTo(50 + sx * 7, 99); c.lineTo(50 + sx * 2.5, 97); c.closePath(); c.fill(); c.stroke(); });
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; c.beginPath(); c.arc(50 + Math.cos(a) * 7.4, 84 + Math.sin(a) * 7.4, 3.2, 0, 7); c.fillStyle = '#FFD447'; c.fill(); c.stroke(); }
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; c.beginPath(); c.arc(50 + Math.cos(a) * 7.4, 84 + Math.sin(a) * 7.4, 2.6, 0, 7); c.fill(); }
    c.beginPath(); c.arc(50, 84, 7, 0, 7); c.fillStyle = '#FFFFFF'; c.fill(); c.stroke();
    c.fillStyle = INKC;
    c.font = '800 11px Grandstander, "Chalkboard SE", "Comic Sans MS", system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(age), 50, 84.8);
  }
  c.restore();
}
// A birthday's age in the thought bubble, at (x, y), s tall: a big number, and under it as many dots in rows of five.
function ageCard(c, age, x, y, s) {
  c.save();
  c.lineJoin = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = Math.max(1.5, s * 0.03);
  c.fillStyle = '#FFD447';
  c.beginPath(); c.arc(x, y + s * 0.22, s * 0.22, 0, 7); c.fill(); c.stroke();
  c.fillStyle = INKC;
  c.font = `800 ${Math.round(s * 0.3)}px Grandstander, "Chalkboard SE", "Comic Sans MS", system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(String(age), x, y + s * 0.235);
  const d = s * 0.11, rows = Math.ceil(age / 5);
  for (let k = 0; k < age; k++) {
    const row = Math.floor(k / 5), inRow = Math.min(5, age - row * 5), col = k % 5;
    c.beginPath();
    c.arc(x + (col - (inRow - 1) / 2) * d * 1.25, y + s * 0.56 + row * d * 1.3, d * 0.48, 0, 7);
    c.fillStyle = '#FF6FA0'; c.fill(); c.lineWidth = Math.max(1, s * 0.018); c.stroke();
  }
  c.restore();
  return rows;
}
function showBubble(i, delay) {
  if (!G.queue[i]) return;
  const go = () => {
    if (!G.queue[i] || G.mode !== 'orders') return;
    G.peek = i;
    G.bubble.dataset.who = i;
    G.bubble.classList.remove('closed');
    placeBubble();
    drawBubble();
    G.bubble.hidden = false;
    anim(G.bubble, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    sfx.pop(3 + i);
  };
  if (delay) { G.bubble.hidden = true; later(delay, go); } else go();
}
// Level 6: the bubble shrinks to thinking dots over the customer at the counter.
function closeBubble() {
  if (G.level !== 6 || !['build', 'decorate'].includes(G.phase) || !G.queue.length) return;
  G.peek = 0;
  G.bubble.dataset.who = 0;
  G.bubble.classList.add('closed');
  placeBubble();
  drawBubble();
}
function tapCustomer(i) {
  if (G.mode !== 'orders' || !G.queue[i]) return;
  hop(i, 0.7);
  sfx.hello(i * 3 + 1);
  if (!['build', 'decorate'].includes(G.phase)) return;
  if (G.level === 6) {
    showBubble(i, 0);
    clearTimeout(G.peekTimer);
    G.timers.delete(G.peekTimer);
    G.peekTimer = later(3500, () => closeBubble());
  } else if (G.bubble.hidden) showBubble(0, 0);
  armHint();
}
function drawBubble() {
  const q = G.queue[+G.bubble.dataset.who || 0], P = G.P;
  if (!q || !P) return;
  const closed = G.bubble.classList.contains('closed'), b = P.bubbleBox;
  const cv = G.bubble.querySelector('canvas');
  cv.hidden = closed;
  G.bubble.querySelector('.bk-think').hidden = !closed;
  G.bubble.querySelector('.bk-hearts').hidden = closed;
  if (closed) return;
  if (isTreat(q.order)) {
    // cupcakes or cookies: just them, on a plate
    const pl = plateOf(q.order.n), cup = q.order.kind === 'cupcakes';
    const w = b.w - 20, h = b.h - 30 - 24 * P.s, c = fitCanvas(cv, w, h), up = (pl.back ? 0.12 : 0) * pl.big + (cup ? 0.3 : 0.12) * pl.big + 0.04, down = pl.rx * K + 0.06;
    const W = Math.min(w / (2 * pl.rx + 0.08), h / (up + down));
    c.clearRect(0, 0, w, h);
    G.bubble.dataset.age = '';
    c.translate(w / 2, h / 2 + ((up - down) * W) / 2);
    drawTreat(c, orderTreat(q.order), W, { plate: true });
    cv.style.marginBottom = 22 * P.s + 'px';
    renderHearts();
    return;
  }
  const w = b.w - 20, h = b.h - 30 - 24 * P.s, oc = orderCake(q.order), age = q.order.bday;
  const up = oc.tiers * TIER_H + TIER_W[oc.tiers - 1] * K * 0.5 + (q.order.tops.candle ? 0.2 : 0.1), down = 0.25;
  const c = fitCanvas(cv, w, h), W = Math.min(w * (age ? 0.62 : 0.74), h / (up + down));
  c.clearRect(0, 0, w, h);
  G.bubble.dataset.age = age || '';
  // a birthday: how old, on the left, and the cake beside it
  if (age) ageCard(c, age, w * 0.13, h * 0.04, Math.min(h * 0.62, w * 0.3));
  c.translate(w / 2 + (age ? w * 0.12 : 0), h / 2 + ((up - down) * W) / 2);
  drawCake(c, oc, W, { stand: true, big: age && oc.tiers === 3 ? 1.2 : 1.4, lit: !!age });   // the small top's candles, side by side
  cv.style.marginBottom = 22 * P.s + 'px';
  renderHearts();
}
// A row of hearts under the bubble's picture, one for each thing the customer asked for, filled when the cake gets it.
function renderHearts() {
  const who = +G.bubble.dataset.who || 0, q = G.queue[who], el = G.bubble.querySelector('.bk-hearts');
  if (!q) return;
  const parts = G.level === 4 ? 1 : isTreat(q.order) ? q.order.need.length : orderParts(q.order);
  const ok = who === 0 ? countOk(orderCheck(cake(), q.order, G.level), q.order, parts) : 0;
  el.innerHTML = Array.from({ length: parts }, (_, i) => `<svg viewBox="0 0 24 24"><path d="M12 21C3 15 1 9 5 5.5c2.6-2.2 5.6-1.2 7 1 1.4-2.2 4.4-3.2 7-1C23 9 21 15 12 21z" fill="${i < ok ? '#FF6FA0' : '#fff'}" stroke="#2A3350" stroke-width="2"/></svg>`).join('');
}
function countOk(st, o, parts) {
  if (G.level === 4) return st.all ? 1 : 0;
  if (isTreat(o)) { const n = o.need.filter((k) => st[k]).length; return st.all ? parts : Math.min(n, parts - 1); }
  let n = 0;
  PARTS.forEach((p) => { if (o.need.includes(p) && st[p]) n++; });
  Object.keys(o.tops).forEach((k) => { if (st.tops[k]) n++; });
  return st.all ? orderParts(o) : Math.min(n, orderParts(o) - 1);
}

// How the customer at the counter takes a change to the cake: a nod when it's what they wanted, a gentle shake when
// it isn't, and delight when it's all just right. what: 'shape', 'tiers', 'frost', 'tops' (k added) or 'off' (k taken off).
function react(what, k) {
  const q = G.queue[0];
  if (!q || G.phase !== 'build') return;
  const st = checkOrder(cake(), q.order, G.level), was = q.all;
  q.all = st.all;
  if (+G.bubble.dataset.who === 0) renderHearts();
  if (st.all) {
    if (!was) {
      q.happy = true;
      paintCustomer(0);
      hop(0);
      sfx.bkYum();
      say(T.perfect);
      later(600, () => { if (G.phase === 'build') pulse(G.ovenBtn, true); });
    }
    return;
  }
  if (q.happy) { q.happy = false; paintCustomer(0); clearPulses(); }
  const want = q.order.tops[k] || 0, have = k ? countOf(cake(), k) : 0;
  let good;
  const counted = k === 'candle' && q.order.bday;   // a birthday's candles are counted at every level
  if (what === 'tops') {
    if (G.level === 4 && !counted) { if (want) { sfx.bkNod(); hop(0, 0.5); } return; }   // easy orders don't mind extras
    good = want > 0 && have <= want;
    if (good) say(num(have, FEM_TOPS.includes(k)));
  } else if (what === 'off') {
    if ((G.level === 4 && !counted) || have < want) return;
    good = true;
  } else {
    if (G.level === 4 && !q.order.need.includes(what)) return;
    good = st[what];
  }
  if (good) { sfx.bkNod(); hop(0, 0.5); } else shake(0);
}
function reactAll() { const q = G.queue[0]; if (q) { const st = orderCheck(cake(), q.order, G.level); q.all = st.all; q.pre = st.pre; q.happy = false; paintCustomer(0); renderHearts(); } }
function hop(i, k = 1) { anim(G.whoEl[i], [{ transform: 'none' }, { transform: `translateY(${-9 * k}%) scale(${1 + 0.03 * k}, ${1 - 0.03 * k})`, offset: 0.35 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
function shake(i) {
  sfx.oops();
  anim(G.whoEl[i], [0, -5, 5, -4, 3, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 520, easing: 'ease-in-out' });
  if (!G.bubble.hidden && +G.bubble.dataset.who === i) anim(G.bubble, [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 400 });
}

/* ---------- baking ---------- */
const stopCakeAnims = () => G.cakeCv.getAnimations().forEach((a) => a.cancel());
// The cake's canvas moved into the oven's window (k = 1), or half way there and lifted (k = 0.5), in the layout as it
// is now.
function ovenAt(k) {
  const P = G.P, o = P.ovenWin, b = P.cakeBox;
  const dx = o.x + o.w / 2 - (b.x + b.w / 2), dy = o.y + o.h * 0.55 - (b.y + b.h * 0.62), sc = Math.min(o.w / b.w, o.h / (b.h * 0.8)) * 0.95;
  return k === 1 ? `translate(${dx}px, ${dy}px) scale(${sc})` : `translate(${dx * 0.5}px, ${dy * 0.5 - 60 * P.s}px) scale(${(1 + sc) / 2})`;
}
function bake() {
  if (!G.open || G.phase !== 'build' || G.drag) return;
  const c = cake();
  if (isTreat(c) && !c.items.length) {
    // nothing in the tin or cut out yet
    sfx.oops();
    anim(G.ovenBtn, [0, -3, 3, -2, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 400 });
    pulse(G.tabsEl.querySelector(`[data-tab="${tabsNow()[0]}"]`));
    armHint();
    return;
  }
  if (G.mode === 'orders') {
    const q = G.queue[0], st = q && orderCheck(c, q.order, G.level);
    if (!q || !(isTreat(c) ? st.pre : st.all)) {
      // the oven waits for the cake the customer wants
      shake(0);
      anim(G.ovenBtn, [0, -3, 3, -2, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 400 });
      say(isTreat(c) ? T.notYetTreat : T.notYet);
      if (G.level === 6) tapCustomer(0);
      armHint();
      return;
    }
  }
  clearPulses();
  disarm();
  G.phase = 'baking';
  renderKit();
  hideHand();
  sfx.whoosh();
  stopCakeAnims();
  // into the oven: it stays there while it bakes, wherever layout() puts the oven
  G.inOven = true;
  G.cakeCv.style.transform = ovenAt(1);
  anim(G.cakeCv, [{ transform: 'none' }, { transform: ovenAt(0.5), offset: 0.5 }, { transform: ovenAt(1) }], { duration: 650, easing: 'ease-in-out' });
  later(650, () => {
    G.glow.classList.add('on');
    sfx.bkHum();
    for (let i = 0; i < 6; i++) later(i * 280, () => sfx.bkTick(i));
  });
  later(2500, () => {
    G.glow.classList.remove('on');
    sfx.bkDing();
    c.baked = true;
    renderCake();
    stopCakeAnims();
    // and out again, from where the oven is now
    G.inOven = false;
    G.cakeCv.style.transform = '';
    anim(G.cakeCv, [{ transform: ovenAt(1) }, { transform: ovenAt(0.5), offset: 0.5 }, { transform: 'none' }], { duration: 650, easing: 'ease-in-out' });
    later(650, () => {
      steam();
      const r = G.cakeCv.getBoundingClientRect();
      sparkle(r.left + r.width / 2, r.top + r.height * 0.4, ['#FFD447', '#FFFFFF', '#FF9CC2'], 10, r.width * 0.45);
      save();
      if (isTreat(c)) treatBaked(); else if (G.mode === 'free') showOff(); else if (G.queue[0] && G.queue[0].order.bday) party(); else serve();
    });
  });
}
function steam() {
  if (REDUCED) return;
  const P = G.P;
  for (let i = 0; i < 4; i++) {
    const s = document.createElement('i');
    s.className = 'bk-steam';
    const x = P.cake.cx + (i - 1.5) * P.cake.W * 0.18, y = P.cake.y - P.cake.W * (0.25 + 0.19 * cake().tiers);
    s.style.transform = `translate(${x}px, ${y}px) scale(0)`;
    G.el.stage.append(s);
    const a = anim(s, [{ transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 0.9 }, { transform: `translate(${x + (i % 2 ? 12 : -12)}px, ${y - 70 * P.s}px) scale(1.6)`, opacity: 0 }], { duration: 1100 + i * 120, delay: i * 140, easing: 'ease-out', fill: 'backwards' });
    if (a) a.onfinish = a.oncancel = () => s.remove(); else s.remove();
  }
}

/* ---------- birthdays: candles lit, friends gather, Happy Birthday, and she blows the candles out ---------- */
const candles = () => cake().tops.filter((t) => t.k === 'candle');
const litCandles = () => candles().filter((t) => !t.o);
// A birthday cake out of the oven, at the customers, waiting to be blown out (she may have left and come back).
const partyDue = () => G.mode === 'orders' && !G.paying && !!G.queue[0] && !!G.queue[0].order.bday && G.cakes.orders.baked;
// The birthday customer's cake is out of the oven: its candles are lit, two friends pop up in party hats, everyone
// sways to Happy Birthday with notes floating up, and then she blows the candles out, one flame at a time.
function party() {
  G.phase = 'party';
  G.blowable = false;
  G.bubble.hidden = true;
  G.queue[0].happy = true;
  paintCustomer(0);
  renderKit();
  friendsIn(true);
  tune();
  sing(TUNE_MS);
  later(TUNE_MS, readyToBlow);
  save();
  armHint();
}
function readyToBlow() {
  G.blowable = true;
  unsway();
  say(T.blow);
  mark();
  armHint();
  later(500, hint);   // the hand shows her at once: a tap on a flame
}
// Back to a birthday cake waiting to be blown out (back to the game, to the customers, or after a reload): the
// friends are there and the candles as she left them, and she can blow them out at once.
function resumeParty() {
  G.phase = 'party';
  hideCustomers();
  G.queue.forEach((q, i) => { q.happy = i === 0; G.whoEl[i].hidden = G.whoBtn[i].hidden = false; paintCustomer(i); });
  renderKit();
  if (!litCandles().length) { serve(); return; }   // all blown out already: the customer takes the cake
  friendsIn(false);
  G.blowable = true;
  mark();
  later(600, () => say(T.blow));
  armHint();
}
function friendsIn(pop) {
  const used = new Set(G.queue.map((q) => q.who));
  if (!G.friends || G.friends.some((f) => used.has(f))) G.friends = shuffle(CUSTOMERS.filter((w) => !used.has(w))).slice(0, 2);
  G.friendEls.forEach((e, i) => {
    e.hidden = false;
    paintFriend(i);
    if (pop) anim(e, [{ transform: 'translateY(85%)' }, { transform: 'translateY(-6%)', offset: 0.7 }, { transform: 'none' }], { duration: 600, delay: 250 + i * 300, easing: 'ease-out', fill: 'backwards' });
  });
  if (pop) { later(250, () => sfx.hello(3)); later(550, () => sfx.hello(6)); }
  mark();
}
function paintFriend(i) {
  const P = G.P, f = P && P.friends[i], who = G.friends && G.friends[i], e = G.friendEls[i];
  if (!f || !who || e.hidden) return;
  e.dataset.who = who;
  paintArt(e.firstChild, who + '-happy', f.w, f.w);
  partyHat(e.firstChild, who, f.w, 0);
}
function unsway() { G.whoEl.concat(G.friendEls).forEach((e) => e.classList.remove('bk-sway')); }
// Everyone sways for ms, and notes float up from the singers.
function sing(ms) {
  const singers = [G.whoEl[0], ...G.friendEls];
  singers.forEach((e) => e.classList.add('bk-sway'));
  later(ms, unsway);
  if (REDUCED) return;
  for (let t = 250; t < ms - 500; t += 520) later(t, () => {
    const P = G.P, e = pick(singers), r = e.getBoundingClientRect(), st = G.el.stage.getBoundingClientRect(), n = document.createElement('i');
    n.className = 'bk-note';
    n.textContent = pick(['♪', '♫']);
    n.style.color = pick(['#FF6FA0', '#4BA6E6', '#3DBB5A', '#9B6BF0', '#FF8A33']);
    const x = r.left - st.left + r.width * (0.25 + Math.random() * 0.5), y = Math.max(10, r.top - st.top + r.height * 0.12);
    G.el.stage.append(n);
    const a = anim(n, [{ transform: `translate(${x}px, ${y}px) scale(.6)`, opacity: 0 }, { transform: `translate(${x + 10}px, ${y - 30 * P.s}px) scale(1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${x - 8}px, ${y - 90 * P.s}px) scale(1.1)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' });
    if (a) a.onfinish = a.oncancel = () => n.remove(); else n.remove();
  });
}
// Happy Birthday on the game's mallets, through a volume of its own that hushTune() turns down.
let tuneMix = null;
function tune() {
  hushTune();
  play((m, t0) => {
    const out = m.a.createGain(), room = m.a.createGain();
    out.connect(m.out);
    room.connect(m.room);
    const mix = tuneMix = { a: m.a, out, room, noise: m.noise };
    let t = t0 + 0.05;
    TUNE.forEach(([f, b], i) => {
      mallet(mix, t, f, 0.16, Math.max(0.35, b * BEAT * 1.3));
      bell(mix, t, f * 2, 0.02, 0.5);
      if (BASS[i]) mallet(mix, t, BASS[i], 0.12, 0.7);
      t += b * BEAT;
    });
  });
}
function hushTune() {
  const x = tuneMix;
  tuneMix = null;
  if (!x) return;
  try {
    const t = x.a.currentTime;
    [x.out, x.room].forEach((g) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.05); });
    setTimeout(() => { try { x.out.disconnect(); x.room.disconnect(); } catch (e) { /* already gone */ } }, 150);
  } catch (e) { /* no sound to stop */ }
}
// Each candle's flame on the stage, and whether it's burning.
function flames() {
  const P = G.P, sz = P.cake.W * TOP_SIZE.candle;
  return candles().map((t) => ({ t, x: P.cake.cx + t.u * P.cake.W, y: P.cake.y + t.v * P.cake.W - sz * 0.86, base: P.cake.y + t.v * P.cake.W, lit: !t.o }));
}
// A tap on a baked cake's candles: the nearest flame (or candle) within reach is blown out, or in free mode lit again.
// Returns whether it was near a candle.
function tapFlame(pt) {
  const c = cake();
  if (!c.baked || !G.P) return false;
  const reach = Math.max(30, G.P.cake.W * TOP_SIZE.candle * 1.1);
  const near = flames().filter((f) => G.phase !== 'party' || f.lit)
    .map((f) => ({ f, d: Math.hypot(pt.x - f.x, Math.max(0, pt.y - f.base, f.y - pt.y)) }))
    .filter((n) => n.d < reach).sort((a, b) => a.d - b.d)[0];
  if (!near) return false;
  const f = near.f;
  if (G.phase === 'party' && !G.blowable) { boingCake(); return true; }   // not yet: everyone's still singing
  if (f.lit) blowOut(f);
  else if (G.mode === 'free') { delete f.t.o; sfx.bkLight(); sparkleAt(f, ['#FFD447', '#FF8A33', '#FFFFFF']); renderCake(); save(); }
  return true;
}
function sparkleAt(f, cols) { const r = G.el.stage.getBoundingClientRect(); sparkle(r.left + f.x, r.top + f.y, cols, 5, 24); }
function blowOut(f) {
  f.t.o = 1;
  sfx.bkBlow(candles().length - litCandles().length);
  puff(f.x, f.y);
  renderCake();
  save();
  hideHand();
  armHint();
  if (!litCandles().length) allOut();
}
// A little grey puff of smoke rising from a flame just blown out.
function puff(x, y) {
  if (REDUCED) return;
  const P = G.P;
  for (let i = 0; i < 3; i++) {
    const e = document.createElement('i');
    e.className = 'bk-steam bk-puff';
    G.el.stage.append(e);
    const dx = (i - 1) * 6 * P.s;
    const a = anim(e, [{ transform: `translate(${x - 9}px, ${y - 9}px) scale(.3)`, opacity: 0.9 }, { transform: `translate(${x - 9 + dx}px, ${y - 9 - 50 * P.s}px) scale(${1.4 + i * 0.3})`, opacity: 0 }],
      { duration: 900 + i * 150, delay: i * 90, easing: 'ease-out', fill: 'backwards' });
    if (a) a.onfinish = a.oncancel = () => e.remove(); else e.remove();
  }
}
// Every candle out: hooray. At a birthday, everyone cheers and the customer takes the cake.
function allOut() {
  const r = G.cakeCv.getBoundingClientRect();
  sparkle(r.left + r.width / 2, r.top + r.height * 0.3, SPARKS, 12, r.width * 0.4);
  later(250, () => say(T.bday));
  if (G.phase !== 'party') { sfx.magic(); return; }
  G.blowable = false;
  mark();
  sfx.fanfare();
  confetti(['#FFD447', '#FF6FA0', '#4BA6E6', '#57C15A', '#B98CFF']);
  hop(0);
  G.friendEls.forEach((e, i) => later(120 * (i + 1), () => anim(e, [{ transform: 'none' }, { transform: 'translateY(-12%)', offset: 0.4 }, { transform: 'none' }], { duration: 450, easing: 'ease-out' })));
  later(1900, () => { if (G.phase === 'party') serve(); });
}

/* ---------- free mode: show it off, and it goes on the shelf ---------- */
function showOff() {
  G.phase = 'showoff';
  G.doneFree.won();   // the sticker is hers now, even if she leaves before the panel shows
  const c = cake();
  G.past = [JSON.parse(JSON.stringify(c)), ...G.past].slice(0, 4);
  save();
  anim(G.spot, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2600 });
  anim(G.cakeCv, [{ transform: 'none' }, { transform: 'translateY(-5%) rotate(-3deg) scale(1.05)', offset: 0.3 }, { transform: 'translateY(-5%) rotate(3deg) scale(1.05)', offset: 0.6 }, { transform: 'none' }], { duration: 1400, easing: 'ease-in-out' });
  if (!isTreat(c) && c.tops.some((t) => t.k === 'candle')) tune(); else sfx.fanfare();   // candles: Happy Birthday, and she can blow them out
  confetti(['#FF9CC2', '#FFD447', '#9BE3C1', '#A3CCFF', '#D2B7F8', !isTreat(c) && c.frost >= 0 ? FROSTS[c.frost].top : '#F8C985']);
  later(400, () => say(c.kind === 'cupcakes' ? T.showOffCupcakes : c.kind === 'cookies' ? T.showOffCookies : T.showOff));
  later(1500, () => {
    G.phase = 'shown';
    drawBg();
    syncDone(true);
  });
}
function newFreeCake() {
  if (G.mode !== 'free') return;
  if (G.kind === 'cake') G.cakes.free = plainCake(); else G.treats[G.kind] = plainTreat(G.kind);
  G.phase = 'build';
  G.tab = tabsNow()[0];
  G.penStack = [];
  hushTune();
  sfx.whoosh();
  stopCakeAnims();
  renderCake();
  renderKit();
  syncDone();
  anim(G.cakeCv, [{ transform: 'translateX(-30%) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'ease-out' });
  save();
  armHint();
}
function syncDone(fresh) {
  const free = G.mode === 'free' && G.phase === 'shown', round = G.mode === 'orders' && G.phase === 'roundDone';
  if (free) G.doneFree.show(G.kind === 'cupcakes' ? T.wowCupcakes : G.kind === 'cookies' ? T.wowCookies : T.wow, !!fresh); else G.doneFree.hide();
  if (round) G.doneOrders.show(roundSize() === 2 ? T.done2 : T.done3, !!fresh); else G.doneOrders.hide();
  renderKit();
}

/* ---------- orders: serving, paying, change ---------- */
function serve() {
  G.phase = 'serving';
  // what the customer pays: at levels 4 and 5 a few coins that hop into the jar by themselves; at 6 more coins than
  // the cake costs, for her to count into the jar, giving back the change
  G.paying = true;
  Object.assign(G, { due: 0, price: 0, back: 0, paid: 0, given: 0, left: [] });
  if (G.level === 6) {
    G.price = 3 + ((Math.random() * 3) | 0);
    G.back = 1 + ((Math.random() * 2) | 0);
    G.left = Array.from({ length: G.price + G.back }, (_, i) => i);
  } else G.due = G.level === 4 ? 2 : 3;
  save();
  renderKit();
  G.bubble.hidden = true;
  const q = G.queue[0], P = G.P;
  q.happy = true;
  paintCustomer(0);
  const dx = P.cust.cx - P.cake.cx;
  stopCakeAnims();
  // the cake goes to the customer (and stays gone underneath, should the animation be cut short)
  G.cakeCv.style.opacity = 0;
  anim(G.cakeCv, [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.6}px, ${-30 * P.s}px) scale(.8)`, opacity: 1, offset: 0.6 }, { transform: `translate(${dx}px, ${-10 * P.s}px) scale(.55)`, opacity: 0 }], { duration: 700, easing: 'ease-in' });
  later(700, () => {
    hop(0);
    sfx.bkYum();
    say(T.thanks);
    const r = G.whoEl[0].getBoundingClientRect();
    sparkle(r.left + r.width / 2, r.top + r.height * 0.35, ['#FF6FA0', '#FFD447', '#FF9CC2'], 10, r.width * 0.5);
  });
  payOn(G.level === 6 ? 1400 : 1300);
}
// The paying, from wherever it got to, after wait ms: coins still due hop into the jar one by one and then the
// customer goes; at level 6 the coins wait on the counter for her (startChange).
function payOn(wait) {
  if (G.level === 6) { later(wait, startChange); return; }
  const n = G.due;
  for (let i = 0; i < n; i++) later(wait + i * 330, () => { G.due--; flyCoin(G.P.cust.cx + (i - 1) * G.P.coin * 0.6, G.P.counterY - G.P.cust.w * 0.1, 'jar', i); });
  later(wait + n * 330 + 600, finishCustomer);
}
// Coming back (to the game, to the customers, or after a reload) to a customer part way through paying: they have
// their cake, and the paying goes on from where it stopped. Nothing paid is paid twice.
function resumePay() {
  G.phase = 'serving';
  hideCustomers();
  G.queue.forEach((q, i) => { q.happy = i === 0; G.whoEl[i].hidden = G.whoBtn[i].hidden = false; paintCustomer(i); });
  G.cakeCv.style.opacity = 0;
  renderKit();
  mark();
  payOn(500);
}
// A coin flies from (x, y) on the stage to the jar or back to the customer. A coin for the jar counts as soon as it
// sets off (so leaving the game can't lose it), and shows in the jar when it lands.
function flyCoin(x, y, to, i) {
  const P = G.P, s = P.coin, e = document.createElement('i');
  e.className = 'bk-coin';
  e.style.width = e.style.height = s + 'px';
  e.style.pointerEvents = 'none';
  G.el.stage.append(e);
  if (to === 'jar') { G.coins++; G.owed++; save(); }
  const tx = to === 'jar' ? P.jarBox.x + P.jarBox.w / 2 : P.cust.cx, ty = to === 'jar' ? P.jarBox.y + P.jarBox.h * 0.3 : P.counterY - P.cust.w * 0.25;
  const at = (px, py, sc = 1) => `translate(${px - s / 2}px, ${py - s / 2}px) scale(${sc})`;
  e.style.transform = at(tx, ty, 0.6);
  const land = (quiet) => {
    e.remove();
    if (to === 'jar') { G.owed = Math.max(0, G.owed - 1); drawJar(); }
    if (quiet || !G.open) return;
    if (to === 'jar') { sfx.bkCoin(i); unlockCheck(); } else sfx.bkCoin(i + 3);
  };
  const a = anim(e, [{ transform: at(x, y) }, { transform: at((x + tx) / 2, Math.min(y, ty) - 80 * P.s, 1.15), offset: 0.5 }, { transform: at(tx, ty, 0.6) }], { duration: 520, easing: 'ease-in-out' });
  if (a) { a.onfinish = () => land(false); a.oncancel = () => land(true); } else land(false);
}
// Level 6: the customer pays with more coins than the cake costs. The price tag shows how many go in the jar; the
// rest go back to the customer. Coming back to it, the tag and the coins are as she left them.
function startChange() {
  G.phase = 'change';
  G.tag.innerHTML = '<i></i>'.repeat(G.price);
  [...G.tag.children].forEach((e, i) => e.classList.toggle('full', i < G.paid));
  G.tag.hidden = false;
  placePrice();
  anim(G.tag, [{ transform: G.tag.style.transform + ' scale(.3)', opacity: 0 }, { transform: G.tag.style.transform, opacity: 1 }], { duration: 350, easing: 'ease-out' });
  const P = G.P;
  G.left.forEach((i, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bk-coin';
    b.setAttribute('aria-label', tr(T.coin));
    b.style.width = b.style.height = P.coin + 'px';
    b.dataset.i = i;
    G.el.stage.append(b);
    placeCoin(b, i);
    anim(b, [{ transform: `translate(${P.cust.cx}px, ${P.counterY - 80 * P.s}px) scale(.5)`, opacity: 0 }, { transform: b.style.transform, opacity: 1 }], { duration: 320, delay: k * 110, easing: 'ease-out', fill: 'backwards' });
    later(k * 110, () => sfx.bkCoin(k));
  });
  if (G.left.length) later(700, () => say(T.change, { after: true })); else later(600, finishCustomer);
  mark();
  armHint();
}
function looseCoins() { return [...G.el.stage.querySelectorAll('button.bk-coin')]; }
function placeCoin(b, i) {
  const P = G.P, s = P.coin;
  const x = P.coinRow.x + i * s * 1.08, y = P.coinRow.y;
  b.dataset.x = x + s / 2;
  b.dataset.y = y + s / 2;
  b.style.transform = `translate(${x}px, ${y}px)`;
}
function placePrice() {
  const P = G.P;
  if (!P || G.tag.hidden) return;
  const w = G.tag.offsetWidth, x = Math.max(8, Math.min(P.W - w - 8, P.jarBox.x + P.jarBox.w / 2 - w / 2));
  G.tag.style.transform = `translate(${x}px, ${P.jarBox.y - G.tag.offsetHeight - 10 * P.s}px)`;
}
// A coin goes where it's dropped (or, tapped, where it should go): into the jar until the cake is paid for, then back
// to the customer as change.
function coinTo(b, where) {
  if (G.phase !== 'change') return;
  const want = G.paid < G.price ? 'jar' : 'back';
  if (where && where !== want) {
    sfx.oops();
    if (want === 'jar') pulse(G.tag); else hop(0, 0.6);
    anim(b, [{ transform: b.style.transform + ' scale(1.2)' }, { transform: b.style.transform }], { duration: 300 });
    armHint();
    return;
  }
  const x = +b.dataset.x, y = +b.dataset.y;
  b.remove();
  G.left = G.left.filter((i) => i !== +b.dataset.i);
  if (want === 'jar') {
    G.tag.children[G.paid].classList.add('full');
    G.paid++;
    say(num(G.paid, true));
    flyCoin(x, y, 'jar', G.paid);
    if (G.paid === G.price) later(450, () => { sfx.bkNod(); hop(0, 0.6); looseCoins().forEach((c) => pulse(c)); });
  } else {
    G.given++;
    flyCoin(x, y, 'customer', G.given);
    later(500, () => hop(0, 0.4));
  }
  save();
  if (!G.left.length) later(800, finishCustomer);
  armHint();
}
// The customer at the counter has been served and has paid: they wave, go, and the next one comes up.
function finishCustomer() {
  if (!G.paying || !['serving', 'change'].includes(G.phase)) return;
  G.paying = false;
  G.due = 0;
  G.left = [];
  looseCoins().forEach((b) => b.remove());
  G.tag.hidden = true;
  G.served++;
  const gone = G.queue.shift();
  G.lastBday = !!gone.order.bday;
  G.lastWho = gone.who;
  G.penStack = [];
  stopCakeAnims();
  let fresh = false;
  if (G.served + G.queue.length < roundSize()) {
    const used = new Set(G.queue.map((q) => q.who));
    G.queue.push({ who: pick(CUSTOMERS.filter((w) => !used.has(w) && w !== G.lastWho)), order: makeOrder(G.level, null, birthday()) });
    fresh = G.queue.length === 1;
  }
  G.cakes.orders = freshFor(G.queue[0] && G.queue[0].order);
  G.phase = G.queue.length ? 'build' : 'roundDone';
  G.tab = tabsNow()[0];
  const settle = () => {
    G.whoEl[0].getAnimations().forEach((a) => a.cancel());
    hideCustomers();
    renderCake();
    G.cakeCv.style.opacity = '';
    syncDone(false);
    drawJar();
    if (G.queue.length) {
      layout();
      showCustomers(fresh ? 'walk' : 'step');
      if (fresh) later(900, greet);
      anim(G.cakeCv, [{ transform: 'translateX(-30%) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'ease-out' });
    } else roundDone();
    save();
    armHint();
  };
  anim(G.whoEl[0], [{ transform: 'none' }, { transform: 'translateX(-130%)' }], { duration: 600, easing: 'ease-in', fill: 'forwards' });
  later(620, settle);
}
function roundDone() {
  G.phase = 'roundDone';
  sfx.fanfare();
  confetti(['#FFD447', '#FF9CC2', '#9BE3C1', '#A3CCFF', '#F8C985']);
  later(300, () => say(roundSize() === 2 ? T.done2 : T.done3));
  syncDone(true);
  const r = G.jar.getBoundingClientRect();
  sparkle(r.left + r.width / 2, r.top + r.height / 2, SPARKS, 10, 70);
  save();
}
// A coin landed in the jar: the topping its count brings out, if any, is new.
function unlockCheck() {
  const t = TOPS.find((x) => x.at > 0 && G.coins - G.owed === x.at);
  if (!t) return;
  G.fresh = t.id;
  sfx.magic();
  const r = G.jar.getBoundingClientRect();
  sparkle(r.left + r.width / 2, r.top + r.height / 3, ['#FFD447', '#FF6FA0', '#7FD1FF'], 12, 80);
  later(300, () => say(T.newTop));
  if (G.tab === 'tops') renderKit();
}

/* ---------- drawing the shop ---------- */
function layout() {
  if (!G || !G.open) return;
  const st = G.el.stage, W = st.clientWidth, H = st.clientHeight;
  layoutKit();
  if (W < 60 || H < 60) return;
  if (G.P && (G.P.W !== W || G.P.H !== H)) snapAnims();
  const sw = Math.min(W / WIDE.W, H / WIDE.H), sh = Math.min(W / TALL.W, H / TALL.H), D = sw >= sh ? WIDE : TALL, s = Math.max(sw, sh);
  const ox = (W - D.W * s) / 2, oy = H - D.H * s;
  const X = (x) => ox + x * s, Y = (y) => oy + y * s;
  const counterY = Y(D.counter), front = Y(D.counter + D.depth);
  const P = G.P = { W, H, s, D, wide: D === WIDE, counterY, front, ox, oy };
  P.cust = { cx: X(D.cust.cx), w: D.cust.w * s };
  P.cust2 = { cx: X(D.cust2.cx), w: D.cust2.w * s };
  [P.cust, P.cust2].forEach((c) => { c.top = front - c.w * 0.985; c.cut = front - c.top; c.x = c.cx - c.w / 2; });
  P.cake = { cx: X(D.cake.cx), W: D.cake.W * s };
  P.cake.y = (counterY + front) / 2 - P.cake.W * 0.2;
  const cw = P.cake.W * 1.32, ch = P.cake.W * 1.25;
  P.cakeBox = { x: P.cake.cx - cw / 2, y: P.cake.y - P.cake.W * 0.98, w: cw, h: ch };
  const ow = D.oven.w * s, oh = ow * 1.1;
  P.oven = { x: X(D.oven.x), y: D.oven.y ? Y(D.oven.y) : front - oh - D.depth * 0.2 * s, w: ow, h: oh };
  P.ovenWin = { x: P.oven.x + ow * 0.18, y: P.oven.y + oh * (44 / 110), w: ow * 0.64, h: oh * (44 / 110) };
  P.jarBox = { x: X(D.jar.cx) - (D.jar.w * s) / 2, y: front - D.jar.h * s - 4 * s, w: D.jar.w * s, h: D.jar.h * s };
  P.bubbleBox = { x: X(D.bubble.x), y: Y(D.bubble.y), w: D.bubble.w * s, h: D.bubble.h * s };
  P.shelf = { x: X(D.shelf.x), y: Y(D.shelf.y), w: D.shelf.w * s };
  P.coin = Math.max(30, Math.round(34 * s));
  P.coinRow = { x: Math.max(8, P.cust.cx - P.cust.w * 0.42), y: front - P.coin * 0.95 };
  P.priceAt = { x: X(D.price.cx), y: Y(D.price.y) };
  // a birthday's friends: in front of the counter, either side of the cake, heads up over its front edge
  const fw = 130 * s;
  P.friends = [-1, 1].map((sd) => { const cx = Math.max(fw / 2, Math.min(W - fw / 2, P.cake.cx + sd * P.cake.W * 0.66)); return { cx, w: fw, x: cx - fw / 2, top: P.front - fw * 0.22 }; });
  drawBg();
  const place = (e, x, y, w, h) => { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; };
  [P.cust, P.cust2].forEach((c, i) => { place(G.whoEl[i], c.x, c.top, c.w, c.cut); place(G.whoBtn[i], c.x + c.w * 0.1, c.top, c.w * 0.8, c.cut); paintCustomer(i); });
  P.friends.forEach((f, i) => { place(G.friendEls[i], f.x, f.top, f.w, f.w); paintFriend(i); });
  place(G.ovenBtn, P.oven.x, P.oven.y, P.oven.w, P.oven.h);
  place(G.glow, P.ovenWin.x, P.ovenWin.y, P.ovenWin.w, P.ovenWin.h);
  place(G.spot, P.cake.cx - P.cake.W, 0, P.cake.W * 2, P.cake.y + P.cake.W * 0.2);
  G.jar.style.transform = `translate(${P.jarBox.x}px, ${P.jarBox.y}px)`;
  drawJar();
  G.cakeCv.style.transform = G.inOven ? ovenAt(1) : '';
  G.cakeCv.style.left = P.cakeBox.x + 'px';
  G.cakeCv.style.top = P.cakeBox.y + 'px';
  renderCake();
  placeBubble();
  drawBubble();
  placePrice();
  looseCoins().forEach((b) => placeCoin(b, +b.dataset.i));
  G.handW = Math.max(48, 64 * s);
}
function placeBubble() {
  const P = G.P;
  if (!P) return;
  const i = +G.bubble.dataset.who || 0, c = i ? P.cust2 : P.cust, b = P.bubbleBox, e = G.bubble;
  const closed = e.classList.contains('closed');
  const w = closed ? Math.min(b.w, 170 * P.s) : b.w, h = closed ? Math.min(b.h, 110 * P.s) : b.h;
  const x = closed ? c.cx - w / 2 + c.w * 0.1 : b.x, y = closed ? Math.max(4, c.top - h - 18 * P.s) : b.y;
  e.style.left = x + 'px';
  e.style.top = y + 'px';
  e.style.width = w + 'px';
  e.style.height = h + 'px';
  // the little thought circles, from the bubble down towards the customer's head
  const [a, d] = e.querySelectorAll('i'), r1 = 16 * P.s, r2 = 10 * P.s;
  const hx = c.cx + c.w * 0.1 - x, hy = c.top + c.w * 0.08 - y;
  const bx = Math.max(30, Math.min(w - 30, hx + 18 * P.s)), by = h - 6;
  [[a, r1, bx + (hx - bx) * 0.35, by + (hy - by) * 0.35], [d, r2, bx + (hx - bx) * 0.75, by + (hy - by) * 0.75]].forEach(([el, r, px, py]) => {
    el.style.width = el.style.height = r * 2 + 'px';
    el.style.left = px - r + 'px';
    el.style.top = py - r + 'px';
  });
  e.style.transformOrigin = `${bx}px ${h}px`;
}
function drawBg() {
  const P = G.P;
  if (!P) return;
  const { W, H, s, D } = P, c = fitCanvas(G.bg, W, H);
  // wallpaper: soft stripes
  c.fillStyle = '#FFF4E8';
  c.fillRect(0, 0, W, H);
  const sw = 36 * s;
  c.fillStyle = '#FFE7EF';
  for (let x = P.ox % (sw * 2) - sw * 2; x < W; x += sw * 2) c.fillRect(x, 0, sw, P.counterY);
  // bunting along the top
  const flags = ['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#B98CFF', '#FF8A33'], fw = 46 * s;
  c.strokeStyle = INKC;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(0, 10 * s);
  for (let x = 0; x <= W; x += 8) c.lineTo(x, 10 * s + Math.sin((x / W) * Math.PI * 3) * 6 * s + 6 * s);
  c.stroke();
  for (let i = 0, x = fw * 0.3; x < W; x += fw * 1.15, i++) {
    const y = 10 * s + Math.sin((x / W) * Math.PI * 3) * 6 * s + 6 * s;
    c.beginPath();
    c.moveTo(x - fw / 2, y);
    c.lineTo(x + fw / 2, y);
    c.lineTo(x, y + fw * 0.8);
    c.closePath();
    c.fillStyle = flags[i % flags.length];
    c.fill();
    c.lineWidth = 2;
    c.stroke();
  }
  // free mode: a shelf of the cakes she baked before
  if (G.mode === 'free') {
    const sh = P.shelf, cw = Math.min(sh.w / 4.4, 96 * s);
    c.fillStyle = '#D99A5E';
    c.fillRect(sh.x, sh.y, sh.w, 12 * s);
    c.lineWidth = 2.5;
    c.strokeRect(sh.x, sh.y, sh.w, 12 * s);
    [0.15, 0.85].forEach((f) => { c.beginPath(); c.moveTo(sh.x + sh.w * f, sh.y + 12 * s); c.lineTo(sh.x + sh.w * f, sh.y + 30 * s); c.lineTo(sh.x + sh.w * f + 18 * s, sh.y + 12 * s); c.stroke(); });
    G.past.forEach((pc, i) => {
      c.save();
      c.translate(sh.x + sh.w * ((i + 0.5) / 4), sh.y - cw * 0.04);
      if (isTreat(pc)) { c.translate(0, -cw * 0.1); drawTreat(c, pc, cw * 0.78); } else drawCake(c, pc, cw * 0.8, { lit: true });
      c.restore();
    });
  }
  // the oven, on the counter or on a wall shelf
  if (!P.wide) {
    c.fillStyle = '#D99A5E';
    c.fillRect(P.oven.x - 10 * s, P.oven.y + P.oven.h - 6 * s, P.oven.w + 20 * s, 12 * s);
    c.lineWidth = 2.5;
    c.strokeRect(P.oven.x - 10 * s, P.oven.y + P.oven.h - 6 * s, P.oven.w + 20 * s, 12 * s);
  }
  const ov = artById('oven');
  if (ov) {
    c.save();
    c.translate(P.oven.x, P.oven.y);
    c.scale(P.oven.w / 100, P.oven.w / 100);
    drawArt(c, ov, ov, null, 1.25 / (P.oven.w / 100));
    c.restore();
  }
  // the counter: its top, then its front with panels and a scalloped edge
  c.fillStyle = '#FFE0C2';
  c.fillRect(0, P.counterY, W, P.front - P.counterY);
  c.fillStyle = '#F7A8BE';
  c.fillRect(0, P.front, W, H - P.front);
  c.strokeStyle = INKC;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, P.counterY);
  c.lineTo(W, P.counterY);
  c.stroke();
  const pw = 150 * s;
  c.strokeStyle = 'rgba(42,51,80,.18)';
  c.lineWidth = 3;
  for (let x = P.ox % pw; x < W; x += pw) c.strokeRect(x + 12 * s, P.front + 26 * s, pw - 24 * s, H - P.front - 34 * s);
  c.fillStyle = '#FFFFFF';
  c.strokeStyle = INKC;
  c.lineWidth = 2.5;
  const r = 13 * s;
  c.beginPath();
  c.moveTo(0, P.front);
  for (let x = 0; x < W + 2 * r; x += 2 * r) c.arc(x + r, P.front, r, Math.PI, 0, true);
  c.lineTo(W, P.front);
  c.closePath();
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(0, P.front);
  c.lineTo(W, P.front);
  c.stroke();
}
function renderCake() {
  const P = G.P;
  if (!P) return;
  const b = P.cakeBox, c = fitCanvas(G.cakeCv, b.w, b.h);
  c.clearRect(0, 0, b.w, b.h);
  c.translate(P.cake.cx - b.x, P.cake.y - b.y);
  if (isTreat(cake())) {
    const tr = cake();
    drawTreat(c, tr, P.cake.W, { skip: G.drag && G.drag.item, skipTop: G.drag && G.drag.onItem });
    // for tests: where each cupcake or cookie is on the stage, in the order they fill
    G.cakeCv.dataset.items = JSON.stringify(inFill(tr).map((it) => itemCentre(tr, it).map(Math.round)));
    G.cakeCv.dataset.flames = '[]';
    return;
  }
  drawCake(c, cake(), P.cake.W, { stand: true, lit: cake().baked, skip: G.drag && G.drag.from });
  G.cakeCv.dataset.items = '[]';
  // for tests: the top layer's top, its middle and half its width and height, on the stage
  const ts = tiersOf(cake(), P.cake.W), t = ts[ts.length - 1];
  G.cakeCv.dataset.top = JSON.stringify([P.cake.cx, P.cake.y + t.top, t.w / 2, (t.w / 2) * K].map(Math.round));
  G.cakeCv.dataset.flames = JSON.stringify(cake().baked ? flames().map((f) => [Math.round(f.x), Math.round(f.y), f.lit ? 1 : 0]) : []);
}
function drawJar() {
  const P = G.P;
  if (!P) return;
  const b = P.jarBox, w = b.w, h = b.h, c = fitCanvas(G.jar, w, h);
  G.jar.hidden = G.mode !== 'orders';
  c.clearRect(0, 0, w, h);
  c.lineJoin = 'round';
  const body = new Path2D();
  body.roundRect ? body.roundRect(w * 0.08, h * 0.2, w * 0.84, h * 0.78, w * 0.2) : body.rect(w * 0.08, h * 0.2, w * 0.84, h * 0.78);
  c.fillStyle = 'rgba(214, 236, 255, .75)';
  c.fill(body);
  c.save();
  c.clip(body);
  const n = Math.min(G.coins - G.owed, 30), cr = w * 0.17;   // the coins in it, not those still flying to it
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 3), col = i % 3, x = w * 0.27 + col * w * 0.23 + (row % 2) * w * 0.06, y = h * 0.93 - row * cr * 0.55;
    c.beginPath();
    c.ellipse(x, y, cr, cr * 0.5, 0, 0, 7);
    c.fillStyle = '#FFD447';
    c.fill();
    c.strokeStyle = '#B98400';
    c.lineWidth = 1.2;
    c.stroke();
  }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.6)';
  c.fillRect(w * 0.18, h * 0.3, w * 0.08, h * 0.5);
  c.strokeStyle = INKC;
  c.lineWidth = 2.5;
  c.stroke(body);
  c.fillStyle = '#FF8FB1';
  c.beginPath();
  c.roundRect ? c.roundRect(w * 0.02, h * 0.06, w * 0.96, h * 0.16, h * 0.05) : c.rect(w * 0.02, h * 0.06, w * 0.96, h * 0.16);
  c.fill();
  c.stroke();
}

/* ---------- hints: a hand that shows, a tab or button that pulses ---------- */
function clearPulses() { document.querySelectorAll('#game-bakery .bk-pulse').forEach((e) => e.classList.remove('bk-pulse')); }
function pulse(e, keep) {
  if (!e) return;
  e.classList.remove('bk-pulse');
  void e.offsetWidth;
  e.classList.add('bk-pulse');
  if (!keep) e.addEventListener('animationend', () => e.classList.remove('bk-pulse'), { once: true });
}
// The hand shows a drag from one place on the screen to another, twice.
const showHow = (from, to) => showHand({ drag: [from, to], size: G.handW, times: 2 });
const midOf = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function armHint() {
  clearTimeout(G.hint);
  G.timers.delete(G.hint);
  G.hint = later(12000, hint);
}
// After a quiet spell: point at the next thing to do. Never more than one at a time, and never twice in a row too soon.
function hint() {
  armHint();
  if (G.drag || !G.open) return;
  const c = cake(), st = G.el.stage.getBoundingClientRect(), P = G.P;
  const cakeAt = [st.left + P.cake.cx, st.top + P.cake.y - P.cake.W * 0.2];
  if (G.phase === 'change') {
    const b = looseCoins()[0];
    if (b) { pulse(b); showHow(midOf(b), G.paid < G.price ? midOf(G.jar) : midOf(G.whoEl[0])); }
    return;
  }
  if (G.phase === 'party') {
    const f = flames().find((x) => x.lit);
    if (G.blowable && f) showHand({ tap: [st.left + f.x, st.top + f.y], size: G.handW });
    return;
  }
  if (!['build', 'decorate'].includes(G.phase)) return;
  const goTab = (id, opt) => {
    if (G.tab !== id) { pulse(G.tabsEl.querySelector(`[data-tab="${id}"]`)); return; }
    const b = opt == null ? null : G.optsEl.querySelector(`[data-opt="${opt}"], [data-top="${opt}"]`);
    if (b) { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); pulse(b); if (b.dataset.drag) showHow(midOf(b), cakeAt); }
  };
  if (isTreat(c)) { treatHint(c, goTab, cakeAt); return; }
  if (G.mode === 'free') {
    if (G.tab === 'pen' && !c.pen) {
      // the pen open and nothing drawn yet: a wave across the top
      showHand({ drag: [-50, -20, 20, 55].map((x, i) => topPoint(c, x, i % 2 ? 30 : -30)), size: G.handW });
      return;
    }
    if (c.frost < 0) goTab('frost', 0);
    else if (!c.tops.length) goTab('tops', 'strawberry');
    else { pulse(G.ovenBtn); showHow(cakeAt, midOf(G.ovenBtn)); }
    return;
  }
  const q = G.queue[0];
  if (!q) return;
  if (G.level === 6 && G.bubble.classList.contains('closed')) { hop(0, 0.6); }
  const o = q.order, s = orderCheck(c, o, G.level);
  if (s.all) { pulse(G.ovenBtn); showHow(cakeAt, midOf(G.ovenBtn)); return; }
  if (s.shape === false) return goTab('shape', o.shape);
  if (s.tiers === false) return goTab('tiers', o.tiers);
  if (s.sponge === false) return goTab('sponge', o.sponge);
  if (s.frost === false) return goTab('frost', o.frost);
  const k = Object.keys(s.tops).find((x) => !s.tops[x]);
  if (k) {
    if ((o.tops[k] || 0) > countOf(c, k)) goTab('tops', k);
    else {
      // one too many: show taking one off the cake
      const t = c.tops.find((x) => x.k === k);
      if (t) showHow([st.left + P.cake.cx + t.u * P.cake.W, st.top + P.cake.y + t.v * P.cake.W], [st.left + P.cake.cx + P.cake.W * 0.9, st.top + P.cake.y - P.cake.W * 0.5]);
    }
  }
}

/* ---------- dragging toppings and coins ---------- */
const stagePt = (e) => { const r = G.el.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
function makeFloat(k, size) {
  const w = size * 1.2, h = size * 1.5;
  return makeFloatWith((c) => drawTop(c, k, w / 2, h * 0.62, size, !isTreat(cake()) && cake().baked), w, h, 0.62);
}
// A picture that follows her finger: draw(c) on a canvas w x h, held at its middle, ay of the way down.
function makeFloatWith(draw, w, h, ay) {
  const f = document.createElement('canvas');
  f.className = 'bk-float';
  draw(fitCanvas(f, w, h));
  G.el.screen.append(f);
  return { el: f, w, h, ay };
}
function moveFloat(d, x, y) { d.f.el.style.transform = `translate(${x - d.f.w / 2}px, ${y - d.f.h * d.f.ay}px)`; }
function stageDown(e) {
  if (!G.open || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary && G.drag) dropAll();   // a new touch: the old one's lift got lost
  if (G.drag) return;
  const coin = e.target.closest && e.target.closest('button.bk-coin');
  if (coin && G.phase === 'change') {
    e.preventDefault();
    try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
    G.drag = { id: e.pointerId, coin, x0: e.clientX, y0: e.clientY, moved: false };
    coin.style.zIndex = 20;
    sfx.lift();
    return;
  }
  if (e.target.closest && e.target.closest('button')) return;
  if (G.phase === 'party' || (G.phase === 'shown' && !isTreat(cake()))) { if (tapFlame(stagePt(e))) e.preventDefault(); return; }
  if (isTreat(cake()) && ['build', 'decorate'].includes(G.phase)) { treatDown(e, stagePt(e)); return; }
  if (G.phase !== 'build') return;
  const P = G.P, pt = stagePt(e), c = cake();
  // the icing pen: a line from where she touches the top
  if (G.tab === 'pen' && penStart(e, c, (q) => penAt(c, q), () => ({ strokes: (c.pen || []).length, points: penPoints(c.pen) }))) return;
  // a topping on the cake: pick it up to move it, or to take it off
  const hit = c.tops.slice().sort((a, b) => b.v - a.v).find((t) => Math.hypot(pt.x - (P.cake.cx + t.u * P.cake.W), pt.y - (P.cake.y + t.v * P.cake.W)) < P.cake.W * Math.max(0.09, TOP_SIZE[t.k] * 0.6));
  if (!hit) {
    // the cake itself: a happy wobble
    const u = (pt.x - P.cake.cx) / P.cake.W, v = (pt.y - P.cake.y) / P.cake.W;
    if (onCake(c, u, v)) { boingCake(); sfx.bkSquish(3); }
    return;
  }
  e.preventDefault();
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  const size = P.cake.W * TOP_SIZE[hit.k];
  G.drag = { id: e.pointerId, k: hit.k, from: hit, f: makeFloat(hit.k, size), moved: false, x0: e.clientX, y0: e.clientY };
  moveFloat(G.drag, e.clientX, e.clientY);
  renderCake();
  sfx.lift();
  armHint();
}
/* ---------- the icing pen ---------- */
// Where a stage point is on the cake's top layer, seen from above, in hundredths of its half width; and whether it's on
// the top (a little way past its edge counts).
function penAt(c, pt) {
  const P = G.P, ts = tiersOf(c, 1), t = ts[ts.length - 1], hw = t.w / 2;
  const u = (pt.x - P.cake.cx) / P.cake.W, v = (pt.y - P.cake.y) / P.cake.W;
  const x = Math.round((u / hw) * 100), y = Math.round(((v - t.top) / (hw * K)) * 100);
  const lim = (n) => Math.max(-150, Math.min(150, n));
  return { x: lim(x), y: lim(y), on: inPoly(t.pts, u * 0.92, t.top + (v - t.top) * 0.92) };
}
// The screen point of (x, y) on the top layer, for the hand.
function topPoint(c, x, y) {
  const P = G.P, st = G.el.stage.getBoundingClientRect(), ts = tiersOf(c, P.cake.W), t = ts[ts.length - 1], hw = t.w / 2;
  return [st.left + P.cake.cx + (x / 100) * hw, st.top + P.cake.y + t.top + (y / 100) * hw * K];
}
// A line from where she touches: holder is the cake (on its top) or a cookie; at(pt) says where pt is on it, and used()
// how many lines and points the bake has already.
function penStart(e, holder, at, used) {
  const a = at(stagePt(e));
  if (!a.on) return false;
  e.preventDefault();
  const u = used();
  if (u.strokes >= PEN.strokes || u.points >= PEN.points) {
    // full of lines: the rubber takes one off
    sfx.oops();
    pulse(G.optsEl.querySelector('.bk-undo'));
    return true;
  }
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  const s = { c: G.ink, p: [a.x, a.y] };
  holder.pen = (holder.pen || []).concat([s]);
  G.penStack.push(holder);
  G.drag = { id: e.pointerId, pen: s, last: [a.x, a.y], n: 0, at, used };
  sfx.bkPipe(G.ink);
  renderCake();
  hideHand();
  return true;
}
function penMove(d, e) {
  const at = d.at(stagePt(e));
  if (Math.hypot(at.x - d.last[0], at.y - d.last[1]) < PEN.step || d.used().points >= PEN.points) return;
  d.pen.p.push(at.x, at.y);
  d.last = [at.x, at.y];
  if (++d.n % 14 === 0) sfx.bkPipe(G.ink + d.n / 14);
  renderCake();
}
function undoPen() {
  const c = cake();
  if (!['build', 'decorate'].includes(G.phase) || G.drag) return;
  // the last line drawn: on the cake, or on the cookie that had one last
  const holders = isTreat(c) ? c.items : [c];
  while (G.penStack.length && !(holders.includes(G.penStack[G.penStack.length - 1]) && G.penStack[G.penStack.length - 1].pen)) G.penStack.pop();
  const h = G.penStack.pop() || inFill({ items: holders.filter((x) => x.pen) }).pop() || holders.find((x) => x.pen);
  if (!h || !h.pen) { sfx.oops(); return; }
  h.pen.pop();
  if (!h.pen.length) delete h.pen;
  sfx.bin();
  renderCake();
  renderKit();
  save();
  armHint();
}

/* ---------- cupcakes and cookies ---------- */
// A tray of them: { kind, items, baked, done }, each item { s: its place on the tray, b: its batter (a SPONGES index)
// or cutter, f: its icing (-1 none), t: its topping ('' none), and on a cookie pen: icing pen lines }. They're made
// (cases filled, cookies cut out), baked, then iced and topped one by one; a ring of the bell says they're done.
const plainTreat = (kind) => ({ kind, items: [], baked: false, done: false });
const isTreat = (b) => !!b && (b.kind === 'cupcakes' || b.kind === 'cookies');
const freshFor = (o) => (isTreat(o) ? plainTreat(o.kind) : plainCake());
const goodBake = (o) => (o && typeof o === 'object' && isTreat(o) ? goodTreat(o) : goodCake(o));
function goodTreat(o) {
  const t = plainTreat(o.kind), cup = o.kind === 'cupcakes', used = new Set();
  let strokes = PEN.strokes, pts = PEN.points;
  (Array.isArray(o.items) ? o.items : []).forEach((it) => {
    if (!it || typeof it !== 'object' || !Number.isInteger(it.s) || it.s < 0 || it.s >= SLOT_AT.length || used.has(it.s)) return;
    const b = cup ? (Number.isInteger(it.b) && it.b >= 0 && it.b < SPONGES.length ? it.b : null) : CUTTERS.includes(it.b) ? it.b : null;
    if (b === null) return;
    used.add(it.s);
    const item = { s: it.s, b, f: Number.isInteger(it.f) && it.f >= -1 && it.f < FROSTS.length ? it.f : -1, t: TOP_IDS.includes(it.t) ? it.t : '' };
    if (!cup) { const pen = goodPen(it.pen, strokes, pts); if (pen.length) { item.pen = pen; strokes -= pen.length; pts -= penPoints(pen); } }
    t.items.push(item);
  });
  t.baked = o.baked === true && t.items.length > 0;
  t.done = t.baked && o.done === true;
  if (!t.baked) t.items.forEach((it) => { it.f = -1; it.t = ''; delete it.pen; });   // icing and toppings go on once baked
  return t;
}
// The items in the order they're filled: the front row, left to right, then the back row.
const inFill = (tr) => tr.items.slice().sort((a, b) => FILL.indexOf(a.s) - FILL.indexOf(b.s));
// A free place on the tray: the first in filling order, or the nearest to at ([u, v] in bottom-tier widths); -1 if full.
function freeSlot(tr, at) {
  const free = FILL.filter((s) => !tr.items.some((it) => it.s === s));
  if (!free.length) return -1;
  if (!at) return free[0];
  const d = (s) => Math.hypot(SLOT_AT[s][0] - at[0], SLOT_AT[s][1] - at[1]);
  return free.sort((a, b) => d(a) - d(b))[0];
}
// The icing pen lines on a tray of cookies, all together (the same limits as a cake's).
const trayPen = (tr) => ({ strokes: tr.items.reduce((n, it) => n + (it.pen || []).length, 0), points: tr.items.reduce((n, it) => n + penPoints(it.pen), 0) });

/* ---------- orders for cupcakes and cookies ---------- */
// At 4, one thing to get right: "a cupcake with a cherry", "a pink cupcake", "a heart cookie". At 5, counting, and
// always iced so a wrong icing can be iced over: "three pink cupcakes with cherries", "four blue star cookies". At 6,
// two to four of them with everything asked: flavour or cutter, icing and topping (and two customers, and change).
function makeTreatOrder(level, kind, colour, asked) {
  const cup = kind === 'cupcakes', o = { kind, n: 1, b: cup ? 0 : 'round', f: -1, t: '', need: [] };
  if (level === 4) {
    const what = cup ? pick(['t', 't', 'f']) : pick(['b', 'b', 'f', 't']);
    o.need = [what];
    if (what === 't') o.t = pick(asked);
    else if (what === 'f') o.f = colour();
    else o.b = pick(['heart', 'star', 'man']);
  } else if (level === 5) {
    o.n = 2 + ((Math.random() * 4) | 0);
    o.f = colour();
    if (cup) { o.need = ['n', 'f', 't']; o.t = pick(asked); }
    else { o.need = ['n', 'b', 'f']; o.b = pick(CUTTERS); if (Math.random() < 0.4) { o.t = pick(asked); o.need.push('t'); } }
  } else {
    o.n = 2 + ((Math.random() * 3) | 0);
    o.need = ['n', 'b', 'f', 't'];
    o.b = cup ? pick([0, 1, 2]) : pick(CUTTERS);
    o.f = colour();
    o.t = pick(asked);
  }
  return o;
}
function goodTreatOrder(o) {
  const cup = o.kind === 'cupcakes';
  const b = cup ? (Number.isInteger(o.b) && o.b >= 0 && o.b < SPONGES.length ? o.b : 0) : CUTTERS.includes(o.b) ? o.b : 'round';
  const need = Array.isArray(o.need) ? [...new Set(o.need.filter((x) => ['n', 'b', 'f', 't'].includes(x)))] : [];
  return { kind: o.kind, n: Number.isInteger(o.n) && o.n >= 1 && o.n <= SLOT_AT.length ? o.n : 1, b, f: Number.isInteger(o.f) && o.f >= -1 && o.f < FROSTS.length ? o.f : -1,
    t: ORDER_TOPS.includes(o.t) ? o.t : '', need: need.length ? need : ['n'] };
}
// Which parts of the order the tray gets right, and whether it's ready for the oven (pre: how many, and their batter or
// cutter). At 4 only the one thing asked counts, on any of them; from 5 there must be just as many, every one like the
// picture in what was asked, and in icing and topping.
function checkTreat(tr, o, level) {
  const st = { parts: [] }, items = tr.items;
  const part = (k, ok) => { st[k] = ok; st.parts.push(ok); };
  if (!isTreat(tr) || tr.kind !== o.kind) return { parts: [false], all: false, pre: false };
  if (level === 4) {
    const k = o.need[0];
    st.n = items.length > 0;
    if (k === 'n') part('n', st.n);
    else part(k, items.some((it) => it[k] === o[k]));
    st.pre = st.n && (k !== 'b' || st.b);
    st.all = st.n && st.parts.every(Boolean);
    return st;
  }
  part('n', items.length === o.n);
  ['b', 'f', 't'].forEach((k) => { if (k !== 'b' || o.need.includes('b')) part(k, items.length > 0 && items.every((it) => it[k] === o[k])); });
  st.pre = st.n && st.b !== false;
  st.all = st.parts.every(Boolean);
  return st;
}
// The order as a tray, for the bubble: just the treats it asks for, baked and decorated.
function orderTreat(o) {
  return { kind: o.kind, baked: true, done: true, items: FILL.slice(0, o.n).map((s) => ({ s, b: o.b, f: o.f, t: o.t })) };
}
// An order against what's on the counter, of any kind; a second customer at level 6 may want another kind than the
// first, whose bake is on the counter, and gets nothing right yet.
const orderCheck = (c, o, level) => (isTreat(o) ? checkTreat(c, o, level) : isTreat(c) ? { parts: [false], all: false, pre: false, tops: {} } : checkOrder(c, o, level));

/* ---------- drawing cupcakes and cookies ---------- */
// The bubble's plate: n treats in one row, or two rows with the longer in front; few of them are drawn bigger. Their
// places, how big, and the plate's half width, in bottom-tier widths.
function plateOf(n) {
  const big = n <= 1 ? 1.9 : n <= 2 ? 1.6 : n <= 3 ? 1.35 : 1.2, front = n <= 3 ? n : Math.ceil(n / 2), back = n - front, at = [];
  const row = (k, y) => { for (let i = 0; i < k; i++) at.push([(i - (k - 1) / 2) * 0.3 * big, y]); };
  row(back, -0.12 * big);
  row(front, back ? 0.06 * big : 0);
  return { at, big, back, rx: Math.max(0.42, ((front - 1) / 2) * 0.3 * big + 0.24 * big) };
}
function rrectPath(x, y, w, h, r) { const p = new Path2D(); if (p.roundRect) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; }
// A tray of cupcakes or cookies round (0, 0), sized as a cake whose bottom tier is W wide. o: { plate (the order's
// picture: just the treats, on a plate), skip (an item being carried), skipTop (an item whose topping is carried) }.
function drawTreat(c, tr, W, o = {}) {
  const lw = Math.max(1.2, W * 0.011), cup = tr.kind === 'cupcakes';
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = lw;
  let places;
  let big = 1;
  if (o.plate) {
    const pl = plateOf(tr.items.length);
    big = pl.big;
    places = tr.items.map((it, i) => [it, pl.at[i]]);
    c.fillStyle = '#CFE0F6';
    c.beginPath(); c.ellipse(0, W * 0.05, W * pl.rx, W * pl.rx * K, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#F4F8FF';
    c.beginPath(); c.ellipse(0, W * 0.02, W * pl.rx, W * pl.rx * K, 0, 0, 7); c.fill(); c.stroke();
  } else {
    places = tr.items.slice().sort((a, b) => a.s - b.s).map((it) => [it, SLOT_AT[it.s]]);
    drawTray(c, W, lw, cup, tr.baked);
  }
  places.forEach(([it, [x, y]]) => {
    if (it === o.skip) return;
    if (cup) drawCupcake(c, it, x * W, y * W, W * 0.27 * big, tr.baked, o.skipTop === it);
    else drawCookie(c, it, x * W, y * W, W * 0.3 * big, tr.baked, o.skipTop === it);
  });
  c.restore();
}
// The muffin tin with its six holes, or the baking sheet (with the rolled-out dough on it until it's baked).
function drawTray(c, W, lw, cup, baked) {
  const x = -0.58 * W, y = -0.45 * W, w = 1.16 * W, h = 0.58 * W, d = 0.05 * W;
  const side = rrectPath(x, y + d, w, h, 0.08 * W), top = rrectPath(x, y, w, h, 0.08 * W);
  c.fillStyle = cup ? '#A9B4C9' : '#AEB9CC'; c.fill(side); c.stroke(side);
  c.fillStyle = cup ? '#C9D2E3' : '#D9E0EB'; c.fill(top); c.stroke(top);
  if (cup) {
    SLOT_AT.forEach(([u, v]) => { c.beginPath(); c.ellipse(u * W, v * W, 0.15 * W, 0.055 * W, 0, 0, 7); c.fillStyle = '#8F9AB3'; c.fill(); c.stroke(); });
    return;
  }
  if (baked) return;
  const sheet = rrectPath(x + 0.05 * W, y + 0.04 * W, w - 0.1 * W, h - 0.1 * W, 0.12 * W), under = rrectPath(x + 0.05 * W, y + 0.065 * W, w - 0.1 * W, h - 0.1 * W, 0.12 * W);
  c.fillStyle = DOUGH.raw.side; c.fill(under); c.stroke(under);
  c.fillStyle = '#FAE7C4'; c.fill(sheet); c.stroke(sheet);
}
// An icing swirl: three rings and a curl, its bottom at (x, by), s across.
function drawSwirl(c, f, x, by, s) {
  [[0, 0.47, 0.14], [-0.15, 0.36, 0.13], [-0.29, 0.24, 0.11]].forEach(([dy, rx, ry]) => {
    c.beginPath(); c.ellipse(x, by + dy * s, rx * s, ry * s, 0, 0, 7); c.fillStyle = f.top; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(x, by + dy * s + ry * s * 0.45, rx * s * 0.8, ry * s * 0.4, 0, 0.15, Math.PI - 0.15); c.strokeStyle = f.side; c.stroke(); c.strokeStyle = INKC;
  });
  const tip = new Path2D();
  tip.moveTo(x - 0.11 * s, by - 0.36 * s);
  tip.quadraticCurveTo(x - 0.06 * s, by - 0.52 * s, x + 0.06 * s, by - 0.5 * s);
  tip.quadraticCurveTo(x + 0.02 * s, by - 0.42 * s, x + 0.11 * s, by - 0.36 * s);
  tip.closePath();
  c.fillStyle = f.top; c.fill(tip); c.stroke(tip);
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - 0.16 * s, by - 0.04 * s, 0.07 * s, 0.035 * s, -0.3, 0, 7); c.fill();
}
// A cupcake standing in its hole at (x, y), s across: its paper case, the batter or (baked) its dome, its icing and its
// topping.
function drawCupcake(c, it, x, y, s, baked, noTop) {
  const fl = SPONGES[it.b] || SPONGES[0], sp = baked ? fl.baked : fl.raw, ht = 0.42 * s, tw = 0.47 * s, bw = 0.33 * s;
  const cas = new Path2D();
  cas.moveTo(x - tw, y - ht); cas.lineTo(x + tw, y - ht); cas.lineTo(x + bw, y); cas.quadraticCurveTo(x, y + 0.06 * s, x - bw, y); cas.closePath();
  c.fillStyle = LINERS[it.s % LINERS.length]; c.fill(cas);
  c.save(); c.clip(cas); c.strokeStyle = 'rgba(42,51,80,.25)';
  for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x + (k / 3.5) * tw, y - ht); c.lineTo(x + (k / 3.5) * bw, y + 0.05 * s); c.stroke(); }
  c.restore();
  c.stroke(cas);
  const dome = new Path2D();
  if (baked) { dome.moveTo(x - tw * 1.05, y - ht); dome.bezierCurveTo(x - tw, y - ht - 0.38 * s, x + tw, y - ht - 0.38 * s, x + tw * 1.05, y - ht); dome.closePath(); }
  else dome.ellipse(x, y - ht, tw * 0.97, 0.1 * s, 0, 0, 7);
  c.fillStyle = baked ? sp.side : sp.top; c.fill(dome);
  if (fl.specks) { c.save(); c.clip(dome); c.fillStyle = fl.specks; [[-0.25, -0.05], [0.1, -0.12], [0.3, -0.03], [-0.05, -0.02]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * s, y - ht + b * s, 0.025 * s, 0, 7); c.fill(); }); c.restore(); }
  c.stroke(dome);
  let top = y - ht - (baked ? 0.29 * s : 0.08 * s);
  // the swirl sits up on the dome, so a band of sponge shows under it: its flavour, by colour
  if (it.f >= 0) { drawSwirl(c, FROSTS[it.f], x, y - ht - 0.14 * s, s * 0.86); top = y - ht - 0.6 * s; }
  if (it.t && !noTop) drawTop(c, it.t, x, top - 0.04 * s, s * 0.55, false);
}
// The outline of a cookie cutter, about a unit across, seen from above.
const COOKIE = {};
function chaikin(pts, n) {
  let p = pts;
  for (let k = 0; k < n; k++) p = p.flatMap(([ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; return [[ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]]; });
  return p;
}
function cookieShape(b) {
  if (COOKIE[b]) return COOKIE[b];
  let pts = [];
  if (b === 'heart') {
    for (let i = 0; i < 48; i++) {
      const t = (i / 48) * 2 * Math.PI, x = 16 * Math.sin(t) ** 3, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([(x / 16) * 0.98, ((y - 5) / 12) * 0.9]);
    }
  } else if (b === 'star') {
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 0.5 : 1.06; pts.push([r * Math.cos(a), r * Math.sin(a) + 0.06]); }
    pts = chaikin(pts, 1);
  } else if (b === 'man') {
    const half = [[0, -1.02], [0.2, -0.98], [0.31, -0.84], [0.32, -0.66], [0.22, -0.5], [0.5, -0.46], [0.78, -0.4], [0.88, -0.28], [0.82, -0.16], [0.66, -0.14], [0.4, -0.14],
      [0.42, 0.2], [0.6, 0.62], [0.64, 0.84], [0.54, 0.98], [0.34, 0.98], [0.22, 0.8], [0.04, 0.42], [0, 0.42]];
    pts = chaikin(half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y])), 2);
  } else for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * Math.PI; pts.push([0.92 * Math.cos(a), 0.92 * Math.sin(a)]); }
  return (COOKIE[b] = pts);
}
// Where a cookie's own point (x, y), in hundredths of its half width seen from above, is on the screen.
const cookieXY = (cx, cy, r) => (x, y) => [cx + (x / 100) * r, cy + (y / 100) * r * KC];
// A cookie lying on the tray at (x, y), s across: its edge, its top (raw dough, or baked golden), its icing, the pen's
// lines, a gingerbread person's face, and its topping.
function drawCookie(c, it, x, y, s, baked, noTop) {
  const pts = cookieShape(it.b), r = s / 2, d = baked ? DOUGH.baked : DOUGH.raw, th = 0.07 * s;
  const at = (sc, dy = 0) => pts.map(([a, b]) => [x + a * r * sc, y + b * r * KC * sc + dy]);
  const side = pathOf(at(1, th)), top = pathOf(at(1));
  c.fillStyle = d.side; c.fill(side); c.stroke(side);
  c.fillStyle = d.top; c.fill(top); c.stroke(top);
  if (!baked) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * KC * 0.35, r * 0.18, r * 0.08, -0.3, 0, 7); c.fill(); }
  const icing = it.f >= 0 ? pathOf(at(0.82, -0.01 * s)) : null;
  if (icing) { const f = FROSTS[it.f]; c.fillStyle = f.top; c.fill(icing); c.lineWidth *= 0.7; c.strokeStyle = f.side; c.stroke(icing); c.strokeStyle = INKC; c.lineWidth /= 0.7; }
  if (it.pen) { c.save(); c.clip(icing || top); penLines(c, it.pen, cookieXY(x, y, r), Math.max(1.2, s * 0.045)); c.restore(); }
  if (it.b === 'man' && baked) {
    c.fillStyle = INKC;
    [-1, 1].forEach((sd) => { c.beginPath(); c.arc(x + sd * 0.12 * r, y - 0.74 * r * KC, Math.max(1, 0.05 * r), 0, 7); c.fill(); });
    c.beginPath(); c.arc(x, y - 0.66 * r * KC, 0.12 * r, 0.3, Math.PI - 0.3); c.stroke();
    if (it.f < 0) { c.fillStyle = '#FFFFFF'; [-0.1, 0.12].forEach((b) => { c.beginPath(); c.arc(x, y + b * r * KC, Math.max(1.2, 0.06 * r), 0, 7); c.fill(); c.stroke(); }); }
  }
  if (it.t && !noTop) drawTop(c, it.t, x, y - 0.04 * s, s * 0.44, false);
}
// For the tray's pictures: a cupcake of each batter, a cutter's cookie, and a cupcake or cookie iced in each colour.
function iconTreat(cv, kind, it, baked, n = 68) {
  const c = fitCanvas(cv, n, n), k = n / 68;
  c.clearRect(0, 0, n, n);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = 1.6;
  if (kind === 'cupcakes') drawCupcake(c, it, 34 * k, 62 * k, 50 * k, baked, false);
  else drawCookie(c, it, 34 * k, 34 * k, 58 * k, baked, false);
}
// A cookie cutter: the shape's outline in shiny metal.
function iconCutter(cv, b, n = 68) {
  const c = fitCanvas(cv, n, n), k = n / 68, pts = cookieShape(b).map(([x, y]) => [(34 + x * 25) * k, (36 + y * 25) * k]);
  c.clearRect(0, 0, n, n);
  c.lineJoin = 'round';
  const p = pathOf(pts);
  c.strokeStyle = INKC; c.lineWidth = 7.5 * k; c.stroke(p);
  c.strokeStyle = '#C9D2E3'; c.lineWidth = 4.5 * k; c.stroke(p);
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.4 * k; c.stroke(p);
}
// The counter bell she rings when the treats are done.
function iconBell(cv) {
  const c = fitCanvas(cv, 54, 54);
  c.clearRect(0, 0, 54, 54);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INKC;
  c.lineWidth = 2.4;
  c.fillStyle = '#C9D2E3';
  c.beginPath(); c.ellipse(27, 44, 21, 5, 0, 0, 7); c.fill(); c.stroke();
  const dome = new Path2D('M9 41C9 25 17 17 27 17S45 25 45 41Z');
  c.fillStyle = '#FFD447'; c.fill(dome); c.stroke(dome);
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(19, 30, 3, 7, 0.4, 0, 7); c.fill();
  c.fillStyle = '#FFD447'; c.beginPath(); c.arc(27, 14, 4, 0, 7); c.fill(); c.stroke();
}

/* ---------- making, icing and topping them ---------- */
// The centre of an item on the stage, and the item nearest pt within reach (in bottom-tier widths).
function itemCentre(tr, it) {
  const P = G.P, [u, v] = SLOT_AT[it.s];
  return [P.cake.cx + u * P.cake.W, P.cake.y + (v - (tr.kind === 'cupcakes' ? 0.2 : 0)) * P.cake.W];
}
function itemAt(tr, pt, reach = 0.17) {
  let best = null, bd = reach * G.P.cake.W;
  tr.items.forEach((it) => { const [x, y] = itemCentre(tr, it), d = Math.hypot(pt.x - x, pt.y - y); if (d < bd) { bd = d; best = it; } });
  return best;
}
// Filling a case or cutting a cookie: into the place nearest at, or the next free one.
function addItem(b, at) {
  const tr = cake();
  if (G.phase !== 'build' || !isTreat(tr)) return false;
  const s = freeSlot(tr, at);
  if (s < 0) { sfx.oops(); boingCake(); return false; }   // the tray is full
  const it = { s, b, f: -1, t: '' };
  tr.items.push(it);
  if (tr.kind === 'cookies') sfx.bkCut(tr.items.length); else sfx.bkSquish(tr.items.length);
  renderCake();
  sparkleItem(tr, it, ['#FFFFFF', '#FFE48A', '#FF9CC2']);
  treatChanged('n', it);
  return true;
}
function sparkleItem(tr, it, cols) { const [x, y] = itemCentre(tr, it), r = G.el.stage.getBoundingClientRect(); sparkle(r.left + x, r.top + y, cols, 5, G.P.cake.W * 0.1); }
// What a tap on an icing colour or a topping in the tray does: the next one without any gets it; once they all have
// some, the next one with another.
function nextItem(tr, k, val) {
  const list = inFill(tr);
  return list.find((it) => (k === 'f' ? it.f < 0 : !it.t)) || list.find((it) => it[k] !== val);
}
function setItemFrost(it, f) {
  if (it.f === f) { sfx.bkSquish(2); return; }
  it.f = f;
  sfx.bkSplat(f);
  renderCake();
  sparkleItem(cake(), it, [FROSTS[f].top, '#FFFFFF', FROSTS[f].side]);
  treatChanged('f', it);
}
function setItemTop(it, k) {
  if (it.t === k) { sfx.bkSquish(2); return; }
  it.t = k;
  sfx.bkSquish(cake().items.length);
  renderCake();
  sparkleItem(cake(), it, SPARKS);
  treatChanged('t', it);
}
function treatChanged(what, it) {
  renderCake();
  save();
  if (G.mode === 'orders') reactTreat(what, it);
  armHint();
}
// A tap on a choice in the tray (or Enter on it): a topping on the cake, a case filled or a cookie cut, an icing or a
// topping on the next cupcake or cookie.
function applyTap(what, k) {
  const c = cake();
  if (what === 'top' && !isTreat(c)) { if (G.phase === 'build') { const p = autoSpot(c, k); addTop(k, p[0], p[1], 'tap'); } return; }
  if (!isTreat(c)) return;
  if (what === 'batter') addItem(+k);
  else if (what === 'cutter') addItem(k);
  else if (G.phase === 'decorate') {
    const key = what === 'frost' ? 'f' : 't', val = what === 'frost' ? +k : k, it = nextItem(c, key, val);
    if (!it) { sfx.oops(); return; }
    if (key === 'f') setItemFrost(it, val); else setItemTop(it, val);
  }
}
// How the customer takes a change to their cupcakes or cookies: a nod when it's what they wanted, a gentle shake when
// it isn't; when the tray is ready for the oven, "bake them"; and delight when they're just right.
function reactTreat(what, it) {
  const q = G.queue[0], tr = cake();
  if (!q || !isTreat(tr) || !['build', 'decorate'].includes(G.phase)) return;
  const o = q.order, st = checkTreat(tr, o, G.level), was = q.all, wasPre = q.pre;
  q.all = st.all;
  q.pre = st.pre;
  if (+G.bubble.dataset.who === 0) renderHearts();
  if (G.phase === 'decorate' && st.all) { if (!was) delight(T.ringIt, G.bellBtn); return; }
  if (what === 'baked') return;   // just out of the oven: nothing changed yet
  if (q.happy) { q.happy = false; paintCustomer(0); clearPulses(); }
  if (G.phase === 'build' && st.pre) {
    if (!wasPre) { sfx.bkNod(); hop(0, 0.7); say(o.kind === 'cupcakes' ? T.bakeCupcakes : T.bakeCookies); later(600, () => { if (G.phase === 'build') pulse(G.ovenBtn, true); }); }
    return;
  }
  if (what === 'off') { if (G.level > 4) { sfx.bkNod(); hop(0, 0.5); } return; }
  let good;
  if (what === 'n') {
    if (G.level === 4) { if (o.need[0] !== 'b' || it.b === o.b) { sfx.bkNod(); hop(0, 0.5); } else shake(0); return; }
    good = tr.items.length <= o.n && (!o.need.includes('b') || it.b === o.b);
    if (good) say(num(tr.items.length, o.kind === 'cookies'));
  } else {
    if (G.level === 4 && o.need[0] !== what) return;
    good = !!it && it[what] === o[what];
  }
  if (good) { sfx.bkNod(); hop(0, 0.5); } else shake(0);
}
// The customer at the counter delighted: their happy face, a hop, a word, and the button to press next pulsing.
function delight(words, btn) {
  const q = G.queue[0];
  q.happy = true;
  paintCustomer(0);
  hop(0);
  sfx.bkYum();
  say(words);
  later(600, () => { if (['build', 'decorate'].includes(G.phase)) pulse(btn, true); });
}
// Out of the oven: now they're iced and topped.
function treatBaked() {
  const tr = cake();
  G.phase = 'decorate';
  G.tab = 'frost';
  renderKit();
  save();
  if (G.mode === 'orders') {
    const q = G.queue[0];
    if (q) { q.all = false; q.pre = true; reactTreat('baked'); }
  } else say(tr.kind === 'cupcakes' ? T.iceCupcakes : T.iceCookies);
  armHint();
}
// The bell: done. In free mode they're shown off and go on the shelf; a customer takes them if they're just right.
function ring() {
  if (!G.open || G.phase !== 'decorate' || G.drag) return;
  sfx.bkDing();
  anim(G.bellBtn, [0, -8, 8, -5, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 420 });
  const tr = cake();
  if (G.mode === 'orders') {
    const q = G.queue[0];
    if (!q || !checkTreat(tr, q.order, G.level).all) {
      shake(0);
      say(T.notYetTreat);
      if (G.level === 6) tapCustomer(0);
      armHint();
      return;
    }
    clearPulses();
    hideHand();
    serve();
    return;
  }
  clearPulses();
  hideHand();
  tr.done = true;
  showOff();
}
// Picked up on the tray: before baking, a cupcake or cookie (to move it, or off the tray and away); after, the topping on
// one (to put it on another, or off). With the pen, a line on the cookie under her finger.
function treatDown(e, pt) {
  const tr = cake(), it = itemAt(tr, pt);
  if (G.phase === 'decorate' && G.tab === 'pen' && tr.kind === 'cookies') {
    const on = tr.items.slice().sort((a, b) => b.s - a.s).find((x) => cookiePenAt(x, pt).on);   // the front row first
    if (on && penStart(e, on, (p) => cookiePenAt(on, p), () => trayPen(tr))) return;
  }
  if (!it) {
    const u = (pt.x - G.P.cake.cx) / G.P.cake.W, v = (pt.y - G.P.cake.y) / G.P.cake.W;
    if (Math.abs(u) < 0.6 && v > -0.5 && v < 0.25) { boingCake(); sfx.bkSquish(3); }
    return;
  }
  if (G.phase === 'decorate' && !it.t) { boingCake(); sfx.bkSquish(3); return; }
  e.preventDefault();
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  const W = G.P.cake.W;
  if (G.phase === 'build') G.drag = { id: e.pointerId, item: it, f: itemFloat(tr.kind, it, false), moved: false, x0: e.clientX, y0: e.clientY };
  else G.drag = { id: e.pointerId, k: it.t, onItem: it, f: makeFloat(it.t, W * 0.27 * 0.55), moved: false, x0: e.clientX, y0: e.clientY };
  moveFloat(G.drag, e.clientX, e.clientY);
  renderCake();
  sfx.lift();
  armHint();
}
// A picture of one cupcake or cookie that follows her finger.
function itemFloat(kind, it, baked) {
  const W = G.P.cake.W, s = W * (kind === 'cupcakes' ? 0.27 : 0.3), w = s * 1.3, h = s * 1.4;
  return makeFloatWith((c) => {
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = INKC;
    c.lineWidth = Math.max(1.2, W * 0.011);
    if (kind === 'cupcakes') drawCupcake(c, { ...it, s: it.s || 0 }, w / 2, h * 0.8, s, baked, false);
    else drawCookie(c, { ...it, s: it.s || 0 }, w / 2, h * 0.55, s, baked, false);
  }, w, h, kind === 'cupcakes' ? 0.6 : 0.55);
}
// A dollop of icing that follows her finger.
function dollopFloat(f) {
  const s = G.P.cake.W * 0.27, w = s * 1.1, h = s * 0.9;
  return makeFloatWith((c) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INKC; c.lineWidth = Math.max(1.2, G.P.cake.W * 0.011); drawSwirl(c, FROSTS[f], w / 2, h * 0.8, s); }, w, h, 0.6);
}
// Let go of something on a tray of treats.
function treatDrop(d, e) {
  if (d.f) d.f.el.remove();
  const tr = cake();
  if (!e || !isTreat(tr) || !['build', 'decorate'].includes(G.phase)) { renderCake(); return; }
  const P = G.P, pt = stagePt(e), u = (pt.x - P.cake.cx) / P.cake.W, v = (pt.y - P.cake.y) / P.cake.W;
  const onTray = Math.abs(u) < 0.66 && v > -0.6 && v < 0.3;
  if (d.item) {
    if (!d.moved) { renderCake(); boingCake(); sfx.bkSquish(3); return; }
    if (onTray) {
      const s = freeSlot(tr, [u, v + 0.15]);
      if (s >= 0 && Math.hypot(SLOT_AT[s][0] - u, SLOT_AT[s][1] - v - 0.1) < Math.hypot(SLOT_AT[d.item.s][0] - u, SLOT_AT[d.item.s][1] - v - 0.1)) d.item.s = s;
      sfx.drop();
      renderCake();
      save();
      return;
    }
    tr.items.splice(tr.items.indexOf(d.item), 1);
    sparkle(e.clientX, e.clientY, ['#FFFFFF', '#D5DCE8', '#AEB9CC'], 6, 34);
    sfx.bin();
    treatChanged('off');
    return;
  }
  if (d.onItem) {
    if (!d.moved) { renderCake(); sfx.bkSquish(3); return; }
    const to = itemAt(tr, pt, 0.2);
    d.onItem.t = '';
    if (to) { to.t = d.k; sfx.drop(); treatChanged('t', to); }
    else { sparkle(e.clientX, e.clientY, ['#FFFFFF', '#D5DCE8', '#AEB9CC'], 6, 34); sfx.bin(); treatChanged('t', d.onItem); }
    return;
  }
  if (d.what === 'batter' || d.what === 'cutter') {
    if (G.phase === 'build' && onTray) addItem(d.what === 'batter' ? +d.k : d.k, [u, v + 0.1]); else sfx.drop();
    return;
  }
  const to = G.phase === 'decorate' && itemAt(tr, pt, 0.22);
  if (!to) { sfx.drop(); renderCake(); return; }
  if (d.what === 'frost') setItemFrost(to, +d.k); else setItemTop(to, d.k);
}
// A point on the stage on a cookie: in hundredths of its half width seen from above, and whether it's on it.
function cookiePenAt(it, pt) {
  const P = G.P, [u, v] = SLOT_AT[it.s], r = P.cake.W * 0.15, x = (pt.x - (P.cake.cx + u * P.cake.W)) / r, y = (pt.y - (P.cake.y + v * P.cake.W)) / (r * KC);
  const lim = (n) => Math.max(-150, Math.min(150, Math.round(n * 100)));
  return { x: lim(x), y: lim(y), on: inPoly(cookieShape(it.b), x * 0.95, y * 0.95) };
}
// Hints for a tray of treats: what to make, the oven, the icing and the toppings they want, then the bell.
function treatHint(tr, goTab, trayAt) {
  const pre = tr.kind === 'cupcakes' ? 'batter' : 'cutter', st = G.el.stage.getBoundingClientRect();
  const offTray = [st.left + G.P.cake.cx + G.P.cake.W * 0.95, st.top + G.P.cake.y - G.P.cake.W * 0.5];
  const carryOff = (it) => { const [x, y] = itemCentre(tr, it); showHow([st.left + x, st.top + y], offTray); };
  if (G.mode === 'free') {
    if (G.phase === 'build') { if (!tr.items.length) goTab(pre, tr.kind === 'cupcakes' ? 0 : 'heart'); else { pulse(G.ovenBtn); showHow(trayAt, midOf(G.ovenBtn)); } }
    else if (!tr.items.some((it) => it.f >= 0)) goTab('frost', 0);
    else if (!tr.items.some((it) => it.t)) goTab('tops', 'cherry');
    else pulse(G.bellBtn);
    return;
  }
  const q = G.queue[0];
  if (!q) return;
  if (G.level === 6 && G.bubble.classList.contains('closed')) hop(0, 0.6);
  const o = q.order, s = checkTreat(tr, o, G.level), want = G.level === 4 ? 1 : o.n;
  if (G.phase === 'build') {
    if (s.pre) { pulse(G.ovenBtn); showHow(trayAt, midOf(G.ovenBtn)); return; }
    const needB = G.level === 4 ? o.need[0] === 'b' : o.need.includes('b');
    const wrong = needB && tr.items.find((it) => it.b !== o.b);
    if (wrong && (G.level > 4 || tr.items.length >= SLOT_AT.length)) carryOff(wrong);
    else if (tr.items.length > want && G.level > 4) carryOff(inFill(tr)[tr.items.length - 1]);
    else goTab(pre, o.b);
    return;
  }
  if (s.all) { pulse(G.bellBtn); return; }
  if (s.f === false) { goTab('frost', o.f); return; }
  if (s.t === false) {
    const extra = tr.items.find((it) => it.t && it.t !== o.t);
    if (!o.t && extra) { const [x, y] = itemCentre(tr, extra); showHow([st.left + x, st.top + y - G.P.cake.W * 0.1], offTray); }
    else goTab('tops', o.t);
  }
}

function trayDown(e) {
  const b = e.target.closest('.bk-opt.drag');
  if (!b || !G.open || !['build', 'decorate'].includes(G.phase)) return;
  if (e.isPrimary && G.drag) dropAll();
  if (G.drag) return;
  G.press = { id: e.pointerId, what: b.dataset.drag, k: b.dataset.k, x: e.clientX, y: e.clientY, b };
}
function moveAny(e) {
  if (!G || !G.open) return;
  const T0 = G.press;
  if (T0 && T0.id === e.pointerId && !G.drag) {
    const dx = e.clientX - T0.x, dy = e.clientY - T0.y;
    // pulled up out of the tray: the topping (or case, cutter or icing) follows the finger
    if (dy < -14 && Math.abs(dy) > Math.abs(dx)) {
      G.press = null;
      const W = G.P.cake.W, k = T0.k, treat = isTreat(cake());
      const f = T0.what === 'batter' ? itemFloat('cupcakes', { s: +k, b: +k, f: -1, t: '' }, false) : T0.what === 'cutter' ? itemFloat('cookies', { s: 0, b: k, f: -1, t: '' }, false)
        : T0.what === 'frost' ? dollopFloat(+k) : makeFloat(k, treat ? W * 0.27 * 0.55 : W * TOP_SIZE[k]);
      G.drag = { id: e.pointerId, what: T0.what, k, from: null, f, moved: true };
      moveFloat(G.drag, e.clientX, e.clientY);
      sfx.lift();
    }
    return;
  }
  const d = G.drag;
  if (!d || d.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - (d.x0 ?? e.clientX), e.clientY - (d.y0 ?? e.clientY)) > 8) d.moved = true;
  if (d.pen) { (e.getCoalescedEvents ? e.getCoalescedEvents() : []).concat([e]).forEach((x) => penMove(d, x)); return; }
  if (d.coin) { const r = G.el.stage.getBoundingClientRect(), s = G.P.coin; d.coin.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px) scale(1.15)`; return; }
  moveFloat(d, e.clientX, e.clientY);
}
function upAny(e) {
  if (!G || !G.open) return;
  const T0 = G.press;
  if (T0 && T0.id === e.pointerId) {
    G.press = null;
    // a tap on a choice in the tray: on the cake, or on the next cupcake or cookie
    if (e.type === 'pointerup' && Math.hypot(e.clientX - T0.x, e.clientY - T0.y) < 12) applyTap(T0.what, T0.k);
    return;
  }
  const d = G.drag;
  if (!d || d.id !== e.pointerId) return;
  drop(e.type === 'pointerup' ? e : null);
}
// Let go: a topping over the cake stays there, anywhere else it's gone; a coin goes to the jar or the customer.
function drop(e) {
  const d = G.drag;
  G.drag = null;
  if (!d) return;
  if (d.pen) { save(); armHint(); return; }   // a line drawn stays, even when the lift was lost
  if (d.coin) {
    const b = d.coin;
    b.style.zIndex = '';
    placeCoin(b, +b.dataset.i);   // its place on the counter, in the layout as it is now
    if (!e) return;
    if (!d.moved) { coinTo(b, null); return; }
    const pt = stagePt(e), P = G.P;
    const nearJar = Math.hypot(pt.x - (P.jarBox.x + P.jarBox.w / 2), pt.y - (P.jarBox.y + P.jarBox.h / 2)) < Math.max(P.jarBox.w, 70);
    const nearWho = Math.abs(pt.x - P.cust.cx) < P.cust.w * 0.45 && pt.y < P.front && pt.y > P.cust.top;
    if (nearJar) coinTo(b, 'jar');
    else if (nearWho) coinTo(b, 'back');
    else sfx.drop();
    return;
  }
  if (isTreat(cake())) { treatDrop(d, e); return; }
  d.f.el.remove();
  const c = cake();
  if (d.from) c.tops.splice(c.tops.indexOf(d.from), 1);
  if (!e || G.phase !== 'build') { if (d.from) c.tops.push(d.from); renderCake(); return; }
  if (d.from && !d.moved) {
    // just a tap on a topping: it stays, and bounces
    c.tops.push(d.from);
    renderCake();
    sfx.bkSquish(c.tops.length);
    return;
  }
  const P = G.P, pt = stagePt(e), u = (pt.x - P.cake.cx) / P.cake.W, v = (pt.y - P.cake.y) / P.cake.W;
  const near = onCake(c, u, v) || onCake(c, u, v + 0.06) || onCake(c, u * 0.9, v + 0.03);
  if (near) {
    const [su, sv] = snapOn(c, u, v);
    if (d.from) { d.from.u = su; d.from.v = sv; c.tops.push(d.from); sfx.drop(); renderCake(); save(); armHint(); }
    else addTop(d.k, su, sv, 'drag');
  } else {
    // dropped away from the cake: it's gone
    sparkle(e.clientX, e.clientY, ['#FFFFFF', '#D5DCE8', '#AEB9CC'], 6, 34);
    if (d.from) { sfx.bin(); changed('off', d.k); } else sfx.drop();
  }
}
function dropAll() {
  G.press = null;
  if (G.drag) drop(null);
}
