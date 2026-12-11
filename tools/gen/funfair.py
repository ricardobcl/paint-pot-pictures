"""At the Fair shelf: popcorn, cotton candy, a carousel horse, the circus tent, the carousel and the fair at night."""
import math, random
from shapes import *
from royal import INK, smile, unicorn
from toys import balloon, beach_ball
from children import hair_back as kid_hair, face as kid_face
from families import stander

pics = []
WHITE = "#FFFFFF"


# ---------- small things ----------

def kernel(p, x, y, r, col, deg=0, crease=None, lw=0.5):
    """A puffy popcorn kernel about 2*r across: a round middle and lumpy bumps round it, of a few sizes; crease draws
    the dents between the bumps as details in that color."""
    sizes = [0.56, 0.46, 0.52, 0.42, 0.5]
    p.add(circ(x, y, r * 0.6), col)
    for k in range(5):
        a = deg + k * 72 + (12 if k % 2 else -6)
        p.add(circ(*at(x, y, r * 0.48, a), r * sizes[k]), col)
    if crease:
        for k in (0, 2, 3):
            a = deg + k * 72 + 36
            p.dec(curve([at(x, y, r * 0.12, a + 20), at(x, y, r * 0.4, a), at(x, y, r * 0.66, a + 8)], lw), crease)


def floss_cloud(cx, cy, rx, ry, n, rnd, bump=(0.36, 0.46)):
    """Circles making a lumpy cloud around (cx, cy): a middle ellipse's worth of circles and n bumps round its edge,
    as (x, y, r, angle) with the angle of the bump (or None for a middle one)."""
    out = [(cx, cy, min(rx, ry) * 0.95, None)]
    for sx in (-1, 1):
        out.append((cx + sx * (rx - ry) * 0.8, cy, ry * 0.9, None))
    for k in range(n):
        a = k * 360 / n + rnd.uniform(-6, 6)
        x, y = cx + rx * math.cos(math.radians(a)), cy + ry * math.sin(math.radians(a))
        out.append((x, y, min(rx, ry) * rnd.uniform(*bump), a))
    return out


# ---------- Popcorn ----------
p = Pic("popcorn", "Popcorn", 1, 20, 240)
bg = p.pal("#CFE8FF")
red = p.pal("#EF4B5A")
white = p.pal("#FFFFFF")
corn = p.pal("#FFF1C2")
butter = p.pal("#FFCC3D")
pink = p.pal("#FF8FB8")
CR = "#E9B54A"
p.add(rect(0, 0, 100, 100), bg)
# popcorn flying out of the box
for x, y, r, c, a in [(14, 16, 6, corn, 10), (86, 14, 5.5, butter, 40), (12, 52, 5, butter, 0), (88, 50, 5.5, corn, 20),
                      (13, 85, 5.5, corn, 30), (87, 86, 5, butter, 50)]:
    kernel(p, x, y, r, c, a, CR, 0.6)
# the popcorn in the box, back rows first
rows = [(22, [(43, 0), (57, 1)]), (31.5, [(33, 1), (45, 0), (56, 1), (67, 0)]), (41.5, [(27, 0), (38, 1), (50, 0), (62, 1), (73, 0)]),
        (50, [(31, 1), (43, 0), (57, 1), (69, 0)])]
for y, ks in rows:
    for x, k in ks:
        kernel(p, x, y + (1.5 if x in (27, 73) else 0), 7.2, corn if k == 0 else butter, x * 7, CR, 0.7)
# the box: red and white stripes, wider at the top
top, bot, y0, y1 = (26, 74), (35, 65), 52, 92
n = 5
for k in range(n):
    xa0, xa1 = top[0] + (top[1] - top[0]) * k / n, top[0] + (top[1] - top[0]) * (k + 1) / n
    xb0, xb1 = bot[0] + (bot[1] - bot[0]) * k / n, bot[0] + (bot[1] - bot[0]) * (k + 1) / n
    p.add(poly(xa0, y0, xa1, y0, xb1, y1, xb0, y1), red if k % 2 == 0 else white)
# the box's top edge, with popcorn spilling over it
p.add(poly(25, 51, 75, 51, 74.4, 57, 25.6, 57), red)
for x, k in [(30, 1), (50, 1), (70, 1)]:
    kernel(p, x, 51, 6, butter if k else corn, x * 3, CR, 0.7)
# a happy face
for sx in (-1, 1):
    p.add(ell(50 + sx * 10.5, 77, 3.4, 2.3), pink)
    p.dec(ell(50 + sx * 6, 70, 2.2, 3), INK)
    p.dec(circ(50 + sx * 6 - 0.7, 68.9, 0.9), WHITE)
smile(p, 50, 75, 4.2, INK, 1.1)
pics.append(p)


# ---------- Cotton Candy ----------
p = Pic("cotton-candy", "Cotton Candy", 2, 18, 240)
bg = p.pal("#DDEBFF")
pink = p.pal("#FF8CC6")
light = p.pal("#FFC6E3")
rose = p.pal("#F0609F")
white = p.pal("#FFFFFF")
blue = p.pal("#6FB8F0")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R1, r1 in [(13, 14, 7, 2.4), (88, 13, 6.5, 2.2), (9, 54, 5.5, 2), (91, 52, 6, 2.1), (22, 86, 6.5, 2.2), (78, 88, 6, 2.1)]:
    p.add(sparkle(x, y, R1, r1), yel)
# the stick, striped like a barber's pole
stick = polyp([(45, 60), (55, 60), (54, 93), (46, 93)])
p.add(stick, white)
for k in range(3):
    y = 69 + k * 10.5
    p.add(bar(43, y + 3.5, 57, y - 1.5, 5), blue, inside=stick)
# the cloud of floss: lumpy, darker underneath and lighter on top
rnd = random.Random(4)
CX, CY = 50, 37
puffs = floss_cloud(CX, CY, 26, 22, 14, rnd)
for x, y, r, a in puffs:
    if a is not None:
        under = 20 <= a % 360 <= 160
        p.add(circ(x, y, r), rose if under else pink)
for x, y, r, a in puffs:
    if a is None:
        p.add(circ(x, y, r), pink)
for x, y, r in [(37, 26, 9), (47, 21, 8), (31, 36, 7)]:
    p.add(circ(x, y, r), light)
# swirls of floss
for cx, cy, R, a0 in [(58, 33, 11, 200), (38, 46, 8, 30)]:
    pts = [at(cx, cy, R * (0.25 + 0.75 * k / 20), a0 + k * 22) for k in range(21)]
    sw, _ = tube(pts, [1.8, 4, 4.4], steps=3)
    p.add(sw, light)
for x, y in [(30, 22), (64, 50), (56, 14)]:
    p.dec(sparkle(x, y, 2.4, 0.8), WHITE)
pics.append(p)


# ---------- Carousel Horse ----------

def twist_pole(p, x, y0, y1, w, col, stripe, pitch, sw=None):
    """A twisted brass pole from y0 down to y1, w wide, with slanting stripes pitch apart."""
    pole = rect(x - w / 2, y0, w, y1 - y0)
    p.add(pole, col)
    sw = sw or w * 0.45
    y = y0 + pitch * 0.75
    while y < y1 + pitch:
        p.add(bar(x - w, y + w * 0.5, x + w, y - w * 0.5, sw), stripe, inside=pole)
        y += pitch


def petals(p, x, y, r, col, mid, n=5, deg=-90):
    """A little flower: n round petals r across in radius, and a middle."""
    for k in range(n):
        p.add(circ(*at(x, y, r * 1.05, deg + k * 360 / n), r * 0.78), col)
    p.add(circ(x, y, r * 0.7), mid)


def carousel_horse(p, cx, cy, s, c, d=1, small=False, flowers=True):
    """A carousel horse leaping to the right (d=1) or left (d=-1), front legs tucked up and back legs stretched out,
    the middle of its body at (cx, cy); about 54*s long and 42*s tall. Its pole, drawn first, goes through the saddle at
    cx - d*s, or just in front of it at cx + 6.5*d*s when a rider holds it.
    c maps coat, coat2 (far legs), hoof, mane (a list of paints), blush, saddle, cloth, trim, ribbon and flower (a list
    of petal paints; their middles are trim). Drawn small (s below 1, or small=True), its small parts are details."""
    small = small or s < 1
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * d)
    mane = c["mane"]
    def put(shape, col, big):
        if big: p.add(shape, col)
        else: p.dec(shape, p.colors[col - 1])
    def leg(pts, col, ws):
        shape, mid = tube(P(pts), [w * s for w in ws], steps=4)
        p.add(shape, c[col])
        (x0, y0), (x1, y1) = mid[-2], mid[-1]
        ang = math.atan2(y1 - y0, x1 - x0)
        hx, hy = x1 + math.cos(ang) * 0.9 * s, y1 + math.sin(ang) * 0.9 * s
        p.add(ell(hx, hy, 1.5 * s if not small else 1.8 * s, ws[-1] * 0.62 * s, math.degrees(ang)), c["hoof"])
    # the far legs, then the tail
    leg([(-8, 1.5), (-14, 5.2), (-20.6, 4.2)], "coat2", [4.6, 3.4, 3])
    leg([(8.4, 2), (14.6, 4.2), (13.2, 10.4)], "coat2", [4.4, 3.4, 3])
    for k, (a, b, rx, ry, rot) in enumerate([(-14, -4.4, 4.8, 3, -15), (-18.6, -3.6, 5, 3, 15), (-22.6, -1.2, 4.8, 2.9, 40),
                                              (-25.4, 2.6, 4.4, 2.6, 65), (-26.4, 7, 3.8, 2.3, 90)]):
        p.add(E(a, b, rx, ry, rot), mane[k % len(mane)])
    p.add(E(0, 0, 13, 8.2), c["coat"])
    p.add(E(-7.6, 0.6, 7.4, 7), c["coat"])
    leg([(-9, 3.5), (-15.6, 9), (-22.8, 9.8)], "coat", [5.6, 3.6, 3.2])
    leg([(6.4, 2.4), (13, 0.6), (16.2, 6.8)], "coat", [5.2, 3.6, 3.2])
    # the neck and head, held high
    p.add(blob(P([(4.6, -4.4), (7, -11), (10.6, -16.4), (16.4, -14), (14.6, -6), (10.6, 2.4)])), c["coat"])
    p.add(E(14.4, -18.2, 7.4, 6.4, 6), c["coat"])
    p.add(E(19.6, -14.8, 5, 4.1, 28), c["coat"])
    for a in (0, 3.2):
        p.add(polyp(P([(9.8 + a, -23.2), (9.6 + a, -29.2), (13 + a, -24.2)])), c["coat"])
    p.dec(polyp(P([(10.4, -24), (10.3, -27.8), (12.2, -24.5)])), p.colors[c["blush"] - 1])
    # the mane down the back of the neck, and the forelock
    for k, (a, b, rx, ry, rot) in enumerate([(9.4, -22.2, 4.2, 2.8, -40), (7.2, -17.8, 4.4, 2.9, -62), (5.4, -13.2, 4.4, 2.8, -72),
                                              (4.2, -8.6, 4, 2.6, -80), (3.6, -4.4, 3.2, 2.2, -85)]):
        p.add(E(a, b, rx, ry, rot), mane[k % len(mane)])
    p.add(E(14.6, -23.4, 3, 1.8, -10), mane[1 % len(mane)])
    # the saddle cloth with its scalloped edge, the saddle, the stirrup and the chest strap
    for k in range(4):
        put(circ(X(-5.8 + k * 3.6), Y(3.3), 1.8 * s), c["trim"], not small)
    p.add(blob(P([(-8.2, -7), (6, -7.6), (6.9, -2.4), (6, 3), (-0.6, 3.6), (-7.4, 3.2), (-8.8, -1.8)]), 4), c["cloth"])
    p.add(blob(P([(-8.6, -10.8), (-6.4, -7.9), (3.4, -7.9), (6, -11.2), (6.8, -7.2), (4.2, -5.4), (-6.2, -5.4), (-9.2, -7.6)]), 4), c["saddle"])
    p.dec(line(flat(P([(-1, -5.6), (-1, 5.2)])), 0.5 * s), "#8A5A1A")
    put(rect(X(-1) - 2.1 * s, Y(5), 4.2 * s, 1.8 * s), c["trim"], not small)
    p.add(curve(P([(6.4, -6.6), (10.4, -3.8), (13, 0.2)]), 1.9 * s), c["trim"])
    for a, b in [(8.4, -5.2), (11.4, -2.4)]:
        p.dec(circ(X(a), Y(b), 0.55 * s), "#E0405A")
    # ribbons: a bow in the mane and one on the tail
    def bow(a, b, rot, sc=1.0):
        T = lambda pts: P([(a + (u * math.cos(math.radians(rot)) - v * math.sin(math.radians(rot))) * sc,
                            b + (u * math.sin(math.radians(rot)) + v * math.cos(math.radians(rot))) * sc) for u, v in pts])
        for sx in (-1, 1):
            p.add(polyp(T([(0, 0.6), (sx * 1.2, 4.6), (sx * 0.2, 5.2), (sx * -0.4, 4.6)])), c["ribbon"])
            p.add(blob(T([(0, 0), (sx * 2.4, -2.2), (sx * 4.4, -1.6), (sx * 4.6, 1.2), (sx * 2.6, 1.8)]), 4), c["ribbon"])
        put(E(a, b, 1.2 * sc, 1.2 * sc), c["ribbon"], not small)
    bow(6.4, -14.6, 18)
    bow(-14.4, -4.2, 90, 0.85)
    # flowers in the mane
    if flowers:
        fl = c["flower"]
        for k, (a, b, r) in enumerate([(11, -24.8, 1.6), (4.4, -10.4, 1.6), (3.6, -3.8, 1.3)]):
            if small:
                for j in range(5):
                    p.dec(circ(*at(X(a), Y(b), r * 1.05 * s, -90 + j * 72), r * 0.78 * s), p.colors[fl[k % len(fl)] - 1])
                p.dec(circ(X(a), Y(b), r * 0.7 * s), p.colors[c["trim"] - 1])
            else: petals(p, X(a), Y(b), r * s, fl[k % len(fl)], c["trim"])
    # the bridle, the blush and the face
    for pts in [[(17.6, -21.8), (16.4, -16), (17.6, -11.4)], [(16.6, -15.2), (21.4, -17.2), (24.2, -14.6)]]:
        p.dec(line(flat(P(pts)), 0.55 * s), "#C0392B")
    p.dec(line(flat(P([(17.2, -12.2), (11, -9.2), (6.6, -8.8)])), 0.4 * s), "#C0392B")
    put(E(16.5, -15.4, 1.5, 1.5), c["trim"], not small)
    put(E(18.8, -12.4, 1.6, 1.05, 20), c["blush"], not small)
    p.dec(E(14.9, -19, 1.2, 1.6, 10), INK)
    p.dec(circ(X(14.6), Y(-19.6), 0.45 * s), WHITE)
    for a, b in [(15.6, -20.6), (16.3, -20), (16.6, -19.2)]:
        p.dec(line(flat(P([(a, b), (a + 0.9, b - 0.7)])), 0.32 * s), INK)
    p.dec(E(23.8, -14.4, 0.5, 0.7, 30), "#5B3A4A")
    p.dec(line(flat(P(arc(20.8, -12.8, 1.8, 1.2, 30, 140, 6))), 0.4 * s), "#5B3A4A")


p = Pic("carousel-horse", "Carousel Horse", 3, 10.5, 480)
sky = p.pal("#DCEFFF")
gold = p.pal("#FFC93D")
shine = p.pal("#FFF0A8")
white = p.pal("#FFFFFF")
coat2 = p.pal("#E2E0EE")
pink = p.pal("#FF8FB8")
lilac = p.pal("#B99AF2")
red = p.pal("#EF4B5A")
teal = p.pal("#4FC1B5")
p.add(rect(0, 0, 100, 100), sky)
# the canopy at the top, with lights, and the floor
for k in range(8):
    p.add(circ(6.25 + k * 12.5, 6, 6.25), white if k % 2 else teal)
p.add(rect(0, 0, 100, 5), gold)
for k in range(9):
    p.dec(circ(k * 12.5, 5, 1.2), "#FFF7C2")
p.add(rect(0, 89, 100, 11), teal)
p.add(rect(0, 87, 100, 3), gold)
twist_pole(p, 50, 12, 88, 4.6, gold, shine, 6)
carousel_horse(p, 51.5, 60, 1.55, dict(coat=white, coat2=coat2, hoof=gold, mane=[pink, lilac], blush=pink, saddle=red, cloth=teal,
                                    trim=gold, ribbon=red, flower=[white, pink, lilac]))
for x, y in [(12, 26), (88, 24), (90, 66), (10, 84)]:
    p.add(sparkle(x, y, 4, 1.4), gold)
for x, y, k in [(24, 18, 0), (28, 83, 1), (16, 46, 1)]:
    p.dec(ell(x, y, 1.5, 1.1, -20), "#8C6BD9")
    p.dec(line([x + 1.3, y, x + 1.3, y - 5.5], 0.45), "#8C6BD9")
    if k: p.dec(curve([(x + 1.3, y - 5.5), (x + 3, y - 4.4), (x + 3.4, y - 2.4)], 0.45), "#8C6BD9")
pics.append(p)


# ---------- Circus Tent ----------

def roof_ray(peak, end, n=8):
    """The curved edge of a big top's roof, from its peak out to a point on its rim: steep at first, then flaring out."""
    (px, py), (ex, ey) = peak, end
    return [(px + (ex - px) * (k / n) ** 1.6, py + (ey - py) * k / n) for k in range(n + 1)]


def big_top(p, cx, peak_y, eave_y, half, wall_half, ground, c, n=8):
    """A striped big top: its roof's peak at (cx, peak_y), its rim at eave_y reaching half out each side, its walls
    wall_half out each side down to ground. c maps stripe1, stripe2, scallop1, scallop2 and band. Returns the rim's points."""
    for k in range(n):
        x0 = cx - wall_half + 2 * wall_half * k / n
        p.add(rect(x0, eave_y, 2 * wall_half / n + 0.01, ground - eave_y), c["stripe1"] if k % 2 == 0 else c["stripe2"])
    rim = [(cx - half + 2 * half * k / n, eave_y + 2.6 * math.sin(math.pi * k / n)) for k in range(n + 1)]
    for k in range(n):
        (ax, ay), (bx, by) = rim[k], rim[k + 1]
        p.add(circ((ax + bx) / 2, (ay + by) / 2 + 1, half / n * 0.98), c["scallop1"] if k % 2 == 0 else c["scallop2"])
    for k in range(n):
        left, right = roof_ray((cx, peak_y), rim[k]), roof_ray((cx, peak_y), rim[k + 1])
        p.add(polyp(left + right[::-1]), c["stripe1"] if k % 2 == 0 else c["stripe2"])
    band, _ = tube(rim, [2.6] * 3, steps=3)
    p.add(band, c["band"])
    return rim


def pennant(p, x, y, w, h, col, d=1, wave=0.8):
    """A little waving flag on top of a pole at (x, y), flying to the right (d=1) or left."""
    p.add(blob([(x, y), (x + d * w * 0.5, y + wave), (x + d * w, y + h * 0.5), (x + d * w * 0.5, y + h - wave * 0.3), (x, y + h)], 3), col)


def bunting(p, pts, cols, size, ink, n):
    """A string of triangle flags along a curve (deco string, painted flags)."""
    sm = smooth(pts, False, 12)
    p.dec(line(flat(sm), 0.35), ink)
    L = [0.0]
    for (ax, ay), (bx, by) in zip(sm, sm[1:]):
        L.append(L[-1] + math.hypot(bx - ax, by - ay))
    def point(t):
        d = t * L[-1]
        for i in range(1, len(L)):
            if L[i] >= d:
                f = (d - L[i - 1]) / ((L[i] - L[i - 1]) or 1)
                return sm[i - 1][0] + (sm[i][0] - sm[i - 1][0]) * f, sm[i - 1][1] + (sm[i][1] - sm[i - 1][1]) * f
        return sm[-1]
    for k in range(n):
        t = (k + 0.5) / n
        (ax, ay), (bx, by) = point(t - 0.42 / n), point(t + 0.42 / n)
        mx, my = (ax + bx) / 2, (ay + by) / 2
        p.add(poly(ax, ay, bx, by, mx, my + size), cols[k % len(cols)])


def seal(p, x, y, s, c, d=-1):
    """A seal sitting up on its tail, nose in the air, facing left (d=-1) or right; (x, y) is the middle of its seat,
    and it is about 34*s tall to its nose. c maps body, belly, nose and flipper. Returns the tip of its nose."""
    X = lambda a: x - a * s if d < 0 else x + a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot * (-1 if d < 0 else 1))
    for a, b, rot in [(-9, -0.6, 25), (-12.6, 1, -5)]:
        p.add(E(a, b, 4.6, 2.2, rot), c["flipper"])
    body = blob(P([(7, -1), (8.6, -8), (8.2, -15), (6.4, -21), (2.6, -25.6), (-2.6, -25), (-6.4, -19.6), (-8.6, -11.4), (-9.4, -4),
                   (-6.6, 0.6)]), 5)
    p.add(body, c["body"])
    p.add(E(3.4, -11, 4.6, 9.6, -12), c["belly"], inside=body)
    p.add(circ(X(2.4), Y(-27), 6.4 * s), c["body"])
    p.add(E(7.6, -31.6, 4, 3.2, -40), c["belly"])
    nx, ny = X(10.2), Y(-34.4)
    p.add(circ(nx, ny, 1.5 * s), c["nose"])
    p.add(E(-7, -12, 2.4, 6, 30), c["flipper"])
    p.add(E(7.4, -14.6, 2.4, 6.2, -42), c["flipper"])
    for sx in (-1, 1):
        ex = 0.6 + sx * 2.6
        p.dec(ell(X(ex), Y(-28.4 - sx * 0.6), 1.05 * s, 1.4 * s), INK)
        p.dec(circ(X(ex) - 0.3 * s, Y(-29 - sx * 0.6), 0.4 * s), WHITE)
    p.dec(ell(X(-2.4), Y(-25.4), 1.4 * s, 0.9 * s), "#F29AB0")
    p.dec(line(flat(P(arc(6.6, -30.2, 1.8, 1.3, -10, 150, 6))), 0.4 * s), INK)
    for k in (-1, 0, 1):
        p.dec(line(flat(P([(8.4, -31.4 + k * 0.9), (11.4, -30.6 + k * 1.8)])), 0.25 * s), "#4A5670")
    return nx, ny


p = Pic("big-top", "Circus Tent", 4, 9, 480)
sky = p.pal("#A8DBFF", "#D2EEFF")
white = p.pal("#FFFFFF")
grass = p.pal("#94D673", "#72C25A")
red = p.pal("#EF4B5A")
yel = p.pal("#FFD447")
blue = p.pal("#4BA6E6")
navy = p.pal("#3B3F7A")
purple = p.pal("#9B6BF2")
sealc = p.pal("#8193B8")
belly = p.pal("#C9D5EA")
flip = p.pal("#6A7CA3")
pink = p.pal("#FF8FB8")
orange = p.pal("#FF9A3C")
green = p.pal("#5CC46A")
p.add(rect(0, 0, 100, 76), band=bline(sky, 2, 0, 0, 0, 60, 0.03))
for cx, cy, sc in [(16, 20, 1), (86, 14, 0.85)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 72), (24, 68), (50, 70), (76, 67), (104, 70), (104, 104), (-4, 104)], 4), band=bline(grass, 2, 0, 70, 0, 100, 0.05))
# the flag on top, then the tent
p.dec(line([50, 12, 50, 2.4], 0.8), "#7A5A3A")
pennant(p, 50.3, 2.2, 9, 5.4, red)
rim = big_top(p, 50, 11, 39, 38, 32, 76, dict(stripe1=red, stripe2=white, scallop1=yel, scallop2=blue, band=yel))
for x, d in [(rim[0][0] + 1.2, -1), (rim[-1][0] - 1.2, 1)]:
    p.dec(line([x, 39.5, x, 31], 0.6), "#7A5A3A")
    pennant(p, x + 0.2 * d, 30.6, 6, 4, blue if d < 0 else green, d)
# the door, its flaps tied back
p.add(blob([(39, 77), (39.6, 62), (44, 54.6), (50, 52.4), (56, 54.6), (60.4, 62), (61, 77)], 4), navy)
for sx in (-1, 1):
    p.add(polyp([(50, 52.6), (50 + sx * 3, 52.6), (50 + sx * 11.4, 60), (50 + sx * 12.4, 77.4), (50 + sx * 8.2, 77.4), (50 + sx * 8, 66)]), yel)
    p.add(circ(50 + sx * 9.4, 66, 1.6), red)
# bunting from the flagpole out to the sides
for sd in (-1, 1):
    bunting(p, [(50, 6), (50 + sd * 22, 13), (50 + sd * 50, 18)], [yel, blue, pink, green, orange], 4.4, "#6B7385", 8)
# the seal on its drum, balancing the ball
p.add(ell(50, 95.5, 10, 2.8), purple)
p.add(rect(40, 84, 20, 11.5), purple)
p.add(ell(50, 84, 10, 2.8), yel)
for k in range(5):
    x = 41.5 + k * 4.25
    p.add(poly(x - 2, 86.8, x + 2, 86.8, x, 92.6), yel)
nx, ny = seal(p, 51, 84.4, 1.05, dict(body=sealc, belly=belly, nose=navy, flipper=flip), d=-1)
beach_ball(p, nx - 2.6, ny - 7.4, 7.5, [green, orange, purple, green, orange, purple])
# balloons tied to the drum
for x, y, r, col in [(22, 50, 5.2, pink), (14, 60, 4.8, orange), (27, 62, 4.6, purple), (80, 54, 5, green), (87, 63, 4.6, pink)]:
    balloon(p, x, y, r, col, (41 if x < 50 else 59, 88))
for x, y in [(8, 84), (18, 90), (90, 82), (78, 92), (30, 96)]:
    flower(p, x, y, 1.6, 1.9, [white], yel, 1.2)
pics.append(p)


# ---------- Carousel ----------

def rider_kid(p, x, y, s, c, hair, pole_x, d=1, dress=False):
    """A child riding astride, body seen from the side and face turned to us: (x, y) is the seat, s scales it (the
    head is 4.8*s in radius), and both hands hold the pole at pole_x. c maps skin, hair, blush (a deco color), shirt,
    pants (or the skirt, with dress=True) and shoe; hair is a hairstyle from children.py."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    reach = (pole_x - x) * d / s
    hx, hy, fs = X(0.4), Y(-14.4), 4.8 * s / 9
    kid_hair(p, hx, hy, fs, hair, c)
    p.add(line(flat(P([(1.6, -8.6), (reach * 0.6, -7.8), (reach, -8.4)])), 2.1 * s), c["skin"])
    p.add(blob(P([(-3, 0.4), (-3.4, -4.6), (-2.6, -9), (0.4, -10.4), (2.8, -9), (3.4, -4.6), (3.2, 0.4)]), 4), c["shirt"])
    if dress:
        p.add(blob(P([(-3.6, -1.4), (3.4, -1.4), (6.4, 2.6), (2, 3.6), (-3.8, 2.4)]), 3), c["pants"])
        p.add(line(flat(P([(4.4, 2.4), (4.8, 7.4)])), 2.4 * s), c["skin"])
    else:
        p.add(line(flat(P([(-0.4, -0.6), (4.2, 1), (4.6, 7.2)])), 3.2 * s), c["pants"])
    p.add(ell(X(5.6), Y(8.2), 2.4 * s, 1.4 * s), c["shoe"])
    p.add(line(flat(P([(0.4, -8.4), (reach * 0.5, -5.8), (reach - 0.6, -6.6)])), 2.4 * s), c["skin"])
    p.add(circ(X(0.6), Y(-8.2), 2 * s), c["shirt"])
    p.add(circ(X(reach - 0.4), Y(-6.8), 1.4 * s), c["skin"])
    kid_face(p, hx, hy, fs, c, hair)


def carousel_saddle(p, cx, cy, s, c, d=1):
    """A saddle and its cloth for the unicorn from royal.py, drawn by unicorn(p, cx, cy, s, ...)."""
    X = lambda a: cx + d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    p.add(blob(P([(-7.6, -6.4), (5.6, -7), (6.4, -2), (5.6, 3), (-0.6, 3.6), (-7, 3.2), (-8.2, -1.6)]), 4), c["cloth"])
    p.add(blob(P([(-8.2, -10), (-6, -7.4), (3.2, -7.4), (5.6, -10.4), (6.4, -6.8), (4, -5), (-6, -5), (-8.6, -7)]), 4), c["saddle"])


p = Pic("carousel", "Carousel", 5, 8, 600)
sky = p.pal("#9ED6FF", "#BDE4FF", "#DDF2FF")
white = p.pal("#FFFFFF")
grass = p.pal("#9ED98A", "#7CC86E")
path = p.pal("#F4E1BE", "#E6CC9E")
pink = p.pal("#FF8FB8")
cream = p.pal("#FFF2D6")
gold = p.pal("#FFC93D", "#FFF0A8")
teal = p.pal("#4FC1B5")
purple = p.pal("#9B6BF2")
glass = p.pal("#BFE6FF", "#9ACFF2")
red = p.pal("#EF4B5A")
coat2 = p.pal("#E2E0EE")
palo = p.pal("#F6CE92", "#E8B878")
lilac = p.pal("#C7A6F7")
blue = p.pal("#6FB8F0")
orange = p.pal("#FF9A3C")
uni = p.pal("#F6F0FF")
skins = [p.pal(c) for c in ["#F6D2B4", "#C68E5E", "#7A4A30"]]
hairs = [p.pal(c) for c in ["#2B2230", "#8A4B2A", "#F2C75C"]]
green = p.pal("#5CC46A")
p.add(rect(0, 0, 100, 100), band=bline(sky, 3, 0, 0, 0, 76, 0.03))
for cx, cy, sc in [(11, 9, 0.8), (89, 8, 0.75)]:
    for dx, dy, r in [(-6, 1.5, 4.5), (0, -1.5, 6), (6, 1.5, 4.5)]:
        p.add(circ(cx + dx * sc, cy + dy * sc, r * sc), white)
p.add(blob([(-4, 82), (20, 79), (50, 80), (80, 78), (104, 81), (104, 104), (-4, 104)], 4), band=bline(grass, 2, 0, 80, 0, 100, 0.04))
p.add(blob([(-4, 104), (10, 94), (30, 91), (70, 91), (90, 94), (104, 104)], 4), band=bline(path, 2, 0, 91, 0, 100, 0.04))
# the middle column, with its mirrors
p.add(rect(39, 36, 22, 52), cream)
for x0 in (40.5, 50.5):
    for y0 in (40, 62):
        p.add(rect(x0, y0, 9, 19), gold)
        p.add(blob([(x0 + 1.5, y0 + 17.5), (x0 + 1.5, y0 + 5), (x0 + 4.5, y0 + 2), (x0 + 7.5, y0 + 5), (x0 + 7.5, y0 + 17.5)], 4),
              band=bline(glass, 2, x0, y0, x0 + 9, y0 + 18))
        p.dec(line([x0 + 3, y0 + 13, x0 + 6, y0 + 7], 0.5), "#FFFFFF")
# the platform
p.add(blob([(1, 86), (20, 87.6), (50, 88.4), (80, 87.6), (99, 86), (99, 93), (80, 95), (50, 96), (20, 95), (1, 93)], 4), red)
p.add(blob([(1, 85), (20, 86.4), (50, 87.2), (80, 86.4), (99, 85), (99, 88), (80, 89.4), (50, 90.2), (20, 89.4), (1, 88)], 4), gold)
for k in range(13):
    t = k / 12
    p.dec(circ(3 + 94 * t, 92.4 + 2.2 * math.sin(math.pi * t), 0.9), "#FFF7C2")
# three animals going up and down, each with a child riding: the right horse first, then the unicorn, then the left one
RX, RY, RS = 81, 62, 0.68
twist_pole(p, RX + 6.5 * RS, 36, 88, 2.2, gold, gold + 1, 4, 1.1)
carousel_horse(p, RX, RY, RS, dict(coat=palo, coat2=palo + 1, hoof=gold, mane=[orange, red], blush=pink, saddle=blue, cloth=green,
                                   trim=gold, ribbon=purple, flower=[white, pink, white]))
rider_kid(p, RX - 1.6 * RS, RY - 7.4 * RS, 0.66, dict(skin=skins[2], hair=hairs[0], blush="#B0626A", shirt=orange, pants=blue,
                                                      shoe=red), "short", RX + 6.5 * RS)
UX, UY, US = 51, 69, 0.72
twist_pole(p, UX + 4 * US, 36, 88, 2.2, gold, gold + 1, 4, 1.1)
unicorn(p, UX, UY, US, dict(coat=uni, coat2=lilac, hoof=gold, horn=gold, blush=pink, mane=[pink, purple, blue]), pose="fly")
carousel_saddle(p, UX, UY, US, dict(cloth=purple, saddle=pink))
rider_kid(p, UX - 1.6 * US, UY - 7 * US, 0.68, dict(skin=skins[0], hair=hairs[2], blush="#F4A3A8", shirt=teal, pants=pink,
                                                    shoe=purple), "pigtails", UX + 4 * US, dress=True)
LX, LY, LS = 20, 61, 0.68
twist_pole(p, LX + 6.5 * LS, 36, 88, 2.2, gold, gold + 1, 4, 1.1)
carousel_horse(p, LX, LY, LS, dict(coat=white, coat2=coat2, hoof=gold, mane=[pink, lilac], blush=pink, saddle=red, cloth=teal,
                                   trim=gold, ribbon=red, flower=[white, pink, lilac]))
rider_kid(p, LX - 1.6 * LS, LY - 7.4 * LS, 0.66, dict(skin=skins[1], hair=hairs[1], blush="#D98290", shirt=purple, pants=red,
                                                      shoe=blue), "curls", LX + 6.5 * LS)
# the roof, with its crown of lights and scallops
rim = [(2 + 96 * k / 10, 25 + 2.4 * math.sin(math.pi * k / 10)) for k in range(11)]
for k in range(10):
    (ax, ay), (bx, by) = rim[k], rim[k + 1]
    p.add(circ((ax + bx) / 2, (ay + by) / 2 + 7.4, 4.9), teal if k % 2 == 0 else purple)
crown = polyp(rim + [(x, y + 8) for x, y in rim[::-1]])
p.add(crown, gold)
for k in range(10):
    (ax, ay), (bx, by) = rim[k], rim[k + 1]
    p.add(poly(ax + 1.2, ay + 1.6, bx - 1.2, by + 1.6, bx - 1.2, by + 6.4, ax + 1.2, ay + 6.4), pink if k % 2 == 0 else cream)
for k in range(10):
    left, right = roof_ray((50, 6), rim[k]), roof_ray((50, 6), rim[k + 1])
    p.add(polyp(left + right[::-1]), pink if k % 2 == 0 else cream)
for k in range(11):
    x, y = rim[k]
    p.dec(circ(x, y + 4, 1.1), "#FFF7C2")
    p.dec({"ring": [round(x, 2), round(y + 4, 2), 1.1, 0.3]}, "#E0A82A")
for k in range(10):
    (ax, ay), (bx, by) = rim[k], rim[k + 1]
    p.dec(circ((ax + bx) / 2, (ay + by) / 2 + 10.4, 0.9), "#FFF7C2")
p.add(circ(50, 5.4, 2.4), gold)
p.dec(line([50, 3.4, 50, -1], 0.6), "#7A5A3A")
pennant(p, 50.3, 0.2, 6, 3.4, red)
# flowers by the path
for x, y, c in [(5, 84, pink), (95, 84, purple), (4, 96, orange), (96, 97, pink)]:
    flower(p, x, y, 1.8, 2.1, [c], gold, 1.3)
pics.append(p)


# ---------- The Fair at Night ----------


def firework(p, x, y, r, cols, n=12, spark="#FFF7C2"):
    """A firework bursting at (x, y): n rays r long in turn of the given paints, and sparkles (deco) at their tips."""
    for k in range(n):
        a = k * 360 / n
        p.add(ell(*at(x, y, r * 0.62, a), r * 0.36, 0.85, a), cols[k % len(cols)])
        p.dec(circ(*at(x, y, r * 1.08, a), 0.55), spark)
    p.dec(circ(x, y, 1.2), spark)


def string_lights(p, pts, cols, step=3.2, wire="#1B1E3A"):
    """A wire along a smooth curve (deco) with round bulbs of the given colors every step units."""
    sm = smooth(pts, False, 12)
    p.dec(line(flat(sm), 0.3), wire)
    run, k = step / 2, 0
    for (ax, ay), (bx, by) in zip(sm, sm[1:]):
        d = math.hypot(bx - ax, by - ay)
        while run <= d:
            t = run / d
            x, y = ax + (bx - ax) * t, ay + (by - ay) * t
            p.dec(circ(x, y + 0.7, 0.75), cols[k % len(cols)])
            p.dec(circ(x - 0.2, y + 0.5, 0.25), "#FFFFFF")
            k += 1
            run += step
        run -= d


def awning(p, x0, x1, y0, y1, cols, n, scallop=2.2):
    """A striped awning from x0 to x1, y0 to y1, with a scalloped edge hanging below it."""
    w = (x1 - x0) / n
    for k in range(n):
        p.add(circ(x0 + w * (k + 0.5), y1, w / 2), cols[k % 2])
    for k in range(n):
        p.add(poly(x0 + w * k + 1.2 * (0.5 - k / n), y0, x0 + w * (k + 1) + 1.2 * (0.5 - (k + 1) / n), y0, x0 + w * (k + 1), y1,
                   x0 + w * k, y1), cols[k % 2])


def stall(p, x0, x1, top, counter, ground, c, n=5):
    """A fair stall from x0 to x1: a striped awning from top, a lit back wall, and a counter from counter down to ground.
    c maps stripe1, stripe2, glow, post, wood and wood2 (the counter's front)."""
    for x in (x0 + 1, x1 - 1):
        p.add(rect(x - 0.9, top + 4, 1.8, ground - top - 4), c["post"])
    p.add(rect(x0 + 1.9, top + 6, x1 - x0 - 3.8, counter - top - 6), c["glow"])
    awning(p, x0 - 1, x1 + 1, top, top + 6.5, [c["stripe1"], c["stripe2"]], n)
    p.add(rect(x0, counter, x1 - x0, 2.2), c["wood"])
    for k in range(4):
        w = (x1 - x0 - 1.6) / 4
        p.add(rect(x0 + 0.8 + w * k, counter + 2.2, w + 0.01, ground - counter - 2.2), c["wood2"] if k % 2 == 0 else c["wood"])


def floss(p, x, y, r, col, col2, stick, s_len):
    """Cotton candy on a stick: a lumpy pink cloud r across in radius at (x, y), its stick going down s_len."""
    p.add(rect(x - 0.6, y, 1.2, s_len), stick)
    for a in range(0, 360, 60):
        p.add(circ(*at(x, y, r * 0.55, a + 15), r * 0.55), col)
    p.add(circ(x, y, r * 0.7), col)
    p.add(circ(x - r * 0.25, y - r * 0.25, r * 0.38), col2)


def toffee_apple(p, x, y, r, apple, toffee, stick):
    """A toffee apple on its stick: the apple's middle at (x, y), the toffee dripping over its top."""
    p.dec(line([x, y - r - 2.6, x, y - r + 0.4], 0.8), p.colors[stick - 1])
    ap = circ(x, y, r)
    p.add(ap, apple)
    p.add(blob([(x - r * 1.1, y - r * 0.2), (x - r * 0.6, y - r * 1.1), (x + r * 0.6, y - r * 1.1), (x + r * 1.1, y - r * 0.2),
                (x + r * 0.55, y + r * 0.1), (x + r * 0.2, y - r * 0.05), (x - r * 0.25, y + r * 0.25), (x - r * 0.6, y - r * 0.1)], 4),
          toffee, inside=ap)
    p.dec(ell(x + r * 0.42, y + r * 0.35, r * 0.18, r * 0.28, -30), "#FFFFFF")


p = Pic("fair-night", "The Fair at Night", 6, 6, 800)
sky = p.pal("#1B1E4B", "#262A66", "#353781", "#4E4596")
star = p.pal("#FFE066")
moon = p.pal("#FFF3C4")
frame = p.pal("#E6E9F7", "#B8C0DE")
red = p.pal("#EF4B5A")
yel = p.pal("#FFD447")
teal = p.pal("#4FC1B5")
pink = p.pal("#FF8FB8")
purple = p.pal("#A77BF0")
orange = p.pal("#FF9A3C")
green = p.pal("#5CC46A")
blue = p.pal("#5BA8F0")
white = p.pal("#FFFFFF")
light = p.pal("#FFC6E3")
glow = p.pal("#FFF0B0")
wood = p.pal("#C98A4B", "#A86B3A")
toffee = p.pal("#D9822B")
grass = p.pal("#2F6B57", "#3E8566")
path = p.pal("#E9C995", "#D9B27A")
navy = p.pal("#3B3F7A")
skins = [p.pal(c) for c in ["#F9DCC4", "#E8B98F", "#C68E5E", "#8D5A3B"]]
blush = ["#F4A3A8", "#EE9C98", "#D98290", "#C0707A"]
hairs = [p.pal(c) for c in ["#2A1F1A", "#6B4226", "#F2C75C", "#C8572F", "#CFD3DB"]]
SKY = lambda: bline(sky, 4, 0, 0, 0, 66, 0.03)
p.add(rect(0, 0, 100, 100), band=SKY())
# stars, the moon and fireworks
for x, y, R1 in [(14, 4, 1.8), (48, 22, 1.6), (54, 4, 1.8), (96, 32, 1.7), (72, 30, 1.6), (40, 8, 1.4)]:
    p.add(rstar(x, y, R1, R1 * 0.45), star)
for x, y in [(4, 30), (46, 36), (62, 26), (92, 4), (34, 2), (80, 34), (99, 16)]:
    p.dec(circ(x, y, 0.4), "#FFF7C2")
p.add(circ(6.5, 7.5, 4.6), moon)
p.add(circ(9, 5.6, 4.2), band=SKY())
firework(p, 66, 12, 9, [pink, yel])
firework(p, 88, 20, 7.5, [teal, white])
firework(p, 81, 4.5, 5, [orange, yel], n=10)
# the Ferris wheel
WX, WY, WR = 24, 28, 20
p.add({"ring": [WX, WY, WR, 1.8]}, frame)
p.add({"ring": [WX, WY, WR * 0.55, 1.2]}, frame)
for k in range(12):
    p.add(bar(WX, WY, *at(WX, WY, WR, k * 30 + 15), 1.2), frame)
car_at = [at(WX, WY, WR, k * 45 - 67.5) for k in range(8)]
for k in range(24):
    x, y = at(WX, WY, WR, k * 15)
    if not any(abs(x - cx) < 4.2 and cy - 1.6 < y < cy + 9 for cx, cy in car_at):
        p.dec(circ(x, y, 0.55), ["#FFF7C2", "#FF9EC4", "#9EE6FF"][k % 3])
cars = [red, yel, teal, pink, purple, orange, green, blue]
riders = {1: (skins[2], hairs[0]), 4: (skins[1], hairs[3]), 6: (skins[3], hairs[1])}
for k in range(8):
    x, y = at(WX, WY, WR, k * 45 - 67.5)
    for sx in (-1, 1):
        p.dec(line([x + sx * 2.6, y + 1.2, x + sx * 2.8, y + 4.6], 0.45), "#B8C0DE")
    if k in riders:
        sk, hr = riders[k]
        p.add(circ(x, y + 3.2, 1.75), sk)
        p.add(blob([(x - 1.8, y + 2.9), (x - 1.3, y + 1.9), (x, y + 1.4), (x + 1.3, y + 1.9), (x + 1.8, y + 2.9), (x + 0.6, y + 2.3),
                    (x - 0.6, y + 2.3)], 3), hr)
        p.dec(circ(x - 0.6, y + 3.2, 0.24), INK)
        p.dec(circ(x + 0.6, y + 3.2, 0.24), INK)
        p.dec(line(flat(arc(x, y + 3.8, 0.55, 0.4, 20, 160, 5)), 0.2), "#9E3B4A")
    p.add(blob([(x - 3.4, y + 4.6), (x + 3.4, y + 4.6), (x + 3, y + 7.6), (x + 1.4, y + 8.6), (x - 1.4, y + 8.6), (x - 3, y + 7.6)], 3),
          cars[k])
    p.add(ell(x, y + 0.9, 3.4, 1.2), cars[k])
    p.dec(circ(x, y, 0.7), "#B8C0DE")
    p.dec(line([x - 3, y + 5.6, x + 3, y + 5.6], 0.35), "#FFFFFF")
# the legs holding it up, in front, along two of its spokes
for a in (75, 105):
    p.add(bar(WX, WY, WX + 50 / math.tan(math.radians(a)), 78, 2.4), frame + 1)
p.add(circ(WX, WY, 2.6), frame + 1)
p.dec(circ(WX, WY, 1), "#FFF7C2")
# the ground: dark grass, and a lit path in front
p.add(blob([(-4, 66), (20, 64), (50, 66), (80, 63), (104, 65), (104, 104), (-4, 104)], 4), band=bline(grass, 2, 0, 64, 0, 90, 0.05))
p.add(blob([(-4, 84), (20, 79), (50, 78), (80, 79), (104, 82), (104, 104), (-4, 104)], 5), band=bline(path, 2, 0, 79, 0, 100, 0.05))
# the balloon cart
BX = 51
p.add(rect(BX - 0.6, 44, 1.2, 8), wood + 1)
balloons = [(BX - 1, 26.4, 3.2, red), (BX + 5.2, 24.6, 3.2, yel), (BX + 8.6, 31, 3, green), (BX + 1.6, 33.2, 3, blue),
            (BX + 6.4, 38.4, 3, pink), (BX - 1.6, 40, 2.8, purple), (BX + 2.2, 19.4, 2.6, orange)]
for x, y, r, col in balloons:
    p.dec(curve([(x, y + r * 1.2), ((x + BX) / 2, (y + 44) / 2 + 2), (BX, 44.4)], 0.25), "#C9CCE0")
for x, y, r, col in balloons:
    p.add(ell(x, y, r, r * 1.15), col)
    p.add(poly(x - r * 0.25, y + r * 1.3, x + r * 0.25, y + r * 1.3, x, y + r * 1.05), col)
    p.dec(ell(x - r * 0.4, y - r * 0.45, r * 0.18, r * 0.32, 30), "#FFFFFF")
p.add(blob([(BX - 6, 52), (BX + 6, 52), (BX + 7, 58), (BX + 6, 64), (BX - 6, 64), (BX - 7, 58)], 3), purple)
p.add(rect(BX - 7.4, 50.6, 14.8, 2.4), yel)
for x in (BX - 4, BX + 4):
    p.add(circ(x, 65.2, 2.6), navy)
    p.dec(circ(x, 65.2, 0.8), "#B8C0DE")
p.add(rstar(BX, 58, 3, 1.3), yel)
# the cotton candy stall and the toffee apple stand
stall(p, 60, 79, 38, 58, 71, dict(stripe1=pink, stripe2=white, glow=glow, post=wood + 1, wood=wood, wood2=wood + 1))
for k, x in enumerate((64.2, 69.5, 74.8)):
    floss(p, x, 51.5 - (1.4 if k == 1 else 0), 3.4, pink if k != 1 else light, light if k != 1 else white, white, 6.5)
p.add(circ(69.5, 33, 4), white)
floss(p, 69.5, 32.4, 2.4, pink, light, wood + 1, 0)
stall(p, 82, 99.5, 40, 59, 72, dict(stripe1=red, stripe2=white, glow=glow, post=wood + 1, wood=wood, wood2=wood + 1))
for k, x in enumerate((86, 90.9, 95.8)):
    toffee_apple(p, x, 55.6, 2.3, red if k != 1 else green, toffee, wood + 1)
p.add(circ(91, 35, 4), white)
toffee_apple(p, 91, 35.6, 2.2, red, toffee, wood + 1)
string_lights(p, [(62, 36.4), (70, 37.4), (80, 37.2), (90, 38.8), (101, 36.4)], ["#FFE066", "#FF8FB8", "#7FE0FF", "#9EF29E"])
string_lights(p, [(-1, 58), (6, 61), (14, 62), (21, 60.5)], ["#FFE066", "#FF8FB8", "#7FE0FF", "#9EF29E"])
# families walking about
FAM = [
    (11, 70, 4, dict(skin=skins[3], hair=hairs[0], top=teal, legs=yel, shoes=navy), "long", dict(dress=True, blush=blush[3])),
    (20.5, 76, 3.3, dict(skin=skins[3], hair=hairs[0], top=orange, legs=blue, shoes=red), "short", dict(kid=True, blush=blush[3])),
    (65, 72, 4.1, dict(skin=skins[0], hair=hairs[3], top=green, legs=navy, shoes=wood + 1), "short", dict(has_beard=True, blush=blush[0])),
    (56, 78, 3.3, dict(skin=skins[0], hair=hairs[2], top=pink, legs=purple, shoes=purple), "puffs", dict(dress=True, kid=True, blush=blush[0])),
    (88, 72, 4, dict(skin=skins[2], hair=hairs[4], top=purple, legs=purple, shoes=navy), "bun", dict(dress=True, glasses=INK, blush=blush[2])),
    (79, 78, 3.2, dict(skin=skins[2], hair=hairs[1], top=yel, legs=red, shoes=navy), "curly", dict(kid=True, blush=blush[2])),
]
for x, y, r, c, style, kw in FAM:
    stander(p, x, y, r, c, style, **kw)
p.add(line([11 + 1.34 * 4, 70 + 2.85 * 4, 20.5 - 1.34 * 3.3, 76 + 2.35 * 3.3], 1.3), skins[3])
# what they hold: a balloon, cotton candy and a toffee apple
hx, hy = 20.5 + 1.34 * 3.3, 76 + 2.35 * 3.3
p.dec(curve([(hx, hy), (hx + 2, hy - 8), (hx + 1, hy - 16)], 0.3), "#C9CCE0")
p.add(ell(hx + 1, hy - 19.6, 3, 3.4), red)
p.add(poly(hx + 0.2, hy - 15.8, hx + 1.8, hy - 15.8, hx + 1, hy - 16.8), red)
p.dec(ell(hx - 0.2, hy - 21, 0.6, 1, 30), "#FFFFFF")
floss(p, 56 - 1.34 * 3.3, 78 + 2.35 * 3.3 - 9, 3, pink, light, white, 8.6)
toffee_apple(p, 79 + 1.34 * 3.2, 78 + 2.35 * 3.2 - 2.2, 1.9, red, toffee, wood + 1)
pics.append(p)
