"""Sweets and Treats shelf: a lollipop, a donut, an ice cream sundae, a birthday cake, a candy shop and a land made
of sweets."""
import math, random
from shapes import *
from royal import *

pics = []

def rrect(x, y, w, h, r):
    """A rectangle with rounded corners."""
    return polyp(arc(x + w - r, y + r, r, r, -90, 0, 4) + arc(x + w - r, y + h - r, r, r, 0, 90, 4) +
                 arc(x + r, y + h - r, r, r, 90, 180, 4) + arc(x + r, y + r, r, r, 180, 270, 4))

def wedge(cx, cy, R, a0, a1, twist, steps=10):
    """One curved slice of a swirl: from the middle out to the rim, bending by twist degrees on the way."""
    spoke = lambda a: [at(cx, cy, R * k / steps, a + twist * k / steps) for k in range(steps + 1)]
    rim = [at(cx, cy, R, a0 + twist + (a1 - a0) * k / 6) for k in range(1, 6)]
    return polyp(spoke(a0) + rim + spoke(a1)[::-1])

def swirl(p, cx, cy, R, cols, n=8, twist=160, deg=0):
    """A round swirly sweet: n curved slices in turn of the given paints."""
    p.add(circ(cx, cy, R), cols[0])
    for k in range(n):
        if cols[k % len(cols)] != cols[0]:
            p.add(wedge(cx, cy, R, deg + k * 360 / n, deg + (k + 1) * 360 / n, twist), cols[k % len(cols)])

def drips(x0, x1, y, h, n, depth):
    """Icing along the top of something: a band h deep from y, with n rounded drips hanging below it."""
    dx = (x1 - x0) / n
    pts = [(x0, y), (x1, y)]
    for i in reversed(range(n)):
        pts.append((x0 + (i + 1) * dx, y + h))
        pts.append((x0 + (i + 0.5) * dx, y + h + depth * (1 if i % 2 == 0 else 0.45)))
    pts.append((x0, y + h))
    return blob(pts, 4)

SPRINKLES = ["#FFFFFF", "#7EC8FF", "#FFD84D", "#7ED9A6", "#FF6FA8", "#B48CFF"]

def sprinkles(p, rnd, pts, size=1.3, w=0.9, cols=SPRINKLES):
    for x, y in pts:
        a = rnd.uniform(0, math.pi)
        p.dec(line([x - size * math.cos(a), y - size * math.sin(a), x + size * math.cos(a), y + size * math.sin(a)], w),
              cols[rnd.randrange(len(cols))])

def face(p, x, y, gap, eye, col=INK, blush="#FF6F9C"):
    """Two shiny eyes, a smile and blush, centred on (x, y)."""
    for sx in (-1, 1):
        p.dec(ell(x + sx * gap, y, eye * 0.75, eye), col)
        p.dec(circ(x + sx * gap - eye * 0.3, y - eye * 0.4, eye * 0.3), "#FFFFFF")
        p.dec(ell(x + sx * gap * 1.6, y + eye * 1.9, eye * 1.0, eye * 0.6), blush)
    smile(p, x, y + eye * 1.3, gap * 0.45, col, eye * 0.32)


# ---------- Lollipop ----------
p = Pic("lollipop", "Lollipop", 1, 20, 240)
bg = p.pal("#DDF0FF")
pink = p.pal("#FF6FA8")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
purple = p.pal("#9B6BF2")
lilac = p.pal("#D9C4FF")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, r1 in [(12, 13, 8, 2.6), (88, 12, 7, 2.4), (9, 52, 6, 2.2), (91, 54, 6.5, 2.3), (14, 88, 6.5, 2.2), (86, 88, 6.5, 2.2)]:
    p.add(sparkle(x, y, R1, r1), yel)
p.add(rrect(46.5, 58, 7, 40, 3.5), white)
swirl(p, 50, 36, 29, [pink, white, yel], n=9, twist=150)
# the bow on the stick
for sx in (-1, 1):
    p.add(blob([(50, 75), (50 + sx * 9, 66), (50 + sx * 19, 65), (50 + sx * 22, 73), (50 + sx * 18, 82), (50 + sx * 8, 81)], 5), purple)
    p.add(ell(50 + sx * 14, 73, 4.5, 3.2, sx * -15), lilac)
    p.add(polyp([(50 + sx * 2, 77), (50 + sx * 13, 93), (50 + sx * 8, 92.5), (50 + sx * 6, 97), (50 - sx * 2, 80)]), purple)
p.add(circ(50, 75, 5), lilac)
p.dec(ell(38, 22, 5.5, 2.8, -45), "#FFFFFF")
p.dec(circ(30.5, 30, 1.5), "#FFFFFF")
pics.append(p)


# ---------- Donut ----------
p = Pic("donut", "Donut", 2, 18, 240)
bg = p.pal("#E2F6EC")
table = p.pal("#C9A7F5")
white = p.pal("#FFFFFF")
rim = p.pal("#7FC8F8")
dough = p.pal("#E8A75A")
icing = p.pal("#FF7FB0")
yel = p.pal("#FFD84D")
lav = p.pal("#E5D6FF")
p.add(rect(0, 0, 100, 100), bg)
p.add(rect(0, 70, 100, 30), table)
for x in range(0, 100, 20):
    p.add(rect(x, 70, 10, 30), lav)
for x, y, s in [(14, 15, 11), (86, 20, 9), (10, 48, 8)]:
    p.add(heart(x, y, s), icing)
for x, y, R1, r1 in [(30, 8, 6, 2), (70, 7, 5.5, 2), (91, 46, 6, 2.1)]:
    p.add(sparkle(x, y, R1, r1), yel)
p.add(ell(50, 80, 46, 15), rim)
p.add(ell(50, 79, 37, 10.5), white)
p.add(ell(50, 56, 34, 25), dough)
# icing with drips, and the hole
ic = []
for k in range(36):
    a = k * 10
    r = 1 + 0.035 * math.sin(math.radians(a * 5))
    x, y = at(50, 52, 29 * r, a)
    y = 52 + (y - 52) * 20.5 / 29
    if 20 <= a <= 160 and k % 3 == 0:
        y += 6 if k % 2 == 0 else 4
    ic.append((x, y))
p.add(blob(ic, 4), icing)
p.add(ell(50, 46, 9, 5.5), white)
rnd = random.Random(5)
sprinkles(p, rnd, [(32, 40), (38, 35), (46, 33.5), (56, 34), (64, 36), (70, 41), (26, 48), (74, 48), (36, 44.5), (65, 45),
                   (29, 54), (71, 55)], 1.5, 1.0)
face(p, 50, 60, 9, 2.6)
pics.append(p)


# ---------- Ice Cream Sundae ----------
p = Pic("sundae", "Ice Cream Sundae", 3, 10.5, 480)
bg = p.pal("#FFE3EE")
white = p.pal("#FFFFFF")
glass = p.pal("#CDEFFF")
straw = p.pal("#FF8FB8")
choc = p.pal("#8A5A3C")
van = p.pal("#FFF1C9")
mint = p.pal("#9FE3C0")
cherry = p.pal("#E8394C")
wafer = p.pal("#F2C27A")
table = p.pal("#C9A7F5")
p.add(rect(0, 0, 100, 100), bg)
for x in range(10, 100, 14):
    p.add(rect(x, 0, 6, 88), white)
p.add(rect(0, 88, 100, 12), table)
for x, y, s in [(10, 70, 7), (90, 70, 7), (12, 30, 6), (88, 30, 6)]:
    p.add(heart(x, y, s), straw)
# the glass: foot, stem and bowl, with layers of ice cream inside
p.add(ell(50, 89, 17, 4), glass)
p.add(rect(46.5, 68, 7, 21), glass)
p.add(ell(50, 76, 5.5, 2.6), glass)
bowl = blob([(21, 44), (79, 44), (76, 56), (65, 66), (54, 70.5), (46, 70.5), (35, 66), (24, 56)], 5)
inner = blob([(24.5, 45.5), (75.5, 45.5), (72.5, 55.5), (63, 64), (53.5, 67.5), (46.5, 67.5), (37, 64), (27.5, 55.5)], 5)
p.add(bowl, glass)
def wavy(y0, y1, amp, n=4):
    top = [(x, y0 + amp * math.sin(x / 100 * n * 2 * math.pi)) for x in range(0, 101, 5)]
    return polyp(top + [(100, y1), (0, y1)])
p.add(inner, choc)
p.add(wavy(45, 61, 1.5), straw, inside=inner)
p.add(wavy(45, 53, 1.3, 3), van, inside=inner)
p.dec(curve([(28, 49), (30, 56), (36, 63)], 1.4), "#FFFFFF")
# the wafers behind the scoops
for x0, y0, x1, y1 in [(40, 30, 22, 9), (60, 30, 79, 11)]:
    w = bar(x0, y0, x1, y1, 7)
    p.add(w, wafer)
    for k in range(1, 5):
        t = k / 5
        xa, ya = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        a = math.atan2(y1 - y0, x1 - x0) + math.pi / 2
        p.dec(dict(line([xa - 5 * math.cos(a), ya - 5 * math.sin(a), xa + 5 * math.cos(a), ya + 5 * math.sin(a)], 0.6),
                   **{"in": w}), "#C9934A")
    p.dec(dict(line([x0, y0, x1, y1], 0.6), **{"in": w}), "#C9934A")
# three scoops, with sauce and cream on the middle one
p.add(circ(34, 38, 11.5), straw)
p.add(circ(66, 38, 11.5), mint)
p.add(circ(50, 29, 12.5), van)
for x0, c in [(23, straw), (55, mint)]:
    for k in range(5):
        p.add(circ(x0 + 2.4 + k * 5.3, 45.5, 3), c)
p.add(ell(50, 42.5, 9, 4), van)
sauce = []
for k in range(15):
    a = 195 + k * 10.7
    x, y = at(50, 29, 13, a)
    sauce.append((x, y))
for x, y in [(61, 27), (59, 33), (56.5, 28.5), (53, 31), (50, 27.5), (46.5, 32), (43.5, 28), (40.5, 31.5), (38.5, 26)]:
    sauce.append((x, y))
p.add(blob(sauce, 4), choc)
p.add(ell(50, 18.5, 10.5, 4.6), white)
p.add(ell(50, 13.5, 7.8, 4), white)
p.add(ell(50, 9.5, 5, 3), white)
p.dec(line(flat(arc(50, 18.5, 9, 3.2, 20, 160, 8)), 0.6), "#C9D6E6")
p.dec(line(flat(arc(50, 13.5, 6.5, 2.8, 20, 160, 8)), 0.6), "#C9D6E6")
p.add(circ(50, 4.8, 4.2), cherry)
p.dec(curve([(50.5, 1.2), (52, -1), (55, -2)], 0.8), "#4C7A3A")
p.dec(circ(48.6, 3.4, 1.1), "#FFFFFF")
rnd = random.Random(8)
sprinkles(p, rnd, [(28, 33), (32, 40), (38, 35), (27, 41), (36, 44), (63, 33), (70, 36), (67, 43), (73, 41), (60, 42)],
          1.2, 0.8, ["#FFFFFF", "#7EC8FF", "#FFD84D", "#B48CFF"])
pics.append(p)


# ---------- Birthday Cake ----------
p = Pic("birthday-cake", "Birthday Cake", 4, 9, 480)
wall = p.pal("#FFF4D6", "#FFE3B3")
table = p.pal("#B98CE0")
stand = p.pal("#E6EEFF")
stand2 = p.pal("#B7C6EA")
pink = p.pal("#FF9EC4")
mint = p.pal("#A8E8CF")
lav = p.pal("#CDB6FF")
white = p.pal("#FFFFFF")
blue = p.pal("#6FB8FF")
yel = p.pal("#FFD84D")
orange = p.pal("#FF9A3C")
red = p.pal("#E8394C")
green = p.pal("#5BBF5A")
navy = p.pal("#4E5FC7")
p.add(rect(0, 0, 100, 100), band=bline(wall, 2, 0, 0, 0, 86, 0.04))
p.add(rect(0, 86, 100, 14), table)
for x in range(5, 100, 15):
    p.add(circ(x, 93, 2.8), lav)
# bunting
sag = lambda x: 4 + 8 * math.sin(math.pi * x / 100)
p.dec(line(flat([(x, sag(x)) for x in range(0, 101, 5)]), 0.7), "#8A6A4A")
for i, x in enumerate([5, 15, 25, 75, 85, 95]):
    p.add(polyp([(x - 4.5, sag(x - 4.5) + 0.3), (x + 4.5, sag(x + 4.5) + 0.3), (x, sag(x) + 9)]), [pink, blue, yel, mint, orange, lav][i % 6])
# balloons
for x, y, c, d in [(11, 38, pink, -1), (21, 27, yel, -1), (89, 36, blue, 1), (79, 25, orange, 1)]:
    p.dec(curve([(x, y + 10), (x - d * 2, y + 20), (x + d * 1, y + 30), (x - d * 1, y + 42)], 0.6), "#8A6A4A")
    p.add(polyp([(x - 2, y + 11.5), (x + 2, y + 11.5), (x, y + 9)]), c)
    p.add(ell(x, y, 7.5, 9.5), c)
    p.dec(ell(x - 3, y - 4, 1.6, 2.6, 30), "#FFFFFF")
# the stand
p.add(ell(50, 85.5, 13, 2.8), stand2)
p.add(polyp([(45.5, 80), (54.5, 80), (53, 85.5), (47, 85.5)]), stand2)
p.add(ell(50, 79.5, 37, 4.5), stand)
# three tiers, bottom first
for x0, w, y0, h, c in [(16, 68, 60, 18, pink), (26, 48, 44, 16, mint), (35, 30, 30, 14, lav)]:
    p.add(rect(x0, y0, w, h), c)
    p.add(ell(50, y0 + h, w / 2, 2.6), c)
    p.add(drips(x0 - 0.5, x0 + w + 0.5, y0 - 1.5, 3.2, int(w / 5.5), 3.2), white)
    for k in range(int(w / 6)):
        p.add(circ(x0 + 3 + k * (w - 6) / (int(w / 6) - 1), y0 + h + 0.8, 2.6), white)
# dots on the bottom tier, sprinkles on the middle one
for k in range(6):
    p.add(circ(24 + k * 10.4, 70, 2.4), yel if k % 2 else blue)
rnd = random.Random(4)
sprinkles(p, rnd, [(31, 52), (37, 54), (43, 51), (49, 54), (55, 51), (61, 54), (67, 52), (34, 56.5), (46, 56.5), (58, 56.5),
                   (64, 49)], 1.2, 0.8)
# berries on each tier
def berry(x, y):
    p.add(blob([(x - 3.2, y - 2), (x, y - 2.8), (x + 3.2, y - 2), (x + 2.3, y + 2), (x, y + 4.2), (x - 2.3, y + 2)], 4), red)
    p.add(ell(x, y - 2.9, 3.6, 1.7), green)
    for dx, dy in [(-1.2, 0), (1.2, 0.2), (0, 2)]:
        p.dec(circ(x + dx, y + dy, 0.35), "#FFE9A8")
for x, y in [(20, 56), (80, 56), (30, 40), (70, 40)]:
    berry(x, y)
for x, y in [(24.5, 57.5), (75.5, 57.5), (34, 41.5), (66, 41.5)]:
    p.add(circ(x, y, 2), navy)
# candles and flames
for k, x in enumerate([39, 44.5, 50, 55.5, 61]):
    c = rect(x - 1.6, 18, 3.2, 12)
    p.add(c, blue if k % 2 == 0 else pink)
    for j in range(3):
        p.dec(dict(line([x - 2, 21 + j * 3.4, x + 2, 19 + j * 3.4], 0.7), **{"in": c}), "#FFFFFF")
    p.add(blob([(x, 8), (x + 2.6, 13), (x + 1.9, 16.6), (x - 1.9, 16.6), (x - 2.6, 13)], 4), yel)
    p.dec(ell(x, 14.2, 0.7, 1.2), "#FF9A3C")
for x, y in [(8, 70), (93, 72), (30, 20), (72, 18), (14, 58), (88, 56)]:
    p.dec(rect(x, y, 1.6, 1.6), ["#FF6FA8", "#6FB8FF", "#FFB000", "#5BBF5A"][int(x) % 4])
pics.append(p)


# ---------- Candy Shop ----------
p = Pic("candy-shop", "Candy Shop", 5, 8, 600)
wall = p.pal("#E3F7EF", "#CBEEDF")
awn = p.pal("#FF7DB0", "#F25C98")
white = p.pal("#FFFFFF")
wood = p.pal("#D39A62", "#B07A45")
glass = p.pal("#E6F6FF")
red = p.pal("#E8394C")
yel = p.pal("#FFD84D")
purple = p.pal("#9B6BF2")
blue = p.pal("#5BB8F0")
green = p.pal("#5BBF5A")
orange = p.pal("#FF9A3C")
pink2 = p.pal("#FFB3CF")
counter = p.pal("#FF92BA", "#F2789F")
top = p.pal("#FFF1F6")
trim = p.pal("#D9578A")
reg = p.pal("#7FD1C3", "#5AB8A8")
screen = p.pal("#2E4057")
mint = p.pal("#A8E8CF")
lav = p.pal("#CDB6FF")
cream = p.pal("#FFF3D1")
choc = p.pal("#8A5A3C")
caramel = p.pal("#E9A95B")
stand = p.pal("#E6EEFF")
rasp = p.pal("#FF5C8A")
peach = p.pal("#FFC9A8")
p.add(rect(0, 0, 100, 72), band=bline(wall, 2, 0, 14, 0, 72, 0.04))
# the striped awning with a scalloped edge
for k in range(10):
    if k % 2 == 0:
        p.add(rect(k * 10, 0, 10, 12), band=bline(awn, 2, 0, 0, 0, 17))
        p.add(circ(k * 10 + 5, 12, 5), band=bline(awn, 2, 0, 0, 0, 17))
    else:
        p.add(rect(k * 10, 0, 10, 12), white)
        p.add(circ(k * 10 + 5, 12, 5), white)
# two shelves
for y in (36, 55):
    p.add(rect(3, y, 94, 3.6), band=bline(wood, 2, 0, y, 0, y + 3.6))
# jars on the top shelf
rnd = random.Random(11)
def jar(x, ybot, w, h, lid, cols, kind="ball"):
    body = rrect(x - w / 2, ybot - h, w, h, 3)
    p.add(body, glass)
    p.add(rrect(x - w / 2 + 1, ybot - h - 3.5, w - 2, 4, 1.4), lid)
    fill_top = ybot - h * 0.72
    if kind == "ball":
        rows = int((ybot - fill_top) / 4.2)
        for r in range(rows):
            n = int((w - 2) / 4.4)
            for i in range(n):
                cx = x - (n - 1) * 2.2 + i * 4.4 + (1.1 if r % 2 else 0)
                cy = ybot - 2.6 - r * 3.9
                p.add(circ(cx, cy, 2.2), cols[(i + r) % len(cols)], inside=body)
    else:
        for r in range(int((ybot - fill_top) / 3.6)):
            n = int((w - 2) / 4.6)
            for i in range(n):
                cx = x - (n - 1) * 2.3 + i * 4.6 + (1.2 if r % 2 else 0)
                cy = ybot - 2.3 - r * 3.3
                p.add(ell(cx, cy, 2.2, 1.4, rnd.uniform(-40, 40)), cols[(i * 2 + r) % len(cols)], inside=body)
    p.dec(line([x - w / 2 + 2, ybot - h + 3, x - w / 2 + 2, ybot - h + 7], 1.1), "#FFFFFF")
jar(13, 36, 15, 15, red, [red, yel, white], "ball")
jar(31, 36, 13, 15, blue, [blue, green, yel, pink2], "bean")
jar(50, 36, 15, 14, yel, [choc, caramel, cream], "ball")
jar(69, 36, 13, 15, purple, [purple, pink2, lav, white], "bean")
jar(87, 36, 15, 15, green, [green, orange, yel], "ball")
# the lower shelf: two jars and a heart sign
jar(34, 55, 14, 13, pink2, [rasp, mint, lav, yel], "bean")
jar(66, 55, 14, 13, orange, [orange, peach, yel], "ball")
p.add(heart(50, 45, 12), pink2)
p.add(heart(50, 45.5, 7), white)
# the counter
p.add(rect(0, 70, 100, 30), band=bline(counter, 2, 0, 74, 0, 100))
p.add(rect(0, 68.5, 100, 4), top)
p.add(rect(0, 72.5, 100, 2.6), trim)
for x in (4, 37, 70):
    p.add(rrect(x, 79, 26, 17, 3), pink2)
    p.add(heart(x + 13, 87.5, 9), white)
# the cash register
p.add(rect(12, 52, 2.6, 6), reg + 1)
p.add(rrect(5, 45, 17, 8, 2), reg)
p.add(rect(7.5, 47, 12, 4.4), screen)
p.add(polyp([(4, 68.5), (28, 68.5), (26, 57), (6, 57)]), band=bline(reg, 2, 0, 57, 0, 68.5))
for r in range(2):
    for i in range(4):
        p.add(rrect(8 + i * 4.4, 58.6 + r * 3.6, 3.2, 2.6, 0.8), white)
p.dec(line([10, 49, 12, 49], 0.8), "#7FE0B8")
p.dec(line([14, 49, 17.5, 49], 0.8), "#7FE0B8")
# a cup of lollipops
for x, y, c in [(29.5, 59.5, red), (34, 57.5, green), (38.5, 59.5, blue)]:
    p.dec(line([x, y + 2, 34, 64], 0.9), "#FFFFFF")
    p.add(circ(x, y, 3), c)
    p.dec(line(flat(arc(x, y, 1.7, 1.7, 0, 300, 8)), 0.6), "#FFFFFF")
p.add(rrect(29, 62.5, 10, 6, 2), lav)
# macarons on a plate
p.add(ell(49, 68.5, 15, 2.4), white)
def macaron(x, y, c):
    p.add(ell(x, y + 3.2, 5.6, 2.2), c)
    p.add(rect(x - 5, y + 0.8, 10, 2.2), cream)
    p.add(ell(x, y - 0.2, 5.6, 2.4), c)
macaron(42.5, 63.5, mint)
macaron(55.5, 63.5, rasp)
macaron(49, 57.4, lav)
macaron(49, 51.3, yel)
# a cupcake stand
p.add(rect(81, 42, 2, 26), stand)
p.add(ell(82, 68, 13, 2.2), stand)
p.add(ell(82, 51, 9.5, 1.8), stand)
p.add(circ(82, 41, 1.8), stand)
def cupcake(x, ybot, c, top_c):
    wr = polyp([(x - 4.2, ybot - 6), (x + 4.2, ybot - 6), (x + 3.2, ybot), (x - 3.2, ybot)])
    p.add(wr, c)
    for k in (-1.6, 1.6):
        p.dec(dict(line([x + k, ybot - 6, x + k * 0.8, ybot], 0.5), **{"in": wr}), "#FFFFFF")
    p.add(blob([(x - 5, ybot - 6), (x - 4, ybot - 9.5), (x, ybot - 11.5), (x + 4, ybot - 9.5), (x + 5, ybot - 6)], 4), top_c)
    p.add(circ(x, ybot - 12.3, 1.6), red)
cupcake(75.5, 67.8, blue, pink2)
cupcake(88.5, 67.8, purple, mint)
cupcake(82, 50.8, orange, peach)
rnd = random.Random(2)
sprinkles(p, rnd, [(74, 58), (76.5, 57), (88, 58), (90, 57), (81, 41.5), (83.5, 41)], 0.8, 0.6)
pics.append(p)


# ---------- Sweet Land ----------
p = Pic("sweet-land", "Sweet Land", 6, 6, 800)
sky = p.pal("#FFD6EC", "#EAD9FF", "#D3EBFF")
cloudp = p.pal("#FFB8DA")
cloudb = p.pal("#BFE3FF")
rb = p.pal("#FF6B6B", "#FFA94D", "#FFE066", "#8CE99A", "#74C0FC", "#B197FC")
mtnp = p.pal("#FF9EC4", "#F27EAD")
mtnm = p.pal("#9FE3C0", "#7FD1A8")
mtnc = p.pal("#A0674A", "#86513A")
cream = p.pal("#FFF6E0")
wafer = p.pal("#F2C27A", "#DDA65A")
castle = p.pal("#FFD1E3", "#FFB8D2")
white = p.pal("#FFFFFF")
grass = p.pal("#C9F5D0", "#A8EBB8", "#8ADCA0")
river_c = p.pal("#C08560", "#A86E4C")
gum = p.pal("#2FBF71", "#FF7A1A", "#8E44D9", "#E8394C")
cookie = p.pal("#E2B072", "#C9935A")
RED, ORANGE, YEL, GREEN, BLUE, VIOLET = range(rb, rb + 6)
p.add(rect(0, 0, 100, 64), band=bline(sky, 3, 0, 0, 0, 56, 0.03))
# a rainbow behind everything
for k in range(6):
    p.add({"ring": [50, 66, 47 - k * 2.5, 2.5]}, rb + k, inside=rect(0, 0, 100, 64))
for x, y, r in [(26, 5, 2.6), (42, 9, 2), (66, 12, 2.2), (6, 30, 2.4), (95, 21, 2.2)]:
    p.add(sparkle(x, y, r, r * 0.4), white)
# cotton-candy clouds
for cx, cy, s, c in [(14, 12, 1.0, cloudp), (82, 9, 1.1, cloudb), (55, 6, 0.75, cloudp), (34, 22, 0.7, cloudb), (92, 30, 0.6, cloudp)]:
    for dx, dy, r in [(-7, 2, 5), (-2, -2, 6.5), (4, -1, 6), (9, 2, 4.5), (1, 3, 5.5)]:
        p.add(circ(cx + dx * s, cy + dy * s, r * s), c)
# ice-cream mountains, each with a melting vanilla top
def mountain(x0, x1, peak, top, c):
    xm = (x0 + x1) / 2
    body = blob([(x0, 66), (x0 + (xm - x0) * 0.35, top + (66 - top) * 0.45), (peak - 6, top + 3), (peak, top), (peak + 6, top + 3),
                 (x1 - (x1 - xm) * 0.35, top + (66 - top) * 0.45), (x1, 66), (xm, 68)], 6)
    p.add(body, band=bline(c, 2, x0, 0, x1, 0))
    capp = blob([(peak - 9, top + 7), (peak - 4, top + 0.5), (peak, top - 0.5), (peak + 4, top + 0.5), (peak + 9, top + 7),
                 (peak + 8, top + 11), (peak + 6, top + 8), (peak + 4, top + 14), (peak + 2, top + 9), (peak - 1, top + 12),
                 (peak - 3.5, top + 8), (peak - 6, top + 13), (peak - 8, top + 9)], 4)
    p.add(capp, cream, inside=body)
    for dx, dy in [(-3, 4), (2, 3), (5, 6), (-6, 7), (0, 7)]:
        p.dec(rect(peak + dx, top + dy, 1.4, 0.6), ["#FF6FA8", "#74C0FC", "#FFD84D"][int(dx + 6) % 3])
mountain(-12, 40, 16, 30, mtnp)
mountain(58, 112, 84, 27, mtnm)
mountain(26, 74, 50, 24, mtnc)
# the candy castle
p.add(rect(37, 40, 26, 24), band=bline(castle, 2, 37, 0, 63, 0))
for k in range(5):
    p.add(rect(37.5 + k * 5.5, 36.5, 3.5, 4), castle)
for x0 in (30, 62):
    tw = rect(x0, 33, 8, 31)
    p.add(tw, castle)
    for y in (40, 48, 56):
        p.add(rect(x0, y, 8, 2.4), white)
    p.add(polyp([(x0 - 1.5, 33), (x0 + 9.5, 33), (x0 + 4, 20)]), wafer)
    p.add(circ(x0 + 4, 19, 2.2), RED)
    p.add(heart(x0 + 4, 30.2, 4.2), YEL)
    p.dec(line([x0 + 4, 16.8, x0 + 4, 12], 0.5), "#8A6A4A")
    p.add(polyp([(x0 + 4.2, 12), (x0 + 9, 13.6), (x0 + 4.2, 15.2)]), VIOLET)
tw = rect(45, 26, 10, 14)
p.add(tw, castle)
p.add(rect(45, 30.5, 10, 2.2), white)
p.add(polyp([(43.5, 26), (56.5, 26), (50, 10)]), band=bline(wafer, 2, 44, 0, 56, 0))
p.add(circ(50, 9.4, 2.4), RED)
for k in range(1, 5):
    y = 26 - k * 3.2
    hw = 6.5 * (y - 10) / 16
    p.dec(line([50 - hw, y, 50 + hw, y], 0.5), "#B07A45")
p.add(drips(36.5, 63.5, 39.5, 2.4, 6, 2.6), white)
p.add(heart(50, 35, 5), YEL)
p.add(rrect(45.5, 54, 9, 10, 4.4), mtnc + 1)
p.dec(circ(52.5, 59.5, 0.6), "#FFE066")
for x in (40.5, 59.5):
    p.add(heart(x, 47, 4.6), YEL)
# candy grass
p.add(rect(0, 62, 100, 38), band=bline(grass, 3, 0, 62, 0, 100, 0.05))
# gumdrop hills
for cx, cy, rx, ry, c in [(8, 70, 15, 13, gum), (90, 69, 15, 12, gum + 3), (21, 75, 9, 7, gum + 1), (70, 72, 11, 8.5, gum + 2)]:
    p.add(ell(cx, cy, rx, ry), c, inside=rect(0, 0, 100, cy + 1))
    p.add(ell(cx, cy + 1, rx, 2), c)
    for dx, dy in [(-0.5, -0.6), (-0.2, -0.3), (0.25, -0.5), (0.45, -0.2), (0, -0.75), (-0.4, -0.1), (0.15, -0.15)]:
        p.dec(circ(cx + dx * rx, cy + dy * ry, 0.7), "#FFFFFF")
# the chocolate river, from the castle down to the corner
river, mid = tube([(42, 64), (36, 68), (38, 73), (30, 79), (18, 86), (6, 93), (-4, 100)], [3, 4.5, 6.5, 8, 10, 12, 14])
p.add(river, band=bline(river_c, 2, 0, 64, 0, 100))
for k in range(2, len(mid) - 2, 3):
    x, y = mid[k]
    p.dec(dict(curve([(x - 2, y - 0.6), (x, y + 0.4), (x + 2, y - 0.6)], 0.5), **{"in": river}), "#E0B394")
# the cookie path, from the castle door to the front
path = [(52.5, 66, 2.6), (55.5, 68.8, 2.8), (58, 72.5, 3.2), (60, 77.5, 3.7), (61, 83.5, 4.3), (60.5, 90.5, 5), (58.5, 98.5, 5.8)]
for x, y, r in path:
    if r < 3.5: p.add(ell(x, y, r * 1.25, r * 0.8), cookie)
    else: p.add(ell(x, y, r * 1.25, r * 0.8), band=bradial(cookie, 2, x, y, r * 0.5, r * 1.2))
    for dx, dy in [(-0.45, -0.2), (0.3, -0.35), (0.1, 0.3), (-0.2, 0.25), (0.55, 0.15)]:
        p.dec(circ(x + dx * r * 1.2, y + dy * r * 0.8, max(0.35, r * 0.11)), "#6E4030")
# lollipop trees
for x, top_y, R, bottom, cols in [(10, 76, 7.5, 88, [RED, white]), (25, 63, 5, 72, [VIOLET, YEL]), (74, 79, 6, 92, [BLUE, white]),
                                  (90, 74, 7.5, 89, [GREEN, ORANGE])]:
    p.add(rrect(x - 1.1, top_y, 2.2, bottom - top_y, 1), white)
    swirl(p, x, top_y, R, cols, n=8, twist=150)
# a candy cane, wrapped sweets and gumdrops in the front grass
cane, _ = tube([(47, 101), (47, 86), (46.5, 81.5), (43.5, 78.5), (39.5, 79), (37.5, 82.5)], [4.4] * 6)
p.add(cane, RED)
for k in range(5):
    p.add(bar(41 + k * 1.2, 102 - k * 5, 53 + k * 1.2, 96 - k * 5, 2.2), white, inside=cane)
for x, y, c in [(30, 93, BLUE), (78, 95, VIOLET), (18, 99, YEL)]:
    p.add(polyp([(x - 7, y - 2.6), (x - 4, y), (x - 7, y + 2.6)]), c)
    p.add(polyp([(x + 7, y - 2.6), (x + 4, y), (x + 7, y + 2.6)]), c)
    p.add(ell(x, y, 4.4, 3), c)
    p.dec(line([x - 1.5, y - 2.6, x + 1.5, y + 2.6], 0.7), "#FFFFFF")
for x, y, c in [(70, 90, gum), (88, 97, gum + 1), (35, 86, gum + 3)]:
    p.add(ell(x, y, 3.4, 3), c, inside=rect(0, 0, 100, y + 0.6))
    p.add(ell(x, y + 0.6, 3.4, 0.9), c)
pics.append(p)
