"""Shared figures for the pictures: a princess, a unicorn, a mermaid, a baby dragon and smaller things."""
import math
from shapes import *

INK = "#2B2A33"

def princess(p, cx, y0, s, c, bouquet=None, small=False):
    """A standing princess about 72*s tall, crown tip at y0 - 1.5*s. c maps parts to paint numbers.
    Drawn smaller than about s = 0.9, some of her parts get too small to tap; small=True leaves out the pearls on her
    crown, the hearts on her skirt and the V on her bodice, makes her sash wider, and draws her blush as a detail
    (deco) in the blush paint's color, so leave that paint out of the palette if nothing else uses it."""
    P = lambda pts: [(cx + a * s, y0 + b * s) for a, b in pts]
    X = lambda a: cx + a * s
    Y = lambda b: y0 + b * s
    p.add(blob(P([(-10.5, 13), (-9.5, 5), (0, 2.5), (9.5, 5), (10.5, 13), (11.5, 24), (13, 36), (9, 39.5), (6.5, 31),
                  (-6.5, 31), (-9, 39.5), (-13, 36), (-11.5, 24)])), c["hair"])
    p.add(rect(X(-1.7), Y(21), 3.4 * s, 6 * s), c["skin"])
    skirt = blob(P([(-4.5, 37), (4.5, 37), (9, 46), (14, 56), (18.5, 66.5), (0, 68), (-18.5, 66.5), (-14, 56), (-9, 46)]))
    for x in (-4, 4):
        p.add(ell(X(x), Y(70.2), 2.8 * s, 1.5 * s), c["shoe"])
    if "skirtband" in c: p.add(skirt, band=c["skirtband"])
    else: p.add(skirt, c["dress"])
    for k in range(9):
        p.add(circ(X(-18 + k * 4.5), Y(67), 2.6 * s), c["dress2"] if k % 2 else c["dress3"])
    p.add(blob(P([(-4.3, 37.5), (4.3, 37.5), (8.5, 49), (6, 56.5), (0, 58.5), (-6, 56.5), (-8.5, 49)])), c["dress2"])
    for x, y in [] if small else [(-12, 58), (12, 58), (-8, 63), (8, 63), (0, 63.5), (-15, 63.5), (15, 63.5), (-10.5, 51.5), (10.5, 51.5)]:
        p.add(heart(X(x), Y(y), 3 * s), c["ribbon"])
    p.add(polyp(P([(-5, 25.5), (5, 25.5), (4.2, 37.5), (-4.2, 37.5)])), c["dress"])
    if not small:
        p.add(polyp(P([(-2.6, 25.5), (2.6, 25.5), (0, 29)])), c["dress2"])
    for sx in (-1, 1):
        p.add(line(flat(P([(7.6 * sx, 30), (8 * sx, 35), (3.2 * sx, 38.8)])), 2.4 * s), c["skin"])
        p.add(circ(X(6 * sx), Y(28), 3.4 * s), c["sleeve"])
    if small: p.add(rect(X(-5), Y(34.8), 10 * s, 3.4 * s), c["ribbon"])
    else: p.add(rect(X(-4.5), Y(35.6), 9 * s, 2.3 * s), c["ribbon"])
    for x in (-2.4, 2.4):
        p.add(circ(X(x), Y(39), 1.6 * s), c["skin"])
    if bouquet:
        for k, (x, y) in enumerate([(-1.6, 38.6), (1.6, 38.6), (0, 37), (0, 40.2)]):
            p.add(circ(X(x), Y(y), 1.5 * s), bouquet[k % len(bouquet)])
    p.add(circ(X(0), Y(15), 9 * s), c["skin"])
    p.add(blob(P([(-9.3, 15.5), (-8.8, 8.5), (-4, 5.2), (0, 4.6), (4, 5.2), (8.8, 8.5), (9.3, 15.5), (7.3, 11), (3.8, 11.5),
                  (0.6, 9.6), (-3, 11.5), (-6.8, 11)])), c["hair"])
    p.add(polyp(P([(-5, 6.6), (-5.6, 0.8), (-2.6, 3.6), (0, -1), (2.6, 3.6), (5.6, 0.8), (5, 6.6)])), c["crown"])
    p.add(circ(X(0), Y(4), 1.3 * s), c["gem"])
    for x, y in [] if small else [(-5.6, 0.8), (5.6, 0.8), (0, -1)]:
        p.add(circ(X(x), Y(y), 0.95 * s), c["pearl"])
    for sx in (-1, 1):
        if small: p.dec(ell(X(5.4 * sx), Y(18.6), 1.8 * s, 1.15 * s), p.colors[c["blush"] - 1])
        else: p.add(ell(X(5.4 * sx), Y(18.6), 1.8 * s, 1.15 * s), c["blush"])
        p.dec(ell(X(3.4 * sx), Y(15.6), 1.25 * s, 1.75 * s), INK)
        p.dec(circ(X(3.4 * sx - 0.45 * s), Y(14.9), 0.5 * s), "#FFFFFF")
        p.dec(line(flat(P([(4.5 * sx, 15.0), (5.3 * sx, 14.5)])), 0.4 * s), INK)
    p.dec(line(flat(P(arc(0, 18.4, 2, 1.6, 20, 160, 8))), 0.6 * s), "#B54A5E")

def unicorn(p, cx, cy, s, c, d=1, pose="stand", wings=False):
    """A unicorn centred on its body at (cx, cy), facing right (d=1) or left (d=-1), about 46*s wide and 50*s tall.
    c maps coat, coat2 (far legs), hoof, horn, blush and mane (a list of paint numbers); wings also needs wing1, wing2."""
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    mane = c["mane"]
    far_back, far_front = [(-6, 3), (-5.6, 10), (-5.8, 15.5)], [(8.5, 3), (9, 10), (9.2, 15.5)]
    near_back, near_front = [(-10, 4), (-10.4, 10), (-10.4, 15.8)], [(5.2, 4), (5.4, 10), (5.4, 15.8)]
    if pose == "prance":
        near_front = [(6, 4), (9.5, 8), (7.6, 11.2)]
    if pose == "fly":
        far_back, far_front = [(-6, 3), (-10.5, 7), (-14.5, 6.5)], [(8.5, 3), (12, 7), (9.4, 10)]
        near_back, near_front = [(-10, 4), (-14, 8), (-18, 8)], [(5.2, 4), (8.8, 8.5), (5.8, 11.6)]
    def leg(pts, col, w):
        p.add(line(flat(P(pts)), w * s), c[col])
        (a0, b0), (a1, b1) = pts[-2], pts[-1]
        rot = math.degrees(math.atan2(b1 - b0, a1 - a0)) - 90
        p.add(E(a1 + 0.6 * math.cos(math.radians(rot + 90)), b1 + 0.6 * math.sin(math.radians(rot + 90)), 2.1, 1.15, rot), c["hoof"])
    leg(far_back, "coat2", 3.3)
    leg(far_front, "coat2", 3.3)
    tail = [(-14.5, -4.5, 4.6, 2.8, -25), (-17.6, -2, 4.6, 2.8, 40), (-19, 2.6, 4.4, 2.7, 70), (-18.8, 7.2, 4, 2.4, 95), (-17, 11, 3.4, 2.1, 120)]
    if pose == "fly":
        tail = [(-14.5, -4.5, 4.6, 2.8, -25), (-18.8, -5, 4.6, 2.8, 5), (-23, -3.6, 4.4, 2.7, 25), (-26.4, -0.8, 4, 2.4, 45), (-28.6, 2.6, 3.4, 2.1, 65)]
    for k, (a, b, rx, ry, rot) in enumerate(tail):
        p.add(E(a, b, rx, ry, rot), mane[k % len(mane)])
    p.add(E(0, 0, 12, 8), c["coat"])
    leg(near_back, "coat", 3.5)
    leg(near_front, "coat", 3.5)
    p.add(blob(P([(5, -4), (7.5, -10), (11, -14), (16, -12), (14, -5), (10, 2)])), c["coat"])
    p.add(E(14, -17, 7.5, 6.5, 10), c["coat"])
    p.add(E(19.5, -13.5, 5, 4, 25), c["coat"])
    p.add(polyp(P([(9.5, -22), (8.8, -28.2), (12.8, -23)])), c["coat"])
    p.add(polyp(P([(10.1, -22.8), (9.6, -26.8), (12, -23.3)])), c["blush"])
    horn = polyp(P([(12.4, -23.3), (16.5, -33.5), (15.3, -22.6)]))
    p.add(horn, c["horn"])
    for t in (0.3, 0.55):
        a0, b0 = 12.4 + 4.1 * t, -23.3 - 10.2 * t
        p.dec(dict(line(flat(P([(a0 - 0.4, b0 + 0.3), (a0 + 2.6, b0 - 0.6)])), 0.4 * s), **{"in": horn}), "#D9A21F")
    for k, (a, b, rx, ry, rot) in enumerate([(9.4, -20.6, 3.8, 2.6, -40), (7.6, -16.5, 4, 2.7, -65), (6.4, -12.2, 4, 2.6, -75),
                                              (5.6, -8, 3.6, 2.4, -80), (5.2, -4.4, 3, 2, -85)]):
        p.add(E(a, b, rx, ry, rot), mane[k % len(mane)])
    p.add(E(13.6, -22.4, 2.8, 1.7, -15), mane[2 % len(mane)])
    if wings:
        for k in range(5):
            a = math.radians(-160 + k * 20)
            L = 15 - k * 1.6
            p.add(E(-1 + 0.5 * L * math.cos(a), -5 + 0.5 * L * math.sin(a), L / 2, 1.9, math.degrees(a)), c["wing1"])
        for k in range(4):
            a = math.radians(-150 + k * 20)
            L = 8 - k * 0.6
            p.add(E(-0.5 + 0.5 * L * math.cos(a), -5 + 0.5 * L * math.sin(a), L / 2, 1.6, math.degrees(a)), c["wing2"])
        p.add(E(-0.5, -5, 3, 2.2, -20), c["wing2"])
    p.add(E(17.6, -14.2, 1.5, 1, 20), c["blush"])
    p.dec(E(15.5, -17.6, 1.15, 1.6, 10), INK)
    p.dec(circ(X(15.15), Y(-18.2), 0.45 * s), "#FFFFFF")
    for a, b in [(16.4, -19), (16.9, -18.1)]:
        p.dec(line(flat(P([(a, b), (a + 1, b - 0.55)])), 0.35 * s), INK)
    p.dec(E(23.4, -12.8, 0.45, 0.65, 30), "#C9578A")
    p.dec(line(flat(P(arc(20.2, -11.8, 1.8, 1.2, 30, 140, 6))), 0.4 * s), "#C9578A")


# ---------- more figures: mermaids, fish, shells, a baby dragon and snowflakes ----------

def smile(p, x, y, w, col, lw):
    """A smiling mouth in deco, w wide, centred on (x, y)."""
    p.dec(line(flat(arc(x, y, w, w * 0.7, 25, 155, 8)), lw), col)

def mermaid(p, cx, cy, s, c, tail, widths, wave=False):
    """A mermaid with her waist at (cx, cy), about 32*s tall above it; tail is her tail's centre line, relative and
    scaled by s, from the waist out to the fin. c maps hair, skin, blush, top, crown, pearl, tail (two shades) and fin."""
    X = lambda a: cx + a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(blob(P([(-8, -27), (0, -30.5), (8, -27), (10.5, -19), (11, -10), (13.5, -2), (10, 3), (7, -3), (-7, -3), (-10, 3),
                  (-13.5, -2), (-11, -10), (-10.5, -19)])), c["hair"])
    shape, pts = tube(P(tail), [w * s for w in widths])
    p.add(shape, c["tail"])
    (x0, y0), (x1, y1) = pts[-3], pts[-1]
    ang = math.degrees(math.atan2(y1 - y0, x1 - x0))
    for da in (-38, 38):
        a = math.radians(ang + da)
        p.add(ell(x1 + 3.6 * s * math.cos(a), y1 + 3.6 * s * math.sin(a), 4.6 * s, 2.3 * s, ang + da), c["fin"])
    n = len(pts)
    for i in range(n - 4, 2, -5):
        x, y = pts[i]
        t = i / (n - 1) * (len(widths) - 1)
        k = min(int(t), len(widths) - 2)
        w = (widths[k] + (widths[k + 1] - widths[k]) * (t - k)) * s
        p.add(circ(x, y, w * 0.62), c["tail"] + (i // 5) % 2, inside=shape)
    p.add(ell(X(0), Y(-0.4), 5.8 * s, 2 * s), c["pearl"])
    p.add(blob(P([(-5.4, -12.6), (-2, -14), (2, -14), (5.4, -12.6), (4.6, -5), (4.4, -0.6), (-4.4, -0.6), (-4.6, -5)]), 4), c["skin"])
    p.add(rect(X(-1.6), Y(-17), 3.2 * s, 4 * s), c["skin"])
    for sx in (-1, 1):
        if wave and sx == 1:
            arm = [(5.6 * sx, -11), (10, -14.5), (11, -20.5)]
        else:
            arm = [(5.6 * sx, -11), (8.4 * sx, -5.5), (9.6 * sx, 0.5)]
        p.add(line(flat(P(arm)), 2.3 * s), c["skin"])
        p.add(circ(X(arm[-1][0]), Y(arm[-1][1]), 1.6 * s), c["skin"])
        p.add(ell(X(2.5 * sx), Y(-8.4), 2.7 * s, 2.3 * s), c["top"])
    p.add(circ(X(0), Y(-21), 6.3 * s), c["skin"])
    p.add(blob(P([(-6.8, -20), (-6.2, -25.2), (-2.4, -27.8), (2.4, -27.8), (6.2, -25.2), (6.8, -20), (4.8, -23.4), (1.2, -24),
                  (-1.6, -22.6), (-4.8, -23.6)])), c["hair"])
    p.add(polyp(P([(-3.6, -26.4), (-4.2, -30.4), (-1.8, -28.4), (0, -31.6), (1.8, -28.4), (4.2, -30.4), (3.6, -26.4)])), c["crown"])
    p.add(circ(X(0), Y(-28.6), 0.9 * s), c["pearl"])
    for sx in (-1, 1):
        p.add(ell(X(4 * sx), Y(-18.2), 1.6 * s, 1 * s), c["blush"])
        p.dec(ell(X(2.4 * sx), Y(-20.6), 0.85 * s, 1.2 * s), INK)
        p.dec(circ(X(2.4 * sx - 0.3), Y(-21.1), 0.35 * s), "#FFFFFF")
        p.dec(line(flat(P([(3.2 * sx, -21.2), (3.9 * sx, -21.7)])), 0.3 * s), INK)
    p.dec(line(flat(P(arc(0, -17.8, 1.4, 1.1, 20, 160, 8))), 0.45 * s), "#B54A5E")

def little_fish(p, x, y, s, d, body, stripe, fin):
    """A small round fish centred on (x, y), facing right (d=1) or left (d=-1), with a stripe and a tail fin."""
    X = lambda a: x + d * a * s
    p.add(polyp([(X(3), y), (X(8), y - 3.6 * s), (X(8), y + 3.6 * s)]), fin)
    b = ell(x, y, 5 * s, 3.4 * s)
    p.add(b, body)
    p.add(ell(X(0.6), y, 1.4 * s, 3.6 * s), stripe, inside=b)
    p.dec(circ(X(-2.8), y - 0.6 * s, 0.6 * s), INK)

def scallop(p, x, y, r, c, deg=0):
    """A scallop shell: a half disc of radius r with a little hinge below it."""
    p.add(circ(x, y + r * 0.25, r), c, inside=rect(x - r, y - r, 2 * r, r * 1.05))
    p.add(rect(x - r * 0.35, y + r * 0.2, r * 0.7, r * 0.45), c)

def baby_dragon(p, cx, cy, s, c, d=1):
    """A round baby dragon sitting and facing us; (cx, cy) is the middle of its tummy, about 80*s tall with the tail.
    c maps body, belly, wing, spike, horn, cheek and line (a deco color); d=-1 puts the tail on the left."""
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(curve(P([(10, 14), (26, 15), (36, 8), (39, -1)]), 7 * s), c["body"])
    p.add(blob(P([(39, -1), (33.5, -6), (39, -14), (44.5, -6)]), 3), c["spike"])
    for sx in (-1, 1):
        p.add(blob(P([(sx * 12, -16), (sx * 22, -30), (sx * 36, -36), (sx * 33, -26), (sx * 38, -20), (sx * 29, -16),
                      (sx * 31, -8), (sx * 18, -6)]), 3), c["wing"])
    p.add(ell(X(0), Y(0), 19 * s, 18 * s), c["body"])
    p.add(ell(X(0), Y(4), 12 * s, 13 * s), c["belly"])
    for sx in (-1, 1):
        p.add(ell(X(sx * 12), Y(18), 8 * s, 5 * s), c["body"])
        p.add(ell(X(sx * 14.5), Y(1), 4.2 * s, 7 * s, -sx * 28), c["body"])
    for sx in (-1, 1):
        p.add(polyp(P([(sx * 6.5, -41), (sx * 12, -52), (sx * 13, -38)])), c["horn"])
        p.add(polyp(P([(sx * 14, -33), (sx * 24, -36), (sx * 16, -25)])), c["spike"])
    p.add(circ(X(0), Y(-28), 17 * s), c["body"])
    for x, y in [(-6, -44), (0, -47), (6, -44)]:
        p.add(polyp(P([(x - 4, y + 4), (x, y - 4.5), (x + 4, y + 4)])), c["spike"])
    p.add(ell(X(0), Y(-20), 10 * s, 6.5 * s), c["belly"])
    for sx in (-1, 1):
        p.add(circ(X(sx * 12.5), Y(-22), 3 * s), c["cheek"])
        p.dec(ell(X(sx * 7), Y(-30), 3 * s, 3.8 * s), INK)
        p.dec(circ(X(sx * 7 - 1), Y(-31.5), 1.2 * s), "#FFFFFF")
        p.dec(ell(X(sx * 3), Y(-22.5), 0.7 * s, 0.9 * s), INK)
    p.dec(line(flat(P(arc(0, -19.5, 4, 2.6, 25, 155, 8))), 0.7 * s), INK)
    for sx in (-1, 1):
        p.dec(line(flat(P(arc(sx * 14.5, 1, 4.2, 7, 200 if sx * d < 0 else -20, 340 if sx * d < 0 else 160, 10))), 0.5 * s), c["line"])
        p.dec(line(flat(P(arc(sx * 12, 18, 8, 5, 180, 360, 10))), 0.5 * s), c["line"])
    for y in (-2, 4, 10):
        p.dec(dict(line([X(-12), Y(y), X(12), Y(y)], 0.6 * s), **{"in": ell(X(0), Y(4), 12 * s, 13 * s)}), "#E0B84A")

def snowflake(cx, cy, R, deg=0):
    """A twelve-point snowflake star, R across in radius, turned by deg."""
    return polyp([(cx + (R if k % 2 == 0 else R * 0.4) * math.cos(math.radians(deg - 90 + 30 * k)),
                   cy + (R if k % 2 == 0 else R * 0.4) * math.sin(math.radians(deg - 90 + 30 * k))) for k in range(12)])
