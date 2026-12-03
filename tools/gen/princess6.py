"""Princess pictures, set D: a little castle, a ball gown, a ballerina, a bedroom, a snow palace and a unicorn meadow."""
import math, random, sys
from shapes import *
from royal import *

pics = []

# ---------- Little Castle ----------
p = Pic("little-castle", "Little Castle", 2, 17, 240)
sky = p.pal("#D4F0FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
pink = p.pal("#FFB8D4")
roof = p.pal("#B77BF0")
door = p.pal("#FF6FA5")
grass = p.pal("#A8E07E")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(13, 13, 7.5), yel)
for x, y, r in [(45, 13, 5), (52, 8.5, 6.5), (60, 13, 5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 84), (30, 80), (64, 83), (104, 79), (104, 104), (-4, 104)]), grass)
for x in (25, 75):
    p.add(rect(x - 9, 38, 18, 46), pink)
    p.add(polyp([(x - 12, 38.5), (x, 13), (x + 12, 38.5)]), roof)
    p.dec(line([x, 13.5, x, 4], 0.9), "#6B5A8E")
    p.add(polyp([(x, 4), (x + 9, 6.8), (x, 9.6)]), door if x < 50 else yel)
    p.add(rect(x - 3.2, 50, 6.4, 8), yel)
    p.add(circ(x, 50, 3.2), yel)
p.add(rect(34, 50, 32, 34), pink)
for k in range(5):
    p.add(rect(34 + k * 7, 44, 4, 6.5), pink)
p.add(rect(43, 70, 14, 14), door)
p.add(circ(50, 70, 7), door)
p.add(heart(50, 57.5, 9), yel)
for x, c in [(8, door), (16, yel), (88, door), (95, yel)]:
    p.add(circ(x, 92, 3.4), c)
    p.add(circ(x, 92, 1.4), yel if c == door else door)
p.dec(circ(53.5, 76, 0.9), "#7A2E58")
for x in (34, 66):
    p.dec(line([x, 50.4, x, 83.6], 0.5), "#E07AA6")
pics.append(p)

# ---------- Ball Gown ----------
p = Pic("ball-gown", "Ball Gown", 2, 17, 240)
wall = p.pal("#EFE6FF")
floor = p.pal("#F3D9A4")
gold = p.pal("#FFC94A")
pink = p.pal("#FF8FB8")
light = p.pal("#FFD1E3")
purple = p.pal("#B77BF0")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), wall)
p.add(rect(0, 86, 100, 14), floor)
p.add(ell(50, 92, 15, 3.4), gold)
p.add(rect(48.4, 78, 3.2, 14), gold)
skirt = blob([(43, 45), (57, 45), (66, 58), (77, 70), (84, 81), (50, 84), (16, 81), (23, 70), (34, 58)])
p.add(skirt, pink)
p.add(blob([(46, 46), (54, 46), (60, 62), (63, 81), (50, 83), (37, 81), (40, 62)]), light)
for k in range(8):
    p.add(circ(19.5 + k * 8.7, 81.5, 4.6), light if k % 2 else pink)
for x, y in [(28, 71), (72, 71), (50, 61), (50, 73)]:
    p.add(heart(x, y, 7), white if x == 50 else light)
p.add(blob([(39, 22), (45, 20.5), (50, 22), (55, 20.5), (61, 22), (58.5, 34), (56, 45.5), (44, 45.5), (41.5, 34)]), pink)
for sx in (-1, 1):
    p.add(ell(50 + sx * 12.5, 25.5, 6.8, 5.2, sx * 25), light)
p.add(rect(47, 12, 6, 10), gold)
p.add(ell(50, 12.5, 5.5, 3), gold)
p.add(polyp([(43.5, 11), (43, 3), (46.6, 6.4), (50, 1.5), (53.4, 6.4), (57, 3), (56.5, 11)]), gold)
p.add(polyp([(39.5, 22.5), (60.5, 22.5), (50, 31)]), light)
for sx in (-1, 1):
    p.add(ell(50 + sx * 5.6, 44, 5.4, 3.4, sx * 20), purple)
    p.add(ell(50 + sx * 3.4, 49.5, 1.9, 5.2, sx * 25), purple)
p.add(circ(50, 44, 2.6), purple)
for x, y in [(12, 16), (88, 22), (14, 52), (87, 50), (24, 34)]:
    p.add(sparkle(x, y, 6.5, 2.3), white if (x + y) % 3 else gold)
p.dec(circ(50, 44, 1), "#FFFFFF")
p.dec(circ(50, 6.5, 1.3), "#B77BF0")
pics.append(p)

# ---------- Ballerina Princess ----------
p = Pic("ballerina", "Ballerina Princess", 3, 10, 480)
wall = p.pal("#4B3F8C")
spot = p.pal("#FFF3C4")
floor = p.pal("#E3B47A")
red = p.pal("#E8394D")
dark = p.pal("#B0283F")
gold = p.pal("#FFC94A")
skin = p.pal("#9A6444")
hair = p.pal("#2B2230")
pink = p.pal("#FF8FB8")
light = p.pal("#FFD1E3")
p.add(rect(0, 0, 100, 100), wall)
p.add(polyp([(41, -2), (59, -2), (84, 88), (16, 88)]), spot)
for x, y, R1 in [(30, 22, 2.6), (70, 22, 2.6), (33, 44, 2.3), (67, 44, 2.3)]:
    p.add(sparkle(x, y, R1 * 1.6, R1 * 0.55), gold)
p.add(rect(0, 84, 100, 16), floor)
p.add(ell(50, 88.5, 30, 5.5), spot)
p.add(rect(0, 83, 100, 2.4), gold)
for side in (-1, 1):
    X = lambda v: 50 + side * (50 - v)
    p.add(polyp([(X(-1), 0), (X(25), 0), (X(12), 56), (X(18), 100), (X(-1), 100)]), red)
    for t in (0.33, 0.66):
        p.dec(line([X(25 * t), 9, X(12 * t), 54], 0.6), "#A3243A")
        p.dec(line([X(12 * t), 59, X(18 * t), 99], 0.6), "#A3243A")
    p.add(ell(X(6), 56, 7, 2.5, -side * 8), gold)
p.add(rect(0, 0, 100, 6), dark)
for k in range(9):
    p.add(circ(5.5 + k * 11.1, 5, 6), red if k % 2 == 0 else dark)
# the dancer
B = lambda pts: flat(pts)
p.add(curve([(45.6, 40), (39, 32), (39.5, 21.5), (46.6, 13.8)], 2.9), skin)
p.add(curve([(54.4, 40), (61, 32), (60.5, 21.5), (53.4, 13.8)], 2.9), skin)
p.add(line([52.4, 55.5, 64.5, 59.6, 76, 63.4], 3.7), skin)
p.add(ell(78, 64.1, 3.2, 1.55, 18), pink)
p.add(line([47.6, 55, 48.2, 79.5], 3.7), skin)
p.add(ell(48.3, 81.3, 1.6, 3.1), pink)
spikes = []
for k in range(36):
    a = math.radians(k * 10)
    rx, ry = (17, 5) if k % 2 == 0 else (13.5, 3.4)
    spikes.append((50 + rx * math.cos(a), 53.5 + ry * math.sin(a)))
p.add(polyp(spikes), light)
p.add(ell(50, 52.6, 12.5, 2.8), pink)
p.add(blob([(45, 38.5), (55, 38.5), (54.4, 45), (53.8, 52), (46.2, 52), (45.6, 45)], 4), pink)
p.add(polyp([(46.5, 38.5), (53.5, 38.5), (50, 43)]), light)
p.add(rect(48.6, 35, 2.8, 4.5), skin)
p.add(circ(50, 20.5, 4.4), hair)
p.add(circ(50, 30, 6.6), skin)
p.add(blob([(43.3, 30.5), (44, 25.4), (47, 23.2), (50, 22.7), (53, 23.2), (56, 25.4), (56.7, 30.5), (54.6, 27.3), (50, 26.2), (45.4, 27.3)], 4), hair)
p.add(polyp([(45.6, 24.6), (46, 20.6), (47.9, 22.4), (50, 19.4), (52.1, 22.4), (54, 20.6), (54.4, 24.6)]), gold)
for sx in (-1, 1):
    p.add(ell(50 + sx * 3.9, 32.4, 1.4, 0.95), pink)
    p.dec(line(flat(arc(50 + sx * 2.5, 29.6, 1.3, 1, 200, 340, 6)), 0.45), INK)
p.dec(line(flat(arc(50, 32.6, 1.6, 1.2, 20, 160, 8)), 0.5), "#8E2F45")
p.dec(circ(50, 21.5, 0.8), "#FF8FB8")
for k in range(3):
    p.dec(line([48.3 + (k - 1) * 0.2, 78.5 + k * 0.6, 47.2 + k * 0.9, 77.6 + k * 1.4], 0.25), "#E06A95")
for x, y in [(28, 94), (70, 93.5), (36, 96)]:
    p.add(circ(x, y, 3.3), red)
    p.add(circ(x, y, 1.4), dark)
pics.append(p)

# ---------- Princess Bedroom ----------
p = Pic("princess-bedroom", "Princess Bedroom", 4, 9, 480)
wall = p.pal("#FFE6F0", "#FFF5F9")
floor = p.pal("#E8C39A")
rug = p.pal("#B3DCFF", "#FFF0A3")
white = p.pal("#FFFFFF")
night = p.pal("#2E3A7A")
moon = p.pal("#FFE89A")
pink = p.pal("#FF8FB8")
light = p.pal("#FFC6DD")
lav = p.pal("#C9A7F5")
purple = p.pal("#9D7AE0")
gold = p.pal("#FFC94A")
mint = p.pal("#9EE6C4")
coat2 = p.pal("#ECE7F7")
for k in range(12):
    p.add(rect(k * 8.4, 0, 8.4, 80), wall + k % 2)
p.add(rect(0, 78, 100, 22), floor)
for y in (83, 89, 95):
    p.dec(line([0, y, 100, y], 0.35), "#C89D72")
# window
p.add(rect(5, 8, 26, 27), white)
p.add(rect(7, 10, 22, 23), night)
p.add(circ(23.5, 15, 3.8), moon)
p.add(circ(25.4, 13.6, 3.1), night)
for x, y, r in [(12, 15, 2.5), (12.5, 27.5, 2.4), (24, 27.5, 2.4)]:
    p.add(star(x, y, r, r * 0.45), moon)
p.add(rect(17.2, 10, 1.6, 23), white)
p.add(rect(7, 20.7, 22, 1.6), white)
p.add(blob([(2, 6.5), (10, 6.5), (8.6, 20), (10.4, 37), (3, 39)], 4), pink)
p.add(blob([(26, 6.5), (34, 6.5), (33, 39), (25.6, 37), (27.4, 20)], 4), pink)
p.add(rect(1, 5, 34, 1.8), gold)
# dresser and lamp
p.add(rect(3, 52, 21, 26), lav)
p.add(rect(2, 50, 23, 2.6), purple)
for k in range(3):
    p.add(rect(5, 54.5 + k * 7.6, 17, 6), purple)
    p.add(circ(13.5, 57.5 + k * 7.6, 1.4), gold)
for x in (4, 20.6):
    p.add(rect(x, 78, 2.4, 3), purple)
p.add(rect(11.8, 44, 3.4, 6.2), gold)
p.add(ell(13.5, 49.6, 4.5, 1.3), gold)
p.add(polyp([(7, 44.5), (20, 44.5), (17, 36), (10, 36)]), mint)
p.add(heart(13.5, 40.6, 4.4), light)
# canopy bed, seen from its foot
p.add(heart(75, 47, 30), lav)
p.add(polyp([(69.5, 38.6), (69, 31.1), (72.2, 33.8), (75, 29.2), (77.8, 33.8), (81, 31.1), (80.5, 38.6)]), gold)
p.add(circ(75, 36, 1.5), pink)
for x in (68, 82):
    p.add(ell(x, 56.4, 6.6, 4), white)
p.add(polyp([(59, 60), (91, 60), (96, 84), (54, 84)]), pink)
p.add(polyp([(59, 60), (91, 60), (91.9, 65), (58.1, 65)]), light)
for x, y in [(67, 72), (83, 72), (75, 79)]:
    p.add(heart(x, y, 6.5), light)
p.add(rect(53, 84, 44.4, 4.6), lav)
for x in (55, 93):
    p.add(rect(x, 88.6, 2.4, 3.4), gold)
for x0, sgn in [(52.6, 1), (97.4, -1)]:
    X = lambda v: x0 + sgn * v
    p.add(blob([(X(0), 11), (X(10), 11), (X(6.4), 28), (X(3.6), 45), (X(6.5), 64), (X(8.5), 84), (X(0), 84)], 4), light)
    for t in (0.35, 0.7):
        p.dec(line(flat(smooth([(X(10 * t), 13), (X(3.6 * t), 43)], False, 2)), 0.4), "#F49BBE")
        p.dec(line(flat(smooth([(X(3.6 * t), 47), (X(8.5 * t), 83)], False, 2)), 0.4), "#F49BBE")
    p.add(ell(X(3.4), 45, 3.6, 1.8, sgn * 10), gold)
for x in (50, 97.4):
    p.add(rect(x, 10, 2.6, 82), gold)
    p.add(circ(x + 1.3, 9.5, 2.2), gold)
p.add(rect(48, 8.6, 52, 3.4), gold)
for k in range(5):
    p.add(circ(57.5 + k * 9, 12, 4.8), pink if k % 2 == 0 else light, inside=rect(52.6, 12, 44.8, 8))
# rug and toy unicorn
p.add(ell(37, 91, 28, 7), rug)
p.add(ell(37, 91, 21.5, 5.2), rug + 1)
p.add(ell(37, 91, 14, 3.2), rug)
unicorn(p, 36, 81.5, 0.72, dict(coat=white, coat2=coat2, hoof=gold, horn=gold, blush=pink, mane=[pink, moon, mint, rug, lav]), d=-1)
for x, y in [(40, 20), (44, 34), (39, 46)]:
    p.add(heart(x, y, 4.6), light)
pics.append(p)

# ---------- Snow Palace ----------
p = Pic("snow-palace", "Snow Palace", 5, 8, 600)
sky = p.pal("#8FA8E8", "#A9B9F0", "#C4C6F2", "#DFCEEE", "#F4DAE8")
white = p.pal("#FFFFFF")
mount = p.pal("#D7DCF5", "#BDC4EC")
wall = p.pal("#F4F2FF", "#DCD7F5")
roof = p.pal("#7C8CE6", "#5F6CCB")
lit = p.pal("#FFD66B")
door = p.pal("#9D7AE0")
pink = p.pal("#FF8FB8")
pine = p.pal("#55A783", "#3A8563")
trunk = p.pal("#8A5A44")
ice = p.pal("#CBEDF8", "#ABDDF2", "#8FCBEA")
snow = p.pal("#EAF2FC", "#D2E1F5")
dress = p.pal("#D94A6B")
cape = p.pal("#8E5BD0")
skin = p.pal("#D9A47E")
hair = p.pal("#5A3A2A")
gold = p.pal("#FFC43D")
blush = p.pal("#FF9AA8")
tights = p.pal("#C9A7F5")
carrot = p.pal("#FF9A3C")
hat = p.pal("#4B3F6B")
scarf = p.pal("#6CCFB0")
p.add(rect(0, 0, 100, 70), band=bline(sky, 5, 0, 0, 0, 40, 0.03))
p.add(polyp([(-2, 62), (-2, 40), (10, 30), (20, 38), (32, 24), (44, 36), (54, 28), (66, 38), (78, 22), (90, 34), (102, 28), (102, 62)]), mount)
for a, b, c in [((10, 30), (5, 34.5), (15, 34.5)), ((32, 24), (27, 29.5), (37, 29.5)), ((54, 28), (50, 32), (58, 32)), ((78, 22), (72.5, 28), (84, 28)), ((90, 34), (86.5, 37), (94, 37.5))]:
    p.add(polyp([a, b, (b[0] + 2.5, b[1] - 1.2), ((b[0] + c[0]) / 2, c[1] + 0.8), (c[0] - 2.5, c[1] - 1.2), c]), white)
p.add(polyp([(32, 24), (37, 29.5), (44, 36), (40, 40), (35, 34)]), mount + 1)
p.add(polyp([(78, 22), (84, 28), (90, 34), (86, 40), (81, 30)]), mount + 1)
p.add(polyp([(54, 28), (58, 32), (66, 38), (62, 42), (57, 35)]), mount + 1)
# palace
for x, top, w, h in [(21, 32, 8, 28), (59, 32, 8, 28), (29.5, 26, 7, 34), (50.5, 26, 7, 34)]:
    p.add(rect(x - w / 2, top, w, h), band=bline(wall, 2, x - w / 2, 0, x + w / 2, 0))
    p.add(polyp([(x - w / 2 - 1.2, top + 0.3), (x, top - h * 0.55), (x + w / 2 + 1.2, top + 0.3)]), band=bline(roof, 2, x - w / 2, 0, x + w / 2, 0))
    p.add(blob([(x - w / 2 - 1.4, top + 0.4), (x - w / 4, top - 1.2), (x + w / 4, top - 0.8), (x + w / 2 + 1.4, top + 0.4), (x + w / 4, top + 1.6), (x - w / 4, top + 1.8)], 3), white)
    p.add(rect(x - 1.2, top + 5, 2.4, 4), lit)
    p.add(circ(x, top + 5, 1.2), lit)
    p.dec(line([x, top - h * 0.55, x, top - h * 0.55 - 4.5], 0.4), "#5B5F7A")
    p.add(polyp([(x, top - h * 0.55 - 4.5), (x + 3.6, top - h * 0.55 - 3.4), (x, top - h * 0.55 - 2.2)]), pink)
p.add(rect(25, 42, 30, 18), band=bline(wall, 2, 25, 0, 55, 0))
p.add(rect(34.5, 30, 11, 30), wall)
p.add(blob([(33.4, 30.3), (35.5, 22), (40, 15.5), (44.5, 22), (46.6, 30.3)], 4), band=bline(roof, 2, 34, 0, 46, 0))
p.add(circ(40, 14.2, 1.8), gold)
p.add(blob([(33, 30.5), (36.5, 28.6), (40, 29.4), (43.5, 28.6), (47, 30.5), (43.5, 32.2), (36.5, 32.2)], 3), white)
p.add(circ(40, 36, 3.2), lit)
for k in range(6):
    p.add(rect(26 + k * 5.4, 40, 2.8, 2.4), wall)
p.add(blob([(24.5, 42.4), (30, 40.8), (40, 41.8), (50, 40.8), (55.5, 42.4), (50, 43.8), (40, 44), (30, 43.8)], 4), white)
for x in (29, 51):
    p.add(rect(x - 1.5, 47, 3, 4.5), lit)
    p.add(circ(x, 47, 1.5), lit)
p.add(rect(36, 50, 8, 10), door)
p.add(circ(40, 50, 4), door)
# snowy ground, lake and pines
p.add(blob([(-4, 60), (20, 57), (50, 59), (80, 56), (104, 58), (104, 104), (-4, 104)]), snow)
p.add(ell(52, 79, 42, 10.5), band=bradial(ice, 3, 52, 77, 4, 40))
for x, y, w in [(30, 75, 6), (60, 82, 8), (80, 76, 5), (42, 84, 4)]:
    p.dec(line([x - w / 2, y, x + w / 2, y - 0.6], 0.5), "#FFFFFF")
def snowy_pine(x, base, h, w):
    p.add(rect(x - w * 0.12, base - h * 0.08, w * 0.24, h * 0.16), trunk)
    for k in range(3):
        b = base - h * 0.08 - k * h * 0.26
        tw = w * (1 - k * 0.22)
        tt = b - h * 0.42
        p.add(polyp([(x - tw / 2, b), (x, tt), (x + tw / 2, b)]), pine + (k % 2))
        p.add(polyp([(x - tw * 0.22, tt + (b - tt) * 0.42), (x, tt), (x + tw * 0.22, tt + (b - tt) * 0.42), (x + tw * 0.08, tt + (b - tt) * 0.36),
                     (x, tt + (b - tt) * 0.46), (x - tw * 0.08, tt + (b - tt) * 0.36)]), white)
for x, base, h, w in [(6, 72, 34, 15), (17, 66, 24, 11), (93, 72, 34, 15), (83, 64, 22, 10)]:
    snowy_pine(x, base, h, w)
p.add(blob([(-4, 92), (14, 88), (30, 92), (50, 93), (72, 91), (90, 88), (104, 90), (104, 104), (-4, 104)]), snow + 1)
p.add(blob([(-4, 96), (20, 93.5), (44, 97), (70, 95), (104, 96), (104, 104), (-4, 104)]), white)
# snowman
p.add(circ(16, 85, 6.6), white)
p.add(circ(16, 75.5, 4.8), white)
p.add(rect(12.6, 68.2, 6.8, 3), hat)
p.add(rect(11, 70.6, 10, 1.4), hat)
p.add(polyp([(16.4, 75.6), (21.8, 76.8), (16.4, 77.4)]), carrot)
p.add(blob([(12, 79.4), (20, 79.4), (20.4, 81.2), (12, 81.2)], 2), scarf)
p.add(rect(18, 80.4, 2.4, 5), scarf)
for y in (84, 88):
    p.dec(circ(16, y, 0.7), "#4B3F6B")
for sx in (-1, 1):
    p.dec(circ(16 + sx * 1.6, 74.4, 0.6), "#2B2A33")
    p.add(line([16 + sx * 5.6, 83, 16 + sx * 10, 79.2], 0.9), trunk)
# the skating princess, gliding to the right
c, t = 72, 43
p.add(blob([(c - 3, t + 12.4), (c - 9, t + 14.6), (c - 16, t + 18.6), (c - 24, t + 22.5), (c - 23, t + 26.4), (c - 18.6, t + 25.6), (c - 15.4, t + 29.6),
            (c - 10.6, t + 28.4), (c - 6, t + 30), (c - 2, t + 22)], 4), cape)
p.add(blob([(c - 6.5, t + 4), (c, t - 0.6), (c + 6.5, t + 4), (c + 7.2, t + 13), (c + 4, t + 16), (c - 4, t + 16), (c - 7.6, t + 13)], 4), hair)
p.add(line([c + 5, t + 14.6, c + 11, t + 18.5, c + 17, t + 17], 2.6), dress)
p.add(line([c - 4.6, t + 14.6, c - 10, t + 17.2, c - 15, t + 15], 2.6), dress)
for hx, hy in [(c + 18.2, t + 16.6), (c - 16.2, t + 14.6)]:
    p.add(circ(hx, hy, 2.2), white)
p.add(line([c - 1.2, t + 35, c - 6.5, t + 39.5, c - 12, t + 41.5], 2.5), tights)
p.add(ell(c - 13.4, t + 41.4, 2.9, 1.6, 15), white)
p.add(line([c - 17, t + 42.2, c - 10, t + 44.2], 0.7), gold)
p.add(line([c + 1.8, t + 35, c + 2, t + 43.5], 2.5), tights)
p.add(ell(c + 3, t + 44.4, 3, 1.6), white)
p.add(line([c - 1, t + 46.6, c + 7.2, t + 46.6], 0.7), gold)
p.add(blob([(c - 3.6, t + 21.5), (c + 3.6, t + 21.5), (c + 8, t + 28), (c + 12.4, t + 35.6), (c, t + 37), (c - 12.4, t + 35.6), (c - 8, t + 28)], 4), dress)
p.add(blob([(c - 13, t + 34), (c, t + 35.2), (c + 13, t + 34), (c + 13.2, t + 37.4), (c, t + 38.8), (c - 13.2, t + 37.4)], 4), white)
p.add(blob([(c - 5, t + 13), (c + 5, t + 13), (c + 4, t + 18), (c + 3.6, t + 22), (c - 3.6, t + 22), (c - 4, t + 18)], 4), dress)
p.add(blob([(c - 5.6, t + 12.6), (c, t + 14.2), (c + 5.6, t + 12.6), (c + 4.6, t + 15.4), (c, t + 16.4), (c - 4.6, t + 15.4)], 3), white)
p.add(rect(c - 4, t + 20.6, 8, 2.2), gold)
p.add(rect(c - 1.3, t + 9.5, 2.6, 4), skin)
p.add(circ(c, t + 6, 5.6), skin)
p.add(blob([(c - 5.8, t + 6.4), (c - 5.2, t + 2.4), (c - 2.4, t + 0.4), (c + 2.4, t + 0.4), (c + 5.2, t + 2.4), (c + 5.8, t + 6.4), (c + 3.6, t + 3.6), (c, t + 2.6), (c - 3.6, t + 3.6)], 4), hair)
p.add(polyp([(c - 3.8, t + 1.4), (c - 4.2, t - 2.6), (c - 1.8, t - 0.6), (c, t - 3.8), (c + 1.8, t - 0.6), (c + 4.2, t - 2.6), (c + 3.8, t + 1.4)]), gold)
for sx in (-1, 1):
    p.add(ell(c + sx * 3.4, t + 8.2, 1.25, 0.85), blush)
    p.dec(ell(c + sx * 2.1, t + 6, 0.6, 0.85), INK)
    p.dec(circ(c + sx * 2.1 - 0.22, t + 5.7, 0.22), "#FFFFFF")
p.dec(line(flat(arc(c, t + 8.4, 1.4, 1.1, 20, 160, 8)), 0.4), "#8E2F45")
p.dec(circ(c, t + 0.2, 0.7), "#FF8FB8")
for x, y in [(c - 26, t + 44.6), (c - 34, t + 42)]:
    p.dec(line(flat(smooth([(x, y), (x + 5, y + 0.8), (x + 10, y + 0.4)], False, 3)), 0.35), "#FFFFFF")
# falling snow
rnd = random.Random(7)
spots = [(8, 10, 3.6), (22, 6, 2.6), (62, 10, 3.2), (88, 12, 4.2), (72, 4, 2.4), (96, 46, 2.8), (4, 48, 3), (52, 8, 2.4), (80, 48, 2.6), (12, 24, 2.4), (66, 22, 2.6)]
for k, (x, y, R1) in enumerate(spots):
    p.add(snowflake(x, y, R1, rnd.uniform(0, 30)), white)
pics.append(p)

# ---------- Unicorn Meadow ----------
p = Pic("unicorn-meadow", "Unicorn Meadow", 6, 6, 800)
sky = p.pal("#9C8CE0", "#C29BE2", "#EFA6CC", "#FFBFA8", "#FFDDA3")
sun = p.pal("#FFF4C9", "#FFE38F", "#FFCB6B")
bow = p.pal("#FF9EB0", "#FFC59A", "#FFEE99", "#BDEBA6", "#A8D6FF", "#CDB6FF")
white = p.pal("#FFFFFF")
cloud = p.pal("#FFE1EE")
farhill = p.pal("#B9C6E8", "#A4B4E0")
castle = p.pal("#E3D6FA", "#BBA4EA")
hill = p.pal("#A8DB8E", "#8ECB78", "#76B864")
meadow = p.pal("#BEE89E", "#A5DC84")
coat2 = p.pal("#ECE7F7")
foal = p.pal("#FFE3F0")
lilac = p.pal("#E4D9FF")
gold = p.pal("#FFC94A")
blush = p.pal("#FF9AA8")
wing = p.pal("#DDF0FF", "#FFD3EA")
pink = p.pal("#FF7FAE")
purple = p.pal("#B77BF0")
leaf = p.pal("#4FA060")
orange = p.pal("#FFA94D")
p.add(rect(0, 0, 100, 64), band=bline(sky, 5, 0, 0, 0, 50, 0.03))
p.add(circ(62, 48, 10), band=bradial(sun, 3, 62, 48, 1.5, 10))
for k in range(6):
    p.add({"ring": [50, 78, 58 - k * 3.4, 3.5]}, bow + k, inside=rect(0, 0, 100, 60))
for cx, cy, sc in [(15, 13, 1.1), (88, 30, 0.9), (52, 10, 0.8)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
    p.add(ell(cx, cy + 4.6 * sc, 10 * sc, 2 * sc), cloud)
p.add(blob([(-4, 54), (10, 46), (26, 44), (40, 49), (56, 52), (74, 49), (90, 45), (104, 47), (104, 70), (-4, 70)]), band=bline(farhill, 2, 0, 44, 0, 60, 0.04))
# far castle on the far hill
for x, top, w in [(11, 34, 3.4), (25, 34, 3.4), (18, 30, 4)]:
    p.add(rect(x - w / 2, top, w, 47 - top), castle)
    p.add(polyp([(x - w / 2 - 0.8, top + 0.2), (x, top - 6), (x + w / 2 + 0.8, top + 0.2)]), castle + 1)
    p.dec(line([x, top - 6, x, top - 8.5], 0.3), "#7D6AB8")
    p.add(polyp([(x, top - 8.6), (x + 2.6, top - 7.8), (x, top - 7)]), pink)
p.add(rect(12.5, 39, 11, 8), castle)
p.add(rect(16.6, 42, 2.8, 5), castle + 1)
p.add(circ(18, 42, 1.4), castle + 1)
p.add(blob([(-4, 66), (14, 58), (32, 61), (50, 57), (68, 60), (86, 55), (104, 57), (104, 80), (-4, 80)]), band=bline(hill, 3, 0, 55, 0, 76, 0.04))
p.add(blob([(-4, 78), (20, 73), (46, 76), (70, 72), (104, 75), (104, 104), (-4, 104)]), band=bline(meadow, 2, 0, 72, 0, 100, 0.05))
# trees on the hills
for x, y, r in [(5, 58, 4.2), (95, 54, 4.6), (44, 56, 3)]:
    p.add(rect(x - r * 0.15, y + r * 0.6, r * 0.3, r), leaf)
    p.add(circ(x, y, r), band=bradial(hill, 3, x - r * 0.3, y - r * 0.3, 0, r * 1.3))
# unicorns
unicorn(p, 82, 51, 0.45, dict(coat=lilac, coat2=coat2, hoof=gold, horn=gold, blush=blush, mane=[purple, bow + 4, pink]), d=-1, pose="prance")
unicorn(p, 76, 22, 0.5, dict(coat=white, coat2=coat2, hoof=gold, horn=gold, blush=blush, mane=[bow, bow + 2, bow + 4, bow + 5],
                            wing1=wing, wing2=wing + 1), d=-1, pose="fly", wings=True)
unicorn(p, 34, 67, 1.15, dict(coat=white, coat2=coat2, hoof=gold, horn=gold, blush=blush, mane=[pink, bow + 1, bow + 2, bow + 3, purple]))
unicorn(p, 73, 79, 0.72, dict(coat=foal, coat2=coat2, hoof=gold, horn=gold, blush=blush, mane=[bow + 4, bow + 5, bow, bow + 2]), d=-1)
# flowers and butterflies
rnd = random.Random(12)
cols = [pink, purple, bow + 4, orange, white, bow]
spots = [(4, 86), (10, 95), (18, 89), (26, 97), (34, 92), (44, 96), (52, 90), (58, 98), (66, 94), (86, 92), (92, 98), (97, 86),
         (88, 79), (6, 77), (48, 82), (60, 85)]
for k, (x, y) in enumerate(spots):
    c = cols[k % len(cols)]
    p.add(line([x, y + 1.5, x + rnd.uniform(-0.6, 0.6), y + 6], 0.8), leaf)
    p.add(ell(x + 1.6, y + 4, 1.6, 0.8, -30), leaf)
    flower(p, x, y, 1.5, 1.9, [c], bow + 2 if c != bow + 2 else pink, 1.1)
for x, y, a, c1, c2 in [(52, 73, -10, purple, bow + 2), (54, 36, 12, bow + 4, pink), (92, 66, -5, pink, bow + 2), (40, 30, 8, orange, bow + 4)]:
    for sx in (-1, 1):
        p.add(ell(x + 1.9 * sx, y - 0.8, 2.1, 2.7, 25 * sx + a), c1)
        p.add(ell(x + 1.5 * sx, y + 1.9, 1.4, 1.8, 40 * sx + a), c2)
    p.dec(line([x, y - 2.2, x, y + 2.6], 0.55), INK)
    for sx in (-1, 1):
        p.dec(line([x, y - 2, x + sx * 1.2, y - 3.6], 0.25), INK)
for x, y in [(30, 12), (36, 16), (66, 30)]:
    p.dec(line(flat(arc(x - 1.1, y, 1.1, 0.8, 200, 340, 6)) + flat(arc(x + 1.1, y, 1.1, 0.8, 200, 340, 6)), 0.35), "#6A5E8A")
pics.append(p)
