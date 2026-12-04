// Hedge Maze Party, played with a wobbly finger on an iPad: a hedge in the way, a small maze at 4, the key and its
// gate at 5, errands in order at 6+, and the game surviving a reload, a turn, leaving mid-walk, lost touches and broken
// saved data.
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
};
