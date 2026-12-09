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
};
