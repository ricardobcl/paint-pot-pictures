"""Art for Paint Pot Bakery (games/bakery.js): the customers (animals, a princess, a unicorn and a little dragon), each
plain and delighted, and the oven.

Customers fill a 100 x 100 box: a big head, a sweater, and two paws along the bottom that rest on the counter.
The game cuts them off just under the paws, at the counter's front edge.
"""
import math
from shapes import *
import dressup as du   # the Dress Up princess's hair and tiara, moved onto the princess customer's head

INK = "#2A2340"
WHITE = "#FFFFFF"
CHEEK = "#FF9FB8"
MOUTH = "#B23A5A"
TONGUE = "#FF8FA8"

art = []


def pals(a, *hexes):
    """Add the colors and return their paint numbers, one per color."""
    start = a.pal(*hexes)
    return tuple(range(start, start + len(hexes)))


def rrect(x, y, w, h, r, n=5):
    """A rectangle with rounded corners, as a polygon."""
    pts = arc(x + w - r, y + r, r, r, -90, 0, n) + arc(x + w - r, y + h - r, r, r, 0, 90, n)
    pts += arc(x + r, y + h - r, r, r, 90, 180, n) + arc(x + r, y + r, r, r, 180, 270, n)
    return polyp(pts)


def face(a, happy, eye_y=44, gap=9.5, nose=None, muzzle=None):
    """Eyes, cheeks, a nose and a mouth. Happy: eyes squeezed into arcs and an open smile."""
    if happy:
        for x in (50 - gap, 50 + gap):
            a.dec(line(flat(arc(x, eye_y + 1.6, 3.6, 3.4, 200, 340)), 2.2), INK)
    else:
        for x in (50 - gap, 50 + gap):
            a.dec(ell(x, eye_y, 3.3, 4.2), INK)
            a.dec(circ(x - 1.1, eye_y - 1.6, 1.35), WHITE)
    a.dec(ell(50 - gap - 6, eye_y + 8, 4.2, 2.7), CHEEK)
    a.dec(ell(50 + gap + 6, eye_y + 8, 4.2, 2.7), CHEEK)
    if nose:
        a.dec(ell(50, eye_y + 7.2, 2.8, 2), nose)
    my = eye_y + 11
    if happy:
        a.dec(polyp(arc(50, my - 1, 5.5, 5.5, 0, 180, 10)), MOUTH)
        a.dec(ell(50, my + 2.6, 2.8, 1.6), TONGUE)
    else:
        a.dec(line(flat(arc(47.6, my - 1.4, 2.4, 2, 10, 170)), 1.6), INK)
        a.dec(line(flat(arc(52.4, my - 1.4, 2.4, 2, 10, 170)), 1.6), INK)


def body(a, sweater, trim, fur, pad=None):
    """Shoulders in a sweater with a collar, and two paws resting on the counter."""
    a.add(blob([(18, 104), (20, 82), (32, 70), (50, 67), (68, 70), (80, 82), (82, 104)]), sweater)
    a.add(blob([(36, 70), (50, 76), (64, 70), (50, 66)]), trim)
    a.add(ell(33, 93, 10, 7.5), fur)
    a.add(ell(67, 93, 10, 7.5), fur)
    if pad:
        for x in (33, 67):
            a.dec(ell(x, 94.5, 4, 2.6), pad)


def customer(kind, happy):
    a = Art(kind + ("-happy" if happy else ""), kind.title() + (" (happy)" if happy else ""))
    if kind == "bunny":
        fur, inner, sweater, trim, bow = pals(a, "#FBF8F6", "#FFB3C6", "#8FC7FF", "#5BA8E8", "#FF7FA8")
        body(a, sweater, trim, fur, "#FFC7D6")
        a.add(ell(39, 18, 7, 17, -8), fur)
        a.add(ell(61, 18, 7, 17, 8), fur)
        a.add(ell(39, 20, 3.4, 11, -8), inner)
        a.add(ell(61, 20, 3.4, 11, 8), inner)
        a.add(circ(50, 46, 23), fur)
        a.add(poly(58, 24, 70, 18, 70, 31), bow)
        a.add(poly(58, 24, 47, 17, 48, 31), bow)
        a.add(circ(58.5, 24.5, 3.4), bow)
        face(a, happy, 45, 9.5, "#FF7FA3")
    elif kind == "bear":
        fur, muzzle, sweater, trim, ear = pals(a, "#B9783F", "#EBC48E", "#FFD447", "#F2B800", "#E8A877")
        body(a, sweater, trim, fur, "#8E5A2C")
        a.add(circ(30, 26, 9), fur)
        a.add(circ(70, 26, 9), fur)
        a.add(circ(30, 26, 4.6), ear)
        a.add(circ(70, 26, 4.6), ear)
        a.add(circ(50, 46, 23), fur)
        a.add(ell(50, 55, 9.5, 7), muzzle)
        face(a, happy, 43, 9.5, "#5A3520")
    elif kind == "cat":
        fur, light, inner, sweater, trim, stripe = pals(a, "#FFA552", "#FFE6C9", "#FF9FB8", "#C3A6F2", "#9C7BE0", "#E07B2E")
        body(a, sweater, trim, fur, "#FFD2B0")
        a.add(poly(28, 40, 30, 13, 46, 27), fur)
        a.add(poly(72, 40, 70, 13, 54, 27), fur)
        a.add(poly(32, 33, 32.5, 19, 42, 27), inner)
        a.add(poly(68, 33, 67.5, 19, 58, 27), inner)
        a.add(ell(50, 47, 24, 21), fur)
        a.add(ell(50, 55, 8.5, 5.5), light)
        for pts in ([50, 27, 50, 33], [44, 28, 45, 33], [56, 28, 55, 33]):
            a.dec(line(pts, 2), stripe)
        face(a, happy, 45, 9.5, "#FF7FA3")
        for y0, y1 in ((53, 51), (56, 57.5)):
            a.dec(line([37, y0, 25, y1], 1.3), INK)
            a.dec(line([63, y0, 75, y1], 1.3), INK)
    elif kind == "fox":
        fur, white, tip, sweater, trim = pals(a, "#FF8A3D", "#FFF6EC", "#4A3A3A", "#7FD1A8", "#4FB585")
        body(a, sweater, trim, fur, "#FFD9BF")
        a.add(poly(27, 38, 27, 10, 46, 26), fur)
        a.add(poly(73, 38, 73, 10, 54, 26), fur)
        a.add(poly(29.5, 21, 27.5, 11, 36, 17), tip)
        a.add(poly(70.5, 21, 72.5, 11, 64, 17), tip)
        a.add(blob([(26, 44), (34, 29), (50, 25), (66, 29), (74, 44), (68, 58), (50, 66), (32, 58)]), fur)
        a.add(blob([(30, 50), (40, 50), (50, 56), (60, 50), (70, 50), (64, 60), (50, 66), (36, 60)]), white)
        face(a, happy, 44, 9.5, "#3A2A2A")
    elif kind == "panda":
        white, black, sweater, trim = pals(a, "#FFFFFF", "#3A3A48", "#FF8FB1", "#F0679A")
        body(a, sweater, trim, black)
        a.add(circ(30, 27, 8.5), black)
        a.add(circ(70, 27, 8.5), black)
        a.add(circ(50, 46, 23), white)
        a.dec(ell(40.5, 44, 6, 7.5, 25), "#3A3A48")
        a.dec(ell(59.5, 44, 6, 7.5, -25), "#3A3A48")
        eye_y, gap = 44, 9.5
        if happy:
            for x in (50 - gap, 50 + gap):
                a.dec(line(flat(arc(x, eye_y + 1.6, 3.2, 3, 200, 340)), 2.2), WHITE)
        else:
            for x in (50 - gap, 50 + gap):
                a.dec(circ(x, eye_y, 2.8), WHITE)
                a.dec(circ(x + 0.4, eye_y + 0.3, 1.7), INK)
        a.dec(ell(50 - gap - 6, eye_y + 8, 4.2, 2.7), CHEEK)
        a.dec(ell(50 + gap + 6, eye_y + 8, 4.2, 2.7), CHEEK)
        a.dec(ell(50, eye_y + 7.2, 3, 2.1), "#3A3A48")
        my = eye_y + 11
        if happy:
            a.dec(polyp(arc(50, my - 1, 5.5, 5.5, 0, 180, 10)), MOUTH)
            a.dec(ell(50, my + 2.6, 2.8, 1.6), TONGUE)
        else:
            a.dec(line(flat(arc(47.6, my - 1.4, 2.4, 2, 10, 170)), 1.6), INK)
            a.dec(line(flat(arc(52.4, my - 1.4, 2.4, 2, 10, 170)), 1.6), INK)
    elif kind == "princess":
        princess(a, happy)
    elif kind == "unicorn":
        unicorn(a, happy)
    elif kind == "dragon":
        dragon(a, happy)
    art.append(a)


# ---------- the princess: Dress Up's curls and tiara, grown onto a customer's head ----------
# Dress Up draws her head round (50, 32), 14.6 across in radius once head() has grown it; a customer's head is a circle
# of radius 23 round (50, 46). So a Dress Up point (x, y) lands at (50 + (x - 50) * HEAD, 46 + (y - 32) * HEAD).
HEAD = du.HK * 23 / 14.58
SKIN, HAIR, HAIR2, GOWN, GOWN2, SLEEVE = "#B87A4B", "#3B2418", "#5E3A28", "#FF8FB8", "#F0679A", "#FFC9DE"
SLOTS = {"skin": SKIN, "hair": HAIR, "hair2": HAIR2, "dress": GOWN, "dress2": GOWN2, "dress3": SLEEVE}


def onto(s):
    """A Dress Up shape moved onto the customer's head."""
    X = lambda x: R(50 + (x - 50) * HEAD)
    Y = lambda y: R(46 + (y - 32) * HEAD)
    d = dict(s)
    if "r" in d:
        x, y, w, h = d["r"]
        d["r"] = [X(x), Y(y), R(w * HEAD), R(h * HEAD)]
    if "o" in d: d["o"] = [X(d["o"][0]), Y(d["o"][1]), R(d["o"][2] * HEAD)]
    if "e" in d: d["e"] = [X(d["e"][0]), Y(d["e"][1]), R(d["e"][2] * HEAD), R(d["e"][3] * HEAD)] + d["e"][4:]
    for key in ("p", "l"):
        if key in d: d[key] = [X(v) if i % 2 == 0 else Y(v) for i, v in enumerate(d[key])]
    if "w" in d: d["w"] = R(d["w"] * HEAD)
    if "in" in d: d["in"] = onto(d["in"])
    return d


def wear(a, part, deco=True):
    """A Dress Up part's shapes (and its details), its slots filled with the princess's own colours."""
    for s in part["shapes"]:
        a.add(onto(s), SLOTS.get(s["c"], s["c"]))
    if deco:
        for s in part["deco"]:
            a.dec(onto(s), SLOTS.get(s["c"], s["c"]))


def princess(a, happy):
    hair = du.curls()["layers"]
    wear(a, hair["hair-back"], deco=False)
    # her gown: a bodice with a sweetheart neckline, puffed sleeves, and her hands resting on the counter
    a.add(blob([(18, 104), (20, 82), (32, 70), (50, 67), (68, 70), (80, 82), (82, 104)]), GOWN)
    a.add(blob([(33, 74), (41, 69.6), (50, 68.6), (59, 69.6), (67, 74), (61, 78.5), (55.5, 76), (50, 80.5), (44.5, 76), (39, 78.5)], 4), SKIN)
    a.add(circ(23, 80, 9.5), SLEEVE)
    a.add(circ(77, 80, 9.5), SLEEVE)
    a.dec(line([37, 98, 50, 101, 63, 98], 1.4), GOWN2)
    a.add(rect(45, 62, 10, 10), SKIN)
    a.add(circ(50, 46, 23), SKIN)
    a.add(circ(33, 94, 7), SKIN)
    a.add(circ(67, 94, 7), SKIN)
    a.dec(circ(50, 74.6, 1.9), "#FFD447")
    wear(a, hair["hair-front"])
    face(a, happy, 48, 9.5, "#8A4E2E")
    if not happy:
        for sx in (-1, 1):
            x = 50 + 9.5 * sx
            a.dec(line([x + 2.6 * sx, 45, x + 4.4 * sx, 43.6], 1.1), INK)
            a.dec(line([x + 3.2 * sx, 46.8, x + 5.2 * sx, 46.2], 1.1), INK)
    wear(a, du.tiara()["layers"]["crown"])


# ---------- the unicorn: a white head with a golden horn, a pastel mane, and hooves on the counter ----------
def unicorn(a, happy):
    coat, pink, mane1, mane2, mane3, horn, sweater, trim = pals(a, "#FFFFFF", "#FFD3E2", "#FF9CC8", "#B79CF5", "#8FD3FF", "#FFD447", "#A8E6CF", "#6CCDA4")
    for x, y, rx, ry, deg, c in [(30, 52, 8, 13, 15, mane2), (28, 66, 7, 11, 25, mane1), (70, 50, 8, 13, -15, mane3), (72, 64, 7, 11, -25, mane2)]:
        a.add(ell(x, y, rx, ry, deg), c)
    body(a, sweater, trim, coat, "#E9D8FF")
    a.add(ell(32, 25, 6, 11, -25), coat)
    a.add(ell(68, 25, 6, 11, 25), coat)
    a.add(ell(32.5, 26, 3, 7, -25), pink)
    a.add(ell(67.5, 26, 3, 7, 25), pink)
    a.add(ell(50, 47, 22.5, 23.5), coat)
    a.add(ell(50, 58.5, 12.5, 8.5), pink)
    a.dec(ell(45.5, 58.5, 1.4, 1.9), "#D9739A")
    a.dec(ell(54.5, 58.5, 1.4, 1.9), "#D9739A")
    cone = polyp([(44.5, 26), (50, 2), (55.5, 26)])
    a.add(cone, horn)
    for t in (0.25, 0.45, 0.65):
        y = 26 - 24 * t
        a.dec(dict(line([44, y + 3, 56, y - 2], 1.1), **{"in": cone}), "#E0A800")
    for x, y, r, c in [(38, 27, 6.5, mane1), (44, 24.5, 5.5, mane2), (57, 24.5, 5.5, mane3), (63, 27.5, 6.5, mane1)]:
        a.add(circ(x, y, r), c)
    face(a, happy, 45, 9.5)


# ---------- the little dragon: green, with horns, spikes and little wings behind its shoulders ----------
def dragon(a, happy):
    green, belly, wing, spike, hornc, sweater, trim = pals(a, "#7CCB6B", "#FFEBA8", "#B8E986", "#FF9F45", "#FFF3D6", "#FF8A8A", "#EE6363")
    for sx in (-1, 1):
        a.add(blob([(50 + sx * 20, 74), (50 + sx * 34, 56), (50 + sx * 47, 52), (50 + sx * 43, 62), (50 + sx * 48, 68), (50 + sx * 38, 72)], 4), wing)
    body(a, sweater, trim, green, "#5FAE55")
    for sx in (-1, 1):
        a.add(polyp([(50 + sx * 10, 28), (50 + sx * 17, 12), (50 + sx * 19, 29)]), hornc)
    for x in (42, 50, 58):
        a.add(polyp([(x - 4.5, 26), (x, 17), (x + 4.5, 26)]), spike)
    a.add(circ(50, 46, 23), green)
    a.add(ell(50, 57, 12, 8), belly)
    a.dec(ell(46, 55.5, 1.2, 1.6), "#3E7A35")
    a.dec(ell(54, 55.5, 1.2, 1.6), "#3E7A35")
    for x in (33, 67):
        for dx in (-4, 0, 4):
            a.dec(polyp([(x + dx - 1.4, 87.5), (x + dx, 84.6), (x + dx + 1.4, 87.5)]), "#FFFFFF")
    face(a, happy, 43, 9.5)


for kind in ("bunny", "bear", "cat", "fox", "panda", "princess", "unicorn", "dragon"):
    customer(kind, False)
    customer(kind, True)

# ---------- The oven: 100 wide, 110 tall; its window is x 18-82, y 44-86 ----------
a = Art("oven", "Oven", 100, 110)
body_c, panel, dial, glass, shine, handle, foot = pals(a, "#9ED9C8", "#7CC4B0", "#FFFFFF", "#3E4466", "#6B7299", "#F4F7FB", "#5E6B85")
a.add(rect(14, 100, 12, 8), foot)
a.add(rect(74, 100, 12, 8), foot)
a.add(rrect(4, 6, 92, 96, 10), body_c)
a.add(rrect(10, 11, 80, 20, 6), panel)
for x in (26, 50, 74):
    a.add(circ(x, 21, 6.2), dial)
    a.dec(line([x, 21, x, 16.5], 1.8), INK)
a.add(rrect(18, 44, 64, 44, 7), glass)
a.add(poly(24, 82, 40, 50, 50, 50, 34, 82), shine)
a.add(rrect(28, 35.5, 44, 5, 2.5), handle)
a.dec(heart(50, 96, 6), "#FF8FB1")
art.append(a)
