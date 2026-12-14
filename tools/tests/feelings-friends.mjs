// Feelings Friends: rounds played by finger at every level (faces, then what helps), and the game surviving what an
// iPad does to it. Set FF_SHOTS to a folder to keep screenshots of each step.
import fs from 'node:fs';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'paintpots:v2:game:feelings-friends:';
// What's on the screen: the stage's marks, the buttons to pick from, the friends and their faces, the done row.
const STATE = `(() => {
  const g = document.getElementById('game-feelings-friends'), s = g.querySelector('.play-stage'), d = s.dataset;
  const at = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const picks = [...g.querySelectorAll('.ff-pick')].map((e) => ({ feel: e.dataset.feel, help: e.dataset.help, glow: e.classList.contains('glow'), ...at(e) }));
  const friends = [...g.querySelectorAll('.ff-friend')].map((e) => ({ kind: e.dataset.kind, feel: e.dataset.feel }));
  return { phase: d.phase, level: +d.level, scene: d.scene, i: +d.i, n: +d.n, turn: +d.turn, ok: (d.ok || '').split(',').filter(Boolean), faces: d.faces,
    picks, friends, done: !g.querySelector('.done').hidden, calm: !g.querySelector('.ff-calm').hidden };
})()`;
const state = (b) => b.ev(STATE);
// Her turn: faces or helps on the screen, nothing moving in.
async function ready(b, ms = 12000) {
  await b.until(`(() => { const s = ${STATE}; return s.done || ((s.phase === 'face' || s.phase === 'help') && s.picks.length > 0); })()`, ms);
  await b.until(`document.getElementById('game-feelings-friends').getAnimations({ subtree: true }).every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity)`, 3000);
  return state(b);
}
let shots = 0;
async function shot(b, name) {
  const dir = process.env.FF_SHOTS;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  await b.shot(path.join(dir, `${String(++shots).padStart(2, '0')}-${name}.png`));
}
async function openAt(b, level, tag, extra = '') {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}level', '${level}'); ${extra}`);
  await b.open(`?${tag}#feelings-friends`);
  await b.until(`!!document.querySelector('#game-feelings-friends .ff-friend')`, 10000);
  return ready(b);
}
const tapPick = (b, p) => b.tap(p.x, p.y);
// One step of play: the face that fits (or one that doesn't), or the first thing that helps. The state after.
async function step(b, wrong = false) {
  const s = await ready(b);
  if (s.phase === 'face') {
    const p = s.picks.find((q) => (wrong ? !s.ok.includes(q.feel) : q.feel === s.ok[0]));
    if (p) await tapPick(b, p);
  } else if (s.phase === 'help') await tapPick(b, s.picks[0]);
  await sleep(200);
  return state(b);
}
async function playOut(b, name = '') {
  for (let k = 0; k < 20; k++) {
    const s = await ready(b, 15000);
    if (s.done) return s;
    if (name && k < 4) await shot(b, `${name}-${k}-${s.phase}`);
    await step(b);
  }
  return state(b);
}
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'feelings-friends').length; } catch (e) { return -1; } })()`);
const inStage = `(() => { const s = document.querySelector('#game-feelings-friends .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('#game-feelings-friends .ff-scene, #game-feelings-friends .ff-pick, #game-feelings-friends .ff-calm-btn')].every((e) => {
    const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }) &&
    [...document.querySelectorAll('#game-feelings-friends .ff-pick')].every((e) => e.getBoundingClientRect().width >= 56); })()`;
const AWAY = `Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`;
const BACK = `delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`;

export default {
  'feelings-friends': {
    about: 'Feelings Friends at 4 by finger: a face that doesn\'t fit changes nothing and the one that does then glows; the right face, then any help, through a round to its sticker',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 4, 'four');
      await shot(b, 'four-start');
      b.check('at 4, one friend, a blank face, and two faces to pick: happy and sad', s.friends.length === 1 && s.friends[0].feel === 'blank' && s.picks.map((p) => p.feel).join() === 'happy,sad' && s.phase === 'face',
        JSON.stringify({ friends: s.friends, picks: s.picks.map((p) => p.feel) }));
      const scene = s.scene;
      s = await step(b, true);
      await sleep(300);
      s = await state(b);
      b.check('a face that doesn\'t fit: still her turn, nothing picked', s.phase === 'face' && s.faces === '-' && s.scene === scene, JSON.stringify(s));
      s = await step(b, true);
      await sleep(300);
      s = await state(b);
      b.check('after two that don\'t fit, the face that does glows', s.picks.some((p) => p.glow && s.ok.includes(p.feel)), JSON.stringify(s.picks));
      s = await step(b);
      b.check('the face that fits goes on the friend', s.friends[0].feel !== 'blank' && s.faces !== '-', JSON.stringify(s));
      s = await ready(b);
      await shot(b, 'four-help');
      b.check('then three pictures of what would help', s.phase === 'help' && s.picks.length === 3 && s.picks.every((p) => p.help), JSON.stringify(s.picks));
      s = await step(b);
      s = await ready(b, 15000);
      b.check('helping cheers the friend up, and the next scene comes', s.phase === 'face' && s.i === 1 && s.scene !== scene, JSON.stringify(s));
      s = await playOut(b, 'four');
      await sleep(800);
      await shot(b, 'four-done');
      b.check('three scenes and the round is done, with one sticker', s.done && s.n === 3 && await earned(b) === 1, `${JSON.stringify(s)} ${await earned(b)}`);
      // play again
      await b.ev(`document.querySelector('#game-feelings-friends .done .btn').click()`);
      s = await ready(b);
      b.check('play again gives a new round', !s.done && s.phase === 'face' && s.i === 0);
    },
  },
  'feelings-friends-levels': {
    about: 'Feelings Friends at 5 (four faces) and 6+ (two friends who wanted different things), whole rounds; the level buttons',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 5, 'five');
      await shot(b, 'five-start');
      b.check('at 5, four faces: happy, sad, angry and scared', s.picks.map((p) => p.feel).join() === 'happy,sad,angry,scared', JSON.stringify(s.picks));
      const seen = new Set();
      for (let k = 0; k < 20; k++) {
        s = await ready(b, 15000);
        if (s.done) break;
        if (s.phase === 'face') seen.add(s.ok[0]);
        if (k < 6) await shot(b, `five-${k}-${s.phase}`);
        await step(b);
      }
      b.check('a round at 5 has angry and scared friends in it, and ends', s.done && seen.has('angry') && seen.has('scared'), [...seen].join());
      s = await openAt(b, 6, 'six');
      await shot(b, 'six-start');
      b.check('at 6+, two friends, each thinking of what it wants; the first one\'s face first', s.friends.length === 2 && s.turn === 0 &&
        (await b.ev(`document.querySelectorAll('#game-feelings-friends .ff-bubble').length`)) === (s.scene === 'sneeze' ? 0 : 2), JSON.stringify(s));
      s = await step(b);
      s = await ready(b);
      b.check('then the second friend\'s face', s.phase === 'face' && s.turn === 1 && s.friends[0].feel !== 'blank', JSON.stringify(s));
      await shot(b, 'six-second');
      s = await playOut(b, 'six');
      b.check('two scenes of two friends, and the round is done', s.done && s.n === 2, JSON.stringify(s));
      // the level buttons
      const btn = await b.at('#game-feelings-friends .size[data-n="4"]');
      await b.tap(btn.x, btn.y);
      s = await ready(b);
      b.check('the first level button gives two faces again, and is remembered', s.picks.length === 2 && (await b.ev(`localStorage.getItem('${KEY}level')`)) === '4');
    },
  },
  'feelings-friends-sticker': {
    about: 'Feelings Friends: the iPad turned, or the game left, between the last help and the celebration, and the round still earns one sticker',
    quick: true,
    async run(b) {
      await b.ipad();
      const lastHelp = async (tag) => {
        await openAt(b, 4, tag);
        for (let k = 0; k < 20; k++) {
          const s = await ready(b, 15000);
          if (s.phase === 'help' && s.i === s.n - 1) { await tapPick(b, s.picks[0]); return true; }
          await step(b);
        }
        return false;
      };
      const did = await lastHelp('turn');
      await b.rotate();
      const done = await b.until(`(${STATE}).done`, 8000) >= 0;
      await sleep(1500);
      b.check('turned in the moment after the last help, the round earns its sticker, once', did && done && await earned(b) === 1, `${did} ${done} ${await earned(b)}`);
      await b.rotate();
      const did2 = await lastHelp('leave');
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'feelings-friends'`);
      const back = await b.until(`(${STATE}).done`, 5000) >= 0;
      await sleep(1200);
      b.check('left in that moment, the sticker is in her book, and coming back to the finished round earns no more', did2 && kept === 1 && back && await earned(b) === 1, `${did2} ${kept} ${back} ${await earned(b)}`);
    },
  },
  'feelings-friends-life': {
    about: 'Feelings Friends kept while away, after a reload and a turn; the calm corner; a hint; broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 6, 'life');
      // a quiet spell: a hand shows which face fits
      const hint = await b.until(`document.querySelector('.hand')?.getAnimations().length > 0`, 17000);
      b.check('after about 12 quiet seconds, a hand shows what to do', hint > 9000, `${hint} ms`);
      s = await step(b);
      s = await ready(b);
      const was = JSON.stringify({ scene: s.scene, i: s.i, faces: s.faces, kinds: s.friends.map((f) => f.kind), phase: s.phase });
      const same = (t) => JSON.stringify({ scene: t.scene, i: t.i, faces: t.faces, kinds: t.friends.map((f) => f.kind), phase: t.phase }) === was;
      // away to the games and back
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const quiet = await b.ev(`document.getElementById('game-feelings-friends').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length === 0`);
      await b.ev(`location.hash = 'feelings-friends'`);
      s = await ready(b);
      b.check('left halfway and opened again, the scene is as it was, and nothing moved while away', same(s) && quiet, `${was} → ${JSON.stringify(s)}`);
      await b.reload();
      await b.until(`!!document.querySelector('#game-feelings-friends .ff-friend')`, 10000);
      s = await ready(b);
      b.check('after a reload the scene is as it was', same(s), `${was} → ${JSON.stringify(s)}`);
      // turned mid-game
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      const fit = await b.ev(`${inStage} && document.documentElement.scrollWidth <= innerWidth`);
      await shot(b, 'life-sideways');
      s = await step(b);
      s = await ready(b);
      b.check('turned sideways, it all fits and play goes on', fit && s.phase === 'help', `fits ${fit}, ${JSON.stringify(s)}`);
      await b.rotate();
      await b.frames(3);
      b.check('turned back upright, it all fits again', await b.ev(inStage));
      // the calm corner
      let c = await b.at('#game-feelings-friends .ff-calm-btn');
      await b.tap(c.x, c.y);
      await sleep(2600);
      s = await state(b);
      const big = await b.ev(`document.querySelector('#game-feelings-friends .ff-big').getAnimations().some((a) => a.playState === 'running')`);
      await shot(b, 'life-calm');
      b.check('the calm corner opens, with a balloon slowly swelling and shrinking', s.calm && big);
      c = await b.at('#game-feelings-friends .ff-calm .btn');
      await b.tap(c.x, c.y);
      s = await state(b);
      b.check('and closes again, back to the same scene', !s.calm && s.phase === 'help' && s.i === 0);
      // the iPad put away with the calm corner open, and back
      await b.ev(AWAY);
      await b.ev(BACK);
      s = await step(b);
      s = await ready(b, 15000);
      b.check('after the iPad was put away and taken out, helping still moves on', s.i === 1 && s.phase === 'face', JSON.stringify(s));
      // broken saved data: the game still opens and plays
      const bad = [];
      for (const val of ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"level":4,"list":[{"s":"nope","kinds":["bunny"]}],"i":0,"phase":"face","faces":[null]}',
        '{"v":1,"level":4,"list":[{"s":"icecream","kinds":["bunny"]}],"i":3,"phase":"face","faces":[null]}',
        '{"v":1,"level":4,"list":[{"s":"icecream","kinds":["bunny"]}],"i":0,"phase":"help","faces":["happy"]}',
        '{"v":1,"level":4,"list":[{"s":"icecream","kinds":["dog"]}],"i":0,"phase":"done","faces":["sad"],"gift":"rocket"}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}round', ${JSON.stringify(val)}); localStorage.setItem('${KEY}level', '"x"'); localStorage.setItem('${KEY}last', '{"a":1}')`);
        await b.open(`?broken=${bad.length}#feelings-friends`);
        await b.until(`!!document.querySelector('#game-feelings-friends .ff-friend')`, 10000);
        s = await ready(b);
        const t = await step(b);
        if (!(s.phase === 'face' && s.picks.length === 2 && t.faces !== '-') || b.errors.length) bad.push(val + ' ' + (b.errors[0] || JSON.stringify(s)));
      }
      b.check('broken saved rounds and levels give a fresh round that plays', !bad.length, bad.join('; '));
    },
  },
};
