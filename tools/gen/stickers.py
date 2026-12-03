"""Stickers, set A: animals and nature."""
import math
from shapes import *

INK = "#2A2340"
WHITE = "#FFFFFF"
CHEEK = "#FF9FB8"

stickers = []


def pals(a, *hexes):
    """Add the colors and return their paint numbers, one per color."""
    start = a.pal(*hexes)
    return tuple(range(start, start + len(hexes)))


def eye(a, x, y, rx=3.2, ry=4.2):
    a.dec(ell(x, y, rx, ry), INK)
    a.dec(circ(x - rx * 0.32, y - ry * 0.38, rx * 0.4), WHITE)


def eyes(a, x1, x2, y, rx=3.2, ry=4.2):
    eye(a, x1, y, rx, ry)
    eye(a, x2, y, rx, ry)


def smile(a, x, y, w=7, h=3.5, lw=2, c=INK):
    a.dec(line(flat(arc(x, y, w / 2, h, 15, 165)), lw), c)


def cheeks(a, x1, x2, y, r=3.4, c=CHEEK):
    a.dec(ell(x1, y, r * 1.25, r * 0.8), c)
    a.dec(ell(x2, y, r * 1.25, r * 0.8), c)


def band(cx, cy, r0, r1, a0=180, a1=360, n=24):
    """A ring segment between radii r0 and r1, from angle a0 to a1."""
    return polyp(arc(cx, cy, r1, r1, a0, a1, n) + arc(cx, cy, r0, r0, a1, a0, n))


# ---------- Bunny ----------
a = Art("bunny", "Bunny")
fur, pink, cream = pals(a, "#FBF8F6", "#FFB3C6", "#FFEBDC")
a.add(ell(38, 26, 8, 20, -8), fur)
a.add(ell(62, 26, 8, 20, 8), fur)
a.add(ell(38, 28, 4, 13, -8), pink)
a.add(ell(62, 28, 4, 13, 8), pink)
a.add(ell(50, 73, 25, 21), fur)
a.add(ell(50, 77, 14, 13), cream)
a.add(circ(50, 48, 21), fur)
a.add(ell(36, 93, 9, 5.5), fur)
a.add(ell(64, 93, 9, 5.5), fur)
a.add(ell(31, 74, 6, 9, 20), fur)
a.add(ell(69, 74, 6, 9, -20), fur)
eyes(a, 42, 58, 46)
a.dec(heart(50, 53.5, 6), "#FF7FA3")
a.dec(line(flat(arc(46.5, 56.5, 3.5, 2.6, 0, 160)), 1.8), INK)
a.dec(line(flat(arc(53.5, 56.5, 3.5, 2.6, 20, 180)), 1.8), INK)
cheeks(a, 36, 64, 54)
for x in (33, 39, 61, 67):
    a.dec(circ(x, 93, 1.8), "#FF9FB8")

stickers.append(a)

# ---------- Teddy Bear ----------
a = Art("teddy", "Teddy Bear")
brown, tan, nose, blue, blue2 = pals(a, "#B9783F", "#EBC48E", "#6B3F22", "#5BA8E8", "#3F86D6")
a.add(circ(30, 22, 10), brown)
a.add(circ(70, 22, 10), brown)
a.add(circ(30, 22, 5.5), tan)
a.add(circ(70, 22, 5.5), tan)
a.add(ell(50, 69, 24, 22), brown)
a.add(ell(50, 72, 14, 15), tan)
a.add(ell(32, 87, 10, 9), brown)
a.add(ell(68, 87, 10, 9), brown)
a.add(ell(31, 89, 6, 5.5), tan)
a.add(ell(69, 89, 6, 5.5), tan)
a.add(ell(26, 65, 7, 12, 25), brown)
a.add(ell(74, 65, 7, 12, -25), brown)
a.add(circ(50, 37, 21), brown)
a.add(ell(50, 46, 9.5, 7), tan)
a.add(ell(50, 42.5, 4.2, 3), nose)
eyes(a, 42, 58, 34, 3, 3.8)
a.dec(line([50, 45, 50, 48], 1.8), INK)
smile(a, 50, 47.5, 7, 3)
cheeks(a, 36, 64, 44, 3)
a.add(poly(50, 59, 38, 53, 38, 65), blue)
a.add(poly(50, 59, 62, 53, 62, 65), blue)
a.add(circ(50, 59, 3.6), blue2)
stickers.append(a)

# ---------- Kitten ----------
a = Art("kitten", "Kitten")
orange, light, pink, stripe = pals(a, "#FFA552", "#FFE6C9", "#FF9FB8", "#E07B2E")
a.add(curve([(64, 90), (82, 84), (88, 68), (82, 56)], 8), orange)
a.add(poly(27, 40, 29, 11, 47, 26), orange)
a.add(poly(73, 40, 71, 11, 53, 26), orange)
a.add(poly(31, 33, 32, 18, 42, 26), pink)
a.add(poly(69, 33, 68, 18, 58, 26), pink)
a.add(ell(50, 75, 21, 19), orange)
a.add(ell(50, 79, 12, 13), light)
a.add(ell(50, 43, 25, 20), orange)
a.add(ell(50, 51, 9.5, 6.5), light)
a.add(ell(41, 93, 7, 4.5), light)
a.add(ell(59, 93, 7, 4.5), light)
for pts in ([50, 24, 50, 31], [44, 25.5, 45, 31], [56, 25.5, 55, 31]):
    a.dec(line(pts, 2), stripe)
eyes(a, 41, 59, 42, 3.6, 4.6)
a.dec(poly(47.5, 47.5, 52.5, 47.5, 50, 50.5), "#FF7FA3")
a.dec(line(flat(arc(47.5, 51, 2.5, 2.2, 0, 160)), 1.6), INK)
a.dec(line(flat(arc(52.5, 51, 2.5, 2.2, 20, 180)), 1.6), INK)
for y0, y1 in ((49, 46.5), (52.5, 54)):
    a.dec(line([37, y0, 22, y1], 1.5), INK)
    a.dec(line([63, y0, 78, y1], 1.5), INK)
cheeks(a, 34, 66, 49, 2.8)
stickers.append(a)

# ---------- Puppy ----------
a = Art("puppy", "Puppy")
cream, white, ear, patch, nose, red, gold, tongue = pals(a, "#F2D7B3", "#FFF8EE", "#9B6236", "#D9A86E", "#3A2A2A", "#EF3E5C", "#FFD447", "#FF7FA3")
a.add(curve([(68, 82), (80, 72), (83, 60)], 6), cream)
a.add(ell(50, 75, 22, 20), cream)
a.add(ell(50, 76, 11, 13), white)
a.add(ell(40, 90, 7, 8), cream)
a.add(ell(60, 90, 7, 8), cream)
a.add(circ(50, 41, 21), cream)
a.add(ell(59, 39, 7, 8), patch)
a.add(ell(50, 50, 10.5, 7.5), white)
a.add(ell(50, 55, 3.5, 4.5), tongue)
a.add(ell(28, 44, 8, 16, 18), ear)
a.add(ell(72, 44, 8, 16, -18), ear)
a.add(ell(50, 46, 4.6, 3.3), nose)
a.add(curve([(35, 60), (50, 64), (65, 60)], 4.5), red)
a.add(circ(50, 67, 3.6), gold)
eyes(a, 42, 58, 39, 3.2, 4)
a.dec(line([50, 49, 50, 51.5], 1.6), INK)
a.dec(line(flat(arc(50, 51, 5, 2.6, 15, 165)), 1.8), INK)
cheeks(a, 37, 63, 48, 2.8)
for x in (37, 43, 57, 63):
    a.dec(line([x, 95, x, 97.5], 1.5), "#C9A27A")
stickers.append(a)

# ---------- Unicorn ----------
a = Art("unicorn", "Unicorn")
white, gold, pink, purple, blue, inner = pals(a, "#FFFFFF", "#FFD447", "#FF9EC8", "#B48CF0", "#8FD3FF", "#FFC1D9")
a.add(poly(43, 31, 41, 11, 55, 25), white)
a.add(poly(29, 98, 34, 56, 58, 50, 66, 98), white)
a.add(ell(57, 43, 20, 15, 22), white)
a.add(ell(76, 56, 12, 10, 22), white)
a.add(poly(45, 28, 44, 17, 51, 24), inner)
a.add(poly(54, 33, 67, 28, 71, 1), gold)
locks = [(44, 27, 12), (38, 35, 18), (33, 46, 14), (30, 58, 10), (28, 70, 8), (27, 82, 6), (28, 93, 4)]
for k, (x, y, deg) in enumerate(locks):
    a.add(ell(x, y, 7.5, 11, deg), [pink, purple, blue][k % 3])
a.add(ell(56, 30, 5, 8.5, 50), blue)
for k in range(3):
    t0, t1 = 0.25 + k * 0.22, 0.33 + k * 0.22
    x0, y0 = 55 + (71 - 55) * t0 + 6 * (1 - t0), 32 + (2 - 32) * t0
    a.dec(line([x0 - 2.5, y0 + 1.2, x0 + 2.8, y0 - 1.8], 1.6), "#E0A800")
eye(a, 62, 41, 3.4, 4.4)
a.dec(line([58.5, 36.5, 56, 34], 1.5), INK)
a.dec(line([60.5, 35.5, 59.5, 32.5], 1.5), INK)
a.dec(ell(82, 54, 1.6, 2.2), INK)
a.dec(line(flat(arc(79, 60, 4, 2.4, 20, 160)), 1.8), INK)
a.dec(ell(68, 51, 4, 2.6, 20), CHEEK)
stickers.append(a)

# ---------- Butterfly ----------
a = Art("butterfly", "Butterfly")
purple, pink, yellow, body = pals(a, "#B48CF0", "#FF8FB8", "#FFE066", "#5B3B8C")
a.add(ell(34, 66, 14, 13, 20), purple)
a.add(ell(66, 66, 14, 13, -20), purple)
a.add(ell(30, 37, 21, 17, -20), pink)
a.add(ell(70, 37, 21, 17, 20), pink)
for x, y, r in ((27, 34, 6.5), (73, 34, 6.5), (34, 68, 4.5), (66, 68, 4.5)):
    a.add(circ(x, y, r), yellow)
a.add(ell(50, 58, 6, 20), body)
a.add(circ(50, 33, 8), body)
for x, y in ((17, 30), (19, 44), (83, 30), (81, 44), (27, 74), (73, 74)):
    a.dec(circ(x, y, 1.8), WHITE)
a.dec(curve([(47, 26), (44, 16), (38, 9)], 1.8), INK)
a.dec(curve([(53, 26), (56, 16), (62, 9)], 1.8), INK)
a.dec(circ(38, 9, 2.6), INK)
a.dec(circ(62, 9, 2.6), INK)
a.dec(circ(46.8, 32, 1.9), WHITE)
a.dec(circ(53.2, 32, 1.9), WHITE)
smile(a, 50, 35.5, 5, 2.2, 1.6, "#FFC1D9")
stickers.append(a)

# ---------- Ladybug ----------
a = Art("ladybug", "Ladybug")
black, red, white = pals(a, "#2B2B35", "#EF3E5C", "#FFFFFF")
for (x0, y0, x1, y1) in ((26, 50, 15, 45), (22, 66, 11, 70), (28, 82, 20, 91)):
    a.add(line([x0, y0, x1, y1], 3.5), black)
    a.add(line([100 - x0, y0, 100 - x1, y1], 3.5), black)
a.add(circ(50, 26, 15), black)
a.add(circ(50, 60, 32), red)
for x, y, r in ((36, 47, 6), (64, 47, 6), (31, 66, 5.5), (69, 66, 5.5), (41, 82, 4.5), (59, 82, 4.5)):
    a.add(circ(x, y, r), black)
a.add(circ(44, 20, 4.6), white)
a.add(circ(56, 20, 4.6), white)
a.dec(line([50, 29, 50, 91], 2), INK)
a.dec(circ(44.8, 21, 2.4), INK)
a.dec(circ(56.8, 21, 2.4), INK)
a.dec(circ(43.8, 19.8, 0.9), WHITE)
a.dec(circ(55.8, 19.8, 0.9), WHITE)
smile(a, 50, 25.5, 6, 2.6, 1.6, "#FF9FB8")
a.dec(curve([(45, 13), (41, 7), (36, 5)], 1.8), INK)
a.dec(curve([(55, 13), (59, 7), (64, 5)], 1.8), INK)
a.dec(ell(36, 40, 6, 3.4, -35), "#FF8FA6")
stickers.append(a)

# ---------- Bee ----------
a = Art("bee", "Bee")
wing, dark, yellow = pals(a, "#DDF3FF", "#2B2B35", "#FFD447")
a.add(ell(42, 31, 11, 16, -22), wing)
a.add(ell(60, 29, 11, 16, 20), wing)
a.add(poly(12, 60, 22, 55, 22, 65), dark)
body = ell(50, 60, 34, 24)
a.add(body, yellow)
a.add(dict(rect(30, 30, 8, 60), **{"in": body}), dark)
a.add(dict(rect(47, 30, 8, 60), **{"in": body}), dark)
eyes(a, 70, 79, 55, 2.8, 3.6)
cheeks(a, 68, 82, 63, 2.4)
smile(a, 74.5, 63, 6, 2.6)
a.dec(curve([(72, 38), (74, 28), (70, 20)], 1.8), INK)
a.dec(curve([(78, 39), (82, 29), (86, 22)], 1.8), INK)
a.dec(circ(70, 20, 2.4), INK)
a.dec(circ(86, 22, 2.4), INK)
a.dec(ell(40, 26, 3, 6, -22), WHITE)
stickers.append(a)

# ---------- Bird ----------
a = Art("bird", "Bird")
dark, orange, blue, light = pals(a, "#3F86D6", "#FF9A3C", "#62B8F2", "#DDF2FF")
a.add(poly(10, 54, 26, 50, 26, 66, 12, 66), dark)
a.add(line([44, 80, 42, 95], 2.6), orange)
a.add(line([54, 80, 56, 95], 2.6), orange)
a.add(ell(45, 29, 3.2, 8, -25), blue)
a.add(ell(51, 28, 3.2, 8, 5), blue)
a.add(circ(48, 56, 28), blue)
a.add(ell(57, 67, 16, 13), light)
a.add(ell(38, 59, 13, 9, -22), dark)
a.add(poly(74, 49, 89, 54, 74, 60), orange)
eye(a, 63, 47, 3.4, 4.2)
a.dec(ell(65, 56, 3.6, 2.4), CHEEK)
for x in (39, 44, 52, 57):
    a.dec(line([x - 2, 96, x, 94, x + 2, 96], 1.6), "#E07B1E")
stickers.append(a)

# ---------- Fish ----------
a = Art("fish", "Fish")
fin, blue, bubble = pals(a, "#FFD447", "#7FC8F8", "#E3F5FF")
a.add(poly(70, 52, 95, 31, 89, 52, 95, 73), fin)
a.add(poly(30, 33, 48, 16, 62, 31), fin)
a.add(poly(40, 72, 50, 86, 58, 72), fin)
a.add(ell(44, 52, 32, 24), blue)
a.add(ell(50, 60, 7, 4.5, 30), fin)
a.add(circ(14, 27, 4.2), bubble)
a.add(circ(22, 14, 3), bubble)
eye(a, 27, 46, 4.6, 5.4)
a.dec(line(flat(arc(16, 55, 3.4, 3, 300, 420)), 1.8), INK)
a.dec(ell(30, 58, 4, 2.6), CHEEK)
for x, y in ((50, 42), (60, 47), (50, 54), (60, 58)):
    a.dec(line(flat(arc(x, y, 4, 4.5, -80, 80)), 1.6), "#B6E2FF")
a.dec(circ(12.6, 25.6, 1.1), WHITE)
stickers.append(a)

# ---------- Turtle ----------
a = Art("turtle", "Turtle")
green, shell, spot, rim = pals(a, "#7CCB5C", "#3E9B4F", "#9BDB7C", "#D3E87F")
a.add(poly(10, 66, 20, 61, 20, 71), green)
a.add(ell(30, 75, 7, 9), green)
a.add(ell(62, 75, 7, 9), green)
a.add(ell(72, 62, 9, 7), green)
a.add(circ(83, 54, 12), green)
dome = polyp(arc(46, 67, 33, 32, 180, 360, 24))
a.add(dome, shell)
for x, y, r in ((46, 48, 9), (29, 59, 6.5), (63, 59, 6.5), (35, 42, 5), (57, 42, 5)):
    a.add(dict(circ(x, y, r), **{"in": dome}), spot)
a.add(ell(46, 67, 34, 3.6), rim)
eye(a, 86, 51, 3, 3.8)
smile(a, 87, 58, 6, 2.6)
a.dec(ell(80, 58, 3, 2), CHEEK)
stickers.append(a)

# ---------- Frog ----------
a = Art("frog", "Frog")
green, white, belly = pals(a, "#6CC44F", "#FFFFFF", "#D6F5B0")
a.add(ell(22, 82, 14, 9, -12), green)
a.add(ell(78, 82, 14, 9, 12), green)
a.add(circ(33, 35, 13), green)
a.add(circ(67, 35, 13), green)
a.add(ell(50, 63, 33, 27), green)
a.add(circ(33, 33, 8.5), white)
a.add(circ(67, 33, 8.5), white)
a.add(ell(50, 76, 18, 13), belly)
a.add(ell(35, 91, 8, 5), green)
a.add(ell(65, 91, 8, 5), green)
for x in (34, 68):
    a.dec(circ(x, 34, 4.4), INK)
    a.dec(circ(x - 1.5, 32.4, 1.6), WHITE)
a.dec(line(flat(arc(50, 52, 15, 7, 10, 170)), 2.2), INK)
cheeks(a, 30, 70, 56, 3.6)
a.dec(circ(46, 45, 1.2), "#3E8A2E")
a.dec(circ(54, 45, 1.2), "#3E8A2E")
stickers.append(a)

# ---------- Duckling ----------
a = Art("duckling", "Duckling")
orange, yellow, wing = pals(a, "#FF9A3C", "#FFD84D", "#F5B82E")
a.add(ell(40, 93, 8, 3.6), orange)
a.add(ell(57, 93, 8, 3.6), orange)
a.add(ell(55, 19, 2.6, 7, -20), yellow)
a.add(ell(61, 19, 2.6, 7, 18), yellow)
a.add(ell(47, 70, 27, 22), yellow)
a.add(circ(58, 38, 18), yellow)
a.add(ell(40, 70, 13, 9, -25), wing)
a.add(poly(73, 37, 87, 42, 73, 47), orange)
eye(a, 64, 34, 3.2, 4)
a.dec(ell(66, 44, 3.4, 2.2), CHEEK)
stickers.append(a)

# ---------- Flower ----------
a = Art("flower", "Flower")
stem, leaf, pink1, pink2, yellow = pals(a, "#4CAF50", "#7ACC5A", "#FF7FB0", "#FFA6CA", "#FFD447")
a.add(line([50, 58, 50, 96], 5), stem)
a.add(ell(37, 80, 12, 5.5, -30), leaf)
a.add(ell(63, 84, 12, 5.5, 30), leaf)
for k in range(6):
    x, y = at(50, 37, 19, -90 + k * 60)
    a.add(circ(x, y, 13), pink1 if k % 2 == 0 else pink2)
a.add(circ(50, 37, 13), yellow)
eyes(a, 45.5, 54.5, 35, 2.4, 3.1)
smile(a, 50, 39.5, 6, 2.6, 1.6)
cheeks(a, 42, 58, 41, 2.2)
a.dec(line([37, 80, 46, 76], 1.5), "#4CAF50")
a.dec(line([63, 84, 54, 80], 1.5), "#4CAF50")
stickers.append(a)

# ---------- Tree ----------
a = Art("tree", "Tree")
trunk, green, red = pals(a, "#9B6236", "#5CB85C", "#EF3E5C")
a.add(poly(41, 96, 44, 58, 56, 58, 59, 96), trunk)
for x, y, r in ((50, 33, 23), (29, 45, 17), (71, 45, 17), (35, 23, 15), (65, 23, 15), (50, 52, 18)):
    a.add(circ(x, y, r), green)
for x, y in ((34, 44), (60, 32), (68, 52), (46, 54), (44, 22), (24, 52)):
    a.add(circ(x, y, 4.2), red)
for x, y in ((32.8, 42.8), (58.8, 30.8), (66.8, 50.8), (44.8, 52.8), (42.8, 20.8), (22.8, 50.8)):
    a.dec(circ(x, y, 1.1), WHITE)
a.dec(line(flat(arc(50, 22, 10, 8, 200, 260)), 2), "#8AD88A")
a.dec(line([48, 70, 50, 78, 52, 74], 1.6), "#7A4A26")
stickers.append(a)

# ---------- Rainbow ----------
a = Art("rainbow", "Rainbow")
cols = a.pal("#EF3E5C", "#FF8A33", "#FFD447", "#57C15A", "#4BA6E6", "#8E5CE6")
white = a.pal(WHITE)
for k in range(6):
    a.add(band(50, 72, 44 - (k + 1) * 6, 44 - k * 6), cols + k)
for cx in (13, 87):
    a.add(circ(cx - 6, 74, 8), white)
    a.add(circ(cx + 2, 69, 10), white)
    a.add(circ(cx + 9, 76, 7), white)
    a.add(ell(cx + 1, 79, 14, 6), white)
stickers.append(a)

# ---------- Sun ----------
a = Art("sun", "Sun")
yellow, orange = pals(a, "#FFD447", "#FF9A3C")
for k in range(12):
    L = 47 if k % 2 == 0 else 41
    a.add(polyp([at(50, 50, 29, k * 30 - 9), at(50, 50, L, k * 30), at(50, 50, 29, k * 30 + 9)]), orange)
a.add(circ(50, 50, 30), yellow)
eyes(a, 41, 59, 46, 3.4, 4.4)
smile(a, 50, 55, 12, 5, 2.2)
cheeks(a, 35, 65, 56, 3.6)
stickers.append(a)

# ---------- Heart ----------
a = Art("heart", "Heart")
red = a.pal("#FF5C8A")
a.add(heart(50, 54, 88), red)
a.dec(ell(30, 36, 6, 9, 35), "#FFB3C9")
a.dec(circ(25, 47, 2.4), "#FFB3C9")
eyes(a, 41, 59, 50, 3.4, 4.4)
smile(a, 50, 58, 10, 4.5, 2.2)
cheeks(a, 35, 65, 59, 3.4, "#FF9FB8")
stickers.append(a)

# ---------- Star ----------
a = Art("star", "Star")
yellow = a.pal("#FFD447")
a.add(rstar(50, 55, 48, 22), yellow)
a.dec(ell(38, 42, 3, 6, 30), "#FFF1A8")
eyes(a, 43, 57, 55, 3, 4)
smile(a, 50, 62, 8, 3.5, 2)
cheeks(a, 38, 62, 63, 2.8)
stickers.append(a)

# ---------- Balloon ----------
a = Art("balloon", "Balloon")
red, string = pals(a, "#EF3E5C", "#F4EEF8")
a.add(curve([(50, 79), (45, 86), (55, 92), (50, 99)], 1.8), string)
a.add(ell(50, 40, 30, 35), red)
a.add(poly(44, 81, 56, 81, 50, 73), red)
a.dec(ell(38, 26, 5, 10, 30), "#FF9AB0")
a.dec(circ(33, 40, 2.4), "#FF9AB0")
stickers.append(a)
