"""Forest Friends shelf: a hedgehog with an apple, a squirrel with an acorn, a little deer among the ferns, an owl
family under the moon, a hollow tree that is a home, and an autumn forest full of animals gathering food."""
import math, random
from shapes import *
from royal import INK
from animals import acorn, leaf
from bugs import butterfly
from bunnies import bunny, carrot

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"


def put(p, shape, col, size):
    """A part in paint col, or a detail (deco) in that paint's color when it's too small to tap at this grid."""
    if size >= 1100 / p.d["res"]: p.add(shape, col)
    else: p.dec(shape, p.colors[col - 1])


# ---------- figures ----------

def hedgehog(p, x, y, s, c, d=1, apple=None, spikes=11):
    """A round hedgehog with its feet on the ground at (x, y), facing right (d=1) or left (d=-1), about 36*s long.
    c maps spines, face (its face and tummy), foot and optionally inner (a lighter middle to its spines) to paints,
    and line to the color of the lines on its spines. apple is (red, leaf): an apple on its back."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    for a in (-5.5, 6.5):
        put(p, E(a, -1.6, 3.3, 2.2), c["foot"], 3.4 * s)
    p.add(blob(P([(-13, -6), (-12, -13), (-3, -20), (8, -17), (15, -10.5), (19.5, -7), (18.8, -5), (13, -3), (2, -2.3), (-9, -2.6)]), 5), c["face"])
    cx, cy = -2.5, -10.5
    tips = []
    a0, a1 = 150, 318
    for k in range(2 * spikes + 1):
        a = math.radians(a0 + (a1 - a0) * k / (2 * spikes))
        r = (1.0 if k % 2 else 0.84)
        tips.append((cx + math.cos(a) * 15.5 * r, cy + math.sin(a) * 13.5 * r))
    inner = [(7.4, -14), (5, -10.5), (1.5, -7), (-4, -4.4), (-10, -3.8)]
    p.add(blob(P(tips + inner), 4), c["spines"])
    if "inner" in c:
        tips2, b0, b1, m = [], 168, 300, 7
        for k in range(2 * m + 1):
            a = math.radians(b0 + (b1 - b0) * k / (2 * m))
            r = (0.74 if k % 2 else 0.6)
            tips2.append((cx + math.cos(a) * 15.5 * r, cy + math.sin(a) * 13.5 * r))
        p.add(blob(P(tips2 + [(3.2, -10.5), (0.5, -7.6), (-4, -6), (-9, -6.6)]), 4), c["inner"])
    lc = c.get("line")
    if lc:
        for k in range(1, 2 * spikes, 2):
            deg = a0 + (a1 - a0) * k / (2 * spikes)
            if apple and 245 < deg < 295: continue
            a = math.radians(deg)
            ox, oy = cx + math.cos(a) * 15.5 * 0.9, cy + math.sin(a) * 13.5 * 0.9
            ix, iy = cx + math.cos(a) * 15.5 * 0.7, cy + math.sin(a) * 13.5 * 0.7
            p.dec(line(flat(P([(ix, iy), (ox, oy)])), 0.45 * s), lc)
    # its ear, face and smile
    p.add(E(6.4, -15, 2.5, 2.2), c["face"])
    p.dec(E(6.5, -14.8, 1.2, 1.05), BLUSH)
    p.dec(E(18.9, -6.2, 1.55, 1.3), INK)
    p.dec(E(18.5, -6.7, 0.5, 0.35), WHITE)
    p.dec(E(11.2, -10.4, 1.6, 2.0), INK)
    p.dec(circ(X(10.7), Y(-11.2), 0.6 * s), WHITE)
    p.dec(E(11.6, -6.2, 1.7, 1.05), BLUSH)
    p.dec(line(flat(P(arc(15.3, -6.0, 2.0, 1.4, 25, 150, 8))), 0.42 * s), INK)
    if apple:
        red, green = apple
        ax, ay = -3, -24.2
        p.add(blob(P([(ax, ay - 4.2), (ax + 2.6, ay - 5.4), (ax + 5.4, ay - 3.4), (ax + 5.6, ay + 1), (ax + 3, ay + 4.6), (ax, ay + 4.4),
                      (ax - 3, ay + 4.6), (ax - 5.6, ay + 1), (ax - 5.4, ay - 3.4), (ax - 2.6, ay - 5.4)]), 4), red)
        p.add(blob(P([(ax + 0.6, ay - 5), (ax + 3.4, ay - 9), (ax + 7.6, ay - 9.6), (ax + 5.2, ay - 5.8)]), 4), green)
        p.dec(line(flat(P([(ax + 0.2, ay - 3.8), (ax - 0.4, ay - 7.4)])), 0.8 * s), "#6B4226")
        p.dec(E(ax - 2.6, ay - 1.4, 1.1, 1.8, 20), WHITE)


def squirrel(p, x, y, s, c, d=1, nut=True):
    """A squirrel sitting up with its feet on the ground at (x, y), facing right (d=1) or left (d=-1), its big curly
    tail behind it; about 40*s tall. c maps fur, tail, light (tummy, cheeks and the curl in its tail) and, for the
    acorn in its paws, nut and cap; line, if given, is the color of the lines that show its leg and arm."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    # the tail: puffs along a curl, up its back and over
    mid = [(-5, -3), (-12, -6), (-17, -13), (-18, -22), (-15, -31), (-9, -36), (-2.5, -36), (0.5, -32), (-1.5, -28), (-5.5, -28.6)]
    widths = [7, 10, 12, 12.5, 12, 10.5, 9, 7, 5.5, 4]
    sm = smooth(mid, False, 4)
    n = len(sm)
    for i in range(0, n, 2):
        t = i / (n - 1) * (len(widths) - 1)
        k = min(int(t), len(widths) - 2)
        w = widths[k] + (widths[k + 1] - widths[k]) * (t - k)
        px, py = sm[i]
        p.add(circ(X(px), Y(py), w / 2 * s), c["tail"])
    if s < 0.48:
        p.add(circ(X(-6), Y(-31.5), 3.4 * s), c["tail"])
    curl, _ = tube(P(mid[2:]), [w * 0.3 * s for w in widths[2:]], 4)
    p.add(curl, c["light"])
    # body, haunch and feet
    p.add(E(-1.5, -7, 7.5, 7), c["fur"])
    p.add(E(2.5, -13, 6.6, 9.4, -10), c["fur"])
    p.add(E(4.6, -12, 3.6, 6.4, -10), c["light"])
    p.add(E(-0.6, -7.4, 5.4, 5.2), c["fur"])
    p.add(E(4, -1.4, 5.2, 1.8), c["fur"])
    # head and ears
    for a, b, tip in [(3, -29.5, (2.2, -36.4)), (8.4, -29.8, (9.6, -36.6))]:
        p.add(blob(P([(a - 2.6, b + 1.5), (a - 1.4, b - 3), tip, (a + 1.8, b - 3.2), (a + 2.6, b + 1.5)]), 3), c["fur"])
    p.add(E(6, -25, 7, 6.2), c["fur"])
    for a, b in [(2.6, -31.4), (8.6, -31.6)]:
        p.dec(E(a, b, 0.9, 1.9, 4 if a > 5 else -8), BLUSH)
    p.add(E(10.2, -22.6, 3.2, 2.6), c["light"])
    lc = c.get("line")
    if lc:
        p.dec(line(flat(P(arc(-1.5, -7, 6.4, 6, 200, 330, 10))), 0.4 * s), lc)
        p.dec(line(flat(P(arc(4.6, -14.4, 3.2, 3.6, 120, 250, 8))), 0.4 * s), lc)
    p.dec(E(13.1, -24.2, 1.0, 0.8), INK)
    p.dec(E(7.6, -26.4, 1.3, 1.65), INK)
    p.dec(circ(X(7.2), Y(-27.1), 0.48 * s), WHITE)
    p.dec(E(8.4, -22.4, 1.4, 0.9), BLUSH)
    p.dec(line(flat(P(arc(11.8, -22.2, 1.4, 1.0, 30, 150, 6))), 0.35 * s), INK)
    if nut:
        cap_shape = E(11.2, -17.2, 4, 2.6, -10)
        put(p, E(11, -13.4, 3.3, 3.9, -10), c["nut"], 4.4 * s)
        put(p, cap_shape, c["cap"], 3.4 * s)
        p.dec(line(flat(P([(11.6, -19.6), (12.4, -21.4)])), 0.55 * s), p.colors[c["cap"] - 1])
    for a, b in [(7.4, -14.4), (15, -13.2)]:
        p.add(E(a, b, 2.1, 1.9), c["fur"])


# ---------- Hedgehog ----------
p = Pic("hedgehog", "Hedgehog", 1, 20, 240)
sky = p.pal("#E2F5FF")
grass = p.pal("#A8E07E")
spines = p.pal("#9A6B4A")
face = p.pal("#FBE3C0")
inner = p.pal("#C9955F")
red = p.pal("#EF3E46")
green = p.pal("#5DB84F")
p.add(rect(0, 0, 100, 100), sky)
p.add(blob([(-4, 82), (30, 79), (70, 81), (104, 78), (104, 104), (-4, 104)]), grass)
hedgehog(p, 48, 84, 2.15, dict(spines=spines, inner=inner, face=face, foot=spines, line="#6E4A33"), apple=(red, green))
pics.append(p)


# ---------- Squirrel ----------
p = Pic("squirrel", "Squirrel", 2, 18, 240)
sky = p.pal("#DDF2FF")
grass = p.pal("#A8E07E")
fur = p.pal("#E8823A")
tail = p.pal("#F2A04E")
light = p.pal("#FFE8C8")
nut = p.pal("#C9A46A")
cap = p.pal("#8B5A3C")
p.add(rect(0, 0, 100, 100), sky)
p.add(blob([(-4, 84), (30, 81), (70, 83), (104, 80), (104, 104), (-4, 104)]), grass)
squirrel(p, 50, 86, 1.95, dict(fur=fur, tail=tail, light=light, nut=nut, cap=cap, line="#B5521A"))
pics.append(p)


def fern(p, x, y, L, deg, bend, col, w=1.0, n=9, vein=None):
    """A fern frond growing from (x, y), L long, setting off at angle deg (-90 is up) and curving by bend degrees
    along its length: one long feather of a leaf with a toothed edge, n teeth a side, w times as wide as usual;
    vein draws its middle line and its leaflets' lines in that color."""
    steps = 2 * n
    pts, px, py = [(x, y)], x, y
    for i in range(1, steps + 1):
        a = math.radians(deg + bend * i / steps)
        px, py = px + math.cos(a) * L / steps, py + math.sin(a) * L / steps
        pts.append((px, py))
    left, right, teeth = [], [], []
    for i, (cx, cy) in enumerate(pts):
        t = i / steps
        (ax, ay), (bx, by) = pts[max(i - 1, 0)], pts[min(i + 1, steps)]
        dl = math.hypot(bx - ax, by - ay) or 1
        ux, uy = (bx - ax) / dl, (by - ay) / dl
        nx, ny = -uy, ux
        h = L * 0.16 * w * (1 - t) ** 0.7 * min(1, 0.35 + t * 4)
        k = 1.0 if i % 2 else 0.55
        fw = h * 0.45 if i % 2 else 0
        left.append((cx + nx * h * k + ux * fw, cy + ny * h * k + uy * fw))
        right.append((cx - nx * h * k + ux * fw, cy - ny * h * k + uy * fw))
        if i % 2 and 0 < i < steps:
            teeth.append(((cx, cy), left[-1], right[-1]))
    p.add(blob(left + [pts[-1]] + right[::-1][:-1], 2), col)
    if vein:
        p.dec(line(flat(pts[1:-1]), max(0.3, L * 0.012)), vein)
        for (cx, cy), lt, rt in teeth:
            for tx, ty in (lt, rt):
                p.dec(line([cx, cy, cx + (tx - cx) * 0.7, cy + (ty - cy) * 0.7], max(0.25, L * 0.008)), vein)


def flower5(p, x, y, r, petal, middle):
    """A round five-petal flower about 3.2*r across."""
    for k in range(5):
        p.add(circ(*at(x, y, r * 0.95, -90 + k * 72), r * 0.72), petal)
    p.add(circ(x, y, r * 0.62), middle)


def toadstool(p, x, y, s, cap, stem, spot):
    """A small toadstool standing on (x, y), about 8*s tall; its spots are details (deco) when they're too small to
    tap."""
    p.add(blob([(x - 1.5 * s, y), (x - 1.3 * s, y - 4.6 * s), (x + 1.3 * s, y - 4.6 * s), (x + 1.5 * s, y)], 3), stem)
    p.add(blob([(x - 4.6 * s, y - 4 * s), (x - 3.4 * s, y - 7 * s), (x, y - 8.2 * s), (x + 3.4 * s, y - 7 * s), (x + 4.6 * s, y - 4 * s)], 4), cap)
    for dx, dy, r in [(-2.4, -5.6, 0.8), (0.4, -7, 0.75), (2.5, -5.3, 0.85)]:
        put(p, circ(x + dx * s, y + dy * s, r * s), spot, 2 * r * s)


def fawn(p, x, y, s, c, d=1):
    """A spotted fawn standing with its hooves on y, its body side on and facing right (d=1) or left (d=-1), its head
    turned to look at us; about 44*s long and 54*s tall. c maps fur, light (tummy, muzzle, spots, tail and ears) and
    hoof, and optionally fur2 (a darker coat for its far legs)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    def leg(pts, w0, w1, col=c["fur"]):
        shape, mid = tube(P(pts), [w0 * s, (w0 + w1) / 2 * s, w1 * s], 5)
        p.add(shape, col)
        hx, hy = mid[-1]
        p.add(ell(hx, hy - 0.4 * s, w1 * 0.62 * s, 1.3 * s), c["hoof"])
    # far legs, then the tail, body and near legs
    far = c.get("fur2", c["fur"])
    leg([(-5, -24), (-4.6, -12), (-4.2, -1.2)], 3.4, 2.5, far)
    leg([(6, -24), (5, -12), (4.6, -1.2)], 3.2, 2.5, far)
    p.add(E(-14.8, -31.4, 1.9, 3.2, -45), c["fur"])
    put(p, E(-15.1, -30.9, 1, 2, -45), c["light"], 2 * s)
    body = blob(P([(-15, -27), (-12, -32.4), (-2, -33.6), (8, -33), (13.4, -29), (12.6, -22.4), (6, -19), (-4, -18.6), (-12.6, -20)]), 5)
    p.add(body, c["fur"])
    p.add(E(0, -18.4, 10, 3.4), c["light"], inside=body)
    for a, b, rx, ry in [(-10.5, -27.6, 1.5, 1.2), (-6, -30.2, 1.6, 1.25), (-1, -31, 1.6, 1.25), (4, -30.4, 1.5, 1.2),
                         (-8, -24.4, 1.35, 1.1), (-3, -26.6, 1.5, 1.2), (2, -26.4, 1.4, 1.15), (6.6, -25.8, 1.3, 1.05)]:
        put(p, E(a, b, rx, ry), c["light"], 2 * ry * s)
    leg([(-10, -24), (-11.4, -12), (-10.6, -1.2)], 4, 2.7)
    leg([(10, -24), (10.6, -12), (10.2, -1.2)], 3.6, 2.7)
    # neck, ears and head
    neck, _ = tube(P([(8, -28), (11, -36), (13, -42)]), [9 * s, 7 * s, 6 * s])
    p.add(neck, c["fur"])
    for sd in (-1, 1):
        ex, ey, rot = 13 + sd * 8.2, -50.4, sd * 24
        p.add(E(ex, ey, 5, 2.6, rot), c["fur"])
        put(p, E(ex + sd * 0.4, ey, 3.4, 1.4, rot), c["light"], 2.8 * s)
    p.add(E(13, -46, 6.8, 6.4), c["fur"])
    p.add(E(13, -41.8, 4.2, 3), c["light"])
    p.dec(E(13, -43.2, 1.5, 1.0), INK)
    p.dec(E(12.5, -43.6, 0.5, 0.3), WHITE)
    for sd in (-1, 1):
        p.dec(E(13 + sd * 3.1, -47, 1.55, 1.95), INK)
        p.dec(circ(X(13 + sd * 3.1 - 0.45), Y(-47.7), 0.6 * s), WHITE)
        p.dec(circ(X(13 + sd * 3.1 + 0.5), Y(-46.3), 0.25 * s), WHITE)
        p.dec(E(13 + sd * 5, -43.6, 1.3, 0.8), BLUSH)
    p.dec(line(flat(P(arc(13, -40.8, 1.4, 0.9, 25, 155, 6))), 0.35 * s), INK)


# ---------- Little Deer ----------
p = Pic("fawn", "Little Deer", 3, 10.5, 480)
sky = p.pal("#DDF3FF")
meadow = p.pal("#B5E08A")
fern1 = p.pal("#4FA060")
fern2 = p.pal("#7CC46A")
fur = p.pal("#D08A4E")
fur2 = p.pal("#A8683A")
light = p.pal("#FFF8EE")
white = light
dark = p.pal("#7A4E33")
pink = p.pal("#FF8FB8")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 11, 7), yel)
for cx, cy, sc in [(26, 12, 1.1), (64, 8, 0.8)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
# trees at the edges
for x0, x1 in [(-2, 9), (90, 104)]:
    p.add(blob([(x0 - 2, 66), (x0, 60), (x0 + 1, -2), (x1 - 1, -2), (x1, 60), (x1 + 2, 66)], 3), dark)
for x, y, r in [(4, 4, 10), (-2, 18, 8), (14, 0, 8), (96, 30, 8), (104, 22, 9)]:
    p.add(circ(x, y, r), fern2)
p.add(blob([(-4, 64), (20, 58), (50, 62), (80, 59), (104, 62), (104, 104), (-4, 104)]), meadow)
# ferns behind the fawn
for x, y, L, deg, bend, col in [(18, 72, 30, -125, -30, fern1), (19, 72, 26, -92, 20, fern2), (20, 72, 22, -165, -20, fern2),
                                 (80, 70, 28, -64, 30, fern1), (80, 70, 25, -98, -25, fern2), (79, 70, 16, -14, 20, fern2)]:
    fern(p, x, y, L, deg, bend, col, vein="#3E7E3A")
fawn(p, 46, 88, 1.38, dict(fur=fur, fur2=fur2, light=light, hoof=dark))
# ferns and flowers in front
for x, y, L, deg, bend, col in [(4, 102, 38, -68, 35, fern1), (2, 102, 30, -35, 30, fern2), (2, 102, 30, -98, 25, fern2),
                                 (96, 102, 38, -112, -35, fern1), (98, 102, 30, -145, -30, fern2), (98, 102, 30, -82, -25, fern2)]:
    fern(p, x, y, L, deg, bend, col, vein="#3E7E3A")
for x, y, r, c in [(30, 92, 2.6, pink), (64, 94, 2.8, pink), (72, 84, 2.4, white), (41, 97, 2.4, white),
                   (54, 74, 2.2, pink), (36, 74, 2.2, white), (68, 70, 2.2, pink)]:
    flower5(p, x, y, r, c, yel)
butterfly(p, 19, 33, 0.85, pink, yel, dark, deg=-14)
pics.append(p)


def owl(p, x, y, s, c, tufts=True, eyes="open", fluffy=False):
    """A round owl sitting with its feet at (x, y), facing us, about 18*s wide and 22*s tall (27*s with its ear
    tufts). c maps body, wing, belly, face and beak (also its feet). eyes is "open", "closed" (asleep) or "wink";
    fluffy gives it a downy, bumpy outline, for an owlet."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot)
    for sx in (-1, 1):
        put(p, E(sx * 3.2, -0.3, 2.7, 1.7), c["beak"], 3.4 * s)
    if tufts:
        for sx in (-1, 1):
            p.add(blob(P([(sx * 2.5, -19), (sx * 7.8, -25.6), (sx * 9, -17.5)]), 3), c["body"])
    if fluffy:
        pts = []
        for k in range(26):
            a = math.radians(k * 360 / 26)
            r = 1.0 if k % 2 == 0 else 0.93
            pts.append((math.cos(a) * 9.2 * r, -11 + math.sin(a) * 11 * r))
        body = blob(P(pts), 3)
    else:
        body = E(0, -11, 9.2, 11)
    p.add(body, c["body"])
    for sx in (-1, 1):
        if fluffy: p.add(E(sx * 7.6, -8.6, 3, 6.2, -sx * 10), c["wing"])
        else: p.add(E(sx * 8, -9.5, 3.4, 7.4, -sx * 12), c["wing"])
    belly = E(0, -6.2, 5.8, 6.2)
    p.add(belly, c["belly"])
    lc = c.get("line")
    if lc and s >= 1:
        for row, (by, n) in enumerate([(-9, 3), (-6, 4), (-3, 3)]):
            for k in range(n):
                bx = (k - (n - 1) / 2) * 2.8
                p.dec(dict(line(flat(P(arc(bx, by - 0.8, 1.2, 1, 20, 160, 6))), 0.3 * s), **{"in": belly}), lc)
    for sx in (-1, 1):
        p.add(circ(X(sx * 3.5), Y(-15), 4.4 * s), c["face"])
    p.add(blob(P([(-1.3, -14.2), (1.3, -14.2), (0, -11)]), 2), c["beak"])
    for sx in (-1, 1):
        ex, ey = X(sx * 3.5), Y(-15.3)
        shut = eyes == "closed" or (eyes == "wink" and sx > 0)
        if shut:
            p.dec(line(flat(arc(ex, ey - 0.6 * s, 2 * s, 1.5 * s, 20, 160, 8)), 0.45 * s), INK)
        else:
            p.dec(circ(ex, ey, 2.9 * s), WHITE)
            p.dec(circ(ex + sx * 0.2 * s, ey + 0.2 * s, 1.95 * s), INK)
            p.dec(circ(ex - 0.6 * s, ey - 0.7 * s, 0.7 * s), WHITE)
            p.dec(circ(ex + 0.6 * s, ey + 0.8 * s, 0.3 * s), WHITE)
        p.dec(ell(X(sx * 6.2), Y(-11.6), 1.3 * s, 0.8 * s), BLUSH)
    if lc and s >= 1.8:
        for sx in (-1, 1):
            for k in (-1, 1):
                p.dec(line([X(sx * 3.2 + k * 0.9), Y(0.4), X(sx * 3.2 + k * 1.2), Y(1.4)], 0.3 * s), lc)


# ---------- Owl Family ----------
p = Pic("owl-family", "Owl Family", 4, 9, 480)
sky = p.pal("#2C3878", "#3B4B92", "#5266AE")
moon = p.pal("#FFF4C2", "#FFE38A")
star = p.pal("#FFD84D")
hills = p.pal("#25305E")
bark = p.pal("#8B5A3C", "#6E4530")
leafc = p.pal("#4FA060", "#7CC46A")
brown = p.pal("#B07A4C", "#80532F")
cream = p.pal("#F6DDB4")
face = p.pal("#FFF0D6")
beak = p.pal("#FF9A3C")
lilac = p.pal("#C7B6E6")
lilac2 = p.pal("#A08CCB")
fluff = p.pal("#F3ECFA")
p.add(rect(0, 0, 100, 100), band=bline(sky, 3, 0, 0, 0, 80, 0.04))
p.add(circ(50, 36, 25), moon)
for x, y, r in [(37, 21, 3.8), (60, 15, 3), (30, 39, 2.6), (71, 24, 2.4)]:
    p.add(circ(x, y, r), moon + 1)
for x, y, R in [(10, 10, 4.6), (18, 31, 3.4), (84, 12, 4.2), (90, 40, 3.6), (14, 52, 3.4), (74, 8, 2.8), (40, 6, 3), (9, 62, 3.6), (6, 30, 2.6)]:
    p.add(rstar(x, y, R, R * 0.5, (x * 7) % 30), star)
for x, y in [(20, 18), (52, 5), (96, 24), (30, 60), (80, 56), (4, 44), (66, 62)]:
    p.dec(sparkle(x, y, 1.3, 0.4), "#FFFFFF")
# trees asleep in the dark below
p.add(blob([(-4, 104), (-4, 80), (20, 78), (50, 80), (80, 77), (104, 78), (104, 104)], 4), hills)
for k, x in enumerate(range(-2, 106, 8)):
    p.add(circ(x, 76 - (k * 3) % 5, 6 + (k * 7) % 4), hills)
for x, y in [(10, 93), (36, 96), (84, 93), (62, 97), (94, 88), (22, 98)]:
    p.dec(circ(x, y, 1.2), "#7A7E3A")
    p.dec(circ(x, y, 0.6), "#FFF27A")
# the branch, with leaves
br, _ = tube([(-4, 86), (20, 83), (50, 80.5), (80, 78), (104, 74)], [8, 7.4, 7, 6.4, 6])
p.add(br, bark)
for x0, x1 in [(6, 16), (40, 52), (84, 94)]:
    p.dec(line([x0, 86 - x0 * 0.1, x1, 86 - x1 * 0.1], 0.5), "#5A3A28")
tw, _ = tube([(88, 77), (94, 68), (98, 60)], [3, 2.2, 1.6])
p.add(tw, bark + 1)
for x, y, s_, deg, c in [(96, 58, 9, -70, leafc), (90, 66, 8, -20, leafc + 1), (100, 66, 8, 40, leafc + 1), (8, 79, 9, -50, leafc),
                         (16, 77, 8, -110, leafc + 1), (4, 88, 8, 30, leafc + 1), (60, 87, 8, 60, leafc), (68, 85, 7, 120, leafc + 1)]:
    p.add(leaf(*at(x, y, 0, deg), s_, deg), c)
# mother owl and her owlets
owl(p, 50, 81, 2.0, dict(body=brown, wing=brown + 1, belly=cream, face=face, beak=beak, line="#9A6B44"))
owl(p, 27, 84, 1.25, dict(body=lilac, wing=lilac2, belly=face, face=fluff, beak=beak, line="#B79A7A"), tufts=False, eyes="closed", fluffy=True)
owl(p, 73, 81, 1.25, dict(body=lilac, wing=lilac2, belly=face, face=fluff, beak=beak, line="#B79A7A"), tufts=False, eyes="open", fluffy=True)
pics.append(p)


def mouse(p, x, y, s, c, d=1, wave=False):
    """A little mouse standing up on its back feet at (x, y), facing right (d=1) or left (d=-1), about 12*s tall.
    c maps fur, light (tummy) and ear (inside its ears), and line to the color of its tail; wave lifts a paw."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    p.dec(line(flat(smooth(P([(-2, -1.2), (-5, -1.4), (-6.6, -3.6), (-5.4, -5.6), (-3.8, -4.6)]), False, 5)), 0.45 * s), c["line"])
    for a in (-1.2, 1.6):
        p.add(E(a, -0.5, 1.7, 0.8), c["fur"])
    p.add(E(0, -3.8, 2.9, 3.6), c["fur"])
    put(p, E(0.6, -3.4, 1.7, 2.5), c["light"], 3.4 * s)
    if wave:
        p.add(bar(X(1.6), Y(-5.6), X(4.4), Y(-8.6), 1.3 * s), c["fur"])
    else:
        p.add(E(2.2, -4.6, 1.5, 0.9, 30), c["fur"])
    for a, b in [(-1.6, -11.4), (2.2, -11.8)]:
        p.add(E(a, b, 2.1, 2.1), c["fur"])
        put(p, E(a, b, 1.3, 1.3), c["ear"], 2.6 * s)
    p.add(E(0.6, -8.6, 2.8, 2.6), c["fur"])
    p.add(E(2.9, -8, 1.8, 1.2, 15), c["fur"])
    p.dec(E(4.6, -7.6, 0.55, 0.45), "#FF7FA8")
    p.dec(E(1.6, -9.2, 0.55, 0.7), INK)
    p.dec(circ(X(1.45), Y(-9.45), 0.2 * s), WHITE)
    p.dec(E(1.0, -7.4, 0.7, 0.45), BLUSH)
    for k in (-1, 1):
        p.dec(line(flat(P([(4.2, -7.6 + k * 0.2), (6.2, -7.6 + k * 0.8)])), 0.15 * s), "#8A7F8E")


def lantern(p, x, y, s, glass, cap, string=None):
    """A little lantern hanging from (x, y) by a string (deco, in string's color), about 7*s tall below it."""
    if string: p.dec(line([x, y, x, y + 1.6 * s], 0.3 * s), string)
    p.add(polyp([(x - 1.2 * s, y + 2.6 * s), (x, y + 1.3 * s), (x + 1.2 * s, y + 2.6 * s)]), cap)
    p.add(blob([(x - 1.9 * s, y + 2.6 * s), (x + 1.9 * s, y + 2.6 * s), (x + 2.2 * s, y + 4.6 * s), (x + 1.9 * s, y + 6.6 * s),
                (x - 1.9 * s, y + 6.6 * s), (x - 2.2 * s, y + 4.6 * s)], 3), glass)
    p.add(rect(x - 1.6 * s, y + 6.2 * s, 3.2 * s, 1.6 * s), cap)
    p.dec(line([x, y + 3.2 * s, x, y + 6 * s], 0.25 * s), "#E0A020")


def ladder(p, x0, y0, x1, y1, w, col, rung=3.6, lw=1.6):
    """A ladder from (x0, y0) up to (x1, y1), w wide, its rungs about rung apart."""
    L = math.hypot(x1 - x0, y1 - y0)
    nx, ny = -(y1 - y0) / L * w / 2, (x1 - x0) / L * w / 2
    for sd in (-1, 1):
        p.add(bar(x0 + sd * nx, y0 + sd * ny, x1 + sd * nx, y1 + sd * ny, lw), col)
    for k in range(1, int(L / rung)):
        t = k * rung / L
        cx, cy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        p.add(bar(cx - nx, cy - ny, cx + nx, cy + ny, lw * 0.9), col)


def shirt(p, x, y, s, col):
    """A little T-shirt hanging from a line at (x, y), about 6*s across."""
    p.add(polyp([(x - 1.6 * s, y), (x - 3.2 * s, y + 0.6 * s), (x - 4 * s, y + 2.6 * s), (x - 2.2 * s, y + 3 * s), (x - 2 * s, y + 6.4 * s),
                 (x + 2 * s, y + 6.4 * s), (x + 2.2 * s, y + 3 * s), (x + 4 * s, y + 2.6 * s), (x + 3.2 * s, y + 0.6 * s), (x + 1.6 * s, y),
                 (x, y + 1 * s)]), col)


def dress(p, x, y, s, col):
    """A little dress hanging from a line at (x, y), about 6*s across at the hem."""
    p.add(blob([(x - 1.4 * s, y), (x - 1.5 * s, y + 2.4 * s), (x - 3.2 * s, y + 6.6 * s), (x, y + 7 * s), (x + 3.2 * s, y + 6.6 * s),
                (x + 1.5 * s, y + 2.4 * s), (x + 1.4 * s, y), (x, y + 0.8 * s)], 2), col)


def sock(p, x, y, s, col):
    """A little sock hanging from a line at (x, y), about 6*s long."""
    p.add(blob([(x - 0.9 * s, y), (x + 0.9 * s, y), (x + 0.9 * s, y + 3.6 * s), (x + 2.8 * s, y + 4.4 * s), (x + 2.6 * s, y + 5.8 * s),
                (x - 0.4 * s, y + 5.4 * s), (x - 1 * s, y + 4.2 * s)], 2), col)


# ---------- The Hollow Tree ----------
p = Pic("hollow-tree", "The Hollow Tree", 5, 8, 600)
sky = p.pal("#A9DCFF", "#C6E9FF", "#E2F5FF")
white = p.pal("#FFFFFF")
hill = p.pal("#C2E9A2")
canopy = p.pal("#4A9A4E", "#62B35A", "#86CC6A")
bark = p.pal("#B8865C", "#9A6B4A", "#7E5236")
dark = p.pal("#5A3A28")
red = p.pal("#E8574A")
glass = p.pal("#FFE58A", "#FFC94A")
wood = p.pal("#E8C089", "#C99560")
grass = p.pal("#A8E07E", "#8FD36B")
path = p.pal("#EFDDB8", "#DCC193")
stone = p.pal("#C3C8CE")
earpink = p.pal("#FFB8CC")
mousec = p.pal("#B9B4C9")
cream = p.pal("#FFF1DC")
sq = p.pal("#E8823A", "#F2A04E")
pink = p.pal("#FF8FB8")
blue = p.pal("#7EC8F0")
purple = p.pal("#B98CF0")
nut = p.pal("#C9A46A")
apple = p.pal("#FF6B5E")
p.add(rect(0, 0, 100, 100), band=bline(sky, 3, 0, 0, 0, 70, 0.04))
for cx, cy, sc in [(14, 54, 0.9), (88, 50, 0.8)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 80), (-4, 70), (16, 66), (36, 70), (60, 67), (84, 64), (104, 68), (104, 80)]), hill)
p.add(blob([(-4, 84), (30, 80), (70, 81), (104, 78), (104, 104), (-4, 104)]), band=bline(grass, 2, 0, 80, 0, 100, 0.05))
# the path to the door
p.add(blob([(43, 89), (57, 89), (64, 96), (70, 104), (30, 104), (36, 96)], 4), band=bline(path, 2, 0, 89, 0, 104))
for x, y, rx in [(44, 96, 2.6), (54, 99, 3), (40, 101, 2.4), (60, 102, 2.6)]:
    p.dec(ell(x, y, rx, rx * 0.45), "#C9AE80")
# the trunk, its roots and branches
trunk = blob([(6, 93), (16, 88), (23, 80), (26, 62), (28, 44), (27, 27), (73, 27), (72, 44), (74, 62), (77, 80), (84, 88), (94, 93),
              (72, 90.5), (50, 91.5), (28, 90.5)], 4)
p.add(trunk, band=bline(bark, 3, 26, 0, 74, 0, 0.06))
for pts, ws, c in [([(31, 38), (20, 34.5), (10, 32), (3, 31)], [7, 5, 3.8, 3.2], bark + 1), ([(69, 36), (80, 31.5), (88, 29.6), (93, 29)], [7, 5, 3.8, 3.2], bark + 2)]:
    br, _ = tube(pts, ws)
    p.add(br, c)
for x0, y0, x1, y1 in [(30, 54, 31, 42), (70, 76, 69, 60), (36, 47, 35, 40), (44, 67, 47, 60), (56, 64, 57, 58), (27, 84, 26.5, 72)]:
    p.dec(curve([(x0, y0), ((x0 + x1) / 2 + 1, (y0 + y1) / 2), (x1, y1)], 0.5), "#6E4A33")
# the leafy crown, with apples
for x, y, r in [(8, 15, 13), (30, 9, 14), (52, 6, 15), (74, 9, 14), (92, 15, 12), (18, 26, 10), (38, 23, 11), (60, 22, 12), (80, 26, 10),
                (2, 28, 8), (99, 29, 8), (50, 28, 8)]:
    p.add(circ(x, y, r), band=bradial(canopy, 3, x - r * 0.3, y - r * 0.35, 0, r * 1.25))
for x, y in [(12, 10), (20, 4), (44, 12), (62, 8), (78, 15), (94, 22), (34, 4), (60, 30)]:
    p.add(circ(x, y, 2), apple)
# the front door, with its frame and steps
p.add(circ(50, 80, 10.4), wood + 1, inside=rect(30, 60, 40, 30))
p.add(circ(50, 80, 8.4), red, inside=rect(30, 60, 40, 30))
for x in (46, 50, 54):
    p.dec(dict(line([x, 70, x, 90], 0.4), **{"in": circ(50, 80, 8.4)}), "#B8403A")
p.add(circ(55, 82, 1.3), glass + 1)
p.dec(heart(50, 75, 3), "#FFB8CC")
p.add(ell(50, 91.2, 13, 2.6), stone)
p.add(ell(50, 89.4, 10, 1.9), stone)
# round windows, lit up, and a balcony
for x, y, r in [(37, 58, 5.4), (59, 43.4, 4.6), (45, 35, 3.8)]:
    p.add(circ(x, y, r + 1.9), wood)
    p.add(circ(x, y, r), band=bradial(glass, 2, x - r * 0.3, y - r * 0.3, 0, r))
    p.dec(line([x - r, y, x + r, y], 0.5), "#8B5A3C")
    p.dec(line([x, y - r, x, y + r], 0.5), "#8B5A3C")
p.add(rect(30.5, 63.8, 13, 2.8), wood + 1)
for x in (33, 37, 41):
    p.add(circ(x, 62.6, 1.7), [pink, purple, pink][(x - 33) // 4])
p.add(rect(53, 47.4, 26, 4.4), wood)
for x in range(56, 78, 3):
    p.dec(line([x, 48.4, x, 51.6], 0.5), "#C99560")
p.add(rect(52, 51.6, 28, 2.4), wood + 1)
p.add(polyp([(54, 54), (58, 54), (55.4, 57.4)]), wood + 1)
p.add(polyp([(73, 54), (77, 54), (75.6, 57.4)]), wood + 1)
# ladders: up to the balcony and from the balcony to the branch
ladder(p, 85, 90, 77.6, 53.5, 5, wood + 1)
ladder(p, 77.4, 47.5, 80.4, 32.4, 4, wood + 1, rung=3.4, lw=1.4)
# the washing line, from the trunk to a pole
p.add(rect(3, 52, 2, 38), wood + 1)
p.add(circ(4, 52, 1.6), wood)
wl = [(4, 54)] + [(4 + 22 * t, 54 + 4 * math.sin(math.pi * t) + 1.6 * t) for t in [k / 10 for k in range(1, 11)]]
p.dec(line(flat(wl), 0.35), "#6B7390")
shirt(p, 9, 56.4, 1.1, pink)
sock(p, 15, 57.6, 0.9, blue)
dress(p, 20, 57.4, 1, purple)
# lanterns on the branches and by the door
for x, y, s_ in [(12, 33.4, 1), (54, 54, 1), (64, 66, 1.05)]:
    lantern(p, x, y, s_, glass + 1, dark, string="#5A3A28")
# the rabbit at the door, the mouse on the balcony and the squirrels in the branches
bunny(p, 33, 90, 0.36, dict(fur=white, fur2=cream, ear=earpink, nose=earpink))
mouse(p, 71.4, 51.6, 0.9, dict(fur=mousec, light=cream, ear=earpink, line="#8A8499"), d=-1, wave=True)
squirrel(p, 22, 34, 0.5, dict(fur=sq, tail=sq + 1, light=cream, nut=nut, cap=bark + 2), d=1)
squirrel(p, 84, 29.8, 0.5, dict(fur=sq, tail=sq + 1, light=cream, nut=nut, cap=bark + 2), d=-1)
# mushrooms and flowers in the grass
toadstool(p, 12, 97, 1, red, cream, white)
toadstool(p, 89, 96, 0.85, red, cream, white)
for x, y, c in [(22, 94, pink), (76, 94, purple), (96, 86, blue), (4, 96, purple), (66, 98, blue)]:
    flower5(p, x, y, 1.5, c, glass)
pics.append(p)


def fox(p, x, y, s, c, d=1):
    """A fox sitting with its paws at (x, y), its head turned to look at us and its tail lying to the left (d=1) or
    right (d=-1); about 34*s tall. c maps fur, light (chest, face, ear and tail tip) and dark (paws, ear tips)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    tail, mid = tube(P([(-3, -3), (-10, -1.6), (-16, -4), (-19, -10), (-18, -15)]), [4 * s, 6.5 * s, 7.4 * s, 7 * s, 5 * s], 5)
    p.add(tail, c["fur"])
    p.add(circ(*mid[-1], 4.6 * s), c["light"], inside=tail)
    for sx in (-1, 1):
        p.add(E(sx * 5, -3.2, 4, 3.4), c["fur"])
    p.add(blob(P([(-6, -1), (-7, -8), (-4.4, -15), (0, -17), (4.4, -15), (7, -8), (6, -1)]), 4), c["fur"])
    p.add(blob(P([(-3, -15), (3, -15), (4, -8.4), (0, -4), (-4, -8.4)]), 4), c["light"])
    for sx in (-1, 1):
        p.add(bar(X(sx * 2.4), Y(-9), X(sx * 2.6), Y(-1.4), 2.6 * s), c["fur"])
        p.add(E(sx * 2.8, -0.9, 2, 1.25), c["dark"])
    hx, hy = 0, -22
    head = E(hx, hy, 7.6, 6.4)
    for sx in (-1, 1):
        tx, ty = hx + sx * 7.6, hy - 11
        ear = polyp(P([(hx + sx * 1.2, hy - 5.4), (tx, ty), (hx + sx * 7.2, hy - 1.6)]))
        p.add(ear, c["fur"])
        if 2.2 * s >= 1100 / p.d["res"]: p.add(circ(X(tx), Y(ty), 3.4 * s), c["dark"], inside=ear)
        else: p.dec(dict(circ(X(tx), Y(ty), 3.4 * s), **{"in": ear}), p.colors[c["dark"] - 1])
        put(p, polyp(P([(hx + sx * 3, hy - 4.6), (tx - sx * 1.4, ty + 4.6), (hx + sx * 6, hy - 2.6)])), c["light"], 2.4 * s)
    p.add(head, c["fur"])
    p.add(blob(P([(hx - 7.8, hy + 0.6), (hx - 3.6, hy - 0.9), (hx, hy + 1.5), (hx + 3.6, hy - 0.9), (hx + 7.8, hy + 0.6), (hx + 5.6, hy + 4.4),
                  (hx, hy + 6.6), (hx - 5.6, hy + 4.4)]), 4), c["light"], inside=head)
    p.dec(E(hx, hy + 2.4, 1.4, 1.0), INK)
    p.dec(E(hx - 0.4, hy + 2.1, 0.45, 0.28), WHITE)
    for sx in (-1, 1):
        p.dec(E(hx + sx * 3.4, hy - 1.6, 1.05, 1.35), INK)
        p.dec(circ(X(hx + sx * 3.4 - 0.3), Y(hy - 2.1), 0.4 * s), WHITE)
        p.dec(E(hx + sx * 5.4, hy + 2.4, 1.1, 0.7), BLUSH)
        p.dec(line(flat(P(arc(hx + sx * 0.8, hy + 3.9, 0.8, 0.6, 0, 180, 6))), 0.3 * s), INK)
    p.dec(line(flat(P([(hx, hy + 3.4), (hx, hy + 3.9)])), 0.3 * s), INK)


def badger(p, x, y, s, c, d=1, carry=None):
    """A badger on all fours with its feet on y, facing right (d=1) or left (d=-1), about 30*s long. c maps fur, dark
    (legs and the stripes on its face) and white (its face); carry(X, Y) draws something held in its mouth."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    for a in (-7.4, 4.6):
        p.add(E(a, -2.2, 2.2, 2.8), c["dark"])
    p.add(polyp(P([(-11, -7), (-15, -5.6), (-11.4, -4.4)])), c["fur"])
    p.add(blob(P([(-12, -4), (-12, -8), (-6, -11.4), (2, -12), (8, -10.4), (11, -7), (9.6, -3.4), (0, -2.6), (-8, -2.8)]), 5), c["fur"])
    for a in (-4.6, 7.6):
        p.add(E(a, -1.8, 2.3, 2.6), c["dark"])
    hx, hy = 13, -6.6
    head = blob(P([(hx - 6, hy - 3.4), (hx - 2, hy - 4.6), (hx + 3, hy - 3.4), (hx + 7.4, hy + 0.4), (hx + 7.6, hy + 1.6), (hx + 3, hy + 3.2),
                   (hx - 3, hy + 3.4), (hx - 6.4, hy + 1)]), 4)
    p.add(head, c["white"])
    p.add(blob(P([(hx - 7, hy - 1.4), (hx - 2, hy - 2.4), (hx + 4, hy - 0.8), (hx + 6.4, hy + 0.6), (hx + 4, hy + 1.2), (hx - 2, hy + 0.6), (hx - 7, hy + 1)]), 3),
          c["dark"], inside=head)
    p.add(E(hx - 5.8, hy - 3.8, 1.6, 1.4), c["dark"])
    p.dec(E(hx + 7.4, hy + 1, 0.9, 0.75), INK)
    p.dec(E(hx + 0.6, hy - 0.8, 0.65, 0.65), WHITE)
    p.dec(E(hx + 0.6, hy - 0.8, 0.4, 0.45), INK)
    p.dec(E(hx + 2, hy + 2, 1.1, 0.6), BLUSH)
    p.dec(line(flat(P(arc(hx + 5.2, hy + 1.6, 1.3, 0.8, 30, 150, 6))), 0.28 * s), INK)
    if carry: carry(X, Y)


def bird(p, x, y, s, body, breast, d=1, fly=False, wing=None, berry=None):
    """A round little bird centred on (x, y), facing right (d=1) or left (d=-1), about 10*s long; breast colors its
    front (a robin's red, say) and fly spreads its wings, in the wing paint if given; berry puts a berry of that
    color (deco) in its beak."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    w = wing or body
    if fly:
        p.add(blob(P([(-1.4, -1.6), (-4.6, -6.6), (-1.6, -8.2), (1.6, -2)]), 3), w)
    p.add(polyp(P([(-2.6, -0.8), (-6.8, -2.6), (-6.2, 0.6)])), w)
    bd = E(0, 0, 3.8, 3.1)
    p.add(bd, body)
    if 3 * s >= 1100 / p.d["res"]: p.add(E(2.6, 0.8, 2.2, 2.4), breast, inside=bd)
    else: p.dec(dict(E(2.6, 0.8, 2.2, 2.4), **{"in": bd}), p.colors[breast - 1])
    p.add(circ(X(2.6), Y(-2.4), 2.3 * s), body)
    if fly:
        p.add(blob(P([(-0.4, -0.4), (-2, -6.4), (1.2, -7.4), (2.4, -1)]), 3), w)
    else:
        p.add(E(-1, -0.2, 2.4, 1.5, 15), w)
    p.dec(polyp(P([(4.6, -2.8), (6.4, -2.2), (4.6, -1.6)])), "#F0A030")
    if berry:
        p.dec(circ(X(6.6), Y(-1.6), 1.1 * s), berry)
        p.dec(circ(X(6.3), Y(-1.9), 0.35 * s), WHITE)
    p.dec(circ(X(3.2), Y(-2.9), 0.55 * s), INK)
    p.dec(circ(X(3.05), Y(-3.1), 0.2 * s), WHITE)


def basket(p, x, y, w, h, c, rim, handle=True, fill=None):
    """A round wicker basket standing on (x, y), w wide and h tall without its handle; fill(top) draws what is in it
    before its front goes on."""
    if handle:
        p.add({"ring": [x, y - h, w * 0.42, max(1.2, w * 0.09)]}, rim, inside=rect(x - w, y - h - w, 2 * w, w))
    if fill: fill(y - h)
    body = blob([(x - w / 2, y - h), (x + w / 2, y - h), (x + w * 0.42, y - h * 0.3), (x + w * 0.3, y), (x - w * 0.3, y), (x - w * 0.42, y - h * 0.3)], 3)
    p.add(body, c)
    for k in range(1, 3):
        yy = y - h + h * k / 3
        p.dec(dict(line([x - w, yy, x + w, yy], max(0.3, h * 0.05)), **{"in": body}), "#9A6B3A")
    for k in range(-2, 3):
        p.dec(dict(line([x + k * w * 0.16, y - h, x + k * w * 0.12, y], max(0.3, h * 0.05)), **{"in": body}), "#9A6B3A")
    p.add(ell(x, y - h, w * 0.54, max(1.2, h * 0.16)), rim)


def autumn_tree(p, x, base, cy, R, trunk, leaves, bark_line=None, clumps=None, seed=1):
    """A round autumn tree: a trunk standing on (x, base) up into a bumpy, leafy crown about 2*R across, centred on
    (x, cy), shaded from leaves (the middle) to leaves + 1 (the edge); clumps is a line color for leaf clumps, and
    bark_line is (color, y0, y1): a line up the trunk from y0 to y1."""
    tw = max(3, R * 0.32)
    p.add(polyp([(x - tw * 0.9, base), (x - tw / 2, base - 3), (x - tw / 2.4, cy), (x + tw / 2.4, cy), (x + tw / 2, base - 3), (x + tw * 0.9, base)]), trunk)
    if bark_line:
        col, y0, y1 = bark_line
        p.dec(curve([(x - tw * 0.1, y0), (x + tw * 0.06, (y0 + y1) / 2), (x - tw * 0.1, y1)], max(0.3, tw * 0.08)), col)
    rnd = random.Random(seed)
    n = 18
    pts = [at(x, cy, R * (1 if k % 2 == 0 else 0.88) * rnd.uniform(0.96, 1.04), k * 360 / n + 8) for k in range(n)]
    crown = blob(pts, 4)
    p.add(crown, band=bradial(leaves, 2, x - R * 0.25, cy - R * 0.3, R * 0.45, R * 1.25))
    if clumps:
        for a, r in [(200, 0.5), (320, 0.45), (80, 0.4)]:
            cx_, cy_ = at(x, cy, R * r, a)
            p.dec(dict(line(flat(arc(cx_, cy_, R * 0.3, R * 0.26, 160, 320, 8)), max(0.3, R * 0.025)), **{"in": crown}), clumps)


# ---------- Autumn in the Forest ----------
p = Pic("autumn-forest", "Autumn in the Forest", 6, 6, 800)
sky = p.pal("#B9DFF2", "#D6EDF2", "#F6EBD0")
sun = p.pal("#FFE9A6")
white = p.pal("#FFFFFF")
far = p.pal("#E9C48A", "#DDA77A")
ground = p.pal("#D8CF82", "#C9BE6A", "#B8AA58")
water = p.pal("#BFE8F7", "#8FD3EF", "#63B9E4")
stone = p.pal("#C9C6C0", "#A9A49C")
wood = p.pal("#D6A066", "#A8734A")
trunk = p.pal("#8B5A3C", "#6E4530")
red = p.pal("#E8453C", "#C93A2F")
orange = p.pal("#FF9A3C", "#F07A26")
gold = p.pal("#FFD04A", "#F2B22A")
cream = p.pal("#FFF2DE")
dark = p.pal("#3E3A46")
grey = p.pal("#A3A8B3")
brown = p.pal("#B98C66")
pink = p.pal("#FFB3C6")
green = p.pal("#7DB54A")
rust = p.pal("#D9692E")
blue = p.pal("#6FB8F0")
berry = p.pal("#8E5BC8")
p.add(rect(0, 0, 100, 60), band=bline(sky, 3, 0, 2, 0, 50, 0.03))
p.add(circ(45, 10, 6), sun)
for cx, cy, sc in [(66, 9, 0.7), (34, 20, 0.62)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
# the far wood and the ground
for k, (y0, step, r0) in enumerate([(44, 7, 6), (49, 6, 5)]):
    for j, x in enumerate(range(-4 + k * 3, 108, step)):
        p.add(circ(x, y0 - (j * 3) % 4 * 0.8, r0 + (j * 5) % 3 * 0.8), far + 1 - k)
p.add(blob([(-4, 54), (20, 50.5), (50, 52), (80, 50), (104, 52), (104, 104), (-4, 104)], 4), band=bline(ground, 3, 0, 52, 0, 100, 0.05))
# trees at the back, then the big ones at the sides
autumn_tree(p, 37, 56, 34, 9.5, trunk + 1, orange, clumps="#D9661E", seed=3)
autumn_tree(p, 60, 55, 33, 9.5, trunk + 1, gold, clumps="#D99A1E", seed=4)
autumn_tree(p, 13, 70, 21, 19, trunk, red, bark_line=("#5A3A28", 53, 40), clumps="#A82E26", seed=1)
br, _ = tube([(88, 52), (81, 49.6), (73, 48.8)], [3.6, 2.8, 2.2])
p.add(br, trunk)
autumn_tree(p, 88, 68, 17.5, 18.4, trunk, orange, clumps="#D9661E", seed=2)
p.dec(curve([(89.4, 47), (89.8, 41), (89.2, 34)], 0.4), "#5A3A28")
# the stream, its stones, and the bridge over it
riv, mid = tube([(52, 50), (56, 55), (50, 62), (44.5, 70), (41, 80), (37, 91), (35, 104)], [1.5, 4, 8, 12, 16, 20, 24], 8)
p.add(riv, band=bline(water, 3, 0, 52, 0, 100, 0.05))
for k in range(10, len(mid) - 2, 5):
    x, y = mid[k]
    w = 0.8 + (y - 50) * 0.06
    p.dec(curve([(x - w * 1.6, y), (x - w * 0.8, y - 0.5), (x, y)], 0.35), "#FFFFFF")
    p.dec(curve([(x + w * 0.6, y + 1.6), (x + w * 1.4, y + 1.1), (x + w * 2.2, y + 1.6)], 0.35), "#FFFFFF")
for x, y, rx, ry in [(26, 95, 3.4, 2), (49, 97, 3.6, 2.2), (32, 82, 2.8, 1.7), (51, 85, 3, 1.8)]:
    p.add(ell(x, y, rx, ry), stone + 1)
    p.add(ell(x - rx * 0.15, y - ry * 0.3, rx * 0.75, ry * 0.6), stone)
deck = [(25, 74.4), (34.5, 68.4), (44, 66), (53.5, 67.6), (63, 72.8)]
rail = [(26, 67.6), (34.5, 61.6), (44, 59.2), (53.5, 60.8), (62, 66)]
posts = [(25.5, 74), (30, 71), (35, 68.4), (40, 66.8), (44, 66.2), (48, 66.4), (53, 67.6), (58, 70), (62.6, 72.6)]
rl, rmid = tube(rail, [1.6] * 5, 8)
for x, y in posts:
    ty = min(rmid, key=lambda q: abs(q[0] - x))[1]
    p.add(bar(x, y, x, ty, 1.6), wood + 1)
p.add(rl, wood + 1)
dk, dmid = tube(deck, [4.2] * 5, 8)
p.add(dk, wood)
for k in range(2, len(dmid) - 1, 3):
    (ax, ay), (bx, by) = dmid[k - 1], dmid[k + 1]
    a = math.degrees(math.atan2(by - ay, bx - ax)) + 90
    x, y = dmid[k]
    if x < 57: p.dec(dict(line([*at(x, y, 2.4, a), *at(x, y, 2.4, a + 180)], 0.3), **{"in": dk}), "#9A6B3A")
# the hedgehog crossing the bridge with an apple, and a robin on the rail
hedgehog(p, 37, 66, 0.38, dict(spines=trunk, face=cream, foot=trunk + 1, line="#5A3A28"), apple=(red, green))
bird(p, 55.4, 58.6, 0.62, brown, orange + 1, d=-1, berry="#8E5BC8")
# the squirrels: one on a branch with an acorn, one gathering acorns under the tree
squirrel(p, 80.6, 48.9, 0.4, dict(fur=rust, tail=orange + 1, light=cream, nut=wood, cap=trunk), d=1)
squirrel(p, 80, 71, 0.46, dict(fur=rust, tail=gold + 1, light=cream, nut=wood, cap=trunk), d=-1)
for x, y, deg in [(70.8, 71.4, 20), (67, 70.2, -15)]:
    acorn(p, x, y, 0.6, wood, trunk, deg)
# the badger by the stream with a mushroom
def mush(X, Y):
    toadstool(p, X(22.8), Y(-2.2), 0.5, red, cream, white)
badger(p, 16, 77.6, 0.6, dict(fur=grey, dark=dark, white=white), d=1, carry=mush)
# the rabbits: one with a carrot, one sitting by the clover
def held(X, Y, P, E):
    carrot(p, X(-6), Y(-23), X(6), Y(-8), 4.4, orange + 1, green)
bunny(p, 11, 99, 0.34, dict(fur=brown, fur2=cream, ear=pink, nose=pink), tilt=(-14, 10), hold=held)
bunny(p, 62, 84, 0.44, dict(fur=white, fur2=cream, ear=pink, nose=pink), d=-1, pose="side")
for x, y in [(53.4, 84.4), (56, 86)]:
    for k in range(3):
        p.add(circ(*at(x, y, 0.9, -90 + k * 120), 0.85), green)
# the fox and its basket of apples
fox(p, 74, 97, 0.6, dict(fur=orange, light=cream, dark=dark), d=1)
def apples(top):
    for x, y in [(85.2, top - 1), (89.6, top - 2), (94, top - 1)]:
        p.add(circ(x, y, 2.4), red)
basket(p, 89.6, 98, 13, 7.6, wood, wood + 1, handle=False, fill=apples)
# a blackberry bush, mushrooms and the birds
for x, y, r in [(3, 64, 5.2), (9, 61, 5.4), (16, 65, 4.4)]:
    p.add(circ(x, y, r), green)
for x, y in [(3, 61), (7, 65.4), (10, 59), (15, 63), (2, 67)]:
    p.add(circ(x, y, 1.4), berry)
for x, y, s_ in [(26, 64, 0.62), (30.4, 65, 0.48), (94, 82, 0.66), (98.4, 84, 0.5), (56, 96, 0.62), (21, 98, 0.66), (64, 60, 0.5)]:
    toadstool(p, x, y, s_, red, cream, white)
bird(p, 51, 24, 0.68, blue, cream, d=1, fly=True, berry="#C93A2F")
bird(p, 22, 49.6, 0.55, brown, orange + 1, d=-1, fly=True)
# falling leaves, and leaves on the ground
for x, y, s_, deg, c in [(28, 9, 4.4, 30, red), (44, 42, 4, -40, gold), (72, 40, 4.2, 60, orange + 1), (74, 22, 4, -20, gold), (40, 4, 3.6, 70, orange),
                          (60, 20, 3.8, 10, red), (73, 58, 4, -60, red), (26, 44, 3.8, 40, gold), (54, 44, 3.6, -70, red), (98, 42, 3.6, 30, red)]:
    p.add(leaf(x, y, s_, deg), c)
for x, y, s_, deg, c in [(22, 88, 4.2, 20, red), (4, 86, 4, -30, gold), (66, 47, 3.8, 50, gold), (70, 64, 4.2, -40, red), (60, 91, 3.8, 70, gold),
                          (4, 76, 4, -50, gold), (24, 56, 3.6, 30, orange), (96, 74, 3.8, -10, gold), (66, 99, 4, 30, red), (52, 76, 3.6, 40, orange),
                          (8, 52.6, 3.6, -20, orange), (96, 58, 3.6, 40, red), (30, 76, 3.6, -60, red), (86, 88, 3.8, 50, red)]:
    p.add(leaf(x, y, s_, deg), c)
pics.append(p)
