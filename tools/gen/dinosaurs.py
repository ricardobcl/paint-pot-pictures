"""Dinosaurs shelf: a baby in its egg, a long neck eating leaves, a stegosaurus, a triceratops family, a valley
and a big prehistoric world. Friendly faces only."""
import math, random, sys
from shapes import *
from royal import INK

pics = []


def _frame(cx, cy, s, d):
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    return X, Y, P


def _put(p, s, shape, col, size, inside=None):
    """A part about size*s across: a section when it's big enough to tap at the picture's grid, else a detail."""
    if col is None: return
    if size * s >= 1100 / p.d["res"]: p.add(shape, col, inside=inside)
    else: p.dec(dict(shape, **({"in": inside} if inside else {})), p.colors[col - 1])


def _eye(p, x, y, s, r=2.0, d=1):
    p.dec(ell(x, y, 0.82 * r * s, r * s), INK)
    p.dec(circ(x + d * 0.3 * r * s, y - 0.42 * r * s, 0.36 * r * s), "#FFFFFF")


def _leg(P, x, top, bottom, w):
    """A round-toed leg as a closed shape, from top down to bottom, w wide."""
    h = w / 2
    return blob(P([(x - h, top), (x - h - 0.4, bottom - 3), (x - h + 0.6, bottom), (x + h - 0.6, bottom),
                   (x + h + 0.4, bottom - 3), (x + h, top)]), 3)


def _toes(p, P, s, x, bottom, w, col):
    for k in (-1, 0, 1):
        (a, b), = P([(x + k * w * 0.27, bottom - 0.9)])
        p.dec(ell(a, b, 0.75 * s, 0.6 * s), col)


def sauropod(p, cx, cy, s, c, d=1, neck=((14, -4), (21, -20), (25, -35), (28, -45)), spots=True):
    """A long-necked dinosaur standing side on; (cx, cy) is the middle of its body, which is 44*s long without the
    neck and tail, and its feet stand 23*s below. neck is the neck's centre line from the shoulder, in body units;
    the head sits on its end. c maps body, dark (the far legs), belly, spot and cheek. d=-1 faces left."""
    X, Y, P = _frame(cx, cy, s, d)
    for x in (-9, 14):
        p.add(_leg(P, x, 2, 21.5, 7), c["dark"])
    tail, _ = tube(P([(-16, -2), (-30, 2), (-42, 8), (-55, 9)]), [w * s for w in (15, 10, 5, 1.8)])
    p.add(tail, c["body"])
    neck_shape, _ = tube(P(list(neck)), [w * s for w in (14, 10, 8.4, 8)])
    p.add(neck_shape, c["body"])
    hx, hy = neck[-1]
    p.add(ell(X(hx + 4), Y(hy - 1), 9 * s, 6.2 * s, -6 * d), c["body"])
    body = ell(X(0), Y(0), 22 * s, 14 * s)
    p.add(body, c["body"])
    p.add(ell(X(3), Y(8), 16 * s, 6 * s), c["belly"], inside=body)
    if spots:
        for a, b, r in [(-13, -6, 3.2), (-3, -10, 3.8), (7, -8, 3), (-20, 0, 2.2), (13, -2, 2.2)]:
            if 2 * r * s >= 1100 / p.d["res"]:  # spots too small to tap are left out
                p.add(circ(X(a), Y(b), r * s), c["spot"], inside=body)
    for x in (-15, 8):
        p.add(_leg(P, x, 4, 23, 8), c["body"])
        _toes(p, P, s, x, 23, 8, "#FFF4DC")
    _put(p, s, circ(X(hx + 7), Y(hy + 1.6), 2 * s), c.get("cheek"), 4)
    _eye(p, X(hx + 3.5), Y(hy - 3), s, 1.9, d)
    p.dec(line(flat(P(arc(hx + 8.5, hy - 0.5, 4, 2.4, 20, 150, 8))), 0.6 * s), INK)
    p.dec(circ(X(hx + 11.6), Y(hy - 3.2), 0.5 * s), INK)


def stegosaurus(p, cx, cy, s, c, d=1):
    """A stegosaurus standing side on; (cx, cy) is the middle of its body, about 44*s long without the tail, its feet
    18*s below. c maps body, dark (far legs), belly, spike (tail spikes) and plates, a list of paints for the back
    plates in turn, and optionally cheek. d=-1 faces left."""
    X, Y, P = _frame(cx, cy, s, d)
    for x in (-11, 9):
        p.add(_leg(P, x, 2, 17, 7), c["dark"])
    for (a, b), deg in [((-40, -12), -150), ((-42, -15), -110), ((-44.5, -17.5), -165), ((-45, -19), -120)]:
        tip = at(a, b, 6.5, deg)
        base = [at(a, b, 1.6, deg + 90), at(a, b, 1.6, deg - 90)]
        p.add(polyp(P([base[0], tip, base[1]])), c["spike"])
    tail, _ = tube(P([(-16, -2), (-28, -4), (-38, -10), (-44, -17)]), [w * s for w in (12, 8, 5, 2.4)])
    p.add(tail, c["body"])
    back = smooth([(-19, -7), (-10, -15), (2, -17), (12, -13), (19, -5)], False, 8)
    n = len(back)
    for k, (h, t) in enumerate([(6, 0.06), (8.5, 0.2), (10.5, 0.35), (11.5, 0.5), (10.5, 0.65), (8.5, 0.8), (6, 0.93)]):
        i = min(n - 2, int(t * (n - 1)))
        (x0, y0), (x1, y1) = back[i], back[i + 1]
        ln = math.hypot(x1 - x0, y1 - y0) or 1
        tx, ty = (x1 - x0) / ln, (y1 - y0) / ln
        nx, ny = ty, -tx
        bx, by = x0, y0
        w = h * 0.78
        pts = [(bx - tx * w * 0.5 - nx * 2, by - ty * w * 0.5 - ny * 2), (bx - tx * w * 0.55 + nx * h * 0.45, by - ty * w * 0.55 + ny * h * 0.45),
               (bx + nx * h, by + ny * h), (bx + tx * w * 0.55 + nx * h * 0.45, by + ty * w * 0.55 + ny * h * 0.45),
               (bx + tx * w * 0.5 - nx * 2, by + ty * w * 0.5 - ny * 2)]
        p.add(blob(P(pts), 4), c["plates"][k % len(c["plates"])])
    neck, _ = tube(P([(15, -2), (22, 1), (27, 2.5)]), [w * s for w in (11, 8, 7)])
    p.add(neck, c["body"])
    p.add(ell(X(29.5), Y(2), 7.2 * s, 5.4 * s, 8 * d), c["body"])
    body = blob(P([(-22, 3), (-19, -7), (-10, -15), (2, -17), (12, -13), (19, -5), (21, 4), (12, 9), (-12, 9)]), 5)
    p.add(body, c["body"])
    p.add(ell(X(-1), Y(7.5), 16 * s, 4.6 * s), c["belly"], inside=body)
    for x, top, w in [(-15, 3, 8), (6, 4, 7.5)]:
        p.add(_leg(P, x, top, 19, w), c["body"])
        _toes(p, P, s, x, 19, w, "#FFF4DC")
    _put(p, s, circ(X(31), Y(4.6), 1.7 * s), c.get("cheek"), 3.4)
    _eye(p, X(30), Y(0), s, 1.7, d)
    p.dec(line(flat(P(arc(33, 3, 3, 1.8, 20, 150, 8))), 0.5 * s), INK)
    p.dec(circ(X(35.8), Y(0.6), 0.4 * s), INK)


def frond(x, y, length, deg, w, bend=12, teeth=9):
    """A fern frond growing from (x, y), length long and up to w wide, leaving at angle deg and curling by bend."""
    pts = []
    for i in range(teeth * 2 + 1):
        t = i / (teeth * 2)
        a = math.radians(deg + bend * t * t)
        pts.append((x + math.cos(a) * length * t, y + math.sin(a) * length * t, a))
    left, right = [], []
    for i, (px, py, a) in enumerate(pts):
        t = i / (len(pts) - 1)
        half = w / 2 * math.sin(math.pi * min(1, t * 1.15)) ** 0.8 * (1 - 0.35 * t) * (1 if i % 2 else 0.5)
        if i == 0: half = w * 0.12
        nx, ny = -math.sin(a), math.cos(a)
        left.append((px + nx * half, py + ny * half))
        right.append((px - nx * half, py - ny * half))
    return polyp(left + right[::-1])


def fern(p, x, y, size, col, spread=(-150, -120, -90, -60, -30)):
    """A fern plant: fronds fanning up from (x, y), the middle one size long."""
    for deg in spread:
        ln = size * (1 - abs(deg + 90) / 200)
        p.add(frond(x, y, ln, deg, size * 0.32, bend=14 if deg > -90 else -14), col)


def volcano(p, x, y, w, h, rock, lava, smoke, puffs=True):
    """A volcano standing on (x, y), w wide at the bottom and h tall, with lava running down and smoke above."""
    top = w * 0.14
    p.add(blob([(x - w / 2, y), (x - w * 0.2, y - h * 0.6), (x - top, y - h), (x + top, y - h), (x + w * 0.22, y - h * 0.55), (x + w / 2, y)], 3), rock)
    p.add(blob([(x - top * 0.9, y - h + 0.4), (x - top * 0.4, y - h * 0.8), (x - top * 1.2, y - h * 0.55), (x - top * 0.2, y - h * 0.5),
                (x + top * 0.3, y - h * 0.72), (x + top * 1.0, y - h * 0.6), (x + top * 0.5, y - h * 0.85), (x + top * 0.9, y - h + 0.4)], 4), lava)
    if puffs:
        for dx, dy, r in [(0.0, -1.1, 0.08), (0.08, -1.24, 0.1), (0.2, -1.42, 0.13)]:
            p.add(circ(x + dx * w, y + dy * h, r * w), smoke)


def triceratops(p, cx, cy, s, c, d=1, baby=False):
    """A triceratops standing side on; (cx, cy) is the middle of its body, about 36*s long without the head, its feet
    18*s below. c maps body, dark (far legs), frill and horn (horns and beak), and optionally spot (dots on the frill)
    and cheek. A baby has stubby horns. d=-1 faces left."""
    X, Y, P = _frame(cx, cy, s, d)
    for x in (-10, 8):
        p.add(_leg(P, x, 2, 17, 7), c["dark"])
    tail, _ = tube(P([(-15, 0), (-24, 3), (-31, 5)]), [w * s for w in (10, 5.5, 1.8)])
    p.add(tail, c["body"])
    p.add(blob(P([(-19, 2), (-17, -7), (-7, -12), (5, -12), (13, -7), (15, 4), (8, 10), (-10, 10)]), 5), c["body"])
    for x, top, w in [(-14, 3, 8.4), (5, 4, 8.4)]:
        p.add(_leg(P, x, top, 19, w), c["body"])
        _toes(p, P, s, x, 19, w, "#FFF4DC")
    r0 = 9.5 if baby else 12
    p.add(circ(X(15), Y(-9), r0 * s), c["frill"])
    if c.get("spot"):
        for k in range(5):
            (fx, fy), = P([at(15, -9, r0 * 0.7, -160 + k * 30)])
            _put(p, s, circ(fx, fy, 1.8 * s), c["spot"], 3.6)
    hl = 0.45 if baby else 1
    for dx, lean in ((-0.8, -1.5), (1.6, 1)):
        bx, by = 22 + dx, -8
        _put(p, s, blob(P([(bx - 2.4, by + 0.5), (bx + 4 * hl + lean, by - 7 * hl), (bx + 7 * hl + 1 + lean, by - 11 * hl - 1), (bx + 2.8, by - 0.4)]), 3),
             c["horn"], 5 * hl)
    p.add(blob(P([(15, -5), (21, -9.5), (29, -7.5), (34.5, -1), (31.5, 5), (22, 7), (16, 4)]), 4), c["body"])
    p.add(blob(P([(31.4, -4), (36, 0), (32.4, 4.2), (30.6, 0)]), 3), c["horn"])
    nh = 0.5 if baby else 1
    _put(p, s, polyp(P([(27.8, -6.6), (30 + 1.4 * nh, -7 - 5 * nh), (31.6, -5.2)])), c["horn"], 3 * nh)
    _put(p, s, circ(X(25.5), Y(1.6), 1.8 * s), c.get("cheek"), 3.6)
    _eye(p, X(24), Y(-2.6), s, 2 if baby else 1.8, d)
    p.dec(line(flat(P(arc(28, 2, 3.4, 2, 30, 150, 8))), 0.55 * s), INK)


def pterosaur(p, cx, cy, s, c, d=1, flap=0):
    """A pterosaur flying, wings spread; (cx, cy) is its body, the wings about 50*s across. c maps body, wing and
    crest. flap lifts the wing tips (0 to 1). d=-1 looks left."""
    X, Y, P = _frame(cx, cy, s, d)
    up = -8 * flap
    for sx in (-1, 1):
        p.add(blob(P([(sx * 2, -2), (sx * 10, -7 + up * 0.5), (sx * 25, -5 + up), (sx * 18, 0 + up * 0.4), (sx * 11, 3), (sx * 3, 3)]), 3), c["wing"])
    p.add(ell(X(0), Y(0), 4.2 * s, 6 * s), c["body"])
    p.add(polyp(P([(-1, -9.5), (-8, -12), (-2, -6)])), c["crest"])
    p.add(circ(X(0.5), Y(-8), 3.6 * s), c["body"])
    p.add(polyp(P([(2.5, -9.6), (12, -7), (2.5, -6)])), c["crest"])
    _eye(p, X(1.4), Y(-8.8), s, 1.1, d)


def trex(p, cx, cy, s, c, d=1, silly=False):
    """A friendly T-rex standing side on; (cx, cy) is its hips, its feet 20*s below and its head 36*s above.
    c maps body, dark (far leg), belly and spot, and optionally cheek and tongue. silly sticks its tongue out and
    waves its tiny arms. d=-1 faces left."""
    X, Y, P = _frame(cx, cy, s, d)
    p.add(ell(X(-1), Y(7), 5.5 * s, 7.5 * s, -10 * d), c["dark"])
    p.add(blob(P([(-4, 12), (-1, 19), (5, 20.5), (6, 18), (2, 16), (1, 11)]), 3), c["dark"])
    tail, _ = tube(P([(-4, 2), (-16, 6), (-28, 9), (-37, 7)]), [w * s for w in (13, 9, 4.4, 1.6)])
    p.add(tail, c["body"])
    body = blob(P([(-8, 4), (-8, -8), (-3, -18), (4, -23), (11, -19), (11, -7), (6, 6), (-3, 9)]), 5)
    p.add(body, c["body"])
    p.add(ell(X(6.5), Y(-6), 4.6 * s, 10 * s, 14 * d), c["belly"], inside=body)
    for a, b, r in [(-4, -12, 2.2), (-1, -18, 2), (-6, -3, 2)]:
        _put(p, s, circ(X(a), Y(b), r * s), c["spot"], 2 * r, inside=body)
    head = blob(P([(2, -27), (6, -35), (16, -37), (26, -34), (30, -27.5), (27, -22), (17, -20), (6, -21)]), 5)
    p.add(head, c["body"])
    if silly:
        _put(p, s, blob(P([(22.5, -23.5), (27, -23), (27.6, -18.6), (25, -17.6), (23, -19.5)]), 3), c.get("tongue"), 4)
    for a, b, r in [(12, -34, 1.8), (6, -31, 1.5)]:
        _put(p, s, circ(X(a), Y(b), r * s), c["spot"], 2 * r, inside=head)
    arms = [[(9, -13), (13, -16), (15, -19)], [(8, -11), (13, -12), (16, -14)]] if silly else \
           [[(9, -13), (13, -12), (14.5, -9)], [(8, -11), (12, -9.5), (13, -7)]]
    for pts in arms:
        _put(p, s, curve(P(pts), 2.4 * s, 4), c["body"], 2.4)
    p.add(ell(X(0), Y(5), 7 * s, 9 * s, 10 * d), c["body"])
    p.add(blob(P([(-3, 11), (0, 19), (7, 21), (8, 18.4), (4, 16.6), (4, 11)]), 3), c["body"])
    _toes(p, P, s, 5.4, 20.6, 5, "#FFF4DC")
    _put(p, s, circ(X(20), Y(-25.4), 2 * s), c.get("cheek"), 4)
    _eye(p, X(15.5), Y(-30), s, 2.1, d)
    p.dec(line(flat(P([(26.5, -32.6), (27.6, -32.2)])), 0.7 * s), INK)
    p.dec(curve(P([(13, -24.5), (18, -22.6), (24, -23), (28.5, -25)]), 0.7 * s, 4), INK)


def palm(p, x, y, h, lean, trunk, leaves, nut=None, size=1):
    """A palm tree standing on (x, y), h tall, its top lean units to the side; leaves is a list of paints."""
    tx, ty = x + lean, y - h
    t, pts = tube([(x, y), (x + lean * 0.15, y - h * 0.4), (x + lean * 0.55, y - h * 0.78), (tx, ty)],
                  [3.8 * size, 3.2 * size, 2.7 * size, 2.4 * size])
    p.add(t, trunk)
    for i in range(2, len(pts) - 2, 3):
        (ax, ay), (bx, by) = pts[i - 1], pts[i + 1]
        ln = math.hypot(bx - ax, by - ay) or 1
        nx, ny = -(by - ay) / ln, (bx - ax) / ln
        cx_, cy_ = pts[i]
        w = 1.5 * size
        p.dec(line([cx_ - nx * w, cy_ - ny * w, cx_ + nx * w, cy_ + ny * w + 0.6], 0.35 * size), "#8A5C36")
    for k, (deg, bend) in enumerate([(-170, -50), (-135, -45), (-100, -30), (-70, 30), (-35, 45), (-5, 50)]):
        p.add(frond(tx, ty, 15 * size, deg, 5.4 * size, bend=bend, teeth=8), leaves[k % len(leaves)])
    if nut:
        for dx, dy in [(-1.6, 1.4), (1.4, 1.6), (0, 2.8)]:
            p.add(circ(tx + dx * size, ty + dy * size, 1.5 * size), nut)


def nest(p, x, y, w, straw, eggs):
    """A nest w wide sitting on (x, y), holding eggs: a list of (shell paint, spot paint or None)."""
    n = len(eggs)
    for k, (shell, spot) in enumerate(eggs):
        ex = x + (k - (n - 1) / 2) * w * 0.26
        egg = ell(ex, y - w * 0.2, w * 0.13, w * 0.17)
        p.add(egg, shell)
        if spot:
            for dx, dy, r in [(-0.04, -0.26, 0.035), (0.05, -0.18, 0.03), (-0.02, -0.11, 0.028)]:
                p.dec(dict(circ(ex + dx * w, y + dy * w, r * w), **{"in": egg}), spot)
    p.add(blob([(x - w / 2, y - w * 0.12), (x - w * 0.3, y - w * 0.02), (x, y), (x + w * 0.3, y - w * 0.02), (x + w / 2, y - w * 0.12),
                (x + w * 0.42, y + w * 0.08), (x, y + w * 0.14), (x - w * 0.42, y + w * 0.08)], 4), straw)
    for k in range(5):
        x0 = x - w * 0.4 + k * w * 0.18
        p.dec(line([x0, y + w * 0.03, x0 + w * 0.12, y + w * 0.07], 0.4), "#8A5C36")


def mountains(p, peaks, base, col, snow=None):
    """A mountain range: peaks is a list of (x, y) tops, the range standing on y = base."""
    pts = [(-4, base)]
    for i, (x, y) in enumerate(peaks):
        if i: pts.append(((peaks[i - 1][0] + x) / 2, (peaks[i - 1][1] + y) / 2 + 9))
        pts.append((x, y))
    pts += [(104, base)]
    p.add(polyp(pts), col)
    if snow:
        for x, y in peaks:
            p.add(polyp([(x - 4.4, y + 5), (x, y - 0.2), (x + 4.4, y + 5), (x + 2, y + 3.6), (x, y + 5.4), (x - 2, y + 3.6)]), snow)


# ---------- Dino Egg ----------
p = Pic("dino-egg", "Dino Egg", 1, 20, 240)
sky = p.pal("#E3F4FF")
twigs = p.pal("#D9A66B")
shell = p.pal("#FFF6E0")
blue = p.pal("#8FD0F5")
dino = p.pal("#8EDB6E")
pink = p.pal("#FF9EB8")
yel = p.pal("#FFD84D")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r, deg in [(13, 15, 7, -10), (88, 13, 6, 12), (89, 50, 5, 0), (10, 55, 5, 8)]:
    p.add(rstar(x, y, r, r * 0.5, deg), yel)
# the nest
p.add(blob([(4, 84), (20, 74), (50, 72), (80, 74), (96, 84), (86, 96), (50, 99), (14, 96)], 5), twigs)
for x0, y0, x1, y1 in [(10, 84, 26, 80), (30, 92, 46, 88), (56, 93, 72, 89), (74, 82, 90, 85), (16, 91, 24, 94), (80, 92, 88, 89)]:
    p.dec(line([x0, y0, x1, y1], 1), "#B07E45")
# the baby, its head out of the egg
p.add(circ(50, 42, 17), dino)
for sx in (-1, 1):
    p.add(circ(50 + sx * 10.5, 48.5, 3.4), pink)
    _eye(p, 50 + sx * 6.5, 40, 1, 3, sx)
p.dec(line(flat(arc(50, 48, 5, 3.4, 20, 160, 8)), 1.2), INK)
p.dec(circ(47.6, 44.6, 0.7), INK)
p.dec(circ(52.4, 44.6, 0.7), INK)
# the bottom of the egg, broken along a zigzag
crack = polyp([(0, 57), (10, 52), (18, 58), (26, 51), (34, 58), (42, 51), (50, 58), (58, 51), (66, 58), (74, 51),
               (82, 58), (90, 52), (100, 57), (100, 100), (0, 100)])
egg = ell(50, 62, 27, 30)
p.add(egg, shell, inside=crack)
for x, y, r in [(36, 70, 4.5), (52, 78, 5), (65, 67, 4), (42, 85, 3.6), (63, 84, 3.4)]:
    p.add(circ(x, y, r), blue, inside=egg)
# little hands on the rim
for sx in (-1, 1):
    p.add(ell(50 + sx * 15, 55.5, 5, 3.6, sx * 15), dino)
    for k in (-1, 1):
        p.dec(line([50 + sx * 15 + k * 1.6, 52.6, 50 + sx * 15 + k * 1.8, 54.2], 0.9), "#FFFFFF")
# the top of the shell, sitting on its head like a hat
cap = arc(50, 30, 15, 13, 180, 360, 14) + [(65, 30), (61, 26), (57, 31), (53, 26), (49, 31), (45, 26), (41, 31), (37, 26)]
p.add(polyp(turn(cap, 50, 27, -14)), shell)
p.add(circ(*turn([(50, 21)], 50, 27, -14)[0], 3.4), blue)
pics.append(p)

# ---------- Long Neck ----------
p = Pic("long-neck", "Long Neck", 2, 18, 240)
sky = p.pal("#CFEFFF")
grass = p.pal("#A8E07E")
leaves = p.pal("#4FB35E")
bark = p.pal("#9A6B4A")
yel = p.pal("#FFD84D")
body = p.pal("#FFB55C")
belly = p.pal("#FFE7B0")
dark = p.pal("#EE8A3C")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(12, 13, 8), yel)
p.add(blob([(-4, 84), (30, 80), (64, 83), (104, 79), (104, 104), (-4, 104)]), grass)
# the tree
p.add(blob([(80, 92), (82, 70), (83, 40), (88, 30), (92, 40), (93, 70), (96, 92)], 3), bark)
p.add(blob([(74, 16), (78, 4), (90, -6), (106, -6), (106, 36), (96, 42), (84, 38), (76, 28)], 5), leaves)
sauropod(p, 32, 66, 1, dict(body=body, dark=dark, belly=belly, spot=dark), neck=((14, -4), (21, -20), (26, -36), (30, -45)))
# a leafy twig in its mouth
p.dec(line([72, 24.5, 70.5, 29], 1.1), "#3E8A4A")
p.add(ell(70, 32, 2.8, 5, 18), leaves)
pics.append(p)

# ---------- Stegosaurus ----------
p = Pic("stegosaurus", "Stegosaurus", 3, 10.5, 480)
sky = p.pal("#D4F0FF")
white = p.pal("#FFFFFF")
rock = p.pal("#B49A8A")
orange = p.pal("#FFA94D")
yel = p.pal("#FFD84D")
pink = p.pal("#FF8FB2")
meadow = p.pal("#B5E07E")
fernc = p.pal("#4FA85A")
body = p.pal("#6DC3C8")
dark = p.pal("#4A9FAE")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(14, 14, 8), yel)
for x, y in [(36, 16), (60, 10)]:
    for dx, dy, r in [(-5, 1, 3.6), (0, -1.5, 4.8), (5, 1, 3.6)]:
        p.add(circ(x + dx, y + dy, r), white)
    p.add(ell(x, y + 2.4, 8.6, 2.6), white)
volcano(p, 84, 56, 30, 24, rock, orange, white)
p.add(blob([(-4, 60), (20, 55), (46, 58), (70, 54), (104, 57), (104, 104), (-4, 104)], 5), meadow)
for x, y, sz in [(6, 66, 10), (96, 64, 9)]:
    fern(p, x, y, sz, fernc)
stegosaurus(p, 55, 68, 1.1, dict(body=body, dark=dark, belly=yel, spike=yel, plates=[pink, orange, yel]))
for x, y, sz in [(10, 100, 17), (36, 102, 12), (66, 102, 13), (90, 102, 16)]:
    fern(p, x, y, sz, fernc)
for x, y, c in [(22, 92, pink), (50, 94, yel), (80, 90, pink)]:
    for k in range(5):
        p.add(circ(*at(x, y, 2.2, -90 + k * 72), 1.7), c)
    p.add(circ(x, y, 1.3), orange)
pics.append(p)

# ---------- Triceratops Family ----------
p = Pic("triceratops", "Triceratops Family", 4, 9, 480)
sky = p.pal("#CDEBFF", "#ECF8FF")
hill = p.pal("#A9D9A0", "#8CC88A")
lake = p.pal("#8DD0F2", "#62B4E4")
ground = p.pal("#C6E88E", "#ACD56E")
mom = p.pal("#F4A55E")
momdark = p.pal("#DD8340")
frillc = p.pal("#EF6E6E")
cream = p.pal("#FFF1D0")
babyb = p.pal("#86CBEF")
babyy = p.pal("#FFD45C")
rock = p.pal("#CBC4BC", "#A59D95")
fernc = p.pal("#4FA85A")
white = p.pal("#FFFFFF")
wing = p.pal("#B9A6EE")
p.add(rect(0, 0, 100, 56), band=bline(sky, 2, 0, 0, 0, 50, 0.04))
p.add(circ(86, 12, 7.5), babyy)
for x, y in [(22, 14), (58, 22)]:
    for dx, dy, r in [(-5, 1, 3.4), (0, -1.5, 4.6), (5, 1, 3.4)]:
        p.add(circ(x + dx, y + dy, r), white)
    p.add(ell(x, y + 2.4, 8.4, 2.6), white)
p.add(blob([(-4, 50), (8, 38), (24, 42), (40, 34), (58, 40), (76, 33), (92, 39), (104, 36), (104, 56), (-4, 56)], 5), hill)
p.add(blob([(-4, 54), (14, 46), (34, 49), (54, 45), (74, 48), (104, 44), (104, 58), (-4, 58)], 5), hill + 1)
p.add(blob([(-4, 54), (30, 52), (70, 53), (104, 51), (104, 66), (60, 64), (20, 66), (-4, 65)], 5), band=bline(lake, 2, 0, 52, 0, 66, 0.05))
for x, y, w in [(7, 58, 6), (89, 55, 6), (95, 60, 4)]:
    p.dec(line([x - w / 2, y, x + w / 2, y], 0.6), "#FFFFFF")
p.add(blob([(-4, 64), (24, 62), (60, 64), (104, 61), (104, 104), (-4, 104)], 5), band=bline(ground, 2, 0, 64, 0, 100, 0.05))
pterosaur(p, 34, 26, 0.7, dict(body=frillc, wing=wing, crest=babyy), d=-1, flap=0.4)
for x, y in [(70, 72), (96, 70)]:
    fern(p, x, y, 10, fernc)
triceratops(p, 42, 66, 1.05, dict(body=mom, dark=momdark, frill=frillc, horn=cream, spot=babyy, cheek=frillc))
triceratops(p, 82, 86, 0.55, dict(body=babyb, dark=babyb, frill=babyy, horn=cream, cheek=frillc), d=-1, baby=True)
triceratops(p, 15, 86, 0.5, dict(body=babyy, dark=babyy, frill=babyb, horn=cream, cheek=frillc), baby=True)
for x, y, rx, ry, k in [(46, 94, 7, 4.5, 0), (55, 96, 5, 3.4, 1), (64, 90, 3.6, 2.6, 0)]:
    p.add(ell(x, y, rx, ry), rock + k)
for x, y, sz in [(3, 102, 11), (98, 102, 12), (34, 102, 9)]:
    fern(p, x, y, sz, fernc)
pics.append(p)

# ---------- Dino Valley ----------
p = Pic("dino-valley", "Dino Valley", 5, 8, 600)
sky = p.pal("#BFE6FF", "#D9F1FF", "#F0FAFF")
yel = p.pal("#FFD84D")
white = p.pal("#FFFFFF")
mtn = p.pal("#BDB8EA", "#A29DDC")
rock = p.pal("#CDBBA8", "#B29F8C", "#937F6E")
water = p.pal("#A8E0F7", "#6CC3EE")
ground = p.pal("#CDEB9A", "#B3DD7A", "#98CC5E")
trunk = p.pal("#B07D4F")
palms = [p.pal("#3FA45A"), p.pal("#62C46C")]
fernc = p.pal("#2F8A4A")
neck = p.pal("#FFB55C")
neckdark = p.pal("#EE8A3C")
rex = p.pal("#F2735E")
rexdark = p.pal("#D9584A")
rexbelly = p.pal("#FFD0B8")
steg = p.pal("#6DC3C8")
stegdark = p.pal("#4A9FAE")
pink = p.pal("#FF8FB2")
orange = p.pal("#FFA94D")
straw = p.pal("#C98F55")
shell = p.pal("#FFF6E0")
wing = p.pal("#B9A6EE")
p.add(rect(0, 0, 100, 60), band=bline(sky, 3, 0, 0, 0, 44, 0.04))
p.add(circ(80, 12, 7), yel)
for x, y in [(46, 10), (14, 22)]:
    for dx, dy, r in [(-5, 1, 3.2), (0, -1.4, 4.4), (5, 1, 3.2)]:
        p.add(circ(x + dx, y + dy, r), white)
    p.add(ell(x, y + 2.2, 8, 2.4), white)
mountains(p, [(36, 26), (58, 20), (80, 28), (98, 22)], 52, mtn, white)
mountains(p, [(46, 36), (70, 33), (92, 38)], 54, mtn + 1)
pterosaur(p, 62, 14, 0.5, dict(body=rex, wing=wing, crest=rex), flap=0.6)
pterosaur(p, 30, 9, 0.4, dict(body=orange, wing=wing, crest=orange), d=-1, flap=0.1)
# the valley floor
p.add(blob([(-4, 54), (20, 48), (50, 50), (80, 47), (104, 50), (104, 104), (-4, 104)], 5), band=bline(ground, 3, 0, 50, 0, 100, 0.05))
# the cliff and the waterfall on the left
p.add(blob([(-4, 68), (-4, 18), (8, 16), (20, 20), (28, 30), (30, 48), (34, 64), (22, 70)], 4), band=bline(rock, 3, 0, 0, 34, 0, 0.05))
for x, y, rx, ry in [(4, 30, 3, 2), (24, 40, 2.6, 1.8), (6, 52, 3.2, 2.2), (28, 58, 2.4, 1.6)]:
    p.add(ell(x, y, rx, ry), rock + 2)
fall = blob([(10, 22), (19, 22), (20, 44), (22, 66), (9, 66), (10, 44)], 4)
p.add(fall, band=bline(water, 2, 10, 0, 21, 0, 0.06))
for x, y, h in [(13, 32, 9), (17, 40, 10), (14, 52, 9), (18.5, 58, 7)]:
    p.add(ell(x, y, 0.8, h / 2), white, inside=fall)
p.add(blob([(-4, 66), (8, 63), (24, 64), (38, 68), (34, 74), (14, 75), (-4, 73)], 4), band=bline(water, 2, 0, 63, 0, 75, 0.05))
for dx, r in [(-5, 2.6), (0, 3.2), (5, 2.6)]:
    p.add(circ(15.5 + dx, 64.5, r), white)
# the long neck by the palms
palm(p, 92, 68, 30, -4, trunk, palms, nut=trunk)
sauropod(p, 54, 56, 0.62, dict(body=neck, dark=neckdark, belly=rexbelly, spot=neckdark),
         neck=((14, -4), (22, -18), (28, -30), (34, -38)))
palm(p, 40, 64, 22, 3, trunk, palms, size=0.8)
# the stegosaurus, the silly T-rex and the nest
stegosaurus(p, 28, 83, 0.52, dict(body=steg, dark=stegdark, belly=yel, spike=yel, plates=[pink, orange, yel], cheek=pink))
trex(p, 82, 84, 0.62, dict(body=rex, dark=rexdark, belly=rexbelly, spot=rexdark, cheek=pink, tongue=pink), d=-1, silly=True)
nest(p, 50, 92, 20, straw, [(shell, "#7EC4EE"), (shell, "#FF8FB2"), (shell, "#7EC4EE")])
for x, y, sz in [(4, 100, 12), (96, 101, 11), (64, 101, 8)]:
    fern(p, x, y, sz, fernc)
for x, y, c in [(61, 76, pink), (66, 96, yel), (88, 62, pink)]:
    for k in range(5):
        p.add(circ(*at(x, y, 1.8, -90 + k * 72), 1.4), c)
    p.add(circ(x, y, 1.0), orange)
pics.append(p)

# ---------- Dinosaur World ----------
p = Pic("dino-world", "Dinosaur World", 6, 6, 800)
sky = p.pal("#BFE3FF", "#D8EEFF", "#FFEBD2", "#FFD9B4")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
mtn = p.pal("#C2BCEA", "#A7A1DD")
rock = p.pal("#B99D8C", "#9C8070", "#7E6558")
lava = p.pal("#FF9A3C", "#F2543D")
smoke = p.pal("#D9D6E0", "#BDB9C8")
hill = p.pal("#A8D99A", "#8CC888")
water = p.pal("#A8E0F7", "#7ACBF0", "#52B2E6")
ground = p.pal("#CDEB9A", "#B3DD7A", "#98CC5E")
trunk = p.pal("#B07D4F")
palms = [p.pal("#3FA45A"), p.pal("#62C46C")]
ferns = [p.pal("#2F8A4A"), p.pal("#4AA65A")]
neck = p.pal("#FFB55C")
neckdark = p.pal("#EE8A3C")
belly = p.pal("#FFE7B0")
steg = p.pal("#6DC3C8")
stegdark = p.pal("#4A9FAE")
pink = p.pal("#FF8FB2")
orange = p.pal("#FFA94D")
trike = p.pal("#9C8FE0")
trikedark = p.pal("#7F71C8")
frillc = p.pal("#FF7A8A")
horn = p.pal("#FFF1D0")
rex = p.pal("#7CC4F0")
rexdark = p.pal("#5AA6DA")
rexbelly = p.pal("#DDF2FF")
straw = p.pal("#C98F55")
shell = p.pal("#FFF6E0")
wing = p.pal("#B9A6EE")
stone = p.pal("#CBC4BC", "#A59D95")
p.add(rect(0, 0, 100, 60), band=bline(sky, 4, 0, 0, 0, 52, 0.04))
p.add(circ(12, 12, 7), yel)
for x, y in [(30, 10), (90, 26)]:
    for dx, dy, r in [(-5, 1, 3.2), (0, -1.4, 4.4), (5, 1, 3.2)]:
        p.add(circ(x + dx, y + dy, r), white)
    p.add(ell(x, y + 2.2, 8, 2.4), white)
mountains(p, [(8, 30), (28, 24), (46, 32), (86, 28), (100, 34)], 52, mtn, white)
mountains(p, [(16, 40), (38, 38), (90, 40)], 54, mtn + 1)
# the volcano and its smoke
p.add(blob([(36, 58), (48, 40), (56, 24), (60, 20), (68, 20), (72, 24), (80, 40), (92, 58)], 3), band=bline(rock, 3, 40, 0, 90, 0, 0.04))
for pts, c in [([(59.5, 21), (62, 30), (58, 38), (61, 46), (56, 52), (63, 48), (66, 38), (64, 28), (65, 21)], lava),
               ([(66, 21), (70, 30), (69, 40), (75, 46), (72, 36), (73, 28), (69, 21)], lava + 1),
               ([(61, 22), (64, 19), (67, 22)], lava + 1)]:
    p.add(blob(pts, 3), c)
for x, y, r, c in [(62, 16, 3.4, smoke), (66, 11, 4.2, smoke + 1), (61, 6, 4.8, smoke), (70, 4, 5, smoke + 1), (55, 2, 4.4, smoke + 1)]:
    p.add(circ(x, y, r), c)
pterosaur(p, 24, 22, 0.42, dict(body=orange, wing=wing, crest=orange), flap=0.5)
pterosaur(p, 40, 12, 0.34, dict(body=frillc, wing=wing, crest=frillc), d=-1, flap=0.1)
pterosaur(p, 86, 12, 0.4, dict(body=orange, wing=wing, crest=frillc), d=-1, flap=0.7)
# hills, the plain and the river
p.add(blob([(-4, 56), (10, 48), (26, 52), (40, 50), (60, 56), (80, 51), (96, 54), (104, 53), (104, 64), (-4, 64)], 5), hill)
p.add(blob([(-4, 60), (14, 55), (32, 58), (48, 56), (66, 59), (84, 55), (104, 58), (104, 66), (-4, 66)], 5), hill + 1)
p.add(blob([(-4, 62), (20, 58), (46, 60), (70, 57), (104, 60), (104, 104), (-4, 104)], 5), band=bline(ground, 3, 0, 60, 0, 100, 0.05))
river, _ = tube([(63, 56), (70, 63), (67, 72), (57, 82), (50, 92), (47, 104)], [2.5, 6, 10, 13, 16, 19])
p.add(river, band=bline(water, 3, 0, 56, 0, 100, 0.05))
for x, y, w in [(68, 66, 3), (63, 76, 4), (54, 88, 5), (49, 98, 4)]:
    p.dec(line([x - w / 2, y, x + w / 2, y], 0.5), "#FFFFFF")
for x, y, rx, ry, k in [(58, 78, 2.4, 1.5, 0), (46, 90, 2.8, 1.7, 1), (59, 95, 2.2, 1.4, 0)]:
    p.add(ell(x, y, rx, ry), stone + k)
# palms and the long necks on the left
palm(p, 6, 68, 30, 3, trunk, palms, nut=trunk, size=0.9)
palm(p, 47, 64, 20, -2, trunk, palms, size=0.7)
sauropod(p, 22, 63, 0.5, dict(body=neck, dark=neckdark, belly=belly, spot=neckdark),
         neck=((14, -4), (21, -20), (26, -36), (31, -46)))
sauropod(p, 36, 75, 0.28, dict(body=neck, dark=neckdark, belly=belly, spot=neckdark),
         neck=((14, -4), (20, -14), (25, -22)), spots=False)
# a T-rex by the volcano, a palm behind it
palm(p, 95, 74, 32, -3, trunk, palms, nut=trunk, size=0.95)
trex(p, 86, 66, 0.42, dict(body=rex, dark=rexdark, belly=rexbelly, spot=rexdark), d=-1)
# the stegosaurus, the nest and a triceratops drinking at the river
stegosaurus(p, 16, 85, 0.48, dict(body=steg, dark=stegdark, belly=yel, spike=yel, plates=[pink, orange, yel]))
nest(p, 38, 96, 14, straw, [(shell, "#7EC4EE"), (shell, "#FF8FB2"), (shell, "#7EC4EE")])
triceratops(p, 84, 84, 0.56, dict(body=trike, dark=trikedark, frill=frillc, horn=horn, spot=yel), d=-1)
triceratops(p, 73, 93, 0.3, dict(body=trike, dark=trikedark, frill=yel, horn=horn), d=-1, baby=True)
for x, y, sz, k in [(3, 102, 14, 0), (25, 104, 8, 1), (70, 104, 9, 1), (98, 103, 13, 0), (74, 70, 7, 1), (36, 66, 6, 0)]:
    fern(p, x, y, sz, ferns[k])
for x, y, c in [(30, 80, pink), (62, 98, yel), (94, 96, pink), (76, 76, yel), (42, 82, pink), (90, 70, pink)]:
    for k in range(5):
        p.add(circ(*at(x, y, 1.6, -90 + k * 72), 1.25), c)
    p.add(circ(x, y, 0.9), orange)
pics.append(p)
