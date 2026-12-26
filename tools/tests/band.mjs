// Paint Pot Band: fills pots by finger, plays the loop in time, copies song cards and echo cards, and stops cleanly.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'paintpots:v2:game:band:';
const STAGE = `document.querySelector('#game-band .play-stage')`;
const cellSel = (i, k) => `#game-band .bnd-cell[data-row="${i}"][data-step="${k}"]`;
const isOn = (b, i, k) => b.ev(`document.querySelector('${cellSel(i, k)}').classList.contains('on')`);
const full = (b) => b.ev(`[...document.querySelectorAll('#game-band .bnd-cell')].filter((c) => c.classList.contains('on')).map((c) => c.dataset.row + ':' + c.dataset.step).sort().join()`);
// Installed before the page starts: the pots that glow while the band plays a card to her (a demo), and every sound
// started on the sound clock, with its time.
const SPY = `window.__glow = new Set();
  new MutationObserver((ms) => { for (const m of ms) { const t = m.target;
    if (t.classList && t.classList.contains('bnd-cell') && t.classList.contains('ghost')) window.__glow.add(t.dataset.row + ':' + t.dataset.step); } })
  .observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
  window.__starts = [];
  window.__fades = [];
  const lr = AudioParam.prototype.linearRampToValueAtTime;
  AudioParam.prototype.linearRampToValueAtTime = function (v, t) { if (v === 0) window.__fades.push(performance.now()); return lr.call(this, v, t); };
  const sv = AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime = function (v, ...a) { if (this.__v === undefined) this.__v = v; return sv.call(this, v, ...a); };
  const st = AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start = function (when = 0, ...a) { window.__starts.push({ when, now: this.context.currentTime, wall: performance.now(), osc: this instanceof OscillatorNode ? this.frequency.__v : 0 }); return st.call(this, when, ...a); };`;

async function start(b, hash = '#band', saved = {}) {
  await b.ipad();
  if (!b.spy) { b.spy = true; await b.send('Page.addScriptToEvaluateOnNewDocument', { source: SPY }); }
  await b.open('');
  await b.ev(`localStorage.clear(); ${Object.entries(saved).map(([k, v]) => `localStorage.setItem('${KEY}${k}', ${JSON.stringify(typeof v === 'string' ? v : JSON.stringify(v))});`).join(' ')}`);
  await b.open('?band' + Math.random().toString(36).slice(2, 6) + hash);
  await b.until(`document.querySelectorAll('#game-band .bnd-cell').length > 0 && ${STAGE}.getBoundingClientRect().width > 0`, 5000);
  await b.frames(3);
  await sleep(400);   // a tap in the first moments is taken for the second tap of the double tap that opened the game
}
async function tapCell(b, i, k) { const p = await b.at(cellSel(i, k)); await b.tap(p.x, p.y); }
async function tapSel(b, sel) { const p = await b.at(sel); await b.tap(p.x, p.y); }
// The song card's pots: a big dot on the card is a pot to fill, at its row and step.
const CARD = `[...document.querySelectorAll('#game-band .bnd-card svg circle[r="6"]')].map((c) => [(+c.getAttribute('cy') - 8) / 16, (+c.getAttribute('cx') - 8) / 16])`;
const PICKS = [['card', 0, 0], ['card', 1, 0], ['echo', 0, 0], ['card', 2, 0], ['echo', 1, 0]];
const stars = (b) => b.ev(`document.querySelectorAll('#game-band .bnd-star.on').length`);
const INSIDE = `(() => { const s = ${STAGE}.getBoundingClientRect();
  return [...document.querySelectorAll('#game-band .bnd-cell, #game-band .bnd-char, #game-band .bnd-play, #game-band .bnd-clear, #game-band .bnd-card')].filter((e) => e.getClientRects().length).every((e) => {
    const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }); })()`;
// Where the play area and everything in it are: a turn lays them out again a frame or two later, so tests wait for
// this to hold still before looking.
const PLACES = `[${STAGE}, ...document.querySelectorAll('#game-band .bnd-cell, #game-band .bnd-char, #game-band .bnd-play, #game-band .bnd-clear, #game-band .bnd-card')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(); }).join(' ')`;
// Steps visited one after another, round and round: at least n of them, none skipped.
const inTurn = (seen, steps, n) => seen.length >= n && seen.every((k, i) => !i || k === (seen[i - 1] + 1) % steps);
// The step the playhead is on, sampled for a while: which steps it visited, in order.
async function sweep(b, ms) {
  const seen = [];
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const k = await b.ev(`[...document.querySelectorAll('#game-band .bnd-lamp')].findIndex((d) => d.classList.contains('on'))`);
    if (seen.at(-1) !== k) seen.push(k);
    await sleep(30);
  }
  return seen;
}

// A seeded flurry of small hands on one game: taps on its own targets, slides, several fingers at once, level changes,
// turning, leaving and coming back, reloading. Returns the moves made and the seed (--seed n replays it).
async function chaos(b, id, targets, moves, seconds) {
  const seed = b.seed;
  let s = seed;
  const R = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const spot = async () => {
    const all = await b.ev(`[...document.querySelectorAll(${JSON.stringify(targets)})].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4 && r.bottom > 0 && r.top < innerHeight).map((r) => [r.left, r.top, r.width, r.height])`).catch(() => []);
    if (!all.length || R() < 0.15) return [10 + R() * (b.view.width - 20), 10 + R() * (b.view.height - 20)];
    const [x, y, w, h] = all[Math.floor(R() * all.length)];
    return [Math.max(1, Math.min(b.view.width - 1, x + R() * w)), Math.max(1, Math.min(b.view.height - 1, y + R() * h))];
  };
  const log = [], end = Date.now() + seconds * 1000;
  for (let i = 0; i < moves && Date.now() < end && !b.errors.length; i++) {
    const r = R();
    try {
      if (r < 0.55) { const [x, y] = await spot(); await b.tap(x, y); log.push('tap'); }
      else if (r < 0.68) { const [x, y] = await spot(), [x1, y1] = await spot(); await b.swipe([[x, y], [x1, y1]], 3 + Math.floor(R() * 5)); log.push('slide'); }
      else if (r < 0.76) {
        const pts = [await spot(), await spot(), await spot()].slice(0, 2 + Math.floor(R() * 2)).map(([x, y], k) => [x, y, k + 1]);
        for (let k = 1; k <= pts.length; k++) await b.fingers('touchStart', pts.slice(0, k));
        while (pts.length) await b.fingers('touchEnd', [pts.splice(Math.floor(R() * pts.length), 1)[0]]);
        log.push('fingers');
      } else if (r < 0.84) { await new Promise((ok) => setTimeout(ok, 50 + R() * 900)); log.push('wait'); }
      else if (r < 0.89) { await b.rotate(); log.push('turn'); }
      else if (r < 0.95) { await b.ev(`location.hash = ''`); await new Promise((ok) => setTimeout(ok, 100 + R() * 600)); await b.ev(`location.hash = '${id}'`); log.push('away and back'); }
      else if (r < 0.97) { await b.reload(); log.push('reload'); }
      else { const sz = await b.ev(`document.querySelectorAll('#game-${id} .size').length`); await b.ev(`document.querySelectorAll('#game-${id} .size')[${Math.floor(R() * 3)} % ${sz || 1}]?.click()`); log.push('level'); }
    } catch (e) { log.push('failed: ' + e.message); await b.fingers('touchEnd').catch(() => {}); }
  }
  return { seed, log };
}

export default {
  band: {
    about: 'Paint Pot Band: pots fill and empty by finger, a slide paints a row, play sweeps the steps with the band bouncing, and the loop is kept',
    quick: true,
    async run(b) {
      await start(b);
      b.check('the easiest level by default: 2 instruments, 4 steps', (await b.ev(`document.querySelectorAll('#game-band .bnd-char').length`)) === 2 && (await b.ev(`document.querySelectorAll('#game-band .bnd-cell').length`)) === 8);
      b.check('a hand shows where to tap', await b.until(`!!document.querySelector('.hand')`, 3000) >= 0);
      await tapCell(b, 0, 0);
      b.check('a tap fills a pot', await isOn(b, 0, 0));
      b.check('the play button invites her once a pot is full', await b.ev(`document.querySelector('#game-band .bnd-play').classList.contains('invite')`));
      await tapCell(b, 0, 0);
      b.check('a second tap empties it', !(await isOn(b, 0, 0)));
      const a = await b.at(cellSel(1, 0)), z = await b.at(cellSel(1, 3));
      await b.swipe([[a.x, a.y], [z.x, z.y]], 10);
      b.check('a finger sliding along a row fills every pot it passes', (await full(b)) === '1:0,1:1,1:2,1:3', await full(b));
      await b.swipe([[z.x, z.y], [a.x, a.y]], 10);
      b.check('sliding from a full pot empties the ones it passes', (await full(b)) === '', await full(b));
      for (const [i, k] of [[0, 0], [0, 2], [1, 0], [1, 1], [1, 3]]) await tapCell(b, i, k);
      await tapSel(b, '#game-band .bnd-play');
      b.check('play: the music starts', await b.ev(`${STAGE}.classList.contains('playing')`));
      const seen = (await sweep(b, 2600)).filter((k) => k >= 0);
      b.check('the playhead sweeps the steps in order, round and round', inTurn(seen, 4, 5), seen.join(''));
      const sang = await b.ev(`new Promise((r) => { const seen = new Set(); const o = new MutationObserver(() => document.querySelectorAll('#game-band .bnd-char.sing').forEach((c) => seen.add(c.dataset.row))); o.observe(${STAGE}, { subtree: true, attributes: true, attributeFilter: ['class'] }); setTimeout(() => { o.disconnect(); r([...seen].sort().join()); }, 1800); })`);
      b.check('the characters sing on their beats', sang === 'chimes,drum', sang);
      await tapSel(b, '#game-band .bnd-play');
      b.check('stop: the music stops and the playhead goes', await b.until(`!${STAGE}.classList.contains('playing') && !document.querySelector('#game-band .bnd-lamp.on')`, 1000) >= 0);
      const kept = await full(b);
      await b.reload();
      await b.until(`document.querySelectorAll('#game-band .bnd-cell').length === 8`, 5000);
      b.check('her loop is kept after a reload', (await full(b)) === kept && kept === '0:0,0:2,1:0,1:1,1:3', `${kept} then ${await full(b)}`);
      // emptying them all takes two taps on the bin
      await tapSel(b, '#game-band .bnd-clear');
      const armed = await b.ev(`document.querySelector('#game-band .bnd-clear').classList.contains('armed')`);
      b.check('one tap on the bin only asks', armed && (await full(b)) === kept);
      await tapSel(b, '#game-band .bnd-clear');
      b.check('a second tap empties every pot', (await full(b)) === '');
    },
  },
  'band-cards': {
    about: 'Paint Pot Band, top level: copy a song card (a pot not on it stays empty), copy an echo by watching the band, and finish a round of five',
    quick: true,
    async run(b) {
      await start(b);
      for (const n of [4, 5]) {
        await tapSel(b, `#game-band .size[data-n="${n}"]`);
        await b.frames(2);
        b.check(`level ${n}: ${n} instruments by 8 steps`, (await b.ev(`document.querySelectorAll('#game-band .bnd-char').length`)) === n && (await b.ev(`document.querySelectorAll('#game-band .bnd-cell').length`)) === n * 8);
      }
      b.check('the song card shows on the top level', await b.ev(`!document.querySelector('#game-band .bnd-card').hidden && !document.querySelector('#game-band .bnd-card').classList.contains('echo')`));
      const want = await b.ev(CARD);
      b.check('the card asks for some pots', want.length >= 3, JSON.stringify(want));
      let off = null;
      for (let i = 0; i < 5 && !off; i++) for (let k = 0; k < 8 && !off; k++) if (!want.some(([r, s]) => r === i && s === k)) off = [i, k];
      await tapCell(b, ...off);
      b.check('a pot that is not on the card stays empty', !(await isOn(b, ...off)), off.join());
      for (const [i, k] of want.slice(0, -1)) await tapCell(b, i, k);
      b.check('pots on the card fill', (await full(b)).split(',').length === want.length - 1);
      await tapCell(b, ...want.at(-1));
      b.check('the last pot wins the card: a star', await b.until(`document.querySelector('#game-band .bnd-card').classList.contains('won') && document.querySelectorAll('#game-band .bnd-star.on').length === 1`, 2000) >= 0);
      b.check('the band plays her song', await b.until(`${STAGE}.classList.contains('playing')`, 3000) >= 0);
      const next = await b.until(`!${STAGE}.classList.contains('playing') && !document.querySelector('#game-band .bnd-card').classList.contains('won') && !document.querySelector('#game-band .bnd-cell.on')`, 12000) >= 0;
      b.check('then the next card, with the pots emptied', next && (await b.ev(CARD)).length > 0);
      await b.reload();
      await b.until(`document.querySelectorAll('#game-band .bnd-cell').length === 40`, 5000);
      b.check('the round is kept after a reload: still on the second card', (await stars(b)) === 1 && (await b.ev(`document.querySelector('#game-band .size[aria-checked="true"]').dataset.n`)) === '5');
      // an echo card: the band plays it, she copies what lit up
      await start(b, '#band', { level: 5, cards: { picks: PICKS, k: 2, grid: null } });
      b.check('an echo card hides its song', await b.ev(`document.querySelector('#game-band .bnd-card').classList.contains('echo') && !document.querySelector('#game-band .bnd-card svg circle')`));
      await b.until(`${STAGE}.classList.contains('playing')`, 4000);
      await b.until(`!${STAGE}.classList.contains('playing')`, 10000);
      const heard = await b.ev(`[...window.__glow]`);
      b.check('the band plays the echo, its pots glowing in turn', heard.length >= 2, heard.join());
      // copy it wrong first: as many pots, but not the same
      const pots = heard.map((x) => x.split(':').map(Number));
      const fake = pots.map(([i, k]) => [i, (k + 1) % 8]).filter(([i, k]) => !heard.includes(i + ':' + k));
      for (const [i, k] of fake.slice(0, pots.length)) await tapCell(b, i, k);
      const replay = fake.length >= pots.length && await b.until(`!document.querySelector('#game-band .bnd-cell.on') && ${STAGE}.classList.contains('playing')`, 4000) >= 0;
      b.check('a wrong copy empties the wrong pots and the band plays it again', replay || fake.length < pots.length, `${fake.length} wrong pots`);
      await b.until(`!${STAGE}.classList.contains('playing')`, 10000);
      for (const [i, k] of pots) await tapCell(b, i, k);
      b.check('copying the echo wins it', await b.until(`document.querySelector('#game-band .bnd-card').classList.contains('won') && document.querySelectorAll('#game-band .bnd-star.on').length === 3`, 3000) >= 0);
      // the last card finishes the round
      await start(b, '#band', { level: 5, cards: { picks: PICKS, k: 3, grid: null } });
      for (const [i, k] of await b.ev(CARD)) await tapCell(b, i, k);
      await b.until(`document.querySelector('#game-band .bnd-card').classList.contains('echo')`, 15000);
      await b.until(`${STAGE}.classList.contains('playing')`, 5000);
      await b.until(`!${STAGE}.classList.contains('playing')`, 10000);
      for (const [i, k] of (await b.ev(`[...window.__glow]`)).map((x) => x.split(':').map(Number))) await tapCell(b, i, k);
      const done = await b.until(`!document.querySelector('#game-band .done').hidden`, 12000) >= 0;
      b.check('five cards: the round ends with the well-done row and confetti', done && (await stars(b)) === 5);
      b.check('a finished round is not kept', (await b.ev(`localStorage.getItem('${KEY}cards')`)) === 'null');
      await tapSel(b, '#game-band .done .btn.primary');
      b.check('more songs: a new round from the first card', await b.until(`document.querySelector('#game-band .done').hidden && document.querySelectorAll('#game-band .bnd-star.on').length === 0 && !document.querySelector('#game-band .bnd-card').classList.contains('echo')`, 3000) >= 0);
    },
  },
  'band-robust': {
    about: 'Paint Pot Band: notes land on the beat, leaving stops every sound, coming back keeps the loop; turning the iPad; two fingers; broken saves',
    quick: true,
    async run(b) {
      await start(b, '#band', { level: 4, 'loop-4': [[true, false, false, true, false, true, false, false], [false, false, true, false, false, false, true, false], [true, false, false, false, true, false, true, false], [true, false, true, false, true, false, true, true]] });
      const loop = await full(b);
      // the sound on (Chrome itself stays muted), then play: when do the drum's notes start, on the sound clock?
      await tapSel(b, '#game-band .sound');
      // (a crowded machine can stop the page for longer than the notes are planned ahead, so a late one gets two more tries)
      let st;
      for (let k = 0; k < 3; k++) {
        await b.ev('window.__starts = []');
        await tapSel(b, '#game-band .bnd-play');
        await sleep(2600);
        st = await b.ev('window.__starts');
        if (k === 2 || st.every((s) => s.when >= s.now - 0.001)) break;
        await tapSel(b, '#game-band .bnd-play');
        await b.until(`!${STAGE}.classList.contains('playing')`, 3000);
        await sleep(400);
      }
      const drum = st.filter((s) => s.osc === 170).map((s) => s.when);
      const gaps = drum.slice(1).map((t, i) => t - drum[i]);
      const beat = 0.28, offBeat = gaps.map((g) => Math.abs(g / beat - Math.round(g / beat)) * beat);
      b.check('the drum notes are scheduled ahead, exactly on the beat', drum.length >= 6 && Math.max(...offBeat) < 0.002 && st.every((s) => s.when >= s.now - 0.001), `${drum.length} drum notes, gaps ${gaps.map((g) => g.toFixed(3)).join(' ')}`);
      // leave while it plays
      const left = await b.ev(`(() => { const t = performance.now(); location.hash = ''; return t; })()`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await sleep(1500);
      const after = (await b.ev('window.__starts')).filter((s) => s.wall > left);
      const fades = (await b.ev('window.__fades')).filter((t) => t >= left);
      b.check('leaving stops the music: nothing new starts after', after.length === 0, `${after.length} sounds started after leaving`);
      b.check("and the notes already on their way are faded out with the band's own volume", fades.length >= 2, `${fades.length} fades`);
      b.check('the lamps and the playhead stop', !(await b.ev(`!!document.querySelector('#game-band .bnd-lamp.on') || document.querySelector('#game-band .play-stage').classList.contains('playing')`)));
      await b.ev(`location.hash = 'band'`);
      await b.until(`!document.getElementById('game-band').hidden`, 3000);
      b.check('coming back, her loop is still there, waiting for play', (await full(b)) === loop && !(await b.ev(`${STAGE}.classList.contains('playing')`)));
      await tapSel(b, '#game-band .sound');
      // turning the iPad while it plays
      await tapSel(b, '#game-band .bnd-play');
      await b.rotate();
      await b.frames(4);
      await sleep(200);
      // (a crowded machine lays it out later than that)
      const inside = await b.until(INSIDE, 3000) >= 0, on = await b.ev(`${STAGE}.classList.contains('playing')`);
      b.check('turned sideways while playing: all inside the play area, still playing', inside && on, `inside ${inside}, playing ${on}`);
      const seen = (await sweep(b, 2600)).filter((k) => k >= 0);
      b.check('the playhead keeps time after turning', inTurn(seen, 8, 9), seen.join(''));
      await b.rotate();
      await b.frames(4);
      b.check('turned back upright: all inside', await b.until(INSIDE, 3000) >= 0);
      await tapSel(b, '#game-band .bnd-play');
      // two fingers on two empty pots at once, then a finger whose lift is lost
      const p = await b.at(cellSel(0, 1)), q = await b.at(cellSel(1, 1));
      await b.fingers('touchStart', [[p.x, p.y, 1]]);
      await b.fingers('touchStart', [[p.x, p.y, 1], [q.x, q.y, 2]]);
      await b.fingers('touchEnd');
      b.check('two fingers fill two pots', (await isOn(b, 0, 1)) && (await isOn(b, 1, 1)));
      const r = await b.at(cellSel(2, 1)), s2 = await b.at(cellSel(2, 2));
      await b.ev(`__pe('pointerdown', 51, ${r.x}, ${r.y}, true, ${STAGE})`);
      await b.ev(`__pe('pointerdown', 52, ${s2.x}, ${s2.y}, true, ${STAGE}); __pe('pointerup', 52, ${s2.x}, ${s2.y}, true, ${STAGE})`);
      await b.ev(`__pe('pointermove', 51, ${s2.x + 5}, ${s2.y}, true, ${STAGE})`);
      b.check('a lost lift is forgotten when a new finger comes: its slide paints nothing more', (await isOn(b, 2, 1)) && (await isOn(b, 2, 2)) && !(await isOn(b, 2, 3)));
      // broken saves
      const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '[[true]]', '[[1,0,1,0],[0,1,0,1]]', '{"picks":[["card",0,9]],"k":0}', '{"picks":"x","k":-1,"grid":[[true]]}'];
      const bad = [];
      for (const [i, v] of BROKEN.entries()) {
        for (const lvl of [2, 4, 5]) {
          await b.ev(`localStorage.clear(); ['level', 'loop-2', 'loop-4', 'cards'].forEach((k) => localStorage.setItem('${KEY}' + k, ${JSON.stringify(v)})); ${i % 2 ? '' : `localStorage.setItem('${KEY}level', '${lvl}');`}`);
          await b.open(`?broken=${i}-${lvl}#band`);
          const ok = await b.until(`document.querySelectorAll('#game-band .bnd-cell').length >= 8 && !document.querySelector('#game-band .bnd-cell.on')`, 4000) >= 0;
          const errs = b.takeErrors();
          if (!ok || errs.length) bad.push(`${v} ${errs[0] || ''}`);
          if (i % 2) break;
        }
      }
      b.check(`broken saves (${BROKEN.length} kinds) start with empty pots`, !bad.length, bad.join('  '));
    },
  },
  'band-chaos': {
    about: 'Paint Pot Band: a seeded flurry of taps, slides, fingers, turns, levels, leaving and reloads; then it still plays (--seed n replays)',
    quick: true,
    async run(b) {
      await start(b);
      const { seed, log } = await chaos(b, 'band', '#game-band .bnd-cell, #game-band .bnd-play, #game-band .bnd-card, #game-band .bnd-clear, #game-band .done .btn', 160, 40);
      b.check(`${log.length} wild moves without an error (seed ${seed}; replay with: node tools/test.mjs ${b.name} --seed ${seed})`, !b.errors.length, log.slice(-8).join(', '));
      await b.ev(`location.hash = 'band'`);
      const one = await b.until(`[...document.querySelectorAll('.screen')].filter((x) => !x.hidden).map((x) => x.id).join() === 'game-band'`, 5000) >= 0;
      await b.settle(PLACES);   // the last move may have been a turn
      b.check('then only the band is showing, laid out inside its play area', one && await b.ev(INSIDE));
      // a card's song or an echo ends by itself; her own loop plays until she stops it
      if (await b.until(`!${STAGE}.classList.contains('playing')`, 6000) < 0) await tapSel(b, '#game-band .bnd-play');
      await b.until(`!${STAGE}.classList.contains('playing')`, 6000);
      await sleep(400);
      // on a crowded machine a tap can last so long that it counts as a long press, which clicks nothing: only then, again
      const press = async (cond) => {
        for (let k = 0; ; k++) {
          const t = Date.now();
          await tapSel(b, '#game-band .bnd-play');
          const slow = Date.now() - t > 300;
          if (await b.until(cond, 2000) >= 0) return true;
          if (!slow || k > 3) return false;
        }
      };
      const playing = await press(`${STAGE}.classList.contains('playing') && !!document.querySelector('#game-band .bnd-lamp.on')`);
      const stopped = await press(`!${STAGE}.classList.contains('playing')`);
      b.check('and the play button still plays and stops it', playing && stopped, `played ${playing}, stopped ${stopped}`);
    },
  },
  'band-comes-back': {
    about: 'Put away while the band plays a card she made, the next card is there when she comes back; the last card\'s sticker is hers at once; after a finished round, another level and back is a new round',
    quick: true,
    async run(b) {
      const grid = (on) => Array.from({ length: 5 }, (_, i) => Array.from({ length: 8 }, (_, k) => on.some(([r, s]) => r === i && s === k)));
      const PLAYING = `${STAGE}.classList.contains('playing')`, DONE = `!document.querySelector('#game-band .done').hidden`;
      const sticks = () => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'band').length`);
      await start(b, '#band', { level: 5, cards: { picks: PICKS, k: 0, grid: grid([[4, 0], [4, 4], [2, 2]]) } });
      await tapCell(b, 2, 6);
      await b.until(PLAYING, 5000);
      await sleep(300);
      await b.ev(`dispatchEvent(new Event('pagehide'))`);
      await sleep(300);
      await b.ev(`dispatchEvent(new Event('pageshow'))`);
      const next = await b.until(`!document.querySelector('#game-band .bnd-card').classList.contains('won') && !document.querySelector('#game-band .bnd-cell.on')`, 3000);
      const want = await b.ev(CARD);
      for (const [i, k] of want) await tapCell(b, i, k);
      b.check('put away while her card plays, the next card is there when she comes back, and can be made', next >= 0 && want.length > 0 && await b.until(`document.querySelector('#game-band .bnd-card').classList.contains('won')`, 2000) >= 0 && await stars(b) === 2, `${want.length} pots, ${await stars(b)} stars`);
      // the last card, a rhythm to listen to first
      await start(b, '#band', { level: 5, cards: { picks: PICKS, k: 4, grid: grid([[0, 2], [0, 6], [4, 0]]) } });
      await b.until(PLAYING, 4000);
      await b.until(`!${PLAYING}`, 12000);
      await tapCell(b, 4, 4);
      await b.until(`document.querySelector('#game-band .bnd-card').classList.contains('won')`, 2000);
      const early = await sticks(), row = await b.ev(DONE);
      await b.until(DONE, 20000);
      await b.frames(3);
      b.check('the last card earns the sticker at once, not only after its song, and only one', early === 1 && !row && await sticks() === 1, `${early}, then ${await sticks()}`);
      await tapSel(b, '#game-band .size[data-n="4"]');
      await sleep(300);
      await tapSel(b, '#game-band .size[data-n="5"]');
      await sleep(900);
      const card = await b.ev(CARD);
      for (const [i, k] of card) await tapCell(b, i, k);
      await b.frames(3);
      b.check('after a finished round, another level and back, the new card\'s pots fill', card.length > 0 && (await full(b)).split(',').filter(Boolean).length === card.length, `${card.length} on the card, full: ${await full(b)}`);
    },
  },
};
