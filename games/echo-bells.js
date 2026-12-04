// games/echo-bells.js: Echo Bells. Painted bells with faces sing a little tune, lighting up as they ring, and she plays
// it back. A right copy makes the next tune one note longer; a slip plays it again slowly, and two slips make it one
// note shorter, so the tune settles at what she can hold in mind. Eight tunes make a round, which ends in a concert of
// all her tunes. On the hardest level two bells swap places before her turn. With the sound off, lights carry the tune.
const store = gameStore('echo-bells');
let G = null;   // the game while it's open: its elements, the bells, the round and the phase

const OUT = '#2A3350';
const TUNES = 8;   // tunes in a round
const LEVELS = [
  { n: 3, start: 2, min: 1, gap: 0.68 },
  { n: 4, start: 3, min: 2, gap: 0.62 },
  { n: 5, start: 3, min: 2, gap: 0.56, swap: true },
];
// The bells of each level, low to high: a colour, a name and a note on the C major pentatonic (penta(i)).
const PAINT = {
  red: { c: '#EF3E5C', name: { en: 'red', pt: 'vermelho' } },
  yellow: { c: '#FFD447', name: { en: 'yellow', pt: 'amarelo' } },
  green: { c: '#57C15A', name: { en: 'green', pt: 'verde' } },
  blue: { c: '#4BA6E6', name: { en: 'blue', pt: 'azul' } },
  purple: { c: '#8E5CE6', name: { en: 'purple', pt: 'roxo' } },
};
const SETS = {
  3: [['red', 0], ['yellow', 2], ['blue', 3]],
  4: [['red', 0], ['yellow', 2], ['green', 3], ['blue', 5]],
  5: [['red', 0], ['yellow', 2], ['green', 3], ['blue', 4], ['purple', 5]],
};
const WORDS = {
  intro: { en: 'Listen to the bells, then play their tune!', pt: 'Ouve os sinos e depois toca a música deles!' },
  turn: { en: 'Your turn!', pt: 'Agora tu!' },
  again: { en: 'Listen again.', pt: 'Ouve outra vez.' },
  hint: { en: 'Tap the bells!', pt: 'Toca nos sinos!' },
  swap: { en: 'Watch! They swap places!', pt: 'Olha! Eles trocam de lugar!' },
  concert: { en: 'Bravo! Now the bells play all your tunes!', pt: 'Bravo! Agora os sinos tocam todas as tuas músicas!' },
  done: { en: 'What a concert!', pt: 'Que concerto!' },
  bells: { en: '{n} bells', pt: '{n} sinos' },
  bell: { en: 'The {name} bell', pt: 'O sino {name}' },
  replay: { en: 'Hear the tune again', pt: 'Ouvir a música outra vez' },
  playAgain: { en: 'Play again', pt: 'Jogar outra vez' },
};

const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const tint = (h, to, t) => { const a = hex(h), b = hex(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; };
const level = () => LEVELS.find((l) => l.n === G.n) || LEVELS[0];

/* ---------- sound: the bells' own notes go through a volume of their own, which hide() turns off ---------- */
let mix = null;
function voice(make) {
  play((m, t0) => {
    if (!mix || mix.a !== m.a) {
      const out = m.a.createGain(), room = m.a.createGain();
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
// A hand bell: a round note with its octave, a little twinkle and the knock of the clapper.
function ring(m, t, f, vol = 1) {
  blip(m, t, { f, vol: 0.17 * vol, dur: 1.5, echo: 0.35 });
  blip(m, t, { f: f * 2, vol: 0.05 * vol, dur: 0.7, echo: 0.3 });
  blip(m, t, { f: f * 3, vol: 0.02 * vol, dur: 0.35 });
  blip(m, t, { f: f * 4.2, vol: 0.035 * vol, dur: 0.05, rise: 0.002 });
}

/* ---------- art ---------- */
function bellSVG(b) {
  return `<svg viewBox="0 0 100 150" aria-hidden="true">
    <path d="M50 1V33" stroke="#9A6B3C" stroke-width="4" stroke-linecap="round"/>
    <circle cx="50" cy="39" r="6" fill="none" stroke="${OUT}" stroke-width="3.5"/>
    <g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="50" cy="134" r="8.5" fill="${b.d}"/>
      <path d="M50 44C34 44 27 56 27 72L26 98C25 110 18 116 10 120H90C82 116 75 110 74 98L73 72C73 56 66 44 50 44Z" fill="${b.c}"/>
      <rect x="7" y="115" width="86" height="12" rx="6" fill="${b.d}"/>
    </g>
    <path d="M35.5 60C32.5 70 32 84 31.5 102" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".5"/>
    <g class="ebl-open"><ellipse cx="41" cy="84" rx="4.3" ry="5.5" fill="${OUT}"/><ellipse cx="59" cy="84" rx="4.3" ry="5.5" fill="${OUT}"/>
      <circle cx="42.5" cy="82" r="1.7" fill="#fff"/><circle cx="60.5" cy="82" r="1.7" fill="#fff"/></g>
    <path class="ebl-happy" d="M36.5 86Q41 79.5 45.5 86M54.5 86Q59 79.5 63.5 86" fill="none" stroke="${OUT}" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="33.5" cy="95" rx="5" ry="3.3" fill="#FF8FB1" opacity=".9"/><ellipse cx="66.5" cy="95" rx="5" ry="3.3" fill="#FF8FB1" opacity=".9"/>
    <path class="ebl-smile" d="M44 95Q50 101.5 56 95" fill="none" stroke="${OUT}" stroke-width="3.2" stroke-linecap="round"/>
    <g class="ebl-sing"><ellipse cx="50" cy="98.5" rx="5.4" ry="6.6" fill="${OUT}"/><ellipse cx="50" cy="102.2" rx="3.3" ry="2.3" fill="#FF8FB1"/></g>
    <ellipse class="ebl-o" cx="50" cy="98" rx="3.3" ry="3.8" fill="${OUT}"/>
  </svg>`;
}
// A little bell for the level buttons.
const miniBell = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-9C-5-9-6.5-5-6.5-1L-7 4C-7.5 6-9 7-10 8H10C9 7 7.5 6 7 4L6.5-1C6.5-5 5-9 0-9Z" fill="${c}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/><circle cy="10.5" r="2.2" fill="${OUT}"/></g>`;
function bellsIcon(n) {
  const set = SETS[n], pos = n === 3 ? [[8, 21], [20, 21], [32, 21]] : n === 4 ? [[12, 12], [28, 12], [12, 30], [28, 30]] : [[8, 12], [20, 12], [32, 12], [14, 30], [26, 30]];
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${set.map(([p], i) => miniBell(pos[i][0], pos[i][1], n === 3 ? 0.62 : 0.55, PAINT[p].c)).join('')}</svg>`;
}
const NOTE = (c) => `<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M11 28V6l15-4v20" fill="none" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/><ellipse cx="7" cy="28" rx="6.5" ry="5" fill="${c}" stroke="${OUT}" stroke-width="2.6"/><ellipse cx="22" cy="23" rx="6.5" ry="5" fill="${c}" stroke="${OUT}" stroke-width="2.6"/></svg>`;
const HAND = `<svg viewBox="0 0 64 80" aria-hidden="true"><g stroke="${OUT}" stroke-width="3" stroke-linejoin="round">
  <rect x="20" y="66" width="30" height="12" rx="4" fill="#4BA6E6"/>
  <rect x="24" y="27" width="11" height="18" rx="5.5" fill="#fff"/><rect x="34" y="29" width="11" height="17" rx="5.5" fill="#fff"/><rect x="43" y="32" width="10" height="15" rx="5" fill="#fff"/>
  <path d="M12 44c-4-4-9-1-7 4l10 16c3 4 6 6 12 6h14c9 0 14-6 14-15V40H12z" fill="#fff"/>
  <rect x="12" y="3" width="12" height="44" rx="6" fill="#fff"/>
  </g><path d="M27 40v8M37 41v7M46 42v6" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round" opacity=".35"/></svg>`;
const REPLAY = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 14A17 17 0 1 0 41 27" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M41 5v11H30" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M21 31V15l9-2.5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><ellipse cx="18" cy="31" rx="4.2" ry="3.3" fill="currentColor"/><ellipse cx="27" cy="27" rx="4.2" ry="3.3" fill="currentColor"/></svg>`;

// The games screen's tile: one big bell singing, swinging from its beam, with two notes flying off.
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="22" y="5" width="70" height="10" rx="5" fill="#D9A066" stroke="${OUT}" stroke-width="3"/>
  <g transform="rotate(-8 55 15)">
    <path d="M55 15V21" stroke="#9A6B3C" stroke-width="3.5" stroke-linecap="round"/>
    <g transform="translate(12 -7.7) scale(.86)" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="50" cy="38" r="5.5" fill="none" stroke="${OUT}" stroke-width="3.6"/>
      <circle cx="50" cy="134" r="9" fill="${tint('#EF3E5C', OUT, 0.28)}" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M50 44C34 44 27 56 27 72L26 98C25 110 18 116 10 120H90C82 116 75 110 74 98L73 72C73 56 66 44 50 44Z" fill="#EF3E5C" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="7" y="115" width="86" height="12" rx="6" fill="${tint('#EF3E5C', OUT, 0.28)}" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M35.5 60C32.5 70 32 84 31.5 102" fill="none" stroke="#fff" stroke-width="4.5" opacity=".5"/>
      <path d="M36.5 86Q41 79.5 45.5 86M54.5 86Q59 79.5 63.5 86" fill="none" stroke="${OUT}" stroke-width="3.6"/>
      <ellipse cx="33.5" cy="95" rx="5" ry="3.3" fill="#FF8FB1"/><ellipse cx="66.5" cy="95" rx="5" ry="3.3" fill="#FF8FB1"/>
      <ellipse cx="50" cy="98.5" rx="5.4" ry="6.6" fill="${OUT}"/><ellipse cx="50" cy="102.2" rx="3.3" ry="2.3" fill="#FF8FB1"/>
    </g>
  </g>
  <g transform="translate(3 30) rotate(-12)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round">
    <path d="M12 26V5l13-3.5v20" fill="none" stroke-width="3"/><ellipse cx="7.5" cy="26" rx="6" ry="4.6" fill="#FFD447"/><ellipse cx="20.5" cy="21.5" rx="6" ry="4.6" fill="#FFD447"/>
  </g>
  <g transform="translate(98 26) rotate(14)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round">
    <path d="M10 22V0q5 7 11 8" fill="none" stroke-width="3" stroke-linecap="round"/><ellipse cx="5.5" cy="22" rx="6" ry="4.6" fill="#4BA6E6"/>
  </g>
  <path d="M106 70l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z" fill="#8E5CE6"/>
  <path d="M12 82l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6z" fill="#57C15A"/>
</svg>`;

const CSS = `
#game-echo-bells .play-stage { touch-action: none; }
#game-echo-bells .ebl-top { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: var(--gap, 10px); padding-top: 8px; pointer-events: none; }
#game-echo-bells .ebl-meter { display: flex; gap: calc(var(--star) * .18); }
#game-echo-bells .ebl-star { width: var(--star); height: var(--star); color: var(--ink-soft); opacity: .28; transition: color .3s ease, opacity .3s ease; }
#game-echo-bells .ebl-star svg { width: 100%; height: 100%; display: block; }
#game-echo-bells .ebl-star.on { color: #FFC83D; opacity: 1; filter: drop-shadow(0 1px 0 rgba(30, 41, 68, .35)); }
#game-echo-bells .ebl-star.pop { animation: ebl-starpop .55s cubic-bezier(.3, 1.6, .5, 1); }
#game-echo-bells .ebl-star.now { animation: ebl-bop .5s ease-in-out infinite alternate; }
@keyframes ebl-starpop { from { transform: scale(0) rotate(-40deg); } }
#game-echo-bells .ebl-track { display: flex; align-items: center; gap: calc(var(--dot) * .3); min-height: var(--again); }
#game-echo-bells .ebl-again {
  appearance: none; border: 0; padding: 0; cursor: pointer; pointer-events: auto; touch-action: manipulation;
  width: var(--again); height: var(--again); border-radius: 50%; display: grid; place-items: center; margin-right: calc(var(--dot) * .3);
  background: var(--card); color: var(--ink); box-shadow: var(--shadow); transition: scale .12s ease, opacity .2s ease;
}
#game-echo-bells .ebl-again svg { width: 62%; height: 62%; }
#game-echo-bells .ebl-again:active { scale: .9; }
#game-echo-bells .ebl-again:disabled { opacity: .45; cursor: default; }
#game-echo-bells .ebl-dots { display: flex; gap: calc(var(--dot) * .3); }
#game-echo-bells .ebl-dot {
  width: var(--dot); height: var(--dot); border-radius: 50%; background: var(--card);
  box-shadow: inset 0 0 0 calc(var(--dot) * .1) var(--track); transition: background-color .15s ease, transform .2s ease;
}
#game-echo-bells .ebl-dot.lit { background: var(--c); box-shadow: inset 0 0 0 calc(var(--dot) * .08) rgba(30, 41, 68, .55), inset 0 -4px 0 rgba(0, 0, 0, .12); transform: scale(1.12); }
#game-echo-bells .ebl-dot.next { animation: ebl-next 1.1s ease-in-out infinite; }
@keyframes ebl-next { 50% { transform: scale(1.18); box-shadow: inset 0 0 0 calc(var(--dot) * .12) var(--accent); } }
#game-echo-bells .ebl-dots.shake { animation: ebl-shake .45s ease; }
@keyframes ebl-shake { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
#game-echo-bells .ebl-frame { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
#game-echo-bells .ebl-bell { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-echo-bells .ebl-bell::before {
  content: ""; position: absolute; left: 50%; top: 58%; width: 135%; aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle, var(--l) 0, var(--l) 22%, transparent 68%);
  opacity: 0; transform: translate(-50%, -50%) scale(.5); transition: opacity .35s ease, transform .35s ease;
}
#game-echo-bells .ebl-bell.lit::before { opacity: .95; transform: translate(-50%, -50%) scale(1); transition-duration: .08s; }
#game-echo-bells .ebl-swing { position: absolute; inset: 0; transform-origin: 50% 0; }
#game-echo-bells .ebl-body { position: absolute; inset: 0; transform-origin: 50% 30%; transition: transform .12s ease; }
#game-echo-bells .ebl-bell.down .ebl-body { transform: scale(.94); }
#game-echo-bells .ebl-bell svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#game-echo-bells .ebl-bell.lit svg { filter: brightness(1.08) saturate(1.1); }
#game-echo-bells .ebl-open { transform-box: fill-box; transform-origin: center; animation: ebl-blink 5s infinite; animation-delay: var(--blink, 0s); }
@keyframes ebl-blink { 0%, 93%, 100% { transform: scaleY(1); } 96% { transform: scaleY(.1); } }
#game-echo-bells .ebl-happy, #game-echo-bells .ebl-sing, #game-echo-bells .ebl-o { display: none; }
#game-echo-bells .ebl-bell.sing .ebl-sing, #game-echo-bells .ebl-bell.sing .ebl-happy, #game-echo-bells .ebl-bell.cheer .ebl-happy, #game-echo-bells .ebl-bell.cheer .ebl-sing { display: inline; }
#game-echo-bells .ebl-bell.sing .ebl-open, #game-echo-bells .ebl-bell.sing .ebl-smile, #game-echo-bells .ebl-bell.cheer .ebl-open, #game-echo-bells .ebl-bell.cheer .ebl-smile { display: none; }
#game-echo-bells .ebl-bell.oops .ebl-o { display: inline; }
#game-echo-bells .ebl-bell.oops .ebl-smile { display: none; }
#game-echo-bells .ebl-note { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-echo-bells .ebl-note svg { display: block; width: 100%; height: 100%; }
#game-echo-bells .ebl-hand { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 5; filter: drop-shadow(0 4px 6px rgba(30, 41, 68, .3)); }
#game-echo-bells .ebl-hand svg { display: block; width: 100%; height: 100%; }
#game-echo-bells .ebl-light { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .8s ease;
  background: radial-gradient(ellipse 60% 55% at 50% 58%, rgba(255, 214, 102, .38), rgba(255, 214, 102, 0) 70%); }
#game-echo-bells .concert .ebl-light { opacity: 1; }
#game-echo-bells .concert .ebl-body { animation: ebl-bop .52s ease-in-out infinite alternate; animation-delay: var(--blink, 0s); }
@keyframes ebl-bop { to { transform: translateY(-4%) rotate(2deg); } }
#game-echo-bells .tray .done { padding-bottom: 4px; }
`;

/* ---------- the game ---------- */
const wait = (ms, f) => { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; };
function stopAll() {
  G.timers.forEach(clearTimeout);
  G.timers.clear();
  clearTimeout(G.hintTimer);
  G.gen++;
  G.bells.forEach((b) => { b.el.classList.remove('lit', 'sing', 'oops', 'cheer', 'down'); b.el.getAnimations({ subtree: true }).forEach((a) => a.cancel()); });
  G.dots.forEach((d) => d.classList.remove('lit', 'next'));
  G.stage.classList.remove('concert');
  G.stars.forEach((s) => s.classList.remove('now'));
  hideHand();
}
function setPhase(p) { G.phase = p; G.stage.dataset.phase = p; G.again.disabled = p !== 'turn' && p !== 'done'; }

function makeBells() {
  G.bellLayer.textContent = '';
  const set = SETS[G.n];
  G.bells = set.map(([paint, note], i) => {
    const c = PAINT[paint].c, b = { i, paint, c, d: tint(c, OUT, 0.28), f: penta(note), size: 1 - (0.16 * i) / (set.length - 1) };
    const el = document.createElement('div');
    el.className = 'ebl-bell';
    el.style.setProperty('--l', tint(c, '#FFFFFF', 0.45));
    el.style.setProperty('--blink', `${(-i * 1.7).toFixed(1)}s`);
    el.dataset.bell = i;
    el.innerHTML = `<div class="ebl-swing"><div class="ebl-body">${bellSVG(b)}</div></div>`;
    b.el = el;
    b.swing = el.firstChild;
    G.bellLayer.append(el);
    return b;
  });
  G.at = G.bells.map((b, i) => i);   // which slot each bell hangs in
  labelBells();
}
function labelBells() {
  if (!G) return;
  G.bells.forEach((b) => { b.el.setAttribute('role', 'img'); b.el.setAttribute('aria-label', tr(WORDS.bell, { name: tr(PAINT[b.paint].name) })); });
  G.again.setAttribute('aria-label', tr(WORDS.replay));
  G.again.title = tr(WORDS.replay);
}

function renderLevels() {
  renderSizes(G.sizes, LEVELS, G.n, (x) => bellsIcon(x.n), (x) => tr(WORDS.bells, { n: x.n }), (n) => {
    G.n = n;
    store.set('level', n);
    renderLevels();
    newRound();
  });
}

function setDots(len) {
  G.dotRow.textContent = '';
  G.dots = Array.from({ length: len }, () => { const d = document.createElement('span'); d.className = 'ebl-dot'; G.dotRow.append(d); return d; });
  sizeDots();
}
function sizeDots() {
  if (!G.dots.length || !G.u) return;
  const room = G.W - 40 - G.againS * 1.3, d = Math.max(22, Math.min(G.dotS, room / (G.dots.length * 1.3)));
  G.top.style.setProperty('--dot', d.toFixed(1) + 'px');
}

function save() {
  store.set('round', { n: G.n, done: G.done, tune: G.tune, slips: G.slips });
}
function loadRound() {
  const r = store.get('round', null), n = G.n;
  const ok = (t) => Array.isArray(t) && t.length >= 1 && t.length <= 12 && t.every((x) => Number.isInteger(x) && x >= 0 && x < n);
  if (!r || typeof r !== 'object' || r.n !== n || !Array.isArray(r.done) || r.done.length > TUNES || !r.done.every(ok)) return false;
  if (r.done.length < TUNES && !ok(r.tune)) return false;
  G.done = r.done;
  G.tune = r.done.length < TUNES ? r.tune : [];
  G.slips = Number.isInteger(r.slips) && r.slips >= 0 && r.slips < 2 ? r.slips : 0;
  G.tuneId = (G.tuneId || 0) + 1;
  return true;
}
function makeTune(len) {
  const n = G.n, t = [];
  for (let k = 0; k < len; k++) {
    let x, tries = 0;
    do x = (Math.random() * n) | 0;
    while (tries++ < 20 && k && (x === t[k - 1] && (n < 5 || Math.random() < 0.75 || x === t[k - 2])));
    t.push(x);
  }
  return t;
}

function newRound() {
  stopAll();
  G.done = [];
  G.slips = 0;
  G.finished = false;
  G.panel.hide();
  makeBells();
  layout();
  G.tune = makeTune(level().start);
  G.tuneId = (G.tuneId || 0) + 1;
  showStars();
  save();
  listen(false, 700);
}
function showStars() {
  G.stars.forEach((s, i) => { s.classList.toggle('on', i < G.done.length); s.classList.remove('pop', 'now'); });
}

// The bells play the tune (slowly after a slip), then it's her turn; on the hardest level two bells swap places first.
function listen(slow, delay = 500) {
  stopAll();
  setPhase('listen');
  const gen = G.gen, L = level(), gap = L.gap * (slow ? 1.45 : 1);
  if (G.dots.length !== G.tune.length) setDots(G.tune.length);
  const go = () => {
    if (G.gen !== gen) return;
    G.tune.forEach((bi, k) => wait(k * gap * 1000, () => {
      ringBell(G.bells[bi], 1, gap);
      G.dots[k].style.setProperty('--c', G.bells[bi].c);
      G.dots[k].classList.add('lit');
    }));
    const end = (G.tune.length - 1) * gap * 1000 + 700;
    wait(end, () => {
      G.dots.forEach((d) => d.classList.remove('lit'));
      // each new tune after the first swaps two bells, once: hearing it again doesn't swap them again
      if (L.swap && !slow && G.done.length > 0 && G.swapped !== G.tuneId) { G.swapped = G.tuneId; wait(350, () => swapBells(() => yourTurn())); }
      else yourTurn();
    });
  };
  if (!G.introduced) {
    G.introduced = true;
    sayThen(WORDS.intro, () => wait(delay, go));
  } else wait(delay, go);
}
function sayThen(words, f) {
  const gen = G.gen;
  let done = false;
  const go = () => { if (!done && G && G.gen === gen) { done = true; f(); } };
  say(words, { then: go });
  wait(5000, go);   // a voice that never says it's finished
}
function yourTurn() {
  setPhase('turn');
  G.step = 0;
  markNext();
  G.hints = 0;
  armHint();
  if (!G.toldTurn) { G.toldTurn = true; say(WORDS.turn); showHand(null); }
}
function markNext() { G.dots.forEach((d, k) => d.classList.toggle('next', G.phase === 'turn' && k === G.step)); }

function armHint() {
  clearTimeout(G.hintTimer);
  if (G.hints >= 2) return;
  G.hintTimer = setTimeout(() => {
    if (!G || G.phase !== 'turn' || G.el.screen.hidden) return;
    G.hints++;
    const b = G.bells[G.tune[G.step]];
    showHand(b);
    wiggle(b, 0.5);
    say(WORDS.hint);
    armHint();
  }, G.hints ? 20000 : 12000);
}

function ringBell(b, vol = 1, gap = 0.6) {
  voice((m, t0) => ring(m, t0, b.f, vol));
  const el = b.el;
  el.classList.add('lit', 'sing');
  if (!REDUCED) {
    b.swing.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-11deg)', offset: 0.2 }, { transform: 'rotate(8deg)', offset: 0.5 }, { transform: 'rotate(-4deg)', offset: 0.75 }, { transform: 'rotate(0)' }],
      { duration: 700, easing: 'ease-out' });
    floatNote(b);
  }
  clearTimeout(b.off);
  G.timers.delete(b.off);
  b.off = wait(Math.max(260, Math.min(480, gap * 700)), () => el.classList.remove('lit', 'sing'));
}
function wiggle(b, vol) {
  if (vol) voice((m, t0) => ring(m, t0, b.f, vol));
  b.el.classList.add('lit');
  if (!REDUCED) b.swing.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 800, easing: 'ease-in-out' });
  wait(800, () => b.el.classList.remove('lit'));
}
function floatNote(b) {
  if (G.notes > 12) return;
  const n = document.createElement('div'), s = G.bw * 0.3, x = b.x + (Math.random() - 0.5) * G.bw * 0.5, y = b.y + G.bw * 0.5;
  n.className = 'ebl-note';
  n.innerHTML = NOTE(b.c);
  n.style.width = s + 'px';
  n.style.height = s * 1.2 + 'px';
  G.stage.append(n);
  G.notes++;
  const dx = (Math.random() - 0.5) * G.bw * 0.6;
  const run = n.animate([
    { transform: `translate(${x - s / 2}px, ${y}px) scale(.4) rotate(-10deg)`, opacity: 0 },
    { transform: `translate(${x - s / 2 + dx * 0.4}px, ${y - G.bw * 0.45}px) scale(1) rotate(6deg)`, opacity: 1, offset: 0.3 },
    { transform: `translate(${x - s / 2 + dx}px, ${y - G.bw * 1.05}px) scale(.9) rotate(-8deg)`, opacity: 0 },
  ], { duration: 1100, easing: 'ease-out' });
  run.onfinish = run.oncancel = () => { n.remove(); if (G) G.notes--; };
}

function tapBell(b) {
  hideHand();
  if (G.phase === 'done') { ringBell(b); return; }
  if (G.phase !== 'turn') {
    // the bells are still singing: a little shush of a wiggle, no note
    if (!REDUCED) b.swing.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 300 });
    return;
  }
  ringBell(b);
  const want = G.tune[G.step];
  if (b.i !== want) { slip(b); return; }
  const d = G.dots[G.step];
  d.style.setProperty('--c', b.c);
  d.classList.add('lit');
  G.step++;
  markNext();
  G.hints = 0;
  if (G.step === G.tune.length) rightTune();
  else armHint();
}
function rightTune() {
  clearTimeout(G.hintTimer);
  setPhase('wait');
  G.done.push(G.tune.slice());
  G.slips = 0;
  const star = G.stars[G.done.length - 1];
  wait(300, () => {
    sfx.chime();
    G.bells.forEach((b, i) => wait(i * 70, () => cheer(b)));
    G.dots.forEach((d) => sparkle(...mid(d), SPARKS, 4, G.dotS));
    star.classList.add('on', 'pop');
    sparkle(...mid(star), ['#FFC83D', '#FFE08A', '#FF8FB1'], 8, G.starS * 1.6);
  });
  if (G.done.length >= TUNES) {
    G.tune = [];
    save();
    wait(1500, concert);
    return;
  }
  G.tune = makeTune(Math.min(12, G.tune.length + 1));
  G.tuneId = (G.tuneId || 0) + 1;
  save();
  wait(1900, () => listen(false, 200));
}
function cheer(b) {
  b.el.classList.add('cheer');
  if (!REDUCED) b.el.querySelector('.ebl-body').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9%) scale(1.05, .96)', offset: 0.4 }, { transform: 'translateY(0)' }], { duration: 480, easing: 'ease-out' });
  wait(900, () => b.el.classList.remove('cheer'));
}
function slip(b) {
  clearTimeout(G.hintTimer);
  setPhase('wait');
  G.slips++;
  b.el.classList.add('oops');
  if (!REDUCED) b.el.querySelector('.ebl-body').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6%)' }, { transform: 'translateX(6%)' }, { transform: 'translateX(-4%)' }, { transform: 'translateX(0)' }], { duration: 500, delay: 120 });
  wait(160, () => sfx.oops());
  wait(260, () => { G.dots.forEach((d) => d.classList.remove('lit', 'next')); G.dotRow.classList.remove('shake'); void G.dotRow.offsetWidth; G.dotRow.classList.add('shake'); });
  wait(900, () => b.el.classList.remove('oops'));
  if (G.slips >= 2 && G.tune.length > level().min) {
    // two slips: the same tune, one note shorter
    G.slips = 0;
    G.tune = G.tune.slice(0, -1);
    wait(700, () => {
      const last = G.dots[G.dots.length - 1];
      if (last && !REDUCED) last.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0)', opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => setDots(G.tune.length);
      else setDots(G.tune.length);
    });
  }
  save();
  if (!G.toldAgain) { G.toldAgain = true; wait(800, () => say(WORDS.again)); }
  wait(1300, () => listen(true, 400));
}

// Two bells swap places: each glides along an arc, one over and one under, so she can follow them.
function swapBells(then) {
  const n = G.n, a = (Math.random() * n) | 0;
  let c = (Math.random() * (n - 1)) | 0;
  if (c >= a) c++;
  const A = G.bells[a], B = G.bells[c];
  setPhase('swap');
  [G.at[a], G.at[c]] = [G.at[c], G.at[a]];
  if (!G.toldSwap) { G.toldSwap = true; say(WORDS.swap); }
  sfx.whoosh();
  const dur = REDUCED ? 0 : 1100;
  // one passes in front (bigger), the other behind (smaller), so they never seem to go through each other
  [[A, 1.14, 0.06, 3], [B, 0.84, -0.04, 1]].forEach(([bell, scale, dy, z]) => {
    const from = { x: bell.x, y: bell.y };
    placeBell(bell);
    bell.el.classList.add('lit');
    if (!dur) return;
    const at = (x, y, sc) => `translate(${x - bell.w / 2}px, ${y}px) scale(${sc})`;
    bell.el.style.zIndex = z;
    bell.el.animate([{ transform: at(from.x, from.y, 1) }, { transform: at((from.x + bell.x) / 2, (from.y + bell.y) / 2 + G.bw * dy, scale), offset: 0.5 },
      { transform: at(bell.x, bell.y, 1) }], { duration: dur, easing: 'ease-in-out' }).onfinish = () => { bell.el.style.zIndex = ''; };
  });
  wait(dur + 150, () => { A.el.classList.remove('lit'); B.el.classList.remove('lit'); then(); });
}

// The concert: all her tunes again, brisk, each with a bass note, while the stars light up one by one.
function concert() {
  stopAll();
  setPhase('concert');
  G.stage.classList.add('concert');
  confetti(G.bells.map((b) => b.c));
  const gap = 0.27, tunes = G.done;
  let t = 1.2;
  say(WORDS.concert);
  tunes.forEach((tune, j) => {
    const at = t;
    wait(at * 1000, () => {
      G.stars.forEach((s, k) => s.classList.toggle('now', k === j));
      setDots(tune.length);
      voice((m, t0) => { mallet(m, t0, penta(0) / 4, 0.16, 0.6); mallet(m, t0 + gap * 2, penta(3) / 4, 0.1, 0.4); });
    });
    tune.forEach((bi, k) => wait((at + k * gap) * 1000, () => {
      ringBell(G.bells[bi], 0.8, gap);
      const d = G.dots[k];
      if (d) { d.style.setProperty('--c', G.bells[bi].c); d.classList.add('lit'); }
    }));
    t += tune.length * gap + 0.45;
  });
  wait(t * 1000, () => {
    G.stars.forEach((s) => s.classList.remove('now'));
    setDots(0);
    G.bells.forEach((b, i) => wait(i * 60, () => { ringBell(b, 0.6, 0.6); cheer(b); }));
    wait(500, () => {
      sfx.fanfare();
      confetti(G.bells.map((b) => b.c));
      G.stage.classList.remove('concert');
      finish(true);
    });
  });
}
function resume() {
  if (G.done.length >= TUNES) { wait(500, concert); return; }   // she left before the concert: it waited for her
  setDots(G.tune.length);
  listen(false, 600);
}
function finish(fresh) {
  setPhase('done');
  G.finished = true;
  store.set('round', null);
  G.panel.show(WORDS.done, fresh);
  G.dots.forEach((d) => d.classList.remove('next'));
}

/* ---------- the hand that shows what to do ---------- */
function showHand(b) {
  if (!G.slots.length) return;   // not laid out yet
  const h = G.hand, s = Math.max(56, G.bw * 0.5);
  h.style.width = s + 'px';
  h.style.height = s * 1.25 + 'px';
  // the fingertip, a little below the bell's face (or between the bells, to say "tap them")
  const x = b ? b.x : G.W / 2, y = b ? b.y + b.w * 1.05 : G.slots[0].y + G.bw * 1.1;
  h.hidden = false;
  const base = `translate(${x - s * 0.28}px, ${y}px)`;
  h.style.transform = base;
  h.getAnimations().forEach((a) => a.cancel());
  if (!REDUCED) h.animate([{ transform: `${base} translateY(30%)`, opacity: 0 }, { transform: base, opacity: 1, offset: 0.25 }, { transform: `${base} translateY(-12%) scale(.92)`, offset: 0.45 },
    { transform: base, offset: 0.6 }, { transform: `${base} translateY(-12%) scale(.92)`, offset: 0.78 }, { transform: base, opacity: 1, offset: 0.9 }, { transform: base, opacity: 0 }],
  { duration: 2600, easing: 'ease-in-out' }).onfinish = () => { h.hidden = true; };
  else wait(2600, () => { h.hidden = true; });
}
function hideHand() { if (!G.hand.hidden) { G.hand.getAnimations().forEach((a) => a.cancel()); G.hand.hidden = true; } }

/* ---------- laying out: one row of bells, or two when that makes them bigger ---------- */
function layout() {
  if (!G || G.el.screen.hidden) return;
  const W = G.stage.clientWidth, H = G.stage.clientHeight;
  if (W < 80 || H < 80) return;
  G.W = W;
  G.H = H;
  const u = Math.max(0.75, Math.min(1.45, Math.min(W, H * 0.9) / 620));
  G.u = u;
  G.starS = Math.round(30 * u);
  G.dotS = Math.round(40 * u);
  G.againS = Math.max(56, Math.round(64 * u));
  const top = G.top;
  top.style.setProperty('--star', G.starS + 'px');
  top.style.setProperty('--again', G.againS + 'px');
  top.style.setProperty('--gap', Math.round(10 * u) + 'px');
  sizeDots();
  const topH = 8 + G.starS + Math.round(10 * u) + G.againS + 12;
  const n = G.n, pad = 14, aw = W - pad * 2, y0 = topH, ah = H - y0 - pad;
  let best = null;
  // the frame's sides take about a fifth of a bell each, so the bells get what's left
  for (const rows of [1, 2]) {
    const k = Math.ceil(n / rows), bw = Math.min((aw / (k + 0.45)) * 0.86, ah / rows / 1.78, 300);
    if (!best || bw > best.bw * 1.15) best = { rows, k, bw };
  }
  const { rows, k, bw } = best, rowH = bw * 1.78, beamT = Math.max(12, bw * 0.13);
  G.bw = bw;
  const total = rows * rowH, yTop = y0 + Math.max(0, (ah - total) / 2) + beamT;
  const side = beamT * 1.9, pitch = Math.min((aw - side * 2) / k, bw * 1.3), fw = pitch * k;
  G.slots = [];
  for (let r = 0; r < rows; r++) {
    const inRow = r === rows - 1 ? n - k * (rows - 1) : k, beamY = yTop + r * rowH;
    for (let j = 0; j < inRow; j++) G.slots.push({ x: W / 2 + (j - (inRow - 1) / 2) * pitch, y: beamY });
  }
  // the wooden frame: posts, a beam for each row, and round knobs
  const fx0 = W / 2 - fw / 2, fx1 = W / 2 + fw / 2, post = beamT * 0.9, floor = Math.min(H - post, yTop + (rows - 1) * rowH + bw * 1.5);
  let svg = '';
  for (const x of [fx0 - post * 0.2, fx1 + post * 0.2]) {
    svg += `<rect x="${x - post / 2}" y="${yTop - beamT * 0.5}" width="${post}" height="${floor - yTop + beamT * 0.5}" rx="${post / 2}" fill="#C98B4E" stroke="${OUT}" stroke-width="3"/>`;
    svg += `<rect x="${x - post * 1.6}" y="${floor - post * 0.2}" width="${post * 3.2}" height="${post * 0.9}" rx="${post * 0.45}" fill="#B07642" stroke="${OUT}" stroke-width="3"/>`;
  }
  for (let r = 0; r < rows; r++) {
    const y = yTop + r * rowH;
    svg += `<rect x="${fx0 - post * 1.2}" y="${y - beamT}" width="${fw + post * 2.4}" height="${beamT}" rx="${beamT / 2}" fill="#D9A066" stroke="${OUT}" stroke-width="3"/>`;
    svg += `<path d="M${fx0} ${y - beamT * 0.62}H${fx1}" stroke="#fff" stroke-width="${Math.max(2, beamT * 0.16)}" stroke-linecap="round" opacity=".35"/>`;
  }
  for (const x of [fx0 - post * 1.2, fx1 + post * 1.2]) svg += `<circle cx="${x}" cy="${yTop - beamT / 2}" r="${beamT * 0.62}" fill="#FFD447" stroke="${OUT}" stroke-width="3"/>`;
  G.frame.setAttribute('width', W);
  G.frame.setAttribute('height', H);
  G.frame.setAttribute('viewBox', `0 0 ${W} ${H}`);
  G.frame.innerHTML = svg;
  G.bells.forEach((b) => { b.el.getAnimations().forEach((a) => { if (a.effect && a.effect.target === b.el) a.cancel(); }); placeBell(b); });
}
function placeBell(b) {
  const s = G.slots[G.at[b.i]];
  if (!s) return;
  const w = G.bw * b.size, h = w * 1.5;
  b.x = s.x;
  b.y = s.y - G.bw * 0.02;
  b.w = w;
  b.el.style.width = w + 'px';
  b.el.style.height = h + 'px';
  b.el.style.transform = `translate(${s.x - w / 2}px, ${b.y}px)`;
}

/* ---------- touch: a bell rings the moment a finger comes down on it, and a near miss counts ---------- */
function bellAt(x, y) {
  let best = null, bd = Infinity;
  for (const b of G.bells) {
    const d = Math.hypot((x - b.x) / (b.w * 0.5), (y - (b.y + b.w * 0.85)) / (b.w * 0.62));
    if (d < bd) { bd = d; best = b; }
  }
  return bd < 1.35 ? best : null;
}
const pressed = new Map();   // finger -> the bell it's on
function release(id) {
  const b = pressed.get(id);
  pressed.delete(id);
  if (b && ![...pressed.values()].includes(b)) b.el.classList.remove('down');
}
function onDown(e) {
  if (!G || e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary) [...pressed.keys()].forEach(release);   // a new first finger: any lift that went missing is over
  if (performance.now() - G.shownAt < 350) return;          // the second tap of a double tap that opened the game
  const r = G.stage.getBoundingClientRect(), b = bellAt(e.clientX - r.left, e.clientY - r.top);
  if (!b) return;
  e.preventDefault();
  try { G.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tap still counts */ }
  pressed.set(e.pointerId, b);
  b.el.classList.add('down');
  tapBell(b);
}

addGame({
  id: 'echo-bells',
  name: { en: 'Echo Bells', pt: 'Eco dos Sinos' },
  tile: { color: '#FFF1C2', art: TILE },
  css: CSS,
  build(el) {
    const stage = el.stage;
    stage.innerHTML = `<div class="ebl-light"></div><svg class="ebl-frame" aria-hidden="true"></svg><div class="ebl-bells"></div>
      <div class="ebl-top"><div class="ebl-meter" aria-hidden="true"></div><div class="ebl-track"><button class="ebl-again" type="button" data-act="again">${REPLAY}</button><div class="ebl-dots" aria-hidden="true"></div></div></div>
      <div class="ebl-hand" hidden>${HAND}</div>`;
    const sizes = document.createElement('div');
    sizes.className = 'sizes';
    sizes.setAttribute('role', 'radiogroup');
    el.tools.append(sizes);
    const saved = store.get('level', 3);
    G = {
      el, stage, sizes, n: LEVELS.some((l) => l.n === saved) ? saved : 3,
      top: stage.querySelector('.ebl-top'), frame: stage.querySelector('.ebl-frame'), bellLayer: stage.querySelector('.ebl-bells'),
      dotRow: stage.querySelector('.ebl-dots'), again: stage.querySelector('.ebl-again'), hand: stage.querySelector('.ebl-hand'),
      bells: [], dots: [], at: [], slots: [], timers: new Set(), gen: 0, notes: 0, phase: 'idle', done: [], tune: [], slips: 0, step: 0, W: 0, H: 0, bw: 100,
    };
    const meter = stage.querySelector('.ebl-meter');
    G.stars = Array.from({ length: TUNES }, () => { const s = document.createElement('span'); s.className = 'ebl-star'; s.innerHTML = STAR; meter.append(s); return s; });
    G.stars.forEach((s) => s.addEventListener('animationend', () => s.classList.remove('pop')));
    G.panel = donePanel(el.tray, [{ label: WORDS.playAgain, icon: 'reset', primary: true, onClick: () => newRound() }]);
    G.again.addEventListener('click', () => {
      if (G.phase === 'turn' || G.phase === 'done') { sfx.pick(2); if (G.phase === 'turn') listen(false, 250); else G.bells.forEach((b, i) => wait(i * 120, () => ringBell(b, 0.8))); }
    });
    stage.addEventListener('pointerdown', onDown);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => stage.addEventListener(t, (e) => release(e.pointerId)));
    document.addEventListener('keydown', (e) => {
      if (!G || G.el.screen.hidden || e.repeat || e.metaKey || e.ctrlKey) return;
      const k = +e.key;
      if (k >= 1 && k <= G.n) { const b = G.bells.find((x) => G.at[x.i] === k - 1); if (b) tapBell(b); }
    });
    onLang(() => { renderLevels(); labelBells(); });
  },
  show() {
    G.shownAt = performance.now();
    renderLevels();
    if (!G.bells.length || G.bells.length !== G.n) {
      makeBells();
      if (loadRound()) {
        G.finished = false;
        layout();
        showStars();
        resume();
      } else newRound();
      return;
    }
    layout();
    showStars();
    // back from somewhere else: the round goes on, from the start of the tune she was on
    if (G.finished) setPhase('done');
    else resume();
  },
  hide() {
    if (!G) return;
    stopAll();
    if (!G.finished) setPhase('idle');
    [...pressed.keys()].forEach(release);
    G.stage.querySelectorAll('.ebl-note').forEach((n) => { n.getAnimations().forEach((a) => a.cancel()); n.remove(); });
    silence();
  },
  layout() { layout(); },
});
