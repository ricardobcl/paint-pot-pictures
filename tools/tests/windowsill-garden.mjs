// Windowsill Garden: days pass with a clock the test moves. The page reads the date through Date.now(), which this
// script shifts by the number of days in localStorage 'test:days', before the page starts.
const CLOCK = `(() => { const off = +(localStorage.getItem('test:days') || 0), real = Date.now.bind(Date); Date.now = () => real() + off * 864e5; })();`;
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
    const n = await b.ev(`document.querySelectorAll('${S} .wg-tall').length`);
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
      const cal = await b.ev(`[...document.querySelectorAll('${S} .wg-card b')].map((e) => e.firstChild.textContent)`);
      const t = await b.ev(TODAY);
      const dom = (n) => String(new Date(n * 864e5).getUTCDate());
      b.check('the calendar shows yesterday, today and tomorrow', cal.join() === [dom(t - 1), dom(t), dom(t + 1)].join(), cal.join());
      // days 4, 5 and 6, watered each day: a flower
      for (const d of [4, 5, 6]) { await day(b, d); await waterAll(b); }
      await day(b, 7);
      const st = await pots(b);
      b.check('one stage for each watered day: four watered days make a flower', st[0] === 4 && st[1] === 3, st.join());
      // pick it: into the vase and the book
      await tapSel(b, `${S} .wg-pot`, 0);
      await sleep(1200);
      const g1 = await garden(b);
      b.check('a tap picks the flower: the pot is free again, and the flower is in the vase and the book', (await pots(b))[0] === -1 && g1.vase.length === 1 && g1.book.length === 1 && g1.book[0].k === 'tulip');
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
      await tapSel(b, `${S} .wg-bunny`);
      await sleep(700);
      const g2 = await garden(b);
      b.check('the neighbour gets the yellow daisy she asked for, and gives sunflower seeds', !g2.req && g2.pots[1] === null && g2.kinds.includes('sunflower') && g2.book.length === 1, JSON.stringify({ req: g2.req, kinds: g2.kinds }));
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
};
