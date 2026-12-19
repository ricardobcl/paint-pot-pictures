"""Fruit and Vegetables shelf: a happy apple with a worm friend, a watermelon slice on a picnic cloth, a pineapple and
its fruit friends, a fruit bowl, a fruit market stall and an apple orchard at picking time."""
import math, random
from shapes import *
from royal import INK
from bugs import leaf_shape
from vehicles import puff_cloud, sun, wheel
from families import bust, mustache
from children import kid, ties
from forest import basket
from bunnies import carrot

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"
MOUTH = "#B5364A"


# ---------- figures ----------

def runs(p, pts, w, col, hide=(), clip=None):
    """A line through pts as a detail, left out where it passes under any of the circles (x, y, r) in hide: for the
    details of things partly covered by others drawn after them."""
    run = []
    for q in list(pts) + [None]:
        if q and not any(math.hypot(q[0] - a, q[1] - b) < r + 0.5 for a, b, r in hide):
            run.append(q)
            continue
        if len(run) > 1:
            d = line(flat(run), w)
            p.dec(dict(d, **{"in": clip}) if clip else d, col)
        run = []


def cute_face(p, x, y, s, mouth="smile", blush=BLUSH, look=0.0):
    """A cute face centred on (x, y), about 13*s wide: shiny eyes, rosy cheeks and a smile ("smile", "open" or "o"),
    all as details."""
    for sx in (-1, 1):
        ex = x + (sx * 3.4 + look) * s
        p.dec(ell(ex, y, 1.2 * s, 1.6 * s), INK)
        p.dec(circ(ex - 0.4 * s, y - 0.6 * s, 0.5 * s), WHITE)
        if blush:
            p.dec(ell(x + sx * 5.6 * s, y + 2.5 * s, 1.5 * s, 0.95 * s), blush)
    my = y + 2 * s
    if mouth == "open":
        p.dec(polyp([(x - 2.4 * s, my)] + arc(x, my, 2.4 * s, 2.6 * s, 0, 180, 10)[::-1][:-1] + [(x + 2.4 * s, my)]), MOUTH)
        p.dec(ell(x, my + 1.9 * s, 1.3 * s, 0.7 * s), "#FF7A8C")
    elif mouth == "o":
        p.dec(ell(x, my + 0.8 * s, 1 * s, 1.2 * s), MOUTH)
    else:
        p.dec(line(flat(arc(x, my - 0.3 * s, 2.3 * s, 1.8 * s, 20, 160, 8)), 0.55 * s), INK)


APPLE = [(0, -0.7), (0.32, -0.94), (0.78, -0.84), (1.0, -0.36), (0.98, 0.22), (0.8, 0.68), (0.46, 0.95), (0.16, 0.93), (0, 0.86),
         (-0.16, 0.93), (-0.46, 0.95), (-0.8, 0.68), (-0.98, 0.22), (-1.0, -0.36), (-0.78, -0.84), (-0.32, -0.94)]

def apple_shape(x, y, r, deg=0):
    """An apple's outline, r across in radius, centred on (x, y): two soft lobes at the top round a dip for its stalk."""
    return blob(turn([(x + a * r, y + b * r) for a, b in APPLE], x, y, deg), 4)


def worm(p, x, y, s, body, ring="#5FA040", d=1):
    """A little worm peeking out of a hole at (x, y), leaning out to the right (d=1) or left and waving one arm; its head
    is 9.6*s across in radius, its middle about 23*s above the hole. Returns the middle of its head."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    shape, mid = tube(P([(-2, 2), (7, -3), (12, -11), (13, -16)]), [9 * s, 9 * s, 8.6 * s, 8.2 * s])
    p.add(shape, body)
    p.add(tube(P([(16, -10), (22, -12.5), (26, -18.5)]), [4.2 * s, 4 * s, 3.8 * s])[0], body)
    p.add(circ(X(26.6), Y(-20.4), 3 * s), body)
    p.add(circ(X(13), Y(-23), 9.6 * s), body)
    for k in range(4, len(mid) - 3, 4):
        (ax, ay), (bx, by) = mid[k - 1], mid[k + 1]
        L = math.hypot(bx - ax, by - ay)
        tx, ty = (bx - ax) / L, (by - ay) / L
        cx, cy = mid[k]
        w = 4.2 * s
        p.dec(dict(curve([(cx - ty * w, cy + tx * w), (cx - tx * 1.2 * s, cy - ty * 1.2 * s), (cx + ty * w, cy - tx * w)], 0.5 * s),
                   **{"in": shape}), ring)
    for a in (-60, -20, 20):
        a = a if d > 0 else 180 - a
        p.dec(curve([at(X(26.6), Y(-20.4), 5 * s, a), at(X(26.6), Y(-20.4), 7.4 * s, a)], 0.5 * s), INK)
    return X(13), Y(-23)


def pineapple(p, x, y, rx, ry, c, h=4.6):
    """A pineapple: its body an oval rx by ry centred on (x, y), its skin a crisscross of diamonds h across in
    half-width, in rows of c["skin"] and c["skin2"], under a spiky crown of leaves in c["leaf"] and c["leaf2"] about
    1.25*ry tall."""
    top = y - ry * 0.9
    for a, L, w, col in [(-58, 0.9, 0.34, "leaf2"), (58, 0.9, 0.34, "leaf2"), (-30, 1.2, 0.36, "leaf2"), (30, 1.2, 0.36, "leaf2"),
                         (-44, 0.95, 0.3, "leaf"), (44, 0.95, 0.3, "leaf"), (-14, 1.15, 0.32, "leaf"), (14, 1.15, 0.32, "leaf"),
                         (0, 1.3, 0.34, "leaf2")]:
        tx, ty = at(x, top, ry * L, a - 90)
        p.add(leaf_shape(x + a * 0.04, top + ry * 0.12, tx, ty, ry * w, bend=0.06 if a > 0 else -0.06), c[col])
    body = ell(x, y, rx, ry)
    p.add(body, c["skin2"])
    for j in range(-12, 13):
        for i in range(-8, 9):
            if (i + j) % 2 or i % 2: continue
            cx, cy = x + i * h, y + j * h * 1.05
            pts = [(cx, cy - h * 1.05), (cx + h, cy), (cx, cy + h * 1.05), (cx - h, cy)]
            if ((cx - x) / rx) ** 2 + ((cy - y) / ry) ** 2 < 0.97:
                p.add(polyp(pts), c["skin"], inside=body)
    for j in range(-12, 13):
        for i in range(-8, 9):
            cx, cy = x + i * h, y + j * h * 1.05
            if (i + j) % 2 == 0 and ((cx - x) / (rx - 2)) ** 2 + ((cy - y) / (ry - 2)) ** 2 < 1:
                p.dec(circ(cx, cy, 0.45), "#D9902A" if i % 2 == 0 else "#B86E1A")


def banana_buddy(p, x, y, s, c, deg=0):
    """A banana standing on its tip at (x, y), about 46*s tall and 16*s wide, curving out to the right, turned by deg;
    c maps body and end (its stalk end). Returns where its face goes."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    shape, mid = tube(T([(-1, 0), (6, -8), (9, -20), (7, -33), (0, -42)]), [3 * s, 13 * s, 16.5 * s, 13 * s, 5 * s], 8)
    p.add(shape, c["body"])
    p.add(tube(T([(0.6, -41), (-1.6, -44.5), (-3.2, -47)]), [4 * s, 3.6 * s, 3.4 * s])[0], c["end"])
    p.dec(curve(T([(3.5, -4), (7.4, -12), (8.8, -22), (6.6, -32), (2, -38.5)]), 0.5 * s), "#E0AC20")
    p.dec(circ(*T([(-0.6, 0.4)])[0], 1.2 * s), "#7A4A33")
    return T([(5.6, -21)])[0]


def orange_fruit(p, x, y, r, col, leaf, dots="#F07A1A", glint=True, d=1):
    """A round orange of radius r on (x, y), its skin dimpled (details), with a leaf at the top pointing right (d=1)
    or left (d=-1); leaf=None leaves it out."""
    p.add(circ(x, y, r), col)
    if leaf:
        p.add(leaf_shape(x, y - r * 0.95, x + d * r * 0.75, y - r * 1.4, r * 0.4, bend=-0.1 * d), leaf)
    p.dec(circ(x, y - r * 0.92, max(0.5, r * 0.08)), "#7A5A2A")
    rnd = random.Random(int(x * 7 + y))
    for k in range(int(r * 1.4)):
        a, dist = rnd.uniform(0, 360), r * math.sqrt(rnd.uniform(0.15, 0.8))
        px, py = at(x, y, dist, a)
        p.dec(circ(px, py, max(0.25, r * 0.035)), dots)
    if glint:
        p.dec(ell(x - r * 0.5, y - r * 0.45, r * 0.16, r * 0.26, 35), WHITE)


def cherries(p, x, y, r, gap, red, top, stem="#5C8A2E", leaf=None):
    """Two cherries of radius r hanging from a joined stem at top (a point), their middles at (x -/+ gap/2, y);
    leaf adds a leaf at the top."""
    tx, ty = top
    for sx in (-1, 1):
        cx = x + sx * gap / 2
        p.dec(curve([(cx, y - r * 0.85), (cx + (tx - cx) * 0.3 + sx * 1.2, y - (y - ty) * 0.55), (tx, ty)], max(0.5, r * 0.14)), stem)
    if leaf:
        p.add(leaf_shape(tx, ty, tx + r * 1.7, ty - r * 0.9, r * 0.8, bend=0.1), leaf)
    for sx in (-1, 1):
        cx = x + sx * gap / 2
        p.add(circ(cx, y, r), red)
        p.dec(ell(cx - r * 0.45, y - r * 0.4, r * 0.15, r * 0.25, 35), WHITE)


# ---------- Happy Apple ----------
p = Pic("happy-apple", "Happy Apple", 1, 20, 240)
sky = p.pal("#CFEFFF")
grass = p.pal("#A6E07A")
red = p.pal("#F2434F")
white = p.pal("#FFFFFF")
leaf = p.pal("#3DAA4F")
brown = p.pal("#8B5A3C")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), sky)
for k in range(10):
    a = k * 36 + 10
    p.add(polyp([at(13, 13, 8, a - 11), at(13, 13, 14, a), at(13, 13, 8, a + 11)]), yel)
p.add(circ(13, 13, 8.5), yel)
for cx, cy, sc in [(84, 12, 0.9)]:
    for dx, dy, r in [(-7, 1.5, 5), (0, -1.5, 6.6), (7, 1.5, 5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
    p.add(rect(cx - 7 * sc, cy + 1.5 * sc, 14 * sc, 5 * sc), white)
p.add(blob([(-4, 86), (20, 82), (50, 84), (80, 81.5), (104, 84), (104, 104), (-4, 104)], 4), grass)
for x, y in [(6, 92), (16, 96), (82, 95), (93, 90), (70, 97)]:
    p.dec(line([x - 1.2, y, x - 1.8, y - 3, x, y - 0.6, x + 0.6, y - 3.6, x + 1.2, y, x + 2.4, y - 2.6], 0.5), "#6FB84F")
# the apple, its stalk and leaf
ax, ay, ar = 44, 59, 31
p.add(curve([(43.5, 40), (44.5, 32), (48, 24)], 4.6), brown)
p.add(leaf_shape(47, 27, 71, 17, 12, bend=-0.12), leaf)
p.dec(curve([(48.5, 26.5), (58, 23.6), (68, 18.4)], 0.6), "#2E8A40")
body = apple_shape(ax, ay, ar)
p.add(body, red)
p.add(ell(26.5, 46, 3.6, 8, 32), white)
p.dec(circ(31.5, 37.6, 1.4), WHITE)
# the worm's hole and the worm
p.add(ell(69, 58, 6.4, 7.4), brown)
hx, hy = worm(p, 69, 59, 0.95, grass)
cute_face(p, hx, hy + 0.5, 0.75, mouth="open")
cute_face(p, 42, 60, 1.8, mouth="open")
pics.append(p)


# ---------- Watermelon Slice ----------
p = Pic("watermelon", "Watermelon Slice", 2, 18, 240)
sky = p.pal("#CFEFFF")
grass = p.pal("#9BDB7A")
white = p.pal("#FFFFFF")
blue = p.pal("#7DB6F2")
flesh = p.pal("#FF5468")
rind = p.pal("#3FAE4F")
pale = p.pal("#D8F5B0")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(86, 14, 8.5), yel)
for cx, cy, sc in [(20, 14, 0.9), (56, 9, 0.6)]:
    for dx, dy, r in [(-7, 1.5, 5), (0, -1.5, 6.6), (7, 1.5, 5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
    p.add(rect(cx - 7 * sc, cy + 1.5 * sc, 14 * sc, 5 * sc), white)
p.add(blob([(-4, 50), (20, 44), (46, 47), (72, 43), (104, 47), (104, 104), (-4, 104)], 4), grass)
# the picnic cloth, in perspective
rows = [58, 67, 79, 94, 112]
cols = 8
xb = lambda k, y: (4 + 92 * k / cols) + ((-24 + 148 * k / cols) - (4 + 92 * k / cols)) * (y - 58) / (112 - 58)
for r in range(len(rows) - 1):
    for k in range(cols):
        y0, y1 = rows[r], rows[r + 1]
        p.add(polyp([(xb(k, y0), y0), (xb(k + 1, y0), y0), (xb(k + 1, y1), y1), (xb(k, y1), y1)]), blue if (r + k) % 2 else white)
# the slice
cx, cy, R = 50, 30, 42
p.add(polyp(arc(cx, cy, R, R * 0.98, 0, 180, 30)), rind)
p.add(polyp(arc(cx, cy, R - 5, (R - 5) * 0.98, 0, 180, 30)), pale)
p.add(polyp(arc(cx, cy, R - 9.5, (R - 9.5) * 0.98, 0, 180, 30)), flesh)
for x, y, a in [(23, 36, 20), (30, 47, 35), (77, 36, -20), (70, 47, -35), (40, 59, 10), (60, 59, -10), (50, 62, 0), (19.5, 33, 0), (80.5, 33, 0)]:
    p.dec(ell(x, y, 1, 1.7, a), "#3B2A2A")
    p.dec(circ(x - 0.3, y - 0.6, 0.35), WHITE)
cute_face(p, 50, 41, 1.9, mouth="open")
pics.append(p)


# ---------- Pineapple and Friends ----------
p = Pic("pineapple", "Pineapple and Friends", 3, 10.5, 480)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
hill = p.pal("#C3EBA0")
grass = p.pal("#94D774")
yel = p.pal("#FFD84A")
gold = p.pal("#F7B238")
orange = p.pal("#FF8C2E")
red = p.pal("#EF3E4A")
green = p.pal("#5CC46A")
dark = p.pal("#2E9A4E")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 87, 13, 7, yel, rays=yel)
puff_cloud(p, 16, 14, 0.75, white)
puff_cloud(p, 76, 34, 0.55, white)
p.add(blob([(-4, 64), (8, 61), (24, 62), (36, 68), (50, 70), (70, 66), (88, 64), (104, 66), (104, 104), (-4, 104)], 4), hill)
p.add(blob([(-4, 78), (20, 75), (50, 79), (80, 76), (104, 78), (104, 104), (-4, 104)], 4), grass)
for x, y in [(6, 70), (40, 74), (94, 70), (60, 96), (36, 97), (92, 96)]:
    for k in range(5):
        p.dec(circ(*at(x, y, 1.1, k * 72), 0.75), WHITE)
    p.dec(circ(x, y, 0.6), "#FFC93D")
# the pineapple
pineapple(p, 51, 66, 16, 22, dict(skin=yel, skin2=gold, leaf=green, leaf2=dark))
cute_face(p, 51, 66, 1.25, mouth="open")
# the banana, the orange and the cherries
bx, by = banana_buddy(p, 79, 91, 1.0, dict(body=yel, end=gold), deg=6)
cute_face(p, bx + 0.6, by, 0.78)
orange_fruit(p, 19, 84, 11, orange, dark)
cute_face(p, 19, 85, 0.85, mouth="open")
cherries(p, 19, 57.5, 5.4, 12.6, red, (22, 40), leaf=green)
for sx in (-1, 1):
    cute_face(p, 19 + sx * 6.3, 58, 0.42, mouth="smile", blush="#FFB3C6")
pics.append(p)


# ---------- Fruit Bowl ----------

def grapes(p, x, y, r, rows, shades, stem=None):
    """A bunch of grapes hanging from (x, y): rows of round grapes of radius r, the top row rows[0] wide and each row
    below narrower, in three shades that never touch their own (shades is the first of three paints)."""
    if stem:
        p.dec(curve([(x, y - r * 0.6), (x + r * 0.3, y - r * 1.6), (x + r * 1.2, y - r * 2.2)], max(0.5, r * 0.22)), stem)
    dx, dy = r * 1.86, r * 1.62
    for rr, n in enumerate(rows):
        for c in range(n):
            gx = x + (c - (n - 1) / 2) * dx
            gy = y + rr * dy
            col = (c + rows[0] - n + 2 * rr) % 3
            p.add(circ(gx, gy, r), shades + col)
            p.dec(circ(gx - r * 0.38, gy - r * 0.38, r * 0.2), WHITE)


def pear(p, x, y, s, col, leaf, deg=0):
    """A pear standing on (x, y), about 24*s tall and 16*s wide, turned by deg, with a stalk and a leaf."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    p.add(blob(T([(0, -21), (3.2, -20), (4.4, -15), (6.4, -10.6), (8, -5), (6.8, -1.2), (0, 0.2), (-6.8, -1.2), (-8, -5),
                  (-6.4, -10.6), (-4.4, -15), (-3.2, -20)]), 4), col)
    sx, sy = T([(0.4, -20.6)])[0]
    tx, ty = T([(1.6, -25)])[0]
    p.dec(curve([(sx, sy), ((sx + tx) / 2 + 0.4 * s, (sy + ty) / 2), (tx, ty)], max(0.6, 0.9 * s)), "#7A5A2A")
    p.add(leaf_shape(*T([(1.2, -23.4)])[0], *T([(7.4, -26.2)])[0], 3.4 * s, bend=-0.1), leaf)
    p.dec(ell(*T([(-3.6, -9)])[0], 1 * s, 2.2 * s, deg + 20), WHITE)


def banana_bunch(p, x, y, s, cols, deg=0, n=3, tip="#7A4A33", hide=()):
    """A bunch of n bananas lying with their stalk at (x, y), arching over to the left, about 34*s long; cols are
    paints taken in turn, so neighbours differ. hide lists circles (x, y, r) of fruit drawn in front later, where
    the bananas' details are left out."""
    shown = lambda q: not any(math.hypot(q[0] - a, q[1] - b) < r + 0.8 for a, b, r in hide)
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    for k in range(n - 1, -1, -1):
        o = k * 5.2
        shape, mid = tube(T([(0, 0), (-8, -3 + o * 0.5), (-18, -3.6 + o * 0.9), (-27, -0.6 + o), (-34, 5 + o * 0.9)]),
                          [2.6 * s, 6.6 * s, 7.2 * s, 6.4 * s, 2.4 * s], 8)
        p.add(shape, cols[k % len(cols)])
        if shown(mid[-1]):
            p.dec(circ(*mid[-1], 1 * s), tip)
        runs(p, smooth(mid[5:-5][::3], False, 4), 0.45 * s, "#E0AC20", [(a, b, r + 0.3) for a, b, r in hide])
    p.add(blob(T([(-1, -2.4), (4, -3.6), (5.8, -1), (4.6, 2.6), (-1, 2.8)]), 3), cols[-1])


p = Pic("fruit-bowl", "Fruit Bowl", 4, 9, 480)
wall = p.pal("#FFF3D6", "#F2C98A")
white = p.pal("#FFFFFF")
sky = p.pal("#CFEFFF")
check = p.pal("#FFC2C7", "#F07A86")
bowl = p.pal("#4FC1B5", "#A8E6DE")
red = p.pal("#EF3E4A")
cherry = p.pal("#B81E3C")
yel = p.pal("#FFD84A", "#FFEC8A")
orange = p.pal("#FF8C2E")
grape = p.pal("#9A6BD8", "#C3A0F0", "#7448B8")
pearc = p.pal("#C8DD4E")
leaf = p.pal("#4CB860")
jug = p.pal("#7DB6F2")
# the wall, and the window
p.add(rect(0, 0, 100, 66), wall)
for r in range(6):
    for c in range(9):
        x, y = 5 + c * 11.5 + (5.75 if r % 2 else 0), 5 + r * 10.5
        if not (2 < x < 44 and y < 46) and not (64 < x < 98 and 26 < y) and not (14 < x < 64 and 30 < y):
            p.dec(circ(x, y, 0.7), "#F7DDB0")
p.add(rect(6, 5, 36, 36), white)
win = rect(8.5, 7.5, 31, 31)
p.add(win, sky)
puff_cloud(p, 18, 17, 0.5, white)
puff_cloud(p, 33, 28, 0.42, white)
p.add(rect(22.8, 7.5, 2.4, 31), white)
p.add(rect(8.5, 21.8, 31, 2.4), white)
for sx in (-1, 1):
    cx = 24 + sx * 19
    p.add(blob([(cx - 4, 3), (cx + 4, 3), (cx + 2.6 + sx, 20), (cx + 5 * sx, 40), (cx - 2.4 * sx, 40), (cx - 2 - sx * 0.6, 20)], 4), check)
p.add(rect(3, 2, 42, 2.4), check + 1)
p.add(rect(4, 41, 40, 3), wall + 1)
# the tablecloth: gingham in perspective
ys = [64, 68.5, 74, 80.5, 88.5, 100]
xk = lambda k, y: 50 + (k - 6) * 8.4 * (1 + (y - 64) * 0.022)
for r in range(len(ys) - 1):
    for k in range(13):
        y0, y1 = ys[r], ys[r + 1]
        col = white if (r % 2 == 0 and k % 2 == 0) else (check + 1 if (r % 2 and k % 2) else check)
        p.add(polyp([(xk(k - 0.5, y0), y0), (xk(k + 0.5, y0), y0), (xk(k + 0.5, y1), y1), (xk(k - 0.5, y1), y1)]), col)
# the jug, behind
p.add({"ring": [90.5, 47, 7, 2.6]}, jug, inside=rect(90.5, 30, 12, 40))
jb = blob([(73, 33), (76, 30), (88, 30), (90, 33), (88.5, 38), (92, 48), (91, 60), (86, 66), (76, 66), (71, 60), (70, 48), (73.5, 38), (71, 35.5), (67, 33)], 4)
p.add(jb, jug)
p.add(rect(66, 44, 30, 6.4), white, inside=jb)
for x in (74, 79, 84, 89):
    p.dec(circ(x, 47.2, 1.2), "#7DB6F2")
p.dec(line([73, 33.6, 88, 33.6], 0.5), "#5A94D6")
# the inside of the bowl, the fruit heaped in it, then its front
p.add(ell(48, 64, 36, 6), bowl + 1)
pear(p, 67, 61, 1.05, pearc, leaf, deg=12)
banana_bunch(p, 56, 37, 1.0, [yel, yel + 1], deg=-4, hide=[(30.5, 53, 8.8), (46.5, 47, 9.4)])
orange_fruit(p, 30.5, 53, 8.8, orange, None)
ab = apple_shape(46.5, 47, 9.4)
p.add(ab, red)
p.dec(ell(41.5, 43, 1.1, 2.4, 30), WHITE)
p.dec(curve([(46.5, 39.6), (47.1, 36.5), (48.5, 34.6)], 1), "#7A5A2A")
p.add(leaf_shape(47.5, 37, 54.5, 34, 3.6, bend=0.1), leaf)
p.add(apple_shape(36, 63, 8.6, -10), red)
p.dec(ell(31, 60, 1, 2.2, 30), WHITE)
orange_fruit(p, 52.5, 63, 8.2, orange, leaf)
fb = blob(arc(48, 64, 36, 6, 180, 0, 18)[1:-1] + [(84.6, 64.4), (82, 72), (72, 81), (58, 85.5), (38, 85.5), (24, 81), (14, 72), (11.4, 64.4)], 4)
p.add(fb, bowl)
p.add(tube(arc(48, 64, 36, 6, 180, 0, 18), [3.2] * 19)[0], bowl + 1)
p.add(blob([(39, 84), (57, 84), (61, 90), (35, 90)], 3), bowl + 1)
for x, y in [(24, 74), (36, 78.5), (48, 79.5), (60, 78.5), (72, 74)]:
    p.add(heart(x, y, 5.6), white)
# grapes over the rim, cherries hanging in front
grapes(p, 73.5, 61.5, 2.6, [4, 3, 3, 2, 1], grape, stem="#7A5A2A")
cherries(p, 21, 75, 3.6, 7.6, cherry, (25, 62), stem="#5C8A2E", leaf=leaf)
pics.append(p)


# ---------- Fruit Market ----------

def crate(p, x0, x1, top, bottom, wood, gap):
    """A wooden crate seen from the front, from x0 to x1 and top to bottom: two slats with a gap between and an end post
    at each side. Draw what is in it first."""
    h = bottom - top
    p.add(rect(x0, top, x1 - x0, h), gap)
    for y0, y1 in [(top, top + h * 0.42), (top + h * 0.58, bottom)]:
        p.add(rect(x0, y0, x1 - x0, y1 - y0), wood)
    for x in (x0, x1 - 2.4):
        p.add(rect(x, top - 0.6, 2.4, h + 0.6), gap)
    for y0 in (top + h * 0.21, top + h * 0.79):
        for x in (x0 + 5, x1 - 5):
            p.dec(circ(x, y0, 0.45), "#7A5230")


def heap(x0, x1, top, r, rows=2, gap=1.75):
    """Places for round things heaped in a crate between x0 and x1 whose top edge is at top: rows of centres, each row
    up from the last and one shorter, about r across in radius and gap*r apart. Returns (x, y, shade), back row first:
    shade (0, 1 or 2) is chosen so that touching neighbours always differ."""
    out = []
    n0 = max(1, int((x1 - x0 - 2 * r) / (r * gap)) + 1)
    for rr in range(rows):
        n = n0 - rr
        span = (n - 1) * r * gap
        for k in range(n):
            out.append((x0 + (x1 - x0) / 2 - span / 2 + k * r * gap, top - r * 0.3 - rr * r * 1.3, (k + 2 * rr) % 3))
    return out[::-1]


def tomato(p, x, y, r, col, calyx="#2E8A40"):
    """A round tomato with a green star of a calyx on top (details)."""
    p.add(ell(x, y, r, r * 0.9), col)
    p.dec(star(x, y - r * 0.62, r * 0.42, r * 0.17), calyx)
    p.dec(ell(x - r * 0.45, y - r * 0.2, r * 0.14, r * 0.26, 30), WHITE)


def lemon(p, x, y, r, col, deg=0):
    """A lemon r across in half-width, pointy at both ends, turned by deg."""
    T = lambda pts: turn([(x + a * r, y + b * r) for a, b in pts], x, y, deg)
    p.add(blob(T([(-1.22, 0), (-0.9, -0.62), (0, -0.82), (0.9, -0.62), (1.22, 0), (0.9, 0.62), (0, 0.82), (-0.9, 0.62)]), 4), col)
    p.dec(ell(*T([(-0.3, -0.36)])[0], r * 0.32, r * 0.12, deg - 10), WHITE)


def lettuce(p, x, y, r, outer, inner):
    """A round lettuce: ruffled outer leaves and a paler heart, with leaf veins (details)."""
    p.add(blob([at(x, y, r * (1.0 if k % 2 else 0.9), k * 22.5) for k in range(16)], 3), outer)
    p.add(blob([at(x, y - r * 0.12, r * (0.62 if k % 2 else 0.54), k * 30 + 10) for k in range(12)], 3), inner)
    for a in (200, 250, 290, 340):
        p.dec(curve([at(x, y - r * 0.12, r * 0.3, a), at(x, y, r * 0.66, a + 6), at(x, y, r * 0.9, a + 14)], max(0.3, r * 0.06)), "#2E7D3A")


def melon(p, x, y, r, col, kind="net", hide=()):
    """A round melon: a cantaloupe with a net of lines (kind="net") or a watermelon with stripes ("stripes"); hide
    lists circles of things in front of it, where its details are left out."""
    shape = circ(x, y, r)
    p.add(shape, col)
    if kind == "net":
        for k in range(-2, 3):
            runs(p, arc(x + k * r * 0.42, y, r * 0.9, r * 1.1, -70, 70, 10), max(0.3, r * 0.05), "#FFF1D0", hide, shape)
            runs(p, arc(x, y + k * r * 0.42, r * 1.1, r * 0.9, 20, 160, 10), max(0.3, r * 0.05), "#FFF1D0", hide, shape)
    else:
        for k in range(-2, 3):
            pts = smooth([(x + k * r * 0.4 + r * 0.12 * math.sin(t), y - r + t * r * 0.33) for t in range(7)], False, 3)
            runs(p, pts, r * 0.16, "#1F6E3A", hide, shape)
    if not any(math.hypot(x - r * 0.45 - a, y - r * 0.45 - b) < rr for a, b, rr in hide):
        p.dec(ell(x - r * 0.45, y - r * 0.45, r * 0.12, r * 0.22, 35), WHITE)


def hanging_scale(p, x, top, y, brass, face):
    """A shop scale hanging from (x, top): a round dial at (x, y) with its needle (no numbers), and three chains down to
    its pan. Returns the height of the pan's rim: draw what sits in the pan, then the pan with pan()."""
    p.dec(line([x, top, x, y - 6.4], 0.5), "#6A6F7A")
    p.add({"ring": [x, y - 6.8, 1.3, 0.8]}, brass)
    p.add(circ(x, y, 5.2), brass)
    p.add(circ(x, y, 4), face)
    for k in range(9):
        a = 200 + k * 17.5
        p.dec(line([*at(x, y, 3.1, a), *at(x, y, 3.7, a)], 0.3), "#6A6F7A")
    p.dec(line([x, y, *at(x, y, 2.9, 300)], 0.45), "#E04848")
    p.dec(circ(x, y, 0.6), "#6A6F7A")
    p.add(rect(x - 0.8, y + 5, 1.6, 2.4), brass)
    ry = y + 13.4
    for dx in (-6.4, 0, 6.4):
        p.dec(line([x, y + 7.2, x + dx, ry], 0.3), "#6A6F7A")
    return ry


def pan(p, x, ry, metal):
    """The scale's pan, its rim at ry, in front of what sits in it."""
    p.add(blob([(x - 7.6, ry - 0.3), (x + 7.6, ry - 0.3), (x + 6, ry + 2.4), (x, ry + 3.4), (x - 6, ry + 2.4)], 3), metal)


p = Pic("fruit-market", "Fruit Market", 5, 8, 600)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
awn = p.pal("#EF4B5A")
plank = p.pal("#F7DDB0", "#EBC88E")
wood = p.pal("#D9A066", "#A8703F")
counter = p.pal("#5FC3B5", "#B4EAE2")
red = p.pal("#EF3E4A")
tom = p.pal("#FF6A3D")
let_d = p.pal("#3FA34D")
let_l = p.pal("#B5E57A")
leafc = p.pal("#7CCB5A")
lem = p.pal("#FFE14D", "#FFC93D")
cant = p.pal("#F4BE7E")
wmel = p.pal("#2F9A4E")
carr = p.pal("#FF8C2E", "#FFAE5C")
metal = p.pal("#C9CED8")
brass = p.pal("#F2B93B")
skin1 = p.pal("#A86B45")
hair1 = p.pal("#2A1F1A")
shirt1 = p.pal("#5B8DEF")
skin2 = p.pal("#F9DCC4")
hair2 = p.pal("#C8572F")
dress = p.pal("#FF8FB8")
shoe = p.pal("#B48CF0")
wicker = p.pal("#EDBE72")
cob = p.pal("#DDD6CC", "#C4BCB0")
# the sky, the back wall of planks
p.add(rect(0, 0, 100, 16), sky)
puff_cloud(p, 14, 6, 0.45, white)
puff_cloud(p, 86, 5, 0.4, white)
for k in range(10):
    p.add(rect(k * 10, 14, 10, 44), plank + k % 2)
# the back shelf: lettuces on the left, lemons and limes on the right
p.add(rect(2, 41, 96, 4.8), wood)
for k, x in enumerate([9.5, 17.5, 25.5]):
    lettuce(p, x, 30.4, 4.6, [let_d, leafc][k % 2], let_l)
crate(p, 5, 30, 32, 41, wood, wood + 1)
for x, y, c in heap(73, 95, 32, 3, 2):
    lemon(p, x, y, 3, [lem, lem + 1, let_l][c], deg=(-14 if c % 2 else 10))
crate(p, 72, 96, 32, 41, wood, wood + 1)
# the shopkeeper, behind the counter
bust(p, 49, 29, 6.2, skin1, hair1, "curly", shirt1, w=1.6, bottom=4.2, blush="#C0707A")
mustache(p, 49, 29, 6.2, "#2A1F1A")
p.add(blob([(43, 38.2), (55, 38.2), (56.4, 52), (41.6, 52)], 3), white)
p.dec(line([43.2, 38.4, 42.2, 35.4], 0.5), "#D0D0D8")
p.dec(line([54.8, 38.4, 55.8, 35.4], 0.5), "#D0D0D8")
p.add(heart(49, 44.6, 4.6), red)
# the scale, with oranges in its pan
ry = hanging_scale(p, 65, 14, 23, brass, white)
for x, y in [(62.6, ry - 2.2), (67.4, ry - 2.2)]:
    orange_fruit(p, x, y, 2.6, carr, None, glint=False)
pan(p, 65, ry, metal)
# the counter, with apples and tomatoes on it
p.add(rect(2, 52, 96, 3), wood)
p.add(rect(3, 55, 94, 37), counter)
for x0 in (6, 37, 68):
    p.add(rect(x0, 58, 26, 30), counter + 1)
    p.add(rect(x0 + 2.4, 60.4, 21.2, 25.2), counter)
for x, y, c in heap(4.5, 34, 45.5, 3.6, 2, 1.6):
    p.add(apple_shape(x, y, 3.6), [red, let_l, lem][c])
    p.dec(curve([(x, y - 2.5), (x + 0.3, y - 3.7), (x + 0.9, y - 4.4)], 0.5), "#7A5A2A")
    p.dec(ell(x - 1.6, y - 1, 0.45, 0.9, 30), WHITE)
crate(p, 3.5, 35, 45.5, 52, wood, wood + 1)
for x, y, c in heap(65, 95.5, 45.5, 3.4, 2, 1.6):
    tomato(p, x, y, 3.4, [tom, red, lem + 1][c])
crate(p, 64, 96.5, 45.5, 52, wood, wood + 1)
# crates on the ground: melons and carrots
mel = heap(4, 39, 79, 5.6, 2, 1.85)
for k, (x, y, c) in enumerate(mel):
    melon(p, x, y, 5.6, [cant, wmel, let_l][c], "stripes" if c == 1 else "net", hide=[(a, b, 5.6) for a, b, _ in mel[k + 1:]])
crate(p, 3, 40, 79, 92, wood, wood + 1)
for k in range(7):
    x = 44.5 + k * 3.3
    carrot(p, x + 0.8 - (k - 3) * 0.5, 67.5 - (k % 2) * 2, x - 0.8, 90, 4.2, carr + k % 2, leafc)
crate(p, 42, 68, 80, 92, wood, wood + 1)
# the ground
p.add(rect(0, 92, 100, 8), cob)
for r in range(2):
    for c in range(9):
        x = -4 + c * 12 + (6 if r else 0)
        p.add(blob([(x + 1, 92.8 + r * 3.6), (x + 10, 92.8 + r * 3.6), (x + 10.4, 95.6 + r * 3.6), (x + 0.6, 95.6 + r * 3.6)], 2), cob + 1)
# the awning, its posts and the sign on top
for x in (2.5, 97.5):
    p.add(rect(x - 1.6, 14, 3.2, 78), wood + 1)
n, w = 8, 100 / 8
for k in range(n):
    p.add(circ(w * (k + 0.5), 15.6, w / 2), [awn, white][k % 2])
    p.add(rect(w * k, 8, w, 7.6), [awn, white][k % 2])
p.add(rect(-1, 6.4, 102, 2.6), wood + 1)
p.add(blob([(36, 0.6), (64, 0.6), (65, 3.6), (64, 8), (36, 8), (35, 3.6)], 2), wood)
p.add(rect(37.6, 1.8, 24.8, 5.2), white)
p.add(apple_shape(44, 4.5, 2.4), red)
p.add(ell(50, 4.6, 2.6, 1.8), lem)
p.add(circ(56, 4.6, 2.2), carr)
# the girl with her basket
kid(p, 83, 59, 0.95, {"skin": skin2, "hair": hair2, "blush": "#F2A0A8", "shirt": dress, "shoe": shoe},
    hair="pigtails", outfit="dress", arms=([(6.3, 11.5), (9.8, 15.6), (5.4, 19)],) * 2, legs="stand")
ties(p, 83, 59, 0.95, "pigtails", "#B48CF0")
def fill(top):
    p.add(apple_shape(79.4, top - 1.4, 2.8), red)
    lettuce(p, 83.4, top - 2.2, 2.8, let_d, let_l)
    p.add(circ(87.6, top - 1.2, 2.4), carr)
basket(p, 83, 89, 15, 8.4, wicker, wood + 1, handle=False, fill=fill)
p.dec(line(flat(arc(83, 80.6, 6.2, 5.2, 180, 360, 12)), 1), "#B9803F")
pics.append(p)


# ---------- Apple Orchard ----------

def fruit_tree(p, x, base, cy, R, trunk, crown, fruit, kind="apple", n=10, fr=1.7, seed=1, skip=(), glint=True):
    """A round fruit tree: a trunk standing on (x, base) up into a bumpy crown about 2*R across centred on (x, cy),
    shaded from crown (the middle) to crown + 1 (the edge), hung with n apples of radius fr, or pairs of cherries
    (kind="cherry"). No fruit goes inside the circles (x, y, r) in skip. Returns the fruits' middles."""
    tw = max(2.4, R * 0.28)
    p.add(polyp([(x - tw * 0.95, base), (x - tw / 2, base - 2.6), (x - tw / 2.3, cy), (x + tw / 2.3, cy), (x + tw / 2, base - 2.6),
                 (x + tw * 0.95, base)]), trunk)
    rnd = random.Random(seed)
    N = 18
    pts = [at(x, cy, R * (1 if k % 2 == 0 else 0.9) * rnd.uniform(0.96, 1.04), k * 360 / N + 5) for k in range(N)]
    p.add(blob(pts, 4), band=bradial(crown, 2, x - R * 0.3, cy - R * 0.35, R * 0.45, R * 1.15))
    placed, tries = [], 0
    gap = fr * (3.4 if kind == "apple" else 4.6)
    while len(placed) < n and tries < 4000:
        tries += 1
        fx, fy = at(x, cy, R * 0.8 * math.sqrt(rnd.uniform(0.04, 1)), rnd.uniform(0, 360))
        if any(math.hypot(fx - a, fy - b) < gap for a, b in placed): continue
        if any(math.hypot(fx - a, fy - b) < r for a, b, r in skip): continue
        placed.append((fx, fy))
    for fx, fy in placed:
        if kind == "apple":
            p.add(circ(fx, fy, fr), fruit)
            if glint: p.dec(circ(fx - fr * 0.4, fy - fr * 0.4, fr * 0.24), WHITE)
            p.dec(line([fx, fy - fr * 0.8, fx + fr * 0.25, fy - fr * 1.35], max(0.3, fr * 0.2)), "#6E4530")
        else:
            for sx in (-1, 1):
                p.dec(curve([(fx + sx * fr * 1.05, fy - fr * 0.6), (fx + sx * fr * 0.5, fy - fr * 1.8), (fx, fy - fr * 2.4)], max(0.3, fr * 0.22)), "#3E6E2A")
                p.add(circ(fx + sx * fr * 1.08, fy, fr), fruit)
                p.dec(circ(fx + sx * fr * 1.08 - fr * 0.35, fy - fr * 0.35, fr * 0.22), WHITE)
    return placed


def ladder(p, x0, y0, x1, y1, w, col, step=4.2, rail=1.3, rung=1.1, start=None):
    """A ladder from its feet at (x0, y0) to its top at (x1, y1), w wide between its rails, its rungs step apart from
    start up from its feet."""
    L = math.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = -uy, ux
    for sd in (-1, 1):
        p.add(bar(x0 + nx * w / 2 * sd, y0 + ny * w / 2 * sd, x1 + nx * w / 2 * sd, y1 + ny * w / 2 * sd, rail), col)
    t = step * 0.8 if start is None else start
    while t < L - 1.5:
        cx, cy = x0 + ux * t, y0 + uy * t
        p.add(bar(cx - nx * w / 2, cy - ny * w / 2, cx + nx * w / 2, cy + ny * w / 2, rung), col)
        t += step


def little_bee(p, x, y, s, yel, dark, wing, d=1):
    """A small round bee flying right (d=1) or left, about 9*s wide: one dark band round its middle, two wings, a face
    and a stinger (details)."""
    for a, b, rot in [(-1.2, -2.6, -20), (0.8, -2.8, 16)]:
        p.add(ell(x + d * a * s, y + b * s, 1.5 * s, 2.2 * s, rot * d), wing)
    body = ell(x, y, 3.6 * s, 2.8 * s)
    p.add(body, yel)
    p.add(rect(x - 0.9 * s - (0.6 if d > 0 else -0.6) * s, y - 3 * s, 1.8 * s, 6 * s), dark, inside=body)
    p.dec(polyp([(x - d * 3.4 * s, y - 0.5 * s), (x - d * 4.8 * s, y + 0.2 * s), (x - d * 3.4 * s, y + 0.8 * s)]), p.colors[dark - 1])
    p.dec(circ(x + d * 2 * s, y - 0.5 * s, 0.45 * s), INK)
    p.dec(line(flat(arc(x + d * 2.2 * s, y + 0.6 * s, 0.7 * s, 0.5 * s, 20, 160, 6)), 0.22 * s), INK)
    p.dec(curve([(x + d * 2.4 * s, y - 2.2 * s), (x + d * 3.2 * s, y - 3.4 * s), (x + d * 3.6 * s, y - 3.8 * s)], 0.25 * s), INK)


def hive(p, x, base, w, cols, roof, stand):
    """A wooden beehive on a little stand at (x, base): boxes w wide stacked in the paints cols, under a sloping roof.
    Returns the middle of its doorway."""
    for sx in (-1, 1):
        p.add(rect(x + sx * (w / 2 - 1.6) - 0.7, base - 3.4, 1.4, 3.4), stand)
    p.add(rect(x - w / 2 - 0.8, base - 4.8, w + 1.6, 1.6), stand)
    y = base - 4.8
    h = w * 0.4
    for c in cols:
        p.add(rect(x - w / 2, y - h, w, h), c)
        p.dec(line([x - w / 2 + 1, y - h * 0.5, x + w / 2 - 1, y - h * 0.5], 0.3), "#FFFFFF")
        y -= h
    p.add(polyp([(x - w / 2 - 1.6, y + 0.4), (x + w / 2 + 1.6, y + 0.4), (x + w / 2 - 0.4, y - 3.2), (x - w / 2 + 0.4, y - 3.2)]), roof)
    p.dec(rect(x - w * 0.22, base - 4.8 - 1.4, w * 0.44, 0.9), "#5A4632")
    return x, base - 5.8


def cart(p, x0, x1, top, bottom, wood, wood2, tyre, hub):
    """A wooden cart from x0 to x1, its box from top to bottom, on two wheels, its handles off to the left. Draw what
    is heaped in it first."""
    p.add(bar(x0 + 1, top + 2, x0 - 9, bottom + 1, 1.4), wood2)
    p.add(rect(x0, top, x1 - x0, bottom - top), wood2)
    h = (bottom - top - 1.6) / 2
    for k in range(2):
        p.add(rect(x0 + 0.8, top + 0.8 + k * h, x1 - x0 - 1.6, h - 0.8), wood)
    for x in (x0 + (x1 - x0) * 0.33, x0 + (x1 - x0) * 0.67):
        p.dec(line([x, top + 0.8, x, bottom - 0.8], 0.35), "#7A5230")
    for x in (x0 + 4.4, x1 - 4.4):
        wheel(p, x, bottom + 1.2, 3.8, tyre, hub, spokes=6)


p = Pic("orchard", "Apple Orchard", 6, 6, 800)
sky = p.pal("#B9E2FA", "#D2EEFF", "#E8F7FF")
sunc = p.pal("#FFD84D")
white = p.pal("#FFFFFF")
far = p.pal("#C9E7A8", "#AEDB8C")
house = p.pal("#FFF1D6")
roof = p.pal("#E8594F")
glass = p.pal("#8FD3EF")
crown = p.pal("#6CC463", "#45A851")
crown2 = p.pal("#8AD06A", "#5DB85A")
trunk = p.pal("#8B5A3C", "#6E4530")
red = p.pal("#EF3E4A")
yap = p.pal("#C8DD4E")
cherry = p.pal("#B81E3C")
grass = p.pal("#A8DE8A", "#8DD175", "#76C463")
path_c = p.pal("#F2D8A0")
wood = p.pal("#D9A066", "#A8703F")
wick = p.pal("#EDBE72")
hivec = p.pal("#FFE08A", "#F7B5C8", "#9FD8F0")
hroof = p.pal("#A9B4C6")
dark = p.pal("#3B3F52")
skins = [p.pal(c) for c in ["#F9DCC4", "#C68E5E", "#8D5A3B"]]
blonde, black, auburn = p.pal("#F2C75C"), p.pal("#2A1F1A"), p.pal("#C8572F")
blue, pink, purple, orange = p.pal("#5B8DEF"), p.pal("#FF8FB8"), p.pal("#B48CF0"), p.pal("#FFA24C")
navy = p.pal("#4A63B5")
# sky, sun and clouds
p.add(rect(0, 0, 100, 48), band=bline(sky, 3, 0, 0, 0, 40, 0.04))
sun(p, 88, 9, 5.6, sunc, rays=sunc)
puff_cloud(p, 38, 8, 0.6, white)
puff_cloud(p, 64, 15, 0.42, white)
# the far hills and the farmhouse
p.add(blob([(-4, 36), (14, 31), (34, 35), (52, 37.4), (72, 33), (90, 32), (104, 35), (104, 70), (-4, 70)], 4), far)
p.add(blob([(-4, 44), (24, 40), (50, 42.6), (76, 39), (104, 41.6), (104, 70), (-4, 70)], 4), far + 1)
for x, base in [(33.6, 36.4), (38.8, 37.2), (65.2, 35.6), (70.2, 34.6)]:
    p.dec(line([x, base - 2, x, base + 0.6], 0.7), "#8B5A3C")
    p.add(circ(x, base - 3.4, 2.6), crown2 + 1)
p.add(rect(44, 31, 12, 7), house)
p.add(polyp([(42.4, 31.5), (50, 25), (57.6, 31.5)]), roof)
p.add(rect(52.6, 25.4, 1.8, 4), roof)
p.add(rect(48.7, 33.6, 2.6, 4.4), trunk)
p.add(rect(45.2, 32.6, 2.4, 2.4), glass)
p.add(rect(52.4, 32.6, 2.4, 2.4), glass)
p.add(circ(50, 29, 1.1), glass)
p.dec(line([56.4, 37.6, 62.2, 37.2], 0.3), "#FFFFFF")
for x in (57.5, 59.5, 61.5):
    p.dec(line([x, 36.2, x, 38.2], 0.3), "#FFFFFF")
# the meadow and the path
p.add(blob([(-4, 50), (20, 47), (50, 49.5), (80, 46.5), (104, 49), (104, 104), (-4, 104)], 4), band=bline(grass, 3, 0, 50, 0, 100, 0.04))
pth, _ = tube([(50, 38), (48, 43), (44, 49), (41, 57), (43, 68), (41, 82), (37, 104)], [2.2, 2.8, 4, 6, 8, 10.4, 13], 8)
p.add(pth, path_c)
# the back row of trees
fruit_tree(p, 37, 51, 42.5, 6.4, trunk + 1, crown2, cherry, "cherry", n=4, fr=0.95, seed=11)
fruit_tree(p, 69, 50, 41, 6.8, trunk + 1, crown2, red, n=6, fr=1.2, seed=12)
# the big trees at the front: apples on the left, cherries on the right, golden apples in the middle
fruit_tree(p, 15, 77, 32, 15.5, trunk, crown, red, n=17, fr=1.9, seed=3, skip=[(25, 46, 7)])
fruit_tree(p, 86, 72, 33, 14.5, trunk, crown, cherry, "cherry", n=10, fr=1.3, seed=4)
fruit_tree(p, 64, 66, 48, 10, trunk, crown, sunc, n=9, fr=1.7, seed=5, skip=[(59.5, 59, 3)])
p.add(circ(59.6, 57.4, 1.7), sunc)
p.dec(line([59.6, 55.8, 59.9, 55], 0.35), "#6E4530")
# fallen apples
for x, y, c in [(8, 80, red), (24, 81, red), (75, 68, sunc), (57, 71, sunc), (96, 76, cherry)]:
    p.add(circ(x, y, 1.5 if c != cherry else 1.1), c)
# the ladder, and the boy up it picking an apple
ladder(p, 32.4, 86, 25, 42, 6.2, wood, step=4.6, rail=1.6, start=6.6)
kid(p, 27.1, 57.5, 0.5, {"skin": skins[2], "hair": black, "blush": "#C0707A", "shirt": orange, "pants": navy, "shoe": purple},
    hair="short", outfit="shorts", arms=("out", [(6.3, 11.5), (8.8, 17), (9.4, 23.4)]), legs="stand")
p.add(circ(19.5, 61.6, 1.7), red)
p.dec(circ(18.9, 61, 0.4), WHITE)
# the girl reaching up into the golden apple tree, her basket at her feet
kid(p, 53.5, 63, 0.55, {"skin": skins[0], "hair": blonde, "blush": "#F2A0A8", "shirt": pink, "shoe": blue},
    hair="pigtails", outfit="dress", arms=("down", [(6.3, 11.5), (9.6, 4.4), (10.6, -3.4)]), legs="stand")
ties(p, 53.5, 63, 0.55, "pigtails", "#B48CF0")
def apples_in(top):
    for x, y, c in [(42.4, top - 1, sunc), (45.4, top - 1.6, red), (48.4, top - 1, sunc)]:
        p.add(circ(x, y, 1.6), c)
basket(p, 45.4, 86, 9, 5.4, wick, wood + 1, handle=True, fill=apples_in)
# the cart of apples
for x, y, c in heap(67, 89, 83, 2.1, 3, 1.75):
    p.add(circ(x, y, 2.1), [red, yap, sunc][c])
    p.dec(circ(x - 0.8, y - 0.8, 0.5), WHITE)
cart(p, 66, 90, 83, 90, wood, wood + 1, trunk + 1, sunc)
# the boy carrying a basket of apples
kid(p, 13, 74, 0.55, {"skin": skins[1], "hair": auburn, "blush": "#D98290", "shirt": blue, "pants": purple, "shoe": navy},
    hair="curls", outfit="trousers", arms=([(6.3, 11.5), (9.8, 15.6), (5.4, 19)],) * 2, legs="stand")
def apples_in2(top):
    for x, y, c in [(10.8, top - 0.8, yap), (13.2, top - 1.4, red), (15.6, top - 0.8, red)]:
        p.add(circ(x, y, 1.5), c)
basket(p, 13, 90, 9, 5.4, wick, wood + 1, handle=False, fill=apples_in2)
# the beehives and their bees
hive(p, 94, 97, 8, [hivec, hivec + 1, hivec + 2], hroof, wood + 1)
for x, y, d in [(73, 57, -1), (95, 57, 1), (80, 74, -1), (49, 50, 1)]:
    little_bee(p, x, y, 0.75, sunc, dark, white, d=d)
# flowers in the grass
for x, y, c in [(4, 96, "#FFFFFF"), (24, 97, "#FF8FB8"), (54, 95, "#FFFFFF"), (78, 97, "#FF8FB8"), (30, 88, "#FFE066"),
                (98, 64, "#FFFFFF"), (6, 64, "#FFFFFF")]:
    for k in range(5):
        p.dec(circ(*at(x, y, 0.85, k * 72), 0.6), c)
    p.dec(circ(x, y, 0.45), "#FFC93D" if c != "#FFE066" else "#FF9A3C")
pics.append(p)
