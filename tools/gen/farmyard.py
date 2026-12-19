"""On the Farm shelf: a happy cow with a daisy by her ear, a little lamb in the meadow, a red tractor bringing in the
hay, a mother duck and her ducklings on the pond, the hen house at egg time and the pumpkin patch in autumn."""
import math
from shapes import *
from royal import INK, smile
from animals import hen, chick
from vehicles import wheel, puff_cloud, sun
from bugs import leaf_shape
from children import kid, ties
from forest import basket, put

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"


# ---------- Happy Cow ----------
p = Pic("cow-face", "Happy Cow", 1, 20, 240)
sky = p.pal("#BFE6FF")
grass = p.pal("#8ED16B")
white = p.pal("#FFFFFF")
black = p.pal("#45434F")
pink = p.pal("#FFB3C6")
yel = p.pal("#FFD447")
red = p.pal("#FF5A5F")
p.add(rect(0, 0, 100, 100), sky)
for cx, cy, sc in [(88, 10, 1.0), (10, 62, 0.8)]:
    for dx, dy, r in [(-6, 1.5, 4.2), (0, -1.5, 5.6), (6, 1.5, 4.2)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 72), (20, 67), (44, 70), (70, 66), (104, 70), (104, 104), (-4, 104)], 4), grass)
for x, y in [(6, 84), (93, 80), (12, 95), (88, 94)]:
    for k in range(5):
        p.dec(circ(*at(x, y, 1.5, -90 + k * 72), 1.1), WHITE)
    p.dec(circ(x, y, 0.9), "#FFD447")
# the neck, the collar and the bell
neck = blob([(28, 74), (72, 74), (76, 88), (80, 104), (20, 104), (24, 88)], 4)
p.add(neck, white)
p.add(blob([(65, 82), (76, 80), (82, 92), (82, 104), (70, 104), (66, 94)], 4), black, inside=neck)
p.add(tube([(18, 82.5), (50, 87.5), (82, 82.5)], [6, 6, 6])[0], red, inside=neck)
bell = blob([(45.5, 86.5), (54.5, 86.5), (56, 91.5), (59.5, 97.5), (50, 99), (40.5, 97.5), (44, 91.5)], 4)
p.add(bell, yel)
p.dec(line([41.5, 96.4, 58.5, 96.4], 0.6), "#D9A520")
p.dec(circ(50, 98.2, 1.8), "#B88A1E")
# the horns and the ears
for sx in (-1, 1):
    horn, _ = tube([(50 + sx * 11, 19), (50 + sx * 17, 12), (50 + sx * 18, 4)], [7, 5, 3.2])
    p.add(horn, yel)
    p.add(circ(50 + sx * 18, 4.4, 1.6), yel)
p.add(ell(17, 37, 14, 7, -22), black)
p.add(ell(18.5, 37.5, 9, 3.8, -22), pink)
p.add(ell(83, 37, 14, 7, 22), white)
p.add(ell(81.5, 37.5, 9, 3.8, 22), pink)
# the head, its patches and the muzzle
head = blob([(50, 13), (64, 14), (73, 21), (75, 34), (73, 50), (70, 62), (50, 66), (30, 62), (27, 50), (25, 34), (27, 21), (36, 14)], 5)
p.add(head, white)
p.add(blob([(56, 26), (66, 20), (77, 26), (78, 42), (72, 50), (62, 48), (56, 40)], 4), black, inside=head)
p.add(blob([(22, 16), (34, 9), (45, 13), (43, 22), (35, 27), (31, 37), (22, 40)], 4), black, inside=head)
p.add(ell(50, 68, 24, 13.5), pink)
# the daisy tucked in by the black ear
for k in range(8):
    px, py = at(19, 26, 5.4, k * 45 + 10)
    p.add(ell(px, py, 3.8, 2.4, k * 45 + 10), white)
p.add(circ(19, 26, 3.3), yel)
# the face
for sx in (-1, 1):
    ex = 50 + sx * 12
    p.dec(circ(ex, 40, 5.2), WHITE)
    p.dec({"ring": [ex, 40, 5.2, 0.5]}, INK)
    p.dec(ell(ex + sx * 0.6, 41, 3.2, 3.8), INK)
    p.dec(circ(ex + sx * 0.6 - 1.2, 39.4, 1.3), WHITE)
    p.dec(circ(ex + sx * 0.6 + 1.1, 42.4, 0.6), WHITE)
    p.dec(ell(50 + sx * 21, 54, 3.4, 2), BLUSH)
    p.dec(ell(50 + sx * 9, 64.5, 2.6, 3.6, sx * 15), "#D9708C")
    for k in range(3):
        a = -90 - sx * (30 + k * 22)
        p.dec(line(flat([at(ex, 40, 5.4, a), at(ex, 40, 7.2, a)]), 0.6), INK)
smile(p, 50, 72.5, 6, "#B54A5E", 0.8)
pics.append(p)


# ---------- Little Lamb ----------

def lamb(p, x, y, s, c, d=1):
    """A fluffy lamb standing side on with its hooves on y, facing right (d=1) or left (d=-1), the middle of its body
    at x; about 58*s long from its tail to its nose and 54*s tall. Its wool is a cloud of bumps. c maps wool, face
    (its face, ears and legs) and inner (inside its ears)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    for a in (-15, -6, 7, 16):
        p.add(blob(P([(a - 2.4, -20), (a + 2.4, -20), (a + 2.5, -1.4), (a + 1.6, 0), (a - 1.6, 0), (a - 2.5, -1.4)]), 3), c["face"])
        p.dec(line(flat(P([(a - 2.3, -2.2), (a + 2.3, -2.2)])), 0.45 * s), "#2E2A36")
    bumps = [(-24, -31, 5), (-21, -38, 6.5), (-12, -42.5, 7), (-1, -44, 7), (10, -42.5, 7), (19, -36, 6.5), (21, -27, 6.5),
             (16, -19, 6.5), (5, -16.5, 6.5), (-6, -16.5, 6.5), (-16, -18.5, 6.5), (-23, -24, 6)]
    for a, b, r in bumps:
        p.add(circ(X(a), Y(b), r * s), c["wool"])
    p.add(ell(X(-1), Y(-29), 21 * s, 13 * s), c["wool"])
    for a, b in [(-12, -30), (0, -34), (9, -27), (-3, -23), (-15, -36), (12, -35)]:
        p.dec(line(flat(P(arc(a, b, 2.6, 2.2, 200, 340, 6))), 0.45 * s), "#D9CFC0")
    # the ears, the head and the curl of wool on top of it
    p.add(ell(X(16.5), Y(-45), 7.6 * s, 3.6 * s, d * 25), c["face"])
    p.add(ell(X(17), Y(-45.2), 5 * s, 1.9 * s, d * 25), c["inner"])
    p.add(ell(X(26.5), Y(-40), 9.6 * s, 11 * s, -d * 18), c["face"])
    p.add(ell(X(37), Y(-47.5), 7.6 * s, 3.6 * s, -d * 25), c["face"])
    p.add(ell(X(36.5), Y(-47.7), 5 * s, 1.9 * s, -d * 25), c["inner"])
    for a, b, r in [(21, -50.5, 3.8), (26, -53, 4.4), (31, -51.5, 3.6)]:
        p.add(circ(X(a), Y(b), r * s), c["wool"])
    for a in (24.4, 31.6):
        p.dec(circ(X(a), Y(-42), 2.7 * s), WHITE)
        p.dec(circ(X(a + 0.4 * d), Y(-41.7), 1.8 * s), INK)
        p.dec(circ(X(a - 0.2 * d), Y(-42.6), 0.7 * s), WHITE)
    for a in (21.8, 34.6):
        p.dec(ell(X(a), Y(-36.4), 1.8 * s, 1.1 * s), BLUSH)
    p.dec(ell(X(29.4), Y(-34.4), 1.7 * s, 1.1 * s), "#2E2A36")
    p.dec(line(flat(P(arc(29.4, -33, 2.2, 1.5, 30, 150, 6))), 0.5 * s), "#FFC2D6")


p = Pic("little-lamb", "Little Lamb", 2, 18, 240)
sky = p.pal("#C9ECFF")
grass = p.pal("#9EDB7A")
wool = p.pal("#FFFBF2")
face = p.pal("#5A5266")
pink = p.pal("#FF9EC0")
yel = p.pal("#FFD447")
lilac = p.pal("#B98CF0")
p.add(rect(0, 0, 100, 100), sky)
for k in range(10):
    a = k * 36 + 10
    p.add(polyp([at(14, 14, 8, a - 11), at(14, 14, 13, a), at(14, 14, 8, a + 11)]), yel)
p.add(circ(14, 14, 8.6), yel)
for dx, dy, r in [(-6.5, 1.5, 4.6), (0, -1.5, 6.2), (6.5, 1.5, 4.6)]:
    p.add(circ(52 + dx, 10 + dy, r), wool)
p.add(rect(45.5, 11.5, 13, 4.5), wool)
p.add(blob([(-4, 66), (24, 62), (52, 65), (78, 61), (104, 64), (104, 104), (-4, 104)], 4), grass)
for x, y, c in [(10, 74, pink), (88, 72, lilac), (76, 93, pink), (16, 93, lilac), (50, 96, yel)]:
    p.dec(line([x, y + 3, x, y + 8], 0.6), "#5DAE5A")
    for k in range(5):
        p.add(circ(*at(x, y, 3.6, -90 + k * 72), 2.6), c)
    p.add(circ(x, y, 2.4), yel if c != yel else pink)
for x, y in [(30, 92), (64, 90), (94, 86), (4, 84)]:
    for k in (-1, 0, 1):
        p.dec(line([x + k * 1.4, y, x + k * 2.6, y - 3.4 + abs(k)], 0.5), "#6FBF5A")
lamb(p, 44, 86, 1.25, dict(wool=wool, face=face, inner=pink))
pics.append(p)


# ---------- Little Tractor ----------

def tractor(p, x, y, s, c, d=1, driver=False):
    """A farm tractor standing on y, facing right (d=1) or left (d=-1): a big back wheel (its middle at x) under the
    cab, a small front wheel, a hood with an exhaust pipe and a hitch at the back, about 60*s long and 50*s tall
    (63*s with its smoke). c maps body, tyre, hub, fender, roof, window, stripe, light, smoke and, for the driver,
    skin, hat and shirt; driver=True puts a farmer in a straw hat at the wheel, small enough to leave a band of window
    round them that is still big enough to tap at s = 0.5."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    # the hitch, the cab, the body and the hood
    p.add(bar(X(-11), Y(-12), X(-20), Y(-11), 2.6 * s), c["tyre"])
    p.add(circ(X(-20), Y(-11), 2.2 * s), c["tyre"])
    p.add(blob(P([(-12, -46), (9, -46), (10, -24), (13, -13), (-12, -13)]), 2), c["body"])
    p.add(blob(P([(8, -29.5), (35, -29.5), (40.5, -27), (42, -20), (41, -11), (8, -11)]), 3), c["body"])
    p.add(polyp(P([(20, -22.5), (41.6, -22.5), (41.8, -18.5), (20, -18.5)])), c["stripe"])
    p.add(blob(P([(39.4, -25), (43, -24), (43.2, -12.5), (39.4, -12)]), 2), c["tyre"])
    for b in (-21.5, -18.5, -15.5):
        p.dec(line(flat(P([(40.4, b), (42.4, b)])), 0.5 * s), "#8A8FA3")
    p.add(circ(X(37.5), Y(-29.5), 2.6 * s), c["light"])
    p.add(polyp(P([(-8, -42.5), (5.6, -42.5), (5.6, -27), (-8, -27)])), c["window"])
    if driver:
        p.add(blob(P([(-8, -27), (-7.6, -29.4), (-1.2, -30.8), (5.2, -29.4), (5.6, -27)]), 3), c["shirt"])
        p.add(circ(X(-1.2), Y(-32.8), 3.6 * s), c["skin"])
        p.add(blob(P([(-4.4, -35.6), (-3.6, -40), (1.2, -40), (2, -35.6)]), 3), c["hat"])
        p.add(ell(X(-1.2), Y(-35.4), 4.4 * s, 1.3 * s), c["hat"])
        p.dec(line(flat(P([(-4.1, -36.6), (1.7, -36.6)])), 0.5 * s), "#E05A5A")
        for a in (-2.6, 0.2):
            p.dec(circ(X(a), Y(-32.6), 0.55 * s), INK)
        p.dec(line(flat(P(arc(-1.2, -31.4, 1.3, 0.9, 20, 160, 6))), 0.4 * s), "#B54A5E")
        for a in (-3.8, 1.4):
            p.dec(ell(X(a), Y(-31.2), 0.8 * s, 0.5 * s), BLUSH)
        p.dec(line(flat(P([(3.6, -29.4), (5.4, -27.4)])), 0.8 * s), INK)
    p.add(blob(P([(-15, -45.5), (-14, -49.5), (12, -49.5), (13, -45.5)]), 2), c["roof"])
    # the exhaust pipe and its puffs of smoke
    p.add(bar(X(25), Y(-29), X(25), Y(-44), 3 * s), c["tyre"])
    p.add(polyp(P([(23, -47.5), (27, -47.5), (26.6, -44), (23.4, -44)])), c["tyre"])
    for a, b, r in [(28.5, -52, 3), (33.5, -57, 3.7), (40.5, -60, 4.3)]:
        p.add(circ(X(a), Y(b), r * s), c["smoke"])
    # the fender over the big wheel, then the wheels with their treads
    ring = [at(X(0), Y(-14), 17.4 * s, 190 + k * 10) for k in range(17)] + [at(X(0), Y(-14), 13.6 * s, 350 - k * 10) for k in range(17)]
    p.add(polyp(ring), c["fender"])
    for k in range(18):
        a = k * 20 + 10
        p.add(polyp([at(X(0), Y(-14), 12.5 * s, a - 6), at(X(0), Y(-14), 14.6 * s, a - 4.5), at(X(0), Y(-14), 14.6 * s, a + 4.5),
                     at(X(0), Y(-14), 12.5 * s, a + 6)]), c["tyre"])
    wheel(p, X(0), Y(-14), 13.8 * s, c["tyre"], c["hub"], spokes=6)
    for k in range(12):
        a = k * 30 + 15
        p.add(polyp([at(X(31), Y(-8), 7 * s, a - 8), at(X(31), Y(-8), 8.3 * s, a - 6), at(X(31), Y(-8), 8.3 * s, a + 6),
                     at(X(31), Y(-8), 7 * s, a + 8)]), c["tyre"])
    wheel(p, X(31), Y(-8), 7.8 * s, c["tyre"], c["hub"], spokes=5)


def bale(p, x, y, w, h, col, line_col, clear=None):
    """A hay bale, its top left corner at (x, y), w wide and h tall, with straw and its two strings as details; clear
    is an x range (x0, x1) to leave free of them, where something stands in front of the bale."""
    b = blob([(x, y + 0.8), (x + 0.8, y), (x + w - 0.8, y), (x + w, y + 0.8), (x + w, y + h - 0.8), (x + w - 0.8, y + h),
              (x + 0.8, y + h), (x, y + h - 0.8)], 2)
    p.add(b, col)
    free = lambda xx: not clear or not clear[0] - 0.6 < xx < clear[1] + 0.6
    for k in (0.28, 0.72):
        if free(x + w * k):
            p.dec(line([x + w * k, y + 0.3, x + w * k, y + h - 0.3], max(0.35, h * 0.06)), line_col)
    for a, b in [(0.1, 0.3), (0.45, 0.6), (0.82, 0.35), (0.12, 0.75), (0.55, 0.22), (0.86, 0.8)]:
        if free(x + w * a) and free(x + w * a + w * 0.07):
            p.dec(line([x + w * a, y + h * b, x + w * a + w * 0.07, y + h * b - h * 0.05], max(0.3, h * 0.04)), line_col)


def trailer(p, x0, x1, y, wood, tyre, hub, load=None, s=1.0):
    """A little farm trailer standing on y, from x0 to x1, its tongue reaching right to x1 + 4*s; load(top) draws what
    is on it, standing on top, before its bed goes on. s scales its bed and wheels."""
    p.add(bar(x1 - 2 * s, y - 9 * s, x1 + 4.4 * s, y - 9 * s, 2 * s), tyre)
    if load: load(y - 13 * s)
    p.add(blob([(x0, y - 14 * s), (x1, y - 14 * s), (x1, y - 8 * s), (x0, y - 8 * s)], 1), wood)
    for xx in (x0 + 0.4 * (x1 - x0) / 1.2, x0 + 0.8 * (x1 - x0) / 1.2):
        p.dec(line([xx, y - 13.6 * s, xx, y - 8.4 * s], 0.4 * s), "#7E4F28")
    p.dec(line([x0 + 0.4, y - 11 * s, x1 - 0.4, y - 11 * s], 0.4 * s), "#7E4F28")
    for xx in (x0 + 7 * s, x1 - 7 * s):
        wheel(p, xx, y - 5.4 * s, 5.4 * s, tyre, hub)


p = Pic("tractor", "Little Tractor", 3, 10.5, 480)
sky = p.pal("#C4E8FF")
white = p.pal("#FFFFFF")
hills = p.pal("#6CC26A")
grass = p.pal("#A8E07E")
yel = p.pal("#FFD447")
gold = p.pal("#F2B84B")
red = p.pal("#FF5A5F")
dark = p.pal("#3B3F52")
wood = p.pal("#B9804A")
skin = p.pal("#C68B59")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 11, 11, 6.4, yel, rays=yel)
puff_cloud(p, 38, 12, 0.9, white)
puff_cloud(p, 70, 9, 0.7, white)
p.add(blob([(-4, 60), (-4, 52), (16, 46), (40, 51), (62, 45), (86, 48), (104, 44), (104, 60)], 4), hills)
p.add(blob([(-4, 60), (30, 56), (64, 58), (104, 55), (104, 104), (-4, 104)], 4), grass)
for y0 in (88, 95):
    p.dec(curve([(-2, y0 + 1), (22, y0 - 1), (46, y0 + 0.5), (70, y0 - 1)], 0.6), "#7CC45E")
for x, y in [(6, 92), (30, 98), (56, 91), (74, 97), (20, 86)]:
    for k in (-1, 0, 1):
        p.dec(line([x + k * 1.2, y, x + k * 2.4, y - 3 + abs(k)], 0.5), "#6FBF5A")
def hay_load(top):
    for k in range(3):
        bale(p, 5 + k * 11, top - 9, 11, 9, [yel, gold][k % 2], "#C98B2A")
    for k in range(2):
        bale(p, 5 + k * 11, top - 18, 11, 9, [gold, yel][k % 2], "#C98B2A")
trailer(p, 4.5, 38, 80, wood, dark, yel, load=hay_load)
tractor(p, 56, 80, 0.92, dict(body=red, tyre=dark, hub=yel, fender=yel, roof=white, window=sky, stripe=yel, light=yel, smoke=white,
                              skin=skin, hat=yel, shirt=hills), driver=True)
hen(p, 88, 97, 1.35, -1, white, red, gold, gold)
for x, y in [(12, 84), (46, 85), (68, 86)]:
    for k in range(5):
        p.dec(circ(*at(x, y, 1.5, -90 + k * 72), 1.1), WHITE)
    p.dec(circ(x, y, 0.9), "#FFD447")
pics.append(p)


# ---------- Duck Pond ----------

def swim_duck(p, x, y, s, c, d=1):
    """A duck swimming side on, facing right (d=1) or left (d=-1), the middle of its waterline at (x, y); about 36*s
    long and 21*s tall above the water. c maps body, beak and optionally wing (else the wing is a line)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(blob(P([(-11, 1.2), (-14.5, -3.5), (-17.5, -10), (-12, -8.4), (-4, -9), (4, -8.4), (9, -6.4), (12, -2.4), (10.5, 1),
                  (0, 2.2)]), 4), c["body"])
    p.add(tube(P([(6.2, -6), (7.2, -10), (8, -13)]), [7 * s, 6 * s, 6 * s])[0], c["body"])
    p.add(circ(X(8.4), Y(-15), 5.4 * s), c["body"])
    put(p, blob(P([(12.4, -16), (17.8, -15.4), (18.4, -13.4), (17, -12.4), (12.6, -12.8)]), 3), c["beak"], 3.2 * s)
    wing = blob(P([(-11, -6.6), (-4, -9.6), (3.6, -7.6), (2.4, -3.6), (-4, -2.4), (-9, -3.4)]), 4)
    if c.get("wing"):
        p.add(wing, c["wing"])
        for k in range(3):
            p.dec(line(flat(P([(-8.4 + k * 3.4, -5.8 + k * 0.3), (-6 + k * 3.4, -4)])), 0.45 * s), "#C9BE9E")
    else:
        p.dec(line(flat(P(smooth([(-10, -6.6), (-4, -8.6), (2, -6.8), (0, -4), (-6, -3.6)], False, 5))), 0.5 * s), "#E0A400")
    p.dec(circ(X(9.6), Y(-16.4), 1.15 * s), INK)
    p.dec(circ(X(9.3), Y(-16.9), 0.42 * s), WHITE)
    p.dec(ell(X(9.6), Y(-12.8), 1.5 * s, 0.9 * s), BLUSH)


def frog(p, x, y, s, c):
    """A frog sitting facing us with its feet on y, about 18*s wide and 15*s tall. c maps skin and belly."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    for sx in (-1, 1):
        p.add(ell(X(sx * 6.8), Y(-2.6), 3.8 * s, 2.6 * s, sx * 20), c["skin"])
        p.add(circ(X(sx * 4), Y(-11), 3.2 * s), c["skin"])
    p.add(ell(x, Y(-6), 7.4 * s, 5.8 * s), c["skin"])
    p.add(ell(x, Y(-3), 4.2 * s, 2.8 * s), c["belly"])
    for sx in (-1, 1):
        p.add(ell(X(sx * 3.6), Y(-0.6), 2.6 * s, 1.4 * s), c["skin"])
        p.dec(circ(X(sx * 4), Y(-11.2), 2.1 * s), WHITE)
        p.dec(circ(X(sx * 4 + sx * 0.2), Y(-11), 1.3 * s), INK)
        p.dec(circ(X(sx * 4 - 0.3), Y(-11.6), 0.45 * s), WHITE)
        p.dec(ell(X(sx * 5), Y(-6.4), 1.3 * s, 0.8 * s), BLUSH)
    p.dec(line(flat(arc(x, Y(-8.8), 3.2 * s, 1.4 * s, 20, 160, 8)), 0.5 * s), "#2F6B2A")


def lily_pad(p, x, y, rx, ry, col, notch=0, vein=None):
    """A round lily pad seen from the side, with a wedge cut out of it at angle notch."""
    pts = [(x, y)] + [(x + rx * math.cos(math.radians(notch + 20 + k * 16)), y + ry * math.sin(math.radians(notch + 20 + k * 16)))
                      for k in range(21)]
    p.add(polyp(pts), col)
    if vein:
        for a in (notch + 110, notch + 200, notch + 290):
            p.dec(line([x, y, x + rx * 0.7 * math.cos(math.radians(a)), y + ry * 0.7 * math.sin(math.radians(a))], max(0.3, ry * 0.08)), vein)


def water_lily(p, x, y, r, petal, middle):
    """A water lily in flower: pointed petals round a round middle, seen a little from the side."""
    for k in range(8):
        a = -90 + k * 45
        px, py = x + r * 0.62 * math.cos(math.radians(a)), y + r * 0.42 * math.sin(math.radians(a))
        p.add(ell(px, py, r * 0.5, r * 0.24, a * 0.75), petal)
    for a in (-120, -90, -60):
        px, py = x + r * 0.42 * math.cos(math.radians(a)), y - r * 0.3
        p.add(ell(px, py, r * 0.22, r * 0.45, a + 90), petal)
    p.add(ell(x, y - r * 0.05, r * 0.3, r * 0.22), middle)


def reeds(p, x, y, h, col, n=3, lean=0.0):
    """A clump of n tall pointed reed blades growing from (x, y), about h tall."""
    for k in range(n):
        o = k - (n - 1) / 2
        p.add(leaf_shape(x + o * 1.8, y + 2, x + o * 4 + lean * h, y - h * (1 - 0.15 * abs(o)), 3.2, bend=0.08 * (o or 0.5)), col)


def bulrush(p, x, y, h, stem, head, lean=0.0):
    """A bulrush: a stem from (x, y) up h, and a fat brown head near its top."""
    tx = x + lean * h
    p.add(bar(x, y, tx, y - h, 2.2), stem)
    p.add(bar(tx, y - h, tx + lean * 3, y - h - 3, 1.2), stem)
    p.add(ell(tx - lean * 5, y - h + 5, 2.2, 5.2, math.degrees(math.atan2(lean, 1))), head)


p = Pic("duck-pond", "Duck Pond", 4, 9, 480)
sky = p.pal("#CDEBFF")
white = p.pal("#FFFFFF")
grass = p.pal("#A8E07E")
willow = p.pal("#6CC26A")
bark = p.pal("#9A6B4A")
water = p.pal("#9FDDF7", "#78C8EE")
cream = p.pal("#FFF1C9")
yel = p.pal("#FFD447")
orange = p.pal("#FF9A3C")
pad = p.pal("#3FA463")
lime = p.pal("#A6DC5A")
pink = p.pal("#FF9EC0")
wood = p.pal("#E0AE74", "#B97B43")
purple = p.pal("#B98CF0")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 90, 10, 6, yel)
puff_cloud(p, 62, 12, 0.85, white)
# the far bank, the pond and its ripples
p.add(blob([(-4, 44), (-4, 32), (20, 30), (48, 33), (74, 29), (104, 32), (104, 44)], 4), grass)
p.add(blob([(-4, 40), (24, 42), (54, 40), (80, 42.5), (104, 40), (104, 104), (-4, 104)], 4), band=bline(water, 2, 0, 50, 0, 92, 0.05))
for x, y, w in [(10, 54, 4), (90, 62, 4.4), (28, 76, 5), (80, 96, 4), (66, 97.4, 5)]:
    p.dec(curve([(x - w, y), (x, y - 0.8), (x + w, y)], 0.5), WHITE)
for x, y in [(37, 36.4), (45, 35.6), (58, 34), (66, 33)]:
    for k in range(5):
        p.dec(circ(*at(x, y, 1.1, -90 + k * 72), 0.8), "#FF9EC0" if x % 20 else "#FFFFFF")
    p.dec(circ(x, y, 0.6), "#FFD447")
# the willow, its long branches hanging over the water
p.add(blob([(-4, 44), (-2, 30), (1, 16), (0, 0), (10, -2), (9, 16), (7, 32), (10, 44)], 3), bark)
p.add(blob([(-6, -6), (52, -6), (50, 1), (42, 5), (30, 7.5), (18, 8), (6, 8.5), (-6, 7)], 4), willow)
for k, (x0, h, sway) in enumerate([(12, 30, 1), (19.5, 38, -1), (27, 34, 1), (34.5, 27, -1), (42, 18, 1)]):
    pts = [(x0, 4), (x0 + 1.6 * sway, 4 + h * 0.35), (x0 - 0.4 * sway, 4 + h * 0.7), (x0 + 1.4 * sway, 4 + h)]
    strand, mid = tube(pts, [2.6, 2.4, 2.2, 1.8])
    p.add(strand, willow)
    for j in range(3, len(mid) - 1, 2):
        mx, my = mid[j]
        side = 1 if j % 4 == 1 else -1
        tip = at(mx, my, 4.2, 90 - side * 52)
        p.add(leaf_shape(mx, my - 0.6, tip[0], tip[1], 2.2, bend=0.15 * side), willow)
    ex, ey = mid[-1]
    p.add(leaf_shape(ex, ey - 1, ex + 0.6 * sway, ey + 3.6, 2.2), willow)
p.dec(curve([(3, 40), (4.6, 30), (3.4, 20)], 0.5), "#7A5236")
# the jetty, from the right bank out over the water
p.add(polyp([(66, 43), (104, 43), (104, 46), (64, 46)]), wood)
for k in range(9):
    xx = 68 + k * 4.2
    p.dec(line([xx, 43.2, xx - 0.8, 45.8], 0.4), "#B97B43")
p.add(rect(64, 46, 40, 3), wood + 1)
for x0 in (66, 79, 92):
    p.add(rect(x0, 48, 3.2, 10.5), wood + 1)
    p.dec(curve([(x0 - 2.4, 58.8), (x0 + 1.6, 58), (x0 + 5.6, 58.8)], 0.5), WHITE)
p.add(blob([(64, 49), (64, 38.6), (65.7, 37.6), (67.4, 38.6), (67.4, 49)], 2), wood + 1)
# the mother duck and her ducklings
swim_duck(p, 40, 66, 1.2, dict(body=white, beak=orange, wing=cream), d=-1)
for k, (x, y) in enumerate([(57.5, 68.4), (71.5, 71), (85.5, 73.6)]):
    swim_duck(p, x, y, 0.46, dict(body=yel, beak=orange), d=-1)
for x, y, w in [(40, 67.5, 22), (57.5, 69.3, 7.4), (71.5, 71.9, 7.4), (85.5, 74.5, 7.4)]:
    p.dec(curve([(x - w, y + 0.6), (x, y + 1.6), (x + w, y + 0.6)], 0.5), WHITE)
# lily pads, a water lily and the frog
lily_pad(p, 46, 90, 15, 6, pad, notch=250)
lily_pad(p, 22, 84, 8, 3.4, pad, notch=300, vein="#2F8A4E")
lily_pad(p, 70, 86, 9, 3.6, pad, notch=210)
water_lily(p, 70, 84.6, 6.6, pink, yel)
frog(p, 45, 91.5, 1.25, dict(skin=lime, belly=cream))
# reeds and bulrushes in the corners
for x, y, h, lean in [(2.5, 101, 32, 0.05), (11, 102, 24, -0.1), (90, 101, 30, -0.05), (97, 102, 22, 0.05)]:
    reeds(p, x, y, h, willow, lean=lean)
for x, y, h, lean in [(6, 101, 36, -0.04), (93.5, 101, 34, 0.04), (86, 102, 24, -0.06)]:
    bulrush(p, x, y, h, willow, bark, lean=lean)
# a dragonfly over the water
dx, dy = 54, 46
for a, L in [(-30, 5), (-150, 5), (20, 4.4), (160, 4.4)]:
    p.add(ell(*at(dx, dy, L * 0.55, a), L * 0.6, 1.3, a), purple)
p.add(ell(dx, dy, 1.3, 5, 0), cream)
pics.append(p)


# ---------- The Hen House ----------

def rooster(p, x, y, s, c, d=1):
    """A rooster standing on (x, y), facing right (d=1) or left (d=-1), crowing with his head up; about 26*s long with
    his tail and 26*s tall. c maps body, neck (his golden hackles), wing, tail (a list of three paints for his sickle
    feathers), comb and beak."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    for pts, col in [([(-4, -10), (-10, -19.5), (-16.5, -20.5), (-19.5, -14.5)], c["tail"][0]),
                     ([(-4.5, -9), (-11, -14), (-16, -11), (-16.5, -5)], c["tail"][1]),
                     ([(-5, -7.5), (-9.6, -7.4), (-12.4, -3.6), (-11.4, 0.4)], c["tail"][2])]:
        p.add(tube(P(pts), [4 * s, 3.6 * s, 3 * s, 2.4 * s])[0], col)
    for a in (-1.6, 1.8):
        p.dec(line(flat(P([(a, -3.4), (a, 0), (a + 1.4, 0.4)])), 0.55 * s), "#E08A1E")
        p.dec(line(flat(P([(a, 0), (a - 1.2, 0.5)])), 0.55 * s), "#E08A1E")
    p.add(ell(X(0), Y(-8), 7.4 * s, 5.6 * s, -d * 8), c["body"])
    p.add(tube(P([(2.6, -10), (4.4, -15), (5.4, -19)]), [7 * s, 5.6 * s, 4.6 * s])[0], c["neck"])
    p.add(circ(X(5.8), Y(-20.4), 3.4 * s), c["body"])
    p.add(blob(P([(3.2, -22.6), (3, -25), (4.6, -24.4), (5.4, -26.4), (6.8, -24.8), (8.4, -25.4), (8.2, -22.4)]), 3), c["comb"])
    p.add(ell(X(8.4), Y(-17.2), 1.3 * s, 2 * s), c["comb"])
    p.add(polyp(P([(8.4, -22), (13.2, -23.2), (10.4, -20), (12.8, -17.4), (8.2, -18)])), c["beak"])
    p.add(ell(X(-0.6), Y(-8.2), 4.6 * s, 3 * s, -d * 12), c["wing"])
    for k in range(3):
        p.dec(line(flat(P([(-3.6 + k * 2.4, -7.6), (-2.2 + k * 2.4, -5.6)])), 0.4 * s), "#5A2A1A")
    p.dec(circ(X(6.6), Y(-21), 0.75 * s), INK)
    p.dec(circ(X(6.4), Y(-21.3), 0.28 * s), WHITE)


def straw_nest(p, x, y, w, straw, eggs):
    """A straw nest w wide sitting on (x, y), holding eggs (a list of shell paints)."""
    n = len(eggs)
    for k, shell in enumerate(eggs):
        ex = x + (k - (n - 1) / 2) * w * 0.24
        p.add(ell(ex, y - w * 0.2 - (0.04 * w if k % 2 else 0), w * 0.12, w * 0.155, (k - (n - 1) / 2) * 12), shell)
    p.add(blob([(x - w / 2, y - w * 0.16), (x - w * 0.25, y - w * 0.09), (x, y - w * 0.1), (x + w * 0.25, y - w * 0.09), (x + w / 2, y - w * 0.16),
                (x + w * 0.44, y + w * 0.04), (x, y + w * 0.1), (x - w * 0.44, y + w * 0.04)], 4), straw)
    for k in range(6):
        x0 = x - w * 0.4 + k * w * 0.15
        p.dec(line([x0, y - w * 0.1, x0 + w * 0.09, y - w * 0.04], max(0.3, w * 0.02)), "#D9A33A")
    for a, b in [(-0.52, -0.16), (0.5, -0.18), (-0.47, -0.2), (0.46, -0.12)]:
        p.dec(line([x + a * w, y + b * w, x + (a + (0.08 if a < 0 else -0.08)) * w, y + (b + 0.05) * w], max(0.3, w * 0.02)), "#E3B94B")


def sunflower(p, x, y, r, top, petal, middle, stem, leaf, petal2=None):
    """A tall sunflower: its head of radius r at (x, top), on a stem down to y with two leaves."""
    p.add(bar(x, y, x, top, max(2.2, r * 0.34)), stem)
    for sx, b in [(-1, 0.45), (1, 0.62)]:
        yy = top + (y - top) * b
        p.add(leaf_shape(x, yy, x + sx * r * 1.6, yy - r * 0.7, r * 0.75, bend=-0.15 * sx), leaf)
    for k in range(12):
        a = k * 30
        px, py = at(x, top, r * 0.86, a)
        p.add(ell(px, py, r * 0.5, r * 0.24, a), petal2 if petal2 and k % 2 else petal)
    p.add(circ(x, top, r * 0.58), middle)
    if r >= 5:
        for k in range(7):
            a = k * 360 / 7 + 10
            p.dec(circ(*at(x, top, r * 0.32, a), max(0.3, r * 0.06)), "#4A2A18")
        p.dec(circ(x, top, max(0.3, r * 0.06)), "#4A2A18")
    else:
        for k in range(6):
            p.dec(circ(*at(x, top, r * 0.44, k * 60 + 30), max(0.25, r * 0.05)), "#4A2A18")


p = Pic("hen-house", "The Hen House", 5, 8, 600)
sky = p.pal("#BFE6FF", "#DDF2FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
hills = p.pal("#9ED27F")
trees = p.pal("#6CC26A")
grass = p.pal("#B5E58A")
dirt = p.pal("#F2D9A8", "#E6C48C")
wood = p.pal("#D9A066", "#B97B43")
roof = p.pal("#E8574F", "#B8403A")
dark = p.pal("#5A3A2E")
straw = p.pal("#F7DC7A", "#E3B94B")
cream = p.pal("#FFF4DC")
brown_egg = p.pal("#E8B98A")
henb = p.pal("#C97B4A", "#9C5A32")
red = p.pal("#F0404A")
orange = p.pal("#FF9A3C")
tail = p.pal("#2F7D6E", "#3B5AA8", "#7A3FA0")
rust = p.pal("#C2502C")
gold = p.pal("#F2A640")
skin = p.pal("#8D5A3B")
hair = p.pal("#2A1F1A")
dress = p.pal("#B48CF0")
shoe = p.pal("#FF6F91")
petal = p.pal("#FFC21F")
leafc = p.pal("#4FA060")
grey = p.pal("#D6D2E0")
# sky, sun, clouds and hills
p.add(rect(0, 0, 100, 60), band=bline(sky, 2, 0, 4, 0, 44, 0.04))
sun(p, 89, 10, 6, yel, rays=yel)
puff_cloud(p, 58, 9, 0.85, white)
puff_cloud(p, 80, 26, 0.6, white)
p.add(blob([(-4, 60), (-4, 44), (20, 40), (46, 44), (70, 38), (104, 42), (104, 60)], 4), hills)
for x, y, r in [(62, 36, 5), (70, 33, 6.4), (98, 37, 5)]:
    p.add(rect(x - 1, y + 2, 2, r + 3), wood + 1)
    p.add(circ(x, y, r), trees)
p.add(blob([(-4, 62), (30, 58), (64, 60), (104, 57), (104, 104), (-4, 104)], 4), grass)
p.add(blob([(-4, 74), (20, 70), (50, 72), (80, 69), (104, 71), (104, 104), (-4, 104)], 4), band=bline(dirt, 2, 0, 76, 0, 100, 0.05))
# the sunflowers, then the fence in front of them
for x, top, r in [(58, 28, 6), (76, 22, 6.6), (93, 30, 5.8)]:
    sunflower(p, x, 64, r, top, petal, dark, leafc, leafc)
for k in range(8):
    x = 47 + k * 7.6
    p.add(polyp([(x - 1.5, 66), (x - 1.5, 47.5), (x, 45.6), (x + 1.5, 47.5), (x + 1.5, 66)]), white)
for yy in (50, 58):
    p.add(rect(45, yy, 59, 3), white)
# the hen house on its legs, with its roof, its hatch full of nests and its door
for x0 in (8, 37):
    p.add(rect(x0, 70, 3.4, 11), wood + 1)
p.add(rect(5, 44, 38, 28), wood)
for k in range(1, 8):
    xx = 5 + k * 4.75
    if 8 < xx < 28:
        spans = [(44.4, 46.2), (65.8, 71.6)]
    elif 30 < xx < 39:
        spans = [(44.4, 54.8)]
    else:
        spans = [(44.4, 71.6)]
    for y0, y1 in spans:
        p.dec(line([xx, y0, xx, y1], 0.4), "#B97B43")
p.add(rect(4, 70, 40, 3), wood + 1)
p.add(rect(9, 48, 18.4, 16), dark)
p.add(rect(8, 46.4, 20.4, 2), wood + 1)
p.add(rect(8, 63.6, 20.4, 2), wood + 1)
straw_nest(p, 13.4, 63.6, 10, straw, [white, cream])
straw_nest(p, 23.2, 63.6, 10, straw, [brown_egg, white])
p.add(blob([(31, 69.6), (31, 58), (32, 55.6), (34.5, 54.6), (37, 55.6), (38, 58), (38, 69.6)], 3), dark)
p.add(polyp([(1, 46.5), (24, 25), (47, 46.5), (43.5, 48.4), (24, 30.5), (4.5, 48.4)]), roof + 1)
p.add(polyp([(5.5, 45), (24, 28.2), (42.5, 45), (24, 45)]), roof)
for k in range(1, 4):
    yy = 28.2 + k * 4.2
    hw = (yy - 28.2) * 18.5 / 16.8
    gap = math.sqrt(max(0, 5 ** 2 - (yy - 38.6) ** 2))
    for x0, x1 in ([(24 - hw, 24 - gap), (24 + gap, 24 + hw)] if gap else [(24 - hw, 24 + hw)]):
        p.dec(line([x0, yy, x1, yy], 0.45), "#B8403A")
p.add(circ(24, 38.6, 4.2), wood + 1)
p.add(circ(24, 38.6, 2.6), dark)
# the ramp, with a hen coming down it
ramp = polyp([(32, 69.4), (37.6, 69.4), (54, 86), (48, 87)])
p.add(ramp, wood + 1)
for k in range(3, 6):
    t = k / 6
    p.dec(line([32 + 16 * t - 0.4, 69.4 + 17.6 * t, 37.6 + 16.4 * t, 69.4 + 16.6 * t], 0.6), "#E0B07A")
hen(p, 41.6, 76.4, 1.2, 1, henb, red, orange, henb + 1)
# the rooster on the roof, crowing
rooster(p, 24, 26.4, 0.9, dict(body=rust, neck=gold, wing=henb + 1, tail=[tail, tail + 1, tail + 2], comb=red, beak=orange))
# the girl with her basket of eggs
HOLD = [(6.3, 11.5), (8.8, 17.5), (7.8, 23.6)]
kid(p, 72, 62, 0.95, {"skin": skin, "hair": hair, "blush": "#B0606A", "shirt": dress, "shoe": shoe},
    hair="puff", outfit="dress", arms=(HOLD, HOLD), legs="stand")
ties(p, 72, 62, 0.95, "puff", "#FF6F91")
def eggs_in(top):
    for k, (dx, col) in enumerate([(-3.6, cream), (0, brown_egg), (3.6, white)]):
        p.add(ell(72 + dx, top - 1.2 - (0.8 if k == 1 else 0), 2.1, 2.7), col)
basket(p, 72, 93, 15, 7.4, straw + 1, wood + 1, handle=False, fill=eggs_in)
for sx in (-1, 1):
    p.add(circ(72 + sx * 7.8 * 0.95, 62 + 23.6 * 0.95, 1.9), skin)
# hens, chicks and a nest in the yard
hen(p, 16, 95, 1.55, 1, white, red, orange, grey)
hen(p, 92, 95, 1.5, -1, henb, red, orange, henb + 1)
for x, y, d in [(33, 92, 1), (40, 97.5, -1), (64.5, 99, 1)]:
    chick(p, x, y, 1.35, d, yel, "#FF9A1F")
straw_nest(p, 52, 95, 14, straw, [white, brown_egg, cream])
for x, y in [(26, 84), (62, 92), (8, 80), (94, 72)]:
    for k in range(3):
        p.dec(circ(x + k * 1.6, y + (k % 2) * 0.8, 0.45), "#C9A060")
pics.append(p)


# ---------- Pumpkin Patch ----------

def pumpkin(p, x, y, w, h, c, deg=0):
    """A round pumpkin sitting on (x, y), w wide and h tall, its lobes in two oranges so they read as ribs (a small one
    is all one paint, its ribs drawn as details). c maps lobe, side (the outer lobes) and stem; deg tips it over a
    little."""
    T = lambda pts: turn(pts, x, y - h / 2, deg)
    cy = y - h / 2
    body = blob(T([(x, cy - h * 0.46), (x + w * 0.3, cy - h * 0.48), (x + w * 0.5, cy - h * 0.1), (x + w * 0.46, cy + h * 0.3),
                   (x + w * 0.3, cy + h * 0.5), (x, cy + h * 0.47), (x - w * 0.3, cy + h * 0.5), (x - w * 0.46, cy + h * 0.3),
                   (x - w * 0.5, cy - h * 0.1), (x - w * 0.3, cy - h * 0.48)]), 4)
    if w * 0.2 >= 2.2:
        for sx in (-1, 1):
            p.add(blob(T([(x + sx * w * 0.5, cy), (x + sx * w * 0.42, cy - h * 0.4), (x + sx * w * 0.12, cy - h * 0.48), (x + sx * w * 0.05, cy),
                          (x + sx * w * 0.12, cy + h * 0.5), (x + sx * w * 0.42, cy + h * 0.42)]), 4), c["side"])
        p.add(blob(T([(x, cy - h * 0.46), (x + w * 0.22, cy - h * 0.38), (x + w * 0.27, cy), (x + w * 0.22, cy + h * 0.44), (x, cy + h * 0.5),
                      (x - w * 0.22, cy + h * 0.44), (x - w * 0.27, cy), (x - w * 0.22, cy - h * 0.38)]), 4), c["lobe"])
    else:
        p.add(body, c["lobe"])
        for sx in (-1, 1):
            p.dec(dict(line(flat(T(smooth([(x + sx * w * 0.2, cy - h * 0.42), (x + sx * w * 0.25, cy), (x + sx * w * 0.2, cy + h * 0.44)], False, 4))),
                            max(0.3, w * 0.03)), **{"in": body}), "#E0661A")
    for sx in (-1, 1):
        p.dec(line(flat(T(smooth([(x + sx * w * 0.36, cy - h * 0.36), (x + sx * w * 0.4, cy), (x + sx * w * 0.34, cy + h * 0.36)], False, 4))),
                   max(0.3, w * 0.025)), "#E0661A")
    st = T([(x - w * 0.05, cy - h * 0.4), (x - w * 0.06, cy - h * 0.62), (x + w * 0.04, cy - h * 0.72), (x + w * 0.1, cy - h * 0.64),
            (x + w * 0.05, cy - h * 0.6), (x + w * 0.05, cy - h * 0.4)])
    put(p, blob(st, 3), c["stem"], w * 0.14)


def pumpkin_leaf(p, x, y, r, col, deg=0, vein="#3E7A35"):
    """A big rounded pumpkin leaf with five soft lobes, about 2*r across, its stalk end at the bottom, turned by deg."""
    pts = []
    for k in range(10):
        a = -90 + k * 36
        rr = r * (1 if k % 2 == 0 else 0.72)
        pts.append(at(x, y, rr, a))
    p.add(blob(turn(pts, x, y, deg), 3), col)
    if vein:
        for a in (-90, -18, -162):
            p.dec(line(flat(turn([(x, y + r * 0.2), at(x, y, r * 0.66, a)], x, y, deg)), max(0.3, r * 0.06)), vein)


def crow(p, x, y, s, body, beak, d=1, fly=False):
    """A friendly round crow, perched with its feet at (x, y) or flying (centred on it), facing right (d=1) or left
    (d=-1), about 12*s long."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    if fly:
        p.add(blob(P([(-2, -1), (-5, -7.5), (-1.4, -6.6), (2.4, -1)]), 3), body)
        p.add(polyp(P([(-3.6, 0.4), (-7.8, -1.2), (-7.6, 2.4)])), body)
        p.add(ell(X(0), Y(0.4), 4.4 * s, 2.8 * s, -d * 6), body)
        p.add(circ(X(4), Y(-1.2), 2.4 * s), body)
        p.add(blob(P([(-0.4, 0.4), (2.4, 6.6), (5.4, 5.6), (2.6, 0.2)]), 3), body)
        hx, hy = 4, -1.2
    else:
        p.add(polyp(P([(-3, -3.6), (-8, -1), (-7, 1.4)])), body)
        p.add(ell(X(0), Y(-4.4), 4 * s, 3.6 * s, -d * 10), body)
        p.add(circ(X(3), Y(-8.6), 2.6 * s), body)
        for a in (-1, 1):
            p.dec(line(flat(P([(a, -1), (a, 0.2)])), 0.4 * s), "#F2A640")
        hx, hy = 3, -8.6
    put(p, polyp(P([(hx + 2, hy - 0.8), (hx + 5, hy + 0.2), (hx + 2, hy + 1)])), beak, 1.2 * s)
    p.dec(circ(X(hx + 0.8), Y(hy - 0.6), 0.85 * s), WHITE)
    p.dec(circ(X(hx + 1), Y(hy - 0.5), 0.5 * s), INK)


def scarecrow(p, x, y, s, c):
    """A friendly scarecrow on his pole, its foot at (x, y), about 50*s tall with his hat and 34*s across his arms. c
    maps pole, hat, band, straw, face, shirt, check (the lines on his shirt, a color), overalls, patch and nose."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(bar(X(0), Y(0), X(0), Y(-36), 2.4 * s), c["pole"])
    # straw at his wrists and ankles
    for sx in (-1, 1):
        p.add(polyp(P([(sx * 15, -32.6), (sx * 18.4, -34.4), (sx * 17.4, -32), (sx * 19.4, -31), (sx * 17.4, -29.8), (sx * 18.6, -27.4),
                       (sx * 15, -28.6)])), c["straw"])
        p.add(polyp(P([(sx * 1.4, -10), (sx * 1.2, -6.6), (sx * 2.8, -8.4), (sx * 4, -6), (sx * 4.8, -8.4), (sx * 6.6, -6.8),
                       (sx * 6.2, -10)])), c["straw"])
    # his shirt and sleeves
    shirt = blob(P([(-7, -33.6), (7, -33.6), (7.4, -26), (6.4, -20), (-6.4, -20), (-7.4, -26)]), 3)
    p.add(shirt, c["shirt"])
    for sx in (-1, 1):
        p.add(tube(P([(sx * 5, -31), (sx * 10, -30.8), (sx * 15.6, -30.6)]), [5.6 * s, 5 * s, 4.6 * s])[0], c["shirt"])
    for b in (-31.6, -29.6):
        p.dec(line(flat(P([(-15.6, b), (15.6, b)])), 0.35 * s), c["check"])
    for a in (-13, -10, -3.5, 3.5, 10, 13):
        p.dec(line(flat(P([(a, -31.2 if abs(a) > 8 else -33.4), (a, -28)])), 0.35 * s), c["check"])
    # his overalls, with a patch
    p.add(polyp(P([(-4.6, -28.6), (4.6, -28.6), (5, -22), (6.6, -20.6), (6.8, -10), (1.2, -10), (0, -16), (-1.2, -10), (-6.8, -10),
                   (-6.6, -20.6), (-5, -22)])), c["overalls"])
    for sx in (-1, 1):
        p.add(bar(X(sx * 3.8), Y(-28.4), X(sx * 5.2), Y(-33.4), 1.4 * s), c["overalls"])
        p.dec(circ(X(sx * 3.2), Y(-27), 0.6 * s), "#FFD447")
    p.add(polyp(P([(-5.8, -17.6), (-2.2, -18.2), (-1.8, -14.2), (-5.4, -13.6)])), c["patch"])
    for k in range(3):
        p.dec(line(flat(P([(-5.6 + k * 1.6, -18.6 + k * 0.1), (-5.4 + k * 1.6, -17.4)])), 0.3 * s), INK)
    # his head, his hat and the straw sticking out of it
    for sx in (-1, 1):
        p.add(polyp(P([(sx * 4, -42), (sx * 8.4, -41.4), (sx * 6.6, -39.6), (sx * 8.6, -37.6), (sx * 5.6, -37.6), (sx * 6, -35.4),
                       (sx * 3.6, -37)])), c["straw"])
    p.add(circ(X(0), Y(-38.6), 5.6 * s), c["face"])
    p.add(blob(P([(-5.4, -43), (-4.4, -50), (0, -51.4), (4.4, -50), (5.4, -43)]), 3), c["hat"])
    p.add(polyp(P([(-5.2, -45.6), (5.2, -45.6), (5.3, -43.4), (-5.3, -43.4)])), c["band"])
    p.add(ell(X(0), Y(-43), 11 * s, 2.2 * s), c["hat"])
    put(p, polyp(P([(-0.9, -38.6), (0.9, -38.6), (3.8, -36.4), (0, -37.2)])), c["nose"], 1.8 * s)
    for sx in (-1, 1):
        p.dec(circ(X(sx * 2.4), Y(-40.2), 1.1 * s), INK)
        p.dec(circ(X(sx * 2.4 - 0.3), Y(-40.6), 0.35 * s), WHITE)
        p.dec(ell(X(sx * 3.6), Y(-36.6), 1.2 * s, 0.7 * s), BLUSH)
    p.dec(line(flat(P(arc(0, -36.4, 3, 2, 20, 160, 8))), 0.4 * s), INK)
    for k in range(5):
        a = 30 + k * 30
        q = P([(3 * math.cos(math.radians(a)), -36.4 + 2 * math.sin(math.radians(a)))])[0]
        p.dec(line([q[0], q[1] - 0.6 * s, q[0], q[1] + 0.6 * s], 0.3 * s), INK)


p = Pic("pumpkin-patch", "Pumpkin Patch", 6, 6, 800)
sky = p.pal("#BFE3F5", "#D8EEF5", "#FCEBD0")
sunc = p.pal("#FFD447")
white = p.pal("#FFFFFF")
far = p.pal("#A8D08A")
olive = p.pal("#C9D47A")
field = p.pal("#F2D27A", "#E6BE5A")
trunk = p.pal("#8B5A3C")
orange_tree = p.pal("#F29A3A")
red_tree = p.pal("#E0603A")
barn = p.pal("#D9443C", "#A8322C")
roofc = p.pal("#6E6478")
silo = p.pal("#DCE2EA", "#B4BECC")
dome = p.pal("#8E98AC")
dirt = p.pal("#EED2A0", "#DDB880")
blue = p.pal("#4A8FE0")
dark = p.pal("#3B3F52")
wood = p.pal("#C98B55")
hay = p.pal("#F7DC7A", "#E8C25A")
ground = p.pal("#9CCB6A")
leaf1 = p.pal("#5FA84A", "#4A8F3E")
pumpk = p.pal("#FF8A2A", "#F2701A")
stem = p.pal("#7A8A3A")
petal = p.pal("#FFC21F")
shirt = p.pal("#E0503A")
denim = p.pal("#5B7FC4")
burlap = p.pal("#F2D6A6")
black = p.pal("#3A3A4A")
skin1 = p.pal("#F2C7A5")
skin2 = p.pal("#C68B59")
skin3 = p.pal("#6B4226")
blond = p.pal("#E8B04A")
auburn = p.pal("#B5532A")
hair3 = p.pal("#2A1F1A")
pink = p.pal("#FF8FB8")
teal = p.pal("#4FC1B5")
purple = p.pal("#9B7BE0")
PUMP = dict(lobe=pumpk, side=pumpk + 1, stem=stem)
# the sky, the sun, clouds and crows
p.add(rect(0, 0, 100, 62), band=bline(sky, 3, 0, 2, 0, 40, 0.04))
sun(p, 12, 11, 5.4, sunc, rays=sunc)
puff_cloud(p, 38, 9, 0.8, white)
puff_cloud(p, 92, 8, 0.55, white)
crow(p, 31, 21, 0.9, black, sunc, d=1, fly=True)
crow(p, 47, 16, 0.75, black, sunc, d=-1, fly=True)
# rolling hills, autumn trees and the golden field
p.add(blob([(-4, 50), (-4, 33), (14, 29.5), (32, 33), (48, 29), (68, 31), (86, 27.5), (104, 29), (104, 50)], 4), far)
for x, y, r, col in [(40, 30.6, 3, orange_tree), (98, 27.6, 3.2, red_tree), (30, 32.4, 2.6, red_tree)]:
    p.add(rect(x - 0.7, y + 1, 1.4, r + 2), trunk)
    p.add(circ(x, y, r), col)
p.add(blob([(-4, 50), (-4, 37), (12, 34), (30, 37.6), (50, 34), (104, 36), (104, 50)], 4), olive)
p.add(blob([(-4, 54), (-4, 41), (18, 38.6), (40, 42), (58, 38.6), (80, 41), (104, 38), (104, 54)], 4), band=bline(field, 2, 0, 41, 0, 52, 0.05))
# the silo and the barn
p.add(rect(50, 20, 10, 40), band=bline(silo, 2, 52, 0, 59, 0))
p.add(ell(55, 20, 5, 4.6), dome)
p.add(rect(50, 19.6, 10, 1.6), dome)
for yy in (26, 32):
    p.dec(line([50, yy, 60, yy], 0.4), "#8E98AC")
p.add(polyp([(60.5, 35.6), (64.6, 26), (79, 16.4), (93.4, 26), (97.5, 35.6)]), roofc)
p.add(polyp([(63, 35.6), (66.6, 27.8), (79, 19.8), (91.4, 27.8), (95, 35.6), (95, 59), (63, 59)]), barn)
for k in range(1, 11):
    xx = 63 + k * 2.9
    top = 37 if xx < 66.6 or xx > 91.4 else 30
    if 70 < xx < 88: continue
    for y0, y1 in [(top, 38.4), (45.2, 47.6 if xx > 74 else 58.6)]:
        p.dec(line([xx, y0, xx, y1], 0.35), "#A8322C")
p.add(rect(74.4, 23.6, 9.2, 9.4), white)
p.add(rect(75.8, 25, 6.4, 8), hay)
for k in range(4):
    p.dec(line([76.4 + k * 1.6, 33, 76.8 + k * 1.6, 30.4], 0.35), "#D9A33A")
p.add(rect(70.6, 40.6, 16.8, 18.4), white)
for x0 in (71.8, 79.2):
    door = rect(x0, 41.8, 7, 17.2)
    p.add(door, barn + 1)
    p.add(bar(x0, 41.8, x0 + 7, 59, 1.3), white, inside=door)
    p.add(bar(x0 + 7, 41.8, x0, 59, 1.3), white, inside=door)
for x0 in (65, 88.8):
    p.add(rect(x0, 39, 5.6, 5.6), white)
    p.add(rect(x0 + 1.3, 40.3, 3, 3), dark)
# the sunflowers by the lane
for x, top, r in [(8, 23, 3.8), (20.6, 23.4, 3.8), (14.2, 27.6, 3.4)]:
    sunflower(p, x, 58, r, top, petal, trunk, leaf1 + 1, leaf1 + 1)
# the field below, and the lane up to the barn door
p.add(blob([(-4, 56), (30, 57), (60, 56.5), (104, 57.5), (104, 104), (-4, 104)], 4), ground)
p.add(blob([(-4, 58), (30, 59.6), (58, 58.6), (70, 58.4), (88, 58.4), (86, 61), (62, 63.4), (30, 66), (-4, 67.4)], 4), band=bline(dirt, 2, 0, 59, 0, 67))
# the tractor pulling the hayride, with a boy riding on the hay
def hayride(top):
    for k in range(2):
        bale(p, 4.6 + k * 13, top - 6.4, 13, 6.4, hay + k, "#C98B2A", clear=(22.3, 28.5))
    kid(p, 25.4, top - 15.6, 0.42, {"skin": skin2, "hair": blond, "blush": "#B0606A", "shirt": pink, "pants": denim, "shoe": dark},
        hair="short", outfit="trousers", arms=("wave", "wave"), legs="sit")
trailer(p, 4, 31, 64, wood, dark, sunc, load=hayride, s=0.62)
tractor(p, 44, 64.4, 0.5, dict(body=blue, tyre=dark, hub=sunc, fender=sunc, roof=white, window=sky, stripe=sunc, light=sunc, smoke=white,
                               skin=skin2, hat=hay, shirt=shirt), driver=True)
# the pumpkin patch: leaves, then pumpkins
for x, y, r, col, deg, vein in [(6, 74, 5, leaf1, -20, True), (37.4, 70, 4.4, leaf1 + 1, 15, True), (40, 76, 5, leaf1, -10, True),
                                (66, 70, 4.6, leaf1 + 1, 20, True), (4, 88, 5.4, leaf1 + 1, 10, True), (38, 88, 5.6, leaf1, -25, True),
                                (74, 84.5, 4.8, leaf1, 15, True), (29.5, 97.5, 5, leaf1 + 1, 0, False), (60, 66.4, 3.8, leaf1, 0, True),
                                (16, 66.4, 3.6, leaf1 + 1, 10, True), (92, 98, 4.4, leaf1 + 1, 0, True)]:
    pumpkin_leaf(p, x, y, r, col, deg, vein="#3E7A35" if vein else None)
for x, y, w, h, deg in [(32, 70.4, 7, 5, 0), (54, 70, 6, 4.4, 0), (94, 75, 6.4, 4.6, 0), (10, 82.5, 11, 7.6, -6), (42, 86, 11, 7.4, 5),
                        (8, 100, 14, 9.6, 0), (37, 101, 13, 9, -4), (70, 77.8, 9, 6.2, 0), (2, 70, 6, 4.4, 0), (40, 64.8, 5.4, 3.8, 0)]:
    pumpkin(p, x, y, w, h, PUMP, deg)
# the girl holding up a pumpkin, and the boy with the biggest one of all
kid(p, 22, 74, 0.6, {"skin": skin1, "hair": auburn, "blush": "#F08A9A", "shirt": teal, "pants": denim, "shoe": shirt},
    hair="long", outfit="trousers", arms=("front", "front"), legs="stand")
pumpkin(p, 22, 90, 12, 8, PUMP)
for sx in (-1, 1):
    p.add(circ(22 + sx * 4.4, 85.6, 1.3), skin1)
kid(p, 56, 76, 0.6, {"skin": skin3, "hair": hair3, "blush": "#B0606A", "shirt": purple, "pants": denim, "shoe": dark},
    hair="short", outfit="shorts", arms=("cheer", "cheer"), legs="stand")
pumpkin(p, 57, 101, 22, 15, PUMP)
# the scarecrow with crows on his arms, and hay bales at his feet
scarecrow(p, 84, 94, 0.88, dict(pole=wood, hat=trunk, band=shirt, straw=hay, face=burlap, shirt=shirt, check="#A8322C", overalls=denim,
                                patch=sunc, nose=pumpk))
crow(p, 72, 64.8, 0.8, black, sunc, d=-1)
crow(p, 95.6, 64.8, 0.72, black, sunc, d=1)
bale(p, 70.6, 86, 14.4, 8, hay, "#C98B2A")
bale(p, 85, 86, 15.6, 8, hay + 1, "#C98B2A")
pumpkin(p, 95, 86.6, 8, 5.6, PUMP)
pumpkin(p, 80, 101, 12, 8, PUMP)
pics.append(p)
