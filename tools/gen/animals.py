"""Cute Animals shelf: a little pig, a puppy, kittens in a basket, a fox cub, a farmyard and a jungle."""
import math, random, sys
from shapes import *
from royal import INK, smile

pics = []

# ---------- Little Pig ----------
p = Pic("piggy", "Little Pig", 1, 20, 240)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
grass = p.pal("#A8E07E")
pig = p.pal("#FFC2D6")
rose = p.pal("#FF8FB2")
deep = p.pal("#E0577F")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(50, 10, 7), yel)
for x, y, r in [(8, 14, 5), (15, 10, 6.5), (22, 14, 5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 84), (30, 80), (60, 83), (104, 79), (104, 104), (-4, 104)]), grass)
for x, y in [(10, 92), (90, 91)]:
    for k in range(5):
        p.add(circ(*at(x, y, 4.2, -90 + k * 72), 3), white)
    p.add(circ(x, y, 2.8), yel)
# ears behind the head
for sx in (-1, 1):
    p.add(blob([(50 + sx * 14, 30), (50 + sx * 30, 8), (50 + sx * 38, 16), (50 + sx * 34, 38)], 4), pig)
    p.add(blob([(50 + sx * 21, 28), (50 + sx * 30, 14), (50 + sx * 34, 20), (50 + sx * 31, 34)], 4), rose)
p.add(ell(50, 54, 34, 30), pig)
p.add(ell(50, 63, 14, 9.5), rose)
for sx in (-1, 1):
    p.add(ell(50 + sx * 5, 63, 2.6, 3.8), deep)
    p.add(circ(50 + sx * 23, 62, 5.5), deep)
    p.dec(ell(50 + sx * 12, 45, 3.2, 4.2), INK)
    p.dec(circ(50 + sx * 12 - 1.1, 43.4, 1.3), "#FFFFFF")
p.dec(line(flat(arc(50, 74, 6, 3.4, 25, 155, 8)), 0.9), "#A63A5C")
p.dec(ell(41, 59.5, 3, 1.1, -20), "#FFFFFF")
pics.append(p)

# ---------- Puppy ----------
p = Pic("puppy", "Puppy", 2, 18, 240)
sky = p.pal("#CFEFFF")
grass = p.pal("#A8E07E")
tan = p.pal("#E8B57A")
cream = p.pal("#FFF1DC")
brown = p.pal("#8B5A3C")
red = p.pal("#FF5C6C")
blue = p.pal("#5BB8F0")
yel = p.pal("#FFD84D")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(12, 12, 7), yel)
for x, y, r in [(70, 12, 5), (77, 8, 6.5), (84, 12, 5)]:
    p.add(circ(x, y, r), cream)
p.add(blob([(-4, 72), (30, 69), (60, 71), (104, 68), (104, 104), (-4, 104)]), grass)
# tail, back legs and body
p.add(curve([(60, 76), (70, 72), (74, 64), (73, 58)], 5), tan)
for sx in (-1, 1):
    p.add(ell(45 + sx * 14, 84, 9, 7.5), tan)
p.add(ell(45, 70, 17, 18), tan)
p.add(ell(45, 75, 9.5, 12), cream)
for sx in (-1, 1):
    p.add(ell(45 + sx * 6.5, 80, 4.5, 10), tan)
    p.add(ell(45 + sx * 7, 89.5, 5.5, 3.6), cream)
    p.add(ell(45 + sx * 19.5, 89, 6, 3.4), cream)
p.add(blob([(31, 54), (45, 57.5), (59, 54), (59, 59), (45, 62.5), (31, 59)], 3), red)
p.add(circ(45, 63.5, 3), yel)
# head
p.add(circ(45, 38, 19), tan)
p.add(ell(52.5, 33, 7, 7.5), brown)
p.add(ell(45, 47, 10, 7.5), cream)
for sx in (-1, 1):
    p.add(blob([(45 + sx * 13, 22), (45 + sx * 23, 24), (45 + sx * 27, 38), (45 + sx * 25, 52), (45 + sx * 19, 52), (45 + sx * 16, 36)], 5), brown)
p.add(ell(45, 42.5, 3.8, 2.8), brown)
for sx in (-1, 1):
    p.dec(ell(45 + sx * 7.5, 34, 2.4, 3), INK)
    p.dec(circ(45 + sx * 7.5 - 0.8, 32.9, 0.9), "#FFFFFF")
p.dec(ell(44, 41.6, 1.2, 0.6), "#FFFFFF")
p.dec(line([45, 45.3, 45, 47.4], 0.6), INK)
for sx in (-1, 1):
    p.dec(line(flat(arc(45 + sx * 2.2, 47.4, 2.2, 1.6, 0, 180, 6)), 0.6), INK)
p.dec(ell(45, 50.6, 1.8, 2.2), "#FF7A93")
# ball
ball = circ(80, 84, 10)
p.add(ball, blue)
p.add(rect(68, 81, 24, 6), yel, inside=ball)
p.dec(ell(76, 79, 2.2, 1.2, -30), "#FFFFFF")
pics.append(p)

# ---------- Kittens in a Basket ----------
def kitten(p, cx, cy, s, fur, inner, muzzle, patch=None, stripes=None):
    """A kitten's head peeking up, centred on (cx, cy), about 24*s wide; its body goes down behind whatever is drawn
    next. patch is a paint for a patch over its right ear and eye, stripes a deco color for tabby stripes."""
    p.add(ell(cx, cy + 12 * s, 10 * s, 10 * s), fur)
    for sx in (-1, 1):
        ear = polyp([(cx + sx * 11 * s, cy - 2 * s), (cx + sx * 9.5 * s, cy - 15 * s), (cx + sx * 2.5 * s, cy - 8 * s)])
        p.add(ear, patch if patch and sx > 0 else fur)
        p.add(polyp([(cx + sx * 9.3 * s, cy - 4.5 * s), (cx + sx * 8.8 * s, cy - 12 * s), (cx + sx * 4.8 * s, cy - 7.6 * s)]), inner)
    head = ell(cx, cy, 12.5 * s, 10 * s)
    p.add(head, fur)
    if patch:
        p.add(ell(cx + 7 * s, cy - 5 * s, 7 * s, 5.5 * s, 20), patch, inside=head)
    if muzzle:
        p.add(ell(cx, cy + 4.2 * s, 5.4 * s, 3.6 * s), muzzle)
    if stripes:
        for dx in (-2, 0, 2):
            p.dec(line([cx + dx * s, cy - 9.6 * s, cx + dx * 0.8 * s, cy - 6.4 * s], 0.7 * s), stripes)
        for sx in (-1, 1):
            for dy in (0, 2.2):
                p.dec(line([cx + sx * 12.2 * s, cy + (dy - 1) * s, cx + sx * 9.6 * s, cy + dy * s], 0.7 * s), stripes)
    for sx in (-1, 1):
        p.dec(ell(cx + sx * 5 * s, cy - 0.8 * s, 2.3 * s, 2.9 * s), INK)
        p.dec(circ(cx + sx * 5 * s - 0.8 * s, cy - 1.9 * s, 0.9 * s), "#FFFFFF")
        p.dec(circ(cx + sx * 8.4 * s, cy + 3.4 * s, 1.5 * s), "#FFB3C6")
        for dy in (-0.8, 0.8):
            p.dec(line([cx + sx * 6.5 * s, cy + (4 + dy * 0.4) * s, cx + sx * 14 * s, cy + (4 + dy * 1.6) * s], 0.3 * s), "#6B6470")
    p.dec(polyp([(cx - 1.3 * s, cy + 2.3 * s), (cx + 1.3 * s, cy + 2.3 * s), (cx, cy + 3.7 * s)]), "#F06D8F")
    for sx in (-1, 1):
        p.dec(line(flat(arc(cx + sx * 1.3 * s, cy + 3.7 * s, 1.3 * s, 1.1 * s, 0, 180, 6)), 0.4 * s), INK)

p = Pic("kittens", "Kittens in a Basket", 3, 10.5, 480)
wall = p.pal("#FFE6F0")
floor = p.pal("#CDEBDD")
light = p.pal("#E9BE85")
dark = p.pal("#B9834C")
orange = p.pal("#FFAE5C")
gray = p.pal("#A9B4C6")
cream = p.pal("#FFF4E0")
pink = p.pal("#FF9EB8")
blue = p.pal("#6FC3F0")
purple = p.pal("#B98CF0")
p.add(rect(0, 0, 100, 100), wall)
for r in range(5):
    for c in range(6):
        x, y = 7 + c * 17 + (8.5 if r % 2 else 0), 7 + r * 13.5
        if x < 100 and (round(x), round(y)) not in [(16, 48), (92, 61)]: p.add(heart(x, y, 4.6), cream)
p.add(rect(0, 78, 100, 22), floor)
p.add(curve(arc(50, 62, 33, 44, 180, 360, 16), 4.4), dark)
kitten(p, 26, 50, 0.95, orange, pink, cream, stripes="#E5843A")
kitten(p, 74, 50, 0.95, cream, pink, None, patch=gray)
kitten(p, 50, 43, 1.05, gray, pink, cream)
basket = blob([(10, 62), (50, 61), (90, 62), (86, 80), (80, 92), (50, 94), (20, 92), (14, 80)], 4)
p.add(basket, light)
for r in range(4):
    y = 70 + r * 6.4
    for c in range(-1, 10):
        x = 12 + c * 10 + (5 if r % 2 else 0)
        p.add(ell(x, y, 4, 2.3), dark, inside=basket)
p.add(curve([(8, 63), (30, 61.4), (50, 61), (70, 61.4), (92, 63)], 5), dark)
for x in (19, 31, 41, 59, 69, 81):
    p.add(ell(x, 61, 3.6, 2.8), {19: orange, 31: orange, 41: gray, 59: gray, 69: cream, 81: cream}[x])
for x, y, r, c, ln in [(11, 87, 9, blue, "#3E9AD0"), (90, 89, 8, purple, "#8E5FD0")]:
    ball = circ(x, y, r)
    p.add(ball, c)
    for k in range(-2, 3):
        p.dec(dict(line(flat(arc(x + k * r * 0.35, y, r * 0.9, r * 1.1, -70, 70, 8)), 0.5), **{"in": ball}), ln)
    p.dec(line(flat(arc(x + r * 0.2, y - r * 0.4, r * 1.2, r * 0.6, 160, 300, 8)), 0.5), ln)
p.dec(curve([(19, 84), (26, 82), (30, 86), (40, 85)], 0.6), "#3E9AD0")
p.dec(curve([(82, 86), (76, 82), (68, 87), (62, 86)], 0.6), "#8E5FD0")
pics.append(p)

# ---------- Little Fox ----------
def leaf(cx, cy, s, deg):
    """An oval leaf with pointed ends, s long, turned by deg."""
    return blob(turn([(cx - s / 2, cy), (cx - s * 0.2, cy - s * 0.24), (cx + s * 0.2, cy - s * 0.22), (cx + s / 2, cy),
                      (cx + s * 0.2, cy + s * 0.22), (cx - s * 0.2, cy + s * 0.24)], cx, cy, deg), 4)

def mushroom(p, x, y, s, cap, stem, spot):
    """A toadstool standing on (x, y), about 12*s tall."""
    p.add(blob([(x - 2.4 * s, y), (x - 2 * s, y - 7 * s), (x + 2 * s, y - 7 * s), (x + 2.4 * s, y)], 3), stem)
    p.add(blob([(x - 7 * s, y - 6 * s), (x - 5 * s, y - 10.5 * s), (x, y - 12.5 * s), (x + 5 * s, y - 10.5 * s), (x + 7 * s, y - 6 * s)], 4), cap)
    for dx, dy, r in [(-3.6, -8.4, 1.3), (0.4, -10.6, 1.2), (3.6, -8, 1.4)]:
        p.add(circ(x + dx * s, y + dy * s, r * max(s, 1)), spot)

def acorn(p, x, y, s, nut, cap, deg=0):
    p.add(ell(x, y + 1.6 * s, 3 * s, 3.8 * s, deg), nut)
    p.add(ell(x, y - 1.2 * s, 3.8 * s, 2.2 * s, deg), cap)
    p.dec(line([*at(x, y - 1.2 * s, 2.2 * s, -90 + deg), *at(x, y - 1.2 * s, 3.8 * s, -80 + deg)], 0.6 * s), "#5A3A2E")

p = Pic("fox-cub", "Little Fox", 4, 9, 480)
sky = p.pal("#FFF1D6", "#FFE1B8")
bark = p.pal("#9A6B4A")
hill = p.pal("#F2C38B")
ground = p.pal("#DDA56E", "#CB8F58")
moss = p.pal("#8CC66B")
fox = p.pal("#FF8A3D")
fox2 = p.pal("#E8702C")
cream = p.pal("#FFF4E4")
dark = p.pal("#5A3A2E")
red = p.pal("#E8453C")
orange = p.pal("#FFA62B")
yel = p.pal("#FFD34D")
brown = p.pal("#B5651D")
olive = p.pal("#B9C266")
p.add(rect(0, 0, 100, 42), band=bline(sky, 2, 0, 0, 0, 42))
p.add(blob([(-4, 44), (-4, 34), (20, 30), (44, 34), (70, 29), (104, 33), (104, 44)]), hill)
p.add(blob([(-4, 42), (30, 40), (60, 43), (104, 40), (104, 104), (-4, 104)]), band=bline(ground, 2, 0, 44, 0, 100, 0.04))
for x0, x1 in [(3, 15), (85, 97)]:
    p.add(blob([(x0 - 2, 46), (x0, 40), (x0 + 1, -2), (x1 - 1, -2), (x1, 40), (x1 + 2, 46)], 3), bark)
    p.dec(line([x0 + 4, 8, x0 + 4.6, 16], 0.6), "#6E4A33")
    p.dec(line([x1 - 4, 24, x1 - 4.6, 32], 0.6), "#6E4A33")
for x, y, r in [(9, 4, 9), (2, 12, 7), (16, 2, 7), (91, 4, 9), (98, 12, 7), (84, 2, 7)]:
    p.add(circ(x, y, r), orange if x < 50 else red)
# falling leaves
for x, y, s, deg, c in [(30, 10, 7, 30, red), (52, 6, 6, -20, yel), (70, 16, 7, 60, orange), (40, 24, 6, -50, brown), (62, 30, 6, 10, red), (24, 28, 6, 80, yel)]:
    p.add(leaf(x, y, s, deg), c)
# the fox: tail, body, paws and head
p.add(ell(58, 64, 23, 13), fox2)
p.add(ell(79, 73.5, 5, 3, -8), dark)
tail, _ = tube([(78, 58), (90, 67), (86, 80), (70, 86.5), (52, 86), (36, 83)], [7, 12, 14, 13, 11, 8])
p.add(tail, fox)
p.add(ell(36, 83.5, 8.5, 6.5), cream, inside=tail)
for x in (40.5, 47.5):
    p.add(ell(x, 77.5, 4.3, 3), dark)
head = ell(36, 56, 12.5, 10.5)
for ex, tx in [(-1, 23), (1, 49)]:
    ear = polyp([(36 + ex * 2, 47), (tx, 35), (36 + ex * 12, 53)])
    p.add(ear, fox)
    p.add(circ(tx, 35, 5.4), dark, inside=ear)
    p.add(polyp([(36 + ex * 5, 48.5), (tx - ex * 2, 39.5), (36 + ex * 10, 51.5)]), cream)
p.add(head, fox)
p.add(blob([(23, 57), (30, 54.5), (36, 58.5), (42, 54.5), (49, 57), (46, 63.5), (36, 67.5), (26, 63.5)], 4), cream, inside=head)
p.add(ell(36, 59.4, 2.4, 1.7), dark)
p.dec(ell(35.2, 58.9, 0.8, 0.5), "#FFFFFF")
for sx in (-1, 1):
    p.dec(line(flat(arc(36 + sx * 5.5, 53.2, 2.6, 1.7, 15, 165, 8)), 0.7), INK)
    p.dec(circ(36 + sx * 8.4, 58.4, 1.6), "#FF9C8A")
    p.dec(line(flat(arc(36 + sx * 1.3, 61.1, 1.3, 1, 0, 180, 6)), 0.45), INK)
p.dec(line([36, 61.1, 36, 60.3], 0.45), INK)
p.add(leaf(41, 46.5, 6, -30), red)
p.dec(line(flat(arc(71, 64, 10, 9, 190, 290, 8)), 0.6), "#B5521A")
# mushrooms, acorns, moss and leaves on the ground
p.add(ell(15, 90.5, 14, 5), moss)
mushroom(p, 9, 92, 1.1, red, cream, cream)
mushroom(p, 22, 91, 0.8, orange, cream, cream)
p.add(ell(90, 68, 9, 3.5), moss)
mushroom(p, 90, 68, 0.9, red, cream, cream)
acorn(p, 66, 93, 1.1, olive, brown, 20)
acorn(p, 74, 94, 1, olive, brown, -15)
acorn(p, 24, 74, 1, olive, brown, -10)
for x, y, s, deg, c in [(10, 58, 8, 20, yel), (22, 50, 7, -40, red), (90, 52, 8, 50, orange), (78, 50, 7, -10, yel), (88, 86, 8, 70, brown),
                        (56, 94, 7, -30, red), (34, 94, 7, 15, orange), (96, 94, 7, -60, yel), (14, 74, 7, 60, brown), (64, 48, 6, -70, orange),
                        (44, 46, 6, 40, yel), (6, 80, 6, -20, red), (82, 92, 6, 30, red)]:
    p.add(leaf(x, y, s, deg), c)
for x, y, c in [(28, 92, red), (50, 50, orange), (97, 76, red)]:
    p.add(rstar(x, y, 4, 2.2, 15), c)
pics.append(p)

# ---------- Farm Friends ----------
def hen(p, x, y, s, d, body, comb, beak, wing):
    """A hen standing on (x, y), facing right (d=1) or left (d=-1), about 12*s wide."""
    X = lambda a: x + d * a * s
    p.add(polyp([(X(-4), y - 6 * s), (X(-7.5), y - 11 * s), (X(-6.5), y - 6.5 * s), (X(-8.5), y - 9 * s), (X(-6), y - 4 * s)]), body)
    p.add(ell(X(0), y - 5 * s, 5.4 * s, 4.2 * s), body)
    p.add(ell(X(-0.5), y - 5 * s, 3 * s, 2 * s, -d * 15), wing)
    p.add(polyp([(X(5.4), y - 11.4 * s), (X(9.8), y - 9.5 * s), (X(5.4), y - 7.6 * s)]), beak)
    p.add(circ(X(4), y - 9.5 * s, 2.7 * s), body)
    p.add(blob([(X(2.6), y - 11.6 * s), (X(3.2), y - 13.6 * s), (X(4.4), y - 12.6 * s), (X(5.6), y - 13.4 * s), (X(5.8), y - 11.4 * s)], 3), comb)
    p.dec(circ(X(4.6), y - 10.2 * s, 0.55 * s), INK)
    for a in (-1.2, 1.2):
        p.dec(line([X(a), y - 1 * s, X(a), y + 0.2 * s, X(a + 0.9), y + 0.4 * s], 0.5 * s), "#E08A1E")

def chick(p, x, y, s, d, body, beak):
    p.add(ell(x, y - 2.4 * s, 3 * s, 2.5 * s), body)
    p.add(circ(x + d * 2 * s, y - 5 * s, 1.9 * s), body)
    p.dec(polyp([(x + d * 3.4 * s, y - 5.8 * s), (x + d * 5.4 * s, y - 5 * s), (x + d * 3.4 * s, y - 4.2 * s)]), beak)
    p.dec(circ(x + d * 2.5 * s, y - 5.4 * s, 0.4 * s), INK)
    p.dec(line([x - 0.6 * s, y - 0.2 * s, x - 0.6 * s, y + 0.6 * s], 0.35 * s), "#E08A1E")
    p.dec(line([x + 0.8 * s, y - 0.2 * s, x + 0.8 * s, y + 0.6 * s], 0.35 * s), "#E08A1E")

p = Pic("farm", "Farm Friends", 5, 8, 600)
sky = p.pal("#BFE6FF", "#D6F0FF", "#EAF8FF")
sun = p.pal("#FFC93C", "#FFE066")
white = p.pal("#FFFFFF")
hill = p.pal("#B9E3A0", "#9ED27F")
tree = p.pal("#5BAF5A")
grass = p.pal("#A8E07E", "#8FD36A")
dirt = p.pal("#EDCFA3", "#D9AE7A")
barn = p.pal("#E8453C", "#B8322C")
roof = p.pal("#7A3A35")
silo = p.pal("#D3DCE8", "#A9B6C8")
hay = p.pal("#F7D774", "#E3B94B")
wood = p.pal("#D8A56E", "#A8734A")
black = p.pal("#3B3B48")
muzzle = p.pal("#FFB3C1")
wool = p.pal("#F6F0E2")
face = p.pal("#6B6577")
pig = p.pal("#FFC2D6")
snout = p.pal("#FF8FB2")
henb = p.pal("#C97B4A")
orange = p.pal("#FFA62B")
yel = p.pal("#FFE45C")
horse = p.pal("#A86B45")
mane = p.pal("#5A3A2E")
purple = p.pal("#B98CF0")
pink = p.pal("#FF8FB8")
# sky, sun, clouds and hills
p.add(rect(0, 0, 100, 50), band=bline(sky, 3, 0, 0, 0, 46, 0.04))
for k in range(10):
    a = k * 36 + 18
    p.add(polyp([at(86, 12, 9.5, a - 7), at(86, 12, 14.5, a), at(86, 12, 9.5, a + 7)]), sun)
p.add(circ(86, 12, 8.5), band=bradial(sun, 2, 86, 12, 0, 8.5))
for cx, cy in [(54, 10), (70, 22)]:
    for dx, dy, r in [(-6, 1, 4), (0, -1.5, 5.5), (6.5, 1, 4.2)]:
        p.add(circ(cx + dx, cy + dy, r), white)
    p.add(rect(cx - 6, cy + 1, 12.5, 4), white)
p.add(blob([(-4, 70), (-4, 34), (20, 30), (48, 36), (64, 30), (82, 26), (104, 30), (104, 70)]), hill)
p.add(blob([(36, 70), (40, 50), (48, 40), (66, 37), (88, 38), (104, 36), (104, 70)]), hill + 1)
for x, y, r in [(62, 30, 6), (95, 27, 5.5)]:
    p.add(rect(x - 1, y + 2, 2, r + 4), wood + 1)
    p.add(circ(x, y, r), tree)
p.add(blob([(-4, 66), (30, 63), (60, 64), (104, 61), (104, 104), (-4, 104)]), band=bline(grass, 2, 0, 62, 0, 100, 0.05))
p.add(blob([(-4, 66), (10, 65), (38, 65), (48, 74), (54, 90), (56, 104), (-4, 104)]), band=bline(dirt, 2, 0, 66, 0, 100, 0.04))
# barn and silo
p.add(rect(41, 26, 11, 40), band=bline(silo, 2, 41, 0, 52, 0))
p.add(ell(46.5, 26, 5.5, 4.6), roof)
for y in (36, 46, 56):
    p.dec(line([41, y, 52, y], 0.45), "#8492A6")
p.add(polyp([(1, 40), (8, 25), (22, 15), (36, 25), (43, 40)]), roof)
p.add(polyp([(5, 40), (10.5, 28), (22, 20.5), (33.5, 28), (39, 40)]), barn)
p.add(rect(5, 39, 34, 27), barn)
p.add(rect(16.5, 27, 11, 9), white)
p.add(rect(18, 28.5, 8, 7.5), hay)
p.add(rect(12, 46, 20, 20), white)
for x0 in (13.5, 22.5):
    door = rect(x0, 47.5, 8, 18.5)
    p.add(door, barn + 1)
    p.add(line([x0, 47.5, x0 + 8, 66], 1.4), white, inside=door)
    p.add(line([x0 + 8, 47.5, x0, 66], 1.4), white, inside=door)
p.add(rect(4, 38.5, 36, 2), white)
# horse behind the fence
p.add(curve([(94, 46), (97.5, 52), (98, 60)], 3), mane)
for x, y0 in [(78.5, 52), (82, 53), (89, 53), (92.5, 52)]:
    p.add(bar(x, y0, x, 63, 2.6), horse)
    p.add(ell(x, 63.4, 1.8, 1.1), mane)
p.add(ell(86, 49, 10, 6), horse)
neck = polyp([(76.5, 46), (73.5, 37.5), (70, 35.5), (74, 34.5), (81, 44)])
p.add(neck, horse)
p.add(ell(70.5, 39, 6.2, 3.6, -40), horse)
p.add(ell(67.4, 42, 2.8, 2.3, -40), dirt)
p.add(curve([(72, 33.8), (76.5, 37.5), (80, 44)], 2.6), mane)
p.add(polyp([(72.5, 33.5), (74, 29.8), (75, 34)]), horse)
p.dec(circ(71.6, 37.2, 0.8), INK)
p.dec(circ(71.3, 36.9, 0.28), "#FFFFFF")
p.dec(circ(66.9, 42.6, 0.45), INK)
# fence
for k in range(7):
    x = 56 + k * 7.4
    p.add(rect(x - 1.3, 48, 2.6, 19), wood + 1)
    p.add(polyp([(x - 1.3, 48), (x, 46.4), (x + 1.3, 48)]), wood + 1)
for y in (52, 59):
    p.add(rect(52, y, 48, 2.6), wood)
# hay bales
for x, y in [(44, 66), (53, 66), (48.5, 59)]:
    p.add(polyp([(x, y), (x + 1.6, y - 1.6), (x + 10.6, y - 1.6), (x + 9, y)]), hay + 1)
    p.add(rect(x, y, 9, 6.6), hay)
# cow
for x in (60, 63.5, 75, 78.5):
    p.add(bar(x, 80, x, 90, 2.8), white)
    p.add(rect(x - 1.4, 89.4, 2.8, 1.6), black)
p.add(curve([(81, 72), (84.5, 76), (85, 82)], 1), white)
p.add(ell(85.2, 83, 1.4, 2), black)
body = blob([(57, 71), (70, 69.5), (81, 70), (83.5, 75), (81.5, 82), (69, 83), (58, 82.5), (55, 77)], 4)
p.add(body, white)
p.add(blob([(64, 70), (70, 71), (72, 75), (68, 78), (63, 75)], 4), black, inside=body)
p.add(blob([(76, 75), (80, 73), (84, 77), (81, 81), (76, 80)], 4), black, inside=body)
p.add(ell(73, 83, 3, 1.8), muzzle)
for sx in (-1, 1):
    p.add(curve([(55 + sx * 3.5, 63.6), (55 + sx * 5.4, 62.4), (55 + sx * 5.8, 60.4)], 1.3), hay)
    p.add(ell(55 + sx * 7.6, 66.6, 3.2, 1.6, sx * 20), white)
    p.add(ell(55 + sx * 7.4, 66.8, 1.8, 0.9, sx * 20), muzzle)
head = ell(55, 69, 6, 6.6)
p.add(head, white)
p.add(ell(58.2, 66.6, 3.4, 3.8, 20), black, inside=head)
p.add(ell(55, 74, 5.4, 3.4), muzzle)
p.add(circ(55, 79.6, 1.9), sun)
for sx in (-1, 1):
    p.dec(circ(55 + sx * 2.8, 67.4, 0.95), INK if sx < 0 else "#FFFFFF")
    p.dec(ell(55 + sx * 2, 74, 0.6, 0.9), "#C2607A")
p.dec(circ(57.8, 67.4, 0.55), INK)
# pig on the dirt
p.add(ell(18, 93, 14, 3.2), dirt + 1)
for x in (12, 15, 22, 25):
    p.add(bar(x, 87, x, 93, 2.4), pig)
p.add(ell(18, 86, 10, 6.4), pig)
p.dec(line(flat([at(7.6, 83.4, 0.4 + a / 400, a) for a in range(0, 560, 40)]), 0.5), "#E0577F")
p.add(circ(27.5, 82.5, 5.6), pig)
p.add(polyp([(24, 78.4), (25, 74.4), (28, 77.4)]), snout)
p.add(polyp([(28.6, 77.4), (31.2, 74.6), (31.4, 78.8)]), snout)
p.add(ell(32.4, 83.6, 2.4, 2.8), snout)
p.dec(circ(28.6, 81.2, 0.75), INK)
for dy in (-0.9, 0.9):
    p.dec(ell(32.8, 83.6 + dy, 0.45, 0.6), "#C2607A")
p.dec(line(flat(arc(28.6, 84.6, 1.4, 0.9, 30, 150, 5)), 0.4), "#C2607A")
# hens and chicks
hen(p, 38, 96, 1, 1, white, barn, orange, wool)
hen(p, 64, 97, 0.95, -1, henb, barn, orange, hay + 1)
for x, y, d in [(46, 97, 1), (51, 95.5, -1), (55.5, 97.5, 1)]:
    chick(p, x, y, 1, d, yel, "#FF9A1F")
# sheep
for x in (85, 88, 93, 96):
    p.add(bar(x, 86, x, 93.5, 1.8), face)
for dx, dy, r in [(0, 0, 4.4), (5, -1.2, 4.6), (10, 0, 4.4), (2.5, 3.4, 4), (8, 3.6, 4), (5, 2.6, 4)]:
    p.add(circ(85.5 + dx, 83 + dy, r), wool)
p.add(ell(83, 80.5, 3.2, 4, 15), face)
p.add(ell(79.6, 79.4, 2.2, 1.1, -20), face)
p.add(circ(84, 76.8, 2.4), wool)
p.dec(circ(82.2, 80, 0.7), "#FFFFFF")
p.dec(circ(82.1, 80.1, 0.38), INK)
# flowers
for x, y, c in [(36, 72, purple), (4, 70, pink), (95, 70, purple), (88, 98, pink), (70, 92, purple)]:
    for k in range(5):
        p.add(circ(*at(x, y, 1.7, -90 + k * 72), 1.4), c)
    p.add(circ(x, y, 1.1), yel)
pics.append(p)

# ---------- Jungle Friends ----------
def hibiscus(p, x, y, r, petal, middle, deg=0):
    for k in range(5):
        p.add(circ(*at(x, y, r * 0.62, deg - 90 + k * 72), r * 0.55), petal)
    p.add(circ(x, y, r * 0.34), middle)

p = Pic("jungle", "Jungle Friends", 6, 6.2, 800)
sky = p.pal("#D7F3FF", "#EEFAFF")
far = p.pal("#A9DDA8", "#88CC8E", "#68B87C")
leafc = [p.pal(c) for c in ["#2F8A4A", "#45A85A", "#6CC567", "#98DB74"]]
rock = p.pal("#CFC7BE", "#ADA49B", "#8C847C")
water = p.pal("#F2FBFF", "#BDE7FA", "#86CFF2")
pool = p.pal("#5BBDE9", "#3FA2D8")
ground = p.pal("#B8E27A", "#A3D364")
ele = p.pal("#BCC5D2", "#9DA8B8", "#D9DFE8")
earpink = p.pal("#F7C6D3")
ivory = p.pal("#FFF8E8")
gir = p.pal("#FFD45C", "#EDBA3E")
spot = p.pal("#D98B3A")
brown = p.pal("#8B5A3C")
monkey = p.pal("#A2694A")
tan = p.pal("#F2CFA0")
lion = p.pal("#F5B94A")
mane = p.pal("#E07B2E")
black = p.pal("#34333F")
yel = p.pal("#FFE45C")
beak = p.pal("#FF8A2B")
red = p.pal("#E8453C")
frog = p.pal("#A5E05A")
belly = p.pal("#E6F7B5")
pink = p.pal("#FF8FB8")
magenta = p.pal("#E85AA6")
purple = p.pal("#B98CF0")
blue = p.pal("#5BB8F0")
white = p.pal("#FFFFFF")
# sky and the far jungle
p.add(rect(0, 0, 100, 50), band=bline(sky, 2, 0, 0, 0, 40, 0.04))
for k, (y, pts) in enumerate([(30, [(-4, 40), (6, 26), (18, 30), (30, 22), (46, 27), (60, 20), (74, 26), (88, 18), (104, 24)]),
                               (42, [(-4, 50), (8, 38), (22, 42), (36, 36), (52, 41), (66, 34), (80, 39), (94, 33), (104, 36)]),
                               (54, [(-4, 62), (10, 50), (24, 54), (40, 48), (56, 53), (72, 47), (88, 52), (104, 46)])]):
    p.add(blob(pts + [(104, 80), (-4, 80)], 5), far + k)
# the cliff and the waterfall
p.add(blob([(24, 64), (26, 40), (30, 24), (38, 16), (54, 15), (62, 22), (66, 40), (70, 64)], 4), band=bline(rock, 3, 24, 0, 70, 0, 0.05))
for x, y, rx, ry in [(31, 34, 3, 2), (64, 44, 2.6, 1.8), (28, 52, 3.2, 2.2), (66, 30, 2.4, 1.6)]:
    p.add(ell(x, y, rx, ry), rock + 2)
fall = blob([(38, 18), (54, 17), (55, 40), (57, 64), (36, 64), (37, 40)], 4)
p.add(fall, band=bline(water, 3, 37, 0, 56, 0, 0.06))
for x, y, h in [(41, 26, 10), (46.5, 34, 12), (51, 24, 9), (43, 48, 11), (50, 50, 10)]:
    p.add(ell(x, y, 0.9, h / 2), white, inside=fall)
p.add(ell(46, 16.5, 9, 2.6), water + 1)
# pool, ground and mist
p.add(blob([(-4, 74), (18, 66), (40, 63), (60, 63), (82, 65), (104, 72), (104, 104), (-4, 104)], 5), band=bline(ground, 2, 0, 70, 0, 100, 0.05))
p.add(ell(50, 69, 30, 6.5), band=bline(pool, 2, 0, 64, 0, 75, 0.05))
for dx, r in [(-9, 3.6), (-4, 4.4), (2, 4.6), (7.5, 4), (12, 3)]:
    p.add(circ(46 + dx, 63.5, r), white)
for x, y in [(26, 70), (34, 73.5), (70, 73), (77, 69.5)]:
    p.dec(line(flat(arc(x, y, 3, 0.8, 200, 340, 6)), 0.4), "#FFFFFF")
for k, (x, y, rx, ry) in enumerate([(36.6, 74.8, 2.6, 1.6), (63.4, 75.4, 2.8, 1.6), (68.8, 75.6, 2.2, 1.4)]):
    p.add(ell(x, y, rx, ry), rock + k % 3)
# lily pad and frog
p.add(blob([(56, 70.5), (62, 67.6), (69, 69), (69.6, 71.6), (62.4, 73.4), (57, 72.6)], 4), leafc[2])
p.add(polyp([(62.6, 70.6), (66.4, 69.2), (66, 70.8)]), pool + 1)
p.add(ell(59, 70, 2, 1.1, -20), frog)
p.add(ell(65.2, 70, 2, 1.1, 20), frog)
p.add(ell(62, 68.4, 3.8, 2.8), frog)
p.add(ell(62, 69.6, 2.2, 1.5), belly)
for sx in (-1, 1):
    p.add(circ(62 + sx * 2.1, 65.6, 1.5), frog)
    p.dec(circ(62 + sx * 2.1, 65.5, 0.85), "#FFFFFF")
    p.dec(circ(62 + sx * 2.1, 65.6, 0.5), INK)
p.dec(line(flat(arc(62, 67.6, 1.6, 0.8, 20, 160, 6)), 0.3), INK)
# the canopy: leaves hanging from the top
rnd = random.Random(7)
for k in range(12):
    x = -2 + k * 9.4
    for j, (dy, ln, sw) in enumerate([(0, 15, 0), (6, 11, 1)]):
        deg = 90 + rnd.uniform(-35, 35)
        cx, cy = at(x + (4 if j else 0), dy - 3, ln / 2, deg)
        p.add(leaf(cx, cy, ln, deg), leafc[(k + j * 2) % 4])
# the toucan on a branch
p.add(curve([(104, 16), (86, 14.6), (70, 16), (55, 17.6)], 2.2), brown)
for x, y, deg in [(92, 12, -40), (78, 19, 50), (60, 20, 70)]:
    p.add(leaf(x, y, 8, deg), leafc[1])
p.add(polyp([(66.4, 14), (68.6, 21.5), (65.6, 21)]), black)
p.add(ell(66, 10, 3.6, 5.4, 10), black)
p.add(ell(64.2, 9.4, 2, 3.3, 10), yel)
p.add(blob([(63.6, 6.4), (59, 5.8), (54.6, 7.6), (57.6, 8.8), (63.4, 8.8)], 3), beak)
p.add(blob([(56.6, 6.4), (54.2, 7.6), (56.4, 8.6), (57.6, 7.4)], 3), red)
p.dec(circ(65, 6.6, 1.1), "#7EE0F5")
p.dec(circ(65, 6.6, 0.5), INK)
p.dec(line([63.6, 7.6, 58, 7.6], 0.25), "#C96A12")
p.add(curve([(98, 15), (96.6, 26), (98, 36), (96.4, 46)], 1.1), leafc[0])
for x, y, deg in [(95, 22, 200), (98.6, 31, -20), (95, 40, 210)]:
    p.add(leaf(*at(x, y, 2.6, deg), 5.4, deg), leafc[3])
# the monkey on a vine
p.add(curve([(14, -2), (17, 10), (22, 18), (23, 24)], 1.3), leafc[0])
for x, y, deg in [(15, 4, 30), (19.6, 14, -20)]:
    p.add(leaf(x + (2.6 if deg > 0 else -2.6), y, 5.4, deg), leafc[2])
p.add(curve([(30, 41), (34, 44), (36, 40), (33.6, 37.6)], 1.4), monkey)
p.add(curve([(25.4, 40), (23.6, 45), (25, 48)], 2), monkey)
p.add(curve([(30.4, 40.6), (31.4, 45.6), (30, 48.4)], 2), monkey)
p.add(curve([(25.6, 32), (23.4, 27), (23.2, 23)], 2), monkey)
p.add(curve([(30.2, 32.6), (34, 31), (35.4, 27.4)], 2), monkey)
for x, y in [(23.2, 22.6), (35.6, 27), (25, 48.6), (29.6, 49)]:
    p.add(circ(x, y, 1.3), tan)
p.add(ell(28, 37.4, 4.4, 5.4), monkey)
p.add(ell(28, 38.4, 2.6, 3.4), tan)
for sx in (-1, 1):
    p.add(circ(28 + sx * 5, 27.4, 1.9), tan)
p.add(circ(28, 27.6, 4.6), monkey)
p.add(blob([(25, 26.4), (26.6, 25), (28, 26), (29.4, 25), (31, 26.4), (31, 29.4), (28, 31.4), (25, 29.4)], 4), tan)
for sx in (-1, 1):
    p.dec(circ(28 + sx * 1.4, 27, 0.6), INK)
p.dec(line(flat(arc(28, 29.2, 1.2, 0.7, 20, 160, 6)), 0.3), INK)
# the elephant spraying water
for x in (12, 26):
    p.add(bar(x, 72, x, 92, 6), ele + 1)
p.add(curve([(4, 67), (2, 72), (2.4, 76)], 1), ele)
p.add(ell(2.4, 77, 1.3, 1.8), ele + 1)
p.add(ell(17, 70, 15, 11), ele)
for x in (8, 22):
    p.add(bar(x, 74, x, 94, 6.4), ele)
    for dx in (-1.8, 0, 1.8):
        p.dec(ell(x + dx, 93.2, 0.8, 0.55), "#FFF8E8")
trunk, _ = tube([(37, 64), (42, 67), (45.6, 63.4), (46.6, 57), (46, 51.6)], [6.4, 5, 4, 3.4, 3])
p.add(trunk, ele)
p.add(circ(34, 61, 9), ele)
p.add(curve([(38.6, 66), (41, 67.4), (42.6, 66.2)], 1.6), ivory)
p.add(ell(27.5, 61, 7, 9.2, 10), ele + 2)
p.add(ell(26.6, 61.4, 4.6, 6.6, 10), earpink)
p.dec(ell(36.4, 58.6, 1.1, 1.5), INK)
p.dec(circ(36.1, 58.1, 0.4), "#FFFFFF")
p.dec(circ(38.8, 62.8, 1.4), "#F7A8BC")
p.dec(line(flat(arc(36.4, 65.2, 1.8, 1.2, 30, 150, 6)), 0.35), INK)
for k in range(4):
    p.dec(line([45 + k * 0.4, 53 + k * 2.6, 46.6 + k * 0.4, 53.4 + k * 2.6], 0.3), "#7D879A")
for x, y, r in [(46, 46.5, 1.3), (49.6, 44.4, 1.1), (43.6, 43.6, 1.1), (52, 47.6, 1), (47.6, 41.4, 1)]:
    p.add(circ(x, y, r), blue)
# the giraffe
for x in (76.6, 88.6):
    p.add(bar(x, 72, x, 95, 2.8), gir + 1)
    p.add(rect(x - 1.6, 94, 3.2, 2.2), brown)
p.add(curve([(94, 66), (96.6, 72), (97, 80)], 0.9), gir)
p.add(ell(97, 81, 1.2, 2.2), brown)
p.add(ell(84, 68, 12, 7.6), gir)
for x in (73.4, 85.4):
    p.add(bar(x, 72, x, 96, 3), gir)
    p.add(rect(x - 1.7, 95, 3.4, 2.4), brown)
neck, _ = tube([(76, 66), (77.4, 50), (78.6, 34), (79, 26)], [8, 6, 5, 4.6])
p.add(neck, gir)
p.add(curve([(81.4, 28), (81, 36), (80.4, 46), (79.6, 58), (80.4, 64)], 1.6), brown)
for x in (77, 81.6):
    p.add(bar(x, 23, x + 0.4, 18, 1.1), gir)
    p.add(circ(x + 0.4, 17.6, 1.2), brown)
p.add(ell(84.2, 23, 2.6, 1.2, -20), gir)
p.add(ell(78.6, 25, 5.6, 4.2, 10), gir)
p.add(ell(74.6, 27.6, 3.4, 2.8, 15), tan)
body_g = ell(84, 68, 12, 7.6)
for x, y, r in [(77, 64, 2.4), (82.6, 62.6, 2.6), (88.4, 63, 2.4), (93.4, 66, 2.2), (80, 69.4, 2.6), (86.2, 69.4, 2.8), (92, 71.4, 2.2), (75.4, 71, 2)]:
    p.add(blob([at(x, y, r * (1 if k % 2 else 0.8), k * 60 + x * 7) for k in range(6)], 3), spot, inside=body_g)
for x, y, r in [(76.4, 60, 2.2), (78.6, 54, 2), (76.2, 48.4, 2), (78.8, 42, 1.8), (77, 37, 1.6)]:
    p.add(blob([at(x, y, r * (1 if k % 2 else 0.8), k * 60 + y * 5) for k in range(6)], 3), spot, inside=neck)
p.dec(ell(79.6, 23.8, 1.1, 1.3), INK)
p.dec(circ(79.3, 23.3, 0.4), "#FFFFFF")
p.dec(circ(72.6, 27.2, 0.45), INK)
p.dec(line(flat(arc(74.4, 28.6, 1.6, 0.9, 30, 150, 6)), 0.35), INK)
p.dec(circ(81.4, 26.8, 1.2), "#FFB08A")
# the lion cub
p.add(curve([(57, 92), (61.6, 90), (62.6, 85)], 1.5), lion)
p.add(ell(62.6, 84.2, 1.4, 1.9), mane)
p.add(ell(50, 89, 9, 6.6), lion)
for sx in (-1, 1):
    p.add(ell(50 + sx * 4, 95, 3.4, 2.3), lion)
    for dx in (-1, 0, 1):
        p.dec(line([50 + sx * 4 + dx * 1.1, 95.4, 50 + sx * 4 + dx * 1.1, 96.8], 0.3), "#B0761E")
p.add(blob([at(50, 78, 10.6 if k % 2 == 0 else 9, k * 22.5) for k in range(16)], 4), mane)
for sx in (-1, 1):
    p.add(circ(50 + sx * 6.4, 70.8, 2.8), lion)
    p.add(circ(50 + sx * 6.4, 71, 1.5), tan)
p.add(circ(50, 78.4, 7.8), lion)
for sx in (-1, 1):
    p.add(ell(50 + sx * 2.2, 81.6, 2.6, 2), ivory)
p.add(polyp([(48.4, 79.4), (51.6, 79.4), (50, 81.2)]), brown)
for sx in (-1, 1):
    p.dec(ell(50 + sx * 3.4, 76.6, 1.1, 1.4), INK)
    p.dec(circ(50 + sx * 3.4 - 0.35, 76.1, 0.42), "#FFFFFF")
    p.dec(circ(50 + sx * 5.4, 80, 1.1), "#FF9C8A")
p.dec(line(flat(arc(50, 82.2, 1.2, 0.8, 30, 150, 6)), 0.3), INK)
# leaves and flowers on the ground
for x, y, ln, deg, c in [(4, 98, 18, -60, 0), (14, 99, 14, -100, 1), (96, 98, 18, -120, 0), (66, 99, 12, -70, 2), (36, 99, 12, -110, 3),
                         (60, 78, 9, -40, 1), (69, 82, 10, -130, 3), (34, 80, 10, -60, 2), (95, 84, 9, -100, 2), (2, 84, 9, -70, 3)]:
    p.add(leaf(*at(x, y, ln / 2, deg), ln, deg), leafc[c])
for x, y, r, c, m in [(31, 90, 3.4, pink, yel), (65, 89, 3.2, magenta, yel), (41, 99, 2.8, purple, yel), (80, 99, 3, red, yel),
                      (17, 52, 3, pink, yel), (93, 60, 3.2, magenta, yel), (69, 58, 2.6, purple, yel), (6, 58, 2.8, red, yel)]:
    hibiscus(p, x, y, r, c, m)
for x, y in [(40, 30), (88, 42)]:
    for sx in (-1, 1):
        p.add(ell(x + sx * 1.9, y - 1, 1.9, 1.4, sx * 30), blue)
        p.add(ell(x + sx * 1.6, y + 1.2, 1.4, 1, -sx * 30), purple)
    p.dec(line([x, y - 1.6, x, y + 1.8], 0.45), INK)
pics.append(p)
