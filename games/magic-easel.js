// games/magic-easel.js: Magic Easel. A blank page to draw on with the pencil case and stamps (shapes in her color, and
// the 40 stickers, at three sizes), where the paint pot fills the shapes she drew; her drawings are kept in a little
// gallery she can open again. And draw-alongs: a dotted line shows the next stroke, she draws over it (near enough
// counts), and step by step a cat or a princess appears, then she colors it. At 4 she draws 3 of its strokes, at 5
// six, at 6+ ten, all circles, ovals, triangles and lines; the rest, and the faces, appear by magic at the end.
const store = gameStore('magic-easel');
const GAME = 'magic-easel';
let G = null;   // the game while it's built: its elements, the pad, the page open

/* ---------- the draw-alongs: each stroke a shape, in sheet units (100 x 100), in the order she draws them ---------- */
const STEP = 0.6;   // sheet units between the points a stroke is followed by
function ellPts(cx, cy, rx, ry, rot = 0) {
  const n = Math.max(28, Math.ceil((2 * Math.PI * Math.max(rx, ry)) / 0.8)), c = Math.cos((rot * Math.PI) / 180), s = Math.sin((rot * Math.PI) / 180), out = [];
  for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + (2 * Math.PI * k) / n, x = rx * Math.cos(a), y = ry * Math.sin(a); out.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return out;
}
function catmull(p, closed) {
  const n = p.length, out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = closed ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)], p1 = p[i], p2 = p[(i + 1) % n], p3 = closed ? p[(i + 2) % n] : p[Math.min(n - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(closed ? out[0] : p[n - 1]);
  return out;
}
const C = (cx, cy, r) => ({ closed: true, pts: ellPts(cx, cy, r, r) });                       // a circle, from its top
const O = (cx, cy, rx, ry, rot) => ({ closed: true, pts: ellPts(cx, cy, rx, ry, rot) });       // an oval
const Ln = (x0, y0, x1, y1) => ({ closed: false, pts: [[x0, y0], [x1, y1]] });                  // a line
const Pl = (pts, closed = false) => ({ closed, pts: closed ? [...pts, pts[0]] : pts });          // straight lines, a triangle
const Cu = (pts) => ({ closed: false, pts: catmull(pts, false) });                              // a smooth curve
const Bl = (pts) => ({ closed: true, pts: catmull(pts, true) });                                // a smooth closed shape
const Ar = (cx, cy, rx, ry, a0, a1) => {                                                         // part of an oval, degrees clockwise from the right
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 6)), out = [];
  for (let k = 0; k <= n; k++) { const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180; out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return { closed: false, pts: out };
};
const Star = (cx, cy, R, r) => Pl(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? r : R; return [cx + d * Math.cos(a), cy + d * Math.sin(a)]; }), true);
// Each subject: its steps as [level she draws it from, shape]; at a lower level that stroke appears by magic at the
// end. dots (eyes and buttons, in ink), lines (whiskers, smiles: thin ink) and pink (cheeks) always appear by magic.
const SUBJECTS = [
  { id: 'sun', name: { en: 'Sun', pt: 'Sol' }, the: { en: 'A sun!', pt: 'Um sol!' },
    steps: [[4, C(50, 50, 19)], [4, Pl(Array.from({ length: 24 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 12, d = k % 2 ? 26 : 35; return [50 + d * Math.cos(a), 50 + d * Math.sin(a)]; }), true)],
      [4, Ar(50, 53, 9, 7, 20, 160)], [5, C(43, 45, 2.6)], [5, C(57, 45, 2.6)], [5, Bl([[8, 84], [12, 77], [20, 76], [26, 72], [34, 76], [38, 84], [30, 89], [14, 89]])],
      [6, C(37.5, 54, 3.4)], [6, C(62.5, 54, 3.4)], [6, Cu([[74, 14], [79, 10], [84, 14], [89, 10], [94, 14]])], [6, Bl([[66, 90], [71, 84], [79, 84], [85, 80], [92, 85], [94, 92], [80, 95], [68, 95]])]],
    dots: [], lines: [], pink: [] },
  { id: 'fish', name: { en: 'Fish', pt: 'Peixe' }, the: { en: 'A fish!', pt: 'Um peixe!' },
    steps: [[4, O(46, 50, 28, 18)], [4, Pl([[71, 41.9], [92, 32], [92, 68], [71, 58.1]])], [4, C(30, 46, 4)],
      [5, Pl([[38, 32.8], [46, 20], [60, 25], [56, 33.2]])], [5, Pl([[44, 68], [49, 79], [56, 67.2]])], [5, Cu([[38, 32.8], [43, 42], [43, 58], [38, 67.2]])],
      [6, Cu([[52, 33.6], [55.5, 50], [52, 66.4]])], [6, Cu([[62, 35.2], [64.5, 50], [62, 64.8]])], [6, C(13, 34, 3.4)], [6, C(9, 22, 2.4)]],
    dots: [[30.5, 46.5, 1.8]], lines: [Ar(24, 56, 5, 4, 20, 150)], pink: [] },
  { id: 'flower', name: { en: 'Flower', pt: 'Flor' }, the: { en: 'A flower!', pt: 'Uma flor!' },
    steps: [[4, C(50, 32, 8)], [4, Bl(Array.from({ length: 36 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 18, d = 15.5 + 6.5 * Math.cos(6 * (a + Math.PI / 2) + Math.PI); return [50 + d * Math.cos(a), 32 + d * Math.sin(a)]; }))],
      [4, Ln(50, 41, 50, 84)], [5, Bl([[50, 72], [42, 64], [32, 62], [36, 70], [44, 74], [50, 75]])], [5, Bl([[50, 64], [58, 56], [68, 54], [64, 62], [56, 66], [50, 67]])],
      [5, Pl([[36, 84], [64, 84], [60, 97], [40, 97]], true)], [6, C(50, 32, 3.6)], [6, Ln(37.1, 88, 62.9, 88)], [6, Ln(50, 73.5, 39, 66)], [6, Ln(50, 65.5, 62, 58)]],
    dots: [], lines: [], pink: [] },
  { id: 'cat', name: { en: 'Cat', pt: 'Gato' }, the: { en: 'A cat!', pt: 'Um gato!' },
    steps: [[4, C(50, 38, 18)], [4, O(50, 75, 16, 19)], [4, Cu([[64, 84], [78, 82], [84, 70], [80, 58]])],
      [5, Pl([[37.3, 25.3], [36, 10], [47.5, 20.2]])], [5, Pl([[52.5, 20.2], [64, 10], [62.7, 25.3]])], [5, O(50, 77, 8, 11)],
      [6, O(42, 95.5, 6, 3.6)], [6, O(58, 95.5, 6, 3.6)], [6, Pl([[47, 41], [53, 41], [50, 45]], true)], [6, Cu([[45, 48], [47.5, 50], [50, 47.5], [52.5, 50], [55, 48]])]],
    dots: [[43, 35, 2.2], [57, 35, 2.2]], lines: [Ln(36, 42, 25, 39), Ln(36, 45, 25, 46), Ln(64, 42, 75, 39), Ln(64, 45, 75, 46)], pink: [[38.5, 45, 2.6], [61.5, 45, 2.6]] },
  { id: 'house', name: { en: 'House', pt: 'Casa' }, the: { en: 'A house!', pt: 'Uma casa!' },
    steps: [[4, Pl([[24, 50], [76, 50], [76, 88], [24, 88]], true)], [4, Pl([[16, 50], [50, 20], [84, 50]], true)], [4, Pl([[44, 88], [44, 70], [56, 70], [56, 88]])],
      [5, Pl([[29, 58], [39, 58], [39, 68], [29, 68]], true)], [5, Pl([[61, 58], [71, 58], [71, 68], [61, 68]], true)], [5, Pl([[62, 30.6], [62, 18], [70, 18], [70, 37.6]])],
      [6, C(50, 37.5, 4.5)], [6, Ln(6, 88, 94, 88)], [6, C(14, 14, 7)], [6, Bl([[70, 6], [74, 3], [80, 4], [84, 2], [90, 5], [92, 10], [84, 12], [74, 11]])]],
    dots: [[53.5, 80, 1.3]], lines: [Ln(34, 58, 34, 68), Ln(29, 63, 39, 63), Ln(66, 58, 66, 68), Ln(61, 63, 71, 63)], pink: [] },
  { id: 'bunny', name: { en: 'Bunny', pt: 'Coelhinho' }, the: { en: 'A bunny!', pt: 'Um coelhinho!' },
    steps: [[4, C(50, 48, 16)], [4, Cu([[44, 33.2], [38, 16], [41, 6], [46, 12], [48, 32.1]])], [4, Cu([[52, 32.1], [54, 12], [59, 6], [62, 16], [56, 33.2]])],
      [5, C(50, 79, 15)], [5, O(43.5, 20, 1.8, 7, 12)], [5, O(56.5, 20, 1.8, 7, -12)],
      [6, O(41, 94, 7, 3.8)], [6, O(59, 94, 7, 3.8)], [6, C(66, 84, 3.6)], [6, Pl([[47.5, 52], [52.5, 52], [50, 55]], true)]],
    dots: [[44, 46, 2], [56, 46, 2]], lines: [Cu([[46, 57], [48, 59], [50, 56.5], [52, 59], [54, 57]]), Ln(38, 53, 28, 51), Ln(62, 53, 72, 51)], pink: [[40, 54, 2.4], [60, 54, 2.4]] },
  { id: 'butterfly', name: { en: 'Butterfly', pt: 'Borboleta' }, the: { en: 'A butterfly!', pt: 'Uma borboleta!' },
    steps: [[4, O(50, 54, 4, 22)], [4, Bl([[46.5, 44], [34, 22], [18, 14], [8, 24], [12, 40], [26, 50], [12, 62], [14, 80], [28, 84], [46.5, 66]])],
      [4, Bl([[53.5, 44], [66, 22], [82, 14], [92, 24], [88, 40], [74, 50], [88, 62], [86, 80], [72, 84], [53.5, 66]])],
      [5, C(50, 27, 5.2)], [5, Cu([[48, 22.4], [45, 14], [40, 9]])], [5, Cu([[52, 22.4], [55, 14], [60, 9]])],
      [6, C(28, 32, 6)], [6, C(72, 32, 6)], [6, C(27, 69, 4.5)], [6, C(73, 69, 4.5)]],
    dots: [[48, 26.5, 1], [52, 26.5, 1], [40, 9, 1.8], [60, 9, 1.8]], lines: [Ar(50, 28, 2, 1.6, 20, 160)], pink: [] },
  { id: 'car', name: { en: 'Car', pt: 'Carro' }, the: { en: 'A car!', pt: 'Um carro!' },
    steps: [[4, Pl([[10, 62], [12, 50], [28, 48], [38, 34], [66, 34], [76, 48], [90, 50], [92, 62]], true)], [4, C(28, 70, 8)], [4, C(74, 70, 8)],
      [5, Pl([[33, 47], [41, 38], [52, 38], [52, 47]], true)], [5, Pl([[56, 38], [64, 38], [71, 47], [56, 47]], true)], [5, Ln(54, 34, 54, 62)],
      [6, C(28, 70, 3)], [6, C(74, 70, 3)], [6, C(86.5, 55, 2.6)], [6, Ln(44, 52, 49, 52)]],
    dots: [], lines: [Ln(2, 78, 98, 78)], pink: [] },
  { id: 'snowman', name: { en: 'Snowman', pt: 'Boneco de neve' }, the: { en: 'A snowman!', pt: 'Um boneco de neve!' },
    steps: [[4, C(50, 76, 19)], [4, C(50, 44, 13)], [4, C(50, 23, 8)],
      [5, Pl([[43, 15], [43, 4], [57, 4], [57, 15]], true)], [5, Ln(37.6, 41, 22, 30)], [5, Ln(62.4, 41, 78, 30)],
      [6, Ln(38, 15, 62, 15)], [6, C(50, 40, 2)], [6, C(50, 48, 2)], [6, Pl([[50, 24], [58, 26], [50, 27]], true)]],
    dots: [[46.5, 21, 1.3], [53.5, 21, 1.3], [50, 70, 1.8], [50, 79, 1.8]], lines: [Ln(26, 32.7, 22, 34), Ln(26, 32.7, 25, 27), Ln(74, 32.7, 78, 34), Ln(74, 32.7, 75, 27)], pink: [] },
  { id: 'rocket', name: { en: 'Rocket', pt: 'Foguetão' }, the: { en: 'A rocket!', pt: 'Um foguetão!' },
    steps: [[4, Pl([[50, 6], [58, 14], [62, 26], [62, 72], [38, 72], [38, 26], [42, 14]], true)], [4, C(50, 42, 6.5)], [4, Bl([[42, 72], [46, 84], [50, 96], [54, 84], [58, 72]])],
      [5, Pl([[38, 52], [24, 70], [24, 80], [38, 70]])], [5, Pl([[62, 52], [76, 70], [76, 80], [62, 70]])], [5, Ln(38, 26, 62, 26)],
      [6, C(50, 42, 9.5)], [6, Ln(38, 60, 62, 60)], [6, Star(18, 24, 6, 2.6)], [6, Star(82, 34, 5, 2.2)]],
    dots: [[16, 50, 1.2], [86, 12, 1.2], [84, 60, 1]], lines: [Ar(50, 42, 3.8, 3.8, 200, 260)], pink: [] },
  { id: 'princess', name: { en: 'Princess', pt: 'Princesa' }, the: { en: 'A princess!', pt: 'Uma princesa!' },
    steps: [[4, C(50, 26, 10)], [4, Pl([[50, 36.5], [29, 88], [71, 88]], true)], [4, Pl([[42, 20], [40.5, 8], [46, 14], [50, 6], [54, 14], [59.5, 8], [58, 20]])],
      [5, Ln(45, 48.5, 33, 60)], [5, Ln(55, 48.5, 68, 61)], [5, Ln(40.6, 62, 59.4, 62)],
      [6, O(37.5, 31, 3.5, 6.5)], [6, O(62.5, 31, 3.5, 6.5)], [6, Ln(68, 61, 74, 49)], [6, Star(75.5, 44, 5, 2.2)]],
    dots: [[46.5, 25, 1.2], [53.5, 25, 1.2]], lines: [Ar(50, 29, 3.2, 2.4, 20, 160)], pink: [[43.5, 29.5, 1.8], [56.5, 29.5, 1.8]] },
  { id: 'unicorn', name: { en: 'Unicorn', pt: 'Unicórnio' }, the: { en: 'A unicorn!', pt: 'Um unicórnio!' },
    steps: [[4, O(50, 55, 17, 22)], [4, Pl([[45, 34.5], [50, 8], [55, 34.5]])], [4, O(50, 69, 11, 7.5)],
      [5, Pl([[36, 42.5], [31, 27], [42, 35.6]])], [5, Pl([[58, 35.6], [69, 27], [64, 42.5]])], [5, Cu([[65.8, 47], [74, 44], [78, 50], [73, 55], [80, 61], [76, 68], [69, 68], [70, 75], [61, 72.5]])],
      [6, Ln(46, 29.4, 53.3, 26.1)], [6, Ln(47.5, 21.8, 51.9, 18.4)], [6, Star(20, 20, 6, 2.6)], [6, Star(82, 24, 4.4, 1.9)]],
    dots: [[44, 50, 1.8], [56, 50, 1.8], [46, 69, 1.1], [54, 69, 1.1]], lines: [Ar(50, 72, 3.5, 2.2, 20, 160)], pink: [[38.5, 58, 2.4], [61.5, 58, 2.4]] },
  { id: 'apple', name: { en: 'Apple', pt: 'Maçã' }, the: { en: 'An apple!', pt: 'Uma maçã!' },
    steps: [[4, Bl([[50, 34], [62, 28], [78, 34], [84, 52], [76, 74], [62, 88], [50, 84], [38, 88], [24, 74], [16, 52], [22, 34], [38, 28]])], [4, Cu([[50, 34], [51, 24], [56, 14]])], [4, Bl([[54, 22], [62, 12], [76, 11], [71, 21], [61, 26]])],
      [5, C(40, 52, 3)], [5, C(60, 52, 3)], [5, Ar(50, 60, 9, 7, 20, 160)],
      [6, C(30, 62, 4)], [6, C(70, 62, 4)], [6, Ln(57, 23, 70, 14)], [6, Ln(14, 92, 86, 92)]],
    dots: [], lines: [Cu([[24, 48], [25, 41], [30, 37]])], pink: [] },
  { id: 'balloons', name: { en: 'Balloons', pt: 'Balões' }, the: { en: 'Balloons!', pt: 'Uns balões!' },
    steps: [[4, O(50, 26, 15, 18)], [4, O(20, 38, 13, 16)], [4, O(80, 38, 13, 16)],
      [5, Cu([[50, 44], [48, 62], [50, 82]])], [5, Cu([[20, 54], [32, 70], [50, 82]])], [5, Cu([[80, 54], [68, 70], [50, 82]])],
      [6, Star(50, 26, 7.5, 3.2)], [6, C(20, 37, 5)], [6, Pl([[50, 82], [38, 76], [38, 90]], true)], [6, Pl([[50, 82], [62, 76], [62, 90]], true)]],
    dots: [], lines: [Ar(80, 38, 9, 11, 200, 250), Cu([[50, 82], [46, 90], [47, 97]]), Cu([[50, 82], [54, 90], [53, 97]])], pink: [] },
  { id: 'ice-cream', name: { en: 'Ice cream', pt: 'Gelado' }, the: { en: 'An ice cream!', pt: 'Um gelado!' },
    steps: [[4, Pl([[32, 52], [68, 52], [50, 94]], true)], [4, Ar(50, 52, 18, 18, 180, 360)], [4, Cu([[38.3, 38.3], [36, 24], [50, 14], [64, 24], [61.7, 38.3]])],
      [5, C(50, 9.5, 4.5)], [5, Ln(44, 52, 56, 80)], [5, Ln(56, 52, 44, 80)],
      [6, Ln(56, 52, 62, 66)], [6, Ln(44, 52, 38, 66)], [6, Cu([[33.4, 45], [40, 49], [46, 44], [53, 49], [60, 44], [66.6, 45]])], [6, Cu([[36.3, 28], [43, 32], [50, 27], [57, 32], [63.7, 28]])]],
    dots: [], lines: [], pink: [] },
  { id: 'mushroom', name: { en: 'Mushroom', pt: 'Cogumelo' }, the: { en: 'A mushroom!', pt: 'Um cogumelo!' },
    steps: [[4, Ar(50, 50, 36, 34, 180, 360)], [4, Cu([[14, 50], [32, 56], [50, 57.5], [68, 56], [86, 50]])], [4, Cu([[39, 57], [41, 74], [35, 90], [50, 93], [65, 90], [59, 74], [61, 57]])],
      [5, C(50, 30, 6.5)], [5, C(29, 42, 5)], [5, C(71, 42, 5)],
      [6, Cu([[44, 92.5], [44, 82], [50, 77], [56, 82], [56, 92.5]])], [6, C(50, 68, 3.6)], [6, Pl([[6, 93], [10, 82], [14, 93], [18, 80], [22, 93], [26, 84], [30, 93]])], [6, Pl([[70, 93], [74, 84], [78, 93], [82, 80], [86, 93], [90, 82], [94, 93]])]],
    dots: [[53.5, 86, 1]], lines: [], pink: [] },
  { id: 'snail', name: { en: 'Snail', pt: 'Caracol' }, the: { en: 'A snail!', pt: 'Um caracol!' },
    steps: [[4, C(56, 50, 22)], [4, Cu([[35.5, 58], [24, 58], [19, 46], [10, 44], [7, 55], [14, 74], [32, 81], [62, 81], [94, 80], [84, 73], [74, 62.6]])], [4, Cu([[56, 65], [43, 58], [44, 42], [58, 36], [69, 45], [66, 57], [56, 58], [53, 50], [59, 47]])],
      [5, Ln(11, 44, 7, 31)], [5, Ln(17, 44.7, 20, 32)], [5, Ln(3, 82, 97, 82)],
      [6, C(6.5, 28.5, 2.6)], [6, C(20.6, 29.4, 2.6)], [6, C(86, 16, 7)], [6, Bl([[24, 14], [29, 9], [36, 10], [42, 7], [48, 11], [50, 17], [42, 19], [30, 19]])]],
    dots: [[13, 54, 1.7]], lines: [Ar(13.5, 60, 3.6, 2.6, 20, 160)], pink: [[20, 61, 2.2]] },
  { id: 'turtle', name: { en: 'Turtle', pt: 'Tartaruga' }, the: { en: 'A turtle!', pt: 'Uma tartaruga!' },
    steps: [[4, Ar(46, 62, 30, 28, 180, 360)], [4, Ln(14, 62, 78, 62)], [4, Cu([[74, 52], [80, 42], [91, 43], [94, 54], [87, 62], [77, 62]])],
      [5, Cu([[23, 62], [22, 75], [28, 78], [35, 75], [35, 62]])], [5, Cu([[56, 62], [56, 75], [63, 78], [69, 75], [68, 62]])], [5, Pl([[17, 55], [5, 65], [16, 62]])],
      [6, Pl([[46, 41], [56, 46], [56, 55], [46, 59], [36, 55], [36, 46]], true)], [6, Ln(56, 46, 66, 41.1)], [6, Ln(36, 46, 26, 41.1)], [6, Ln(46, 41, 46, 34)]],
    dots: [[87, 50, 1.7]], lines: [Ar(90, 54, 3.4, 2.4, 20, 130), Ln(4, 78.5, 96, 78.5)], pink: [[83.5, 55.5, 2]] },
  { id: 'owl', name: { en: 'Owl', pt: 'Mocho' }, the: { en: 'An owl!', pt: 'Um mocho!' },
    steps: [[4, O(50, 56, 24, 32)], [4, C(40.5, 42, 8.5)], [4, C(59.5, 42, 8.5)],
      [5, Pl([[32, 34.8], [28, 17], [43, 25.4]])], [5, Pl([[57, 25.4], [72, 17], [68, 34.8]])], [5, Pl([[46, 49.5], [54, 49.5], [50, 57]], true)],
      [6, Cu([[26.8, 48], [17, 62], [21, 78], [32.6, 78]])], [6, Cu([[73.2, 48], [83, 62], [79, 78], [67.4, 78]])], [6, O(50, 73, 12, 11)], [6, Cu([[6, 90], [35, 88.5], [65, 89.5], [94, 87]])]],
    dots: [[42, 42, 3.2], [58, 42, 3.2]], lines: [Cu([[44, 70], [46, 72], [48, 70], [50, 72], [52, 70], [54, 72], [56, 70]]), Cu([[44, 76], [46, 78], [48, 76], [50, 78], [52, 76], [54, 78], [56, 76]])], pink: [] },
  { id: 'teddy', name: { en: 'Teddy', pt: 'Ursinho' }, the: { en: 'A teddy bear!', pt: 'Um ursinho!' },
    steps: [[4, C(50, 38, 19)], [4, O(50, 76, 18, 19.5)], [4, O(50, 45.5, 8.5, 7)],
      [5, Cu([[32.5, 30.5], [26, 23], [28, 14], [37, 13], [41.5, 21]])], [5, Cu([[58.5, 21], [63, 13], [72, 14], [74, 23], [67.5, 30.5]])], [5, O(50, 78, 10, 11)],
      [6, Cu([[35, 65], [22, 65], [19, 75], [32.4, 74]])], [6, Cu([[65, 65], [78, 65], [81, 75], [67.6, 74]])], [6, O(35, 93, 8, 5)], [6, O(65, 93, 8, 5)]],
    dots: [[42.5, 34, 2.1], [57.5, 34, 2.1], [50, 42, 2.2]], lines: [Ln(50, 44, 50, 47), Ar(50, 46, 3.6, 2.6, 20, 160)], pink: [[37, 42, 2.4], [63, 42, 2.4]] },
  { id: 'whale', name: { en: 'Whale', pt: 'Baleia' }, the: { en: 'A whale!', pt: 'Uma baleia!' },
    steps: [[4, Bl([[9, 60], [12, 44], [28, 35], [48, 38], [64, 50], [80, 50], [77, 66], [58, 78], [32, 80], [15, 74]])], [4, Cu([[76, 49.8], [77, 41], [67, 35], [65, 27], [76, 28], [83, 35], [91, 27], [98, 31], [94, 41], [85, 46], [80.5, 54]])], [4, Cu([[9.6, 64], [28, 67], [50, 65], [68, 61], [79.8, 58]])],
      [5, Cu([[30, 35], [30, 24], [23, 16], [14, 19]])], [5, Cu([[30, 35], [31, 24], [38, 16], [47, 19]])], [5, Cu([[44, 58], [40, 70], [48, 75], [56, 70], [54, 57]])],
      [6, Cu([[3, 90], [11, 85], [19, 90], [27, 85], [35, 90]])], [6, Cu([[58, 91], [66, 86], [74, 91], [82, 86], [90, 91]])], [6, C(58, 14, 3.6)], [6, C(66, 7, 2.6)]],
    dots: [[22, 52, 2]], lines: [Cu([[13, 58], [17, 60], [22, 59]])], pink: [[29, 57, 2.4]] },
  { id: 'penguin', name: { en: 'Penguin', pt: 'Pinguim' }, the: { en: 'A penguin!', pt: 'Um pinguim!' },
    steps: [[4, O(50, 54, 22, 34)], [4, O(50, 65, 14, 21)], [4, Pl([[45, 36], [55, 36], [50, 42.5]], true)],
      [5, Cu([[29.4, 42], [16, 56], [17, 70], [28.6, 62]])], [5, Cu([[70.6, 42], [84, 56], [83, 70], [71.4, 62]])], [5, O(39, 91, 9, 4.5)],
      [6, O(61, 91, 9, 4.5)], [6, Cu([[36, 27.8], [41, 14], [50, 9.6], [59, 14], [64, 27.8]])], [6, C(50, 6, 3.6)], [6, Ln(35, 27.8, 65, 27.8)]],
    dots: [[43, 33, 1.9], [57, 33, 1.9]], lines: [], pink: [[38, 38.5, 2.2], [62, 38.5, 2.2]] },
  { id: 'cupcake', name: { en: 'Cupcake', pt: 'Queque' }, the: { en: 'A cupcake!', pt: 'Um queque!' },
    steps: [[4, Pl([[28, 58], [72, 58], [64, 92], [36, 92]], true)], [4, Cu([[28, 58], [19, 49], [29, 39], [33, 27], [50, 17], [67, 27], [71, 39], [81, 49], [72, 58]])], [4, C(50, 11.5, 5.5)],
      [5, Ln(39, 58, 43, 92)], [5, Ln(50, 58, 50, 92)], [5, Ln(61, 58, 57, 92)],
      [6, Cu([[29, 39], [42, 46], [58, 44], [71, 39]])], [6, Cu([[33, 27], [44, 32], [56, 31], [67, 27]])], [6, Cu([[50, 6], [52, 3], [58, 2]])], [6, Cu([[12, 92], [30, 97], [70, 97], [88, 92]])]],
    dots: [[38, 51, 1.2], [50, 53, 1.2], [62, 50, 1.2], [44, 38, 1.2], [57, 37, 1.2]], lines: [], pink: [] },
  { id: 'castle', name: { en: 'Castle', pt: 'Castelo' }, the: { en: 'A castle!', pt: 'Um castelo!' },
    steps: [[4, Pl([[32, 88], [32, 52], [68, 52], [68, 88]], true)], [4, Pl([[32, 88], [14, 88], [14, 40], [32, 40], [32, 52]])], [4, Pl([[68, 88], [86, 88], [86, 40], [68, 40], [68, 52]])],
      [5, Pl([[10, 40], [23, 18], [36, 40]], true)], [5, Pl([[64, 40], [77, 18], [90, 40]], true)], [5, Cu([[43, 88], [43, 75], [50, 67], [57, 75], [57, 88]])],
      [6, Pl([[32, 52], [32, 45], [39, 45], [39, 52], [46, 52], [46, 45], [54, 45], [54, 52], [61, 52], [61, 45], [68, 45], [68, 52]])], [6, Pl([[23, 18], [23, 5], [33, 9], [23, 13]])], [6, Pl([[77, 18], [77, 5], [87, 9], [77, 13]])], [6, Ln(3, 88, 97, 88)]],
    dots: [[54, 79, 1]], lines: [C(23, 56, 3.6), C(77, 56, 3.6)], pink: [] },
];
// Each shape followed point by point: STEP apart along it, with how far along each point is.
function follow0(sh) {
  const pts = [sh.pts[0]], len = [0];
  for (let i = 1; i < sh.pts.length; i++) {
    const [ax, ay] = sh.pts[i - 1], [bx, by] = sh.pts[i], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / STEP));
    for (let k = 1; k <= n; k++) { pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]); len.push(len[len.length - 1] + d / n); }
  }
  return { pts, len, total: len[len.length - 1], closed: sh.closed };
}
SUBJECTS.forEach((s) => { s.steps = s.steps.map(([lv, sh]) => ({ lv, sh, f: follow0(sh) })); s.lines = s.lines.map(follow0); });
const subject = (id) => SUBJECTS.find((s) => s.id === id);
const mine = (s, lv) => s.steps.filter((st) => st.lv <= lv);   // her strokes at a level
const given = (s, lv) => s.steps.filter((st) => st.lv > lv);   // the ones that appear by magic

/* ---------- the levels, the tools, the words ---------- */
const LEVELS = [
  { n: 4, shown: '4', near: 9, keep: 'area', tap: true, size: 1.45 },
  { n: 5, shown: '5', near: 7.5, keep: 'area', tap: false, size: 1.12 },
  { n: 6, shown: '6+', near: 6.5, keep: null, tap: false, size: 0.8 },
];
const TOOLS = ['crayon', 'pencil', 'marker', 'brush', 'glitter', 'rainbow', 'fill', 'eraser'];
const FREE_SIZE = 1.15;
const MAX_DRAWINGS = 12;
const REAL = 0.015;            // the share of a free page drawn on before it can be finished
const LW = 0.8;                // a drawn line's width, in sheet units
const STAMP_SIZES = [0.75, 1.35, 2.1];   // times the stamp tool's 10 sheet units
const SHAPES = ['heart', 'star', 'circle', 'flower', 'moon', 'triangle', 'square', 'sparkle'];
const WORDS = {
  hello: { en: 'Draw anything you like, or draw with me!', pt: 'Desenha o que quiseres, ou desenha comigo!' },
  free: { en: 'Draw anything you like!', pt: 'Desenha o que quiseres!' },
  along: { en: 'Draw over the dots!', pt: 'Desenha por cima dos pontinhos!' },
  nowColor: { en: 'Now color it!', pt: 'Agora pinta!' },
  done: { en: 'What a beautiful drawing!', pt: 'Que desenho tão bonito!' },
  mine: { en: 'My drawings', pt: 'Os meus desenhos' },
  withMe: { en: 'Draw with me', pt: 'Desenha comigo' },
  newPage: { en: 'A new page', pt: 'Uma página nova' },
  drawing: { en: 'A drawing', pt: 'Um desenho' },
  hidden: { en: 'Something to draw', pt: 'Uma coisa para desenhar' },
  finished: { en: "I've finished", pt: 'Já acabei' },
  undo: { en: 'Undo', pt: 'Desfazer' },
  more: { en: 'More drawings', pt: 'Mais desenhos' },
  keep: { en: 'Keep drawing', pt: 'Continuar a desenhar' },
  easel: { en: 'Easel', pt: 'Cavalete' },
  allDrawings: { en: 'All the drawings', pt: 'Todos os desenhos' },
  page: { en: 'The page to draw on', pt: 'A página para desenhar' },
  stamps: { en: 'Stamps', pt: 'Carimbos' },
  close: { en: 'Close', pt: 'Fechar' },
  sizes: [{ en: 'Small', pt: 'Pequeno' }, { en: 'Medium', pt: 'Médio' }, { en: 'Big', pt: 'Grande' }],
  shape: { heart: { en: 'Heart', pt: 'Coração' }, star: { en: 'Star', pt: 'Estrela' }, circle: { en: 'Circle', pt: 'Círculo' }, flower: { en: 'Flower', pt: 'Flor' },
    moon: { en: 'Moon', pt: 'Lua' }, triangle: { en: 'Triangle', pt: 'Triângulo' }, square: { en: 'Square', pt: 'Quadrado' }, sparkle: { en: 'Sparkle', pt: 'Brilho' } },
  level: [
    { en: 'Age 4: draw-alongs of 3 strokes', pt: '4 anos: desenhos de 3 traços' },
    { en: 'Age 5: draw-alongs of 6 strokes', pt: '5 anos: desenhos de 6 traços' },
    { en: 'Age 6 and up: draw-alongs of 10 shapes', pt: '6 anos ou mais: desenhos de 10 formas' },
  ],
};

/* ---------- what's kept ---------- */
const level = () => { const n = store.get('level', 4); return LEVELS.find((l) => l.n === n) || LEVELS[0]; };
const keptTool = () => { const t = store.get('tool', 'crayon'); return TOOLS.includes(t) ? t : 'crayon'; };
const keptColor = () => { const c = store.get('color', PALETTE[6].c); return PALETTE.some((x) => x.c === c) ? c : PALETTE[6].c; };
const keptStamp = () => { const s = store.get('stamp', 'heart'); return SHAPES.includes(s) || (typeof s === 'string' && STICKS.has(s.slice(2)) && s.startsWith('s/')) ? s : 'heart'; };
const keptStampSize = () => { const n = store.get('stampSize', 1); return Number.isInteger(n) && n >= 0 && n < 3 ? n : 1; };
const DRAW_ID = /^d[0-9a-z]{4,14}$/;
// Her drawings, newest first: [{ id, at }].
function drawings() {
  if (G && G.list) return G.list;
  const raw = store.get('drawings', []), seen = new Set();
  const out = (Array.isArray(raw) ? raw : []).filter((d) => d && typeof d.id === 'string' && DRAW_ID.test(d.id) && !seen.has(d.id) && seen.add(d.id))
    .map((d) => ({ id: d.id, at: Number.isFinite(d.at) ? d.at : 0 })).slice(0, MAX_DRAWINGS);
  if (G) G.list = out;
  return out;
}
const saveDrawings = () => store.set('drawings', drawings());
// Progress, by page key: { k (draw-along strokes done), won (its sticker earned), fin, more }.
function records() {
  if (G && G.recs) return G.recs;
  const raw = store.get('pages', {}), out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, r] of Object.entries(raw)) {
      if (!r || typeof r !== 'object' || Array.isArray(r) || !(/^along:[a-z]+@[456]$/.test(k) || /^draw:d[0-9a-z]{4,14}$/.test(k))) continue;
      const o = {};
      if (Number.isInteger(r.k) && r.k > 0 && r.k <= 10) o.k = r.k;
      if (r.won === true) o.won = true;
      if (r.fin === true) { o.fin = true; o.more = r.more === true; }
      if (Object.keys(o).length) out[k] = o;
    }
  }
  if (G) G.recs = out;
  return out;
}
const saveRecords = () => store.set('pages', records());
const rec = () => { const R = records(), k = G.page.key; return R[k] || (R[k] = {}); };
function pageInfo(id, lv) {
  const s = subject(id);
  if (s) return { kind: 'along', id, s, lv, key: `along:${id}@${lv}`, count: mine(s, lv).length };
  if (DRAW_ID.test(id)) return { kind: 'free', id, key: `draw:${id}` };
  return null;
}

/* ---------- stamps: a tool of this game's own, whose "color" says which stamp, in which color ---------- */
// pad.color is 'stamp:<shape>:<#hex>' or 'stamp:s/<sticker>:', and its width the stamp's size; a tap stamps once,
// a stroke stamps all along it.
const SHAPE_PATH = (() => {
  const P = {};
  const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); p.closePath(); return p; };
  P.heart = new Path2D('M0 0.42C-0.2 0.26-0.5 0.06-0.5-0.17c0-0.18 0.14-0.31 0.28-0.31 0.1 0 0.18 0.05 0.22 0.13 0.04-0.08 0.12-0.13 0.22-0.13 0.14 0 0.28 0.13 0.28 0.31C0.5 0.06 0.2 0.26 0 0.42z');
  P.star = poly(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? 0.21 : 0.5; return [d * Math.cos(a), d * Math.sin(a) + 0.04]; }));
  P.circle = new Path2D();
  P.circle.arc(0, 0, 0.45, 0, 2 * Math.PI);
  P.flower = new Path2D();
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; P.flower.moveTo(0.28 * Math.cos(a) + 0.2, 0.28 * Math.sin(a)); P.flower.arc(0.28 * Math.cos(a), 0.28 * Math.sin(a), 0.2, 0, 2 * Math.PI); }
  P.moon = new Path2D('M0.12-0.46A0.46 0.46 0 1 0 0.42 0.2 0.36 0.36 0 0 1 0.12-0.46z');
  P.triangle = poly([[0, -0.44], [0.48, 0.38], [-0.48, 0.38]]);
  P.square = new Path2D();
  P.square.roundRect ? P.square.roundRect(-0.4, -0.4, 0.8, 0.8, 0.1) : P.square.rect(-0.4, -0.4, 0.8, 0.8);
  P.sparkle = new Path2D('M0-0.5Q0.07-0.07 0.5 0 0.07 0.07 0 0.5-0.07 0.07-0.5 0-0.07-0.07 0-0.5z');
  return P;
})();
const darker = (hex) => rgbCss(mix(hexRgb(hex), [42, 51, 80], 0.35));
function drawShape(c, kind, hex, x, y, w) {
  const p = SHAPE_PATH[kind];
  if (!p) return;
  c.save();
  c.translate(x, y);
  c.scale(w, w);
  c.fillStyle = hex;
  c.fill(p, 'nonzero');
  c.strokeStyle = darker(hex);
  c.lineWidth = 0.045;
  c.lineJoin = 'round';
  c.stroke(p);
  c.globalAlpha = 0.45;   // a little shine
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.ellipse(-0.14, -0.16, 0.08, 0.05, -0.6, 0, 2 * Math.PI);
  c.fill();
  c.restore();
}
// A sticker as a stamp: drawn once, with its white edge, and kept.
const stickerStamps = new Map();
function stickerStamp(id) {
  if (!stickerStamps.has(id)) {
    const a = STICKS.get(id);
    if (!a) return null;
    const d = stickerDims(a), N = 200, sc = N / Math.max(d.w, d.h), cv = document.createElement('canvas');
    cv.width = Math.round(d.w * sc);
    cv.height = Math.round(d.h * sc);
    const c = cv.getContext('2d');
    c.translate(cv.width / 2, cv.height / 2);
    c.scale(sc, sc);
    c.translate(-(d.b[0] + d.b[2]) / 2, -(d.b[1] + d.b[3]) / 2);
    drawArt(c, a, a, null, 1.5, 3.5);
    stickerStamps.set(id, cv);
  }
  return stickerStamps.get(id);
}
function drawStamp(c, spec, x, y, w) {
  if (spec.sticker) {
    const cv = stickerStamp(spec.sticker);
    if (!cv) return;
    const f = w / Math.max(cv.width, cv.height);
    c.drawImage(cv, x - (cv.width * f) / 2, y - (cv.height * f) / 2, cv.width * f, cv.height * f);
  } else drawShape(c, spec.kind, spec.hex, x, y, w);
}
const parseStamp = (s) => {
  const m = typeof s === 'string' && s.match(/^stamp:([a-z]+|s\/[A-Za-z0-9_-]+):(#[0-9A-Fa-f]{6})?$/);
  if (!m) return null;
  return m[1].startsWith('s/') ? { sticker: m[1].slice(2) } : { kind: m[1], hex: m[2] || '#E8383D' };
};
addPencil('me-stamp', {
  w: 10, speed: 0, split: false, alpha: 1, name: WORDS.stamps,
  paint(c, j) {
    const spec = parseStamp(j.color);
    if (!spec || j.kind !== 'stroke') return;
    j.each(c, (part) => {
      const s = part.s, n = s.length / 4;
      let next = -1;
      for (let i = 0; i < n; i++) {
        const d = s[i * 4 + 3], w = s[i * 4 + 2];
        if (d < next) continue;
        drawStamp(c, spec, s[i * 4], s[i * 4 + 1], w);
        next = d + (w / j.k) * 1.15;
      }
    }, false);
  },
});

/* ---------- pictures for the bar and the tile ---------- */
const INK_L = 'stroke="#2A3350" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const BACK = '<rect x="1" y="1" width="38" height="38" rx="9" fill="#fff"/>';
const LEVEL_ICON = [
  // a cat face of 3 strokes, 6, then 10, on a white card
  `<svg viewBox="0 0 40 40" aria-hidden="true">${BACK}<circle cx="20" cy="23" r="12" fill="#fff" ${INK_L}/><path d="M11 15 10 5l8 7M22 12l8-7-1 10" ${INK_L}/></svg>`,
  `<svg viewBox="0 0 40 40" aria-hidden="true">${BACK}<circle cx="20" cy="23" r="12" fill="#fff" ${INK_L}/><path d="M11 15 10 5l8 7M22 12l8-7-1 10" ${INK_L}/>
    <circle cx="15.5" cy="21" r="1.8" fill="#2A3350"/><circle cx="24.5" cy="21" r="1.8" fill="#2A3350"/><path d="M18 26.5h4l-2 2.3z" fill="#FF7FB6" ${INK_L} stroke-width="1.4"/></svg>`,
  `<svg viewBox="0 0 40 40" aria-hidden="true">${BACK}<circle cx="20" cy="23" r="12" fill="#fff" ${INK_L}/><path d="M11 15 10 5l8 7M22 12l8-7-1 10" ${INK_L}/>
    <path d="M12.5 13.5l-.6-5 3.6 3M27.5 13.5l.6-5-3.6 3" ${INK_L} stroke-width="1.3"/>
    <circle cx="15.5" cy="21" r="1.8" fill="#2A3350"/><circle cx="24.5" cy="21" r="1.8" fill="#2A3350"/><path d="M18 26.5h4l-2 2.3z" fill="#FF7FB6" ${INK_L} stroke-width="1.4"/>
    <path d="M10 25H4M10 28l-5 2M30 25h6M30 28l5 2M17 30.5q1.5 1.5 3 0 1.5 1.5 3 0" ${INK_L} stroke-width="1.3"/></svg>`,
];
const UNDO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const DONE_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${starD(24, 25, 21, 9.5)}" fill="#fff" stroke="#2A3350" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M16 25.5l5.5 5.5L32.5 19" fill="none" stroke="#1FA35B" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PLUS_ICON = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="30" fill="#FFD447" ${INKLINE}/><path d="M60 45v30M45 60h30" stroke="#2A3350" stroke-width="7" stroke-linecap="round"/></svg>`;
const MINE_ICON = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="7" width="30" height="26" rx="3" fill="#FFF3C9" ${INK_L}/><path d="M9 29l8-9 6 6 4-4 5 7z" fill="#8BD346" ${INK_L} stroke-width="1.6"/><circle cx="27" cy="14" r="3" fill="#FFD447" ${INK_L} stroke-width="1.6"/></svg>`;
const ALONG_ICON = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="18" cy="21" r="11" fill="#fff" stroke="#9AA8C0" stroke-width="2.4" stroke-dasharray="0.1 4.2" stroke-linecap="round"/>
  <g transform="rotate(38 29 13)"><rect x="25" y="2" width="8" height="18" rx="2" fill="#FF7FB6" ${INK_L} stroke-width="1.6"/><path d="M25 20l4 7 4-7z" fill="#F2C98A" ${INK_L} stroke-width="1.6"/></g></svg>`;
const STAMP_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 8h14v8c0 4-4 5-4 9h-6c0-4-4-5-4-9z" fill="#C98B4E" stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="9" y="25" width="30" height="8" rx="3" fill="#DCE4F2" stroke="#2A3350" stroke-width="2.4"/><rect x="11" y="33" width="26" height="5" rx="2" class="pc-tint" stroke="#2A3350" stroke-width="2.4"/></svg>`;
// The tile: an easel with a page on it, a sun and a flower drawn, and a dotted line still to draw.
const TILE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M34 112 52 22M86 112 68 22M60 20v94" stroke="#B9824F" stroke-width="7" stroke-linecap="round"/><path d="M34 112 52 22M86 112 68 22M60 20v94" stroke="#2A3350" stroke-width="3" stroke-linecap="round" opacity=".0"/>
  <rect x="18" y="14" width="84" height="70" rx="6" fill="#fff" ${INKLINE}/><rect x="14" y="82" width="92" height="9" rx="4" fill="#C98B4E" ${INKLINE}/>
  <circle cx="38" cy="36" r="9" fill="#FFD447" ${INKLINE}/><path d="M38 21v-3M38 54v-3M23 36h-3M56 36h-3" stroke="#FF9A3C" stroke-width="3" stroke-linecap="round"/>
  <path d="M74 74V52" stroke="#1FA35B" stroke-width="3.5" stroke-linecap="round"/><circle cx="74" cy="46" r="8" fill="#FF7FB6" ${INKLINE}/><circle cx="74" cy="46" r="3" fill="#FFD447"/>
  <path d="M28 72q14-12 28 0" fill="none" stroke="#5BC4F1" stroke-width="3" stroke-dasharray="0.1 5.5" stroke-linecap="round"/>
</svg>`;

/* ---------- the easel's home: a new page, her drawings, and the draw-alongs ---------- */
function showHome() {
  leavePage();
  G.view = 'home';
  const st = G.el.stage;
  st.dataset.view = 'home';
  st.dataset.state = 'home';
  delete st.dataset.page;
  delete st.dataset.kind;
  delete st.dataset.areas;
  backTo('home');
  G.home.hidden = false;
  G.frame.hidden = G.pad.el.hidden = G.case.hidden = G.clear.hidden = G.catcher.hidden = G.picker.hidden = true;
  G.loading.hidden = true;
  G.done.hide();
  renderHome();
  if (!G.saidHello) { G.saidHello = true; say(WORDS.hello); }
  armHint();
}
function renderHome() {
  const lv = level().n, recs = records(), list = drawings();
  G.mineGrid.innerHTML = '';
  const add = (grid, cls, label, f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'me-card ' + cls;
    b.setAttribute('aria-label', label);
    b.innerHTML = '<canvas></canvas><span class="me-star" hidden>' + STAR + '</span>';
    b.addEventListener('click', f);
    grid.append(b);
    return b;
  };
  const nw = add(G.mineGrid, 'me-new', tr(WORDS.newPage), () => go(`${GAME}/d${Date.now().toString(36)}`));
  nw.innerHTML = PLUS_ICON;
  list.forEach((d) => {
    const b = add(G.mineGrid, 'me-drawing', tr(WORDS.drawing), () => go(`${GAME}/${d.id}`));
    b.dataset.page = d.id;
    const r = recs['draw:' + d.id];
    b.querySelector('.me-star').hidden = !(r && r.fin);
    cardImage(b, 'draw:' + d.id, null);
  });
  G.alongGrid.innerHTML = '';
  SUBJECTS.forEach((s) => {
    const info = pageInfo(s.id, lv), r = recs[info.key] || {}, k = Math.min(r.k || 0, info.count), whole = k >= info.count;
    const b = add(G.alongGrid, 'me-along', whole ? tr(s.name) : tr(WORDS.hidden), () => go(`${GAME}/${s.id}`));
    b.dataset.page = s.id;
    b.dataset.k = k;
    b.querySelector('.me-star').hidden = !r.fin;
    cardImage(b, info.key, (c, S) => alongLines(c, S, s, lv, k, whole ? 1 : 0, true));
  });
}
// A card's picture: her drawing, and over it the draw-along's lines as far as she got.
function cardImage(b, key, lines) {
  const tok = (b.tok = {});
  loadDrawing(keptDrawing(GAME, key)).then((img) => {
    if (b.tok !== tok || !G.shown || G.view !== 'home') return;
    const S = 150, cv = b.querySelector('canvas'), c = fitCanvas(cv, S, S);
    cv.style.width = cv.style.height = '';   // (the card sizes it)
    c.fillStyle = PAPER;
    c.fillRect(0, 0, S, S);
    if (img) c.drawImage(img, 0, 0, S, S);
    if (lines) lines(c, S);
    b.dataset.colored = img ? '1' : '0';   // (for the tests)
  });
}

/* ---------- a page: free drawing, or a draw-along ---------- */
function openPage(id) {
  const info = pageInfo(id, level().n);
  if (!info) { go(GAME); return; }
  if (G.view === 'page' && G.page && G.page.key === info.key) { layout(); return; }
  leavePage();
  G.view = 'page';
  G.page = info;
  const st = G.el.stage;
  st.dataset.view = 'page';
  st.dataset.state = 'loading';
  st.dataset.page = id;
  st.dataset.kind = info.kind;
  st.dataset.share = st.dataset.colored = '0';
  delete st.dataset.areas;
  backTo('easel');
  G.home.hidden = true;
  G.frame.hidden = G.case.hidden = G.clear.hidden = false;
  G.pad.el.hidden = G.catcher.hidden = G.picker.hidden = true;
  G.fin.hidden = true;
  G.done.hide();
  G.share = 0;
  G.unsaved = false;
  G.A = null;
  G.k = 0;
  G.prog = 0;
  G.cur = null;
  G.reveal = 0;
  G.wonNow = false;
  G.stampBtn.hidden = info.kind !== 'free';
  if (info.kind !== 'free' && G.stampOn) pickTool(keptTool());
  const tok = G.tok = {};
  layout();
  later(() => { if (G.tok === tok && G.shown) ready(info, tok); }, 0);
}
async function ready(info, tok) {
  const pad = G.pad, st = G.el.stage;
  pad.areas = null;
  pad.mirror = false;
  if (G.lf) { G.lf.off(); G.lf = null; }
  pad.onLines = (c, S) => sheetLines(c, S);
  pad.el.hidden = false;
  pad.enabled = false;
  layout();
  if (info.kind === 'free') G.lf = lineFill(pad);
  else {
    const r = rec();
    G.k = Math.min(r.k || 0, info.count);
    G.reveal = G.k >= info.count ? 1 : 0;
    if (G.k >= info.count) colorable();
  }
  pad.redrawLines();
  useLevel();
  const img = await loadDrawing(keptDrawing(GAME, info.key));
  if (G.tok !== tok || !G.shown) return;
  pad.load(img);
  setMode();
  measure();
  const r = rec();
  if (r.fin && !r.more && (info.kind === 'along' || G.share >= REAL)) { G.done.show(doneWords(), false); st.dataset.state = 'done'; G.fin.hidden = true; }
  else if (info.kind === 'free' && !G.saidFree) { G.saidFree = true; say(WORDS.free); }
  else if (info.kind === 'along' && G.k < info.count && !G.saidAlong) { G.saidAlong = true; say(WORDS.along); }
  if (info.kind === 'along' && G.k < info.count && !store.get('taught', false)) later(() => { if (G.page === info && G.k === 0 && !G.prog) { store.set('taught', true); traceHint(); } }, 1800);
  armHint();
}
// Drawing the strokes (the catcher follows her finger), or coloring and drawing (the pad).
function setMode() {
  const info = G.page, st = G.el.stage, pad = G.pad;
  if (!info) return;
  const tracing = info.kind === 'along' && G.k < info.count;
  pad.enabled = !tracing;
  G.catcher.hidden = !tracing;
  st.dataset.state = tracing ? 'trace' : 'color';
  st.dataset.k = G.k;
  if (info.kind === 'along') st.dataset.count = info.count;
  if (tracing) startStep();
  else G.cur = null;
  layout();
  pad.redrawLines();
}
// The draw-along drawn: its areas, from all its strokes, for the paint pot and the crayons to stay in.
function colorable() {
  const info = G.page;
  if (!info || info.kind !== 'along') return;
  let A = G.areaCache.get(info.id);
  if (!A) {
    A = pictureAreas(wallPage(info.s));
    G.areaCache.set(info.id, A);
  }
  G.A = A;
  G.pad.areas = A;
  const r1 = (v) => Math.round(v * 10) / 10, U = A.L / 100;
  G.el.stage.dataset.areas = JSON.stringify(A.mid.map((m, a) => [r1(m[0]), r1(m[1]), r1((A.size[a] / (A.L * A.L)) * 100), A.edge[a], ...A.box[a].map((v, i) => r1((v + (i > 1 ? 1 : 0)) / U))]));
  useLevel();
}
// A coloring page from a draw-along's strokes: the strokes are walls, each patch they close is an area, and the walls
// themselves go to the patch nearest.
function wallPage(s) {
  const L0 = 400, N = L0 * L0, U = L0 / 100, wall = new Uint8Array(N), R = (LW / 2) * U + 0.9;
  for (const st of s.steps) for (const [x, y] of st.f.pts) {
    const cx = x * U, cy = y * U;
    for (let yy = Math.max(0, Math.floor(cy - R)); yy <= Math.min(L0 - 1, Math.ceil(cy + R)); yy++) for (let xx = Math.max(0, Math.floor(cx - R)); xx <= Math.min(L0 - 1, Math.ceil(cx + R)); xx++) {
      if ((xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2 <= R * R) wall[yy * L0 + xx] = 1;
    }
  }
  const col = new Int8Array(N).fill(-1), queue = new Int32Array(N);
  let n = 0, head = 0, tail = 0;
  for (let s0 = 0; s0 < N; s0++) {   // each patch the walls close, a paint of its own (the queue keeps every patch's cells)
    if (wall[s0] || col[s0] >= 0) continue;
    const c = Math.min(126, n++);
    col[s0] = c;
    let h = tail;
    queue[tail++] = s0;
    while (h < tail) {
      const i = queue[h++], x = i % L0;
      for (const j of [x > 0 ? i - 1 : -1, x < L0 - 1 ? i + 1 : -1, i >= L0 ? i - L0 : -1, i < N - L0 ? i + L0 : -1]) if (j >= 0 && !wall[j] && col[j] < 0) { col[j] = c; queue[tail++] = j; }
    }
  }
  while (head < tail) {   // the walls, to the patch nearest
    const i = queue[head++], x = i % L0;
    for (const j of [x > 0 ? i - 1 : -1, x < L0 - 1 ? i + 1 : -1, i >= L0 ? i - L0 : -1, i < N - L0 ? i + L0 : -1]) if (j >= 0 && col[j] < 0) { col[j] = col[i]; queue[tail++] = j; }
  }
  for (let i = 0; i < N; i++) if (col[i] < 0) col[i] = 0;
  return gridPage(col, L0, Array.from({ length: Math.min(127, n) }, () => PAPER), [], s.id);
}
function leavePage() {
  if (G.view !== 'page') return;
  G.pad.cancel();
  G.drag = null;
  closePicker();
  disarmClear();
  saveNow();
  G.tok = null;
  G.A = null;
  G.pad.areas = null;
  if (G.lf) { G.lf.off(); G.lf = null; }
  G.pad.onLines = null;
  G.view = null;
  G.page = null;
  cancelAnimationFrame(G.revRaf);
  stopHint();
  G.done.hide();
}
function useLevel() {
  const lv = level(), pad = G.pad, info = G.page;
  if (!info) return;
  const along = info.kind === 'along';
  if (along) { pad.keepIn = G.A ? lv.keep : null; pad.tapFills = !!G.A && lv.tap; }
  pad.size = G.stampOn ? STAMP_SIZES[keptStampSize()] : along ? lv.size : FREE_SIZE;
  G.el.stage.dataset.level = lv.n;
}

/* ---------- the lines: her strokes so far, the next one dotted, and at the end everything else ---------- */
function strokePath(f, upto = f.pts.length, from = 0) {
  const p = new Path2D();
  for (let i = from; i < Math.min(upto, f.pts.length); i++) p[i > from ? 'lineTo' : 'moveTo'](f.pts[i][0], f.pts[i][1]);
  return p;
}
// A draw-along's lines on a context, the sheet S px across: her k strokes, the rest and the details faded in by a.
function alongLines(c, S, s, lv, k, a, card) {
  const mineL = mine(s, lv), w = card ? LW * 1.3 : LW;
  c.save();
  c.scale(S / 100, S / 100);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = LINE;
  c.lineWidth = w;
  for (let i = 0; i < Math.min(k, mineL.length); i++) c.stroke(strokePath(mineL[i].f));
  if (card && k < mineL.length) {   // a card: the next stroke, dotted, and the green dot where it starts
    const f = mineL[k].f;
    c.save();
    c.strokeStyle = '#8E9BB5';
    c.lineWidth = 2.6;
    c.setLineDash([0.01, 4.4]);
    c.stroke(strokePath(f));
    c.setLineDash([]);
    c.fillStyle = '#1FA35B';
    c.beginPath();
    c.arc(f.pts[0][0], f.pts[0][1], 3.6, 0, 2 * Math.PI);
    c.fill();
    c.restore();
  }
  if (a > 0) {
    c.globalAlpha = a;
    given(s, lv).forEach((st) => c.stroke(strokePath(st.f)));
    c.lineWidth = w * 0.7;
    s.lines.forEach((f) => c.stroke(strokePath(f)));
    c.fillStyle = LINE;
    s.dots.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill(); });
    c.fillStyle = 'rgba(255, 127, 182, .55)';
    s.pink.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill(); });
  }
  c.restore();
}
function sheetLines(c, S) {
  const info = G.page;
  if (!info || info.kind !== 'along') return;
  alongLines(c, S, info.s, info.lv, G.k, G.reveal, false);
  const cur = G.cur;
  if (!cur || G.k >= info.count) return;
  // the next stroke: dotted, with a green start dot and an arrow along it, and the part she has drawn
  c.save();
  c.scale(S / 100, S / 100);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = '#9AA8C0';
  c.lineWidth = 1.5;
  c.setLineDash([0.01, 3]);
  c.stroke(strokePath(cur.f, cur.f.pts.length, Math.floor(G.prog)));   // (what's still to draw)
  c.setLineDash([]);
  if (G.prog > 0) { c.strokeStyle = LINE; c.lineWidth = LW; c.stroke(strokePath(cur.f, Math.floor(G.prog) + 1)); }
  const f = cur.f, i0 = Math.floor(G.prog), [sx, sy] = f.pts[i0], ahead = f.pts[Math.min(f.pts.length - 1, i0 + Math.round(4 / STEP))];
  if (!(G.drag && G.drag.on)) {
    c.fillStyle = '#1FA35B';
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 0.7;
    c.beginPath();
    c.arc(sx, sy, 2.4, 0, 2 * Math.PI);
    c.fill();
    c.stroke();
    const a = Math.atan2(ahead[1] - sy, ahead[0] - sx), ax = sx + Math.cos(a) * 4.6, ay = sy + Math.sin(a) * 4.6;
    c.fillStyle = '#1FA35B';
    c.beginPath();
    c.moveTo(ax + Math.cos(a) * 1.8, ay + Math.sin(a) * 1.8);
    c.lineTo(ax + Math.cos(a + 2.4) * 1.6, ay + Math.sin(a + 2.4) * 1.6);
    c.lineTo(ax + Math.cos(a - 2.4) * 1.6, ay + Math.sin(a - 2.4) * 1.6);
    c.closePath();
    c.fill();
  }
  c.restore();
}

/* ---------- following her finger along the dotted stroke ---------- */
// The stroke to draw now, as she'll follow it: open ones from either end, closed ones from anywhere round them.
function startStep() {
  const info = G.page, st = mine(info.s, info.lv)[G.k];
  G.cur = st ? { st, f: st.f, base: st.f } : null;
  G.prog = 0;
  G.el.stage.dataset.step = JSON.stringify(st ? { pts: st.f.pts.filter((_, i) => i % 4 === 0 || i === st.f.pts.length - 1).map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]), closed: st.f.closed } : null);
}
const nearOf = () => level().near + 16 / ((G.at && G.at.S) / 100 || 7);   // in sheet units: the level's, and a little more on a small sheet
function reversed(f) { const pts = f.pts.slice().reverse(), len = pts.map((_, i) => f.total - f.len[f.pts.length - 1 - i]); return { pts, len, total: f.total, closed: f.closed }; }
function rotated(f, i0) {
  const n = f.pts.length - 1, pts = [], len = [];   // (the last point of a closed shape is its first)
  for (let k = 0; k <= n; k++) { pts.push(f.pts[(i0 + k) % n]); len.push(k ? len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) : 0); }
  return { pts, len, total: len[n], closed: true };
}
function traceDown(e) {
  if (G.drag && (!e.isPrimary || G.drag.id === e.pointerId)) return;
  G.drag = null;
  const cur = G.cur;
  if (!cur) return;
  const [x, y] = sheetPt(e), tol = nearOf() * 1.3, d = (p) => Math.hypot(p[0] - x, p[1] - y);
  stopHint();
  let at = -1;
  if (G.prog > 0) {   // where the line stopped, or back at its start (what's drawn stays)
    if (d(cur.f.pts[Math.floor(G.prog)]) <= tol) at = Math.floor(G.prog);
    else if (d(cur.f.pts[0]) <= tol) at = 0;
  } else if (cur.f.closed) {   // a closed shape: anywhere round it, either way round
    let best = -1, bd = tol;
    cur.base.pts.forEach((p, i) => { const q = d(p); if (q < bd) { bd = q; best = i; } });
    if (best >= 0) { const f = rotated(cur.base, best); cur.f = f; cur.alt = reversed(f); cur.altProg = 0; at = 0; }
  } else if (d(cur.base.pts[0]) <= tol) { cur.f = cur.base; at = 0; }
  else if (d(cur.base.pts[cur.base.pts.length - 1]) <= tol) { cur.f = reversed(cur.base); at = 0; }
  if (at < 0) { wrongStart(); return; }
  try { G.catcher.setPointerCapture(e.pointerId); } catch (err) { /* tracing works without it */ }
  G.drag = { id: e.pointerId, on: true, at, alt: 0, last: [x, y], ticks: 0 };
  G.pad.redrawLines();
}
function traceMove(e) {
  const dr = G.drag;
  if (!dr || dr.id !== e.pointerId || !G.cur) return;
  const [x, y] = sheetPt(e), n = Math.max(1, Math.ceil(Math.hypot(x - dr.last[0], y - dr.last[1]) / 1.5));
  // in small steps from where the finger was, so a quick swipe still follows the line
  for (let i = 1; i <= n && G.drag === dr && G.cur; i++) followTo(dr.last[0] + ((x - dr.last[0]) * i) / n, dr.last[1] + ((y - dr.last[1]) * i) / n);
  dr.last = [x, y];
  G.pad.redrawLines();
  armHint();
}
// The finger at x, y: the line runs on to the nearest point of the stroke a little way ahead, if the finger is near it.
function followTo(x, y) {
  const cur = G.cur, dr = G.drag, tol = nearOf();
  const step = (f, from) => {
    let best = -1, bd = tol;
    const lim = f.len[from] + 14;
    for (let j = from; j < f.pts.length && f.len[j] <= lim; j++) { const q = Math.hypot(f.pts[j][0] - x, f.pts[j][1] - y); if (q <= bd) { bd = q; best = j; } }
    return best;
  };
  const b = step(cur.f, dr.at);
  if (b >= 0) { dr.at = b; if (b > G.prog) G.prog = b; }
  if (cur.alt) {   // a closed shape not yet decided: either way round, whichever she goes first
    const b2 = step(cur.alt, dr.alt);
    if (b2 >= 0) { dr.alt = b2; if (b2 > cur.altProg) cur.altProg = b2; }
    if (cur.alt.len[cur.altProg] > 3 && cur.alt.len[cur.altProg] > cur.f.len[Math.floor(G.prog)] + 1) { cur.f = cur.alt; G.prog = cur.altProg; dr.at = dr.alt; }
    if (cur.f.len[Math.floor(G.prog)] > 3 || cur.alt.len[cur.altProg] > 3) cur.alt = null;
  }
  const len = cur.f.len[Math.floor(G.prog)], tick = Math.floor(len / 8);
  if (tick > dr.ticks) { dr.ticks = tick; sfx.meDraw(tick); }
  if (len >= cur.f.total - Math.max(1.6, cur.f.total * 0.04)) stepDone();
}
function traceUp(e) {
  if (!G.drag || e.pointerId !== G.drag.id) return;
  G.drag = null;
  if (G.page) G.pad.redrawLines();
}
function wrongStart() {
  sfx.oops();
  G.misses = (G.misses || 0) + 1;
  if (G.misses % 3 === 0) traceHint();
  armHint();
}
function stepDone() {
  const info = G.page, cur = G.cur, f = cur.f, [x, y] = f.pts[f.pts.length - 1], r = G.el.stage.getBoundingClientRect();
  G.drag = null;
  G.k++;
  G.prog = 0;
  rec().k = G.k;
  sfx.dot(G.k);
  sparkle(r.left + G.at.x + (x * G.at.S) / 100, r.top + G.at.y + (y * G.at.S) / 100, SPARKS, 5, 30);
  if (G.k >= info.count) {
    // drawn: the rest appears, and it's hers to color. The sticker is in her book now; it pops up when she says she's done.
    rec().won = true;
    saveRecords();
    G.done.won();
    G.wonNow = true;
    G.cur = null;
    colorable();
    reveal();
  } else {
    saveRecords();
    startStep();
    G.el.stage.dataset.k = G.k;
  }
  G.pad.redrawLines();
  armHint();
}
function reveal() {
  const page = G.page, t0 = performance.now(), info = page;
  sfx.magic();
  G.el.stage.dataset.state = 'reveal';
  G.catcher.hidden = true;
  const step = (now) => {
    if (G.page !== page) return;
    G.reveal = REDUCED ? 1 : Math.min(1, (now - t0) / 900);
    G.pad.redrawLines();
    if (G.reveal < 1) { G.revRaf = requestAnimationFrame(step); return; }
    const r = G.el.stage.getBoundingClientRect();
    sparkle(r.left + G.at.x + G.at.S / 2, r.top + G.at.y + G.at.S / 2, SPARKS, 12, G.at.S * 0.35);
    say(info.s.the, { then: () => { if (G.page === page) say(WORDS.nowColor); } });
    setMode();
    measure();
  };
  G.revRaf = requestAnimationFrame(step);
}

/* ---------- the catcher: her finger on the sheet while she draws the strokes ---------- */
const sheetPt = (e) => { const r = G.el.stage.getBoundingClientRect(); return [((e.clientX - r.left - G.at.x) / G.at.S) * 100, ((e.clientY - r.top - G.at.y) / G.at.S) * 100]; };

/* ---------- stamps: the stamp button, and the drawer of stamps that opens from it ---------- */
const stampColor = () => `stamp:${G.stamp}:${G.stamp.startsWith('s/') ? '' : G.box.color}`;
function pickTool(tool) {
  G.stampOn = false;
  G.stampBtn.setAttribute('aria-checked', 'false');
  G.box.set(tool, G.box.color);
  G.pad.tool = tool;
  G.pad.color = G.box.color;
  store.set('tool', tool);
  useLevel();
}
function stampOn() {
  G.stampOn = true;
  G.box.set('stamp', G.box.color);   // (no pencil is chosen)
  G.stampBtn.setAttribute('aria-checked', 'true');
  G.pad.tool = 'me-stamp';
  G.pad.color = stampColor();
  useLevel();
  drawStampBtn();
}
function drawStampBtn() {
  const cv = G.stampBtn.querySelector('canvas'), S = 40, c = fitCanvas(cv, S, S);
  c.clearRect(0, 0, S, S);
  const spec = parseStamp(stampColor());
  if (spec) drawStamp(c, spec, S / 2, S / 2, S * 0.86);
}
function openPicker() {
  if (!G.at) return;
  G.picker.hidden = false;
  renderPicker();
  const S = G.at.S;
  G.picker.style.translate = `${G.at.x}px ${G.at.y}px`;
  G.picker.style.width = G.picker.style.height = S + 'px';
  G.el.stage.dataset.picker = '1';
}
function closePicker() { if (G && !G.picker.hidden) { G.picker.hidden = true; G.el.stage.dataset.picker = '0'; } }
function renderPicker() {
  const sizeRow = G.picker.querySelector('.me-sizes'), grid = G.picker.querySelector('.me-stamps'), sz = keptStampSize();
  sizeRow.querySelectorAll('.me-size').forEach((b, i) => b.setAttribute('aria-checked', i === sz ? 'true' : 'false'));
  grid.querySelectorAll('.me-stamp').forEach((b) => {
    b.setAttribute('aria-checked', b.dataset.stamp === G.stamp ? 'true' : 'false');
    if (!b.dataset.stamp.startsWith('s/')) { const c = fitCanvas(b.querySelector('canvas'), 44, 44); c.clearRect(0, 0, 44, 44); drawShape(c, b.dataset.stamp, G.box.color, 22, 22, 40); }
  });
}
function buildPicker() {
  const P = G.picker;
  P.innerHTML = `<div class="me-pick-top"><div class="me-sizes" role="radiogroup"></div><button class="btn icon me-pick-close" type="button">${ICON.close}</button></div><div class="me-stamps" role="radiogroup"></div>`;
  const sizes = P.querySelector('.me-sizes'), grid = P.querySelector('.me-stamps');
  STAMP_SIZES.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'me-size';
    b.setAttribute('role', 'radio');
    b.innerHTML = `<i style="width:${12 + i * 11}px;height:${12 + i * 11}px"></i>`;
    b.addEventListener('click', () => { store.set('stampSize', i); renderPicker(); useLevel(); sfx.pick(i); });
    sizes.append(b);
  });
  const add = (id, draw) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'me-stamp';
    b.dataset.stamp = id;
    b.setAttribute('role', 'radio');
    b.innerHTML = '<canvas></canvas>';
    b.addEventListener('click', () => { G.stamp = id; store.set('stamp', id); stampOn(); closePicker(); sfx.pick(3); });
    grid.append(b);
    if (draw) draw(b.querySelector('canvas'));
  };
  SHAPES.forEach((k) => add(k));
  ART_DATA.stickers.forEach((a) => add('s/' + a.id, (cv) => { const c = fitCanvas(cv, 44, 44), im = stickerStamp(a.id); if (im) { const f = 42 / Math.max(im.width, im.height); c.drawImage(im, 22 - (im.width * f) / 2, 22 - (im.height * f) / 2, im.width * f, im.height * f); } }));
  P.querySelector('.me-pick-close').addEventListener('click', closePicker);
  pickerWords();
}
function pickerWords() {
  if (!G.picker.firstChild) return;
  G.picker.setAttribute('aria-label', tr(WORDS.stamps));
  G.picker.querySelector('.me-pick-close').setAttribute('aria-label', tr(WORDS.close));
  G.picker.querySelectorAll('.me-size').forEach((b, i) => b.setAttribute('aria-label', tr(WORDS.sizes[i])));
  G.picker.querySelectorAll('.me-stamp').forEach((b) => {
    const id = b.dataset.stamp, a = id.startsWith('s/') && STICKS.get(id.slice(2));
    b.setAttribute('aria-label', a ? ptOr('stickers', a.id, a.name) : tr(WORDS.shape[id]));
  });
}

/* ---------- keeping her drawing ---------- */
function saveSoon() { clearTimeout(G.saveTimer); G.saveTimer = setTimeout(saveNow, 1200); }
function saveNow() {
  clearTimeout(G.saveTimer);
  const info = G.page;
  if (!info || !G.unsaved || !G.pad.ready) return;
  if (G.pad.drawing) { saveSoon(); return; }
  G.unsaved = false;
  const cov = G.pad.coverage(), list = drawings();
  if (cov.all < 0.002) {
    forgetDrawing(GAME, info.key);
    if (info.kind === 'free') { const i = list.findIndex((d) => d.id === info.id); if (i >= 0) { list.splice(i, 1); saveDrawings(); } }
    G.el.stage.dataset.saved = '1';
    return;
  }
  G.el.stage.dataset.saved = keepDrawing(GAME, info.key, G.pad) ? '1' : '0';
  if (info.kind === 'free') {   // in the gallery, newest first; the oldest goes once there are too many
    const i = list.findIndex((d) => d.id === info.id);
    if (i < 0) list.unshift({ id: info.id, at: Date.now() });
    while (list.length > MAX_DRAWINGS) { const old = list.pop(); forgetDrawing(GAME, 'draw:' + old.id); delete records()['draw:' + old.id]; saveRecords(); }
    saveDrawings();
  }
}
function measure() {
  const info = G.page, st = G.el.stage;
  if (!info || !G.pad.ready) return;
  const cov = G.pad.coverage(), A = G.A;
  if (A && cov.areas) {
    let fg = 0, on = 0;
    A.size.forEach((sz, a) => { if (A.edge[a] < 2) { fg += sz; on += sz * cov.areas[a]; } });
    G.share = Math.max(fg ? on / fg : 0, cov.all);
  } else G.share = cov.all;
  st.dataset.colored = Math.round(cov.all * 100);
  st.dataset.share = Math.round(G.share * 100);
  st.dataset.strokes = G.pad.strokes;
  G.undoBtn.disabled = !G.pad.canUndo;
  const can = G.done.el.hidden && st.dataset.state === 'color' && (info.kind === 'along' ? G.k >= info.count : G.share >= REAL);
  if (can && G.fin.hidden && !REDUCED) G.fin.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  G.fin.hidden = !can;
  st.dataset.finishable = can ? '1' : '0';
}
function changed() {
  G.unsaved = true;
  if (!G.done.el.hidden) {
    G.done.hide();
    const r = rec();
    if (r.fin) { r.more = true; saveRecords(); }
  }
  if (G.el.stage.dataset.state === 'done') G.el.stage.dataset.state = 'color';
  measure();
  saveSoon();
  armHint();
}
const doneWords = () => (G.page && G.page.kind === 'along' ? G.page.s.the : WORDS.done);
function finish() {
  const info = G.page;
  if (!info || !G.done.el.hidden || G.fin.hidden) return;
  G.pad.cancel();
  saveNow();
  const r = rec(), first = !r.fin;
  r.fin = true;
  r.more = false;
  saveRecords();
  G.fin.hidden = true;
  G.el.stage.dataset.state = 'done';
  G.el.stage.dataset.finishable = '0';
  sfx.fanfare();
  confetti(PALETTE.slice(0, 9).map((x) => x.c));
  // a draw-along's sticker was earned when it was drawn: it pops up now (or was given on another day)
  if (info.kind === 'along') { if (G.wonNow) G.done.show(doneWords()); else G.done.show(doneWords(), true, !r.won && first); }
  else G.done.show(doneWords(), true, first);
  G.wonNow = false;
  r.won = true;
  saveRecords();
  say(WORDS.done);
  stopHint();
}
function keepDrawingOn() {
  G.done.hide();
  G.el.stage.dataset.state = 'color';
  if (G.page) { const r = rec(); if (r.fin) { r.more = true; saveRecords(); } }
  measure();
}

/* ---------- starting again: tap twice ---------- */
function disarmClear() {
  clearTimeout(G.armTimer);
  G.armTimer = 0;
  G.clear.classList.remove('armed');
  G.clear.querySelector('.lbl').textContent = t('startOver');
}
function tapClear() {
  const info = G.page;
  if (!info || !G.pad.ready) return;
  if (G.armTimer) {
    disarmClear();
    G.pad.clear();
    forgetDrawing(GAME, info.key);
    const R = records();
    const won = R[info.key] && R[info.key].won;
    delete R[info.key];
    if (won && info.kind === 'along') R[info.key] = { won: true };   // (its sticker was had: drawing it again earns none)
    saveRecords();
    G.unsaved = true;
    G.done.hide();
    if (info.kind === 'along') { G.k = 0; G.reveal = 0; G.A = null; G.pad.areas = null; delete G.el.stage.dataset.areas; useLevel(); }
    sfx.clear();
    setMode();
    G.pad.redrawLines();
    measure();
    saveNow();
    return;
  }
  if (!G.pad.strokes && G.share === 0 && !G.k) return;
  G.clear.classList.add('armed');
  G.clear.querySelector('.lbl').textContent = t('tapAgainClear');
  G.armTimer = setTimeout(disarmClear, 3000);
}

/* ---------- showing her how, and hints ---------- */
function later(f, ms) { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; }
function stopHint() { clearTimeout(G.hint); G.hint = 0; hideHand(); }
const scr = (x, y) => { const r = G.el.stage.getBoundingClientRect(); return [r.left + G.at.x + (x * G.at.S) / 100, r.top + G.at.y + (y * G.at.S) / 100]; };
// A hand draws along the next stroke, from its start.
function traceHint() {
  const cur = G.cur;
  if (!cur || !G.at) return;
  const f = cur.base, pts = [];
  for (let i = 0; i < f.pts.length; i += Math.max(1, Math.floor(f.pts.length / 8))) pts.push(scr(...f.pts[i]));
  pts.push(scr(...f.pts[f.pts.length - 1]));
  showHand({ drag: pts, size: 64 });
}
function armHint() {
  clearTimeout(G.hint);
  G.hint = setTimeout(() => {
    if (!G.shown || G.pad.drawing || G.drag) return;
    const st = G.el.stage, info = G.page;
    if (G.view === 'home' && !G.hinted.has('home') && !drawings().length) {
      G.hinted.add('home');
      const nw = G.mineGrid.querySelector('.me-new');
      if (nw && nw.getBoundingClientRect().top < innerHeight) showHand({ tap: nw });
    } else if (G.view === 'page' && info && G.at) {
      if (st.dataset.state === 'trace' && !G.hinted.has('trace' + info.key + G.k)) { G.hinted.add('trace' + info.key + G.k); traceHint(); }
      else if (st.dataset.state === 'color' && info.kind === 'free' && G.share === 0 && !G.hinted.has('free' + info.key)) {
        G.hinted.add('free' + info.key);
        showHand({ drag: [[30, 40], [48, 30], [62, 44], [44, 58], [30, 48]].map(([x, y]) => scr(x, y)), size: 64 });
      } else if (st.dataset.state === 'color' && !G.fin.hidden && !G.hinted.has('fin' + info.key)) { G.hinted.add('fin' + info.key); showHand({ tap: G.fin }); }
    }
  }, info0() && info0().kind === 'along' && G.el.stage.dataset.state === 'trace' ? 9000 : 12000);
}
const info0 = () => G && G.page;

/* ---------- the way back: to the easel from a page, to the games from the easel ---------- */
function backTo(where) {
  const a = G.back, lbl = a.querySelector('.lbl');
  if (where === 'easel') {
    a.setAttribute('href', '#' + GAME);
    delete a.dataset.tAria;
    delete lbl.dataset.t;
    a.setAttribute('aria-label', tr(WORDS.allDrawings));
    lbl.textContent = tr(WORDS.easel);
  } else {
    a.setAttribute('href', '#');
    a.dataset.tAria = 'allGames';
    lbl.dataset.t = 'games';
    a.setAttribute('aria-label', t('allGames'));
    lbl.textContent = t('games');
  }
}

/* ---------- laying out: the page and the pencil case beside it, or under it when the iPad is upright ---------- */
function layout() {
  if (!G || !G.shown) return;
  const st = G.el.stage, sw = st.clientWidth, sh = st.clientHeight;
  if (!sw || !sh || G.view !== 'page') return;
  const side = sw > sh * 1.08, cs = G.case, gap = 8, pad = 10;
  cs.classList.toggle('side', side);
  cs.classList.toggle('below', !side);
  let B = 56;
  if (side) B = Math.max(40, Math.min(56, Math.floor((sh - 32 - 6 * gap - 14) / 6), Math.floor((sw * 0.42 - 5 * gap - 16) / 6)));
  else B = Math.max(36, Math.min(56, Math.floor((sw - 16 - 9 * gap - 28) / 10)));
  cs.style.setProperty('--pc-s', B + 'px');
  cs.style.setProperty('--pc-gap', gap + 'px');
  const cw = cs.offsetWidth, ch = cs.offsetHeight;
  let S, x, y, kx, ky;
  if (side) {
    S = Math.floor(Math.min(sh - 16 - 2 * pad, sw - cw - 40 - 2 * pad));
    const total = S + 2 * pad + 28 + cw;
    x = Math.max(8, (sw - total) / 2);
    y = (sh - S - 2 * pad) / 2;
    kx = x + S + 2 * pad + 28;
    ky = (sh - ch) / 2;
  } else {
    S = Math.floor(Math.min(sw - 16 - 2 * pad, sh - ch - 28 - 2 * pad));
    const total = S + 2 * pad + 18 + ch;
    y = Math.max(6, (sh - total) / 2);
    x = (sw - S - 2 * pad) / 2;
    kx = (sw - cw) / 2;
    ky = y + S + 2 * pad + 18;
  }
  S = Math.max(120, S);
  G.frame.style.translate = `${x}px ${y}px`;
  G.frame.style.width = G.frame.style.height = S + 2 * pad + 'px';
  cs.style.translate = `${Math.round(kx)}px ${Math.round(ky)}px`;
  G.at = { x: x + pad, y: y + pad, S };
  if (!G.pad.el.hidden) G.pad.place(x + pad, y + pad, S);
  G.catcher.style.translate = `${x + pad}px ${y + pad}px`;
  G.catcher.style.width = G.catcher.style.height = S + 'px';
  if (!G.picker.hidden) openPicker();
}

/* ---------- words, in her language ---------- */
function words() {
  if (!G) return;
  G.undoBtn.setAttribute('aria-label', tr(WORDS.undo));
  G.fin.setAttribute('aria-label', tr(WORDS.finished));
  G.pad.el.setAttribute('aria-label', tr(WORDS.page));
  G.catcher.setAttribute('aria-label', tr(WORDS.page));
  G.stampBtn.setAttribute('aria-label', tr(WORDS.stamps));
  G.home.querySelector('.me-h-mine span').textContent = tr(WORDS.mine);
  G.home.querySelector('.me-h-along span').textContent = tr(WORDS.withMe);
  if (G.view === 'page') backTo('easel');
  if (!G.armTimer) G.clear.querySelector('.lbl').textContent = t('startOver');
  pickerWords();
  renderBar();
}
function renderBar() {
  rankedSizes(G.sizes, LEVELS, level().n, (x) => LEVEL_ICON[LEVELS.indexOf(x)], (x) => tr(WORDS.level[LEVELS.indexOf(x)]), (n) => {
    store.set('level', n);
    renderBar();
    if (G.view === 'home') renderHome();
    else if (G.view === 'page' && G.page) {
      if (G.page.kind === 'along') openPage(G.page.id);   // a draw-along has its own strokes at each level
      else useLevel();
    }
  });
}

/* ---------- the sounds ---------- */
const SCRATCH = {
  crayon: { f: 1500, q: 0.7, vol: 0.05, dur: 0.1 }, rainbow: { f: 1500, q: 0.7, vol: 0.05, dur: 0.1 },
  pencil: { f: 3600, q: 1.1, vol: 0.035, dur: 0.08 }, marker: { f: 2400, q: 2.2, vol: 0.025, dur: 0.09 },
  brush: { f: 700, q: 0.5, vol: 0.04, dur: 0.16 }, glitter: { f: 5200, q: 1.5, vol: 0.03, dur: 0.07 }, eraser: { f: 1100, q: 0.6, vol: 0.05, dur: 0.12 },
};

const P = '#game-magic-easel';
addGame({
  id: 'magic-easel',
  name: { en: 'Magic Easel', pt: 'Cavalete Mágico' },
  tile: { color: '#FFF0D9', art: TILE },
  css: `
    ${P} .me-home { position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; padding: 6px 4px 24px; }
    ${P} .me-h { display: flex; align-items: center; gap: 8px; max-width: 1080px; margin: 6px auto 10px; font: 800 18px var(--font-display); color: var(--ink); }
    ${P} .me-h svg { width: 36px; height: 36px; flex: none; }
    ${P} .me-h-along { margin-top: 22px; }
    ${P} .me-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 16px; max-width: 1080px; margin-inline: auto; }
    ${P} .me-card { position: relative; appearance: none; border: 0; padding: 8px; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); cursor: pointer;
      touch-action: manipulation; transition: scale .12s ease; aspect-ratio: 1; }
    ${P} .me-card:active { scale: .94; }
    ${P} .me-card canvas { display: block; width: 100%; height: 100%; border-radius: 10px; }
    ${P} .me-card.me-new { background: repeating-linear-gradient(0deg, transparent 0 22px, rgba(91, 196, 241, .25) 22px 24px), var(--paper); }
    ${P} .me-card.me-new svg { width: 70%; height: 70%; }
    ${P} .me-star { position: absolute; right: -6px; top: -8px; width: 40px; height: 40px; color: var(--sun); filter: drop-shadow(0 2px 0 rgba(30, 41, 68, .35)); }
    ${P} .me-star svg { width: 100%; height: 100%; stroke: #2A3350; stroke-width: 1.4; }
    ${P} .me-frame { position: absolute; left: 0; top: 0; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); pointer-events: none; }
    ${P} .cpad { border-radius: 4px; overflow: hidden; }
    ${P} .me-catch { position: absolute; left: 0; top: 0; touch-action: none; cursor: crosshair; -webkit-user-select: none; user-select: none; }
    ${P} .me-case { position: absolute; left: 0; top: 0; display: grid; gap: 14px; align-items: center; justify-items: center; }
    ${P} .me-case.below { grid-template-columns: auto auto auto; grid-template-areas: "undo tools fin" "stamp colors ."; column-gap: 14px; }
    ${P} .me-case.below .pc-tools, ${P} .me-case.below .pc-colors { --pc-cols: 8; }
    ${P} .me-case.side { grid-template-columns: auto auto; grid-template-areas: "tools colors" "stamp fin" "undo fin"; column-gap: 22px; row-gap: 10px; }
    ${P} .me-case.side .pc-tools { --pc-cols: 2; }
    ${P} .me-case.side .pc-colors { --pc-cols: 4; }
    ${P} .pc-tools { grid-area: tools; }
    ${P} .pc-colors { grid-area: colors; }
    ${P} .me-undo { grid-area: undo; width: var(--pc-s, 56px); height: var(--pc-s, 56px); border-radius: 50%; padding: 0; }
    ${P} .me-undo svg { width: 58%; height: 58%; }
    ${P} .me-stampbtn { grid-area: stamp; position: relative; appearance: none; border: 0; padding: 0; width: var(--pc-s, 56px); height: var(--pc-s, 56px); border-radius: 16px;
      background: var(--paper); box-shadow: var(--shadow); cursor: pointer; touch-action: manipulation; display: grid; place-items: center; transition: scale .12s ease; }
    ${P} .me-stampbtn[hidden] { display: none; }
    ${P} .me-stampbtn:active { scale: .9; }
    ${P} .me-stampbtn svg { position: absolute; width: 60%; height: 60%; left: 2%; bottom: 2%; --pc: var(--pcol); }
    ${P} .me-stampbtn canvas { position: absolute; right: 4%; top: 4%; width: 54% !important; height: 54% !important; }
    ${P} .me-stampbtn[aria-checked="true"] { background: var(--sun); box-shadow: 0 0 0 3px var(--ink), var(--shadow); }
    ${P} .me-stampbtn .pc-tint { fill: var(--pcol, #E8383D); }
    ${P} .me-fin-slot { grid-area: fin; width: calc(var(--pc-s, 56px) * 1.25); height: calc(var(--pc-s, 56px) * 1.25); display: grid; place-items: center; }
    ${P} .me-fin { appearance: none; border: 0; padding: 0; width: 100%; height: 100%; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
      background: var(--sun); box-shadow: var(--gloss), 0 0 0 3px var(--ink), var(--shadow); touch-action: manipulation; transition: scale .12s ease; }
    ${P} .me-fin:active { scale: .9; }
    ${P} .me-fin svg { width: 76%; height: 76%; }
    ${P} .me-picker { position: absolute; left: 0; top: 0; z-index: 3; display: flex; flex-direction: column; border-radius: 18px; background: var(--card); box-shadow: var(--shadow), 0 0 0 3px var(--ink); overflow: hidden; }
    ${P} .me-pick-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 10px 6px 14px; }
    ${P} .me-sizes { display: flex; gap: 10px; }
    ${P} .me-size { appearance: none; border: 0; width: 60px; height: 60px; border-radius: 50%; background: var(--paper); box-shadow: var(--shadow); display: grid; place-items: center; cursor: pointer; touch-action: manipulation; }
    ${P} .me-size i { display: block; border-radius: 50%; background: #2A3350; }
    ${P} .me-size[aria-checked="true"] { background: var(--sun); box-shadow: 0 0 0 3px var(--ink); }
    ${P} .me-pick-close { width: 56px; height: 56px; }
    ${P} .me-stamps { flex: 1; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 10px; padding: 8px 12px 16px; align-content: start; }
    ${P} .me-stamp { appearance: none; border: 0; padding: 0; height: 64px; border-radius: 16px; background: var(--paper); box-shadow: var(--shadow); display: grid; place-items: center; cursor: pointer; touch-action: manipulation; }
    ${P} .me-stamp[aria-checked="true"] { background: var(--sun); box-shadow: 0 0 0 3px var(--ink); }
    ${P} .me-stamp canvas { width: 44px; height: 44px; }
    ${P} .me-clear .lbl { display: none; }
    ${P} .me-clear.armed .lbl { display: inline; }
    ${P} .me-clear.armed { padding: 0 12px; width: auto; }
    @media (max-width: 600px) { ${P} .bar-title h2 { visibility: hidden; } ${P} .game-tools .size { padding: 6px; } ${P} .game-tools .size span { display: none; } }
  `,
  sounds: {
    meScratch: (m, t0, tool, v) => { const s = SCRATCH[tool]; if (s) hiss(m, t0, { f: s.f * (0.9 + Math.random() * 0.2), q: s.q, vol: s.vol * (0.5 + 0.5 * v), dur: s.dur, rise: 0.02 }); },
    meFill: (m, t0) => { bubble(m, t0, 300, 0.1); hiss(m, t0 + 0.02, { f: 600, to: 1400, q: 0.8, vol: 0.05, dur: 0.3, rise: 0.05, echo: 0.2 }); },
    // a pen along the dotted line: a soft tick, a step higher as it goes
    meDraw: (m, t0, i) => { mallet(m, t0, penta(i % 8), 0.05, 0.25); },
    // a stamp pressed onto the page
    meStamp: (m, t0) => { bubble(m, t0, 220, 0.09); hiss(m, t0, { f: 900, q: 0.8, vol: 0.03, dur: 0.06 }); },
  },
  build(el) {
    G = {
      el, shown: false, view: null, page: null, tok: null, A: null, lf: null, k: 0, prog: 0, cur: null, reveal: 0, wonNow: false, list: null, recs: null,
      share: 0, unsaved: false, timers: new Set(), hint: 0, hinted: new Set(), armTimer: 0, saveTimer: 0, saidHello: false, saidFree: false, saidAlong: false,
      lastSound: 0, drag: null, at: null, revRaf: 0, areaCache: new Map(), stampOn: false, stamp: keptStamp(), misses: 0,
    };
    G.back = el.bar.querySelector('a.has-lbl');
    el.stage.innerHTML = `<div class="me-home" hidden><h3 class="me-h me-h-mine">${MINE_ICON}<span></span></h3><div class="me-grid me-mine"></div>
        <h3 class="me-h me-h-along">${ALONG_ICON}<span></span></h3><div class="me-grid me-alongs"></div></div>
      <div class="me-frame" hidden></div><div class="me-catch" hidden></div>
      <div class="me-case" hidden><button class="btn me-undo" type="button">${UNDO_ICON}</button>
        <button class="me-stampbtn" type="button" role="radio" aria-checked="false">${STAMP_ICON}<canvas></canvas></button>
        <div class="me-fin-slot"><button class="me-fin" type="button" hidden>${DONE_ICON}</button></div></div>
      <div class="me-picker" role="dialog" hidden></div><p class="loading" hidden></p>`;
    const $s = (q) => el.stage.querySelector(q);
    G.home = $s('.me-home');
    G.mineGrid = $s('.me-mine');
    G.alongGrid = $s('.me-alongs');
    G.frame = $s('.me-frame');
    G.catcher = $s('.me-catch');
    G.case = $s('.me-case');
    G.undoBtn = $s('.me-undo');
    G.stampBtn = $s('.me-stampbtn');
    G.fin = $s('.me-fin');
    G.picker = $s('.me-picker');
    G.loading = $s('.loading');
    const pad = G.pad = colorPad();
    pad.el.hidden = true;
    el.stage.insertBefore(pad.el, G.catcher);
    G.box = pencilCase({
      tools: TOOLS, tool: keptTool(), color: keptColor(),
      pick({ tool, color, by }) {
        store.set('color', color);
        G.stampBtn.style.setProperty('--pcol', color);
        if (by === 'color') { const nm = paletteName(color); if (nm) say(nm); }
        if (by === 'color' && G.stampOn) { pad.color = stampColor(); drawStampBtn(); if (!G.picker.hidden) renderPicker(); return; }
        closePicker();
        pickTool(tool);
      },
    });
    pad.tool = G.box.tool;
    pad.color = G.box.color;
    G.stampBtn.style.setProperty('--pcol', G.box.color);
    G.case.prepend(G.box.tools, G.box.colors);
    pad.onStart = () => { stopHint(); disarmClear(); closePicker(); };
    pad.onStroke = (o) => {
      if (o.fill) sfx.meFill();
      if (o.tool === 'me-stamp') sfx.meStamp();
      changed();
    };
    pad.el.addEventListener('pointermove', (e) => {
      if (!pad.drawing || e.timeStamp - G.lastSound < 85 || G.stampOn) return;
      G.lastSound = e.timeStamp;
      sfx.meScratch(pad.tool, Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 14));
    });
    G.catcher.addEventListener('pointerdown', (e) => { if (G.page && G.at && !(e.pointerType === 'mouse' && e.button !== 0)) { e.preventDefault(); traceDown(e); } });
    G.catcher.addEventListener('pointermove', traceMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => G.catcher.addEventListener(type, traceUp));
    G.undoBtn.addEventListener('click', () => { if (G.pad.undo()) { sfx.swish(); changed(); } });
    G.fin.addEventListener('click', finish);
    G.stampBtn.addEventListener('click', () => {
      if (G.stampOn && !G.picker.hidden) { closePicker(); return; }
      stampOn();
      openPicker();
    });
    buildPicker();
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes me-levels';
    G.sizes.setAttribute('role', 'radiogroup');
    G.clear = document.createElement('button');
    G.clear.type = 'button';
    G.clear.className = 'btn has-lbl me-clear';
    G.clear.innerHTML = `${ICON.reset}<span class="lbl"></span>`;
    G.clear.dataset.tAria = 'startOver';
    G.clear.hidden = true;
    G.clear.addEventListener('click', tapClear);
    el.tools.append(G.sizes, G.clear);
    G.done = donePanel(el.tray, [
      { label: WORDS.more, icon: 'arrow', primary: true, onClick: () => go(GAME) },
      { label: WORDS.keep, onClick: keepDrawingOn },
    ]);
    drawStampBtn();
    words();
    onLang(words);
  },
  show(arg) {
    G.shown = true;
    renderBar();
    if (arg && pageInfo(arg, level().n)) openPage(arg);
    else if (G.view !== 'home') showHome();
    else { renderHome(); layout(); }
  },
  hide() {
    if (!G) return;
    leavePage();
    G.shown = false;
    G.view = null;
    G.timers.forEach((id) => clearTimeout(id));
    G.timers.clear();
    stopHint();
    clearTimeout(G.saveTimer);
    G.pad.free();
    G.pad.el.hidden = true;
    G.areaCache.clear();
    G.home.querySelectorAll('canvas').forEach((cv) => { cv.width = cv.height = 0; });
    backTo('home');
  },
  layout,
  away() { if (G.view === 'page') { G.drag = null; G.pad.cancel(); saveNow(); } },
  back() {
    if (G.view === 'page' && G.page && G.pad.ready && G.pad.lost()) {
      const info = G.page, tok = G.tok;
      G.pad.enabled = false;
      loadDrawing(keptDrawing(GAME, info.key)).then((img) => {
        if (G.tok !== tok || G.page !== info) return;
        G.pad.load(img);
        G.pad.redrawLines();
        setMode();
        measure();
      });
    }
  },
});
