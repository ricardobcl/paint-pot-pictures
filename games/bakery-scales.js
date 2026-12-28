// games/bakery-scales.js: Bakery Scales. A pan balance on the bakery counter, its two pans in fixed places. Level 4: two
// treats sit on the counter; she taps the one she thinks is heavier, puts both on the pans and watches the scale tip.
// Level 5: something waits on the left pan (three chocolate cookies and two pink ones, or a cupcake) and she makes it
// level with cookies from the plate. Level 6+: a cake weighs four cookies, then the cake and some cookies; then recipe
// cards ask for "this much flour" (and sugar): she puts the card's cookies on one pan and pours scoops onto the other
// until it's level. The beam always moves, eased with a little settle, and leans further the more one side outweighs
// the other; a guess that's wrong is just "let's see". What she learns (a cupcake weighs two cookies) is pinned up.
const store = gameStore('bakery-scales');
let G = null;   // the game while it's built

const INK = '#2A3350';
const ROUND = 4;   // jobs in a round
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_NAMES = {
  4: { en: 'Easy: which is heavier?', pt: 'Fácil: qual é o mais pesado?' },
  5: { en: 'Medium: make it level with cookies', pt: 'Médio: equilibrar com bolachas' },
  6: { en: 'Harder: weigh the cake, the flour and the sugar', pt: 'Mais difícil: pesar o bolo, a farinha e o açúcar' },
};
// Each thing's weight, in cookies, and its size (width, height) in cookie sizes. A heap is flour or sugar on the pan.
const WEIGHT = { gold: 1, choc: 1, pink: 1, strawberry: 0.5, cupcake: 2, cake: 4, bigcake: 8 };
const SIZE = { gold: [1, 1], choc: [1, 1], pink: [1, 1], strawberry: [0.8, 0.85], cupcake: [1.45, 1.75], cake: [2.5, 1.75], bigcake: [3.1, 2.7] };
const COOKIE = ['gold', 'choc', 'pink'];
const isCookie = (k) => COOKIE.includes(k);
const PAIRS = [['strawberry', 'gold'], ['gold', 'cupcake'], ['cupcake', 'cake'], ['gold', 'cake'], ['strawberry', 'cupcake'], ['cake', 'bigcake'], ['cupcake', 'bigcake']];
const SUMS = [[3, 2], [2, 2], [4, 1], [1, 3], [2, 3], [4, 2], [3, 3], [1, 2]];
const MAX_TILT = 0.23;   // radians, about 13 degrees
const PLATE_N = 10;      // her cookies on the plate

const T = {
  guess: { en: 'Which one is heavier? Tap it!', pt: 'Qual é o mais pesado? Toca nele!' },
  weigh: { en: "Let's see! Put them both on the scale.", pt: 'Vamos ver! Põe os dois na balança.' },
  guessed: { en: 'You guessed it!', pt: 'Adivinhaste!' },
  levelAsk: { en: 'Make the scale level with cookies!', pt: 'Equilibra a balança com bolachas!' },
  tooHeavy: { en: 'Too heavy! Take one off.', pt: 'Pesa demais! Tira uma.' },
  more: { en: 'Put cookies on the other pan!', pt: 'Põe bolachas no outro prato!' },
  level: { en: 'Level!', pt: 'Equilibrada!' },
  flourAsk: { en: 'Weigh the flour for the cake! First put {n} cookies on the scale, like the card.', pt: 'Pesa a farinha para o bolo! Primeiro põe {n} bolachas na balança, como no cartão.' },
  sugarAsk: { en: 'Now the sugar! Put {n} cookies on the scale, like the card.', pt: 'Agora o açúcar! Põe {n} bolachas na balança, como no cartão.' },
  pourFlour: { en: 'Now pour flour until the scale is level!', pt: 'Agora deita farinha até a balança ficar equilibrada!' },
  pourSugar: { en: 'Now pour sugar until the scale is level!', pt: 'Agora deita açúcar até a balança ficar equilibrada!' },
  cardSays: { en: 'The card has {n}.', pt: 'O cartão tem {n}.' },
  tooMuch: { en: 'Too much! Take some back.', pt: 'Demasiado! Tira um pouco.' },
  flourDone: { en: 'That is the flour for the cake!', pt: 'Já está pesada a farinha para o bolo!' },
  sugarDone: { en: 'That is the sugar for the cake!', pt: 'Já está pesado o açúcar para o bolo!' },
  sum: { en: '{a} and {b} weigh the same as {c}!', pt: '{a} e {b} pesam o mesmo que {c}!' },
  cupcake: { en: 'A cupcake weighs two cookies!', pt: 'Um cupcake pesa duas bolachas!' },
  cupcake1: { en: 'A cupcake and a cookie weigh three cookies!', pt: 'Um cupcake e uma bolacha pesam três bolachas!' },
  cupcake2: { en: 'Two cupcakes weigh four cookies!', pt: 'Dois cupcakes pesam quatro bolachas!' },
  cake: { en: 'The cake weighs four cookies!', pt: 'O bolo pesa quatro bolachas!' },
  cake1: { en: 'The cake and one cookie weigh five cookies!', pt: 'O bolo e uma bolacha pesam cinco bolachas!' },
  cakeN: { en: 'The cake and {k} cookies weigh {n} cookies!', pt: 'O bolo e {k} bolachas pesam {n} bolachas!' },
  done: { en: 'You weighed everything!', pt: 'Pesaste tudo!' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
};
const HEAVIER = {
  strawberry: { en: 'The strawberry is heavier!', pt: 'O morango é mais pesado!' },
  gold: { en: 'The cookie is heavier!', pt: 'A bolacha é mais pesada!' },
  cupcake: { en: 'The cupcake is heavier!', pt: 'O cupcake é mais pesado!' },
  cake: { en: 'The cake is heavier!', pt: 'O bolo é mais pesado!' },
  bigcake: { en: 'The big cake is heavier!', pt: 'O bolo grande é mais pesado!' },
};

/* ---------- numbers as words ---------- */
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const PT1 = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
// Cookies are feminine in Portuguese (uma bolacha, duas bolachas).
const word = (n, l) => (l === 'pt' ? (n === 1 ? 'uma' : n === 2 ? 'duas' : PT1[n] || String(n)) : EN1[n] || String(n));
function words(pair, nums = {}) {
  const out = {};
  ['en', 'pt'].forEach((l) => {
    const s = pair[l].replace(/\{(\w+)\}/g, (m, k) => (k in nums ? word(nums[k], l) : m));
    out[l] = s.charAt(0).toUpperCase() + s.slice(1);
  });
  return out;
}
const numSay = (n) => ({ en: word(n, 'en'), pt: word(n, 'pt') });

/* ---------- the jobs of a round ---------- */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[rnd(0, a.length - 1)];
const sumLoad = ([a, b]) => [...Array(a).fill('choc'), ...Array(b).fill('pink')];
function makeRound(level) {
  let tasks;
  if (level === 4) tasks = shuffle(PAIRS.slice()).slice(0, ROUND).map(([x, y]) => (Math.random() < 0.5 ? { kind: 'guess', a: x, b: y } : { kind: 'guess', a: y, b: x }));
  else if (level === 5) {
    const s = shuffle(SUMS.slice());
    tasks = [{ kind: 'level', load: sumLoad(s[0]) }, { kind: 'level', load: ['cupcake'] }, { kind: 'level', load: sumLoad(s[1]) },
      { kind: 'level', load: pick([['cupcake', 'gold'], ['cupcake', 'cupcake']]) }];
  } else {
    const n = rnd(3, 6);
    let m;
    do m = rnd(2, 5); while (m === n);
    tasks = [{ kind: 'level', load: ['cake'] }, { kind: 'level', load: ['cake', ...Array(rnd(1, 3)).fill('choc')] },
      { kind: 'flour', what: 'flour', n }, { kind: 'flour', what: 'sugar', n: m }];
  }
  return { level, tasks, i: 0, st: freshSt(), facts: [] };
}
// Where the job on the counter has got to: her guess, where the two treats are, her cookies on the right pan, scoops
// of flour on the left, and whether she's pouring yet.
const freshSt = () => ({ guess: null, pa: null, pb: null, right: 0, heap: 0, pour: false });
const loadWeight = (load) => load.reduce((s, k) => s + WEIGHT[k], 0);
function goodTask(t, level) {
  if (!t || typeof t !== 'object') return null;
  const treat = (k) => ['gold', 'strawberry', 'cupcake', 'cake', 'bigcake'].includes(k);
  if (level === 4 && t.kind === 'guess' && treat(t.a) && treat(t.b) && WEIGHT[t.a] !== WEIGHT[t.b]) return { kind: 'guess', a: t.a, b: t.b };
  if (level > 4 && t.kind === 'level' && Array.isArray(t.load) && t.load.length >= 1 && t.load.length <= 6
    && t.load.every((k) => ['choc', 'pink', 'gold', 'cupcake', 'cake'].includes(k)) && Number.isInteger(loadWeight(t.load)) && loadWeight(t.load) <= 8) return { kind: 'level', load: t.load.slice() };
  if (level === 6 && t.kind === 'flour' && ['flour', 'sugar'].includes(t.what) && Number.isInteger(t.n) && t.n >= 1 && t.n <= 8) return { kind: 'flour', what: t.what, n: t.n };
  return null;
}
function loadRound(level) {
  const r = store.get('round', null);
  if (!r || typeof r !== 'object' || r.level !== level || !Array.isArray(r.tasks) || r.tasks.length !== ROUND || !Number.isInteger(r.i) || r.i < 0 || r.i > ROUND) return null;
  const tasks = r.tasks.map((t) => goodTask(t, level));
  if (tasks.some((t) => !t)) return null;
  const st = freshSt(), s = r.st && typeof r.st === 'object' ? r.st : {}, t = tasks[Math.min(r.i, ROUND - 1)];
  if (t.kind === 'guess') {
    if (s.guess === 'a' || s.guess === 'b') st.guess = s.guess;
    if (st.guess) ['pa', 'pb'].forEach((k) => { if (s[k] === 'L' || s[k] === 'R') st[k] = s[k]; });
    if (st.pa && st.pa === st.pb) st.pb = st.pa === 'L' ? 'R' : 'L';
  } else {
    const n = t.kind === 'flour' ? t.n : PLATE_N;
    if (Number.isInteger(s.right) && s.right >= 0 && s.right <= n) st.right = s.right;
    if (t.kind === 'flour' && st.right === t.n && s.pour === true) {
      st.pour = true;
      if (Number.isInteger(s.heap) && s.heap >= 0 && s.heap <= t.n + 4) st.heap = s.heap;
    }
  }
  // a job with nothing left to do: older versions could save the last job's treats on the next one, so it starts clean
  const solved = t.kind === 'guess' ? st.pa && st.pb : t.kind === 'level' ? st.right === loadWeight(t.load) : st.heap === t.n;
  const facts = Array.isArray(r.facts) ? [...new Set(r.facts.filter((f) => f === 'cupcake' || f === 'cake'))] : [];
  return { level, tasks, i: r.i, st: solved ? freshSt() : st, facts };
}
const levelNow = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
// The job on the counter (G.cur): it stays there while she's praised, though the round has already counted it
// (praised), so its treats aren't saved with the next one.
const praised = () => G.cur >= 0 && G.cur < G.R.i;
const save = () => { if (G && G.R) store.set('round', praised() ? { ...G.R, st: freshSt() } : G.R); };
const task = () => (G.R && G.cur >= 0 && G.cur < ROUND ? G.R.tasks[G.cur] : null);

/* ---------- the shop: two shapes, wide and tall, scaled to fit (design units; u is a cookie's size) ---------- */
const WIDE = { W: 1000, H: 600, u: 50, counter: 452, depth: 58, board: { x: 26, y: 54, w: 290, h: 180 }, facts: { x: 26, y: 296, w: 290, h: 86 },
  tokens: { x: 26, y: 244, w: 290 }, pivot: { x: 662, y: 300 }, plateL: { x: 172, y: 490 }, plateR: { x: 860, y: 490 } };
const TALL = { W: 640, H: 900, u: 48, counter: 690, depth: 70, board: { x: 22, y: 54, w: 360, h: 196 }, facts: { x: 400, y: 120, w: 218, h: 130 },
  tokens: { x: 400, y: 66, w: 218 }, pivot: { x: 320, y: 480 }, plateL: { x: 124, y: 742 }, plateR: { x: 506, y: 742 } };

/* ---------- sounds ---------- */
const SOUNDS_BS = {
  bscPlop: (m, t0, i) => { blip(m, t0, { f: 240, to: 150, vol: 0.2, dur: 0.1, rise: 0.002 }); mallet(m, t0 + 0.03, penta(i % 10), 0.11, 0.35); },
  bscLift: (m, t0) => { hiss(m, t0, { f: 800, to: 2400, q: 1.2, vol: 0.08, dur: 0.1 }); bubble(m, t0 + 0.02, 700, 0.06); },
  bscCreak: (m, t0, up) => blip(m, t0, { type: 'triangle', f: up ? 300 : 420, to: up ? 420 : 300, vol: 0.035, dur: 0.35, rise: 0.05 }),
  bscLevel: (m, t0) => { bell(m, t0, 1046.5, 0.08, 1); bell(m, t0 + 0.12, 1567.98, 0.07, 1.2); bell(m, t0 + 0.24, 2093, 0.04, 1); },
  bscPour: (m, t0) => { hiss(m, t0, { filter: 'lowpass', f: 2600, to: 700, vol: 0.12, dur: 0.38, rise: 0.06 }); },
  bscCount: (m, t0, i) => { mallet(m, t0, penta(3 + (i % 8)), 0.15, 0.45); bell(m, t0 + 0.03, penta(3 + (i % 8)) * 2, 0.03, 0.5); },
};

/* ---------- timers and the frame loop ---------- */
function later(ms, f) {
  const g = G.gen, id = setTimeout(() => { G.timers.delete(id); if (G.open && G.gen === g) f(); }, ms);
  G.timers.add(id);
  return id;
}
function stopAll() {
  G.gen++;
  G.timers.forEach(clearTimeout);
  G.timers.clear();
  clearTimeout(G.hintTimer);
  cancelAnimationFrame(G.raf);
  G.raf = 0;
  G.flyers = [];
  G.drag = null;
  G.tags = 0;
  G.waitLevel = null;
  hideHand();
  hush();
}
function sayThen(w, ms, f) {
  const g = G.gen;
  let spoke = !canSay(), timeUp = false, went = false;
  const go = () => { if (!went && spoke && timeUp && G.gen === g) { went = true; later(0, f); } };
  say(w, { then: () => { spoke = true; go(); } });
  later(ms, () => { timeUp = true; go(); });
  later(Math.max(ms, 7000), () => { spoke = true; timeUp = true; go(); });
}
// Something changed: draw it on the next frame, and keep drawing while the beam swings or things fly.
function dirty() { if (!G.raf && G.open) { G.last = performance.now(); G.raf = requestAnimationFrame(tick); } }
function tick(now) {
  G.raf = 0;
  if (!G.open) return;
  const dt = Math.min(0.05, Math.max(0, (now - G.last) / 1000));
  G.last = now;
  // the beam: a damped spring towards where the weights put it, so it eases there and settles with a little bounce
  const tgt = target(), off = (to) => Math.abs(G.th - to) > 0.0006 || Math.abs(G.om) > 0.004;
  if (REDUCED) { G.th = tgt; G.om = 0; } else {
    for (let k = 0; k < 4; k++) {
      const h = dt / 4, a = -42 * (G.th - tgt) - 5.6 * G.om;
      G.om += a * h;
      G.th += G.om * h;
    }
  }
  if (!off(tgt)) { G.th = tgt; G.om = 0; }
  // things flying from place to place
  const t = performance.now();
  G.flyers.slice().forEach((f) => { if (t >= f.t0 + f.dur) { G.flyers = G.flyers.filter((x) => x !== f); f.then(); } });
  draw();
  // asked again here: what just landed on a pan has given the beam a new place to go
  if (off(target()) || G.flyers.length || G.drag || G.pulseUntil > t) G.raf = requestAnimationFrame(tick);
  else onStill();
}
// The weights on each pan now, and where the beam should lean: further the more one side outweighs the other, so
// each cookie moves it, and level only when they weigh the same.
function weights() {
  const t = task(), st = G.R ? G.R.st : null, out = { L: 0, R: 0 };
  if (!t || !st) return out;
  if (t.kind === 'guess') { if (st.pa) out[st.pa] += WEIGHT[t.a]; if (st.pb) out[st.pb] += WEIGHT[t.b]; } else {
    out.R += st.right;
    if (t.kind === 'level') out.L += loadWeight(t.load.slice(0, G.loadIn));
    else out.L += st.heap;
  }
  return out;
}
function target() {
  const w = weights(), d = w.R - w.L;
  return MAX_TILT * (d / (Math.abs(d) + 1.6));
}

/* ---------- geometry ---------- */
function layout() {
  if (!G || !G.open) return;
  const W = G.stage.clientWidth, H = G.stage.clientHeight;
  if (W < 80 || H < 80) return;
  const sw = Math.min(W / WIDE.W, H / WIDE.H), sh = Math.min(W / TALL.W, H / TALL.H), D = sw >= sh ? WIDE : TALL, s = Math.max(sw, sh);
  const ox = (W - D.W * s) / 2, oy = H - D.H * s;
  const X = (x) => ox + x * s, Y = (y) => oy + y * s;
  const u = D.u * s;
  const fl = G.flyers;   // whatever was flying lands at once
  G.flyers = [];
  fl.forEach((f) => f.then());
  G.font = (getComputedStyle(G.stage).getPropertyValue('--font-display') || '').trim() || 'sans-serif';
  G.P = {
    W, H, s, u, wide: D === WIDE, counterY: Y(D.counter), front: Y(D.counter + D.depth),
    board: { x: X(D.board.x), y: Y(D.board.y), w: D.board.w * s, h: D.board.h * s },
    facts: { x: X(D.facts.x), y: Y(D.facts.y), w: D.facts.w * s, h: D.facts.h * s },
    tokens: { x: X(D.tokens.x), y: Y(D.tokens.y), w: D.tokens.w * s },
    pivot: [X(D.pivot.x), Y(D.pivot.y)], L: 3.25 * u, stem: 1.4 * u, half: 2.9 * u,
    plateL: [X(D.plateL.x), Y(D.plateL.y)], plateR: [X(D.plateR.x), Y(D.plateR.y)],
  };
  G.P.base = Y(D.counter + D.depth * 0.35);
  fitCanvas(G.cv, W, H);
  drawBg();
  G.handW = Math.round(Math.max(56, 1.6 * u));
  draw();
}
// The middle of each pan's top, with the beam where it is now.
function panAt(side) {
  const P = G.P, sg = side === 'L' ? -1 : 1, [px, py] = P.pivot;
  return [px + sg * P.L * Math.cos(G.th), py + sg * P.L * Math.sin(G.th) - P.stem];
}
// Things standing on a pan, bottom middles relative to its middle: the big ones along the bottom, then cookies beside
// them, and the rest of the cookies in rows of five above.
function panSlots(list, u) {
  const out = [], room = 5.7 * u, big = list.filter((k) => !isCookie(k)), cookies = list.filter(isCookie);
  let x = 0;
  const bw = big.reduce((s, k) => s + SIZE[k][0] * u + 0.12 * u, 0);
  const first = Math.max(0, Math.min(cookies.length, Math.floor((room - bw) / u)));
  const rowW = bw + Math.min(first, cookies.length) * u;
  x = -rowW / 2;
  big.forEach((k) => { const w = SIZE[k][0] * u; out.push({ k, x: x + w / 2, y: 0 }); x += w + 0.12 * u; });
  const inRow = big.length ? first : Math.min(5, cookies.length);
  if (!big.length) x = -(inRow * u) / 2;
  cookies.slice(0, inRow).forEach((k) => { out.push({ k, x: x + u / 2, y: 0 }); x += u; });
  const rest = cookies.slice(inRow);
  for (let r = 0; r * 5 < rest.length; r++) {
    const row = rest.slice(r * 5, r * 5 + 5), x0 = -(row.length * u) / 2;
    row.forEach((k, j) => out.push({ k, x: x0 + (j + 0.5) * u, y: -(r + 1) * u * 0.9 }));
  }
  return out;
}
// Her cookies on the plate: two rows of five, the back row a little higher.
function plateSlots(n, u) {
  const out = [];
  for (let i = 0; i < n; i++) { const back = i >= 5, j = i % 5; out.push({ x: (j - 2) * u * 0.94 + (back ? u * 0.2 : 0), y: back ? -u * 0.55 : 0, back }); }
  return out;
}
// What sits on each pan, as lists of things (the heap is drawn on its own).
function panLists() {
  const t = task(), st = G.R.st, out = { L: [], R: [] };
  if (!t) return out;
  if (t.kind === 'guess') {
    if (st.pa && !(G.drag && G.drag.it === 'a')) out[st.pa].push(t.a);
    if (st.pb && !(G.drag && G.drag.it === 'b')) out[st.pb].push(t.b);
  } else {
    out.R = Array(st.right).fill('gold');
    if (t.kind === 'level') out.L = t.load.slice(0, G.loadIn);
  }
  return out;
}
const plateLeft = () => {   // her cookies still on the plate (not on the pan, flying or in her hand)
  const t = task();
  if (!t || t.kind === 'guess') return 0;
  const flying = G.flyers.filter((f) => f.k === 'gold').length, held = G.drag && G.drag.it === 'cookie' ? 1 : 0;
  return Math.max(0, PLATE_N - G.R.st.right - flying - held);
};

/* ---------- drawing ---------- */
function drawBg() {
  const P = G.P, { W, H, s, counterY, front } = P, c = fitCanvas(G.bg, W, H);
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#FFF4E8';
  c.fillRect(0, 0, W, counterY);
  const sw = 36 * s;
  c.fillStyle = '#FFE7EF';
  for (let x = 0; x < W; x += sw * 2) c.fillRect(x, 0, sw, counterY);
  const flags = ['#EF3E5C', '#FFD447', '#4BA6E6', '#57C15A', '#B98CFF', '#FF8A33'], fw = 42 * s, yAt = (x) => 8 * s + Math.sin((x / W) * Math.PI * 3) * 6 * s + 6 * s;
  c.strokeStyle = INK;
  c.lineWidth = 2;
  c.beginPath();
  for (let x = 0; x <= W; x += 8) (x ? c.lineTo(x, yAt(x)) : c.moveTo(x, yAt(x)));
  c.stroke();
  for (let i = 0, x = fw * 0.3; x < W; x += fw * 1.15, i++) {
    const y = yAt(x);
    c.beginPath(); c.moveTo(x - fw / 2, y); c.lineTo(x + fw / 2, y); c.lineTo(x, y + fw * 0.8); c.closePath();
    c.fillStyle = flags[i % flags.length]; c.fill(); c.stroke();
  }
  c.fillStyle = '#FFE0C2';
  c.fillRect(0, counterY, W, front - counterY);
  c.fillStyle = '#F7A8BE';
  c.fillRect(0, front, W, H - front);
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, counterY); c.lineTo(W, counterY); c.stroke();
  const pw = 150 * s;
  c.strokeStyle = 'rgba(42,51,80,.18)';
  for (let x = 0; x < W; x += pw) c.strokeRect(x + 12 * s, front + 24 * s, pw - 24 * s, H - front - 32 * s);
  const r = 13 * s;
  c.fillStyle = '#FFFFFF';
  c.strokeStyle = INK;
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(0, front);
  for (let x = 0; x < W + 2 * r; x += 2 * r) c.arc(x + r, front, r, Math.PI, 0, true);
  c.lineTo(W, front);
  c.closePath();
  c.fill();
  c.stroke();
}
const ell = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); };
const fillStroke = (c, fill) => { c.fillStyle = fill; c.fill(); c.stroke(); };
// A thing standing with its bottom middle at (x, y), u being a cookie's size.
function drawThing(c, k, x, y, u) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = Math.max(1.2, u * 0.055);
  if (isCookie(k)) {
    const r = u * 0.46, cy = y - r - u * 0.04;
    const [edge, top, chip] = k === 'choc' ? ['#6E4426', '#8E5B3B', '#FFF3DC'] : ['#C4823F', '#EBA95B', '#5A3420'];
    ell(c, x, cy + u * 0.05, r, r); fillStroke(c, edge);
    ell(c, x, cy, r, r); fillStroke(c, top);
    if (k === 'pink') {
      c.beginPath();
      for (let a = 0; a <= 24; a++) { const t = (a / 24) * Math.PI * 2, rr = r * (0.72 + 0.06 * Math.sin(t * 7)); c[a ? 'lineTo' : 'moveTo'](x + Math.cos(t) * rr, cy + Math.sin(t) * rr); }
      c.closePath();
      c.fillStyle = '#FF9CC2'; c.fill(); c.lineWidth *= 0.7; c.strokeStyle = '#E56E9C'; c.stroke();
      ['#FFFFFF', '#FFD447', '#7FC8F5', '#FFFFFF', '#57C15A'].forEach((col, i) => { const a = i * 1.3 + 0.4, d = r * (0.25 + 0.12 * (i % 3)); c.save(); c.translate(x + Math.cos(a) * d, cy + Math.sin(a) * d); c.rotate(a); c.fillStyle = col; c.fillRect(-r * 0.12, -r * 0.035, r * 0.24, r * 0.07); c.restore(); });
    } else {
      c.fillStyle = chip;
      [[-0.35, -0.3], [0.25, -0.38], [0.42, 0.1], [-0.1, 0.25], [-0.42, 0.12], [0.12, 0.5]].forEach(([a, b]) => { ell(c, x + a * r, cy + b * r, r * 0.13, r * 0.1); c.fill(); });
    }
    c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, x - r * 0.35, cy - r * 0.55, r * 0.25, r * 0.11); c.fill();
  } else if (k === 'strawberry') {
    const w = u * 0.4, cy = y - u * 0.4;
    const b = new Path2D(`M${x} ${y}C${x - w * 1.1} ${y - u * 0.2} ${x - w * 1.05} ${cy - u * 0.4} ${x - w * 0.4} ${cy - u * 0.38}C${x - w * 0.1} ${cy - u * 0.36} ${x + w * 0.1} ${cy - u * 0.36} ${x + w * 0.4} ${cy - u * 0.38}C${x + w * 1.05} ${cy - u * 0.4} ${x + w * 1.1} ${y - u * 0.2} ${x} ${y}Z`);
    c.fillStyle = '#F2445E'; c.fill(b); c.stroke(b);
    c.fillStyle = '#FFE48A';
    [[-0.4, -0.45], [0.3, -0.5], [0, -0.3], [-0.2, -0.15], [0.22, -0.2], [0, -0.6]].forEach(([a, bb]) => { ell(c, x + a * w, y + bb * u * 0.7, u * 0.025, u * 0.04); c.fill(); });
    const l = new Path2D(`M${x} ${cy - u * 0.32}l${-w * 0.7} ${-u * 0.16}l${w * 0.35} ${u * 0.02}l${-w * 0.1} ${-u * 0.18}l${w * 0.45} ${u * 0.14}l${w * 0.45} ${-u * 0.14}l${-w * 0.1} ${u * 0.18}l${w * 0.35} ${-u * 0.02}z`);
    c.fillStyle = '#5DBB46'; c.fill(l); c.stroke(l);
  } else if (k === 'cupcake') {
    const h = u * 0.72, tw = u * 0.62, bw = u * 0.46, top = y - h;
    const cas = new Path2D(`M${x - tw} ${top}L${x + tw} ${top}L${x + bw} ${y}Q${x} ${y + u * 0.06} ${x - bw} ${y}Z`);
    c.fillStyle = '#7FC3F0'; c.fill(cas);
    c.save(); c.clip(cas); c.strokeStyle = 'rgba(42,51,80,.22)';
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + (i / 3.5) * tw, top); c.lineTo(x + (i / 3.5) * bw, y + 2); c.stroke(); }
    c.restore(); c.stroke(cas);
    [[0, 0.62, 0.2], [-0.2, 0.5, 0.17], [-0.38, 0.32, 0.14]].forEach(([dy, rx, ry]) => { ell(c, x, top + dy * u, rx * u, ry * u); fillStroke(c, '#FF9CC2'); });
    ell(c, x + u * 0.08, top - u * 0.6, u * 0.16, u * 0.16); fillStroke(c, '#D92B43');
    c.beginPath(); c.moveTo(x + u * 0.12, top - u * 0.74); c.quadraticCurveTo(x + u * 0.16, top - u * 0.92, x + u * 0.3, top - u * 0.98); c.stroke();
  } else if (k === 'cake' || k === 'bigcake') {
    const tiers = k === 'cake' ? [[2.4, 1.05]] : [[3.0, 1.0], [2.0, 0.95]];
    let base = y;
    tiers.forEach(([w, h], i) => {
      const W = w * u, Hh = h * u * 0.9, ry = W * 0.11, top = base - Hh;
      c.beginPath(); c.moveTo(x - W / 2, top); c.lineTo(x - W / 2, base); c.ellipse(x, base, W / 2, ry, 0, Math.PI, 0, true); c.lineTo(x + W / 2, top); c.closePath();
      fillStroke(c, '#F8C985');
      // pink icing with drips over the top and sides
      c.beginPath(); c.moveTo(x - W / 2, top);
      for (let k2 = 0; k2 <= 12; k2++) { const xx = x - W / 2 + (W * k2) / 12, d = (k2 % 2 ? 0.5 : 0.25) * Hh * (0.8 + 0.4 * Math.sin(k2 * 1.7 + i)); c.lineTo(xx, top + d + ry * Math.sin((k2 / 12) * Math.PI)); }
      c.lineTo(x + W / 2, top); c.closePath();
      fillStroke(c, i ? '#B394EC' : '#F47AAB');
      ell(c, x, top, W / 2, ry); fillStroke(c, i ? '#D2B7F8' : '#FF9CC2');
      base = top + ry * 0.4;
    });
    const top = base - u * 0.05;
    if (k === 'cake') { c.restore(); drawThing(c, 'strawberry', x, top + u * 0.1, u * 0.9); return; }
    ell(c, x, top - u * 0.16, u * 0.18, u * 0.18); fillStroke(c, '#D92B43');
    ell(c, x - u * 0.06, top - u * 0.21, u * 0.05, u * 0.07); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
  }
  c.restore();
}
// Flour or sugar heaped on a pan: bigger with each scoop.
function drawHeap(c, what, n, x, y, u) {
  if (n <= 0) return;
  const w = Math.min(5.2, 1.3 + 0.36 * n) * u, h = Math.min(2.2, 0.36 + 0.16 * n) * u;
  c.save();
  c.strokeStyle = INK;
  c.lineWidth = Math.max(1.2, u * 0.055);
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.bezierCurveTo(x - w * 0.36, y - h * 0.9, x - w * 0.18, y - h * 1.05, x, y - h);
  c.bezierCurveTo(x + w * 0.18, y - h * 1.05, x + w * 0.36, y - h * 0.9, x + w / 2, y);
  c.closePath();
  fillStroke(c, what === 'sugar' ? '#FFFFFF' : '#FFF6E2');
  c.fillStyle = what === 'sugar' ? '#BFD9F2' : '#E8D6B0';
  for (let i = 0; i < Math.min(14, 3 + n * 2); i++) { const a = (i * 0.618) % 1, b = ((i * 0.38) % 1) * 0.7; ell(c, x + (a - 0.5) * w * 0.7, y - h * (0.15 + b), u * 0.05, u * 0.035); c.fill(); }
  c.restore();
}
// A sack of flour or sugar on the counter, its bottom middle at (x, y), with a scoop in it.
function drawSack(c, what, x, y, u, glow) {
  const w = 1.9 * u, h = 2.2 * u;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = Math.max(1.4, u * 0.06);
  if (glow) { c.shadowColor = 'rgba(255, 200, 60, .95)'; c.shadowBlur = u * 0.6; }
  const p = new Path2D(`M${x - w * 0.45} ${y}Q${x - w * 0.55} ${y - h * 0.5} ${x - w * 0.36} ${y - h * 0.86}L${x + w * 0.36} ${y - h * 0.86}Q${x + w * 0.55} ${y - h * 0.5} ${x + w * 0.45} ${y}Z`);
  c.fillStyle = what === 'sugar' ? '#FFD3E4' : '#F3E3C3';
  c.fill(p);
  c.shadowBlur = 0;
  c.stroke(p);
  // the open top, full of flour or sugar, and the scoop's handle
  ell(c, x, y - h * 0.86, w * 0.36, h * 0.07); fillStroke(c, what === 'sugar' ? '#FFFFFF' : '#FFF6E2');
  c.beginPath(); c.moveTo(x + w * 0.05, y - h * 0.9); c.lineTo(x + w * 0.42, y - h * 1.15); c.lineWidth = u * 0.16; c.stroke(); c.strokeStyle = '#C98B4E'; c.lineWidth = u * 0.09; c.stroke();
  c.strokeStyle = INK; c.lineWidth = Math.max(1.4, u * 0.06);
  // its label: a heap of flour, or sugar cubes
  ell(c, x, y - h * 0.4, w * 0.28, h * 0.17); fillStroke(c, '#FFFFFF');
  if (what === 'sugar') {
    [[-0.1, 0.02], [0.08, 0.02], [-0.01, -0.12]].forEach(([a, b]) => { c.beginPath(); c.rect(x + a * w - u * 0.12, y - h * 0.4 + b * h - u * 0.1, u * 0.24, u * 0.2); fillStroke(c, '#FFFFFF'); });
  } else drawHeap(c, 'flour', 2, x, y - h * 0.3, u * 0.42);
  c.restore();
}
// A plate on the counter, its top at (x, y), rx wide each way.
function drawPlate(c, x, y, rx) {
  c.save();
  c.strokeStyle = INK;
  c.lineWidth = 2.5;
  ell(c, x, y + rx * 0.05, rx, rx * 0.18); fillStroke(c, '#CFE0F6');
  ell(c, x, y, rx, rx * 0.18); fillStroke(c, '#F4F8FF');
  ell(c, x, y, rx * 0.72, rx * 0.11); c.strokeStyle = 'rgba(42,51,80,.18)'; c.stroke();
  c.restore();
}
// The balance: a foot on the counter, a post, the beam on its pivot, a stem up from each end, and a pan on each.
function drawScale(c) {
  const P = G.P, u = P.u, [px, py] = P.pivot, lw = Math.max(2, u * 0.07), lvl = G.isLevel;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = lw;
  // foot and post
  const fw = 2.4 * u;
  c.beginPath(); c.moveTo(px - fw / 2, P.base); c.quadraticCurveTo(px - fw * 0.45, P.base - u * 0.55, px - u * 0.35, P.base - u * 0.6); c.lineTo(px + u * 0.35, P.base - u * 0.6);
  c.quadraticCurveTo(px + fw * 0.45, P.base - u * 0.55, px + fw / 2, P.base); c.closePath(); fillStroke(c, '#7CC4B0');
  c.beginPath(); c.rect(px - u * 0.22, py, u * 0.44, P.base - u * 0.6 - py); fillStroke(c, '#9ED9C8');
  // the dial behind the needle: a little arc with the level mark, which glows when it's level
  const dr = 1.15 * u;
  c.beginPath(); c.arc(px, py, dr, Math.PI * 1.18, Math.PI * 1.82); c.lineTo(px, py); c.closePath(); fillStroke(c, lvl ? '#FFF2A8' : '#FFFFFF');
  c.beginPath(); c.moveTo(px, py - dr); c.lineTo(px, py - dr * 0.78); c.lineWidth = lw * 1.3; c.strokeStyle = lvl ? '#3DBB5A' : INK; c.stroke();
  c.strokeStyle = INK; c.lineWidth = lw;
  // the needle, square to the beam
  c.save(); c.translate(px, py); c.rotate(G.th);
  c.beginPath(); c.moveTo(-u * 0.08, 0); c.lineTo(0, -dr * 0.92); c.lineTo(u * 0.08, 0); c.closePath(); fillStroke(c, '#EF3E5C');
  // the beam
  const bl = P.L + u * 0.2, bh = u * 0.3;
  c.beginPath(); c.roundRect ? c.roundRect(-bl, -bh / 2, bl * 2, bh, bh / 2) : c.rect(-bl, -bh / 2, bl * 2, bh); fillStroke(c, '#FFD447');
  c.restore();
  ell(c, px, py, u * 0.2, u * 0.2); fillStroke(c, '#FFFFFF');
  // stems and pans, which stay flat
  const lists = panLists();
  ['L', 'R'].forEach((side) => {
    const [x, y] = panAt(side);
    c.beginPath(); c.moveTo(x, y + P.stem); c.lineTo(x, y + u * 0.2); c.lineWidth = u * 0.22; c.stroke(); c.strokeStyle = '#E0A800'; c.lineWidth = u * 0.12; c.stroke();
    c.strokeStyle = INK; c.lineWidth = lw;
    ell(c, x, y + P.stem, u * 0.12, u * 0.12); fillStroke(c, '#FFFFFF');
    // the pan: a shallow dish
    const hw = P.half;
    c.beginPath(); c.moveTo(x - hw, y); c.quadraticCurveTo(x - hw * 0.9, y + u * 0.42, x - hw * 0.55, y + u * 0.42); c.lineTo(x + hw * 0.55, y + u * 0.42); c.quadraticCurveTo(x + hw * 0.9, y + u * 0.42, x + hw, y); c.closePath();
    fillStroke(c, '#C9D5E6');
    ell(c, x, y, hw, u * 0.2); fillStroke(c, '#EEF3FA');
    const t = task();
    if (side === 'L' && t && t.kind === 'flour') drawHeap(c, t.what, G.R.st.heap, x, y + u * 0.08, u);
    const slots = panSlots(lists[side], u);
    // the back rows first
    slots.slice().sort((a, b) => a.y - b.y).forEach((sl) => drawThing(c, sl.k, x + sl.x, y + u * 0.08 + sl.y, u));
    if (side === 'R' && G.tags) drawTags(c, slots.filter((sl) => sl.k === 'gold').slice(0, G.tags), x, y + u * 0.08, u);
  });
  c.restore();
  const gp = guessAt();
  if (gp) drawHeart(c, gp[0], gp[1], u * 0.5, G.guessGlow);
}
// Where the heart that marks her guess goes: just above the treat she picked, wherever it is.
function guessAt() {
  const t = task(), st = G.R && G.R.st, P = G.P, u = P.u;
  if (!t || t.kind !== 'guess' || !st.guess || (G.drag && G.drag.it === st.guess) || G.flyers.some((f) => f.it === st.guess)) return null;
  const k = t[st.guess], on = st.guess === 'a' ? st.pa : st.pb, h = SIZE[k][1] * u;
  if (on) { const [x, y] = panAt(on); return [x + SIZE[k][0] * u * 0.4 + u * 0.3, y - h - u * 0.25]; }
  const [x, y] = st.guess === 'a' ? P.plateL : P.plateR;
  return [x + SIZE[k][0] * u * 0.4 + u * 0.3, y - h - u * 0.2];
}
function drawTags(c, slots, x, y, u) {
  c.save();
  c.font = `800 ${Math.round(u * 0.42)}px ${G.font}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  slots.forEach((sl, i) => {
    const tx = x + sl.x + u * 0.36, ty = y + sl.y - u * 0.95;
    ell(c, tx, ty, u * 0.27, u * 0.27); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = INK; c.fillText(String(i + 1), tx, ty + 1);
  });
  c.restore();
}
// The things on the counter: the treats to compare on their plates, her plate of cookies, or the sack.
function drawCounter(c) {
  const P = G.P, u = P.u, t = task(), st = G.R.st;
  if (!t) return;
  if (t.kind === 'guess') {
    [['a', P.plateL], ['b', P.plateR]].forEach(([key, [x, y]]) => {
      drawPlate(c, x, y, 2.1 * u);
      const on = key === 'a' ? st.pa : st.pb, held = G.drag && G.drag.it === key, flying = G.flyers.some((f) => f.it === key);
      if (!on && !held && !flying) drawThing(c, t[key], x, y + u * 0.05, u);
    });
    return;
  }
  const [x, y] = P.plateR;
  drawPlate(c, x, y, 2.65 * u);
  const n = plateLeft(), slots = plateSlots(n, u);
  slots.filter((sl) => sl.back).concat(slots.filter((sl) => !sl.back)).forEach((sl) => drawThing(c, 'gold', x + sl.x, y + u * 0.05 + sl.y, u));
  if (t.kind === 'flour') {
    const [sx, sy] = P.plateL;
    drawSack(c, t.what, sx, sy + u * 0.3, u, st.pour && G.pulseUntil > performance.now() && Math.floor(performance.now() / 300) % 2 === 0);
  }
}
function drawHeart(c, x, y, r, glow) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.lineWidth = 2.6 / r;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  if (glow) { c.shadowColor = 'rgba(255, 210, 70, 1)'; c.shadowBlur = 18; }
  const p = new Path2D('M0 .8C-1.1 .1-1 -.9 0 -.45 1 -.9 1.1 .1 0 .8Z');
  c.fillStyle = '#FF4F93';
  c.fill(p);
  c.shadowBlur = 0;
  c.stroke(p);
  c.restore();
}
// A little balance for the board and the cards: level, or leaning (tilt), with a drawing on each pan.
function miniScale(c, x, y, w, tilt, left, right, chalk) {
  const L = w * 0.36, ink = chalk ? '#F4F1E6' : INK;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = ink;
  c.lineWidth = Math.max(1.6, w * 0.022);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + w * 0.3); c.moveTo(x - w * 0.12, y + w * 0.3); c.lineTo(x + w * 0.12, y + w * 0.3); c.stroke();
  c.beginPath(); c.moveTo(x - L * Math.cos(tilt), y - L * Math.sin(tilt)); c.lineTo(x + L * Math.cos(tilt), y + L * Math.sin(tilt)); c.stroke();
  [[-1, left], [1, right]].forEach(([sg, fn]) => {
    const px = x + sg * L * Math.cos(tilt), py = y + sg * L * Math.sin(tilt) - w * 0.08;
    c.beginPath(); c.moveTo(px, py + w * 0.08); c.lineTo(px, py); c.stroke();
    c.beginPath(); c.moveTo(px - w * 0.15, py); c.quadraticCurveTo(px, py + w * 0.07, px + w * 0.15, py); c.stroke();
    if (fn) fn(px, py - w * 0.005);
  });
  c.restore();
}
const cookiesOn = (c, n, x, y, u, lit = n) => {
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 3), j = i % 3, inRow = Math.min(3, n - row * 3), cx = x + (j - (inRow - 1) / 2) * u, cy = y - row * u * 0.9;
    if (i < lit) drawThing(c, 'gold', cx, cy, u);
    else { c.save(); c.setLineDash([3, 3]); c.strokeStyle = '#F4F1E6'; c.lineWidth = 1.5; ell(c, cx, cy - u * 0.48, u * 0.44, u * 0.44); c.stroke(); c.restore(); }
  }
};
const loadOn = (c, load, x, y, u) => {
  const big = load.filter((k) => !isCookie(k)), ck = load.filter(isCookie);
  let tw = big.reduce((s, k) => s + SIZE[k][0] * u, 0) + Math.min(3, ck.length) * u, xx = x - tw / 2;
  big.forEach((k) => { const w = SIZE[k][0] * u; drawThing(c, k, xx + w / 2, y, u); xx += w; });
  ck.forEach((k, i) => { const row = Math.floor(i / 3), j = i % 3; drawThing(c, k, xx + (j + 0.5) * u, y - row * u * 0.9, u); });
};
// The chalkboard: what to do now, in pictures.
function drawBoard(c) {
  const P = G.P, b = P.board, t = task(), st = G.R.st;
  if (!t) return;
  c.save();
  c.lineJoin = 'round';
  c.fillStyle = '#C98B4E';
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath(); c.roundRect ? c.roundRect(b.x, b.y, b.w, b.h, 16) : c.rect(b.x, b.y, b.w, b.h); c.fill(); c.stroke();
  const m = Math.min(b.w, b.h) * 0.07;
  c.fillStyle = '#3F6B57';
  c.beginPath(); c.roundRect ? c.roundRect(b.x + m, b.y + m, b.w - 2 * m, b.h - 2 * m, 10) : c.rect(b.x + m, b.y + m, b.w - 2 * m, b.h - 2 * m); c.fill(); c.stroke();
  const cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, w = Math.min(b.w * 0.86, b.h * 1.2), u = w * 0.11;
  if (t.kind === 'guess') {
    // the two treats, and a question: which goes down?
    // both at one size, so the bigger one looks bigger
    const gx = b.w * 0.27, room = b.w * 0.3, uu = Math.min(b.h * 0.6 / Math.max(SIZE[t.a][1], SIZE[t.b][1]), room / Math.max(SIZE[t.a][0], SIZE[t.b][0]));
    drawThing(c, t.a, cx - gx, b.y + b.h * 0.8, uu);
    drawThing(c, t.b, cx + gx, b.y + b.h * 0.8, uu);
    c.fillStyle = '#FFE48A';
    c.font = `800 ${Math.round(b.h * 0.5)}px ${G.font}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('?', cx, b.y + b.h * 0.52);
  } else if (t.kind === 'level') {
    miniScale(c, cx, cy, w, 0, (x, y) => loadOn(c, t.load, x, y, u * 0.8), (x, y) => {
      c.fillStyle = '#FFE48A';
      c.font = `800 ${Math.round(u * 1.6)}px ${G.font}`;
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.fillText('?', x, y - u * 0.2);
    }, true);
    if (!REDUCED) { c.fillStyle = '#FFE48A'; [[-0.42, -0.4], [0.44, -0.36]].forEach(([a, bb]) => { c.beginPath(); c.arc(cx + a * w, cy + bb * b.h, u * 0.12, 0, 7); c.fill(); }); }
  } else {
    // the recipe card: the heap on one pan, the card's cookies on the other, lighting up as she puts them on
    c.fillStyle = '#FFFDF6';
    const k = { x: b.x + m * 1.8, y: b.y + m * 1.8, w: b.w - m * 3.6, h: b.h - m * 3.6 };
    c.beginPath(); c.roundRect ? c.roundRect(k.x, k.y, k.w, k.h, 8) : c.rect(k.x, k.y, k.w, k.h); c.fill(); c.stroke();
    c.fillStyle = '#EF3E5C'; ell(c, k.x + k.w / 2, k.y + 2, 6, 6); c.fill(); c.stroke();
    const lit = Math.min(st.right, t.n), ww = Math.min(k.w * 0.8, k.h * 1.25), uu = ww * 0.095;
    miniScale(c, k.x + k.w * 0.56, k.y + k.h * 0.54, ww, 0, (x, y) => drawHeap(c, t.what, t.n, x, y, uu), (x, y) => {
      for (let i = 0; i < t.n; i++) {
        const row = Math.floor(i / 3), j = i % 3, inRow = Math.min(3, t.n - row * 3), px = x + (j - (inRow - 1) / 2) * uu, py = y - row * uu * 0.9;
        if (i < lit || !G.R.st) drawThing(c, 'gold', px, py, uu);
        else { c.save(); c.setLineDash([3, 3]); c.strokeStyle = INK; c.lineWidth = 1.3; ell(c, px, py - uu * 0.48, uu * 0.44, uu * 0.44); c.stroke(); c.restore(); }
      }
    }, false);
    c.fillStyle = INK;
    c.font = `800 ${Math.round(k.h * 0.3)}px ${G.font}`;
    c.textAlign = 'left';
    c.textBaseline = 'top';
    c.fillText(String(t.n), k.x + k.w * 0.05, k.y + k.h * 0.06);
  }
  c.restore();
}
// What she has found out, pinned up: a cupcake weighs two cookies, a cake four.
function drawFacts(c) {
  const P = G.P, f = P.facts, list = G.R.facts;
  if (!list.length) return;
  const n = list.length, gap = f.w * 0.05, w = P.wide && n > 1 ? (f.w - gap) / 2 : f.w, h = P.wide || n < 2 ? f.h : (f.h - gap) / 2;
  list.forEach((k, i) => {
    const x = P.wide ? f.x + i * (w + gap) : f.x, y = P.wide ? f.y : f.y + i * (h + gap);
    c.save();
    c.fillStyle = '#FFFDF6';
    c.strokeStyle = INK;
    c.lineWidth = 2.5;
    c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, 10) : c.rect(x, y, w, h); c.fill(); c.stroke();
    c.fillStyle = '#4BA6E6'; ell(c, x + w / 2, y + 3, 5, 5); c.fill(); c.stroke();
    const ww = Math.min(w * 0.9, h * 1.55), uu = ww * 0.1;
    miniScale(c, x + w / 2, y + h * 0.62, ww, 0, (px, py) => drawThing(c, k, px, py, uu), (px, py) => cookiesOn(c, WEIGHT[k], px, py, uu), false);
    c.restore();
  });
  void n;
}
function drawTokens(c) {
  const P = G.P, tk = P.tokens, u = Math.min(tk.w / (ROUND * 1.3), P.u * 0.95), n = G.R ? G.R.i : 0;
  for (let i = 0; i < ROUND; i++) {
    const x = tk.x + tk.w / 2 + (i - (ROUND - 1) / 2) * u * 1.25;
    c.save();
    if (i >= n) { c.globalAlpha = 0.3; c.filter = 'grayscale(1)'; }
    drawThing(c, 'gold', x, tk.y + u, u);
    c.restore();
  }
}
function draw() {
  const P = G.P;
  if (!P) return;
  const c = G.cv.getContext('2d'), r = Math.min(3, window.devicePixelRatio || 1);
  c.setTransform(r, 0, 0, r, 0, 0);
  c.clearRect(0, 0, P.W, P.H);
  const w = weights();
  G.isLevel = G.R && task() && w.L > 0 && Math.abs(w.L - w.R) < 1e-9 && G.settledLevel;
  drawBoard(c);
  drawFacts(c);
  drawTokens(c);
  drawCounter(c);
  drawScale(c);
  const now = performance.now();
  G.flyers.forEach((f) => {
    const k = Math.min(1, (now - f.t0) / f.dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const [x0, y0] = spot(f.from), [x1, y1] = spot(f.to), x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(k * Math.PI) * P.u * 1.6;
    if (f.k === 'scoop') drawHeap(c, f.what, 1, x, y, P.u);
    else drawThing(c, f.k, x, y, P.u);
  });
  if (G.drag && G.drag.moved) drawThing(c, G.drag.k, G.drag.x, G.drag.y + P.u * 0.5, P.u * 1.08);
  mark(w);
}
// For tests: what's where, on the stage.
function mark(w) {
  const d = G.stage.dataset, P = G.P, rnd2 = (p) => p.map(Math.round).join(',');
  d.l = w.L;
  d.r = w.R;
  d.even = G.isLevel ? '1' : '0';
  d.pl = rnd2(panAt('L'));
  d.pr = rnd2(panAt('R'));
  d.plate = rnd2([P.plateR[0], P.plateR[1] - P.u * 0.5]);
  d.plateL = rnd2([P.plateL[0], P.plateL[1] - P.u * 0.6]);
  d.right = G.R ? G.R.st.right : 0;
  d.heap = G.R ? G.R.st.heap : 0;
  d.guess = G.R && G.R.st.guess ? G.R.st.guess : '';
  d.tilt = G.th.toFixed(3);
  const t = task();
  d.a = t && t.kind === 'guess' ? t.a : '';
  d.b = t && t.kind === 'guess' ? t.b : '';
  d.pa = G.R && G.R.st.pa ? G.R.st.pa : '';
  d.pb = G.R && G.R.st.pb ? G.R.st.pb : '';
  d.solved = G.R ? G.R.i : 0;
}
// A place on the stage, for things flying: a pan, the plate, a treat's plate, the sack.
function spot(where) {
  const P = G.P, u = P.u;
  if (where === 'L' || where === 'R') { const [x, y] = panAt(where); return [x, y + u * 0.08]; }
  if (where === 'plate') return [P.plateR[0], P.plateR[1]];
  if (where === 'a') return P.plateL;
  if (where === 'b') return P.plateR;
  if (where === 'sack') return [P.plateL[0], P.plateL[1] - u * 1.8];
  return [P.W / 2, P.H / 2];
}
function fly(f) {
  const dur = REDUCED ? 0 : f.dur || 420;
  G.flyers.push({ ...f, t0: performance.now(), dur });
  dirty();
}

/* ---------- the jobs ---------- */
function setTask(fresh) {
  stopAll();
  G.panel.hide();
  G.cur = G.R.i < ROUND ? G.R.i : -1;
  const t = task();
  G.toldHeavy = false;
  G.settledLevel = false;
  G.guessGlow = false;
  G.hints = 0;
  if (!t) { dirty(); return; }
  G.stage.dataset.kind = t.kind;
  G.stage.dataset.task = G.R.i;
  G.loadIn = t.kind === 'level' ? (fresh ? 0 : t.load.length) : 0;
  G.th = fresh ? 0 : target();
  G.om = 0;
  draw();
  dirty();
  if (t.kind === 'guess') {
    if (!G.R.st.guess) { setPhase('guess'); if (fresh) say(T.guess); }
    else setPhase(G.R.st.pa && G.R.st.pb ? 'weigh' : 'weigh');
    if (G.R.st.pa && G.R.st.pb) later(400, () => checkGuess());
    armHint();
    return;
  }
  if (t.kind === 'level') {
    if (!fresh) { setPhase('play'); armHint(); later(300, checkLevel); return; }
    setPhase('intro');
    t.load.forEach((k, j) => later(400 + j * (REDUCED ? 60 : 380), () => fly({ k, from: 'a', to: 'L', dur: 420, then: () => { G.loadIn++; sfx.bscPlop(j); kick('L'); } })));
    later(400 + t.load.length * (REDUCED ? 60 : 380) + 500, () => { setPhase('play'); say(T.levelAsk); armHint(); });
    return;
  }
  // flour or sugar
  if (G.R.st.pour) { setPhase('pour'); G.pulseUntil = performance.now() + 2500; armHint(); later(300, checkLevel); return; }
  setPhase('weights');
  if (fresh || !G.R.st.right) say(words(t.what === 'sugar' ? T.sugarAsk : T.flourAsk, { n: t.n }));
  armHint();
}
// A push on the beam where something just landed (or was lifted), so it dips before it settles.
function kick(side, up) {
  if (REDUCED) { dirty(); return; }
  G.om += (side === 'L' ? -1 : 1) * (up ? -0.9 : 0.9);
  sfx.bscCreak(!!up);
  dirty();
}
function setPhase(p) {
  G.phase = p;
  G.stage.dataset.phase = p;
}
// The beam has stopped: if it's level, she did it.
function onStill() {
  if (G.waitLevel) { const f = G.waitLevel; G.waitLevel = null; f(); }
}
function checkGuess() {
  const t = task(), st = G.R.st;
  if (!t || t.kind !== 'guess' || !st.pa || !st.pb || G.phase !== 'weigh') return;
  setPhase('seen');
  clearTimeout(G.hintTimer);
  // both on: let the beam settle, then say which is heavier
  const win = () => {
    const heavy = WEIGHT[t.a] > WEIGHT[t.b] ? 'a' : 'b', right = st.guess === heavy;
    // it counts at once (saved without this job's treats), so leaving now can't lose it
    G.R.i++;
    const last = G.R.i >= ROUND;
    if (last) G.panel.won();
    store.set('round', { ...G.R, st: freshSt() });
    G.bump = heavy;
    if (right) { G.guessGlow = true; sfx.chime(); const [hx, hy] = guessAt() || G.P.pivot, r = G.stage.getBoundingClientRect(); sparkle(r.left + hx, r.top + hy, SPARKS, 8, G.P.u * 1.2); }
    dirty();
    sayThen(HEAVIER[t[heavy]], 1200, () => {
      const next = () => { G.R.st = freshSt(); save(); last ? finish() : later(700, () => setTask(true)); };
      if (right) sayThen(T.guessed, 900, next); else later(500, next);
    });
  };
  G.waitLevel = win;
  dirty();
}
// After each change on a level job: when the pans weigh the same and the beam has stopped, it's done.
function checkLevel() {
  const t = task();
  if (!t || (t.kind !== 'level' && t.kind !== 'flour') || (G.phase !== 'play' && G.phase !== 'pour')) return;
  if (G.flyers.length || (G.drag && G.drag.moved)) return;
  const w = weights();
  if (w.L !== w.R) {
    G.settledLevel = false;
    if (w.R > w.L && !G.toldHeavy) {
      const g = G.gen, before = { ...w };
      later(1300, () => {
        const now = weights();
        if (G.gen === g && now.R > now.L && now.R === before.R && now.L === before.L && !G.toldHeavy && (G.phase === 'play' || G.phase === 'pour')) {
          G.toldHeavy = true;
          say(t.kind === 'flour' ? T.tooMuch : T.tooHeavy);
        }
      });
    }
    if (w.L > w.R && t.kind === 'flour' && !G.toldHeavy) {
      const g = G.gen, before = { ...w };
      later(1300, () => {
        const now = weights();
        if (G.gen === g && now.L > now.R && now.L === before.L && !G.toldHeavy && G.phase === 'pour') { G.toldHeavy = true; say(T.tooMuch); }
      });
    }
    return;
  }
  // level: it counts at once, so leaving now can't lose it
  setPhase('win');
  clearTimeout(G.hintTimer);
  hideHand();
  const st = G.R.st, fact = t.kind === 'level' && t.load.length === 1 && (t.load[0] === 'cupcake' || t.load[0] === 'cake') ? t.load[0] : null;
  G.R.i++;
  if (fact && !G.R.facts.includes(fact)) G.R.facts.push(fact);
  const last = G.R.i >= ROUND;
  if (last) G.panel.won();
  const keep = { ...st };
  store.set('round', { ...G.R, st: freshSt() });
  G.waitLevel = () => {
    G.settledLevel = true;
    sfx.bscLevel();
    const [x, y] = G.P.pivot, r = G.stage.getBoundingClientRect();
    sparkle(r.left + x, r.top + y - G.P.u, SPARKS, 10, G.P.u * 2);
    dirty();
    sayThen(T.level, 700, () => countHers(keep.right, () => {
      const w2 = t.kind === 'flour' ? (t.what === 'sugar' ? T.sugarDone : T.flourDone) : sentence(t.load);
      sayThen(w2, 1400, () => { G.tags = 0; G.R.st = freshSt(); save(); dirty(); last ? finish() : later(500, () => setTask(true)); });
    }));
  };
  dirty();
}
// Count her cookies on the pan out loud, a numeral over each.
function countHers(n, then) {
  const step = canSay() ? 740 : 330;
  for (let i = 1; i <= n; i++) later((i - 1) * step, () => { G.tags = i; sfx.bscCount(i); say(numSay(i)); dirty(); });
  later(n * step + 200, then);
}
function sentence(load) {
  const ck = load.filter(isCookie).length, n = loadWeight(load);
  if (load.every(isCookie)) { const a = load.filter((k) => k === 'choc').length; return words(T.sum, { a, b: ck - a, c: n }); }
  if (load[0] === 'cake') return ck === 0 ? T.cake : ck === 1 ? T.cake1 : words(T.cakeN, { k: ck, n });
  return load.length === 1 ? T.cupcake : load.includes('gold') ? T.cupcake1 : T.cupcake2;
}
function finish() {
  G.cur = -1;
  setPhase('done');
  sfx.fanfare();
  confetti(['#FFD447', '#EBA95B', '#FF9CC2', '#9ED9C8']);
  G.panel.show(T.done);
  dirty();
}
function newRound(level) {
  G.R = makeRound(level);
  save();
  setTask(true);
}

/* ---------- touch: cookies from the plate to the pan and back, treats onto the pans, scoops of flour ---------- */
const stagePt = (e) => { const r = G.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const near = (pt, [x, y], hw, top, bottom) => pt.x > x - hw && pt.x < x + hw && pt.y > y - top && pt.y < y + bottom;
// What a finger at pt is on.
function hitAt(pt) {
  const P = G.P, u = P.u, t = task(), st = G.R.st;
  if (!t) return null;
  const [rx, ry] = panAt('R'), [lx, ly] = panAt('L');
  if (t.kind === 'guess') {
    for (const key of ['a', 'b']) {
      const on = key === 'a' ? st.pa : st.pb, home = key === 'a' ? P.plateL : P.plateR;
      if (on) { const [x, y] = panAt(on); if (near(pt, [x, y], P.half + 0.3 * u, 3.2 * u, 0.9 * u)) return { it: key, from: on }; }
      else if (near(pt, home, 2.4 * u, 3.4 * u, 0.9 * u)) return { it: key, from: 'plate' };
    }
    return null;
  }
  if (near(pt, P.plateR, 3.1 * u, 2.2 * u, 0.9 * u)) return { it: 'cookie', from: 'plate' };
  if (st.right && near(pt, [rx, ry], P.half + 0.3 * u, 2.9 * u, 0.9 * u)) return { it: 'cookie', from: 'R' };
  if (t.kind === 'flour') {
    if (near(pt, P.plateL, 1.6 * u, 3.2 * u, 0.9 * u)) return { it: 'sack' };
    if (st.heap && near(pt, [lx, ly], P.half + 0.3 * u, 2.6 * u, 0.9 * u)) return { it: 'heap' };
  }
  return null;
}
// Is a point over the balance, near enough to put something on a pan? Which pan, if so.
function panUnder(x, y) {
  const P = G.P, u = P.u;
  for (const side of ['L', 'R']) { const [px, py] = panAt(side); if (near({ x, y }, [px, py], P.half + 0.9 * u, 4 * u, 1.6 * u)) return side; }
  const [px, py] = P.pivot;
  if (Math.abs(x - px) < P.L + P.half && y > py - 5 * u && y < py + 1.2 * u) return x < px ? 'L' : 'R';
  return null;
}
function down(e) {
  if (!G || !G.open || (e.pointerType === 'mouse' && e.button !== 0) || (e.target.closest && e.target.closest('button'))) return;
  if (G.drag && e.isPrimary) endDrag(null);   // a new first finger: a lift that went missing is over
  if (G.drag) return;
  const pt = stagePt(e), h = hitAt(pt);
  poke();
  if (!h) return;
  e.preventDefault();
  const t = task(), st = G.R.st, ph = G.phase;
  if (t.kind === 'guess') {
    if (ph === 'guess') { makeGuess(h.it); return; }
    if (ph !== 'weigh') return;
  } else if (h.it === 'sack' || h.it === 'heap') {
    if (ph !== 'pour') { wiggleNo(); return; }
    if (h.it === 'sack') scoop(); else unscoop();
    return;
  } else if (ph === 'pour' || (ph !== 'play' && ph !== 'weights')) { if (ph === 'pour') wiggleNo(); return; }
  if (h.it === 'cookie' && h.from === 'plate' && plateLeft() <= 0) return;   // none left on the plate
  try { G.stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag works without it */ }
  const k = h.it === 'cookie' ? 'gold' : t[h.it];
  G.drag = { id: e.pointerId, it: h.it, from: h.from, k, sx: pt.x, sy: pt.y, x: pt.x, y: pt.y, moved: false };
  if (h.it === 'cookie' && h.from === 'R') { st.right--; kick('R', true); }
  if (h.it !== 'cookie' && h.from !== 'plate') { if (h.it === 'a') st.pa = null; else st.pb = null; kick(h.from, true); }
  sfx.bscLift();
  dirty();
}
function move(e) {
  const d = G && G.drag;
  if (!d || d.id !== e.pointerId) return;
  const pt = stagePt(e);
  if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > 10) d.moved = true;
  d.x = pt.x;
  d.y = pt.y;
  dirty();
}
function up(e) { if (G && G.drag && G.drag.id === e.pointerId) endDrag(e.type === 'pointerup' ? e : null); }
// Let go: dropped on the balance, it goes on a pan; a tap does the obvious thing; anything else goes back home.
function endDrag(e) {
  const d = G.drag, t = task(), st = G.R.st;
  G.drag = null;
  if (!t) return;
  if (d.it === 'cookie') {
    const onPan = d.moved ? !!panUnder(d.x, d.y) : d.from === 'plate';
    if (e && onPan) {
      // a near miss counts: dropped anywhere on the balance, it goes on her pan
      if (d.moved) { st.right++; sfx.bscPlop(st.right); kick('R'); afterChange(); }
      else fly({ k: 'gold', from: 'plate', to: 'R', then: () => { st.right++; sfx.bscPlop(st.right); kick('R'); afterChange(); } });
    } else {
      // back to the plate (a tap on the pan takes one off); a lost touch puts it back where it was
      if (d.from === 'R' && !e) st.right++;
      else if (d.from === 'R') fly({ k: 'gold', from: 'R', to: 'plate', dur: 360, then: () => { sfx.bscPlop(2); afterChange(); } });
      afterChange();
    }
    save();
    dirty();
    return;
  }
  // the treats to compare
  const key = d.it, home = key;
  let side = null;
  if (e && d.moved) side = panUnder(d.x, d.y);
  else if (e && !d.moved && d.from === 'plate') side = key === 'a' ? 'L' : 'R';
  else if (!e && d.from !== 'plate') side = d.from;   // a lost touch: back on its pan
  if (side) {
    const other = key === 'a' ? st.pb : st.pa;
    if (other === side) side = side === 'L' ? 'R' : 'L';
    const land = () => { if (key === 'a') st.pa = side; else st.pb = side; sfx.bscPlop(key === 'a' ? 3 : 5); kick(side); save(); checkGuess(); };
    if (d.moved || !e) land(); else fly({ k: t[key], it: key, from: home, to: side, then: land });
  } else if (d.from !== 'plate') fly({ k: t[key], it: key, from: d.from, to: home, then: () => { sfx.bscPlop(1); save(); } });
  save();
  dirty();
}
function afterChange() {
  const t = task(), st = G.R.st;
  if (!t) return;
  if (t.kind === 'flour' && st.right > t.n) {
    // more than the card: the extra one goes back
    st.right--;
    fly({ k: 'gold', from: 'R', to: 'plate', dur: 420, then: () => dirty() });
    kick('R', true);
    say(words(T.cardSays, { n: t.n }));
    save();
    return;
  }
  if (t.kind === 'flour' && G.phase === 'weights') {
    if (st.right === t.n) {
      st.pour = true;
      setPhase('pour');
      G.pulseUntil = performance.now() + 3000;
      later(500, () => say(t.what === 'sugar' ? T.pourSugar : T.pourFlour));
      armHint();
    }
    save();
    dirty();
    return;
  }
  save();
  checkLevel();
  armHint();
}
function scoop() {
  const t = task();
  if (G.R.st.heap >= t.n + 4) { wiggleNo(); return; }
  sfx.bscPour();
  fly({ k: 'scoop', what: t.what, from: 'sack', to: 'L', dur: 460, then: () => { G.R.st.heap++; kick('L'); sfx.bscPlop(G.R.st.heap); afterChange(); } });
}
function unscoop() {
  const st = G.R.st;
  st.heap--;
  kick('L', true);
  fly({ k: 'scoop', what: task().what, from: 'L', to: 'sack', dur: 400, then: () => afterChange() });
  afterChange();
}
function wiggleNo() { sfx.bscLift(); }
function makeGuess(key) {
  const st = G.R.st;
  st.guess = key;
  setPhase('weigh');
  sfx.pick(key === 'a' ? 3 : 6);
  const [x, y] = guessAt() || G.P.pivot, r = G.stage.getBoundingClientRect();
  sparkle(r.left + x, r.top + y, ['#FF4F93', '#FFC83D'], 5, G.P.u);
  save();
  dirty();
  later(500, () => { say(T.weigh); later(1600, () => { if (G.phase === 'weigh' && !G.R.st.pa && !G.R.st.pb) hint(); }); });
  armHint();
}

/* ---------- hints: a hand that shows the next move ---------- */
function poke() { G.hints = 0; armHint(); }
function armHint() {
  clearTimeout(G.hintTimer);
  if (!G.open) return;
  G.hintTimer = setTimeout(() => { if (G && G.open && !G.el.screen.hidden) { hint(); if (++G.hints < 3) armHint(); } }, G.hints ? 20000 : 12000);
}
function hint() {
  const t = task(), st = G.R.st, P = G.P, u = P.u, ph = G.phase;
  if (!t || !P) return;
  const hand = (o) => showHand({ ...o, on: G.stage, size: G.handW });
  const pan = (side) => { const [x, y] = panAt(side); return [x, y - u * 0.6]; };
  if (ph === 'guess') { hand({ tap: [P.plateL[0], P.plateL[1] - u], from: [P.plateR[0], P.plateR[1] - u] }); say(T.guess); return; }
  if (ph === 'weigh') {
    const key = !st.pa ? 'a' : !st.pb ? 'b' : null;
    if (!key) return;
    const home = key === 'a' ? P.plateL : P.plateR, other = key === 'a' ? st.pb : st.pa;
    let side = key === 'a' ? 'L' : 'R';
    if (other === side) side = side === 'L' ? 'R' : 'L';
    hand({ drag: [[home[0], home[1] - u], pan(side)] });
    return;
  }
  const w = weights();
  if (ph === 'pour') {
    if (w.L < w.R) hand({ tap: [P.plateL[0], P.plateL[1] - u * 1.2] });
    else hand({ tap: pan('L') });
    return;
  }
  if (ph === 'play' || ph === 'weights') {
    if (ph === 'play' && w.R > w.L) { hand({ tap: pan('R') }); say(T.tooHeavy); }
    else hand({ drag: [[P.plateR[0], P.plateR[1] - u * 0.6], pan('R')] });
  }
}

/* ---------- the game ---------- */
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M36 112c2-10 10-14 24-14s22 4 24 14z" fill="#7CC4B0" ${INKLINE}/>
  <rect x="55" y="50" width="10" height="50" fill="#9ED9C8" ${INKLINE}/>
  <path d="M19 59V49M101 41V31" stroke="#2A3350" stroke-width="8" stroke-linecap="round"/><path d="M19 59V49M101 41V31" stroke="#E0A800" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M12 61L108 39" stroke="#2A3350" stroke-width="12" stroke-linecap="round"/><path d="M12 61L108 39" stroke="#FFD447" stroke-width="6" stroke-linecap="round"/>
  <circle cx="60" cy="50" r="5.5" fill="#fff" ${INKLINE}/>
  <path d="M2 48q3 9 17 9t17-9z" fill="#C9D5E6" ${INKLINE}/><ellipse cx="19" cy="48" rx="17" ry="4" fill="#EEF3FA" ${INKLINE}/>
  <path d="M84 30q3 9 17 9t17-9z" fill="#C9D5E6" ${INKLINE}/><ellipse cx="101" cy="30" rx="17" ry="4" fill="#EEF3FA" ${INKLINE}/>
  <path d="M6 33h26l-4 14H10z" fill="#7FC3F0" ${INKLINE}/><path d="M4 34c0-7 5-10 8-10 1-6 11-8 14-2 6-1 10 5 8 12z" fill="#FF9CC2" ${INKLINE}/>
  <path d="M20 16q1-6 7-9" fill="none" stroke="#2A3350" stroke-width="2.5" stroke-linecap="round"/><circle cx="19" cy="18" r="5" fill="#D92B43" ${INKLINE}/>
  <circle cx="101" cy="19" r="10.5" fill="#C4823F" ${INKLINE}/><circle cx="101" cy="17" r="10.5" fill="#EBA95B" ${INKLINE}/>
  <circle cx="97" cy="13" r="1.8" fill="#5A3420"/><circle cx="105" cy="16" r="1.8" fill="#5A3420"/><circle cx="99" cy="21" r="1.8" fill="#5A3420"/>
</svg>`;
function levelIcon(n) {
  const s = (tilt, l, r) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 20v14M13 34h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    <g transform="rotate(${tilt} 20 20)"><path d="M5 20h30" stroke="#E0A800" stroke-width="3" stroke-linecap="round"/><path d="M5 20v-4M35 20v-4" stroke="currentColor" stroke-width="2"/>
    <path d="M0 16h10M30 16h10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>${l}${r}</g></svg>`;
  const ck = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#EBA95B" stroke="${INK}" stroke-width="1.4"/>`;
  if (n === 4) return s(-12, `<path d="M1 14h8l-1.5-5h-5z" fill="#7FC3F0" stroke="${INK}" stroke-width="1.3"/><circle cx="5" cy="8" r="3" fill="#FF9CC2" stroke="${INK}" stroke-width="1.3"/>`, ck(35, 12.5));
  if (n === 5) return s(0, ck(2.5, 12.5) + ck(7.5, 12.5) + ck(5, 7.5), ck(32.5, 12.5) + ck(37.5, 12.5) + ck(35, 7.5));
  return s(0, `<path d="M1 14c1-6 7-6 8 0z" fill="#FFF6E2" stroke="${INK}" stroke-width="1.3"/>`, ck(32.5, 12.5) + ck(37.5, 12.5) + ck(35, 7.5));
}
function renderLevels() {
  rankedSizes(G.sizes, LEVELS, G.R ? G.R.level : levelNow(), (x) => levelIcon(x.n), (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    newRound(n);
    renderLevels();
  });
}
function build(el) {
  const stage = el.stage;
  stage.innerHTML = '<canvas class="bsc-bg"></canvas><canvas class="bsc-cv"></canvas>';
  const sizes = document.createElement('div');
  sizes.className = 'sizes';
  sizes.setAttribute('role', 'radiogroup');
  el.tools.append(sizes);
  G = { el, stage, sizes, bg: stage.querySelector('.bsc-bg'), cv: stage.querySelector('.bsc-cv'), timers: new Set(), gen: 0, open: false, R: null, P: null,
    phase: 'idle', cur: -1, font: 'sans-serif', th: 0, om: 0, flyers: [], drag: null, raf: 0, last: 0, loadIn: 0, tags: 0, hints: 0, pulseUntil: 0 };
  G.panel = donePanel(el.tray, [{ label: T.again, icon: 'reset', primary: true, onClick: () => newRound(G.R ? G.R.level : levelNow()) }]);
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => stage.addEventListener(t, up));
  addEventListener('blur', () => { if (G && G.open && G.drag) endDrag(null); });
  onLang(() => { if (G) renderLevels(); });
}
function show() {
  G.open = true;
  const level = levelNow();
  if (!G.R || G.R.level !== level) G.R = loadRound(level) || makeRound(level);
  renderLevels();
  layout();
  if (G.R.i >= ROUND) {
    stopAll();
    G.cur = -1;
    setPhase('done');
    G.panel.show(T.done, false);
    dirty();
    return;
  }
  save();
  // a job she has seen begin is put back as it was; a new one begins
  const st = G.R.st, begun = st.guess || st.right || st.heap || st.pour || G.R.begun === G.R.i;
  setTask(!begun);
  G.R.begun = G.R.i;
  save();
}
function hide() {
  if (!G) return;
  if (G.drag) endDrag(null);
  // whatever was flying lands where it was going, so the job is saved as it would be
  G.flyers.slice().forEach((f) => f.then());
  G.flyers = [];
  stopAll();
  G.open = false;
  setPhase('idle');
  if (G.R && praised()) G.R.st = freshSt();
  save();
}

addGame({
  id: 'bakery-scales',
  name: { en: 'Bakery Scales', pt: 'A Balança da Pastelaria' },
  tile: { color: '#DDF4EC', art: TILE },
  css: `
    #game-bakery-scales .play-stage { border-radius: 18px; touch-action: none; }
    #game-bakery-scales .bsc-bg, #game-bakery-scales .bsc-cv { position: absolute; left: 0; top: 0; pointer-events: none; }
  `,
  sounds: SOUNDS_BS,
  build(el) { build(el); },
  show() { show(); },
  hide() { hide(); },
  layout() { layout(); },
  // the iPad may close the page at any moment: a finger let go, and the job saved as it is
  away() { if (G && G.open) { if (G.drag) endDrag(null); save(); } },
  back() { if (G && G.open) { armHint(); dirty(); } },
});
