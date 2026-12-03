"""The generated pictures for levels 4 and 5; levels 1 to 3 are drawn by hand in handmade.json."""
from shapes import *

pics = []

# ---------- Level 4: about 20 colours ----------
p = Pic("lake", "Sunset Lake", 4, 9, 480)
sky = p.pal("#FFE8A8", "#FDC58A", "#F59E7E", "#D97A86", "#A86A92", "#6E5F9E")
sun = p.pal("#FFF7DC")
far = p.pal("#9A86C0", "#8370B0")
near = p.pal("#5E4D96", "#4B3D80", "#3B306A")
lake = p.pal("#F6C08E", "#C98AA0", "#7F72AE", "#4C5A9E")
dark = p.pal("#2A2448")
reed = p.pal("#3F6B55", "#2E5242")
sail = p.pal("#FFF1E6")
p.add(rect(0, 0, 100, 100), band=bradial(sky, 6, 50, 50, 6, 78, 0.03))
p.add(circ(50, 50, 8), sun)
p.add(poly(0, 62, 0, 46, 10, 38, 20, 45, 30, 33, 40, 44, 46, 50, 54, 50, 60, 42, 70, 30, 80, 40, 90, 34, 100, 42, 100, 62), band=bline(far, 2, 0, 30, 0, 62, 0.05))
p.add(poly(0, 62, 0, 50, 10, 47, 22, 52, 32, 58, 36, 62), band=bline(near, 3, 0, 47, 0, 62, 0.04))
p.add(poly(64, 62, 70, 57, 80, 50, 90, 47, 100, 49, 100, 62), band=bline(near, 3, 0, 47, 0, 62, 0.04))
p.add(rect(0, 62, 100, 38), band=bline(lake, 4, 0, 62, 0, 100, 0.06))
for y, rx, ry in [(66, 9, 1.5), (70, 7, 1.3), (74, 5, 1.2), (78.5, 3.5, 1.1)]:
    p.add(ell(50, y, rx, ry), sun)
def pine(x, b, h, w):
    p.add(poly(x - w, b, x, b - h * 0.55, x + w, b), dark)
    p.add(poly(x - w * 0.8, b - h * 0.3, x, b - h * 0.8, x + w * 0.8, b - h * 0.3), dark)
    p.add(poly(x - w * 0.6, b - h * 0.55, x, b - h, x + w * 0.6, b - h * 0.55), dark)
for x, h, w in [(5, 24, 6), (14, 17, 5), (24, 11, 3.5), (84, 16, 4.5), (93, 26, 6.5)]:
    pine(x, 63.5, h, w)
for i, (x, dx, h) in enumerate([(3, -1, 18), (6, 1, 22), (9, 2, 16), (12, -0.5, 20), (88, 1, 18), (91, -1.5, 23), (94, 0.5, 17), (97, 2, 20)]):
    p.add(line([x, 100, x + dx, 100 - h], 2.4), reed + i % 2)
    if i % 2 == 0: p.add(ell(x + dx * 0.95, 100 - h + 2.5, 1.3, 2.8), dark)
p.add(poly(67.5, 57, 67.5, 73, 77, 73), sail)
p.add(poly(66.5, 60, 66.5, 73, 60, 73), sail)
p.add(poly(59, 73.5, 78, 73.5, 74.5, 77.5, 62.5, 77.5), dark)
p.dec(line([67, 55.5, 67, 73.5], 0.6), "#2A2448")
for pts in ([30, 20, 32, 22, 34, 20], [36, 25, 37.5, 26.5, 39, 25], [62, 15, 64, 17, 66, 15]):
    p.dec(line(pts, 0.7), "#2A2448")
pics.append(p)

p = Pic("parrot", "Parrot", 4, 9, 480)
bg = p.pal("#E3F4E8", "#CDEBD5", "#B4E0C2")
leaf = p.pal("#74C69D", "#52B788", "#2D6A4F")
red = p.pal("#FF7B7B", "#E63946", "#B5282F")
yellow = p.pal("#FFD166")
blue = p.pal("#4CC9F0", "#118AB2", "#0B5D7A")
green = p.pal("#06D6A0")
white = p.pal("#FFFFFF")
beak = p.pal("#E9ECEF", "#6C757D")
wood = p.pal("#9C6644", "#6F4518")
pink = p.pal("#FF8FAB")
p.add(rect(0, 0, 100, 100), band=bradial(bg, 3, 55, 40, 10, 80, 0.04))
def big_leaf(cx, cy, rx, ry, deg, c):
    a = math.radians(deg)
    mx, my = -math.sin(a), math.cos(a)
    p.add(ell(cx, cy, rx, ry, deg), band=bline(c, 2, cx - mx * ry, cy - my * ry, cx + mx * ry, cy + my * ry))
for args in [(14, 16, 18, 6.5, -30, leaf), (88, 20, 17, 6, 35, leaf + 1), (8, 58, 16, 6, 25, leaf + 1), (93, 52, 15, 5.5, -30, leaf),
             (22, 92, 18, 6, -12, leaf + 1), (84, 93, 16, 6, 14, leaf), (68, 8, 12, 4.5, -10, leaf)]:
    big_leaf(*args)
p.add(ell(57, 84, 3.6, 15, -14), blue)
p.add(ell(52, 85, 3.4, 14, -4), red + 1)
p.add(ell(62, 81, 3.2, 13, -26), blue + 1)
nx, ny = 0.0896, 0.996
p.add(line([0, 75, 50, 70.5, 100, 66], 7), band=bline(wood, 2, 50 - nx * 3.5, 70.5 - ny * 3.5, 50 + nx * 3.5, 70.5 + ny * 3.5))
p.add(line([70, 68.7, 84, 58], 3), wood + 1)
flower(p, 85.5, 55.5, 2.3, 2.8, [pink], yellow, 1.6)
flower(p, 18, 70, 2.3, 2.8, [pink], yellow, 1.6)
p.add(ell(50, 50, 12, 18, 12), band=bline(red, 3, 50, 33, 50, 67, 0.03))
p.add(ell(56, 55, 8.5, 15, 18), blue + 2)
p.add(ell(55, 46, 5.6, 7, 18), yellow)
p.add(ell(57, 56, 5.2, 6, 18), green)
p.add(ell(58.5, 64.5, 4.2, 5.5, 18), blue)
p.add(circ(44, 30, 9.5), red + 1)
p.add(ell(39.5, 30.5, 4.8, 6, -10), white)
p.add(poly(36, 26.5, 31, 27.5, 28.2, 31.5, 29.6, 36.5, 32.5, 33, 36, 33.2), beak)
p.add(poly(32.5, 33, 29.6, 36.5, 32.8, 38.2, 36, 35.8, 36, 33.2), beak + 1)
p.dec(circ(40.5, 28.5, 1.4), "#1B1B26")
p.dec(circ(40, 28, 0.45), "#FFFFFF")
for x, y in [(37.6, 31.5), (38.8, 33.4), (40.4, 34.6), (41.4, 32.4)]:
    p.dec(circ(x, y, 0.35), "#ADB5BD")
for pts in ([46, 67.5, 45, 72], [52, 67, 52, 71.5], [44, 71.5, 46.5, 72.5], [50.8, 71, 53.2, 71.5]):
    p.dec(line(pts, 1.1), "#6C757D")
pics.append(p)

p = Pic("lighthouse", "Lighthouse", 4, 9, 480)
sky = p.pal("#D7ECFF", "#BCDDFB", "#A2CCF5", "#88BAEE")
white = p.pal("#FFFFFF", "#DCE3EA")
sea = p.pal("#5BC0EB", "#3A8DDE", "#2B63B5")
rock = p.pal("#ADB5BD", "#868E96", "#5C636A")
red = p.pal("#EF4444", "#B91C1C")
lamp = p.pal("#FFD60A")
roof = p.pal("#2B2D42")
beam = p.pal("#FFF3B0")
grass = p.pal("#7CB342", "#4E7D2C")
door = p.pal("#7F5539")
p.add(rect(0, 0, 100, 100), band=bline(sky, 4, 0, 58, 0, 0, 0.03))
p.add(poly(44, 20, 100, 6, 100, 26), beam)
p.add(poly(36, 20, 0, 8, 0, 24), beam)
for (ex, ey, erx, ery), circles in [((76, 40, 10, 3.5), [(72, 37, 4.5), (79, 36, 5.5)]), ((16, 44, 9, 3), [(13, 41.5, 4), (19, 40.5, 4.5)]), ((60, 12, 6, 2.2), [(58, 10.5, 2.6), (62, 10, 3)])]:
    p.add(ell(ex, ey, erx, ery), white)
    for c in circles: p.add(circ(*c), white)
p.add(rect(0, 58, 100, 42), band=bline(sea, 3, 0, 58, 0, 100, 0.05))
for x, y, rx in [(10, 64, 6), (84, 62, 7), (90, 74, 6), (8, 78, 6), (56, 88, 9), (20, 92, 8), (82, 90, 8), (74, 82, 5)]:
    p.add(ell(x, y, rx, 1.5), white)
p.add(poly(18, 74, 22, 62, 30, 56, 46, 54, 58, 58, 66, 66, 70, 76, 60, 80, 30, 80), band=bline(rock, 3, 44, 54, 44, 80, 0.06))
p.add(circ(80, 79, 3.6), rock + 1)
p.add(circ(86.5, 81, 2.6), rock + 2)
p.add(circ(12, 85, 2.8), rock + 2)
p.add(poly(24, 61, 30, 56, 46, 54, 58, 58, 61, 61, 50, 60.2, 40, 59.5, 30, 60.5), band=bline(grass, 2, 0, 54, 0, 61))
T = [33, 58, 47, 58, 45, 22, 35, 22]
p.add(poly(*T), band=bline(red, 2, 34, 40, 46, 40))
p.add(rect(30, 31, 20, 9), band=bline(white, 2, 34, 0, 46, 0), inside=poly(*T))
p.add(rect(30, 49, 20, 9), band=bline(white, 2, 34, 0, 46, 0), inside=poly(*T))
p.add(rect(38, 52, 4, 6.2), door)
p.add(circ(40, 52, 2), door)
p.add(rect(32, 20.4, 16, 2.8), roof)
p.add(rect(35, 14.5, 10, 6), lamp)
p.add(poly(33.5, 14.8, 40, 8.5, 46.5, 14.8), roof)
p.add(circ(40, 8, 1.3), roof)
for x in (37.5, 40, 42.5): p.dec(line([x, 14.5, x, 20.4], 0.5), "#2B2D42")
p.dec(rect(39.2, 36, 1.6, 2.4), "#2B2D42")
p.dec(rect(39.3, 44, 1.4, 2.2), "#2B2D42")
for pts in ([60, 30, 62, 32, 64, 30], [68, 26, 69.5, 27.5, 71, 26], [20, 26, 22, 28, 24, 26]):
    p.dec(line(pts, 0.7), "#4A5568")
pics.append(p)

# ---------- Level 5: 40 colours ----------
p = Pic("autumn", "Autumn Valley", 5, 8, 600)
sky = p.pal("#FFF3D6", "#FFE0B0", "#FFC98F", "#FDAE84", "#F08F7E", "#C9738A")
sun = p.pal("#FFFBEA", "#FFEBB0")
far = p.pal("#C2AED6", "#A992C4", "#8F78B0")
mid = p.pal("#D9A383", "#C98B68", "#B37352")
orange = p.pal("#FFC24B", "#FB9A2A", "#E8781A", "#C25A12")
red = p.pal("#F25C54", "#D63A35", "#B02A28", "#7E1D1D")
yellow = p.pal("#FFE680", "#F9CF45", "#E0AE1B")
olive = p.pal("#B5C95A", "#7FA046", "#557A32")
trunk = p.pal("#7F5539", "#5C3D2E")
river = p.pal("#B8E0EC", "#8CC8DE", "#5FA9C9")
meadow = p.pal("#E3B27A", "#CC9862", "#B07E4D")
stone = p.pal("#C3C8CE", "#9097A0")
wall = p.pal("#F4ECE4")
roofc = p.pal("#9A2A2A")
assert len(p.colors) == 40, len(p.colors)
p.add(rect(0, 0, 100, 100), band=bline(sky, 6, 0, 48, 0, 0, 0.04))
p.add(circ(72, 40, 9), band=bradial(sun, 2, 72, 40, 0, 9))
p.add(poly(0, 56, 0, 44, 12, 40, 24, 45, 36, 38, 50, 44, 62, 40, 74, 46, 86, 39, 100, 43, 100, 56), band=bline(far, 3, 0, 38, 0, 56, 0.05))
p.add(poly(0, 64, 0, 52, 15, 48, 30, 54, 45, 50, 60, 56, 75, 51, 90, 55, 100, 52, 100, 64), band=bline(mid, 3, 0, 48, 0, 61, 0.05))
p.add(rect(0, 60, 100, 40), band=bline(meadow, 3, 0, 60, 0, 100, 0.05))
p.add(poly(55, 60, 45.5, 68, 52, 76, 38, 86, 43, 100, 61, 100, 50, 86, 60, 76, 50.5, 68, 57, 60), band=bline(river, 3, 0, 60, 0, 100, 0.03))
for x, y, r, c in [(36, 90, 2.2, stone), (40, 95, 1.8, stone + 1), (64, 96, 2.4, stone), (60.5, 88, 1.6, stone + 1), (34.5, 81.5, 1.7, stone + 1), (59, 71, 1.5, stone)]:
    p.add(circ(x, y, r), c)
ramps = {"orange": (orange, 4), "red": (red, 4), "yellow": (yellow, 3), "olive": (olive, 3)}
def tree(cx, cy, r, kind, k):
    c, n = ramps[kind]
    p.add(rect(cx - 1.3, cy + r * 0.5, 2.6, r * 0.8 + 3), trunk + k % 2)
    band = bradial(c, n, cx - r * 0.35, cy - r * 0.35, 0, r * 1.45, 0.04)
    for dx, dy, rr in [(0, 0, 1), (-0.62, 0.28, 0.6), (0.6, 0.25, 0.62), (0.1, -0.55, 0.6)]:
        p.add(circ(cx + dx * r, cy + dy * r, rr * r), band=band)
for k, args in enumerate([(30, 53, 3.6, "olive"), (24, 51.5, 3.2, "yellow"), (91, 52, 3.8, "orange"), (12, 60, 8.5, "orange"), (27, 65, 6.5, "red"),
                          (84, 61, 9.5, "yellow"), (95, 71, 5.5, "red"), (71, 70, 6.5, "orange"), (19, 79, 8.5, "olive"), (81, 84, 8.5, "red"), (7, 89, 6.5, "yellow")]):
    tree(*args, k)
p.add(rect(40, 58, 9, 6), wall)
p.add(poly(38.5, 58.5, 44.5, 53.5, 50.5, 58.5), roofc)
p.dec(rect(43.4, 60.5, 2.2, 3.5), "#5C3D2E")
p.dec(rect(41, 59.4, 1.6, 1.6), "#FFD166")
p.dec(rect(46.6, 59.4, 1.6, 1.6), "#FFD166")
for x, y, c, deg in [(18, 22, orange + 1, 30), (34, 30, red + 1, -20), (50, 16, yellow + 1, 45), (58, 28, orange + 2, -35), (88, 20, red, 20), (8, 36, yellow, -10), (44, 34, red + 2, 25)]:
    p.add(ell(x, y, 1.8, 1.05, deg), c)
for pts in ([22, 12, 24, 14, 26, 12], [30, 16, 31.5, 17.5, 33, 16], [60, 10, 62, 12, 64, 10]):
    p.dec(line(pts, 0.6), "#6B4E71")
pics.append(p)

p = Pic("peacock", "Peacock", 5, 8, 600)
bg = p.pal("#F1F7E8", "#E2EFD3", "#D0E4BC", "#BCD7A4", "#A7C88C")
fgreen = p.pal("#95D5B2", "#74C69D", "#52B788", "#2D6A4F")
fteal = p.pal("#48CAE4", "#0096C7")
gold = p.pal("#FFE066", "#FFC300", "#E09F00")
eblue = p.pal("#4CC9F0", "#4361EE", "#3A0CA3")
edark = p.pal("#10002B")
bronze = p.pal("#C68B59", "#9C6644")
neck = p.pal("#56CFE1", "#4EA8DE", "#5390D9", "#5E60CE")
crest = p.pal("#64DFDF", "#80FFDB")
white = p.pal("#FFFFFF")
beakc = p.pal("#E6CCB2")
wing = p.pal("#DDB892", "#B08968", "#7F5539")
ground = p.pal("#D4D9B8", "#BFC5A0", "#A8AF88")
legs = p.pal("#8D99AE")
pinkc = p.pal("#FFAFCC", "#FF8FAB")
fcenter = p.pal("#FFD166")
grassc = p.pal("#6A994E", "#4F772D")
assert len(p.colors) == 40, len(p.colors)
CX, CY = 52, 58
p.add(rect(0, 0, 100, 100), band=bradial(bg, 5, CX, CY, 30, 80, 0.03))
feather_pairs = [fgreen, fgreen + 2, fteal]
def feather(a_deg, R0, ry, body_c, ring_c, blue_c, ring, bl, dk):
    a = math.radians(a_deg)
    dx, dy = math.cos(a), math.sin(a)
    bx, by = CX + dx * R0 * 0.55, CY + dy * R0 * 0.55
    p.add(ell(bx, by, R0 * 0.52, ry, a_deg), band=bline(body_c, 2, CX + dx * R0 * 0.1, CY + dy * R0 * 0.1, CX + dx * R0 * 1.05, CY + dy * R0 * 1.05))
    ex, ey = CX + dx * R0 * 0.86, CY + dy * R0 * 0.86
    p.add(ell(ex, ey, ring[0], ring[1], a_deg), ring_c)
    p.add(ell(ex, ey, bl[0], bl[1], a_deg), blue_c)
    p.add(ell(ex + dx * 0.4, ey + dy * 0.4, dk[0], dk[1], a_deg), edark)
for i in range(11):
    feather(190 + i * 16, 36, 5.4, feather_pairs[i % 3], gold + i % 3, eblue + i % 3, (5.6, 4.6), (3.4, 2.8), (1.6, 1.3))
for i in range(9):
    feather(200 + i * 17.5, 24, 4.6, feather_pairs[(i + 1) % 3], bronze + i % 2, eblue + (i + 1) % 3, (4.6, 3.8), (2.8, 2.3), (1.3, 1.1))
p.add(ell(50, 108, 72, 22), band=bline(ground, 3, 0, 86, 0, 100))
p.add(rect(0, 94, 100, 6), band=bline(ground, 3, 0, 86, 0, 100))
for k, x in enumerate([3, 8, 13, 22, 74, 85, 90, 95]):
    p.add(poly(x, 92, x + 2, 82.5, x + 4, 92), grassc + k % 2)
flower(p, 12, 84, 2.2, 2.6, [pinkc, pinkc + 1], fcenter, 1.5)
flower(p, 88, 83, 2.2, 2.6, [pinkc + 1, pinkc], fcenter, 1.5)
p.add(line([50, 76, 49, 88], 2), legs)
p.add(line([56, 77, 57, 88], 2), legs)
neckband = bline(neck, 4, 42, 34, 46, 75, 0.02)
p.add(ell(55, 66, 11, 13, -20), band=bline(wing, 3, 45, 56, 65, 76))
p.add(ell(46, 64, 7.5, 11, 15), band=neckband)
p.add(ell(42, 48, 4.2, 10, -8), band=neckband)
p.add(circ(40, 36, 5), band=neckband)
p.add(ell(38, 35.3, 2.6, 1.6, -15), white)
p.add(poly(35.5, 35.2, 30, 37.5, 35.5, 39.6), beakc)
for (x, y), c in zip([(36, 24), (39.5, 22.3), (43, 24)], [crest, crest + 1, crest]):
    p.add(circ(x, y, 1.6), c)
for pts in ([39.5, 31, 36, 24.5], [40.5, 31, 39.5, 22.8], [41.5, 31, 43, 24.5]):
    p.dec(line(pts, 0.5), "#2D6A4F")
p.dec(circ(39, 34.6, 0.9), "#10002B")
p.dec(circ(38.7, 34.3, 0.3), "#FFFFFF")
for pts in ([49, 88, 46.5, 89.5], [49, 88, 51.5, 89.5], [57, 88, 54.5, 89.5], [57, 88, 59.5, 89.5]):
    p.dec(line(pts, 0.8), "#5C677D")
pics.append(p)
