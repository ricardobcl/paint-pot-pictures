"""Art for Story Stage (games/story-stage.js): the picture sequences of its bonus puzzle, where she puts mixed-up
pictures back in story order. Each sequence has four frames, 100 x 75, ids seq-<name>-1 to seq-<name>-4, in order.
"""
import math
from shapes import *

INK = "#2A2340"
WHITE = "#FFFFFF"
CHEEK = "#FF9FB8"
W, H = 100, 75

art = []


def pals(a, *hexes):
    start = a.pal(*hexes)
    return tuple(range(start, start + len(hexes)))


def hill(top, bottom=H + 2, steps=8):
    pts = smooth(top, False, steps)
    return polyp(pts + [(pts[-1][0], bottom), (pts[0][0], bottom)])


def eyes(a, x1, x2, y, r=1.5):
    for x in (x1, x2):
        a.dec(circ(x, y, r), INK)
        a.dec(circ(x - r * 0.35, y - r * 0.4, r * 0.38), WHITE)


def smile(a, x, y, w=3.4, h=1.8, lw=0.9):
    a.dec(line(flat(arc(x, y, w / 2, h, 15, 165)), lw), INK)


def cloud(a, x, y, s, c):
    a.add(ell(x, y + 1.5 * s, 10 * s, 3.2 * s), c)
    a.add(circ(x - 5.5 * s, y + 0.6 * s, 3.6 * s), c)
    a.add(circ(x - 1 * s, y - 1.6 * s, 5 * s), c)
    a.add(circ(x + 4.8 * s, y - 0.4 * s, 4 * s), c)


# ---------- A flower grows: a seed, a sprout, a bud, a flower ----------
for i in range(1, 5):
    a = Art(f"seq-flower-{i}", f"Flower {i}", W, H)
    sky, sky2, sun, cl, soil, soil2, stem, leaf, petal, petal2, mid, seed = pals(
        a, "#BFE6FF", "#E6F6FF", "#FFD966", "#FFFFFF", "#9A6A44", "#7E5434", "#4E9E3A", "#6CC24A", "#FF8FB8", "#FF6FA0", "#FFD447", "#C98B4E")
    a.add(rect(0, 0, W, H), band=bline(sky, 2, 0, 0, 0, 50))
    a.add(circ(84, 13, 7), sun)
    cloud(a, 24, 14, 0.8, cl)
    a.add(hill([(-2, 58), (25, 54), (50, 56), (75, 53), (102, 57)]), soil)
    a.add(ell(50, 60, 22, 6), soil2)
    if i == 1:
        a.add(ell(50, 58, 4, 2.6), seed)
        for x, y in ((40, 66), (60, 68), (30, 70), (70, 64)):
            a.dec(circ(x, y, 0.8), "#6B4A30")
    if i >= 2:
        top = {2: 46, 3: 30, 4: 22}[i]
        a.add(line([50, 59, 50, top + 4], 2.2), stem)
        lw = {2: 5, 3: 7, 4: 8}[i]
        a.add(ell(50 - lw * 0.8, top + 10 + (i - 2) * 6, lw, lw * 0.45, -25), leaf)
        a.add(ell(50 + lw * 0.8, top + 14 + (i - 2) * 6, lw, lw * 0.45, 25), leaf)
    if i == 3:
        a.add(ell(50, 28, 5, 7), petal2)
        a.add(poly(45.5, 31, 50, 36, 54.5, 31, 50, 33), leaf)
    if i == 4:
        for k in range(6):
            a.add(circ(*at(50, 22, 7.5, -90 + 60 * k), 5.5), petal)
        a.add(circ(50, 22, 5.5), mid)
        eyes(a, 48, 52, 21.5, 0.9)
        smile(a, 50, 23.5, 2.6, 1.3, 0.7)
        a.dec(sparkle(66, 18, 3, 1), "#FFD447")
        a.dec(sparkle(34, 26, 2.4, 0.8), "#FFD447")
    art.append(a)

# ---------- A snowman: one ball, two, three, then his hat, scarf and nose ----------
for i in range(1, 5):
    a = Art(f"seq-snowman-{i}", f"Snowman {i}", W, H)
    sky, sky2, snow, snow2, ball, coal, carrot, hat, band_c, scarf, stick = pals(
        a, "#9ACBF0", "#D6ECFF", "#FFFFFF", "#E3EEF8", "#FFFFFF", "#2E3448", "#FF8A33", "#3A3F5C", "#EF3E5C", "#4BA6E6", "#8A5A36")
    a.add(rect(0, 0, W, H), band=bline(sky, 2, 0, 0, 0, 55))
    a.add(hill([(-2, 56), (30, 52), (60, 55), (102, 51)]), snow2)
    a.add(hill([(-2, 62), (40, 59), (70, 61), (102, 58)]), snow)
    for x, y in ((12, 10), (30, 22), (70, 8), (88, 24), (20, 40), (80, 42), (55, 14)):
        a.dec(circ(x, y, 1), WHITE)
    if i >= 1:
        a.add(circ(50, 54, 12), ball)
    if i >= 2:
        a.add(circ(50, 36, 9), ball)
    if i >= 3:
        a.add(circ(50, 22, 7), ball)
    if i == 4:
        a.add(line([42, 36, 31, 29], 1.4), stick)
        a.add(line([58, 36, 69, 29], 1.4), stick)
        a.add(rect(43, 26.5, 14, 3.5), scarf)
        a.add(rect(52, 28, 4, 9), scarf)
        a.add(rect(44, 7, 12, 9), hat)
        a.add(rect(40.5, 15, 19, 2.5), hat)
        a.add(rect(44, 12.5, 12, 2.2), band_c)
        a.add(poly(50, 22, 58, 23.5, 50, 24.5), carrot)
        eyes(a, 47.3, 52.7, 20, 1.1)
        smile(a, 50, 24.2, 3.4, 1.6, 0.7)
        for y in (34, 39, 44):
            a.dec(circ(50, y, 1.1), "#2E3448")
    art.append(a)

# ---------- A chick hatches: an egg, a crack, a peek, a chick ----------
for i in range(1, 5):
    a = Art(f"seq-chick-{i}", f"Chick {i}", W, H)
    sky, sky2, grass, grass2, nest, nest2, egg, chick, beak, wing = pals(
        a, "#FFE9C9", "#FFF7E8", "#A3DB86", "#8DD06C", "#C98B4E", "#A86E3A", "#FFFBF2", "#FFD447", "#FF8A33", "#F5C200")
    a.add(rect(0, 0, W, H), band=bline(sky, 2, 0, 0, 0, 50))
    a.add(hill([(-2, 58), (35, 55), (70, 57), (102, 54)]), band=bline(grass, 2, 0, 55, 0, 75))
    a.add(ell(50, 60, 24, 8), nest)
    for k in range(7):
        a.dec(line(flat(arc(50, 60, 20 - k * 0.6, 5, 200 + k * 20, 260 + k * 20, 6)), 0.6), "#7E5434")
    if i <= 2:
        a.add(ell(50, 46, 10, 13), egg)
        if i == 2:
            a.dec(line([41, 44, 45, 41, 48, 45, 52, 40, 55, 44, 59, 42], 0.9), INK)
            a.dec(sparkle(66, 34, 2.6, 0.9), "#FFB000")
    elif i == 3:
        a.add(circ(50, 42, 8), chick)
        a.add(polyp([(40, 48), (44, 44), (48, 48), (52, 43), (56, 48), (60, 45), (60, 52), (57, 58), (43, 58), (40, 52)]), egg)
        eyes(a, 47, 53, 41, 1.1)
        a.dec(poly(48.6, 44, 51.4, 44, 50, 46), "#FF8A33")
        a.add(polyp([(43, 34), (46, 30), (49, 34), (52, 30), (55, 34), (56, 37), (44, 37)]), egg)
    else:
        a.add(polyp([(26, 56), (28, 50), (31, 53), (34, 49), (37, 53), (38, 58), (27, 59)]), egg)
        a.add(polyp([(62, 57), (63, 51), (66, 54), (69, 50), (72, 54), (74, 58), (63, 60)]), egg)
        a.add(ell(50, 47, 10, 9), chick)
        a.add(circ(50, 35, 7.5), chick)
        a.add(ell(42, 47, 4, 6, 20), wing)
        a.add(ell(58, 47, 4, 6, -20), wing)
        a.add(poly(50, 35.5, 56, 37.5, 50, 39.5), beak)
        eyes(a, 47.2, 52.8, 33.5, 1.1)
        a.dec(ell(44.5, 37, 1.8, 1.1), CHEEK)
        a.dec(ell(55.5, 37, 1.8, 1.1), CHEEK)
        a.dec(line([47, 56, 46, 59], 0.9), "#FF8A33")
        a.dec(line([53, 56, 54, 59], 0.9), "#FF8A33")
        a.dec(heart(66, 24, 6), "#FF6FA0")
    art.append(a)

# ---------- An ice cream is eaten: three scoops, two, one, none ----------
for i in range(1, 5):
    a = Art(f"seq-icecream-{i}", f"Ice cream {i}", W, H)
    bg, bg2, cone, cone2, s1, s2, s3, sun = pals(a, "#FFE3EC", "#FFF4F8", "#F2B66B", "#D9954A", "#FF9CC2", "#FFF3D6", "#8E5B3B", "#FFD966")
    a.add(rect(0, 0, W, H), band=bline(bg, 2, 0, 0, 0, 75))
    a.add(circ(86, 12, 7), sun)
    a.add(poly(41, 44, 59, 44, 50, 70), cone)
    for k in range(3):
        a.dec(line([42 + k * 4, 44, 50 + k * 2, 62 - k * 3], 0.6), "#B8783A")
        a.dec(line([58 - k * 4, 44, 50 - k * 2, 62 - k * 3], 0.6), "#B8783A")
    scoops = [(s3, 39), (s2, 29), (s1, 19)]
    for k, (c, y) in enumerate(scoops[: 4 - i]):
        a.add(circ(50, y, 9.5 - k * 0.6), c)
        a.add(polyp([(41, y + 3), (44, y + 7), (47, y + 4.5), (50, y + 8), (53, y + 4.5), (56, y + 7), (59, y + 3)]), c)
    top_y = {1: 19, 2: 29, 3: 39, 4: 46}[i]
    if i < 4:
        eyes(a, 47, 53, top_y - 1, 1.1)
        smile(a, 50, top_y + 1.6, 3, 1.5, 0.7)
    else:
        a.dec(circ(36, 60, 1.2), "#FF9CC2")
        a.dec(circ(64, 64, 1), "#8E5B3B")
        a.dec(heart(50, 30, 8), "#FF6FA0")
    if i == 4:
        eyes(a, 47, 53, 50, 1.1)
        smile(a, 50, 53, 3.4, 1.7, 0.8)
    art.append(a)

# ---------- A day: morning, midday, sunset, night ----------
for i in range(1, 5):
    a = Art(f"seq-day-{i}", f"Day {i}", W, H)
    skies = {1: ("#FFB98A", "#FFE6B8"), 2: ("#8FD0FF", "#D3EEFF"), 3: ("#FF8A7A", "#FFC98A"), 4: ("#22305C", "#3C4F86")}
    s1, s2 = skies[i]
    sky = a.pal(s1, s2)
    far, near, house, roof, door, win, sunc, moon = pals(
        a, "#8CCB72" if i < 4 else "#3E6B52", "#6CB85A" if i < 4 else "#2F5A43", "#FFF3D6" if i < 4 else "#C9C2B0", "#EF6B5C" if i < 4 else "#A04A44",
        "#8A5A36", "#BFE6FF" if i < 4 else "#FFE27A", "#FFD447", "#FFF6C9")
    a.add(rect(0, 0, W, H), band=bline(sky, 2, 0, 0, 0, 55) if i != 4 else bline(sky, 2, 0, 0, 0, 60))
    if i == 1:
        a.add(circ(22, 50, 9), sunc)
        for k in range(5):
            a.dec(line(flat([at(22, 50, 12, -180 + 30 * (k + 1)), at(22, 50, 16, -180 + 30 * (k + 1))]), 1.2), "#FFB000")
    elif i == 2:
        a.add(circ(50, 14, 8), sunc)
        for k in range(8):
            a.dec(line(flat([at(50, 14, 11, 45 * k), at(50, 14, 14.5, 45 * k)]), 1.2), "#FFB000")
    elif i == 3:
        a.add(circ(80, 50, 9), "#FF8A33")
    else:
        a.add(circ(72, 16, 7), moon)
        for x, y, r in ((70, 14, 1.4), (74.5, 18.5, 1.1), (69.5, 19, 0.8)):
            a.dec(circ(x, y, r), "#EADFA0")
        for x, y in ((14, 10), (30, 20), (46, 8), (58, 26), (88, 30), (22, 34)):
            a.dec(sparkle(x, y, 2, 0.7), "#FFF6C9")
    a.add(hill([(-2, 52), (25, 46), (55, 50), (80, 45), (102, 49)]), far)
    a.add(hill([(-2, 60), (40, 57), (70, 59), (102, 56)]), near)
    a.add(rect(40, 44, 20, 16), house)
    a.add(poly(37, 45, 50, 34, 63, 45), roof)
    a.add(rect(47.5, 51, 5, 9), door)
    a.add(rect(42.5, 47, 4, 4), win)
    a.add(rect(53.5, 47, 4, 4), win)
    art.append(a)
