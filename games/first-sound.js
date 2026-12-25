// games/first-sound.js: First-Sound Hunt. Listening games with pictures, in her language: drum the beats (syllables)
// of a word and find the picture that rhymes (4), find the picture that starts like a word (5), and spell a short
// word with letter tiles (6+). The voice only ever says whole words, never sounds on their own.
const store = gameStore('first-sound');
let F = null;   // this game's state while it is open

/* ---------- the words ----------
   Each: [word, picture (a sticker, or one of ART below), its beats split by '-', its rhyme, how it starts, 1 if it's
   short enough to spell]. Words rhyme when their rhymes match. "How it starts" is the sound, not the letter: cat and
   key both start with k, and a blend (sn, tr) only matches the same blend. Words that start with a vowel don't
   play the first-sound game (''). */
const WORDS = {
  en: [
    ['cat', 'kitten', 'cat', 'at', 'k', 1], ['hat', 'hat', 'hat', 'at', 'h', 1], ['dog', 'puppy', 'dog', 'og', 'd', 1], ['frog', 'frog', 'frog', 'og', 'fr', 1],
    ['bee', 'bee', 'bee', 'ee', 'b', 1], ['tree', 'tree', 'tree', 'ee', 'tr', 0], ['key', 'key', 'key', 'ee', 'k', 1], ['star', 'star', 'star', 'ar', 'st', 1],
    ['car', 'car', 'car', 'ar', 'k', 1], ['house', 'house', 'house', 'ouse', 'h', 0], ['mouse', 'mouse', 'mouse', 'ouse', 'm', 0], ['moon', 'moon', 'moon', 'oon', 'm', 1],
    ['spoon', 'spoon', 'spoon', 'oon', 'sp', 0], ['balloon', 'balloon', 'bal-loon', 'oon', 'b', 0], ['snake', 'snake', 'snake', 'ake', 'sn', 0],
    ['cake', 'cake', 'cake', 'ake', 'k', 1], ['cupcake', 'cupcake', 'cup-cake', 'ake', 'k', 0], ['boat', 'boat', 'boat', 'oat', 'b', 1], ['goat', 'goat', 'goat', 'oat', 'g', 1],
    ['whale', 'whale', 'whale', 'ale', 'w', 0], ['snail', 'snail', 'snail', 'ale', 'sn', 0], ['sun', 'sun', 'sun', 'un', 's', 1], ['sock', 'sock', 'sock', 'ock', 's', 1],
    ['fish', 'fish', 'fish', 'ish', 'f', 1], ['duck', 'duckling', 'duck', 'uck', 'd', 1], ['ball', 'ball', 'ball', 'all', 'b', 1], ['kite', 'kite', 'kite', 'ite', 'k', 1],
    ['bird', 'bird', 'bird', 'ird', 'b', 1], ['heart', 'heart', 'heart', 'art', 'h', 0], ['hand', 'hand', 'hand', 'and', 'h', 1], ['shoe', 'shoe', 'shoe', 'oo', 'sh', 0],
    ['sheep', 'sheep', 'sheep', 'eep', 'sh', 0], ['drum', 'drum', 'drum', 'um', 'dr', 1], ['train', 'train', 'train', 'ain', 'tr', 0],
    ['bunny', 'bunny', 'bun-ny', 'unny', 'b', 0], ['rainbow', 'rainbow', 'rain-bow', 'ow', 'r', 0], ['rocket', 'rocket', 'rock-et', 'ocket', 'r', 0],
    ['turtle', 'turtle', 'tur-tle', 'urtle', 't', 0], ['teddy', 'teddy', 'ted-dy', 'eddy', 't', 0], ['mermaid', 'mermaid', 'mer-maid', 'aid', 'm', 0],
    ['candle', 'candle', 'can-dle', 'andle', 'k', 0], ['castle', 'castle', 'cas-tle', 'astle', 'k', 0], ['present', 'present', 'pres-ent', 'ent', 'pr', 0],
    ['princess', 'princess', 'prin-cess', 'ess', 'pr', 0], ['donut', 'donut', 'do-nut', 'ut', 'd', 0], ['snowman', 'snowman', 'snow-man', 'an', 'sn', 0],
    ['flower', 'flower', 'flow-er', 'ower', 'fl', 0], ['butterfly', 'butterfly', 'but-ter-fly', 'y', 'b', 0], ['ladybug', 'ladybug', 'la-dy-bug', 'ug', 'l', 0],
    ['dinosaur', 'dinosaur', 'di-no-saur', 'aur', 'd', 0], ['unicorn', 'unicorn', 'u-ni-corn', 'orn', '', 0],
  ],
  pt: [
    ['gato', 'kitten', 'ga-to', 'ato', 'g', 1], ['pato', 'duckling', 'pa-to', 'ato', 'p', 1], ['rato', 'mouse', 'ra-to', 'ato', 'R', 1], ['sapato', 'shoe', 'sa-pa-to', 'ato', 's', 0],
    ['cão', 'puppy', 'cão', 'ão', 'k', 1], ['mão', 'hand', 'mão', 'ão', 'm', 1], ['balão', 'balloon', 'ba-lão', 'ão', 'b', 0], ['coração', 'heart', 'co-ra-ção', 'ão', 'k', 0],
    ['foguetão', 'rocket', 'fo-gue-tão', 'ão', 'f', 0], ['sol', 'sun', 'sol', 'ol', 's', 1], ['caracol', 'snail', 'ca-ra-col', 'ol', 'k', 0],
    ['abelha', 'bee', 'a-be-lha', 'elha', '', 0], ['ovelha', 'sheep', 'o-ve-lha', 'elha', '', 0], ['sereia', 'mermaid', 'se-rei-a', 'eia', 's', 0],
    ['baleia', 'whale', 'ba-lei-a', 'eia', 'b', 0], ['meia', 'sock', 'mei-a', 'eia', 'm', 1], ['estrela', 'star', 'es-tre-la', 'ela-e', '', 0],
    ['vela', 'candle', 've-la', 'ela-E', 'v', 1], ['planeta', 'planet', 'pla-ne-ta', 'eta', 'pl', 0], ['borboleta', 'butterfly', 'bor-bo-le-ta', 'eta', 'b', 0],
    ['joaninha', 'ladybug', 'jo-a-ni-nha', 'inha', '', 0], ['varinha', 'wand', 'va-ri-nha', 'inha', 'v', 0], ['flor', 'flower', 'flor', 'or', 'fl', 1],
    ['tambor', 'drum', 'tam-bor', 'or', 't', 0], ['gelado', 'ice-cream', 'ge-la-do', 'ado', '', 0], ['dado', 'die', 'da-do', 'ado', 'd', 1],
    ['bola', 'ball', 'bo-la', 'ola', 'b', 1], ['bolo', 'cake', 'bo-lo', 'olo', 'b', 1], ['sapo', 'frog', 'sa-po', 'apo', 's', 1], ['casa', 'house', 'ca-sa', 'asa', 'k', 1],
    ['carro', 'car', 'car-ro', 'arro', 'k', 0], ['peixe', 'fish', 'pei-xe', 'eixe', 'p', 0], ['lua', 'moon', 'lu-a', 'ua', 'l', 1], ['chave', 'key', 'cha-ve', 'ave', 'S', 0],
    ['chapéu', 'hat', 'cha-péu', 'éu', 'S', 0], ['barco', 'boat', 'bar-co', 'arco', 'b', 0], ['cabra', 'goat', 'ca-bra', 'abra', 'k', 0], ['cobra', 'snake', 'co-bra', 'obra', 'k', 1],
    ['colher', 'spoon', 'co-lher', 'er', 'k', 0], ['coroa', 'crown', 'co-ro-a', 'oa', 'k', 0], ['comboio', 'train', 'com-boi-o', 'oio', 'k', 0],
    ['coelho', 'bunny', 'co-e-lho', 'elho', 'k', 0], ['tartaruga', 'turtle', 'tar-ta-ru-ga', 'uga', 't', 0], ['dinossauro', 'dinosaur', 'di-nos-sau-ro', 'auro', 'd', 0],
    ['princesa', 'princess', 'prin-ce-sa', 'esa', 'pr', 0], ['castelo', 'castle', 'cas-te-lo', 'elo', 'k', 0], ['papagaio', 'kite', 'pa-pa-gai-o', 'aio', 'p', 0],
    ['urso', 'teddy', 'ur-so', 'urso', '', 1], ['árvore', 'tree', 'ár-vo-re', 'ore', '', 0], ['pássaro', 'bird', 'pás-sa-ro', 'aro', 'p', 0],
  ],
};
const entry = ([w, pic, syl, rh, fs, spell]) => ({ w, pic, syl: syl.split('-'), rh, fs, spell: !!spell });
const LISTS = { en: WORDS.en.map(entry), pt: WORDS.pt.map(entry) };
const words = () => LISTS[lang === 'pt' ? 'pt' : 'en'];
const find = (w) => words().find((e) => e.w === w);

/* ---------- pictures: the stickers, and these, drawn in the same style ---------- */
const OL = 'stroke="#2A3350" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const eye = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2A3350"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.38}" r="${r * 0.34}" fill="#fff"/>`;
const blush = (x, y, rx = 4.4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.6}" fill="#FF9DB5"/>`;
const smile = (x, y, w = 8) => `<path d="M${x - w / 2} ${y}q${w / 2} ${w * 0.55} ${w} 0" fill="none" stroke="#2A3350" stroke-width="2.6" stroke-linecap="round"/>`;
const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
const ART = {
  hat: `<ellipse cx="50" cy="74" rx="44" ry="12" fill="#7646D6" ${OL}/>
    <path d="M26 74V30q0-7 7-7h34q7 0 7 7v44q-24 10-48 0z" fill="#8E5CE6" ${OL}/>
    <path d="M26 56q24 8 48 0v12q-24 8-48 0z" fill="#F06BA8" ${OL}/>
    <circle cx="63" cy="62" r="6.5" fill="#FFD447" ${OL}/><circle cx="63" cy="62" r="2.2" fill="#FF8A33"/>${shine('M33 30v18')}`,
  key: `<path d="M44 42h46v12h-6v12h-9V54h-6v9h-9v-9H44z" fill="#FFD447" ${OL}/>
    <circle cx="30" cy="48" r="21" fill="#FFD447" ${OL}/><circle cx="23" cy="48" r="6.5" fill="#fff" ${OL}/>
    ${eye(33, 41, 2.8)}${eye(40, 47, 2.8)}${blush(30, 58, 3.6)}${shine('M16 36q4-6 10-8')}`,
  mouse: `<path d="M70 82q24 4 20-16" fill="none" ${OL}/>
    <circle cx="27" cy="27" r="16" fill="#B8C0CF" ${OL}/><circle cx="73" cy="27" r="16" fill="#B8C0CF" ${OL}/>
    <circle cx="27" cy="27" r="9" fill="#FFB6C8"/><circle cx="73" cy="27" r="9" fill="#FFB6C8"/>
    <ellipse cx="50" cy="74" rx="24" ry="19" fill="#B8C0CF" ${OL}/><ellipse cx="50" cy="48" rx="25" ry="22" fill="#C9D0DD" ${OL}/>
    <ellipse cx="50" cy="77" rx="13" ry="11" fill="#E4E8F0"/>${eye(41, 45)}${eye(59, 45)}${blush(34, 54)}${blush(66, 54)}
    <circle cx="50" cy="55" r="3.6" fill="#F06BA8" stroke="#2A3350" stroke-width="2"/>
    <path d="M38 57l-14 -2M38 61l-13 3M62 57l14-2M62 61l13 3" stroke="#2A3350" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="38" cy="92" rx="8" ry="5" fill="#C9D0DD" ${OL}/><ellipse cx="62" cy="92" rx="8" ry="5" fill="#C9D0DD" ${OL}/>`,
  moon: `<path d="M58 10A40 40 0 1 0 90 66A32 32 0 0 1 58 10z" fill="#FFD447" ${OL}/>
    <path d="M28 50q5 4 10 0" fill="none" stroke="#2A3350" stroke-width="2.6" stroke-linecap="round"/>${blush(30, 60)}${smile(42, 66, 9)}
    <path d="M78 14l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#FFC83D" ${OL}/><circle cx="88" cy="40" r="3" fill="#FFC83D"/>${shine('M20 40q2-12 12-20')}`,
  spoon: `<g transform="rotate(-38 50 52)"><rect x="44" y="48" width="12" height="48" rx="6" fill="#B8C0CF" ${OL}/>
    <ellipse cx="50" cy="28" rx="17" ry="23" fill="#D5DCE8" ${OL}/><ellipse cx="50" cy="30" rx="10" ry="15" fill="#E9EDF4"/>${shine('M42 16q-3 6-2 14')}</g>`,
  snake: `<path d="M14 84q22 10 34-6t-10-30 2-30 40 6" fill="none" stroke="#2A3350" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14 84q22 10 34-6t-10-30 2-30 40 6" fill="none" stroke="#6CCB5F" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 86l4-6M40 80l-2-7M40 52l7-4M38 30l6 4M56 20l2 7" stroke="#3E9E45" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M90 34l7-3M90 34l7 3" stroke="#EF3E5C" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="80" cy="30" rx="13" ry="11" fill="#6CCB5F" ${OL}/>${eye(77, 26, 2.8)}${eye(85, 26, 2.8)}${blush(74, 34, 3.4)}`,
  cake: `<ellipse cx="50" cy="86" rx="44" ry="8" fill="#D5DCE8" ${OL}/><rect x="14" y="56" width="72" height="28" rx="7" fill="#F7A8C4" ${OL}/>
    <rect x="25" y="34" width="50" height="24" rx="7" fill="#FFF1D6" ${OL}/>
    <path d="M14 64q6 8 12 0t12 0 12 0 12 0 12 0 12 0v-1q0-7-7-7H21q-7 0-7 7z" fill="#fff" ${OL}/>
    <rect x="46" y="16" width="8" height="19" rx="3" fill="#4BA6E6" ${OL}/><path d="M50 3c6 6 6 11 0 13c-6-2-6-7 0-13z" fill="#FFC83D" ${OL}/>
    <circle cx="33" cy="45" r="3" fill="#EF3E5C"/><circle cx="50" cy="48" r="3" fill="#57C15A"/><circle cx="67" cy="45" r="3" fill="#8E5CE6"/>
    ${eye(42, 73, 2.8)}${eye(58, 73, 2.8)}${smile(50, 77, 7)}`,
  boat: `<path d="M8 88q8-6 16 0t16 0 16 0 16 0 16 0" fill="none" stroke="#4BA6E6" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 10v58" fill="none" ${OL}/><path d="M54 14q30 22 30 50H54z" fill="#fff" ${OL}/><path d="M46 24q-22 18-24 40h24z" fill="#FFD447" ${OL}/>
    <path d="M50 10l14 5-14 5z" fill="#EF3E5C" ${OL}/><path d="M10 66h80l-11 17H21z" fill="#EF3E5C" ${OL}/>
    ${eye(38, 73, 2.6)}${eye(50, 73, 2.6)}${smile(44, 76, 6)}<circle cx="70" cy="74" r="4" fill="#fff" ${OL}/>`,
  goat: `<path d="M34 24q-6-18-22-16 10 6 12 20z" fill="#C9A27A" ${OL}/><path d="M66 24q6-18 22-16-10 6-12 20z" fill="#C9A27A" ${OL}/>
    <ellipse cx="18" cy="40" rx="14" ry="7" transform="rotate(20 18 40)" fill="#E9E2D4" ${OL}/><ellipse cx="82" cy="40" rx="14" ry="7" transform="rotate(-20 82 40)" fill="#E9E2D4" ${OL}/>
    <path d="M46 76q4 18 8 0z" fill="#E9E2D4" ${OL}/><path d="M28 30q22-14 44 0 6 26-4 44-18 12-36 0-10-18-4-44z" fill="#F6F2EA" ${OL}/>
    <ellipse cx="50" cy="66" rx="12" ry="9" fill="#F7D3D3"/>${eye(40, 46)}${eye(60, 46)}${blush(33, 56)}${blush(67, 56)}
    <path d="M46 64h0M54 64h0" stroke="#2A3350" stroke-width="4" stroke-linecap="round"/>${smile(50, 70, 7)}`,
  whale: `<path d="M44 22q-4-10 4-14M52 20q2-10 10-10M48 22v-14" fill="none" stroke="#7FD1FF" stroke-width="4" stroke-linecap="round"/>
    <path d="M10 58q0-30 36-30 28 0 38 22l8-12q6 16-2 26 6 8 0 16l-9-6q-12 16-37 16-34 0-34-32z" fill="#4BA6E6" ${OL}/>
    <path d="M14 66q16 22 56 8-12 12-30 12-20 0-26-20z" fill="#BFE3FA" ${OL}/>${eye(30, 54)}${blush(22, 62)}${smile(38, 62, 8)}${shine('M24 38q8-6 18-6')}`,
  snail: `<path d="M8 84q0-8 10-8h50q14 0 18-14q8 6 6 16-2 10-18 10H14q-6 0-6-4z" fill="#FFE08A" ${OL}/><path d="M80 62L76 34M88 64l6-26" fill="none" ${OL}/>
    <circle cx="76" cy="32" r="5" fill="#FFE08A" ${OL}/><circle cx="94" cy="36" r="5" fill="#FFE08A" ${OL}/>
    <circle cx="76" cy="32" r="2" fill="#2A3350"/><circle cx="94" cy="36" r="2" fill="#2A3350"/><circle cx="44" cy="52" r="28" fill="#F28B6C" ${OL}/>
    <path d="M44 52m-4 0a4 4 0 1 1 8 0a9 9 0 1 1-18 0a14 14 0 1 1 28 0a19 19 0 1 1-38 0" fill="none" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
    ${blush(84, 74, 3.6)}${smile(90, 70, 6)}`,
  sock: `<path d="M34 8h32v48l20 12q12 8 4 20-8 10-22 2L40 74q-6-4-6-12z" fill="#fff" ${OL}/><path d="M34 8h32v12H34z" fill="#EF3E5C" ${OL}/>
    <path d="M35 30h30v8H35zM35 46h30v8H35z" fill="#4BA6E6"/><path d="M71 74l13-8q10 6 6 16-4 8-13 5z" fill="#EF3E5C" ${OL}/>
    <path d="M34 62q0 8 6 12l12 7q2-10-6-16z" fill="#EF3E5C" ${OL}/>`,
  shoe: `<path d="M10 70q0-24 12-34l22-4q6 10 14 12 18 4 30 12 8 6 8 14v4H10z" fill="#4BA6E6" ${OL}/>
    <path d="M8 70h88v6q0 8-8 8H16q-8 0-8-8z" fill="#fff" ${OL}/><path d="M68 56q16 4 22 12v2H64q-4-8 4-14z" fill="#fff" ${OL}/>
    <path d="M42 42l10 8M38 50l12 6M34 58l12 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <path d="M20 44q4-6 10-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`,
  sheep: (() => {
    const puffs = [[28, 42], [44, 32], [60, 32], [74, 42], [78, 58], [66, 70], [48, 72], [30, 68], [22, 56], [50, 52]];
    return `<rect x="30" y="68" width="9" height="22" rx="4" fill="#4F5D7C" ${OL}/><rect x="60" y="68" width="9" height="22" rx="4" fill="#4F5D7C" ${OL}/>
      ${puffs.slice(0, -1).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#2A3350"/>`).join('')}
      ${puffs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12.5" fill="#fff"/>`).join('')}
      <ellipse cx="18" cy="42" rx="9" ry="5" transform="rotate(25 18 42)" fill="#4F5D7C" ${OL}/><ellipse cx="22" cy="50" rx="13" ry="16" fill="#5E6B8A" ${OL}/>
      ${eye(17, 48, 2.8)}${eye(27, 48, 2.8)}${blush(14, 56, 3.2)}${blush(30, 56, 3.2)}`;
  })(),
  hand: `<path d="M30 94V60L16 46q-6-7 0-12 6-4 12 2l8 8V18q0-7 7-7t7 7v24-28q0-7 7-7t7 7v28-22q0-7 7-7t7 7v26-14q0-7 7-7t7 7v34q0 32-30 32H38q-8 0-8-8z" fill="#FFD3B0" ${OL}/>
    <path d="M50 42v10M64 42v10M78 46v8" stroke="#E8A882" stroke-width="2.6" stroke-linecap="round"/>${blush(48, 74, 5)}${blush(74, 74, 5)}${eye(54, 66, 3)}${eye(68, 66, 3)}${smile(61, 72, 7)}`,
  drum: `<path d="M28 8l20 30M74 8L56 36" stroke="#2A3350" stroke-width="9" stroke-linecap="round"/><path d="M28 8l20 30M74 8L56 36" stroke="#D9A066" stroke-width="5" stroke-linecap="round"/>
    <circle cx="28" cy="8" r="6" fill="#FFF7E6" ${OL}/><circle cx="74" cy="8" r="6" fill="#FFF7E6" ${OL}/>
    <path d="M14 44v32q0 14 36 14t36-14V44z" fill="#EF3E5C" ${OL}/>
    <path d="M14 50l12 34 12-34 12 36 12-36 12 34 12-34" fill="none" stroke="#FFD447" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M14 76q0 14 36 14t36-14" fill="none" stroke="#2A3350" stroke-width="9"/><path d="M14 76q0 14 36 14t36-14" fill="none" stroke="#FFD447" stroke-width="4.5"/>
    <ellipse cx="50" cy="44" rx="36" ry="12" fill="#FFF7E6" ${OL}/>`,
  candle: `<ellipse cx="50" cy="88" rx="28" ry="8" fill="#FFD447" ${OL}/><rect x="36" y="34" width="28" height="54" rx="5" fill="#B98CFF" ${OL}/>
    <path d="M36 42q0 10 5 10t5-8q0 14 5 14t5-14q2 6 8 6v-8q0-8-6-8H42q-6 0-6 8z" fill="#E3D1FF" ${OL}/>
    <path d="M50 34v-7" stroke="#2A3350" stroke-width="3" stroke-linecap="round"/>
    <path d="M50 6c8 8 8 16 0 20c-8-4-8-12 0-20z" fill="#FFC83D" ${OL}/><path d="M50 15c3 3 3 6 0 8c-3-2-3-5 0-8z" fill="#FF8A33"/>${eye(44, 66, 2.6)}${eye(56, 66, 2.6)}${smile(50, 70, 6)}`,
  die: `<path d="M18 36l32-16 32 16-32 16z" fill="#FF6B81" ${OL}/><path d="M18 36v36l32 16V52z" fill="#EF3E5C" ${OL}/><path d="M82 36v36L50 88V52z" fill="#C92E4A" ${OL}/>
    <ellipse cx="50" cy="36" rx="5" ry="3" fill="#fff"/><ellipse cx="27" cy="50" rx="3.4" ry="4.4" fill="#fff"/><ellipse cx="41" cy="72" rx="3.4" ry="4.4" fill="#fff"/>
    <ellipse cx="73" cy="50" rx="3.4" ry="4.4" fill="#fff"/><ellipse cx="66" cy="62" rx="3.4" ry="4.4" fill="#fff"/><ellipse cx="59" cy="74" rx="3.4" ry="4.4" fill="#fff"/>`,
};
const svg100 = (inner) => `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
// A pointing hand that shows her what to do: its fingertip is at (52, 96).
const HAND_PARTS = `<rect x="15" y="4" width="18" height="52" rx="9"/><rect x="13" y="38" width="50" height="48" rx="16"/>
  <rect x="31" y="34" width="12" height="24" rx="6"/><rect x="41" y="37" width="12" height="21" rx="6"/><rect x="51" y="42" width="11" height="18" rx="5.5"/>
  <ellipse cx="14" cy="64" rx="9" ry="14" transform="rotate(-25 14 64)"/>`;
const HAND = `<svg viewBox="0 0 76 100" aria-hidden="true"><g transform="rotate(180 38 50)">
  <g fill="#2A3350" stroke="#2A3350" stroke-width="6" stroke-linejoin="round">${HAND_PARTS}</g><g fill="#FFE0C4">${HAND_PARTS}</g>
  <path d="M42 44v9M52 47v8M20 14q0-5 4-6" fill="none" stroke="#2A3350" stroke-width="2" stroke-linecap="round"/>
  <path d="M20 14q0-5 4-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <rect x="17" y="82" width="42" height="16" rx="5" fill="#4BA6E6" stroke="#2A3350" stroke-width="3"/></g></svg>`;
const SPEAKER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path class="w1" d="M15.5 8.5a5 5 0 0 1 0 7"/><path class="w2" d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;

/* ---------- looks ---------- */
const PAINTS = ['#EF3E5C', '#FF8A33', '#F2B705', '#57C15A', '#4BA6E6', '#8E5CE6', '#F06BA8'];
const TILE_ART = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <g transform="rotate(8 82 40)"><rect x="56" y="10" width="54" height="56" rx="10" fill="#fff" ${INKLINE}/>
    <svg x="60" y="14" width="46" height="48" viewBox="0 0 100 100">${ART.key}</svg></g>
  <path d="M30 28q-12 10 0 20M20 20q-20 18 0 36" fill="none" stroke="#4BA6E6" stroke-width="5" stroke-linecap="round"/>
  <svg x="14" y="44" width="76" height="76" viewBox="0 0 100 100">${ART.drum}</svg>
  <path d="M100 76l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFC83D" ${INKLINE}/>
</svg>`;
function levelIcon(n) {
  let out;
  if (n === 4) out = `<svg x="13" y="0" width="38" height="40" viewBox="0 0 100 100">${ART.drum}</svg>`;
  else if (n === 5) {
    out = `<path d="M30 4c-9 0-15 6-15 14 0 5 3 8 5 10s3 7 8 8 8-3 8-7c0-3 3-5 5-8 1-2 2-4 2-6 0-6-5-11-13-11z" fill="#FFC9A8" stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 17c0-4 3-6 6-6s6 2 6 6c0 3-3 4-4 6" fill="none" stroke="#2A3350" stroke-width="2" stroke-linecap="round"/>
      <path d="M46 12q4 6 0 12M51 7q8 11 0 22" fill="none" stroke="#4BA6E6" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M12 12q-4 6 0 12M7 7q-8 11 0 22" fill="none" stroke="#4BA6E6" stroke-width="2.6" stroke-linecap="round"/>`;
  } else {
    const letters = 'abc';
    out = [0, 1, 2].map((i) => `<rect x="${2 + i * 20}" y="10" width="18" height="20" rx="5" fill="#FFD447" stroke="#2A3350" stroke-width="1.6"/>` +
      `<text x="${11 + i * 20}" y="25.5" text-anchor="middle" font-family="Grandstander, 'Chalkboard SE', sans-serif" font-weight="800" font-size="15" fill="#1E2944">${letters[i]}</text>`).join('');
  }
  return `<svg viewBox="0 0 62 40" aria-hidden="true">${out}</svg>`;
}

const CSS = `
#game-first-sound .size { padding: 6px 8px; }
#game-first-sound .tools .size svg { width: 46px; height: 30px; }
#game-first-sound .fs-el { position: absolute; left: 0; top: 0; }
#game-first-sound .fs-dots { display: flex; justify-content: center; gap: 10px; width: 100%; top: 8px; pointer-events: none; }
#game-first-sound .fs-dots i { width: 18px; height: 18px; border-radius: 50%; background: var(--track); box-shadow: inset 0 0 0 2px var(--edge); transition: background .3s ease, transform .3s ease; }
#game-first-sound .fs-dots i.on { background: var(--c); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .15); transform: scale(1.15); }
#game-first-sound .fs-dots i.now { box-shadow: 0 0 0 3px var(--ink); }
#game-first-sound .fs-card { appearance: none; border: 0; padding: 0; cursor: pointer; border-radius: 26px; background: var(--paper); box-shadow: var(--shadow);
  touch-action: manipulation; transition: scale .12s ease, opacity .3s ease, box-shadow .2s ease; }
#game-first-sound .fs-card:active:not(.out) { scale: .95; }
#game-first-sound .fs-pic { position: absolute; inset: 9%; display: grid; place-items: center; pointer-events: none; }
#game-first-sound .fs-pic svg { width: 100%; height: 100%; display: block; }
#game-first-sound .fs-mini { cursor: default; pointer-events: none; }
#game-first-sound .fs-card.lit { box-shadow: 0 0 0 6px var(--sun), var(--shadow); }
#game-first-sound .fs-card.right { box-shadow: 0 0 0 6px #57C15A, var(--shadow); }
#game-first-sound .fs-card.out { opacity: .4; cursor: default; }
#game-first-sound .fs-say { position: absolute; right: -10px; top: -10px; width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center;
  background: var(--sun); color: #1E2944; box-shadow: 0 0 0 3px var(--paper), var(--shadow); pointer-events: none; }
#game-first-sound .fs-say svg { width: 30px; height: 30px; }
#game-first-sound .fs-say.off { background: var(--track); color: var(--ink-soft); }
#game-first-sound .fs-say.talk .w1, #game-first-sound .fs-say.talk .w2 { animation: fs-wave .8s ease-in-out infinite alternate; }
#game-first-sound .fs-say.talk .w2 { animation-delay: .2s; }
@keyframes fs-wave { from { opacity: .2; } }
#game-first-sound .fs-word { position: absolute; left: -20px; right: -20px; top: calc(100% + 6px); text-align: center; pointer-events: none;
  font: 800 26px/1.1 var(--font-display); color: var(--ink); opacity: 0; transition: opacity .3s ease; }
#game-first-sound .fs-word.on { opacity: 1; }
#game-first-sound .fs-word b { color: #EF3E5C; }
#game-first-sound .fs-drum { appearance: none; border: 0; padding: 0; background: none; cursor: pointer; touch-action: manipulation; }
#game-first-sound .fs-drum svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 8px 10px rgba(30, 41, 68, .25)); }
#game-first-sound .fs-beats { display: flex; justify-content: center; align-items: flex-start; gap: 14px; pointer-events: none; }
#game-first-sound .fs-beat { position: relative; flex: none; width: 40px; height: 40px; border-radius: 50%; background: var(--c, #EF3E5C);
  box-shadow: inset 0 -4px 0 rgba(0, 0, 0, .15), 0 0 0 3px #2A3350; }
#game-first-sound .fs-beat.ghost { background: transparent; box-shadow: none; border: 3px dashed var(--ink-soft); }
#game-first-sound .fs-beat b { position: absolute; left: 50%; top: 48px; transform: translateX(-50%); font: 800 20px/1 var(--font-display); color: var(--ink); white-space: nowrap; }
#game-first-sound .fs-check { width: 60px; height: 60px; border-radius: 50%; }
#game-first-sound .fs-check svg { width: 30px; height: 30px; }
#game-first-sound .fs-slot { border-radius: 18px; border: 3px dashed var(--ink-soft); background: color-mix(in srgb, var(--paper) 55%, transparent);
  display: grid; place-items: center; font: 800 40px/1 var(--font-display); color: rgba(30, 41, 68, .22); pointer-events: none; }
#game-first-sound .fs-tile { display: grid; place-items: center; border-radius: 18px; background: #FFD447; color: #1E2944; cursor: grab; touch-action: none;
  box-shadow: inset 0 -5px 0 rgba(0, 0, 0, .12), 0 0 0 3px #2A3350, var(--shadow); font: 800 40px/1 var(--font-display); transition: left .25s ease, top .25s ease; }
#game-first-sound .fs-tile.held { z-index: 10; transition: none; scale: 1.1; }
#game-first-sound .fs-tile.in { background: #8FE08A; cursor: default; }
#game-first-sound .fs-hand { width: 76px; height: 100px; pointer-events: none; opacity: 0; z-index: 12; transition: opacity .2s ease; filter: drop-shadow(0 4px 4px rgba(30, 41, 68, .3)); }
#game-first-sound .fs-hand.on { opacity: 1; }
#game-first-sound .fs-sound { position: absolute; left: 0; top: 0; z-index: 20; display: grid; place-items: center; align-content: center; gap: 16px; text-align: center; }
#game-first-sound .fs-sound-on { appearance: none; border: 0; cursor: pointer; width: var(--d, 150px); height: var(--d, 150px); border-radius: 50%; background: var(--sun); color: #1E2944;
  display: grid; place-items: center; box-shadow: 0 0 0 6px var(--paper), var(--shadow); touch-action: manipulation; animation: fs-pulse 1.6s ease-in-out infinite; }
#game-first-sound .fs-sound-on svg { width: 58%; height: 58%; }
#game-first-sound .fs-sound-on .w1, #game-first-sound .fs-sound-on .w2 { animation: fs-wave .7s ease-in-out infinite alternate; }
#game-first-sound .fs-sound-on .w2 { animation-delay: .25s; }
@keyframes fs-pulse { 50% { transform: scale(1.06); } }
#game-first-sound .fs-sound p { margin: 0; max-width: 30ch; color: var(--ink-soft); font-weight: 700; }
`;

/* ---------- sounds ---------- */
const SOUNDS_FS = {
  // the drum: a soft low thump, with a little note that climbs beat by beat
  drum: (m, t0, i) => {
    blip(m, t0, { f: 190, to: 70, vol: 0.4, dur: 0.22, rise: 0.002, echo: 0.15 });
    hiss(m, t0, { filter: 'lowpass', f: 1400, to: 300, vol: 0.1, dur: 0.08, rise: 0.001 });
    mallet(m, t0 + 0.01, penta(2 + (i % 7)), 0.07, 0.3);
  },
  // the cards lighting up one by one as the voice reads them
  card: (m, t0, i) => bubble(m, t0, penta(4 + i * 2), 0.07),
};

/* ---------- the game ---------- */
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const KINDS = { 4: ['syl', 'rhyme', 'syl', 'rhyme', 'syl', 'rhyme'], 5: ['first', 'first', 'first', 'first', 'first', 'first'], 6: ['spell', 'spell', 'spell', 'spell', 'spell'] };
const T = {
  level: { en: 'Level', pt: 'Nível' },
  levels: { 4: { en: 'Drum and rhymes', pt: 'Tambor e rimas' }, 5: { en: 'First sounds', pt: 'Primeiros sons' }, 6: { en: 'Spelling', pt: 'Escrever palavras' } },
  syl: { en: 'Clap it on the drum: {w}!', pt: 'Bate as sílabas no tambor: {w}!' },
  yourTurn: { en: 'Your turn!', pt: 'Agora tu!' },
  rhyme: { en: 'What rhymes with {w}?', pt: 'O que rima com {w}?' },
  first: { en: 'Which one starts like {w}?', pt: 'Qual começa como {w}?' },
  spell: { en: 'Spell {w}!', pt: 'Escreve {w}!' },
  pair: { en: '{a}, {b}!', pt: '{a}, {b}!' },
  done: { en: 'You found every sound!', pt: 'Encontraste todos os sons!' },
  doneSay: { en: 'Great listening!', pt: 'Que bem que ouviste!' },
  soundAsk: { en: 'Turn the sound on to hear the words.', pt: 'Liga o som para ouvires as palavras.' },
  noVoice: { en: 'This device has no voice to read the words, but the pictures still play.', pt: 'Este aparelho não tem voz para ler as palavras, mas as imagens continuam a jogar.' },
  soundOn: { en: 'Turn the sound on', pt: 'Ligar o som' },
  silent: { en: 'Play without sound', pt: 'Jogar sem som' },
  hear: { en: 'Hear it again', pt: 'Ouvir outra vez' },
  check: { en: 'That many', pt: 'Já está' },
  drum: { en: 'Drum', pt: 'Tambor' },
};
const voiceOn = () => settings.sound && canSpeak;

addGame({
  id: 'first-sound',
  name: { en: 'Sound Hunt', pt: 'Caça aos Sons' },
  tile: { color: '#E6E9FF', art: TILE_ART },
  css: CSS,
  sounds: SOUNDS_FS,
  build(el) {
    F = { el, level: savedLevel(), round: null, Q: null, timers: new Set(), seq: 0, live: false, drag: null, slapAt: 0, sylShown: false, silentOk: false };
    const st = el.stage;
    st.innerHTML = `<div class="fs-el fs-dots"></div>
      <button class="fs-el fs-card fs-target" type="button"><span class="fs-pic"></span><span class="fs-say">${SPEAKER}</span><span class="fs-word"></span></button>
      <div class="fs-opts"></div>
      <button class="fs-el fs-drum" type="button">${svg100(ART.drum)}</button>
      <div class="fs-el fs-beats"></div>
      <button class="fs-el btn primary fs-check" type="button">${ICON.check}</button>
      <div class="fs-spell"></div>
      <div class="fs-parade"></div>
      <span class="fs-el fs-hand">${HAND}</span>
      <div class="fs-sound" hidden></div>`;
    const q = (s) => st.querySelector(s);
    Object.assign(F, { dots: q('.fs-dots'), target: q('.fs-target'), opts: q('.fs-opts'), drum: q('.fs-drum'), beats: q('.fs-beats'), check: q('.fs-check'),
      spell: q('.fs-spell'), hand: q('.fs-hand'), sound: q('.fs-sound'), parade: q('.fs-parade') });
    el.tools.innerHTML = '<div class="sizes fs-sizes" role="radiogroup"></div>';
    F.sizes = el.tools.querySelector('.fs-sizes');
    const words = () => {
      F.sizes.setAttribute('aria-label', tr(T.level));
      F.drum.setAttribute('aria-label', tr(T.drum));
      F.check.setAttribute('aria-label', tr(T.check));
      F.target.setAttribute('aria-label', tr(T.hear));
      renderLevels();
      if (!F.sound.hidden) renderSoundAsk();
    };
    words();
    onLang(words);
    F.done = donePanel(el.tray, [{ label: { en: 'Play again', pt: 'Jogar outra vez' }, icon: 'reset', primary: true, onClick: () => { if (F && F.round && F.round.done) newRound(); } }]);
    F.target.addEventListener('click', () => {
      if (!F.Q) return;
      if (!voiceOn()) { showSoundAsk(true); return; }
      stopReading();
      sayWord(F.Q.w.w);
      bounce(F.target);
      armHint();
    });
    F.opts.addEventListener('click', (e) => { const c = e.target.closest('.fs-card'); if (c) choose(+c.dataset.i); });
    F.drum.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      if (!e.isPrimary && e.timeStamp - F.slapAt < 120) return;   // the other fingers of a flat hand: one slap, one beat
      F.slapAt = e.timeStamp;
      beat();
    });
    F.drum.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); beat(); } });
    F.check.addEventListener('click', () => checkBeats());
    // letter tiles: dragged onto their places, or tapped to go to the next empty one
    st.addEventListener('pointerdown', tileDown);
    st.addEventListener('pointermove', tileMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => st.addEventListener(t, tileUp));
    // the bar's sound switch: turned on, the voice can start
    el.bar.querySelector('.sound').addEventListener('click', () => setTimeout(() => {
      if (!F || !F.live) return;
      renderSay();
      if (voiceOn() && !F.sound.hidden) { hideSoundAsk(); startQuestion(); }
    }, 0));
  },
  show() {
    F.live = true;
    renderLevels();
    if (!F.round || F.round.lang !== lang || F.round.level !== F.level) { const saved = savedRound(); if (saved) resumeRound(saved); else newRound(); return; }
    if (!F.round.done && !F.Q) { openQuestion(); return; }
    layout();
    if (F.round.done) return;
    if (!voiceOn() && !F.silentOk) { showSoundAsk(); return; }
    startQuestion();
  },
  hide() {
    F.live = false;
    stopAll();
    F.sound.hidden = true;
    // a question just answered moves on, so coming back finds the next one
    if (F.Q && F.Q.solved && F.round && !F.round.done) nextQuestion(true);
  },
  layout() { layout(); },
});

function savedLevel() { const v = store.get('level', 4); return [4, 5, 6].includes(v) ? v : 4; }
function renderLevels() {
  if (!F) return;
  rankedSizes(F.sizes, LEVELS, F.level, (x) => levelIcon(x.n), (x) => tr(T.levels[x.n]), (n) => {
    F.level = n;
    store.set('level', n);
    renderLevels();
    newRound();
  });
}
function later(f, ms) {
  const id = setTimeout(() => { if (F) F.timers.delete(id); f(); }, ms);
  F.timers.add(id);
  return id;
}
function stopAll() {
  if (!F) return;
  F.seq++;
  F.timers.forEach(clearTimeout);
  F.timers.clear();
  dropTile(false);
  F.hand.classList.remove('on');
  F.hand.getAnimations().forEach((a) => a.cancel());
  F.target.querySelector('.fs-say').classList.remove('talk');
  F.opts.querySelectorAll('.lit').forEach((c) => c.classList.remove('lit'));
  hush();
  F.el.stage.getAnimations({ subtree: true }).forEach((a) => { if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.cancel(); });
  // a demonstration cut short: its beats go, and the drum is hers again
  if (F.demoing) { F.demoing = false; if (F.Q && F.Q.kind === 'syl' && !F.Q.solved) { F.Q.ghost = F.Q.ghost || 0; clearBeats(); } }
}

/* ---------- speaking: whole words only, and never waiting forever on the voice ---------- */
function talk(words, then) {
  const seq = F.seq, text = tr(words);
  let over = false;
  const fin = () => { if (over) return; over = true; F.target.querySelector('.fs-say').classList.remove('talk'); if (then && F && F.live && F.seq === seq) then(); };
  if (voiceOn()) F.target.querySelector('.fs-say').classList.add('talk');
  later(fin, voiceOn() ? 1200 + text.length * 90 : 0);
  say(words, { then: fin });
}
const sayWord = (w, then) => talk(w, then);
function stopReading() {
  F.seq++;
  F.opts.querySelectorAll('.lit').forEach((c) => c.classList.remove('lit'));
  hush();
}
function renderSay() { F.target.querySelector('.fs-say').classList.toggle('off', !voiceOn()); }
function showSoundAsk(fromTap) {
  stopReading();
  renderSoundAsk();
  F.sound.hidden = false;
  F.soundFromTap = !!fromTap;
  layout();
}
function hideSoundAsk() {
  if (F.sound.hidden) return;
  F.sound.hidden = true;
  layout();
}
function renderSoundAsk() {
  const can = canSpeak;
  F.sound.innerHTML = (can ? `<button class="fs-sound-on" type="button" aria-label="${tr(T.soundOn)}">${SPEAKER}</button>` : '') +
    `<p>${tr(can ? T.soundAsk : T.noVoice)}</p><button class="btn fs-silent" type="button"><span>${tr(T.silent)}</span>${ICON.arrow}</button>`;
  const on = F.sound.querySelector('.fs-sound-on');
  if (on) on.onclick = () => {
    if (!settings.sound) F.el.bar.querySelector('.sound').click();   // the app's own switch, so everything agrees
    hideSoundAsk();
    renderSay();
    startQuestion();
  };
  F.sound.querySelector('.fs-silent').onclick = () => {
    F.silentOk = true;
    hideSoundAsk();
    if (!F.soundFromTap) startQuestion(); else armHint();
  };
}

/* ---------- a round: a few questions, each a dot at the top ---------- */
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function makeQuestion(kind, used) {
  const all = words(), free = all.filter((e) => !used.has(e.w));
  if (kind === 'syl') {
    const counts = [...new Set(free.map((e) => e.syl.length))];
    const want = used.lastCount && counts.length > 1 ? counts.filter((c) => c !== used.lastCount) : counts;
    const c = pick(want);
    used.lastCount = c;
    const w = pick(free.filter((e) => e.syl.length === c));
    return { kind, w };
  }
  if (kind === 'spell') return { kind, w: pick(free.filter((e) => e.spell)) };
  // rhymes and first sounds: a word, another that matches it, and two that don't
  const key = kind === 'rhyme' ? 'rh' : 'fs';
  const groups = {};
  all.forEach((e) => { if (e[key]) (groups[e[key]] ||= []).push(e); });
  const ok = Object.values(groups).filter((g) => g.length >= 2 && g.some((e) => !used.has(e.w)));
  const g = pick(ok), w = pick(g.filter((e) => !used.has(e.w)) .length ? g.filter((e) => !used.has(e.w)) : g), a = pick(g.filter((e) => e !== w));
  const clash = (e) => (kind === 'rhyme' ? e.rh === w.rh : !e.fs || e.fs[0] === w.fs[0] || e.fs === w.fs);
  const others = shuffle(all.filter((e) => e !== w && e !== a && !clash(e) && e.pic !== w.pic && e.pic !== a.pic));
  const opts = [a];
  for (const e of others) { if (opts.length === 3) break; if (!opts.some((o) => o.pic === e.pic || (kind === 'first' ? o.fs[0] === e.fs[0] : o.rh === e.rh))) opts.push(e); }
  return { kind, w, a, opts: shuffle(opts) };
}
function newRound() {
  stopAll();
  const used = new Set(), qs = KINDS[F.level].map((k) => { const q = makeQuestion(k, used); used.add(q.w.w); if (q.a) used.add(q.a.w); return q; });
  F.round = { level: F.level, lang, qs, i: 0, done: false };
  saveRound();
  F.done.hide();
  buildDots();
  openQuestion();
}
function saveRound() {
  const R = F.round;
  store.set('round', { level: R.level, lang: R.lang, i: R.i, qs: R.qs.map((q) => ({ k: q.kind, w: q.w.w, a: q.a ? q.a.w : null, o: q.opts ? q.opts.map((o) => o.w) : null })) });
}
// The round she was in, saved; anything that doesn't fit is thrown away.
function savedRound() {
  const v = store.get('round', null);
  try {
    if (!v || typeof v !== 'object' || v.level !== F.level || v.lang !== lang || !Array.isArray(v.qs) || v.qs.length !== KINDS[F.level].length) return null;
    if (!Number.isInteger(v.i) || v.i < 0 || v.i >= v.qs.length) return null;
    const qs = v.qs.map((q, k) => {
      if (!q || q.k !== KINDS[F.level][k]) throw new Error('kind');
      const w = find(q.w);
      if (!w) throw new Error('word');
      if (q.k === 'syl' || q.k === 'spell') return { kind: q.k, w };
      const a = find(q.a), opts = Array.isArray(q.o) ? q.o.map(find) : [];
      if (!a || opts.length !== 3 || opts.some((o) => !o) || !opts.includes(a)) throw new Error('options');
      return { kind: q.k, w, a, opts };
    });
    return { level: F.level, lang, qs, i: v.i, done: false };
  } catch (e) { return null; }
}
function resumeRound(R) {
  stopAll();
  F.round = R;
  F.done.hide();
  buildDots();
  openQuestion();
}
function buildDots() {
  const R = F.round;
  F.dots.innerHTML = R.qs.map((_, k) => `<i style="--c:${PAINTS[k % PAINTS.length]}"></i>`).join('');
  markDots();
}
function markDots() {
  const R = F.round;
  [...F.dots.children].forEach((d, k) => { d.classList.toggle('on', k < R.i || R.done); d.classList.toggle('now', k === R.i && !R.done); });
}

/* ---------- one question ---------- */
function openQuestion() {
  const R = F.round, q = R.qs[R.i];
  F.Q = { ...q, solved: false, tries: 0, beats: 0, ghost: 0, misses: 0 };
  const Q = F.Q;
  F.hintMs = 12000;
  // the cards
  F.opts.textContent = '';
  F.parade.textContent = '';
  if (Q.opts) Q.opts.forEach((e, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fs-el fs-card';
    b.dataset.i = i;
    b.dataset.w = e.w;
    b.setAttribute('aria-label', e.w);
    b.innerHTML = '<span class="fs-pic"></span><span class="fs-word"></span>';
    F.opts.append(b);
  });
  // what the question is, for the tests (they play it as she would)
  Object.assign(F.target.dataset, { w: Q.w.w, kind: Q.kind, a: Q.a ? Q.a.w : '', n: Q.w.syl.length });
  F.target.querySelector('.fs-word').classList.remove('on');
  F.target.classList.remove('right');
  F.beats.textContent = '';
  F.check.hidden = true;
  F.drum.hidden = F.beats.hidden = Q.kind !== 'syl';
  F.spell.textContent = '';
  if (Q.kind === 'spell') buildSpell(Q);
  renderSay();
  layout();
  markDots();
  if (!F.live) return;
  if (!voiceOn() && !F.silentOk) { showSoundAsk(); return; }
  startQuestion();
}
// The voice says what to do (and, for rhymes and first sounds, reads the cards out), with a demonstration the first time.
function startQuestion() {
  const Q = F.Q;
  if (!Q || Q.solved || !F.live) return;
  stopReading();
  armHint();
  if (Q.kind === 'syl') {
    talk({ en: T.syl.en.replace('{w}', Q.w.w), pt: T.syl.pt.replace('{w}', Q.w.w) }, () => {
      if (!F.sylShown) { F.sylShown = true; demoBeats(Q, Q.w.syl.length, () => { clearBeats(); talk(T.yourTurn); }); }
    });
    return;
  }
  if (Q.kind === 'spell') { talk({ en: T.spell.en.replace('{w}', Q.w.w), pt: T.spell.pt.replace('{w}', Q.w.w) }); return; }
  readOut(Q);
}
function readOut(Q) {
  const cards = [...F.opts.children], seq = F.seq;
  const prompt = Q.kind === 'rhyme' ? T.rhyme : T.first;
  const step = (k) => {
    if (F.Q !== Q || F.seq !== seq || Q.solved) return;
    cards.forEach((c) => c.classList.remove('lit'));
    if (k >= cards.length) return;
    if (cards[k].classList.contains('out')) { step(k + 1); return; }
    cards[k].classList.add('lit');
    sfx.card(k);
    // with a voice, each card's word; without one, the cards still light up in turn: these are the choices
    if (voiceOn()) talk(cards[k].dataset.w, () => later(() => step(k + 1), 250));
    else later(() => step(k + 1), 650);
  };
  talk({ en: prompt.en.replace('{w}', Q.w.w), pt: prompt.pt.replace('{w}', Q.w.w) }, () => later(() => step(0), 300));
}

/* ---------- rhymes and first sounds: pick a card ---------- */
function choose(i) {
  const Q = F.Q;
  if (!Q || !Q.opts || Q.solved || !F.live) return;
  const card = F.opts.children[i], e = Q.opts[i];
  if (!card || card.classList.contains('out')) return;
  stopReading();
  armHint();
  if (e === Q.a) { solved(card); return; }
  // not that one: a soft oops, and she hears its word, so she can tell it doesn't match
  sfx.oops();
  Q.misses++;
  card.classList.add('out');
  if (!REDUCED) card.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }], { duration: 400 });
  sayWord(e.w);
  const left = [...F.opts.children].filter((c) => !c.classList.contains('out'));
  if (left.length === 1) later(() => wiggle(left[0]), 1200);
}
function solved(card) {
  const Q = F.Q;
  Q.solved = true;
  clearTimeout(F.hint);
  if (card) {
    card.classList.add('right');
    bounce(card);
    sparkle(...mid(card), SPARKS, 8, card.offsetWidth * 0.6);
    showWord(card.querySelector('.fs-word'), Q.a.w, Q);
    F.opts.querySelectorAll('.fs-card').forEach((c) => { if (c !== card) c.classList.add('out'); });
  }
  F.target.classList.add('right');
  bounce(F.target);
  sparkle(...mid(F.target), SPARKS, card ? 6 : 10, F.target.offsetWidth * 0.6);
  if (Q.kind !== 'syl') showWord(F.target.querySelector('.fs-word'), Q.w.w, Q);
  sfx.match();
  const words = Q.a ? { en: `${Q.w.w}, ${Q.a.w}!`, pt: `${Q.w.w}, ${Q.a.w}!` } : Q.w.w;
  let moved = false;
  const go = () => { if (!moved && F.Q === Q) { moved = true; nextQuestion(); } };
  later(() => talk(words, () => later(go, 1000)), 350);
  later(go, 5200);   // whatever the voice does
}
// The word under its picture, for grown-ups and early readers: the part that rhymes, or that starts it, in red.
function showWord(el, w, Q) {
  let html = w;
  if (Q.kind === 'rhyme' && Q.a) {
    const other = w === Q.w.w ? Q.a.w : Q.w.w;
    let n = 0;
    while (n < w.length && n < other.length && w[w.length - 1 - n] === other[other.length - 1 - n]) n++;
    if (n) html = `${w.slice(0, w.length - n)}<b>${w.slice(w.length - n)}</b>`;
  } else if (Q.kind === 'first') {
    const other = w === Q.w.w ? Q.a.w : Q.w.w;
    let n = 0;
    while (n < w.length && n < other.length && w[n] === other[n] && n < Q.w.fs.length) n++;
    n = Math.max(1, n);
    html = `<b>${w.slice(0, n)}</b>${w.slice(n)}`;
  }
  el.innerHTML = html;
  el.classList.add('on');
}
function nextQuestion(quiet) {
  const R = F.round;
  if (!R || R.done) return;
  R.i++;
  if (R.i >= R.qs.length) { roundDone(quiet); return; }
  saveRound();
  if (quiet) { F.Q = null; return; }
  sfx.whoosh();
  openQuestion();
}
function roundDone(quiet) {
  const R = F.round;
  R.done = true;
  R.i = R.qs.length;
  store.set('round', null);
  F.Q = null;
  markDots();
  // she answered the last one: the sticker is hers, even when leaving finished the round quietly
  F.done.won();
  F.done.show(T.done, !quiet);
  // every picture of the round, all together, popping up one by one
  F.parade.textContent = '';
  R.qs.forEach((q, k) => {
    const c = document.createElement('div');
    c.className = 'fs-el fs-card fs-mini';
    c.innerHTML = '<span class="fs-pic"></span>';
    c.dataset.k = k;
    F.parade.append(c);
  });
  layout();
  if (quiet) return;
  if (!REDUCED) [...F.parade.children].forEach((c, k) => c.animate([{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.12) rotate(4deg)', offset: 0.7 }, { transform: 'none' }],
    { duration: 500, delay: 150 + k * 140, easing: 'ease-out', fill: 'backwards' }));
  sfx.fanfare();
  confetti(PAINTS);
  later(() => talk(T.doneSay), 400);
}

/* ---------- the drum: one tap for each beat of the word ---------- */
function beat() {
  const Q = F.Q;
  if (!Q || Q.kind !== 'syl' || Q.solved || !F.live || F.demoing) return;
  stopReading();
  armHint();
  if (Q.beats >= 6) return;
  Q.beats++;
  sfx.drum(Q.beats);
  hitDrum();
  addBeat(Q.beats);
  bounce(F.target, 1.05);
  F.check.hidden = false;
  layoutBeats();
  clearTimeout(Q.wait);
  Q.wait = later(() => checkBeats(), 1800);
}
function hitDrum() {
  if (REDUCED) return;
  F.drum.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06, .92)', offset: 0.3 }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
}
function addBeat(n) {
  const Q = F.Q, ghosts = [...F.beats.querySelectorAll('.fs-beat.ghost')];
  if (ghosts.length) { const g = ghosts[0]; g.classList.remove('ghost'); g.style.setProperty('--c', PAINTS[(n - 1) % PAINTS.length]); if (!REDUCED) g.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1)' }], { duration: 200 }); return; }
  const d = document.createElement('i');
  d.className = 'fs-beat';
  d.style.setProperty('--c', PAINTS[(n - 1) % PAINTS.length]);
  F.beats.append(d);
  if (!REDUCED) d.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  void Q;
}
function clearBeats() {
  const Q = F.Q;
  if (!Q) return;
  Q.beats = 0;
  F.beats.textContent = '';
  for (let k = 0; k < Q.ghost; k++) { const d = document.createElement('i'); d.className = 'fs-beat ghost'; F.beats.append(d); }
  F.check.hidden = true;
  layoutBeats();
}
function checkBeats() {
  const Q = F.Q;
  if (!Q || Q.kind !== 'syl' || Q.solved || !Q.beats || F.demoing) return;
  clearTimeout(Q.wait);
  const n = Q.w.syl.length;
  if (Q.beats === n) {
    // each beat gets its part of the word under it
    [...F.beats.children].forEach((d, k) => { d.classList.remove('ghost'); d.innerHTML = `<b>${Q.w.syl[k]}</b>`; });
    F.check.hidden = true;
    solved(null);
    return;
  }
  // not quite: the drum shows how many, and leaves that many empty places to fill
  Q.tries++;
  sfx.oops();
  if (!REDUCED) F.beats.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(0)' }], { duration: 350 });
  F.check.hidden = true;
  F.demoing = true;
  later(() => {
    if (F.Q !== Q) return;
    Q.ghost = n;
    Q.beats = 0;
    F.beats.textContent = '';
    demoBeats(Q, n, () => { Q.beats = 0; clearBeats(); talk(T.yourTurn); });
  }, 600);
}
// The hand plays the drum, one tap a beat, as the word is said.
function demoBeats(Q, n, then) {
  if (F.Q !== Q) { F.demoing = false; return; }
  F.demoing = true;
  const r = F.drumRect || { x: 0, y: 0, w: 200, h: 200 }, x = r.x + r.w * 0.5 - 52, down = r.y + r.h * 0.44 - 94, up = down - 50;
  const at = (y) => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` });
  F.hand.style.transform = at(up).transform;
  F.hand.classList.add('on');
  F.beats.textContent = '';
  for (let k = 0; k < n; k++) { const d = document.createElement('i'); d.className = 'fs-beat ghost'; F.beats.append(d); }
  layoutBeats();
  sayWord(Q.w.w);
  for (let k = 0; k < n; k++) {
    later(() => {
      if (F.Q !== Q) return;
      if (!REDUCED) F.hand.animate([at(up), { ...at(down), offset: 0.5 }, at(up)], { duration: 380, easing: 'ease-in-out' });
      later(() => { if (F.Q !== Q) return; sfx.drum(k + 1); hitDrum(); addBeat(k + 1); bounce(F.target, 1.05); }, 190);
    }, 600 + k * 520);
  }
  later(() => {
    F.hand.classList.remove('on');
    F.demoing = false;
    if (F.Q === Q && then) then();
  }, 600 + n * 520 + 700);
}

/* ---------- spelling: letter tiles onto their places ---------- */
function buildSpell(Q) {
  const letters = [...Q.w.w], pool = 'abcdefghilmnoprstuv'.split('').filter((c) => !letters.includes(c));
  const extra = shuffle(pool).slice(0, 2);
  Q.slots = letters.map((ch) => { const el = document.createElement('div'); el.className = 'fs-el fs-slot'; F.spell.append(el); return { ch, el, tile: null }; });
  Q.tiles = shuffle([...letters, ...extra]).map((ch) => {
    const el = document.createElement('div');
    el.className = 'fs-el fs-tile';
    el.textContent = ch;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', ch);
    F.spell.append(el);
    return { ch, el, slot: -1, x: 0, y: 0 };
  });
}
const stagePt = (e) => { const b = F.el.stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
function tileDown(e) {
  const Q = F && F.Q;
  if (!Q || Q.kind !== 'spell' || Q.solved || !F.live || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (F.drag && e.isPrimary) dropTile(false);   // the first finger of a new touch: the last one's lift got lost
  if (F.drag) return;
  const el = e.target.closest('.fs-tile'), t = el && Q.tiles.find((x) => x.el === el);
  if (!t || t.slot >= 0) return;
  e.preventDefault();
  try { F.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* dragging works without it */ }
  const p = stagePt(e);
  F.drag = { t, id: e.pointerId, x0: p.x, y0: p.y, dx: t.x - p.x, dy: t.y - p.y, moved: false };
  el.classList.add('held');
  sfx.lift();
  armHint();
}
function tileMove(e) {
  const d = F && F.drag;
  if (!d || d.id !== e.pointerId) return;
  const p = stagePt(e);
  if (Math.hypot(p.x - d.x0, p.y - d.y0) > 10) d.moved = true;
  d.t.el.style.left = `${p.x + d.dx}px`;
  d.t.el.style.top = `${p.y + d.dy}px`;
}
function tileUp(e) {
  const d = F && F.drag;
  if (!d || d.id !== e.pointerId) return;
  dropTile(e.type === 'pointerup', stagePt(e));
}
// Let go of the tile being moved: onto a place if it was dropped near one (or tapped), else back home.
function dropTile(real, p) {
  const d = F && F.drag;
  if (!d) return;
  F.drag = null;
  const Q = F.Q, t = d.t;
  t.el.classList.remove('held');
  if (!real || !Q || Q.kind !== 'spell') { placeTiles(true); return; }
  let s;
  if (!d.moved) s = Q.slots.findIndex((x) => !x.tile);   // a tap: the next empty place
  else {
    const cx = p.x + d.dx + F.tz / 2, cy = p.y + d.dy + F.tz / 2;
    let bd = F.sz * 1.1;
    s = -1;
    Q.slots.forEach((x, k) => { if (x.tile) return; const dd = Math.hypot(cx - (x.x + F.tz / 2), cy - (x.y + F.tz / 2)); if (dd < bd) { bd = dd; s = k; } });
  }
  if (s < 0) { sfx.drop(); placeTiles(true); return; }
  if (Q.slots[s].ch !== t.ch) {
    sfx.oops();
    placeTiles(true);
    if (!REDUCED) t.el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 420 });
    Q.misses++;
    if (Q.misses % 3 === 0) sayWord(Q.w.w);
    return;
  }
  t.slot = s;
  Q.slots[s].tile = t;
  Q.slots[s].el.textContent = '';
  t.el.classList.add('in');
  placeTiles(true);
  const n = Q.slots.filter((x) => x.tile).length;
  sfx.snap(n);
  later(() => { if (F.Q === Q) { bounce(t.el, 1.12); sparkle(...mid(t.el), SPARKS, 5, F.tz * 0.6); } }, 260);
  if (n === Q.slots.length) {
    Q.solved = true;   // at once, so leaving now moves on too (hide)
    Q.tiles.forEach((x) => { if (x.slot < 0) x.el.style.opacity = '.3'; });
    later(() => { if (F.Q === Q) solved(null); }, 450);
  }
}
// Tiles glide when they're let go of or go into a place; laid out again (new, or the iPad turned), they jump.
function placeTiles(glide) {
  const Q = F.Q;
  if (!Q || !Q.tiles) return;
  Q.tiles.forEach((t) => {
    if (F.drag && F.drag.t === t) return;
    const at = t.slot >= 0 ? Q.slots[t.slot] : t;
    if (!glide) t.el.style.transition = 'none';
    t.el.style.left = `${at.x}px`;
    t.el.style.top = `${at.y}px`;
    if (!glide) { void t.el.offsetWidth; t.el.style.transition = ''; }
  });
}

/* ---------- layout ---------- */
function place(el, x, y, w, h) {
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;
  if (w !== undefined) { el.style.width = `${Math.round(w)}px`; el.style.height = `${Math.round(h)}px`; }
}
// A picture into a card's picture spot, drawn again only when its size changes.
function drawPic(card, e, size) {
  const spot = card.querySelector('.fs-pic'), key = `${e.pic}:${Math.round(size)}`;
  if (spot.dataset.key === key) return;
  spot.dataset.key = key;
  const a = STICKS.get(e.pic);
  if (!a) { spot.innerHTML = svg100(ART[e.pic] || ''); return; }
  let cv = spot.querySelector('canvas');
  if (!cv) { spot.textContent = ''; cv = document.createElement('canvas'); spot.append(cv); }
  const d = stickerDims(a), S = size * 0.82, w = d.w >= d.h ? S : (S * d.w) / d.h, h = d.h >= d.w ? S : (S * d.h) / d.w;
  paintSticker(cv, a, Math.round(w), Math.round(h), false);
}
function layout() {
  if (!F || !F.round || F.el.screen.hidden) return;
  const st = F.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 80 || H < 80) return;
  // turned, or a new size: a tile being dragged goes home. Laid out at the same size, she keeps dragging it.
  const was = F.size;
  F.size = `${W}x${H}`;
  if (F.drag && was !== F.size) dropTile(false);
  const Q = F.Q, pad = W < 520 ? 8 : 16, gap = W < 520 ? 12 : 20, top = 40, h = H - top - pad, tall = H > W * 0.95;
  const ask = !F.sound.hidden;
  F.target.hidden = !Q;
  F.opts.hidden = !Q || ask;
  F.spell.hidden = ask;
  F.drum.hidden = F.beats.hidden = !Q || Q.kind !== 'syl' || ask;
  if (ask) F.check.hidden = true;
  if (!Q) {
    F.check.hidden = true;
    F.spell.textContent = '';
    // the round's pictures, in one row or two
    const cards = [...F.parade.children], n = cards.length;
    if (n) {
      const per = n > 3 && W < H * 1.2 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / per);
      const S = Math.min(200, (W - 2 * pad - (per - 1) * gap) / per, (h - (rows - 1) * gap) / rows);
      cards.forEach((c, k) => {
        const r = Math.floor(k / per), i = k % per, inRow = Math.min(per, n - r * per), q2 = F.round.qs[+c.dataset.k];
        place(c, (W - inRow * S - (inRow - 1) * gap) / 2 + i * (S + gap), top + (h - rows * S - (rows - 1) * gap) / 2 + r * (S + gap), S, S);
        drawPic(c, q2.w, S);
      });
    }
    return;
  }
  const n = Q.kind === 'spell' ? Q.slots.length : 0;
  let T, tx, ty, area;   // the target card, and the space left for the rest
  const label = 40;      // room for the word under a card
  if (tall) {
    T = Math.min(W * 0.52, h * (Q.kind === 'spell' ? 0.36 : 0.4), 380);
    tx = (W - T) / 2;
    ty = top + 8;
    area = { x: pad, y: ty + T + label, w: W - 2 * pad, h: H - pad - (ty + T + label) };
  } else {
    T = Math.min(h - label - 16, W * 0.36, 400);
    const lw = Math.max(T + 2 * gap, W * 0.4);
    tx = (lw - T) / 2 + pad / 2;
    ty = top + (h - T - label) / 2;
    area = { x: lw, y: top, w: W - lw - pad, h };
  }
  place(F.target, tx, ty, T, T);
  drawPic(F.target, Q.w, T);
  if (ask) {
    place(F.sound, area.x, area.y, area.w, area.h);
    F.sound.style.setProperty('--d', `${Math.round(Math.max(96, Math.min(160, area.h * 0.45, area.w * 0.4)))}px`);
    return;
  }
  if (Q.opts) {
    const O = Math.min((area.w - 2 * gap) / 3, area.h - label - 10, 250), y = area.y + (area.h - O - label) / 2;
    [...F.opts.children].forEach((c, i) => { place(c, area.x + (area.w - 3 * O - 2 * gap) / 2 + i * (O + gap), y, O, O); drawPic(c, Q.opts[i], O); });
  }
  if (Q.kind === 'syl') {
    const D = Math.min(area.w * 0.7, area.h - 100, 320), dx = area.x + (area.w - D) / 2, dy = area.y + 70 + (area.h - 70 - D) / 2;
    place(F.drum, dx, dy, D, D);
    F.drumRect = { x: dx, y: dy, w: D, h: D };
    F.beatsBox = { x: area.x, y: area.y + 6, w: area.w };
    layoutBeats();
  }
  if (Q.kind === 'spell') {
    const k = Q.tiles.length;
    const sz = Math.min(110, (area.w - (n - 1) * 10) / n, area.h * 0.36), tz = Math.min(96, (area.w - (k - 1) * 10) / k, area.h * 0.3);
    F.sz = sz;
    F.tz = tz;
    const sy = area.y + area.h * 0.12, ty2 = area.y + area.h * 0.62;
    Q.slots.forEach((s, i) => {
      s.x = area.x + (area.w - n * sz - (n - 1) * 10) / 2 + i * (sz + 10) + (sz - tz) / 2;
      s.y = sy + (sz - tz) / 2;
      place(s.el, area.x + (area.w - n * sz - (n - 1) * 10) / 2 + i * (sz + 10), sy, sz, sz);
      s.el.style.fontSize = `${Math.round(sz * 0.5)}px`;
    });
    // a slot keeps tile-sized coordinates (x, y) for the tile that goes in it
    Q.tiles.forEach((t, i) => {
      t.x = area.x + (area.w - k * tz - (k - 1) * 10) / 2 + i * (tz + 10);
      t.y = ty2;
      t.el.style.width = t.el.style.height = `${Math.round(tz)}px`;
      t.el.style.fontSize = `${Math.round(tz * 0.52)}px`;
    });
    placeTiles(false);
  }
}
function layoutBeats() {
  const b = F.beatsBox;
  if (!b) return;
  place(F.beats, b.x, b.y, b.w, 44);
  const n = F.beats.children.length, w = n * 40 + Math.max(0, n - 1) * 14;
  place(F.check, b.x + b.w / 2 + Math.max(w, 40) / 2 + 22, b.y - 8);
  F.check.style.width = F.check.style.height = '';
}

/* ---------- little motions ---------- */
function bounce(el, by = 1.08) {
  if (REDUCED) return;
  el.animate([{ transform: 'scale(1)' }, { transform: `scale(${by})`, offset: 0.4 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
}
function wiggle(el) {
  if (REDUCED || !el) return;
  el.animate([0, -8, 7, -5, 3, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 800, easing: 'ease-in-out' });
}
// Nothing for a while: say it again and show the way, less often each time (never nagging).
function armHint() {
  if (!F) return;
  clearTimeout(F.hint);
  F.timers.delete(F.hint);
  const Q = F.Q;
  if (!Q || Q.solved) return;
  F.hint = later(() => {
    if (F.Q !== Q || Q.solved || !F.live || F.drag || F.demoing || !F.sound.hidden) { armHint(); return; }
    Q.hints = (Q.hints || 0) + 1;
    if (Q.kind === 'syl') { wiggle(F.drum); sayWord(Q.w.w); if (Q.hints > 1) demoBeats(Q, Q.w.syl.length, () => { Q.ghost = Q.w.syl.length; clearBeats(); }); }
    else if (Q.kind === 'spell') {
      const s = Q.slots.find((x) => !x.tile), t = s && Q.tiles.find((x) => x.slot < 0 && x.ch === s.ch);
      if (s && t) { wiggle(t.el); s.el.textContent = s.ch; later(() => { if (!s.tile) s.el.textContent = ''; }, 3000); }
      sayWord(Q.w.w);
    } else if (Q.hints > 1) { wiggle([...F.opts.children][Q.opts.indexOf(Q.a)]); sayWord(Q.w.w); }
    else readOut(Q);
    F.hintMs = Math.min(30000, F.hintMs + 8000);
    armHint();
  }, F.hintMs || 12000);
}
