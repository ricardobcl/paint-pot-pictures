"""Rain and Rainbows shelf: a rainbow between two clouds, a striped umbrella in the rain, puddle jumping, a sky of
weather friends, a tree through the four seasons, and a village just after the rain."""
import math, random
from shapes import *
from royal import INK, smile
from children import kid, ties
from forest import hedgehog, flower5

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"


# ---------- figures ----------

def cloud_shape(p, x, y, w, h, col):
    """A fluffy cloud w wide and h tall, centred on (x, y): three puffs on a rounded base, all in one paint so they
    merge into one outlined shape."""
    p.add(blob([(x - w / 2 + 0.3 * h, y + h / 2), (x - w / 2, y + 0.2 * h), (x - w / 2 + 0.25 * h, y - 0.05 * h),
                (x + w / 2 - 0.25 * h, y - 0.05 * h), (x + w / 2, y + 0.2 * h), (x + w / 2 - 0.3 * h, y + h / 2)], 4), col)
    for a, b, r in [(-0.25 * w, 0.05 * h, 0.36 * h), (0.05 * w, -0.05 * h, 0.45 * h), (0.27 * w, 0.08 * h, 0.32 * h)]:
        p.add(circ(x + a, y + b, r), col)


def drop(p, x, y, r, col, deg=0):
    """A raindrop: round at the bottom, its round part centred on (x, y), about 2.6*r tall, its tip turned by deg."""
    pts = [(x, y - 2.6 * r)] + [at(x, y, r, a) for a in range(-30, 211, 20)]
    p.add(blob(turn(pts, x, y, deg), 4), col)


def cute_face(p, x, y, s, mouth="smile", blush=BLUSH, ink=INK, wink=False):
    """Two shiny eyes, rosy cheeks and a smile, about 10*s wide, centred on (x, y), as details."""
    for sx in (-1, 1):
        ex = x + sx * 3 * s
        if wink and sx == 1:
            p.dec(line(flat(arc(ex, y + 0.4 * s, 1.2 * s, 1 * s, 200, 340, 6)), 0.45 * s), ink)
        else:
            p.dec(ell(ex, y, 0.95 * s, 1.25 * s), ink)
            p.dec(circ(ex - 0.3 * s, y - 0.45 * s, 0.38 * s), WHITE)
        if blush: p.dec(ell(x + sx * 4.8 * s, y + 1.9 * s, 1.3 * s, 0.8 * s), blush)
    if mouth == "open":
        p.dec(blob([(x - 1.6 * s, y + 1.9 * s), (x + 1.6 * s, y + 1.9 * s), (x + 1 * s, y + 3.4 * s), (x, y + 3.8 * s),
                    (x - 1 * s, y + 3.4 * s)], 3), "#C24A5E")
    elif mouth == "o":
        p.dec(ell(x, y + 2.6 * s, 0.8 * s, 1 * s), "#C24A5E")
    else:
        smile(p, x, y + 1.6 * s, 1.7 * s, ink, 0.45 * s)


def duck(p, x, y, s, body, beak, d=1, wing=None):
    """A duck floating with its middle at (x, y), facing right (d=1) or left (d=-1), about 20*s wide. beak is a paint,
    or a deco color when it's too small to tap; wing, a deco color, draws the wing's line."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(blob(P([(-8, -1), (-6, -4.5), (-1, -3.5), (4, -3), (7, 0), (5.5, 4), (0, 5), (-5.5, 4), (-8.5, 1.5), (-10.5, -4)]), 4), body)
    p.add(circ(X(3), Y(-7), 4.4 * s), body)
    bk = blob(P([(6.2, -8.2), (11, -7.2), (11.2, -5.2), (6.4, -4.6)]), 3)
    if isinstance(beak, str): p.dec(bk, beak)
    else: p.add(bk, beak)
    if wing: p.dec(line(flat(P(arc(-1.5, -0.5, 4, 2.4, 20, 150, 6))), 0.45 * s), wing)
    p.dec(ell(X(4.2), Y(-8.2), 0.85 * s, 1.1 * s), INK)
    p.dec(circ(X(4) - 0.1 * s * d, Y(-8.6), 0.32 * s), WHITE)
    p.dec(ell(X(5.4), Y(-5.6), 1.1 * s, 0.65 * s), BLUSH)


def umbrella(p, x, y, rx, ry, cols, n=6, knob=None):
    """An open umbrella, the middle of its scalloped rim at (x, y): a dome rx wide either side and ry tall, in n panels
    painted cols by turns, with a knob on top in paint knob. Returns the canopy's shape."""
    T = (x, y - ry)
    ribs = [(x - rx + k * 2 * rx / n, y) for k in range(n + 1)]
    outline = arc(x, y, rx, ry, 180, 360, 30)
    for k in range(n - 1, -1, -1):
        mx = (ribs[k][0] + ribs[k + 1][0]) / 2
        outline += arc(mx, y, rx / n, ry * 0.155, 0, -180, 8)[1:]
    canopy = polyp(outline)
    p.add(canopy, cols[0])
    far = lambda q: (T[0] + (q[0] - T[0]) * 1.4, T[1] + (q[1] - T[1]) * 1.4)
    for k in range(n):
        c = cols[k % len(cols)]
        if c == cols[0]: continue
        pts = [T, far(ribs[k]), far(ribs[k + 1])]
        if k == n - 1: pts = [T, far(ribs[k]), (x + rx * 1.5, y + ry * 0.2), (x + rx * 1.5, y - ry * 1.5)]
        p.add(polyp(pts), c, inside=canopy)
    if knob: p.add(circ(x, y - ry - rx * 0.055, rx * 0.072), knob)
    return canopy


def sun(p, x, y, r, disc, rays, n=12, ray=1.45, ring=1.12):
    """A sun: a disc of radius r on a ring of pointed rays reaching r*ray, with a happy face."""
    pts = []
    for k in range(2 * n):
        rr = r * ray if k % 2 == 0 else r * ring
        pts.append(at(x, y, rr, -90 + k * 180 / n))
    p.add(polyp(pts), rays)
    p.add(circ(x, y, r), disc)
    cute_face(p, x, y - r * 0.08, r / 8)


# ---------- Rainbow ----------
p = Pic("rainbow", "Rainbow", 1, 20, 240)
sky = p.pal("#CDEFFF")
white = p.pal("#FFFFFF")
red = p.pal("#FF6B6B")
orange = p.pal("#FFA94D")
yel = p.pal("#FFE14D")
green = p.pal("#7ED957")
blue = p.pal("#5AA9F5")
p.add(rect(0, 0, 100, 100), sky)
# the sun, peeking out from behind the rainbow
sun(p, 81, 31, 11.5, yel, orange, n=10, ray=1.55, ring=1.2)
# the rainbow
cx, cy = 50, 76
for k, c in enumerate([red, orange, yel, green, blue]):
    ro = 44 - k * 6.2
    p.add(circ(cx, cy, ro), c, inside=rect(0, 0, 100, cy))
p.add(circ(cx, cy, 44 - 5 * 6.2), sky, inside=rect(0, 0, 100, cy))
# the grass
p.add(blob([(-4, 84), (20, 82.5), (50, 85.5), (80, 82), (104, 84), (104, 104), (-4, 104)], 4), green)
# two smiling clouds at the rainbow's feet
for x in (19, 81):
    cloud_shape(p, x, 74, 38, 24, white)
    cute_face(p, x, 77.5, 1.25)
# twinkles in the sky
for x, y in [(12, 16), (30, 10), (18, 40)]:
    p.dec(sparkle(x, y, 2.6, 0.9), WHITE)
pics.append(p)


# ---------- Umbrella ----------
p = Pic("umbrella", "Umbrella", 2, 18, 240)
sky = p.pal("#DDEBFF")
cloud = p.pal("#C3CDF0")
rain = p.pal("#4FA3F0")
red = p.pal("#FF6464")
yel = p.pal("#FFD84D")
purple = p.pal("#A07BE6")
pool = p.pal("#A6DBFF")
grass = p.pal("#8ED16B")
p.add(rect(0, 0, 100, 100), sky)
p.add(blob([(-4, 80), (24, 77), (50, 79), (76, 76.5), (104, 79), (104, 104), (-4, 104)], 4), grass)
p.add(ell(50, 89, 33, 7.5), pool)
# the rain cloud
cloud_shape(p, 50, 10, 64, 20, cloud)
cute_face(p, 50, 12, 1.1)
# the umbrella: a dome of six panels, red and yellow by turns, on a crook handle
p.add(curve([(50, 60), (50, 82), (49, 86), (45, 87.5), (41.5, 85.5), (41.2, 82)], 4), purple)
umbrella(p, 50, 60, 36, 27, [red, yel], knob=purple)
# raindrops falling, bouncing off the umbrella, and around the puddle
for x, y, a in [(26, 27, 0), (40, 25, 0), (62, 25, 0), (75, 28, 0), (8, 34, 0), (92, 36, 0), (6, 62, 0), (94, 64, 0),
                (11, 47, -50), (89, 47, 50), (22, 72, 0), (78, 71, 0)]:
    drop(p, x, y, 2.5, rain, a)
for x, y in [(33, 37.5), (67, 37.5), (45, 34)]:
    for k in (-1, 1):
        p.dec(line(flat(arc(x + k * 2.2, y - 1, 1.6, 1.6, 200 if k < 0 else 280, 260 if k < 0 else 340, 4)), 0.5), "#3D8FE0")
for x, y in [(13, 52), (87, 52)]:
    k = -1 if x < 50 else 1
    p.dec(curve([(x - k * 1, y + 4), (x + k * 1, y + 7), (x + k * 0.5, y + 10)], 0.5), "#3D8FE0")
duck(p, 69, 87, 0.75, yel, "#FF8A3D", d=-1, wing="#E0A820")
# ripples on the puddle and a shine on the umbrella
for x, y, rx in [(30, 89, 6), (70, 91.5, 9), (50, 93, 4)]:
    p.dec(line(flat(arc(x, y, rx, rx * 0.3, 0, 360, 16)), 0.5), WHITE)
p.dec(line(flat(arc(50, 60, 30, 22, 205, 228, 6)), 1.2), WHITE)
pics.append(p)


# ---------- Puddle Jumping ----------

def boots(p, x, y, s, col, gap=5.5, cuff=None):
    """A pair of rain boots seen from the front, their soles' middles gap*s either side of x and their bottoms at y."""
    for sx in (-1, 1):
        bx = x + sx * gap * s
        P = lambda pts: [(bx + sx * a * s, y + b * s) for a, b in pts]
        p.add(blob(P([(-2.8, -6.6), (2.8, -6.6), (2.9, -2.6), (4.4, -1.4), (4.2, 0), (-3, 0), (-3.1, -2.6)]), 3), col)
        if cuff: p.dec(line(flat(P([(-2.8, -5.2), (2.8, -5.2)])), 0.4 * s), cuff)


def sou_wester(p, x, y, s, col, band=None):
    """A rain hat on a kid() whose head's middle is at (x, y): a round crown and a wide brim, with a band in paint band."""
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    crown = blob(P([(-8.4, -4.4), (-7.8, -9.4), (-4, -12.2), (0, -12.8), (4, -12.2), (7.8, -9.4), (8.4, -4.4)]), 4)
    p.add(crown, col)
    p.add(ell(x, y - 4.6 * s, 12.6 * s, 2.7 * s), col)
    if band: p.add(rect(x - 9 * s, y - 7.6 * s, 18 * s, 2.4 * s), band, inside=crown)


def sleeves(p, x, y, s, col, arms, short=1.6):
    """Sleeves over a kid()'s arms, from the shoulder to just above the hand, for coats and jumpers."""
    for sx, pts in zip((-1, 1), arms):
        pts = [(x + sx * a * s, y + b * s) for a, b in pts]
        (a0, b0), (a1, b1) = pts[-2], pts[-1]
        L = math.hypot(a1 - a0, b1 - b0)
        cut = (a1 - (a1 - a0) * short * s / L, b1 - (b1 - b0) * short * s / L)
        p.add(line(flat(pts[:-1] + [cut]), 3.6 * s), col)


p = Pic("puddle-jump", "Puddle Jumping", 3, 10.5, 480)
sky = p.pal("#CFEDFF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD43B")
red = p.pal("#FF5F5F")
orange = p.pal("#FFA347")
green = p.pal("#86D46A")
blue = p.pal("#4DA6F0")
purple = p.pal("#A67FEA")
skin = p.pal("#B9774E")
hair = p.pal("#4A2A20")
p.add(rect(0, 0, 100, 100), sky)
# a little rainbow coming out of a cloud, and a rain cloud
rcx, rcy = 11, 25
for k, c in enumerate([red, orange, yel, green, blue, purple]):
    p.add(circ(rcx, rcy, 18 - k * 2.5), c, inside=rect(0, 0, 100, rcy))
p.add(circ(rcx, rcy, 18 - 6 * 2.5), sky, inside=rect(0, 0, 100, rcy))
cloud_shape(p, 23.5, 25, 18, 10, white)
cloud_shape(p, 80, 12, 34, 16, white)
cute_face(p, 81, 14, 0.8)
for x, y in [(66, 30), (76, 27), (87, 29), (95, 25), (82, 42), (94, 44), (86, 55), (97, 60), (44, 9), (6, 44), (22, 52), (15, 60),
             (36, 14)]:
    drop(p, x, y, 1.6, blue)
# the meadow, with flowers
p.add(blob([(-4, 66), (20, 63.5), (46, 65.5), (74, 63), (104, 65.5), (104, 104), (-4, 104)], 4), green)
for x, y, c in [(7, 73, purple), (93, 71, red), (10, 93, red), (92, 93, purple), (17, 82, white), (88, 81, white)]:
    flower5(p, x, y, 2.3, c, yel)
# the big puddle, splashing up all round the boots
p.add(ell(55, 88, 37, 8.6), blue)
for bx, w, tx, ty in [(32, 6, 26, 73), (38, 6, 34, 67.5), (44, 5, 42, 72), (66, 5, 68, 72), (72, 6, 76, 67.5), (78, 6, 84, 73),
                      (55, 5, 55, 75)]:
    m = (bx + tx) / 2
    p.add(blob([(bx - w / 2, 85), (m - w * 0.2, (85 + ty) / 2), (tx - 1, ty + 1.6), (tx, ty), (tx + 1, ty + 1.6), (m + w * 0.2, (85 + ty) / 2),
                (bx + w / 2, 85)], 4), blue)
for x, y, a in [(21, 68, -60), (29.5, 61, -35), (39, 63, -10), (89, 68, 60), (80.5, 61, 35), (71, 63, 10), (55, 68.5, 0)]:
    drop(p, x, y, 1.5, blue, a)
# the child: raincoat, rain hat and boots, jumping with both arms up
hx, hy, S = 55, 35, 1.25
for sx in (-1, 1):
    p.add(line(flat([(hx + sx * 3 * S, hy + 24 * S), (hx + sx * 5.4 * S, hy + 28.5 * S), (hx + sx * 5.6 * S, hy + 33 * S)]), 3.4 * S), skin)
boots(p, hx, hy + 38 * S, S, red, gap=5.6, cuff="#D94040")
up = [(6.3, 11.5), (14, 10), (19.5, 2.5)]
kid(p, hx, hy, S, {"skin": skin, "hair": hair, "blush": "#D9827A", "shirt": yel, "shoe": red}, hair="pigtails", outfit="dress",
    arms=(up, up), legs=None, mouth="open")
sleeves(p, hx, hy, S, yel, (up, up))
sou_wester(p, hx, hy, S, yel, band=red)
coat = "#C98A12"
for k in range(3):
    p.dec(circ(hx, hy + (13.5 + k * 4) * S, 0.7 * S), coat)
for sx in (-1, 1):
    p.dec(line([hx + sx * 2.6 * S, hy + 8.8 * S, hx + sx * 0.4 * S, hy + 11.2 * S], 0.45 * S), coat)
    p.dec(line(flat([(hx + sx * 3 * S, hy + 20 * S), (hx + sx * 6 * S, hy + 20 * S), (hx + sx * 6.2 * S, hy + 23.4 * S),
                     (hx + sx * 3.2 * S, hy + 23.4 * S), (hx + sx * 3 * S, hy + 20 * S)]), 0.4 * S), coat)
# ripples on the puddle
for x, y, rx in [(30, 90, 5), (80, 91, 6), (55, 93, 8)]:
    p.dec(line(flat(arc(x, y, rx, rx * 0.28, 0, 360, 16)), 0.5), WHITE)
pics.append(p)


# ---------- Weather Friends ----------

def bolt(p, x, y, s, col, deg=0):
    """A chunky lightning bolt, its top middle at (x, y), about 14*s wide and 26*s tall, turned by deg."""
    pts = [(-4, 0), (6, 0), (2.4, 8.4), (8, 8.4), (-3.6, 26), (-0.6, 13.4), (-6, 13.4)]
    p.add(polyp(turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)), col)


def flake(p, x, y, R, arm, middle=None, w=2.8, deg=0, twigs=None):
    """A six-armed snowflake of radius R centred on (x, y): arms w wide with round tips and a V of twigs on each, and
    a round middle in paint middle (big enough for a face) when given. twigs, a deco color, draws the twigs as lines
    instead, for flakes too small to paint them."""
    for k in range(6):
        a = deg - 90 + k * 60
        p.add(bar(x, y, *at(x, y, R - w * 0.5, a), w), arm)
        p.add(circ(*at(x, y, R - w * 0.5, a), w * 0.62), arm)
        bx, by = at(x, y, R * 0.55, a)
        for d in (-1, 1):
            if twigs: p.dec(line([bx, by, *at(bx, by, R * 0.42, a + d * 45)], 0.4), twigs)
            else: p.add(bar(bx, by, *at(bx, by, R * 0.34, a + d * 48), w * 0.8), arm)
    if middle: p.add(circ(x, y, R * 0.4), middle)


p = Pic("weather-friends", "Weather Friends", 4, 9, 480)
sky = p.pal("#ABDCFF", "#D6F0FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFE04A")
orange = p.pal("#FFA53D")
red = p.pal("#FF6B6B")
green = p.pal("#7ED957")
blue = p.pal("#4FA3F0")
purple = p.pal("#A784EE")
ice = p.pal("#86D3F7")
gold = p.pal("#FFC21A")
hill = p.pal("#A5E38A", "#8CD172")
pink = p.pal("#FF8FB8")
cloud2 = p.pal("#E6E3FA")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 4, 0, 84, 0.03))
# the sun
sun(p, 21, 21, 12.5, yel, orange, n=11, ray=1.5, ring=1.16)
# the rainbow, standing on the hills
rx, ry = 47, 94
for k, c in enumerate([red, orange, yel, green, blue, purple]):
    p.add(circ(rx, ry, 33 - k * 3.8), c, inside=rect(0, 0, 100, ry))
p.add(circ(rx, ry, 33 - 6 * 3.8), sky + 1, inside=rect(0, 0, 100, ry))
cute_face(p, rx, ry - 25.4, 1.05)
# the hills, with flowers
p.add(blob([(-4, 92), (-4, 84), (12, 80), (28, 85), (44, 90), (60, 86), (78, 81), (96, 84), (104, 88), (104, 104), (-4, 104)], 5), hill)
p.add(blob([(-4, 104), (-4, 96), (20, 91), (46, 95.5), (72, 92), (104, 95), (104, 104)], 5), hill + 1)
for x, y, c in [(8, 89, pink), (30, 94, white), (62, 97, pink), (88, 91, white)]:
    flower5(p, x, y, 2, c, yel)
# the cloud, with its raindrops and the little lightning bolt
cloud_shape(p, 70, 22, 48, 26, white)
cute_face(p, 71, 25, 1.25, mouth="open")
bolt(p, 85, 33, 1.1, gold, -8)
cute_face(p, 85.6, 40.4, 0.5, blush=None)
for x, y, a in [(55, 46, -8), (67, 53, 0), (79, 60, 6)]:
    drop(p, x, y, 4, blue, a)
    cute_face(p, x, y + 0.4, 0.55)
# the snowflake
flake(p, 17, 54, 13, ice, white, w=2.8, deg=8)
cute_face(p, 17, 53.6, 0.55, wink=True)
# a little cloud asleep in the corner
cloud_shape(p, 87, 76, 22, 12, cloud2)
for d in (-1, 1):
    p.dec(line(flat(arc(87 + d * 2.6, 77.2, 1.1, 0.8, 20, 160, 6)), 0.45), INK)
p.dec(line(flat(arc(87, 79.6, 0.9, 0.6, 20, 160, 6)), 0.45), INK)
# twinkles
for x, y in [(42, 10), (40, 30), (5, 34), (34, 50), (95, 46)]:
    p.dec(sparkle(x, y, 2.2, 0.7), WHITE)
pics.append(p)


# ---------- Four Seasons ----------

def lamb(p, x, y, s, wool, face, d=1):
    """A woolly lamb standing on (x, y), facing right (d=1) or left (d=-1), about 20*s long and 15*s tall."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    for a in (-5, -2.2, 2.6, 5.2):
        p.add(bar(X(a), Y(-4), X(a), Y(0), 1.9 * s), face)
    p.add(ell(x, Y(-7.4), 7.6 * s, 4.6 * s), wool)
    for k in range(9):
        a, b = at(0, -7.4, 1, 180 + k * 22.5)
        p.add(circ(X(a * 6.6), Y(-7.4 + (b + 7.4) * 4.2), 2.5 * s), wool)
    p.add(ell(X(8.6), Y(-10.4), 2.9 * s, 3.6 * s, d * 24), face)
    p.add(ell(X(6.2), Y(-12.4), 2.5 * s, 1.1 * s, -d * 28), face)
    p.add(circ(X(8), Y(-13.8), 2.1 * s), wool)
    p.dec(circ(X(9.4), Y(-10.6), 0.6 * s), INK)
    p.dec(circ(X(9.25), Y(-10.85), 0.22 * s), WHITE)
    p.dec(ell(X(10.4), Y(-8.6), 0.9 * s, 0.55 * s), BLUSH)


def sunflower(p, x, y, r, petal, middle, stem, base):
    """A sunflower with its face of radius r at (x, y), on a stem down to y = base."""
    p.add(bar(x, y, x, base, max(1.9, r * 0.34)), stem)
    for k in range(12):
        p.add(ell(*at(x, y, r * 0.78, k * 30), r * 0.42, r * 0.22, k * 30), petal)
    p.add(circ(x, y, r * 0.5), middle)
    for k in range(6):
        p.dec(circ(*at(x, y, r * 0.26, k * 60 + 15), r * 0.07), "#C98A3A")


def snowman(p, x, y, s, snow, hat, scarf, nose, ink=INK):
    """A snowman standing on (x, y), about 34*s tall with its hat: two snowballs, a hat, a scarf, a carrot nose and
    twig arms."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    for sx in (-1, 1):
        p.dec(line(flat([(X(sx * 6), Y(-15)), (X(sx * 11.5), Y(-19.5)), (X(sx * 13), Y(-22))]), 0.6 * s), "#7A5236")
        p.dec(line(flat([(X(sx * 10.3), Y(-18.5)), (X(sx * 12.8), Y(-18.4))]), 0.5 * s), "#7A5236")
    p.add(ell(x, Y(-7.5), 9 * s, 8 * s), snow)
    p.add(circ(x, Y(-20.5), 6.4 * s), snow)
    p.add(blob([(X(-6.6), Y(-16.4)), (X(0), Y(-14.6)), (X(6.6), Y(-16.4)), (X(7), Y(-13.6)), (X(0), Y(-12)), (X(-7), Y(-13.6))], 3), scarf)
    p.add(blob([(X(2), Y(-14)), (X(5.6), Y(-13.6)), (X(6.2), Y(-8)), (X(2.8), Y(-8.4))], 3), scarf)
    p.add(rect(X(-6.6), Y(-26.8), 13.2 * s, 2 * s), hat)
    p.add(rect(X(-4.4), Y(-33), 8.8 * s, 6.6 * s), hat)
    p.add(polyp([(X(-0.2), Y(-21.2)), (X(5.8), Y(-19.8)), (X(-0.2), Y(-18.6))]), nose)
    for sx in (-1, 1):
        p.dec(circ(X(sx * 2.4), Y(-22.6), 0.75 * s), ink)
        p.dec(circ(X(sx * 2.4 - 0.25), Y(-22.9), 0.25 * s), WHITE)
        p.dec(ell(X(sx * 4), Y(-19.6), 1 * s, 0.6 * s), BLUSH)
    for k in range(5):
        p.dec(circ(*at(X(0), Y(-19.4), 2.8 * s, 35 + k * 27.5), 0.38 * s), ink)
    for b in (-9, -5.4):
        p.dec(circ(x, Y(b), 0.8 * s), ink)


def leaf_pt(cx, cy, L, deg):
    """A pointed leaf L long centred on (cx, cy), turned by deg."""
    return blob(turn([(cx - L / 2, cy), (cx - L * 0.18, cy - L * 0.26), (cx + L * 0.22, cy - L * 0.22), (cx + L / 2, cy),
                      (cx + L * 0.22, cy + L * 0.22), (cx - L * 0.18, cy + L * 0.26)], cx, cy, deg), 4)


def robin(p, x, y, s, body, breast, d=1):
    """A little round robin perched with its feet at (x, y), facing right (d=1) or left (d=-1), about 9*s long."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    p.add(polyp([(X(-2), Y(-3)), (X(-5.6), Y(-4.6)), (X(-5), Y(-2)), (X(-1.6), Y(-1.4))]), body)
    p.add(ell(x, Y(-2.8), 3.4 * s, 2.6 * s), body)
    p.add(circ(X(2.4), Y(-5.2), 2.2 * s), body)
    p.add(ell(X(2.2), Y(-2.8), 1.8 * s, 2 * s), breast)
    p.dec(polyp([(X(4.3), Y(-5.8)), (X(5.9), Y(-5.1)), (X(4.3), Y(-4.5))]), "#F2A23A")
    p.dec(circ(X(3), Y(-5.8), 0.45 * s), INK)
    p.dec(circ(X(2.9), Y(-6), 0.16 * s), WHITE)
    for a in (-0.6, 0.6):
        p.dec(line([X(a), Y(-0.4), X(a), Y(0.3)], 0.3 * s), "#C98A3A")


def leaf_vein(p, cx, cy, L, deg, col):
    """The middle line of a leaf_pt(), as a detail."""
    p.dec(line([*at(cx, cy, L * 0.38, deg + 180), *at(cx, cy, L * 0.42, deg)], max(0.3, L * 0.06)), col)


p = Pic("four-seasons", "Four Seasons", 5, 8, 600)
sp_sky = p.pal("#D4F1FF")
su_sky = p.pal("#8ED3FF")
sp_grass = p.pal("#B6EB8F")
su_grass = p.pal("#9BD65A")
au_grass = p.pal("#F7D58E")
au_hill = p.pal("#E9AE62")
wi_snow = p.pal("#E6F0FC")
wi_hill = p.pal("#CCDDF5")
trunk = p.pal("#9A6440", "#7E4E31")
sp_leaf = p.pal("#FFD6EA", "#FFBEDD")
blossom = p.pal("#FF85BD")
su_leaf = p.pal("#4FB859", "#3C9E4A")
au_leaf = p.pal("#FFA23D", "#FF8A2A")
red = p.pal("#F0505A")
yel = p.pal("#FFD93D")
white = p.pal("#FFFFFF")
lamb_face = p.pal("#8A7570")
brown = p.pal("#7A4E2E")
hat = p.pal("#4A4E78")
cream = p.pal("#FFF1D6")
spine = p.pal("#A8754A")
tan = p.pal("#F2C99A")
purple = p.pal("#B48CF0")
ice = p.pal("#9FD4F5")
TL, TR, BL, BR = rect(0, 0, 50, 44), rect(50, 0, 50, 44), rect(0, 44, 50, 56), rect(50, 44, 50, 56)
# the skies and the far meadows, a different season in each quarter
p.add(TL, sp_sky)
p.add(TR, su_sky)
p.add(BL, wi_snow)
p.add(BR, au_grass)
meadow = blob([(-4, 30), (12, 28), (30, 30.5), (50, 28.5), (70, 30), (88, 27.5), (104, 29.5), (104, 50), (-4, 50)], 4)
p.add(meadow, sp_grass, inside=TL)
p.add(meadow, su_grass, inside=TR)
# spring: a cloud, a lamb and a flower
cloud_shape(p, 12, 11, 20, 10, white)
lamb(p, 14, 42.6, 0.88, white, lamb_face, d=1)
flower5(p, 3.4, 34, 1.7, purple, yel)
# summer: the sun and two sunflowers
sun(p, 87, 13, 7.2, yel, au_leaf, n=10, ray=1.5, ring=1.18)
sunflower(p, 85, 33.5, 4.2, yel, brown, su_leaf, 44)
sunflower(p, 95.5, 37, 3.4, yel, brown, su_leaf, 44)
# the hill
hill = blob([(-6, 104), (-6, 90), (14, 82), (34, 77.6), (50, 76.4), (66, 77.6), (86, 82), (106, 90), (106, 104)], 5)
p.add(hill, wi_hill, inside=BL)
p.add(hill, au_hill, inside=BR)
# the tree: its trunk and branches, bare in winter, with snow on them
p.add(blob([(41.5, 81.5), (45.5, 78), (47, 66), (47.6, 46), (52.4, 46), (53, 66), (54.5, 78), (58.5, 81.5)], 4), trunk)
wb = [([(49, 68), (42, 63), (34, 60), (26, 58.6)], [3.8, 2.8, 1.6]), ([(49, 58), (44, 53), (38, 49), (32, 46.6)], [3.4, 2.3, 1.4]),
      ([(36.5, 60.8), (32.5, 64.6), (28, 66.6)], [2, 1.4]), ([(42.5, 52), (38, 54.6), (31.5, 53.8)], [2, 1.4]),
      ([(44, 64.5), (41, 69), (37.5, 70.4)], [2, 1.4])]
for c, w in wb:
    p.add(tube(c, w)[0], trunk)
for x, y, a, rx, ry in [(41.5, 61.3, -30, 3.6, 2.2), (30, 57.6, -8, 3, 1.9), (45.6, 53.3, -44, 3, 2), (36.6, 48, -24, 2.6, 1.7),
                        (34.6, 54.2, 6, 2.4, 1.6), (31.6, 63, 36, 2.2, 1.6)]:
    p.add(polyp(turn(arc(x, y + 0.2, rx, ry, 180, 360, 10), x, y, a)), white, inside=BL)
robin(p, 35.4, 59.2, 0.9, brown, au_leaf + 1, d=1)
p.add(blob([(41.5, 81.5), (45.5, 78), (47, 66), (47.6, 46), (52.4, 46), (53, 66), (54.5, 78), (58.5, 81.5)], 4), trunk + 1, inside=BR)
# the crown, in three seasons
cx, cy, R = 50, 44, 27
rnd = random.Random(4)
crown = blob([at(cx, cy, R * (1 if k % 2 == 0 else 0.9) * rnd.uniform(0.97, 1.03), k * 360 / 20 + 4) for k in range(20)], 4)
p.add(crown, band=bradial(sp_leaf, 2, 42, 34, 8, 28), inside=TL)
p.add(crown, band=bradial(su_leaf, 2, 58, 34, 8, 28), inside=TR)
p.add(crown, band=bradial(au_leaf, 2, 54, 48, 6, 29), inside=BR)
for k, (x, y) in enumerate([(30, 34), (37.5, 24), (45, 31), (28.5, 41), (41, 39.5), (33, 28.5), (46.5, 21), (38.5, 33.5), (45.5, 40.5),
                            (27, 25.5)]):
    for j in range(5):
        p.add(circ(*at(x, y, 1.6, -90 + j * 72 + k * 13), 1.3), white if k % 3 == 2 else blossom)
    p.dec(circ(x, y, 0.8), "#FFE36E")
for x, y in [(56.5, 22), (66, 26.5), (60, 35), (71.5, 37.5), (65, 42), (69, 18), (55.5, 30.5), (74.5, 28)]:
    for d in (-1, 1):
        p.add(circ(x + d * 1.5, y + 1.8, 1.7), red)
    p.dec(line([x - 1.5, y + 0.4, x, y - 1.8, x + 1.5, y + 0.4], 0.35), "#2F6E34")
    p.dec(leaf_pt(x + 1, y - 1.7, 2.4, -25), "#2F8A3E")
for x, y, a, c in [(57, 49.5, 30, red), (66.5, 48, -20, yel), (61, 57.5, 60, yel), (71, 55, 10, red), (55.5, 63, -40, red),
                   (67, 64.5, 20, yel), (74.5, 47, 70, yel), (62, 68.5, -10, red)]:
    p.add(leaf_pt(x, y, 6, a), c)
    leaf_vein(p, x, y, 6, a, "#C2412F" if c == red else "#D9A21F")
# autumn: falling leaves, toadstools and a hedgehog
for x, y, a, c in [(84, 50.5, 20, red), (93, 59.5, -30, yel), (81, 67.5, 50, au_leaf + 1), (95, 74, 10, red), (61, 76, -60, yel),
                   (89, 47, -70, au_leaf)]:
    p.add(leaf_pt(x, y, 6, a), c)
    leaf_vein(p, x, y, 6, a, "#C2412F" if c in (red, au_leaf + 1) else "#D9A21F" if c == yel else "#E07A1F")
for x, y, s in [(65, 90.5, 0.85), (74, 93.5, 0.6), (93.5, 94.5, 0.7)]:
    p.add(blob([(x - 2 * s, y), (x - 1.7 * s, y - 6 * s), (x + 1.7 * s, y - 6 * s), (x + 2 * s, y)], 3), cream)
    p.add(blob([(x - 6.5 * s, y - 5 * s), (x - 4.6 * s, y - 9.6 * s), (x, y - 11.4 * s), (x + 4.6 * s, y - 9.6 * s), (x + 6.5 * s, y - 5 * s)], 4), red)
    for dx, dy, r in [(-3.2, -7.6, 1.3), (0.6, -9.6, 1.2), (3.4, -7.2, 1.3)]:
        p.add(circ(x + dx * s, y + dy * s, r * max(s, 0.85)), white)
hedgehog(p, 84, 87.5, 0.42, {"spines": spine, "face": tan, "foot": brown, "line": "#7E5434"}, d=-1)
# winter: a snowman and snowflakes
snowman(p, 15, 88, 1.0, white, hat, red, au_leaf)
for x, y, r in [(8, 50.5, 4), (25, 49, 3.4), (31, 70.5, 3.6), (41.5, 90, 3.6), (27, 95, 3.4)]:
    flake(p, x, y, r + 0.8, ice, w=1.8, deg=x * 5, twigs="#5FA8DD")
for x, y in [(16, 47), (29, 88), (23, 68), (6, 79), (44, 84), (35, 96), (19, 58)]:
    for k in range(3):
        p.dec(line([*at(x, y, 1.5, k * 60 + 30), *at(x, y, 1.5, k * 60 + 210)], 0.35), "#8DB8E6")
# a butterfly in the spring sky and a cloud in the summer sky
for sx in (-1, 1):
    p.add(ell(36 + sx * 2.4, 13.6, 2.6, 2, sx * 30), purple)
    p.add(ell(36 + sx * 2.1, 17, 1.9, 1.5, -sx * 25), yel)
p.dec(ell(36, 15.2, 0.6, 2.6), "#5A4A7A")
for sx in (-1, 1):
    p.dec(line([36 + sx * 0.3, 12.8, 36 + sx * 1.6, 10.6], 0.3), "#5A4A7A")
cloud_shape(p, 64, 9, 16, 8, white)
# spring details: birds and petals
for x, y in [(30, 8), (36, 12.5)]:
    p.dec(line(flat(arc(x - 1.3, y, 1.3, 1, 200, 340, 6)) + flat(arc(x + 1.3, y, 1.3, 1, 200, 340, 6)), 0.45), "#4E5A7A")
for x, y, a in [(21, 22, 30), (6, 24, 60), (16, 25, -20)]:
    p.dec(ell(x, y, 1, 0.55, a), "#FF85BD")
pics.append(p)


# ---------- After the Rain ----------

def cottage(p, x, base, w, h, wall, roof, glass, door):
    """A little house standing on (x, base) to (x + w, base), h tall to its eaves, with a pointed roof, a window and a
    door."""
    top = base - h
    p.add(rect(x, top, w, h), wall)
    p.add(polyp([(x - 1, top + 0.6), (x + w / 2, top - w * 0.5), (x + w + 1, top + 0.6)]), roof)
    p.add(blob([(x + w * 0.6, base), (x + w * 0.6, base - 3.2), (x + w * 0.6 + 1.2, base - 3.9), (x + w * 0.6 + 2.4, base - 3.2),
                (x + w * 0.6 + 2.4, base)], 2), door)
    p.add(rect(x + w * 0.16, top + 1.6, 2, 2), glass)


def puddle(p, x, y, rx, ry, col):
    """A puddle: a wobbly oval with a shine on it."""
    p.add(blob([(x - rx, y), (x - rx * 0.6, y - ry * 0.9), (x, y - ry), (x + rx * 0.55, y - ry * 0.85), (x + rx, y),
                (x + rx * 0.6, y + ry * 0.95), (x - rx * 0.1, y + ry), (x - rx * 0.7, y + ry * 0.8)], 4), col)
    p.dec(line([x - rx * 0.5, y - ry * 0.3, x - rx * 0.1, y - ry * 0.3], 0.5), WHITE)
    p.dec(line([x + rx * 0.05, y + ry * 0.25, x + rx * 0.35, y + ry * 0.25], 0.5), WHITE)


def tulip(p, x, y, s, petal, leaf, base):
    """A tulip with its cup centred on (x, y), on a stem down to y = base, with one leaf."""
    p.add(bar(x, y, x, base, 1.1 * s), leaf)
    p.add(ell(x + 1.6 * s, base - 2.6 * s, 0.9 * s, 2.8 * s, 24), leaf)
    p.add(blob([(x - 2.2 * s, y - 2.2 * s), (x - 1.1 * s, y - 0.8 * s), (x, y - 2.6 * s), (x + 1.1 * s, y - 0.8 * s), (x + 2.2 * s, y - 2.2 * s),
                (x + 2 * s, y + 0.9 * s), (x, y + 2 * s), (x - 2 * s, y + 0.9 * s)], 3), petal)


def wet(p, x, y, s=1):
    """A raindrop resting on a leaf or petal, as a detail."""
    p.dec(ell(x, y, 0.55 * s, 0.7 * s), "#DDF4FF")
    p.dec(circ(x - 0.18 * s, y - 0.22 * s, 0.2 * s), WHITE)


HOLD = [(6.3, 11.5), (12, 9.5), (11.6, 2.5)]
ARMS_DOWN = [(6.3, 11.5), (8.6, 16), (9.2, 20.5)]


def rain_kid(p, x, y, s, c, hair, umb_cols, knob, boot, side=1, puff=None):
    """A child in a raincoat and rain boots holding up an open umbrella in its right hand (side=1, as we see it) or its
    left (side=-1), its head's middle at (x, y). c maps skin, hair, blush and coat (the raincoat's paint)."""
    for sx in (-1, 1):
        p.add(bar(x + sx * 3.1 * s, y + 24 * s, x + sx * 3.3 * s, y + 31 * s, 3.4 * s), c["skin"])
    boots(p, x, y + 35 * s, s, boot, gap=3.6)
    hx, hy = x + side * 11.6 * s, y + 2.5 * s
    ux, uy = x + side * 5 * s, y - 15 * s
    p.dec(line([hx + side * 0.2 * s, hy + 2.4 * s, ux, uy], 0.9 * s), "#5A5A6A")
    kid(p, x, y, s, {"skin": c["skin"], "hair": c["hair"], "blush": c["blush"], "shirt": c["coat"], "shoe": boot}, hair=hair,
        outfit="dress", arms=("down", HOLD)[::side], legs=None)
    sleeves(p, x, y, s, c["coat"], (ARMS_DOWN, HOLD)[::side], short=2.3)
    if puff: ties(p, x, y, s, hair, puff)
    for k in range(2):
        p.dec(circ(x, y + (14 + k * 4.5) * s, 0.75 * s), "#FFFFFF")
    return umbrella(p, ux, uy, 19 * s, 13 * s, umb_cols, knob=knob)


def snail_shell(p, x, y, s, shell, body, swirl, d=1):
    """A snail crawling to the right (d=1) or left (d=-1) with its foot on y, about 22*s long; its shell's swirl is a
    detail in color swirl."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    foot, _ = tube([(X(-10.5), Y(-0.9)), (X(-3), Y(-1.4)), (X(4), Y(-1.6)), (X(7.5), Y(-3.4)), (X(9), Y(-7.2))],
                   [1.8 * s, 3 * s, 3.4 * s, 4 * s, 5 * s])
    p.add(foot, body)
    p.add(circ(X(9.2), Y(-8.2), 3 * s), body)
    for k, (a, b) in enumerate([(8.2, -14), (11.2, -13.2)]):
        p.dec(line([X(8.6 + k * 1.4), Y(-10.4), X(a), Y(b)], 0.45 * s), p.colors[body - 1])
        p.dec(circ(X(a), Y(b), 0.95 * s), p.colors[body - 1])
        p.dec(circ(X(a + 0.15), Y(b + 0.1), 0.5 * s), INK)
    smile(p, X(10.3), Y(-7.6), 1 * s, INK, 0.3 * s)
    p.dec(ell(X(8.6), Y(-7), 0.8 * s, 0.5 * s), BLUSH)
    cx, cy, r = X(-1.6), Y(-7.6), 6.6 * s
    p.add(circ(cx, cy, r), shell)
    pts = []
    for k in range(40):
        t = k / 39 * 4.2 * math.pi
        rr = 0.6 * s + (r - 1.6 * s) * t / (4.2 * math.pi)
        pts.append((cx + d * rr * math.cos(t + 0.6), cy + rr * math.sin(t + 0.6)))
    p.dec(line(flat(pts), 0.55 * s), swirl)


p = Pic("after-the-rain", "After the Rain", 6, 6, 800)
sky = p.pal("#8FCBFF", "#B5DDFF", "#DDF1FF")
yel = p.pal("#FFE04A")
orange = p.pal("#FFA53D")
red = p.pal("#FF6464")
green = p.pal("#74D15A")
blue = p.pal("#4FA3F0")
purple = p.pal("#A784EE")
pastel = p.pal("#FFB8B8", "#FFD6AD", "#FFF2A8", "#C4EDAE", "#ADD8FA", "#D8C8FA")
white = p.pal("#FFFFFF")
gray = p.pal("#C6CDE3")
far = p.pal("#A9DCC4")
hill = p.pal("#9AD67E")
meadow = p.pal("#A6E07F", "#8CD168")
river = p.pal("#86CCF2", "#62B5E8")
pud = p.pal("#C2E6FF")
stone = p.pal("#E6D9C2", "#C9B595")
roof = p.pal("#E0674C")
glass = p.pal("#4D5A80")
wood = p.pal("#A8693F")
tree = p.pal("#4FA860", "#3D8F4E")
skin1 = p.pal("#F7D5BC")
hair1 = p.pal("#D9622B")
skin2 = p.pal("#6B4226")
hair2 = p.pal("#2A1F1A")
shell = p.pal("#F59A6A")
slug = p.pal("#D9C7B0")
# the sky, clearing, with a double rainbow
p.add(rect(0, 0, 100, 64), band=bline(sky, 3, 0, 2, 0, 52, 0.03))
rcx, rcy = 50, 66
for k in range(6):
    p.add(circ(rcx, rcy, 51 - k * 1.7), pastel + 5 - k, inside=rect(0, 0, 100, rcy))
p.add(circ(rcx, rcy, 51 - 6 * 1.7), sky + 2, inside=rect(0, 0, 100, rcy))
for k, c in enumerate([red, orange, yel, green, blue, purple]):
    p.add(circ(rcx, rcy, 38 - k * 2.3), c, inside=rect(0, 0, 100, rcy))
p.add(circ(rcx, rcy, 38 - 6 * 2.3), sky + 2, inside=rect(0, 0, 100, rcy))
# the last gray clouds going away, and the sun coming out
cloud_shape(p, 12, 7, 34, 15, gray)
cloud_shape(p, 34, 4, 16, 8, gray)
for x in (5, 10, 15, 20, 25):
    p.dec(line([x, 15.5, x - 2, 21.5], 0.5), "#7FA3D9")
sun(p, 89, 12, 7, yel, orange, n=10, ray=1.5, ring=1.18)
cloud_shape(p, 80, 17.5, 22, 10, white)
for x, y in [(60, 8), (66, 11)]:
    p.dec(line(flat(arc(x - 1.2, y, 1.2, 0.9, 200, 340, 6)) + flat(arc(x + 1.2, y, 1.2, 0.9, 200, 340, 6)), 0.4), "#4E5A7A")
# the far hills and the village
p.add(blob([(-4, 54), (10, 49), (26, 50.5), (44, 47), (62, 51), (78, 47.5), (92, 50), (104, 48), (104, 70), (-4, 70)], 5), far)
p.add(blob([(-4, 58), (8, 52), (20, 50.6), (34, 52.4), (46, 56), (56, 59.5), (70, 58.5), (86, 56), (104, 57), (104, 72), (-4, 72)], 5), hill)
for x, base, h, w in [(46, 55, 7, 4.4), (93, 55.5, 6, 4)]:
    p.add(rect(x - 0.9, base - 2.2, 1.8, 2.6), wood)
    p.add(ell(x, base - 2 - h / 2, w / 2, h / 2), tree)
for x, base, w, h, wall, r in [(5, 54.5, 7, 5, pastel + 2, roof), (14, 53, 6.5, 6, white, blue), (22.5, 53.5, 7, 5, pastel + 1, roof),
                               (31, 54.6, 6, 5, pastel + 4, purple), (38.5, 56, 6.5, 4.6, pastel, roof)]:
    cottage(p, x, base, w, h, wall, r, glass, wood)
# the tower in the middle of the village
p.add(rect(27, 41, 3.2, 8), white)
p.add(polyp([(26.4, 41.4), (28.6, 36.6), (30.8, 41.4)]), blue)
p.add(circ(28.6, 43.6, 1.1), yel)
for x, base, h, w in [(1.5, 56, 6, 3.6), (19.2, 54, 5, 3), (44, 58.5, 5, 3.4)]:
    p.add(rect(x - 0.8, base - 1.8, 1.6, 2.4), wood)
    p.add(ell(x, base - 1.5 - h / 2, w / 2, h / 2), tree + 1)
# the near meadow and the river winding down through it, under the bridge
p.add(blob([(-4, 64), (14, 60.6), (34, 62), (52, 60), (72, 61.6), (90, 60), (104, 61), (104, 104), (-4, 104)], 5), band=bline(meadow, 2, 0, 58, 0, 74, 0.02))
riv, _ = tube([(45, 56.4), (44, 60), (40.5, 65), (37.5, 71), (39, 78), (42, 86), (40, 95), (37, 104)], [2.2, 4, 7, 10, 12, 14, 16, 18])
p.add(riv, band=bline(river, 2, 0, 60, 0, 96, 0.03))
for x, y, w in [(40, 82, 3), (37, 90, 4), (43, 97, 3.4), (36.5, 75, 2.6)]:
    p.dec(curve([(x - w, y), (x - w / 3, y - 0.6), (x + w / 3, y), (x + w, y - 0.6)], 0.45), WHITE)
# the bridge
deck = blob([(24, 70.6), (31, 67), (38, 65.6), (45, 67), (52, 70.6), (52, 75.2), (24, 75.2)], 4)
p.add(deck, stone)
p.add(blob([(24, 70.8), (31, 67.2), (38, 65.8), (45, 67.2), (52, 70.8), (52, 72.4), (45, 68.8), (38, 67.4), (31, 68.8), (24, 72.4)], 3), stone + 1)
p.add(polyp(arc(38, 75.2, 6.6, 6, 180, 360, 16)), river + 1)
for x0, x1, y in [(25.5, 30.5, 73.2), (45.5, 50.5, 73.2), (28, 32, 71), (44, 48, 71), (33, 37, 69.6), (39, 43, 69.6)]:
    p.dec(line([x0, y, x1, y], 0.35), "#A8956F")
for x, y0, y1 in [(28, 71.2, 73), (48, 71.2, 73), (30.5, 73.4, 75.2), (45.5, 73.4, 75.2), (32, 69.8, 70.8), (44, 69.8, 70.8),
                  (37, 68, 69.4), (39, 68, 69.4)]:
    p.dec(line([x, y0, x, y1], 0.35), "#A8956F")
# a tree by the river
x, base, r = 11, 69, 5.4
p.add(bar(x, base - 5, x, base, 2), wood)
for dx, dy, rr in [(-0.55, -1.25, 0.7), (0.55, -1.2, 0.72), (0, -1.85, 0.78)]:
    p.add(circ(x + dx * r, base + dy * r - 1.5, rr * r), band=bradial(tree, 2, x - r * 0.3, base - r * 2.2, r * 0.4, r * 1.3))
# puddles, the ducks and the wet flowers on the left
puddle(p, 15, 90, 13.5, 5, pud)
duck(p, 10.5, 89.6, 0.62, white, "#FF9A3C", d=1, wing="#C9CFE0")
duck(p, 19.5, 91.4, 0.38, yel, "#FF9A3C", d=1)
duck(p, 25.8, 90.4, 0.34, yel, "#FF9A3C", d=1)
for x, y, c in [(4, 75, red), (10, 77.5, purple), (17, 75.8, orange), (24, 78, red), (30.5, 76.6, purple)]:
    tulip(p, x, y, 1.0, c, green, 82.5)
    wet(p, x - 0.9, y - 0.3)
for x, y in [(6.5, 98), (28, 98.5)]:
    flower5(p, x, y, 1.7, white, yel)
    wet(p, x + 1.4, y - 1.6, 0.8)
# the children with their umbrellas, by a big puddle
puddle(p, 77, 93.6, 17, 3.6, pud)
rain_kid(p, 64, 69, 0.66, {"skin": skin1, "hair": hair1, "blush": "#F2A0A0", "coat": green}, "curls", [red, white], red, yel, side=-1)
rain_kid(p, 86, 70.5, 0.6, {"skin": skin2, "hair": hair2, "blush": "#C2707A", "coat": pastel + 5}, "puff", [blue, yel], blue, purple,
         puff="#FFE04A")
# a snail on its way, and flowers on the right
snail_shell(p, 55, 98.6, 0.62, shell, slug, "#C9633A", d=1)
for x, y, c in [(96.5, 80, pastel), (52.5, 84, yel)]:
    flower5(p, x, y, 1.7, c, orange if c == yel else yel)
pics.append(p)
