"""Bunnies shelf: a bunny face, a bunny with a carrot, an Easter bunny, a burrow, a vegetable patch and a meadow."""
import math, random, sys
from shapes import *
from royal import INK

pics = []


def bunny(p, cx, cy, s, c, d=1, pose="sit", tilt=(-12, 12), hold=None):
    """A bunny with its feet on the ground at (cx, cy), facing us (pose "sit", about 58*s tall with its ears) or side
    on and facing right (d=1) or left (d=-1): "hop", "side" (sitting), "nibble" (head down) or "sleep".
    c maps fur, fur2 (muzzle, tummy and tail) and ear (inside the ears), and optionally nose, cheek and spot (patches).
    Parts too small to tap for the picture's grid are drawn as details (deco) in their paint's color.
    tilt leans the two ears of a front-facing bunny, in degrees; hold() draws something held under the front paws."""
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    thr = 1100 / p.d["res"]

    def put(shape, key, size, inside=None):
        col = c.get(key)
        if col is None: return
        if size * s >= thr: p.add(shape, col, inside=inside)
        else: p.dec(dict(shape, **({"in": inside} if inside else {})), p.colors[col - 1])

    def ear(a, b, length, width, deg, inner=True):
        sn, cs = math.sin(math.radians(deg)), math.cos(math.radians(deg))
        ca, cb = a + sn * length / 2, b - cs * length / 2
        p.add(E(ca, cb, width, length / 2, deg), c["fur"])
        if inner: put(E(ca - sn * length * 0.06, cb + cs * length * 0.06, width * 0.5, length * 0.36, deg), "ear", width)

    def spots(shape, pts):
        if "spot" not in c: return
        for a, b, rx, ry in pts:
            put(E(a, b, rx, ry), "spot", 2 * ry, inside=shape)

    def face_side(hx, hy, closed=False):
        put(circ(X(hx + 5.8), Y(hy + 2), 2.8 * s), "fur2", 5.6)
        put(E(hx + 8.2, hy + 0.4, 1.1, 0.85), "nose", 1.7)
        put(E(hx + 2.4, hy + 3.2, 1.7, 1.2), "cheek", 2.4)
        if closed:
            p.dec(line(flat(P(arc(hx + 2.6, hy - 1.4, 1.5, 1, 20, 160, 6))), 0.45 * s), INK)
        else:
            p.dec(E(hx + 2.6, hy - 2, 1.1, 1.45), INK)
            p.dec(circ(X(hx + 2.6 + 0.35), Y(hy - 2.6), 0.4 * s), "#FFFFFF")
        if s >= 0.45:
            for k in (-1, 1):
                p.dec(line(flat(P([(hx + 7, hy + 2 + k * 0.3), (hx + 11, hy + 1.5 + k * 1.3)])), 0.22 * s), "#8A7F8E")

    if pose == "sit":
        for sx in (-1, 1):
            p.add(E(sx * 6.5, -2.6, 5.5, 3), c["fur"])
        body = E(0, -13, 12, 12.5)
        p.add(body, c["fur"])
        spots(body, [(-7, -17, 5, 4.5), (8, -7, 4, 3.5)])
        put(E(0, -11.5, 7.5, 8.5), "fur2", 15)
        for sx, t in zip((-1, 1), tilt):
            ear(sx * 4.6, -35, 22, 4, t)
        head = E(0, -29, 11, 9.5)
        p.add(head, c["fur"])
        spots(head, [(6.5, -33, 4.2, 3.6)])
        for sx in (-1, 1):
            put(E(sx * 2.6, -25.6, 3.2, 2.5), "fur2", 5)
            put(E(sx * 7, -26.2, 2, 1.4), "cheek", 2.8)
        put(E(0, -27.8, 1.8, 1.25), "nose", 2.5)
        whiskers = s >= 0.45 and not ("cheek" in c and 2.8 * s >= thr)
        for sx in (-1, 1):
            p.dec(E(sx * 4.6, -30.5, 1.25, 1.6), INK)
            p.dec(circ(X(sx * 4.6 - 0.4), Y(-31.1), 0.45 * s), "#FFFFFF")
            if whiskers:
                for k in (-1, 1):
                    p.dec(line(flat(P([(sx * 5.2, -25.6 + k * 0.3), (sx * 9.6, -26 + k * 1.3)])), 0.22 * s), "#8A7F8E")
        p.dec(line(flat(P([(0, -26.6), (0, -25)])), 0.3 * s), INK)
        for sx in (-1, 1):
            p.dec(line(flat(P(arc(sx * 0.9, -25, 0.9, 0.7, 0, 180, 6))), 0.3 * s), INK)
        if hold: hold(X, Y, P, E)
        for sx in (-1, 1):
            p.add(E(sx * 4.4, -16.5, 2.8, 3.2), c["fur"])
    elif pose == "hop":
        p.add(E(-9.5, -3.2, 7, 2.4, 14), c["fur"])
        ear(6, -24, 17, 3.2, -48, inner=False)
        body = E(-2, -11, 12.5, 8.5, -12)
        p.add(body, c["fur"])
        spots(body, [(-4, -15, 5, 4), (5, -8, 3, 2.6)])
        put(circ(X(-14), Y(-14.5), 3.6 * s), "fur2", 7)
        p.add(E(9.5, -4.5, 3.4, 1.8, 30), c["fur"])
        ear(7.5, -25, 20, 3.8, -34)
        head = E(10, -20, 7.8, 6.8, -10)
        p.add(head, c["fur"])
        spots(head, [(8, -23, 3.4, 3)])
        face_side(10, -20)
    elif pose in ("side", "nibble"):
        hx, hy = (11, -8.5) if pose == "nibble" else (8, -22)
        body = E(-3, -10.5, 10.5, 10)
        p.add(body, c["fur"])
        spots(body, [(-6, -14, 5, 4.5), (2, -5, 3.2, 2.8)])
        p.add(E(-1, -2, 7.5, 2.3), c["fur"])
        put(circ(X(-13.2), Y(-6.5), 3.4 * s), "fur2", 6.8)
        p.add(E(7.5, -2, 2.8, 1.8), c["fur"])
        if pose == "nibble":
            ear(hx - 3, hy - 4.5, 18, 3.4, -62, inner=False)
            ear(hx - 1, hy - 5, 19, 3.6, -48)
        else:
            ear(hx - 3, hy - 4.5, 18, 3.4, -24, inner=False)
            ear(hx - 0.5, hy - 5, 20, 3.8, -8)
        head = E(hx, hy, 7.6, 6.6, -8)
        p.add(head, c["fur"])
        spots(head, [(hx - 2, hy - 3, 3.4, 3)])
        face_side(hx, hy)
    elif pose == "sleep":
        body = E(-1, -6.5, 14, 7)
        p.add(body, c["fur"])
        spots(body, [(-4, -9, 5, 3.6)])
        put(circ(X(-14.5), Y(-8.5), 3.2 * s), "fur2", 6.4)
        head = E(10, -5.6, 7, 5.6)
        p.add(head, c["fur"])
        p.add(E(0.5, -12, 9.5, 2.6, -6), c["fur"])
        put(E(1, -12, 7, 1.2, -6), "ear", 2.4)
        face_side(9, -5.6, closed=True)


def egg(p, x, y, rx, ry, base, pat, kind, deg=0, pat2=None):
    """A painted egg: a shell in base paint with two stripes, a zigzag, dots or a band with a heart, in pat (and pat2)."""
    shell = ell(x, y, rx, ry, deg)
    p.add(shell, base)
    T = lambda pts: turn(pts, x, y, deg)
    band = lambda y0, y1: polyp(T([(x - rx * 1.2, y + y0 * ry), (x + rx * 1.2, y + y0 * ry), (x + rx * 1.2, y + y1 * ry), (x - rx * 1.2, y + y1 * ry)]))
    if kind == "stripes":
        p.add(band(-0.5, -0.18), pat, inside=shell)
        p.add(band(0.16, 0.48), pat2 or pat, inside=shell)
    elif kind == "zigzag":
        n = 4
        top = [(x - rx * 1.3 + k * rx * 2.6 / n, y + (-0.3 if k % 2 else 0.1) * ry) for k in range(n + 1)]
        p.add(polyp(T(top + [(q[0], q[1] + ry * 0.4) for q in top[::-1]])), pat, inside=shell)
        if pat2:
            for dy in (-0.68, 0.68):
                p.add(circ(*T([(x, y + dy * ry)])[0], rx * 0.3), pat2)
    elif kind == "dots":
        for a, b in [(-0.4, -0.35), (0.4, -0.35), (0, 0.15), (-0.42, 0.55), (0.42, 0.55), (0, -0.72)]:
            p.add(circ(*T([(x + a * rx, y + b * ry)])[0], rx * 0.27), pat if b < 0.3 or not pat2 else pat2)
    elif kind == "band":
        p.add(band(-0.12, 0.3), pat, inside=shell)
        if pat2:
            p.add(heart(*T([(x, y - ry * 0.5)])[0], rx * 0.75, deg=deg), pat2)


def carrot(p, x0, y0, x1, y1, w, orange, leaf, ridge="#E07A22"):
    """A carrot from its top at (x0, y0) to its tip at (x1, y1), w wide at the top, with three leaves."""
    a = math.atan2(y1 - y0, x1 - x0)
    nx, ny = -math.sin(a), math.cos(a)
    L = math.hypot(x1 - x0, y1 - y0)
    for k, da in enumerate((-35, 0, 35)):
        lx, ly = x0 - math.cos(a + math.radians(da)) * w * 0.9, y0 - math.sin(a + math.radians(da)) * w * 0.9
        p.add(ell(lx, ly, w * 0.24, w * 0.85, math.degrees(a + math.radians(da)) + 90), leaf)
    pts = [(x0 + nx * w / 2, y0 + ny * w / 2), (x0 + math.cos(a) * L * 0.5 + nx * w * 0.36, y0 + math.sin(a) * L * 0.5 + ny * w * 0.36),
           (x1, y1), (x0 + math.cos(a) * L * 0.5 - nx * w * 0.36, y0 + math.sin(a) * L * 0.5 - ny * w * 0.36),
           (x0 - nx * w / 2, y0 - ny * w / 2), (x0 - math.cos(a) * w * 0.15, y0 - math.sin(a) * w * 0.15)]
    p.add(blob(pts, 4), orange)
    for t, sd in ((0.25, 1), (0.45, -1), (0.65, 1)):
        bx, by = x0 + math.cos(a) * L * t, y0 + math.sin(a) * L * t
        half = w * 0.42 * (1 - t * 0.9)
        p.dec(line([bx + sd * nx * half, by + sd * ny * half, bx + math.cos(a) * w * 0.12, by + math.sin(a) * w * 0.12], max(0.25, w * 0.05)), ridge)


def butterfly(p, x, y, s, c1, c2, a=0):
    for sx in (-1, 1):
        p.add(ell(x + 1.9 * sx * s, y - 0.8 * s, 2.1 * s, 2.7 * s, 25 * sx + a), c1)
        p.add(ell(x + 1.5 * sx * s, y + 1.9 * s, 1.4 * s, 1.8 * s, 40 * sx + a), c2)
    p.dec(line([x, y - 2.2 * s, x, y + 2.6 * s], 0.55 * s), INK)
    for sx in (-1, 1):
        p.dec(line([x, y - 2 * s, x + sx * 1.2 * s, y - 3.6 * s], 0.25 * s), INK)


def tulip(p, x, y, s, petal, leaf, stem_to):
    p.add(line([x, y + 2 * s, x, stem_to], 1.6 * s), leaf)
    p.add(ell(x + 2.2 * s, y + 8 * s, 1.6 * s, 3.8 * s, 30), leaf)
    p.add(blob([(x - 3 * s, y - 3 * s), (x - 1.5 * s, y - 1.2 * s), (x, y - 3.6 * s), (x + 1.5 * s, y - 1.2 * s),
                (x + 3 * s, y - 3 * s), (x + 2.8 * s, y + 1.2 * s), (x, y + 2.8 * s), (x - 2.8 * s, y + 1.2 * s)], 3), petal)


def daisy(p, x, y, r, petal, center):
    for k in range(8):
        px, py = at(x, y, r * 0.95, k * 45)
        p.add(ell(px, py, r * 0.55, r * 0.32, k * 45), petal)
    p.add(circ(x, y, r * 0.5), center)


# ---------- Bunny Face ----------
p = Pic("bunny-face", "Bunny Face", 1, 20, 240)
sky = p.pal("#CDEBFF")
fur = p.pal("#FFFFFF")
cream = p.pal("#FFE9CC")
ear = p.pal("#FFB8CC")
pink = p.pal("#FF7FA8")
purple = p.pal("#B98CF0")
grass = p.pal("#A8E07E")
p.add(rect(0, 0, 100, 100), sky)
for cx, cy, sc in [(13, 15, 1), (88, 22, 0.9)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), fur)
p.add(blob([(-4, 84), (26, 79), (60, 82), (104, 77), (104, 104), (-4, 104)]), grass)
for x, y in [(9, 91), (91, 89)]:
    flower(p, x, y, 3.4, 3.9, [purple], pink, 2.4)
for sx in (-1, 1):
    t, L = sx * 12, 40
    sn, cs = math.sin(math.radians(t)), math.cos(math.radians(t))
    bx, by = 50 + sx * 14, 42
    ex, ey = bx + sn * L / 2, by - cs * L / 2
    p.add(ell(ex, ey, 9.5, L / 2, t), fur)
    p.add(ell(ex - sn * 2.5, ey + cs * 2.5, 4.8, L * 0.37, t), ear)
p.add(ell(50, 62, 32, 27), fur)
for sx in (-1, 1):
    p.add(ell(50 + sx * 7.8, 72.5, 8.6, 6.6), cream)
    p.add(ell(50 + sx * 21, 68.5, 5.4, 3.6), pink)
p.add(heart(50, 66.5, 10), pink)
flower(p, 67.5, 37.5, 3.6, 4.2, [purple], pink, 2.6)
for sx in (-1, 1):
    p.dec(ell(50 + sx * 12, 56, 3.6, 4.6), INK)
    p.dec(circ(50 + sx * 12 - 1.2, 54.4, 1.4), "#FFFFFF")
    p.dec(circ(50 + sx * 12 + 1, 58, 0.6), "#FFFFFF")
    for k in (-1, 1):
        p.dec(line([50 + sx * 27, 74 + k * 1.2, 50 + sx * 37, 74 + k * 3.6], 0.5), "#9A8FA0")
p.dec(line([50, 70.5, 50, 73.5], 0.7), INK)
p.dec(rect(46.8, 74.6, 6.4, 4.6), "#FFFFFF")
p.dec(line([46.8, 74.6, 46.8, 79.2, 53.2, 79.2, 53.2, 74.6], 0.5), "#9A8FA0")
p.dec(line([50, 74.6, 50, 79.2], 0.4), "#9A8FA0")
for sx in (-1, 1):
    p.dec(line(flat(arc(50 + sx * 3, 73.5, 3, 2, 10, 170, 8)), 0.7), INK)
pics.append(p)

# ---------- Bunny and Carrot ----------
p = Pic("carrot-bunny", "Bunny and Carrot", 2, 18, 240)
sky = p.pal("#D4F0FF")
sun = p.pal("#FFD84D")
grass = p.pal("#A8E07E")
fur = p.pal("#C58F5E")
cream = p.pal("#F7E3C6")
pink = p.pal("#FF9EB8")
orange = p.pal("#FF9A3C")
leaf = p.pal("#4FAE57")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 12, 8), sun)
p.add(blob([(-4, 80), (30, 75), (64, 78), (104, 73), (104, 104), (-4, 104)]), grass)
for x, y, c in [(12, 84, pink), (88, 82, sun)]:
    p.add(line([x, y + 3, x, 99], 2.4), leaf)
    p.add(ell(x + 4, y + 10, 4.4, 2.4, -30), leaf)
    flower(p, x, y, 3.4, 4, [c], orange if c == pink else pink, 2.4)
for x, y in [(16, 20), (60, 9)]:
    for dx, dy, r in [(-5, 1.2, 4), (0, -1.2, 5.2), (5, 1.2, 4)]:
        p.add(circ(x + dx, y + dy, r), cream)


def held(X, Y, P, E):
    carrot(p, X(10.5), Y(-21), X(-6), Y(-1.5), 9, orange, leaf)


bunny(p, 48, 92, 1.35, dict(fur=fur, fur2=cream, ear=pink, nose=pink, cheek=pink), tilt=(-14, 22), hold=held)
pics.append(p)

# ---------- Easter Bunny ----------
p = Pic("easter-bunny", "Easter Bunny", 3, 10, 480)
sky = p.pal("#D8F1FF")
grass = p.pal("#9EDB7A")
leaf = p.pal("#4FAE57")
fur = p.pal("#B9B6C8")
white = p.pal("#FFFFFF")
pink = p.pal("#FF9EC4")
basket = p.pal("#D39A5E")
yel = p.pal("#FFD84D")
blue = p.pal("#7EC8F0")
purple = p.pal("#B98CF0")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(10, 10, 6.5), yel)
for cx, cy, sc in [(36, 12, 1), (80, 18, 0.85)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 72), (30, 67), (64, 70), (104, 65), (104, 104), (-4, 104)]), grass)
for x, y, c in [(6, 62, purple), (15, 68, pink), (94, 56, yel)]:
    tulip(p, x, y, 1.4, c, leaf, y + 17)
for x, y, r in [(22, 91, 3.6), (7, 86, 3.4), (94, 91, 3.6), (58, 96, 3.2)]:
    daisy(p, x, y, r, white, yel)


def held(X, Y, P, E):
    egg(p, X(0), Y(-14.5), 5.6, 7, yel, blue, "zigzag", 0, pink)


bunny(p, 33, 89, 1.05, dict(fur=fur, fur2=white, ear=pink, nose=pink, cheek=pink), tilt=(-10, 16), hold=held)
# the basket: eggs behind its rim, then the basket in front
p.add({"ring": [71, 70, 16, 2.8]}, basket, inside=rect(50, 40, 44, 30))
for x, y, base, pat, kind, deg, pat2 in [(59.5, 66, pink, white, "dots", -16, None), (69, 63.5, blue, yel, "stripes", -4, pink),
                                         (79, 64, purple, white, "zigzag", 8, None), (86, 68, yel, pink, "band", 18, None)]:
    egg(p, x, y, 5.4, 7, base, pat, kind, deg, pat2)
weave = blob([(53, 71), (89, 71), (87, 82), (80, 89), (62, 89), (55, 82)], 4)
p.add(weave, basket)
p.add(rect(52, 69.5, 38, 4.4), basket)
p.dec(dict(line([50, 80.5, 92, 80.5], 0.5), **{"in": weave}), "#A8713E")
for x in range(58, 90, 6):
    p.dec(dict(line([x, 74, x + 0.6, 90], 0.5), **{"in": weave}), "#A8713E")
p.dec(line([52, 73.9, 90, 73.9], 0.5), "#A8713E")
for sx in (-1, 1):
    p.add(ell(71 + sx * 3.8, 54.5, 3.8, 2.6, sx * 20), pink)
p.add(circ(71, 54.5, 1.8), pink)
for x, y, base, pat, kind, deg in [(47, 90, blue, white, "band", 70), (93, 79, pink, yel, "band", -20)]:
    egg(p, x, y, 4.6, 5.8, base, pat, kind, deg)
butterfly(p, 58, 30, 1.5, purple, pink, -10)
pics.append(p)

# ---------- Bunny Burrow ----------
p = Pic("bunny-burrow", "Bunny Burrow", 4, 9, 480)
sky = p.pal("#BFE6FF", "#DDF2FF")
sun = p.pal("#FFD84D")
white = p.pal("#FFFFFF")
grass = p.pal("#8FD36B", "#6FBF55")
leaf = p.pal("#4FAE57")
soil = p.pal("#A8754A", "#946240", "#7E5236")
room = p.pal("#EED2A8")
glow = p.pal("#FFF2C4")
wood = p.pal("#9A6B4A")
brown = p.pal("#C58F5E")
gray = p.pal("#B9B6C8")
cream = p.pal("#F7E3C6")
pink = p.pal("#FF9EB8")
blue = p.pal("#7EC8F0")
orange = p.pal("#FF9A3C")
p.add(rect(0, 0, 100, 32), band=bline(sky, 2, 0, 0, 0, 30))
p.add(circ(10, 9, 5.5), sun)
for cx, cy, sc in [(40, 9, 0.9), (63, 6, 0.75)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(rect(0, 26, 100, 74), band=bline(soil, 3, 0, 30, 0, 100, 0.04))
# roots of the tree, under the grass
for pts, w in [([(83, 28), (80, 33), (73, 35.5), (66, 35)], 1.4), ([(86, 28), (90, 34), (96, 38), (100, 39)], 1.4),
               ([(84.5, 30), (85, 34), (83.5, 37)], 1.1), ([(78, 34), (75, 31.5), (71, 31)], 0.8), ([(93, 36.5), (94, 41), (97, 45)], 0.8)]:
    p.dec(curve(pts, w), "#5E3B25")
p.add(rect(81.6, 8, 4.8, 22), wood)
for x, y, r in [(84, 6, 8.5), (77, 10, 6.5), (91, 10, 6.5), (84, 13, 6)]:
    p.add(circ(x, y, r), leaf)
for x, y in [(80, 5), (88, 8), (83, 12), (77, 10), (90, 13)]:
    p.add(circ(x, y, 1.4), orange if (x + y) % 2 else pink)
p.add(blob([(-4, 30), (18, 24), (40, 27), (62, 24), (104, 28), (104, 33), (60, 31), (30, 33), (-4, 34)]), band=bline(grass, 2, 0, 23, 0, 34))
for x in range(4, 100, 9):
    p.add(polyp([(x - 1.6, 30), (x, 25.6), (x + 1.6, 30)]), grass + 1)
# tunnels and rooms
tun1, _ = tube([(15, 27), (12, 34), (16, 41), (24, 45)], [7, 7.5, 7.5])
tun2, _ = tube([(40, 52), (50, 57), (60, 54)], [6.5, 6.5, 6.5])
tun3, _ = tube([(50, 56), (47, 66), (50, 76)], [6.5, 6.5, 6.5])
roomA = blob([(8, 47), (20, 40), (36, 41), (44, 50), (39, 61), (21, 63), (7, 58)])
roomB = blob([(56, 47), (68, 39), (86, 40), (95, 51), (91, 63), (73, 66), (57, 61)])
roomC = blob([(20, 81), (36, 72), (64, 72), (82, 79), (84, 90), (64, 97), (36, 97), (18, 90)])
p.add(ell(15, 27.5, 6, 2.6), soil + 2)
for sh in (tun1, tun2, tun3, roomA, roomB, roomC):
    p.add(sh, room)
p.add(ell(15, 27.5, 4.6, 1.8), soil + 2)
for x, y, rx, ry in [(4, 70, 3, 2), (93, 74, 3.5, 2.2), (30, 68, 2.4, 1.6), (70, 33, 2.6, 1.7), (96, 92, 2.6, 1.8), (6, 96, 3, 2)]:
    p.add(ell(x, y, rx, ry), soil + 2)
# room A: a bunny asleep on straw under a blanket
p.add(ell(25, 59, 15, 3.8), sun)
for x in range(13, 38, 3):
    p.dec(line([x, 57.5, x + 1.2, 60.5], 0.4), "#D9AE2C")
bunny(p, 24, 58, 0.85, dict(fur=white, fur2=cream, ear=pink, nose=pink), d=1, pose="sleep")
blanket = blob([(10, 59), (12, 52), (20, 49.5), (25, 50), (27, 57), (26, 60)], 4)
p.add(blanket, blue)
for x, y in [(15, 53.5), (21, 52.5), (17, 57), (23, 56.5)]:
    p.add(circ(x, y, 1.3), white, inside=blanket)
p.add(ell(37.6, 57, 3.8, 2.4), white)
p.dec(line([31, 45, 32.4, 45, 31, 47, 32.4, 47], 0.4), "#7E5236")
p.dec(line([34, 42, 35.6, 42, 34, 44.2, 35.6, 44.2], 0.45), "#7E5236")
# room B: a bunny having lunch under the lamp
p.dec(line([86, 40.5, 86, 45], 0.45), "#5E3B25")
p.add(circ(86, 50, 6.5), glow)
p.add(blob([(81.4, 49.8), (83, 44.6), (89, 44.6), (90.6, 49.8)], 3), sun)
p.add(rect(81, 57.6, 10, 2), wood)
p.add(rect(85.2, 59.4, 1.6, 5), wood)
carrot(p, 90, 54.8, 82.5, 56.6, 2.8, orange, leaf)
bunny(p, 69, 64, 0.62, dict(fur=brown, fur2=cream, ear=pink, nose=pink), d=1, pose="side")
p.add(rect(58.5, 43, 9, 10), wood)
p.add(rect(60, 44.5, 6, 7), white)
p.add(heart(63, 48.2, 4.6), pink)
# room C: the pantry and two little ones on the rug
p.add(ell(38, 93.5, 16, 3.6), pink)
for k, (x0, y0) in enumerate([(66, 93), (71, 93), (76, 93), (68.5, 88), (73.5, 88), (71, 83)]):
    carrot(p, x0 + 3.4, y0 - 1.6, x0 - 3.4, y0 + 1.6, 3.2, orange, leaf)
bunny(p, 32, 94, 0.48, dict(fur=gray, fur2=white, ear=pink, nose=pink), tilt=(-18, 10))
bunny(p, 45, 94, 0.44, dict(fur=cream, fur2=white, ear=pink, nose=pink), tilt=(-6, 30))
p.dec(line([24, 78, 24, 82], 0.4), "#5E3B25")
p.add(rect(21.6, 82, 4.8, 4), sun)
p.add(circ(24, 87, 2.6), glow)
pics.append(p)

# ---------- Vegetable Patch ----------
p = Pic("bunny-garden", "Vegetable Patch", 5, 8, 600)
sky = p.pal("#8FD3FF", "#AEE0FF", "#CBECFF", "#E4F6FF")
sun = p.pal("#FFF3B0", "#FFE066", "#FFC93C")
white = p.pal("#FFFFFF")
cloud = p.pal("#E3F1FA")
farhill = p.pal("#B5E39A", "#9CD683")
grass = p.pal("#8ACB64", "#76BB52")
soil = p.pal("#B07A4E", "#996440")
wall = p.pal("#E0A86A", "#C98E52")
roof = p.pal("#E5584F", "#C8413A")
door = p.pal("#5FA36B")
fence2 = p.pal("#E6E2D6")
cab = p.pal("#D7F5B8", "#A9E07E", "#6EBE4F")
orange = p.pal("#FF9A3C")
leaf = p.pal("#3E9E4D")
lettuce = p.pal("#C8F08A", "#9AD95C")
can = p.pal("#5BA8E8", "#3E86C9")
brown = p.pal("#C58F5E")
gray = p.pal("#B9B6C8")
cream = p.pal("#F7E3C6")
spot = p.pal("#8C776A")
ear = p.pal("#FFB3C8")
nose = p.pal("#FF7FA8")
purple = p.pal("#B98CF0")
p.add(rect(0, 0, 100, 52), band=bline(sky, 4, 0, 0, 0, 44, 0.03))
p.add(circ(85, 12, 8.5), band=bradial(sun, 3, 85, 12, 2, 8.5))
for k in range(10):
    x0, y0 = at(85, 12, 10, k * 36)
    x1, y1 = at(85, 12, 14, k * 36)
    p.add(line([x0, y0, x1, y1], 1.8), sun + 1)
for cx, cy, sc in [(48, 10, 1), (66, 24, 0.75), (14, 6, 0.7)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
    p.add(ell(cx, cy + 4.6 * sc, 10 * sc, 2 * sc), cloud)
p.add(blob([(-4, 40), (20, 33), (44, 37), (70, 31), (104, 36), (104, 60), (-4, 60)]), band=bline(farhill, 2, 0, 31, 0, 50, 0.04))
p.add(rect(0, 53.5, 100, 47), band=bline(grass, 2, 0, 54, 0, 100, 0.05))
# the shed
p.add(rect(4, 27, 28, 30), wall)
for x, y0, y1 in [(5.5, 30, 57), (13, 30, 37), (20, 30, 35), (20, 46.4, 57), (25.25, 30, 35), (25.25, 46.4, 57), (30.5, 30, 35), (30.5, 46.4, 57)]:
    p.dec(line([x, y0, x, y1], 0.45), "#B07A40")
p.add(polyp([(0, 29.5), (18, 13), (36, 29.5)]), roof)
p.add(polyp([(0, 29.5), (18, 13), (36, 29.5), (36, 33), (18, 16.8), (0, 33)]), roof + 1)
p.add(rect(7.5, 37, 11, 20), door)
p.add(circ(16, 47.5, 1.1), sun + 2)
p.add(rect(21, 35, 8.5, 8), sky + 2)
p.dec(line([25.25, 35, 25.25, 43], 0.6), "#FFFFFF")
p.dec(line([21, 39, 29.5, 39], 0.6), "#FFFFFF")
p.add(rect(20, 43, 10.5, 3.4), wall + 1)
for x, c in [(22.4, nose), (25.25, purple), (28.1, sun + 2)]:
    p.add(circ(x, 41.8, 1.9), c)
p.add(circ(18, 22.5, 2.4), sun + 1)
# the fence
for x in range(38, 101, 7):
    p.add(polyp([(x - 2, 59), (x - 2, 44), (x, 41.5), (x + 2, 44), (x + 2, 59)]), white)
for y in (46, 53):
    p.add(rect(34, y, 66, 2.4), fence2)
# back bed: lettuces and cabbages
p.add(blob([(36, 61), (100, 59.5), (100, 71), (36, 72.5)], 3), band=bline(soil, 2, 0, 60, 0, 72))
for k, x in enumerate(range(44, 100, 10)):
    y = 63.5
    if k % 2 == 0:
        p.add(circ(x, y, 6), band=bradial(cab, 3, x - 0.6, y - 0.6, 1.4, 6))
        for sx in (-1, 1):
            p.add(ell(x + sx * 5.4, y + 3.6, 3.8, 2.4, sx * 25), cab + 2)
        p.dec(line(flat(arc(x, y, 3.8, 3.8, 200, 330, 8)), 0.35), "#5BA040")
    else:
        p.add(blob([at(x, y + 1, 5.4 if j % 2 == 0 else 4.2, j * 30) for j in range(12)], 3), lettuce + 1)
        p.add(blob([at(x, y + 0.6, 3.4 if j % 2 == 0 else 2.6, j * 36 + 10) for j in range(10)], 3), lettuce)
# front bed: carrots
p.add(blob([(30, 84), (100, 83), (100, 94), (30, 95)], 3), band=bline(soil, 2, 0, 83, 0, 95))
for x in range(36, 100, 8):
    y = 88.5
    for da in (-28, 0, 28):
        lx, ly = at(x, y - 3.4, 3.2, -90 + da)
        p.add(ell(lx, ly, 1.1, 3.2, da), leaf)
    p.add(ell(x, y + 0.8, 2.8, 2), orange)
# watering can
p.add({"ring": [15, 78, 4.6, 1.6]}, can + 1, inside=rect(9, 70, 12, 7))
p.add(polyp([(19, 81), (28, 73), (29.6, 74.6), (21, 84.5)]), can + 1)
p.add(polyp([(27.4, 71.2), (32, 74.4), (30, 76.6), (25.8, 73.4)]), can)
p.add(blob([(8, 77.5), (22, 77.5), (21.4, 90), (8.6, 90)], 2), can)
p.add(rect(8.4, 81.6, 13.2, 2.6), can + 1)
for k in range(5):
    x = 4 + k * 6
    p.dec(line([x, 99, x + 0.6, 95.5], 0.5), "#5E9F45")
# bunnies
bunny(p, 70, 81, 0.5, dict(fur=brown, fur2=cream, ear=ear, nose=nose, cheek=nose), d=-1, pose="nibble")
carrot(p, 50, 79.5, 60, 78.5, 3.6, orange, leaf)
bunny(p, 46, 75, 0.5, dict(fur=white, fur2=cream, ear=ear, nose=nose, cheek=nose, spot=spot), d=1, pose="hop")
bunny(p, 15, 99.5, 0.5, dict(fur=gray, fur2=white, ear=ear, nose=nose, cheek=nose), tilt=(-6, 26))


def held(X, Y, P, E):
    carrot(p, X(-6), Y(-23), X(6), Y(-8), 4, orange, leaf)


bunny(p, 88, 100, 0.46, dict(fur=cream, fur2=white, ear=ear, nose=nose, cheek=nose), tilt=(-14, 8), hold=held)
for x, y, c1, c2, a in [(52, 30, purple, ear, -8), (24, 65, sun + 2, nose, 10)]:
    butterfly(p, x, y, 1.2, c1, c2, a)
for x, y, c in [(2.5, 62, purple), (33, 61, nose), (3.5, 72, sun + 1)]:
    p.add(line([x, y + 1.5, x, y + 5.5], 0.9), leaf)
    flower(p, x, y, 1.5, 1.8, [c], sun + 1 if c != sun + 1 else nose, 1.1)
pics.append(p)

# ---------- Bunny Meadow ----------
p = Pic("bunny-meadow", "Bunny Meadow", 6, 6, 800)
sky = p.pal("#8CCBF5", "#A6D8F8", "#C0E4FA", "#DAF0FC", "#EEF8FE")
sun = p.pal("#FFF4C9", "#FFE38F", "#FFCB6B")
white = p.pal("#FFFFFF")
cloud = p.pal("#E4F1FA")
farhill = p.pal("#B9DDB0", "#A3D29A")
hill = p.pal("#A8DB8E", "#8ECB78", "#76B864")
meadow = p.pal("#BEE89E", "#A5DC84")
trunk = p.pal("#9A6B4A", "#7E5236")
blossom = p.pal("#FFE3EE", "#FFC2D8", "#FF9EC0")
pond = p.pal("#BDE8FF", "#8FD3F7", "#64BDEB")
pad = p.pal("#5FB86A", "#4A9E57")
reed = p.pal("#6FA64E")
cattail = p.pal("#8A5A3A")
gray = p.pal("#B9B6C8")
brown = p.pal("#C58F5E")
cream = p.pal("#F7E3C6")
ginger = p.pal("#E8A060")
dark = p.pal("#7A6A66")
ear = p.pal("#FFB3C8")
nose = p.pal("#FF7FA8")
yel = p.pal("#FFD84D")
purple = p.pal("#B98CF0")
red = p.pal("#FF5A6E")
blue = p.pal("#7EC8F0")
orange = p.pal("#FFA94D")
leaf = p.pal("#4FA060")
p.add(rect(0, 0, 100, 52), band=bline(sky, 5, 0, 0, 0, 46, 0.03))
p.add(circ(14, 12, 8), band=bradial(sun, 3, 14, 12, 1.5, 8))
for cx, cy, sc in [(46, 10, 1), (66, 22, 0.8), (38, 28, 0.6)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
    p.add(ell(cx, cy + 4.6 * sc, 10 * sc, 2 * sc), cloud)
p.add(blob([(-4, 42), (14, 34), (32, 38), (52, 33), (70, 37), (104, 32), (104, 56), (-4, 56)]), band=bline(farhill, 2, 0, 32, 0, 50, 0.04))
p.add(blob([(-4, 54), (16, 47), (36, 50), (56, 46), (76, 50), (104, 46), (104, 72), (-4, 72)]), band=bline(hill, 3, 0, 46, 0, 68, 0.04))
p.add(blob([(-4, 66), (24, 62), (50, 65), (78, 61), (104, 64), (104, 104), (-4, 104)]), band=bline(meadow, 2, 0, 61, 0, 100, 0.05))
# the blossom tree
p.add(polyp([(80, 62), (82, 34), (86, 34), (88, 62), (91, 65), (77, 65)]), band=bline(trunk, 2, 79, 0, 89, 0))
for pts in [[(83, 40), (76, 33), (70, 30)], [(85, 38), (92, 31), (97, 29)]]:
    p.add(curve(pts, 2), trunk)
for x, y, r in [(84, 20, 12), (72, 26, 8.5), (95, 25, 8.5), (77, 15, 8), (91, 13, 8), (84, 30, 8)]:
    p.add(circ(x, y, r), band=bradial(blossom, 3, x - r * 0.3, y - r * 0.3, 0, r * 1.25))
for x, y in [(79, 19), (88, 23), (73, 27), (95, 21), (84, 13), (90, 30)]:
    flower(p, x, y, 1.1, 1.4, [white], yel, 0.8)
for x, y, a in [(70, 44, 20), (94, 48, -30), (76, 56, 60)]:
    p.add(ell(x, y, 1.4, 0.9, a), blossom + 2)
# the pond
p.add(ell(26, 76, 21, 7.5), band=bradial(pond, 3, 26, 76, 6, 21))
for x, y, r, a in [(16, 75, 3.4, 20), (32, 78, 3, -40), (24, 73, 2.6, 100)]:
    p.add(blob([at(x, y, r, a + k * 30) for k in range(11)] + [(x, y)], 3), pad + (1 if r < 3 else 0))
p.add(circ(32, 77.5, 1.3), blossom + 2)
for k, x in enumerate((5, 7.5, 10, 41, 44)):
    p.add(line([x, 80, x + (k % 2 - 0.5), 66], 1.3), reed)
    if k % 2 == 0: p.add(ell(x + (k % 2 - 0.5) * 0.7, 68, 1.1, 2.6), cattail)
for x0, y0 in [(18, 70.5), (30, 81.5)]:
    p.dec(line(flat(arc(x0, y0, 3, 0.8, 200, 340, 8)), 0.35), "#FFFFFF")
# the bunnies
bunny(p, 62, 57, 0.26, dict(fur=brown, fur2=cream, ear=ear), d=-1, pose="hop")
bunny(p, 36, 52.5, 0.22, dict(fur=white, fur2=cream, ear=ear), d=1, pose="side")
bunny(p, 84, 70.5, 0.5, dict(fur=gray, fur2=white, ear=ear, nose=nose), d=-1, pose="sleep")
bunny(p, 52, 73, 0.48, dict(fur=ginger, fur2=cream, ear=ear, nose=nose), d=1, pose="hop")
bunny(p, 70, 87, 0.58, dict(fur=gray, fur2=white, ear=ear, nose=nose, cheek=nose), d=-1, pose="nibble")
bunny(p, 44, 98, 0.62, dict(fur=white, fur2=cream, ear=ear, nose=nose, cheek=nose, spot=dark), tilt=(-10, 18))
bunny(p, 15, 97, 0.58, dict(fur=brown, fur2=cream, ear=ear, nose=nose, cheek=nose), d=1, pose="side")
bunny(p, 90, 96, 0.38, dict(fur=cream, fur2=white, ear=ear, nose=nose, cheek=nose), tilt=(-26, 8))
# wildflowers and butterflies
rnd = random.Random(7)
cols = [yel, purple, red, blue, orange, white, ear]
spots_ = [(4, 66), (58, 66), (64, 70), (94, 66), (50, 84), (30, 90), (28, 97), (58, 94), (82, 92), (97, 86), (4, 86),
          (36, 86), (62, 96), (77, 96), (97, 95), (88, 80), (4, 94), (56, 87)]
for k, (x, y) in enumerate(spots_):
    c = cols[k % len(cols)]
    p.add(line([x, y + 1.2, x + rnd.uniform(-0.5, 0.5), y + 5], 0.7), leaf)
    p.add(ell(x + 1.3, y + 3.4, 1.3, 0.65, -30), leaf)
    if k % 3 == 2: daisy(p, x, y, 1.7, c, yel if c != yel else orange)
    else: flower(p, x, y, 1.3, 1.6, [c], yel if c != yel else orange, 0.9)
for x, y, c1, c2, a in [(56, 30, purple, ear, -8), (30, 60, orange, yel, 10), (96, 56, blue, purple, -12), (64, 78, red, orange, 6)]:
    butterfly(p, x, y, 1, c1, c2, a)
pics.append(p)
