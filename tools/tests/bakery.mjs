// Paint Pot Bakery (games/bakery.js): free baking, customers' orders at each level, change at level 6, and the
// things an iPad does to a game: turning, leaving half way, lost touches and junk in storage.
const SCREEN = `document.getElementById('game-bakery')`;
const data = (b, k) => b.ev(`${SCREEN}.dataset.${k}`);
const json = async (b, k) => { const v = await data(b, k); return v ? JSON.parse(v) : null; };
const KEY = (k) => `paintpots:v2:game:bakery:${k}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
const isTreat = (o) => !!o && (o.kind === 'cupcakes' || o.kind === 'cookies');
// Cupcakes or cookies before the oven: as many cases filled with the batter, or cookies cut with the cutter.
async function makeTreat(b, o) {
  await tab(b, o.kind === 'cupcakes' ? 'batter' : 'cutter');
  for (let i = 0; i < (o.n || 1); i++) await press(b, `#game-bakery .bk-opt[data-opt="${o.b}"]`);
}
// Out of the oven: each one iced and topped as the order asks, by taps on the tray, then the bell.
async function decorate(b, o) {
  await b.until(`${SCREEN}.dataset.phase === 'decorate'`, 8000);
  const n = o.n || 1;
  if (o.f >= 0) { await tab(b, 'frost'); for (let i = 0; i < n; i++) await press(b, `#game-bakery .bk-opt[data-opt="${o.f}"]`); }
  if (o.t) {
    await tab(b, 'tops');
    await b.ev(`document.querySelector('#game-bakery .bk-opt[data-top="${o.t}"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })`);
    for (let i = 0; i < n; i++) await press(b, `#game-bakery .bk-opt[data-top="${o.t}"]`);
  }
  await press(b, '#game-bakery .bk-bell');
}
// Make what an order asks for, by tapping the tray the way she would: a cake, or cupcakes or cookies (before the oven).
async function makeCake(b, o) {
  if (isTreat(o)) { await makeTreat(b, o); return; }
  if (o.shape !== 'round') { await tab(b, 'shape'); await press(b, `#game-bakery .bk-opt[data-opt="${o.shape}"]`); }
  if (o.tiers !== 1) { await tab(b, 'tiers'); await press(b, `#game-bakery .bk-opt[data-opt="${o.tiers}"]`); }
  if (o.sponge > 0) { await tab(b, 'sponge'); await press(b, `#game-bakery .bk-opt[data-opt="${o.sponge}"]`); }
  if (o.frost >= 0) { await tab(b, 'frost'); await press(b, `#game-bakery .bk-opt[data-opt="${o.frost}"]`); }
  for (const [k, n] of Object.entries(o.tops)) {
    await tab(b, 'tops');
    for (let i = 0; i < n; i++) {
      await b.ev(`document.querySelector('#game-bakery .bk-opt[data-top="${k}"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })`);
      await press(b, `#game-bakery .bk-opt[data-top="${k}"]`);
    }
  }
}
// The candles' flames on the screen: [x, y, burning].
const FLAMES = `(() => { const c = document.querySelectorAll('#game-bakery canvas.bk-layer')[1], s = document.querySelector('#game-bakery .play-stage').getBoundingClientRect();
  return JSON.parse(c.dataset.flames || '[]').map(([x, y, l]) => [x + s.left, y + s.top, l]); })()`;
// Once the oven has the cake: a birthday customer's party comes first, and its candles are blown out one by one.
async function throughParty(b) {
  await b.until(`['party', 'serving', 'change'].includes(${SCREEN}.dataset.phase)`, 8000);
  if ((await data(b, 'phase')) !== 'party') return;
  await b.until(`${SCREEN}.dataset.blow === '1'`, 12000);
  for (let i = 0; i < 12; i++) {
    const f = (await b.ev(FLAMES)).find((x) => x[2]);
    if (!f) break;
    await (b.view.mobile ? b.tap(f[0], f[1]) : b.click(f[0], f[1]));
    await b.frames(2);
  }
}
// After the oven: a birthday's candles blown out, or cupcakes and cookies decorated and the bell rung.
async function afterOven(b, o) {
  if (o.bday) await throughParty(b);
  else if (isTreat(o)) await decorate(b, o);
}
// Every coin of the change, tapped. They come one after another, so none for a moment isn't the end of them: the phase
// says when all are given.
async function giveChange(b) {
  const coins = `document.querySelectorAll('#game-bakery button.bk-coin').length`;
  for (let i = 0; i < 12; i++) {
    await b.until(`${SCREEN}.dataset.phase !== 'change' || ${coins} > 0`, 4000);
    if (!await b.ev(coins)) break;
    await press(b, '#game-bakery button.bk-coin');
  }
}
// Serve the customer at the counter: make their cake (or cupcakes or cookies), bake it, blow out a birthday's
// candles or decorate the treats, and (level 6) pay with the right coins.
async function serveOne(b) {
  const o = await json(b, 'order'), served = +(await data(b, 'served'));
  await makeCake(b, o);
  const ok = (await json(b, 'cake'));
  await press(b, '#game-bakery .bk-oven');
  if (await b.until(`${SCREEN}.dataset.phase !== 'build'`, 2000) < 0) return `the oven didn't take ${JSON.stringify(ok)} for ${JSON.stringify(o)}`;
  await afterOven(b, o);
  if (+(await data(b, 'level')) === 6) {
    if (await b.until(`${SCREEN}.dataset.phase === 'change' && document.querySelectorAll('#game-bakery button.bk-coin').length > 0`, 9000) < 0) return 'no coins to count';
    await giveChange(b);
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
      if (isTreat(o)) { /* cupcakes or cookies: an empty tin or tray */ }
      else if (o.frost >= 0) { await tab(b, 'frost'); await press(b, `#game-bakery .bk-opt[data-opt="${(o.frost + 1) % 6}"]`); }
      else if (o.shape !== 'round') { await tab(b, 'shape'); await press(b, `#game-bakery .bk-opt[data-opt="${o.shape === 'heart' ? 'square' : 'heart'}"]`); }
      else if (o.tiers > 1) { await tab(b, 'tiers'); await press(b, `#game-bakery .bk-opt[data-opt="${o.tiers === 2 ? 3 : 2}"]`); }
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      b.check('a cake (or tray) that is not what the customer wants stays out of the oven', (await data(b, 'phase')) === 'build' && !(await json(b, 'cake')).baked);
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
      const o5 = await json(b, 'order'), k = isTreat(o5) ? '' : Object.keys(o5.tops)[0];
      if (isTreat(o5)) await makeTreat(b, { ...o5, n: o5.n + 1 });
      else {
        await makeCake(b, o5);
        await tab(b, 'tops');
        await press(b, `#game-bakery .bk-opt[data-top="${k}"]`);
      }
      await press(b, '#game-bakery .bk-oven');
      await b.frames(4);
      const shut = (await data(b, 'phase')) === 'build';
      await press(b, '#game-bakery .game-tools .bk-reset');
      await press(b, '#game-bakery .game-tools .bk-reset');
      const plain = await json(b, 'cake');
      const why5 = await serveOne(b);
      const empty = isTreat(o5) ? plain.n === 0 : plain.frost === -1 && !Object.keys(plain.tops).length;
      b.check(`level 5 wants ${isTreat(o5) ? o5.n : o5.tops[k]} of them: one too many keeps the oven shut, "new cake" starts again, and the right number is served`, shut && empty && !why5, why5 || JSON.stringify(plain));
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
        await afterOven(b, o2);
        if (await b.until(`${SCREEN}.dataset.phase === 'change' && document.querySelectorAll('#game-bakery button.bk-coin').length > 0`, 10000) < 0) return 'no change step';
        await b.settle(`[...document.querySelectorAll('#game-bakery button.bk-coin')].map((e) => e.getBoundingClientRect().left)`);
        const n0 = await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`);
        const coin = await b.at('#game-bakery button.bk-coin'), who = await b.at('#game-bakery .bk-cust');
        await b.drag(coin.x, coin.y, who.x, who.y - 20, 6);
        const n1 = await b.ev(`document.querySelectorAll('#game-bakery button.bk-coin').length`);
        if (n1 !== n0) return 'a coin went back before the cake was paid for';
        await giveChange(b);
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
      await tab(b, isTreat(o) ? (o.kind === 'cupcakes' ? 'batter' : 'cutter') : 'frost');   // a tab open, as she would have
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
      // a finger that never lifted from a topping on the cake (free mode's cake): the next tap still works, and nothing
      // is left floating
      await press(b, '#game-bakery .game-tools .size[data-n="0"]');
      await b.until(`${READY} && ${SCREEN}.dataset.mode === 'free' && ${SCREEN}.dataset.kind === 'cake'`, 5000);
      await tab(b, 'tops');
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      const n0 = Object.values((await json(b, 'cake')).tops).reduce((a, v) => a + v, 0);
      const floating = !!(await b.ev(GRAB));
      await press(b, '#game-bakery .bk-opt[data-top="cherry"]');
      const n1 = Object.values((await json(b, 'cake')).tops).reduce((a, v) => a + v, 0);
      b.check('after a lost touch on a topping, a tap on the tray still adds one, and the lost one is put back', floating && n1 === n0 + 1 && !(await b.ev(`!!document.querySelector('#game-bakery .bk-float')`)), `held one ${floating}, ${n0} -> ${n1}`);
      // junk in every key
      const junk = ['{oops', 'null', '42', '"x"', '[]', '{}', '[null]', '{"shape":"blob","tiers":9,"frost":99,"tops":[{"k":"x"},{"k":"star","u":"a","v":1},null]}',
        '{"shape":"round","tiers":1,"sponge":"x","frost":2,"tops":[{"k":"gummy","u":0,"v":-0.2}]}',
        '{"kind":"cupcakes","items":[{"s":9},{"s":1,"b":7},null,{"s":2,"b":1,"f":99,"t":"x"},{"s":2,"b":0}],"baked":true,"done":"yes"}',
        '{"kind":"cookies","items":[{"s":0,"b":"blob"},{"s":0,"b":"star","f":2,"pen":[{"c":1,"p":[1,2,3,4]},{"c":9,"p":[0,0]}]}],"baked":true,"done":true}'];
      const bad = [];
      // leave the game first: it saves what it has as it closes, which would write over the junk
      const leave = async () => { await b.ev(`location.hash = ''`); await b.until(`!document.getElementById('hub-screen').hidden`, 3000); };
      for (const v of junk) {
        await leave();
        await b.ev(`localStorage.clear(); ['level', 'mode', 'coins', 'past', 'cake-free', 'cake-orders', 'orders', 'kind', 'treat-cupcakes', 'treat-cookies'].forEach((k) => localStorage.setItem('${KEY('')}' + k, ${JSON.stringify(v)}))`);
        await b.open(`?junk=${encodeURIComponent(v)}#bakery`);
        const ok = await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000) >= 0;
        if (ok) await press(b, '#game-bakery .bk-opt');   // the first choice in the tray, whatever she's making
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v}: ${errs[0] || 'did not open'}`);
      }
      b.check(`the bakery plays with ${junk.length} kinds of junk in its storage`, !bad.length, bad.join('; '));
      await leave();
      await b.ev(`localStorage.clear()`);
      await b.open('?lv#bakery');
      await b.until(READY, 8000);
      await press(b, '#game-bakery .game-tools .size[data-n="5"]');
      await b.until(`${SCREEN}.dataset.level === '5'`, 3000);
      await b.reload();
      b.check('the level she picked is remembered', await b.until(`!!${SCREEN} && ${SCREEN}.dataset.level === '5' && !!document.querySelector('#game-bakery .size[data-n="5"][aria-checked="true"]')`, 8000) >= 0);
    },
  },
  'bakery-paying': {
    about: 'Bakery: a customer part way through paying waits while she leaves the game, switches to free baking, or reloads, and goes on paying when she comes back: never counted done early, never paid twice, at levels 4 and 6',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      const state = async () => ({ phase: await data(b, 'phase'), paying: await data(b, 'paying'), served: +(await data(b, 'served')), coins: +(await data(b, 'coins')) });
      const leave = async () => { await b.ev(`location.hash = ''`); await b.until(`!document.getElementById('hub-screen').hidden`, 3000); };
      const back = async () => { await b.ev(`location.hash = 'bakery'`); await b.until(`!${SCREEN}.hidden`, 3000); };
      // level 4: the first coin is on its way to the jar, and she leaves
      const c0 = +(await data(b, 'coins'));
      let ord = await json(b, 'order');
      await makeCake(b, ord);
      await press(b, '#game-bakery .bk-oven');
      await afterOven(b, ord);
      await b.until(`${SCREEN}.dataset.phase === 'serving' && +${SCREEN}.dataset.coins === ${c0 + 1}`, 9000);
      await leave();
      const away = await state();
      await sleep(2500);
      const still = await state();
      await back();
      const done = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 8000) >= 0, after = await state();
      b.check('left while a customer pays, the customer isn\'t counted done, nothing happens while she\'s away, and back, the paying goes on: two coins in all',
        away.served === 0 && away.paying === '1' && away.phase === 'serving' && JSON.stringify(still) === JSON.stringify(away) && done && after.coins === c0 + 2, JSON.stringify({ away, still, after }));
      // switching to free baking mid-payment, and back
      ord = await json(b, 'order');
      await makeCake(b, ord);
      await press(b, '#game-bakery .bk-oven');
      await afterOven(b, ord);
      await b.until(`${SCREEN}.dataset.phase === 'serving' && +${SCREEN}.dataset.coins === ${c0 + 3}`, 9000);
      await press(b, '#game-bakery .game-tools .size[data-n="0"]');
      await b.until(`${SCREEN}.dataset.mode === 'free'`, 3000);
      const free = await state();
      await press(b, '#game-bakery .game-tools .size[data-n="1"]');
      const done2 = await b.until(`+${SCREEN}.dataset.served === 2 && ${READY}`, 8000) >= 0, after2 = await state();
      b.check('switched to free baking while a customer pays, the customer waits, and back with the customers, the paying goes on',
        free.served === 1 && free.paying === '1' && done2 && after2.coins === c0 + 4, JSON.stringify({ free, after2 }));
      // level 6: one coin counted into the jar, then she leaves; then another, and a reload
      await press(b, '#game-bakery .game-tools .size[data-n="6"]');
      await b.until(`${READY} && ${SCREEN}.dataset.level === '6' && !!${SCREEN}.dataset.order2`, 8000);
      const coins = `document.querySelectorAll('#game-bakery button.bk-coin').length`, full = `document.querySelectorAll('#game-bakery .bk-price i.full').length`;
      const change = async () => {
        await b.until(`${SCREEN}.dataset.phase === 'change' && ${coins} > 0`, 10000);
        await b.settle(`[...document.querySelectorAll('#game-bakery button.bk-coin')].map((e) => e.getBoundingClientRect().left)`);
      };
      const c6 = +(await data(b, 'coins'));
      ord = await json(b, 'order');
      await makeCake(b, ord);
      await press(b, '#game-bakery .bk-oven');
      await afterOven(b, ord);
      await change();
      const price = +(await data(b, 'price')), n0 = await b.ev(coins);
      await press(b, '#game-bakery button.bk-coin');
      await b.until(`${full} === 1`, 2000);
      await leave();
      const away6 = await state();
      await back();
      await change();
      const n1 = await b.ev(coins), f1 = await b.ev(full), price1 = +(await data(b, 'price'));
      await press(b, '#game-bakery button.bk-coin');
      await b.until(`${full} === 2`, 2000);
      await sleep(300);
      await b.reload();
      await b.until(`!!${SCREEN} && !${SCREEN}.hidden`, 8000);
      await change();
      const n2 = await b.ev(coins), f2 = await b.ev(full), reloaded = await state();
      for (let i = 0; i < 12 && await b.ev(coins); i++) await press(b, '#game-bakery button.bk-coin');
      const done6 = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 10000) >= 0, after6 = await state();
      b.check('level 6: left, or reloaded, part way through counting the coins, she comes back to the same price, the coins in the jar so far and the rest on the counter, and finishes paying: the price, once',
        away6.served === 0 && away6.paying === '1' && away6.coins === c6 + 1 && n1 === n0 - 1 && f1 === 1 && price1 === price && reloaded.served === 0 && n2 === n0 - 2 && f2 === 2 && done6 && after6.coins === c6 + price,
        JSON.stringify({ price, n0, away6, n1, f1, n2, f2, reloaded, after6 }));
    },
  },
  'bakery-turning': {
    about: 'Bakery: the iPad turned while things fly (the cake into the oven, out of it, and coins to the jar): each lands where the new layout puts it, never at the old place',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('#bakery');
      await b.until(`${READY} && !!${SCREEN}.dataset.order`, 8000);
      const turn = async () => { await b.rotate(); await b.frames(3); };
      const CAKE = `document.querySelectorAll('#game-bakery canvas.bk-layer')[1]`;
      // the cake's middle, against the oven's window, and against its own place on the counter
      const where = () => b.ev(`(() => { const c = ${CAKE}, r = c.getBoundingClientRect(), o = document.querySelector('#game-bakery .bk-oven').getBoundingClientRect(), s = document.querySelector('#game-bakery .play-stage').getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        return { inOven: x > o.left + o.width * 0.18 && x < o.right - o.width * 0.18 && y > o.top + o.height * 0.3 && y < o.top + o.height * 0.85,
          home: Math.abs(r.left - s.left - parseFloat(c.style.left)) < 2 && Math.abs(r.top - s.top - parseFloat(c.style.top)) < 2 && Math.abs(r.width - c.offsetWidth) < 2,
          moving: c.getAnimations().some((a) => a.playState === 'running') }; })()`);
      const c0 = +(await data(b, 'coins')), ord = await json(b, 'order');
      await makeCake(b, ord);
      await press(b, '#game-bakery .bk-oven');
      await b.until(`${SCREEN}.dataset.phase === 'baking'`, 2000);
      await sleep(200);
      const goingIn = await where();
      await turn();
      const inside = await where();
      // out of the oven: turned again on the way out
      await b.until(`${CAKE}.getAnimations().some((a) => a.playState === 'running')`, 4000);
      const goingOut = await where();
      await turn();
      const out = await where();
      b.check('turned as the cake goes into the oven, it bakes in the oven where it now is; turned as it comes out, it is at once on the counter where that now is',
        goingIn.moving && inside.inOven && !inside.moving && goingOut.moving && out.home && !out.moving, JSON.stringify({ goingIn, inside, goingOut, out }));
      // a coin on its way to the jar (after a birthday's candles, or the treats decorated)
      await afterOven(b, ord);
      await b.until(`!!document.querySelector('#game-bakery i.bk-coin')`, 6000);
      const flying = await b.ev(`document.querySelectorAll('#game-bakery i.bk-coin').length`);
      await turn();
      const off = await b.ev(`(() => { const s = document.querySelector('#game-bakery .play-stage').getBoundingClientRect(), j = document.querySelector('#game-bakery canvas.bk-layer').getBoundingClientRect();
        const jx = j.left - s.left + j.width / 2, jy = j.top - s.top + j.height * 0.3;
        return [...document.querySelectorAll('#game-bakery i.bk-coin')].map((e) => { const m = e.style.transform.match(/translate\\(([-\\d.]+)px, ([-\\d.]+)px\\)/), w = e.offsetWidth; return Math.round(Math.hypot(+m[1] + w / 2 - jx, +m[2] + w / 2 - jy)); }); })()`);
      const paid = await b.until(`+${SCREEN}.dataset.served === 1 && ${READY}`, 8000) >= 0;
      b.check('turned while a coin flies to the jar, no coin heads for where the jar was, and the customer pays just what they owe',
        flying > 0 && off.every((d) => d < 4) && paid && +(await data(b, 'coins')) === c0 + 2, JSON.stringify({ flying, off, coins: await data(b, 'coins') }));
    },
  },
};

// for the tests in bakery-more.mjs
export { SCREEN, data, json, KEY, sleep, READY, GRAB, FLAMES, press, tab, isTreat, makeCake, makeTreat, decorate, afterOven, serveOne, throughParty };
