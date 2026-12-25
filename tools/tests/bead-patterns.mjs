// Bead Patterns: strings finished by finger at every level, "your turn", the jewellery box, and the game surviving
// what an iPad does to it.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STATE = `(() => {
  const g = document.getElementById('game-bead-patterns');
  const vis = (e) => !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const at = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const rings = [...g.querySelectorAll('.bp-ring')].filter(vis).map((e) => ({ i: +e.dataset.i, want: e.dataset.want, next: e.classList.contains('next'), ...at(e) }));
  const opts = [...g.querySelectorAll('.bp-opt')].filter(vis).map((e) => ({ bead: e.dataset.bead, ...at(e) }));
  const picks = [...g.querySelectorAll('.bp-pick')].filter(vis).map((e) => ({ k: e.dataset.k, ...at(e) }));
  let box = []; try { box = JSON.parse(localStorage.getItem('paintpots:v2:game:bead-patterns:box')) || []; } catch (e) { box = 'unreadable'; }
  return { rings, opts, picks, worn: vis(g.querySelector('.bp-her')) ? g.querySelector('.bp-her').dataset.wear : '', done: vis(g.querySelector('.tray > .done:not(.bp-back)')),
    inBox: vis(g.querySelector('.bp-box')), pieces: g.querySelectorAll('.bp-box .bp-piece').length, saved: Array.isArray(box) ? box.length : -1 };
})()`;
// Once the game's own things stop moving (the endless pulses don't count, nor the kit's pointing hand, which is outside the game).
const CALM = `document.getElementById('game-bead-patterns').getAnimations({ subtree: true }).every((a) => a.playState !== 'running' ||
  a.effect?.getComputedTiming().iterations === Infinity || !!a.effect?.target?.matches?.('.bp-ghost'))`;
async function ready(b) { await b.until(CALM, 6000); await sleep(120); await b.until(CALM, 6000); return b.ev(STATE); }
// Drag a bead from the tray to the next place (the right bead, or a wrong one): the state after.
async function place(b, wrong = false) {
  const s = await ready(b), ring = s.rings.find((r) => r.next) || s.rings[0];
  if (!ring) return s;
  const o = s.opts.find((q) => (wrong ? q.bead !== ring.want : q.bead === ring.want));
  if (o) await b.swipe([[o.x, o.y], [ring.x, ring.y]], 6);
  return ready(b);
}
async function openAt(b, mode, tag, extra = '') {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:game:bead-patterns:mode', '${mode}'); ${extra}`);
  await b.open(`?${tag}#bead-patterns`);
  await b.until(`!!document.querySelector('#game-bead-patterns .bp-opt')`, 10000);
  return ready(b);
}
const inStage = `(() => { const s = document.querySelector('#game-bead-patterns .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('#game-bead-patterns .bp-ring, #game-bead-patterns .bp-opt, #game-bead-patterns .bp-pick')].filter((e) => !e.hidden && e.getClientRects().length).every((e) => {
    const r = e.getBoundingClientRect(); return r.left > s.left - 1 && r.right < s.right + 1 && r.top > s.top - 1 && r.bottom < s.bottom + 1; }); })()`;

// How many stickers in her book came from Bead Patterns.
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'bead-patterns').length; } catch (e) { return -1; } })()`);

export default {
  'bead-patterns-sticker': {
    about: 'Bead Patterns: leaving the moment she picks a necklace, before the done row shows, still earns the string its sticker; coming back earns no more',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 4, 'sticker');
      for (let i = 0; i < 10 && s.rings.length; i++) s = await place(b);
      const choice = await b.until(`(${STATE}).picks.length === 2`, 6000) >= 0;
      s = await ready(b);
      const p = s.picks.find((q) => q.k === 'n');
      await b.tap(p.x, p.y);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const kept = await earned(b);
      await b.ev(`location.hash = 'bead-patterns'`);
      const back = await b.until(`(${STATE}).done`, 5000) >= 0;
      await sleep(1500);
      b.check('left as she picks the necklace, the string earns its sticker, once, and is finished on coming back', choice && kept === 1 && back && await earned(b) === 1, `choice ${choice}, ${kept} on leaving, back ${back}, ${await earned(b)} after`);
    },
  },
  'bead-patterns': {
    about: 'Bead Patterns at each level by finger: a wrong bead hops back, the string fills, and becomes a necklace or crown kept in the jewellery box; "your turn" too',
    quick: true,
    async run(b) {
      await b.ipad();
      let saved = 0;
      for (const [mode, count, k] of [[4, 0, 'n'], [5, 1, 'c'], [6, 0, 'n'], [6, 1, 'c']]) {
        const name = `level ${mode}${mode === 6 ? (count ? ' (growing)' : ' (two beats)') : ''}`;
        let s = await openAt(b, mode, `m${mode}${count}`, `localStorage.setItem('paintpots:v2:game:bead-patterns:count', '${count}'); localStorage.setItem('paintpots:v2:game:bead-patterns:box', '${JSON.stringify(Array(saved).fill({ k: 'n', b: [[0, 0], [2, 0]] }))}')`);
        const gaps = s.rings.length;
        b.check(`${name}: gaps to fill, the next one pulsing, and beads in the tray that include every one needed`, gaps >= 2 && s.rings.filter((r) => r.next).length === 1 && s.rings.every((r) => s.opts.some((o) => o.bead === r.want)),
          `${gaps} gaps, ${s.opts.length} beads in the tray`);
        s = await place(b, true);
        b.check(`${name}: the wrong bead hops back and the gap stays`, s.rings.length === gaps);
        s = await place(b);
        b.check(`${name}: the right bead fills its gap`, s.rings.length === gaps - 1);
        // the next one by a tap on the tray: it flies to the pulsing gap
        const ring = s.rings.find((r) => r.next), o = s.opts.find((q) => q.bead === ring.want);
        await b.tap(o.x, o.y);
        await b.until(`document.querySelector('#game-bead-patterns .bp-ghost').hidden`, 2000);
        s = await ready(b);
        b.check(`${name}: a tap on the right bead sends it to the pulsing gap`, s.rings.length === gaps - 2 && !s.rings.some((r) => r.i === ring.i));
        for (let i = 0; i < 8 && s.rings.length; i++) s = await place(b);
        const choice = await b.until(`(${STATE}).picks.length === 2`, 6000) >= 0;
        s = await ready(b);
        b.check(`${name}: the full string sings, then offers a necklace or a crown`, choice && !s.rings.length);
        const p = s.picks.find((q) => q.k === k);
        await b.tap(p.x, p.y);
        await b.until(`(${STATE}).done`, 4000);
        s = await ready(b);
        saved++;
        b.check(`${name}: the princess wears it, and it goes in the jewellery box`, s.worn === k && s.done && s.saved === saved, `wearing ${s.worn}, ${s.saved} saved`);
      }
      // the jewellery box, from the done row, and back
      await b.ev(`[...document.querySelectorAll('#game-bead-patterns .tray > .done:not(.bp-back) .btn')].at(-1).click()`);
      await b.until(`(${STATE}).inBox`, 4000);
      let s = await ready(b);
      b.check('the jewellery box shows every piece kept', s.inBox && s.pieces === saved && (await b.ev('location.hash')) === '#bead-patterns/box', `${s.pieces} pieces`);
      const piece = await b.at('#game-bead-patterns .bp-piece', 2);
      await b.tap(piece.x, piece.y);
      b.check('tapping a piece puts it on her', (await b.ev(`document.querySelectorAll('#game-bead-patterns .bp-piece')[2].getAttribute('aria-pressed')`)) === 'true');
      const back = await b.at('#game-bead-patterns .bp-back .btn');
      await b.tap(back.x, back.y);
      b.check('the box\'s button goes back to the beads', await b.until(`!(${STATE}).inBox && location.hash === '#bead-patterns'`, 4000) >= 0);
      // your turn: any beads, a shape tab, take one off, finish
      let c = await b.at('#game-bead-patterns .size[data-n="1"]');
      await b.tap(c.x, c.y);
      s = await ready(b);
      b.check('"your turn" starts an empty string with every colour in the tray', s.rings.length === 1 && s.opts.length === 7);
      const landed = `document.querySelector('#game-bead-patterns .bp-ghost').hidden`;
      for (let i = 0; i < 4; i++) { const q = (await ready(b)).opts[i % 2 ? 4 : 1]; await b.tap(q.x, q.y); await b.until(landed, 2000); }
      c = await b.at('#game-bead-patterns .bp-tab', 2);
      await b.tap(c.x, c.y);
      s = await ready(b);
      await b.swipe([[s.opts[3].x, s.opts[3].y], [s.rings[0].x, s.rings[0].y]], 6);
      await ready(b);
      c = await b.at('#game-bead-patterns .bp-undo');
      await b.tap(c.x, c.y);
      const round = await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:game:bead-patterns:round'))`);
      b.check('in "your turn" anything goes on, in any shape, and the last bead comes off', round.beads.length === 4 && round.mode === 1, JSON.stringify(round.beads));
      c = await b.at('#game-bead-patterns .bp-finish');
      await b.tap(c.x, c.y);
      await b.until(`(${STATE}).picks.length === 2`, 5000);
      s = await ready(b);
      await b.tap(s.picks[1].x, s.picks[1].y);
      await b.until(`(${STATE}).done`, 4000);
      s = await ready(b);
      b.check('the finished "your turn" string becomes a crown in the box too', s.worn === 'c' && s.saved === saved + 1);
    },
  },
  'bead-patterns-life': {
    about: 'Bead Patterns kept while away, after a reload and a turn; lost and extra fingers; broken saved data and outfit',
    quick: true,
    async run(b) {
      await b.ipad();
      let s = await openAt(b, 5, 'life');
      s = await place(b);
      // left alone, after a quiet spell a hand carries the right bead to the gap
      const hint = await b.until(`document.querySelector('.hand')?.getAnimations().length > 0`, 16000);
      b.check('after about 12 quiet seconds, a hand shows what to do', hint > 9000, `${hint} ms`);
      const was = s.rings.map((r) => r.i).join();
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      const quiet = await b.ev(`document.getElementById('game-bead-patterns').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length === 0`);
      await b.ev(`location.hash = 'bead-patterns'`);
      s = await ready(b);
      b.check('left halfway and opened again, the string is as it was, and nothing moved while away', s.rings.map((r) => r.i).join() === was && quiet, `${was} → ${s.rings.map((r) => r.i).join()}`);
      await b.reload();
      await b.until(`!!document.querySelector('#game-bead-patterns .bp-opt')`, 10000);
      s = await ready(b);
      b.check('after a reload the string is as it was', s.rings.map((r) => r.i).join() === was);
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      const fit = await b.ev(`${inStage} && document.documentElement.scrollWidth <= innerWidth`);
      s = await place(b);
      b.check('turned sideways, the string and tray fit, and beads still go on', fit && s.rings.length === was.split(',').length - 1, `fits ${fit}`);
      await b.rotate();
      await b.frames(3);
      s = await ready(b);
      b.check('turned back upright, it all fits again', await b.ev(inStage));
      // a finger whose lift was lost on a tray bead, then a new one
      const o = s.opts[0];
      await b.ev(`__pe('pointerdown', 4242, ${o.x}, ${o.y}, true, document.querySelectorAll('#game-bead-patterns .bp-opt')[0])`);
      const n0 = s.rings.length;
      s = await place(b);
      b.check('after a lost touch, the next finger still places beads', s.rings.length === n0 - 1 && (await b.ev(`document.querySelectorAll('#game-bead-patterns .bp-opt.out').length`)) === 0);
      // broken saved data: the game still opens and plays, and the princess still dresses
      const bad = [];
      const junk = ['{oops', 'null', '42', '"text"', '[]', '{}', '{"v":1,"mode":5,"beads":[[0,0],[9,9]],"gaps":[1],"got":[],"opts":[],"phase":"play","wear":null,"tab":0}',
        '{"v":1,"mode":4,"beads":[[0,0],[2,0],[0,0],[2,0]],"gaps":[3],"got":[3],"opts":[[0,0],[2,0]],"phase":"worn","wear":"x","tab":0}'];
      for (const val of junk) {
        await b.open('');
        await b.ev(`localStorage.clear(); for (const k of ['round', 'box']) localStorage.setItem('paintpots:v2:game:bead-patterns:' + k, ${JSON.stringify(val)});
          localStorage.setItem('paintpots:v2:game:bead-patterns:mode', '"x"'); localStorage.setItem('paintpots:v2:game:bead-patterns:count', '-3');
          localStorage.setItem('paintpots:v2:dressup', ${JSON.stringify(val === '{}' ? '{"styles":[1],"colors":{"hair":"x","dress":-4}}' : val)})`);
        await b.open(`?broken=${bad.length}${val.length}#bead-patterns`);
        await b.until(`!!document.querySelector('#game-bead-patterns .bp-opt')`, 10000);
        s = await ready(b);
        const n = s.rings.length;
        s = await place(b);
        if (!(n >= 2 && s.rings.length === n - 1) || b.errors.length) bad.push(`${val}: ${b.errors[0] || `${n} → ${s.rings.length} gaps`}`);
        await b.ev(`location.hash = 'bead-patterns/box'`);
        if (await b.until(`(${STATE}).inBox && document.querySelector('#game-bead-patterns .bp-mirror canvas').width > 0`, 4000) < 0 || b.errors.length) bad.push(`${val}: the box ${b.errors[0] || "doesn't open"}`);
      }
      b.check('broken saved rounds, boxes, modes and outfits: a fresh string that plays, and a box that opens', !bad.length, bad.join('; '));
      // two fingers at once: only the first one's bead moves. (Last: after a second touch point, Chrome's touch
      // emulation drops every touch on the next few pages it opens.)
      s = await openAt(b, 4, 'fingers');
      const ring = s.rings.find((r) => r.next), n2 = s.rings.length, [p, q] = [s.opts.find((x) => x.bead === ring.want), s.opts.find((x) => x.bead !== ring.want)];
      await b.fingers('touchStart', [[p.x, p.y, 1]]);
      await b.fingers('touchStart', [[p.x, p.y, 1], [q.x, q.y, 2]]);
      for (let k = 1; k <= 6; k++) await b.fingers('touchMove', [[p.x + ((ring.x - p.x) * k) / 6, p.y + ((ring.y - p.y) * k) / 6, 1], [q.x - k * 15, q.y - k * 20, 2]]);
      await b.frames(1);
      await b.fingers('touchEnd');
      s = await ready(b);
      b.check('with two fingers down, only the first one\'s bead goes on', s.rings.length === n2 - 1 && !s.rings.some((r) => r.i === ring.i) &&
        (await b.ev(`document.getElementById('game-bead-patterns').querySelector('.bp-ghost').hidden`)));
    },
  },
  'bead-patterns-full': {
    about: 'Bead Patterns: a string saved full, before it sang, sings when the game opens and lets her pick necklace or crown',
    quick: true,
    async run(b) {
      await b.ipad();
      const R = { v: 1, mode: 4, beads: [0, 2, 0, 2, 0, 2, 0, 2].map((c) => [c, 0]), gaps: [6, 7], got: [6, 7], opts: [[0, 0], [2, 0], [1, 0]], phase: 'play', wear: null, tab: 0, kind: 'end' };
      await b.open('');
      await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:game:bead-patterns:mode', '4'); localStorage.setItem('paintpots:v2:game:bead-patterns:round', ${JSON.stringify(JSON.stringify(R))});`);
      await b.open('?full#bead-patterns');
      const asked = await b.until(`(${STATE}).picks.length === 2`, 8000) >= 0;
      b.check('it asks: necklace or crown?', asked, JSON.stringify(await b.ev(STATE)));
      if (!asked) return;
      await sleep(600);
      const s = await ready(b);
      await b.tap(s.picks[0].x, s.picks[0].y);
      b.check('and the string is worn and done', await b.until(`(${STATE}).done`, 8000) >= 0);
    },
  },
};
