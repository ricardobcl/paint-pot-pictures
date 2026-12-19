"""Flowers shelf: a smiling sunflower, tulips in a spotty pot, a basket of flowers, watering the flower bed, a flower
stall and a greenhouse."""
import math
from shapes import *
from royal import INK
from bunnies import daisy, butterfly as little_butterfly
from bugs import bee, butterfly, leaf_shape, leaf_veins, teardrop
from children import kid, ties
from families import cat, bust
from funfair import awning

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"


def cloud(p, cx, cy, sc, col):
    """A puffy cloud of four circles around (cx, cy), sc times the usual size."""
    for dx, dy, r in [(-7, 2, 5), (0, -2, 7), (7.5, 1.5, 5.5), (2, 3, 6)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), col)


def rrect(x, y, w, h, r):
    """A rectangle with rounded corners of radius r."""
    pts = []
    for cx, cy, a0 in [(x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)]:
        pts += arc(cx, cy, r, r, a0, a0 + 90, 4)
    return polyp(pts)


def happy_face(p, x, y, s, ink=INK, mouth="#8A3A2A"):
    """Two shiny eyes, rosy cheeks and a wide smile (deco) for a face centred on (x, y), about 14*s wide."""
    for sx in (-1, 1):
        p.dec(ell(x + sx * 4.2 * s, y - 1.6 * s, 1.5 * s, 2.1 * s), ink)
        p.dec(circ(x + sx * 4.2 * s - 0.5 * s, y - 2.4 * s, 0.6 * s), WHITE)
        p.dec(ell(x + sx * 6.8 * s, y + 2.2 * s, 1.9 * s, 1.2 * s), BLUSH)
    p.dec(line(flat(arc(x, y + 1.4 * s, 3.6 * s, 2.8 * s, 15, 165, 10)), 0.75 * s), mouth)


# ---------- Sunny Sunflower ----------
p = Pic("sunflower", "Sunny Sunflower", 1, 20, 240)
sky = p.pal("#CDEBFF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD43B")
gold = p.pal("#FFA63A")
face = p.pal("#E39A55")
green = p.pal("#5CBF5A")
soil = p.pal("#9A6240")
p.add(rect(0, 0, 100, 100), sky)
cloud(p, 13, 14, 1.0, white)
cloud(p, 88, 11, 0.85, white)
# the ground, with the stem going into it
p.add(blob([(-4, 84), (14, 81), (34, 83), (50, 80.5), (66, 83), (86, 80.5), (104, 83), (104, 104), (-4, 104)], 4), soil)
for x, y, rx, ry in [(14, 92, 3, 1.6), (78, 94, 3.4, 1.8), (40, 96, 2.4, 1.3), (92, 88, 2, 1.2)]:
    p.dec(ell(x, y, rx, ry), "#8E5A36")
p.add(bar(50, 86, 50, 46, 6.5), green)
for x0, y0, x1, y1, w, bend in [(49, 73, 19, 62, 15, -0.12), (51, 67, 82, 57, 14, 0.12)]:
    p.add(leaf_shape(x0, y0, x1, y1, w, bend=bend), green)
    leaf_veins(p, x0, y0, x1, y1, w, "#3E9A48", 0.7, bend=bend, n=2)
# the flower: two rings of petals, a ring of seeds and a big smiling face
cx, cy = 50, 34
for k in range(12):
    a = k * 30 + 15
    p.add(ell(*at(cx, cy, 23, a), 9.6, 5, a), gold)
for k in range(12):
    a = k * 30
    p.add(ell(*at(cx, cy, 22.5, a), 10, 5.6, a), yel)
p.add(circ(cx, cy, 17), soil)
for k in range(30):
    p.dec(circ(*at(cx, cy, 15.9, k * 12), 0.5), "#6E4024")
p.add(circ(cx, cy, 11.2), face)
happy_face(p, cx, cy + 0.4, 1.1)
pics.append(p)


# ---------- Tulips in a Pot ----------

def tulip_head(p, x, y, s, col, deg=0):
    """A tulip's cup of three petals, its middle at (x, y), about 14*s wide and 16*s tall, leaning by deg; the petal
    edges are drawn as details."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    cup = blob(T([(-7, -7), (-4, -3.6), (0, -8.6), (4, -3.6), (7, -7), (7.2, 0), (5, 5.6), (0, 7.6), (-5, 5.6), (-7.2, 0)]), 4)
    p.add(cup, col)
    return cup


p = Pic("tulip-pot", "Tulips in a Pot", 2, 18, 240)
wall = p.pal("#FFE3EC")
sky = p.pal("#CDEBFF")
white = p.pal("#FFFFFF")
pot = p.pal("#5FA8F0")
red = p.pal("#F0475A")
yel = p.pal("#FFD43B")
purple = p.pal("#B98CF0")
green = p.pal("#5CBF5A")
p.add(rect(0, 0, 100, 100), wall)
# the window, its sill and the sky through it
p.add(rect(8, 3, 84, 70), white)
for x0, y0 in [(12, 7), (51.5, 7)]:
    p.add(rect(x0, y0, 36.5, 62), sky)
p.add(circ(18.5, 14.5, 4.8), yel)
for k in range(8):
    a, b = at(18.5, 14.5, 6.2, k * 45 + 22), at(18.5, 14.5, 8.4, k * 45 + 22)
    if min(math.hypot(q[0] - 31, q[1] - 24) for q in (a, b)) > 13: p.dec(line([*a, *b], 0.8), "#FFB627")
cloud(p, 82, 63, 0.5, white)
cloud(p, 19.5, 62, 0.5, white)
p.add(rect(2, 70, 96, 7), white)
for x, y in [(6, 86), (22, 92), (78, 90), (94, 84), (50, 96)]:
    p.dec(heart(x, y, 3.6), "#FFC2D6")
# the stems and leaves, then the pot over their feet
for pts in [[(48, 58), (43, 42), (31, 26)], [(50, 58), (50, 40), (51, 17)], [(52, 58), (58, 42), (70, 28)]]:
    p.add(curve(pts, 3), green)
for x0, y0, x1, y1, w, bend in [(46, 58, 25, 40, 8, -0.1), (54, 58, 76, 42, 8, 0.1), (49, 58, 39, 37, 6.5, 0.05),
                                (51, 58, 62, 34, 6, -0.05)]:
    p.add(leaf_shape(x0, y0, x1, y1, w, bend=bend), green)
tulip_head(p, 31, 24, 1.25, red, -24)
tulip_head(p, 51, 15, 1.3, yel, 2)
tulip_head(p, 70, 26, 1.25, purple, 22)
for x, y, s, deg, col in [(31, 24, 1.25, -24, "#C42F45"), (51, 15, 1.3, 2, "#E0A800"), (70, 26, 1.25, 22, "#8E62D0")]:
    for sx in (-1, 1):
        p.dec(line(flat(turn([(x + sx * 4 * s, y - 3.4 * s), (x + sx * 2 * s, y + 3 * s), (x, y + 7 * s)], x, y, deg)), 0.45), col)
pot_shape = polyp([(30, 54), (70, 54), (65, 75), (35, 75)])
p.add(pot_shape, pot)
for x, y, r in [(37.5, 62.5, 3.2), (51, 66, 3.4), (62.5, 61.5, 3), (43, 70.8, 2.4), (58.5, 71, 2.4)]:
    p.add(circ(x, y, r), white, inside=pot_shape)
p.add(rrect(26, 49.5, 48, 9, 2), yel)
pics.append(p)


# ---------- Basket of Flowers ----------

def rose(p, x, y, r, col, ink, deg=0):
    """A round rose seen from above, r across in radius: a scalloped cup in col, its petals curled round in ink (deco)."""
    for k in range(7):
        p.add(circ(*at(x, y, r * 0.5, deg + k * 360 / 7), r * 0.52), col)
    p.add(circ(x, y, r * 0.62), col)
    lw = max(0.32, r * 0.065)
    pts = [(x + r * (0.1 + 0.3 * t / 16) * math.cos(math.radians(deg + t * 34)),
            y + r * (0.1 + 0.3 * t / 16) * math.sin(math.radians(deg + t * 34))) for t in range(17)]
    p.dec(line(flat(pts), lw), ink)
    for k in range(3):
        a0 = deg + 60 + k * 120
        p.dec(line(flat(arc(x, y, r * 0.74, r * 0.74, a0, a0 + 70, 6)), lw), ink)


def bell(x, y, s, deg=0):
    """A bluebell hanging from its top at (x, y), about 4.8*s wide and 5*s tall, with a frilled mouth; deg swings it."""
    pts = [(0, 0), (1.4, 0.4), (2, 2.4), (2.4, 4.4), (1.6, 4.9), (1, 4.4), (0, 5.1), (-1, 4.4), (-1.6, 4.9), (-2.4, 4.4), (-2, 2.4),
           (-1.4, 0.4)]
    return blob(turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg), 3)


def bluebells(p, pts, bells, blue, stem, w=2.0, deco=None):
    """A bluebell stem w wide along pts in paint stem, with bells (t along the stem, size, swing) hanging off it on
    little stalks; deco is the stalks' color."""
    sm = smooth(pts, False, 8)
    p.add(line(flat(sm), w), stem)
    for t, s, deg in bells:
        x, y = sm[min(len(sm) - 1, int(t * (len(sm) - 1)))]
        p.dec(line([x, y, x, y + 0.8 * s], 0.5), deco or p.colors[stem - 1])
        p.add(bell(x, y + 0.6 * s, s, deg), blue)


def basket_body(p, x0, x1, top, bottom, sag, c, rows=4):
    """A woven basket's front from x0 to x1, its rim sagging by sag in the middle at top, its bottom at bottom: bands
    of wicker and weave, with stakes (deco) running down through them and a twisted rim. c maps wicker, weave and the
    stake and twist colors (stake, twist)."""
    cx, w = (x0 + x1) / 2, x1 - x0
    rim = [(x0 - 2, top), (cx - w * 0.25, top + sag * 0.75), (cx, top + sag), (cx + w * 0.25, top + sag * 0.75), (x1 + 2, top)]
    h = bottom - top
    body = blob([(x0, top), (cx, top + sag), (x1, top), (x1 - w * 0.03, top + h * 0.4), (x1 - w * 0.1, top + h * 0.75),
                 (x1 - w * 0.22, bottom - h * 0.05), (cx, bottom), (x0 + w * 0.22, bottom - h * 0.05), (x0 + w * 0.1, top + h * 0.75),
                 (x0 + w * 0.03, top + h * 0.4)], 5)
    p.add(body, c["wicker"])
    band = (h - sag) / (2 * rows)
    for k in range(rows):
        y = top + sag + band * (2 * k + 1.3)
        p.add(rect(x0 - 2, y, w + 4, band), c["weave"], inside=body)
    for k in range(rows + 1):
        y = top + sag + band * (2 * k - 0.7)
        for j in range(1, int(w / 3.2)):
            x = x0 + j * 3.2
            if (j + k) % 2: p.dec(dict(line([x, y + band * 0.25, x, y + band * 0.75], 0.45), **{"in": body}), c["stake"])
    rim_shape, rim_pts = tube(rim, [5.2] * 5)
    p.add(rim_shape, c["weave"])
    for k in range(1, len(rim_pts) - 1):
        x, y = rim_pts[k]
        p.dec(dict(line([x - 1.2, y - 2.2, x + 1.2, y + 2.2], 0.45), **{"in": rim_shape}), c["twist"])
    return body


p = Pic("flower-basket", "Basket of Flowers", 3, 10.5, 480)
bg = p.pal("#E2F2FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD43B")
pink = p.pal("#FF9EC0")
red = p.pal("#F0475A")
blue = p.pal("#7C86F0")
green = p.pal("#5CBF5A")
wicker = p.pal("#F2C77E")
weave = p.pal("#C08745")
cloth = p.pal("#C9B3F0")
p.add(rect(0, 0, 100, 100), bg)
for x, y in [(8, 10), (8, 22), (6, 52), (94, 50), (92, 22), (10, 74), (91, 72)]:
    p.dec(heart(x, y, 3.2), "#C8E4FA")
# the table and its cloth
p.add(rect(0, 84, 100, 16), cloth)
for c in range(10):
    p.add(circ(5 + c * 10, 84, 5), cloth)
for x, y in [(30, 96), (40, 92), (60, 92), (70, 96), (50, 97), (95, 96), (4, 97), (25, 88), (75, 88)]:
    p.dec(circ(x, y, 1), WHITE)
# the handle, behind the flowers
hpts = arc(50, 60, 29, 47, 180, 360, 16)
p.add(tube(hpts, [5, 5])[0], weave)
for k in range(1, 24):
    a = math.radians(180 + k * 7.5)
    x, y = 50 + 29 * math.cos(a), 60 + 47 * math.sin(a)
    if y < 27 and abs(x - 50) > 14:
        p.dec(line([x - 1, y - 1.8, x + 1, y + 1.8], 0.5), "#8E5A26")
# a bed of leaves under the flowers, leaves round the bunch, and the bluebells growing out of it
p.add(blob([(17, 60), (19, 46), (27, 36), (38, 30), (50, 28), (62, 30), (73, 36), (81, 46), (83, 60)], 4), green)
for a, L, w in [(-170, 17, 7), (-140, 15, 7), (-112, 13, 6), (-68, 13, 6), (-40, 15, 7), (-10, 17, 7)]:
    x0, y0 = at(50, 50, 18, a)
    x1, y1 = at(50, 50, 18 + L, a)
    p.add(leaf_shape(x0, y0, x1, y1, w, bend=0.1 if a < -90 else -0.1), green)
bluebells(p, [(36, 44), (27, 34), (18, 29), (10, 30)], [(0.45, 1.5, 12), (0.68, 1.4, 22), (0.86, 1.3, 32), (1, 1.25, 42)], blue, green,
          deco="#3E9A48")
bluebells(p, [(64, 44), (73, 34), (82, 29), (90, 30)], [(0.45, 1.5, -12), (0.68, 1.4, -22), (0.86, 1.3, -32), (1, 1.25, -42)], blue,
          green, deco="#3E9A48")
# the flowers, back to front
for x, y, r in [(38, 34, 5.8), (62, 34, 5.8)]:
    daisy(p, x, y, r, white, yel)
for x, y, r, col, ink in [(27, 45, 6.4, red, "#B52F44"), (50, 40, 7, pink, "#E0679A"), (73, 45, 6.4, red, "#B52F44")]:
    rose(p, x, y, r, col, ink, x * 7)
for x, y, r in [(39.5, 45.5, 5.6), (60.5, 45.5, 5.6), (19, 55, 5), (81, 55, 5)]:
    daisy(p, x, y, r, white, yel)
for x, y, r, col, ink in [(30, 55, 6, pink, "#E0679A"), (50, 52, 6.6, red, "#B52F44"), (70, 55, 6, pink, "#E0679A")]:
    rose(p, x, y, r, col, ink, x * 5)
# the basket
basket_body(p, 18, 82, 58, 91, 3, dict(wicker=wicker, weave=weave, stake="#D9A055", twist="#8E5A26"))
# the bow on the handle
for sx in (-1, 1):
    p.add(polyp([(50 + sx * 1, 14), (50 + sx * 6.5, 24.5), (50 + sx * 3.5, 23.4), (50 + sx * 2.2, 26.4)]), pink)
    p.add(ell(50 + sx * 6.2, 11.6, 6.2, 3.8, sx * 18), pink)
    p.dec(line(flat(arc(50 + sx * 6, 11.8, 3.2, 1.8, 150 if sx < 0 else -30, 210 if sx < 0 else 30, 5)), 0.5), "#E0679A")
p.add(circ(50, 13.4, 2.8), red)
# a daisy and a rose fallen on the table, and a butterfly
p.add(leaf_shape(6, 96, 18, 90, 4.4, bend=-0.1), green)
daisy(p, 15, 93, 4.6, white, yel)
p.add(leaf_shape(78, 94, 94, 91, 4.4, bend=0.1), green)
rose(p, 82, 93, 4.8, red, "#B52F44", 40)
little_butterfly(p, 86, 12, 1.6, yel, pink, 15)
pics.append(p)


# ---------- Watering the Flowers ----------

def watering_can(p, x, y, s, deg, c):
    """A watering can, its body's middle at (x, y), about 60*s long from its back handle to its sprinkler, tipped
    forward by deg. c maps can, trim (handles, spout and rim), rose (the sprinkler), flower and mid (the flower painted
    on its side). Returns the middle of the sprinkler's face and the way it points, in degrees."""
    T = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    p.add(tube(T([(-12, -6), (-20, -4), (-21, 4), (-13, 7)]), [3.4 * s] * 4)[0], c["trim"])
    p.add(tube(T([(-9, -11), (-7, -18.5), (0, -21), (7, -18.5), (9, -11)]), [3.4 * s] * 5)[0], c["trim"])
    p.add(tube(T([(10, 7), (19, -1), (27, -10)]), [6 * s, 4.4 * s, 3.4 * s])[0], c["trim"])
    p.add(polyp(T([(25.6, -11.4), (28.4, -8.6), (33.6, -11.2), (29.2, -16)])), c["trim"])
    face = ell(*T([(32, -14)])[0], 2.2 * s, 5.4 * s, deg + 45)
    p.add(face, c["rose"])
    for a, b in [(0, -2.6), (0, 0), (0, 2.6), (-0.9, -1.3), (-0.9, 1.3)]:
        q = turn([(32 + a, -14 + b)], 32, -14, 45)[0]
        p.dec(circ(*T([q])[0], 0.38 * s), "#5A6A82")
    body = blob(T([(-11, -11), (0, -12), (11, -11), (13, 0), (12.6, 11), (0, 12.4), (-12.6, 11), (-13, 0)]), 5)
    p.add(body, c["can"])
    top = blob(T([(-12, -14), (12, -14), (12.6, -9), (-12.6, -9)]), 3)
    p.add(polyp(T([(-14, -13.5), (14, -13.5), (14, -9.6), (-14, -9.6)])), c["trim"], inside=top)
    for k in range(5):
        p.add(circ(*T([at(0, 1.4, 4, -90 + k * 72)])[0], 2.9 * s), c["flower"])
    p.add(circ(*T([(0, 1.4)])[0], 2.4 * s), c["mid"])
    p.dec(dict(line(flat(T(arc(0, 0, 9.4, 9.4, 200, 245, 6))), 1 * s), **{"in": body}), WHITE)
    return T([(33.5, -15.5)])[0], deg - 45


def poppy(p, x, y, r, col, mid, deg=0):
    """A poppy facing us: four round petals r across in radius and a dark middle with stamens (deco)."""
    for k in range(4):
        p.add(circ(*at(x, y, r * 0.5, deg + 45 + k * 90), r * 0.62), col)
    p.add(circ(x, y, r * 0.36), mid)
    for k in range(8):
        p.dec(circ(*at(x, y, r * 0.48, deg + k * 45), max(0.3, r * 0.07)), "#3B3240")


def cosmos(p, x, y, r, col, mid, n=8, deg=0):
    """A cosmos facing us: n notched petals r across in radius round a yellow middle."""
    for k in range(n):
        a = deg + k * 360 / n
        p.add(blob([at(x, y, r * 0.25, a - 22), at(x, y, r * 0.86, a - 17), at(x, y, r, a - 9), at(x, y, r * 0.9, a),
                    at(x, y, r, a + 9), at(x, y, r * 0.86, a + 17), at(x, y, r * 0.25, a + 22)], 3), col)
    p.add(circ(x, y, r * 0.3), mid)


def hollyhock(p, x, y0, y1, r, col, mid, stemc, buds=None):
    """A hollyhock: a stem from y0 up to y1 with round frilled flowers r across in radius climbing it, smaller as they
    go up, and a bud at the top."""
    p.add(bar(x, y0, x, y1 - r, 1.8), stemc)
    n = max(3, round((y0 - y1) / (r * 1.7)) + 1)
    for k in range(n):
        t = k / (n - 1)
        fy = y0 - (y0 - y1) * t - r * 0.2
        fr = r * (1 - 0.35 * t)
        fx = x + (1.2 if k % 2 else -1.2) * (1 - t)
        for j in range(6):
            p.add(circ(*at(fx, fy, fr * 0.5, j * 60 + k * 20), fr * 0.55), col)
        p.add(circ(fx, fy, fr * 0.36), mid)
    p.add(ell(x, y1 - r * 0.5, r * 0.4, r * 0.6), buds or col)


def stem(p, x0, y0, x1, y1, w, col, leaves=(), lw=6):
    """A flower's stem from (x0, y0) up to (x1, y1), with leaves at (t, side, length) along it."""
    p.add(bar(x0, y0, x1, y1, w), col)
    for t, sd, L in leaves:
        bx, by = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        p.add(leaf_shape(bx, by, bx + sd * L * 0.8, by - L * 0.6, lw, bend=-0.12 * sd), col)


p = Pic("watering-can", "Watering the Flowers", 4, 9, 480)
sky = p.pal("#CDEBFF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD43B")
can = p.pal("#4FC1B5")
trim = p.pal("#2E8F9E")
rosec = p.pal("#B8C2D0")
drop = p.pal("#8FD8F7")
grass = p.pal("#A8E07E")
leaf = p.pal("#4FA85A")
soil = p.pal("#9A6240")
wood = p.pal("#D9A066")
red = p.pal("#F0475A")
pink = p.pal("#FF8FB8")
purple = p.pal("#B48CF0")
orange = p.pal("#FF9A3C")
blue = p.pal("#6F8CF0")
dark = p.pal("#3B3240")
p.add(rect(0, 0, 100, 100), sky)
cloud(p, 62, 9, 0.85, white)
cloud(p, 92, 8, 0.7, white)
# the fence and the lawn
p.add(rect(0, 60, 100, 40), grass)
for k in range(11):
    x = 1 + k * 9.6
    p.add(polyp([(x, 64), (x, 41), (x + 3.1, 37.5), (x + 6.2, 41), (x + 6.2, 64)]), white)
for y in (45, 56):
    p.add(rect(0, y, 100, 3.2), white)
# the flower bed: leaves, soil, and a plank edge in front
p.add(blob([(-4, 72), (6, 64), (16, 67), (26, 62), (38, 66), (50, 62), (62, 66), (74, 61), (86, 65), (96, 62), (104, 66), (104, 82),
            (-4, 82)], 4), leaf)
p.add(blob([(-2, 80), (20, 77.5), (50, 78.5), (80, 77.5), (102, 80), (102, 90), (-2, 90)], 4), soil)
for x, y in [(15, 85), (33.5, 84), (51.5, 85.5), (68.5, 84.5), (85.5, 85)]:
    p.dec(ell(x, y, 1.2, 0.7), "#7A4A2A")
for k in range(4):
    p.add(rect(1 + k * 24.5, 88, 24, 7.5), wood)
    p.dec(line([3 + k * 24.5, 91.6, 23 + k * 24.5, 91.6], 0.4), "#B97B43")
    for xx in (3.2, 22.8):
        p.dec(circ(1 + k * 24.5 + xx, 90, 0.55), "#8E5A26")
# the back row: hollyhocks, a sunflower, cosmos
for x, y1, r, col in [(22, 47, 4.6, pink), (58, 49, 4.4, purple)]:
    hollyhock(p, x, 66, y1, r, col, yel, leaf)
stem(p, 88, 70, 87, 51, 2.4, leaf, [(0.3, -1, 9)], lw=7)
for k in range(12):
    a = k * 30
    p.add(ell(*at(87, 47, 7.6, a), 4.2, 2.3, a), yel)
p.add(circ(87, 47, 4.8), soil)
for k in range(9):
    p.dec(circ(*at(87, 47, 2.8, k * 40), 0.45), "#6E4024")
stem(p, 41, 70, 40, 60, 2.4, leaf)
cosmos(p, 40, 58, 6.6, red, yel)
stem(p, 73, 70, 72, 60, 2.4, leaf)
cosmos(p, 72, 58, 6.4, blue, yel, deg=20)
stem(p, 7, 70, 7, 59, 2.4, leaf)
cosmos(p, 7, 57.5, 6, orange, yel, deg=10)
# the front row: tulips, poppies and daisies
for x, y, col, d in [(14, 68, red, -8), (52, 69, orange, 6), (82, 68, pink, -4)]:
    stem(p, x, 76, x + d * 0.3, y, 1.8, leaf)
    tulip_head(p, x + d * 0.3, y, 0.8, col, d)
for x, y, r, col in [(31, 71, 5.6, red), (66, 72, 5.2, pink)]:
    poppy(p, x, y, r, col, dark, x * 3)
for x, y, r in [(6, 81, 4.2), (24, 81.5, 4.4), (43, 80, 4.4), (60, 81.5, 4.2), (77, 80.5, 4.4), (94, 81, 4.2)]:
    daisy(p, x, y, r, white, yel)
# the watering can, and its shower of drops
(fx, fy), aim = watering_can(p, 26, 26, 0.8, 38, dict(can=can, trim=trim, rose=rosec, flower=pink, mid=yel))
for ang, n in [(-30, 4), (-10, 5), (10, 5), (30, 4)]:
    for k in range(n):
        t = 4 + k * 5.2
        dx, dy = at(0, 0, t, aim + ang)
        p.add(teardrop(fx + dx, fy + dy + 0.03 * t * t, 1.35), drop)
# a bee and a butterfly visiting
bee(p, 80, 27, 1.3, yel, dark, white, d=1)
butterfly(p, 11, 41, 1.05, purple, pink, dark, spot=white, deg=-15)
pics.append(p)


# ---------- Flower Stall ----------

def sleeping_cat(p, x, y, s, fur, belly, ear, d=1, stripes=None):
    """A cat curled up asleep on the ground at y, its middle at x, about 26*s long, its head resting to the right
    (d=1) or left (d=-1) and its tail wrapped round its front."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    body = blob(P([(-12, 0), (-13, -5), (-8, -10), (0, -11), (7, -9), (10, -4), (10, 0)]), 5)
    p.add(body, fur)
    if stripes:
        for a in (-7, -3, 1):
            p.dec(dict(curve(P([(a - 1.5, -10.5), (a, -7), (a + 0.5, -4)]), 0.8 * s), **{"in": body}), stripes)
    for sx in (-1, 1):
        q = [(8.6 + sx * 3.2, -12.6), (8.6 + sx * 3.8, -18.6), (8.6 + sx * 0.4, -15.6)]
        p.add(polyp(P(q)), fur)
        p.add(polyp(P([(8.6 + sx * 3, -13.6), (8.6 + sx * 3.4, -17), (8.6 + sx * 1.4, -15.4)])), ear)
    p.add(ell(X(8.6), Y(-9.4), 6.2 * s, 5.4 * s), fur)
    p.add(ell(X(9.6), Y(-7.2), 3.4 * s, 2.4 * s), belly)
    p.add(tube(P([(-12, -2), (-9, 1.4), (0, 2), (8, 1.4), (13, -0.6)]), [3.2 * s, 3.4 * s, 3.4 * s, 3, 2.6 * s])[0], fur)
    p.add(ell(X(14), Y(-1), 2.2 * s, 1.8 * s), belly)
    for sx in (-1, 1):
        ex = 8.6 + sx * 2.6
        p.dec(line(flat(P(arc(ex, -10.4, 1.3, 0.9, 20, 160, 6))), 0.45 * s), INK)
    p.dec(polyp(P([(9, -7.9), (10.2, -7.9), (9.6, -7.2)])), "#E8707A")
    p.dec(ell(X(5.6), Y(-7.6), 1.1 * s, 0.7 * s), BLUSH)
    p.dec(ell(X(12), Y(-7.6), 1.1 * s, 0.7 * s), BLUSH)
    for k in (-1, 1):
        p.dec(line(flat(P([(12, -7.4 + k * 0.4), (15.6, -8 + k * 1.2)])), 0.25 * s), "#7A5A3A")


def bicycle(p, x, y, s, c, d=1):
    """A step-through bicycle parked with its wheels' hubs at height y, the middle of its frame at x, facing right
    (d=1) or left (d=-1), about 40*s long; a basket hangs off its handlebars. c maps frame, tire, seat and basket, plus
    basket2 for the basket's weave. Returns the middle of the basket's top, for its flowers."""
    X = lambda a: x - d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    r = 8.5 * s
    # the tubes leaving each hub, so that no spoke is drawn over them
    tubes = {11: [(-1, 1), (2, -10)], -11: [(-8, -14)]}
    for a in (-11, 11):
        p.add({"ring": [round(X(a), 2), round(y, 2), round(r, 2), round(2.4 * s, 2)]}, c["tire"])
        dirs = [math.degrees(math.atan2(Y(b) - y, X(e) - X(a))) for e, b in tubes[a]]
        for k in range(8):
            ang = k * 45
            if all(abs((ang - dd + 180) % 360 - 180) > 16 for dd in dirs):
                p.dec(line([*at(X(a), y, 1.6 * s, ang), *at(X(a), y, r - 1.2 * s, ang)], 0.25 * s), "#8E9AAD")
        p.add(circ(X(a), y, 1.3 * s), c["frame"])
    w = 1.8 * s
    for pts in [[(11, 0), (-1, 1)], [(11, 0), (2, -10)], [(-1, 1), (2, -10)], [(-11, 0), (-8, -14)]]:
        p.add(bar(*P(pts)[0], *P(pts)[1], w), c["frame"])
    p.add(tube(P([(-1, 1), (-4, -2), (-6.4, -8), (-8, -12)]), [w * 1.2] * 4)[0], c["frame"])
    p.add(bar(*P([(2, -10)])[0], *P([(2.6, -13)])[0], w), c["frame"])
    p.add(blob(P([(-1.6, -14.6), (6.4, -15.2), (7, -12.2), (1.4, -11.6)]), 3), c["seat"])
    p.add(tube(P([(-8, -14), (-7, -17), (-4, -18)]), [w] * 3)[0], c["frame"])
    p.add(ell(X(-3.4), Y(-18), 1.8 * s, 1.2 * s), c["seat"])
    p.add(circ(*P([(-1, 1)])[0], 2 * s), c["frame"])
    p.dec(line(flat(P([(-1, 1), (-3, 4.4)])), 0.5 * s), "#3B3240")
    # the basket on the front
    bx, top = -14, -16
    bpts = [(bx - 7, top), (bx + 7, top), (bx + 6, top + 9), (bx - 6, top + 9)]
    bk = polyp(P(bpts))
    p.add(bk, c["basket"])
    p.add(polyp(P([(bx - 8, top + 3.8), (bx + 8, top + 3.8), (bx + 8, top + 6.4), (bx - 8, top + 6.4)])), c["basket2"], inside=bk)
    for k in range(-2, 3):
        p.dec(dict(line(flat(P([(bx + k * 2.6, top + 2.4), (bx + k * 2.3, top + 9)])), 0.35 * s), **{"in": bk}), "#C08745")
    p.add(polyp(P([(bx - 7.8, top - 1.4), (bx + 7.8, top - 1.4), (bx + 7.6, top + 1), (bx - 7.6, top + 1)])), c["basket2"])
    return X(bx), Y(top - 1.4)


def bucket(p, x, ybot, w, h, col, rim, handle="#6E7A8E"):
    """A metal flower bucket standing on ybot, w wide at its top and h tall, with a rim and a handle (deco)."""
    body = polyp([(x - w / 2, ybot - h), (x + w / 2, ybot - h), (x + w * 0.38, ybot), (x - w * 0.38, ybot)])
    p.add(body, col)
    p.add(rrect(x - w / 2 - 0.8, ybot - h - 0.6, w + 1.6, 2.8, 1), rim)
    p.add(rrect(x - w * 0.42, ybot - h * 0.32, w * 0.84, 2.2, 0.8), rim, inside=body)
    for sx in (-1, 1):
        p.dec(circ(x + sx * (w / 2 - 0.6), ybot - h + 3, 0.6), handle)
    return body


def cone(p, x, y, L, deg, paper, heads, ribbon=None):
    """A bouquet wrapped in a paper cone: its tip at (x, y), L long, its open end up and turned by deg; heads(cx, cy)
    draws the flowers in its mouth first, and ribbon is the color of a bow (deco) round its middle."""
    T = lambda pts: turn([(x + a, y + b) for a, b in pts], x, y, deg)
    heads(*T([(0, -L)])[0])
    mouth = [(L * 0.44, -L * 0.98), (L * 0.22, -L * 0.86), (0, -L * 0.94), (-L * 0.22, -L * 0.86), (-L * 0.44, -L * 0.98)]
    p.add(polyp(T([(0, 0)] + mouth)), paper)
    if ribbon:
        for sx in (-1, 1):
            p.dec(ell(*T([(sx * L * 0.1, -L * 0.6)])[0], L * 0.1, L * 0.055, deg + sx * 25), ribbon)
            p.dec(line(flat(T([(0, -L * 0.6), (sx * L * 0.08, -L * 0.48)])), 0.5), ribbon)
        p.dec(circ(*T([(0, -L * 0.6)])[0], L * 0.04), ribbon)


p = Pic("flower-stall", "Flower Stall", 5, 8, 600)
sky = p.pal("#CDEBFF")
white = p.pal("#FFFFFF")
hedge = p.pal("#8FD47A")
pave = p.pal("#E8DCC8")
red = p.pal("#F0505D")
wood = p.pal("#E0A86C", "#B97B43")
panel = p.pal("#CFF2E2")
terra = p.pal("#E07A52")
leaf = p.pal("#4FA85A")
yel = p.pal("#FFD43B")
orange = p.pal("#FF9A3C")
pink = p.pal("#FF8FB8")
purple = p.pal("#B48CF0")
violet = p.pal("#7E62D6")
blue = p.pal("#6F9CF0")
zinc = p.pal("#C3CBD8", "#929DB0")
kraft = p.pal("#DDB98E")
paper = p.pal("#FFC9DC")
lilac = p.pal("#E2D4FF")
frame = p.pal("#3FB8C8")
tire = p.pal("#3B3240")
wicker = p.pal("#F2C77E", "#C08745")
ginger = p.pal("#FFA552")
cream = p.pal("#FFF1DC")
skin = p.pal("#8D5A3B")
hair = p.pal("#2A1F1A")
apron = p.pal("#3FA98F")
seeds = p.pal("#9A6240")
p.add(rect(0, 0, 100, 100), sky)
cloud(p, 12, 9, 0.8, white)
# the hedge behind the bicycle, and the pavement
p.add(blob([(-4, 58), (4, 50), (12, 53), (20, 48), (28, 52), (36, 50), (36, 92), (-4, 92)], 4), hedge)
for x, y in [(4, 58), (14, 62), (25, 57), (6, 70), (20, 52)]:
    for k in range(5):
        p.dec(circ(*at(x, y, 1.1, k * 72 - 90), 0.85), "#FFFFFF")
    p.dec(circ(x, y, 0.6), "#FFD43B")
p.add(rect(0, 88, 100, 12), pave)
for r, (y0, y1) in enumerate([(90, 93), (93, 96.5), (96.5, 100)]):
    if r: p.dec(line([0, y0, 100, y0], 0.35), "#CBBCA4")
    for k in range(13):
        x = k * 8 + (4 if r % 2 else 0)
        p.dec(line([x, y0, x, y1], 0.35), "#CBBCA4")
# the stall: back panel, posts, awning
p.add(rect(35, 18, 60, 44), panel)
for x in (33, 95):
    p.add(rect(x, 14, 2.4, 76), wood + 1)
awning(p, 30, 100, 3, 15, [red, white], 7)
p.add(rect(29, 1.4, 72, 2.6), wood + 1)
# a hanging basket on a bracket by the post
p.add(bar(35, 23, 22, 23, 1.6), wood + 1)
for sx in (-1, 1):
    p.dec(line([23.6, 23.8, 23.6 + sx * 3.6, 28.2], 0.35), "#6E5A44")
p.add(blob([(15, 31.6), (23.6, 29.4), (32.2, 31.6), (30, 34), (17.2, 34)], 3), leaf)
for a, b, col in [(-5.2, 31, pink), (0, 29.4, purple), (5.2, 31, pink)]:
    for k in range(5):
        p.add(circ(*at(23.6 + a, b, 1.35, k * 72 - 90), 1.3), col)
    p.add(circ(23.6 + a, b, 0.95), yel)
for pts in [[(17.6, 34), (15.6, 38), (16.6, 41.4)], [(29.6, 34), (31.6, 38), (30.6, 41.4)]]:
    p.add(tube(pts, [2.2, 1.9, 1.7])[0], leaf)
    p.add(circ(pts[-1][0], pts[-1][1] + 1, 1.5), pink if pts[0][0] < 23 else purple)
hb = blob([(17.4, 32), (29.8, 32), (28.4, 37.6), (23.6, 39.4), (18.8, 37.6)], 3)
p.add(hb, wicker)
p.dec(dict(line([17, 34.8, 30, 34.8], 0.45), **{"in": hb}), "#C08745")
# the shelf of potted plants
p.add(rect(35, 37, 60, 2.4), wood)
for x, kind in [(41, "geranium"), (52, "cactus"), (77, "violet"), (88, "daisy")]:
    p.add(polyp([(x - 3.6, 30.5), (x + 3.6, 30.5), (x + 2.8, 37), (x - 2.8, 37)]), terra)
    p.add(rect(x - 4.2, 30, 8.4, 2), terra)
    if kind == "geranium":
        p.add(circ(x, 27, 3.4), leaf)
        for a, b in [(-2.2, -2.4), (1.6, -3), (0, -0.4), (2.8, -0.2), (-2.8, 0.2)]:
            p.add(circ(x + a, 26 + b, 1.7), red)
    elif kind == "cactus":
        p.add(rrect(x - 2, 21.5, 4, 9, 2), leaf)
        for sx in (-1, 1):
            p.add(tube([(x + sx * 1.5, 27), (x + sx * 3.6, 26.4), (x + sx * 3.8, 24)], [1.8, 1.8, 1.8])[0], leaf)
        p.add(circ(x, 21.6, 1.4), pink)
        for a, b in [(-0.8, 25), (0.8, 27.5), (-0.6, 29)]:
            p.dec(line([x + a - 0.3, b, x + a + 0.3, b], 0.25), "#FFFFFF")
    elif kind == "violet":
        p.add(ell(x, 28.6, 4.8, 2.4), leaf)
        for a, b in [(-2.2, 25.4), (2.2, 25.4)]:
            for j in range(5):
                p.add(circ(*at(x + a, b, 1.15, j * 72 - 90), 1.05), violet)
            p.dec(circ(x + a, b, 0.5), "#FFD43B")
    else:
        p.add(ell(x, 28, 4.6, 2.8), leaf)
        daisy(p, x, 25.6, 3, white, yel)
# the seller behind the counter
bust(p, 62, 47, 5.2, skin, hair, "bun", pink, w=1.75, bottom=3.2, blush="#B0606A")
p.add(blob([(57.9, 53.8), (66.1, 53.8), (66.9, 62), (57.1, 62)], 2), apron)
for sx in (-1, 1):
    p.dec(line([62 + sx * 4, 54, 62 + sx * 2.6, 52.4], 0.4), "#2F8A72")
p.dec(heart(62, 57.6, 2.4), "#FFFFFF")
# a crate of wrapped bouquets on the counter

def rose_heads(cx, cy):
    p.add(ell(cx, cy - 0.6, 5, 2.4), leaf)
    for a, b, col in [(-2.8, -0.6, red), (2.8, -0.6, red), (0, -2.6, pink)]:
        rose(p, cx + a, cy + b, 2.5, col, "#B52F44" if col == red else "#E0679A", a * 30)

def tulip_heads(cx, cy):
    p.add(ell(cx, cy - 0.6, 5, 2.4), leaf)
    for a, b, col in [(-3.2, -0.6, orange), (3.2, -0.6, yel), (0, -3.2, red)]:
        tulip_head(p, cx + a, cy + b - 1.6, 0.4, col, a * 4)

def daisy_heads(cx, cy):
    p.add(ell(cx, cy - 0.6, 5, 2.4), leaf)
    for a, b in [(-3.2, -0.2), (3.2, -0.2), (0, -3.6)]:
        daisy(p, cx + a, cy + b, 2.6, white, yel)

for x, deg, pap, heads, rib in [(84, -16, lilac, daisy_heads, None), (89, 16, paper, tulip_heads, None),
                                (86.5, 0, kraft, rose_heads, "#E0434F")]:
    cone(p, x, 61, 16, deg, pap, heads, rib)
p.add(rect(77, 54, 20, 7), wood + 1)
p.add(rect(78, 56.2, 18, 2.2), wood)
# the counter, and the cat asleep on it
p.add(rect(33, 60, 64, 3), wood)
p.add(rect(35, 63, 60, 27), wood + 1)
sleeping_cat(p, 46, 60, 0.72, ginger, cream, pink, d=1, stripes="#E5843A")
# buckets of flowers in front

def bunch(cx, cy, w, h):
    """Leaves behind a bucket's flowers, poking out round them."""
    w, h = w + 4, h + 3
    p.add(blob([(cx - w / 2, cy + h / 2), (cx - w / 2 - 1, cy - h * 0.1), (cx - w * 0.3, cy - h / 2), (cx, cy - h * 0.62),
                (cx + w * 0.3, cy - h / 2), (cx + w / 2 + 1, cy - h * 0.1), (cx + w / 2, cy + h / 2)], 4), leaf)

bunch(41, 73, 12, 10)
for a, b, col, dg in [(-3.6, -3, red, -14), (3.6, -3, yel, 14), (0, -5.6, pink, 0), (-1.6, 1.6, orange, -6), (3.2, 2, red, 8)]:
    tulip_head(p, 41 + a, 73 + b, 0.56, col, dg)
bucket(p, 41, 90, 12, 13, zinc, zinc + 1)
bunch(53.5, 70, 13, 12)
for a, b, r in [(-3.6, -3.4, 4.6), (3.8, -1.2, 4.4), (-0.4, 3.6, 4)]:
    for k in range(10):
        p.add(ell(*at(53.5 + a, 70 + b, r * 0.72, k * 36), r * 0.42, r * 0.24, k * 36), yel)
for a, b, r in [(-3.6, -3.4, 4.6), (3.8, -1.2, 4.4), (-0.4, 3.6, 4)]:
    p.add(circ(53.5 + a, 70 + b, r * 0.42), seeds)
bucket(p, 53.5, 90, 12, 14, blue, zinc + 1)
bunch(66, 73, 12, 10)
for a, b, r, col in [(-3.4, -3, 3, pink), (3, -3.6, 3, pink), (0, 0.4, 3.2, purple), (-3.8, 2.6, 2.6, pink), (3.8, 2.4, 2.6, purple)]:
    rose(p, 66 + a, 73 + b, r, col, "#E0679A" if col == pink else "#8E62D0", a * 40)
bucket(p, 66, 90, 12, 12, zinc, zinc + 1)
bunch(78.5, 72, 12, 10)
for a, b, r, col, tint in [(-3, -2.4, 4, blue, "#C9D8FF"), (3.2, -1.8, 3.8, violet, "#CDBEF5"), (0, 2.6, 3.4, purple, "#E6D9FF")]:
    p.add(circ(78.5 + a, 72 + b, r), col)
    for k in range(6):
        fx, fy = at(78.5 + a, 72 + b, r * 0.66, k * 60 + a * 20)
        for j in range(4):
            p.dec(circ(*at(fx, fy, 0.42, j * 90 + 45), 0.3), tint)
bucket(p, 78.5, 90, 12, 13, red, zinc + 1)
bunch(91, 73, 11, 10)
for a, b, r in [(-2.8, -2.8, 3.4), (2.8, -2, 3.4), (0, 2.4, 3.2)]:
    daisy(p, 91 + a, 73 + b, r, white, yel)
bucket(p, 91, 90, 11, 13, zinc, zinc + 1)
# the bicycle, with its basket of flowers
bx, by = bicycle(p, 14.5, 82, 0.72, dict(frame=frame, tire=tire, seat=wood + 1, basket=wicker, basket2=wicker + 1), d=1)
p.add(ell(bx, by - 1, 6.6, 3.4), leaf)
for a, b, kind in [(-3.6, -2, "s"), (3.6, -2, "r"), (0, -3.4, "d")]:
    if kind == "s":
        for k in range(8):
            p.add(ell(*at(bx + a, by + b, 2, k * 45), 1.3, 0.8, k * 45), orange)
        p.add(circ(bx + a, by + b, 1.3), seeds)
    elif kind == "d":
        daisy(p, bx + a, by + b, 2.8, white, yel)
    else:
        rose(p, bx + a, by + b, 2.8, pink, "#E0679A")
pics.append(p)


# ---------- The Greenhouse ----------

def pot_plant(p, x, ybot, s, kind, c):
    """A flowerpot standing on ybot, about 8*s wide, with a plant in it: "tulips", "geranium", "daisies", "cactus",
    "pansies" or "fern". c maps pot, leaf and the flowers' paints (f1, f2, mid)."""
    P = lambda pts: [(x + a * s, ybot + b * s) for a, b in pts]
    top = ybot - 7 * s
    if kind == "tulips":
        for a, col, dg in [(-2.4, c["f1"], -12), (2.4, c["f2"], 12), (0, c["f1"], 0)]:
            p.add(bar(x + a * 0.3 * s, top, x + a * s, top - (8 if a else 10.5) * s, 1.3 * s), c["leaf"])
            tulip_head(p, x + a * s, top - (9.4 if a else 12) * s, 0.36 * s, col, dg)
        for sd in (-1, 1):
            p.add(leaf_shape(x, top + 0.6, x + sd * 4.4 * s, top - 5 * s, 2.4 * s, bend=0.1 * sd), c["leaf"])
    elif kind == "geranium":
        p.add(ell(x, top - 2.4 * s, 4.6 * s, 3.4 * s), c["leaf"])
        for a, b in [(-2.2, -5.6), (1.8, -6.4), (0, -3.8), (3.2, -3.4), (-3.2, -3)]:
            p.add(circ(x + a * s, top + b * s, 1.9 * s), c["f1"])
    elif kind == "daisies":
        p.add(ell(x, top - 2 * s, 5.6 * s, 3.2 * s), c["leaf"])
        for a, b in [(-2.4, -4.4), (2.4, -4.8)]:
            daisy(p, x + a * s, top + b * s, 2.5 * s, c["f1"], c["mid"])
    elif kind == "cactus":
        p.add(rrect(x - 2 * s, top - 9 * s, 4 * s, 9.6 * s, 2 * s), c["leaf"])
        for sd in (-1, 1):
            lift = 1 if sd > 0 else 0
            p.add(tube(P([(sd * 1.5, -11.6 + lift), (sd * 3.8, -12 + lift), (sd * 4, -15)]), [1.9 * s] * 3)[0], c["leaf"])
        p.add(circ(x, top - 9 * s, 1.5 * s), c["f1"])
        for a, b in [(-0.8, -3), (0.8, -5.5), (-0.6, -7.2)]:
            p.dec(line([x + (a - 0.3) * s, top + b * s, x + (a + 0.3) * s, top + b * s], 0.25), "#FFFFFF")
    elif kind == "pansies":
        p.add(ell(x, top - 1.6 * s, 4.8 * s, 2.6 * s), c["leaf"])
        for a, b, col in [(-2.4, -3.4, c["f1"]), (2.4, -3.6, c["f2"])]:
            for j, (dx, dy, r) in enumerate([(-1, -1, 1.3), (1, -1, 1.3), (-1.2, 0.6, 1.2), (1.2, 0.6, 1.2), (0, 1, 1.3)]):
                p.add(circ(x + (a + dx) * s, top + (b + dy) * s, r * s), col)
            p.dec(circ(x + a * s, top + (b + 0.2) * s, 0.5 * s), "#FFD43B")
            for k in (-1, 0, 1):
                p.dec(line([x + a * s, top + (b + 0.2) * s, x + (a + k * 0.9) * s, top + (b + 1.4) * s], 0.2), "#3B3240")
    elif kind == "fern":
        for k in range(7):
            a = -156 + k * 22
            p.add(leaf_shape(x, top, *at(x, top, 9 * s, a), 2.6 * s, bend=0.1 if a < -90 else -0.1), c["leaf"])
    p.add(polyp(P([(-3.6, -7), (3.6, -7), (2.8, 0), (-2.8, 0)])), c["pot"])
    p.add(rrect(x - 4.3 * s, ybot - 7.6 * s, 8.6 * s, 2.2 * s, 0.6 * s), c["pot"])
    p.dec(line([x - 4 * s, ybot - 5.4 * s, x + 4 * s, ybot - 5.4 * s], 0.35), "#B8553A")


p = Pic("greenhouse", "The Greenhouse", 6, 6.2, 800)
sky = p.pal("#C4E8FF", "#DDF3FF")
white = p.pal("#FFFFFF")
sun = p.pal("#FFD43B")
hills = p.pal("#C9EBA8")
tree = p.pal("#6CC25A", "#4FA048")
trunk = p.pal("#9A6240")
panel = p.pal("#A8DDBE", "#8CCDA8")
tile = p.pal("#F2C9A0", "#E3AE80")
wood = p.pal("#D9A066", "#B97B43")
terra = p.pal("#E07A52")
leaf = p.pal("#4FA85A")
leaf2 = p.pal("#7ACC5A")
soil = p.pal("#7A4E2E")
red = p.pal("#F0505D")
pink = p.pal("#FF8FB8")
purple = p.pal("#B48CF0")
orange = p.pal("#FF9A3C")
blue = p.pal("#6F9CF0")
wicker = p.pal("#F2C77E", "#C08745")
skin = p.pal("#F7D3B5")
hair = p.pal("#B5542A")
dress = p.pal("#FFE066")
apron = p.pal("#5FB8E8")
boots = p.pal("#E8505E")
can = p.pal("#4FC1B5", "#2E8F9E")
rosec = p.pal("#B8C2D0")
drop = p.pal("#8FD8F7")
grey = p.pal("#A9B4C6")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 0, 0, 46, 0.04))
# the garden through the glass
p.add(circ(12, 11, 5.5), sun)
for k in range(8):
    p.dec(line([*at(12, 11, 7, k * 45 + 22), *at(12, 11, 9, k * 45 + 22)], 0.7), "#FFB627")
cloud(p, 62, 34, 0.75, white)
cloud(p, 89, 11.5, 0.6, white)
cloud(p, 14, 36, 0.6, white)
p.add(blob([(-4, 50), (14, 44), (34, 47), (52, 43), (72, 46), (90, 42), (104, 45), (104, 64), (-4, 64)], 4), hills)
for x, y, r in [(40, 40, 7.5), (86, 38, 7)]:
    p.add(rect(x - 1.5, y + 3, 3, 16), trunk)
    p.add(circ(x, y, r), tree)
    p.add(circ(x - r * 0.6, y + r * 0.5, r * 0.6), tree)
    p.add(circ(x + r * 0.6, y + r * 0.5, r * 0.6), tree)
p.add(blob([(-4, 58), (6, 54), (16, 53), (28, 50), (40, 53.5), (52, 50), (64, 53), (76, 50), (88, 53), (100, 50), (104, 52), (104, 64),
            (-4, 64)], 4), tree + 1)
for x, y, c in [(35.5, 56, "#FFD43B"), (63.5, 55.4, "#FFFFFF"), (71, 56, "#FF8FB8"), (79.5, 55.2, "#FFD43B")]:
    for k in range(5):
        p.dec(circ(*at(x, y, 0.9, k * 72 - 90), 0.75), c)
    p.dec(circ(x, y, 0.45), "#FFD43B" if c != "#FFD43B" else "#FF9A3C")
# the glasshouse frame
for x in (1, 25, 50, 75, 99):
    p.add(rect(x - 1.1, 0, 2.2, 59), white)
p.add(rect(0, 24, 100, 2.6), white)
for x0, y0, x1, y1 in [(0, 25, 50, 3.5), (50, 3.5, 100, 25)]:
    p.add(bar(x0, y0, x1, y1, 2.4), white)
# the painted boards under the glass, and the tiled floor
for k in range(20):
    p.add(rect(k * 5, 59.5, 5, 15), panel + k % 2)
p.add(rect(0, 57.8, 100, 2.6), white)
for r in range(4):
    for k in range(8):
        p.add(rect(k * 12.5, 74.5 + r * 6.4, 12.5, 6.4), tile + (r + k) % 2)
# hanging baskets
for hx, f1, f2 in [(37, pink, blue), (63, orange, red)]:
    ty = 3.5 + 21 * abs(hx - 50) / 50
    for sd in (-1, 1):
        p.dec(line([hx, ty, hx + sd * 3.6, 18.6], 0.35), "#6E7A8E")
        p.add(leaf_shape(hx + sd * 4.4, 26.6, hx + sd * 8.6, 34, 3, bend=0.12 * sd), leaf2)
    for a, b, col in [(-4.4, 21.6, f1), (0, 20.4, f2), (4.4, 21.6, f1)]:
        for k in range(5):
            p.add(circ(*at(hx + a, b, 1.35, k * 72 - 90), 1.3), col)
        p.add(circ(hx + a, b, 0.95), sun)
    bk = blob([(hx - 6.6, 23.2), (hx + 6.6, 23.2), (hx + 5.2, 28.4), (hx, 30), (hx - 5.2, 28.4)], 3)
    p.add(bk, wicker)
    p.add(rect(hx - 7, 25.2, 14, 1.8), wicker + 1, inside=bk)
# the staging on the left, full of pots
for x in (1.1, 31):
    p.add(rect(x - 1.1, 52, 2.2, 41.7), wood + 1)
for y in (52, 68):
    p.add(rect(0, y, 33, 2.4), wood)
C = dict(pot=terra, leaf=leaf, mid=sun)
for x, kind, f1, f2 in [(7.5, "tulips", red, pink), (16.5, "cactus", pink, pink), (25.5, "geranium", red, red)]:
    pot_plant(p, x, 52, 1.0, kind, dict(C, f1=f1, f2=f2))
for x, kind, f1, f2 in [(6.8, "pansies", purple, orange), (15.8, "daisies", white, white), (25, "fern", red, red)]:
    pot_plant(p, x, 68, 0.92, kind, dict(C, f1=f1, f2=f2))
# the bench on the right, with seedlings and pots
for x in (66, 95):
    p.add(rect(x - 1.1, 70, 2.2, 23.7), wood + 1)
p.add(rect(64.5, 68, 35.5, 2.6), wood)
p.add(rect(68, 63.5, 20, 4.5), grey)
p.add(rect(69, 63.5, 18, 2), soil)
for k in range(8):
    x = 70.2 + k * 2.2
    for sd in (-1, 1):
        p.add(ell(x + sd * 1.1, 63.1, 1.35, 0.85, sd * -20), leaf2)
    p.dec(line([x, 63.6, x, 62.6], 0.4), "#4E9A3A")
pot_plant(p, 92.5, 68, 1.05, "daisies", dict(C, f1=purple, f2=purple))
for x, y in [(77, 93.7), (77, 89.6), (77, 85.5), (87.5, 93.7)]:
    p.add(polyp([(x - 3.8, y - 6.4), (x + 3.8, y - 6.4), (x + 3, y), (x - 3, y)]), terra)
    p.add(rrect(x - 4.5, y - 7, 9, 2.4, 0.6), terra)
# the girl gardener, watering the seedlings
gx, gy, gs = 48, 53, 0.9
hand = (gx + 14.5 * gs, gy + 9 * gs)
p.add(ell(gx, gy + 6 * gs, 8.6 * gs, 6.4 * gs), hair)
kid(p, gx, gy, gs, {"skin": skin, "hair": hair, "blush": "#F29AA8", "shirt": dress, "shoe": boots},
    hair="braids", outfit="dress", arms=("down", [(6.3, 11.5), (11, 11.5), (14.5, 9)]), legs="stand")
ties(p, gx, gy, gs, "braids", "#5FB8E8")
P = lambda pts: [(gx + a * gs, gy + b * gs) for a, b in pts]
p.add(blob(P([(-4.2, 11), (4.2, 11), (4.6, 19), (8.4, 27), (0, 28), (-8.4, 27), (-4.6, 19)]), 3), apron)
p.dec(line(flat(P([(-4, 11.2), (-5.4, 8.8)])), 0.5), "#3E8FC0")
p.dec(line(flat(P([(4, 11.2), (5.4, 8.8)])), 0.5), "#3E8FC0")
p.add(rrect(gx - 3 * gs, gy + 20.5 * gs, 6 * gs, 4 * gs, 1), white)
p.dec(heart(gx, gy + 22.6 * gs, 2), "#FF8FB8")
(fx, fy), aim = watering_can(p, hand[0] + 0.6, hand[1] + 8.6, 0.45, 6, dict(can=can, trim=can + 1, rose=rosec, flower=pink, mid=sun))
p.add(line(flat(P([(6.3, 11.5), (11, 11.5), (14.5, 9)])), 3 * gs), skin)
p.add(circ(hand[0], hand[1], 2 * gs), skin)
for ang, n in [(-18, 2), (2, 2), (22, 2)]:
    for k in range(n):
        t = 2.6 + k * 2.6
        dx, dy = at(0, 0, t, aim + ang)
        p.add(teardrop(fx + dx, fy + dy + 0.06 * t * t, 0.85), drop)
# the cat, keeping her company, and a butterfly that came in
cat(p, 15, 84.5, 0.75, grey, pink, d=1)
butterfly(p, 86, 32, 0.7, orange, sun, can + 1, spot=white, deg=15)
pics.append(p)
