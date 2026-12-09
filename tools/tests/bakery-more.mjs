// Paint Pot Bakery (games/bakery.js), the second round: sponge flavours, the new customers and toppings, the icing pen,
// birthdays, and cupcakes and cookies. The helpers are bakery.mjs's.
import { SCREEN, data, json, KEY, sleep, READY, press, tab, makeCake } from './bakery.mjs';

// Saved state put in before the bakery opens: leave it first (it saves as it closes), then write each key.
async function put(b, keys) {
  await b.ev(`location.hash = ''`);
  await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
  await b.ev(`localStorage.clear(); ${Object.entries(keys).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
}
const order = (who, o, level = 4, extra = {}) => ({ level, served: 0, queue: [{ who, order: o }], ...extra });
const plain = { shape: 'round', tiers: 1, sponge: 0, frost: -1, tops: {}, need: [] };
// The customer at the counter: who, and whether their canvas has been painted.
const atCounter = (b) => b.ev(`(() => { const w = [...document.querySelectorAll('#game-bakery .bk-who')].find((e) => !e.hidden && !e.classList.contains('second')), c = w && w.querySelector('canvas');
  return w ? { who: w.dataset.who, painted: !!c && c.width > 0 && c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3] > 0 } : null; })()`);
const tops = `[...document.querySelectorAll('#game-bakery .bk-opt[data-top]')].map((e) => e.dataset.top)`;
// The cake's top layer on the screen: its middle, and half its width and height.
const TOP = `(() => { const c = document.querySelectorAll('#game-bakery canvas.bk-layer')[1], s = document.querySelector('#game-bakery .play-stage').getBoundingClientRect(), t = JSON.parse(c.dataset.top); return [t[0] + s.left, t[1] + s.top, t[2], t[3]]; })()`;
// A wave across the top, from fx to tx (in half widths from its middle), by finger.
async function wave(b, fx = -0.6, tx = 0.5) {
  const [cx, cy, hw, hh] = await b.ev(TOP), pts = [];
  for (let i = 0; i <= 10; i++) pts.push([cx + hw * (fx + ((tx - fx) * i) / 10), cy + hh * 0.35 * Math.sin(i)]);
  await b.swipe(pts, 3);
}
const pens = async (b) => { const c = await json(b, 'cake'); return [c.pen, c.penPts]; };

export default {
  'bakery-flavours': {
    about: 'Bakery: sponge flavours a customer asks for by colour (the wrong one gets "not yet"), the princess, unicorn and dragon at the counter, the four toppings above the crown coming out of the jar, and saves from before',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?a#');
      // level 5: the unicorn wants a strawberry sponge, iced in chocolate, with two cherries
      const want = { ...plain, sponge: 2, frost: 1, tops: { cherry: 2 }, need: ['frost', 'tops', 'sponge'] };
      await put(b, { level: 5, mode: 'orders', coins: 0, orders: order('unicorn', want, 5) });
      await b.open('?b#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      const uni = await atCounter(b);
      await makeCake(b, { ...want, sponge: 0 });
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const vanilla = { phase: await data(b, 'phase'), cake: await json(b, 'cake') };
      await tab(b, 'sponge');
      await press(b, '#game-bakery .bk-opt[data-opt="2"]');
      const berry = await json(b, 'cake');
      await press(b, '#game-bakery .bk-oven');
      const baking = await b.until(`${SCREEN}.dataset.phase === 'baking'`, 2000) >= 0;
      const served = await b.until(`+${SCREEN}.dataset.served === 1`, 12000) >= 0;
      b.check('the unicorn comes to the counter, a vanilla sponge gets "not yet", and the strawberry one it asked for is baked and served',
        uni?.who === 'unicorn' && uni.painted && vanilla.phase === 'build' && !vanilla.cake.baked && vanilla.cake.sponge === 0 && berry.sponge === 2 && baking && served,
        JSON.stringify({ uni, vanilla, berry, baking, served }));
      // the princess and the dragon come too
      const seen = [];
      for (const who of ['princess', 'dragon']) {
        await put(b, { level: 4, mode: 'orders', orders: order(who, { ...plain, frost: 2, need: ['frost'] }) });
        await b.open(`?${who}#bakery`);
        await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
        seen.push(await atCounter(b));
      }
      b.check('the princess and the dragon come to the counter, drawn', seen.every((s, i) => s && s.who === ['princess', 'dragon'][i] && s.painted), JSON.stringify(seen));
      // a new customer turns up in new rounds too
      const whos = new Set();
      for (let i = 0; i < 12 && ![...whos].some((w) => ['princess', 'unicorn', 'dragon'].includes(w)); i++) {
        await press(b, `#game-bakery .game-tools .size[data-n="${[5, 4][i % 2]}"]`);
        await b.until(`${READY} && ${SCREEN}.dataset.level === '${[5, 4][i % 2]}'`, 4000);
        whos.add((await atCounter(b))?.who);
      }
      b.check('a princess, a unicorn or a dragon walks in among the animals in new rounds', [...whos].some((w) => ['princess', 'unicorn', 'dragon'].includes(w)), [...whos].join(', '));
      // 45 coins: the gummy bear comes out of the jar with the 46th
      await put(b, { level: 4, mode: 'orders', coins: 45, orders: order('bear', { ...plain, tops: { cherry: 1 }, need: ['tops'] }) });
      await b.open('?coins#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      await tab(b, 'tops');
      const before = await b.ev(tops);
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      await press(b, '#game-bakery .bk-oven');
      await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000);
      await tab(b, 'tops');
      const after = await b.ev(tops), fresh = await b.ev(`!!document.querySelector('#game-bakery .bk-opt.new[data-top="gummy"]')`);
      await put(b, { coins: 100, mode: 'free' });
      await b.open('?rich#bakery');
      await b.until(READY, 8000);
      await tab(b, 'tops');
      const all = await b.ev(tops);
      b.check('the gummy bear comes out with the 46th coin, and with 100 coins the rainbow, the unicorn horn and the butterfly are there too',
        !before.includes('gummy') && after.includes('gummy') && fresh && !after.includes('rainbow') && ['gummy', 'rainbow', 'horn', 'butterfly'].every((k) => all.includes(k)) && all.length === 12,
        JSON.stringify({ before, after, fresh, all }));
      // a cake saved before flavours: vanilla
      await put(b, { mode: 'free', 'cake-free': { shape: 'heart', tiers: 2, frost: 3, tops: [{ k: 'star', u: 0, v: -0.3 }], baked: false } });
      await b.open('?old#bakery');
      await b.until(READY, 8000);
      const old = await json(b, 'cake');
      b.check('a cake saved before there were flavours comes back as it was, in vanilla', old.shape === 'heart' && old.tiers === 2 && old.frost === 3 && old.sponge === 0 && old.tops.star === 1, JSON.stringify(old));
    },
  },
  'bakery-pen': {
    about: 'Bakery: the icing pen draws on the top of the cake by finger, only there; the rubber takes the last line off; the lines are kept through a reload, a turn of the iPad mid-line and leaving mid-line, and on the shelf; a cake full of lines takes no more, and junk lines are dropped',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?a#');
      await put(b, { mode: 'free', 'cake-free': { shape: 'square', tiers: 2, sponge: 0, frost: 0, tops: [], baked: false } });
      await b.open('?b#bakery');
      await b.until(READY, 8000);
      await tab(b, 'pen');
      await wave(b);
      const one = await pens(b);
      await press(b, '#game-bakery .bk-opt[data-ink="4"]');
      await wave(b, -0.3, 0.7);
      const two = await pens(b);
      // a line started beside the cake draws nothing
      const [cx, cy, hw] = await b.ev(TOP);
      await b.swipe([[cx - hw * 2.2, cy], [cx - hw * 1.6, cy + 20], [cx - hw * 1.3, cy]], 4);
      const beside = await pens(b);
      await press(b, '#game-bakery .bk-opt[data-opt="undo"]');
      const undone = await pens(b);
      b.check('the pen draws a line on the top by finger, a second in another colour, none from beside the cake, and the rubber takes the last one off',
        one[0] === 1 && one[1] >= 5 && two[0] === 2 && beside[0] === 2 && undone[0] === 1 && undone[1] === one[1], JSON.stringify({ one, two, beside, undone }));
      await b.reload();
      await b.until(READY, 8000);
      const back = await pens(b);
      b.check('the line is still on the cake after a reload', back[0] === 1 && back[1] === one[1], JSON.stringify(back));
      // turned mid-line: the line goes on, and is kept
      await tab(b, 'pen');
      const [x0, y0, w0, h0] = await b.ev(TOP);
      await b.fingers('touchStart', [[x0 - w0 * 0.5, y0]]);
      for (let i = 1; i <= 4; i++) await b.fingers('touchMove', [[x0 - w0 * 0.5 + i * w0 * 0.08, y0 + (i % 2 ? h0 * 0.2 : 0)]]);
      await b.rotate();
      await b.frames(3);
      const [x1, y1, w1] = await b.ev(TOP);
      for (let i = 1; i <= 4; i++) await b.fingers('touchMove', [[x1 + i * w1 * 0.08, y1]]);
      await b.frames(1);
      await b.fingers('touchEnd');
      const turned = await pens(b);
      // left mid-line: what was drawn stays, and nothing sticks to her finger
      const [x2, y2, w2] = await b.ev(TOP);
      await b.ev(`(() => { const st = document.querySelector('#game-bakery .play-stage'); __pe('pointerdown', 901, ${x2 - w2 * 0.3}, ${y2}, true, st); __pe('pointermove', 901, ${x2}, ${y2 + 5}, true, st); __pe('pointermove', 901, ${x2 + w2 * 0.3}, ${y2}, true, st); })()`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'bakery'`);
      await b.until(READY, 5000);
      const left = await pens(b);
      await tab(b, 'tops');
      await press(b, '#game-bakery .bk-opt[data-top="star"]');
      const starred = (await json(b, 'cake')).tops.star === 1;
      b.check('turned mid-line, the line goes on and is kept; left mid-line, what was drawn stays and the tray still answers',
        turned[0] === 2 && turned[1] > back[1] + 4 && left[0] === 3 && starred && !b.errors.length, JSON.stringify({ turned, left, starred }));
      // baked, it goes on the shelf with its lines
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'shown'`, 12000);
      const shelf = await b.ev(`JSON.parse(localStorage.getItem('${KEY('past')}'))[0].pen.length`);
      b.check('baked, the cake goes on the shelf with its lines', shelf === 3, String(shelf));
      // full of lines: no more; and junk lines dropped
      const full = Array.from({ length: 40 }, (_, i) => ({ c: i % 6, p: Array.from({ length: 60 }, (_, k) => (k % 2 ? (i % 9) * 8 - 32 : k * 1.5 - 40 | 0)) }));
      const junk = [{ c: 99, p: [0, 0, 10, 10] }, { c: 1, p: ['a', 2] }, { c: 1, p: [500, 0, 1, 1] }, null, 'x', { c: 2, p: [1] }, { c: 3, p: [-20, 5, 20, 5] }];
      await put(b, { mode: 'free', 'cake-free': { shape: 'round', tiers: 1, frost: 1, tops: [], baked: false, pen: full }, 'cake-orders': { shape: 'round', tiers: 1, frost: 1, tops: [], pen: junk }, orders: order('bear', { ...plain, frost: 2, need: ['frost'] }) });
      await b.open('?full#bakery');
      await b.until(READY, 8000);
      const capped = await pens(b);
      await tab(b, 'pen');
      await wave(b);
      const more = await pens(b);
      await press(b, '#game-bakery .game-tools .size[data-n="1"]');
      await b.until(`${READY} && ${SCREEN}.dataset.mode === 'orders'`, 5000);
      const kept = await pens(b);
      b.check('a cake saved with 40 lines keeps at most 24 and 480 points, takes no more, and junk lines are dropped (one good one kept)',
        capped[0] <= 24 && capped[1] <= 480 && capped[0] >= 15 && JSON.stringify(more) === JSON.stringify(capped) && kept[0] === 1 && kept[1] === 2, JSON.stringify({ capped, more, kept }));
    },
  },
};
