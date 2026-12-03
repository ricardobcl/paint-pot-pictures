"""Bears shelf: a bear face, a honey bear, a panda, polar bears, a teddy bears' picnic and a bear family in the forest."""
import math, random, sys
from shapes import *
from royal import INK, snowflake

pics = []
BROWN_INK = "#3B2A22"


def bear_face(p, cx, cy, s, c, ink=BROWN_INK, nose=1):
    """A round bear head centred on (cx, cy), about 34*s across without the ears. c maps head, ear, inner, muzzle,
    and optionally nose, cheek and patch (panda eye patches) to paint numbers; ink is the color of the mouth, and
    nose scales the nose."""
    X = lambda a: cx + a * s
    Y = lambda b: cy + b * s
    w = round(0.32 * s + 0.15, 2)
    for sx in (-1, 1):
        p.add(circ(X(13.5 * sx), Y(-13.5), 6.5 * s), c["ear"])
        p.add(circ(X(13.5 * sx), Y(-13.5), 3.8 * s), c["inner"])
    p.add(circ(cx, cy, 17 * s), c["head"])
    if "patch" in c:
        for sx in (-1, 1):
            p.add(ell(X(6.5 * sx), Y(-2), 4.6 * s, 6 * s, -32 * sx), c["patch"])
    p.add(ell(cx, Y(6), 8 * s, 6.2 * s), c["muzzle"])
    if "cheek" in c:
        for sx in (-1, 1):
            p.add(ell(X(11 * sx), Y(5), 2.9 * s, 2 * s), c["cheek"])
    n = s * nose
    if "nose" in c:
        p.add(ell(cx, Y(3.4), 3.4 * n, 2.4 * n), c["nose"])
    else:
        p.dec(ell(cx, Y(3.4), 3.2 * n, 2.2 * n), ink)
    p.dec(ell(cx - n, Y(3.4) - 0.7 * n, 1 * n, 0.6 * n), "#FFFFFF")
    p.dec(line([cx, Y(5.6), cx, Y(7.6)], w), ink)
    for sx in (-1, 1):
        p.dec(line(flat(arc(X(1.8 * sx), Y(7.6), 1.8 * s, 1.4 * s, 0, 180, 6)), w), ink)
        if "patch" in c:
            p.dec(circ(X(6.5 * sx), Y(-2.5), 1.9 * s), "#FFFFFF")
        p.dec(circ(X(6.5 * sx), Y(-2.5), 1.5 * s if "patch" in c else 1.9 * s), INK)
        p.dec(circ(X(6.5 * sx - 0.6 * s), Y(-3.2), 0.6 * s), "#FFFFFF")


def sitting_bear(p, cx, cy, s, c, ink=BROWN_INK, arms="down", face=True, nose=1):
    """A bear sitting and facing us, its feet pointing at us; (cx, cy) is the middle of its tummy, and it stands
    about 77*s tall from ear tips to heels. c maps body, head, ear, inner, muzzle, arm, leg and pad (and optionally
    belly, nose, cheek, patch) to paint numbers. arms="down" rests the paws on the knees, "none" leaves them out
    (draw your own, for a bear holding something)."""
    X = lambda a: cx + a * s
    Y = lambda b: cy + b * s
    if arms == "down":
        for sx in (-1, 1):
            p.add(ell(X(17 * sx), Y(1), 6.5 * s, 11.5 * s, 25 * sx), c["arm"])
    p.add(ell(cx, cy, 21 * s, 20 * s), c["body"])
    if "belly" in c:
        p.add(ell(cx, Y(3), 12.5 * s, 13 * s), c["belly"])
    for sx in (-1, 1):
        p.add(ell(X(15.5 * sx), Y(15), 9.5 * s, 9 * s), c["leg"])
        p.add(ell(X(16 * sx), Y(16.5), 5.6 * s, 5.8 * s), c["pad"])
    if arms == "down":
        for sx in (-1, 1):
            p.add(ell(X(15 * sx), Y(7.5), 5 * s, 4.5 * s), c["arm"])
    if face:
        bear_face(p, cx, Y(-33), s, c, ink, nose)


def walking_bear(p, x, y, s, c, d=1, head=0, ink=BROWN_INK, hump=0):
    """A bear on all fours seen from the side, facing right (d=1) or left (d=-1); (x, y) is the middle of its body,
    and it is about 56*s long and 33*s tall. c maps fur, shade (the far legs and the ear) and optionally muzzle to
    paint numbers, and line to the color of the lines that show its legs. head moves the head down (or up, if negative) by that much
    times s; hump gives it a brown bear's shoulder hump."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    w = round(0.3 * s + 0.12, 2)
    for a in (6.5, -16):
        p.add(ell(X(a), Y(9.5), 4.6 * s, 8.5 * s), c["shade"])
        p.add(ell(X(a + 1.5), Y(17.2), 5.2 * s, 2.8 * s), c["shade"])
    p.add(ell(x, y, 19 * s, 11.5 * s), c["fur"])
    p.add(circ(X(-12), Y(-1), 10.5 * s), c["fur"])
    p.add(ell(X(10), Y(-1.5 - hump * 0.5), 11 * s, (11 + hump) * s), c["fur"])
    hx, hy = 24, -6 + head
    p.add(ell(X((12 + hx) / 2), Y((-3 + hy) / 2), 9 * s, 7 * s, d * math.degrees(math.atan2(hy + 3, hx - 12)) * 0.6), c["fur"])
    p.add(circ(X(hx - 3), Y(hy - 6), 2.9 * s), c["shade"])
    p.add(ell(X(hx), Y(hy), 8 * s, 6.8 * s, 10 * d), c["fur"])
    p.add(ell(X(hx + 6.5), Y(hy + 2.5), 5.2 * s, 3.7 * s, 12 * d), c.get("muzzle", c["fur"]))
    p.add(ell(X(13), Y(10), 5 * s, 8.6 * s), c["fur"])
    p.add(ell(X(15), Y(17.5), 5.8 * s, 2.9 * s), c["fur"])
    p.add(ell(X(-12), Y(5), 8.5 * s, 9 * s, -15 * d), c["fur"])
    p.add(ell(X(-10.5), Y(12), 5 * s, 6.5 * s), c["fur"])
    p.add(ell(X(-9), Y(17.5), 5.8 * s, 2.9 * s), c["fur"])
    p.add(circ(X(-21.5), Y(-5), 2.4 * s), c["fur"])
    lc = c.get("line", "#D2BC93")
    p.dec(curve([(X(8.6), Y(3)), (X(8), Y(9)), (X(8.6), Y(15.5))], w), lc)
    p.dec(curve([(X(-4.2), Y(-1)), (X(-4.6), Y(5)), (X(-6.2), Y(11)), (X(-6), Y(16))], w), lc)
    p.dec(curve([(X(hx + 6), Y(hy - 1.6)), (X(hx + 3), Y(hy - 3.4)), (X(hx - 1), Y(hy - 4.2))], w), lc)
    p.dec(ell(X(hx + 11), Y(hy + 1.5), 1.6 * s, 1.3 * s), ink)
    p.dec(circ(X(hx + 1.5), Y(hy - 2), 1.1 * s), ink)
    p.dec(circ(X(hx + 1.5) - 0.35 * s * d, Y(hy - 2.4), 0.4 * s), "#FFFFFF")
    p.dec(line(flat([(X(hx + 10.5), Y(hy + 3.6)), (X(hx + 8), Y(hy + 4.6)), (X(hx + 6), Y(hy + 4.2))]), w), ink)


# ---------- Bear Face ----------
p = Pic("bear-face", "Bear Face", 1, 20, 240)
sky = p.pal("#D4F0FF")
fur = p.pal("#B9773F")
muzzle = p.pal("#F2CFA0")
pink = p.pal("#FF9EBB")
nose = p.pal("#5A3A28")
yel = p.pal("#FFD84D")
p.add(rect(0, 0, 100, 100), sky)
for x, y, R1, r1 in [(10, 10, 7, 3), (90, 12, 6.5, 2.8), (9, 86, 6, 2.6), (91, 86, 7, 3)]:
    p.add(rstar(x, y, R1, r1), yel)
s = 2.05
for sx in (-1, 1):
    p.add(circ(50 + sx * 27, 25, 13.5), fur)
    p.add(circ(50 + sx * 27, 25, 7.8), pink)
p.add(ell(50, 55, 36, 33), fur)
p.add(ell(50, 69, 17, 13), muzzle)
for sx in (-1, 1):
    p.add(ell(50 + sx * 24, 66, 5.5, 4), pink)
p.add(ell(50, 61, 7.5, 5.2), nose)
p.dec(ell(47.5, 59.6, 2.2, 1.2), "#FFFFFF")
p.dec(line([50, 66, 50, 70.5], 0.9), BROWN_INK)
for sx in (-1, 1):
    p.dec(line(flat(arc(50 + sx * 4, 70.5, 4, 3, 0, 180, 8)), 0.9), BROWN_INK)
    p.dec(circ(50 + sx * 14, 49, 4), INK)
    p.dec(circ(50 + sx * 14 - 1.3, 47.6, 1.4), "#FFFFFF")
    p.dec(line(flat(arc(50 + sx * 14, 41, 5, 2.5, 200, 340, 6)), 0.9), BROWN_INK)
pics.append(p)


# ---------- Honey Bear ----------
p = Pic("honey-bear", "Honey Bear", 2, 18, 240)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
grass = p.pal("#A8E07E")
fur = p.pal("#B9773F")
light = p.pal("#F2CFA0")
pot = p.pal("#E58A3A")
honey = p.pal("#FFD23F")
dark = p.pal("#5A3A28")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r in [(9, 12, 5), (16, 8, 6.5), (23, 12, 5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 80), (30, 76), (70, 78), (104, 75), (104, 104), (-4, 104)]), grass)
cx, cy, s = 50, 67, 1.12
X = lambda a: cx + a * s
Y = lambda b: cy + b * s
c = dict(body=fur, head=fur, ear=fur, inner=light, muzzle=light, arm=fur, leg=fur, pad=light, nose=dark)
sitting_bear(p, cx, cy, s, c, arms="none", face=False)
# the pot in front of the tummy, then the arms around it
p.add(blob([(X(-13), Y(-3)), (X(13), Y(-3)), (X(16.5), Y(7)), (X(14), Y(16)), (cx, Y(19)), (X(-14), Y(16)), (X(-16.5), Y(7))]), pot)
p.add(blob([(X(-12), Y(-3)), (X(12), Y(-3)), (X(11.5), Y(3)), (X(8.5), Y(4)), (X(7.5), Y(9)), (X(4), Y(9)), (X(3.5), Y(4)),
            (X(-4), Y(4)), (X(-5.5), Y(10.5)), (X(-9), Y(10.5)), (X(-9.5), Y(4)), (X(-12), Y(3))], 4), honey)
p.add(ell(cx, Y(-3.5), 15 * s, 4.6 * s), light)
p.add(ell(cx, Y(-8), 9 * s, 3.6 * s), honey)
for sx in (-1, 1):
    p.add(ell(X(17.5 * sx), Y(3), 6 * s, 11 * s, -38 * sx), fur)
    p.add(ell(X(12.5 * sx), Y(9.5), 5 * s, 4.6 * s), fur)
bear_face(p, cx, Y(-33), s, c, nose=1.5)
p.dec(ell(X(-10.5), Y(9), 1.6, 3.6, 15), "#FFFFFF")
# bees
for bx, by, d in [(82, 22, -1), (86, 48, 1)]:
    for k in (-1, 1):
        p.add(ell(bx + k * 2.2, by - 5.6, 3.4, 5, k * 25), white)
    body = ell(bx, by, 7, 5)
    p.add(body, honey)
    for k in (-2, 2):
        p.dec(dict(line([bx + k, by - 6, bx + k, by + 6], 1.6), **{"in": body}), BROWN_INK)
    p.dec(circ(bx - 4.2 * d, by - 0.8, 0.9), INK)
p.dec(line(flat(smooth([(78, 27), (71, 33), (74, 39), (80, 38), (79, 43), (82, 46)], False)), 0.4), "#7A8AA0")
pics.append(p)


# ---------- Panda and Bamboo ----------
p = Pic("panda", "Panda and Bamboo", 3, 11, 480)
sky = p.pal("#D8F1FF", "#EAF8FF")
grass = p.pal("#A8E07E")
bam = p.pal("#9BD86F")
bam2 = p.pal("#6DBB52")
leaf = p.pal("#3F9A4E")
white = p.pal("#FFFFFF")
black = p.pal("#3A3A46")
pink = p.pal("#FF9EBB")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 0, 0, 78))
for x, w, top, c in [(5, 5, -2, bam2), (15.5, 4.5, 8, bam), (26, 4, 20, bam2), (85, 4.5, 4, bam2), (95, 5, -2, bam)]:
    p.add(rect(x - w / 2, top, w, 82 - top), c)
    for y in range(int(top) + 12, 78, 13):
        p.dec(line([x - w / 2, y, x + w / 2, y], 0.6), "#3F8A3A")
        d = 1 if (x + y) % 2 else -1
        for k, a in enumerate((-40, -15)):
            lx, ly = at(x + d * w / 2, y, 5.6, a if d > 0 else 180 - a)
            p.add(ell(lx, ly, 5.8, 1.9, a if d > 0 else -a), leaf)
p.add(blob([(-4, 76), (30, 73), (70, 75), (104, 72), (104, 104), (-4, 104)]), grass)
cx, cy, s = 50, 63, 0.92
X = lambda a: cx + a * s
Y = lambda b: cy + b * s
c = dict(body=white, head=white, ear=black, inner=black, muzzle=white, arm=black, leg=black, pad=pink, nose=black, cheek=pink, patch=black)
# the bamboo stalk it holds up, standing beside it
p.add(rect(X(24.5), Y(-52), 5 * s, 72 * s), bam)
for y in (-38, -22, -6, 10):
    p.dec(line([X(24.5), Y(y), X(24.5) + 5 * s, Y(y)], 0.6), "#3F8A3A")
for a, r in [(-120, 7), (-75, 7.5), (-30, 7)]:
    lx, ly = at(X(27), Y(-52), r, a)
    p.add(ell(lx, ly, r, 2.4, a), leaf)
sitting_bear(p, cx, cy, s, c, arms="none", face=False)
p.add(ell(X(-17), Y(1), 6.5 * s, 11.5 * s, -25), black)
p.add(ell(X(-15), Y(7.5), 5 * s, 4.5 * s), black)
p.add(ell(X(21.5), Y(-13), 6.5 * s, 11 * s, -35), black)
p.add(circ(X(26.5), Y(-20), 5.4 * s), black)
bear_face(p, cx, Y(-33), s, c, ink=INK, nose=1.3)
# a bamboo leaf it is munching
p.add(ell(X(-6.5), Y(-22.5), 6 * s, 2.2 * s, -28), leaf)
for x, y, c2 in [(14, 90, pink), (88, 92, white), (30, 95, white), (72, 88, pink)]:
    for k in range(5):
        p.add(circ(*at(x, y, 2.2, -90 + k * 72), 1.7), c2)
    p.add(circ(x, y, 1.3), black if c2 == pink else pink)
pics.append(p)


# ---------- Polar Bears ----------
p = Pic("polar-bears", "Polar Bears", 4, 9, 480)
sky = p.pal("#BFE3FF", "#D9EEFF", "#FFE3F0")
aur = p.pal("#B8F0D8", "#D9C8FF")
sun = p.pal("#FFE9A8")
white = p.pal("#FFFFFF")
ice = p.pal("#D6F1FF", "#A9DDF5", "#7FB9DE")
sea = p.pal("#4FA8D8", "#6CC0E8", "#93D5F2")
fur = p.pal("#FFF4DE", "#EAD6B4")
fish = p.pal("#FF9A62")
p.add(rect(0, 0, 100, 54), band=bline(sky, 3, 0, 4, 0, 52))
for k, (y0, c) in enumerate([(14, aur), (24, aur + 1)]):
    top = [(x, y0 + 4 * math.sin(x / 13 + k * 2)) for x in range(-5, 110, 10)]
    p.add(polyp(top + [(x, y + 5.5) for x, y in top[::-1]]), c)
p.add(circ(76, 50, 10), sun)
for x, y, r in [(16, 8, 4), (22, 6, 5), (28, 8.5, 4)]:
    p.add(circ(x, y, r), white)
# icebergs on the horizon
p.add(polyp([(2, 53), (8, 38), (14, 33), (19, 36), (24, 30), (31, 40), (38, 53)]), white)
p.add(polyp([(19, 36), (24, 30), (31, 40), (38, 53), (26, 53), (25, 42)]), ice)
p.add(polyp([(24, 30), (31, 40), (38, 53), (32, 53)]), ice + 2)
p.add(polyp([(54, 53), (59, 44), (63, 42), (68, 47), (72, 53)]), white)
p.add(polyp([(63, 42), (68, 47), (72, 53), (64, 53), (64, 47)]), ice)
p.add(polyp([(88, 53), (92, 46), (97, 44), (104, 50), (104, 53)]), ice)
p.add(rect(0, 52, 100, 48), band=bline(sea, 3, 0, 67, 0, 53, 0.04))
for x, y in [(8, 58), (30, 61), (50, 57), (80, 59), (92, 64)]:
    p.dec(curve([(x - 3, y), (x, y - 0.8), (x + 3, y)], 0.45), "#FFFFFF")
# the ice floe
floe = [(-4, 70), (10, 66), (26, 67.5), (40, 65), (56, 66.5), (72, 64.5), (88, 67), (104, 66), (104, 104), (-4, 104)]
p.add(blob(floe), white)
p.add(blob([(-4, 88), (20, 90), (40, 87), (60, 92), (80, 89), (104, 92), (104, 104), (-4, 104)]), ice)
for x, y in [(14, 74), (60, 96), (90, 84)]:
    p.add(ell(x, y, 6, 1.8), ice)
c = dict(fur=fur, shade=fur + 1)
p.add(ell(34, 90.5, 26, 3.6), ice + 1)
p.add(ell(85, 93.5, 14, 2.6), ice + 1)
walking_bear(p, 33, 72, 1.0, c, 1, head=7)
walking_bear(p, 86.5, 83, 0.56, c, -1, head=-6)
p.add(polyp([(35, 95.5), (31, 92.5), (31, 98.5)]), fish)
p.add(ell(41, 95.5, 7, 3.2), fish)
p.dec(circ(45, 94.8, 0.7), INK)
p.dec(curve([(40, 93), (39.3, 95.5), (40, 98)], 0.4), "#C9603B")
for x, y, r in [(8, 20, 1.4), (40, 9, 1.2), (55, 22, 1.5), (90, 12, 1.3), (64, 6, 1.1), (34, 30, 1.2), (95, 32, 1.4)]:
    p.dec(snowflake(x, y, r), "#FFFFFF")
pics.append(p)


# ---------- Teddy Bears' Picnic ----------
p = Pic("bear-picnic", "Teddy Bears' Picnic", 5, 8, 600)
sky = p.pal("#BEE6FF", "#D3EEFF", "#E8F7FF")
sun = p.pal("#FFD84D")
white = p.pal("#FFFFFF")
hill = p.pal("#C2E9A2", "#A6DC84")
leaf = p.pal("#7CCB6E", "#5DBB63", "#45A356")
trunk = p.pal("#9A6B4A")
grass = p.pal("#A8E07E", "#92D46C")
red = p.pal("#FF6B6B")
pink = p.pal("#FF8FB8")
mint = p.pal("#8FE3C7")
lilac = p.pal("#C9A7F5")
coral = p.pal("#FFA45C")
blue = p.pal("#7EC8F0")
brown = p.pal("#B9773F", "#F2CFA0")
honey = p.pal("#E8A94C", "#FBE3B5")
rose = p.pal("#F5A3C0", "#FFDDE8")
grey = p.pal("#A3B3E0", "#DFE7FF")
sponge = p.pal("#FFE0A8")
basket = p.pal("#D9A45C", "#B7813E")
p.add(rect(0, 0, 100, 60), band=bline(sky, 3, 0, 0, 0, 50))
p.add(circ(50, 11, 7.5), sun)
for k in range(10):
    a = k * 36 + 18
    p.add(polyp([at(50, 11, 9, a - 9), at(50, 11, 14, a), at(50, 11, 9, a + 9)]), sun)
for x, y in [(26, 10), (76, 13)]:
    for dx, dy, r in [(-5, 1, 3.6), (0, -1, 4.6), (5, 1, 3.6)]:
        p.add(circ(x + dx, y + dy, r), white)
p.add(blob([(-4, 50), (15, 41), (35, 45), (55, 39), (75, 44), (104, 38), (104, 60), (-4, 60)]), hill)
p.add(blob([(-4, 56), (25, 48), (50, 52), (80, 47), (104, 52), (104, 64), (-4, 64)]), hill + 1)
for tx in (9, 91):
    p.add(polyp([(tx - 2.6, 58), (tx - 1.8, 32), (tx + 1.8, 32), (tx + 2.6, 58)]), trunk)
    for k, (dx, dy, r) in enumerate([(-7, 29, 7.5), (7, 29, 7.5), (0, 23, 8.5), (-6, 17, 7), (6, 17, 7), (0, 11, 6.5)]):
        p.add(circ(tx + dx, dy, r), leaf + k % 3)
    for dx, dy in [(-6, 26), (5, 20), (-2, 14), (7, 30)]:
        p.add(circ(tx + dx, dy, 1.8), red)
p.add(blob([(-4, 62), (30, 58), (70, 60), (104, 57), (104, 104), (-4, 104)]), band=bline(grass, 2, 0, 60, 0, 100, 0.05))
# bunting from tree to tree
string = [(9 + 82 * t, 24 + 9 * math.sin(math.pi * t)) for t in [k / 20 for k in range(21)]]
p.dec(line(flat(string), 0.5), "#6B7390")
flags = [pink, sun, mint, lilac, coral, blue]
for k in range(1, 20, 2):
    (x0, y0), (x1, y1) = string[k - 1], string[k + 1]
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    p.add(polyp([(x0 + 0.6, y0), (x1 - 0.6, y1), (mx, my + 7.5)]), flags[(k // 2) % len(flags)])
# the blanket, red and white checks drawn in perspective
TL, TR, BL, BR = (18, 63), (82, 63), (2, 97), (98, 97)
def bpt(u, v):
    v = v ** 1.15
    return (TL[0] + (TR[0] - TL[0]) * u + ((BL[0] + (BR[0] - BL[0]) * u) - (TL[0] + (TR[0] - TL[0]) * u)) * v, TL[1] + (BL[1] - TL[1]) * v)
p.add(polyp([TL, TR, BR, BL]), white)
NU, NV = 8, 5
for i in range(NU):
    for j in range(NV):
        if (i + j) % 2 == 0:
            p.add(polyp([bpt(i / NU, j / NV), bpt((i + 1) / NU, j / NV), bpt((i + 1) / NU, (j + 1) / NV), bpt(i / NU, (j + 1) / NV)]), red)
# the teddies around it, with bows under their chins
def bow(x, y, s, c, knot):
    for sx in (-1, 1):
        p.add(polyp([(x, y), (x + sx * 6 * s, y - 3.6 * s), (x + sx * 6 * s, y + 3.6 * s)]), c)
    p.add(circ(x, y, 2 * s), knot)
for cx, cy, s, f, b, k in [(36, 55.5, 0.4, brown, blue, sun), (64, 55.5, 0.4, rose, mint, pink),
                               (13, 74, 0.47, honey, pink, lilac), (87, 74, 0.47, grey, coral, sun)]:
    l = f + 1
    c = dict(body=f, head=f, ear=f, inner=l, muzzle=l, arm=f, leg=f, pad=l, belly=l)
    sitting_bear(p, cx, cy, s, c, nose=1.3)
    bow(cx, cy - 16.5 * s, s * 1.5, b, k)
# the cake
p.add(ell(50, 80.5, 11, 3.2), white)
p.add(rect(42, 69, 16, 10.5), sponge)
p.add(ell(50, 79.5, 8, 2.4), sponge)
p.add(rect(42, 73, 16, 2.4), pink)
p.add(blob([(42, 69), (58, 69), (58, 72), (55.5, 73.5), (53, 72), (50, 74), (47, 72), (44.5, 73.5), (42, 72)], 3), pink)
p.add(ell(50, 69, 8, 2.6), pink)
p.add(circ(47.6, 65.8, 2.3), red)
p.dec(curve([(47.6, 63.6), (48.6, 61.8), (50.2, 61.2)], 0.4), "#3F8A3A")
for x in (44.5, 50, 55.5):
    p.dec(circ(x, 70.3, 0.6), "#FFFFFF")
# the teapot and cups
p.add(curve([(21.5, 83), (17.5, 80.5), (16.5, 77)], 1.8), blue)
p.add(curve([(34, 80), (37.5, 79), (37.5, 83), (34.5, 86)], 1.6), blue)
p.add(ell(27, 84, 8, 6.5), blue)
p.add(rect(20, 85, 14, 2.4), white, inside=ell(27, 84, 8, 6.5))
p.add(ell(27, 78, 4.5, 1.6), lilac)
p.add(circ(27, 76.2, 1.5), lilac)
for x, y, c in [(37, 92.5, lilac), (62, 92.5, mint)]:
    p.add(ell(x, y + 2.6, 4.6, 1.3), white)
    p.add(polyp([(x - 3.4, y - 2.6), (x + 3.4, y - 2.6), (x + 2.6, y + 2.2), (x - 2.6, y + 2.2)]), c)
    p.add(ell(x, y - 2.6, 3.4, 1), coral)
# the basket
p.add(curve([(66, 81), (66.5, 72), (74, 70), (81.5, 72), (82, 81)], 1.6), basket + 1)
p.add(polyp([(64, 80), (84, 80), (82, 92), (66, 92)]), basket)
p.add(rect(63, 78.5, 22, 3), basket + 1)
for k in range(5):
    x = 67 + k * 3.6
    p.dec(line([x, 82, x - 0.4, 91.5], 0.4), "#9A6B3A")
p.dec(line([65.4, 86, 82.6, 86], 0.4), "#9A6B3A")
p.add(polyp([(66, 78.6), (69, 74.5), (73, 78.6)]), red)
# a plate of cookies
p.add(ell(50, 92, 8, 3.2), white)
for x, y in [(46, 91.5), (50, 90.8), (54, 91.5)]:
    p.add(ell(x, y, 2.6, 1.6), sponge)
    p.dec(circ(x - 0.8, y - 0.3, 0.35), "#7A4A2A")
    p.dec(circ(x + 0.9, y + 0.2, 0.35), "#7A4A2A")
# flowers in the grass
for x, y, c in [(4, 66, pink), (96, 64, white), (30, 62, sun), (70, 61.5, white)]:
    for k in range(5):
        p.add(circ(*at(x, y, 1.6, -90 + k * 72), 1.3), c)
    p.add(circ(x, y, 1), coral if c != coral else sun)
pics.append(p)


# ---------- Bears in the Forest ----------
p = Pic("bear-forest", "Bears in the Forest", 6, 5.8, 800)
sky = p.pal("#9C8CE0", "#C79BE0", "#F2A3C4", "#FFB98A", "#FFDC8A")
sun = p.pal("#FFF4B8", "#FFE38A")
cloud = p.pal("#FFD0DC", "#E6CCF5")
mtn = p.pal("#C2A9E0", "#9F88CC", "#7F6CB8")
snow = p.pal("#FFFFFF", "#E3DAF7")
pine = p.pal("#4E8C8A", "#3E8E5E", "#2F7A4D", "#55AA68")
grass = p.pal("#A6DA80", "#86C964", "#68B24E")
river = p.pal("#A9E4F7", "#7FD0F0", "#5DB8E6", "#4A9FD6")
rock = p.pal("#C4C4D2", "#A2A2B8", "#80809A")
fur = p.pal("#9C5F33", "#6E4022", "#D9A877")
cub = p.pal("#B9773F", "#F2CFA0")
fish = p.pal("#FF8A6B", "#FFC9B0")
flow = p.pal("#B77BF0", "#FFD84D", "#FF8FB8")
trunk = p.pal("#7A5236")
white = snow

def pine_tree(x, base, h, w, c1, c2=None, tiers=4):
    """A pine tree standing on (x, base), h tall and w wide at the bottom; c2 shades its right half."""
    if h > 14:
        p.add(rect(x - w * 0.07, base - h * 0.2, w * 0.14, h * 0.2), trunk)
    for k in range(tiers):
        t0 = k / tiers
        yb = base - h * 0.14 - h * 0.82 * t0
        yt = yb - h * 0.86 / tiers * 1.7
        hw = w / 2 * (1 - 0.72 * t0)
        tier = blob([(x - hw, yb), (x - hw * 0.4, yb - h * 0.02), (x, yb + h * 0.015), (x + hw * 0.4, yb - h * 0.02), (x + hw, yb), (x, yt)], 2)
        p.add(tier, c1)
        if c2:
            p.add(polyp([(x, yt - 1), (x + hw + 1, yb - 0.3), (x + hw + 1, yb + 2), (x, yb + 2)]), c2, inside=tier)

p.add(rect(0, 0, 100, 66), band=bline(sky, 5, 0, 2, 0, 52, 0.03))
p.add(circ(63, 44, 15), sun + 1)
p.add(circ(63, 44, 11), sun)
for x, y, w, c in [(14, 12, 18, 0), (40, 7, 14, 1), (78, 16, 20, 0), (30, 26, 12, 1), (90, 30, 10, 1)]:
    p.add(blob([(x - w / 2, y), (x - w / 4, y - 2.4), (x + w / 8, y - 3.2), (x + w / 2, y - 0.8), (x + w / 2 - 1, y + 1.4), (x - w / 2 + 1, y + 1.4)], 3), cloud + c)
# mountains, far to near, with snowy tops
far = [(-4, 52), (6, 38), (14, 33), (22, 40), (32, 28), (42, 41), (50, 36), (58, 46), (72, 30), (84, 40), (92, 34), (104, 44), (104, 66), (-4, 66)]
p.add(polyp(far), mtn)
for (px, py) in [(14, 33), (32, 28), (72, 30), (92, 34)]:
    cap = polyp([(px - 6, py + 6), (px - 3.5, py + 4.6), (px - 1.5, py + 6.4), (px, py + 5), (px + 2, py + 6.6), (px + 4.5, py + 4.8), (px + 6.5, py + 6.6), (px, py - 0.5)])
    p.add(cap, snow, inside=polyp(far))
    p.add(polyp([(px, py - 1), (px + 8, py + 8), (px + 1, py + 8)]), snow + 1, inside=cap)
near = [(-4, 56), (8, 48), (18, 52), (28, 44), (40, 54), (50, 50), (60, 55), (76, 45), (88, 52), (104, 47), (104, 66), (-4, 66)]
p.add(polyp(near), mtn + 1)
for (px, py) in [(8, 48), (28, 44), (76, 45), (104, 47)]:
    p.add(polyp([(px, py), (px + 10, py + 12), (px + 2, py + 12)]), mtn + 2, inside=polyp(near))
# the far forest
for k in range(26):
    x = -2 + k * 4.2
    if 45 < x < 58: continue
    pine_tree(x, 66 + (k % 3) * 0.8, 10 + (k * 7 % 5), 5.6, pine, tiers=3)
# the banks, then the river winding down to us
p.add(rect(0, 62, 100, 38), band=bline(grass, 3, 0, 64, 0, 100, 0.04))
riv, mid = tube([(52, 61), (55, 66), (48, 72), (37, 82), (31, 92), (29, 104)], [3, 7, 14, 24, 32, 38], 8)
p.add(riv, band=bline(river, 4, 0, 62, 0, 100, 0.05))
for k in range(8, len(mid) - 2, 4):
    x, y = mid[k]
    w = 1.5 + y * 0.05
    p.dec(curve([(x - w * 2, y), (x - w, y - 0.6), (x, y)], 0.4), "#FFFFFF")
    p.dec(curve([(x + w, y + 2), (x + w * 2, y + 1.4), (x + w * 3, y + 2)], 0.4), "#FFFFFF")
# rocks in the river and on the banks
for x, y, rx, ry in [(36, 82, 10, 3.6), (22, 94, 5, 2.4), (52, 73, 4, 1.8), (60, 90, 5.5, 2.4), (8, 80, 6, 3), (70, 74, 4, 2)]:
    p.add(ell(x, y, rx, ry), rock + 1)
    p.add(ell(x - rx * 0.15, y - ry * 0.35, rx * 0.8, ry * 0.6), rock)
    p.add(ell(x + rx * 0.3, y + ry * 0.45, rx * 0.65, ry * 0.45), rock + 2, inside=ell(x, y, rx, ry))
# mother bear on the big rock, a fish leaping up to her
walking_bear(p, 33.5, 68.5, 0.5, dict(fur=fur, shade=fur + 1, muzzle=fur + 2, line="#5A341C"), 1, head=-2, hump=3)
fx, fy, fa = 55, 63, -35
body = ell(fx, fy, 5, 2.2, fa)
p.add(polyp(turn([(fx + 4, fy), (fx + 8, fy - 2.6), (fx + 8, fy + 2.6)], fx, fy, fa + 180)), fish)
p.add(body, fish)
p.add(ell(*turn([(fx, fy + 1.2)], fx, fy, fa)[0], 4.2, 1.1, fa), fish + 1, inside=body)
p.dec(circ(*turn([(fx + 3.2, fy - 0.5)], fx, fy, fa)[0], 0.4), INK)
for dx, dy, r in [(-3, 6.5, 0.9), (0, 7.5, 0.7), (3, 6.6, 0.8), (-5, 5, 0.6)]:
    p.dec(circ(fx + dx, fy + dy, r), "#FFFFFF")
fx, fy, fa = 45, 90, -25
body = ell(fx, fy, 4, 1.8, fa)
p.add(polyp(turn([(fx + 3.2, fy), (fx + 6.4, fy - 2.1), (fx + 6.4, fy + 2.1)], fx, fy, fa + 180)), fish)
p.add(body, fish)
p.dec(circ(*turn([(fx + 2.6, fy - 0.4)], fx, fy, fa)[0], 0.35), INK)
# two cubs on the bank
sitting_bear(p, 68, 84, 0.2, dict(body=cub, head=cub, ear=cub, inner=cub + 1, muzzle=cub + 1, arm=cub, leg=cub, pad=cub + 1), nose=1.4)
walking_bear(p, 79, 93, 0.3, dict(fur=cub, shade=fur, muzzle=cub + 1, line="#7A4A2A"), -1, head=1)
# reeds by the water and butterflies
for x, y in [(57, 76), (59.5, 78), (62, 76.5), (25, 98), (27.5, 96)]:
    p.dec(curve([(x, y + 6), (x + 0.3, y + 3), (x, y - 2)], 0.4), "#3F7A3A")
    p.dec(curve([(x, y + 6), (x + 1.4, y + 3), (x + 3, y + 1.4)], 0.5), "#3F7A3A")
    p.add(ell(x, y, 1.4, 3.2), trunk)
for x, y, c in [(66, 66, flow + 2), (88, 74, flow), (22, 64, flow + 1)]:
    for sx in (-1, 1):
        p.add(ell(x + sx * 1.6, y - 0.8, 1.7, 2.1, sx * 30), c)
        p.add(ell(x + sx * 1.3, y + 1.4, 1.1, 1.3, sx * 30), c)
    p.dec(line([x, y - 1.8, x, y + 2], 0.45), INK)
# big pines at the edges
for x, base, h, w, c1, c2 in [(6, 102, 70, 22, pine + 2, pine + 1), (97, 100, 62, 15, pine + 2, pine + 1), (16, 92, 34, 12, pine + 3, pine + 1)]:
    pine_tree(x, base, h, w, c1, c2, tiers=5)
# flowers on the banks
rnd = random.Random(7)
for k in range(16):
    x = rnd.choice([rnd.uniform(4, 18), rnd.uniform(58, 98)])
    y = rnd.uniform(70, 99)
    if 60 < x < 90 and 76 < y < 99: continue
    c = flow + k % 3
    for j in range(5):
        p.add(circ(*at(x, y, 1.2, -90 + j * 72), 1.05), c)
    p.add(circ(x, y, 0.8), flow + 1 if c != flow + 1 else flow)
for x, y in [(30, 14), (36, 18), (48, 20)]:
    p.dec(curve([(x - 1.6, y - 0.6), (x - 0.8, y - 1), (x, y)], 0.35), "#5A4A7A")
    p.dec(curve([(x, y), (x + 0.8, y - 1), (x + 1.6, y - 0.6)], 0.35), "#5A4A7A")
pics.append(p)
