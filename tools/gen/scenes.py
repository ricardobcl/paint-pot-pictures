"""Backgrounds for the Stickers game."""
import math, random
from shapes import *

scenes = []
W, H = 100, 75


def pals(a, *hexes):
    """Add the colors and return their paint numbers, one each."""
    first = a.pal(*hexes)
    return [first + i for i in range(len(hexes))]


def hill(top, bottom=H + 2, steps=8):
    """A shape under a smooth line through the points `top`, given left to right, down to the bottom edge."""
    pts = smooth(top, False, steps)
    return polyp(pts + [(pts[-1][0], bottom), (pts[0][0], bottom)])


def cloud(a, x, y, s, c):
    """A puffy cloud about 22*s wide: one run of the same paint, so it is one outlined part."""
    a.add(ell(x, y + 1.5 * s, 10 * s, 3.2 * s), c)
    a.add(circ(x - 5.5 * s, y + 0.6 * s, 3.6 * s), c)
    a.add(circ(x - 1 * s, y - 1.6 * s, 5 * s), c)
    a.add(circ(x + 4.8 * s, y - 0.4 * s, 4 * s), c)


def bloom(a, x, y, r, petal, middle):
    """A little five-petal flower."""
    for k in range(5):
        a.add(circ(*at(x, y, r, -90 + 72 * k), r * 0.75), petal)
    a.add(circ(x, y, r * 0.6), middle)


def stem(a, x, y0, y1, c, w=0.9):
    a.add(line([x, y0, x, y1], w), c)


# ---------- Sunny Meadow ----------
a = Art("meadow", "Sunny Meadow", W, H)
sky = a.pal("#9ED6FF", "#C6E8FF", "#EAF7FF")
sun, sunlt = pals(a, "#FFD966", "#FFF0B3")
white = a.pal("#FFFFFF")
far, mid, near1, near2 = pals(a, "#BFE6A8", "#A3DB86", "#8DD06C", "#7CC45C")
path1, path2 = pals(a, "#F5E6C4", "#EBD3A2")
bark, leaf1, leaf2 = pals(a, "#A87650", "#6CC24A", "#58B23C")
pink, yellow, lilac, red = pals(a, "#FF9FC0", "#FFD447", "#C3A6F2", "#FF7A7A")
stalk = a.pal("#4E9E3A")

a.add(rect(0, 0, W, H), band=bline(sky, 3, 0, 0, 0, 48))
a.add(circ(88, 11, 9.5), sunlt)
a.add(circ(88, 11, 7), sun)
cloud(a, 20, 11, 1.0, white)
cloud(a, 58, 7, 0.75, white)
a.add(hill([(-2, 40), (14, 34), (34, 37), (55, 31), (78, 35), (102, 30)]), far)
a.add(hill([(-2, 47), (20, 41), (45, 45), (70, 40), (102, 44)]), mid)
a.add(hill([(-2, 53), (30, 50), (62, 52), (102, 49)]), band=bline(near1, 2, 0, 50, 0, 75))
# a winding path from the front down to the far hills
a.add(polyp(smooth([(43, 77), (40, 69), (47, 61), (55, 55), (58, 50), (57, 46)], False, 6)
            + smooth([(59, 46), (61, 50), (59, 55), (52, 61), (48, 69), (55, 77)], False, 6)), band=bline(path1, 2, 0, 46, 0, 75))
# the tree, on the left
a.add(polyp([(9, 58), (11, 40), (12, 31), (15, 31), (16, 40), (18, 58)]), bark)
for x, y, r in [(13.5, 22, 9), (6, 28, 7), (21, 28, 7.5), (8, 19, 6.5), (19, 18, 6.5), (13.5, 13, 6.5)]:
    a.add(circ(x, y, r), leaf1)
a.dec(circ(8, 25, 1.3), red)
a.dec(circ(18, 22, 1.3), red)
a.dec(circ(13, 15, 1.3), red)
a.dec(circ(21, 30, 1.3), red)
# flowers along the bottom edge, at the corners
for x, y, c in [(4, 70, pink), (11, 72.5, yellow), (19, 69.5, lilac), (81, 70.5, yellow), (89, 72.5, pink), (96, 69, lilac)]:
    stem(a, x, y + 2, y + 6, stalk)
    bloom(a, x, y, 1.6, c, yellow if c != yellow else red)
for x in (27, 34, 70, 76):
    a.dec(line([x, 74, x - 0.8, 71.5], 0.5), "#5FAE45")
    a.dec(line([x + 1, 74, x + 1.6, 71.2], 0.5), "#5FAE45")
scenes.append(a)


# ---------- Princess Bedroom ----------
a = Art("bedroom", "Princess Bedroom", W, H)
wall = a.pal("#FDEAF2", "#F5E1F7")
floor1, floor2 = pals(a, "#EBCDA6", "#DDB88C")
skirting = a.pal("#FFFFFF")
glass = a.pal("#CDEBFF", "#EAF7FF")
frame = a.pal("#FFFFFF")
curtain = a.pal("#F7B6D2")
head = a.pal("#CDB6F2")
canopy, drape = pals(a, "#F59EC4", "#FBD0E3")
blanket = a.pal("#F6A6C8")
sheet = a.pal("#FFFFFF")
rug = a.pal("#BFE3F5")
shelf = a.pal("#C99A6B")
pot, plant = pals(a, "#F59A74", "#7CC45C")
book1, book2, book3 = pals(a, "#8FB8F0", "#FFD66B", "#9FDDB0")
jar = a.pal("#FFE0EC")
flags = a.pal("#F8B4C8", "#FFE29A", "#B8E0F6", "#C9F0C0")
cloudc = a.pal("#FFFFFF")

a.add(rect(0, 0, W, H), band=bline(wall, 2, 0, 0, 0, 55))
for x, y in [(34, 20), (35, 41), (45, 31), (56, 35), (64, 45), (48, 47), (63, 27)]:
    a.dec(heart(x, y, 2.2), "#F7CFE0")
a.add(rect(0, 55, W, 22), band=bline(floor1, 2, 0, 55, 0, 75))
for y in (60, 66, 72):
    a.dec(line([0, y, W, y], 0.35), "#CFA87C")
for y0, y1, xs in [(55.7, 60, (14, 52, 88)), (60, 66, (30, 70)), (66, 72, (8, 46, 84)), (72, 75, (24, 64))]:
    for x in xs:
        a.dec(line([x, y0, x, y1], 0.35), "#CFA87C")
a.add(rect(0, 53.5, W, 2.2), skirting)
# the window, top right, with a cloud outside
a.add(rect(74, 9, 20, 23), frame)
a.add(rect(75.5, 10.5, 17, 20), band=bline(glass, 2, 0, 10, 0, 30))
cloud(a, 82, 17, 0.45, cloudc)
a.dec(line([84, 10.5, 84, 30.5], 0.9), "#FFFFFF")
a.dec(line([75.5, 20.5, 92.5, 20.5], 0.9), "#FFFFFF")
a.add(polyp(smooth([(70, 6), (77, 6), (75, 18), (76, 30), (72, 36), (68, 35), (70, 20)], True, 4)), curtain)
a.add(polyp(smooth([(91, 6), (98, 6), (100, 20), (102, 35), (97, 36), (93, 30), (94, 18)], True, 4)), curtain)
a.add(rect(69, 5, 31, 2), shelf)
# the bed with its canopy, on the left
a.add(polyp([(1, 9), (29, 9), (27, 13), (3, 13)]), canopy)
for x in range(4, 28, 6):
    a.add(circ(x + 1, 13, 2.2), canopy)
a.add(polyp(smooth([(1, 12), (6, 13), (6, 30), (8, 52), (2, 53), (-1, 40)], True, 4)), drape)
a.add(polyp(smooth([(24, 13), (29, 12), (31, 40), (30, 52), (25, 52), (25, 30)], True, 4)), drape)
a.add(polyp(smooth([(4, 46), (4, 28), (9, 23), (15, 25), (21, 23), (26, 28), (26, 46)], True, 4)), head)
a.add(ell(11, 37, 5, 2.6), sheet)
a.add(ell(19, 37, 5, 2.6), sheet)
a.add(polyp(smooth([(2, 40), (30, 40), (33, 52), (31, 59), (1, 59), (0, 50)], True, 3)), blanket)
for x, y in [(8, 46), (16, 50), (24, 46), (12, 54), (26, 54)]:
    a.dec(heart(x, y, 2.4), "#FBD0E3")
a.add(rect(2, 58.5, 2, 4), shelf)
a.add(rect(28, 58.5, 2, 4), shelf)
# a shelf with a plant, books and a jar of hearts
a.add(rect(38, 21, 24, 1.8), shelf)
a.add(polyp([(40, 21), (45, 21), (44, 16.5), (41, 16.5)]), pot)
for x, y, r in [(42.5, 14, 2), (40.5, 15, 1.6), (44.5, 15, 1.6)]:
    a.add(circ(x, y, r), plant)
a.add(rect(48, 13, 2.4, 8), book1)
a.add(rect(50.4, 14.5, 2.4, 6.5), book2)
a.add(rect(52.8, 12.5, 2.4, 8.5), book3)
a.add(rect(56.5, 15, 4.5, 6), jar)
a.dec(heart(58.7, 18, 2), "#F59EC4")
# the rug
a.add(ell(56, 66.5, 22, 5.5), rug)
a.dec(ell(56, 66.5, 18.5, 3.8), "#D7EEF9")
# bunting across the top
sag = lambda x: 3 + 3.5 * math.sin(math.pi * (x - 31) / 38)
a.dec(line(flat([(x, sag(x)) for x in range(31, 70)]), 0.4), "#B98BB4")
for i, x in enumerate(range(34, 68, 5)):
    a.add(polyp([(x - 2.1, sag(x)), (x + 2.1, sag(x)), (x, sag(x) + 4)]), flags + i % 4)
scenes.append(a)


# ---------- Under the Sea ----------
a = Art("sea", "Under the Sea", W, H)
water = a.pal("#A6E6F5", "#72CDEB", "#46AEDB", "#2E8CC4")
sand1, sand2 = pals(a, "#F7E5B5", "#EBCB8B")
rock1, rock2 = pals(a, "#A3A9CC", "#8A91B8")
weed1, weed2 = pals(a, "#4FBF8A", "#3BA676")
coral1, coral2 = pals(a, "#FF8FA3", "#FFB36B")
shell1, shell2 = pals(a, "#FFD3DD", "#FFE9B8")
star1 = a.pal("#FF9B6B")

a.add(rect(0, 0, W, H), band=bline(water, 4, 0, 0, 0, 62))
a.add(hill([(-2, 62), (18, 59), (40, 61.5), (62, 59.5), (84, 61), (102, 58.5)]), band=bline(sand1, 2, 0, 59, 0, 75))
# rocks at both sides
a.add(blob([(-3, 60), (3, 51), (11, 50), (16, 56), (15, 63), (2, 64)]), rock2)
a.add(blob([(8, 60), (13, 55), (20, 56), (22, 62), (14, 65)]), rock1)
a.add(blob([(85, 60), (90, 52), (98, 50), (103, 56), (102, 64), (88, 64)]), rock2)
# seaweed waving up the sides
for x0, h, c in [(4, 30, weed1), (9, 22, weed2), (17, 16, weed1), (93, 28, weed1), (98, 20, weed2), (88, 14, weed2)]:
    pts = [(x0 + 1.8 * math.sin(k * 1.3), 62 - h * k / 5) for k in range(6)]
    a.add(curve(pts, 1.8), c)
# coral at the right
for pts in [[(80, 63), (79, 57), (76, 52), (75, 48)], [(79, 57), (82, 52), (84, 47)], [(77.5, 54), (78.5, 49)], [(82, 52), (85.5, 51)]]:
    a.add(curve(pts, 1.6), coral1)
for pts in [[(24, 64), (25, 58), (22, 54)], [(25, 58), (28, 54), (28, 50)], [(23.3, 56), (20.5, 55.5)]]:
    a.add(curve(pts, 1.4), coral2)
# shells and a starfish on the sand, near the edges
a.add(ell(34, 68, 2.4, 1.6), shell1)
a.add(ell(68, 70, 2.2, 1.5), shell2)
a.dec(line([32.5, 67, 34, 69.4, 35.5, 67], 0.3), "#E8A3B4")
a.add(rstar(46, 71.5, 2.8, 1.3, 15), star1)
# light from above, and bubbles
for x0, x1 in [(22, 30), (46, 52), (70, 77)]:
    a.dec(polyp([(x0, 0), (x0 + 4, 0), (x1 + 8, 52), (x1 + 1, 52)]), "#FFFFFF24")
for x, y, r in [(6, 20, 1.1), (8, 14, 0.8), (5, 9, 0.6), (95, 30, 1.0), (93, 24, 0.7), (96, 18, 0.55), (60, 8, 0.7)]:
    a.dec({"ring": [x, y, r, 0.35]}, "#FFFFFF")
scenes.append(a)


# ---------- Snowy Night ----------
a = Art("snow", "Snowy Night", W, H)
night = a.pal("#1C2756", "#33457F", "#5E72B0")
moon = a.pal("#FFF4C2")
farsnow = a.pal("#C9D6EE")
snow1, snow2 = pals(a, "#F6F9FF", "#DCE6F7")
pine, pine2 = pals(a, "#2F7D5B", "#3A9168")
trunk = a.pal("#7A5236")
cap = a.pal("#FFFFFF")
wallc, roof = pals(a, "#D9705A", "#FFFFFF")
lit = a.pal("#FFD66B")
door = a.pal("#7A4A2E")
chim = a.pal("#9C5B45")

a.add(rect(0, 0, W, H), band=bline(night, 3, 0, 0, 0, 50))
a.add(circ(78, 13, 6.5), moon)
a.dec(circ(76, 11.5, 1.2), "#F2E3A6")
a.dec(circ(80.5, 15.5, 0.9), "#F2E3A6")
rnd = random.Random(4)
for _ in range(26):
    x, y = rnd.uniform(2, 98), rnd.uniform(2, 36)
    if math.hypot(x - 78, y - 13) < 10 or (x > 74 and y > 18): continue
    r = rnd.uniform(0.5, 1.2)
    a.dec(sparkle(x, y, r * 1.6, r * 0.5) if r > 0.9 else circ(x, y, r * 0.45), "#FFF6CF")
a.add(hill([(-2, 47), (18, 42), (40, 46), (64, 41), (84, 45), (102, 42)]), farsnow)
a.add(hill([(-2, 55), (25, 51), (52, 54), (78, 50), (102, 53)]), band=bline(snow1, 2, 0, 52, 0, 75))


def pine_tree(a, x, base, h, c):
    a.add(rect(x - 0.9, base - 2, 1.8, 3), trunk)
    for k in range(3):
        y1 = base - 2 - k * h * 0.27
        wdt = h * (0.42 - k * 0.1)
        a.add(polyp([(x - wdt, y1), (x + wdt, y1), (x, y1 - h * 0.42)]), c)
    for k in range(3):
        y1 = base - 2 - k * h * 0.27
        wdt = h * (0.42 - k * 0.1)
        a.add(polyp([(x, y1 - h * 0.42), (x + wdt * 0.48, y1 - h * 0.21), (x + wdt * 0.15, y1 - h * 0.25), (x - wdt * 0.2, y1 - h * 0.2), (x - wdt * 0.5, y1 - h * 0.2)]), cap)


pine_tree(a, 7, 58, 24, pine)
pine_tree(a, 17, 55, 17, pine2)
pine_tree(a, 27, 52, 11, pine)
# the little house, on the right
a.add(rect(84.5, 30, 3.2, 8), chim)
a.add(rect(78, 41, 18, 14), wallc)
a.add(polyp([(75.5, 42.5), (87, 31), (98.5, 42.5)]), roof)
a.add(rect(80.5, 44.5, 4.5, 4.5), lit)
a.add(rect(89, 44.5, 4.5, 4.5), lit)
a.dec(line([82.75, 44.5, 82.75, 49], 0.45), "#B8892E")
a.dec(line([91.25, 44.5, 91.25, 49], 0.45), "#B8892E")
a.add(rect(85, 49, 3.6, 6), door)
for x, y, r in [(86, 27, 1.1), (87.5, 24, 1.5), (86.5, 20.5, 1.9)]:
    a.dec(circ(x, y, r), "#C9D2E8")
for x, y in [(40, 10), (55, 20), (33, 26), (63, 31), (48, 34)]:
    a.dec(circ(x, y, 0.6), "#FFFFFF")
scenes.append(a)


# ---------- Outer Space ----------
a = Art("space", "Outer Space", W, H)
deep = a.pal("#111737", "#24205C", "#382A74")
planet = a.pal("#F7B2CF", "#D886BD")
ringc = a.pal("#FFD48A")
small = a.pal("#86D9CF")
ground = a.pal("#CDD0DC", "#A9AEC2")
crater = a.pal("#979DB5")

a.add(rect(0, 0, W, H), band=bline(deep, 3, 0, 0, 0, 70))
# a far galaxy, top left: soft swirls with no outline
for k in range(3):
    a.dec(ell(18, 13, 11 - k * 3.2, 4.6 - k * 1.3, -18), ["#3E3283", "#5A45A3", "#8467C4"][k])
a.dec(circ(18, 13, 1.4), "#F3E6FF")
rnd = random.Random(9)
for _ in range(40):
    x, y = rnd.uniform(1, 99), rnd.uniform(1, 58)
    if math.hypot(x - 82, y - 18) < 20 or math.hypot(x - 18, y - 13) < 10: continue
    r = rnd.uniform(0.3, 1.1)
    a.dec(sparkle(x, y, r * 1.8, r * 0.55) if r > 0.85 else circ(x, y, r * 0.5), rnd.choice(["#FFFFFF", "#FFF2B8", "#CFE3FF"]))
# the big ringed planet, top right: the back of the ring, the planet, then the front of the ring
cx, cy, ang = 82, 18, -14
back = flat(turn([(82 + 23 * math.cos(math.radians(t)), 18 + 5.5 * math.sin(math.radians(t))) for t in range(180, 361, 10)], cx, cy, ang))
front = flat(turn([(82 + 23 * math.cos(math.radians(t)), 18 + 5.5 * math.sin(math.radians(t))) for t in range(0, 181, 10)], cx, cy, ang))
a.add(line(back, 2.2), ringc)
a.add(circ(cx, cy, 13), band=bradial(planet, 2, 77, 13, 2, 15))
a.dec(dict(ell(78, 12, 7, 2.2, -14), **{"in": circ(cx, cy, 13)}), "#FBC9DE")
a.dec(dict(ell(86, 23, 8, 1.6, -14), **{"in": circ(cx, cy, 13)}), "#C873AE")
a.add(line(front, 2.2), ringc)
# a little moon, left
a.add(circ(9, 36, 4.5), small)
a.dec(circ(8, 35, 1), "#6CC2B7")
# the moon's surface along the bottom, craters near the edges
a.add(hill([(-2, 63), (20, 59), (45, 62), (70, 58.5), (102, 61)]), band=bline(ground, 2, 0, 58, 0, 75))
for x, y, rx in [(8, 67, 4.5), (23, 72, 3), (79, 66, 3.6), (93, 71, 4.5), (60, 73, 2.4)]:
    a.add(ell(x, y, rx, rx * 0.35), crater)
scenes.append(a)


# ---------- Castle Garden ----------
a = Art("castle", "Castle Garden", W, H)
sky = a.pal("#B8E2FF", "#E6F5FF")
white = a.pal("#FFFFFF")
hills = a.pal("#BFE3A6")
stone, stone2 = pals(a, "#EEE4FA", "#DCCDF2")
cone = a.pal("#F4A8C7")
flag = a.pal("#FFD447")
gate = a.pal("#B9A0E0")
lawn = a.pal("#A3DB86", "#8CCF6E")
path1, path2 = pals(a, "#F6E7C8", "#E9D2A6")
hedge = a.pal("#5FAE4E")
basin, water = pals(a, "#D8DEEA", "#A6DDF6")
soil = a.pal("#B88560")
pink, yellow, red, lilac = pals(a, "#FF9FC0", "#FFD447", "#FF7A7A", "#C3A6F2")
leafc = a.pal("#4E9E3A")

a.add(rect(0, 0, W, H), band=bline(sky, 2, 0, 0, 0, 36))
cloud(a, 16, 10, 0.8, white)
cloud(a, 84, 8, 0.65, white)
a.add(hill([(-2, 37), (20, 33), (44, 35), (68, 32), (102, 35)]), hills)
# the castle, small and far away
a.add(rect(40, 22, 20, 15), stone)
for x in (40, 43.6, 47.2, 50.8, 54.4):
    a.add(rect(x, 20, 2.2, 2.2), stone)
a.add(rect(35.5, 17, 6, 20), stone2)
a.add(rect(58.5, 17, 6, 20), stone2)
a.add(rect(47.5, 12, 5, 14), stone2)
a.add(polyp([(34.8, 17.5), (38.5, 8), (42.2, 17.5)]), cone)
a.add(polyp([(57.8, 17.5), (61.5, 8), (65.2, 17.5)]), cone)
a.add(polyp([(46.8, 12.5), (50, 3.5), (53.2, 12.5)]), cone)
a.dec(line([50, 3.5, 50, 0.6], 0.35), "#7A6A9A")
a.add(polyp([(50, 0.6), (53.4, 1.4), (50, 2.3)]), flag)
a.add(polyp(smooth([(47, 37), (47, 31), (50, 28.5), (53, 31), (53, 37)], False, 4)), gate)
for x, y in [(38.5, 22), (61.5, 22), (50, 17), (44, 28), (56, 28)]:
    a.dec(polyp(smooth([(x - 0.8, y + 1.6), (x - 0.8, y - 0.4), (x, y - 1.1), (x + 0.8, y - 0.4), (x + 0.8, y + 1.6)], False, 3)), "#9C86C8")
# the lawn and the path up to the gate
a.add(hill([(-2, 40), (30, 38), (70, 38.5), (102, 39)]), band=bline(lawn, 2, 0, 38, 0, 75))
a.add(polyp([(48, 37.5), (52, 37.5), (64, 77), (36, 77)]), band=bline(path1, 2, 0, 38, 0, 75))
# hedges on both sides
for x0 in (8, 72):
    for k in range(4):
        a.add(circ(x0 + 4 + k * 5, 40.5, 3.2), hedge)
    a.add(rect(x0 + 1, 40.5, 20, 6), hedge)
# the fountain, at the right
a.add(ell(87, 59, 11, 3.6), basin)
a.add(rect(76, 55, 22, 4), basin)
a.add(ell(87, 55, 11, 3.6), water)
a.add(rect(85.6, 46, 2.8, 9), basin)
a.add(ell(87, 46, 4.5, 1.4), basin)
for pts in [[(87, 45), (84, 41), (81, 43.5), (80, 47)], [(87, 45), (90, 41), (93, 43.5), (94, 47)], [(87, 45), (87, 40)]]:
    a.dec(curve(pts, 0.6), "#7CC6EA")
for x, y in [(80, 49), (94, 49.5), (87, 39), (82.5, 52), (91.5, 52)]:
    a.dec(circ(x, y, 0.55), "#A6DDF6")
# flower beds at the front corners
for cx0, colors in [(10, (pink, yellow, red, lilac, pink)), (88, (yellow, lilac, pink, red, yellow))]:
    a.add(ell(cx0, 71, 12, 3.6), soil)
    for k, c in enumerate(colors):
        x = cx0 - 8 + k * 4
        y = 68.5 - (k % 2) * 1.5
        stem(a, x, y + 1.5, y + 3.8, leafc, 0.7)
        bloom(a, x, y, 1.3, c, yellow if c != yellow else red)
scenes.append(a)
