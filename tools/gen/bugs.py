"""Garden Bugs shelf: a ladybug, a bumblebee, a snail in the rain, a caterpillar and its butterfly, a beehive and a
garden full of bugs."""
import math, random
from shapes import *
from royal import INK, smile
from bunnies import tulip, daisy

pics = []
WHITE = "#FFFFFF"


def put(p, shape, col, size):
    """A part in paint col, or a detail (deco) in that paint's color when it's too small to tap at this grid."""
    if size >= 1100 / p.d["res"]: p.add(shape, col)
    else: p.dec(shape, p.colors[col - 1])


def leaf_shape(x0, y0, x1, y1, w, bend=0.0, n=14):
    """A pointed leaf from (x0, y0) to (x1, y1), w wide at its widest; bend curves it sideways."""
    L = math.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = -uy, ux
    left, right = [], []
    for k in range(n + 1):
        t = k / n
        cx, cy = x0 + ux * L * t + nx * bend * L * math.sin(math.pi * t), y0 + uy * L * t + ny * bend * L * math.sin(math.pi * t)
        h = w / 2 * math.sin(math.pi * t) ** 0.75
        left.append((cx + nx * h, cy + ny * h))
        right.append((cx - nx * h, cy - ny * h))
    return polyp(left + right[::-1][1:-1])


def leaf_veins(p, x0, y0, x1, y1, w, col, lw, bend=0.0, n=3, skip=None):
    L = math.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = -uy, ux
    mid = lambda t: (x0 + ux * L * t + nx * bend * L * math.sin(math.pi * t), y0 + uy * L * t + ny * bend * L * math.sin(math.pi * t))
    def draw(pts, w_):
        # in runs, leaving out the parts hidden under something (skip)
        pts = [(a + (b - a) * k / 8, c + (d - c) * k / 8) for (a, c), (b, d) in zip(pts, pts[1:]) for k in range(8)] + [pts[-1]]
        run = []
        for q in pts + [None]:
            if q is not None and not (skip and skip(*q)): run.append(q); continue
            if len(run) > 1: p.dec(line(flat(run), w_), col)
            run = []
    draw([mid(k / 10) for k in range(1, 10)], lw)
    for k in range(n):
        t = 0.25 + 0.5 * k / max(1, n - 1)
        mx, my = mid(t)
        h = w / 2 * math.sin(math.pi * t) ** 0.75 * 0.7
        for sd in (-1, 1):
            draw([(mx, my), (mx + ux * h * 0.6 + sd * nx * h, my + uy * h * 0.6 + sd * ny * h)], lw * 0.8)


def eyes(p, x, y, s, gap=3, whites=False, look=0.0):
    """Two cute eyes s across, gap apart, centred on (x, y); whites puts them on white for a dark face."""
    for sx in (-1, 1):
        ex = x + sx * gap / 2
        if whites:
            p.dec(ell(ex, y, 0.95 * s, 1.15 * s), WHITE)
        p.dec(ell(ex + look * s, y + (0.15 * s if whites else 0), 0.55 * s, 0.75 * s), INK)
        p.dec(circ(ex + look * s - 0.18 * s, y - 0.25 * s, 0.22 * s), WHITE)


def teardrop(x, y, r):
    """A raindrop: round at the bottom, pointed at the top, about 2.6*r tall, its round part centred on (x, y)."""
    pts = [(x, y - 2.6 * r)] + [at(x, y, r, a) for a in range(-30, 211, 20)]
    return blob(pts, 4)


def dotted_path(p, pts, col, w, dash=1.2, gap=1.6):
    """A dotted line (deco) along a smooth curve."""
    sm = smooth(pts, False, 10)
    run, on, cur = 0.0, True, [sm[0]]
    for (ax, ay), (bx, by) in zip(sm, sm[1:]):
        d = math.hypot(bx - ax, by - ay)
        run += d
        cur.append((bx, by))
        if run >= (dash if on else gap):
            if on and len(cur) > 1: p.dec(line(flat(cur), w), col)
            on, run, cur = not on, 0.0, [(bx, by)]


# ---------- figures ----------

def ladybug(p, x, y, s, deg, red, black, face=True):
    """A ladybug seen from above, about 12*s long, its head pointing at angle deg (-90 is up)."""
    T = lambda a, b: turn([(x + a * s, y + b * s)], x, y, deg + 90)[0]
    p.add(ell(x, y, 5 * s, 5.6 * s, deg + 90), red)
    hx, hy = T(0, -5.2)
    p.add(ell(hx, hy, 3.2 * s, 2.4 * s, deg + 90), black)
    for a, b, r in [(-2.4, -1.6, 1.1), (2.4, -1.6, 1.1), (-2.6, 1.8, 1.0), (2.6, 1.8, 1.0)]:
        put(p, circ(*T(a, b), r * s), black, 2 * r * s)
    p.dec(line(flat([T(0, -3.2), T(0, 5.4)]), 0.32 * s), p.colors[black - 1])
    if face and s >= 0.8:
        for sx in (-1, 1):
            p.dec(circ(*T(sx * 1.2, -5.6), 0.55 * s), WHITE)
            p.dec(circ(*T(sx * 1.2, -5.8), 0.25 * s), INK)
    for sx in (-1, 1):
        p.dec(line(flat([T(sx * 0.9, -7), T(sx * 2.2, -8.8)]), 0.28 * s), p.colors[black - 1])


def bee(p, x, y, s, yel, dark, wing, d=1, face=True):
    """A round, fuzzy bumblebee flying to the right (d=1) or left (d=-1), about 15*s wide, its body centred on (x, y)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    for a, b, rx, ry, rot in [(-1.6, -5.6, 2.9, 4.4, -24), (1.4, -6, 2.5, 4, 14)]:
        p.add(ell(X(a), Y(b), rx * s, ry * s, rot * d), wing)
    p.dec(polyp([(X(-6.6), Y(-0.8)), (X(-9), Y(0.4)), (X(-6.6), Y(1.4))]), p.colors[dark - 1])
    body = ell(x, y, 7 * s, 5.4 * s)
    p.add(body, yel)
    sw = max(1.6 * s, 1150 / p.d["res"])
    for a in (-0.2, -3.8):
        p.add(rect(X(a) - sw / 2, Y(-6), sw, 12 * s), dark, inside=body)
    if face:
        eyes(p, X(3.4), Y(-0.6), 1.45 * s, gap=2.6 * s)
        smile(p, X(3.4), Y(1.1), 1.1 * s, INK, 0.3 * s)
        for sx in (-1, 1):
            p.dec(ell(X(3.4) + sx * 2.5 * s, Y(1.3), 0.75 * s, 0.5 * s), "#FF9EB8")
    for k in (-1, 1):
        ax, ay = X(3.6 + k * 1.1), Y(-4.8)
        p.dec(line(flat(smooth([(ax, ay), (ax + d * k * 0.6 * s + d * 0.4 * s, ay - 1.8 * s), (ax + d * k * 1.4 * s + d * 1.1 * s, ay - 2.8 * s)], False, 4)), 0.32 * s), p.colors[dark - 1])
        p.dec(circ(ax + d * k * 1.4 * s + d * 1.1 * s, ay - 2.8 * s, 0.5 * s), p.colors[dark - 1])


def snail(p, x, y, s, shell, swirl, body, d=1, face=True):
    """A snail crawling to the right (d=1) or left (d=-1), its foot on the ground at y, about 22*s long."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    foot, _ = tube([(X(-10.5), Y(-0.9)), (X(-3), Y(-1.4)), (X(4), Y(-1.6)), (X(7.5), Y(-3.4)), (X(9), Y(-7.2))], [1.6 * s, 3 * s, 3.4 * s, 4 * s, 5 * s])
    p.add(foot, body)
    p.add(circ(X(9.2), Y(-8.2), 3 * s), body)
    for k, (a, b) in enumerate([(8.2, -14), (11.2, -13.2)]):
        p.dec(line([X(8.6 + k * 1.4), Y(-10.4), X(a), Y(b)], 0.45 * s), p.colors[body - 1])
        p.dec(circ(X(a), Y(b), 0.95 * s), p.colors[body - 1])
        if face: p.dec(circ(X(a + 0.15), Y(b + 0.1), 0.5 * s), INK)
    if face:
        smile(p, X(10.3), Y(-7.6), 1 * s, INK, 0.3 * s)
        p.dec(ell(X(8.6), Y(-7), 0.8 * s, 0.5 * s), "#FF9EB8")
    cx, cy, r = X(-1.6), Y(-7.6), 6.6 * s
    p.add(circ(cx, cy, r), shell)
    pts = []
    for k in range(26):
        t = k / 25 * 4.2 * math.pi
        rr = 0.6 * s + (r - 1.4 * s) * t / (4.2 * math.pi)
        pts.append((cx + d * rr * math.cos(t + 0.6), cy + rr * math.sin(t + 0.6)))
    sp, _ = tube(pts, [0.7 * s, 1.6 * s], steps=3)
    p.add(sp, swirl, inside=circ(cx, cy, r - 0.3 * s))


def butterfly(p, x, y, s, up, low, body, spot=None, deg=0):
    """A butterfly seen from above, about 20*s wide, its body centred on (x, y)."""
    T = lambda pts: turn(pts, x, y, deg)
    for sx in (-1, 1):
        p.add(blob(T([(x + sx * 0.8 * s, y - 1 * s), (x + sx * 4 * s, y - 6.5 * s), (x + sx * 9 * s, y - 7 * s),
                      (x + sx * 10 * s, y - 3 * s), (x + sx * 6 * s, y + 0.5 * s), (x + sx * 1 * s, y + 0.6 * s)]), 4), up)
        p.add(blob(T([(x + sx * 0.8 * s, y + 0.4 * s), (x + sx * 6.2 * s, y + 1.4 * s), (x + sx * 6.6 * s, y + 5 * s),
                      (x + sx * 3.4 * s, y + 7 * s), (x + sx * 1 * s, y + 4 * s)]), 4), low)
        if spot:
            put(p, circ(*T([(x + sx * 5.8 * s, y - 3.6 * s)])[0], 1.6 * s), spot, 3.2 * s)
            put(p, circ(*T([(x + sx * 3.8 * s, y + 3.4 * s)])[0], 1.1 * s), spot, 2.2 * s)
    p.add(ell(x, y, 1 * s, 4.6 * s, deg), body)
    hx, hy = T([(x, y - 5.2 * s)])[0]
    p.add(circ(hx, hy, 1.4 * s), body)
    for sx in (-1, 1):
        p.dec(line(flat(T(smooth([(x + sx * 0.5 * s, y - 6 * s), (x + sx * 1.4 * s, y - 8.4 * s), (x + sx * 3 * s, y - 9.6 * s)], False, 4))), 0.28 * s), p.colors[body - 1])
        p.dec(circ(*T([(x + sx * 3 * s, y - 9.6 * s)])[0], 0.5 * s), p.colors[body - 1])


# ---------- Ladybug ----------
p = Pic("ladybug", "Ladybug", 1, 20, 240)
sky = p.pal("#DFF4FF")
green = p.pal("#6CC24A")
red = p.pal("#EF3E46")
black = p.pal("#2B2A33")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
pink = p.pal("#FF8FB8")
p.add(rect(0, 0, 100, 100), sky)
for x, y, c in [(13, 15, white), (88, 14, pink)]:
    flower(p, x, y, 4.6, 5.4, [c], yel, 3.6)
lf = leaf_shape(2, 94, 98, 68, 44, bend=0.06)
p.add(lf, green)
leaf_veins(p, 2, 94, 98, 68, 44, "#3E8E3A", 1.2, bend=0.06, n=3, skip=lambda x, y: ((x - 50) / 29.5) ** 2 + ((y - 58) / 26.5) ** 2 < 1)
p.add(ell(50, 58, 28, 25), red)
p.add(circ(50, 34, 14.5), black)
for x, y, r in [(35, 52, 5.6), (33.5, 68, 4.6), (43, 77.5, 3.8)]:
    p.add(circ(x, y, r), black)
    p.add(circ(100 - x, y, r), black)
p.dec(line([50, 48.5, 50, 83], 1.4), "#2B2A33")
for sx in (-1, 1):
    p.dec(circ(50 + sx * 6, 32.5, 4.4), WHITE)
    p.dec(circ(50 + sx * 6 + 0.6, 33.4, 2.4), INK)
    p.dec(circ(50 + sx * 6 - 0.2, 32.4, 0.8), WHITE)
    p.add(circ(50 + sx * 9.2, 40.5, 2.4), pink)
    p.dec(line(flat(smooth([(50 + sx * 6, 21), (50 + sx * 10, 12), (50 + sx * 16, 8)], False, 6)), 1.5), "#2B2A33")
    p.dec(circ(50 + sx * 16.5, 7.5, 2.6), "#2B2A33")
p.dec(line(flat(arc(50, 39.5, 3.4, 2.6, 20, 160, 8)), 1.1), "#FF8FB8")
pics.append(p)

# ---------- Bumblebee ----------
p = Pic("bumblebee", "Bumblebee", 2, 18, 240)
sky = p.pal("#CDEBFF")
white = p.pal("#FFFFFF")
grass = p.pal("#8FD36B")
yel = p.pal("#FFCF3A")
dark = p.pal("#3B3240")
pink = p.pal("#FF8FB8")
purple = p.pal("#B98CF0")
orange = p.pal("#FF9A3C")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 12, 8), yel)
for cx, cy, sc in [(16, 14, 1.1), (60, 9, 0.8)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 80), (28, 75), (62, 78), (104, 72), (104, 104), (-4, 104)]), grass)
for x, y, pet, mid in [(14, 70, pink, yel), (38, 78, purple, orange), (66, 74, orange, yel), (88, 66, pink, orange)]:
    p.add(rect(x - 1.9, y, 3.8, 100 - y), grass)
    p.add(ell(x + 4.5, y + 13, 4.6, 2.4, -30), grass)
    flower(p, x, y, 4.4, 5.2, [pet], mid, 3.6)
dotted_path(p, [(2, 48), (12, 36), (22, 40), (18, 50), (8, 44), (14, 34), (29, 40)], "#6F86A8", 0.9, 1.8, 1.8)
bee(p, 54, 42, 2.5, yel, dark, white)
pics.append(p)

# ---------- Snail ----------
p = Pic("snail", "Snail", 3, 10, 480)
sky = p.pal("#DDF0FF")
cloud = p.pal("#C3CEDC")
blue = p.pal("#7EC8F0")
grass = p.pal("#9EDB7A")
path = p.pal("#EAD3A8")
shell = p.pal("#FF9E6E")
swirl = p.pal("#FFD166")
body = p.pal("#C9B3F0")
red = p.pal("#EF5350")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), sky)
for cx, cy, sc in [(30, 14, 1.6), (78, 10, 1.2)]:
    for dx, dy, r in [(-7, 2, 5), (0, -2, 7), (7.5, 1.5, 5.5), (2, 3, 6)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), cloud)
for x, y in [(16, 34), (28, 44), (40, 32), (52, 42), (66, 26), (78, 36), (90, 26), (8, 50), (88, 48), (58, 54)]:
    p.add(teardrop(x, y, 1.8), blue)
p.add(blob([(-4, 60), (22, 56), (50, 60), (78, 55), (104, 58), (104, 104), (-4, 104)]), grass)
p.add(blob([(-4, 96), (20, 86), (46, 80), (72, 73), (104, 66), (104, 80), (76, 88), (52, 95), (28, 104), (-4, 104)], 5), path)
p.add(ell(20, 92, 12, 3.6, -14), blue)
p.dec(line(flat(arc(20, 92, 7, 1.8, 200, 340, 8)), 0.5), WHITE)
p.dec(line(flat(arc(20, 92.5, 3.5, 0.9, 200, 340, 8)), 0.5), WHITE)
for x, y, r in [(8, 74, 4.8), (36, 72, 3.6), (64, 64, 4.2), (90, 90, 5.2), (58, 98, 3.8), (95, 61, 3.4)]:
    p.add(rect(x - r * 0.42, y - r * 0.2, r * 0.84, r * 1.1), white)
    p.add(ell(x, y, r, r * 0.8), red, inside=rect(x - r - 1, y - r, 2 * r + 2, r))
    for a, b in [(-0.45, -0.45), (0.2, -0.6), (0.55, -0.25)]:
        put(p, circ(x + a * r, y + b * r, r * 0.17), white, r * 0.34)
snail(p, 62, 84, 2.3, shell, swirl, body, d=1)
pics.append(p)


def caterpillar(p, pts, w, yel, dark, white):
    """A striped caterpillar along pts, from its tail to its head, w thick, with a round head at the end."""
    body, mid = tube(pts, [w * 0.7, w, w, w, w * 0.95], steps=6)
    p.add(body, yel)
    n, run, k = len(mid), 0.0, 0
    nxt = w * 0.55
    for i in range(1, n - 4):
        (ax, ay), (bx, by) = mid[i - 1], mid[i]
        run += math.hypot(bx - ax, by - ay)
        if run < nxt: continue
        nxt = run + w * 0.66
        d = math.hypot(mid[i + 1][0] - ax, mid[i + 1][1] - ay) or 1
        nx, ny = -(mid[i + 1][1] - ay) / d, (mid[i + 1][0] - ax) / d
        p.add(bar(bx - nx * w, by - ny * w, bx + nx * w, by + ny * w, w * 0.3), dark if k % 2 == 0 else white, inside=body)
        if k % 2 == 0:
            for sd in (-1, 1):
                fx, fy = bx + nx * w * 0.5 * sd, by + ny * w * 0.5 * sd
                if fy > by: p.dec(ell(fx, fy + w * 0.08, w * 0.14, w * 0.18), p.colors[dark - 1])
        k += 1
    hx, hy = mid[-1]
    p.add(circ(hx, hy, w * 0.68), yel)
    for sd in (-1, 1):
        p.dec(line(flat(smooth([(hx + sd * w * 0.3, hy - w * 0.55), (hx + sd * w * 0.45, hy - w * 0.95), (hx + sd * w * 0.75, hy - w * 1.15)], False, 4)), w * 0.07), p.colors[dark - 1])
        p.dec(circ(hx + sd * w * 0.75, hy - w * 1.15, w * 0.1), p.colors[dark - 1])
    eyes(p, hx + w * 0.08, hy - w * 0.08, w * 0.24, gap=w * 0.5)
    smile(p, hx + w * 0.08, hy + w * 0.2, w * 0.17, INK, w * 0.05)
    for sd in (-1, 1):
        p.dec(ell(hx + w * 0.08 + sd * w * 0.42, hy + w * 0.22, w * 0.1, w * 0.07), "#FF9EB8")


def inside_poly(x, y, pts):
    hit = False
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
        if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay): hit = not hit
    return hit


def comb(p, outline, cx, cy, R, wax, honey):
    """Honeycomb: a wax slab in the outline's shape, filled with whole hexagon cells in three honey shades that never
    touch their own shade."""
    p.add(polyp(outline), wax)
    for q in range(-12, 13):
        for r in range(-12, 13):
            x, y = cx + 1.5 * R * q, cy + math.sqrt(3) * R * (r + q / 2)
            hexa = [at(x, y, R * 0.94, 60 * k) for k in range(6)]
            if all(inside_poly(hx, hy, outline) for hx, hy in hexa):
                p.add(polyp(hexa), honey + (q - r) % 3)


# ---------- Caterpillar and Butterfly ----------
p = Pic("caterpillar", "Caterpillar and Butterfly", 4, 9, 480)
sky = p.pal("#CFEFFF", "#E8F8FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
wood = p.pal("#9A6B4A")
leaf = p.pal("#5DBB57", "#7ACC5A")
grass = p.pal("#A8E07E", "#8FD36B")
chrys = p.pal("#B5DE7A")
dark = p.pal("#3B3240")
orange = p.pal("#FF9A3C")
peach = p.pal("#FFC27A")
pink = p.pal("#FF8FB8")
purple = p.pal("#B98CF0")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 0, 0, 56, 0.04))
p.add(circ(92, 8, 9), yel)
for cx, cy, sc in [(56, 12, 0.9), (86, 46, 0.7)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 58), (24, 54), (56, 58), (80, 62), (104, 58), (104, 104), (-4, 104)]), band=bline(grass, 2, 0, 56, 0, 100, 0.04))
# the twig and the chrysalis
twig, _ = tube([(-2, 13), (14, 16), (30, 17), (44, 15)], [3.4, 3, 2.6, 2])
p.add(twig, wood)
p.add(leaf_shape(40, 15.5, 50, 6, 5.5, bend=0.1), leaf)
p.dec(line([28, 17.5, 28, 21.5], 0.4), "#8A8F99")
ch = blob([(28, 21), (30.6, 23.5), (32.4, 28.5), (32.4, 34), (30.4, 38.6), (28, 40), (25.6, 38.6), (23.6, 34), (23.6, 28.5), (25.4, 23.5)], 4)
p.add(ch, chrys)
p.dec(dict(line(flat(arc(28, 23, 5, 1.6, 0, 180, 8)), 0.5), **{"in": ch}), "#E0A82A")
for x, y in [(26, 30), (30, 31), (28, 34.5), (25.5, 36), (30.5, 36)]:
    p.dec(circ(x, y, 0.55), "#E0A82A")
dotted_path(p, [(33, 36), (42, 42), (52, 40), (60, 34)], "#6F86A8", 0.6, 1.4, 1.4)
butterfly(p, 74, 30, 2.3, orange, peach, dark, spot=white, deg=8)
# the leaf, with bites taken out of it, and the caterpillar
lf = [(-2, 102), (66, 64), 34]
p.add(leaf_shape(-2, 102, 66, 64, 34, bend=0.05), band=bline(leaf, 2, 30, 70, 38, 96))
for x, y, r in [(58.5, 64.5, 3.2), (54, 67.5, 2.8)]:
    p.add(circ(x, y, r), grass)
leaf_veins(p, -2, 102, 66, 64, 34, "#3E8E3A", 0.55, bend=0.05, n=3, skip=lambda x, y: 6 < x < 54 and 66 < y < 95)
caterpillar(p, [(8, 93), (18, 89), (26, 81), (33, 80), (40, 84), (47, 78)], 8.4, yel, dark, white)
# flowers
for x, y, c in [(68, 74, pink), (80, 70, purple), (92, 76, pink)]:
    tulip(p, x, y, 1.7, c, leaf, 102)
for x, y in [(62, 92), (78, 94), (96, 92)]:
    daisy(p, x, y, 3, white, yel)
pics.append(p)

# ---------- Beehive ----------
p = Pic("beehive", "Beehive", 5, 8, 600)
sky = p.pal("#9ED8FF", "#BDE5FF", "#DDF2FF")
sun = p.pal("#FFF2B3", "#FFDF6B", "#FFC94A")
white = p.pal("#FFFFFF")
cloud = p.pal("#E4F1FA")
farhill = p.pal("#B9DDB0", "#A3D29A")
meadow = p.pal("#A8DB8E", "#8ECB78")
trunk = p.pal("#9A6B4A", "#7E5236")
canopy = p.pal("#7CC46A", "#5FAE56", "#4A9648")
hive = p.pal("#E8B65C", "#D39A3F")
door = p.pal("#5C3D2E")
wax = p.pal("#FFF0B8")
honey = p.pal("#FFD45C", "#F7B731", "#E89A1C")
pot = p.pal("#7EB6E6", "#5E97CC")
dark = p.pal("#3B3240")
pink = p.pal("#FF8FB8")
red = p.pal("#FF5A6E")
purple = p.pal("#B98CF0")
blue = p.pal("#6FB8F0")
orange = p.pal("#FFA94D")
stem = p.pal("#4FA060")
p.add(rect(0, 0, 100, 64), band=bline(sky, 3, 0, 0, 0, 56, 0.03))
for k in range(10):
    a = k * 36 + 18
    p.add(polyp([at(86, 13, 10.5, a - 7), at(86, 13, 15, a), at(86, 13, 10.5, a + 7)]), sun + 2)
p.add(circ(86, 13, 9.5), band=bradial(sun, 3, 86, 13, 2, 9.5))
for cx, cy, sc in [(60, 9, 1), (66, 34, 0.7)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
    p.add(ell(cx, cy + 4.6 * sc, 10 * sc, 2 * sc), cloud)
p.add(blob([(-4, 58), (20, 50), (44, 55), (66, 49), (84, 54), (104, 50), (104, 74), (-4, 74)]), band=bline(farhill, 2, 0, 49, 0, 70, 0.04))
p.add(blob([(-4, 72), (26, 70), (50, 71), (72, 64), (104, 66), (104, 104), (-4, 104)]), band=bline(meadow, 2, 0, 64, 0, 100, 0.05))
# the tree, its branch, the hive and the comb
p.add(polyp([(4, 100), (9, 70), (11, 40), (12, 24), (22, 24), (22, 42), (25, 72), (31, 100)]), band=bline(trunk, 2, 9, 0, 27, 0))
br, _ = tube([(18, 34), (32, 30), (48, 28), (66, 27)], [5, 4, 3.2, 2.4])
p.add(br, trunk)
for x, y, r in [(16, 10, 15), (2, 22, 10), (32, 6, 11), (30, 22, 9), (6, 2, 10), (44, 2, 8)]:
    p.add(circ(x, y, r), band=bradial(canopy, 3, x - r * 0.3, y - r * 0.3, 0, r * 1.25))
for x, y in [(10, 10), (22, 14), (34, 8), (4, 24), (28, 26)]:
    p.dec(circ(x, y, 1.2), "#FF7A7A")
p.dec(line([40, 30, 40, 33], 0.6), "#7E5236")
hv = [(40, 32), (46.5, 35), (50.5, 42), (52, 51), (49.5, 59.5), (40, 64), (30.5, 59.5), (28, 51), (29.5, 42), (33.5, 35)]
hs = blob(hv, 5)
p.add(hs, hive)
for y in (38, 45, 52, 59):
    p.add(rect(25, y, 30, 2.8), hive + 1, inside=hs)
p.add(ell(40, 55.6, 3.6, 2.8), door)
p.add(rect(35, 58.4, 10, 1.6), hive + 1, inside=hs)
outline = smooth([(54, 29), (66, 29), (67, 38), (64.5, 46), (60, 51), (55.5, 46), (53, 38)], True, 5)
comb(p, outline, 60, 38, 2.4, wax, honey)
for x, y, r in [(60, 54.2, 1.3), (56.6, 49.5, 0.9)]:
    p.add(teardrop(x, y, r), honey + 1)
# the honey pot and its dipper
p.add(bar(80, 76, 93, 58, 2.2), trunk)
p.add(ell(93.5, 57.5, 2.6, 4.6, 36), hive)
for k in (-1, 1):
    x, y = at(93.5, 57.5, 1.6 * k, -54)
    p.dec(line([*at(x, y, 2.4, 36), *at(x, y, 2.4, 216)], 0.5), "#B07A2A")
p.add(blob([(65, 76), (87, 76), (91, 86), (87, 97), (65, 97), (61, 86)], 4), band=bline(pot, 2, 62, 0, 92, 0))
p.add(rect(63, 72.5, 26, 4.5), pot + 1)
p.add(blob([(63.5, 72.6), (88.5, 72.6), (88.5, 75.2), (86.5, 79.5), (84.5, 76), (79, 76), (77, 82), (75, 76.4), (70, 76.4),
            (68, 79.2), (66, 76.4), (63.5, 76.4)], 3), honey + 1)
p.add(heart(76, 88, 8), honey)
# flowers in the meadow
rnd = random.Random(5)
for k, (x, y) in enumerate([(36, 76), (50, 74), (43, 86), (56, 88), (36, 96), (50, 99), (95, 72), (95, 84)]):
    c = [pink, red, purple, blue, orange][k % 5]
    p.add(line([x, y + 2, x + rnd.uniform(-0.8, 0.8), min(y + 12, 104)], 1.6), stem)
    p.add(ell(x + 2.6, y + 6.5, 2.4, 1.2, -30), stem)
    flower(p, x, y, 2.3, 2.7, [c], honey if c != orange else white, 1.7)
# the bees
for x, y, s, d in [(77, 45, 1.35, 1), (55, 64, 1.15, -1), (88, 56, 1.15, -1), (24, 58, 1.15, 1), (48, 18, 1.1, 1), (90, 32, 1.1, -1)]:
    bee(p, x, y, s, honey, dark, white, d=d)
dotted_path(p, [(44, 66), (52, 70), (62, 66), (68, 58), (74, 50)], "#6F86A8", 0.45, 1.1, 1.1)
dotted_path(p, [(30, 66), (22, 70), (14, 66), (16, 60)], "#6F86A8", 0.45, 1.1, 1.1)
pics.append(p)


def ant(p, x, y, s, col, d=1):
    """An ant walking to the right (d=1) or left (d=-1), its feet on y, about 9*s long."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    c = p.colors[col - 1]
    for a in (-1.4, 0, 1.4):
        p.dec(line([X(a * 0.6), Y(-2.2), X(a), Y(-1.2), X(a * 1.5 + 0.4), Y(0)], 0.32 * s), c)
    p.add(ell(X(-3), Y(-2.6), 2.3 * s, 1.8 * s, -10 * d), col)
    p.add(ell(X(0), Y(-2.6), 1.4 * s, 1.1 * s), col)
    p.add(circ(X(2.7), Y(-3.2), 1.55 * s), col)
    p.dec(circ(X(3.2), Y(-3.6), 0.42 * s), WHITE)
    p.dec(circ(X(3.35), Y(-3.55), 0.22 * s), INK)
    p.dec(line(flat(smooth([(X(3), Y(-4.6)), (X(4), Y(-6.2)), (X(5.4), Y(-6.8))], False, 4)), 0.28 * s), c)


def dragonfly(p, x, y, s, body, eye, wing, d=1):
    """A dragonfly seen from above, flying to the right (d=1) or left (d=-1), about 17*s long."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    for a, b, rot in [(1.8, -4.6, 18), (-0.6, -4.4, -12), (1.8, 4.6, -18), (-0.6, 4.4, 12)]:
        p.add(ell(X(a), Y(b), 1.35 * s, 4.4 * s, rot * d), wing)
    tail, _ = tube([(X(-11), Y(0.4)), (X(-6), Y(0.1)), (X(0), Y(0))], [0.9 * s, 1.3 * s, 1.6 * s])
    p.add(tail, body)
    p.add(ell(X(1.4), Y(0), 2.2 * s, 1.6 * s), body)
    p.add(circ(X(4.4), Y(0), 1.6 * s), eye)
    for k in range(4):
        p.dec(line([X(-2.2 - k * 2.2), Y(-0.6), X(-2.2 - k * 2.2), Y(0.7)], 0.25 * s), INK)
    p.dec(circ(X(5), Y(-0.6), 0.5 * s), INK)
    p.dec(circ(X(5), Y(0.6), 0.5 * s), INK)


def grasshopper(p, x, y, s, c1, c2, d=1):
    """A grasshopper sitting with its feet on y, facing right (d=1) or left (d=-1), about 16*s long."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    col2 = p.colors[c2 - 1]
    p.add(bar(X(-3.2), Y(-6.2), X(-5.4), Y(0), 1.35 * s), c2)
    p.add(ell(X(-0.5), Y(-3.2), 6.5 * s, 2.5 * s, -8 * d), c1)
    p.add(ell(X(-1.8), Y(-5.2), 4.4 * s, 1.6 * s, 34 * d), c2)
    p.add(ell(X(6.2), Y(-4.6), 2.6 * s, 2.4 * s), c1)
    for a in (2.2, 4):
        p.dec(line([X(a), Y(-1.8), X(a + 0.8), Y(0)], 0.35 * s), col2)
    p.dec(circ(X(6.8), Y(-5.2), 0.75 * s), INK)
    p.dec(circ(X(6.6), Y(-5.5), 0.28 * s), WHITE)
    smile(p, X(7), Y(-3.6), 0.7 * s, INK, 0.25 * s)
    for k in (0, 1):
        p.dec(line(flat(smooth([(X(6.4 + k * 0.5), Y(-6.8)), (X(4.8 + k * 1.4), Y(-10.4)), (X(1 + k * 2), Y(-12.6))], False, 5)), 0.25 * s), col2)


def web(p, cx, cy, R, col, n=10, rings=(0.22, 0.4, 0.58, 0.76, 0.94)):
    """A spider web (deco): n threads out from (cx, cy) and rings of thread between them."""
    spokes = [at(cx, cy, R, -90 + 360 * k / n + (7 if k % 2 else 0)) for k in range(n)]
    for x, y in spokes:
        p.dec(line([cx, cy, x, y], 0.24), col)
    for f in rings:
        pts = []
        for k in range(n + 1):
            (x0, y0), (x1, y1) = spokes[k % n], spokes[(k + 1) % n]
            a, b = (cx + (x0 - cx) * f, cy + (y0 - cy) * f), (cx + (x1 - cx) * f, cy + (y1 - cy) * f)
            pts += [a, ((a[0] + b[0]) / 2 + (cx - (a[0] + b[0]) / 2) * 0.06, (a[1] + b[1]) / 2 + (cy - (a[1] + b[1]) / 2) * 0.06)]
        p.dec(line(flat(pts[:-1]), 0.2), col)
    return spokes


# ---------- Bug Garden ----------
p = Pic("bug-garden", "Bug Garden", 6, 6, 800)
sky = p.pal("#BFE6FF", "#D2EEFF", "#E4F6FF", "#F3FBEA")
bush = p.pal("#B9E0A8", "#A3D494")
soil = p.pal("#A8754A", "#8E5E3B")
pebble = p.pal("#C3C8CE", "#9097A0")
blade = p.pal("#6FBF55", "#4FA048")
leaf = p.pal("#5DBB57", "#7ACC5A")
stem = p.pal("#3E9A48")
petal = p.pal("#FFD43B", "#FFB627")
seeds = p.pal("#8A5A3A", "#6B4226")
pink = p.pal("#FF8FB8")
red = p.pal("#F0434F")
white = p.pal("#FFFFFF")
cosmos = p.pal("#EE9BE6", "#D27BDA")
dark = p.pal("#3B3240")
wing = p.pal("#EAF6FF")
blue = p.pal("#6FB8F0", "#A8D8FF")
purple = p.pal("#B98CF0", "#FFC2E0")
teal = p.pal("#2EC4B6")
shell = p.pal("#FF9E6E", "#FFD166")
slug = p.pal("#C9B3F0")
antc = p.pal("#B5482F")
hopper = p.pal("#9BD444", "#6FB02E")
p.add(rect(0, 0, 100, 100), band=bline(sky, 4, 0, 0, 0, 66, 0.03))
p.add(blob([(-4, 58), (6, 50), (16, 54), (26, 47), (38, 52), (50, 46), (62, 51), (74, 45), (86, 50), (96, 46), (104, 50), (104, 92), (-4, 92)], 4),
      band=bline(bush, 2, 0, 46, 0, 80, 0.05))
# grass blades behind the flowers
rnd = random.Random(11)
for k, x in enumerate(range(2, 100, 7)):
    h = rnd.uniform(18, 30)
    p.add(leaf_shape(x + rnd.uniform(-1, 1), 92, x + rnd.uniform(-4, 4), 92 - h, 4.2, bend=rnd.uniform(-0.08, 0.08)), blade + k % 2)
# the sunflower
p.add(bar(21, 100, 22, 30, 3), stem)
for x0, y0, x1, y1, w in [(21, 64, 4, 52, 11), (21.5, 78, 42, 70, 12)]:
    p.add(leaf_shape(x0, y0, x1, y1, w, bend=-0.08 if x1 < x0 else 0.08), band=bline(leaf, 2, x0, y0, x1, y1))
for k in range(16):
    a = k * 22.5
    p.add(ell(*at(22, 26, 12.5, a), 5.6, 2.6, a), petal + k % 2)
p.add(circ(22, 26, 8.6), band=bradial(seeds, 2, 22, 26, 2, 8.6))
for k in range(18):
    x, y = at(22, 26, 2.4 + (k % 3) * 2.1, k * 47)
    p.dec(circ(x, y, 0.4), "#4A2E1C")
# the cosmos
p.add(bar(82, 100, 80, 34, 2.4), stem)
for x0, y0, x1, y1, w in [(81, 58, 96, 50, 7), (81.5, 74, 66, 66, 8)]:
    p.add(leaf_shape(x0, y0, x1, y1, w, bend=0.08 if x1 > x0 else -0.08), band=bline(leaf, 2, x0, y0, x1, y1))
for k in range(8):
    a = k * 45 + 10
    p.add(blob([at(80, 30, 2.5, a - 26), at(80, 30, 9, a - 18), at(80, 30, 11.6, a - 6), at(80, 30, 11, a + 8), at(80, 30, 9, a + 18), at(80, 30, 2.5, a + 26)], 4), cosmos + k % 2)
p.add(circ(80, 30, 3.8), petal)
# tulips and daisies
for x, y, c in [(44, 52, red), (57, 60, pink), (66, 50, red)]:
    tulip(p, x, y, 2.1, c, stem, 94)
for x, y in [(38, 77), (65, 81), (94, 72), (8, 80), (50, 76)]:
    daisy(p, x, y, 3.4, white, petal)
# the ground
p.add(blob([(-4, 92), (20, 89), (50, 91), (76, 88), (104, 90), (104, 104), (-4, 104)], 4), band=bline(soil, 2, 0, 89, 0, 100, 0.06))
for x, y, rx, ry, c in [(8, 96, 3.4, 2.2, pebble), (54, 97, 2.6, 1.7, pebble + 1), (88, 95.5, 4, 2.4, pebble + 1), (64, 93.6, 2, 1.4, pebble), (97, 98, 2.4, 1.6, pebble)]:
    p.add(ell(x, y, rx, ry), c)
# the web and its spider
spokes = web(p, 51, 16, 12.5, "#9FB3CA")
for x, y in [(36, 0.5), (66, 0.5), (32.5, 18), (70.8, 24)]:
    nx, ny = min(spokes, key=lambda q: (q[0] - x) ** 2 + (q[1] - y) ** 2)
    p.dec(line([nx, ny, x, y], 0.24), "#9FB3CA")
for k, f in [(1, 0.58), (3, 0.76), (4, 0.4), (6, 0.94), (7, 0.58), (8, 0.22), (9, 0.76), (2, 0.94)]:
    x, y = 51 + (spokes[k][0] - 51) * f, 16 + (spokes[k][1] - 16) * f
    p.dec(circ(x, y, 0.62), "#A8DEFF")
    p.dec(circ(x - 0.2, y - 0.2, 0.22), "#FFFFFF")
p.dec(line([51, 16, 51, 26.5], 0.2), "#9FB3CA")
for sx in (-1, 1):
    for k in range(3):
        p.dec(line(flat(smooth([(51 + sx * 1, 28 - 0.6 + k * 0.7), (51 + sx * 2.8, 27 + k * 1.2), (51 + sx * 3.6, 29 + k * 1.3)], False, 3)), 0.28), "#3B3240")
p.add(circ(51, 28.4, 2.1), purple)
eyes(p, 51, 28.2, 0.9, gap=1.4)
# the bugs
ladybug(p, 33.5, 73, 1.3, -160, red, dark)
ladybug(p, 89, 52.5, 0.95, -30, red, dark)
ladybug(p, 11, 56.5, 0.8, -120, red, dark)
bee(p, 40, 36, 1.25, petal, dark, wing, d=-1)
bee(p, 64, 72, 1.05, petal, dark, wing, d=1)
butterfly(p, 92, 11, 0.85, purple, purple + 1, dark, spot=white, deg=-15)
butterfly(p, 31, 57, 0.85, blue, blue + 1, dark, spot=white, deg=20)
dragonfly(p, 63, 40, 1.15, teal, blue, wing, d=-1)
snail(p, 76, 95.5, 0.75, shell, shell + 1, slug, d=-1)
cargo = leaf_shape(25, 85.5, 47, 83.5, 5.5, bend=-0.08)
for x in (28, 35, 42):
    ant(p, x, 92.5, 0.85, antc, d=1)
    p.dec(line([x + 2.3, 89.6, x + 1.8, 87.2], 0.3), "#B5482F")
p.add(cargo, leaf + 1)
grasshopper(p, 9, 92, 1.0, hopper, hopper + 1, d=1)
dotted_path(p, [(46, 38), (54, 34), (58, 26), (54, 22)], "#6F86A8", 0.3, 0.9, 0.9)
pics.append(p)
