"""Princess pictures, set C: a slipper, a unicorn face, a jewel box, a tower, a throne room and a rose window."""
import math, random, sys
from shapes import *
from royal import *

pics = []

# ---------- Sparkly Slipper ----------
p = Pic("slipper", "Sparkly Slipper", 1, 20, 240)
bg = p.pal("#EFE4FF")
shoe = p.pal("#7EC8FF")
gold = p.pal("#FFC94A")
cush = p.pal("#FF8FB8")
white = p.pal("#FFFFFF")
purple = p.pal("#B77BF0")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, r1 in [(14, 16, 8.5, 2.8), (88, 60, 6, 2.2), (54, 15, 7, 2.6), (12, 44, 6.5, 2.4)]:
    p.add(sparkle(x, y, R1, r1), gold)
p.add(blob([(5, 70), (30, 66), (50, 67.5), (70, 66), (95, 70), (97, 82), (95, 94), (70, 97), (50, 95.5), (30, 97), (5, 94), (3, 82)]), cush)
for x, y in [(5, 70), (95, 70), (5, 94), (95, 94)]:
    p.add(circ(x, y, 4.2), gold)
for x, y in [(30, 84), (70, 84)]:
    p.add(circ(x, y, 3), purple)
# the heel, then the shoe on top of it
p.add(polyp([(77, 46), (87, 42), (84.5, 70), (81, 70)]), gold)
p.add(blob([(11, 64), (10, 58), (15, 52.5), (25, 48.5), (37, 46.5), (46, 46.5), (58, 43.5), (70, 37), (79, 29.5), (85, 26.5), (90, 29),
            (89.5, 37), (86, 44), (78, 47.5), (66, 52.5), (53, 59), (41, 64.5), (27, 67), (16, 67)]), shoe)
p.add(blob([(46.5, 47.5), (58, 44.5), (70, 38.5), (79.5, 31.5), (85, 30), (83.5, 35), (75, 41), (62, 47.5), (50, 50.5)], 4), cush)
p.add(curve([(12.5, 65), (27, 67.6), (41, 65), (53, 59.6), (66, 53), (78, 48), (87.5, 44.5)], 4.4), gold)
for x, y, r in [(18, 58, 2.8), (27, 55, 3.2), (38, 56, 2.8), (63, 50.5, 2.8)]:
    p.add(circ(x, y, r), white)
# bow on the toe
for sx in (-1, 1):
    p.add(ell(34 + sx * 7, 45.5, 7.5, 4.6, sx * 18), purple)
p.add(circ(34, 46, 3.6), cush)
p.dec(ell(52, 53.5, 4.5, 1.4, -25), "#FFFFFF")
for x, y in [(27, 87), (73, 87)]:
    p.dec(line([x - 1.4, y - 1.4, x + 1.4, y + 1.4], 0.5), "#C9578A")
    p.dec(line([x - 1.4, y + 1.4, x + 1.4, y - 1.4], 0.5), "#C9578A")
pics.append(p)

# ---------- Unicorn Face ----------
p = Pic("unicorn-face", "Unicorn Face", 2, 19, 240)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
ltpink = p.pal("#FFD1E3")
pink = p.pal("#FF8FB8")
purple = p.pal("#C9A7F5")
mint = p.pal("#9EE6C4")
yel = p.pal("#FFD84D")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r in [(10, 14, 5), (17, 10, 6), (24, 14, 5), (80, 10, 5), (87, 7, 6), (93, 11, 5)]:
    p.add(circ(x, y, r), white)
for x, y in [(9, 42), (91, 40)]:
    p.add(star(x, y, 5, 2.2), yel)
mane = [pink, purple, mint, yel]
# side mane, behind the head
for sx in (-1, 1):
    for k, (dx, y, rx, ry) in enumerate([(19, 35, 8.5, 10), (24.5, 49, 9, 10.5), (25.5, 63, 10.5, 10.5), (25.5, 77, 10.5, 10.5), (25, 92, 9.5, 11)]):
        p.add(ell(50 + sx * dx, y, rx, ry, sx * 15), mane[(k + (sx > 0)) % 4])
# neck and head
p.add(polyp([(35, 64), (65, 64), (72, 101), (28, 101)]), white)
for sx in (-1, 1):
    p.add(polyp([(50 + sx * 14, 36), (50 + sx * 25, 13), (50 + sx * 26, 40)]), white)
    p.add(polyp([(50 + sx * 17, 33), (50 + sx * 23.6, 19), (50 + sx * 23.4, 36)]), ltpink)
p.add(ell(50, 52, 21, 25), white)
p.add(ell(50, 74, 15.5, 11), ltpink)
for sx in (-1, 1):
    p.add(ell(50 + sx * 15, 62, 4, 3), pink)
# forelock and horn
for k, (x, y, rx, ry, a) in enumerate([(41, 33, 6.5, 5, -20), (50, 30, 6.5, 5, 0), (59, 33, 6.5, 5, 20)]):
    p.add(ell(x, y, rx, ry, a), mane[k + 1])
p.add(polyp([(44.5, 29), (55.5, 29), (50, 4)]), yel)
for x, y, c in [(34, 26, pink), (66, 26, purple)]:
    flower(p, x, y, 3, 3.5, [c], yel, 2.4)
for sx in (-1, 1):
    p.dec(ell(50 + sx * 9.5, 51, 2.8, 3.8), INK)
    p.dec(circ(50 + sx * 9.5 - 0.9, 49.6, 1.1), "#FFFFFF")
    for k in range(3):
        a = math.radians(-120 + k * 30) if sx < 0 else math.radians(-60 - k * 30)
        x0, y0 = 50 + sx * 9.5 + 2.6 * math.cos(a), 51 + 3.6 * math.sin(a)
        p.dec(line([x0, y0, x0 + 1.8 * math.cos(a), y0 + 1.8 * math.sin(a)], 0.6), INK)
    p.dec(ell(50 + sx * 5.5, 72.5, 1.1, 1.8, sx * 30), "#C9578A")
p.dec(line(flat(arc(50, 76.5, 4, 2.6, 20, 160, 8)), 0.7), "#C9578A")
for t in (0.32, 0.55, 0.76):
    y = 29 - 25 * t
    w = 5.5 * (1 - t)
    p.dec(line([50 - w, y + 1, 50 + w, y - 1], 0.6), "#D9A21F")
pics.append(p)

# ---------- Jewel Box ----------
p = Pic("jewel-box", "Jewel Box", 3, 11, 480)
wall = p.pal("#EDE3FF")
cloth = p.pal("#FFD3E6")
box = p.pal("#B77BF0")
lining = p.pal("#FF8FB8")
gold = p.pal("#FFC94A")
pearl = p.pal("#FFFFFF")
ruby = p.pal("#FF4F7B")
sapph = p.pal("#4FA8F0")
emer = p.pal("#3CC48A")
mirror = p.pal("#CDEFFF")
def gem(x, y, s, c):
    p.add(polyp([(x - s, y - 0.25 * s), (x - 0.55 * s, y - 0.8 * s), (x + 0.55 * s, y - 0.8 * s), (x + s, y - 0.25 * s), (x, y + s)]), c)
p.add(rect(0, 0, 100, 100), wall)
for x, y, R1, r1 in [(10, 12, 6, 1.8), (90, 16, 5.5, 1.7), (11, 42, 4.5, 1.4), (89, 44, 4.5, 1.4)]:
    p.add(sparkle(x, y, R1, r1), gold)
p.add(rect(0, 66, 100, 34), cloth)
for k in range(5):
    p.add(heart(10 + k * 20, 95, 7), lining if k % 2 else pearl)
# lid, propped open behind the box
p.add(blob([(20, 52), (22, 22), (30, 13.5), (50, 11), (70, 13.5), (78, 22), (80, 52)], 4), box)
p.add(blob([(25, 51), (26.5, 24.5), (33, 17.5), (50, 15.5), (67, 17.5), (73.5, 24.5), (75, 51)], 4), lining)
p.add(ell(50, 32, 14.5, 12), gold)
p.add(ell(50, 32, 12, 9.6), mirror)
for x in (31, 69):
    p.add(heart(x, 43, 5), box)
# jewels heaped inside
for x, y, r, c in [(29, 50, 3, ruby), (36, 48.5, 3.2, emer), (43.5, 49.5, 3, sapph), (57, 49, 3.2, ruby), (64.5, 48.5, 3, emer),
                   (71, 50, 3, sapph), (50, 47.5, 3.6, pearl)]:
    p.add(circ(x, y, r), c)
p.add(polyp([(44.5, 46), (44, 39.5), (47.2, 42.2), (50, 37.4), (52.8, 42.2), (56, 39.5), (55.5, 46)]), gold)
p.add(circ(50, 43.4, 1.3), ruby)
# the box
p.add(rect(18, 52, 64, 31), box)
p.add(rect(17, 51, 66, 5), gold)
p.add(rect(17, 79.5, 66, 4), gold)
for x in (21, 79):
    p.add(circ(x, 86, 3), gold)
p.add(circ(50, 64, 5.4), gold)
# a pearl necklace and a gold chain with a ruby heart, hanging over the front
for k in range(11):
    t = k / 10
    x = 27 + 20 * t
    y = 55 + 14 * math.sin(math.pi * t)
    p.add(circ(x, y, 1.8), pearl)
for k in range(10):
    t = k / 9
    x = 56 + 18 * t
    y = 55 + 15 * math.sin(math.pi * t)
    p.add(circ(x, y, 1.5), gold)
p.add(heart(65, 74, 6), ruby)
# rings and loose gems on the cloth
for x, y, c in [(10, 79, sapph), (90, 81, emer)]:
    p.add({"ring": [x, y, 4.2, 1.9]}, gold)
    gem(x, y - 6, 2.8, c)
for x, y, s2, c in [(32, 89, 3.2, emer), (44, 86, 2.8, sapph), (58, 90, 3, ruby), (78, 90, 2.8, sapph), (22, 72, 2.6, ruby)]:
    gem(x, y, s2, c)
for x, y in [(37, 92), (52, 86.5), (70, 87), (15, 88), (86, 72)]:
    p.add(circ(x, y, 1.8), pearl)
p.dec(polyp([(48.8, 66.5), (51.2, 66.5), (50.6, 63.4), (49.4, 63.4)]), INK)
p.dec(circ(50, 63, 1.3), INK)
for x, y, a in [(44, 26, 0), (47, 23, 0)]:
    p.dec(line([x - 1.6, y + 1.6, x + 1.6, y - 1.6], 0.7), "#FFFFFF")
p.dec(line([42, 32, 49, 25], 0.9), "#FFFFFF")
for x, y in [(36, 48.5), (57, 49), (71, 50), (29, 50), (43.5, 49.5), (64.5, 48.5)]:
    p.dec(circ(x - 1, y - 1, 0.7), "#FFFFFF")
pics.append(p)

# ---------- The Tall Tower ----------
p = Pic("tall-tower", "The Tall Tower", 4, 9, 480)
sky = p.pal("#BFE6FF", "#E6F6FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFE27A")
hill = p.pal("#B8E39A", "#8BCF69")
stone = p.pal("#ECE4F2", "#CFC2DE")
roof = p.pal("#8C7AE0", "#6E5BC9")
pink = p.pal("#FF7FA8")
room = p.pal("#5B4F8F")
hair = p.pal("#7A3E26", "#A85A34")
skin = p.pal("#C68A62")
dress = p.pal("#2FB5A0")
vine = p.pal("#3F9353")
leaf = p.pal("#7CCB6A")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 0, 0, 70, 0.04))
p.add(circ(14, 14, 7.5), yel)
for x, y, r in [(76, 12, 4.5), (82, 9, 5.5), (88, 12, 4.5), (12, 42, 4), (18, 39, 5), (24, 42, 4), (86, 46, 3.5), (91, 43.5, 4.5), (96, 46, 3.5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 76), (20, 68), (44, 72), (70, 67), (104, 71), (104, 104), (-4, 104)]), hill)
p.add(blob([(-4, 88), (24, 83), (52, 86), (78, 82), (104, 85), (104, 104), (-4, 104)]), hill + 1)
# the tower
p.add(polyp([(37, 20), (67, 20), (70, 101), (34, 101)]), stone)
rnd = random.Random(7)
for x, y in [(40, 58), (64, 56), (42, 70), (51, 63), (65, 72), (39, 82), (49, 77), (63, 84), (44, 92), (55, 96), (66, 94), (41, 28), (63, 28),
             (40, 44), (64, 44)]:
    w = 7 + rnd.uniform(-0.6, 0.8)
    p.add(blob([(x - w / 2, y - 1.8), (x + w / 2, y - 1.8), (x + w / 2, y + 1.8), (x - w / 2, y + 1.8)], 3), stone + 1)
p.add(polyp([(30, 16), (74, 16), (52, -3)]), band=bline(roof, 2, 30, 0, 74, 0))
p.add(rect(33, 15, 38, 6), stone + 1)
# the window and the princess
W = lambda pts: [(52 + x, 33 + y) for x, y in pts]
p.add(circ(52, 33, 10.5), stone + 1)
p.add(rect(41.5, 33, 21, 18), stone + 1)
p.add(circ(52, 33, 8.5), room)
p.add(rect(43.5, 33, 17, 17), room)
p.add(blob(W([(-5.8, 14), (-5.5, 2), (0, -3.2), (5.5, 2), (5.8, 14)]), 4), hair)
p.add(blob(W([(-7.6, 17.5), (-6.2, 12.6), (0, 11.2), (6.2, 12.6), (7.6, 17.5)]), 3), dress)
p.add(circ(52, 39, 4.6), skin)
p.add(blob(W([(-4.7, 5.8), (-4, 2), (0, 0.2), (4, 2), (4.7, 5.8), (2.5, 3.4), (-1, 3.7), (-3, 3)]), 4), hair)
p.add(polyp(W([(-3.4, 1.2), (-3.6, -2), (-1.7, -0.6), (0, -3.2), (1.7, -0.6), (3.6, -2), (3.4, 1.2)])), yel)
p.add(rect(41, 49.5, 22, 3.6), stone + 1)
for x in (47, 57):
    p.add(ell(x, 49.3, 2.6, 1.5), skin)
# the very long braid, with flowers in it
braid = []
for k in range(14):
    y = 52 + k * 3.05
    x = 60.5 + 1.2 * math.sin(k * 0.55)
    braid.append((x, y))
p.add(ell(58.6, 46.5, 2.2, 3, -20), hair)
for k, (x, y) in enumerate(braid):
    p.add(ell(x - 1.15, y, 2.4, 1.6, 35), hair)
    p.add(ell(x + 1.15, y + 1.5, 2.4, 1.6, -35), hair + 1)
for k in (2, 6, 10):
    x, y = braid[k]
    p.add(circ(x, y + 0.8, 1.6), pink if k != 6 else yel)
x, y = braid[-1]
p.add(ell(x, y + 5.5, 2.6, 3.2), hair + 1)
for sx in (-1, 1):
    p.add(ell(x + sx * 2.2, y + 2.4, 2.2, 1.4, sx * 25), pink)
p.add(circ(x, y + 2.4, 1.1), pink)
# vines with leaves and flowers
vines = [[(35, 101), (37.5, 88), (35.5, 74), (38.5, 62), (36.5, 50), (39, 38)], [(69, 101), (66.5, 90), (68.5, 78), (66, 66)]]
for pts in vines:
    sm = smooth(pts, False, 6)
    for k in range(3, len(sm) - 1, 4):
        x0, y0 = sm[k]
        sd = -1 if (k // 4) % 2 else 1
        p.add(ell(x0 + sd * 2.6, y0, 2.8, 1.75, sd * 25), leaf)
    for k in range(6, len(sm) - 1, 9):
        x0, y0 = sm[k]
        flower(p, x0, y0, 1.4, 1.7, [pink], yel, 1.15)
# flowers and bushes on the grass
for x, y, r in [(26, 92, 5), (20, 95, 4.5), (78, 93, 5), (84, 96, 4.5)]:
    p.add(circ(x, y, r), vine)
for x, y, c in [(6, 92, pink), (12, 84, yel), (90, 86, pink), (95, 95, yel), (30, 84, yel), (76, 85, pink), (8, 98, yel)]:
    flower(p, x, y, 1.6, 2, [c], white if c == yel else yel, 1.1)
for x, y, c in [(22, 60, pink), (84, 30, yel)]:
    for sx in (-1, 1):
        p.add(ell(x + 1.7 * sx, y - 0.7, 1.9, 2.4, 25 * sx), c)
    p.dec(line([x, y - 2, x, y + 2], 0.5), INK)
for x, y in [(24, 22), (29, 26), (80, 28)]:
    p.dec(line(flat(arc(x - 1.2, y, 1.2, 0.9, 200, 340, 6)) + flat(arc(x + 1.2, y, 1.2, 0.9, 200, 340, 6)), 0.45), "#4E5A7A")
for sx in (-1, 1):
    p.dec(ell(52 + sx * 1.7, 39.2, 0.6, 0.85), INK)
    p.dec(ell(52 + sx * 2.9, 40.8, 0.9, 0.55), "#E8707A")
p.dec(line(flat(arc(52, 41.2, 1.1, 0.8, 20, 160, 6)), 0.35), "#8A3A3A")
for pts in vines:
    p.dec(curve(pts, 0.8), "#3F8A4E")
pics.append(p)

# ---------- Throne Room ----------
p = Pic("throne-room", "Throne Room", 5, 8, 600)
wall = p.pal("#FFF0E6", "#FCE0E4", "#F5CCDA")
floor = p.pal("#F6EBDA", "#DCC6A6")
col = p.pal("#FFFFFF", "#ECE6F5", "#D3CAE6")
gold = p.pal("#FFE38A", "#FFC94A", "#E09F1F")
velvet = p.pal("#E8394D", "#B5222F")
step = p.pal("#E2D8F2", "#C8B9E2")
banner = p.pal("#5B78E0", "#3E58BF")
drape = p.pal("#B77BF0", "#9257D6")
hair = p.pal("#2A1F2D")
skin = p.pal("#8D5A3B")
blush = p.pal("#D06C80")
gem = p.pal("#5EC4F0")
dress = p.pal("#FFE0EC", "#FFB3CF", "#F06A9B")
flame = p.pal("#FFAA3B")
crystal = p.pal("#CDEFFF")
leaf = p.pal("#6DC17B", "#3F9555")
p.add(rect(0, 0, 100, 78), band=bradial(wall, 3, 50, 44, 12, 62, 0.03))
p.add(rect(0, 76, 100, 24), floor)
rows = [76, 79.5, 84, 90, 100]
X = lambda xb, y: 50 + (xb - 50) * (y - 30) / 70
for i in range(4):
    y0, y1 = rows[i], rows[i + 1]
    for k in range(-5, 5):
        if (i + k) % 2: continue
        a, b = 50 + 15 * k, 50 + 15 * (k + 1)
        p.add(polyp([(X(a, y0), y0), (X(b, y0), y0), (X(b, y1), y1), (X(a, y1), y1)]), floor + 1)
# swags along the top
for k in range(4):
    x0, x1 = k * 25, (k + 1) * 25
    p.add(blob([(x0 - 1, -2), (x1 + 1, -2), (x1 + 1, 2), (x0 + 0.75 * 25, 8.5), ((x0 + x1) / 2, 10), (x0 + 0.25 * 25, 8.5), (x0 - 1, 2)], 4), drape + k % 2)
# columns
for cx in (8, 92):
    p.add(rect(cx - 4, 12, 8, 64), band=bline(col, 3, cx - 4, 0, cx + 4, 0))
    p.add(rect(cx - 6, 8.5, 12, 4), gold + 1)
    p.add(rect(cx - 6, 73, 12, 5), col + 2)
    for sx in (-1, 1):
        p.add(circ(cx + sx * 5.2, 13.6, 1.8), gold + 1)
    p.add(rect(cx - 6, 72, 12, 1.8), gold + 1)
# banners
for bx in (24, 76):
    p.add(polyp([(bx - 6.5, 14), (bx + 6.5, 14), (bx + 6.5, 54), (bx, 48.5), (bx - 6.5, 54)]), band=bline(banner, 2, bx - 6.5, 0, bx + 6.5, 0))
    p.add(polyp([(bx - 6.5, 47), (bx, 41.5), (bx + 6.5, 47), (bx + 6.5, 50), (bx, 44.5), (bx - 6.5, 50)]), gold + 1)
    p.add(polyp([(bx - 4.5, 29), (bx - 5, 22), (bx - 2.2, 24.6), (bx, 19.6), (bx + 2.2, 24.6), (bx + 5, 22), (bx + 4.5, 29)]), gold + 1)
    p.add(heart(bx, 36, 7), dress + 1)
    p.add(rect(bx - 9, 12.4, 18, 2), gold + 2)
    for sx in (-1, 1):
        p.add(circ(bx + sx * 9.5, 13.4, 1.6), gold + 1)
# vases of roses
for vx in (18.5, 81.5):
    for x, y, r in [(-4, 64, 3), (4, 64, 3), (0, 61, 3.2), (-2.5, 57.5, 2.8), (2.5, 57.5, 2.8)]:
        p.add(circ(vx + x, y, r), leaf)
    for x, y, r, c in [(-3.4, 63, 2, velvet), (3.4, 63, 2, dress + 2), (0, 59.4, 2.1, dress + 1), (-1.4, 55.6, 1.8, velvet), (2.4, 55.8, 1.7, dress + 2)]:
        p.add(circ(vx + x, y, r), c)
    for sx in (-1, 1):
        p.add(ell(vx + sx * 4.6, 66.4, 2, 1.1, sx * 30), leaf + 1)
    p.add(blob([(vx - 3, 66.5), (vx + 3, 66.5), (vx + 2.2, 69), (vx + 5, 73.5), (vx + 3.8, 78.5), (vx - 3.8, 78.5), (vx - 5, 73.5), (vx - 2.2, 69)], 4), gem)
    p.add(rect(vx - 4.8, 72, 9.6, 2), gold + 1)
# chandelier
p.add(curve([(36, 7.5), (39, 12), (45, 13.3), (50, 12), (55, 13.3), (61, 12), (64, 7.5)], 1.6), gold + 1)
p.add(ell(50, 12.4, 4.6, 2.6), gold + 1)
for x, y in [(36, 7.5), (43, 10.5), (57, 10.5), (64, 7.5)]:
    p.add(rect(x - 1.2, y - 4, 2.4, 4), col)
    p.add(ell(x, y - 5.6, 1.4, 2), flame)
    p.add(ell(x, y + 0.3, 2.2, 1), gold + 2)
for x, y in [(40.5, 16), (46, 17.2), (54, 17.2), (59.5, 16)]:
    p.add(polyp([(x, y - 1.8), (x + 1.2, y), (x, y + 2), (x - 1.2, y)]), crystal)
# the throne on its steps
p.add(blob([(33, 71), (33, 36), (36.5, 27), (42.5, 22), (50, 20), (57.5, 22), (63.5, 27), (67, 36), (67, 71)], 4), gold + 1)
p.add(blob([(36.2, 64), (36.2, 37), (39, 29.5), (44, 25.4), (50, 23.6), (56, 25.4), (61, 29.5), (63.8, 37), (63.8, 64)], 4), velvet)
for sx in (-1, 1):
    p.add(rect(50 + sx * 16.5 - 3.5, 55, 7, 12), velvet + 1)
    p.add(ell(50 + sx * 16.5, 54.5, 4.4, 2.6), gold + 1)
    p.add(rect(50 + sx * 16.5 - 3.5, 66.5, 7, 3), gold + 2)
p.add(rect(35, 62, 30, 8), velvet + 1)
p.add(rect(32, 69, 36, 2.6), gold + 2)
p.add(rect(24, 76, 52, 5), step + 1)
p.add(rect(28, 71.4, 44, 4.8), step)
# the carpet, down the steps
p.add(polyp([(42, 71.4), (58, 71.4), (58, 81), (66, 101), (34, 101), (42, 81)]), velvet)
for sx in (-1, 1):
    p.add(line([50 + sx * 6.5, 71.4, 50 + sx * 6.5, 81, 50 + sx * 14.2, 101], 1.7), gold + 1)
for y, s2 in [(88, 4.6), (96, 5.4)]:
    p.add(heart(50, y, s2), gold)
# the princess, her long hair behind her
s7 = 0.7
p.add(polyp([(50 - 8.5 * s7, 24 + 29 * s7), (50 + 8.5 * s7, 24 + 29 * s7), (50 + 9 * s7, 24 + 37.5 * s7), (50 - 9 * s7, 24 + 37.5 * s7)]), hair)
princess(p, 50, 24, s7, dict(hair=hair, skin=skin, blush=blush, crown=gold, gem=gem, pearl=col, dress=dress + 1, dress2=dress,
                             dress3=dress + 2, sleeve=dress, ribbon=drape, shoe=drape))
for cx in (8, 92):
    for dx in (-2, 0, 2):
        p.dec(line([cx + dx, 16, cx + dx, 70], 0.35), "#BDB3D6")
p.dec(line([49, -1, 49, 10], 0.8), "#C98A1A")
p.dec(line([47.6, 11.6, 52.4, 11.6], 0.45), "#FFF6C8")
p.dec(circ(50, 21.8, 1.1), "#B5222F")
pics.append(p)

# ---------- Unicorn Rose Window ----------
p = Pic("unicorn-window", "Unicorn Rose Window", 6, 6, 800)
stone = p.pal("#EFE9F5", "#DDD3E8", "#C7BAD9")
gold = p.pal("#FFE38A", "#FFC94A", "#E09F1F")
blue = p.pal("#CFEAFF", "#8EC5FF", "#5E9EF0")
lav = p.pal("#E6DAFF", "#C9A7F5", "#9E7BE0")
pink = p.pal("#FFD6E6", "#FF9EC4", "#F06A9B")
mint = p.pal("#C8F2E0", "#7ED9B5", "#45B98F")
yel = p.pal("#FFF3B0", "#FFE066")
orange = p.pal("#FFB36B")
ruby = p.pal("#E8394D")
night = p.pal("#4A55B8", "#36409A", "#283078")
white = p.pal("#FFFFFF")
coat2 = p.pal("#ECE7F7")
teal = p.pal("#5ED1C8")
peach = p.pal("#FFCFB3")
coral = p.pal("#FF6F6F")
C = (50, 50)
def rad(a, pts):
    """Points given as (distance from the centre, sideways offset) along the direction a."""
    u, v = (math.cos(math.radians(a)), math.sin(math.radians(a))), (-math.sin(math.radians(a)), math.cos(math.radians(a)))
    return [(C[0] + r * u[0] + t * v[0], C[1] + r * u[1] + t * v[1]) for r, t in pts]
p.add(rect(0, 0, 100, 100), band=bradial(stone, 3, 50, 50, 48, 70, 0.03))
for cx, cy in [(0, 0), (100, 0), (0, 100), (100, 100)]:
    hx, hy = cx + (8.5 if cx == 0 else -8.5), cy + (8.5 if cy == 0 else -8.5)
    p.add(heart(hx, hy, 9), pink + 1)
    for dx, dy in [(14, 3.6), (3.6, 14)]:
        x, y = cx + (dx if cx == 0 else -dx), cy + (dy if cy == 0 else -dy)
        p.add(star(x, y, 2.8, 1.25), yel + 1)
# the frame
p.add(circ(50, 50, 48.8), gold + 2)
p.add(circ(50, 50, 47.2), gold + 1)
# outer ring: sixteen round panes with stars and hearts
p.add(circ(50, 50, 45.4), blue + 1)
for k in range(16):
    a = -90 + k * 22.5
    x, y = at(50, 50, 40.6, a)
    if k % 2 == 0:
        p.add(circ(x, y, 4.5), pink + 1 if k % 4 == 0 else mint + 2)
        p.add(star(x, y, 2.9, 1.3), yel + 1)
    else:
        warm = (k // 2) in (1, 2, 5, 6)
        p.add(circ(x, y, 4.5), peach if warm else lav + 1)
        p.add(heart(x, y, 4.4, deg=a + 90), coral if warm else pink)
    x, y = at(50, 50, 43.4, a + 11.25)
    p.add(circ(x, y, 1.6), yel)
    x, y = at(50, 50, 38.2, a + 11.25)
    p.add(circ(x, y, 1.5), teal)
p.add({"ring": [50, 50, 35.6, 2.4]}, gold + 1)
# middle ring: eight pointed panes
p.add(circ(50, 50, 34.4), lav)
for k in range(8):
    a = -90 + k * 45
    pts = [(24.5, 0), (25.6, -3.2), (28.5, -5.6), (32, -5.4), (34.2, -2.4), (34.6, 0), (34.2, 2.4), (32, 5.4), (28.5, 5.6), (25.6, 3.2)]
    outer, inner = [(mint + 1, mint), (pink + 2, pink), (lav + 2, blue), (pink + 2, pink)][k % 4]
    p.add(blob(rad(a, pts), 4), outer)
    p.add(blob(rad(a, [(26.6, 0), (27.6, -2.5), (29.6, -3.8), (32, -3.4), (33, 0), (32, 3.4), (29.6, 3.8), (27.6, 2.5)]), 4), inner)
    x, y = at(50, 50, 29.8, a)
    if k % 2 == 0:
        p.add(star(x, y, 2.6, 1.15), yel + 1)
    else:
        p.add(heart(x, y, 4.2, deg=a + 90), ruby)
    x, y = at(50, 50, 31.4, a + 22.5)
    p.add(circ(x, y, 2.4), blue + 2 if k in (0, 2, 5, 7) else orange)
    x, y = at(50, 50, 26.6, a + 22.5)
    p.add(circ(x, y, 1.4), yel + 1)
p.add({"ring": [50, 50, 23.8, 2.4]}, gold + 1)
# the middle: two unicorns nose to nose under a heart
med = circ(50, 50, 22.6)
p.add(med, band=bradial(night, 3, 50, 50, 4, 22, 0.04))
for x, y in [(36, 36), (64, 36), (31, 46), (69, 46), (44, 33), (56, 33), (50, 63)]:
    p.add(star(x, y, 1.6, 0.75), gold)
for x, y, r, c in [(34, 70, 6, 0), (42, 68.5, 5.5, 1), (50, 69.5, 5.5, 0), (58, 68.5, 5.5, 1), (66, 70, 6, 0), (28, 66, 4.5, 1), (72, 66, 4.5, 1)]:
    p.add(circ(x, y, r), [blue, lav][c], inside=med)
n0 = len(p.shapes)
for cx, d in [(37.3, 1), (62.7, -1)]:
    unicorn(p, cx, 56.5, 0.5, dict(coat=white, coat2=coat2, hoof=gold + 1, horn=gold + 1, blush=pink + 1,
                                     mane=[pink + 1, lav + 1, blue + 1, mint + 1, yel + 1]), d=d)
for sh in p.shapes[n0:]:
    sh["in"] = med
p.add(heart(50, 38, 6), ruby)
pics.append(p)
