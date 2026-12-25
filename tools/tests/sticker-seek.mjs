// Sticker Seek: I-spy in a sticker scene, with a card of three things to find.
import fs from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = (k) => `paintpots:v2:game:sticker-seek:${k}`;
const STAGE = `document.querySelector('#game-sticker-seek .play-stage')`;
const found = (b) => b.ev(`+${STAGE}.dataset.found`);
const playing = (b, ms = 10000) => b.until(`${STAGE}?.dataset.state === 'play' && !document.getElementById('game-sticker-seek').hidden && document.querySelector('#game-sticker-seek .ss-scene').width > 0`, ms);
// Does sticker element e fit card place s? The card says what it wants: id:bunny, kind:animal or feat:pink:small.
const FITS = `const fits = (s, e) => { const [t, a, z] = s.dataset.want.split(':'); return t === 'id' ? e.dataset.id === a : t === 'kind' ? e.dataset.kinds.split(' ').includes(a) : e.dataset.colour === a && e.dataset.size === z; };
  const items = [...document.querySelectorAll('#game-sticker-seek .ss-item')].filter((e) => !e.hidden && !e.classList.contains('flying'));
  const slots = [...document.querySelectorAll('#game-sticker-seek .ss-slot:not([data-got])')];
  const at = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: +e.dataset.k }; };`;
// A sticker that fits a place still empty on the card, and one that fits none.
const match = (b) => b.ev(`(() => { ${FITS} for (const s of slots) { const e = items.find((i) => fits(s, i)); if (e) return at(e); } return null; })()`);
const misfit = (b) => b.ev(`(() => { ${FITS} const all = [...document.querySelectorAll('#game-sticker-seek .ss-slot')]; const e = items.find((i) => !all.some((s) => fits(s, i))); return e ? at(e) : null; })()`);
async function fillCard(b) {
  let n = 0;
  for (; n < 6; n++) { const p = await match(b); if (!p) break; await b.tap(p.x, p.y); }
  return n;
}
const fits = `(() => { const s = ${STAGE}.getBoundingClientRect(); return [...document.querySelectorAll('#game-sticker-seek .ss-scene, #game-sticker-seek .ss-card')].every((e) => {
  const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }) && document.documentElement.scrollWidth <= innerWidth; })()`;
const places = `[...document.querySelectorAll('#game-sticker-seek .ss-item')].map((e) => e.dataset.id + (e.hidden ? '-' : '+')).join()`;

export default {
  'sticker-seek': {
    about: 'Each level: a sticker that is not on the card stays put, each one that is flies into the card, and a full card ends the round',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      await b.open('?play#sticker-seek/meadow');
      b.check('it opens on the scene in its address, with the card beside or under it', await playing(b) >= 0 && await b.ev(`${STAGE}.dataset.scene === 'meadow'`) && await b.ev(fits));
      b.check('the easiest level is first: 15 stickers, and the card shows three of them',
        (await b.ev(`document.querySelector('#game-sticker-seek .size[aria-checked="true"]').dataset.n`)) === '4' &&
        await b.ev(`document.querySelectorAll('#game-sticker-seek .ss-item').length === 15 && [...document.querySelectorAll('#game-sticker-seek .ss-slot')].every((s) => s.dataset.want.startsWith('id:'))`));
      const no = await misfit(b);
      await b.tap(no.x, no.y);
      b.check('a sticker that is not on the card stays in the scene', await found(b) === 0 && await b.ev(`!document.querySelectorAll('#game-sticker-seek .ss-item')[${no.k}].hidden`));
      const yes = await match(b);
      await b.tap(yes.x, yes.y);
      await b.tap(yes.x, yes.y);
      const landed = await b.until(`document.querySelectorAll('#game-sticker-seek .ss-slot.got').length === 1 && document.querySelectorAll('#game-sticker-seek .ss-item')[${yes.k}].hidden`, 3000);
      b.check('one that is on the card flies into it, once', landed >= 0 && await found(b) === 1, `${landed} ms`);
      await fillCard(b);
      b.check('a full card ends the round, with the well-done panel', await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('#game-sticker-seek .done').hidden && document.querySelectorAll('#game-sticker-seek .ss-slot.got').length === 3`, 4000) >= 0);
      for (const [n, count, kinds] of [[5, 20, ['id', 'kind']], [6, 26, ['feat']]]) {
        const c = await b.at(`#game-sticker-seek .size[data-n="${n}"]`);
        await b.tap(c.x, c.y);
        await playing(b);
        const card = await b.ev(`[...document.querySelectorAll('#game-sticker-seek .ss-slot')].map((s) => s.dataset.want)`);
        b.check(`level ${n}: ${count} stickers, and a card that asks by ${n === 5 ? 'kind or count' : 'size and colour'}`,
          await b.ev(`document.querySelectorAll('#game-sticker-seek .ss-item').length === ${count}`) && card.every((w) => kinds.includes(w.split(':')[0])), card.join(', '));
        const wrong = await misfit(b);
        if (wrong) { await b.tap(wrong.x, wrong.y); }
        const taps = await fillCard(b);
        b.check(`level ${n} can be finished${wrong ? ', and a wrong sticker counts nothing' : ''}`, await b.until(`${STAGE}.dataset.state === 'done'`, 4000) >= 0 && taps === 3, `${taps} taps`);
      }
      const again = await b.at('#game-sticker-seek .done .btn.primary');
      await b.tap(again.x, again.y);
      b.check('"Play again" deals a new round', await playing(b) >= 0 && await found(b) === 0);
      await b.reload();
      b.check('the level she picked is remembered', await playing(b) >= 0 && (await b.ev(`document.querySelector('#game-sticker-seek .size[aria-checked="true"]').dataset.n`)) === '6');
    },
  },
  'sticker-seek-keep': {
    about: 'A round survives leaving, a reload and a turn of the iPad; a hint after a quiet spell; the card speaks; lost touches; broken storage',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true'); localStorage.setItem('${KEY('level')}', '5')`);
      await b.open('?keep#sticker-seek/space');
      await playing(b);
      let p = await match(b);
      await b.tap(p.x, p.y);
      await b.until(`!document.querySelector('#game-sticker-seek .ss-item.flying')`, 3000);
      const before = await b.ev(places), card = await b.ev(`[...document.querySelectorAll('#game-sticker-seek .ss-slot')].map((s) => s.dataset.want + s.classList.contains('got')).join()`);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('leaving empties its drawings', await b.ev(`[...document.querySelectorAll('#game-sticker-seek canvas')].every((c) => c.width === 0)`));
      await b.ev(`location.hash = 'sticker-seek'`);
      const back = await playing(b), now = await b.ev(places);
      b.check('coming back, the same round is there, one found', back >= 0 && await found(b) === 1 && now === before, `${back} ms, ${await found(b)} found, ${now === before ? 'same' : now + ' vs ' + before}`);
      await b.reload();
      b.check('after a reload too: the same stickers and the same card', await playing(b) >= 0 && await found(b) === 1 && (await b.ev(places)) === before &&
        (await b.ev(`[...document.querySelectorAll('#game-sticker-seek .ss-slot')].map((s) => s.dataset.want + s.classList.contains('got')).join()`)) === card);
      // the card's places speak when tapped (the page is silent here; this just must not break anything)
      const slot = await b.at('#game-sticker-seek .ss-slot');
      await b.tap(slot.x, slot.y);
      // left alone, a sticker that fits wiggles in a ring of light
      const hint = await b.until(`!!document.querySelector('#game-sticker-seek .ss-ping')`, 14000);
      b.check('after a quiet spell, a sticker that fits the card glows', hint >= 0, `${hint} ms`);
      // turned mid-round
      await b.rotate();
      await b.frames(3);
      await b.settle(`document.querySelector('#game-sticker-seek .ss-scene').getBoundingClientRect().width`);
      const fit1 = await b.ev(fits);
      // a lost touch, then a finger still finds one
      await b.ev(`__pe('pointerdown', 4242, 3, 3, true, ${STAGE})`);
      p = await match(b);
      await b.tap(p.x, p.y);
      const two = await b.until(`+${STAGE}.dataset.found === 2`, 1000) >= 0;
      await b.rotate();
      await b.frames(3);
      await b.settle(`document.querySelector('#game-sticker-seek .ss-scene').getBoundingClientRect().width`);
      b.check('turned halfway, the scene and the card fit, and taps still find stickers, both ways up', fit1 && two && await b.ev(fits), `fits ${fit1}, found ${await found(b)}`);
      await fillCard(b);
      b.check('and the card can be filled', await b.until(`${STAGE}.dataset.state === 'done'`, 4000) >= 0);
      // broken saved data, key by key
      const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]',
        '{"scene":"meadow","level":5,"items":[{"id":"bunny","x":5,"y":5,"s":12,"r":0,"got":0}],"slots":[{"t":"id","id":"bunny"},{"t":"kind","kind":"x"},{}]}',
        '{"scene":"meadow","level":4,"items":[{"id":"bunny","x":5,"y":5,"s":12,"r":0,"got":-1},{"id":"star","x":50,"y":50,"s":12,"r":0,"got":-1},{"id":"car","x":80,"y":30,"s":12,"r":0,"got":-1}],"slots":[{"t":"id","id":"frog"},{"t":"id","id":"star"},{"t":"id","id":"car"}]}'];
      const bad = [];
      for (const [i, v] of BROKEN.entries()) {
        await b.ev(`localStorage.clear(); ['round', 'level', 'scene', 'taught'].forEach((k) => localStorage.setItem('paintpots:v2:game:sticker-seek:' + k, ${JSON.stringify(v)}))`);
        await b.open(`?broken=${i}#sticker-seek`);
        const ok = await playing(b) >= 0 && !!(await match(b));
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v.slice(0, 40)} → ${errs[0] || 'not playable'}`);
      }
      b.check(`saved data holding ${BROKEN.length} broken values still deals a round that can be won`, !bad.length, bad.join('; '));
      // the first time, a hand shows what to do
      await b.ev('localStorage.clear()');
      await b.open('?first#sticker-seek');
      await playing(b);
      b.check('the first time, a hand shows which sticker to tap', await b.until(`!!document.querySelector('.hand')`, 4000) >= 0);
    },
  },
  'sticker-seek-colours': {
    about: 'Sticker Seek at 6+: no sticker a child might call by a colour asked for is turned away; left just as the card fills up, its sticker is hers, once',
    quick: true,
    async run(b) {
      const src = fs.readFileSync(new URL('../../games/sticker-seek.js', import.meta.url), 'utf8');
      const html = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), ids = [...src.match(/const NAMES = \{([\s\S]*?)\n\};/)[1].matchAll(/(?:^|[\s,{])'?([a-z-]+)'?: \[/g)].map((m) => m[1]);
      const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const { makeRound, COLOUR_OF } = new Function('STICKS', 'shuffle', 'gameStore', 'ART_DATA', `${src.slice(0, src.indexOf('/* ---------- saving: a round left halfway'))}\nreturn { makeRound, COLOUR_OF };`)(
        new Map(ids.filter((id) => html.includes(`"id":"${id}"`)).map((id) => [id, {}])), mix, () => ({ get: (k, f = null) => f, set() {} }), { scenes: [{ id: 'meadow' }, { id: 'sea' }] });
      // the colours a child might name for the stickers with no one colour of their own, by eye
      const LOOKS = { butterfly: ['pink'], cupcake: ['pink', 'blue'], 'ice-cream': ['pink'], train: ['red', 'blue'], rocket: ['red'], house: ['red'], wand: ['yellow'], castle: ['pink'],
        unicorn: ['pink'], ball: ['red', 'yellow', 'blue'], kite: ['red', 'yellow', 'green', 'blue'], rainbow: ['red', 'yellow', 'green', 'blue'] };
      const bad = new Set(), N = 400;
      let least = 99, most = 0;
      for (let k = 0; k < N; k++) {
        const R = makeRound(6, 'meadow'), n = new Set(R.items.map((it) => it.id)).size;
        least = Math.min(least, n);
        most = Math.max(most, R.items.length);
        R.slots.forEach((s) => R.items.forEach((it) => { if (it.z === s.size && COLOUR_OF[it.id] !== s.colour && (LOOKS[it.id] || []).includes(s.colour)) bad.add(`${it.id} for something ${s.colour}`); }));
      }
      b.check(`in ${N} rounds at 6+, no sticker in a colour asked for is one the card won't take`, !bad.size, [...bad].join(', '));
      b.check('and each still has 26 stickers, of many kinds', most === 26 && least >= 14, `${least} kinds or more, of ${ids.length}`);
      // the last one found, and away before the well-done panel
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('taught')}', 'true')`);
      await b.open('?leave#sticker-seek/meadow');
      await playing(b);
      const book = () => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'sticker-seek').length`);
      await fillCard(b);
      const early = await b.ev(`document.querySelector('#game-sticker-seek .done').hidden`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await book();
      await b.ev(`location.hash = 'sticker-seek'`);
      const done = await b.until(`${STAGE}.dataset.state === 'done' && !document.querySelector('#game-sticker-seek .done').hidden`, 5000) >= 0;
      await sleep(1300);
      b.check('left just as the card fills up, the sticker is hers, and back again the round is done with no other', early && kept === 1 && done && await book() === 1, `early ${early}, ${kept}, done ${done}, ${await book()}`);
    },
  },
};
