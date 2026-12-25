// Paint Drop: parts dragged by finger onto their shadows, turned with a tap, and a pour that lands in the pot.
import fs from 'node:fs';

const S = '#game-paint-drop .pd-stage';
const state = (b) => b.ev(`document.querySelector('${S}').dataset.state`);
const data = (b) => b.ev(`({ ...document.querySelector('${S}').dataset })`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Where each part of the answer goes, from the shadows: { id, x, y, d, cell } in screen pixels.
const shadows = (b) => b.ev(`[...document.querySelectorAll('#game-paint-drop .pd-ghost')].map((g) => { const r = g.getBoundingClientRect();
  return { id: g.dataset.id, x: r.left + r.width / 2, y: r.top + r.height / 2, d: +g.dataset.d, k: g.dataset.k, cell: r.width }; })`);
// Drag part id from the tray to (x, y) with a finger. The part rides a quarter of a cell above the finger.
async function dragPart(b, id, x, y, cell) {
  const s = await b.at(`#game-paint-drop .pd-slot[data-id="${id}"]`);
  await b.swipe([[s.x, s.y], [x, y + cell * 0.25]], 8);
}
// Build the answer: every part on its shadow, turned the right way (parts start sloping right on levels 5 and 6).
async function solve(b) {
  for (const g of await shadows(b)) {
    await dragPart(b, g.id, g.x, g.y, g.cell);
    if (g.d < 0 && g.k !== 'bumper' && (await b.ev(`document.querySelector('${S}').dataset.level`)) !== '4') await b.tap(g.x, g.y);
  }
}
async function pour(b) {
  const t = await b.at('#game-paint-drop .pd-tap:not(:disabled)');
  await b.tap(t.x, t.y);
}
// Pour, and wait until the drops have landed and the next puzzle (or the finished picture) is up.
async function pourAndWin(b, idx) {
  await pour(b);
  return b.until(`(() => { const d = document.querySelector('${S}').dataset; return d.state === 'done' || (d.state === 'ready' && +d.idx === ${idx + 1}); })()`, 15000);
}

export default {
  'paint-drop': {
    about: 'Paint Drop on an iPad: a miss costs nothing, five puzzles with parts dragged onto their shadows paint the picture, and it survives turning, leaving, reloading and a lost finger',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('#paint-drop');
      const ready = await b.until(`document.querySelector('${S}')?.dataset.state === 'ready'`, 10000) >= 0;
      b.check('opens on level 4, puzzle 1, with the part shown by its shadow', ready && (await b.ev(`document.querySelector('#game-paint-drop .size[aria-checked="true"]').dataset.n`)) === '4' &&
        await b.ev(`!!document.querySelector('#game-paint-drop .pd-ghost.on')`), JSON.stringify(await data(b)));
      // a wrong move: pouring with nothing placed misses, and the drop comes back
      await pour(b);
      const ran = await b.until(`document.querySelector('${S}').dataset.state === 'running'`, 2000) >= 0;
      const back = await b.until(`document.querySelector('${S}').dataset.state === 'ready'`, 12000) >= 0;
      b.check('pouring with no part misses softly: the drop comes back and the puzzle stays', ran && back && (await data(b)).idx === '0');
      // a finger whose lift got lost on the tray doesn't stop the next drag
      const s0 = await b.at('#game-paint-drop .pd-slot');
      await b.ev(`__pe('pointerdown', 4242, ${s0.x}, ${s0.y}, true, document.elementFromPoint(${s0.x}, ${s0.y}))`);
      // the first puzzle: place the part, turn the iPad, leave and come back, reload, then pour
      let g = (await shadows(b))[0];
      await dragPart(b, g.id, g.x, g.y, g.cell);
      const placed = (await data(b)).placed === '1' && await b.ev(`!document.querySelector('#game-paint-drop .pd-ghost.on')`);
      b.check('after a lost touch, a finger drags the part onto its shadow, and the shadow goes', placed, JSON.stringify(await data(b)));
      await b.rotate();
      await b.frames(3);
      g = (await shadows(b))[0];
      const fits = await b.ev(`(() => { const r = document.querySelector('#game-paint-drop .pd-board').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.left >= -1; })()`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await b.ev(`location.hash = 'paint-drop'`);
      await b.until(`document.querySelector('${S}').dataset.state === 'ready'`, 5000);
      const kept = (await data(b)).placed === '1';
      await b.reload();
      await b.until(`document.querySelector('${S}')?.dataset.state === 'ready'`, 10000);
      const saved = (await data(b)).placed === '1' && (await data(b)).idx === '0';
      b.check('turned sideways the board still fits, and the part stays put through leaving, coming back and a reload', fits && kept && saved, `fits ${fits}, kept ${kept}, saved ${saved}`);
      let ok = await pourAndWin(b, 0) >= 0;
      const painted = ok && await b.ev(`(() => { const c = document.querySelector('#game-paint-drop .pd-pic'); const x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height).data; let red = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 90 && d[i + 2] < 120) red++; return red; })()`);
      b.check('the drop lands in its pot, paints the first part of the picture, and the next puzzle comes up', ok && painted > 50, `red pixels ${painted}`);
      // four more, back upright, finish the picture
      await b.rotate();
      await b.frames(3);
      for (let i = 1; i < 5 && ok; i++) {
        await b.settle(`document.querySelector('#game-paint-drop .pd-ghost')?.getBoundingClientRect().left`);
        await solve(b);
        ok = await pourAndWin(b, i) >= 0;
        if (!ok) b.check(`puzzle ${i + 1} of level 4 is solved by its shadows`, false, JSON.stringify(await data(b)));
      }
      const done = ok && await b.until(`!document.querySelector('#game-paint-drop .done').hidden`, 8000) >= 0;
      const prog = await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:game:paint-drop:progress'))`);
      b.check('five drops paint the whole picture: the well-done panel, and the level moves on to the next picture', done && prog['4'].i === 5, JSON.stringify(prog));
      // the next picture starts from its own first puzzle
      await b.ev(`document.querySelector('#game-paint-drop .done .btn.primary').click()`);
      b.check('"next picture" opens puzzle 6', await b.until(`document.querySelector('${S}').dataset.idx === '5' && document.querySelector('${S}').dataset.state === 'ready'`, 5000) >= 0);
    },
  },
  'paint-drop-levels': {
    about: 'Paint Drop levels 5 and 6 (turning parts, two drops mixing, a bell that lets a second tap pour), the sandbox, the level kept, and broken saved data',
    quick: true,
    async run(b) {
      await b.ipad({ width: 1180, height: 820 });
      await b.open('#paint-drop');
      await b.until(`document.querySelector('${S}')?.dataset.state === 'ready'`, 10000);
      // level 5, puzzle 3: two ramps that both need turning
      await b.ev(`localStorage.setItem('paintpots:v2:game:paint-drop:progress', JSON.stringify({ 5: { i: 2, parts: [] }, 6: { i: 4, parts: [] } }))`);
      let c = await b.at('#game-paint-drop .size[data-n="5"]');
      await b.tap(c.x, c.y);
      await b.until(`document.querySelector('${S}').dataset.level === '5' && document.querySelector('${S}').dataset.idx === '2'`, 5000);
      b.check('level 5 hides the shadows until a hint', await b.ev(`!document.querySelector('#game-paint-drop .pd-ghost.on')`));
      await solve(b);
      b.check('level 5: two ramps turned the other way steer the drop into its pot', await pourAndWin(b, 2) >= 0, JSON.stringify(await data(b)));
      // level 6, puzzle 5: the first drop rings the bell, which lets the second tap pour; both mix in the pot
      c = await b.at('#game-paint-drop .size[data-n="6"]');
      await b.tap(c.x, c.y);
      await b.until(`document.querySelector('${S}').dataset.level === '6' && document.querySelector('${S}').dataset.idx === '4'`, 5000);
      const taps = await b.ev(`document.querySelectorAll('#game-paint-drop .pd-tap').length`);
      await solve(b);
      b.check('level 6: one drop rings the bell, the other tap pours, and both land together in the pot', taps === 2 && await pourAndWin(b, 4) >= 0, JSON.stringify(await data(b)));
      // the sandbox: a ramp from the box, a pour from each tap, and paint in the pots
      c = await b.at('#game-paint-drop .size[data-n="0"]');
      await b.tap(c.x, c.y);
      await b.until(`document.querySelector('${S}').dataset.state === 'free'`, 5000);
      const slot = await b.at('#game-paint-drop .pd-slot');
      const cell = await b.ev(`document.querySelector('#game-paint-drop .pd-board').getBoundingClientRect().width / 7`);
      const board = await b.ev(`(() => { const r = document.querySelector('#game-paint-drop .pd-board').getBoundingClientRect(); return { x: r.left, y: r.top }; })()`);
      await b.swipe([[slot.x, slot.y], [board.x + cell * 1.5, board.y + cell * 2.5 + cell * 0.25]], 8);
      for (let i = 0; i < 3; i++) { const t = await b.at('#game-paint-drop .pd-tap'); await b.tap(t.x, t.y); await sleep(250); }
      const mixed = await b.until(`(() => { const f = JSON.parse(localStorage.getItem('paintpots:v2:game:paint-drop:free') || '{}'); return f.parts?.length === 1 && f.pots?.flat().reduce((a, v) => a + v, 0) >= 3; })()`, 10000) >= 0;
      b.check('the sandbox: a ramp from the box steers three red drops into a pot, which fills with paint', mixed, await b.ev(`localStorage.getItem('paintpots:v2:game:paint-drop:free')`));
      // the level is kept
      await b.reload();
      b.check('the level she chose is kept', await b.until(`document.querySelector('${S}')?.dataset.state === 'free' && document.querySelector('#game-paint-drop .size[aria-checked="true"]').dataset.n === '0'`, 10000) >= 0);
      // broken saved data: it still opens and plays
      const bad = [];
      for (const v of ['{oops', 'null', '42', '"x"', '[1,2]', '{"4":{"i":99,"parts":[[1,9,9],"x",null]},"5":7}', '{"parts":[["ramp",1,3,3],["ramp",1,3,3],["nope",1,1,1]],"pots":[[1,2],"x"]}']) {
        await b.ev(`['level', 'progress', 'free'].forEach((k) => localStorage.setItem('paintpots:v2:game:paint-drop:' + k, ${JSON.stringify(v)}))`);
        await b.reload();
        const ok = await b.until(`['ready', 'free'].includes(document.querySelector('${S}')?.dataset.state)`, 8000) >= 0;
        const t = await b.at('#game-paint-drop .pd-tap');
        if (t) await b.tap(t.x, t.y);
        if (!ok || b.errors.length) bad.push(v);
      }
      b.check('broken saved data still opens a board that pours', !bad.length, bad.join('  '));
    },
  },
  'paint-drop-answers': {
    about: 'Paint Drop: every puzzle is won by its own answer, and needs it; the seventh of level 4 is won by finger, from the start and from a save with the bumper where its shadow used to be',
    quick: true,
    async run(b) {
      const src = fs.readFileSync(new URL('../../games/paint-drop.js', import.meta.url), 'utf8');
      const { PUZZLES, parse, works } = new Function(`${src.slice(src.indexOf('const COLS = 7'), src.indexOf('/* ---------- paints and pictures'))}\nreturn { PUZZLES, parse, works };`)();
      const bad = Object.keys(PUZZLES).flatMap((lv) => PUZZLES[lv].map((rows, i) => {
        const pz = parse(rows);
        return !works(pz, pz.parts) ? `level ${lv}, puzzle ${i + 1}: its answer misses` : works(pz, []) ? `level ${lv}, puzzle ${i + 1}: works with nothing placed` : '';
      })).filter(Boolean);
      b.check(`all ${Object.values(PUZZLES).flat().length} puzzles are won by their own answers, and not without`, !bad.length, bad.join('; '));
      await b.ipad();
      for (const [parts, what] of [[[], 'the bumper dragged onto its shadow from the tray'], [[[1, 4, 3]], 'a save with the bumper where its shadow used to be: dragged onto the shadow']]) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:game:paint-drop:progress', '${JSON.stringify({ 4: { i: 6, parts } })}')`);
        await b.open(`?parts=${parts.length}#paint-drop`);
        await b.until(`document.querySelector('${S}')?.dataset.state === 'ready' && document.querySelector('${S}').dataset.idx === '6'`, 10000);
        await b.settle(`document.querySelector('#game-paint-drop .pd-ghost')?.getBoundingClientRect().left`);
        const [g] = await shadows(b);
        if (!parts.length) await dragPart(b, g.id, g.x, g.y, g.cell);
        else {
          // the bumper is on the board, a cell from its shadow: a finger on it carries it over
          const r = await b.ev(`(() => { const q = document.querySelector('#game-paint-drop .pd-board').getBoundingClientRect(); return { x: q.left, y: q.top }; })()`);
          const from = [r.x + g.cell * 4.5, r.y + g.cell * 3.5];
          await b.swipe([from, [g.x, g.y + g.cell * 0.25]], 8);
        }
        await sleep(300);
        b.check(`level 4, puzzle 7, ${what}: the drop lands in its pot`, await pourAndWin(b, 6) >= 0, JSON.stringify(await data(b)));
      }
    },
  },
};
