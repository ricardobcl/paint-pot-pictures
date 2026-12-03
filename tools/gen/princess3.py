"""Princess shelf, set A: a crown, a frog prince, a rainbow unicorn, two mermaids and a stained-glass window."""
import math, random, sys
from shapes import *
from royal import *

pics = []

# ---------- Golden Crown ----------
p = Pic("crown", "Golden Crown", 1, 21, 240)
bg = p.pal("#EEE6FF")
gold = p.pal("#FFC93C")
red = p.pal("#EF3E5C")
blue = p.pal("#3FA9F5")
cushion = p.pal("#B57BEE")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, r in [(13, 14, 7), (87, 13, 6.5), (10, 50, 5.5), (90, 48, 6)]:
    p.add(star(x, y, r, r * 0.48), gold)
p.add(blob([(8, 76), (18, 66), (50, 63), (82, 66), (92, 76), (88, 90), (50, 94), (12, 90)]), cushion)
for sx in (-1, 1):
    p.add(blob([(50 + sx * 41, 76), (50 + sx * 45, 84), (50 + sx * 44.5, 90), (50 + sx * 37.5, 90), (50 + sx * 37, 84)], 4), gold)
    p.add(circ(50 + sx * 41, 74, 3.6), gold)
p.add(polyp([(22, 60), (17, 25), (34, 40), (50, 18), (66, 40), (83, 25), (78, 60)]), gold)
p.add(blob([(19, 56), (50, 54), (81, 56), (82, 69), (50, 72), (18, 69)], 4), gold)
for x, y, r in [(17, 25, 4.6), (50, 18, 5), (83, 25, 4.6)]:
    p.add(circ(x, y, r), white)
p.add(heart(50, 42, 14), red)
for x in (32, 68):
    p.add(ell(x, 47, 3.6, 4.6), blue)
p.add(ell(50, 63, 6, 4.2), red)
for x in (31, 69):
    p.add(circ(x, 62.5, 3.8), blue)
p.dec(ell(46.5, 39, 1.3, 2, 30), "#FFFFFF")
p.dec(ell(48, 61.6, 1, 1.5, 30), "#FFFFFF")
p.dec(line([16, 66, 50, 69, 84, 66], 0.6), "#9A63D6")
pics.append(p)

# ---------- Frog Prince ----------
p = Pic("frog-prince", "Frog Prince", 2, 17, 240)
water = p.pal("#A9DEF9")
pad = p.pal("#4FAF5A")
frog = p.pal("#9BE15D")
belly = p.pal("#E6F8B0")
gold = p.pal("#FFC93C")
pink = p.pal("#FF8FB8")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), water)
for x, y, rx, ry in [(14, 24, 11, 5), (86, 40, 10, 4.5), (12, 60, 8, 3.6)]:
    p.add(ell(x, y, rx, ry), pad)
    p.add(polyp([(x, y), (x + rx * 0.2, y - ry - 1), (x + rx * 0.75, y - ry - 1)]), water)
for k in range(5):
    a = math.radians(-90 + (k - 2) * 34)
    p.add(ell(84 + 6 * math.cos(a), 72 + 6 * math.sin(a), 2.8, 6.5, math.degrees(a) + 90), pink)
p.add(circ(84, 73, 3), gold)
p.add(ell(50, 82, 42, 13), pad)
p.add(polyp([(50, 82), (40, 97), (60, 97)]), water)
for sx in (-1, 1):
    p.add(ell(50 + sx * 19, 73, 10, 6.5, sx * 20), frog)
    p.add(ell(50 + sx * 25, 81, 7, 3, sx * 8), frog)
p.add(ell(50, 66, 17, 14), frog)
p.add(ell(50, 69, 11, 9.5), belly)
for sx in (-1, 1):
    p.add(ell(50 + sx * 9, 76, 3.4, 6, sx * -12), frog)
    p.add(ell(50 + sx * 10.5, 81.5, 5.4, 2.6), frog)
p.add(ell(50, 46, 22, 14), frog)
for sx in (-1, 1):
    p.add(circ(50 + sx * 13, 34, 8), frog)
    p.add(circ(50 + sx * 13, 34, 5.4), white)
    p.add(ell(50 + sx * 14, 50.5, 3.6, 2.4), pink)
p.add(polyp([(41.5, 33.5), (40.5, 21), (45.5, 26.5), (50, 18), (54.5, 26.5), (59.5, 21), (58.5, 33.5)]), gold)
p.add(circ(50, 29, 2.6), pink)
for sx in (-1, 1):
    p.dec(circ(50 + sx * 13 + 0.6, 35, 2.8), INK)
    p.dec(circ(50 + sx * 13 - 0.4, 33.8, 0.9), "#FFFFFF")
    p.dec(circ(50 + sx * 3, 42.5, 0.6), "#3E7A2E")
smile(p, 50, 48.5, 7.5, "#3E7A2E", 0.9)
for x, y, r in [(30, 12, 6), (70, 18, 5), (40, 94, 4)]:
    p.dec(line(flat(arc(x, y, r, r * 0.35, 200, 340, 10)), 0.6), "#FFFFFF")
pics.append(p)

# ---------- Rainbow Unicorn ----------
p = Pic("rainbow-unicorn", "Rainbow Unicorn", 3, 10, 480)
sky = p.pal("#D4F0FF")
white = p.pal("#FFFFFF")
bow = p.pal("#FF7373", "#FFB870", "#FFE27A", "#A6E59A", "#8EC5FF", "#C9A7F5")
pink = p.pal("#FF9EC4")
lilac = p.pal("#E6E1F5")
p.add(rect(0, 0, 100, 100), sky)
for k in range(6):
    p.add({"ring": [50, 66, 45 - k * 5, 5]}, bow + k, inside=rect(0, 0, 100, 66))
for x, y in [(8, 10), (30, 6), (70, 6), (92, 10), (93, 32), (7, 34), (50, 16)]:
    p.add(star(x, y, 3.4, 1.5), bow + 2)
for cx, sx in [(10, 1), (90, -1)]:
    for dx, dy, r, c in [(-7, 66, 6, lilac), (0, 62, 7.5, white), (7, 65, 6, white), (-2, 69, 6, white), (9, 70, 4.5, lilac)]:
        p.add(circ(cx + sx * dx, dy, r), c)
for x, y, r, c in [(6, 94, 10, lilac), (20, 90, 11, white), (36, 93, 10, lilac), (50, 90, 11, white), (64, 93, 10, lilac),
                   (80, 90, 11, white), (95, 94, 10, lilac), (14, 100, 9, white), (44, 101, 9, white), (74, 101, 9, white)]:
    p.add(circ(x, y, r), c)
unicorn(p, 46, 61, 1.28, dict(coat=white, coat2=lilac, hoof=bow + 2, horn=bow + 2, blush=pink,
                             mane=[pink, bow + 5, bow + 4, bow + 3, bow + 2]))
for x, y in [(76, 28), (84, 40), (19, 46)]:
    p.add(sparkle(x, y, 3.4, 1.3), pink)
pics.append(p)


# ---------- Mermaid Princess ----------
p = Pic("mermaid", "Mermaid Princess", 4, 9, 480)
sky = p.pal("#9FD8FF", "#D7F0FF")
yel = p.pal("#FFD84D")
white = p.pal("#FFFFFF")
sea = p.pal("#7FD3E8", "#4FB3D9", "#2F8FC2")
rock = p.pal("#B9A9CC", "#9886B0")
hair = p.pal("#2E2433")
skin = p.pal("#B97A4E")
pink = p.pal("#FF9AA8")
tail = p.pal("#FF7FA0", "#FFB3C6")
fin = p.pal("#B48CF0")
orange = p.pal("#FFA94D")
castle = p.pal("#E2D2FF")
isle = p.pal("#7CC66A")
p.add(rect(0, 0, 100, 48), band=bline(sky, 2, 0, 0, 0, 46))
p.add(circ(84, 14, 7.5), yel)
for x, y, r in [(12, 14, 4.5), (18, 10.5, 5.5), (25, 14, 4.5), (52, 9, 3.5), (57, 6.5, 4.5), (63, 9, 3.5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(62, 47), (70, 42), (84, 40), (96, 43), (100, 47)], 4), isle)
for x, top, w in [(76, 30, 3.6), (84, 26, 4.2), (91, 31, 3.6)]:
    p.add(rect(x - w / 2, top, w, 42 - top), castle)
    p.add(polyp([(x - w / 2 - 0.8, top + 0.2), (x, top - 5.5), (x + w / 2 + 0.8, top + 0.2)]), fin)
p.add(rect(74, 35, 19, 8), castle)
p.add(rect(0, 46, 100, 54), band=bline(sea, 3, 0, 46, 0, 100, 0.05))
p.add(blob([(10, 101), (14, 82), (24, 70), (40, 64), (58, 64), (72, 70), (84, 82), (90, 101)]), rock)
for pts in ([(26, 74), (36, 68), (44, 70), (34, 76)], [(70, 78), (78, 84), (82, 96), (74, 90)], [(18, 92), (22, 84), (28, 88), (24, 96)]):
    p.add(blob(pts, 4), rock + 1)
mermaid(p, 45, 63, 1.4, dict(hair=hair, skin=skin, blush=pink, top=yel, crown=yel, pearl=white, tail=tail, fin=fin),
        [(0, 0), (1.5, 6), (6, 11), (13, 13.5), (20, 12.5), (25, 9)], [10.5, 10.5, 9, 6.6, 4.6, 3.2], wave=True)
p.add(star(30, 88, 5, 2.2), orange)
for x, y in [(8, 58), (28, 52), (90, 56)]:
    p.add(ell(x, y, 5, 1.6), white)
p.add(blob([(4, 76), (9, 71), (16, 70), (20, 73), (15, 76), (8, 77)], 4), orange)
p.add(polyp([(3.5, 76.5), (0.5, 72.5), (1, 79.5)]), orange)
p.add(ell(13, 73, 2.2, 1.6), yel)
for x, y in [(62, 90), (52, 95)]:
    p.add(circ(x, y + 1, 3.6), pink, inside=rect(0, 0, 100, y + 1))
    p.add(rect(x - 1.4, y + 0.6, 2.8, 1.6), pink)
p.dec(circ(17.4, 72.4, 0.6), INK)
for x, y in [(8, 64), (94, 66), (6, 86), (95, 86)]:
    p.dec(line(flat(arc(x, y, 3.2, 1.2, 200, 340, 8)), 0.5), "#FFFFFF")
for x, y in [(36, 20), (42, 24)]:
    p.dec(line(flat(arc(x - 1.1, y, 1.1, 0.8, 200, 340, 6)) + flat(arc(x + 1.1, y, 1.1, 0.8, 200, 340, 6)), 0.4), "#5B5F7A")
pics.append(p)


# ---------- Mermaid Lagoon ----------
p = Pic("mermaid-lagoon", "Mermaid Lagoon", 5, 8, 600)
water = p.pal("#C4F1F4", "#98E0EA", "#6CCAE0", "#48AACF", "#3486B8")
ray = p.pal("#E2FAF8")
sand = p.pal("#FBE7B5", "#F1D293", "#E3BB74")
wall = p.pal("#FFE3F1", "#F7C6E2")
dome = p.pal("#C9A7F5", "#A783E8")
gold = p.pal("#FFC94A")
win = p.pal("#7C6CC4")
coral = p.pal("#FF7F7F", "#FFA45E", "#FF6FB0")
weed = p.pal("#6CC970", "#47A35A")
yel = p.pal("#FFE066")
blue = p.pal("#6FA8FF")
white = p.pal("#FFFFFF")
shell = p.pal("#FFD0DC")
hair = p.pal("#F5C15A")
skin = p.pal("#FDD9C0")
blush = p.pal("#FF9AA8")
tail = p.pal("#8D7BF2", "#B9AEFA")
fin = p.pal("#FF8FC8")
p.add(rect(0, 0, 100, 100), band=bline(water, 5, 0, 0, 0, 88, 0.04))
for x0, x1 in [(30, 37), (50, 56), (72, 77)]:
    p.add(polyp([(x0, -1), (x1, -1), (x1 - 16, 78), (x0 - 18, 78)]), ray)
p.add(blob([(-4, 84), (12, 80), (30, 83), (50, 80), (70, 82), (90, 79), (104, 82), (104, 104), (-4, 104)]), band=bline(sand, 3, 0, 80, 0, 100, 0.05))
# the palace
for x in (54.5, 85.5):
    p.add(rect(x - 3.5, 40, 7, 44), wall + 1)
    p.add(blob([(x - 4.4, 40.5), (x - 3.8, 36), (x - 1.5, 33), (x, 28.5), (x + 1.5, 33), (x + 3.8, 36), (x + 4.4, 40.5)], 4), dome + 1)
    p.add(star(x, 27.4, 2.4, 1), gold)
    p.add(rect(x - 1.5, 49, 3, 5), win)
    p.add(circ(x, 49, 1.5), win)
    p.add(rect(x - 1.5, 64, 3, 5), win)
    p.add(circ(x, 64, 1.5), win)
p.add(rect(58, 46, 24, 38), wall)
p.add(rect(64, 30, 12, 17), wall + 1)
p.add(blob([(62.6, 30.5), (63.6, 25.5), (67, 21.5), (70, 15.5), (73, 21.5), (76.4, 25.5), (77.4, 30.5)], 4), dome)
p.add(star(70, 14, 2.8, 1.2), gold)
p.add(rect(68, 35, 4, 6), win)
p.add(circ(70, 35, 2), win)
for x in (58, 64, 70, 76, 82):
    p.add(circ(x, 46, 2.4), dome + 1, inside=rect(0, 0, 100, 46.2))
scallop(p, 70, 61, 7.5, dome)
p.add(rect(66, 70, 8, 14), win)
p.add(circ(70, 70, 4), win)
for x in (61.5, 78.5):
    p.add(rect(x - 1.6, 54, 3.2, 7), gold)
    p.add(circ(x, 54, 1.6), gold)
for k in range(5):
    a = math.radians(200 + k * 35)
    p.dec(line([70, 62, 70 + 7 * math.cos(a), 62 + 7 * math.sin(a)], 0.4), "#7C6CC4")
p.dec(line(flat(arc(70, 44, 12, 2.2, 0, 180, 16)), 0.4), "#FFFFFF")
for k in range(9):
    p.dec(circ(58 + k * 3, 44 + 2.2 * math.sin(math.pi * k / 8), 0.55), "#FFFFFF")
# seaweed and coral
for x, h, c in [(4, 40, 0), (9, 30, 1), (95, 44, 1), (91, 26, 0)]:
    pts = [(x + (1.8 if k % 2 else -1.8) * (k > 0), 100 - k * h / 4) for k in range(5)]
    shape, _ = tube(pts, [3.2, 3.2, 2.8, 2.4, 2])
    p.add(shape, weed + c)
for k, (pts, c) in enumerate([([(17, 96), (17, 86), (14, 80), (13, 74)], 0), ([(17, 88), (21, 82), (22, 76)], 0), ([(14, 82), (10, 78)], 0),
                              ([(26, 97), (27, 90), (31, 84), (31, 79)], 2), ([(27, 90), (23, 85)], 2), ([(31, 86), (35, 82), (36, 78)], 2)]):
    p.add(curve(pts, 2.4, 4), coral + c)
    p.add(circ(*pts[-1], 1.6), coral + c)
p.add(polyp([(88, 97)] + arc(88, 97, 10, 15, 205, 335, 12)), coral + 1)
for k in range(5):
    a = math.radians(215 + k * 27.5)
    p.dec(line([88, 96, 88 + 9 * math.cos(a), 97 + 13.5 * math.sin(a)], 0.4), "#E07A3A")
# a clam with a pearl, a starfish, shells
p.add(ell(46, 92, 9, 4), shell)
p.add(circ(46, 89, 9), shell, inside=rect(30, 70, 32, 19.5))
p.add(circ(46, 87.5, 3), white)
for k in range(6):
    a = math.radians(195 + k * 30)
    p.dec(line([46, 89.5, 46 + 8.6 * math.cos(a), 89.5 + 8.6 * math.sin(a)], 0.4), "#E58AA5")
p.add(star(62, 93, 4.6, 2), coral + 1)
for x, y, r in [(76, 92, 3), (7, 93, 2.8)]:
    scallop(p, x, y, r, shell)
# fish and bubbles
little_fish(p, 46, 18, 1.1, 1, yel, coral + 1, coral + 1)
little_fish(p, 90, 9, 0.95, -1, blue, white, blue)
little_fish(p, 10, 64, 0.95, 1, coral + 2, yel, coral + 2)
little_fish(p, 92, 58, 0.8, -1, yel, blue, yel)
for x, y, r in [(42, 8, 1.6), (38, 3.5, 1.2), (8, 52, 1.4), (12, 46, 1.8), (60, 8, 1.3), (96, 46, 1.4), (5, 30, 2), (16, 10, 1.4)]:
    p.add(circ(x, y, r), white)
mermaid(p, 24, 46, 1.2, dict(hair=hair, skin=skin, blush=blush, top=fin, crown=gold, pearl=white, tail=tail, fin=fin),
        [(0, 0), (-0.5, 7), (-3, 13), (-1, 19), (4, 23), (9, 24)], [10.5, 10.5, 9, 7.5, 5.5, 3.8], wave=True)
pics.append(p)

# ---------- Stained Glass Princess ----------
p = Pic("stained-glass", "Stained Glass Princess", 6, 6, 800)
stone = p.pal("#EADFCB", "#DCCDB2", "#CDBB9A")
frame = p.pal("#BDB5CC", "#9F96B3")
ruby = p.pal("#E8394D")
sapph = p.pal("#3D6FD9")
emer = p.pal("#2FA36B")
violet = p.pal("#8E5CD9")
gold = p.pal("#FFC43D", "#FFE27A", "#FFF3B8")
glass = p.pal("#D3ECFF", "#ABD8FB", "#86C0F2", "#CDBFF7", "#C8F2E0")
hair = p.pal("#7A4A2E")
skin = p.pal("#F1C6A0")
blush = p.pal("#FF9AA8")
gown = p.pal("#FF9EC4", "#E0559A", "#A66BE0", "#DCC3F7")
green = p.pal("#A6DE84", "#6DC16A", "#3F9A55")
white = p.pal("#FFFFFF")
orange = p.pal("#FFA94D")
teal = p.pal("#3CC6C0")
rnd = random.Random(7)
prev = []
for j in range(17):
    row, x = [], -12 + (j % 2) * 6
    while x < 100:
        near = {c for x0, c in prev if x0 < x + 12 and x0 + 12 > x} | ({row[-1][1]} if row else set())
        c = rnd.choice([g for g in range(3) if g not in near] or [g for g in range(3) if not row or g != row[-1][1]])
        row.append((x, c))
        if not (12 < x < 76 and j > 6): p.add(rect(x, j * 6, 12, 6), stone + c)
        x += 12
    prev = row
CX, CY = 50, 42
def ring_pts(r, a0, a1, n): return arc(CX, CY, r, r, a0, a1, n)
outer = polyp([(9, 95)] + ring_pts(41, 180, 360, 40) + [(91, 95)])
p.add(outer, frame + 1)
for k in range(9):
    a0, a1 = 180 + k * 20, 200 + k * 20
    p.add(polyp(ring_pts(41, a0, a1, 4) + ring_pts(36, a1, a0, 4)), frame + k % 2)
for sx in (-1, 1):
    for k in range(6):
        p.add(rect(CX + sx * 38.5 - 2.5, 42 + k * 8.83, 5, 8.83), frame + (k + 1) % 2)
p.add(rect(5, 94, 90, 6), frame + 1)
p.add(rect(3, 93, 94, 2.4), frame)
# the jewel border
cyc = [ruby, sapph, emer, violet]
for k in range(15):
    a0, a1 = 180 + k * 12, 192 + k * 12
    p.add(polyp(ring_pts(36, a0, a1, 3) + ring_pts(31, a1, a0, 3)), cyc[k % 4])
for sx in (-1, 1):
    for k in range(7):
        p.add(rect(CX + sx * 33.5 - 2.5, 42 + k * 7.43, 5, 7.43), cyc[(k + 1 + (sx > 0) * 2) % 4])
for k in range(8):
    p.add(rect(19 + k * 7.75, 89, 7.75, 5), cyc[(k + 2) % 4])
joints = [ring_pts(33.5, 180 + k * 12, 180 + k * 12, 1)[0] for k in range(1, 15)]
joints += [(CX + sx * 33.5, 42 + k * 7.43) for sx in (-1, 1) for k in range(0, 8)]
joints += [(19 + k * 7.75, 91.5) for k in range(1, 8)]
for x, y in joints:
    p.add(circ(x, y, 1.6), gold)
# glass quarries behind
field = polyp([(19, 89.2)] + ring_pts(31, 180, 360, 40) + [(81, 89.2)])
cols, done = {}, {}
for j in range(14):
    for i in range(-1, 8):
        x, y = 19 + i * 9 + (j % 2) * 4.5, 11 + j * 6
        near = {done[q] for q in [(x - 4.5, y - 6), (x + 4.5, y - 6), (x - 9, y)] if q in done}
        c = rnd.choice([g for g in range(5) if g not in near])
        done[(x, y)] = c
        p.add(polyp([(x - 4.5, y), (x, y - 6), (x + 4.5, y), (x, y + 6)]), glass + c, inside=field)
# the halo and the hearts and stars in the glass
for k in range(15):
    a0, a1 = k * 24, (k + 1) * 24
    p.add(polyp(arc(50, 27, 14, 14, a0, a1, 3) + arc(50, 27, 7, 7, a1, a0, 3)), gold + k % 3)
for x, y in [(30.5, 29), (69.5, 29)]:
    p.add(heart(x, y, 9), ruby)
for x, y in [(37, 15), (63, 15), (24.5, 41), (75.5, 41)]:
    p.add(star(x, y, 3.4, 1.5), gold)
# the ground and lilies
p.add(blob([(17, 82), (30, 78), (45, 81), (60, 79), (72, 77), (84, 81), (84, 92), (17, 92)], 4), green, inside=field)
p.add(blob([(17, 86), (26, 83), (36, 85.5), (36, 92), (17, 92)], 4), green + 1, inside=field)
p.add(blob([(64, 86), (74, 83), (84, 85), (84, 92), (64, 92)], 4), green + 1, inside=field)
for sx in (-1, 1):
    x = 50 + sx * 24
    p.add(curve([(x, 88), (x - sx * 1, 76), (x, 64), (x - sx * 1, 56)], 1.5, 4), green + 2, inside=field)
    for y, deg in [(78, 30), (68, -25)]:
        p.add(ell(x + sx * 3.6 * (1 if deg > 0 else -1), y, 4.2, 1.9, sx * deg), green + 1)
    for k in range(5):
        a = math.radians(-90 + k * 72)
        p.add(ell(x + 3.6 * math.cos(a), 52 + 3.6 * math.sin(a), 3.6, 2.2, math.degrees(a)), white if sx < 0 else orange)
    p.add(circ(x, 52, 2), gold)
    p.add(curve([(x + sx * 4, 89), (x + sx * 5, 84), (x + sx * 7, 80)], 1.3, 3), green + 2, inside=field)
    for k in range(5):
        a = math.radians(-90 + k * 72)
        p.add(circ(x + sx * 7 + 2.2 * math.cos(a), 78 + 2.2 * math.sin(a), 1.9), gown)
    p.add(circ(x + sx * 7, 78, 1.4), gold)
# the princess
p.add(blob([(43, 22), (50, 18.5), (57, 22), (59.5, 30), (60.5, 40), (62, 49), (56.5, 46.5), (55, 36), (45, 36), (43.5, 46.5),
            (38, 49), (39.5, 40), (40.5, 30)]), hair)
p.add(rect(48.3, 31, 3.4, 6), skin)
def sk(u, v): return (44 + 12 * u + (-12 + 24 * u) * v, 50 + 33 * v + 2 * math.sin(math.pi * u) * v)
tiers = [0, 0.34, 0.67, 1]
for t in range(3):
    for i in range(6):
        u0, u1, v0, v1 = i / 6, (i + 1) / 6, tiers[t], tiers[t + 1]
        c = [gown, gown + 1][(i + t) % 2] if t < 2 else [gown + 2, gown + 3][i % 2]
        p.add(polyp([sk(u0, v0), sk(u1, v0), sk(u1, v1), sk(u0, v1)]), c)
for k in range(9):
    u0, u1 = k / 9, (k + 1) / 9
    a, b = sk(u0, 1), sk(u1, 1)
    p.add(polyp([a, b, (b[0], b[1] + 3.4), (a[0], a[1] + 3.4)]), [gold, teal][k % 2], inside=field)
p.add(polyp([(43.5, 38.5), (56.5, 38.5), (55.6, 50), (44.4, 50)]), gown + 1)
p.add(polyp([(46.5, 38.5), (53.5, 38.5), (50, 46)]), gown + 3)
p.add(rect(43.6, 48.6, 12.8, 2.8), gold)
for sx in (-1, 1):
    p.add(line(flat([(50 + sx * 7.4, 42.5), (50 + sx * 6.6, 48.5), (50 + sx * 2.2, 52.4)]), 2.6), skin)
    p.add(circ(50 + sx * 6.8, 40, 3.8), gown + 3)
p.add(line([50, 50, 50, 63], 1.3), green + 2)
p.add(ell(52.6, 58, 2.6, 1.3, -30), green + 1)
for sx in (-1, 1):
    p.add(circ(50 + sx * 1.8, 52.6, 1.6), skin)
p.add(circ(50, 48.6, 2.8), ruby)
p.add(circ(50, 27, 6.4), skin)
p.add(blob([(43.4, 27.5), (44, 22.5), (47.4, 20), (50, 19.6), (52.6, 20), (56, 22.5), (56.6, 27.5), (54.6, 24.2), (51.6, 24.4),
            (50, 22.8), (48.4, 24.4), (45.4, 24.2)]), hair)
p.add(polyp([(45, 21.2), (44.4, 15.6), (47.4, 18.4), (50, 13.8), (52.6, 18.4), (55.6, 15.6), (55, 21.2)]), gold)
p.add(circ(50, 18.6, 1.3), sapph)
for x, y in [(44.4, 15.6), (55.6, 15.6), (50, 13.8)]:
    p.add(circ(x, y, 1), white)
for sx in (-1, 1):
    p.add(ell(50 + sx * 3.9, 29.6, 1.5, 1), blush)
    p.dec(ell(50 + sx * 2.4, 27.2, 0.8, 1.15), INK)
    p.dec(circ(50 + sx * 2.4 - 0.3, 26.7, 0.32), "#FFFFFF")
    p.dec(line([50 + sx * 3.1, 26.6, 50 + sx * 3.8, 26.1], 0.3), INK)
p.dec(line(flat(arc(50, 29.6, 1.4, 1.1, 20, 160, 8)), 0.45), "#B54A5E")
pics.append(p)
