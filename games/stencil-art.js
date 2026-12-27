// games/stencil-art.js: Stencil Art. A stencil, a plastic card with a shape cut out, lies on the paper; she colors over
// it with a spray can, a sponge, chalk, a crayon or a felt-tip, and the color lands on the card and, through the cut-out,
// on the paper. She lifts it, and there is the shape, crisp, whatever her hand did. Then another stencil, another color,
// overlapping, to build a picture. At 4 each stencil is put down for her; at 5 she moves, turns and sizes it; at 6+ she
// copies a picture card, a stencil at a time in the right place and color, with a gentle check as each one lifts. Her
// pictures are kept, and finishing one (a few stencils, or the card matched) earns a sticker.
const store = gameStore('stencil-art');
let G = null;   // the game while it's open: its elements, the pad, the stencil down

/* ---------- the tools of her own: a spray can, a sponge and chalk ---------- */
// Tiles of texture, 256 x 256, made once: spray dots (three densities, for the mist, the middle and the heart of the
// spray), a sponge's pores, and chalk's dusty grain. Each is see-through where the paper shows.
const TN = 256;
let tiles = null;
function makeTiles() {
  if (tiles) return tiles;
  const R = rng(7331);
  const canvas = () => { const cv = document.createElement('canvas'); cv.width = cv.height = TN; return cv; };
  // a dot, and its copies across the tile's edges, so the tile repeats without a seam
  const wrapDot = (c, x, y, r) => {
    for (const dx of [-TN, 0, TN]) for (const dy of [-TN, 0, TN]) {
      const X = x + dx, Y = y + dy;
      if (X + r < 0 || Y + r < 0 || X - r > TN || Y - r > TN) continue;
      c.moveTo(X + r, Y);
      c.arc(X, Y, r, 0, 2 * Math.PI);
    }
  };
  const dots = (n, big) => {
    const cv = canvas(), c = cv.getContext('2d');
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      c.fillStyle = pass ? 'rgba(0,0,0,.7)' : '#000';
      for (let i = 0; i < n / 2; i++) wrapDot(c, R() * TN, R() * TN, 0.55 + big * R() ** 2.2);
      c.fill();
    }
    return cv;
  };
  // value noise in 0..1, smooth, repeating over the tile: cells across
  const noise = (cells) => {
    const lat = Float32Array.from({ length: cells * cells }, () => R()), out = new Float32Array(TN * TN), s = TN / cells;
    for (let y = 0; y < TN; y++) {
      const fy = y / s, yi = Math.floor(fy), ty = fy - yi, sy = ty * ty * (3 - 2 * ty), ya = (yi % cells) * cells, yb = ((yi + 1) % cells) * cells;
      for (let x = 0; x < TN; x++) {
        const fx = x / s, xi = Math.floor(fx), tx = fx - xi, sx = tx * tx * (3 - 2 * tx), xa = xi % cells, xb = (xi + 1) % cells;
        const a = lat[ya + xa], b = lat[ya + xb], cc = lat[yb + xa], d = lat[yb + xb];
        out[y * TN + x] = a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy;
      }
    }
    return out;
  };
  const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const fromAlpha = (f) => {
    const cv = canvas(), c = cv.getContext('2d'), img = c.createImageData(TN, TN);
    for (let i = 0; i < TN * TN; i++) img.data[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, f(i))));
    c.putImageData(img, 0, 0);
    return cv;
  };
  // the sponge: a solid with pores punched through it, some big, most small, and a mottle over it
  const sponge = (() => {
    const mottle = noise(16), fine = noise(64);
    const cv = fromAlpha((i) => 0.62 + 0.38 * ss(0.25, 0.75, mottle[i] * 0.6 + fine[i] * 0.4)), c = cv.getContext('2d');
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    for (let i = 0; i < 1500; i++) wrapDot(c, R() * TN, R() * TN, 0.8 + 4.2 * R() ** 2.6);
    c.fill();
    return cv;
  })();
  // chalk: the paper's tooth, coarse and fine, catching the chalk on its tops
  const chalk = [0, 1].map(() => {
    const a = noise(32), b = noise(64), d = noise(128);
    return fromAlpha((i) => ss(0.4, 0.58, a[i] * 0.4 + b[i] * 0.35 + d[i] * 0.25));
  });
  tiles = { spray: [dots(1100, 1.5), dots(2600, 1.7), dots(6200, 1.9)], sponge, chalk };
  return tiles;
}
// A tile as a fill for context c, moved by off: one pattern per context and tile, made once.
const PATS = new WeakMap();
function tilePattern(c, tile, off, turn = 0) {
  let m = PATS.get(c);
  if (!m) PATS.set(c, (m = new Map()));
  let p = m.get(tile);
  if (!p) { p = c.createPattern(tile, 'repeat'); m.set(tile, p); }
  try {
    const cs = Math.cos(turn), sn = Math.sin(turn);
    p.setTransform(new DOMMatrix([cs, sn, -sn, cs, off[0], off[1]]));
  } catch (e) { /* no pattern transforms: the texture just doesn't move */ }
  return p;
}
const fillAll = (c) => c.fillRect(0, 0, c.canvas.width, c.canvas.height);
// The spray can: a fine mist of dots, sparse at the edge of the spray and thick in its middle, all in the paint's color.
function sprayPaint(c, j) {
  if (j.kind === 'fill') { c.fillStyle = j.paint; j.fill(c); return; }
  const T = makeTiles().spray, off = j.ps.off;
  [[1, 0], [0.68, 1], [0.38, 2]].forEach(([wk, i], n) => { c.fillStyle = tilePattern(c, T[i], [off[0] + n * 97, off[1] + n * 53]); j.fill(c, wk); });
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = j.paint;
  fillAll(c);
  c.globalCompositeOperation = 'source-over';
}
// The sponge: a print at every dab along the way, each a roundish blob of pores turned its own way, denser where they
// overlap, as a sponge dabbed again and again.
function spongePaint(c, j) {
  if (j.kind === 'fill') { c.fillStyle = j.paint; j.fill(c); return; }
  const T = makeTiles().sponge;
  j.each(c, (part) => {
    const s = part.s, n = s.length / 4;
    let next = -1;
    for (let i = 0; i < n; i++) {
      const d = s[i * 4 + 3], r = s[i * 4 + 2] / 2;
      if (d < next && i < n - 1) continue;
      next = d + (r / j.k) * 0.7;
      const R = rng(j.ps.seed + Math.round(d * 10) * 7919), x = part.mx == null ? s[i * 4] : part.mx - s[i * 4], y = s[i * 4 + 1];
      const blob = new Path2D(), m = 15, bump = Array.from({ length: 5 }, () => R());
      for (let q = 0; q <= m; q++) {
        const a = (q / m) * 2 * Math.PI, f = 0.84 + 0.1 * Math.sin(a * 2 + bump[0] * 6) + 0.06 * Math.sin(a * 3 + bump[1] * 6) + 0.05 * (bump[2 + (q % 3)] - 0.5);
        if (q === 0) blob.moveTo(x + Math.cos(a) * r * f, y + Math.sin(a) * r * f);
        else blob.lineTo(x + Math.cos(a) * r * f, y + Math.sin(a) * r * f);
      }
      c.fillStyle = tilePattern(c, T, [R() * TN, R() * TN], R() * Math.PI);
      c.fill(blob);
    }
  });
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = j.paint;
  fillAll(c);
  c.globalCompositeOperation = 'source-over';
}
// Chalk: a little paler than its stick, soft and dusty at the edge, catching on the tops of the paper's tooth, with a
// few grains of dust beside the line.
function chalkPaint(c, j) {
  const col = typeof j.color === 'string' && /^#[0-9a-f]{6}$/i.test(j.color) ? rgbCss(mix(hexRgb(j.color), WHITE, 0.1)) : j.paint;
  c.fillStyle = col;
  if (j.kind === 'fill') { j.fill(c); return; }
  c.globalAlpha = 0.32;
  j.fill(c, 1.3);
  c.globalAlpha = 1;
  j.fill(c);
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = tilePattern(c, makeTiles().chalk[j.ps.gv % 2], j.ps.off);
  fillAll(c);
  c.globalCompositeOperation = 'source-over';
}
function chalkDust(c, j) {
  if (j.kind === 'fill') return;
  const k = j.k, dust = new Path2D();
  j.each(c, (part) => {
    const s = part.s, m = s.length / 4;
    for (let i = 0; i < m; i += 2) {
      const R = rng(j.ps.seed + i * 7919), r = s[i * 4 + 2] / 2, x = part.mx == null ? s[i * 4] : part.mx - s[i * 4], y = s[i * 4 + 1];
      for (let f = 0; f < 3; f++) {
        if (R() > 0.55) continue;
        const a = R() * 2 * Math.PI, d = r * (1.05 + R() * 0.5), z = k * (0.08 + 0.12 * R());
        dust.rect(x + Math.cos(a) * d, y + Math.sin(a) * d, z, z);
      }
    }
  }, false);
  c.globalAlpha = 0.55;
  c.fillStyle = typeof j.color === 'string' ? j.color : '#fff';
  c.fill(dust);
  c.globalAlpha = 1;
}
addPencil('saSpray', { w: 9.5, alpha: 1, speed: 0.15, split: true, paint: sprayPaint, name: { en: 'Spray can', pt: 'Lata de spray' } });
addPencil('saSponge', { w: 8, alpha: 0.96, speed: 0, split: true, paint: spongePaint, name: { en: 'Sponge', pt: 'Esponja' } });
addPencil('saChalk', { w: 3.6, alpha: 0.95, speed: 0.25, split: true, paint: chalkPaint, after: chalkDust, name: { en: 'Chalk', pt: 'Giz' } });
// Their pictures in the pencil case, drawn as themselves in the chosen color.
{
  const L = 'stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  PENCIL_ART.saSpray = `<svg viewBox="0 0 48 48" aria-hidden="true">
    <g class="pc-tint"><circle cx="32" cy="9" r="1.6"/><circle cx="37" cy="6" r="1.4"/><circle cx="36.5" cy="12" r="1.7"/><circle cx="41" cy="9.5" r="1.5"/>
      <circle cx="42" cy="4" r="1.1"/><circle cx="41.5" cy="15" r="1.2"/><circle cx="45" cy="12" r="1"/><circle cx="33" cy="14.5" r="1.1"/></g>
    <rect x="12" y="18" width="18" height="27" rx="3.5" class="pc-tint" ${L}/><path d="M12 24h18M12 39h18" ${L} opacity=".5"/>
    <rect x="15" y="27" width="5" height="9" rx="2" fill="#fff" opacity=".55"/>
    <path d="M14 18q7-7 14 0z" fill="#DCE4F2" ${L}/><rect x="18" y="6" width="7" height="7" rx="1.8" fill="#fff" ${L}/><path d="M25 9.5h3" ${L}/></svg>`;
  PENCIL_ART.saSponge = `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-14 24 25)">
    <path d="M8 16q16-5 32 0v20q-16 5-32 0z" class="pc-tint" ${L}/>
    <g fill="#fff" opacity=".75"><ellipse cx="15" cy="22" rx="2.4" ry="1.8"/><ellipse cx="24" cy="19.5" rx="1.6" ry="1.3"/><ellipse cx="32" cy="24" rx="2.6" ry="2"/>
      <ellipse cx="19" cy="30" rx="1.8" ry="1.4"/><ellipse cx="28" cy="31" rx="1.5" ry="1.2"/><ellipse cx="35" cy="17.5" rx="1.3" ry="1"/><ellipse cx="12" cy="33" rx="1.3" ry="1"/></g></g></svg>`;
  PENCIL_ART.saChalk = `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(38 24 24)">
    <rect x="18" y="6" width="12" height="34" rx="5" class="pc-tint" ${L}/><path d="M18 33h12" ${L} opacity=".4"/>
    <path d="M21 11v12" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55"/></g>
    <g class="pc-tint" opacity=".8"><circle cx="37" cy="40" r="1.6"/><circle cx="41" cy="37" r="1.1"/><circle cx="33" cy="43" r="1.2"/><circle cx="40" cy="43" r="0.9"/></g></svg>`;
}
const TOOLS = ['saSpray', 'saSponge', 'saChalk', 'crayon', 'marker'];
// Over a stencil the crayon is rubbed on its side and the felt-tip is a fat one: broad strokes, to fill the cut-out.
const BROAD = { saSpray: 1, saSponge: 1, saChalk: 1.6, crayon: 2.4, marker: 2.2 };
const toolSize = () => { G.pad.size = level().tools * (BROAD[G.pad.tool] || 1); };
const COLORS = ['#E8383D', '#FF8A1F', '#FFD21F', '#8BD346', '#1FA35B', '#5BC4F1', '#2F6FD6', '#8E5CE6', '#FF7FB6', '#A35F2C', '#FFFFFF', '#2B2630'];

/* ---------- the stencils: each shape cut out of a 100 x 100 box, its holes (the islands left uncut) inside it ---------- */
// A closed outline from points.
const polyPath = (p, pts) => { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
// The outline round circles [x, y, r] seen from a middle point: along each way out, the farthest edge, or at least
// `least` from the middle; and nothing below `floor` if given.
function blobPath(p, cx, cy, circles, least, floor) {
  const pts = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a);
    let R = least;
    for (const [x, y, r] of circles) {
      const ox = cx - x, oy = cy - y, b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, disc = b * b - c;
      if (disc >= 0) R = Math.max(R, -b + Math.sqrt(disc));
    }
    if (floor != null && dy > 0.01) R = Math.min(R, (floor - cy) / dy);
    pts.push([cx + dx * R, cy + dy * R]);
  }
  return polyPath(p, pts);
}
const ring = (p, x, y, rx, ry = rx) => { p.moveTo(x + rx, y); p.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI); return p; };
// A shape the same on both sides: the right half as curves from the top middle to the bottom middle, [c1x, c1y, c2x,
// c2y, x, y] or [x, y] for a straight line, then the same mirrored back up.
function mirrorPath(p, top, segs) {
  p.moveTo(50, top);
  let cur = [50, top];
  const back = [];
  for (const s of segs) {
    if (s.length === 2) { p.lineTo(s[0], s[1]); back.push([cur[0], cur[1]]); }
    else { p.bezierCurveTo(...s); back.push([s[2], s[3], s[0], s[1], cur[0], cur[1]]); }
    cur = s.slice(-2);
  }
  for (const s of back.reverse()) {
    if (s.length === 2) p.lineTo(100 - s[0], s[1]);
    else p.bezierCurveTo(100 - s[0], s[1], 100 - s[2], s[3], 100 - s[4], s[5]);
  }
  p.closePath();
  return p;
}
const SHAPES = {
  heart: () => new Path2D(heartD(50, 41, 46)),
  star: () => new Path2D(starD(50, 54, 48, 20)),
  flower: () => {
    const p = blobPath(new Path2D(), 50, 50, Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * 2 * Math.PI - Math.PI / 2; return [50 + Math.cos(a) * 26, 50 + Math.sin(a) * 26, 17]; }), 20);
    return ring(p, 50, 50, 9);
  },
  butterfly: () => {
    const p = mirrorPath(new Path2D(), 24, [[53, 22, 54, 26, 55, 32], [62, 14, 82, 6, 91, 13], [99, 20, 96, 40, 82, 47], [74, 51, 64, 51, 58, 51],
      [68, 54, 84, 60, 85, 72], [86, 84, 72, 92, 62, 85], [57, 81, 55, 78, 53, 78], [52, 82, 51, 84, 50, 84]]);
    // the little head and the feelers' knobs
    ring(p, 50, 18, 5);
    return p;
  },
  sun: () => {
    const p = ring(new Path2D(), 50, 50, 24);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 2 * Math.PI - Math.PI / 2, w = 0.15, at = (r, d) => [50 + Math.cos(a + d) * r, 50 + Math.sin(a + d) * r];
      polyPath(p, [at(30, -w), at(48, 0), at(30, w)]);
    }
    return p;
  },
  moon: () => {
    // a disc with a second disc taken out of its upper right: the first one's edge round the outside, the second's inside
    const [ax, ay, ar] = [50, 50, 42], [bx, by, br] = [68, 37, 34], d = Math.hypot(bx - ax, by - ay), a = (ar * ar - br * br + d * d) / (2 * d), h = Math.sqrt(ar * ar - a * a);
    const mx = ax + (a * (bx - ax)) / d, my = ay + (a * (by - ay)) / d, ux = -(by - ay) / d, uy = (bx - ax) / d;
    const P = [mx + ux * h, my + uy * h], Q = [mx - ux * h, my - uy * h], ang = (q, x, y) => Math.atan2(q[1] - y, q[0] - x);
    // each arc the way round whose middle is on the right side: away from the bite, then through the disc
    const way = (x, y, r, s0, s1, want) => { const mid = s0 + ((((s1 - s0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / 2; return want(x + Math.cos(mid) * r, y + Math.sin(mid) * r) ? false : true; };
    const p = new Path2D(), a0 = ang(P, ax, ay), a1 = ang(Q, ax, ay), b0 = ang(Q, bx, by), b1 = ang(P, bx, by);
    p.moveTo(...P);
    p.arc(ax, ay, ar, a0, a1, way(ax, ay, ar, a0, a1, (x, y) => Math.hypot(x - bx, y - by) > br));
    p.arc(bx, by, br, b0, b1, way(bx, by, br, b0, b1, (x, y) => Math.hypot(x - ax, y - ay) < ar));
    p.closePath();
    return p;
  },
  cloud: () => blobPath(new Path2D(), 50, 58, [[26, 60, 15], [42, 46, 19], [62, 42, 21], [80, 58, 15], [52, 62, 16]], 12, 76),
  fish: () => {
    const p = new Path2D('M10 50C20 24 56 20 70 44L91 26C94 40 94 60 91 74L70 56C56 80 20 76 10 50Z');
    return ring(p, 26, 46, 4.5);
  },
  cat: () => {
    const p = mirrorPath(new Path2D(), 30, [[57, 29, 63, 29, 67, 31], [82, 10], [85, 22, 86, 31, 86, 38], [94, 52, 90, 74, 75, 84], [66, 90, 57, 92, 50, 92]]);
    ring(p, 37, 56, 5, 7);
    ring(p, 63, 56, 5, 7);
    return polyPath(p, [[45, 68], [55, 68], [50, 74]]);
  },
  rainbow: () => {
    const p = new Path2D();
    p.moveTo(4, 72);
    p.arc(50, 72, 46, Math.PI, 2 * Math.PI);
    p.lineTo(74, 72);
    p.arc(50, 72, 24, 0, Math.PI, true);
    p.closePath();
    return p;
  },
  crown: () => {
    const p = polyPath(new Path2D(), [[12, 78], [7, 30], [29, 50], [50, 16], [71, 50], [93, 30], [88, 78]]);
    for (const x of [31, 50, 69]) ring(p, x, 66, 4.5);
    return p;
  },
  unicorn: () => {
    const p = new Path2D('M41 31C33 38 27 44 22 50C14 57 11 66 17 70C23 74 34 71 42 68C44 77 44 85 43 94L78 94Q90 86 84 78Q95 70 85 62Q93 52 81 46Q86 36 71 35L66 31L60 17L55 29C53 27.5 51.5 27 49 27L32 5Z');
    ring(p, 37, 45, 3.6, 4.6);
    return ring(p, 19, 63, 2.2);
  },
  house: () => {
    const p = polyPath(new Path2D(), [[12, 92], [12, 52], [50, 14], [88, 52], [88, 92]]);
    polyPath(p, [[42, 92], [42, 68], [58, 68], [58, 92]]);
    polyPath(p, [[20, 58], [34, 58], [34, 70], [20, 70]]);
    return polyPath(p, [[66, 58], [80, 58], [80, 70], [66, 70]]);
  },
  tree: () => {
    const p = new Path2D('M43 95V71H29C11 71 3 54 17 45C10 29 26 16 38 22C44 5 67 7 69 23C85 19 95 34 85 46C99 55 91 71 74 71H57V95Z');
    ring(p, 33, 44, 5);
    ring(p, 57, 34, 5);
    return ring(p, 67, 55, 5);
  },
  boat: () => {
    const p = new Path2D('M7 68H93L79 91H21Z');
    polyPath(p, [[54, 8], [54, 61], [88, 61]]);
    return polyPath(p, [[46, 20], [46, 61], [18, 61]]);
  },
  rocket: () => {
    const p = new Path2D('M50 3C66 16 72 36 70 57L85 73V89L67 78H33L15 89V73L30 57C28 36 34 16 50 3Z');
    polyPath(p, [[40, 84], [60, 84], [50, 99]]);
    return ring(p, 50, 40, 10);
  },
  car: () => {
    const p = new Path2D('M4 71V57C4 50 8 48 15 47L26 45L36 30C38 26 41 25 45 25H64C68 25 71 26 74 30L84 45L91 47C95 48 97 51 97 57V71H91A12 12 0 0 0 67 71H34A12 12 0 0 0 10 71Z');
    [22, 79].forEach((x) => { p.moveTo(x + 8, 72); p.arc(x, 72, 8, 0, 2 * Math.PI); p.closePath(); });
    polyPath(p, [[37, 45], [45, 33], [52, 33], [52, 45]]);
    return polyPath(p, [[58, 45], [58, 33], [65, 33], [73, 45]]);
  },
  mushroom: () => {
    const p = new Path2D('M5 52C5 24 27 9 50 9C73 9 95 24 95 52C95 60 84 62 76 62H24C16 62 5 60 5 52Z');
    p.addPath(new Path2D('M38 68H62C60 78 62 85 67 93H33C38 85 40 78 38 68Z'));
    ring(p, 28, 40, 7);
    ring(p, 53, 27, 8);
    return ring(p, 74, 44, 6);
  },
  duck: () => ring(new Path2D('M18 33L3 36C4 43 11 46 20 44C21 47 21 50 19 54C10 73 28 89 54 89C82 89 97 65 94 37C86 46 74 50 62 48C52 46 48 42 49 34C50 20 42 9 32 9C22 9 17 19 18 33Z'), 32, 26, 4.2),
  dinosaur: () => ring(new Path2D('M19 13C30 8 41 15 41 28C41 38 40 45 48 46C62 42 77 48 83 62C87 70 92 74 99 74C95 85 85 85 79 81V93H66V82H49V93H36V78C26 68 28 50 27 37C20 39 9 37 7 28C5 20 11 15 19 13Z'), 24, 23, 3.4),
};
const SHAPE_IDS = Object.keys(SHAPES);
const SHAPE_PATH = {};
const shapePath = (id) => SHAPE_PATH[id] || (SHAPE_PATH[id] = SHAPES[id]());
// Each stencil card its own pale plastic.
const CARD_TINT = { heart: '#F9CFDC', star: '#FFE6A8', flower: '#D9CCF6', butterfly: '#C6E8F7', sun: '#FFE0B8', moon: '#D3DBF5', cloud: '#CDEFF0',
  fish: '#FFD6C2', cat: '#E5D8F7', rainbow: '#D6EFC6', crown: '#FFE6A8', unicorn: '#F9D6EC', house: '#D6EFC6', tree: '#D6EFC6', boat: '#C6E8F7', rocket: '#F9CFDC', car: '#FFE0B8',
  mushroom: '#FFD6C2', duck: '#FFF0B0', dinosaur: '#CDEFF0' };
const NAMES = {
  heart: { en: 'Heart', pt: 'Coração' }, star: { en: 'Star', pt: 'Estrela' }, flower: { en: 'Flower', pt: 'Flor' }, butterfly: { en: 'Butterfly', pt: 'Borboleta' },
  sun: { en: 'Sun', pt: 'Sol' }, moon: { en: 'Moon', pt: 'Lua' }, cloud: { en: 'Cloud', pt: 'Nuvem' }, fish: { en: 'Fish', pt: 'Peixe' }, cat: { en: 'Cat', pt: 'Gato' },
  rainbow: { en: 'Rainbow', pt: 'Arco-íris' }, crown: { en: 'Crown', pt: 'Coroa' }, unicorn: { en: 'Unicorn', pt: 'Unicórnio' }, house: { en: 'House', pt: 'Casa' },
  tree: { en: 'Tree', pt: 'Árvore' }, boat: { en: 'Boat', pt: 'Barco' }, rocket: { en: 'Rocket', pt: 'Foguetão' }, car: { en: 'Car', pt: 'Carro' },
  mushroom: { en: 'Mushroom', pt: 'Cogumelo' }, duck: { en: 'Duck', pt: 'Pato' }, dinosaur: { en: 'Dinosaur', pt: 'Dinossauro' },
};
const CARD = 1.3;   // a card's side, times its shape's size

// A stencil on the sheet: { id, x, y, rot (degrees), size (sheet units its shape's box takes) }.
const matrixOf = (st) => new DOMMatrix().translate(st.x, st.y).rotate(st.rot).scale(st.size / 100).translate(-50, -50);
function holeOf(st) { const p = new Path2D(); p.addPath(shapePath(st.id), matrixOf(st)); return p; }
function cardOf(st) {
  const s = (st.size * CARD) / 2, r = st.size * 0.13, p = new Path2D(), m = new DOMMatrix().translate(st.x, st.y).rotate(st.rot);
  const q = new Path2D();
  q.roundRect ? q.roundRect(-s, -s, 2 * s, 2 * s, r) : q.rect(-s, -s, 2 * s, 2 * s);
  p.addPath(q, m);
  return p;
}
// The box round a stencil's card, in sheet units.
function boxOf(st) {
  const s = (st.size * CARD) / 2, a = (st.rot * Math.PI) / 180, e = s * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));
  return [st.x - e, st.y - e, st.x + e, st.y + e];
}
// Draws a stencil card on c, scaled to sheet units: the pale plastic with its shape cut out, a darker rim round the
// cut, the card's edge. Only the card: the cut-out stays as the paper under it.
function drawCard(c, st, flat = true) {
  const hole = holeOf(st), card = cardOf(st), body = new Path2D(), tint = CARD_TINT[st.id] || '#E6ECF5', dark = rgbCss(mix(hexRgb(tint), [42, 51, 80], 0.35));
  body.addPath(card);
  body.addPath(hole);
  c.save();
  c.fillStyle = tint;
  c.globalAlpha = flat ? 0.9 : 0.94;
  c.fill(body, 'evenodd');
  c.globalAlpha = 1;
  c.save();
  c.clip(body, 'evenodd');
  c.lineJoin = 'round';
  c.strokeStyle = dark;
  c.lineWidth = st.size * 0.03;
  c.stroke(hole);
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.lineWidth = st.size * 0.025;
  c.stroke(card);
  c.restore();
  c.strokeStyle = dark;
  c.lineWidth = st.size * 0.012;
  c.stroke(card);
  c.restore();
}

/* ---------- levels, and the picture cards to copy at 6+ ---------- */
const LEVELS = [
  { n: 4, shown: '4', size: 38, tools: 1.15 },
  { n: 5, shown: '5', size: 34, tools: 1, move: true },
  { n: 6, shown: '6+', size: 30, tools: 1, move: true, copy: true },
];
const SIZES = [22, 28, 34, 42, 52];
// Where stencils go down for her at 4 (and start at 5): the middle, then round about.
const SPOTS = [[50, 48], [27, 27], [73, 27], [27, 73], [73, 73], [50, 24], [26, 50], [74, 50], [50, 76]];
// The picture cards: each target a stencil, where it goes and its color. The first five came first; the rest go from
// three stencils to nine.
const CARDS = [
  { id: 'garden', t: [['sun', 24, 24, '#FFD21F'], ['butterfly', 72, 30, '#8E5CE6'], ['flower', 27, 72, '#FF7FB6'], ['flower', 70, 72, '#E8383D']] },
  { id: 'night', t: [['moon', 27, 28, '#FFD21F'], ['star', 72, 24, '#FF8A1F'], ['star', 66, 66, '#FF7FB6'], ['cloud', 29, 70, '#5BC4F1']] },
  { id: 'sea', t: [['fish', 30, 28, '#FF8A1F'], ['fish', 68, 50, '#2F6FD6'], ['star', 30, 74, '#FF7FB6']] },
  { id: 'castle', t: [['crown', 50, 24, '#FFD21F'], ['unicorn', 28, 68, '#8E5CE6'], ['heart', 72, 68, '#E8383D']] },
  { id: 'home', t: [['house', 34, 62, '#E8383D'], ['sun', 76, 24, '#FFD21F'], ['cloud', 28, 22, '#5BC4F1'], ['flower', 76, 74, '#1FA35B']] },
  { id: 'pond', t: [['cloud', 50, 22, '#5BC4F1'], ['duck', 29, 66, '#FFD21F'], ['duck', 71, 66, '#FF8A1F']] },
  { id: 'sailing', t: [['sun', 24, 24, '#FFD21F'], ['boat', 60, 44, '#E8383D'], ['fish', 28, 78, '#FF8A1F'], ['fish', 74, 80, '#1FA35B']] },
  { id: 'road', t: [['cloud', 24, 22, '#5BC4F1'], ['tree', 74, 30, '#1FA35B'], ['car', 28, 72, '#E8383D'], ['car', 72, 74, '#2F6FD6']] },
  { id: 'woods', t: [['tree', 24, 32, '#1FA35B'], ['tree', 72, 26, '#8BD346'], ['mushroom', 30, 76, '#E8383D'], ['mushroom', 72, 70, '#FF8A1F']] },
  { id: 'space', t: [['rocket', 50, 50, '#E8383D'], ['moon', 20, 22, '#FFD21F'], ['star', 80, 22, '#FF8A1F'], ['star', 20, 78, '#8E5CE6'], ['star', 80, 78, '#5BC4F1']] },
  { id: 'dinosaurs', t: [['sun', 50, 18, '#FFD21F'], ['tree', 20, 34, '#1FA35B'], ['dinosaur', 74, 46, '#8E5CE6'], ['dinosaur', 30, 78, '#FF8A1F'], ['mushroom', 76, 82, '#E8383D']] },
  { id: 'kittens', t: [['heart', 50, 20, '#E8383D'], ['cat', 24, 50, '#FF8A1F'], ['cat', 76, 50, '#2B2630'], ['fish', 24, 84, '#5BC4F1'], ['fish', 76, 84, '#2F6FD6']] },
  { id: 'meadow', t: [['butterfly', 20, 22, '#8E5CE6'], ['sun', 50, 26, '#FFD21F'], ['butterfly', 80, 22, '#5BC4F1'], ['flower', 20, 74, '#FF7FB6'], ['flower', 50, 78, '#E8383D'], ['flower', 80, 74, '#FF8A1F']] },
  { id: 'fairy', t: [['rainbow', 50, 24, '#FF7FB6'], ['star', 18, 20, '#FFD21F'], ['star', 82, 20, '#FFD21F'], ['unicorn', 26, 72, '#8E5CE6'], ['heart', 53, 58, '#E8383D'], ['unicorn', 78, 76, '#5BC4F1']] },
  { id: 'reef', t: [['fish', 20, 22, '#FF8A1F'], ['fish', 56, 20, '#FFD21F'], ['fish', 78, 48, '#E8383D'], ['fish', 40, 50, '#8E5CE6'], ['star', 18, 80, '#FF7FB6'], ['star', 50, 82, '#FF8A1F'], ['star', 82, 82, '#FFD21F']] },
  { id: 'town', t: [['cloud', 20, 18, '#5BC4F1'], ['sun', 50, 18, '#FFD21F'], ['cloud', 80, 18, '#5BC4F1'], ['house', 20, 50, '#E8383D'], ['house', 50, 50, '#2F6FD6'], ['house', 80, 50, '#8E5CE6'], ['car', 28, 82, '#FF8A1F'], ['tree', 74, 82, '#1FA35B']] },
  { id: 'party', t: [['star', 18, 18, '#FFD21F'], ['rainbow', 50, 18, '#FF7FB6'], ['star', 82, 18, '#FFD21F'], ['cat', 18, 50, '#FF8A1F'], ['crown', 50, 50, '#FFD21F'], ['duck', 82, 50, '#8BD346'], ['flower', 18, 82, '#8E5CE6'], ['heart', 50, 82, '#E8383D'], ['flower', 82, 82, '#5BC4F1']] },
];
const COPY_SIZE = 30;
const FEW = 3;            // stencils printed before her picture can be finished, at 4 and 5
const WORDS = {
  start4: { en: 'Color over the stencil, then lift it off!', pt: 'Pinta por cima do molde e depois levanta-o!' },
  start5: { en: 'Pick a stencil, move it, and color over it!', pt: 'Escolhe um molde, mexe-o e pinta por cima!' },
  start6: { en: 'Make the picture on the card!', pt: 'Faz o desenho do cartão!' },
  pick: { en: 'Pick another stencil!', pt: 'Escolhe outro molde!' },
  done: { en: 'What a beautiful picture!', pt: 'Que desenho tão bonito!' },
  match: { en: 'Just like the card!', pt: 'Igualzinho ao cartão!' },
  lift: { en: 'Lift the stencil', pt: 'Levantar o molde' },
  grip: { en: 'Move the stencil', pt: 'Mexer o molde' },
  turn: { en: 'Turn the stencil', pt: 'Rodar o molde' },
  bigger: { en: 'Bigger', pt: 'Maior' },
  smaller: { en: 'Smaller', pt: 'Mais pequeno' },
  undo: { en: 'Undo', pt: 'Desfazer' },
  finished: { en: "I've finished", pt: 'Já acabei' },
  newPic: { en: 'New picture', pt: 'Novo desenho' },
  keep: { en: 'Keep going', pt: 'Continuar' },
  nextCard: { en: 'Next card', pt: 'Próximo cartão' },
  sheet: { en: 'The paper', pt: 'O papel' },
  copy: { en: 'The picture to copy', pt: 'O desenho para copiar' },
  level: [
    { en: 'Age 4: one stencil at a time, put down for you', pt: '4 anos: um molde de cada vez, posto no sítio' },
    { en: 'Age 5: move, turn and size the stencils', pt: '5 anos: mexe, roda e muda o tamanho dos moldes' },
    { en: 'Age 6 and up: copy a picture card', pt: '6 anos ou mais: copia um cartão' },
  ],
};

/* ---------- what's kept ---------- */
const level = () => { const n = store.get('level', 4); return LEVELS.find((l) => l.n === n) || LEVELS[0]; };
const keptTool = () => { const t = store.get('tool', 'saSpray'); return TOOLS.includes(t) ? t : 'saSpray'; };
const keptColor = () => { const c = store.get('color', COLORS[0]); return COLORS.includes(c) ? c : COLORS[0]; };
const cardIndex = () => { const i = store.get('card', 0); return Number.isInteger(i) && i >= 0 && i < CARDS.length ? i : 0; };
// Each picture: { prints (stencils printed), fin (finished once), more (printed since), spot (the next place at 4),
// ticks (the card's targets matched, at 6+) }. Anything else is dropped.
function picState(key) {
  const all = G.pics || (G.pics = (() => { const raw = store.get('pics', {}); return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}; })());
  const r = all[key], n = CARDS.find((c) => 'card:' + c.id === key)?.t.length || 0, int = (v, hi) => (Number.isInteger(v) && v >= 0 && v <= hi ? v : 0);
  const out = {
    prints: int(r && r.prints, 9999), fin: !!(r && r.fin === true), more: !!(r && r.more === true), spot: int(r && r.spot, 9999),
    ticks: r && Array.isArray(r.ticks) ? [...new Set(r.ticks.filter((t) => Number.isInteger(t) && t >= 0 && t < n))] : [],
  };
  all[key] = out;
  return out;
}
const savePics = () => store.set('pics', G.pics || {});
const matched = () => level().copy && G.state.ticks.length === CARDS[cardIndex()].t.length;   // every place on the card ticked
const picKey = () => (level().copy ? 'card:' + CARDS[cardIndex()].id : 'free');

/* ---------- pictures for the bar and the tile ---------- */
const UNDO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const DONE_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${starD(24, 25, 21, 9.5)}" fill="#fff" stroke="#2A3350" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M16 25.5l5.5 5.5L32.5 19" fill="none" stroke="#1FA35B" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const LIFT_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-12 24 28)"><rect x="9" y="17" width="28" height="26" rx="4" fill="#C6E8F7" stroke="#2A3350" stroke-width="2.4"/>
  <path d="${starD(23, 31, 9, 4)}" fill="#fff" stroke="#2A3350" stroke-width="1.8" stroke-linejoin="round"/></g>
  <path d="M38 22V5M31.5 11.5 38 5l6.5 6.5" fill="none" stroke="#2A3350" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const MOVE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>`;
const UP_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M6 11l6-6 6 6"/></svg>`;
const TURN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>`;
const LEVEL_ICON = [
  // a stencil laid down, with spray on it
  `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="5" fill="#C6E8F7" stroke="#2A3350" stroke-width="2"/>
    <path d="${starD(20, 21, 12, 5)}" fill="#FF7FB6" stroke="#2A3350" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  // a stencil and the way it turns
  `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-18 20 20)"><rect x="7" y="8" width="25" height="25" rx="4" fill="#F9CFDC" stroke="#2A3350" stroke-width="2"/>
    <path d="${heartD(19.5, 18, 8)}" fill="#fff" stroke="#2A3350" stroke-width="1.6" stroke-linejoin="round"/></g>
    <path d="M33 26a14 14 0 0 1-9 9" fill="none" stroke="#2A3350" stroke-width="2.4" stroke-linecap="round"/><path d="M27 35.5l-3.5-.5 1.5-3.2" fill="none" stroke="#2A3350" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  // a little picture card, a sun and a flower
  `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="6" width="30" height="28" rx="3" fill="#fff" stroke="#2A3350" stroke-width="2"/>
    <circle cx="14" cy="15" r="4.5" fill="#FFD21F" stroke="#2A3350" stroke-width="1.4"/><circle cx="25" cy="25" r="5" fill="#FF7FB6" stroke="#2A3350" stroke-width="1.4"/>
    <circle cx="25" cy="25" r="1.8" fill="#fff"/></svg>`,
];
const TILE = (() => {
  const st = starD(55, 57, 28, 12);
  const mist = [[39, 33, 1.6], [45, 27, 1.3], [52, 31, 1.8], [60, 28, 1.2], [67, 34, 1.5], [73, 41, 1.3], [37, 45, 1.2], [76, 52, 1.6], [70, 74, 1.3], [41, 74, 1.4], [33, 60, 1.1], [80, 64, 1.1]];
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <g transform="rotate(-8 55 57)"><rect x="17" y="19" width="76" height="76" rx="11" fill="#C6E8F7" ${INKLINE}/>
      <g fill="#FF7FB6" opacity=".85">${mist.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <path d="${st}" fill="#FF7FB6" stroke="#2A3350" stroke-width="3" stroke-linejoin="round"/>
      <path d="${starD(55, 57, 17, 7.5)}" fill="#FF9EC9" opacity=".7"/></g>
    <g transform="rotate(24 96 34)"><rect x="87" y="18" width="20" height="32" rx="4" fill="#8E5CE6" ${INKLINE}/><path d="M89 18q8-8 16 0z" fill="#DCE4F2" ${INKLINE}/>
      <rect x="93" y="4" width="8" height="8" rx="2" fill="#fff" ${INKLINE}/></g>
  </svg>`;
})();

/* ---------- the picture: open, kept, started again ---------- */
function openPicture() {
  const key = picKey();
  if (G.key === key && G.pad.ready) { layout(); return; }
  leavePicture();
  G.key = key;
  G.state = picState(key);
  const tok = G.tok = {};
  const st = G.el.stage;
  st.dataset.state = 'loading';
  G.pad.enabled = false;
  G.done.hide();
  G.doneWords();
  useLevel();
  layout();
  loadDrawing(keptDrawing('stencil-art', 'pic:' + key)).then((img) => {
    if (G.tok !== tok || !G.shown) return;
    G.pad.load(img);
    G.pad.enabled = true;
    st.dataset.state = 'play';
    drawModel();
    status();
    const lv = level();
    if (matched() && G.state.fin) { G.done.show(WORDS.match, false); st.dataset.state = 'done'; }
    else if (matched()) matchCard();   // the app closed on the last print, before it was lifted
    else if (!lv.copy && G.state.fin && !G.state.more) { G.done.show(WORDS.done, false); st.dataset.state = 'done'; }
    if (!G.said.has(lv.n)) { G.said.add(lv.n); say(lv.n === 4 ? WORDS.start4 : lv.n === 5 ? WORDS.start5 : WORDS.start6); }
    // at 4 a stencil is put down for her at once
    if (lv.n === 4 && !G.card && st.dataset.state !== 'done') place(G.state.prints ? null : 'heart');
    else showStencils();
    if (!store.get('taught', false) && !img && G.card) later(() => demo(), 1600);
    armHint();
  });
}
// Leaving a picture: a stencil down is lifted quietly, so its print is kept, and the picture saved.
function leavePicture() {
  if (!G.key) return;
  G.pad.cancel();
  if (G.card) lift(true);
  saveNow();
  disarmClear();
  G.tok = null;
  G.key = null;
  stopHint();
  G.done.hide();
}
function useLevel() {
  const lv = level();
  G.el.stage.dataset.level = lv.n;
  toolSize();
  G.side.dataset.level = lv.n;
  G.modelWrap.hidden = !lv.copy;
  G.el.stage.dataset.target = lv.copy ? CARDS[cardIndex()].id : '';
  renderStencils();
}
function status() {
  const st = G.el.stage, s = G.state || {};
  st.dataset.phase = G.card ? (G.laid ? 'laid' : 'placed') : 'pick';
  st.dataset.shape = G.card ? G.card.id : '';
  st.dataset.card = G.card ? JSON.stringify([G.card.x, G.card.y, G.card.rot, G.card.size].map((v) => Math.round(v * 10) / 10)) : '';
  st.dataset.prints = s.prints || 0;
  st.dataset.ticks = (s.ticks || []).join(',');
  const lv = level(), can = !lv.copy && (s.prints || 0) >= FEW && G.done.el.hidden && !G.card;
  if (can && G.fin.hidden && !REDUCED) G.fin.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  G.fin.hidden = !can;
  st.dataset.finishable = can ? '1' : '0';
  G.undoBtn.disabled = !(G.laid ? G.pad.canUndo : G.prev);
  G.ctrl.hidden = !G.card;
  G.stencils.hidden = !!G.card;
  const mv = lv.move && G.card && !G.laid;
  G.turn.hidden = G.bigger.hidden = G.smaller.hidden = !(mv && !lv.copy);
  if (G.card) {
    const i = SIZES.indexOf(G.card.size);
    G.bigger.disabled = i >= SIZES.length - 1;
    G.smaller.disabled = i === 0;
  }
  G.grip.innerHTML = mv ? MOVE_ICON : UP_ICON;
  G.grip.setAttribute('aria-label', tr(mv ? WORDS.grip : WORDS.lift));
}

/* ---------- putting a stencil down, laying it flat, and lifting it ---------- */
function place(id) {
  const lv = level(), s = G.state;
  if (!id) id = SHAPE_IDS[(s.prints + 1) % SHAPE_IDS.length];
  let x = 50, y = 50;
  if (!lv.copy) [x, y] = SPOTS[s.spot % SPOTS.length];
  G.card = { id, x, y, rot: 0, size: lv.copy ? COPY_SIZE : lv.size };
  G.placed++;
  G.laid = false;
  G.used = new Set();
  G.pad.stencil = null;
  sfx.saPlace();
  drawFloat(true);
  status();
  armHint();
}
// The stencil, before she colors over it: a card a little above the paper, with its shadow. It can still move.
function drawFloat(arrive) {
  const cv = G.float, st = G.card;
  if (!st || G.laid || !G.padS) { cv.hidden = true; placeGrip(); return; }
  const [x0, y0, x1, y1] = boxOf(st), u = G.padS / 100, w = (x1 - x0) * u, h = (y1 - y0) * u, c = fitCanvas(cv, w, h);
  c.clearRect(0, 0, w, h);
  c.save();
  c.scale(u, u);
  c.translate(-x0, -y0);
  drawCard(c, st, false);
  c.restore();
  cv.hidden = false;
  cv.style.translate = `${G.padX + x0 * u}px ${G.padY + y0 * u}px`;
  if (arrive && !REDUCED) cv.animate([{ opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1 }], { duration: 260, easing: 'ease-out' });
  placeGrip();
}
// The handle at the card's top right: it moves the card at 5 and 6+ before she colors, and else lifts it off.
function placeGrip() {
  const st = G.card, g = G.grip;
  if (!st || !G.padS) { g.hidden = true; return; }
  const [, y0, x1] = boxOf(st), u = G.padS / 100, s = 60;
  let gx = G.padX + x1 * u - s * 0.55, gy = G.padY + y0 * u - s * 0.45;
  const sw = G.el.stage.clientWidth, sh = G.el.stage.clientHeight;
  gx = Math.max(4, Math.min(sw - s - 4, gx));
  gy = Math.max(4, Math.min(sh - s - 4, gy));
  g.style.translate = `${gx}px ${gy}px`;
  g.hidden = false;
}
// She starts to color: the card goes down flat into the paper. What was there is kept, to come back round the cut-out
// when she lifts it; her color lands only on the card and through it.
function layDown() {
  const pad = G.pad, src = pad.canvas, W = src.width, H = src.height;
  G.before = copyOf(src);
  G.kept = null;
  // the card on a layer of its own, its edge round the cut-out pared back a hair, so none of the card gets into the print
  const layer = document.createElement('canvas'), l = layer.getContext('2d');
  layer.width = W;
  layer.height = H;
  l.scale(W / 100, H / 100);
  drawCard(l, G.card, true);
  l.globalCompositeOperation = 'destination-out';
  l.lineWidth = 2.4 / (W / 100);
  l.stroke(holeOf(G.card));
  const comp = copyOf(src);
  comp.getContext('2d').drawImage(layer, 0, 0);
  layer.width = layer.height = 0;
  pad.load(comp);
  pad.stencil = { path: cardOf(G.card) };
  G.laid = true;
  G.float.hidden = true;
  store.set('taught', true);
  status();
}
function copyOf(src) {
  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  cv.getContext('2d').drawImage(src, 0, 0);
  return cv;
}
// The picture with the stencil lifted now: what was there, and her color through the cut-out.
function lifted() {
  const src = G.pad.canvas, out = copyOf(G.before), c = out.getContext('2d');
  c.save();
  c.scale(src.width / 100, src.height / 100);
  c.clip(holeOf(G.card), 'evenodd');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(src, 0, 0);
  c.restore();
  return out;
}
// Lift the stencil: the print stays, and the card, with her color on it, comes up and away. quiet: no show (leaving).
function lift(quiet) {
  const st = G.card;
  if (!st) return;
  stopHint();
  let print = null;
  if (G.laid) {
    G.pad.cancel();
    const src = G.pad.canvas, fin = lifted();
    print = judge(src, G.before, st);
    if (!quiet) flyAway(src, st);
    G.prev = print.cover > 0.04 ? G.before : G.prev;
    G.pad.load(fin);
    G.pad.stencil = null;
    G.before = null;
    G.unsaved = true;
  } else if (!quiet) flyAway(null, st);
  G.card = null;
  G.laid = false;
  G.float.hidden = true;
  G.grip.hidden = true;
  if (!quiet) sfx.lift();
  if (print && print.cover > 0.04) afterPrint(st, print, quiet);
  else if (print) savePics();   // her color was undone: saveNow may have counted it
  status();
  saveSoon();
  if (!quiet) {
    showStencils();
    armHint();
  }
}
// How much of the cut-out she colored, compared with before, and in which of the colors she used: on a small grid
// over the cut-out, each cell that changed goes to the color it went toward. At 6+ a cell already in the color the card
// wants counts too, once she colors with it: the same color over itself changes nothing.
function judge(src, before, st) {
  const N = 40, [x0, y0, x1, y1] = boxOf(st), W = src.width, k = W / 100, out = { cover: 0, color: null };
  const grab = (cv) => {
    const sm = document.createElement('canvas');
    sm.width = sm.height = N;
    const c = sm.getContext('2d', { willReadFrequently: true });
    c.imageSmoothingQuality = 'high';
    c.drawImage(cv, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, 0, 0, N, N);
    return c.getImageData(0, 0, N, N).data;
  };
  const a = grab(before), b = grab(src), mask = document.createElement('canvas');
  mask.width = mask.height = N;
  const mc = mask.getContext('2d', { willReadFrequently: true });
  mc.scale(N / (x1 - x0), N / (y1 - y0));
  mc.translate(-x0, -y0);
  mc.fill(holeOf(st), 'evenodd');
  const m = mc.getImageData(0, 0, N, N).data, used = [...(G.used || [])].map((h) => [h, hexRgb(h)]), votes = new Map();
  const goal = placeOf(st, G.state), want = goal >= 0 ? CARDS[cardIndex()].t[goal][3] : null, wc = want && G.used.has(want) ? hexRgb(want) : null;
  let inside = 0, changed = 0;
  for (let i = 0; i < N * N; i++) {
    if (m[i * 4 + 3] < 160) continue;
    inside++;
    const o = i * 4, d = [b[o] - a[o], b[o + 1] - a[o + 1], b[o + 2] - a[o + 2]];
    if (Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) < 26) {
      if (wc && wc.every((v, q) => Math.abs(b[o + q] - v) < 60)) { changed++; votes.set(want, (votes.get(want) || 0) + 1); }
      continue;
    }
    changed++;
    // the color whose line from what was there passes nearest to what's there now
    let best = null, bd = Infinity;
    for (const [h, c] of used) {
      const e = [c[0] - a[o], c[1] - a[o + 1], c[2] - a[o + 2]], ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      if (ee < 1) continue;
      const t = Math.max(0, Math.min(1.2, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / ee)), r = Math.hypot(d[0] - t * e[0], d[1] - t * e[1], d[2] - t * e[2]) - t * 8;
      if (r < bd) { bd = r; best = h; }
    }
    if (best) votes.set(best, (votes.get(best) || 0) + 1);
  }
  out.cover = inside ? changed / inside : 0;
  out.color = [...votes.entries()].sort((p, q) => q[1] - p[1])[0]?.[0] || null;
  return out;
}
// The card's place, not ticked yet in state s, that a stencil is on: its index, or -1.
const placeOf = (st, s) => (level().copy ? CARDS[cardIndex()].t.findIndex(([id, x, y], n) => id === st.id && Math.hypot(st.x - x, st.y - y) < 4 && !s.ticks.includes(n)) : -1);
// A print counted in state s, and at 6+ checked against the card: its place, and whether it's ticked.
function count(s, st, print) {
  const lv = level(), i = placeOf(st, s);
  let verdict = 'none';
  s.prints++;
  if (!lv.copy) s.spot++;   // the next stencil goes down somewhere new
  if (s.fin) s.more = true;
  if (i >= 0) {
    if (print.color !== CARDS[cardIndex()].t[i][3]) verdict = 'color';
    else if (print.cover < 0.4) verdict = 'thin';
    else { verdict = 'ok'; s.ticks.push(i); }
  }
  return { i, verdict };
}
// A print made: counted, and at 6+ the card shows what it thinks of it.
function afterPrint(st, print, quiet) {
  const s = G.state, { i, verdict } = count(s, st, print);
  G.el.stage.dataset.lastCover = Math.round(print.cover * 100);
  G.el.stage.dataset.lastColor = print.color || '';
  if (level().copy) {
    if (i >= 0) {
      if (verdict === 'ok') {
        drawModel();
        if (!quiet) { later(() => { sfx.saTick(s.ticks.length); sparkleTarget(i); }, REDUCED ? 0 : 420); }
      } else if (!quiet) later(() => { if (verdict === 'color') sfx.oops(); pulse(i); }, REDUCED ? 0 : 420);
    }
    G.el.stage.dataset.checked = verdict;
    savePics();
    if (verdict === 'ok' && matched()) matchCard(quiet);
  } else savePics();
}
// Every place on the card ticked: it celebrates each time she makes it, with a sticker the first time.
function matchCard(quiet) {
  const s = G.state, first = !s.fin;
  s.fin = true;
  s.more = false;
  savePics();
  if (first) G.done.won();
  if (!quiet) later(() => celebrate(WORDS.match, !first), REDUCED ? 300 : 1100);
}
function celebrate(words, replay) {
  G.el.stage.dataset.state = 'done';
  sfx.fanfare();
  confetti(COLORS.slice(0, 9));
  G.done.show(words, true, !replay);
  say(WORDS.done);
  stopHint();
  status();
}
// Finished, at 4 and 5: the picture celebrates; a sticker the first time.
function finish() {
  const s = G.state;
  if (!s || level().copy || s.prints < FEW || !G.done.el.hidden || G.card) return;
  const first = !s.fin;
  s.fin = true;
  s.more = false;
  savePics();
  saveNow();
  G.fin.hidden = true;
  celebrate(WORDS.done, !first);
}
// The card going up and away with her color on it, then gone.
function flyAway(src, st) {
  if (REDUCED || !G.padS) return;
  const [x0, y0, x1, y1] = boxOf(st), u = G.padS / 100, w = (x1 - x0) * u, h = (y1 - y0) * u;
  const cv = document.createElement('canvas');
  cv.className = 'sa-fly';
  const c = fitCanvas(cv, w, h);
  c.save();
  c.scale(u, u);
  c.translate(-x0, -y0);
  if (src) {
    const body = new Path2D();
    body.addPath(cardOf(st));
    body.addPath(holeOf(st));
    c.clip(body, 'evenodd');
    c.drawImage(src, 0, 0, 100, 100);
  } else drawCard(c, st, false);
  c.restore();
  const x = G.padX + x0 * u, y = G.padY + y0 * u, dir = st.x < 50 ? -1 : 1;
  cv.style.translate = `${x}px ${y}px`;
  G.el.stage.append(cv);
  const a = cv.animate([
    { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1, filter: 'drop-shadow(0 0 0 rgba(30,41,68,0))' },
    { transform: `translate(${dir * 10}px, -26px) rotate(${dir * -6}deg) scale(1.06)`, opacity: 1, filter: 'drop-shadow(0 14px 10px rgba(30,41,68,.35))', offset: 0.35 },
    { transform: `translate(${dir * 120}px, -160px) rotate(${dir * 18}deg) scale(.9)`, opacity: 0, filter: 'drop-shadow(0 20px 14px rgba(30,41,68,.2))' },
  ], { duration: 760, easing: 'cubic-bezier(.3,.1,.4,1)' });
  const gone = () => { cv.remove(); cv.width = cv.height = 0; };
  a.onfinish = gone;
  a.oncancel = gone;
  G.flying.add(cv);
}

/* ---------- moving, turning and sizing (5, and moving at 6+) ---------- */
function gripDown(e) {
  if (!G.card || (G.drag && !e.isPrimary)) return;
  e.preventDefault();
  e.stopPropagation();
  try { G.grip.setPointerCapture(e.pointerId); } catch (err) { /* it still works without */ }
  stopHint();
  const r = G.pad.el.getBoundingClientRect();
  G.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, cx: G.card.x, cy: G.card.y, u: r.width / 100, moved: false, move: level().move && !G.laid };
  G.grip.classList.add('held');
}
function gripMove(e) {
  const d = G.drag;
  if (!d || e.pointerId !== d.id || !G.card) return;
  const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
  if (Math.hypot(dx, dy) > 8) d.moved = true;
  if (d.move) {
    G.card.x = Math.max(4, Math.min(96, d.cx + dx / d.u));
    G.card.y = Math.max(4, Math.min(96, d.cy + dy / d.u));
    drawFloat();
    status();
  } else if (Math.hypot(dx, dy) > 34) { G.drag = null; G.grip.classList.remove('held'); lift(); }
}
function gripUp(e) {
  const d = G.drag;
  if (!d || e.pointerId !== d.id) return;
  G.drag = null;
  G.grip.classList.remove('held');
  if (!G.card) return;
  if (d.move && d.moved) {
    // at 6+ a stencil let go near the place its shape has on the card goes there
    if (level().copy) {
      const card = CARDS[cardIndex()], ticks = G.state.ticks;
      let best = null, bd = 16;
      card.t.forEach(([id, x, y], i) => { const dd = Math.hypot(G.card.x - x, G.card.y - y); if (id === G.card.id && dd < bd && !ticks.includes(i)) { bd = dd; best = [x, y]; } });
      if (!best) card.t.forEach(([id, x, y]) => { const dd = Math.hypot(G.card.x - x, G.card.y - y); if (id === G.card.id && dd < bd) { bd = dd; best = [x, y]; } });
      if (best) { [G.card.x, G.card.y] = best; G.el.stage.dataset.snapped = '1'; }
    }
    sfx.drop();
    drawFloat();
    status();
  } else if (!d.moved) {
    // a tap on the handle: it lifts the card once she has colored, and otherwise wiggles to show it moves
    if (G.laid || !level().move) lift();
    else if (!REDUCED) G.float.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 380 });
  }
}
function turnCard() { if (!G.card || G.laid) return; G.card.rot = (G.card.rot + 30) % 360; sfx.saTurn(); drawFloat(); status(); }
function sizeCard(dir) {
  if (!G.card || G.laid) return;
  const i = SIZES.indexOf(G.card.size), j = Math.max(0, Math.min(SIZES.length - 1, (i < 0 ? 2 : i) + dir));
  G.card.size = SIZES[j];
  sfx.grow(dir > 0);
  drawFloat();
  status();
}

/* ---------- the stencils to pick from ---------- */
function renderStencils() {
  const lv = level(), ids = lv.copy ? [...new Set(CARDS[cardIndex()].t.map((t) => t[0]))].concat(SHAPE_IDS.filter((id) => !CARDS[cardIndex()].t.some((t) => t[0] === id)).slice(0, 2)) : SHAPE_IDS;
  if (G.stencilIds && G.stencilIds.join() === ids.join()) return;
  G.stencilIds = ids;
  G.stencils.innerHTML = '';
  ids.forEach((id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sa-pick';
    b.dataset.shape = id;
    b.innerHTML = '<canvas></canvas>';
    G.stencils.append(b);
  });
  words();
  drawPicks();
}
function drawPicks() {
  const s = parseFloat(getComputedStyle(G.side).getPropertyValue('--sa-s')) || 56;
  G.stencils.querySelectorAll('.sa-pick').forEach((b) => {
    const c = fitCanvas(b.querySelector('canvas'), s - 6, s - 6), u = (s - 6) / 100;
    c.clearRect(0, 0, s, s);
    c.save();
    c.scale(u, u);
    c.fillStyle = '#fff';
    c.fillRect(8, 8, 84, 84);
    drawCard(c, { id: b.dataset.shape, x: 50, y: 50, rot: 0, size: 74 }, false);
    c.restore();
  });
}
function showStencils() {
  status();
  if (!G.card && G.el.stage.dataset.state === 'play') {
    const lv = level();
    if (lv.n === 4 && G.state.prints && !G.said.has('pick')) { G.said.add('pick'); say(WORDS.pick); }
  }
}
function pickStencil(id) {
  if (!G.state || G.el.stage.dataset.state === 'loading') return;
  if (G.card) { if (G.laid) return; G.card = null; }
  if (!G.done.el.hidden) { G.done.hide(); G.el.stage.dataset.state = 'play'; }
  stopHint();
  place(id);
  say(NAMES[id]);
}

/* ---------- the picture card to copy (6+) ---------- */
function drawModel() {
  if (!level().copy || !G.modelS) return;
  const card = CARDS[cardIndex()], S = G.modelS, c = fitCanvas(G.model, S, S), u = S / 100;
  c.fillStyle = PAPER;
  c.fillRect(0, 0, S, S);
  c.save();
  c.scale(u, u);
  card.t.forEach(([id, x, y, col], i) => {
    const p = holeOf({ id, x, y, rot: 0, size: COPY_SIZE });
    c.fillStyle = col;
    c.fill(p, 'evenodd');
    c.strokeStyle = 'rgba(42,51,80,.45)';
    c.lineWidth = 0.8;
    c.stroke(p);
  });
  c.restore();
  // ticks on the ones done
  (G.state?.ticks || []).forEach((i) => {
    const [, x, y] = card.t[i], cx = (x + 11) * u, cy = (y - 11) * u, r = Math.max(9, S * 0.06);
    c.beginPath();
    c.arc(cx, cy, r, 0, 2 * Math.PI);
    c.fillStyle = '#1FA35B';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = '#fff';
    c.stroke();
    c.beginPath();
    c.moveTo(cx - r * 0.45, cy);
    c.lineTo(cx - r * 0.1, cy + r * 0.38);
    c.lineTo(cx + r * 0.5, cy - r * 0.35);
    c.lineWidth = r * 0.3;
    c.lineCap = c.lineJoin = 'round';
    c.stroke();
  });
  G.modelWrap.dataset.ticks = (G.state?.ticks || []).length;
}
// A target on the card, ringed and lit, twice: the place and color it wants.
function pulse(i) {
  const card = CARDS[cardIndex()], S = G.modelS, h = G.ring;
  if (!S) return;
  const [id, x, y, col] = card.t[i], c = fitCanvas(h, S, S), u = S / 100, p = holeOf({ id, x, y, rot: 0, size: COPY_SIZE });
  c.clearRect(0, 0, S, S);
  c.save();
  c.scale(u, u);
  c.lineJoin = 'round';
  c.strokeStyle = '#FFD447';
  c.lineWidth = 4;
  c.stroke(p);
  c.strokeStyle = LINE;
  c.lineWidth = 1.4;
  c.stroke(p);
  c.fillStyle = col;
  c.fill(p, 'evenodd');
  c.restore();
  h.getAnimations().forEach((a) => a.cancel());
  if (REDUCED) { h.style.opacity = 1; later(() => { h.style.opacity = 0; }, 1500); }
  else h.animate([{ opacity: 0, scale: 1 }, { opacity: 1, scale: 1.04, offset: 0.2 }, { opacity: 0.2, scale: 1, offset: 0.45 }, { opacity: 1, scale: 1.04, offset: 0.7 }, { opacity: 0, scale: 1 }], { duration: 1500, easing: 'ease-in-out' });
  G.el.stage.dataset.pulsed = i;
}
function sparkleTarget(i) {
  const card = CARDS[cardIndex()], r = G.model.getBoundingClientRect(), [, x, y] = card.t[i];
  if (r.width) sparkle(r.left + (x / 100) * r.width, r.top + (y / 100) * r.height, [card.t[i][3], '#FFD447', '#fff'], 6, 30);
}

/* ---------- the pad's events: a stroke lays the stencil down; with none down, a nudge to pick one ---------- */
function guard(e) {
  if (!G.key || !G.pad.ready || !G.pad.enabled || !G.pad.el.contains(e.target)) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (!G.card) {
    e.stopPropagation();
    e.preventDefault();
    if (e.timeStamp - G.lastNudge > 900) {
      G.lastNudge = e.timeStamp;
      if (!REDUCED) G.stencils.animate([{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 520 });
      G.el.stage.dataset.nudged = (+G.el.stage.dataset.nudged || 0) + 1;
    }
    return;
  }
  if (!G.done.el.hidden) { G.done.hide(); G.el.stage.dataset.state = 'play'; }
  if (!G.laid) layDown();
}

/* ---------- starting again: tap twice ---------- */
function disarmClear() {
  clearTimeout(G.armTimer);
  G.armTimer = 0;
  G.clear.classList.remove('armed');
  G.clear.querySelector('.lbl').textContent = t('startOver');
}
function tapClear() {
  if (!G.key || !G.pad.ready) return;
  if (G.armTimer) { disarmClear(); newPicture(); sfx.clear(); return; }
  if (!G.state.prints && !G.card && !G.pad.strokes) return;
  G.clear.classList.add('armed');
  G.clear.querySelector('.lbl').textContent = t('tapAgainClear');
  G.armTimer = setTimeout(disarmClear, 3000);
}
// A clean sheet: the stencil down goes, the print count and the card's ticks too; a sticker earned stays earned.
function newPicture() {
  const key = G.key;
  if (!key) return;
  G.card = null;
  G.laid = false;
  G.before = G.prev = null;
  G.pad.stencil = null;
  G.pad.clear();
  G.float.hidden = G.grip.hidden = true;
  forgetDrawing('stencil-art', 'pic:' + key);
  const was = G.state;
  G.pics[key] = { prints: 0, fin: was.fin && level().copy, more: false, spot: 0, ticks: [] };
  G.state = picState(key);
  savePics();
  G.unsaved = false;
  G.done.hide();
  G.el.stage.dataset.state = 'play';
  drawModel();
  if (level().n === 4) place('heart');
  status();
  armHint();
}
function undo() {
  if (G.laid) { if (G.pad.undo()) { sfx.swish(); status(); } return; }
  if (!G.prev) return;
  G.pad.load(G.prev);
  G.prev = null;
  const s = G.state;
  s.prints = Math.max(0, s.prints - 1);
  if (!level().copy) s.spot = Math.max(0, s.spot - 1);
  if (level().copy && G.el.stage.dataset.checked === 'ok' && s.ticks.length && !matched()) { s.ticks.pop(); drawModel(); }
  G.el.stage.dataset.checked = '';
  savePics();
  G.unsaved = true;
  saveSoon();
  sfx.swish();
  status();
}

/* ---------- keeping her picture ---------- */
function saveSoon() { clearTimeout(G.saveTimer); G.saveTimer = setTimeout(saveNow, 1200); }
function saveNow() {
  clearTimeout(G.saveTimer);
  if (!G.key || !G.unsaved || !G.pad.ready) return;
  if (G.pad.drawing) { saveSoon(); return; }
  G.unsaved = false;
  // with a stencil down, what she'd have if she lifted it now, its print counted
  const down = G.laid && G.before;
  G.el.stage.dataset.saved = keepDrawing('stencil-art', 'pic:' + G.key, down ? lifted() : G.pad) ? '1' : '0';
  if (!down) return;
  const print = judge(G.pad.canvas, G.before, G.card);
  G.kept = { ...G.state, ticks: [...G.state.ticks] };
  if (print.cover > 0.04) count(G.kept, G.card, print);
  store.set('pics', { ...G.pics, [G.key]: G.kept });
}

/* ---------- showing her how, and hints ---------- */
function later(f, ms) { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; }
function stopHint() { clearTimeout(G.hint); G.hint = 0; hideHand(); }
function armHint() {
  clearTimeout(G.hint);
  G.hint = setTimeout(() => {
    if (!G.shown || !G.key || G.pad.drawing || G.drag || G.el.stage.dataset.state !== 'play') return;
    if (!G.card) {
      if (G.hinted.has('pick')) return;
      G.hinted.add('pick');
      const first = G.stencils.querySelector('.sa-pick');
      if (first) showHand({ tap: first });
    } else if (!G.laid) { if (!G.hinted.has('card' + G.placed)) { G.hinted.add('card' + G.placed); demo(); } }
    else if (!G.hinted.has('lift')) { G.hinted.add('lift'); showHand({ tap: G.liftBtn }); }
  }, 12000);
}
// A hand: at 6+ it drags the stencil to its place on the card's picture; else it colors to and fro over the stencil.
function demo() {
  const st = G.card;
  if (!st || !G.padS || G.laid) return;
  const r = G.pad.el.getBoundingClientRect(), u = r.width / 100, lv = level();
  if (lv.copy) {
    const t = CARDS[cardIndex()].t.find(([id], i) => id === st.id && !G.state.ticks.includes(i));
    if (t && Math.hypot(t[1] - st.x, t[2] - st.y) > 3) { showHand({ drag: [G.grip, [r.left + t[1] * u, r.top + t[2] * u]], size: 64 }); return; }
  }
  const pts = [[-0.45, -0.2], [0.45, -0.1], [-0.4, 0.1], [0.45, 0.2]].map(([fx, fy]) => [r.left + (st.x + fx * st.size) * u, r.top + (st.y + fy * st.size) * u]);
  showHand({ drag: pts, size: 64 });
}

/* ---------- laying out: the paper, and beside it (or under it when the iPad is upright) the stencils and tools ---------- */
function layout() {
  if (!G || !G.shown || !G.key) return;
  const st = G.el.stage, sw = st.clientWidth, sh = st.clientHeight;
  if (!sw || !sh) return;
  const lv = level(), side = sw > sh * 1.08, sd = G.side, gap = 8, pad = 10;
  sd.classList.toggle('side', side);
  sd.classList.toggle('below', !side);
  let B = 56, mS = 0;
  if (side) {
    mS = lv.copy ? Math.min(190, Math.round(sh * 0.26)) : 0;
    const rows = 7.4;
    B = Math.max(40, Math.min(56, Math.floor((sh - 24 - (mS ? mS + 12 : 0) - 6 * 12) / rows)));
  } else {
    mS = lv.copy ? Math.min(150, Math.round(sw * 0.18)) : 0;
    B = Math.max(40, Math.min(56, Math.floor((sw - 24 - 104) / 11)));
  }
  // the stencils' grid, and the same room for the lift button and its friends when a stencil is down
  const n = (G.stencilIds || SHAPE_IDS).length, cols = side || lv.copy ? 5 : 7, rows = Math.ceil(n / cols);
  G.stencils.style.setProperty('--sa-cols', cols);
  G.picks.style.minWidth = Math.min(n, cols) * B + (Math.min(n, cols) - 1) * 8 + 'px';
  G.picks.style.minHeight = Math.max(rows * B + (rows - 1) * 8, Math.round(B * 1.75)) + 'px';
  sd.style.setProperty('--sa-s', B + 'px');
  sd.style.setProperty('--pc-s', B + 'px');
  sd.style.setProperty('--pc-gap', gap + 'px');
  if (mS !== G.modelS) { G.modelS = mS; G.modelWrap.style.width = G.modelWrap.style.height = mS + 'px'; drawModel(); }
  const cw = sd.offsetWidth, ch = sd.offsetHeight;
  let S, x, y, kx, ky;
  if (side) {
    S = Math.floor(Math.min(sh - 16 - 2 * pad, sw - cw - 40 - 2 * pad));
    const total = S + 2 * pad + 28 + cw;
    x = Math.max(8, (sw - total) / 2);
    y = (sh - S - 2 * pad) / 2;
    kx = x + S + 2 * pad + 28;
    ky = (sh - ch) / 2;
  } else {
    S = Math.floor(Math.min(sw - 16 - 2 * pad, sh - ch - 24 - 2 * pad));
    const total = S + 2 * pad + 16 + ch;
    y = Math.max(6, (sh - total) / 2);
    x = (sw - S - 2 * pad) / 2;
    kx = (sw - cw) / 2;
    ky = y + S + 2 * pad + 16;
  }
  S = Math.max(120, S);
  G.sheet.style.translate = `${x}px ${y}px`;
  G.sheet.style.width = G.sheet.style.height = S + 2 * pad + 'px';
  sd.style.translate = `${Math.round(kx)}px ${Math.round(ky)}px`;
  G.padS = S;
  G.padX = x + pad;
  G.padY = y + pad;
  G.pad.place(G.padX, G.padY, S);
  if (G.drawnPicks !== B) { G.drawnPicks = B; drawPicks(); }
  drawFloat();
}

/* ---------- words, in her language ---------- */
function words() {
  if (!G) return;
  G.pad.el.setAttribute('aria-label', tr(WORDS.sheet));
  G.model.setAttribute('aria-label', tr(WORDS.copy));
  G.undoBtn.setAttribute('aria-label', tr(WORDS.undo));
  G.fin.setAttribute('aria-label', tr(WORDS.finished));
  G.liftBtn.setAttribute('aria-label', tr(WORDS.lift));
  G.turn.setAttribute('aria-label', tr(WORDS.turn));
  G.bigger.setAttribute('aria-label', tr(WORDS.bigger));
  G.smaller.setAttribute('aria-label', tr(WORDS.smaller));
  G.stencils.querySelectorAll('.sa-pick').forEach((b) => b.setAttribute('aria-label', tr(NAMES[b.dataset.shape])));
  if (G.card) G.grip.setAttribute('aria-label', tr(level().move && !G.laid ? WORDS.grip : WORDS.lift));
  if (!G.armTimer) G.clear.querySelector('.lbl').textContent = t('startOver');
  renderBar();
}
function renderBar() {
  rankedSizes(G.sizes, LEVELS, level().n, (x) => LEVEL_ICON[LEVELS.indexOf(x)], (x) => tr(WORDS.level[LEVELS.indexOf(x)]), (n) => {
    if (n === level().n) return;
    const was = level();
    if (was.copy !== LEVELS.find((l) => l.n === n).copy) leavePicture();   // a stencil down is judged at the level it was laid
    store.set('level', n);
    renderBar();
    // 4 and 5 share her picture; 6+ has one for each card
    if (was.copy !== level().copy) openPicture();
    else {
      if (G.card && !G.laid) { G.card.size = level().copy ? COPY_SIZE : SIZES.includes(G.card.size) ? G.card.size : level().size; drawFloat(); }
      useLevel();
      status();
      layout();
      if (level().n === 4 && !G.card && G.el.stage.dataset.state === 'play' && !G.state.prints) place('heart');
    }
    armHint();
  });
}

/* ---------- the sounds ---------- */
const SCRATCH = {
  saSpray: { f: 4200, q: 0.5, vol: 0.05, dur: 0.16 }, saSponge: { f: 900, q: 0.8, vol: 0.05, dur: 0.07 }, saChalk: { f: 2600, q: 1.4, vol: 0.05, dur: 0.08 },
  crayon: { f: 1500, q: 0.7, vol: 0.05, dur: 0.1 }, marker: { f: 2400, q: 2.2, vol: 0.025, dur: 0.09 },
};
const P = '#game-stencil-art';
addGame({
  id: 'stencil-art',
  name: { en: 'Stencil Art', pt: 'Pintar com Moldes' },
  tile: { color: '#E2F4F1', art: TILE },
  css: `
    ${P} .sa-sheet { position: absolute; left: 0; top: 0; border-radius: 18px; background: var(--paper); box-shadow: var(--shadow); pointer-events: none; }
    ${P} .cpad { border-radius: 4px; overflow: hidden; }
    ${P} .sa-float, ${P} .sa-fly { position: absolute; left: 0; top: 0; pointer-events: none; }
    ${P} .sa-float { filter: drop-shadow(0 7px 6px rgba(30, 41, 68, .3)); }
    ${P} .sa-fly { z-index: 3; }
    ${P} .sa-grip { position: absolute; left: 0; top: 0; z-index: 2; width: 60px; height: 60px; border-radius: 50%; padding: 0; border: 0; cursor: grab;
      display: grid; place-items: center; background: var(--sun); color: #2A3350; box-shadow: 0 0 0 3px #2A3350, 0 6px 10px rgba(30, 41, 68, .3); touch-action: none; }
    ${P} .sa-grip svg { width: 30px; height: 30px; }
    ${P} .sa-grip.held { scale: 1.1; cursor: grabbing; }
    ${P} .sa-side { position: absolute; left: 0; top: 0; display: grid; gap: 12px 16px; align-items: center; justify-items: center; }
    ${P} .sa-side.side { grid-template-columns: auto; grid-template-areas: "model" "picks" "tools" "colors" "acts"; }
    ${P} .sa-side.below { grid-template-columns: auto auto auto; grid-template-areas: "model picks acts" "tools colors colors"; }
    ${P} .sa-side.below[data-level="4"], ${P} .sa-side.below[data-level="5"] { grid-template-areas: "picks picks acts" "tools colors colors"; }
    ${P} .sa-model { grid-area: model; position: relative; padding: 6px; border-radius: 12px; background: var(--paper); box-shadow: var(--shadow); box-sizing: content-box; rotate: -2deg; }
    ${P} .sa-model canvas { position: absolute; left: 6px; top: 6px; display: block; border-radius: 4px; }
    ${P} .sa-model .sa-ring { opacity: 0; pointer-events: none; }
    ${P} .sa-picks { grid-area: picks; position: relative; display: grid; place-items: center; }
    ${P} .sa-stencils { display: grid; grid-template-columns: repeat(var(--sa-cols, 7), var(--sa-s, 56px)); gap: 8px; }
    ${P} .sa-side.side .sa-stencils { --sa-cols: 5; }
    ${P} .sa-pick { appearance: none; border: 0; padding: 0; width: var(--sa-s, 56px); height: var(--sa-s, 56px); border-radius: 14px; background: var(--paper);
      box-shadow: var(--shadow); display: grid; place-items: center; cursor: pointer; touch-action: manipulation; transition: scale .12s ease; }
    ${P} .sa-pick:active { scale: .9; }
    ${P} .sa-pick canvas { display: block; }
    ${P} .sa-ctrl { display: flex; align-items: center; gap: 12px; }
    ${P} .sa-lift { appearance: none; border: 0; cursor: pointer; touch-action: manipulation; width: calc(var(--sa-s) * 1.75); height: calc(var(--sa-s) * 1.75); border-radius: 24px;
      display: grid; place-items: center; background: var(--sun); box-shadow: var(--gloss), 0 0 0 3px var(--ink), var(--shadow); transition: scale .12s ease; }
    ${P} .sa-lift svg { width: 72%; height: 72%; }
    ${P} .sa-lift:active { scale: .92; }
    ${P} .sa-ctrl .btn { width: var(--sa-s); height: var(--sa-s); padding: 0; border-radius: 50%; }
    ${P} .sa-ctrl .btn svg { width: 55%; height: 55%; }
    ${P} .pc-tools { grid-area: tools; --pc-cols: 5; }
    ${P} .pc-colors { grid-area: colors; --pc-cols: 6; }
    ${P} .sa-acts { grid-area: acts; display: flex; gap: 12px; align-items: center; }
    ${P} .sa-side.below .sa-acts { flex-direction: column; }
    ${P} .sa-undo { width: var(--sa-s, 56px); height: var(--sa-s, 56px); border-radius: 50%; padding: 0; }
    ${P} .sa-undo svg { width: 58%; height: 58%; }
    ${P} .sa-fin { appearance: none; border: 0; padding: 0; width: calc(var(--sa-s, 56px) * 1.2); height: calc(var(--sa-s, 56px) * 1.2); border-radius: 50%; display: grid; place-items: center;
      cursor: pointer; background: var(--sun); box-shadow: var(--gloss), 0 0 0 3px var(--ink), var(--shadow); touch-action: manipulation; transition: scale .12s ease; }
    ${P} .sa-fin:active { scale: .9; }
    ${P} .sa-fin svg { width: 76%; height: 76%; }
    ${P} .sa-clear .lbl { display: none; }
    ${P} .sa-clear.armed .lbl { display: inline; }
    ${P} .sa-clear.armed { padding: 0 12px; width: auto; }
    @media (max-width: 600px) { ${P} .bar-title h2 { visibility: hidden; } ${P} .game-tools .size { padding: 6px; } ${P} .game-tools .size span { display: none; } }
  `,
  sounds: {
    saScratch: (m, t0, tool, v) => { const s = SCRATCH[tool]; if (s) hiss(m, t0, { f: s.f * (0.9 + Math.random() * 0.2), q: s.q, vol: s.vol * (0.5 + 0.5 * v), dur: s.dur, rise: 0.02 }); },
    // a stencil laid on the paper: a soft papery pat
    saPlace: (m, t0) => { hiss(m, t0, { f: 800, q: 0.7, vol: 0.06, dur: 0.12, rise: 0.005 }); blip(m, t0, { f: 180, to: 120, vol: 0.05, dur: 0.1 }); },
    saTurn: (m, t0) => hiss(m, t0, { f: 2000, to: 3200, q: 1.5, vol: 0.04, dur: 0.14, rise: 0.02 }),
    // a target matched on the card: bells, a step higher for each
    saTick: (m, t0, n) => { bell(m, t0, penta(4 + n), 0.07); bell(m, t0 + 0.09, penta(6 + n), 0.05); },
  },
  build(el) {
    G = {
      el, shown: false, key: null, state: null, pics: null, tok: null, card: null, laid: false, before: null, prev: null, used: new Set(), drag: null,
      timers: new Set(), hint: 0, hinted: new Set(), said: new Set(), armTimer: 0, saveTimer: 0, unsaved: false, lastSound: 0, lastNudge: -1e9,
      padS: 0, padX: 0, padY: 0, modelS: 0, flying: new Set(), stencilIds: null, drawnPicks: 0, placed: 0,
    };
    el.stage.innerHTML = `<div class="sa-sheet"></div>
      <div class="sa-side">
        <div class="sa-model" hidden><canvas class="sa-copy" role="img"></canvas><canvas class="sa-ring"></canvas></div>
        <div class="sa-picks"><div class="sa-stencils" role="group"></div>
          <div class="sa-ctrl" hidden><button class="sa-lift" type="button">${LIFT_ICON}</button>
            <button class="btn sa-turn" type="button">${TURN_ICON}</button><button class="btn sa-smaller" type="button">${ICON.minus}</button><button class="btn sa-bigger" type="button">${ICON.plus}</button></div></div>
        <div class="sa-acts"><button class="btn sa-undo" type="button">${UNDO_ICON}</button><button class="sa-fin" type="button" hidden>${DONE_ICON}</button></div>
      </div>
      <canvas class="sa-float" hidden></canvas><button class="sa-grip" type="button" hidden></button>`;
    G.sheet = el.stage.querySelector('.sa-sheet');
    G.side = el.stage.querySelector('.sa-side');
    G.modelWrap = el.stage.querySelector('.sa-model');
    G.model = el.stage.querySelector('.sa-copy');
    G.ring = el.stage.querySelector('.sa-ring');
    G.stencils = el.stage.querySelector('.sa-stencils');
    G.picks = el.stage.querySelector('.sa-picks');
    G.ctrl = el.stage.querySelector('.sa-ctrl');
    G.liftBtn = el.stage.querySelector('.sa-lift');
    G.turn = el.stage.querySelector('.sa-turn');
    G.smaller = el.stage.querySelector('.sa-smaller');
    G.bigger = el.stage.querySelector('.sa-bigger');
    G.undoBtn = el.stage.querySelector('.sa-undo');
    G.fin = el.stage.querySelector('.sa-fin');
    G.float = el.stage.querySelector('.sa-float');
    G.grip = el.stage.querySelector('.sa-grip');
    const pad = G.pad = colorPad();
    el.stage.insertBefore(pad.el, G.side);
    G.box = pencilCase({
      tools: TOOLS, colors: COLORS, tool: keptTool(), color: keptColor(),
      pick({ tool, color, by }) {
        pad.tool = tool;
        pad.color = color;
        toolSize();
        store.set('tool', tool);
        store.set('color', color);
        if (by === 'color') { const nm = paletteName(color); if (nm) say(nm); }
      },
    });
    pad.tool = G.box.tool;
    pad.color = G.box.color;
    G.side.insertBefore(G.box.tools, G.side.querySelector('.sa-acts'));
    G.side.insertBefore(G.box.colors, G.side.querySelector('.sa-acts'));
    pad.onStart = () => { stopHint(); disarmClear(); G.used.add(pad.color); };
    pad.onStroke = () => { G.unsaved = true; saveSoon(); status(); armHint(); };
    el.stage.addEventListener('pointerdown', guard, true);
    pad.el.addEventListener('pointermove', (e) => {
      if (!pad.drawing || e.timeStamp - G.lastSound < 85) return;
      const v = Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 14);
      G.lastSound = e.timeStamp;
      sfx.saScratch(pad.tool, v);
    });
    G.stencils.addEventListener('click', (e) => { const b = e.target.closest('.sa-pick'); if (b) pickStencil(b.dataset.shape); });
    G.liftBtn.addEventListener('click', () => lift());
    G.turn.addEventListener('click', turnCard);
    G.bigger.addEventListener('click', () => sizeCard(1));
    G.smaller.addEventListener('click', () => sizeCard(-1));
    G.undoBtn.addEventListener('click', undo);
    G.fin.addEventListener('click', finish);
    G.grip.addEventListener('pointerdown', gripDown);
    G.grip.addEventListener('pointermove', gripMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => G.grip.addEventListener(type, gripUp));
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes sa-sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    G.clear = document.createElement('button');
    G.clear.type = 'button';
    G.clear.className = 'btn has-lbl sa-clear';
    G.clear.innerHTML = `${ICON.reset}<span class="lbl"></span>`;
    G.clear.dataset.tAria = 'startOver';
    G.clear.addEventListener('click', tapClear);
    el.tools.append(G.sizes, G.clear);
    G.done = donePanel(el.tray, [
      { label: WORDS.newPic, icon: 'arrow', primary: true, onClick: () => { if (level().copy) { store.set('card', (cardIndex() + 1) % CARDS.length); openPicture(); } else newPicture(); } },
      { label: WORDS.keep, onClick: () => { G.done.hide(); G.el.stage.dataset.state = 'play'; status(); } },
    ]);
    const primary = G.done.el.querySelector('.btn.primary span');
    const doneWords = () => { if (primary) primary.textContent = tr(level().copy ? WORDS.nextCard : WORDS.newPic); };
    G.doneWords = doneWords;
    onLang(doneWords);
    words();
    onLang(words);
  },
  show() {
    G.shown = true;
    renderBar();
    openPicture();
  },
  hide() {
    if (!G) return;
    leavePicture();
    G.shown = false;
    G.timers.forEach((id) => clearTimeout(id));
    G.timers.clear();
    stopHint();
    clearTimeout(G.saveTimer);
    G.flying.forEach((cv) => { cv.getAnimations().forEach((a) => a.cancel()); cv.remove(); });
    G.flying.clear();
    G.drag = null;
    G.before = G.prev = null;
    G.pad.free();
    G.padS = 0;
    for (const cv of [G.float, G.model, G.ring]) cv.width = cv.height = 0;
    G.modelS = 0;
  },
  layout() { layout(); },
  away() {
    if (!G.key) return;
    G.pad.cancel();
    if (G.drag) { G.drag = null; G.grip.classList.remove('held'); }
    saveNow();
  },
  back() {
    if (G.key && G.pad.ready && G.pad.lost()) {
      const key = G.key, tok = G.tok;
      G.pad.enabled = false;
      if (G.laid && G.kept) G.pics[key] = G.state = G.kept;   // the kept drawing has the print of the stencil that was down
      G.card = null;
      G.laid = false;
      G.before = G.prev = null;
      loadDrawing(keptDrawing('stencil-art', 'pic:' + key)).then((img) => {
        if (G.tok !== tok || G.key !== key) return;
        G.pad.load(img);
        G.pad.enabled = true;
        drawModel();
        status();
        drawFloat();
        if (matched() && !G.state.fin) matchCard();
      });
    }
  },
});
