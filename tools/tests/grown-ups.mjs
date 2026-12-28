// The grown-ups' corner: its gate, a backup saved through the share sheet or a download, and a backup put back.
const OPEN = `!!document.querySelector('.gate')`;
const CORNER = `!!document.querySelector('.gate .corner-sec')`;
const CHECK = `document.querySelector('.gate .corner-check')`;
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
// The sum the gate asks, and its answer.
const answer = (b) => b.ev(`(() => { const [a, c] = document.querySelector('.gate-q').textContent.match(/\\d+/g).map(Number); return a + c; })()`);
async function key(b, k) { const p = await b.at(`.gate-keys [data-k="${k}"]`); await b.tap(p.x, p.y); }
async function openGate(b) {
  const c = await b.at('#corner');
  await b.tap(c.x, c.y);
  return (await b.until(`${OPEN} && !!document.querySelector('.gate-q')`, 3000)) >= 0;
}
async function pass(b) {
  for (const d of String(await answer(b))) await key(b, d);
  await key(b, 'ok');
  return (await b.until(CORNER, 3000)) >= 0;
}
// A recording in Story Stage's database, as it keeps them: a Blob under "<story>/<panel>".
const PUT_VOICE = (k, text) => `new Promise((res) => { const r = indexedDB.open('paintpots-story-stage');
  r.onupgradeneeded = () => r.result.createObjectStore('voices');
  r.onsuccess = () => { const tx = r.result.transaction('voices', 'readwrite'); tx.objectStore('voices').put(new Blob([${JSON.stringify(text)}], { type: 'audio/mp4' }), ${JSON.stringify(k)}); tx.oncomplete = () => { r.result.close(); res(true); }; };
  r.onerror = () => res(false); })`;
const VOICES = `new Promise((res) => { const r = indexedDB.open('paintpots-story-stage');
  r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('voices')) { db.close(); res({}); return; } const out = {}, tx = db.transaction('voices'), c = tx.objectStore('voices').openCursor();
    c.onsuccess = () => { const k = c.result; if (!k) return; out[k.key] = k.value; k.continue(); };
    tx.oncomplete = async () => { db.close(); const o = {}; for (const [k, v] of Object.entries(out)) o[k] = v.type + ':' + await v.text(); res(o); }; };
  r.onerror = () => res(null); })`;
const STORAGE = `Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('paintpots:v2:')).sort().map((k) => [k, localStorage.getItem(k)]))`;
// Pick a file for the restore button, as the file picker would.
const PICK = (text, name = 'backup.json') => `(() => { const dt = new DataTransfer(); dt.items.add(new File([${JSON.stringify(text)}], ${JSON.stringify(name)}, { type: 'application/json' }));
  const i = document.querySelector('.gate .corner-file'); i.files = dt.files; i.dispatchEvent(new Event('change')); return true; })()`;

export default {
  'grown-ups': {
    about: 'The grown-ups\' button opens a sum gate; behind it a backup is shared or downloaded, and a backup file is checked, compared and put back',
    quick: true,
    async run(b) {
      await b.ipad();
      await b.open('');
      await b.ev(`localStorage.clear(); indexedDB.deleteDatabase('paintpots-story-stage'); true`);
      await b.open('?gate#');
      await b.showing('hub', 5000);
      const where = await b.ev(`(() => { const c = document.getElementById('corner'), l = document.querySelector('#hub-screen .sound'), r = c.getBoundingClientRect();
        return { beside: c.parentElement === l.parentElement && Math.abs(c.getBoundingClientRect().top - l.getBoundingClientRect().top) < 2, top: r.top, w: r.width }; })()`);
      b.check('the grown-ups\' button sits at the top, beside the refresh button', where.beside && where.top < 120 && where.w >= 44, JSON.stringify(where));

      // the gate: a wrong answer asks another sum, and the close button, a tap beside the card and Escape all close it
      b.check('it opens a gate that asks a sum, and holds nothing else', await openGate(b) && !(await b.ev(CORNER)));
      const q0 = await b.ev(`document.querySelector('.gate-q').textContent`), right = await answer(b);
      for (const d of String(right + 1)) await key(b, d);
      await key(b, 'ok');
      await b.frames(2);
      b.check('a wrong answer shakes and asks another sum', !(await b.ev(CORNER)) && await b.ev(OPEN) && await b.ev(`document.querySelector('.gate-typed').textContent === ''`), `${q0} -> ${await b.ev(`document.querySelector('.gate-q').textContent`)}`);
      let p = await b.at('.gate-close');
      await b.tap(p.x, p.y);
      const byClose = await b.until(`!${OPEN}`, 1000) >= 0;
      await openGate(b);
      await b.tap(30, (await b.ev('innerHeight')) - 30);
      const bySide = await b.until(`!${OPEN}`, 1000) >= 0;
      await openGate(b);
      await b.key('Escape');
      const byEsc = await b.until(`!${OPEN}`, 1000) >= 0;
      b.check('the close button, a tap beside the card and Escape each close it', byClose && bySide && byEsc, `${byClose} ${bySide} ${byEsc}`);
      await openGate(b);
      await b.ev(`location.hash = 'memory'`);
      const byLeaving = await b.until(`!${OPEN}`, 2000) >= 0;
      await b.ev(`location.hash = ''`);
      await b.showing('hub', 5000);
      b.check('leaving the games screen closes it', byLeaving);

      // things to back up: settings, a painting, a sticker, a game's state, and a recording
      await b.ev(`localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: 'en', pieces: 9 }));
        localStorage.setItem('paintpots:v2:game:bakery:coins', '7');
        localStorage.setItem('paintpots:v2:sticker-book', JSON.stringify([{ id: 'bunny', from: 'memory', at: 1 }, { id: 'kite', from: 'paint', at: 2 }]));
        localStorage.setItem('paintpots:v2:heart', '1111'); true`);
      b.check('a recording is in Story Stage\'s database', await b.ev(PUT_VOICE('s1/0', 'la la la')));
      await b.reload();
      await b.showing('hub', 5000);
      const before = await b.ev(STORAGE);
      // the share sheet: a file it accepts, named with the day
      await b.ev(`navigator.canShare = (d) => !!(d && d.files && d.files.length === 1 && d.files[0] instanceof File); navigator.share = (d) => { window.__shared = d.files[0]; return Promise.resolve(); }; true`);
      await openGate(b);
      b.check('the right answer opens the corner', await pass(b));
      const ready = await b.until(`document.querySelector('.gate .corner-save')?.dataset.via === 'share'`, 5000) >= 0;
      p = await b.at('.gate .corner-save .btn');
      await b.tap(p.x, p.y);
      await b.until('!!window.__shared', 3000);
      const shared = await b.ev(`(async () => { const f = window.__shared; return f ? { name: f.name, type: f.type, text: await f.text() } : null; })()`);
      let data = null;
      try { data = JSON.parse(shared.text); } catch { /* checked below */ }
      b.check('"Save a backup" hands the share sheet one file, named with the day', ready && shared && shared.name === `paint-pot-pictures-${today()}.json` && shared.type === 'application/json', shared ? shared.name : 'nothing shared');
      b.check('the file holds every saved thing, and the recording', !!data && data.app === 'paint-pot-pictures' && data.backup === 1 && Number.isFinite(Date.parse(data.saved)) &&
        JSON.stringify(Object.fromEntries(Object.entries(data.storage).sort())) === JSON.stringify(before) &&
        Array.isArray(data.voices) && data.voices.length === 1 && data.voices[0].key === 's1/0' && data.voices[0].type === 'audio/mp4' && atob(data.voices[0].data) === 'la la la',
      data ? `${Object.keys(data.storage).length} keys, ${data.voices?.length} voices` : 'no JSON');
      b.check('once saved, the corner says so, with the time', await b.until(`!document.querySelector('.gate .corner-say').hidden && /\\d/.test(document.querySelector('.gate .corner-last').textContent) && !!localStorage.getItem('paintpots:v2:backed-up')`, 2000) >= 0);
      // no share sheet for files: a download link instead
      await b.key('Escape');
      await b.ev(`navigator.canShare = () => false; true`);
      await openGate(b);
      await pass(b);
      await b.until(`document.querySelector('.gate .corner-save')?.dataset.via === 'download'`, 5000);
      const link = await b.ev(`(async () => { const a = document.querySelector('.gate .corner-save a[download]'); if (!a) return null; return { name: a.download, text: await (await fetch(a.href)).text() }; })()`);
      b.check('without a share sheet for files, it is a download link to the same backup', !!link && link.name === `paint-pot-pictures-${today()}.json` && JSON.parse(link.text).storage['paintpots:v2:heart'] === '1111', link ? link.name : 'no link');
      b.check('the corner says whether the storage is kept', await b.until(`!document.querySelector('.gate .corner-keep').hidden`, 2000) >= 0);

      // putting a backup back: junk is turned away, and nothing changes
      const good = shared.text, alt = JSON.parse(good);
      const junk = [
        ['not JSON', 'hello'], ['a list', '[]'], ['another app', JSON.stringify({ ...alt, app: 'other' })],
        ['no date', JSON.stringify({ ...alt, saved: 'soon' })], ['a key from elsewhere', JSON.stringify({ ...alt, storage: { ...alt.storage, theirs: 'x' } })],
        ['a value that is not text', JSON.stringify({ ...alt, storage: { ...alt.storage, 'paintpots:v2:x': 5 } })],
        ['a recording that is not base64', JSON.stringify({ ...alt, voices: [{ key: 'a/0', type: 'audio/mp4', data: '***' }] })],
        ['a recording that is not audio', JSON.stringify({ ...alt, voices: [{ key: 'a/0', type: 'text/html', data: '' }] })],
        ['the same recording twice', JSON.stringify({ ...alt, voices: [alt.voices[0], alt.voices[0]] })],
      ];
      await b.ev(`localStorage.setItem('paintpots:v2:game:bakery:coins', '99'); true`);
      const now = await b.ev(STORAGE), bad = [];
      for (const [what, text] of junk) {
        await b.ev(PICK(text));
        if (await b.until(`${CHECK}.dataset.state === 'bad' && ${CHECK}.textContent.length > 10`, 3000) < 0) bad.push(what);
      }
      await b.ev(PICK(JSON.stringify({ ...alt, backup: 2 })));
      const newer = await b.until(`${CHECK}.dataset.state === 'bad' && /↻/.test(${CHECK}.textContent)`, 3000) >= 0;
      b.check(`${junk.length} kinds of junk are turned away, and a newer backup is asked to wait for the update`, !bad.length && newer, bad.join(', '));
      b.check('and nothing on the device changed', JSON.stringify(await b.ev(STORAGE)) === JSON.stringify(now));
      // the right one: what it holds beside what's here, then Cancel, then Replace
      await b.ev(PICK(good));
      await b.until(`${CHECK}.dataset.state === 'ask'`, 3000);
      const table = await b.ev(`[...document.querySelectorAll('.gate .corner-table tbody tr')].map((r) => [...r.cells].map((c) => c.textContent))`);
      b.check('a backup shows when it was saved and what it holds, beside what is on the device', table.length === 5 && /\d{4}/.test(table[0][1]) && table[1][1] === '1' && table[2][1] === '2' && table[4][1] === '1', JSON.stringify(table));
      p = await b.at('.gate .corner-no');
      await b.tap(p.x, p.y);
      b.check('Cancel leaves everything as it was', await b.ev(`${CHECK}.textContent === ''`) && JSON.stringify(await b.ev(STORAGE)) === JSON.stringify(now));
      await b.ev(PICK(good));
      await b.until(`${CHECK}.dataset.state === 'ask'`, 3000);
      await b.ev(`localStorage.setItem('paintpots:v2:game:twin-paintings:level', '6'); window.__marker = 1; true`);
      await b.ev(PUT_VOICE('s9/1', 'other'));
      const loaded = b.next('Page.loadEventFired', 10000);
      p = await b.at('.gate .corner-yes');
      await b.tap(p.x, p.y);
      const reloaded = await loaded;
      await b.until(`document.readyState === 'complete' && window.__marker === undefined`, 10000);
      await b.showing('hub', 5000);
      const after = await b.ev(STORAGE), voices = await b.ev(VOICES);
      delete after['paintpots:v2:backed-up'];
      b.check('Replace puts it all back, takes away what the backup did not have, and starts again', reloaded && JSON.stringify(after) === JSON.stringify(before), JSON.stringify(after).slice(0, 200));
      b.check('the recordings are the backup\'s', JSON.stringify(voices) === JSON.stringify({ 's1/0': 'audio/mp4:la la la' }), JSON.stringify(voices));
      b.check('the time of the last backup is kept', await b.ev(`!!localStorage.getItem('paintpots:v2:backed-up')`));
      // a backup made where nothing could read the recordings leaves the ones here alone
      await b.ev(PUT_VOICE('s2/0', 'mine'));
      await openGate(b);
      await pass(b);
      await b.ev(PICK(JSON.stringify({ ...alt, voices: null })));
      await b.until(`${CHECK}.dataset.state === 'ask'`, 3000);
      p = await b.at('.gate .corner-yes');
      const loaded2 = b.next('Page.loadEventFired', 10000);
      await b.tap(p.x, p.y);
      await loaded2;
      await b.until(`document.readyState === 'complete'`, 10000);
      b.check('a backup without recordings keeps the ones on the device', JSON.stringify(await b.ev(VOICES)) === JSON.stringify({ 's1/0': 'audio/mp4:la la la', 's2/0': 'audio/mp4:mine' }));
      b.check('the painting, the stickers and the settings are back in play', await b.ev(`JSON.parse(localStorage.getItem('paintpots:v2:settings')).pieces === 9`) && await b.ev(`document.querySelectorAll('.game').length > 20`));
    },
  },
};
