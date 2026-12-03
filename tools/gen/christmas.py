"""Christmas shelf: a bauble, a snowman, a Christmas tree, a gingerbread house, Santa's sleigh and Christmas Eve."""
import math, random, sys
from shapes import *
from royal import INK, smile, snowflake

pics = []


def candy_cane(p, pts, w, white, red, gap=3.2, deg=35):
    """A candy cane along the points, w wide, white with slanted red stripes."""
    shape, mid = tube(pts, [w, w])
    p.add(shape, white)
    run = 0.0
    for (x0, y0), (x1, y1) in zip(mid, mid[1:]):
        d = math.hypot(x1 - x0, y1 - y0)
        run += d
        if run >= gap:
            run = 0.0
            a = math.degrees(math.atan2(y1 - y0, x1 - x0)) + 90 + deg
            ax, ay = at(x1, y1, w, a)
            bx, by = at(x1, y1, w, a + 180)
            p.add(bar(ax, ay, bx, by, w * 0.42), red, inside=shape)


def gingerbread_man(p, cx, y0, s, dough, icing, buttons, outline=None):
    """A gingerbread man about 30*s tall, top of the head at y0, waving his left hand."""
    X = lambda v: cx + v * s
    Y = lambda v: y0 + v * s
    parts = [("o", (X(0), Y(5.5), 5.5 * s)),
             ("e", (X(0), Y(16), 6 * s, 7.5 * s)),
             ("l", ([X(-4), Y(12), X(-11), Y(15)], 4.6 * s)),
             ("l", ([X(4), Y(12), X(10), Y(6.5)], 4.6 * s)),
             ("l", ([X(-2.6), Y(20), X(-5.5), Y(27.5)], 5 * s)),
             ("l", ([X(2.6), Y(20), X(5.5), Y(27.5)], 5 * s))]
    for grow, c in ([(1.4 * s, outline)] if outline else []) + [(0, dough)]:
        for kind, a in parts:
            if kind == "o": p.add(circ(a[0], a[1], a[2] + grow), c)
            elif kind == "e": p.add(ell(a[0], a[1], a[2] + grow, a[3] + grow), c)
            else: p.add(line(a[0], a[1] + 2 * grow), c)
    for k, b in enumerate(buttons):
        p.add(circ(X(0), Y(13 + k * 4), 1.35 * s), b)
    for sx in (-1, 1):
        p.dec(circ(X(sx * 2), Y(4.6), 0.75 * s), INK)
    smile(p, X(0), Y(6.6), 2.2 * s, INK, 0.45 * s)
    for (x0, y_0, x1, y_1) in [(-11, 13, -9, 17), (8.2, 4.4, 11.8, 8.6), (-7.6, 25.2, -3.4, 26.8), (3.4, 26.8, 7.6, 25.2)]:
        pts = []
        for k in range(7):
            t = k / 6
            x, y = x0 + (x1 - x0) * t, y_0 + (y_1 - y_0) * t
            n = 0.7 if k % 2 else -0.7
            ux, uy = -(y_1 - y_0), (x1 - x0)
            d = math.hypot(ux, uy)
            pts.append((X(x + n * ux / d * 0.6), Y(y + n * uy / d * 0.6)))
        p.dec(line(flat(pts), 0.45 * s), icing)


def reindeer(p, x, y, s, c, d=1):
    """A flying reindeer about 30*s long, facing right (d=1) or left (d=-1), body centred on (x, y).
    c: fur, belly, antler, hoof, nose, harness, bell."""
    X = lambda v: x + d * v * s
    Y = lambda v: y + v * s
    # legs: the far pair first
    p.add(line([X(6), Y(2), X(11), Y(5), X(13.5), Y(2.5)], 2.4 * s), c["fur"])
    p.add(line([X(-7), Y(2), X(-12), Y(6), X(-17), Y(6.5)], 2.4 * s), c["fur"])
    p.add(ell(X(-10.5), Y(-2.4), 2.4 * s, 1.6 * s, -d * 30), c["belly"])
    p.add(ell(X(0), Y(0), 10.5 * s, 5.4 * s, -d * 8), c["fur"])
    p.add(ell(X(0.5), Y(2.6), 7 * s, 2.6 * s, -d * 8), c["belly"], inside=ell(X(0), Y(0), 10.5 * s, 5.4 * s, -d * 8))
    p.add(polyp([(X(5), Y(-4.5)), (X(10), Y(-13)), (X(14.5), Y(-10.5)), (X(10.5), Y(1))]), c["fur"])
    # antlers
    for k, (ax, sp) in enumerate([(10.6, 1.0), (12.6, 0.85)]):
        base = (X(ax), Y(-15.5))
        p.add(line([base[0], base[1], X(ax - 3 * sp), Y(-22), X(ax - 6.5 * sp), Y(-24)], 1.5 * s), c["antler"])
        p.add(line([X(ax - 2.2 * sp), Y(-20.5), X(ax + 0.6 * sp), Y(-24.5)], 1.5 * s), c["antler"])
    p.add(ell(X(13), Y(-14.5), 4.6 * s, 3.4 * s, d * 20), c["fur"])
    p.add(ell(X(16.6), Y(-12.6), 2.8 * s, 2.2 * s, d * 20), c["belly"])
    p.add(circ(X(18.8), Y(-12.4), 1.8 * s), c["nose"])
    p.add(ell(X(9.6), Y(-17.3), 2.6 * s, 1.3 * s, -d * 30), c["fur"])
    p.dec(circ(X(13.4), Y(-15.6), 0.8 * s), INK)
    p.dec(circ(X(13.1), Y(-15.95), 0.28 * s), "#FFFFFF")
    smile(p, X(16.4), Y(-11.4), 1.3 * s, "#5A3424", 0.35 * s)
    # near legs, tucked up as he leaps
    p.add(line([X(7), Y(3), X(12.5), Y(6.5), X(16), Y(4)], 2.6 * s), c["fur"])
    p.add(line([X(-6), Y(3), X(-10.5), Y(8), X(-16), Y(9)], 2.6 * s), c["fur"])
    for hx, hy in [(16.6, 3.6), (-16.8, 9.2)]:
        p.add(circ(X(hx), Y(hy), 1.5 * s), c["hoof"])
    # harness with a bell
    p.add(bar(X(5.8), Y(-3.6), X(8), Y(3), 2.6 * s), c["harness"])
    p.add(circ(X(7.2), Y(2.4), 1.7 * s), c["bell"])


# ---------- Christmas Bauble ----------
p = Pic("bauble", "Christmas Bauble", 1, 20, 240)
bg = p.pal("#D9ECFF")
white = p.pal("#FFFFFF")
red = p.pal("#FF4F6B")
gold = p.pal("#FFC94A")
green = p.pal("#4FB86A")
pine = p.pal("#2E8049")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R in [(12, 26, 8), (88, 30, 7.5), (11, 80, 7.5), (89, 82, 8), (14, 53, 5.5), (86, 56, 5.5)]:
    p.add(snowflake(x, y, R, 15), white)
# a pine branch across the top, the bauble hanging from it
p.add(tube([(-4, 6), (30, 9), (60, 7), (104, 10)], [7, 6, 6, 5])[0], pine)
p.dec(line([50, 8, 50, 21], 0.9), "#D9A21F")
cx, cy, R = 50, 60, 31
ball = circ(cx, cy, R)
p.add(ball, red)
p.add(rect(0, 38, 100, 7), green, inside=ball)
zig = [(18 + k * 8, 51 if k % 2 else 55) for k in range(9)] + [(82 - k * 8, 67 if k % 2 else 71) for k in range(9)]
p.add(polyp(zig), white, inside=ball)
p.add(rect(0, 76, 100, 6), gold, inside=ball)
for x in (34, 50, 66):
    p.add(circ(x, 61, 3.6), red)
p.add(rect(42, 24, 16, 7), gold)
for sx in (-1, 1):
    p.add(ell(50 + sx * 8.5, 18, 8.5, 5, sx * 22), green)
p.add(circ(50, 18.5, 4.4), red)
p.dec(ell(38, 47, 3.4, 7, 35), "#FFFFFF")
for x in range(-2, 104, 6):
    p.dec(line([x, 8, x + 2.4, 3], 0.7), "#4FB86A")
    p.dec(line([x + 3, 9, x + 5, 14], 0.7), "#4FB86A")
pics.append(p)

# ---------- Snowman ----------
p = Pic("snowman", "Snowman", 2, 18, 240)
sky = p.pal("#BFE3FF")
white = p.pal("#FFFFFF")
snow = p.pal("#DCEAF8")
hat = p.pal("#4B3F6B")
red = p.pal("#FF5A6E")
green = p.pal("#57C785")
carrot = p.pal("#FF9A3C")
brown = p.pal("#8A5A44")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r in [(8, 8, 2.6), (24, 15, 2.4), (14, 30, 2.8), (6, 50, 2.4), (28, 4, 2.2), (76, 6, 2.6), (90, 16, 2.4), (72, 22, 2.2),
                (93, 36, 2.8), (84, 52, 2.4), (20, 60, 2.2), (34, 40, 2.2)]:
    p.add(circ(x, y, r), white)
# pine trees behind
for x, base, h, w in [(11, 82, 30, 18), (90, 80, 28, 16)]:
    p.add(rect(x - 2, base - 4, 4, 6), brown)
    p.add(polyp([(x - w / 2, base - 3), (x, base - h), (x + w / 2, base - 3)]), green)
p.add(blob([(-4, 80), (25, 76), (50, 78), (75, 75), (104, 78), (104, 104), (-4, 104)]), snow)
# the snowman
p.add(circ(50, 76, 19), white)
p.add(circ(50, 50, 14), white)
p.add(circ(50, 29, 11), white)
p.dec(line(flat(arc(50, 50, 14, 14, 205, 335, 10)), 0.7), "#A9C3DE")
p.dec(line(flat(arc(50, 76, 19, 19, 215, 325, 10)), 0.7), "#A9C3DE")
for sx in (-1, 1):
    p.add(line([50 + sx * 12, 48, 50 + sx * 27, 36], 4), brown)
    p.dec(line([50 + sx * 21, 40, 50 + sx * 23, 33], 1.4), "#8A5A44")
    p.add(ell(50 + sx * 30, 34, 4.6, 4, sx * -30), red)
    p.add(ell(50 + sx * 28, 30.8, 1.6, 2.6, sx * -10), red)
p.add(blob([(38, 38), (50, 41), (62, 38), (63.5, 43), (50, 46), (36.5, 43)], 3), red)
for k in range(4):
    p.add(rect(52, 44 + k * 4.5, 8, 4.5), red if k % 2 else green)
p.add(rect(52, 62, 8, 2), green)
for y in (52, 60, 72, 82):
    p.add(circ(50, y, 2.6), hat)
p.add(rect(36, 17.5, 28, 4), hat)
p.add(rect(40.5, 2, 19, 16), hat)
p.add(rect(40.5, 12.5, 19, 4.5), red)
p.add(polyp([(49.4, 28.4), (63, 32), (49.4, 34.4)]), carrot)
for sx in (-1, 1):
    p.dec(circ(50 + sx * 4.2, 25.5, 1.4), INK)
    p.dec(circ(50 + sx * 4.2 - 0.45, 25, 0.45), "#FFFFFF")
    p.dec(circ(50 + sx * 8, 31, 1.5), "#FFC2CF")
for k in range(5):
    a = math.radians(30 + k * 30)
    p.dec(circ(50 + 5.6 * math.cos(a), 31 + 4 * math.sin(a), 0.75), INK)
pics.append(p)

# ---------- Christmas Tree ----------
p = Pic("christmas-tree", "Christmas Tree", 3, 10, 480)
wall = p.pal("#E3ECFF")
floor = p.pal("#F3DDB3")
tree = p.pal("#3FA35B", "#2E8049")
gold = p.pal("#FFC94A")
red = p.pal("#FF4F6B")
blue = p.pal("#58A6E8")
pink = p.pal("#FF9EC4")
trunk = p.pal("#8A5A44")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), wall)
for x, y in [(10, 12), (90, 14), (14, 40), (86, 42), (22, 24), (78, 26), (8, 62), (92, 62)]:
    p.add(snowflake(x, y, 4.2, 10), white)
p.add(rect(0, 80, 100, 20), floor)
p.add(rect(45.5, 70, 9, 12), trunk)
def tier(top, bottom, hw, n):
    pts = [(50, top)]
    for k in range(n + 1):
        x = 50 + hw - k * 2 * hw / n
        pts.append((x, bottom))
        if k < n:
            pts.extend(arc(x - hw / n, bottom, hw / n, 2.6, 0, 180, 4)[1:-1])
    return polyp(pts)
tiers = [(38, 74, 36, 6), (22, 55, 28, 5), (8, 36, 20, 4)]
balls = [[(26, 70, red), (40, 66, blue), (60, 66, pink), (74, 70, gold), (50, 72, red)],
         [(34, 50, gold), (48, 49, red), (62, 51, blue), (55, 40, pink)],
         [(43, 31, blue), (57, 31, red), (50, 24, gold)]]
garland = [[(19, 58), (40, 64), (62, 61), (81, 56)], [(28, 41), (46, 46), (64, 43), (73, 38)], [(39, 24), (50, 27), (61, 22)]]
for k, ((top, bottom, hw, n), bs, gl) in enumerate(zip(tiers, balls, garland)):
    sh = tier(top, bottom, hw, n)
    p.add(sh, tree + k % 2)
    p.add(curve(gl, 2.4), gold, inside=sh)
    for x, y, c in bs:
        p.add(circ(x, y, 2.8), c)
        p.dec(circ(x - 0.9, y - 0.9, 0.7), "#FFFFFF")
p.add(rstar(50, 9, 7.5, 3.4), gold)
for x, y, w, h, box, rib in [(14, 74, 18, 14, red, gold), (66, 75, 20, 13, pink, tree), (37, 82, 24, 14, blue, white)]:
    p.add(rect(x, y, w, h), box)
    p.add(rect(x + w / 2 - 1.6, y, 3.2, h), rib)
    p.add(rect(x, y + h / 2 - 1.6, w, 3.2), rib)
    for sx in (-1, 1):
        p.add(ell(x + w / 2 + sx * 3.4, y - 1.8, 3.4, 2.2, sx * 20), rib)
    p.add(circ(x + w / 2, y - 1.4, 1.6), rib)
pics.append(p)

# ---------- Gingerbread House ----------
p = Pic("gingerbread-house", "Gingerbread House", 4, 9, 480)
sky = p.pal("#BFDDFF", "#DCEBFF")
white = p.pal("#FFFFFF")
snow = p.pal("#E2EEFB")
ginger = p.pal("#C98A54")
roofc = p.pal("#A9693A")
choc = p.pal("#6B4128")
red = p.pal("#FF4F6B")
pink = p.pal("#FF8FB8")
green = p.pal("#57C785")
yellow = p.pal("#FFD84D")
purple = p.pal("#B77BF0")
blue = p.pal("#58A6E8")
orange = p.pal("#FFA94D")
lit = p.pal("#FFE59A")
pine = p.pal("#3A9A5B")
gum = [red, green, yellow, purple, blue, orange, pink]
p.add(rect(0, 0, 100, 80), band=bline(sky, 2, 0, 0, 0, 70, 0.03))
rnd = random.Random(7)
for x, y in [(6, 8), (18, 4), (30, 10), (70, 8), (84, 4), (94, 12), (8, 24), (92, 28), (12, 40), (88, 44), (40, 6), (60, 4), (24, 22), (78, 22)]:
    p.add(circ(x, y, 1.3), white)
def snowy_pine(x, base, h, w):
    p.add(rect(x - w * 0.1, base - h * 0.1, w * 0.2, h * 0.14), choc)
    for k in range(3):
        b = base - h * 0.08 - k * h * 0.25
        tw = w * (1 - k * 0.24)
        tt = b - h * 0.4
        p.add(polyp([(x - tw / 2, b), (x, tt), (x + tw / 2, b)]), pine)
        if k < 2:
            p.add(polyp([(x - tw * 0.22, tt + (b - tt) * 0.44), (x, tt), (x + tw * 0.22, tt + (b - tt) * 0.44), (x, tt + (b - tt) * 0.3)]), white)
snowy_pine(9, 78, 40, 17)
snowy_pine(92, 76, 34, 15)
p.add(blob([(-4, 78), (25, 75), (50, 77), (75, 74), (104, 77), (104, 104), (-4, 104)]), snow)
# chimney behind the roof
p.add(rect(63, 22, 9, 18), ginger)
p.add(blob([(61.5, 23), (64, 19), (67.5, 20.5), (71, 19), (73.5, 23), (70, 25), (65, 25)], 3), white)
# the house
p.add(rect(24, 47, 52, 33), ginger)
p.add(polyp([(15, 53), (50, 20), (85, 53)]), roofc)
for k, (x, y) in enumerate([(32, 45), (42, 45), (52, 45), (62, 45), (72, 45), (37, 37), (47, 37), (57, 37), (67, 37), (42, 29), (52, 29)]):
    if 44 < x < 56 and y < 42: continue
    p.add(polyp(arc(x, y, 3.2, 3.2, 180, 360, 8)), gum[k % len(gum)])
p.add(curve([(14, 54), (32, 37), (50, 20), (68, 37), (86, 54)], 3.4), white)
p.add(circ(50, 34, 6.4), white)
p.add(circ(50, 34, 4.3), lit)
eave = [(14, 52.5)]
for k in range(12):
    eave.extend(arc(17.5 + k * 6, 54, 3, 2.6, 180, 0, 4))
eave.append((86, 52.5))
p.add(polyp(eave), white)
for x in (25, 75):
    p.add(rect(x - 1.5, 55, 3, 25), white)
# windows
for x in (28, 61):
    p.add(rect(x - 1.4, 57.6, 13.8, 12.8), white)
    p.add(rect(x, 59, 11, 10), lit)
    p.add(rect(x + 4.6, 59, 1.8, 10), white)
    p.add(rect(x, 63.1, 11, 1.8), white)
    p.add(rect(x - 2.4, 70, 15.8, 3), pink)
# door with an icing arch
p.add(rect(41, 63, 18, 17), white)
p.add(circ(50, 63, 9), white)
p.add(rect(43, 64, 14, 16), choc)
p.add(circ(50, 64, 7), choc)
p.add(circ(54.5, 72, 1.3), yellow)
p.add(circ(50, 53, 3.4), red)
p.add(circ(50, 53, 1.6), white)
# gumdrops along the bottom and a path to the door
for k in range(8):
    x = 28 + k * 6.3
    if 41 < x < 59: continue
    p.add(polyp(arc(x, 80, 2.8, 3, 180, 360, 8)), gum[(k + 2) % len(gum)])
p.add(polyp([(44, 80), (56, 80), (64, 101), (36, 101)]), lit)
for k in range(4):
    for sx in (-1, 1):
        p.add(circ(50 + sx * (7.4 + k * 2.6), 83.5 + k * 5, 1.8), gum[(k * 2 + (sx > 0)) % len(gum)])
candy_cane(p, [(19.5, 93), (19.5, 72), (20, 64.5), (24.5, 60.5), (29, 64)], 4.6, white, red, gap=3.6)
gingerbread_man(p, 79, 64, 1.0, ginger, "#FFFFFF", [red, green, blue], outline=white)
for x0, x1, y in [(26, 74, 49.4)]:
    pts = [(x0 + k * (x1 - x0) / 24, y + (0.8 if k % 2 else -0.8)) for k in range(25)]
    p.dec(line(flat(pts), 0.5), "#FFFFFF")
for x, y in [(30, 75), (36, 76), (64, 76), (70, 75), (33, 54), (67, 54)]:
    p.dec(circ(x, y, 0.7), "#FFFFFF")
p.dec(line([45.5, 34, 54.5, 34], 0.6), "#FFFFFF")
p.dec(line([50, 29.5, 50, 38.5], 0.6), "#FFFFFF")
pics.append(p)

# ---------- Santa's Sleigh ----------
p = Pic("santa-sleigh", "Santa's Sleigh", 5, 8, 600)
sky = p.pal("#26306E", "#303C82", "#3C4A96", "#4A58A8", "#5B69B8")
moon = p.pal("#FFF6C8", "#FFE89A")
gold = p.pal("#FFC94A")
white = p.pal("#FFFFFF")
snow2 = p.pal("#D6E2F5")
red = p.pal("#E8384F")
sled = p.pal("#B8233D")
skin = p.pal("#F5C9A6")
blush = p.pal("#FF9AA8")
mitt = p.pal("#3A9A5B")
fur = p.pal("#A8673E")
belly = p.pal("#E2B98C")
antler = p.pal("#7A4E2E")
hoof = p.pal("#4A3226")
sack = p.pal("#9C7B52")
pink = p.pal("#FF8FB8")
blue = p.pal("#58A6E8")
purple = p.pal("#B77BF0")
walls = [p.pal(c) for c in ["#F2D7B6", "#9FC6E8", "#F4A9A0", "#B8DDB0", "#D9C2F5"]]
roofc = p.pal("#7A4A3A")
lit = p.pal("#FFD66B")
door = p.pal("#6B4F8F")
brick = p.pal("#B5523B")
pine = p.pal("#2F7A55", "#3E9467")
p.add(rect(0, 0, 100, 100), band=bline(sky, 5, 0, 0, 0, 68, 0.03))
p.add(circ(28, 26, 17), band=bradial(moon, 2, 26, 24, 9, 17))
for x, y, r in [(35, 18, 2.2), (21, 34, 1.6), (37, 34, 1.4)]:
    p.dec(circ(x, y, r), "#F4DB8E")
for x, y, R in [(56, 8, 3.6), (72, 16, 3), (42, 5, 2.8), (48, 22, 2.8), (95, 46, 3), (6, 48, 3), (8, 7, 2.8), (52, 55, 2.8),
                (82, 52, 3), (96, 7, 2.8), (66, 4, 2.6)]:
    p.add(sparkle(x, y, R, R * 0.38), gold)
for x, y in [(60, 18), (80, 6), (4, 28), (70, 56), (24, 57), (88, 40), (56, 28), (97, 60), (2, 60), (40, 14)]:
    p.add(circ(x, y, 0.9), white)
# the rooftops, on a snowy hill
p.add(blob([(-4, 72), (20, 68), (50, 70), (80, 67), (104, 70), (104, 104), (-4, 104)]), snow2)
def house(x, w, top, peak, wall, chimney=None, door_at=None):
    p.add(rect(x, top, w, 100 - top), wall)
    run = w / 2 + 2
    roof_y = lambda u: peak + abs(u - (x + w / 2)) / run * (top + 1 - peak)
    if chimney is not None:
        c0 = x + w * chimney
        p.add(rect(c0, roof_y(c0) - 6, 4.4, roof_y(c0 + 4.4) - roof_y(c0) + 7), brick)
        t = roof_y(c0) - 6
        p.add(blob([(c0 - 0.4, t + 0.6), (c0 + 1, t - 1.4), (c0 + 3.4, t - 0.8), (c0 + 4.8, t + 0.6), (c0 + 2.2, t + 1.6)], 3), white)
    p.add(polyp([(x - 2, top + 1), (x + w / 2, peak), (x + w + 2, top + 1)]), roofc)
    edge = lambda y: (top + 1 - y) / (top + 1 - peak) * run
    y0 = top - 1.2
    p.add(polyp([(x - 2 + edge(y0) - 0.5, y0), (x + w / 2, peak - 0.8), (x + w + 2 - edge(y0) + 0.5, y0), (x + w * 0.8, top - 0.2),
                 (x + w * 0.62, top - 1.4), (x + w * 0.4, top + 0.1), (x + w * 0.2, top - 1)]), white)
    for k in range(2 if w > 14 else 1):
        wx = x + (w / 2 - 2.6 if w <= 14 else w * (0.28 + 0.44 * k) - 2.6)
        p.add(rect(wx, top + 3.6, 5.2, 5.2), lit)
        p.dec(line([wx + 2.6, top + 3.6, wx + 2.6, top + 8.8], 0.5), "#7A4A3A")
        p.dec(line([wx, top + 6.2, wx + 5.2, top + 6.2], 0.5), "#7A4A3A")
    if door_at is not None:
        p.add(rect(x + door_at, top + 13, 5, 100 - top - 13), door)
        p.add(circ(x + door_at + 2.5, top + 13, 2.5), door)
for x, base, h, w in [(21, 95, 22, 10), (63, 94, 20, 9), (99, 95, 20, 9)]:
    for k in range(3):
        b = base - k * h * 0.27
        tw = w * (1 - k * 0.25)
        p.add(polyp([(x - tw / 2, b), (x, b - h * 0.42), (x + tw / 2, b)]), pine + k % 2)
house(-1, 18, 76, 63, walls[0], chimney=0.62, door_at=6.5)
house(23, 16, 74, 61, walls[1], chimney=0.12)
house(42, 18, 76, 63, walls[2], door_at=6.5)
house(66, 15, 73, 60, walls[3], chimney=0.68, door_at=5)
house(84, 18, 77, 64, walls[4])
p.add(blob([(-4, 95), (20, 93.5), (45, 95.5), (70, 93.5), (104, 95), (104, 104), (-4, 104)]), white)
# the sack of presents, then Santa, then the sleigh in front of him
for x, y, w, h, c, rb in [(3.4, 17, 7, 7, pink, blue), (10.4, 15, 6.6, 9, purple, gold)]:
    p.add(rect(x, y, w, h), c)
    p.add(rect(x + w / 2 - 1, y, 2, h), rb)
    for sx in (-1, 1):
        p.add(ell(x + w / 2 + sx * 1.7, y - 0.9, 1.8, 1.15, sx * 20), rb)
p.add(blob([(3, 37), (2.6, 30), (4.2, 24), (9, 22.4), (14.5, 22.6), (18, 25), (18.4, 31), (17, 37)], 4), sack)
p.dec(line([4.5, 24.6, 9, 25.6, 14, 25.2, 17.4, 25.8], 0.6), "#6B5236")
p.add(blob([(14.5, 41), (15, 33.5), (18.5, 29), (24, 27.5), (29, 29.5), (31.5, 35), (31.5, 41)], 4), red)
coat = blob([(14.5, 41), (15, 33.5), (18.5, 29), (24, 27.5), (29, 29.5), (31.5, 35), (31.5, 41)], 4)
p.add(line([27, 32.5, 32, 33.4, 36, 30], 3.6), red)
p.add(circ(36.2, 29.8, 2.1), white)
p.add(ell(38.8, 28.6, 2.6, 2.3, -25), mitt)
p.add(ell(23.5, 23.2, 4.3, 4.4), skin)
p.add(blob([(18.6, 23.4), (21, 25.4), (23.5, 26), (26, 25.4), (28.4, 23.4), (29.2, 28), (27, 32.5), (23.5, 34.6), (20, 32.5), (17.8, 28)], 4), white)
p.add(circ(23.6, 23.6, 1.35), blush)
for sx in (-1, 1):
    p.dec(circ(23.5 + sx * 1.9, 21.2, 0.6), INK)
    p.dec(ell(23.5 + sx * 3.1, 23.4, 0.9, 0.6), "#FF9AA8")
    p.dec(line(flat(arc(23.5 + sx * 1.6, 25.2, 1.7, 0.9, 200 if sx < 0 else -20, 340 if sx < 0 else 160, 6)), 0.4), "#C9CED8")
p.add(polyp([(18.4, 20.4), (21.5, 13.2), (17, 9.6), (12.4, 11.4), (13.8, 13.8), (17.4, 14.2), (16.8, 17), (28.8, 20.4)]), red)
p.add(tube([(17.2, 19.8), (23.5, 18.6), (29.6, 20)], [3.2, 3.2])[0], white)
p.add(circ(12.4, 12.4, 2.4), white)
sleigh = blob([(7, 34), (12, 33.4), (13.4, 40.4), (30, 41), (36, 37.6), (40, 33), (44.4, 33.2), (45, 37.4), (41.6, 45), (35.6, 52), (12, 53),
               (8.2, 48)], 4)
p.add(sleigh, sled)
p.add(curve([(6.6, 34), (12, 33.2), (13.4, 40), (30, 40.8), (36, 37.4), (40.4, 32.8), (44.6, 33.2), (45.2, 36.4)], 1.8), gold)
p.add(rstar(24, 46.5, 4, 1.8), gold)
for x, y in [(15, 46), (33, 46)]:
    p.add(circ(x, y, 1.6), gold)
for x in (15, 33):
    p.add(bar(x, 52, x - 1, 58, 1.8), gold)
p.add(curve([(4.4, 56.6), (6, 58.4), (20, 58.6), (36, 58), (44, 55.4), (47.6, 51), (46.4, 47.6), (44, 48.4)], 1.9), gold)
p.dec(line(flat(smooth([(12, 50), (18, 48.8), (21, 44.6)], False)), 0.5), "#FFC94A")
p.dec(line(flat(smooth([(36, 50), (30, 48.8), (27, 44.6)], False)), 0.5), "#FFC94A")
# the reindeer, leaping up and away
c = {"fur": fur, "belly": belly, "antler": antler, "hoof": hoof, "nose": hoof, "harness": red, "bell": gold}
reindeer(p, 59, 44, 0.78, c)
reindeer(p, 88, 23, 0.72, c)
p.dec(curve([(40.6, 28.4), (52, 36.6), (63.4, 43.4)], 0.45), "#FFC94A")
p.dec(curve([(40.8, 29), (55, 32), (63.6, 40.6)], 0.45), "#FFC94A")
p.dec(curve([(64.8, 40.4), (76, 37.4), (86, 27.4), (91.6, 21.8)], 0.45), "#FFC94A")
pics.append(p)

# ---------- Christmas Eve ----------
p = Pic("christmas-eve", "Christmas Eve", 6, 6.5, 800)
wall = p.pal("#FBE7CF", "#F5D8B8")
trim = p.pal("#FFF8EE")
floor = p.pal("#C98B5A", "#B07343")
rug = p.pal("#D94A5E", "#F2C14E", "#FFF1D6")
brick = p.pal("#C65B45", "#A84A38")
wood = p.pal("#8A5A3C", "#A8714C")
dark = p.pal("#3B2B2E")
fire = p.pal("#FF5A3C", "#FF9A3C", "#FFD84D")
logs = p.pal("#6B4128")
stone = p.pal("#B9B4C8")
red = p.pal("#E8384F")
green = p.pal("#3FA35B")
blue = p.pal("#4F8FE0")
white = p.pal("#FFFFFF")
gold = p.pal("#FFC94A")
tree = p.pal("#2E8049", "#57C785")
pink = p.pal("#FF8FB8")
purple = p.pal("#B77BF0")
teal = p.pal("#4FC9C0")
night = p.pal("#26306E", "#3A4690")
snow2 = p.pal("#D6E2F5")
wpine = p.pal("#2F6E5E")
curtain = p.pal("#8E5BD0", "#B08AE6")
cat = p.pal("#F29A4A", "#D9772E", "#FFE3C2")
# wallpaper
p.add(rect(0, 0, 100, 78), wall)
for k in range(13):
    p.add(rect(k * 8 + 2, 0, 4, 78), wall + 1)
p.add(rect(0, 75.5, 100, 3), trim)
p.add(rect(0, 78.5, 100, 22), floor)
for k, y in enumerate([78.5, 84, 89.5, 95]):
    if k % 2: p.add(rect(0, y, 100, 5.5), floor + 1)
    for j in range(5):
        x = (j * 22 + k * 11) % 100 + 3
        p.dec(line([x, y, x, y + 5.5], 0.4), "#8E5A33")
# the window, with snow falling outside
p.add(rect(3, 8, 26, 39), trim)
p.add(rect(5, 10, 22, 35), band=bline(night, 2, 0, 10, 0, 40))
p.add(blob([(4, 38), (12, 35), (20, 37), (28, 34.5), (28, 46), (4, 46)]), snow2)
p.add(blob([(4, 41), (14, 39.5), (28, 41.5), (28, 46), (4, 46)]), white)
for x, base, h in [(9, 39, 9), (22.5, 38, 11)]:
    p.add(polyp([(x - h * 0.32, base), (x, base - h), (x + h * 0.32, base)]), wpine)
p.add(circ(21, 16, 3.4), gold)
p.add(circ(22.6, 15, 2.8), night)
for x, y in [(8, 14), (12, 22), (8, 30), (17, 28), (24, 24), (14, 12), (19, 34), (10, 35)]:
    p.add(circ(x, y, 0.85), white)
p.add(rect(15, 10, 2, 35), trim)
p.add(rect(5, 26.5, 22, 2), trim)
p.add(rect(1.5, 46, 29, 3), wood + 1)
# curtains
p.add(rect(0, 4, 32, 1.8), wood)
for x in (1.4, 30.6):
    p.add(circ(x, 4.9, 1.8), gold)
for sx, x0 in [(1, 0), (-1, 32)]:
    pts = [(x0, 5.5), (x0 + sx * 9, 5.5), (x0 + sx * 8, 18), (x0 + sx * 5.6, 28), (x0 + sx * 8.4, 40), (x0 + sx * 10.5, 54), (x0, 54)]
    sh = blob(pts, 4)
    p.add(sh, curtain)
    p.add(polyp([(x0 - sx * 2, 4), (x0 + sx * 3.4, 4), (x0 + sx * 2.8, 56), (x0 - sx * 2, 56)]), curtain + 1, inside=sh)
    p.add(bar(x0, 29, x0 + sx * 7.4, 28.4, 2.4), gold)
# fireplace
p.add(rect(33, 42, 34, 35), brick)
rnd = random.Random(12)
# mortar lines, kept off the stockings and the fire
keep_out = [(35.2, 44, 46.2, 61.4), (46.2, 44, 57.2, 61.4), (57.2, 44, 68.2, 61.4), (39.6, 52.6, 60.4, 77)]
def free(x0, x1, y):
    cuts = sorted((a, c) for a, b, c, d in keep_out if b <= y <= d)
    out, x = [], x0
    for a, c in cuts:
        if a > x: out.append((x, min(a, x1)))
        x = max(x, c)
    if x < x1: out.append((x, x1))
    return [(a, c) for a, c in out if c - a > 0.8]
for r in range(9):
    y = 42 + r * 3.8
    if r:
        for a, c in free(33, 67, y): p.dec(line([a, y, c, y], 0.45), "#F2D3C0")
    for j in range(5):
        x = 33 + (j + (0.5 if r % 2 else 0)) * 7.2
        if 33.5 < x < 66.5 and not any(a <= x <= c and b < y + 3.8 and y < d for a, b, c, d in keep_out):
            p.dec(line([x, y, x, y + 3.8], 0.45), "#F2D3C0")
    for j in range(4):
        x = 33 + (j + (0.5 if r % 2 else 0)) * 7.2 + 7.2 * rnd.randint(0, 1)
        if (r * 4 + j) % 3 == 0 and x + 7.2 <= 67: p.add(rect(x + 0.3, y + 0.3, 6.6, 3.2), brick + 1)
p.add(rect(40, 63, 20, 14), dark)
p.add(circ(50, 63, 10), dark)
p.add(ell(44.5, 73.5, 7, 2.2, -10), logs)
p.add(ell(55.5, 73.5, 7, 2.2, 10), logs)
p.add(blob([(41, 73), (42, 66), (45, 61), (47, 64), (50, 56), (53, 63), (55.5, 60), (58.5, 66), (59, 73)], 4), fire)
p.add(blob([(44, 73), (45.5, 67), (48, 64.6), (50, 60.4), (52, 65), (54.6, 66), (56, 73)], 4), fire + 1)
p.add(blob([(47, 73), (48.4, 68.6), (50, 65.4), (51.6, 68.6), (53, 73)], 4), fire + 2)
p.add(rect(30.5, 75.4, 39, 4.6), stone)
p.add(rect(31, 38, 38, 4.5), wood)
p.add(rect(29.5, 36, 41, 2.6), wood + 1)
# on the mantel: candles, and a wreath above
for x in (34, 63):
    p.add(rect(x, 27, 3.4, 9), trim)
    p.add(ell(x + 1.7, 24.6, 1.4, 2.4), fire + 2)
p.dec(line([35.7, 27, 35.7, 26], 0.3), INK)
p.dec(line([64.7, 27, 64.7, 26], 0.3), INK)
p.add(circ(50, 21, 11), tree)
for k in range(12):
    hx, hy = at(50, 21, 8.6, k * 30)
    p.add(circ(hx, hy, 3), tree + 1 if k % 2 else tree)
p.add(circ(50, 21, 5.6), wall + 1)
for k in range(6):
    hx, hy = at(50, 21, 8.5, 15 + k * 60)
    p.add(circ(hx, hy, 1.3), red)
for sx in (-1, 1):
    p.add(ell(50 + sx * 3.6, 30.6, 3.6, 2.2, sx * 20), red)
p.add(polyp([(50, 31), (45.2, 36), (47.8, 36.2), (50, 33.4), (52.2, 36.2), (54.8, 36)]), red)
p.add(circ(50, 31, 1.8), red)
# the garland along the mantel and the stockings hanging from it
p.add(curve([(29, 40), (36, 44), (43, 40.6), (50, 44.4), (57, 40.6), (64, 44), (71, 40)], 2.6), tree + 1)
for x, y, c in [(32.5, 42.4), (39.5, 42.6), (46.5, 42.6), (53.5, 42.6), (60.5, 42.6), (67.5, 42.4)] and [(32.5, 42.4, red), (39.5, 42.6, gold), (46.5, 42.6, red), (53.5, 42.6, gold), (60.5, 42.6, red), (67.5, 42.4, gold)]:
    p.add(circ(x, y, 1.3), c)
for x, c, pat in [(39, red, "star"), (50, green, "stripes"), (61, blue, "heart")]:
    st = blob([(x - 3, 47), (x + 3, 47), (x + 3, 55), (x + 6.4, 56.4), (x + 6.8, 59.4), (x + 3, 61), (x - 1, 60.6), (x - 3, 58)], 4)
    p.add(st, c)
    if pat == "star": p.add(rstar(x + 0.2, 54.4, 2.8, 1.3), gold)
    elif pat == "heart": p.add(heart(x + 0.4, 54.6, 5), white)
    else:
        for y in (51, 56.4):
            p.add(rect(x - 4, y, 12, 2.2), white, inside=st)
    p.add(rect(x - 3.8, 44.6, 7.6, 3.8), white)
# the tree, in a red pot, with lights, baubles and a garland
TX = 85
p.add(rect(TX - 1.6, 68, 3.2, 6), logs)
tiers = [(40, 72, 15), (24, 52, 12.4), (10, 34, 9.6)]
lights = [pink, gold, blue, white]
for k, (top, bottom, hw) in enumerate(tiers):
    n = 5 if k == 0 else 4
    pts = [(TX, top)]
    for j in range(n + 1):
        x = TX + hw - j * 2 * hw / n
        pts.append((x, bottom))
        if j < n: pts.extend(arc(x - hw / n, bottom, hw / n, 2, 0, 180, 4)[1:-1])
    sh = polyp(pts) if k else poly(TX, top, TX + hw, bottom, TX - hw, bottom)
    p.add(sh, tree)
    p.add(curve([(TX - hw * 0.6, bottom - (bottom - top) * 0.55), (TX, bottom - (bottom - top) * 0.32), (TX + hw * 0.75, bottom - (bottom - top) * 0.62)], 1.6), gold, inside=sh)
    p.add(curve([(TX - hw * 0.72, bottom - 3.4), (TX - 2, bottom - 1 - (bottom - top) * 0.06), (TX + hw * 0.6, bottom - (bottom - top) * 0.25)], 1.6), white, inside=sh)
bulbs = [(80, 64, red), (90, 66, purple), (85, 58, pink), (77, 69, blue), (93, 70, gold), (81, 47, gold), (88, 46, red), (84, 39, blue),
         (90, 40, pink), (82, 30, purple), (86, 26, red), (87, 20, gold)]
for x, y, c in bulbs:
    p.add(circ(x, y, 2), c)
    p.dec(circ(x - 0.6, y - 0.6, 0.45), "#FFFFFF")
for x, y, c in [(75, 62, pink), (95, 63, blue), (78, 52, white), (92, 52, gold), (79, 38, gold), (90, 32, white), (83, 22, pink), (73, 70, gold)]:
    p.add(circ(x, y, 1.1), c)
p.add(rstar(TX, 10, 6, 2.7), gold)
p.add(rect(79.5, 71, 11, 9), red)
p.add(rect(78.5, 70, 13, 2.6), gold)
for x, y, w, h, box, rib in [(69, 71.4, 11.5, 12.6, purple, gold), (89.5, 71.4, 10.5, 13.2, teal, pink), (78, 80, 14, 9, pink, white)]:
    p.add(rect(x, y, w, h), box)
    p.add(rect(x + w / 2 - 1.1, y, 2.2, h), rib)
    p.add(rect(x, y + h / 2 - 1.1, w, 2.2), rib)
    for sx in (-1, 1):
        p.add(ell(x + w / 2 + sx * 2.4, y - 1.2, 2.4, 1.5, sx * 20), rib)
# the rug, with the cat asleep on it
for k, (rx, ry) in enumerate([(28, 8.5), (24, 6.8), (19, 5.2)]):
    p.add(ell(44, 91, rx, ry), rug + k)
cx, cy = 45, 89
p.add(ell(cx + 2, cy, 9.5, 5.4, -4), cat)
body = ell(cx + 2, cy, 9.5, 5.4, -4)
for k in range(4):
    x = cx - 1 + k * 3.4
    p.add(bar(x, cy - 6, x + 1.2, cy - 1.6, 1.6), cat + 1, inside=body)
p.add(tube([(cx + 10.5, cy + 1), (cx + 9, cy + 5.4), (cx + 2, cy + 6.4), (cx - 6, cy + 5.2)], [2.6, 2.8, 2.6, 2.2])[0], cat)
p.add(circ(cx - 6.3, cy + 5, 1.5), cat + 2)
for sx in (-1, 1):
    p.add(polyp([(cx - 6 + sx * 3.6, cy - 2.8), (cx - 6 + sx * 3.6 + 0.4, cy - 7.4), (cx - 6 + sx * 0.6, cy - 4.4)]), cat)
p.add(circ(cx - 6, cy + 0.4, 4.6), cat)
p.add(ell(cx - 6, cy + 2.2, 2.6, 1.8), cat + 2)
for sx in (-1, 1):
    p.dec(line(flat(arc(cx - 6 + sx * 1.9, cy - 0.2, 1.1, 0.7, 20, 160, 6)), 0.4), INK)
p.dec(circ(cx - 6, cy + 1.4, 0.5), "#E8798A")
for x, y, s in [(34, 82, 1.8), (31, 79, 1.4)]:
    p.dec(line([x - s / 2, y - s / 2, x + s / 2, y - s / 2, x - s / 2, y + s / 2, x + s / 2, y + s / 2], 0.35), "#6B5A8E")
pics.append(p)
