"""Art for Weather Wardrobe (games/weather-wardrobe.js): the clothes she puts on the Dress Up princess for the weather,
and the play dress the princess wears under them.

Everything is drawn in the dress-up princess's own units (her box is 100 x 140): head round (50, 35.5), shoulders at
y 53, hands at (30, 81) and (70, 81), legs down to the feet at y 131. The game draws her from Dress Up, leaves out her
gown, crown and extra, and draws these over her, each at its place among her layers (see LAYER in the game).

The build won't take Dress Up's colour slots in game art, so the play dress and bare feet use stand-in paints
(DRESS, DRESS2, DRESS3, SKIN, SKIN2): the game swaps them for her own colours.

Each piece of clothing is one Art, named by the item's id; its wardrobe picture is the same drawing, cropped.
"""
import math
from shapes import *

INK = "#2A3350"
WHITE = "#FFFFFF"
# stand-ins for her colours, swapped by the game
DRESS, DRESS2, DRESS3, SKIN, SKIN2 = "#FE0001", "#FE0002", "#FE0003", "#FE0004", "#FE0005"

ARM_L = [(42.5, 55), (37.8, 66), (31.2, 78.5)]
ARM_R = [(100 - x, y) for x, y in ARM_L]
HEAD = (50, 35.5)           # the middle of her head, once grown onto the neck
EYES = [(44.06, 37.66), (55.94, 37.66)]

art = []


def P(a, hexes):
    """Paint numbers for stand-in colours, added to the art once."""
    out = []
    for h in hexes:
        if h not in a.colors: a.colors.append(h)
        out.append(a.colors.index(h) + 1)
    return out


def new(id, name):
    a = Art(id, name, 100, 140)
    art.append(a)
    return a


def rrect(x, y, w, h, r, n=4):
    pts = arc(x + w - r, y + r, r, r, -90, 0, n) + arc(x + w - r, y + h - r, r, r, 0, 90, n)
    pts += arc(x + r, y + h - r, r, r, 90, 180, n) + arc(x + r, y + r, r, r, 180, 270, n)
    return polyp(pts)


def mirror(pts):
    return [(100 - x, y) for x, y in pts]


# ---------- her play dress: a short dress in her colours, and shoes ----------
a = new("dress", "Play dress")
d1, d2, d3 = P(a, [DRESS, DRESS2, DRESS3])
skirt = blob([(42, 67), (58, 67), (62, 80), (66.5, 96), (50, 99.5), (33.5, 96), (38, 80)])
a.add(skirt, d1)
a.add(polyp([(30, 92), (70, 92), (70, 102), (30, 102)]), d3, inside=skirt)
a.add(blob([(41.2, 53), (58.8, 53), (59.6, 60), (58.2, 69.5), (41.8, 69.5), (40.4, 60)]), d1)
for x, deg in ((40.2, -18), (59.8, 18)):
    a.add(ell(x, 56.6, 5.2, 4.4, deg), d3)
a.add(polyp([(41.6, 66), (58.4, 66), (58.3, 70.4), (41.7, 70.4)]), d2)
a.dec(circ(50, 68.2, 1.5), d3)
for k in range(6):
    a.dec(circ(36.5 + k * 5.4, 97 - 1.6 * math.sin(k / 5 * math.pi), 1.05), WHITE)
a.dec(line(flat(arc(50, 53, 6.5, 3, 10, 170, 10)), 0.7), d2)

a = new("shoes", "Shoes")
d1, d2, d3 = P(a, [DRESS, DRESS2, DRESS3])
for x in (45.2, 54.8):
    a.add(ell(x, 131.2, 4.1, 2.5), d2)
for x in (45.2, 54.8):
    a.dec(line([x - 2.6, 129.4, x + 2.6, 129.4], 0.8), d3)

# bare feet, under sandals
a = new("feet", "Feet")
sk, sk2 = P(a, [SKIN, SKIN2])
for x in (45.2, 54.8):
    a.add(ell(x, 130.6, 3.4, 2.4), sk)


# ---------- coats ----------
def coat_body(a, c, hem=97):
    body = blob([(41, 52.5), (59, 52.5), (61, 62), (61.5, 74), (65, hem - 4), (50, hem + 1), (35, hem - 4), (38.5, 74), (39, 62)])
    a.add(body, c)
    return body


def sleeves(a, c, w=(7.2, 6.8, 6.4)):
    for arm in (ARM_L, ARM_R):
        end = (arm[2][0] + (0.5 if arm is ARM_L else -0.5), arm[2][1] - 1.4)
        a.add(tube([arm[0], arm[1], end], list(w))[0], c)


a = new("raincoat", "Raincoat")
Y, Y2, Y3 = "#FFD447", "#E8B21A", "#FFE98A"
sleeves(a, Y)
body = coat_body(a, Y)
for x in (31.6, 68.4):
    a.add(ell(x, 77.6, 4.4, 2.2, -62 if x < 50 else 62), Y2)
a.add(polyp([(40.6, 52), (50, 60), (59.4, 52), (55.5, 50), (50, 54), (44.5, 50)]), Y2)
a.add(rrect(39.5, 78, 6.4, 6.2, 1.4), Y2)
a.add(rrect(54.1, 78, 6.4, 6.2, 1.4), Y2)
for y in (62, 70.5, 79, 87.5):
    a.add(rrect(48.6, y - 1.2, 2.8, 2.4, 1), "#3E6FB0")
a.dec(line([50, 58, 50, 97], 0.7), Y2)
for x, y in ((44, 63), (56, 63)):
    a.dec(line(flat(arc(x, y, 3, 2, 200, 340, 5)), 0.6), Y3)

a = new("warmCoat", "Warm coat")
B, B2, B3 = "#4BA6E6", "#2F86C6", "#9FD3F7"
sleeves(a, B, (8, 7.6, 7.2))
body = coat_body(a, B, 98)
for y in (61, 71, 81, 90):
    a.dec(dict(line(flat(arc(50, y - 6, 18, 6, 30, 150, 10)), 0.8), **{"in": body}), B2)
for arm in (ARM_L, ARM_R):
    (x0, y0), (x1, y1) = arm[0], arm[2]
    for t in (0.36, 0.68):
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        a.dec(line([x - 3.2, y + 0.8, x + 3.2, y - 0.8] if arm is ARM_L else [x - 3.2, y - 0.8, x + 3.2, y + 0.8], 0.7), B2)
for x in (31.4, 68.6):
    a.add(ell(x, 77.4, 4.8, 2.6, -62 if x < 50 else 62), WHITE)
for k in range(9):
    t = k / 8
    a.add(circ(39 + 22 * t, 52.6 + 2.2 * math.sin(t * math.pi), 2.5), WHITE)
for k in range(7):
    a.add(circ(36.2 + k * 4.6, 96.4 + 2.4 * math.sin(k / 6 * math.pi), 2.4), WHITE)
for y in (63, 73, 83):
    a.add(circ(50, y, 1.6), "#FFD447")


# ---------- scarf and mittens ----------
a = new("scarf", "Scarf")
R1, R2 = "#E5484D", "#B92F35"
wrap = tube([(40.6, 51.4), (50, 55.2), (59.4, 51.4)], [6.4, 6.8, 6.4])[0]
tail = tube([(55, 54), (56.6, 62), (57.2, 72)], [6, 6.2, 5.8])[0]
tail2 = tube([(53, 54.6), (52.4, 60), (52.4, 66)], [5.4, 5.6, 5.2])[0]
a.add(tail2, R1)
a.add(tail, R1)
a.add(wrap, R1)
for sh, ys in ((tail, (59, 64, 69)), (tail2, (59.5, 63.5))):
    for y in ys:
        a.dec(dict(rect(40, y - 1.1, 30, 2.2), **{"in": sh}), WHITE)
for x in (43, 47.5, 52, 56.5):
    a.dec(dict(rect(x - 1.1, 47, 2.2, 12), **{"in": wrap}), WHITE)
for x in (54.8, 57.2, 59.6):
    a.dec(line([x - 0.2, 74.4, x, 76.6], 0.8), R1)
for x in (50.6, 52.6, 54.4):
    a.dec(line([x, 68.4, x - 0.1, 70.4], 0.8), R1)

a = new("mittens", "Mittens")
for x, s in ((30, 1), (70, -1)):
    a.add(ell(x - 0.6 * s, 82.4, 4.2, 5), R1)
    a.add(ell(x + 3.4 * s, 80.6, 1.6, 2.6, -30 * s), R1)
for x, s in ((30, 1), (70, -1)):
    a.add(rrect(x - 4.4 - 0.6 * s + 0.2, 75.4, 8.4, 3.4, 1.4), WHITE)
    a.dec(line([x - 2.4 - 0.6 * s, 84.4, x + 1.6 - 0.6 * s, 84.4], 0.7), WHITE)
    a.dec(circ(x - 0.6 * s, 81.2, 0.9), WHITE)


# ---------- hats ----------
a = new("woollyHat", "Woolly hat")
dome = blob([(33.5, 27.4), (34.5, 18), (40.5, 10.4), (50, 7.6), (59.5, 10.4), (65.5, 18), (66.5, 27.4)])
a.add(dome, R1)
for y in (13.5, 19.5):
    a.dec(dict(rect(30, y - 1.3, 40, 2.6), **{"in": dome}), WHITE)
a.add(rrect(32, 23.2, 36, 7.6, 3.4), R2)
for x in range(35, 67, 3):
    a.dec(line([x, 24.6, x, 29.4], 0.6), "#E5484D")
a.add(circ(50, 6.2, 4.6), WHITE)
a.dec(line(flat(arc(50, 6.2, 2.6, 2.6, 200, 330, 6)), 0.6), "#D9DDE6")

a = new("sunHat", "Sun hat")
S1, S2 = "#F6D58E", "#E2B25A"
a.add(ell(50, 23.6, 27, 6.6), S1)
a.add(blob([(37.6, 23.4), (38.4, 15), (43, 10), (50, 8.6), (57, 10), (61.6, 15), (62.4, 23.4), (50, 25.4)]), S1)
a.add(polyp([(37.8, 18.6), (62.2, 18.6), (62.4, 23.2), (50, 25), (37.6, 23.2)]), "#FF7FA8")
for k in range(5):
    px, py = at(60.6, 20.6, 2.2, -90 + k * 72)
    a.add(circ(px, py, 2), WHITE)
a.add(circ(60.6, 20.6, 1.4), "#FFD447")
for k in range(7):
    a.dec(line(flat(arc(50, 23.6, 12 + k * 2.4, 3 + k * 0.5, 15, 165, 8)), 0.45), S2)
a.dec(line([66, 23, 76, 22.4], 0.5), S2)

a = new("sunglasses", "Sunglasses")
F = "#FF5C9A"
for (x, y) in EYES:
    a.add(heart(x, y + 1.4, 8.6), F)
a.add(bar(46.8, 37.2, 53.2, 37.2, 1.6), F)
a.add(bar(36.2, 36.6, 39.6, 37.2, 1.4), F)
a.add(bar(60.4, 37.2, 63.8, 36.6, 1.4), F)
for (x, y) in EYES:
    a.add(heart(x, y + 1.6, 6.4), INK)
for (x, y) in EYES:
    a.dec(ell(x - 1.6, y - 0.8, 1.2, 0.7, -30), WHITE)


# ---------- footwear: drawn over her legs and shoes ----------
def boots(a, c, c2, top=111):
    for x0, s in ((45.4, -1), (54.6, 1)):
        a.add(blob([(x0 - 4.4, top), (x0 + 4.4, top), (x0 + 4.6, 127), (x0 + 4.4 + 1.2 * s, 132.8), (x0, 134), (x0 - 4.4 + 1.2 * s, 132.8),
                    (x0 - 4.6, 127)], 4), c)
    for x0, s in ((45.4, -1), (54.6, 1)):
        a.add(rrect(x0 - 5.2 + 0.6 * s, 131.6, 10.4, 2.8, 1.2), c2)


a = new("wellies", "Wellies")
G1, G2, G3 = "#57C15A", "#3E9B43", "#9BE07F"
boots(a, G1, G2)
for x0 in (45.4, 54.6):
    a.add(rrect(x0 - 5, 109.6, 10, 3.6, 1.6), G3)
for x0, s in ((45.4, -1), (54.6, 1)):
    for dx in (-1.9, 1.9):
        a.add(circ(x0 + dx + 0.6 * s, 125.6, 1.6), G3)
for x0, s in ((45.4, -1), (54.6, 1)):
    for dx in (-1.9, 1.9):
        a.dec(circ(x0 + dx + 0.6 * s, 125.9, 0.75), INK)
    a.dec(line(flat(arc(x0 + 0.6 * s, 128.2, 1.8, 1, 20, 160, 6)), 0.5), INK)

a = new("snowBoots", "Snow boots")
N1, N2 = "#B9783F", "#6E4325"
boots(a, N1, N2, 114)
for x0 in (45.4, 54.6):
    for k in range(4):
        a.add(circ(x0 - 4 + k * 2.7, 113.4 + (k % 2) * 0.6, 2.4), WHITE)
for x0 in (45.4, 54.6):
    a.dec(line([x0 - 2.4, 120, x0 + 2.4, 121.6], 0.6), N2)
    a.dec(line([x0 + 2.4, 120, x0 - 2.4, 121.6], 0.6), N2)

a = new("sandals", "Sandals")
for x in (45.2, 54.8):
    a.add(ell(x, 132.4, 4.4, 1.8), "#E9B872")
sk, sk2 = P(a, [SKIN, SKIN2])
for x in (45.2, 54.8):
    a.add(ell(x, 130.4, 3.4, 2.3), sk)
for x in (45.2, 54.8):
    a.add(bar(x - 3.4, 129.6, x + 3.4, 129.6, 1.5), "#4BA6E6")
    a.add(bar(x - 2.6, 127.2, x + 2.6, 127.2, 1.3), "#4BA6E6")
for x in (45.2, 54.8):
    for k in range(5):
        px, py = at(x, 129.4, 1.1, -90 + k * 72)
        a.add(circ(px, py, 0.9), "#FF8FB1")
for x in (45.2, 54.8):
    a.dec(circ(x, 129.4, 0.5), "#FFD447")


# ---------- held: the umbrella (behind her, its hook in her hand) and the kite ----------
def canopy(a, flip=False):
    cx, rim, top, half = 58, 23, 1.5, 38
    reds = ["#EF3E5C", "#FF8FB1"]
    if not flip:
        whole = blob([(cx - half, rim), (cx - half * 0.86, rim - 9), (cx - half * 0.5, top + 3), (cx, top), (cx + half * 0.5, top + 3),
                      (cx + half * 0.86, rim - 9), (cx + half, rim)] +
                     [(cx + half - (k + 0.5) * half / 2, rim + (2.6 if k % 2 == 0 else 2.2)) for k in range(4)], 3)
        a.add(whole, reds[0])
        for k in (1, 3):
            x0, x1 = cx - half + k * half / 2, cx - half + (k + 1) * half / 2
            a.add(polyp([(cx, top), (x0, rim + 2), (x1, rim + 2)]), reds[1], inside=whole)
        a.add(circ(cx, top - 0.6, 2), "#6A7489")
        for x, y in ((cx - 24, rim - 7), (cx - 8, rim - 10), (cx + 12, rim - 9), (cx + 27, rim - 5), (cx - 15, rim - 1), (cx + 4, rim - 2)):
            a.dec(circ(x, y, 1.4), WHITE)
        for k in range(1, 4):
            x = cx - half + k * half / 2
            a.dec(line([cx, top + 1, x, rim + 1.4], 0.5), "#B92F48")
    else:
        # blown inside out: the cloth turned up into a cup, the ribs showing
        whole = blob([(cx - half * 0.9, rim - 22), (cx - half * 0.62, rim - 8), (cx - half * 0.3, rim - 1), (cx, rim + 1),
                      (cx + half * 0.3, rim - 1), (cx + half * 0.62, rim - 8), (cx + half * 0.9, rim - 22), (cx + half * 0.5, rim - 15),
                      (cx, rim - 13), (cx - half * 0.5, rim - 15)], 3)
        a.add(whole, reds[0])
        a.add(polyp([(cx, rim + 1), (cx - half * 0.5, rim - 16), (cx - half * 0.2, rim - 14)]), reds[1], inside=whole)
        a.add(polyp([(cx, rim + 1), (cx + half * 0.5, rim - 16), (cx + half * 0.2, rim - 14)]), reds[1], inside=whole)
        for k in (-0.9, -0.5, 0, 0.5, 0.9):
            a.dec(line([cx, rim + 0.6, cx + half * k, rim - 14 - 8 * abs(k)], 0.55), "#6A7489")


for flip in (False, True):
    a = new("umbrella-out" if flip else "umbrella", "Umbrella blown inside out" if flip else "Umbrella")
    a.add(bar(58, 3 if not flip else 22, 68.6, 84, 1.6), "#6A7489")
    canopy(a, flip)
    hook = tube([(68.6, 83), (69.6, 89.6), (73.4, 92), (76.2, 89.4)], [2.6, 2.6, 2.6, 2.4])[0]
    a.add(hook, "#C98B4E")

a = new("kite", "Kite")
kx, ky = 84, 47
pts = [(kx, ky - 14), (kx + 10, ky - 1), (kx, ky + 16), (kx - 10, ky - 1)]
cols = ["#EF3E5C", "#FFD447", "#4BA6E6", "#57C15A"]
mid = (kx, ky - 1)
a.add(line(flat(smooth([(kx, ky + 16), (kx - 3, ky + 22), (kx + 2, ky + 28), (kx - 1, ky + 34)], False)), 0.6), "#6A7489")
for i in range(4):
    a.add(polyp([mid, pts[i], pts[(i + 1) % 4]]), cols[i])
a.dec(line([kx, ky - 14, kx, ky + 16], 0.7), "#8C5B2C")
a.dec(line([kx - 10, ky - 1, kx + 10, ky - 1], 0.7), "#8C5B2C")
for (x, y), c in zip([(kx - 2.6, ky + 22.4), (kx + 1.4, ky + 28), (kx - 1, ky + 33.6)], ["#FF8FB1", "#8E5CE6", "#FF8A33"]):
    a.add(polyp([(x, y), (x - 2.8, y - 1.8), (x - 2.8, y + 1.8)]), c)
    a.add(polyp([(x, y), (x + 2.8, y - 1.8), (x + 2.8, y + 1.8)]), c)
a.add(line(flat(smooth([(70.6, 79.6), (75, 70), (80, 66), (kx, ky + 16)], False)), 0.5), "#6A7489")
a.dec(ell(kx - 4, ky - 5, 1.6, 1, -50), WHITE)

# the wardrobe's picture of the mittens: the pair side by side (on her they are a whole body apart)
a = new("icon-mittens", "Mittens, side by side")
for x, s in ((43, 1), (57, -1)):
    a.add(ell(x - 0.6 * s, 82.4, 4.2, 5), R1)
    a.add(ell(x + 3.4 * s, 80.6, 1.6, 2.6, -30 * s), R1)
for x, s in ((43, 1), (57, -1)):
    a.add(rrect(x - 4.4 - 0.6 * s + 0.2, 75.4, 8.4, 3.4, 1.4), WHITE)
    a.dec(line([x - 2.4 - 0.6 * s, 84.4, x + 1.6 - 0.6 * s, 84.4], 0.7), WHITE)
    a.dec(circ(x - 0.6 * s, 81.2, 0.9), WHITE)
