// Mix-a-Color (games/mix-a-color.js), played with fingers on an iPad. The recipes are what a grown-up would know.
const MX = '#game-mix-a-color';
const KEY = (k) => `paintpots:v2:game:mix-a-color:${k}`;
const RECIPES = {
  orange: { r: 1, y: 1 }, green: { y: 1, b: 1 }, purple: { r: 1, b: 1 },
  'pale-pink': { r: 1, w: 2 }, 'sky-blue': { b: 1, w: 1 }, mint: { y: 1, b: 1, w: 2 }, lilac: { r: 1, b: 1, w: 2 }, peach: { r: 1, y: 1, w: 2 }, cream: { y: 1, w: 1 },
  brown: { r: 1, y: 1, b: 1 }, olive: { r: 1, y: 2, b: 1 }, pink: { r: 1, w: 1 }, grey: { w: 2, k: 1 }, 'dark-green': { y: 1, b: 1, k: 1 },
};
const READY = `!!document.querySelector('${MX} .mx-pot') && document.querySelector('${MX} .mx-bowl').width > 0 && !!document.querySelector('${MX} .play-stage').dataset.target`;
const TARGET = `document.querySelector('${MX} .play-stage').dataset.target`;
const COLOR = `document.querySelector('${MX} .mx-bowl').dataset.color`;
const MADE = `document.querySelectorAll('${MX} .mx-card.made').length`;
const DONE = `!!document.querySelector('${MX} .done:not([hidden])')`;
const at = (b, sel) => b.ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.closest('[hidden]')) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
const bowl = (b) => b.ev(`(() => { const r = document.querySelector('${MX} .mx-bowl').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.width * 0.42, w: r.width }; })()`);

async function tapPot(b, k) {
  await b.settle(`document.querySelector('${MX} .mx-pot[data-pot="${k}"]').style.translate`, 1500);
  const p = await at(b, `${MX} .mx-pot[data-pot="${k}"]`);
  await b.tap(p.x, p.y);
  await b.frames(2);
}
// a finger round the bowl twice; and again if the paint isn't mixed yet (a slow page can merge finger moves)
async function stir(b) {
  for (let k = 0; k < 2; k++) {
    const c = await bowl(b), pts = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 12) * Math.PI * 2; pts.push([c.x + Math.cos(a) * c.w * 0.25, c.y + Math.sin(a) * c.w * 0.07]); }
    await b.swipe(pts, 1);
    if (await b.until(`${COLOR} !== '' || ${MADE} > 0`, 1500) >= 0) return;
  }
}
async function emptyBowl(b) {
  const e = await at(b, `${MX} .mx-empty`);
  await b.tap(e.x, e.y);
  await b.until(`${COLOR} === ''`, 3000);
  await b.frames(3);
}
// pick the pots first on the hardest level
async function guess(b, rec) {
  if (!(await at(b, `${MX} .mx-go`))) return;
  for (const k of Object.keys(rec)) await tapPot(b, k);
  const g = await at(b, `${MX} .mx-go`);
  await b.tap(g.x, g.y);
  await b.frames(2);
}
// make the colour asked for: pour its recipe, stir, and wait for the picture to fill
async function makeOne(b) {
  const t = await b.ev(TARGET), rec = RECIPES[t], made = await b.ev(MADE);
  if (await b.ev(`${COLOR} !== ''`)) await emptyBowl(b);
  await guess(b, rec);
  for (const [k, n] of Object.entries(rec)) for (let i = 0; i < n; i++) await tapPot(b, k);
  await stir(b);
  return (await b.until(`${MADE} > ${made} && (${TARGET} !== ${JSON.stringify(t)} || ${DONE})`, 5000)) >= 0;
}

export default {
  'mix-a-color': {
    about: 'Mix-a-Color: drops poured and stirred make the colour, a wrong paint gets an uh-oh, the picture fills, the colour joins the palette, three make a round',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?mx#mix-a-color');
      await b.until(READY, 10000);
      b.check('it opens on the easiest level, with red, yellow, blue and white', await b.ev(`document.querySelector('${MX} .size[aria-checked="true"]')?.dataset.n === '1' && [...document.querySelectorAll('${MX} .mx-pot')].map((e) => e.dataset.pot).join('') === 'rybw'`));
      const t = await b.ev(TARGET), rec = RECIPES[t];
      // a paint that doesn't belong: the bowl says uh-oh, nothing fills, and emptying it starts over
      const wrong = ['r', 'y', 'b'].find((k) => !rec[k]);
      await tapPot(b, Object.keys(rec)[0]);
      await tapPot(b, wrong);
      await stir(b);
      await b.frames(5);
      b.check('stirred, the wrong colour fills nothing', (await b.ev(MADE)) === 0 && (await b.ev(TARGET)) === t && (await b.ev(COLOR)) !== '');
      await emptyBowl(b);
      b.check('emptying the bowl starts over', (await b.ev(COLOR)) === '');
      // poured but not stirred, the colour isn't made yet
      const [k1, k2] = Object.keys(rec);
      await tapPot(b, k1);
      // the second paint dragged from its pot over the bowl
      const p = await at(b, `${MX} .mx-pot[data-pot="${k2}"]`), c = await bowl(b);
      await b.swipe([[p.x, p.y], [c.x, c.y - 10]], 10);
      await b.frames(5);
      b.check('nothing is made until it is stirred', (await b.ev(MADE)) === 0 && (await b.ev(COLOR)) === '');
      await stir(b);
      const ok = await b.until(`${MADE} === 1`, 5000) >= 0;
      b.check(`stirring ${t} makes it: the picture fills and the colour joins the palette`, ok && await b.until(`document.querySelectorAll('${MX} .mx-palette i:not(.none)').length === 1`, 3000) >= 0);
      b.check('then the next colour is asked for', await b.until(`${TARGET} !== ${JSON.stringify(t)}`, 4000) >= 0);
      const two = await makeOne(b), three = await makeOne(b);
      b.check('three colours make a round, with the well-done row', two && three && await b.until(DONE, 4000) >= 0 && (await b.ev(MADE)) === 3);
      await b.until(`document.getElementById('fx').hidden`, 5000);
      const next = await at(b, `${MX} .done .btn.primary`);
      await b.tap(next.x, next.y);
      b.check('More colours starts a new round', await b.until(`!(${DONE}) && ${MADE} === 0 && ${READY}`, 5000) >= 0);
    },
  },
  'mix-a-color-levels': {
    about: 'Mix-a-Color: on the middle level the amount of white matters; on the hardest she picks the pots first, and only those pour',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?mx#mix-a-color');
      await b.until(READY, 10000);
      const two = await at(b, `${MX} .size[data-n="2"]`);
      await b.tap(two.x, two.y);
      await b.until(`document.querySelector('${MX} .size[aria-checked="true"]')?.dataset.n === '2' && ${READY}`, 5000);
      // too much or too little white isn't it; the right amount is
      const t = await b.ev(TARGET), rec = RECIPES[t];
      for (const [k, n] of Object.entries(rec)) for (let i = 0; i < (k === 'w' ? n + 2 : n); i++) await tapPot(b, k);
      await stir(b);
      await b.frames(5);
      const pale = (await b.ev(MADE)) === 0;
      await emptyBowl(b);
      b.check(`${t} with too much white isn't ${t}`, pale);
      b.check(`${t} with the right amount of white is`, await makeOne(b));
      await makeOne(b);
      await makeOne(b);
      b.check('the middle level can be won', await b.until(DONE, 4000) >= 0);
      // the hardest level: the pots start shut, and she picks the ones she'll need
      await b.ev(`localStorage.setItem('${KEY('level')}', '3'); localStorage.removeItem('${KEY('round')}')`);
      await b.reload();
      await b.until(READY, 10000);
      const shut = await b.ev(`[...document.querySelectorAll('${MX} .mx-pot')].map((e) => e.dataset.pot + (e.classList.contains('mx-shut') ? '-' : '+')).join(' ')`);
      b.check('the hardest level is remembered, has black too, and its pots start shut', shut === 'r- y- b- w- k-', shut);
      const t3 = await b.ev(TARGET), rec3 = RECIPES[t3];
      await tapPot(b, Object.keys(rec3)[0]);
      b.check('tapping a shut pot picks it, and pours nothing', (await b.ev(`document.querySelector('${MX} .mx-pot.mx-pick')?.dataset.pot`)) === Object.keys(rec3)[0] && (await b.ev(COLOR)) === '');
      await tapPot(b, Object.keys(rec3)[0]);
      await guess(b, rec3);
      const other = ['r', 'y', 'b', 'w', 'k'].find((k) => !rec3[k]);
      await tapPot(b, other);
      await stir(b);
      b.check('after picking, a pot she left shut pours nothing', (await b.ev(COLOR)) === '');
      b.check(`and the ones she picked make ${t3}`, await makeOne(b));
      await makeOne(b);
      await makeOne(b);
      b.check('the hardest level can be won', await b.until(DONE, 4000) >= 0);
    },
  },
  'mix-a-color-keep': {
    about: 'Mix-a-Color keeps its round, bowl and palette when she leaves, reloads or turns the iPad, survives a lost touch, and opens with junk in its storage',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?mx#mix-a-color');
      await b.until(READY, 10000);
      await makeOne(b);
      const t = await b.ev(TARGET), k = Object.keys(RECIPES[t])[0];
      await tapPot(b, k);
      await stir(b);
      const color = await b.ev(COLOR);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await b.ev(`location.hash = 'mix-a-color'`);
      await b.until(READY, 5000);
      b.check('leaving and coming back keeps the round and the paint in the bowl', (await b.ev(MADE)) === 1 && (await b.ev(TARGET)) === t && (await b.ev(COLOR)) === color);
      await b.reload();
      await b.until(READY, 10000);
      await b.frames(3);
      b.check('a reload keeps them too, and the palette', (await b.ev(MADE)) === 1 && (await b.ev(TARGET)) === t && (await b.ev(COLOR)) === color &&
        (await b.ev(`document.querySelectorAll('${MX} .mx-palette i:not(.none)').length`)) === 1);
      // turned sideways: everything on screen, and it can be finished
      await b.rotate();
      await b.frames(3);
      const fits = await b.ev(`[...document.querySelectorAll('${MX} .mx-pot, ${MX} .mx-card, ${MX} .mx-bowl, ${MX} .mx-empty, ${MX} .mx-palette')].every((e) => {
        const r = e.getBoundingClientRect(); return r.left >= -1 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })`);
      b.check('turned sideways, the pots, pictures, bowl and palette fit the screen', fits);
      // a finger whose lift was lost, then real taps
      const st = await b.box('game-mix-a-color');
      await b.ev(`__pe('pointerdown', 4646, ${st.x + st.w / 2}, ${st.y + st.h / 2}, true, document.querySelector('${MX} .play-stage'))`);
      const a = await makeOne(b), c = await makeOne(b);
      b.check('after a lost touch, fingers still finish the round', a && c && await b.until(DONE, 4000) >= 0);
      await b.rotate();
      await b.frames(3);
      b.check('turned back, the well-done row and the pots fit', await b.ev(`[...document.querySelectorAll('${MX} .mx-pot, ${MX} .done')].every((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; })`));
      const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"lvl":1,"items":[{"t":"orange","pic":"frog"},null,7],"cur":9}',
        '{"lvl":1,"items":[{"t":"orange","pic":"carrot","made":"red"},{"t":"orange","pic":"pumpkin"},{"t":"green","pic":"frog"}],"cur":0}', '["#zzz", 5, "#123456"]', '{"r":-3,"y":"x","b":99,"w":2.5}'];
      const bad = [];
      for (const [i, val] of BROKEN.entries()) {
        await b.ev(`localStorage.clear(); ['level', 'palette', 'round', 'bowl'].forEach((k) => localStorage.setItem('paintpots:v2:game:mix-a-color:' + k, ${JSON.stringify(val)}))`);
        await b.open(`?junk=${i}#mix-a-color`);
        if (await b.until(READY, 5000) < 0) { bad.push(`${val}: doesn't open`); continue; }
        await emptyBowl(b).catch(() => {});
        await tapPot(b, 'r');
        await tapPot(b, 'y');
        await stir(b);
        if ((await b.ev(COLOR)) === '' && (await b.ev(MADE)) === 0) bad.push(`${val}: can't play`);
        const errs = b.takeErrors();
        if (errs.length) bad.push(`${val}: ${errs[0]}`);
      }
      b.check(`with ${BROKEN.length} kinds of junk in its storage, it opens, and drops poured and stirred mix`, !bad.length, bad.join('; '));
    },
  },
  'mix-a-color-sticker': {
    about: 'The last color mixed earns the round\'s sticker at once, so leaving before the well-done row keeps it, and the row brings no second one',
    quick: true,
    async run(b) {
      const sticks = `(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]') || []).filter((x) => x.from === 'mix-a-color').length`;
      const made = '#FF8C1A';
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('level')}', '1'); localStorage.setItem('${KEY('round')}', ${JSON.stringify(JSON.stringify({ lvl: 1, items: [{ t: 'orange', pic: 'carrot', made }, { t: 'green', pic: 'frog', made }, { t: 'purple', pic: 'grapes', made: null }], cur: 2 }))})`);
      await b.open('?mx#mix-a-color');
      await b.until(READY, 10000);
      const two = await b.ev(MADE);
      for (const k of ['r', 'b']) await tapPot(b, k);
      await stir(b);
      await b.until(`${MADE} === 3`, 4000);
      const [early, row] = await b.ev(`[${sticks}, ${DONE}]`);
      b.check('the last color is mixed: the sticker is hers before the well-done row', two === 2 && early === 1 && !row, `${early} stickers, row ${row}`);
      await b.until(DONE, 5000);
      await b.frames(3);
      b.check('the well-done row brings no second one', await b.ev(DONE) && await b.ev(sticks) === 1, `${await b.ev(sticks)}`);
    },
  },
};
