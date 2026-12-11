"""Safari shelf: a baby elephant with a fountain, a giraffe nibbling leaves, a lion and his cub, a zebra mum and her
foal, monkeys in the trees and the waterhole at sunset. Friendly faces only."""
import math, random
from shapes import *
from royal import INK
from bugs import teardrop, leaf_shape
from animals import leaf, hibiscus

pics = []
WHITE = "#FFFFFF"


# ---------- helpers ----------

def _frame(cx, cy, s, d):
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    return X, Y, P


def _put(p, shape, col, size):
    """A part about size across: a section when it's big enough to tap at the picture's grid, else a detail."""
    if col is None: return
    if size >= 1100 / p.d["res"]: p.add(shape, col)
    else: p.dec(shape, p.colors[col - 1])


def stump(P, x, top, bottom, w, foot=0.0):
    """A round-toed leg as a closed shape, from top down to bottom, w wide; foot widens it at the bottom."""
    h = w / 2
    return blob(P([(x - h, top), (x - h - 0.2 - foot, bottom - 3), (x - h + 0.6 - foot, bottom), (x + h - 0.6 + foot, bottom),
                   (x + h + 0.2 + foot, bottom - 3), (x + h, top)]), 3)


def eye(p, x, y, r, look=0.0):
    """A shiny cartoon eye, r tall, in deco."""
    p.dec(ell(x, y, 0.8 * r, r), INK)
    p.dec(circ(x - 0.3 * r + look * r, y - 0.4 * r, 0.36 * r), WHITE)


def inside(shape, x, y):
    """Whether (x, y) is inside a polygon, circle or ellipse shape."""
    if "o" in shape:
        a, b, r = shape["o"]
        return (x - a) ** 2 + (y - b) ** 2 < r * r
    if "e" in shape:
        a, b, rx, ry = shape["e"][:4]
        t = math.radians(shape["e"][4]) if len(shape["e"]) > 4 else 0
        u, v = (x - a) * math.cos(t) + (y - b) * math.sin(t), -(x - a) * math.sin(t) + (y - b) * math.cos(t)
        return (u / rx) ** 2 + (v / ry) ** 2 < 1
    v = shape["p"]
    pts = list(zip(v[0::2], v[1::2]))
    hit = False
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
        if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay): hit = not hit
    return hit


def grass_tuft(p, x, y, h, col, n=3, w=3.2, fan=24):
    """A tuft of n pointed grass blades growing from (x, y), the middle one h tall, each w wide at the bottom."""
    for k in range(n):
        o = k - (n - 1) / 2
        tip = at(x + o * 1.4, y, h * (1 - 0.18 * abs(o)), -90 + o * fan)
        p.add(leaf_shape(x + o * 1.4, y + 1, tip[0], tip[1], w, bend=0.12 if k % 2 else -0.1), col)


def patches(p, shape, box, r, col, seed, gap=1.0, keep=0.55):
    """Giraffe patches: rounded, uneven blobs about 2r across on a jittered grid inside box, clipped to shape. A patch
    is left out unless its middle and the points keep*r around it are all inside the shape, so no slivers are left."""
    x0, y0, x1, y1 = box
    rnd = random.Random(seed)
    step = 2 * r + gap
    row = 0
    y = y0 + r * 0.6
    while y < y1 + r:
        x = x0 + (step / 2 if row % 2 else 0) + r * 0.4
        while x < x1 + r:
            cx, cy = x + rnd.uniform(-0.15, 0.15) * r, y + rnd.uniform(-0.15, 0.15) * r
            pts = [at(cx, cy, r * rnd.uniform(0.78, 1.0), k * 60 + rnd.uniform(-12, 12)) for k in range(6)]
            if all(inside(shape, *at(cx, cy, keep * r, a)) for a in range(0, 360, 45)) and inside(shape, cx, cy):
                p.add(blob(pts, 3), col, inside=shape)
            x += step
        y += step * 0.88
        row += 1


# ---------- figures ----------

def elephant(p, cx, cy, s, c, d=1, trunk="up", tusks=False, tail=True):
    """An elephant standing side on, facing right (d=1) or left (d=-1); (cx, cy) is the middle of its body, which is
    42*s long, its feet 24*s below and the top of its head 23*s above. trunk is "up" (raised, the tip 32*s above),
    "down" or "drink" (reaching down 30*s below). c maps body, dark (the far legs and the rim of the ear), ear (inside
    it), and optionally cheek, tusk and nail (a deco color for the toenails)."""
    X, Y, P = _frame(cx, cy, s, d)
    res = p.d["res"]
    for x in (-6.5, 15.5):
        p.add(stump(P, x, 2, 22.5, 8.6), c["dark"])
    if tail:
        p.add(curve(P([(-19, -5), (-23.5, -1), (-25, 6)]), max(1.8 * s, 900 / res)), c["body"])
        _put(p, ell(X(-25.2), Y(7.5), 1.8 * s, 2.6 * s), c["dark"], 3.6 * s)
    body = ell(X(0), Y(0), 21 * s, 15 * s)
    p.add(body, c["body"])
    for x in (-14, 9):
        p.add(stump(P, x, 2, 24, 9.4, 0.4), c["body"])
        if c.get("nail"):
            for k in (-1, 0, 1):
                p.dec(ell(X(x + k * 2.7), Y(22.6), 1 * s, 0.8 * s), c["nail"])
    lines = {"up": ([(28, -3), (35, -4), (40, -11), (42, -20), (41, -30)], [10, 8, 6.6, 5.8, 5.4]),
             "down": ([(28, -3), (34, 1), (36, 9), (36, 16), (39, 21)], [10, 8, 6.4, 5.4, 5]),
             "drink": ([(28, -3), (35, 2), (38, 12), (39, 21), (39, 29)], [10, 8, 6.4, 5.4, 5])}
    pts, ws = lines[trunk]
    tshape, mid = tube(P(pts), [w * s for w in ws])
    p.add(circ(X(19), Y(-9), 14 * s), c["body"])
    p.add(tshape, c["body"])
    (ax, ay), (bx, by) = mid[-2], mid[-1]
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    p.add(ell(bx, by, ws[-1] * 0.5 * s, ws[-1] * 0.5 * s), c["body"])
    p.dec(ell(bx, by, ws[-1] * 0.26 * s, ws[-1] * 0.14 * s, ang + 90), "#6E7891")
    if trunk != "up":
        for k in range(1, 4):
            q = mid[int(len(mid) * (0.35 + 0.17 * k))]
            p.dec(line([q[0] - 1.6 * s, q[1], q[0] + 1.6 * s, q[1] + 0.5 * s], 0.35 * s), "#7D879A")
    else:
        for k in range(3):
            q = mid[int(len(mid) * (0.45 + 0.15 * k))]
            p.dec(line([q[0] - 1.8 * s, q[1] + 0.4 * s, q[0] + 1.8 * s, q[1] - 0.4 * s], 0.35 * s), "#7D879A")
    if tusks:
        p.add(curve(P([(27.5, 1), (31, 4), (34.5, 3)]), 2.2 * s), c["tusk"])
    ear = blob(P([(14, -19), (8, -21), (2, -17), (0, -8), (2, 0), (7, 4), (12, 2), (15, -6)]), 5)
    p.add(ear, c["dark"])
    p.add(blob(P([(11.2, -15.4), (7.6, -17), (4.2, -14.2), (3.2, -8), (4.6, -2.2), (7.6, 0.2), (9.8, -1.2), (11.4, -6.6)]), 5), c["ear"])
    if c.get("cheek"):
        _put(p, circ(X(26), Y(-4), 2.6 * s), c["cheek"], 5.2 * s)
    eye(p, X(23.5), Y(-12), 2.4 * s, 0.1 * d)
    p.dec(line(flat(P(arc(26.8, -16.2, 2.6, 1.4, 200, 300, 6))), 0.4 * s), INK)
    p.dec(line(flat(P(arc(25.5, 0.2, 2.8, 1.8, 10, 150, 8))), 0.6 * s), INK)


def edge_line(center, widths, side, steps=6):
    """Points along one edge of tube(center, widths): side=1 is the left of the way the line runs, -1 the right."""
    pts = smooth(center, False, steps)
    n, res = len(pts), []
    for i, (x, y) in enumerate(pts):
        (x0, y0), (x1, y1) = pts[max(i - 1, 0)], pts[min(i + 1, n - 1)]
        dd = math.hypot(x1 - x0, y1 - y0) or 1
        nx, ny = -(y1 - y0) / dd, (x1 - x0) / dd
        t = i / (n - 1) * (len(widths) - 1)
        k = min(int(t), len(widths) - 2)
        w = widths[k] + (widths[k + 1] - widths[k]) * (t - k)
        res.append((x + side * nx * w / 2, y + side * ny * w / 2))
    return res


def giraffe(p, cx, cy, s, c, d=1, neck=((9, -5), (14, -20), (19, -35), (22, -44)), spots=True, seed=3, patch=3.6, hs=1.2,
            far=True):
    """A giraffe standing side on, facing right (d=1) or left (d=-1); (cx, cy) is the middle of its body, which is 34*s
    long; its hooves are 33*s below it. neck is the neck's centre line, the head (hs times the usual size) sitting on
    its end. c maps body, dark (far legs), spot (patches), hoof (hooves, horn knobs, mane and tail tuft) and optionally
    muzzle and cheek. far=False leaves out the far legs."""
    X, Y, P = _frame(cx, cy, s, d)
    res = p.d["res"]
    lw = 4.6
    if far:
        for x in (-8.6, 10.6):
            p.add(stump(P, x, 2, 31, lw), c["dark"])
            p.add(ell(X(x), Y(31), lw * 0.6 * s, 2.3 * s), c["hoof"])
    p.add(curve(P([(-15, -4), (-19, 2), (-20, 10)]), max(1.4 * s, 900 / res)), c["body"])
    _put(p, ell(X(-20.2), Y(12), 1.8 * s, 3 * s), c["hoof"], 3.6 * s)
    body = blob(P([(-17, 2), (-15, -5), (-8, -8.5), (4, -11), (13, -10), (17, -3), (14, 6), (0, 8), (-13, 7)]), 5)
    p.add(body, c["body"])
    for x in (-13, 6):
        p.add(stump(P, x, 2, 32, lw + 0.4), c["body"])
        p.add(ell(X(x), Y(32), (lw + 0.4) * 0.6 * s, 2.3 * s), c["hoof"])
    widths = [w * s for w in (12, 8.4, 7, 6.6)]
    nshape, mid = tube(P(list(neck)), widths)
    back = edge_line(P(list(neck)), widths, 1)
    if sum(q[0] for q in back) * d > sum(q[0] for q in mid) * d:
        back = edge_line(P(list(neck)), widths, -1)
    # the mane along the back of the neck: a band of tufts when there's room to paint it, else a row of tufts on top
    mane = back[3:-2]
    if 1.7 * s >= 1100 / res:
        mshape, _ = tube(mane, [2.6 * s, 3.4 * s, 3.4 * s, 3 * s], steps=2)
        p.add(mshape, c["hoof"])
        p.add(nshape, c["body"])
    else:
        p.add(nshape, c["body"])
        p.dec(line(flat(mane), 1.3 * s), p.colors[c["hoof"] - 1])
    hx, hy = neck[-1]
    H = lambda pts: P([(hx + a * hs, hy + b * hs) for a, b in pts])
    HX = lambda a: X(hx + a * hs)
    HY = lambda b: Y(hy + b * hs)
    # horns and ears
    knob = max(1.7 * s * hs, 1150 / res / 2)
    for a, lean in [(-1.4, -1.2), (1.6, 0.6)]:
        p.add(polyp(H([(a - 1, -3), (a + lean - 0.8, -8.6), (a + lean + 0.8, -8.6), (a + 1, -3)])), c["body"])
        p.add(circ(HX(a + lean), HY(-9), knob), c["hoof"])
    p.add(ell(HX(-4.8), HY(-2.6), 3.8 * s * hs, 1.7 * s * hs, 20 * d), c["body"])
    head = blob(H([(-4, -4), (2, -5), (8, -3), (11, 0.5), (10, 4), (5, 5), (-1, 4), (-4, 1)]), 5)
    p.add(head, c["body"])
    if c.get("muzzle"):
        p.add(ell(HX(8), HY(1.4), 3.8 * s * hs, 3.4 * s * hs), c["muzzle"], inside=head)
    if spots:
        nx0 = min(q[0] for q in mid) - 6 * s
        nx1 = max(q[0] for q in mid) + 6 * s
        ny0 = min(q[1] for q in mid) + 5 * s
        ny1 = max(q[1] for q in mid)
        patches(p, nshape, (nx0, ny0, nx1, ny1), patch * s, c["spot"], seed, gap=1.3 * s)
        bx0, by0, bx1, by1 = cx - 18 * s, cy - 11 * s, cx + 18 * s, cy + 8 * s
        patches(p, body, (bx0, by0, bx1, by1), patch * 1.1 * s, c["spot"], seed + 1, gap=1.4 * s)
    if c.get("cheek"):
        _put(p, circ(HX(3.4), HY(2.2), 1.7 * s * hs), c["cheek"], 3.4 * s * hs)
    e = s * hs
    eye(p, HX(1.4), HY(-1.4), 1.7 * e, 0.1 * d)
    p.dec(line(flat(H([(2.6, -3.4), (3.6, -4.1)])), 0.3 * e), INK)
    p.dec(line(flat(H([(1.0, -3.6), (1.3, -4.5)])), 0.3 * e), INK)
    p.dec(ell(HX(10), HY(0.2), 0.5 * e, 0.7 * e), INK)
    p.dec(line(flat(H(arc(7.4, 2.4, 2.4, 1.4, 20, 150, 8))), 0.45 * e), INK)


def lion_face(p, x, y, s, c):
    """A lion's (or cub's) face, its middle at (x, y), about 26*s wide: ears, muzzle, nose, eyes, cheeks and a smile.
    c maps body, cream (muzzle), nose, and optionally inner (inside the ears) and cheek."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    for sx in (-1, 1):
        p.add(circ(X(sx * 10.4), Y(-10.4), 4.4 * s), c["body"])
        if c.get("inner"):
            _put(p, circ(X(sx * 10.4), Y(-10), 2.4 * s), c["inner"], 4.8 * s)
    p.add(ell(X(0), Y(1), 13 * s, 12.2 * s), c["body"])
    for sx in (-1, 1):
        p.add(ell(X(sx * 3.5), Y(6.6), 4.4 * s, 3.5 * s), c["cream"])
    p.add(ell(X(0), Y(10.2), 3.4 * s, 2.4 * s), c["cream"])
    p.add(blob([(X(-3.2), Y(2.2)), (X(3.2), Y(2.2)), (X(1.2), Y(5.4)), (X(-1.2), Y(5.4))], 3), c["nose"])
    p.dec(ell(X(-0.9), Y(2.9), 1 * s, 0.5 * s), WHITE)
    if c.get("cheek"):
        for sx in (-1, 1):
            _put(p, circ(X(sx * 9), Y(5), 2.2 * s), c["cheek"], 4.4 * s)
    for sx in (-1, 1):
        eye(p, X(sx * 5), Y(-2.4), 2.3 * s, 0.05)
        p.dec(line(flat(arc(X(sx * 5.4), Y(-6.6), 2.4 * s, 1.1 * s, 200 if sx < 0 else 240, 300 if sx < 0 else 340, 6)), 0.45 * s), INK)
        p.dec(line(flat(arc(X(sx * 1.7), Y(7), 1.7 * s, 1.5 * s, 10, 170, 8)), 0.5 * s), INK)
        for a, b in [(3.4, 6.4), (5.4, 7.6), (4, 8.6)]:
            p.dec(circ(X(sx * a), Y(b), 0.32 * s), "#B9875A")
    p.dec(line([X(0), Y(5.2), X(0), Y(7)], 0.5 * s), INK)


def lion(p, cx, cy, s, c, tail=((12, 47), (23, 52), (31, 47), (33, 38))):
    """A lion sitting and facing us, the middle of his face at (cx, cy); his mane is about 44*s across and his front
    paws stand 57*s below his face. tail is the tail's centre line, from his hip. c maps body, mane, cream, nose,
    and optionally mane2 (an inner ring of mane), inner and cheek."""
    X = lambda a: cx + a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    tshape, mid = tube(P(list(tail)), [3.6 * s, 3.2 * s, 2.9 * s, 2.7 * s])
    p.add(tshape, c["body"])
    (ax, ay), (bx, by) = mid[-2], mid[-1]
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    tip = at(bx, by, 6 * s, ang)
    p.add(blob([at(bx, by, 1.6 * s, ang + 180), at(bx, by, 3.2 * s, ang + 110), at(*at(bx, by, 3.2 * s, ang), 3 * s, ang + 70),
                (tip[0], tip[1]), at(*at(bx, by, 3.2 * s, ang), 3 * s, ang - 70), at(bx, by, 3.2 * s, ang - 110)], 4), c["mane"])
    p.add(blob(P([(-11, 14), (11, 14), (15, 32), (16, 48), (10, 57), (-10, 57), (-16, 48), (-15, 32)]), 5), c["body"])
    for sx in (-1, 1):
        p.add(ell(X(sx * 14), Y(47), 10.5 * s, 10 * s), c.get("dark", c["body"]))
        p.add(ell(X(sx * 19.5), Y(55.5), 6.4 * s, 3.4 * s), c.get("dark", c["body"]))
        for k in (-1, 1):
            p.dec(line([X(sx * 19.5 + k * 1.8), Y(54.2), X(sx * 19.5 + k * 1.8), Y(56.4)], 0.45 * s), "#B9772E")
    p.add(blob(P([(-7, 16), (7, 16), (8.6, 26), (6, 34), (0, 39), (-6, 34), (-8.6, 26)]), 5), c["cream"])
    if "dark" not in c:
        for sx in (-1, 1):
            p.dec(line(flat(P(arc(sx * 14, 47, 10.5, 10, 200 if sx < 0 else 270, 270 if sx < 0 else 340, 8))), 0.55 * s), "#C98A3A")
    for sx in (-1, 1):
        p.add(stump(P, sx * 5.8, 37, 58, 7.6, 0.8), c["body"])
        for k in (-1, 1):
            p.dec(line([X(sx * 5.8 + k * 1.6), Y(55.6), X(sx * 5.8 + k * 1.6), Y(57.8)], 0.45 * s), "#B9772E")
    p.add(blob([at(X(0), Y(-1), (22.5 if k % 2 == 0 else 19) * s, k * 20) for k in range(18)], 4), c["mane"])
    if c.get("mane2"):
        p.add(blob([at(X(0), Y(0), (17.5 if k % 2 == 0 else 15.2) * s, k * 20 + 10) for k in range(18)], 4), c["mane2"])
    lion_face(p, cx, cy, s, c)


def cub(p, cx, cy, s, c, d=1):
    """A lion cub playing: bowing down at the front with its bottom and tail up, one front paw raised. It faces right
    (d=1) or left (d=-1) with its face turned to us; (cx, cy) is on the ground under its middle, and it's about 40*s
    long. c maps body, cream, nose, tuft (the tip of its tail), and optionally dark (far legs), inner and cheek."""
    X, Y, P = _frame(cx, cy, s, d)
    tl, _ = tube(P([(-11, -13), (-15, -19), (-15.4, -25), (-12.6, -29)]), [2.6 * s, 2.4 * s, 2.2 * s, 2 * s])
    p.add(tl, c["body"])
    p.add(ell(X(-12), Y(-30.2), 2.2 * s, 3 * s, 40 * d), c["tuft"])
    for x in (-6, 9):
        p.add(stump(P, x, -8, 0, 5.4, 0.4), c.get("dark", c["body"]))
    p.add(ell(X(-3), Y(-12), 12 * s, 7.4 * s, 22 * d), c["body"])
    p.add(stump(P, -10, -10, 0, 6, 0.5), c["body"])
    p.add(ell(X(-11), Y(-1.4), 4 * s, 2.2 * s), c["body"])
    # front paws, one flat on the ground and one batting up
    arm, _ = tube(P([(4, -6), (11, -4.2), (17, -2.4)]), [5.4 * s, 4.8 * s, 4.6 * s])
    p.add(arm, c["body"])
    p.add(ell(X(17.6), Y(-2.2), 3.8 * s, 2.4 * s), c["body"])
    up, _ = tube(P([(4, -9), (12, -15), (17, -22)]), [5 * s, 4.6 * s, 4.4 * s])
    p.add(up, c["body"])
    p.add(circ(X(17.6), Y(-23), 3 * s), c["body"])
    for k in (-1, 0, 1):
        p.dec(line(flat(P([(17.6 + k * 1.3, -25.6), (17.6 + k * 1.4, -24.2)])), 0.4 * s), "#B9772E")
    hx, hy = 6.5, -13.5
    lion_face(p, X(hx), Y(hy), 0.62 * s, c)


def cross_bands(p, mid, every, w, length, col, inside_shape, start=0.0):
    """Stripes across a centre line: every `every` units along mid (from `start`), a bar w thick and length long
    across the line, clipped to inside_shape."""
    run, nxt = 0.0, start
    for i in range(1, len(mid)):
        (ax, ay), (bx, by) = mid[i - 1], mid[i]
        seg = math.hypot(bx - ax, by - ay)
        while nxt <= run + seg:
            f_ = (nxt - run) / (seg or 1)
            x, y = ax + (bx - ax) * f_, ay + (by - ay) * f_
            nx, ny = -(by - ay) / (seg or 1), (bx - ax) / (seg or 1)
            p.add(bar(x - nx * length / 2, y - ny * length / 2, x + nx * length / 2, y + ny * length / 2, w), col, inside=inside_shape)
            nxt += every
        run += seg


def zebra(p, cx, cy, s, c, d=1, neck=((12, -6), (18, -12), (22, -19)), ha=60, foal=False, sw=2.6):
    """A zebra standing side on, facing right (d=1) or left (d=-1); (cx, cy) is the middle of its body, which is 36*s
    long (30*s for a foal), its hooves 26*s below (28*s for a foal, on longer legs). neck is the neck's centre line from
    the withers; the head hangs from its end at angle ha (90 points the nose straight down, 0 straight ahead). sw is the
    stripes' width. c maps body (white), dark (the far legs), stripe, muzzle and optionally inner (inside the ears)
    and cheek."""
    X, Y, P = _frame(cx, cy, s, d)
    bl = 0.84 if foal else 1.0
    foot = 28 if foal else 26
    lw = 3.8 if foal else 4.4
    hh = max(1.8, 2.4 / s)
    def leg(x, col, w):
        shape = stump(P, x, 2, foot, w, 0.2)
        p.add(shape, col)
        y0, y1 = 8.5, foot - hh
        n = max(2, round((y1 - y0) * s / (sw * 1.75)))
        for k in range(1, n):
            y = y0 + k * (y1 - y0) / n
            p.add(bar(X(x - w), Y(y + 0.6), X(x + w), Y(y - 0.6), sw * 0.85), c["stripe"], inside=shape)
        p.add(blob(P([(x - w / 2 - 0.2, foot - hh), (x + w / 2 + 0.2, foot - hh), (x + w / 2 + 0.5, foot), (x - w / 2 - 0.5, foot)]), 2), c["stripe"])
    for x in (-5 * bl, 17 * bl):
        leg(x, c["dark"], lw - 0.3)
    tl, tmid = tube(P([(-17 * bl, -5), (-20.5 * bl, 0), (-21 * bl, 8)]), [1.8 * s, 1.6 * s, 1.5 * s])
    p.add(tl, c["body"])
    tx, ty = tmid[-1]
    p.add(blob([(tx - 1.2 * s, ty - 1.4 * s), (tx + 1.2 * s, ty - 1.4 * s), (tx + 2 * s, ty + 3 * s), (tx, ty + 5.4 * s), (tx - 2 * s, ty + 3 * s)], 3), c["stripe"])
    body = blob(P([(-18 * bl, 1), (-17 * bl, -6), (-10 * bl, -9.5), (2 * bl, -9.5), (12 * bl, -9), (18 * bl, -3), (18 * bl, 4), (12 * bl, 8),
                   (-4 * bl, 9), (-15 * bl, 7)]), 5)
    p.add(body, c["body"])
    n = 5 if foal or s < 0.6 else 7
    gap = 26 * bl * s / (n - 1)
    bw = 0.55 * gap if s < 0.6 else min(sw * 1.15 * s, 0.55 * gap)
    for k in range(n):
        t = k / (n - 1)
        x = (-13 + 26 * t) * bl
        lean = -5 * (1 - t) ** 2
        band, _ = tube(P([(x + lean, -12), (x + 1 + lean * 0.4, -2), (x - 0.5, 10)]), [bw * 0.62, bw, bw * 0.7])
        p.add(band, c["stripe"], inside=body)
    for x in (-14 * bl, 8.5 * bl):
        leg(x, c["body"], lw)
    widths = [w * s for w in ((11, 8.6, 7.4) if not foal else (10, 7.6, 6.6))]
    nk = P(list(neck))
    nshape, nmid = tube(nk, widths)
    back = edge_line(nk, widths, 1)
    if sum(q[0] for q in back) * d > sum(q[0] for q in nmid) * d:
        back = edge_line(nk, widths, -1)
    # the mane: a striped crest along the top of the neck, its stripes lined up with the neck's
    mshape, _ = tube(back[2:], [max(3.6 * s, 3.4), max(3.6 * s, 3.4), max(3 * s, 3)])
    if foal:
        p.add(mshape, c["stripe"])
    else:
        p.add(mshape, c["body"])
        cross_bands(p, nmid, sw * 2.05, sw * 0.95, 24 * s, c["stripe"], mshape, start=sw * 1.8)
    p.add(nshape, c["body"])
    cross_bands(p, nmid, sw * 2.05, sw * 0.95, 24 * s, c["stripe"], nshape, start=sw * 1.8)
    hx, hy = neck[-1]
    a = math.radians(ha)
    ux, uy, vx, vy = math.cos(a), math.sin(a), math.sin(a), -math.cos(a)
    hk = 0.9 if foal else 1.0
    H = lambda pts: P([(hx + u * hk * ux + v * hk * vx, hy + u * hk * uy + v * hk * vy) for u, v in pts])
    for ev, col in ((-0.6, c["dark"]), (1.6, c["body"])):
        ear = blob(H([(0.6, ev + 2.8), (-7.4, ev + 1.6), (-0.4, ev - 1.8)]), 3)
        p.add(ear, col)
        if c.get("inner") and col == c["body"]:
            _put(p, blob(H([(-0.6, ev + 1.6), (-5, ev + 1.1), (-0.8, ev - 0.4)]), 3), c["inner"], 1.6 * s * hk)
    head = blob(H([(-2.6, 3.6), (3, 4.2), (9, 3.6), (12.6, 2.6), (14.4, 0), (13.4, -2.6), (10, -3.6), (5, -4.8), (-0.6, -4.8),
                   (-3, -1.4)]), 5)
    p.add(head, c["body"])
    hw = sw * 0.45 / (s * hk)
    for u in ((-0.8, 5.4) if not foal else ()):
        p.add(polyp(H([(u - hw, -6), (u + hw, -6), (u + hw + 0.6, 6), (u - hw + 0.6, 6)])), c["stripe"], inside=head)
    p.add(blob(H([(10.4, 4.6), (15, 3), (15, -3.2), (10.4, -4.6), (9.6, 0)]), 4), c["muzzle"], inside=head)
    (ex, ey), = H([(2.4, 0.8)])
    p.add(circ(ex, ey, 2.1 * s * hk), c["body"])
    eye(p, ex, ey, 1.6 * s * hk, 0.1 * d)
    (nx_, ny_), = H([(12.4, 1.4)])
    p.dec(ell(nx_, ny_, 0.55 * s, 0.8 * s, ha * d), "#2B2A33")
    (mx, my), = H([(11.4, -1.8)])
    p.dec(line(flat(arc(mx, my, 1.4 * s, 1.1 * s, 0, 150, 6)), 0.4 * s), WHITE)
    if c.get("cheek"):
        (kx, ky), = H([(6.2, -1.6)])
        _put(p, circ(kx, ky, 1.6 * s * hk), c["cheek"], 3.2 * s * hk)


MONKEY_POSES = {
    # arms (left, right) and legs (left, right) as centre lines from the shoulder or hip, in head units; tail
    "sit": ([(-3.6, 6.6), (-6.6, 10.4), (-3.4, 13)], [(3.6, 6.6), (6.6, 10.4), (3.4, 13)],
            [(-2.6, 15), (-6.4, 16.4), (-5.6, 21.6)], [(2.6, 15), (6.4, 16.4), (5.6, 21.6)],
            [(2.6, 16.6), (6, 20), (7.6, 26), (5.4, 30), (2.6, 28.6)]),
    "give": ([(-3.6, 6.6), (-6.6, 10.4), (-3.4, 13)], [(3.6, 6.6), (8, 9.4), (12.6, 8)],
             [(-2.6, 15), (-6.4, 16.4), (-5.6, 21.6)], [(2.6, 15), (6.4, 16.4), (5.6, 21.6)],
             [(-2.6, 16.6), (-6, 20), (-7.6, 26), (-5.4, 30), (-2.6, 28.6)]),
    "reach": ([(-3.6, 6.6), (-6.6, 10.4), (-3.4, 13)], [(3.6, 6.6), (7.6, 6), (11, 3)],
              [(-2.6, 15), (-6.4, 16.4), (-5.6, 21.6)], [(2.6, 15), (6.4, 16.4), (5.6, 21.6)],
              [(-2.6, 16.6), (-6, 20), (-7.6, 26), (-5.4, 30), (-2.6, 28.6)]),
    "swing": ([(-3.6, 6.6), (-8.6, 8), (-12.6, 8.6)], [(3.4, 6.2), (5.2, -0.4), (5, -8)],
              [(-2.6, 15), (-5, 20), (-9, 23)], [(2.6, 15), (4.4, 20.6), (2.6, 25)],
              [(2.4, 16.4), (8, 17.6), (12, 14), (11, 9.6), (8.4, 10.6)]),
}


def monkey(p, x, y, s, c, pose="sit", d=1):
    """A monkey with its face to us, the middle of its head at (x, y), about 30*s tall when sitting. pose is "sit"
    (hands in its lap), "give" (its right arm held out), "reach" (its right arm reaching up) or "swing" (hanging from
    its right hand, 8*s above its head); d=-1 mirrors it. c maps fur, tan (face, hands, feet and tummy), and
    optionally dark (the tail) and inner (inside the ears). Returns the right hand's position."""
    P = lambda pts: [(x + d * a * s, y + b * s) for a, b in pts]
    la, ra, ll, rl, tail = MONKEY_POSES[pose]
    tshape, _ = tube(P(tail), [2.2 * s, 2 * s, 1.8 * s, 1.6 * s, 1.5 * s])
    p.add(tshape, c.get("dark", c["fur"]))
    for pts in (ll, rl):
        p.add(tube(P(pts), [3.2 * s, 2.8 * s, 2.6 * s])[0], c["fur"])
        (fx, fy), = P([pts[-1]])
        p.add(ell(fx, fy + 0.4 * s, 2.2 * s, 1.7 * s), c["tan"])
    p.add(ell(x, y + 10.6 * s, 5 * s, 6.6 * s), c["fur"])
    p.add(ell(x, y + 11.6 * s, 3.2 * s, 4.6 * s), c["tan"])
    hands = []
    for pts in (la, ra):
        p.add(tube(P(pts), [3 * s, 2.6 * s, 2.4 * s])[0], c["fur"])
        (hx, hy), = P([pts[-1]])
        p.add(circ(hx, hy, 1.8 * s), c["tan"])
        hands.append((hx, hy))
    for sx in (-1, 1):
        p.add(circ(x + sx * 6.6 * s, y + 0.2 * s, 3 * s), c["fur"])
        if c.get("inner"):
            _put(p, circ(x + sx * 6.8 * s, y + 0.3 * s, 1.7 * s), c["inner"], 3.4 * s)
    p.add(circ(x, y, 6.2 * s), c["fur"])
    face = blob([(x - 4.8 * s, y - 0.4 * s), (x - 4 * s, y - 3.4 * s), (x - 1.8 * s, y - 3.8 * s), (x, y - 2.4 * s),
                 (x + 1.8 * s, y - 3.8 * s), (x + 4 * s, y - 3.4 * s), (x + 4.8 * s, y - 0.4 * s), (x + 4.6 * s, y + 3 * s),
                 (x + 2.6 * s, y + 5 * s), (x, y + 5.4 * s), (x - 2.6 * s, y + 5 * s), (x - 4.6 * s, y + 3 * s)], 4)
    p.add(face, c["tan"])
    for sx in (-1, 1):
        eye(p, x + sx * 2.1 * s, y - 1 * s, 1.5 * s, 0.05)
        p.dec(circ(x + sx * 0.7 * s, y + 1.8 * s, 0.32 * s), "#7A4A33")
        p.dec(ell(x + sx * 3.6 * s, y + 2.4 * s, 0.9 * s, 0.6 * s), "#F39A9A")
    p.dec(line(flat(arc(x, y + 2.6 * s, 2 * s, 1.5 * s, 20, 160, 8)), 0.4 * s), INK)
    return hands[1]


def banana(p, x, y, s, deg, c, tip="#7A4A33"):
    """A banana about 10*s long, its middle at (x, y), curving up at both ends, turned by deg."""
    pts = turn([(x - 5 * s, y - 1.6 * s), (x - 2.4 * s, y + 0.2 * s), (x + 2.4 * s, y + 0.2 * s), (x + 5 * s, y - 1.6 * s)], x, y, deg)
    shape, mid = tube(pts, [1.2 * s, 2.6 * s, 2.6 * s, 1.2 * s])
    p.add(shape, c)
    for q in (pts[0], pts[-1]):
        p.dec(circ(q[0], q[1], 0.6 * s), tip)


def toucan(p, x, y, s, c, d=1):
    """A toucan perched with its feet on (x, y), facing right (d=1) or left (d=-1), about 16*s tall. c maps body,
    chest, beak, tip (the beak's tip) and optionally tail."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    p.add(polyp([(X(-1.4), Y(-3)), (X(-4.6), Y(5)), (X(-1.4), Y(4.2)), (X(0.6), Y(-2))]), c.get("tail", c["body"]))
    p.add(ell(X(0.4), Y(-6.6), 3.8 * s, 6.2 * s, 12 * d), c["body"])
    p.add(ell(X(1.8), Y(-8.6), 2.2 * s, 3.4 * s, 12 * d), c["chest"])
    p.add(circ(X(1.8), Y(-12.6), 3 * s), c["body"])
    p.add(blob([(X(3.6), Y(-14.6)), (X(8), Y(-15)), (X(12.4), Y(-13.2)), (X(9), Y(-11.4)), (X(3.8), Y(-10.6))], 3), c["beak"])
    p.add(blob([(X(10), Y(-14.4)), (X(12.6), Y(-13.2)), (X(10), Y(-11.8)), (X(9.2), Y(-13))], 3), c["tip"])
    p.dec(circ(X(2.6), Y(-13.2), 1.2 * s), "#7EE0F5")
    p.dec(circ(X(2.7), Y(-13.2), 0.6 * s), INK)
    p.dec(circ(X(2.5), Y(-13.5), 0.22 * s), WHITE)
    p.dec(line([X(3.8), Y(-12.6), X(9.6), Y(-12.6)], 0.25 * s), "#C96A12")
    for a in (-0.6, 1.2):
        p.dec(line([X(a), Y(-0.8), X(a), Y(0.4), X(a + 1), Y(0.6)], 0.4 * s), "#E08A1E")


def acacia(p, x, ground, h, w, trunk, crown, crown2=None):
    """A flat-topped acacia standing on (x, ground), h tall and its crown w wide: a forked trunk and a flat, layered
    crown (crown2 is the paint of the top layer)."""
    t = max(1.2, w * 0.05)
    top = ground - h
    p.add(blob([(x - t * 1.1, ground), (x - t * 0.6, ground - h * 0.45), (x - w * 0.22, top + h * 0.12), (x - w * 0.22 + t * 1.2, top + h * 0.1),
                (x, ground - h * 0.5), (x + w * 0.2 - t * 1.2, top + h * 0.1), (x + w * 0.2, top + h * 0.12), (x + t * 0.6, ground - h * 0.45),
                (x + t * 1.1, ground)], 3), trunk)
    ch = max(h * 0.16, 3)
    p.add(blob([(x - w / 2, top + ch * 0.7), (x - w * 0.36, top + ch * 0.05), (x - w * 0.1, top - ch * 0.15), (x + w * 0.2, top - ch * 0.1),
                (x + w * 0.42, top + ch * 0.1), (x + w / 2, top + ch * 0.75), (x + w * 0.2, top + ch), (x - w * 0.2, top + ch)], 4), crown)
    if crown2:
        p.add(blob([(x - w * 0.32, top - ch * 0.05), (x - w * 0.16, top - ch * 0.75), (x + w * 0.1, top - ch * 0.85), (x + w * 0.3, top - ch * 0.5),
                    (x + w * 0.34, top + ch * 0.1), (x, top + ch * 0.2)], 4), crown2)


def mirror(shape, y0, k=1.0):
    """The shape flipped upside down around the line y = y0 and squashed to k of its height, as a polygon or a line,
    or None for shapes it can't flip."""
    if "in" in shape: return None
    F = lambda pts: [(x, y0 + (y0 - y) * k) for x, y in pts]
    if "r" in shape:
        x, y, w, h = shape["r"]
        return polyp(F([(x, y), (x + w, y), (x + w, y + h), (x, y + h)]))
    if "o" in shape:
        x, y, r = shape["o"]
        return polyp(F([at(x, y, r, a) for a in range(0, 360, 20)]))
    if "e" in shape:
        v = shape["e"]
        x, y, rx, ry = v[:4]
        t = math.radians(v[4]) if len(v) > 4 else 0
        pts = [(rx * math.cos(math.radians(a)), ry * math.sin(math.radians(a))) for a in range(0, 360, 20)]
        return polyp(F([(x + u * math.cos(t) - w * math.sin(t), y + u * math.sin(t) + w * math.cos(t)) for u, w in pts]))
    if "p" in shape:
        v = shape["p"]
        return polyp(F(list(zip(v[0::2], v[1::2]))))
    if "l" in shape:
        v = shape["l"]
        return line(flat(F(list(zip(v[0::2], v[1::2])))), shape["w"])
    return None


def reflection(p, draw, y0, col, pool, k=0.7):
    """The reflection of a figure in the water: draw(q) draws it on a scratch picture; its shapes are flipped around
    the waterline y0, squashed to k of their height and added in one paint, col, clipped to the pool."""
    q = Pic("scratch", "", p.d["level"], p.d["sp"], p.d["res"])
    q.colors = list(p.colors)
    draw(q)
    for sh in q.shapes:
        m = mirror(sh, y0, k)
        if m: p.add(m, col, inside=pool)


def hippo(p, x, y, s, c, d=1):
    """A hippo bathing, only its back, head, ears and eyes out of the water, which is at y; it faces right (d=1) or
    left (d=-1) and is about 30*s long. c maps body, light (its muzzle), and optionally inner (its ears) and cheek."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    above = rect(x - 40 * s, y - 30 * s, 80 * s, 30 * s)
    p.add(ell(X(-6), Y(1), 13 * s, 6 * s), c["body"], inside=above)
    for a in (2.6, 7.4):
        p.add(ell(X(a), Y(-9.6), 1.8 * s, 2.4 * s), c["body"])
        if c.get("inner"):
            _put(p, ell(X(a), Y(-9.4), 0.9 * s, 1.4 * s), c["inner"], 1.8 * s)
    p.add(ell(X(5.6), Y(-4.2), 7 * s, 5.6 * s), c["body"])
    p.add(ell(X(12), Y(-2.2), 5.6 * s, 4.4 * s), c["light"], inside=above)
    for a in (3, 7.4):
        p.add(circ(X(a), Y(-7.6), 1.8 * s), c["body"])
        eye(p, X(a), Y(-7.8), 1.4 * s, 0.1 * d)
    for a in (11, 14):
        p.dec(ell(X(a), Y(-4.6), 0.55 * s, 0.4 * s), "#6E5A80")
    if c.get("cheek"):
        _put(p, ell(X(8.6), Y(-1.8), 1.6 * s, 1 * s), c["cheek"], 2 * s)
    p.dec(line(flat(arc(X(11.6), Y(-1.6), 2.6 * s, 1.2 * s, 10, 160, 8)), 0.35 * s), "#6E5A80")
    for a, w in [(-18, 6), (-4, 5), (16, 5)]:
        p.dec(line(flat(arc(X(a), Y(0.6), w * s, 0.8 * s, 200, 340, 8)), 0.4 * s), WHITE)


def flamingo(p, x, y, s, c, d=1):
    """A flamingo standing in the water on long legs (details), its feet at (x, y), about 26*s tall, facing right
    (d=1) or left (d=-1). c maps body, light (wing) and beak."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    leg_c = p.colors[c["body"] - 1]
    p.dec(line([X(0), Y(0), X(0), Y(-12)], 0.45 * s), leg_c)
    p.dec(line([X(0.4), Y(-12), X(-2), Y(-8.4), X(0.4), Y(-7)], 0.45 * s), leg_c)
    p.add(ell(X(-1), Y(-14.4), 4.6 * s, 2.8 * s, -12 * d), c["body"])
    p.add(ell(X(-1.8), Y(-14.6), 3 * s, 1.7 * s, -12 * d), c["light"])
    neck, _ = tube([(X(2.6), Y(-15)), (X(3.4), Y(-19)), (X(1.8), Y(-22.4)), (X(2.6), Y(-25))], [1.5 * s, 1.2 * s, 1.1 * s, 1.1 * s])
    p.add(neck, c["body"])
    p.add(circ(X(3.2), Y(-25.4), 1.5 * s), c["body"])
    p.add(blob([(X(4.2), Y(-26.2)), (X(6.4), Y(-25.4)), (X(6.2), Y(-23.4)), (X(4.4), Y(-24.4))], 3), c["beak"])
    p.dec(circ(X(3.2), Y(-25.8), 0.45 * s), INK)



# ---------- Baby Elephant ----------
p = Pic("elephant", "Baby Elephant", 1, 20, 240)
sky = p.pal("#CFEFFF")
grass = p.pal("#A8E07E")
grey = p.pal("#AEBEDD")
dark = p.pal("#8C9DC4")
pink = p.pal("#FFB3C8")
water = p.pal("#5BC0F0")
yel = p.pal("#FFD84D")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(13, 13, 8), yel)
p.add(blob([(-4, 80), (16, 76), (40, 73), (66, 75), (104, 78), (104, 104), (-4, 104)]), grass)
p.add(ell(83, 91, 12, 4), water)
for x, y in [(9, 91), (56, 94)]:
    for k in range(5):
        p.add(circ(*at(x, y, 3.6, -90 + k * 72), 2.6), pink)
    p.add(circ(x, y, 2.4), yel)
S1, CX, CY = 1.06, 35, 61
elephant(p, CX, CY, S1, dict(body=grey, dark=dark, ear=pink, cheek=pink, nail="#FFFFFF"), trunk="up")
# the fountain, out of the end of its trunk
tx, ty = CX + 41 * S1, CY - 30 * S1
for pts, ws in [([(0, -4.6), (0, -11), (0, -17)], [4.8, 4.2, 3.8]),
                ([(-0.8, -4.6), (-2.6, -11.6), (-7, -16), (-12, -14.6), (-14.6, -9)], [4.8, 4.4, 4, 3.8, 3.8]),
                ([(0.8, -4.6), (2.6, -11.6), (7, -16), (12, -14.6), (14.6, -9)], [4.8, 4.4, 4, 3.8, 3.8])]:
    jet, _ = tube([(tx + a, ty + b) for a, b in pts], ws)
    p.add(jet, water)
p.add(circ(tx, ty - 18.6, 2.8), water)
for dx, dy in [(-15.6, -1.6), (15.6, -1.6), (-8.4, -6.4), (8.4, -6.4)]:
    p.add(teardrop(tx + dx, ty + dy, 2.2), water)
pics.append(p)


# ---------- Giraffe ----------
p = Pic("giraffe", "Giraffe", 2, 18, 240)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
grass = p.pal("#A8E07E")
leafc = p.pal("#4FB35E")
bark = p.pal("#9A6B4A")
gold = p.pal("#FFD45C")
spot = p.pal("#E8963F")
pink = p.pal("#FF9EB8")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(12, 12, 7), gold)
for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
    p.add(circ(31 + dx, 13 + dy, r), white)
p.add(blob([(-4, 88), (30, 85), (64, 88), (104, 84), (104, 104), (-4, 104)]), grass)
# the acacia, its leafy branch reaching out to the giraffe
p.add(blob([(85, 104), (88, 78), (89, 46), (83, 32), (88, 29), (92, 38), (97, 27), (104, 25), (104, 40), (97, 50), (96, 76), (100, 86), (104, 88), (104, 104)], 3), bark)
p.add(blob([(76, 14), (80, 4), (90, -4), (106, -4), (106, 32), (96, 34), (86, 32), (80, 28)], 5), leafc)
for x, y, r in [(80, 21, 4.6), (82, 28, 4.4)]:
    p.add(circ(x, y, r), leafc)
for x, y, ln, deg in [(78.4, 23, 10, 190), (78.4, 30.6, 9, 215), (81.4, 35, 8, 250)]:
    p.add(blob(turn([(x - ln / 2, y), (x - ln * 0.15, y - ln * 0.24), (x + ln / 2, y), (x - ln * 0.15, y + ln * 0.24)], x, y, deg - 180), 4), leafc)
for x, y in [(8, 94), (62, 95)]:
    for k in range(5):
        p.add(circ(*at(x, y, 3.6, -90 + k * 72), 2.8), pink)
    p.add(circ(x, y, 2.4), gold)
giraffe(p, 33, 63, 1.0, dict(body=gold, dark=spot, spot=spot, hoof=bark, cheek=pink),
        neck=((9, -5), (14, -18), (20, -32), (24, -43)), seed=4, patch=4.3, hs=1.3)
pics.append(p)


# ---------- Lion and Cub ----------
p = Pic("lion-cub", "Lion and Cub", 3, 10.5, 480)
sky = p.pal("#CFEDFF")
gold = p.pal("#FBE07E")
gold2 = p.pal("#E6B94E")
green = p.pal("#7CC46A")
lionc = p.pal("#F6B352")
liond = p.pal("#E39A3B")
mane = p.pal("#C2602C")
cream = p.pal("#FFF1D6")
brown = p.pal("#7A4A33")
pink = p.pal("#FF9EB0")
p.add(rect(0, 0, 100, 100), sky)
for k in range(10):
    a = k * 36 + 18
    p.add(polyp([at(84, 15, 9.5, a - 8), at(84, 15, 14, a), at(84, 15, 9.5, a + 8)]), gold2)
p.add(circ(84, 15, 8.6), gold)
# a flat-topped acacia far away
p.add(blob([(86, 64), (87.4, 52), (84.6, 44.6), (89, 47), (93.4, 44.6), (90.6, 52), (91.4, 64)], 3), brown)
p.add(blob([(74, 44), (78, 39), (86, 37), (96, 37.4), (103, 40), (104, 45), (96, 46.4), (86, 46.4), (78, 46.4)], 4), green)
# the golden grass
p.add(blob([(-4, 62), (20, 58), (46, 61), (70, 57), (104, 60), (104, 104), (-4, 104)], 5), gold)
for x, y, h in [(4, 74, 10), (95, 74, 9), (8, 98, 11), (48, 101, 9), (92, 101, 9), (70, 102, 8)]:
    grass_tuft(p, x, y, h, gold2)
lion(p, 33, 33, 1.02, dict(body=lionc, dark=liond, mane=mane, cream=cream, nose=brown, inner=pink, cheek=pink),
     tail=((-13, 46), (-22, 50), (-27.5, 44), (-27, 35)))
cub(p, 80, 95, 1.22, dict(body=lionc, dark=liond, cream=cream, nose=brown, tuft=mane, inner=pink, cheek=pink), d=-1)
# the butterfly the cub is playing with
bx, by = 60, 52
for sx in (-1, 1):
    p.add(blob([(bx + sx * 0.6, by - 0.6), (bx + sx * 3.6, by - 4.6), (bx + sx * 6.6, by - 4.4), (bx + sx * 6.4, by - 0.6), (bx + sx * 1, by + 0.6)], 4), pink)
    p.add(blob([(bx + sx * 0.6, by + 0.2), (bx + sx * 4.6, by + 1.2), (bx + sx * 4.4, by + 4.4), (bx + sx * 1.4, by + 3.6)], 4), gold)
p.dec(ell(bx, by, 0.7, 3.2), INK)
for sx in (-1, 1):
    p.dec(line(flat(smooth([(bx + sx * 0.4, by - 3), (bx + sx * 1.2, by - 5.2), (bx + sx * 2.4, by - 6)], False, 4)), 0.3), INK)
pics.append(p)


# ---------- Zebras ----------
p = Pic("zebras", "Zebras", 4, 9, 480)
sky = p.pal("#BFE6FF", "#DDF2FF")
sun = p.pal("#FFE066")
white = p.pal("#FFFFFF")
hill = p.pal("#C9E3A0")
ground = p.pal("#E6D77E", "#D8C267")
grass = p.pal("#A8CF5E", "#86B84A")
canopy = p.pal("#5FAE56", "#7CC46A")
bark = p.pal("#8E6146")
black = p.pal("#34333F")
grey = p.pal("#D5D8E3")
muzzle = p.pal("#6B6577")
pink = p.pal("#FFA6BE")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 0, 0, 56, 0.04))
p.add(circ(86, 14, 8), sun)
for cx_, cy_, sc in [(56, 12, 1), (20, 26, 0.75)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx_ + dx * sc, cy_ + dy * sc, r * sc), white)
p.add(blob([(-4, 60), (16, 52), (36, 56), (60, 50), (84, 54), (104, 50), (104, 64), (-4, 64)], 5), hill)
p.add(blob([(-4, 60), (30, 57), (64, 60), (104, 57), (104, 104), (-4, 104)], 5), band=bline(ground, 2, 0, 58, 0, 100, 0.05))
# the acacia: a crooked trunk and a flat, layered crown
p.add(blob([(10, 82), (13, 64), (12, 50), (6, 38), (9, 37), (15, 46), (17, 36), (21, 30), (23, 31), (19, 40), (18, 50), (19, 64), (23, 82)], 3), bark)
p.add(blob([(-4, 34), (4, 27), (18, 24), (34, 25), (42, 30), (36, 34), (20, 35), (4, 36)], 4), canopy)
p.add(blob([(2, 28), (8, 22), (20, 19), (32, 21), (36, 26), (24, 28), (10, 29)], 4), canopy + 1)
# tall grass behind the zebras
rnd = random.Random(21)
for k, x in enumerate([57, 65]):
    for j in range(3):
        a = -90 + (j - 1) * 16 + rnd.uniform(-6, 6)
        h = rnd.uniform(14, 18)
        tip = at(x + (j - 1) * 1.6, 76, h, a)
        p.add(leaf_shape(x + (j - 1) * 1.6, 77, tip[0], tip[1], 3, bend=0.1 if j % 2 else -0.08), grass + (k + j) % 2)
zebra(p, 33, 63, 0.98, dict(body=white, dark=grey, stripe=black, muzzle=muzzle, inner=pink, cheek=pink),
      neck=((12, -6), (18, -10.5), (22, -13)), ha=72)
zebra(p, 84, 73, 0.72, dict(body=white, dark=grey, stripe=black, muzzle=muzzle, inner=pink, cheek=pink), d=-1, foal=True,
      neck=((10, -6), (15, -13), (19, -19)), ha=20, sw=3)
# tall grass in front
for k, (x, hm) in enumerate([(4, 0.75), (59, 1), (66, 0.9), (97, 1)]):
    for j in range(3):
        a = -90 + (j - 1) * 14 + rnd.uniform(-6, 6)
        h = rnd.uniform(20, 27) * hm
        tip = at(x + (j - 1) * 1.6, 101, h, a)
        p.add(leaf_shape(x + (j - 1) * 1.6, 106, tip[0], tip[1], 3, bend=0.1 if j % 2 else -0.08), grass + (k + j) % 2)
for x, y, w in [(44, 22, 3), (50, 26, 2.4), (70, 34, 2.6)]:
    p.dec(line(flat(arc(x - w / 2, y, w / 2, w * 0.4, 200, 340, 5)) + flat(arc(x + w / 2, y, w / 2, w * 0.4, 200, 340, 5)), 0.5), "#4A4A5A")
pics.append(p)


# ---------- Monkeys in the Trees ----------
p = Pic("monkeys", "Monkeys in the Trees", 5, 8, 600)
sky = p.pal("#D7F3FF", "#EEFAFF")
far = p.pal("#A9DDA8", "#8CCB8E", "#6DB97E")
leafc = [p.pal(c) for c in ["#2F8A4A", "#45A85A", "#6CC567", "#98DB74"]]
bark = p.pal("#A06E4A", "#7E5236")
vine = p.pal("#7A9E3A")
fur = p.pal("#9A6040")
fur2 = p.pal("#C48B5A")
fur3 = p.pal("#B07548")
tail = p.pal("#7E4B32")
tan = p.pal("#F4D2A6")
earp = p.pal("#F7B6C2")
yel = p.pal("#FFE45C", "#F2C230")
black = p.pal("#34333F")
beak = p.pal("#FF8A2B")
red = p.pal("#E8453C")
pink = p.pal("#FF8FB8")
magenta = p.pal("#E85AA6")
purple = p.pal("#B98CF0")
blue = p.pal("#5BB8F0")
moss = p.pal("#A7C957")
orange = p.pal("#FFB347")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 0, 0, 40, 0.04))
# the far jungle, in layers
for k, pts in enumerate([[(-4, 44), (8, 30), (20, 34), (34, 24), (50, 30), (64, 22), (80, 28), (94, 20), (104, 26)],
                         [(-4, 58), (10, 46), (24, 50), (40, 42), (56, 48), (70, 40), (86, 46), (104, 40)],
                         [(-4, 74), (12, 64), (28, 68), (44, 60), (60, 66), (76, 58), (92, 64), (104, 58)]]):
    p.add(blob(pts + [(104, 104), (-4, 104)], 5), far + k)
# the two trees and their branches: a low one on the left, a high one on the right
p.add(blob([(-4, 104), (11, 104), (11.4, 80), (12, 50), (13, 20), (14, -4), (-4, -4)], 3), band=bline(bark, 2, 0, 0, 14, 0))
br1, _ = tube([(9, 80), (24, 79), (40, 80), (54, 79), (62, 76)], [6.4, 5.6, 5, 4.2, 3])
p.add(br1, bark)
p.add(blob([(104, 104), (89, 104), (88.6, 80), (88, 50), (87, 20), (86, -4), (104, -4)], 3), band=bline(bark, 2, 100, 0, 86, 0))
br2, _ = tube([(91, 40), (78, 40), (64, 38.6), (52, 39.4), (44, 37)], [6, 5.2, 4.6, 3.8, 2.8])
p.add(br2, bark)
for pts in [[(50, 80.4), (40, 81), (30, 80.2)], [(80, 41), (70, 40), (62, 39.6)]]:
    p.dec(curve(pts, 0.5), "#6B4530")
for x, y, rx, ry in [(4, 60, 3.4, 5), (96, 72, 3.2, 4.6), (7, 22, 2.6, 4)]:
    p.add(ell(x, y, rx, ry), bark + 1)
for x, y, w in [(30, 77.6, 7), (70, 37.4, 6), (56, 37, 4.6)]:
    p.add(blob([(x - w / 2, y + 1), (x - w / 4, y - 0.8), (x + w / 4, y - 1), (x + w / 2, y + 1)], 3), moss)
# the canopy: leaves hanging from the top
rnd = random.Random(9)
for k in range(12):
    x0 = -2 + k * 9.4
    for j, (dy, ln) in enumerate([(0, 15), (6, 11)]):
        deg = 90 + rnd.uniform(-35, 35)
        cx_, cy_ = at(x0 + (4 if j else 0), dy - 3, ln / 2, deg)
        p.add(leaf(cx_, cy_, ln, deg), leafc[(k + j * 2) % 4])
# vines hanging down
for pts in [[(36, 2), (35, 9), (35.4, 17)], [(20, 4), (22, 18), (19, 34), (21, 50)], [(62, 4), (60, 14), (63, 26)]]:
    p.add(curve(pts, 1.4), vine)
for x, y, deg in [(21.6, 14, -30), (20.6, 26, 210), (20.6, 40, -30), (60.6, 12, 210), (62.4, 20, -30)]:
    p.add(leaf(*at(x, y, 2.4, deg), 5, deg), leafc[3])
# the bunch of bananas on the high branch
p.dec(line([55, 41, 55, 43.6], 0.8), "#6B8E2E")
for k, (dx, dy, deg) in enumerate([(-3.6, 46.2, 70), (-1.2, 47.2, 80), (1.2, 47.2, 100), (3.6, 46.2, 110), (-2.4, 49.8, 75), (2.4, 49.8, 105)]):
    banana(p, 55 + dx, dy, 0.85, deg, yel + k % 2)
# the toucan on the high branch
toucan(p, 77, 37.6, 1.1, dict(body=black, chest=yel, beak=beak, tip=red), d=-1)
# the monkeys swinging: one on a vine reaching for the bananas, one hanging from the high branch
monkey(p, 40, 25, 0.95, dict(fur=fur3, tan=tan, dark=tail, inner=earp), pose="swing", d=-1)
monkey(p, 66, 49, 0.95, dict(fur=fur, tan=tan, dark=tail, inner=earp), pose="swing")
# big leaves at the bottom
for x, y, ln, deg, k in [(22, 102, 24, -100, 1), (92, 100, 26, -110, 0), (78, 102, 22, -80, 2), (44, 104, 20, -60, 3),
                         (62, 104, 22, -120, 1), (54, 100, 16, -90, 2), (70, 92, 16, -140, 3), (84, 86, 14, -60, 1), (100, 84, 14, -120, 3)]:
    p.add(leaf(*at(x, y, ln / 2, deg), ln, deg), leafc[k])
# the monkeys sharing bananas on the low branch
monkey(p, 24, 62, 1.15, dict(fur=fur, tan=tan, dark=tail, inner=earp), pose="give")
banana(p, 37.6, 70.4, 1.15, 20, yel)
monkey(p, 46, 66, 0.85, dict(fur=fur2, tan=tan, dark=fur, inner=earp), pose="reach", d=-1)
for x, y, r, c, m in [(70, 84, 3.6, pink, yel), (92, 90, 3.6, magenta, orange), (80, 94, 3, purple, yel), (60, 94, 3, red, orange),
                      (96, 30, 3, pink, orange), (46, 12, 2.6, magenta, yel), (74, 16, 2.6, red, orange), (6, 40, 2.8, purple, yel)]:
    hibiscus(p, x, y, r, c, m)
for x, y in [(82, 62), (36, 46)]:
    for sx in (-1, 1):
        p.add(ell(x + sx * 1.9, y - 1, 1.9, 1.4, sx * 30), blue)
        p.add(ell(x + sx * 1.6, y + 1.2, 1.4, 1, -sx * 30), purple)
    p.dec(line([x, y - 1.6, x, y + 1.8], 0.45), INK)
pics.append(p)


# ---------- The Waterhole ----------
p = Pic("waterhole", "The Waterhole", 6, 6.5, 800)
sky = p.pal("#7F6CC2", "#A879C4", "#D987B4", "#F59A97", "#FFB57E", "#FFD27E")
sun = p.pal("#FFF5C2", "#FFE38A")
cloud = p.pal("#FFC9B8")
hills = p.pal("#B07CA8", "#93679C")
crown = p.pal("#5E7A3A", "#738F45")
trunk = p.pal("#5A3E36")
ground = p.pal("#F2C77A", "#E7B467", "#D99D55")
tuft = p.pal("#C49A45")
water = p.pal("#FFE1A6", "#FFC29A", "#F5A8B8", "#D9A2D0")
refl = p.pal("#B98AC4")
grey = p.pal("#A9A8C6", "#8C8BAE")
earp = p.pal("#F4B6C6")
ivory = p.pal("#FFF6E0")
gold = p.pal("#FFD45C")
spot = p.pal("#D98B3A")
brown = p.pal("#7A4A33")
white = p.pal("#FFFFFF")
black = p.pal("#34333F")
zgrey = p.pal("#D5D8E3")
muzzle = p.pal("#6B6577")
hip = p.pal("#8F9AC8", "#C3CAEA")
flam = p.pal("#FF7FA6", "#FFC2D2")
reed = p.pal("#6FA04A", "#8DBA5A")
# the sunset sky, the sun and its glow, clouds, birds and the hills
p.add(rect(0, 0, 100, 60), band=bline(sky, 6, 0, 0, 0, 52, 0.03))
p.add(circ(52, 50, 15), sun + 1)
p.add(circ(52, 50, 11), sun)
for x, y, w in [(20, 20, 18), (78, 14, 22), (40, 32, 12), (66, 30, 10)]:
    p.add(blob([(x - w / 2, y + 1), (x - w / 4, y - 1.4), (x + w / 6, y - 1.8), (x + w / 2, y), (x + w / 4, y + 1.6), (x - w / 4, y + 1.8)], 4), cloud)
for x, y, w in [(30, 10, 2.6), (35, 13, 2.2), (26, 14, 2), (52, 20, 2.4), (57, 18, 2)]:
    p.dec(line(flat(arc(x - w / 2, y, w / 2, w * 0.45, 200, 340, 5)) + flat(arc(x + w / 2, y, w / 2, w * 0.45, 200, 340, 5)), 0.45), "#4A3A5E")
p.add(blob([(-4, 54), (10, 46), (24, 49), (36, 45), (48, 50), (60, 48), (74, 43), (90, 47), (104, 44), (104, 60), (-4, 60)], 5), hills)
p.add(blob([(-4, 56), (16, 52), (34, 55), (52, 52), (70, 55), (88, 51), (104, 54), (104, 62), (-4, 62)], 5), hills + 1)
# the savanna and the acacias
p.add(blob([(-4, 58), (24, 56), (52, 58), (80, 56), (104, 58), (104, 104), (-4, 104)], 5), band=bline(ground, 3, 0, 56, 0, 100, 0.05))
acacia(p, 10, 62, 30, 30, trunk, crown, crown + 1)
acacia(p, 93, 63, 32, 26, trunk, crown, crown + 1)
acacia(p, 59, 58.4, 11, 13, trunk, crown)
# a giraffe far away on the plain
giraffe(p, 68, 59, 0.26, dict(body=gold, dark=spot, spot=spot, hoof=brown), d=-1, hs=1.2, neck=((9, -5), (13, -18), (18, -30), (21, -38)))
# the waterhole, with the sunset in it
pool = blob([(12, 81), (20, 75), (38, 73.4), (56, 74), (70, 74.6), (77, 79), (73, 87), (58, 93), (36, 94), (18, 90)], 5)
p.add(pool, band=bline(water, 4, 0, 74, 0, 93, 0.04))
for x, y, rx in [(52, 77, 5), (52, 80.4, 3.8), (52, 83.6, 2.6)]:
    p.add(ell(x, y, rx, 0.9), sun, inside=pool)
EL = (25, 60, 0.5)
eld = dict(body=grey, dark=grey + 1, ear=earp, tusk=ivory)
gid = dict(body=gold, dark=spot, spot=spot, hoof=brown)
zbd = dict(body=white, dark=zgrey, stripe=black, muzzle=muzzle)
fld = dict(body=flam, light=flam + 1, beak=black)
reflection(p, lambda q: elephant(q, *EL, eld, trunk="drink", tusks=True), EL[1] + 24 * EL[2], refl, pool)
FL = [(62, 86.4), (68.4, 83.6)]
for x, y in FL:
    reflection(p, lambda q: flamingo(q, x, y, 0.58, fld, d=-1), y, refl, pool)
# the animals on the far shore: the elephant drinking, a zebra foal and the giraffe nibbling the acacia
elephant(p, *EL, eld, trunk="drink", tusks=True)
zebra(p, 50, 63.6, 0.4, zbd, d=1, foal=True, neck=((10, -6), (15, -13), (19, -19)), ha=40, sw=1.6)
giraffe(p, 81, 55, 0.44, dict(gid, cheek=earp), hs=1.1, neck=((9, -5), (14, -18), (19, -32), (22, -41)))
# the hippo with a little egret on its back, and the flamingos
hippo(p, 38, 88.6, 0.72, dict(body=hip, light=hip + 1, inner=earp, cheek=earp), d=1)
p.add(ell(30.6, 84.8, 2.4, 1.5, -10), white)
p.add(circ(33, 82.6, 1.1), white)
p.dec(polyp([(33.9, 82.4), (36.2, 82.8), (33.9, 83.2)]), "#FFB347")
p.dec(circ(33.2, 82.3, 0.32), INK)
for x, y in FL:
    flamingo(p, x, y, 0.58, fld, d=-1)
# on the near shore: the baby elephant drinking and the zebra mum
elephant(p, 9, 84, 0.3, dict(body=grey, dark=grey + 1, ear=earp, cheek=earp), trunk="drink")
zebra(p, 86, 79, 0.46, zbd, d=-1, neck=((12, -6), (18, -4), (22, 0)), ha=95, sw=1.7)
# reeds and grass on the near shore
rnd = random.Random(31)
for k, (x, y, h) in enumerate([(4, 100, 12), (26, 101, 11), (66, 101, 12), (48, 102, 9), (98, 100, 12)]):
    for j in range(4):
        a = -90 + (j - 1.5) * 14 + rnd.uniform(-5, 5)
        tip = at(x + (j - 1.5) * 1.3, y, h * rnd.uniform(0.75, 1), a)
        p.add(leaf_shape(x + (j - 1.5) * 1.3, y + 2, tip[0], tip[1], 1.8, bend=0.12 if j % 2 else -0.1), reed + (k + j) % 2)
for x, y, h in [(40, 66, 4), (34, 99, 5), (56, 99, 4), (78, 97, 4), (98, 68, 4)]:
    for j in range(3):
        tip = at(x + (j - 1) * 1.2, y, h, -90 + (j - 1) * 22)
        p.add(leaf_shape(x + (j - 1) * 1.2, y + 1, tip[0], tip[1], 1.5, bend=0.1), tuft)
pics.append(p)
