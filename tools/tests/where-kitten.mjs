// Where's the Kitten?, played with a finger on an iPad: the kitten dragged to the wrong place hops back, to the right
// one stays; a round at each level (in, on, under at 4; behind, in front, next to, between at 5); hiding it from the
// princess at 6+, where a place she can see sends it back and a hidden one counts; and the game surviving a reload,
// a visit elsewhere, a turn, leaving while the room is turned round, a lost touch and broken saved data.
import { fileURLToPath } from 'node:url';

const ST = '#game-where-kitten .play-stage';
const KEY = 'paintpots:v2:game:where-kitten:';
const SHOTS = new URL('../out/', import.meta.url);
const ready = (b) => b.until(`!document.getElementById('game-where-kitten').hidden && !!document.querySelector('${ST}').dataset.spots && document.querySelector('${ST} .wk-bg').width > 0`, 10000);
const data = (b, k) => b.ev(`document.querySelector('${ST}').dataset.${k}`);
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'where-kitten').length; } catch (e) { return -1; } })()`);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const doneShown = (b, ms = 6000) => b.until(`document.querySelector('${ST}').dataset.done === '1' && !document.querySelector('#game-where-kitten .done').hidden`, ms);
// Every place the kitten can go, as points on the screen.
const spots = (b) => b.ev(`(() => { const r = document.querySelector('${ST}').getBoundingClientRect(), o = {};
  document.querySelector('${ST}').dataset.spots.split(';').forEach((s) => { const [id, xy] = s.split('@'), [x, y] = xy.split(',').map(Number); o[id] = [r.left + x, r.top + y]; }); return o; })()`);
// Drag the kitten to place id.
async function drag(b, id) {
  const k = await b.at(`${ST} .wk-kit`), to = (await spots(b))[id];
  if (!k || !to) throw new Error(`can't drag the kitten to ${id}`);
  await b.swipe([[k.x, k.y], [(k.x + to[0]) / 2, Math.min(k.y, to[1]) - 40], to], 6);
}
// The task now: which places count.
const want = async (b) => (await data(b, 'want')).split(' ').filter(Boolean);
async function doTask(b) {
  const t = +(await data(b, 'task')), w = await want(b), at = await data(b, 'at');
  await drag(b, w.find((id) => id !== at) || w[0]);
  const ms = await b.until(`+document.querySelector('${ST}').dataset.task === ${t + 1}`, 4000);
  return ms >= 0;
}
async function tap(b, sel) {
  await b.settle(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; })()`, 1500);
  const p = await b.at(sel);
  if (!p) throw new Error('nothing to tap at ' + sel);
  await b.tap(p.x, p.y);
}
const level = (b, n) => tap(b, `#game-where-kitten .tools .size[data-n="${n}"]`);
// Hide the kitten at place id at 6+, and wait for the princess to look: 'hidden' or 'seen'.
async function hideAt(b, id) {
  await b.ev(`document.querySelector('${ST}').dataset.look = ''`);
  await drag(b, id);
  await b.until(`!!document.querySelector('${ST}').dataset.look`, 6000);
  const look = await data(b, 'look');
  await b.shot(fileURLToPath(new URL(`where-kitten-look-${look}.png`, SHOTS)));
  return look;
}
// The places of a box or basket at 6+: in front of each (hidden from the princess).
const hides = async (b) => Object.keys(await spots(b)).filter((id) => id.startsWith('front:'));

export default {
  'where-kitten': {
    about: "Where's the Kitten? opens at 4 with a see-through kitten where it goes; the wrong place sends it back, the right one counts, three make a round; at 5, behind, in front, next to and between; at 6+, a place the princess can see sends it back to try again, and hiding it counts",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.open('?kitten#where-kitten');
      await ready(b);
      b.check('the easiest level opens first, with the kitten on the window sill and a see-through kitten where it goes', await b.ev(`document.querySelector('#game-where-kitten .size[aria-checked="true"]').dataset.n === '4'`) &&
        (await data(b, 'at')) === 'sill' && await b.ev(`!document.querySelector('${ST} .wk-ghost').hidden && document.querySelector('${ST} .wk-card canvas').width > 0`));
      const w = await want(b), wrong = Object.keys(await spots(b)).find((id) => id !== 'sill' && !w.includes(id));
      await drag(b, wrong);
      const back = await b.until(`document.querySelector('${ST}').dataset.at === 'sill'`, 3000) >= 0;
      b.check(`dragged to the wrong place (${wrong}), the kitten hops back and the task stays`, back && (await data(b, 'task')) === '0');
      const s0 = await earned(b);
      let ok = true;
      const log = [];
      for (let k = 0; k < 3; k++) { const w0 = await data(b, 'want'), t0 = Date.now(), r = ok && await doTask(b); log.push(`${w0}: ${r} in ${Date.now() - t0} ms, now at ${await data(b, 'at')} task ${await data(b, 'task')}`); ok = r; }
      b.check('dragged to the right place three times, the round is done', ok && await doneShown(b) >= 0, log.join('; '));
      b.check('and earns a sticker', (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await tap(b, '#game-where-kitten .done .btn.primary');
      b.check('Play again starts a new round', await b.until(`document.querySelector('${ST}').dataset.task === '0' && document.querySelector('${ST}').dataset.done === ''`, 3000) >= 0);
      // age 5
      await level(b, 5);
      await b.until(`document.querySelector('${ST}').dataset.level === '5'`, 3000);
      await ready(b);
      const rels = [];
      ok = true;
      for (let k = 0; k < 3; k++) {
        rels.push(await data(b, 'rel'));
        if (k === 0) await b.shot(fileURLToPath(new URL('where-kitten-5.png', SHOTS)));
        ok = ok && await doTask(b);
      }
      b.check(`at 5, places like behind, in front, next to and between (${rels.join(', ')}), and no see-through kitten`, rels.some((r) => ['behind', 'front', 'next', 'between'].includes(r)) && ok && await doneShown(b) >= 0);
      // age 6+: hiding from the princess
      await level(b, 6);
      await b.until(`document.querySelector('${ST}').dataset.level === '6'`, 3000);
      await ready(b);
      b.check('at 6+, the princess stands at the back of the room', await b.ev(`!document.querySelector('${ST} .wk-pr').hidden`));
      await b.shot(fileURLToPath(new URL('where-kitten-6.png', SHOTS)));
      const seen = await hideAt(b, 'gap:0');
      await b.until(`document.querySelector('${ST}').dataset.at === 'sill'`, 6000);
      b.check('hidden next to a thing, the princess sees it from her side, and it goes back to try again', seen === 'seen' && (await data(b, 'task')) === '0');
      const [h1, h2] = await hides(b);
      const hid = await hideAt(b, h1);
      b.check('hidden in front of a box or basket (behind it, from her side), she can\'t see it, and it counts', hid === 'hidden' && await b.until(`document.querySelector('${ST}').dataset.task === '1'`, 6000) >= 0);
      await b.until(`document.querySelector('${ST}').dataset.at === 'sill'`, 4000);
      const again = await hideAt(b, h1);
      await b.until(`document.querySelector('${ST}').dataset.at === 'sill'`, 6000);
      b.check('hidden in the same place again, she knows it', again === 'seen' && (await data(b, 'task')) === '1');
      const s1 = await earned(b);
      const hid2 = await hideAt(b, h2);
      b.check('hidden somewhere else she can\'t see, the round is done', hid2 === 'hidden' && await doneShown(b, 9000) >= 0 && (await earned(b)) === s1 + 1);
      b.check('the chosen level is remembered', (await b.ev(`localStorage.getItem('${KEY}level')`)) === '6');
    },
  },
  'where-kitten-keeps': {
    about: "Where's the Kitten? keeps its round over a reload and a visit elsewhere, fits through a turn, finishes a look at the princess's side when she leaves mid-way, keeps the sticker, ignores a lost touch, and opens with broken saved data",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.open('?keeps#where-kitten');
      await ready(b);
      await doTask(b);
      const at = await data(b, 'at'), w = (await want(b)).join();
      await b.reload();
      await ready(b);
      b.check('after a reload, the same task, and the kitten where she left it', (await data(b, 'task')) === '1' && (await data(b, 'at')) === at && (await want(b)).join() === w);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'where-kitten'`);
      await ready(b);
      b.check('and after a visit to the games', (await data(b, 'task')) === '1' && (await data(b, 'at')) === at);
      // a lost touch on the kitten doesn't stop the next drag
      const k = await b.at(`${ST} .wk-kit`);
      await b.ev(`__pe('pointerdown', 4242, ${k.x}, ${k.y}, true, document.querySelector('${ST}'))`);
      b.check('after a lost touch, the kitten still goes where it is dragged', await doTask(b));
      // turned sideways
      await b.rotate();
      await b.settle(`document.querySelector('${ST} .wk-room').getBoundingClientRect().width`);
      const fits = async () => b.ev(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(), r = document.querySelector('${ST} .wk-room').getBoundingClientRect(), k = document.querySelector('${ST} .wk-kit').getBoundingClientRect();
        return { inside: r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1, kit: Math.round(Math.max(k.width, k.height)) }; })()`);
      let f = await fits();
      b.check('turned sideways, the room fits and the kitten is big enough for a finger', f.inside && f.kit >= 56, JSON.stringify(f));
      const s0 = await earned(b);
      await doTask(b);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await pause(1800);
      await b.ev(`location.hash = 'where-kitten'`);
      await ready(b);
      b.check('left mid-celebration: coming back, the round is done and one sticker earned', await doneShown(b, 3000) >= 0 && (await earned(b)) === s0 + 1, `${s0} -> ${await earned(b)}`);
      await b.reload();
      await ready(b);
      b.check('a finished round reloads finished, and earns nothing more', await doneShown(b, 3000) >= 0 && (await earned(b)) === s0 + 1);
      await b.rotate();
      // leaving while the room is turned round to the princess's side
      await level(b, 6);
      await b.until(`document.querySelector('${ST}').dataset.level === '6'`, 3000);
      await ready(b);
      const [h1] = await hides(b);
      await drag(b, h1);
      const landed = await data(b, 'at');
      await pause(1200);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'where-kitten'`);
      await ready(b);
      b.check('left while looking from the princess\'s side: the hide counts, and the room is back on our side', (await data(b, 'task')) === '1' && await b.ev(`document.querySelector('${ST} .wk-badge').hidden && !document.querySelector('${ST} .wk-card').hidden`), `dragged to ${h1}, landed at ${landed}; task ${await data(b, 'task')}`);
      const bad = [];
      for (const [wd, ht] of [[820, 1180], [1180, 820], [744, 1133], [1133, 744]]) {
        await b.device({ width: wd, height: ht });
        for (const n of [4, 5, 6]) {
          await level(b, n);
          await b.until(`document.querySelector('${ST}').dataset.level === '${n}'`, 3000);
          await b.settle(`document.querySelector('${ST} .wk-room').getBoundingClientRect().width`);
          f = await fits();
          if (!f.inside || f.kit < 56) bad.push(`${wd}x${ht} level ${n}: ${JSON.stringify(f)}`);
        }
      }
      await b.device({ width: 820, height: 1180 });
      b.check('every level fits upright and sideways, on an iPad Air and mini, with the kitten 56 px or more', !bad.length, bad.join('; '));
      const broken = ['{oops', '"x"', '42', 'null', '[null]', '{"level":4,"objs":["table","box"],"tasks":[]}', '{"level":4,"objs":["table","box","nope"],"tasks":[{"rel":"on","obj":"table","j":0}],"t":0,"at":"sill"}',
        '{"level":5,"objs":["table","box","bed"],"tasks":[{"rel":"between","obj":"table","obj2":"bed","j":0}],"t":0,"at":"gap:9"}', '{"level":6,"objs":["box","basket","chair"],"tasks":[{"rel":"hide"}],"t":7,"at":"sill"}'];
      const no = [];
      for (const v of broken) {
        await b.ev(`localStorage.clear(); ['level', 'round'].forEach((k) => localStorage.setItem('${KEY}' + k, ${JSON.stringify(v)}));`);
        await b.open(`?broken=${encodeURIComponent(v)}#where-kitten`);
        let ok = await ready(b) >= 0;
        for (const n of [4, 5, 6]) {
          if (!ok) break;
          await level(b, n);
          ok = await b.until(`document.querySelector('${ST}').dataset.level === '${n}' && document.querySelector('${ST} .wk-bg').width > 0`, 3000) >= 0;
        }
        const errs = b.takeErrors();
        if (!ok || errs.length) no.push(`${v}: ${errs[0] || 'did not open'}`);
      }
      b.check(`broken saved data (${broken.length} kinds) still opens every level`, !no.length, no.join('; '));
    },
  },
};
