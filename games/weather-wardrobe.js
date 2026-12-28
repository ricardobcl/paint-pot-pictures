// games/weather-wardrobe.js: Weather Wardrobe. The window shows the weather; she dresses the princess from her wardrobe
// and out the door she goes for a walk, where the weather really happens: rain bounces off the umbrella and rain boots
// splash in a puddle, a kite climbs into the wind. Clothes that don't suit the weather give a funny, harmless result (a
// sun hat blown away, a soggy one in the rain, "phew, too hot!"), and she comes home to change. Levels: one weather and
// two things to put on; hot or cold, from a thermometer and the season's tree, and three things; a whole day, rain then
// sun, with a bag packed for later.
const store = gameStore('weather-wardrobe');
let G = null;   // the round and what's moving, while the game is open
let E = null;   // its elements, made once in build()
let taught = false;   // she has put something on this visit: no more demonstrations at the start

const OUT = '#2A3350';
const WART = {};
((ART_DATA.games || {})['weather-wardrobe'] || []).forEach((a) => { WART[a.id] = a; });

/* ---------- the clothes and the weather ---------- */
const ITEMS = {
  sunHat: { slot: 'head', name: { en: 'Sun hat', pt: 'Chapéu de sol' } },
  woollyHat: { slot: 'head', name: { en: 'Winter hat', pt: 'Gorro' } },
  sunglasses: { slot: 'eyes', name: { en: 'Sunglasses', pt: 'Óculos de sol' } },
  scarf: { slot: 'neck', name: { en: 'Scarf', pt: 'Cachecol' } },
  raincoat: { slot: 'body', name: { en: 'Raincoat', pt: 'Impermeável' } },
  warmCoat: { slot: 'body', name: { en: 'Warm coat', pt: 'Casaco quente' } },
  mittens: { slot: 'hands', name: { en: 'Mittens', pt: 'Luvas' } },
  umbrella: { slot: 'held', name: { en: 'Umbrella', pt: 'Guarda-chuva' } },
  kite: { slot: 'held', name: { en: 'Kite', pt: 'Papagaio de papel' } },
  wellies: { slot: 'feet', name: { en: 'Rain boots', pt: 'Galochas' } },
  snowBoots: { slot: 'feet', name: { en: 'Snow boots', pt: 'Botas de neve' } },
  sandals: { slot: 'feet', name: { en: 'Sandals', pt: 'Sandálias' } },
};
const IDS = Object.keys(ITEMS);
const isItem = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, id);
// Where each is drawn among the princess's own layers: just after the Dress Up layer named.
const AFTER = { 'extra-back': ['umbrella'], dress: ['sandals', 'wellies', 'snowBoots', 'raincoat', 'warmCoat', 'scarf', 'mittens'],
  face: ['sunglasses'], crown: ['woollyHat', 'sunHat'], extra: ['kite'] };
// What each weather needs, and what is plainly wrong in it (anything else isn't offered). The season's tree and the
// thermometer go with it.
const WEATHER = {
  sun: { need: ['sunHat', 'sunglasses', 'sandals'], wrong: ['woollyHat', 'mittens', 'scarf', 'warmCoat', 'snowBoots', 'raincoat', 'kite'], season: 'summer', temp: 'hot' },
  rain: { need: ['raincoat', 'wellies', 'umbrella'], wrong: ['sunHat', 'sunglasses', 'sandals'], season: 'spring', temp: 'mild' },
  wind: { need: ['kite', 'scarf', 'warmCoat'], wrong: ['umbrella', 'sunHat', 'sandals'], season: 'autumn', temp: 'cool' },
  snow: { need: ['woollyHat', 'mittens', 'scarf', 'warmCoat', 'snowBoots'], wrong: ['sandals', 'sunHat', 'sunglasses'], season: 'winter', temp: 'cold' },
  // sunny, but cold: the bare tree and the thermometer tell her
  frost: { need: ['woollyHat', 'mittens', 'scarf', 'warmCoat'], wrong: ['sunHat', 'sandals', 'kite'], season: 'winter', temp: 'cold' },
};
const WKEYS = Object.keys(WEATHER);
// The funny thing that happens outside: in something that doesn't suit the weather, or without something it needs.
const WRONG_FX = {
  sun: { woollyHat: 'hot', mittens: 'hot', scarf: 'hot', warmCoat: 'hot', snowBoots: 'hotFeet', raincoat: 'hot', kite: 'flop' },
  rain: { sunHat: 'soggy', sunglasses: 'wetLens', sandals: 'wetFeet' },
  wind: { umbrella: 'insideOut', sunHat: 'blowAway', sandals: 'coldFeet' },
  snow: { sandals: 'coldFeet', sunHat: 'snowPile', sunglasses: 'snowLens' },
  frost: { sunHat: 'coldHead', sandals: 'coldFeet', kite: 'flop' },
};
const MISSING_FX = {
  sun: { sunHat: 'hot', sunglasses: 'bright', sandals: 'hotFeet' },
  rain: { raincoat: 'wet', wellies: 'wetFeet', umbrella: 'wet' },
  wind: { kite: 'leaf', scarf: 'cold', warmCoat: 'cold' },
  snow: { woollyHat: 'coldHead', mittens: 'coldHands', scarf: 'cold', warmCoat: 'cold', snowBoots: 'coldFeet' },
  frost: { woollyHat: 'coldHead', mittens: 'coldHands', scarf: 'cold', warmCoat: 'cold' },
};
const L4_DAYS = ['rain', 'sun', 'snow', 'wind'];
const L5_DAYS = ['frost', 'sun', 'rain', 'frost', 'snow', 'wind'];
const L6_DAYS = [['rain', 'sun'], ['sun', 'rain'], ['rain', 'wind']];

const WORDS = {
  intro: {
    sun: { en: "It's sunny and hot! What will she wear?", pt: 'Está sol e calor! O que é que ela vai vestir?' },
    rain: { en: "It's raining! What will she wear?", pt: 'Está a chover! O que é que ela vai vestir?' },
    wind: { en: "It's windy! What will she wear?", pt: 'Está vento! O que é que ela vai vestir?' },
    snow: { en: "It's snowing! What will she wear?", pt: 'Está a nevar! O que é que ela vai vestir?' },
    frost: { en: "It's sunny, but cold! What will she wear?", pt: 'Está sol, mas está frio! O que é que ela vai vestir?' },
  },
  weather: {
    sun: { en: 'Sunny and hot!', pt: 'Sol e calor!' }, rain: { en: 'Rain!', pt: 'Chuva!' }, wind: { en: 'Wind!', pt: 'Vento!' },
    snow: { en: 'Snow!', pt: 'Neve!' }, frost: { en: 'Sunny, but cold!', pt: 'Sol, mas frio!' },
  },
  temp: { hot: { en: 'Hot!', pt: 'Calor!' }, mild: { en: 'Not hot, not cold.', pt: 'Nem calor, nem frio.' }, cool: { en: 'A bit chilly.', pt: 'Um bocadinho de frio.' }, cold: { en: 'Cold!', pt: 'Frio!' } },
  plan: {
    'rain>sun': { en: 'First rain, then sun! Put the sun things in the bag.', pt: 'Primeiro chuva, depois sol! Põe as coisas do sol na mochila.' },
    'sun>rain': { en: 'First sun, then rain! Put the rain things in the bag.', pt: 'Primeiro sol, depois chuva! Põe as coisas da chuva na mochila.' },
    'rain>wind': { en: 'First rain, then wind! Put the wind things in the bag.', pt: 'Primeiro chuva, depois vento! Põe as coisas do vento na mochila.' },
  },
  change: {
    sun: { en: 'Here comes the sun!', pt: 'Olha o sol!' }, rain: { en: 'Here comes the rain!', pt: 'Olha a chuva!' },
    wind: { en: 'Here comes the wind!', pt: 'Olha o vento!' }, snow: { en: 'Here comes the snow!', pt: 'Olha a neve!' }, frost: { en: 'Here comes the sun!', pt: 'Olha o sol!' },
  },
  go: { en: "Let's go for a walk!", pt: 'Vamos passear!' },
  home: { en: "Let's go home and change!", pt: 'Vamos a casa trocar de roupa!' },
  bag: { en: 'The bag! Things for later go in here.', pt: 'A mochila! Aqui vão as coisas para mais logo.' },
  fx: {
    hot: { en: 'Phew! Too hot!', pt: 'Ufa! Que calor!' },
    hotFeet: { en: 'Phew! Hot feet!', pt: 'Ufa! Que calor nos pés!' },
    bright: { en: 'So bright! She can hardly see!', pt: 'Tanta luz! Ela mal consegue ver!' },
    wet: { en: 'Drip, drip! She got all wet!', pt: 'Pinga, pinga! Ficou toda molhada!' },
    wetFeet: { en: 'Splash! Wet feet!', pt: 'Chape! Pés molhados!' },
    soggy: { en: 'Drip, drip! A soggy sun hat!', pt: 'Pinga, pinga! O chapéu de sol ficou encharcado!' },
    wetLens: { en: 'Raindrops on her glasses!', pt: 'Pingos de chuva nos óculos!' },
    blowAway: { en: 'Whoosh! The wind took her hat!', pt: 'Zás! O vento levou o chapéu!' },
    insideOut: { en: 'Whoops! Too windy for an umbrella!', pt: 'Ups! Está vento demais para o guarda-chuva!' },
    cold: { en: 'Brrr! So cold!', pt: 'Brrr! Que frio!' },
    coldFeet: { en: 'Brrr! Cold toes!', pt: 'Brrr! Dedos gelados!' },
    coldHands: { en: 'Brrr! Cold hands!', pt: 'Brrr! Mãos geladas!' },
    coldHead: { en: 'Brrr! Cold ears!', pt: 'Brrr! Orelhas geladas!' },
    snowPile: { en: 'Oh! Snow piles up on the sun hat!', pt: 'Oh! A neve amontoa-se no chapéu de sol!' },
    snowLens: { en: 'Snowflakes on her glasses!', pt: 'Flocos de neve nos óculos!' },
    flop: { en: 'No wind today! The kite flops down.', pt: 'Hoje não há vento! O papagaio cai.' },
    leaf: { en: 'Whoosh! What a day for a kite!', pt: 'Zás! Que dia tão bom para um papagaio!' },
  },
  done: {
    sun: { en: 'Just right for the sun!', pt: 'Mesmo bem para o sol!' },
    rain: { en: 'Splish, splash! Just right for the rain!', pt: 'Chape, chape! Mesmo bem para a chuva!' },
    wind: { en: 'Whee! The kite flies!', pt: 'Iupi! O papagaio voa!' },
    windy: { en: 'Snug and warm in the wind!', pt: 'Quentinha ao vento!' },   // no kite with her
    snow: { en: 'Snug and warm in the snow!', pt: 'Quentinha na neve!' },
    frost: { en: 'Warm and cozy in the cold sun!', pt: 'Quentinha ao sol frio!' },
    day: { en: 'Ready for the whole day!', pt: 'Pronta para o dia todo!' },
  },
  again: { en: 'Another day', pt: 'Outro dia' },
  door: { en: 'Go for a walk', pt: 'Ir passear' },
  window: { en: 'The window', pt: 'A janela' },
  day: { en: 'The day', pt: 'O dia' },
};
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_NAMES = { 4: { en: 'One weather, two things', pt: 'Um tempo, duas coisas' }, 5: { en: 'Hot or cold? Three things', pt: 'Calor ou frio? Três coisas' },
  6: { en: 'A whole day, and a bag', pt: 'Um dia inteiro e uma mochila' } };

/* ---------- making a round ----------
   A round is plain data, saved as it goes: the weather now (and later, at 6+), what the wardrobe offers, what she
   needs to wear and to pack, and what she has on and in the bag. */
function makeRound(level, n) {
  const R = { v: 1, level, now: '', later: null, offer: [], need: [], pack: [], worn: [], bag: [], phase: 'dress', glow: [] };
  let wrong;
  if (level === 6) {
    const [a, b] = L6_DAYS[n % L6_DAYS.length], A = WEATHER[a], B = WEATHER[b];
    R.now = a;
    R.later = b;
    R.need = shuffle(A.need.filter((x) => !B.need.includes(x))).slice(0, 2);
    R.pack = shuffle(B.need.filter((x) => !A.need.includes(x))).slice(0, 2);
    wrong = shuffle([...new Set([...A.wrong, ...B.wrong])].filter((x) => !A.need.includes(x) && !B.need.includes(x))).slice(0, 3);
  } else {
    const days = level === 4 ? L4_DAYS : L5_DAYS, k = level === 4 ? 2 : 3;
    R.now = days[n % days.length];
    R.need = shuffle(WEATHER[R.now].need.slice()).slice(0, k);
    wrong = shuffle(WEATHER[R.now].wrong.slice()).slice(0, k);
  }
  R.offer = shuffle([...R.need, ...R.pack, ...wrong]);
  return R;
}
// A saved round, checked through: anything wrong with it and a new one is made instead.
function validRound(R) {
  if (!R || typeof R !== 'object' || R.v !== 1 || ![4, 5, 6].includes(R.level)) return false;
  if (!WKEYS.includes(R.now) || (R.level === 6 ? !WKEYS.includes(R.later) || R.later === R.now : R.later !== null)) return false;
  const list = (a, max) => Array.isArray(a) && a.length <= max && a.every(isItem) && new Set(a).size === a.length;
  if (!list(R.offer, 8) || R.offer.length < 2 || !list(R.need, 5) || !R.need.length || !list(R.pack, 3) || !list(R.worn, 7) || !list(R.bag, 8)) return false;
  if (![...R.need, ...R.pack, ...R.worn, ...R.bag].every((x) => R.offer.includes(x))) return false;
  if (!R.need.every((x) => WEATHER[R.now].need.includes(x)) || !R.pack.every((x) => R.later && WEATHER[R.later].need.includes(x))) return false;
  if (R.level !== 6 && (R.pack.length || R.bag.length)) return false;
  if (R.worn.some((x) => R.bag.includes(x)) || new Set(R.worn.map((x) => ITEMS[x].slot)).size !== R.worn.length) return false;
  if (!['dress', 'done'].includes(R.phase)) return false;
  if (!Array.isArray(R.glow)) R.glow = [];
  R.glow = R.glow.filter((x) => R.offer.includes(x));
  return true;
}
// What happens on the walk: the first thing that doesn't suit the weather (worn and wrong first, then something
// needed and left at home), in the first part, then after the weather changes. ok when nothing does.
function problemIn(w, worn, need) {
  const bad = worn.find((x) => WEATHER[w].wrong.includes(x));
  if (bad) return { item: bad, kind: 'wrong', fx: WRONG_FX[w][bad] || 'hot' };
  const miss = need.find((x) => !worn.includes(x));
  if (miss) return { item: miss, kind: 'missing', fx: MISSING_FX[w][miss] || 'cold' };
  return null;
}
function planWalk(R) {
  const worn1 = R.worn.slice(), p1 = problemIn(R.now, worn1, R.need);
  if (p1) return { ok: false, part: 1, ...p1, worn1, worn2: null };
  if (!R.later) return { ok: true, part: 0, worn1, worn2: null };
  // the weather changes: what did its job and doesn't suit the new weather (or fills her hand, like the umbrella) goes in
  // the bag, and the bag's things come out
  const A = WEATHER[R.now], B = WEATHER[R.later];
  let worn2 = worn1.filter((x) => !(A.need.includes(x) && (B.wrong.includes(x) || ITEMS[x].slot === 'held')));
  R.bag.forEach((x) => { worn2 = worn2.filter((w) => ITEMS[w].slot !== ITEMS[x].slot); worn2.push(x); });
  const p2 = problemIn(R.later, worn2, R.pack);
  return p2 ? { ok: false, part: 2, ...p2, worn1, worn2 } : { ok: true, part: 0, worn1, worn2 };
}

/* ---------- drawing the princess in her clothes ----------
   Her body, face and hair come from Dress Up; her gown, crown (under a hat) and extra are left off, and this game's
   play dress and clothes go in among her layers. Its art uses stand-in paints for her dress and skin colours. */
const CROP = [-8, -7, 108, 140];   // her box, with room round it for the umbrella and the kite
const HEAD = [50, 35.5], EYES = [[44.06, 37.66], [55.94, 37.66]], CHEEKS = [[40.6, 41.8], [59.4, 41.8]], MOUTH = [50, 43.8];
const HANDS = [[30, 81], [70, 81]], FEET = [[45.2, 131], [54.8, 131]];
const STAND = { '#FE0001': ['dress', 0], '#FE0002': ['dress', 1], '#FE0003': ['dress', 2], '#FE0004': ['skin', 0], '#FE0005': ['skin', 1] };
function slotsOf(pick) {
  const slots = {};
  Object.entries(DU.slots).forEach(([name, list]) => {
    const shades = list[(pick.colors && pick.colors[name]) || 0] || list[0];
    shades.forEach((hex, i) => { slots[i ? name + (i + 1) : name] = hex; });
  });
  return slots;
}
const herArt = new Map();   // art id + her colours: the art with its stand-in paints swapped for hers
function artFor(id, slots) {
  const a = WART[id];
  if (!a) return null;
  const key = id + '|' + slots.dress + slots.skin;
  let out = herArt.get(key);
  if (!out) {
    out = { ...a, colors: (a.colors || []).map((h) => { const s = STAND[String(h).toUpperCase()]; return s ? slots[s[1] ? s[0] + (s[1] + 1) : s[0]] : h; }) };
    if (herArt.size > 80) herArt.clear();
    herArt.set(key, out);
  }
  return out;
}
function drawItemArt(c, id, slots, ink) { const a = artFor(id, slots); if (a) drawArt(c, a, a, null, ink); }
// Her, in princess units: worn is the list of things on; skip leaves some out (drawn moving by the walk); swap draws
// one art for another (the umbrella blown inside out).
function drawHer(c, pick, worn, ink, skip = [], swap = {}) {
  const slots = slotsOf(pick), on = (id) => worn.includes(id) && !skip.includes(id);
  const hat = worn.some((x) => ITEMS[x].slot === 'head');
  DU.layers.forEach((layer) => {
    if (DU.base[layer]) drawArt(c, DU, DU.base[layer], slots, ink);
    DU.categories.forEach((cat) => {
      if (cat.id === 'dress' || cat.id === 'extra' || (cat.id === 'crown' && hat)) return;
      const st = cat.styles.find((s) => s.id === pick.styles[cat.id]) || cat.styles[0];
      if (st && st.layers[layer]) drawArt(c, DU, st.layers[layer], slots, ink);
    });
    if (layer === 'dress') {
      drawItemArt(c, 'dress', slots, ink);
      if (!worn.some((x) => ITEMS[x].slot === 'feet')) drawItemArt(c, 'shoes', slots, ink);
    }
    (AFTER[layer] || []).forEach((id) => { if (on(id)) drawItemArt(c, swap[id] || id, slots, ink); });
  });
}
const pickNow = () => { let p; try { p = dressPick(); } catch (e) { p = null; } return p && p.styles ? p : { styles: {}, colors: {} }; };
// Her, w x h px on a canvas of her own, for the walk (cached: drawing her is the slow part).
const sprites = new Map();
function sprite(pick, worn, h, skip = [], swap = {}) {
  const w = Math.round((h * (CROP[2] - CROP[0])) / (CROP[3] - CROP[1])), key = [JSON.stringify(pick), worn.slice().sort().join(), skip.join(), JSON.stringify(swap), h].join('|');
  let cv = sprites.get(key);
  if (!cv) {
    if (sprites.size > 10) { sprites.forEach((x) => { x.width = x.height = 0; }); sprites.clear(); }
    cv = document.createElement('canvas');
    const r = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(w * r));
    cv.height = Math.max(1, Math.round(h * r));
    const c = cv.getContext('2d'), s = (h * r) / (CROP[3] - CROP[1]);
    c.scale(s, s);
    c.translate(-CROP[0], -CROP[1]);
    try { drawHer(c, pick, worn, (h > 220 ? 1.7 : 1.15) / (s / r), skip, swap); } catch (e) { /* drawn as far as it went */ }
    sprites.set(key, cv);
  }
  return cv;
}
// A piece of clothing's picture in the wardrobe: the drawing cropped to the piece.
const ICON_CROP = { kite: [70, 28, 98, 84] };
function drawIcon(cv, id, S, slots) {
  const c = fitCanvas(cv, S, S);
  c.clearRect(0, 0, S, S);
  const a = artFor(id === 'mittens' ? 'icon-mittens' : id, slots);
  if (!a) return;
  const b = ICON_CROP[id] || artBounds([a]), bw = b[2] - b[0], bh = b[3] - b[1], s = (S * 0.84) / Math.max(bw, bh, 8);
  c.save();
  c.translate(S / 2, S / 2);
  c.scale(s, s);
  c.translate(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2);
  if (ICON_CROP[id]) { c.beginPath(); c.rect(b[0] - 2, b[1] - 2, bw + 4, bh + 4); c.clip(); }
  drawArt(c, a, a, null, Math.max(1.2, S / 60) / s);
  c.restore();
}

/* ---------- drawing the weather: outside, in the window, and on the day card ---------- */
const SKY = { sun: ['#6FC4FF', '#D3F0FF'], rain: ['#7F8EA8', '#C6CEDB'], wind: ['#8DC3F0', '#E0F0FC'], snow: ['#A9B5C9', '#E7ECF4'], frost: ['#94D1FF', '#E8F6FF'] };
const LAND = { summer: ['#86D178', '#63B957', '#A6E096'], spring: ['#93D982', '#74C567', '#B6E9A3'], autumn: ['#C8C46A', '#AAA14C', '#DDD891'],
  winter: ['#F6F9FF', '#D3DEEE', '#FFFFFF'], frost: ['#D7ECDC', '#B9D7C2', '#EEF8F0'] };
const landOf = (w) => (w === 'frost' ? LAND.frost : LAND[WEATHER[w].season]);
const hash = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// A rounded rectangle added to a path: r is one radius, or [top left, top right, bottom right, bottom left].
function rr(p, x, y, w, h, r) {
  const q = Array.isArray(r) ? r : [r, r, r, r], k = (v) => Math.max(0, Math.min(v || 0, w / 2, h / 2)), [a, b, d, e] = q.map(k);
  p.moveTo(x + a, y);
  p.lineTo(x + w - b, y);
  p.arcTo(x + w, y, x + w, y + b, b);
  p.lineTo(x + w, y + h - d);
  p.arcTo(x + w, y + h, x + w - d, y + h, d);
  p.lineTo(x + e, y + h);
  p.arcTo(x, y + h, x, y + h - e, e);
  p.lineTo(x, y + a);
  p.arcTo(x, y, x + a, y, a);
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
function circles(list) { const p = new Path2D(); list.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2); }); return p; }
function drawSun(c, x, y, r, t, lw) {
  c.save();
  c.translate(x, y);
  c.rotate(t * 0.15);
  const rays = new Path2D();
  for (let k = 0; k < 10; k++) {
    const a = (k * Math.PI) / 5;
    rays.moveTo(Math.cos(a - 0.13) * r * 1.18, Math.sin(a - 0.13) * r * 1.18);
    rays.lineTo(Math.cos(a) * r * 1.62, Math.sin(a) * r * 1.62);
    rays.lineTo(Math.cos(a + 0.13) * r * 1.18, Math.sin(a + 0.13) * r * 1.18);
    rays.closePath();
  }
  inked(c, rays, '#FFC93D', lw);
  c.restore();
  inked(c, circles([[x, y, r]]), '#FFD95A', lw);
  c.fillStyle = OUT;
  [-1, 1].forEach((d) => { c.beginPath(); c.arc(x + d * r * 0.32, y - r * 0.08, r * 0.09, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = 'rgba(255,120,120,.5)';
  [-1, 1].forEach((d) => { c.beginPath(); c.ellipse(x + d * r * 0.52, y + r * 0.2, r * 0.15, r * 0.09, 0, 0, Math.PI * 2); c.fill(); });
  c.strokeStyle = OUT;
  c.lineWidth = Math.max(1.5, lw * 0.8);
  c.beginPath();
  c.arc(x, y + r * 0.08, r * 0.3, 0.2 * Math.PI, 0.8 * Math.PI);
  c.stroke();
}
function drawCloud(c, x, y, s, fill, lw) {
  inked(c, circles([[x - s * 0.55, y + s * 0.1, s * 0.4], [x - s * 0.1, y - s * 0.18, s * 0.52], [x + s * 0.45, y - s * 0.02, s * 0.42], [x + s * 0.8, y + s * 0.2, s * 0.3], [x - s * 0.9, y + s * 0.28, s * 0.26]]), fill, lw);
}
// The tree of the season, its foot at (x, gy), h tall. In the wind it leans and sways.
function drawTree(c, x, gy, h, w, t, still) {
  const season = w === 'frost' ? 'winter' : WEATHER[w].season, lw = Math.max(2, h * 0.012);
  c.save();
  c.translate(x, gy);
  if (w === 'wind') c.rotate(0.05 + (still ? 0 : Math.sin(t * 2.3) * 0.05));
  const trunk = new Path2D();
  trunk.moveTo(-h * 0.07, 0);
  trunk.quadraticCurveTo(-h * 0.035, -h * 0.3, -h * 0.045, -h * 0.58);
  trunk.lineTo(h * 0.045, -h * 0.58);
  trunk.quadraticCurveTo(h * 0.035, -h * 0.3, h * 0.07, 0);
  trunk.closePath();
  if (season === 'winter') {
    const br = new Path2D();
    [[-0.02, -0.5, -0.3, -0.78], [0.02, -0.45, 0.28, -0.74], [0, -0.56, -0.06, -0.95], [-0.14, -0.66, -0.26, -0.92], [0.14, -0.62, 0.22, -0.9], [0.02, -0.7, 0.1, -0.94]]
      .forEach(([x0, y0, x1, y1]) => { br.moveTo(x0 * h, y0 * h); br.lineTo(x1 * h, y1 * h); });
    c.lineCap = 'round';
    c.strokeStyle = OUT;
    c.lineWidth = h * 0.045 + lw * 2;
    c.stroke(br);
    inked(c, trunk, '#9C6B3E', lw);
    c.strokeStyle = '#9C6B3E';
    c.lineWidth = h * 0.045;
    c.stroke(br);
    // snow (or frost) along the branches
    c.fillStyle = '#FFFFFF';
    [[-0.3, -0.78], [0.28, -0.74], [-0.06, -0.95], [-0.26, -0.92], [0.22, -0.9], [0.1, -0.94], [-0.16, -0.64], [0.15, -0.6]].forEach(([bx, by]) => {
      c.beginPath();
      c.ellipse(bx * h, by * h - h * 0.012, h * (w === 'snow' ? 0.05 : 0.03), h * (w === 'snow' ? 0.025 : 0.016), 0, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
    return;
  }
  inked(c, trunk, '#9C6B3E', lw);
  const blobs = [[0, -0.72, 0.27], [-0.22, -0.6, 0.2], [0.22, -0.6, 0.2], [-0.14, -0.88, 0.2], [0.15, -0.88, 0.19], [0, -0.52, 0.18]];
  const crown = circles(blobs.map(([bx, by, r]) => [bx * h, by * h, r * h]));
  inked(c, crown, season === 'autumn' ? '#F0A23A' : season === 'summer' ? '#53B04B' : '#7DCB5F', lw);
  c.save();
  c.clip(crown);
  c.fillStyle = season === 'autumn' ? '#E36A2E' : season === 'summer' ? '#3F9A3B' : '#62B54C';
  blobs.forEach(([bx, by, r], i) => { c.beginPath(); c.arc(bx * h + r * h * 0.35, by * h + r * h * 0.4, r * h * 0.55, 0, Math.PI * 2); if (i % 2) c.fill(); });
  c.restore();
  // blossom in spring, apples in summer
  if (season !== 'autumn') {
    for (let i = 0; i < 9; i++) {
      const [bx, by, r] = blobs[i % blobs.length], a = hash(i, 3) * Math.PI * 2, d = r * h * 0.7 * hash(i, 4);
      const px = bx * h + Math.cos(a) * d, py = by * h + Math.sin(a) * d;
      if (season === 'spring') { c.fillStyle = '#FFC2DA'; c.beginPath(); c.arc(px, py, h * 0.03, 0, Math.PI * 2); c.fill(); c.fillStyle = '#FF8FB8'; c.beginPath(); c.arc(px, py, h * 0.012, 0, Math.PI * 2); c.fill(); }
      else if (i < 5) inked(c, circles([[px, py, h * 0.03]]), '#EF3E5C', lw * 0.7);
    }
  }
  c.restore();
}
// The world: sky, sun or clouds, hills, the ground and the tree. o: { gy, tree: [x, h], sun: [x, y, r], house, puddle, still }
function drawWorld(c, W, H, w, t, o) {
  const sky = SKY[w], land = landOf(w), gy = o.gy, lw = o.lw || 3;
  const g = c.createLinearGradient(0, 0, 0, gy);
  g.addColorStop(0, sky[0]);
  g.addColorStop(1, sky[1]);
  c.fillStyle = g;
  c.fillRect(0, 0, W, gy + 2);
  if (w === 'sun' || w === 'frost') drawSun(c, o.sun[0], o.sun[1], o.sun[2], o.still ? 0 : t, lw);
  const cloud = { rain: '#9AA5B8', snow: '#DCE2EC', wind: '#FFFFFF', sun: '#FFFFFF' }[w];
  if (cloud) {
    const n = w === 'sun' ? 1 : w === 'wind' ? 3 : 4, speed = w === 'wind' ? 0.05 : 0.008;
    for (let k = 0; k < n; k++) {
      const x = ((((k + 0.3) / n + (o.still ? 0 : t * speed) + hash(k, 9) * 0.2) % 1.3) - 0.15) * W;
      drawCloud(c, x, H * (0.07 + 0.06 * (k % 2)) + (w === 'sun' ? H * 0.1 : 0), Math.min(W, H) * (w === 'rain' || w === 'snow' ? 0.16 : 0.12), cloud, lw);
    }
  }
  // hills, then the ground
  c.fillStyle = land[2];
  c.beginPath();
  c.ellipse(W * 0.22, gy + H * 0.02, W * 0.42, H * 0.12, 0, Math.PI, 0);
  c.ellipse(W * 0.78, gy + H * 0.03, W * 0.5, H * 0.16, 0, Math.PI, 0);
  c.fill();
  c.strokeStyle = OUT;
  c.lineWidth = lw;
  c.stroke();
  c.fillStyle = land[0];
  c.fillRect(0, gy, W, H - gy);
  c.beginPath();
  c.moveTo(0, gy);
  c.lineTo(W, gy);
  c.stroke();
  c.fillStyle = land[1];
  for (let i = 0; i < 14; i++) {
    const x = hash(i, 5) * W, y = gy + (0.15 + 0.8 * hash(i, 6)) * (H - gy);
    c.beginPath();
    c.ellipse(x, y, W * 0.02, (H - gy) * 0.03 + 1, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (w === 'frost' || w === 'snow') {
    c.fillStyle = '#FFFFFF';
    for (let i = 0; i < 10; i++) {
      const x = hash(i, 7) * W, y = gy + (0.1 + 0.85 * hash(i, 8)) * (H - gy), s = Math.min(W, H) * 0.008 * (0.6 + 0.6 * Math.sin(t * 3 + i));
      if (!o.still && s > 0) { c.beginPath(); c.moveTo(x, y - s * 2); c.lineTo(x + s * 0.5, y); c.lineTo(x, y + s * 2); c.lineTo(x - s * 0.5, y); c.fill(); }
    }
  }
  if (w === 'sun' || w === 'rain') {
    for (let i = 0; i < 7; i++) {
      const x = (0.05 + 0.9 * hash(i, 11)) * W, y = gy + (0.2 + 0.6 * hash(i, 12)) * (H - gy), r = Math.min(W, H) * 0.011;
      c.fillStyle = ['#FF8FB8', '#FFD447', '#FFFFFF', '#C9A3F0'][i % 4];
      [0, 1, 2, 3, 4].forEach((k) => { const a = (k * Math.PI * 2) / 5; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, 0, Math.PI * 2); c.fill(); });
      c.fillStyle = '#FF9F1C';
      c.beginPath();
      c.arc(x, y, r * 0.55, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (o.puddle) {
    const [px, pw, py] = o.puddle;
    inked(c, (() => { const p = new Path2D(); p.ellipse(px, py, pw, pw * 0.2, 0, 0, Math.PI * 2); return p; })(), '#8EB8E0', lw * 0.8);
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath();
    c.ellipse(px - pw * 0.3, py - pw * 0.06, pw * 0.25, pw * 0.04, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (o.tree) drawTree(c, o.tree[0], gy + (o.tree[2] || 0), o.tree[1], w, t, o.still);
  if (o.house) drawHouse(c, o.house, gy, H, lw);
}
// Home, at the left edge: a wall and the door she comes out of.
function drawHouse(c, hw, gy, H, lw) {
  const top = gy - hw * 2.6;
  inked(c, (() => { const p = new Path2D(); p.rect(-lw, top, hw, gy - top + lw); return p; })(), '#FFE6C7', lw);
  inked(c, (() => { const p = new Path2D(); p.moveTo(-lw, top + hw * 0.1); p.lineTo(hw * 1.12, top + hw * 0.1); p.lineTo(hw * 0.4, top - hw * 0.55); p.lineTo(-lw, top - hw * 0.55); p.closePath(); return p; })(), '#E5484D', lw);
  const dx = hw * 0.2, dw = hw * 0.62, dh = hw * 1.35;
  inked(c, (() => { const p = new Path2D(); rr(p, dx, gy - dh, dw, dh, [dw * 0.45, dw * 0.45, 0, 0]); return p; })(), '#4BA6E6', lw);
  inked(c, circles([[dx + dw * 0.78, gy - dh * 0.45, Math.max(2, dw * 0.08)]]), '#FFD447', lw * 0.7);
}
// What falls or blows: rain, snow, leaves. shield: { x0, x1, y, rim } an umbrella the rain doesn't go through: its top
// at y, its edges at rim.
const dome = (sh, x) => { const f = (2 * (x - sh.x0)) / (sh.x1 - sh.x0) - 1; return sh.rim - (sh.rim - sh.y) * (1 - f * f); };
function drawWeather(c, W, H, w, t, o) {
  const k = Math.min(W, H), still = o.still;
  if (w === 'rain') {
    c.strokeStyle = 'rgba(70,110,170,.7)';
    c.lineWidth = Math.max(1.6, k * 0.004);
    c.lineCap = 'round';
    c.beginPath();
    const n = Math.round((W * H) / 9000) + 12;
    for (let i = 0; i < n; i++) {
      const sp = 0.9 + 0.4 * hash(i, 2), x0 = hash(i, 1) * (W + 40) - 20, y = ((hash(i, 3) + (still ? 0 : t * sp * 1.1)) % 1) * (o.gy + 20) - 10;
      const x = x0 - y * 0.12, len = k * 0.03;
      if (o.shield && x > o.shield.x0 && x < o.shield.x1 && y + len > dome(o.shield, x)) continue;
      c.moveTo(x, y);
      c.lineTo(x - len * 0.12, y + len);
    }
    c.stroke();
    // splashes on the ground, and on the umbrella
    if (!still) {
      c.strokeStyle = 'rgba(70,110,170,.6)';
      for (let i = 0; i < 8; i++) {
        const ph = (t * 2.2 + hash(i, 4)) % 1, x = hash(i + Math.floor(t * 2.2 + hash(i, 4)) * 17, 5) * W, y = o.gy + (H - o.gy) * (0.15 + 0.5 * hash(i, 6)), r = k * 0.012 * ph;
        c.globalAlpha = 1 - ph;
        c.beginPath();
        c.ellipse(x, y, r * 2, r * 0.6, 0, Math.PI, 0);
        c.stroke();
      }
      if (o.shield) {
        // drops bouncing off the umbrella
        c.fillStyle = 'rgba(90,130,190,.8)';
        for (let i = 0; i < 6; i++) {
          const ph = (t * 3 + hash(i, 8)) % 1, x = o.shield.x0 + (o.shield.x1 - o.shield.x0) * (0.12 + 0.76 * hash(i + Math.floor(t * 3 + hash(i, 8)) * 13, 9)), y = dome(o.shield, x);
          c.globalAlpha = 1 - ph;
          [-1, 1].forEach((d) => { c.beginPath(); c.arc(x + d * k * 0.018 * ph, y - k * 0.006 - k * 0.04 * ph * (1 - ph), k * 0.0035, 0, Math.PI * 2); c.fill(); });
        }
      }
      c.globalAlpha = 1;
    }
  } else if (w === 'snow') {
    c.fillStyle = '#FFFFFF';
    c.strokeStyle = 'rgba(120,140,170,.55)';
    c.lineWidth = 1;
    const n = Math.round((W * H) / 14000) + 10;
    for (let i = 0; i < n; i++) {
      const sp = 0.06 + 0.06 * hash(i, 2), y = ((hash(i, 3) + (still ? 0 : t * sp)) % 1) * (o.gy + 10), x = hash(i, 1) * W + Math.sin(t * 1.3 + i) * k * (still ? 0 : 0.015);
      const r = k * (0.006 + 0.006 * hash(i, 4));
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  } else if (w === 'wind') {
    // leaves tumbling past, and lines of wind
    const n = 9;
    for (let i = 0; i < n; i++) {
      const sp = 0.18 + 0.1 * hash(i, 2), x = (((hash(i, 1) + (still ? 0 : t * sp)) % 1.2) - 0.1) * W, y = (0.25 + 0.55 * hash(i, 3)) * o.gy + Math.sin(t * 3 + i) * k * (still ? 0 : 0.03);
      c.save();
      c.translate(x, y);
      c.rotate(still ? i : t * 4 + i);
      const p = new Path2D();
      p.ellipse(0, 0, k * 0.016, k * 0.008, 0, 0, Math.PI * 2);
      inked(c, p, ['#F0A23A', '#E36A2E', '#FFD447'][i % 3], Math.max(1.2, k * 0.003));
      c.restore();
    }
    c.strokeStyle = 'rgba(255,255,255,.8)';
    c.lineWidth = Math.max(2, k * 0.005);
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const ph = still ? 0.5 : (t * 0.5 + hash(i, 5)) % 1, x = (ph * 1.4 - 0.2) * W, y = (0.15 + 0.6 * hash(i, 6)) * o.gy, len = W * 0.12;
      c.globalAlpha = Math.sin(ph * Math.PI);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + len * 0.5, y - k * 0.03, x + len, y);
      c.arc(x + len, y - k * 0.02, k * 0.02, Math.PI / 2, -Math.PI, true);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
}
// The weather as one small picture: for the day card and the level buttons.
function drawSymbol(c, x, y, s, w, lw) {
  if (w === 'sun' || w === 'frost') drawSun(c, x, y - (w === 'frost' ? s * 0.08 : 0), s * 0.26, 0, lw);
  if (w === 'frost') { c.strokeStyle = '#4BA6E6'; c.lineWidth = lw * 1.2; c.lineCap = 'round'; snowflake(c, x + s * 0.3, y + s * 0.28, s * 0.16); }
  if (w === 'rain' || w === 'snow') {
    drawCloud(c, x, y - s * 0.12, s * 0.42, w === 'rain' ? '#9AA5B8' : '#DCE2EC', lw);
    for (let i = 0; i < 3; i++) {
      const dx = x + (i - 1) * s * 0.24, dy = y + s * 0.22 + (i % 2) * s * 0.08;
      if (w === 'rain') {
        const p = new Path2D();
        p.moveTo(dx, dy - s * 0.08);
        p.quadraticCurveTo(dx + s * 0.06, dy + s * 0.02, dx, dy + s * 0.05);
        p.quadraticCurveTo(dx - s * 0.06, dy + s * 0.02, dx, dy - s * 0.08);
        inked(c, p, '#6FB6F0', lw * 0.8);
      } else { c.strokeStyle = '#7FA7D9'; c.lineWidth = lw; snowflake(c, dx, dy, s * 0.07); }
    }
  }
  if (w === 'wind') {
    c.strokeStyle = OUT;
    c.lineCap = 'round';
    [[-0.18, 0.9], [0.02, 1], [0.22, 0.75]].forEach(([dy, len], i) => {
      const yy = y + dy * s, x0 = x - s * 0.36, x1 = x0 + s * 0.6 * len;
      c.lineWidth = lw * 2.6;
      c.strokeStyle = OUT;
      c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.arc(x1, yy - s * 0.07, s * 0.07, Math.PI / 2, -Math.PI * 0.9, true); c.stroke();
      c.lineWidth = lw * 1.2;
      c.strokeStyle = ['#BFE3FF', '#FFFFFF', '#BFE3FF'][i];
      c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.arc(x1, yy - s * 0.07, s * 0.07, Math.PI / 2, -Math.PI * 0.9, true); c.stroke();
    });
    const p = new Path2D();
    p.ellipse(x + s * 0.32, y + s * 0.3, s * 0.08, s * 0.045, -0.6, 0, Math.PI * 2);
    inked(c, p, '#F0A23A', lw * 0.8);
  }
}
function snowflake(c, x, y, r) {
  c.beginPath();
  for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.stroke();
}
// The thermometer by the window: high and red when it's hot, low and blue when it's cold.
const TEMP_LEVEL = { hot: 0.88, mild: 0.55, cool: 0.4, cold: 0.12 };
function drawThermo(c, x, y, w, h, temp, lw) {
  const board = new Path2D();
  rr(board, x, y, w, h, w * 0.3);
  inked(c, board, '#FFFFFF', lw);
  const tx = x + w / 2, top = y + h * 0.14, bot = y + h * 0.78, tw = w * 0.26, br = w * 0.27, lvl = TEMP_LEVEL[temp] ?? 0.5;
  const col = temp === 'hot' ? '#EF3E5C' : temp === 'cold' ? '#4BA6E6' : '#FF9F1C';
  const tube = new Path2D();
  rr(tube, tx - tw / 2, top, tw, bot - top + br, tw / 2);
  tube.moveTo(tx + br, bot + br * 0.6);
  tube.arc(tx, bot + br * 0.6, br, 0, Math.PI * 2);
  inked(c, tube, '#EEF3FA', lw * 0.8);
  c.fillStyle = col;
  c.beginPath();
  c.arc(tx, bot + br * 0.6, br * 0.72, 0, Math.PI * 2);
  c.fill();
  const ly = bot - (bot - top) * lvl;
  c.fillRect(tx - tw * 0.28, ly, tw * 0.56, bot + br * 0.4 - ly);
  // a little sun at the top, a snowflake at the bottom
  c.fillStyle = '#FFC93D';
  c.beginPath(); c.arc(x + w * 0.5, y + h * 0.075, w * 0.1, 0, Math.PI * 2); c.fill();
}

/* ---------- art for the screen ---------- */
const DOOR = `<svg viewBox="0 0 100 200" aria-hidden="true"><g stroke="${OUT}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M4 198V40Q4 4 50 4Q96 4 96 40V198Z" fill="#FFFFFF"/>
  <path class="ww-door-leaf" d="M15 196V44Q15 16 50 16Q85 16 85 44V196Z" fill="#4BA6E6"/>
  <path d="M27 100V60Q27 38 50 38Q73 38 73 60V100Z" fill="#7FC4F2"/><path d="M27 168v-50h46v50z" fill="#7FC4F2"/>
  <circle cx="72" cy="128" r="6" fill="#FFD447"/></g>
  <path d="${heartD(50, 66, 11)}" fill="#FF8FB8" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/></svg>`;
const BAG_BACK = `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M20 40Q20 26 34 26H86Q100 26 100 40V48H20Z" fill="#B9453A" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M42 28Q42 8 60 8Q78 8 78 28" fill="none" stroke="${OUT}" stroke-width="10" stroke-linecap="round"/><path d="M42 28Q42 8 60 8Q78 8 78 28" fill="none" stroke="#FF8A65" stroke-width="4" stroke-linecap="round"/></svg>`;
const BAG_FRONT = `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="${OUT}" stroke-width="4" stroke-linejoin="round">
  <path d="M16 44H104V100Q104 116 88 116H32Q16 116 16 100Z" fill="#FF8A65"/>
  <path d="M34 74H86V96Q86 104 78 104H42Q34 104 34 96Z" fill="#FFB199"/><path d="M34 74H86" fill="none"/>
  <circle cx="60" cy="86" r="4" fill="#FFD447" stroke-width="3"/></g>
  <path d="M22 52H98" stroke="#FFC2AE" stroke-width="4" stroke-linecap="round"/></svg>`;
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <g transform="translate(92 24)"><g fill="#FFC93D" ${INKLINE}>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="rotate(${a})" d="M-4 -14L0 -22L4 -14Z"/>`).join('')}</g>
  <circle r="13" fill="#FFD95A" ${INKLINE}/></g>
  <path d="M30 40c-10 0-16-7-14-15 2-7 9-9 14-7 3-8 11-11 18-8 6 2 9 7 9 12 7-1 12 4 11 10-1 5-5 8-10 8z" fill="#E6EBF3" ${INKLINE}/>
  <g fill="#6FB6F0" ${INKLINE}><path d="M22 50q4 6 0 9q-4-3 0-9z"/><path d="M40 56q4 6 0 9q-4-3 0-9z"/></g>
  <path d="M14 70Q16 40 60 38Q104 40 106 70Q99 64 92 70Q84 64 76 70Q68 64 60 70Q52 64 44 70Q36 64 28 70Q21 64 14 70Z" fill="#EF3E5C" ${INKLINE}/>
  <path d="M60 38Q48 52 44 70Q52 64 60 70Z" fill="#FF8FB1" stroke="none"/><path d="M60 38Q72 52 76 70Q84 64 92 70Z" fill="#FF8FB1" stroke="none"/>
  <path d="M60 38Q48 52 44 70M60 38Q72 52 76 70M60 38V70" fill="none" stroke="#2A3350" stroke-width="2" stroke-linecap="round"/>
  <path d="M60 70V100q0 8 7 8q7 0 7-7" fill="none" stroke="#2A3350" stroke-width="7" stroke-linecap="round"/>
  <path d="M60 70V100q0 8 7 8q7 0 7-7" fill="none" stroke="#C98B4E" stroke-width="3" stroke-linecap="round"/>
  <circle cx="60" cy="36" r="3" fill="#6A7489" ${INKLINE}/>
</svg>`;
function levelIcon(n) {
  if (n === 4) return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 22Q6 8 20 7Q34 8 35 22Q31 19 27.5 22Q24 19 20 22Q16 19 12.5 22Q9 19 5 22Z" fill="#EF3E5C" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M20 22v10q0 3 3 3q3 0 3-3" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  if (n === 5) return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="13" y="3" width="14" height="34" rx="5" fill="#fff" stroke="${OUT}" stroke-width="2"/>
    <rect x="18" y="8" width="4" height="22" rx="2" fill="#EEF3FA" stroke="${OUT}" stroke-width="1.4"/><circle cx="20" cy="30" r="4" fill="#4BA6E6" stroke="${OUT}" stroke-width="1.6"/>
    <rect x="18.8" y="22" width="2.4" height="8" fill="#4BA6E6"/><circle cx="33" cy="10" r="4.5" fill="#FFD95A" stroke="${OUT}" stroke-width="1.6"/></svg>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="1.5" y="8" width="16" height="24" rx="4" fill="#C6CEDB" stroke="${OUT}" stroke-width="1.8"/>
    <rect x="22.5" y="8" width="16" height="24" rx="4" fill="#D3F0FF" stroke="${OUT}" stroke-width="1.8"/><circle cx="30.5" cy="20" r="4.5" fill="#FFD95A" stroke="${OUT}" stroke-width="1.6"/>
    <path d="M6 17q3 -4 6 0M7 23v3M11 22v3" fill="none" stroke="#4A6FA8" stroke-width="1.8" stroke-linecap="round"/><path d="M18.5 20h3" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/></svg>`;
}

const CSS = `
#game-weather-wardrobe .play-stage { isolation: isolate; }
#game-weather-wardrobe .size { padding: 4px 8px; }
#game-weather-wardrobe .ww-room { position: absolute; inset: 0; z-index: 0;
  background: linear-gradient(to bottom, #FFF3DD 0, #FFF3DD var(--floor, 70%), #E2B47C var(--floor, 70%), #D9A66A 100%); }
#game-weather-wardrobe .ww-room::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: var(--floor, 70%);
  background: radial-gradient(circle at 12px 12px, rgba(255,170,190,.35) 3px, transparent 4px) 0 0 / 34px 34px; }
#game-weather-wardrobe .ww-room::after { content: ''; position: absolute; left: 0; right: 0; top: var(--floor, 70%); height: 6px; background: #B97F48; }
#game-weather-wardrobe .ww-window, #game-weather-wardrobe .ww-day { position: absolute; left: 0; top: 0; z-index: 2; cursor: pointer; touch-action: manipulation; }
#game-weather-wardrobe .ww-day { border-radius: 16px; background: #FFFDF7; box-shadow: 0 0 0 3.5px ${OUT}, 0 5px 0 2px rgba(30,41,68,.18); }
#game-weather-wardrobe .ww-door { position: absolute; left: 0; top: 0; z-index: 2; padding: 0; border: 0; background: none; cursor: pointer; touch-action: manipulation;
  filter: drop-shadow(0 6px 4px rgba(30,41,68,.22)); }
#game-weather-wardrobe .ww-door svg { width: 100%; height: 100%; display: block; overflow: visible; }
#game-weather-wardrobe .ww-door:active { transform: scale(.97); }
#game-weather-wardrobe .ww-door.glow { animation: ww-glow 1.1s ease-in-out 3; border-radius: 40px 40px 6px 6px; }
#game-weather-wardrobe .ww-door:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
#game-weather-wardrobe .ww-her { position: absolute; left: 0; top: 0; z-index: 3; pointer-events: none; transform-origin: 50% 95%; }
#game-weather-wardrobe .ww-ward { position: absolute; left: 0; top: 0; z-index: 1; border-radius: 22px; background: #F7E3C4;
  box-shadow: 0 0 0 4px ${OUT}, inset 0 0 0 12px #C98B4E, inset 0 0 0 15.5px ${OUT}, 0 10px 22px -14px rgba(30,41,68,.5); }
#game-weather-wardrobe .ww-shelf { position: absolute; left: 0; top: 0; z-index: 2; height: 12px; border-radius: 6px; background: #C98B4E; box-shadow: 0 0 0 3px ${OUT}; }
#game-weather-wardrobe .ww-hook { position: absolute; left: 0; top: 0; z-index: 2; border-radius: 50%; border: 3px dashed rgba(201,139,78,.55); pointer-events: none; }
#game-weather-wardrobe .ww-item { position: absolute; left: 0; top: 0; z-index: 4; pointer-events: none; transform-origin: 50% 50%;
  filter: drop-shadow(0 4px 3px rgba(30,41,68,.22)); }
#game-weather-wardrobe .ww-item canvas { display: block; }
#game-weather-wardrobe .ww-item.glow { animation: ww-glow 1.1s ease-in-out 3; border-radius: 26px; }
#game-weather-wardrobe .ww-item.in-bag { z-index: 6; }
@keyframes ww-glow { 50% { box-shadow: 0 0 0 6px #FFC83D, 0 0 26px 10px rgba(255,200,61,.75); background: rgba(255,236,170,.6); } }
#game-weather-wardrobe .ww-bag { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-weather-wardrobe .ww-bag svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#game-weather-wardrobe .ww-bag .bk { z-index: 5; }
#game-weather-wardrobe .ww-bag .fr { z-index: 7; }
#game-weather-wardrobe .ww-bag.hot .fr path:first-child { fill: #FFB199; }
#game-weather-wardrobe .ww-bag.glow .fr { animation: ww-bag 1.1s ease-in-out 3; }
@keyframes ww-bag { 50% { filter: drop-shadow(0 0 10px #FFC83D) drop-shadow(0 0 4px #FFC83D); } }
#game-weather-wardrobe .ww-fly { position: absolute; left: 0; top: 0; z-index: 12; pointer-events: none; filter: drop-shadow(0 12px 9px rgba(30,41,68,.32)); }
#game-weather-wardrobe .ww-walk { position: absolute; left: 0; top: 0; z-index: 10; pointer-events: none; }
#game-weather-wardrobe .ww-walk.on { pointer-events: auto; }
`;

/* ---------- the screen ---------- */
function build(el) {
  E = { ...el, sizes: document.createElement('div'), items: new Map(), shelves: [], hooks: [] };
  E.sizes.className = 'sizes';
  E.sizes.setAttribute('role', 'radiogroup');
  el.tools.append(E.sizes);
  const make = (tag, cls, parent = el.stage) => { const d = document.createElement(tag); d.className = cls; parent.append(d); return d; };
  E.room = make('div', 'ww-room');
  E.ward = make('div', 'ww-ward');
  E.window = make('canvas', 'ww-window');
  E.window.setAttribute('role', 'button');
  E.day = make('canvas', 'ww-day');
  E.day.setAttribute('role', 'button');
  E.door = make('button', 'ww-door');
  E.door.type = 'button';
  E.door.innerHTML = DOOR;
  E.her = make('canvas', 'ww-her');
  E.bag = make('div', 'ww-bag');
  E.bag.innerHTML = BAG_BACK.replace('<svg', '<svg class="bk"') + BAG_FRONT.replace('<svg', '<svg class="fr"');
  E.walk = make('canvas', 'ww-walk');
  E.walk.hidden = true;
  E.door.addEventListener('click', () => goOut());
  E.window.addEventListener('click', tapWindow);
  E.day.addEventListener('click', tapDay);
  E.done = donePanel(el.tray, [{ label: WORDS.again, icon: 'arrow', primary: true, onClick: () => { if (G) { sfx.whoosh(); begin(newRound(G.R.level), true); } } }]);
  el.stage.addEventListener('pointerdown', down);
  el.stage.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.stage.addEventListener(t, up));
  const label = () => {
    E.door.setAttribute('aria-label', tr(WORDS.door));
    E.window.setAttribute('aria-label', tr(WORDS.window));
    E.day.setAttribute('aria-label', tr(WORDS.day));
    E.items.forEach((it, id) => it.el.setAttribute('aria-label', tr(ITEMS[id].name)));
    if (G && !E.screen.hidden) renderLevels();
  };
  onLang(label);
  label();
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

/* ---------- timers and moving things, all stopped on the way out ---------- */
const timers = new Set(), moving = new Set();
function later(ms, f) {
  const t = setTimeout(() => { timers.delete(t); if (G && !E.screen.hidden) f(); }, ms);
  timers.add(t);
}
function anim(el, frames, opts) {
  if (REDUCED) return null;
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
  if (G) { cancelAnimationFrame(G.raf); G.raf = 0; clearTimeout(G.hint); }
  E.stage.querySelectorAll('.ww-fly').forEach((f) => { f.width = f.height = 0; f.remove(); });
  hideHand();
}

/* ---------- a round ---------- */
function begin(R, fresh) {
  if (G && G.press) endPress(null);
  stopAll();
  hush();
  if (!R) R = makeRound(4, 0);
  E.items.forEach((it) => { it.cv.width = it.cv.height = 0; it.el.remove(); });
  E.items.clear();
  R.offer.forEach((id) => {
    const el = document.createElement('div'), cv = document.createElement('canvas');
    el.className = 'ww-item';
    el.dataset.id = id;
    el.dataset.slot = ITEMS[id].slot;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', tr(ITEMS[id].name));
    el.append(cv);
    E.stage.insertBefore(el, E.walk);
    E.items.set(id, { id, el, cv, painted: '', x: 0, y: 0, S: 0 });
  });
  G = { R, pick: pickNow(), press: null, raf: 0, hint: 0, hints: 0, walk: null, L: null, herKey: '', winKey: '', dayKey: '', lastWin: 0 };
  E.done.hide();
  E.walk.hidden = true;
  E.walk.classList.remove('on');
  save();
  if (E.screen.hidden) return;
  renderLevels();
  layout();
  if (R.phase === 'done') { showFinal(); return; }
  if (fresh) {
    later(450, () => say(R.later ? WORDS.plan[R.now + '>' + R.later] || WORDS.intro[R.now] : WORDS.intro[R.now], { after: true }));
    if (!taught) later(3600, () => { if (!taught) demo(); });
  }
  if (R.glow.length) glowMissing();
  loop();
  armHint();
}
const stamp = () => {
  const R = G.R, s = E.stage.dataset;
  Object.assign(s, { level: R.level, now: R.now, later: R.later || '', need: R.need.join(), pack: R.pack.join(), worn: R.worn.join(), bag: R.bag.join(), offer: R.offer.join(),
    phase: G.walk && !G.walk.final ? 'walk' : R.phase });
  E.items.forEach((it, id) => {
    const on = R.worn.includes(id);
    it.el.dataset.state = on ? 'worn' : R.bag.includes(id) ? 'bag' : 'wardrobe';
    // where it is on her, in the stage's px: for the tests, which can't see her drawing
    if (on && G.L) { const [x, y] = slotPoint(id); it.el.dataset.onx = Math.round(x); it.el.dataset.ony = Math.round(y); } else { delete it.el.dataset.onx; delete it.el.dataset.ony; }
  });
};

/* ---------- laying out the room ---------- */
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 80 || H < 80) return;
  if (G.press) endPress(null);
  hideHand();
  const R = G.R, n = R.offer.length, tall = H > W * 1.05, pad = Math.round(Math.max(10, Math.min(22, Math.min(W, H) * 0.024)));
  // the wardrobe: under the room when upright, beside it when sideways; its grid the one with the biggest cells
  const aw = tall ? W - 2 * pad : Math.min(W * 0.36, 420), ah = tall ? Math.min(H * 0.38, 400) : H - 2 * pad;
  // (a little in favour of fewer rows upright, and fewer columns sideways, to leave the room its space)
  let best = { cell: 0, cols: 1, rows: n, score: -Infinity };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), cell = Math.min((aw - 30 - pad * (cols - 1)) / cols, (ah - 30 - pad * (rows - 1) - rows * 14) / rows, 170), score = cell - 12 * (tall ? rows : cols);
    if (score > best.score + 0.5) best = { cell, cols, rows, score };
  }
  const cell = Math.floor(Math.max(56, best.cell)), wardW = best.cols * cell + (best.cols - 1) * pad + 30, wardH = best.rows * (cell + 14) + (best.rows - 1) * pad + 30;
  // sideways, the floor runs along the bottom and the wardrobe stands on it
  const floorW = H - Math.max(pad, H * 0.07);
  const ward = tall ? { x: (W - wardW) / 2, y: H - pad - wardH, w: wardW, h: wardH }
    : { x: W - pad - wardW, y: Math.max(pad, Math.min((H - wardH) / 2, floorW + pad * 0.6 - wardH)), w: wardW, h: wardH };
  const room = tall ? { x: 0, y: 0, w: W, h: ward.y - pad * 0.6 } : { x: 0, y: 0, w: ward.x - pad * 0.6, h: H };
  Object.assign(E.ward.style, { left: ward.x + 'px', top: ward.y + 'px', width: ward.w + 'px', height: ward.h + 'px' });
  // shelves under each row, and a hook-mark where each thing hangs, so a spot stays where it is when its thing is out
  while (E.shelves.length < best.rows) { const s = document.createElement('div'); s.className = 'ww-shelf'; E.stage.insertBefore(s, E.window); E.shelves.push(s); }
  E.shelves.forEach((s, i) => {
    s.hidden = i >= best.rows;
    Object.assign(s.style, { left: ward.x + 16 + 'px', top: ward.y + 15 + (i + 1) * (cell + 14) + i * pad - 12 + 'px', width: ward.w - 32 + 'px' });
  });
  while (E.hooks.length < n) { const h = document.createElement('div'); h.className = 'ww-hook'; E.stage.insertBefore(h, E.window); E.hooks.push(h); }
  const spots = R.offer.map((id, i) => {
    const col = i % best.cols, row = Math.floor(i / best.cols), inRow = Math.min(best.cols, n - row * best.cols);
    const x0 = ward.x + 15 + (ward.w - 30 - inRow * cell - (inRow - 1) * pad) / 2;
    return { x: x0 + col * (cell + pad) + cell / 2, y: ward.y + 15 + row * (cell + 14 + pad) + cell / 2 };
  });
  E.hooks.forEach((h, i) => {
    h.hidden = i >= n;
    if (i < n) Object.assign(h.style, { left: spots[i].x - cell * 0.4 + 'px', top: spots[i].y - cell * 0.4 + 'px', width: cell * 0.8 + 'px', height: cell * 0.8 + 'px' });
  });
  // the princess, standing in the middle of the room: her canvas has room round her for an umbrella or a kite, so the
  // window and the door go beside her body (her hair at its widest), not beside her canvas
  const aspect = (CROP[3] - CROP[1]) / (CROP[2] - CROP[0]), FEET_AT = (134 - CROP[1]) / (CROP[3] - CROP[1]);
  const floor = tall ? room.y + room.h - pad * 0.4 : floorW;
  const ph = Math.floor(Math.min((floor - room.y) / FEET_AT, room.w * 0.6 * aspect, 900)), pw = Math.floor(ph / aspect), u = ph / (CROP[3] - CROP[1]);
  const hx = room.x + room.w * 0.5 - pw / 2, hy = floor - ph * FEET_AT;
  const bodyL = hx + (20 - CROP[0]) * u, bodyR = hx + (80 - CROP[0]) * u;
  E.room.style.setProperty('--floor', Math.round(floor - ph * 0.05) + 'px');
  // the window on her left, and at 6+ the day card under it and the bag on the floor
  const side = bodyL - room.x - 2 * pad, six = R.level === 6;
  const wa = tall ? 1.3 : 1.1, winW = Math.floor(Math.max(90, Math.min(side, room.w * 0.34, ((floor - room.y) * (six ? 0.46 : 0.6)) / wa))), winH = Math.floor(winW * wa);
  const win = { x: room.x + pad + (side - winW) / 2, y: room.y + pad * 1.4, w: winW, h: winH };
  const day = { x: win.x, y: win.y + win.h + pad, w: winW, h: Math.floor(winW * 0.48) };
  const bs = Math.floor(Math.max(90, Math.min(side * 0.95, (floor - room.y) * 0.3, floor - (day.y + day.h) - pad * 0.5 - 20, 170)));
  const bag = { x: room.x + pad + (side - bs) / 2, y: floor - bs * 0.96, w: bs, h: bs };
  const right = room.x + room.w - bodyR - 2 * pad;
  const dw = Math.floor(Math.max(70, Math.min(right, room.w * 0.22, (floor - room.y) * 0.4))), dh = Math.floor(Math.min((floor - room.y) * 0.8, dw * 2));
  const door = { x: bodyR + pad + (right - dw) / 2, y: floor - dh, w: dw, h: dh };
  G.L = { W, H, tall, pad, cell, spots, ward, room, her: { x: hx, y: hy, w: pw, h: ph }, floor, win, day, bag, door };
  Object.assign(E.window.style, { left: win.x + 'px', top: win.y + 'px' });
  E.day.hidden = !six;
  Object.assign(E.day.style, { left: day.x + 'px', top: day.y + 'px' });
  E.bag.hidden = !six;
  Object.assign(E.bag.style, { left: bag.x + 'px', top: bag.y + 'px', width: bag.w + 'px', height: bag.h + 'px' });
  Object.assign(E.door.style, { left: door.x + 'px', top: door.y + 'px', width: door.w + 'px', height: door.h + 'px' });
  G.winKey = G.dayKey = G.herKey = '';
  drawRoom(performance.now());
  E.items.forEach((it) => placeItem(it));
  if (G.walk) { E.walk.hidden = false; renderWalk(performance.now()); }
  stamp();
}
// Her, in the room, in what she has on.
function drawHerNow() {
  const L = G.L, key = JSON.stringify(G.pick) + G.R.worn.join() + L.her.w + 'x' + L.her.h;
  if (G.herKey === key) return;
  G.herKey = key;
  const c = fitCanvas(E.her, L.her.w, L.her.h), s = L.her.h / (CROP[3] - CROP[1]);
  c.clearRect(0, 0, L.her.w, L.her.h);
  c.save();
  c.scale(s, s);
  c.translate(-CROP[0], -CROP[1]);
  try { drawHer(c, G.pick, G.R.worn, 1.8 / s); } catch (e) { /* as far as it went */ }
  c.restore();
  E.her.style.translate = `${L.her.x}px ${L.her.y}px`;
}
function drawRoom(now) {
  if (!G.L) return;
  drawHerNow();
  const L = G.L, t = now / 1000, still = REDUCED;
  // the window, its weather moving
  const ww = L.win.w, wh = L.win.h, c = fitCanvas(E.window, ww, wh), lw = Math.max(2.5, ww * 0.012), f = Math.round(ww * 0.07);
  c.clearRect(0, 0, ww, wh);
  c.save();
  const frame = new Path2D();
  const fi = f / 2 + lw * 1.2;
  rr(frame, fi, fi, ww - 2 * fi, wh - 2 * fi - f * 0.3, [ww * 0.42, ww * 0.42, 10, 10]);
  c.save();
  c.clip(frame);
  const vw = ww, vh = wh - f * 0.4;
  drawWorld(c, vw, vh, G.R.now, t, { gy: vh * 0.76, tree: [vw * (G.R.level >= 5 ? 0.56 : 0.66), vh * 0.5], sun: [vw * 0.28, vh * 0.3, vw * 0.1], still, lw: lw * 0.8 });
  drawWeather(c, vw, vh, G.R.now, t, { gy: vh * 0.76, still });
  if (G.R.level >= 5) drawThermo(c, vw * 0.76, vh * 0.28, vw * 0.18, vh * 0.5, WEATHER[G.R.now].temp, lw * 0.8);
  c.restore();
  // the frame: wood round it, panes, a sill, curtains
  c.lineJoin = 'round';
  c.strokeStyle = OUT;
  c.lineWidth = f + lw * 2;
  c.stroke(frame);
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = f;
  c.stroke(frame);
  c.beginPath();
  c.moveTo(ww / 2, lw + f * 0.3);
  c.lineTo(ww / 2, wh - f);
  c.moveTo(lw + f * 0.3, wh * 0.5);
  c.lineTo(ww - lw - f * 0.3, wh * 0.5);
  c.strokeStyle = OUT;
  c.lineWidth = f * 0.45 + lw * 2;
  c.stroke();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = f * 0.45;
  c.stroke();
  const sill = new Path2D();
  rr(sill, lw, wh - f * 1.1 - lw, ww - 2 * lw, f * 1.1, 6);
  inked(c, sill, '#FFFFFF', lw);
  c.restore();
  // the day card: now, then later
  if (G.R.later) {
    const key = G.R.now + G.R.later + L.day.w;
    if (G.dayKey !== key) {
      G.dayKey = key;
      const dw = L.day.w, dh = L.day.h, d = fitCanvas(E.day, dw, dh), pw = dw * 0.38, py = dh * 0.12, ph = dh * 0.76;
      d.clearRect(0, 0, dw, dh);
      [[dw * 0.05, G.R.now], [dw * 0.57, G.R.later]].forEach(([px, w]) => {
        const p = new Path2D();
        rr(p, px, py, pw, ph, 10);
        const g = d.createLinearGradient(0, py, 0, py + ph);
        g.addColorStop(0, SKY[w][0]);
        g.addColorStop(1, SKY[w][1]);
        inked(d, p, g, lw * 0.8);
        d.save();
        d.clip(p);
        drawSymbol(d, px + pw / 2, py + ph * 0.48, Math.min(pw, ph) * 0.95, w, lw * 0.7);
        d.restore();
      });
      const ax = dw * 0.45, ay = dh / 2, as = dw * 0.06;
      const arrow = new Path2D();
      arrow.moveTo(ax - as, ay - as * 0.45); arrow.lineTo(ax + as * 0.2, ay - as * 0.45); arrow.lineTo(ax + as * 0.2, ay - as); arrow.lineTo(ax + as * 1.3, ay);
      arrow.lineTo(ax + as * 0.2, ay + as); arrow.lineTo(ax + as * 0.2, ay + as * 0.45); arrow.lineTo(ax - as, ay + as * 0.45); arrow.closePath();
      inked(d, arrow, '#FFD447', lw * 0.8);
    }
  }
}
// The animation loop: the window's weather while she dresses, and the walk.
function loop() {
  if (!G || G.raf || E.screen.hidden) return;
  G.raf = requestAnimationFrame(frame);
}
function frame(now) {
  G.raf = 0;
  if (!G || E.screen.hidden) return;
  if (G.walk) renderWalk(now);
  else if (now - G.lastWin > 45) { G.lastWin = now; drawRoom(now); }
  if (G.walk || !REDUCED) loop();
}
// Where an item sits: on its spot in the wardrobe, peeking out of the bag, or (on her) out of sight.
function placeItem(it) {
  const R = G.R, L = G.L, id = it.id;
  if (!L) return;
  const worn = R.worn.includes(id), inBag = R.bag.includes(id);
  it.el.hidden = worn;
  it.el.classList.toggle('in-bag', inBag);
  let S, x, y;
  if (inBag) {
    const k = R.bag.indexOf(id), m = R.bag.length;
    S = Math.round(Math.max(56, L.bag.w * 0.5));
    x = L.bag.x + L.bag.w / 2 + (m > 1 ? (k / (m - 1) - 0.5) * Math.min(L.bag.w * 0.6, (m - 1) * S * 0.62) : 0);
    y = L.bag.y + L.bag.h * 0.08 - (k % 2) * S * 0.1;
  } else {
    const p = L.spots[R.offer.indexOf(id)];
    S = Math.round(L.cell * 0.9);
    x = p.x;
    y = p.y;
  }
  const key = S + '|' + JSON.stringify(G.pick.colors);
  if (it.painted !== key) { drawIcon(it.cv, id, S, slotsOf(G.pick)); it.painted = key; }
  Object.assign(it, { x, y, S });
  it.el.style.translate = `${Math.round(x - S / 2)}px ${Math.round(y - S / 2)}px`;
}

/* ---------- dressing her: tap to put on or take off, or drag ---------- */
const stagePt = (e) => { const b = E.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
const inside = (p, r, slack = 0) => p.x > r.x - slack && p.x < r.x + r.w + slack && p.y > r.y - slack && p.y < r.y + r.h + slack;
// The thing under a finger: in the wardrobe or the bag (a near miss counts), or on her.
function thingAt(p) {
  const R = G.R, L = G.L;
  let best = null, bd = Infinity;
  E.items.forEach((it, id) => {
    if (R.worn.includes(id)) return;
    const d = Math.max(Math.abs(p.x - it.x), Math.abs(p.y - it.y));
    if (d < it.S * 0.56 && d < bd) { bd = d; best = { id, from: R.bag.includes(id) ? 'bag' : 'ward' }; }
  });
  if (best) return best;
  const h = L.her;
  if (!inside(p, h)) return null;
  const s = h.h / (CROP[3] - CROP[1]), ux = (p.x - h.x) / s + CROP[0], uy = (p.y - h.y) / s + CROP[1];
  let pickId = null, area = Infinity;
  R.worn.forEach((id) => {
    const a = WART[id], b = a && (ICON_CROP[id] || artBounds([a]));
    if (!b) return;
    const sl = 4;
    if (ux > b[0] - sl && ux < b[2] + sl && uy > b[1] - sl && uy < b[3] + sl) { const ar = (b[2] - b[0]) * (b[3] - b[1]); if (ar < area) { area = ar; pickId = id; } }
  });
  return pickId ? { id: pickId, from: 'her' } : { id: null, from: 'her' };
}
function down(e) {
  if (!G || G.walk || (e.pointerType === 'mouse' && e.button !== 0) || G.R.phase !== 'dress') return;
  if (e.target.closest && e.target.closest('button, .ww-window, .ww-day')) return;
  if (G.press && e.isPrimary) endPress(null);  // a new touch: the old one's lift got lost
  if (G.press) return;
  const p = stagePt(e), hit = thingAt(p);
  poke();
  if (!hit) { if (G.R.level === 6 && inside(p, G.L.bag, 6)) { sfx.pick(5); say(WORDS.bag); } return; }
  if (!hit.id) { twirl(); sfx.pick(3); return; }
  e.preventDefault();
  try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  G.press = { id: hit.id, from: hit.from, pid: e.pointerId, sx: p.x, sy: p.y, moved: false, fly: null };
}
function move(e) {
  const P = G && G.press;
  if (!P || P.pid !== e.pointerId) return;
  const p = stagePt(e);
  if (!P.moved && Math.hypot(p.x - P.sx, p.y - P.sy) > 10) {
    P.moved = true;
    const it = E.items.get(P.id), S = Math.round(Math.max(80, G.L.cell)), fly = document.createElement('canvas');
    fly.className = 'ww-fly';
    drawIcon(fly, P.id, S, slotsOf(G.pick));
    E.stage.append(fly);
    P.fly = fly;
    P.S = S;
    if (P.from === 'her') { G.R.worn = G.R.worn.filter((x) => x !== P.id); G.herKey = ''; drawHerNow(); P.was = 'her'; }
    else it.el.style.opacity = '0';
    sfx.lift();
  }
  if (P.moved) {
    P.fly.style.translate = `${Math.round(p.x - P.S / 2)}px ${Math.round(p.y - P.S * 0.6)}px`;
    if (G.R.level === 6) E.bag.classList.toggle('hot', inside(p, G.L.bag, 20));
  }
}
function up(e) {
  const P = G && G.press;
  if (!P || P.pid !== e.pointerId) return;
  endPress(e.type === 'pointerup' ? stagePt(e) : null);
}
// Let go: a tap puts it on (or takes it off her); a drag puts it where it's dropped. No point: put back as it was.
function endPress(p) {
  const P = G.press;
  G.press = null;
  E.bag.classList.remove('hot');
  const it = E.items.get(P.id);
  if (P.fly) { P.fly.width = P.fly.height = 0; P.fly.remove(); }
  if (it) it.el.style.opacity = '';
  if (!p) {
    if (P.was === 'her' && !G.R.worn.includes(P.id) && !G.R.worn.some((x) => ITEMS[x].slot === ITEMS[P.id].slot)) { G.R.worn.push(P.id); G.herKey = ''; drawHerNow(); }
    return;
  }
  if (!P.moved) {
    if (P.from === 'her') takeOff(P.id);
    else wear(P.id, it ? [it.x, it.y] : null);
    return;
  }
  const L = G.L, onHer = inside(p, L.her, L.her.w * 0.12), onBag = G.R.level === 6 && inside(p, L.bag, 20);
  if (onBag) pack(P.id, p);
  else if (onHer) wear(P.id, [p.x, p.y]);
  else if (P.from === 'her' || P.from === 'bag') toWardrobe(P.id, [p.x, p.y]);
  else { sfx.drop(); placeItem(it); }
}
// A copy of the thing flies from one place to another.
function flyFrom(id, from, to, S0, S1, then) {
  const S = Math.round(Math.max(S0, S1)), f = document.createElement('canvas');
  f.className = 'ww-fly';
  drawIcon(f, id, S, slotsOf(G.pick));
  E.stage.append(f);
  const at = ([x, y], s) => ({ translate: `${Math.round(x - S / 2)}px ${Math.round(y - S / 2)}px`, scale: String(s) });
  f.style.translate = at(to, 1).translate;
  const a = anim(f, [{ ...at(from, S0 / S), opacity: 1 }, { ...at(to, S1 / S), opacity: 0.9 }], { duration: 300, easing: 'cubic-bezier(.3,.7,.4,1)' });
  const gone = () => { f.width = f.height = 0; f.remove(); if (then) then(); };
  if (a) a.addEventListener('finish', gone); else gone();
  later(400, () => { if (f.isConnected) gone(); });
}
const slotPoint = (id) => {
  const L = G.L, s = L.her.h / (CROP[3] - CROP[1]), b = artBounds([WART[id]]), cx = ICON_CROP[id] ? (ICON_CROP[id][0] + ICON_CROP[id][2]) / 2 : (b[0] + b[2]) / 2;
  return [L.her.x + (cx - CROP[0]) * s, L.her.y + ((b[1] + b[3]) / 2 - CROP[1]) * s];
};
function wear(id, from) {
  const R = G.R;
  if (!isItem(id) || R.phase !== 'dress') return;
  taught = true;
  hideHand();
  const had = R.worn.find((x) => ITEMS[x].slot === ITEMS[id].slot && x !== id);
  R.worn = R.worn.filter((x) => x !== id && x !== had);
  R.bag = R.bag.filter((x) => x !== id);
  R.worn.push(id);
  R.glow = R.glow.filter((x) => x !== id);
  E.items.get(id).el.classList.remove('glow');
  save();
  const it = E.items.get(id);
  placeItem(it);
  if (from) flyFrom(id, from, slotPoint(id), it.S || 80, G.L.her.h * 0.2, null);
  if (had) { const h = E.items.get(had); placeItem(h); flyFrom(had, slotPoint(had), [h.x, h.y], 60, h.S, null); }
  later(from ? 200 : 0, () => { G.herKey = ''; drawHerNow(); twirl(); });
  sfx.swish();
  say(ITEMS[id].name);
  stamp();
  armHint();
}
function takeOff(id) {
  if (!G.R.worn.includes(id)) return;
  toWardrobe(id, slotPoint(id));
}
function toWardrobe(id, from) {
  const R = G.R;
  R.worn = R.worn.filter((x) => x !== id);
  R.bag = R.bag.filter((x) => x !== id);
  save();
  const it = E.items.get(id);
  placeItem(it);
  E.items.forEach((x) => { if (R.bag.includes(x.id)) placeItem(x); });
  G.herKey = '';
  drawHerNow();
  if (from) flyFrom(id, from, [it.x, it.y], 70, it.S, null);
  sfx.drop();
  stamp();
  armHint();
}
function pack(id, p) {
  const R = G.R;
  taught = true;
  R.worn = R.worn.filter((x) => x !== id);
  R.bag = R.bag.filter((x) => x !== id);
  R.bag.push(id);
  R.glow = R.glow.filter((x) => x !== id);
  E.items.get(id).el.classList.remove('glow');
  save();
  G.herKey = '';
  drawHerNow();
  E.items.forEach((x) => { if (R.bag.includes(x.id)) placeItem(x); });
  const it = E.items.get(id);
  flyFrom(id, [p.x, p.y], [it.x, it.y], 80, it.S, null);
  anim(E.bag.querySelector('.fr'), [{ transform: 'none' }, { transform: 'scale(1.06, .94)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  sfx.wwPack();
  say(ITEMS[id].name);
  stamp();
  armHint();
}
// She bounces in her new clothes.
function twirl() {
  anim(E.her, [{ transform: 'none' }, { transform: 'scale(1.04, .97)', offset: 0.3 }, { transform: 'translateY(-2%) scale(.98, 1.03)', offset: 0.6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
}
function tapWindow() {
  if (!G || G.walk) return;
  poke();
  anim(E.window, [{ transform: 'none' }, { transform: 'scale(1.04) rotate(-1.5deg)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
  sfx.pick(4);
  const w = G.R.now;
  say(G.R.level >= 5 ? { en: `${WORDS.weather[w].en} ${WORDS.temp[WEATHER[w].temp].en}`, pt: `${WORDS.weather[w].pt} ${WORDS.temp[WEATHER[w].temp].pt}` } : WORDS.weather[w]);
}
function tapDay() {
  if (!G || G.walk || !G.R.later) return;
  poke();
  anim(E.day, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  sfx.pick(6);
  say(WORDS.plan[G.R.now + '>' + G.R.later] || WORDS.weather[G.R.later]);
}
// After a walk that came home: the thing she needs (and the bag, if it goes in there) glow.
function glowMissing() {
  G.R.glow.forEach((id) => {
    const it = E.items.get(id);
    if (!it) return;
    it.el.classList.remove('glow');
    void it.el.offsetWidth;
    it.el.classList.add('glow');
    if (G.R.pack.includes(id)) { E.bag.classList.remove('glow'); void E.bag.offsetWidth; E.bag.classList.add('glow'); }
  });
  later(3600, () => { E.items.forEach((it) => it.el.classList.remove('glow')); E.bag.classList.remove('glow'); });
}

/* ---------- the walk ----------
   Out of the door and along the path, the weather happening all round her. Each step of it is a stretch of time;
   everything on screen is worked out from where in which step it is, so it lays out again on a turn of the iPad. */
const X_HOME = 0.17, X_MID = 0.48, X_FAR = 0.66;
function goOut() {
  if (!G || G.walk || G.R.phase !== 'dress' || G.press) return;
  poke();
  hideHand();
  hush();
  const R = G.R, plan = planWalk(R), steps = [], w1 = R.now, w2 = R.later;
  steps.push({ k: 'out', ms: 650, x: X_HOME, w: w1, worn: plan.worn1 });
  steps.push({ k: 'go', ms: 2900, x0: X_HOME, x1: X_MID, w: w1, worn: plan.worn1 });
  const home = (x, w, worn) => { steps.push({ k: 'home', ms: 2500, x0: x, x1: X_HOME, w, worn }); steps.push({ k: 'in', ms: 550, x: X_HOME, w, worn }); };
  if (plan.part === 1) {
    steps.push({ k: 'fx', ms: 3200, x: X_MID, w: w1, worn: plan.worn1, fx: plan.fx, item: plan.item, kind: plan.kind });
    home(X_MID, w1, gone(plan.worn1, plan));
  } else {
    steps.push({ k: 'show', ms: 2300, x: X_MID, w: w1, worn: plan.worn1 });
    if (w2) {
      steps.push({ k: 'change', ms: 2800, x: X_MID, w0: w1, w: w2, worn: plan.worn1, worn2: plan.worn2 });
      steps.push({ k: 'go', ms: 1900, x0: X_MID, x1: X_FAR, w: w2, worn: plan.worn2 });
      if (plan.part === 2) {
        steps.push({ k: 'fx', ms: 3200, x: X_FAR, w: w2, worn: plan.worn2, fx: plan.fx, item: plan.item, kind: plan.kind });
        home(X_FAR, w2, gone(plan.worn2, plan));
      } else steps.push({ k: 'show', ms: 2300, x: X_FAR, w: w2, worn: plan.worn2 });
    }
  }
  if (plan.ok) steps.push({ k: 'party', ms: Infinity, x: w2 ? X_FAR : X_MID, w: w2 || w1, worn: plan.worn2 || plan.worn1 });
  // what it means is settled now; the walk only shows it
  if (plan.ok) { R.phase = 'done'; E.done.won(); store.set('days', Math.min(1e6, (+store.get('days', 0) || 0) + 1)); }
  else {
    if (plan.kind === 'wrong') { R.worn = R.worn.filter((x) => x !== plan.item); R.bag = R.bag.filter((x) => x !== plan.item); }
    R.glow = plan.kind === 'missing' ? [plan.item] : [];
  }
  save();
  G.walk = { t0: performance.now(), steps, i: -1, plan, final: false, prints: [] };
  E.walk.hidden = false;
  E.walk.classList.add('on');
  anim(E.door, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 250 });
  sfx.wwDoor();
  stamp();
  E.stage.dataset.outcome = plan.ok ? 'ok' : `${plan.kind}:${plan.item}`;
  loop();
}
// What she still has on, coming home: a hat or an umbrella the wind took is gone.
const gone = (worn, plan) => (plan.fx === 'blowAway' || plan.fx === 'insideOut' ? worn.filter((x) => x !== plan.item) : worn);
function stepAt(now) {
  const Wk = G.walk;
  let t = now - Wk.t0;
  for (let i = 0; i < Wk.steps.length; i++) {
    const s = Wk.steps[i];
    if (t < s.ms) return { i, s, p: t / s.ms, ms: t };
    t -= s.ms;
  }
  const i = Wk.steps.length - 1;
  return { i, s: Wk.steps[i], p: 1, ms: Wk.steps[i].ms, end: true };
}
const doneWords = (R) => (R.later ? WORDS.done.day : WORDS.done[R.now === 'wind' && !R.worn.includes('kite') ? 'windy' : R.now]);
function enterStep(s) {
  const R = G.R;
  if (s.k === 'out') say(WORDS.go);
  else if (s.k === 'fx') { say(WORDS.fx[s.fx] || WORDS.fx.hot); fxSound(s.fx); }
  else if (s.k === 'home') { later(600, () => say(WORDS.home)); }
  else if (s.k === 'change') { sfx.magic(); say(WORDS.change[s.w]); }
  else if (s.k === 'show') showSound(s.w);
  else if (s.k === 'party') celebrate(doneWords(R), true);
}
function fxSound(fx) {
  if (/^cold|snow/.test(fx)) sfx.wwBrr();
  else if (/^hot|bright/.test(fx)) sfx.wwPhew();
  else if (fx === 'blowAway' || fx === 'insideOut' || fx === 'leaf') sfx.wwGust();
  else if (fx === 'flop') sfx.wwFlop();
  else later(400, () => sfx.wwSplash(0));
}
function showSound(w) {
  if (w === 'rain') later(900, () => sfx.wwSplash(1));
  else if (w === 'wind') sfx.wwGust();
  else if (w === 'snow' || w === 'frost') sfx.wwTwinkle();
  else sfx.wwTwinkle();
}
function celebrate(words, fresh) {
  G.walk.final = true;
  E.walk.classList.add('on');
  if (fresh) {
    sfx.fanfare();
    confetti(['#FFD447', '#4BA6E6', '#EF3E5C', '#57C15A', ...SPARKS]);
    const L = G.L, b = E.stage.getBoundingClientRect(), s = G.walk.steps[G.walk.steps.length - 1];
    sparkle(b.left + s.x * L.W, b.top + L.H * 0.5, SPARKS, 12, L.H * 0.2);
    later(400, () => say(words));
  }
  E.done.show(words, fresh);
  stamp();
}
// A round finished before (back to the game, a reload, a turn): straight to the end of the walk.
function showFinal() {
  const R = G.R, plan = planWalk(R), w = R.later || R.now, worn = plan.worn2 || plan.worn1;
  G.walk = { t0: performance.now(), steps: [{ k: 'party', ms: Infinity, x: R.later ? X_FAR : X_MID, w, worn }], i: 0, plan, final: true, prints: [] };
  E.walk.hidden = false;
  E.walk.classList.add('on');
  E.done.show(doneWords(R), false);
  stamp();
  loop();
}
// Back in the room after a walk that came home.
function backHome() {
  G.walk = null;
  E.walk.hidden = true;
  E.walk.classList.remove('on');
  G.herKey = '';
  E.items.forEach((it) => placeItem(it));
  drawRoom(performance.now());
  stamp();
  glowMissing();
  armHint();
}
function renderWalk(now) {
  const Wk = G.walk, L = G.L;
  if (!Wk || !L) return;
  const st = stepAt(now), s = st.s;
  if (st.i !== Wk.i) { for (let i = Math.max(0, Wk.i + 1); i <= st.i; i++) enterStep(Wk.steps[i]); Wk.i = st.i; }
  if (st.end && s.k === 'in') { backHome(); return; }
  const W = L.W, H = L.H, c = fitCanvas(E.walk, W, H), t = now / 1000, still = REDUCED, k = Math.min(W, H), lw = Math.max(2.5, k * 0.0045);
  c.clearRect(0, 0, W, H);
  // fading in from the room, and back
  const fade = s.k === 'out' ? st.p : s.k === 'in' ? 1 - st.p : 1;
  E.walk.style.opacity = String(Math.max(0, Math.min(1, fade)));
  const gy = H * 0.8, ph = Math.min(H * 0.55, W * 0.5 * 1.26), pw = (ph * (CROP[2] - CROP[0])) / (CROP[3] - CROP[1]), u = ph / (CROP[3] - CROP[1]);
  // where she is, and which way she's going
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
  const x = (s.x0 !== undefined ? s.x0 + (s.x1 - s.x0) * ease(st.p) : s.x) * W, walking = s.k === 'go' || s.k === 'home', left = s.k === 'home';
  const w = s.k === 'change' && st.p < 0.5 ? s.w0 : s.w, mix = s.k === 'change' ? Math.min(1, Math.max(0, (st.p - 0.15) / 0.5)) : 1;
  const world = (wk) => ({ gy, tree: [W * 0.84, Math.min(H * 0.5, W * 0.62)], sun: [W * 0.78, H * 0.16, k * 0.07], house: Math.max(60, W * 0.12),
    puddle: wk === 'rain' ? [W * X_MID, Math.max(pw * 0.36, k * 0.1), gy + (H - gy) * 0.3 + ph * 0.01] : null, still, lw });
  if (s.k === 'change') {
    // one weather fading into the next: the new one drawn whole on a canvas of its own, then laid over the old
    drawWorld(c, W, H, s.w0, t, world(s.w0));
    const off = G.off || (G.off = document.createElement('canvas')), o = fitCanvas(off, W, H);
    o.clearRect(0, 0, W, H);
    drawWorld(o, W, H, s.w, t, world(s.w));
    c.globalAlpha = mix;
    c.drawImage(off, 0, 0, W, H);
    c.globalAlpha = 1;
  }
  else drawWorld(c, W, H, s.w, t, world(s.w));
  // footprints in the snow
  if ((w === 'snow') && walking && !left) { const fx = Math.round(x / (pw * 0.18)); if (!Wk.prints.includes(fx)) Wk.prints.push(fx); }
  if (w === 'snow') { c.fillStyle = 'rgba(150,170,200,.55)'; Wk.prints.forEach((f, i) => { c.beginPath(); c.ellipse(f * pw * 0.18, gy + (H - gy) * (i % 2 ? 0.16 : 0.24), pw * 0.04, pw * 0.018, 0, 0, Math.PI * 2); c.fill(); }); }
  // her, with a step's bob and lean
  let worn = s.worn, skip = [], swap = {}, dy = 0, dx = 0, tilt = 0, sx = left ? -1 : 1, sy = 1;
  if (s.k === 'change' && st.p >= 0.5) worn = s.worn2;
  if (walking && !still) { const ph2 = (st.ms / 1000) * 7; dy = -Math.abs(Math.sin(ph2)) * ph * 0.025; tilt = Math.sin(ph2) * 0.035; }
  else if (!still && s.k !== 'fx') dy = -Math.abs(Math.sin(t * 2.2)) * ph * 0.008;
  const fx = s.k === 'fx' ? s.fx : null, fp = s.k === 'fx' ? st.p : 0;
  const kiteUp = w === 'wind' && worn.includes('kite') && s.k !== 'out' && !(s.k === 'go' && st.p < 0.3);
  if (kiteUp) skip.push('kite');
  if (fx === 'blowAway' || fx === 'soggy') skip.push(s.item);
  if (fx === 'flop') skip.push('kite');
  if (fx === 'insideOut') { if (fp > 0.55) skip.push('umbrella'); else if (fp > 0.22) swap.umbrella = 'umbrella-out'; }
  if (s.k === 'show' && w === 'rain') { const q = Math.min(1, Math.max(0, (st.p - 0.15) / 0.45)); dy -= Math.sin(q * Math.PI) * ph * 0.16; if (q >= 1 && st.p < 0.62) sy = 0.94; }
  if (s.k === 'change') { const q = Math.abs(st.p - 0.5); if (q < 0.12) sx = Math.max(0.05, q / 0.12); }
  if (fx && /^cold/.test(fx) && !still) dx = Math.sin(t * 55) * ph * 0.006;
  if (fx === 'hot' && !still) { sy = 1 - 0.03 * Math.sin(fp * Math.PI); }
  const spr = sprite(G.pick, worn, Math.round(ph), skip, swap);
  const footX = x + dx, footY = gy + (H - gy) * 0.3;
  // the umbrella keeps the rain off her
  const shield = worn.includes('umbrella') && !skip.includes('umbrella') && !swap.umbrella
    ? { x0: footX + Math.min((20 - 50) * sx, (96 - 50) * sx) * u, x1: footX + Math.max((20 - 50) * sx, (96 - 50) * sx) * u, y: footY + dy + (1 - 133) * u, rim: footY + dy + (24 - 133) * u } : null;
  c.save();
  c.translate(footX, footY + dy);
  c.rotate(tilt);
  c.scale(sx, sy);
  c.drawImage(spr, -(50 - CROP[0]) * u, -(133 - CROP[1]) * u, pw, ph);
  // and what's happening to her, in her own units
  c.translate(-50 * u, -133 * u);
  c.scale(u, u);
  const slots = slotsOf(G.pick);
  if (G.R.later) drawBag(c, s.k === 'change' ? st.p : 0);
  if (s.k === 'change') drawSwap(c, s, st.p, slots);
  if (fx) drawFx(c, fx, fp, t, s.item, slots, s.kind);
  if (kiteUp) drawKiteUp(c, s, st, t, slots, footX, footY + dy, u, sx, W, H);
  if (s.k === 'show' || s.k === 'party') drawShow(c, w, s.k === 'show' ? st.p : 1, t, slots, worn);
  c.restore();
  drawWeather(c, W, H, w, t, { gy, still, shield });
  // a splash as she lands in the puddle
  if (s.k === 'show' && w === 'rain' && st.p > 0.58 && st.p < 0.95) splash(c, footX, footY, ph, (st.p - 0.58) / 0.37, worn.includes('wellies') ? 1 : 0.6);
  if (fx === 'wetFeet' && fp > 0.1 && fp < 0.6) splash(c, footX, footY, ph, (fp - 0.1) / 0.5, 0.6);
}
// Drops flying up and out of a puddle, from round her feet.
function splash(c, x, y, ph, q, big) {
  c.fillStyle = '#8EC5F0';
  c.strokeStyle = OUT;
  c.lineWidth = Math.max(1.5, ph * 0.005);
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1, a = Math.PI * (0.55 - side * (0.12 + 0.3 * hash(i, 2))), v = ph * (0.22 + 0.14 * hash(i, 3)) * big;
    const x0 = x + side * ph * (0.05 + 0.06 * hash(i, 4)), dx = Math.cos(a) * v * q * 1.2, dy = -Math.sin(a) * v * q * 1.4 + v * 1.4 * q * q;
    const r = ph * 0.014 * (1 - q * 0.5);
    c.beginPath();
    c.arc(x0 + dx, y + dy, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
}
// The little bag she carries at 6+, on her arm; it opens as the weather changes.
function drawBag(c, p) {
  const open = p > 0.15 && p < 0.85;
  c.save();
  c.translate(22, 92);
  const body = new Path2D();
  rr(body, -7, 0, 14, 15, 3);
  inked(c, body, '#FF8A65', 1.2);
  const flap = new Path2D();
  if (open) { flap.moveTo(-7, 1); flap.lineTo(7, 1); flap.lineTo(9, -6); flap.lineTo(-5, -6); flap.closePath(); }
  else { rr(flap, -7, 0, 14, 6, [3, 3, 2, 2]); }
  inked(c, flap, '#B9453A', 1.2);
  c.strokeStyle = OUT;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-4, 0);
  c.quadraticCurveTo(0, -12, 8, -11);
  c.stroke();
  c.restore();
}
// As the weather changes: the bag's things come out onto her, and what did its job goes in.
function drawSwap(c, s, p, slots) {
  const out = s.worn2.filter((x) => !s.worn.includes(x)), into = s.worn.filter((x) => !s.worn2.includes(x));
  const one = (id, q, toBag) => {
    const a = artFor(id === 'mittens' ? 'icon-mittens' : id, slots);
    if (!a || q <= 0 || q >= 1) return;
    const b = ICON_CROP[id] || artBounds([a]), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, bag = [22, 92];
    const from = toBag ? [cx, cy] : bag, to = toBag ? bag : [cx, cy], e = q;
    const x = from[0] + (to[0] - from[0]) * e, y = from[1] + (to[1] - from[1]) * e - Math.sin(e * Math.PI) * 30, sc = toBag ? 1 - 0.7 * e : 0.3 + 0.7 * e;
    c.save();
    c.translate(x, y);
    c.scale(sc, sc);
    c.translate(-cx, -cy);
    drawArt(c, a, a, null, 1.2);
    c.restore();
  };
  into.forEach((id, i) => one(id, (p - 0.22 - i * 0.05) / 0.25, true));
  out.forEach((id, i) => one(id, (p - 0.55 - i * 0.05) / 0.25, false));
}
// The kite on the wind, up on its string from her hand. Worked out on the screen (so it stays on it), then drawn in
// her units like everything else round her.
function drawKiteUp(c, s, st, t, slots, fx, fy, u, sx, W, H) {
  const q = s.k === 'go' ? Math.min(1, (st.p - 0.3) / 0.7) : 1, hand = [70, 81], a = artFor('kite', slots);
  if (!a) return;
  const hx = fx + (hand[0] - 50) * u * sx, hy = fy + (hand[1] - 133) * u;
  const px = Math.min(W * 0.93, hx + W * 0.22 * q + Math.sin(t * 1.3) * W * 0.015), py = hy - (hy - H * 0.17) * q + Math.sin(t * 2.1) * H * 0.01;
  const sky = [50 + (px - fx) / u / sx, 133 + (py - fy) / u];
  c.strokeStyle = '#6A7489';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(hand[0], hand[1]);
  c.quadraticCurveTo((hand[0] + sky[0]) / 2 + 10, (hand[1] + sky[1]) / 2 + 20, sky[0], sky[1] + 24);
  c.stroke();
  c.save();
  c.translate(sky[0], sky[1]);
  c.rotate(Math.sin(t * 2.4) * 0.18);
  c.scale(1.5, 1.5);
  c.translate(-84, -47);
  c.beginPath();
  c.rect(72, 30, 26, 52);
  c.clip();
  drawArt(c, a, a, null, 0.9);
  c.restore();
}
// The weather's good moment: a butterfly in the sun, a caught snowflake, frosty breath.
function drawShow(c, w, p, t, slots, worn) {
  if (w === 'sun') {
    const a = t * 1.6, bx = 50 + Math.cos(a) * 34, by = 40 + Math.sin(a * 1.3) * 18, f = Math.abs(Math.sin(t * 14));
    c.save();
    c.translate(bx, by);
    [-1, 1].forEach((d) => { const wing = new Path2D(); wing.ellipse(d * 3 * f, -1, 3.4 * f + 0.6, 4.2, d * 0.4, 0, Math.PI * 2); inked(c, wing, '#FF8FB8', 0.7); });
    const body = new Path2D();
    body.ellipse(0, 0, 0.9, 3, 0, 0, Math.PI * 2);
    inked(c, body, OUT, 0.4);
    c.restore();
  } else if (w === 'frost' || w === 'snow') {
    // breath on the cold air
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.6 + i / 3) % 1;
      c.fillStyle = `rgba(255,255,255,${0.75 * (1 - q)})`;
      c.beginPath();
      c.arc(MOUTH[0] + 4 + q * 16, MOUTH[1] - q * 8, 2 + q * 4, 0, Math.PI * 2);
      c.fill();
    }
    if (w === 'snow' && p > 0.3) {
      c.strokeStyle = '#7FA7D9';
      c.lineWidth = 0.8;
      snowflake(c, HANDS[1][0] + 2, HANDS[1][1] - 6 + Math.sin(t * 3) * 0.6, 3);
    }
  } else if (w === 'wind' && worn.includes('scarf')) {
    // the scarf's end flutters
    c.save();
    c.translate(57, 60);
    c.rotate(-0.9 + Math.sin(t * 8) * 0.15);
    const end = new Path2D();
    rr(end, 0, -2.6, 16, 5.2, 2);
    inked(c, end, '#E5484D', 0.9);
    c.fillStyle = '#FFFFFF';
    c.fillRect(5, -2.4, 2, 4.8);
    c.fillRect(10, -2.4, 2, 4.8);
    c.restore();
  }
}
// The funny thing, drawn over her in her units. p is how far into it (0 to 1).
function drawFx(c, fx, p, t, item, slots, kind) {
  const drop = (x, y, r, fill) => { const d = new Path2D(); d.moveTo(x, y - r * 1.6); d.quadraticCurveTo(x + r, y - r * 0.2, x, y + r); d.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); inked(c, d, fill, 0.7); };
  const lines = (pts, col, w = 1.1) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); pts.forEach(([x0, y0, x1, y1]) => { c.moveTo(x0, y0); c.lineTo(x1, y1); }); c.stroke(); };
  const shiver = (cx, cy, r) => {
    c.strokeStyle = '#4BA6E6';
    c.lineWidth = 1.7;
    c.lineCap = 'round';
    [-1, 1].forEach((d) => [0, 1, 2].forEach((k) => { c.beginPath(); c.arc(cx, cy, r + k * 4.5 + Math.sin(t * 20) * 0.8, d > 0 ? -0.5 : Math.PI - 0.5, d > 0 ? 0.5 : Math.PI + 0.5); c.stroke(); }));
  };
  const blush = (col) => { c.fillStyle = col; CHEEKS.forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 3.6, 2.2, 0, 0, Math.PI * 2); c.fill(); }); };
  if (fx === 'hot' || fx === 'hotFeet') {
    if (fx === 'hot') {
      blush('rgba(255,80,80,.55)');
      for (let i = 0; i < 4; i++) { const q = (t * 0.9 + i / 4) % 1; drop(i % 2 ? 66 : 34, 24 + q * 26 + (i > 1 ? 6 : 0), 2.8, '#9AD7FF'); }
      // heat rising off her, in wavy lines
      c.strokeStyle = '#FF8A33';
      c.lineWidth = 1.8;
      c.lineCap = 'round';
      [36, 50, 64].forEach((x, i) => {
        const y0 = 6 - ((t * 0.8 + i / 3) % 1) * 6;
        c.beginPath();
        c.moveTo(x, y0);
        for (let k = 1; k <= 4; k++) c.quadraticCurveTo(x + (k % 2 ? 3 : -3), y0 - k * 3.2 + 1.6, x, y0 - k * 3.2);
        c.stroke();
      });
    } else {
      for (let i = 0; i < 4; i++) { const q = (t * 0.8 + i / 4) % 1; c.fillStyle = `rgba(255,255,255,${0.85 * (1 - q)})`; c.beginPath(); c.arc(FEET[i % 2][0] + (i % 2 ? 3 : -3) * q, 126 - q * 20, 2 + q * 3, 0, Math.PI * 2); c.fill(); }
      blush('rgba(255,80,80,.4)');
    }
  } else if (fx === 'bright') {
    const skin = slots.skin;
    c.fillStyle = skin;
    EYES.forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 3, 3.4, 0, 0, Math.PI * 2); c.fill(); });
    c.strokeStyle = OUT;
    c.lineWidth = 0.9;
    EYES.forEach(([x, y], i) => { const d = i ? -1 : 1; c.beginPath(); c.moveTo(x - 2 * d, y - 1.6); c.lineTo(x + 1.6 * d, y); c.lineTo(x - 2 * d, y + 1.6); c.stroke(); });
    c.fillStyle = 'rgba(255,230,120,.45)';
    c.beginPath(); c.arc(76, 22, 12 + Math.sin(t * 5) * 2, 0, Math.PI * 2); c.fill();
  } else if (fx === 'wet' || fx === 'soggy') {
    for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i / 6) % 1; drop(34 + (i * 6.6) % 34, 14 + q * 60 + (i % 3) * 6, 1.6, '#8EC5F0'); }
    c.fillStyle = 'rgba(142,197,240,.55)';
    c.beginPath(); c.ellipse(50, 134, 20 + 6 * p, 3, 0, 0, Math.PI * 2); c.fill();
    if (fx === 'soggy') {
      const a = artFor('sunHat', slots);
      if (a) { c.save(); c.translate(50, 22); c.scale(1.06, 0.72); c.rotate(Math.sin(t * 2) * 0.03); c.translate(-50, -18 + 4 * Math.min(1, p * 3)); drawArt(c, a, a, null, 1.1); c.restore(); }
      for (let i = 0; i < 4; i++) { const q = (t * 1.6 + i / 4) % 1; drop(i % 2 ? 76 : 24, 28 + q * 26, 1.5, '#8EC5F0'); }
    }
  } else if (fx === 'wetFeet' || fx === 'coldFeet') {
    if (fx === 'wetFeet') { c.fillStyle = 'rgba(142,197,240,.6)'; c.beginPath(); c.ellipse(50, 134, 18, 3.2, 0, 0, Math.PI * 2); c.fill(); }
    FEET.forEach(([x, y]) => shiver(x, y - 2, 6));
    if (fx === 'coldFeet') blush('rgba(120,170,255,.35)');
  } else if (fx === 'wetLens' || fx === 'snowLens') {
    EYES.forEach(([x, y], i) => {
      for (let k = 0; k < 3; k++) {
        const q = Math.min(1, p * 3 - k * 0.3);
        if (q <= 0) continue;
        if (fx === 'wetLens') drop(x - 1.6 + k * 1.7, y + (k % 2) * 1.6 - 0.6, 0.9 * q, '#B8E0FF');
        else { c.strokeStyle = '#FFFFFF'; c.lineWidth = 0.7; snowflake(c, x - 1.8 + k * 1.8, y - 0.6 + (k % 2) * 1.8, 1.3 * q); }
      }
    });
  } else if (fx === 'blowAway') {
    const a = artFor(item, slots);
    if (a) {
      const q = Math.max(0, (p - 0.15) / 0.85);
      c.save();
      c.translate(50 + q * 160, 20 - q * 120 + Math.sin(q * 9) * 8);
      c.rotate(q * 5 + (p < 0.15 ? Math.sin(t * 30) * 0.08 : 0));
      c.translate(-50, -20);
      drawArt(c, a, a, null, 1.1);
      c.restore();
    }
    lines([[0, 30, 22, 28], [-6, 46, 18, 44]], 'rgba(255,255,255,.9)', 1.6);
  } else if (fx === 'insideOut') {
    if (p > 0.55) {
      const a = artFor('umbrella-out', slots), q = (p - 0.55) / 0.45;
      if (a) { c.save(); c.translate(60 + q * 150, 30 - q * 130); c.rotate(q * 3); c.translate(-60, -30); drawArt(c, a, a, null, 1.1); c.restore(); }
    }
    lines([[-4, 20, 18, 18], [-8, 40, 14, 38]], 'rgba(255,255,255,.9)', 1.6);
  } else if (fx === 'cold' || fx === 'coldHands' || fx === 'coldHead') {
    if (fx === 'cold') { shiver(50, 72, 16); blush('rgba(120,170,255,.4)'); }
    if (fx === 'coldHands') HANDS.forEach(([x, y]) => { shiver(x, y, 5); c.fillStyle = 'rgba(120,170,255,.45)'; c.beginPath(); c.arc(x, y, 3.8, 0, Math.PI * 2); c.fill(); });
    if (fx === 'coldHead') { shiver(HEAD[0], HEAD[1], 17); c.fillStyle = 'rgba(255,110,130,.55)'; [[35, 38], [65, 38]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 2.4, 3.4, 0, 0, Math.PI * 2); c.fill(); }); }
    for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${0.75 * (1 - q)})`; c.beginPath(); c.arc(MOUTH[0] + 4 + q * 14, MOUTH[1] - q * 6, 1.6 + q * 3.4, 0, Math.PI * 2); c.fill(); }
  } else if (fx === 'snowPile') {
    const q = Math.min(1, p * 1.6), pile = new Path2D();
    pile.moveTo(28, 19);
    pile.quadraticCurveTo(30, 12 - 14 * q, 42, 8 - 18 * q);
    pile.quadraticCurveTo(50, -2 - 24 * q, 58, 8 - 18 * q);
    pile.quadraticCurveTo(70, 12 - 14 * q, 72, 19);
    pile.closePath();
    inked(c, pile, '#FFFFFF', 0.9);
    c.fillStyle = OUT;
    if (q > 0.8) { [[46, 4 - 16 * q], [54, 4 - 16 * q]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.9, 0, Math.PI * 2); c.fill(); }); c.fillStyle = '#FF8A33'; c.beginPath(); c.moveTo(50, 6 - 16 * q); c.lineTo(56, 7 - 16 * q); c.lineTo(50, 8 - 16 * q); c.fill(); }
    shiver(HEAD[0], HEAD[1], 18);
  } else if (fx === 'flop') {
    const a = artFor('kite', slots), q = Math.min(1, p * 1.8);
    if (a) {
      c.save();
      c.translate(84 + (54 - 84) * q, 47 + (6 - 47) * q - Math.sin(q * Math.PI) * 16);
      c.rotate(q * 2.4);
      c.translate(-84, -47);
      c.beginPath(); c.rect(72, 30, 26, 52); c.clip();
      drawArt(c, a, a, null, 1.1);
      c.restore();
    }
  } else if (fx === 'leaf') {
    const q = Math.min(1, p * 2), lx = -40 + (40 + 58) * q, ly = 20 + (42 - 20) * q - Math.sin(q * Math.PI) * 20;
    c.save();
    c.translate(lx, ly);
    c.rotate(q < 1 ? q * 8 : 0.5);
    const leaf = new Path2D();
    leaf.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2);
    inked(c, leaf, '#F0A23A', 0.8);
    c.strokeStyle = '#C46A1E';
    c.lineWidth = 0.6;
    c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.stroke();
    c.restore();
    lines([[-8, 30, 14, 28], [-12, 50, 10, 48]], 'rgba(255,255,255,.9)', 1.6);
  }
}

/* ---------- showing her how ---------- */
function demo() {
  if (!G || G.walk || G.press || G.R.phase !== 'dress' || E.screen.hidden) return;
  const R = G.R, L = G.L;
  const id = R.need.find((x) => !R.worn.includes(x)), pk = R.pack.find((x) => !R.bag.includes(x));
  const carry = (x) => { const it = E.items.get(x), cv = document.createElement('canvas'); drawIcon(cv, x, Math.round(it.S || 80), slotsOf(G.pick)); return { it, cv }; };
  if (id) { const { it, cv } = carry(id); showHand({ drag: [[it.x, it.y], slotPoint(id)], carry: cv, on: E.stage }); }
  else if (pk) { const { it, cv } = carry(pk); showHand({ drag: [[it.x, it.y], [L.bag.x + L.bag.w / 2, L.bag.y + L.bag.h * 0.4]], carry: cv, on: E.stage }); }
  else showHand({ tap: E.door });
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hint);
  if (G.hints >= 3 || G.R.phase !== 'dress') return;
  G.hint = setTimeout(() => {
    if (!G || E.screen.hidden || G.press || G.walk) return;
    G.hints++;
    demo();
    armHint();
  }, 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

addGame({
  id: 'weather-wardrobe',
  name: { en: 'Weather Wardrobe', pt: 'Roupa para o Tempo' },
  tile: { color: '#DDF0FF', art: TILE },
  css: CSS,
  sounds: {
    // the front door: a click and a creak up
    wwDoor: (m, t0) => { blip(m, t0, { f: 1300, to: 900, vol: 0.06, dur: 0.04, rise: 0.001 }); blip(m, t0 + 0.05, { type: 'triangle', f: 220, to: 330, vol: 0.05, dur: 0.3, rise: 0.04 }); },
    // something into the bag: a soft pat and a zip
    wwPack: (m, t0) => { blip(m, t0, { f: 240, to: 150, vol: 0.18, dur: 0.1 }); hiss(m, t0 + 0.08, { f: 1800, to: 4200, q: 2, vol: 0.05, dur: 0.18, rise: 0.02 }); },
    // a puddle: a splosh and bubbles; big with rain boots
    wwSplash: (m, t0, big) => {
      hiss(m, t0, { filter: 'lowpass', f: 2400, to: 500, vol: big ? 0.22 : 0.14, dur: 0.4, rise: 0.005 });
      [0, 0.05, 0.11].forEach((d, i) => bubble(m, t0 + 0.04 + d, penta(i + 2) * 0.5, 0.06));
    },
    // brrr: a quick wobbling note
    wwBrr: (m, t0) => { for (let i = 0; i < 8; i++) blip(m, t0 + i * 0.045, { type: 'triangle', f: i % 2 ? 300 : 340, vol: 0.05, dur: 0.05, rise: 0.004 }); },
    // phew: a slow sigh down
    wwPhew: (m, t0) => { blip(m, t0, { f: 880, to: 330, vol: 0.06, dur: 0.5, rise: 0.05, echo: 0.2 }); hiss(m, t0, { filter: 'lowpass', f: 1500, to: 600, vol: 0.05, dur: 0.45, rise: 0.08 }); },
    // a gust of wind
    wwGust: (m, t0) => hiss(m, t0, { f: 300, to: 1400, q: 0.7, vol: 0.12, dur: 0.7, rise: 0.25, echo: 0.2 }),
    // the kite flopping down
    wwFlop: (m, t0) => { blip(m, t0, { type: 'triangle', f: 700, to: 200, vol: 0.08, dur: 0.35, rise: 0.01 }); blip(m, t0 + 0.38, { f: 200, to: 120, vol: 0.12, dur: 0.1 }); },
    // the weather's good moment: a soft twinkle
    wwTwinkle: (m, t0) => [7, 9, 11, 12].forEach((n, i) => bell(m, t0 + i * 0.09, penta(n), 0.045, 0.7)),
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
    G.pick = pickNow();
    G.herKey = '';
    E.items.forEach((it) => { it.painted = ''; });
    renderLevels();
    layout();
    // left in the middle of a walk: a finished day shows its end, one that came home is back in the room
    if (G.walk && !G.walk.final) {
      if (G.R.phase === 'done') { showFinal(); return; }
      G.walk = null;
      E.walk.hidden = true;
      E.walk.classList.remove('on');
      layout();
    } else if (G.R.phase === 'done' && E.done.el.hidden) { showFinal(); return; }
    loop();
    armHint();
  },
  hide() {
    if (!G) return;
    if (G.press) endPress(null);
    stopAll();
    E.items.forEach((it) => it.el.classList.remove('glow'));
    save();
  },
  // the iPad put away or the app left: a finger that was down is gone
  away() { if (G && G.press) endPress(null); },
  layout,
});
