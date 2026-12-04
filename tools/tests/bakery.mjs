// Paint Pot Bakery (games/bakery.js): free baking, customers' orders at each level, change at level 6, and the
// things an iPad does to a game: turning, leaving half way, lost touches and junk in storage.
const SCREEN = `document.getElementById('game-bakery')`;
const data = (b, k) => b.ev(`${SCREEN}.dataset.${k}`);
const json = async (b, k) => { const v = await data(b, k); return v ? JSON.parse(v) : null; };
const KEY = (k) => `paintpots:v2:game:bakery:${k}`;
const READY = `!!${SCREEN} && !${SCREEN}.hidden && ${SCREEN}.dataset.phase === 'build' && !!document.querySelector('#game-bakery .bk-opt')`;

// Find a topping on the cake by putting a finger down on it (a made-up pointer, in the page): { id, x, y } of the
// finger that now holds it, or null. The finger stays down.
const GRAB = `(() => { const st = document.querySelector('#game-bakery .play-stage'), r = document.querySelectorAll('#game-bakery canvas.bk-layer')[1].getBoundingClientRect();
  for (let gy = 0.08; gy < 0.9; gy += 0.025) for (let gx = 0.12; gx < 0.88; gx += 0.025) {
    const x = r.left + r.width * gx, y = r.top + r.height * gy, id = 7000 + Math.round(gy * 4000 + gx * 40);
    __pe('pointerdown', id, x, y, true, st);
    if (document.querySelector('#game-bakery .bk-float')) return { id, x, y };
    __pe('pointerup', id, x, y, true, st);
  }
  return null; })()`;
// Tap a button by selector, by finger on an iPad, else by mouse.
async function press(b, sel, i = 0) {
  const p = await b.at(sel, i);
  if (!p) throw new Error(`nothing to press: ${sel}`);
  await (b.view.mobile ? b.tap(p.x, p.y) : b.click(p.x, p.y));
  return p;
}
const tab = (b, id) => press(b, `#game-bakery .bk-tab[data-tab="${id}"]`);
// Make the cake an order asks for, by tapping the tray the way she would.
async function makeCake(b, o) {
  if (o.shape !== 'round') { await tab(b, 'shape'); await press(b, `#game-bakery .bk-opt[data-opt="${o.shape}"]`); }
  if (o.tiers !== 1) { await tab(b, 'tiers'); await press(b, `#game-bakery .bk-opt[data-opt="${o.tiers}"]`); }
  if (o.frost >= 0) { await tab(b, 'frost'); await press(b, `#game-bakery .bk-opt[data-opt="${o.frost}"]`); }
  for (const [k, n] of Object.entries(o.tops)) {
    await tab(b, 'tops');
    for (let i = 0; i < n; i++) await press(b, `#game-bakery .bk-opt[data-top="${k}"]`);
  }
}
// Serve the customer at the counter: make their cake, bake it, and (level 6) pay with the right coins.
async function serveOne(b) {
  const o = await json(b, 'order'), served = +(await data(b, 'served'));
  await makeCake(b, o);
  const ok = (await json(b, 'cake'));
  await press(b, '#game-bakery .bk-oven');
  if (await b.until(`${SCREEN}.dataset.phase !== 'build'`, 2000) < 0) return `the oven didn't take ${JSON.stringify(ok)} for ${JSON.stringify(o)}`;
  if (+(await data(b, 'level')) === 6) {
    if (await b.until(`${SCREEN}.dataset.phase === 'change' && document.querySelectorAll('#game-bakery button.bk-coin').length > 0`, 9000) < 0) return 'no coins to count';
    for (let i = 0; i < 12 && await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`); i++) await press(b, '#game-bakery button.bk-coin');
  }
  if (await b.until(`+${SCREEN}.dataset.served === ${served + 1} && ['build', 'roundDone'].includes(${SCREEN}.dataset.phase)`, 12000) < 0) return `not served (${await data(b, 'phase')})`;
  return '';
}

export default {
  bakery: {
    about: 'Free baking: a shape, layers, icing and toppings by tap, by pulling up and dragging, and one dragged off; then the oven, the show-off, and the cake kept on the shelf after a reload',
    quick: true,
    async run(b) {
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('mode')}', '"free"')`);
      await b.open('?free#');
      const tile = await b.at('#go-bakery');
      b.check('the games screen has a Bakery tile', !!tile);
      await b.click(tile.x, tile.y);
      b.check('the tile opens the bakery, in free mode', await b.until(`${READY} && ${SCREEN}.dataset.mode === 'free'`, 8000) >= 0);
      await makeCake(b, { shape: 'heart', tiers: 2, frost: 0, tops: { strawberry: 2, candle: 1 } });
      let c = await json(b, 'cake');
      b.check('tapping the tray shapes, stacks, ices and decorates the cake', c.shape === 'heart' && c.tiers === 2 && c.frost === 0 && c.tops.strawberry === 2 && c.tops.candle === 1, JSON.stringify(c));
      // a star pulled up out of the tray and dropped on the cake
      await tab(b, 'tops');
      const star = await b.at('#game-bakery .bk-opt[data-top="star"]'), cakeBox = await b.at('#game-bakery canvas.bk-layer', 1);
      await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: star.x, y: star.y, button: 'left', buttons: 1, clickCount: 1 });
      for (const [x, y] of [[star.x, star.y - 30], [cakeBox.x, cakeBox.y - 20], [cakeBox.x, cakeBox.y]]) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
      await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cakeBox.x, y: cakeBox.y, button: 'left', buttons: 0, clickCount: 1 });
      c = await json(b, 'cake');
      b.check('a topping pulled up out of the tray lands on the cake where it is dropped', c.tops.star === 1, JSON.stringify(c.tops));
      // a strawberry on the cake, dragged right off it, is gone
      const held = await b.ev(GRAB);
      if (held) await b.ev(`(() => { const st = document.querySelector('#game-bakery .play-stage'); __pe('pointermove', ${held?.id}, 20, ${held?.y}, true, st); __pe('pointerup', ${held?.id}, 20, ${held?.y}, true, st); })()`);
      c = await json(b, 'cake');
      const removed = !!held;
      const n = Object.values(c.tops).reduce((a, v) => a + v, 0);
      b.check('a topping dragged off the cake comes off', removed && n === 3, JSON.stringify(c.tops));
      await press(b, '#game-bakery .bk-oven');
      b.check('the oven bakes it', await b.until(`${SCREEN}.dataset.phase === 'baking'`, 2000) >= 0);
      const shown = await b.until(`${SCREEN}.dataset.phase === 'shown' && !!document.querySelector('#game-bakery .done:not([hidden])')`, 12000) >= 0;
      c = await json(b, 'cake');
      b.check('out of the oven it is baked, shown off, and the well-done row comes up', shown && c.baked, JSON.stringify(c));
      const past = await b.ev(`JSON.parse(localStorage.getItem('${KEY('past')}') || '[]').length`);
      await b.reload();
      const kept = await b.until(`!!${SCREEN} && ${SCREEN}.dataset.phase === 'shown' && !!document.querySelector('#game-bakery .done:not([hidden])')`, 8000) >= 0;
      b.check('the baked cake is kept for the shelf, and is still there after a reload', past === 1 && kept, `${past} on the shelf`);
      await press(b, '#game-bakery .done .btn.primary');
      c = await json(b, 'cake');
      b.check('"bake another" starts a new plain cake', (await data(b, 'phase')) === 'build' && c.frost === -1 && !c.baked && !Object.keys(c.tops).length);
    },
  },
  'bakery-orders': {
    about: 'Customers: a wrong cake keeps the oven shut, the right one is baked, served and paid for at each level, coins go in the jar (and stay after a reload), change at level 6, and a round ends with the well-done row',
    quick: true,
    async run(b) {
      await b.open('#bakery');
      b.check('customers come first, at the easiest level', await b.until(`${READY} && ${SCREEN}.dataset.mode === 'orders' && ${SCREEN}.dataset.level === '4' && !!${SCREEN}.dataset.order`, 8000) >= 0);
      // a wrong cake (the plain one, or the wrong icing, shape or layers): the oven won't bake it
      const o = await json(b, 'order');
      if (o.frost >= 0) { await tab(b, 'frost'); await press(b, `#game-bakery .bk-opt[data-opt="${(o.frost + 1) % 6}"]`); }
      else if (o.shape !== 'round') { await tab(b, 'shape'); await press(b, `#game-bakery .bk-opt[data-opt="${o.shape === 'heart' ? 'square' : 'heart'}"]`); }
      else if (o.tiers > 1) { await tab(b, 'tiers'); await press(b, `#game-bakery .bk-opt[data-opt="${o.tiers === 2 ? 3 : 2}"]`); }
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      b.check('a cake that is not what the customer wants stays out of the oven', (await data(b, 'phase')) === 'build' && !(await json(b, 'cake')).baked);
      const coins0 = +(await data(b, 'coins'));
      const bad = [];
      for (let i = 0; i < 3; i++) { const why = await serveOne(b); if (why) { bad.push(`customer ${i + 1}: ${why}`); break; } }
      const done = await b.until(`${SCREEN}.dataset.phase === 'roundDone' && !!document.querySelector('#game-bakery .done:not([hidden])')`, 6000) >= 0;
      const coins1 = +(await data(b, 'coins'));
      b.check('three customers at level 4 each get their cake, pay into the jar, and the round ends', !bad.length && done && coins1 === coins0 + 6, bad.join('; ') || `${coins0} -> ${coins1} coins`);
      await b.reload();
      await b.until(`!!${SCREEN} && !!${SCREEN}.dataset.coins`, 8000);
      b.check('the coins stay in the jar after a reload', +(await data(b, 'coins')) === coins1);
      // level 5: counts, and a topping too many keeps the oven shut until it comes off
      await press(b, '#game-bakery .game-tools .size[data-n="5"]');
      await b.until(`${READY} && ${SCREEN}.dataset.level === '5' && !!${SCREEN}.dataset.order`, 8000);
      const o5 = await json(b, 'order'), k = Object.keys(o5.tops)[0];
      await makeCake(b, o5);
      await tab(b, 'tops');
      await press(b, `#game-bakery .bk-opt[data-top="${k}"]`);
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const shut = (await data(b, 'phase')) === 'build';
      await press(b, '#game-bakery .game-tools .bk-reset');
      await press(b, '#game-bakery .game-tools .bk-reset');
      const plain = await json(b, 'cake');
      const why5 = await serveOne(b);
      b.check(`level 5 wants ${o5.tops[k]} of them: one too many keeps the oven shut, "new cake" starts again, and the right number is served`, shut && plain.frost === -1 && !Object.keys(plain.tops).length && !why5, why5 || JSON.stringify(plain));
      // level 6: two customers, more steps, and change
      await press(b, '#game-bakery .game-tools .size[data-n="6"]');
      await b.until(`${READY} && ${SCREEN}.dataset.level === '6' && !!${SCREEN}.dataset.order2`, 8000);
      const second = await json(b, 'order2'), before = +(await data(b, 'coins'));
      const why6 = await serveOne(b);
      const now = await json(b, 'order');
      b.check('level 6: two customers wait, the first pays and gets change, and the second steps up with the order shown before', !why6 && JSON.stringify(now) === JSON.stringify(second) && +(await data(b, 'coins')) > before, why6);
      // a coin dragged to the customer before the cake is paid for goes back where it was
      const why6b = await (async () => {
        const o2 = await json(b, 'order');
        await makeCake(b, o2);
        await press(b, '#game-bakery .bk-oven');
        if (await b.until(`${SCREEN}.dataset.phase === 'change' && document.querySelectorAll('#game-bakery button.bk-coin').length > 0`, 10000) < 0) return 'no change step';
        await b.settle(`[...document.querySelectorAll('#game-bakery button.bk-coin')].map((e) => e.getBoundingClientRect().left)`);
        const n0 = await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`);
        const coin = await b.at('#game-bakery button.bk-coin'), who = await b.at('#game-bakery .bk-cust');
        await b.drag(coin.x, coin.y, who.x, who.y - 20, 6);
        const n1 = await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`);
        if (n1 !== n0) return 'a coin went back before the cake was paid for';
        for (let i = 0; i < 12 && await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`); i++) await press(b, '#game-bakery button.bk-coin');
        return await b.until(`${SCREEN}.dataset.phase === 'roundDone'`, 12000) >= 0 ? '' : 'the round did not end';
      })();
      b.check('change: coins go back to the customer only once the cake is paid for, and the round of two ends', !why6b, why6b);
    },
  },
  'bakery-robust': {
    about: 'Bakery on an iPad: turned mid-order it still fits and can be finished; left mid-bake it comes back whole; a lost touch never sticks; junk in storage still plays; the level is remembered',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('#bakery');
      await b.until(READY, 8000);
      const fits = () => b.ev(`(() => { const s = document.querySelector('#game-bakery .play-stage').getBoundingClientRect();
        return [...document.querySelectorAll('#game-bakery .bk-oven, #game-bakery .bk-cust:not([hidden]), #game-bakery canvas.bk-layer')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; })
          && [...document.querySelectorAll('#game-bakery .bk-tab, #game-bakery .bar .btn')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })
          && document.documentElement.scrollWidth <= innerWidth; })()`);
      const fit0 = await fits();
      const o = await json(b, 'order');
      await tab(b, 'frost');
      await b.rotate();
      await b.frames(4);
      await b.settle(`document.querySelector('#game-bakery .bk-oven').getBoundingClientRect().left`);
      const fit1 = await fits();
      const why = await serveOne(b);
      b.check('turned half way through an order, the shop fits both ways and the order can be finished', fit0 && fit1 && !why, `fits ${fit0} then ${fit1}; ${why}`);
      await b.until(READY, 8000);
      // left in the middle of baking: back, it is still the cake she made, unbaked, ready to bake again
      const o2 = await json(b, 'order');
      await makeCake(b, o2);
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'baking'`, 2000);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'bakery'`);
      const back = await b.until(`${READY}`, 5000) >= 0, c = await json(b, 'cake');
      b.check('left while baking, the bakery comes back with the same cake, ready to bake', back && !c.baked && JSON.stringify(await json(b, 'order')) === JSON.stringify(o2), JSON.stringify(c));
      // a finger that never lifted from a topping on the cake: the next tap still works, and nothing is left floating
      await tab(b, 'tops');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      const n0 = Object.values((await json(b, 'cake')).tops).reduce((a, v) => a + v, 0);
      const floating = !!(await b.ev(GRAB));
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      const n1 = Object.values((await json(b, 'cake')).tops).reduce((a, v) => a + v, 0);
      b.check('after a lost touch on a topping, a tap on the tray still adds one, and the lost one is put back', floating && n1 === n0 + 1 && !(await b.ev(`!!document.querySelector('#game-bakery .bk-float')`)), `held one ${floating}, ${n0} -> ${n1}`);
      // junk in every key
      const junk = ['{oops', 'null', '42', '"x"', '[]', '{}', '[null]', '{"shape":"blob","tiers":9,"frost":99,"tops":[{"k":"x"},{"k":"star","u":"a","v":1},null]}'];
      const bad = [];
      for (const v of junk) {
        await b.ev(`localStorage.clear(); ['level', 'mode', 'coins', 'past', 'cake-free', 'cake-orders', 'orders'].forEach((k) => localStorage.setItem('${KEY('')}' + k, ${JSON.stringify(v)}))`);
        await b.open(`?junk=${encodeURIComponent(v)}#bakery`);
        const ok = await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000) >= 0;
        if (ok) { await tab(b, 'tops'); await press(b, '#game-bakery .bk-opt[data-top="star"]'); }
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v}: ${errs[0] || 'did not open'}`);
      }
      b.check(`the bakery plays with ${junk.length} kinds of junk in its storage`, !bad.length, bad.join('; '));
      await b.ev(`localStorage.clear()`);
      await b.open('?lv#bakery');
      await b.until(READY, 8000);
      await press(b, '#game-bakery .game-tools .size[data-n="5"]');
      await b.until(`${SCREEN}.dataset.level === '5'`, 3000);
      await b.reload();
      b.check('the level she picked is remembered', await b.until(`!!${SCREEN} && ${SCREEN}.dataset.level === '5' && !!document.querySelector('#game-bakery .size[data-n="5"][aria-checked="true"]')`, 8000) >= 0);
    },
  },
};
