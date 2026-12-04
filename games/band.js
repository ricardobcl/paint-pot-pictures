// games/band.js: Paint Pot Band, a loop maker. Each row is an instrument with a face (chimes, shaker, claps, bass and
// drum), each step a paint pot she taps to fill. The big yellow button plays the loop round and round, in time, and the
// band bounces on its beats. Everything is on the C major pentatonic, so any loop sounds right. The first two levels
// are free play, and her loops are kept; the third has song cards to copy (colour by number for music) and echo cards,
// where the band plays a rhythm and she copies it by ear.
const store = gameStore('band');
let G = null;   // the game while it's open

const OUT = '#2A3350';
const INSTR = {
  chimes: { c: '#4BA6E6', name: { en: 'chimes', pt: 'sininhos' } },
  shaker: { c: '#FFD447', name: { en: 'shaker', pt: 'maraca' } },
  claps: { c: '#FF8A33', name: { en: 'claps', pt: 'palmas' } },
  bass: { c: '#57C15A', name: { en: 'bass', pt: 'contrabaixo' } },
  drum: { c: '#EF3E5C', name: { en: 'drum', pt: 'tambor' } },
};
const LEVELS = [
  { n: 2, steps: 4, rows: ['chimes', 'drum'], beat: 0.42 },
  { n: 4, steps: 8, rows: ['chimes', 'claps', 'bass', 'drum'], beat: 0.28 },
  { n: 5, steps: 8, rows: ['chimes', 'shaker', 'claps', 'bass', 'drum'], beat: 0.28, cards: true },
];
// The melodies the chimes and the bass play, a note for each step (penta(i)): a pot that's filled plays its step's note.
const TUNE = {
  4: { chimes: [5, 3, 4, 2], bass: [0, 3, 4, 3] },
  8: { chimes: [5, 3, 4, 3, 5, 4, 3, 2], bass: [0, 0, 3, 3, 4, 4, 3, 2] },
};
// Song cards for the top level, easiest first: which steps each instrument plays. Echo cards are kept hidden: the band
// plays them and she copies what she hears.
const CARDS = [
  [{ drum: [0, 4], claps: [2, 6] }, { drum: [0, 2, 4, 6], chimes: [0, 4] }, { shaker: [0, 2, 4, 6], drum: [0, 4] }, { chimes: [0, 2, 4, 6], drum: [0] }],
  [{ drum: [0, 4], claps: [2, 6], shaker: [1, 3, 5, 7] }, { bass: [0, 2, 4, 6], drum: [0, 4], chimes: [6] }, { chimes: [0, 1, 2, 3], drum: [4, 6] }, { claps: [0, 3, 6], drum: [0, 4], bass: [0] }],
  [{ drum: [0, 3, 4], claps: [2, 6], chimes: [0, 4], bass: [0, 4] }, { chimes: [0, 2, 3, 5, 7], bass: [0, 4], drum: [0, 4] }, { shaker: [0, 1, 2, 3, 4, 5, 6, 7], drum: [0, 4], claps: [2, 6] }, { bass: [0, 3, 6], chimes: [1, 4, 7], drum: [0, 4] }],
];
const ECHOES = [
  [{ drum: [0, 2, 4] }, { claps: [0, 4, 6] }, { chimes: [0, 1, 2] }, { drum: [0, 4], claps: [6] }],
  [{ drum: [0, 4], chimes: [2, 6] }, { chimes: [0, 1, 2], drum: [4] }, { bass: [0, 4], shaker: [2, 6] }, { claps: [2, 6], drum: [0, 3, 4] }],
];
const ROUND = [['card', 0], ['card', 1], ['echo', 0], ['card', 2], ['echo', 1]];
const WORDS = {
  intro: { en: 'Tap the pots, then press the yellow button!', pt: 'Toca nos potes e depois carrega no botão amarelo!' },
  card: { en: 'Make the song on the card!', pt: 'Faz a música do cartão!' },
  echo: { en: 'Listen to the band, then copy it!', pt: 'Ouve a banda e depois copia!' },
  tapPot: { en: 'Tap a paint pot!', pt: 'Toca num pote de tinta!' },
  pressPlay: { en: 'Press the yellow button!', pt: 'Carrega no botão amarelo!' },
  wholeBand: { en: 'The whole band!', pt: 'A banda toda!' },
  made: { en: 'You made the song!', pt: 'Fizeste a música!' },
  listenAgain: { en: 'Listen again!', pt: 'Ouve outra vez!' },
  done: { en: 'You played every song!', pt: 'Tocaste todas as músicas!' },
  more: { en: 'More songs', pt: 'Mais músicas' },
  play: { en: 'Play', pt: 'Tocar' },
  stop: { en: 'Stop', pt: 'Parar' },
  clear: { en: 'Empty the pots', pt: 'Esvaziar os potes' },
  clearSure: { en: 'Empty them all?', pt: 'Esvaziar todos?' },
  cardName: { en: 'The song card', pt: 'O cartão da música' },
  hear: { en: 'Hear the band again', pt: 'Ouvir a banda outra vez' },
  levels: { en: '{n} instruments', pt: '{n} instrumentos' },
  who: { en: 'The {name}', pt: 'O {name}' },
};

const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const tint = (h, to, t) => { const a = hex(h), b = hex(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; };
const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
const level = () => LEVELS.find((l) => l.n === G.n) || LEVELS[0];

/* ---------- sound ---------- */
// The band plays through a volume of its own: stopping the music, or leaving, turns it off, notes already on their way
// included.
let mix = null;
function voice(make) {
  play((m, t0) => {
    if (!mix || mix.a !== m.a) {
      const out = m.a.createGain(), room = m.a.createGain();
      out.gain.value = room.gain.value = 0.85;   // a whole band at once: a little under the app's other sounds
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
const SOUND = {
  // a soft round tom: a thump that drops in pitch, and a pat of noise
  drum: (m, t, v) => { blip(m, t, { f: 170, to: 58, glide: 0.16, vol: 0.5 * v, dur: 0.34, rise: 0.002 }); hiss(m, t, { filter: 'lowpass', f: 1000, vol: 0.07 * v, dur: 0.05, rise: 0.001 }); },
  // a shaker: a quick swish of high noise
  shaker: (m, t, v) => { hiss(m, t, { filter: 'highpass', f: 4800, q: 0.7, vol: 0.17 * v, dur: 0.11, rise: 0.03 }); hiss(m, t + 0.05, { filter: 'highpass', f: 6500, q: 0.7, vol: 0.08 * v, dur: 0.06, rise: 0.01 }); },
  // claps: three quick slaps and a little room
  claps: (m, t, v) => {
    [0, 0.012, 0.025].forEach((d) => hiss(m, t + d, { f: 1300, q: 1.2, vol: 0.5 * v, dur: 0.03, rise: 0.001 }));
    hiss(m, t + 0.035, { f: 1150, q: 0.9, vol: 0.32 * v, dur: 0.16, rise: 0.002, echo: 0.3 });
  },
  // chimes: a little bell and a mallet on its step's note
  chimes: (m, t, v, f) => { bell(m, t, f, 0.075 * v, 1.0); mallet(m, t, f, 0.08 * v, 0.3); },
  // bass: a round low note, plucked
  bass: (m, t, v, f) => { blip(m, t, { type: 'triangle', f, vol: 0.3 * v, dur: 0.42, rise: 0.006 }); blip(m, t, { f: f * 2, vol: 0.06 * v, dur: 0.12, rise: 0.003 }); },
};
const noteOf = (row, step, steps) => (row === 'chimes' ? penta(TUNE[steps].chimes[step]) : row === 'bass' ? penta(TUNE[steps].bass[step]) / 4 : 0);
function sound(row, step, at = 0, v = 1) {
  const steps = level().steps, f = noteOf(row, step, steps);
  voice((m, t0) => SOUND[row](m, t0 + at, v, f));
}
const applause = (m, t0) => { for (let i = 0; i < 16; i++) hiss(m, t0 + i * 0.06 + Math.random() * 0.04, { f: 1100 + Math.random() * 600, q: 1.1, vol: 0.12 * (1 - i / 20), dur: 0.04, rise: 0.001, echo: 0.2 }); };

/* ---------- art ---------- */
// A face: eyes that blink, cheeks and a smile; singing, happy eyes and an open mouth. A still one shows only the singing.
const STILL_FACE = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-13 1.5Q-9-4 -5 1.5M5 1.5Q9-4 13 1.5" fill="none" stroke="${OUT}" stroke-width="2.8" stroke-linecap="round"/>
  <ellipse cx="-15" cy="8" rx="4.4" ry="2.8" fill="#FF8FB1"/><ellipse cx="15" cy="8" rx="4.4" ry="2.8" fill="#FF8FB1"/>
  <ellipse cx="0" cy="10.5" rx="4.6" ry="5.4" fill="${OUT}"/><ellipse cx="0" cy="13.4" rx="2.8" ry="1.9" fill="#FF8FB1"/></g>`;
const FACE = (x, y, s = 1) => `<g class="bnd-face" transform="translate(${x} ${y}) scale(${s})">
  <g class="bnd-eyes"><ellipse cx="-9" cy="0" rx="3.6" ry="4.6" fill="${OUT}"/><ellipse cx="9" cy="0" rx="3.6" ry="4.6" fill="${OUT}"/><circle cx="-7.8" cy="-1.6" r="1.4" fill="#fff"/><circle cx="10.2" cy="-1.6" r="1.4" fill="#fff"/></g>
  <path class="bnd-happy" d="M-13 1.5Q-9-4 -5 1.5M5 1.5Q9-4 13 1.5" fill="none" stroke="${OUT}" stroke-width="2.8" stroke-linecap="round"/>
  <ellipse cx="-15" cy="8" rx="4.4" ry="2.8" fill="#FF8FB1" opacity=".9"/><ellipse cx="15" cy="8" rx="4.4" ry="2.8" fill="#FF8FB1" opacity=".9"/>
  <path class="bnd-smile" d="M-5 8Q0 13 5 8" fill="none" stroke="${OUT}" stroke-width="2.8" stroke-linecap="round"/>
  <g class="bnd-sing"><ellipse cx="0" cy="10.5" rx="4.6" ry="5.4" fill="${OUT}"/><ellipse cx="0" cy="13.4" rx="2.8" ry="1.9" fill="#FF8FB1"/></g></g>`;
const L = `stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const CHAR = {
  drum: `<g class="bnd-sticks"><path d="M28 6L50 36M72 6L50 36" stroke="#9A6B3C" stroke-width="5" stroke-linecap="round"/><circle cx="27" cy="5" r="5" fill="#FFD447" ${L}/><circle cx="73" cy="5" r="5" fill="#FFD447" ${L}/></g>
    <path d="M16 38V84Q16 92 50 92T84 84V38Z" fill="#EF3E5C" ${L}/>
    <path d="M16 80Q16 88 50 88T84 80" fill="none" stroke="#FFD447" stroke-width="6"/>
    <ellipse cx="50" cy="38" rx="34" ry="10" fill="#FFF4DC" ${L}/>
    ${FACE(50, 60)}`,
  shaker: `<rect x="44" y="64" width="12" height="32" rx="6" fill="#C98B4E" ${L}/>
    <ellipse cx="50" cy="40" rx="31" ry="31" fill="#FFD447" ${L}/>
    <path d="M23 55Q50 66 77 55" fill="none" stroke="#EF3E5C" stroke-width="5" stroke-linecap="round"/>
    <path d="M31 17q4 4 0 8M50 11q4 4 0 8M69 17q4 4 0 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    ${FACE(50, 36)}
    <g class="bnd-lines" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"><path d="M10 30l-7-3M9 44H1M84 26l7-4M86 42h8"/></g>`,
  claps: `<circle cx="50" cy="58" r="31" fill="#FF8A33" ${L}/>
    <g class="bnd-hand-l"><ellipse cx="17" cy="38" rx="11" ry="14" fill="#fff" ${L} transform="rotate(-18 17 38)"/></g>
    <g class="bnd-hand-r"><ellipse cx="83" cy="38" rx="11" ry="14" fill="#fff" ${L} transform="rotate(18 83 38)"/></g>
    ${FACE(50, 58)}`,
  chimes: `<circle cx="50" cy="9" r="5" fill="none" ${L}/>
    <circle cx="50" cy="90" r="7" fill="${tint('#4BA6E6', OUT, 0.28)}" ${L}/>
    <path d="M50 14C33 14 27 27 27 43L26 64C25 74 18 79 11 83H89C82 79 75 74 74 64L73 43C73 27 67 14 50 14Z" fill="#4BA6E6" ${L}/>
    <rect x="8" y="80" width="84" height="10" rx="5" fill="${tint('#4BA6E6', OUT, 0.28)}" ${L}/>
    <path d="M35 30C32.5 40 32 52 31.5 64" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>
    ${FACE(50, 52)}`,
  bass: `<rect x="45" y="1" width="10" height="34" rx="4" fill="#9A6B3C" ${L}/>
    <ellipse cx="50" cy="44" rx="21" ry="17" fill="#57C15A" ${L}/>
    <ellipse cx="50" cy="71" rx="30" ry="25" fill="#57C15A" ${L}/>
    <path d="M37 46q13 6 26 0" fill="none" stroke="#3E9A45" stroke-width="3" stroke-linecap="round"/>
    <path d="M45 20V92M50 20V92M55 20V92" stroke="#fff" stroke-width="1.6" opacity=".6"/>
    <rect x="40" y="88" width="20" height="6" rx="3" fill="#9A6B3C" ${L}/>
    ${FACE(50, 70)}`,
};
const charSVG = (row) => `<svg viewBox="-4 -4 108 108" aria-hidden="true">${CHAR[row]}</svg>`;
// A paint pot: white and empty, or full of its row's paint, with a drip over the rim.
const POT = (c) => `<svg viewBox="13 12 74 84" aria-hidden="true">
  <path d="M21 36Q21 15 50 15T79 36" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <path class="bnd-tin" d="M19 34L23 83Q24 93 34 93H66Q76 93 77 83L81 34Z" fill="#fff" ${L}/>
  <path class="bnd-paint" d="M19 34L23 83Q24 93 34 93H66Q76 93 77 83L81 34Z" fill="${c}" ${L}/>
  <path class="bnd-paint" d="M30 38q-2 18 3 22q5 3 5-6v-12z" fill="${c}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="50" cy="34" rx="31" ry="10" fill="#E3E8F0" ${L}/>
  <ellipse class="bnd-paint" cx="50" cy="35" rx="26" ry="6.6" fill="${c}"/>
  <ellipse class="bnd-paint" cx="42" cy="33.5" rx="9" ry="2.2" fill="#fff" opacity=".55"/>
  <path d="M29 48Q29.5 66 32 80" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>
</svg>`;
const HAND = `<svg viewBox="0 0 64 80" aria-hidden="true"><g stroke="${OUT}" stroke-width="3" stroke-linejoin="round">
  <rect x="20" y="66" width="30" height="12" rx="4" fill="#4BA6E6"/>
  <rect x="24" y="27" width="11" height="18" rx="5.5" fill="#fff"/><rect x="34" y="29" width="11" height="17" rx="5.5" fill="#fff"/><rect x="43" y="32" width="10" height="15" rx="5" fill="#fff"/>
  <path d="M12 44c-4-4-9-1-7 4l10 16c3 4 6 6 12 6h14c9 0 14-6 14-15V40H12z" fill="#fff"/>
  <rect x="12" y="3" width="12" height="44" rx="6" fill="#fff"/>
  </g><path d="M27 40v8M37 41v7M46 42v6" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round" opacity=".35"/></svg>`;
const PLAY_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path class="bnd-tri" d="M17 11.5v25a2 2 0 0 0 3 1.7l19.5-12.5a2 2 0 0 0 0-3.4L20 9.8a2 2 0 0 0-3 1.7z" fill="currentColor"/><rect class="bnd-sq" x="13" y="13" width="22" height="22" rx="4" fill="currentColor"/></svg>`;
const EAR_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 14A17 17 0 1 0 41 27" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M41 5v11H30" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M21 31V15l9-2.5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><ellipse cx="18" cy="31" rx="4.2" ry="3.3" fill="currentColor"/><ellipse cx="27" cy="27" rx="4.2" ry="3.3" fill="currentColor"/></svg>`;
function levelIcon(l) {
  const cols = l.steps, rows = l.rows.length, s = Math.min(36 / cols, 36 / rows) * 0.8, gx = 36 / cols, gy = Math.min(36 / rows, 9);
  const oy = 20 - (rows * gy) / 2;
  let out = '';
  l.rows.forEach((r, i) => { for (let k = 0; k < cols; k++) out += `<circle cx="${(2 + gx * (k + 0.5)).toFixed(1)}" cy="${(oy + gy * (i + 0.5)).toFixed(1)}" r="${(s / 2).toFixed(1)}" fill="${(k + i) % 2 ? INSTR[r].c : rgba(INSTR[r].c, 0.3)}"/>`; });
  if (l.cards) out = `<rect x="1" y="1" width="38" height="38" rx="6" fill="#fff" stroke="${OUT}" stroke-width="2"/>` + out;
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
}
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <g transform="translate(12 10) scale(.96)">${CHAR.drum.replace(FACE(50, 60), STILL_FACE(50, 60))}</g>
  <g transform="translate(90 30) rotate(14)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"><path d="M12 26V5l13-3.5v20" fill="none" stroke-width="3"/><ellipse cx="7.5" cy="26" rx="6" ry="4.6" fill="#4BA6E6"/><ellipse cx="20.5" cy="21.5" rx="6" ry="4.6" fill="#4BA6E6"/></g>
  <g transform="translate(2 36) rotate(-14)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"><path d="M10 22V0q5 7 11 8" fill="none" stroke-width="3" stroke-linecap="round"/><ellipse cx="5.5" cy="22" rx="6" ry="4.6" fill="#FFD447"/></g>
</svg>`;

const CSS = `
#game-band .play-stage { touch-action: none; }
#game-band .bnd-lane { position: absolute; left: 0; top: 0; border-radius: 22px; pointer-events: none; }
#game-band .bnd-head { position: absolute; left: 0; top: 0; border-radius: 18px; pointer-events: none; background: rgba(255, 200, 61, .3); box-shadow: inset 0 0 0 3px rgba(255, 200, 61, .75); opacity: 0; transition: opacity .2s ease; }
#game-band .playing .bnd-head { opacity: 1; }
#game-band .bnd-lamp { position: absolute; left: 0; top: 0; border-radius: 50%; background: var(--track); pointer-events: none; transition: background-color .08s ease, transform .08s ease; }
#game-band .bnd-lamp.on { background: #FFC83D; transform: scale(1.35); }
#game-band .bnd-cell {
  appearance: none; border: 0; padding: 0; margin: 0; background: none; position: absolute; left: 0; top: 0; cursor: pointer;
  touch-action: none; -webkit-tap-highlight-color: transparent;
}
#game-band .bnd-cell svg { display: block; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
#game-band .bnd-cell .bnd-paint { display: none; }
#game-band .bnd-cell.on .bnd-paint { display: inline; }
#game-band .bnd-cell:not(.on) svg { opacity: .78; }
#game-band .bnd-cell.ghost .bnd-paint { display: inline; opacity: .45; }
#game-band .bnd-cell.ghost svg { opacity: 1; }
#game-band .bnd-cell.hint { animation: bnd-hint 1.1s ease-in-out 3; }
@keyframes bnd-hint { 50% { scale: 1.18; filter: drop-shadow(0 0 10px var(--c)); } }   /* scale, not transform: transform places the pot */
#game-band .bnd-char { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-band .bnd-fig { width: 100%; height: 100%; transform-origin: 50% 92%; }
#game-band .bnd-char svg { display: block; width: 100%; height: 100%; overflow: visible; }
#game-band .bnd-happy, #game-band .bnd-sing, #game-band .bnd-lines { display: none; }
#game-band .bnd-char.sing .bnd-happy, #game-band .bnd-char.sing .bnd-sing, #game-band .bnd-char.sing .bnd-lines { display: inline; }
#game-band .bnd-char.sing .bnd-eyes, #game-band .bnd-char.sing .bnd-smile { display: none; }
#game-band .bnd-eyes { transform-box: fill-box; transform-origin: center; animation: bnd-blink 5s infinite; animation-delay: var(--blink, 0s); }
@keyframes bnd-blink { 0%, 93%, 100% { transform: scaleY(1); } 96% { transform: scaleY(.1); } }
#game-band .bnd-hand-l, #game-band .bnd-hand-r, #game-band .bnd-sticks { transition: transform .08s ease; transform-box: view-box; }
#game-band .bnd-char.sing .bnd-hand-l { transform: translate(14px, 8px) rotate(14deg); }
#game-band .bnd-char.sing .bnd-hand-r { transform: translate(-14px, 8px) rotate(-14deg); }
#game-band .bnd-char.sing .bnd-sticks { transform: translateY(5px); }
#game-band .bnd-bar { position: absolute; left: 0; top: 0; display: flex; align-items: center; justify-content: center; gap: 18px; }
#game-band .bnd-play {
  appearance: none; border: 0; padding: 0; cursor: pointer; touch-action: manipulation; flex: none;
  width: var(--play); height: var(--play); border-radius: 50%; display: grid; place-items: center;
  background: var(--sun); color: var(--on-sun, #1E2944); box-shadow: 0 0 0 4px var(--card), var(--shadow), inset 0 -6px 0 rgba(0, 0, 0, .14);
  transition: scale .12s ease;
}
#game-band .bnd-play svg { width: 54%; height: 54%; }
#game-band .bnd-play .bnd-sq { display: none; }
#game-band .playing .bnd-play .bnd-sq { display: inline; }
#game-band .playing .bnd-play .bnd-tri { display: none; }
#game-band .bnd-play:active { scale: .9; }
#game-band .bnd-play.invite { animation: bnd-invite 1.2s ease-in-out infinite; }
@keyframes bnd-invite { 50% { transform: scale(1.1); box-shadow: 0 0 0 4px var(--card), 0 0 0 12px rgba(255, 200, 61, .45), var(--shadow); } }
#game-band .bnd-clear { flex: none; }
#game-band .bnd-clear.armed { width: auto; padding: 0 14px; }
#game-band .bnd-clear .lbl { display: none; }
#game-band .bnd-clear.armed .lbl { display: inline; }
#game-band .bnd-card {
  appearance: none; border: 0; cursor: pointer; flex: none; position: relative; touch-action: manipulation;
  padding: 8px; border-radius: 14px; background: #fff; box-shadow: var(--shadow), inset 0 0 0 3px rgba(42, 51, 80, .12);
  transition: scale .12s ease;
}
#game-band .bnd-card svg { display: block; width: 100%; height: 100%; }
#game-band .bnd-card.echo { color: #fff; background: linear-gradient(135deg, #8E5CE6, #4BA6E6); box-shadow: inset 0 0 0 4px rgba(255, 255, 255, .55), var(--shadow); }
#game-band .bnd-card.echo svg { width: 70%; height: 70%; margin: auto; }
#game-band .bnd-card.echo.listening { animation: bnd-invite 1s ease-in-out infinite; }
#game-band .bnd-card:active { scale: .94; }
#game-band .bnd-card.won::after { content: ""; position: absolute; right: -10px; top: -10px; width: 34px; height: 34px; background: #FFC83D; clip-path: polygon(50% 0, 63% 34%, 98% 36%, 70% 59%, 80% 95%, 50% 74%, 20% 95%, 30% 59%, 2% 36%, 37% 34%); }
#game-band .bnd-card.slide { animation: bnd-slide .45s cubic-bezier(.3, 1.4, .5, 1); }
@keyframes bnd-slide { from { transform: translateY(40%) rotate(-8deg) scale(.6); opacity: 0; } }
#game-band .bnd-stars { display: flex; flex-direction: column; gap: 4px; flex: none; }
#game-band .bnd-star { width: 22px; height: 22px; color: var(--ink-soft); opacity: .28; }
#game-band .bnd-star svg { display: block; width: 100%; height: 100%; }
#game-band .bnd-star.on { color: #FFC83D; opacity: 1; animation: bnd-pop .5s cubic-bezier(.3, 1.6, .5, 1); }
@keyframes bnd-pop { from { transform: scale(0) rotate(-40deg); } }
#game-band .bnd-hand { position: absolute; left: 0; top: 0; z-index: 5; pointer-events: none; filter: drop-shadow(0 4px 6px rgba(30, 41, 68, .3)); }
#game-band .bnd-hand svg { display: block; width: 100%; height: 100%; }
`;

/* ---------- the grid: rows of instruments by steps, true where a pot is full ---------- */
const empty = (l = level()) => l.rows.map(() => Array(l.steps).fill(false));
const patternGrid = (p, l = level()) => l.rows.map((r) => Array.from({ length: l.steps }, (_, k) => !!(p[r] && p[r].includes(k))));
const same = (a, b) => a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((v, k) => v === b[i][k]));
const count = (g) => g.reduce((n, row) => n + row.filter(Boolean).length, 0);
function validGrid(g, l) {
  return Array.isArray(g) && g.length === l.rows.length && g.every((row) => Array.isArray(row) && row.length === l.steps && row.every((v) => v === true || v === false));
}
function saveGrid() {
  if (level().cards) saveCards();
  else store.set('loop-' + G.n, G.grid);
}
function saveCards() {
  const R = G.round;
  if (R) store.set('cards', { picks: R.picks, k: R.k, grid: G.grid });
}

/* ---------- timers that stop when she leaves ---------- */
const wait = (ms, f) => { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; };
function stopTimers() { G.timers.forEach(clearTimeout); G.timers.clear(); clearTimeout(G.hintTimer); }

/* ---------- building a level ---------- */
function buildLevel() {
  stopPlay();
  stopTimers();
  const l = level();
  G.layer.textContent = '';
  G.panel.hide();
  G.lanes = l.rows.map((r) => { const d = document.createElement('div'); d.className = 'bnd-lane'; d.style.background = rgba(INSTR[r].c, 0.16); G.layer.append(d); return d; });
  G.lamps = Array.from({ length: l.steps }, (_, k) => { const d = document.createElement('i'); d.className = 'bnd-lamp' + (k % 4 === 0 ? ' beat' : ''); G.layer.append(d); return d; });
  G.head = document.createElement('div');
  G.head.className = 'bnd-head';
  G.layer.append(G.head);
  G.chars = l.rows.map((r, i) => {
    const d = document.createElement('div');
    d.className = 'bnd-char';
    d.dataset.row = r;
    d.style.setProperty('--blink', `${(-i * 1.3).toFixed(1)}s`);
    d.innerHTML = `<div class="bnd-fig">${charSVG(r)}</div>`;
    d.setAttribute('role', 'img');
    G.layer.append(d);
    return d;
  });
  G.cells = l.rows.map((r, i) => Array.from({ length: l.steps }, (_, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bnd-cell';
    b.tabIndex = -1;
    b.dataset.row = i;
    b.dataset.step = k;
    b.style.setProperty('--c', INSTR[r].c);
    b.innerHTML = POT(INSTR[r].c);
    G.layer.append(b);
    return b;
  }));
  G.stars.hidden = G.cardEl.hidden = !l.cards;
  if (l.cards) startCards();
  else {
    const saved = store.get('loop-' + G.n, null);
    G.grid = validGrid(saved, l) ? saved : empty(l);
    G.round = null;
  }
  G.fullBand = G.grid.every((row) => row.some(Boolean));
  labels();
  paintCells();
  layout();
}
function labels() {
  if (!G || !G.chars) return;
  G.chars.forEach((d) => d.setAttribute('aria-label', tr(WORDS.who, { name: tr(INSTR[d.dataset.row].name) })));
  G.playBtn.setAttribute('aria-label', tr(G.play ? WORDS.stop : WORDS.play));
  G.clearBtn.setAttribute('aria-label', tr(WORDS.clear));
  G.clearLbl.textContent = tr(WORDS.clearSure);
  G.cardEl.setAttribute('aria-label', tr(G.round && G.round.kind === 'echo' ? WORDS.hear : WORDS.cardName));
}
function paintCells() {
  G.cells.forEach((row, i) => row.forEach((b, k) => { b.classList.toggle('on', G.grid[i][k]); b.setAttribute('aria-pressed', String(G.grid[i][k])); }));
  if (G.round) drawCard();
}
function renderLevels() {
  renderSizes(G.sizes, LEVELS, G.n, levelIcon, (x) => tr(WORDS.levels, { n: x.n }), (n) => {
    G.n = n;
    store.set('level', n);
    renderLevels();
    buildLevel();
    welcome();
  });
}

/* ---------- song cards and echo cards ---------- */
function newPicks() { return ROUND.map(([kind, tier]) => [kind, tier, (Math.random() * (kind === 'card' ? CARDS : ECHOES)[tier].length) | 0]); }
function startCards() {
  const l = level(), s = store.get('cards', null);
  const okPicks = (p) => Array.isArray(p) && p.length === ROUND.length && p.every((x, i) => Array.isArray(x) && x[0] === ROUND[i][0] && x[1] === ROUND[i][1] && Number.isInteger(x[2]) && x[2] >= 0 && x[2] < (x[0] === 'card' ? CARDS : ECHOES)[x[1]].length);
  if (s && typeof s === 'object' && okPicks(s.picks) && Number.isInteger(s.k) && s.k >= 0 && s.k < ROUND.length) {
    G.round = { picks: s.picks, k: s.k };
    G.grid = validGrid(s.grid, l) ? s.grid : empty(l);
  } else {
    G.round = { picks: newPicks(), k: 0 };
    G.grid = empty(l);
  }
  setCard();
}
function setCard() {
  const R = G.round, [kind, tier, i] = R.picks[R.k];
  R.kind = kind;
  R.target = patternGrid((kind === 'card' ? CARDS : ECHOES)[tier][i]);
  R.won = false;
  G.cardEl.classList.toggle('echo', kind === 'echo');
  G.cardEl.classList.remove('won');
  G.starEls.forEach((s, k) => s.classList.toggle('on', k < R.k));
  drawCard();
  labels();
}
function drawCard() {
  const R = G.round;
  if (!R) return;
  if (R.kind === 'echo') { G.cardEl.innerHTML = EAR_ICON; return; }
  const l = level(), rows = l.rows.length, steps = l.steps, gx = 16, gy = 16;
  let out = '';
  l.rows.forEach((r, i) => {
    out += `<rect x="1" y="${i * gy + 1}" width="${steps * gx - 2}" height="${gy - 2}" rx="${gy / 2 - 1}" fill="${rgba(INSTR[r].c, 0.14)}"/>`;
    for (let k = 0; k < steps; k++) {
      const x = k * gx + gx / 2, y = i * gy + gy / 2;
      if (R.target[i][k]) {
        out += `<circle cx="${x}" cy="${y}" r="6" fill="${INSTR[r].c}" stroke="${OUT}" stroke-width="1.6"/>`;
        if (G.grid[i][k]) out += `<path d="M${x - 3} ${y}l2 2.4 4-4.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      } else out += `<circle cx="${x}" cy="${y}" r="2.2" fill="#C6CEDB"/>`;
    }
  });
  G.cardEl.innerHTML = `<svg viewBox="0 0 ${steps * gx} ${rows * gy}" aria-hidden="true">${out}</svg>`;
}
// The band plays the echo card's rhythm, twice, while its pots glow where they are.
function playEcho() {
  if (!G.round || G.round.kind !== 'echo' || G.round.won) return;
  stopPlay();
  hideHand();
  G.cardEl.classList.add('listening');
  startPlay({ pattern: G.round.target, passes: 2 });
}
function checkCard(tapped) {
  const R = G.round;
  if (!R || R.won) return;
  if (same(G.grid, R.target)) { wonCard(); return; }
  // an echo copied with as many pots as the band played, but not the same ones: the wrong pots empty and it plays again
  if (R.kind === 'echo' && count(G.grid) >= count(R.target) && tapped) {
    const wrong = [];
    G.grid.forEach((row, i) => row.forEach((v, k) => { if (v && !R.target[i][k]) wrong.push([i, k]); }));
    if (!wrong.length) return;
    sfx.oops();
    wrong.forEach(([i, k]) => wobble(G.cells[i][k]));
    wait(650, () => {
      wrong.forEach(([i, k]) => { G.grid[i][k] = false; });
      paintCells();
      saveGrid();
      if (!G.toldAgain) { G.toldAgain = true; say(WORDS.listenAgain); }
      wait(500, playEcho);
    });
  }
}
function wonCard() {
  const R = G.round;
  R.won = true;
  clearTimeout(G.hintTimer);
  hideHand();
  G.cardEl.classList.remove('listening');
  sfx.chime();
  G.cardEl.classList.add('won');
  sparkle(...mid(G.cardEl), SPARKS, 10, G.cardEl.offsetWidth * 0.7);
  G.chars.forEach((c, i) => wait(i * 80, () => hop(c, 1.2)));
  const star = G.starEls[R.k];
  if (star) star.classList.add('on');
  store.set('cards', R.k + 1 < ROUND.length ? { picks: R.picks, k: R.k + 1, grid: empty() } : null);
  if (!G.toldMade) { G.toldMade = true; say(WORDS.made); }
  // the band plays her song twice, then the next card
  wait(700, () => { stopPlay(); startPlay({ passes: 2, then: nextCard }); });
}
function nextCard() {
  const R = G.round;
  if (!R) return;
  stopPlay();
  if (R.k + 1 >= ROUND.length) { finishRound(); return; }
  R.k++;
  G.grid = empty();
  sfx.whoosh();
  setCard();
  paintCells();
  saveCards();
  G.cardEl.classList.remove('slide');
  void G.cardEl.offsetWidth;
  G.cardEl.classList.add('slide');
  cardWelcome();
}
function firstWanted() {
  const R = G.round;
  for (let i = 0; R && i < R.target.length; i++) for (let k = 0; k < R.target[i].length; k++) if (R.target[i][k] && !G.grid[i][k]) return [i, k];
  return null;
}
function finishRound() {
  const R = G.round;
  R.won = true;
  G.starEls.forEach((s) => s.classList.add('on'));
  store.set('cards', null);
  G.finished = true;
  sfx.fanfare();
  confetti(Object.values(INSTR).map((x) => x.c));
  G.chars.forEach((c, i) => wait(i * 90, () => hop(c, 1.3)));
  G.panel.show(WORDS.done);
}
function cardWelcome() {
  const R = G.round;
  if (!R) return;
  if (R.kind === 'echo') {
    if (!G.toldEcho) { G.toldEcho = true; say(WORDS.echo); }
    wait(900, playEcho);
  } else if (!G.toldCard) {
    G.toldCard = true;
    say(WORDS.card);
    wait(1200, () => { const at = firstWanted(); if (at && !G.play) pointAt(G.cells[at[0]][at[1]]); });
  }
  armHint();
}

/* ---------- playing: a lookahead scheduler puts notes on the sound clock, and frames show them as they sound ----------
   The steps keep time on the sound's own clock while the sound plays, so the beat stays even however busy the page is;
   with the sound off (or the iPad holding the sound), they keep time on the page's clock, and only the band moves. */
const LOOK = 0.12;   // seconds of notes scheduled ahead
function clock() {
  const a = audio();   // the app's sound, or null when it's switched off
  return a && a.state === 'running' ? { a, now: a.currentTime } : { a: null, now: performance.now() / 1000 };
}
function startPlay(opts = {}) {
  if (G.play) return;
  const now = performance.now() / 1000;
  G.play = { next: now + 0.05, step: 0, events: [], loops: 0, first: true, onAudio: null, pattern: opts.pattern || null, passes: opts.passes || 0, then: opts.then || null,
    left: opts.passes ? opts.passes * level().steps : Infinity, endAt: null };
  G.stage.classList.add('playing');
  G.playBtn.classList.remove('invite');
  G.played = true;
  labels();
  tick();
  G.tick = setInterval(tick, 25);
  G.raf = requestAnimationFrame(frame);
}
// Stop the music. A tune that came to its end (soft) lets its last notes ring; a stop button cuts them off.
function stopPlay(soft) {
  const P = G.play;
  if (!P) return null;
  G.play = null;
  clearInterval(G.tick);
  cancelAnimationFrame(G.raf);
  if (!soft) silence();
  G.stage.classList.remove('playing');
  G.cardEl.classList.remove('listening');
  G.lamps.forEach((d) => d.classList.remove('on'));
  G.cells.flat().forEach((c) => c.classList.remove('ghost'));
  G.chars.forEach((c) => c.classList.remove('sing'));
  labels();
  return P;
}
function tick() {
  const P = G.play;
  if (!P) return;
  const l = level(), c = clock(), onAudio = !!c.a, page = performance.now() / 1000;
  if (P.onAudio !== onAudio) {
    // the clock changed (the sound woke up, or went): steps not shown yet start again on the new clock, with their notes
    if (P.events.length) {
      P.step = P.events[0].step;
      if (P.left !== Infinity) { P.left += P.events.length; P.endAt = null; }
      P.events = [];
    }
    P.next = c.now + (P.onAudio === null ? 0.05 : 0.03);
    P.onAudio = onAudio;
  }
  if (P.next < c.now - 0.25) P.next = c.now + 0.02;   // the page was asleep: carry on from now, not with a pile of notes
  const due = [];
  while (P.left > 0 && P.next < c.now + LOOK) {
    const grid = P.pattern || G.grid;
    // when: on the clock that keeps time; at: on the page's clock, for the frames
    due.push({ step: P.step, when: P.next, at: page + (P.next - c.now), hits: l.rows.filter((r, i) => grid[i][P.step]) });
    P.step = (P.step + 1) % l.steps;
    P.next += l.beat;
    if (--P.left <= 0) P.endAt = page + (P.next - c.now);
  }
  if (!due.length) return;
  P.events.push(...due);
  const hits = due.filter((d) => d.hits.length);
  if (!onAudio || !hits.length) return;
  voice((m) => {
    for (const d of hits) for (const r of d.hits) SOUND[r](m, Math.max(d.when, m.a.currentTime), 1, noteOf(r, d.step, l.steps));
  });
}
function frame() {
  const P = G.play;
  if (!P) return;
  const now = performance.now() / 1000;
  let e = null;
  while (P.events.length && P.events[0].at <= now) {
    e = P.events.shift();
    if (e.step === 0 && !P.first) P.loops++;
    P.first = false;
    showStep(e, P);
  }
  if (P.endAt != null && !P.events.length && now >= P.endAt - 0.02) { ended(stopPlay(true)); return; }
  G.raf = requestAnimationFrame(frame);
}
function showStep(e, P) {
  const l = level();
  G.head.style.transform = `translate(${G.colX[e.step] - G.cell * 0.5}px, ${G.gridY}px)`;
  G.lamps.forEach((d, k) => d.classList.toggle('on', k === e.step));
  if (e.step % 2 === 0 && !REDUCED) G.playBtn.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 160 });
  l.rows.forEach((r, i) => {
    const c = G.chars[i], on = e.hits.includes(r);
    if (on) {
      hop(c, 1);
      const cell = G.cells[i][e.step];
      if (P.pattern) { cell.classList.add('ghost'); wait(l.beat * 900, () => cell.classList.remove('ghost')); }
      else if (!REDUCED) cell.animate([{ transform: `${cell.style.transform} scale(1.16) translateY(-4%)` }, { transform: cell.style.transform }], { duration: 220, easing: 'ease-out' });
    }
  });
}
function hop(c, by) {
  c.classList.add('sing');
  clearTimeout(c.off);
  G.timers.delete(c.off);
  c.off = wait(Math.max(160, level().beat * 700), () => c.classList.remove('sing'));
  if (!REDUCED) c.firstChild.animate([{ transform: 'translateY(0) scale(1)' }, { transform: `translateY(${-9 * by}%) scale(${1 - 0.04 * by}, ${1 + 0.05 * by})`, offset: 0.35 }, { transform: 'translateY(0) scale(1.04, .95)', offset: 0.75 }, { transform: 'translateY(0) scale(1)' }], { duration: 260, easing: 'ease-out' });
}
function wobble(el) {
  if (!REDUCED) el.animate([{ transform: el.style.transform }, { transform: `${el.style.transform} rotate(-12deg)` }, { transform: `${el.style.transform} rotate(10deg)` }, { transform: `${el.style.transform} rotate(-5deg)` }, { transform: el.style.transform }], { duration: 450 });
}
function demoOver() {
  G.cardEl.classList.remove('listening');
  armHint();
}
// A tune with an end came to it (or was stopped): what was waiting for it happens now.
function ended(P) {
  if (!P) return;
  if (P.pattern) demoOver();
  if (P.then) P.then();
}
function togglePlay() {
  hideHand();
  if (G.play) {
    const P = stopPlay();
    sfx.tap();
    if (!P.pattern && !P.passes && P.loops >= 2 && count(G.grid)) bow();
    ended(P);
  } else {
    sfx.tap();
    startPlay();
  }
  armHint();
}
// After a good long play, the band takes a bow, and the grown-ups clap.
function bow() {
  voice(applause);
  G.chars.forEach((c, i) => wait(i * 70, () => {
    if (!REDUCED) c.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(16deg) translateY(4%)', offset: 0.45 }, { transform: 'rotate(16deg) translateY(4%)', offset: 0.6 }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' });
    sparkle(...mid(c), SPARKS, 5, G.cell * 0.5);
  }));
}

/* ---------- tapping and painting pots: a finger fills the pots it slides over, or empties them if it started on a full one ---------- */
const strokes = new Map();   // finger -> { fill, last }
function cellAt(x, y) {
  const l = level(), i = Math.floor((y - G.gridY) / G.rowH), k = Math.round((x - G.colX[0]) / G.pitch);
  if (i < 0 || i >= l.rows.length || k < 0 || k >= l.steps) return null;
  const cy = G.gridY + G.rowH * (i + 0.5), cx = G.colX[k];
  // a near miss counts: anywhere in the pot's own square, and a little round it
  return Math.abs(x - cx) <= G.pitch * 0.55 && Math.abs(y - cy) <= G.rowH * 0.55 ? [i, k] : null;
}
function setCell(i, k, on, tapped) {
  if (G.finished && level().cards) return;
  const R = G.round;
  if (G.grid[i][k] === on) return;
  if (on && R && R.kind === 'card' && !R.won && !R.target[i][k]) {
    // not on the card: the pot won't take that paint (only a tap says so; a slide just passes over)
    if (tapped) { sfx.oops(); wobble(G.cells[i][k]); }
    return;
  }
  if (R && R.won) return;
  G.grid[i][k] = on;
  const cell = G.cells[i][k], r = level().rows[i];
  cell.classList.toggle('on', on);
  cell.setAttribute('aria-pressed', String(on));
  if (on) {
    sound(r, k, 0, G.play ? 0.55 : 0.9);
    if (!REDUCED) cell.animate([{ transform: `${cell.style.transform} scale(.7)` }, { transform: `${cell.style.transform} scale(1.15)`, offset: 0.55 }, { transform: cell.style.transform }], { duration: 300, easing: 'ease-out' });
    if (!G.play) hop(G.chars[i], 0.7);
  } else {
    voice((m, t0) => bubble(m, t0, 330, 0.08));
    if (!REDUCED) cell.animate([{ transform: `${cell.style.transform} scale(.85)` }, { transform: cell.style.transform }], { duration: 180 });
  }
  saveGrid();
  if (R) { drawCard(); checkCard(tapped); }
  else if (on && !G.fullBand && G.grid.every((row) => row.some(Boolean))) {
    // every instrument has a pot: the whole band is playing
    G.fullBand = true;
    wait(250, () => {
      sfx.chime();
      G.chars.forEach((c, j) => wait(j * 80, () => { hop(c, 1.2); sparkle(...mid(c), SPARKS, 5, G.cell * 0.55); }));
      say(WORDS.wholeBand);
    });
  }
  if (!G.played && !R && count(G.grid) >= 1) G.playBtn.classList.add('invite');
}
function onDown(e) {
  if (!G || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary) strokes.clear();   // a new first finger: any lift that went missing is over
  if (e.target.closest('.bnd-bar')) return;
  if (performance.now() - G.shownAt < 350) return;
  const r = G.stage.getBoundingClientRect(), at = cellAt(e.clientX - r.left, e.clientY - r.top);
  if (!at) return;
  e.preventDefault();
  try { G.stage.setPointerCapture(e.pointerId); } catch (err) { /* taps still work */ }
  hideHand();
  if (G.play && G.play.pattern) ended(stopPlay());   // she's started copying: the band stops to let her
  const [i, k] = at, fill = !G.grid[i][k];
  strokes.set(e.pointerId, { fill, last: i + ',' + k });
  setCell(i, k, fill, true);
  armHint();
}
function onMove(e) {
  const s = strokes.get(e.pointerId);
  if (!s || !G) return;
  const r = G.stage.getBoundingClientRect(), at = cellAt(e.clientX - r.left, e.clientY - r.top);
  if (!at || at.join() === s.last) return;
  s.last = at.join();
  setCell(at[0], at[1], s.fill, false);
}

/* ---------- hints: a hand shows what to do after a quiet spell ---------- */
function armHint() {
  clearTimeout(G.hintTimer);
  G.hintTimer = setTimeout(hint, 12000);
}
function hint() {
  if (!G || G.el.screen.hidden || G.finished) return;
  const R = G.round;
  if (G.play) { armHint(); return; }   // she's listening: no nagging
  if (R && !R.won) {
    if (R.kind === 'echo') { playEcho(); return; }
    // the next pot the card wants
    const at = firstWanted();
    if (at) {
      const c = G.cells[at[0]][at[1]];
      pointAt(c);
      c.classList.remove('hint');
      void c.offsetWidth;
      c.classList.add('hint');
      say(WORDS.card);
    }
    return;
  }
  if (!count(G.grid)) { pointAt(G.cells[0][0]); say(WORDS.tapPot); }
  else if (!G.played) { pointAt(G.playBtn); G.playBtn.classList.add('invite'); say(WORDS.pressPlay); }
}
function pointAt(el) {
  const h = G.hand, s = Math.max(56, Math.min(96, G.cell * 0.62)), r = el.getBoundingClientRect(), st = G.stage.getBoundingClientRect();
  const x = r.left - st.left + r.width * 0.5, y = r.top - st.top + r.height * 0.62;
  h.style.width = s + 'px';
  h.style.height = s * 1.25 + 'px';
  const base = `translate(${x - s * 0.28}px, ${y}px)`;
  h.hidden = false;
  h.style.transform = base;
  h.getAnimations().forEach((a) => a.cancel());
  if (!REDUCED) h.animate([{ transform: `${base} translateY(30%)`, opacity: 0 }, { transform: base, opacity: 1, offset: 0.25 }, { transform: `${base} translateY(-12%) scale(.92)`, offset: 0.45 },
    { transform: base, offset: 0.6 }, { transform: `${base} translateY(-12%) scale(.92)`, offset: 0.78 }, { transform: base, opacity: 1, offset: 0.9 }, { transform: base, opacity: 0 }],
  { duration: 2600, easing: 'ease-in-out' }).onfinish = () => { h.hidden = true; };
  else wait(2600, () => { h.hidden = true; });
}
function hideHand() { if (G.hand && !G.hand.hidden) { G.hand.getAnimations().forEach((a) => a.cancel()); G.hand.hidden = true; } }
function welcome() {
  if (level().cards) {
    if (G.round && G.round.won && !G.finished) nextCard();   // she left while the band played her finished song
    else if (!G.finished) cardWelcome();
    return;
  }
  if (!G.toldIntro) { G.toldIntro = true; say(WORDS.intro); }
  if (!count(G.grid)) wait(900, () => pointAt(G.cells[0][0]));
  else if (!G.played) G.playBtn.classList.add('invite');
  armHint();
}

/* ---------- layout: characters down the left, pots in lanes, and the buttons underneath ---------- */
function layout() {
  if (!G || G.el.screen.hidden || !G.cells) return;
  const W = G.stage.clientWidth, H = G.stage.clientHeight;
  if (W < 80 || H < 80) return;
  const l = level(), rows = l.rows.length, steps = l.steps, pad = 10;
  const u = Math.max(0.75, Math.min(1.3, Math.min(W, H) / 640));
  const play = Math.max(64, Math.round(84 * u)), cardH = Math.round(Math.max(72, Math.min(150, 96 * u, H * 0.14))), barH = Math.max(play, l.cards ? cardH : 0) + 16;
  const lampS = Math.max(8, Math.round(11 * u)), top = pad + lampS + 10;
  const aw = W - pad * 2, ah = H - top - barH - pad;
  // a pot's square, from the width (with a character's column worth 1.3 pots, less in a narrow window), and the height
  const cw = W < 700 ? 1.1 : 1.3, cell = Math.floor(Math.min(aw / (steps + cw + 0.05), ah / rows, 170));
  const rowH = Math.min(ah / rows, cell * 1.55), charW = cell * cw, gridW = charW + steps * cell, x0 = Math.round((W - gridW) / 2);
  const gridH = rowH * rows, gridY = Math.round(top + Math.max(0, (ah - gridH) / 2));
  Object.assign(G, { cell, rowH, pitch: cell, gridY });
  G.colX = Array.from({ length: steps }, (_, k) => x0 + charW + cell * (k + 0.5));
  const potS = cell * 0.84, charS = Math.min(charW * 0.98, rowH * 1.1);
  l.rows.forEach((r, i) => {
    const cy = gridY + rowH * (i + 0.5);
    const lane = G.lanes[i];
    Object.assign(lane.style, { width: `${charW * 0.55 + steps * cell + 8}px`, height: `${Math.min(rowH - 6, cell * 1.02)}px`, transform: `translate(${x0 + charW * 0.45 - 4}px, ${cy - Math.min(rowH - 6, cell * 1.02) / 2}px)` });
    const ch = G.chars[i];
    Object.assign(ch.style, { width: `${charS}px`, height: `${charS}px`, transform: `translate(${x0 + (charW - charS) / 2 - cell * 0.08}px, ${cy - charS / 2}px)` });
    G.cells[i].forEach((b, k) => {
      b.style.width = b.style.height = potS + 'px';
      b.style.transform = `translate(${G.colX[k] - potS / 2}px, ${cy - potS / 2}px)`;
    });
  });
  G.lamps.forEach((d, k) => { const s = k % 4 === 0 ? lampS * 1.25 : lampS; Object.assign(d.style, { width: `${s}px`, height: `${s}px`, transform: `translate(${G.colX[k] - s / 2}px, ${gridY - lampS - 8 - (s - lampS) / 2}px)` }); });
  Object.assign(G.head.style, { width: `${cell}px`, height: `${gridH}px` });
  if (G.play) G.head.style.transform = `translate(${G.colX[Math.max(0, (G.play.step + steps - 1) % steps)] - cell / 2}px, ${gridY}px)`;
  // the buttons: song card and stars, the big play button, and the bin
  const bar = G.bar;
  bar.style.setProperty('--play', play + 'px');
  Object.assign(bar.style, { width: `${W}px`, height: `${barH}px`, transform: `translate(0, ${Math.min(H - barH, gridY + gridH + 6)}px)` });
  if (l.cards) {
    const cw = Math.round(((cardH - 16) * steps) / rows) + 16;
    Object.assign(G.cardEl.style, { width: `${Math.min(cw, W * 0.42)}px`, height: `${cardH}px` });
    G.stars.style.flexDirection = cardH > 5 * 26 ? 'column' : 'row';
  }
}

addGame({
  id: 'band',
  name: { en: 'Paint Pot Band', pt: 'Banda dos Potes' },
  tile: { color: '#D6F5EC', art: TILE },
  css: CSS,
  build(el) {
    const stage = el.stage;
    stage.innerHTML = `<div class="bnd-layer"></div>
      <div class="bnd-bar">
        <div class="bnd-stars" aria-hidden="true"></div>
        <button class="bnd-card" type="button" data-act="card"></button>
        <button class="bnd-play" type="button" data-act="play">${PLAY_ICON}</button>
        <button class="btn icon bnd-clear" type="button" data-act="clear">${ICON.trash}<span class="lbl"></span></button>
      </div>
      <div class="bnd-hand" hidden>${HAND}</div>`;
    const sizes = document.createElement('div');
    sizes.className = 'sizes';
    sizes.setAttribute('role', 'radiogroup');
    el.tools.append(sizes);
    const saved = store.get('level', 2);
    G = {
      el, stage, sizes, n: LEVELS.some((l) => l.n === saved) ? saved : 2,
      layer: stage.querySelector('.bnd-layer'), bar: stage.querySelector('.bnd-bar'), stars: stage.querySelector('.bnd-stars'),
      cardEl: stage.querySelector('.bnd-card'), playBtn: stage.querySelector('.bnd-play'), clearBtn: stage.querySelector('.bnd-clear'),
      clearLbl: stage.querySelector('.bnd-clear .lbl'), hand: stage.querySelector('.bnd-hand'),
      timers: new Set(), play: null, grid: [], cells: null, chars: [], lamps: [], lanes: [], round: null, cell: 80, colX: [],
    };
    G.starEls = ROUND.map(() => { const s = document.createElement('span'); s.className = 'bnd-star'; s.innerHTML = STAR; G.stars.append(s); return s; });
    G.panel = donePanel(el.tray, [{ label: WORDS.more, icon: 'arrow', primary: true, onClick: () => { G.finished = false; G.panel.hide(); store.set('cards', null); buildLevel(); welcome(); } }]);
    G.playBtn.addEventListener('click', togglePlay);
    G.cardEl.addEventListener('click', () => {
      const R = G.round;
      if (!R) return;
      if (R.kind === 'echo') { sfx.pick(3); playEcho(); return; }
      // a song card: the band plays it once, its pots glowing, so she can hear what she's making
      if (R.won || G.finished) return;
      sfx.pick(5);
      if (!REDUCED) G.cardEl.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 250 });
      ended(stopPlay());
      hideHand();
      startPlay({ pattern: R.target, passes: 1 });
    });
    G.clearBtn.addEventListener('click', () => {
      const b = G.clearBtn;
      if (!count(G.grid) || (G.round && G.round.won)) return;
      if (!b.classList.contains('armed')) {
        sfx.tap();
        b.classList.add('armed');
        clearTimeout(G.armTimer);
        G.armTimer = setTimeout(() => b.classList.remove('armed'), 3000);
        layout();
        return;
      }
      b.classList.remove('armed');
      clearTimeout(G.armTimer);
      G.grid = empty();
      G.fullBand = false;
      paintCells();
      saveGrid();
      sfx.clear();
      layout();
    });
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => stage.addEventListener(t, (e) => strokes.delete(e.pointerId)));
    document.addEventListener('keydown', (e) => {
      if (!G || G.el.screen.hidden || e.repeat || e.target.closest('button, input')) return;
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    });
    // the iPad switched to another app or locked: the music stops
    document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.play) stopPlay(); });
    onLang(() => { if (G.cells) { renderLevels(); labels(); } });
  },
  show() {
    G.shownAt = performance.now();
    renderLevels();
    if (!G.cells) buildLevel();
    else { paintCells(); layout(); }
    welcome();
  },
  hide() {
    if (!G) return;
    stopPlay();
    stopTimers();
    strokes.clear();
    hideHand();
    G.clearBtn.classList.remove('armed');
    clearTimeout(G.armTimer);
    silence();
  },
  layout() { layout(); },
});
