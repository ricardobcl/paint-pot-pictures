"""Birds shelf: a round robin in the snow, a mother bird by her nest of blue eggs, a hummingbird at the trumpet flowers,
a penguin family on the ice, a garden bird table busy with birds, and the birds of the rainforest."""
import math
from shapes import *
from royal import INK
from forest import put, squirrel
from animals import leaf, hibiscus
from bugs import leaf_shape, leaf_veins, butterfly
from bunnies import tulip, daisy
from safari import toucan

pics = []
WHITE = "#FFFFFF"
BLUSH = "#FF9EB8"


# ---------- figures ----------

def frame(x, y, s, d=1, tilt=0):
    """Maps a figure's own units to the sheet: its origin at (x, y), s to a unit, facing right (d=1) or left (d=-1),
    turned by tilt degrees. Returns T (a point), P (a list of points), E (an ellipse) and C (a circle)."""
    co, si = math.cos(math.radians(tilt)), math.sin(math.radians(tilt))
    def T(a, b):
        u, v = a * co - b * si, a * si + b * co
        return x + d * u * s, y + v * s
    P = lambda pts: [T(a, b) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(*T(a, b), rx * s, ry * s, d * (rot + tilt))
    C = lambda a, b, r: circ(*T(a, b), r * s)
    return T, P, E, C


def ball_bird(p, x, y, s, c, d=1, tilt=0, pose="perch", tail="up", front="breast", eyes="open", legs="#D9875A"):
    """A round little songbird, a ball of feathers with its feet at (x, y), facing right (d=1) or left (d=-1) and
    turned by tilt; about 26*s long with its tail and 17*s tall. c maps body (its back and head) and optionally
    breast (its front: its face and front when front is "face", as on a robin), belly, cap (the top of its head),
    mask (a patch round its eye), wing, bar (a stripe along its wing), tail (else the wing's paint) and beak (else a
    detail), and stripe the color of a line through its eye (a blue tit's). pose "fly" raises its wings and tucks its
    legs; tail is "up" (cocked) or "down"; eyes "open" or "happy"."""
    T, P, E, C = frame(x, y, s, d, tilt)
    wing = c.get("wing", c["body"])
    if tail == "up":
        tl = [(-5, -10), (-10.6, -14.6), (-13.6, -16.8), (-15.8, -14.6), (-14.4, -11.4), (-6.4, -5.4)]
    else:
        tl = [(-5.4, -8.6), (-13.6, -6.4), (-15, -3.6), (-12.6, -2.6), (-5.4, -4.2)]
    p.add(blob(P(tl), 3), c.get("tail", wing))
    if pose == "fly":
        p.add(blob(P([(-1.6, -13.4), (-6, -19), (-11.6, -23.6), (-9.6, -19.4), (-6.6, -13.8), (-3.4, -10.4)]), 3), wing)
    body = E(0, -9, 8.6, 8)
    p.add(body, c["body"])
    if "breast" in c:
        if front == "face":
            pts = [(0.4, -18), (5, -17.8), (10, -13), (10.4, -4), (5.4, 0), (0.6, -1.4), (2.4, -6), (1.6, -10.6), (0.4, -14)]
        else:
            pts = [(1.6, -11.4), (7, -11.6), (10, -8), (9.6, -1), (4, 0.4), (0, -2), (0.8, -7)]
        p.add(blob(P(pts), 4), c["breast"], inside=body)
    if "belly" in c:
        p.add(E(1.4, -1.6, 6.4, 3.6), c["belly"], inside=body)
    if "cap" in c:
        p.add(E(2.6, -16.8, 6.6, 3.8, 8), c["cap"], inside=body)
    if "mask" in c:
        put(p, dict(E(5.6, -11.4, 3.4, 2.7, 10), **{"in": body}), c["mask"], 4.4 * s)
    if pose == "fly":
        wg = blob(P([(-1.8, -9), (-3.4, -15), (-4.6, -21.6), (-1.4, -24.4), (1.6, -19.6), (2.6, -12), (1.4, -8.4)]), 3)
    else:
        wg = blob(P([(0.6, -11.8), (-3.6, -12.4), (-8, -9.6), (-10.8, -5.6), (-6.4, -4.4), (-1.4, -5.6)]), 4)
    p.add(wg, wing)
    if "bar" in c:
        if pose == "fly":
            band = blob(P([(-3.2, -14), (-3.8, -19.6), (-1.8, -20), (-1, -14.4)]), 3)
        else:
            band = blob(P([(-1, -8.4), (-5, -9.6), (-8.6, -7.6), (-7.6, -6.4), (-4.6, -7.4), (-1, -6.8)]), 3)
        put(p, dict(band, **{"in": wg}), c["bar"], 1.6 * s)
    if "stripe" in c:
        p.dec(dict(curve(P([(8, -11.6), (4.6, -11.8), (0.6, -11), (-2.6, -9.6)]), 0.9 * s), **{"in": body}), c["stripe"])
    beak = polyp(P([(7.4, -12.4), (11.4, -10.8), (7.6, -9.2)]))
    if "beak" in c: put(p, beak, c["beak"], 3 * s)
    else: p.dec(beak, "#F0A030")
    if eyes == "happy":
        p.dec(line(flat(P(arc(5, -11.4, 1.5, 1.2, 200, 340, 8))), 0.45 * s), INK)
    else:
        p.dec(E(5, -11.8, 1.05, 1.3), INK)
        p.dec(C(4.6, -12.4, 0.42), WHITE)
        p.dec(C(5.4, -11.2, 0.18), WHITE)
    p.dec(E(4.4, -8.4, 1.5, 0.95), BLUSH)
    if pose != "fly" and legs:
        for a in (0.6, 3.6):
            p.dec(line(flat(P([(a, -1.4), (a, 0)])), 0.5 * s), legs)
            p.dec(line(flat(P([(a - 1.2, 0.2), (a, 0), (a + 1.4, 0.1)])), 0.45 * s), legs)


def hummingbird(p, x, y, s, c, d=1, tilt=0):
    """A hummingbird hovering, its body centred on (x, y), facing right (d=1) or left (d=-1), its long beak reaching
    about 21*s ahead and its wings spread up in a V about 24*s above it. c maps body, tail, belly, throat and wing."""
    T, P, E, C = frame(x, y, s, d, tilt)
    p.add(blob(P([(-4.4, 2.6), (-10.4, 7.2), (-12.4, 9.4), (-10.6, 10), (-11, 12.6), (-8.6, 12.4), (-7.6, 10.6), (-3, 5.4)]), 3), c["tail"])
    far = blob(P([(-1.2, -3.2), (-5, -8.4), (-10.6, -15), (-15.4, -19.6), (-13.4, -15.6), (-9.6, -9.4), (-4.6, -2.6)]), 3)
    p.add(far, c["wing"])
    body = E(0, 0, 7.4, 4.4, -32)
    p.add(body, c["body"])
    p.add(E(1.8, 2.8, 6.4, 2.8, -32), c["belly"], inside=body)
    head = C(6.2, -5.4, 4.3)
    p.add(head, c["body"])
    for part in (head, body):
        p.add(E(6.8, -1.8, 3.6, 2.8, -20), c["throat"], inside=part)
    near = blob(P([(-0.6, -3), (-2, -9), (-4.4, -16.4), (-6.4, -23.4), (-3.2, -20.6), (0.2, -13.6), (2.2, -4.2)]), 3)
    p.add(near, c["wing"])
    for wg, pts in [(near, [[(-1.4, -6), (-4.2, -18)], [(0.4, -6), (-2.2, -15)]]), (far, [[(-3.6, -4.6), (-12.4, -15.6)], [(-2.6, -6.2), (-9.4, -12.6)]])]:
        for q in pts:
            p.dec(dict(line(flat(P(q)), 0.3 * s), **{"in": wg}), "#9FB4E6")
    for q in [[(-11, 8), (-8, 5.4)], [(-9.6, 10.6), (-6.6, 7)]]:
        p.dec(line(flat(P(q)), 0.3 * s), "#2C7A5A")
    p.dec(line(flat(P([(9.8, -6.4), (16, -5.4), (21, -4.6)])), 0.85 * s), "#3E3A46")
    p.dec(E(7.4, -6.6, 1.05, 1.25), INK)
    p.dec(C(7.05, -7.15, 0.42), WHITE)
    p.dec(E(6.4, -3.6, 1.2, 0.75), BLUSH)
    for q in [[(-7, -24), (-9, -21)], [(-17, -19), (-17.6, -15.6)], [(-9.6, -25.4), (-12.2, -21.8)]]:
        p.dec(line(flat(P(q)), 0.35 * s), "#9FB4E6")


def trumpet(p, x, y, L, deg, petal, throat, cup=None, vein=None):
    """A trumpet flower growing from (x, y), L long, opening towards angle deg: a narrow tube flaring to a round,
    five-lobed mouth turned a little towards us, with a throat of another paint; cup is the paint of the little cup at
    its base and vein the color of the lines on its petals."""
    a = math.radians(deg)
    T = lambda u, v: (x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a))
    p.add(blob([T(0, -0.09 * L), T(0.4 * L, -0.11 * L), T(0.62 * L, -0.2 * L), T(0.8 * L, -0.34 * L), T(0.84 * L, 0),
                T(0.8 * L, 0.34 * L), T(0.62 * L, 0.2 * L), T(0.4 * L, 0.11 * L), T(0, 0.09 * L)], 4), petal)
    mouth = []
    for k in range(60):
        t = 2 * math.pi * k / 60
        r = 1 + 0.13 * abs(math.cos(2.5 * t)) ** 0.6
        mouth.append(T(0.84 * L + math.cos(t) * 0.22 * L * r, math.sin(t) * 0.42 * L * r))
    p.add(blob(mouth[::2], 3), petal)
    p.add(ell(*T(0.86 * L, 0), 0.1 * L, 0.2 * L, deg), throat)
    if vein:
        for k in range(5):
            t = 2 * math.pi * (k + 0.5) / 5
            p.dec(line([*T(0.84 * L + math.cos(t) * 0.12 * L, math.sin(t) * 0.24 * L),
                        *T(0.84 * L + math.cos(t) * 0.22 * L, math.sin(t) * 0.42 * L)], max(0.3, L * 0.022)), vein)
        p.dec(line([*T(0.12 * L, 0), *T(0.6 * L, 0)], max(0.3, L * 0.022)), vein)
    if cup:
        p.add(blob([T(-0.06 * L, -0.14 * L), T(0.16 * L, -0.16 * L), T(0.22 * L, 0), T(0.16 * L, 0.16 * L), T(-0.06 * L, 0.14 * L)], 3), cup)


def flake(p, cx, cy, R, col, deg=0):
    """A six-armed snowflake R in radius, each arm with a little V of branches; its parts share a paint, so it paints
    as one."""
    p.add(polyp([at(cx, cy, R * 0.34, deg + 30 + k * 60) for k in range(6)]), col)
    for k in range(6):
        a = deg - 90 + k * 60
        tip = at(cx, cy, R * 0.92, a)
        p.add(bar(cx, cy, *tip, R * 0.2), col)
        p.add(circ(*tip, R * 0.13), col)
        mx, my = at(cx, cy, R * 0.58, a)
        for sd in (-1, 1):
            p.add(bar(mx, my, *at(mx, my, R * 0.34, a + sd * 50), R * 0.16), col)


def snowy_branch(p, pts, widths, bark, snow, bumps=7):
    """A branch along pts, widths wide, with a bumpy cap of snow along its top."""
    br, mid = tube(pts, widths)
    p.add(br, bark)
    n = len(mid)
    top, cap = [], []
    for k, (x, y) in enumerate(mid):
        w = widths[min(int(k / n * len(widths)), len(widths) - 1)]
        cap.append((x, y - w * 0.15))
        top.append((x, y - w * 0.5 - w * 0.32 * (0.6 + 0.4 * math.sin(k / n * bumps * math.pi * 2))))
    p.add(polyp(top + cap[::-1]), snow)


# ---------- Little Robin ----------
p = Pic("robin", "Little Robin", 1, 20, 240)
sky = p.pal("#D6EEFF")
white = p.pal(WHITE)
brown = p.pal("#B07A4C")
dark = p.pal("#6E4A33")
red = p.pal("#F2603A")
cream = p.pal("#FFF1DC")
green = p.pal("#4FA85A")
p.add(rect(0, 0, 100, 100), sky)
for x, y, R, deg in [(15, 17, 11, 8), (85, 15, 9.5, -6)]:
    flake(p, x, y, R, white, deg)
for x, y, r in [(30, 8, 1.4), (8, 40, 1.2), (70, 6, 1.2), (60, 22, 1.0), (24, 34, 1.0), (76, 32, 1.2), (6, 66, 1.4), (94, 72, 1.2),
                (40, 4, 1.0), (96, 30, 1.0)]:
    p.dec(circ(x, y, r), WHITE)
snowy_branch(p, [(-4, 86), (30, 82), (60, 80), (104, 74)], [10, 9, 8, 7], dark, white)
for x, y, s_, deg in [(12, 90, 16, 30), (22, 93, 14, -20), (88, 82, 15, -30)]:
    p.add(leaf(x, y, s_, deg), green)
for x, y in [(15.6, 85.4), (21.4, 87.6), (84, 77.6)]:
    p.add(circ(x, y, 2.6), red)
ball_bird(p, 50, 79, 2.9, dict(body=brown, breast=red, belly=cream, wing=dark, tail=brown, beak=dark), front="face", legs="#8A5A3A")
pics.append(p)


# ---------- Nest of Eggs ----------
p = Pic("bird-nest", "Nest of Eggs", 2, 18, 240)
sky = p.pal("#DDF2FF")
white = p.pal(WHITE)
green = p.pal("#5DB84F")
bark = p.pal("#8B5A3C")
straw = p.pal("#E0B470")
blue = p.pal("#7FCBF2")
yel = p.pal("#FFD447")
orange = p.pal("#FF9A3C")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(12, 12, 9), yel)
for cx, cy, sc in [(70, 14, 1.2)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
br, _ = tube([(-4, 84), (30, 80), (64, 79), (104, 72)], [8, 7, 6.6, 6])
p.add(br, bark)
tw, _ = tube([(86, 75), (92, 66), (96, 58)], [3.4, 2.6, 2])
p.add(tw, bark)
for x, y, s_, deg in [(99, 51, 14, -70), (88, 62, 13, -20), (100, 66, 12, 40), (8, 76, 14, -40), (18, 90, 14, 30), (4, 92, 12, -20),
                      (42, 89, 13, 20), (80, 84, 13, -10)]:
    p.add(leaf(x, y, s_, deg), green)
# the nest: its dark hollow, the eggs, then its front
nx, ny = 64, 73
p.add(ell(nx, ny - 8, 17, 4.6), bark)
for ex, ey, deg in [(nx - 11, ny - 11.6, -14), (nx + 11, ny - 11.6, 14), (nx, ny - 13.6, 0)]:
    p.add(ell(ex, ey, 5, 6.8, deg), blue)
    for dx, dy in [(-1.6, -2.4), (1.2, -1), (-0.6, 1.2), (1.8, -3.4)]:
        p.dec(circ(ex + dx, ey + dy, 0.45), "#4C9CCB")
    p.dec(ell(ex - 1.6, ey - 2.4, 0.9, 1.4, -20), WHITE)
nest = blob([(nx - 20, ny - 9), (nx - 10, ny - 7.6), (nx, ny - 7.2), (nx + 10, ny - 7.6), (nx + 20, ny - 9), (nx + 18, ny), (nx + 10, ny + 5.6),
             (nx, ny + 7), (nx - 10, ny + 5.6), (nx - 18, ny)], 4)
p.add(nest, straw)
for k in range(6):
    y0 = ny - 5 + k * 2
    p.dec(dict(curve([(nx - 22, y0 + 2), (nx - 8, y0 - 1 + (k % 2)), (nx + 6, y0 + 1), (nx + 22, y0 - 1)], 0.5), **{"in": nest}), "#B5854A")
p.dec(line([nx - 21, ny - 8, nx - 25, ny - 12], 0.6), "#B5854A")
p.dec(line([nx + 19, ny - 8.6, nx + 24, ny - 11], 0.6), "#B5854A")
ball_bird(p, 25, 77, 1.85, dict(body=yel, belly=white, wing=orange, tail=yel, beak=orange), d=1)
pics.append(p)


# ---------- Hummingbird ----------
p = Pic("hummingbird", "Hummingbird", 3, 10.5, 480)
sky = p.pal("#CDEEFF", "#E6F7FF")
white = p.pal(WHITE)
green = p.pal("#35C28E", "#1E9470")
pink = p.pal("#F2358D")
wing = p.pal("#D2DEFF")
orange = p.pal("#FF8A3D")
yel = p.pal("#FFD447")
leafc = p.pal("#6CC04A")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 10, 0, 90, 0.05))
for cx, cy, sc in [(60, 34, 0.75), (8, 50, 0.6)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
# the vine along the top and down the right, its leaves and flowers
for pts in ([(-4, 4), (16, 9), (40, 5), (64, 9), (86, 4), (104, 6)], [(92, -4), (88, 20), (93, 42), (87, 64), (92, 84), (88, 104)]):
    vine, _ = tube(pts, [2.6] * len(pts), 6)
    p.add(vine, green + 1)
for x, y, s_, deg in [(6, 12, 11, 30), (26, 2, 10, -20), (48, 12, 10, 20), (72, 2, 10, -25), (80, 14, 9, 150), (98, 16, 10, -60),
                      (80, 30, 10, 200), (99, 36, 10, 30), (80, 62, 10, 160), (99, 58, 11, -20), (99, 80, 10, 30), (80, 94, 10, 200)]:
    p.add(leaf(x, y, s_, deg), leafc)
for x, y, L, deg, col in [(14, 8, 17, 100, orange), (36, 6, 15, 80, pink), (62, 8, 16, 95, orange),
                          (89, 28, 16, 160, pink), (89, 53, 19, 180, orange), (90, 76, 17, 195, pink)]:
    trumpet(p, x, y, L, deg, col, yel, cup=leafc, vein="#FFFFFF")
# big leaves and flowers growing up from below
for x0, y0, x1, y1, w in [(3, 106, -2, 70, 14), (12, 104, 26, 76, 11), (30, 104, 44, 84, 10), (64, 104, 58, 84, 10)]:
    p.add(leaf_shape(x0, y0, x1, y1, w, 0.08), leafc)
for x, y, L, deg, col in [(12, 100, 16, -100, pink), (24, 102, 14, -60, orange), (52, 104, 15, -85, pink), (74, 104, 14, -110, orange)]:
    trumpet(p, x, y, L, deg, col, yel, cup=green + 1, vein="#FFFFFF")
hummingbird(p, 35, 57, 1.8, dict(body=green, tail=green + 1, belly=white, throat=pink, wing=wing), d=1, tilt=8)
pics.append(p)


def penguin(p, x, y, s, c, bow=None, look=0):
    """A grown-up penguin standing with its feet at (x, y), facing us, about 34*s tall: a dark back and head, a white
    front that turns pale yellow at the top, golden patches by its ears and flippers out at its sides. c maps body,
    flipper, belly, chest, ear, beak (also its feet); bow is (paint, knot paint): a bow on its head. look moves its eyes
    sideways."""
    T, P, E, C = frame(x, y, s)
    for sx in (-1, 1):
        p.add(E(sx * 9.4, -13.6, 2.6, 7.4, -sx * 22), c["flipper"])
    body = blob(P([(0, -24), (6.6, -21.6), (9.6, -14), (10, -6), (7.6, -0.6), (0, 0.4), (-7.6, -0.6), (-10, -6), (-9.6, -14), (-6.6, -21.6)]), 4)
    p.add(body, c["body"])
    p.add(C(0, -27, 7.4), c["body"])
    belly = E(0, -12, 7.4, 10.2)
    p.add(belly, c["belly"], inside=body)
    p.add(E(0, -22, 8, 4.6), c["chest"], inside=belly)
    for sx in (-1, 1):
        p.add(blob(P([(sx * 5.4, -28), (sx * 7.4, -26.4), (sx * 7.6, -22.6), (sx * 6.2, -19.6), (sx * 5, -21.6), (sx * 5.6, -24.6)]), 3), c["ear"])
    for sx in (-1, 1):
        p.add(E(sx * 3.3, -0.6, 3.8, 1.7, sx * 8), c["beak"])
    p.dec(line(flat(P([(0, -1.6), (0, 0.6)])), 0.3 * s), "#C8641E")
    put(p, polyp(P([(-2.2, -26.4), (2.2, -26.4), (0, -22.8)])), c["beak"], 2.6 * s)
    for sx in (-1, 1):
        ex, ey = sx * 3.2 + look, -29
        p.dec(E(ex, ey, 1.9, 2.3), WHITE)
        p.dec(E(ex + 0.25 + look * 0.3, ey + 0.3, 1.25, 1.6), INK)
        p.dec(C(ex - 0.2 + look * 0.3, ey - 0.4, 0.5), WHITE)
        p.dec(E(sx * 4.8, -25.2, 1.4, 0.85), BLUSH)
    if bow:
        col, knot = bow
        bx, by = 4.4, -33
        for sx in (-1, 1):
            p.add(blob(P([(bx, by), (bx + sx * 4, by - 2.6), (bx + sx * 4.4, by + 1.8)]), 2), col)
        put(p, C(bx, by - 0.2, 1.3), knot, 2.6 * s)


def chick_penguin(p, x, y, s, c):
    """A fluffy penguin chick standing with its feet at (x, y), facing us, about 23*s tall: grey down, a dark cap and
    a white mask round its eyes. c maps down, flipper, cap, mask and feet."""
    T, P, E, C = frame(x, y, s)
    for sx in (-1, 1):
        p.add(E(sx * 6.8, -7.4, 1.9, 4.2, -sx * 28), c["flipper"])
    pts = []
    for k in range(28):
        a = math.radians(k * 360 / 28)
        r = 1.0 if k % 2 == 0 else 0.93
        pts.append((math.cos(a) * 7.4 * r, -7.6 + math.sin(a) * 7.6 * r))
    p.add(blob(P(pts), 3), c["down"])
    hd = []
    for k in range(24):
        a = math.radians(k * 360 / 24)
        r = 1.0 if k % 2 == 0 else 0.94
        hd.append((math.cos(a) * 6.6 * r, -16.4 + math.sin(a) * 6.2 * r))
    head = blob(P(hd), 3)
    p.add(head, c["cap"])
    p.add(blob(P([(-5.8, -16), (-3.8, -19.6), (0, -18.4), (3.8, -19.6), (5.8, -16), (4.4, -12.4), (0, -11), (-4.4, -12.4)]), 4), c["mask"], inside=head)
    for sx in (-1, 1):
        p.add(E(sx * 2.8, -0.5, 2.6, 1.3, sx * 8), c["feet"])
        p.dec(E(sx * 2.4, -16, 1.35, 1.7), INK)
        p.dec(C(sx * 2.4 - 0.4, -16.6, 0.5), WHITE)
        p.dec(E(sx * 4.2, -13.2, 1.1, 0.7), BLUSH)
    p.dec(polyp(P([(-1, -14.2), (1, -14.2), (0, -12.6)])), "#3E3A46")


def fish(p, x, y, s, deg, body, fin, d=1):
    """A little round fish about 16*s long, centred on (x, y), facing right (d=1) or left (d=-1), turned by deg."""
    T, P, E, C = frame(x, y, s, d, deg)
    p.add(blob(P([(-5, 0), (-10.4, -4.6), (-9.4, 0), (-10.4, 4.6)]), 2), fin)
    p.add(blob(P([(-1.6, -3.2), (1, -6.4), (3.4, -3)]), 2), fin)
    p.add(E(0, 0, 6.6, 4.2), body)
    for a in (-2, 0.6):
        p.dec(dict(line(flat(P(arc(a, 0, 1.6, 3.6, -70, 70, 6))), 0.4 * s), **{"in": E(0, 0, 6.6, 4.2)}), WHITE)
    p.dec(C(3.6, -1, 1.05), INK)
    p.dec(C(3.3, -1.4, 0.4), WHITE)
    p.dec(line(flat(P(arc(4.4, 1.2, 1.2, 0.8, 20, 150, 6))), 0.35 * s), INK)


# ---------- Penguin Family ----------
p = Pic("penguin-family", "Penguin Family", 4, 9, 480)
sky = p.pal("#E6F5FF", "#CFEBFB")
sun = p.pal("#FFF1B0")
white = p.pal(WHITE)
ice = p.pal("#CFEAF7", "#A6D5EE")
sea = p.pal("#86D3F2", "#55B4E8", "#3A90D6")
navy = p.pal("#2F3654")
flip = p.pal("#4C5785")
gold = p.pal("#FFB52E")
orange = p.pal("#FF8A3D")
grey = p.pal("#B9C0CE")
grey2 = p.pal("#8E97AB")
pink = p.pal("#FF7FA6")
p.add(rect(0, 0, 100, 52), band=bline(sky, 2, 0, 4, 0, 46, 0.04))
p.add(circ(22, 15, 7.5), sun)
for cx, cy, sc in [(48, 12, 0.8), (8, 34, 0.6)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
# the icebergs, with blue shadows on their faces
berg = polyp([(54, 50), (60, 34), (66, 28), (72, 16), (78, 10), (84, 18), (90, 22), (96, 34), (104, 40), (104, 50)])
p.add(berg, white)
for pts, col in [([(78, 10), (84, 18), (80, 30), (84, 50), (74, 50), (76, 30)], ice), ([(90, 22), (96, 34), (104, 40), (104, 50), (94, 50), (96, 40)], ice + 1),
                 ([(60, 34), (66, 28), (64, 40), (66, 50), (56, 50)], ice)]:
    p.add(polyp(pts), col, inside=berg)
berg2 = polyp([(-4, 50), (-4, 38), (6, 33), (14, 36), (22, 44), (26, 50)])
p.add(berg2, white)
p.add(polyp([(6, 33), (14, 36), (10, 42), (14, 50), (4, 50)]), ice, inside=berg2)
# the sea
p.add(rect(0, 50, 100, 50), band=bline(sea, 3, 0, 52, 0, 98, 0.05))
for x, y, w in [(38, 56, 6), (12, 62, 5), (66, 60, 5), (90, 96, 6), (46, 96, 5), (8, 96, 4), (88, 58, 4)]:
    p.dec(curve([(x - w, y), (x - w / 2, y - 0.8), (x, y), (x + w / 2, y - 0.8), (x + w, y)], 0.45), WHITE)
# the little floe and the fish jumping by it
small = blob([(72, 86), (80, 83), (92, 83.4), (99, 86.4), (92, 89), (80, 89.4)], 4)
p.add(blob([(72, 86), (99, 86.4), (98, 91), (90, 93), (80, 93), (73, 90.6)], 4), ice + 1)
p.add(small, white)
fish(p, 84, 60.6, 1.15, -40, pink, gold)
for x, y, r, deg in [(73, 71.6, 1.6, -30), (77, 68.4, 1.3, -10), (70.6, 67.6, 1.2, -45), (88, 73, 1.5, 30), (91.6, 69.4, 1.2, 40)]:
    p.add(blob([at(x, y, r * 2.2, deg - 90), at(x, y, r, deg), at(x, y, r, deg + 90), at(x, y, r, deg + 180)], 3), white)
p.dec(ell(80, 76.4, 7, 1.7), WHITE)
p.dec(ell(80, 76.4, 3.6, 0.9), WHITE)
# the big floe the family stands on
p.add(blob([(1, 80), (8, 92), (30, 94), (52, 93), (64, 88), (68, 81), (40, 84)], 4), ice + 1)
floe = blob([(1, 78), (10, 72.4), (30, 70.6), (52, 71), (66, 74.6), (68, 80), (56, 85.4), (30, 86.6), (8, 85)], 4)
p.add(floe, white)
p.dec(curve([(8, 79), (20, 81.6), (30, 82)], 0.4), "#A6D5EE")
penguin(p, 18.6, 79, 1.25, dict(body=navy, flipper=flip, belly=white, chest=sun, ear=gold, beak=orange), look=0.6)
penguin(p, 54.6, 80, 1.1, dict(body=navy, flipper=flip, belly=white, chest=sun, ear=gold, beak=orange), bow=(pink, gold), look=-0.6)
chick_penguin(p, 36.6, 84, 1.0, dict(down=grey, flipper=grey2, cap=navy, mask=white, feet=grey2))
pics.append(p)


def woodpecker(p, x, y, s, c, d=1):
    """A spotted woodpecker clinging upright to a tree trunk, its feet at (x, y) on the bark and its front to the
    tree, facing right (d=1) or left (d=-1), its stiff tail braced below; about 26*s tall. c maps back (its back,
    wing, tail and cap), white (its face, front and the patch on its wing) and red (the patch on its neck and under
    its tail), and optionally beak."""
    T, P, E, C = frame(x, y, s, d)
    p.add(blob(P([(-3.4, 0.6), (-2.4, 9.4), (-0.6, 10.6), (0.4, 9), (0.2, 1)]), 3), c["back"])
    body = E(-3.2, -5.6, 4.4, 7.6, 6)
    p.add(body, c["back"])
    p.add(E(-0.6, -5.4, 2.6, 7, 6), c["white"], inside=body)
    p.add(E(-1, 0.4, 2.6, 2.6), c["red"], inside=body)
    put(p, E(-5, -7.6, 1.5, 3.4, 4), c["white"], 2.6 * s)
    for a, b in [(-5.6, -2.4), (-4.2, -1), (-6, 0), (-4.6, 1.6)]:
        p.dec(C(a, b, 0.5), WHITE)
    head = C(-1.6, -14.6, 4.6)
    p.add(head, c["white"])
    p.add(E(-1.6, -18, 5, 2.8, 6), c["back"], inside=head)
    put(p, dict(E(-5.6, -15.2, 2, 2.6), **{"in": head}), c["red"], 2.4 * s)
    p.dec(curve(P([(2.2, -12.6), (-1.4, -12), (-3.6, -10.4)]), 0.8 * s), p.colors[c["back"] - 1])
    beak = polyp(P([(2.2, -15.8), (8.4, -14.6), (2.4, -13.4)]))
    if "beak" in c: put(p, beak, c["beak"], 2.4 * s)
    else: p.dec(beak, "#4A4A55")
    p.dec(E(0.4, -15.2, 0.95, 1.15), INK)
    p.dec(C(0.1, -15.7, 0.38), WHITE)
    p.dec(E(0.4, -12.4, 1.1, 0.7), BLUSH)
    for b in (-3.4, -0.4):
        p.dec(line(flat(P([(0.8, b), (2.6, b - 0.6), (3.4, b + 0.6)])), 0.45 * s), "#6B6B78")


# ---------- Bird Feeder ----------
p = Pic("bird-feeder", "Bird Feeder", 5, 8, 600)
sky = p.pal("#BFE6FF", "#D6F0FF", "#EAF8FF")
white = p.pal(WHITE)
yel = p.pal("#FFD447")
crown = p.pal("#5DAE4E", "#7CC46A")
bark = p.pal("#9A6B4A", "#7E5236")
hedge = p.pal("#3F8F4A", "#58A856")
lawn = p.pal("#A8E07E", "#8FD36B")
wood = p.pal("#E8C089", "#C99560")
red = p.pal("#E04848")
glass = p.pal("#DDF2FA")
seed = p.pal("#E2BC72")
teal = p.pal("#3FA7A0")
grey = p.pal("#B3B8C2")
brown = p.pal("#B07A4C")
orange = p.pal("#FF7A3D")
cream = p.pal("#FFF1DC")
blue = p.pal("#3F8FE0")
dark = p.pal("#3A3A48")
buff = p.pal("#E6C9A0")
fur = p.pal("#E8823A", "#F2A04E")
pink = p.pal("#FF8FB8")
purple = p.pal("#B98CF0")
p.add(rect(0, 0, 100, 62), band=bline(sky, 3, 0, 4, 0, 56, 0.04))
p.add(circ(90, 10, 6.5), yel)
for cx, cy, sc in [(62, 10, 0.85)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
for x, y, w in [(74, 22, 2), (80, 18, 1.6)]:
    p.dec(line(flat(arc(x - w, y, w, w * 0.7, 200, 340, 6) + arc(x + w, y, w, w * 0.7, 200, 340, 6)), 0.45), "#5A6A8A")
# the hedge and the lawn
hd = [(-4, 76)] + [(x, 54 + 2.4 * math.sin(x * 0.45) + (2 if (x // 7) % 2 else 0)) for x in range(-4, 108, 4)] + [(104, 76)]
p.add(blob(hd, 3), band=bline(hedge, 2, 0, 52, 0, 74, 0.05))
for x, y in [(30, 64), (44, 68), (58, 62), (96, 64), (36, 72), (88, 70)]:
    p.dec(curve([(x - 3, y), (x, y - 1.6), (x + 3, y)], 0.45), "#2F7A3C")
p.add(blob([(-4, 76), (30, 73), (60, 74.6), (104, 72), (104, 104), (-4, 104)], 4), band=bline(lawn, 2, 0, 74, 0, 100, 0.05))
# the tree, its branch and the woodpecker
p.add(blob([(-4, 96), (3, 93), (7, 86), (8.6, 40), (9.4, 10), (21, 10), (20.6, 40), (22, 86), (27, 93), (34, 96), (-4, 98)], 3), band=bline(bark, 2, 8, 0, 24, 0))
for x0, y0, x1, y1 in [(12, 72, 12.6, 58), (16, 44, 15.4, 32), (12, 88, 12.4, 80)]:
    p.dec(curve([(x0, y0), ((x0 + x1) / 2 + 0.8, (y0 + y1) / 2), (x1, y1)], 0.5), "#5A3A28")
br, _ = tube([(18, 25), (30, 22.4), (46, 21.4), (58, 18)], [5.2, 4, 3.2, 2.4])
p.add(br, bark + 1)
for x, y, r in [(4, 6, 12), (18, -2, 11), (32, 5, 10), (12, 18, 9), (-2, 22, 8), (24, 14, 7), (44, 1, 8)]:
    p.add(circ(x, y, r), band=bradial(crown, 2, x - r * 0.3, y - r * 0.35, r * 0.5, r * 1.2))
for x, y, s_, deg, c in [(58, 15, 7, -40, crown + 1), (55, 22, 6, 40, crown), (62, 19, 6, 10, crown)]:
    p.add(leaf(x, y, s_, deg), c)
woodpecker(p, 23, 63, 0.74, dict(back=dark, white=white, red=red), d=-1)
# the hanging feeder: a chain, its lid, the glass tube of seed, perches and a base
fx, ft, fb = 44, 30, 66
p.dec(line([fx, 21.4, fx, ft], 0.4), "#6B6B78")
p.dec({"ring": [fx, 22.4, 1.2, 0.4]}, "#6B6B78")
p.add(rect(fx - 4.4, ft + 2, 8.8, fb - ft - 3), glass)
p.add(rect(fx - 4.4, 42, 8.8, fb - 43), seed)
for k in range(18):
    p.dec(ell(fx - 2.8 + (k * 2.3) % 5.8, 44 + (k * 3.7) % 19, 0.6, 0.35, 30), "#B88A44")
p.dec(line([fx + 2.6, ft + 3, fx + 2.6, 40], 0.6), WHITE)
p.add(blob([(fx - 6, ft + 2.6), (fx - 4.4, ft - 1.2), (fx, ft - 2.8), (fx + 4.4, ft - 1.2), (fx + 6, ft + 2.6)], 3), teal)
p.add(rect(fx - 6, fb - 2, 12, 3.2), teal)
for py in (47, 59):
    p.add(rect(fx - 13, py, 26, 1.6), grey)
    for sx in (-1, 1):
        p.dec(circ(fx + sx * 3.4, py - 1.7, 1), "#6B6B78")
# the bird table, with its roof and seed
tx = 82
p.add(polyp([(tx - 7, 97), (tx - 2, 92), (tx + 2, 92), (tx + 7, 97)]), wood + 1)
p.add(rect(tx - 2, 58, 4, 36), wood + 1)
for x in (tx - 15, tx + 12.8):
    p.add(rect(x, 41, 2.2, 13), wood + 1)
p.add(polyp([(tx - 21, 45), (tx, 31), (tx + 21, 45), (tx + 19, 47), (tx, 35), (tx - 19, 47)]), red)
p.add(polyp([(tx - 15, 44), (tx, 34.6), (tx + 15, 44)]), wood)
p.add(rect(tx - 18, 56.6, 36, 3.4), wood)
p.add(rect(tx - 18, 54, 36, 2.6), wood + 1)
for x0, x1 in [(tx - 6, tx + 3), (tx + 8, tx + 16)]:
    p.add(blob([(x0, 54.4), (x0 + 2, 52.4), ((x0 + x1) / 2, 51.6), (x1 - 2, 52.4), (x1, 54.4)], 3), seed)
for x, y in [(tx - 3, 52.8), (tx, 53.2), (tx + 10, 53), (tx + 12.4, 53.2), (tx + 14, 53.6)]:
    p.dec(ell(x, y, 0.55, 0.32, 20), "#B88A44")
for k in range(8):
    p.dec(line([tx - 18 + k * 5.1, 57, tx - 18 + k * 5.1, 60], 0.35), "#B88A5A")
for x, y in [(tx + 6, 95), (tx + 9, 96.4), (tx + 4, 97.2), (tx + 11, 94.8)]:
    p.dec(ell(x, y, 0.6, 0.35, 20), "#B88A44")
# the birds: blue tits and a goldfinch at the feeder, a robin and sparrows on the table
ball_bird(p, fx - 10, 47, 0.6, dict(body=white, breast=yel, cap=blue, wing=blue, tail=blue, stripe="#2E3A66"), tail="down")
ball_bird(p, fx + 10, 47, 0.6, dict(body=buff, mask=red, cap=dark, wing=dark, tail=dark, bar=yel), d=-1, tail="down")
ball_bird(p, fx + 10, 59, 0.6, dict(body=white, breast=yel, cap=blue, wing=blue, tail=blue, stripe="#2E3A66"), d=-1, tail="down")
ball_bird(p, tx - 11, 54, 0.64, dict(body=brown, breast=orange, belly=cream, wing=bark + 1, tail=brown), front="face")
ball_bird(p, tx + 7, 54, 0.58, dict(body=brown, breast=grey, belly=cream, cap=grey, wing=bark + 1, tail=brown), d=-1, tail="down")
ball_bird(p, tx + 1.4, 31.6, 0.52, dict(body=brown, breast=grey, belly=cream, cap=grey, wing=bark + 1, tail=brown), d=1, eyes="happy")
squirrel(p, 91, 98, 0.5, dict(fur=fur, tail=fur + 1, light=cream, line="#B5521A"), d=-1, nut=False)
# flowers along the front
for k, c in enumerate([pink, purple, pink, purple]):
    tulip(p, 35 + k * 6.8, 88 + k % 2 * 1.6, 0.9, c, crown, 102)
for x, y, c in [(29, 95, white), (62, 96, white), (67, 89, yel)]:
    daisy(p, x, y, 2.4, c, yel if c != yel else orange)
butterfly(p, 72, 80, 0.4, pink, purple, dark)
pics.append(p)


def macaw(p, x, y, s, c, d=1):
    """A macaw perched with its feet at (x, y), facing right (d=1) or left (d=-1), its long tail hanging below; about
    26*s tall above its feet and 20*s of tail below. c maps body (its head and back), wing, tail, face (the bare
    patch round its eye), beak and jaw, and optionally breast (its front), band (a stripe across its wing), tip (the
    long feathers at the end of its wing) and tail2 (the second tail feather)."""
    T, P, E, C = frame(x, y, s, d)
    t2, _ = tube(P([(-2.6, -3), (-4, 6), (-5.4, 13), (-6.8, 19.6)]), [3 * s, 2.8 * s, 2 * s, 0.8 * s])
    p.add(t2, c.get("tail2", c["tail"]))
    t1, _ = tube(P([(-1, -3), (-1.8, 6), (-2.8, 14), (-3.6, 21)]), [3.4 * s, 3.2 * s, 2.4 * s, 0.8 * s])
    p.add(t1, c["tail"])
    body = E(0, -9.6, 5.2, 8.4, 14)
    p.add(body, c["body"])
    if "breast" in c:
        p.add(E(3.2, -8, 3.8, 8.8, 14), c["breast"], inside=body)
    head = C(2.2, -19.4, 4.8)
    p.add(head, c["body"])
    wing = blob(P([(1.6, -15), (-2.2, -15.4), (-5, -11), (-6, -4), (-5.6, 2), (-3.4, 3.6), (-1.4, -2), (1.4, -8)]), 4)
    p.add(wing, c["wing"])
    if "band" in c:
        p.add(blob(P([(-6, -9.4), (-2, -8.6), (2, -10.6), (1, -6.4), (-2.6, -4.2), (-6.4, -5)]), 3), c["band"], inside=wing)
    if "tip" in c:
        p.add(blob(P([(-7, -4.2), (-2.4, -3.4), (0, -5.4), (-1.4, 2), (-3.4, 4), (-6.4, 3)]), 3), c["tip"], inside=wing)
    p.add(E(3.8, -19.6, 2.8, 2.4, 10), c["face"], inside=head)
    for k in range(3):
        p.dec(dict(line(flat(P([(2.4 + k * 0.9, -18.4 + k * 0.2), (3.4 + k * 0.9, -17.6 + k * 0.2)])), 0.25 * s), **{"in": head}), "#C9B8A8")
    p.add(blob(P([(5.2, -22.8), (7.8, -22.4), (9.6, -19.8), (9.2, -16.2), (8, -14.8), (7.4, -17), (6.4, -18.8), (5, -19)]), 3), c["beak"])
    p.add(blob(P([(5, -18.4), (6.8, -18.2), (7.2, -16.2), (5.8, -15.6), (4.8, -16.4)]), 3), c["jaw"])
    p.dec(E(4, -20, 0.95, 1.1), INK)
    p.dec(C(3.7, -20.4, 0.36), WHITE)
    p.dec(E(3.2, -16.8, 1.2, 0.7), BLUSH)
    for a in (0.4, 2.6):
        p.dec(line(flat(P([(a, -1.6), (a + 0.2, 0.4), (a + 1.4, 0.8)])), 0.5 * s), "#5A5A66")


def paradise_bird(p, x, y, s, c, d=1):
    """A bird of paradise perched with its feet at (x, y), facing right (d=1) or left (d=-1): a little brown bird with a
    golden head and an emerald throat, a fountain of long golden plumes spilling back from under its wings, and two
    curly tail wires; about 15*s tall and 30*s long with its plumes. c maps body, wing, head, throat and plume (and
    plume + 1, a second shade); wire is the color of its tail wires and barb of the lines on its plumes."""
    T, P, E, C = frame(x, y, s, d)
    for k, deg in enumerate([212, 198, 184, 170, 156, 142, 128]):
        L = 25 - abs(k - 3) * 2
        pts = [(-1.6, -6.4)]
        for i in range(1, 5):
            a = math.radians(deg - i * 10)
            px, py = pts[-1]
            pts.append((px + math.cos(a) * L / 4, py + math.sin(a) * L / 4))
        pl, mid = tube(P(pts), [1.6 * s, 2.6 * s, 2.6 * s, 2 * s, 0.6 * s], 5)
        p.add(pl, c["plume"] + (k % 2))
        for i in range(4, len(mid) - 3, 3):
            (ax, ay), (bx, by) = mid[i - 1], mid[i + 1]
            ang = math.degrees(math.atan2(by - ay, bx - ax))
            for sd in (-1, 1):
                p.dec(line([*mid[i], *at(*mid[i], 1.2 * s, ang + sd * 140)], 0.22 * s), c["barb"])
    for q in ([(-2, -4), (-5, 4), (-8, 12), (-7, 17), (-4.6, 16.4), (-5.4, 14.6)], [(-1, -4), (-2, 5), (-2, 13), (0.4, 17.4), (2.4, 16), (1, 14.6)]):
        p.dec(curve(P(q), 0.35 * s), c["wire"])
    body = E(0, -7.6, 4.4, 5.6, 14)
    p.add(body, c["body"])
    p.add(E(-1.6, -7.4, 3, 4.4, 26), c["wing"])
    head = C(2.4, -14.4, 3.6)
    p.add(head, c["head"])
    for part in (head, body):
        p.add(E(4.4, -11.6, 2.6, 2.4, 10), c["throat"], inside=part)
    p.dec(polyp(P([(5.4, -15.2), (8.2, -14), (5.6, -13)])), "#9FB4CC")
    p.dec(E(3.6, -15, 0.85, 1), INK)
    p.dec(C(3.35, -15.35, 0.32), WHITE)
    p.dec(E(2.6, -12.6, 0.9, 0.55), BLUSH)
    for a in (-0.4, 1.6):
        p.dec(line(flat(P([(a, -2.2), (a, 0), (a + 1, 0.4)])), 0.4 * s), "#5A5A66")


def heliconia(p, x, y, s, n, bract, tip, stem):
    """A heliconia growing up from (x, y): a stem with n red boat-shaped bracts in turn to each side, pointing up and
    out, each tipped in another paint; about 5*s a bract."""
    top = y - 2 - n * 4.4 * s
    p.add(bar(x, y, x, top, 1.3 * s), stem)
    for k in range(n):
        sd = 1 if k % 2 == 0 else -1
        cy = y - 3 - k * 4.4 * s
        tipp = (x + sd * 6.4 * s, cy - 4.6 * s)
        shape = blob([(x, cy + 1.4 * s), (x + sd * 3 * s, cy + 0.8 * s), (x + sd * 5.6 * s, cy - 1.6 * s), tipp, (x + sd * 3.2 * s, cy - 2.2 * s),
                      (x, cy - 1.6 * s)], 3)
        p.add(shape, bract)
        put(p, dict(circ(*tipp, 2.2 * s), **{"in": shape}), tip, 2 * s)


def big_leaf(p, x0, y0, x1, y1, w, col, vein, bend=0.0, n=4):
    """A big pointed jungle leaf from its stalk at (x0, y0) to its tip at (x1, y1), w wide, with veins."""
    p.add(leaf_shape(x0, y0, x1, y1, w, bend), col)
    leaf_veins(p, x0, y0, x1, y1, w, vein, max(0.35, w * 0.03), bend, n)


# ---------- Rainforest Birds ----------
p = Pic("rainforest-birds", "Rainforest Birds", 6, 6.2, 800)
mist = p.pal("#E6F8EE", "#CDEFDF", "#B4E4CF")
far = p.pal("#94D2A2", "#76BE88")
rock = p.pal("#B9AC9E", "#9A8C80", "#7C7068")
fall = p.pal("#F2FBFF", "#C4EBFA", "#92D6F4")
pool = p.pal("#62BDE8", "#3F9DD8")
white = p.pal(WHITE)
bark = p.pal("#8B5A3C", "#6E4530")
leafc = p.pal("#2E8B57", "#3FA66A", "#62C27A")
vine = p.pal("#4F9A3A")
red = p.pal("#E8343A")
yel = p.pal("#FFD447")
orange = p.pal("#FF9A3C", "#FFC46A")
blue = p.pal("#2F7FE0")
sky = p.pal("#4FB8F2")
gold = p.pal("#FFC02E")
dark = p.pal("#3A3A48")
cream = p.pal("#F4E8D4")
pink = p.pal("#FF6F9A")
purple = p.pal("#A877E8")
teal = p.pal("#22BFB4")
lime = p.pal("#A8E04A")
emerald = p.pal("#1FAF7A")
brown = p.pal("#8A5634")
wingc = p.pal("#D2DEFF")
moss = p.pal("#B5D98A")
p.add(rect(0, 0, 100, 70), band=bline(mist, 3, 0, 0, 0, 26, 0.04))
# the far forest, the cliff and its waterfall, and the pool
for k, (y0, step, r0) in enumerate([(30, 9, 8), (40, 8, 7)]):
    for j, x in enumerate(range(-4 + k * 4, 108, step)):
        p.add(circ(x, y0 - (j * 5) % 7 * 0.8, r0 + (j * 3) % 4 * 0.8), far + k)
p.add(rect(0, 40, 100, 30), far + 1)
cliff = blob([(26, 70), (30, 40), (32, 24), (40, 17), (50, 15.6), (60, 17), (68, 24), (70, 40), (74, 70)], 3)
p.add(cliff, band=bline(rock, 3, 0, 18, 0, 66, 0.06))
for pts in ([(34, 34), (35.4, 38), (35, 42)], [(66, 30), (67.2, 34), (66.6, 38)], [(36, 50), (37.2, 54), (36.8, 58)], [(65, 58), (66, 61), (65.6, 64)]):
    p.dec(curve(pts, 0.45), "#857870")
water = blob([(42, 18), (50, 17), (58, 18), (59, 40), (61, 66), (50, 67), (39, 66), (41, 40)], 3)
p.add(water, band=bline(fall, 3, 40, 0, 60, 0, 0.12))
for x in (44, 47.4, 52, 55.6):
    p.dec(dict(curve([(x, 19), (x + 0.3, 36), (x + (x - 50) * 0.08, 64)], 0.5), **{"in": water}), WHITE)
for x, y, r in [(26, 14, 5), (33, 17, 5), (40, 15.6, 4.4), (60, 15.6, 4.4), (67, 17, 5), (74, 14, 5)]:
    p.add(circ(x, y, r), leafc + 2)
p.add(blob([(-4, 72), (20, 68), (50, 69), (80, 68), (104, 71), (104, 104), (-4, 104)], 4), moss)
pl = blob([(18, 72), (30, 65), (50, 64), (70, 65), (84, 72), (70, 80), (50, 82), (30, 80)], 4)
p.add(pl, band=bline(pool, 2, 0, 66, 0, 80))
for x, y, r in [(41, 66, 3), (45.6, 64.6, 3.4), (50, 66, 3.6), (54.6, 64.6, 3.4), (59, 66, 3)]:
    p.add(circ(x, y, r), white)
for x, y, w in [(32, 72, 4), (66, 73, 4), (48, 76, 5), (40, 71, 2.6), (60, 70, 2.6)]:
    p.dec(curve([(x - w, y), (x - w / 2, y - 0.7), (x, y), (x + w / 2, y - 0.7), (x + w, y)], 0.4), WHITE)
for x, y, rx, ry in [(28, 70, 4, 2.4), (73, 71, 4.4, 2.6)]:
    p.add(ell(x, y, rx, ry), rock + 1)
    p.add(ell(x - rx * 0.2, y - ry * 0.35, rx * 0.65, ry * 0.5), rock)
# the big trees at the sides, their branches and vines
for x0, x1 in [(-4, 13), (87, 104)]:
    p.add(blob([(x0 - 2, 104), (x0, 90), (x0 + 1, -4), (x1 - 1, -4), (x1, 90), (x1 + 2, 104)], 3), band=bline(bark, 2, x0, 0, x1, 0))
for x0, y0, x1, y1 in [(6, 50, 6.6, 36), (8, 80, 7.4, 66), (94, 60, 93.4, 46), (92, 90, 92.6, 78), (5, 16, 5.6, 6)]:
    p.dec(curve([(x0, y0), ((x0 + x1) / 2 + 0.8, (y0 + y1) / 2), (x1, y1)], 0.5), "#5A3A28")
for pts, ws in [([(10, 31), (24, 30), (38, 28.6), (46, 26)], [4.6, 3.8, 3, 2.2]), ([(90, 47), (80, 46.6), (68, 47), (60, 45)], [4.6, 3.8, 3, 2.2]),
                ([(10, 63), (20, 61.6), (30, 60), (36, 57)], [4.2, 3.4, 2.8, 2]), ([(90, 66), (84, 65.2), (78, 63.4)], [3.4, 2.6, 1.8])]:
    br, _ = tube(pts, ws)
    p.add(br, bark + 1)
for x, y0, y1, ph in [(18, -2, 22, 0), (62, -2, 34, 1), (80, -2, 26, 2), (28, -2, 14, 3)]:
    pts = [(x + 1.6 * math.sin(ph + k * 1.3), y0 + (y1 - y0) * k / 5) for k in range(6)]
    v, mid = tube(pts, [1.3] * 6, 5)
    p.add(v, vine)
    for k in range(3, len(mid) - 2, 6):
        lx, ly = mid[k]
        p.add(leaf(lx + 2.4 * (1 if k % 12 else -1), ly, 4.6, 20 if k % 12 else -20), leafc + 1)
# the canopy across the top
for x, y, r in [(-2, 2, 9), (10, -2, 9), (88, -2, 9), (100, 4, 9), (50, -4, 7), (36, -2, 6), (66, -2, 6)]:
    p.add(circ(x, y, r), band=bradial(leafc, 2, x, y + r, r * 0.4, r * 1.2))
# the birds in the trees: macaws up on the left, toucans on the right, a bird of paradise below
macaw(p, 20.4, 29.4, 0.84, dict(body=red, wing=blue, band=yel, tip=sky, tail=red, tail2=blue, face=white, beak=cream, jaw=dark))
macaw(p, 33.4, 28.4, 0.8, dict(body=sky, breast=gold, wing=blue, tail=blue, tail2=gold, face=white, beak=dark, jaw=dark))
toucan(p, 82, 46.4, 1.2, dict(body=dark, chest=yel, beak=orange, tip=red, tail=dark), d=-1)
toucan(p, 69, 46.4, 1.1, dict(body=dark, chest=white, beak=orange + 1, tip=lime, tail=dark), d=-1)
paradise_bird(p, 27, 61.4, 1.0, dict(body=brown, wing=bark + 1, head=yel, throat=emerald, plume=orange, wire="#3A3A48", barb="#E07A1E"))
# big leaves and flowers in front
for args in [(0, 104, -2, 70, 14, leafc, 0.1), (8, 104, 26, 78, 12, leafc + 1, -0.1), (24, 104, 40, 84, 11, leafc + 2, 0.06),
             (100, 104, 102, 70, 14, leafc, -0.1), (92, 104, 74, 78, 12, leafc + 1, 0.1), (78, 104, 60, 86, 11, leafc + 2, -0.06),
             (52, 104, 50, 86, 10, leafc, 0.04)]:
    x0, y0, x1, y1, w, c, bend = args
    big_leaf(p, x0, y0, x1, y1, w, c, "#1F6B40", bend)
heliconia(p, 14, 100, 0.9, 4, red, yel, leafc)
for x, y, r, c in [(86, 80, 4.8, pink), (30, 88, 4.2, purple), (64, 93, 4.2, red), (44, 97, 3.6, pink), (96, 94, 3.6, purple)]:
    hibiscus(p, x, y, r, c, yel)
# little bright birds, a hummingbird at a flower and a butterfly
ball_bird(p, 50, 87, 0.42, dict(body=teal, breast=lime, wing=blue, tail=blue), d=1)
ball_bird(p, 52, 13, 0.4, dict(body=red, breast=yel, wing=dark, tail=dark), d=-1, pose="fly")
ball_bird(p, 81, 23, 0.4, dict(body=yel, breast=orange, wing=teal, tail=teal, cap=red), d=-1)
ball_bird(p, 85, 64, 0.4, dict(body=purple, breast=pink, wing=blue, tail=blue), d=-1, tail="down")
hummingbird(p, 73.4, 80.6, 0.5, dict(body=emerald, tail=teal, belly=white, throat=pink, wing=wingc), d=1, tilt=10)
butterfly(p, 66, 56, 0.5, sky, blue, dark)
pics.append(p)
