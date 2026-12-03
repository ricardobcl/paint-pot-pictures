"""Space shelf: a ringed planet, a little astronaut, the moon landing, alien friends, a space station and the solar
system."""
import math
from shapes import *
from royal import *

pics = []


# ---------- figures ----------

def half_ring(cx, cy, rx, ry, w, deg, front):
    """Half of a flat ring around a planet, tilted by deg: the front half (nearer us, drawn over the planet) or the
    back half (drawn behind it). w is the ring's width."""
    a0, a1 = (0, 180) if front else (180, 360)
    outer = arc(cx, cy, rx, ry, a0, a1, 24)
    inner = arc(cx, cy, rx - w, ry - w * ry / rx, a1, a0, 24)
    return polyp(turn(outer + inner, cx, cy, deg))

def astronaut(p, x, y, s, c, arms=("wave", "out"), legs="float", face=True, deg=0):
    """An astronaut facing us, the middle of the helmet at (x, y), about 52*s tall, turned by deg. c maps suit, suit2
    (backpack, collar and belt), glass, skin, hair (a paint, or a deco color), trim (gloves, boots and the chest panel)
    and blush (a deco color);
    face=False leaves the face out and draws a mirrored visor in glass instead."""
    Q = lambda pts: turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg)
    T = lambda a, b: Q([(a, b)])[0]
    ARM = {"wave": [(8.5, 13), (14, 9), (15.5, 2)], "out": [(8.5, 13), (14.5, 15.5), (19, 13)],
           "down": [(8.5, 13), (11, 19), (11.5, 24)], "up": [(8.5, 13), (12, 6.5), (13, 0)],
           "hold": [(8.5, 13), (13, 17.5), (11, 21.5)]}
    LEG = {"float": ([(-4.2, 29), (-9.5, 35), (-8, 42)], [(4.2, 29), (9, 34.5), (13.5, 39.5)]),
           "stand": ([(-4.2, 29), (-4.6, 36), (-4.8, 41)], [(4.2, 29), (4.6, 36), (4.8, 41)]),
           "step": ([(-4.2, 29), (-7.5, 35), (-10, 40.5)], [(4.2, 29), (5.5, 35.5), (6, 41)])}
    p.add(blob(Q([(-11.5, 9), (11.5, 9), (12.5, 18), (11.5, 28), (-11.5, 28), (-12.5, 18)]), 3), c["suit2"])
    for pts in LEG[legs]:
        p.add(line(flat(Q(pts)), 7.2 * s), c["suit"])
        (a0, b0), (a1, b1) = pts[-2], pts[-1]
        ang = math.degrees(math.atan2(b1 - b0, a1 - a0)) - 90 + deg
        bx, by = T(a1, b1 + 1)
        p.add(ell(bx, by, 4.6 * s, 3 * s, ang), c["trim"])
    for sx, pose in zip((-1, 1), arms):
        pts = [(sx * a, b) for a, b in ARM[pose]]
        p.add(line(flat(Q(pts)), 6 * s), c["suit"])
        hx, hy = T(*pts[-1])
        p.add(circ(hx, hy, 3.4 * s), c["trim"])
    body = blob(Q([(-8.5, 9.5), (8.5, 9.5), (10, 19), (8.5, 30.5), (-8.5, 30.5), (-10, 19)]), 4)
    p.add(body, c["suit"])
    p.add(polyp(Q([(-12, 24), (12, 24), (12, 27.4), (-12, 27.4)])), c["suit2"], inside=body)
    p.add(polyp(Q([(-4.5, 14), (4.5, 14), (4.5, 20.5), (-4.5, 20.5)])), c["trim"])
    for k, col in enumerate(("#FF5A5F", "#FFD84D", "#5BD07A")):
        bx, by = T(-2.4 + 2.4 * k, 17.2)
        p.dec(circ(bx, by, 0.85 * s), col)
    cx_, cy_ = T(0, 10)
    p.add(ell(cx_, cy_, 9 * s, 3.6 * s, deg), c["suit2"])
    helmet = circ(x, y, 11.5 * s)
    p.add(helmet, c["glass"])
    if face:
        fx, fy = T(0, 1.2)
        p.add(circ(fx, fy, 7.4 * s), c["skin"])
        fringe = blob(Q([(-7.6, 0.4), (-7, -4.6), (-3, -7.2), (1, -7.6), (5, -6.4), (7.6, -3), (7.8, 0.6), (6, -2.4), (3, -3.4),
                         (0.5, -2.2), (-2.5, -3.6), (-5.6, -2.2)]))
        if isinstance(c["hair"], str): p.dec(dict(fringe, **{"in": helmet}), c["hair"])
        else: p.add(fringe, c["hair"], inside=helmet)
        for sx in (-1, 1):
            ex, ey = T(sx * 2.8, 1.4)
            p.dec(ell(ex, ey, 1 * s, 1.35 * s, deg), INK)
            gx, gy = T(sx * 2.8 - 0.3, 0.9)
            p.dec(circ(gx, gy, 0.38 * s), "#FFFFFF")
            bx, by = T(sx * 4.6, 4.4)
            p.dec(ell(bx, by, 1.5 * s, 0.95 * s, deg), c["blush"])
        p.dec(line(flat(Q(arc(0, 4.2, 2, 1.5, 20, 160, 8))), 0.5 * s), "#B54A5E")
    else:
        p.add(ell(*T(0, 1), 8.6 * s, 6.8 * s, deg), c["visor"])
    sx_, sy_ = T(-6.2, -5.4)
    p.dec(ell(sx_, sy_, 2.6 * s, 1.2 * s, deg - 40), "#FFFFFF")


def rocket(p, x, y, s, deg, c, flame=True):
    """A little rocket, its middle at (x, y), about 30*s long, pointing up turned by deg. c maps body, nose (also the
    fins), window, flame and flame2."""
    Q = lambda pts: polyp(turn([(x + a * s, y + b * s) for a, b in pts], x, y, deg))
    if flame:
        p.add(Q(smooth([(-3.4, 10), (0, 9), (3.4, 10), (2.4, 15), (0, 20), (-2.4, 15)], True, 4)), c["flame"])
        p.add(Q(smooth([(-1.8, 10.5), (1.8, 10.5), (1, 14), (0, 16.5), (-1, 14)], True, 4)), c["flame2"])
    for sx in (-1, 1):
        p.add(Q([(sx * 3.6, 2), (sx * 8, 9), (sx * 8, 12.5), (sx * 3, 9)]), c["nose"])
    body = Q(smooth([(0, -15), (4.6, -6), (5, 3), (3.4, 10.5), (-3.4, 10.5), (-5, 3), (-4.6, -6)], True, 6))
    p.add(body, c["body"])
    p.add(Q([(-8, -16), (8, -16), (8, -7), (-8, -7)]), c["nose"], inside=body)
    wx, wy = turn([(x, y - 1 * s)], x, y, deg)[0]
    p.add(circ(wx, wy, 3 * s), c["window"])
    p.dec({"ring": [round(wx, 2), round(wy, 2), round(3.2 * s, 2), round(0.7 * s, 2)]}, "#8E9BB8")


# ---------- Ringed Planet ----------
p = Pic("planet", "Ringed Planet", 1, 20, 240)
space = p.pal("#3B3F8F")
planet = p.pal("#FFB36B")
stripe = p.pal("#FF8A5B")
ring = p.pal("#8FDCFF")
yel = p.pal("#FFD84D")
pink = p.pal("#FF9EC4")
moon = p.pal("#E4E6F2")
p.add(rect(0, 0, 100, 100), space)
for x, y, R1 in [(12, 13, 7), (86, 10, 5.5), (91, 50, 5), (10, 58, 5.5), (24, 90, 6.5), (78, 88, 7)]:
    p.add(rstar(x, y, R1, R1 * 0.45), yel)
p.add(circ(84, 28, 8.5), moon)
CX, CY, TILT = 50, 50, -14
p.add(half_ring(CX, CY, 46, 13, 8, TILT, False), ring)
ball = circ(CX, CY, 28)
p.add(ball, planet)
for y0, h in [(26, 5.5), (69.5, 6)]:
    p.add(polyp(turn([(10, y0), (90, y0), (90, y0 + h), (10, y0 + h)], CX, CY, TILT)), stripe, inside=ball)
p.add(half_ring(CX, CY, 46, 13, 8, TILT, True), ring)
for sx in (-1, 1):
    p.add(ell(CX + sx * 15, CY + 3, 5, 3.2), pink)
    p.dec(ell(CX + sx * 9, CY - 6, 3, 4.2), INK)
    p.dec(circ(CX + sx * 9 - 1.1, CY - 7.6, 1.2), "#FFFFFF")
p.dec(line(flat(arc(CX, CY - 1, 6, 4.5, 25, 155, 10)), 1.3), INK)
for x, y, r in [(81, 26, 1.8), (87, 31, 1.4), (85, 23, 1)]:
    p.dec(circ(x, y, r), "#C3C6DA")
pics.append(p)


# ---------- Little Astronaut ----------
p = Pic("astronaut", "Little Astronaut", 2, 18, 240)
space = p.pal("#2E3570")
white = p.pal("#FFFFFF")
gray = p.pal("#B9C4DC")
glass = p.pal("#BFEAFF")
skin = p.pal("#8D5A3B")
hair = p.pal("#2B2230")
orange = p.pal("#FF8A3D")
yel = p.pal("#FFD84D")
p.add(rect(0, 0, 100, 100), space)
for x, y, R1 in [(88, 12, 6), (8, 56, 4.5), (91, 50, 5), (14, 88, 5.5), (60, 93, 4.5), (88, 86, 6)]:
    p.add(rstar(x, y, R1, R1 * 0.45), yel)
# a little ringed planet, high on the left
p.add(half_ring(17, 18, 15, 4.5, 3, -18, False), orange)
p.add(circ(17, 18, 9), yel)
p.add(half_ring(17, 18, 15, 4.5, 3, -18, True), orange)
astronaut(p, 52, 31, 1.42, {"suit": white, "suit2": gray, "glass": glass, "skin": skin, "hair": hair, "trim": orange,
                            "blush": "#C96B6B"}, arms=("out", "wave"), deg=-10)
pics.append(p)


# ---------- On the Moon ----------
p = Pic("moon-landing", "On the Moon", 3, 10, 480)
space = p.pal("#262D63")
yel = p.pal("#FFE066")
moon = p.pal("#DAD7E8")
crater = p.pal("#B3ADCB")
blue = p.pal("#6CB8F5")
green = p.pal("#6CC24A")
white = p.pal("#FFFFFF")
red = p.pal("#FF5A6E")
gold = p.pal("#FFC14D")
skin = p.pal("#F6CFAE")
p.add(rect(0, 0, 100, 100), space)
for x, y, R1 in [(8, 8, 3.6), (30, 6, 3), (46, 18, 3.4), (92, 8, 3.2), (88, 34, 3.6), (10, 34, 3.2), (34, 28, 2.8),
                 (56, 40, 3), (22, 50, 3), (96, 52, 2.8), (62, 6, 2.6)]:
    p.add(rstar(x, y, R1, R1 * 0.45), yel)
# the Earth, far away
earth = circ(74, 18, 11)
p.add(earth, blue)
for pts in [[(66, 12), (71, 9), (75, 12), (73, 17), (68, 19), (65, 16)], [(76, 20), (82, 18), (85, 23), (80, 28), (76, 26)]]:
    p.add(blob(pts, 4), green, inside=earth)
p.add(ell(80, 11, 4, 1.6, -10), white, inside=earth)
p.add(ell(68, 25, 3.6, 1.4, 10), white, inside=earth)
# the ground, with soft hills and craters
p.add(blob([(-5, 66), (10, 61), (24, 64), (38, 59), (54, 63), (70, 58), (86, 62), (105, 59), (105, 105), (-5, 105)], 4), moon)
for x, y, rx, ry in [(14, 80, 8, 2.8), (58, 95, 10, 3.2), (90, 93, 7, 2.4), (28, 69, 4.5, 1.6), (64, 75, 4, 1.4), (6, 94, 5, 1.8)]:
    p.add(ell(x, y, rx, ry), crater)
    p.dec(line(flat(arc(x, y, rx, ry, 200, 340, 10)), 0.5), "#8F88AA")
# the lander, standing on four legs
for x0, x1 in [(76, 70), (92, 98), (80, 78), (88, 90)]:
    p.dec(line([x0, 70, x1, 84], 1.2), "#7C7896")
    p.dec(ell(x1, 84.5, 2.6, 0.9), "#7C7896")
p.add(polyp([(72, 64), (75, 58), (93, 58), (96, 64), (93, 72), (75, 72)]), gold)
p.add(polyp([(76, 58), (78, 47), (90, 47), (92, 58)]), white)
p.add(circ(84, 52.5, 3), blue)
p.dec(line([84, 47, 84, 40], 0.7), "#7C7896")
p.dec(circ(84, 39.5, 1.2), "#7C7896")
p.dec(line([74, 66, 94, 66], 0.6), "#C98A12")
# the flag and the astronaut planting it
p.dec(line([33.5, 89, 33.5, 33], 1.2), "#8E8BA6")
flag = blob([(16, 35), (24, 33.4), (33.5, 34), (33.5, 47), (24, 46.6), (16, 48.6)], 3)
p.add(flag, red)
p.add(heart(24.8, 41, 7.4), white)
astronaut(p, 44, 48, 0.95, {"suit": white, "suit2": crater, "glass": blue, "skin": skin, "hair": "#C8642B", "trim": red,
                           "blush": "#F29A9A"}, arms=("hold", "wave"), legs="stand")
for x, y in [(52, 90), (56, 93.5), (50, 96.5)]:
    p.dec(ell(x, y, 1.6, 0.8), "#B3ADCB")
pics.append(p)


# ---------- Alien Friends ----------
def alien(p, x, y, s, body, kind, extra, arm=1):
    """A little alien peeking out of the saucer: its head's middle at (x, y), a body below it and an arm waving.
    kind picks antennae and eyes: "two" (two antennae, two eyes), "one" (one big eye, one antenna) or "three" (three eyes,
    little horns). extra is the paint of the antenna balls or horns; arm is the side of the waving arm (1 right, -1
    left, 0 none)."""
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    if kind == "two":
        for sx in (-1, 1):
            p.add(curve(P([(sx * 3, -6), (sx * 5.5, -11), (sx * 8, -13)]), 1.4 * s), body)
            p.add(circ(x + sx * 8.6 * s, y - 13.4 * s, 2.2 * s), extra)
    elif kind == "one":
        p.add(curve(P([(0, -7), (1, -12), (-1, -16)]), 1.4 * s), body)
        p.add(circ(x - 1.2 * s, y - 17 * s, 2.4 * s), extra)
    else:
        for sx in (-1, 1):
            p.add(polyp(P([(sx * 3.5, -6.5), (sx * 7.5, -12.5), (sx * 7, -5)])), extra)
    p.add(blob(P([(-6.5, 5), (6.5, 5), (8.5, 12), (9, 22), (-9, 22), (-8.5, 12)]), 3), body)
    if arm:
        p.add(curve(P([(arm * 6, 9), (arm * 10, 5), (arm * 10.5, -6)]), 2.6 * s), body)
        p.add(circ(x + arm * 10.5 * s, y - 6 * s, 2.2 * s), body)
    p.add(ell(x, y, 8 * s, 7.2 * s), body)
    if kind == "two":
        for sx in (-1, 1):
            p.dec(circ(x + sx * 3 * s, y - 0.5 * s, 2.1 * s), "#FFFFFF")
            p.dec(circ(x + sx * 3 * s + 0.4 * s, y - 0.2 * s, 1.2 * s), INK)
    elif kind == "one":
        p.dec(circ(x, y - 1 * s, 3.6 * s), "#FFFFFF")
        p.dec(circ(x + 0.5 * s, y - 0.6 * s, 2.1 * s), INK)
        p.dec(circ(x - 0.2 * s, y - 1.5 * s, 0.7 * s), "#FFFFFF")
    else:
        for ex, ey in [(-3.6, 0), (0, -2.4), (3.6, 0)]:
            p.dec(circ(x + ex * s, y + ey * s, 1.5 * s), "#FFFFFF")
            p.dec(circ(x + ex * s + 0.3 * s, y + ey * s + 0.2 * s, 0.85 * s), INK)
    p.dec(line(flat(P(arc(0, 3, 2.6, 1.8, 20, 160, 8))), 0.5 * s), INK)
    for sx in (-1, 1):
        p.dec(ell(x + sx * 5.2 * s, y + 3 * s, 1.4 * s, 0.9 * s), "#FF8FB8")

p = Pic("aliens", "Alien Friends", 4, 9, 480)
sky = p.pal("#231F5E", "#33297A", "#463895")
yel = p.pal("#FFD84D")
pinkp = p.pal("#FF9EC8", "#E86FA6")
teal = p.pal("#4FD1C5")
ring = p.pal("#C9B8FF")
metal = p.pal("#DCE3F2", "#A8B3CF", "#7E8AAE")
glass = p.pal("#C6F1FF")
green = p.pal("#7ED957")
purple = p.pal("#B57BFF")
orange = p.pal("#FF9B4A")
beam = p.pal("#FFF6C2", "#FFE98A")
p.add(rect(0, 0, 100, 100), band=bline(sky, 3, 0, 0, 0, 100, 0.03))
for x, y, R1 in [(8, 8, 3.4), (24, 18, 2.8), (42, 6, 3), (62, 12, 2.6), (94, 46, 3), (6, 40, 3.2), (16, 62, 2.8),
                 (88, 70, 3.2), (70, 90, 2.6), (95, 92, 3), (34, 30, 2.4), (72, 30, 2.4)]:
    p.add(rstar(x, y, R1, R1 * 0.45), yel)
# a ringed teal planet and a pink one with craters
p.add(half_ring(85, 21, 15, 4.4, 3, -20, False), ring)
p.add(circ(85, 21, 9), teal)
p.add(half_ring(85, 21, 15, 4.4, 3, -20, True), ring)
big = circ(6, 100, 26)
p.add(big, pinkp)
for x, y, r in [(10, 82, 4), (22, 92, 3), (2, 90, 2.6)]:
    p.add(circ(x, y, r), pinkp + 1, inside=big)
# the light beam, then the saucer
p.add(polyp([(41, 66), (59, 66), (76, 101), (24, 101)]), band=bline(beam, 2, 0, 66, 0, 100))
dome = ell(50, 56, 34, 36)
p.add(dome, glass, inside=rect(0, 0, 100, 56))
n0 = len(p.shapes)
alien(p, 37, 41, 0.9, green, "two", yel, arm=-1)
alien(p, 63, 42, 0.9, orange, "three", pinkp + 1, arm=1)
alien(p, 50, 40, 0.95, purple, "one", teal, arm=0)
for sh in p.shapes[n0:]:
    sh["in"] = dome
p.add(ell(50, 64, 30, 7.5), metal + 2)
p.add(ell(50, 57, 41, 9.5), metal + 1)
p.add(ell(50, 55.5, 39, 7), metal)
p.add(ell(50, 69, 9, 2.8), beam + 1)
for k in range(7):
    x = 20 + k * 10
    yy = 58.5 + 2.2 * math.sin(math.pi * k / 6)
    p.add(circ(x, yy, 2.4), (yel, pinkp, teal)[k % 3])
p.dec(ell(26, 38, 4.6, 2, -60), "#FFFFFF")
pics.append(p)


# ---------- Space Station ----------
p = Pic("space-station", "Space Station", 5, 8, 600)
sky = p.pal("#12163F", "#1A1F52", "#232A66", "#2E367A", "#3A4290")
yel = p.pal("#FFE066")
white = p.pal("#FFFFFF")
moon = p.pal("#E4E2EE", "#BDB8D2")
far = p.pal("#E59AE8", "#C273D6")
glow = p.pal("#9EDCFF")
ocean = p.pal("#5FB4F2", "#3F94E0", "#2C76C8", "#225CA6")
land = p.pal("#7DCB5A", "#58AE45")
sand = p.pal("#F2D28C")
gold = p.pal("#F2C14E", "#C99A2E")
panel = p.pal("#4C8DF0", "#2F67CF", "#6FB0FF")
module = p.pal("#E9EDF5", "#C2CADB", "#98A3BD")
stripe = p.pal("#FF8A3D")
glass = p.pal("#A8E6FF")
skin = p.pal("#C68E5E")
red = p.pal("#F2525E")
p.add(rect(0, 0, 100, 100), band=bline(sky, 5, 0, 0, 0, 84, 0.04))
# stars and a far moon and planet
for x, y, R1 in [(6, 30, 2.6), (22, 8, 2.8), (40, 4, 2.4), (60, 8, 2.6), (90, 30, 2.8), (32, 18, 2.2), (70, 18, 2.4),
                 (96, 6, 2.4), (4, 66, 2.6), (95, 58, 2.4), (52, 66, 2.2), (30, 64, 2.4), (80, 12, 2), (4, 46, 2)]:
    p.add(rstar(x, y, R1, R1 * 0.45), yel)
for x, y in [(15, 24), (48, 13), (86, 46), (64, 70), (40, 58), (20, 50), (75, 4)]:
    p.add(sparkle(x, y, 2, 0.6), white)
mo = circ(10, 11, 7)
p.add(mo, moon)
for x, y, r in [(8, 9, 1.8), (13, 14, 1.4), (12, 7, 1.1)]:
    p.add(circ(x, y, r), moon + 1, inside=mo)
pl = circ(93, 70, 4.6)
p.add(pl, far)
p.add(ell(93, 70, 7, 1.8, -15), far + 1, inside=pl)
# the Earth below, with its glow
p.add(circ(50, 146, 66), glow)
earth = circ(50, 146, 64)
p.add(earth, band=bradial(ocean, 4, 50, 146, 44, 64, 0.03))
for pts in [[(8, 92), (16, 86), (26, 88), (30, 94), (24, 100), (12, 100)], [(56, 86), (66, 83), (76, 86), (82, 92), (74, 97), (62, 95)],
            [(38, 96), (44, 92), (50, 95), (48, 101), (40, 101)], [(86, 96), (94, 92), (100, 96), (100, 101), (88, 101)]]:
    sh = blob(pts, 4)
    p.add(sh, land, inside=earth)
    cx_ = sum(q[0] for q in pts) / len(pts)
    p.add(ell(cx_ + 2, max(q[1] for q in pts) - 3, 4, 2.2), land + 1, inside=sh)
p.add(ell(22, 90, 3, 1.6), sand, inside=earth)
p.add(ell(70, 89, 3.4, 1.6), sand, inside=earth)
for x, y, w in [(30, 85, 9), (46, 88, 7), (86, 88, 8), (14, 96, 6)]:
    p.add(blob([(x - w / 2, y), (x - w / 4, y - 1.6), (x + w / 4, y - 1.8), (x + w / 2, y), (x, y + 1)], 3), white, inside=earth)
# the solar panels, in cells of two blues, on a gold truss
for px, py in [(8, 20), (8, 45), (70, 20), (70, 45)]:
    for i in range(4):
        for j in range(3):
            p.add(rect(px + i * 5.5, py + j * 5, 5.5, 5), panel + (i + 2 * j) % 3)
    for i in range(1, 4):
        p.dec(line([px + i * 5.5, py, px + i * 5.5, py + 15], 0.5), "#1E3F8A")
    for j in range(1, 3):
        p.dec(line([px, py + j * 5, px + 22, py + j * 5], 0.5), "#1E3F8A")
    p.dec(line([px, py, px + 22, py, px + 22, py + 15, px, py + 15, px, py], 0.6), "#1E3F8A")
p.add(rect(4, 38, 92, 6), gold)
for x0 in (5, 13, 21, 73, 81, 89):
    p.dec(line([x0, 38.4, x0 + 3.5, 43.6, x0 + 7, 38.4], 0.6), "#B0862A")
for x in (19.4, 81.4):
    p.add(rect(x - 1.4, 36, 2.8, 10), gold + 1)
# the modules: a long one across, one up with a dish, one down with the docking port
p.add(rect(46, 18, 8, 16), band=bline(module, 3, 46, 0, 54, 0))
p.add(ell(50, 14, 6, 2.4), white)
p.add(polyp([(44, 14), (56, 14), (52, 18), (48, 18)]), module + 1)
p.dec(line([50, 14, 50, 9], 0.6), "#8E9BB8")
p.dec(circ(50, 8.6, 0.9), "#F2525E")
p.add(rect(46, 46, 8, 12), band=bline(module, 3, 46, 0, 54, 0))
p.add(rect(44, 57, 12, 3.4), stripe)
long_ = blob([(32, 34.5), (68, 34.5), (71, 37), (71, 45), (68, 47.5), (32, 47.5), (29, 45), (29, 37)], 2)
p.add(long_, band=bline(module, 3, 0, 34.5, 0, 47.5))
p.add(rect(28, 39.4, 44, 3), stripe, inside=long_)
for x in (36, 44, 56, 64):
    p.add(circ(x, 37.8, 1.6), glass)
for x in (40, 60):
    p.add(circ(x, 44.6, 1.3), glass)
# the astronaut on a spacewalk, tied to the station
p.dec(curve([(56, 52), (62, 58), (66, 66), (70, 70)], 0.5), "#E8ECF6")
astronaut(p, 76, 62, 0.42, {"suit": white, "suit2": module + 1, "glass": glass, "skin": skin, "hair": "#2B2230",
                            "trim": stripe, "blush": "#C96B6B"}, arms=("out", "wave"), deg=18)
# a rocket arriving from the left
rocket(p, 22, 70, 0.62, 52, {"body": white, "nose": red, "window": glass, "flame": stripe, "flame2": yel})
pics.append(p)


# ---------- Solar System ----------
def planet_face(p, x, y, r):
    """Sleepy-happy eyes and a smile on a planet of radius r, as details."""
    for sx in (-1, 1):
        p.dec(ell(x + sx * r * 0.34, y - r * 0.12, r * 0.11, r * 0.15), INK)
        p.dec(circ(x + sx * r * 0.34 - r * 0.04, y - r * 0.18, r * 0.045), "#FFFFFF")
    p.dec(line(flat(arc(x, y + r * 0.12, r * 0.22, r * 0.16, 25, 155, 8)), max(0.35, r * 0.06)), INK)

p = Pic("solar-system", "Solar System", 6, 5.8, 800)
sky = p.pal("#3A2F7A", "#2C2768", "#211F56", "#181845", "#111236")
sun = p.pal("#FFF3A6", "#FFE066", "#FFC23D", "#FF9F2E")
ray = p.pal("#FFD84D", "#FFB347")
yel = p.pal("#FFE066")
white = p.pal("#FFFFFF")
merc = p.pal("#C7C0D6", "#9E96B4")
venus = p.pal("#F7CF8A", "#E8A85C")
ocean = p.pal("#5FB4F2", "#3F8FE0")
land = p.pal("#6CC24A")
moonc = p.pal("#E6E4EE")
mars = p.pal("#EE6A44", "#B8442A")
rock = p.pal("#A89A8C", "#80736A")
jup = p.pal("#F6E1BE", "#E2B27A", "#C98A55", "#EFA06A", "#D2533E")
sat = p.pal("#F5DA98", "#E3B86A")
satring = p.pal("#EFE1B6", "#CDAE6E")
ura = p.pal("#9BE7EC", "#D2F7F9")
nep = p.pal("#5B7BF0", "#3B55C8")
comet = p.pal("#C9F3FF", "#FFF7C9")
red = p.pal("#F2525E")
p.add(rect(0, 0, 100, 100), band=bradial(sky, 5, -6, 50, 34, 120, 0.03))
# stars and sparkles
for x, y, R1 in [(30, 6, 2.4), (66, 4, 2.2), (96, 6, 2.6), (24, 22, 2), (68, 46, 2.2), (44, 56, 2), (30, 78, 2.2),
                 (44, 94, 2.4), (62, 88, 2.2), (96, 64, 2.4), (84, 96, 2.2), (98, 30, 2), (16, 92, 2.4), (14, 8, 2.2),
                 (52, 24, 2), (86, 8, 2), (8, 82, 2), (38, 82, 2), (54, 56, 2), (86, 74, 2), (70, 82, 1.8), (22, 44, 1.8),
                 (40, 26, 1.8), (56, 78, 1.8), (98, 46, 1.8)]:
    p.add(rstar(x, y, R1, R1 * 0.45), yel)
for x, y in [(36, 30, ), (22, 60), (66, 54), (50, 50), (82, 52), (94, 18), (72, 96), (36, 70), (6, 20), (60, 64), (46, 84),
             (88, 38)]:
    p.dec(sparkle(x, y, 1.8, 0.5), "#FFFFFF")
# the Sun, with its rays and a face
SX, SY = -6, 50
for k in range(13):
    a = -84 + k * 14
    tip = at(SX, SY, 38, a)
    l, r_ = at(SX, SY, 29, a - 5.5), at(SX, SY, 29, a + 5.5)
    p.add(polyp([l, tip, r_]), ray + k % 2)
p.add(circ(SX, SY, 31), band=bradial(sun, 4, SX, SY, 8, 31))
for sx in (-1, 1):
    p.dec(ell(9 + sx * 4.5, 44, 1.3, 1.8), INK)
    p.dec(circ(9 + sx * 4.5 - 0.4, 43.4, 0.5), "#FFFFFF")
    p.dec(ell(9 + sx * 7, 50, 1.8, 1.1), "#FF8A5B")
p.dec(line(flat(arc(9, 49.5, 3.4, 2.6, 25, 155, 8)), 0.6), INK)
# Mercury and Venus
mc = circ(32, 34, 3)
p.add(mc, merc)
p.add(circ(33, 35.5, 1.1), merc + 1, inside=mc)
vn = circ(33, 62, 4.4)
p.add(vn, venus)
for y in (60.6, 64.2):
    p.add(ell(33, y, 5, 1.1), venus + 1, inside=vn)
# the Earth and the Moon
ea = circ(45, 40, 5.6)
p.add(ea, ocean)
p.add(ell(45, 43, 6, 3.4), ocean + 1, inside=ea)
for pts in [[(41, 37), (44, 35.5), (46, 37.5), (44, 40), (41.5, 40)], [(47, 41), (50, 40), (50.5, 44), (47.5, 45)]]:
    p.add(blob(pts, 3), land, inside=ea)
planet_face(p, 45, 40, 5.6)
p.add(circ(53.5, 32, 2), moonc)
# Mars
ma = circ(48, 68, 4)
p.add(ma, mars)
p.add(ell(49.5, 70, 2.2, 1.4), mars + 1, inside=ma)
planet_face(p, 48, 67.5, 4)
# the asteroid belt
for k in range(22):
    t = k / 21
    x = 60 + 3.2 * math.sin(k * 1.7) + (t - 0.5) * 4
    y = 3 + t * 94
    r = 1.6 + (k % 3) * 0.35
    pts = [at(x, y, r * (0.8 + 0.25 * math.sin(j * 2.3 + k)), j * 60) for j in range(6)]
    p.add(blob(pts, 3), rock + k % 2)
# Jupiter, with its bands and red spot
JX, JY, JR = 77, 25, 12.5
jp = circ(JX, JY, JR)
p.add(jp, jup)
for y, h, c in [(-10, 3, 1), (-4.5, 3.2, 2), (1.2, 3, 3), (6.6, 3, 1)]:
    p.add(blob([(JX - JR - 1, JY + y), (JX, JY + y + 0.9), (JX + JR + 1, JY + y), (JX + JR + 1, JY + y + h), (JX, JY + y + h + 0.9),
                (JX - JR - 1, JY + y + h)], 3), jup + c, inside=jp)
p.add(ell(JX + 5, JY + 4, 3.2, 2), jup + 4, inside=jp)
planet_face(p, JX - 2, JY - 1, 9)
# Saturn and its rings
SAX, SAY = 76, 66
p.add(half_ring(SAX, SAY, 15, 4.6, 2.6, -16, False), satring)
p.add(half_ring(SAX, SAY, 12.2, 3.6, 2, -16, False), satring + 1)
sa = circ(SAX, SAY, 8)
p.add(sa, sat)
p.add(polyp(turn([(SAX - 9, SAY - 4.6), (SAX + 9, SAY - 4.6), (SAX + 9, SAY - 2.2), (SAX - 9, SAY - 2.2)], SAX, SAY, -16)), sat + 1, inside=sa)
p.add(half_ring(SAX, SAY, 15, 4.6, 2.6, -16, True), satring)
p.add(half_ring(SAX, SAY, 12.2, 3.6, 2, -16, True), satring + 1)
planet_face(p, SAX, SAY - 0.5, 7)
# Uranus with its upright ring, and Neptune
p.add(half_ring(92, 46, 9.5, 2.8, 1.6, 72, False), ura + 1)
p.add(circ(92, 46, 5.2), ura)
p.add(half_ring(92, 46, 9.5, 2.8, 1.6, 72, True), ura + 1)
planet_face(p, 92, 46, 5.2)
ne = circ(91, 86, 5.6)
p.add(ne, nep)
p.add(ell(89, 89, 2, 1.2), nep + 1, inside=ne)
planet_face(p, 91, 85.5, 5.6)
# a comet, flying across the top
tail = [(36, 14), (52, 4), (58, 7), (54, 9.5), (60, 12), (38, 16.6)]
p.add(blob(tail, 3), comet + 1)
p.add(blob([(36.5, 14.5), (52, 8), (55, 9.6), (38.4, 16)], 3), comet)
p.add(circ(36, 15.4, 2.6), white)
# a satellite circling the Earth
for sx in (-1, 1):
    p.add(rect(38 + sx * 4.2 - 1.8, 49.2, 3.6, 2.6), ocean + 1)
p.add(rect(36.3, 48.9, 3.4, 3.2), sat + 1)
p.dec(line([34.4, 50.5, 41.6, 50.5], 0.4), "#C9A96A")
# a little rocket on its way to Mars
rocket(p, 26, 86, 0.5, 38, {"body": white, "nose": red, "window": ura, "flame": sun + 3, "flame2": sun + 1})
pics.append(p)
