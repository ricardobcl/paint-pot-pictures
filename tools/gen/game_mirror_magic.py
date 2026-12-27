"""Art for Mirror Magic (games/mirror-magic.js): symmetric line pictures to color with a mirror down the middle.

Each is 100 x 100 and the same either side of x = 50, with a clean middle line: the game paints the left half on a
grid and copies it across, so the two sides match exactly. Its colors are only for this file's preview and the
game's tile: she picks her own. Parts big enough for a finger, details small enough to be deco. Simplest first.
"""
import math
from shapes import *

INK = "#2A3350"
WHITE = "#FFFFFF"

art = []


def pals(a, *hexes):
    """Add the colors and return their paint numbers, one per color."""
    start = a.pal(*hexes)
    return tuple(range(start, start + len(hexes)))


def mx(s):
    """A shape mirrored across the middle line, x = 50."""
    s = dict(s)
    if "o" in s: s["o"] = [R(100 - s["o"][0])] + s["o"][1:]
    if "e" in s:
        e = list(s["e"])
        e[0] = R(100 - e[0])
        if len(e) > 4: e[4] = R(-e[4])
        s["e"] = e
    if "r" in s: s["r"] = [R(100 - s["r"][0] - s["r"][2])] + s["r"][1:]
    if "ring" in s: s["ring"] = [R(100 - s["ring"][0])] + s["ring"][1:]
    if "star" in s: s["star"] = [R(100 - s["star"][0])] + s["star"][1:]
    for k in ("p", "l"):
        if k in s:
            q = s[k]
            pts = [(R(100 - q[i]), q[i + 1]) for i in range(0, len(q), 2)][::-1]
            s[k] = [v for p in pts for v in p]
    if "in" in s: s["in"] = mx(s["in"])
    return s


def pair(a, shape, c, inside=None):
    """A shape and its mirror image, one after the other in the same paint."""
    a.add(shape, c, inside=inside)
    a.add(mx(shape), c, inside=mx(inside) if inside else None)


def dpair(a, shape, color):
    a.dec(shape, color)
    a.dec(mx(shape), color)


def sym(left, steps=6):
    """A closed smooth shape the same either side: left is its outline from the top of the middle line round the left
    side to the bottom of it."""
    right = [(100 - x, y) for x, y in left[1:-1]][::-1]
    return blob(left + right, steps)


def rrect(x, y, w, h, r, n=5):
    """A rectangle with rounded corners, as a polygon."""
    pts = arc(x + w - r, y + r, r, r, -90, 0, n) + arc(x + w - r, y + h - r, r, r, 0, 90, n)
    pts += arc(x + r, y + h - r, r, r, 90, 180, n) + arc(x + r, y + r, r, r, 180, 270, n)
    return polyp(pts)


def eyes(a, y, dx, r=1.4, smile=None):
    """Two dot eyes either side of the middle, and a little smile below them."""
    dpair(a, circ(50 - dx, y, r), INK)
    a.dec(circ(50 - dx - r * 0.35, y - r * 0.35, r * 0.35), WHITE)
    a.dec(circ(50 + dx - r * 0.35, y - r * 0.35, r * 0.35), WHITE)
    if smile:
        a.dec(line(flat(arc(50, y + smile[0], smile[1], smile[1] * 0.75, 20, 160, 8)), 1.2), INK)


# ---------- a heart with wings ----------
a = Art("heart", "Heart")
f1, f2, heart_c, inner, dot = pals(a, "#BFE6FF", "#8FCBFF", "#FF6F9C", "#FFC2D6", "#FFFFFF")
pair(a, ell(20, 36, 15, 5.5, -22), f1)
pair(a, ell(18, 45, 14, 5.2, -4), f2)
pair(a, ell(21, 54, 12, 4.8, 14), f1)
a.add(heart(50, 55, 58, 48), heart_c)
a.add(heart(50, 53, 28, 48), inner)
pair(a, circ(35.5, 44, 3.8), dot)
pair(a, circ(41, 67, 3), dot)
eyes(a, 52, 5, 1.5, (2.6, 3.2))
art.append(a)

# ---------- a butterfly ----------
a = Art("butterfly", "Butterfly")
up, low, spot, spot2, body, head = pals(a, "#FF9FC6", "#B48CFF", "#FFE066", "#7FE0C4", "#8E6BD6", "#A98BEA")
UPPER = blob([(47, 42), (40, 26), (26, 12), (11, 14), (7, 30), (14, 45), (30, 52), (46, 50)], 5)
LOWER = blob([(47, 55), (32, 56), (17, 65), (15, 81), (26, 91), (40, 85), (47, 70)], 5)
pair(a, UPPER, up)
pair(a, LOWER, low)
pair(a, circ(25, 31, 7.5), spot)
pair(a, circ(13, 28, 3), spot2)
pair(a, circ(31, 75, 5.5), spot2)
a.add(ell(50, 60, 5, 25), body)
a.add(circ(50, 30, 7), head)
dpair(a, curve([(47.5, 24), (44, 15), (38, 9)], 1.3), INK)
dpair(a, circ(38, 9, 2.2), INK)
eyes(a, 29.5, 2.8, 1.1, (2.2, 2))
art.append(a)

# ---------- a ladybug ----------
a = Art("ladybug", "Ladybug")
wing, spot, headc, eye, leg = pals(a, "#FF5A5F", "#3A3550", "#5A5470", "#FFFFFF", "#5A5470")
for y in (46, 60, 74):   # legs, behind the shell
    pair(a, line([30, y, 12, y + 4 if y > 50 else y - 4], 3.4), leg)
a.add(circ(50, 26, 15), headc)
pair(a, polyp(arc(50, 58, 33, 33, 90, 270, 16)), wing)
pair(a, circ(35, 46, 6.5), spot)
pair(a, circ(28, 66, 5.5), spot)
pair(a, circ(41, 80, 5), spot)
pair(a, circ(44, 20, 4.3), eye)
dpair(a, circ(44.5, 20.5, 1.8), INK)
dpair(a, curve([(45, 13), (40, 5), (34, 3)], 1.3), INK)
dpair(a, circ(34, 3.5, 2), INK)
a.dec(line(flat(arc(50, 28, 4, 3, 20, 160, 8)), 1.2), INK)
art.append(a)

# ---------- a flower in a pot ----------
a = Art("flower", "Flower")
p1, p2, mid, mid2, stem, leaf, pot, rim = pals(a, "#FF8FB8", "#FFB3CF", "#FFD447", "#FF9F3F", "#5FBF5A", "#8BD34A", "#E7865B", "#F2A27A")
a.add(rect(47.5, 40, 5, 44), stem)
pair(a, blob([(48, 70), (38, 60), (24, 58), (28, 70), (46, 76)], 5), leaf)
for k, (deg, c) in enumerate([(-90, p1), (-45, p2), (0, p1), (45, p2), (90, p1), (135, p2), (180, p1), (-135, p2)]):
    x, y = at(50, 34, 15, deg)
    a.add(ell(x, y, 7.5, 11, deg + 90), c)
a.add(circ(50, 34, 10.5), mid)
a.add(circ(50, 34, 5), mid2)
a.add(polyp([(28, 80), (72, 80), (66, 97), (34, 97)]), pot)
a.add(rrect(25, 76, 50, 8, 3), rim)
eyes(a, 32.5, 4, 1.2, (2.4, 2.4))
art.append(a)

# ---------- a crown ----------
a = Art("crown", "Crown")
gold, band, ball, gem, gem2, heartc = pals(a, "#FFD447", "#FFB938", "#FF8FB8", "#5FC8F0", "#9B7BFF", "#FF6F9C")
a.add(polyp([(15, 64), (11, 26), (24, 46), (32, 34), (41, 46), (50, 18), (59, 46), (68, 34), (76, 46), (89, 26), (85, 64)]), gold)
a.add(rrect(13, 60, 74, 22, 4), band)
pair(a, circ(11, 24, 4.6), ball)
pair(a, circ(32, 32, 3.6), ball)
a.add(circ(50, 15, 5.2), ball)
a.add(heart(50, 47, 13), heartc)
a.add(polyp([(50, 63), (57.5, 71), (50, 79), (42.5, 71)]), gem)
pair(a, circ(29, 71, 4.8), gem2)
pair(a, circ(16.5, 71, 2.4), gem)
art.append(a)

# ---------- an owl ----------
a = Art("owl", "Owl")
feather, ear, belly, wing, eyew, iris, beak, foot = pals(a, "#B98A64", "#94694A", "#F3DDB8", "#8C6446", "#FFFFFF", "#FFC93C", "#FF9A3C", "#FF9A3C")
pair(a, polyp([(26, 32), (21, 10), (40, 25)]), ear)
a.add(ell(50, 56, 31, 36), feather)
a.add(ell(50, 69, 18, 21), belly)
pair(a, blob([(23, 44), (14, 58), (17, 78), (28, 72), (30, 56)], 5), wing)
pair(a, circ(38, 40, 11.5), eyew)
pair(a, circ(38.5, 40.5, 6.5), iris)
a.add(polyp([(45.5, 48), (54.5, 48), (50, 57)]), beak)
pair(a, blob([(38, 89), (35, 96), (41, 95), (44, 97), (45, 89)], 4), foot)
dpair(a, circ(38.5, 40.5, 3), INK)
dpair(a, circ(37.3, 39.2, 1), WHITE)
for y, dx in ((63, 0), (71, 6), (79, 0)):
    for x in ([50] if not dx else [50 - dx, 50 + dx]):
        a.dec(line(flat(arc(x, y - 3, 3.2, 3, 30, 150, 6)), 1.1), "#C9A57D")
art.append(a)

# ---------- a birthday cake ----------
a = Art("cake", "Cake")
plate, tier, icing, tier2, icing2, cherry, candle, flame = pals(a, "#C9E6FF", "#FFC2D6", "#FFFFFF", "#FFE7A3", "#FF8FB8", "#FF5A5F", "#8FD3FF", "#FFC93C")
a.add(ell(50, 88, 42, 7), plate)
a.add(rrect(16, 58, 68, 30, 5), tier)
a.add(sym([(50, 57), (30, 57), (17, 58), (15, 66), (20, 69), (25, 65), (31, 70), (37, 65), (44, 70), (50, 65)], 4), icing)
a.add(rrect(28, 38, 44, 21, 5), tier2)
a.add(sym([(50, 37), (36, 37), (29, 38), (27, 45), (32, 48), (37, 44), (43, 49), (50, 45)], 4), icing2)
pair(a, circ(28, 78, 4), cherry)
a.add(circ(50, 79, 4), cherry)
a.add(rrect(46.5, 20, 7, 19, 2), candle)
a.add(sym([(50, 4), (46, 11), (45, 16), (50, 19)], 5), flame)
a.dec(line([50, 17.5, 50, 21], 1.3), INK)
pair(a, heart(38, 52, 7), cherry)
art.append(a)

# ---------- a rocket ----------
a = Art("rocket", "Rocket")
body, nose, rim, glass, fin, stripe, nozzle, fire, fire2 = pals(a, "#EAF0F8", "#FF6B6B", "#9AA8C0", "#7FD0FF", "#FF6B6B", "#FFC93C", "#9AA8C0", "#FF9A3C", "#FFE066")
BODY = sym([(50, 6), (42, 16), (36, 34), (35, 56), (37, 72), (50, 74)], 6)
pair(a, polyp([(37, 50), (20, 70), (20, 84), (38, 72)]), fin)
a.add(BODY, body)
a.add(rect(30, 0, 40, 22), nose, inside=BODY)
a.add(rect(30, 58, 40, 6), stripe, inside=BODY)
a.add(circ(50, 39, 11), rim)
a.add(circ(50, 39, 8), glass)
a.add(sym([(50, 78), (42, 80), (39, 88), (45, 94), (50, 99)], 5), fire)
a.add(sym([(50, 80), (45, 82), (44, 88), (50, 94)], 5), fire2)
a.add(polyp([(41, 72), (59, 72), (56, 81), (44, 81)]), nozzle)
a.dec(line(flat(arc(50, 39, 5, 5, 200, 250, 5)), 1.4), WHITE)
art.append(a)

# ---------- a carnival mask ----------
a = Art("mask", "Mask")
face, eye, gem, plume, plume2, dot = pals(a, "#9B7BFF", "#FFFFFF", "#FFD447", "#FF8FB8", "#5FC8F0", "#FFD447")
pair(a, blob([(22, 42), (14, 22), (24, 8), (30, 24), (34, 38)], 5), plume2)
a.add(sym([(50, 42), (46, 24), (50, 2)], 5), plume)
a.add(sym([(50, 44), (40, 38), (24, 36), (11, 41), (9, 54), (16, 66), (30, 70), (42, 66), (50, 60)], 6), face)
pair(a, ell(31, 52, 9.5, 6.5, -12), eye)
a.add(polyp([(50, 41), (56, 48), (50, 55), (44, 48)]), gem)
pair(a, circ(17, 47, 2.6), dot)
pair(a, circ(22, 62, 2.6), dot)
pair(a, circ(36, 64, 2.4), dot)
art.append(a)

# ---------- a castle ----------
a = Art("castle", "Castle")
wall, tower, roof, keep, roof2, door, window, flag, star_c = pals(a, "#C9D3E3", "#B5C2D8", "#8E7BEF", "#D8E0EE", "#FF8FB8", "#A97A55", "#7FD0FF", "#FFD447", "#FFD447")
pair(a, polyp([(18, 13), (18, 3), (27, 7)]), flag)
pair(a, rect(7, 36, 20, 58), tower)
pair(a, polyp([(4, 38), (17, 12), (30, 38)]), roof)
a.add(polyp([(26, 94), (26, 46), (31, 46), (31, 41), (36, 41), (36, 46), (64, 46), (64, 41), (69, 41), (69, 46), (74, 46), (74, 94)]), wall)
a.add(rect(38, 28, 24, 20), keep)
a.add(polyp([(35, 30), (50, 8), (65, 30)]), roof2)
a.add(sym([(50, 66), (43, 68), (41, 76), (41, 94), (50, 94)], 4), door)
pair(a, blob([(17, 51), (13.5, 54), (13.5, 62), (20.5, 62), (20.5, 54)], 3), window)
a.add(circ(50, 38, 4.5), window)
a.add(star(50, 6, 5.5, 2.4), star_c)
art.append(a)

# ---------- a frog ----------
a = Art("frog", "Frog")
skin, skin2, light, eyew, foot, cheek = pals(a, "#6CC75A", "#83D66C", "#DDF5B8", "#FFFFFF", "#4FAE4A", "#FF9FB8")
pair(a, blob([(32, 82), (15, 85), (8, 92), (16, 97), (32, 96), (42, 92)], 5), foot)
a.add(ell(50, 71, 31, 24), skin)
a.add(ell(50, 76, 19, 16), light)
pair(a, circ(30, 21, 12), skin2)
a.add(sym([(50, 24), (32, 24), (14, 36), (13, 51), (28, 61), (50, 64)], 6), skin2)
pair(a, circ(30, 20, 7.5), eyew)
pair(a, circ(23, 48, 4.6), cheek)
dpair(a, circ(31, 21, 3.6), INK)
dpair(a, circ(29.8, 19.6, 1.2), WHITE)
dpair(a, circ(47, 37, 0.9), INK)
a.dec(line(flat(arc(50, 43, 15, 9, 15, 165, 12)), 1.4), INK)
art.append(a)

# ---------- a bee ----------
a = Art("bee", "Bee")
wing, wing2, yellow, dark, headc, sting = pals(a, "#CBEBFF", "#E3F5FF", "#FFD23C", "#4A3F5C", "#FFDE6E", "#4A3F5C")
BODY = ell(50, 63, 21, 28)
a.add(polyp([(40, 84), (60, 84), (50, 99.5)]), sting)
pair(a, ell(22, 47, 19, 11, 24), wing)
pair(a, ell(22, 68, 14, 8.5, -16), wing2)
a.add(BODY, yellow)
a.add(rect(20, 50, 60, 9), dark, inside=BODY)
a.add(rect(20, 68, 60, 9), dark, inside=BODY)
a.add(circ(50, 26, 15.5), headc)
dpair(a, curve([(44, 13), (39, 6), (32, 5)], 1.4), INK)
dpair(a, circ(32, 5, 2.4), INK)
dpair(a, circ(40.5, 32, 2.4), "#FF9FB8")
eyes(a, 25, 6, 2, (3.4, 3.6))
art.append(a)

# ---------- a bear with a bow ----------
a = Art("bear", "Bear")
fur, inner, face, nose, bow, knot, cheek = pals(a, "#B98052", "#F2C6A0", "#F6DEC2", "#5A3D33", "#FF6B8A", "#FFD447", "#FFAFA0")
pair(a, circ(22, 22, 14), fur)
pair(a, circ(22, 22, 7.5), inner)
a.add(ell(50, 48, 38, 35), fur)
a.add(ell(50, 61, 18, 14), face)
a.add(ell(50, 54, 6.5, 4.6), nose)
pair(a, circ(23, 57, 5), cheek)
pair(a, blob([(48, 90), (32, 80), (22, 82), (22, 97), (32, 99)], 4), bow)
a.add(circ(50, 90, 5.5), knot)
dpair(a, circ(35, 42, 3.4), INK)
dpair(a, circ(33.8, 40.8, 1.1), WHITE)
a.dec(line([50, 58, 50, 63], 1.3), INK)
a.dec(line(flat(arc(50, 62, 5, 4, 15, 165, 8)), 1.4), INK)
art.append(a)

# ---------- a bunny ----------
a = Art("bunny", "Bunny")
fur, inner, chest, cheek, nose, tooth, coat, button = pals(a, "#E9E3F5", "#FFC2D6", "#F7F3FF", "#FFB3CF", "#FF7FA6", "#FFFFFF", "#6FB8F0", "#FFD447")
a.add(sym([(50, 76), (32, 80), (20, 98), (50, 98)], 4), coat)
pair(a, ell(35, 23, 9, 21, -10), fur)
pair(a, ell(35, 24, 4.6, 14.5, -10), inner)
a.add(ell(50, 58, 31, 25), fur)
a.add(ell(50, 67, 14, 10), chest)
a.add(rrect(46, 71, 8, 8, 1.5), tooth)
a.add(ell(50, 62, 4.6, 3.3), nose)
pair(a, circ(28, 64, 5), cheek)
a.add(circ(50, 90, 3.4), button)
dpair(a, circ(37.5, 53, 3), INK)
dpair(a, circ(36.4, 51.8, 1), WHITE)
a.dec(line([50, 71, 50, 79], 0.9), INK)
dpair(a, line([33, 68, 17, 66], 1), INK)
dpair(a, line([33, 71, 18, 74], 1), INK)
art.append(a)

# ---------- a hot-air balloon ----------
a = Art("balloon", "Balloon")
base, stripe, middle, ropes, basket, rim, cloud, heartc = pals(a, "#FF8A6B", "#FFD447", "#FF6B8A", "#FFF3D6", "#C08A55", "#DDA96E", "#E8F3FF", "#FFFFFF")
BAL = sym([(50, 3), (28, 9), (13, 28), (16, 47), (33, 65), (42, 71), (50, 72)], 6)
pair(a, blob([(3, 86), (8, 79), (16, 80), (22, 76), (30, 81), (31, 89), (16, 92), (6, 92)], 4), cloud)
a.add(polyp([(40, 68), (60, 68), (61, 81), (39, 81)]), ropes)
a.add(BAL, base)
a.add(ell(50, 37, 25, 42), stripe, inside=BAL)
a.add(ell(50, 37, 11, 42), middle, inside=BAL)
a.add(heart(50, 38, 15), heartc)
a.add(rrect(39, 81, 22, 15, 3), basket)
a.add(rrect(36.5, 78.5, 27, 5, 2), rim)
dpair(a, line([46.5, 72, 45.5, 78.5], 1), INK)
art.append(a)

# ---------- a snowman ----------
a = Art("snowman", "Snowman")
snow, snow2, hat, ribbon, scarf, button, hill, carrot = pals(a, "#F2F8FF", "#E3EEFB", "#5A5F8C", "#FF6B6B", "#FF8FB8", "#6FB8F0", "#CBE6FA", "#FF9A3C")
a.add(ell(50, 93.5, 46, 5), hill)
dpair(a, line([36, 50, 20, 42, 12, 32], 2.2), "#8A6242")
dpair(a, line([20, 42, 11, 44], 1.8), "#8A6242")
a.add(circ(50, 76, 20), snow)
a.add(circ(50, 51, 15.5), snow2)
a.add(circ(50, 27, 13), snow)
a.add(rrect(37, 36, 26, 7, 3), scarf)
a.add(rect(40, 1.5, 20, 14), hat)
a.add(rect(40, 10, 20, 4.5), ribbon)
a.add(rrect(33, 14, 34, 5, 2), hat)
a.add(circ(50, 53, 3.8), button)
a.add(circ(50, 70, 4), button)
a.add(circ(50, 82, 4), button)
a.add(circ(50, 27.5, 3.4), carrot)
eyes(a, 23.2, 6.5, 1.5, (7.4, 4))
art.append(a)

# ---------- a robot ----------
a = Art("robot", "Robot")
metal, metal2, eyew, mouth, ear, panel, light1, light2, hand, bulb = pals(a, "#9FC4E6", "#BBD7F0", "#FFFFFF", "#FFD447", "#FF8A6B", "#EAF4FF", "#FF6B8A", "#6CC78A", "#FFB26B", "#FF6B8A")
a.dec(line([50, 8, 50, 15], 1.8), INK)
a.add(circ(50, 6, 4.4), bulb)
pair(a, rrect(20, 21, 9, 14, 3), ear)
a.add(rect(43, 41, 14, 7), ear)
a.add(rrect(28, 14, 44, 29, 7), metal2)
pair(a, circ(39.5, 26, 6), eyew)
a.add(rrect(40, 35, 20, 5, 2), mouth)
pair(a, circ(17.5, 80, 6), hand)
pair(a, rrect(12, 50, 16, 26, 5), metal2)
pair(a, rrect(31, 80, 13, 17, 3), ear)
a.add(rrect(25, 46, 50, 36, 6), metal)
a.add(rrect(33, 52, 34, 19, 3), panel)
a.add(heart(50, 62, 11), light1)
pair(a, circ(39, 76.5, 2.8), light2)
dpair(a, circ(39.5, 26, 2.6), INK)
for x in (45, 50, 55): a.dec(line([x, 35, x, 40], 0.9), INK)
art.append(a)

# ---------- a turtle, seen from above ----------
a = Art("turtle", "Turtle")
skin, rim, scute, middle, top = pals(a, "#8FD18A", "#5E9E58", "#A6D86A", "#F2D36B", "#F6E3A0")
a.add(polyp([(41, 88), (59, 88), (50, 99.5)]), skin)
pair(a, ell(19, 33, 12.5, 7.5, 32), skin)
pair(a, ell(21, 80, 11, 7, -34), skin)
a.add(ell(50, 13, 10, 12), skin)
a.add(ell(50, 56, 36, 36), rim)
SHELL = ell(50, 56, 31, 31)
a.add(SHELL, scute)
a.add(polyp([(50, 38), (64, 46), (64, 66), (50, 74), (36, 66), (36, 46)]), middle)
a.add(circ(50, 56, 8), top)
for q in ([50, 38, 50, 25.5], [50, 74, 50, 86.5]): a.dec(line(q, 1.5), INK)
for q in ([36, 46, 24.5, 38.5], [36, 66, 24.5, 73.5]): dpair(a, line(q, 1.5), INK)
eyes(a, 9.5, 4.6, 1.5, (4, 2.8))
art.append(a)

# ---------- a unicorn ----------
a = Art("unicorn", "Unicorn")
coat, muzzle, horn, mane1, mane2, inner, tuft, cheek = pals(a, "#FBF7FF", "#FFD9E6", "#FFD447", "#B48CFF", "#7FD8E8", "#FFC2D6", "#FF8FB8", "#FFB3CF")
pair(a, blob([(34, 32), (20, 34), (12, 46), (16, 58), (28, 58), (32, 46)], 5), mane1)
pair(a, blob([(30, 54), (16, 58), (10, 72), (16, 88), (28, 90), (33, 72)], 5), mane2)
pair(a, polyp([(34, 34), (28, 13), (45, 28)]), coat)
pair(a, polyp([(35, 29.5), (31.5, 19), (40.5, 27)]), inner)
a.add(polyp([(43.5, 32), (50, 2), (56.5, 32)]), horn)
a.add(sym([(50, 28), (35, 32), (28, 48), (32, 66), (34, 84), (42, 93), (50, 94)], 6), coat)
a.add(ell(50, 82, 17, 12.5), muzzle)
a.add(sym([(50, 26), (41, 29), (38, 38), (44, 44), (50, 48)], 5), tuft)
pair(a, circ(35, 66, 4), cheek)
dpair(a, ell(39, 55, 2.8, 3.6), INK)
dpair(a, circ(38, 53.6, 1), WHITE)
dpair(a, ell(43.5, 79, 1.5, 2), INK)
a.dec(line(flat(arc(50, 84, 5, 4, 15, 165, 8)), 1.4), INK)
a.dec(line([46, 21, 54, 18], 1.1), INK)
a.dec(line([47.8, 13, 52.2, 11], 1.1), INK)
art.append(a)

# ---------- a Christmas tree ----------
a = Art("tree", "Christmas Tree")
low, mid, top, trunk, ball, ball2, ball3, star_c, box, ribbon = pals(a, "#3E9E5A", "#4FB86A", "#6CCB7F", "#A9744C", "#FF6B6B", "#FFD447", "#6FB8F0", "#FFD447", "#FF8FB8", "#FFFFFF")
a.add(rect(44, 82, 12, 15), trunk)
a.add(polyp([(50, 46), (86, 84), (14, 84)]), low)
a.add(polyp([(50, 28), (77, 62), (23, 62)]), mid)
a.add(polyp([(50, 12), (68, 41), (32, 41)]), top)
a.add(star(50, 11, 10, 4.4), star_c)
pair(a, circ(41, 35, 3.2), ball2)
pair(a, circ(35, 55, 4), ball)
a.add(circ(50, 51, 4), ball3)
pair(a, circ(27, 77, 4.2), ball3)
a.add(circ(50, 73, 4.6), ball)
pair(a, circ(39, 71, 3), ball2)
pair(a, rrect(13, 86, 19, 12, 2), box)
pair(a, rect(20.5, 86, 4, 12), ribbon)
art.append(a)
