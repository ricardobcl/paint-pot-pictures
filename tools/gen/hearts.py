"""The Hearts shelf."""
import math, random, sys
from shapes import *
from royal import INK

pics = []

# ---------- Heart Balloons ----------
p = Pic("heart-balloons", "Heart Balloons", 2, 17, 240)
sky = p.pal("#D4F0FF")
white = p.pal("#FFFFFF")
red = p.pal("#FF4F7B")
pink = p.pal("#FF9EC4")
purple = p.pal("#B77BF0")
yel = p.pal("#FFD84D")
grass = p.pal("#A8E07E")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(12, 12, 6.5), yel)
for x, y, r in [(74, 12, 5.5), (81, 8.5, 6.5), (88, 12, 5.5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 88), (30, 84), (60, 87), (104, 83), (104, 104), (-4, 104)]), grass)
balloons = [(21, 38, 24, red), (42, 25, 26, pink), (63, 26, 25, purple), (82, 40, 22, yel)]
for x, y, s, c in balloons:
    p.dec(line([x, y + 0.48 * s, 50, 84], 0.5), "#6B7390")
    p.add(heart(x, y, s), c)
    p.add(polyp([(x - 1.4, y + 0.52 * s + 1.6), (x + 1.4, y + 0.52 * s + 1.6), (x, y + 0.48 * s - 0.4)]), c)
    p.dec(ell(x - 0.22 * s, y - 0.18 * s, 0.07 * s, 0.12 * s, 35), "#FFFFFF")
for sx in (-1, 1):
    p.add(polyp([(50, 85), (50 + sx * 5, 82), (50 + sx * 5, 88)]), red)
p.add(circ(50, 85, 1.6), pink)
for x, y, s, c in [(10, 60, 6, pink), (90, 62, 7, red), (30, 70, 5, purple), (72, 72, 5, pink)]:
    p.add(heart(x, y, s), c)
pics.append(p)

# ---------- Teddy Bear ----------
p = Pic("teddy", "Teddy Bear", 3, 10, 480)
bg = p.pal("#FFEAF2")
fur = p.pal("#C98B5A")
fur2 = p.pal("#EBC092")
red = p.pal("#FF4F7B")
pink = p.pal("#FF9EC4")
blue = p.pal("#7EC8F0")
rug = p.pal("#C9AEF2", "#EADFFF")
p.add(rect(0, 0, 100, 100), bg)
for k, (rx, ry) in enumerate([(46, 10), (37, 7.8), (28, 5.6), (19, 3.6)]):
    p.add(ell(50, 90, rx, ry), rug + k % 2)
for sx in (-1, 1):
    p.add(ell(50 + sx * 15, 82, 10, 8), fur)
    p.add(ell(50 + sx * 19, 83.5, 5, 5.6, -15 * sx), fur2)
p.add(ell(50, 66, 20, 19), fur)
p.add(ell(50, 71, 12, 12), fur2)
for sx in (-1, 1):
    p.add(ell(50 + sx * 18.5, 61, 6.5, 11, 35 * sx), fur)
p.add(heart(50, 67, 23), red)
p.add(heart(50, 66, 10), pink)
p.dec(ell(44, 62, 1.4, 2.4, 35), "#FFFFFF")
for sx in (-1, 1):
    p.add(circ(50 + sx * 10.8, 65.5, 4.3), fur)
for sx in (-1, 1):
    p.add(circ(50 + sx * 14, 23, 6.5), fur)
    p.add(circ(50 + sx * 14, 23, 3.8), fur2)
p.add(circ(50, 36, 16), fur)
p.add(ell(50, 42.5, 7.5, 6), fur2)
for sx in (-1, 1):
    p.add(ell(50 + sx * 10.5, 40.5, 2.8, 1.8), pink)
    p.dec(circ(50 + sx * 7, 34.5, 1.8), INK)
    p.dec(circ(50 + sx * 7 - 0.6, 33.8, 0.6), "#FFFFFF")
    p.add(polyp([(50, 53), (50 + sx * 8.5, 49.2), (50 + sx * 8.5, 56.8)]), blue)
p.add(circ(50, 53, 2.2), pink)
p.dec(ell(50, 39.5, 2.4, 1.7), "#3B2A22")
p.dec(line([50, 41, 50, 43.2], 0.55), "#3B2A22")
for sx in (-1, 1):
    p.dec(line(flat(arc(50 + sx * 1.7, 43.2, 1.7, 1.3, 0 if sx > 0 else 0, 180, 6)), 0.55), "#3B2A22")
for x, y, s, c in [(16, 20, 9, pink), (84, 17, 10, red), (13, 46, 7, red), (87, 44, 8, pink), (9, 70, 6, pink), (91, 70, 6, red), (26, 8, 5, red), (72, 7, 5, pink)]:
    p.add(heart(x, y, s), c)
pics.append(p)

# ---------- Love Letter ----------
p = Pic("love-letter", "Love Letter", 3, 10, 480)
bg = p.pal("#F1E6FF")
white = p.pal("#FFFFFF")
cream = p.pal("#FFF3DE")
flap = p.pal("#FFD6E2", "#FFC0D2")
red = p.pal("#FF4F7B")
pink = p.pal("#FF9EC4")
purple = p.pal("#B77BF0")
gold = p.pal("#FFC94A")
p.add(rect(0, 0, 100, 100), bg)
for r in range(11):
    for c in range(11):
        x, y = c * 10 + (5 if r % 2 else 0), r * 10
        p.add(circ(x, y, 1.2), white)
p.add(polyp([(16, 49), (50, 26), (84, 49)]), flap)
p.add(rect(25, 20, 50, 40), white)
for y in (33, 38, 43, 48):
    p.dec(line([31, y, 69 if y < 48 else 55, y], 0.5), "#C9BEDF")
p.add(heart(50, 26.5, 7), pink)
p.add(rect(16, 49, 68, 38), cream)
p.add(polyp([(16, 49), (50, 71), (16, 87)]), flap)
p.add(polyp([(84, 49), (50, 71), (84, 87)]), flap)
p.add(polyp([(16, 87), (50, 64), (84, 87)]), flap + 1)
p.add(blob([at(50, 70, 7 if k % 2 == 0 else 6.2, k * 30) for k in range(12)], 3), red)
p.add(heart(50, 70, 7), pink)
for x, y, s, c in [(44, 15, 7, red), (57, 10, 6, purple), (42, 5, 5, pink), (60, 2, 4, red), (12, 22, 10, purple), (88, 26, 11, red),
                   (10, 58, 8, pink), (90, 60, 9, purple), (14, 93, 7, red), (86, 94, 7, pink), (30, 94, 5, purple), (70, 95, 5, red)]:
    p.add(heart(x, y, s), c)
for x, y in [(28, 10), (74, 12), (6, 40), (94, 42)]:
    p.add(sparkle(x, y, 3, 1), gold)
pics.append(p)

# ---------- Heart Garden ----------
p = Pic("heart-garden", "Heart Garden", 4, 9, 480)
sky = p.pal("#CDEBFF", "#E4F4FF")
white = p.pal("#FFFFFF")
sun = p.pal("#FFD84D")
grass = p.pal("#A8E07E", "#86CF62")
leaf = p.pal("#4FAE57")
trunk = p.pal("#9A6B4A")
pot = p.pal("#E07B53", "#C9603B")
pink = p.pal("#FF8FB8")
red = p.pal("#FF4F7B")
purple = p.pal("#B77BF0")
orange = p.pal("#FFA94D")
blue = p.pal("#7EC8F0")
path = p.pal("#F3DDB3")
p.add(rect(0, 0, 100, 64), band=bline(sky, 2, 0, 0, 0, 64, 0.04))
p.add(heart(50, 14, 15), sun)
for k in range(8):
    a = -90 + k * 45
    if 30 < (a % 360) < 150: continue
    x0, y0 = at(50, 14, 10.5, a)
    x1, y1 = at(50, 14, 14.5, a)
    p.add(line([x0, y0, x1, y1], 1.6), sun)
for x, y, r in [(12, 14, 4.5), (18, 10.5, 5.5), (24, 14, 4.5), (76, 18, 4), (82, 15, 5), (88, 18, 4)]:
    p.add(circ(x, y, r), white)
for k in range(15):
    x = 1 + k * 7.1
    p.add(polyp([(x, 64), (x, 53), (x + 2.1, 50.4), (x + 4.2, 53), (x + 4.2, 64)]), white)
p.add(rect(0, 55, 100, 2), white)
p.add(rect(0, 60.4, 100, 2), white)
p.add(blob([(-4, 64), (30, 62), (60, 64.5), (104, 62), (104, 104), (-4, 104)]), band=bline(grass, 2, 0, 63, 0, 100, 0.05))
p.add(blob([(46, 63.5), (54, 63.5), (60, 76), (68, 104), (34, 104), (40, 76)]), path)
for sx in (-1, 1):
    x = 50 + sx * 33
    p.add(rect(x - 1.1, 52, 2.2, 22), trunk)
    p.add(heart(x, 44, 22), leaf)
    for dx, dy in [(-5, -4), (3, -5), (5, 2), (-3, 3), (0, 9)]:
        p.add(heart(x + dx, 44 + dy, 3.6), pink if (dx + dy) % 2 else red)
    p.add(polyp([(x - 7, 76), (x + 7, 76), (x + 5.5, 88), (x - 5.5, 88)]), pot)
    p.add(rect(x - 8, 73.5, 16, 3), pot + 1)
for k, (x, y, c) in enumerate([(28, 70, pink), (40, 80, red), (70, 70, purple), (60, 86, orange), (20, 90, blue), (82, 92, pink), (8, 78, purple), (93, 76, red)]):
    p.add(line([x, y + 2, x + (1 if k % 2 else -1), y + 12], 0.9), leaf)
    p.add(ell(x + (2.4 if k % 2 else -2.4), y + 8, 2.4, 1.1, 30 if k % 2 else -30), leaf)
    for j in range(5):
        a = -90 + j * 72
        hx, hy = at(x, y, 2.9, a)
        p.add(heart(hx, hy, 4.6, deg=a + 90), c)
    p.add(circ(x, y, 1.7), sun)
for x, y, c in [(30, 40, purple), (72, 34, blue), (88, 58, orange)]:
    for sx in (-1, 1):
        p.add(heart(x + sx * 2.6, y - 1.6, 4.6, deg=-53 * sx), c)
        p.add(heart(x + sx * 2.2, y + 1.8, 3.4, deg=-127 * sx), pink)
    p.dec(line([x, y - 2.4, x, y + 3], 0.7), INK)
    for sx in (-1, 1):
        p.dec(line([x, y - 2.4, x + sx * 1.6, y - 4.6], 0.35), INK)
pics.append(p)

# ---------- Patchwork Hearts ----------
p = Pic("patchwork", "Patchwork Hearts", 5, 8, 600)
binding = p.pal("#7A6FF0")
sash = p.pal("#FFF3DE")
gold = p.pal("#FFC94A")
white = p.pal("#FFFFFF")
pastel = [p.pal(c) for c in ["#FFE3EC", "#E3F2FF", "#FFF3C9", "#E6F8E9", "#F1E6FF", "#FFE8D6", "#DFF7F4", "#FCE4F7"]]
mid = [p.pal(c) for c in ["#FFC2D3", "#BFDFFF", "#FFE38A", "#BDEBC6", "#D9C2F5", "#FFD0AE", "#AEE9E1", "#F5C2EA"]]
strong = [p.pal(c) for c in ["#FF4F7B", "#FF8FB8", "#B77BF0", "#58A6E8", "#57C785", "#FFA94D", "#F2C230", "#E8507E"]]
p.add(rect(0, 0, 100, 100), binding)
for k in range(12):
    t = 2 + k * 96 / 11
    for (x, y) in {(t, 2), (t, 98), (2, t), (98, t)}:
        p.add(circ(x, y, 0.9), white)
p.add(rect(4, 4, 92, 92), sash)
S, G = 21.5, 2
rnd = random.Random(14)
kinds = ["stripes", "dots", "checks", "plain", "zigzag", "dots", "stripes", "checks"]
for i in range(4):
    for j in range(4):
        n = i * 4 + j
        x0, y0 = 4 + j * (S + G), 4 + i * (S + G)
        sq = rect(x0, y0, S, S)
        bgc, pat, hc = pastel[(n * 3) % 8], mid[(n * 3) % 8], strong[(n * 5 + 1) % 8]
        p.add(sq, bgc)
        kind = kinds[(n + i) % len(kinds)]
        if kind == "stripes":
            for k in range(-4, 9):
                p.add(line([x0 + k * 4.4, y0, x0 + k * 4.4 + S, y0 + S], 1.5), pat, inside=sq)
        elif kind == "dots":
            for a in range(5):
                for b in range(5):
                    p.add(circ(x0 + 2.2 + a * 4.3 + (2.15 if b % 2 else 0), y0 + 2.2 + b * 4.3, 1.1), pat, inside=sq)
        elif kind == "checks":
            for a in range(6):
                for b in range(6):
                    if (a + b) % 2 == 0: p.add(rect(x0 + a * S / 6, y0 + b * S / 6, S / 6, S / 6), pat)
        elif kind == "zigzag":
            for b in range(4):
                pts = [(x0 + a * S / 8, y0 + 3 + b * 5.3 + (1.6 if a % 2 else -1.6)) for a in range(9)]
                p.add(line(flat(pts), 1.3), pat, inside=sq)
        cx, cy = x0 + S / 2, y0 + S / 2 + 0.6
        p.add(heart(cx, cy, 15.5), white)
        p.add(heart(cx, cy, 13), hc)
        detail = n % 4
        if detail == 0:
            p.add(heart(cx, cy - 0.3, 6), strong[(n * 5 + 4) % 8])
        elif detail == 1:
            p.add(rect(cx - 8, cy - 1.4, 16, 2.6), white, inside=heart(cx, cy, 13))
        elif detail == 2:
            for dx in (-3, 0, 3):
                p.add(circ(cx + dx, cy - 1 + abs(dx) * -0.3, 1.1), white)
        else:
            p.add(heart(cx, cy - 0.3, 7.5), white)
            p.add(heart(cx, cy - 0.3, 5), strong[(n * 5 + 3) % 8])
for i in range(1, 4):
    for j in range(1, 4):
        p.add(circ(4 + j * (S + G) - G / 2, 4 + i * (S + G) - G / 2, 1.5), gold)
pics.append(p)

# ---------- Heart Mandala ----------
p = Pic("heart-mandala", "Heart Mandala", 6, 7, 800)
bg = p.pal("#FFF0F5", "#FCE1EC", "#F7CFE0", "#F0BCD3")
rose = p.pal("#FFD6E0", "#FFB3C6", "#FF8FAB", "#F06292")
coral = p.pal("#FFDCC5", "#FFBC97", "#F7965E", "#E06D35")
gold = p.pal("#FFF3C4", "#FFE066", "#FFC93C", "#E5A50A")
mint = p.pal("#D8F3DC", "#A7E3B8", "#74C69D", "#40916C")
teal = p.pal("#CFF4F6", "#90E0EF", "#48CAE4", "#0096C7")
indigo = p.pal("#D4DAFF", "#A6B4FF", "#7B8CF2", "#5465D6")
violet = p.pal("#EBD9FF", "#D0A8F5", "#B47BE8", "#9150D4")
magenta = p.pal("#FFD6F2", "#F7A1D9", "#E86FC0", "#C9469F")
red = p.pal("#FF6B8A", "#E8395F")
navy = p.pal("#3C4A7A")
white = p.pal("#FFFFFF")
C = 50
p.add(rect(0, 0, 100, 100), band=bradial(bg, 4, C, C, 40, 62, 0.02))
for cx, cy, a0 in [(0, 0, 0), (100, 0, 90), (100, 100, 180), (0, 100, 270)]:
    p.add(circ(cx, cy, 16), band=bradial(teal, 4, cx, cy, 5.5, 16))
    for k in range(5):
        a = a0 + 9 + k * 18
        hx, hy = at(cx, cy, 13.6, a)
        p.add(heart(hx, hy, 4.4, deg=a + 90), magenta + 2 + k % 2)
    p.add(circ(cx, cy, 5.5), red + (1 if a0 % 180 else 0))
    for k in range(4):
        p.add(circ(*at(cx, cy, 18.8, a0 + 12 + k * 22), 1.1), gold + 2)
for i in range(16):
    a = i * 22.5
    hx, hy = at(C, C, 43, a)
    p.add(heart(hx, hy, 8.4, deg=a - 90), band=bradial(magenta, 4, C, C, 39, 47.5))
    p.add(circ(*at(C, C, 44.5, a + 11.25), 1.6), violet + 2)
for i in range(32):
    p.add(circ(*at(C, C, 38.6, i * 11.25), 1), gold + 1)
p.add({"ring": [C, C, 36.4, 2.4]}, navy)
for i in range(32):
    p.add(circ(*at(C, C, 36.4, i * 11.25 + 5.6), 0.7), white)
for i in range(12):
    a = i * 30
    hx, hy = at(C, C, 29.5, a)
    p.add(heart(hx, hy, 10.5, deg=a + 90), band=bradial(rose, 4, C, C, 24.5, 34.5))
    hx, hy = at(C, C, 30.5, a + 15)
    p.add(heart(hx, hy, 4.4, deg=a + 15 - 90), band=bradial(indigo + 2 * (i % 2), 2, C, C, 28, 33))
    p.add(circ(*at(C, C, 25.6, a + 15), 1.2), mint + 2)
p.add({"ring": [C, C, 23.2, 1.8]}, gold + 3)
for i in range(24):
    p.add(circ(*at(C, C, 23.2, i * 15 + 7.5), 0.7), gold)
for i in range(8):
    a = i * 45
    hx, hy = at(C, C, 17, a)
    p.add(heart(hx, hy, 8, deg=a - 90), band=bradial(mint, 4, C, C, 13.5, 21))
    hx, hy = at(C, C, 17.6, a + 22.5)
    p.add(heart(hx, hy, 4.2, deg=a + 22.5 + 90), band=bradial(violet + 2 * (i % 2), 2, C, C, 15.5, 19.5))
p.add({"ring": [C, C, 12.2, 1.6]}, coral + 3)
for i in range(16):
    p.add(circ(*at(C, C, 10.4, i * 22.5), 0.8), coral + 1)
for i in range(4):
    a = i * 90 + 45
    hx, hy = at(C, C, 4.6, a)
    p.add(heart(hx, hy, 6.6, deg=a + 90), band=bradial(coral, 3, C, C, 1.5, 8.5))
p.add(circ(C, C, 1.8), gold + 2)
pics.append(p)
