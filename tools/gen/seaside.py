"""At the Seaside shelf: a bucket and spade, a happy crab, a deck chair under a beach umbrella, a rock pool, an ice
cream van on the promenade and a row of beach huts by the pier."""
import math
from shapes import *
from royal import INK, smile, little_fish
from vehicles import sun, puff_cloud, bird, wheel, sailboat, gull_fly, gull_sit
from toys import beach_ball
from ocean import anemone
from children import kid, ties
from families import bust, stander, sitter
from funfair import awning, pennant
from sweets import rrect, drips

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"


# ---------- small things ----------

def shore(y, amp, n, bottom, x0=-4, x1=104):
    """A region below a wavy line around y, from x0 to x1, down to bottom: sand under the foam, foam under the sea."""
    pts = [(x0 + (x1 - x0) * k / (n * 2), y + amp * (1 if k % 2 else -1)) for k in range(n * 2 + 1)]
    return blob(pts + [(x1, bottom), (x0, bottom)], 4)

def wavelets(p, pts, col="#FFFFFF", w=0.5, r=1.5):
    """Little waves on the sea: two arcs side by side at each point, as details."""
    for x, y in pts:
        p.dec(line(flat(arc(x - r, y, r, r * 0.6, 200, 340, 5)) + flat(arc(x + r, y, r, r * 0.6, 200, 340, 5)), w), col)

def specks(p, pts, col, r=0.5):
    """Grains in the sand, as details."""
    for x, y in pts:
        p.dec(circ(x, y, r), col)

def fan_shell(p, x, y, r, col, ridge, deg=0):
    """A scallop shell fanning up from its hinge at (x, y), r tall, turned by deg; ridge, a deco color, draws its ribs."""
    T = lambda pts: turn(pts, x, y, deg)
    pts = arc(x, y, r, r * 0.92, 198, 342, 14) + [(x + r * 0.34, y - r * 0.08), (x + r * 0.36, y + r * 0.22), (x - r * 0.36, y + r * 0.22),
                                                   (x - r * 0.34, y - r * 0.08)]
    sh = polyp(T(pts))
    p.add(sh, col)
    for k in range(-2, 3):
        p.dec(dict(line(flat(T([at(x, y, r * 0.58, -90 + k * 26), at(x, y, r * 0.98, -90 + k * 26)])), max(0.35, r * 0.06)), **{"in": sh}), ridge)

def starfish(p, x, y, R, col, deg=0, dots=None, face=True):
    """A plump, smiling starfish of radius R, centred on (x, y), turned by deg; dots, a deco color, adds spots."""
    p.add(rstar(x, y, R, R * 0.48, deg), col)
    if dots:
        for k in range(5):
            for f in (0.42, 0.68):
                p.dec(circ(*at(x, y, R * f, -90 + deg + k * 72), R * 0.055), dots)
    if face:
        for sx in (-1, 1):
            p.dec(ell(x + sx * R * 0.2, y - R * 0.04, R * 0.07, R * 0.1), INK)
            p.dec(circ(x + sx * R * 0.2 - R * 0.025, y - R * 0.08, R * 0.03), WHITE)
            p.dec(ell(x + sx * R * 0.33, y + R * 0.12, R * 0.08, R * 0.05), BLUSH)
        smile(p, x, y + R * 0.07, R * 0.12, INK, max(0.35, R * 0.04))


# ---------- Bucket and Spade ----------

def spade(p, x, y, s, deg, col):
    """A toy spade, the middle of its blade at (x, y), its handle going up and turned by deg; about 60*s long."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    p.add(polyp(T([(-2.6, -8), (2.6, -8), (2.6, -50), (-2.6, -50)])), col)
    p.add(blob(T([(-7, -51), (-6, -55.5), (0, -57), (6, -55.5), (7, -51), (0, -49.5)]), 3), col)
    p.add(blob(T([(-8, -10), (-3.5, -11.5), (3.5, -11.5), (8, -10), (8.6, -1), (6, 6), (0, 10.5), (-6, 6), (-8.6, -1)]), 4), col)
    return T


p = Pic("bucket-spade", "Bucket and Spade", 1, 20, 240)
sky = p.pal("#C4E8FF")
sea = p.pal("#4FB8EC")
sand = p.pal("#FBE2A6")
red = p.pal("#FF5A6A")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
orange = p.pal("#FF9A3C")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 86, 13, 7.5, yel, yel, 10)
puff_cloud(p, 18, 13, 1.0, white)
p.add(rect(0, 42, 100, 20), sea)
wavelets(p, [(8, 47), (30, 50), (88, 49), (76, 45)])
p.add(shore(55, 1.4, 5, 104), white)
p.add(shore(61, 1.4, 5, 104), sand)
specks(p, [(8, 70), (30, 96), (60, 95), (92, 70), (96, 96), (74, 66), (4, 96)], "#E8C27A", 0.7)
# the spade, leaning on the bucket's rim
T = spade(p, 84, 84, 1.0, -19.5, yel)
p.dec(line(flat(T([(0, -8), (0, 4)])), 0.7), "#E0A800")
# the bucket, full of sand
body = blob([(20, 34), (68, 34), (63.5, 84), (62, 87.5), (58, 88.5), (30, 88.5), (26, 87.5), (24.5, 84)], 3)
p.add(body, red)
p.add(rect(10, 34, 70, 8), white, inside=body)
p.add(ell(44, 34, 24, 5), white)
p.add(blob([(23, 34), (26, 30.5), (34, 28.5), (44, 26.5), (54, 28.5), (62, 30.5), (65, 34), (44, 36.6)], 4), sand)
p.add(rstar(44, 63, 13, 6.2), yel)
p.dec(line(flat(arc(44, 38, 23, 24, 180, 360, 16)), 1.2), "#6B7385")
for x in (21, 67):
    p.dec(circ(x, 38, 1.4), "#6B7385")
p.dec(blob([(27, 48), (28.6, 47.4), (29.6, 66), (28, 66.6)], 3), WHITE)
# a starfish on the sand
starfish(p, 14, 84, 11, orange, -8, dots="#FFC27A")
pics.append(p)


# ---------- Happy Crab ----------

def claw(p, x, y, s, deg, col):
    """A crab's big pincer, the middle of its palm at (x, y), opening upwards, turned by deg; about 18*s wide."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    p.add(blob(T([(-8.5, 1), (-8, -6), (-6, -13), (-2.6, -17), (-1, -14), (-1.6, -8), (1, -5), (6, -8), (8.5, -12.5), (9.5, -9),
                  (9, -2), (6.5, 5), (0, 7.6), (-6, 6)]), 4), col)

def big_crab(p, cx, cy, s, c, lift=(0, 4)):
    """A big, smiling crab facing us, the middle of its body at (cx, cy), waving both claws over its head; about 76*s
    wide and 62*s tall. c maps body, belly and eye (the whites; without it, a little crab's eyes are details);
    lift moves each claw down by that much (left, right)."""
    X = lambda a: cx + a * s
    Y = lambda b: cy + b * s
    for sx in (-1, 1):
        for pts in [[(14, -2), (24, -2), (30, 6)], [(14, 2), (22, 4), (25, 13)], [(11, 5), (16, 10), (17, 17)]]:
            p.add(curve([(X(sx * a), Y(b)) for a, b in pts], 4.4 * s), c["body"])
        p.add(curve([(X(sx * 15), Y(-6)), (X(sx * 23), Y(-13)), (X(sx * 28), Y(-24))], 5.6 * s), c["body"])
        p.add(curve([(X(sx * 5), Y(-10)), (X(sx * 7), Y(-18)), (X(sx * 9), Y(-24))], 3.8 * s), c["body"])
    for sx, deg, dy in [(-1, -24, lift[0]), (1, 18, lift[1])]:
        claw(p, X(sx * 30), Y(-32 + dy), s, deg, c["body"])
    body = ell(cx, cy, 21 * s, 14 * s)
    p.add(body, c["body"])
    p.add(ell(cx, Y(12), 15 * s, 7 * s), c["belly"], inside=body)
    for sx in (-1, 1):
        ex, ey = X(sx * 9.5), Y(-28)
        p.add(circ(ex, ey, 6.2 * s), c.get("eye", c["body"]))
        if "eye" not in c:
            p.dec(circ(ex, ey, 4.8 * s), WHITE)
        p.dec(circ(ex + sx * 0.6 * s, ey + 0.8 * s, 3.2 * s), INK)
        p.dec(circ(ex + (sx * 0.6 - 1) * s, ey - 0.4 * s, 1.1 * s), WHITE)
        p.dec(ell(X(sx * 12), Y(1), 3 * s, 1.8 * s), BLUSH)
    mouth = polyp(arc(cx, Y(-2), 6 * s, 3 * s, 160, 20, 10) + arc(cx, Y(-2), 6 * s, 8 * s, 20, 160, 12)[1:-1])
    p.dec(mouth, "#8A2A3A")
    p.dec(dict(ell(cx, Y(5.4), 3 * s, 1.7 * s), **{"in": mouth}), "#FF9AB0")
    for b in (-4, 0, 4):
        p.dec(line([X(-2 + b * 1.6), Y(9.5), X(b * 1.6), Y(10.8), X(2 + b * 1.6), Y(9.5)], 0.6 * s), "#E8606A")


p = Pic("happy-crab", "Happy Crab", 2, 18, 240)
sky = p.pal("#CDEEFF")
sea = p.pal("#4FB8EC")
sand = p.pal("#FBE2A6")
white = p.pal("#FFFFFF")
red = p.pal("#F2484F")
coral = p.pal("#FFA08C")
pink = p.pal("#FFB3CC")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 13, 12, 7, yel, yel, 10)
puff_cloud(p, 52, 10, 0.75, white)
p.add(rect(0, 34, 100, 20), sea)
# a little wave curling over on the right
p.add(blob([(104, 50), (104, 34), (100, 28), (94, 25.5), (88.5, 27), (85.5, 31), (89.5, 30.4), (93, 32.4), (92, 37), (86, 42), (78, 47),
            (72, 50)], 5), sea)
p.add(blob([(84.5, 31.5), (88, 28.6), (93, 29.6), (95, 33), (91, 35), (86.5, 34.4)], 3), sea)
p.add(blob([(104, 30), (100, 26.6), (94, 24.6), (88.5, 25.6), (84.5, 30), (86, 33), (89, 31), (92.5, 31.4), (96, 33.6), (100, 34)], 4), white)
wavelets(p, [(6, 40), (26, 46), (54, 39), (66, 44)])
p.add(shore(48, 1.4, 5, 104), white)
p.add(shore(53, 1.4, 5, 104), sand)
specks(p, [(6, 70), (24, 96), (70, 97), (94, 66), (88, 60), (12, 60)], "#E8C27A", 0.7)
big_crab(p, 44, 66, 0.96, dict(body=red, belly=coral, eye=white))
# a shell and a starfish on the sand
fan_shell(p, 84, 92, 10.5, pink, "#E57FA6")
starfish(p, 12, 88, 8, yel, 12, face=False, dots="#F2B820")
pics.append(p)


# ---------- Deck Chair ----------

def deck_chair(p, x, y, s, wood, stripes, legs=True):
    """A striped deck chair facing us, the middle of its seat's front edge at (x, y): its canvas slopes back up to a
    top bar about 34*s higher, and its legs stand about 13*s lower. stripes are the canvas's paints, left to right."""
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    if legs:
        for sx in (-1, 1):
            p.add(bar(x + sx * 12.5 * s, y - 6 * s, x + sx * 9.5 * s, y + 12 * s, 2.6 * s), wood)
    canvas = polyp(P([(-12, -32), (12, -32), (16, 0)] + [(16 * math.cos(math.radians(a)), 3.4 * math.sin(math.radians(a))) for a in range(15, 180, 15)]
                     + [(-16, 0)]))
    n = len(stripes)
    for k, col in enumerate(stripes):
        t0, t1 = k / n, (k + 1) / n
        p.add(polyp(P([(-12 + 24 * t0, -34), (-12 + 24 * t1, -34), (-16 + 32 * t1, 6), (-16 + 32 * t0, 6)])), col, inside=canvas)
    for sx in (-1, 1):
        p.add(bar(x + sx * 12 * s, y - 36 * s, x + sx * 17.6 * s, y + 13 * s, 2.8 * s), wood)
    p.add(bar(x - 13.4 * s, y - 33 * s, x + 13.4 * s, y - 33 * s, 2.6 * s), wood)
    if legs:
        p.add(bar(x - 17 * s, y + 7.5 * s, x + 17 * s, y + 7.5 * s, 2.4 * s), wood)

def beach_umbrella(p, x, y, rx, ry, cols, n, pole, knob, ground, deg=0, pole_w=1.8):
    """A beach umbrella: a dome of n panels in cols (taking turns) with a scalloped edge, the middle of its edge at
    (x, y), rx wide each way and ry tall, turned by deg; its pole runs down to the point ground."""
    T = lambda pts: turn(pts, x, y, deg)
    top = T([(x, y - ry)])[0]
    p.add(bar(top[0], top[1], ground[0], ground[1], pole_w), pole)
    w = 2 * rx / n
    pts = arc(x, y, rx, ry, 180, 360, 24)
    for k in range(n - 1, -1, -1):
        pts += arc(x - rx + w * (k + 0.5), y, w / 2, ry * 0.2, 0, 180, 6)[1:]
    canopy = polyp(T(pts))
    for k in range(n):
        x0, x1 = x - rx + w * k, x - rx + w * (k + 1)
        p.add(polyp(T([(x, y - ry - 1), (x0 + (x0 - x) * 0.15, y + ry * 0.3), (x1 + (x1 - x) * 0.15, y + ry * 0.3)])), cols[k % len(cols)], inside=canopy)
    p.add(circ(*T([(x, y - ry - 1)])[0], max(1.6, rx * 0.07)), knob)

def sun_hat(p, x, y, s, straw, band, deg=0, flower=None):
    """A floppy straw sun hat lying on its brim, the middle of the brim at (x, y), about 26*s wide, turned by deg;
    band is the ribbon round its crown, flower a deco color for a little flower on it."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    p.add(blob(T([(-13, 0.5), (-11, -2.6), (-5, -3.6), (5, -3.6), (11, -2.6), (13, 0.5), (10, 3.6), (0, 4.8), (-10, 3.6)]), 4), straw)
    crown = blob(T([(-7, 0.2), (-7, -4), (-5, -8), (0, -9.4), (5, -8), (7, -4), (7, 0.2), (0, 1.4)]), 4)
    p.add(crown, straw)
    p.add(polyp(T([(-8, -4.6), (8, -4.6), (8, 0), (-8, 0)])), band, inside=crown)
    if flower:
        fx, fy = T([(4.4, -2.2)])[0]
        for k in range(5):
            p.dec(circ(*at(fx, fy, 1.0 * s, k * 72), 0.75 * s), flower)
        p.dec(circ(fx, fy, 0.6 * s), "#FFD447")
    for a, b in [(-9.5, 1.8), (-4, 3.4), (2, 3.6), (8.5, 2.2), (-3, -6.5), (3, -6)]:
        q = T([(a, b)])[0]
        p.dec(circ(q[0], q[1], 0.35 * s), "#C9954A")

def cone(p, x, y, s, waffle, scoops, ink="#C98B3F", cherry=None, deg=0, lattice=True):
    """An ice cream cone, its tip at (x, y), about 10*s wide and 26*s tall, turned by deg; scoops are paints, the
    bottom one first; cherry, a deco color, puts a cherry on top; lattice=False leaves a little cone's waffle plain."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    c = polyp(T([(0, 0), (-5, -15), (5, -15)]))
    for k, col in enumerate(scoops):
        b = -16 - k * 6.4
        p.add(blob(T([(-5.8, b + 1.2), (-5.4, b - 3.2), (-3, b - 6.2), (0, b - 6.8), (3, b - 6.2), (5.4, b - 3.2), (5.8, b + 1.2), (4, b + 2.6),
                      (2, b + 1.4), (0, b + 2.8), (-2, b + 1.4), (-4, b + 2.6)]), 3), col)
    p.add(c, waffle)
    for k in (range(-3, 4) if lattice else ()):
        p.dec(dict(line(flat(T([(k * 3 - 6, -18), (k * 3 + 6, 0)])), 0.4 * s), **{"in": c}), ink)
        p.dec(dict(line(flat(T([(k * 3 + 6, -18), (k * 3 - 6, 0)])), 0.4 * s), **{"in": c}), ink)
    if cherry:
        top = T([(0.6, -22.8 - (len(scoops) - 1) * 6.4)])[0]
        p.dec(curve([(top[0], top[1] - 1.6 * s), (top[0] + 0.8 * s, top[1] - 3.4 * s), (top[0] + 2 * s, top[1] - 4.4 * s)], 0.4 * s), "#4F8A3A")
        p.dec(circ(top[0], top[1], 1.7 * s), cherry)
        p.dec(circ(top[0] - 0.5 * s, top[1] - 0.6 * s, 0.5 * s), WHITE)


p = Pic("deck-chair", "Deck Chair", 3, 10.5, 480)
sky = p.pal("#C4E8FF")
sea = p.pal("#4FB8EC")
sand = p.pal("#FBE2A6")
white = p.pal("#FFFFFF")
wood = p.pal("#E2A65E")
red = p.pal("#FF5A6A")
yel = p.pal("#FFD447")
blue = p.pal("#4F7FEF")
pink = p.pal("#FF9EC4")
green = p.pal("#7ED6A0")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 11, 11, 6.5, yel, yel, 10)
puff_cloud(p, 86, 10, 0.75, white)
for x, y in [(30, 8), (36, 12), (70, 6)]:
    bird(p, x, y, 1.1, w=0.55)
p.add(rect(0, 37, 100, 21), sea)
wavelets(p, [(8, 44), (22, 50), (78, 42), (92, 50), (64, 51), (30, 41)])
p.add(shore(56, 1.2, 6, 104), white)
p.add(shore(60, 1.2, 6, 104), sand)
specks(p, [(40, 96), (60, 97), (8, 66), (94, 64), (78, 98), (50, 66), (24, 64)], "#E8C27A", 0.55)
# the beach umbrella, its pole behind the chair
beach_umbrella(p, 50, 26, 40, 16, [red, white], 8, white, yel, (50, 60), pole_w=2.4)
# the towel, and the sun hat on it
towel = polyp([(1, 74), (27, 70.5), (31, 96), (3, 99.5)])
p.add(towel, pink)
for y0 in (73.6, 90.6):
    p.add(polyp([(-2, y0 + 3.6), (34, y0 - 1.2), (34, y0 + 2.4), (-2, y0 + 7.2)]), white, inside=towel)
sun_hat(p, 15.5, 85.6, 0.9, wood, blue, deg=-8, flower="#FF5A6A")
# the deck chair
deck_chair(p, 52, 76, 1.0, wood, [red, yel, blue, red, yel, blue])
# an ice cream stuck in the sand, and a beach ball
cone(p, 80, 82, 0.95, wood, [pink, green], cherry="#E8304A", deg=6)
p.add(ell(80, 82.6, 3.6, 1.2), sand)
p.dec(line(flat(arc(80, 82.4, 3.6, 1.2, 200, 340, 6)), 0.4), "#D9B470")
beach_ball(p, 89, 90, 8.5, [red, white, yel, white, blue, white])
pics.append(p)


# ---------- Rock Pool ----------

def whelk(p, x, y, s, col, ink, deg=0):
    """A spiral sea snail shell lying on (x, y), about 12*s long, its point to the right, turned by deg; ink draws
    its spiral."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    p.add(blob(T([(-6, 0.6), (-5.6, -3.4), (-2.6, -5.6), (1, -5.2), (3.6, -3.6), (6.4, -1.6), (5.6, 0.4), (2, 1.6), (-2, 2)]), 4), col)
    p.dec(curve(T([(-1.6, -0.6), (-1, -2.6), (-3, -3.4), (-4.4, -1.4), (-3, 0.8), (0, 0.4), (1.2, -2.4), (0.4, -4.6)]), 0.45 * s), ink)
    p.dec(line(flat(T([(2.4, -4.4), (2.8, 0.8)])), 0.4 * s), ink)
    p.dec(line(flat(T([(4.4, -3), (4.6, 0)])), 0.4 * s), ink)

def frond(p, base, pts, w, col):
    """A ribbon of seaweed from base through pts, tapering to a point."""
    shp, _ = tube([base] + pts, [w, w * 0.95, w * 0.7, w * 0.3])
    p.add(shp, col)


p = Pic("rock-pool", "Rock Pool", 4, 9, 480)
sky = p.pal("#C9ECFF")
white = p.pal("#FFFFFF")
sea = p.pal("#4FB8EC")
rock = p.pal("#CFC4B8", "#A79B8F")
pool = p.pal("#B2ECF2", "#86DAE8")
sand = p.pal("#F6DDA6")
orange = p.pal("#FF9A3C")
purple = p.pal("#B48CF0")
red = p.pal("#F2484F")
pink = p.pal("#FF85B5")
green = p.pal("#78CF5F")
dkgreen = p.pal("#2F9E6A")
yel = p.pal("#FFD447")
cream = p.pal("#FFE6CF")
pebble = p.pal("#A9BCD6")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 88, 9, 5, yel, yel, 10)
puff_cloud(p, 22, 8, 0.6, white)
puff_cloud(p, 58, 6, 0.45, white)
p.add(rect(0, 15, 100, 16), sea)
wavelets(p, [(10, 20), (34, 25), (64, 19), (86, 25), (50, 28)])
# the rocks all round, and the pool in their middle
p.add(blob([(-4, 30), (8, 25), (20, 27), (32, 24), (46, 27), (60, 23.5), (74, 27), (88, 24), (104, 27), (104, 104), (-4, 104)], 4), rock)
water = blob([(9, 46), (22, 40.5), (40, 42), (58, 38.5), (76, 41), (90, 48), (93, 64), (88, 80), (74, 89), (52, 91.5), (30, 90.5), (14, 85),
              (6.5, 70), (6, 56)], 5)
p.add(water, band=bline(pool, 2, 0, 46, 0, 84, 0.03))
p.add(blob([(-4, 94), (14, 79), (30, 82), (48, 78.5), (66, 81), (80, 79), (90, 81), (104, 82), (104, 104), (-4, 104)], 4), sand, inside=water)
# seaweed growing up from the bottom
for base, pts, w, col in [((12, 86), [(9, 76), (13, 66), (10, 56)], 3.4, dkgreen), ((17, 88), [(19, 79), (16, 71), (20, 63)], 3, green),
                          ((84, 82), [(88, 72), (84, 63), (88, 54)], 3.4, dkgreen), ((79, 86), [(77, 78), (80, 71), (77, 65)], 2.8, green),
                          ((88, 84), [(92, 78), (91, 70)], 2.6, green)]:
    frond(p, base, pts, w, col)
# pebbles and shells on the sandy bottom
for x, y, rx, ry, col in [(40, 87, 3.4, 2.2, pebble), (47, 89.5, 2.6, 1.7, rock + 1), (58, 87.5, 3, 2, purple), (22, 92, 3, 2, pebble),
                          (73, 88, 2.8, 1.8, pebble), (66, 90, 2.2, 1.6, rock)]:
    p.add(ell(x, y, rx, ry), col)
    p.dec(ell(x - rx * 0.35, y - ry * 0.4, rx * 0.3, ry * 0.2, -15), WHITE)
fan_shell(p, 52, 84, 5.2, cream, "#E8B48F", deg=-10)
whelk(p, 30, 87.5, 0.95, cream, "#D89A6E", deg=8)
# the starfish, the fish and bubbles
starfish(p, 30, 75, 9.5, orange, -6, dots="#FFC27A")
starfish(p, 68, 79, 6.6, purple, 14, dots="#D6BCFA")
little_fish(p, 50, 57, 1.5, 1, yel, orange, orange)
little_fish(p, 70, 64, 1.1, -1, pink, yel, pink)
for x, y, r in [(60, 52, 1.2), (62.5, 48.5, 0.9), (64, 45.5, 0.7), (36, 60, 1), (38, 56.5, 0.7)]:
    p.dec({"ring": [x, y, r, 0.3]}, WHITE)
for x0, y0, x1 in [(24, 50, 34), (40, 66, 50), (56, 72, 64)]:
    p.dec(curve([(x0, y0), ((x0 + x1) / 2, y0 - 0.8), (x1, y0)], 0.45), WHITE)
# rocks round the rim, with anemones and a crab on them
for pts, col in [([(-4, 34), (6, 33), (13, 38), (14, 45), (8, 50), (-4, 52)], rock + 1),
                 ([(30, 39.5), (34, 35.5), (42, 34.5), (48, 37.5), (46, 41.5), (38, 42.5)], rock),
                 ([(60, 38), (59, 28), (63, 19), (70, 14.5), (80, 14.5), (87, 19), (90, 29), (88, 38), (74, 41)], rock + 1),
                 ([(104, 44), (95, 46), (90, 52), (91, 62), (96, 66), (104, 66)], rock + 1),
                 ([(-4, 72), (4, 70), (9, 76), (8, 86), (2, 92), (-4, 92)], rock),
                 ([(80, 104), (82, 94), (90, 88), (98, 86), (104, 88), (104, 104)], rock + 1),
                 ([(30, 104), (34, 96), (44, 93.5), (54, 95), (58, 104)], rock + 1),
                 ([(-4, 104), (-2, 97), (8, 94), (16, 97), (18, 104)], rock + 1)]:
    p.add(blob(pts, 4), col)
for x, y in [(4, 40), (9, 44), (40, 37.5), (93, 56), (96, 60), (88, 94), (46, 98), (6, 99), (62, 35), (87, 33)]:
    p.dec({"ring": [x, y, 0.8, 0.35]}, "#8A7F74")
anemone(p, 20, 43.5, 0.62, red, pink)
anemone(p, 56, 40.5, 0.5, dkgreen, green)
anemone(p, 95, 46.5, 0.48, red, pink)
for x, y, r in [(6, 80, 4.8), (91, 90.5, 4.6), (58, 98.5, 4.2)]:
    limpet = blob([(x - r, y + r * 0.35), (x - r * 0.7, y - r * 0.3), (x - r * 0.1, y - r * 0.8), (x + r * 0.5, y - r * 0.5), (x + r, y + r * 0.35)], 4)
    p.add(limpet, cream)
    for k in (-1, 1):
        p.dec(dict(line([x - r * 0.1, y - r * 0.8, x + k * r * 0.62, y + r * 0.5], 0.4), **{"in": limpet}), "#D8A47E")
big_crab(p, 74.5, 31, 0.33, dict(body=red, belly=red), lift=(2, 0))
pics.append(p)


# ---------- Ice Cream Van ----------

def railing(p, x0, x1, y, h, col, step):
    """A promenade railing from x0 to x1, its top rail at y and its posts h tall, one every step."""
    p.add(rect(x0, y, x1 - x0, 1.8), col)
    p.add(rect(x0, y + h * 0.55, x1 - x0, 1.2), col)
    x = x0 + step / 2
    while x < x1:
        p.add(rect(x - 0.7, y, 1.4, h), col)
        x += step

def ice_cream_van(p, x0, g, s, c):
    """An ice cream van parked facing right, its back at x0 and its wheels on the ground at g; 72*s long and 54*s tall
    to its roof, with a serving hatch under a striped awning and cream dripping along its top. c maps body, stripe,
    cream, glass, glow (inside the hatch), awning, tyre, hub, light and white."""
    Q = lambda a, b: (x0 + a * s, g - b * s)
    P = lambda pts: [Q(a, b) for a, b in pts]
    box = rrect(x0, g - 54 * s, 54 * s, 46 * s, 4 * s)
    cab = blob(P([(51, 8), (51, 40), (53, 42), (60.5, 42), (69, 29.5), (71.6, 26.5), (72.2, 18), (72, 9), (70, 8)]), 3)
    p.add(cab, c["body"])
    p.add(box, c["body"])
    for sh in (box, cab):
        p.add(polyp(P([(-1, 18), (74, 18), (74, 7), (-1, 7)])), c["stripe"], inside=sh)
    p.add(drips(x0, x0 + 54 * s, g - 54 * s, 3.4 * s, 9, 3.4 * s), c["cream"], inside=box)
    p.add(polyp(P([(54.5, 39.6), (60, 39.6), (67.4, 28.4), (54.5, 28.4)])), c["glass"])
    ink = "#C05A82"
    p.dec(line(flat(P([(54.5, 26), (54.5, 18)])), 0.4), ink)
    p.dec(line(flat(P([(54.5, 26), (69, 26)])), 0.4), ink)
    p.dec(polyp(P([(56, 24.6), (59, 24.6), (59, 23.7), (56, 23.7)])), ink)
    p.dec(line(flat(P([(61, 37.6), (63.6, 33.4)])), 0.7), WHITE)
    # the hatch, its counter and the awning over it
    x, y = Q(15, 42)
    p.add(rrect(x, y, 28 * s, 14 * s, 1.6), c["glow"])
    x, y = Q(13.5, 29.2)
    p.add(rrect(x, y, 31 * s, 2.8 * s, 1), c["white"])
    awning(p, x0 + 13 * s, x0 + 45 * s, g - 48 * s, g - 43.4 * s, [c["awning"], c["white"]], 8)
    # lights, bumpers and wheels
    p.add(ell(*Q(71.4, 21.5), 1.3 * s, 2 * s), c["light"])
    for a0, w in [(-1.6, 7), (65, 8.6)]:
        x, y = Q(a0, 11.2)
        p.add(rrect(x, y, w * s, 3.4 * s, 1.2 * s), c["hub"])
    p.add(ell(*Q(1, 23.5), 1.2 * s, 1.8 * s), c["stripe"])
    for a0 in (13, 59):
        wheel(p, *Q(a0, 6.4), 6.4 * s, c["tyre"], c["hub"])


p = Pic("ice-cream-van", "Ice Cream Van", 5, 8, 600)
sky = p.pal("#A9DCFF", "#C6E8FF", "#E2F4FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
sea = p.pal("#5BC0EE", "#3FA4DD")
sand = p.pal("#FBE2A6")
red = p.pal("#F2525E")
rail = p.pal("#2FA8B5")
pave = p.pal("#ECE5DA")
vpink = p.pal("#FFB8D2", "#F07BA6")
cream = p.pal("#FFF3D6")
glass = p.pal("#A6D8F7")
dark = p.pal("#3B3F52")
gray = p.pal("#C3C8D6")
glow = p.pal("#FFEFAE")
mint = p.pal("#8FE0B8")
waffle = p.pal("#E8B062")
choc = p.pal("#8A5A3B")
berry = p.pal("#B48CF0")
straw = p.pal("#FF6F9E")
orange = p.pal("#FF9A3C")
blue = p.pal("#4F8DF0")
skin1, skin2, skin3, skin4 = (p.pal(c) for c in ("#F9DCC4", "#E8B98F", "#8D5A3B", "#C68E5E"))
black, ginger, blonde = (p.pal(c) for c in ("#2B2230", "#D9652B", "#F3D27E"))
p.add(rect(0, 0, 100, 32), band=bline(sky, 3, 0, 0, 0, 30, 0.03))
sun(p, 10, 9, 5.5, yel, yel, 10)
puff_cloud(p, 82, 10, 0.8, white)
puff_cloud(p, 30, 7, 0.55, white)
p.add(rect(0, 29, 100, 17), band=bline(sea, 2, 0, 30, 0, 45, 0.03))
wavelets(p, [(6, 34), (20, 40), (70, 33), (80, 40), (34, 37)])
sailboat(p, 91, 44, 0.5, {"hull": red, "sail": (white, yel), "jib": (white, white), "mast": "#6B4A2E", "stripes": (2, 1)}, d=-1)
# the beach, and a little umbrella on it
p.add(shore(45, 0.8, 6, 58), white)
p.add(shore(47, 0.8, 6, 58), sand)
beach_umbrella(p, 12, 45, 9, 4.6, [red, white], 4, white, red, (12, 51), pole_w=1.2)
# the promenade: its railing and its paving
p.add(rect(0, 57, 100, 43), pave)
railing(p, -1, 35, 50, 7.5, rail, 7)
for x0, y0, x1, y1 in [(0, 64.4, 33, 64.4), (8, 57.5, 8, 64.4), (22, 57.5, 22, 64.4), (64, 94, 100, 94), (70, 88.6, 70, 94), (84, 88.6, 84, 94),
                       (98, 88.6, 98, 94), (77, 94, 77, 100), (91, 94, 91, 100)]:
    p.dec(line([x0, y0, x1, y1], 0.35), "#CFC4B4")
# the van, with a giant cone on its roof, a seagull hoping for a lick, and cones on its side
p.add(rect(54.8, 36.2, 6, 3.4), gray)
cone(p, 57.8, 37, 0.8, waffle, [straw, mint, choc], cherry="#E8304A")
ice_cream_van(p, 33, 88, 0.9, dict(body=vpink, stripe=vpink + 1, cream=cream, glass=glass, glow=glow, awning=mint, tyre=dark,
                                   hub=gray, light=yel, white=white))
gull_sit(p, 40, 39.6, 0.75, white, gray, "#FF9A3C")
p.add(rrect(66.5, 63.4, 12, 13, 2), white)
for x, col in [(69.6, yel), (75.4, berry)]:
    cone(p, x, 75.2, 0.5, waffle, [col], lattice=False)
# the ice cream man, handing a cone over the counter
bust(p, 66.5, 55.8, 3.0, skin4, choc, "short", white, w=1.6, bottom=2.0, blush="#D98290")
p.add(polyp([(63.2, 53.4), (63.8, 50.8), (69.2, 50.8), (69.8, 53.4)]), white)
p.add(curve([(65.6, 59.4), (65.2, 61.4), (65, 62.4)], 2.2), white)
# the children in the queue
kid(p, 58, 75.2, 0.64, {"skin": skin3, "hair": black, "blush": "#B0606A", "shirt": berry, "shoe": red},
    hair="puff", outfit="dress", arms=("down", [(6.3, 11.5), (8, 2), (8.5, -8)]), legs="stand", mouth="open", look=0.4)
ties(p, 58, 75.2, 0.64, "puff", "#FFD447")
kid(p, 24.5, 75.2, 0.64, {"skin": skin1, "hair": ginger, "blush": "#F2A0A8", "shirt": mint, "pants": blue, "shoe": blue},
    hair="pigtails", outfit="shorts", arms=("hip", "down"), legs="stand", look=0.4)
ties(p, 24.5, 75.2, 0.64, "pigtails", "#FF6F9E")
kid(p, 7.5, 75.2, 0.64, {"skin": skin2, "hair": blonde, "blush": "#E8909A", "shirt": orange, "pants": blue, "shoe": red},
    hair="short", outfit="trousers", arms=("down", "front"), legs="stand", glasses=True, mouth="open")
cone(p, 10.4, 87.4, 0.38, waffle, [choc, cream], deg=-6)
cone(p, 63.2, 70.6, 0.42, waffle, [straw], cherry="#E8304A", deg=-6)
p.add(circ(64.2, 63.6, 1.3), skin4)
# seagulls
for x, y, s_, deg in [(22, 14.5, 0.9, -6), (40, 24.5, 0.7, 8), (72, 15, 0.8, -4)]:
    gull_fly(p, x, y, s_, white, gray, deg)
pics.append(p)


# ---------- Beach Huts ----------

def beach_hut(p, x, base, w, h, c, stripes=None, flag=None):
    """A little wooden beach hut standing on the sand at base, from x to x + w, its walls h tall under a pointed roof.
    c maps wall, roof, door, trim (the roof's edge and the step), glass and knob (a deco color); stripes, a paint,
    paints every other plank of its walls; flag, a paint, flies a pennant from the top of its roof."""
    top = base - h
    walls = rect(x, top, w, h)
    p.add(walls, c["wall"])
    if stripes:
        n = 6
        for k in range(1, n, 2):
            p.add(rect(x + w * k / n, top, w / n, h), stripes)
    p.add(polyp([(x - 1.4, top + 0.6), (x + w / 2, top - w * 0.46 - 0.8), (x + w + 1.4, top + 0.6)]), c["trim"])
    p.add(polyp([(x + 0.2, top), (x + w / 2, top - w * 0.46 + 0.8), (x + w - 0.2, top)]), c["roof"])
    p.add(circ(x + w / 2, top - w * 0.17, w * 0.1), c["glass"])
    dw, dh = w * 0.46, h * 0.76
    door = rect(x + (w - dw) / 2, base - dh, dw, dh)
    p.add(door, c["door"])
    p.add(rect(x + (w - dw) / 2 + dw * 0.2, base - dh + dh * 0.12, dw * 0.6, dh * 0.3), c["glass"])
    p.dec(circ(x + (w + dw) / 2 - dw * 0.18, base - dh * 0.45, 0.45), c["knob"])
    p.add(rect(x - 1, base, w + 2, 1.8), c["trim"])
    for xx in (x + 0.6, x + w - 0.6):
        p.dec(line([xx, top + 0.6, xx, base], 0.3), "#FFFFFF")
    if flag:
        px, py = x + w / 2, top - w * 0.46 - 0.8
        p.dec(line([px, py, px, py - 6], 0.4), "#6B4A2E")
        pennant(p, px, py - 6, 5.4, 3.4, flag)

def lighthouse(p, x, base, h, w, c):
    """A striped lighthouse standing on base at x, h tall to its cap and w wide at its foot. c maps tower, band,
    rail, lamp and cap."""
    t = base - h * 0.74
    tower = polyp([(x - w / 2, base), (x + w / 2, base), (x + w * 0.36, t), (x - w * 0.36, t)])
    p.add(tower, c["tower"])
    for k in range(2):
        y0 = base - h * (0.18 + 0.27 * k)
        p.add(rect(x - w, y0 - h * 0.12, 2 * w, h * 0.12), c["band"], inside=tower)
    p.add(rect(x - w * 0.5, t - h * 0.05, w, h * 0.05), c["rail"])
    p.add(rect(x - w * 0.3, t - h * 0.16, w * 0.6, h * 0.11), c["lamp"])
    p.add(blob([(x - w * 0.44, t - h * 0.15), (x - w * 0.2, t - h * 0.23), (x, t - h * 0.26), (x + w * 0.2, t - h * 0.23), (x + w * 0.44, t - h * 0.15)], 3),
          c["cap"])
    p.dec(line([x, t - h * 0.16, x, t - h * 0.05], 0.35), INK)
    p.dec(circ(x, t - h * 0.27, 0.6), INK)
    for a in (-18, -6, 6, 186, 174, 162):
        p.dec(line(flat([at(x, t - h * 0.105, w * 0.6, a), at(x, t - h * 0.105, w * 1.1, a)]), 0.5), "#FFE066")
    p.add(blob([(x - w * 0.18, base), (x - w * 0.18, base - h * 0.1), (x, base - h * 0.13), (x + w * 0.18, base - h * 0.1), (x + w * 0.18, base)], 2),
          c["band"])

def sandcastle(p, x, base, s, col, door, flag=None):
    """A sandcastle on the sand at base, its middle at x: a wall between two towers, about 22*s wide and 18*s tall,
    with a door; flag, a paint, flies a little flag from its middle."""
    P = lambda pts: [(x + a * s, base - b * s) for a, b in pts]
    for sx in (-1, 1):
        p.add(polyp(P([(sx * 6, 0), (sx * 11, 0), (sx * 10.4, 13), (sx * 6.6, 13)])), col)
        for k in range(2):
            a0 = sx * (6.6 + k * 2.6)
            p.add(polyp(P([(a0, 12.8), (a0 + sx * 1.6, 12.8), (a0 + sx * 1.6, 15.4), (a0, 15.4)])), col)
    p.add(polyp(P([(-7, 0), (7, 0), (6.6, 9.6), (-6.6, 9.6)])), col)
    for a0 in (-6, -1.6, 2.8):
        p.add(polyp(P([(a0, 9.4), (a0 + 3, 9.4), (a0 + 3, 12), (a0, 12)])), col)
    p.add(blob(P([(-2.4, 0), (-2.4, 4), (0, 6), (2.4, 4), (2.4, 0)]), 2), door)
    for sx in (-1, 1):
        p.dec(circ(*P([(sx * 8.5, 8.5)])[0], 0.7 * s), "#B9864A")
    if flag:
        tx, ty = P([(0.4, 12)])[0]
        p.dec(line([tx, ty, tx, ty - 8 * s], max(0.3, 0.5 * s)), "#7A5A3A")
        pennant(p, tx, ty - 8 * s, 5 * s, 3.4 * s, flag)

def pier(p, x0, x1, deck, sea_y, c):
    """A seaside pier from x0 out to sea at x1 (x1 < x0), its deck at deck on legs down to sea_y, with a railing,
    lamps and a domed pavilion at its end. c maps deck, leg, rail, wall, dome, glass and lamp (a deco color)."""
    for x in range(int(x1) + 3, int(x0) + 4, 5):
        p.add(rect(x - 0.7, deck + 2, 1.4, sea_y - deck - 2), c["leg"])
    for x in range(int(x1) + 3, int(x0) - 1, 5):
        p.dec(line([x, deck + 2.6, x + 5, sea_y - 1.6], 0.35), "#7A5A3A")
        p.dec(line([x + 5, deck + 2.6, x, sea_y - 1.6], 0.35), "#7A5A3A")
    p.add(rect(x1, deck - 4, x0 - x1, 1.2), c["rail"])
    for x in range(int(x1) + 2, int(x0) + 1, 3):
        p.dec(line([x, deck - 3, x, deck], 0.4), "#FFFFFF")
    p.add(rect(x1, deck, x0 - x1, 2.6), c["deck"])
    for x in range(int(x1) + 16, int(x0), 10):
        p.dec(line([x, deck, x, deck - 9], 0.45), "#3B3F52")
        p.dec(circ(x, deck - 9.4, 1.1), c["lamp"])
    # the pavilion at its end
    px = x1 + 7
    p.add(rect(px - 6.5, deck - 8, 13, 8), c["wall"])
    for k in (-1, 1):
        p.add(blob([(px + k * 3.4 - 1.6, deck - 1.4), (px + k * 3.4 - 1.6, deck - 5), (px + k * 3.4, deck - 6.4), (px + k * 3.4 + 1.6, deck - 5),
                    (px + k * 3.4 + 1.6, deck - 1.4)], 2), c["glass"])
    p.add(rect(px - 7.4, deck - 9.6, 14.8, 1.8), c["rail"])
    p.add(blob([(px - 6.6, deck - 9.4), (px - 5.6, deck - 13.6), (px - 2.6, deck - 16.4), (px, deck - 17), (px + 2.6, deck - 16.4),
                (px + 5.6, deck - 13.6), (px + 6.6, deck - 9.4)], 4), c["dome"])
    p.dec(line([px, deck - 17, px, deck - 21], 0.4), "#3B3F52")
    p.dec(polyp([(px, deck - 21), (px + 3, deck - 20.1), (px, deck - 19.2)]), "#F2525E")

def kite(p, x, y, w, h, c1, c2, tail, bows):
    """A diamond kite centred on (x, y), w wide and h tall, in four panes of two paints; its tail is a deco line from
    its bottom through the points in tail, with bows (deco colors) tied along it."""
    top, right, bottom, left = (x, y - h / 2), (x + w / 2, y - h * 0.12), (x, y + h / 2), (x - w / 2, y - h * 0.12)
    mid = (x, y - h * 0.12)
    for k, (a, b) in enumerate([(top, right), (right, bottom), (bottom, left), (left, top)]):
        p.add(polyp([mid, a, b]), c1 if k % 2 == 0 else c2)
    p.dec(line([*top, *bottom], 0.35), "#6B4A2E")
    p.dec(line([*left, *right], 0.35), "#6B4A2E")
    tail = smooth([bottom] + tail, False, 6)
    p.dec(line(flat(tail), 0.35), "#6B7385")
    for k, col in enumerate(bows):
        bx, by = tail[min(len(tail) - 1, 5 + k * 6)]
        p.dec(polyp([(bx - 1.2, by - 0.7), (bx + 1.2, by + 0.7), (bx + 1.2, by - 0.7), (bx - 1.2, by + 0.7)]), col)


p = Pic("beach-huts", "Beach Huts", 6, 6, 800)
sky = p.pal("#A9DCFF", "#C6E8FF", "#E2F4FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
sea = p.pal("#7FD0F2", "#55B8E8", "#3A9AD6")
sand = p.pal("#FCE6B2", "#F5D592")
red = p.pal("#F2525E")
pink = p.pal("#FF9EC4")
orange = p.pal("#FF9A3C")
mint = p.pal("#7ED9B2")
blue = p.pal("#4F8DF0")
purple = p.pal("#B48CF0")
teal = p.pal("#2FB5A0")
navy = p.pal("#3B4A8F")
glass = p.pal("#A6D8F7")
wood = p.pal("#C98B55", "#8F5E36")
rock = p.pal("#B3A89A", "#8C8073")
lamp = p.pal("#FFF3A6")
castle = p.pal("#E5AE62")
gray = p.pal("#C3C8D6")
skins = [p.pal(c) for c in ("#F9DCC4", "#E8B98F", "#C68E5E", "#8D5A3B", "#5E3B26")]
black, brown, blonde, ginger = (p.pal(c) for c in ("#2A1F1A", "#6B4226", "#F2C75C", "#D9652B"))
p.add(rect(0, 0, 100, 30), band=bline(sky, 3, 0, 0, 0, 28, 0.03))
sun(p, 90, 8, 4.6, yel, yel, 10)
puff_cloud(p, 32, 8, 0.8, white)
puff_cloud(p, 58, 7, 0.55, white)
p.add(rect(0, 27, 100, 37), band=bline(sea, 3, 0, 28, 0, 56, 0.02))
# the lighthouse on its rocks, out on the left
p.add(blob([(-4, 40), (2, 34.5), (8, 33), (16, 34), (22, 37.5), (24, 41.5), (-4, 42)], 3), band=bline(rock, 2, 0, 34, 0, 41))
lighthouse(p, 11, 35.5, 30, 8, dict(tower=white, band=red, rail=navy, lamp=lamp, cap=red))
# the pier, reaching out to sea from the right
pier(p, 101, 54, 38, 52, dict(deck=wood, leg=wood + 1, rail=white, wall=white, dome=mint, glass=glass, lamp="#FFE066"))
# sailing boats
sailboat(p, 32, 46, 0.55, {"hull": red, "rim": white, "sail": (white, blue), "jib": (yel, yel), "mast": "#6B4A2E"})
sailboat(p, 46, 51.5, 0.38, {"hull": purple, "sail": (white, pink), "jib": (white, white), "mast": "#6B4A2E", "flag": "#FFD447",
                             "stripes": (2, 1)}, d=-1)
wavelets(p, [(6, 47), (20, 52), (40, 40), (60, 47), (78, 53), (92, 46), (24, 33), (70, 31)], r=1.3)
# the sand, the sea's edge hidden behind the huts
p.add(shore(63, 0.6, 8, 104), band=bline(sand, 2, 0, 66, 0, 100))
# the row of beach huts, each flying a pennant
HUTS = [(red, white, yel, white, None, blue), (yel, blue, red, white, None, pink), (blue, white, pink, white, white, yel),
        (pink, purple, mint, white, None, orange), (mint, red, blue, white, white, red), (orange, navy, white, white, None, mint)]
for k, (wall, roof, door, trim, stripes, flag) in enumerate(HUTS):
    beach_hut(p, 3 + k * 16, 72, 12.4, 14.6, dict(wall=wall, roof=roof, door=door, trim=trim, glass=glass, knob="#3B3F52"), stripes=stripes,
              flag=flag)
# gulls
for x, y, s_, deg in [(46, 16, 0.75, -6), (22, 14, 0.6, 5), (36, 24, 0.55, 8)]:
    gull_fly(p, x, y, s_, white, gray, deg)
gull_sit(p, 92, 33.8, 0.6, white, gray, "#FF9A3C")
# family on the left: a red umbrella, a towel, a mum in its shade and a boy building a sandcastle
towel = polyp([(2.5, 87), (27, 85.5), (29, 96), (2, 97.5)])
p.add(towel, teal)
for x0 in (4.6, 19.6, 24.4):
    p.add(polyp([(x0, 84), (x0 + 2.2, 84), (x0 + 2.6, 99), (x0 + 0.4, 99)]), white, inside=towel)
sitter(p, 11, 80, 3.2, dict(skin=skins[4], hair=black, top=yel, sleeve=yel, front=white, legs=purple, shoes=red), "puffs",
       blush="#B0626A")
beach_umbrella(p, 17, 74, 14, 6.4, [red, white], 6, white, red, (19, 96), deg=-6, pole_w=1.2)
kid(p, 34, 80, 0.42, {"skin": skins[1], "hair": ginger, "blush": "#F2A0A8", "shirt": blue, "pants": red, "shoe": red},
    hair="short", outfit="shorts", arms=("out", [(6.3, 11.5), (9, 16), (12.5, 18.5)]), legs="wide", mouth="open")
p.add(polyp([(40.6, 92), (43.4, 91.2), (44.4, 95), (41.6, 95.8)]), yel)
p.dec(line([39.4, 87.4, 42, 91.6], 0.8), "#8A5A34")
sandcastle(p, 49, 97, 0.6, castle, wood, flag=red)
beach_ball(p, 36.5, 96.6, 3.1, [red, white, yel, white, blue, white])
# a girl running along with her kite
kid(p, 56, 76, 0.4, {"skin": skins[3], "hair": brown, "blush": "#C0707A", "shirt": orange, "pants": purple, "shoe": blue},
    hair="curls", outfit="skirt", arms=("down", "cheer"), legs="run", mouth="open")
kite(p, 80, 15, 8, 10, red, yel, [(78, 25), (81, 28.5), (79, 32)], ["#4F8DF0", "#FF9EC4", "#7ED9B2"])
p.dec(curve([(62.2, 77), (68, 52), (75, 32), (80, 20)], 0.3), "#6B7385")
# family on the right: a dad and his little girl, hand in hand, a striped deck chair and a blue umbrella
beach_umbrella(p, 88, 75, 12, 5.6, [blue, yel], 6, white, blue, (89, 96), deg=4, pole_w=1.2)
deck_chair(p, 90.5, 90, 0.42, wood, [pink, white, pink], legs=False)
dx, dy, dr = 76, 75, 3.5
stander(p, dx, dy, dr, dict(skin=skins[0], hair=blonde, top=teal, legs=navy, shoes=wood + 1), "short", blush="#F2A0A8")
hx, hy = dx - 1.34 * dr, dy + 2.85 * dr
stander(p, hx - 1.34 * 2.9, hy - 2.35 * 2.9, 2.9, dict(skin=skins[2], hair=black, top=pink, legs=yel, shoes=purple), "bob", dress=True,
        kid=True, blush="#D98290")
sandcastle(p, 82, 98, 0.5, castle, wood, flag=blue)
starfish(p, 96, 98, 3.0, orange, 10, face=False)
starfish(p, 58, 97, 2.8, pink, -12, face=False)
pics.append(p)
