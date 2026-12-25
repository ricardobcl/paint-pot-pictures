// Hedge Maze Party, played with a wobbly finger on an iPad: a hedge in the way, a small maze at 4, the key and its
// gate at 5, errands in order at 6+, and the game surviving a reload, a turn, leaving mid-walk, lost touches and broken
// saved data; and a path that backs out of a dead end, fetches a key from one, or comes round a loop.
import { fileURLToPath } from 'node:url';

const ST = '#game-hedge-maze .play-stage';
const KEY = 'paintpots:v2:game:hedge-maze:';
const ready = (b) => b.until(`!!document.querySelector('${ST} .hm-princess') && document.querySelector('${ST} .hm-board').width > 0 && !document.getElementById('game-hedge-maze').hidden`, 10000);
// screen points for a list of cells in the stage's data (fractions of the maze picture)
const pts = (b, which = 'route') => b.ev(`(() => { const r = document.querySelector('${ST} .hm-board').getBoundingClientRect(), d = document.querySelector('${ST}').dataset['${which}'];
  return d ? d.split(';').map((p) => { const [x, y] = p.split(',').map(Number); return [r.left + x * r.width, r.top + y * r.height]; }) : []; })()`);
const len = (b) => b.ev(`+document.querySelector('${ST}').dataset.len`);
const won = (b, ms = 20000) => b.until(`document.querySelector('${ST}').dataset.won === '1' && !document.querySelector('#game-hedge-maze .done').hidden`, ms);
// a finger that doesn't keep to the middle of the path
const wobble = async (b, list) => { const c = await b.ev(`+document.querySelector('${ST}').dataset.cell`); return list.map(([x, y], i) => [x + c * (i % 2 ? 0.18 : -0.15), y + c * (i % 3 ? -0.16 : 0.14)]); };
async function tap(b, sel) {
  await b.settle(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; })()`, 1500);
  const p = await b.at(sel);
  if (!p) throw new Error('nothing to tap at ' + sel);
  await b.tap(p.x, p.y);
}
const level = (b, n) => tap(b, `#game-hedge-maze .tools .size[data-n="${n}"]`);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// screen points for a list of cells given as "k|cells" in the stage's data: k, and the points
async function side(b, which) {
  const d = await b.ev(`document.querySelector('${ST}').dataset['${which}']`);
  if (!d) return null;
  const [k, cells] = d.split('|');
  return { k: +k, pts: await b.ev(`(() => { const r = document.querySelector('${ST} .hm-board').getBoundingClientRect();
    return ${JSON.stringify(cells)}.split(';').map((p) => { const [x, y] = p.split(',').map(Number); return [r.left + x * r.width, r.top + y * r.height]; }); })()`) };
}
// How opaque the drawn path is at screen points (0 to 255)
const inked = (b, list) => b.ev(`(() => { const cv = document.querySelector('${ST} .hm-path'), r = cv.getBoundingClientRect(), x = cv.getContext('2d'), k = cv.width / r.width;
  return ${JSON.stringify(list)}.map(([px, py]) => x.getImageData(Math.round((px - r.left) * k), Math.round((py - r.top) * k), 1, 1).data[3]); })()`);
// Open level n on the first maze that has what `which` names in the stage's data
async function mazeWith(b, n, which) {
  for (let i = 0; i < 12; i++) {
    await b.ev(`localStorage.setItem('${KEY}level', '${n}'); localStorage.setItem('${KEY}p${n}', '{"i":${i},"path":[]}')`);
    await b.open(`?with=${which}${n}-${i}#hedge-maze`);
    await ready(b);
    if (await b.ev(`!!document.querySelector('${ST}').dataset['${which}']`)) return i;
  }
  return -1;
}
const SHOTS = new URL('../out/', import.meta.url);

export default {
  'hedge-maze': {
    about: 'A hedge stops the path; a wobbly finger draws the way and the princess walks to the party at 4; the gate stops a path without the key at 5; the party waits for the errands at 6+',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.open('?maze#hedge-maze');
      await ready(b);
      b.check('the easiest level opens first', await b.ev(`document.querySelector('#game-hedge-maze .size[aria-checked="true"]').dataset.n === '1' && document.querySelector('${ST}').dataset.level === '1'`));
      const way = await pts(b), [hk, hp] = (await b.ev(`document.querySelector('${ST}').dataset.hedge`)).split('|');
      const behind = await b.ev(`(() => { const r = document.querySelector('${ST} .hm-board').getBoundingClientRect(), [x, y] = '${hp}'.split(',').map(Number); return [r.left + x * r.width, r.top + y * r.height]; })()`);
      if (+hk > 0) await b.swipe(way.slice(0, +hk + 1), 4);
      const l0 = await len(b);
      await b.swipe([way[+hk], behind], 6);
      b.check('a finger dragged through a hedge draws nothing past it', l0 === +hk + 1 && (await len(b)) === l0, `path of ${l0}, then ${await len(b)}`);
      await b.swipe(await wobble(b, way), 4);
      b.check(`a wobbly finger along ${way.length} cells reaches the party, and the princess walks there`, await won(b) >= 0, `path of ${await len(b)}`);
      const at = await b.ev(`(() => { const p = document.querySelector('${ST} .hm-princess').getBoundingClientRect(), f = document.querySelector('${ST} .hm-sprite:not(.hm-princess)').getBoundingClientRect(); return Math.hypot(p.left + p.width / 2 - f.left - f.width / 2, p.bottom - f.bottom); })()`);
      b.check('she is at the party', at < 120, `${Math.round(at)} px away`);
      await tap(b, '#game-hedge-maze .done .btn.primary');
      b.check('Next maze opens the next one', await b.until(`document.querySelector('${ST}').dataset.maze === '1' && document.querySelector('${ST}').dataset.won === ''`, 3000) >= 0);
      // age 5: straight for the party, forgetting the key, stops at the gate; then the way with the key
      for (const [n, what] of [[2, 'the gate, without the key'], [3, 'the party, before the errands']]) {
        await level(b, n);
        await b.until(`document.querySelector('${ST}').dataset.level === '${n}'`, 3000);
        await ready(b);
        const direct = await pts(b, 'direct'), full = await pts(b);
        await b.swipe(direct, 4);
        await pause(300);
        const l = await len(b);
        b.check(`level ${n}: the shortest way stops at ${what}`, l > 1 && l < direct.length && (await b.ev(`document.querySelector('${ST}').dataset.won`)) === '', `path of ${l} of ${direct.length}`);
        await b.swipe(full, 4);
        b.check(`level ${n}: drawn again from the princess, the way that ${n === 2 ? 'fetches the key' : 'runs the errands in order'} reaches the party`, await won(b, 30000) >= 0, `path of ${await len(b)} of ${full.length}`);
      }
      b.check('the chosen level is remembered', (await b.ev(`localStorage.getItem('${KEY}level')`)) === '3');
    },
  },
  'hedge-maze-keeps': {
    about: 'Hedge Maze keeps a half-drawn path over a reload and a visit elsewhere, plays on through a turn and leaving mid-walk, ignores lost touches and taps on the path, and opens with broken saved data',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY}level', '2'); localStorage.setItem('${KEY}p2', '{"i":4,"path":[]}')`);
      await b.open('?keeps#hedge-maze');
      await ready(b);
      let way = await pts(b);
      const half = Math.ceil(way.length / 2);
      await b.swipe(way.slice(0, half), 4);
      const l0 = await len(b);
      await b.reload();
      await ready(b);
      b.check('a half-drawn path stays after a reload', l0 === half && (await len(b)) === l0, `${l0} -> ${await len(b)}`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'hedge-maze'`);
      await ready(b);
      b.check('and after a visit to the games', (await len(b)) === l0);
      // a tap on the path rubs nothing out; a finger whose lift was lost doesn't stop the next one
      await b.tap(way[1][0], way[1][1]);
      b.check('a tap on the path keeps it', (await len(b)) === l0, `${l0} -> ${await len(b)}`);
      await b.ev(`__pe('pointerdown', 4242, ${way[0][0]}, ${way[0][1]}, true, document.querySelector('${ST}'))`);
      await b.swipe(way.slice(half - 1, half + 2), 4);
      b.check('after a lost touch, a finger still draws on', (await len(b)) === half + 2, `${await len(b)}`);
      // turned mid-walk
      await b.swipe(way.slice(half + 1), 4);
      await pause(400);
      await b.rotate();
      b.check('turned mid-walk, she still gets to the party', await won(b) >= 0);
      await b.settle(`[...document.querySelectorAll('${ST} .hm-board, ${ST} .hm-princess')].map((e) => Math.round(e.getBoundingClientRect().left))`);
      const fits = await b.ev(`(() => { const s = document.querySelector('${ST}').getBoundingClientRect(), r = document.querySelector('${ST} .hm-board').getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1 && r.width > r.height; })()`);
      b.check('turned, the maze turns too and fits the screen', fits);
      await b.rotate();
      // leaving mid-walk: coming back, she is at the party
      await tap(b, '#game-hedge-maze .done .btn.primary');
      await b.until(`document.querySelector('${ST}').dataset.won === ''`, 3000);
      way = await pts(b);
      await b.swipe(way, 4);
      await pause(500);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await pause(300);
      await b.ev(`location.hash = 'hedge-maze'`);
      await ready(b);
      b.check('left mid-walk, she is at the party when we come back', await won(b, 3000) >= 0);
      // two fingers at once: nothing breaks, and the path still draws
      await tap(b, '#game-hedge-maze .done .btn:not(.primary)');
      await b.until(`document.querySelector('${ST}').dataset.won === ''`, 3000);
      way = await pts(b);
      await b.fingers('touchStart', [[way[0][0], way[0][1], 1]]);
      await b.fingers('touchStart', [[way[0][0], way[0][1], 1], [way[3][0], way[3][1], 2]]);
      await b.fingers('touchMove', [[way[1][0], way[1][1], 1], [way[2][0], way[2][1], 2]]);
      await b.frames(1);
      await b.fingers('touchEnd');
      b.check('two fingers at once draw one path', (await len(b)) <= 3, `${await len(b)}`);
      // broken saved data, key by key
      const broken = ['{oops', '"x"', '42', 'null', '[null]', '{"i":-5,"path":[1,2,"x",null]}', '{"i":"3","path":{}}', '{"i":2,"path":[0,0,0,99999]}'];
      const bad = [];
      for (const v of broken) {
        await b.ev(`localStorage.clear(); ['level', 'p1', 'p2', 'p3'].forEach((k) => localStorage.setItem('${KEY}' + k, ${JSON.stringify(v)}));`);
        await b.open(`?broken=${encodeURIComponent(v)}#hedge-maze`);
        let ok = await ready(b) >= 0;
        for (const n of [1, 2, 3]) {
          if (!ok) break;
          await level(b, n);
          ok = await b.until(`document.querySelector('${ST}').dataset.level === '${n}' && document.querySelector('${ST} .hm-board').width > 0`, 3000) >= 0;
        }
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v}: ${errs[0] || 'did not open'}`);
      }
      b.check(`broken saved data (${broken.length} kinds) still opens every level`, !bad.length, bad.join('; '));
    },
  },
  'hedge-maze-back': {
    about: 'Hedge Maze rubs out a path backed out of a dead end, so only the live way is drawn; a trip into a dead end for the key is drawn there and back, side by side; coming round a loop onto the line cuts the loop off',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      // age 4: into a dead end with nothing in it, and back out
      const i1 = await mazeWith(b, 1, 'spur');
      b.check('there is a level-1 maze with a dead end off the way', i1 >= 0);
      if (i1 >= 0) {
        const way = await pts(b), spur = await side(b, 'spur'), end = spur.pts[spur.pts.length - 1];
        await b.swipe([...way.slice(0, spur.k + 1), ...spur.pts], 4);
        const deep = await len(b);
        await b.swipe([end, ...spur.pts.slice(0, -1).reverse(), way[spur.k]], 4);
        await b.shot(fileURLToPath(new URL('hedge-maze-dead-end.png', SHOTS)));
        const left = await len(b), ink = await inked(b, [end, spur.pts[0], way[spur.k], way[1]]);
        b.check(`drawn ${spur.pts.length} cells into a dead end and back out, the path is only the way from the princess`, deep === spur.k + 1 + spur.pts.length && left === spur.k + 1,
          `${deep} cells in, then ${left}; the way to the dead end is ${spur.k + 1}`);
        b.check('the dead end is rubbed out, and the live way still drawn', ink[0] === 0 && ink[1] === 0 && ink[2] > 200 && ink[3] > 200, `ink ${ink.join(', ')}`);
        await b.swipe(way.slice(spur.k), 4);
        b.check('from there, she goes on to the party', await won(b) >= 0);
      }
      // age 5: the key is at the end of a dead end, so the way goes there and back: both are drawn, side by side
      await level(b, 2);
      await b.until(`document.querySelector('${ST}').dataset.level === '2'`, 3000);
      await ready(b);
      const cells = (await b.ev(`document.querySelector('${ST}').dataset.route`)).split(';'), way = await pts(b), cs = await b.ev(`+document.querySelector('${ST}').dataset.cell`);
      const turn = cells.findIndex((c, k) => k > 0 && cells[k - 1] === cells[k + 1]);
      let T = 1;
      while (turn - T - 1 >= 0 && cells[turn - T - 1] === cells[turn + T + 1]) T++;
      await b.swipe(way.slice(0, turn + T + 2), 4);
      await b.shot(fileURLToPath(new URL('hedge-maze-key.png', SHOTS)));
      // the last step to the key: the way in and the way back pass either side of the middle of the path
      const [x0, y0] = way[turn - 1], [x1, y1] = way[turn], h = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / h) * cs * 0.17, ny = ((x1 - x0) / h) * cs * 0.17;
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ink = await inked(b, [[mx, my], [mx + nx, my + ny], [mx - nx, my - ny]]), lanes = await b.ev(`+document.querySelector('${ST}').dataset.lanes`);
      b.check(`to the key ${T} cells down a dead end and back, the way back is drawn beside the way in`, turn > 0 && T >= 2 && lanes === 2 * T && ink[0] === 0 && ink[1] > 200 && ink[2] > 200,
        `turns back at ${turn} of ${cells.length}, ${T} cells deep, ${lanes} steps to a side, ink ${ink.join(', ')}`);
      await b.swipe(way.slice(turn + T + 1), 4);
      b.check('and the princess walks it to the party', await won(b, 30000) >= 0);
      // age 6+: round a loop and back onto the line
      const i3 = await mazeWith(b, 3, 'loop');
      b.check('there is a level-3 maze with a loop', i3 >= 0);
      if (i3 >= 0) {
        const way3 = await pts(b), loop = await side(b, 'loop');
        await b.swipe([...way3.slice(0, loop.k + 1), ...loop.pts], 4);
        await b.shot(fileURLToPath(new URL('hedge-maze-loop.png', SHOTS)));
        const ink3 = await inked(b, [loop.pts[Math.floor(loop.pts.length / 2)]]), n = await len(b);
        b.check(`round a loop of ${loop.pts.length} cells and back onto the line, the loop is cut off`, n === loop.k + 1 && ink3[0] === 0, `${n} cells, want ${loop.k + 1}; ink ${ink3[0]}`);
      }
    },
  },
  'hedge-maze-touch': {
    about: 'Hedge Maze: a touch on the path that the iPad cancels rubs nothing out, just like a tap; left while the princess walks to the party, the sticker is hers, once',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('?touch#hedge-maze');
      await ready(b);
      await pause(600);
      const way = await pts(b);
      await b.swipe(way.slice(0, 6), 4);
      const was = await len(b);
      const after = [];
      for (const end of ['touchEnd', 'touchCancel']) {
        await b.fingers('touchStart', [way[1]]);
        await pause(60);
        await b.fingers(end);
        await pause(150);
        after.push(await len(b));
      }
      b.check('a tap on the path, and a touch the iPad takes away, leave it as it was', was === 6 && after.every((n) => n === was), `${was} cells, then ${after}`);
      const book = () => b.ev(`(JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'hedge-maze').length`);
      const j = after[1] - 1;
      await b.swipe(way.slice(Math.max(0, j)), 4);
      await pause(400);
      const early = await b.ev(`document.querySelector('${ST}').dataset.won !== '1'`) && await len(b) === way.length;
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await book();
      await b.ev(`location.hash = 'hedge-maze'`);
      const done = await won(b, 5000) >= 0;
      await pause(1300);
      b.check('left while she walks to the party, the sticker is hers, and back again she\'s there with no other', early && kept === 1 && done && await book() === 1, `walking ${early}, ${kept}, done ${done}, ${await book()}`);
    },
  },
};
