"""Pets shelf: a goldfish bowl, a hamster with a sunflower seed, a tortoise munching a strawberry, a kitten tumbling
out of a knitting basket, a puppy's bath time and a pet shop."""
import math
from shapes import *
from royal import INK, smile, little_fish
from bunnies import daisy, bunny
from animals import kitten
from families import dog, bust
from children import kid, ties
from bugs import leaf_shape, butterfly, inside_poly

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"


def wave_top(x0, x1, y, amp, n, bottom):
    """A region below a gentle wave from x0 to x1 around y, down to bottom: for clipping water to its surface."""
    pts = [(x0 + (x1 - x0) * k / (n * 4), y + amp * math.sin(math.pi * k / 2)) for k in range(n * 4 + 1)]
    return polyp(pts + [(x1, bottom), (x0, bottom)])


# ---------- Goldfish Bowl ----------

def goldfish(p, x, y, s, body, fin, d=-1):
    """A round, happy goldfish centred on its body at (x, y), about 40*s long with its tail, facing left (d=-1) or
    right (d=1)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(blob(P([(-6, -8), (-3, -14.5), (4, -15), (8, -8)]), 4), fin)
    p.add(ell(X(1), Y(9.6), 4.6 * s, 3 * s, -d * 25), fin)
    p.add(blob(P([(-10, 0), (-17, -9.5), (-25, -11), (-22.5, -3), (-20, 0), (-22.5, 3), (-25, 11), (-17, 9.5)]), 5), fin)
    p.add(ell(x, y, 14 * s, 10.5 * s), body)
    p.add(ell(X(-0.5), Y(3), 4.4 * s, 2.8 * s, d * 30), fin)
    # fin lines, scales and the face
    fc = "#F0A040"
    for a, b, c, e in [(-13, -2, -21, -6), (-13, 2, -21, 6), (-14, 0, -19, 0)]:
        p.dec(line(flat(P([(a, b), (c, e)])), 0.5 * s), fc)
    for a in (-1, 2.5, 6):
        p.dec(line(flat(P([(a, -12.5), (a + 1.5, -9)])), 0.45 * s), fc)
    body_shape = ell(x, y, 14 * s, 10.5 * s)
    for a, b in [(-6, -4), (-2, 0.5), (-6, 5), (-9.5, 0.5), (-2.5, -7.5)]:
        p.dec(dict(line(flat(P(arc(a, b, 2.4, 2.4, -60, 60, 6))), 0.45 * s), **{"in": body_shape}), "#E8692A")
    p.dec(circ(X(8), Y(-2.5), 3.2 * s), WHITE)
    p.dec(circ(X(8.7), Y(-2.2), 2.1 * s), INK)
    p.dec(circ(X(8.2), Y(-3), 0.75 * s), WHITE)
    p.dec(ell(X(6.5), Y(3.6), 2 * s, 1.2 * s), BLUSH)
    smile(p, X(10.2), Y(3.6), 1.9 * s, "#B54A2E", 0.6 * s)


p = Pic("goldfish", "Goldfish Bowl", 1, 20, 240)
wall = p.pal("#E6E0FF")
table = p.pal("#F5C690")
glass = p.pal("#F2FBFF")
water = p.pal("#8FD8F7")
orange = p.pal("#FF8A3D")
peach = p.pal("#FFC66E")
green = p.pal("#5CC46A")
p.add(rect(0, 0, 100, 100), wall)
for r in range(6):
    for c in range(7):
        x, y = 4 + c * 16 + (8 if r % 2 else 0), 5 + r * 14
        if y < 80 and math.hypot(x - 50, y - 50) > 36.5 and not (25 < x < 75 and y < 27): p.dec(circ(x, y, 1), "#D6CCF7")
p.add(rect(0, 82, 100, 18), table)
p.dec(line([0, 86.5, 100, 86.5], 0.6), "#D9A266")
for x0, y0, x1 in [(6, 92, 30), (44, 95, 70), (78, 90, 96)]:
    p.dec(line([x0, y0, x1, y0], 0.5), "#E0AE74")
# the bowl, the water and the rim
cx, cy, rb = 50, 50, 34
bowl = circ(cx, cy, rb)
p.add(bowl, glass, inside=rect(0, 21, 100, 61))
p.add(bowl, water, inside=wave_top(10, 90, 33, 1.2, 5, 82))
p.add(blob([(28, 21), (29, 18), (50, 17.5), (71, 18), (72, 21), (71, 24), (50, 24.5), (29, 24)], 3), peach)
# the plant, the pebbles and the fish
for pts, ws in [([(33, 79), (28, 70), (32, 61), (27, 52), (31, 44)], [6.4, 5.6, 4.6]),
                ([(39, 79), (41, 72), (37, 64), (41, 57)], [5.8, 4.8]),
                ([(66, 79), (70, 73), (67, 66), (70, 60)], [5.8, 4.6])]:
    p.add(tube(pts, ws)[0], green, inside=bowl)
p.add(blob([(16, 82), (17, 76), (24, 74.5), (32, 76), (40, 74), (50, 75.5), (60, 74), (68, 76), (76, 74.5), (83, 76), (84, 82)], 4),
      peach, inside=bowl)
for x, y, rx, ry, c in [(33, 77.8, 4.8, 3.2, glass), (47, 78.4, 5, 3.2, orange), (59.5, 78.2, 4.6, 3.2, glass), (68, 77.4, 4, 2.9, orange)]:
    p.add(ell(x, y, rx, ry), c, inside=bowl)
goldfish(p, 55, 50, 1.08, orange, peach, d=-1)
p.add(circ(37, 41, 2.4), glass)
for x, y, r in [(41, 35.5, 1.5), (38.5, 30.5, 1.1)]:
    p.dec({"ring": [x, y, r, 0.4]}, WHITE)
# shine on the glass
p.dec(line(flat(arc(cx, cy, rb - 4, rb - 4, 200, 232, 8)), 1.4), WHITE)
p.dec(line(flat(arc(cx, cy, rb - 4, rb - 4, 238, 246, 3)), 1.4), WHITE)
p.dec(line([37, 33.5, 44, 32.8], 0.5), "#5FB8E0")
pics.append(p)


# ---------- Hamster ----------

def seed_shape(x, y, w, h, deg=0):
    """A sunflower seed: pointed at the top, round at the bottom, w wide and h tall, turned by deg."""
    pts = [(x, y - h / 2), (x + w * 0.32, y - h * 0.28), (x + w / 2, y + h * 0.08), (x + w * 0.36, y + h * 0.4), (x, y + h / 2),
           (x - w * 0.36, y + h * 0.4), (x - w / 2, y + h * 0.08), (x - w * 0.32, y - h * 0.28)]
    return blob(turn(pts, x, y, deg), 4)

def seed_stripes(p, x, y, w, h, deg=0, col=WHITE, lw=0.5):
    for k in (-1, 1):
        pts = turn([(x + k * w * 0.18, y - h * 0.3), (x + k * w * 0.24, y + h * 0.05), (x + k * w * 0.16, y + h * 0.36)], x, y, deg)
        p.dec(curve(pts, lw), col)

def hamster(p, x, y, s, c, seed=True):
    """A chubby hamster sitting up and facing us, its head's middle at (x, y), about 76*s tall, its cheeks puffed out,
    holding a sunflower seed. c maps fur, cream (cheeks, muzzle and tummy), pink (ears, paws, feet) and seed."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    for sx in (-1, 1):
        p.add(circ(X(sx * 13.5), Y(-15.5), 6 * s), c["fur"])
        p.add(circ(X(sx * 14), Y(-16), 3.4 * s), c["pink"])
    p.add(ell(x, Y(27), 23 * s, 22 * s), c["fur"])
    p.add(circ(x, y, 18 * s), c["fur"])
    p.add(ell(x, Y(30), 15 * s, 16 * s), c["cream"])
    for sx in (-1, 1):
        p.add(ell(X(sx * 12.5), Y(8.5), 10 * s, 8.6 * s), c["cream"])
        p.add(ell(X(sx * 11), Y(49), 6.4 * s, 3.6 * s), c["pink"])
    p.add(ell(x, Y(10), 6.5 * s, 6 * s), c["cream"])
    for sx in (-1, 1):
        for k in (-1, 0, 1):
            p.dec(line([X(sx * 11 + k * 2.4), Y(47.6), X(sx * 11 + k * 2.6), Y(50.2)], 0.4 * s), "#E07A93")
    if seed:
        for sx in (-1, 1):
            p.add(curve([(X(sx * 19), Y(16)), (X(sx * 13), Y(20)), (X(sx * 6.5), Y(19.5))], 6 * s), c["fur"])
        p.add(seed_shape(x, Y(17), 9 * s, 15 * s), c["seed"])
        seed_stripes(p, x, Y(17), 9 * s, 15 * s, lw=0.55 * s)
        for sx in (-1, 1):
            p.add(ell(X(sx * 5.4), Y(19.6), 3.4 * s, 3 * s), c["pink"])
            p.dec(line([X(sx * 4.4), Y(18.4), X(sx * 3.2), Y(19.4)], 0.35 * s), "#E07A93")
    # the face
    for sx in (-1, 1):
        p.dec(ell(X(sx * 7.6), Y(-4), 2.5 * s, 3 * s), INK)
        p.dec(circ(X(sx * 7.6 - 0.8), Y(-5.2), 0.95 * s), WHITE)
        p.dec(ell(X(sx * 13), Y(5.5), 2.6 * s, 1.6 * s), BLUSH)
        for k in (-1, 1):
            p.dec(line([X(sx * 7), Y(6 + k * 0.6), X(sx * 15.5), Y(5 + k * 2.2)], 0.3 * s), "#B89A86")
    p.dec(ell(x, Y(4.3), 2 * s, 1.4 * s), "#F27A97")
    p.dec(line([x, Y(5.6), x, Y(7.2)], 0.4 * s), INK)
    for sx in (-1, 1):
        p.dec(line(flat(arc(X(sx * 1.4), Y(7.2), 1.4 * s, 1.1 * s, 0, 180, 6)), 0.4 * s), INK)
    p.dec(rect(X(-1), Y(8.6), 2 * s, 1.6 * s), WHITE)
    p.dec(line([x, Y(8.6), x, Y(10.2)], 0.2 * s), "#B9B4C4")


p = Pic("hamster", "Hamster", 2, 18, 240)
sky = p.pal("#D8F1FF")
straw = p.pal("#F7E0A3")
fur = p.pal("#F4A65A")
cream = p.pal("#FFF4E2")
pink = p.pal("#FF9EB5")
seedc = p.pal("#545066")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), sky)
for x, y in [(10, 12), (25, 28), (8, 48), (90, 46), (76, 30)]:
    p.dec(heart(x, y, 3.4), "#BFE2F7")
# a sunflower in the corner
for k in range(10):
    p.add(ell(*at(86, 14, 9, k * 36), 5, 2.8, k * 36), yel)
p.add(circ(86, 14, 6.2), seedc)
for k in range(8):
    p.dec(circ(*at(86, 14, 3.4, k * 45), 0.6), "#7A7490")
p.add(blob([(-4, 80), (14, 77), (30, 79), (50, 77), (70, 79), (86, 76.5), (104, 79), (104, 104), (-4, 104)], 4), straw)
for x, y, a in [(8, 86, 10), (20, 94, -20), (80, 92, 15), (92, 86, -10), (36, 96, 5), (66, 97, -8), (4, 96, 30)]:
    p.dec(line([*at(x, y, 3, a), *at(x, y, 3, a + 180)], 0.6), "#DDBA6E")
for x, y, a in [(14, 90, -40), (88, 93, 30)]:
    p.add(seed_shape(x, y, 4.4, 7, a), seedc)
    seed_stripes(p, x, y, 4.4, 7, a, lw=0.4)
hamster(p, 50, 36, 1.0, dict(fur=fur, cream=cream, pink=pink, seed=seedc))
pics.append(p)


# ---------- Tortoise ----------

def strawberry(p, x, y, s, red, leaf, deg=0, bite=None):
    """A strawberry centred on (x, y), about 12*s wide and 15*s tall, its tip turned by deg from pointing down; bite is
    a paint for a bite out of its side (the side its tip turns towards)."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    berry = blob(T([(0, -5.6), (4.6, -5.4), (6.2, -1.6), (5, 3.2), (2.2, 6.6), (0, 7.6), (-2.2, 6.6), (-5, 3.2), (-6.2, -1.6), (-4.6, -5.4)]), 4)
    p.add(berry, red)
    if bite:
        for a, b, r in [(-2.2, 7.4, 2.8), (2, 7, 2.5)]:
            p.add(circ(*T([(a, b)])[0], r * s), bite, inside=berry)
    p.add(blob(T([(0, -4.4), (-4.6, -6.6), (-2, -7.2), (-1.6, -9.6), (0, -7.8), (1.6, -9.6), (2, -7.2), (4.6, -6.6)]), 2), leaf)
    for a, b in [(-2.6, -2), (1, -2.8), (3.6, -0.6), (-0.8, 0.8), (2.2, 2.6), (-3, 2.6), (0.2, 4.6), (-1, -0.6)]:
        q = T([(a, b)])[0]
        if not bite or b < 4:
            p.dec(ell(q[0], q[1], 0.35 * s, 0.55 * s, deg), "#FFE57A")

def tortoise(p, x, y, s, c, d=1, munch=False):
    """A little tortoise walking to the right (d=1) or left (d=-1), its feet on y, about 70*s long from its tail to its
    nose and 34*s tall. c maps shell, plate (the plates on its shell), rim and skin; munch=True lowers its head to
    eat something on the ground just in front of it, at about (x + 44*s*d, y - 6*s)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    skin = c["skin"]
    p.add(blob(P([(-20, -9), (-27.5, -5.5), (-26.5, -3.6), (-20, -4)]), 3), skin)
    for a in (-6, 19):
        p.add(blob(P([(a - 3.4, -9), (a + 3.4, -9), (a + 3.6, -1), (a - 3.6, -1)]), 3), skin)
    hx, hy = (31, -10) if munch else (32, -16)
    neck = [(15, -9), (23, -10.5), (hx - 3, hy + 0.5)] if munch else [(15, -9), (23, -12.5), (hx - 3, hy + 1)]
    p.add(tube(P(neck), [9 * s, 7.6 * s, 7 * s])[0], skin)
    p.add(ell(X(hx), Y(hy), 8.2 * s, 6.8 * s, d * (10 if munch else -8)), skin)
    for a in (-14, 11):
        p.add(blob(P([(a - 4.4, -10), (a + 4.4, -10), (a + 5, 0), (a - 5, 0)]), 3), skin)
        for k in (-1, 0, 1):
            p.dec(line(flat(P([(a + k * 2.6, -1.8), (a + k * 2.6, 0)])), 0.4 * s), "#3E7A45")
    box = rect(X(-30) if d > 0 else X(30), Y(-40), 60 * s, 30.5 * s)
    p.add(ell(X(0), Y(-9), 24.5 * s, 23 * s), c["shell"], inside=box)
    clip = ell(X(0), Y(-9), 22.4 * s, 20.8 * s)
    for a, b, r in [(0, -24, 6.4), (-13.2, -19.6, 5.6), (13.2, -19.6, 5.6), (-20.6, -12.6, 4.4), (-6.8, -13.4, 4.8), (6.8, -13.4, 4.8),
                    (20.6, -12.6, 4.4)]:
        p.add(blob(P([(a + r * math.cos(math.radians(k * 60)), b + r * math.sin(math.radians(k * 60)) * 0.9) for k in range(6)]), 2),
              c["plate"], inside=clip)
    p.add(blob(P([(-26, -10.6), (0, -11.2), (26, -10.6), (27, -7.6), (25, -5), (0, -4.6), (-25, -5), (-27, -7.6)]), 3), c["rim"])
    for a in range(-20, 21, 8):
        p.dec(line(flat(P([(a, -10.8), (a, -4.8)])), 0.45 * s), "#6E3F1E")
    # the face
    ex, ey = hx + 1.6, hy - 2.4
    p.dec(ell(X(ex), Y(ey), 1.8 * s, 2.3 * s), INK)
    p.dec(circ(X(ex - 0.5), Y(ey - 0.8), 0.7 * s), WHITE)
    p.dec(line(flat(P([(ex - 1.6, ey - 3.2), (ex + 1.4, ey - 3.6)])), 0.4 * s), INK)
    p.dec(ell(X(hx + 2.4), Y(hy + 2.6), 1.8 * s, 1.1 * s), BLUSH)
    p.dec(line(flat(P(arc(hx + 5, hy + 1.8, 2.6, 2, 30, 130, 6))), 0.5 * s), INK)
    p.dec(circ(X(hx + 7), Y(hy - 1.6), 0.35 * s), INK)


p = Pic("tortoise", "Tortoise", 3, 10.5, 480)
sky = p.pal("#CDEBFF")
grass = p.pal("#B5E58A")
path_c = p.pal("#F4DDAE")
shell = p.pal("#C9823F")
gold = p.pal("#FFCF5A")
rim = p.pal("#9A5A2C")
skin = p.pal("#6FBF7A")
red = p.pal("#F0475A")
leaf = p.pal("#3F9A48")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), sky)
for k in range(10):
    a = k * 36
    p.add(polyp([at(13, 13, 10, a - 9), at(13, 13, 15.5, a), at(13, 13, 10, a + 9)]), gold)
p.add(circ(13, 13, 9), gold)
for cx, cy, sc in [(56, 14, 1.1), (88, 28, 0.8)]:
    for dx, dy, r in [(-7, 2, 5), (0, -2, 7), (7.5, 1.5, 5.5), (2, 3, 6)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 50), (20, 46), (46, 49), (72, 45), (104, 48), (104, 104), (-4, 104)], 4), grass)
p.add(blob([(-6, 82), (14, 78), (36, 77), (60, 78.5), (82, 76), (106, 74), (106, 93), (82, 95), (58, 97.5), (34, 97), (12, 98), (-6, 101)], 4),
      path_c)
for x, y, rx, ry in [(10, 92, 2.4, 1.6), (54, 94, 2, 1.3), (94, 86, 2.6, 1.6), (26, 94.5, 1.6, 1.1)]:
    p.dec(ell(x, y, rx, ry), "#DCC08A")
# daisies and grass in the meadow
for k in (-1, 0, 1):
    p.add(leaf_shape(96 + k * 3, 77, 96 + k * 6, 67 + abs(k) * 2.5, 3.2, bend=0.08 * k), leaf)
for x, y, r in [(90, 54, 3.2), (74, 58, 3.4), (84, 66, 3.6), (63, 52, 2.8), (4, 58, 3)]:
    p.dec(line([x, y + r, x + 0.4, y + r + 5], 0.6), "#3F9A48")
    daisy(p, x, y, r, white, gold)
butterfly(p, 40, 34, 0.95, red, gold, rim, spot=white, deg=12)
p.dec(line(flat(smooth([(26, 44), (30, 40), (34, 42), (33, 46), (29, 44), (31, 38), (35, 35)], False, 6)), 0.4), "#6F86A8")
tortoise(p, 33, 87, 1.1, dict(shell=shell, plate=gold, rim=rim, skin=skin), munch=True)
strawberry(p, 86.5, 83.5, 1.1, red, leaf, deg=90, bite=white)
pics.append(p)


# ---------- Kitten and Yarn ----------

def yarn_ball(p, x, y, r, col, ink, k=0):
    """A ball of wool: a disc with wound strands drawn over it as details."""
    ball = circ(x, y, r)
    p.add(ball, col)
    for j in range(-2, 3):
        p.dec(dict(line(flat(arc(x + j * r * 0.38, y, r * 0.95, r * 1.15, -75, 75, 8)), max(0.35, r * 0.07)), **{"in": ball}), ink)
    a0 = 140 + k * 40
    p.dec(dict(line(flat(arc(x, y + r * 0.3, r * 1.1, r * 0.5, a0, a0 + 120, 8)), max(0.35, r * 0.07)), **{"in": ball}), ink)

def basket(p, x, y, s, deg, c):
    """A round wicker basket tipped over by deg (90 lies it on its side, its opening to the right), the middle of its
    opening at (x, y); about 36*s wide and 25*s deep. c maps wicker, weave (its darker bands and rim) and inside."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    body = blob(T([(-17.5, 0), (-16.5, 10), (-14.5, 19), (-9, 24), (0, 25), (9, 24), (14.5, 19), (16.5, 10), (17.5, 0)]), 4)
    p.add(body, c["wicker"])
    for b in (5.5, 11.8, 18.1):
        p.add(polyp(T([(-20, b), (20, b), (20, b + 2.6), (-20, b + 2.6)])), c["weave"], inside=body)
    for b0, b1 in [(0.5, 5.5), (8.1, 11.8), (14.4, 18.1), (20.7, 25)]:
        for a in range(-16, 17, 4):
            a2 = a + (2 if (b0 // 6) % 2 else 0)
            p.dec(dict(line(flat(T([(a2 * (1 - b0 / 70), b0 + 0.6), (a2 * (1 - b1 / 70), b1 - 0.6)])), 0.5 * s), **{"in": body}), "#B98243")
    p.add(ell(x, y, 18 * s, 7 * s, deg), c["weave"])
    p.add(ell(x, y, 15.2 * s, 4.9 * s, deg), c["inside"])

p = Pic("kitten-yarn", "Kitten and Yarn", 4, 9, 480)
wall = p.pal("#FFE3EC", "#FFD2E0")
white = p.pal("#FFFFFF")
sky = p.pal("#CDEBFF")
floor = p.pal("#E9BC8C")
rug = p.pal("#C2AEF5")
wicker = p.pal("#EDBE72")
weave = p.pal("#B9803F")
inside = p.pal("#7A4E2A")
fur = p.pal("#FFA552")
cream = p.pal("#FFF1DC")
pink = p.pal("#FF8FB8")
blue = p.pal("#62B4F0")
yel = p.pal("#FFD447")
green = p.pal("#6CCB7E")
silver = p.pal("#C9CED8")
p.add(rect(0, 0, 100, 64), wall)
for k in range(5):
    p.add(rect(6 + k * 20, 0, 9, 64), wall + 1)
# the window, with curtains
p.add(rect(58, 6, 34, 31), white)
p.add(rect(60.5, 8.5, 29, 26), sky)
for cx, cy in [(70, 20), (82, 28)]:
    for dx, dy, r in [(-3.6, 1, 2.6), (0, -1, 3.6), (3.8, 0.8, 2.8)]:
        p.add(circ(cx + dx, cy + dy, r), white, inside=rect(60.5, 8.5, 29, 26))
p.dec(line([75, 8.5, 75, 34.5], 0.7), "#FFFFFF")
p.add(rect(55, 36, 40, 3.4), white)
for sx in (-1, 1):
    cx = 75 + sx * 18.5
    p.add(blob([(cx - 4, 6), (cx + 4, 6), (cx + 3 + sx * 1, 22), (cx + 5 * sx, 35), (cx - 3 * sx, 35), (cx - 2.5 - sx, 22)], 4), rug)
p.add(rect(53, 4.5, 44, 2.8), weave)
# a picture of a fish on the wall
p.add(rect(12, 12, 24, 20), weave)
p.add(rect(14.5, 14.5, 19, 15), sky)
little_fish(p, 23.5, 22, 1.25, 1, yel, fur, fur)
# skirting board, floor and rug
p.add(rect(0, 61, 100, 4), white)
p.add(rect(0, 65, 100, 35), floor)
p.add(ell(46, 86, 43, 12), white)
p.add(ell(46, 86, 40, 9.6), rug)
# the basket, tipped over, with a pink ball of wool still in it
basket(p, 33, 67, 1.0, 72, dict(wicker=wicker, weave=weave, inside=inside))
yarn_ball(p, 30, 63, 6, pink, "#E0679A")
# the green ball, rolled out on the left, its strand trailing back
p.add(curve([(22, 76), (16, 84), (22, 92), (10, 93), (6, 86)], 2.2), green)
yarn_ball(p, 8.5, 85, 5, green, "#3FA85A", 1)
# the kitten: its body coming out of the basket, its tail up, one paw down and one batting the blue ball
p.add(curve([(40, 64), (32, 56), (25, 50), (20, 44), (22, 38.5)], 4.2), fur)
p.add(ell(42, 69, 12, 8.5, -20), fur)
kitten(p, 52, 55, 1.02, fur, pink, cream, stripes="#E5843A")
p.add(ell(52, 72, 6.5, 5.5), cream)
p.add(curve([(48, 72), (46.5, 78), (46, 82)], 5), fur)
p.add(ell(46, 83, 4, 2.8), cream)
p.add(curve([(58, 69), (64, 68), (69, 66)], 5), fur)
p.add(ell(71, 65.5, 3.6, 3, -30), cream)
for k in (-1, 0, 1):
    p.dec(line([71 + k * 1.4 + 1.2, 64 + k * 1.2, 72.6 + k * 1.4 + 1, 65.4 + k * 1.2], 0.35), "#D8A57E")
    p.dec(line([46 + k * 1.4, 82.6, 46 + k * 1.4, 84.6], 0.35), "#D8A57E")
for a, b, ang in [(31, 54.5, 45), (24.5, 48.5, 50)]:
    p.dec(line([*at(a, b, 2.2, ang), *at(a, b, 2.2, ang + 180)], 0.7), "#E5843A")
# the blue ball, its strand looping across the floor, and the yellow ball with knitting needles
p.add(curve([(76, 84), (70, 92), (58, 96), (50, 92), (56, 87), (62, 92), (54, 97), (36, 96), (26, 98)], 2.2), blue)
yarn_ball(p, 75.5, 78, 7.5, blue, "#3F8FD0", 2)
p.add(curve([(91, 93), (86, 97), (76, 98), (70, 96)], 2.2), yel)
for (x0, y0), (x1, y1) in [((83, 94), (95, 72)), ((98, 93), (84, 72))]:
    p.add(bar(x0, y0, x1, y1, 2.2), silver)
    p.add(circ(x1, y1, 2), pink)
yarn_ball(p, 90.5, 86, 6.5, yel, "#E0A82A", 3)
pics.append(p)


# ---------- Puppy Bath Time ----------

def duck(p, x, y, s, body, beak, d=1):
    """A rubber duck floating with its middle at (x, y), facing right (d=1) or left (d=-1), about 16*s wide."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(blob(P([(-8, -1), (-6, -4.5), (-1, -3.5), (4, -3), (7, 0), (5.5, 4), (0, 5), (-5.5, 4), (-8.5, 1.5), (-10.5, -4)]), 4), body)
    p.add(circ(X(3), Y(-7), 4.4 * s), body)
    p.add(blob(P([(6, -7.6), (10.4, -6.8), (10.6, -5.2), (6.4, -5)]), 3), beak)
    p.dec(line(flat(P(arc(-1.5, -0.5, 4, 2.4, 20, 150, 6))), 0.45 * s), "#E0A400")
    p.dec(ell(X(4.2), Y(-8.2), 0.85 * s, 1.1 * s), INK)
    p.dec(circ(X(4), Y(-8.6), 0.32 * s), WHITE)
    p.dec(ell(X(5.2), Y(-5.4), 1.2 * s, 0.7 * s), "#FF9E7A")

def foam(p, pts, cols):
    """A heap of foam: overlapping bubbles (x, y, r), coloured in turn from cols."""
    for k, (x, y, r) in enumerate(pts):
        p.add(circ(x, y, r), cols[k % len(cols)])
        p.dec(ell(x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.14, -30), WHITE)


p = Pic("bath-time", "Puppy Bath Time", 5, 8, 600)
tile = p.pal("#D8F4F6", "#BDE8EE")
floor = p.pal("#F4E8FF", "#DECCF8")
white = p.pal("#FFFFFF")
tub2 = p.pal("#DCE8F5")
gold = p.pal("#FFC93D")
suds = p.pal("#F3F0FF", "#DDF0FF", "#FFE2F0")
fur = p.pal("#E8B57A")
ear = p.pal("#9C6B3F")
cream = p.pal("#FFF4E2")
red = p.pal("#F0605D")
skin = p.pal("#8D5A3B")
hair = p.pal("#2A1F1A")
dress = p.pal("#B48CF0")
shoe = p.pal("#5B8DEF")
yel = p.pal("#FFD43B")
orange = p.pal("#FF8A3D")
pink = p.pal("#FF9EC0")
blue = p.pal("#7FB2F0")
silver = p.pal("#B8C2D0")
glass = p.pal("#BEE3F8")
wood = p.pal("#C98B55")
green = p.pal("#7DCB8A")
teal = p.pal("#4FC1B5")
leaf = p.pal("#4FA060")
pot = p.pal("#E07A52")
# tiles on the wall, tiles on the floor
for r in range(8):
    for c in range(10):
        p.add(rect(c * 10, r * 9.25, 10, 9.25), tile + (r + c) % 2)
for r in range(3):
    for c in range(8):
        p.add(rect(c * 12.5, 74 + r * 9, 12.5, 9 if r < 2 else 8), floor + (r + c) % 2)
p.add(rect(0, 72.5, 100, 2.2), white)
# the mirror, the towels and the shelf
p.add(circ(50, 23, 11.5), gold)
p.add(circ(50, 23, 9), glass)
for a0, a1 in [(205, 245), (252, 262)]:
    p.dec(line(flat(arc(50, 23, 6.6, 6.6, a0, a1, 6)), 0.9), WHITE)
p.add(rect(3, 10, 30, 2.6), silver)
for x in (3, 33):
    p.add(circ(x, 11.3, 2), silver)
for x0, w, h, col in [(5, 12, 26, pink), (19, 11.5, 21, blue)]:
    towel = blob([(x0, 10.5), (x0 + w, 10.5), (x0 + w + 0.4, 10.5 + h), (x0 + w * 0.5, 11 + h), (x0 - 0.4, 10.5 + h)], 3)
    p.add(towel, col)
    for b in (h - 9, h - 4.6):
        p.add(rect(x0 - 1, 10.5 + b, w + 2, 2.2), white, inside=towel)
p.add(rect(67, 30, 29, 2.6), wood)
for x in (71, 92):
    p.add(polyp([(x - 2, 32.6), (x + 2, 32.6), (x, 36)]), wood)
p.add(blob([(68.5, 30), (68.5, 22), (70, 19.5), (72, 18.5), (74, 19.5), (75.5, 22), (75.5, 30)], 3), dress)
p.add(rect(70.4, 15, 3.2, 4), white)
p.add(blob([(78, 30), (78, 20), (84, 20), (84, 30)], 2), teal)
p.add(rect(79.5, 17, 3, 3.4), pink)
for a, L in [(-130, 6), (-100, 7), (-75, 7), (-50, 6)]:
    p.add(ell(*at(91, 23.5, L / 2, a), L / 2, 1.5, a), leaf)
p.add(polyp([(87, 23.5), (95, 23.5), (94, 30), (88, 30)]), pot)
# the puppy, in the tub, with foam all round it
dog(p, 60, 41, 1.6, fur, ear, cream, collar=red)
foam(p, [(36, 57, 4.6), (42, 55, 5.4), (48.5, 56.5, 4.8), (54, 55, 4), (68, 55, 4.2), (73.5, 56.5, 5), (80, 55, 5.4), (87, 56.5, 4.8),
         (92, 57.5, 3.8), (61, 57, 4.2), (45, 58.5, 3.6), (77, 58.5, 3.6), (51.5, 51.5, 3.4), (69.5, 51.5, 3.6)], [suds, suds + 1, suds + 2])
foam(p, [(55, 31.5, 3.4), (60.6, 29.5, 4), (66, 31.5, 3.2)], [suds + 1, suds, suds + 2])
# the tub
p.add(blob([(32, 61), (32.5, 72), (36, 80), (44, 85), (80, 85), (88, 80), (91.5, 72), (92, 61)], 4), band=bline(white, 2, 0, 64, 0, 86))
p.add(blob([(30, 59), (31, 57.6), (93, 57.6), (94, 59), (93, 62), (31, 62)], 3), white)
for x, d in [(42, -1), (82, 1)]:
    p.add(blob([(x - 4, 83), (x + 4, 83), (x + 3 + d * 2, 89), (x + d * 3, 91), (x - 3 + d * 2, 89)], 3), gold)
for x in (53, 67):
    p.add(ell(x, 59.5, 4, 2.8), fur)
    for k in (-1, 0, 1):
        p.dec(line([x + k * 1.6, 60.6, x + k * 1.6, 62.1], 0.35), "#A87A4A")
duck(p, 84, 52.5, 1.05, yel, orange, d=-1)
# the girl scrubbing with a sponge
kid(p, 24, 50, 1.2, {"skin": skin, "hair": hair, "blush": "#B0606A", "shirt": dress, "shoe": shoe},
    hair="pigtails", outfit="dress", arms=("down", [(6.3, 11.5), (12, 6), (16, 0.5)]), legs="stand", mouth="open")
ties(p, 24, 50, 1.2, "pigtails", "#FF8FB8")
sponge = blob(turn([(43.5, 44.5), (51.5, 44.5), (51.5, 50.5), (43.5, 50.5)], 47.5, 47.5, -18), 2)
p.add(sponge, yel)
for x, y in [(45.5, 46.5), (49, 45.9), (47, 49.1), (50.1, 48.7)]:
    p.dec(circ(x, y, 0.55), "#E0B020")
# the bath mat, a little duck on the floor, bubbles in the air and splashes
p.add(ell(62, 95, 24, 3.6), green)
for k in range(-10, 11):
    p.dec(line([62 + k * 2.1, 92.2 + abs(k) * 0.05, 62 + k * 2.1, 93.4], 0.4), "#5DAE6A")
duck(p, 92.5, 96.2, 0.62, yel, orange, d=-1)
for x, y, r in [(40, 34, 2.4), (34, 27, 1.8), (43, 24, 1.5), (74, 42, 2), (79, 38, 1.4), (12, 44, 1.8), (95, 13, 2)]:
    p.add(circ(x, y, r), suds + 1)
    p.dec(circ(x - r * 0.35, y - r * 0.35, r * 0.25), WHITE)
for x, y, a in [(30, 44, -40), (74, 44, 30), (97, 50, 50)]:
    p.dec(ell(x, y, 0.7, 1.2, a), "#6FB8F0")
pics.append(p)


# ---------- Pet Shop ----------

def budgie(p, x, y, s, body, face, d=1, ink="#3E7A45"):
    """A budgie perched with its feet at (x, y), facing right (d=1) or left (d=-1), about 15*s tall with its tail."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(polyp(P([(-1.6, -2.4), (-6.4, 5.4), (-4, 6.2), (0.6, -1)])), body)
    p.add(ell(X(-0.4), Y(-4.2), 3.3 * s, 4.6 * s, d * 18), body)
    p.add(circ(X(1.2), Y(-9.2), 3 * s), face)
    for k in range(3):
        p.dec(line(flat(P(arc(-1.6, -5.6 + k * 1.8, 1.8, 1, 200, 340, 5))), 0.3 * s), ink)
    p.dec(polyp(P([(3.7, -9.6), (5, -8.4), (3.6, -7.4)])), "#F2A65A")
    p.dec(circ(X(2.1), Y(-10), 0.6 * s), INK)
    p.dec(circ(X(2.3), Y(-10.2), 0.2 * s), WHITE)
    for a in (-0.8, 0.8):
        p.dec(line(flat(P([(a, -0.6), (a, 0.4)])), 0.35 * s), "#E08A5A")

p = Pic("pet-shop", "Pet Shop", 6, 6.5, 800)
wall = p.pal("#FFF4CC", "#FFE9A8")
tiles = p.pal("#D6EEDC", "#BFE3C8")
white = p.pal("#FFFFFF")
wood = p.pal("#D9A066", "#B97B43")
red = p.pal("#F0505D")
yel = p.pal("#FFD43B")
green = p.pal("#6CCB5F")
blue = p.pal("#5FA8F0")
pink = p.pal("#FF9EC0")
purple = p.pal("#B48CF0")
water = p.pal("#9EDCF7", "#7CC8EE")
sand = p.pal("#F2D8A0")
weed = p.pal("#3FA463")
orange = p.pal("#FF9A3C")
sky = p.pal("#CDEBFF")
hedge = p.pal("#8FD47A")
tan = p.pal("#E8B57A")
brown = p.pal("#8B5A3C")
cream = p.pal("#FFF2DE")
gold = p.pal("#F2B93B")
hay = p.pal("#F7DC7A")
bun2 = p.pal("#C9A27E")
gray = p.pal("#A9B4C6")
wicker = p.pal("#EDBE72", "#B9803F")
kskin = p.pal("#F2C7A5")
kskin2 = p.pal("#5E3B26")
blonde = p.pal("#E8B04A")
black = p.pal("#2A1F1A")
teal = p.pal("#4FC1B5")
glass = p.pal("#E6F6FF")
shell = p.pal("#C9823F", "#F7CB6A", "#9A5A2C")
tskin = p.pal("#6FBF7A")
dark = p.pal("#4A5068")
# the walls and the floor
p.add(rect(0, 0, 100, 66), wall)
for k in range(8):
    p.add(rect(3 + k * 14, 0, 6, 66), wall + 1)
for r in range(4):
    for c in range(8):
        p.add(rect(c * 12.5, 66 + r * 8.5, 12.5, 8.5), tiles + (r + c) % 2)
p.add(rect(0, 64.5, 100, 2.2), white)
# bunting on the left
p.dec(curve([(0, 2.5), (18, 6), (34, 4)], 0.45), "#7A6A5A")
for k, x in enumerate([4, 11, 18, 25, 32]):
    yy = 2.5 + 3.5 * math.sin(math.pi * x / 36) + 0.5
    p.add(polyp([(x - 3, yy - 0.6), (x + 3, yy - 0.3), (x, yy + 6)]), [red, yel, blue, green, pink][k])
# the sign
p.add(blob([(37, 3), (65, 3), (66.5, 10.5), (65, 18), (37, 18), (35.5, 10.5)], 2), wood + 1)
p.add(rect(38.6, 4.8, 24.8, 11.4), white)
# a paw print between two hearts, not a word: the app is in two languages, and she's still learning to read
p.add(ell(51, 12.6, 3.4, 2.6), purple)
for x, y in [(46.9, 8.9), (49.5, 7), (52.5, 7), (55.1, 8.9)]:
    p.add(circ(x, y, 1.45), purple)
p.add(heart(42.6, 10.6, 5.2), red)
p.add(heart(59.4, 10.6, 5.2), blue)
# the shop window, with the puppy
p.add(rect(38, 20, 27, 34), white)
win = rect(40, 22, 23, 30)
p.add(win, sky)
for cx, cy in [(45.5, 27.5), (57.5, 31)]:
    for dx, dy, r in [(-3, 0.8, 2.2), (0, -0.8, 3), (3.2, 0.6, 2.3)]:
        p.add(circ(cx + dx, cy + dy, r), white, inside=win)
p.add(rect(43.8, 38, 2.4, 10), brown, inside=win)
p.add(circ(45, 36, 5), hedge, inside=win)
p.add(blob([(38, 52), (38, 44), (46, 42.5), (54, 44), (64, 42.5), (64, 52)], 3), hedge, inside=win)
p.add(rect(50.5, 22, 2, 30), white)
p.add(rect(40, 36, 23, 2), white)
p.add(rect(35, 52, 32, 3.4), wood)
p.add(ell(51.5, 52.2, 11, 3.3), red)
dog(p, 51.5, 36.4, 0.84, tan, brown, cream, collar=blue)
# the fish tank, on top of the rabbit hutch
p.add(rect(1.5, 23.4, 34, 2.8), dark)
tank = rect(2.5, 26.2, 32, 21.4)
p.add(tank, band=bline(water, 2, 0, 27, 0, 46))
p.add(blob([(1.5, 47.6), (1.5, 44.6), (8, 43.2), (14, 44.4), (20, 43), (27, 44.4), (35.5, 43.4), (35.5, 47.6)], 3), sand, inside=tank)
for pts, ws in [([(6.5, 45), (4.9, 39), (7.5, 33), (5.9, 29)], [2.6, 2, 1.6]), ([(10, 45), (11.5, 40), (10, 35.5)], [2.4, 1.8]),
                ([(30.5, 45), (32.1, 39), (29.9, 33), (31.5, 29)], [2.6, 2, 1.6])]:
    p.add(tube(pts, ws)[0], weed)
p.add(polyp([(21.5, 45), (21.5, 36), (23.5, 36), (23.5, 38), (25.5, 38), (25.5, 36), (27.5, 36), (27.5, 45)]), gray)
p.add(blob([(23.4, 45), (23.4, 41.6), (24.5, 40.4), (25.6, 41.6), (25.6, 45)], 2), dark)
little_fish(p, 12.5, 32, 1.05, 1, orange, white, orange)
little_fish(p, 25.5, 30.5, 0.9, -1, yel, orange, yel)
little_fish(p, 16.5, 39.5, 0.85, 1, pink, purple, pink)
for x, y, r in [(18.5, 28.5, 0.7), (19.5, 30.5, 0.5), (31.5, 35, 0.6), (30.5, 37, 0.45)]:
    p.dec({"ring": [x, y, r, 0.22]}, WHITE)
p.add(rect(1.5, 47.6, 34, 1.6), dark)
# the rabbit hutch
p.add(rect(1.5, 49.2, 34, 35), wood)
for x in (4, 29.5):
    p.add(rect(x, 84, 3, 6), wood + 1)
mesh = rect(4, 52, 21, 31)
p.add(mesh, wood + 1)
p.add(blob([(4, 83), (4, 78), (10, 76.6), (16, 77.6), (25, 76.4), (25, 83)], 3), hay)
bunny(p, 10.5, 80.5, 0.42, dict(fur=white, fur2=cream, ear=pink, nose=pink))
bunny(p, 19.7, 80.5, 0.36, dict(fur=bun2, fur2=cream, ear=pink, nose=pink), d=-1, pose="side")
for k in range(1, 7):
    p.dec(dict(line([4 + k * 3, 52, 4 + k * 3, 83], 0.25), **{"in": mesh}), "#9AA3B5")
for k in range(1, 10):
    p.dec(dict(line([4, 52 + k * 3.1, 25, 52 + k * 3.1], 0.25), **{"in": mesh}), "#9AA3B5")
p.add(rect(27, 52, 6.4, 31), red)
p.add(heart(30.2, 60, 3.6), white)
p.add(circ(31.8, 70, 0.9), gold)
# the bird cage, hanging from the ceiling
p.dec(line([87, 0, 87, 4.2], 0.45), "#9A8A6A")
p.add({"ring": [87, 5.6, 1.6, 0.9]}, gold)
p.add(ell(87, 9.2, 4, 2), gold)
for k in range(9):
    x = 78 + k * 2.25
    top = 16 - 7 * math.sqrt(max(0, 1 - ((x - 87) / 9.4) ** 2))
    p.dec(line([87 + (x - 87) * 0.2, 9.5, x, top + 2, x, 29.5], 0.35), "#C9922A")
p.dec(line(flat(arc(87, 16, 9.4, 7, 180, 360, 12)), 0.4), "#C9922A")
p.add(bar(78.5, 24.4, 95.5, 24.4, 1.3), wood + 1)
budgie(p, 83, 23.8, 0.72, green, yel, d=1)
budgie(p, 91, 23.8, 0.72, blue, white, d=-1, ink="#3E6FB0")
p.add(blob([(92.5, 25.5), (96.5, 25.5), (96, 28.5), (93, 28.5)], 2), orange)
p.add(rect(76, 29.5, 22, 3), gold)
# the shopkeeper behind the counter, in her apron
bust(p, 88, 43, 5.2, kskin2, black, "afro", green, w=1.95, bottom=2.4, blush="#B0626A")
p.add(blob([(84.2, 49.2), (91.8, 49.2), (92.6, 54), (83.4, 54)], 2), teal)
p.dec(line([84.4, 49.3, 85.8, 47.6], 0.35), "#2F8F86")
p.dec(line([91.6, 49.3, 90.2, 47.6], 0.35), "#2F8F86")
p.add(heart(88, 51.8, 2.4), white)
# the counter, with a jar of treats
p.add(rect(74, 52.6, 26, 3.4), wood)
p.add(rect(76, 56, 24, 28), wood + 1)
for x, y, r in [(88, 73, 3.4), (83.4, 67.4, 1.5), (86.4, 65.6, 1.5), (89.6, 65.6, 1.5), (92.6, 67.4, 1.5)]:
    p.add(circ(x, y, r) if r > 2 else ell(x, y, r, r * 1.3), cream)
p.add(blob([(93.5, 52.6), (93.5, 46), (94.6, 44.8), (98.4, 44.8), (99.5, 46), (99.5, 52.6)], 2), glass)
p.add(rect(93.8, 43.2, 5.4, 1.8), red)
for x, y, a in [(95.6, 49.6, 20), (97.4, 47.6, -30), (96.4, 51.2, -5)]:
    p.dec(line([*at(x, y, 1, a), *at(x, y, 1, a + 180)], 0.5), "#E8C99A")
    for e in (a, a + 180):
        ex, ey = at(x, y, 1.1, e)
        p.dec(circ(ex, ey, 0.42), "#E8C99A")
# kittens in a basket
for x, y, s_, fur_, mz, patch, stripes in [(42.6, 73.5, 0.56, orange, cream, None, "#E5843A"), (57.6, 73.5, 0.56, white, cream, orange, None),
                                           (50.1, 70.5, 0.6, gray, cream, None, None)]:
    kitten(p, x, y, s_, fur_, pink, mz, patch=patch, stripes=stripes)
outline = smooth([(36, 80), (51, 79), (66, 80), (64, 89), (59, 95.5), (51, 96.5), (43, 95.5), (38, 89)], True, 4)
p.add(polyp(outline), wicker)
for r in range(3):
    y = 84.5 + r * 4.4
    for c in range(-1, 9):
        x = 36 + c * 4.6 + (2.3 if r % 2 else 0)
        if all(inside_poly(x + dx, y + dy, outline) for dx, dy in [(-2.9, 0), (2.9, 0), (0, -2.2), (0, 2.2)]):
            p.add(ell(x, y, 1.9, 1.3), wicker + 1)
p.add(curve([(35.5, 80.4), (51, 79.2), (66.5, 80.4)], 2.4), wicker + 1)
# the girl choosing a kitten, and the tortoise
kid(p, 73.5, 62, 0.8, {"skin": kskin, "hair": blonde, "blush": "#E88A9A", "shirt": pink, "pants": blue, "shoe": red},
    hair="bun", outfit="trousers", arms=("front", "front"), legs="stand")
kx, ky, ks = 73.5, 74, 0.44
kitten(p, kx, ky, ks, tan, tan, cream, stripes="#C98B4A")
for sx in (-1, 1):
    p.dec(polyp([(kx + sx * 9.3 * ks, ky - 4.5 * ks), (kx + sx * 8.8 * ks, ky - 12 * ks), (kx + sx * 4.8 * ks, ky - 7.6 * ks)]), "#FF9EC0")
    p.add(circ(kx + sx * 3.9, ky + 5.6, 1.6), kskin)
# the tortoise munching a strawberry, a food bowl and a ball
tortoise(p, 17, 98.6, 0.36, dict(shell=shell, plate=shell + 1, rim=shell + 2, skin=tskin), munch=True)
strawberry(p, 35, 96.4, 0.55, red, weed, deg=90, bite=white)
p.add(blob([(84, 93.5), (98, 93.5), (96.5, 98.5), (85.5, 98.5)], 2), purple)
p.add(ell(91, 93.6, 7, 1.6), brown)
for x in (86.5, 89.5, 92.5, 95.5):
    p.dec(circ(x, 93.2, 0.6), "#C98B55")
p.dec(line([87, 96, 95, 96], 0.4), "#FFFFFF")
ball = circ(84, 88.5, 3.4)
p.add(ball, yel)
p.add(rect(80, 87.2, 8, 2.6), red, inside=ball)
pics.append(p)
