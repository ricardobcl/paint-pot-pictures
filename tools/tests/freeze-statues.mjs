// Freeze Statues: a whole round danced at each level with the sound off (the big sound button offered, then "play
// without sound"), the dancer freezing when the music stops, a pose card copied at 5, the opposite turned over and two
// poses in a row at 6+, leaving mid-song and mid-freeze, reloading, turning the iPad, junk saved, the sound switched on
// from the game's own button, and the bar fitting its name upright.
const S = '#game-freeze-statues';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const K = (k) => `paintpots:v2:game:freeze-statues:${k}`;
const OPPOSITE = { up: 'down', down: 'up', big: 'small', small: 'big', head: 'knees', knees: 'head', open: 'clasp', clasp: 'open' };
const COPY = ['up', 'big', 'small', 'head', 'knees', 'open', 'clasp', 'flamingo', 'hips', 'disco'];
const st = (b) => b.ev(`(() => { const d = document.querySelector('${S} .play-stage')?.dataset || {};
  return { phase: d.phase || '', level: +d.level, freezes: +d.freezes, kind: d.kind || '', card: d.card || '', answer: d.answer || '', figure: d.figure || '', step: d.step || '', ask: d.ask || '', revealed: d.revealed || '' }; })()`);
const phaseIs = (p) => `document.querySelector('${S} .play-stage')?.dataset.phase === '${p}'`;
const shown = (sel) => `(() => { const e = document.querySelector('${sel}'); return !!e && !e.hidden && e.getClientRects().length > 0; })()`;
const tapSel = async (b, sel) => { const p = await b.at(sel); if (p) await b.tap(p.x, p.y); return !!p; };
// The dancer, the cards and the big button are all on the stage.
const inside = (b) => b.ev(`(() => { const a = document.querySelector('${S} .play-stage').getBoundingClientRect();
  return [...document.querySelectorAll('${S} .fz-dancer, ${S} .fz-card, ${S} .fz-go')].filter((e) => e.getClientRects().length).every((e) => { const r = e.getBoundingClientRect();
    return r.left >= a.left - 2 && r.right <= a.right + 2 && r.top >= a.top - 2 && r.bottom <= a.bottom + 2; }); })()`);

async function start(b, { level = 4, round = null, lang = 'en', silent = true } = {}) {
  await b.open('');
  await b.ev(`localStorage.clear(); localStorage.setItem('${K('level')}', '${level}'); localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${lang}' }));
    ${round ? `localStorage.setItem('${K('round')}', ${JSON.stringify(JSON.stringify(round))});` : ''}`);
  await b.open(`?t=${Math.random()}#freeze-statues`);
  const ok = await b.until(phaseIs('ready'), 8000) >= 0;
  if (silent) await playSilent(b);
  return ok;
}
// The sound is off here (a page on this computer starts quiet): she chooses to play without it.
async function playSilent(b) {
  await b.until(shown(`${S} .fz-silent`), 3000);
  await tapSel(b, `${S} .fz-silent`);
  return b.until(`!document.querySelector('${S} .play-stage').dataset.ask`, 3000) >= 0;
}
// The big button, then dancing until the music stops.
async function danceAndFreeze(b) {
  if (await b.until(phaseIs('ready') + ` && ${shown(`${S} .fz-go`)}`, 15000) < 0) return false;
  await sleep(450);   // past the guard against the second tap of a double tap
  await tapSel(b, `${S} .fz-go`);
  const danced = await b.until(phaseIs('dancing'), 3000) >= 0;
  return danced && await b.until(`document.querySelector('${S} .play-stage').dataset.phase !== 'dancing'`, 15000) >= 0;
}

export default {
  'freeze-statues': {
    about: 'Freeze Statues, age 4, the sound off: the sound button offered, play without it, dance, freeze when the music stops, six freezes to the end, and again',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { silent: false });
      b.check('with the sound off, a big sound button is offered first, with a way to play without it',
        (await st(b)).ask === '1' && await b.ev(shown(`${S} .fz-sound-on`)) && (await b.at(`${S} .fz-sound-on`)).w >= 100 && await b.ev(shown(`${S} .fz-silent`)));
      await playSilent(b);
      let s = await st(b);
      const go = await b.at(`${S} .fz-go`);
      b.check('playing without sound: the big button waits for a tap', s.phase === 'ready' && !s.ask && go && go.w >= 90, JSON.stringify({ s, go }));
      b.check('everything is on the stage', await inside(b));
      // a tap on the stage, away from the button, starts nothing
      const box = await b.box('game-freeze-statues');
      await b.tap(box.x + 60, box.y + box.h * 0.4);
      await sleep(300);
      b.check('a tap beside the button starts nothing', (await st(b)).phase === 'ready');
      await sleep(400);
      await tapSel(b, `${S} .fz-go`);
      b.check('the big button starts the music: dancing', await b.until(phaseIs('dancing'), 3000) >= 0);
      const d0 = await b.ev(`document.querySelector('${S} .fz-arms').getAttribute('d')`);
      await sleep(500);
      const d1 = await b.ev(`document.querySelector('${S} .fz-arms').getAttribute('d')`);
      b.check('the dancer dances, even with the sound off', d0 !== d1 && !(await b.ev(shown(`${S} .fz-go`))));
      const t0 = Date.now();
      await b.until(`document.querySelector('${S} .play-stage').dataset.phase !== 'dancing'`, 15000);
      const secs = (Date.now() - t0) / 1000 + 0.5;
      s = await st(b);
      b.check('the music stops a few seconds in, and the dancer freezes', s.phase === 'frozen' && s.freezes === 1 && s.kind === 'free' && secs > 2.5 && secs < 12.5, `${secs.toFixed(1)} s, ${JSON.stringify(s)}`);
      b.check('at 4 there is no card: any statue will do', !(await b.ev(shown(`${S} .fz-cards`))) && !(await b.ev(shown(`${S} .fz-go`))));
      b.check('one snowflake lit of six', (await b.ev(`document.querySelectorAll('${S} .fz-m.on').length`)) === 1);
      b.check('then the big button comes back, the statue held', await b.until(phaseIs('ready') + ` && ${shown(`${S} .fz-go`)}`, 5000) >= 0 &&
        (await b.ev(`document.querySelector('${S} .play-stage').classList.contains('fz-frozen')`)));
      for (let k = 2; k <= 6; k++) b.check(`freeze ${k}`, await danceAndFreeze(b) && (await st(b)).freezes === k, JSON.stringify(await st(b)));
      b.check('after six freezes, the round ends: well done', await b.until(shown(`${S} .done`), 6000) >= 0 && (await st(b)).phase === 'done');
      b.check('it earned a sticker', (await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:sticker-book') || '[]').length`)) === 1);
      b.check('a finished round isn\'t kept', (await b.ev(`localStorage.getItem('${K('round')}')`)) === 'null');
      await tapSel(b, `${S} .done .btn`);
      s = await st(b);
      b.check('play again: a new round, ready to dance', s.phase === 'ready' && s.freezes === 0 && await b.ev(`document.querySelector('${S} .done').hidden`), JSON.stringify(s));
    },
  },
  'freeze-copy': {
    about: 'Freeze Statues, age 5: a pose card the dancer strikes, leaving mid-song, a reload keeping the round, turning mid-freeze, and the last freeze ending it',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 5, round: { level: 5, done: 3, songs: [0, 3, 4], plan: Array(6).fill('copy') } });
      let s = await st(b);
      b.check('a saved round opens where it was: level 5, three freezes done', s.level === 5 && s.freezes === 3 && (await b.ev(`document.querySelectorAll('${S} .fz-m.on').length`)) === 3 &&
        (await b.ev(`document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n`)) === '5', JSON.stringify(s));
      b.check('the music stops', await danceAndFreeze(b));
      s = await st(b);
      const card = await b.settle(`(() => { const r = document.querySelector('${S} .fz-card')?.getBoundingClientRect(); return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null; })()`);
      b.check('a pose card pops up, and the dancer strikes its pose', s.kind === 'copy' && COPY.includes(s.card) && s.figure === s.card && card && card.w >= 150, JSON.stringify({ s, card }));
      b.check('upright, the card, the dancer and the button are on the stage', await inside(b));
      // turned sideways while frozen: everything is still on the stage
      await b.rotate();
      await sleep(600);
      b.check('turned sideways mid-freeze, the card and the dancer are still on the stage', await inside(b) && (await b.at(`${S} .fz-card`)).w >= 150);
      await b.rotate();
      await sleep(400);
      // leaving mid-song: back, the big button waits, nothing counted
      await b.until(phaseIs('ready') + ` && ${shown(`${S} .fz-go`)}`, 6000);
      await sleep(450);
      await tapSel(b, `${S} .fz-go`);
      await b.until(phaseIs('dancing'), 3000);
      await b.ev(`location.hash = ''`);
      await sleep(600);
      await b.ev(`location.hash = 'freeze-statues'`);
      await b.until(`!document.getElementById('game-freeze-statues').hidden`, 3000);
      await sleep(500);
      s = await st(b);
      b.check('back mid-song: the music waits for the big button, nothing counted', s.phase === 'ready' && s.freezes === 4 && await b.ev(shown(`${S} .fz-go`)), JSON.stringify(s));
      // a reload keeps the round
      await b.reload();
      await b.until(phaseIs('ready'), 6000);
      await playSilent(b);
      s = await st(b);
      b.check('a reload keeps the level and the freezes done', s.level === 5 && s.freezes === 4, JSON.stringify(s));
      b.check('freeze 5', await danceAndFreeze(b) && (await st(b)).freezes === 5);
      b.check('freeze 6, the last', await danceAndFreeze(b) && (await st(b)).freezes === 6);
      b.check('the last freeze ends the round', await b.until(shown(`${S} .done`), 6000) >= 0);
      await b.reload();
      await b.until(phaseIs('ready'), 6000);
      b.check('after a finished round, a reload starts a new one', (await st(b)).freezes === 0 && (await st(b)).level === 5);
    },
  },
  'freeze-opposite': {
    about: 'Freeze Statues, age 6+: an opposite card turned over to show the answer (also after leaving mid-freeze), two poses in a row, the levels, junk saved, and the sound switched on',
    quick: true,
    async run(b) {
      await b.ipad();
      await start(b, { level: 6, round: { level: 6, done: 0, songs: [1, 2, 0], plan: ['opp', 'two', 'copy', 'opp', 'two', 'opp'] } });
      b.check('the music stops', await danceAndFreeze(b));
      let s = await st(b);
      const opp = await b.ev(`(() => { const c = document.querySelector('${S} .fz-card'); return !!c && c.classList.contains('opp') && !!c.querySelector('.fz-badge.swap') && !c.classList.contains('flip'); })()`);
      b.check('an opposite card: purple, with swapping arrows, and the dancer waits', s.kind === 'opp' && s.card in OPPOSITE && s.answer === OPPOSITE[s.card] && s.figure === 'hips' && opp, JSON.stringify(s));
      // she leaves before the card turns over, and comes back
      await sleep(800);
      await b.ev(`location.hash = ''`);
      await sleep(5000);
      b.check('away, the card waits', (await st(b)).revealed === '');
      await b.ev(`location.hash = 'freeze-statues'`);
      await b.until(`!document.getElementById('game-freeze-statues').hidden`, 3000);
      b.check('back: the card turns over to the opposite, and the dancer strikes it', await b.until(`document.querySelector('${S} .play-stage').dataset.revealed === '1'`, 6000) >= 0 &&
        (await st(b)).figure === OPPOSITE[s.card] && await b.ev(`document.querySelector('${S} .fz-card').classList.contains('flip')`), JSON.stringify(await st(b)));
      b.check('the music stops again', await danceAndFreeze(b));
      s = await st(b);
      const two = await b.ev(`[...document.querySelectorAll('${S} .fz-card')].map((c) => c.dataset.pose)`);
      b.check('two poses in a row: two cards and an arrow, the first lit, the dancer in the first pose', s.kind === 'two' && two.length === 2 && two[0] !== two[1] && s.step === '1' &&
        s.figure === two[0] && await b.ev(`!!document.querySelector('${S} .fz-arrow') && document.querySelector('${S} .fz-card').classList.contains('now')`), JSON.stringify({ s, two }));
      b.check('then the second pose', await b.until(`document.querySelector('${S} .play-stage').dataset.step === '2'`, 6000) >= 0 && (await st(b)).figure === two[1] &&
        await b.ev(`document.querySelectorAll('${S} .fz-card')[1].classList.contains('now')`));
      b.check('turned sideways, two cards fit beside the dancer', await (async () => { await b.rotate(); await sleep(600); const ok = await inside(b); await b.rotate(); await sleep(300); return ok; })());
      // the levels: a picture button each, remembered
      const four = await b.at(`${S} .size[data-n="4"]`);
      await b.tap(four.x, four.y);
      s = await st(b);
      b.check('the level 4 button starts a new round at 4, and is remembered', s.level === 4 && s.freezes === 0 && s.phase === 'ready' && (await b.ev(`localStorage.getItem('${K('level')}')`)) === '4', JSON.stringify(s));
      // junk saved: a fresh round at the easiest level
      for (const junk of ['{oops', 'null', '7', '[]', '{"level":5,"done":2,"songs":[0,1,2],"plan":["copy","copy"]}', '{"level":4,"done":9,"songs":[0,1,2],"plan":["free","free","free","free","free","free"]}',
        '{"level":4,"done":1,"songs":[0,1,99],"plan":["free","free","free","free","free","free"]}', '{"level":4,"done":1,"songs":[0,1,2],"plan":["opp","free","free","free","free","free"]}']) {
        await b.open('');
        await b.ev(`localStorage.clear(); localStorage.setItem('${K('round')}', ${JSON.stringify(junk)}); localStorage.setItem('${K('level')}', ${JSON.stringify(junk)});`);
        await b.open(`?junk=${Math.random()}#freeze-statues`);
        const ok = await b.until(`${phaseIs('ready')} && document.querySelector('${S} .play-stage').dataset.freezes === '0' && document.querySelector('${S} .size[aria-checked="true"]')?.dataset.n === '4'`, 5000) >= 0;
        b.check(`saved ${junk} starts a fresh round at 4`, ok);
      }
      // the sound switched on from the game's own big button: the music plays (muted here) and stops as before
      await start(b, { level: 5, silent: false });
      await tapSel(b, `${S} .fz-sound-on`);
      b.check('the big sound button turns the sound on, and goes', await b.until(`!document.querySelector('${S} .play-stage').dataset.ask`, 3000) >= 0 &&
        (await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:settings')).sound`)) === true);
      b.check('with the sound on, the music plays and stops', await danceAndFreeze(b) && (await st(b)).kind === 'copy');
      // or the bar's own sound switch: the offer goes too
      await start(b, { level: 4, silent: false });
      await tapSel(b, `${S} .bar .sound`);
      b.check('the bar\'s sound switch also takes the offer of sound away', await b.until(`!document.querySelector('${S} .play-stage').dataset.ask && ${phaseIs('ready')}`, 3000) >= 0);
    },
  },
  'freeze-bar': {
    about: 'Freeze Statues upright: the bar fits the game\'s name and its three levels, in English and Portuguese, on an iPad Air and an iPad mini',
    quick: true,
    async run(b) {
      for (const [width, height] of [[820, 1180], [744, 1133]]) {
        await b.ipad({ width, height });
        for (const lang of ['en', 'pt']) {
          await start(b, { lang });
          const r = await b.ev(`(() => { const s = document.getElementById('game-freeze-statues'), bar = s.querySelector('.bar'), h = s.querySelector('h2'), box = (e) => e.getBoundingClientRect();
            const last = [...bar.querySelectorAll('.btn, .size')].reduce((m, e) => Math.max(m, box(e).right), 0), c = document.createElement('canvas').getContext('2d');
            c.font = getComputedStyle(h).font;
            const spare = Math.floor(h.clientWidth - c.measureText(h.textContent).width);
            return { title: h.textContent, cut: h.scrollWidth > h.clientWidth || spare < 10, spare, over: bar.scrollWidth > bar.clientWidth || last > box(bar).right + 1,
              small: [...bar.querySelectorAll('.game-tools .size')].some((e) => box(e).height < 44) }; })()`);
          b.check(`${width}x${height} in ${lang}: "${r.title}" shows whole, and the levels fit beside it`, !r.cut && !r.over && !r.small, JSON.stringify(r));
          b.check(`${width}x${height} in ${lang}: everything is on the stage`, await inside(b));
        }
      }
    },
  },
};
