// Every phrase the app can say, in both languages, for the recorded voices (see make.py).
//
//   node tools/voices/phrases.mjs            writes tools/out/phrases.json: { en: { key: text }, pt: { key: text } }
//   node tools/voices/phrases.mjs --new      lists the ones that have no recording yet
//
// It reads them from the page: every { en: '…', pt: '…' } pair, and below, the sentences the games put together from a
// line and a list. A game that puts together new ones needs a line here. One that's missed is only said by the iPad's own voice.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const game = (id) => fs.readFileSync(path.join(ROOT, 'games', id + '.js'), 'utf8');
// How the page looks a phrase up: the same words, whatever their capitals and last full stop. Its clipKey is this one.
const fromPage = (name, arg) => new Function(arg, 'return ' + new RegExp(`const ${name} = \\(${arg}\\) => (.+);`).exec(page)[1]);
export const clipKey = fromPage('clipKey', 's');
const theOne = fromPage('theOne', 'name');

// A list or an object written out in the source: const NAME = [ … ].
function lit(src, name) {
  const at = src.indexOf(`const ${name} = `);
  if (at < 0) throw new Error(`no const ${name}`);
  const from = at + `const ${name} = `.length;
  for (let end = src.indexOf(';', from); end > 0; end = src.indexOf(';', end + 1)) {
    try { return vm.runInNewContext('(' + src.slice(from, end) + ')'); } catch (e) { if (!(e instanceof Error) && e.name !== 'SyntaxError') throw e; if (e.name === 'ReferenceError') throw e; }
  }
  throw new Error(`const ${name} doesn't end`);
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const out = { en: new Map(), pt: new Map() };
// Of two ways to write the same phrase, the one with an exclamation mark sounds the happier.
function add(l, text) {
  const s = text.replace(/\s+/g, ' ').trim(), key = clipKey(s);
  if (!/[\p{L}\d]/u.test(key) || /[{}<>]/.test(s)) return;
  const had = out[l].get(key);
  if (!had || (s.endsWith('!') && !had.endsWith('!'))) out[l].set(key, s);
}
const both = (p) => { add('en', p.en); add('pt', p.pt); };
// One line with its blanks filled in, in both languages.
const line = (p, en, pt) => { add('en', cap(fill(p.en, en))); add('pt', cap(fill(p.pt, pt))); };

/* ---------- the pairs, as they stand ---------- */
const STR = `(?:'((?:[^'\\\\\\n]|\\\\.)*)'|"((?:[^"\\\\\\n]|\\\\.)*)")`;
const PAIR = new RegExp(`\\ben:\\s*${STR},\\s*pt:\\s*${STR}`, 'g');
const read = (a, b) => (a ?? b).replace(/\\u([0-9a-f]{4})/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, '$1');
const pairsIn = (src) => [...src.matchAll(PAIR)].map((m) => ({ en: read(m[1], m[2]), pt: read(m[3], m[4]) }));
const pairs = pairsIn(page), ids = fs.readdirSync(path.join(ROOT, 'games')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
// The games' own: whole, and with a blank in one, the sentences around it. Labels nobody says come along; they're short.
ids.forEach((id) => pairsIn(game(id)).forEach((p) => {
  if (/\{/.test(p.en)) { for (const l of ['en', 'pt']) p[l].split(/(?<=[.!?:]) +/).forEach((bit) => add(l, bit)); return; }
  if (/[.!?\u2026]$/.test(p.en) || p.en.length < 48) both(p);
}));
pairsIn(page.slice(page.indexOf('const PALETTE = ['), page.indexOf('const PALETTE = [') + 3000)).slice(0, 12).forEach(both);
pairsIn(/const UI = \{[\s\S]*?\n\};/.exec(page)[0]).filter((p) => /^(Hello|Mystery)/.test(p.en)).forEach(both);
const start = (en) => pairs.find((p) => p.en.startsWith(en)) || (() => { throw new Error(`no line starts with "${en}"`); })();

/* ---------- numbers ---------- */
const N = game('tea-count');
const { numWord } = vm.runInNewContext(`${/const EN1 = [\s\S]*?\n}\n/.exec(N)[0]}; ({ numWord })`);
const num = (n, fem) => ({ en: numWord(n, 'en'), pt: numWord(n, 'pt', fem) });
range(0, 100).forEach((n) => { both(num(n)); add('pt', numWord(n, 'pt', true)); });
const nums = (p, sets, fem = {}) => sets.forEach((v) => {
  const say = (l) => fill(p[l].replace(/\{(\w+)\} (cakes|bolos|amarelos)/g, (m, k, noun) => (v[k] === 1 ? `{${k}} ${noun.slice(0, -1)}` : m)),
    Object.fromEntries(Object.entries(v).map(([k, n]) => [k, numWord(n, l, fem === true || !!fem[k])])));
  add('en', cap(say('en'))); add('pt', cap(say('pt')));
});
const sums = (most, least = 0) => range(least, most).flatMap((a) => range(least, most).filter((b) => a + b <= most).map((b) => ({ a, b, c: a + b })));
const one = (k, a, b) => range(a, b).map((n) => ({ [k]: n }));

/* ---------- the hub, the pictures, the stickers ---------- */
const PT = JSON.parse(/\/\*PT\*\/([\s\S]*?)\/\*ENDPT\*\//.exec(page)[1]);
const pics = JSON.parse('[' + /\/\*PICS\*\/\[([\s\S]*?)\]\/\*END\*\//.exec(page)[1] + ']');
pics.forEach((p) => {
  const en = theOne(p.name), pt = PT.pictures[p.id];
  line(start('You colored {name}'), { name: en }, { name: pt });
  add('en', `It's ${en}!`);
  add('pt', `${/^(os|as) /.test(pt) ? 'São' : 'É'} ${pt}!`);
});
const art = JSON.parse(/\/\*ART\*\/([\s\S]*?)\/\*ENDART\*\//.exec(page)[1].replace(/^[^{]*/, '').replace(/[;\s]*$/, ''));
art.stickers.forEach((a) => { add('en', a.name + '!'); add('pt', cap(PT.stickers[a.id]) + '!'); });
const shelf = [...page.slice(0, page.indexOf('/*GAMES*/')).matchAll(/\b(?:name|title): \{ en: '((?:[^'\\]|\\.)*)', pt: '((?:[^'\\]|\\.)*)' \}/g)].map((m) => ({ en: read(m[1]), pt: read(m[2]) }));
for (const th of [...lit(page, 'THEMES'), lit(page, 'PHOTO_SHELF')]) { add('en', th.title); add('pt', (th.pt || [th.title])[0]); }
[4, 5, 6].forEach((n) => { add('en', `Level ${n}`); add('pt', `Nível ${n}`); });
shelf.filter((p) => !/\{/.test(p.en) && p.en.length < 60).forEach(both);   // tapped, a shelf says its name
const titles = ids.map((id) => {   // in its addGame(), or in its words at the top
  const s = game(id), at = s.lastIndexOf('addGame({'), re = /^  name: \{ en: ('[^\n]*?'|"[^\n]*?"), pt: ('[^\n]*?'|"[^\n]*?") \}/m, m = re.exec(s.slice(at)) || re.exec(s);
  if (!m) throw new Error(`no name in ${id}`);
  return m;
}).map((m) => ({ en: read(m[1].slice(1, -1)), pt: read(m[2].slice(1, -1)) }));
const builtIn = shelf.filter((p) => p.en.length < 22 && page.slice(page.indexOf('const BUILT_IN'), page.indexOf('const BUILT_IN') + 6000).includes(`'${p.en}'`));
[...titles, ...builtIn].forEach((name) => ['Try this one: {name}', "This one's new: {name}"].forEach((s) => line(start(s), { name: name.en }, { name: name.pt })));

/* ---------- letters: said by their names ---------- */
const NAMES = lit(page, 'LETTER_NAMES'), my = game('paint-my-name'), MARKS = lit(my, 'MARK_NAMES'), ACC = lit(my, 'ACCENTED');
const letters = { en: [], pt: [] }, spelt = { en: {}, pt: {} };   // spelt: what the voice is given when it isn't the phrase itself
for (const l of ['en', 'pt']) {
  letters[l] = Object.entries(NAMES[l]);
  Object.entries(ACC).forEach(([ch, [base, mark]]) => { if (ch === ch.toUpperCase()) letters[l].push([ch, `${NAMES[l][base]} ${MARKS[l][mark]}`]); });
  // The voice reads a letter's own sign ({A}) better than its name spelt out. The Portuguese one is given the name.
  letters[l].forEach(([ch, nm]) => {
    const sign = l === 'en' ? nm.replace(/^\w+( you)?/, `{${(ACC[ch] || [ch])[0]}}`) : nm.replace(/^ele\b/, 'éle').replace(/^esse\b/, 'ésse');
    for (const f of ['{x}', fill(start('Paint the letter')[l], { l: '{x}' }), fill(start('{w}! Well done')[l], { w: '{x}' })]) {
      const text = cap(fill(f, { x: nm }));
      add(l, text);
      if (sign !== nm) spelt[l][clipKey(text)] = fill(f, { x: sign });
    }
  });
  const family = lit(my, 'FAMILY')[l].map((w) => cap(w.toLowerCase())), little = lit(my, 'PICTURE_WORDS')[l].map(([w]) => w);
  [...family, ...little].forEach((w) => {
    const ch = w[0].toUpperCase(), of = letters[l].find(([x]) => x === ch)[1], f = start('{w} starts with')[l], text = cap(fill(f, { w, l: of }));
    add(l, text);
    spelt[l][clipKey(text)] = cap(fill(f, { w, l: l === 'en' ? `{${ch}}` : of.replace(/^ele$/, 'éle').replace(/^esse$/, 'ésse') }));
  });
  [...family, ...little].forEach((w) => ["Let's paint {w}", '{w}! Well done', 'You painted {w}'].forEach((s) => add(l, cap(fill(start(s)[l], { w })))));
}

/* ---------- the games that put a line together from their own lists ---------- */
{
  const s = game('arrow-trail'), I = Object.values(lit(s, 'ITEMS'));
  Object.values(lit(s, 'GOALS')).forEach((g) => line(start('Tap the arrows to drive'), { to: g.en }, { to: g.pt }));
  I.forEach((a) => { line(start('First {a}!'), { a: a.en }, { a: a.pt }); I.forEach((b) => a !== b && line(start('Pick up {a}'), { a: a.en, b: b.en }, { a: a.pt, b: b.pt })); });
  const H = Object.values(lit(game('hedge-maze'), 'ITEMS'));
  H.forEach((a) => { line(start('First {a}!'), { a: a.en }, { a: a.pt }); H.forEach((b) => a !== b && line(start('First {a}, then'), { a: a.en, b: b.en }, { a: a.pt, b: b.pt })); });
  [...lit(game('cupcake-grid'), 'TOPS'), ...lit(game('cupcake-grid'), 'CASES')].forEach(({ name: a }) => ['There is already {a} in this column', 'There is already {a} in this row'].forEach((t) => line(start(t), { a: a.en }, { a: a.pt })));
}
{
  const s = game('icing-pipes'), C = [...s.matchAll(/name: \{ en: '([^']+)', pt: '([^']+)', ptm: '([^']+)' \}/g)];
  C.forEach((a) => C.forEach((b) => a !== b && line(start('The {a} icing'), { a: a[1], b: b[1] }, { a: a[2], b: b[2], am: a[3], bm: b[3] })));
}
{
  const s = game('feelings-friends'), F = Object.values(lit(s, 'FEEL'));
  Object.values(lit(s, 'KINDS')).forEach((k) => {
    ['How does {who} feel', 'Now {who} feels better'].forEach((t) => line(start(t), { who: k.en }, { who: k.pt }));
    F.forEach((f) => line(start('{Who} is {feel}'), { Who: cap(k.en), feel: f.en }, { Who: cap(k.pt), feel: k.f ? f.ptf : f.pt }));
  });
}
{
  const W = lit(game('first-sound'), 'WORDS');
  for (const l of ['en', 'pt']) W[l].forEach(([w, , , , , spell]) => {
    add(l, w);
    ['Clap it on the drum: {w}', 'What rhymes with {w}', 'Which one starts like {w}', ...(spell ? ['Spell {w}'] : [])].forEach((t) => add(l, cap(fill(start(t)[l], { w }))));
  });
}
{
  const s = game('mix-a-color');
  [...s.matchAll(/lvl: \d, mix: .*?name: \{ en: '([^']+)', pt: '([^']+)' \}/g)].forEach((m) => ["Let's make {c}", 'You made {c}'].forEach((t) => line(start(t), { c: m[1] }, { c: m[2] })));
  const P = game('paint-drop'), at = P.indexOf('const PICTURES = [');
  [...P.slice(at, P.indexOf('\n];', at)).matchAll(/name: \{ en: '([^']+)', pt: '([^']+)' \}/g)].forEach((m) => line(start('You painted the {name}'), { name: m[1] }, { name: m[2] }));
  [...game('pixel-pictures').matchAll(/lv: \d, name: \{ en: '([^']+)', pt: '([^']+)' \}/g)].forEach((m) => line(start("It's {a}!"), { a: m[1] }, { a: m[2] }));
  [...game('shadow-fill').matchAll(/ a: \{ en: '([^']+)', pt: '([^']+)' \}/g)].forEach((m) => line(start("It's {a}!"), { a: m[1] }, { a: m[2] }));
  [...game('mirror-magic').matchAll(/(\w+): '([oa]s? [^']+)'/g)].forEach(([, id, pt]) => { const a = art.games['mirror-magic'].find((x) => x.id === id); if (a) line(start('You colored {name}'), { name: theOne(a.name) }, { name: pt }); });
}
{
  // Sticker Seek: "Find the crown, the unicorn and the dinosaur!", said in three bits
  const s = game('sticker-seek'), NM = Object.values(lit(s, 'NAMES')), K = Object.values(lit(s, 'KINDS')), many = { en: ['', '', 'two', 'three'], m: ['', '', 'dois', 'três'], f: ['', '', 'duas', 'três'] };
  const three = (en, pt) => { add('en', `Find ${en},`); add('pt', `Encontra ${pt},`); add('en', `and ${en}!`); add('pt', `e ${pt}!`); };
  NM.forEach(([w, ws, v, vs, g]) => {
    const en = 'the ' + w, pt = (g === 'f' ? 'a ' : 'o ') + v;
    three(en, pt);
    add('en', cap(en) + '!'); add('pt', cap(pt) + '!');
    add('en', cap(w) + '!'); add('pt', cap(v) + '!');
    add('en', `${/^[aeiou]/i.test(w) ? 'An' : 'A'} ${w}!`); add('pt', `${g === 'f' ? 'Uma' : 'Um'} ${v}!`);
    add('en', `Find three ${ws}!`); add('pt', `Encontra três ${vs}!`);
  });
  K.forEach((k) => range(1, 3).forEach((n) => {
    const en = n === 1 ? k.one[0] : `${many.en[n]} ${k.many[0]}`, pt = n === 1 ? k.one[1] : `${many[k.g][n]} ${k.many[1]}`;
    three(en, pt); add('en', cap(en) + '!'); add('pt', cap(pt) + '!'); add('en', `Find ${en}!`); add('pt', `Encontra ${pt}!`);
  }));
  Object.values(lit(s, 'SIZES')).forEach((z) => Object.values(lit(s, 'COLOURS')).forEach((c) => {
    add('en', `Find something ${z.en} and ${c.en}!`); add('pt', `Encontra uma coisa ${z.pt} e ${c.pt}!`);
    add('en', `Something ${z.en} and ${c.en}!`); add('pt', `Uma coisa ${z.pt} e ${c.pt}!`);
  }));
  // Picture Lotto: "Boat! Who has something that goes?"
  const L = game('picture-lotto');
  Object.values(lit(L, 'KINDS')).forEach((k) => { add('en', `Who has ${k.name.en}?`); add('pt', `Quem tem ${k.name.pt}?`); });
}
{
  const s = game('snail-parade');
  [...s.slice(s.indexOf('const SNAILS')).matchAll(/name: \{ en: '(\w+)', pt: '([\w-]+)' \}, shell/g)].forEach((m) => pairs.filter((p) => p.en.includes('{s} snail')).forEach((p) => line(p, { s: m[1] }, { s: m[2] })));
  const d = game('domino-train');
  [...d.slice(d.indexOf('const SIDES')).matchAll(/name: \{ en: '(\w+)', pt: '([\w-]+)' \}/g)].slice(0, 2).forEach((m) => line(start('{s}, your turn'), { s: m[1] }, { s: m[2] }));
}
{
  const s = game('teddy-clinic'), v = (n) => lit(s.replace(/, (PAW|HAND|FUR|HAIR) = /g, '; const $1 = '), n);
  [[v('PAW'), v('FUR')], [v('HAND'), v('HAIR')]].forEach(([paw, fur]) => { line(start('Ouch! My {paw}'), { paw: paw.en }, { paw: paw.pt }); line(start('My {fur} is all'), { fur: fur.en }, { fur: fur.pt }); });
  nums(start('{n} spoons'), one('n', 2, 5), true);
}
{
  const s = game('where-kitten'), T = Object.values(lit(s, 'THINGS')).map((t) => t.name), R = lit(s, 'RELS');
  const spot = (en, pt) => { line(start('Put the kitten {r}'), { r: en }, { r: pt }); line(start('Yes! {r}'), { r: cap(en) }, { r: cap(pt) }); };
  T.forEach((a) => Object.entries(R).forEach(([k, r]) => { if (k !== 'between') spot(fill(r.en, { a: a.en }), fill(r.pt, { d: a.de })); }));
  T.forEach((a) => T.forEach((b) => a !== b && spot(fill(R.between.en, { a: a.en, b: b.en }), fill(R.between.pt, { pa: a.pt, pb: b.pt }))));
}
{
  // Tea Party Counting, Cookie Peek, Bakery Scales, Snail Parade, Domino Train, Tiered Cake
  const apart = range(1, 20).flatMap((a) => range(1, 20).map((b) => ({ a, b }))).filter(({ a, b }) => Math.abs(a - b) >= (Math.max(a, b) > 10 ? 3 : 2));
  nums(start('{a} is more than'), apart.filter((v) => v.a > v.b));
  nums(start('{a} is less than'), apart.filter((v) => v.a < v.b));
  ['Yes! {n} cakes', '{n} cakes!', '{n}! The tray', '{n} each'].forEach((t) => nums(start(t), one('n', 1, 20)));
  nums(start('{b} more friends'), one('b', 2, 5));
  nums(start('{n} friends, {c} cups'), range(1, 10).map((n) => ({ n, c: n })), { c: true });
  nums(start('{a} pink and {b} yellow'), range(0, 5).map((a) => ({ a, b: 5 - a })));
  pairs.filter((p) => p.en === '{a} and {b} make {c}!').forEach((p) => nums(p, sums(12, 1)));
  nums(start('{a} and {b} make {c}, just'), sums(10, 1));
  nums(start('{a} and {b} make ten'), range(0, 10).map((a) => ({ a, b: 10 - a })));
  nums(start('{a} and {b} make six'), range(0, 6).map((a) => ({ a, b: 6 - a })));
  nums(start('{a}! Five and {b}'), range(6, 10).map((a) => ({ a, b: a - 5 })));
  ['{n} cookies!', '{n} were hiding'].forEach((t) => nums(start(t), one('n', 1, 20), true));
  ['The card has {n}', 'Weigh the flour', 'Now the sugar'].forEach((t) => nums(start(t), one('n', 1, 10), true));
  nums(start('{a} and {b} weigh'), sums(10, 1), true);
  nums(start('The cake and {k}'), range(2, 8).map((k) => ({ k, n: k + 4 })), true);
  nums(start('The table is {n}'), one('n', 2, 10));
}
// Look and Find Paintings, and the clay boat's cupcakes, which come as digits
{
  const C = lit(game('twin-paintings'), 'COUNT');
  C.en.forEach((en, i) => { if (!i) return;
    const pt = C.pt[i].toLowerCase();
    both({ en: `Find ${en.toLowerCase()} differences!`, pt: `Encontra ${pt} diferenças!` });
    both({ en: `${en} things changed! Find them!`, pt: `Mudaram ${pt} coisas! Encontra-as!` });
  });
  const digits = (p, n) => { for (const l of ['en', 'pt']) { const text = fill(p[l], { n }); add(l, text); spelt[l][clipKey(text)] = cap(fill(p[l], { n: numWord(n, l) })); } };
  range(0, 20).forEach((n) => digits({ en: '{n}', pt: '{n}' }, n));
  range(2, 12).forEach((n) => digits(start('The clay boat carried'), n));
}
both({ en: 'Your jewelry box', pt: 'A tua caixa de joias' });
// What the tests heard that isn't covered above (tools/voices/heard.json).
const heard = path.join(ROOT, 'tools', 'voices', 'heard.json');
if (fs.existsSync(heard)) { const h = JSON.parse(fs.readFileSync(heard, 'utf8')); for (const l of ['en', 'pt']) h[l].forEach((s) => add(l, s)); }

// In the order they were added: the sentences first, then the long lists of sums.
export const phrases = { en: Object.fromEntries(out.en), pt: Object.fromEntries(out.pt) };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--new')) {
    const V = JSON.parse(/\/\*VOICE\*\/(.*?)\/\*ENDVOICE\*\//.exec(page)[1]);
    for (const l of ['en', 'pt']) {
      const has = {};
      for (const v of V[l]) { const b = fs.readFileSync(path.join(ROOT, 'voice', `${l}-${v}.bin`)); Object.assign(has, JSON.parse(b.subarray(4, 4 + b.readUInt32BE(0)).toString())); }
      const miss = Object.entries(phrases[l]).filter(([k]) => !Object.hasOwn(has, k));
      console.log(`${l}: ${Object.keys(phrases[l]).length} phrases, ${miss.length} without a recording`);
      miss.slice(0, 40).forEach(([, s]) => console.log('  ' + s));
    }
  } else {
    fs.mkdirSync(path.join(ROOT, 'tools', 'out'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'tools', 'out', 'phrases.json'), JSON.stringify({ ...phrases, spelt }, null, 1));
    console.log(`${Object.keys(phrases.en).length} English phrases, ${Object.keys(phrases.pt).length} Portuguese, in tools/out/phrases.json`);
  }
}
