"""Princess shelf, the second six: a baby unicorn, a fairy, a tea party, a flying unicorn, a carriage and a unicorn garden."""
import math, random, sys
from shapes import *
from royal import *

pics = []

# ---------- Baby Unicorn ----------
p = Pic("baby-unicorn", "Baby Unicorn", 3, 10, 480)
sky = p.pal("#D4F0FF")
white = p.pal("#FFFFFF")
grass = p.pal("#A8E07E")
coat = p.pal("#FCE9F3")
pink = p.pal("#FF9EC4")
yel = p.pal("#FFE27A")
mint = p.pal("#9EE6C4")
blue = p.pal("#8EC5FF")
lav = p.pal("#C9A7F5")
gold = p.pal("#FFC94A")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r in [(18, 14, 5), (25, 10, 6), (32, 14, 5), (80, 12, 4), (86, 9, 5), (92, 12, 4)]:
    p.add(circ(x, y, r), white)
p.add(circ(10, 32, 5.5), yel)
p.add(blob([(-4, 76), (25, 71), (55, 74), (80, 70), (104, 73), (104, 104), (-4, 104)]), grass)
for x, y, c in [(10, 86, pink), (22, 94, yel), (84, 88, lav), (92, 78, pink), (70, 95, blue), (6, 96, lav)]:
    flower(p, x, y, 1.8, 2.3, [c], yel if c != yel else pink, 1.3)
unicorn(p, 48, 56, 1.5, dict(coat=coat, coat2=white, hoof=gold, horn=gold, blush=pink, mane=[pink, yel, mint, blue, lav]), pose="prance")
for x, y in [(10, 60), (90, 46), (90, 30)]:
    p.add(star(x, y, 3.5, 1.6), yel)
pics.append(p)

# ---------- Fairy Princess ----------
p = Pic("fairy", "Fairy Princess", 4, 9, 480)
sky = p.pal("#E6DBFF", "#FFE0EE")
moon = p.pal("#FFF3C4")
starc = p.pal("#FFE066")
white = p.pal("#FFFFFF")
grass = p.pal("#A3DE8A", "#7CC66A")
cap = p.pal("#FF6B6B")
stem = p.pal("#FFEBD2")
hair = p.pal("#3A2E3F")
skin = p.pal("#E8B48F")
blush = p.pal("#FF9AA8")
gold = p.pal("#FFC43D")
gem = p.pal("#5EC4F0")
dress = p.pal("#7ED9B5", "#C8F2E0")
ribbon = p.pal("#B77BF0")
wing = p.pal("#BDE7FF", "#FFC6E8")
p.add(rect(0, 0, 100, 80), band=bline(sky, 2, 0, 0, 0, 80, 0.04))
p.add(circ(84, 15, 7.5), moon)
for x, y, R1 in [(12, 10, 2.6), (30, 18, 1.8), (66, 8, 2.2), (92, 34, 1.8), (8, 34, 2), (72, 30, 1.6), (22, 46, 1.6)]:
    p.add(star(x, y, R1, R1 * 0.45), starc)
for sx in (-1, 1):
    p.add(ell(50 + sx * 16, 29, 13, 7.5, -40 * sx), wing)
    p.add(ell(50 + sx * 14.5, 45, 8.5, 5, 30 * sx), wing + 1)
    p.add(circ(50 + sx * 22, 24, 2), white)
    p.add(circ(50 + sx * 19, 48, 1.4), white)
p.add(blob([(-4, 80), (22, 76), (50, 79), (78, 75), (104, 78), (104, 104), (-4, 104)]), band=bline(grass, 2, 0, 78, 0, 100, 0.05))
for x, top, w, h in [(13, 60, 22, 13), (89, 68, 15, 10), (76, 84, 9, 6)]:
    p.add(rect(x - w * 0.18, top + h * 0.55, w * 0.36, h * 1.25), stem)
    p.add(blob([(x - w / 2, top + h * 0.6), (x - w * 0.42, top + h * 0.15), (x, top - h * 0.25), (x + w * 0.42, top + h * 0.15), (x + w / 2, top + h * 0.6)], 5), cap)
    for dx, dy, r in [(-0.25, 0.25, 0.09), (0.15, 0.05, 0.1), (0.32, 0.38, 0.07), (-0.05, 0.42, 0.06)]:
        p.add(circ(x + dx * w, top + dy * h, r * w), white)
princess(p, 50, 16, 1.0, dict(hair=hair, skin=skin, blush=blush, crown=gold, gem=gem, pearl=white, dress=dress, dress2=dress + 1,
                              dress3=dress, sleeve=dress + 1, ribbon=ribbon, shoe=ribbon))
p.add(line([52.4, 55, 63.5, 39], 1), gold)
p.add(star(64.5, 37.5, 4, 1.8), starc)
for x, y, r in [(70, 33, 1), (73.5, 37, 0.8), (68, 29, 0.7)]:
    p.add(circ(x, y, r), starc)
for x, y, c in [(6, 88, ribbon), (24, 94, gem), (36, 86, cap), (64, 90, ribbon), (94, 92, gem), (60, 97, cap), (12, 97, starc)]:
    flower(p, x, y, 1.6, 2, [c], starc if c != starc else cap, 1.1)
pics.append(p)

# ---------- Tea Party ----------
p = Pic("tea-party", "Tea Party", 4, 9, 480)
wall = p.pal("#FFE2EE", "#FFF6FA")
pink = p.pal("#FF8FB8")
yel = p.pal("#FFD84D")
mint = p.pal("#9EE6C4")
lav = p.pal("#C9A7F5")
cloth = p.pal("#E6DCFF")
white = p.pal("#FFFFFF")
blue = p.pal("#8EC5FF")
gold = p.pal("#FFC94A")
cream = p.pal("#FFF0D6")
ltpink = p.pal("#FFC6DD")
red = p.pal("#E8394D")
sponge = p.pal("#F3CF95")
choc = p.pal("#9A5B3C")
for k in range(17):
    p.add(rect(k * 6, 0, 6, 64), wall + k % 2)
pts = []
for k in range(21):
    t = k / 20
    pts.append((t * 100, 7 + 7 * math.sin(math.pi * (2 * t % 1))))
p.add(line(flat(pts), 0.8), gold)
for k in range(1, 20):
    if k == 10: continue
    x, y = pts[k]
    p.add(polyp([(x - 2.4, y + 0.2), (x + 2.4, y + 0.2), (x, y + 6)]), [pink, yel, mint, lav][k % 4])
p.add(rect(0, 64, 100, 36), cloth)
for k in range(26):
    p.add(circ(k * 4 + 2, 86, 2), white)
p.add(rect(0, 86, 100, 14), cloth)
for k in range(7):
    x = 4 + k * 15
    p.add(heart(x + 3.5, 93, 3.4), pink if k % 2 else lav)
# teapot
p.add({"ring": [19.5, 54, 5.2, 2.2]}, blue)
p.add(blob([(38, 57), (41, 56), (47.5, 45.5), (50.5, 45.6), (45, 58), (41, 62.5)], 4), blue)
p.add(ell(29, 55.5, 11, 9.2), blue)
for x, y in [(25, 54), (33, 54), (29, 59)]:
    p.add(heart(x, y, 4), pink)
p.add(ell(29, 64.6, 7.5, 1.6), gold)
p.add(blob([(23.5, 47.5), (24.5, 44), (29, 42.4), (33.5, 44), (34.5, 47.5)], 4), blue)
p.add(ell(29, 47.4, 7, 1.6), gold)
p.add(circ(29, 41.4, 1.7), gold)
# layer cake with a crown
p.add(ell(52, 80, 14, 2.6), white)
p.add(rect(41, 70, 22, 9.6), sponge)
p.add(rect(41, 73.6, 22, 2), choc)
p.add(blob([(41, 70), (63, 70), (63, 72.4), (59, 71.8), (56.5, 73.6), (53, 72), (49.5, 73.8), (46, 72), (43, 73.4), (41, 72.4)], 3), ltpink)
p.add(rect(44.5, 62.4, 15, 7.6), sponge)
p.add(blob([(44.5, 62.4), (59.5, 62.4), (59.5, 64.6), (56, 64), (53.5, 65.6), (50.5, 64), (47.5, 65.4), (44.5, 64.6)], 3), ltpink)
p.add(polyp([(47.5, 62.6), (47, 56.5), (49.5, 59), (52, 54.5), (54.5, 59), (57, 56.5), (56.5, 62.6)]), gold)
p.add(circ(52, 59.8, 1), red)
for x in (45, 51, 57):
    p.add(circ(x + 1, 76.2, 0.9), red)
# cups and saucers
for cx, cy, sc in [(76, 76, 1.15), (12, 76, 1.15)]:
    S = lambda a, b: (cx + a * sc, cy + b * sc)
    p.add(ell(cx, cy + 4.5 * sc, 8 * sc, 1.9 * sc), blue)
    p.add({"ring": [cx + 6.6 * sc, cy - 2.2 * sc, 2.2 * sc, 1.1 * sc]}, white)
    p.add(blob([S(-6.5, -5.5), S(6.5, -5.5), S(5.5, 0), S(3, 3.6), S(-3, 3.6), S(-5.5, 0)], 4), white)
    p.add(heart(cx, cy - 1 * sc, 3.6 * sc), pink)
    p.add(ell(cx, cy - 5.5 * sc, 6.5 * sc, 1.3 * sc), gold)
    for dx in (-2.2, 2.2):
        p.dec(line(flat(smooth([S(dx, -7.5), S(dx + 1.2, -10), S(dx - 0.6, -12.5), S(dx + 0.6, -15)], False, 4)), 0.45), "#C4B5D8")
# cake stand
p.add(rect(88.3, 38, 1.4, 30), gold)
for y, rx in [(40, 7.5), (53, 10)]:
    p.add(ell(89, y, rx, 1.6), gold)
p.add(blob([(85.5, 39.4), (92.5, 39.4), (93.8, 34.4), (84.2, 34.4)], 2), lav)
for x, y, r in [(86.3, 33.6, 2.3), (89, 32.2, 2.7), (91.7, 33.6, 2.3), (89, 29.8, 1.6)]:
    p.add(circ(x, y, r), cream)
p.add(circ(89, 27.4, 1.1), red)
for x, c in [(82.5, yel), (89, mint), (95.5, pink)]:
    p.add(ell(x, 51, 3, 1.3), c)
    p.add(ell(x, 49.3, 2.8, 0.7), cream)
    p.add(ell(x, 47.8, 3, 1.3), c)
pics.append(p)

# ---------- Flying Unicorn ----------
p = Pic("flying-unicorn", "Flying Unicorn", 5, 8, 600)
night = p.pal("#1C2254", "#262E6B", "#343C85", "#454D9E", "#5A5FB3")
moon = p.pal("#FFF6D8", "#FFEBB0", "#FFDD85")
stary = p.pal("#FFE066")
white = p.pal("#FFFFFF")
cloud = p.pal("#ECE7FF", "#D6CCF7", "#BDB0EC", "#A497DC")
bow = p.pal("#FFB3C6", "#FFCFA3", "#FFF0A3", "#C8F0B0", "#B3DCFF", "#D7C2FF")
coat2 = p.pal("#E6E1F5")
gold = p.pal("#FFC94A")
blush = p.pal("#FF9AA8")
wing = p.pal("#DDF0FF", "#FFD3EA")
hill = p.pal("#2A2F63", "#22264F", "#1A1D3D")
castle = p.pal("#3A4282", "#4B3F8C")
p.add(rect(0, 0, 100, 100), band=bline(night, 5, 0, 0, 0, 80, 0.03))
p.add(circ(18, 18, 10), band=bradial(moon, 3, 15, 15, 2, 12))
for x, y, r in [(14, 22, 1.8), (22, 14, 1.3), (21, 24, 1)]:
    p.add(circ(x, y, r), moon + 2)
rnd = random.Random(4)
placed = 0
while placed < 26:
    x, y = rnd.uniform(3, 97), rnd.uniform(3, 70)
    if math.hypot(x - 18, y - 18) < 14 or (40 < x < 95 and 2 < y < 66): continue
    p.add(star(x, y, 1.8, 0.8) if placed % 3 == 0 else circ(x, y, 0.7), stary if placed % 2 else white)
    placed += 1
for x, y in [(48, 4), (96, 8), (94, 60), (40, 70)]:
    p.add(star(x, y, 1.6, 0.7), stary)
p.add(blob([(-4, 84), (12, 78), (30, 80), (52, 76), (70, 78), (88, 74), (104, 76), (104, 104), (-4, 104)]), band=bline(hill, 3, 0, 76, 0, 100, 0.04))
for x, top, w in [(74, 62, 5), (81, 56, 6), (88, 62, 5)]:
    p.add(rect(x - w / 2, top, w, 80 - top), castle)
    p.add(polyp([(x - w / 2 - 1, top + 0.2), (x, top - 7), (x + w / 2 + 1, top + 0.2)]), castle + 1)
    p.add(rect(x - 0.7, top + 3, 1.4, 2.2), stary)
p.add(rect(72, 68, 18, 12), castle)
for x in (76, 80, 84):
    p.add(rect(x, 71, 1.4, 2.2), stary)
for k in range(6):
    p.add({"ring": [6, 100, 56 - k * 3.4, 3.5]}, bow + k, inside=rect(0, 0, 34, 100))
for x, y, r, c in [(33, 56, 5.5, 1), (37.5, 61, 5, 0), (31.5, 64, 5, 2), (36, 67, 4.5, 1)]:
    p.add(circ(x, y, r), cloud + c)
for x, y, r, c in [(4, 90, 9, 3), (16, 86, 10, 2), (30, 90, 9, 3), (44, 93, 8, 3), (58, 95, 9, 3), (74, 96, 8, 3), (92, 94, 9, 3),
                   (9, 95, 8, 1), (24, 96, 8, 1), (38, 98, 8, 1), (52, 99, 7, 1), (66, 100, 8, 1), (84, 100, 8, 1), (100, 99, 7, 1),
                   (16, 101, 7, 0), (32, 103, 7, 0), (60, 104, 8, 0), (90, 104, 7, 0)]:
    p.add(circ(x, y, r), cloud + c)
for x, y, r, c in [(62, 70, 6, 1), (70, 68, 7, 0), (79, 71, 5.5, 2), (70, 73, 5, 1)]:
    p.add(circ(x, y, r), cloud + c)
unicorn(p, 62, 44, 1.28, dict(coat=white, coat2=coat2, hoof=gold, horn=gold, blush=blush, mane=[bow, bow + 4, bow + 5, bow + 3, bow + 2],
                             wing1=wing, wing2=wing + 1), pose="fly", wings=True)
for x, y in [(30, 46), (35, 40), (27, 39)]:
    p.add(sparkle(x, y, 2.2, 0.7), stary)
pics.append(p)

# ---------- Royal Carriage ----------
p = Pic("carriage", "Royal Carriage", 6, 6, 800)
sky = p.pal("#B9B3F2", "#D3B0EC", "#F2B2D2", "#FFC2B8", "#FFD9A8")
sun = p.pal("#FFF2B8", "#FFE08A", "#FFC766")
white = p.pal("#FFFFFF")
cloud2 = p.pal("#FFE3EE")
far = p.pal("#B7C9E8", "#9FB4DD")
cwall = p.pal("#ECE5F8", "#D8CDF1")
croof = p.pal("#9D86D9", "#7E66C4")
near = p.pal("#B8E39A", "#97D37A", "#78BE5E")
tree = p.pal("#6DC17B", "#50A964", "#3C904F")
trunk = p.pal("#9A6B4A")
road = p.pal("#F1DFC0", "#E3CBA0", "#D2B482")
pink = p.pal("#FF8FB8")
yel = p.pal("#FFD84D")
purple = p.pal("#B77BF0")
body = p.pal("#FFD6E7", "#FFBCD6", "#F79CC1", "#E97BAB")
gold = p.pal("#FFE38A", "#FFC94A", "#E09F1F")
glass = p.pal("#D4EEFF", "#A8D8FF")
coat2 = p.pal("#ECE7F7")
blush = p.pal("#FF9AA8")
blanket = p.pal("#7A6FF0")
mint = p.pal("#9EE6C4")
p.add(rect(0, 0, 100, 62), band=bline(sky, 5, 0, 0, 0, 56, 0.02))
p.add(circ(62, 47, 11), band=bradial(sun, 3, 62, 47, 1, 11))
for x, y, r in [(12, 14, 4.5), (18, 10.5, 5.5), (25, 14, 4.5), (78, 11, 4), (84, 8, 5), (90, 11, 4)]:
    p.add(circ(x, y, r), white)
for x, y, rx in [(18.5, 16.5, 7.5), (84, 13, 6.5)]:
    p.add(ell(x, y, rx, 1.8), cloud2)
for x, y in [(38, 16), (44, 20), (70, 24)]:
    p.dec(line(flat(arc(x - 1.1, y, 1.1, 0.8, 200, 340, 6)) + flat(arc(x + 1.1, y, 1.1, 0.8, 200, 340, 6)), 0.4), "#6A5E8A")
p.add(blob([(-4, 56), (16, 47), (36, 50), (60, 46), (82, 50), (104, 46), (104, 72), (-4, 72)]), band=bline(far, 2, 0, 46, 0, 66, 0.03))
for x, top, w in [(9.5, 31, 5), (26.5, 31, 5), (18, 26, 6)]:
    p.add(rect(x - w / 2, top, w, 49 - top), band=bline(cwall, 2, x - w / 2, 0, x + w / 2, 0))
    p.add(polyp([(x - w / 2 - 0.9, top + 0.2), (x, top - 7), (x + w / 2 + 0.9, top + 0.2)]), band=bline(croof, 2, x - w / 2, 0, x + w / 2, 0))
    p.add(rect(x - 0.7, top + 3.5, 1.4, 2.4), sun + 1)
p.add(rect(11.5, 38, 13, 11), band=bline(cwall, 2, 11.5, 0, 24.5, 0))
for k in range(5):
    p.add(rect(11.5 + k * 2.8, 36.4, 1.6, 1.8), cwall)
p.add(rect(16.3, 43.5, 3.4, 5.5), croof + 1)
p.add(circ(18, 43.5, 1.7), croof + 1)
p.add(blob([(-4, 68), (18, 61), (40, 64), (64, 59), (86, 63), (104, 60), (104, 90), (-4, 90)]), band=bline(near, 3, 0, 60, 0, 84, 0.04))
for x, y, r in [(7, 56, 6.5), (93, 54, 7), (81, 59, 4.6), (50, 57, 3.8)]:
    p.add(rect(x - r * 0.16, y + r * 0.6, r * 0.32, r * 1.1), trunk)
    p.add(circ(x, y, r), band=bradial(tree, 3, x - r * 0.3, y - r * 0.3, 0, r * 1.25))
p.add(rect(0, 82, 100, 18), road)
for r in range(4):
    y = 84.2 + r * 4.3
    off = (r % 2) * 3.5
    k = 0
    x = -3.5 + off
    while x < 100:
        w = 6.4 + (k % 3) * 0.8
        p.add(blob([(x + 0.5, y - 1.4), (x + w - 0.5, y - 1.4), (x + w - 0.3, y + 1.4), (x + 0.3, y + 1.4)], 3), road + 1 + (r + k) % 2)
        x += w + 0.4
        k += 1
rnd = random.Random(21)
for k in range(16):
    x, y = rnd.uniform(2, 98), rnd.uniform(68, 80)
    if 10 < x < 50 and y > 66: continue
    flower(p, x, y, 1.2, 1.5, [[pink, yel, purple][k % 3]], yel if k % 3 != 1 else pink, 0.9)
# the carriage
p.add(line(flat(smooth([(44, 72), (55, 68.5), (66, 66.5)], False, 4)), 1.2), gold + 2)
p.add(ell(31, 60, 15.5, 13.8), body + 3)
p.add(ell(31, 60, 11.5, 14), body + 2)
p.add(ell(31, 60, 7.4, 14.2), body + 1)
p.add(ell(31, 60, 3.4, 14.3), body)
p.add(curve([(14.5, 66), (22, 73.5), (31, 75.2), (40, 73.5), (47.5, 66)], 2.4), gold + 2)
p.add(ell(31, 58.4, 7, 8.4), gold + 1)
p.add(ell(31, 58.4, 5.7, 7.1), band=bline(glass, 2, 0, 52, 0, 64))
win = ell(31, 58.4, 5.7, 7.1)
for sx in (-1, 1):
    p.add(blob([(31 + sx * 6, 51), (31 + sx * 1.4, 51), (31 + sx * 3.2, 57), (31 + sx * 3.6, 66), (31 + sx * 6, 66)], 4), purple, inside=win)
p.add(polyp([(25.5, 47.8), (25, 42.2), (28, 44.8), (31, 40.6), (34, 44.8), (37, 42.2), (36.5, 47.8)]), gold + 1)
p.add(circ(31, 45.4, 1.2), pink)
for x, y in [(25, 42.2), (31, 40.6), (37, 42.2)]:
    p.add(circ(x, y, 0.9), white)
p.add(rect(46.2, 54, 2.6, 4.2), gold + 1)
p.add(rect(46.8, 54.8, 1.4, 2.6), yel)
p.add(polyp([(45.8, 54.2), (47.5, 52), (49.2, 54.2)]), gold + 2)
for x, y, r, w in [(20, 80, 8.4, 1.9), (42.5, 82.4, 6, 1.6)]:
    p.add({"ring": [x, y, r, w]}, gold + 1)
    for k in range(8):
        a = math.radians(k * 45 + 10)
        p.add(line([x + 1.6 * math.cos(a), y + 1.6 * math.sin(a), x + (r - w / 2) * math.cos(a), y + (r - w / 2) * math.sin(a)], 0.9), gold + 2)
    p.add(circ(x, y, 1.9), gold)
p.add(line([20, 80, 31, 76, 42.5, 82.4], 1.1), gold + 2)
unicorn(p, 73, 64, 1.05, dict(coat=white, coat2=coat2, hoof=gold + 1, horn=gold + 1, blush=blush, mane=[pink, yel, purple, mint, sky]), pose="prance")
p.add(blob([(66.5, 57.4), (78.5, 57.2), (78, 65.5), (72.5, 67), (67, 65.5)], 4), blanket)
p.add(line([66.8, 65.6, 72.5, 67.1, 77.8, 65.6], 0.9), gold + 1)
p.add(circ(72.5, 61, 1.4), gold + 1)
pics.append(p)

# ---------- Unicorn Garden ----------
p = Pic("unicorn-garden", "Unicorn Garden", 6, 6, 800)
sky = p.pal("#C8E8FF", "#DAF0FF", "#EBF7FF")
white = p.pal("#FFFFFF")
fartree = p.pal("#A6D9A9", "#8ACB92")
hedge = p.pal("#6DC17B", "#55AD68", "#3F9555")
vine = p.pal("#5BB06E", "#3F9353")
roses = p.pal("#FF8FB8", "#FF5C8A", "#FFE066")
grass = p.pal("#C2EC9E", "#A6DF82", "#8BCF69")
path = p.pal("#F6E7C8", "#E6D0A4")
purple = p.pal("#B77BF0")
orange = p.pal("#FFA94D")
mint = p.pal("#9EE6C4")
blue = p.pal("#8EC5FF")
hair = p.pal("#D9653B")
skin = p.pal("#FDD9C0")
blush = p.pal("#FF9AA8")
gold = p.pal("#FFC43D")
gem = p.pal("#5EC4F0")
dress = p.pal("#FFE0EC", "#FFC2DA", "#F79CC4")
coat2 = p.pal("#ECE7F7")
p.add(rect(0, 0, 100, 50), band=bline(sky, 3, 0, 0, 0, 46, 0.03))
for x, y, r in [(22, 12, 4.5), (28, 9, 5.5), (35, 12, 4.5), (64, 16, 4), (70, 13, 5), (76, 16, 4)]:
    p.add(circ(x, y, r), white)
for k in range(12):
    x = -2 + k * 9.4
    p.add(circ(x, 42 - (k % 2) * 2.5, 6.5), fartree + k % 2)
p.add(rect(0, 44, 100, 16), band=bline(hedge, 3, 0, 44, 0, 60, 0.05))
for k in range(17):
    p.add(circ(k * 6.25, 44.5, 3.4), hedge)
p.add(rect(0, 58, 100, 42), band=bline(grass, 3, 0, 58, 0, 100, 0.04))
p.add(polyp([(45, 58.5), (55, 58.5), (68, 100), (32, 100)]), path)
for r in range(6):
    y = 62 + r * 6.4 + r * r * 0.25
    half = 3.2 + r * 1.4
    p.add(blob([(50 - half, y - 1.2 - r * 0.2), (50 + half, y - 1.2 - r * 0.2), (50 + half + 0.4, y + 1.2 + r * 0.25), (50 - half - 0.4, y + 1.2 + r * 0.25)], 3), path + 1)
arch_in = rect(0, -10, 100, 50)
p.add({"ring": [50, 46, 44, 5]}, vine, inside=arch_in)
for x in (6, 94):
    p.add(rect(x - 2.5, 46, 5, 56), vine)
spots = [(50 + 44 * math.cos(math.radians(a)), 46 - 44 * math.sin(math.radians(a))) for a in range(6, 180, 10)]
spots += [(x, y) for x in (6, 94) for y in (52, 60, 68, 76, 84, 92)]
for k, (x, y) in enumerate(spots):
    p.add(ell(x + 1.8, y + 1.4, 1.9, 1, 30 + k * 40), vine + 1)
    p.add(circ(x, y, 2.3), roses + k % 3)
    p.add(circ(x, y, 1), roses + (k + 1) % 3)
for k in range(14):
    x = 9 + k * 6.3
    if 30 < x < 70: continue
    y = 95 + (k % 2) * 1.5
    p.add(line([x, y + 5, x, y], 0.7), vine + 1)
    p.add(polyp([(x - 1.5, y - 2.8), (x - 0.7, y - 1.5), (x, y - 3), (x + 0.7, y - 1.5), (x + 1.5, y - 2.8), (x + 1.4, y - 0.4), (x, y + 0.7), (x - 1.4, y - 0.4)]),
          [roses, purple, orange, roses + 1][k % 4])
princess(p, 29, 24, 0.95, dict(hair=hair, skin=skin, blush=blush, crown=gold, gem=gem, pearl=white, dress=dress + 1, dress2=dress,
                               dress3=dress + 2, sleeve=dress, ribbon=purple, shoe=purple,
                               skirtband=bline(dress, 3, 12, 0, 46, 0, 0.06)), bouquet=[roses, roses + 2, white])
unicorn(p, 71, 64, 1.05, dict(coat=white, coat2=coat2, hoof=gold, horn=gold, blush=blush, mane=[roses, roses + 2, purple, mint, blue]), d=-1)
for x, y, a, c in [(24, 14, -10, purple), (84, 24, 15, blue), (60, 36, 5, roses)]:
    for sx in (-1, 1):
        p.add(ell(x + 1.6 * sx, y - 0.7, 1.8, 2.3, 25 * sx + a), c)
        p.add(ell(x + 1.3 * sx, y + 1.6, 1.2, 1.5, 40 * sx + a), roses + 2)
    p.dec(line([x, y - 1.8, x, y + 2.2], 0.5), INK)
for x, y in [(44, 8), (50, 12)]:
    p.dec(line(flat(arc(x - 1.1, y, 1.1, 0.8, 200, 340, 6)) + flat(arc(x + 1.1, y, 1.1, 0.8, 200, 340, 6)), 0.4), "#5B5F7A")
pics.append(p)
