"""Art for Paint Pot Bakery (games/bakery.js): the animal customers, each plain and delighted, and the oven.

Customers fill a 100 x 100 box: a big head, a sweater, and two paws along the bottom that rest on the counter.
The game cuts them off just under the paws, at the counter's front edge.
"""
import math
from shapes import *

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
    art.append(a)


for kind in ("bunny", "bear", "cat", "fox", "panda"):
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
