// The painting board and its shelf: a hand resting on the sheet, taps that slide, the pots, Next, and the app's own copy.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const page = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'index.html'), 'utf8');
const P = JSON.parse(page.match(/\/\*PICS\*\/([\s\S]*?)\/\*END\*\//)[1]);
const cv = `document.getElementById('cv')`;
const ready = `document.getElementById('loading').hidden && document.querySelectorAll('#pots .pot').length > 0`;
const saved = (id) => `(localStorage.getItem('paintpots:v2:${id}') || '')`;
// Fire pointer events at the sheet: at(id, type, x, y), with x and y from 0 to 1 across it.
const HAND = `window.hand = (id, type, x, y, primary) => { const c = ${cv}, r = c.getBoundingClientRect();
  c.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: !!primary, bubbles: true, cancelable: true, clientX: r.left + x * r.width, clientY: r.top + y * r.height })); };
  ${cv}.setPointerCapture = () => {}; window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.painted = () => [...${saved('PIC')}].filter((c) => c === '1').length;`;
// Tap a grid of spots with a second finger or alone, each tap sliding by dx px, and count what got painted.
const taps = (id, dx, first) => `(async () => { let n = 0; const w = ${cv}.getBoundingClientRect().width;
  for (let y = 0.1; y < 0.95; y += 0.12) for (let x = 0.1; x < 0.95; x += 0.12) {
    hand(${first ? 1 : 7}, 'pointerdown', x, y, ${first}); ${dx ? `await wait(30); hand(${first ? 1 : 7}, 'pointermove', x + ${dx} / w, y, ${first});` : ''} await wait(20);
    hand(${first ? 1 : 7}, 'pointerup', x + ${dx} / w, y, ${first}); n++; }
  await wait(500); return painted(); })()`;
async function onBoard(b, id) {
  await b.open('#' + id);
  await b.until(ready, 20000);
  await b.ev(HAND.replace('PIC', id));
}

export default {
  'board-palm': { about: 'painting: a hand resting on the sheet doesn\'t stop her finger, and never paints or moves the sheet itself', quick: true, async run(b) {
    await onBoard(b, 'heart');
    const free = await b.ev(taps('heart', 0, true));
    await onBoard(b, 'heart');
    await b.ev(`localStorage.removeItem('paintpots:v2:heart'); location.reload()`);
    await b.until(ready, 20000);
    await b.ev(HAND.replace('PIC', 'heart'));
    await b.ev(`hand(1, 'pointerdown', 0.98, 0.98, true); wait(120)`);
    const held = await b.ev(taps('heart', 0, false));
    b.check(`the same taps paint as much with a hand down (${free} without, ${held} with)`, free > 0 && held === free);
    await b.ev(`hand(1, 'pointerup', 0.98, 0.98, true); wait(450)`);
    b.check('lifting the hand paints nothing', (await b.ev('painted()')) === held);
  } },
  'board-pinch': { about: 'painting: two fingers still pinch to zoom, and the sheet comes back', quick: true, async run(b) {
    await onBoard(b, 'heart');
    await b.ev(`(async () => { hand(1, 'pointerdown', 0.4, 0.5, true); hand(2, 'pointerdown', 0.6, 0.5);
      for (let i = 1; i <= 10; i++) { hand(1, 'pointermove', 0.4 - i * 0.02, 0.5, true); hand(2, 'pointermove', 0.6 + i * 0.02, 0.5); await wait(16); }
      hand(1, 'pointerup', 0.2, 0.5, true); hand(2, 'pointerup', 0.8, 0.5); await wait(200); })()`);
    b.check('a pinch zooms in', !(await b.ev(`document.getElementById('zoom-out').disabled`)));
    b.check('and paints nothing', (await b.ev('painted()')) === 0);
  } },
  'board-slide': { about: 'painting: zoomed in, a quick tap that slides 12 px still paints, and a drag still moves the sheet', quick: true, async run(b) {
    const run = async (dx) => {
      await onBoard(b, 'heart');
      await b.ev(`localStorage.removeItem('paintpots:v2:heart'); location.reload()`);
      await b.until(ready, 20000);
      await b.ev(HAND.replace('PIC', 'heart'));
      await b.ev(`document.getElementById('zoom-in').click(); wait(450)`);
      return b.ev(taps('heart', dx, true));
    };
    const still = await run(0), slid = await run(12);
    b.check(`taps that slide paint as much (${still} still, ${slid} sliding 12 px)`, still > 0 && slid === still);
    const shot = `(() => { const c = ${cv}; return c.toDataURL().length + ':' + c.toDataURL().slice(-400); })()`;
    const was = await b.ev(shot);
    await b.ev(`(async () => { hand(1, 'pointerdown', 0.7, 0.5, true); for (let i = 1; i <= 12; i++) { hand(1, 'pointermove', 0.7 - i * 0.02, 0.5, true); await wait(16); } hand(1, 'pointerup', 0.46, 0.5, true); await wait(400); })()`);
    b.check('a drag moves the sheet', (await b.ev(shot)) !== was);
  } },
  'board-again': { about: 'painting: Color again asks twice before it wipes a finished picture, and a quick double tap doesn\'t count', quick: true, async run(b) {
    await b.open('#heart');
    await b.until(ready, 20000);
    const n = await b.ev(`(async () => { const g = document.getElementById('cv'); g.focus();
      for (let i = 0; i < 400 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 5)); }
      await new Promise((r) => setTimeout(r, 900)); return ${saved('heart')}.length; })()`);
    b.check('finished', n > 0 && (await b.ev(`!document.getElementById('done').hidden`)));
    const full = `[...${saved('heart')}].every((c) => c === '1')`, tap = `document.getElementById('again').click()`;
    await b.ev(`${tap}; ${tap}`);
    b.check('a quick double tap keeps it', await b.ev(full));
    await b.ev(`new Promise((r) => setTimeout(r, 650))`);
    b.check('it says to tap again', /again|outra vez/i.test(await b.ev(`document.getElementById('again').textContent`)) && (await b.ev(`document.getElementById('again').classList.contains('armed')`)));
    await b.ev(tap);
    b.check('the second tap clears it', !(await b.ev(full)));
  } },
  'board-pots': { about: 'painting: every pot of every size of picture is in sight on an iPad, and every number stands out from its paint', quick: true, async run(b) {
    const by = {};
    P.forEach((p) => { by[p.colors.length] ||= p.id; });
    const ns = Object.keys(by).map(Number).sort((x, y) => y - x), pick = [ns[0], ns.find((n) => n <= 40), ns.find((n) => n <= 28), ns.find((n) => n <= 20)];
    for (const [w, h] of [[744, 1133], [1133, 744], [820, 1180]]) {
      await b.device({ width: w, height: h });
      for (const n of pick) {
        await b.open('#' + by[n]);
        await b.until(ready, 30000);
        await b.frames(3);
        const out = await b.ev(`(() => { const b = document.getElementById('pots').getBoundingClientRect(); return [...document.querySelectorAll('#pots .pot')].filter((p) => { const r = p.getBoundingClientRect(); return r.left < b.left - 1 || r.right > b.right + 1 || r.bottom > innerHeight + 1 || r.width < 44; }).length; })()`);
        b.check(`${w}x${h}: all ${n} pots of ${by[n]} in sight`, out === 0, `${out} out of sight or under 44 px`);
      }
    }
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const lum = (h) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16 & 255) + 0.7152 * lin(n >> 8 & 255) + 0.0722 * lin(n & 255); };
    const on = +/lum\(c\) > ([\d.]+) \? INK/.exec(page)[1], ink = lum('#1E2944');
    const low = P.flatMap((p) => p.colors).map((c) => { const l = lum(c); return l > on ? (l + 0.05) / (ink + 0.05) : 1.05 / (l + 0.05); });
    b.check(`the faintest number has ${Math.min(...low).toFixed(2)}:1`, Math.min(...low) >= 3);
  } },
  'board-next': { about: 'painting: Next goes to a picture she hasn\'t finished, and shows it', quick: true, async run(b) {
    const mates = P.filter((p) => p.theme === 'hearts').map((p) => p.id);
    await b.open('#' + mates[1]);
    await b.until(ready, 20000);
    const n = await b.ev(`(async () => { const g = document.getElementById('cv'); g.focus();
      for (let i = 0; i < 900 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); if (i % 20 === 19) await new Promise((r) => setTimeout(r, 5)); }
      return ${saved(mates[1])}.length; })()`);
    await b.open('#' + mates[0]);
    await b.until(ready, 20000);
    await b.ev(`(async () => { const g = document.getElementById('cv'); g.focus();
      for (let i = 0; i < 900 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); if (i % 20 === 19) await new Promise((r) => setTimeout(r, 5)); } })()`);
    const shown = await b.until(`!document.querySelector('#next canvas').hidden && document.querySelector('#next canvas').width > 100`, 20000);
    b.check('the button shows a picture', n > 0 && shown >= 0);
    await b.ev(`document.getElementById('next').click()`);
    b.check(`it skips the finished ${mates[1]}`, (await b.until(`location.hash === '#${mates[2]}'`, 3000)) >= 0, await b.ev('location.hash'));
  } },
  'board-finish': { about: 'painting: a finished picture melts into light and shadow, replays, and is flat and blank again after Color again', quick: true, async run(b) {
    await b.open('#heart');
    await b.until(ready, 20000);
    const look = `(() => { const c = ${cv}, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); let white = 0, n = 0;
      for (let i = 0; i < d.length; i += 404) { n++; seen.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); if (d[i] + d[i + 1] + d[i + 2] === 765) white++; } return { colors: seen.size, white: white / n }; })()`;
    await b.ev(`(async () => { const g = ${cv}; g.focus(); for (let i = 0; i < 400 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 5)); } })()`);
    const flat = await b.ev(look);
    await b.ev(`new Promise((r) => setTimeout(r, 4200))`);
    const lit = await b.ev(look), kept = await b.ev(saved('heart'));
    b.check(`more shades than flat paint (${flat.colors} then ${lit.colors})`, lit.colors > flat.colors * 3);
    await b.ev(`document.getElementById('replay').click(); new Promise((r) => setTimeout(r, 700))`);
    const early = await b.ev(look);
    await b.ev(`new Promise((r) => setTimeout(r, 9000))`);
    const after = await b.ev(look);
    b.check(`the replay starts from a blank sheet (${Math.round(early.white * 100)}% white) and ends shaded`, early.white > lit.white + 0.2 && after.colors > flat.colors * 3);
    b.check('and changes nothing she painted', (await b.ev(saved('heart'))) === kept);
    await b.ev(`document.getElementById('again').click(); new Promise((r) => setTimeout(r, 650))`);
    await b.ev(`document.getElementById('again').click(); new Promise((r) => setTimeout(r, 400))`);
    b.check('Color again gives the blank sheet back', (await b.ev(look)).white > lit.white + 0.2 && (await b.ev(`document.getElementById('done').hidden`)));
  } },
  'board-famous': { about: 'painting: a famous painting melts into the real one, says who painted it first, shows hers again on a tap, and gets the usual light and shadow without Wi-Fi', quick: true, async run(b) {
    const famous = P.filter((p) => p.real);
    b.check(`six of them, each with its picture`, famous.length === 6 && famous.every((p) => fs.existsSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'paintings', p.id + '.webp'))));
    const far = (im) => `(async () => { const c = ${cv}, S = 60, read = (src) => { const k = document.createElement('canvas'); k.width = k.height = S; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, S, S); return x.getImageData(0, 0, S, S).data; };
      const im = new Image(); im.src = 'paintings/${im}.webp'; await im.decode(); const a = read(c), q = read(im); let n = 0; for (let i = 0; i < a.length; i++) n += Math.abs(a[i] - q[i]); return n / a.length; })()`;
    const paintAll = `(async () => { const g = ${cv}; g.focus(); for (let i = 0; i < 400 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 5)); } })()`;
    const tap = `(async () => { const c = ${cv}, r = c.getBoundingClientRect(), at = { pointerId: 5, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      c.setPointerCapture = () => {}; c.dispatchEvent(new PointerEvent('pointerdown', at)); await new Promise((r) => setTimeout(r, 40)); c.dispatchEvent(new PointerEvent('pointerup', at)); await new Promise((r) => setTimeout(r, 2800)); })()`;
    await b.open('#pearl-earring');
    await b.until(ready, 20000);
    await b.ev(paintAll);
    const hers = await b.ev(far('pearl-earring'));
    b.check(`painted, it's in her own paints first (${hers.toFixed(1)} away from the real one)`, hers > 14);
    await b.ev(`new Promise((r) => setTimeout(r, 6200))`);
    const real = await b.ev(far('pearl-earring'));
    b.check(`then it is the real one (${real.toFixed(1)} away)`, real < 9 && real < hers / 2);
    b.check('with who painted it first', /Johannes Vermeer/.test(await b.ev(`document.getElementById('done-by').hidden ? '' : document.getElementById('done-by').textContent`)));
    await b.ev(tap);
    const back = await b.ev(far('pearl-earring'));
    b.check(`a tap shows hers again (${back.toFixed(1)} away)`, back > 14);
    await b.ev(tap);
    b.check('and another the real one', (await b.ev(far('pearl-earring'))) < 9);
    b.check('it is kept on the device', (await b.ev(`caches.open('paint-pot-art').then((c) => c.keys()).then((k) => k.map((r) => r.url.split('/').pop()).join())`)) === 'pearl-earring.webp');
    // no Wi-Fi and never fetched: light and shadow, as every other picture
    await b.ev(`window.fetch = () => Promise.reject(new Error('no Wi-Fi')); location.hash = '#blue-horse'`);
    await b.until(`document.getElementById('done').hidden && ${ready}`, 20000);
    await b.ev(paintAll);
    await b.ev(`new Promise((r) => setTimeout(r, 5200))`);
    const look = await b.ev(`(() => { const c = ${cv}, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 404) seen.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return seen.size; })()`);
    b.check(`without Wi-Fi it still gets its light and shadow (${look} shades)`, look > 150 && (await b.ev(far('blue-horse'))) > 14);
    await b.ev(`location.hash = '#heart'`);
    await b.until(`document.getElementById('pic-name').textContent === 'Heart' && ${ready}`, 20000);
    await b.ev(paintAll);
    b.check('and any other picture names no painter', await b.ev(`document.getElementById('done-by').hidden`));
  } },
  'board-life': { about: 'painting: whoever is in a finished picture blinks, stars twinkle, and nothing moves with reduced motion', quick: true, async run(b) {
    // finish it, wait for its light and shadow, then watch some spots of the sheet, to see how far each strays. It stops as soon as
    // `enough` of them have, since a crowded machine can miss a blink or two
    const finish = `(async () => { const g = ${cv}; g.focus(); for (let i = 0; i < 600 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 5)); } await new Promise((r) => setTimeout(r, 3000)); })()`;
    const watch = (spots, ms, enough = 99) => `(async () => { const c = ${cv}, x = c.getContext('2d'), at = () => ${JSON.stringify(spots)}.map(([u, v]) => [...x.getImageData(u * c.width / 100, v * c.height / 100, 1, 1).data].slice(0, 3));
      const sum = (a) => a[0] + a[1] + a[2], lo = at().map(sum), hi = [...lo], t0 = performance.now();
      while (performance.now() - t0 < ${ms} && lo.filter((v, i) => hi[i] - v > 100).length < ${enough}) { await new Promise((r) => setTimeout(r, 20)); at().map(sum).forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }); }
      return lo.map((v, i) => hi[i] - v); })()`;
    const EYES = [[42, 48.5], [58, 48.5]], STARS = [[18, 16], [84, 22], [83, 62], [23, 42], [87, 89]];
    await b.open('#heart');
    await b.until(ready, 20000);
    await b.ev(finish);
    const eyes = await b.ev(watch(EYES, 40000, 2));
    b.check(`the heart blinks with both eyes (${eyes})`, eyes.every((v) => v > 100));
    await b.ev(`document.getElementById('again').click(); new Promise((r) => setTimeout(r, 650))`);
    await b.ev(`document.getElementById('again').click(); new Promise((r) => setTimeout(r, 400))`);
    const blank = await b.ev(watch([...EYES, [50, 70]], 4500));
    b.check(`after Color again it keeps still (${blank})`, blank.every((v) => v === 0));
    await b.open('#rocket');
    await b.until(ready, 20000);
    await b.ev(finish);
    const stars = await b.ev(watch(STARS, 40000, 1));
    b.check(`some of the rocket's stars twinkle (${stars})`, stars.some((v) => v > 100));
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await b.ev(`localStorage.clear()`);
    await b.open('#heart');
    await b.reload();
    await b.until(ready, 20000);
    await b.ev(finish);
    const still = await b.ev(watch(EYES, 7000));
    await b.send('Emulation.setEmulatedMedia', { features: [] });
    b.check(`with reduced motion nothing moves (${still})`, still.every((v) => v === 0));
  } },
  'board-alive': { about: 'painting: what she has painted moves and the rest keeps still, it hides while she moves the sheet, and is gone on the way out', quick: true, async run(b) {
    // what #alive shows now, on a 100 x 100 grid: how much of it, and how much lies on sections she hasn't painted (white on the sheet)
    const seen = `(() => { const a = document.getElementById('alive'), c = ${cv}, S = 100, read = (src) => { const k = document.createElement('canvas'); k.width = k.height = S; const x = k.getContext('2d'); if (src.width) x.drawImage(src, 0, 0, S, S); return x.getImageData(0, 0, S, S).data; };
      const m = read(a), q = read(c); let n = 0, white = 0, h = 0; for (let i = 0; i < m.length; i += 4) { h = (h * 31 + m[i + 3]) | 0; if (m[i + 3] > 60) { n++; if (q[i] > 250 && q[i + 1] > 250 && q[i + 2] > 250) white++; } } return { n, white, h, size: a.width, shown: getComputedStyle(a).opacity }; })()`;
    const paintFirst = `(async () => { const g = ${cv}, pot = document.querySelector('#pots .pot'); g.focus(); for (let i = 0; i < 400 && !pot.classList.contains('is-done'); i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 8)); } return pot.classList.contains('is-done'); })()`;
    const later = (ms) => b.ev(`new Promise((r) => setTimeout(r, ${ms}))`);
    await onBoard(b, 'moon-bunny');
    await later(500);
    const blank = await b.ev(seen);
    b.check('nothing moves on a blank sheet', blank.n === 0, JSON.stringify(blank));
    b.check('the pots that will move have a star', (await b.ev(`document.querySelectorAll('#pots .pot.magic').length`)) >= 2);
    b.check('the night is painted', await b.ev(paintFirst));
    await later(2600);                                                     // past the wave of light
    const one = await b.ev(seen);
    await later(500);
    const two = await b.ev(seen);
    b.check(`stars show in it (${one.n}), and twinkle`, one.n > 10 && one.h !== two.h, JSON.stringify([one, two]));
    b.check('and none on what isn\'t painted', one.white === 0 && two.white === 0, JSON.stringify([one, two]));
    await b.ev(`(async () => { document.getElementById('zoom-in').click(); })()`);
    await later(900);
    const near = await b.ev(seen);
    b.check('zoomed in it moves too', near.shown === '1' && near.n > 0 && near.white === 0, JSON.stringify(near));
    await b.ev(`location.hash = '#paint'`);
    await b.until(`document.getElementById('board-screen').hidden`, 10000);
    b.check('left, its canvas is handed back', (await b.ev(`document.getElementById('alive').width`)) === 0);
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await b.ev(`localStorage.clear()`);
    await b.reload();
    await onBoard(b, 'moon-bunny');
    await b.ev(paintFirst);
    await later(1200);
    const still = await b.ev(seen);
    await later(500);
    b.check('with reduced motion nothing moves', still.h === (await b.ev(seen)).h && still.n === 0, JSON.stringify(still));
    await b.send('Emulation.setEmulatedMedia', { features: [] });
  } },
  'board-hop': { about: 'painting: whoever she taps in a finished picture hops, and the sky around them doesn\'t', quick: true, async run(b) {
    await onBoard(b, 'snow-fox');
    await b.ev(`(async () => { const g = ${cv}; g.focus(); for (let i = 0; i < 400 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 5)); } })()`);
    // the bottom of the fox's scarf, at (48, 68): red, until the fox springs up and shows its tummy there
    const red = `(() => { const c = ${cv}, d = c.getContext('2d').getImageData(0.48 * c.width, 0.68 * c.height, 1, 1).data; return d[0] - d[1]; })()`;
    const jumps = (ms) => `(async () => { const t0 = performance.now(); let least = 999; while (performance.now() - t0 < ${ms}) { least = Math.min(least, ${red}); await new Promise((r) => setTimeout(r, 12)); } return least; })()`;
    const tap = (x, y) => `(async () => { hand(1, 'pointerdown', ${x}, ${y}, true); await wait(40); hand(1, 'pointerup', ${x}, ${y}, true); return ${jumps(900)}; })()`;
    await b.ev(`wait(4600)`);                                              // the light and shadow, and everyone's first hop
    const rest = await b.ev(red);
    b.check(`the scarf is red (${rest})`, rest > 90);
    let sky = 0, fox = 999;
    for (let k = 0; k < 4 && sky < rest * 0.4; k++) sky = await b.ev(tap(0.12, 0.23));   // a hop of its own accord is half as high
    b.check(`a tap on the sky moves nobody (${sky})`, sky > rest * 0.4);
    for (let k = 0; k < 3 && fox > rest * 0.3; k++) fox = await b.ev(tap(0.48, 0.5));
    b.check(`a tap on the fox makes it hop (${fox})`, fox < rest * 0.3);
    b.check('and it lands where it was', (await b.until(`Math.abs(${red} - ${rest}) < 40`, 6000)) >= 0);   // it hops by itself now and then
  } },
  'board-count': { about: 'painting: an easy picture can show dots to count instead of numbers, remembered, and a big one can\'t', quick: true, async run(b) {
    await b.open('#heart');
    await b.until(ready, 20000);
    const look = `(() => { const c = ${cv}; let h = 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i]) | 0; return h; })()`;
    const btn = `document.getElementById('count')`, settle = `new Promise((r) => setTimeout(r, 400))`;
    await b.ev(settle);
    const numbers = await b.ev(look);
    await b.ev(`${btn}.click(); ${settle}`);
    const dots = await b.ev(look);
    b.check('the sections change, the pots keep their numbers', dots !== numbers && (await b.ev(`document.querySelector('.pot-num').textContent`)) === '1');
    await b.reload();
    await b.until(ready, 20000);
    b.check('it\'s remembered', (await b.ev(`${btn}.getAttribute('aria-pressed')`)) === 'true');
    await b.open('#' + P.find((p) => p.colors.length > 20).id);
    await b.until(ready, 30000);
    b.check('no counting in a picture with more than 9 paints', await b.ev(`${btn}.hidden`));
  } },
  'board-mystery': { about: 'painting: the mystery picture keeps its name and look until it\'s finished, and then another one waits', quick: true, async run(b) {
    // one picture half painted before, to see that looking for a mystery leaves it alone
    await b.open('#reef');
    await b.until(ready, 30000);
    await b.ev(`(async () => { const g = ${cv}; g.focus(); for (let i = 0; i < 40; i++) g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); })()`);
    const half = await b.ev(saved('reef'));
    await b.open('#hub');
    await b.reload();
    await b.open('#paint');
    await b.until(`!!document.getElementById('mystery')`, 20000);
    await b.ev(`document.getElementById('mystery').click()`);
    await b.until(ready, 30000);
    await b.open('#reef');
    await b.until(ready, 30000);
    const shown = await b.ev(`+document.querySelector('#board-screen .meter').getAttribute('aria-valuenow')`);
    await b.ev(`${cv}.focus(); ${cv}.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))`);
    const more = await b.ev(saved('reef')), ones = (x) => [...x].filter((c) => c === '1').length;
    b.check(`her other pictures keep their paint (${ones(half)} sections, then ${ones(more)})`, shown > 0 && ones(half) === 40 && ones(more) === 41 && more.length === half.length);
    await b.open('#paint');
    await b.until(`!!document.getElementById('mystery')`, 20000);
    await b.ev(`document.getElementById('mystery').click()`);
    await b.until(ready, 30000);
    const id = await b.ev(`location.hash.slice(1)`), name = P.find((p) => p.id === id)?.name, title = `document.getElementById('pic-name').textContent`;
    b.check(`an easy picture (${id}) without its name`, P.find((p) => p.id === id)?.level <= 2 && (await b.ev(title)) === 'Mystery picture', await b.ev(title));
    await b.reload();
    await b.until(ready, 30000);
    b.check('still a mystery after a restart', (await b.ev(title)) === 'Mystery picture');
    await b.open('#paint');
    b.check('its card is a question mark', (await b.until(`document.querySelector('.card[data-pic="${id}"] .card-name').textContent === 'Mystery picture' && !document.querySelector('.card[data-pic="${id}"]').classList.contains('is-loading')`, 60000)) >= 0);
    await b.open('#' + id);
    await b.until(ready, 30000);
    await b.ev(`(async () => { const g = ${cv}; g.focus(); for (let i = 0; i < 900 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 4)); } })()`);
    b.check(`finished, it says it's ${name}`, (await b.ev(title)) === name);
    await b.open('#paint');
    await b.until(`!!document.getElementById('mystery')`, 20000);
    await b.ev(`document.getElementById('mystery').click()`);
    b.check('the next one is another picture', (await b.until(`location.hash !== '#paint' && location.hash !== '#${id}'`, 5000)) >= 0);
  } },
  'shelf-themes': { about: 'painting shelf: a tap on a theme\'s picture goes to its shelf, and the row marks where she is', quick: true, async run(b) {
    await b.open('#paint');
    await b.until(`document.querySelectorAll('#themes .theme').length > 0`, 20000);
    const n = await b.ev(`document.querySelectorAll('section.level').length`);
    b.check('one picture for each shelf', (await b.ev(`document.querySelectorAll('#themes .theme canvas').length`)) === n, `${n}`);
    for (const i of [6, n - 1, 0]) {
      await b.ev(`document.querySelectorAll('#themes .theme:not(#mystery)')[${i}].click()`);
      await b.frames(4);
      const r = await b.ev(`(() => { const s = document.querySelectorAll('section.level')[${i}].getBoundingClientRect(), t = document.getElementById('themes').getBoundingClientRect(), b = document.querySelectorAll('#themes .theme:not(#mystery)')[${i}], q = b.getBoundingClientRect();
        return { top: Math.round(s.top - t.bottom), seen: s.top < innerHeight - 100, bar: Math.round(t.top), mark: b.getAttribute('aria-current'), inRow: q.left >= t.left - 1 && q.right <= t.right + 1 }; })()`);
      b.check(`shelf ${i + 1} comes up under the row, marked`, r.top >= 0 && r.seen && r.mark === 'true' && r.inRow, JSON.stringify(r));
    }
  } },
  'one-route': { about: 'a tap that opens a game opens it once', quick: true, async run(b) {
    await b.open('#heart');
    await b.until(ready, 20000);
    await b.ev(`(() => { window.opens = 0; new MutationObserver((l) => { window.opens += l.length; }).observe(document.getElementById('tally'), { attributes: true, attributeFilter: ['aria-label'] }); document.getElementById('back').click(); })()`);
    await b.until(`!document.getElementById('shelf-screen').hidden`, 5000);
    await b.frames(6);
    b.check('the shelf is shown once', (await b.ev('window.opens')) === 1, `${await b.ev('window.opens')} times`);
  } },
  offline: { about: 'the app\'s own copy: it opens with no network, and the refresh button still gets the new page', quick: true, async run(b) {
    await b.open('');
    const on = await b.ev(`navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => 'ready', (e) => String(e))`);
    b.check('the copy is made', on === 'ready', on);
    const has = await b.until(`caches.open('paint-pots-1').then((c) => c.match('./')).then((r) => !!r)`, 20000);
    b.check('with the page in it', has >= 0);
    await b.until(`!!navigator.serviceWorker.controller`, 5000);
    // Mark the kept page, so what opens can be told from what the server has.
    await b.ev(`(async () => { const c = await caches.open('paint-pots-1'), r = await c.match('./'), h = await r.text(); await c.put(new URL('./', location).href, new Response(h.replace('<title>', '<meta name="kept" content="1"><title>'), { headers: { 'content-type': 'text/html' } })); })()`);
    await b.send('Network.enable');
    await b.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await b.ev(`location.reload()`).catch(() => {});
    const up = await b.until(`!!document.querySelector('meta[name="kept"]') && document.querySelectorAll('.game').length > 40`, 20000);
    b.check('it opens from the copy with no network', up >= 0);
    await b.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await b.ev(`fetch(location.href.split('#')[0], { cache: 'reload' }).then((r) => r.text()).then(() => location.reload())`).catch(() => {});
    const fresh = await b.until(`!document.querySelector('meta[name="kept"]') && document.querySelectorAll('.game').length > 40`, 20000);
    b.check('refreshing gets the page from the network', fresh >= 0);
  } },
  'blank-game': { about: 'a game whose pictures the iPad dropped while away opens again by itself, from the app\'s own copy, and only then', quick: true, async run(b) {
    await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const make = Document.prototype.createElement; window.cvs = new Set(); Document.prototype.createElement = function (n, o) { const e = make.call(this, n, o); if (String(n).toLowerCase() === 'canvas') cvs.add(e); return e; }; })()` });
    await b.open('#cookie-peek');
    await b.until(`!document.getElementById('game-cookie-peek').hidden`, 10000);
    const away = (wipe) => b.ev(`window.here = 1; dispatchEvent(new PageTransitionEvent('pagehide')); ${wipe ? `for (const c of cvs) if (c.width) { const x = c.getContext('2d'); if (x) { x.save(); x.resetTransform(); x.clearRect(0, 0, c.width, c.height); x.restore(); } }` : ''} dispatchEvent(new PageTransitionEvent('pageshow')); true`);
    const again = async () => { await new Promise((r) => setTimeout(r, 1800)); await b.until(`document.readyState === 'complete'`, 10000); return !(await b.ev('window.here')); };
    await away(true);
    b.check('without the copy it stays as it is', !(await again()));
    await b.ev(`navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => true)`);
    await b.until(`!!navigator.serviceWorker.controller`, 20000);
    await away(false);
    b.check('coming back with everything still drawn, too', !(await again()));
    await away(true);
    b.check('blank, it opens again', await again());
    b.check('at the same game', (await b.until(`location.hash === '#cookie-peek' && !document.getElementById('game-cookie-peek').hidden`, 10000)) >= 0);
  } },
};
