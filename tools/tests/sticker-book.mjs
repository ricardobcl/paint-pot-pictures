// The sticker book: finished rounds earn stickers (from a game's done panel and from the first six games), each one new,
// and the book shows them on pages, with the ones to come as soft shapes.
const BOOK = 'paintpots:v2:sticker-book';
const S = '#game-sticker-book';
const STAGE = `document.querySelector('${S} .play-stage')`;
const book = (b) => b.ev(`(() => { try { return JSON.parse(localStorage.getItem('${BOOK}')) || []; } catch (e) { return 'junk'; } })()`);
const SEEK = '#game-sticker-seek';
const SEEK_STAGE = `document.querySelector('${SEEK} .play-stage')`;
// Sticker Seek, played as its own test plays it: tap the stickers that the card asks for.
const match = (b) => b.ev(`(() => {
  const fits = (s, e) => { const [t, a, z] = s.dataset.want.split(':'); return t === 'id' ? e.dataset.id === a : t === 'kind' ? e.dataset.kinds.split(' ').includes(a) : e.dataset.colour === a && e.dataset.size === z; };
  const items = [...document.querySelectorAll('${SEEK} .ss-item')].filter((e) => !e.hidden && !e.classList.contains('flying'));
  for (const s of document.querySelectorAll('${SEEK} .ss-slot:not([data-got])')) { const e = items.find((i) => fits(s, i)); if (e) { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } }
  return null; })()`);
async function seekRound(b) {
  await b.until(`${SEEK_STAGE}?.dataset.state === 'play' && !document.getElementById('game-sticker-seek').hidden && document.querySelector('${SEEK} .ss-scene').width > 0`, 10000);
  await b.settle(`[...document.querySelectorAll('${SEEK} .ss-item')].map((e) => e.getBoundingClientRect().left)`);
  for (let n = 0; n < 6; n++) { const p = await match(b); if (!p) break; await b.tap(p.x, p.y); await b.frames(2); }
  return (await b.until(`${SEEK_STAGE}.dataset.state === 'done' && !document.querySelector('${SEEK} .done').hidden`, 5000)) >= 0;
}
// Memory with three pairs, every pair turned over.
async function memoryRound(b) {
  await b.ev(`location.hash = 'memory'`);
  await b.showing('memory', 10000);
  await b.ev(`(() => { const cards = [...document.querySelectorAll('.mcard')]; new Set(cards.map((c) => c.dataset.pic)).forEach((p) => cards.filter((c) => c.dataset.pic === p).forEach((c) => c.click())); return true; })()`);
  return (await b.until(`!document.getElementById('mem-done').hidden`, 4000)) >= 0;
}
const SLOTS = `[...document.querySelectorAll('${S} .sb-slot')].filter((s) => !s.hidden)`;
// How many stickers in her book came from a game.
const fromGame = (b, g) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('${BOOK}')) || []).filter((x) => x.from === '${g}').length; } catch (e) { return -1; } })()`);
// Off to the games screen, at once.
async function away(b) { await b.ev(`location.hash = ''`); return (await b.showing('hub', 5000)) >= 0; }
// Drag the topmost loose jigsaw piece to its place on the board, by mouse. False if none is left.
async function fitPiece(b) {
  await b.settle(`[...document.querySelectorAll('.piece')].map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top); }).join()`);
  const m = await b.ev(`(() => {
    const all = [...document.querySelectorAll('.piece')], pcs = all.filter((e) => e.style.zIndex !== '1' && !e.hidden);
    if (!pcs.length) return null;
    const cols = Math.max(...all.map((e) => +e.dataset.c)) + 1, rows = Math.max(...all.map((e) => +e.dataset.r)) + 1;
    const e = pcs.sort((a, b) => b.style.zIndex - a.style.zIndex)[0], r = e.getBoundingClientRect(), bd = document.getElementById('jig-board').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, tx: bd.left + (+e.dataset.c + 0.5) * bd.width / cols, ty: bd.top + (+e.dataset.r + 0.5) * bd.height / rows };
  })()`);
  if (!m) return false;
  await b.drag(m.x, m.y, m.tx, m.ty, 6);
  return true;
}

export default {
  'sticker-book-moments': {
    about: 'A round finished a moment before she leaves keeps its sticker, once: a dot to dot, a painting, a puzzle and memory left between the finish and the celebration',
    quick: true,
    async run(b) {
      await b.open('');
      await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:settings', JSON.stringify({ pieces: 4, pairs: 3, dots: 10 }))`);
      await b.open('?moments#dots');
      await b.until(`!!document.querySelector('#dots-shelf .card') && !document.querySelector('#dots-shelf .card').classList.contains('is-loading')`, 30000);
      const pic = await b.ev(`document.querySelector('#dots-shelf .card').dataset.pic`);
      // the dot to dot: the last dot joined, and away before the picture shows (350 ms, then 1.1 s of reveal)
      await b.ev(`location.hash = 'dots/${pic}'`);
      await b.showing('dotplay', 20000);
      for (let k = 0; k < 30; k++) {
        const at = await b.ev(`(() => { const e = document.getElementById('dot-next'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
        if (!at) break;
        await b.click(at.x, at.y);
      }
      const gone = await away(b);
      const dots = { n: await fromGame(b, 'dots'), starred: await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:dots') || '[]').includes('${pic}')`) };
      b.check('a dot to dot left as its last dot joins keeps its sticker, and counts as done', gone && dots.n === 1 && dots.starred, JSON.stringify(dots));
      // a painting: the last section painted, and away before the celebration (0.5 s)
      await b.ev(`location.hash = '${pic}'`);
      await b.showing('board', 20000);
      await b.ev(`document.getElementById('cv').focus()`);
      for (let i = 0; i < 600 && (await b.meter()) < 100; i++) await b.key('Enter');
      const painted = (await b.meter()) === 100 && await away(b);
      b.check('a painting left as its last section is painted keeps its sticker', painted && await fromGame(b, 'paint') === 1, `${await fromGame(b, 'paint')} from painting`);
      await b.ev(`new Promise((r) => setTimeout(r, 800))`);   // (back sooner, and the celebration it missed still comes)
      await b.ev(`location.hash = '${pic}'`);
      await b.showing('board', 20000);
      await b.until(`!document.getElementById('done').hidden`, 3000);
      await b.ev(`new Promise((r) => setTimeout(r, 1500))`);
      const again = { n: await fromGame(b, 'paint'), pops: await b.ev(`!!document.querySelector('.earned')`) };
      b.check('coming back to it finished earns no more', again.n === 1 && !again.pops, JSON.stringify(again));
      // a puzzle of it: the last piece in, and away before the celebration (0.25 s)
      await b.ev(`location.hash = 'puzzle/${pic}'`);
      await b.showing('jigsaw', 20000);
      for (let i = 0; i < 4 && await fitPiece(b); i++);
      const puzzled = await away(b);
      b.check('a puzzle left as its last piece goes in keeps its sticker', puzzled && await fromGame(b, 'puzzles') === 1, `${await fromGame(b, 'puzzles')} from puzzles`);
      // memory: the last pair turned over, and away before the celebration (0.9 s)
      await b.ev(`location.hash = 'memory'`);
      await b.showing('memory', 10000);
      await b.ev(`(() => { const cards = [...document.querySelectorAll('.mcard')]; new Set(cards.map((c) => c.dataset.pic)).forEach((p) => cards.filter((c) => c.dataset.pic === p).forEach((c) => c.click())); return true; })()`);
      const left = await away(b);
      b.check('a game of memory left as its last pair turns over keeps its sticker', left && await fromGame(b, 'memory') === 1, `${await fromGame(b, 'memory')} from memory`);
      b.check('nothing pops up on the games screen, and each one earned one sticker', !(await b.ev(`!!document.querySelector('.earned')`)) && (await book(b)).length === 4);
    },
  },
  'sticker-book': {
    about: 'Each finished round earns one new sticker (not a round put back on return), the celebration stays clear of the done panel, and the book pages through them',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear(); localStorage.setItem('paintpots:v2:game:sticker-seek:taught', 'true')`);
      await b.open('?book#');
      await b.showing('hub', 5000);
      b.check('the book\'s tile is on the "Every day" shelf', await b.ev(`[...document.querySelectorAll('.game-shelf')].some((s) => s.querySelector('h2').textContent.trim() === 'Every day' && !!s.querySelector('#go-sticker-book'))`));
      await b.ev(`location.hash = 'sticker-book'`);
      await b.showing('game-sticker-book', 5000);
      const empty = await b.ev(`(() => { const st = ${STAGE}, slots = ${SLOTS};
        return { n: slots.length, got: slots.filter((s) => s.classList.contains('got')).length, page: st.dataset.page, words: st.innerText.trim(), tray: document.querySelector('${S} footer').innerText.trim(),
          drawn: slots.every((s) => s.querySelector('canvas').width > 0), dots: document.querySelectorAll('${S} .sb-dot').length }; })()`);
      b.check('an empty book: a page of eight stickers to come, drawn as shapes, and no words or numbers for her', empty.n === 8 && empty.got === 0 && empty.page === '0' && !empty.words && !empty.tray && empty.drawn && empty.dots === 5, JSON.stringify(empty));

      // a round of Sticker Seek, through its done panel
      await b.ev(`location.hash = 'sticker-seek'`);
      b.check('a finished round of an added game earns a sticker', await seekRound(b) && (await book(b)).length === 1);
      const first = await book(b);
      b.check('it says which game, and when', first[0].from === 'sticker-seek' && Math.abs(first[0].at - Date.now()) < 60000, JSON.stringify(first));
      const pop = await b.until(`!!document.querySelector('.earned')`, 3000);
      const clear = await b.ev(`(() => { const e = document.querySelector('.earned').getBoundingClientRect(), d = document.querySelector('${SEEK} .done');
        const btns = [...d.querySelectorAll('.btn')].map((x) => x.getBoundingClientRect());
        const over = btns.some((r) => r.left < e.right && r.right > e.left && r.top < e.bottom && r.bottom > e.top);
        const hit = btns.every((r) => d.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)));
        return { over, hit, bottom: Math.round(e.bottom), panel: Math.round(d.getBoundingClientRect().top), id: document.querySelector('.earned').dataset.id }; })()`);
      b.check('the sticker pops up a moment later, above the done panel, and its buttons stay free', pop > 300 && !clear.over && clear.hit && clear.bottom <= clear.panel && clear.id === first[0].id, `${pop} ms, ${JSON.stringify(clear)}`);
      b.check('then it drops into the book and goes', await b.until(`!document.querySelector('.earned')`, 4000) >= 0);
      // the same finished round, put back: on coming back, turned, and in the other language
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      await b.ev(`location.hash = 'sticker-seek'`);
      await b.until(`${SEEK_STAGE}.dataset.state === 'done' && !document.querySelector('${SEEK} .done').hidden`, 5000);
      await b.rotate();
      await b.frames(3);
      await b.ev(`document.getElementById('lang')?.click(); true`);
      await b.rotate();
      await b.frames(3);
      b.check('the same finished round, put back on return, turned or in Portuguese, earns nothing more', (await book(b)).length === 1 && !(await b.ev(`!!document.querySelector('.earned')`)));
      const again = await b.at(`${SEEK} .done .btn.primary`);
      await b.tap(again.x, again.y);
      b.check('playing again and finishing earns another, a different one', await seekRound(b) && (await book(b)).length === 2 && new Set((await book(b)).map((x) => x.id)).size === 2);

      // the first six games: memory here; painting, puzzles and dot to dot call the same function
      b.check('a finished game of Memory earns one too', await memoryRound(b) && (await book(b)).length === 3 && (await book(b))[2].from === 'memory');
      await b.until(`!!document.querySelector('.earned')`, 3000);
      await b.ev(`location.hash = ''`);
      b.check('leaving mid-celebration takes the sticker off the screen at once (it is in the book already)', await b.until(`!document.querySelector('.earned')`, 500) >= 0);

      // the book: the new ones land on the newest one's page
      const got = await book(b), newest = got[2].id;
      await b.ev(`location.hash = 'sticker-book'`);
      await b.showing('game-sticker-book', 5000);
      const page = await b.ev(`${STAGE}.dataset.page`);
      const landed = await b.until(`${SLOTS}.some((s) => s.dataset.id === '${newest}' && s.dataset.got === '1' && s.querySelector('canvas').style.opacity === '')`, 3000);
      b.check('the book opens on the page of the newest sticker, and it lands there', landed >= 0 && await b.ev(`+${STAGE}.dataset.got`) === 3, `page ${page}`);
      await b.until(`JSON.parse(localStorage.getItem('paintpots:v2:game:sticker-book:seen') || '[]').includes('${newest}')`, 3000);
      const ids = JSON.stringify(got.map((x) => x.id));
      b.check('the stickers she has are in colour in their places; the others wait as shapes',
        await b.ev(`${SLOTS}.every((s) => (s.dataset.got === '1') === ${ids}.includes(s.dataset.id) && s.classList.contains('got') === (s.dataset.got === '1'))`),
        await b.ev(`${SLOTS}.map((s) => s.dataset.id + (s.dataset.got ? '+' : '-')).join()`));
      const mine = await b.at(`${S} .sb-slot[data-got="1"]`);
      await b.tap(mine.x, mine.y);
      b.check('tapping one makes it wiggle', await b.ev(`document.querySelector('${S} .sb-slot[data-got="1"] canvas').getAnimations().length > 0`));
      // turning pages: arrows, a swipe, the dots and the keys
      await b.ev(`document.querySelectorAll('${S} .sb-dot')[0].click()`);
      const p0 = await b.ev(`({ page: ${STAGE}.dataset.page, prev: document.querySelector('${S} .sb-prev').hidden, next: document.querySelector('${S} .sb-next').hidden })`);
      let n = await b.at(`${S} .sb-next`);
      await b.tap(n.x, n.y);
      const p1 = await b.ev(`${STAGE}.dataset.page`);
      const pg = await b.box('game-sticker-book');
      await b.swipe([[pg.x + pg.w * 0.75, pg.y + pg.h * 0.45], [pg.x + pg.w * 0.2, pg.y + pg.h * 0.47]], 8);
      const p2 = await b.ev(`${STAGE}.dataset.page`);
      await b.key('ArrowLeft');
      const p3 = await b.ev(`${STAGE}.dataset.page`);
      n = await b.at(`${S} .sb-dot`, 4);
      await b.tap(n.x, n.y);
      const p4 = await b.ev(`({ page: ${STAGE}.dataset.page, prev: document.querySelector('${S} .sb-prev').hidden, next: document.querySelector('${S} .sb-next').hidden })`);
      b.check('pages turn with the arrows, a swipe, the keys and the dots, and stop at both ends',
        p0.page === '0' && p0.prev && !p0.next && p1 === '1' && p2 === '2' && p3 === '1' && p4.page === '4' && !p4.prev && p4.next, JSON.stringify([p0, p1, p2, p3, p4]));
      await b.rotate();
      await b.frames(3);
      const fits = await b.settle(`(() => { const s = ${STAGE}.getBoundingClientRect(); return [...document.querySelectorAll('${S} .sb-page, ${S} .sb-turn:not([hidden])')].every((e) => { const r = e.getBoundingClientRect();
        return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }) && ${SLOTS}.every((e) => e.getBoundingClientRect().width >= 80); })()`);
      b.check('turned sideways, the page and its arrows fit, with big places', fits);
      const left = await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:game:sticker-book:seen'))`);
      await b.reload();
      await b.showing('game-sticker-book', 5000);
      const reopened = await b.ev(`${STAGE}.dataset.page`), unseen = got.filter((x) => !left.includes(x.id));
      b.check('pages turned past before their new stickers landed open next time, at the newest of those; else the page she was on is kept',
        unseen.length ? reopened !== '4' && await b.until(`${SLOTS}.some((s) => s.dataset.id === '${unseen.at(-1)?.id}' && s.querySelector('canvas').style.opacity === '')`, 3000) >= 0 : reopened === '4',
        `${unseen.length} unseen, opens on ${reopened}`);
      await b.ev(`localStorage.setItem('paintpots:v2:game:sticker-book:seen', ${JSON.stringify(JSON.stringify(got.map((x) => x.id)))}); localStorage.setItem('paintpots:v2:game:sticker-book:page', '3')`);
      await b.reload();
      await b.showing('game-sticker-book', 5000);
      b.check('with nothing new, the page she was on is kept', await b.ev(`${STAGE}.dataset.page`) === '3');

      // a full book earns nothing more, quietly
      const all = await b.ev(`(async () => { const ids = []; for (let i = 0; i < 5; i++) { document.querySelectorAll('${S} .sb-dot')[i].click(); ids.push(...[...document.querySelectorAll('${S} .sb-slot')].filter((s) => !s.hidden).map((s) => s.dataset.id)); } return ids; })()`);
      b.check('the book has a place for each of the 40 stickers', all.length === 40 && new Set(all).size === 40);
      await b.ev(`localStorage.setItem('${BOOK}', ${JSON.stringify(JSON.stringify(all.map((id, i) => ({ id, from: 'test', at: i }))))})`);
      await b.open('?full#');
      await b.showing('hub', 5000);
      const won = await memoryRound(b);
      await b.frames(2);
      const pops = await b.until(`!!document.querySelector('.earned')`, 2000);
      b.check('once all 40 are hers, a finished round earns nothing, and nothing pops up', won && (await book(b)).length === 40 && pops < 0);
      await b.ev(`location.hash = 'sticker-book'`);
      await b.showing('game-sticker-book', 5000);
      b.check('and every place in the book is in colour', await b.ev(`+${STAGE}.dataset.got`) === 40);

      // junk in the book's storage
      const JUNK = ['{oops', 'null', '42', '"text"', '{}', '[null]', '[{"id":"nope"},{"id":"bunny"},{"id":"bunny","at":"x"},{"id":5}]'];
      const bad = [];
      for (const [i, v] of JUNK.entries()) {
        await b.ev(`localStorage.clear(); localStorage.setItem('${BOOK}', ${JSON.stringify(v)}); localStorage.setItem('paintpots:v2:game:sticker-book:seen', ${JSON.stringify(v)}); localStorage.setItem('paintpots:v2:game:sticker-book:page', ${JSON.stringify(v)})`);
        await b.open(`?junk=${i}#sticker-book`);
        const ok = await b.showing('game-sticker-book', 5000) >= 0 && await b.ev(`+${STAGE}.dataset.got`) === (i === JUNK.length - 1 ? 1 : 0);
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v} → ${errs[0] || 'wrong count'}`);
      }
      await b.ev(`localStorage.setItem('${BOOK}', '{oops')`);
      await b.open('?junk=again#');
      const fresh = await memoryRound(b);
      b.check(`the book survives ${JUNK.length} kinds of junk in its storage, and starts again after it`, !bad.length && fresh && (await book(b)).length === 1, bad.join('; '));
    },
  },
};
