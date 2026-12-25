// Paint Pot Bakery (games/bakery.js), the second round: sponge flavours, the new customers and toppings, the icing pen,
// birthdays, and cupcakes and cookies. The helpers are bakery.mjs's.
import { SCREEN, data, json, KEY, sleep, READY, FLAMES, press, tab, makeCake, serveOne } from './bakery.mjs';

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
const lit = async (b) => (await b.ev(FLAMES)).filter((f) => f[2]).length;
// A finger on the first flame still burning; how many burn then.
async function blowOne(b) {
  const f = (await b.ev(FLAMES)).find((x) => x[2]);
  if (f) await b.tap(f[0], f[1]);
  await b.frames(2);
  return lit(b);
}
async function blowAll(b) { for (let i = 0; i < 12 && await lit(b); i++) await blowOne(b); }
// Cupcakes and cookies on the counter, on the screen, in the order they fill; the tray's tabs showing; and a mouse drag.
const ITEMS = `(() => { const c = document.querySelectorAll('#game-bakery canvas.bk-layer')[1], s = document.querySelector('#game-bakery .play-stage').getBoundingClientRect();
  return JSON.parse(c.dataset.items || '[]').map(([x, y]) => [x + s.left, y + s.top]); })()`;
const TABS = `[...document.querySelectorAll('#game-bakery .bk-tab')].filter((e) => !e.hidden).map((e) => e.dataset.tab || 'bell')`;
async function mouseDrag(b, pts) {
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pts[0][0], y: pts[0][1], button: 'left', buttons: 1, clickCount: 1 });
  for (const [x, y] of pts.slice(1)) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
  const [x, y] = pts[pts.length - 1];
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
}
// A choice in the tray pulled up and dropped at [x, y].
async function pull(b, sel, [x, y]) { const o = await b.at(sel); await mouseDrag(b, [[o.x, o.y], [o.x, o.y - 30], [(o.x + x) / 2, (o.y + y) / 2], [x, y]]); }
const items = async (b) => (await json(b, 'cake')).items.map((it) => `${it.b}/${it.f}/${it.t || '-'}`).join(' ');
// How many stickers in her book came from the Bakery.
const stickers = (b) => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'bakery').length`);
const ready = (b) => b.until(`${SCREEN}.dataset.phase === 'party' && ${SCREEN}.dataset.blow === '1'`, 12000);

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
      // the next customer may want cupcakes or cookies, whose toppings come after the oven: free mode's cake then
      if (!(await b.ev(`!!document.querySelector('#game-bakery .bk-tab[data-tab="tops"]:not([hidden])')`))) {
        await press(b, '#game-bakery .game-tools .size[data-n="0"]');
        await b.until(`${READY} && ${SCREEN}.dataset.kind === 'cake'`, 4000);
      }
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
  'bakery-birthday': {
    about: 'Bakery: a birthday customer wears a party hat and shows their age; one candle short gets "not yet" (at level 4 too); out of the oven the candles light, friends gather and the tune plays, then each flame is blown out by finger and they pay; left, reloaded or turned mid-party it carries on; at level 6 with change; in free mode candles blow out and light again',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?a#');
      // level 4: the bear is 3
      await put(b, { level: 4, mode: 'orders', coins: 0, orders: order('bear', { ...plain, tops: { candle: 3 }, bday: 3, need: ['tops'] }) });
      await b.open('?b#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      const dressed = await b.ev(`[document.querySelector('#game-bakery .bk-who:not(.second)').dataset.bday, document.querySelector('#game-bakery .bk-bubble').dataset.age]`);
      await tab(b, 'tops');
      await press(b, '#game-bakery .bk-opt[data-top="candle"]');
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const short = await data(b, 'phase');
      await press(b, '#game-bakery .bk-opt[data-top="candle"]');
      await press(b, '#game-bakery .bk-opt[data-top="candle"]');
      await press(b, '#game-bakery .bk-oven');
      const partying = await b.until(`${SCREEN}.dataset.phase === 'party'`, 8000) >= 0;
      const friends = +(await data(b, 'friends')), lit0 = await lit(b);
      const early = await blowOne(b);   // still singing: nothing blows out yet
      const blowable = await ready(b) >= 0;
      const left = [await blowOne(b), await blowOne(b), await blowOne(b)];
      const paid = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000) >= 0, coins = +(await data(b, 'coins'));
      b.check('level 4: the bear in a party hat is 3, one candle gets "not yet", three are baked, the candles light, two friends gather, the flames wait for the song, then each blows out by finger and the bear pays',
        dressed[0] === '3' && dressed[1] === '3' && short === 'build' && partying && friends === 2 && lit0 === 3 && early === 3 && blowable && left.join() === '2,1,0' && paid && coins === 2 && +(await data(b, 'friends')) === 0,
        JSON.stringify({ dressed, short, partying, friends, lit0, early, blowable, left, paid, coins }));
      // level 5: the fox is 5, iced; left, reloaded and turned mid-party
      const fox = { ...plain, frost: 2, tops: { candle: 5 }, bday: 5, need: ['frost', 'tops'] };
      await put(b, { level: 5, mode: 'orders', coins: 2, orders: order('fox', fox, 5) });
      await b.open('?c#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      await makeCake(b, { ...fox, tops: { candle: 4 } });
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const four = await data(b, 'phase');
      await press(b, '#game-bakery .bk-opt[data-top="candle"]');
      await press(b, '#game-bakery .bk-oven');
      await ready(b);
      await blowOne(b);
      await blowOne(b);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'bakery'`);
      const backAt = await ready(b) >= 0 ? await lit(b) : -1;
      const backFriends = +(await data(b, 'friends'));
      await b.reload();
      const reloadAt = await ready(b) >= 0 ? await lit(b) : -1;
      await b.rotate();
      await b.frames(3);
      const turnedAt = await blowOne(b);
      await blowAll(b);
      const paid5 = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000) >= 0;
      b.check('level 5: four candles get "not yet"; left mid-party she comes back to the friends and the three candles still burning, a reload too, and turned, the flames are where the cake now is; the fox pays',
        four === 'build' && backAt === 3 && backFriends === 2 && reloadAt === 3 && turnedAt === 2 && paid5 && +(await data(b, 'coins')) === 5, JSON.stringify({ four, backAt, backFriends, reloadAt, turnedAt, paid5 }));
      // level 6: a birthday, then change
      const dragon = { shape: 'heart', tiers: 2, sponge: 1, frost: 4, tops: { candle: 6 }, bday: 6, need: ['shape', 'tiers', 'sponge', 'frost', 'tops'] };
      await put(b, { level: 6, mode: 'orders', coins: 0, orders: { level: 6, served: 0, queue: [{ who: 'dragon', order: dragon }, { who: 'cat', order: { ...plain, frost: 1, need: ['shape', 'tiers', 'sponge', 'frost', 'tops'], tops: { star: 2 } } }] } });
      await b.open('?d#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order2`, 8000);
      await makeCake(b, dragon);
      await press(b, '#game-bakery .bk-oven');
      await ready(b);
      await blowAll(b);
      const change = await b.until(`${SCREEN}.dataset.phase === 'change' && document.querySelectorAll('#game-bakery button.bk-coin').length > 0`, 12000) >= 0;
      for (let i = 0; i < 12 && await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`); i++) await press(b, '#game-bakery button.bk-coin');
      const paid6 = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000) >= 0;
      b.check('level 6: the dragon\'s six candles on its heart-shaped chocolate cake, blown out, and then the coins and the change', change && paid6, JSON.stringify({ change, paid6 }));
      // free mode: two candles, blown out and lit again
      await put(b, { mode: 'free', 'cake-free': { shape: 'round', tiers: 1, frost: 0, tops: [{ k: 'candle', u: -0.1, v: -0.3 }, { k: 'candle', u: 0.15, v: -0.3 }], baked: false } });
      await b.open('?e#bakery');
      await b.until(READY, 8000);
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'shown'`, 12000);
      const f0 = await lit(b), f1 = await blowOne(b);
      const out = (await b.ev(FLAMES)).find((f) => !f[2]);
      await b.tap(out[0], out[1]);
      await b.frames(2);
      const f2 = await lit(b);
      await blowAll(b);
      const f3 = await lit(b);
      await b.reload();
      await b.until(`!!${SCREEN} && ${SCREEN}.dataset.phase === 'shown'`, 8000);
      const f4 = await lit(b), flames = (await b.ev(FLAMES)).length;
      b.check('free mode: a baked cake\'s two candles burn, one blows out and lights again, both blow out, and they stay out after a reload', [f0, f1, f2, f3, f4, flames].join() === '2,1,2,0,0,2', [f0, f1, f2, f3, f4, flames].join());
    },
  },
  'bakery-treats': {
    about: 'Bakery, free mode: cupcakes (cases filled by tap and by pulling one onto the tin, one carried off, baked, iced and topped by tap and by drag, a topping carried off, the bell) and cookies (cut with each cutter, baked, iced, drawn on with the pen); the sticker earned once; each kind kept while she bakes another; a reload, a turn mid-drag',
    quick: true,
    async run(b) {
      await b.open('?a#');
      await put(b, { mode: 'free', coins: 0 });
      await b.open('?b#bakery');
      await b.until(`${READY} && ${SCREEN}.dataset.mode === 'free'`, 8000);
      await press(b, '#game-bakery .bk-kinds .size[data-n="1"]');
      await b.until(`${READY} && ${SCREEN}.dataset.kind === 'cupcakes'`, 4000);
      const tabs0 = await b.ev(TABS);
      await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      const tin = await b.at('#game-bakery canvas.bk-layer', 1);
      await pull(b, '#game-bakery .bk-opt[data-opt="2"]', [tin.x, tin.y]);
      const three = await items(b);
      let its = await b.ev(ITEMS);
      await mouseDrag(b, [its[0], [its[0][0] + 6, its[0][1] - 20], [its[0][0] - 120, its[0][1] - 40], [12, its[0][1] - 40]]);
      const two = await items(b);
      b.check('cupcakes: two cases filled by tap and a strawberry one pulled onto the tin, then one carried off the tin', JSON.stringify(tabs0) === '["batter"]' && three === '0/-1/- 0/-1/- 2/-1/-' && two === '0/-1/- 2/-1/-', JSON.stringify({ tabs0, three, two }));
      // turned while carrying one: it lands or goes back, and nothing is left floating
      its = await b.ev(ITEMS);
      await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: its[1][0], y: its[1][1], button: 'left', buttons: 1, clickCount: 1 });
      await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: its[1][0] - 30, y: its[1][1] - 30, button: 'left', buttons: 1 });
      await b.rotate();
      await b.frames(3);
      const t2 = await b.at('#game-bakery canvas.bk-layer', 1);
      await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: t2.x, y: t2.y, button: 'left', buttons: 1 });
      await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: t2.x, y: t2.y, button: 'left', buttons: 0, clickCount: 1 });
      const turned = await items(b), floating = await b.ev(`!!document.querySelector('.bk-float')`);
      await b.rotate();
      await b.frames(3);
      // baked: now iced and topped, by tap and by drag
      await press(b, '#game-bakery .bk-oven');
      const decorating = await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000) >= 0, tabs1 = await b.ev(TABS);
      await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      its = await b.ev(ITEMS);
      await pull(b, '#game-bakery .bk-opt[data-opt="4"]', its[1]);
      await tab(b, 'tops');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      await pull(b, '#game-bakery .bk-opt[data-top="star"]', [its[0][0], its[0][1] - 10]);
      const topped = await items(b);
      await mouseDrag(b, [[its[1][0], its[1][1] - 6], [its[1][0] + 8, its[1][1] - 30], [its[1][0] + 200, its[1][1] - 80], [b.view.width - 10, 40]]);
      const off = await items(b);
      b.check('baked, the cupcakes are iced by tap and by an icing pulled onto one, topped by tap, a star dropped on one in place of its cherry, and a cherry carried off; a turn mid-carry leaves nothing floating',
        turned === two && !floating && decorating && JSON.stringify(tabs1) === '["frost","tops","bell"]' && topped === '0/0/star 2/4/cherry' && off === '0/0/star 2/4/-', JSON.stringify({ turned, floating, tabs1, topped, off }));
      const s0 = await stickers(b);
      await press(b, '#game-bakery .bk-bell');
      const shown = await b.until(`${SCREEN}.dataset.phase === 'shown' && !!document.querySelector('#game-bakery .done:not([hidden])')`, 8000) >= 0, s1 = await stickers(b);
      await b.reload();
      const kept = await b.until(`!!${SCREEN} && ${SCREEN}.dataset.phase === 'shown' && ${SCREEN}.dataset.kind === 'cupcakes'`, 8000) >= 0;
      const after = await items(b), s2 = await stickers(b), shelf = await b.ev(`JSON.parse(localStorage.getItem('${KEY('past')}'))[0].kind`);
      b.check('the bell shows them off, earns one sticker, and they stay done after a reload (no sticker again), on the shelf', shown && s1 === s0 + 1 && kept && after === off && s2 === s1 && shelf === 'cupcakes', JSON.stringify({ shown, s0, s1, s2, kept, after, shelf }));
      // cookies: one of each cutter, kept while she makes a cake, baked, iced and drawn on
      await press(b, '#game-bakery .bk-kinds .size[data-n="2"]');
      await b.until(`${READY} && ${SCREEN}.dataset.kind === 'cookies'`, 4000);
      for (const k of ['heart', 'star', 'man', 'round']) await press(b, `#game-bakery .bk-opt[data-opt="${k}"]`);
      const cut = await items(b);
      await press(b, '#game-bakery .bk-kinds .size[data-n="0"]');
      await b.until(`${SCREEN}.dataset.kind === 'cake'`, 4000);
      await press(b, '#game-bakery .bk-kinds .size[data-n="2"]');
      await b.until(`${READY} && ${SCREEN}.dataset.kind === 'cookies'`, 4000);
      const still = await items(b);
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000);
      for (const f of [0, 4, 2]) await press(b, `#game-bakery .bk-opt[data-opt="${f}"]`);
      await tab(b, 'pen');
      its = await b.ev(ITEMS);
      const [cx, cy] = its[0];
      await mouseDrag(b, Array.from({ length: 9 }, (_, i) => [cx - 24 + i * 6, cy + (i % 2 ? 5 : -5)]));
      const drawn = await json(b, 'cake');
      await press(b, '#game-bakery .bk-bell');
      await b.until(`${SCREEN}.dataset.phase === 'shown'`, 8000);
      await b.reload();
      await b.until(`!!${SCREEN} && ${SCREEN}.dataset.phase === 'shown' && ${SCREEN}.dataset.kind === 'cookies'`, 8000);
      const back = await json(b, 'cake');
      b.check('cookies: one cut with each cutter (kept while she switched to a cake), baked, three iced, a line drawn on the heart, rung, and all there after a reload',
        cut === 'heart/-1/- star/-1/- man/-1/- round/-1/-' && still === cut && drawn.strokes === 1 && drawn.items[0].pen === 1 && back.strokes === 1 && back.items.map((it) => it.f).join() === '0,4,2,-1', JSON.stringify({ cut, still, drawn, back }));
      // rung, and she leaves before the well-done row comes up: the sticker is hers all the same, and only once
      await press(b, '#game-bakery .done .btn.primary');
      await press(b, '#game-bakery .bk-opt[data-opt="star"]');
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000);
      const k0 = await stickers(b);
      await press(b, '#game-bakery .bk-bell');
      await b.until(`${SCREEN}.dataset.phase === 'showoff'`, 2000);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      const k1 = await stickers(b);
      await b.ev(`location.hash = 'bakery'`);
      const again = await b.until(`${SCREEN}.dataset.phase === 'shown' && !!document.querySelector('#game-bakery .done:not([hidden])')`, 5000) >= 0;
      await sleep(400);
      b.check('rung and left before the well-done row shows, the sticker is hers at once; back, the row is there and no second one comes', k1 === k0 + 1 && again && (await stickers(b)) === k1, JSON.stringify({ k0, k1, again }));
    },
  },
  'bakery-treat-orders': {
    about: 'Bakery: customers order cupcakes and cookies by picture, by finger at each level: an empty tin, the wrong cutter, too few and the wrong topping or icing get "not yet"; left, reloaded and turned mid-decorating it carries on; level 6 with two customers wanting different kinds, and change',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?a#');
      // level 4: a cupcake with a cherry
      await put(b, { level: 4, mode: 'orders', coins: 0, orders: order('bear', { kind: 'cupcakes', n: 1, b: 0, f: -1, t: 'cherry', need: ['t'] }) });
      await b.open('?b#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const empty = await data(b, 'phase');
      await press(b, '#game-bakery .bk-opt[data-opt="1"]');
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000);
      await press(b, '#game-bakery .bk-bell');
      await b.frames(4);
      const bare = await data(b, 'phase');
      await tab(b, 'tops');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      await press(b, '#game-bakery .bk-bell');
      const paid4 = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000) >= 0;
      b.check('level 4: "a cupcake with a cherry": an empty tin stays out of the oven, a plain one rung gets "not yet", and with a cherry the bear takes it and pays',
        empty === 'build' && bare === 'decorate' && paid4 && +(await data(b, 'coins')) === 2, JSON.stringify({ empty, bare, paid4 }));
      // level 4: a heart cookie
      await put(b, { level: 4, mode: 'orders', coins: 0, orders: order('cat', { kind: 'cookies', n: 1, b: 'heart', f: -1, t: '', need: ['b'] }) });
      await b.open('?c#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      await press(b, '#game-bakery .bk-opt[data-opt="round"]');
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const round = await data(b, 'phase');
      await press(b, '#game-bakery .bk-opt[data-opt="heart"]');
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000);
      await press(b, '#game-bakery .bk-bell');
      const paidHeart = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000) >= 0;
      b.check('level 4: "a heart cookie": a round one stays out of the oven, and with a heart one too, it is baked and taken', round === 'build' && paidHeart, JSON.stringify({ round, paidHeart }));
      // level 5: three pink cupcakes with cherries
      await put(b, { level: 5, mode: 'orders', coins: 0, orders: order('princess', { kind: 'cupcakes', n: 3, b: 0, f: 0, t: 'cherry', need: ['n', 'f', 't'] }, 5) });
      await b.open('?d#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      const hearts = await b.ev(`document.querySelectorAll('#game-bakery .bk-hearts svg').length`);
      await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const two = await data(b, 'phase');
      await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000);
      for (let i = 0; i < 3; i++) await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      await tab(b, 'tops');
      await press(b, '#game-bakery .bk-opt[data-top="star"]');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      await press(b, '#game-bakery .bk-bell');
      await b.frames(4);
      const star = await data(b, 'phase');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      const fixed = await items(b);
      await press(b, '#game-bakery .bk-bell');
      const paid5 = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000) >= 0;
      b.check('level 5: "three pink cupcakes with cherries" (three hearts): two stay out of the oven, a star among the cherries gets "not yet", a cherry tapped on goes in its place, and the princess pays',
        hearts === 3 && two === 'build' && star === 'decorate' && fixed === '0/0/cherry 0/0/cherry 0/0/cherry' && paid5 && +(await data(b, 'coins')) === 3, JSON.stringify({ hearts, two, star, fixed, paid5 }));
      // level 5: four blue star cookies; one iced pink, then left, reloaded and turned while decorating
      await put(b, { level: 5, mode: 'orders', coins: 0, orders: order('dragon', { kind: 'cookies', n: 4, b: 'star', f: 4, t: '', need: ['n', 'b', 'f'] }, 5) });
      await b.open('?e#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      for (let i = 0; i < 4; i++) await press(b, '#game-bakery .bk-opt[data-opt="star"]');
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000);
      await press(b, '#game-bakery .bk-opt[data-opt="0"]');
      for (let i = 0; i < 3; i++) await press(b, '#game-bakery .bk-opt[data-opt="4"]');
      const iced = await items(b);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'bakery'`);
      await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 5000);
      const left = await items(b);
      await b.reload();
      await b.until(`!!${SCREEN} && ${SCREEN}.dataset.phase === 'decorate' && !!document.querySelector('#game-bakery .bk-opt')`, 8000);
      const reloaded = await items(b);
      await b.rotate();
      await b.frames(3);
      await tab(b, 'frost');
      await press(b, '#game-bakery .bk-opt[data-opt="4"]');
      const turned = await items(b);
      await press(b, '#game-bakery .bk-bell');
      const paidStars = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 12000) >= 0;
      b.check('level 5: "four blue star cookies": iced one pink and three blue, left, reloaded and turned they are still so, blue tapped on goes on the pink one, and the dragon pays',
        iced === 'star/0/- star/4/- star/4/- star/4/-' && left === iced && reloaded === iced && turned === 'star/4/- star/4/- star/4/- star/4/-' && paidStars, JSON.stringify({ iced, left, reloaded, turned, paidStars }));
      // level 6: two customers wanting different things (cupcakes, then a cake; cookies, then cupcakes), and change
      await b.rotate();
      const cups = { kind: 'cupcakes', n: 2, b: 1, f: 3, t: 'sprinkles', need: ['n', 'b', 'f', 't'] };
      const rounds = [[cups, { shape: 'square', tiers: 2, sponge: 2, frost: 4, tops: { star: 2 }, need: ['shape', 'tiers', 'sponge', 'frost', 'tops'] }],
        [{ kind: 'cookies', n: 3, b: 'man', f: 0, t: 'heart', need: ['n', 'b', 'f', 't'] }, { ...cups, n: 3, b: 2, f: 2, t: 'cherry' }]];
      const why6 = [];
      for (const [i, [o1, o2]] of rounds.entries()) {
        await put(b, { level: 6, mode: 'orders', coins: 0, orders: { level: 6, served: 0, queue: [{ who: 'unicorn', order: o1 }, { who: 'fox', order: o2 }] } });
        await b.open(`?f${i}#bakery`);
        await b.until(`${READY} && !!${SCREEN}.dataset.order2`, 8000);
        why6.push(await serveOne(b), await serveOne(b));
        if (await b.until(`${SCREEN}.dataset.phase === 'roundDone' && !!document.querySelector('#game-bakery .done:not([hidden])')`, 8000) < 0) why6.push(`round ${i + 1} did not end`);
      }
      b.check('level 6: two chocolate cupcakes with mint icing and sprinkles, then a cake; three iced gingerbread people with hearts, then strawberry cupcakes; each paid for with change, and each round ends',
        why6.every((w) => !w), why6.filter(Boolean).join('; '));
    },
  },
  'bakery-candles': {
    about: 'Bakery: eight candles tapped onto the small top of a three-layer cake stand far enough apart to count, and each finger on a flame blows out that one',
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await b.open('?a#');
      for (const shape of ['round', 'square', 'heart']) {
        const o = { ...plain, shape, tiers: 3, tops: { candle: 8 }, bday: 8, need: ['shape', 'tiers', 'tops'] };
        await put(b, { level: 6, mode: 'orders', orders: order('dragon', o, 6) });
        await b.open(`?candles-${shape}#bakery`);
        await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
        await makeCake(b, o);
        await b.settle(`localStorage.getItem('${KEY('cake-orders')}')`, 3000);
        const c = JSON.parse(await b.ev(`localStorage.getItem('${KEY('cake-orders')}')`)).tops;
        const gap = Math.min(...c.flatMap((p, i) => c.slice(i + 1).map((q) => Math.hypot(p.u - q.u, p.v - q.v))));
        b.check(`${shape}: eight candles, none closer than 0.08 of the cake's width`, c.length === 8 && gap > 0.08, `${c.length}, ${gap.toFixed(3)}`);
      }
      await press(b, '#game-bakery .bk-oven');
      await ready(b);
      const wrong = [], n = (await b.ev(FLAMES)).length;
      for (let i = 0; i < n; i++) {
        const f = (await b.ev(FLAMES))[i];
        // a little off the middle of the flame, as her finger is
        await b.tap(f[0] + (i % 2 ? 6 : -6), f[1] - 4);
        await b.frames(2);
        const now = await b.ev(FLAMES);
        if (now[i][2] || now.filter((x) => x[2]).length !== n - 1 - i) wrong.push(i);
      }
      b.check('each flame is blown out by a finger on it, and only that one', n === 8 && !wrong.length, `${n} flames, wrong: ${wrong}`);
    },
  },
  'bakery-words': {
    about: 'Bakery in Portuguese: cherries counted "uma, duas", strawberries "um, dois", coins "uma, duas"; a baked cake in free mode is not told to go into the oven; a customer who has just left does not walk straight back in',
    quick: true,
    async run(b) {
      const voice = `(() => { window.__said = []; speechSynthesis.speak = (u) => { window.__said.push(u.text); }; speechSynthesis.cancel = () => {};
        const s = document.querySelector('#game-bakery .sound'); if (s.getAttribute('aria-pressed') !== 'true') s.click(); window.__said = []; })()`;
      const said = () => b.ev(`window.__said.filter(Boolean)`), free = { shape: 'round', tiers: 1, frost: 0, tops: [{ k: 'cherry', u: 0, v: -0.3 }] };
      const go = async (keys, tag) => {
        await put(b, keys);
        await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: 'pt' }))`);
        await b.open(`?${tag}#bakery`);
        await b.until(`!!${SCREEN} && !${SCREEN}.hidden && ['build', 'shown'].includes(${SCREEN}.dataset.phase)`, 8000);
        await sleep(1500);
        await b.ev(voice);
      };
      await b.ipad();
      await b.open('?a#');
      await go({ level: 5, mode: 'orders', orders: order('cat', { ...plain, tops: { cherry: 2, strawberry: 2 }, need: ['tops'] }, 5), 'cake-free': { ...free, baked: true } }, 'fem');
      await tab(b, 'tops');
      for (const k of ['strawberry', 'strawberry', 'cherry']) { await press(b, `#game-bakery .bk-opt[data-top="${k}"]`); await b.frames(2); }
      const counted = await said();
      b.check('toppings counted with the right word: um morango, dois; uma cereja', counted.join().toLowerCase() === 'um,dois,uma', counted.join());
      await b.ev('window.__said = []');
      await press(b, '#game-bakery .sizes .size[data-n="0"]');
      await b.until(`${SCREEN}.dataset.phase === 'shown'`, 3000);
      await sleep(800);
      const over = await said();
      b.check('over to free mode, where a baked cake is on show: nothing about making one', !over.some((t) => /forno/.test(t)), over.join(' | '));
      await go({ mode: 'orders', level: 5, orders: order('cat', { ...plain, tops: { cherry: 2 }, need: ['tops'] }, 5), 'cake-free': { ...free, baked: false } }, 'raw');
      await press(b, '#game-bakery .sizes .size[data-n="0"]');
      await sleep(800);
      const raw = await said();
      b.check('a cake still to be baked is told about the oven', raw.some((t) => /forno/.test(t)), raw.join(' | '));
      // level 6: the change counted as she gives it
      const all = ['shape', 'tiers', 'sponge', 'frost', 'tops'], o = { ...plain, frost: 1, need: all, tops: { star: 2 } };
      await go({ level: 6, mode: 'orders', coins: 0, orders: { level: 6, served: 0, queue: [{ who: 'cat', order: o }, { who: 'dragon', order: o }] } }, 'coins');
      await makeCake(b, o);
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'change' && document.querySelectorAll('#game-bakery button.bk-coin').length > 0`, 12000);
      await b.ev('window.__said = []');
      const numbers = `window.__said.filter((t) => !t.includes(' '))`;   // not the words that come with the coins
      for (let i = 0; i < 12 && await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`) && (await b.ev(numbers)).length < 2; i++) { await press(b, '#game-bakery button.bk-coin'); await b.frames(2); }
      const coins = await b.ev(numbers);
      b.check('coins counted: uma, duas', coins.slice(0, 2).join().toLowerCase() === 'uma,duas', coins.join());
      // the cat leaves the shop empty: with the luck that would pick the cat again, the next one is someone else
      await go({ level: 5, mode: 'orders', orders: order('cat', { ...plain, frost: 1, need: ['frost'] }, 5) }, 'who');
      await tab(b, 'frost');
      await press(b, '#game-bakery .bk-opt[data-opt="1"]');
      await b.ev(`window.__rnd = Math.random; Math.random = () => 0.29 + window.__rnd() * 0.04`);
      await press(b, '#game-bakery .bk-oven');
      await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 15000);
      await b.ev('Math.random = window.__rnd');
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const { served, queue } = JSON.parse(await b.ev(`localStorage.getItem('${KEY('orders')}')`)), who = queue.map((q) => q.who);
      b.check('the cat has just left, so the next to come in is someone else', served === 1 && who.length === 1 && who[0] !== 'cat', `${served} served, then ${who}`);
    },
  },
  'bakery-cutter': {
    about: 'Bakery: the star on the cookie-cutter tab is whole, and in the middle of it',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?a#');
      await put(b, { mode: 'free', kind: 'cookies' });
      await b.open('?cutter#bakery');
      await b.until(READY, 8000);
      await b.until(`(${TABS}).includes('cutter')`, 4000);
      const box = await b.ev(`(() => { const t = document.querySelector('#game-bakery .bk-tab[data-tab="cutter"]'), c = t.querySelector('canvas'), w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
        let x0 = w, x1 = -1, y0 = h, y1 = -1;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const r = c.getBoundingClientRect(), q = t.getBoundingClientRect(), k = r.width / w;
        return { left: r.left + x0 * k - q.left, right: q.right - r.left - (x1 + 1) * k, top: r.top + y0 * k - q.top, bottom: q.bottom - r.top - (y1 + 1) * k }; })()`);
      b.check('room on every side, and as much on the left as on the right', Math.min(...Object.values(box)) >= 4 && Math.abs(box.left - box.right) < 3, JSON.stringify(box));
    },
  },
};
