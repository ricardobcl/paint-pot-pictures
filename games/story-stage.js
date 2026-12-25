// games/story-stage.js: Story Stage. She tells a story in pictures: for each one a scene, with the princess and stickers
// moved about like puppets, and, if she likes, her own voice. "Play the show" opens the curtains on each picture in
// turn. Level 4 is one picture; 5 is first, then, end; 6 asks for a problem and how it's solved, and adds a puzzle of
// mixed-up pictures to put back in story order. Stories are kept on the iPad; voices stay in its IndexedDB.
const saved = gameStore('story-stage');
let S = null;   // this game's state once built

const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const COUNT = { 4: 1, 5: 3, 6: 3 };
const MAX_STORIES = 24, MAX_ITEMS = 14, MAX_REC = 20000;
const PRINCESS_H = 46;   // the princess's height at size 1, in scene units (a scene is 100 x 75)
const STICK = 22;        // a sticker's longer side at size 1
const SEQS = ['flower', 'snowman', 'chick', 'icecream', 'day'];
const CAN_REC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

const T = {
  lv4: { en: 'One picture', pt: 'Uma imagem' },
  lv5: { en: 'Three pictures: first, then, the end', pt: 'Três imagens: primeiro, depois, o fim' },
  lv6: { en: 'Three pictures: a problem and how it is solved; and a picture puzzle', pt: 'Três imagens: um problema e como se resolve; e um puzzle' },
  stories: { en: 'My stories', pt: 'As minhas histórias' },
  play: { en: 'Play the show', pt: 'Ver o espetáculo' },
  puzzle: { en: 'Picture puzzle', pt: 'Puzzle de imagens' },
  panel: { en: 'Picture {n}', pt: 'Imagem {n}' },
  scene: { en: 'Change the place', pt: 'Mudar o sítio' },
  princess: { en: 'The princess', pt: 'A princesa' },
  mic: { en: 'Tell it with your voice', pt: 'Contar com a tua voz' },
  stop: { en: 'Stop', pt: 'Parar' },
  listen: { en: 'Listen', pt: 'Ouvir' },
  askText: { en: 'Tell this picture in your own voice? The recording stays on this iPad.', pt: 'Contar esta imagem com a tua voz? A gravação fica neste iPad.' },
  askSay: { en: 'Do you want to tell this part with your voice?', pt: 'Queres contar esta parte com a tua voz?' },
  yes: { en: 'Yes', pt: 'Sim' },
  no: { en: 'No, thanks', pt: 'Não, obrigado' },
  smaller: { en: 'Smaller', pt: 'Mais pequeno' },
  bigger: { en: 'Bigger', pt: 'Maior' },
  flip: { en: 'Turn around', pt: 'Virar' },
  remove: { en: 'Take it off', pt: 'Tirar' },
  pickPlace: { en: 'Pick a place for your story!', pt: 'Escolhe um sítio para a tua história!' },
  bring: { en: 'Now bring the princess!', pt: 'Agora traz a princesa!' },
  p5: [{ en: 'What happens first?', pt: 'O que acontece primeiro?' }, { en: 'And then?', pt: 'E depois?' }, { en: 'How does it end?', pt: 'Como é que acaba?' }],
  p6: [{ en: 'How does the story start?', pt: 'Como começa a história?' }, { en: 'Uh-oh! What goes wrong?', pt: 'Oh não! O que corre mal?' }, { en: 'How do they make it right?', pt: 'Como é que resolvem?' }],
  start: { en: 'The show is starting!', pt: 'O espetáculo vai começar!' },
  end: { en: 'The End', pt: 'Fim' },
  bravo: { en: 'Bravo! What a story!', pt: 'Bravo! Que história!' },
  again: { en: 'Play again', pt: 'Ver outra vez' },
  newStory: { en: 'New story', pt: 'Nova história' },
  close: { en: 'Close', pt: 'Fechar' },
  order: { en: 'Put the pictures in order!', pt: 'Põe as imagens por ordem!' },
  ordered: { en: 'Just right!', pt: 'Muito bem!' },
  another: { en: 'Another puzzle', pt: 'Outro puzzle' },
  back: { en: 'My story', pt: 'A minha história' },
  card: { en: 'A picture', pt: 'Uma imagem' },
  slot: { en: 'Place {n}', pt: 'Lugar {n}' },
};

/* ---------- little pictures for buttons ---------- */
const SV = (d, vb = '0 0 40 40') => `<svg viewBox="${vb}" aria-hidden="true">${d}</svg>`;
const LINE = 'stroke="#2A3350" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const ICONS = {
  book: svg('<path d="M4 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>'),
  play: SV(`<path d="M14 9l17 11-17 11z" fill="#fff" ${LINE}/>`),
  stop: SV(`<rect x="12" y="12" width="16" height="16" rx="3" fill="#fff" ${LINE}/>`),
  mic: SV(`<rect x="14" y="5" width="12" height="20" rx="6" fill="#fff" ${LINE}/><path d="M9 19a11 11 0 0 0 22 0M20 30v5M14 35h12" fill="none" ${LINE}/>`),
  listen: SV(`<path d="M7 15h6l8-7v24l-8-7H7z" fill="#fff" ${LINE}/><path d="M26 14a8 8 0 0 1 0 12M30 10a13 13 0 0 1 0 20" fill="none" ${LINE}/>`),
  scene: SV(`<rect x="5" y="8" width="30" height="24" rx="4" fill="#BFE6FF" ${LINE}/><path d="M5 26l9-9 7 7 5-5 9 9v1a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#7CC45C" ${LINE}/><circle cx="28" cy="15" r="3.4" fill="#FFD447" ${LINE}/>`),
  puzzle: SV(`<rect x="4" y="9" width="10" height="8" rx="2" fill="#FFD447" ${LINE}/><rect x="15" y="9" width="10" height="8" rx="2" fill="#7FD1FF" ${LINE}/><rect x="26" y="9" width="10" height="8" rx="2" fill="#FF8FB8" ${LINE}/><path d="M9 25l4 5 8-9" fill="none" ${LINE}/><circle cx="30" cy="27" r="5" fill="#57C15A" ${LINE}/>`),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  yes: SV(`<path d="M10 21l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  no: SV(`<path d="M12 12l16 16M28 12 12 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
  plus: SV(`<path d="M20 9v22M9 20h22" fill="none" stroke="#2A3350" stroke-width="4" stroke-linecap="round"/>`),
};
// The pictures for level 6's three parts: a sunrise (the start), a storm cloud (the problem), a heart (it's solved).
const ROLES = [
  SV(`<path d="M4 30h32" ${LINE}/><path d="M9 30a11 11 0 0 1 22 0z" fill="#FFD447" ${LINE}/><path d="M20 9v5M8 15l3.5 3.5M32 15l-3.5 3.5M3 22h4M33 22h4" fill="none" stroke="#FFB000" stroke-width="2.6" stroke-linecap="round"/>`),
  SV(`<path d="M11 25a7 7 0 0 1 1-14 9 9 0 0 1 17 2 6 6 0 0 1 0 12z" fill="#A9B4CC" ${LINE}/><path d="M21 23l-4 7h5l-3 7" fill="none" stroke="#FFB000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  SV(`<path d="M20 34C7 26 4 18 9 12c4-4 9-2 11 2 2-4 7-6 11-2 5 6 2 14-11 22z" fill="#FF6FA0" ${LINE}/><path d="M31 5l1.3 3.3 3.3 1.3-3.3 1.3L31 14.2l-1.3-3.3-3.3-1.3 3.3-1.3z" fill="#FFD447"/>`),
];
function levelIcon(n) {
  const frame = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${fill}" stroke="#2A3350" stroke-width="2"/>`;
  if (n === 4) return SV(frame(6, 9, 28, 22, '#BFE6FF') + `<circle cx="20" cy="22" r="5" fill="#FF8FB8" stroke="#2A3350" stroke-width="1.8"/>`);
  if (n === 5) return SV(frame(2, 13, 11, 14, '#FFE3EC') + frame(14.5, 13, 11, 14, '#BFE6FF') + frame(27, 13, 11, 14, '#E2F5D5'));
  return SV(frame(2, 15, 11, 14, '#FFE3EC') + frame(14.5, 15, 11, 14, '#C9CFDD') + frame(27, 15, 11, 14, '#E2F5D5') + `<path d="M20 3l1.6 3.6 3.9.6-2.9 2.6.8 3.8L20 11.7l-3.4 1.9.8-3.8-2.9-2.6 3.9-.6z" fill="#FFD447" stroke="#2A3350" stroke-width="1.4" stroke-linejoin="round"/>`);
}

/* ---------- stories: made, checked when read back, kept ---------- */
const sceneIds = () => ART_DATA.scenes.map((s) => s.id);
const blankPanel = () => ({ scene: null, items: [], v: 0 });
const newId = () => 'st' + Date.now().toString(36) + ((Math.random() * 1296) | 0).toString(36);
function freshStory(lvl) { return { id: newId(), lvl, panels: Array.from({ length: COUNT[lvl] }, blankPanel) }; }
function goodItem(o) {
  if (!o || typeof o !== 'object' || !Number.isFinite(o.x) || !Number.isFinite(o.y)) return null;
  if (o.k !== 'p' && !(o.k === 's' && STICKS.has(o.id))) return null;
  return { k: o.k, id: o.k === 'p' ? 'princess' : o.id, x: Math.max(0, Math.min(100, o.x)), y: Math.max(0, Math.min(75, o.y)),
    s: Number.isFinite(o.s) ? Math.max(0.4, Math.min(2.5, o.s)) : 1, f: !!o.f };
}
function goodStory(o) {
  if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !/^[\w-]{1,40}$/.test(o.id)) return null;
  const lvl = [4, 5, 6].includes(o.lvl) ? o.lvl : 4, ids = sceneIds();
  const panels = (Array.isArray(o.panels) ? o.panels : []).slice(0, COUNT[lvl]).map((p) => ({
    scene: p && ids.includes(p.scene) ? p.scene : null,
    items: (p && Array.isArray(p.items) ? p.items : []).map(goodItem).filter(Boolean).slice(0, MAX_ITEMS),
    v: p && p.v === 1 ? 1 : 0,
  }));
  while (panels.length < COUNT[lvl]) panels.push(blankPanel());
  // one princess to a picture
  panels.forEach((p) => { let seen = false; p.items = p.items.filter((it) => it.k !== 'p' || (!seen && (seen = true))); });
  return { id: o.id, lvl, panels };
}
const panelEmpty = (p) => !p.scene && !p.items.length && !p.v;
const storyEmpty = (st) => st.panels.every(panelEmpty);
function load() {
  const level = [4, 5, 6].includes(saved.get('level')) ? saved.get('level') : 4;
  const list = saved.get('stories', []);
  const stories = (Array.isArray(list) ? list : []).map(goodStory).filter(Boolean)
    .filter((st, i, a) => a.findIndex((x) => x.id === st.id) === i).slice(0, MAX_STORIES + 1);   // and the new one, with nothing in it yet
  const curId = saved.get('current');
  let story = stories.find((st) => st.id === curId);
  if (!story) { story = freshStory(level); stories.unshift(story); }
  const pi = Number.isInteger(saved.get('panel')) ? Math.max(0, Math.min(story.panels.length - 1, saved.get('panel'))) : 0;
  return { level: story.lvl, stories, story, pi };
}
// Room for a new story once it has something in it: the one not opened for the longest goes, never the open one.
function makeRoom() {
  if (storyEmpty(S.story)) return;
  const others = S.stories.filter((st) => st !== S.story && !storyEmpty(st));
  while (others.length >= MAX_STORIES) {
    const st = others.pop();
    S.stories = S.stories.filter((x) => x !== st);
    dropVoices(st);
  }
}
let saveTimer = 0;
function save(now) {
  clearTimeout(saveTimer);
  if (S) makeRoom();
  const write = () => {
    if (!S) return;
    saved.set('level', S.level);
    saved.set('current', S.story.id);
    saved.set('panel', S.pi);
    saved.set('stories', S.stories.filter((st) => st === S.story || !storyEmpty(st)));
  };
  if (now) write(); else saveTimer = setTimeout(write, 250);
  if (S) mark();
}
// What is going on, on the screen element, for tests: data-level, data-panel, data-panels (each one's scene and puppets,
// as scene:count), data-stories, data-show, data-puzzle.
function mark() {
  const d = S.el.screen.dataset;
  d.level = S.level;
  d.panel = S.pi;
  d.panels = S.story.panels.map((p) => `${p.scene || '-'}:${p.items.length}${p.v ? ':v' : ''}`).join(',');
  d.stories = S.stories.filter((st) => !storyEmpty(st)).length;
  d.show = S.show ? S.show.stage : '';
  d.puzzle = S.pz ? (S.pz.done ? 'done' : 'on') : '';
}

/* ---------- voices: in IndexedDB on the iPad (or just in memory where it isn't there); never sent anywhere ---------- */
const memVoices = new Map();
const voiceChecked = new WeakSet();   // pictures whose kept voice was looked for this visit
let dbWait = null;
function voiceDb() {
  // opened (version v, or whatever is there), with its store made if it's missing
  const open = (v, res, tries) => {
    try {
      const r = v ? indexedDB.open('paintpots-story-stage', v) : indexedDB.open('paintpots-story-stage');
      r.onupgradeneeded = () => { try { if (!r.result.objectStoreNames.contains('voices')) r.result.createObjectStore('voices'); } catch (e) { /* made already */ } };
      r.onsuccess = () => {
        const db = r.result;
        if (db.objectStoreNames.contains('voices')) { db.onclose = db.onversionchange = () => { db.close(); dbWait = null; }; res(db); return; }
        const next = db.version + 1;
        db.close();
        if (tries > 0) open(next, res, tries - 1); else res(null);
      };
      r.onerror = (e) => { e.preventDefault(); res(null); };
      r.onblocked = () => res(null);
    } catch (e) { res(null); }
  };
  if (!dbWait) dbWait = new Promise((res) => open(0, res, 2));
  return dbWait;
}
const voiceKey = (story, i) => `${story.id}/${i}`;
// f makes a request of the kept voices, and this resolves to its result. Safari can lose the database while the iPad is
// away: the second try opens it again. It throws if that fails too.
async function askVoices(mode, f, tries = 2) {
  const db = await voiceDb();
  try {
    return await new Promise((res, rej) => {
      const tx = db.transaction('voices', mode), r = f(tx.objectStore('voices'));
      tx.oncomplete = () => res(r.result);
      tx.onerror = tx.onabort = (e) => { e.preventDefault(); rej(tx.error); };
    });
  } catch (e) {
    dbWait = null;
    if (db) db.close();
    if (tries < 2) throw e;
    return askVoices(mode, f, tries - 1);
  }
}
// Resolves once the voice is kept: in IndexedDB when it can be, else just in memory for this visit.
async function putVoice(key, blob) {
  memVoices.set(key, blob);
  try { await askVoices('readwrite', (st) => st.put(blob, key)); } catch (e) { /* only in memory */ }
}
// A kept voice: null when there is none, undefined when that can't be told now (it may well be there).
async function getVoice(key) {
  if (memVoices.has(key)) return memVoices.get(key);
  try {
    const b = await askVoices('readonly', (st) => st.get(key));
    return b instanceof Blob ? b : null;
  } catch (e) { return undefined; }
}
async function dropVoices(story) {
  const keys = story.panels.map((_, i) => voiceKey(story, i));
  keys.forEach((k) => memVoices.delete(k));
  const db = await voiceDb();
  if (!db) return;
  try { const tx = db.transaction('voices', 'readwrite'); tx.onerror = (e) => e.preventDefault(); keys.forEach((k) => tx.objectStore('voices').delete(k)); } catch (e) { /* nothing to drop */ }
}

/* ---------- drawing pictures: scenes and puppets, from small cached copies ---------- */
const sprites = new Map();
function sprite(kind, id, w, h) {
  w = Math.max(4, Math.round(w));
  h = Math.max(4, Math.round(h));
  const key = `${kind}:${id}:${w}x${h}`;
  let cv = sprites.get(key);
  if (!cv) {
    if (sprites.size > 120) { sprites.forEach((c) => { c.width = c.height = 0; }); sprites.clear(); }
    cv = document.createElement('canvas');
    if (kind === 'p') drawDressInto(cv, S.pick, [0, 0, DU.box[0], DU.box[1]], w, h);
    else if (kind === 's') paintSticker(cv, STICKS.get(id), w, h, false);
    else {
      const art = kind === 'scene' ? ART_DATA.scenes.find((x) => x.id === id) : seqArt(id), c = fitCanvas(cv, w, h);
      if (art) { c.scale(w / art.box[0], h / art.box[1]); c.beginPath(); c.rect(0, 0, art.box[0], art.box[1]); c.clip(); drawArt(c, art, art, null, Math.max(0.35, 1.2 / (w / art.box[0]))); }
    }
    sprites.set(key, cv);
  }
  return cv;
}
const seqArt = (id) => ((ART_DATA.games && ART_DATA.games['story-stage']) || []).find((a) => a.id === id);
// A puppet's size on a picture k px per scene unit.
function itemSize(it, k) {
  if (it.k === 'p') { const h = PRINCESS_H * it.s * k; return [(h * DU.box[0]) / DU.box[1], h]; }
  const d = stickerDims(STICKS.get(it.id)), L = STICK * it.s * k;
  return d.w >= d.h ? [L, (L * d.h) / d.w] : [(L * d.w) / d.h, L];
}
// A whole picture into c at (0, 0), w x h (4:3). bob: a time, to make the puppets sway as in the show.
function drawPanel(c, p, w, h, bob) {
  const k = w / 100;
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  if (p.scene) c.drawImage(sprite('scene', p.scene, w, h), 0, 0, w, h);
  else { c.fillStyle = '#F4F1FA'; c.fillRect(0, 0, w, h); }
  p.items.forEach((it, i) => {
    const [iw, ih] = itemSize(it, k), sp = sprite(it.k, it.id, iw, ih);
    c.save();
    c.translate(it.x * k, it.y * k + (bob ? Math.sin(bob / 380 + i * 1.7) * k * 0.9 : 0));
    if (bob) c.rotate(Math.sin(bob / 520 + i) * 0.05);
    if (it.f) c.scale(-1, 1);
    c.drawImage(sp, -iw / 2, -ih / 2, iw, ih);
    c.restore();
  });
  c.restore();
}
// Red velvet curtains: open is 0 (shut) to 1 (drawn back to the sides). Over x, y, w, h of c.
function drawCurtains(c, x, y, w, h, open) {
  const half = w / 2, cw = half * (1 - 0.86 * open) + 4, fold = Math.max(14, w / 26);
  [[x, 1], [x + w, -1]].forEach(([edge, d]) => {
    c.save();
    const x0 = d > 0 ? edge : edge - cw;
    c.beginPath();
    // the inner edge swings in a little at the bottom when open, as if tied back
    c.moveTo(edge, y);
    c.lineTo(edge + d * cw, y);
    c.quadraticCurveTo(edge + d * cw * (1 - 0.35 * open), y + h * 0.6, edge + d * (cw * (1 - 0.5 * open)), y + h);
    c.lineTo(edge, y + h);
    c.closePath();
    const g = c.createLinearGradient(x0, 0, x0 + cw, 0);
    const n = Math.max(2, Math.round(cw / fold));
    for (let i = 0; i <= n; i++) { g.addColorStop(i / n, i % 2 ? '#A81E36' : '#D8344F'); }
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = '#5A1020';
    c.lineWidth = 3;
    c.stroke();
    c.restore();
  });
  // the valance along the top, scalloped, with gold trim
  const vh = h * 0.09, r = Math.max(12, w / 28);
  c.fillStyle = '#C42A44';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w, y);
  c.lineTo(x + w, y + vh);
  for (let px = x + w; px > x; px -= 2 * r) c.arc(px - r, y + vh, r, 0, Math.PI, false);
  c.lineTo(x, y);
  c.closePath();
  c.fill();
  c.strokeStyle = '#FFC83D';
  c.lineWidth = 4;
  c.stroke();
}

/* ---------- the game ---------- */
addGame({
  id: 'story-stage',
  name: { en: 'Story Stage', pt: 'Teatro de Histórias' },
  tile: {
    color: '#E6E1FF',
    art: `<svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="10" y="14" width="100" height="84" rx="8" fill="#3C3A6E" ${INKLINE}/>
      <circle cx="84" cy="34" r="6" fill="#FFF3B0"/><circle cx="34" cy="30" r="2" fill="#fff"/><circle cx="60" cy="24" r="1.6" fill="#fff"/>
      <path d="M44 70c0-12 7-20 16-20s16 8 16 20z" fill="#F06BA8" ${INKLINE}/>
      <circle cx="60" cy="44" r="10" fill="#F9D9C2" ${INKLINE}/>
      <path d="M49 44c0-8 5-12 11-12s11 4 11 12c-3-5-6-6-11-6s-8 1-11 6z" fill="#5A3A2A" ${INKLINE}/>
      <path d="M53 30l2-6 3 4 2-5 2 5 3-4 2 6z" fill="#FFD447" ${INKLINE}/>
      <circle cx="56.5" cy="45" r="1.4" fill="#2A3350"/><circle cx="63.5" cy="45" r="1.4" fill="#2A3350"/>
      <path d="M10 14h26c-2 30 4 56 10 70H10z" fill="#D8344F" ${INKLINE}/>
      <path d="M110 14H84c2 30-4 56-10 70h36z" fill="#D8344F" ${INKLINE}/>
      <path d="M18 20c2 20 3 40 8 58M28 20c1 18 4 38 12 58M102 20c-2 20-3 40-8 58M92 20c-1 18-4 38-12 58" fill="none" stroke="#A81E36" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M10 14h100v10c-6 6-11 6-16 0-5 6-11 6-16 0-5 6-11 6-16 0-5 6-11 6-16 0-5 6-11 6-16 0-5 6-11 6-16 0-4 5-7 4-4 0z" fill="#C42A44" ${INKLINE}/>
      <rect x="4" y="94" width="112" height="14" rx="4" fill="#E0A060" ${INKLINE}/>
      <path d="M30 101h12M54 101h12M78 101h12" stroke="#B9783F" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
  },
  css: `
    #game-story-stage .ss-board { position: absolute; left: 0; top: 0; display: flex; gap: 10px; align-items: center; }
    #game-story-stage .ss-board.col { flex-direction: column; }
    #game-story-stage .ss-thumb { position: relative; appearance: none; border: 0; padding: 0; cursor: pointer; flex: none; border-radius: 12px;
      background: var(--card); box-shadow: var(--shadow); touch-action: manipulation; transition: scale .12s ease; }
    #game-story-stage .ss-thumb canvas { display: block; border-radius: 12px; pointer-events: none; }
    #game-story-stage .ss-thumb[aria-current="true"] { box-shadow: 0 0 0 3px var(--mat), 0 0 0 6px var(--ink), var(--shadow); }
    #game-story-stage .ss-thumb.empty canvas { opacity: .55; }
    #game-story-stage .ss-num { position: absolute; left: -6px; top: -6px; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center;
      background: var(--sun); color: #1E2944; font: 800 17px/1 var(--font-display); box-shadow: 0 0 0 2.5px #2A3350; pointer-events: none; }
    #game-story-stage .ss-role { position: absolute; right: -6px; top: -8px; width: 34px; height: 34px; border-radius: 50%; background: #fff;
      box-shadow: 0 0 0 2.5px #2A3350; display: grid; place-items: center; pointer-events: none; }
    #game-story-stage .ss-role svg { width: 28px; height: 28px; }
    #game-story-stage .ss-big { appearance: none; border: 0; cursor: pointer; flex: none; width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center;
      background: var(--sun); box-shadow: 0 0 0 3px #2A3350, var(--shadow); touch-action: manipulation; transition: scale .12s ease; padding: 0; }
    #game-story-stage .ss-big svg { width: 40px; height: 40px; }
    #game-story-stage .ss-big.pz { background: #CDE9FF; }
    #game-story-stage .ss-big.mic { background: #FF8FA8; }
    #game-story-stage .ss-big.mic.rec { background: #E5484D; animation: ss-rec 1s ease-in-out infinite; }
    @keyframes ss-rec { 50% { box-shadow: 0 0 0 3px #2A3350, 0 0 0 14px rgba(229, 72, 77, .3); } }
    #game-story-stage .ss-big.voice { background: #9BE3C1; }
    #game-story-stage .ss-big:active, #game-story-stage .ss-thumb:active, #game-story-stage .ss-pick:active { scale: .92; }
    #game-story-stage .ss-rail { position: absolute; left: 0; top: 0; display: flex; gap: 12px; align-items: center; }
    #game-story-stage .ss-rail.col { flex-direction: column; }
    #game-story-stage .ss-frame { position: absolute; left: 0; top: 0; pointer-events: none; }
    #game-story-stage .ss-panel { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 6px; }
    #game-story-stage .ss-panel > canvas.ss-scene { position: absolute; left: 0; top: 0; pointer-events: none; }
    #game-story-stage .ss-pup { position: absolute; left: 0; top: 0; pointer-events: none; transform-origin: 50% 50%; filter: drop-shadow(0 3px 3px rgba(30, 41, 68, .28)); }
    #game-story-stage .ss-pup.sel { filter: drop-shadow(0 0 0 #fff) drop-shadow(0 0 6px var(--accent)); }
    #game-story-stage .ss-pup.lift { filter: drop-shadow(0 12px 10px rgba(30, 41, 68, .35)); }
    #game-story-stage .ss-tools { position: absolute; left: 0; top: 0; display: flex; gap: 6px; z-index: 20; }
    #game-story-stage .ss-trash { position: absolute; left: 0; top: 0; width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; z-index: 19;
      background: var(--warn); color: var(--on-warn); box-shadow: var(--shadow); pointer-events: none; transition: transform .15s ease; }
    #game-story-stage .ss-trash svg { width: 30px; height: 30px; }
    #game-story-stage .ss-trash.hot { transform: scale(1.3); }
    #game-story-stage .ss-scenebtn { position: absolute; left: 0; top: 0; z-index: 18; width: 52px; height: 52px; padding: 0; border-radius: 16px; }
    #game-story-stage .ss-scenebtn svg { width: 34px; height: 34px; }
    #game-story-stage .ss-badge { position: absolute; left: 0; top: 0; width: 58px; height: 58px; border-radius: 50%; background: #fff; z-index: 17;
      box-shadow: 0 0 0 3px #2A3350, var(--shadow); display: grid; place-items: center; pointer-events: none; }
    #game-story-stage .ss-badge svg { width: 46px; height: 46px; }
    #game-story-stage .ss-picker { position: absolute; left: 0; top: 0; z-index: 25; display: grid; gap: 12px; padding: 14px; box-sizing: border-box;
      background: rgba(255, 255, 255, .72); border-radius: 8px; align-content: center; justify-content: center; }
    #game-story-stage .ss-pick { appearance: none; border: 0; padding: 0; cursor: pointer; border-radius: 12px; background: #fff; box-shadow: 0 0 0 3px #2A3350, var(--shadow);
      touch-action: manipulation; transition: scale .12s ease; }
    #game-story-stage .ss-pick canvas { display: block; border-radius: 12px; pointer-events: none; }
    #game-story-stage .ss-picker.invite .ss-pick { animation: ss-invite 1.4s ease-in-out 2; }
    #game-story-stage .ss-picker.invite .ss-pick:nth-child(2n) { animation-delay: .2s; }
    #game-story-stage .ss-picker.invite .ss-pick:nth-child(3n) { animation-delay: .4s; }
    @keyframes ss-invite { 50% { transform: translateY(-6px) scale(1.04); } }
    #game-story-stage .ss-ask { position: absolute; left: 0; top: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
      background: rgba(30, 41, 68, .45); border-radius: 8px; }
    #game-story-stage .ss-ask .card { background: var(--card); color: var(--ink); border-radius: 26px; padding: 22px 26px; box-shadow: var(--shadow); display: flex;
      flex-direction: column; align-items: center; gap: 14px; max-width: 86%; text-align: center; }
    #game-story-stage .ss-ask .mic-pic svg { width: 86px; height: 86px; }
    #game-story-stage .ss-ask p { margin: 0; font-size: 15px; color: var(--ink-soft); max-width: 34ch; }
    #game-story-stage .ss-ask .row { display: flex; gap: 18px; }
    #game-story-stage .ss-ask .row button { appearance: none; border: 0; cursor: pointer; width: 76px; height: 76px; border-radius: 50%; display: grid; place-items: center;
      box-shadow: 0 0 0 3px #2A3350, var(--shadow); touch-action: manipulation; }
    #game-story-stage .ss-ask .row button svg { width: 44px; height: 44px; }
    #game-story-stage .ss-ask .row .ok { background: #57C15A; }
    #game-story-stage .ss-ask .row .nope { background: #A9B4CC; }
    #game-story-stage .ss-over { position: absolute; inset: 0; z-index: 40; border-radius: 16px; overflow: hidden; }
    #game-story-stage .ss-over > canvas { position: absolute; left: 0; top: 0; }
    #game-story-stage .ss-x { position: absolute; left: 10px; top: 10px; z-index: 5; }
    #game-story-stage .ss-gallery { background: var(--mat); display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px, 40vw), 1fr)); gap: 16px;
      padding: 72px 16px 16px; overflow-y: auto; align-content: start; touch-action: pan-y; }
    #game-story-stage .ss-story { position: relative; appearance: none; border: 0; padding: 8px; cursor: pointer; border-radius: 18px; background: var(--card);
      box-shadow: var(--shadow); display: flex; flex-direction: column; gap: 8px; align-items: center; touch-action: manipulation; }
    #game-story-stage .ss-story canvas { display: block; width: 100%; height: auto; border-radius: 10px; pointer-events: none; }
    #game-story-stage .ss-story.cur { box-shadow: 0 0 0 3px var(--sun), 0 0 0 6px var(--ink), var(--shadow); }
    #game-story-stage .ss-story .dots { display: flex; gap: 6px; pointer-events: none; }
    #game-story-stage .ss-story .dots i { width: 12px; height: 12px; border-radius: 50%; background: var(--accent); }
    #game-story-stage .ss-story.add { justify-content: center; min-height: 140px; background: var(--paper); }
    #game-story-stage .ss-story.add svg { width: 64px; height: 64px; }
    #game-story-stage .ss-pz { background: #FFF4E8; touch-action: none; }
    #game-story-stage .ss-slot { position: absolute; left: 0; top: 0; border-radius: 12px; border: 4px dashed #B7A9D8; background: rgba(255, 255, 255, .7); box-sizing: border-box; }
    #game-story-stage .ss-slot.glow { animation: ss-glow 1s ease-in-out 3; }
    @keyframes ss-glow { 50% { border-color: #FFC83D; background: rgba(255, 200, 61, .35); } }
    #game-story-stage .ss-slot b { position: absolute; left: 50%; top: -18px; transform: translateX(-50%); width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
      background: var(--sun); color: #1E2944; font: 800 20px/1 var(--font-display); box-shadow: 0 0 0 2.5px #2A3350; }
    #game-story-stage .ss-card { position: absolute; left: 0; top: 0; appearance: none; border: 0; padding: 0; border-radius: 12px; cursor: grab; background: #fff;
      box-shadow: 0 0 0 3px #2A3350, var(--shadow); touch-action: none; z-index: 2; }
    #game-story-stage .ss-card canvas { display: block; border-radius: 12px; pointer-events: none; }
    #game-story-stage .ss-card.in { cursor: default; box-shadow: 0 0 0 3px #57C15A, var(--shadow); z-index: 1; }
    #game-story-stage .ss-card.up { z-index: 5; box-shadow: 0 0 0 3px #2A3350, 0 14px 22px -8px rgba(30, 41, 68, .5); }
    #game-story-stage .ss-pulse { animation: ss-pulse .9s ease-in-out 3; }
    @keyframes ss-pulse { 50% { transform: scale(1.12); box-shadow: 0 0 0 4px var(--sun), var(--shadow); } }
    #game-story-stage .tray { padding-block: 2px 12px; }
    #game-story-stage .ss-tray { display: grid; grid-auto-flow: column; grid-auto-columns: 80px; grid-template-rows: repeat(var(--rows, 1), 80px); gap: 10px; overflow-x: auto; overflow-y: hidden;
      padding: 6px 4px 8px; touch-action: pan-x; scrollbar-width: thin; }
    #game-story-stage .ss-item { appearance: none; border: 0; cursor: pointer; width: 80px; height: 80px; padding: 4px; border-radius: 18px; background: var(--card);
      box-shadow: var(--shadow); touch-action: pan-x; transition: scale .12s ease; }
    #game-story-stage .ss-item.princess { background: var(--sun); }
    #game-story-stage .ss-item canvas { display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
    #game-story-stage .ss-item:active { scale: .9; }
    #game-story-stage .game-tools .sizes { flex-wrap: nowrap; gap: 6px; }
    #game-story-stage .game-tools .size { padding: 6px 7px; min-width: 46px; justify-content: center; }
  `,
  sounds: {
    ssCurtain: (m, t0) => { hiss(m, t0, { f: 400, to: 1600, q: 0.7, vol: 0.12, dur: 0.9, rise: 0.25, echo: 0.2 }); },
    ssTune: (m, t0, i) => [0, 2, 4, 7].forEach((k, j) => mallet(m, t0 + j * 0.18, penta(((i * 2) % 5) + k), 0.1, 0.45)),
    ssClap: (m, t0) => { for (let i = 0; i < 26; i++) hiss(m, t0 + i * 0.06 + Math.random() * 0.04, { filter: 'bandpass', f: 1500 + Math.random() * 1400, q: 1.2, vol: 0.06 + Math.random() * 0.05, dur: 0.05, rise: 0.002 }); },
    ssRec: (m, t0, on) => { mallet(m, t0, on ? 659.25 : 783.99, 0.12, 0.25); mallet(m, t0 + 0.1, on ? 880 : 523.25, 0.12, 0.35); },
  },
  build(el) { build(el); },
  show() { show(); },
  hide() { hide(); },
  // the iPad may close the page at any moment: what's waiting to be saved is saved now, a finger let go, a recording stopped
  away() { if (S.open) { save(true); dropAll(); stopRec(false); } },
  layout() { layout(); },
});

function build(el) {
  S = { el, ...load(), open: false, timers: new Set(), drag: null, press: null, sel: null, pups: [], show: null, pz: null, rec: null, audio: null,
    micOff: !CAN_REC, asked: false, said: {}, pick: dressPick(), L: null };
  const st = el.stage, mk = (tag, cls, parent = st) => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e; };
  S.frame = mk('canvas', 'ss-frame');
  S.panelEl = mk('div', 'ss-panel');
  S.sceneCv = mk('canvas', 'ss-scene', S.panelEl);
  S.board = mk('div', 'ss-board');
  S.rail = mk('div', 'ss-rail');
  const bigBtn = (cls, icon, parent, on) => { const b = mk('button', 'ss-big ' + cls, parent); b.type = 'button'; b.innerHTML = icon; b.addEventListener('click', on); return b; };
  S.playBtn = bigBtn('play', ICONS.play, S.board, () => playShow());
  S.pzBtn = bigBtn('pz', ICONS.puzzle, S.board, () => openPuzzle());
  S.mic = bigBtn('mic', ICONS.mic, S.rail, tapMic);
  S.voice = bigBtn('voice', ICONS.listen, S.rail, () => listen(S.pi));
  S.sceneBtn = mk('button', 'btn icon ss-scenebtn');
  S.sceneBtn.type = 'button';
  S.sceneBtn.innerHTML = ICONS.scene;
  S.sceneBtn.addEventListener('click', () => openPicker(true));
  S.badge = mk('div', 'ss-badge');
  S.tools = mk('div', 'ss-tools');
  [['smaller', 'minus'], ['bigger', 'plus'], ['flip', 'flip'], ['remove', 'trash']].forEach(([act, icon]) => {
    const b = mk('button', 'btn icon', S.tools);
    b.type = 'button';
    b.dataset.act = act;
    b.innerHTML = ICON[icon];
    b.addEventListener('click', () => toolAct(act));
  });
  S.tools.hidden = true;
  S.trash = mk('span', 'ss-trash');
  S.trash.innerHTML = ICON.trash;
  S.trash.hidden = true;
  S.picker = mk('div', 'ss-picker');
  S.picker.hidden = true;
  ART_DATA.scenes.forEach((sc) => {
    const b = mk('button', 'ss-pick', S.picker);
    b.type = 'button';
    b.dataset.scene = sc.id;
    b.append(document.createElement('canvas'));
    b.addEventListener('click', () => setScene(sc.id));
  });
  S.ask = mk('div', 'ss-ask');
  S.ask.hidden = true;
  S.ask.innerHTML = `<div class="card"><span class="mic-pic">${SV(`<circle cx="20" cy="20" r="18" fill="#FFE3EC" stroke="#2A3350" stroke-width="2"/><rect x="15" y="7" width="10" height="17" rx="5" fill="#FF8FA8" ${LINE}/><path d="M11 19a9 9 0 0 0 18 0M20 28v5" fill="none" ${LINE}/><circle cx="18" cy="13" r="1" fill="#2A3350"/><circle cx="22" cy="13" r="1" fill="#2A3350"/><path d="M18 17q2 1.6 4 0" fill="none" stroke="#2A3350" stroke-width="1.2" stroke-linecap="round"/>`)}</span>
    <p></p><div class="row"><button type="button" class="ok">${ICONS.yes}</button><button type="button" class="nope">${ICONS.no}</button></div></div>`;
  S.ask.querySelector('.ok').addEventListener('click', () => { S.asked = true; closeAsk(); startRec(); });
  S.ask.querySelector('.nope').addEventListener('click', () => { closeAsk(); sfx.tap(); });   // the microphone stays, to ask again another time
  // the bar: how many pictures, and the stories she kept
  S.levelEl = document.createElement('div');
  S.levelEl.className = 'sizes';
  S.levelEl.setAttribute('role', 'radiogroup');
  S.bookBtn = document.createElement('button');
  S.bookBtn.type = 'button';
  S.bookBtn.className = 'btn icon';
  S.bookBtn.innerHTML = ICONS.book;
  S.bookBtn.addEventListener('click', openGallery);
  el.tools.append(S.levelEl, S.bookBtn);
  // the tray: the princess first, then every sticker
  S.tray = mk('div', 'ss-tray', el.tray);
  const pb = mk('button', 'ss-item princess', S.tray);
  pb.type = 'button';
  pb.dataset.k = 'p';
  pb.dataset.id = 'princess';
  pb.append(document.createElement('canvas'));
  ART_DATA.stickers.forEach((a) => {
    const b = mk('button', 'ss-item', S.tray);
    b.type = 'button';
    b.dataset.k = 's';
    b.dataset.id = a.id;
    const cv = document.createElement('canvas');
    b.append(cv);
    const d = stickerDims(a), L = 72;
    paintSticker(cv, a, d.w >= d.h ? L : Math.round((L * d.w) / d.h), d.h >= d.w ? L : Math.round((L * d.h) / d.w), false);
    cv.style.width = cv.style.height = '';
  });
  S.doneShow = donePanel(el.tray, [
    { label: T.again, icon: 'reset', primary: true, onClick: () => playShow() },
    { label: T.newStory, icon: 'arrow', onClick: () => newStory(true) },
  ]);
  S.doneShow6 = donePanel(el.tray, [
    { label: T.again, icon: 'reset', primary: true, onClick: () => playShow() },
    { label: T.puzzle, icon: 'arrow', onClick: () => openPuzzle() },
    { label: T.newStory, icon: 'arrow', onClick: () => newStory(true) },
  ]);
  S.donePz = donePanel(el.tray, [
    { label: T.another, icon: 'reset', primary: true, onClick: () => openPuzzle() },
    { label: T.back, icon: 'arrow', onClick: () => closePuzzle() },
  ]);
  // pointers: puppets on the picture, and new ones pulled up from the tray
  st.addEventListener('pointerdown', stageDown);
  S.tray.addEventListener('pointerdown', trayDown);
  document.addEventListener('pointermove', moveAny);
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, upAny));
  addEventListener('blur', () => { if (S.open) dropAll(); });
  onLang(() => { if (S) labels(); });
}

/* ---------- timers that hide() can stop ---------- */
function later(ms, f) {
  const id = setTimeout(() => { S.timers.delete(id); if (S.open) f(); }, ms);
  S.timers.add(id);
  return id;
}
const wait = (ms) => new Promise((res) => later(ms, res));
function anim(e, frames, opts) { if (REDUCED || !e) return null; return e.animate(frames, opts); }

function show() {
  S.open = true;
  // dressed differently since last time: the princess puppets change too
  const pick = dressPick();
  if (JSON.stringify(pick) !== JSON.stringify(S.pick)) { S.pick = pick; sprites.forEach((c, k) => { if (k.startsWith('p:')) { c.width = c.height = 0; sprites.delete(k); } }); }
  const pb = S.tray.querySelector('.princess canvas');
  drawDressInto(pb, S.pick, [16, 2, 84, 70], 72, 72);
  pb.style.width = pb.style.height = '';
  renderBar();
  labels();
  renderRail();
  openPanel(S.pi, false);
  syncDone();
  armHint();
}
function hide() {
  if (!S) return;
  dropAll();
  stopRec(true);
  stopListening();
  if (S.show) endShow(true);
  if (S.pz) closePuzzle(true);
  closeGallery();
  closeAsk();
  S.timers.forEach(clearTimeout);
  S.timers.clear();
  hideHand();
  selectItem(null);
  S.open = false;
  sprites.forEach((c) => { c.width = c.height = 0; });
  sprites.clear();
  save(true);
}

/* ---------- the bar and words ---------- */
function renderBar() {
  rankedSizes(S.levelEl, LEVELS, S.level, (x) => levelIcon(x.n), (x) => tr(T['lv' + x.n]), setLevel);
}
function labels() {
  renderBar();
  S.bookBtn.setAttribute('aria-label', tr(T.stories));
  S.bookBtn.title = tr(T.stories);
  S.sceneBtn.setAttribute('aria-label', tr(T.scene));
  S.mic.setAttribute('aria-label', tr(S.rec ? T.stop : T.mic));
  S.voice.setAttribute('aria-label', tr(T.listen));
  S.tray.querySelector('.princess').setAttribute('aria-label', tr(T.princess));
  S.tray.querySelectorAll('.ss-item[data-k="s"]').forEach((b) => b.setAttribute('aria-label', ptOr('stickers', b.dataset.id, STICKS.get(b.dataset.id).name)));
  S.tools.querySelectorAll('button').forEach((b) => b.setAttribute('aria-label', tr(T[b.dataset.act])));
  S.ask.querySelector('p').textContent = tr(T.askText);
  S.ask.querySelector('.ok').setAttribute('aria-label', tr(T.yes));
  S.ask.querySelector('.nope').setAttribute('aria-label', tr(T.no));
  S.picker.querySelectorAll('.ss-pick').forEach((b) => b.setAttribute('aria-label', ptOr('scenes', b.dataset.scene, ART_DATA.scenes.find((x) => x.id === b.dataset.scene).name)));
  renderBoard();
}
function setLevel(n) {
  if (S.level === n) return;
  dropAll();
  stopRec(false);
  S.level = n;
  sfx.whoosh();
  if (storyEmpty(S.story)) { S.story.lvl = n; S.story.panels = Array.from({ length: COUNT[n] }, blankPanel); S.pi = 0; openPanel(0, true); }
  else newStory(false);
  renderBar();
  syncDone();
  save(true);
}
// A new story, or the empty one already open. Too many kept ones make room once she starts it (save).
function newStory(spoken) {
  dropAll();
  stopRec(false);
  if (!storyEmpty(S.story) || S.story.lvl !== S.level) {
    S.story = freshStory(S.level);
    S.stories = [S.story, ...S.stories.filter((st) => !storyEmpty(st))];
  }
  S.pi = 0;
  hideDone();
  openPanel(0, spoken);
  save();
}

/* ---------- the storyboard: a thumbnail for each picture, and the show button ---------- */
function renderBoard() {
  const B = S.board, n = S.story.panels.length;
  B.querySelectorAll('.ss-thumb').forEach((t) => { t.firstChild.width = t.firstChild.height = 0; t.remove(); });
  S.thumbs = n === 1 ? [] : S.story.panels.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ss-thumb';
    b.dataset.i = i;
    b.setAttribute('aria-label', tr(T.panel, { n: i + 1 }));
    b.innerHTML = `<canvas></canvas>${n > 1 ? `<span class="ss-num">${i + 1}</span>` : ''}${S.story.lvl === 6 ? `<span class="ss-role">${ROLES[i]}</span>` : ''}`;
    b.addEventListener('click', () => { if (S.pi !== i) { sfx.whoosh(); openPanel(i, true); } });
    B.insertBefore(b, B.querySelector('.ss-big'));
    return b;
  });
  S.playBtn.setAttribute('aria-label', tr(T.play));
  S.pzBtn.setAttribute('aria-label', tr(T.puzzle));
  S.pzBtn.hidden = S.story.lvl !== 6;
  if (S.L) { placeBoard(); S.story.panels.forEach((_, i) => drawThumb(i)); }
}
function drawThumb(i) {
  const b = S.thumbs && S.thumbs[i], L = S.L;
  if (!b || !L) return;
  const p = S.story.panels[i], c = fitCanvas(b.firstChild, L.tw, L.th);
  drawPanel(c, p, L.tw, L.th);
  if (!p.scene && !p.items.length) {
    c.strokeStyle = '#B7A9D8';
    c.lineWidth = 3;
    c.setLineDash([7, 6]);
    c.strokeRect(6, 6, L.tw - 12, L.th - 12);
    c.setLineDash([]);
  }
  b.classList.toggle('empty', panelEmpty(p));
  b.setAttribute('aria-current', String(i === S.pi));
}
let thumbTimer = 0;
function thumbSoon() { clearTimeout(thumbTimer); thumbTimer = setTimeout(() => { if (S.open) drawThumb(S.pi); }, 120); }

/* ---------- one picture: its scene and its puppets ---------- */
const panel = () => S.story.panels[S.pi];
function openPanel(i, spoken) {
  dropAll();
  stopListening();
  if (S.rec) stopRec(false);
  S.pi = Math.max(0, Math.min(S.story.panels.length - 1, i));
  selectItem(null);
  S.pups.forEach((pu) => { pu.el.width = pu.el.height = 0; pu.el.remove(); });
  S.pups = panel().items.map(makePup);
  renderBoard();
  layout();
  renderRail();
  if (!panel().scene) openPicker(false);
  else closePicker();
  if (spoken) prompt();
  save();
  armHint();
}
// The words for the picture she's on: pick a place, or what this part of the story is.
function prompt() {
  const p = panel(), lvl = S.story.lvl;
  if (!p.scene) { say(T.pickPlace); return; }
  if (lvl === 5) say(T.p5[S.pi]);
  else if (lvl === 6) say(T.p6[S.pi]);
  else if (!p.items.length) say(T.bring);
}
function makePup(it) {
  const el = document.createElement('canvas');
  el.className = 'ss-pup';
  S.panelEl.append(el);
  return { it, el, key: '', w: 0, h: 0, rot: 0 };
}
function placePup(pu) {
  const L = S.L;
  if (!L) return;
  const [w, h] = itemSize(pu.it, L.k), key = `${Math.round(w)}x${Math.round(h)}`;
  if (key !== pu.key) {
    pu.key = key;
    if (pu.it.k === 'p') drawDressInto(pu.el, S.pick, [0, 0, DU.box[0], DU.box[1]], Math.round(w), Math.round(h));
    else paintSticker(pu.el, STICKS.get(pu.it.id), Math.round(w), Math.round(h), false);
  }
  pu.w = w;
  pu.h = h;
  pu.el.style.transform = `translate(${(pu.it.x * L.k - w / 2).toFixed(1)}px, ${(pu.it.y * L.k - h / 2).toFixed(1)}px) rotate(${pu.rot.toFixed(1)}deg) scaleX(${pu.it.f ? -1 : 1})`;
  pu.el.classList.toggle('sel', S.sel === pu);
}
function setScene(id) {
  const p = panel(), first = !p.scene;
  closePicker();
  if (p.scene === id) return;
  p.scene = id;
  closePicker();
  sfx.whoosh();
  renderRail();
  drawScene();
  thumbSoon();
  const r = S.panelEl.getBoundingClientRect();
  sparkle(r.left + r.width / 2, r.top + r.height / 2, SPARKS, 10, r.width * 0.3);
  save();
  if (first) later(500, () => { if (!panel().items.length) { say(S.story.lvl === 4 ? T.bring : S.story.lvl === 5 ? T.p5[S.pi] : T.p6[S.pi]); later(1200, () => handHint()); } });
  armHint();
}
function openPicker(user) {
  if (user) sfx.whoosh();
  selectItem(null);
  closeAsk();
  S.picker.hidden = false;
  S.sceneBtn.hidden = true;
  S.picker.classList.remove('invite');
  void S.picker.offsetWidth;
  S.picker.classList.add('invite');
  placePicker();
}
function closePicker() {
  S.picker.hidden = true;
  S.sceneBtn.hidden = !panel().scene;
}
function drawScene() {
  const L = S.L;
  if (!L) return;
  const c = fitCanvas(S.sceneCv, L.pw, L.ph), p = panel();
  if (p.scene) c.drawImage(sprite('scene', p.scene, L.pw, L.ph), 0, 0, L.pw, L.ph);
  else {
    c.fillStyle = '#F4F1FA';
    c.fillRect(0, 0, L.pw, L.ph);
  }
}

/* ---------- puppets: adding, moving like puppets, sizing, taking off ---------- */
function addItem(k, id, x, y, free) {
  const p = panel();
  if (!p.scene) { openPicker(false); sfx.oops(); pulse(S.picker); return null; }
  if (k === 'p') {
    const there = S.pups.find((pu) => pu.it.k === 'p');
    if (there) { selectItem(there); hopPup(there); sfx.hello(2); return null; }
  }
  if (p.items.length >= MAX_ITEMS) { sfx.oops(); return null; }
  const it = free ? { k, id, x, y, s: 1, f: false } : { k, id, x: Math.max(4, Math.min(96, x)), y: Math.max(4, Math.min(71, y)), s: 1, f: false };
  if (k === 'p' && !free) it.y = Math.min(it.y, 75 - PRINCESS_H / 2 + 2);
  p.items.push(it);
  const pu = makePup(it);
  S.pups.push(pu);
  placePup(pu);
  sfx.pop(p.items.length);
  if (p.items.length === 1) { const r = S.panelEl.getBoundingClientRect(); sparkle(r.left + x * S.L.k, r.top + y * S.L.k, SPARKS, 8, 50); }
  thumbSoon();
  save();
  hideDone();
  armHint();
  return pu;
}
function removePup(pu) {
  const p = panel(), i = p.items.indexOf(pu.it);
  if (i < 0) return;
  p.items.splice(i, 1);
  S.pups = S.pups.filter((x) => x !== pu);
  const at = mid(pu.el);
  pu.el.width = pu.el.height = 0;
  pu.el.remove();
  if (S.sel === pu) selectItem(null);
  sfx.bin();
  sparkle(...at, ['#FFFFFF', '#D5DCE8', '#AEB9CC'], 7, 40);
  thumbSoon();
  save();
}
function selectItem(pu) {
  S.sel = pu;
  S.pups.forEach((x) => x.el.classList.toggle('sel', x === pu));
  placeTools();
}
function placeTools() {
  const pu = S.sel, L = S.L;
  S.tools.hidden = !pu || !!S.drag || !L;
  if (S.tools.hidden) return;
  const tw = S.tools.offsetWidth, th = S.tools.offsetHeight, cx = L.px + pu.it.x * L.k, cy = L.py + pu.it.y * L.k;
  let y = cy - pu.h / 2 - th - 8;
  if (y < L.py + 4) y = cy + pu.h / 2 + 8;
  const x = Math.max(L.px + 4, Math.min(L.px + L.pw - tw - 4, cx - tw / 2));
  S.tools.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(4, Math.min(L.py + L.ph - th - 4, y)).toFixed(1)}px)`;
}
function toolAct(act) {
  const pu = S.sel;
  if (!pu) return;
  if (act === 'remove') { removePup(pu); return; }
  if (act === 'bigger') { pu.it.s = Math.min(2.5, pu.it.s * 1.25); sfx.grow(true); }
  if (act === 'smaller') { pu.it.s = Math.max(0.4, pu.it.s / 1.25); sfx.grow(false); }
  if (act === 'flip') { pu.it.f = !pu.it.f; sfx.whoosh(); }
  placePup(pu);
  placeTools();
  thumbSoon();
  save();
}
function hopPup(pu) {
  const base = pu.el.style.transform;
  anim(pu.el, [{ transform: base }, { transform: base.replace(/translate\(([^,]+), ([^)]+)\)/, (m, a, b) => `translate(${a}, calc(${b} - 14px))`) }, { transform: base }], { duration: 360, easing: 'ease-out' });
}
const panelPt = (e) => { const r = S.panelEl.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; };
function pupAt(pt) {
  for (let i = S.pups.length - 1; i >= 0; i--) {
    const pu = S.pups[i], cx = pu.it.x * S.L.k, cy = pu.it.y * S.L.k;
    if (Math.abs(pt.x - cx) < pu.w / 2 + 6 && Math.abs(pt.y - cy) < pu.h / 2 + 6) return pu;
  }
  return null;
}
function startDrag(pu, e) {
  const pt = panelPt(e);
  pu.el.getAnimations().forEach((a) => a.cancel());
  // to the top of the pile
  S.pups = S.pups.filter((x) => x !== pu).concat(pu);
  const p = panel();
  p.items.splice(p.items.indexOf(pu.it), 1);
  p.items.push(pu.it);
  S.panelEl.append(pu.el);
  S.drag = { pu, id: e.pointerId, dx: pu.it.x - pt.x / S.L.k, dy: pu.it.y - pt.y / S.L.k, moved: false, lx: e.clientX, x0: e.clientX, y0: e.clientY };
  selectItem(pu);
  pu.el.classList.add('lift');
  S.tools.hidden = true;
}
function stageDown(e) {
  if (!S.open || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary) { if (S.drag) drop(null); S.press = null; }   // a new touch: the old one's lift got lost
  if (S.drag || S.show || S.pz) return;
  if (e.target.closest('button, .ss-picker, .ss-ask')) return;
  if (!e.target.closest('.ss-panel')) { selectItem(null); return; }
  const pu = pupAt(panelPt(e));
  if (!pu) { selectItem(null); hideDone(); return; }
  e.preventDefault();
  try { S.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  startDrag(pu, e);
  hideDone();
  sfx.lift();
  armHint();
}
function trayDown(e) {
  const b = e.target.closest('.ss-item');
  if (!b || !S.open || S.show || S.pz) return;
  if (e.isPrimary && S.drag) drop(null);
  if (S.drag) return;
  S.press = { id: e.pointerId, k: b.dataset.k, sid: b.dataset.id, x: e.clientX, y: e.clientY };
}
function moveAny(e) {
  if (!S || !S.open) return;
  const T0 = S.press;
  if (T0 && T0.id === e.pointerId && !S.drag) {
    const dx = e.clientX - T0.x, dy = e.clientY - T0.y;
    // pulled up out of the tray: a new puppet follows the finger
    if (dy < -14 && Math.abs(dy) > Math.abs(dx)) {
      S.press = null;
      const pt = panelPt(e), pu = addItem(T0.k, T0.sid, pt.x / S.L.k, pt.y / S.L.k, true);
      if (pu) { startDrag(pu, e); S.drag.moved = true; }
    }
    return;
  }
  const D = S.drag;
  if (!D || D.id !== e.pointerId) return;
  const pt = panelPt(e), L = S.L;
  if (Math.hypot(e.clientX - D.x0, e.clientY - D.y0) > 6) D.moved = true;
  D.pu.it.x = pt.x / L.k + D.dx;
  D.pu.it.y = pt.y / L.k + D.dy;
  // a puppet leans the way it's moving
  const lean = Math.max(-16, Math.min(16, (e.clientX - D.lx) * 1.4));
  D.lx = e.clientX;
  D.pu.rot = D.pu.rot * 0.65 + lean * 0.35;
  placePup(D.pu);
  if (D.moved) {
    S.trash.hidden = false;
    S.trash.classList.toggle('hot', overTrash(e));
  }
}
function upAny(e) {
  if (!S || !S.open) return;
  const T0 = S.press;
  if (T0 && T0.id === e.pointerId) {
    S.press = null;
    // a tap on the tray puts the puppet near the middle
    if (e.type === 'pointerup' && Math.hypot(e.clientX - T0.x, e.clientY - T0.y) < 12) {
      const pu = addItem(T0.k, T0.sid, 50 + (Math.random() - 0.5) * 44, T0.k === 'p' ? 46 : 40 + (Math.random() - 0.5) * 26);
      if (pu) {
        selectItem(pu);
        const base = pu.el.style.transform;
        anim(pu.el, [{ transform: `${base} scale(.3)` }, { transform: `${base} scale(1.12)`, offset: 0.6 }, { transform: base }], { duration: 320, easing: 'ease-out' });
      }
    }
    return;
  }
  if (S.drag && S.drag.id === e.pointerId) drop(e.type === 'pointerup' ? e : null);
}
function overTrash(e) {
  if (S.trash.hidden) return false;
  const r = S.trash.getBoundingClientRect();
  return Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.8;
}
// Let go of the puppet: into the bin, back to the tray (both take it off), or wherever it is on the picture.
function drop(e) {
  const D = S.drag;
  S.drag = null;
  if (!D) return;
  const pu = D.pu;
  pu.el.classList.remove('lift');
  const binned = e && D.moved && (overTrash(e) || e.clientY > S.el.stage.getBoundingClientRect().bottom);
  S.trash.hidden = true;
  S.trash.classList.remove('hot');
  const from = pu.rot;
  pu.rot = 0;
  if (binned) { removePup(pu); return; }
  pu.it.x = Math.max(0, Math.min(100, pu.it.x));
  pu.it.y = Math.max(0, Math.min(75, pu.it.y));
  placePup(pu);
  if (D.moved) {
    sfx.drop();
    const base = pu.el.style.transform;
    anim(pu.el, [{ transform: base.replace('rotate(0.0deg)', `rotate(${from.toFixed(1)}deg)`) }, { transform: base.replace('rotate(0.0deg)', `rotate(${(-from * 0.4).toFixed(1)}deg)`), offset: 0.5 }, { transform: base }], { duration: 380, easing: 'ease-out' });
    thumbSoon();
    save();
  }
  placeTools();
}
function dropAll() {
  S.press = null;
  if (S.drag) drop(null);
}

/* ---------- her voice ---------- */
function renderRail() {
  S.mic.hidden = S.micOff || !panel().scene;
  S.mic.classList.toggle('rec', !!S.rec);
  S.mic.innerHTML = S.rec ? ICONS.stop : ICONS.mic;
  S.mic.setAttribute('aria-label', tr(S.rec ? T.stop : T.mic));
  S.voice.hidden = !panel().v || !!S.rec;
  placeRail();
  const story = S.story, i = S.pi;
  if (story.panels[i].v && !voiceChecked.has(story.panels[i])) {
    voiceChecked.add(story.panels[i]);
    getVoice(voiceKey(story, i)).then((b) => { if (b === null && story.panels[i].v) { story.panels[i].v = 0; save(); if (S.story === story && S.pi === i) renderRail(); } });
  }
}
function tapMic() {
  if (S.rec) { stopRec(false); return; }
  if (!S.asked) {
    selectItem(null);
    S.ask.hidden = false;
    S.sceneBtn.hidden = true;
    placeAsk();
    sfx.pick(4);
    say(T.askSay);
    return;
  }
  startRec();
}
function closeAsk() { S.ask.hidden = true; if (S.sceneBtn) S.sceneBtn.hidden = !panel().scene || !S.picker.hidden || !!(S.show || S.gallery || S.pz); }
async function startRec() {
  if (S.rec || S.micOff || !CAN_REC) return;
  stopListening();
  hush();
  const story = S.story, i = S.pi;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { stream = null; }
  if (!stream) { S.micOff = true; renderRail(); sfx.oops(); return; }
  if (!S.open || S.story !== story || S.pi !== i || S.rec) { stream.getTracks().forEach((t) => t.stop()); return; }
  let rec;
  try { rec = new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach((t) => t.stop()); S.micOff = true; renderRail(); return; }
  const chunks = [], R = { rec, stream, story, i, keep: true };
  rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
  rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    if (!R.keep || !chunks.length) return;
    const blob = new Blob(chunks, { type: rec.mimeType || chunks[0].type || 'audio/mp4' });
    putVoice(voiceKey(story, i), blob).then(() => {
      story.panels[i].v = 1;
      save(true);
      if (S.open && S.story === story && S.pi === i) { renderRail(); sfx.chime(); sparkle(...mid(S.voice), SPARKS, 8, 40); pulse(S.voice); }
    });
  };
  try { rec.start(); } catch (e) { stream.getTracks().forEach((t) => t.stop()); S.micOff = true; renderRail(); return; }
  S.rec = R;
  R.timer = later(MAX_REC, () => stopRec(false));
  sfx.ssRec(true);
  renderRail();
}
// Stop recording: kept, unless the game is being left half way (drop).
function stopRec(drop) {
  const R = S.rec;
  if (!R) return;
  S.rec = null;
  clearTimeout(R.timer);
  R.keep = !drop;
  try { if (R.rec.state !== 'inactive') R.rec.stop(); else R.stream.getTracks().forEach((t) => t.stop()); } catch (e) { R.stream.getTracks().forEach((t) => t.stop()); }
  if (!drop) sfx.ssRec(false);
  renderRail();
}
// Play a picture's voice; resolves when it ends (or at once if there's none, or the sound is off). Through the app's own
// sound, which her taps have woken: Safari may refuse an <audio> that the show starts by itself, with no tap.
function playVoice(story, i) {
  return new Promise((res) => {
    if (!settings.sound || !story.panels[i].v) { res(false); return; }
    getVoice(voiceKey(story, i)).then(async (blob) => {
      if (!blob || !S.open) { res(false); return; }
      stopListening();
      let ended = false;
      const A = S.audio = { stop() {}, end(ok) { if (ended) return; ended = true; A.stop(); if (S.audio === A) S.audio = null; res(ok); } };
      try {
        const a = audio(), buf = await a.decodeAudioData(await blob.arrayBuffer());
        if (a.state !== 'running') await Promise.race([a.resume(), wait(400)]);
        if (ended) return;
        if (a.state !== 'running') throw new Error('no sound yet');
        const src = a.createBufferSource(), late = later(buf.duration * 1000 + 1500, () => A.end(true));   // late: the iPad cut the sound off half way
        src.buffer = buf;
        src.connect(busOf(a).out);
        src.onended = () => A.end(true);
        A.stop = () => { clearTimeout(late); src.onended = null; src.stop(); };
        src.start();
        return;
      } catch (e) { if (ended) return; }
      // it can't be played like that: as a file
      const url = URL.createObjectURL(blob), el = new Audio(url);
      A.stop = () => { el.pause(); URL.revokeObjectURL(url); };
      el.onended = () => A.end(true);
      el.onerror = () => A.end(false);
      Promise.resolve(el.play()).catch(() => A.end(false));
    }, () => res(false));
  });
}
function listen(i) { sfx.tap(); playVoice(S.story, i).then((ok) => { if (!ok && !settings.sound) pulse(S.el.screen.querySelector('.sound')); }); }
function stopListening() { if (S.audio) S.audio.end(false); }

/* ---------- the show ---------- */
function playShow() {
  if (S.show || S.pz) return;
  dropAll();
  stopRec(false);
  stopListening();
  const list = S.story.panels.map((p, i) => (p.scene || p.items.length ? i : -1)).filter((i) => i >= 0);
  if (!list.length) { sfx.oops(); openPicker(false); pulse(S.picker); say(T.pickPlace); return; }
  hideDone();
  selectItem(null);
  const over = document.createElement('div');
  over.className = 'ss-over ss-show';
  over.innerHTML = `<canvas></canvas><button type="button" class="btn icon ss-x">${ICONS.close}</button>`;
  over.querySelector('.ss-x').setAttribute('aria-label', tr(T.close));
  over.querySelector('.ss-x').addEventListener('click', () => endShow(false));
  // a tap on the stage hurries the show along to the next picture
  over.addEventListener('pointerdown', (e) => { if (!e.target.closest('button') && S.show) S.show.skip = true; });
  S.el.stage.append(over);
  const SH = S.show = { over, cv: over.querySelector('canvas'), list, n: -1, open: 0, target: 0, end: false, raf: 0, stage: 'start', story: S.story, t: 0 };
  layoutShow();
  const tick = (now) => {
    if (S.show !== SH) return;
    SH.open += (SH.target - SH.open) * 0.09;
    if (Math.abs(SH.target - SH.open) < 0.002) SH.open = SH.target;
    SH.t = now;
    drawShow();
    SH.raf = requestAnimationFrame(tick);
  };
  SH.raf = requestAnimationFrame(tick);
  covered();
  mark();
  runShow(SH);
}
async function runShow(SH) {
  const alive = () => S.show === SH;
  say(T.start);
  await wait(1100);
  for (let k = 0; k < SH.list.length; k++) {
    if (!alive()) return;
    SH.n = SH.list[k];
    SH.stage = 'open';
    mark();
    SH.target = 1;
    sfx.ssCurtain();
    await wait(1100);
    if (!alive()) return;
    SH.skip = false;
    const p = SH.story.panels[SH.n];
    let heard = false;
    if (p.v) heard = await playVoice(SH.story, SH.n);
    if (!alive()) return;
    if (!heard) {
      sfx.ssTune(k);
      for (let t = 0; t < 34 && !SH.skip; t++) { await wait(100); if (!alive()) return; }
    }
    SH.target = 0;
    sfx.ssCurtain();
    await wait(1000);
  }
  if (!alive()) return;
  SH.end = true;
  SH.stage = 'end';
  if (newTelling(SH.story)) showPanel().won();   // a sticker for a story told for the first time this way
  mark();
  sfx.ssClap();
  later(300, () => sfx.fanfare());
  confetti(['#D8344F', '#FFD447', '#FF8FB8', '#7FD1FF', '#B98CFF']);
  later(600, () => say(T.bravo));
  await wait(3000);
  if (alive()) endShow(false, true);
}
function layoutShow() {
  const SH = S.show;
  if (!SH) return;
  const W = S.el.stage.clientWidth, H = S.el.stage.clientHeight;
  SH.W = W;
  SH.H = H;
  SH.c = fitCanvas(SH.cv, W, H);
  const pw = Math.min(W * 0.84, ((H * 0.76) * 4) / 3), ph = pw * 0.75;
  SH.box = { x: (W - pw) / 2, y: Math.max(H * 0.11, (H - ph) * 0.42), w: pw, h: ph };
}
function drawShow() {
  const SH = S.show, c = SH.c, { W, H, box } = SH;
  c.fillStyle = '#2A1E3A';
  c.fillRect(0, 0, W, H);
  // a soft light on the stage
  const g = c.createRadialGradient(W / 2, box.y + box.h * 0.6, 10, W / 2, box.y + box.h * 0.6, W * 0.6);
  g.addColorStop(0, 'rgba(255, 240, 200, .25)');
  g.addColorStop(1, 'rgba(255, 240, 200, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // the floor
  c.fillStyle = '#C98B4E';
  c.fillRect(0, box.y + box.h, W, H - box.y - box.h);
  c.fillStyle = 'rgba(0,0,0,.12)';
  for (let x = 0; x < W; x += 60) c.fillRect(x, box.y + box.h, 3, H);
  if (SH.n >= 0 && !SH.end) {
    c.save();
    c.translate(box.x, box.y);
    drawPanel(c, SH.story.panels[SH.n], box.w, box.h, SH.t);
    c.restore();
    c.strokeStyle = '#2A3350';
    c.lineWidth = 3;
    c.strokeRect(box.x, box.y, box.w, box.h);
  }
  drawCurtains(c, 0, 0, W, box.y + box.h + 6, SH.open);
  if (SH.end) {
    // The End: a heart on the curtain, and the words for the grown-ups
    const cx = W / 2, cy = box.y + box.h * 0.45, r = Math.min(W, H) * 0.12, pulseK = 1 + Math.sin(SH.t / 200) * 0.04;
    c.save();
    c.translate(cx, cy);
    c.scale(pulseK, pulseK);
    const hp = new Path2D(`M0 ${r}C${-1.7 * r} ${-0.15 * r} ${-1.05 * r} ${-1.3 * r} 0 ${-0.45 * r}C${1.05 * r} ${-1.3 * r} ${1.7 * r} ${-0.15 * r} 0 ${r}Z`);
    c.fillStyle = '#FF8FB8';
    c.fill(hp);
    c.strokeStyle = '#2A3350';
    c.lineWidth = 4;
    c.stroke(hp);
    c.restore();
    c.fillStyle = '#FFE9A8';
    c.font = `800 ${Math.round(r * 0.55)}px ${getComputedStyle(document.body).getPropertyValue('--font-display') || 'sans-serif'}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(tr(T.end), cx, cy + r * 1.75);
  }
}
// The show is over (done: it ran to the end), or stopped.
function endShow(quiet, done) {
  const SH = S.show;
  if (!SH) return;
  S.show = null;
  cancelAnimationFrame(SH.raf);
  stopListening();
  SH.cv.width = SH.cv.height = 0;
  SH.over.remove();
  covered();
  mark();
  if (done && !quiet) showDone(showPanel(), T.bravo);
}
function showPanel() { return S.story.lvl === 6 ? S.doneShow6 : S.doneShow; }

/* ---------- the done row under the stage, in place of the tray ---------- */
// A sticker comes only from won(), at the moment a new show or puzzle is finished: the show again, unchanged, or a
// puzzle she has put in order before, celebrates without one.
function showDone(panelObj, msg) {
  [S.doneShow, S.doneShow6, S.donePz].forEach((d) => { if (d !== panelObj) d.hide(); });
  S.tray.hidden = true;
  S.done = panelObj;
  panelObj.show(msg, true, false);
}
// Whether the story, as it is now, is a new telling: not yet shown to the end like this. The last telling of each story
// is kept, so the same show again after a reload is no new one either.
function newTelling(st) {
  const told = saved.get('told', {}), was = told && typeof told === 'object' && !Array.isArray(told) ? told : {}, now = JSON.stringify(st.panels);
  if (was[st.id] === now) return false;
  const keep = {};
  S.stories.forEach((x) => { if (typeof was[x.id] === 'string') keep[x.id] = was[x.id]; });
  keep[st.id] = now;
  saved.set('told', keep);
  return true;
}
// Whether a puzzle is new to her: these pictures, this many, never put in order before.
function newPuzzle(P) {
  const list = saved.get('ordered', []), done = Array.isArray(list) ? list.filter((k) => typeof k === 'string') : [], key = `${P.seq}:${P.n}`;
  if (done.includes(key)) return false;
  saved.set('ordered', [...done, key].slice(-40));
  return true;
}
function hideDone() {
  [S.doneShow, S.doneShow6, S.donePz].forEach((d) => d.hide());
  S.done = null;
  S.tray.hidden = !!S.pz;
}
function syncDone() { if (!S.done) S.tray.hidden = !!S.pz; }

/* ---------- my stories ---------- */
function openGallery() {
  if (S.show || S.gallery) return;
  dropAll();
  stopRec(false);
  stopListening();
  sfx.whoosh();
  const over = document.createElement('div');
  over.className = 'ss-over ss-gallery';
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'btn icon ss-x';
  x.innerHTML = ICONS.close;
  x.setAttribute('aria-label', tr(T.close));
  x.addEventListener('click', closeGallery);
  over.append(x);
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'ss-story add';
  add.innerHTML = ICONS.plus;
  add.setAttribute('aria-label', tr(T.newStory));
  add.addEventListener('click', () => { closeGallery(); if (S.pz) closePuzzle(); newStory(true); });
  over.append(add);
  S.stories.filter((st) => st === S.story || !storyEmpty(st)).forEach((st) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ss-story' + (st === S.story ? ' cur' : '');
    const cv = document.createElement('canvas');
    b.append(cv);
    const first = st.panels.find((p) => !panelEmpty(p)) || st.panels[0];
    drawPanel(fitCanvas(cv, 200, 150), first, 200, 150);
    cv.style.width = '100%';
    cv.style.height = 'auto';
    b.insertAdjacentHTML('beforeend', `<span class="dots">${st.panels.map(() => '<i></i>').join('')}</span>`);
    b.setAttribute('aria-label', tr(T.stories));
    b.addEventListener('click', () => openStory(st));
    over.append(b);
  });
  S.el.stage.append(over);
  S.gallery = over;
  covered();
}
function closeGallery() {
  if (!S.gallery) return;
  S.gallery.querySelectorAll('canvas').forEach((c) => { c.width = c.height = 0; });
  S.gallery.remove();
  S.gallery = null;
  covered();
}
function openStory(st) {
  closeGallery();
  if (S.pz) closePuzzle();
  sfx.pick(3);
  S.story = st;
  S.stories = [st, ...S.stories.filter((x) => x !== st)];   // the one last opened first
  S.level = st.lvl;
  S.pi = 0;
  renderBar();
  hideDone();
  openPanel(0, false);
  save();
}

/* ---------- level 6: put the mixed-up pictures back in story order ---------- */
function openPuzzle() {
  if (S.show) return;
  dropAll();
  stopRec(false);
  stopListening();
  hideDone();
  if (S.pz) closePuzzle(true);
  const last = saved.get('lastSeq'), seqs = SEQS.filter((q) => q !== last);
  const seq = seqs[(Math.random() * seqs.length) | 0], n = saved.get('pzN') === 3 ? 4 : 3;
  saved.set('lastSeq', seq);
  saved.set('pzN', n);
  const frames = n === 3 ? [1, 2, 4] : [1, 2, 3, 4];
  const over = document.createElement('div');
  over.className = 'ss-over ss-pz';
  over.innerHTML = `<button type="button" class="btn icon ss-x">${ICONS.close}</button>`;
  over.querySelector('.ss-x').setAttribute('aria-label', tr(T.close));
  over.querySelector('.ss-x').addEventListener('click', () => closePuzzle());
  const P = S.pz = { over, seq, n, frames, slots: [], cards: [], filled: Array(n).fill(null), done: false, drag: null };
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div');
    s.className = 'ss-slot';
    s.innerHTML = `<b>${i + 1}</b>`;
    s.setAttribute('aria-label', tr(T.slot, { n: i + 1 }));
    over.append(s);
    P.slots.push(s);
  }
  let order;
  do { order = shuffle(frames.map((_, i) => i)); } while (order.every((v, i) => v === i));
  order.forEach((fi, pos) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ss-card';
    b.dataset.i = fi;
    b.setAttribute('aria-label', tr(T.card));
    b.append(document.createElement('canvas'));
    over.append(b);
    P.cards.push({ el: b, fi, pos, slot: -1, x: 0, y: 0 });
  });
  over.addEventListener('pointerdown', pzDown);
  over.addEventListener('pointermove', pzMove);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => over.addEventListener(t, pzUp));
  S.el.stage.append(over);
  S.tray.hidden = true;
  covered();
  layoutPuzzle();
  sfx.whoosh();
  later(300, () => say(T.order));
  mark();
  armHint();
}
function closePuzzle(quiet) {
  const P = S.pz;
  if (!P) return;
  S.pz = null;
  P.over.querySelectorAll('canvas').forEach((c) => { c.width = c.height = 0; });
  P.over.remove();
  [S.donePz].forEach((d) => d.hide());
  if (S.done === S.donePz) S.done = null;
  S.tray.hidden = false;
  covered();
  if (!quiet) sfx.whoosh();
  mark();
  armHint();
}
function layoutPuzzle() {
  const P = S.pz;
  if (!P) return;
  const W = S.el.stage.clientWidth, H = S.el.stage.clientHeight, n = P.n, gap = Math.max(14, W * 0.025);
  const cw = Math.min((W - gap * (n + 1)) / n, ((H * 0.36) * 4) / 3, 300), ch = cw * 0.75;
  P.cw = cw;
  P.ch = ch;
  const x0 = (W - (cw * n + gap * (n - 1))) / 2, sy = Math.max(64, H * 0.12), cy = Math.max(sy + ch + 40, H - ch - Math.max(20, H * 0.06));
  P.slotAt = (i) => ({ x: x0 + i * (cw + gap), y: sy });
  P.homeAt = (pos) => ({ x: x0 + pos * (cw + gap), y: cy });
  P.slots.forEach((s, i) => { const a = P.slotAt(i); Object.assign(s.style, { width: cw + 'px', height: ch + 'px', transform: `translate(${a.x}px, ${a.y}px)` }); });
  P.cards.forEach((cd) => {
    const c = fitCanvas(cd.el.firstChild, cw, ch), art = seqArt(`seq-${P.seq}-${P.frames[cd.fi]}`);
    if (art) { c.scale(cw / art.box[0], ch / art.box[1]); drawArt(c, art, art, null, Math.max(0.35, 1.2 / (cw / art.box[0]))); }
    cd.el.style.width = cw + 'px';
    cd.el.style.height = ch + 'px';
    const a = cd.slot >= 0 ? P.slotAt(cd.slot) : P.homeAt(cd.pos);
    cd.x = a.x;
    cd.y = a.y;
    placeCard(cd);
  });
}
const placeCard = (cd) => { cd.el.style.transform = `translate(${cd.x.toFixed(1)}px, ${cd.y.toFixed(1)}px)`; };
function pzDown(e) {
  const P = S.pz;
  if (!P || P.done) return;
  if (e.isPrimary && P.drag) pzLetGo(null);
  if (P.drag) return;
  const b = e.target.closest('.ss-card');
  if (!b) return;
  const cd = P.cards.find((x) => x.el === b);
  if (!cd || cd.slot >= 0) return;
  e.preventDefault();
  try { P.over.setPointerCapture(e.pointerId); } catch (err) { /* works without */ }
  const r = P.over.getBoundingClientRect();
  P.drag = { cd, id: e.pointerId, dx: cd.x - (e.clientX - r.left), dy: cd.y - (e.clientY - r.top), x0: e.clientX, y0: e.clientY, moved: false };
  cd.el.getAnimations().forEach((a) => a.cancel());
  cd.el.classList.add('up');
  sfx.lift();
  armHint();
}
function pzMove(e) {
  const P = S.pz, D = P && P.drag;
  if (!D || D.id !== e.pointerId) return;
  const r = P.over.getBoundingClientRect();
  if (Math.hypot(e.clientX - D.x0, e.clientY - D.y0) > 8) D.moved = true;
  D.cd.x = e.clientX - r.left + D.dx;
  D.cd.y = e.clientY - r.top + D.dy;
  placeCard(D.cd);
}
function pzUp(e) {
  const P = S.pz;
  if (P && P.drag && P.drag.id === e.pointerId) pzLetGo(e.type === 'pointerup' ? e : null);
}
// A card let go near a slot: it stays if it's the right one, and slides home if not. Tapped, it tries the first empty slot.
function pzLetGo(e) {
  const P = S.pz, D = P.drag;
  P.drag = null;
  const cd = D.cd;
  cd.el.classList.remove('up');
  let target = -1;
  if (e && !D.moved) target = P.filled.indexOf(null);
  else if (e) {
    let bd = Infinity;
    P.slots.forEach((_, i) => { const a = P.slotAt(i), d = Math.hypot(a.x - cd.x, a.y - cd.y); if (d < bd) { bd = d; target = i; } });
    if (bd > P.cw * 0.6) target = -1;
  }
  const home = P.homeAt(cd.pos), from = `translate(${cd.x}px, ${cd.y}px)`;
  if (target >= 0 && target === cd.fi && !P.filled[target]) {
    const a = P.slotAt(target);
    cd.x = a.x;
    cd.y = a.y;
    cd.slot = target;
    P.filled[target] = cd;
    cd.el.classList.add('in');
    placeCard(cd);
    anim(cd.el, [{ transform: from }, { transform: `translate(${a.x}px, ${a.y}px) scale(1.06)`, offset: 0.7 }, { transform: `translate(${a.x}px, ${a.y}px)` }], { duration: 260, easing: 'ease-out' });
    sfx.snap(P.filled.filter(Boolean).length + 2);
    const r = cd.el.getBoundingClientRect();
    later(200, () => sparkle(r.left + r.width / 2, r.top + r.height / 2, SPARKS, 8, r.width * 0.5));
    // all in order: a new puzzle's sticker is hers now, even if she leaves before the celebration
    if (P.filled.every(Boolean)) { if (newPuzzle(P)) S.donePz.won(); later(500, () => pzWin(P)); }
    armHint();
    return;
  }
  if (target >= 0 && e) {
    sfx.oops();
    const s = P.slots[target];
    anim(s, [0, -4, 4, -3, 0].map((d) => ({ transform: `${s.style.transform} rotate(${d}deg)` })), { duration: 380 });
  } else if (e) sfx.drop();
  cd.x = home.x;
  cd.y = home.y;
  placeCard(cd);
  anim(cd.el, [{ transform: from }, { transform: `translate(${home.x}px, ${home.y}px)` }], { duration: 300, easing: 'ease-out' });
}
function pzWin(P) {
  if (S.pz !== P) return;
  P.done = true;
  mark();
  P.cards.slice().sort((a, b) => a.slot - b.slot).forEach((cd, i) => later(i * 260, () => {
    sfx.dot(i * 2);
    const base = cd.el.style.transform;
    anim(cd.el, [{ transform: base }, { transform: `${base} translateY(-16px) scale(1.06)`, offset: 0.4 }, { transform: base }], { duration: 420, easing: 'ease-out' });
  }));
  later(P.n * 260 + 200, () => {
    sfx.fanfare();
    confetti(['#FFD447', '#FF8FB8', '#7FD1FF', '#57C15A', '#B98CFF']);
    say(T.ordered);
    showDone(S.donePz, T.ordered);
  });
}

/* ---------- overlays (the show, my stories, the puzzle) cover the stage: what's under them is put away ---------- */
function covered() {
  const on = !!(S.show || S.gallery || S.pz);
  S.board.hidden = on;
  S.rail.hidden = on;
  if (on) { S.tools.hidden = true; S.sceneBtn.hidden = true; closeAsk(); }
  else { S.sceneBtn.hidden = !panel().scene || !S.picker.hidden; placeTools(); }
}

/* ---------- hints ---------- */
function pulse(e) {
  if (!e) return;
  e.classList.remove('ss-pulse');
  void e.offsetWidth;
  e.classList.add('ss-pulse');
  e.addEventListener('animationend', () => e.classList.remove('ss-pulse'), { once: true });
}
// The hand brings the princess up from the tray onto the picture.
function handHint() {
  if (!S.L || S.show || S.pz || S.gallery || S.drag) return;
  const pb = S.tray.querySelector('.princess');
  if (!pb || S.tray.hidden) return;
  pb.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const L = S.L;
  showHand({ drag: [pb, [L.px + L.pw / 2, L.py + L.ph * 0.6]], on: S.el.stage, times: 2 });
  pulse(pb);
}
function armHint() {
  clearTimeout(S.hint);
  S.timers.delete(S.hint);
  S.hint = later(12000, hint);
}
// A quiet spell: show the next thing to do.
function hint() {
  armHint();
  if (S.drag || S.show || S.gallery || !S.ask.hidden) return;
  if (S.pz) {
    const P = S.pz, next = P.filled.indexOf(null);
    if (P.done || next < 0) return;
    const cd = P.cards.find((x) => x.fi === next);
    if (cd) { const base = cd.el.style.transform; anim(cd.el, [0, -6, 6, -4, 0].map((d) => ({ transform: `${base} rotate(${d}deg)` })), { duration: 700 }); }
    P.slots[next].classList.remove('glow');
    void P.slots[next].offsetWidth;
    P.slots[next].classList.add('glow');
    return;
  }
  if (S.done) return;
  const p = panel();
  if (!p.scene) { openPicker(false); return; }
  if (!p.items.length) { handHint(); return; }
  const empty = S.story.panels.findIndex((q) => !q.scene && !q.items.length);
  if (empty >= 0 && S.thumbs[empty]) pulse(S.thumbs[empty]);
  else pulse(S.playBtn);
}

/* ---------- layout: the storyboard, the picture in its little theatre, the buttons ---------- */
// Wide: the storyboard, the show and the puzzle buttons down the left; the voice buttons down the right.
// Tall: the storyboard along the top, then the picture, then a row of buttons under it.
function layout() {
  if (!S || !S.open) return;
  // a tall screen has room for two rows of puppets in the tray (the stage resizes, and this runs again)
  const rows = S.el.screen.clientHeight >= 1000 && S.el.screen.clientHeight > S.el.screen.clientWidth * 1.2 ? '2' : '1';
  if (S.tray.style.getPropertyValue('--rows') !== rows) S.tray.style.setProperty('--rows', rows);
  const st = S.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 80 || H < 80) return;
  const n = S.story.panels.length, strip = n > 1, wide = W > H * 1.12, pad = 10, big = 64, gap = 16;
  const acts = 1 + (S.story.lvl === 6 ? 1 : 0), voices = S.micOff ? 0 : 1;
  const fx = 0.045, ft = 0.1, fb = 0.07;
  let L;
  if (wide) {
    const bw = Math.max(112, Math.min(176, W * 0.15)), rw = voices ? big + 20 : 0;
    const room = H - pad * 2 - (big + 12) * acts - gap * n;
    const tw = strip ? Math.min(bw - 14, ((room / n) * 4) / 3) : 0;
    L = { wide, tw, th: tw * 0.75, board: { x: pad + 4, y: pad + 8 }, area: { x: bw + pad * 2, y: pad, w: W - bw - rw - pad * 3, h: H - pad * 2 } };
  } else {
    const tw = strip ? Math.min((W - pad * 2 - gap * (n - 1)) / n, 210) : 0, th = tw * 0.75, top = strip ? th + 18 : 0, bottom = big + 20;
    L = { wide, tw, th, board: { x: pad + (W - pad * 2 - (tw * n + gap * (n - 1))) / 2, y: pad + 6 }, area: { x: pad, y: top + pad, w: W - pad * 2, h: H - top - bottom - pad * 2 } };
  }
  // the picture, 4:3, inside a frame of curtains
  const pw = Math.floor(Math.min(L.area.w / (1 + 2 * fx), L.area.h / (0.75 * (1 + ft + fb)))), ph = Math.round(pw * 0.75);
  const fw = pw * (1 + 2 * fx), fh = ph * (1 + ft + fb);
  const fx0 = L.area.x + (L.area.w - fw) / 2, fy0 = wide ? L.area.y + (L.area.h - fh) / 2 : L.area.y + Math.min(12, (L.area.h - fh) / 2);
  Object.assign(L, { pw, ph, k: pw / 100, px: Math.round(fx0 + pw * fx), py: Math.round(fy0 + ph * ft), fx0, fy0, fw, fh });
  S.L = L;
  // where the buttons go
  if (wide && S.playBtn.parentNode !== S.board) S.board.append(S.playBtn, S.pzBtn);
  if (!wide && S.playBtn.parentNode !== S.rail) S.rail.prepend(S.playBtn, S.pzBtn);
  S.board.classList.toggle('col', wide);
  S.board.style.gap = gap + 'px';
  S.rail.classList.toggle('col', wide);
  Object.assign(L, { W, H, big, pad });
  placeBoard();
  placeRail();
  drawFrame();
  Object.assign(S.panelEl.style, { width: pw + 'px', height: ph + 'px', transform: `translate(${L.px}px, ${L.py}px)` });
  drawScene();
  S.pups.forEach(placePup);
  S.story.panels.forEach((_, i) => drawThumb(i));
  S.sceneBtn.style.translate = `${L.px + pw - 60}px ${L.py + 8}px`;  // translate, so the press squish (scale) shrinks it in place
  S.badge.hidden = S.story.lvl !== 6;
  if (S.story.lvl === 6) { S.badge.innerHTML = ROLES[S.pi]; S.badge.style.transform = `translate(${L.px + 8}px, ${L.py + 8}px)`; }
  S.trash.style.transform = `translate(${L.px + pw - 76}px, ${L.py + ph - 76}px)`;
  placePicker();
  placeAsk();
  placeTools();
  if (S.show) layoutShow();
  if (S.pz) layoutPuzzle();
}
function placeRail() {
  const L = S.L;
  if (!L) return;
  if (L.wide) { S.rail.style.transform = `translate(${L.W - L.big - L.pad - 6}px, ${L.py + 10}px)`; return; }
  const count = [S.playBtn, S.pzBtn, S.mic, S.voice].filter((b) => !b.hidden).length, rwid = count * L.big + (count - 1) * 12;
  S.rail.style.transform = `translate(${(L.W - rwid) / 2}px, ${Math.min(L.H - L.big - 8, L.fy0 + L.fh + 12)}px)`;
}
function placeBoard() {
  const L = S.L;
  if (!L) return;
  S.board.style.transform = `translate(${L.board.x}px, ${L.board.y}px)`;
  (S.thumbs || []).forEach((b) => { b.style.width = L.tw + 'px'; b.style.height = L.th + 'px'; });
}
function placePicker() {
  const L = S.L;
  if (!L || S.picker.hidden) return;
  const cols = L.pw > L.ph * 1.1 ? 3 : 2, rows = Math.ceil(ART_DATA.scenes.length / cols), gap = 12, padIn = 14;
  const cw = Math.min((L.pw - padIn * 2 - gap * (cols - 1)) / cols, ((L.ph - padIn * 2 - gap * (rows - 1)) / rows) * (4 / 3)), ch = cw * 0.75;
  Object.assign(S.picker.style, { width: L.pw + 'px', height: L.ph + 'px', transform: `translate(${L.px}px, ${L.py}px)`, gridTemplateColumns: `repeat(${cols}, ${cw}px)` });
  S.picker.querySelectorAll('.ss-pick').forEach((b) => {
    const cv = b.firstChild;
    b.style.width = cw + 'px';
    b.style.height = ch + 'px';
    if (cv.dataset.w !== String(Math.round(cw))) {
      cv.dataset.w = Math.round(cw);
      fitCanvas(cv, cw, ch).drawImage(sprite('scene', b.dataset.scene, cw, ch), 0, 0, cw, ch);
    }
  });
}
function placeAsk() {
  const L = S.L;
  if (!L || S.ask.hidden) return;
  Object.assign(S.ask.style, { width: L.pw + 'px', height: L.ph + 'px', transform: `translate(${L.px}px, ${L.py}px)` });
}
// The little theatre round the picture: curtains drawn back, a valance, a wooden stage floor.
function drawFrame() {
  const L = S.L, c = fitCanvas(S.frame, L.fw, L.fh);
  S.frame.style.transform = `translate(${L.fx0}px, ${L.fy0}px)`;
  const ox = L.px - L.fx0, oy = L.py - L.fy0;
  c.fillStyle = '#C98B4E';
  c.strokeStyle = '#2A3350';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect ? c.roundRect(4, oy + L.ph - 6, L.fw - 8, L.fh - oy - L.ph + 2, 8) : c.rect(4, oy + L.ph - 6, L.fw - 8, L.fh - oy - L.ph + 2);
  c.fill();
  c.stroke();
  c.strokeStyle = 'rgba(42, 51, 80, .25)';
  for (let x = 40; x < L.fw - 20; x += 70) { c.beginPath(); c.moveTo(x, oy + L.ph + 4); c.lineTo(x, L.fh - 8); c.stroke(); }
  c.fillStyle = '#2A1E3A';
  c.fillRect(ox - 4, oy - 4, L.pw + 8, L.ph + 8);
  drawCurtainsSide(c, L, ox, oy);
}
function drawCurtainsSide(c, L, ox, oy) {
  const sw = ox + L.pw * 0.02, top = 0, bot = oy + L.ph;
  [[0, 1], [L.fw, -1]].forEach(([edge, d]) => {
    c.beginPath();
    c.moveTo(edge, top);
    c.lineTo(edge + d * sw * 1.2, top);
    c.quadraticCurveTo(edge + d * sw * 0.6, bot * 0.6, edge + d * sw, bot);
    c.lineTo(edge, bot);
    c.closePath();
    const g = c.createLinearGradient(d > 0 ? edge : edge - sw, 0, d > 0 ? edge + sw : edge, 0);
    g.addColorStop(0, '#A81E36');
    g.addColorStop(0.5, '#D8344F');
    g.addColorStop(1, '#A81E36');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = '#5A1020';
    c.lineWidth = 2.5;
    c.stroke();
  });
  const vh = oy * 0.95, r = Math.max(10, L.fw / 30);
  c.fillStyle = '#C42A44';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(L.fw, 0);
  c.lineTo(L.fw, vh - r * 0.4);
  for (let px = L.fw; px > 0; px -= 2 * r) c.arc(px - r, vh - r * 0.4, r, 0, Math.PI, false);
  c.closePath();
  c.fill();
  c.strokeStyle = '#FFC83D';
  c.lineWidth = 3.5;
  c.stroke();
}
