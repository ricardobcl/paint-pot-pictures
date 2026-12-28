// Photos to color: a photo turned into a picture in the grown-ups' corner, painted, kept, backed up and deleted.
const cv = `document.getElementById('cv')`;
const ready = `document.getElementById('loading').hidden && document.querySelectorAll('#pots .pot').length > 0`;
const CHECK = `document.querySelector('.gate .corner-check')`;
const wait = (ms) => `new Promise((r) => setTimeout(r, ${ms}))`;
// A photo of someone in front of the sky, wider than it is tall, handed over as the photo picker would. A page's own drawing
// stands in for a real photo: soft shading, grain, and colors that run into each other.
const PHOTO = (kind = 'face') => `(async () => { const c = document.createElement('canvas'); c.width = 900; c.height = 700; const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#5fa4e0'); sky.addColorStop(1, '#d8ecf8'); x.fillStyle = sky; x.fillRect(0, 0, 900, 700);
  x.fillStyle = '#3f7d3a'; x.fillRect(0, 560, 900, 140); x.fillStyle = '#c2313b'; x.beginPath(); x.ellipse(450, 700, 210, 200, 0, 0, 7); x.fill();
  x.fillStyle = '#5a3520'; x.beginPath(); x.ellipse(450, 300, 180, 200, 0, 0, 7); x.fill();
  const skin = x.createRadialGradient(410, 290, 20, 450, 330, 190); skin.addColorStop(0, '#f3c9a8'); skin.addColorStop(1, '#c98f68'); x.fillStyle = skin; x.beginPath(); x.ellipse(450, 335, 135, 165, 0, 0, 7); x.fill();
  x.fillStyle = '#2a1a14'; for (const ex of [395, 505]) { x.beginPath(); x.ellipse(ex, 310, 16, 11, 0, 0, 7); x.fill(); } x.strokeStyle = '#8f2f35'; x.lineWidth = 9; x.beginPath(); x.arc(450, 385, 48, .3, 2.84); x.stroke();
  const im = x.getImageData(0, 0, 900, 700); for (let i = 0, s = 3; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; const g = (s / 2147483647 - .5) * 14; for (let k = 0; k < 3; k++) im.data[i + k] += g; } x.putImageData(im, 0, 0);
  const blob = ${kind === 'junk' ? `new Blob(['not a photo'], { type: 'image/jpeg' })` : `await new Promise((r) => c.toBlob(r, 'image/jpeg', .9))`};
  const dt = new DataTransfer(); dt.items.add(new File([blob], 'IMG_0001.jpg', { type: 'image/jpeg' })); const i = document.querySelector('.photo-file'); i.files = dt.files; i.dispatchEvent(new Event('change')); return true; })()`;
const PICK = (text) => `(() => { const dt = new DataTransfer(); dt.items.add(new File([${JSON.stringify(text)}], 'backup.json', { type: 'application/json' }));
  const i = document.querySelector('.gate .corner-file'); i.files = dt.files; i.dispatchEvent(new Event('change')); return true; })()`;
// What the photos' database holds: { id: its bytes, roughly }.
const KEPT = `new Promise((res) => { const r = indexedDB.open('paintpots-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos');
  r.onsuccess = () => { const q = r.result.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => { r.result.close(); res(q.result.map((v) => ({ id: v.id, name: v.name, photo: v.photo.length, sketch: v.sketch.length, grid: v.grid.length, paints: v.colors.length }))); }; }; r.onerror = () => res(null); })`;
async function key(b, k) { const p = await b.at(`.gate-keys [data-k="${k}"]`); await b.tap(p.x, p.y); }
async function openCorner(b) {
  const c = await b.at('#corner');
  await b.tap(c.x, c.y);
  await b.until(`!!document.querySelector('.gate-q')`, 3000);
  const sum = await b.ev(`(() => { const [a, c] = document.querySelector('.gate-q').textContent.match(/\\d+/g).map(Number); return a + c; })()`);
  for (const d of String(sum)) await key(b, d);
  await key(b, 'ok');
  return (await b.until(`!!document.querySelector('.gate .photo-pick')`, 3000)) >= 0;
}
async function tapOn(b, sel) {
  await b.ev(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: 'center' })`);
  const p = await b.at(sel);
  await b.tap(p.x, p.y);
}
const CAN_ADD = `!!document.querySelector('.photo-add') && !document.querySelector('.photo-add').disabled`;
// Make one, all the way: how many are in the list afterwards.
async function make(b, name) {
  const n = await b.ev(`document.querySelectorAll('.photo-row').length`);
  await b.ev(PHOTO());
  await b.until(CAN_ADD, 40000);
  await b.ev(`document.querySelector('.photo-name').value = ${JSON.stringify(name)}`);
  await tapOn(b, '.photo-add');
  await b.until(`!document.querySelector('.photo-maker').firstChild && document.querySelectorAll('.photo-row').length === ${n + 1}`, 60000);
  return b.ev(`document.querySelectorAll('.photo-row').length`);
}
const closeCorner = async (b) => { await b.ev(`document.querySelector('.gate-close').click()`); await b.until(`!document.querySelector('.gate')`, 3000); };

export default {
  'photo-make': {
    about: "A photo becomes a picture in the grown-ups' corner: chosen, dragged, cut in three sizes, added; painted, it melts into the photo; it's there after a reload, and nothing is sent anywhere",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ sound: false, lang: 'en' }))`);
      await b.open('?photo#');
      await b.showing('hub', 5000);
      b.check('the corner has a place for photos', await openCorner(b));
      // whatever the page asks for or sends from here on
      await b.ev(`window.__sent = []; const f = window.fetch; window.fetch = (...a) => { __sent.push('fetch ' + (a[0].url || a[0])); return f(...a); };
        navigator.sendBeacon = (u) => { __sent.push('beacon ' + u); return true; }; const o = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u) { __sent.push('xhr ' + u); return o.apply(this, arguments); };
        window.WebSocket = function (u) { __sent.push('socket ' + u); }; performance.clearResourceTimings(); true`);
      await b.ev(PHOTO('junk'));
      b.check('a file that is no photo is turned away', await b.until(`/couldn.t be opened/.test(document.querySelector('.corner-photos .corner-say').textContent)`, 5000) >= 0);
      await b.ev(PHOTO());
      b.check('a photo shows how it will look, painted', await b.until(CAN_ADD, 40000) >= 0 && await b.ev(`document.querySelector('.corner-photos .corner-say').hidden`));
      const look = `(() => { const c = document.querySelector('.photo-look'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 52) h = (h * 31 + d[i]) | 0; return h; })()`;
      const first = await b.ev(look), at = await b.ev(`(() => { document.querySelector('.photo-crop').scrollIntoView({ block: 'center' }); const r = document.querySelector('.photo-crop').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await b.ev(`(async () => { const c = document.querySelector('.photo-crop'); c.setPointerCapture = () => {}; const go = (type, x) => c.dispatchEvent(new PointerEvent(type, { pointerId: 3, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: ${at.x} + x, clientY: ${at.y} }));
        go('pointerdown', 0); for (let x = 5; x <= 30; x += 5) { go('pointermove', x); await ${wait(16)}; } go('pointerup', 30); })()`);
      const waits = await b.ev(`document.querySelector('.photo-add').disabled`);
      await b.until(CAN_ADD, 40000);
      const second = await b.ev(look);
      b.check('dragged, it is cut again before it can be added', waits && first !== second);
      await tapOn(b, '.photo-sizes [data-n="3"]');
      await b.until(CAN_ADD, 40000);
      const third = await b.ev(look);
      await tapOn(b, '.photo-sizes [data-n="1"]');
      await b.until(CAN_ADD, 40000);
      b.check('small sections look different, and big ones as they did', third !== second && (await b.ev(look)) === second);
      await b.ev(`document.querySelector('.photo-name').value = '  <b>Us</b>   two '`);
      await tapOn(b, '.photo-add');
      const added = await b.until(`document.querySelectorAll('.photo-row').length === 1`, 60000);
      if (added < 0) b.check('it is added', false, await b.ev(`document.querySelector('.corner-photos .corner-say').textContent`));
      const kept = await b.ev(KEPT);
      b.check('added, it is in the list and on the device, its name as it was typed', kept.length === 1 && kept[0].name === '<b>Us</b> two' && kept[0].photo > 5000 && kept[0].sketch > 1000 && kept[0].grid === 240 * 240 && await b.ev(`document.querySelector('.photo-row span').textContent`) === '<b>Us</b> two', JSON.stringify(kept));
      await closeCorner(b);
      await b.ev(`location.hash = '#paint'`);
      await b.until(`!!document.querySelector('#shelf .card')`, 5000);
      b.check('it is the first picture on the shelf, under a title of its own', await b.ev(`document.querySelector('#shelf .card .card-name').textContent === '<b>Us</b> two' && document.querySelector('#shelf h2').textContent === 'Our Photos'`));
      b.check('and the count of pictures is as it was', await b.ev(`document.querySelectorAll('#shelf .card').length`) > 239);
      await b.ev(`document.querySelector('#shelf .card').click()`);
      await b.until(ready, 20000);
      const pots = await b.ev(`document.querySelectorAll('#pots .pot').length`);
      b.check('it opens with a pot for each paint', pots === kept[0].paints && pots >= 4 && pots <= 7, `${pots} pots, ${kept[0].paints} paints`);
      const far = `(async () => { const db = await new Promise((r) => { const q = indexedDB.open('paintpots-photos', 1); q.onsuccess = () => r(q.result); }), rec = await new Promise((r) => { const q = db.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => r(q.result[0]); }); db.close();
        const im = await createImageBitmap(new Blob([rec.photo])), S = 60, read = (src) => { const k = document.createElement('canvas'); k.width = k.height = S; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, S, S); return x.getImageData(0, 0, S, S).data; };
        const a = read(${cv}), q = read(im); let n = 0; for (let i = 0; i < a.length; i++) n += Math.abs(a[i] - q[i]); return n / a.length; })()`;
      const paintAll = `(async () => { const g = ${cv}; g.focus(); for (let i = 0; i < 400 && document.getElementById('done').hidden; i++) { g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${wait(6)}; } return !document.getElementById('done').hidden; })()`;
      b.check('every section can be painted', await b.ev(paintAll));
      const hers = await b.ev(far);
      await b.ev(wait(6200));
      const real = await b.ev(far);
      b.check(`finished, it melts into the photo (${hers.toFixed(1)} away, then ${real.toFixed(1)})`, real < 7 && real < hers / 2);
      b.check('the words say so without a painter', await b.ev(`document.getElementById('done-title').textContent === 'You colored it!' && document.getElementById('done-by').hidden`));
      b.check('nothing was sent anywhere', await b.ev(`[...__sent, ...performance.getEntriesByType('resource').map((e) => e.name)].filter((u) => !/blob:|data:/.test(u) && !u.includes(location.origin + '/voice/')).join()`) === '', await b.ev(`__sent.join()`));
      const id = await b.ev(`location.hash`);
      await b.open('?again' + id);
      await b.until(`!document.getElementById('board-screen').hidden && !document.getElementById('done').hidden`, 20000);
      b.check('after a reload it opens at its own address, finished', await b.ev(`document.getElementById('pic-name').textContent`) === '<b>Us</b> two');
      await b.ev(`location.hash = '#puzzles'`);
      await b.showing('puzzles', 5000);
      b.check('no other game deals it', await b.ev(`document.querySelectorAll('#puzzle-shelf .card').length > 10 && !document.querySelector('#puzzle-shelf [data-pic^="photo-"]')`));
      await b.open('?gone#photo-nothere');
      await b.showing('hub', 5000);
      b.check('the address of a photo that is gone opens the games', await b.ev(`document.getElementById('board-screen').hidden`));
    },
  },
  'photo-keep': {
    about: "Photos to color: two taps delete one with what was painted, a backup carries them and brings them back, damaged ones are turned away, and an older backup leaves them alone",
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ sound: false, lang: 'en' }))`);
      await b.open('?keep#');
      await b.showing('hub', 5000);
      await openCorner(b);
      const n = [await make(b, 'Beach'), await make(b, '')];
      const ids = (await b.ev(KEPT)).map((v) => v.id);
      b.check('two photos, the newest first, and one without a name is called "Our photo"', n.join() === '1,2' && await b.ev(`[...document.querySelectorAll('.photo-row span')].map((e) => e.textContent).join()`) === 'Our photo,Beach');
      await b.ev(`localStorage.setItem('paintpots:v2:${ids[0]}', '0101'); localStorage.setItem('paintpots:v2:heart', '1111'); true`);
      await closeCorner(b);
      await b.ev(`navigator.canShare = () => false; true`);
      await openCorner(b);
      await b.until(`!!document.querySelector('.gate .corner-save a[download]')`, 15000);
      const text = await b.ev(`fetch(document.querySelector('.gate .corner-save a[download]').href).then((r) => r.text())`), data = JSON.parse(text);
      b.check('the backup carries both', data.backup === 1 && data.photos.length === 2 && data.photos.every((p) => p.grid.length > 1000 && p.photo.length > 1000), `${(text.length / 1e6).toFixed(1)} MB`);
      const row = `.photo-row:nth-child(2) button`;
      await tapOn(b, row);
      const asks = await b.ev(`document.querySelector('${row}').textContent`), still = (await b.ev(KEPT)).length;
      await tapOn(b, row);
      await b.until(`document.querySelectorAll('.photo-row').length === 1`, 5000);
      const left = await b.ev(KEPT);
      b.check('one tap on the trash asks, the second deletes it, and what was painted on it', asks === 'Delete?' && still === 2 && left.length === 1 && left[0].id === ids[1] && await b.ev(`localStorage.getItem('paintpots:v2:${ids[0]}') === null`), `${asks} ${still} ${JSON.stringify(left)}`);
      const p0 = data.photos[0], bad = [];
      const junk = { 'an id from elsewhere': { ...p0, id: '../x' }, 'a paint that is no color': { ...p0, colors: ['red', ...p0.colors.slice(1)] }, 'too few paints': { ...p0, colors: p0.colors.slice(0, 1) }, 'half a grid': { ...p0, grid: p0.grid.slice(0, 400) },
        'a photo that is not base64': { ...p0, photo: '***' }, 'a long name': { ...p0, name: 'x'.repeat(99) }, 'no lines': { ...p0, sketch: undefined }, 'nothing': null };
      for (const [what, v] of Object.entries(junk)) {
        await b.ev(`${CHECK}.dataset.state = ''; ${PICK(JSON.stringify({ ...data, photos: [v] }))}`);
        if (await b.until(`${CHECK}.dataset.state === 'bad' && /isn.t a Paint Pot/.test(${CHECK}.textContent)`, 3000) < 0) bad.push(what);
      }
      b.check(`${Object.keys(junk).length} kinds of damaged photos are turned away`, !bad.length, bad.join(', '));
      const putBack = async (d) => {
        await b.ev(`${CHECK}.dataset.state = ''; window.__marker = 1; ${PICK(JSON.stringify(d))}`);
        await b.until(`${CHECK}.dataset.state === 'ask'`, 5000);
        const rows = await b.ev(`[...document.querySelectorAll('.gate .corner-table tbody tr')].map((r) => [...r.cells].map((c) => c.textContent).join('|'))`), loaded = b.next('Page.loadEventFired', 15000);
        await tapOn(b, '.gate .corner-yes');
        await loaded;
        await b.until(`document.readyState === 'complete' && window.__marker === undefined`, 10000);
        await b.showing('hub', 5000);
        return rows;
      };
      const rows = await putBack(data), back = await b.ev(KEPT);
      b.check('put back, both are there again with what was painted', back.length === 2 && await b.ev(`localStorage.getItem('paintpots:v2:${ids[0]}')`) === '0101', JSON.stringify(back));
      b.check('and the numbers beside each other said so', rows.at(-1) === 'Photos to color|2|1', rows.at(-1));
      await openCorner(b);
      const { photos, ...older } = data;
      const rows2 = await putBack(older);
      b.check('a backup from before there were photos leaves them alone', rows2.at(-1) === 'Photos to color|not in it|2' && (await b.ev(KEPT)).length === 2, rows2.at(-1));
      // a database that stops opening: no backup that silently leaves them out
      await b.open('?keep2#');
      await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `{ const o = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, v) { if (n === 'paintpots-photos') throw new Error('closed'); return o.call(this, n, v); }; }` });
      await b.open('?keep3#');
      await b.showing('hub', 5000);
      await openCorner(b);
      b.check('with photos it cannot read, it says the backup could not be made', await b.until(`[...document.querySelectorAll('.gate .corner-say')].some((e) => !e.hidden && /backup couldn.t be made/.test(e.textContent))`, 15000) >= 0 && !(await b.ev(`!!document.querySelector('.gate .corner-save a[download], .gate .corner-save button')`)));
    },
  },
};
