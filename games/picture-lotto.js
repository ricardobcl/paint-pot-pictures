// games/picture-lotto.js: Picture Lotto, a game to play together. Everyone has a board of pictures, at their own side of
// the iPad; a tap on the pile in the middle turns over a card, the voice names it, and whoever has its match taps their
// square, and the card flies there and covers it. The pile holds one card for every square, so every board fills and
// nobody loses; there's no racing, and nothing happens until someone taps. One to four boards: alone, she has one big
// board. Levels: the same picture (fine for a 2- or 3-year-old); one of the same kind (a kitten covers the animal, a
// banana the fruit); and at 6+, rounds that take turns: opposites (day covers night, with a swap sign on the card), and
// cards that call their name in the other language, face down, before they turn over.
const store = gameStore('picture-lotto');
const OUT = '#2A3350';
const LN = `stroke="${OUT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
let G = null;   // the game: its round (G.S), its timers and the screen's measurements
let E = null;   // the screen's parts

/* ---------- players, seats and levels ---------- */
const PLAYERS = [
  { c: '#FF8FBF', name: { en: 'pink', pt: 'cor-de-rosa' } },
  { c: '#64B5F0', name: { en: 'blue', pt: 'azul' } },
  { c: '#FFD447', name: { en: 'yellow', pt: 'amarelo' } },
  { c: '#8FE0B8', name: { en: 'green', pt: 'verde' } },
];
// Each board sits at an edge and faces it, so children round a flat iPad each see theirs the right way up.
const TURN = { B: 0, T: 180, L: 90, R: -90 };
const SEATING = { 1: ['B'], 2: ['B', 'T'], 3: ['B', 'L', 'R'], 4: ['B', 'L', 'T', 'R'] };
const perBoard = (players) => (players <= 2 ? 6 : 4);
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];

const W = {
  levels: {
    4: { en: 'The same picture', pt: 'A mesma imagem' },
    5: { en: 'One of the same kind', pt: 'Uma do mesmo tipo' },
    6: { en: 'Opposites, and names in Portuguese', pt: 'Contrários, e nomes em inglês' },
  },
  one: { en: 'One player', pt: 'Um jogador' },
  many: { en: '{n} players', pt: '{n} jogadores' },
  deck: { en: 'Turn over a card', pt: 'Virar uma carta' },
  intro: {
    same: { en: 'Tap the cards, and find the same picture!', pt: 'Toca nas cartas e encontra a imagem igual!' },
    kind: { en: 'Tap the cards, and find one of the same kind!', pt: 'Toca nas cartas e encontra uma do mesmo tipo!' },
    opp: { en: 'Tap the cards, and find the opposite!', pt: 'Toca nas cartas e encontra o contrário!' },
    lang: { en: 'Listen to the card, then find it!', pt: 'Ouve a carta e depois encontra-a!' },
  },
  tap: { en: 'Tap the cards!', pt: 'Toca nas cartas!' },
  whoKind: { en: '{name}! Who has {kind}?', pt: '{name}! Quem tem {kind}?' },
  whoOpp: { en: '{name}! Who has the opposite?', pt: '{name}! Quem tem o contrário?' },
  oneFull: { en: 'Your board is full!', pt: 'O teu cartão está cheio!' },
  allFull: { en: 'Every board is full!', pt: 'Os cartões estão todos cheios!' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
};

/* ---------- the pictures: the 40 stickers, and drawings of our own ---------- */
const STICKER_NAMES = {
  bunny: ['bunny', 'coelho'], teddy: ['teddy bear', 'ursinho'], kitten: ['kitten', 'gatinho'], puppy: ['puppy', 'cãozinho'],
  unicorn: ['unicorn', 'unicórnio'], butterfly: ['butterfly', 'borboleta'], ladybug: ['ladybug', 'joaninha'], bee: ['bee', 'abelha'],
  bird: ['bird', 'passarinho'], fish: ['fish', 'peixe'], turtle: ['turtle', 'tartaruga'], frog: ['frog', 'sapo'], duckling: ['duckling', 'patinho'],
  flower: ['flower', 'flor'], tree: ['tree', 'árvore'], rainbow: ['rainbow', 'arco-íris'], sun: ['sun', 'sol'], heart: ['heart', 'coração'],
  star: ['star', 'estrela'], balloon: ['balloon', 'balão'], princess: ['princess', 'princesa'], mermaid: ['mermaid', 'sereia'],
  castle: ['castle', 'castelo'], crown: ['crown', 'coroa'], wand: ['magic wand', 'varinha mágica'], house: ['house', 'casa'], car: ['car', 'carro'],
  train: ['train', 'comboio'], rocket: ['rocket', 'foguetão'], planet: ['planet', 'planeta'], snowman: ['snowman', 'boneco de neve'],
  'xmas-tree': ['Christmas tree', 'árvore de Natal'], present: ['present', 'presente'], gingerbread: ['gingerbread man', 'boneco de gengibre'],
  cupcake: ['cupcake', 'queque'], 'ice-cream': ['ice cream', 'gelado'], donut: ['donut', 'dónute'], dinosaur: ['dinosaur', 'dinossauro'],
  ball: ['ball', 'bola'], kite: ['kite', 'papagaio de papel'],
};
const bg = (c) => `<rect x="3" y="3" width="94" height="94" rx="16" fill="${c}"/>`;
const grass = (c) => `<path d="M3 80q24-8 47-3t47-2v6a16 16 0 0 1-16 16H19A16 16 0 0 1 3 81z" fill="${c}"/>`;
const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
// A crescent moon: the part of one circle outside another, as a path.
function crescent(x1, y1, r1, x2, y2, r2) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const px = x1 + (a * dx) / d, py = y1 + (a * dy) / d, p1 = [px + (h * dy) / d, py - (h * dx) / d], p2 = [px - (h * dy) / d, py + (h * dx) / d];
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return `M${f(p1)}A${r1} ${r1} 0 1 0 ${f(p2)}A${r2} ${r2} 0 0 1 ${f(p1)}Z`;
}
const MOON = (x, y, r) => `<path d="${crescent(x, y, r, x + r * 0.55, y - r * 0.3, r * 0.86)}" fill="#FFD447" ${LN}/>`;
const KITE = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0-17L13 0 0 19-13 0z" fill="#EF3E5C" ${LN}/><path d="M0-17V19M-13 0H13" stroke="${OUT}" stroke-width="2"/>
  <path d="M0-17L13 0H0z" fill="#FFD447" ${LN}/><path d="M0 19L-13 0H0z" fill="#FFD447" ${LN}/></g>`;
const FLOWER = (x, y) => `<path d="M${x} ${y + 4}V${y + 16}" stroke="#3E9A45" stroke-width="3" stroke-linecap="round"/>` +
  [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + 4.6 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(y + 4.6 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="3.6" fill="#FF8FBF" stroke="${OUT}" stroke-width="1.8"/>`).join('') +
  `<circle cx="${x}" cy="${y}" r="2.8" fill="#FFD447" stroke="${OUT}" stroke-width="1.6"/>`;
const BALL = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4BA6E6"/>
  <path d="M${x - r * 0.97} ${y - r * 0.2}Q${x} ${y + r * 0.55} ${x + r * 0.97} ${y - r * 0.2}" fill="none" stroke="#FFD447" stroke-width="${(r * 0.28).toFixed(1)}"/>
  <path d="M${x - r * 0.6} ${y - r * 0.78}Q${x} ${y - r * 0.35} ${x + r * 0.6} ${y - r * 0.78}" fill="none" stroke="#EF3E5C" stroke-width="${(r * 0.24).toFixed(1)}"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="none" ${LN}/>`;
const GLASS = (juice) => `${juice ? `<path d="M33 34h34l-3.8 48a5 5 0 0 1-5 4.6H41.8a5 5 0 0 1-5-4.6z" fill="#FF9A2E"/><path d="M33 34h34" stroke="#FFC27A" stroke-width="3"/>
  <path d="M58 34L68 8" stroke="#EF3E5C" stroke-width="5" stroke-linecap="round"/>` : ''}
  <path d="M30 18h40l-5.2 64.5a6 6 0 0 1-6 5.5H41.2a6 6 0 0 1-6-5.5z" fill="${juice ? 'none' : 'rgba(255,255,255,.6)'}" ${LN}/>
  ${shine('M36 26l3 52')}`;
const FACE = (awake) => `<circle cx="50" cy="56" r="30" fill="#FFD9B8" ${LN}/>
  <path d="M21 50c1-18 13-28 29-28s28 10 29 28c-7-8-17-11-29-11s-22 3-29 11z" fill="#9A6B3C" ${LN}/>
  <ellipse cx="34" cy="68" rx="5" ry="3.2" fill="#FF9FB8"/><ellipse cx="66" cy="68" rx="5" ry="3.2" fill="#FF9FB8"/>
  ${awake ? `<ellipse cx="40" cy="58" rx="3.8" ry="4.8" fill="${OUT}"/><ellipse cx="60" cy="58" rx="3.8" ry="4.8" fill="${OUT}"/><circle cx="41.4" cy="56.2" r="1.5" fill="#fff"/><circle cx="61.4" cy="56.2" r="1.5" fill="#fff"/>
    <path d="M42 70q8 7 16 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M35 58q5 4 10 0M55 58q5 4 10 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="72" rx="3" ry="3.6" fill="${OUT}"/>
    <path d="M70 12h10l-10 11h10M83 26h7l-7 8h7" fill="none" stroke="#8E5CE6" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`}`;
const BULB = (on) => `${on ? `<path d="M50 4v7M19 16l5 5M81 16l-5 5M10 42h7M83 42h7M20 66l5-4M80 66l-5-4" stroke="#FFB300" stroke-width="4" stroke-linecap="round"/>` : ''}
  <path d="M50 14c-15 0-25 11-25 24 0 9 5 15 10 20 3 3 4 7 4 11h22c0-4 1-8 4-11 5-5 10-11 10-20 0-13-10-24-25-24z" fill="${on ? '#FFE36A' : '#F4F6FA'}" ${LN}/>
  <path d="M44 69V58M56 69V58M44 58c-5-9 17-9 12 0" fill="none" stroke="${on ? '#FF8A33' : '#9AA4B8'}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="38" y="69" width="24" height="16" rx="4" fill="#B8C2D6" ${LN}/><path d="M38 75h24M38 80h24" stroke="${OUT}" stroke-width="2"/>
  <path d="M45 85h10l-2 6h-6z" fill="${OUT}"/>${shine('M34 30c-2 5-2 10 0 15')}`;
// A doorway in a brick wall, over a step.
const DOORWAY = `${bg('#F7C9A8')}${[[8, 14], [76, 20], [82, 44], [7, 50], [84, 66], [9, 72]].map(([x, y]) => `<rect x="${x}" y="${y}" width="11" height="6" rx="1.5" fill="#E8A77E"/>`).join('')}
  <path d="M30 89V36a24 24 0 0 1 48 0v53z" fill="#9A6B3C" ${LN}/><rect x="22" y="88" width="64" height="7" rx="2" fill="#B8C2D6" ${LN}/>`;
const OWN = {
  apple: { en: 'apple', pt: 'maçã', svg: `<path d="M50 32c-6-5-14-7-22-4-12 4-16 18-12 32 4 16 14 28 26 28 3 0 5-2 8-2s5 2 8 2c12 0 22-12 26-28 4-14 0-28-12-32-8-3-16-1-22 4z" fill="#EF3E5C" ${LN}/>
    <path d="M50 32c0-8 2-14 6-20" fill="none" ${LN}/><path d="M57 22c4-9 15-11 21-7-4 8-14 11-21 7z" fill="#57C15A" ${LN}/>${shine('M27 44c-3 7-3 14 0 20')}` },
  banana: { en: 'banana', pt: 'banana', svg: `<path d="M18 26c-3 32 22 60 64 52 7-1.5 7.5-8 2.5-9.5-36 4-52-17-54-43-1-7-11-7-12.5.5z" fill="#FFD447" ${LN}/>
    <path d="M30 42c5 15 18 26 38 29" fill="none" stroke="#E3A21A" stroke-width="3" stroke-linecap="round"/><path d="M17 25l-1-9 9-1 3 10" fill="#9A6B3C" ${LN}/>` },
  strawberry: { en: 'strawberry', pt: 'morango', svg: `<path d="M50 90C28 80 16 58 20 42c3-12 18-14 30-9 12-5 27-3 30 9 4 16-8 38-30 48z" fill="#EF3E5C" ${LN}/>
    ${[[34, 48], [50, 46], [66, 48], [40, 61], [58, 61], [50, 75], [30, 58], [70, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="#FFE08A"/>`).join('')}
    <path d="M30 35l7-12 6 8 7-13 7 13 6-8 7 12c-11 7-29 7-40 0z" fill="#57C15A" ${LN}/>` },
  pear: { en: 'pear', pt: 'pera', svg: `<path d="M50 20c-9 0-11 9-11 17 0 9-17 15-17 33 0 15 13 22 28 22s28-7 28-22c0-18-17-24-17-33 0-8-2-17-11-17z" fill="#B9DB4E" ${LN}/>
    <path d="M50 20c0-6 1-10 4-14" fill="none" ${LN}/><path d="M55 14c6-6 14-6 18-2-5 5-12 6-18 2z" fill="#57C15A" ${LN}/>${shine('M32 62c-1 6 0 12 3 16')}` },
  orange: { en: 'orange', pt: 'laranja', svg: `<circle cx="50" cy="57" r="32" fill="#FF9A2E" ${LN}/><path d="M50 25c0-6 2-10 6-12" fill="none" ${LN}/>
    <path d="M55 21c6-8 18-8 22-2-6 6-16 7-22 2z" fill="#57C15A" ${LN}/>${[[40, 50], [60, 46], [52, 64], [68, 62], [36, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#D86F0C"/>`).join('')}${shine('M28 48c-2 6-2 12 1 18')}` },
  cherries: { en: 'cherries', pt: 'cerejas', svg: `<path d="M34 62c2-20 12-38 26-48M66 64c-2-18-3-34-6-50" fill="none" stroke="#6B8E23" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M60 14c8-7 19-5 23 1-8 5-17 5-23-1z" fill="#57C15A" ${LN}/><circle cx="33" cy="70" r="15" fill="#E5304F" ${LN}/><circle cx="66" cy="73" r="15" fill="#E5304F" ${LN}/>
    <ellipse cx="27" cy="65" rx="3.5" ry="2.4" fill="#fff" opacity=".7"/><ellipse cx="60" cy="68" rx="3.5" ry="2.4" fill="#fff" opacity=".7"/>` },
  grapes: { en: 'grapes', pt: 'uvas', svg: `<path d="M50 24c0-7 2-12 7-16" fill="none" ${LN}/><path d="M56 16c7-7 17-6 21 0-7 6-15 6-21 0z" fill="#57C15A" ${LN}/>
    ${[[31, 35], [50, 32], [69, 35], [40, 52], [60, 52], [50, 70], [30, 52], [70, 52]].filter((p, i) => i < 6).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#8E5CE6" ${LN}/><circle cx="${x - 4}" cy="${y - 4}" r="2.4" fill="#fff" opacity=".6"/>`).join('')}` },
  watermelon: { en: 'watermelon', pt: 'melancia', svg: `<path d="M8 34a42 42 0 0 0 84 0z" fill="#57C15A" ${LN}/><path d="M15 34a35 35 0 0 0 70 0z" fill="#FF6B81"/>
    <path d="M8 34h84" fill="none" ${LN}/>${[[34, 46], [50, 52], [66, 46], [42, 60], [58, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3.4" fill="${OUT}"/>`).join('')}` },
  moon: { en: 'moon', pt: 'lua', svg: `${MOON(48, 52, 34)}<path d="${starD(76, 20, 8, 3.4)}" fill="#FFE08A" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>` },
  cloud: { en: 'cloud', pt: 'nuvem', svg: `<path d="M24 76h52c10 0 18-7 18-17s-8-17-18-16c-2-12-12-20-24-20-10 0-19 7-22 16-12-1-22 8-22 19 0 10 7 18 16 18z" fill="#DDF0FD" ${LN}/>${shine('M30 52c3-6 8-9 14-9')}` },
  boat: { en: 'boat', pt: 'barco', svg: `<path d="M50 12v52" fill="none" ${LN}/><path d="M54 16l27 42H54z" fill="#FFD447" ${LN}/><path d="M46 26L24 58h22z" fill="#fff" ${LN}/>
    <path d="M12 64h76l-12 17H24z" fill="#EF3E5C" ${LN}/><path d="M8 90c7-4 14-4 21 0s14 4 21 0 14-4 21 0 14 4 21 0" fill="none" stroke="#4BA6E6" stroke-width="4" stroke-linecap="round"/>` },
  bus: { en: 'bus', pt: 'autocarro', svg: `<rect x="8" y="22" width="84" height="54" rx="11" fill="#FFD447" ${LN}/><path d="M8 58h84" stroke="#EF3E5C" stroke-width="6"/>
    ${[15, 34, 53].map((x) => `<rect x="${x}" y="30" width="15" height="16" rx="3" fill="#BDE6FF" ${LN}/>`).join('')}<rect x="73" y="30" width="12" height="38" rx="3" fill="#BDE6FF" ${LN}/>
    <circle cx="28" cy="78" r="9" fill="${OUT}"/><circle cx="70" cy="78" r="9" fill="${OUT}"/><circle cx="28" cy="78" r="3.4" fill="#C3CAD6"/><circle cx="70" cy="78" r="3.4" fill="#C3CAD6"/>` },
  // the opposites: each a little scene of its own
  day: { en: 'day', pt: 'dia', svg: `${bg('#BDE6FF')}${grass('#7ACB5B')}
    <path d="${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = (a * Math.PI) / 180; return `M${(50 + 21 * Math.cos(r)).toFixed(1)} ${(42 + 21 * Math.sin(r)).toFixed(1)}L${(50 + 29 * Math.cos(r)).toFixed(1)} ${(42 + 29 * Math.sin(r)).toFixed(1)}`; }).join('')}" stroke="#FFB300" stroke-width="5" stroke-linecap="round"/>
    <circle cx="50" cy="42" r="15" fill="#FFD447" ${LN}/>` },
  night: { en: 'night', pt: 'noite', svg: `${bg('#2B3A6B')}${grass('#2F6B4A')}${MOON(46, 44, 21)}
    ${[[20, 20, 6], [78, 22, 5], [80, 56, 4], [22, 58, 3.5]].map(([x, y, r]) => `<path d="${starD(x, y, r, r * 0.45)}" fill="#FFE08A"/>`).join('')}` },
  hot: { en: 'hot', pt: 'quente', svg: `${bg('#FFE1C7')}<path d="M36 36c-5-7 5-11 0-19M50 36c-5-7 5-11 0-19M64 36c-5-7 5-11 0-19" fill="none" stroke="#FF7A45" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M70 52h5a10 10 0 0 1 0 20h-6" fill="none" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
    <path d="M26 44h46v32a12 12 0 0 1-12 12H38a12 12 0 0 1-12-12z" fill="#EF3E5C" ${LN}/><path d="M26 52h46" stroke="#fff" stroke-width="4" opacity=".55"/>` },
  cold: { en: 'cold', pt: 'frio', svg: `${bg('#DDF3FF')}
    <path d="M76 12v24M66 18l20 12M66 30l20-12" stroke="#4BA6E6" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="16" y="46" width="34" height="34" rx="7" fill="#BFE9FF" ${LN} transform="rotate(-12 33 63)"/>
    <rect x="46" y="50" width="34" height="34" rx="7" fill="#BFE9FF" ${LN} transform="rotate(10 63 67)"/>
    <path d="M24 54l10-2M54 56l10 2" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
  big: { en: 'big', pt: 'grande', svg: `${bg('#FFF1C2')}${grass('#7ACB5B')}${FLOWER(82, 66)}${BALL(40, 50, 29)}` },
  small: { en: 'small', pt: 'pequena', svg: `${bg('#FFF1C2')}${grass('#7ACB5B')}${FLOWER(82, 66)}${BALL(40, 72, 9)}` },
  full: { en: 'full', pt: 'cheio', svg: `${bg('#E3F6E8')}${GLASS(true)}` },
  empty: { en: 'empty', pt: 'vazio', svg: `${bg('#E3F6E8')}${GLASS(false)}` },
  up: { en: 'up', pt: 'em cima', svg: `${bg('#D9EEFF')}${grass('#7ACB5B')}<path d="M60 40C52 58 30 70 14 92" fill="none" stroke="${OUT}" stroke-width="1.8"/>
    <path d="M60 40c4 6-6 9-2 15s-6 8-3 14" fill="none" stroke="#8E5CE6" stroke-width="3" stroke-linecap="round"/>${KITE(60, 22, 12)}` },
  down: { en: 'down', pt: 'em baixo', svg: `${bg('#D9EEFF')}${grass('#7ACB5B')}<path d="M62 86c-12 2-20-2-30 0s-12 4-20 2" fill="none" stroke="${OUT}" stroke-width="1.8"/>
    <path d="M44 84c-6-2-8 3-14 1s-8 2-12 0" fill="none" stroke="#8E5CE6" stroke-width="3" stroke-linecap="round"/>${KITE(62, 80, 78)}` },
  awake: { en: 'awake', pt: 'acordado', svg: `${bg('#FFF1C2')}${FACE(true)}` },
  asleep: { en: 'asleep', pt: 'a dormir', svg: `${bg('#E3DDFF')}${FACE(false)}` },
  open: { en: 'open', pt: 'aberta', svg: `${DOORWAY}<path d="M36 89V38a18 18 0 0 1 36 0v51z" fill="#FFE08A"/><path d="M36 89l7-12h22l7 12z" fill="#FFF3C4"/>
    <path d="M36 89V38a18 18 0 0 1 36 0v51" fill="none" ${LN}/><path d="M36 30L17 20V88L36 89z" fill="#C98B4E" ${LN}/>
    <path d="M21 31l11 5v18l-11-4z" fill="none" stroke="#9A6B3C" stroke-width="2.6" stroke-linejoin="round"/><circle cx="31" cy="62" r="3" fill="#FFD447" stroke="${OUT}" stroke-width="2"/>` },
  shut: { en: 'shut', pt: 'fechada', svg: `${DOORWAY}<path d="M36 89V38a18 18 0 0 1 36 0v51z" fill="#C98B4E" ${LN}/>
    <path d="M42 52V39a12 12 0 0 1 24 0v13z" fill="none" stroke="#9A6B3C" stroke-width="3" stroke-linejoin="round"/><rect x="42" y="60" width="24" height="22" rx="3" fill="none" stroke="#9A6B3C" stroke-width="3"/>
    <circle cx="65" cy="56" r="3.6" fill="#FFD447" stroke="${OUT}" stroke-width="2"/>` },
  on: { en: 'on', pt: 'acesa', svg: `${bg('#FFF6D6')}${BULB(true)}` },
  off: { en: 'off', pt: 'apagada', svg: `${bg('#E3E6EE')}${BULB(false)}` },
};
const PIC = {};
Object.entries(STICKER_NAMES).forEach(([id, [en, pt]]) => { PIC[id] = { name: { en, pt } }; });
Object.entries(OWN).forEach(([id, o]) => { PIC[id] = { name: { en: o.en, pt: o.pt }, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">${o.svg}</svg>` }; });
const nameOf2 = (id) => { const n = PIC[id].name; return { en: n.en.charAt(0).toUpperCase() + n.en.slice(1), pt: n.pt.charAt(0).toUpperCase() + n.pt.slice(1) }; };

// The same picture: any sticker but the wand, whose star is a sticker of its own.
const SAME = Object.keys(STICKER_NAMES).filter((id) => id !== 'wand');
// Names in the other language: the stickers with short, everyday names.
const LANG = SAME.filter((id) => !['gingerbread', 'xmas-tree', 'kite', 'donut', 'teddy', 'snowman'].includes(id));
// One of the same kind: kinds whose members no child would put in another kind that is also in the round (the rocket,
// the balloon and the kite fly, so they stay out; a bug is an animal, and so is the dinosaur).
const KINDS = {
  animal: { name: { en: 'an animal', pt: 'um animal' }, has: ['bunny', 'kitten', 'puppy', 'duckling', 'frog', 'bird', 'turtle', 'fish', 'butterfly', 'ladybug', 'bee', 'dinosaur'] },
  fruit: { name: { en: 'a fruit', pt: 'uma fruta' }, has: ['apple', 'banana', 'strawberry', 'pear', 'orange', 'cherries', 'grapes', 'watermelon'] },
  sweet: { name: { en: 'a sweet treat', pt: 'um doce' }, has: ['cupcake', 'ice-cream', 'donut', 'gingerbread'] },
  sky: { name: { en: 'something in the sky', pt: 'uma coisa do céu' }, has: ['sun', 'star', 'rainbow', 'planet', 'moon', 'cloud'] },
  go: { name: { en: 'something that goes', pt: 'um meio de transporte' }, has: ['car', 'train', 'boat', 'bus'] },
  royal: { name: { en: 'something for a princess', pt: 'uma coisa de princesa' }, has: ['princess', 'castle', 'crown', 'wand'] },
  xmas: { name: { en: 'something for Christmas', pt: 'uma coisa de Natal' }, has: ['snowman', 'xmas-tree', 'present'] },
};
const KIND_OF = {};
Object.entries(KINDS).forEach(([k, v]) => v.has.forEach((id) => { KIND_OF[id] = k; }));
const PAIRS = [['day', 'night'], ['hot', 'cold'], ['big', 'small'], ['full', 'empty'], ['up', 'down'], ['awake', 'asleep'], ['open', 'shut'], ['on', 'off']];
const OPP_OF = {};
PAIRS.forEach(([a, b]) => { OPP_OF[a] = b; OPP_OF[b] = a; });

/* ---------- the round ---------- */
// S = { v, level, mode ('same', 'kind', 'opp' or 'lang'), players, boards: [[{ p, c, t }]], deck: [card ids, top first], up, face }
// p is a square's picture, c the card that covers it (or null) and t that card's tilt. up is the card turned over and
// waiting, and face whether its picture shows (a card calling its name in the other language starts face down).
const modeOf = (level) => (level === 4 ? 'same' : level === 5 ? 'kind' : 'opp');
// What a square wants, and what a card is: they match when the two are the same.
const keySq = (S, p) => (S.mode === 'kind' ? KIND_OF[p] : S.mode === 'opp' ? OPP_OF[p] : p);
const keyCard = (S, c) => (S.mode === 'kind' ? KIND_OF[c] : c);
const validPic = (S, p) => (S.mode === 'same' ? SAME.includes(p) : S.mode === 'lang' ? LANG.includes(p) : S.mode === 'kind' ? !!KIND_OF[p] : !!OPP_OF[p]);
const tilt = () => Math.round((Math.random() * 2 - 1) * 7);

function deal(level, mode, players) {
  const n = perBoard(players), N = n * players;
  let boards, cards;
  if (mode === 'same' || mode === 'lang') {
    const pool = shuffle((mode === 'same' ? SAME : LANG).slice()).slice(0, N);
    boards = Array.from({ length: players }, (_, k) => pool.slice(k * n, k * n + n));
    cards = pool.slice();
  } else if (mode === 'kind') {
    // each board has n kinds, none twice; a kind can be on several boards while it has two members for each
    let picks = null;
    for (let tries = 0; tries < 60 && !picks; tries++) {
      const used = {}, out = [];
      for (let k = 0; k < players; k++) {
        const ks = shuffle(Object.keys(KINDS)).filter((x) => (used[x] || 0) < Math.floor(KINDS[x].has.length / 2)).slice(0, n);
        if (ks.length < n) break;
        ks.forEach((x) => { used[x] = (used[x] || 0) + 1; });
        out.push(ks);
      }
      if (out.length === players) picks = { out, used };
    }
    const members = {};
    Object.entries(picks.used).forEach(([x, c]) => { members[x] = shuffle(KINDS[x].has.slice()).slice(0, c * 2); });
    cards = [];
    Object.entries(picks.used).forEach(([x, c]) => cards.push(...members[x].slice(c)));
    boards = picks.out.map((ks) => ks.map((x) => members[x].shift()));
  } else {
    // one side of each pair first, then the other sides: every board's pairs are all different, and a pair whose two
    // sides are both out is on two boards (the day card covers night, and the night card covers day)
    const pairs = shuffle(PAIRS.map((p) => (Math.random() < 0.5 ? p.slice() : p.slice().reverse())));
    const sides = [...pairs.map((p) => p[0]), ...pairs.map((p) => p[1])].slice(0, N);
    boards = Array.from({ length: players }, (_, k) => shuffle(sides.slice(k * n, k * n + n)));
    cards = sides.map((p) => OPP_OF[p]);
  }
  return { v: 1, level, mode, players, boards: boards.map((b) => b.map((p) => ({ p, c: null, t: 0 }))), deck: shuffle(cards), up: null, face: true };
}
// A saved round, if it all makes sense: the pictures belong to its kind of round, each covered square has its own card,
// and the cards still to come are exactly what the empty squares want.
function checkRound(s) {
  if (!s || typeof s !== 'object' || s.v !== 1 || ![4, 5, 6].includes(s.level) || ![1, 2, 3, 4].includes(s.players)) return null;
  if (s.mode !== modeOf(s.level) && !(s.level === 6 && s.mode === 'lang')) return null;
  const n = perBoard(s.players);
  if (!Array.isArray(s.boards) || s.boards.length !== s.players || !Array.isArray(s.deck) || s.deck.length > n * s.players) return null;
  const want = [], have = [];
  const boards = [];
  for (const b of s.boards) {
    if (!Array.isArray(b) || b.length !== n) return null;
    const row = [];
    for (const q of b) {
      if (!q || typeof q !== 'object' || typeof q.p !== 'string' || !validPic(s, q.p)) return null;
      const c = q.c == null ? null : q.c;
      if (c !== null && (typeof c !== 'string' || !validPic(s, c) || keyCard(s, c) !== keySq(s, q.p))) return null;
      if (c === null) want.push(keySq(s, q.p));
      row.push({ p: q.p, c, t: Number.isInteger(q.t) && Math.abs(q.t) <= 8 ? q.t : 0 });
    }
    boards.push(row);
  }
  const up = s.up == null ? null : s.up;
  for (const c of [...s.deck, ...(up ? [up] : [])]) { if (typeof c !== 'string' || !validPic(s, c)) return null; have.push(keyCard(s, c)); }
  if (want.sort().join('|') !== have.sort().join('|')) return null;
  return { v: 1, level: s.level, mode: s.mode, players: s.players, boards, deck: s.deck.slice(), up, face: up ? s.face !== false : true };
}
const allCovered = (S) => S.boards.every((b) => b.every((q) => q.c));
function phase() {
  const S = G && G.S;
  if (!S) return '';
  if (allCovered(S)) return 'done';
  return S.up ? (S.face ? 'up' : 'call') : 'deck';
}
function save() {
  if (!G || !G.S) return;
  store.set('round', G.S);
  store.set('level', G.S.level);
  store.set('players', G.S.players);
}
function savedLevel() { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; }
function savedPlayers() { const n = store.get('players', 1); return [1, 2, 3, 4].includes(n) ? n : 1; }

/* ---------- the voice: her language, or the other one ---------- */
const otherLang = () => (lang === 'pt' ? 'en' : 'pt');
const canSayOther = () => settings.sound && canSpeak && (loadVoices(), !!voiceFor(otherLang()));
// The iPad's voice for the other language saying a word: say() speaks in hers.
function sayOther(text, then) {
  const done = () => { if (then) then(); };
  if (!settings.sound || !canSpeak) { done(); return; }
  try {
    speechSynthesis.cancel();
    const l = otherLang(), u = new SpeechSynthesisUtterance(text), v = voiceFor(l);
    try { if (v) u.voice = v; } catch (e) { /* the language alone picks one */ }
    u.lang = v ? v.lang : l === 'pt' ? 'pt-PT' : 'en-GB';
    u.rate = 0.82;
    u.pitch = 1.08;
    let ended = false;
    u.onend = u.onerror = () => { if (!ended) { ended = true; done(); } };
    speechSynthesis.speak(u);
  } catch (e) { done(); }
}
function fill(pair, vars) {
  const out = {};
  ['en', 'pt'].forEach((l) => { out[l] = pair[l].replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k][l] : m)); });
  return out;
}

/* ---------- art for the screen ---------- */
const CARD_BACK = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="1.5" y="1.5" width="97" height="97" rx="15" fill="#7B6CF6"/>
  ${Array.from({ length: 25 }, (_, i) => `<circle cx="${14 + (i % 5) * 18}" cy="${14 + ((i / 5) | 0) * 18}" r="3" fill="#fff" opacity=".22"/>`).join('')}
  <rect x="9" y="9" width="82" height="82" rx="10" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>
  <path d="M50 22L76 50 50 78 24 50z" fill="#fff" ${LN}/><path d="M50 34L64 50 50 66 36 50z" fill="#FF8FBF" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
// Face down and calling: a speech bubble with sound coming out.
const CALL = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 22h48a12 12 0 0 1 12 12v22a12 12 0 0 1-12 12H48l-16 13 2-13h-8a12 12 0 0 1-12-12V34a12 12 0 0 1 12-12z" fill="#fff" ${LN}/>
  <path d="M34 39h7l9-8v26l-9-8h-7z" fill="${OUT}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M57 38q4 7 0 14M63 33q8 12 0 24" fill="none" stroke="${OUT}" stroke-width="3.4" stroke-linecap="round"/></svg>`;
// The other one: two arrows going opposite ways, on an opposite's card.
const SWAP = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#8E5CE6" stroke="${OUT}" stroke-width="3"/>
  <path d="M10 15h18l-5-5M30 25H12l5 5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PERSON = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-9" r="7" fill="${c}" stroke="${OUT}" stroke-width="2.5"/>
  <path d="M-10 14c0-8 4-13 10-13s10 5 10 13z" fill="${c}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
const PEOPLE = { 1: [[20, 19, 1]], 2: [[11, 19, 0.9], [29, 19, 0.9]], 3: [[8, 21, 0.62], [20, 17, 0.62], [32, 21, 0.62]], 4: [[11, 11, 0.5], [29, 11, 0.5], [11, 29, 0.5], [29, 29, 0.5]] };
const playersIcon = (n) => `<svg viewBox="0 0 40 40" aria-hidden="true">${PEOPLE[n].map(([x, y, s], i) => PERSON(x, y, s, PLAYERS[i].c)).join('')}</svg>`;
const miniCard = (x, y, a, inner, fill = '#fff') => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-8" y="-11" width="16" height="22" rx="3" fill="${fill}" stroke="${OUT}" stroke-width="2"/>${inner}</g>`;
const LEVEL_ICON = {
  4: `<svg viewBox="0 0 40 40" aria-hidden="true">${miniCard(11, 21, -8, `<path d="${heartD(0, 0, 5)}" fill="#EF3E5C" stroke="${OUT}" stroke-width="1.4"/>`)}${miniCard(29, 21, 8, `<path d="${heartD(0, 0, 5)}" fill="#EF3E5C" stroke="${OUT}" stroke-width="1.4"/>`)}</svg>`,
  5: `<svg viewBox="0 0 40 40" aria-hidden="true">${miniCard(11, 21, -8, `<circle cy="1" r="5" fill="#EF3E5C" stroke="${OUT}" stroke-width="1.4"/><path d="M0-4q1-3 3-4" stroke="${OUT}" stroke-width="1.4" fill="none"/>`)}${miniCard(29, 21, 8, `<path d="M-5-4c-1 7 4 11 10 9 1-1 0-2-1-2-5 1-7-3-7-7 0-1-2-1-2 0z" fill="#FFD447" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/>`)}</svg>`,
  6: `<svg viewBox="0 0 40 40" aria-hidden="true">${miniCard(11, 21, -8, `<circle r="4.6" fill="#FFD447" stroke="${OUT}" stroke-width="1.4"/>`, '#BDE6FF')}${miniCard(29, 21, 8, `<path d="${crescent(-0.5, 0.5, 5, 2.5, -1.2, 4.2)}" fill="#FFD447" stroke="${OUT}" stroke-width="1.4"/>`, '#2B3A6B')}</svg>`,
};
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="5" y="26" width="90" height="90" rx="12" fill="#64B5F0" ${INKLINE}/>
  <rect x="12" y="33" width="36" height="36" rx="7" fill="#fff" ${INKLINE}/><rect x="52" y="33" width="36" height="36" rx="7" fill="#fff" ${INKLINE}/>
  <rect x="12" y="73" width="36" height="36" rx="7" fill="#fff" ${INKLINE}/><rect x="52" y="73" width="36" height="36" rx="7" fill="#fff" ${INKLINE}/>
  <path d="${heartD(30, 53, 10)}" fill="#EF3E5C" ${INKLINE}/>
  <circle cx="30" cy="91" r="9" fill="#FFD447" ${INKLINE}/><path d="M30 77v-2M30 107v-2M16 91h-2M46 91h-2" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
  <g transform="rotate(-6 70 91)"><rect x="53" y="74" width="34" height="34" rx="7" fill="#fff" stroke="#FFC83D" stroke-width="4"/><rect x="51" y="72" width="38" height="38" rx="8" fill="none" ${INKLINE}/>
    <path d="M62 95c0-7 3-12 8-12s8 5 8 12z" fill="#57C15A" ${INKLINE}/><circle cx="70" cy="84" r="5" fill="#57C15A" ${INKLINE}/></g>
  <path d="M73 20l-9-2M76 30l-9 3" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
  <g transform="rotate(14 96 26)"><rect x="76" y="4" width="40" height="44" rx="8" fill="#fff" stroke="#FFC83D" stroke-width="4"/><rect x="74" y="2" width="44" height="48" rx="9" fill="none" ${INKLINE}/>
    <path d="${starD(96, 27, 13, 6)}" fill="#FFD447" ${INKLINE}/></g>
  <path d="${starD(70, 51, 10, 4.6)}" fill="#FFD447" opacity=".45" ${INKLINE}/>
</svg>`;

// A picture, size px across: a sticker on a canvas, or one of our own drawings.
function picEl(id, size) {
  const P = PIC[id];
  if (P && P.svg) { const s = document.createElement('span'); s.className = 'pl-art'; s.innerHTML = P.svg; s.style.width = s.style.height = size + 'px'; return s; }
  const cv = document.createElement('canvas');
  cv.className = 'pl-art';
  const a = STICKS.get(id);
  if (a) paintSticker(cv, a, size, size);
  else fitCanvas(cv, size, size);
  return cv;
}
// A card's face: white, a gold edge, its picture, and on an opposite's card the sign for "the other one".
function faceEl(id, size, mode) {
  const f = document.createElement('div');
  f.className = 'pl-face';
  f.append(picEl(id, Math.round(size * 0.76)));
  if (mode === 'opp') { const s = document.createElement('span'); s.className = 'pl-swap'; s.innerHTML = SWAP; f.append(s); }
  return f;
}

/* ---------- laying it out ---------- */
// The biggest squares for which every board fits at its edge, none overlaps another, and the pile fits in the middle.
function measure() {
  const Wd = E.stage.clientWidth, H = E.stage.clientHeight, S = G.S;
  if (!S || Wd < 220 || H < 220) return null;
  const seats = SEATING[S.players], n = perBoard(S.players);
  const grids = n === 6 ? [[3, 2], [6, 1], [2, 3]] : [[4, 1], [2, 2]];
  const cap = S.players === 1 ? 236 : S.players === 2 ? 210 : 180;
  let best = null;
  for (const [c, r] of grids) {
    for (let s = cap; s >= 44; s -= 2) {
      const g = fit(Wd, H, seats, c, r, s);
      if (g) { if (!best || g.s > best.s) best = g; break; }
    }
  }
  return best;
}
function fit(Wd, H, seats, c, r, s) {
  const m = 10, gap = Math.max(12, s * 0.1), sg = Math.round(s * 0.08), pad = Math.round(s * 0.12);
  const bw = c * s + (c - 1) * sg + 2 * pad, bh = r * s + (r - 1) * sg + 2 * pad, has = (k) => seats.includes(k);
  const dc = Math.round(Math.min(s * 1.18, 270));
  const rects = { B: { x: (Wd - bw) / 2, y: H - m - bh, w: bw, h: bh } };
  if (has('T')) rects.T = { x: (Wd - bw) / 2, y: m, w: bw, h: bh };
  // side boards stand in the middle of the side, or, with no board at the top, in the room above the bottom one
  const cy = has('T') ? H / 2 : (m + H - m - bh - gap) / 2;
  if (has('L')) rects.L = { x: m, y: cy - bw / 2, w: bh, h: bw };
  if (has('R')) rects.R = { x: Wd - m - bh, y: cy - bw / 2, w: bh, h: bw };
  const list = Object.values(rects);
  if (list.some((q) => q.x < m - 0.5 || q.y < m - 0.5 || q.x + q.w > Wd - m + 0.5 || q.y + q.h > H - m + 0.5)) return null;
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap) return null;
  }
  const xL = has('L') ? m + bh + gap : m, xR = has('R') ? Wd - m - bh - gap : Wd - m, yT = has('T') ? m + bh + gap : m, yB = H - m - bh - gap;
  if (xR - xL < dc + 24 || yB - yT < dc + 24) return null;
  return { W: Wd, H, s, c, r, sg, pad, bw, bh, dc, rects, deck: { x: (xL + xR) / 2, y: (yT + yB) / 2 } };
}
function buildBoards() {
  E.boards.forEach((b) => b.el.remove());
  const S = G.S;
  E.boards = S.boards.map((row, k) => {
    const el = document.createElement('div');
    el.className = 'pl-board';
    el.style.setProperty('--c', PLAYERS[k].c);
    el.dataset.board = k;
    el.dataset.seat = SEATING[S.players][k];
    const sqs = row.map((q, i) => {
      const s = document.createElement('div');
      s.className = 'pl-sq';
      s.dataset.board = k;
      s.dataset.i = i;
      s.setAttribute('role', 'button');
      el.append(s);
      return { el: s, size: 0 };
    });
    E.stage.insertBefore(el, E.deck);
    return { el, sqs };
  });
  labels();
}
function relayout() {
  if (!G || !G.S || !E || E.screen.hidden) return;
  const g = measure();
  if (!g) return;
  G.geo = g;
  const seats = SEATING[G.S.players];
  E.stage.style.setProperty('--br', Math.round(g.s * 0.2) + 'px');
  E.boards.forEach((b, k) => {
    const seat = seats[k], q = g.rects[seat];
    Object.assign(b.el.style, { width: g.bw + 'px', height: g.bh + 'px', translate: `${(q.x + q.w / 2 - g.bw / 2).toFixed(1)}px ${(q.y + q.h / 2 - g.bh / 2).toFixed(1)}px`, rotate: TURN[seat] + 'deg' });
    b.sqs.forEach((sq, i) => {
      Object.assign(sq.el.style, { width: g.s + 'px', height: g.s + 'px', left: g.pad + (i % g.c) * (g.s + g.sg) + 'px', top: g.pad + ((i / g.c) | 0) * (g.s + g.sg) + 'px' });
      if (sq.size !== g.s) drawSquare(k, i);
    });
  });
  Object.assign(E.deck.style, { width: g.dc + 'px', height: g.dc + 'px', translate: `${(g.deck.x - g.dc / 2).toFixed(1)}px ${(g.deck.y - g.dc / 2).toFixed(1)}px` });
  drawDeck();
  mark();
}
function drawSquare(k, i, landing) {
  const g = G.geo, q = G.S.boards[k][i], sq = E.boards[k].sqs[i];
  if (!g) return;
  sq.size = g.s;
  sq.el.textContent = '';
  sq.el.append(picEl(q.p, Math.round(g.s * 0.8)));
  sq.el.dataset.pic = q.p;
  sq.el.dataset.key = keySq(G.S, q.p);
  sq.el.dataset.covered = q.c ? '1' : '';
  if (q.c) {
    const cv = document.createElement('div');
    cv.className = 'pl-cover' + (landing ? ' landing' : '');
    cv.style.rotate = q.t + 'deg';
    cv.append(faceEl(q.c, Math.round(g.s * 0.92), G.S.mode));
    sq.el.append(cv);
    sq.cover = cv;
  } else sq.cover = null;
}
// The pile in the middle: the card turned over on top, face up or calling, else the back of the next one; and under it,
// up to three backs to show there are more.
function drawDeck(flip) {
  const S = G.S, g = G.geo;
  if (!g) return;
  const left = S.deck.length, under = Math.min(3, S.up ? left : Math.max(0, left - 1));
  E.pile.textContent = '';
  for (let k = under; k >= 1; k--) {
    const b = document.createElement('div');
    b.className = 'pl-back';
    b.style.translate = `${k * 5}px ${k * 5}px`;
    b.innerHTML = CARD_BACK;
    E.pile.append(b);
  }
  E.card.textContent = '';
  E.deck.hidden = !S.up && !left;
  E.deck.classList.toggle('up', !!S.up && S.face);
  E.deck.classList.toggle('call', !!S.up && !S.face);
  E.deck.classList.toggle('ready', !S.up && left > 0);
  if (S.up && S.face) E.card.append(faceEl(S.up, g.dc, S.mode));
  else {
    E.card.innerHTML = CARD_BACK;
    if (S.up) E.card.insertAdjacentHTML('beforeend', `<span class="pl-callmark">${CALL}</span>`);
  }
  if (flip && !REDUCED) E.card.animate([{ transform: 'scaleX(0.04)' }, { transform: 'scaleX(1.06)', offset: 0.75 }, { transform: 'scaleX(1)' }], { duration: 300, easing: 'ease-out' });
}
function labels() {
  if (!E) return;
  E.deck.setAttribute('aria-label', tr(W.deck));
  E.boards.forEach((b, k) => b.sqs.forEach((sq, i) => { const q = G.S.boards[k][i]; sq.el.setAttribute('aria-label', tr(PIC[q.p].name)); }));
}
// Where things stand, for anyone looking at the page.
function mark() {
  const S = G.S;
  if (!S) return;
  const covered = S.boards.reduce((a, b) => a + b.filter((q) => q.c).length, 0);
  Object.assign(E.stage.dataset, { level: S.level, mode: S.mode, players: S.players, phase: phase(), up: S.up || '', upkey: S.up ? keyCard(S, S.up) : '',
    covered, total: S.players * perBoard(S.players), left: S.deck.length, square: G.geo ? Math.round(G.geo.s) : 0 });
}

/* ---------- playing ---------- */
function newRound(level, players) {
  stopAll();
  hush();
  let mode = modeOf(level);
  if (level === 6) {
    // at 6+ the rounds take turns: opposites, then names in the other language, when the iPad can say them
    const next = store.get('next6', 'opp') === 'lang' ? 'lang' : 'opp';
    if (next === 'lang' && !canSayOther()) mode = 'opp';
    else { mode = next; store.set('next6', next === 'opp' ? 'lang' : 'opp'); }
  }
  G.S = deal(level, mode, players);
  G.hints = 0;
  E.done.hide();
  save();
  renderTools();
  buildBoards();
  G.geo = null;
  relayout();
  sfx.plDeal();
  later(() => {
    say(W.intro[mode]);
    if (!G.taught) { G.taught = true; later(() => { if (phase() === 'deck') showHand({ tap: E.card }); }, 1600); }
  }, 500);
  armHint();
}
function restore() {
  const s = checkRound(store.get('round', null));
  if (!s) return false;
  stopAll();
  G.S = s;
  // a card that was calling its name shows its face
  if (s.up) s.face = true;
  G.hints = 0;
  E.done.hide();
  renderTools();
  buildBoards();
  G.geo = null;
  relayout();
  if (phase() === 'done') E.done.show(doneMsg(), false);
  else armHint();
  return true;
}
const doneMsg = () => (G.S.players === 1 ? W.oneFull : W.allFull);
function tapDeck() {
  const S = G.S, ph = phase();
  if (ph === 'done' || ph === '') return;
  hideHand();
  if (ph === 'deck') {
    if (!S.deck.length) return;
    S.up = S.deck.shift();
    S.face = !(S.mode === 'lang' && canSayOther());
    save();
    sfx.plFlip();
    drawDeck(true);
    mark();
    announce();
    if (!G.taughtMatch) { G.taughtMatch = true; clearTimeout(G.hintT); G.hintT = setTimeout(() => { if (G && !G.away && G.hints < 1) { G.hints++; hint(); armHint(); } }, 6000); }
    else armHint();
    return;
  }
  if (ph === 'call') { faceUp(); return; }
  // a card already waiting: it wiggles, and says its name again
  wiggle(E.card);
  announce();
}
function announce() {
  const S = G.S, id = S.up;
  if (!id) return;
  const gen = ++G.callGen;
  if (S.mode === 'lang') {
    if (!canSayOther()) { say(nameOf2(id)); return; }
    sayOther(PIC[id].name[otherLang()], () => { if (G && G.callGen === gen && phase() === 'call') later(() => { if (G.callGen === gen && phase() === 'call') faceUp(); }, 1800); });
    // a voice that never says it's done: the card turns over anyway
    if (!S.face) later(() => { if (G.callGen === gen && phase() === 'call') faceUp(); }, 6500);
    return;
  }
  if (S.mode === 'kind') say(fill(W.whoKind, { name: nameOf2(id), kind: KINDS[KIND_OF[id]].name }));
  else if (S.mode === 'opp') say(fill(W.whoOpp, { name: nameOf2(id) }));
  else say(nameOf2(id));
}
function faceUp() {
  const S = G.S;
  if (!S.up || S.face) return;
  S.face = true;
  save();
  sfx.plFlip();
  drawDeck(true);
  mark();
  armHint();
}
function tapSquare(k, i) {
  const S = G.S, q = S.boards[k][i], sq = E.boards[k].sqs[i], ph = phase();
  if (ph === 'done' || ph === '') return;
  hideHand();
  if (q.c) { if (!REDUCED && sq.cover) sq.cover.animate([{ scale: '1' }, { scale: '1.06' }, { scale: '1' }], { duration: 260, easing: 'ease-out' }); return; }
  if (ph === 'deck') { nudgeDeck(); return; }
  if (keySq(S, q.p) === keyCard(S, S.up)) { cover(k, i); return; }
  // not this one: a soft uh-oh, the card wiggles, and a card still calling turns over to help
  sfx.oops();
  if (!REDUCED) sq.el.animate([{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], { duration: 380 });
  wiggle(E.card);
  if (ph === 'call') later(faceUp, 300);
  armHint();
}
function cover(k, i) {
  const S = G.S, q = S.boards[k][i], id = S.up;
  q.c = id;
  q.t = tilt();
  S.up = null;
  S.face = true;
  G.callGen++;
  const done = allCovered(S);
  save();
  if (done) E.done.won();
  const n = S.boards.reduce((a, b) => a + b.filter((x) => x.c).length, 0);
  drawSquare(k, i, true);
  fly(k, i, id, () => {
    const sq = E.boards[k] && E.boards[k].sqs[i];
    if (sq && sq.cover) { sq.cover.classList.remove('landing'); if (!REDUCED) sq.cover.animate([{ scale: '1.12' }, { scale: '0.96', offset: 0.6 }, { scale: '1' }], { duration: 300, easing: 'ease-out' }); }
    if (!G.away) sfx.plLay(n);
  });
  drawDeck();
  mark();
  clearTimeout(G.hintT);
  hideHand();
  if (done) later(() => finish(true), REDUCED ? 300 : 800);
  else armHint();
}
// The card flies from the pile to its square, turning to face that board's player.
function fly(k, i, id, landed) {
  const g = G.geo, sq = E.boards[k].sqs[i];
  if (REDUCED || !g) { landed(); return; }
  const st = E.stage.getBoundingClientRect(), r = sq.el.getBoundingClientRect(), seat = SEATING[G.S.players][k];
  const to = { x: r.left + r.width / 2 - st.left, y: r.top + r.height / 2 - st.top }, from = g.deck;
  const f = document.createElement('div');
  f.className = 'pl-fly';
  f.style.width = f.style.height = g.dc + 'px';
  f.append(faceEl(id, g.dc, G.S.mode));
  E.stage.append(f);
  const a = TURN[seat] + G.S.boards[k][i].t, s1 = (g.s * 0.92) / g.dc;
  const T = (x, y, ang, sc) => `translate(${(x - g.dc / 2).toFixed(1)}px, ${(y - g.dc / 2).toFixed(1)}px) rotate(${ang}deg) scale(${sc})`;
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const run = f.animate([{ transform: T(from.x, from.y, 0, 1) }, { transform: T(mx, my, a * 0.6, (1 + s1) / 2 + 0.08), offset: 0.55 }, { transform: T(to.x, to.y, a, s1) }],
    { duration: 520, easing: 'ease-in-out' });
  let over = false;
  const end = () => { if (over) return; over = true; f.remove(); G.flights.delete(end); landed(); };
  G.flights.add(end);
  run.onfinish = end;
  run.oncancel = end;
}
function finish(fresh) {
  if (!G || phase() !== 'done') return;
  clearTimeout(G.hintT);
  hideHand();
  mark();
  if (fresh) {
    sfx.fanfare();
    confetti([...PLAYERS.slice(0, G.S.players).map((p) => p.c), '#FFC83D', '#FFFFFF']);
    later(() => say(doneMsg()), 300);
    if (!REDUCED) E.boards.forEach((b, k) => later(() => b.el.animate([{ scale: '1' }, { scale: '1.04' }, { scale: '1' }], { duration: 420, easing: 'ease-out' }), 150 + k * 140));
  }
  E.done.show(doneMsg(), fresh);
}
function wiggle(el) { if (!REDUCED) el.animate([{ rotate: '0deg' }, { rotate: '-8deg' }, { rotate: '7deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 460, easing: 'ease-in-out' }); }
function nudgeDeck() { if (!REDUCED) E.card.animate([{ scale: '1' }, { scale: '1.1' }, { scale: '0.97' }, { scale: '1' }], { duration: 420, easing: 'ease-out' }); }

/* ---------- hints: the hand shows the pile, or the square the card goes on ---------- */
function firstMatch() {
  const S = G.S;
  if (!S.up) return null;
  for (let k = 0; k < S.boards.length; k++) for (let i = 0; i < S.boards[k].length; i++) {
    const q = S.boards[k][i];
    if (!q.c && keySq(S, q.p) === keyCard(S, S.up)) return E.boards[k].sqs[i].el;
  }
  return null;
}
function hint() {
  if (!G || G.away || !G.geo || E.screen.hidden) return;
  const ph = phase();
  if (ph === 'deck') {
    nudgeDeck();
    showHand({ tap: E.card, size: Math.max(60, G.geo.s * 0.4) });
    if (G.hints <= 1) say(W.tap);
  } else if (ph === 'up' || ph === 'call') {
    const el = firstMatch();
    if (!el) return;
    if (!REDUCED) el.animate([{ scale: '1' }, { scale: '1.08' }, { scale: '1' }, { scale: '1.08' }, { scale: '1' }], { duration: 900, easing: 'ease-in-out' });
    showHand({ tap: el, size: Math.max(60, G.geo.s * 0.4) });
    if (G.hints <= 1) announce();
  }
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hintT);
  if (G.hints >= 3 || phase() === 'done') return;
  G.hintT = setTimeout(() => {
    if (!G || G.away || E.screen.hidden) return;
    G.hints++;
    hint();
    armHint();
  }, G.hints ? 20000 : 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

/* ---------- timers that stop when she leaves ---------- */
function later(fn, ms) {
  const g = G;
  if (!g) return null;
  const t = { id: 0 };
  t.id = setTimeout(() => { g.timers.delete(t); if (!g.away) fn(); }, ms);
  g.timers.add(t);
  return t;
}
function stopAll() {
  if (!G) return;
  G.timers.forEach((t) => clearTimeout(t.id));
  G.timers.clear();
  clearTimeout(G.hintT);
  G.callGen++;
  hideHand();
  // cards in the air land at once
  [...G.flights].forEach((end) => end());
  E.stage.querySelectorAll('.pl-fly').forEach((f) => f.remove());
}

/* ---------- taps ---------- */
function nearestSq(board, x, y) {
  let best = null, bd = Infinity;
  board.querySelectorAll('.pl-sq').forEach((s) => {
    const r = s.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    if (d < bd) { bd = d; best = s; }
  });
  return best;
}
function onDown(e) {
  if (!G || !G.S || !G.geo || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (performance.now() - G.shownAt < 350) return;   // the second tap of a double tap that opened the game
  poke();
  const t = e.target;
  if (t.closest('.pl-deck')) { e.preventDefault(); tapDeck(); return; }
  let sq = t.closest('.pl-sq');
  if (!sq) { const b = t.closest('.pl-board'); if (b) sq = nearestSq(b, e.clientX, e.clientY); }
  if (sq) { e.preventDefault(); tapSquare(+sq.dataset.board, +sq.dataset.i); return; }
  // a near miss of the pile counts
  if (!E.deck.hidden) {
    const r = E.deck.getBoundingClientRect();
    if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.75) { e.preventDefault(); tapDeck(); }
  }
}
function onKey(e) {
  if (!G || !E || E.screen.hidden || e.repeat || e.metaKey || e.ctrlKey) return;
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === E.deck) { e.preventDefault(); tapDeck(); }
}

/* ---------- the bar ---------- */
function renderTools() {
  if (!E) return;
  const lvl = G && G.S ? G.S.level : savedLevel(), pl = G && G.S ? G.S.players : savedPlayers();
  renderSizes(E.levels, LEVELS, lvl, (x) => LEVEL_ICON[x.n], (x) => tr(W.levels[x.n]), (n) => { store.set('level', n); newRound(n, G && G.S ? G.S.players : savedPlayers()); });
  E.levels.setAttribute('aria-label', tr({ en: 'Level', pt: 'Nível' }));
  E.who.innerHTML = playersIcon(pl);
  E.who.dataset.n = pl;
  const say1 = pl === 1 ? tr(W.one) : tr(W.many, { n: pl });
  E.who.setAttribute('aria-label', say1);
  E.who.title = say1;
}
function nextPlayers() {
  const pl = (G && G.S ? G.S.players : savedPlayers()) % 4 + 1;
  store.set('players', pl);
  newRound(G && G.S ? G.S.level : savedLevel(), pl);
}
function resume() {
  G.away = false;
  renderTools();
  relayout();
  const ph = phase();
  if (ph === 'done') { if (E.done.el.hidden) E.done.show(doneMsg(), false); return; }
  // a card that was calling when she left shows its face now
  if (ph === 'call') faceUp();
  armHint();
}

addGame({
  id: 'picture-lotto',
  name: { en: 'Picture Lotto', pt: 'Loto de Imagens' },
  tile: { color: '#FFE6D2', art: TILE },
  css: `
    #game-picture-lotto .play-stage { touch-action: none; }
    #game-picture-lotto .pl-board { position: absolute; left: 0; top: 0; box-sizing: border-box; border-radius: var(--br, 30px); background: var(--c);
      box-shadow: 0 0 0 3px #2A3350, 0 7px 0 3px rgba(42, 51, 80, .16); }
    #game-picture-lotto .pl-board::before { content: ""; position: absolute; inset: 6px; border-radius: calc(var(--br, 30px) - 4px); border: 3px dashed rgba(255, 255, 255, .7); pointer-events: none; }
    #game-picture-lotto .pl-sq { position: absolute; box-sizing: border-box; border-radius: 18%; background: #FFFFFF; border: 3px solid #2A3350;
      display: grid; place-items: center; cursor: pointer; }
    #game-picture-lotto .pl-art { display: block; pointer-events: none; }
    #game-picture-lotto span.pl-art svg { display: block; width: 100%; height: 100%; }
    #game-picture-lotto .pl-cover { position: absolute; inset: 3.5%; pointer-events: none; filter: drop-shadow(0 4px 0 rgba(42, 51, 80, .28)); }
    #game-picture-lotto .pl-cover.landing { visibility: hidden; }
    #game-picture-lotto .pl-face { position: absolute; inset: 0; box-sizing: border-box; display: grid; place-items: center; border-radius: 17%; background: #FFFFFF;
      border: 5px solid #FFC83D; box-shadow: 0 0 0 3px #2A3350; }
    #game-picture-lotto .pl-swap { position: absolute; right: -9%; top: -9%; width: 34%; height: 34%; }
    #game-picture-lotto .pl-swap svg { display: block; width: 100%; height: 100%; }
    #game-picture-lotto .pl-deck { position: absolute; left: 0; top: 0; z-index: 5; cursor: pointer; touch-action: none; }
    #game-picture-lotto .pl-pile, #game-picture-lotto .pl-card { position: absolute; inset: 0; }
    #game-picture-lotto .pl-back { position: absolute; inset: 0; border-radius: 17%; box-shadow: 0 0 0 3px #2A3350; }
    #game-picture-lotto .pl-back svg, #game-picture-lotto .pl-card > svg { display: block; width: 100%; height: 100%; }
    #game-picture-lotto .pl-card { border-radius: 17%; box-shadow: 0 0 0 3px #2A3350; }
    #game-picture-lotto .pl-deck.up .pl-card { box-shadow: none; animation: pl-glow 1.8s ease-in-out infinite; border-radius: 17%; }
    @keyframes pl-glow { 0%, 100% { filter: drop-shadow(0 0 6px rgba(255, 200, 61, .8)); } 50% { filter: drop-shadow(0 0 16px rgba(255, 200, 61, 1)); } }
    #game-picture-lotto .pl-deck.ready .pl-card { animation: pl-ready 2.6s ease-in-out infinite; }
    @keyframes pl-ready { 0%, 76%, 100% { transform: none; } 84% { transform: rotate(-4deg) scale(1.03); } 92% { transform: rotate(3deg) scale(1.03); } }
    #game-picture-lotto .pl-callmark { position: absolute; left: 18%; top: 14%; width: 64%; height: 64%; animation: pl-call 1.2s ease-in-out infinite; }
    #game-picture-lotto .pl-callmark svg { display: block; width: 100%; height: 100%; }
    @keyframes pl-call { 50% { transform: scale(1.08); } }
    @media (prefers-reduced-motion: reduce) {
      #game-picture-lotto .pl-deck.up .pl-card { animation: none; filter: drop-shadow(0 0 10px rgba(255, 200, 61, 1)); }
      #game-picture-lotto .pl-deck.ready .pl-card, #game-picture-lotto .pl-callmark { animation: none; }
    }
    #game-picture-lotto .pl-fly { position: absolute; left: 0; top: 0; z-index: 9; pointer-events: none; }
    #game-picture-lotto .pl-who svg { width: 34px; height: 34px; }
    #game-picture-lotto .game-tools .sizes { gap: 6px; flex-wrap: nowrap; }
    #game-picture-lotto .tools .size { padding: 4px 7px; }
  `,
  sounds: {
    // a card turned over: a flick and a little chirp
    plFlip: (m, t0) => { hiss(m, t0, { f: 1200, to: 3200, q: 1.2, vol: 0.5, dur: 0.11 }); bubble(m, t0 + 0.07, 880, 0.06); },
    // a card laid on its square: a soft pat, and a note that climbs as the boards fill
    plLay: (m, t0, n) => { blip(m, t0, { f: 240, to: 140, vol: 0.24, dur: 0.09, rise: 0.002 }); mallet(m, t0 + 0.03, penta(n % 11), 0.16, 0.5); bell(m, t0 + 0.1, penta((n % 11) + 4), 0.03, 0.6); },
    // the cards dealt
    plDeal: (m, t0) => { for (let i = 0; i < 5; i++) hiss(m, t0 + i * 0.07, { f: 1500 + i * 220, to: 2800, q: 1, vol: 0.1, dur: 0.07, rise: 0.01 }); },
  },
  build(el) {
    E = el;
    E.boards = [];
    E.deck = document.createElement('div');
    E.deck.className = 'pl-deck';
    E.deck.tabIndex = 0;
    E.deck.setAttribute('role', 'button');
    E.pile = document.createElement('div');
    E.pile.className = 'pl-pile';
    E.card = document.createElement('div');
    E.card.className = 'pl-card';
    E.deck.append(E.pile, E.card);
    el.stage.append(E.deck);
    E.who = document.createElement('button');
    E.who.type = 'button';
    E.who.className = 'btn icon pl-who';
    E.who.addEventListener('click', nextPlayers);
    E.levels = document.createElement('div');
    E.levels.className = 'sizes';
    E.levels.setAttribute('role', 'radiogroup');
    el.tools.append(E.who, E.levels);
    E.done = donePanel(el.tray, [{ label: W.again, icon: 'reset', primary: true, onClick: () => { if (G && G.S) newRound(G.S.level, G.S.players); } }]);
    G = { S: null, geo: null, timers: new Set(), flights: new Set(), hintT: 0, hints: 0, callGen: 0, away: false, shownAt: 0, taught: false, taughtMatch: false };
    el.stage.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    onLang(() => { renderTools(); if (G.S) labels(); });
  },
  show() {
    G.shownAt = performance.now();
    if (G.S) { resume(); return; }
    G.away = false;
    if (!restore()) newRound(savedLevel(), savedPlayers());
  },
  hide() {
    if (!G) return;
    G.away = true;
    stopAll();
    hush();
    // wiggles and bounces end where they would have (the glow and the pile's nudge are the page's own, and stay)
    try { E.stage.getAnimations({ subtree: true }).forEach((a) => { if (window.CSSAnimation && a instanceof CSSAnimation) return; try { a.finish(); } catch (e) { a.cancel(); } }); } catch (e) { /* nothing running */ }
  },
  layout() { relayout(); },
  away() { if (!G) return; G.away = true; stopAll(); save(); },
  back() { if (G && G.S && !E.screen.hidden) resume(); },
});
