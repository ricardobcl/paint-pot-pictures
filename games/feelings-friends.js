// games/feelings-friends.js: Feelings Friends. In a little scene something happens to a friend (an ice cream falls, a
// present arrives, thunder rumbles) and the friend's face is left blank. She picks the face that shows how the friend
// feels, then one of three pictures of what would help: a hug, a new ice cream, sharing hers. The friend cheers up. At
// 4 the faces are happy and sad; at 5 angry and scared too; at 6 two friends who wanted different things feel
// differently about one thing. A calm corner has a balloon that slowly swells and shrinks, to breathe along with.
const store = gameStore('feelings-friends');
let G = null;   // the round and what's on the screen, while the game is open
let E = null;   // its elements, made once in build()

/* ---------- feelings, and the faces that show them ---------- */
const INKC = '#2A3350';
const FEELS = ['happy', 'sad', 'angry', 'scared'];
// Each feeling's word (in Portuguese, for a boy and for a girl), and the tint of its button.
const FEEL = {
  happy: { tint: '#FFE27A', en: 'happy', pt: 'contente', ptf: 'contente' },
  sad: { tint: '#A9D4FA', en: 'sad', pt: 'triste', ptf: 'triste' },
  angry: { tint: '#FFB0A8', en: 'angry', pt: 'zangado', ptf: 'zangada' },
  scared: { tint: '#D6C2FA', en: 'scared', pt: 'assustado', ptf: 'assustada' },
};
// The friends: the Bakery's customers and two more, from tools/gen/game_feelings_friends.py, with where their eyes
// are (the art draws no face: drawFace does), and their names for the voice.
const KINDS = {
  bunny: { y: 45, en: 'the bunny', pt: 'o coelhinho' },
  bear: { y: 43, en: 'the bear', pt: 'o ursinho' },
  cat: { y: 45, en: 'the kitten', pt: 'o gatinho' },
  fox: { y: 44, en: 'the fox', pt: 'a raposa', f: true },
  princess: { y: 48, en: 'the princess', pt: 'a princesa', f: true },
  unicorn: { y: 45, en: 'the unicorn', pt: 'o unicórnio' },
  dragon: { y: 43, en: 'the little dragon', pt: 'o dragãozinho' },
  teddy: { y: 43, en: 'the teddy', pt: 'o ursinho de peluche' },
  puppy: { y: 44, en: 'the puppy', pt: 'o cãozinho' },
};
const KIND_IDS = Object.keys(KINDS);
const EYE = 9.5;   // the eyes, either side of the face's middle, in the art's units
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const nameOf = (kind) => ({ en: KINDS[kind].en, pt: KINDS[kind].pt });
const feelWord = (feel, kind) => ({ en: FEEL[feel].en, pt: KINDS[kind].f ? FEEL[feel].ptf : FEEL[feel].pt });

// A face, drawn in the art's units: (x, y) is between the eyes. feel: happy, sad, angry, scared, calm (a gentle
// smile, before anything happens and after a big breath) or blank (none: the question mark shows instead).
function drawFace(c, x, y, feel) {
  if (feel === 'blank') return;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = c.fillStyle = INKC;
  const L = x - EYE, R = x + EYE;
  const dot = (cx, cy, rx, ry) => { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  const stroke = (w, f) => { c.lineWidth = w; c.beginPath(); f(); c.stroke(); };
  const eyes = (rx, ry, dy = 0) => [L, R].forEach((ex) => {
    c.fillStyle = INKC; dot(ex, y + dy, rx, ry);
    c.fillStyle = '#FFFFFF'; dot(ex - rx * 0.34, y + dy - ry * 0.38, rx * 0.4, rx * 0.4);
  });
  // cheeks: rosy, redder when angry, pale when scared
  c.fillStyle = feel === 'angry' ? 'rgba(255,92,92,.8)' : feel === 'scared' ? 'rgba(255,170,190,.45)' : '#FF9FB8';
  dot(L - 6, y + 8, 4.2, 2.7);
  dot(R + 6, y + 8, 4.2, 2.7);
  c.fillStyle = INKC;
  if (feel === 'happy') {
    // eyes squeezed into smiling arcs, and a wide open smile
    [L, R].forEach((ex) => stroke(2.3, () => c.arc(ex, y + 1.6, 3.6, Math.PI * 1.12, Math.PI * 1.88)));
    c.fillStyle = '#B23A5A';
    c.beginPath(); c.arc(x, y + 9.6, 6, 0, Math.PI); c.closePath(); c.fill();
    c.lineWidth = 1.3; c.stroke();
    c.fillStyle = '#FF8FA8'; dot(x, y + 13, 3, 1.6);
  } else if (feel === 'calm') {
    eyes(3.2, 4);
    stroke(2, () => c.arc(x, y + 9.4, 4.2, 0.18 * Math.PI, 0.82 * Math.PI));
  } else if (feel === 'sad') {
    // brows up in the middle, eyes looking down, a frown, and a tear
    eyes(3, 3.7, 1.2);
    stroke(1.9, () => { c.moveTo(L - 4.6, y - 4.8); c.lineTo(L + 3.2, y - 8.2); c.moveTo(R + 4.6, y - 4.8); c.lineTo(R - 3.2, y - 8.2); });
    stroke(2.1, () => c.arc(x, y + 16, 5, 1.18 * Math.PI, 1.82 * Math.PI));
    c.fillStyle = '#5BB4F0';
    c.beginPath(); c.moveTo(L - 0.6, y + 5.4); c.quadraticCurveTo(L + 2.4, y + 10, L - 0.6, y + 11.2); c.quadraticCurveTo(L - 3.6, y + 10, L - 0.6, y + 5.4); c.fill();
    c.lineWidth = 0.9; c.strokeStyle = '#2A7FC0'; c.stroke();
  } else if (feel === 'angry') {
    // brows down in the middle, narrowed eyes, teeth pressed together
    eyes(2.9, 3, 1.2);
    stroke(2.6, () => { c.moveTo(L - 4.8, y - 6.6); c.lineTo(L + 3.6, y - 3); c.moveTo(R + 4.8, y - 6.6); c.lineTo(R - 3.6, y - 3); });
    c.fillStyle = '#FFFFFF';
    c.beginPath(); if (c.roundRect) c.roundRect(x - 6, y + 9.4, 12, 5.2, 2); else c.rect(x - 6, y + 9.4, 12, 5.2); c.fill();
    c.lineWidth = 1.4; c.stroke();
    stroke(1, () => { c.moveTo(x - 6, y + 12); c.lineTo(x + 6, y + 12); c.moveTo(x - 2, y + 9.4); c.lineTo(x - 2, y + 14.6); c.moveTo(x + 2, y + 9.4); c.lineTo(x + 2, y + 14.6); });
  } else if (feel === 'scared') {
    // wide eyes, worried brows high up, a wobbly mouth, and a drop of sweat
    [L, R].forEach((ex) => {
      c.fillStyle = '#FFFFFF'; dot(ex, y, 4.3, 4.6);
      c.lineWidth = 1.3; c.beginPath(); c.ellipse(ex, y, 4.3, 4.6, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = INKC; dot(ex, y + 0.8, 1.9, 2.1);
    });
    stroke(1.9, () => { c.moveTo(L - 4.6, y - 7.2); c.lineTo(L + 3, y - 9.6); c.moveTo(R + 4.6, y - 7.2); c.lineTo(R - 3, y - 9.6); });
    stroke(1.9, () => { for (let k = 0; k <= 12; k++) { const px = x - 6 + k, py = y + 12 + Math.sin(k * 1.05) * 1.3; if (k) c.lineTo(px, py); else c.moveTo(px, py); } });
    c.fillStyle = '#9FD8FF';
    const sx = R + 9.5, sy = y - 9;
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + 3, sy + 4.6, sx, sy + 5.8); c.quadraticCurveTo(sx - 3, sy + 4.6, sx, sy); c.fill();
    c.lineWidth = 0.9; c.strokeStyle = '#2A7FC0'; c.stroke();
  }
  c.restore();
}
// A feeling's button: a round yellow face on its tint, the same face the friend will wear.
function drawFeelButton(cv, feel, px) {
  const c = fitCanvas(cv, px, px), s = px / 60;
  c.clearRect(0, 0, px, px);
  c.save();
  c.translate(px / 2, px / 2);
  c.scale(s, s);
  c.translate(-50, -46);
  c.lineWidth = 1.6;
  c.strokeStyle = INKC;
  c.fillStyle = '#FFD447';
  c.beginPath(); c.arc(50, 46, 23, 0, Math.PI * 2); c.fill(); c.stroke();
  drawFace(c, 50, 44, feel);
  c.restore();
}

/* ---------- art: the friends, the scenes' things, and the pictures of what helps ---------- */
const artIn = (game, id) => ((ART_DATA.games && ART_DATA.games[game]) || []).find((a) => a.id === id);
// A picture by its key: 'stk:<sticker>', 'ff:<this game's art>', 'tc:<Teddy Clinic's art>'.
function artOf(key) {
  const i = key.indexOf(':'), src = key.slice(0, i), id = key.slice(i + 1);
  if (src === 'stk') { const a = STICKS.get(id); return a ? { a, sticker: true } : null; }
  const a = artIn(src === 'tc' ? 'teddy-clinic' : 'feelings-friends', id);
  return a ? { a } : null;
}
// Its height for a width of 1.
function aspectOf(key) {
  const p = artOf(key);
  if (!p) return 1;
  if (p.sticker) { const d = stickerDims(p.a); return d.h / d.w; }
  return p.a.box[1] / p.a.box[0];
}
// Draw it into a canvas w x h CSS px, keeping its shape, in the middle.
function paintKey(cv, key, w, h) {
  const p = artOf(key);
  if (p && p.sticker) { paintSticker(cv, p.a, w, h, false); return; }
  const c = fitCanvas(cv, w, h);
  c.clearRect(0, 0, w, h);
  if (!p) return;
  const [bw, bh] = p.a.box, s = Math.min(w / bw, h / bh);
  c.save();
  c.translate((w - bw * s) / 2, (h - bh * s) / 2);
  c.scale(s, s);
  drawArt(c, p.a, p.a, null, 1.3 / s);
  c.restore();
}
// A friend wearing a face, in a canvas px square.
function drawFriend(cv, kind, feel, px) {
  const c = fitCanvas(cv, px, px), a = artIn('feelings-friends', 'friend-' + kind), s = px / 100;
  c.clearRect(0, 0, px, px);
  c.save();
  c.scale(s, s);
  if (a) drawArt(c, a, a, null, 1.25 / s);
  drawFace(c, 50, KINDS[kind].y, feel);
  c.restore();
}

/* ---------- the scenes ----------
   A scene is 100 x 75 units, on one of the sticker scenes. Its friends stand at its foot: one in the middle, F = 52
   wide, or two, 40 wide, at 29 and 71. Its things move on frames { t (ms), x, y (the middle), r (deg), sx, sy (its
   scale), o (opacity) }, each keeping whatever it doesn't say from the frame before. key is what it is (see artOf;
   'fx:dim', 'fx:night', 'fx:rain' and 'fx:snow' cover the scene, 'bg:<scene>' is another sticker scene fading in),
   w its width in units, back: behind the friends. undo: put back as it was when she helps (the tower built again);
   dark: gone when a light comes on, or once she has helped anyway; passes: gone once she has helped (the storm);
   swap: gone when a gift takes its place. */
const P = (key, w, frames, more = {}) => ({ key, w, frames, ...more });
const ONE = [{ x: 50, F: 52 }], TWO = [{ x: 29, F: 40 }, { x: 71, F: 40 }];
// where a friend holds a gift: in front of its paws
const holdAt = (f) => ({ x: f.x + f.F * 0.17, y: 75 - f.F * 0.17, w: f.F * 0.32 });
const hop = (x, y, t0, n, h = 3, step = 220) => Array.from({ length: n * 2 }, (_, k) => ({ t: t0 + k * step / 2, x, y: y - (k % 2 ? 0 : h) }));
const tower = (x, base, s, t0, fall) => [['red', 0], ['yellow', 1], ['blue', 2]].map(([c, i]) => {
  const y = base - s * 0.38 - i * s * 0.76;
  return P('ff:block-' + c, s, [{ t: 0, x: x + (i - 1) * s * 0.03, y, r: [-4, 3, -2][i] }, { t: t0 }, { t: t0 + 450, ...fall[i] }], { undo: true });
});
const SCENES = {
  // ---- at 4: happy or sad ----
  icecream: {
    lv: 4, bg: 'meadow', feel: [['sad', 'angry']], help: ['hug', 'icecream', 'share'],
    says: { en: 'Oh no! The ice cream fell!', pt: 'Oh não! O gelado caiu!' },
    props: [
      P('ff:splat', 20, [{ t: 0, x: 81, y: 69, sx: 0.2, o: 0 }, { t: 1500 }, { t: 1800, sx: 1, o: 1 }], { back: true }),
      P('stk:ice-cream', 14, [{ t: 0, x: 61, y: 61 }, { t: 600 }, { t: 900, x: 63, y: 59, r: 25 }, { t: 1300, x: 75, y: 59, r: 120 }, { t: 1600, x: 81, y: 63, r: 172 }]),
    ],
  },
  balloon: {
    lv: 4, bg: 'meadow', feel: [['sad']], help: ['hug', 'balloon', 'ball'],
    says: { en: 'Oh no! The balloon flew away!', pt: 'Oh não! O balão voou!' },
    props: [P('stk:balloon', 13, [{ t: 0, x: 64, y: 42 }, { t: 500 }, { t: 900, x: 66, y: 36, r: 8 }, { t: 2300, x: 84, y: -14, r: -10 }])],
  },
  rain: {
    lv: 4, bg: 'meadow', feel: [['sad']], help: ['hug', 'umbrella', 'dance'],
    says: { en: 'Oh no! Rain! No more playing outside.', pt: 'Oh não! Chuva! Acabou a brincadeira lá fora.' },
    props: [
      P('stk:ball', 12, [{ t: 0, x: 81, y: 67 }], { back: true }),
      P('ff:raincloud', 36, [{ t: 0, x: 122, y: 13 }, { t: 1300, x: 66, y: 13 }]),
      P('fx:rain', 100, [{ t: 0, o: 0 }, { t: 1000 }, { t: 1700, o: 1 }]),
    ],
  },
  present: {
    lv: 4, bg: 'castle', feel: [['happy']], help: ['hug', 'highfive', 'dance'],
    says: { en: 'Look! A present!', pt: 'Olha! Um presente!' },
    props: [P('stk:present', 15, [{ t: 0, x: 78, y: -16, o: 1 }, { t: 300 }, { t: 1000, x: 78, y: 65 }, { t: 1150, y: 61 }, { t: 1300, y: 65 }])],
    sparkle: 1300,
  },
  rainbow: {
    lv: 4, bg: 'meadow', feel: [['happy']], help: ['hug', 'highfive', 'dance'],
    says: { en: 'Look! A rainbow!', pt: 'Olha! Um arco-íris!' },
    props: [P('stk:rainbow', 46, [{ t: 0, x: 50, y: 34, o: 0, sx: 0.8, sy: 0.8 }, { t: 300 }, { t: 1700, y: 19, o: 1, sx: 1, sy: 1 }], { back: true })],
    sparkle: 1700,
  },
  puppy: {
    lv: 4, bg: 'meadow', feel: [['happy']], help: ['hug', 'highfive', 'ball'], not: ['puppy'],
    says: { en: 'A puppy wants to play!', pt: 'Um cãozinho quer brincar!' },
    props: [P('stk:puppy', 17, [{ t: 0, x: 118, y: 65 }, ...hop(96, 65, 300, 2, 4, 360), { t: 1060, x: 80, y: 65 }, ...hop(80, 65, 1200, 2, 3)])],
  },
  cupcake: {
    lv: 4, bg: 'bedroom', feel: [['happy']], help: ['hug', 'highfive', 'dance'],
    says: { en: 'Yum! A cupcake, just for you!', pt: 'Que bom! Um cupcake só para ti!' },
    props: [P('stk:cupcake', 12, [{ t: 0, x: 112, y: 66, r: 10 }, { t: 300 }, { t: 1100, x: 78, y: 66, r: 0 }, { t: 1250, y: 63 }, { t: 1400, y: 66 }])],
    sparkle: 1400,
  },
  // ---- at 5: angry and scared too ----
  tower: {
    lv: 5, bg: 'bedroom', feel: [['angry', 'sad']], help: ['breathe', 'rebuild', 'hug'],
    says: { en: 'Oh no! The ball knocked the tower down!', pt: 'Oh não! A bola deitou a torre abaixo!' },
    props: [
      ...tower(80, 71, 11, 1000, [{ x: 83, y: 66, r: 24 }, { x: 71, y: 67, r: -50 }, { x: 93, y: 66.5, r: 85 }]),
      P('stk:ball', 8, [{ t: 0, x: 112, y: 67, r: 0 }, { t: 300 }, { t: 1000, x: 87, y: 67, r: -340 }, { t: 1400, x: 93, y: 57, r: -300 }, { t: 1700, x: 94, y: 59, r: -290 }], { undo: true }),
    ],
  },
  painting: {
    lv: 5, bg: 'bedroom', feel: [['angry', 'sad']], help: ['breathe', 'paper', 'hug'],
    says: { en: 'Oh no! Paint spilled on the picture!', pt: 'Oh não! A tinta caiu no desenho!' },
    props: [
      P('ff:easel', 24, [{ t: 0, x: 81, y: 58 }], { back: true }),
      P('ff:spill', 15, [{ t: 0, x: 80, y: 55, o: 0, sx: 0.3, sy: 0.3 }, { t: 900 }, { t: 1200, o: 1, sx: 1, sy: 1 }], { undo: true }),
      P('ff:pot', 9, [{ t: 0, x: 91, y: 45, r: 0 }, { t: 500 }, { t: 700, r: 12 }, { t: 1000, x: 88, y: 44, r: -110 }, { t: 1500, x: 89, y: 70, r: -100 }], { undo: true }),
    ],
  },
  thunder: {
    lv: 5, bg: 'meadow', feel: [['scared']], help: ['hands', 'hug', 'blanket'], rumble: 1100,
    says: { en: 'Boom! A thunderstorm!', pt: 'Bum! Uma trovoada!' },
    props: [
      P('fx:dim', 100, [{ t: 0, o: 0 }, { t: 400 }, { t: 1100, o: 0.45 }], { back: true, passes: true }),
      P('ff:storm', 30, [{ t: 0, x: -22, y: 16 }, { t: 1000, x: 22, y: 16 }, { t: 1150, x: 23.5 }, { t: 1300, x: 21 }, { t: 1450, x: 23 }, { t: 1600, x: 22 }], { passes: true }),
    ],
    jump: 1150,
  },
  dark: {
    lv: 5, bg: 'bedroom', feel: [['scared']], help: ['lamp', 'teddy', 'hug'], not: ['teddy'],
    says: { en: 'The light went out! It\'s dark.', pt: 'A luz apagou-se! Está escuro.' },
    // the room goes dark behind the friend, whose face must still show
    props: [P('fx:night', 100, [{ t: 0, o: 0 }, { t: 600 }, { t: 1300, o: 1 }], { dark: true, back: true })],
  },
  // ---- at 6: two friends who wanted different things ----
  snow: {
    lv: 6, bg: 'meadow', two: true, want: ['stk:snowman', 'stk:sun'], feel: [['happy'], ['sad', 'angry']], help: ['hug', 'mug', 'snowman'], helps: [1],
    says: { en: 'Look! Snow!', pt: 'Olha! Neve!' },
    props: [P('bg:snow', 100, [{ t: 0, o: 0 }, { t: 700 }, { t: 2000, o: 1 }], { back: true }), P('fx:snow', 100, [{ t: 0, o: 0 }, { t: 500 }, { t: 1300, o: 1 }])],
  },
  cakes: {
    lv: 6, bg: 'bedroom', two: true, want: ['stk:cupcake', 'stk:donut'], feel: [['happy'], ['sad', 'angry']], help: ['donut', 'hug', 'dance'], helps: [1],
    says: { en: 'Cupcakes for everyone!', pt: 'Cupcakes para todos!' },
    props: [0, 1].map((i) => { const h = holdAt(TWO[i]); return P('stk:cupcake', h.w, [{ t: 0, x: 50, y: 90, o: 0 }, { t: 300 + i * 300 }, { t: 1100 + i * 300, x: h.x, y: h.y, o: 1 }], { swap: i === 1 }); }),
  },
  balloons: {
    lv: 6, bg: 'castle', two: true, want: ['stk:balloon', 'stk:kite'], feel: [['happy'], ['sad', 'angry']], help: ['kite', 'hug', 'hands'], helps: [1],
    says: { en: 'Balloons for everyone!', pt: 'Balões para todos!' },
    props: [0, 1].map((i) => P('stk:balloon', 11, [{ t: 0, x: TWO[i].x + 15, y: 92, r: 6 }, { t: 300 + i * 300 }, { t: 1500 + i * 300, y: 46, r: -4 }], { swap: i === 1 })),
  },
  gift: {
    lv: 6, bg: 'castle', two: true, want: ['stk:ball', 'stk:teddy'], feel: [['happy'], ['sad', 'angry']], help: ['teddy', 'hug', 'ball'], helps: [1],
    says: { en: 'A present! What\'s inside? A ball!', pt: 'Um presente! O que tem lá dentro? Uma bola!' },
    props: [
      P('stk:present', 14, [{ t: 0, x: 50, y: -16, sx: 1, sy: 1, o: 1 }, { t: 200 }, { t: 900, y: 66 }, { t: 1300, sx: 1.15, sy: 0.85 }, { t: 1600, sx: 0.2, sy: 0.2, o: 0 }]),
      P('stk:ball', 10, [{ t: 0, x: 50, y: 66, o: 0, sx: 0.3, sy: 0.3 }, { t: 1300 }, { t: 1700, y: 58, o: 1, sx: 1, sy: 1 }, { t: 1900, y: 67 }]),
    ],
    sparkle: 1700,
  },
  showers: {
    lv: 6, bg: 'meadow', two: true, want: ['ff:umbrella', 'stk:sun'], feel: [['happy'], ['sad', 'angry']], help: ['umbrella', 'hug', 'dance'], helps: [1],
    says: { en: 'Look! Rain!', pt: 'Olha! Chuva!' },
    props: [P('ff:raincloud', 36, [{ t: 0, x: 122, y: 12 }, { t: 1300, x: 50, y: 12 }]), P('fx:rain', 100, [{ t: 0, o: 0 }, { t: 1000 }, { t: 1700, o: 1 }])],
  },
  sneeze: {
    lv: 6, bg: 'bedroom', two: true, feel: [['angry', 'sad'], ['sad', 'scared']], help: ['rebuild', 'hug', 'breathe'], helps: [0, 1],
    says: { en: 'Achoo! Oh no, the tower fell down!', pt: 'Atchim! Oh não, a torre caiu!' },
    props: [...tower(50, 72, 10, 1100, [{ x: 46, y: 67.5, r: -30 }, { x: 38, y: 68, r: -70 }, { x: 56, y: 68, r: 60 }])],
    sneeze: 1000,
  },
};
const SCENE_IDS = Object.keys(SCENES);
// What she can do to help: its picture, and what it does (give: it goes into the friend's paws; hug: it melts into
// hearts and the friend is squeezed; dance: music and a wiggle; breathe: the calm balloon swells twice; rebuild:
// what happened is put back; light: the dark goes).
const HELPS = {
  hug: { key: 'ff:hug', act: 'hug', name: { en: 'A hug', pt: 'Um abraço' } },
  hands: { key: 'ff:hands', act: 'hug', name: { en: 'Hold hands', pt: 'Dar a mão' } },
  highfive: { key: 'ff:highfive', act: 'hug', name: { en: 'A high five', pt: 'Mais cinco' } },
  dance: { key: 'ff:notes', act: 'dance', name: { en: 'Sing and dance', pt: 'Cantar e dançar' } },
  breathe: { key: 'ff:breath', act: 'breathe', name: { en: 'Big breaths', pt: 'Respirar fundo' } },
  icecream: { key: 'stk:ice-cream', act: 'give', name: { en: 'A new ice cream', pt: 'Um gelado novo' } },
  share: { key: 'ff:sundae', act: 'give', name: { en: 'Share yours', pt: 'Partilhar o teu' } },
  balloon: { key: 'stk:balloon', act: 'give', name: { en: 'A new balloon', pt: 'Um balão novo' } },
  ball: { key: 'stk:ball', act: 'give', name: { en: 'Play together', pt: 'Brincar juntos' } },
  umbrella: { key: 'ff:umbrella', act: 'give', name: { en: 'An umbrella', pt: 'Um guarda-chuva' } },
  snowman: { key: 'stk:snowman', act: 'give', name: { en: 'Make a snowman together', pt: 'Fazer um boneco de neve juntos' } },
  mug: { key: 'tc:mug', act: 'give', name: { en: 'A warm drink', pt: 'Uma bebida quente' } },
  blanket: { key: 'tc:blanket', act: 'give', name: { en: 'A cozy blanket', pt: 'Uma mantinha' } },
  teddy: { key: 'stk:teddy', act: 'give', name: { en: 'A teddy to cuddle', pt: 'Um peluche para abraçar' } },
  donut: { key: 'stk:donut', act: 'give', name: { en: 'A donut', pt: 'Um donut' } },
  kite: { key: 'stk:kite', act: 'give', name: { en: 'A kite', pt: 'Um papagaio' } },
  lamp: { key: 'ff:lamp', act: 'light', name: { en: 'A night light', pt: 'Uma luz de presença' } },
  rebuild: { key: 'ff:tower', act: 'rebuild', name: { en: 'Build it again', pt: 'Construir outra vez' } },
  paper: { key: 'ff:paper', act: 'rebuild', name: { en: 'Paint a new one', pt: 'Pintar outro' } },
};
const LEVELS = [{ n: 4, shown: '' }, { n: 5, shown: '' }, { n: 6, shown: '' }];
const LEVEL_NAMES = { 4: { en: 'Happy or sad', pt: 'Contente ou triste' }, 5: { en: 'Four feelings', pt: 'Quatro sentimentos' }, 6: { en: 'Two friends, two feelings', pt: 'Dois amigos, dois sentimentos' } };
const ROUND = { 4: 3, 5: 3, 6: 2 };   // scenes in a round
const WORDS = {
  ask: { en: 'How does {who} feel?', pt: 'Como se sente {who}?' },
  is: { en: '{Who} is {feel}.', pt: '{Who} está {feel}.' },
  help: { en: 'What would help?', pt: 'O que pode ajudar?' },
  joy: { en: 'Let\'s be happy together!', pt: 'Vamos festejar juntos!' },
  better: { en: 'Now {who} feels better!', pt: 'Agora {who} já está melhor!' },
  both: { en: 'Now they both feel better!', pt: 'Agora estão os dois melhor!' },
  hooray: { en: 'Hooray!', pt: 'Viva!' },
  done: { en: 'You helped everyone!', pt: 'Ajudaste toda a gente!' },
  calm: { en: 'Let\'s breathe with the balloon.', pt: 'Vamos respirar com o balão.' },
  in: { en: 'Breathe in…', pt: 'Inspira…' },
  out: { en: '…and out.', pt: '…e expira.' },
  calmBtn: { en: 'Calm corner', pt: 'Cantinho da calma' },
  again: { en: 'Play again', pt: 'Jogar outra vez' },
};
// Say words with {placeholders}, filled for each language.
const say2 = (w, vars, opts) => say({ en: tr(w.en, vars.en), pt: tr(w.pt, vars.pt) }, opts);

/* ---------- a round: which scenes, and how far she is ----------
   { v: 1, level, list: [{ s: scene id, kinds: [friend kinds] }], i: the scene now, phase: 'face' (picking faces),
   'help' (picking what helps) or 'done', faces: the face picked for each friend of the scene now (or null), gift: what
   helped in the last scene, to show it once the round is done }. */
const any = (a) => a[(Math.random() * a.length) | 0];
function makeRound(level) {
  const last = store.get('last', []), was = Array.isArray(last) ? last : [];
  const pick = (ids, n) => {
    const fresh = shuffle(ids.filter((id) => !was.includes(id))), old = shuffle(ids.filter((id) => was.includes(id)));
    return [...fresh, ...old].slice(0, n);
  };
  const at = (lv, feel) => SCENE_IDS.filter((id) => SCENES[id].lv === lv && (!feel || SCENES[id].feel[0][0] === feel));
  let ids;
  if (level === 4) {
    const one = [...pick(at(4, 'sad'), 1), ...pick(at(4, 'happy'), 1)];
    ids = shuffle([...one, ...pick(at(4).filter((id) => !one.includes(id)), 1)]);
  } else if (level === 5) {
    ids = shuffle([...pick(at(5, 'angry'), 1), ...pick(at(5, 'scared'), 1), ...pick(at(4), 1)]);
  } else ids = pick(at(6), ROUND[6]);
  store.set('last', ids);
  // friends: different ones all round, when there are enough
  const used = [];
  const list = ids.map((s) => {
    const sc = SCENES[s], n = sc.two ? 2 : 1, kinds = [];
    for (let k = 0; k < n; k++) {
      const ok = KIND_IDS.filter((id) => !(sc.not || []).includes(id) && !kinds.includes(id));
      const kind = any(ok.filter((id) => !used.includes(id)).length ? ok.filter((id) => !used.includes(id)) : ok);
      kinds.push(kind);
      used.push(kind);
    }
    return { s, kinds };
  });
  return { v: 1, level, list, i: 0, phase: 'face', faces: list[0].kinds.map(() => null), gift: null };
}
// A saved round, checked through; anything wrong with it and a new one is made.
function goodRound(R) {
  if (!R || typeof R !== 'object' || R.v !== 1 || ![4, 5, 6].includes(R.level) || !Array.isArray(R.list) || !R.list.length || R.list.length > 4) return false;
  const lvOk = (sc) => (R.level === 6 ? sc.lv === 6 : sc.lv <= R.level);
  if (!R.list.every((e) => e && typeof e === 'object' && Object.prototype.hasOwnProperty.call(SCENES, e.s) && lvOk(SCENES[e.s]) && Array.isArray(e.kinds) &&
    e.kinds.length === (SCENES[e.s].two ? 2 : 1) && e.kinds.every((k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(KINDS, k)))) return false;
  if (!['face', 'help', 'done'].includes(R.phase) || !Number.isInteger(R.i) || R.i < 0 || R.i >= R.list.length) return false;
  const sc = SCENES[R.list[R.i].s];
  if (!Array.isArray(R.faces) || R.faces.length !== sc.feel.length) return false;
  if (!R.faces.every((f, k) => f === null || (FEELS.includes(f) && sc.feel[k].includes(f)))) return false;
  // faces are picked in turn, and all of them before helping
  const n = R.faces.filter((f) => f !== null).length;
  if (R.faces.some((f, k) => f === null && R.faces.slice(k).some((g) => g !== null))) return false;
  if (R.phase === 'face' && n === R.faces.length) return false;
  if (R.phase !== 'face' && n !== R.faces.length) return false;
  if (R.phase === 'done' && (R.i !== R.list.length - 1 || !sc.help.includes(R.gift))) return false;
  return true;
}
const levelNow = () => { const n = store.get('level', 4); return [4, 5, 6].includes(n) ? n : 4; };
const save = () => { if (G) store.set('round', G.R); };
const sceneNow = () => SCENES[G.R.list[G.R.i].s];
const kindsNow = () => G.R.list[G.R.i].kinds;
// the friend whose face she picks now
const turnNow = () => Math.max(0, G.R.faces.indexOf(null));

/* ---------- the tile, the level buttons and the calm corner's button ---------- */
const faceSvg = (cx, cy, r, fill, feel) => {
  const s = r / 23, e = 9.5 * s, y = cy - 2 * s, w = Math.max(1.2, 2.2 * s);
  const eyes = feel === 'happy' ? `<path d="M${cx - e - 3.4 * s} ${y + 1.4 * s}q${3.4 * s} ${-4.4 * s} ${6.8 * s} 0M${cx + e - 3.4 * s} ${y + 1.4 * s}q${3.4 * s} ${-4.4 * s} ${6.8 * s} 0" fill="none" stroke="${INKC}" stroke-width="${w}" stroke-linecap="round"/>`
    : `<ellipse cx="${cx - e}" cy="${y + s}" rx="${3 * s}" ry="${3.7 * s}" fill="${INKC}"/><ellipse cx="${cx + e}" cy="${y + s}" rx="${3 * s}" ry="${3.7 * s}" fill="${INKC}"/>`;
  const brows = feel === 'sad' ? `<path d="M${cx - e - 4.6 * s} ${y - 4.8 * s}L${cx - e + 3.2 * s} ${y - 8.2 * s}M${cx + e + 4.6 * s} ${y - 4.8 * s}L${cx + e - 3.2 * s} ${y - 8.2 * s}" stroke="${INKC}" stroke-width="${w * 0.85}" stroke-linecap="round"/>`
    : feel === 'angry' ? `<path d="M${cx - e - 4.8 * s} ${y - 6.6 * s}L${cx - e + 3.6 * s} ${y - 3 * s}M${cx + e + 4.8 * s} ${y - 6.6 * s}L${cx + e - 3.6 * s} ${y - 3 * s}" stroke="${INKC}" stroke-width="${w * 1.1}" stroke-linecap="round"/>`
      : feel === 'scared' ? `<path d="M${cx - e - 4.6 * s} ${y - 7.2 * s}L${cx - e + 3 * s} ${y - 9.6 * s}M${cx + e + 4.6 * s} ${y - 7.2 * s}L${cx + e - 3 * s} ${y - 9.6 * s}" stroke="${INKC}" stroke-width="${w * 0.85}" stroke-linecap="round"/>` : '';
  const mouth = feel === 'happy' ? `<path d="M${cx - 6.5 * s} ${y + 9.4 * s}a${6.5 * s} ${6.5 * s} 0 0 0 ${13 * s} 0z" fill="#B23A5A" stroke="${INKC}" stroke-width="${w * 0.6}" stroke-linejoin="round"/>`
    : feel === 'sad' ? `<path d="M${cx - 5 * s} ${y + 14 * s}q${5 * s} ${-5.5 * s} ${10 * s} 0" fill="none" stroke="${INKC}" stroke-width="${w}" stroke-linecap="round"/>`
      : feel === 'angry' ? `<rect x="${cx - 6 * s}" y="${y + 9.4 * s}" width="${12 * s}" height="${5 * s}" rx="${2 * s}" fill="#fff" stroke="${INKC}" stroke-width="${w * 0.6}"/>`
        : `<path d="M${cx - 6 * s} ${y + 12 * s}q${1.5 * s} ${-2 * s} ${3 * s} 0t${3 * s} 0t${3 * s} 0t${3 * s} 0" fill="none" stroke="${INKC}" stroke-width="${w * 0.85}" stroke-linecap="round"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${INKLINE}/>${brows}${eyes}${mouth}`;
};
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">${faceSvg(42, 46, 30, '#8FC7FF', 'sad')}
  <path d="M33 54c-2.5 4-3 6.5 0 8 3-1.5 2.5-4 0-8z" fill="#5BB4F0" stroke="#2A3350" stroke-width="1.6" stroke-linejoin="round"/>
  ${faceSvg(74, 72, 36, '#FFD447', 'happy')}<ellipse cx="54" cy="80" rx="5" ry="3.2" fill="#FF9FB8"/><ellipse cx="94" cy="80" rx="5" ry="3.2" fill="#FF9FB8"/>
  <path d="${heartD(100, 24, 11)}" fill="#FF6FA0" ${INKLINE}/></svg>`;
function levelIcon(n) {
  const out = n === 4 ? faceSvg(11, 20, 9.5, '#FFD447', 'happy') + faceSvg(30, 20, 9.5, '#8FC7FF', 'sad')
    : n === 5 ? faceSvg(10.5, 10.5, 8.5, '#FFD447', 'happy') + faceSvg(29.5, 10.5, 8.5, '#8FC7FF', 'sad') + faceSvg(10.5, 29.5, 8.5, '#FFB0A8', 'angry') + faceSvg(29.5, 29.5, 8.5, '#D6C2FA', 'scared')
      : `<ellipse cx="20" cy="8" rx="8" ry="5.5" fill="#fff" stroke="#2A3350" stroke-width="1.6"/><circle cx="20" cy="8" r="2.6" fill="#FFD447"/>` + faceSvg(10.5, 27, 8.5, '#FFD447', 'happy') + faceSvg(29.5, 27, 8.5, '#8FC7FF', 'sad');
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}</svg>`;
}
const CALM_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 39c-1.5 2.5 1.5 4 0 7" fill="none" stroke="#5BB4E8" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M21 36h6l-3-4z" fill="#5BB4E8" stroke="#2A3350" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="19" r="15" fill="#8FD3FF" stroke="#2A3350" stroke-width="2.6"/>
  <ellipse cx="18" cy="12.5" rx="4.5" ry="2.6" transform="rotate(-35 18 12.5)" fill="#fff" opacity=".85"/></svg>`;

const CSS = `
#game-feelings-friends .play-stage { isolation: isolate; }
#game-feelings-friends .size { padding: 4px 8px; }
#game-feelings-friends .ff-scene { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 26px; background: #CFEBFF;
  box-shadow: 0 0 0 4px #2A3350, 0 12px 26px -16px rgba(30,41,68,.6); touch-action: manipulation; }
#game-feelings-friends .ff-scene > *, #game-feelings-friends .ff-layer > * { position: absolute; left: 0; top: 0; pointer-events: none; }
#game-feelings-friends .ff-prop { transform-origin: 50% 50%; }
#game-feelings-friends .ff-cover { width: 100%; height: 100%; }
#game-feelings-friends .ff-dim { background: rgba(60, 70, 110, 1); }
#game-feelings-friends .ff-night { background: radial-gradient(circle at 50% 40%, rgba(30,36,80,.72), rgba(12,16,44,.9)); }
#game-feelings-friends .ff-rain { background-image: repeating-linear-gradient(105deg, transparent 0 22px, rgba(120,170,230,.55) 22px 24px, transparent 24px 48px);
  background-size: 60px 90px; animation: ff-rain .5s linear infinite; }
@keyframes ff-rain { to { background-position: -24px 90px; } }
#game-feelings-friends .ff-snow { background-image: radial-gradient(circle, #fff 0 3px, transparent 3.5px), radial-gradient(circle, rgba(255,255,255,.85) 0 2px, transparent 2.5px);
  background-size: 70px 70px, 46px 46px; background-position: 0 0, 20px 30px; animation: ff-snow 3s linear infinite; }
@keyframes ff-snow { to { background-position: 10px 70px, 30px 76px; } }
#game-feelings-friends .ff-friend { transform-origin: 50% 100%; }
#game-feelings-friends .ff-friend canvas { display: block; }
#game-feelings-friends .ff-q { position: absolute; display: grid; place-items: center; border-radius: 50%; background: rgba(255,255,255,.92);
  box-shadow: 0 0 0 3px #2A3350; color: #8E5CE6; font: 800 10px/1 var(--font-display); }
#game-feelings-friends .ff-q.on { animation: ff-bob 1.8s ease-in-out infinite; box-shadow: 0 0 0 3px #2A3350, 0 0 0 9px rgba(255,200,61,.75); }
#game-feelings-friends .ff-q.wait { opacity: .55; }
@keyframes ff-bob { 50% { transform: translateY(-6%) scale(1.06); } }
#game-feelings-friends .ff-bubble { background: #fff; border: 3px solid #2A3350; border-radius: 40%; display: grid; place-items: center; }
#game-feelings-friends .ff-bubble i { position: absolute; border-radius: 50%; background: #fff; border: 3px solid #2A3350; }
#game-feelings-friends .ff-heart { position: absolute; left: 0; top: 0; width: 34px; height: 34px; pointer-events: none; z-index: 20; }
#game-feelings-friends .ff-calm-btn { position: absolute; left: 0; top: 0; width: 64px; height: 64px; border-radius: 50%; padding: 6px; border: 0;
  background: #fff; box-shadow: 0 0 0 3px #2A3350, 0 6px 14px -8px rgba(30,41,68,.6); cursor: pointer; touch-action: manipulation; z-index: 5; }
#game-feelings-friends .ff-calm-btn svg { width: 100%; height: 100%; display: block; }
#game-feelings-friends .ff-pick { position: absolute; left: 0; top: 0; padding: 0; border: 0; border-radius: 50%; cursor: pointer; touch-action: manipulation;
  display: grid; place-items: center; background: var(--tint, #fff); box-shadow: 0 0 0 4px #2A3350, 0 8px 0 0 rgba(30,41,68,.16); }
#game-feelings-friends .ff-pick.help { border-radius: 30px; background: #FFFDF7; }
#game-feelings-friends .ff-pick canvas { display: block; pointer-events: none; }
#game-feelings-friends .ff-pick:focus-visible { outline: 3px solid var(--accent); outline-offset: 5px; }
#game-feelings-friends .ff-pick.glow { animation: ff-glow 1.1s ease-in-out 3; }
@keyframes ff-glow { 50% { box-shadow: 0 0 0 4px #2A3350, 0 0 0 10px #FFC83D, 0 0 26px 12px rgba(255,200,61,.8); } }
#game-feelings-friends .ff-calm { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; border-radius: 18px;
  background: radial-gradient(circle at 50% 45%, #F2FAFF, #CDEBFF 70%, #B4DEFA); }
#game-feelings-friends .ff-calm .btn { position: absolute; right: 14px; top: 14px; }
#game-feelings-friends .ff-calm .ff-big { transform-origin: 50% 62%; animation: ff-breathe 10s ease-in-out infinite; }
#game-feelings-friends .ff-calm .ff-big canvas { display: block; }
@keyframes ff-breathe { 0%, 100% { transform: scale(.55); } 42%, 50% { transform: scale(1); } 92% { transform: scale(.55); } }
/* with less motion asked for, the balloon still breathes (it's the point of the corner), and the rain and snow stand still */
@media (prefers-reduced-motion: reduce) { #game-feelings-friends .ff-rain, #game-feelings-friends .ff-snow { animation: none; } }
`;

/* ---------- the screen ---------- */
function build(el) {
  E = { ...el, sizes: document.createElement('div') };
  E.sizes.className = 'sizes';
  E.sizes.setAttribute('role', 'radiogroup');
  el.tools.append(E.sizes);
  const mk = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent.append(e); return e; };
  E.scene = mk('div', 'ff-scene', el.stage);
  E.bg = mk('canvas', 'ff-bg', E.scene);
  E.layer = mk('div', 'ff-layer', E.scene);   // the scene's things and friends, made for each scene
  E.layer.style.cssText = 'width:100%;height:100%';
  E.calmBtn = mk('button', 'ff-calm-btn', el.stage);
  E.calmBtn.type = 'button';
  E.calmBtn.innerHTML = CALM_ICON;
  E.calmBtn.addEventListener('click', openCalm);
  E.picks = mk('div', 'ff-picks', el.stage);
  E.calm = mk('div', 'ff-calm', el.stage);
  E.calm.hidden = true;
  E.calm.innerHTML = `<div class="ff-big"><canvas></canvas></div><button class="btn icon" type="button">${ICON.close}</button>`;
  E.calm.querySelector('.btn').addEventListener('click', closeCalm);
  E.done = donePanel(el.tray, [{ label: WORDS.again, icon: 'reset', primary: true, onClick: () => { if (G) begin(makeRound(G.R.level), true); } }]);
  E.scene.addEventListener('pointerdown', (e) => { if (G && e.isPrimary) { poke(); replay(); } });
  const labels = () => { E.calmBtn.setAttribute('aria-label', tr(WORDS.calmBtn)); E.calm.querySelector('.btn').setAttribute('aria-label', tr(WORDS.calmBtn)); };
  labels();
  onLang(() => { labels(); if (G && !E.screen.hidden) { renderLevels(); renderPicks(); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && E && !E.calm.hidden) closeCalm(); });
}
function renderLevels() {
  rankedSizes(E.sizes, LEVELS, G.R.level, (x) => levelIcon(x.n), (x) => tr(LEVEL_NAMES[x.n]), (n) => {
    store.set('level', n);
    begin(makeRound(n), true);
  });
}

/* ---------- timers and moving things, all stopped on the way out ---------- */
const timers = new Set(), moving = new Set();
function later(ms, f) {
  const t = setTimeout(() => { timers.delete(t); if (G && E && !E.screen.hidden) f(); }, ms);
  timers.add(t);
}
function anim(el, frames, opts) {
  if (REDUCED || !el) return null;
  try {
    const a = el.animate(frames, opts);
    moving.add(a);
    const off = () => moving.delete(a);
    a.addEventListener('finish', off);
    a.addEventListener('cancel', off);
    return a;
  } catch (e) { return null; }
}
function stopAll() {
  timers.forEach(clearTimeout);
  timers.clear();
  moving.forEach((a) => { try { a.cancel(); } catch (e) { /* gone already */ } });
  moving.clear();
  if (G) clearTimeout(G.hint);
  hideHand();
}
const busy = () => !G || performance.now() < G.busy;

/* ---------- a round ---------- */
function begin(R, fresh) {
  stopAll();
  closeCalm(true);
  G = { R, busy: 0, hint: 0, hints: 0, wrong: 0, u: 0, friends: [], props: [], gift: null, wants: [], stepOn: false };
  E.done.hide();
  save();
  if (E.screen.hidden) return;
  renderLevels();
  setScene(fresh);
}
// Lay out the scene now, and play what happens in it if it's new (or the face is still to be picked).
function setScene(play) {
  const R = G.R, sc = sceneNow();
  E.layer.innerHTML = '';
  G.props = sc.props.map((p) => ({ ...p, el: null, ar: p.key.startsWith('fx:') || p.key.startsWith('bg:') ? 0.75 : aspectOf(p.key) }));
  G.gift = null;
  G.friends = kindsNow().map((kind, k) => {
    const el = document.createElement('div');
    el.className = 'ff-friend';
    el.dataset.kind = kind;
    el.dataset.i = k;
    const cv = document.createElement('canvas');
    el.append(cv);
    const q = document.createElement('div');
    q.className = 'ff-q';
    q.textContent = '?';
    q.hidden = true;
    return { kind, el, cv, q, at: (sc.two ? TWO : ONE)[k], feel: 'calm', px: 0 };
  });
  G.wants = (sc.want || []).map((key, k) => {
    const el = document.createElement('div');
    el.className = 'ff-bubble';
    el.innerHTML = '<canvas></canvas><i></i><i></i>';
    el.dataset.want = key;
    return { key, el, k, px: 0 };
  });
  // the things behind the friends, the friends, the things in front, the wishes
  G.props.forEach((p) => { p.el = makeProp(p); if (p.back) E.layer.append(p.el); });
  G.friends.forEach((f) => E.layer.append(f.el));
  G.props.forEach((p) => { if (!p.back) E.layer.append(p.el); });
  G.friends.forEach((f) => E.layer.append(f.q));
  G.wants.forEach((w) => E.layer.append(w.el));
  // faces already picked
  R.faces.forEach((f, k) => { if (f) G.friends[k].feel = f; });
  if (R.phase === 'done') {
    G.friends.forEach((f) => { f.feel = 'happy'; });
    if (R.gift) G.gift = { id: R.gift };
  }
  mark();
  layout();
  const fresh = R.phase === 'face' && R.faces.every((f) => f === null);
  if (R.phase === 'help') { G.props.forEach((p) => restAt(p, 'end')); askHelp(false); return; }
  if (R.phase === 'done') {
    G.props.forEach((p) => restAt(p, HELPS[R.gift] && HELPS[R.gift].act === 'rebuild' && p.undo ? 'start' : 'end'));
    G.props.forEach((p) => { if (p.dark || p.passes || (p.swap && HELPS[R.gift] && HELPS[R.gift].act === 'give')) { p.gone = true; p.el.style.opacity = '0'; } });
    E.done.show(WORDS.done, false);
    renderPicks();
    return;
  }
  if (fresh) playCause(play !== false);
  else { G.props.forEach((p) => restAt(p, 'end')); askFace(false); }
}
// What's going on, for tests: on the stage, data-level, data-phase (play while something happens, act while she's
// helping), data-scene, data-i and data-n (the scene now, of how many), data-turn (whose face is next), data-ok (the
// faces that fit that friend), data-help (who gets helped).
function mark(phase) {
  if (!G) return;
  const s = E.stage.dataset, R = G.R, sc = sceneNow();
  s.level = R.level;
  s.phase = phase || R.phase;
  s.scene = R.list[R.i].s;
  s.i = R.i;
  s.n = R.list.length;
  s.turn = turnNow();
  s.ok = R.phase === 'face' ? sc.feel[turnNow()].join(',') : '';
  s.faces = R.faces.map((f) => f || '-').join(',');
}

/* ---------- laying it out ---------- */
function layout() {
  if (!G || !E || E.screen.hidden) return;
  const W = E.stage.clientWidth, H = E.stage.clientHeight;
  if (W < 80 || H < 80) return;
  // a turn mid-move: whatever is moving gets where it was going
  settleAll();
  const pad = Math.round(Math.max(10, Math.min(20, W * 0.02))), wide = W > H * 1.15;
  let sw, area;
  if (wide) {
    const colW = Math.round(Math.max(170, Math.min(W * 0.22, 250)));
    sw = Math.min(W - colW - 3 * pad, (H - 2 * pad) * 4 / 3);
    const x0 = (W - sw - pad - colW) / 2;
    G.box = { x: x0, y: (H - sw * 0.75) / 2, w: sw, h: sw * 0.75 };
    area = { x: x0 + sw + pad, y: pad, w: colW, h: H - 2 * pad, col: true };
  } else {
    const rowH = Math.round(Math.max(120, Math.min(H * 0.2, 190)));
    sw = Math.min(W - 2 * pad, (H - 3 * pad - rowH) * 4 / 3);
    const y0 = Math.max(pad, (H - sw * 0.75 - pad - rowH) / 2);
    G.box = { x: (W - sw) / 2, y: y0, w: sw, h: sw * 0.75 };
    area = { x: pad, y: y0 + sw * 0.75 + pad, w: W - 2 * pad, h: rowH, col: false };
  }
  G.area = area;
  const b = G.box;
  G.u = b.w / 100;
  Object.assign(E.scene.style, { width: b.w + 'px', height: b.h + 'px', transform: `translate(${b.x}px, ${b.y}px)` });
  drawBg();
  // the calm corner's balloon: the scene's top right corner
  const cb = Math.round(Math.max(56, Math.min(72, b.w * 0.085)));
  Object.assign(E.calmBtn.style, { width: cb + 'px', height: cb + 'px', transform: `translate(${b.x + b.w - cb - 12}px, ${b.y + 12}px)` });
  G.friends.forEach((f) => placeFriend(f));
  G.wants.forEach((w) => placeWant(w));
  G.props.forEach((p) => { sizeProp(p); if (p.rest) restAt(p, p.rest); });
  if (G.gift) placeGift();
  layoutPicks();
  if (!E.calm.hidden) layoutCalm();
}
function drawBg() {
  const sc = sceneNow(), b = G.box, c = fitCanvas(E.bg, b.w, b.h), a = ART_DATA.scenes.find((x) => x.id === sc.bg) || ART_DATA.scenes[0];
  c.clearRect(0, 0, b.w, b.h);
  if (!a) return;
  const s = b.w / a.box[0];
  c.save();
  c.scale(s, b.h / a.box[1]);
  drawArt(c, a, a, null, 1.1 / s);
  c.restore();
}
function placeFriend(f) {
  const u = G.u, F = f.at.F, px = Math.round(F * u);
  if (f.px !== px || f.drawn !== f.feel) { drawFriend(f.cv, f.kind, f.feel, px); f.px = px; f.drawn = f.feel; }
  f.el.style.transform = `translate(${(f.at.x - F / 2) * u}px, ${(75 - F) * u}px)`;
  f.el.dataset.feel = f.feel;
  // the question mark over its face
  const qs = Math.round(F * 0.36 * u), ey = 75 - F + (KINDS[f.kind].y + 5) * F / 100;
  Object.assign(f.q.style, { width: qs + 'px', height: qs + 'px', left: (f.at.x * u - qs / 2) + 'px', top: (ey * u - qs / 2) + 'px', fontSize: Math.round(qs * 0.7) + 'px' });
}
// redraw a friend's face
function setFeel(f, feel) {
  f.feel = feel;
  placeFriend(f);
}
function placeWant(w) {
  const u = G.u, f = G.friends[w.k], bw = 20 * u, bh = 16 * u, x = f.at.x + (w.k ? 4 : -4), y = 75 - f.at.F - 11;
  Object.assign(w.el.style, { width: bw + 'px', height: bh + 'px', left: (x * u - bw / 2) + 'px', top: (y * u - bh / 2) + 'px' });
  const px = Math.round(bh * 0.72);
  if (w.px !== px) { paintKey(w.el.querySelector('canvas'), w.key, px, px); w.px = px; }
  // the little thought circles, down towards the friend's head
  const [a, d] = w.el.querySelectorAll('i'), r1 = 2 * u, r2 = 1.3 * u, hx = (f.at.x - (x - 10)) * u, hy = (75 - f.at.F * 0.8 - (y - 8)) * u;
  [[a, r1, 0.45], [d, r2, 0.8]].forEach(([el, r, k]) => {
    const px0 = bw / 2 + (hx - bw / 2) * k, py0 = bh + (hy - bh) * k * 0.6;
    Object.assign(el.style, { width: r * 2 + 'px', height: r * 2 + 'px', left: (px0 - r) + 'px', top: (py0 - r) + 'px' });
  });
}

/* ---------- the things in a scene ---------- */
function makeProp(p) {
  let el;
  if (p.key.startsWith('fx:')) { el = document.createElement('div'); el.className = 'ff-cover ff-' + p.key.slice(3); }
  else { el = document.createElement('canvas'); el.className = p.key.startsWith('bg:') ? 'ff-cover' : 'ff-prop'; }
  el.dataset.key = p.key;
  return el;
}
function sizeProp(p) {
  const u = G.u, w = p.w * u, h = w * p.ar;
  if (p.key.startsWith('bg:')) {
    const a = ART_DATA.scenes.find((x) => x.id === p.key.slice(3));
    if (p.drawn !== w && a) {
      const c = fitCanvas(p.el, G.box.w, G.box.h), s = G.box.w / a.box[0];
      c.clearRect(0, 0, G.box.w, G.box.h);
      c.save(); c.scale(s, G.box.h / a.box[1]); drawArt(c, a, a, null, 1.1 / s); c.restore();
      p.drawn = w;
    }
  } else if (!p.key.startsWith('fx:') && p.drawn !== w) { paintKey(p.el, p.key, w, h); p.drawn = w; }
  p.pw = w;
  p.ph = h;
}
// A prop's frames, filled out: each one with everything, in px.
function framesOf(p) {
  const out = [], cur = { x: 50, y: 37.5, r: 0, sx: 1, sy: 1, o: 1 };
  p.frames.forEach((f) => { Object.assign(cur, f); out.push({ ...cur }); });
  return out;
}
function styleOf(p, f) {
  if (p.key.startsWith('fx:') || p.key.startsWith('bg:')) return { transform: 'none', opacity: f.o };
  const u = G.u;
  return { transform: `translate(${(f.x * u - p.pw / 2).toFixed(1)}px, ${(f.y * u - p.ph / 2).toFixed(1)}px) rotate(${f.r}deg) scale(${f.sx}, ${f.sy})`, opacity: f.o };
}
function restAt(p, which) {
  const fr = framesOf(p), f = which === 'start' ? fr[0] : fr[fr.length - 1];
  Object.assign(p.el.style, styleOf(p, f));
  if (p.gone) p.el.style.opacity = '0';   // taken away by her help
  p.rest = which;
}
const lengthOf = (sc) => Math.max(...sc.props.map((p) => p.frames[p.frames.length - 1].t || 0), 600);
// Play a prop from its first frame to its last, as its frames say; or back from its last to its first, in ms at most.
function playProp(p, ms, back) {
  const fr = framesOf(p), total = Math.max(1, fr[fr.length - 1].t || 1);
  let frames = fr.map((f) => ({ ...styleOf(p, f), offset: Math.min(1, (f.t || 0) / total) }));
  if (back) frames = frames.reverse().map((f) => ({ ...f, offset: 1 - f.offset }));
  // the first frame's time is how long it waits; an offset must not go backwards
  frames.forEach((f, i) => { if (i && f.offset < frames[i - 1].offset) f.offset = frames[i - 1].offset; });
  restAt(p, back ? 'start' : 'end');
  anim(p.el, frames, { duration: back ? Math.min(total, ms) : total, easing: 'linear', fill: 'backwards' });
}
// Whatever is moving gets where it was going (the iPad turned, she left): animations cancelled, things at rest.
function settleAll() {
  moving.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
  moving.clear();
  if (G && G.friends) G.friends.forEach((f) => { f.el.style.translate = ''; f.el.style.rotate = ''; });
}

/* ---------- what happens, then her turn ---------- */
function playCause(first) {
  const sc = sceneNow(), len = lengthOf(sc), wantMs = sc.want ? 1500 : 0;
  G.busy = performance.now() + wantMs + len + 500;
  mark('play');
  clearPicks();
  G.friends.forEach((f) => { f.q.hidden = true; if (G.R.faces[G.friends.indexOf(f)] === null) setFeel(f, 'calm'); });
  G.props.forEach((p) => restAt(p, 'start'));
  if (first) {
    G.friends.forEach((f, k) => anim(f.el, [{ opacity: 0, scale: '0.9' }, { opacity: 1, scale: '1' }], { duration: 380, delay: k * 120, easing: 'ease-out', fill: 'backwards' }));
    G.wants.forEach((w) => { w.el.style.opacity = '0'; });
  }
  // at 6, what each friend wanted pops up first
  G.wants.forEach((w, k) => later(first ? 300 + k * 450 : 0, () => {
    w.el.style.opacity = '';
    if (first) { anim(w.el, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); sfx.pop(k + 3); }
  }));
  later(first ? wantMs : 0, () => {
    say(sc.says, { after: first });
    G.props.forEach((p) => playProp(p, len));
    if (sc.sparkle) later(sc.sparkle, () => { const p = G.props[0]; if (p && p.el) sparkle(...mid(p.el), SPARKS, 10, 60); sfx.magic(); });
    if (sc.rumble) later(sc.rumble, () => sfx.ffRumble());
    if (sc.jump) later(sc.jump, () => G.friends.forEach((f) => anim(f.el, [{ translate: '0 0' }, { translate: '0 -4%' }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' })));
    if (sc.sneeze) later(sc.sneeze, () => achoo(G.friends[1]));
    later(len + 200, () => askFace(true));
  });
}
// Tapping the scene while the face is still to be picked shows what happened again.
function replay() {
  if (!G || G.R.phase !== 'face' || busy() || !E.calm.hidden) return;
  playCause(false);
}
// The friend sneezes: a little hop and a puff.
function achoo(f) {
  if (!f) return;
  anim(f.el, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -3%', rotate: '-6deg', offset: 0.4 }, { translate: '0 0', rotate: '0deg' }], { duration: 420, easing: 'ease-out' });
  sfx.ffSneeze();
  const b = E.scene.getBoundingClientRect(), u = G.u;
  sparkle(b.left + (f.at.x - 9) * u, b.top + (75 - f.at.F * 0.45) * u, ['#FFFFFF', '#DCEBFF', '#BFE6FF'], 9, 50);
}
function askFace(fresh) {
  if (!G || G.R.phase !== 'face') return;
  const k = turnNow(), f = G.friends[k];
  G.busy = 0;
  G.wrong = 0;
  G.friends.forEach((g, j) => {
    const open = G.R.faces[j] === null;
    if (open) setFeel(g, 'blank');
    g.q.hidden = !open;
    g.q.classList.toggle('on', j === k);
    g.q.classList.toggle('wait', open && j !== k);
  });
  if (fresh) anim(f.q, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
  mark();
  renderPicks(fresh);
  if (fresh) later(250, () => { const who = nameOf(f.kind); say2(WORDS.ask, { en: { who: who.en }, pt: { who: who.pt } }, { after: true }); });
  armHint();
}

/* ---------- her choices: faces, then what helps ---------- */
function clearPicks() { E.picks.innerHTML = ''; G.picks = []; }
function renderPicks(fresh) {
  if (!G) return;
  clearPicks();
  const R = G.R, sc = sceneNow();
  let list = [];
  if (R.phase === 'face') list = (R.level === 4 ? ['happy', 'sad'] : FEELS).map((feel) => ({ feel }));
  else if (R.phase === 'help') list = sc.help.map((h) => ({ help: h }));
  G.picks = list.map((x, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ff-pick' + (x.help ? ' help' : '');
    if (x.feel) { b.dataset.feel = x.feel; b.style.setProperty('--tint', FEEL[x.feel].tint); b.setAttribute('aria-label', tr({ en: FEEL[x.feel].en, pt: FEEL[x.feel].pt })); }
    else { b.dataset.help = x.help; b.setAttribute('aria-label', tr(HELPS[x.help].name)); }
    b.append(document.createElement('canvas'));
    b.addEventListener('click', () => (x.feel ? pickFeel(x.feel, b) : pickHelp(x.help, b)));
    E.picks.append(b);
    return { ...x, el: b, px: 0 };
  });
  layoutPicks();
  if (fresh) G.picks.forEach((p, i) => { anim(p.el, [{ scale: '0.3', opacity: 0 }, { scale: '1.08', opacity: 1, offset: 0.7 }, { scale: '1', opacity: 1 }], { duration: 360, delay: i * 90, easing: 'ease-out', fill: 'backwards' }); later(i * 90, () => sfx.pop(i + 1)); });
}
function layoutPicks() {
  if (!G || !G.picks || !G.area) return;
  const A = G.area, n = G.picks.length, gap = Math.round(Math.max(12, Math.min(22, (A.col ? A.h : A.w) * 0.025)));
  if (!n) return;
  const s = Math.floor(Math.max(64, Math.min(166, A.col ? Math.min(A.w - 16, (A.h - (n - 1) * gap) / n) : Math.min(A.h - 16, (A.w - (n - 1) * gap) / n))));
  const total = n * s + (n - 1) * gap;
  G.picks.forEach((p, i) => {
    const x = A.col ? A.x + (A.w - s) / 2 : A.x + (A.w - total) / 2 + i * (s + gap), y = A.col ? A.y + (A.h - total) / 2 + i * (s + gap) : A.y + (A.h - s) / 2;
    Object.assign(p.el.style, { width: s + 'px', height: s + 'px', transform: `translate(${Math.round(x)}px, ${Math.round(y)}px)` });
    if (p.px !== s) {
      const cv = p.el.firstChild;
      if (p.feel) drawFeelButton(cv, p.feel, Math.round(s * 0.92));
      else paintKey(cv, HELPS[p.help].key, Math.round(s * 0.78), Math.round(s * 0.78));
      p.px = s;
    }
  });
}
function pickFeel(feel, btn) {
  if (!G || G.R.phase !== 'face' || busy()) return;
  poke();
  const R = G.R, sc = sceneNow(), k = turnNow(), f = G.friends[k];
  if (!sc.feel[k].includes(feel)) {
    // not how this friend feels: a soft "hmm", the friend shakes its head, and after two tries the face that fits glows
    sfx.oops();
    anim(btn, [0, -8, 7, -4, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 420, easing: 'ease-in-out' });
    anim(f.el, [0, -3, 3, -2, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 600, easing: 'ease-in-out' });
    if (++G.wrong >= 2) glow(sc.feel[k][0]);
    return;
  }
  R.faces[k] = feel;
  const all = R.faces.every((x) => x !== null);
  if (all) R.phase = 'help';
  save();
  G.busy = performance.now() + 1300;
  f.q.hidden = true;
  setFeel(f, feel);
  sfx.ffFace(FEELS.indexOf(feel));
  sparkle(...mid(f.q), SPARKS, 6, 40);
  feelMove(f, feel);
  const who = nameOf(f.kind), w = feelWord(feel, f.kind);
  say2(WORDS.is, { en: { Who: cap(who.en), feel: w.en }, pt: { Who: cap(who.pt), feel: w.pt } });
  mark();
  clearPicks();
  if (!all) { later(1300, () => askFace(true)); return; }
  later(1500, () => askHelp(true));
}
// How a friend moves with a feeling: a hop, a droop, a stamp or a tremble.
function feelMove(f, feel) {
  const m = {
    happy: [[{ translate: '0 0' }, { translate: '0 -6%' }, { translate: '0 0' }, { translate: '0 -3%' }, { translate: '0 0' }], 700],
    sad: [[{ rotate: '0deg', translate: '0 0' }, { rotate: '-4deg', translate: '0 2%' }, { rotate: '-4deg', translate: '0 2%' }, { rotate: '0deg', translate: '0 0' }], 1400],
    angry: [[{ translate: '0 0' }, { translate: '0 -2%' }, { translate: '0 0' }, { translate: '0 -2%' }, { translate: '0 0' }], 500],
    scared: [[0, -1, 1, -1, 1, -1, 1, 0].map((d) => ({ translate: `${d}% 0` })), 700],
  }[feel];
  if (m) anim(f.el, m[0], { duration: m[1], easing: 'ease-in-out' });
}
function glow(feel) {
  const p = (G.picks || []).find((x) => x.feel === feel);
  if (!p) return;
  p.el.classList.remove('glow');
  void p.el.offsetWidth;
  p.el.classList.add('glow');
  later(3400, () => p.el.classList.remove('glow'));
}
function askHelp(fresh) {
  if (!G || G.R.phase !== 'help') return;
  G.busy = 0;
  G.friends.forEach((f) => { f.q.hidden = true; });
  mark();
  renderPicks(fresh);
  const sc = sceneNow(), sad = (sc.helps || [0]).some((k) => G.R.faces[k] !== 'happy');
  if (fresh) later(200, () => say(sad ? WORDS.help : WORDS.joy, { after: true }));
  armHint();
}
// She picks what helps: any of the three does. The round moves on at once (saved), then it plays out.
function pickHelp(id, btn) {
  if (!G || G.R.phase !== 'help' || busy()) return;
  poke();
  const R = G.R, sc = sceneNow(), last = R.i >= R.list.length - 1, H = HELPS[id];
  const helped = (sc.helps || [0]).map((k) => G.friends[k]), sad = helped.some((f) => f.feel !== 'happy');
  if (last) { R.phase = 'done'; R.gift = id; E.done.won(); }
  else { R.i++; R.phase = 'face'; R.faces = R.list[R.i].kinds.map(() => null); R.gift = null; }
  save();
  clearTimeout(G.hint);
  G.busy = performance.now() + 60000;
  mark('act');
  const from = mid(btn);
  clearPicks();
  sfx.magic();
  const end = act(H, id, helped, from);
  later(end, () => {
    // the storm passes and the light comes back, whatever helped
    G.props.forEach((p) => { if ((p.dark || p.passes) && !p.gone) { anim(p.el, [{ opacity: getComputedStyle(p.el).opacity }, { opacity: 0 }], { duration: 800, easing: 'ease-out' }); p.gone = true; p.el.style.opacity = '0'; } });
    helped.forEach((f) => setFeel(f, 'happy'));
    G.friends.forEach((f) => { if (f.feel !== 'happy') setFeel(f, 'happy'); });
    G.friends.forEach((f, k) => later(k * 120, () => feelMove(f, 'happy')));
    hearts(helped);
    sfx.chime();
    if (!sad) say(WORDS.hooray, { after: true });
    else if (helped.length > 1) say(WORDS.both, { after: true });
    else { const who = nameOf(helped[0].kind); say2(WORDS.better, { en: { who: who.en }, pt: { who: who.pt } }, { after: true }); }
  });
  later(end + 2200, () => {
    if (R.phase === 'done') celebrate();
    else nextScene();
  });
}
// What helping looks like; returns when the friends cheer up, in ms.
function act(H, id, helped, from) {
  const b = E.scene.getBoundingClientRect(), u = G.u, f = helped[0];
  const fly = (to, size, keep) => {
    const cv = document.createElement('canvas');
    cv.className = 'ff-prop';
    paintKey(cv, H.key, size, size * aspectOf(H.key));
    const h = size * aspectOf(H.key);
    E.layer.append(cv);
    const end = `translate(${to.x * u - size / 2}px, ${to.y * u - h / 2}px)`;
    cv.style.transform = end;
    anim(cv, [{ transform: `translate(${from[0] - b.left - size / 2}px, ${from[1] - b.top - h / 2}px) scale(1.2)` }, { transform: `${end} scale(1.1)`, offset: 0.8 }, { transform: end }], { duration: 650, easing: 'ease-in-out' });
    if (!keep) later(700, () => { anim(cv, [{ opacity: 1, transform: end }, { opacity: 0, transform: `${end} scale(.3)` }], { duration: 300, easing: 'ease-in' }); later(290, () => cv.remove()); });
    return cv;
  };
  const head = (g) => ({ x: g.at.x, y: 75 - g.at.F * 0.55 });
  if (H.act === 'give') {
    // it goes into the friend's paws (a gift it already holds makes way)
    G.props.forEach((p) => { if (p.swap) { p.gone = true; p.el.style.opacity = '0'; anim(p.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 400, fill: 'backwards' }); } });
    G.gift = { id, el: null, f };
    const h = holdAt(f.at);
    G.gift.el = fly(h, h.w * u, true);
    later(650, () => sparkle(...mid(G.gift.el), SPARKS, 8, 40));
    return 800;
  }
  if (H.act === 'hug') {
    helped.forEach((g) => fly(head(g), 20 * u, false));
    later(650, () => helped.forEach((g) => anim(g.el, [{ scale: '1 1' }, { scale: '1.06 .94' }, { scale: '.98 1.03' }, { scale: '1 1' }], { duration: 600, easing: 'ease-out' })));
    later(650, () => sfx.ffHug());
    return 1200;
  }
  if (H.act === 'dance') {
    fly({ x: 50, y: 20 }, 16 * u, false);
    later(500, () => sfx.ffSong());
    later(700, () => G.friends.forEach((g) => anim(g.el, [0, -5, 5, -5, 5, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 1300, easing: 'ease-in-out' })));
    later(700, () => { for (let k = 0; k < 4; k++) later(k * 250, () => sparkle(b.left + (25 + k * 17) * u, b.top + 20 * u, ['#8E5CE6', '#FF6FA0', '#FFC83D'], 4, 40)); });
    return 2000;
  }
  if (H.act === 'breathe') {
    // the calm balloon swells and shrinks twice beside the friends, and they calm down
    const cv = fly({ x: helped.length > 1 ? 50 : f.at.x + f.at.F * 0.5 > 92 ? f.at.x - f.at.F * 0.5 : f.at.x + f.at.F * 0.5, y: 34 }, 18 * u, true);
    helped.forEach((g) => later(700, () => setFeel(g, 'calm')));
    later(700, () => { say(WORDS.in); sfx.ffBreath(true); anim(cv, [{ scale: '0.7' }, { scale: '1.15' }, { scale: '0.7' }, { scale: '1.15' }, { scale: '0.8' }], { duration: 5200, easing: 'ease-in-out' }); });
    later(2000, () => { say(WORDS.out); sfx.ffBreath(false); });
    later(3300, () => sfx.ffBreath(true));
    later(4600, () => sfx.ffBreath(false));
    later(5900, () => { anim(cv, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }); later(290, () => cv.remove()); });
    return 6000;
  }
  if (H.act === 'rebuild') {
    fly(head(f), 16 * u, false);
    later(650, () => { G.props.forEach((p) => { if (p.undo) playProp(p, 900, true); }); sfx.ffBuild(); });
    return 1700;
  }
  if (H.act === 'light') {
    G.gift = { id, el: null, f };
    const h = holdAt(f.at);
    G.gift.el = fly(h, h.w * u, true);
    later(650, () => { G.props.forEach((p) => { if (p.dark) { anim(p.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' }); p.gone = true; p.el.style.opacity = '0'; } }); sfx.ffLight(); });
    return 1300;
  }
  return 600;
}
function placeGift() {
  const g = G.gift;
  if (!g || !g.id || !HELPS[g.id]) return;
  if (!g.el) { g.el = document.createElement('canvas'); g.el.className = 'ff-prop'; E.layer.append(g.el); }
  // (while helping, the round has moved on already: the friend is the one helped)
  const f = g.f || G.friends[(sceneNow().helps || [0])[0]], h = holdAt(f.at), u = G.u, w = h.w * u, hh = w * aspectOf(HELPS[g.id].key);
  paintKey(g.el, HELPS[g.id].key, w, hh);
  g.el.style.transform = `translate(${h.x * u - w / 2}px, ${h.y * u - hh / 2}px)`;
}
// Hearts float up from the friends who were helped.
function hearts(list) {
  const u = G.u;
  list.forEach((f) => {
    for (let k = 0; k < 4; k++) {
      const el = document.createElement('div');
      el.className = 'ff-heart';
      el.innerHTML = `<svg viewBox="0 0 40 40"><path d="${heartD(20, 20, 16)}" fill="${['#FF6FA0', '#FF8FB1', '#FF4F9A', '#FFB3D0'][k]}" ${INKLINE}/></svg>`;
      const x = (f.at.x + (k - 1.5) * 6) * u, y = (75 - f.at.F * 0.9) * u;
      el.style.transform = `translate(${x}px, ${y}px)`;
      E.layer.append(el);
      const a = anim(el, [{ transform: `translate(${x}px, ${y + 30}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(${x + (k % 2 ? 10 : -10)}px, ${y - 60}px) scale(.9)`, opacity: 0 }],
        { duration: 1500, delay: k * 140, easing: 'ease-out', fill: 'both' });
      if (a) a.addEventListener('finish', () => el.remove()); else el.remove();
      later(1500 + k * 140 + 100, () => el.remove());
    }
  });
}
// On to the next scene: this one fades, the next comes in.
function nextScene() {
  if (!G || G.R.phase !== 'face') return;
  anim(E.layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease-in' });
  later(REDUCED ? 0 : 340, () => { setScene(true); anim(E.bg, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 300 }); });
}
function celebrate() {
  if (!G || G.R.phase !== 'done') return;
  mark();
  sfx.fanfare();
  confetti(['#FFD447', '#FF6FA0', '#8FC7FF', '#B98CFF', '#57C15A']);
  E.done.show(WORDS.done);
  later(400, () => say(WORDS.done, { after: true }));
}

/* ---------- the calm corner: a balloon to breathe along with ---------- */
function openCalm() {
  if (!G || !E.calm.hidden) return;
  poke();
  hideHand();
  E.calm.hidden = false;
  layoutCalm();
  sfx.whoosh();
  say(WORDS.calm);
  G.calmT = [];
  // breathe in as it swells, out as it shrinks: said for the first two breaths, then just the balloon
  const t0 = 1800;
  E.calm.querySelector('.ff-big').style.animationDelay = `${t0}ms`;
  for (let k = 0; k < 6; k++) {
    G.calmT.push(setTimeout(() => { if (k < 2) say(WORDS.in); sfx.ffBreath(true); }, t0 + k * 10000));
    G.calmT.push(setTimeout(() => { if (k < 2) say(WORDS.out); sfx.ffBreath(false); }, t0 + k * 10000 + 5000));
  }
}
function layoutCalm() {
  const W = E.stage.clientWidth, H = E.stage.clientHeight, s = Math.round(Math.min(W, H) * 0.62);
  const big = E.calm.querySelector('.ff-big');
  big.style.width = big.style.height = s + 'px';
  paintKey(big.querySelector('canvas'), 'ff:breath', s, s);
}
function closeCalm(quiet) {
  if (!E || E.calm.hidden) return;
  E.calm.hidden = true;
  if (G && G.calmT) { G.calmT.forEach(clearTimeout); G.calmT = []; }
  hush();
  if (!quiet) { sfx.whoosh(); armHint(); }
}

/* ---------- showing her how ---------- */
function armHint() {
  if (!G) return;
  clearTimeout(G.hint);
  if (G.hints >= 3 || !['face', 'help'].includes(G.R.phase)) return;
  G.hint = setTimeout(() => {
    if (!G || E.screen.hidden || busy() || !E.calm.hidden) { armHint(); return; }
    G.hints++;
    const R = G.R, sc = sceneNow();
    const p = R.phase === 'face' ? (G.picks || []).find((x) => x.feel === sc.feel[turnNow()][0]) : (G.picks || [])[0];
    if (p) showHand({ tap: p.el });
    armHint();
  }, 12000);
}
function poke() { if (G) { G.hints = 0; armHint(); } }

addGame({
  id: 'feelings-friends',
  name: { en: 'Feelings Friends', pt: 'Amigos e Sentimentos' },
  tile: { color: '#DDF3EE', art: TILE },
  css: CSS,
  sounds: {
    // a face on a friend: a bubble and a note, low for sad, high for happy
    ffFace: (m, t0, i) => { bubble(m, t0, penta([7, 2, 4, 5][i % 4]), 0.1); mallet(m, t0 + 0.04, penta([7, 2, 4, 5][i % 4]), 0.16, 0.5); },
    // thunder, far off and soft
    ffRumble: (m, t0) => { hiss(m, t0, { filter: 'lowpass', f: 160, to: 90, vol: 0.22, dur: 1.4, rise: 0.25 }); blip(m, t0, { f: 55, to: 42, vol: 0.12, dur: 1.2, rise: 0.2 }); },
    // a sneeze: a little breath in, then a puff
    ffSneeze: (m, t0) => { hiss(m, t0, { f: 900, to: 1600, vol: 0.05, dur: 0.25, rise: 0.2 }); hiss(m, t0 + 0.3, { f: 2400, to: 700, q: 0.7, vol: 0.14, dur: 0.22, rise: 0.01 }); },
    // a hug: a soft warm chord
    ffHug: (m, t0) => [261.63, 329.63, 392].forEach((f, i) => mallet(m, t0 + i * 0.05, f, 0.12, 0.9)),
    // a breath in (rising) or out (falling): soft air
    ffBreath: (m, t0, inn) => hiss(m, t0, { filter: 'lowpass', f: inn ? 400 : 900, to: inn ? 900 : 300, vol: 0.06, dur: 3.2, rise: 1.4 }),
    // a little song: five notes up and back
    ffSong: (m, t0) => [0, 2, 4, 2, 5, 4].forEach((n, i) => mallet(m, t0 + i * 0.2, penta(n + 2), 0.13, 0.4)),
    // blocks stacking up again
    ffBuild: (m, t0) => [0, 1, 2].forEach((i) => { blip(m, t0 + i * 0.22, { f: 240, to: 150, vol: 0.2, dur: 0.1, rise: 0.002 }); mallet(m, t0 + i * 0.22 + 0.03, penta(3 + i * 2), 0.14, 0.4); }),
    // a light coming on
    ffLight: (m, t0) => { bell(m, t0, penta(7), 0.06, 1.2); bell(m, t0 + 0.12, penta(9), 0.05, 1.2); },
  },
  build,
  show() {
    if (!G) {
      const R = store.get('round', null), lv = levelNow();
      let ok = false;
      try { ok = goodRound(R) && R.level === lv; } catch (e) { ok = false; }
      begin(ok ? R : makeRound(lv), !ok);
    } else {
      renderLevels();
      setScene(true);
    }
  },
  hide() {
    if (!G) return;
    stopAll();
    closeCalm(true);
    G.busy = 0;
    settleAll();
    save();
  },
  away() { save(); },
  layout,
});
