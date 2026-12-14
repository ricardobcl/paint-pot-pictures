// games/freeze-statues.js: Freeze Statues, a dance game for the whole family. A song plays on the band's instruments
// and a big friendly dancer dances; she dances too. The music stops at a moment nobody knows, and everyone freezes like
// a statue. At 4 the dancer freezes in a funny pose, and she freezes any way she likes. At 5 a pose card pops up and
// the dancer strikes its pose: she copies it. At 6+ some cards are purple, with swapping arrows: she does the opposite
// (arms up: arms down), and the card turns over to show it; and some show two poses, one after the other. The big
// button starts the music again. Six freezes over three songs make a round. Nothing judges her: there's no camera, no
// timer on screen and no score. With the sound off the dancer still dances and freezes, for a grown-up to play along.
const store = gameStore('freeze-statues');
const OUT = '#2A3350';
let G = null;   // the round while the game is open
let E = null;   // the screen's parts
let silentOk = false;   // she chose to play without sound, this time the app is open
const told = new Set();   // the levels whose round has been explained, this time the app is open

const FREEZES = 6, PER_SONG = 2;   // freezes in a round, and in each song
const LEVELS = [
  { n: 4, shown: '', label: { en: 'Dance and freeze', pt: 'Dançar e fazer de estátua' } },
  { n: 5, shown: '', label: { en: 'Copy the pose', pt: 'Copiar a pose' } },
  { n: 6, shown: '', label: { en: 'The opposite, and two poses in a row', pt: 'O contrário, e duas poses seguidas' } },
];
// What each freeze of a round can be: free (any statue), copy (a card), opp (the opposite of a card), two (two cards).
const KINDS = { 4: ['free'], 5: ['copy'], 6: ['copy', 'opp', 'two'] };

const WORDS = {
  freeze: { en: 'Freeze!', pt: 'Estátua!' },
  opposite: { en: 'Do the opposite!', pt: 'Faz o contrário!' },
  then: { en: 'Then', pt: 'Depois' },
  intro4: { en: 'Dance to the music, and when it stops, freeze like a statue!', pt: 'Dança com a música e, quando ela parar, faz de estátua!' },
  intro5: { en: 'When the music stops, freeze like the card!', pt: 'Quando a música parar, faz a estátua do cartão!' },
  intro6: { en: 'When the music stops, look at the card. A purple card means the opposite!', pt: 'Quando a música parar, olha para o cartão. Um cartão roxo quer dizer o contrário!' },
  start: { en: 'Tap the big button for the music!', pt: 'Toca no botão grande para a música!' },
  again: { en: 'Tap the button to dance again!', pt: 'Toca no botão para dançares outra vez!' },
  done: { en: 'What great statues!', pt: 'Que estátuas fantásticas!' },
  playAgain: { en: 'Play again', pt: 'Jogar outra vez' },
  go: { en: 'Start the music', pt: 'Começar a música' },
  soundOn: { en: 'Turn the sound on', pt: 'Ligar o som' },
  soundAsk: { en: 'Turn the sound on for the music.', pt: 'Liga o som para ouvires a música.' },
  silent: { en: 'Play without sound', pt: 'Jogar sem som' },
  levels: { en: 'Level', pt: 'Nível' },
  card: { en: 'Pose card', pt: 'Cartão da pose' },
};

/* ---------- the poses ----------
   A pose gives each arm and leg two angles, its upper part's and its lower part's, measured on the screen from
   pointing straight down: 90 is out to that side, 180 straight up, and below 0 back across the body. lean tips the
   body (above 0, its top to the right), and tl shortens the body, for bending over and crouching down. */
const P = (al, ar, ll, lr, lean = 0, tl = 1) => ({ al, ar, ll, lr, lean, tl });
const mirror = (p) => ({ al: p.ar, ar: p.al, ll: p.lr, lr: p.ll, lean: -p.lean, tl: p.tl });
const POSES = {
  up: { p: P([168, 176], [168, 176], [4, 0], [4, 0]), name: { en: 'Arms up high!', pt: 'Braços bem no ar!' } },
  down: { p: P([6, 2], [6, 2], [3, 0], [3, 0]), name: { en: 'Arms down low!', pt: 'Braços em baixo!' } },
  big: { p: P([128, 128], [128, 128], [30, 30], [30, 30]), name: { en: 'Big like a star!', pt: 'Grande como uma estrela!' } },
  small: { p: P([40, 35], [40, 35], [70, -20], [70, -20], 0, 0.6), name: { en: 'Small like a ball!', pt: 'Pequenino como uma bola!' } },
  head: { p: P([150, -144], [150, -144], [4, 0], [4, 0]), name: { en: 'Hands on your head!', pt: 'Mãos na cabeça!' } },
  knees: { p: P([10, 6], [10, 6], [14, -4], [14, -4], 0, 0.55), name: { en: 'Hands on your knees!', pt: 'Mãos nos joelhos!' } },
  open: { p: P([92, 92], [92, 92], [6, 0], [6, 0], 8), name: { en: 'Arms out like a plane!', pt: 'Braços abertos como um avião!' } },
  clasp: { p: P([35, -112], [35, -112], [5, 0], [5, 0]), name: { en: 'Hands together!', pt: 'Mãos juntas!' } },
  flamingo: { p: P([100, 110], [100, 110], [3, 0], [62, -42]), name: { en: 'Stand on one leg!', pt: 'Fica só num pé!' } },
  hips: { p: P([50, -45], [50, -45], [14, 6], [14, 6]), name: { en: 'Hands on your hips!', pt: 'Mãos na cintura!' } },
  disco: { p: P([50, -45], [148, 156], [12, 4], [8, 0], -6), name: { en: 'Point at the sky!', pt: 'Aponta para o céu!' } },
  // only the dancer's: funny statues at 4, hello, and a cheer at the end
  silly: { p: P([120, 60], [70, 150], [4, 0], [40, 20], 12) },
  scare: { p: P([110, 175], [110, 175], [16, -6], [16, -6]) },
  hello: { p: P([8, 4], [130, 165], [4, 0], [4, 0]) },
};
// Opposites a 6-year-old knows: up and down, big and small, top and bottom, apart and together.
const OPPOSITE = { up: 'down', down: 'up', big: 'small', small: 'big', head: 'knees', knees: 'head', open: 'clasp', clasp: 'open' };
const COPY = ['up', 'big', 'small', 'head', 'knees', 'open', 'clasp', 'flamingo', 'hips', 'disco'];
const FUNNY = ['disco', 'flamingo', 'big', 'up', 'head', 'open', 'silly', 'scare'];

// The dance: a move a bar, each move a pose for each beat, round and round.
const MOVES = {
  bounce: [P([20, 50], [20, 50], [14, -10], [14, -10]), P([35, 70], [35, 70], [5, 0], [5, 0])],
  clap: [P([40, -80], [40, -80], [8, 0], [8, 0]), P([75, 45], [75, 45], [8, 0], [8, 0])],
  point: [POSES.disco.p, mirror(POSES.disco.p)],
  wave: [P([165, 178], [140, 160], [6, 0], [6, 0], 9), P([140, 160], [165, 178], [6, 0], [6, 0], -9)],
  twist: [P([75, 125], [75, 125], [20, -16], [20, -16], 10), P([75, 125], [75, 125], [20, -16], [20, -16], -10)],
  march: [P([25, 15], [-15, -25], [4, 0], [38, -32]), P([-15, -25], [25, 15], [38, -32], [4, 0])],
  sway: [P([45, 70], [70, 110], [8, 0], [4, 0], 8), mirror(P([45, 70], [70, 110], [8, 0], [4, 0], 8))],
  swirl: [P([100, 120], [100, 120], [6, 0], [6, 0], 12), P([100, 120], [100, 120], [6, 0], [6, 0], -12)],
  tiptoe: [P([60, 100], [60, 100], [3, -3], [3, -3]), P([70, 115], [70, 115], [8, 0], [8, 0])],
};
// With reduced motion: standing, swaying gently from side to side.
const GENTLE = P([12, 8], [12, 8], [5, 0], [5, 0]);

/* ---------- the songs ----------
   One step is an eighth note, step seconds long. The drum, the claps and the shaker play on these steps of each bar;
   the bass and the tune have a note for each step (a step of penta(), or -1 for none), round and round. light: the
   dance floor's colour while it plays. */
const _ = -1;
const SONGS = [
  // a happy bounce
  { step: 0.19, bar: 8, drum: [0, 4], claps: [2, 6], shaker: [1, 3, 5, 7], light: '#FF9EC2',
    bass: [0, _, _, _, 0, _, _, _, 3, _, _, _, 3, _, _, _, 0, _, _, _, 4, _, _, _, 3, _, _, _, 0, _, _, _],
    tune: [2, _, 4, _, 5, _, 4, _, 2, _, 4, _, 3, _, _, _, 2, _, 4, _, 5, _, 7, _, 6, _, 5, _, 4, _, _, _],
    moves: ['bounce', 'clap', 'point', 'bounce', 'wave', 'clap'] },
  // a gallop: quick and skippy
  { step: 0.15, bar: 8, drum: [0, 3, 4], claps: [2, 6], shaker: [0, 1, 2, 3, 4, 5, 6, 7], light: '#FFD54F',
    bass: [0, _, _, 0, 3, _, _, _, 4, _, _, 4, 3, _, _, _],
    tune: [5, 5, 4, _, 2, 2, 0, _, 3, 3, 4, _, 5, _, _, _, 5, 5, 4, _, 2, 2, 0, _, 3, 3, 2, _, 0, _, _, _],
    moves: ['twist', 'march', 'twist', 'wave'] },
  // a waltz: slow and swaying, three beats in a bar
  { step: 0.23, bar: 6, drum: [0], claps: [2, 4], shaker: [], light: '#86CDF5',
    bass: [0, _, _, _, _, _, 3, _, _, _, _, _, 4, _, _, _, _, _, 3, _, _, _, _, _],
    tune: [4, _, 2, _, 3, _, 4, _, _, _, 5, _, 3, _, 2, _, 1, _, 2, _, _, _, _, _, 4, _, 5, _, 7, _, 6, _, _, _, 5, _, 4, _, 3, _, 1, _, 0, _, _, _, _, _],
    moves: ['sway', 'swirl', 'sway', 'wave'] },
  // a march: the drum on every beat
  { step: 0.2, bar: 8, drum: [0, 2, 4, 6], claps: [6], shaker: [1, 3, 5, 7], light: '#97DB82',
    bass: [0, _, 3, _, 0, _, 3, _, 4, _, 3, _, 2, _, 3, _],
    tune: [0, _, 0, _, 2, _, 4, _, 5, _, 4, _, 2, _, _, _, 3, _, 3, _, 4, _, 3, _, 2, _, 1, _, 0, _, _, _],
    moves: ['march', 'clap', 'march', 'point'] },
  // tiptoes: soft and plucky, with no drum
  { step: 0.2, bar: 8, drum: [], claps: [], shaker: [0, 2, 4, 6], light: '#BFA4FF',
    bass: [0, _, _, _, 4, _, _, _, 3, _, _, _, 2, _, _, _],
    tune: [5, _, 7, _, 6, _, 4, _, 5, _, _, 4, 2, _, _, _, 3, _, 5, _, 4, _, 2, _, 0, _, 1, _, 2, _, _, _],
    moves: ['tiptoe', 'sway', 'tiptoe', 'clap'] },
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const now = () => performance.now() / 1000;
const ease = (t) => t * t * (3 - 2 * t);

/* ---------- the band: its notes go through a volume of its own, turned off when the music stops ---------- */
let mix = null;
function voice(make) {
  play((m, t0) => {
    if (!mix || mix.a !== m.a) {
      const out = m.a.createGain(), room = m.a.createGain();
      out.gain.value = room.gain.value = 0.85;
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
// The band's instruments, as in Paint Pot Band.
const SOUND = {
  drum: (m, t, v) => { blip(m, t, { f: 170, to: 58, glide: 0.16, vol: 0.5 * v, dur: 0.34, rise: 0.002 }); hiss(m, t, { filter: 'lowpass', f: 1000, vol: 0.07 * v, dur: 0.05, rise: 0.001 }); },
  shaker: (m, t, v) => { hiss(m, t, { filter: 'highpass', f: 4800, q: 0.7, vol: 0.17 * v, dur: 0.11, rise: 0.03 }); hiss(m, t + 0.05, { filter: 'highpass', f: 6500, q: 0.7, vol: 0.08 * v, dur: 0.06, rise: 0.01 }); },
  claps: (m, t, v) => {
    [0, 0.012, 0.025].forEach((d) => hiss(m, t + d, { f: 1300, q: 1.2, vol: 0.5 * v, dur: 0.03, rise: 0.001 }));
    hiss(m, t + 0.035, { f: 1150, q: 0.9, vol: 0.32 * v, dur: 0.16, rise: 0.002, echo: 0.3 });
  },
  chimes: (m, t, v, f) => { bell(m, t, f, 0.075 * v, 1.0); mallet(m, t, f, 0.08 * v, 0.3); },
  bass: (m, t, v, f) => { blip(m, t, { type: 'triangle', f, vol: 0.3 * v, dur: 0.42, rise: 0.006 }); blip(m, t, { f: f * 2, vol: 0.06 * v, dur: 0.12, rise: 0.003 }); },
};
function hits(m, S, g, t) {
  const k = g % S.bar, b = S.bass[g % S.bass.length], n = S.tune[g % S.tune.length];
  if (S.drum.includes(k)) SOUND.drum(m, t, 1);
  if (S.claps.includes(k)) SOUND.claps(m, t, 0.8);
  if (S.shaker.includes(k)) SOUND.shaker(m, t, 0.7);
  if (b >= 0) SOUND.bass(m, t, 1, penta(b) / 4);
  if (n >= 0) SOUND.chimes(m, t, 1, penta(n));
}

/* ---------- drawing a figure ---------- */
// The body's bones for a pose, in the figure's units: it stands on the floor at y = 48, about 105 tall.
function bones(p) {
  const tl = p.tl ?? 1, th = ((p.lean || 0) * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
  const rot = ([x, y]) => [x * c - y * s, x * s + y * c];
  const ray = ([x, y], side, a, len) => { const r = (a * Math.PI) / 180; return [x + side * Math.sin(r) * len, y + Math.cos(r) * len]; };
  const neck = -30 * tl, arms = [], legs = [];
  [-1, 1].forEach((side, i) => {
    const a = i ? p.ar : p.al, l = i ? p.lr : p.ll, sh = [side * 7, neck + 3], hp = [side * 6, 0];
    const el = ray(sh, side, a[0], 17), kn = ray(hp, side, l[0], 22);
    arms.push([sh, el, ray(el, side, a[1], 16)].map(rot));
    legs.push([hp, kn, ray(kn, side, l[1], 22)]);
  });
  const sole = Math.max(legs[0][2][1], legs[1][2][1]) + 3.5, dy = 48 - sole;
  const move = (q) => [q[0], q[1] + dy];
  return { arms: arms.map((a) => a.map(move)), legs: legs.map((l) => l.map(move)), hip: move([0, 2]), neck: move(rot([0, neck + 4])), head: move(rot([0, neck - 14])), lean: p.lean || 0 };
}
const lerp = (a, b, t) => a + (b - a) * t;
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const lerpPose = (a, b, t) => ({ al: lerp2(a.al, b.al, t), ar: lerp2(a.ar, b.ar, t), ll: lerp2(a.ll, b.ll, t), lr: lerp2(a.lr, b.lr, t), lean: lerp(a.lean, b.lean, t), tl: lerp(a.tl, b.tl, t) });
const segD = (pts) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');

const LOOK = { body: '#FF6FA8', legs: '#4BA6E6', skin: '#FFD3B0', shoes: '#EF3E5C', hair: '#7A4A2E', arm: 9, leg: 10, torso: 19 };
const HEAD = (o) => `<circle cx="0" cy="-13.5" r="5.6" fill="${LOOK.hair}" stroke="${OUT}" stroke-width="${o * 1.5}"/>
  <circle cx="0" cy="0" r="13" fill="${LOOK.skin}" stroke="${OUT}" stroke-width="${o * 1.5}"/>
  <path d="M-12.6 -3.4A13 13 0 0 1 12.6 -3.4Q7 -8.5 2 -5.4Q-3 -9 -12.6 -3.4Z" fill="${LOOK.hair}" stroke="${OUT}" stroke-width="${o * 1.2}" stroke-linejoin="round"/>
  <ellipse cx="-7.6" cy="4" rx="2.6" ry="1.7" fill="#FF8FB1"/><ellipse cx="7.6" cy="4" rx="2.6" ry="1.7" fill="#FF8FB1"/>`;
const FACES = {
  // dancing: happy closed eyes and an open smile
  dance: `<path d="M-6.8 0.6Q-4.6 -2.6 -2.4 0.6M2.4 0.6Q4.6 -2.6 6.8 0.6" fill="none" stroke="${OUT}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M-3.4 4.6Q0 9.4 3.4 4.6Z" fill="${OUT}" stroke="${OUT}" stroke-width="1" stroke-linejoin="round"/>`,
  // a statue: eyes open wide, holding very still
  freeze: `<ellipse cx="-4.4" cy="0" rx="1.9" ry="2.5" fill="${OUT}"/><ellipse cx="4.4" cy="0" rx="1.9" ry="2.5" fill="${OUT}"/>
    <circle cx="-3.8" cy="-0.9" r=".75" fill="#fff"/><circle cx="5" cy="-0.9" r=".75" fill="#fff"/>
    <path d="M-2.6 5.6H2.6" stroke="${OUT}" stroke-width="1.5" stroke-linecap="round"/>`,
  // waiting: open eyes and a smile
  still: `<ellipse cx="-4.4" cy="0" rx="1.9" ry="2.5" fill="${OUT}"/><ellipse cx="4.4" cy="0" rx="1.9" ry="2.5" fill="${OUT}"/>
    <circle cx="-3.8" cy="-0.9" r=".75" fill="#fff"/><circle cx="5" cy="-0.9" r=".75" fill="#fff"/>
    <path d="M-2.8 4.6Q0 7.2 2.8 4.6" fill="none" stroke="${OUT}" stroke-width="1.5" stroke-linecap="round"/>`,
};
// The dancer as SVG, for the games screen's tile: its outline o units wide, its arms and legs k times as thick.
function dancerString(p, o, face = 'dance', k = 1) {
  const b = bones(p), w = (part, x = 0) => `stroke-width="${LOOK[part] * k + x}"`;
  const legs = segD(b.legs[0]) + segD(b.legs[1]), arms = segD(b.arms[0]) + segD(b.arms[1]), torso = segD([b.hip, b.neck]);
  const feet = b.legs.map((l, i) => `<ellipse cx="${(l[2][0] + (i ? 2.5 : -2.5)).toFixed(1)}" cy="${(l[2][1] + 0.5).toFixed(1)}" rx="6.5" ry="3.8" fill="${LOOK.shoes}" stroke="${OUT}" stroke-width="${o * 1.5}"/>`).join('');
  const hands = b.arms.map((a) => `<circle cx="${a[2][0].toFixed(1)}" cy="${a[2][1].toFixed(1)}" r="5.2" fill="${LOOK.skin}" stroke="${OUT}" stroke-width="${o * 1.5}"/>`).join('');
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${legs}" stroke="${OUT}" ${w('leg', o * 2)}/><path d="${torso}" stroke="${OUT}" ${w('torso', o * 2)}/>
    <path d="${legs}" stroke="${LOOK.legs}" ${w('leg')}/>${feet}<path d="${torso}" stroke="${LOOK.body}" ${w('torso')}/>
    <path d="${arms}" stroke="${OUT}" ${w('arm', o * 2)}/><path d="${arms}" stroke="${LOOK.body}" ${w('arm')}/>${hands}</g>
    <g transform="translate(${b.head[0].toFixed(1)} ${(b.head[1] - (k - 1) * 4).toFixed(1)}) rotate(${b.lean}) scale(${1 + (k - 1) * 0.3})">${HEAD(o)}${FACES[face]}</g>`;
}
// A pose card's picture: a stick figure in one colour.
function stickString(p, c = OUT) {
  const b = bones(p), legs = segD(b.legs[0]) + segD(b.legs[1]), arms = segD(b.arms[0]) + segD(b.arms[1]);
  const feet = b.legs.map((l, i) => `<ellipse cx="${(l[2][0] + (i ? 2.5 : -2.5)).toFixed(1)}" cy="${(l[2][1] + 0.8).toFixed(1)}" rx="5.4" ry="3.2" fill="${c}"/>`).join('');
  return `<svg viewBox="-56 -70 112 122" aria-hidden="true"><g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">
    <path d="${legs}" stroke-width="8"/><path d="${segD([b.hip, b.neck])}" stroke-width="14"/><path d="${arms}" stroke-width="7.5"/></g>${feet}
    <circle cx="${b.head[0].toFixed(1)}" cy="${b.head[1].toFixed(1)}" r="11.5" fill="${c}"/></svg>`;
}
// A snowflake, about (0, 0), r across.
const flakeD = (r) => {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3, x = Math.sin(a), y = -Math.cos(a), bx = x * r * 0.58, by = y * r * 0.58;
    const side = (s) => { const b = a + s * 0.75; return `M${bx.toFixed(1)} ${by.toFixed(1)}L${(bx + Math.sin(b) * r * 0.36).toFixed(1)} ${(by - Math.cos(b) * r * 0.36).toFixed(1)}`; };
    d += `M0 0L${(x * r).toFixed(1)} ${(y * r).toFixed(1)}${side(1)}${side(-1)}`;
  }
  return d;
};
const FLAKE = (c, w = 3) => `<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="${flakeD(16)}" fill="none" stroke="${OUT}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="${flakeD(16)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/></svg>`;
const NOTE = (c) => `<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M11 28V6l15-4v20" fill="none" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/><ellipse cx="7" cy="28" rx="6.5" ry="5" fill="${c}" stroke="${OUT}" stroke-width="2.6"/><ellipse cx="22" cy="23" rx="6.5" ry="5" fill="${c}" stroke="${OUT}" stroke-width="2.6"/></svg>`;
// Two arrows chasing each other round: swap it for its opposite.
const SWAP = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#8E5CE6" stroke="${OUT}" stroke-width="3"/>
  <path d="M13 21a11 11 0 0 1 19-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M34 8v8h-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M35 27a11 11 0 0 1-19 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M14 40v-8h8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PIPS = (n) => `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#FFFFFF" stroke="${OUT}" stroke-width="3"/>${n === 1 ? `<circle cx="24" cy="24" r="6.5" fill="${OUT}"/>` : `<circle cx="16" cy="24" r="6" fill="${OUT}"/><circle cx="32" cy="24" r="6" fill="${OUT}"/>`}</svg>`;
const ARROW = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 20h22M19 9l12 11-12 11" fill="none" stroke="${OUT}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 20h22M19 9l12 11-12 11" fill="none" stroke="#FFC83D" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const GO = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 10.5v27a2 2 0 0 0 3 1.7l21-13.5a2 2 0 0 0 0-3.4L20 8.8a2 2 0 0 0-3 1.7z" fill="currentColor"/></svg>`;
const SPEAKER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path class="fz-w1" d="M15.5 8.5a5 5 0 0 1 0 7"/><path class="fz-w2" d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;
// The levels' pictures: a snowflake and a note; a pose card; a purple card that swaps.
function levelIcon(n) {
  if (n === 4) return `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="translate(15 22) scale(.62)"><path d="${flakeD(16)}" fill="none" stroke="${OUT}" stroke-width="7" stroke-linecap="round"/><path d="${flakeD(16)}" fill="none" stroke="#7FC8F5" stroke-width="3.5" stroke-linecap="round"/></g>
    <g transform="translate(23 2) scale(.55)"><path d="M11 28V6l15-4v20" fill="none" stroke="${OUT}" stroke-width="3.6" stroke-linejoin="round"/><ellipse cx="7" cy="28" rx="6.5" ry="5" fill="#FF6FA8" stroke="${OUT}" stroke-width="3"/><ellipse cx="22" cy="23" rx="6.5" ry="5" fill="#FF6FA8" stroke="${OUT}" stroke-width="3"/></g></svg>`;
  const opp = n === 6, card = `<rect x="7" y="3" width="24" height="33" rx="5" fill="${opp ? '#EFE6FF' : '#FFFFFF'}" stroke="${opp ? '#8E5CE6' : '#FFC83D'}" stroke-width="3"/><rect x="5.5" y="1.5" width="27" height="36" rx="6.5" fill="none" stroke="${OUT}" stroke-width="1.6"/>`;
  const fig = stickString(POSES[opp ? 'up' : 'big'].p).replace('<svg viewBox="-56 -70 112 122" aria-hidden="true">', '<g transform="translate(19 21) scale(.21)">').replace('</svg>', '</g>');
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${card}${fig}${opp ? `<g transform="translate(23 21) scale(.34)">${SWAP.replace(/<\/?svg[^>]*>/g, '')}</g>` : ''}</svg>`;
}

// The games screen's tile: the dancer frozen as a big star, with a note and snowflakes.
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <ellipse cx="60" cy="109" rx="44" ry="7.5" fill="#BFE6FF" ${INKLINE}/>
  <g transform="translate(60 68) scale(.92)">${dancerString(POSES.big.p, 2.1, 'freeze', 1.45)}</g>
  <g transform="translate(2 66) rotate(-12) scale(.8)"><path d="M11 28V6l15-4v20" fill="none" stroke="${OUT}" stroke-width="3.6" stroke-linejoin="round"/><ellipse cx="7" cy="28" rx="6.5" ry="5" fill="#FFD447" stroke="${OUT}" stroke-width="3"/><ellipse cx="22" cy="23" rx="6.5" ry="5" fill="#FFD447" stroke="${OUT}" stroke-width="3"/></g>
  <g transform="translate(103 76) scale(.5)"><path d="${flakeD(16)}" fill="none" stroke="${OUT}" stroke-width="7" stroke-linecap="round"/><path d="${flakeD(16)}" fill="none" stroke="#4BA6E6" stroke-width="3.5" stroke-linecap="round"/></g>
  <g transform="translate(14 14) scale(.42)"><path d="${flakeD(16)}" fill="none" stroke="${OUT}" stroke-width="7" stroke-linecap="round"/><path d="${flakeD(16)}" fill="none" stroke="#4BA6E6" stroke-width="3.5" stroke-linecap="round"/></g>
</svg>`;

const CSS = `
#game-freeze-statues .play-stage { touch-action: none; }
#game-freeze-statues .fz-bg { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-freeze-statues .fz-beam { fill: #FFFFFF; opacity: .26; transition: fill .45s ease, opacity .45s ease; }
#game-freeze-statues .fz-frozen .fz-beam { fill: #CFEFFF; opacity: .5; }
#game-freeze-statues .fz-ray { fill: var(--light, #FFFFFF); opacity: 0; transition: opacity .3s ease; }
#game-freeze-statues .fz-dancing .fz-ray { opacity: .4; }
#game-freeze-statues .fz-ball { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-freeze-statues .fz-ball svg { display: block; width: 100%; height: 100%; overflow: visible; }
#game-freeze-statues .fz-dancing .fz-tiles { animation: fz-spin 1.1s linear infinite; }
@keyframes fz-spin { to { transform: translateX(-24px); } }
#game-freeze-statues .fz-glint { opacity: 0; transform-box: fill-box; transform-origin: center; }
#game-freeze-statues .fz-dancing .fz-glint { animation: fz-glint 1.1s ease-in-out infinite; }
#game-freeze-statues .fz-dancing .fz-glint + .fz-glint { animation-delay: .55s; }
@keyframes fz-glint { 0%, 100% { opacity: 0; transform: scale(.3); } 50% { opacity: 1; transform: scale(1); } }
#game-freeze-statues .fz-ice { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .45s ease;
  background: radial-gradient(closest-side, rgba(170, 222, 255, .4), rgba(170, 222, 255, .22) 60%, rgba(170, 222, 255, 0)); }
#game-freeze-statues .fz-frozen .fz-ice { opacity: 1; }
#game-freeze-statues .fz-dancer { position: absolute; left: 0; top: 0; pointer-events: none; overflow: visible; }
#game-freeze-statues .fz-dancer svg { display: block; width: 100%; height: 100%; overflow: visible; transition: filter .4s ease; }
#game-freeze-statues .fz-frozen .fz-dancer svg { filter: drop-shadow(0 0 4px #FFFFFF) drop-shadow(0 0 10px #7FC8F5); }
#game-freeze-statues .fz-plat { fill: var(--light, #FF9EC2); stroke: ${OUT}; transition: fill .5s ease; }
#game-freeze-statues .fz-frozen .fz-plat { fill: #CFEFFF; }
#game-freeze-statues .fz-meter { position: absolute; left: 0; right: 0; top: 10px; display: flex; justify-content: center; align-items: center; gap: calc(var(--m) * .2); pointer-events: none; }
#game-freeze-statues .fz-m { width: var(--m); height: var(--m); opacity: .3; filter: grayscale(1); transition: opacity .3s ease, filter .3s ease; }
#game-freeze-statues .fz-m.song { margin-left: calc(var(--m) * .6); }
#game-freeze-statues .fz-m.on { opacity: 1; filter: none; }
#game-freeze-statues .fz-m.pop { animation: fz-mpop .6s cubic-bezier(.3, 1.6, .5, 1); }
@keyframes fz-mpop { from { transform: scale(0) rotate(-60deg); } }
#game-freeze-statues .fz-m svg { display: block; width: 100%; height: 100%; }
#game-freeze-statues .fz-cards { position: absolute; display: flex; align-items: center; justify-content: center; gap: calc(var(--cw) * .07); pointer-events: none; }
#game-freeze-statues .fz-card { position: relative; flex: none; width: var(--cw); height: calc(var(--cw) * 1.25); perspective: 1000px; transition: scale .35s ease, opacity .35s ease; }
#game-freeze-statues .fz-card.pop { animation: fz-pop .5s cubic-bezier(.3, 1.5, .5, 1) backwards; }
#game-freeze-statues .fz-card.pop2 { animation-delay: .18s; }
@keyframes fz-pop { from { transform: scale(.3) rotate(-10deg); opacity: 0; } }
#game-freeze-statues .fz-card.dim { scale: .9; opacity: .5; }
#game-freeze-statues .fz-card.now { scale: 1.05; }
#game-freeze-statues .fz-side { position: absolute; inset: 0; display: grid; place-items: center; border-radius: calc(var(--cw) * .1); background: #FFFFFF;
  box-shadow: 0 0 0 calc(var(--cw) * .03) #FFC83D, 0 0 0 calc(var(--cw) * .03 + 3px) ${OUT}, 0 12px 24px -10px rgba(30, 41, 68, .5);
  backface-visibility: hidden; -webkit-backface-visibility: hidden; transition: transform .6s ease; }
#game-freeze-statues .fz-side svg { width: 90%; height: 90%; }
#game-freeze-statues .fz-card.opp .fz-front { background: #EFE6FF; box-shadow: 0 0 0 calc(var(--cw) * .03) #8E5CE6, 0 0 0 calc(var(--cw) * .03 + 3px) ${OUT}, 0 12px 24px -10px rgba(30, 41, 68, .5); }
#game-freeze-statues .fz-back { transform: rotateY(180deg); background: #E3F8E6; box-shadow: 0 0 0 calc(var(--cw) * .03) #57C15A, 0 0 0 calc(var(--cw) * .03 + 3px) ${OUT}, 0 12px 24px -10px rgba(30, 41, 68, .5); }
#game-freeze-statues .fz-card.flip .fz-front { transform: rotateY(180deg); }
#game-freeze-statues .fz-card.flip .fz-back { transform: rotateY(360deg); }
#game-freeze-statues .fz-badge { position: absolute; z-index: 2; width: 30%; aspect-ratio: 1; right: -7%; top: -7%; transition: opacity .3s ease; }
#game-freeze-statues .fz-badge.pips { left: -7%; right: auto; }
#game-freeze-statues .fz-badge svg { display: block; width: 100%; height: 100%; }
#game-freeze-statues .fz-card.flip .fz-badge.swap { opacity: 0; }
#game-freeze-statues .fz-card.now .fz-side { box-shadow: 0 0 0 calc(var(--cw) * .03) #FFC83D, 0 0 0 calc(var(--cw) * .03 + 3px) ${OUT}, 0 0 26px 6px rgba(255, 200, 61, .85); }
#game-freeze-statues .fz-arrow { flex: none; width: calc(var(--cw) * .28); }
#game-freeze-statues .fz-arrow svg { display: block; width: 100%; }
#game-freeze-statues .fz-go { position: absolute; left: 0; top: 0; z-index: 10; appearance: none; border: 0; padding: 0; margin: 0; cursor: pointer; touch-action: manipulation;
  width: var(--b); height: var(--b); border-radius: 50%; display: grid; place-items: center; background: #FFC83D; color: ${OUT};
  box-shadow: 0 0 0 5px ${OUT}, 0 0 0 11px #FFFFFF, 0 14px 26px -8px rgba(30, 41, 68, .55); transition: scale .12s ease; }
#game-freeze-statues .fz-go svg { width: 54%; height: 54%; margin-left: 8%; }
#game-freeze-statues .fz-go:active { scale: .92; }
#game-freeze-statues .fz-go.show { animation: fz-in .45s cubic-bezier(.3, 1.5, .5, 1), fz-pulse 1.8s ease-in-out .45s infinite; }
@keyframes fz-in { from { transform: scale(0); } }
@keyframes fz-pulse { 50% { transform: scale(1.07); } }
#game-freeze-statues .fz-go .fz-gonote { position: absolute; width: 34%; right: -10%; top: -12%; margin: 0; }
#game-freeze-statues .fz-fx { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-freeze-statues .fz-fx svg { display: block; width: 100%; height: 100%; }
#game-freeze-statues .fz-flake { animation: fz-flake .6s cubic-bezier(.3, 1.5, .5, 1) backwards; }
@keyframes fz-flake { from { transform: scale(0) rotate(-90deg); opacity: 0; } }
#game-freeze-statues .fz-ask { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; align-content: center; gap: 18px; padding: 20px; text-align: center;
  background: var(--mat); background: color-mix(in srgb, var(--mat) 90%, transparent); }
#game-freeze-statues .fz-sound-on { appearance: none; border: 0; cursor: pointer; width: var(--d, 150px); height: var(--d, 150px); border-radius: 50%; background: var(--sun); color: #1E2944;
  display: grid; place-items: center; box-shadow: 0 0 0 6px var(--paper), var(--shadow); touch-action: manipulation; animation: fz-pulse 1.6s ease-in-out infinite; }
#game-freeze-statues .fz-sound-on svg { width: 58%; height: 58%; }
#game-freeze-statues .fz-sound-on .fz-w1, #game-freeze-statues .fz-sound-on .fz-w2 { animation: fz-wave .7s ease-in-out infinite alternate; }
#game-freeze-statues .fz-sound-on .fz-w2 { animation-delay: .25s; }
@keyframes fz-wave { to { opacity: .25; } }
#game-freeze-statues .fz-ask p { margin: 0; max-width: 30ch; color: var(--ink-soft); font-weight: 700; font-size: 18px; }
@media (prefers-reduced-motion: reduce) {
  #game-freeze-statues .fz-go.show, #game-freeze-statues .fz-sound-on, #game-freeze-statues .fz-card.pop, #game-freeze-statues .fz-flake, #game-freeze-statues .fz-m.pop,
  #game-freeze-statues .fz-dancing .fz-tiles, #game-freeze-statues .fz-dancing .fz-glint { animation: none; }
  #game-freeze-statues .fz-side, #game-freeze-statues .fz-card { transition: none; }
}
`;

// A disco ball, hanging over the stage: it spins while the music plays.
const BALL = (() => {
  const cols = ['#EEF3FF', '#B9C6E0', '#FFFFFF', '#A9DFFF', '#D3DCEE', '#FFC9E1'];
  let tiles = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 18; c++) tiles += `<rect x="${-60 + c * 12}" y="${-52 + r * 12}" width="10.5" height="10.5" rx="1.5" fill="${cols[(c % 2) * 3 + (r % 3)]}"/>`;
  const glint = (x, y, r) => `<path class="fz-glint" d="M${x} ${y - r}L${x + r * 0.25} ${y - r * 0.25}L${x + r} ${y}L${x + r * 0.25} ${y + r * 0.25}L${x} ${y + r}L${x - r * 0.25} ${y + r * 0.25}L${x - r} ${y}L${x - r * 0.25} ${y - r * 0.25}Z" fill="#FFFFFF" stroke="${OUT}" stroke-width="2"/>`;
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><clipPath id="fz-ball-clip"><circle r="44"/></clipPath></defs>
    <circle r="44" fill="#C9D3E6"/><g clip-path="url(#fz-ball-clip)"><g class="fz-tiles">${tiles}</g></g>
    <circle r="44" fill="none" stroke="${OUT}" stroke-width="4"/><ellipse cx="-16" cy="-20" rx="11" ry="6" transform="rotate(-35 -16 -20)" fill="#FFFFFF" opacity=".75"/>
    ${glint(30, -34, 13)}${glint(-36, 26, 10)}</svg>`;
})();

/* ---------- the dancer on the stage ---------- */
const DANCER = `<svg viewBox="-62 -76 124 138" aria-hidden="true">
  <ellipse class="fz-plat" cx="0" cy="51" rx="50" ry="9" stroke-width="2"/>
  <ellipse cx="0" cy="49.6" rx="24" ry="4" fill="rgba(42,51,80,.18)"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path class="fz-legs-ink" stroke="${OUT}"/><path class="fz-torso-ink" stroke="${OUT}"/>
    <path class="fz-legs" stroke="${LOOK.legs}" stroke-width="${LOOK.leg}"/>
    <ellipse class="fz-foot" rx="6.5" ry="3.8" fill="${LOOK.shoes}" stroke="${OUT}"/><ellipse class="fz-foot" rx="6.5" ry="3.8" fill="${LOOK.shoes}" stroke="${OUT}"/>
    <path class="fz-torso" stroke="${LOOK.body}" stroke-width="${LOOK.torso}"/>
    <path class="fz-arms-ink" stroke="${OUT}"/><path class="fz-arms" stroke="${LOOK.body}" stroke-width="${LOOK.arm}"/>
    <circle class="fz-hand" r="5.2" fill="${LOOK.skin}" stroke="${OUT}"/><circle class="fz-hand" r="5.2" fill="${LOOK.skin}" stroke="${OUT}"/>
  </g>
  <g class="fz-head"></g>
</svg>`;
// The figure's outline: about 4 px on the screen, at any size.
function dancerOutline(o) {
  const q = (s) => E.dancer.querySelector(s);
  q('.fz-legs-ink').setAttribute('stroke-width', LOOK.leg + o * 2);
  q('.fz-torso-ink').setAttribute('stroke-width', LOOK.torso + o * 2);
  q('.fz-arms-ink').setAttribute('stroke-width', LOOK.arm + o * 2);
  E.dancer.querySelectorAll('.fz-foot, .fz-hand').forEach((e) => e.setAttribute('stroke-width', o * 1.5));
  E.dancer.querySelector('.fz-plat').setAttribute('stroke-width', o * 1.5);
  E.headO = o;
  setFace(G ? G.face : 'still', true);
}
function setFace(face, force) {
  if (!E || !E.dancerSVG) return;
  if (G) G.face = face;
  if (!force && E.faceNow === face) return;
  E.faceNow = face;
  E.dancer.querySelector('.fz-head').innerHTML = HEAD(E.headO || 1.3) + FACES[face];
}
// Puts the dancer in a pose.
function drawPose(p) {
  if (!E || !E.parts) return;
  G.cur = p;
  const b = bones(p), d = E.parts;
  const legs = segD(b.legs[0]) + segD(b.legs[1]), arms = segD(b.arms[0]) + segD(b.arms[1]), torso = segD([b.hip, b.neck]);
  d.legsInk.setAttribute('d', legs);
  d.legs.setAttribute('d', legs);
  d.torsoInk.setAttribute('d', torso);
  d.torso.setAttribute('d', torso);
  d.armsInk.setAttribute('d', arms);
  d.arms.setAttribute('d', arms);
  b.legs.forEach((l, i) => { d.feet[i].setAttribute('cx', (l[2][0] + (i ? 2.5 : -2.5)).toFixed(1)); d.feet[i].setAttribute('cy', (l[2][1] + 0.5).toFixed(1)); });
  b.arms.forEach((a, i) => { d.hands[i].setAttribute('cx', a[2][0].toFixed(1)); d.hands[i].setAttribute('cy', a[2][1].toFixed(1)); });
  d.head.setAttribute('transform', `translate(${b.head[0].toFixed(1)} ${b.head[1].toFixed(1)}) rotate(${b.lean.toFixed(1)})`);
  G.headAt = b.head;
}
// The dancer moves to a pose: quickly, or at once with reduced motion.
function strike(id, face = 'freeze', ms = 200) {
  G.target = id;
  E.stage.dataset.figure = id;
  setFace(face);
  const to = POSES[id].p;
  if (REDUCED || !G.cur || ms <= 0) { G.tween = null; drawPose(to); return; }
  G.tween = { from: G.cur, to, t0: now(), dur: ms / 1000 };
  run();
}

/* ---------- the round ---------- */
const savedLevel = () => { const n = store.get('level', 4); return LEVELS.some((l) => l.n === n) ? n : 4; };
function makePlan(level) {
  if (level === 4) return Array(FREEZES).fill('free');
  if (level === 5) return Array(FREEZES).fill('copy');
  return ['copy', ...shuffle(['opp', 'opp', 'opp', 'two', 'two'])];
}
function newRound(level) {
  begin(level, 0, shuffle(SONGS.map((s, i) => i)).slice(0, FREEZES / PER_SONG), makePlan(level));
  save();
}
function begin(level, done, songs, plan) {
  stopAll();
  G = { level, done, songs, plan, phase: 'ready', kind: '', cards: [], timers: new Set(), hintT: 0, hints: 0, away: false, seg: null, raf: 0, tick: 0,
    cur: null, target: 'hello', tween: null, face: 'still', recent: [], shownAt: performance.now(), notes: 0, introduced: false };
  E.done.hide();
  E.stage.classList.remove('fz-frozen');
  E.stage.dataset.kind = '';
  clearFx();
  showCards([]);
  renderTools();
  paintMeter();
  setLight();
  setPhase('ready');
  relayout();
  strike('hello', 'still', 0);
  readyNow();
}
function save() {
  if (!G) return;
  store.set('level', G.level);
  store.set('round', G.phase === 'done' ? null : { level: G.level, done: G.done, songs: G.songs, plan: G.plan });
}
// A round saved before, if it all makes sense: how many freezes she's done, its songs and what each freeze asks.
function restore(level) {
  const r = store.get('round', null), n = FREEZES / PER_SONG;
  if (!r || typeof r !== 'object' || r.level !== level || !Number.isInteger(r.done) || r.done < 0 || r.done >= FREEZES) return false;
  if (!Array.isArray(r.songs) || r.songs.length !== n || !r.songs.every((s) => Number.isInteger(s) && s >= 0 && s < SONGS.length)) return false;
  if (!Array.isArray(r.plan) || r.plan.length !== FREEZES || !r.plan.every((k) => KINDS[level].includes(k))) return false;
  begin(level, r.done, r.songs, r.plan);
  return true;
}
function setPhase(p) {
  G.phase = p;
  Object.assign(E.stage.dataset, { phase: p, level: G.level, freezes: G.done, song: G.songs[Math.min(G.songs.length - 1, Math.floor(G.done / PER_SONG))] });
  E.go.hidden = p !== 'ready';
  E.stage.classList.toggle('fz-dancing', p === 'dancing');
  E.go.classList.toggle('show', p === 'ready');
}
const songNow = () => SONGS[G.songs[Math.min(G.songs.length - 1, Math.floor(G.done / PER_SONG))]];
function setLight() { E.stage.style.setProperty('--light', songNow().light); }
function paintMeter(pop) {
  E.meter.querySelectorAll('.fz-m').forEach((m, i) => {
    m.classList.toggle('on', i < G.done);
    if (pop && i === G.done - 1) { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }
  });
}

// The big button shows: the music waits for a tap.
function readyNow() {
  setPhase('ready');
  G.hints = 0;
  armHint();
}
// At the start of a round: what to do, and the hand on the big button.
function introduce() {
  if (!G || G.introduced || !E.ask.hidden || G.phase !== 'ready' || G.done || told.has(G.level)) return;
  G.introduced = true;
  told.add(G.level);
  later(() => { if (G.phase === 'ready' && E.ask.hidden) say(WORDS['intro' + G.level]); }, 500);
  later(() => { if (G.phase === 'ready' && E.ask.hidden) pointAtGo(); }, 3200);
}
function dance() {
  if (!G || G.phase !== 'ready' || !E.ask.hidden || G.away) return;
  if (performance.now() - G.shownAt < 400) return;   // the second tap of a double tap that opened the game
  hush();
  hideHand();
  clearTimeout(G.hintT);
  showCards([]);
  clearFx();
  E.stage.classList.remove('fz-frozen');
  E.stage.dataset.kind = '';
  setFace('dance');
  setPhase('dancing');
  setLight();
  startMusic();
}

/* ---------- the music, and the moment it stops ---------- */
const LOOK_AHEAD = 0.15;
function startMusic() {
  const S = songNow(), first = G.done === 0;
  // a moment nobody knows: a few seconds in, on a beat
  const secs = first ? rnd(3.5, 7) : rnd(4, 11);
  const stop = Math.max(S.bar, Math.round(secs / S.step / 2) * 2);
  G.seg = { S, start: now() + 0.12, stop, g: 0, off: null, from: G.cur, lastNote: -1 };
  G.tween = null;
  clearInterval(G.tick);
  G.tick = setInterval(tickMusic, 25);
  tickMusic();
  run();
}
// Notes are scheduled a little ahead on the sound's own clock, kept in step with the page's; with no sound the
// dancer still dances and freezes, on the page's clock.
function tickMusic() {
  const s = G && G.seg;
  if (!s || G.away) return;
  const t = now();
  if (t >= s.start + s.stop * s.S.step) { freeze(); return; }
  const a = settings.sound ? audio() : null, live = !!a && a.state === 'running';
  if (live) { const off = a.currentTime - t; if (s.off === null || Math.abs(off - s.off) > 0.05) s.off = off; }
  const due = [];
  while (s.g < s.stop && s.start + s.g * s.S.step < t + LOOK_AHEAD) due.push(s.g++);
  if (!due.length || !live) return;
  voice((m) => {
    for (const g of due) {
      const when = s.start + g * s.S.step + s.off;
      if (when < m.a.currentTime - 0.03) continue;   // too late to play in time
      hits(m, s.S, g, Math.max(when, m.a.currentTime));
    }
  });
}
function stopMusic() {
  if (!G) return;
  clearInterval(G.tick);
  G.tick = 0;
  G.seg = null;
  silence();
}
// The dancer's pose while the music plays: each beat's pose, reached just on the beat.
function dancePose(s, t) {
  const beat = s.S.step * 2, perBar = s.S.bar / 2, b = Math.max(0, (t - s.start) / beat + 0.3), k = Math.floor(b), f = b - k;
  let p;
  if (REDUCED) p = { ...GENTLE, lean: 4 * Math.sin((t - s.start) * Math.PI / (beat * perBar)) };
  else {
    const key = (q) => { const mv = MOVES[s.S.moves[Math.floor(Math.max(0, q) / perBar) % s.S.moves.length]]; return mv[Math.max(0, q) % mv.length]; };
    p = lerpPose(key(k - 1), key(k), ease(Math.min(1, f * 1.7)));
  }
  // from where it stood into the dance
  const into = (t - s.start + 0.12) / 0.45;
  if (s.from && into < 1) p = lerpPose(s.from, p, ease(clamp(into, 0, 1)));
  if (!REDUCED && k > s.lastNote && t > s.start) { s.lastNote = k; floatNote(k % 2 ? 1 : -1); }
  return p;
}
// One loop of frames for the dancer, while it dances or moves into a pose.
function run() {
  if (!G || G.raf) return;
  const f = () => {
    G.raf = 0;
    if (!G || G.away) return;
    const t = now();
    if (G.phase === 'dancing' && G.seg) {
      if (t >= G.seg.start + G.seg.stop * G.seg.S.step) { freeze(); return; }
      drawPose(dancePose(G.seg, t));
    } else if (G.tween) {
      const w = G.tween, k = clamp((t - w.t0) / w.dur, 0, 1);
      drawPose(lerpPose(w.from, w.to, ease(k)));
      if (k >= 1) G.tween = null;
    } else return;
    G.raf = requestAnimationFrame(f);
  };
  G.raf = requestAnimationFrame(f);
}

// The music stops: everyone freezes, and what this freeze asks shows.
function freeze() {
  if (!G || G.phase !== 'dancing') return;
  stopMusic();
  setPhase('frozen');
  G.done++;
  const kind = G.plan[G.done - 1], last = G.done >= FREEZES;
  G.kind = kind;
  E.stage.dataset.freezes = G.done;
  E.stage.dataset.kind = kind;
  E.stage.classList.add('fz-frozen');
  sfx.fzFreeze();
  paintMeter(true);
  flakes();
  if (last) E.done.won();
  save();
  const avoid = (list) => { const l = list.filter((x) => !G.recent.includes(x)); return l.length ? l : list; };
  const remember = (...ids) => { G.recent.push(...ids); G.recent = G.recent.slice(-4); };
  const end = (ms) => later(() => (last ? finish() : readyNow()), ms);
  if (kind === 'free') {
    const id = pick(avoid(FUNNY));
    remember(id);
    strike(id, 'freeze', 160);
    later(() => say(WORDS.freeze), 250);
    end(1800);
    return;
  }
  if (kind === 'copy') {
    const id = pick(avoid(COPY));
    remember(id);
    showCards([id]);
    strike(id, 'freeze', 220);
    later(() => sfx.fzCard(), 120);
    later(() => say({ en: `${WORDS.freeze.en} ${POSES[id].name.en}`, pt: `${WORDS.freeze.pt} ${POSES[id].name.pt}` }), 250);
    end(2600);
    return;
  }
  if (kind === 'opp') {
    // the card shows one pose, on purple with arrows that swap; she does the other. Then it turns over to show it.
    const id = pick(avoid(Object.keys(OPPOSITE))), to = OPPOSITE[id];
    remember(id, to);
    showCards([id], 'opp', to);
    strike('hips', 'still', 220);
    later(() => sfx.fzCard(), 120);
    later(() => say({ en: `${WORDS.freeze.en} ${WORDS.opposite.en}`, pt: `${WORDS.freeze.pt} ${WORDS.opposite.pt}` }), 250);
    later(() => {
      E.cards.querySelector('.fz-card')?.classList.add('flip');
      E.stage.dataset.revealed = '1';
      sfx.fzReveal();
      strike(to, 'freeze', 260);
      later(() => say(POSES[to].name), 300);
      end(2400);
    }, 4200);
    return;
  }
  // two poses in a row: the first, then the second
  const a = pick(avoid(COPY)), b = pick(COPY.filter((x) => x !== a && !G.recent.includes(x)));
  remember(a, b);
  showCards([a, b], 'two');
  strike(a, 'freeze', 220);
  later(() => sfx.fzCard(), 120);
  later(() => say({ en: `${WORDS.freeze.en} ${POSES[a].name.en}`, pt: `${WORDS.freeze.pt} ${POSES[a].name.pt}` }), 250);
  later(() => {
    stepCards(1);
    sfx.fzStrike();
    strike(b, 'freeze', 260);
    later(() => say({ en: `${WORDS.then.en}: ${POSES[b].name.en}`, pt: `${WORDS.then.pt}: ${POSES[b].name.pt}` }), 200);
    end(2600);
  }, 3600);
}
function finish() {
  if (!G || G.phase === 'done') return;
  showCards([]);
  clearFx();
  E.stage.classList.remove('fz-frozen');
  setPhase('done');
  E.stage.dataset.kind = '';
  save();
  strike('up', 'dance', 300);
  sfx.fanfare();
  confetti(['#FF6FA8', '#4BA6E6', '#FFD447', '#7FC8F5', '#FFFFFF']);
  E.done.show(WORDS.done);
  later(() => say(WORDS.done), 300);
}

/* ---------- the cards ---------- */
// ids: the cards to show (none to clear them); how: '' to copy, 'opp' for the opposite (answer on its back), 'two'.
function showCards(ids, how = '', answer = '') {
  G.cards = ids;
  Object.assign(E.stage.dataset, { card: ids.join(), answer, step: how === 'two' ? 1 : '', revealed: '' });
  E.cards.innerHTML = '';
  ids.forEach((id, i) => {
    if (i) { const ar = document.createElement('span'); ar.className = 'fz-arrow'; ar.innerHTML = ARROW; E.cards.append(ar); }
    const c = document.createElement('div');
    c.className = 'fz-card pop' + (i ? ' pop2' : '') + (how === 'opp' ? ' opp' : '') + (how === 'two' ? (i ? ' dim' : ' now') : '');
    c.dataset.pose = id;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', tr(POSES[id].name));
    c.innerHTML = `<div class="fz-side fz-front">${stickString(POSES[id].p, how === 'opp' ? '#5B3BA8' : OUT)}</div>` +
      (answer ? `<div class="fz-side fz-back">${stickString(POSES[answer].p, '#2E7D3A')}</div><span class="fz-badge swap">${SWAP}</span>` : '') +
      (how === 'two' ? `<span class="fz-badge pips">${PIPS(i + 1)}</span>` : '');
    E.cards.append(c);
  });
  E.cards.hidden = !ids.length;
  E.ball.hidden = !!ids.length;
  sizeCards();
}
function stepCards(k) {
  E.stage.dataset.step = k + 1;
  E.cards.querySelectorAll('.fz-card').forEach((c, i) => { c.classList.toggle('now', i === k); c.classList.toggle('dim', i !== k); });
}

/* ---------- little things around the dancer ---------- */
const at = (x, y) => { const g = G.geo; return [g.fx + (x + 62) * g.s, g.fy + (y + 76) * g.s]; };
function floatNote(side) {
  if (!G.geo || G.notes > 8) return;
  const g = G.geo, h = G.headAt || [0, -44], s = Math.round(clamp(g.s * 11, 34, 60));
  const [x, y] = at(h[0] + side * 22, h[1] - 6), el = document.createElement('div');
  el.className = 'fz-fx';
  el.style.width = s + 'px';
  el.style.height = Math.round(s * 1.2) + 'px';
  el.innerHTML = NOTE(songNow().light);
  E.stage.append(el);
  G.notes++;
  const dx = side * g.s * (10 + Math.random() * 18), up = g.s * (40 + Math.random() * 24);
  const a = el.animate([{ transform: `translate(${x - s / 2}px, ${y}px) scale(.4) rotate(-10deg)`, opacity: 0 },
    { transform: `translate(${x - s / 2 + dx * 0.4}px, ${y - up * 0.4}px) scale(1) rotate(8deg)`, opacity: 1, offset: 0.3 },
    { transform: `translate(${x - s / 2 + dx}px, ${y - up}px) scale(.9) rotate(-8deg)`, opacity: 0 }], { duration: 1700, easing: 'ease-out' });
  a.onfinish = a.oncancel = () => { el.remove(); if (G) G.notes = Math.max(0, G.notes - 1); };
}
// Snowflakes round a statue.
function flakes() {
  clearFx();
  if (!G.geo) return;
  const s = Math.round(clamp(G.geo.s * 13, 30, 70));
  [[-54, -62, 0], [54, -50, 0.12], [-58, 12, 0.24], [58, 24, 0.36]].forEach(([ux, uy, d]) => {
    const [x, y] = at(ux, uy), el = document.createElement('div');
    el.className = 'fz-fx fz-flake fz-statue';
    Object.assign(el.style, { width: s + 'px', height: s + 'px', left: Math.round(x - s / 2) + 'px', top: Math.round(y - s / 2) + 'px', animationDelay: d + 's' });
    el.innerHTML = FLAKE('#BFE6FF');
    E.dancer.before(el);
  });
}
function clearFx() { if (E) E.stage.querySelectorAll('.fz-statue').forEach((e) => e.remove()); }

/* ---------- hints: the hand taps the big button ---------- */
function pointAtGo() {
  if (!G || G.away || G.phase !== 'ready' || !E.ask.hidden || E.go.hidden) return;
  showHand({ tap: E.go, size: Math.max(60, E.go.offsetWidth * 0.5) });
}
function armHint() {
  if (!G) return;
  clearTimeout(G.hintT);
  if (G.hints >= 2 || G.phase !== 'ready') return;
  G.hintT = setTimeout(() => {
    if (!G || G.away || G.phase !== 'ready' || !E.ask.hidden) return;
    G.hints++;
    pointAtGo();
    say(G.done ? WORDS.again : WORDS.start);
    armHint();
  }, G.hints ? 20000 : 12000);
}

/* ---------- timers that stop when she leaves, and carry on when she comes back ---------- */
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
  cancelAnimationFrame(G.raf);
  stopMusic();
  hideHand();
  G = null;
}
// Leaving, or the iPad put away: the music stops, and when she's back the big button waits for her. A freeze on its
// way (the card about to turn, the second pose) carries on where it was.
function pause() {
  if (!G || G.away) return;
  G.away = true;
  G.timers.forEach((t) => clearTimeout(t.id));
  clearTimeout(G.hintT);
  cancelAnimationFrame(G.raf);
  G.raf = 0;
  hideHand();
  // the song is dropped: she stands waiting by the big button, not caught mid-step
  if (G.phase === 'dancing') { stopMusic(); setPhase('ready'); G.tween = null; strike('hello', 'still', 0); }
  silence();
  if (G.tween) { drawPose(G.tween.to); G.tween = null; }
  E.stage.querySelectorAll('.fz-fx:not(.fz-statue)').forEach((n) => { n.getAnimations().forEach((a) => a.cancel()); n.remove(); });
  G.notes = 0;
}
function resume() {
  if (!G) return;
  G.away = false;
  G.shownAt = performance.now();
  const waiting = [...G.timers].map((t) => t.fn);
  G.timers.clear();
  renderTools();
  relayout();
  if (G.phase === 'done') E.done.show(WORDS.done, false);
  waiting.forEach((fn) => { const t = { fn: () => { if (G) G.timers.delete(t); fn(); }, id: 0 }; t.id = setTimeout(t.fn, 300); G.timers.add(t); });
  if (G.phase === 'ready') { setPhase('ready'); G.hints = 0; armHint(); }
  askSound();
}

/* ---------- the sound: the game needs it, so a big button offers it ---------- */
function askSound() {
  const ask = !settings.sound && !silentOk && G && G.phase !== 'done' && G.phase !== 'dancing';
  E.ask.hidden = !ask;
  E.stage.dataset.ask = ask ? '1' : '';
  if (ask) { hideHand(); renderAsk(); }
  else if (G && G.phase === 'ready') introduce();
}
function renderAsk() {
  E.ask.innerHTML = `<button class="fz-sound-on" type="button" aria-label="${tr(WORDS.soundOn)}">${SPEAKER}</button><p>${tr(WORDS.soundAsk)}</p>` +
    `<button class="btn fz-silent" type="button"><span>${tr(WORDS.silent)}</span>${ICON.arrow}</button>`;
  E.ask.querySelector('.fz-sound-on').onclick = () => { if (!settings.sound) setSound(true); askSound(); };
  E.ask.querySelector('.fz-silent').onclick = () => { silentOk = true; askSound(); };
}

/* ---------- laying it out: upright, the cards over the dancer; sideways, beside it ---------- */
function relayout() {
  if (!G || !E || E.screen.hidden) return;
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 200 || H < 200) return;
  const side = W > H * 1.05, u = clamp(Math.min(W, H) / 720, 0.7, 1.4);
  const m = Math.round(28 * u), top = 10 + m + 12, btn = Math.round(clamp(Math.min(W, H) * 0.16, 100, 150));
  let fig, cards, bx, by;
  if (side) {
    const half = Math.round(W * 0.5);
    fig = { x: 8, y: top, w: half - 8, h: H - top - 10 };
    cards = { x: half, y: top + 6, w: W - half - 16, h: H - top - btn - 52 };
    bx = half + (W - half) / 2;
    by = H - btn / 2 - 18;
  } else {
    const ch = Math.round(H * 0.32);
    cards = { x: 12, y: top + 6, w: W - 24, h: ch };
    fig = { x: 8, y: top + ch + 16, w: W - 16, h: H - top - ch - btn - 52 };
    bx = W / 2;
    by = H - btn / 2 - 18;
  }
  // the dancer: as big as its box allows, on its dance floor
  const s = Math.min(fig.w / 124, fig.h / 138), fw = 124 * s, fh = 138 * s, fx = fig.x + (fig.w - fw) / 2, fy = fig.y + (fig.h - fh) / 2;
  G.geo = { W, H, side, s, fx, fy };
  Object.assign(E.dancer.style, { width: fw + 'px', height: fh + 'px', left: fx + 'px', top: fy + 'px' });
  dancerOutline(clamp(4 / s, 0.9, 2));
  // the spotlight on the dancer, from above
  const cx = fx + 62 * s, floor = fy + (76 + 51) * s, half = 50 * s;
  E.bg.setAttribute('width', W);
  E.bg.setAttribute('height', H);
  E.bg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  E.bg.innerHTML = `<path class="fz-beam" d="M${cx - 34 * s} 0H${cx + 34 * s}L${cx + half} ${floor}H${cx - half}Z"/><g class="fz-rays"></g><path class="fz-string" stroke="${OUT}" stroke-width="3" opacity=".7"/>`;
  G.geo.cards = cards;
  sizeCards();
  E.meter.style.setProperty('--m', m + 'px');
  E.go.style.setProperty('--b', btn + 'px');
  E.go.style.left = Math.round(bx - btn / 2) + 'px';
  E.go.style.top = Math.round(by - btn / 2) + 'px';
  E.ask.style.setProperty('--d', Math.round(clamp(Math.min(W, H) * 0.2, 110, 170)) + 'px');
  if (G.cur) drawPose(G.tween ? G.tween.to : G.cur);
  if (G.phase === 'frozen' || (G.phase === 'ready' && E.stage.classList.contains('fz-frozen'))) flakes();
}

// The cards: one, or two with an arrow between, as big as their place allows.
function sizeCards() {
  const c = G && G.geo && G.geo.cards;
  if (!c) return;
  const two = G.cards.length === 2, cw = Math.round(two ? Math.min(c.w / 2.5, (c.h * 0.9) / 1.25) : Math.min(c.w * 0.6, (c.h * 0.92) / 1.25));
  Object.assign(E.cards.style, { left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px' });
  E.cards.style.setProperty('--cw', Math.max(80, cw) + 'px');
  // the disco ball hangs in the cards' place, under its string from the top of the stage
  const r = Math.round(clamp(Math.min(c.w, c.h) * 0.22, 40, 90)), bx = c.x + c.w / 2, by = c.y + c.h * 0.42;
  Object.assign(E.ball.style, { width: r * 2 + 'px', height: r * 2 + 'px', left: Math.round(bx - r) + 'px', top: Math.round(by - r) + 'px' });
  const line = E.bg.querySelector('.fz-string'), rays = E.bg.querySelector('.fz-rays'), g = G.geo;
  if (line) { line.setAttribute('d', `M${bx} 0V${by - r * 0.9}`); line.style.display = E.ball.hidden ? 'none' : ''; }
  // its light, in the song's colour, on the dance floor
  if (rays && g.s) {
    const px = g.fx + 62 * g.s, py = g.fy + 127 * g.s, w = 50 * g.s;
    rays.innerHTML = [-0.62, 0, 0.62].map((k) => { const x = px + k * w, h = w * 0.14; return `<path class="fz-ray" d="M${bx} ${by}L${x - h} ${py}H${x + h}Z"/>`; }).join('');
    rays.style.display = E.ball.hidden ? 'none' : '';
  }
}
function renderTools() {
  if (!E) return;
  const lvl = G ? G.level : savedLevel();
  renderSizes(E.levels, LEVELS, lvl, (x) => levelIcon(x.n), (x) => tr(x.label), (n) => { hush(); hideHand(); store.set('level', n); newRound(n); askSound(); });
  E.levels.setAttribute('aria-label', tr(WORDS.levels));
}

addGame({
  id: 'freeze-statues',
  name: { en: 'Freeze Statues', pt: 'Estátuas' },
  tile: { color: '#E4F3FF', art: TILE },
  css: CSS,
  sounds: {
    // the music stops and everyone freezes: a frosty shimmer down, and a crackle of ice
    fzFreeze: (m, t0) => { for (let i = 0; i < 7; i++) bell(m, t0 + i * 0.035, penta(11 - i), 0.04, 0.7); hiss(m, t0, { filter: 'highpass', f: 6000, vol: 0.05, dur: 0.35, rise: 0.01, echo: 0.3 }); },
    // a pose card pops up
    fzCard: (m, t0) => { bubble(m, t0, 880, 0.09); mallet(m, t0 + 0.05, penta(7), 0.12, 0.4); },
    // the dancer moves to the next pose: a soft whoosh and a pat
    fzStrike: (m, t0) => { hiss(m, t0, { f: 800, to: 2600, q: 1, vol: 0.08, dur: 0.14, rise: 0.04 }); blip(m, t0 + 0.12, { f: 330, to: 220, vol: 0.12, dur: 0.1, rise: 0.003 }); },
    // the opposite card turns over to show the answer
    fzReveal: (m, t0) => { hiss(m, t0, { f: 1200, to: 3200, q: 1.2, vol: 0.5, dur: 0.11 }); [5, 7, 9].forEach((k, i) => bell(m, t0 + 0.12 + i * 0.08, penta(k), 0.05, 0.8)); },
  },
  build(el) {
    E = el;
    const stage = el.stage;
    stage.innerHTML = `<svg class="fz-bg" aria-hidden="true"></svg><div class="fz-ice"></div><div class="fz-meter" aria-hidden="true"></div><div class="fz-ball">${BALL}</div>
      <div class="fz-dancer">${DANCER}</div><div class="fz-cards" hidden></div>
      <button class="fz-go" type="button" hidden>${GO}<span class="fz-gonote">${NOTE('#FF6FA8')}</span></button><div class="fz-ask" hidden></div>`;
    const q = (s) => stage.querySelector(s);
    Object.assign(E, { bg: q('.fz-bg'), ball: q('.fz-ball'), meter: q('.fz-meter'), dancer: q('.fz-dancer'), cards: q('.fz-cards'), go: q('.fz-go'), ask: q('.fz-ask') });
    E.dancerSVG = E.dancer.querySelector('svg');
    const d = (s) => E.dancer.querySelector(s), all = (s) => [...E.dancer.querySelectorAll(s)];
    E.parts = { legsInk: d('.fz-legs-ink'), legs: d('.fz-legs'), torsoInk: d('.fz-torso-ink'), torso: d('.fz-torso'), armsInk: d('.fz-arms-ink'), arms: d('.fz-arms'),
      feet: all('.fz-foot'), hands: all('.fz-hand'), head: d('.fz-head') };
    E.meter.innerHTML = Array.from({ length: FREEZES }, (_, i) => `<span class="fz-m${i && i % PER_SONG === 0 ? ' song' : ''}">${FLAKE('#7FC8F5', 3.5)}</span>`).join('');
    E.go.addEventListener('click', dance);
    // the bar's own sound switch: the offer of sound goes once it's on (after the app has switched it)
    el.bar.querySelector('.sound')?.addEventListener('click', () => setTimeout(() => { if (G && !E.screen.hidden) askSound(); }, 0));
    E.levels = document.createElement('div');
    E.levels.className = 'sizes';
    E.levels.setAttribute('role', 'radiogroup');
    el.tools.append(E.levels);
    E.done = donePanel(el.tray, [{ label: WORDS.playAgain, icon: 'reset', primary: true, onClick: () => { if (G) { hush(); newRound(G.level); askSound(); } } }]);
    const labels = () => {
      renderTools();
      E.go.setAttribute('aria-label', tr(WORDS.go));
      E.cards.querySelectorAll('.fz-card').forEach((c) => c.setAttribute('aria-label', tr(POSES[c.dataset.pose].name)));
      if (!E.ask.hidden) renderAsk();
    };
    labels();
    onLang(labels);
  },
  show() {
    if (G) { resume(); return; }
    const level = savedLevel();
    if (!restore(level)) newRound(level);
    askSound();
  },
  hide() {
    pause();
    hush();
  },
  layout() { relayout(); },
  away() { pause(); },
  back() { resume(); },
});
