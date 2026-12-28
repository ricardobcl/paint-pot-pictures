// The recorded voice (index.html, "speech"): opened from this computer, the app only uses it with ?voice in the address.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOICE = JSON.parse(/\/\*VOICE\*\/(.*?)\/\*ENDVOICE\*\//.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))[1]);
// Which recording is which: { 'file size:start': 'language:phrase' }, as the page cuts them out of the files.
const NAMES = {}, FILES = { en: [], pt: [] };
for (const l of ['en', 'pt']) for (const v of VOICE[l]) {
  const f = path.join('voice', `${l}-${v}.bin`), b = fs.readFileSync(path.join(ROOT, f)), n = b.readUInt32BE(0);
  FILES[l].push(f);
  for (const [k, [at]] of Object.entries(JSON.parse(b.subarray(4, 4 + n).toString()))) NAMES[`${b.length}:${4 + n + at}`] = `${l}:${k}`;
}
// What the page plays: __cut, the recordings it took out of a file; __on, those playing now; __ends, how many ended by
// themselves, and __cuts, were stopped; __said, what was left to the iPad's own voice.
const SPY = `(() => {
  const names = ${JSON.stringify(NAMES)}, bufs = new WeakSet(), slice = Blob.prototype.slice;
  Object.assign(window, { __cut: [], __said: [], __on: 0, __most: 0, __ends: 0, __cuts: 0, __starts: 0 });
  Blob.prototype.slice = function (from, to, ...more) { const k = names[this.size + ':' + from]; if (k) __cut.push(k); return slice.call(this, from, to, ...more); };
  const decode = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (...a) { return decode.apply(this, a).then((b) => { bufs.add(b); return b; }); };
  const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (...a) {
    if (bufs.has(this.buffer)) { __starts++; __on++; __most = Math.max(__most, __on); this.__on = true;
      this.addEventListener('ended', () => { if (this.__on) { this.__on = false; __on--; __ends++; } }); }
    return start.apply(this, a);
  };
  P.stop = function (...a) { if (this.__on) { this.__on = false; __on--; __cuts++; } return stop.apply(this, a); };
  const speak = speechSynthesis.speak;
  speechSynthesis.speak = (u) => { if (u.text.trim()) __said.push(u.lang + ':' + u.text); return speak.call(speechSynthesis, u); };
})()`;
const see = (b) => b.ev(`({ cut: __cut, said: __said, on: __on, most: __most, ends: __ends, cuts: __cuts, starts: __starts })`);
const KEPT = `caches.open('paint-pot-voice').then((c) => c.keys()).then((k) => k.map((r) => new URL(r.url).pathname.slice(1)).sort().join())`;
const all = (l) => FILES[l].slice().sort().join();
const tap = async (b, sel, n = 0) => { const p = await b.at(sel, n); await b.tap(p.x, p.y); };
const spy = (b) => b.send('Page.addScriptToEvaluateOnNewDocument', { source: SPY });
// Opened from this computer, the app starts with the sound off.
const soundOn = (b) => tap(b, '.screen:not([hidden]) .sound');
const settings = (lang) => `localStorage.clear(); localStorage.setItem('paintpots:v2:settings', JSON.stringify({ lang: '${lang}', sound: true }))`;
// The first screen, with the sound turned on by a tap, and her language's recordings all there.
async function hub(b, lang = 'en', { wait = true } = {}) {
  await b.open('');
  await b.ev(settings(lang));
  await b.open(`?voice=${Math.random()}`);
  await b.showing('hub', 10000);
  await soundOn(b);
  if (wait) await b.until(`${KEPT}.then((s) => s.includes('${all(lang)}'))`, 20000);
  await sleep(150);
}

export default {
  voice: {
    about: 'The recorded voice: it comes once and is kept, says a phrase, one at a time, stops for the next one and for the sound button, leaves what has no recording to the iPad\'s voice, and changes with the language',
    quick: true,
    async run(b) {
      await b.ipad();
      await spy(b);
      const asked = [];
      await b.send('Network.enable');
      b.on('Network.requestWillBeSent', (e) => { if (/\/voice\//.test(e.request.url)) asked.push(new URL(e.request.url).pathname.slice(1)); });
      b.check('there are recordings in both languages', FILES.en.length > 0 && FILES.pt.length > 0, JSON.stringify(VOICE));

      await hub(b);
      b.check('her language\'s files come, one after another, and are kept', (await b.ev(KEPT)) === all('en') && asked.join() === FILES.en.join(), asked.join(' '));
      await tap(b, '.shelf-say', 1);
      const heard = await b.until(`__starts === 1`, 3000) >= 0, a = await see(b);
      const name = await b.ev(`document.querySelectorAll('.shelf-say')[1].textContent.trim().toLowerCase()`);
      b.check('a shelf tapped says its name with the recorded voice, not the iPad\'s', heard && a.cut.length === 1 && a.cut[0] === 'en:' + name && !a.said.length, JSON.stringify([name, a]));
      await tap(b, '.shelf-say', 0);
      await b.until(`__starts === 2`, 3000);
      const c = await see(b);
      b.check('the next phrase stops the one before', c.cuts === 1 && c.on === 1 && c.most === 1, JSON.stringify(c));
      const over = await b.until(`__ends === 1 && __on === 0`, 6000) >= 0;
      b.check('and it plays to its end', over, JSON.stringify(await see(b)));

      await tap(b, '.shelf-say', 1);
      await b.until(`__starts === 3`, 3000);
      await soundOn(b);   // off, this time
      await b.frames(3);
      const off = await see(b);
      await tap(b, '.shelf-say', 0);
      await sleep(500);
      const still = await see(b);
      b.check('the sound button stops it, and then nothing is said', off.on === 0 && off.cuts === 2 && still.starts === 3 && !still.said.length, JSON.stringify([off, still]));

      // the paint pot: "Hello!", then the game it offers
      await soundOn(b);
      const from = await see(b);
      await tap(b, '#mascot');
      await b.until(`__starts >= ${from.starts + 2}`, 4000);
      const pot = await see(b), more = pot.cut.slice(from.cut.length);
      b.check('the paint pot\'s two sentences are two recordings, one after the other', more.length === 2 && more[0] === 'en:hello' && /^en:(try this one|this one's new): /.test(more[1]) && !pot.said.length, JSON.stringify(more.concat(pot.said)));
      const n0 = asked.length;

      // the other language, from the settings she already has
      await hub(b, 'pt');
      await tap(b, '.shelf-say', 1);
      await b.until(`__starts === 1`, 3000);
      const p = await see(b);
      b.check('in Portuguese it\'s the Portuguese voice', p.cut.length === 1 && p.cut[0].startsWith('pt:') && !p.said.length, JSON.stringify(p));
      b.check('and its files came once', asked.slice(n0).filter((f) => f.startsWith('voice/pt')).join() === FILES.pt.join(), asked.slice(n0).join(' '));
    },
  },
  'voice-kept': {
    about: 'The recorded voice without Wi-Fi: it speaks from what was kept, files from an older version go, and with nothing kept the iPad\'s own voice speaks',
    quick: true,
    async run(b) {
      await b.ipad();
      await spy(b);
      await hub(b);
      await b.ev(`caches.open('paint-pot-voice').then((c) => c.put('/voice/en-00000000.bin', new Response('old')))`);
      await b.send('Network.enable');
      const block = (on) => b.send('Network.setBlockedURLs', { urls: on ? ['*/voice/*'] : [] });
      await block(true);
      await b.reload();
      await b.showing('hub', 10000);
      await soundOn(b);
      await b.until(`${KEPT}.then((s) => s === '${all('en')}')`, 10000);
      await tap(b, '.shelf-say', 1);
      await b.until(`__starts === 1`, 3000);
      const a = await see(b);
      b.check('it speaks with no network', a.starts === 1 && !a.said.length, JSON.stringify(a));
      b.check('the file of an older version is gone', (await b.ev(KEPT)) === all('en'), await b.ev(KEPT));

      await b.ev(`caches.delete('paint-pot-voice')`);
      await b.reload();
      await b.showing('hub', 10000);
      await soundOn(b);
      await sleep(400);
      await tap(b, '.shelf-say', 1);
      await b.until(`__said.length > 0`, 3000);
      const c = await see(b);
      b.check('with nothing kept and no network, the iPad\'s voice speaks', c.starts === 0 && c.said.length === 1 && c.said[0].startsWith('en'), JSON.stringify(c));
      b.takeErrors();   // the files the network refused

      // half a file: not a list, and not kept
      await block(false);
      await b.ev(`caches.open('paint-pot-voice').then((c) => c.put('/${FILES.en[0]}', new Response('oops')))`);
      await b.reload();
      await b.showing('hub', 10000);
      await soundOn(b);
      await b.until(`${KEPT}.then((s) => !s.includes('${FILES.en[0]}'))`, 8000);
      await tap(b, '.shelf-say', 1);
      const d = await b.until(`__said.length === 1 || __starts === 1`, 3000) >= 0;
      b.check('a kept file that can\'t be read is thrown away, and something still speaks', d && !(await b.ev(KEPT)).includes(FILES.en[0]), await b.ev(KEPT));
      await b.reload();
      await b.showing('hub', 10000);
      await soundOn(b);
      const back = await b.until(`${KEPT}.then((s) => s === '${all('en')}')`, 15000) >= 0;
      b.check('the next time, it comes again', back, await b.ev(KEPT));
    },
  },
  'voice-games': {
    about: 'The recorded voice in the games: one that waits for its words goes on when they end, a name typed in is said by the iPad\'s voice, and Picture Lotto says a word in the other language',
    quick: true,
    async run(b) {
      await b.ipad();
      await spy(b);
      await hub(b);
      await b.ev(`location.hash = '#echo-bells'`);
      await b.until(`__starts >= 1`, 6000);
      const t0 = Date.now();
      await b.until(`__ends >= 1 && __on === 0`, 8000);
      const said = Date.now() - t0, went = await b.until(`[...document.querySelectorAll('#game-echo-bells .lit')].length > 0`, 3000);
      b.check('Echo Bells plays its tune once the words are over', went >= 0 && went < 2500, `words ${said} ms, tune ${went} ms after; ${JSON.stringify(await see(b))}`);

      await b.ev(`localStorage.setItem('paintpots:v2:game:paint-my-name:names', '["Zuzu"]'); localStorage.setItem('paintpots:v2:game:paint-my-name:level', '5')`);
      await b.ev(`location.hash = '#paint-my-name'`);
      await b.until(`__said.some((s) => /Zuzu/.test(s))`, 5000);
      const z = await see(b);
      b.check('a name typed in is said by the iPad\'s voice', z.said.some((s) => /Zuzu/.test(s)), JSON.stringify(z));

      await b.ev(`const K = 'paintpots:v2:game:picture-lotto:'; localStorage.setItem(K + 'level', '6'); localStorage.setItem(K + 'next6', '"lang"')`);
      // an iPad with a voice for each language, so the round in the other one starts before its recordings are here
      await b.ev(`speechSynthesis.getVoices = () => [{ lang: 'en-GB', name: 'E' }, { lang: 'pt-PT', name: 'P' }]; location.hash = '#picture-lotto'`);
      await b.until(`!!document.querySelector('#game-picture-lotto .play-stage')?.dataset.phase`, 8000);
      await b.until(`${KEPT}.then((s) => s.includes('${all('pt')}'))`, 15000);
      await sleep(500);
      const mode = await b.ev(`document.querySelector('#game-picture-lotto .play-stage').dataset.mode`);
      await b.ev(`__cut.length = 0`);
      await tap(b, '#game-picture-lotto .pl-card');
      await b.until(`__cut.some((k) => k.startsWith('pt:'))`, 6000);
      const l = await see(b);
      b.check('Picture Lotto says the word in the other language', mode === 'lang' && l.cut.some((k) => k.startsWith('pt:')) && l.starts > 0, `${mode} ${JSON.stringify(l)}`);
    },
  },
  'voice-turns': {
    about: 'Phrases a game says by itself don\'t cut each other short: the snail hops when its number has been said, and the lab\'s next question waits for the answer',
    quick: true,
    async run(b) {
      await b.ipad();
      await spy(b);
      await hub(b, 'pt');
      // the friendly snail's turn, up among the long numbers
      const K = 'paintpots:v2:game:snail-parade:';
      await b.ev(`localStorage.setItem('${K}level', '100'); localStorage.setItem('${K}players', '1'); __cut.length = 0; __cuts = __ends = 0;
        localStorage.setItem('${K}game', JSON.stringify({ level: 100, pos: [52, 66], turn: 1, specials: {}, goal: 101, over: false })); location.hash = 'snail-parade'`);
      const D = `document.querySelector('#game-snail-parade .play-stage').dataset`;
      await b.until(`${D}.phase === 'choose'`, 12000);
      const back = await b.until(`${D}.phase === 'roll' && ${D}.turn === '0'`, 40000), s = await see(b);
      b.check('on its turn the friendly snail says every number to the end', back >= 0 && s.cuts === 0 && s.ends >= 3, `${back} ms, ${JSON.stringify(s)}`);

      await b.ev(`localStorage.setItem('paintpots:v2:game:little-lab:level', '5'); location.hash = 'little-lab'`);
      const L = `document.querySelector('#game-little-lab .play-stage')?.dataset`, quiet = `__on === 0`;
      await b.until(`${L}?.board && ${L}.calm === '1'`, 8000);
      await sleep(700);
      await b.until(quiet, 8000);
      await b.ev(`__cut.length = 0; __cuts = __starts = __ends = 0`);
      const at = await b.ev(`(() => { const s = document.querySelector('#game-little-lab .play-stage'), r = s.getBoundingClientRect(), [x, y] = JSON.parse(s.dataset.trays).float; return { x: r.left + x, y: r.top + y }; })()`);
      await b.tap(at.x, at.y);
      const next = await b.until(`__cut.length >= 3 && ${quiet}`, 14000), l = await see(b);
      b.check('the lab says what it did to the end, then asks about the next thing', next >= 0 && l.cuts === 0 && l.ends === l.starts, `${next} ms, ${JSON.stringify(l)}`);
    },
  },
};
