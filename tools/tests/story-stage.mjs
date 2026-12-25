// Story Stage (games/story-stage.js): pictures made with a scene, the princess and stickers as puppets; the show; the
// three levels, the puzzle and the kept stories; and turning, leaving, lost touches, junk in storage and the microphone
// (a made-up one, one she says no to, and none at all).
const SCREEN = `document.getElementById('game-story-stage')`;
const Q = (sel) => `#game-story-stage ${sel}`;
const data = (b, k) => b.ev(`${SCREEN}.dataset.${k}`);
const panels = async (b) => (await data(b, 'panels')).split(',').map((p) => { const [scene, n, v] = p.split(':'); return { scene, n: +n, v: !!v }; });
const KEY = (k) => `paintpots:v2:game:story-stage:${k}`;
const OPEN = `!!${SCREEN} && !${SCREEN}.hidden && document.querySelectorAll('${Q('.ss-pick')}').length === 6 && document.querySelector('${Q('.ss-panel')}').getBoundingClientRect().width > 100`;
// Made-up microphones, by address: ?fakemic gives a silent made-up stream to record; ?norec has no recorder at all.
const MIC = `if (/[?&]norec/.test(location.search)) { window.MediaRecorder = undefined; }
  else if (/[?&]fakemic/.test(location.search)) navigator.mediaDevices.getUserMedia = async () => { const a = new AudioContext(), o = a.createOscillator(), d = a.createMediaStreamDestination(); o.connect(d); o.start(); return d.stream; };`;

async function press(b, sel, i = 0) {
  // a sticker far along the tray is scrolled to first, as a finger would
  if (await b.ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(Q(sel))})[${i}]; if (!e || !e.closest('.ss-tray')) return false; e.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }); return true; })()`)) await b.frames(2);
  const p = await b.at(Q(sel), i);
  if (!p) throw new Error(`nothing to press: ${sel}`);
  await (b.view.mobile ? b.tap(p.x, p.y) : b.click(p.x, p.y));
  return p;
}
const count = async (b) => (await panels(b))[+(await data(b, 'panel'))].n;
const pupAt = (b, i) => b.at('.ss-pup', i);
// Pull a puppet up out of the tray and drop it at (x, y), by finger or by mouse.
async function pull(b, id, x, y) {
  await b.ev(`document.querySelector('${Q(`.ss-item[data-id="${id}"]`)}').scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })`);
  await b.frames(2);
  const t = await b.at(Q(`.ss-item[data-id="${id}"]`));
  const path = [[t.x, t.y], [t.x, t.y - 20], [t.x, t.y - 40], [(t.x + x) / 2, (t.y + y) / 2], [x, y]];
  if (b.view.mobile) { await b.swipe(path, 3); return; }
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: t.x, y: t.y, button: 'left', buttons: 1, clickCount: 1 });
  for (const [px, py] of path.slice(1)) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: px, y: py, button: 'left', buttons: 1 });
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
}
const move = (b, from, to) => (b.view.mobile ? b.swipe([[from.x, from.y], [to.x, to.y]], 6) : b.drag(from.x, from.y, to.x, to.y, 6));
// A picture: a scene, then the princess and the stickers named, tapped from the tray.
async function makePanel(b, scene, ids) {
  await b.until(`!document.querySelector('${Q('.ss-picker')}').hidden`, 3000);
  await press(b, `.ss-pick[data-scene="${scene}"]`);
  for (const id of ids) await press(b, `.ss-item[data-id="${id}"]`);
}
const showDone = (b, ms = 30000) => b.until(`${SCREEN}.dataset.show === '' && !!document.querySelector('${Q('.done:not([hidden])')}')`, ms);
// How many stickers in her book came from Story Stage.
const earned = (b) => b.ev(`(() => { try { return (JSON.parse(localStorage.getItem('paintpots:v2:sticker-book')) || []).filter((x) => x.from === 'story-stage').length; } catch (e) { return -1; } })()`);
// The show played to the end, and its done row: the stickers from Story Stage then.
async function playToEnd(b, start = '.ss-big.play') {
  await press(b, start);
  await b.until(`${SCREEN}.dataset.show !== ''`, 6000);
  return (await showDone(b)) >= 0 ? earned(b) : -1;
}
// The puzzle put in order, card by card: the stickers from Story Stage then.
async function solvePuzzle(b) {
  await b.until(`${SCREEN}.dataset.puzzle === 'on' && document.querySelectorAll('${Q('.ss-card')}').length >= 3`, 4000);
  await b.settle(`[...document.querySelectorAll('${Q('.ss-card')}')].map((e) => e.getBoundingClientRect().left)`);
  const n = await b.ev(`document.querySelectorAll('${Q('.ss-card')}').length`);
  for (let i = 0; i < n; i++) {
    const c = await b.ev(`(() => { const r = document.querySelector('${Q(`.ss-card[data-i="${i}"]`)}').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await move(b, c, await b.at(Q('.ss-slot'), i));
    await b.settle(`document.querySelector('${Q(`.ss-card[data-i="${i}"]`)}').getBoundingClientRect().top`);
  }
  return (await b.until(`${SCREEN}.dataset.puzzle === 'done' && !!document.querySelector('${Q('.done:not([hidden])')}')`, 6000)) >= 0 ? earned(b) : -1;
}

export default {
  'story-stage': {
    about: 'One picture: a scene, the princess (only once) and stickers tapped and pulled up from the tray, moved, made bigger and turned, one put back in the tray; the show plays to the end; the picture is kept after a reload',
    quick: true,
    async run(b) {
      await b.open('');
      const tile = await b.at('#go-story-stage');
      b.check('the games screen has a Story Stage tile', !!tile);
      await b.click(tile.x, tile.y);
      b.check('it opens on one empty picture, with the scenes to pick from', await b.until(`${OPEN} && !document.querySelector('${Q('.ss-picker')}').hidden && ${SCREEN}.dataset.level === '4'`, 8000) >= 0);
      await makePanel(b, 'castle', ['princess', 'princess', 'bunny']);
      let p = (await panels(b))[0];
      b.check('a tap picks the scene; the princess comes once, and a sticker joins her', p.scene === 'castle' && p.n === 2, JSON.stringify(p));
      const box = await b.at(Q('.ss-panel'));
      const to = { x: box.x - box.w * 0.3, y: box.y + box.h * 0.1 };
      await pull(b, 'kitten', to.x, to.y);
      const k = await pupAt(b, 2);
      b.check('a sticker pulled up out of the tray lands where it is dropped', (await count(b)) === 3 && !!k && Math.hypot(k.x - to.x, k.y - to.y) < 4, k ? `${Math.round(k.x - to.x)},${Math.round(k.y - to.y)} off` : 'none');
      // the kitten, moved across like a puppet, then made bigger and turned round
      await b.ev(`[...document.querySelectorAll('${Q('.ss-pup')}')].at(-1).id = 'kit-pup'`);
      const dest = { x: box.x + box.w * 0.3, y: box.y };
      await move(b, k, dest);
      await b.settle(`document.getElementById('kit-pup').getBoundingClientRect().left`);
      const k1 = await b.at('#kit-pup');
      b.check('a puppet dragged across the picture follows the finger', Math.abs(k1.x - dest.x) < 6 && Math.abs(k1.y - dest.y) < 6, `${Math.round(k1.x - dest.x)},${Math.round(k1.y - dest.y)} off`);
      await b.click(k1.x, k1.y);
      await b.until(`!document.querySelector('${Q('.ss-tools')}').hidden`, 2000);
      await press(b, '.ss-tools [data-act="bigger"]');
      await press(b, '.ss-tools [data-act="flip"]');
      await b.settle(`document.getElementById('kit-pup').getBoundingClientRect().height`);
      const k2 = await b.at('#kit-pup'), flipped = await b.ev(`document.getElementById('kit-pup').style.transform.includes('scaleX(-1)')`);
      b.check('the tools make a puppet bigger and turn it round', k2.h > k1.h * 1.15 && flipped, `${Math.round(k1.h)} -> ${Math.round(k2.h)} px, turned ${flipped}`);
      // the kitten, dragged back down into the tray, comes off the picture
      const kk = await b.at('#kit-pup'), stageBottom = await b.ev(`document.querySelector('${Q('.play-stage')}').getBoundingClientRect().bottom`);
      await move(b, kk, { x: kk.x, y: stageBottom + 30 });
      b.check('a puppet dragged back to the tray comes off', (await count(b)) === 2);
      await press(b, '.ss-big.play');
      const started = await b.until(`${SCREEN}.dataset.show === 'open'`, 6000) >= 0;
      b.check('the show opens its curtains and plays to the end', started && await showDone(b) >= 0);
      const before = await data(b, 'panels');
      await b.reload();
      b.check('the picture is kept after a reload', await b.until(`${OPEN} && ${SCREEN}.dataset.panels === ${JSON.stringify(before)}`, 8000) >= 0, before);
    },
  },
  'story-stage-levels': {
    about: 'Level 5 makes first, then, end; level 6 starts a new story with problem and solution pictures, and its puzzle is won by putting the pictures in order (a wrong one goes back); my stories keeps both and opens the old one',
    quick: true,
    async run(b) {
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('level')}', '5')`);
      await b.open('?five#story-stage');
      await b.until(`${OPEN} && document.querySelectorAll('${Q('.ss-thumb')}').length === 3`, 8000);
      await makePanel(b, 'meadow', ['princess']);
      await press(b, '.ss-thumb[data-i="1"]');
      await makePanel(b, 'sea', ['princess', 'fish']);
      await press(b, '.ss-thumb[data-i="2"]');
      await makePanel(b, 'castle', ['princess', 'heart']);
      const five = await data(b, 'panels');
      b.check('level 5 has three pictures: first, then, the end', five === 'meadow:1,sea:2,castle:2', five);
      const stages = new Set();
      await press(b, '.ss-big.play');
      for (const t0 = Date.now(); Date.now() - t0 < 45000 && !stages.has('end');) { stages.add(await data(b, 'show')); await new Promise((r) => setTimeout(r, 50)); }
      b.check('the show plays all three pictures, then the end', stages.has('open') && stages.has('end') && await showDone(b) >= 0, [...stages].join(' '));
      // level 6: a new story; the level 5 one is kept
      await press(b, '.game-tools .size[data-n="6"]');
      const six = await b.until(`${SCREEN}.dataset.level === '6' && ${SCREEN}.dataset.panels === '-:0,-:0,-:0' && !document.querySelector('${Q('.ss-badge')}').hidden`, 4000) >= 0;
      await makePanel(b, 'snow', ['princess', 'snowman']);
      b.check('level 6 starts a new story, with the start, problem and solution pictures, and keeps the old one', six && (await data(b, 'stories')) === '2');
      // the puzzle: a card in the wrong place goes back; in the right places they stay
      await press(b, '.ss-big.pz');
      await b.until(`${SCREEN}.dataset.puzzle === 'on' && document.querySelectorAll('${Q('.ss-card')}').length >= 3`, 4000);
      await b.settle(`[...document.querySelectorAll('${Q('.ss-card')}')].map((e) => e.getBoundingClientRect().left)`);
      const n = await b.ev(`document.querySelectorAll('${Q('.ss-card')}').length`);
      const card = (i) => b.ev(`(() => { const e = document.querySelector('${Q(`.ss-card[data-i="${i}"]`)}'), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      const slot = (i) => b.at(Q('.ss-slot'), i);
      let c = await card(1), s0 = await slot(0);
      await move(b, c, s0);
      await b.settle(`document.querySelector('${Q('.ss-card[data-i="1"]')}').getBoundingClientRect().top`);
      const back = !(await b.ev(`document.querySelector('${Q('.ss-card[data-i="1"]')}').classList.contains('in')`));
      for (let i = 0; i < n; i++) { c = await card(i); await move(b, c, await slot(i)); await b.settle(`document.querySelector('${Q(`.ss-card[data-i="${i}"]`)}').getBoundingClientRect().top`); }
      const won = await b.until(`${SCREEN}.dataset.puzzle === 'done' && !!document.querySelector('${Q('.done:not([hidden])')}')`, 6000) >= 0;
      b.check(`the ${n} mixed-up pictures go back in order (a wrong place sends one back) and the puzzle is won`, back && won, `back ${back}, won ${won}`);
      await press(b, '.done:not([hidden]) .btn', 1);
      b.check('"my story" goes back to the story', await b.until(`${SCREEN}.dataset.puzzle === '' && !document.querySelector('${Q('.ss-pz')}')`, 3000) >= 0);
      // my stories: both are there; the old one opens at its own level
      await press(b, '.game-tools .btn.icon');
      await b.until(`document.querySelectorAll('${Q('.ss-story')}').length === 3`, 3000);
      const cards = await b.ev(`document.querySelectorAll('${Q('.ss-story:not(.add)')}').length`);
      await press(b, '.ss-story:not(.add):not(.cur)');
      const old = await b.until(`${SCREEN}.dataset.level === '5' && ${SCREEN}.dataset.panels === ${JSON.stringify(five)} && !document.querySelector('${Q('.ss-gallery')}')`, 3000) >= 0;
      b.check('my stories shows both, and opens the old one as it was', cards === 2 && old, `${cards} stories`);
    },
  },
  'story-stage-stickers': {
    about: 'Story Stage earns a sticker for each new show or puzzle she finishes: the same show again (even after a reload) and a puzzle done before celebrate without one',
    quick: true,
    async run(b) {
      await b.open('');
      await b.ev(`localStorage.clear()`);
      await b.open('?stickers#story-stage');
      await b.until(OPEN, 8000);
      await makePanel(b, 'castle', ['princess']);
      const first = await playToEnd(b);
      const again = await playToEnd(b, '.done:not([hidden]) .btn.primary');
      await b.reload();
      await b.until(OPEN, 8000);
      const reloaded = await playToEnd(b);
      // a tap on the picture puts the done row away, and the tray is back: a bunny joins the princess
      const box = await b.at(Q('.ss-panel'));
      await b.click(box.x - box.w * 0.42, box.y - box.h * 0.4);
      await b.until(`!document.querySelector('${Q('.ss-tray')}').hidden`, 2000);
      await press(b, '.ss-item[data-id="bunny"]');
      const changed = await playToEnd(b);
      b.check('a show earns a sticker; "Again", or the same show after a reload, earns none; once the story changes, its show earns one',
        first === 1 && again === 1 && reloaded === 1 && changed === 2, `${first}, again ${again}, reloaded ${reloaded}, changed ${changed}`);
      // the puzzles at 6+: every one done before earns nothing; then, with none done, a new one earns one
      const all = ['flower', 'snowman', 'chick', 'icecream', 'day'].flatMap((q) => [`${q}:3`, `${q}:4`]);
      await b.ev(`localStorage.setItem('${KEY('ordered')}', ${JSON.stringify(JSON.stringify(all))})`);
      await press(b, '.game-tools .size[data-n="6"]');
      await b.until(`${SCREEN}.dataset.level === '6'`, 4000);
      await press(b, '.ss-big.pz');
      const known = await solvePuzzle(b);
      await b.ev(`localStorage.removeItem('${KEY('ordered')}')`);
      await press(b, '.done:not([hidden]) .btn.primary');
      const fresh = await solvePuzzle(b);
      b.check('a puzzle she has put in order before earns nothing; a new one earns one', known === 2 && fresh === 3, `done before ${known}, new ${fresh}`);
    },
  },
  'story-stage-robust': {
    about: 'Story Stage on an iPad: turned mid-story the puppets keep their places and it all fits; left mid-show it comes back still; a lost touch never sticks; junk in storage still plays; a made-up microphone records a voice that is kept; saying no leaves it, and having no microphone hides it',
    quick: true,
    async run(b) {
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: MIC });
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('${KEY('level')}', '5')`);
      await b.open('?fakemic#story-stage');
      await b.until(OPEN, 8000);
      await makePanel(b, 'bedroom', ['princess', 'teddy', 'ball']);
      const places = `(() => { const s = document.querySelector('${Q('.ss-panel')}').getBoundingClientRect(); return [...document.querySelectorAll('${Q('.ss-pup')}')].map((e) => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - s.left) / s.width, (r.top + r.height / 2 - s.top) / s.height]; }); })()`;
      const fits = () => b.ev(`(() => { const st = document.querySelector('${Q('.play-stage')}').getBoundingClientRect();
        return [...document.querySelectorAll('${Q('.ss-panel')}, ${Q('.ss-thumb')}, ${Q('.ss-big:not([hidden])')}')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= st.left - 1 && r.right <= st.right + 1 && r.top >= st.top - 1 && r.bottom <= st.bottom + 1; })
          && document.documentElement.scrollWidth <= innerWidth; })()`);
      const p0 = await b.settle(places), f0 = await fits();
      await b.rotate();
      await b.frames(4);
      const p1 = await b.settle(places), f1 = await fits();
      const same = p0.length === 3 && p1.length === 3 && p0.every((q, i) => Math.abs(q[0] - p1[i][0]) < 0.01 && Math.abs(q[1] - p1[i][1]) < 0.01);
      b.check('turned mid-story, the puppets keep their places on the picture and everything fits, both ways', same && f0 && f1, `fits ${f0} then ${f1}; ${JSON.stringify(p1.map((q) => q.map((v) => +v.toFixed(3))))}`);
      // left in the middle of the show: back, it is still, and plays again
      await press(b, '.ss-big.play');
      await b.until(`${SCREEN}.dataset.show === 'open'`, 6000);
      await b.ev(`location.hash = ''`);
      await b.until(`!document.getElementById('hub-screen').hidden`, 3000);
      await b.ev(`location.hash = 'story-stage'`);
      const still = await b.until(`${OPEN} && ${SCREEN}.dataset.show === '' && !document.querySelector('${Q('.ss-over')}')`, 4000) >= 0;
      await press(b, '.ss-big.play');
      const again = await b.until(`${SCREEN}.dataset.show !== ''`, 4000) >= 0;
      await press(b, '.ss-x');
      b.check('left in the middle of the show, it comes back still, and the show plays again', still && again);
      // a finger that never lifted from a puppet: taps and drags still work
      const pu = await pupAt(b, 1);
      await b.ev(`__pe('pointerdown', 4242, ${pu.x}, ${pu.y}, true, document.querySelector('${Q('.ss-panel')}'))`);
      await press(b, '.ss-item[data-id="star"]');
      const n1 = await count(b);
      const all = `[...document.querySelectorAll('${Q('.ss-pup')}')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })`;
      const at0 = await b.ev(all), q = { x: at0[0][0], y: at0[0][1] };
      await b.swipe([[q.x, q.y], [q.x + 40, q.y - 30]], 6);
      await b.settle(all);
      const at1 = await b.ev(all), moved = at1.some((p) => at0.some((o) => Math.hypot(p[0] - o[0] - 40, p[1] - o[1] + 30) < 4));
      b.check('after a lost touch on a puppet, the tray still adds one and a puppet still follows a finger', n1 === 4 && moved, `${n1} puppets, moved ${moved}`);
      // the microphone: asked nicely first, then a voice is recorded, kept, and still there after a reload
      await press(b, '.ss-big.mic');
      const asked = await b.until(`!document.querySelector('${Q('.ss-ask')}').hidden`, 2000) >= 0;
      await press(b, '.ss-ask .ok');
      const recording = await b.until(`document.querySelector('${Q('.ss-big.mic')}').classList.contains('rec')`, 4000) >= 0;
      await new Promise((r) => setTimeout(r, 700));
      if (recording) await press(b, '.ss-big.mic');
      const kept = await b.until(`${SCREEN}.dataset.panels.split(',')[0].endsWith(':v') && !document.querySelector('${Q('.ss-big.voice')}').hidden`, 4000) >= 0;
      await b.reload();
      await b.until(OPEN, 8000);
      const stored = await b.ev(`new Promise((res) => { const r = indexedDB.open('paintpots-story-stage'); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('voices')) { db.close(); res(-3); return; } const g = db.transaction('voices').objectStore('voices').getAll(); g.onsuccess = () => { db.close(); res(g.result.filter((x) => x instanceof Blob && x.size > 0).length); }; g.onerror = () => res(-1); }; r.onerror = () => res(-2); })`);
      const flag = (await panels(b))[0].v;
      b.check('the microphone asks first, records her voice for the picture, and keeps it on the iPad', asked && recording && kept && flag && stored >= 1, `asked ${asked}, recording ${recording}, kept ${kept}, after a reload ${flag} with ${stored} in IndexedDB`);
      // she says no: nothing is recorded, and the microphone stays for another time
      await press(b, '.ss-big.mic');
      await b.until(`!document.querySelector('${Q('.ss-ask')}').hidden`, 2000);
      await press(b, '.ss-ask .nope');
      b.check('when she says no, the question goes away, nothing is recorded and the microphone stays', await b.until(`document.querySelector('${Q('.ss-ask')}').hidden`, 2000) >= 0 && await b.ev(`(() => { const m = document.querySelector('${Q('.ss-big.mic')}'); return !m.hidden && !m.classList.contains('rec'); })()`));
      await b.open('?norec#story-stage');
      await b.until(OPEN, 8000);
      b.check('with no recorder at all there is no microphone, and the story still plays', await b.ev(`document.querySelector('${Q('.ss-big.mic')}').hidden`) && (await panels(b))[0].n === 4);
      // junk in every key
      const junk = ['{oops', 'null', '42', '"x"', '[]', '{}', '[null]', '[{"id":"a b","lvl":9},{"id":"ok","lvl":5,"panels":[{"scene":"nowhere","items":[{"k":"s","id":"dragon","x":1,"y":1},{"k":"p","x":"a"}]},null]}]'];
      const bad = [];
      for (const v of junk) {
        await b.ev(`localStorage.clear(); ['level', 'stories', 'current', 'panel', 'lastSeq', 'pzN'].forEach((k) => localStorage.setItem('${KEY('')}' + k, ${JSON.stringify(v)}))`);
        await b.open(`?junk=${encodeURIComponent(v)}#story-stage`);
        let ok = await b.until(OPEN, 8000) >= 0;
        if (ok) {
          if (await b.ev(`!document.querySelector('${Q('.ss-picker')}').hidden`)) await press(b, '.ss-pick');
          await press(b, '.ss-item[data-id="princess"]');
          ok = (await count(b)) >= 1;
        }
        const errs = b.takeErrors();
        if (!ok || errs.length) bad.push(`${v}: ${errs[0] || 'did not play'}`);
      }
      b.check(`Story Stage plays with ${junk.length} kinds of junk in its storage`, !bad.length, bad.join('; '));
    },
  },
  'story-stage-many': {
    about: 'With as many stories as it keeps, the last one opens and goes to the front, tapping a level loses none, and only a new story with something in it takes the place of the one not opened for the longest',
    quick: true,
    async run(b) {
      const list = Array.from({ length: 24 }, (_, i) => ({ id: `s${i + 1}`, lvl: 4, panels: [{ scene: ['meadow', 'sea'][i % 2], items: [{ k: 'p', id: 'princess', x: 30 + i, y: 46, s: 1, f: false }], v: 0 }] }));
      const ids = () => b.ev(`JSON.parse(localStorage.getItem('${KEY('stories')}')).map((s) => (/^s\\d+$/.test(s.id) ? s.id : s.panels.some((p) => p.scene) ? 'new' : 'empty')).join(' ')`);
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear(); ${Object.entries({ level: 4, current: 's1', stories: list }).map(([k, v]) => `localStorage.setItem('${KEY(k)}', ${JSON.stringify(JSON.stringify(v))});`).join(' ')}`);
      await b.open('?many#story-stage');
      await b.until(OPEN, 8000);
      await b.ev(`document.querySelector('${Q('.game-tools .btn.icon')}').click()`);
      await b.until(`document.querySelectorAll('${Q('.ss-story:not(.add)')}').length === 24`, 3000);
      await b.ev(`[...document.querySelectorAll('${Q('.ss-story')}')].at(-1).scrollIntoView({ behavior: 'instant' })`);
      await b.frames(2);
      await press(b, '.ss-story:not(.add)', 23);
      await b.until(`!document.querySelector('${Q('.ss-gallery')}')`, 2000);
      await press(b, '.ss-item[data-id="bunny"]');
      await press(b, '.game-tools .size[data-n="5"]');
      await b.until(`${SCREEN}.dataset.level === '5' && ${SCREEN}.dataset.panels === '-:0,-:0,-:0'`, 3000);
      const five = await ids(), front = `s24 ${list.slice(0, 23).map((s) => s.id).join(' ')}`;
      b.check('a tap on another level loses none of 24 stories, the one just open in front', five === `empty ${front}`, five);
      await b.reload();
      await b.until(OPEN, 8000);
      await b.ev(`dispatchEvent(new Event('pagehide')); dispatchEvent(new Event('pageshow'))`);
      const kept = await ids();
      await makePanel(b, 'castle', ['princess']);
      await b.ev(`dispatchEvent(new Event('pagehide')); dispatchEvent(new Event('pageshow'))`);
      const made = await ids();
      b.check('a new story with something in it takes the place of the one not opened for the longest', kept === five && made === `new ${front.replace(' s23', '')}`, `${kept}; then ${made}`);
    },
  },
  'story-stage-voice': {
    about: 'Her recording: a database that fails once is opened again, and one that fails for a visit loses no recording; it plays through the app\'s own sound, in the show too, and as a file if it can\'t; saying no leaves the microphone to ask again',
    quick: true,
    async run(b) {
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `${MIC}
        window.__fails = /[?&]lost/.test(location.search) ? 1e9 : /[?&]once/.test(location.search) ? 1 : 0;
        { const tx = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { if (window.__fails-- > 0) throw new DOMException('Connection to Indexed Database server lost', 'UnknownError'); return tx.apply(this, a); }; }
        window.__played = [];
        { const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.duration > 0.4 && !this.loop) window.__played.push('sound'); return st.apply(this, a); }; }
        HTMLMediaElement.prototype.play = function () { window.__played.push('file'); return new Promise((_, no) => setTimeout(() => no(new DOMException('no tap', 'NotAllowedError')), 200)); };` });
      const MICS = `!document.querySelector('${Q('.ss-big.mic')}').hidden`, LISTEN = `!document.querySelector('${Q('.ss-big.voice')}').hidden`, ASK = `!document.querySelector('${Q('.ss-ask')}').hidden`;
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear(); localStorage.setItem('${KEY('level')}', '4')`);
      await b.open('?fakemic&once#story-stage');
      await b.until(OPEN, 8000);
      await makePanel(b, 'castle', ['princess']);
      await press(b, '.ss-big.mic');
      await b.until(ASK, 2000);
      await press(b, '.ss-ask .ok');
      await b.until(`document.querySelector('${Q('.ss-big.mic')}').classList.contains('rec')`, 4000);
      await sleep(900);
      await press(b, '.ss-big.mic');
      await b.until(LISTEN, 5000);
      await b.open('?fakemic&lost#story-stage');
      await b.until(OPEN, 8000);
      await sleep(600);
      const lost = await data(b, 'panels');
      await b.open('?fakemic#story-stage');
      await b.until(OPEN, 8000);
      await sleep(600);
      const back = await data(b, 'panels');
      b.check('a recording is kept through a database that fails once as it is saved, and one that fails for a whole visit', lost === 'castle:1:v' && back === lost && await b.ev(LISTEN), `${lost}, then ${back}`);
      await press(b, '.sound');
      await press(b, '.ss-big.voice');
      await b.until(`window.__played.length > 0`, 3000);
      const tapped = await b.ev(`window.__played.join()`);
      await sleep(1300);
      await b.ev(`window.__played = []`);
      await press(b, '.ss-big.play');
      await b.until(`window.__played.length > 0`, 6000);
      const shown = await b.ev(`window.__played.join()`);
      const ends = await showDone(b, 9000) >= 0;
      b.check('her voice plays through the app\'s own sound, from its button and in the show, which goes on when it ends', tapped === 'sound' && shown === 'sound' && ends, `button ${tapped}, show ${shown}, show ended ${ends}`);
      await b.ev(`window.__played = []; BaseAudioContext.prototype.decodeAudioData = () => Promise.reject(new Error('no'))`);
      await press(b, '.done:not([hidden]) .btn.primary');
      await b.until(`window.__played.length > 0`, 6000);
      b.check('when it can\'t be read that way it plays as a file, and the show ends even if that is refused', await b.ev(`window.__played.join()`) === 'file' && await showDone(b, 15000) >= 0, await b.ev(`window.__played.join()`));
      await b.reload();   // she hasn't been asked this visit
      await b.until(OPEN, 8000);
      await press(b, '.ss-big.mic');
      await b.until(ASK, 2000);
      await press(b, '.ss-ask .nope');
      const stays = await b.until(`!(${ASK}) && ${MICS}`, 2000) >= 0;
      if (stays) await press(b, '.ss-big.mic');
      b.check('after a no, the microphone stays, and asks again', stays && await b.until(ASK, 2000) >= 0);
    },
  },
};
