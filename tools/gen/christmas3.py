"""Christmas shelves, set C: a present, a penguin, cookies, a snow globe, sledding and the North Pole."""
import math, random
from shapes import *
from royal import INK, smile, snowflake
from christmas import candy_cane, gingerbread_man

pics = []


def bow(p, cx, cy, s, loop, inner, knot, tails=True):
    """A ribbon bow tied at (cx, cy): two loops about 13*s long, a knot and two tails."""
    for sx in (-1, 1):
        if tails:
            p.add(polyp([(cx + sx * 1.6 * s, cy + 1.5 * s), (cx + sx * 9 * s, cy + 13 * s), (cx + sx * 5.6 * s, cy + 14.2 * s),
                         (cx + sx * 3.6 * s, cy + 11 * s), (cx + sx * 0.6 * s, cy + 13.6 * s), (cx - sx * 0.6 * s, cy + 2 * s)]), loop)
        p.add(ell(cx + sx * 7.2 * s, cy - 1.8 * s, 7.6 * s, 4.8 * s, -sx * 22), loop)
        p.add(ell(cx + sx * 7.6 * s, cy - 2 * s, 3.8 * s, 2 * s, -sx * 22), inner)
    p.add(ell(cx, cy, 3.4 * s, 3 * s), knot)


def wrapped(p, x, y, w, h, box, ribbon, bow_c=None, rw=None):
    """A present seen from the front, its top left corner at (x, y), with a ribbon both ways and a small bow."""
    rw = rw or max(2.4, w * 0.16)
    p.add(rect(x, y, w, h), box)
    p.add(rect(x + w / 2 - rw / 2, y, rw, h), ribbon)
    p.add(rect(x, y + h / 2 - rw / 2, w, rw), ribbon)
    b = bow_c or ribbon
    for sx in (-1, 1):
        p.add(ell(x + w / 2 + sx * w * 0.17, y - w * 0.08, w * 0.17, w * 0.11, sx * 20), b)


def beanie(p, x, y, s, wool, band, pom):
    """A bobble hat on the head whose middle is (x, y), with a turned-up band and a pompom."""
    p.add(blob([(x - 9.6 * s, y - 3 * s), (x - 8.4 * s, y - 9 * s), (x - 3.5 * s, y - 12.4 * s), (x + 3.5 * s, y - 12.4 * s),
                (x + 8.4 * s, y - 9 * s), (x + 9.6 * s, y - 3 * s)], 4), wool)
    p.add(tube([(x - 10 * s, y - 2.6 * s), (x, y - 4.2 * s), (x + 10 * s, y - 2.6 * s)], [3.6 * s, 3.6 * s])[0], band)
    p.add(circ(x, y - 13.4 * s, 3 * s), pom)


# ---------- Christmas Present ----------
p = Pic("present", "Christmas Present", 1, 20, 240)
bg = p.pal("#DCEEFF")
red = p.pal("#FF5A6E")
lid = p.pal("#E23D55")
green = p.pal("#3FAE62")
dark = p.pal("#2A7F49")
gold = p.pal("#FFC94A")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R, d in [(12, 13, 7.5, -12), (88, 12, 7, 10), (9, 47, 5.6, 8), (91, 45, 5.8, -6), (11, 86, 6.6, 14), (89, 87, 7, -10)]:
    p.add(rstar(x, y, R, R * 0.48, d), gold)
p.add(rect(22, 50, 56, 40), red)
for x, y in [(29, 57), (40.5, 58.5), (59.5, 58.5), (71, 57), (31, 82), (40, 83.5), (60, 83.5), (69, 82)]:
    p.add(circ(x, y, 3.2), white)
p.add(rect(45.5, 50, 9, 40), green)
p.add(rect(22, 66, 56, 8.5), green)
p.add(rect(18, 40, 64, 12), lid)
p.add(rect(45.5, 40, 9, 12), green)
bow(p, 50, 33, 1.75, green, dark, gold)
# the gift tag, tied on with a string
tag = polyp(turn([(63, 58), (79, 58), (83, 63), (79, 68), (63, 68)], 71, 63, 14))
p.dec(curve([(52, 35), (62, 44), (77, 56)], 0.7), "#B5852A")
p.add(tag, white)
p.dec(circ(79.3, 63.8, 1.1), "#B5852A")
p.dec(heart(69.5, 63.2, 6, deg=14), "#FF5A6E")
for x0, y0, x1, y1 in [(24.5, 52.5, 30, 52.5), (19.5, 41.5, 30, 41.5)]:
    p.dec(line([x0, y0, x1, y1], 1.1), "#FFFFFF")
pics.append(p)

# ---------- Christmas Penguin ----------
p = Pic("christmas-penguin", "Christmas Penguin", 2, 19, 240)
sky = p.pal("#CFE6FF")
white = p.pal("#FFFFFF")
snow = p.pal("#DDEAF9")
navy = p.pal("#33406A")
orange = p.pal("#FF9A3C")
red = p.pal("#FF4F6B")
green = p.pal("#4FB86A")
gold = p.pal("#FFC94A")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r in [(9, 10, 3), (25, 6, 2.6), (14, 30, 2.8), (7, 56, 3), (90, 10, 3), (78, 5, 2.6), (93, 34, 2.8), (85, 58, 2.6), (22, 74, 2.6),
                (80, 76, 2.6)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 84), (25, 81), (50, 83), (75, 80), (104, 83), (104, 104), (-4, 104)]), snow)
for sx in (-1, 1):
    p.add(ell(50 + sx * 9, 89.5, 8.5, 3.8, sx * 8), orange)
p.add(ell(50, 64, 23, 26), navy)
p.add(ell(50, 67, 15.5, 20.5), white)
p.add(circ(50, 35, 17.5), navy)
for sx in (-1, 1):
    p.add(circ(50 + sx * 6, 36.5, 7.6), white)
p.add(ell(50, 42, 10.5, 6.5), white)
# the scarf, with a tail hanging down
scarf = blob([(33, 48.5), (40, 47.2), (50, 48.2), (60, 47.2), (67, 48.5), (66.4, 55), (50, 56), (33.6, 55)], 4)
p.add(scarf, red)
tail = polyp([(34, 51), (41.5, 51), (39.5, 69), (31.5, 68)])
p.add(tail, red)
for x in (41.4, 51.4, 61.4):
    p.add(rect(x, 46, 4.8, 12), green, inside=scarf)
# the present, held in both flippers
p.add(rect(40, 63, 20, 16), gold)
p.add(rect(47.6, 63, 4.8, 16), red)
p.add(rect(40, 68.6, 20, 4.8), red)
for sx in (-1, 1):
    p.add(ell(50 + sx * 4.2, 60.4, 4.4, 2.8, sx * 20), red)
for sx in (-1, 1):
    p.add(ell(50 + sx * 13.5, 67, 4.6, 11, sx * 28), navy)
# the Santa hat, flopping over to one side
p.add(blob([(33, 29), (35, 20), (42, 14.5), (52, 13), (62, 15), (71, 20), (77, 27), (80, 35), (76, 37), (71, 30), (64, 26.5), (67, 29)], 4), red)
p.add(tube([(32.2, 30), (41, 27), (50, 26.2), (59, 27), (67.8, 30)], [6.4, 6.4])[0], white)
p.add(circ(79.5, 38, 4.6), white)
p.add(polyp([(45.5, 41.5), (54.5, 41.5), (50, 47)]), orange)
for sx in (-1, 1):
    p.dec(ell(50 + sx * 5.6, 36.5, 2, 2.8), INK)
    p.dec(circ(50 + sx * 5.6 - 0.6, 35.5, 0.75), "#FFFFFF")
    p.dec(ell(50 + sx * 10.6, 42, 2.6, 1.6), "#FFB3C2")
for x, y in [(34, 69.5), (36.5, 69.5), (39, 69.5)]:
    p.dec(line([x, y, x - 0.6, y + 2.6], 0.6), "#FF4F6B")
pics.append(p)

# ---------- Christmas Cookies ----------
p = Pic("christmas-cookies", "Christmas Cookies", 3, 10, 480)
cloth = p.pal("#F2717E")
white = p.pal("#FFFFFF")
plate = p.pal("#D6E2F0")
dough = p.pal("#E3A867")
ginger = p.pal("#C47F45")
green = p.pal("#57C785")
yellow = p.pal("#FFD84D")
pink = p.pal("#FF9EC4")
glass = p.pal("#BFE0F5")
choc = p.pal("#7A4A2A")
p.add(rect(0, 0, 100, 100), white)
for i in range(5):
    for j in range(5):
        if (i + j) % 2 == 0: p.add(rect(i * 20, j * 20, 20, 20), cloth)
p.add(circ(40, 57, 36), plate)
p.dec({"ring": [40, 57, 30, 0.5]}, "#B5C4D8")
# a star cookie
p.add(rstar(23, 41, 12.5, 6.6, -8), dough)
p.add(rstar(23, 41.5, 9, 4.6, -8), yellow)
for k in range(5):
    x, y = at(23, 41.5, 5, -90 - 8 + k * 72)
    p.dec(circ(x, y, 0.8), "#FFFFFF")
# a tree cookie
p.add(polyp([(48, 21), (61, 47), (35, 47)]), dough)
p.add(rect(44.6, 46, 6.8, 6), dough)
p.add(polyp([(48, 25.5), (57.6, 44.6), (38.4, 44.6)]), green)
p.dec(curve([(43, 38), (48, 40.5), (54.6, 37.4)], 0.7), "#FFFFFF")
p.dec(curve([(45, 31.5), (48, 33.2), (51.4, 31.2)], 0.7), "#FFFFFF")
for x, y, c in [(42.6, 41.6, "#FF5A6E"), (53, 42.2, "#FFD84D"), (48.4, 36, "#FF5A6E"), (49.6, 28.4, "#FFD84D")]:
    p.dec(circ(x, y, 0.9), c)
# a bell cookie
bell = blob([(66, 41), (70.5, 43.5), (72.6, 51), (75.5, 58), (66, 60.6), (56.5, 58), (59.4, 51), (61.5, 43.5)], 4)
p.add(bell, dough)
p.add(blob([(66, 43.6), (69.4, 45.6), (70.8, 51.4), (72.4, 56.4), (66, 58.2), (59.6, 56.4), (61.2, 51.4), (62.6, 45.6)], 4), yellow)
p.add(circ(66, 60.6, 2.4), choc)
p.add(circ(66, 40.2, 2), choc)
p.dec(line([60.4, 55.2, 71.6, 55.2], 0.7), "#FFFFFF")
# a gingerbread man
gingerbread_man(p, 20, 55, 0.92, ginger, "#FFFFFF", [pink, green, yellow])
# a snowman cookie
p.add(circ(43, 77, 9.5), dough)
p.add(circ(43, 63.5, 7), dough)
p.add(circ(43, 77, 7.4), white)
p.add(circ(43, 63.5, 5.2), white)
p.add(rect(37.4, 67.4, 11.2, 3), pink)
for y in (74, 79):
    p.add(circ(43, y, 1.2), choc)
for sx in (-1, 1):
    p.dec(circ(43 + sx * 1.9, 62.4, 0.75), INK)
p.dec(polyp([(42.6, 64.2), (46.4, 65), (42.6, 65.8)]), "#FF9A3C")
smile(p, 43, 65.4, 1.6, INK, 0.4)
# a heart cookie
p.add(heart(63, 74, 18, deg=10), dough)
p.add(heart(63.2, 74.2, 13.4, deg=10), pink)
for x, y in [(59.6, 71.4), (64, 69.8), (66.6, 73.6), (61.8, 76.4), (64.2, 78.8)]:
    p.dec(circ(x, y, 0.7), "#FFFFFF")
# a glass of milk
p.add(polyp([(78, 18), (97, 18), (95, 74), (80, 74)]), glass)
p.add(polyp([(79.8, 30), (95.2, 30), (93.6, 71.6), (81.4, 71.6)]), white)
p.add(ell(87.5, 30, 7.7, 2), glass)
p.dec(line([82.4, 34, 83, 66], 1), "#E3F1FC")
for x, y in [(70, 84), (12, 76), (74, 34), (8, 52)]:
    p.dec(circ(x, y, 0.8), "#C98A54")
pics.append(p)

# ---------- Snow Globe ----------
p = Pic("snow-globe", "Snow Globe", 4, 9, 480)
wall = p.pal("#FBE6D2")
table = p.pal("#D9A877")
sky = p.pal("#BCD9FF", "#DDEBFF")
white = p.pal("#FFFFFF")
snowsh = p.pal("#D3E2F4")
cottage = p.pal("#F6D39A")
red = p.pal("#E8485A")
wood = p.pal("#8A5A3C", "#A8714C")
lit = p.pal("#FFD84D")
brick = p.pal("#B5523B")
pine = p.pal("#3FA35B", "#2E8049")
navy = p.pal("#3B3F6B")
gold = p.pal("#FFC94A")
p.add(rect(0, 0, 100, 100), wall)
for x, y in [(7, 10), (14, 28), (6, 48), (12, 66), (93, 12), (86, 30), (94, 50), (88, 66), (24, 6), (76, 6)]:
    p.add(snowflake(x, y, 3.2, (x * 7) % 30), white)
p.add(rect(0, 86, 100, 14), table)
p.dec(line([0, 92.5, 100, 92.5], 0.5), "#B98A5E")
# the base
p.add(polyp([(25, 70), (75, 70), (81, 91), (19, 91)]), wood)
p.add(rect(22, 67.5, 56, 6), wood + 1)
p.add(polyp([(22.6, 78), (77.4, 78), (78.6, 82.4), (21.4, 82.4)]), gold)
for x in (34, 66):
    for sx in (-1, 1):
        p.add(ell(x + sx * 3.2, 86.2, 3.4, 1.7, sx * -20), pine)
    p.add(circ(x, 85.4, 1.5), red)
p.add(rstar(50, 86.4, 3.2, 1.5), gold)
# the glass globe and everything inside it
globe = circ(50, 40, 33)
p.add(globe, band=bline(sky, 2, 0, 8, 0, 60))
p.add(ell(50, 72, 40, 15), white, inside=globe)
p.add(blob([(14, 62), (30, 58.5), (46, 61), (62, 58), (86, 61), (86, 64.5), (62, 61.6), (46, 64.4), (30, 62), (14, 65.5)], 4), snowsh, inside=globe)
for x, y in [(30, 18), (42, 12), (58, 13), (70, 20), (24, 30), (76, 32), (35, 26), (64, 27), (50, 20), (80, 44), (20, 44)]:
    p.add(circ(x, y, 1.3), white)
# trees
for x, base, h, w in [(25, 63, 20, 12), (75, 65, 28, 14), (66, 64, 16, 8.6)]:
    p.add(rect(x - 1.2, base - 2, 2.4, 3.4), wood)
    for k in range(3):
        b = base - 1.6 - k * h * 0.24
        tw = w * (1 - k * 0.24)
        p.add(polyp([(x - tw / 2, b), (x, b - h * 0.42), (x + tw / 2, b)]), pine + k % 2)
    p.add(polyp([(x - w * 0.18, base - h * 0.62), (x, base - h - 1), (x + w * 0.18, base - h * 0.62), (x, base - h * 0.72)]), white)
# the cottage
p.add(rect(48, 32, 4.6, 9), brick)
p.add(rect(31, 45, 24, 17), cottage)
p.add(polyp([(28, 46.5), (43, 31.5), (58, 46.5)]), red)
p.add(blob([(28.6, 45), (36, 37.6), (43, 31), (50, 37.6), (57.4, 45), (53, 43.4), (48, 44.6), (43, 42.4), (37, 44.4), (32, 43.2)], 4), white)
p.add(blob([(47.4, 32.4), (49.6, 30.6), (52.6, 31.4), (53.4, 32.8), (50, 33.4)], 3), white)
p.add(rect(39.6, 51, 6.8, 11), wood)
p.add(circ(43, 51, 3.4), wood)
for x in (33, 49):
    p.add(rect(x, 49, 5, 5), lit)
    p.dec(line([x + 2.5, 49, x + 2.5, 54], 0.45), "#8A5A3C")
    p.dec(line([x, 51.5, x + 5, 51.5], 0.45), "#8A5A3C")
p.dec(circ(44.8, 57, 0.6), "#FFD84D")
p.dec(curve([(50.4, 29.4), (48.6, 26.6), (51, 24), (49.4, 21)], 0.8), "#A9B4C8")
# the snowman
SX = 55
p.add(circ(SX, 63.4, 4.6), white)
p.add(circ(SX, 56.8, 3.4), white)
p.add(rect(SX - 3, 51, 6, 3.6), navy)
p.add(rect(SX - 4.2, 53.8, 8.4, 1.4), navy)
p.add(rect(SX - 3.4, 59.2, 6.8, 1.8), red)
p.dec(polyp([(SX, 56.6), (SX + 3.6, 57.3), (SX, 58)]), "#FF9A3C")
for sx in (-1, 1):
    p.dec(circ(SX + sx * 1.2, 55.8, 0.45), INK)
# the shine on the glass
p.dec(curve(arc(50, 40, 28, 28, 200, 245, 8), 1.8), "#FFFFFF")
p.dec(circ(27, 30, 1.2), "#FFFFFF")
pics.append(p)

# ---------- Sledding Fun ----------
from children import kid

p = Pic("sledding", "Sledding Fun", 5, 8, 600)
sky = p.pal("#9CC8F2", "#B6D7F6", "#D0E5FA", "#E8F2FD")
white = p.pal("#FFFFFF")
snow = p.pal("#E2ECF9", "#C9DAEF")
far = p.pal("#B2C8E6")
walls = [p.pal(c) for c in ["#F2C98A", "#F4A9A0", "#A9CDEB"]]
roof = p.pal("#8A4F3C")
lit = p.pal("#FFD66B")
smoke = p.pal("#E6EAF1")
pine = p.pal("#2F7A55", "#3E9467")
trunk = p.pal("#7A4E2E")
skins = [p.pal(c) for c in ["#F9DCC4", "#C68E5E", "#8D5A3B"]]
hairs = [p.pal(c) for c in ["#2B2230", "#7A4A2A", "#F2C14E"]]
red = p.pal("#E8485A")
blue = p.pal("#4F8FE0")
purple = p.pal("#9B6BE0")
green = p.pal("#3FAE62")
yellow = p.pal("#FFC94A")
navy = p.pal("#3B3F6B")
boot = p.pal("#4A3226")
wood = p.pal("#C08752")
dog = p.pal("#D9A066", "#8A5A3C")
orange = p.pal("#FF9A3C")
p.add(rect(0, 0, 100, 100), band=bline(sky, 4, 0, 0, 0, 48, 0.03))
for pts in [[(6, 16), (10, 11), (17, 10.5), (21, 13.6), (26, 13), (28, 17.4), (5, 18.4)],
            [(56, 10), (61, 5.4), (68, 5), (72, 8.6), (78, 8.2), (80, 12.4), (55, 13)]]:
    p.add(blob(pts, 4), white)
for x, y in [(36, 6), (44, 18), (88, 6), (94, 22), (40, 30), (12, 30), (30, 24), (70, 22), (84, 30), (50, 36), (22, 4), (96, 40)]:
    p.add(circ(x, y, 0.9), white)
# the far hill with the village
p.add(blob([(-4, 50), (12, 44), (30, 46), (52, 41), (72, 38), (90, 40), (104, 38), (104, 92), (-4, 92)], 4), far)
def cottage(x, w, top, wall, chimney):
    peak = top - w * 0.42
    if chimney:
        cx = x + w * 0.66
        p.add(rect(cx, peak + 1, 3, top - peak), roof)
        p.add(curve([(cx + 1.5, peak - 0.6), (cx + 0.2, peak - 3.6), (cx + 2.6, peak - 6.4), (cx + 1, peak - 9.4)], 1.8), smoke)
    p.add(rect(x, top, w, 60 - top), wall)
    p.add(polyp([(x - 1.6, top + 0.8), (x + w / 2, peak), (x + w + 1.6, top + 0.8)]), roof)
    p.add(polyp([(x - 0.4, top - 0.4), (x + w / 2, peak - 0.8), (x + w + 0.4, top - 0.4), (x + w * 0.7, top - 1.6), (x + w * 0.45, top - 0.6),
                 (x + w * 0.2, top - 1.8)]), white)
    for k in range(2):
        wx = x + w * (0.22 + 0.42 * k)
        p.add(rect(wx, top + 3, 2.6, 2.8), lit)
cottage(62, 10, 44, walls[0], True)
cottage(75, 11, 42.5, walls[1], True)
cottage(89, 10, 44, walls[2], False)
for x, base, h, w in [(5, 52, 17, 9), (13, 50, 13, 7), (55, 48, 12, 7), (97.5, 47, 14, 8)]:
    p.add(rect(x - 0.8, base - 1, 1.6, 2.4), trunk)
    for k in range(3):
        b = base - k * h * 0.27
        tw = w * (1 - k * 0.24)
        p.add(polyp([(x - tw / 2, b), (x, b - h * 0.42), (x + tw / 2, b)]), pine + k % 2)
    if h >= 15:
        p.add(polyp([(x - w * 0.16, base - h * 0.66), (x, base - h - 0.6), (x + w * 0.16, base - h * 0.66), (x, base - h * 0.76)]), white)
# the big hill, sloping down to the right
slope = lambda x: 50 + 32 * (x + 4) / 108
p.add(blob([(-4, 50), (20, slope(20)), (45, slope(45)), (70, slope(70)), (104, slope(104)), (104, 104), (-4, 104)], 4), white)
p.add(blob([(-4, 51.6), (30, slope(30) + 1.4), (60, slope(60) + 1.2), (104, slope(104) + 1.6), (104, slope(104) + 6), (60, slope(60) + 5),
            (30, slope(30) + 5.6), (-4, 56)], 4), snow)
for pts in [[(40, 96), (52, 92), (66, 93), (78, 98), (60, 101), (44, 101)], [(70, 84), (84, 82), (100, 86), (100, 92), (84, 90)]]:
    p.add(blob(pts, 4), snow + 1)
p.add(blob([(-4, 68), (12, 64.5), (30, 66), (44, 74), (46, 92), (36, 104), (-4, 104)], 4), snow)
ang = math.degrees(math.atan2(32, 108))

def sled(x0, x1, col, runner, h=3):
    """A sled lying on the slope from x0 to x1, its front curled up at x1."""
    a, b = (x0, slope(x0) - 1.6), (x1, slope(x1) - 1.6)
    p.add(curve([(x0 + 1.2, slope(x0 + 1.2) - 0.4), ((x0 + x1) / 2, slope((x0 + x1) / 2) - 0.2), (x1, slope(x1) - 0.4), (x1 + 3, slope(x1) - 3.4),
                 (x1 + 1.4, slope(x1) - 6)], 1.4), runner)
    p.add(bar(a[0], a[1] - h / 2, b[0], b[1] - h / 2, h), col)
    p.add(curve([(x1 - 0.6, slope(x1) - 1.6 - h), (x1 + 2.6, slope(x1) - 4 - h), (x1 + 1.4, slope(x1) - 7 - h)], h * 0.8), col)

def scarf(x, y, s, col):
    p.add(tube([(x - 6.2 * s, y + 8.2 * s), (x, y + 9.6 * s), (x + 6.2 * s, y + 8.2 * s)], [3.2 * s, 3.2 * s])[0], col)
    p.add(bar(x + 4 * s, y + 9 * s, x + 6 * s, y + 15.6 * s, 2.8 * s), col)

# a child on a red sled near the top
sled(6, 38, red, yellow, h=4)
KY = slope(20) - 5.6 - 12.6
kc = {"skin": skins[0], "hair": hairs[2], "blush": "#FFB3C2", "shirt": blue, "pants": navy, "shoe": boot}
kid(p, 20, KY, 0.6, kc, hair="pigtails", outfit="trousers", arms=("cheer", "out"), legs="kick", mouth="open")
scarf(20, KY, 0.6, yellow)
beanie(p, 20, KY, 0.6, red, white, white)
# two children on a toboggan
sled(46, 80, wood, yellow, h=3.4)
kc2 = {"skin": skins[2], "hair": hairs[0], "blush": "#E58A9A", "shirt": purple, "pants": navy, "shoe": boot}
kid(p, 56, slope(56) - 17.6, 0.55, kc2, hair="braids", outfit="trousers", arms=("front", "cheer"), legs="kick", mouth="open")
scarf(56, slope(56) - 17.6, 0.55, green)
beanie(p, 56, slope(56) - 17.6, 0.55, green, yellow, white)
kc3 = {"skin": skins[1], "hair": hairs[1], "blush": "#F2A0A8", "shirt": red, "pants": navy, "shoe": boot}
kid(p, 69, slope(69) - 17.6, 0.55, kc3, hair="curls", outfit="trousers", arms=("out", "cheer"), legs="kick", mouth="open", glasses=True)
beanie(p, 69, slope(69) - 17.6, 0.55, blue, white, red)
# a snowman being built, and a child bringing its head
SX = 14
p.add(circ(SX, 90, 9.5), white)
p.add(circ(SX, 76.5, 7), white)
p.dec(line(flat(arc(SX, 90, 9.5, 9.5, 200, 340, 10)), 0.6), "#B3C6E0")
p.dec(line(flat(arc(SX, 76.5, 7, 7, 200, 340, 10)), 0.6), "#B3C6E0")
for y in (73.5, 78.5, 86.5):
    p.add(circ(SX, y, 1.3), boot)
for sx in (-1, 1):
    p.dec(line([SX + sx * 6.6, 75, SX + sx * 12, 70.6, SX + sx * 13.6, 68.4], 0.9), "#7A4E2E")
    p.dec(line([SX + sx * 10.6, 71.8, SX + sx * 12.6, 72.6], 0.7), "#7A4E2E")
p.add(polyp([(26, 97), (33.4, 94.6), (33.4, 97.2)]), orange)
kc4 = {"skin": skins[1], "hair": hairs[0], "blush": "#F2A0A8", "shirt": green, "pants": navy, "shoe": boot}
kid(p, 35, 73, 0.6, kc4, hair="puff", outfit="trousers", arms=("out", "down"), legs="stand")
scarf(35, 73, 0.6, red)
beanie(p, 35, 73, 0.6, purple, yellow, yellow)
p.add(circ(24.2, 79.6, 3.6), white)
p.dec(line(flat(arc(24.2, 79.6, 3.6, 3.6, 200, 340, 8)), 0.5), "#B3C6E0")
# a dog running after the toboggan
DX, DY = 56, 88
p.add(curve([(DX - 7, DY - 1), (DX - 10, DY - 4), (DX - 11.4, DY - 7.4)], 1.6), dog)
for lx, dx in [(-4.6, -2.6), (3.4, 3)]:
    p.add(line([DX + lx, DY + 2, DX + lx + dx, DY + 6.6], 2), dog)
p.add(ell(DX, DY, 7.6, 4.2, -6), dog)
p.add(ell(DX - 1, DY - 0.4, 3, 4.2, -6), dog + 1, inside=ell(DX, DY, 7.6, 4.2, -6))
for lx, dx in [(-3, -3.4), (5, 3.8)]:
    p.add(line([DX + lx, DY + 2.6, DX + lx + dx, DY + 7], 2.2), dog)
p.add(circ(DX + 8.4, DY - 4.6, 4.2), dog)
p.add(ell(DX + 12, DY - 3.6, 2.4, 1.8), dog)
p.add(ell(DX + 6.4, DY - 6.4, 1.6, 3.6, 25), dog + 1)
p.add(bar(DX + 5, DY - 1.8, DX + 7.4, DY + 1.2, 1.8), red)
p.dec(circ(DX + 9.4, DY - 5.6, 0.7), INK)
p.dec(circ(DX + 14, DY - 4, 0.9), INK)
p.dec(polyp([(DX + 11, DY - 2.2), (DX + 13, DY - 2.4), (DX + 12, DY + 0.4)]), "#FF7A8A")
for x, y in [(44, 70.6), (40, 67.4), (82, 81.6), (86, 84.4), (30, 61.6)]:
    p.dec(circ(x, y, 0.8), "#C9DAEF")
pics.append(p)

# ---------- The North Pole ----------
p = Pic("north-pole", "The North Pole", 6, 6.5, 800)
night = p.pal("#1E2A5E", "#26346E", "#30407E", "#3C4E90")
aurora = p.pal("#5FE0B0", "#4FC9C0", "#9B7BEA", "#7EE89A")
gold = p.pal("#FFC94A")
white = p.pal("#FFFFFF")
snow = p.pal("#E3EEFA", "#C9DAF0")
red = p.pal("#D94A4A", "#B83A3E")
green = p.pal("#3FAE62")
lit = p.pal("#FFD66B")
brick = p.pal("#9A4A3A")
smoke = p.pal("#D9DEE8")
wood = p.pal("#8A5A3C", "#A8714C")
dark = p.pal("#4A3226")
fur = p.pal("#A8673E")
belly = p.pal("#E2B98C")
antler = p.pal("#6E4428")
pink = p.pal("#FF8FB8")
blue = p.pal("#58A6E8")
purple = p.pal("#B77BF0")
teal = p.pal("#4FC9C0")
skins = [p.pal(c) for c in ["#F9DCC4", "#C68E5E", "#8D5A3B"]]
hairs = [p.pal(c) for c in ["#2B2230", "#D9642E"]]
cream = p.pal("#F2D7A6")
pine = p.pal("#2F7A55", "#3E9467")
# the sky and the northern lights
p.add(rect(0, 0, 100, 100), band=bline(night, 4, 0, 0, 0, 50, 0.03))
def ribbon(top, bottom, c):
    p.add(polyp(top + bottom[::-1]), c)
w1 = smooth([(-4, 20), (14, 12), (32, 17), (50, 8), (70, 13), (88, 6), (104, 11)], False, 6)
w2 = smooth([(-4, 26), (14, 18), (32, 23), (50, 15), (70, 20), (88, 13), (104, 18)], False, 6)
w3 = smooth([(-4, 31), (14, 24), (32, 29), (50, 22), (70, 27), (88, 20), (104, 25)], False, 6)
w4 = smooth([(-4, 35), (14, 29), (32, 33), (50, 27), (70, 32), (88, 25), (104, 30)], False, 6)
ribbon(w1, w2, aurora)
ribbon(w2, w3, aurora + 1)
ribbon(w3, w4, aurora + 3)
p.add(polyp(smooth([(30, 4), (44, 1), (60, 5), (76, 2), (92, 6), (92, 9), (76, 5.5), (60, 8.6), (44, 4.6), (30, 7.4)], True, 4)), aurora + 2)
for x, y, R in [(6, 6, 2.6), (22, 5, 2.2), (12, 40, 2.2), (40, 38, 2.2), (62, 40, 2.2), (96, 36, 2.4)]:
    p.add(sparkle(x, y, R, R * 0.4), gold)
for x, y in [(3, 14), (36, 12), (56, 30), (84, 34), (18, 34), (72, 36), (98, 4), (48, 40), (8, 26), (90, 44)]:
    p.dec(circ(x, y, 0.5), "#FFF6C8")
# distant snowy hills
p.add(blob([(-4, 50), (14, 44), (34, 48), (56, 42), (78, 46), (104, 41), (104, 70), (-4, 70)], 4), snow + 1)
p.add(blob([(-4, 58), (20, 54), (50, 57), (80, 53), (104, 56), (104, 104), (-4, 104)], 4), snow)
def snowy_pine(x, base, h, w):
    p.add(rect(x - w * 0.08, base - 2, w * 0.16, 3), wood)
    for k in range(3):
        b = base - 1.4 - k * h * 0.26
        tw = w * (1 - k * 0.25)
        p.add(polyp([(x - tw / 2, b), (x, b - h * 0.42), (x + tw / 2, b)]), pine + k % 2)
        if k < 2:
            p.add(polyp([(x - tw * 0.2, b - h * 0.42 * 0.55), (x, b - h * 0.42), (x + tw * 0.2, b - h * 0.42 * 0.55), (x, b - h * 0.42 * 0.68)]), white)
for x, base, h, w in [(6.5, 58, 22, 11), (96, 56, 20, 10), (63, 52, 14, 8), (25, 51, 12, 7)]:
    snowy_pine(x, base, h, w)
# the toy workshop on the left
p.add(rect(1, 44, 24, 26), cream)
p.add(polyp([(-2, 45), (13, 33), (28, 45)]), green)
p.add(blob([(-1.6, 44), (6, 38.6), (13, 32.4), (20, 38.6), (27.6, 44), (22, 42.6), (17, 44.2), (12, 42.4), (6, 44.4)], 4), white)
p.add(rect(5, 47, 16, 7), wood + 1)
p.add(rstar(9, 50.5, 2.6, 1.2), gold)
p.dec(line([13, 49.2, 19, 49.2], 0.6), "#5A3A26")
p.dec(line([13, 51.8, 18, 51.8], 0.6), "#5A3A26")
p.add(rect(4, 57, 8, 7), lit)
p.add(rect(14.5, 56, 8, 14), wood)
p.add(circ(18.5, 56, 4), wood)
p.dec(circ(20.6, 63.4, 0.6), "#FFC94A")
p.dec(line([8, 57, 8, 64], 0.5), "#8A5A3C")
p.dec(line([4, 60.5, 12, 60.5], 0.5), "#8A5A3C")
# Santa's house
p.add(rect(46, 22, 6, 14), brick)
p.add(blob([(45.4, 23), (47, 20.4), (50, 21), (52.8, 20.6), (53, 23.2)], 3), white)
for k, (x, y) in enumerate([(49, 17), (47.4, 13), (50, 9.4), (48.4, 6)]):
    p.add(circ(x, y, 1.6 + k * 0.35), smoke)
p.add(rect(29, 40, 34, 30), red)
for k in range(6):
    p.add(rect(29 + k * 6 + 1.5, 40, 3, 30), red + 1)
p.add(polyp([(25, 42), (46, 21), (67, 42)]), red + 1)
p.add(blob([(34.4, 33.6), (40, 27), (46, 20.4), (52, 27), (57.6, 33.6), (54, 32.4), (50, 34.2), (46, 32), (42, 34.2), (38, 32.4)], 4), white)
p.add(blob([(25.4, 42.2), (27, 40.2), (46, 40.4), (65, 40.2), (66.6, 42.2), (62, 43.2), (56, 42.4), (50, 43.4), (44, 42.4), (38, 43.4), (31, 42.6)], 4), white)
p.add(circ(46, 35, 3.6), lit)
p.dec(line([46, 31.4, 46, 38.6], 0.6), "#B83A3E")
p.dec(line([42.4, 35, 49.6, 35], 0.6), "#B83A3E")
for x in (32, 52):
    p.add(rect(x - 0.8, 45.2, 9.6, 9.6), white)
    p.add(rect(x, 46, 8, 8), lit)
    p.dec(line([x + 4, 46, x + 4, 54], 0.6), "#B83A3E")
    p.dec(line([x, 50, x + 8, 50], 0.6), "#B83A3E")
    p.add(rect(x - 1.4, 54.6, 10.8, 2.4), white)
p.add(rect(41, 54, 10, 16), green)
p.add(circ(46, 54, 5), green)
p.add(circ(46, 57.4, 3), pine)
p.add(circ(46, 57.4, 1.6), green)
p.add(circ(46, 60.8, 0.9), red)
p.dec(circ(49.4, 63.4, 0.6), "#FFC94A")
for x in (40, 52):
    candy_cane(p, [(x, 70), (x, 58), (x + 0.4, 55.6), (x + 2.6, 54.4), (x + 4.4, 56)] if x > 46 else
               [(x, 70), (x, 58), (x - 0.4, 55.6), (x - 2.6, 54.4), (x - 4.4, 56)], 2.4, white, red, gap=2.4)
for k in range(9):
    x = 30 + k * 4
    p.add(circ(x, 40.6, 1.2), [gold, blue, pink, green, purple][k % 5])
# the North Pole sign
p.add(rect(66.4, 48, 3.2, 40), white)
for k in range(9):
    y = 50 + k * 4.4
    p.add(polyp([(66.4, y), (69.6, y - 1.6), (69.6, y + 0.6), (66.4, y + 2.2)]), red)
p.add(circ(68, 46.4, 2.6), gold)
# the reindeer stable
p.add(rect(76, 46, 24, 26), red + 1)
p.add(polyp([(73, 47), (88, 35), (103, 47)]), dark)
p.add(blob([(78.6, 41.4), (83, 38.6), (88, 34.6), (93, 38.6), (97.4, 41.4), (93, 41), (88, 42.4), (83, 41)], 4), white)
p.add(rect(76.4, 49.2, 23.6, 22.8), white)
for x in (77.8, 89):
    p.add(rect(x, 51, 9.6, 10), dark)
    p.add(rect(x, 61.8, 9.6, 10.2), wood + 1)
    p.dec(line([x, 61.8, x + 9.6, 72], 0.6), "#6B4428")
    p.dec(line([x + 9.6, 61.8, x, 72], 0.6), "#6B4428")
def deer_head(x, y, s):
    """A reindeer's head looking out over a stall door, its middle at (x, y)."""
    for sx in (-1, 1):
        p.add(line([x + sx * 2 * s, y - 3.6 * s, x + sx * 4 * s, y - 8 * s, x + sx * 6.6 * s, y - 9.6 * s], 1.2 * s), antler)
        p.add(line([x + sx * 3.4 * s, y - 6.8 * s, x + sx * 2 * s, y - 10 * s], 1.2 * s), antler)
        p.add(ell(x + sx * 4.6 * s, y - 2.4 * s, 2.6 * s, 1.2 * s, sx * 20), fur)
    p.add(ell(x, y, 3.6 * s, 4.2 * s), fur)
    p.add(ell(x, y + 2.8 * s, 2.6 * s, 2 * s), belly)
    p.add(ell(x, y + 1.6 * s, 1.2 * s, 0.9 * s), dark)
    for sx in (-1, 1):
        p.dec(circ(x + sx * 1.5 * s, y - 1 * s, 0.5 * s), INK)
    smile(p, x, y + 3.2 * s, 0.9 * s, "#5A3424", 0.3 * s)
deer_head(82.6, 58.6, 1.0)
deer_head(93.8, 58.6, 1.0)
p.add(polyp([(69.6, 49.4), (82, 49.4), (85.4, 53.2), (82, 57), (69.6, 57)]), cream)
p.dec(line([71.6, 51.8, 81, 51.8], 0.6), "#B83A3E")
p.dec(line([71.6, 54.6, 79, 54.6], 0.6), "#3FAE62")

# the sleigh, loaded with presents
SY = 84
for x, y, w, h, box, rib in [(33, SY - 12, 10, 9, pink, gold), (43, SY - 15, 9, 12, blue, white), (52, SY - 11, 11, 8, purple, gold),
                             (39, SY - 21, 8, 7, gold, red), (48, SY - 22, 7, 8, teal, pink)]:
    wrapped(p, x, y, w, h, box, rib, rw=2)
sleigh = blob([(28, SY - 6), (33, SY - 4), (58, SY - 4), (64, SY - 9), (68, SY - 9.6), (68.4, SY - 5), (64, SY + 5), (32, SY + 6), (28, SY + 1)], 4)
p.add(sleigh, red)
p.add(curve([(28, SY - 6), (33, SY - 4), (58, SY - 4), (64, SY - 9), (68.4, SY - 9.4)], 1.6), gold)
p.add(rstar(47, SY + 1, 3, 1.4), gold)
p.add(curve([(26, SY + 9), (30, SY + 11), (60, SY + 11), (68, SY + 9), (70, SY + 5), (68, SY + 3.4)], 1.6), gold)
for x in (34, 58):
    p.add(bar(x, SY + 5, x - 1, SY + 10.6, 1.4), gold)
# the reindeer, harnessed and waiting
def reindeer_standing(x, y, s):
    """A reindeer standing on the snow facing left, its body's middle at (x, y)."""
    for lx in (-7, 6):
        p.add(line([x + lx * s, y + 3 * s, x + (lx - 0.6) * s, y + 13 * s], 2.4 * s), fur)
        p.add(ell(x + (lx - 0.6) * s, y + 13.6 * s, 1.6 * s, 0.9 * s), dark)
    p.add(curve([(x + 9.6 * s, y - 2 * s), (x + 12.4 * s, y - 4.6 * s), (x + 11.6 * s, y - 6.4 * s)], 2.2 * s), fur)
    p.add(ell(x, y, 11 * s, 5.6 * s), fur)
    p.add(ell(x - 0.6 * s, y + 2.8 * s, 7.6 * s, 2.4 * s), belly, inside=ell(x, y, 11 * s, 5.6 * s))
    for lx in (-9, 4):
        p.add(line([x + lx * s, y + 3 * s, x + (lx + 0.6) * s, y + 13 * s], 2.6 * s), fur)
        p.add(ell(x + (lx + 0.6) * s, y + 13.6 * s, 1.7 * s, 1 * s), dark)
    p.add(polyp([(x - 6 * s, y - 4.6 * s), (x - 11 * s, y - 13 * s), (x - 15 * s, y - 11 * s), (x - 11 * s, y + 0.6 * s)]), fur)
    for k, (ax, sp) in enumerate([(-11.4, 1.0), (-13.6, 0.85)]):
        p.add(line([x + ax * s, y - 16 * s, x + (ax + 3 * sp) * s, y - 22 * s, x + (ax + 6.4 * sp) * s, y - 24 * s], 1.4 * s), antler)
        p.add(line([x + (ax + 2.2 * sp) * s, y - 20.4 * s, x + (ax - 0.4 * sp) * s, y - 24 * s], 1.4 * s), antler)
    p.add(ell(x - 14 * s, y - 14.6 * s, 4.6 * s, 3.6 * s, -20), fur)
    p.add(ell(x - 17.6 * s, y - 12.6 * s, 2.8 * s, 2.2 * s, -20), belly)
    p.add(circ(x - 19.6 * s, y - 12.8 * s, 1.5 * s), dark)
    p.add(ell(x - 10.4 * s, y - 17.4 * s, 2.6 * s, 1.2 * s, 30), fur)
    p.dec(circ(x - 14.6 * s, y - 15.8 * s, 0.8 * s), INK)
    p.dec(circ(x - 14.9 * s, y - 16.2 * s, 0.3 * s), "#FFFFFF")
    smile(p, x - 17.4 * s, y - 11.6 * s, 1.2 * s, "#5A3424", 0.35 * s)
    p.add(bar(x - 8.6 * s, y - 7.4 * s, x - 6.6 * s, y + 0.6 * s, 2.4 * s), red)
    p.add(circ(x - 7.4 * s, y + 0.4 * s, 1.6 * s), gold)
reindeer_standing(86, 84, 0.78)
p.dec(curve([(68.6, SY - 8.4), (72, SY - 6), (79.6, SY - 2.4)], 0.6), "#FFC94A")
# the elves
def elf(x, y, s, c, hat, arms, legs="stand", hair="short"):
    kid(p, x, y, s, c, hair=hair, outfit="trousers", arms=arms, legs=legs)
    for sx in (-1, 1):
        p.add(polyp([(x + sx * 8.4 * s, y - 1 * s), (x + sx * 13 * s, y - 5 * s), (x + sx * 9 * s, y + 3 * s)]), c["skin"])
    p.add(blob([(x - 9.8 * s, y - 3 * s), (x - 7 * s, y - 11 * s), (x - 1 * s, y - 17 * s), (x + 5 * s, y - 21 * s), (x + 11 * s, y - 20 * s),
                (x + 6 * s, y - 15 * s), (x + 9.6 * s, y - 3 * s)], 4), hat)
    p.add(tube([(x - 10.4 * s, y - 2.6 * s), (x, y - 4.6 * s), (x + 10.4 * s, y - 2.6 * s)], [3.4 * s, 3.4 * s])[0], white)
    p.add(circ(x + 11.4 * s, y - 20 * s, 2 * s), gold)
    p.add(rect(x - 7.2 * s, y + 17.6 * s, 14.4 * s, 2.4 * s), dark)
    p.add(rect(x - 1.6 * s, y + 17.2 * s, 3.2 * s, 3.2 * s), gold)
e1 = {"skin": skins[1], "hair": hairs[0], "blush": "#F2A0A8", "shirt": green, "pants": red, "shoe": dark}
elf(19, 75, 0.56, e1, red, ("front", "front"))
wrapped(p, 15.6, 84, 7, 6, blue, gold, rw=1.8)
e2 = {"skin": skins[0], "hair": hairs[1], "blush": "#FFB3C2", "shirt": red, "pants": green, "shoe": dark}
elf(58, 68.4, 0.5, e2, green, ("up", "cheer"), hair="curls")
wrapped(p, 61.4, 58.6, 7, 6, gold, red, rw=1.8)
e3 = {"skin": skins[2], "hair": hairs[0], "blush": "#E58A9A", "shirt": blue, "pants": red, "shoe": dark}
elf(10, 80, 0.5, e3, green, ("wave", "down"), hair="braids")
for x, y in [(30, 96), (74, 96), (90, 99), (8, 99), (48, 98)]:
    p.dec(circ(x, y, 0.7), "#C9DAF0")
pics.append(p)
