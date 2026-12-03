"""Princess shelf, set E: a royal cupcake, a princess smile, the princess and the pea, a princess on a pony,
skating princesses and a royal parade."""
import math, random, sys
from shapes import *
from royal import *

pics = []

def rrect(x, y, w, h, r):
    """A rectangle with rounded corners."""
    return polyp(arc(x + w - r, y + r, r, r, -90, 0, 4) + arc(x + w - r, y + h - r, r, r, 0, 90, 4) +
                 arc(x + r, y + h - r, r, r, 90, 180, 4) + arc(x + r, y + r, r, r, 180, 270, 4))

# ---------- Royal Cupcake ----------
p = Pic("royal-cupcake", "Royal Cupcake", 1, 20, 240)
bg = p.pal("#E2F3FF")
purple = p.pal("#B77BF0")
lav = p.pal("#DCC8FF")
pink = p.pal("#FF8FB8")
light = p.pal("#FFD1E3")
gold = p.pal("#FFC94A")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, r1 in [(12, 14, 8, 2.6), (88, 18, 7, 2.4), (10, 58, 6, 2.2), (90, 62, 6.5, 2.3)]:
    p.add(sparkle(x, y, R1, r1), gold)
for x, y in [(84, 40), (16, 36)]:
    p.add(heart(x, y, 8), light)
p.add(ell(50, 91, 40, 5.5), white)
cup = polyp([(20, 60), (80, 60), (71, 91), (29, 91)])
p.add(cup, purple)
for k in range(1, 6, 2):
    x0, x1 = 20 + k * 10, 29 + k * 7
    p.add(polyp([(x0, 59), (x0 + 10, 59), (x1 + 7, 92), (x1, 92)]), lav, inside=cup)
# the frosting, three swirls and a tip
p.add(blob([(14, 62), (14, 54), (24, 47), (50, 44), (76, 47), (86, 54), (86, 62), (78, 66), (68, 62), (58, 67), (48, 63),
            (38, 67), (28, 62), (20, 66)], 4), pink)
p.add(blob([(22, 49), (26, 41), (50, 36), (74, 41), (78, 49), (64, 53), (50, 51), (36, 53)], 4), light)
p.add(blob([(31, 39), (35, 31), (50, 27), (65, 31), (69, 39), (58, 42), (50, 40), (42, 42)], 4), pink)
# the crown on top
p.add(polyp([(36, 31), (34, 13), (42.5, 21), (50, 9), (57.5, 21), (66, 13), (64, 31)]), gold)
p.add(circ(50, 24.5, 3.6), pink)
for x, y in [(34, 12), (50, 8), (66, 12)]:
    p.add(circ(x, y, 2.6), white)
# sprinkles, and a happy face on the wrapper
rnd = random.Random(3)
for x, y in [(24, 56), (34, 52), (46, 57), (60, 53), (72, 57), (80, 55), (40, 45), (56, 46), (66, 44), (30, 47)]:
    a = rnd.uniform(0, math.pi)
    p.dec(line([x - 1.3 * math.cos(a), y - 1.3 * math.sin(a), x + 1.3 * math.cos(a), y + 1.3 * math.sin(a)], 0.9),
          ["#FFFFFF", "#7EC8FF", "#FFD84D", "#7ED9A6"][rnd.randrange(4)])
for sx in (-1, 1):
    p.dec(ell(50 + sx * 8, 74, 2, 2.7), INK)
    p.dec(circ(50 + sx * 8 - 0.7, 73, 0.8), "#FFFFFF")
    p.dec(ell(50 + sx * 14, 79, 2.6, 1.5), "#FF8FB8")
smile(p, 50, 77.5, 4, INK, 0.8)
pics.append(p)

# ---------- Princess Smile ----------
p = Pic("princess-face", "Princess Smile", 2, 18, 240)
bg = p.pal("#FFE4EF")
hair = p.pal("#2E2433")
skin = p.pal("#9A6444")
gold = p.pal("#FFC94A")
pink = p.pal("#FF7FAE")
teal = p.pal("#3FBFAE")
mint = p.pal("#A8EBDD")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, r1 in [(11, 12, 7, 2.3), (89, 12, 7, 2.3), (8, 44, 5.5, 2), (92, 44, 5.5, 2)]:
    p.add(sparkle(x, y, R1, r1), gold)
# curly hair behind the head, down to the shoulders
for x, y, r in [(50, 22, 14), (34, 26, 12), (66, 26, 12), (25, 39, 11), (75, 39, 11), (22, 53, 11), (78, 53, 11), (24, 67, 10.5),
                (76, 67, 10.5), (29, 79, 9), (71, 79, 9)]:
    p.add(circ(x, y, r), hair)
# shoulders and the dress
p.add(blob([(6, 102), (9, 90), (20, 82), (36, 78), (50, 80), (64, 78), (80, 82), (91, 90), (94, 102)], 4), teal)
for sx in (-1, 1):
    p.add(ell(50 + sx * 29, 86, 11, 8.5, sx * 15), mint)
p.add(rect(43, 62, 14, 16), skin)
p.add(blob([(36, 79), (42, 74), (58, 74), (64, 79), (58, 87), (50, 90), (42, 87)], 4), skin)
for k in range(9):
    t = k / 8
    p.add(circ(39 + 22 * t, 79 + 7 * math.sin(math.pi * t), 2.3), white)
p.add(heart(50, 91.5, 7), pink)
# the face
p.add(ell(50, 48, 20, 22), skin)
p.add(blob([(30, 46), (31, 34), (40, 27), (50, 25.5), (60, 27), (69, 34), (70, 46), (65, 38), (57, 36), (50, 39), (43, 36), (35, 38)], 4), hair)
for sx in (-1, 1):
    p.add(ell(50 + sx * 12, 57, 4, 2.6), pink)
    p.add(circ(50 + sx * 21, 56, 2.6), gold)
# the tiara
p.add(polyp([(33, 30), (34, 18), (41, 24), (50, 12), (59, 24), (66, 18), (67, 30), (58, 27.5), (50, 27), (42, 27.5)]), gold)
p.add(circ(50, 21, 3.4), pink)
for x, y in [(34, 17), (50, 11), (66, 17)]:
    p.add(circ(x, y, 2.4), white)
for sx in (-1, 1):
    p.dec(ell(50 + sx * 8.5, 48, 2.9, 3.8), INK)
    p.dec(circ(50 + sx * 8.5 - 1, 46.6, 1.2), "#FFFFFF")
    for k in range(3):
        a = math.radians(-125 + k * 28) if sx < 0 else math.radians(-55 - k * 28)
        x0, y0 = 50 + sx * 8.5 + 2.8 * math.cos(a), 48 + 3.7 * math.sin(a)
        p.dec(line([x0, y0, x0 + 1.6 * math.cos(a), y0 + 1.6 * math.sin(a)], 0.55), INK)
    p.dec(line(flat(arc(50 + sx * 8.5, 42.5, 3.6, 1.4, 205, 335, 6)), 0.7), "#2E2433")
p.dec(line(flat(arc(50, 53, 1.6, 1.1, 20, 160, 6)), 0.6), "#6B3B28")
p.dec(line(flat(arc(50, 58.5, 6, 4, 20, 160, 10)), 0.9), "#8E2F45")
pics.append(p)

# ---------- The Princess and the Pea ----------
p = Pic("pea-princess", "The Princess and the Pea", 3, 10.5, 480)
wall = p.pal("#DCEBFF")
floor = p.pal("#E8C39A")
pink = p.pal("#FF8FB8")
yel = p.pal("#FFD84D")
mint = p.pal("#9EE6C4")
lav = p.pal("#C9A7F5")
white = p.pal("#FFFFFF")
skin = p.pal("#F3CFAE")
hair = p.pal("#6E4A36")
green = p.pal("#4FBF5A")
p.add(rect(0, 0, 100, 100), wall)
for x, y, r in [(10, 10, 4.2), (34, 7, 3.4), (62, 6, 3.6), (12, 34, 3.6), (90, 38, 3.8), (8, 62, 3.6), (92, 64, 3.4)]:
    p.add(star(x, y, r, r * 0.45), yel)
p.add(circ(84, 14, 6.5), yel)
p.add(circ(87, 11.6, 5.4), wall)
p.add(rect(0, 90, 100, 10), floor)
# the bed, with the pea on it
p.add(rect(20, 83, 60, 6), lav)
for x in (21, 75):
    p.add(rect(x, 88, 4, 6.5), lav)
p.add(circ(56, 79.6, 3.3), green)
# the wobbly stack of mattresses
cols = [pink, mint, yel, lav, white, pink, mint]
for k in range(7):
    y = 70 - k * 6.4
    dx = 1.6 * math.sin(k * 2.1)
    p.add(rrect(23 + dx, y, 54, 6.6, 2.6), cols[k])
    p.dec(line([25.5 + dx, y + 1.5, 74.5 + dx, y + 1.5], 0.4), "#8A7FA0")
    p.dec(line([25.5 + dx, y + 5.1, 74.5 + dx, y + 5.1], 0.4), "#8A7FA0")
# the ladder
for x0 in (6, 13):
    p.add(line([x0, 91, x0 + 11, 30], 2.4), hair)
for k in range(8):
    t = 0.08 + k * 0.115
    y = 91 - 61 * t
    p.add(line([6 + 11 * t + 1.2, y, 13 + 11 * t - 1.2, y], 2), hair)
# the princess, peeking out over her blanket
p.add(ell(40, 29.5, 13, 5), white)
p.add(blob([(29, 32), (29.5, 20), (40, 13.5), (50.5, 20), (51, 32)], 4), hair)
p.add(circ(40, 24.5, 8.2), skin)
p.add(blob([(31.6, 24), (33, 17.6), (40, 15.4), (47, 17.6), (48.4, 24), (44.6, 20.6), (40, 21.8), (35.4, 20.6)], 4), hair)
p.add(polyp([(34, 17.4), (33.2, 9.6), (36.8, 13.2), (40, 7.6), (43.2, 13.2), (46.8, 9.6), (46, 17.4)]), yel)
p.add(circ(40, 13.6, 1.6), pink)
p.add(blob([(36, 34), (40, 29.4), (50, 26.2), (62, 24.6), (74, 26), (79, 30.6), (78.5, 34.6), (60, 35.4), (40, 35.4)], 4), pink)
for x, y in [(56, 30.6), (69, 30.6)]:
    p.add(heart(x, y, 6), white)
for x, y in [(49.6, 27.8), (54.6, 26.8)]:
    p.add(circ(x, y, 2.4), skin)
for sx in (-1, 1):
    p.dec(ell(40 + sx * 3.2, 24.4, 1.3, 1.7), INK)
    p.dec(circ(40 + sx * 3.2 - 0.4, 23.8, 0.5), "#FFFFFF")
    p.dec(line(flat(arc(40 + sx * 3.2, 21.6, 1.6, 0.6, 200, 340, 5)), 0.45), INK)
    p.dec(ell(40 + sx * 5.4, 27.4, 1.5, 0.9), "#FF9AA8")
p.dec(ell(40, 29.1, 0.9, 0.7), "#8E2F45")
for x, y in [(49.6, 27.8), (54.6, 26.8)]:
    for dx in (-0.8, 0.8):
        p.dec(line([x + dx, y - 1.2, x + dx, y + 0.4], 0.3), "#C98E6B")
pics.append(p)

# ---------- Princess and Pony ----------
def pony(p, cx, cy, s, c, d=1, walk=False, small=False):
    """A pony centred on its body at (cx, cy), facing right (d=1) or left (d=-1), about 46*s wide and 46*s tall.
    c maps coat, coat2 (far legs), hoof, blush, saddle and mane (a list of paint numbers), and optionally eyering, a
    deco color around the eye for a dark coat. small=True (for s below
    about 0.8) draws the blush as a detail in the blush paint's color."""
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    mane = c["mane"]
    far_back, far_front = [(-6, 3), (-5.8, 10), (-5.8, 15.5)], [(8.5, 3), (9, 10), (9.2, 15.5)]
    near_back, near_front = [(-10, 4), (-10.4, 10), (-10.4, 15.8)], [(5.2, 4), (5.4, 10), (5.4, 15.8)]
    if walk:
        near_front = [(6, 4), (9.5, 8.5), (8.2, 12.6)]
        far_back = [(-6, 3), (-8.4, 9.4), (-9.6, 15)]
    def leg(pts, col, w):
        p.add(line(flat(P(pts)), w * s), c[col])
        (a0, b0), (a1, b1) = pts[-2], pts[-1]
        rot = math.degrees(math.atan2(b1 - b0, a1 - a0)) - 90
        hw, hh = (2.6, 1.6) if small else (2.2, 1.25)
        p.add(E(a1 + 0.6 * math.cos(math.radians(rot + 90)), b1 + 0.6 * math.sin(math.radians(rot + 90)), hw, hh, rot), c["hoof"])
    leg(far_back, "coat2", 3.6)
    leg(far_front, "coat2", 3.6)
    for k, (a, b, rx, ry, rot) in enumerate([(-14.5, -3.5, 4.4, 2.8, -15), (-17, 0.5, 4.6, 2.8, 60), (-17.6, 5.4, 4.4, 2.7, 85),
                                              (-16.8, 10, 3.8, 2.4, 100)]):
        p.add(E(a, b, rx, ry, rot), mane[k % len(mane)])
    p.add(E(0, 0, 13, 9), c["coat"])
    leg(near_back, "coat", 3.8)
    leg(near_front, "coat", 3.8)
    p.add(blob(P([(5, -4), (7.5, -10), (11, -14), (16, -12), (14, -5), (10, 2)])), c["coat"])
    p.add(E(14, -17, 7.5, 6.6, 10), c["coat"])
    p.add(E(19.4, -13.4, 5, 4.2, 25), c["coat"])
    for a in (0, 3.2):
        p.add(polyp(P([(9.6 + a, -22), (9.2 + a, -28), (12.8 + a, -23)])), c["coat"])
    p.dec(polyp(P([(10.2, -22.8), (9.9, -26.6), (12, -23.3)])), p.colors[c["blush"] - 1])
    for k, (a, b, rx, ry, rot) in enumerate([(9.4, -20.6, 3.8, 2.6, -40), (7.6, -16.5, 4, 2.7, -65), (6.4, -12.2, 4, 2.6, -75),
                                              (5.6, -8, 3.6, 2.4, -80)]):
        p.add(E(a, b, rx, ry, rot), mane[k % len(mane)])
    p.add(E(14.2, -22, 3, 1.8, -10), mane[1 % len(mane)])
    p.add(blob(P([(-7, -8.6), (0, -9.4), (6, -8), (6.6, -1), (0, 1), (-7.6, -1)]), 4), c["saddle"])
    if small: p.dec(E(17.4, -14, 1.6, 1.05, 20), p.colors[c["blush"] - 1])
    else: p.add(E(17.4, -14, 1.6, 1.05, 20), c["blush"])
    if "eyering" in c: p.dec(E(15.4, -17.6, 1.7, 2.1, 10), c["eyering"])
    p.dec(E(15.4, -17.6, 1.2, 1.6, 10), INK)
    p.dec(circ(X(15.05), Y(-18.2), 0.45 * s), "#FFFFFF")
    p.dec(E(23.2, -12.6, 0.5, 0.7, 30), "#5B3A4A")
    p.dec(line(flat(P(arc(20.2, -11.6, 1.8, 1.2, 30, 140, 6))), 0.4 * s), "#5B3A4A")

def rider(p, cx, cy, s, c, d=1, small=False):
    """A princess riding the pony drawn by pony(p, cx, cy, s, ...), facing the same way. c maps hair, skin, dress, dress2,
    crown, gem and shoe. Her reins go to the pony's mouth. small=True draws her crown's gem as a detail."""
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(blob(P([(-2.6, -31), (-7, -27), (-8.4, -20), (-9.4, -12), (-5, -13.6), (-3.4, -22)]), 4), c["hair"])
    p.add(blob(P([(-4.6, -13), (2.4, -13), (6.4, -6), (8.4, 2.6), (3.6, 5.2), (-2.6, 6), (-9, 4.6), (-10, -2), (-7.4, -8)]), 4), c["dress"])
    p.add(blob(P([(-9.4, 1.2), (-2.6, 2.6), (3.6, 1.8), (8.6, -0.4), (8.4, 2.6), (3.6, 5.2), (-2.6, 6), (-9, 4.6)]), 3), c["dress2"])
    p.add(E_(X(5.6), Y(6.4), 2.5 * s, 1.3 * s, 10 * d), c["shoe"])
    p.add(blob(P([(-4.6, -21.4), (1.8, -21.4), (2.6, -16), (2.6, -12.4), (-4.8, -12.4), (-5, -16)]), 4), c["dress"])
    p.add(rect(min(X(-2.4), X(-0.2)), Y(-23.6), 2.2 * s, 3 * s), c["skin"])
    p.add(line(flat(P([(0.4, -19.2), (3.6, -15), (8.2, -14.4)])), 2.1 * s), c["skin"])
    p.add(circ(X(8.6), Y(-14.4), 1.4 * s), c["skin"])
    p.add(ell(X(0.6), Y(-19.6), 2.6 * s, 2.2 * s), c["dress2"])
    p.add(circ(X(-1), Y(-27.4), 4.8 * s), c["skin"])
    p.add(blob(P([(-6, -27), (-5.4, -31.2), (-1.4, -33), (2.6, -32), (4.2, -29), (1, -30), (-2.4, -28.6)]), 4), c["hair"])
    p.add(polyp(P([(-4, -31.6), (-4.8, -35.6), (-2.6, -33.8), (-1, -37.2), (0.8, -33.8), (2.8, -35.4), (2.4, -31.6)])), c["crown"])
    if small: p.dec(circ(X(-1), Y(-32.4), 0.8 * s), p.colors[c["gem"] - 1])
    else: p.add(circ(X(-1), Y(-32.4), 0.8 * s), c["gem"])
    p.dec(line(flat(P([(9, -14.2), (14, -13.4), (19.6, -12.4)])), 0.35 * s), "#6E4A36")
    p.dec(ell(X(1.2), Y(-27.6), 0.6 * s, 0.85 * s), INK)
    p.dec(ell(X(-1.8), Y(-27.6), 0.6 * s, 0.85 * s), INK)
    p.dec(ell(X(2.2), Y(-25.4), 0.9 * s, 0.55 * s), "#FF9AA8")
    p.dec(line(flat(P(arc(0.2, -25.6, 1.3, 0.9, 20, 160, 6))), 0.35 * s), "#8E2F45")
E_ = ell

def far_castle(p, cx, base, s, wall, roof, flag):
    """A small castle on a hill, about 30*s wide, standing on y = base."""
    for x, top, w in [(-10, -16, 5), (10, -16, 5), (0, -21, 6)]:
        p.add(rect(cx + (x - w / 2) * s, base + top * s, w * s, -top * s), wall)
        p.add(polyp([(cx + (x - w / 2 - 1) * s, base + top * s + 0.2), (cx + x * s, base + (top - 8) * s), (cx + (x + w / 2 + 1) * s, base + top * s + 0.2)]), roof)
        p.dec(line([cx + x * s, base + (top - 8) * s, cx + x * s, base + (top - 11) * s], 0.3), "#6B5A8E")
        p.add(polyp([(cx + x * s, base + (top - 11.2) * s), (cx + (x + 3.4) * s, base + (top - 10.2) * s), (cx + x * s, base + (top - 9.2) * s)]), flag)
    p.add(rect(cx - 8 * s, base - 10 * s, 16 * s, 10 * s), wall)
    for k in range(5):
        p.add(rect(cx + (-8 + k * 3.6) * s, base - 12 * s, 1.8 * s, 2.2 * s), wall)
    p.add(rect(cx - 2 * s, base - 6 * s, 4 * s, 6 * s), roof)
    p.add(circ(cx, base - 6 * s, 2 * s), roof)

p = Pic("princess-pony", "Princess and Pony", 4, 9, 480)
sky = p.pal("#A8D8FF", "#D4EEFF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
far = p.pal("#A9D6B5")
wall = p.pal("#F4EAFF")
purple = p.pal("#B77BF0")
meadow = p.pal("#A8E07E", "#8CCF6A")
coat = p.pal("#E4E0EE", "#CBC5DB")
lav = p.pal("#D9C2FF")
hoof = p.pal("#6E5A8A")
pink = p.pal("#FF8FB8")
skin = p.pal("#D9A47E")
hair = p.pal("#2B2230")
coral = p.pal("#FF7A6B", "#FFB3A7")
p.add(rect(0, 0, 100, 60), band=bline(sky, 2, 0, 10, 0, 50, 0.03))
p.add(circ(16, 15, 8), yel)
for cx, cy, sc in [(48, 12, 1), (84, 20, 0.8)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 52), (12, 44), (30, 46), (44, 50), (60, 47), (80, 50), (104, 45), (104, 66), (-4, 66)]), far)
far_castle(p, 22, 46.5, 0.8, wall, purple, pink)
p.add(blob([(-4, 62), (20, 57), (46, 60), (72, 56), (104, 59), (104, 104), (-4, 104)]), band=bline(meadow, 2, 0, 58, 0, 96, 0.04))
p.add(blob([(60, 106), (66, 86), (76, 76), (88, 68), (98, 62), (108, 60), (108, 80), (96, 81), (87, 90), (81, 106)], 4), wall)
pony(p, 50, 66, 1.3, dict(coat=coat, coat2=coat + 1, hoof=hoof, blush=pink, saddle=pink, mane=[purple, lav]), walk=True)
rider(p, 50, 66, 1.3, dict(hair=hair, skin=skin, dress=coral, dress2=coral + 1, crown=yel, gem=pink, shoe=purple))
rnd = random.Random(5)
for k, (x, y) in enumerate([(6, 70), (14, 82), (8, 93), (22, 92), (30, 80), (40, 95), (90, 92), (94, 80), (84, 97), (26, 68), (68, 96)]):
    c = [pink, yel, white, lav][k % 4]
    p.dec(line([x, y + 1.5, x + rnd.uniform(-0.6, 0.6), y + 5.5], 0.6), "#5E9E4A")
    flower(p, x, y, 1.6, 2, [c], yel if c != yel else pink, 1.2)
for x, y in [(36, 30), (40, 26), (78, 34)]:
    p.dec(line(flat(arc(x - 1.1, y, 1.1, 0.8, 200, 340, 6)) + flat(arc(x + 1.1, y, 1.1, 0.8, 200, 340, 6)), 0.4), "#6A5E8A")
pics.append(p)

# ---------- Skating Princesses ----------
def skater(p, cx, y0, s, c, hands, kick=1, puffs=False, braid=False):
    """A princess on ice skates seen from the front, about 46*s tall, her crown tip at (cx, y0). hands are the two places
    (left, right) her mittens reach to; kick=1 or -1 says which foot she lifts. c maps hair, skin, coat, coat2, fur,
    scarf, tights, boot, crown and gem, and blade (a deco color); puffs gives her two round buns, braid a long braid."""
    X = lambda a: cx + a * s
    Y = lambda b: y0 + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    if braid:
        for k in range(5):
            p.add(ell(X(5.8 + k * 0.5), Y(16 + k * 3.2), 2.2 * s, 2 * s, 20), c["hair"])
    else:
        p.add(blob(P([(-6, 6), (0, 3.4), (6, 6), (7, 14), (7.6, 21), (3, 19), (-3, 19), (-7.6, 21), (-7, 14)]), 4), c["hair"])
    if puffs:
        for sx in (-1, 1):
            p.add(circ(X(sx * 6.4), Y(4.6), 4 * s), c["hair"])
    # legs and skates
    for sx in (-1, 1):
        if sx == kick:
            leg = [(2.4 * sx, 33), (6 * sx, 38.4), (10.6 * sx, 41.2)]
            foot = (11.6 * sx, 41.6)
            rot = -20 * sx
        else:
            leg = [(2.4 * sx, 33), (2.4 * sx, 38), (2.2 * sx, 43)]
            foot = (2.6 * sx, 43.8)
            rot = 0
        p.add(line(flat(P(leg)), 2.6 * s), c["tights"])
        fx, fy = foot
        p.add(ell(X(fx), Y(fy), 2.6 * s, 1.7 * s, rot), c["boot"])
        a = math.radians(rot)
        bx, by = X(fx) + 2.2 * s * math.sin(-a), Y(fy) + 2.2 * s * math.cos(a)
        p.dec(line([bx - 3 * s * math.cos(a), by - 3 * s * math.sin(a), bx + 3 * s * math.cos(a), by + 3 * s * math.sin(a)], 0.8 * s), c["blade"])
    # coat with a fur hem
    p.add(blob(P([(-4.4, 22), (4.4, 22), (8.6, 28), (11.6, 33), (0, 34.4), (-11.6, 33), (-8.6, 28)]), 4), c["coat"])
    p.add(blob(P([(-12, 32), (0, 33.6), (12, 32), (12.2, 35.2), (0, 36.8), (-12.2, 35.2)]), 3), c["fur"])
    p.add(blob(P([(-4.6, 15.6), (4.6, 15.6), (4.8, 19.5), (4.4, 23), (-4.4, 23), (-4.8, 19.5)]), 4), c["coat2"])
    p.add(rect(X(-0.8), Y(18), 1.6 * s, 15 * s), c["coat2"], inside=blob(P([(-4.4, 22), (4.4, 22), (8.6, 28), (11.6, 33), (0, 34.4), (-11.6, 33), (-8.6, 28)]), 4))
    for k, (hx, hy) in enumerate(hands):
        sx = -1 if k == 0 else 1
        sh = (X(4 * sx), Y(17.4))
        p.add(line([sh[0], sh[1], hx, hy], 2.6 * s), c["coat2"])
        p.add(circ(hx, hy, 1.9 * s), c["scarf"])
    p.add(blob(P([(-4.6, 14.2), (0, 15), (4.6, 14.2), (4.8, 17.4), (0, 18.4), (-4.8, 17.4)]), 3), c["scarf"])
    p.add(blob(P([(1.2, 17), (4.4, 17), (5.4, 24), (2.4, 24.4)]), 3), c["scarf"])
    p.add(circ(X(0), Y(9.2), 5.8 * s), c["skin"])
    p.add(blob(P([(-6.1, 9.8), (-5.4, 5.2), (-2.4, 3.2), (2.4, 3.2), (5.4, 5.2), (6.1, 9.8), (3.8, 6.4), (0.4, 6.8), (-3.6, 6.2)]), 4), c["hair"])
    p.add(polyp(P([(-3.8, 4.4), (-4.2, 0.4), (-1.8, 2.4), (0, -0.6), (1.8, 2.4), (4.2, 0.4), (3.8, 4.4)])), c["crown"])
    p.add(circ(X(0), Y(2.6), 0.95 * s), c["gem"])
    for sx in (-1, 1):
        p.dec(ell(X(3.4 * sx), Y(11.4), 1.2 * s, 0.8 * s), "#FF9AA8")
        p.dec(ell(X(2.2 * sx), Y(9.2), 0.65 * s, 0.9 * s), INK)
        p.dec(circ(X(2.2 * sx - 0.25), Y(8.8), 0.25 * s), "#FFFFFF")
    p.dec(line(flat(P(arc(0, 11.4, 1.6, 1.2, 20, 160, 8))), 0.4 * s), "#8E2F45")
    for k in range(3):
        p.dec(line(flat(P([(-11 + k * 4, 34.4), (-11 + k * 4 + 0.6, 35.6)])), 0.3 * s), "#B9C2D9")

p = Pic("skating-princesses", "Skating Princesses", 5, 8, 600)
sky = p.pal("#5FA8E8", "#80BDF0", "#A6D3F6", "#CDE7FA")
sun = p.pal("#FFF4C9", "#FFE38F")
white = p.pal("#FFFFFF")
cloud = p.pal("#E6F1FB")
mount = p.pal("#C9D6F0", "#ADBDE4")
wall = p.pal("#FFF3E6", "#F2DCC8")
roof = p.pal("#E8607A", "#C9445F")
snow = p.pal("#EEF4FC", "#DCE7F6", "#C9D8EF")
pine = p.pal("#4F9E7C", "#3A8563")
trunk = p.pal("#8A5A44")
ice = p.pal("#D4F0FA", "#B4E1F4", "#94CFEC")
gold = p.pal("#FFC94A")
skin = p.pal("#7A4A32", "#FBD9C2", "#C98E6B")
hair = p.pal("#2B2230", "#E07A3A", "#5A3A2A")
coat = p.pal("#FF7FAE", "#E05C93")
coat2 = p.pal("#A77BF0", "#8458D6")
coat3 = p.pal("#3FBFAE", "#2A9C8C")
scarf = p.pal("#FFD84D", "#FF9A3C")
tights = p.pal("#4B3F6B")
p.add(rect(0, 0, 100, 60), band=bline(sky, 4, 0, 0, 0, 40, 0.03))
p.add(circ(84, 13, 8), band=bradial(sun, 2, 84, 13, 2, 8))
for cx, cy, sc in [(14, 11, 1), (68, 6, 0.75)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
    p.add(ell(cx, cy + 4.4 * sc, 10 * sc, 2 * sc), cloud)
p.add(polyp([(-2, 52), (-2, 38), (12, 30), (24, 37), (38, 28), (52, 38), (64, 31), (78, 39), (90, 29), (102, 36), (102, 52)]), mount)
for a, b, c2 in [((12, 30), (7, 33), (17, 33.4)), ((38, 28), (33, 31.4), (43, 32)), ((64, 31), (59.6, 34), (68.6, 34.4)), ((90, 29), (85, 32.4), (95, 32.6))]:
    p.add(polyp([a, b, (b[0] + 2.4, b[1] - 0.8), ((b[0] + c2[0]) / 2, c2[1] + 1), (c2[0] - 2.4, c2[1] - 0.8), c2]), white)
for top, l, r in [((38, 28), (43, 32), (52, 38)), ((90, 29), (95, 32.6), (102, 36))]:
    p.add(polyp([top, l, r, (r[0] - 4, r[1] + 4), (l[0] - 2, l[1] + 4)]), mount + 1)
# the castle on its hill
p.add(blob([(-4, 54), (10, 46), (30, 44), (50, 47), (70, 48), (90, 45), (104, 47), (104, 64), (-4, 64)]), snow)
for x, top, w in [(27, 24, 6), (57, 24, 6), (35, 19, 6.5), (49, 19, 6.5), (42, 16, 7)]:
    p.add(rect(x - w / 2, top, w, 46 - top), band=bline(wall, 2, x - w / 2, 0, x + w / 2, 0))
    p.add(polyp([(x - w / 2 - 1.2, top + 0.3), (x, top - w * 1.3), (x + w / 2 + 1.2, top + 0.3)]), band=bline(roof, 2, x - w / 2, 0, x + w / 2, 0))
    p.add(blob([(x - w / 2 - 1.2, top + 0.4), (x, top - 1.6), (x + w / 2 + 1.2, top + 0.4), (x, top + 1.8)], 3), white)
    p.add(rect(x - 1.1, top + 5, 2.2, 3.6), gold)
    p.add(circ(x, top + 5, 1.1), gold)
    p.dec(line([x, top - w * 1.3, x, top - w * 1.3 - 3.6], 0.35), "#7A5A6A")
    p.dec(line([x, top - w * 1.3 - 3.4, x, top - w * 1.3 - 6], 0.35), "#7A5A6A")
    p.add(polyp([(x, top - w * 1.3 - 6.4), (x + 6, top - w * 1.3 - 4.4), (x, top - w * 1.3 - 2.4)]), scarf)
p.add(rect(28, 34, 28, 12), band=bline(wall, 2, 28, 0, 56, 0))
for k in range(7):
    p.add(rect(28 + k * 4.2, 32, 2.4, 2.2), wall)
p.add(blob([(27.4, 34.2), (35, 33), (42, 34), (49, 33), (56.6, 34.2), (49, 35.6), (42, 35.4), (35, 35.6)], 3), white)
p.add(rect(38.6, 38.6, 6.8, 7.6), roof + 1)
p.add(circ(42, 38.6, 3.4), roof + 1)
for x in (31.6, 52.4):
    p.add(rect(x - 1.1, 38, 2.2, 3.4), gold)
# snowy ground, pines and the frozen lake
p.add(blob([(-4, 50), (16, 52), (40, 47.4), (62, 49), (84, 47), (104, 50), (104, 104), (-4, 104)]), snow)
def snowy_pine(x, base, h, w):
    p.add(rect(x - w * 0.12, base - h * 0.1, w * 0.24, h * 0.16), trunk)
    for k in range(3):
        b = base - h * 0.08 - k * h * 0.26
        tw = w * (1 - k * 0.22)
        tt = b - h * 0.42
        p.add(polyp([(x - tw / 2, b), (x, tt), (x + tw / 2, b)]), pine + (k % 2))
        p.add(polyp([(x - tw * 0.24, tt + (b - tt) * 0.44), (x, tt), (x + tw * 0.24, tt + (b - tt) * 0.44), (x + tw * 0.08, tt + (b - tt) * 0.36),
                     (x, tt + (b - tt) * 0.48), (x - tw * 0.08, tt + (b - tt) * 0.36)]), white)
for x, base, h, w in [(5, 66, 30, 13), (15, 60, 20, 9), (68, 57, 14, 7), (78, 58, 18, 8), (94, 66, 30, 13)]:
    snowy_pine(x, base, h, w)
p.add(ell(50, 77, 50, 14.5), band=bradial(ice, 3, 50, 75, 6, 46))
for x, y, w in [(16, 72, 7), (84, 74, 6), (30, 87, 6), (68, 88, 8), (50, 66, 6)]:
    p.dec(line([x - w / 2, y, x + w / 2, y - 0.6], 0.5), "#FFFFFF")
p.add(blob([(-4, 90), (10, 87), (24, 92), (44, 94.4), (62, 93), (80, 90), (92, 86), (104, 88), (104, 104), (-4, 104)]), snow + 1)
p.add(blob([(-4, 96), (20, 94), (46, 98), (72, 95.4), (104, 96), (104, 104), (-4, 104)]), snow + 2)
for x, y, r in [(6, 90, 4.6), (12, 92, 3.6), (90, 89, 4.6), (96, 91, 3.4)]:
    p.add(circ(x, y, r), white)
# three princesses holding hands
xs, y0, s = [26, 50, 74], 37, 1.05
hand_l = (xs[0] + 13, 52.2)
hand_r = (xs[1] + 12, 52.2)
skater(p, xs[0], y0, s, dict(hair=hair, skin=skin, coat=coat, coat2=coat + 1, fur=white, scarf=scarf, tights=tights, boot=white,
                             blade="#8E97B0", crown=gold, gem=coat2), [(xs[0] - 12.4, 47), hand_l], kick=-1, puffs=True)
skater(p, xs[1], y0 - 1.5, s, dict(hair=hair + 1, skin=skin + 1, coat=coat2, coat2=coat2 + 1, fur=white, scarf=coat, tights=tights,
                                   boot=white, blade="#8E97B0", crown=gold, gem=coat), [hand_l, hand_r], kick=1)
skater(p, xs[2], y0, s, dict(hair=hair + 2, skin=skin + 2, coat=coat3, coat2=coat3 + 1, fur=white, scarf=scarf + 1, tights=tights,
                             boot=white, blade="#8E97B0", crown=gold, gem=coat), [hand_r, (xs[2] + 12.4, 47)], kick=1, braid=True)
for x0, y in [(6, 82), (12, 85)]:
    p.dec(line(flat(smooth([(x0, y), (x0 + 6, y + 0.8), (x0 + 12, y + 0.2)], False, 3)), 0.35), "#FFFFFF")
rnd = random.Random(11)
for x, y, R1 in [(6, 22, 2.6), (30, 6, 2.4), (72, 16, 2.6), (96, 22, 2.4), (4, 42, 2.4), (62, 40, 2.2), (96, 50, 2.4), (22, 30, 2.2)]:
    p.add(snowflake(x, y, R1, rnd.uniform(0, 30)), white)
pics.append(p)

# ---------- Royal Parade ----------
def fan(p, x, y, s, skin, hair, shirt, arm=1, style=0, hand=None):
    """Someone in the crowd, head and shoulders, cheering: head centre (x, y), about 10*s across. arm=1 or -1 raises
    their right or left arm (0 for none), up to hand if given. style 0 is short hair, 1 long hair, 2 two puffs, 3 a cap of
    curls."""
    if style == 1:
        p.add(blob([(x - 4.4 * s, y - 1), (x, y - 4.6 * s), (x + 4.4 * s, y - 1), (x + 4.8 * s, y + 6 * s), (x - 4.8 * s, y + 6 * s)], 4), hair)
    if style == 2:
        for sx in (-1, 1):
            p.add(circ(x + sx * 4.2 * s, y - 2.6 * s, 2.6 * s), hair)
    if arm:
        hx, hy = hand or (x + arm * 8 * s, y - 6 * s)
        p.add(line([x + arm * 4.6 * s, y + 6 * s, x + arm * 6.6 * s, y + 2 * s, hx, hy], 2.4 * s), shirt)
        p.add(circ(hx, hy, 1.6 * s), skin)
    p.add(blob([(x - 9.4 * s, 104), (x - 8 * s, y + 7.6 * s), (x - 3 * s, y + 5 * s), (x + 3 * s, y + 5 * s), (x + 8 * s, y + 7.6 * s),
                (x + 9.4 * s, 104)], 4), shirt)
    p.add(circ(x, y, 4 * s), skin)
    if style == 3:
        p.add(blob([(x - 4.4 * s, y + 0.4 * s), (x - 4.6 * s, y - 3 * s), (x, y - 5.4 * s), (x + 4.6 * s, y - 3 * s), (x + 4.4 * s, y + 0.4 * s),
                    (x + 2.6 * s, y - 1.6 * s), (x, y - 2.2 * s), (x - 2.6 * s, y - 1.6 * s)], 4), hair)
    else:
        p.add(blob([(x - 4.3 * s, y + 0.6 * s), (x - 3.6 * s, y - 3 * s), (x, y - 4.5 * s), (x + 3.6 * s, y - 3 * s), (x + 4.3 * s, y + 0.6 * s),
                    (x + 2.4 * s, y - 1.6 * s), (x - 1, y - 1.2 * s)], 4), hair)
    for sx in (-1, 1):
        p.dec(circ(x + sx * 1.5 * s, y + 0.3 * s, 0.55 * s), INK)
        p.dec(ell(x + sx * 2.5 * s, y + 1.6 * s, 0.8 * s, 0.5 * s), "#FF8FA0")
    p.dec(polyp(arc(x, y + 1.5 * s, 1.5 * s, 1.3 * s, 0, 180, 8)), "#8E2F45")

p = Pic("royal-parade", "Royal Parade", 6, 6.5, 800)
sky = p.pal("#7FC4F2", "#9DD2F5", "#BCE0F8", "#D9EEFB")
white = p.pal("#FFFFFF")
pink = p.pal("#FF8FB8")
yel = p.pal("#FFD84D")
mint = p.pal("#7ED9A6")
blue = p.pal("#7EC8FF")
purple = p.pal("#B77BF0")
wall = p.pal("#FFF1DC", "#F1DCBE")
tower = p.pal("#FFE6EE", "#F5CCDA")
roof = p.pal("#8E6BD8", "#7352C0")
inside = p.pal("#5B4A7A")
gold = p.pal("#FFC94A", "#E09F1F")
red = p.pal("#E8394D")
navy = p.pal("#3E6FC4")
road = p.pal("#D9DEEB", "#C3CAE0", "#AEB7D4")
coatw = p.pal("#FFFFFF", "#ECE7F7")
chest = p.pal("#C98A5A", "#A86E44")
black = p.pal("#4B4458", "#3A3446")
cream = p.pal("#FFE9B0")
hoof = p.pal("#6E5A8A")
skin = p.pal("#7A4A32", "#F3CFAE", "#D9A47E", "#A86B4C")
hair = p.pal("#2B2230", "#C0582E", "#5A3A2A", "#E8B04A")
gownA = p.pal("#FFB84D", "#FFDDA0")
gownB = p.pal("#C9A7F5")
gownC = p.pal("#3FBFAE", "#A8EBDD")
p.add(rect(0, 0, 100, 40), band=bline(sky, 4, 0, 0, 0, 32, 0.03))
for cx, cy, sc in [(8, 21, 0.7), (92, 21, 0.7), (50, 8, 0.6)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
# the castle wall, towers and gate
p.add(rect(0, 33, 100, 25), band=bline(wall, 2, 0, 33, 0, 70))
for k in range(15):
    p.add(rect(1 + k * 7, 30, 4, 3.4), wall)
for x in (25, 75):
    p.add(rect(x - 7.5, 22, 15, 36), band=bline(tower, 2, x - 7.5, 0, x + 7.5, 0))
    p.add(polyp([(x - 9, 22.4), (x, 10), (x + 9, 22.4)]), band=bline(roof, 2, x - 9, 0, x + 9, 0))
    p.add(rect(x - 2, 26, 4, 5.4), gold)
    p.add(circ(x, 26, 2), gold)
p.add(rect(37, 21, 26, 37), band=bline(wall, 2, 37, 0, 63, 0))
for k in range(4):
    p.add(rect(37 + k * 7.2, 17.6, 4, 3.6), wall)
gate = blob([(41.5, 58), (41.5, 38), (44, 32.6), (50, 30.4), (56, 32.6), (58.5, 38), (58.5, 58)], 4)
p.add(gate, gold + 1)
gin = blob([(43.4, 58), (43.4, 38.6), (45.4, 34.4), (50, 32.6), (54.6, 34.4), (56.6, 38.6), (56.6, 58)], 4)
p.add(gin, inside)
for k in range(5):
    p.dec(dict(line([44 + k * 3, 32, 44 + k * 3, 39], 0.5), **{"in": gin}), "#E09F1F")
p.dec(dict(line([43, 38.6, 57, 38.6], 0.6), **{"in": gin}), "#E09F1F")
p.add(heart(50, 25.4, 6), red)
for x, c in [(9, red), (91, navy), (33.5, navy), (66.5, red)]:
    p.add(polyp([(x - 3.2, 35), (x + 3.2, 35), (x + 3.2, 50), (x, 47), (x - 3.2, 50)]), c)
    p.add(rect(x - 3.8, 34, 7.6, 1.6), gold)
    p.add(rstar(x, 41, 2.4, 1.1), gold)
# bunting across the top
for g, (y0, sag) in enumerate([(1.5, 7)]):
    pts = [(x, y0 + sag * math.sin(math.pi * x / 100)) for x in range(0, 101, 2)]
    p.dec(line(flat(pts), 0.5), "#6B5A8E")
    cols = [pink, yel, mint, blue, purple]
    for k in range(13):
        x = 3.6 + k * 7.7
        y = y0 + sag * math.sin(math.pi * x / 100)
        dy = sag * math.pi / 100 * math.cos(math.pi * x / 100)
        p.add(polyp([(x - 2.8, y - 2.8 * dy), (x + 2.8, y + 2.8 * dy), (x, y + 6.2)]), cols[k % 5])
# the road
p.add(rect(0, 57, 100, 43), band=bline(road, 3, 0, 57, 0, 92, 0.02))
rnd = random.Random(31)
for r in range(6):
    y = 61 + r * 5
    x = -3 + (r % 2) * 4
    while x < 100:
        w = rnd.uniform(5, 8)
        p.dec(line(flat(arc(x + w / 2, y, w / 2, 1.6, 200, 340, 6)), 0.3), "#9AA3C2")
        x += w + 1.6
# the parade, front of the line first
CY, S = 66, 0.62
pony(p, 85, CY, S, dict(coat=black, coat2=black + 1, hoof=hoof, blush=pink, saddle=yel, mane=[pink, purple], eyering="#FFFFFF"), small=True)
rider(p, 85, CY, S, dict(hair=hair + 2, skin=skin + 2, dress=gownC, dress2=gownC + 1, crown=gold, gem=red, shoe=purple), small=True)
p.dec(line([85 - 9 * S, CY - 4 * S, 85 - 9 * S, 22], 0.5), "#8A5A44")
p.add(polyp([(85 - 9 * S, 22), (85 - 9 * S + 10, 24.8), (85 - 9 * S, 28)]), pink)
p.add(line([49, CY - 0.6, 58, CY], 1.3), gold + 1)
pony(p, 62, CY, S, dict(coat=chest, coat2=chest + 1, hoof=hoof, blush=pink, saddle=red, mane=[cream]), walk=True, small=True)
# the little carriage, with a princess waving
D = CY - 69.5
P = lambda pts: [(x, y + D) for x, y in pts]
p.add(circ(40, 52 + D, 3.6), hair + 1)
p.add(blob(P([(35.2, 52), (34.4, 58), (36, 62), (40, 60), (44, 62), (45.6, 58), (44.8, 52)]), 4), hair + 1)
p.add(blob(P([(36, 58), (44, 58), (45, 64), (35, 64)]), 3), gownB)
p.add(line(flat(P([(44, 59), (47.6, 54), (48.4, 48.6)])), 1.5), gownB)
p.add(circ(48.4, 47.6 + D, 1.2), skin + 1)
p.add(circ(40, 53.4 + D, 3.4), skin + 1)
p.add(blob(P([(36.4, 53), (37, 50), (40, 48.8), (43, 50), (43.6, 53), (41.6, 51.2), (38.4, 51.2)]), 4), hair + 1)
p.add(polyp(P([(37.4, 50), (37, 46.8), (38.8, 48.2), (40, 45.6), (41.2, 48.2), (43, 46.8), (42.6, 50)])), gold)
for sx in (-1, 1):
    p.dec(circ(40 + sx * 1.3, 53.4 + D, 0.45), INK)
    p.dec(ell(40 + sx * 2.2, 54.8 + D, 0.8, 0.5), "#FF9AA8")
p.dec(line(flat(P(arc(40, 55, 1, 0.7, 20, 160, 6))), 0.3), "#8E2F45")
p.add(blob(P([(29, 60), (34, 63), (46, 63), (51, 59), (53, 61), (50.5, 66), (48, 74), (32, 74), (29.6, 67)]), 4), pink)
p.add(blob(P([(29, 60), (34, 63), (46, 63), (51, 59), (51.6, 61.4), (46.6, 65), (34, 65), (29.4, 62.4)]), 3), gold)
p.add(heart(40, 68.6 + D, 5.6), white)
for x, y, r, w in [(34, 76 + D, 4.8, 1.3), (47, 76.6 + D, 4.2, 1.2)]:
    p.add(circ(x, y, r), white)
    p.add({"ring": [x, y, r, w]}, gold + 1)
    for k in range(5):
        a = math.radians(k * 72 - 90)
        p.add(line([x, y, x + (r - w / 2) * math.cos(a), y + (r - w / 2) * math.sin(a)], 0.8), gold + 1)
    p.add(circ(x, y, 1.7), gold)
pony(p, 14, CY, S, dict(coat=coatw, coat2=coatw + 1, hoof=hoof, blush=pink, saddle=purple, mane=[pink, purple, blue]), walk=True, small=True)
rider(p, 14, CY, S, dict(hair=hair, skin=skin, dress=gownA, dress2=gownA + 1, crown=gold, gem=blue, shoe=pink), small=True)
p.dec(line([14 - 9 * S, CY - 4 * S, 14 - 9 * S, 22], 0.5), "#8A5A44")
p.add(polyp([(14 - 9 * S, 22), (14 - 9 * S + 10, 24.8), (14 - 9 * S, 28)]), mint)
# the crowd, with balloons
for x, y, s, sk, hr, sh, arm, st, bal in [
        (5, 92, 0.85, skin + 3, hair, red, 1, 2, None), (16, 91, 1, skin + 1, hair + 3, navy, -1, 1, blue),
        (27, 92.5, 0.8, skin + 2, hair + 2, mint, 1, 0, None), (38, 92, 0.95, skin, hair, purple, 1, 3, pink),
        (50, 92.5, 0.8, skin + 1, hair + 1, yel, -1, 1, None), (61, 92, 0.95, skin + 3, hair + 2, pink, -1, 0, yel),
        (72, 92.5, 0.85, skin, hair, blue, 1, 2, None), (83, 91, 1, skin + 2, hair, gownC, 1, 1, purple),
        (95, 92.5, 0.8, skin + 1, hair + 3, red, -1, 0, None)]:
    hand = None
    if bal:
        hand = (x + arm * 6.4 * s, y - 6.4 * s)
        bx, by = hand[0] + arm * 1.2, hand[1] - 6.6
        p.dec(line(flat(smooth([hand, (bx - arm * 0.5, by + 4.4), (bx, by + 3.4)], False, 3)), 0.3), "#6B5A8E")
        p.add(ell(bx, by, 2.8, 3.3), bal)
        p.add(polyp([(bx - 0.9, by + 3.9), (bx + 0.9, by + 3.9), (bx, by + 3)]), bal)
        p.dec(ell(bx - 1, by - 1.2, 0.6, 1, 20), "#FFFFFF")
    fan(p, x, y, s, sk, hr, sh, arm, st, hand)
# confetti
rnd = random.Random(8)
cols = [pink, yel, mint, blue, purple, red]
for k, (x, y) in enumerate([(20, 14), (32, 10), (60, 14), (70, 20), (84, 12), (12, 30), (44, 15), (96, 30), (6, 44), (94, 44),
                            (24, 50), (52, 48), (70, 46), (58, 26)]):
    a = rnd.uniform(0, 180)
    if k % 2: p.add(ell(x, y, 1.6, 1, a), cols[k % 6])
    else: p.add(rstar(x, y, 2, 0.9, a, 3), cols[k % 6])
for k in range(30):
    x, y = rnd.uniform(2, 98), rnd.uniform(10, 84)
    a = rnd.uniform(0, math.pi)
    p.dec(line([x - 0.8 * math.cos(a), y - 0.8 * math.sin(a), x + 0.8 * math.cos(a), y + 0.8 * math.sin(a)], 0.7),
          ["#FF8FB8", "#FFD84D", "#7ED9A6", "#7EC8FF", "#B77BF0", "#E8394D"][k % 6])
pics.append(p)

if __name__ == "__main__":
    print("\n".join(q.js() for q in pics))
