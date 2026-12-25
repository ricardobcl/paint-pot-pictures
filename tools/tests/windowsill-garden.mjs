// Windowsill Garden: days pass with a clock the test moves. The page reads the date through Date.now(), which this
// script shifts by the number of days in localStorage 'test:days', before the page starts.
const CLOCK = `(() => { const off = +(localStorage.getItem('test:days') || 0), real = Date.now.bind(Date); Date.now = () => real() + off * 864e5; })();`;
// Stickers from the garden: { n: how many times this page's garden asked for one (its data-earned), book: how many in
// her sticker book came from the garden }. The day's "all done" row earns one from the garden too, so compare counts
// before and after rather than expecting totals.
const stickers = (b) => b.ev(`({ n: +(document.querySelector('${S} .wg-stage')?.dataset.earned || 0),
  book: (() => { try { return JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]').filter((x) => x.from === 'windowsill-garden').length; } catch (e) { return -1; } })() })`);
const oneMore = (a, z) => z.n === a.n + 1 && z.book === a.book + 1 && a.book >= 0;
const S = '#game-windowsill-garden';
const KEY = 'paintpots:v2:game:windowsill-garden:';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TODAY = `(() => { const d = new Date(Date.now()); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); })()`;
const pots = (b) => b.ev(`[...document.querySelectorAll('${S} .wg-pot')].map((e) => +e.dataset.stage)`);
const wet = (b) => b.ev(`[...document.querySelectorAll('${S} .wg-pot')].map((e) => +e.dataset.wet)`);
const garden = (b) => b.ev(`JSON.parse(localStorage.getItem('${KEY}garden'))`);
async function day(b, n) {
  await b.ev(`localStorage.setItem('test:days', '${n}')`);
  await b.reload();
  await b.until(`!!document.querySelector('${S} .wg-pot canvas')?.width && document.querySelector('${S} .wg-over').hidden`, 10000);
  await sleep(200);
}
async function tapSel(b, sel, i = 0) { const p = await b.at(sel, i); if (p) await b.tap(p.x, p.y); return !!p; }
async function waterAll(b) { for (let k = 0; k < 4; k++) { await tapSel(b, `${S} .wg-can`); await sleep(1400); } }
// Do whichever job today brings, as a child would: catch, count, order or finish the pattern.
async function doJob(b) {
  await tapSel(b, `${S} .wg-job`);
  await b.until(`!document.querySelector('${S} .wg-over').hidden`, 3000);
  const job = await b.ev(`document.querySelector('${S} .wg-job').dataset.job`);
  if (job === 'ladybug') {
    for (let k = 0; k < 6 && (await b.ev(`+document.querySelector('${S} .wg-leaf')?.dataset.bugs`)) > 0; k++) {
      const p = await b.ev(`(() => { const c = document.querySelector('${S} .wg-leaf'), r = c.getBoundingClientRect(), q = c.bugsAt()[0]; return q && { x: r.left + q.x, y: r.top + q.y }; })()`);
      if (p) await b.tap(p.x, p.y);
      await sleep(100);
    }
  } else if (job === 'petals') {
    const n = await b.ev(`+document.querySelector('${S} .wg-petals').dataset.n`);
    const c = await b.at(`${S} .wg-petals canvas`);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; await b.tap(c.x + Math.cos(a) * c.w * 0.27, c.y + Math.sin(a) * c.w * 0.27); await sleep(60); }
    if (await b.until(`!!document.querySelector('${S} .wg-num')`, 1500) >= 0) {
      const wrong = await b.ev(`[...document.querySelectorAll('${S} .wg-num')].findIndex((e) => +e.dataset.v !== ${n})`);
      await tapSel(b, `${S} .wg-num`, wrong);  // a wrong number first: an "uh-oh", nothing lost
      await tapSel(b, `${S} .wg-num[data-v="${n}"]`);
    }
  } else if (job === 'heights') {
    const n = await b.ev(`Math.max(...[...document.querySelectorAll('${S} .wg-tall')].map((e) => +e.dataset.h)) + 1`);
    await tapSel(b, `${S} .wg-tall[data-h="${n - 1}"]`);  // the tallest first: wrong, and the smallest hops
    for (let h = 0; h < n; h++) { await tapSel(b, `${S} .wg-tall[data-h="${h}"]`); await sleep(60); }
  } else if (job === 'pattern') {
    const answer = (await b.ev(`document.querySelector('${S} .wg-box').dataset.answer`)).split(',');
    const wrong = await b.ev(`[...document.querySelectorAll('${S} .wg-pick')].find((e) => e.dataset.f !== ${JSON.stringify(answer[0])})?.dataset.f`);
    if (wrong) await tapSel(b, `${S} .wg-pick[data-f="${wrong}"]`);
    for (const f of answer) { await tapSel(b, `${S} .wg-pick[data-f="${f}"]`); await sleep(60); }
  }
  await b.until(`document.querySelector('${S} .wg-over').hidden`, 4000);
  return job;
}
// One step of each job, and how far the open job's panel shows she got.
const STEP = {
  ladybug: async (b) => {
    // the ladybugs wander: aim at one where it is now, until one is caught
    await b.frames(2);
    for (let k = 0; k < 6 && (await b.ev(`+document.querySelector('${S} .wg-leaf').dataset.bugs`)) === 3; k++) {
      const p = await b.ev(`(() => { const c = document.querySelector('${S} .wg-leaf'), r = c.getBoundingClientRect(), q = c.bugsAt()[0]; return { x: r.left + q.x, y: r.top + q.y }; })()`);
      await b.tap(p.x, p.y);
      await sleep(100);
    }
  },
  petals: async (b) => { const c = await b.at(`${S} .wg-petals canvas`); await b.tap(c.x, c.y - c.w * 0.27); },
  heights: (b) => tapSel(b, `${S} .wg-tall[data-h="0"]`),
  pattern: async (b) => { const f = (await b.ev(`document.querySelector('${S} .wg-box').dataset.answer`)).split(',')[0]; await tapSel(b, `${S} .wg-pick[data-f="${f}"]`); },
};
const GOT = {
  ladybug: `3 - document.querySelector('${S} .wg-leaf').dataset.bugs`,
  petals: `+document.querySelector('${S} .wg-petals').dataset.on`,
  heights: `document.querySelectorAll('${S} .wg-slot canvas').length - (document.querySelector('${S} .wg-tall[data-h="0"]') ? 9 : 0)`,
  pattern: `(() => { const box = document.querySelector('${S} .wg-box'); return box.dataset.answer.split(',').length - box.querySelectorAll('.wg-spot.gap').length; })()`,
};
const panelOpen = (b) => b.until(`!document.querySelector('${S} .wg-over').hidden`, 3000);
const panelShut = (b) => b.until(`document.querySelector('${S} .wg-over').hidden`, 3000);

export default {
  'windowsill-garden': {
    about: 'Windowsill Garden over a week of days: one seed a day, watering, growth by watered days (a missed day only waits), a bloom picked into the vase and book, the day\'s job, and the end of a visit',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
      await b.open('#windowsill-garden');
      await b.ev(`localStorage.setItem('test:days', '0')`);
      await day(b, 0);
      b.check('the sill has four sleepy empty pots and three calendar cards', (await pots(b)).join() === '-1,-1,-1,-1' && (await b.ev(`document.querySelectorAll('${S} .wg-card').length`)) === 3);
      // plant: tap an empty pot, choose a flower
      await tapSel(b, `${S} .wg-pot`, 0);
      const chooser = await b.until(`!document.querySelector('${S} .wg-over').hidden && document.querySelectorAll('${S} .wg-choice').length === 3`, 3000) >= 0;
      await tapSel(b, `${S} .wg-swatch[data-c="red"]`);
      await tapSel(b, `${S} .wg-choice[data-k="tulip"]`);
      await b.until(`document.querySelector('${S} .wg-pot').dataset.stage === '0'`, 3000);
      const g0 = await garden(b);
      b.check('an empty pot offers flowers to choose; a red tulip seed goes in', chooser && g0.pots[0]?.k === 'tulip' && g0.pots[0]?.c === 'red', JSON.stringify(g0.pots[0]));
      // a second seed the same day: no chooser, a soft no, and the pot stays empty
      await tapSel(b, `${S} .wg-pot`, 1);
      await sleep(300);
      b.check('only one seed a day: the next empty pot stays empty', (await b.ev(`document.querySelector('${S} .wg-over').hidden`)) && (await pots(b))[1] === -1);
      // water by tapping the can, and by dragging it over the plant
      await tapSel(b, `${S} .wg-can`);
      await b.until(`document.querySelector('${S} .wg-pot').dataset.wet === '1'`, 3000);
      b.check('a tap on the can waters the planted pot', (await wet(b))[0] === 1);
      // day 1: it sprouted. Then two days without water: it waits, nothing wilts
      await day(b, 1);
      const d1 = (await pots(b))[0];
      await day(b, 3);
      const d3 = (await pots(b))[0];
      b.check('a watered day makes it sprout; days without water only pause it', d1 === 1 && d3 === 1, `day 1: ${d1}, day 3: ${d3}`);
      // day 3: water by dragging the can over it, and plant a second seed
      const can = await b.at(`${S} .wg-can`), pot = await b.at(`${S} .wg-pot`, 0);
      await b.fingers('touchStart', [[can.x, can.y]]);
      for (let s = 1; s <= 8; s++) await b.fingers('touchMove', [[can.x + ((pot.x + pot.w * 0.6 - can.x) * s) / 8, can.y + ((pot.y + pot.h * 0.1 - can.y) * s) / 8]]);
      await sleep(900);
      await b.fingers('touchMove', [[pot.x + pot.w * 0.6 + 2, pot.y + pot.h * 0.1]]);
      await sleep(200);
      await b.fingers('touchEnd');
      await b.until(`document.querySelector('${S} .wg-pot').dataset.wet === '1'`, 3000);
      b.check('dragging the can over a plant waters it', (await wet(b))[0] === 1);
      await tapSel(b, `${S} .wg-pot`, 1);
      await tapSel(b, `${S} .wg-choice[data-k="daisy"]`);
      await sleep(800);
      // the calendar: tomorrow shows the next stage once watered
      const cal = await b.ev(`[...document.querySelectorAll('${S} .wg-card')].map((e) => e.dataset.day)`);
      const pics = await b.ev(`[...document.querySelectorAll('${S} .wg-cal > *')].map((e) => e.className.replace('wg-', '').split(' ').pop() + (e.querySelector('svg') ? '' : '?')).join(' ')`);
      const t = await b.ev(TODAY);
      const dom = (n) => String(new Date(n * 864e5).getUTCDate());
      b.check('the calendar shows yesterday, today and tomorrow, in pictures: a moon for each night between them', cal.join() === [dom(t - 1), dom(t), dom(t + 1)].join() && pics === 'yesterday night today night tomorrow', `${cal.join()}; ${pics}`);
      // the iPad put away with the garden open, and taken out the next day: the garden moves on to that day
      await b.ev(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))`);
      await b.ev(`(() => { const r = Date.now; Date.now = () => r() + 864e5; })()`);
      await b.ev(`delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`);
      const next = await b.until(`[...document.querySelectorAll('${S} .wg-card')].map((e) => e.dataset.day).join() === '${[dom(t), dom(t + 1), dom(t + 2)].join()}'`, 3000);
      b.check('put away and taken out the next day, the garden moves on to it', next >= 0, await b.ev(`[...document.querySelectorAll('${S} .wg-card')].map((e) => e.dataset.day).join()`));
      // days 4, 5 and 6, watered each day: a flower
      for (const d of [4, 5, 6]) { await day(b, d); await waterAll(b); }
      const was = await stickers(b);
      await day(b, 7);
      const st = await pots(b);
      b.check('one stage for each watered day: four watered days make a flower', st[0] === 4 && st[1] === 3, st.join());
      const s0 = await stickers(b);
      // pick it: into the vase and the book, and a sticker for her sticker book
      await tapSel(b, `${S} .wg-pot`, 0);
      await sleep(1200);
      const g1 = await garden(b);
      b.check('a tap picks the flower: the pot is free again, and the flower is in the vase and the book', (await pots(b))[0] === -1 && g1.vase.length === 1 && g1.book.length === 1 && g1.book[0].k === 'tulip');
      await tapSel(b, `${S} .wg-pot`, 0);   // the empty pot now: a tap there is no second pick
      await tapSel(b, `${S} .wg-x`);
      const s1 = await stickers(b);
      b.check('a bloom in the garden on opening earns nothing; picking it earns one sticker, once', s0.n === 0 && s0.book === was.book && oneMore(s0, s1), JSON.stringify({ was, s0, s1 }));
      await tapSel(b, `${S} .wg-book`);
      const book = await b.until(`document.querySelectorAll('${S} .wg-pressed').length === 1`, 2000) >= 0;
      await tapSel(b, `${S} .wg-x`);
      b.check('the flower book shows the pressed flower', book);
      // turning mid-visit, leaving and coming back
      await b.rotate();
      await b.frames(3);
      const fits = await b.ev(`[...document.querySelectorAll('${S} .wg-pot, ${S} .wg-can, ${S} .wg-book, ${S} .wg-job')].every((e) => { const r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.top >= -1; })`);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 5000);
      await b.ev(`location.hash = 'windowsill-garden'`);
      await b.until(`!document.querySelector('${S} .wg-pot').parentElement.closest('.screen').hidden`, 5000);
      b.check('turned sideways everything fits, and leaving and coming back keeps the garden', fits && (await pots(b)).join() === st.map((v, i) => (i ? v : -1)).join());
      const s2 = await stickers(b);
      b.check('the book, turning and coming back earn no more stickers', s2.n === s1.n && s2.book === s1.book, JSON.stringify({ s1, s2 }));
      // the day's job, the last pot planted and everything watered: the visit ends with a cheer
      await tapSel(b, `${S} .wg-pot`, 2);
      await tapSel(b, `${S} .wg-choice[data-k="poppy"]`);
      await sleep(800);
      await waterAll(b);
      const job = await doJob(b);
      const g2 = await garden(b);
      const end = await b.until(`!document.querySelector('${S}').closest('.screen').querySelector('.done').hidden`, 4000) >= 0;
      b.check(`the day's job (${job}) is done, and with everything watered the visit ends: "see you tomorrow"`, g2.job === await b.ev(TODAY) && end, JSON.stringify({ job: g2.job, end }));
    },
  },
  'windowsill-garden-levels': {
    about: 'Windowsill Garden levels 5 and 6: each job (counting petals, heights in order, a pattern), crossing two flowers with the bee for a new color, the neighbour\'s request, the growth chart, and broken saved data',
    quick: true,
    async run(b) {
      await b.ipad({ width: 1180, height: 820 });
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
      await b.open('#windowsill-garden');
      // level 5's three jobs, on three days
      await b.ev(`localStorage.setItem('${KEY}level', '5')`);
      const t0 = await b.ev(TODAY);
      const jobs = [];
      for (let k = 0; k < 3; k++) {
        await day(b, k);
        const job = await doJob(b);
        jobs.push(`${job}:${(await garden(b)).job === t0 + k}`);
      }
      b.check('level 5 brings a different job each day, and each can be done', jobs.length === 3 && jobs.every((j) => j.endsWith(':true')) && new Set(jobs).size === 3, jobs.join(' '));
      // level 6, with a red tulip and a yellow daisy in bloom, and the bunny asking for the daisy
      const t = await b.ev(TODAY);
      const g = { pots: [{ k: 'tulip', c: 'red', p: t - 6, w: [t - 6, t - 5, t - 4, t - 3] }, { k: 'daisy', c: 'yellow', p: t - 6, w: [t - 6, t - 5, t - 4, t - 3] }, { k: 'poppy', c: 'blue', p: t - 2, w: [t - 2] }, null],
        planted: t - 2, job: 0, colors: [], kinds: [], vase: [], book: [], req: { k: 'daisy', c: 'yellow', d: t }, reqDone: 0, seen: [4, 4, 1, -1] };
      await b.ev(`localStorage.setItem('${KEY}level', '6'); localStorage.setItem('${KEY}garden', ${JSON.stringify(JSON.stringify(g))})`);
      await b.reload();
      await b.until(`!!document.querySelector('${S} .wg-pot canvas')?.width && !document.querySelector('${S} .wg-bee').hidden`, 10000);
      await sleep(300);
      await tapSel(b, `${S} .wg-bee`);
      await tapSel(b, `${S} .wg-pot`, 0);
      await tapSel(b, `${S} .wg-pot`, 1);
      const crossed = await b.until(`JSON.parse(localStorage.getItem('${KEY}garden')).colors.includes('orange')`, 3000) >= 0;
      b.check('the bee carries pollen from the red flower to the yellow one: orange seeds', crossed && (await pots(b)).join() === '4,4,1,-1');
      await tapSel(b, `${S} .wg-pot`, 3);
      const orange = await b.until(`!!document.querySelector('${S} .wg-swatch[data-c="orange"]')`, 2000) >= 0;
      await tapSel(b, `${S} .wg-swatch[data-c="orange"]`);
      await tapSel(b, `${S} .wg-choice[data-k="poppy"]`);
      await sleep(700);
      b.check('the new color can be planted', orange && (await garden(b)).pots[3]?.c === 'orange');
      const sb = await stickers(b);
      await tapSel(b, `${S} .wg-bunny`);
      await sleep(700);
      const g2 = await garden(b);
      b.check('the neighbour gets the yellow daisy she asked for, and gives sunflower seeds', !g2.req && g2.pots[1] === null && g2.kinds.includes('sunflower') && g2.book.length === 1, JSON.stringify({ req: g2.req, kinds: g2.kinds }));
      const s = await stickers(b);
      b.check('a bloom picked for the neighbour earns a sticker too', oneMore(sb, s), JSON.stringify({ sb, s }));
      await tapSel(b, `${S} .wg-chart`);
      b.check('the growth chart shows each plant on each of the last seven days', await b.until(`document.querySelectorAll('${S} .wg-chartgrid canvas').length === 3 * 7`, 2000) >= 0);
      await tapSel(b, `${S} .wg-x`);
      // a lost lift on the can doesn't stop the next tap from watering
      const c = await b.at(`${S} .wg-can`);
      await b.ev(`__pe('pointerdown', 4343, ${c.x}, ${c.y}, true, document.querySelector('${S} .wg-can'))`);
      await tapSel(b, `${S} .wg-can`);
      b.check('after a lost touch on the can, a tap still waters', await b.until(`document.querySelectorAll('${S} .wg-pot[data-wet="1"]').length >= 1`, 3000) >= 0);
      // broken saved data
      const bad = [];
      for (const v of ['{oops', 'null', '42', '"x"', '[]', '{"pots":[1,{"k":"rose","c":"red","p":5},{"k":"tulip","c":"red","p":99999999,"w":"x"},{"k":"daisy","c":"blue","p":20000,"w":[1,2,20001,"a"]}],"vase":"x","book":[null,{"k":"tulip"}],"req":{"k":1},"seen":7}']) {
        await b.ev(`localStorage.setItem('${KEY}garden', ${JSON.stringify(v)}); localStorage.setItem('${KEY}level', ${JSON.stringify(v)})`);
        await b.reload();
        const ok = await b.until(`!!document.querySelector('${S} .wg-pot canvas')?.width`, 8000) >= 0;
        await tapSel(b, `${S} .wg-can`);
        await tapSel(b, `${S} .wg-book`);
        await tapSel(b, `${S} .wg-x`);
        if (!ok || b.errors.length) bad.push(v);
      }
      b.check('broken saved data still opens a garden that plays', !bad.length, bad.join('  '));
    },
  },
  'windowsill-garden-jobs': {
    about: 'Windowsill Garden: a job closed half done opens again where she left off, the same day, after closing it, after a reload, and for each kind of job; and it can then be finished',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
      await b.open('#windowsill-garden');
      let d = 0;
      // the next day (from day d on) whose job at level lv is the one wanted
      const dayWith = async (lv, want) => {
        await b.ev(`localStorage.setItem('${KEY}level', '${lv}')`);
        for (let k = 0; k < 5; k++, d++) { await day(b, d); if ((await b.ev(`document.querySelector('${S} .wg-job').dataset.job`)) === want) return true; }
        return false;
      };
      for (const [lv, job] of [[4, 'ladybug'], [5, 'petals'], [5, 'heights'], [6, 'pattern']]) {
        if (!(await dayWith(lv, job))) { b.check(`level ${lv} brings the ${job} job`, false); continue; }
        await tapSel(b, `${S} .wg-job`);
        await panelOpen(b);
        await STEP[job](b);
        const one = await b.until(`${GOT[job]} === 1`, 2000) >= 0;
        await tapSel(b, `${S} .wg-x`);
        await panelShut(b);
        const kept = await b.ev(`document.querySelector('${S} .wg-job').dataset.n`);
        // open it again: one step done; and the panel opens at its full size, so nothing in it moves a frame later (the
        // close button once moved onto the ladybugs' leaf, and a tap meant for it caught one)
        const moved = await b.ev(`(() => { document.querySelector('${S} .wg-job').click();
          const at = () => { const r = document.querySelector('${S} .wg-x').getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top); }, first = at();
          return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(first === at() ? '' : first + ' -> ' + at())))); })()`);
        await panelOpen(b);
        await sleep(100);
        const again = await b.ev(GOT[job]);
        await tapSel(b, `${S} .wg-x`);
        await panelShut(b);
        // and after a reload, the same day
        await day(b, d);
        await tapSel(b, `${S} .wg-job`);
        await panelOpen(b);
        await sleep(100);
        const reloaded = await b.ev(GOT[job]);
        await tapSel(b, `${S} .wg-x`);
        await panelShut(b);
        const done = await doJob(b);
        const g = await garden(b);
        b.check(`level ${lv}, ${job}: closed after one step, it opens again with that step done, after a reload too, and can be finished`,
          one && kept === '1' && !moved && again === 1 && reloaded === 1 && done === job && g.job === await b.ev(TODAY) && !g.wip, JSON.stringify({ one, kept, moved, again, reloaded, done, wip: g.wip }));
        d++;
      }
      // a job half done one day doesn't carry over to the next time the same job comes, two days on at level 4
      await b.ev(`localStorage.setItem('${KEY}level', '4')`);
      await day(b, d);
      const job = await b.ev(`document.querySelector('${S} .wg-job').dataset.job`);
      await tapSel(b, `${S} .wg-job`);
      await panelOpen(b);
      await STEP[job](b);
      await tapSel(b, `${S} .wg-x`);
      await panelShut(b);
      await day(b, d + 2);
      const same = await b.ev(`document.querySelector('${S} .wg-job').dataset.job`);
      await tapSel(b, `${S} .wg-job`);
      await panelOpen(b);
      await sleep(100);
      const fresh = await b.ev(GOT[same]);
      b.check(`a job half done one day starts afresh the next time it comes (${job})`, same === job && fresh === 0, `${same}: ${fresh}`);
      // junk kept for today's job: it still opens and plays
      const bad = [];
      for (const s of ['[9,9,2,2,11]', '[0,0,0]', '[]', '"x"']) {
        await b.ev(`(() => { const g = JSON.parse(localStorage.getItem('${KEY}garden')); g.wip = { d: ${await b.ev(TODAY)}, lv: 4, k: '${same}', n: 7, s: ${s} }; localStorage.setItem('${KEY}garden', JSON.stringify(g)); })()`);
        await day(b, d + 2);
        await tapSel(b, `${S} .wg-job`);
        const open = await panelOpen(b) >= 0, got = await b.ev(GOT[same]).catch(() => -1);
        await tapSel(b, `${S} .wg-x`);
        await panelShut(b);
        if (!open || !(got >= 0 && got < 3) || b.errors.length) bad.push(`${s}: ${got}`);
      }
      b.check('a kept job spoilt in storage still opens and plays', !bad.length, bad.join('; '));
    },
  },
  'windowsill-garden-neighbour': {
    about: 'Windowsill Garden level 6: the neighbour asks for a flower she can grow in a few days (one growing already, else one she can plant, a new color only once she has its seeds), the pot it grows in shows a heart, and the wish is met when it blooms',
    quick: true,
    async run(b) {
      await b.ipad({ width: 1180, height: 820 });
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
      await b.open('#windowsill-garden');
      await b.ev(`localStorage.setItem('test:days', '0')`);
      const t = await b.ev(TODAY);
      // an old wish she couldn't meet for days (a purple tulip, and no purple seeds yet), a blue poppy sprouting, and a
      // red tulip in bloom
      const g = { pots: [{ k: 'poppy', c: 'blue', p: t - 1, w: [t - 1] }, { k: 'tulip', c: 'red', p: t - 6, w: [t - 6, t - 5, t - 4, t - 3] }, null, null],
        planted: t - 1, job: 0, colors: [], kinds: [], vase: [], book: [], req: { k: 'tulip', c: 'purple', d: t - 3 }, reqDone: 0, seen: [1, 4, -1, -1] };
      await b.ev(`localStorage.setItem('${KEY}level', '6'); localStorage.setItem('${KEY}garden', ${JSON.stringify(JSON.stringify(g))})`);
      await day(b, 0);
      const g0 = await garden(b), wish0 = await b.ev(`[...document.querySelectorAll('${S} .wg-pot')].map((e) => e.dataset.wish).join('')`);
      b.check('a wish she couldn\'t meet soon makes way for the flower she\'s growing, and its pot shows a heart', g0.req?.k === 'poppy' && g0.req?.c === 'blue' && wish0 === '1000', JSON.stringify({ req: g0.req, wish0 }));
      // asked before it blooms: the bunny asks again, and nothing is given
      await tapSel(b, `${S} .wg-bunny`);
      await sleep(400);
      const g1 = await garden(b);
      b.check('before it blooms, a tap on the bunny gives nothing away', g1.req?.c === 'blue' && g1.pots[0] && g1.pots[1], JSON.stringify(g1.req));
      // three more watered days and it blooms
      for (const n of [0, 1, 2]) {
        if (n) await day(b, n);
        await tapSel(b, `${S} .wg-can`);
        await b.until(`document.querySelector('${S} .wg-pot').dataset.wet === '1'`, 3000);
      }
      await day(b, 3);
      const st = (await pots(b))[0], sb = await stickers(b);
      await tapSel(b, `${S} .wg-bunny`);
      await sleep(700);
      const g2 = await garden(b), s = await stickers(b);
      b.check('it blooms after three more days, and the bunny gets her blue poppy (and a sticker comes with it)', st === 4 && !g2.req && g2.reqDone === t + 3 && g2.pots[0] === null && g2.book.some((f) => f.k === 'poppy' && f.c === 'blue') && oneMore(sb, s), JSON.stringify({ st, req: g2.req, sb, s }));
      // nothing growing: a wish she can plant, in the colors she has seeds of
      const asked = [];
      for (const [n, colors] of [[4, []], [5, []], [6, ['orange', 'purple']], [7, ['orange', 'purple']], [8, ['pink']]]) {
        await b.ev(`(() => { const g = JSON.parse(localStorage.getItem('${KEY}garden')); g.req = null; g.reqDone = 0; g.colors = ${JSON.stringify(colors)}; g.pots = [null, g.pots[1], null, null]; localStorage.setItem('${KEY}garden', JSON.stringify(g)); })()`);
        await day(b, n);
        const r = (await garden(b)).req;
        asked.push(r && ['tulip', 'daisy', 'poppy'].includes(r.k) && ['red', 'yellow', 'blue', 'white', ...colors].includes(r.c) ? `${r.c} ${r.k}` : `no: ${JSON.stringify(r)}`);
      }
      b.check('with nothing growing, she wishes for one she can plant: a new color only once there are seeds of it', asked.every((a) => !a.startsWith('no')), asked.join(', '));
    },
  },
  'windowsill-garden-clock': {
    about: 'Windowsill Garden with the iPad\'s clock wrong: a visit with it a month behind, or days ahead, loses no watered day, and the neighbour still makes a wish',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
      await b.open('#windowsill-garden');
      await b.ev(`localStorage.setItem('test:days', '0')`);
      const t = await b.ev(TODAY);
      // (the neighbour got her flower today)
      const g = { pots: [{ k: 'tulip', c: 'red', p: t - 4, w: [t - 4, t - 3, t - 2, t - 1] }, { k: 'daisy', c: 'yellow', p: t - 2, w: [t - 2, t - 1] }, null, null],
        planted: t - 2, job: 0, colors: [], kinds: [], vase: [], book: [], req: null, reqDone: t, seen: [4, 2, -1, -1] };
      await b.ev(`localStorage.setItem('${KEY}level', '6'); localStorage.setItem('${KEY}garden', ${JSON.stringify(JSON.stringify(g))})`);
      await day(b, 0);
      const was = await pots(b), rest = (await garden(b)).req;
      await day(b, -30);
      const behind = await pots(b), g1 = await garden(b);
      b.check('a month behind, the plants are seeds again, and the neighbour wishes for a flower as on any other day', behind.join() === '0,0,-1,-1' && !rest && !!g1.req, `${behind}, ${JSON.stringify([rest, g1.req])}`);
      // she waters one of them that day, too
      await tapSel(b, `${S} .wg-can`);
      await b.until(`document.querySelector('${S} .wg-pot').dataset.wet === '1'`, 3000);
      await day(b, 0);
      const back = await pots(b);
      b.check('the clock right again, both are as they were', was.join() === '4,2,-1,-1' && back.join() === was.join(), `${was} then ${back}`);
      // planted and watered with the clock ten days ahead, then watered with it right
      await day(b, 10);
      await b.ev(`(() => { const g = JSON.parse(localStorage.getItem('${KEY}garden')); g.pots[2] = { k: 'poppy', c: 'blue', p: ${t + 10}, w: [] }; g.pots[1] = null; g.pots[0] = null; localStorage.setItem('${KEY}garden', JSON.stringify(g)); })()`);
      await day(b, 10);
      await tapSel(b, `${S} .wg-can`);
      await b.until(`document.querySelectorAll('${S} .wg-pot')[2].dataset.wet === '1'`, 3000);
      await day(b, 0);
      const ahead = await pots(b);
      await tapSel(b, `${S} .wg-can`);
      await b.until(`document.querySelectorAll('${S} .wg-pot')[2].dataset.wet === '1'`, 3000);
      await day(b, 1);
      // (green on the calendar's card for today: the sprout is there too)
      const grown = await pots(b), green = await b.ev(`(() => { const c = document.querySelector('${S} .wg-card.today canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i + 1] > d[i] + 40 && d[i + 1] > d[i + 2] + 40) n++; return n; })()`);
      b.check('one planted with the clock ahead is a seed today, and grows from the days she waters it now', ahead[2] === 0 && grown[2] === 1 && green > 20, `${ahead} then ${grown}; ${green} green px on today's card`);
      const w = (await garden(b)).pots[2].w;
      b.check('and the day it was watered with the clock ahead is still kept', w.includes(t + 10) && w.includes(t), JSON.stringify(w.map((d) => d - t)));
    },
  },
  'windowsill-garden-levels-bar': {
    about: 'Windowsill Garden\'s level buttons: the chosen one is yellow, as in the other games; changing level sends the bee home, so an empty pot opens the seeds',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      const t = await b.ev(TODAY), w = [t - 4, t - 3, t - 2, t - 1];
      const g = { pots: [{ k: 'tulip', c: 'red', p: t - 4, w }, { k: 'daisy', c: 'yellow', p: t - 4, w }, null, null], seen: [4, 4, -1, -1] };
      await b.ev(`localStorage.setItem('${KEY}level', '6'); localStorage.setItem('${KEY}garden', ${JSON.stringify(JSON.stringify(g))})`);
      await b.open('?bar#windowsill-garden');
      await b.until(`!!document.querySelector('${S} .wg-pot canvas')?.width`, 10000);
      const [on, off] = await b.ev(`['true', 'false'].map((v) => getComputedStyle(document.querySelector('${S} .size[aria-checked="' + v + '"]')).backgroundColor)`);
      const sun = await b.ev(`(() => { const i = document.createElement('i'); i.style.color = 'var(--sun)'; document.querySelector('${S} .bar').append(i); const c = getComputedStyle(i).color; i.remove(); return c; })()`);
      b.check('the chosen level is yellow, and the others are not', on === sun && off !== sun, `${on}, ${off}, the sun ${sun}`);
      await tapSel(b, `${S} .wg-bee`);
      const out = await b.until(`document.querySelector('${S} .wg-bee').classList.contains('on')`, 2000) >= 0;
      await tapSel(b, `${S} .size[data-n="4"]`);
      await b.until(`document.querySelector('${S} .wg-bee').hidden`, 2000);
      await tapSel(b, `${S} .wg-pot`, 2);
      b.check('with the bee out, then the level changed to 4, an empty pot opens the seeds', out && await panelOpen(b) >= 0 && await b.ev(`!document.querySelector('${S} .wg-pots').classList.contains('bee')`), `bee out ${out}`);
    },
  },
  'windowsill-garden-day': {
    about: 'Windowsill Garden left in the moment between the day\'s last job and its cheer: the day\'s sticker is hers, the cheer comes when she\'s back, and the day earns no other',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
      await b.open('');
      const t = await b.ev(TODAY);
      const g = { pots: [{ k: 'tulip', c: 'red', p: t, w: [t] }, null, null, null], planted: t, seen: [0, -1, -1, -1] };
      await b.ev(`localStorage.setItem('${KEY}level', '4'); localStorage.setItem('${KEY}garden', ${JSON.stringify(JSON.stringify(g))})`);
      await b.open('?day#windowsill-garden');
      await b.until(`!!document.querySelector('${S} .wg-pot canvas')?.width`, 10000);
      const n = async () => (await stickers(b)).book, row = `!document.querySelector('${S} .done').hidden`;
      // the day's job, to the last step, watching for the moment it's done
      await b.ev(`(() => { window.__left = false;
        const id = setInterval(() => { const g = JSON.parse(localStorage.getItem('${KEY}garden')); if (g.job === ${t}) { clearInterval(id); window.__left = true; window.__row = ${row}; location.hash = ''; } }, 20); })()`);
      await doJob(b);
      await b.until(`window.__left && !document.getElementById('hub-screen').hidden`, 5000);
      const early = await b.ev(`!window.__row`), kept = await n();
      b.check('left before the cheer, the day\'s sticker is hers', early && kept === 1, `left early ${early}, ${kept} stickers`);
      await b.ev(`location.hash = 'windowsill-garden'`);
      b.check('back again, the day is done, with no other sticker', await b.until(row, 5000) >= 0 && await n() === 1, `${await n()}`);
      await day(b, 0);
      await sleep(1500);
      b.check('after a reload too', await b.ev(row) && await n() === 1, `${await n()}`);
    },
  },
};
