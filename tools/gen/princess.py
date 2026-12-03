"""Princess shelf, the first six: a tiara, a unicorn, a princess, a royal ball, a rose palace and a portrait."""
import math, random, sys
from shapes import *
from royal import *

pics = []

# ---------- Tiara ----------
p = Pic("tiara", "Tiara", 3, 10, 480)
bg = p.pal("#F3E6FF")
spark = p.pal("#FFE066")
cush = p.pal("#F78FB3")
tuft = p.pal("#D9577F")
gold = p.pal("#FFCB45")
gold2 = p.pal("#E09F1F")
ruby = p.pal("#FF4F7B")
sky = p.pal("#58C4F0")
amet = p.pal("#A77BF3")
pearl = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, r1 in [(13, 15, 7, 2), (87, 18, 6, 1.8), (19, 42, 4, 1.2), (83, 44, 4.5, 1.3), (70, 9, 3.5, 1), (30, 8, 3, 0.9)]:
    p.add(sparkle(x, y, R1, r1), spark)
for x, y in [(8, 30), (92, 32), (40, 14), (60, 16), (25, 28), (76, 30)]:
    p.add(circ(x, y, 1.3), spark)
p.add(blob([(8, 64), (30, 60.5), (50, 62), (70, 60.5), (92, 64), (94, 78), (92, 92), (70, 95.5), (50, 94), (30, 95.5), (8, 92), (6, 78)]), cush)
for x, y in [(28, 72), (50, 74), (72, 72), (38, 85), (62, 85)]:
    p.add(circ(x, y, 1.9), tuft)
for x, y in [(8, 64), (92, 64), (8, 92), (92, 92)]:
    p.add(circ(x, y, 3), gold2)
    p.add(circ(x, y, 1.4), gold)
body = [(21, 61), (22.5, 51), (29, 54.5), (35.5, 42), (43, 49), (50, 26), (57, 49), (64.5, 42), (71, 54.5), (77.5, 51), (79, 61),
        (65, 63.5), (50, 64.5), (35, 63.5)]
p.add(polyp(body), gold)
for x in (36, 64):
    p.add(heart(x, 52.5, 6), bg)
for x in (44.5, 55.5):
    p.add(ell(x, 57, 1.6, 2.4), bg)
p.add(heart(50, 44.5, 11), ruby)
p.dec(ell(47.5, 41.5, 1.4, 0.9, -30), "#FFD1DC")
p.add(blob([(20.5, 60.5), (35, 62.5), (50, 63.6), (65, 62.5), (79.5, 60.5), (79.8, 65.4), (65, 68), (50, 69), (35, 68), (20.2, 65.4)], 4), gold2)
for k, x in enumerate([24, 30, 36, 42, 50, 58, 64, 70, 76]):
    y = 63.4 + 2.2 * math.cos((x - 50) / 30 * math.pi / 2)
    p.add(circ(x, y, 1.6 if k % 2 == 0 else 1.2), (pearl if k % 2 else (sky if k % 4 == 0 else ruby)))
p.add(circ(50, 26.5, 2.6), sky)
for x, y in [(35.5, 42), (64.5, 42)]:
    p.add(circ(x, y, 2.4), amet)
for x, y in [(22.5, 51), (77.5, 51)]:
    p.add(circ(x, y, 2), sky)
pics.append(p)

# ---------- Unicorn ----------
p = Pic("unicorn", "Unicorn", 3, 10, 480)
sky = p.pal("#CFEFFF")
cloud = p.pal("#FFFFFF")
pink = p.pal("#FF9EC4")
yel = p.pal("#FFE27A")
mint = p.pal("#9EE6C4")
blue = p.pal("#8EC5FF")
lav = p.pal("#C9A7F5")
coat = p.pal("#FCE9F3")
gold = p.pal("#FFC94A")
p.add(rect(0, 0, 100, 100), sky)
for k, c in enumerate([pink, yel, mint, blue, lav]):
    p.add({"ring": [16, 78, 50 - k * 5, 5.2]}, c, inside=rect(0, 0, 44, 100))
for x, y, r in [(2, 74, 7), (10, 69, 7), (18, 74, 6.5), (8, 80, 7), (-2, 82, 6), (86, 88, 7), (95, 84, 7), (100, 90, 6), (78, 93, 6)]:
    p.add(circ(x, y, r), cloud)
for x, y, R1 in [(84, 12, 5.5), (94, 34, 4), (72, 26, 3.5), (88, 58, 3.5)]:
    p.add(star(x, y, R1, R1 * 0.45), yel)
for x, y, r, c in [(41, 28, 6, lav), (34, 35, 7, pink), (29.5, 45, 7.5, blue), (28, 56, 7.5, mint), (27, 67, 7.5, yel),
                   (26, 78, 7.5, pink), (25.5, 89, 7.5, lav), (25, 100, 7.5, blue), (37, 26, 4, yel), (30, 30, 4.5, mint)]:
    p.add(ell(x, y, r * 1.2, r * 0.85, 55), c)
p.add(blob([(34, 48), (50, 52), (60, 60), (66, 74), (72, 100), (30, 100), (31, 76)]), coat)
p.add(polyp([(43.5, 30), (39, 14), (51.5, 25)]), coat)
p.add(polyp([(44.5, 26.5), (41.6, 18), (48.6, 24.4)]), pink)
p.add(ell(52, 40, 17, 14.5, 12), coat)
p.add(ell(58, 54, 6, 4.5), coat)
p.add(ell(67, 52, 11.5, 9, 28), coat)
p.add(polyp([(52.5, 27.5), (66, 6), (59.8, 28.6)]), gold)
for t in (0.25, 0.45, 0.65):
    xa, ya = 52.5 + (66 - 52.5) * t, 27.5 + (6 - 27.5) * t
    xb, yb = 59.8 + (66 - 59.8) * t, 28.6 + (6 - 28.6) * t
    p.dec(dict(line([xa, ya, xb, yb + 2.2], 0.6), **{"in": polyp([(52.5, 27.5), (66, 6), (59.8, 28.6)])}), "#D9A21F")
for x, y, rx, ry, a, c in [(49, 29.5, 5.5, 3.2, -25, pink), (56.5, 30.5, 4, 2.4, -10, yel), (44, 33, 4, 3, -40, blue)]:
    p.add(ell(x, y, rx, ry, a), c)
flower(p, 38, 22, 2.2, 2.6, [pink], yel, 1.6)
p.add(ell(61, 47.5, 2.8, 1.8, 15), pink)
p.dec(ell(56.5, 40, 2.1, 3, 8), INK)
p.dec(circ(55.8, 38.8, 0.9), "#FFFFFF")
for a in (-35, -10, 15):
    q = math.radians(a - 60)
    p.dec(line([56.5 + 2.2 * math.cos(q) + 1, 40 + 3 * math.sin(q), 56.5 + 4.6 * math.cos(q) + 1, 40 + 5.6 * math.sin(q)], 0.55), INK)
p.dec(ell(72.5, 50.5, 0.8, 1.2, 30), "#C9578A")
p.dec(line(flat(arc(68, 55, 3.4, 2.4, 30, 140, 8)), 0.7), "#C9578A")
pics.append(p)

# ---------- Princess ----------
p = Pic("princess", "Princess", 4, 9, 480)
sky = p.pal("#CDEBFF", "#E4F4FF")
cloud = p.pal("#FFFFFF")
sun = p.pal("#FFD84D")
wall = p.pal("#ECE0F8")
roof = p.pal("#B48BE0")
win = p.pal("#7AA7E6")
hill = p.pal("#A8E07E", "#86CF62")
leaf = p.pal("#4FAE57")
path = p.pal("#F3DDB3")
rose = p.pal("#FF8FB8")
hair = p.pal("#7A4A2A")
skin = p.pal("#F3C9A5")
blush = p.pal("#FF9AA8")
crown = p.pal("#FFC43D")
gem = p.pal("#5EC4F0")
dress = p.pal("#F48FB1")
dress2 = p.pal("#FFD0E2")
ribbon = p.pal("#A66BE0")
p.add(rect(0, 0, 100, 64), band=bline(sky, 2, 0, 0, 0, 64, 0.04))
p.add(circ(87, 13, 7), sun)
for x, y, r in [(10, 14, 4.5), (16, 10.5, 5), (22, 14, 4.5), (16, 16, 4), (62, 9, 3.5), (67, 6.5, 4), (72, 9, 3.5)]:
    p.add(circ(x, y, r), cloud)
for x in (3.5, 25):
    p.add(rect(x, 33, 7.5, 30), wall)
    p.add(polyp([(x - 1.2, 33.2), (x + 3.75, 21), (x + 8.7, 33.2)]), roof)
    p.dec(line([x + 3.75, 21, x + 3.75, 16], 0.5), "#8A6FA8")
    p.add(polyp([(x + 3.9, 16), (x + 8.5, 17.5), (x + 3.9, 19)]), dress)
p.add(rect(11, 42, 14, 21), wall)
p.add(rect(13, 35, 10, 8), wall)
p.add(polyp([(12, 35.2), (18, 25), (24, 35.2)]), roof)
for x in (11, 14.5, 18, 21.5):
    p.add(rect(x, 39.5, 2.5, 3), wall)
for x, y in [(7.25, 40), (28.75, 40), (18, 38.5)]:
    p.add(rect(x - 1.3, y, 2.6, 4), win)
    p.add(circ(x, y, 1.3), win)
p.add(rect(15, 54, 6, 9), roof)
p.add(circ(18, 54, 3), roof)
p.add(blob([(-4, 64), (18, 60), (40, 62.5), (64, 59), (86, 61.5), (104, 59), (104, 104), (-4, 104)]), band=bline(hill, 2, 0, 62, 0, 100, 0.05))
p.add(blob([(15, 63), (21, 63), (30, 74), (42, 86), (47, 104), (27, 104), (24, 88), (15, 74)]), path)
for x, y in [(78, 60), (85, 57.5), (92, 59.5), (99, 57), (70, 61.5)]:
    p.add(circ(x, y, 5), leaf)
for x, y in [(77, 57), (86, 55), (93, 58), (99, 54.5), (71, 59.5), (82, 60.5)]:
    p.add(circ(x, y, 1.5), rose)
for x, y, c in [(8, 76, rose), (14, 88, sun), (62, 92, rose), (70, 80, sun), (84, 72, rose), (90, 90, sun), (6, 94, rose), (78, 96, rose)]:
    flower(p, x, y, 1.5, 1.9, [c], crown if c == rose else rose, 1.1)
for x, y, a in [(76, 34, -15), (27, 22, 20)]:
    for sx in (-1, 1):
        p.add(ell(x + 1.7 * sx, y - 0.8, 2, 2.6, 25 * sx + a), roof)
        p.add(ell(x + 1.4 * sx, y + 1.8, 1.3, 1.7, 40 * sx + a), sun)
    p.dec(line([x, y - 2, x, y + 2.5], 0.6), INK)
princess(p, 50, 14, 1.02, dict(hair=hair, skin=skin, blush=blush, crown=crown, gem=gem, pearl=cloud, dress=dress, dress2=dress2,
                               dress3=dress, sleeve=dress2, ribbon=ribbon, shoe=ribbon), bouquet=[rose, sun, cloud])
pics.append(p)

# ---------- Royal Ball ----------
p = Pic("royal-ball", "Royal Ball", 5, 8, 600)
wall = p.pal("#FFF3E4", "#FBE6CF", "#F5D6B8")
pillar = p.pal("#F6EEFA", "#E6D6F0", "#CDB6E0")
gold = p.pal("#FFE38A", "#FFC94A", "#E09F1F")
night = p.pal("#2E3A7A", "#3E4C96", "#5664B5")
white = p.pal("#FFFFFF")
moon = p.pal("#FFF3C4")
curtain = p.pal("#F7A1C4", "#EE7FAE", "#DB5C93", "#B9437A")
tile = p.pal("#FFF8FE", "#E9D7F7")
rug = p.pal("#D9577F")
flame = p.pal("#FFB347")
crystal = p.pal("#BDE7FF")
leaf = p.pal("#8BD49A", "#4FAE6A")
rose = p.pal("#FF8FB8")
hair = p.pal("#FFD36E")
skin = p.pal("#FFE0C7")
blush = p.pal("#FF9AA8")
gem = p.pal("#5EC4F0")
gown = p.pal("#C6E6FF", "#9FD0FF", "#78B6F2")
ribbon = p.pal("#7A6FF0")
mint = p.pal("#9EE6C4")
lilac = p.pal("#C9A7F5")
p.add(rect(0, 0, 100, 64), band=bradial(wall, 3, 50, 34, 16, 46))
for x in (25, 50, 75):
    p.add(rect(x - 9, 57, 18, 2.4), gold + 2)
    p.add(rect(x - 8, 22, 16, 35), gold + 1)
    p.add(circ(x, 22, 8), gold + 1)
    glass = bline(night, 3, 0, 14, 0, 56)
    p.add(rect(x - 6.6, 22, 13.2, 35), band=glass)
    p.add(circ(x, 22, 6.6), band=glass)
    rnd = random.Random(x)
    for k in range(7):
        sx, sy = x + rnd.uniform(-5, 5), rnd.uniform(18, 54)
        p.add(circ(sx, sy, 0.8), white)
    if x == 75:
        p.add(circ(77.5, 27, 3), moon)
        p.add(circ(79, 25.8, 2.5), band=glass)
    if x != 50: p.add(rect(x - 0.65, 15, 1.3, 42), gold)
    for y in (33, 45):
        p.add(rect(x - 6.6, y, 13.2, 1.3), gold)
for x in (37.5, 62.5):
    p.add(rect(x - 3, 11, 6, 50), band=bline(pillar, 3, x - 3, 0, x + 3, 0))
    p.add(rect(x - 4.2, 9, 8.4, 3), gold + 1)
    p.add(rect(x - 4.2, 60, 8.4, 4), gold + 1)
    p.add(rect(x - 0.5, 30, 1, 5), white)
    p.add(polyp(smooth([(x, 26.8), (x + 0.9, 28.8), (x, 30), (x - 0.9, 28.8)])), flame)
    p.add(ell(x, 35.3, 2.6, 1, 0), gold + 2)
for sx in (-1, 1):
    X = (lambda v: v) if sx < 0 else (lambda v: 100 - v)
    p.add(blob([(X(-2), -2), (X(16), -2), (X(14), 20), (X(9.5), 38), (X(12.5), 52), (X(16.5), 66), (X(-2), 66)]),
          band=bline(curtain, 4, X(0), 0, X(16), 0, 0.06))
    p.add(ell(X(10), 38, 3.4, 1.7, -20 * sx), gold + 1)
    p.add(circ(X(13), 39.5, 1.2), gold + 2)
for k in range(9):
    p.add(ell(6.25 + 12.5 * k, 0.5, 7.4, 5.5), curtain + (1 if k % 2 else 0))
for k in range(1, 9):
    p.add(circ(12.5 * k, 5.5, 1.3), gold + 1)
p.add(curve([(39, 8.5), (44.5, 12), (50, 12.8), (55.5, 12), (61, 8.5)], 1.2), gold + 2)
p.dec(line([50, 4, 50, 10], 0.6), "#C9962E")
for x in (39, 44.5, 55.5, 61):
    y = 8.5 if x in (39, 61) else 11.6
    p.add(rect(x - 0.75, y - 4, 1.5, 3.6), white)
    p.add(polyp(smooth([(x, y - 6.4), (x + 0.9, y - 4.6), (x, y - 3.8), (x - 0.9, y - 4.6)])), flame)
p.add(ell(50, 12, 4.2, 2.6), gold + 1)
p.add(circ(50, 15.8, 1.3), crystal)
for x, y in [(42, 11.2), (47, 14.2), (53, 14.2), (58, 11.2)]:
    p.add(circ(x, y + 1.6, 0.85), crystal)
for x0, x1 in [(14, 34), (41, 59), (66, 86)]:
    for k in range(7):
        t = k / 6
        x, y = x0 + (x1 - x0) * t, 8.5 + 4.5 * math.sin(math.pi * t)
        p.add(ell(x, y, 1.9, 1.2, 30 if k % 2 else -30), leaf + k % 2)
        if k % 2 == 0: p.add(circ(x, y, 1), rose)
# floor in perspective: rows get deeper towards the front
ys = [40 + 60 / d for d in (2.5, 2.25, 2.0, 1.75, 1.5, 1.25, 1.0)]
xat = lambda k, y: 50 + (k - 0.5) * 12 * (y - 40) / 60
for i in range(len(ys) - 1):
    y0, y1 = ys[i], ys[i + 1]
    for k in range(-5, 7):
        p.add(polyp([(xat(k, y0), y0), (xat(k + 1, y0), y0), (xat(k + 1, y1), y1), (xat(k, y1), y1)]), tile + (i + k) % 2)
rugat = lambda w, y: (50 - w * (y - 40) / 60, 50 + w * (y - 40) / 60)
a, b = rugat(18, 64), rugat(18, 100)
p.add(polyp([(a[0], 64), (a[1], 64), (b[1], 100), (b[0], 100)]), gold + 1)
a, b = rugat(15.5, 64.6), rugat(15.5, 100)
p.add(polyp([(a[0], 64.6), (a[1], 64.6), (b[1], 100), (b[0], 100)]), rug)
for i in range(len(ys) - 1):
    ym = (ys[i] + ys[i + 1]) / 2
    sc = (ym - 40) / 60
    p.add(polyp([(50, ym - 1.6 * sc * 2), (50 + 3.2 * sc * 2, ym), (50, ym + 1.6 * sc * 2), (50 - 3.2 * sc * 2, ym)]), gold)
princess(p, 50, 27, 0.97, dict(hair=hair, skin=skin, blush=blush, crown=gold + 1, gem=gem, pearl=white, dress=gown + 1,
                               dress2=gown, dress3=gown + 2, sleeve=gown, ribbon=ribbon, shoe=ribbon,
                               skirtband=bline(gown, 3, 32, 0, 68, 0, 0.06)), bouquet=[rose, white, lilac])
for x, y, c in [(29, 63, rose), (71, 62, mint), (20, 74, lilac), (80, 75, rose), (25, 88, mint), (76, 90, lilac),
                (10, 95, rose), (91, 95, mint), (35, 71, gold), (66, 72, rose), (14, 82, gold), (86, 84, gold)]:
    p.add(heart(x, y, 3.2), c)
for x, y in [(32, 20), (68, 20), (29, 50), (71, 50)]:
    p.add(sparkle(x, y, 2.4, 0.8), gold)
pics.append(p)

# ---------- Rose Palace ----------
p = Pic("rose-palace", "Rose Palace", 6, 6, 800)
sky = p.pal("#BFE3FF", "#D4ECFF", "#ECE6FF", "#FFE6F0")
bow = p.pal("#FFB3C6", "#FFCFA3", "#FFF0A3", "#C8F0B0", "#B3DCFF", "#D7C2FF")
white = p.pal("#FFFFFF")
cloud2 = p.pal("#E8F0FF")
wall = p.pal("#FFE4EE", "#FBD2E2", "#F5BDD3", "#EBA5C3")
roof = p.pal("#DCC6F6", "#C2A2EC", "#A580DE", "#875FCB")
teal = p.pal("#C2EEF4", "#90D8E5", "#5FC0D2")
gold = p.pal("#FFE38A", "#FFC94A", "#E09F1F")
flag = p.pal("#FF6F91", "#7A6FF0")
glass = p.pal("#A8D8FF", "#78BDF2", "#4F98D9")
ruby = p.pal("#FF4F7B")
wood = p.pal("#CC9060", "#AA7046", "#875432")
water = p.pal("#A9E4F5", "#80D0EA", "#5BBADD", "#3F9ECA")
grass = p.pal("#CDEFA6", "#AADF80", "#86CB5E")
hedge = p.pal("#6DC17B", "#50A964", "#3C904F")
roses = p.pal("#FF8FB8", "#FF5C8A")
stone = p.pal("#F3E3C3", "#E1C99C")
p.add(rect(0, 0, 100, 66), band=bline(sky, 4, 0, 0, 0, 62, 0.02))
for k in range(6):
    p.add({"ring": [50, 112, 100 - k * 3.4, 3.5]}, bow + k)
for x, y, r in [(4, 60, 5), (10, 57, 5.5), (16, 61, 4.5), (-1, 64, 5), (96, 60, 5), (90, 57, 5.5), (84, 61, 4.5), (101, 64, 5),
                (12, 16, 4), (18, 13, 5), (24, 16, 4), (80, 22, 3.5), (85, 19, 4.5), (90, 22, 3.5)]:
    p.add(circ(x, y, r), white)
for x, y, r in [(10, 60.5, 3), (90, 60.5, 3), (18, 15.5, 2.8), (85, 21, 2.5)]:
    p.add(ell(x, y + 1.2, r * 1.3, r * 0.7), cloud2)
for x, y in [(30, 9), (70, 7), (60, 15), (40, 17), (5, 30), (95, 34)]:
    p.add(sparkle(x, y, 2, 0.7), white)

def window(wx, wy, ww, wh):
    p.add(rect(wx - ww / 2 - 0.6, wy - 0.3, ww + 1.2, wh + 0.9), white)
    p.add(circ(wx, wy, ww / 2 + 0.6), white)
    gb = bline(glass, 3, 0, wy - ww / 2, 0, wy + wh)
    p.add(rect(wx - ww / 2, wy, ww, wh), band=gb)
    p.add(circ(wx, wy, ww / 2), band=gb)

def tower(x, top, w, bottom, roofc, roof_h, wins, flagc=None, vine=False):
    band = bline(wall, 4, x - w / 2, 0, x + w / 2, 0)
    p.add(rect(x - w / 2, top, w, bottom - top), band=band)
    if roof_h:
        rb = bline(roofc, 4 if roofc == roof else 3, x - w / 2 - 1.5, 0, x + w / 2 + 1.5, 0)
        p.add(polyp([(x - w / 2 - 1.6, top + 0.3), (x, top - roof_h), (x + w / 2 + 1.6, top + 0.3)]), band=rb)
        p.add(rect(x - w / 2 - 1.2, top - 0.2, w + 2.4, 1.6), gold + 2)
        ty = top - roof_h
        p.add(circ(x, ty, 1), gold + 1)
        if flagc is not None:
            p.dec(line([x, ty - 0.6, x, ty - 6.5], 0.45), "#B58A2E")
            p.add(polyp([(x + 0.2, ty - 6.5), (x + 5.5, ty - 5.2), (x + 0.2, ty - 3.7)]), flagc)
    for win in wins:
        window(*win)
    if vine:
        for k in range(9):
            vy = bottom - 2 - k * 2.6
            vx = x - w / 2 + 1.2 + 1.1 * math.sin(k * 1.3)
            p.add(ell(vx, vy, 1.5, 1, 35 if k % 2 else -35), hedge + k % 2)
            if k % 3 == 1: p.add(circ(vx + 0.6, vy - 0.4, 0.9), roses + (k // 3) % 2)

tower(36, 20, 8, 40, roof, 13, [(36, 26, 3, 4)], flag + 1)
tower(64, 20, 8, 40, roof, 13, [(64, 26, 3, 4)], flag + 1)
tower(50, 14, 14, 40, roof, 14, [(46, 20, 3, 5), (54, 20, 3, 5)], flag)
p.add(rect(41.5, 31, 17, 1.5), gold + 1)
for k in range(7):
    p.add(rect(42.3 + k * 2.5, 32.5, 0.9, 3), gold + 2)
p.add(rect(41.5, 35.5, 17, 1.3), gold + 1)
p.add(rect(27, 40, 46, 26), band=bline(wall, 3, 0, 40, 0, 66))
for k in range(12):
    p.add(rect(27 + k * 4, 37, 2.4, 3.2), wall + (k % 2))
p.add(heart(50, 47, 9), gold + 1)
p.add(heart(50, 47.2, 7), ruby)
p.dec(ell(47.6, 44.6, 1, 0.6, -30), "#FFD1DC")
for wx in (33, 67):
    window(wx, 46, 4, 6)
p.add(rect(42.4, 55, 15.2, 11), gold + 1)
p.add(circ(50, 55, 7.6), gold + 1)
p.add(rect(44, 55, 12, 11), band=bline(wood, 3, 44, 0, 56, 0))
p.add(circ(50, 55, 6), band=bline(wood, 3, 44, 0, 56, 0))
p.add(circ(53.6, 60, 0.8), gold)
tower(19, 30, 14, 66, roof, 18, [(19, 37, 4, 6), (19, 50, 4, 6)], flag, vine=True)
tower(81, 30, 14, 66, roof, 18, [(81, 37, 4, 6), (81, 50, 4, 6)], flag, vine=True)
tower(6, 44, 9, 66, teal, 11, [(6, 50, 3, 5)], flag + 1)
tower(94, 44, 9, 66, teal, 11, [(94, 50, 3, 5)], flag + 1)
p.add(blob([(-4, 66), (25, 64.5), (50, 66), (75, 64.5), (104, 66), (104, 104), (-4, 104)]), band=bline(grass, 3, 0, 66, 0, 100, 0.04))
p.add(blob([(-4, 67.5), (30, 66.5), (70, 66.5), (104, 67.5), (104, 77), (70, 78.5), (30, 78.5), (-4, 77)]), band=bline(water, 4, 0, 67, 0, 78, 0.05))
p.add(polyp([(43.5, 66), (56.5, 66), (59, 79), (41, 79)]), band=bline(wood, 3, 41, 0, 59, 0))
for k in range(1, 5):
    y = 66 + k * 2.6
    p.dec(line([43.5 - 2.5 * k / 5, y, 56.5 + 2.5 * k / 5, y], 0.4), "#6E4325")
for sx in (-1, 1):
    p.dec(line([50 + sx * 6.8, 56, 50 + sx * 9, 70], 0.4), "#7A6A5A")
# swan
p.add(ell(18, 73.5, 4.6, 2.4), white)
p.add(curve([(21, 73), (22.5, 70), (21.3, 67.6), (19.6, 68.4)], 1.4), white)
p.add(polyp([(19.2, 67.6), (17.2, 68.8), (19.4, 69.2)]), flag)
p.add(ell(17, 72.6, 2.6, 1.2, -10), cloud2)
p.dec(circ(20.2, 68.4, 0.35), INK)
for x, y in [(78, 72), (86, 74.5), (31, 75), (70, 75.5)]:
    p.add(ell(x, y, 2.6, 1.2), hedge)
    p.add(circ(x + 0.6, y - 0.3, 0.8), roses)
# stone path, in rows of stones that widen towards the front
for r in range(7):
    y = 81 + r * 3
    half = 9 + r * 1.6
    n = 3 + r // 2
    for k in range(n):
        x0 = 50 - half + (2 * half) * k / n
        x1 = 50 - half + (2 * half) * (k + 1) / n
        p.add(blob([(x0 + 0.5, y - 1.1), (x1 - 0.5, y - 1.1), (x1 - 0.3, y + 1.1), (x0 + 0.3, y + 1.1)], 3), stone + (r + k) % 2)
for side in (-1, 1):
    for k in range(6):
        bx = 50 + side * (22 + k * 5.6)
        by = 82 + (k % 2) * 1.5
        p.add(circ(bx, by, 4.3), hedge + (k % 3))
        for j in range(3):
            a = math.radians(-150 + j * 60)
            p.add(circ(bx + 2.6 * math.cos(a), by + 2.6 * math.sin(a), 1), roses + (k + j) % 2)
rnd = random.Random(11)
for k in range(14):
    x = rnd.choice([rnd.uniform(4, 34), rnd.uniform(66, 96)])
    y = rnd.uniform(89, 97)
    p.add(line([x, y + 3.5, x, y], 0.7), hedge + 2)
    p.add(ell(x + 1.1, y + 1.8, 1.2, 0.6, -30), hedge)
    p.add(polyp([(x - 1.4, y - 2.6), (x - 0.7, y - 1.4), (x, y - 2.8), (x + 0.7, y - 1.4), (x + 1.4, y - 2.6), (x + 1.3, y - 0.4), (x, y + 0.6), (x - 1.3, y - 0.4)]),
          [roses, roses + 1, flag + 1, gold + 1][k % 4])
for x, y, a in [(30, 30, -10), (72, 34, 15)]:
    for sx in (-1, 1):
        p.add(ell(x + 1.5 * sx, y - 0.7, 1.8, 2.3, 25 * sx + a), roses)
        p.add(ell(x + 1.3 * sx, y + 1.6, 1.2, 1.5, 40 * sx + a), gold)
    p.dec(line([x, y - 1.8, x, y + 2.2], 0.5), INK)
for x, y in [(8, 24), (12, 26.5), (88, 36), (92, 33.5)]:
    p.dec(line(flat(arc(x - 1, y, 1, 0.8, 200, 340, 6)) + flat(arc(x + 1, y, 1, 0.8, 200, 340, 6)), 0.4), "#5B5F7A")
pics.append(p)

# ---------- Princess Portrait ----------
p = Pic("portrait", "Princess Portrait", 6, 6, 800)
paper = p.pal("#FCE4EC", "#F7D0DE")
gold = p.pal("#FFE38A", "#FFC94A", "#E09F1F")
white = p.pal("#FFFFFF")
inner = p.pal("#E2F2FF", "#CFE8FF", "#BBDDFF")
hair = p.pal("#6E4A36", "#5B3A29", "#4A2E20")
skin = p.pal("#C98E6B")
blush = p.pal("#E8737F")
ruby = p.pal("#FF4F7B")
sapph = p.pal("#4F98D9")
emer = p.pal("#4FBF8A")
amet = p.pal("#A77BF3")
dress = p.pal("#EBC2F7", "#DBA2F0", "#C680E4", "#A961D0")
rose = p.pal("#FFC2D1", "#FF8FAD", "#E8507E")
leaf = p.pal("#9EDAA8", "#62B675", "#3F9353")
yel = p.pal("#FFD84D")
p.add(rect(0, 0, 100, 100), paper)
for a in range(-1, 18):
    for b in range(-1, 18):
        if (a + b) % 2: continue
        cx, cy = a * 6, b * 6
        if ((cx - 50) / 41) ** 2 + ((cy - 50) / 47) ** 2 < 0.8: continue
        if a % 2: p.add(polyp([(cx, cy - 6), (cx + 6, cy), (cx, cy + 6), (cx - 6, cy)]), paper + 1)
        p.add(circ(cx, cy, 1), white if a % 2 else yel)
for m in range(-8, 18):
    p.add(line([12 * m, 0, 12 * m + 100, 100], 0.8), gold + 1)
    p.add(line([12 * m, 0, 12 * m - 100, 100], 0.8), gold + 1)
for (rx, ry), c in [((40.5, 46.5), gold + 2), ((38.5, 44.5), gold + 1), ((36.4, 42.4), gold)]:
    p.add(ell(50, 50, rx, ry), c)
for k in range(48):
    t = 2 * math.pi * k / 48
    p.add(circ(50 + 38.5 * math.cos(t), 50 + 44.5 * math.sin(t), 0.95), white)
IN = ell(50, 50, 34.4, 40.4)
p.add(IN, band=bradial(inner, 3, 50, 42, 14, 40))
for x, y, R1 in [(24, 30, 2.6), (77, 28, 2.2), (22, 52, 1.8), (79, 50, 2.4), (30, 18, 1.6), (70, 16, 1.8)]:
    p.add(sparkle(x, y, R1, R1 * 0.33), white)
p.add(blob([(36, 32), (38, 22), (50, 17), (62, 22), (64, 32), (66, 44), (68, 58), (71, 72), (62, 76), (57, 63), (43, 63), (38, 76),
            (29, 72), (32, 58), (34, 44)]), hair + 1, inside=IN)
for sx in (-1, 1):
    for k in range(6):
        y = 46 + k * 5.2
        x = 50 + sx * (17 + 2.2 * math.sin(k * 1.7) + k * 0.9)
        p.add(circ(x, y, 3.6), hair + (k % 3), inside=IN)
p.add(rect(46, 52, 8, 14), skin)
p.add(blob([(20, 100), (24, 80), (33, 71), (42, 67.5), (50, 70), (58, 67.5), (67, 71), (76, 80), (80, 100)]),
      band=bline(dress, 4, 0, 68, 0, 92), inside=IN)
p.add(blob([(38, 68.5), (44, 64.8), (56, 64.8), (62, 68.5), (58.5, 72.5), (50, 75.5), (41.5, 72.5)]), skin)
for k in range(13):
    t = k / 12
    x = 37 + 26 * t
    y = 70.5 + 5.8 * math.sin(math.pi * t)
    p.add(circ(x, y, 1.7), white)
for sx in (-1, 1):
    p.add(ell(50 + sx * 21, 77, 8.5, 7, -25 * sx), dress, inside=IN)
    p.add(ell(50 + sx * 22.5, 77.5, 4.5, 3.6, -25 * sx), dress + 1, inside=IN)
    p.add(rect(50 + sx * 17 - 4, 84, 8, 1.8), gold + 1, inside=IN)
for y, c in [(83, ruby), (88, amet), (93, sapph)]:
    p.add(heart(50, y, 3.4), c)
for k in range(11):
    t = k / 10
    p.add(circ(42 + 16 * t, 61.5 + 5 * math.sin(math.pi * t), 0.85), white)
p.add(heart(50, 68.8, 3.4), ruby)
p.add(ell(50, 42, 12.6, 14), skin)
for sx in (-1, 1):
    p.add(circ(50 + sx * 12.3, 49.5, 1), gold + 1)
    p.add(ell(50 + sx * 12.3, 52, 0.9, 1.4), ruby)
p.add(blob([(37.2, 46), (36.6, 35), (41, 28.5), (50, 26.2), (59, 28.5), (63.4, 35), (62.8, 46), (61, 38.5), (56, 34.5), (49, 34),
            (43, 36.5), (39.5, 40.5)]), hair)
tiara = [(39.5, 29.6), (40, 22.8), (43, 26), (45, 19.5), (47.6, 24.5), (50, 13.5), (52.4, 24.5), (55, 19.5), (57, 26), (60, 22.8),
         (60.5, 29.6), (50, 27.4)]
p.add(polyp(tiara), gold + 1)
p.add(blob([(39.4, 28.4), (50, 26.2), (60.6, 28.4), (60.6, 30.4), (50, 28.4), (39.4, 30.4)], 3), gold + 2)
p.add(polyp(smooth([(50, 17.5), (52.2, 21.5), (50, 24), (47.8, 21.5)])), ruby)
for x, y, c in [(45, 22.5, sapph), (55, 22.5, sapph), (40.6, 25.6, emer), (59.4, 25.6, emer)]:
    p.add(circ(x, y, 1.15), c)
for x, y in [(50, 13.5), (45, 19.5), (55, 19.5), (40, 22.8), (60, 22.8)]:
    p.add(circ(x, y, 0.9), white)
flower(p, 63.5, 33, 1.5, 1.8, [rose + 1], yel, 1.1)
flower(p, 66.5, 38.5, 1.2, 1.5, [rose], yel, 0.9)
p.add(ell(61.5, 37.5, 1.6, 0.8, 40), leaf + 2)
for sx in (-1, 1):
    p.add(ell(50 + sx * 7.6, 48.6, 2.5, 1.6), blush)
    ex = 50 + sx * 5.2
    p.dec(ell(ex, 43, 1.9, 2.6), INK)
    p.dec(circ(ex - 0.6, 42, 0.75), "#FFFFFF")
    p.dec(circ(ex + 0.6, 44.2, 0.35), "#FFFFFF")
    for a in (0.5, 0.75):
        q = math.radians(-90 + sx * 90 * a)
        p.dec(line([ex + 1.8 * math.cos(q), 43 + 2.5 * math.sin(q), ex + 3.2 * math.cos(q), 43 + 3.9 * math.sin(q)], 0.4), INK)
    p.dec(line(flat(arc(ex, 40.2, 2.4, 1.1, 200, 340, 6)), 0.5), "#4A2E20")
p.dec(line(flat(arc(50, 46.6, 0.9, 0.6, 20, 160, 5)), 0.45), "#8A5A40")
p.dec(line(flat(arc(50, 49.2, 2.6, 1.9, 25, 155, 8)), 0.65), "#9C3B4E")
def rosette(x, y, r):
    for a in (210, 330):
        q = math.radians(a + (x + y) * 7)
        p.add(ell(x + r * 1.15 * math.cos(q), y + r * 1.15 * math.sin(q), r * 0.9, r * 0.45, a + (x + y) * 7), leaf + (0 if a == 210 else 1))
    p.add(circ(x, y, r), rose)
    p.add(circ(x, y, r * 0.66), rose + 1)
    p.add(circ(x, y, r * 0.33), rose + 2)
for x, y in [(6, 6), (94, 6), (6, 94), (94, 94)]:
    rosette(x, y, 5)
for x, y, r in [(41, 95.5, 3), (50, 96.5, 3.6), (59, 95.5, 3)]:
    rosette(x, y, r)
for sx in (-1, 1):
    p.add(ell(50 + sx * 5.4, 4.8, 5.2, 2.9, 18 * sx), rose + 1)
    p.add(polyp([(50 + sx * 1, 5.5), (50 + sx * 5.5, 12), (50 + sx * 3.2, 11.5), (50 + sx * 2.6, 13.8)]), rose + 1)
p.add(circ(50, 5, 1.9), rose + 2)
pics.append(p)
