"""Princess shelf, set B: a magic wand, a little dragon, royal swans, a princess with her dragon, a royal garden and a fairy tale castle."""
import math, random, sys
from shapes import *
from royal import *

pics = []

# ---------- Magic Wand ----------
p = Pic("magic-wand", "Magic Wand", 1, 18, 240)
bg = p.pal("#E8DEFF")
yel = p.pal("#FFD447")
pink = p.pal("#FF8FB8")
purple = p.pal("#B77BF0")
white = p.pal("#FFFFFF")
blue = p.pal("#8ED1FF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, c in [(16, 18, 7, white), (86, 80, 7.5, blue), (14, 56, 5.5, blue), (88, 46, 5, white), (70, 90, 5, white)]:
    p.add(sparkle(x, y, R1, R1 * 0.38), c)
for x, y, R1 in [(30, 10, 5), (90, 14, 5.5), (8, 86, 5)]:
    p.add(star(x, y, R1, R1 * 0.45), yel)
stick = bar(21, 94, 56, 46, 8.5)
p.add(stick, pink)
for t in (0.1, 0.32, 0.6):
    x, y = 21 + 35 * t, 94 - 48 * t
    p.add(bar(x - 4, y - 3, x + 4, y + 3, 4.4), white, inside=stick)
p.add(rstar(60, 36, 28, 13.5, 10), yel)
for sx in (-1, 1):
    p.add(circ(60 + sx * 9.5 + 1, 42 + sx * 1.6, 3.4), pink)
    p.dec(ell(60 + sx * 5.5, 34 + sx * 1, 2.2, 3), INK)
    p.dec(circ(60 + sx * 5.5 - 0.8, 32.8 + sx * 1, 0.8), "#FFFFFF")
p.dec(line(flat(turn(arc(60, 41, 4.2, 2.8, 25, 155, 8), 60, 36, 10)), 1.1), INK)
bx, by = 41, 66
for k in (-1, 1):
    p.add(ell(bx + k * 8.5, by - k * 3.5, 9, 5, -30 - k * 8), purple)
for pts in ([(bx - 1, by + 1), (bx - 11, by + 16), (bx - 5, by + 14.5), (bx - 3, by + 19)],
            [(bx + 1, by + 1), (bx + 4.5, by + 18), (bx + 7, by + 12.5), (bx + 12, by + 14)]):
    p.add(polyp(pts), purple)
p.add(circ(bx, by, 4), pink)
pics.append(p)

# ---------- Little Dragon ----------
p = Pic("little-dragon", "Little Dragon", 2, 17, 240)
sky = p.pal("#CDEFFF")
grass = p.pal("#9EDC7E")
body = p.pal("#6FD3A8")
belly = p.pal("#FFE38A")
pink = p.pal("#FF9EC4")
purple = p.pal("#B9A0F5")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 12, 7), belly)
for x, y, r in [(10, 14, 5), (17, 10, 6), (24, 14, 5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 82), (25, 77), (55, 80), (80, 76), (104, 79), (104, 104), (-4, 104)]), grass)
for x, y, c in [(10, 90, pink), (88, 92, purple)]:
    flower(p, x, y, 3, 3.6, [c], belly, 2.4)
baby_dragon(p, 48, 64, 1.0, dict(body=body, belly=belly, wing=purple, spike=pink, horn=white, cheek=pink, line="#3E9E78"))
pics.append(p)

# ---------- Royal Swans ----------
p = Pic("swans", "Royal Swans", 3, 10, 480)
sky = p.pal("#D4F0FF")
water = p.pal("#8EC5FF", "#C2E3FF")
white = p.pal("#FFFFFF")
wingc = p.pal("#E4E0F4")
orange = p.pal("#FFA94D")
gold = p.pal("#FFC94A")
green = p.pal("#7CC66A")
pink = p.pal("#FF8FB8")
brown = p.pal("#B07A4E")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(84, 13, 7), gold)
for x, y, r in [(12, 12, 4.5), (18, 9, 5.5), (25, 12, 4.5), (56, 8, 3.5), (61, 6, 4.5), (66, 8, 3.5)]:
    p.add(circ(x, y, r), white)
for k in range(11):
    p.add(circ(-2 + k * 10.4, 52 - (k % 2) * 2, 6), green)
p.add(rect(0, 52, 100, 48), water)
for x, y, rx in [(14, 60, 9), (84, 58, 8), (30, 92, 10), (74, 94, 11), (50, 84, 26)]:
    p.add(ell(x, y, rx, 1.6 if rx < 20 else 3.2), water + 1)
HX, HY, HS = 50, 48, 44
for sx in (-1, 1):
    X = lambda a: HX + sx * a
    p.add(blob([(X(2), 73), (X(5), 67), (X(16), 64), (X(30), 63), (X(39), 58), (X(45), 53), (X(44), 61), (X(41), 70), (X(31), 77),
                (X(16), 79), (X(6), 78)], 5), white)
    wing = blob([(X(11), 69), (X(19), 63.5), (X(30), 59.5), (X(40), 55.5), (X(37), 63), (X(32), 67.5), (X(24), 71), (X(16), 71.5)], 5)
    p.add(wing, wingc)
    for a, b in [(21, 66), (28, 63), (34, 60)]:
        p.dec(dict(line(flat(arc(X(a), b + 4, 4, 4, 200 if sx < 0 else -20, 290 if sx < 0 else 70, 6)), 0.45), **{"in": wing}), "#B9B2D6")
    us = [0.1 + k * (math.pi - 0.95 - 0.1) / 16 for k in range(17)]
    neck = [heart_pt(HX, HY, HS, math.pi - sx * u) for u in us]
    p.add(line(flat(neck), 5.2), white)
    nx, ny = neck[-1]
    hx, hy = nx + sx * -3.2, ny + 1.2
    p.add(ell(hx, hy, 4.8, 3.9, -sx * 15), white)
    p.add(polyp([(hx - sx * 3, hy + 0.4), (HX - sx * 0.6, hy + 4.6), (hx - sx * 2, hy + 3.6)]), orange)
    p.add(polyp([(hx - 3.2, hy - 2.6), (hx - 3.6, hy - 8.2), (hx - 1.5, hy - 5.6), (hx, hy - 9), (hx + 1.5, hy - 5.6), (hx + 3.6, hy - 8.2), (hx + 3.2, hy - 2.6)]), gold)
    p.dec(ell(hx - sx * 0.8, hy - 0.2, 0.85, 1.1), INK)
    p.dec(circ(hx - sx * 0.8 - 0.3, hy - 0.6, 0.3), "#FFFFFF")
p.add(heart(HX, HY + 6, 13), pink)
for x, y, s2 in [(26, 30, 6), (74, 28, 6.5), (50, 22, 5)]:
    p.add(heart(x, y, s2), pink)
for x, y, r, deg in [(25, 89, 6.5, 20), (77, 87, 6, -30), (56, 97, 5, 60)]:
    a0 = math.radians(deg)
    p.add(polyp([(x, y)] + arc(x, y, r, r * 0.45, deg + 25, deg + 335, 14)), green)
for x, y in [(26, 88), (76, 86)]:
    p.add(star(x, y, 4.2, 2), pink)
    p.add(circ(x, y, 1.3), gold)
for k, (x, h, dx) in enumerate([(3, 34, -1), (7, 40, 1.5), (11, 30, 0.5), (90, 32, -1), (94, 42, 1), (97.5, 28, -0.5)]):
    p.add(line([x, 104, x + dx, 104 - h], 2), green)
    if k % 2 == 0 or k == 3:
        p.add(ell(x + dx * 0.9, 104 - h + 4, 1.6, 4), brown)
pics.append(p)

# ---------- Princess and Dragon ----------
def far_castle(p, cx, base, s, wall, roof, win):
    """A little castle seen from far away: three towers and a wall; base is where it meets the hill."""
    for x, top, w in [(-9, -22, 5), (9, -22, 5), (0, -29, 6.5)]:
        p.add(rect(cx + (x - w / 2) * s, base + top * s, w * s, -top * s), wall)
        p.add(polyp([(cx + (x - w / 2 - 1) * s, base + top * s), (cx + x * s, base + (top - 8) * s), (cx + (x + w / 2 + 1) * s, base + top * s)]), roof)
        p.add(rect(cx + (x - 1.1) * s, base + (top + 3) * s, 2.2 * s, 3.2 * s), win)
    p.add(rect(cx - 9 * s, base - 13 * s, 18 * s, 13 * s), wall)
    for k in range(5):
        p.add(rect(cx + (-9 + k * 4) * s, base - 14.8 * s, 2 * s, 2 * s), wall)
    p.add(rect(cx - 2 * s, base - 6.5 * s, 4 * s, 6.5 * s), roof)
    p.add(circ(cx, base - 6.5 * s, 2 * s), roof)

p = Pic("dragon-friend", "Princess and Dragon", 4, 9, 480)
sky = p.pal("#BFE3FF", "#D9EEFF", "#FFE6F0")
white = p.pal("#FFFFFF")
gold = p.pal("#FFC94A")
far = p.pal("#B7DDB0")
hill = p.pal("#A6DF82", "#8BCF69")
wall = p.pal("#E6DFF5")
roof = p.pal("#9D86D9")
hair = p.pal("#2B1E1A")
skin = p.pal("#8D5A3B")
blush = p.pal("#C9606A")
gem = p.pal("#5EC4F0")
dress = p.pal("#FF8C69", "#FFD3C2")
purple = p.pal("#B77BF0")
body = p.pal("#A98BF0")
belly = p.pal("#FFE38A")
pink = p.pal("#FF9EC4")
p.add(rect(0, 0, 100, 70), band=bline(sky, 3, 0, 0, 0, 60, 0.03))
p.add(circ(14, 14, 8), gold)
for x, y, r in [(60, 12, 4.5), (66, 9, 5.5), (73, 12, 4.5), (86, 24, 3.5), (91, 22, 4.5), (96, 24, 3.5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 62), (20, 54), (44, 50), (64, 53), (84, 57), (104, 55), (104, 80), (-4, 80)]), far)
far_castle(p, 48, 49, 0.95, wall, roof, gold)
for x, y, r in [(10, 54, 4), (32, 50, 3.6), (86, 54, 4)]:
    p.add(circ(x, y, r), hill + 1)
p.add(blob([(-4, 72), (24, 66), (50, 69), (76, 64), (104, 67), (104, 104), (-4, 104)]), band=bline(hill, 2, 0, 64, 0, 100, 0.05))
for x, y, c in [(6, 80, pink), (12, 94, belly), (46, 90, purple), (54, 97, pink), (92, 94, belly), (84, 86, purple), (6, 98, purple)]:
    flower(p, x, y, 1.7, 2.1, [c], belly if c != belly else pink, 1.2)
baby_dragon(p, 71, 67, 0.76, dict(body=body, belly=belly, wing=pink, spike=gold, horn=white, cheek=pink, line="#7A5CC4"), d=-1)
PX, PY, PS = 23, 20, 0.92
princess(p, PX, PY, PS, dict(hair=hair, skin=skin, blush=blush, crown=gold, gem=gem, pearl=gold, dress=dress, dress2=dress + 1,
                             dress3=dress, sleeve=dress + 1, ribbon=dress, shoe=purple), bouquet=[pink, belly, white])
p.add(rect(PX - 4.5 * PS, PY + 35.6 * PS, 9 * PS, 2.4 * PS), purple)
for x, y in [(-12.5, 59.5), (12.5, 59.5), (-6.5, 63.8), (6.5, 63.8), (-10.5, 51.5), (10.5, 51.5)]:
    p.add(heart(PX + x * PS, PY + y * PS, 4.4 * PS), purple)
for x, y, s2 in [(63, 21, 5.5), (90, 31, 5.5)]:
    p.add(heart(x, y, s2), pink)
pics.append(p)

# ---------- Royal Garden ----------
def cone_tree(p, x, base, h, w, band_c, pot):
    """A clipped cone hedge in a pot."""
    p.add(rect(x - w * 0.28, base - h * 0.12, w * 0.56, h * 0.16), pot)
    p.add(blob([(x - w / 2, base - h * 0.1), (x - w * 0.3, base - h * 0.55), (x, base - h), (x + w * 0.3, base - h * 0.55), (x + w / 2, base - h * 0.1)], 4),
          band=bline(band_c, 3, x - w / 2, 0, x + w / 2, 0))

def ball_tree(p, x, base, r, band_c, pot):
    p.add(rect(x - 0.35 * r, base - r * 0.9, 0.7 * r, r * 0.9), pot)
    p.add(circ(x, base - r * 1.75, r), band=bradial(band_c, 3, x - r * 0.35, base - r * 2.1, 0, r * 1.3))

p = Pic("royal-garden", "Royal Garden", 5, 8, 600)
sky = p.pal("#BFE3FF", "#D6EEFF", "#ECF8FF")
white = p.pal("#FFFFFF")
sun = p.pal("#FFE08A")
trees = p.pal("#8ACB92", "#6DB57A")
wall = p.pal("#FFF1E0", "#F6DCC4")
roof = p.pal("#7FA8E8", "#5C86D1")
glass = p.pal("#CDEBFF")
lawn = p.pal("#C2EC9E", "#A6DF82", "#8BCF69")
path = p.pal("#F6E7C8", "#E6D0A4")
hedge = p.pal("#5DB86E", "#46A05A", "#33864A")
pink = p.pal("#FF8FB8")
red = p.pal("#FF5C7A")
yel = p.pal("#FFD84D")
purple = p.pal("#B77BF0")
orange = p.pal("#FFA94D")
stone = p.pal("#E4E1EE", "#C9C4DA")
water = p.pal("#8ED1FF", "#B8E4FF")
hair = p.pal("#6B3E26")
skin = p.pal("#F5CBA7")
blush = p.pal("#FF9AA8")
gold = p.pal("#FFC43D")
gem = p.pal("#5EC4F0")
dress = p.pal("#E6D6FF", "#C9A7F5", "#A27FE0")
p.add(rect(0, 0, 100, 44), band=bline(sky, 3, 0, 0, 0, 36, 0.03))
p.add(circ(88, 11, 7), sun)
for x, y, r in [(10, 10, 4), (16, 7, 5), (22, 10, 4), (60, 6, 3.4), (65, 4, 4.2), (70, 6, 3.4)]:
    p.add(circ(x, y, r), white)
for k in range(13):
    x = -2 + k * 8.6
    p.add(circ(x, 34 - (k % 2) * 2.5, 6), trees + k % 2)
# the palace
p.add(rect(24, 26, 52, 16), band=bline(wall, 2, 0, 26, 0, 42))
p.add(rect(39, 17, 22, 25), band=bline(wall, 2, 0, 17, 0, 42))
p.add(ell(50, 17, 8.5, 8.5), roof)
p.add(rect(41, 16.5, 18, 2), wall + 1)
p.add(rect(49.2, 4.5, 1.6, 4.4), gold)
p.add(polyp([(50.8, 4.5), (56, 6), (50.8, 7.5)]), pink)
for x in (22, 78):
    p.add(rect(x - 4, 22, 8, 20), band=bline(wall, 2, 0, 22, 0, 42))
    p.add(polyp([(x - 5.2, 22.2), (x, 11), (x + 5.2, 22.2)]), roof + 1)
    p.add(rect(x - 1.5, 26, 3, 4.6), glass)
    p.add(circ(x, 26, 1.5), glass)
for k in range(5):
    p.add(rect(24 + k * 3.2, 24.4, 1.8, 1.8), wall)
    p.add(rect(63.8 + k * 3.2, 24.4, 1.8, 1.8), wall)
for x in (28, 33, 67, 72):
    p.add(rect(x - 1.3, 30.5, 2.6, 5), glass)
    p.add(circ(x, 30.5, 1.3), glass)
for x in (43.5, 56.5):
    p.add(rect(x - 1.4, 23, 2.8, 5), glass)
    p.add(circ(x, 23, 1.4), glass)
p.add(rect(46.5, 32, 7, 10), roof + 1)
p.add(circ(50, 32, 3.5), roof + 1)
# lawn, beds and the path
p.add(rect(0, 42, 100, 58), band=bline(lawn, 3, 0, 42, 0, 100, 0.04))
for sx in (-1, 1):
    X = lambda a: 50 + sx * a
    for k in range(7):
        p.add(circ(X(10 + k * 6.2), 46.5, 3.4), hedge + (k % 2))
    p.add(blob([(X(8), 58.5), (X(54), 58.5), (X(54), 61.5), (X(8), 61.5)], 2), hedge + 2)
    for row, y in enumerate((51.5, 56)):
        for k in range(6):
            x = X(11.5 + k * 6.8 + row * 3.4)
            if abs(x - 50) > 50: continue
            c = [pink, yel, purple, red, orange][(k + row * 2 + (sx > 0)) % 5]
            p.add(star(x, y, 3.1, 1.85), c)
            p.dec(circ(x, y, 0.7), "#FFFFFF" if c == yel else "#FFE45C")
p.add(polyp([(45.5, 42), (54.5, 42), (60, 62), (40, 62)]), path)
p.add(ell(50, 69, 38, 12), path)
p.add(polyp([(37, 76), (63, 76), (72, 104), (28, 104)]), path)
for r in range(4):
    y = 44.6 + r * 4
    half = 5.4 + r * 1.3
    p.add(blob([(50 - half, y - 0.9), (50 + half, y - 0.9), (50 + half + 0.3, y + 1.1), (50 - half - 0.3, y + 1.1)], 3), path + 1)
for r in range(3):
    y = 86 + r * 6
    half = 13.5 + r * 2.2
    p.add(blob([(50 - half, y - 1.3), (50 + half, y - 1.3), (50 + half + 0.4, y + 1.5), (50 - half - 0.4, y + 1.5)], 3), path + 1)
for sx in (-1, 1):
    X = lambda a: 50 + sx * a
    p.add(blob([(X(24), 82), (X(54), 82), (X(54), 85.5), (X(25), 85.5)], 2), hedge + 2)
    for row, y in enumerate((89.2, 94.6)):
        for k in range(4):
            x = X(28.5 + row * 1.6 + k * 6.6 + (row % 2) * 3.3)
            if abs(x - 50) > 49: continue
            c = [red, pink, yel, purple, orange][(row + k + (sx > 0) * 2) % 5]
            p.add(star(x, y, 3.1, 1.85), c)
            p.dec(circ(x, y, 0.7), "#FFFFFF" if c == yel else "#FFE45C")
cone_tree(p, 6, 74, 18, 8, hedge, stone + 1)
ball_tree(p, 94, 82, 4.4, hedge, stone + 1)
# the fountain
FX = 44
p.add(blob([(FX - 19, 70), (FX + 19, 70), (FX + 18.4, 75.5), (FX + 12, 78.6), (FX, 79.6), (FX - 12, 78.6), (FX - 18.4, 75.5)], 4),
      band=bline(stone, 2, FX - 19, 0, FX + 19, 0))
p.add(ell(FX, 70, 19, 4.4), stone)
p.add(ell(FX, 70, 16.5, 3.2), band=bline(water, 2, 0, 67, 0, 73))
p.add(rect(FX - 2.4, 54, 4.8, 16), band=bline(stone, 2, FX - 2.4, 0, FX + 2.4, 0))
p.add(blob([(FX - 10, 53.5), (FX + 10, 53.5), (FX + 7, 57.5), (FX, 59), (FX - 7, 57.5)], 4), band=bline(stone, 2, FX - 10, 0, FX + 10, 0))
p.add(ell(FX, 53.5, 10, 2.2), stone)
p.add(ell(FX, 53.5, 8.4, 1.4), water)
p.add(rect(FX - 1, 45, 2, 8), stone + 1)
p.add(circ(FX, 44.5, 2.4), water)
for sx in (-1, 1):
    p.add(curve([(FX + sx * 1.2, 44), (FX + sx * 6, 41.5), (FX + sx * 10, 46), (FX + sx * 11, 53)], 1.8), water + 1)
    p.add(curve([(FX + sx * 9.6, 54.6), (FX + sx * 14, 57), (FX + sx * 16, 62), (FX + sx * 16, 69)], 1.8), water + 1)
p.dec(ell(FX - 6, 69.6, 2, 0.6), "#FFFFFF")
p.dec(ell(FX + 7, 70.6, 2.4, 0.6), "#FFFFFF")
# the princess
PX, PY, PS = 76, 32, 0.62
princess(p, PX, PY, PS, dict(hair=hair, skin=skin, blush=blush, crown=gold, gem=gem, pearl=gold, dress=dress + 1, dress2=dress,
                             dress3=dress + 2, sleeve=dress, ribbon=dress + 1, shoe=purple,
                             skirtband=bline(dress, 3, PX - 18 * PS, 0, PX + 18 * PS, 0, 0.06)), bouquet=[pink, red, yel])
p.add(rect(PX - 4.5 * PS, PY + 35.6 * PS, 9 * PS, 2.4 * PS), pink)
for x, y, a in [(28, 20, -10), (86, 40, 12), (62, 14, 0)]:
    for sx in (-1, 1):
        p.add(ell(x + 1.5 * sx, y - 0.6, 1.7, 2.1, 25 * sx + a), [pink, purple, orange][int(x) % 3])
        p.add(ell(x + 1.2 * sx, y + 1.5, 1.1, 1.4, 40 * sx + a), yel)
    p.dec(line([x, y - 1.7, x, y + 2], 0.45), INK)
pics.append(p)

# ---------- Fairy Tale Castle ----------
p = Pic("fairy-castle", "Fairy Tale Castle", 6, 6, 800)
sky = p.pal("#A9D6FF", "#C4E2FF", "#DDEBFF", "#F3E3F5", "#FFE6D8")
bow = p.pal("#FFB3C6", "#FFCFA3", "#FFF0A3", "#C8F0B0", "#B3DCFF", "#D7C2FF")
white = p.pal("#FFFFFF")
cloud = p.pal("#E6E4F7")
mount = p.pal("#C3C6EE", "#ABAFE2")
hill = p.pal("#BDE99B", "#9FDB7E", "#84C965")
trees = p.pal("#6DC17B", "#50A964", "#3C904F")
trunk = p.pal("#9A6B4A")
wall = p.pal("#F6F1FF", "#E6DDF8", "#D2C6EE")
pinkr = p.pal("#FF9EC4", "#F27BAA")
bluer = p.pal("#8EB8F5", "#6E98E0")
purpr = p.pal("#B79BF0", "#9A7BE0")
gold = p.pal("#FFC94A")
glass = p.pal("#CDEBFF")
wood = p.pal("#C48A5C", "#A66E44")
stone = p.pal("#DCD6E6", "#BDB5CF")
moat = p.pal("#8FD0F5", "#6DB8E8", "#57A2DB")
path = p.pal("#F4E4C4", "#E3CBA0")
red = p.pal("#FF5C7A")
orange = p.pal("#FFA94D")
p.add(rect(0, 0, 100, 74), band=bline(sky, 5, 0, 0, 0, 52, 0.025))
p.add(circ(86, 12, 7), bow + 2)
for k in range(6):
    p.add({"ring": [22, 66, 46 - k * 3.6, 3.6]}, bow + k, inside=rect(0, 0, 100, 60))
for x, y, r in [(4, 46, 5.5), (11, 43, 6.5), (18, 47, 5), (60, 13, 4), (66, 10, 5), (72, 13, 4), (8, 14, 4), (14, 11, 5), (20, 14, 4)]:
    p.add(circ(x, y, r), white)
for x, y, rx in [(11, 49.5, 9), (66, 15.5, 7), (14, 16.5, 7)]:
    p.add(ell(x, y, rx, 2), cloud)
for x, y in [(30, 8), (35, 12), (78, 26), (84, 30), (94, 24)]:
    p.dec(line(flat(arc(x - 1.2, y, 1.2, 0.9, 200, 340, 6)) + flat(arc(x + 1.2, y, 1.2, 0.9, 200, 340, 6)), 0.4), "#6A5E8A")
p.add(polyp([(-2, 62), (-2, 50), (8, 44), (18, 50), (28, 42), (40, 52), (60, 50), (72, 41), (84, 48), (94, 43), (102, 47), (102, 62)]),
      band=bline(mount, 2, 0, 41, 0, 58, 0.04))
p.add(blob([(-4, 72), (10, 64), (30, 60), (50, 58), (70, 60), (90, 64), (104, 70), (104, 84), (-4, 84)]), band=bline(hill, 3, 0, 58, 0, 80, 0.04))

def tower(cx, top, w, bottom, roof, roof_h, wins, flag):
    p.add(rect(cx - w / 2, top, w, bottom - top), band=bline(wall, 3, cx - w / 2, 0, cx + w / 2, 0))
    p.add(ell(cx, top, w / 2 + 1.4, 1.4), wall + 1)
    p.add(polyp([(cx - w / 2 - 1.4, top), (cx, top - roof_h), (cx + w / 2 + 1.4, top)]), band=bline(roof, 2, cx - w / 2, 0, cx + w / 2, 0))
    p.add(line([cx, top - roof_h + 0.5, cx, top - roof_h - 6], 0.6), wood + 1)
    p.add(polyp([(cx + 0.3, top - roof_h - 6), (cx + 6, top - roof_h - 4.4), (cx + 0.3, top - roof_h - 2.8)]), flag)
    p.add(circ(cx, top - roof_h, 1), gold)
    for y, ww in wins:
        p.add(rect(cx - ww / 2, y, ww, ww * 1.5), glass)
        p.add(circ(cx, y, ww / 2), glass)
        p.dec(line([cx, y - ww / 2, cx, y + ww * 1.5], 0.3), "#7D73A6")

def merlons(x0, x1, y, n):
    step = (x1 - x0) / n
    for k in range(n):
        p.add(rect(x0 + k * step + step * 0.2, y - 2.2, step * 0.6, 2.4), wall + 1)

# curtain walls and keep
for x0, x1, y in [(15, 30, 50), (70, 85, 50), (30, 38, 44), (62, 70, 44)]:
    p.add(rect(x0, y, x1 - x0, 69 - y), band=bline(wall, 3, 0, y, 0, 69))
    merlons(x0, x1, y, max(2, round((x1 - x0) / 3.6)))
p.add(rect(37, 36, 26, 33), band=bline(wall, 3, 37, 0, 63, 0))
merlons(37, 63, 36, 7)
for x in (20, 25, 75, 80):
    p.add(rect(x - 1.2, 55, 2.4, 3.6), gold)
    p.add(circ(x, 55, 1.2), gold)
tower(15, 40, 8, 69, bluer, 12, [(45, 2.6), (56, 2.6)], pinkr)
tower(85, 40, 8, 69, bluer, 12, [(45, 2.6), (56, 2.6)], pinkr)
tower(30, 27, 9, 69, pinkr, 15, [(31, 2.8), (41, 2.8), (52, 2.8)], bluer)
tower(70, 27, 9, 69, pinkr, 15, [(31, 2.8), (41, 2.8), (52, 2.8)], bluer)
tower(50, 21, 12, 40, purpr, 13, [], gold)
for x in (39, 61):
    tower(x, 30, 4.6, 40, purpr, 7, [], pinkr)
p.add(circ(50, 29, 4.2), gold)
p.add(circ(50, 29, 3), glass)
for k in range(6):
    a = math.radians(k * 60)
    p.add(circ(50 + 1.7 * math.cos(a), 29 + 1.7 * math.sin(a), 0.85), pinkr)
p.add(circ(50, 29, 0.9), gold)
for x in (43, 57):
    p.add(rect(x - 1.6, 42, 3.2, 5), gold)
    p.add(circ(x, 42, 1.6), gold)
for x in (41.2, 58.8):
    p.add(polyp([(x - 2, 38), (x + 2, 38), (x + 2, 49), (x, 47), (x - 2, 49)]), purpr)
    p.add(polyp([(x, 40.4), (x + 1.1, 42.4), (x, 44.4), (x - 1.1, 42.4)]), gold)
for x, y in [(38, 52), (38.6, 58), (38, 64), (19.6, 61.5), (22, 65.4), (26.4, 47), (30.4, 59.4), (27, 64.6), (12, 51.2), (15, 63.6), (45, 35)]:
    for xx in (x, 100 - x - 3.2):
        p.add(rect(xx, y, 3.2, 1.7), stone)
p.add(rect(43.5, 54, 13, 15), stone + 1)
p.add(ell(50, 54, 6.5, 6.5), stone + 1)
p.add(rect(45, 55, 10, 14), band=bline(wood, 2, 45, 0, 55, 0))
p.add(ell(50, 55, 5, 5), wood)
for x in (47, 50, 53):
    p.dec(dict(line([x, 49, x, 69], 0.4), **{"in": rect(45, 50, 10, 19)}), "#7A4E2C")
p.dec(circ(52.6, 62.5, 0.6), "#7A4E2C")
for k, x in enumerate([9, 21, 26, 34, 66, 74, 79, 91]):
    p.add(circ(x, 68.6, 2.6), trees + k % 2)
# moat, bridge and banks
p.add(blob([(-4, 72), (20, 70), (50, 71), (80, 70), (104, 72), (104, 81), (80, 80), (50, 81.5), (20, 80), (-4, 81)]), band=bline(moat, 3, 0, 70, 0, 81))
for x, y, rx in [(10, 75, 5), (28, 77.5, 4), (72, 77, 4.5), (90, 75, 5)]:
    p.add(ell(x, y, rx, 0.8), moat)
p.add(polyp([(43.5, 69), (56.5, 69), (60, 83), (40, 83)]), band=bline(stone, 2, 40, 0, 60, 0))
p.add(ell(50, 81, 5.5, 3.5), moat + 2, inside=rect(0, 72, 100, 9))
for sx in (-1, 1):
    p.add(line([50 + sx * 6.6, 69, 50 + sx * 10.2, 83], 1.3), stone + 1)
p.add(blob([(-4, 80), (20, 79), (50, 81), (80, 79), (104, 80), (104, 104), (-4, 104)]), band=bline(hill, 3, 0, 80, 0, 100, 0.04))
p.add(polyp([(40, 82.5), (60, 82.5), (72, 104), (28, 104)]), path)
for r in range(3):
    y = 86 + r * 5.6
    half = 11.5 + r * 2.8
    for k in range(4):
        x0 = 50 - half + k * half / 2
        p.add(blob([(x0 + 0.5, y - 1.5), (x0 + half / 2 - 0.5, y - 1.5), (x0 + half / 2 - 0.3, y + 1.6), (x0 + 0.3, y + 1.6)], 3), path + 1)
for x, y, r in [(5, 66, 7), (95, 66, 7), (11, 86, 8), (90, 88, 8.5), (2, 94, 7), (98, 98, 6)]:
    p.add(rect(x - r * 0.15, y + r * 0.6, r * 0.3, r * 1.1), trunk)
    p.add(circ(x, y, r), band=bradial(trees, 3, x - r * 0.3, y - r * 0.3, 0, r * 1.25))
for k, (x, y) in enumerate([(22, 86), (28, 92), (20, 96), (34, 98), (76, 86), (72, 93), (80, 97), (66, 99), (24, 74.5), (78, 74.5), (64, 85)]):
    c = [red, orange, purpr, pinkr, bow + 2, white][k % 6]
    p.add(star(x, y, 2.6, 1.5), c)
    p.dec(circ(x, y, 0.6), "#FFFFFF" if c == bow + 2 else "#FFE45C")
pics.append(p)
