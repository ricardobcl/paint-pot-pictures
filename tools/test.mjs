// Browser tests: each runs in a fresh headless Chrome with its sound muted and its voice silent (see silent.mjs), on a
// local server for index.html.
//
//   node tools/test.mjs              the default tests, a few Chromes at once
//   node tools/test.mjs soak         the tests you name (soak and monkeysoak are long, and not in the default run)
//   node tools/test.mjs --list       every test and what it checks
//   -j 6 (or --jobs 6)               how many Chromes run at once (default 4; -j 1 runs them one by one)
//   --seed 123 (or SEED=123)         replay a seeded run (the monkey, the chaos tests): each prints its seed
//   A name given twice runs twice, at once with -j: node tools/test.mjs -j 6 persist persist persist ...
//
// More tests can live in tools/tests/*.mjs, each file doing
//   export default { name: { about: 'what it checks', run: async (b) => { ... }, quick: true } }
// run gets the same helper b as the tests here (b.open, b.ev, b.until, b.tap, b.check and the rest, see browser()).
// Quick ones join the default run; the others run when named.
//
// Set CHROME to the browser if it isn't Google Chrome in /Applications. What the tests expect (how many cards,
// which shelf holds what, where Next goes) is read from index.html, so adding pictures needs no change here.
// An uncaught error, an unhandled rejection or a console.error in the page or its worker fails the test it happens
// in, and a failed test leaves a screenshot in tools/out/fail-<test>.png. Google Fonts are answered with an empty
// stylesheet, so the tests never wait on the network.
//
// Time limits (b.until's, b.settle's, and each test's) stretch while the machine is busy, so a test fails for being
// stuck, not for sharing the machine with other Chromes: see busy().
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SILENT } from './silent.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'tools', 'out');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const PICS = JSON.parse(page.match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
const themesSrc = page.slice(page.indexOf('const THEMES'), page.indexOf('];', page.indexOf('const THEMES')));
const THEMES = [...themesSrc.matchAll(/\{ id: '([\w-]+)', title: '([^']+)'/g)].map((m) => ({ id: m[1], title: m[2] }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// How busy the machine is: threads waiting to run per core, over the last minute, from 1 to 4. A time limit counts a
// second as 1 / busy() of a second, so with twice as much to run as there are cores, it lasts twice as long; and a
// stuck test still fails within 4 times its limit, however busy the machine.
const CORES = os.availableParallelism?.() || os.cpus().length;
const busy = () => Math.min(4, Math.max(1, os.loadavg()[0] / CORES));
// A clock for a time limit of ms: left() is how much of it is left, each second counted as 1 / busy() of one.
const budget = (ms) => { let t = Date.now(); return { left() { const now = Date.now(); ms -= (now - t) / busy(); t = now; return ms; } }; };
// A small seeded random number generator (mulberry32): the monkey's moves, and the page's Math.random in its runs.
const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LEVEL1 = PICS.find((p) => p.level === 1);
const SMALL = PICS.filter((p) => p.level <= 2);  // the pictures memory, dot to dot and the puzzle shelf draw on
// The games beyond the first six, each from its own file in games/ (see GAMES.md): one tile each on the games screen.
const ADDED = fs.existsSync(path.join(ROOT, 'games')) ? fs.readdirSync(path.join(ROOT, 'games')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)) : [];
const TILES = 6 + ADDED.length;

// Where each address leads (the routing at the end of index.html), and what each screen shows once it can be played.
const ROUTES = (pic) => [['', 'hub'], ['paint', 'shelf'], [pic, 'board'], ['puzzles', 'puzzles'], [`puzzle/${pic}`, 'jigsaw'],
  ['memory', 'memory'], ['dots', 'dots'], [`dots/${pic}`, 'dotplay'], ['stickers', 'stickers'], ['dressup', 'dressup'], ...ADDED.map((id) => [id, 'game-' + id])];
const BAD = ['nope', 'puzzle/nope', 'dots/nope', 'puzzle/', 'dots/', 'puzzle', 'PAINT'];
// Every memory card has its face drawn (a canvas can be sized and still blank, so this looks at its middle pixel).
const FACES = `[...document.querySelectorAll('.mcard canvas')].every((c) => c.width > 0 && c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3] > 0)`;
const READY = {
  hub: `document.querySelectorAll('.game').length === ${TILES}`,
  shelf: `document.querySelectorAll('#shelf .card').length === ${PICS.length}`,
  board: `document.getElementById('loading').hidden && document.querySelectorAll('#pots .pot').length > 0 && document.getElementById('cv').width > 0`,
  puzzles: `document.querySelectorAll('#puzzle-shelf .card').length > 0`,
  jigsaw: `document.getElementById('jig-loading').hidden && document.querySelectorAll('.piece').length > 0 && document.getElementById('jig-board').width > 0`,
  memory: `document.querySelectorAll('.mcard').length > 0 && ${FACES}`,
  dots: `document.querySelectorAll('#dots-shelf .card').length > 0`,
  dotplay: `!document.getElementById('dot-next').hidden || !document.getElementById('dot-done').hidden`,
  stickers: `document.querySelectorAll('.scene-btn').length > 0 && document.querySelectorAll('.tray-sticker').length > 0 && document.getElementById('scene-cv').width > 0`,
  dressup: `document.querySelectorAll('.dress-tab').length > 0 && document.getElementById('dress-cv').width > 0`,
};
const screenOf = (hash) => {
  const fixed = { '': 'hub', paint: 'shelf', puzzles: 'puzzles', memory: 'memory', dots: 'dots', stickers: 'stickers', dressup: 'dressup' };
  if (Object.hasOwn(fixed, hash)) return fixed[hash];
  const id = (x) => PICS.some((p) => p.id === x);
  return id(hash) ? 'board' : hash.startsWith('puzzle/') && id(hash.slice(7)) ? 'jigsaw' : hash.startsWith('dots/') && id(hash.slice(5)) ? 'dotplay'
    : ADDED.includes(hash.split('/')[0]) ? 'game-' + hash.split('/')[0] : 'hub';
};
// A screen's element id: the first six games' screens are <name>-screen, and each added game's is game-<id>.
const screenId = (screen) => screen.startsWith('game-') ? screen : screen + '-screen';
const inView = (sel) => `[...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length).every((e) => {
  const r = e.getBoundingClientRect(); return r.left > -1 && r.top > -1 && r.right < innerWidth + 1 && r.bottom < innerHeight + 1; })`;
const inside = (sel, box) => `(() => { const b = document.querySelector(${JSON.stringify(box)}).getBoundingClientRect();
  return [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length).every((e) => {
    const r = e.getBoundingClientRect(); return r.left > b.left - 1 && r.top > b.top - 1 && r.right < b.right + 1 && r.bottom < b.bottom + 1; }); })()`;

const TESTS = {
  // Every card gets its picture, cut by one worker, without errors.
  async load(b) {
    const t = await b.open('#paint', { worker: true });
    // about 20 s on a quiet machine; the limit stretches while the machine is busy (see busy)
    const ms = await b.until(`document.querySelectorAll('.card').length === ${PICS.length} && !document.querySelector('.card.is-loading')`, 120000);
    b.check(`all ${PICS.length} cards drawn`, ms >= 0, ms >= 0 ? `${ms} ms` : `${await b.ev(`document.querySelectorAll('.card.is-loading').length`)} cards still waiting`);
    b.check('one worker cut them', (await b.ev('window.__workers')) === 1);
    b.check('heap after loading', true, `${await b.heapMB()} MB`);
    return t;
  },
  // The shelves hold the pictures in index.html's order, and Next stays on the shelf, going round at the end.
  async shelves(b) {
    await b.open('#paint');
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length}`, 30000);
    const want = [
      ...THEMES.map((t) => ({ title: t.title, names: PICS.filter((p) => p.theme === t.id).map((p) => p.name) })),
      ...[1, 2, 3, 4, 5, 6].map((n) => ({ title: `Level ${n}`, names: PICS.filter((p) => !p.theme && p.level === n).map((p) => p.name) })),
    ];
    const got = await b.ev(`[...document.querySelectorAll('section.level')].map((s) => ({ title: s.querySelector('h2').textContent, names: [...s.querySelectorAll('.card-name')].map((n) => n.textContent) }))`);
    b.check('shelves in order, each with its pictures', JSON.stringify(got) === JSON.stringify(want), got.map((s) => `${s.title} (${s.names.length})`).join(', '));
    for (const theme of [...THEMES.map((t) => t.id), undefined]) {
      const mates = PICS.filter((p) => p.theme === theme);
      for (const i of [0, mates.length - 1]) {
        const from = mates[i].id, to = mates[(i + 1) % mates.length].id;
        await b.ev(`location.hash = '${from}'`);
        await b.until(`location.hash === '#${from}' && document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
        await b.ev(`document.getElementById('next').click()`);
        const ok = await b.until(`location.hash === '#${to}'`, 3000) >= 0;
        b.check(`Next after ${from} goes to ${to}`, ok, ok ? '' : `went to ${await b.ev('location.hash')}`);
      }
    }
  },
  // The monkey: random taps, drags, pinches and two-finger chaos on an iPad, all over the games, with a seed to replay
  // it (--seed): no errors, always exactly one screen, the one in the address, no stuck overlays, and it still answers.
  async monkey(b) { await monkey(b, 200, 20); },
  // Every address shows exactly one screen, the right one, ready to play: on the way through, after a reload there
  // (which opens it as a deep link would), and going back and then forward through them all. Unknown ones show the games.
  async routes(b) {
    const pic = await dotPic(b);
    const want = [...ROUTES(pic), ...BAD.map((h) => [h, 'hub'])], bad = [];
    let seen = 0;
    const at = async (hash, screen, how) => {
      const ok = await b.until(`location.hash === ${JSON.stringify(hash && '#' + hash)}`, 10000) >= 0 && await b.showing(screen, 10000) >= 0;
      if (!ok) bad.push(`#${hash} ${how}: ${(await b.screens().catch(() => [])).join(' + ') || 'no screen'} at ${await b.ev('location.hash').catch(() => '?')}, not ready`);
      if (b.errors.length > seen) bad.push(`#${hash} ${how}: ${b.errors[seen]}`);
      seen = b.errors.length;
    };
    await b.open('?walk#');
    for (const [hash, screen] of want) {
      await b.ev(`location.hash = ${JSON.stringify(hash)}`);
      await at(hash, screen, 'on the way');
      await b.reload();
      await at(hash, screen, 'reloaded');
    }
    // Chrome keeps only the last 50 pages of history, so back and forward go through the last 45 at most.
    const first = Math.max(0, want.length - 45);
    for (let i = want.length - 2; i >= first; i--) { await b.ev('history.back()'); await at(...want[i], 'going back'); }
    for (let i = first + 1; i < want.length; i++) { await b.ev('history.forward()'); await at(...want[i], 'going forward'); }
    b.check(`${want.length} addresses, each reloaded, then back and forward through the last ${want.length - first}`, !bad.length, bad.join('; '));
  },
  // Saved data that is broken or the wrong shape, key by key, and a device that can't store anything (private mode)
  // or is full: every game still opens and plays, without errors, and keeps what the child did while it's open.
  async storage(b) {
    const pic = await dotPic(b);
    await b.ev(`location.hash = 'stickers'`);
    await b.until(READY.stickers, 10000);
    const scenes = await b.ev(`[...document.querySelectorAll('.scene-btn')].map((e) => e.dataset.id)`);
    const BROKEN = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]'];
    const cases = [
      ['settings', [...BROKEN, '{"pieces":"9","pairs":{},"dots":[20],"scene":7}'], ['puzzles', 'memory', 'dots', 'stickers']],
      [LEVEL1.id, ['', 'x', '2'.repeat(34), '1'.repeat(999), '{}'], ['paint', LEVEL1.id, 'puzzles']],
      ['dots', BROKEN, [`dots/${pic}`, 'dots']],
      ['stickers:*', BROKEN, ['stickers']],
      ['dressup', [...BROKEN, '{"styles":[1],"colors":{"hair":"x"}}'], ['dressup']],
    ];
    let n = 0;
    for (const [key, values, hashes] of cases) {
      const bad = [];
      let why = '';
      for (const val of values) {
        const keys = key === 'stickers:*' ? scenes.map((s) => `stickers:${s}`) : [key];
        await b.ev(`localStorage.clear(); ${keys.map((k) => `localStorage.setItem('paintpots:v2:${k}', ${JSON.stringify(val)});`).join(' ')}`);
        await b.open(`?case=${n++}#`);
        let ok = true;
        for (const hash of hashes) {
          await b.ev(`location.hash = ${JSON.stringify(hash)}`).catch(() => {});
          const seen = await b.showing(screenOf(hash), 5000) >= 0;
          if (seen && hash === 'stickers') for (const s of scenes) { await b.ev(`document.querySelector('.scene-btn[data-id="${s}"]').click()`).catch(() => {}); }
          if (seen && hash === 'dressup') await b.ev(`document.getElementById('dress-random').click()`).catch(() => {});
          if (!seen) { ok = false; why ||= `#${hash} doesn't open`; break; }
        }
        const errs = b.takeErrors();
        if (errs.length || !ok) { bad.push(val); why = errs[0] || why; }
      }
      b.check(`paintpots:v2:${key} holding ${values.length} broken values`, !bad.length, bad.length ? `${bad.join('  ')} → ${why}` : '');
    }
    for (const mode of ['blocked', 'full']) {
      await b.ev(`localStorage.clear()`).catch(() => {});  // throws in the blocked page before
      await b.open(`?storage=${mode}#${LEVEL1.id}`);
      const bad = [];
      if (await b.showing('board', 20000) < 0) bad.push("the picture doesn't open");
      await b.ev(`document.getElementById('cv').focus()`);
      for (let i = 0; i < 3; i++) await b.key('Enter');
      const m = await b.meter();
      await b.ev(`location.hash = 'paint'`);
      await b.showing('shelf', 5000);
      await b.ev(`location.hash = '${LEVEL1.id}'`);
      if (!(m > 0 && await b.until(`document.getElementById('loading').hidden && +document.querySelector('#board-screen .meter').getAttribute('aria-valuenow') === ${m}`, 10000) >= 0)) bad.push('the painting is lost on the way back to it');
      await b.ev(`location.hash = 'dots/${pic}'`);
      if (await b.showing('dotplay', 20000) < 0 || await joinDots(b) !== 10 || await b.until(`!document.getElementById('dot-done').hidden`, 5000) < 0) bad.push("the dot to dot can't be finished");
      else {
        await b.ev(`location.hash = 'dots'`);
        if (await b.until(`!!document.querySelector('#dots-shelf .card[data-pic="${pic}"] .badge')`, 10000) < 0) bad.push("the finished dot to dot isn't starred");
      }
      await b.ev(`location.hash = 'stickers'`);
      await b.showing('stickers', 10000);
      await b.ev(`document.querySelector('.scene-btn[data-id="${scenes[0]}"]').click()`);
      const t = await b.at('.tray-sticker', 2);
      await b.click(t.x, t.y);
      await b.ev(`document.querySelector('.scene-btn[data-id="${scenes[1]}"]').click(); document.querySelector('.scene-btn[data-id="${scenes[0]}"]').click()`);
      if ((await b.ev(`document.querySelectorAll('.placed').length`)) !== 1) bad.push('a sticker goes when the scene is changed and changed back');
      await b.ev(`location.hash = 'dressup'`);
      await b.showing('dressup', 10000);
      await b.ev(`document.querySelectorAll('.dress-opt')[2].click()`);
      const dress = await b.ev(`document.querySelectorAll('.dress-opt')[2].getAttribute('aria-checked')`);
      await b.ev(`location.hash = ''`);
      await b.ev(`location.hash = 'dressup'`);
      await b.showing('dressup', 10000);
      if (dress !== 'true' || (await b.ev(`document.querySelectorAll('.dress-opt')[2].getAttribute('aria-checked')`)) !== 'true') bad.push('the outfit is lost on the way back');
      const errs = b.takeErrors();
      b.check(`with storage ${mode === 'full' ? 'full' : 'blocked, as in private mode'}, every game plays and keeps what she did while it's open`, !bad.length && !errs.length, [...bad, ...errs.slice(0, 2)].join('; '));
    }
  },
  // Everything a child makes is still there after the page reloads: painting (and a finished picture, which is then
  // a puzzle too), finished dot to dots, the stickers on each scene, the princess's outfit, and the sizes she picked.
  async persist(b) {
    await b.open(`#${LEVEL1.id}`);
    await b.showing('board', 20000);
    await b.ev(`document.getElementById('cv').focus()`);
    for (let i = 0; i < 5; i++) await b.key('Enter');
    const m0 = await b.meter(), s0 = await b.ev(`localStorage.getItem('paintpots:v2:${LEVEL1.id}')`);
    await b.reload();
    await b.showing('board', 20000);
    const m1 = await b.meter(), s1 = await b.ev(`localStorage.getItem('paintpots:v2:${LEVEL1.id}')`);
    b.check('painting is kept', m0 > 0 && m1 === m0 && s1 === s0, `meter ${m0}% -> ${m1}%`);
    await b.ev(`document.getElementById('cv').focus()`);
    for (let i = 0; i < 2000 && await b.ev(`!!document.querySelector('#pots .pot:not(.is-done)')`); i++) await b.key('Enter');
    await b.until(`!document.getElementById('done').hidden`, 5000);
    await b.reload();
    const done = await b.until(`!document.getElementById('done').hidden`, 20000) >= 0;
    await b.ev(`location.hash = 'paint'`);
    const star = await b.until(`[...document.querySelectorAll('#shelf .card')].some((c) => c.querySelector('.card-name').textContent === ${JSON.stringify(LEVEL1.name)} && !c.querySelector('.badge').hidden)`, 20000) >= 0;
    const tally = await b.ev(`(({ done, left }) => [+done, +left])(document.getElementById('tally').dataset)`);
    b.check('up top, the shelf counts it done and the rest left', tally[0] === 1 && tally[1] === PICS.length - 1, `${tally[0]} done, ${tally[1]} left`);
    await b.ev(`location.hash = 'puzzles'`);
    const puzzle = await b.until(`document.querySelector('#puzzle-shelf h2').textContent === 'You painted these' && document.querySelector('#puzzle-shelf .card').dataset.pic === '${LEVEL1.id}'`, 10000) >= 0;
    b.check('a finished picture stays finished: done on its sheet, starred on the shelf, and a puzzle', done && star && puzzle, `done ${done}, star ${star}, puzzle ${puzzle}`);
    const pic = await dotPic(b);
    await b.ev(`location.hash = 'dots/${pic}'`);
    await b.showing('dotplay', 20000);
    const joined = await joinDots(b);
    await b.until(`!document.getElementById('dot-done').hidden`, 5000);
    await b.open('?again#dots');
    const name = PICS.find((p) => p.id === pic).name;
    const found = await b.until(`(() => { const c = document.querySelector('#dots-shelf .card[data-pic="${pic}"]'); return !!c && !!c.querySelector('.badge') && c.textContent.includes(${JSON.stringify(name)}); })()`, 20000) >= 0;
    b.check('a finished dot to dot stays found, with its name and star', joined === 10 && found, `${joined} dots joined`);
    // stickers: scene i gets i + 1 of them; their places, as parts of the scene, are compared after the reload, from the
    // bottom of the pile to the top (sorted by place instead, two stickers a hair apart could swap)
    await b.ev(`location.hash = 'stickers'`);
    await b.showing('stickers', 10000);
    const scenes = await b.ev(`[...document.querySelectorAll('.scene-btn')].map((e) => e.dataset.id)`);
    const places = `(() => { const s = document.getElementById('scene-cv').getBoundingClientRect(); return [...document.querySelectorAll('.placed')].map((e) => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - s.left) / s.width, (r.top + r.height / 2 - s.top) / s.height, r.width / s.width]; }); })()`;
    const before = [];
    for (const [i, s] of scenes.entries()) {
      await b.ev(`document.querySelector('.scene-btn[data-id="${s}"]').click()`);
      for (let k = 0; k <= i; k++) { const t = await b.at('.tray-sticker', (2 * i + k) % 8); await b.click(t.x, t.y); }
      await b.settle(places);
      before.push(await b.ev(places));
    }
    await b.reload();
    await b.showing('stickers', 10000);
    const last = await b.ev(`document.querySelector('.scene-btn[aria-checked="true"]').dataset.id`);
    const off = [];
    for (const [i, s] of scenes.entries()) {
      await b.ev(`document.querySelector('.scene-btn[data-id="${s}"]').click()`);
      await b.settle(places);
      const now = await b.ev(places);
      const moved = now.findIndex((q, j) => q.some((v, k) => Math.abs(v - before[i][j][k]) > 0.005));
      if (now.length !== before[i].length) off.push(`${s}: ${before[i].length} -> ${now.length} stickers`);
      else if (moved >= 0) off.push(`${s}: sticker ${moved + 1} at ${before[i][moved].map((v) => v.toFixed(3))} -> ${now[moved].map((v) => v.toFixed(3))}`);
    }
    b.check(`the stickers on all ${scenes.length} scenes stay where they were put, and the last scene stays open`, !off.length && last === scenes.at(-1), off.join(', ') || `opens on ${last}`);
    // the outfit: in every tab, the second style and the third color
    await b.ev(`location.hash = 'dressup'`);
    await b.showing('dressup', 10000);
    const tabs = await b.ev(`document.querySelectorAll('.dress-tab').length`);
    const outfit = async () => {
      const o = [];
      for (let i = 0; i < tabs; i++) {
        await b.ev(`document.querySelectorAll('.dress-tab')[${i}].click()`);
        o.push(await b.ev(`[...document.querySelectorAll('.dress-opt, .swatch')].filter((e) => e.getAttribute('aria-checked') === 'true').map((e) => e.dataset.style || e.dataset.i).join()`));
      }
      return o.join(' | ');
    };
    for (let i = 0; i < tabs; i++) await b.ev(`document.querySelectorAll('.dress-tab')[${i}].click(); document.querySelectorAll('.dress-opt')[1]?.click(); document.querySelectorAll('.swatch')[2]?.click()`);
    const o0 = await outfit();
    await b.reload();
    await b.showing('dressup', 10000);
    const o1 = await outfit();
    b.check('her outfit is kept', o0 === o1 && o0.split('|').every((x) => x.trim()), o1);
    // the sizes picked for puzzles, memory and dots
    const pickSize = async (hash, el, n) => { await b.ev(`location.hash = '${hash}'`); await b.showing(hash, 10000); await b.ev(`document.querySelector('#${el} .size[data-n="${n}"]').click()`); };
    await pickSize('puzzles', 'piece-sizes', 16);
    await pickSize('memory', 'pair-sizes', 8);
    await pickSize('dots', 'dot-sizes', 20);
    await b.open('?sizes#puzzles');
    const sizes = [];
    for (const [hash, el] of [['puzzles', 'piece-sizes'], ['memory', 'pair-sizes'], ['dots', 'dot-sizes']]) {
      await b.ev(`location.hash = '${hash}'`);
      await b.showing(hash, 10000);
      sizes.push(await b.ev(`document.querySelector('#${el} [aria-checked="true"]')?.dataset.n`));
    }
    b.check('the sizes picked for puzzles, memory and dots are kept', sizes.join() === '16,8,20', sizes.join());
  },
  // On an iPad (fingers, 2x pixels, upright): every game plays by touch, pinches included.
  async touch(b) {
    await b.ipad();
    await b.open('');
    await b.showing('hub', 5000);
    const nav = [];
    for (const [tile, screen] of [['go-paint', 'shelf'], ['go-puzzles', 'puzzles'], ['go-memory', 'memory'], ['go-dots', 'dots'], ['go-stickers', 'stickers'], ['go-dressup', 'dressup']]) {
      const t = await b.tile(tile.slice(3));
      await b.tap(t.x, t.y);
      const ok = await b.showing(screen, 5000) >= 0;
      const h = await b.at(`#${screen}-screen a[href="#"]`);
      if (h) await b.tap(h.x, h.y);
      if (!ok || await b.showing('hub', 5000) < 0) nav.push(tile.slice(3));
    }
    b.check("each game's tile opens it, and its back button comes back", !nav.length, nav.join(', '));
    // painting: taps, a pinch open, a one-finger pan and a pinch closed
    await b.ev(`location.hash = '${LEVEL1.id}'`);
    await b.showing('board', 20000);
    await b.settle(`document.getElementById('cv').getBoundingClientRect().width`);
    const box = await b.box('cv'), cx = box.x + box.w / 2, cy = box.y + box.h / 2, m0 = await b.meter();
    let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60 && (await b.meter()) === m0; i++) await b.tap(box.x + rand() * box.w, box.y + rand() * box.h);
    b.check('finger taps paint', (await b.meter()) > m0, `meter ${m0}% -> ${await b.meter()}%`);
    await b.pinch(cx, cy, 60, 260);
    const zoomed = await b.until(`!document.getElementById('zoom-out').disabled`, 2000) >= 0;
    await b.frames();
    const s0 = await b.sig('cv');
    await b.swipe([[cx, cy], [cx - 150, cy - 100]]);
    const panned = await b.until(`(${b.sigOf('cv')}) !== ${JSON.stringify(s0)}`, 2000) >= 0;
    await b.pinch(cx, cy, 300, 40);
    const out = await b.until(`document.getElementById('zoom-out').disabled`, 2000) >= 0;
    b.check('a pinch open zooms in, one finger then pans, and a pinch closed zooms back out', zoomed && panned && out, `zoomed ${zoomed}, panned ${panned}, out ${out}`);
    // a 4-piece puzzle, dragged together by finger
    await b.ev(`location.hash = 'puzzles'`);
    await b.showing('puzzles', 10000);
    let c = await b.at('#piece-sizes .size[data-n="4"]');
    await b.tap(c.x, c.y);
    await b.until(`!document.querySelector('#puzzle-shelf .card').classList.contains('is-loading')`, 20000);
    c = await b.at('#puzzle-shelf .card');
    await b.tap(c.x, c.y);
    await b.until(`${READY.jigsaw} && document.querySelectorAll('.piece').length === 4`, 20000);
    for (let i = 0; i < 4 && await fitPiece(b, true); i++);
    b.check('a finger drags the 4 pieces into place', await b.until(`!document.getElementById('jig-done').hidden`, 3000) >= 0, `${await b.ev(`document.querySelectorAll('.piece.placed').length`)} placed`);
    // memory with 6 cards, by finger
    await b.ev(`location.hash = 'memory'`);
    await b.showing('memory', 5000);
    c = await b.at('#pair-sizes .size[data-n="3"]');
    await b.tap(c.x, c.y);
    await b.until(`document.querySelectorAll('.mcard').length === 6`, 5000);
    const cards = await b.settle(`[...document.querySelectorAll('.mcard')].map((e) => { const r = e.getBoundingClientRect(); return { pic: e.dataset.pic, x: r.left + r.width / 2, y: r.top + r.height / 2 }; })`);
    for (const pic of new Set(cards.map((q) => q.pic))) for (const q of cards.filter((q) => q.pic === pic)) await b.tap(q.x, q.y);
    b.check('fingers find every pair', await b.until(`!document.getElementById('mem-done').hidden`, 3000) >= 0, `${await b.ev(`document.querySelectorAll('.mcard.matched').length`)} matched`);
    // dot to dot: one finger sliding from dot to dot (touch moves reach the page with the next frame, so each slide
    // waits for the ring to move on, as a finger would take a moment)
    const pic = await dotPic(b);
    c = await b.at(`#dots-shelf .card[data-pic="${pic}"]`);
    await b.tap(c.x, c.y);
    await b.showing('dotplay', 20000);
    const ring = `(() => { const e = document.getElementById('dot-next'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`;
    let at = await b.ev(ring), joined = 0;
    await b.fingers('touchStart', [[at.x, at.y]]);
    await b.until(`JSON.stringify(${ring}) !== ${JSON.stringify(JSON.stringify(at))}`, 1000);
    for (let n = 0; n < 30; n++) {
      const next = await b.ev(ring);
      if (!next) break;
      for (let s = 1; s <= 3; s++) await b.fingers('touchMove', [[at.x + ((next.x - at.x) * s) / 3, at.y + ((next.y - at.y) * s) / 3]]);
      if (await b.until(`JSON.stringify(${ring}) !== ${JSON.stringify(JSON.stringify(next))}`, 1000) < 0) break;
      at = next;
      joined++;
    }
    await b.fingers('touchEnd');
    b.check('one finger sliding from dot to dot joins them all', await b.until(`!document.getElementById('dot-done').hidden`, 5000) >= 0, `${joined + 1} joined by one finger`);
    // stickers: a tap, a pull up out of the tray, a drag, a second finger to make one bigger, and the trash
    await b.ev(`location.hash = 'stickers'`);
    await b.showing('stickers', 5000);
    await b.settle(`[...document.querySelectorAll('.tray-sticker')].slice(0, 6).map((e) => e.getBoundingClientRect().top)`);
    c = await b.at('.tray-sticker', 1);
    await b.tap(c.x, c.y);
    const tapped = await b.until(`document.querySelectorAll('.placed').length === 1`, 2000) >= 0;
    c = await b.at('.tray-sticker', 4);
    const sc = await b.at('#scene-cv'), to = { x: sc.x + sc.w * 0.2, y: sc.y - sc.h * 0.1 };
    await b.swipe([[c.x, c.y], [c.x, c.y - 60], [to.x, to.y]], 6);
    const p1 = await b.at('.placed', 1);
    b.check('a finger taps a sticker on, and pulls one up out of the tray to where it lets go', tapped && !!p1 && Math.hypot(p1.x - to.x, p1.y - to.y) < 4, p1 ? `${Math.round(p1.x)},${Math.round(p1.y)} for ${Math.round(to.x)},${Math.round(to.y)}` : 'none');
    const w0 = p1.w;
    await b.fingers('touchStart', [[p1.x, p1.y, 1]]);
    for (let s = 1; s <= 4; s++) await b.fingers('touchMove', [[p1.x + s * 10, p1.y + s * 10, 1]]);
    const q = { x: p1.x + 40, y: p1.y + 40 };
    await b.fingers('touchStart', [[q.x, q.y, 1], [q.x + 30, q.y, 2]]);
    for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[q.x - s * 8, q.y, 1], [q.x + 30 + s * 8, q.y, 2]]);
    await b.frames(1);
    await b.fingers('touchEnd');
    const p2 = await b.at('.placed', 1);
    b.check('a second finger on the sticker being dragged makes it bigger', p2.w > w0 * 1.3, `${Math.round(w0)} -> ${Math.round(p2.w)} px`);
    await b.fingers('touchStart', [[p2.x, p2.y]]);
    await b.fingers('touchMove', [[p2.x + 5, p2.y + 5]]);
    await b.until(`!document.getElementById('sticker-trash').hidden`, 1000);
    const trash = await b.at('#sticker-trash');
    if (trash) for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[p2.x + ((trash.x - p2.x) * s) / 6, p2.y + ((trash.y - p2.y) * s) / 6]]);
    await b.frames(1);
    await b.fingers('touchEnd');
    b.check('a sticker dragged onto the trash comes off', !!trash && (await b.ev(`document.querySelectorAll('.placed').length`)) === 1);
    // dress up
    await b.ev(`location.hash = 'dressup'`);
    await b.showing('dressup', 5000);
    const pick = () => b.ev(`localStorage.getItem('paintpots:v2:dressup')`);
    c = await b.at('.dress-opt', 2);
    await b.tap(c.x, c.y);
    const d1 = await pick();
    c = await b.at('.dress-tab', 1);
    await b.tap(c.x, c.y);
    c = await b.at('.swatch', 3);
    await b.tap(c.x, c.y);
    b.check('fingers dress her', !!d1 && (await pick()) !== d1 && (await b.ev(`document.querySelectorAll('.swatch')[3].getAttribute('aria-checked')`)) === 'true');
  },
  // Turning the iPad mid-game: each game lays itself out again inside the screen, keeps its state, and can still be
  // finished, the other way up.
  async rotate(b) {
    await b.ipad();
    await b.open('');
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ pieces: 4, pairs: 3, dots: 10 }))`);
    await b.open(`?turn#${LEVEL1.id}`);
    const turn = async () => { await b.rotate(); await b.frames(3); };
    const fits = (sel) => b.ev(`${inView(sel)} && document.documentElement.scrollWidth <= innerWidth`);
    // painting, zoomed in
    await b.showing('board', 20000);
    await b.settle(`document.getElementById('cv').getBoundingClientRect().width`);
    let box = await b.box('cv');
    // Zoomed in, the chosen paint may be out of view: a tap on its pot glides to one of its sections, as a child would.
    // Then taps over a 12 x 12 grid, in a scattered order, until one paints.
    const paint = async () => {
      const m = await b.meter(), pot = await b.at('#pots [aria-checked="true"]');
      if (pot) await b.tap(pot.x, pot.y);
      for (let i = 0; i < 144 && (await b.meter()) === m; i++) { const g = (i * 89) % 144; await b.tap(box.x + ((g % 12) + 0.5) * box.w / 12, box.y + (Math.floor(g / 12) + 0.5) * box.h / 12); }
      return (await b.meter()) > m;
    };
    await paint();
    let c = await b.at('#zoom-in');
    await b.tap(c.x, c.y);
    const m0 = await b.meter();
    await turn();
    await b.settle(`document.getElementById('cv').getBoundingClientRect().width`);
    box = await b.box('cv');
    const kept = (await b.meter()) === m0 && !(await b.ev(`document.getElementById('zoom-out').disabled`));
    const fit = await fits('#board-screen .bar .btn, #cv');
    const more = await paint();
    await turn();
    await b.settle(`document.getElementById('cv').getBoundingClientRect().width`);
    box = await b.box('cv');
    const fit2 = await fits('#board-screen .bar .btn, #cv'), more2 = await paint();
    b.check('a picture turned while zoomed in keeps its paint and zoom, fits, and still takes taps, both ways', kept && fit && more && fit2 && more2,
      `kept ${kept}, fits ${fit} then ${fit2}, paints ${more} then ${more2}`);
    // a 4-piece puzzle: one piece in, turn, the rest in
    await b.ev(`location.hash = 'puzzle/${LEVEL1.id}'`);
    await b.until(`${READY.jigsaw} && document.querySelectorAll('.piece').length === 4`, 20000);
    await fitPiece(b, true);
    await turn();
    await b.settle(PIECES);
    const home = await b.ev(`(() => { const e = document.querySelector('.piece.placed'), r = e.getBoundingClientRect(), bd = document.getElementById('jig-board').getBoundingClientRect();
      return Math.hypot(r.left + r.width / 2 - (bd.left + (+e.dataset.c + 0.5) * bd.width / 2), r.top + r.height / 2 - (bd.top + (+e.dataset.r + 0.5) * bd.height / 2)); })()`);
    const inStage = await b.ev(`(() => { const s = document.getElementById('jig-stage').getBoundingClientRect(); return [...document.querySelectorAll('.piece:not(.placed)')].every((e) => {
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > s.left + r.width * 0.15 && x < s.right - r.width * 0.15 && y > s.top + r.height * 0.15 && y < s.bottom - r.height * 0.15; }); })()`);
    for (let i = 0; i < 3 && await fitPiece(b, true); i++);
    const done = await b.until(`!document.getElementById('jig-done').hidden`, 3000) >= 0;
    await turn();
    b.check('a puzzle turned halfway keeps its pieces on screen and the placed one in its place, and can be finished',
      home < 2 && inStage && done && await fits('#jigsaw-screen .bar .btn, #jig-board, #jig-done .btn'), `placed piece ${home.toFixed(1)} px off, loose pieces inside ${inStage}, done ${done}`);
    // memory: one pair, turn, the rest
    await b.ev(`location.hash = 'memory'`);
    await b.until(`document.querySelectorAll('.mcard').length === 6`, 5000);
    const cardsAt = `[...document.querySelectorAll('.mcard')].map((e) => { const r = e.getBoundingClientRect(); return { pic: e.dataset.pic, x: r.left + r.width / 2, y: r.top + r.height / 2 }; })`;
    let cards = await b.settle(cardsAt);
    const first = cards[0].pic;
    for (const q of cards.filter((q) => q.pic === first)) await b.tap(q.x, q.y);
    await turn();
    cards = await b.settle(cardsAt);
    const memFit = await b.ev(inside('.mcard', '#mem-stage')) && await fits('#memory-screen .bar .btn');
    const pair = (await b.ev(`document.querySelectorAll('.mcard.matched').length`)) === 2;
    for (const pic of new Set(cards.map((q) => q.pic))) if (pic !== first) for (const q of cards.filter((q) => q.pic === pic)) await b.tap(q.x, q.y);
    b.check('memory turned halfway keeps its pair, fits its cards on screen, and can be won', memFit && pair && await b.until(`!document.getElementById('mem-done').hidden`, 3000) >= 0, `fits ${memFit}, pair kept ${pair}`);
    // dot to dot: four dots, turn, the rest, each a tap on the ring
    const pic = await dotPic(b);
    await b.ev(`location.hash = 'dots/${pic}'`);
    await b.showing('dotplay', 20000);
    let joined = await joinDots(b, 4);
    await turn();
    await b.settle(`document.getElementById('dot-next').style.left + document.getElementById('dot-next').style.top`);
    const dotFit = await fits('#dot-board, #dotplay-screen .bar .btn');
    joined += await joinDots(b);
    await turn();
    b.check('a dot to dot turned halfway keeps its ring on the next dot, and every tap on it joins one', dotFit && joined === 10 && await b.until(`!document.getElementById('dot-done').hidden`, 5000) >= 0, `${joined} of 10 joined, fits ${dotFit}`);
    // stickers keep their place on the scene
    await b.ev(`location.hash = 'stickers'`);
    await b.showing('stickers', 5000);
    const places = `(() => { const s = document.getElementById('scene-cv').getBoundingClientRect(); return [...document.querySelectorAll('.placed')].map((e) => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - s.left) / s.width, (r.top + r.height / 2 - s.top) / s.height]; }); })()`;
    await b.settle(`[...document.querySelectorAll('.tray-sticker')].slice(0, 6).map((e) => e.getBoundingClientRect().top)`);
    for (const i of [0, 5]) { c = await b.at('.tray-sticker', i); await b.tap(c.x, c.y); }
    const p0 = await b.settle(places);
    await turn();
    const p1 = await b.settle(places);
    const moved = p0.length === 2 && p1.length === 2 && p0.every((q, i) => Math.abs(q[0] - p1[i][0]) < 0.01 && Math.abs(q[1] - p1[i][1]) < 0.01);
    b.check('stickers stay at their place on the scene when it turns, and the scene fits', moved && await fits('#scene-cv, #stickers-screen .bar .btn'), JSON.stringify(p1.map((q) => q.map((v) => +v.toFixed(3)))));
    // dress up fits both ways
    await b.ev(`location.hash = 'dressup'`);
    await b.showing('dressup', 5000);
    const dressFit = async () => (await b.settle(`document.getElementById('dress-cv').getBoundingClientRect().height`)) > 200 && await fits('#dress-cv, .dress-tab, #dressup-screen .bar .btn');
    const fitA = await dressFit();
    await turn();
    b.check('dress up fits the screen both ways up', fitA && await dressFit());
  },
  // A child taps faster than pictures get cut: a game opened before its pictures are ready still comes up whole.
  async races(b) {
    await b.open('#dots');
    await b.until(`document.querySelectorAll('#dots-shelf .card.is-loading').length > 10`, 5000);
    const id = await b.ev(`(() => { const c = document.querySelectorAll('#dots-shelf .card.is-loading')[8]; c.click(); return c.dataset.pic; })()`);
    let ok = await b.showing('dotplay', 8000) >= 0, errs = b.takeErrors();
    b.check('a hidden picture tapped while the dot to dot shelf is still filling in opens and can be played', ok && !errs.length, errs[0] || (ok ? id : `${id}: the board stays empty`));
    // dealt again and again, quicker than the faces are cut, so the last deal shares pictures with the ones before
    await b.open('?again#memory');
    await b.ev(`['8', '6', '8', '6', '8', '6', '8'].forEach((n) => document.querySelector('#pair-sizes .size[data-n="' + n + '"]').click())`);
    ok = await b.until(FACES, 8000) >= 0;
    errs = b.takeErrors();
    b.check('memory cards dealt again before their faces are drawn all get faces', ok && !errs.length, `${errs[0] || 'no error'}; ${await b.ev(`${FACES.replace('.every(', '.filter(').replace(/\)$/, ').length')}`)} of 16 blank`);
    await b.open('?more#paint');
    await b.ev(`(() => { const c = document.querySelectorAll('#shelf .card.is-loading'); c[c.length >> 1].click(); })()`);
    ok = await b.showing('board', 30000) >= 0;
    await b.open('?once-more#puzzles');
    await b.ev(`[...document.querySelectorAll('#puzzle-shelf .card.is-loading')].at(-1).click()`);
    b.check('a picture or a puzzle tapped before its card is drawn opens', ok && await b.showing('jigsaw', 30000) >= 0);
  },
  // The board's lost touch (see stuck) in the other games: a finger that never lifts mustn't freeze the puzzle, the
  // stickers or the dots.
  async stuckgames(b) {
    await b.ipad();
    await b.open('');
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ pieces: 4 }))`);
    await b.open(`?stuck#puzzle/${LEVEL1.id}`);
    await b.until(`${READY.jigsaw} && document.querySelectorAll('.piece').length === 4`, 20000);
    await b.settle(PIECES);
    const lose = async (sel, i = 0) => { const c = await b.at(sel, i); await b.ev(`__pe('pointerdown', ${4242 + i}, ${c.x}, ${c.y}, true, document.elementFromPoint(${c.x}, ${c.y}))`); };
    await lose('.piece', 1);
    await fitPiece(b, true);
    b.check('after a lost touch on a piece, a finger still drags pieces into place', (await b.ev(`document.querySelectorAll('.piece.placed').length`)) === 1);
    await b.ev(`location.hash = 'stickers'`);
    await b.showing('stickers', 5000);
    await b.settle(`[...document.querySelectorAll('.tray-sticker')].slice(0, 6).map((e) => e.getBoundingClientRect().top)`);
    let c = await b.at('.tray-sticker', 1);
    await b.tap(c.x, c.y);
    await lose('.placed');
    c = await b.at('.tray-sticker', 3);
    await b.tap(c.x, c.y);
    const two = await b.until(`document.querySelectorAll('.placed').length === 2`, 1000) >= 0;
    // A finger on the sticker the lost touch was on (or, if it's hidden, the new one), away from the buttons over the new
    // one: a tapped sticker lands anywhere, so the new one or its buttons may cover the first. The sticker on top there
    // is picked up; it then moves to the top of the pile, so it's marked first.
    await b.settle(`[...document.querySelectorAll('.placed, #sticker-tools')].map((e) => e.getBoundingClientRect().top)`);
    const at = await b.ev(`(() => {
      const all = [...document.querySelectorAll('.placed')], box = all.map((e) => e.getBoundingClientRect());
      for (const r of box) for (const [fx, fy] of [[0.5, 0.5], [0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]]) {
        const x = r.left + r.width * fx, y = r.top + r.height * fy;
        if (document.elementFromPoint(x, y).closest('#sticker-tools')) continue;
        all[box.findLastIndex((q) => x > q.left && x < q.right && y > q.top && y < q.bottom)].id = 'held-sticker';
        return [x, y];
      } })()`);
    const s0 = await b.at('#held-sticker');
    await b.swipe([at, [at[0] - 80, at[1] + 40]]);
    const s1 = await b.at('#held-sticker');
    b.check('after a lost touch on a sticker, stickers still come off the tray and move', two && Math.hypot(s1.x - s0.x + 80, s1.y - s0.y - 40) < 4, `${two ? 2 : 1} stickers, moved ${Math.round(s1.x - s0.x)},${Math.round(s1.y - s0.y)}`);
    await b.open('?fresh#stickers');  // a new page, with the stickers from before
    await b.showing('stickers', 5000);
    const sc = await b.box('scene-cv'), last = await b.ev(`document.querySelectorAll('.placed').length - 1`);
    await b.ev(`__pe('pointerdown', 4343, ${sc.x + 6}, ${sc.y + 6}, true, document.elementFromPoint(${sc.x + 6}, ${sc.y + 6}))`);
    const p = await b.settle(`(() => { const r = document.querySelectorAll('.placed')[${last}].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; })()`);
    const w0 = p.w;
    await b.fingers('touchStart', [[p.x, p.y, 1]]);
    await b.fingers('touchStart', [[p.x, p.y, 1], [p.x + 30, p.y, 2]]);
    for (let s = 1; s <= 6; s++) await b.fingers('touchMove', [[p.x - s * 8, p.y, 1], [p.x + 30 + s * 8, p.y, 2]]);
    await b.frames(1);
    await b.fingers('touchEnd');
    const w1 = (await b.at('.placed', last)).w;
    b.check('after a lost touch on the scene, two fingers still make a sticker bigger', w1 > w0 * 1.3, `${Math.round(w0)} -> ${Math.round(w1)} px`);
    const pic = await dotPic(b);
    await b.ev(`location.hash = 'dots/${pic}'`);
    await b.showing('dotplay', 20000);
    const st = await b.box('dot-stage');
    await b.ev(`__pe('pointerdown', 4444, ${st.x + 4}, ${st.y + 4}, true, document.getElementById('dot-stage'))`);
    await joinDots(b);
    b.check('after a lost touch on the dots, taps still join them', await b.until(`!document.getElementById('dot-done').hidden`, 5000) >= 0);
  },
  // The games screen opens first, and each game's tile leads to it and back.
  async hub(b) {
    await b.open('');
    await b.until(`document.readyState === 'complete'`, 5000);
    b.check(`the games screen opens first, with ${TILES} games`, await b.ev(`!document.getElementById('hub-screen').hidden && document.querySelectorAll('.game').length === ${TILES}`));
    b.check('nothing is cut up until a game needs it', (await b.ev(`document.querySelectorAll('.card').length`)) === 0);
    for (const [tile, screen] of [['go-paint', 'shelf-screen'], ['go-puzzles', 'puzzles-screen'], ['go-memory', 'memory-screen'],
      ['go-dots', 'dots-screen'], ['go-stickers', 'stickers-screen'], ['go-dressup', 'dressup-screen'], ...ADDED.map((id) => [`go-${id}`, `game-${id}`])]) {
      const t = await b.tile(tile.slice(3));
      await b.click(t.x, t.y);
      const ok = await b.until(`!document.getElementById('${screen}').hidden && document.getElementById('hub-screen').hidden`, 5000) >= 0;
      await b.ev(`document.querySelector('#${screen} a[href="#"]').click()`);
      const back = await b.until(`!document.getElementById('hub-screen').hidden`, 5000) >= 0;
      b.check(`${tile.slice(3)} opens and goes back`, ok && back);
    }
  },
  // A picture whose card is drawn (and whose cut was let go) opens at once, even while the shelf is still filling.
  async reopen(b) {
    await b.open('#paint');
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length}`, 30000);
    await b.until(`!document.querySelector('.card').classList.contains('is-loading')`, 20000);
    const first = PICS.find((p) => p.theme === THEMES[0].id).id;
    await b.ev(`location.hash = '${first}'`);
    const ms = await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 10000);
    const waiting = await b.ev(`document.querySelectorAll('.card.is-loading').length`);
    b.check('a picture already cut once opens before the waiting cards', ms >= 0 && ms < 3000 && waiting > 0, `${ms} ms, ${waiting} cards still waiting`);
  },
  // A card scrolled into view is cut before the cards above it that are still waiting.
  async scroll(b) {
    await b.open('#paint');
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length}`, 30000);
    await b.ev(`[...document.querySelectorAll('.card')].at(-1).scrollIntoView()`);
    const ms = await b.until(`!document.querySelectorAll('.card')[${PICS.length - 1}].classList.contains('is-loading')`, 60000);
    const waiting = await b.ev(`document.querySelectorAll('.card.is-loading').length`);
    b.check('the last card fills in first when scrolled to', ms >= 0 && waiting > PICS.length / 3, `${ms} ms, ${waiting} cards above still waiting`);
  },
  // Taps paint on the biggest picture, and a trackpad pinch zooms in.
  async paint(b) {
    const big = PICS.reduce((a, p) => ((p.res || 240) >= (a.res || 240) && p.shapes.length > a.shapes.length ? p : a));
    await b.open('#' + big.id);
    await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 30000);
    await b.settle(`document.getElementById('cv').getBoundingClientRect().width`);
    const box = await b.box('cv');
    const m0 = await b.meter();
    let seed = 3; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 80; i++) await b.click(box.x + rand() * box.w, box.y + rand() * box.h);
    await b.until(`+document.querySelector('#board-screen .meter').getAttribute('aria-valuenow') > ${m0}`, 2000);
    const m1 = await b.meter();
    b.check(`80 taps on ${big.id} paint`, m1 > m0, `meter ${m0}% -> ${m1}%`);
    for (let i = 0; i < 25; i++) await b.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: box.x + box.w * 0.7, y: box.y + box.h * 0.3, deltaX: 0, deltaY: -6, modifiers: 2 });
    b.check('a trackpad pinch zooms in', await b.until(`!document.getElementById('zoom-out').disabled`, 2000) >= 0);
  },
  // iPads sometimes never send the end of a touch; taps and pinches must keep working after one.
  async stuck(b) {
    await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await b.open('#' + PICS[0].id, { pointers: true });
    await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
    await b.settle(`document.getElementById('cv').getBoundingClientRect().width`);
    const taps = async (n, seed0) => {
      const m0 = await b.meter();
      await b.ev(`(() => { const b = document.getElementById('cv').getBoundingClientRect(); let s = ${seed0}; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < ${n}; i++) { const x = b.left + r() * b.width, y = b.top + r() * b.height, id = ${seed0} * 1000 + i; __pe('pointerdown', id, x, y, true); __pe('pointerup', id, x, y, true); } })()`);
      return [m0, await b.meter()];
    };
    let [a, z] = await taps(25, 7);
    b.check('taps paint', z > a, `meter ${a}% -> ${z}%`);
    await b.ev(`(() => { const r = document.getElementById('cv').getBoundingClientRect(); __pe('pointerdown', 4242, r.left + 50, r.top + 50, true); })()`);
    [a, z] = await taps(25, 11);
    b.check('taps still paint after a touch that never ended', z > a, `meter ${a}% -> ${z}%`);
    const box = await b.box('cv'), cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const tp = (pts) => pts.map(([x, y], i) => ({ x, y, id: i + 1 }));
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp([[cx - 30, cy], [cx + 30, cy]]) });
    for (let s = 1; s <= 10; s++) await b.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp([[cx - 30 - s * 12, cy], [cx + 30 + s * 12, cy]]) });
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    b.check('a two-finger pinch zooms in', await b.until(`!document.getElementById('zoom-out').disabled`, 2000) >= 0);
    // Zoomed in, the view may hold no section of the chosen paint. Tapping the chosen pot again glides to one,
    // the way a child would find it; then tap around the middle.
    await b.ev(`document.querySelector('#pots [aria-checked="true"]').click()`);
    a = await b.meter();
    let seed = 99; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) {
      const x = box.x + (0.3 + 0.4 * rand()) * box.w, y = box.y + (0.3 + 0.4 * rand()) * box.h;
      await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 7 }] });
      await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    z = await b.meter();
    b.check('touch taps paint after the pinch', z > a, `meter ${a}% -> ${z}%`);
  },
  // Played from this computer the game stays silent, and the refresh button reloads the page.
  async refresh(b) {
    await b.open('#' + PICS[0].id, { audio: true });
    await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
    const box = await b.box('cv');
    for (let i = 0; i < 10; i++) await b.click(box.x + (i + 1) * box.w / 12, box.y + box.h / 2);
    await sleep(300);  // a sound may start a little after the tap
    b.check('no sound starts on a local page', (await b.ev('window.__ctx')) === 0, `sound button: ${await b.ev(`document.querySelector('.sound').title`)}`);
    await b.ev(`location.hash = ''`);
    await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
    await b.ev('window.__marker = 1');
    await b.ev(`(() => { document.getElementById('corner').click(); const [x, y] = document.querySelector('.gate-q').textContent.match(/\\d+/g).map(Number);
      for (const k of [...String(x + y), 'ok']) document.querySelector('.gate-keys [data-k="' + k + '"]').click(); })()`);
    await b.until(`!!document.getElementById('refresh')`, 3000);
    await b.ev(`document.getElementById('refresh').scrollIntoView({ block: 'center' })`);
    const r = await b.at('#refresh');
    await b.click(r.x, r.y);
    const ms = await b.until(`window.__marker === undefined && !document.getElementById('hub-screen').hidden`, 15000);
    b.check('the refresh button, in the grown-ups\' corner, reloads', ms >= 0, `${ms} ms`);
  },
  // Drag every piece of a 9-piece puzzle to its place: they snap in and the puzzle is done.
  async jigsaw(b) {
    await b.open('');
    const big = PICS.find((p) => p.level === 6).id;
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ pieces: 9 })); localStorage.setItem('paintpots:v2:${big}', '1111')`);
    await b.open('?settings#puzzles');  // a new address, so the page loads again and reads the settings
    const ms = await b.until(`document.querySelectorAll('#puzzle-shelf .card').length > 0 && !document.querySelector('#puzzle-shelf .card').classList.contains('is-loading')`, 20000);
    b.check('the puzzle shelf fills in', ms >= 0, `${ms} ms, ${await b.ev(`document.querySelectorAll('#puzzle-shelf .card').length`)} puzzles`);
    b.check('a finished painting comes first', await b.ev(`document.querySelector('#puzzle-shelf h2').textContent === 'You painted these' && document.querySelector('#puzzle-shelf .card').dataset.pic === '${big}'`));
    await b.ev(`document.querySelector('#puzzle-shelf .card').click()`);
    const ready = await b.until(`document.querySelectorAll('.piece').length === 9 && document.getElementById('jig-loading').hidden`, 20000);
    b.check('the puzzle is cut into 9 pieces', ready >= 0);
    for (let i = 0; i < 9 && await fitPiece(b, false); i++);
    const done = await b.until(`!document.getElementById('jig-done').hidden`, 3000);
    b.check('every piece snaps in and the puzzle is done', done >= 0, `${await b.ev(`document.querySelectorAll('.piece.placed').length`)} placed`);
  },
  // Turn up two cards that don't match (they turn back), then every pair.
  async memory(b) {
    await b.open('');
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ pairs: 3 }))`);
    await b.open('?settings#memory');
    b.check('3 pairs make 6 cards', await b.until(`document.querySelectorAll('.mcard').length === 6`, 5000) >= 0);
    const cards = await b.settle(`[...document.querySelectorAll('.mcard')].map((e) => { const r = e.getBoundingClientRect(); return { pic: e.dataset.pic, x: r.left + r.width / 2, y: r.top + r.height / 2 }; })`);
    const tap = (c) => b.click(c.x, c.y);
    const a = cards[0], other = cards.find((c) => c.pic !== a.pic);
    await tap(a);
    await tap(other);
    const up = await b.ev(`document.querySelectorAll('.mcard.up').length`);
    const down = await b.until(`document.querySelectorAll('.mcard.up').length === 0`, 4000);
    b.check('two cards that differ turn back over', up === 2 && down >= 0, `${up} up, then down after ${down} ms`);
    for (const pic of [...new Set(cards.map((c) => c.pic))]) for (const c of cards.filter((c) => c.pic === pic)) await tap(c);
    const won = await b.until(`!document.getElementById('mem-done').hidden`, 3000);
    b.check('finding every pair wins', won >= 0, `${await b.ev(`document.querySelectorAll('.mcard.matched').length`)} matched`);
    b.check('the faces are drawn', await b.until(`[...document.querySelectorAll('.mcard canvas')].every((c) => c.width > 0)`, 5000) >= 0);
  },
  // Join every dot of a 10-dot picture in order, tapping where the pulsing ring is: the picture shows up.
  async dots(b) {
    await b.open('');
    await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ dots: 10 }))`);
    await b.open('?settings#dots');
    const ms = await b.until(`document.querySelectorAll('#dots-shelf .card').length > 30 && !document.querySelector('#dots-shelf .card.is-loading')`, 30000);
    b.check('the hidden pictures fill in', ms >= 0, `${ms} ms, ${await b.ev(`document.querySelectorAll('#dots-shelf .card').length`)} pictures`);
    const pic = await b.ev(`document.querySelector('#dots-shelf .card').dataset.pic`);
    await b.ev(`document.querySelector('#dots-shelf .card').click()`);
    b.check('the dots open', await b.until(`!document.getElementById('dot-next').hidden`, 10000) >= 0);
    const taps = await joinDots(b, 12, false);
    const done = await b.until(`!document.getElementById('dot-done').hidden`, 5000);
    b.check('10 taps join the 10 dots and show the picture', done >= 0 && taps === 10, `${taps} taps`);
    b.check('it remembers the picture is found', await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:dots') || '[]').includes('${pic}')`));
  },
  // Tap a sticker in the tray, drag it across the scene, and find it there after a reload; then take it off.
  async stickers(b) {
    await b.open('#stickers');
    await b.until(`document.querySelectorAll('.tray-sticker').length > 30 && document.querySelectorAll('.scene-btn').length === 6`, 10000);
    const t = await b.at('.tray-sticker', 2);
    await b.click(t.x, t.y);
    b.check('a tap puts a sticker on the scene', (await b.ev(`document.querySelectorAll('.placed').length`)) === 1);
    const p0 = await b.at('.placed');
    await b.drag(p0.x, p0.y, p0.x - 150, p0.y + 60, 5);
    const p1 = await b.at('.placed');
    b.check('dragging moves it', Math.abs(p1.x - (p0.x - 150)) < 3 && Math.abs(p1.y - (p0.y + 60)) < 3, `${Math.round(p0.x)},${Math.round(p0.y)} -> ${Math.round(p1.x)},${Math.round(p1.y)}`);
    await b.open('?again#stickers');
    b.check('it is still there after a reload', await b.until(`document.querySelectorAll('.placed').length === 1`, 5000) >= 0);
    // the tray settles into its rows and the scene is laid out again
    const p2 = await b.settle(`(() => { const r = document.querySelector('.placed').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await b.click(p2.x, p2.y);
    await b.until(`!document.getElementById('sticker-tools').hidden`, 2000);
    await b.ev(`document.querySelector('#sticker-tools [data-act="remove"]').click()`);
    b.check('the trash button takes it off', (await b.ev(`document.querySelectorAll('.placed').length`)) === 0);
    const t2 = await b.at('.tray-sticker', 5);
    const to = await b.ev(`(() => { const r = document.getElementById('scene-cv').getBoundingClientRect(); return { x: r.left + r.width * 0.3, y: r.top + r.height * 0.4 }; })()`);
    await b.drag(t2.x, t2.y, to.x, to.y, 8);
    const p3 = await b.at('.placed');
    b.check('a sticker pulled up out of the tray lands where it is dropped', !!p3 && Math.hypot(p3.x - to.x, p3.y - to.y) < 4, p3 ? `${Math.round(p3.x)},${Math.round(p3.y)}` : 'none');
  },
  // Pick a dress, a hair color and a surprise outfit: each one changes and is remembered.
  async dressup(b) {
    await b.open('#dressup');
    await b.until(`document.querySelectorAll('.dress-tab').length === 5 && document.querySelectorAll('.dress-opt').length > 3`, 5000);
    const pick = () => b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:dressup') || '{}')`);
    const opt = await b.ev(`document.querySelectorAll('.dress-opt')[2].dataset.style`);
    let c = await b.at('.dress-opt', 2);
    await b.click(c.x, c.y);
    b.check('a dress button dresses her', (await pick()).styles?.dress === opt, opt);
    c = await b.at('.dress-tab', 1);
    await b.click(c.x, c.y);
    c = await b.at('.swatch', 3);
    await b.click(c.x, c.y);
    b.check('the hair tab changes her hair color', (await pick()).colors?.hair === 3);
    const before = JSON.stringify(await pick());
    let changed = false;
    for (let i = 0; i < 3 && !changed; i++) { await b.ev(`document.getElementById('dress-random').click()`); changed = JSON.stringify(await pick()) !== before; }
    b.check('surprise picks a new outfit', changed);
    b.check('she is drawn', await b.ev(`document.getElementById('dress-cv').width > 100`));
  },
  // Not run by default: opens pictures 40 times, checking memory and event listeners don't pile up.
  async soak(b) {
    await b.open('#paint', { listeners: true });
    await b.until(`document.querySelectorAll('.card').length === ${PICS.length} && !document.querySelector('.card.is-loading')`, 120000);
    const heavy = [...PICS].sort((p, q) => (q.res || 240) - (p.res || 240) || q.shapes.length - p.shapes.length).slice(0, 5).map((p) => p.id);
    const ids = [PICS[0].id, ...heavy];
    const h0 = await b.heapMB(), l0 = await b.ev('window.__listeners');
    for (let r = 0; r < 40; r++) {
      await b.ev(`location.hash = '${ids[r % ids.length]}'`);
      await b.until(`document.getElementById('loading').hidden && !document.getElementById('board-screen').hidden`, 20000);
      await b.ev(`document.getElementById('zoom-in').click()`);
      await sleep(150);
      await b.ev(`location.hash = 'paint'`);
      await b.until(`!document.getElementById('shelf-screen').hidden`, 5000);
    }
    const h1 = await b.heapMB(), l1 = await b.ev('window.__listeners');
    b.check('memory stays flat over 40 opens', h1 - h0 < 20, `${h0} MB -> ${h1} MB`);
    b.check('listeners on lasting targets stay the same', l1 === l0, `${l0} -> ${l1}`);
  },
  // Not run by default: the monkey for 3000 moves (or 15 minutes).
  async monkeysoak(b) { await monkey(b, 3000, 900); },
};
const DEFAULT = ['load', 'shelves', 'monkey', 'routes', 'storage', 'persist', 'touch', 'rotate', 'races', 'stuckgames', 'hub', 'reopen', 'scroll',
  'paint', 'stuck', 'refresh', 'jigsaw', 'memory', 'dots', 'stickers', 'dressup'];
const LIMIT = { soak: 900000, monkeysoak: 1800000 };  // ms a test may take on a quiet machine; the others get 3 minutes

// The first hidden picture on the dot to dot shelf, once its card is drawn (some pictures make no dot to dot).
async function dotPic(b) {
  if (await b.ev(`!document.getElementById('dots-screen')`)) await b.open('#dots');
  else await b.ev(`location.hash = 'dots'`);
  await b.until(`!!document.querySelector('#dots-shelf .card') && !document.querySelector('#dots-shelf .card').classList.contains('is-loading')`, 30000);
  return b.ev(`document.querySelector('#dots-shelf .card').dataset.pic`);
}
// Tap the pulsing ring until the dot to dot is done (or n taps): how many taps it took. Touch on an iPad, else a mouse.
async function joinDots(b, n = 30, touch = b.view.mobile) {
  let taps = 0;
  for (; taps < n; taps++) {
    const at = await b.ev(`(() => { const e = document.getElementById('dot-next'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!at) break;
    await (touch ? b.tap(at.x, at.y) : b.click(at.x, at.y));
  }
  return taps;
}
// Where the jigsaw pieces are on screen: they glide into place, so tests wait for this to settle.
const PIECES = `[...document.querySelectorAll('.piece')].map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top); }).join()`;
// Drag the topmost loose jigsaw piece from its middle to where it belongs, by finger or by mouse. False if none is left.
async function fitPiece(b, touch) {
  await b.settle(PIECES);
  const m = await b.ev(`(() => {
    const all = [...document.querySelectorAll('.piece')], pcs = all.filter((e) => e.style.zIndex !== '1' && !e.hidden);
    if (!pcs.length) return null;
    const cols = Math.max(...all.map((e) => +e.dataset.c)) + 1, rows = Math.max(...all.map((e) => +e.dataset.r)) + 1;
    const e = pcs.sort((a, b) => b.style.zIndex - a.style.zIndex)[0], r = e.getBoundingClientRect(), bd = document.getElementById('jig-board').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, tx: bd.left + (+e.dataset.c + 0.5) * bd.width / cols, ty: bd.top + (+e.dataset.r + 0.5) * bd.height / rows };
  })()`);
  if (!m) return false;
  if (touch) await b.swipe([[m.x, m.y], [m.tx, m.ty]], 6);
  else await b.drag(m.x, m.y, m.tx, m.ty, 6);
  return true;
}

// The monkey: an iPad held by someone who doesn't read. Mostly taps on things that look tappable, then drags, pinches,
// several fingers at once, waits, the back and forward buttons, addresses, turns and reloads, all from one seed.
// It stops after so many moves or seconds, whichever comes first (a headless frame, which each touch waits on, is slow).
async function monkey(b, moves, seconds) {
  const seed = b.seed, R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)];
  await b.ipad();
  await b.open('?monkey#', { seed });
  const W = () => b.view.width, H = () => b.view.height, clampX = (x) => Math.max(1, Math.min(W() - 1, x)), clampY = (y) => Math.max(1, Math.min(H() - 1, y));
  const spot = async () => {
    const all = await b.ev(`[...document.querySelectorAll('button, a, .card, .mcard, .piece, .placed, .tray-sticker, canvas, #dot-next')].map((e) => [e, e.getBoundingClientRect()])
      .filter(([, r]) => r.width > 4 && r.height > 4 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight)
      .map(([e, r]) => [r.left, r.top, r.width, r.height, e.id ? '#' + e.id : (e.getAttribute('class') || e.tagName.toLowerCase()).split(' ')[0]])`).catch(() => []);
    if (!all.length || R() < 0.15) return [R() * W(), R() * H(), 'anywhere'];
    const [x, y, w, h, what] = pick(all);
    return [clampX(x + R() * w), clampY(y + R() * h), what];
  };
  const log = [], routes = [...ROUTES(pick(SMALL).id), ...BAD.map((h) => [h])].map(([h]) => h);
  let fault = '';
  const end = Date.now() + seconds * 1000;
  for (let i = 0; i < moves && Date.now() < end && !b.errors.length && !fault; i++) {
    const r = R();
    let what;
    try {
      if (r < 0.48) { const [x, y, w] = await spot(); await b.tap(x, y); what = `tap ${w} at ${Math.round(x)},${Math.round(y)}`; }
      else if (r < 0.64) {
        const [x, y, w] = await spot(), [x1, y1] = R() < 0.5 ? await spot() : [R() * W(), R() * H()], n = 2 + Math.floor(R() * 5);
        await b.swipe([[x, y], [x1, y1]], n);
        what = `drag ${w} from ${Math.round(x)},${Math.round(y)} to ${Math.round(x1)},${Math.round(y1)}`;
      } else if (r < 0.71) {
        const [x, y, w] = await spot(), d0 = 30 + R() * 200, d1 = 30 + R() * 300;
        await b.pinch(x, y, d0, d1, 2 + Math.floor(R() * 5));
        what = `pinch ${w} at ${Math.round(x)},${Math.round(y)} from ${Math.round(d0)} to ${Math.round(d1)}`;
      } else if (r < 0.75) {
        // two or three fingers wandering about, lifted one at a time
        const n = 2 + Math.floor(R() * 2), pts = Array.from({ length: n }, (_, k) => [R() * W(), R() * H(), k + 1]);
        for (let k = 1; k <= n; k++) await b.fingers('touchStart', pts.slice(0, k));
        for (let s = 0; s < 4; s++) { pts.forEach((p) => { p[0] = clampX(p[0] + (R() - 0.5) * 80); p[1] = clampY(p[1] + (R() - 0.5) * 80); }); await b.fingers('touchMove', pts); }
        while (pts.length) await b.fingers('touchEnd', [pts.splice(Math.floor(R() * pts.length), 1)[0]]);
        what = `${n} fingers at once`;
      } else if (r < 0.82) { const ms = 30 + Math.floor(R() * 700); await sleep(ms); what = `wait ${ms} ms`; }
      else if (r < 0.86) {
        const h = await b.send('Page.getNavigationHistory'), back = R() < 0.6;
        const to = h.entries[h.currentIndex + (back ? -1 : 1)];
        if (to && to.url.startsWith(BASE)) { await b.ev(back ? 'history.back()' : 'history.forward()'); what = back ? 'back' : 'forward'; }
        else what = `no ${back ? 'back' : 'forward'}`;
      } else if (r < 0.89) { const h = pick(routes); await b.ev(`location.hash = ${JSON.stringify(h)}`); what = `go to #${h}`; }
      else if (r < 0.93) { const [x, y, w] = await spot(); await b.click(x, y); what = `click ${w}`; }
      else if (r < 0.95) { const k = pick(['Enter', 'Escape', 'ArrowRight', '1', '3', '+', '-', ']']); await b.key(k); what = `key ${k}`; }
      else if (r < 0.98) { await b.rotate(); what = 'turn'; }
      else { await b.reload(); what = 'reload'; }
    } catch (e) {
      what = `${what || 'move'} failed: ${e.message}`;
      if (/went away/.test(e.message)) fault = e.message;
      await b.fingers('touchEnd').catch(() => {});
    }
    log.push(`${i + 1}. ${what}`);
    if (i % 10 === 9) {
      const s = await b.screens().catch(() => null);
      if (s && s.length !== 1) fault = `${s.length} screens at once: ${s.join(', ')}`;
    }
  }
  const replay = `seed ${seed}; replay with: node tools/test.mjs ${b.name} --seed ${seed}`;
  const last = () => log.slice(-8).join('; ');
  b.check(`${log.length} random moves without an error (${replay})`, !b.errors.length && !fault, fault || (b.errors.length ? `last moves: ${last()}` : ''));
  if (fault) return;
  // let it settle: a win shows up to 1.5 s after the last move, then its confetti falls for 3 s
  await sleep(1600);
  await b.until(`document.getElementById('fx').hidden`, 4000);
  await b.send('Emulation.resetPageScaleFactor');
  // the grown-ups' gate, if a tap opened it, stays open until it's closed: close it, as a grown-up would
  if (await b.ev(`!!document.querySelector('.gate')`).catch(() => false)) await b.key('Escape');
  const hash = decodeURIComponent((await b.ev('location.hash')).slice(1)), want = screenOf(hash), s = await b.screens();
  b.check(`one screen, the one its address #${hash} names`, s.length === 1 && s[0] === screenId(want), s.join(', '));
  const left = await b.until(`[...document.querySelectorAll('.loading')].every((e) => !e.getClientRects().length)`, 20000) >= 0;
  const stuck = await b.ev(`[!document.getElementById('fx').hidden && 'confetti', document.querySelector('.held') && 'a piece held up', !document.getElementById('sticker-trash').hidden && 'the sticker trash',
    ...[...document.querySelectorAll('.screen:not([hidden]) :is(button, a)')].filter((e) => {
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (!r.width || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
      for (let p = e.parentElement; p; p = p.parentElement) { const c = p.getBoundingClientRect(), o = getComputedStyle(p).overflow; if (o !== 'visible' && (x < c.left || x > c.right || y < c.top || y > c.bottom)) return false; }
      const hit = document.elementFromPoint(x, y); return !hit || !(e === hit || e.contains(hit));
    }).map((e) => 'something over ' + (e.id || e.getAttribute('aria-label') || e.className))].filter(Boolean)`);
  b.check('nothing is left stuck on screen', left && !stuck.length, [...(left ? [] : ['a loading message']), ...stuck].slice(0, 4).join(', '));
  for (let k = 0; k < 4 && (await b.screens())[0] !== 'hub-screen'; k++) {
    await b.ev(`document.querySelector('.screen:not([hidden]) header .has-lbl')?.scrollIntoView({ block: 'nearest' })`);
    const back = await b.at('.screen:not([hidden]) header .has-lbl');
    if (back) await b.tap(back.x, back.y);
    await b.frames();
    await sleep(400);  // a second tap in the same spot right after a screen switch counts as a double tap, and is dropped
  }
  // the taps may have left another place open: Paint's is opened again, as she would to find it
  const tile = await b.ev(`!document.getElementById('hub-screen').hidden`) ? await b.tile('paint') : null;
  if (tile) await b.tap(tile.x, tile.y);
  const answers = await b.showing('shelf', 5000) >= 0;
  b.check('it still answers: back to the games, and into Paint', answers, answers ? '' : last());
}

// One fresh browser per test, driven over the DevTools protocol.
async function browser(base, name) {
  const profile = fs.mkdtempSync(path.join(OUT, 'chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
  const quit = async () => {
    const gone = new Promise((r) => proc.once('exit', r));
    proc.kill();
    await Promise.race([gone, sleep(3000)]);
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  };
  let port, target;
  for (let i = 0; i < 100 && !port; i++) { try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); } }
  for (let i = 0; port && i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await sleep(100); } }
  if (!target) { await quit(); throw new Error(`Chrome didn't start: ${CHROME}`); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, no) => { ws.addEventListener('open', r); ws.addEventListener('error', () => no(new Error('no DevTools connection'))); }).catch(async (e) => { await quit(); throw e; });
  let id = 0, gone = null;
  const waiting = new Map(), handlers = {};
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = waiting.get(d.id); if (w) { waiting.delete(d.id); if (d.error) w.no(new Error(`${w.method}: ${d.error.message}`)); else w.ok(d.result); } }
    else (handlers[d.method] || []).slice().forEach((f) => f(d.params));
  });
  ws.addEventListener('close', () => { gone = new Error('the browser went away'); waiting.forEach((w) => w.no(gone)); waiting.clear(); });
  const at = (u, line) => (u ? ` at ${u.startsWith('blob:') ? 'worker' : path.basename(new URL(u).pathname) || 'index.html'}:${line + 1}` : '');
  const chain = (st) => { const f = (st?.callFrames || []).map((c) => c.functionName).filter(Boolean).slice(0, 4); return f.length ? ` in ${f.join(' < ')}` : ''; };
  const b = {
    name, checks: [], errors: [], view: { width: 820, height: 1180, deviceScaleFactor: 2, mobile: false },
    // for a test that plays at random: the seed given (--seed or SEED), or a new one for each test
    seed: SEED ?? Math.floor(Math.random() * 1e9),
    on(method, f) { (handlers[method] ||= []).push(f); },
    // the next time an event comes (false if it doesn't within ms)
    next(method, ms) {
      return new Promise((r) => {
        const f = () => { handlers[method] = handlers[method].filter((g) => g !== f); clearTimeout(t); r(true); };
        const t = setTimeout(() => { handlers[method] = handlers[method].filter((g) => g !== f); r(false); }, ms);
        b.on(method, f);
      });
    },
    send: (method, params = {}) => gone ? Promise.reject(gone) : new Promise((ok, no) => { const i = ++id; waiting.set(i, { ok, no, method }); ws.send(JSON.stringify({ id: i, method, params })); }),
    async ev(expr) {
      const r = await b.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(`in the page: ${(r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0]} (${expr.replace(/\s+/g, ' ').slice(0, 70)})`);
      return r.result.value;
    },
    // ms until expr is true (an expression that throws counts as false), or -1 once ms have gone by (more while the
    // machine is busy: see busy)
    async until(expr, ms) {
      const t0 = Date.now(), limit = budget(ms);
      while (limit.left() > 0) { if (await b.ev(expr).catch(() => false)) return Date.now() - t0; if (gone) break; await sleep(25); }
      return -1;
    },
    // n animation frames in the page (false if they take more than a second, or more while the machine is busy)
    frames: (n = 2) => b.ev(`new Promise((r) => { let k = ${n}; const f = () => (--k > 0 ? requestAnimationFrame(f) : r(true)); requestAnimationFrame(f); setTimeout(() => r(false), ${Math.round(1000 * busy())}); })`).catch(() => false),
    // expr's value once no CSS transition is running (asking for them starts any that are due) and it stays the same
    // from one frame to the next; or its last value, after ms (more while the machine is busy)
    async settle(expr, ms = 3000) {
      const limit = budget(ms);
      let last;
      while (limit.left() > 0) {
        // anything still moving: a transition, or an animation that ends (a sticker popping in, stars bursting)
        const now = await b.ev(`document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity) ? '' : JSON.stringify(${expr})`).catch(() => '');
        if (now && now === last) return JSON.parse(now);
        last = now;
        await b.frames(2);
      }
      return last ? JSON.parse(last) : b.ev(expr).catch(() => undefined);
    },
    check(text, ok, detail = '') { b.checks.push({ name: text, ok: !!ok, detail }); },
    takeErrors: () => b.errors.splice(0),
    async open(hash, spy = {}) {
      if (!b.spied) {
        b.spied = true;
        if (spy.pointers) await b.device({ mobile: true });
        await b.send('Page.addScriptToEvaluateOnNewDocument', { source: spies(spy) });
      }
      const loaded = b.next('Page.loadEventFired', 20000), r = await b.send('Page.navigate', { url: base + hash });
      if (r.errorText) throw new Error(`can't open ${hash}: ${r.errorText}`);
      if (r.loaderId) await loaded;  // a new page, not just a new #address
      await b.until(`document.readyState === 'complete'`, 10000);
    },
    async reload() { const loaded = b.next('Page.loadEventFired', 20000); await b.send('Page.reload'); await loaded; await b.until(`document.readyState === 'complete'`, 10000); },
    // The screen size: an upright iPad Air by default; mobile is the iPad's way of laying out a page.
    async device(o = {}) {
      Object.assign(b.view, o);
      const { width, height } = b.view;
      await b.send('Emulation.setDeviceMetricsOverride', { ...b.view, screenOrientation: width > height ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } });
    },
    async ipad(o) { await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await b.device({ mobile: true, ...o }); },
    rotate: () => b.device({ width: b.view.height, height: b.view.width }),
    // ids of the screens showing now
    screens: () => b.ev(`[...document.querySelectorAll('.screen')].filter((s) => getComputedStyle(s).display !== 'none').map((s) => s.id)`),
    // ms until screen is the only one showing and ready to play, or -1
    showing: (screen, ms = 10000) => b.until(`(() => { const on = [...document.querySelectorAll('.screen')].filter((s) => getComputedStyle(s).display !== 'none');
      return on.length === 1 && on[0].id === '${screenId(screen)}' && (${READY[screen] ?? 'true'}); })()`, ms),
    async click(x, y) { for (const type of ['mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); },
    async drag(x0, y0, x1, y1, steps) {
      await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y0, button: 'left', buttons: 1, clickCount: 1 });
      for (let s = 1; s <= steps; s++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + ((x1 - x0) * s) / steps, y: y0 + ((y1 - y0) * s) / steps, button: 'left', buttons: 1 });
      await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x1, y: y1, button: 'left', buttons: 0, clickCount: 1 });
    },
    async key(key) {
      const code = { Enter: 13, Escape: 27, ArrowLeft: 37, ArrowRight: 39 }[key] ?? key.toUpperCase().charCodeAt(0), text = key.length === 1 ? key : key === 'Enter' ? '\r' : undefined;
      await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key, windowsVirtualKeyCode: code, text });
      await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode: code });
    },
    // Fingers: touchStart and touchMove take every finger that is down, touchEnd the ones lifted (none: all of them).
    // A finger is [x, y] or [x, y, id]; ids count from 1.
    fingers: (type, pts = []) => b.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id], i) => ({ x, y, id: id ?? i + 1, radiusX: 6, radiusY: 6, force: 1 })) }),
    async tap(x, y) { await b.fingers('touchStart', [[x, y]]); await b.fingers('touchEnd'); },
    // one finger along a path, in steps from point to point (touch moves reach the page with the next frame, so the
    // finger rests a frame before it lifts)
    async swipe(pts, steps = 8) {
      await b.fingers('touchStart', [pts[0]]);
      for (let k = 1; k < pts.length; k++) for (let s = 1; s <= steps; s++) await b.fingers('touchMove', [[pts[k - 1][0] + ((pts[k][0] - pts[k - 1][0]) * s) / steps, pts[k - 1][1] + ((pts[k][1] - pts[k - 1][1]) * s) / steps]]);
      await b.frames(1);
      await b.fingers('touchEnd');
    },
    // two fingers either side of x, y, going from d0 to d1 apart
    async pinch(x, y, d0, d1, steps = 8) {
      const at = (d) => [[x - d / 2, y, 1], [x + d / 2, y, 2]];
      await b.fingers('touchStart', at(d0).slice(0, 1));
      await b.fingers('touchStart', at(d0));
      for (let s = 1; s <= steps; s++) await b.fingers('touchMove', at(d0 + ((d1 - d0) * s) / steps));
      await b.frames(1);
      await b.fingers('touchEnd');
    },
    box: (elId) => b.ev(`(() => { const r = document.getElementById('${elId}').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`),
    // the middle of the i-th element sel matches, and its size, or null
    // A game's tile on the games screen, once the place it lives in is open and its tiles have popped in: where to tap it.
    async tile(id) {
      await b.ev(`(() => { const t = document.getElementById('go-${id}'), p = t.closest('.game-shelf'); if (p.hidden) document.querySelector('.place[data-id="' + p.id.slice(6) + '"]').click(); t.scrollIntoView({ block: 'nearest' }); })()`);
      await sleep(400);  // past the double-tap guard
      await b.settle(`(() => { const r = document.getElementById('go-${id}').getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); })()`);
      return b.at('#go-' + id);
    },
    at: (sel, i = 0) => b.ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${i}]; if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`),
    // a canvas shrunk to 24 x 24 pixels, to tell whether its drawing changed
    sigOf: (elId) => `(() => { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); x.drawImage(document.getElementById('${elId}'), 0, 0, 24, 24); return x.getImageData(0, 0, 24, 24).data.join(); })()`,
    sig: (elId) => b.ev(b.sigOf(elId)),
    meter: async () => +(await b.ev(`document.querySelector('#board-screen .meter').getAttribute('aria-valuenow')`)),
    // the language chosen as a grown-up does, in their corner: the sum, then the button
    async lang(l) {
      await b.ev(`(() => { const click = (s) => document.querySelector(s).click(); click('#corner');
        const [x, y] = document.querySelector('.gate-q').textContent.match(/\\d+/g).map(Number);
        for (const k of [...String(x + y), 'ok']) click('.gate-keys [data-k="' + k + '"]');
        click('.corner-lang [data-l="${l}"]'); click('.gate-close'); return true; })()`);
    },
    // her kept drawings, gone: they have a database of their own, which localStorage.clear() doesn't reach
    clearDrawings: () => b.ev(`new Promise((res) => { try { const r = indexedDB.deleteDatabase('paintpots-drawings'); r.onsuccess = r.onerror = r.onblocked = () => res(true); } catch (e) { res(false); } })`),
    async heapMB() { await b.send('HeapProfiler.collectGarbage'); const m = (await b.send('Performance.getMetrics')).metrics; return +(m.find((x) => x.name === 'JSHeapUsedSize').value / 1e6).toFixed(1); },
    async shot(file) { const r = await b.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); },
    async close() { ws.close(); await quit(); },
  };
  b.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => {
    const f = e.stackTrace?.callFrames?.[0], text = (e.exception?.description || e.text).split('\n')[0];
    b.errors.push(`${text}${e.text.includes('in promise') ? ' (in a promise)' : ''}${at(f?.url || e.url, f ? f.lineNumber : e.lineNumber)}${chain(e.stackTrace)}`);
  });
  b.on('Runtime.consoleAPICalled', ({ type, args, stackTrace }) => {
    if (type === 'error' || type === 'assert') b.errors.push(`console.${type}: ${args.map((a) => a.value ?? a.description).join(' ')}${at(stackTrace?.callFrames?.[0]?.url, stackTrace?.callFrames?.[0]?.lineNumber)}`);
  });
  // network failures, interventions, and the worker's own errors and unhandled rejections
  b.on('Log.entryAdded', ({ entry: e }) => { if (e.level === 'error') b.errors.push(`${e.source}: ${e.text}${at(e.url, e.lineNumber ?? 0)}`); });
  // an error inside the worker reaches the page as an error event, which the game handles quietly: spies() reports it
  b.on('Runtime.bindingCalled', ({ name: n, payload }) => { if (n === '__error') b.errors.push(payload); });
  b.on('Inspector.targetCrashed', () => b.errors.push('the page crashed'));
  b.on('Fetch.requestPaused', ({ requestId }) => b.send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/css' }], body: '' }).catch(() => {}));
  for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Performance.enable', 'Inspector.enable']) await b.send(m);
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: SILENT });  // --mute-audio leaves the Mac's voice on
  await b.send('Runtime.addBinding', { name: '__error' });
  await b.send('Fetch.enable', { patterns: [{ urlPattern: '*://fonts.googleapis.com/*' }, { urlPattern: '*://fonts.gstatic.com/*' }] });
  await b.device();
  return b;
}

// Run in the page before it starts: spies a test asks for, and a few that are always there.
//   worker, audio, listeners: count workers, sound contexts and listeners on lasting targets
//   pointers: (now always there) __pe sends a made-up pointer event, to the board unless an element is given
//   seed: Math.random follows the seed
// Always: a link to another site (the grown-ups' "why these games") opens nothing. A new window would hide the page,
// and a hidden page draws no frames, so the next touch, which waits for one, would wait until the test times out.
// ?storage=blocked in the address makes localStorage throw, as in private mode; ?storage=full makes saving throw.
function spies(spy) {
  return `{ const W = window.Worker; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener('error', (e) => __error('worker: ' + (e.message || 'it failed to start') + (e.lineno ? ' at line ' + e.lineno : ''))); } }; }
    window.__pe = (type, id, x, y, primary, el) => (el || document.getElementById('cv')).dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: primary, clientX: x, clientY: y, bubbles: true, cancelable: true }));
    document.addEventListener('click', (e) => { if (e.target.closest?.('a[target="_blank"]')) e.preventDefault(); }, true);
    window.open = () => null;
    if (/[?&]storage=blocked/.test(location.search)) Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } });
    if (/[?&]storage=full/.test(location.search)) Storage.prototype.setItem = function () { throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); };
    ${spy.seed !== undefined ? `Math.random = (${rng})(${spy.seed});` : ''}
    ${spy.worker ? `const RW = window.Worker; window.__workers = 0; window.Worker = function (u) { window.__workers++; return new RW(u); };` : ''}
    ${spy.audio ? `window.__ctx = 0; const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ctx++; } };` : ''}
    ${spy.listeners ? `window.__listeners = 0; const lasting = (t) => t === window || t === document || (t instanceof Element && (t.id || t.closest('header, #stage, .bar')));
      const ael = EventTarget.prototype.addEventListener, rel = EventTarget.prototype.removeEventListener;
      EventTarget.prototype.addEventListener = function (...a) { if (lasting(this)) window.__listeners++; return ael.apply(this, a); };
      EventTarget.prototype.removeEventListener = function (...a) { if (lasting(this)) window.__listeners--; return rel.apply(this, a); };` : ''}`;
}

// The tests in tools/tests/*.mjs (see the top of this file).
const ABOUT = {}, EXTRA = path.join(ROOT, 'tools', 'tests');
for (const f of fs.existsSync(EXTRA) ? fs.readdirSync(EXTRA).filter((f) => f.endsWith('.mjs')).sort() : []) {
  for (const [n, t] of Object.entries((await import(pathToFileURL(path.join(EXTRA, f)))).default || {})) {
    if (TESTS[n] || typeof t.run !== 'function') { console.error(`tools/tests/${f}: ${TESTS[n] ? `there is already a test called ${n}` : `${n} has no run`}`); process.exit(2); }
    TESTS[n] = t.run;
    ABOUT[n] = `${t.about || ''} (tools/tests/${f})`.trim();
    if (t.quick) DEFAULT.push(n);
  }
}

// The command line: test names, --list, -j/--jobs N, --seed N.
const args = process.argv.slice(2), flag = (...f) => { const i = args.findIndex((a) => f.includes(a)); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const JOBS = Math.max(1, +(flag('-j', '--jobs') ?? 4) || 1);
const SEED = ((s) => (s === undefined || s === '' ? undefined : +s))(flag('--seed') ?? process.env.SEED);
if (args.includes('--list')) {
  const src = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  for (const n of Object.keys(TESTS)) {
    const about = ABOUT[n] || (src.match(new RegExp(`((?:\\n  //.*)+)\\n  async ${n}\\(`)) || ['', ''])[1].replace(/\n  \/\/ ?/g, ' ').trim();
    console.log(`${DEFAULT.includes(n) ? '*' : ' '} ${n.padEnd(11)} ${about}`);
  }
  console.log('(* runs by default)');
  process.exit(0);
}
const names = args.length ? args : DEFAULT;
const unknown = names.filter((n) => !TESTS[n]);
if (unknown.length) { console.error(`no test called ${unknown.join(', ')}; there are ${Object.keys(TESTS).join(', ')}`); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': { '.html': 'text/html', '.png': 'image/png', '.js': 'text/javascript' }[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

async function run(name) {
  const t0 = Date.now(), limit = LIMIT[name] || 180000;
  let b, shot = '';
  try {
    b = await browser(BASE, name);
    const test = TESTS[name](b);
    test.catch(() => {});
    // the limit stretches while the machine is busy, as b.until's do
    const left = budget(limit);
    let timer;
    await Promise.race([test, new Promise((_, no) => {
      timer = setInterval(() => { if (left.left() <= 0) no(new Error(`timed out after ${Math.round((Date.now() - t0) / 1000)} s (${limit / 1000} s on a quiet machine)`)); }, 1000);
    })]).finally(() => clearInterval(timer));
  } catch (e) {
    b ||= { checks: [], check(n, ok, detail) { this.checks.push({ name: n, ok, detail }); } };
    b.check('ran to the end', false, e.message);
  }
  if (b.send) {
    b.check('no errors in the page or its worker', !b.errors.length, b.errors.slice(0, 3).join('; ') + (b.errors.length > 3 ? `; and ${b.errors.length - 3} more` : ''));
    if (b.checks.some((c) => !c.ok)) { shot = path.join(OUT, `fail-${name}.png`); await b.shot(shot).catch(() => { shot = ''; }); }
    await b.close().catch(() => {});
  }
  return { name, checks: [...b.checks], ms: Date.now() - t0, shot };
}
const t0 = Date.now(), results = [];
let next = 0, shown = 0;
const show = () => {
  for (; results[shown]; shown++) {
    const r = results[shown];
    console.log(`${r.name} (${(r.ms / 1000).toFixed(1)} s)`);
    for (const c of r.checks) console.log(`  ${c.ok ? 'ok  ' : 'FAIL'} ${c.name}${c.detail ? ` (${c.detail})` : ''}`);
  }
};
await Promise.all(Array.from({ length: Math.min(JOBS, names.length) }, async () => {
  while (next < names.length) { const i = next++; results[i] = await run(names[i]); show(); }
}));
server.close();
const failed = results.flatMap((r) => r.checks.filter((c) => !c.ok).map((c) => ({ ...c, test: r.name })));
const checks = results.reduce((n, r) => n + r.checks.length, 0), testMs = results.reduce((n, r) => n + r.ms, 0);
console.log(`\n${results.length} tests, ${checks} checks in ${((Date.now() - t0) / 1000).toFixed(1)} s (${(testMs / 1000).toFixed(1)} s of tests, ${Math.min(JOBS, names.length)} at once; machine load ${os.loadavg()[0].toFixed(1)} on ${CORES} cores)`);
console.log(`slowest: ${[...results].sort((p, q) => q.ms - p.ms).slice(0, 5).map((r) => `${r.name} ${(r.ms / 1000).toFixed(1)} s`).join(', ')}`);
if (failed.length) {
  console.log(`${failed.length} checks failed:`);
  for (const f of failed) console.log(`  ${f.test}: ${f.name}${f.detail ? `\n      ${f.detail}` : ''}`);
  const shots = results.filter((r) => r.shot).map((r) => path.relative(ROOT, r.shot));
  if (shots.length) console.log(`screenshots: ${shots.join(', ')}`);
} else console.log('all checks passed');
process.exit(failed.length ? 1 : 0);
