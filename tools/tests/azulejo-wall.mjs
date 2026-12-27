// Tile Wall, played by finger on an iPad: one tap on the tile changing the whole wall, each level won, the turned
// tiles, the page of patterns, the gallery, and the game surviving leaving, a reload, a turn of the iPad, a palm and broken saved data. And
// the tiles themselves: their lines meet across the wall, and each area has room for a small finger.
import { fileURLToPath } from 'node:url';

const S = '#game-azulejo-wall', ST = `${S} .play-stage`;
const KEY = 'paintpots:v2:game:azulejo-wall:';
const shotFile = (name) => fileURLToPath(new URL(`../out/azulejo-wall-${name}.png`, import.meta.url));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const data = (b, k) => b.ev(`document.querySelector('${ST}').dataset.${k}`);
const ready = (b) => b.until(`!document.querySelector('${S}').hidden && document.querySelectorAll('${ST} .az-cell .az-area').length > 0 && document.querySelector('${ST} .az-big').offsetWidth > 100`, 10000);
const won = (b, ms = 8000) => b.until(`document.querySelector('${ST}').dataset.phase === 'won' && !document.querySelector('${S} .done').hidden`, ms);
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'azulejo-wall').length; } catch (e) { return -1; } })()`);
const walls = (b) => b.ev(`JSON.parse(localStorage.getItem('${KEY}walls') || '[]')`);
const save = (b, o) => b.ev(`Object.entries(${JSON.stringify(o)}).forEach(([k, v]) => localStorage.setItem('${KEY}' + k, JSON.stringify(v)))`);
async function tap(b, sel) {
  const q = JSON.stringify(sel);
  await b.settle(`(() => { const e = document.querySelector(${q}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; })()`, 1500);
  const p = await b.at(sel);
  if (!p) throw new Error('nothing to tap at ' + sel);
  await b.tap(p.x, p.y);
}
const areaAt = (b, a) => b.ev(`(() => { const e = document.querySelector('${ST} .az-big [data-a="${a}"]'), r = document.querySelector('${ST} .az-big').getBoundingClientRect(), [x, y] = e.dataset.at.split(',').map(Number); return { x: r.left + x * r.width / 100, y: r.top + y * r.height / 100 }; })()`);
const pick = async (b, k) => { const p = await b.at(`${ST} .az-paint[data-paint="${k}"]`); await b.tap(p.x, p.y); };
const paint = async (b, a, k) => { if (k) await pick(b, k); const p = await areaAt(b, a); await b.tap(p.x, p.y); };
const paintAll = async (b, p) => { for (let a = 0; a < p.length; a++) await paint(b, a, p[a]); };
// The paint of an area on each of the 16 tiles of the wall, as one string if they're all the same.
const onWall = (b, a) => b.ev(`[...new Set([...document.querySelectorAll('${ST} .az-cell [data-a="${a}"]')].map((e) => e.getAttribute('fill')))].join()`);
const onTile = (b, a) => b.ev(`document.querySelector('${ST} .az-big [data-a="${a}"]').getAttribute('fill')`);
const offs = (b) => b.ev(`[...document.querySelectorAll('${ST} .az-cell')].map((e) => [+e.dataset.k, +e.dataset.off]).filter((x) => x[1])`);
const tapCell = async (b, k) => { const p = await b.at(`${ST} .az-cell[data-k="${k}"]`); await b.tap(p.x, p.y); };
const turnAll = async (b, skip = 0) => { for (const [k, off] of (await offs(b)).slice(skip)) for (let n = off; n < 4; n++) await tapCell(b, k); };
const level = async (b, n) => { await tap(b, `${S} .tools .size[data-n="${n}"]`); await b.until(`document.querySelector('${ST}').dataset.level === '${n}'`, 3000); };
const leave = async (b) => { await b.ev(`location.hash = ''`); await b.until(`!document.getElementById('hub-screen').hidden`, 3000); };
const comeBack = async (b) => { await b.ev(`location.hash = 'azulejo-wall'`); await ready(b); };
// The page of patterns: opened, and one of them tapped.
const patterns = async (b) => { await tap(b, `${S} .az-tiles-btn`); await b.until(`document.querySelectorAll('${ST} .az-pic').length > 0`, 2000); };
const choose = async (b, d) => { await patterns(b); await tap(b, `${ST} .az-pic[data-d="${d}"]`); await b.until(`document.querySelector('${ST} .az-gallery').hidden`, 2000); };
const areas = (b) => b.ev(`document.querySelectorAll('${ST} .az-big .az-area').length`);

export default {
  'azulejo-wall': {
    about: 'Tile Wall by finger: one tap on the tile changes the same area on all 16 tiles of the wall; each level won, with the four turned tiles at 2 and the wall to copy at 3, and a sticker each',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.open('?wall#azulejo-wall');
      await ready(b);
      b.check('the easiest level opens first, with a bare tile of 3 to 5 areas and no gallery yet', await data(b, 'level') === '1' && /^-{3,5}$/.test(await data(b, 'paints')) && await b.ev(`document.querySelector('${S} .az-gallery-btn').hidden`), await data(b, 'paints'));
      const hinted = await b.until(`!!document.querySelector('.hand[data-kind="tap"]')`, 6000) >= 0;
      b.check('a hand shows her where to tap the first time', hinted);
      await patterns(b);
      b.check('the page of patterns shows the twelve of the level, none finished', await b.ev(`document.querySelectorAll('${ST} .az-pic').length === 12 && !document.querySelector('${ST} .az-star')`));
      await tap(b, `${ST} .az-pic[data-d="petal"]`);
      b.check('a tapped one opens, bare', await b.until(`document.querySelector('${ST}').dataset.tile === 'petal' && document.querySelector('${ST} .az-gallery').hidden`, 2000) >= 0 && await data(b, 'paints') === '----');
      // one tap
      const clay = await onWall(b, 2);
      await paint(b, 2, 'y');
      const y = await onWall(b, 2);
      b.check('one tap on the tile changes that area on every tile of the wall', y === await onTile(b, 2) && y !== clay && !y.includes(','), `${clay} -> ${y}`);
      b.check('and no other area', await onWall(b, 1) === clay);
      await paint(b, 2, 'b');
      b.check('another paint changes it again', await onWall(b, 2) !== y && (await data(b, 'paints')).startsWith('--b'), await data(b, 'paints'));
      // a finger that brushes over the tile, as with a paintbrush
      await pick(b, 'g');
      const p0 = await areaAt(b, 3);
      await b.swipe([[p0.x, p0.y], [p0.x - 90, p0.y - 90]], 6);
      b.check('a brush of the finger paints the area where it began', (await data(b, 'paints'))[3] === 'g', await data(b, 'paints'));
      const s0 = await earned(b);
      await paint(b, 0, 'w');
      b.check('with one area bare, it is not done', await data(b, 'phase') === 'paint');
      await paint(b, 1, 'y');
      b.check('level 1: every area painted finishes the wall', await won(b) >= 0);
      b.check('and earns one sticker', await earned(b) === s0 + 1, `${s0} -> ${await earned(b)}`);
      b.check('the wall hangs in the gallery', (await walls(b)).length === 1 && await b.ev(`!document.querySelector('${S} .az-gallery-btn').hidden`));
      await b.shot(shotFile('1'));
      await paint(b, 2, 'p');
      b.check('a finished wall can still be changed, and it changes in the gallery too', (await walls(b))[0].p[2] === 'p' && await earned(b) === s0 + 1);
      const tile = await data(b, 'tile');
      await tap(b, `${S} .done .btn.primary`);
      b.check('Next wall is another tile, bare', await b.until(`document.querySelector('${ST}').dataset.phase === 'paint'`, 3000) >= 0 && await data(b, 'tile') !== tile && /^-+$/.test(await data(b, 'paints')));
      // level 2: painted, then four turned tiles
      await level(b, 2);
      b.check('level 2 opens with 6 areas', await areas(b) === 6, String(await areas(b)));
      await choose(b, 'rose');
      const n = await areas(b);
      await paintAll(b, 'sygbcpwy'.slice(0, n));
      b.check('painted, four tiles come out turned wrong', await b.until(`document.querySelector('${ST}').dataset.phase === 'turn' && document.querySelectorAll('${ST} .az-cell:not([data-off="0"])').length === 4`, 4000) >= 0, JSON.stringify(await offs(b)));
      const four = await offs(b);
      b.check('one in each rosette', new Set(four.map(([k]) => (k % 4 >> 1) + 2 * (k >> 3))).size === 4);
      const good = [...Array(16).keys()].find((k) => !four.some((x) => x[0] === k));
      await tapCell(b, good);
      b.check('a tap on a tile that lies right leaves it', (await offs(b)).length === 4 && await b.ev(`document.querySelector('${ST} .az-cell[data-k="${good}"]').dataset.off`) === '0');
      const [k0, off0] = four.find((x) => x[1] < 3);
      await tapCell(b, k0);
      b.check('a tap turns a tile a quarter', await b.ev(`document.querySelector('${ST} .az-cell[data-k="${k0}"]').dataset.off`) === String(off0 + 1), `${off0} quarters off, then ${await b.ev(`document.querySelector('${ST} .az-cell[data-k="${k0}"]').dataset.off`)}`);
      await b.shot(shotFile('2'));
      await turnAll(b, 1);
      b.check('three put right: not done yet', await data(b, 'off') === '1' && await data(b, 'phase') === 'turn', await data(b, 'off'));
      await turnAll(b);
      b.check('level 2: all four put right finishes the wall', await won(b) >= 0 && await earned(b) === s0 + 2);
      const lie = await b.settle(`[...document.querySelectorAll('${ST} .az-tile')].map((e) => ((parseFloat(getComputedStyle(e).rotate) || 0) / 90) % 4)`);
      b.check('and every tile lies as its rosette needs', lie.join('') === '0101323201013232', lie.join(''));
      // level 3: a wall to copy
      await level(b, 3);
      const target = await data(b, 'target');
      b.check('level 3 shows a finished wall to copy', target.length >= 3 && await b.ev(`document.querySelector('${ST} .az-model').offsetWidth > 100 && document.querySelectorAll('${ST} .az-model [data-a="0"]').length === 16`), target);
      await paintAll(b, 'r' + target.slice(1));
      await pause(300);
      b.check('an area in another paint just stays: all painted, not done', await data(b, 'phase') === 'paint' && (await data(b, 'paints')) === 'r' + target.slice(1));
      await b.shot(shotFile('3'));
      await paint(b, 0, target[0]);
      b.check('level 3: the same paints as the wall to copy finish it', await won(b) >= 0 && await earned(b) === s0 + 3);
      b.check('the level is remembered, and three walls are kept', await b.ev(`localStorage.getItem('${KEY}level')`) === '3' && (await walls(b)).length === 3);
    },
  },
  'azulejo-wall-keeps': {
    about: 'Tile Wall keeps a half-painted tile, the turned tiles and a finished wall over leaving, a reload and a turn of the iPad; leaving at the moment of winning keeps the sticker, only one; broken saved data gives a fresh start',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await save(b, { level: 1, r1: { i: 1 }, r2: { d: 'rose' } });   // r1 as it was kept before there were more tiles
      await b.open('?keeps#azulejo-wall');
      await ready(b);
      await paint(b, 1, 'c');
      b.check('a wall kept by its place in the first list is still that one', await data(b, 'tile') === 'spark', await data(b, 'tile'));
      const mid = [await data(b, 'tile'), await data(b, 'paints')].join();
      await leave(b);
      await comeBack(b);
      b.check('a half-painted tile is there after a visit to the games', [await data(b, 'tile'), await data(b, 'paints')].join() === mid, mid);
      await b.reload();
      await ready(b);
      b.check('and after a reload, on the wall too', [await data(b, 'tile'), await data(b, 'paints')].join() === mid && await onWall(b, 1) === await onTile(b, 1) && await onWall(b, 1) !== await onWall(b, 0));
      b.check('with the paint she had', await b.ev(`document.querySelector('${ST} .az-paint[aria-checked="true"]').dataset.paint`) === 'c');
      await b.rotate();
      await b.settle(`document.querySelector('${ST} .az-big').getBoundingClientRect().left`);
      await paint(b, 0, 'y');
      b.check('turned sideways, her tile is as it was and a tap still paints', (await data(b, 'paints')).startsWith('yc') && await onWall(b, 0) === await onTile(b, 0), await data(b, 'paints'));
      // level 2, left just as the tiles come loose, then half-way through turning them
      await level(b, 2);
      const n = await areas(b);
      await paintAll(b, 'wybscgpo'.slice(0, n));
      await leave(b);
      await comeBack(b);
      const four = await offs(b);
      b.check('left as the tiles turn: they lie turned when she is back', four.length === 4 && await data(b, 'phase') === 'turn', JSON.stringify(four));
      for (let q = four[0][1]; q < 4; q++) await tapCell(b, four[0][0]);
      const lie = JSON.stringify(await offs(b));
      await b.reload();
      await ready(b);
      b.check('a reload keeps the three still to turn', JSON.stringify(await offs(b)) === lie && (await offs(b)).length === 3, lie);
      await b.rotate();
      await b.settle(`document.querySelector('${ST} .az-big').getBoundingClientRect().left`);
      // the last turn, and away at once: before the ripple and the panel
      const s0 = await earned(b);
      await turnAll(b);
      const early = await b.ev(`document.querySelector('${S} .done').hidden`);
      await leave(b);
      b.check('left at the moment of winning, the sticker is hers', early && await earned(b) === s0 + 1, `panel ${early ? 'not up yet' : 'already up'}, ${s0} -> ${await earned(b)}`);
      await pause(1800);
      await comeBack(b);
      b.check('back again, the wall is finished, and no second sticker', await won(b, 3000) >= 0 && await earned(b) === s0 + 1);
      await b.reload();
      await ready(b);
      b.check('a finished wall reloads finished, and earns nothing more', await won(b, 3000) >= 0 && await earned(b) === s0 + 1 && (await walls(b)).length === 1);
      // a page closed at that moment, not just left
      await level(b, 1);
      await paintAll(b, 'wcy');
      const gone = await data(b, 'phase') === 'won' && await b.ev(`document.querySelector('${S} .done').hidden`);
      await b.reload();
      await ready(b);
      b.check('a reload at the moment of winning keeps the sticker too', gone && await won(b, 3000) >= 0 && await earned(b) === s0 + 2, `${s0} -> ${await earned(b)}`);
      // broken saved data
      const broken = ['{oops', '"x"', '42', 'null', '[null]', '[[1]]', '{"i":-5,"p":"zz","off":9}', '{"i":"3","p":{}}', '{"i":0,"p":"wybcwybc","off":[[99,1],[0,7],null]}', '{"i":0,"p":"wybcwybc","off":[[1,1],[1,2]],"won":"yes"}',
        '{"i":99999,"p":"----","won":true}', '[{"d":"petal","p":"zz"},{"d":"toString","p":""},7]'];
      const no = [];
      for (const v of broken) {
        await b.ev(`localStorage.clear(); ['level', 'paint', 'r1', 'r2', 'r3', 'walls', 'done', 'w:spark', 'w:ripples', 'w:petal'].forEach((k) => localStorage.setItem('${KEY}' + k, ${JSON.stringify(v)}));`);
        await b.open(`?broken=${encodeURIComponent(v)}#azulejo-wall`);
        let why = await ready(b) >= 0 ? '' : 'did not open';
        for (const lv of [2, 3, 1]) {
          if (why) break;
          await level(b, lv);
          if (!/^-+$/.test(await data(b, 'paints')) || await data(b, 'phase') !== 'paint') why = `level ${lv}: ${await data(b, 'phase')} ${await data(b, 'paints')}`;
        }
        if (!why && !await b.ev(`document.querySelector('${S} .az-gallery-btn').hidden`)) why = 'a gallery of junk';
        const errs = b.takeErrors();
        if (why || errs.length) no.push(`${v}: ${errs[0] || why}`);
      }
      b.check(`broken saved data (${broken.length} kinds) gives a fresh start at every level`, !no.length, no.join('; '));
      await paint(b, 0, 'b');
      b.check('and it plays on', (await data(b, 'paints')).startsWith('b-'));
    },
  },
  'azulejo-wall-gallery': {
    about: 'Tile Wall keeps the last 12 walls: she opens the gallery, looks at one big, and closes it; and a palm, a lost touch and a cancelled one on the tile paint nothing and leave nothing stuck',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      const twelve = Array.from({ length: 12 }, (_, i) => ({ d: ['petal', 'star'][i % 2], p: ['wybc', 'sygp'][i % 2], t: 100 - i }));
      await save(b, { level: 1, r1: { i: 0, p: 'wy--' }, walls: twelve });
      await b.open('?gallery#azulejo-wall');
      await ready(b);
      await paint(b, 2, 'g');
      await paint(b, 3, 'o');
      await won(b);
      const w = await walls(b);
      b.check('a thirteenth wall goes first, and the oldest goes', w.length === 12 && w[0].p === 'wygo' && w[11].t === 90, JSON.stringify(w[0]));
      b.check('kept small: names and paints, not pictures', (await b.ev(`localStorage.getItem('${KEY}walls').length`)) < 1000);
      const open = `!document.querySelector('${ST} .az-gallery').hidden`, look = `document.querySelector('${ST} .az-gallery').dataset.look`;
      const misfits = [];
      for (const turn of [0, 1]) {
        if (turn) await b.rotate();
        await tap(b, `${S} .az-gallery-btn`);
        await b.until(open, 2000);
        const pics = await b.settle(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(); return [...document.querySelectorAll('${ST} .az-pic')].map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.left >= s.left && r.right <= s.right && r.top >= s.top && r.bottom <= s.bottom]; }); })()`);
        if (pics.length !== 12 || pics.some(([size, inside]) => !inside || size < 100)) misfits.push(`${turn ? 'sideways' : 'upright'}: ${JSON.stringify(pics.slice(0, 2))} of ${pics.length}`);
        if (!turn) await b.shot(shotFile('gallery'));
        await tap(b, `${ST} .az-pic[data-g="0"]`);
        const big = await b.until(`${look} === '0' && document.querySelector('${ST} .az-look').offsetWidth > 400`, 2000) >= 0;
        await tap(b, `${ST} .az-close`);
        const back = await b.until(`${look} === '' && ${open}`, 2000) >= 0;
        await tap(b, `${ST} .az-close`);
        if (!big || !back || await b.until(`!(${open})`, 2000) < 0) misfits.push(`${turn ? 'sideways' : 'upright'}: big ${big}, back ${back}, closed ${!await b.ev(open)}`);
      }
      b.check('all 12 show at once, one opens big, and it closes, upright and sideways', !misfits.length, misfits.join('; '));
      // palms and lost touches, on a new tile
      await tap(b, `${S} .done .btn.primary`);
      await b.until(`/^-+$/.test(document.querySelector('${ST}').dataset.paints)`, 3000);
      await b.settle(`document.querySelector('${ST} .az-big').getBoundingClientRect().left`);
      await pick(b, 'r');
      const p = await areaAt(b, 0), q = await areaAt(b, 1);
      const ev = (type, id, at, first, wide = 22) => b.ev(`(() => { const x = ${at.x}, y = ${at.y}; document.elementFromPoint(x, y).dispatchEvent(new PointerEvent(${JSON.stringify(type)}, { pointerId: ${id}, pointerType: 'touch', isPrimary: ${first}, clientX: x, clientY: y, width: ${wide}, height: ${wide}, bubbles: true, cancelable: true })); return true; })()`);
      await ev('pointerdown', 61, p, true);
      await pause(400);
      await ev('pointerdown', 62, q, false);
      await ev('pointerup', 62, q, false);
      const resting = await data(b, 'paints');
      await ev('pointerup', 61, p, true);
      const after = await data(b, 'paints');
      b.check('with a palm resting on the tile, a finger paints; and the palm, lifted, paints nothing', resting[1] === 'r' && resting[0] === '-' && after === resting, `${resting}, then ${after}`);
      await ev('pointerdown', 71, p, true, 120);
      await ev('pointerup', 71, p, true, 120);
      b.check('a wide palm paints nothing', await data(b, 'paints') === after);
      await ev('pointerdown', 72, p, true);
      await ev('pointercancel', 72, p, true);
      await ev('pointerup', 72, p, true);
      b.check('a cancelled touch paints nothing, and nothing stays pressed', await data(b, 'paints') === after && await b.ev(`document.querySelectorAll('${ST} .is-down').length`) === 0);
      await ev('pointerdown', 73, p, true);   // its lift never comes
      const r = await areaAt(b, 2);
      await pick(b, 'y');
      await b.tap(r.x, r.y);
      b.check('after a lost touch, a finger still picks a paint and paints, and nothing stays pressed', (await data(b, 'paints')) === `${after.slice(0, 2)}y${after.slice(3)}` && await b.ev(`document.querySelectorAll('${ST} .is-down').length`) === 0, await data(b, 'paints'));
    },
  },
  'azulejo-wall-patterns': {
    about: 'Tile Wall keeps each pattern as she left it: from the page of patterns she goes to another and back; a finished one has a star and opens finished; Next goes to one she has not finished; and the pages fit every iPad, both ways up',
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await b.open('');
      await save(b, { level: 1, r1: { i: 0, p: 'wy--' } });
      await b.open('?patterns#azulejo-wall');
      await ready(b);
      await choose(b, 'clover');
      await paint(b, 2, 'g');
      await choose(b, 'petal');
      b.check('another pattern and back: the first is as she left it', await data(b, 'paints') === 'wy--', await data(b, 'paints'));
      await choose(b, 'clover');
      b.check('and so is the other, after a reload too', await data(b, 'paints') === '--g-' && await b.reload() !== null && await ready(b) >= 0 && [await data(b, 'tile'), await data(b, 'paints')].join() === 'clover,--g-', await data(b, 'paints'));
      await paint(b, 0, 'w');
      await paint(b, 1, 'y');
      await paint(b, 3, 'y');
      await won(b);
      await patterns(b);
      const page = () => b.ev(`[...document.querySelectorAll('${ST} .az-pic')].map((e) => e.dataset.d + (e.querySelector('.az-star') ? '*' : '') + (e.getAttribute('aria-current') ? '<' : '')).join()`);
      b.check('finished, it has a star, and it is the one marked', await page() === 'spark,hoops,diamond,petal,dahlia,star,clover*<,swirl,bubbles,leaves,windmill,rings', await page());
      await tap(b, `${ST} .az-pic[data-d="hoops"]`);
      await paintAll(b, 'wrw');
      const s0 = await earned(b);
      await won(b);
      await tap(b, `${S} .done .btn.primary`);
      await b.until(`document.querySelector('${ST}').dataset.phase === 'paint'`, 3000);
      b.check('Next goes on from there', await data(b, 'tile') === 'diamond', await data(b, 'tile'));
      await choose(b, 'clover');
      b.check('the finished one opens finished, and earns nothing more', await won(b, 3000) >= 0 && await data(b, 'paints') === 'wygy' && await earned(b) === s0, `${s0} -> ${await earned(b)}`);
      await tap(b, `${S} .done .btn:last-child`);
      b.check('to paint again', await b.until(`document.querySelector('${ST}').dataset.paints === '----'`, 3000) >= 0);
      // everything finished: Next still leads somewhere
      const names = {};
      for (const lv of [1, 2, 3]) { await level(b, lv); await patterns(b); names[lv] = await b.ev(`[...document.querySelectorAll('${ST} .az-pic')].map((e) => e.dataset.d)`); await tap(b, `${ST} .az-close`); }
      b.check('12 tiles, 16 longer ones, and all 28 to copy, 14 of them laid another way too', names[1].length === 12 && names[2].length === 16 && names[3].length === 42 && names[3].filter((d) => d.includes('@')).length === 14 && new Set(names[3].map((d) => d.split(':')[0])).size === 28, JSON.stringify(Object.values(names).map((x) => x.length)));
      await save(b, { level: 1, r1: { d: 'rings' }, 'w:rings': { p: 'wyby-' }, done: names[1].filter((d) => d !== 'rings') });
      await b.reload();
      await ready(b);
      await paint(b, 4, 'r');
      await won(b);
      await tap(b, `${S} .done .btn.primary`);
      b.check('with all of a level finished, Next goes round to the first, bare', await b.until(`document.querySelector('${ST}').dataset.phase === 'paint'`, 3000) >= 0 && [await data(b, 'tile'), await data(b, 'paints')].join() === 'spark,---', await data(b, 'tile'));
      const misfits = [];
      for (const [w, h] of [[744, 1133], [1133, 744], [820, 1180], [1180, 820], [1024, 1366], [1366, 1024]]) {
        await b.device({ width: w, height: h });
        for (const lv of [2, 3]) {
          await level(b, lv);
          await patterns(b);
          const f = await b.settle(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(), r = [...document.querySelectorAll('${ST} .az-pic')].map((e) => e.getBoundingClientRect()); return [r.every((q) => q.left >= s.left && q.right <= s.right && q.top >= s.top && q.bottom <= s.bottom), Math.round(Math.min(...r.map((q) => q.width)))]; })()`);
          if (!f[0] || f[1] < 100) misfits.push(`${w}x${h} level ${lv}: ${f}`);
          await tap(b, `${ST} .az-close`);
        }
      }
      b.check('all the patterns of a level are in sight at once, 100 px or more', !misfits.length, misfits.join('; '));
    },
  },
  'azulejo-wall-ways': {
    about: 'Tile Wall laid another way: a tap on the wall turns every tile to the next of five ways, kept with the pattern and in the gallery; and walls to copy that need the paints and the way',
    quick: true,
    async run(b) {
      const lay = () => data(b, 'lay');
      // how each tile lies, in quarters, on the wall and on the one to copy
      const WALL = `[...document.querySelectorAll('${ST} .az-cell .az-tile')].map((e) => ((parseFloat(e.style.rotate) / 90) % 4 + 4) % 4).join('')`;
      const TURNS = { rose: '0101323201013232', wave: '0202202002022020', big: '0011001133223322', rows: '0000000000000000', knot: '0011023131023322' };
      await b.ipad();
      await b.open('');
      await save(b, { level: 1, r1: { d: 'petal' }, 'w:petal': { p: 'wyb-', lay: 'sideways' } });
      await b.open('?ways#azulejo-wall');
      await ready(b);
      const seen = [];
      for (let i = 0; i < 6; i++) { seen.push([await lay(), await b.ev(WALL)]); await tapCell(b, 5); }
      b.check('a tap on the wall lays it another way, five ways and round again', seen.map((x) => x[0]).join() === 'rose,wave,big,rows,knot,rose', seen.map((x) => x[0]).join());
      b.check('and every tile lies as that way has it', seen.every(([w, t]) => TURNS[w] === t), JSON.stringify(seen));
      b.check('the paints stay', await data(b, 'paints') === 'wyb-', await data(b, 'paints'));
      await b.reload();
      await ready(b);
      b.check('it is kept over a reload', await lay() === 'wave' && await b.ev(WALL) === TURNS.wave, await lay());
      await paint(b, 3, 'c');
      await won(b);
      await tap(b, `${S} .done .btn:nth-child(2)`);
      await tapCell(b, 10);
      b.check('finished, the button and the wall still do it, and the gallery has it so', await lay() === 'rows' && (await walls(b))[0].lay === 'rows' && await data(b, 'phase') === 'won', `${await lay()}, ${JSON.stringify((await walls(b))[0])}`);
      // level 2 turns tiles by themselves, so its wall stays in rosettes until it's done
      await save(b, { level: 2, r2: { d: 'ripples' }, 'w:ripples': { p: 'swroy-', lay: 'big' } });
      await b.reload();
      await ready(b);
      await tapCell(b, 5);
      b.check('at level 2 the wall waits until it is finished', await lay() === 'rose' && await b.ev(WALL) === TURNS.rose, await lay());
      // walls to copy
      await level(b, 3);
      await patterns(b);
      const LIES = "(e) => [...e.querySelectorAll('g')].map((g) => +g.getAttribute('transform').match(/rotate\\((\\d+)/)[1] / 90).join('')";
      const odd = (await b.ev(`[...document.querySelectorAll('${ST} .az-pic')].map((e) => [e.dataset.d, (${LIES})(e)])`)).filter(([d, m]) => m !== (d.includes('@') ? TURNS[d.split('@')[1]] : '0132'));
      b.check('every wall to copy is laid the way it asks for', !odd.length, JSON.stringify(odd));
      await tap(b, `${ST} .az-pic[data-d="petal:wybc"]`);
      await b.until(`document.querySelector('${ST} .az-gallery').hidden`, 2000);
      await tapCell(b, 5);
      b.check('one in rosettes only asks for the paints', await lay() === 'rose', await lay());
      await choose(b, 'hoops:csw@rows');
      b.check('and is so beside the tile', await b.ev(`(${LIES})(document.querySelector('${ST} .az-model'))`) === TURNS.rows);
      await paintAll(b, 'csw');
      await pause(300);
      b.check('the paints right and the tiles not: not finished yet, and the wall asks for a tap', await data(b, 'phase') === 'lay' && await b.ev(`document.querySelector('${ST} .az-wall').classList.contains('az-turning')`), await data(b, 'phase'));
      await b.reload();
      await ready(b);
      b.check('nor after a reload', await data(b, 'phase') === 'lay' && await data(b, 'paints') === 'csw', await data(b, 'phase'));
      for (let i = 0; i < 3; i++) await tapCell(b, 5);
      b.check('three taps, and it is the same: finished', await won(b) >= 0 && await lay() === 'rows', await lay());
      await choose(b, 'diamond:rwy@wave');
      await tapCell(b, 5);
      await paintAll(b, 'rwy');
      b.check('laid first, the last paint finishes it', await won(b) >= 0 && await lay() === 'wave', await lay());
    },
  },
  'azulejo-wall-turned': {
    about: 'Tile Wall at level 2: the longer the tile, the more of the wall comes out turned wrong, two to six tiles, spread over the four rosettes; six put right finish it',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await save(b, { level: 2 });
      await b.open('?turned#azulejo-wall');
      await ready(b);
      await patterns(b);
      const all = await b.ev(`[...document.querySelectorAll('${ST} .az-pic')].map((e) => e.dataset.d)`), odd = [], many = {};
      for (const d of all) {   // every area but one painted already, and then that one
        await tap(b, `${ST} .az-pic[data-d="${d}"]`);
        await b.until(`document.querySelector('${ST} .az-gallery').hidden`, 2000);
        const n = await areas(b);
        await save(b, { r2: { d }, ['w:' + d]: { p: '-' + 'y'.repeat(n - 1) } });
        await b.reload();
        await ready(b);
        await paint(b, 0, 'c');
        await b.until(`document.querySelector('${ST}').dataset.phase === 'turn' && document.querySelectorAll('${ST} .az-cell:not([data-off="0"])').length > 0`, 3000);
        const off = await offs(b), roses = [0, 0, 0, 0];
        off.forEach(([k]) => { roses[((k % 4) >> 1) + 2 * (k >> 3)]++; });
        many[n] = off.length;
        if (!off.length || String(off.length) !== await data(b, 'off') || Math.max(...roses) - Math.min(...roses) > 1) odd.push(`${d}: ${JSON.stringify(off)}`);
        if (d !== all[all.length - 1]) await patterns(b);
      }
      b.check('all sixteen come out with some turned, no rosette with more than its share', all.length === 16 && !odd.length, odd.join('; '));
      b.check('the longer the tile, the more of them', JSON.stringify(many) === '{"6":2,"7":3,"8":4,"9":6,"10":6,"11":6}', JSON.stringify(many));
      await b.reload();
      await ready(b);
      b.check('six are kept over a reload', (await offs(b)).length === 6, JSON.stringify(await offs(b)));
      await turnAll(b);
      b.check('and put right, they finish the wall', await won(b) >= 0);
    },
  },
  'azulejo-wall-tiles': {
    about: "Tile Wall's tiles: on each, the lines that leave an edge meet the ones on the next tile of the wall, every area has room for a finger, and the wall, the tile and the paints fit every iPad, both ways up",
    quick: true,
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await b.open('');
      await b.open('?tiles#azulejo-wall');
      await ready(b);
      const seen = [], apart = [], small = [], lost = [], least = [], same = [], all = [];
      for (const lv of [1, 2]) { await level(b, lv); await patterns(b); all.push(...await b.ev(`[...document.querySelectorAll('${ST} .az-pic')].map((e) => [${lv}, e.dataset.d])`)); await tap(b, `${ST} .az-close`); }
      for (const [lv, d] of all) {
        if (await data(b, 'level') !== String(lv)) await level(b, lv);
        await choose(b, d);
        const id = await data(b, 'tile');
        seen.push(id);
        const t = await b.ev(`(() => {
          const big = document.querySelector('${ST} .az-big'), r = big.getBoundingClientRect(), edge = { top: [], right: [], bottom: [], left: [] };
          big.querySelectorAll('.az-line').forEach((l) => { const len = l.getTotalLength(); for (let d = 0; d <= 1200; d++) { const p = l.getPointAtLength(len * d / 1200);
            if (p.x > 99.995) edge.right.push(p.y); if (p.y > 99.995) edge.bottom.push(p.x); if (p.x < 0.005) edge.left.push(p.y); if (p.y < 0.005) edge.top.push(p.x); } });
          const meet = (a, c) => a.every((v) => c.some((w) => Math.abs(v - w) < 1)) && c.every((v) => a.some((w) => Math.abs(v - w) < 1));
          // the areas as she sees them, on a grid of 2 units, and the biggest circle inside each (in px)
          const N = 50, own = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) own.push(+(document.elementFromPoint(r.left + (x + 0.5) * r.width / N, r.top + (y + 0.5) * r.height / N).dataset.a ?? -1));
          const areas = [...big.querySelectorAll('.az-area')], room = areas.map((_, a) => { let best = 0;
            const rim = own.map((v, j) => j).filter((j) => own[j] !== a && [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => { const x = (j % N) + dx, y = Math.floor(j / N) + dy; return x >= 0 && y >= 0 && x < N && y < N && own[y * N + x] === a; }));
            for (let k = 0; k < N * N; k += 1) if (own[k] === a) { let near = 1e9; for (const j of rim) near = Math.min(near, Math.hypot(j % N - k % N, Math.floor(j / N) - Math.floor(k / N))); best = Math.max(best, near); } return Math.round(best * 2 * r.width / N); });
          const at = areas.map((e, a) => { const [x, y] = e.dataset.at.split(',').map(Number); return document.elementFromPoint(r.left + x * r.width / 100, r.top + y * r.height / 100) === e; });
          // turned a quarter, a half or three quarters, some line lies well away from every line of the tile as it was
          const pts = [...big.querySelectorAll('.az-line')].flatMap((l) => { const len = l.getTotalLength(); return Array.from({ length: 80 }, (_, i) => { const p = l.getPointAtLength(len * i / 79); return [p.x, p.y]; }); });
          const turned = [([x, y]) => [100 - y, x], ([x, y]) => [100 - x, 100 - y], ([x, y]) => [y, 100 - x]].map((f) => Math.max(...pts.map(f).map(([x, y]) => Math.min(...pts.map(([u, v]) => Math.hypot(x - u, y - v))))));
          return { meet: meet(edge.right, edge.bottom) && meet(edge.top, edge.left), room, at, turned: Math.min(...turned) };
        })()`);
        if (lv === 2 && t.turned < 8) same.push(`${id}: ${t.turned.toFixed(1)}`);
        if (!t.meet) apart.push(id);
        least.push(Math.min(...t.room));
        if (Math.min(...t.room) < 64) small.push(`${id}: ${t.room}`);
        if (t.at.includes(false)) lost.push(`${id}: ${t.at.indexOf(false)}`);
      }
      b.check('there are 28 different tiles', new Set(seen).size === 28, seen.join());
      b.check('a tile turned wrong shows in its lines, whatever its paints', !same.length, same.join('; '));
      b.check('the lines of each meet across the wall', !apart.length, apart.join());
      b.check('every area has room for a finger, a circle of 64 px or more on an iPad mini', !small.length, small.join('; ') || `the smallest of each: ${least}`);
      b.check('and the hand points inside each area', !lost.length, lost.join('; '));
      const bad = [];
      for (const [w, h] of [[744, 1133], [1133, 744], [820, 1180], [1180, 820], [1024, 1366], [1366, 1024]]) {
        await b.device({ width: w, height: h });
        for (const lv of [1, 3]) {
          await level(b, lv);
          const f = await b.settle(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(), parts = ['.az-wall', '.az-big', '.az-paints', '.az-model'].map((q) => document.querySelector('${ST} ' + q)).filter((e) => !e.hidden).map((e) => e.getBoundingClientRect());
            const over = parts.some((p, i) => parts.some((q, j) => j > i && p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom));
            const pots = [...document.querySelectorAll('${ST} .az-paint')].map((e) => e.getBoundingClientRect()), foot = pots.some((p) => p.bottom > s.bottom - 60 && (p.left < s.left + 60 || p.right > s.right - 60));
            return { inside: parts.every((p) => p.left >= s.left && p.right <= s.right + 0.5 && p.top >= s.top && p.bottom <= s.bottom + 0.5), over, foot, pot: Math.min(...pots.map((p) => p.width)), tile: Math.round(parts[1].width), wall: Math.round(parts[0].width) }; })()`);
          if (!f.inside || f.over || f.pot < 56 || f.tile < 260 || f.wall < 480) bad.push(`${w}x${h} level ${lv}: ${JSON.stringify(f)}`);
        }
      }
      b.check('the wall, the tile, the paints and the wall to copy fit apart from each other on every iPad', !bad.length, bad.join('; '));
    },
  },
  // Not in the default run: pictures of the game for looking at (tools/out/azulejo-wall-*.png).
  'azulejo-wall-look': {
    about: "Tile Wall shot for looking at: each level's page of patterns, upright and sideways, and its longest tiles",
    async run(b) {
      await b.ipad({ width: 744, height: 1133 });
      await b.open('');
      await save(b, { level: 1, done: ['spark', 'hoops', 'rose', 'petal:wybc', 'fish:cwoyysw@rows'], 'w:rings': { p: 'scwbw', won: true, lay: 'knot' }, 'w:spark': { p: 'ycw', won: true }, 'w:hoops': { p: 'pwr', won: true }, 'w:clover': { p: 'wyg-' }, 'w:rose': { p: 'sygggpwy', won: true } });
      await b.open('?look#azulejo-wall');
      await ready(b);
      for (const turn of ['up', 'side']) {
        for (const lv of [1, 2, 3]) { await level(b, lv); await patterns(b); await pause(900); await b.shot(shotFile(`page-${lv}-${turn}`)); await tap(b, `${ST} .az-close`); }
        for (const d of ['wheel:wyroygpvbsw', 'butterfly:syvvppyycg', 'rings:yrwgw@knot']) { await choose(b, d); await paint(b, 0, 'w'); await pause(500); await b.shot(shotFile(`${d.split(':')[0]}-${turn}`)); }
        await b.rotate();
      }
      // a finished wall, with its three buttons, in Portuguese too
      for (const lang of ['en', 'pt']) {
        await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('paintpots:v2:settings') || '{}'), lang: '${lang}' }))`);
        await save(b, { level: 1, r1: { d: 'rings' }, 'w:rings': { p: 'scwbw', won: true, t: 5, lay: 'knot' } });
        await b.open(`?won-${lang}#azulejo-wall`);
        await won(b);
        await pause(500);
        await b.shot(shotFile(`won-${lang}`));
      }
      // the longest name with every button in the bar
      await save(b, { walls: [{ d: 'petal', p: 'wybc', t: 1 }] });
      for (const lang of ['en', 'pt']) { await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('paintpots:v2:settings') || '{}'), lang: '${lang}' }))`); await b.open(`?${lang}#azulejo-wall`); await ready(b); await pause(500); await b.shot(shotFile(`bar-${lang}`)); }
      const bar = await b.ev(`(() => { const h = document.querySelector('${S} .bar-title h2').getBoundingClientRect(), t = document.querySelector('${S} .tools').getBoundingClientRect(); return [Math.round(h.right), Math.round(t.left), Math.round(t.right), innerWidth]; })()`);
      b.check('the name and the buttons keep apart, on the screen', bar[0] <= bar[1] && bar[2] <= bar[3], JSON.stringify(bar));
    },
  },
};
