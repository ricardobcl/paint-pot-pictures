// Castle Builder: castles built by finger at every level, blocks that slide or go back to the tray, and the game
// surviving what an iPad does to it.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = (k) => `paintpots:v2:game:castle-builder:${k}`;
const SIZES = { cube: [1, 1], brick: [2, 1], pillar: [1, 2], arch: [2, 1], door: [1, 1], roof: [2, 1], cone: [1, 1], flag: [1, 1] };
// What's on the screen: the board's grid on the page (left of column 0, the ground, the cell size), the blocks on it,
// the tray, the castle to build (at the columns its outlines use), and how the round stands.
const STATE = `(() => {
  const g = document.getElementById('game-castle-builder'), s = g.querySelector('.play-stage'), r = s.getBoundingClientRect(), d = s.dataset;
  const [x0, gy, u] = (d.board || '0,0,0').split(',').map(Number);
  const blocks = [...g.querySelectorAll('.cb-blocks .cb-block')].map((e) => ({ t: e.dataset.type, c: +e.dataset.col, r: +e.dataset.row }));
  const bins = Object.fromEntries([...g.querySelectorAll('.cb-bin')].filter((e) => !e.closest('[hidden]')).map((e) => { const q = e.getBoundingClientRect(); return [e.dataset.type, { x: q.left + q.width / 2, y: q.top + q.height / 2, s: q.width }]; }));
  return { x0: r.left + x0, gy: r.top + gy, u, top: r.top, blocks, bins, target: JSON.parse(d.target || '[]'), kind: d.kind, castle: d.castle, level: +d.level,
    won: d.won === '1', shown: d.shown === '1', done: !g.querySelector('.done').hidden, princess: !g.querySelector('.cb-princess').hidden, left: +d.left };
})()`;
const CALM = `document.getElementById('game-castle-builder').getAnimations({ subtree: true }).every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity)`;
async function ready(b) { await b.until(CALM, 4000); await sleep(60); return b.ev(STATE); }
const AWAY = `Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`;
const BACK = `delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`;
// The finger's place that lets a block of type t from the tray go down over column c (it's held just above the finger).
const over = (s, t, c, high = 3) => [s.x0 + c * s.u + (SIZES[t][0] * s.u) / 2, s.gy - high * s.u];
// Drag a block of type t out of the tray and let it go over column c: the state after it has landed.
async function drop(b, t, c, high) {
  const s = await ready(b), bin = s.bins[t];
  if (!bin) return s;
  await b.swipe([[bin.x, bin.y], [bin.x, bin.y - 40], over(s, t, c, high)], 6);
  return ready(b);
}
// Build the parts given, bottom row first, each at its column plus dx.
async function build(b, parts, dx = 0) {
  for (const p of parts.slice().sort((x, y) => x.r - y.r || x.c - y.c)) await drop(b, p.t, p.c + dx);
  return ready(b);
}
const has = (s, p, dx = 0) => s.blocks.some((q) => q.t === p.t && q.c === p.c + dx && q.r === p.r);
async function openAt(b, tag, saved = {}, hash = 'castle-builder') {
  await b.open('');
  await b.ev(`localStorage.clear(); ${Object.entries(saved).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ')}`);
  await b.open(`?${tag}#${hash}`);
  await b.until(`!!document.querySelector('#game-castle-builder .cb-bin') && !!document.querySelector('#game-castle-builder .play-stage').dataset.board`, 10000);
  return ready(b);
}
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'castle-builder').length; } catch (e) { return -1; } })()`);
const finished = (b) => b.until(`(${STATE}).done && (${STATE}).princess`, 8000);
// Everything that can be touched sits inside the stage, and nothing on the page scrolls sideways.
const FITS = `(() => { const s = document.querySelector('#game-castle-builder .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('#game-castle-builder .cb-bin, #game-castle-builder .cb-card, #game-castle-builder .cb-board')].filter((e) => !e.closest('[hidden]')).every((e) => {
    const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }) && document.documentElement.scrollWidth <= innerWidth; })()`;

export default {
  'castle-builder': {
    about: 'Castle Builder at 4 by finger: outlines to fill, a block with no outline for it goes back to the tray, the castle finished brings the princess and one sticker',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 'four', {}, 'castle-builder/twins');
      b.check('the easiest level opens with outlines, a card and a tray of the blocks it needs', s.level === 4 && s.kind === 'ghost' && s.target.length === 4 && Object.keys(s.bins).sort().join() === 'cone,pillar' &&
        (await b.ev(`document.querySelector('#game-castle-builder .cb-card canvas').width > 0`)), JSON.stringify({ kind: s.kind, bins: Object.keys(s.bins) }));
      b.check('the tray\'s blocks are big enough for a finger', Object.values(s.bins).every((x) => x.s >= 56), JSON.stringify(s.bins));
      // a cone first: no outline for it can be filled yet, so it goes back to the tray
      s = await drop(b, 'cone', s.target.find((p) => p.t === 'cone').c);
      b.check('a cone dropped before its tower is there goes back to the tray', s.blocks.length === 0, JSON.stringify(s.blocks));
      // a pillar dropped a column off its outline still snaps in
      const pil = s.target.find((p) => p.t === 'pillar');
      s = await drop(b, 'pillar', pil.c - 1);
      b.check('a pillar dropped a column off snaps into the nearest outline', s.blocks.length === 1 && s.target.some((p) => has(s, p)), JSON.stringify(s.blocks));
      s = await build(b, s.target.filter((p) => !has(s, p)));
      b.check('every outline filled: the castle is done', s.won, JSON.stringify(s.blocks));
      const ok = await finished(b) >= 0;
      s = await ready(b);
      b.check('the princess walks in and waves from the top, then the well-done row shows', ok && s.princess && s.done && s.shown);
      await sleep(2500);
      b.check('the castle earns one sticker', (await earned(b)) === 1, `${await earned(b)} earned`);
      // another castle
      await b.ev(`document.querySelector('#game-castle-builder .done .btn').click()`);
      s = await ready(b);
      b.check('"another castle" starts a new castle on the same level', !s.won && !s.done && s.blocks.length === 0 && s.level === 4 && s.castle !== 'twins', s.castle);
      // the level buttons
      const btn = await b.at('#game-castle-builder .size[data-n="5"]');
      await b.tap(btn.x, btn.y);
      s = await ready(b);
      b.check('the middle level copies a card, with every block in the tray, and is remembered', s.kind === 'copy' && Object.keys(s.bins).length === 8 &&
        (await b.ev(`localStorage.getItem('${KEY('level')}')`)) === '5', JSON.stringify({ kind: s.kind, bins: Object.keys(s.bins).length }));
    },
  },
  'castle-builder-copy': {
    about: 'Castle Builder at 5: blocks rest on what\'s below or slide to where they can stand, wrong ones come off, and the card copied anywhere along the ground is a win',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 'copy', { [KEY('level')]: '5' }, 'castle-builder/gatehouse');
      b.check('the gatehouse is a card to copy, with no outlines', s.kind === 'copy' && s.castle === 'gatehouse' && s.target.length === 7);
      // a cube on a cone can't stand: it slides to the next column
      s = await drop(b, 'cone', 0);
      s = await drop(b, 'cube', 0);
      const cube = s.blocks.find((q) => q.t === 'cube');
      b.check('a cube let go over a cone slides to the nearest place it can stand', !!cube && cube.c === 1 && cube.r === 0, JSON.stringify(s.blocks));
      // a block with something on it can't be lifted; the one on top can, and off the board it goes back to the tray
      s = await drop(b, 'flag', 0);
      b.check('a flag stands on a cone', has(s, { t: 'flag', c: 0, r: 1 }), JSON.stringify(s.blocks));
      const cone = { x: s.x0 + 0.5 * s.u, y: s.gy - 0.5 * s.u };
      await b.swipe([[cone.x, cone.y], [cone.x + 300, s.top + 20]], 6);
      s = await ready(b);
      b.check('a cone with a flag on it stays put', has(s, { t: 'cone', c: 0, r: 0 }) && has(s, { t: 'flag', c: 0, r: 1 }), JSON.stringify(s.blocks));
      for (const [c, r] of [[0, 1], [0, 0], [1, 0]]) {
        await b.swipe([[s.x0 + (c + 0.5) * s.u, s.gy - (r + 0.5) * s.u], [s.x0 + 4 * s.u, s.top + 10]], 6);
        s = await ready(b);
      }
      b.check('blocks dragged off the board go back to the tray, the top one first', s.blocks.length === 0, JSON.stringify(s.blocks));
      // copied at the far left of the ground (the outlines' place is further along): still the castle on the card
      const dx = -Math.min(...s.target.map((p) => p.c));
      s = await build(b, s.target.slice(0, -1), dx);
      b.check('one block short, the castle isn\'t done', !s.won && s.left === 1, `${s.left} left`);
      // a wrong block on top: not done until it comes off
      s = await drop(b, 'cube', s.target.find((p) => p.t === 'brick').c + dx);
      b.check('with a block the card doesn\'t have, it isn\'t done', !s.won && s.blocks.length === 7);
      const extra = s.blocks.find((q) => q.t === 'cube');
      await b.swipe([[s.x0 + (extra.c + 0.5) * s.u, s.gy - (extra.r + 0.5) * s.u], [s.x0 + 3 * s.u, s.top + 10]], 6);
      s = await build(b, s.target.slice(-1), dx);
      b.check('the card copied further along the ground is the castle: done', s.won && s.blocks.length === 7, JSON.stringify(s.blocks));
      b.check('the princess moves in', await finished(b) >= 0);
    },
  },
  'castle-builder-six': {
    about: 'Castle Builder at 6+: the castle upside down in the lake built the right way up, and towers built up to the star with any blocks',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 'lake', { [KEY('level')]: '6' });
      b.check('the hardest level starts with the castle in the lake', s.level === 6 && s.kind === 'water', s.kind);
      s = await build(b, s.target);
      b.check('built the right way up, the castle in the lake is done', s.won, `${s.castle}: ${JSON.stringify(s.blocks)}`);
      b.check('the princess moves in', await finished(b) >= 0);
      // the next round is up to the star: towers made of cubes, where the card's own blocks were pillars
      await b.ev(`document.querySelector('#game-castle-builder .done .btn').click()`);
      s = await ready(b);
      b.check('the next round shows heights, with a star', s.kind === 'height', s.kind);
      const parts = s.target.flatMap((p) => p.t === 'pillar' ? [{ t: 'cube', c: p.c, r: p.r }, { t: 'cube', c: p.c, r: p.r + 1 }] : p.t === 'brick' ? [{ t: 'cube', c: p.c, r: p.r }, { t: 'cube', c: p.c + 1, r: p.r }] : [p]);
      s = await build(b, parts.slice(0, -1));
      b.check('nearly up to the star: not yet', !s.won);
      s = await build(b, parts.slice(-1));
      b.check('the towers built of cubes up to the star: done', s.won, `${s.castle}: ${JSON.stringify(s.blocks)}`);
    },
  },
  'castle-builder-life': {
    about: 'Castle Builder kept while away, after a reload and a turn; a held block on a turn, a lost finger and the iPad put away; broken saved data; a sticker kept when left at the win',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 'life', { [KEY('level')]: '5' }, 'castle-builder/manor');
      s = await build(b, s.target.filter((p) => p.r === 0));
      // after a quiet spell, a hand shows the next block
      const hint = await b.until(`document.querySelector('.hand')?.getAnimations().length > 0`, 16000);
      b.check('after about 12 quiet seconds, a hand shows a block going in', hint > 9000, `${hint} ms`);
      const was = JSON.stringify(s.blocks.map((q) => [q.t, q.c, q.r]).sort());
      const same = (t) => JSON.stringify(t.blocks.map((q) => [q.t, q.c, q.r]).sort()) === was && t.castle === 'manor';
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const quiet = await b.ev(`document.getElementById('game-castle-builder').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length === 0`);
      await b.ev(`location.hash = 'castle-builder'`);
      s = await ready(b);
      b.check('left halfway and opened again, the castle is as it was, and nothing moved while away', same(s) && quiet);
      await b.reload();
      await b.until(`!!document.querySelector('#game-castle-builder .cb-bin')`, 10000);
      s = await ready(b);
      b.check('after a reload the castle is as it was', same(s), JSON.stringify(s.blocks));
      // turned with a block in her hand: it goes back to the tray, and the castle fits the new screen
      const bin = s.bins.cube;
      await b.fingers('touchStart', [[bin.x, bin.y]]);
      for (let k = 1; k <= 4; k++) await b.fingers('touchMove', [[bin.x + k * 20, bin.y - k * 60]]);
      await b.rotate();
      await b.frames(3);
      await b.fingers('touchEnd');
      s = await ready(b);
      b.check('turned sideways with a block held, nothing is dropped, and it all fits', same(s) && !(await b.ev(`!!document.querySelector('#game-castle-builder .cb-held')`)) && await b.ev(FITS), JSON.stringify(s.blocks));
      s = await drop(b, 'brick', 1);
      b.check('sideways, building goes on', s.blocks.length === 4 && has(s, { t: 'brick', c: 1, r: 1 }), JSON.stringify(s.blocks));
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      b.check('turned back upright, it all fits again', await b.ev(FITS));
      // a finger whose lift was lost, then a new one
      await b.ev(`__pe('pointerdown', 4242, ${s.bins.cube.x}, ${s.bins.cube.y}, true, document.querySelector('#game-castle-builder .play-stage'))`);
      const n0 = s.blocks.length;
      s = await drop(b, 'cube', 6);
      b.check('after a lost touch, the next finger still builds', s.blocks.length === n0 + 1, `${n0} → ${s.blocks.length}`);
      // a block lifted off the castle when the iPad is put away goes back to where it was
      const q = s.blocks.find((x) => x.t === 'cube' && x.c === 6);
      await b.fingers('touchStart', [[s.x0 + 6.5 * s.u, s.gy - 0.5 * s.u]]);
      for (let k = 1; k <= 3; k++) await b.fingers('touchMove', [[s.x0 + 6.5 * s.u - k * 30, s.gy - 0.5 * s.u - k * 40]]);
      await b.frames(2);
      const held = await b.ev(`!!document.querySelector('#game-castle-builder .cb-held')`);
      await b.ev(AWAY);
      const down = await b.ev(`!document.querySelector('#game-castle-builder .cb-held')`);
      await b.ev(BACK);
      await b.fingers('touchEnd');
      s = await ready(b);
      b.check('a block lifted when the iPad is put away goes back to its place', held && down && !!q && has(s, q), `held ${held}, down ${down}, ${JSON.stringify(s.blocks)}`);
      // a block dropped off the board flies back to the tray; leaving, or another level, while it flies leaves nothing behind
      const loose = `document.querySelectorAll('#game-castle-builder .cb-held, #game-castle-builder .play-stage > .cb-block').length`;
      const left = [], flew = [];
      for (const go of [`location.hash = ''`, `document.querySelector('#game-castle-builder .size[data-n="4"]').click()`]) {
        s = await ready(b);
        const c = s.bins.brick || Object.values(s.bins)[0], none = await b.ev(loose);
        await b.swipe([[c.x, c.y], [c.x, c.y - 60], [await b.ev('innerWidth - 12'), s.top + 30]], 5);
        flew.push(await b.ev(loose) - none);
        await b.ev(go);
        await sleep(700);
        await b.ev(`location.hash = 'castle-builder'`);
        await ready(b);
        left.push(await b.ev(loose) - none);
      }
      b.check('a block flying back to the tray when she leaves or changes level is not left on the screen', flew.join() === '1,1' && left.join() === '0,0', `flew ${flew}, left ${left}`);
      // the outline lit up for a block with no place yet goes out when she leaves, or it would look like a block
      s = await openAt(b, 'glow', {}, 'castle-builder/twins');
      const cone = s.bins.cone, lit = `!document.querySelector('#game-castle-builder .cb-glow').hidden`;
      await b.swipe([[cone.x, cone.y], [cone.x, cone.y - 40], over(s, 'cone', s.target.find((p) => p.t === 'cone').c)], 6);
      const on = await b.until(lit, 1000) >= 0;
      await b.ev(`location.hash = ''`);
      await sleep(300);
      await b.ev(`location.hash = 'castle-builder'`);
      await b.frames(3);
      b.check('an outline lit up when she leaves is out when she comes back', on && !(await b.ev(lit)), `lit ${on}`);
      // broken saved data: the game still opens and builds
      const bad = [];
      for (const val of ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"level":5,"kind":"copy","castle":"nope","blocks":[],"won":false}',
        '{"v":1,"level":5,"kind":"copy","castle":"manor","blocks":[{"t":"cube","c":0,"r":3}],"won":true}',
        '{"v":1,"level":5,"kind":"copy","castle":"manor","blocks":[{"t":"roof","c":0,"r":0},{"t":"cube","c":0,"r":1}],"won":false}',
        '{"v":1,"level":5,"kind":"ghost","castle":"manor","blocks":"x","won":"yes"}']) {
        s = await openAt(b, `broken${bad.length}`, { [KEY('round')]: val, [KEY('level')]: '5', [KEY('count')]: '[-3]' });
        const p = s.target.slice().sort((x, y) => x.r - y.r)[0];
        s = await drop(b, p.t, p.c);
        if (!(s.level === 5 && s.blocks.length === 1 && !s.won) || b.errors.length) bad.push(val + ' ' + (b.errors[0] || JSON.stringify({ level: s.level, blocks: s.blocks })));
      }
      s = await openAt(b, 'badlevel', { [KEY('level')]: '"x"', [KEY('count')]: '{"4":"x"}' });
      if (s.level !== 4 || b.errors.length) bad.push('level "x": ' + (b.errors[0] || s.level));
      b.check('broken saved castles, levels and counts give a castle that builds', !bad.length, bad.join('; '));
      // left the moment it's done: the sticker is in her book already, and coming back earns no more
      s = await openAt(b, 'leave', {}, 'castle-builder/tower');
      s = await build(b, s.target);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'castle-builder'`);
      s = await ready(b);
      await sleep(1500);
      b.check('left in the moment it\'s finished, the sticker is hers, and coming back shows the princess at home and earns no more', s.won && kept === 1 && s.done && s.princess && (await earned(b)) === 1,
        `won ${s.won}, ${kept} on leaving, done ${s.done}, ${await earned(b)} after`);
    },
  },
};
