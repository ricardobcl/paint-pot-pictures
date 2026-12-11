"""Bakery shelf: a happy croissant, a macaron tower, a baker bear with a tray of buns, a cherry pie cooling on the
windowsill, a cake stand of tea-time treats and a cosy bakery with its baker and a little customer."""
import math, random
from shapes import *
from royal import INK, smile
from sweets import rrect, drips, sprinkles
from bears import bear_face
from families import head, shoulders
from children import kid, ties
from bugs import inside_poly

pics = []
WHITE = "#FFFFFF"


# ---------- figures ----------

CROISSANT = [18, 44, 72, 108]   # where the segments end, in degrees either side of the top of the arch

def croissant(p, cx, cy, s, cols, deg=0, cuts=CROISSANT, W=40, R=31, glint=None):
    """A croissant: a crescent arching over (cx, cy + R*s), cut into puffy segments, the middle one centred on (cx, cy),
    turned by deg. It is about 84*s wide and 65*s tall, from 23*s above cy to its tips 42*s below. cols gives the paints
    from the middle segment out to the tips (one per entry of cuts; neighbours must differ); glint adds a shine (deco)
    in that color to each segment. Returns the middle segment's shape."""
    ox, oy = cx, cy + R * s
    P = lambda th, r: (ox + r * s * math.sin(math.radians(th)), oy - r * s * math.cos(math.radians(th)))
    wid = lambda th: W * max(0.1, math.cos(math.radians(th) * 0.82)) ** 0.75
    T = lambda pts: polyp(turn(pts, cx, cy, deg))
    shapes = []
    bulge = 0.24 * W          # in degrees, how far a segment's end puffs out over the next one
    for k in range(len(cuts) - 1, -1, -1):
        a0, a1 = (cuts[k - 1] if k else -cuts[0]), cuts[k]
        for sd in ((-1, 1) if k else (1,)):
            lo, hi = (a0, a1) if sd > 0 else (-a1, -a0)
            n = max(3, int((hi - lo) / 5))
            ths = [lo + (hi - lo) * i / n for i in range(n + 1)]
            # the end towards the tip puffs out over the next segment; the one towards the middle tucks under
            out_hi = bulge if (sd > 0 or k == 0) else bulge * 0.3
            out_lo = bulge if (sd < 0 or k == 0) else bulge * 0.3
            if k == len(cuts) - 1:
                out_hi, out_lo = (3, out_lo) if sd > 0 else (out_hi, 3)
            puff = lambda t: math.sin(math.pi * (t - lo) / (hi - lo)) * (0.07 if k < len(cuts) - 1 else 0.03) * W
            pts = [P(t, R + wid(t) / 2 + puff(t)) for t in ths] + [P(hi + out_hi, R)] + \
                  [P(t, R - wid(t) / 2 - puff(t) * 0.5) for t in ths[::-1]] + [P(lo - out_lo, R)]
            shp = T(smooth(pts, True, 3))
            p.add(shp, cols[k])
            shapes.append(shp)
            if glint and k < len(cuts) - 1:
                mid_t, r = (lo + hi) / 2, R + wid((lo + hi) / 2) / 2 - 0.22 * W
                g = [P(mid_t - (hi - lo) * 0.3 + (hi - lo) * 0.45 * i / 5, r) for i in range(6)]
                p.dec(line(flat(turn(g, cx, cy, deg)), round(0.03 * W * s, 2)), glint)
    return shapes[-1]


def shell_pts(x, base, w, h, d):
    """A macaron shell: a dome h tall over a flat base w wide at y=base; d=-1 domes up, d=1 domes down."""
    return [(x - w / 2, base + d * 0.2), (x - w / 2 + 0.2, base + d * h * 0.5), (x - w * 0.34, base + d * h * 0.93), (x, base + d * h),
            (x + w * 0.34, base + d * h * 0.93), (x + w / 2 - 0.2, base + d * h * 0.5), (x + w / 2, base + d * 0.2),
            (x + w * 0.25, base), (x - w * 0.25, base)]

def macaron(p, x, y, w, shell, fill, h=5.5, fh=4.6, feet=None, lw=0.5):
    """A macaron seen from the side, centred on (x, y): two domed shells w wide and h tall and the filling between
    them, fh tall. feet draws the ruffled foot of each shell as a detail in that color."""
    p.add(rect(x - w / 2 + 1.4, y - fh / 2 - 0.6, w - 2.8, fh + 1.2), fill)
    for d in (-1, 1):
        base = y + d * fh / 2
        p.add(blob(shell_pts(x, base, w, h, d), 4), shell)
        if feet:
            n = int(w / 1.6)
            pts = [(x - w / 2 + 0.9 + (w - 1.8) * i / n, base + d * (0.75 if i % 2 else 1.25)) for i in range(n + 1)]
            p.dec(line(flat(pts), lw), feet)


def shine(p, x, y, rx, ry, a0=200, a1=250, w=0.8, col=WHITE):
    """A little curved glint (deco) along an ellipse."""
    p.dec(line(flat(arc(x, y, rx, ry, a0, a1, 6)), w), col)


# ---------- Croissant ----------
p = Pic("croissant", "Croissant", 1, 20, 240)
bg = p.pal("#DCEFFF")
gold = p.pal("#FFD27A")
gold2 = p.pal("#F5A845")
gold3 = p.pal("#DD8A3A")
pink = p.pal("#FF8FB8")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, r1 in [(12, 14, 7.5, 2.6), (88, 14, 7, 2.4), (10, 88, 6.5, 2.3), (90, 88, 6.5, 2.3)]:
    p.add(sparkle(x, y, R1, r1), white)
for x, y, s in [(24, 22, 8), (77, 23, 8)]:
    p.add(heart(x, y, s), pink)
CY = 47
croissant(p, 50, CY, 1.0, [gold, gold2, gold, gold3], glint="#FFF3D1")
for x in (42, 50, 58):
    p.dec(curve([(x, 23), (x - 2, 19), (x + 1.5, 15), (x - 1, 10)], 1.0), "#A9C6E6")
# the face
for sx in (-1, 1):
    p.dec(ell(50 + sx * 5.6, CY + 1, 2.1, 2.8), INK)
    p.dec(circ(50 + sx * 5.6 - 0.7, CY, 0.9), WHITE)
    p.add(ell(50 + sx * 8.4, CY + 7.5, 3.1, 2.2), pink)
smile(p, 50, CY + 5.5, 3.2, INK, 1.0)
pics.append(p)


# ---------- Macaron Tower ----------
p = Pic("macarons", "Macaron Tower", 2, 18, 240)
bg = p.pal("#DDEEFF")
table = p.pal("#FFE0EC")
white = p.pal("#FFFFFF")
pink = p.pal("#FF9EC4")
mint = p.pal("#9FE3C4")
lemon = p.pal("#FFE27A")
lilac = p.pal("#C9AEFF")
red = p.pal("#E8394C")
p.add(rect(0, 0, 100, 100), bg)
p.add(rect(0, 86, 100, 14), table)
for x, y, s in [(12, 16, 10), (88, 20, 9), (10, 56, 8), (90, 60, 8)]:
    p.add(heart(x, y, s), pink)
for x, y, R1, r1 in [(28, 10, 6, 2.2), (74, 9, 6, 2.2), (88, 40, 6.5, 2.4), (12, 37, 6.5, 2.4)]:
    p.add(sparkle(x, y, R1, r1), lemon)
# the cake plate on its foot
p.add(ell(50, 89, 13, 3), white)
p.add(polyp([(46, 79), (54, 79), (56, 88), (44, 88)]), white)
p.add(ell(50, 79.5, 36, 3.6), white)
# three rows of macarons, and a cherry on top
W, STEP, H = 23, 21.5, 15.6
FEET = {pink: "#E9789F", mint: "#62C29A", lemon: "#E8BE3A", lilac: "#9F82E0"}
for row, (n, cols) in enumerate([(3, [pink, mint, lemon]), (2, [lilac, pink]), (1, [mint])]):
    y = 79.5 - 2.6 - H / 2 - row * (H - 0.4)
    for k in range(n):
        x = 50 + (k - (n - 1) / 2) * STEP
        macaron(p, x, y, W, cols[k], white, feet=FEET[cols[k]], lw=0.7)
        shine(p, x - 4, y - 3, 5, 3.6, 205, 245, 0.8)
p.dec(curve([(50, 26), (51, 21), (54.5, 17.5)], 0.9), "#4C7A3A")
p.dec(ell(57, 18.5, 3, 1.4, -20), "#5BBF5A")
p.add(circ(50, 29.5, 5), red)
p.dec(circ(48.2, 27.8, 1.2), WHITE)
pics.append(p)


# ---------- Baker Bear ----------

def chef_hat(p, x, y, w, col, band=None, ink="#C9D3E0", lw=0.5):
    """A tall, puffy chef's hat w wide, its band's bottom edge at y; band paints the band (else col)."""
    k = w / 24
    for dx, dy, r in [(-7, -14, 6.6), (7, -14, 6.6), (0, -17.5, 7.6)]:
        p.add(circ(x + dx * k, y + dy * k, r * k), col)
    p.add(polyp([(x - 11 * k, y - 6 * k), (x - 12.4 * k, y - 15 * k), (x + 12.4 * k, y - 15 * k), (x + 11 * k, y - 6 * k)]), col)
    p.add(rrect(x - 12 * k, y - 7 * k, 24 * k, 7 * k, 1.6 * k), band or col)
    for dx in (-5, 0, 5):
        p.dec(curve([(x + dx * k, y - 7.6 * k), (x + dx * 1.15 * k, y - 12 * k), (x + dx * 1.3 * k, y - 16 * k)], lw), ink)

def bun(p, x, base, rx, ry, col, top=None, shine_c=None):
    """A round bun sitting on y=base, rx wide each side and ry tall; top adds an icing cap in that paint."""
    b = ell(x, base, rx, ry)
    p.add(b, col, inside=rect(x - rx - 1, base - ry - 1, 2 * rx + 2, ry + 1))
    if top:
        n = 7
        pts = [(x - rx * 1.1, base - ry * 0.45)]
        for i in range(1, n):
            pts.append((x - rx + 2 * rx * i / n, base - ry * (0.32 if i % 2 else 0.55)))
        pts += [(x + rx * 1.1, base - ry * 0.45), (x + rx * 1.1, base - ry - 1), (x - rx * 1.1, base - ry - 1)]
        p.add(polyp(pts), top, inside=dict(b))
    if shine_c:
        p.dec(line(flat(arc(x, base, rx * 0.7, ry * 0.72, 215, 250, 5)), max(0.4, rx * 0.09)), shine_c)

p = Pic("baker-bear", "Baker Bear", 3, 10.5, 480)
wall = p.pal("#DDF3EA")
wall2 = p.pal("#C2E8D6")
floor = p.pal("#E9B47E")
fur = p.pal("#B8763F")
light = p.pal("#F4D6AC")
white = p.pal("#FFFFFF")
pink = p.pal("#FF8FB8")
tray = p.pal("#B4C3D8")
gold = p.pal("#F5B44E")
p.add(rect(0, 0, 100, 100), wall)
for x in range(3, 100, 13):
    p.add(rect(x, 0, 6.5, 84), wall2)
p.add(rect(0, 82, 100, 18), floor)
for x in (-8, 14, 36, 58, 80):
    p.dec(line([x + 12, 82, x, 100], 0.5), "#C98E57")
p.dec(line([0, 82, 100, 82], 0.6), "#C98E57")
# little hearts on the wall
for x, y in [(9, 12), (91, 12), (8, 44), (92, 44)]:
    p.add(heart(x, y, 7), pink)
CX, HY, S = 50, 41, 0.95
# feet, body and apron
for sx in (-1, 1):
    p.add(ell(CX + sx * 9, 92, 8, 5.8), fur)
    p.add(ell(CX + sx * 9, 93, 4.6, 3.4), light)
p.add(ell(CX, 75, 18.5, 17.5), fur)
p.add(blob([(43, 57), (57, 57), (58, 63), (64, 69), (66.5, 89), (50, 90.5), (33.5, 89), (36, 69), (42, 63)], 3), pink)
p.add(rrect(43.5, 76.5, 13, 9.5, 2), white)
p.add(heart(50, 81.3, 6.2), pink)
# the head and the hat
c = dict(head=fur, ear=fur, inner=light, muzzle=light, cheek=pink)
bear_face(p, CX, HY, S, c, nose=1.25)
chef_hat(p, CX, 28, 24, white, band=tray)
# arms out to the tray, and the tray of buns
for sx in (-1, 1):
    p.add(line([CX + sx * 12, 61, CX + sx * 22, 64, CX + sx * 31, 67.5], 8), fur)
p.add(rrect(15.5, 63, 69, 9, 3.5), tray)
p.dec(line([18, 70.6, 82, 70.6], 0.5), "#8A9BB4")
rnd = random.Random(6)
for k, x in enumerate((26.9, 42.3, 57.7, 73.1)):
    bun(p, x, 68.5, 7.1, 8.4, gold, white if k % 2 else None, "#FFF3D1")
    if k % 2:
        sprinkles(p, rnd, [(x - 3.4, 62.6), (x, 61.6), (x + 3.4, 62.6)], 0.8, 0.6, ["#FF6FA8", "#7EC8FF", "#FFD84D", "#7ED9A6"])
for sx in (-1, 1):
    p.add(circ(CX + sx * 33, 67.5, 4.6), fur)
pics.append(p)


# ---------- Pie on the Windowsill ----------

def gingham(p, shape_pts, c, x0, y0, white, light, dark):
    """A curtain of gingham checks c units across: white, light bands, and dark squares where the bands cross. Checks
    mostly outside the curtain take the paint that joins them to a neighbour, so no slivers are left."""
    outline = smooth(shape_pts, True, 4)
    shape = polyp(outline)
    p.add(shape, white)
    xs = [x for x, _ in outline]
    ys = [y for _, y in outline]
    i0, i1 = int((min(xs) - x0) // c) - 1, int((max(xs) - x0) // c) + 1
    j0, j1 = int((min(ys) - y0) // c) - 1, int((max(ys) - y0) // c) + 1
    for i in range(i0, i1 + 1):
        for j in range(j0, j1 + 1):
            kind = (i % 2) + (j % 2)
            cx, cy = x0 + i * c, y0 + j * c
            inside = sum(inside_poly(cx + c * (a + 0.5) / 6, cy + c * (b + 0.5) / 6, outline) for a in range(6) for b in range(6)) / 36
            if inside == 0: continue
            if inside < 0.45:
                kind = {0: 1, 1: 0, 2: 1}[kind]
            if kind:
                p.add(rect(cx, cy, c, c), light if kind == 1 else dark, inside=shape)
    return shape

def bird(p, x, y, s, body, wing, belly, beak, d=1):
    """A little round bird sitting with its feet at y, facing right (d=1) or left (d=-1), about 16*s long."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    for a in (-1.2, 1.2):
        p.dec(line([X(a), Y(-1.6), X(a + 0.4), Y(0)], 0.35 * s), p.colors[beak - 1])
    p.add(polyp([(X(-4.5), Y(-5)), (X(-9.5), Y(-8.6)), (X(-8.6), Y(-3.4))]), body)
    p.add(ell(X(0), Y(-4.8), 5.8 * s, 4.6 * s), body)
    p.add(ell(X(1.6), Y(-3.4), 3.6 * s, 2.7 * s), belly)
    p.add(circ(X(4), Y(-9.4), 3.8 * s), body)
    p.add(polyp([(X(6.6), Y(-11.4)), (X(11.2), Y(-9.4)), (X(6.6), Y(-7.4))]), beak)
    p.add(ell(X(-1.8), Y(-5.4), 3.6 * s, 2.5 * s, -18 * d), wing)
    p.dec(circ(X(5), Y(-10.2), 0.75 * s), INK)
    p.dec(circ(X(5.2), Y(-10.5), 0.28 * s), WHITE)
    p.dec(ell(X(4.2), Y(-8), 0.9 * s, 0.6 * s), "#FF9EB8")
    p.dec(curve([(X(2.6), Y(-13)), (X(3.4), Y(-14.6)), (X(5), Y(-15.2))], 0.35 * s), p.colors[body - 1])

p = Pic("pie-window", "Pie on the Windowsill", 4, 9, 480)
wall = p.pal("#FFE8C8")
wall2 = p.pal("#FFD2A3")
sky = p.pal("#BFE5FF", "#E2F4FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
hill = p.pal("#BFE5A0")
grass = p.pal("#8ED46B")
brown = p.pal("#9A6B4A")
frame = p.pal("#8FD3B6")
gl = p.pal("#FF9EA8")
red = p.pal("#E8394C")
crust = p.pal("#F9DDA4")
crust2 = p.pal("#E8A458")
dish = p.pal("#7EB6E6")
pot = p.pal("#E5875A")
blue = p.pal("#4F8FE0")
orange = p.pal("#FFA94D")
pink = p.pal("#FF8FC8")
p.add(rect(0, 0, 100, 100), wall)
p.add(rect(0, 82, 100, 18), wall2)
for x in range(6, 100, 11):
    p.dec(heart(x + 1, 91.5, 3.2), "#FFC08A")
# the garden through the window
W0, H0, W1, H1 = 16, 11, 84, 75
view = rect(W0, H0, W1 - W0, H1 - H0)
p.add(view, band=bline(sky, 2, 0, 14, 0, 48))
p.add(circ(70, 24, 6.5), yel)
for k in range(8):
    a = k * 45 + 22
    p.dec(line([*at(70, 24, 8.4, a), *at(70, 24, 10.6, a)], 0.8), "#FFC93A")
for dx, dy, r in [(-5, 1.5, 3.6), (0, -1, 4.6), (5, 1.5, 3.6), (0, 2.5, 3.4)]:
    p.add(circ(34 + dx, 22 + dy, r), white)
p.add(blob([(10, 52), (30, 46), (50, 49), (72, 45), (92, 50), (92, 80), (10, 80)]), hill, inside=view)
p.add(rect(25, 40, 3.2, 20), brown)
for dx, dy, r in [(0, -2, 6.4), (-5, 2, 5), (5, 2, 5)]:
    p.add(circ(26.6 + dx, 40 + dy, r), grass)
for x in range(19, 72, 6):
    p.add(polyp([(x, 63), (x, 55.5), (x + 1.4, 53.6), (x + 2.8, 55.5), (x + 2.8, 63)]), white, inside=view)
p.add(rect(16, 57.4, 54, 3.4), white)
p.add(blob([(10, 60.4), (40, 59.6), (70, 60.4), (92, 59.6), (92, 80), (10, 80)]), grass, inside=view)
for x, y, c in [(21, 67, pink), (36, 68, yel), (60, 67, pink)]:
    for k in range(5):
        p.add(circ(*at(x, y, 1.6, -90 + k * 72), 1.25), c)
    p.add(circ(x, y, 0.9), white)
# the window frame and the curtain rod
for x, y, w, h in [(13, 8, 74, 3.5), (13, 8, 3.5, 68), (83.5, 8, 3.5, 68), (48.8, 11, 2.4, 28), (16, 38.2, 68, 2.6)]:
    p.add(rect(x, y, w, h), frame)
p.add(bar(5, 4.6, 95, 4.6, 2), brown)
for x in (4.5, 95.5):
    p.add(circ(x, 4.6, 2.6), brown)
# checked curtains, tied back with pink bows
L = [(5, 3.5), (25, 3.5), (23, 10), (19, 22), (14.5, 36), (12.5, 44), (14, 52), (16.5, 64), (18, 77), (2.5, 77), (3.5, 60),
     (5.5, 44), (4, 28), (3.5, 12)]
for sx in (1, -1):
    pts = [(x if sx > 0 else 100 - x, y) for x, y in L]
    gingham(p, pts, 5.4, 2.6 if sx > 0 else 97.4 - 5.4 * 19, 1.4, white, gl, red)
for sx in (1, -1):
    X = lambda a: a if sx > 0 else 100 - a
    p.add(polyp([(X(3.5), 42.5), (X(13.2), 42), (X(13.2), 45.8), (X(3.5), 46.3)]), pink)
    for a, rot in [(5, 24), (11.6, -24)]:
        p.add(ell(X(a), 43.6, 3.6, 2.5, rot * sx), pink)
    p.add(circ(X(8.3), 44.2, 2), pink)
# the windowsill
p.add(rect(6, 74.5, 88, 4), frame)
p.add(rect(4, 78.5, 92, 3.6), frame)
p.dec(line([4, 78.5, 96, 78.5], 0.5), "#5FAF8E")
# steam from the pie
for x in (42, 50, 58):
    p.dec(curve([(x, 49), (x - 2, 45.5), (x + 1.6, 42), (x - 1, 38.5)], 0.8), WHITE)
# the pie: dish, crimped rim, cherry filling and lattice
PX, PY = 50, 61
p.add(polyp([(PX - 22, PY + 2), (PX + 22, PY + 2), (PX + 17.5, PY + 15.5), (PX - 17.5, PY + 15.5)]), dish)
p.add(ell(PX, PY + 15.4, 17.5, 1.5), dish)
rim = []
for k in range(44):
    a = k * 360 / 44
    rr = 1 if k % 2 == 0 else 0.94
    rim.append((PX + 23 * rr * math.cos(math.radians(a)), PY + 10.6 * rr * math.sin(math.radians(a))))
p.add(blob(rim, 3), crust2)
fill = ell(PX, PY, 19.4, 8.3)
p.add(fill, red)
for y in (PY - 4.6, PY + 1.6):
    p.add(rect(PX - 22, y, 44, 2.8), crust, inside=fill)
for x in (-14, -7, 0, 7, 14):
    p.add(rect(PX + x - 1.4, PY - 12, 2.8, 24), crust, inside=fill)
for x, y in [(PX - 10.5, PY - 1.4), (PX + 3.5, PY - 1.2), (PX - 3.5, PY + 5.4), (PX + 10.5, PY + 5), (PX - 3.5, PY - 7.2)]:
    p.dec(circ(x, y, 0.75), "#FF8A9A")
p.dec(line(flat(arc(PX, PY + 15.4, 15, 1.1, 20, 160, 8)), 0.4), "#5E97CC")
# the flower pot
for (x0, y0), (x1, y1) in [((80, 63.5), (76, 52)), ((80, 63.5), (80.5, 47)), ((80, 63.5), (84.5, 53))]:
    p.dec(curve([(x0, y0), ((x0 + x1) / 2 + 0.5, (y0 + y1) / 2), (x1, y1)], 0.6), "#3E8E3A")
for x, y, a in [(74.6, 60.4, -25), (85.6, 60, 25)]:
    p.add(ell(x, y, 3.4, 1.8, a), grass)
for x, y, c in [(76, 52, pink), (80.5, 47, yel), (84.5, 53, pink)]:
    for k in range(5):
        p.add(circ(*at(x, y, 2.2, -90 + k * 72), 1.8), c)
    p.add(circ(x, y, 1.3), orange)
p.add(polyp([(74.5, 65), (85.5, 65), (84, 76.5), (76, 76.5)]), pot)
p.add(rect(73.5, 63, 13, 3.6), pot)
p.dec(line([73.5, 66.6, 86.5, 66.6], 0.5), "#B8613A")
# the little bird, peeking at the pie
bird(p, 18, 74.6, 0.95, blue, dish, white, orange)
pics.append(p)


# ---------- Tea Time Treats ----------

def cupcake(p, x, ybot, w, wrap, frost, cherry=None, pleat="#FFFFFF", swirl="#FFFFFF", lw=0.4):
    """A cupcake w wide standing on y=ybot: a pleated wrapper, a swirl of frosting and a cherry, about 1.45*w tall."""
    wr = polyp([(x - w / 2, ybot - 0.55 * w), (x + w / 2, ybot - 0.55 * w), (x + 0.38 * w, ybot), (x - 0.38 * w, ybot)])
    p.add(wr, wrap)
    for k in (-0.25, 0, 0.25):
        p.dec(dict(line([x + k * w, ybot - 0.55 * w, x + k * w * 0.78, ybot], lw), **{"in": wr}), pleat)
    top = blob([(x - 0.6 * w, ybot - 0.5 * w), (x - 0.55 * w, ybot - 0.75 * w), (x - 0.3 * w, ybot - 0.92 * w), (x - 0.34 * w, ybot - 1.06 * w),
                (x - 0.1 * w, ybot - 1.22 * w), (x + 0.08 * w, ybot - 1.3 * w), (x + 0.3 * w, ybot - 1.1 * w), (x + 0.32 * w, ybot - 0.92 * w),
                (x + 0.55 * w, ybot - 0.75 * w), (x + 0.6 * w, ybot - 0.5 * w)], 4)
    p.add(top, frost)
    p.dec(line(flat(arc(x, ybot - 0.76 * w, 0.42 * w, 0.1 * w, 15, 165, 8)), lw), swirl)
    p.dec(line(flat(arc(x - 0.02 * w, ybot - 0.99 * w, 0.26 * w, 0.07 * w, 15, 165, 8)), lw), swirl)
    if cherry:
        p.add(circ(x + 0.04 * w, ybot - 1.32 * w, 0.17 * w), cherry)
        p.dec(circ(x - 0.02 * w, ybot - 1.38 * w, 0.05 * w), WHITE)

def tart(p, x, ybot, w, crust, cream, berry):
    """A little strawberry tart w wide on y=ybot: a fluted crust, cream, and three strawberries standing in it."""
    pts = [(x - 0.5 * w, ybot - 0.3 * w)]
    for k in range(9):
        t = k / 8
        pts.append((x - 0.5 * w + w * t, ybot - 0.3 * w - (0.04 * w if k % 2 else 0)))
    pts += [(x + 0.5 * w, ybot - 0.3 * w), (x + 0.42 * w, ybot), (x - 0.42 * w, ybot)]
    p.add(polyp(pts), crust)
    for k in range(1, 6):
        xx = x - 0.45 * w + 0.9 * w * k / 6
        p.dec(line([xx, ybot - 0.24 * w, xx + (xx - x) * 0.1, ybot - 0.03 * w], 0.3), "#C98A3A")
    p.add(ell(x, ybot - 0.34 * w, 0.47 * w, 0.15 * w), cream)
    for dx, dy, s in [(-0.24, -0.38, 0.17), (0.24, -0.38, 0.17), (0, -0.44, 0.2)]:
        bx, by, r = x + dx * w, ybot + dy * w, s * w
        p.add(blob([(bx - r, by), (bx - 0.8 * r, by - 0.9 * r), (bx - 0.3 * r, by - 1.6 * r), (bx, by - 1.75 * r), (bx + 0.3 * r, by - 1.6 * r),
                    (bx + 0.8 * r, by - 0.9 * r), (bx + r, by), (bx, by + 0.25 * r)], 4), berry)
        for sx, sy in [(-0.45, -0.5), (0.4, -0.55), (0, -1.1), (-0.1, -0.2), (0.5, -0.05)]:
            p.dec(ell(bx + sx * r, by + sy * r, 0.025 * w, 0.04 * w), "#FFE9A8")
        p.dec(line(flat(arc(bx, by - 0.7 * r, 0.55 * r, 0.75 * r, 200, 245, 4)), 0.3), "#FF8A9A")

def petit_four(p, x, ybot, w, icing, rose, leaf):
    """A little iced cake w wide on y=ybot, with icing dripping down its sides and a sugar rose on top."""
    p.add(rrect(x - w / 2, ybot - 0.85 * w, w, 0.85 * w, 0.12 * w), icing)
    p.add(ell(x, ybot - 0.85 * w, w / 2, 0.16 * w), icing)
    p.dec(line(flat([(x - w / 2, ybot - 0.62 * w), (x - 0.3 * w, ybot - 0.55 * w), (x - 0.1 * w, ybot - 0.62 * w), (x + 0.1 * w, ybot - 0.52 * w),
                     (x + 0.3 * w, ybot - 0.6 * w), (x + w / 2, ybot - 0.55 * w)]), 0.35), "#FFFFFF")
    p.add(ell(x + 0.24 * w, ybot - 0.95 * w, 0.24 * w, 0.12 * w, -20), leaf)
    p.add(circ(x - 0.06 * w, ybot - 1.02 * w, 0.24 * w), rose)
    p.dec(line(flat(arc(x - 0.06 * w, ybot - 1.02 * w, 0.08 * w, 0.08 * w, 0, 300, 8)), 0.25), "#E0709A")

def cookie(p, x, y, r, col, chips="#6E4030", jam=None):
    """A round cookie: chocolate chips (deco), or a jam middle in the paint jam."""
    p.add(circ(x, y, r), col)
    if jam:
        p.add(circ(x, y, 0.42 * r), jam)
        p.dec(circ(x - 0.15 * r, y - 0.15 * r, 0.1 * r), WHITE)
        return
    for a, d in [(30, 0.5), (150, 0.55), (260, 0.45), (0, 0), (210, 0.15), (90, 0.6)]:
        cx, cy = at(x, y, d * r, a)
        p.dec(circ(cx, cy, 0.13 * r), chips)

def teapot(p, x, y, s, body, dark, band, dot):
    """A round teapot, its body centred on (x, y), about 22*s wide without its spout, the spout pointing left."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    p.add({"ring": [X(10.5), Y(-0.5), 4.6 * s, 2 * s]}, dark)
    spout, _ = tube([(X(-8), Y(2.5)), (X(-13), Y(0.5)), (X(-15.5), Y(-4)), (X(-18), Y(-7))], [4.6 * s, 3.4 * s, 2.6 * s, 2.6 * s])
    p.add(spout, dark)
    b = ell(x, y, 11.5 * s, 9.4 * s)
    p.add(b, body)
    p.add(rect(X(-12), Y(-2), 24 * s, 4.6 * s), band, inside=b)
    for k in range(-2, 3):
        p.add(circ(X(k * 4.4), Y(0.3), 1.3 * s), dot)
    p.add(ell(x, Y(8.8), 6.5 * s, 1.8 * s), dark)
    p.add(ell(x, Y(-8.4), 7 * s, 2.2 * s), dark)
    p.add(circ(x, Y(-11.4), 2 * s), dark)
    p.dec(line(flat(arc(x, y, 8.6 * s, 6.8 * s, 200, 245, 6)), 0.9 * s), "#FFFFFF")

def teacup(p, x, y, s, cup, saucer, tea, steam=True):
    """A teacup on its saucer, the cup's middle at (x, y), about 18*s wide with the saucer."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    p.add(ell(x, Y(5.2), 9.4 * s, 2.4 * s), saucer)
    p.add({"ring": [X(6.4), Y(-0.6), 2.6 * s, 1.3 * s]}, cup)
    p.add(blob([(X(-6.2), Y(-5)), (X(6.2), Y(-5)), (X(5.4), Y(1.5)), (X(2.6), Y(4.8)), (X(-2.6), Y(4.8)), (X(-5.4), Y(1.5))], 4), cup)
    p.add(ell(x, Y(-5), 6.2 * s, 1.8 * s), cup)
    p.add(ell(x, Y(-4.9), 5.1 * s, 1.25 * s), tea)
    if steam:
        for dx in (-2, 2):
            p.dec(curve([(X(dx), Y(-7.5)), (X(dx - 1.2), Y(-9.5)), (X(dx + 0.8), Y(-11.5)), (X(dx - 0.6), Y(-13.5))], 0.4 * s), "#C9B6C8")

p = Pic("cake-stand", "Tea Time Treats", 5, 8, 600)
wall = p.pal("#FFEAF1", "#FFD9E7")
cloth = p.pal("#FFFFFF")
lace = p.pal("#FFD3E2")
china = p.pal("#E6F0FF", "#B9CDEE")
gold = p.pal("#F7CD5C", "#DDA232")
pink = p.pal("#FF9EC4")
mint = p.pal("#A8E8CF")
lemon = p.pal("#FFE27A")
lilac = p.pal("#C9AEFF")
blue = p.pal("#7FC8F8")
red = p.pal("#E8394C")
leaf = p.pal("#5BBF5A")
cream = p.pal("#FFF4D6")
crust = p.pal("#E9B26A")
cookie_c = p.pal("#DDA868", "#C08049")
pot = p.pal("#8FD0F5", "#4F9ED8")
cup = p.pal("#FF8FB8")
tea = p.pal("#B0703C")
rose = p.pal("#FF6FA8")
wood = p.pal("#C98B55", "#A86E3C")
jam = p.pal("#FFA040")
choc = p.pal("#8A5A3C")
peach = p.pal("#FFC9A8")
sugar = p.pal("#B48CF0")
p.add(rect(0, 0, 100, 66), wall)
for x in range(4, 100, 12):
    p.add(rect(x, 0, 6, 66), wall + 1)
# bunting
sag = lambda x: 2.5 + 6 * math.sin(math.pi * x / 100)
p.dec(line(flat([(x, sag(x)) for x in range(0, 101, 5)]), 0.5), "#B07A8A")
for i, x in enumerate([5, 15, 25, 35, 65, 75, 85, 95]):
    p.add(polyp([(x - 4.2, sag(x - 4.2) + 0.3), (x + 4.2, sag(x + 4.2) + 0.3), (x, sag(x) + 8.5)]), [mint, jam, lilac, blue][i % 4])
# a clock on the wall says it's tea time
p.add(circ(85, 30, 9.5), wood)
p.add(circ(85, 30, 7.6), cloth)
for k in range(12):
    p.dec(circ(*at(85, 30, 6.2, k * 30), 0.45 if k % 3 else 0.7), "#8A6A5A")
p.dec(line([85, 30, 85, 25], 0.7), INK)
p.dec(line([85, 30, *at(85, 30, 3.6, 30)], 0.9), INK)
p.dec(circ(85, 30, 0.8), INK)
# a framed heart on the left
p.add(rect(7, 17, 18, 22), wood + 1)
p.add(rect(9.5, 19.5, 13, 17), lemon)
p.add(heart(16, 28.5, 9), pink)
# the table: a white cloth with a lace trim, and a lace doily under the stand
p.add(rect(0, 64, 100, 36), cloth)
trim = [(0, 63.5), (100, 63.5)] + [pt for k in range(20, 0, -1) for pt in [(k * 5, 67.5), (k * 5 - 2.5, 69.6)]] + [(0, 67.5)]
p.add(polyp(trim), lace)
for k in range(20):
    p.dec(circ(2.5 + k * 5, 66, 0.7), "#FFFFFF")
for j, y in enumerate(range(74, 100, 7)):
    for x in range(3 + (j % 2) * 6, 100, 12):
        p.dec({"ring": [x, y, 1.1, 0.3]}, "#F5D2DF")
doily = []
for k in range(56):
    a = k * 360 / 56
    rr = 1 if k % 2 == 0 else 0.94
    doily.append((50 + 38 * rr * math.cos(math.radians(a)), 92 + 7.5 * rr * math.sin(math.radians(a))))
p.add(blob(doily, 3), lace)
for k in range(28):
    p.dec(circ(50 + 33.5 * math.cos(math.radians(k * 360 / 28)), 92 + 6 * math.sin(math.radians(k * 360 / 28)), 0.75), "#FFFFFF")
# the three-tier stand
p.add(rect(48.7, 16, 2.6, 72), gold)
p.add({"ring": [50, 12.4, 3.6, 1.5]}, gold)
p.add(circ(50, 7.3, 2.1), gold + 1)
p.add(polyp([(45, 88), (55, 88), (59, 93.5), (41, 93.5)]), gold)
p.add(ell(50, 93.5, 9, 1.8), gold + 1)
for y, rx, ry in [(86, 31, 4.8), (63, 24, 4), (40, 17, 3.4)]:
    p.add(ell(50, y + 0.9, rx, ry), china + 1)
    p.add(ell(50, y, rx - 0.4, ry - 0.5), china)
    p.add(rect(48.6, y + ry - 0.2, 2.8, 2.4), gold + 1)
# top tier: a cupcake between two cookies
cookie(p, 39.4, 35.6, 5, cookie_c, jam=jam)
cookie(p, 60.6, 35.6, 5, cookie_c, jam=jam)
cupcake(p, 50, 41, 12, lilac, peach, red)
# middle tier: little iced cakes and a pyramid of macarons
petit_four(p, 32.5, 63.5, 9.5, lemon, rose, leaf)
petit_four(p, 67.5, 63.5, 9.5, blue, rose, leaf)
for x, y, c in [(43.6, 59.1, pink), (56.4, 59.1, mint), (50, 50.7, lemon)]:
    macaron(p, x, y, 12.4, c, cream, h=3.1, fh=2.2, feet={pink: "#E9789F", mint: "#62C29A", lemon: "#E8BE3A"}[c], lw=0.35)
# bottom tier: cupcakes and a strawberry tart
cupcake(p, 31, 86.5, 12.5, blue, pink, red)
cupcake(p, 69, 86.5, 12.5, mint, choc, red)
tart(p, 50, 87, 17, crust, cream, red)
# the teapot, a little vase of flowers and the teacups
teapot(p, 15, 82, 0.88, pot, pot + 1, cloth, pink)
teacup(p, 91, 73.5, 0.85, lilac, china, tea)
for x, y in [(77, 62.4), (80.5, 60.6), (84, 62.8)]:
    p.dec(curve([(80.5, 69), ((80.5 + x) / 2, (69 + y) / 2 + 1), (x, y)], 0.45), "#3E8E3A")
for x, y, a in [(77.4, 66, -35), (83.6, 66, 35)]:
    p.add(ell(x, y, 2.4, 1.1, a), leaf)
for x, y, c in [(77, 62.4, rose), (80.5, 60.6, lemon), (84, 62.8, blue)]:
    for k in range(5):
        p.add(circ(*at(x, y, 1.5, -90 + k * 72), 1.25), c)
    p.add(circ(x, y, 0.85), cream)
p.add(blob([(78.6, 68.4), (82.4, 68.4), (82.2, 70), (84.4, 72.6), (83.6, 76.2), (80.5, 77.4), (77.4, 76.2), (76.6, 72.6),
            (78.8, 70)], 4), sugar)
p.dec(line(flat(arc(80.5, 73.4, 2.6, 2.4, 200, 245, 5)), 0.4), WHITE)
teacup(p, 84, 89, 1.0, cup, china, tea)
for x, y, c in [(8, 95, cookie_c), (21, 96.5, cookie_c + 1)]:
    cookie(p, x, y, 3.4, c)
pics.append(p)


# ---------- The Bakery ----------

def boule(p, x, base, r, col, score):
    """A round loaf sitting on y=base, r across in radius, with a cross cut into its top."""
    p.add(ell(x, base, r, r * 0.85), col, inside=rect(x - r - 1, base - r, 2 * r + 2, r))
    p.dec(line([x - r * 0.45, base - r * 0.75, x + r * 0.35, base - r * 0.3], 0.4), score)
    p.dec(line([x + r * 0.45, base - r * 0.75, x - r * 0.35, base - r * 0.3], 0.4), score)

def loaf(p, x, y, rx, ry, col, score, n=3):
    """A long loaf lying on its side, centred on (x, y), with n slanted cuts along its top."""
    p.add(ell(x, y, rx, ry), col)
    for k in range(n):
        cx = x - rx * 0.5 + rx * k / max(1, n - 1)
        p.dec(line([cx - rx * 0.12, y - ry * 0.15, cx + rx * 0.14, y - ry * 0.65], 0.4), score)

def baguette(p, x0, y0, x1, y1, w, col, score, n=4):
    """A baguette from (x0, y0) to (x1, y1), w thick, with n slanted cuts."""
    a = math.atan2(y1 - y0, x1 - x0)
    L = math.hypot(x1 - x0, y1 - y0)
    p.add(ell((x0 + x1) / 2, (y0 + y1) / 2, L / 2, w / 2, math.degrees(a)), col)
    for k in range(n):
        t = 0.2 + 0.6 * k / max(1, n - 1)
        cx, cy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        p.dec(line([*at(cx, cy, w * 0.32, math.degrees(a) - 60), *at(cx, cy, w * 0.32, math.degrees(a) + 120)], 0.35), score)

def basket(p, x, base, w, h, col, rim, weave):
    """A wicker basket w wide and h tall standing on y=base."""
    p.add(polyp([(x - w / 2, base - h), (x + w / 2, base - h), (x + w * 0.42, base), (x - w * 0.42, base)]), col)
    p.add(rrect(x - w / 2 - 0.6, base - h - 1.2, w + 1.2, 2.4, 1.2), rim)
    for k in range(1, 3):
        y = base - h + h * k / 3
        p.dec(line([x - w * 0.47 + k * 0.3, y, x + w * 0.47 - k * 0.3, y], 0.3), weave)
    for k in range(1, int(w / 2.4)):
        xx = x - w / 2 + w * k / int(w / 2.4)
        p.dec(line([xx, base - h + 1.2, x + (xx - x) * 0.84, base], 0.3), weave)

def donut(p, x, y, r, dough, icing, hole):
    """A ring donut seen face on: dough, wavy icing, and the hole in the paint behind it."""
    p.add(circ(x, y, r), dough)
    p.add(blob([at(x, y, r * (0.82 if k % 2 else 0.74), k * 30) for k in range(12)], 3), icing)
    p.add(circ(x, y, r * 0.3), hole)

def eclair(p, x, y, w, h, pastry, top):
    """An eclair lying on its side, centred on (x, y), its top dipped in the paint top."""
    p.add(rrect(x - w / 2, y - h / 2, w, h, h / 2), pastry)
    p.add(rrect(x - w / 2 + 0.3, y - h / 2 - 0.2, w - 0.6, h * 0.5, h * 0.25), top)

def cake_slice(p, x, base, w, h, sponge, cream, icing, berry):
    """A wedge of layer cake seen from the side, its point to the left, on y=base."""
    body = polyp([(x - w / 2, base - h * 0.75), (x + w / 2, base - h), (x + w / 2, base), (x - w / 2, base)])
    p.add(body, sponge)
    p.add(rect(x - w / 2 - 1, base - h * 0.52, w + 2, h * 0.2), cream, inside=body)
    p.add(polyp([(x - w / 2 - 0.4, base - h * 0.75), (x + w / 2 + 0.4, base - h), (x + w / 2 + 0.4, base - h * 0.78), (x - w / 2 - 0.4, base - h * 0.6)]), icing)
    p.add(circ(x + w * 0.22, base - h * 1.02, h * 0.18), berry)

p = Pic("bakery-shop", "The Bakery", 6, 6.5, 800)
wall = p.pal("#FFF3DA", "#FFE6BD")
sky = p.pal("#BEE6FF", "#E2F5FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
green = p.pal("#8ED46B", "#5BAF5A")
house = p.pal("#FFC7A8")
roof = p.pal("#E8594F")
street = p.pal("#C9CED8")
shelfb = p.pal("#F0C996")
wood = p.pal("#B77A48")
bread = p.pal("#E8A458", "#C9803A")
gold = p.pal("#F6C266", "#E39A3E", "#C97B2E")
wicker = p.pal("#D9A55E", "#B8833F")
top = p.pal("#FFD3E2")
base = p.pal("#F28DB2", "#E0709A")
glass = p.pal("#DDF1FB")
tile = p.pal("#F7E6CF", "#DDBA92")
bskin = p.pal("#8D5A3B")
bhair = p.pal("#2A1F1A")
apron = p.pal("#5EC4B6")
kskin = p.pal("#F4CDA8")
khair = p.pal("#D9692F")
dress = p.pal("#B48CF0")
red = p.pal("#E8394C")
pink = p.pal("#FFB3CF")
mint = p.pal("#A8E8CF")
cream = p.pal("#FFF4D6")
rose = p.pal("#FF6FA8")
blue = p.pal("#7FC8F8")
choc = p.pal("#8A5A3C")
dough = p.pal("#EDBB75")
lemon = p.pal("#FFE27A")
lilac = p.pal("#D9C4FF")
sponge = p.pal("#FFE0A8")
stand = p.pal("#F2C14E")
SCORE = "#9A5A24"
# the wall
p.add(rect(0, 0, 100, 62), wall)
for x in range(2, 100, 10):
    p.add(rect(x, 0, 5, 62), wall + 1)
# the big window, with the street outside
p.add(rect(2, 12, 40, 45), white)
view = rect(4.5, 14.5, 35, 40)
p.add(view, band=bline(sky, 2, 0, 15, 0, 40))
p.add(circ(10.5, 20.5, 4.2), yel)
for dx, dy, r in [(-3.4, 1, 2.6), (0, -0.8, 3.4), (3.4, 1, 2.6)]:
    p.add(circ(15.5 + dx, 25 + dy, r), white)
p.add(rect(4.5, 46, 35, 9), street)
p.add(rect(10.5, 39.6, 9.5, 7.2), house)
p.add(polyp([(9, 40), (15.1, 35.8), (21, 40)]), roof)
p.add(rrect(13.6, 42.4, 3.2, 4.6, 1.4), roof)
for x in (11.2, 17.4):
    p.add(rect(x, 41.2, 1.7, 1.7), sky + 1)
p.add(rect(6, 40.5, 1.6, 6), wood)
for dx, dy, r in [(0, -1.8, 2.6), (-1.4, 0.6, 2.2), (1.4, 0.6, 2.2)]:
    p.add(circ(6.8 + dx, 38 + dy, r), green, inside=view)
p.add(ell(19.6, 46.4, 2.6, 2), green + 1, inside=rect(0, 0, 100, 46.6))
for x, y, w, h in [(21, 14.5, 2, 40), (4.5, 33.4, 35, 2)]:
    p.add(rect(x, y, w, h), white)
p.add(rect(0.5, 55.5, 42, 3), wood)
# the bread shelves
p.add(rect(66, 12, 34, 47), shelfb)
for y in (24.5, 38.5, 52.5):
    p.add(rect(65, y, 35, 2.2), wood)
basket(p, 72.5, 24.5, 11, 5, wicker, wicker + 1, "#8A5F2A")
for x0, x1, y1 in [(68.6, 70.2, 11.2), (71, 74.4, 12), (74.4, 79, 13.6)]:
    baguette(p, x0 + 1, 21.5, x1, y1, 2.8, bread + 1, SCORE, 3)
boule(p, 85.5, 24.5, 5, bread, SCORE)
boule(p, 94.5, 24.5, 4.2, bread + 1, SCORE)
loaf(p, 74, 34.5, 6.6, 3.8, bread, SCORE)
loaf(p, 89.5, 34.5, 6.6, 3.8, bread + 1, SCORE)
for x in (73, 84):
    croissant(p, x, 48.6, 0.115, [gold, gold + 1, gold, gold + 2])
# the bunting
sag = lambda x: 1.5 + 5 * math.sin(math.pi * x / 100)
p.dec(line(flat([(x, sag(x)) for x in range(0, 101, 4)]), 0.4), "#8A6A5A")
for i, x in enumerate(range(4, 100, 8)):
    p.add(polyp([(x - 3.5, sag(x - 3.5) + 0.2), (x + 3.5, sag(x + 3.5) + 0.2), (x, sag(x) + 7)]), [rose, lemon, mint, blue, lilac][i % 5])
# the baker behind the counter, waving
BX, BY, BR = 54, 31, 6
shoulders(p, BX, BY, BR, white, w=1.6, bottom=4.6)
p.add(polyp([(BX - 5.6, BY + 9.6), (BX + 5.6, BY + 9.6), (BX + 6.6, BY + 28), (BX - 6.6, BY + 28)]), apron)
p.add(rect(BX - 8.5, BY + 16.5, 17, 1.6), apron)
for k in range(3):
    p.dec(circ(BX - 7.8, BY + 8.5 + k * 3, 0.45), "#C9D3E0")
p.add(line([BX + 8.5, BY + 9, BX + 13, BY + 3.5, BX + 14, BY - 3], 3.2), white)
p.add(circ(BX + 14.2, BY - 4.6, 2), bskin)
p.add(line([BX - 8.5, BY + 9, BX - 10, BY + 18, BX - 10.2, BY + 28], 3.2), white)
head(p, BX, BY, BR, bskin, bhair, "long", blush="#C0707A", vneck=False)
chef_hat(p, BX, BY - 3.2, 13.5, white, band=white, lw=0.35)
# the glass counter full of cakes and pastries
p.add(rect(0, 91, 100, 9), tile)
for k in range(17):
    p.add(rect(k * 6, 91 + (k % 2) * 4.5, 6, 4.5), tile + 1)
    p.add(rect(k * 6, 95.5 - (k % 2) * 4.5, 6, 4.5), tile, inside=rect(0, 91, 100, 9))
p.add(rect(24, 57.5, 76, 3.6), top)
p.add(rect(24, 61, 76, 25.5), glass)
p.add(rect(24, 72.6, 76, 1.4), white)
p.add(rect(24, 86.5, 76, 6), base)
for x in range(26, 100, 15):
    p.add(rrect(x, 87.8, 12, 3.6, 1.2), base + 1)
for x in (24, 99):
    p.add(rect(x - 0.6, 61, 1.6, 25.5), white)
# the top shelf of the counter
cupcake(p, 29.5, 72.6, 6.6, blue, pink, red)
donut(p, 38.5, 68.3, 4.2, dough, rose, glass)
for y in (67.4, 71.2):
    eclair(p, 49.5, y, 10, 3.4, dough, choc)
cake_slice(p, 61, 72.6, 9, 7.5, sponge, cream, pink, red)
cupcake(p, 71, 72.6, 6.6, lilac, mint, red)
cupcake(p, 79.5, 72.6, 6.6, lemon, choc, red)
donut(p, 89.5, 68.3, 4.2, dough, lemon, glass)
cupcake(p, 96.6, 72.6, 5.4, blue, pink, red)
# the bottom shelf: a round cake, macarons, tarts and croissants
p.add(rect(25.4, 79, 15.2, 7.5), sponge)
p.add(drips(25, 41, 77.6, 2.2, 4, 1.8), pink)
p.add(ell(33, 77.8, 8, 1.6), pink)
for x in (28.8, 33, 37.2):
    p.add(circ(x, 76.4, 1.3), red)
for x, y, c in [(45, 82.6, lemon), (51.6, 82.6, mint), (48.3, 77.8, pink)]:
    macaron(p, x, y, 6.2, c, cream, h=1.7, fh=1.3)
for x in (61, 70):
    tart(p, x, 86, 8.4, dough, cream, red)
croissant(p, 81, 81, 0.115, [gold, gold + 1, gold, gold + 2])
croissant(p, 92.5, 81, 0.115, [gold, gold + 1, gold, gold + 2])
# a basket of rolls at the end of the counter
for x, y in [(87.5, 54.6), (92.5, 54), (97.5, 54.6), (90, 51.2), (95, 51.2)]:
    bun(p, x, y + 2.6, 3, 3.4, dough, None, "#FFF3D1")
basket(p, 92.5, 58.6, 14, 4.6, wicker, wicker + 1, "#8A5F2A")
# the tiered cake in pride of place
CX = 33
p.add(ell(CX, 57.4, 9, 1.4), stand)
p.add(polyp([(CX - 2.6, 52.6), (CX + 2.6, 52.6), (CX + 4.4, 57.4), (CX - 4.4, 57.4)]), stand)
p.add(ell(CX, 52.6, 12.5, 1.8), stand)
for (w, h, y0, c, trim) in [(22, 9, 43, pink, white), (16, 7.5, 35.5, mint, white), (10.5, 6.5, 29, cream, pink)]:
    p.add(rect(CX - w / 2, y0, w, h), c)
    p.add(ell(CX, y0 + h, w / 2, 1.4), c)
    p.add(drips(CX - w / 2 - 0.3, CX + w / 2 + 0.3, y0 - 1, 2, int(w / 3), 1.6), trim)
    for k in range(int(w / 3.2)):
        p.add(circ(CX - w / 2 + 1.6 + k * (w - 3.2) / (int(w / 3.2) - 1), y0 + h + 0.4, 1.3), white)
for x in (CX - 6.5, CX, CX + 6.5):
    p.add(circ(x, 47.6, 1.8), rose)
for x in (CX - 4, CX + 4):
    p.add(circ(x, 39.5, 1.6), lilac)
p.add(heart(CX, 25.6, 6), rose)
# the child customer, pointing at the cake
kid(p, 13, 65, 0.82, {"skin": kskin, "hair": khair, "blush": "#E88A9A", "shirt": dress, "shoe": red}, hair="pigtails",
    outfit="dress", arms=("down", [(6.3, 11.5), (11.5, 7), (16, 2)]), legs="stand")
ties(p, 13, 65, 0.82, "pigtails", "#FF6FA8")
# sparkles round the special cake, and steam from the bread
for x, y, r in [(19, 25, 2), (46, 28, 1.6), (47, 44, 1.4)]:
    p.dec(sparkle(x, y, r, r * 0.35), "#FFFFFF")
for x in (84, 92):
    p.dec(curve([(x, 18), (x - 1, 16), (x + 0.8, 14.4), (x - 0.4, 12.8)], 0.4), "#FFFFFF")
pics.append(p)
