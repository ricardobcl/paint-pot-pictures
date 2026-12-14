// Bakery Scales: the tests find the pans, the plate of cookies and the treats from the stage's data (in its own
// pixels) and touch them with a finger, as she would.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'paintpots:v2:game:bakery-scales:';
const ST = `document.querySelector('#game-bakery-scales .play-stage')`;
const WEIGHT = { gold: 1, strawberry: 0.5, cupcake: 2, cake: 4, bigcake: 8 };
const data = (b, k) => b.ev(`${ST}?.dataset.${k}`);
const isPhase = (p) => `${ST}?.dataset.phase === '${p}'`;
let opened = 0;
async function start(b, saved = {}) {
  await b.ipad();
  await b.open('');
  await b.ev(`localStorage.clear(); ${Object.entries(saved).map(([k, v]) => `localStorage.setItem('${KEY}${k}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
  await b.open(`?bs${++opened}#bakery-scales`);
}
// A place the stage names (data-pl, data-pr, data-plate, data-plateL), on the screen, nudged up by dy.
async function place(b, name, dy = 0) {
  const p = await b.ev(`(() => { const s = ${ST}.getBoundingClientRect(), [x, y] = ${ST}.dataset.${name}.split(',').map(Number); return [s.left + x, s.top + y]; })()`);
  return [p[0], p[1] + dy];
}
async function tapAt(b, name, dy = 0) { const [x, y] = await place(b, name, dy); await b.tap(x, y); }
// the beam has stopped where the weights put it
const still = (b) => b.settle(`[${ST}.dataset.tilt, ${ST}.dataset.l, ${ST}.dataset.r]`, 4000);
const tilt = async (b) => +(await data(b, 'tilt'));
const solved = async (b) => +(await data(b, 'solved'));
// Play a guess round's job: tap one treat as the guess, then tap each onto the scale.
async function guessJob(b, wrong) {
  await b.until(isPhase('guess'), 15000);
  const a = await data(b, 'a'), bb = await data(b, 'b'), heavy = WEIGHT[a] > WEIGHT[bb] ? 'a' : 'b';
  const pickIt = wrong ? (heavy === 'a' ? 'b' : 'a') : heavy;
  await tapAt(b, pickIt === 'a' ? 'plateL' : 'plate', -20);
  await b.until(isPhase('weigh'), 3000);
  return { a, b: bb, heavy, pick: pickIt };
}
const INSIDE = `(() => { const s = ${ST}.getBoundingClientRect(), d = ${ST}.dataset;
  return ['pl', 'pr', 'plate', 'plateL'].every((k) => { const [x, y] = d[k].split(',').map(Number); return x > 0 && x < s.width && y > 0 && y < s.height; }); })()`;

export default {
  'bakery-scales': {
    about: 'Bakery Scales at 4: guess the heavier treat, put both on the pans, and the beam tips to the heavier; a wrong guess is just "let\'s see"; four make a round',
    quick: true,
    async run(b) {
      await start(b);
      const j = await guessJob(b, true);
      b.check('the easiest level first: two treats to compare, and a guess', (await data(b, 'kind')) === 'guess' && (await data(b, 'guess')) === j.pick
        && (await b.ev(`document.querySelector('#game-bakery-scales .size[aria-checked="true"]').dataset.n`)) === '4');
      await tapAt(b, 'plateL', -20);
      await b.until(`${ST}.dataset.pa === 'L'`, 3000);
      await still(b);
      b.check('one treat on its pan: the beam leans that way', (await tilt(b)) < -0.05, await data(b, 'tilt'));
      await tapAt(b, 'plate', -20);
      const both = await b.until(`${ST}.dataset.pb === 'R'`, 3000) >= 0;
      await still(b);
      const t = await tilt(b);
      b.check('both on: the beam leans to the heavier one, and stops there', both && (j.heavy === 'a' ? t < -0.05 : t > 0.05), `${j.a} vs ${j.b}: tilt ${t}`);
      b.check('a wrong guess still counts the job: the next one comes', await b.until(`${ST}.dataset.solved === '1' && ${ST}.dataset.task === '1' && ${isPhase('guess')}`, 15000) >= 0);
      // a right guess, the treats dragged on this time
      const k = await guessJob(b, false);
      const [ax, ay] = await place(b, 'plateL', -20), [px, py] = await place(b, 'pl', -30);
      await b.swipe([[ax, ay], [px, py]], 10);
      const [bx, by] = await place(b, 'plate', -20), [qx, qy] = await place(b, 'pr', -30);
      await b.swipe([[bx, by], [qx + 40, qy - 20]], 10);
      b.check('dragged onto the pans, they land there', await b.until(`${ST}.dataset.pa === 'L' && ${ST}.dataset.pb === 'R'`, 3000) >= 0, k.a + ' ' + k.b);
      b.check('a right guess, and on to the third', await b.until(`${ST}.dataset.solved === '2' && ${ST}.dataset.task === '2'`, 15000) >= 0);
      // taking one off again before the other is on
      await guessJob(b, false);
      await tapAt(b, 'plateL', -20);
      await b.until(`${ST}.dataset.pa === 'L'`, 3000);
      await sleep(500);
      await tapAt(b, 'pl', -30);
      b.check('tapping a treat on its pan takes it off again', await b.until(`${ST}.dataset.pa === ''`, 3000) >= 0);
      await sleep(500);
      await tapAt(b, 'plateL', -20);
      await b.until(`${ST}.dataset.pa === 'L'`, 3000);
      await tapAt(b, 'plate', -20);
      await b.until(`${ST}.dataset.solved === '3' && ${isPhase('guess')}`, 15000);
      await guessJob(b, false);
      await tapAt(b, 'plateL', -20);
      await b.until(`${ST}.dataset.pa === 'L'`, 3000);
      await tapAt(b, 'plate', -20);
      b.check('four jobs end the round with the well-done row', await b.until(`${isPhase('done')} && !document.querySelector('#game-bakery-scales .done').hidden`, 15000) >= 0);
      const again = await b.at('#game-bakery-scales .done .btn.primary');
      await b.tap(again.x, again.y);
      b.check('play again: a new round', await b.until(`${isPhase('guess')} && ${ST}.dataset.solved === '0'`, 8000) >= 0);
    },
  },
  'bakery-scales-level': {
    about: 'Bakery Scales at 5 and 6+: level 3 + 2 with five cookies (six tips it, one off levels it), a cupcake with dragged cookies, the cake, and flour by a recipe card',
    quick: true,
    async run(b) {
      const five = [{ kind: 'level', load: ['choc', 'choc', 'choc', 'pink', 'pink'] }, { kind: 'level', load: ['cupcake'] }, { kind: 'level', load: ['choc', 'choc', 'pink'] }, { kind: 'level', load: ['cupcake', 'gold'] }];
      await start(b, { level: 5, round: { level: 5, i: 0, st: {}, facts: [], tasks: five } });
      b.check('5: three and two cookies arrive on the left pan', await b.until(`${isPhase('play')} && ${ST}.dataset.l === '5'`, 15000) >= 0);
      await still(b);
      b.check('and the beam leans left', (await tilt(b)) < -0.1);
      for (let i = 0; i < 2; i++) { await tapAt(b, 'plate', -10); await b.until(`${ST}.dataset.r === '${i + 1}'`, 3000); }
      await still(b);
      b.check('each cookie tapped on moves the beam back a little', (await tilt(b)) < -0.02 && (await tilt(b)) > -0.2, await data(b, 'tilt'));
      // six on (as she left it): too many
      await start(b, { level: 5, round: { level: 5, i: 0, st: { right: 6 }, facts: [], tasks: five } });
      await b.until(`${isPhase('play')} && ${ST}.dataset.r === '6'`, 8000);
      await still(b);
      b.check('six cookies: too many, the beam leans right, and it is not done', (await tilt(b)) > 0.03 && (await data(b, 'phase')) === 'play', await data(b, 'tilt'));
      await tapAt(b, 'pr', -25);
      b.check('one off: five weigh the same as three and two, and the beam is level', await b.until(`${ST}.dataset.r === '5' && ${isPhase('win')}`, 4000) >= 0
        && await b.until(`${ST}.dataset.even === '1'`, 4000) >= 0 && Math.abs(await tilt(b)) < 0.002);
      b.check('then the cupcake', await b.until(`${ST}.dataset.task === '1' && ${isPhase('play')} && ${ST}.dataset.l === '2'`, 20000) >= 0);
      for (let i = 0; i < 2; i++) {
        const [x, y] = await place(b, 'plate', -10), [px, py] = await place(b, 'pl', -40);
        await b.swipe([[x, y], [(x + px) / 2, py - 60], [px, py]], 8);   // dropped over the wrong pan: a near miss still goes on hers
        await sleep(150);
      }
      b.check('two cookies dragged over the balance level a cupcake', await b.until(`${ST}.dataset.r === '2' && ${isPhase('win')}`, 4000) >= 0);
      b.check('and the cupcake card is pinned up', await b.until(`JSON.parse(localStorage.getItem('${KEY}round')).facts.includes('cupcake')`, 3000) >= 0);
      await b.reload();
      b.check('the level is kept after a reload, at the third job', await b.until(`${ST}?.dataset.task === '2'`, 15000) >= 0
        && (await b.ev(`document.querySelector('#game-bakery-scales .size[aria-checked="true"]').dataset.n`)) === '5');
      // 6+: the cake, then flour by the card
      await start(b, { level: 6, round: { level: 6, i: 0, st: {}, facts: [], tasks: [{ kind: 'level', load: ['cake'] }, { kind: 'flour', what: 'flour', n: 3 },
        { kind: 'level', load: ['cake', 'choc'] }, { kind: 'flour', what: 'sugar', n: 2 }] } });
      await b.until(`${isPhase('play')} && ${ST}.dataset.l === '4'`, 15000);
      for (let i = 0; i < 4; i++) { await tapAt(b, 'plate', -10); await sleep(150); }
      b.check('6+: a cake weighs four cookies', await b.until(isPhase('win'), 4000) >= 0);
      b.check('the flour job: a recipe card, nothing poured yet', await b.until(`${ST}.dataset.task === '1' && ${isPhase('weights')}`, 20000) >= 0
        && (await b.ev(`JSON.parse(localStorage.getItem('${KEY}round')).facts.join()`)) === 'cake');
      await tapAt(b, 'plateL', -20);
      await sleep(400);
      b.check('the sack waits until the cookies are on', (await data(b, 'heap')) === '0');
      for (let i = 0; i < 3; i++) { await tapAt(b, 'plate', -10); await b.until(`${ST}.dataset.r === '${i + 1}'`, 3000); }
      b.check('three cookies, like the card: time to pour', await b.until(isPhase('pour'), 3000) >= 0);
      await tapAt(b, 'plate', -10);
      await sleep(600);
      b.check('while pouring, the cookies stay as they are', (await data(b, 'r')) === '3');
      for (let i = 0; i < 3; i++) {
        await tapAt(b, 'plateL', -20);
        await b.until(`${ST}.dataset.heap === '${i + 1}'`, 3000);
        if (i < 2) { await still(b); b.check(`${i + 1} scoop${i ? 's' : ''}: not yet, still leaning right`, (await tilt(b)) > 0.02 && (await data(b, 'phase')) === 'pour'); }
      }
      b.check('three scoops: level, and the flour is weighed', await b.until(isPhase('win'), 4000) >= 0);
      // too much sugar (as she left it): one scoop back levels it
      await start(b, { level: 6, round: { level: 6, i: 3, st: { right: 2, pour: true, heap: 3 }, facts: ['cake'], tasks: [{ kind: 'level', load: ['cake'] }, { kind: 'flour', what: 'flour', n: 3 },
        { kind: 'level', load: ['cake', 'choc'] }, { kind: 'flour', what: 'sugar', n: 2 }] } });
      await b.until(`${isPhase('pour')} && ${ST}.dataset.heap === '3'`, 8000);
      await still(b);
      b.check('too much sugar: the beam leans left', (await tilt(b)) < -0.02);
      await tapAt(b, 'pl', -15);
      b.check('one scoop back: level, and the round ends', await b.until(`${ST}.dataset.heap === '2'`, 3000) >= 0
        && await b.until(`${isPhase('done')} && !document.querySelector('#game-bakery-scales .done').hidden`, 15000) >= 0);
    },
  },
  'bakery-scales-robust': {
    about: 'Bakery Scales: leaving and coming back, a reload, turning the iPad mid-job, a lost finger, and junk in its storage',
    quick: true,
    async run(b) {
      await start(b, { level: 5, round: { level: 5, i: 0, st: {}, facts: [], tasks: [{ kind: 'level', load: ['choc', 'choc', 'pink', 'pink'] }, { kind: 'level', load: ['cupcake'] },
        { kind: 'level', load: ['choc', 'choc', 'pink'] }, { kind: 'level', load: ['cupcake', 'gold'] }] } });
      await b.until(`${isPhase('play')} && ${ST}.dataset.l === '4'`, 15000);
      for (let i = 0; i < 3; i++) { await tapAt(b, 'plate', -10); await sleep(150); }
      await b.until(`${ST}.dataset.r === '3'`, 3000);
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      await b.ev(`location.hash = 'bakery-scales'`);
      b.check('coming back: the same job, her three cookies still on the pan, no arrival again', await b.until(`${isPhase('play')} && ${ST}.dataset.r === '3' && ${ST}.dataset.l === '4'`, 3000) >= 0);
      await b.reload();
      b.check('after a reload: the same', await b.until(`${isPhase('play')} && ${ST}.dataset.r === '3' && ${ST}.dataset.l === '4'`, 8000) >= 0);
      await b.rotate();
      await b.frames(3);
      await still(b);
      b.check('turned sideways, the pans and plates are inside the play area', await b.ev(INSIDE));
      // a finger whose lift never comes, on the plate; then a new finger still works
      const [x, y] = await place(b, 'plate', -10);
      await b.ev(`__pe('pointerdown', 77, ${x}, ${y}, true, ${ST})`);
      await sleep(100);
      await tapAt(b, 'plate', -10);
      b.check('a lost finger is let go, and the next tap puts the fourth cookie on: level', await b.until(`${ST}.dataset.r === '4' && ${isPhase('win')}`, 4000) >= 0, `r ${await data(b, 'r')}`);
      await b.rotate();
      await b.frames(3);
      b.check('turned back upright, everything is inside', await b.ev(INSIDE));
      // a treat lifted and the page hidden: it goes back on its pan
      await start(b, { level: 4, round: { level: 4, i: 0, st: { guess: 'a', pa: 'L', pb: null }, facts: [], tasks: [{ kind: 'guess', a: 'cake', b: 'gold' }, { kind: 'guess', a: 'gold', b: 'cupcake' },
        { kind: 'guess', a: 'strawberry', b: 'cupcake' }, { kind: 'guess', a: 'bigcake', b: 'cake' }] } });
      b.check('a guess saved with the cake on its pan comes back that way', await b.until(`${isPhase('weigh')} && ${ST}.dataset.pa === 'L'`, 8000) >= 0);
      const [px, py] = await place(b, 'pl', -30);
      await b.fingers('touchStart', [[px, py]]);
      await b.fingers('touchMove', [[px - 60, py + 40]]);
      await b.ev(`document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'))`);
      await b.fingers('touchEnd').catch(() => {});
      b.check('the page put away mid-drag: the cake is back on its pan', await b.until(`${ST}.dataset.pa === 'L'`, 3000) >= 0);
      // junk
      const JUNK = ['{oops', 'null', '42', '"text"', 'true', '{}', '[]', '[null]', '{"level":4,"tasks":[],"i":0}', '{"level":5,"i":1,"tasks":[1,2,3,4]}',
        '{"level":4,"i":0,"tasks":[{"kind":"guess","a":"cake","b":"cake"},{},{},{}]}', '{"level":6,"i":0,"st":{"right":99},"tasks":[{"kind":"flour","what":"flour","n":3},{"kind":"flour","what":"flour","n":3},{"kind":"flour","what":"flour","n":3},{"kind":"flour","what":"flour","n":3}]}'];
      const bad = [];
      for (const [i, v] of JUNK.entries()) {
        await b.ev(`localStorage.clear(); localStorage.setItem('${KEY}round', ${JSON.stringify(v)}); localStorage.setItem('${KEY}level', ${JSON.stringify(v)})`);
        await b.open(`?junk=${i}#bakery-scales`);
        const ok = await b.until(`${isPhase('guess')} && ${ST}.dataset.solved === '0'`, 10000) >= 0;
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v} ${errs[0] || ''}`);
      }
      b.check(`junk in its storage (${JUNK.length} kinds) starts a fresh round`, !bad.length, bad.join('  '));
    },
  },
};
