"""Under the Sea shelf: a happy whale, a sea turtle, an octopus, leaping dolphins, a seahorse garden and a big
scene of ocean friends."""
import math
from shapes import *
from royal import INK, smile, little_fish, scallop

pics = []


def mk(cx, cy, s, d=1, deg=0):
    """Maps a figure's own points (facing right, centred on 0, 0) to the sheet: scaled by s, mirrored when d=-1,
    then turned by deg."""
    c, sn = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    def P(pts):
        out = []
        for a, b in pts:
            x, y = d * a * s, b * s
            out.append((cx + x * c - y * sn, cy + x * sn + y * c))
        return out
    return P


def whale(p, cx, cy, s, d, c, deg=0):
    """A round, smiling whale centred on (cx, cy), about 90*s long with its tail up, facing right (d=1) or left.
    c maps body and belly, and optionally flipper, cheek and line (a deco color for the belly grooves)."""
    P = mk(cx, cy, s, d, deg)
    P1 = lambda a, b: P([(a, b)])[0]
    p.add(curve(P([(-30, -2), (-38, -10), (-42, -20)]), 9 * s), c["body"])
    p.add(blob(P([(-42, -19), (-50, -24), (-56, -33), (-46, -31), (-42, -27), (-37, -34), (-28, -35), (-34, -25)]), 4), c["body"])
    body = blob(P([(34, 2), (31, -14), (18, -24), (0, -25), (-16, -20), (-28, -10), (-34, 0), (-28, 8), (-12, 15),
                   (10, 18), (28, 13)]), 5)
    p.add(body, c["body"])
    p.add(ell(*P1(8, 15), 27 * s, 9 * s, deg), c["belly"], inside=body)
    if c.get("line"):
        for b in (11, 14.5):
            p.dec(dict(line(flat(P([(-12, b + 1), (6, b + 2.5), (26, b - 2)])), 0.5 * s), **{"in": body}), c["line"])
    fl = blob(P([(4, 7), (-6, 17), (-11, 17.5), (-5, 8)]), 3)
    if c.get("flipper"): p.add(fl, c["flipper"])
    if c.get("cheek"): p.add(circ(*P1(23, 3), 3.2 * s), c["cheek"])
    ex, ey = P1(19, -7)
    p.dec(ell(ex, ey, 2.2 * s, 2.8 * s), INK)
    p.dec(circ(ex - 0.7 * s, ey - 1.1 * s, 0.9 * s), "#FFFFFF")
    p.dec(line(flat(P([(15, 2), (20, 5.5), (27, 5), (31, 2)])), 0.8 * s), INK)
    return body


def turtle(p, cx, cy, s, d, c, deg=0):
    """A sea turtle swimming, seen from above, centred on its shell at (cx, cy), about 60*s long, facing right
    (d=1) or left. c maps skin, shell and plate, and optionally cheek."""
    P = mk(cx, cy, s, d, deg)
    P1 = lambda a, b: P([(a, b)])[0]
    for sy in (-1, 1):
        p.add(blob(P([(-14, sy * 8), (-24, sy * 15), (-29, sy * 13), (-20, sy * 5)]), 3), c["skin"])
        p.add(blob(P([(6, sy * 10), (14, sy * 22), (26, sy * 31), (29, sy * 27), (21, sy * 15), (14, sy * 8)]), 4), c["skin"])
    p.add(polyp(P([(-18, -3.5), (-29, 0), (-18, 3.5)])), c["skin"])
    p.add(ell(*P1(21, 0), 7 * s, 5.5 * s, deg), c["skin"])
    p.add(circ(*P1(29, -1), 8.5 * s), c["skin"])
    shell = ell(*P1(0, 0), 22 * s, 16.5 * s, deg)
    p.add(shell, c["shell"])
    hexp = [(6.5 * math.cos(math.radians(a)), 5 * math.sin(math.radians(a))) for a in range(0, 360, 60)]
    p.add(polyp(P(hexp)), c["plate"])
    for k in range(6):
        a0, a1 = k * 60 + 4, k * 60 + 56
        inner = [(9 * math.cos(math.radians(a)), 7 * math.sin(math.radians(a))) for a in (a0, a1)]
        outer = [(18.5 * math.cos(math.radians(a1 - (a1 - a0) * j / 4)), 13.5 * math.sin(math.radians(a1 - (a1 - a0) * j / 4)))
                 for j in range(5)]
        p.add(polyp(P(inner + outer)), c["plate"])
    if c.get("cheek"): p.add(circ(*P1(32.5, 3), 2.2 * s), c["cheek"])
    ex, ey = P1(31, -4)
    p.dec(ell(ex, ey, 1.7 * s, 2.1 * s), INK)
    p.dec(circ(ex - 0.5 * s, ey - 0.8 * s, 0.65 * s), "#FFFFFF")
    p.dec(line(flat(P([(28, 2.5), (31, 4.5), (35, 3.6)])), 0.6 * s), INK)


OCTO_ARMS = [
    [(-12, -4), (-20, 4), (-30, 8), (-36, 4), (-35, -2), (-31, -1)],
    [(-7, 0), (-12, 10), (-20, 18), (-28, 20), (-30, 15), (-26, 14)],
    [(-2, 2), (-4, 12), (-8, 22), (-14, 26), (-17, 22), (-14, 20)],
]

def octopus(p, cx, cy, s, c, suckers=None):
    """A smiling octopus centred on (cx, cy): its head above, six curly arms spreading below, about 76*s wide.
    c maps body and spot; suckers is a deco color for the dots along the arms."""
    P = mk(cx, cy, s)
    P1 = lambda a, b: P([(a, b)])[0]
    for arm in OCTO_ARMS:
        for sx in (-1, 1):
            pts = [(sx * a, b) for a, b in arm]
            shp, mid = tube(P(pts), [w * s for w in (7, 6, 4.8, 3.6, 2.8, 2.4)])
            p.add(shp, c["body"])
            if suckers:
                for k in range(8, len(mid) - 8, 6):
                    p.dec(circ(mid[k][0], mid[k][1], 0.75 * s), suckers)
    p.add(ell(*P1(0, -14), 16 * s, 15 * s), c["body"])
    for a, b, r in [(-8, -23, 2.6), (4, -26.5, 1.9), (9.5, -20, 2.2)]:
        p.add(circ(*P1(a, b), r * s), c["spot"])
    for sx in (-1, 1):
        x, y = P1(sx * 6, -10)
        p.dec(ell(x, y, 3.6 * s, 4.2 * s), "#FFFFFF")
        p.dec(ell(x + 0.4 * s, y + 0.6 * s, 2.3 * s, 2.9 * s), INK)
        p.dec(circ(x - 0.3 * s, y - 0.6 * s, 0.9 * s), "#FFFFFF")
        p.dec(circ(*P1(sx * 11, -3.5), 2.3 * s), "#FF7FA8")
    x, y = P1(0, -3)
    smile(p, x, y, 3 * s, INK, 0.8 * s)


def jellyfish(p, cx, cy, s, c):
    """A jellyfish whose round top sits on (cx, cy), about 26*s wide and 34*s tall with its tentacles.
    c maps dome, rim and tent."""
    P = mk(cx, cy, s)
    P1 = lambda a, b: P([(a, b)])[0]
    for k, x0 in enumerate((-8, -4, 4, 8)):
        w = 1.6 if k % 2 else -1.6
        p.add(curve(P([(x0, 0), (x0 + w, 7), (x0 - w, 14), (x0 + w, 21)]), 1.7 * s), c["tent"])
    for x0 in (-1.6, 1.6):
        shp, _ = tube(P([(x0, 0), (x0 * 2, 7), (x0, 13), (x0 * 2.2, 19)]), [w * s for w in (3.8, 3.2, 2.8, 2.2)])
        p.add(shp, c["rim"])
    p.add(ell(*P1(0, 0), 13 * s, 12 * s), c["dome"], inside=polyp(P([(-14, -13), (14, -13), (14, 0.5), (-14, 0.5)])))
    for k in range(6):
        p.add(circ(*P1(-10.5 + k * 4.2, 0.6), 2.3 * s), c["rim"])
    p.add(ell(*P1(-6, -6.5), 2.6 * s, 1.6 * s, -30), c["rim"])
    for sx in (-1, 1):
        x, y = P1(sx * 3.6, -4)
        p.dec(ell(x, y, 1.1 * s, 1.5 * s), INK)
        p.dec(circ(x - 0.35 * s, y - 0.5 * s, 0.4 * s), "#FFFFFF")
        p.dec(circ(*P1(sx * 6.4, -1.8), 1.2 * s), "#FF7FA8")
    x, y = P1(0, -2.2)
    smile(p, x, y, 1.6 * s, INK, 0.5 * s)


def ray(p, cx, cy, s, c):
    """A ray gliding towards us, wings spread, centred on (cx, cy), about 54*s wide. c maps body and spot."""
    P = mk(cx, cy, s)
    P1 = lambda a, b: P([(a, b)])[0]
    p.add(curve(P([(0, 10), (2, 18), (-2, 26), (2, 32)]), 1.8 * s), c["body"])
    p.add(blob(P([(0, -7), (6, -9), (12, -6), (27, 3), (13, 8), (0, 12), (-13, 8), (-27, 3), (-12, -6), (-6, -9)]), 4), c["body"])
    for sx in (-1, 1):
        p.add(ell(*P1(sx * 4, -9), 2.2 * s, 3.4 * s, sx * 20), c["body"])
        p.add(circ(*P1(sx * 14, 2.5), 2.2 * s), c["spot"])
        p.add(circ(*P1(sx * 8, 6.5), 1.6 * s), c["spot"])
        x, y = P1(sx * 5, -3)
        p.dec(ell(x, y, 1.4 * s, 1.8 * s), INK)
        p.dec(circ(x - 0.4 * s, y - 0.6 * s, 0.5 * s), "#FFFFFF")
    x, y = P1(0, 1)
    smile(p, x, y, 2.4 * s, INK, 0.6 * s)


def crab(p, cx, cy, s, c):
    """A little crab standing on (cx, cy + 9*s), claws up, about 44*s wide. c maps body and claw."""
    P = mk(cx, cy, s)
    P1 = lambda a, b: P([(a, b)])[0]
    for sx in (-1, 1):
        for k in range(3):
            p.add(curve(P([(sx * 7, 1 + k * 2), (sx * 13, -1 + k * 3), (sx * 17, 4 + k * 3.2)]), 2.2 * s), c["body"])
        p.add(curve(P([(sx * 7, -3), (sx * 12, -7), (sx * 14, -11)]), 2.6 * s), c["body"])
        p.add(ell(*P1(sx * 15.5, -16), 4.6 * s, 2.6 * s, sx * 35), c["claw"])
        p.add(ell(*P1(sx * 18, -12.5), 4.2 * s, 2.3 * s, -sx * 15), c["claw"])
        p.add(curve(P([(sx * 3, -5), (sx * 4, -9)]), 1.6 * s), c["body"])
        p.add(circ(*P1(sx * 4.2, -11), 2.6 * s), c["eye"])
        x, y = P1(sx * 4.4, -11)
        p.dec(circ(x, y + 0.3 * s, 1.3 * s), INK)
        p.dec(circ(x - 0.4 * s, y - 0.2 * s, 0.45 * s), "#FFFFFF")
    p.add(ell(*P1(0, 0), 11 * s, 7.5 * s), c["body"])
    for sx in (-1, 1):
        p.dec(circ(*P1(sx * 6, 1), 1.5 * s), "#FF9A8A")
    x, y = P1(0, 0.6)
    smile(p, x, y, 2.4 * s, INK, 0.6 * s)


def seahorse(p, cx, cy, s, d, c):
    """A seahorse centred on (cx, cy), about 40*s tall with its curled tail, facing right (d=1) or left.
    c maps body, belly and fin."""
    P = mk(cx, cy, s, d)
    P1 = lambda a, b: P([(a, b)])[0]
    p.add(blob(P([(-1.5, -5), (-7, -3.5), (-7.8, 1.5), (-5.2, 4.2), (-1.5, 3)]), 3), c["fin"])
    shp, mid = tube(P([(1, -9), (3, -3), (3.5, 3), (1, 9), (-2, 13), (-2.5, 17), (0, 19.5), (2.8, 18), (2.5, 15), (0.5, 15.3)]),
                    [w * s for w in (6, 9, 8.5, 6, 4.2, 3.4, 2.8, 2.5, 2.3)])
    p.add(shp, c["body"])
    bel, _ = tube(P([(3.8, -6), (5.6, -1), (5.6, 4), (3.2, 8.5)]), [w * s for w in (2.4, 3.2, 3, 2)])
    p.add(bel, c["belly"])
    p.add(ell(*P1(2, -13), 5.2 * s, 4.4 * s, -10 * d), c["body"])
    sn, _ = tube(P([(5, -13.8), (9, -12.6), (12.2, -12)]), [w * s for w in (3.4, 2.4, 3)])
    p.add(sn, c["body"])
    p.add(polyp(P([(-1.2, -16.4), (0.6, -21), (3, -16.8)])), c["fin"])
    x, y = P1(3, -14)
    p.dec(circ(x, y, 1.3 * s), INK)
    p.dec(circ(x - 0.4 * s * d, y - 0.5 * s, 0.45 * s), "#FFFFFF")
    p.dec(circ(*P1(5.2, -10.8), 1.1 * s), "#FF8FB2")
    for k in (14, 20, 26, 32):
        if k < len(mid):
            (x0, y0), (x1, y1) = mid[k - 1], mid[k + 1]
            nx, ny = -(y1 - y0), x1 - x0
            n = math.hypot(nx, ny) or 1
            w = 1.8 * s
            p.dec(line([mid[k][0] - nx / n * w, mid[k][1] - ny / n * w, mid[k][0] - nx / n * w * 2.2, mid[k][1] - ny / n * w * 2.2], 0.45 * s), c.get("line", INK))


def dolphin(p, cx, cy, s, d, deg, c):
    """A dolphin leaping, centred on (cx, cy), about 70*s long, facing right (d=1) or left, its nose turned up by
    deg. c maps body and belly."""
    P = mk(cx, cy, s, d, -deg * d)
    arch = lambda pts: [(a, b + 0.006 * a * a) for a, b in pts]
    p.add(blob(P(arch([(2, -8.5), (-4, -17.5), (-9, -17), (-9.5, -7.5)])), 3), c["body"])
    p.add(blob(P(arch([(-29, 1), (-37, -7), (-40, -5), (-35.5, 1.5), (-40, 8), (-37, 10)])), 3), c["body"])
    body = blob(P(arch([(31, 2.2), (25, 0.5), (19, -5.5), (8, -9), (-6, -8), (-18, -4.5), (-27, -0.5), (-31, 1.5),
                        (-27, 3.5), (-16, 5.5), (-2, 8), (10, 8), (20, 5), (26, 3.6)])), 5)
    p.add(body, c["body"])
    p.add(blob(P(arch([(25, 3.2), (12, 7.2), (-4, 7.4), (-19, 4.4), (-6, 3.6), (12, 2.8)])), 4), c["belly"], inside=body)
    p.add(blob(P(arch([(8, 6), (2, 13.5), (-1.5, 13), (2.5, 6)])), 3), c["body"])
    (ex, ey), = P(arch([(17, -2)]))
    p.dec(circ(ex, ey, 1.4 * s), INK)
    p.dec(circ(ex - 0.4 * s, ey - 0.5 * s, 0.5 * s), "#FFFFFF")
    p.dec(line(flat(P(arch([(19.5, 2.4), (24, 3.2), (28.5, 2.6)]))), 0.6 * s), INK)
    (hx, hy), = P(arch([(20, 1.5)]))
    p.dec(circ(hx, hy, 1.3 * s), "#FF9AB5")


def kelp(p, x, y0, y1, w, stem, leaf, phase=0, leaves=True):
    """A kelp frond rising from (x, y0) to y1 in gentle waves, with leaves along it."""
    n = 6
    pts = [(x + 2.2 * math.sin(phase + k * 1.3), y0 + (y1 - y0) * k / n) for k in range(n + 1)]
    shp, mid = tube(pts, [w, w * 0.9, w * 0.7])
    p.add(shp, stem)
    if leaves:
        for k in range(1, n):
            ax, ay = pts[k]
            sx = 1 if (k + int(phase * 3)) % 2 else -1
            p.add(blob([(ax, ay), (ax + sx * w * 2.2, ay - w * 1.2), (ax + sx * w * 3.4, ay - w * 3.2), (ax + sx * w * 1.2, ay - w * 2.4)], 4), leaf)


def branch_coral(p, x, y, s, col, tips=True):
    """A branching coral growing up from (x, y), about 24*s tall."""
    stems = [[(0, 0), (0.5, -8), (-0.5, -14)], [(0, -6), (-5, -11), (-7, -18)], [(0, -7), (5, -12), (6.5, -19)],
             [(-0.5, -13), (-2.5, -18), (-2, -23)], [(5, -11), (9, -14), (11, -18)], [(-5, -11), (-9.5, -13), (-11, -16)]]
    for st in stems:
        p.add(curve([(x + a * s, y + b * s) for a, b in st], 3 * s), col)
        if tips:
            a, b = st[-1]
            p.add(circ(x + a * s, y + b * s, 1.9 * s), col)


def fan_coral(p, x, y, s, col, vein):
    """A fan coral standing on (x, y), about 30*s wide."""
    fan = blob([(x, y), (x - 13 * s, y - 8 * s), (x - 15 * s, y - 18 * s), (x - 8 * s, y - 25 * s), (x, y - 27 * s),
                (x + 8 * s, y - 25 * s), (x + 15 * s, y - 18 * s), (x + 13 * s, y - 8 * s)], 4)
    p.add(fan, col)
    p.add(curve([(x, y + 1 * s), (x, y - 3 * s)], 2.4 * s), col)
    for a in range(-70, 71, 20):
        p.dec(dict(line([x, y - 1 * s, x + 26 * s * math.sin(math.radians(a)), y - 1 * s - 26 * s * math.cos(math.radians(a))], 0.5 * s), **{"in": fan}), vein)
    for r in (10, 18):
        p.dec(dict(line(flat(arc(x, y, r * s, r * s, 200, 340, 10)), 0.45 * s), **{"in": fan}), vein)


def brain_coral(p, x, y, rx, ry, col, vein):
    """A round brain coral sitting on (x, y)."""
    c = ell(x, y, rx, ry)
    p.add(c, col, inside=rect(x - rx, y - ry, 2 * rx, ry + 0.5))
    for k in range(3):
        yy = y - ry * (0.25 + 0.25 * k)
        pts = [(x - rx + rx * 2 * j / 12, yy + 0.9 * math.sin(j * 1.6 + k)) for j in range(13)]
        p.dec(dict(line(flat(pts), 0.5), **{"in": c}), vein)


def anemone(p, x, y, s, base, tent):
    """A sea anemone on (x, y), its tentacles waving up, about 22*s wide."""
    for k in range(7):
        a = -150 + k * 20
        tx, ty = at(x, y - 6 * s, 12 * s, a)
        mx, my = at(x, y - 6 * s, 7 * s, a + 6)
        p.add(curve([(x + (k - 3) * 1.2 * s, y - 5 * s), (mx, my), (tx, ty)], 2.4 * s), tent)
        p.add(circ(tx, ty, 1.8 * s), tent)
    p.add(blob([(x - 6 * s, y), (x - 7 * s, y - 4 * s), (x - 5 * s, y - 7 * s), (x + 5 * s, y - 7 * s), (x + 7 * s, y - 4 * s), (x + 6 * s, y)], 4), base)


def bubbles(p, pts, col, glint=True):
    for x, y, r in pts:
        p.add(circ(x, y, r), col)
        if glint and r >= 1.6:
            p.dec(ell(x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.2, -40), "#FFFFFF")


def conch(p, x, y, s, col, deg=0):
    """A spiral shell lying on (x, y), about 10*s long."""
    pts = turn([(x - 5 * s, y), (x - 2 * s, y - 3.6 * s), (x + 2 * s, y - 4.2 * s), (x + 5 * s, y - 2 * s), (x + 4.4 * s, y + 0.6 * s), (x, y + 1.2 * s)], x, y, deg)
    p.add(blob(pts, 4), col)


def chest(p, x, y, w, h, wood, lid, band, gold, gem):
    """An open treasure chest standing on (x, y + h), w wide, full of gold."""
    p.add(polyp([(x + 0.5, y), (x + w - 0.5, y), (x + w + 1.5, y - h * 0.75), (x + 2.5, y - h * 0.9)]), lid)
    p.add(rect(x + 1.6, y - h * 0.62, w * 0.12, h * 0.6), band)
    p.add(rect(x + w - 1.6 - w * 0.12 + 1.2, y - h * 0.55, w * 0.12, h * 0.52), band)
    for k in range(5):
        p.add(circ(x + 2.5 + (w - 5) * k / 4, y - 0.6 + (0.8 if k % 2 else 0), w * 0.12), gold)
    p.add(polyp([(x + w * 0.5, y - 3.6), (x + w * 0.5 + 2.4, y - 1.2), (x + w * 0.5, y + 1.2), (x + w * 0.5 - 2.4, y - 1.2)]), gem)
    box = rect(x, y, w, h)
    p.add(box, wood)
    p.add(rect(x, y + h * 0.3, w, h * 0.22), band)
    p.add(rect(x + w * 0.42, y + h * 0.18, w * 0.16, h * 0.44), gold)
    p.dec(rect(x + w * 0.48, y + h * 0.36, w * 0.04, h * 0.14), INK)


# ---------- Happy Whale ----------
p = Pic("happy-whale", "Happy Whale", 1, 20, 240)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
sun = p.pal("#FFD84D")
blue = p.pal("#5E8EE8")
belly = p.pal("#D6E6FF")
sea = p.pal("#3FA9E0")
cheek = p.pal("#FF9EB8")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(90, 12, 6.5), sun)
for x, y, r in [(34, 10, 4), (40, 7, 5), (46, 10, 4)]:
    p.add(circ(x, y, r), white)
# the spout
p.add(curve([(65.5, 28), (65, 22), (66, 16)], 4.4), white)
for x, y, r in [(58.5, 15, 4.6), (66, 10.5, 5.2), (73.5, 15, 4.6), (54, 22.5, 2.2), (78, 22.5, 2.2)]:
    p.add(circ(x, y, r), white)
whale(p, 56, 51, 0.95, 1, {"body": blue, "belly": belly, "cheek": cheek, "line": "#9DB8E8"})
p.add(blob([(-4, 72), (10, 68.5), (24, 72), (38, 68.5), (52, 72), (66, 68.5), (80, 72), (94, 68.5), (104, 71), (104, 104), (-4, 104)], 4), sea)
for pts in [[(8, 82), (18, 79.5), (28, 82)], [(56, 80), (66, 77.5), (76, 80)], [(30, 92), (42, 89.5), (54, 92)], [(76, 93), (86, 90.5), (96, 93)]]:
    p.add(curve(pts, 2.6), sky)
pics.append(p)

# ---------- Sea Turtle ----------
p = Pic("sea-turtle", "Sea Turtle", 2, 18, 240)
water = p.pal("#A6DDF7")
sand = p.pal("#F5E0A8")
weed = p.pal("#4CB572")
pink = p.pal("#FF8FB2")
white = p.pal("#FFFFFF")
skin = p.pal("#9BD86A")
shell = p.pal("#3E9F5B")
plate = p.pal("#D9EE85")
p.add(rect(0, 0, 100, 100), water)
p.add(blob([(-4, 88), (20, 84), (44, 87), (70, 83.5), (104, 86), (104, 104), (-4, 104)], 4), sand)
kelp(p, 5, 96, 52, 4, weed, weed, 0.4)
kelp(p, 95, 96, 58, 4, weed, weed, 1.9)
branch_coral(p, 22, 92, 0.8, pink)
branch_coral(p, 80, 93, 0.65, pink)
bubbles(p, [(88, 30, 3), (92, 21, 2.8), (87, 12, 3.5)], white)
turtle(p, 47, 44, 1.2, 1, {"skin": skin, "shell": shell, "plate": plate, "cheek": pink})
pics.append(p)

# ---------- Octopus ----------
p = Pic("octopus", "Octopus", 3, 10.5, 480)
water = p.pal("#C6ECFB", "#93D5F2")
sand = p.pal("#F5DFA6")
weed = p.pal("#5BBF6A")
shellc = p.pal("#FFF0DA")
star_c = p.pal("#FF9F43")
white = p.pal("#FFFFFF")
rock = p.pal("#B8B2C8")
octo = p.pal("#FF9EC4")
spot = p.pal("#FFD6E7")
p.add(rect(0, 0, 100, 100), band=bline(water, 2, 0, 0, 0, 78, 0.04))
for x, ph, top in [(6, 0, 34), (13, 2.2, 48), (94, 1, 30)]:
    kelp(p, x, 90, top, 3.2, weed, weed, ph, leaves=False)
p.add(blob([(-4, 80), (18, 76), (40, 78.5), (64, 76), (84, 79), (104, 77), (104, 104), (-4, 104)], 4), sand)
p.add(blob([(78, 82), (82, 72), (90, 69), (98, 73), (100, 84)], 4), rock)
p.add(blob([(2, 86), (5, 79), (12, 78), (16, 84)], 4), rock)
scallop(p, 24, 88, 5, shellc)
conch(p, 82, 91, 1.1, shellc, -15)
p.add(rstar(60, 90, 6.5, 3, 10), star_c)
bubbles(p, [(78, 20, 2.6), (83, 13, 2), (76, 7, 2.8), (24, 22, 2.2), (20, 14, 1.8)], white)
octopus(p, 50, 47, 1.05, {"body": octo, "spot": spot}, suckers="#FFD6E7")
pics.append(p)

# ---------- Dolphins ----------
p = Pic("dolphins", "Dolphins", 4, 9, 480)
sky = p.pal("#C9A6E0", "#F4A6B8", "#FFC48F", "#FFE7A6")
sun = p.pal("#FFD66B", "#FFF3C4")
sea = p.pal("#6FC6E8", "#45A8D8", "#2E86C1")
sand = p.pal("#F5DFA6")
trunk = p.pal("#A0683E")
leaf = p.pal("#4CB572", "#2F8A4A")
nut = p.pal("#6B4423")
cloud = p.pal("#FFE0EA")
dol = p.pal("#7FA8D6")
dbelly = p.pal("#E2EEF9")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 60), band=bline(sky, 4, 0, 0, 0, 58, 0.03))
p.add(circ(62, 58, 12), band=bradial(sun, 2, 62, 58, 12, 4))
for x, y, rx in [(18, 14, 9), (40, 8, 7), (84, 18, 8)]:
    p.add(ell(x, y, rx, 2.6), cloud)
    p.add(circ(x - rx * 0.3, y - 1.6, rx * 0.42), cloud)
    p.add(circ(x + rx * 0.25, y - 2, rx * 0.5), cloud)
p.add(rect(0, 58, 100, 42), band=bline(sea, 3, 0, 58, 0, 100, 0.05))
for y, w in [(62, 9), (66.5, 7), (71, 5), (76, 3.4)]:
    p.add(ell(62, y, w, 1), sun + 1)
# island
p.add(blob([(76, 60), (80, 55.5), (88, 54), (96, 55.5), (100, 60)], 4), sand)
p.add(curve([(89, 56), (90, 48), (88, 40), (85, 33)], 2.6), trunk)
for a, l in [(-160, 13), (-120, 11), (-60, 11), (-20, 13), (20, 10), (160, 10)]:
    tip = at(85, 32, l, a)
    mid = at(85, 32, l * 0.55, a - 12)
    p.add(blob([(85, 32), mid, tip, at(85, 32, l * 0.5, a + 14)], 4), leaf if a < -90 or a > 90 else leaf + 1)
for dx, dy in [(-1.4, 34), (1.4, 34.2)]:
    p.add(circ(85 + dx, dy, 1.4), nut)
for k in range(4):
    p.dec(line([88.6 + 0.4 * k, 54 - 4.8 * k, 90.4 + 0.2 * k, 53.4 - 4.8 * k], 0.4), "#7A4E2B")
dolphin(p, 33, 33, 0.7, 1, 28, {"body": dol, "belly": dbelly})
dolphin(p, 55, 48, 0.62, 1, 16, {"body": dol, "belly": dbelly})
# splashes where they left the water
for x, y, r in [(26, 61.5, 1.6), (29.5, 60.5, 2), (33, 61.5, 1.6), (21, 63, 1.2), (24, 56.5, 1.3)]:
    p.add(circ(x, y, r), white)
for x, y, r in [(30, 54, 1.2)]:
    p.add(circ(x, y, r), white)
p.dec(line(flat(arc(28, 62.5, 7, 1.6, 200, 340, 8)), 0.6), "#FFFFFF")
for x, y in [(14, 70), (40, 80), (78, 86), (20, 90), (58, 94)]:
    p.dec(line(flat(arc(x, y, 3.6, 1, 200, 340, 6)), 0.5), "#D7F1FB")
for x, y in [(50, 14), (56, 10), (70, 26)]:
    p.dec(line([x - 2, y, x - 1, y - 1, x, y, x + 1, y - 1, x + 2, y], 0.5), "#6A4A7A")
pics.append(p)

# ---------- Seahorse Garden ----------
p = Pic("seahorses", "Seahorse Garden", 5, 8, 600)
water = p.pal("#D6F3FF", "#A9E2F7", "#79CBEE", "#4FB0E0")
rayc = p.pal("#EAFBFF")
sand = p.pal("#F8E3AE", "#EFCF8A")
rock = p.pal("#B9B4C9", "#9790AA")
cpink = p.pal("#FF9EB8", "#FF7096")
corange = p.pal("#FFB35C")
cpurple = p.pal("#C39BF0", "#A274E0")
brain = p.pal("#F7D66B")
kelpc = p.pal("#6CC567", "#3F9F55")
anem = p.pal("#FF8FC0", "#9B6BF2")
yel = p.pal("#FFD84D", "#FFF0A8")
pinkh = p.pal("#FF9EC4", "#FFE0EC")
teal = p.pal("#5ED1C4", "#C9F5EE")
crabc = p.pal("#FF7F5C", "#FFB199")
fish = p.pal("#FF9F43", "#B9E4FF")
shellc = p.pal("#FFF1DC")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), band=bline(water, 4, 0, 0, 0, 82, 0.04))
for x0, x1, w0, w1 in [(18, 30, 4, 10), (44, 52, 3, 9), (70, 74, 4, 10)]:
    p.add(polyp([(x0 - w0, -1), (x0 + w0, -1), (x1 + w1, 80), (x1 - w1, 80)]), rayc)
kelp(p, 4, 96, 14, 3, kelpc + 1, kelpc, 0.3)
kelp(p, 96, 96, 20, 3, kelpc + 1, kelpc, 1.7)
p.add(blob([(-4, 84), (16, 80), (36, 82), (58, 79), (80, 82), (104, 80), (104, 104), (-4, 104)], 5), band=bline(sand, 2, 0, 80, 0, 100, 0.04))
p.add(blob([(60, 86), (63, 78), (72, 75), (80, 79), (82, 87)], 4), band=bline(rock, 2, 60, 75, 82, 87))
p.add(blob([(10, 88), (12, 82), (19, 80.5), (24, 85), (24, 90)], 4), rock + 1)
fan_coral(p, 72, 78, 0.85, cpurple, "#7E56C2")
branch_coral(p, 42, 84, 0.55, cpurple + 1)
branch_coral(p, 16, 82, 1.0, cpink)
branch_coral(p, 30, 86, 0.7, corange)
branch_coral(p, 88, 86, 0.9, cpink + 1)
brain_coral(p, 46, 90, 7, 5.5, brain, "#D9A93A")
anemone(p, 58, 92, 0.85, anem + 1, anem)
crab(p, 84, 91, 0.42, {"body": crabc, "claw": crabc + 1, "eye": white})
scallop(p, 34, 94, 3.6, shellc)
conch(p, 70, 95, 0.9, shellc, 10)
p.add(rstar(22, 95, 4.6, 2.2, -12), corange)
seahorse(p, 30, 44, 1.15, 1, {"body": yel, "belly": yel + 1, "fin": yel + 1, "line": "#D9A93A"})
seahorse(p, 72, 38, 1.05, -1, {"body": pinkh, "belly": pinkh + 1, "fin": pinkh + 1, "line": "#D9709A"})
seahorse(p, 52, 62, 0.8, 1, {"body": teal, "belly": teal + 1, "fin": teal + 1, "line": "#3A9F94"})
for x, y, s, d in [(56, 14, 0.9, -1), (64, 20, 0.8, -1), (12, 28, 0.9, 1), (86, 62, 0.8, -1)]:
    little_fish(p, x, y, s, d, fish, fish + 1, fish)
bubbles(p, [(40, 26, 1.8), (42, 20, 1.4), (39, 14, 2.0), (80, 22, 1.6), (78, 16, 1.2)], white)
pics.append(p)

# ---------- Ocean Friends ----------
p = Pic("ocean-floor", "Ocean Friends", 6, 6.0, 800)
water = p.pal("#DDF5FF", "#B5E5F8", "#8AD2F1", "#5FBBE6", "#3E9FD6")
rayc = p.pal("#ECFBFF")
sand = p.pal("#F8E5B4", "#EED193")
rock = p.pal("#BDB7CC", "#9C95AF", "#7D7692")
wbody = p.pal("#6C8FD9")
wbelly = p.pal("#D3E2FA")
wflip = p.pal("#5577C4")
tskin = p.pal("#9BD86A")
tshell = p.pal("#3E9F5B")
tplate = p.pal("#D9EE85")
jdome = p.pal("#F5B8E8")
jrim = p.pal("#E58AD6")
jtent = p.pal("#C77DE8")
octo = p.pal("#FF9A76")
ospot = p.pal("#FFD3C2")
rayb = p.pal("#9C8FD0")
rays = p.pal("#C9C0EE")
crabc = p.pal("#FF6F61")
claw = p.pal("#FF9C8F")
wood = p.pal("#A86B3C")
lid = p.pal("#8A5530")
gold = p.pal("#FFD447")
band = p.pal("#C9A24A")
gem = p.pal("#E8456A")
kelpc = p.pal("#6CC567", "#3F9F55", "#2C7F45")
cpink = p.pal("#FF9EB8")
corange = p.pal("#FFB35C")
cpurple = p.pal("#C39BF0")
brain = p.pal("#F7D66B")
fish1 = p.pal("#FFE066")
fish2 = p.pal("#7AD0F0")
fish3 = p.pal("#FF8FB0")
starc = p.pal("#FF8A3D")
shellc = p.pal("#FFF1DC")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), band=bline(water, 5, 0, 0, 0, 84, 0.04))
for x0, x1, w0, w1 in [(30, 40, 3, 8), (56, 62, 2.5, 7), (80, 82, 3, 8)]:
    p.add(polyp([(x0 - w0, -1), (x0 + w0, -1), (x1 + w1, 82), (x1 - w1, 82)]), rayc)
# kelp forest on both sides
for x, top, ph in [(3, 10, 0.2), (9, 26, 1.4), (92, 16, 2.1), (97.5, 30, 0.9)]:
    kelp(p, x, 98, top, 2.6, kelpc + 1 + (1 if ph > 1 else 0), kelpc, ph)
# the whale far above
whale(p, 62, 22, 0.52, -1, {"body": wbody, "belly": wbelly, "flipper": wflip, "line": "#9DB2E0"})
# a school of fish
for k, (x, y) in enumerate([(14, 12), (20, 9), (22, 15.5), (28, 12), (16, 19), (30, 18.5), (24, 22)]):
    little_fish(p, x, y, 0.5, 1, fish1, fish2, fish1)
for x, y in [(70, 46), (76, 50), (72, 53)]:
    little_fish(p, x, y, 0.55, -1, fish3, fish1, fish3)
jellyfish(p, 21, 38, 0.75, {"dome": jdome, "rim": jrim, "tent": jtent})
jellyfish(p, 84, 30, 0.5, {"dome": jdome, "rim": jrim, "tent": jtent})
ray(p, 46, 46, 0.62, {"body": rayb, "spot": rays})
turtle(p, 72, 64, 0.55, -1, {"skin": tskin, "shell": tshell, "plate": tplate})
# the sea floor
p.add(blob([(-4, 84), (14, 81), (34, 83), (56, 80), (78, 83), (104, 81), (104, 104), (-4, 104)], 5), band=bline(sand, 2, 0, 80, 0, 100, 0.04))
p.add(blob([(14, 86), (17, 76), (26, 71), (36, 74), (40, 84), (38, 88)], 4), band=bline(rock, 3, 14, 70, 40, 88))
p.add(blob([(82, 88), (84, 80), (92, 77), (99, 81), (100, 90)], 4), rock + 1)
octopus(p, 27, 66, 0.4, {"body": octo, "spot": ospot})
fan_coral(p, 88, 80, 0.55, cpurple, "#8A63CC")
branch_coral(p, 8, 88, 0.75, cpink)
branch_coral(p, 74, 90, 0.6, corange)
brain_coral(p, 63, 92, 5, 4, brain, "#D9A93A")
chest(p, 44, 84, 14, 8, wood, lid, band, gold, gem)
for x, y in [(41, 93.5), (60, 94.5)]:
    p.add(circ(x, y, 1.5), gold)
crab(p, 86, 92, 0.36, {"body": crabc, "claw": claw, "eye": white})
p.add(rstar(20, 94, 4.4, 2.1, -10), starc)
p.add(rstar(70, 96, 3.6, 1.7, 14), starc)
scallop(p, 32, 95, 3, shellc)
conch(p, 54, 96.5, 0.8, shellc, -8)
bubbles(p, [(40, 34, 1.4), (42, 29, 1.1), (39.5, 24, 1.6), (90, 46, 1.3), (88, 41, 1.0), (52, 74, 1.2), (54, 70, 1.5)], white)
pics.append(p)
