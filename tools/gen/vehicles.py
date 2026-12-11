"""Things That Go shelf: a little car, a hot-air balloon, a fire truck, a little airplane, the harbor and a busy
street."""
import math
from shapes import *
from royal import INK
from bugs import dotted_path
from families import features, head, stander, dog, Clip
from children import kid, ties

pics = []
WHITE = "#FFFFFF"


# ---------- helpers ----------

def wheel(p, x, y, r, tyre, hub, ink=INK, spokes=0):
    """A wheel: a tyre of radius r, a hub half as wide, and a dot in the middle (deco)."""
    p.add(circ(x, y, r), tyre)
    p.add(circ(x, y, r * 0.5), hub)
    p.dec(circ(x, y, max(0.5, r * 0.13)), ink)
    for k in range(spokes):
        p.dec(line(flat([at(x, y, r * 0.18, k * 360 / spokes + 20), at(x, y, r * 0.44, k * 360 / spokes + 20)]), max(0.3, r * 0.06)), ink)

def puff_cloud(p, cx, cy, s, c, base=None):
    """A puffy cloud about 22*s wide, its middle at (cx, cy); base, a paint, adds a flat shadow underneath."""
    if base:
        p.add(ell(cx, cy + 4.4 * s, 11.2 * s, 3.6 * s), base)
    for dx, dy, r in [(-6.5, 1, 4.4), (0, -2, 6), (6.5, 1, 4.4)]:
        p.add(circ(cx + dx * s, cy + dy * s, r * s), c)
    p.add(rect(cx - 6.5 * s, cy + 1 * s, 13 * s, (3.6 if base else 4.4) * s), c)

def bird(p, x, y, s, col="#4E5A7A", w=0.5):
    """A far-off bird: two little arcs, as a detail."""
    p.dec(line(flat(arc(x - 1.6 * s, y, 1.6 * s, 1.1 * s, 200, 340, 6)) + flat(arc(x + 1.6 * s, y, 1.6 * s, 1.1 * s, 200, 340, 6)), w), col)

def sun(p, x, y, r, c, rays=None, n=10):
    """A round sun of radius r; rays, a paint, adds n pointed rays joined to it."""
    if rays:
        for k in range(n):
            a = k * 360 / n
            p.add(polyp([at(x, y, r * 0.8, a - 13), at(x, y, r * 1.55, a), at(x, y, r * 0.8, a + 13)]), rays)
    p.add(circ(x, y, r), c)


# ---------- Little Car ----------
p = Pic("little-car", "Little Car", 1, 20, 240)
sky = p.pal("#BFE6FF")
grass = p.pal("#8ED16B")
red = p.pal("#FF5A5F")
white = p.pal("#FFFFFF")
dark = p.pal("#3B3F52")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 86, 14, 7.5, yel)
puff_cloud(p, 22, 15, 1.0, white)
puff_cloud(p, 56, 9, 0.7, white)
p.add(blob([(-4, 85), (30, 82), (70, 83.5), (104, 81), (104, 104), (-4, 104)], 4), grass)
# a puff from the exhaust
p.add(circ(6, 64.5, 2.8), white)
p.add(circ(5.5, 57.5, 2.2), white)
# the body: a long rounded tub with a round dome on top
p.add(blob([(14, 74), (12.5, 62), (16, 53), (26, 49), (50, 47.5), (78, 48), (87, 52), (90.5, 61), (89.5, 71), (85, 76), (50, 77)], 5), red)
p.add(ell(51, 50, 22, 22), red, inside=rect(0, 0, 100, 60))
# bumpers
p.add(blob([(85, 67.5), (92.5, 67), (94, 71), (91.5, 74.5), (85, 74.5)], 3), white)
p.add(blob([(17, 67.5), (11.5, 68), (10.5, 71.5), (13, 74.5), (17, 74.5)], 3), white)
# the round window, and the headlight
p.add(circ(51, 41, 10), white)
p.dec({"ring": [51, 41, 10.4, 1.3]}, "#C23A40")
p.dec(ell(47, 37, 3.2, 1.7, -40), "#D9F2FF")
p.add(circ(85, 58, 4.4), yel)
p.dec(ell(83.8, 56.7, 1.4, 0.9, -30), WHITE)
# the door and its handle
p.dec(line(flat(smooth([(43, 70), (42.5, 58), (44, 54.5), (51, 54), (58, 54.5), (59.5, 58), (59, 70), (51, 70.5), (43, 70)], False, 5)), 0.9), "#C23A40")
p.dec(line([53, 59, 57, 59], 1.5), "#C23A40")
# big wheels
for x in (30, 72):
    wheel(p, x, 75, 10.5, dark, white)
    p.dec(circ(x, 75, 1.4), "#B8BEC9")
pics.append(p)


# ---------- Hot Air Balloon ----------
def envelope_hw(y, top, R, bottom, neck):
    """Half the width of a balloon's envelope at height y: round on top (radius R, from top), then easing in to the
    neck at the bottom."""
    cy = top + R
    if y <= cy:
        return R * math.sqrt(max(0.0, 1 - ((cy - y) / R) ** 2))
    t = (y - cy) / (bottom - cy)
    return neck + (R - neck) * math.cos(t * math.pi / 2) ** 1.25

def envelope(cx, top, R, bottom, neck, steps=40):
    ys = [top + (bottom - top) * k / steps for k in range(steps + 1)]
    return polyp([(cx + envelope_hw(y, top, R, bottom, neck), y) for y in ys] +
                 [(cx - envelope_hw(y, top, R, bottom, neck), y) for y in ys[::-1]])

def balloon_gores(cx, top, R, bottom, neck, n, steps=30):
    """The n gores of a balloon's envelope, as polygons, left to right; the outer ones look narrower, as on a ball."""
    ys = [top + (bottom - top) * k / steps for k in range(steps + 1)]
    ts = []
    for j in range(n + 1):
        a = -90 + j * 180 / n
        ts.append(0.55 * math.sin(math.radians(a)) + 0.45 * a / 90)
    out = []
    for k in range(n):
        left = [(cx + ts[k] * envelope_hw(y, top, R, bottom, neck), y) for y in ys]
        right = [(cx + ts[k + 1] * envelope_hw(y, top, R, bottom, neck), y) for y in ys]
        out.append(polyp(left + right[::-1]))
    return out

p = Pic("hot-air-balloon", "Hot Air Balloon", 2, 18, 240)
sky = p.pal("#BDE7FF")
white = p.pal("#FFFFFF")
red = p.pal("#FF5A5F")
yel = p.pal("#FFD447")
blue = p.pal("#4F8DF0")
tan = p.pal("#E2AD6B")
brown = p.pal("#A8693F")
green = p.pal("#8ED16B")
p.add(rect(0, 0, 100, 100), sky)
p.add(blob([(-4, 93), (20, 90), (46, 92.5), (74, 89.5), (104, 92), (104, 104), (-4, 104)], 4), green)
puff_cloud(p, 14, 15, 0.8, white)
puff_cloud(p, 88, 50, 0.8, white)
puff_cloud(p, 14, 72, 0.7, white)
CX, TOP, RR, BOT, NECK = 50, 5, 30, 67, 7.5
for k, g in enumerate(balloon_gores(CX, TOP, RR, BOT, NECK, 7)):
    p.add(g, [red, yel, blue, red, blue, yel, red][k])
env = envelope(CX, TOP, RR, BOT, NECK)
# below a white band of scallops, the bottom of the envelope is all one blue
p.add(rect(0, 55, 100, 20), blue, inside=env)
p.add(polyp([(10, 50.5), (90, 50.5), (90, 55)] + [(87.5 - k * 5, 58.5 if k % 2 == 0 else 55) for k in range(16)] + [(10, 55)]), white, inside=env)
# the skirt, the ropes and the basket
p.add(polyp([(CX - NECK - 0.3, 66), (CX + NECK + 0.3, 66), (CX + 6.4, 72), (CX - 6.4, 72)]), red)
for sx in (-1, 1):
    p.add(line([CX + sx * 5.2, 71, CX + sx * 9, 80], 1.9), brown)
p.add(blob([(39.5, 79.5), (60.5, 79.5), (59, 88.5), (56, 90), (44, 90), (41, 88.5)], 3), tan)
p.add(blob([(38.5, 77.6), (61.5, 77.6), (62, 80), (61.5, 82.4), (38.5, 82.4), (38, 80)], 3), brown)
for x in (44.5, 50, 55.5):
    p.dec(line([x, 82.6, x, 89.6], 0.6), "#B9824A")
p.dec(line([40.6, 86.2, 59.4, 86.2], 0.6), "#B9824A")
# a shine on the balloon, and birds
p.dec(ell(34, 20, 2.2, 5.8, 32), "#FFFFFF")
for x, y in [(78, 12), (86, 8), (90, 17)]:
    bird(p, x, y, 1.1, w=0.7)
pics.append(p)


# ---------- Fire Truck ----------
p = Pic("fire-truck", "Fire Truck", 3, 10.5, 480)
sky = p.pal("#BDE7FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
green = p.pal("#8ED16B")
gray = p.pal("#C3C8D6")
red = p.pal("#EF3B3B")
dred = p.pal("#C2283A")
dark = p.pal("#3B3F52")
blue = p.pal("#4FA3F7")
skin = p.pal("#8D5A3B")
p.add(rect(0, 0, 100, 100), sky)
sun(p, 11, 11, 6.5, yel, yel, 9)
puff_cloud(p, 40, 12, 0.9, white)
puff_cloud(p, 84, 14, 0.7, white)
p.add(rect(0, 74, 100, 6), green)
p.add(rect(0, 80, 100, 20), gray)
for x in range(4, 100, 16):
    p.add(rect(x, 91, 9, 2.6), white)
# the ladder on top, on two posts
for x in (14, 52):
    p.add(rect(x - 1.6, 38, 3.2, 6), dark)
p.add(rect(4, 31.5, 56.2, 2.4), white)
p.add(rect(4, 37.6, 56.2, 2.4), white)
for k in range(10):
    p.add(rect(4 + k * 6, 31.5, 2.2, 8.5), white)
# the back of the truck and the cab
p.add(blob([(6, 74), (5.5, 46), (7, 43.5), (10, 43), (64, 43), (64, 74)], 2), red)
p.add(blob([(62, 74), (62, 33), (78, 32), (86, 33.5), (90.5, 40), (93, 52), (93.5, 74)], 3), red)
# arches over the wheels
for x in (23, 77):
    p.add(circ(x, 76, 11), dred, inside=rect(0, 0, 100, 74))
# lockers, the hose reel and the stripe
for x0, x1 in [(36, 47), (49, 60)]:
    p.add(blob([(x0, 46.5), (x1, 46.5), (x1, 62), (x0, 62)], 1), dred)
    p.dec(line([x0 + 3, 54, x1 - 3, 54], 0.9), "#8F1F2B")
for y in (50, 58):
    p.dec(line([37.5, y, 45.5, y], 0.4), "#8F1F2B")
    p.dec(line([50.5, y, 58.5, y], 0.4), "#8F1F2B")
p.add(circ(21, 55, 10), gray)
p.add(circ(21, 55, 7.6), yel)
p.add(circ(21, 55, 2.6), gray)
p.dec({"ring": [21, 55, 5.1, 0.45]}, "#D9A21F")
p.dec(circ(21, 55, 0.8), INK)
p.add(rect(5, 64.5, 88.5, 3.6), white)
# the cab's window, with the firefighter waving
win = blob([(66.5, 56), (66.5, 38.5), (68.5, 36.5), (82, 36.5), (85.5, 38), (87.5, 44), (88, 56)], 2)
p.add(win, sky)
n0 = len(p.shapes)
p.add(blob([(72, 60), (73, 53.5), (76.5, 52), (84.5, 52), (88, 53.5), (89, 60)], 3), dark)
p.add(rect(78.6, 49.5, 4.4, 4), skin)
p.add(circ(80.8, 46.5, 5.2), skin)
p.add(blob([(74.8, 45.4), (75.4, 41), (78.3, 38.6), (80.8, 38.2), (83.3, 38.6), (86.2, 41), (86.8, 45.4)], 3), yel)
p.add(ell(80.8, 44.6, 7.4, 1.5), yel)
# the waving arm
p.add(line([75.5, 55, 72, 50, 71, 44.5], 3.4), dark)
p.add(rect(68.8, 43.4, 4.4, 2.2), yel)
p.add(circ(71, 40.8, 2.7), skin)
p.add(ell(68.6, 42, 1.3, 0.9, -30), skin)
for sh in p.shapes[n0:]:
    sh["in"] = win
p.dec(rect(79.4, 39.8, 2.8, 2.8), "#EF3B3B")
features(p, 80.8, 47.6, 4.6, blush="#C0707A")
p.dec(dict(line([76, 56.2, 88, 56.2], 0.9), **{"in": win}), "#FFD447")
for k in (0, 1):
    p.dec(line(flat(arc(71, 40.8, 4.6 + k * 1.6, 4.6 + k * 1.6, 200, 250, 6)), 0.5), "#3B3F52")
# the flashing light on the roof
p.add(rect(74.5, 30, 9, 2.6), gray)
p.add(ell(79, 30, 3.8, 3.4), blue, inside=rect(0, 0, 100, 30))
for a in (-160, -125, -90, -55, -20):
    p.dec(line(flat([at(79, 29, 5.4, a), at(79, 29, 8, a)]), 0.9), "#FFB31A")
p.dec(ell(77.8, 28, 1, 0.7, -20), WHITE)
# the door, the grille, the headlight and the bumper
p.dec(line([69, 60.5, 73, 60.5], 0.9), "#8F1F2B")
p.add(rect(89.5, 49, 4.5, 8), gray)
for y in (51, 53, 55):
    p.dec(line([90, y, 93.6, y], 0.4), "#8E95A8")
p.add(circ(91, 61, 2.6), yel)
p.add(blob([(86, 69), (95.5, 69), (96, 74), (86, 74)], 1), gray)
p.add(blob([(3.5, 69), (8, 69), (8, 74), (3.5, 74)], 1), gray)
# the wheels
for x in (23, 77):
    wheel(p, x, 76, 8.5, dark, gray, spokes=5)
pics.append(p)


# ---------- Little Airplane ----------
def round_bird(p, x, y, s, body, wing, d=1, beak="#FF9A3C"):
    """A little round bird flying, its middle at (x, y), about 9*s wide, facing right (d=1) or left (d=-1)."""
    p.add(polyp([(x - d * 2 * s, y - 0.8 * s), (x - d * 6.6 * s, y - 3.4 * s), (x - d * 6.2 * s, y + 2.4 * s)]), body)
    p.add(circ(x, y, 3.4 * s), body)
    p.add(ell(x - d * 0.6 * s, y - 2 * s, 3 * s, 1.7 * s, d * 35), wing)
    p.dec(polyp([(x + d * 3 * s, y - 0.4 * s), (x + d * 5 * s, y + 0.3 * s), (x + d * 3 * s, y + 1 * s)]), beak)
    p.dec(circ(x + d * 1.6 * s, y - 0.6 * s, 0.55 * s), INK)

p = Pic("airplane", "Little Airplane", 4, 9, 480)
sky = p.pal("#A9DBFF", "#CDEBFF")
white = p.pal("#FFFFFF")
cloud = p.pal("#E0ECFA")
yel = p.pal("#FFD447")
hill = p.pal("#B5E08A", "#8ED16B", "#5DB55A")
tree = p.pal("#3F9555")
field = p.pal("#F5D77E")
red = p.pal("#F2525E")
gray = p.pal("#B8BEC9")
glass = p.pal("#A6E3F7")
brown = p.pal("#A8693F")
skin = p.pal("#E8B98F")
purple = p.pal("#B77BF0")
orange = p.pal("#FF9A3C")
p.add(rect(0, 0, 100, 100), band=bline(sky, 2, 0, 0, 0, 80, 0.04))
sun(p, 87, 12, 6.6, yel, yel, 10)
puff_cloud(p, 16, 14, 1.05, white, cloud)
puff_cloud(p, 58, 9, 0.75, white, cloud)
puff_cloud(p, 86, 52, 0.8, white, cloud)
puff_cloud(p, 10, 58, 0.7, white, cloud)
# the hills, with fields, a little house and trees
p.add(blob([(-6, 80), (14, 70), (34, 68), (52, 74), (60, 80), (-6, 90)], 4), hill)
p.add(blob([(40, 82), (62, 71), (84, 67), (106, 72), (106, 90), (40, 92)], 4), hill)
mid = blob([(-6, 86), (18, 78), (44, 79), (70, 83), (106, 80), (106, 106), (-6, 106)], 4)
p.add(mid, hill + 1)
for k, (x0, x1) in enumerate([(14, 24), (54, 64), (76, 84)]):
    p.add(polyp([(x0, 75), (x1, 75), (x1 + 5, 106), (x0 + 5, 106)]), field, inside=mid)
p.add(blob([(-6, 94), (20, 90), (50, 92.5), (80, 89.5), (106, 92), (106, 106), (-6, 106)], 4), hill + 2)
# a house on the far hill, and round trees
p.add(rect(26, 62, 9, 7), white)
p.add(polyp([(24.6, 62.4), (30.5, 57), (36.4, 62.4)]), red)
p.add(rect(29.4, 64.5, 2.4, 4.5), brown)
for x, y, r in [(40, 66, 3.2), (72, 66, 3.4), (92, 68, 3.6), (8, 72, 3.2)]:
    p.add(rect(x - 1.3, y + r - 1.5, 2.6, 4.6), brown)
    p.add(circ(x, y, r), tree)
for x, y in [(6, 97), (34, 96), (62, 97), (90, 96)]:
    flower(p, x, y, 1.8, 2.1, [white], yel, 1.35)

# the plane, climbing, with its pilot
CX, CY, S, DEG = 50, 42, 1.05, -9
Q = lambda pts: turn([(CX + a * S, CY + b * S) for a, b in pts], CX, CY, DEG)
T = lambda a, b: Q([(a, b)])[0]
# a dotted trail behind it
dotted_path(p, [(-2, 34), (5, 38), (10, 45), (6, 51), (1, 46), (5, 40), (12, 42), T(-33, 0)], "#6F86A8", 0.8, 1.6, 1.6)
# the scarf, flying back in the wind
for pts, w in [([(-9, -10.5), (-15, -16), (-21, -15), (-27, -20.5)], [3.6, 3.4, 3.2, 3]),
               ([(-9, -9), (-15, -12.5), (-20, -11), (-24, -14.5)], [3.4, 3.2, 3, 2.8])]:
    p.add(tube(Q(pts), w)[0], purple)
    ex, ey = T(*pts[-1])
    for k in (-1, 0, 1):
        p.dec(line(flat([turn([(ex + k * 0.9, ey - 0.6)], ex, ey, DEG - 40)[0], turn([(ex + k * 0.9 - 1.6, ey - 2)], ex, ey, DEG - 40)[0]]), 0.45), "#8A55D6")
# the pilot: body, arm waving, head, cap and goggles
p.add(blob(Q([(-12, -4), (-11, -11), (-6, -13), (0, -11), (1, -4)]), 3), brown)
p.add(line(flat(Q([(-2, -10), (3, -15), (4, -22)])), 3.2 * S), brown)
hx, hy = T(4.2, -24.5)
p.add(circ(hx, hy, 2.6 * S), skin)
p.add(polyp(Q([(-9.5, -17), (-1.5, -17), (-1.5, -10.5), (-9.5, -10.5)])), skin)
p.add(blob(Q([(-11.5, -11.4), (-5.5, -9.2), (-0.6, -11.4), (-5.5, -13.6)]), 3), purple)
fx, fy = T(-5.5, -19.5)
p.add(circ(fx, fy, 5.8 * S), skin)
p.add(blob(Q([(-11.7, -19), (-11, -23.5), (-8, -26.4), (-4, -27), (0, -25.6), (0.6, -22.4), (-3, -23.6), (-7.5, -23.2), (-9.4, -20),
               (-9.6, -16), (-11.6, -15.5)]), 3), brown)
for sx in (-1, 1):
    gx, gy = T(-5.5 + sx * 2.8, -23.4)
    p.add(circ(gx, gy, 2.1 * S), glass)
    p.dec({"ring": [round(gx, 2), round(gy, 2), round(2.3 * S, 2), 0.7]}, "#6B7385")
    p.dec(circ(gx - 0.6, gy - 0.6, 0.55), WHITE)
# the windshield
p.add(polyp(Q([(2, -8), (4.5, -15.5), (7, -15.5), (8.5, -8)])), glass)
# the body
body = blob(Q([(30, -1), (27, -6.5), (18, -9), (4, -9.5), (-12, -7.5), (-26, -4.5), (-32, -3), (-32, 1.5), (-24, 4), (-10, 6.5),
               (6, 8), (20, 7.5), (28, 4)]), 4)
p.add(body, red)
p.add(polyp(Q([(23, -12), (40, -12), (40, 12), (25, 12)])), white, inside=body)
p.add(polyp(Q([(-40, 0.6), (40, -0.2), (40, 2.8), (-40, 3.6)])), white, inside=body)
fin = blob(Q([(-21, -5), (-27, -18.5), (-33, -19.5), (-34.5, -15), (-32, -3)]), 3)
p.add(fin, red)
hx2, hy2 = T(-29.5, -11.5)
p.add(heart(hx2, hy2, 6, deg=DEG), white)
p.add(ell(*T(-27, 2), 8.5 * S, 2.4 * S, DEG - 4), yel)
# the near wing
p.add(blob(Q([(-6, 3.5), (14, 3.5), (15, 8), (9, 18), (2, 21), (-7, 19), (-9, 12)]), 3), yel)
p.dec(line(flat(Q([(-5, 9), (11, 9)])), 0.5), "#D9A21F")
sx_, sy_ = T(2, 14)
p.add(rstar(sx_, sy_, 3.8, 1.7, DEG), red)
# the propeller
p.add(ell(*T(32.5, -8.2), 1.8 * S, 5.8 * S, DEG), gray)
p.add(ell(*T(32.5, 6.2), 1.8 * S, 5.8 * S, DEG), gray)
p.add(ell(*T(32, -1), 2.8 * S, 3.2 * S, DEG), yel)
for a0, a1 in [(-70, -30), (30, 70)]:
    p.dec(line(flat(Q(arc(31, -1, 7, 15, a0, a1, 6))), 0.6), "#FFFFFF")
# the face
features(p, *T(-5.5, -18.6), 5.2 * S, blush="#F29AA6")
p.dec(line(flat(Q([(-9.3, -23.4), (-11.4, -22.8)])), 0.7), "#5A3A28")
p.dec(line(flat(Q([(-2.7, -23.4), (-0.3, -23.8)])), 0.7), "#5A3A28")
p.dec(line(flat(Q([(-8.3, -23.4), (-2.7, -23.4)])), 0.6), "#5A3A28")
# little birds flying along
round_bird(p, 74, 28, 0.9, orange, yel)
round_bird(p, 66, 64, 0.75, orange, yel)
for x, y in [(36, 8), (42, 12), (70, 40)]:
    bird(p, x, y, 1, w=0.5)
pics.append(p)


# ---------- The Harbor ----------
def sailboat(p, x, y, s, c, d=1):
    """A sailing boat, the middle of its waterline at (x, y), about 30*s wide and 34*s tall, its bow to the right (d=1)
    or left (d=-1). c maps hull, rim (a stripe along the hull), sail (two paints for its stripes), jib (two paints)
    and mast (a deco color); stripes, optional, gives the number of bands on each sail (4 and 3)."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    hull = polyp([(X(-13), Y(-5)), (X(15), Y(-5.5)), (X(10), Y(0)), (X(-10.5), Y(0))])
    p.add(hull, c["hull"])
    if c.get("rim"):
        p.add(polyp([(X(-14), Y(-5.6)), (X(16), Y(-6)), (X(16), Y(-3.6)), (X(-14), Y(-3.2))]), c["rim"], inside=hull)
    main = polyp([(X(-0.4), Y(-33)), (X(-0.4), Y(-7)), (X(-12), Y(-7))])
    jib = polyp([(X(1.2), Y(-29)), (X(1.2), Y(-7)), (X(12.5), Y(-7))])
    for sh, (c1, c2), n in [(main, c["sail"], c.get("stripes", (4, 3))[0]), (jib, c["jib"], c.get("stripes", (4, 3))[1])]:
        p.add(sh, c1)
        for k in range(n):
            if (n - 1 - k) % 2:
                y0 = -7 - (k + 1) * 26 / n
                p.add(rect(x - 16 * s, Y(y0), 32 * s, 26 / n * s), c2, inside=sh)
    p.dec(line([X(0.4), Y(-34.5), X(0.4), Y(-5.5)], max(0.5, 0.8 * s)), c["mast"])
    p.dec(polyp([(X(0.4), Y(-34.5)), (X(5), Y(-33.4)), (X(0.4), Y(-32.2))]), c.get("flag", "#F2525E"))

def gull_fly(p, x, y, s, white, gray, deg=0):
    """A seagull flying towards us, wings up, its middle at (x, y), about 14*s wide."""
    for sx in (-1, 1):
        pts = turn([(x + sx * 0.8 * s, y), (x + sx * 3.6 * s, y - 2.8 * s), (x + sx * 7 * s, y - 1.6 * s)], x, y, deg)
        p.add(tube(pts, [1.6 * s, 1.5 * s, 1.0 * s])[0], white)
        tip = pts[-1]
        p.dec(circ(tip[0], tip[1], 0.7 * s), "#8E95A8")
    p.add(ell(x, y + 0.2 * s, 1.6 * s, 1.3 * s, deg), white)
    p.dec(polyp([(x - 0.4 * s, y + 1.1 * s), (x + 0.4 * s, y + 1.1 * s), (x, y + 1.9 * s)]), "#FF9A3C")

def gull_sit(p, x, y, s, white, gray, orange, d=1):
    """A seagull sitting, facing right (d=1) or left, its feet at (x, y), about 10*s tall."""
    p.add(ell(x - d * 0.6 * s, y - 3.4 * s, 4.2 * s, 3 * s, d * -8), white)
    p.add(circ(x + d * 2.6 * s, y - 7 * s, 2.3 * s), white)
    p.add(ell(x - d * 1.6 * s, y - 3.8 * s, 3.4 * s, 1.7 * s, d * -12), gray)
    p.dec(polyp([(x + d * 4.4 * s, y - 7.4 * s), (x + d * 7.4 * s, y - 6.6 * s), (x + d * 4.4 * s, y - 5.8 * s)]), orange)
    p.dec(circ(x + d * 3.1 * s, y - 7.6 * s, 0.5 * s), INK)
    p.dec(polyp([(x - d * 4.6 * s, y - 4.6 * s), (x - d * 7 * s, y - 4.2 * s), (x - d * 4.6 * s, y - 2.8 * s)]), "#8E95A8")
    for k in (-1, 1):
        p.dec(line([x + k * 0.8 * s, y - 0.6 * s, x + k * 0.8 * s, y], 0.4), "#FF9A3C")

def town_house(p, x, base, w, h, wall, roof, glass, wood, kind, door=True, boxes=None, frame=WHITE):
    """A tall, narrow house on the quay: walls, a roof (a gable in two shades of tile, or a flat top), windows on each
    floor and a door. roof is the first of two tile paints; boxes, a list of paints, puts flower boxes under the
    first-floor windows."""
    top = base - h
    p.add(rect(x, top, w, h), wall)
    if kind == "gable":
        p.add(polyp([(x - 0.8, top + 0.4), (x + w / 2, top - w * 0.42), (x + w + 0.8, top + 0.4)]), band=bline(roof, 2, x, 0, x + w, 0))
    elif kind == "step":
        p.add(polyp([(x, top + 0.4), (x, top - 2.5), (x + 2.2, top - 2.5), (x + 2.2, top - 5), (x + w - 2.2, top - 5),
                     (x + w - 2.2, top - 2.5), (x + w, top - 2.5), (x + w, top + 0.4)]), wall)
        p.add(circ(x + w / 2, top - 1, 1.6), glass)
    else:
        p.add(rect(x - 0.6, top - 2, w + 1.2, 2.4), roof + 1)
    cols = 2 if w >= 10 else 1
    ww, wh = 3, 4.2
    floors = int((h - 9) // 7)
    for j in range(floors):
        wy = top + 2.6 + j * 7
        for k in range(cols):
            wx = x + (w / (cols + 1)) * (k + 1) - ww / 2
            p.add(rect(wx, wy, ww, wh), glass)
            p.dec(line([wx + ww / 2, wy, wx + ww / 2, wy + wh], 0.35), frame)
            p.dec(line([wx, wy + wh / 2, wx + ww, wy + wh / 2], 0.35), frame)
            p.dec(line([wx - 0.6, wy + wh + 0.3, wx + ww + 0.6, wy + wh + 0.3], 0.6), frame)
            if boxes and j == floors - 1:
                for m in range(3):
                    bc = boxes[(k + m) % len(boxes)]
                    p.dec(circ(wx + 0.4 + m * 1.1, wy + wh - 0.1, 0.75), bc if isinstance(bc, str) else p.colors[bc - 1])
    if door:
        dx = x + w / 2 - 2
        p.add(blob([(dx, base), (dx, base - 4.6), (dx + 0.6, base - 5.8), (dx + 2, base - 6.4), (dx + 3.4, base - 5.8), (dx + 4, base - 4.6),
                    (dx + 4, base)], 2), wood)
        p.dec(circ(dx + 3.1, base - 2.6, 0.35), "#FFD447")

p = Pic("harbor", "The Harbor", 5, 8, 600)
sky = p.pal("#9DD5FF", "#BCE3FF", "#DDF1FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
sea = p.pal("#86D0F2", "#5FB8E6", "#409CD6", "#2E7FC0")
hill = p.pal("#A6DB8A", "#7CC66E")
stone = p.pal("#EADFCB", "#CDBEA3")
tile = p.pal("#E8705A", "#C9573F")
walls = [p.pal(c) for c in ["#FFB3C6", "#FFE08A", "#A8E6CF", "#A9CBFF", "#FFC38A", "#D2B8F5"]]
glass = p.pal("#7FA8D9")
wood = p.pal("#B07A50", "#8A5A3B")
red = p.pal("#F2525E")
dark = p.pal("#3B3F52")
gray = p.pal("#C3C8D6")
rock = p.pal("#B3A89A", "#8C8073")
lamp = p.pal("#FFF3A6")
navy = p.pal("#2E4A7A")
teal = p.pal("#2FB5A0")
orange = p.pal("#FF9A3C")
p.add(rect(0, 0, 100, 60), band=bline(sky, 3, 0, 0, 0, 46, 0.03))
sun(p, 10, 9, 5.5, yel, yel, 10)
puff_cloud(p, 50, 8, 0.8, white)
puff_cloud(p, 70, 16, 0.6, white)
# the hill behind the town
p.add(blob([(-6, 52), (-6, 28), (8, 22), (22, 25), (36, 20), (52, 24), (64, 27), (70, 31), (72, 52)], 4), band=bline(hill, 2, 0, 22, 0, 44, 0.03))
for x, y, r in [(18, 27, 2.6), (44, 24, 2.4), (58, 28, 2.6)]:
    p.add(circ(x, y, r), hill + 1)
# the houses along the quay
specs = [(0, 12, 23, "gable", None), (12, 11, 18, "gable", [red, yel, walls[5]]), (23, 13, 25, "flat", None),
         (36, 11, 17, "step", [red, walls[0], yel]), (47, 12, 22, "gable", None), (59, 13, 19, "flat", [walls[5], red, yel])]
for k, (x, w, h, kind, boxes) in enumerate(specs):
    town_house(p, x, 50, w, h, walls[k], tile, glass, wood + k % 2, kind, boxes=boxes)
# a striped awning over a cafe
aw = polyp([(23.6, 41.5), (35.4, 41.5), (36.4, 45.2), (22.6, 45.2)])
p.add(aw, red)
for k in range(2):
    p.add(rect(25.36 + k * 5.52, 40, 2.76, 6), white, inside=aw)
# the quay
p.add(rect(0, 50, 73, 3), stone)
p.add(rect(0, 53, 73, 6), stone + 1)
for r in range(2):
    y = 53 + r * 3
    p.dec(line([0, y, 73, y], 0.3), "#A8987C")
    for k in range(12):
        xx = k * 6.4 + (3.2 if r % 2 else 0)
        p.dec(line([xx, y + 0.15, xx, y + 2.85], 0.3), "#A8987C")
for x in (8, 30, 52):
    p.add(blob([(x - 1.3, 52), (x - 1.3, 49.2), (x, 48.4), (x + 1.3, 49.2), (x + 1.3, 52)], 2), dark)
# the rocks and the lighthouse
p.add(blob([(73, 62), (74, 54), (79, 48.5), (86, 47), (94, 46), (101, 47), (101, 63)], 4), band=bline(rock, 2, 0, 50, 0, 62))
for x, y, rx, ry in [(78, 58, 3.4, 2), (95, 57, 4, 2.2)]:
    p.add(ell(x, y, rx, ry), rock + 1)
tower = polyp([(82.5, 50.5), (95.5, 50.5), (93.4, 19.5), (84.6, 19.5)])
p.add(tower, white)
for y0 in (24, 35.5):
    p.add(rect(80, y0, 18, 5.8), red, inside=tower)
p.add(blob([(87, 50.5), (87, 46), (89, 44.4), (91, 46), (91, 50.5)], 2), wood + 1)
p.add(circ(89, 31.5, 1.6), glass)
p.add(rect(82.5, 17.4, 13, 2.4), dark)
p.add(rect(84.6, 11, 8.8, 6.6), lamp)
p.dec(line([87.5, 11, 87.5, 17.4], 0.45), "#3B3F52")
p.dec(line([90.5, 11, 90.5, 17.4], 0.45), "#3B3F52")
p.add(blob([(83.6, 11.4), (86, 7.6), (89, 6.2), (92, 7.6), (94.4, 11.4)], 3), red)
p.dec(circ(89, 5.6, 0.9), "#3B3F52")
for a in (-25, -10, 5, 175, 190, 205):
    p.dec(line(flat([at(89, 14, 6.4, a), at(89, 14, 10, a)]), 0.6), "#FFC23D")
# the sea
p.add(rect(0, 58.5, 100, 42), band=bline(sea, 4, 0, 58, 0, 100, 0.02))
p.add(rect(0, 58.5, 73, 1.6), stone + 1)
# a mooring post with a seagull on it, and a life ring on the quay wall
p.add(rect(71.4, 47.5, 3, 18.5), wood + 1)
p.add(ell(72.9, 47.5, 1.5, 0.7), wood)
gull_sit(p, 72.9, 47.6, 0.64, white, gray, "#FF9A3C")
p.add({"ring": [63, 55.6, 2.3, 1.9]}, orange)
for a in (45, 135, 225, 315):
    p.dec(line(flat([at(63, 55.6, 1.4, a), at(63, 55.6, 3.2, a)]), 0.6), "#FFFFFF")
# the ferry, coming in
fh = blob([(15.5, 60.5), (52, 60.5), (51.5, 64), (48.5, 70), (19, 70), (16, 65)], 2)
p.add(rect(23, 53.4, 23, 7.4), walls[1])
for x in (25, 30, 35, 40):
    p.add(rect(x, 55.4, 3.4, 3), glass)
p.add(rect(22, 50.6, 25, 3), red)
p.add(rect(41, 46, 4, 6), white)
p.add(rect(41, 46, 4, 2), red)
p.add(fh, navy)
p.add(rect(10, 60, 50, 4.6), white, inside=fh)
for x in range(21, 51, 4):
    p.add(circ(x, 62.3, 1.15), glass)
p.dec(line([22.6, 50.6, 22.6, 47], 0.45), "#3B3F52")
p.dec(polyp([(22.6, 47), (26.2, 48.1), (22.6, 49.2)]), "#5FB8E6")
p.dec(line([48.5, 70.4, 52, 69.8, 55, 70.6], 0.6), "#FFFFFF")
# the tugboat, puffing smoke
for x, y, r in [(10.5, 70.5, 2.4), (7, 66, 3), (3.4, 60.8, 3.3)]:
    p.add(circ(x, y, r), gray)
p.add(rect(10.2, 73, 5, 8.6), yel)
p.add(rect(10.2, 73, 5, 2.4), dark)
p.add(rect(10.2, 77.4, 5, 1.8), red)
p.add(rect(14, 77.5, 15, 7.2), white)
p.add(rect(20, 71.5, 10, 6.4), white)
p.add(rect(19, 70, 12, 2), dark)
p.add(rect(22, 73, 6, 3.4), glass)
for x in (15.5, 21.5):
    p.add(rect(x, 79.2, 3, 2.8), glass)
hull = blob([(5, 84), (40, 83.6), (43.5, 81.6), (42, 88.5), (36.5, 93.5), (9, 93.5), (5.5, 89)], 2)
p.add(hull, red)
p.add(rect(0, 83, 50, 2.4), white, inside=hull)
for x in (12, 19, 26, 33):
    p.add(circ(x, 88.6, 2), dark)
    p.dec({"ring": [x, 88.6, 1.1, 0.4]}, "#6B7385")
p.add(circ(44, 86, 2), dark)
p.dec(line([4, 94.2, 10, 93.6, 16, 94.4, 22, 93.8], 0.6), "#FFFFFF")
p.dec(line([43, 89, 46.5, 92, 50, 91], 0.6), "#FFFFFF")
# a buoy
p.add(polyp([(46.6, 74), (51.4, 74), (50.6, 79.5), (47.4, 79.5)]), red)
p.add(rect(46, 75.8, 6, 1.8), white, inside=polyp([(46.6, 74), (51.4, 74), (50.6, 79.5), (47.4, 79.5)]))
p.add(ell(49, 79.6, 3.6, 1.1), white)
p.dec(line([49, 74, 49, 71.4], 0.45), "#3B3F52")
p.dec(circ(49, 71, 0.8), "#FFD447")
# the sailboats with striped sails
sailboat(p, 68, 92, 1.0, {"hull": teal, "rim": white, "sail": (white, red), "jib": (yel, white), "mast": "#6B4A2E"})
sailboat(p, 90, 78, 0.6, {"hull": walls[3], "sail": (white, walls[3]), "jib": (walls[0], white), "mast": "#6B4A2E",
                          "flag": "#FFD447", "stripes": (3, 2)}, d=-1)
# seagulls in the sky
for x, y, s, deg in [(28, 13, 0.85, -6), (38, 19, 0.65, 8), (61, 21, 0.7, -4)]:
    gull_fly(p, x, y, s, white, gray, deg)
# little waves
for x, y in [(56, 66), (8, 76), (30, 99), (84, 95), (60, 73), (94, 66), (52, 86)]:
    p.dec(line(flat(arc(x - 1.5, y, 1.5, 0.9, 200, 340, 5)) + flat(arc(x + 1.5, y, 1.5, 0.9, 200, 340, 5)), 0.45), "#E3F5FF")
pics.append(p)


# ---------- Busy Street ----------
def toy_car(p, x, y, s, c, d=1):
    """A little car from the side, the middle of its underside at (x, y), about 26*s long, facing right (d=1) or left.
    c maps body, glass, tyre, hub and light."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    p.add(blob([(X(-12.5), Y(-2)), (X(-13), Y(-7)), (X(-10), Y(-9.5)), (X(-6), Y(-10)), (X(-4), Y(-16)), (X(5), Y(-16.4)),
                (X(8.5), Y(-10)), (X(12), Y(-9)), (X(13.5), Y(-5.5)), (X(13), Y(-1.5)), (X(10), Y(0)), (X(-10), Y(0))], 3), c["body"])
    p.add(polyp([(X(-3.2), Y(-10)), (X(-2), Y(-14.6)), (X(1.6), Y(-14.8)), (X(1.6), Y(-10))]), c["glass"])
    p.add(polyp([(X(3.2), Y(-10)), (X(3.2), Y(-14.8)), (X(4.8), Y(-14.6)), (X(7.2), Y(-10))]), c["glass"])
    p.add(circ(X(11.6), Y(-6.4), 1.5 * s), c["light"])
    for a in (-7.5, 7.5):
        wheel(p, X(a), Y(-0.6), 3.4 * s, c["tyre"], c["hub"])
    p.dec(line([X(-1), Y(-6.4), X(1.4), Y(-6.4)], 0.6 * s), "#2B2A33")

def window_face(p, x, y, r, skin, hair, style, clip, blush="#F4A3A8", **kw):
    """Someone's head seen through a window (clip), its middle at (x, y)."""
    q = Clip(p, clip)
    head(q, x, y, r, skin, hair, style, blush=blush, neck=False, **kw)

p = Pic("town-traffic", "Busy Street", 6, 6.5, 800)
sky = p.pal("#8FD0FF", "#B5E0FF", "#D8F0FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD447")
walls = [p.pal(c) for c in ["#FFB3C6", "#FFE08A", "#A8E6CF", "#A9CBFF", "#D2B8F5"]]
tile = p.pal("#E8705A", "#C9573F")
glass = p.pal("#CFE8FF", "#7FA8D9")
wood = p.pal("#A8693F")
red = p.pal("#F2525E")
dred = p.pal("#C2283A")
green = p.pal("#57C785")
orange = p.pal("#FF9A3C")
pave = p.pal("#ECE7F2", "#C9C2D8")
road = p.pal("#8C93A8")
tram_y = p.pal("#FFC93C")
dark = p.pal("#3B3F52")
gray = p.pal("#C3C8D6")
blue = p.pal("#4F8DF0")
leaf = p.pal("#6CC28A", "#3F9555")
sk = [p.pal(c) for c in ["#F9DCC4", "#E8B98F", "#C68E5E", "#8D5A3B"]]
blush = ["#F4A3A8", "#EE9C98", "#D98290", "#C0707A"]
black, brown, blonde, ginger = [p.pal(c) for c in ["#2B2230", "#7A4A2A", "#F3D27E", "#D9652B"]]
pink, purple, teal, navy = [p.pal(c) for c in ["#FF8FB8", "#B77BF0", "#2FB5A0", "#4A63B5"]]

# the sky
p.add(rect(0, 0, 100, 46), band=bline(sky, 3, 0, 0, 0, 17, 0.03))
sun(p, 8, 8, 4.6, yel, yel, 10)
puff_cloud(p, 33, 6, 0.55, white)
puff_cloud(p, 68, 4.5, 0.5, white)
for x, y in [(48, 9), (53, 6), (84, 7)]:
    bird(p, x, y, 0.8, w=0.4)
# the buildings, each with a shop and its awning
B = [(0, 19, 13, 0, "gable"), (19, 40, 17, 1, "flat"), (40, 61, 10, 2, "gable"), (61, 80, 15, 3, "flat"), (80, 100, 11, 4, "gable")]
awnings = [red, green, orange, blue, pink]
trees = [(4.5, 22, 6), (95.5, 21, 6)]
for i, (x0, x1, top, wc, kind) in enumerate(B):
    w, cx = x1 - x0, (x0 + x1) / 2
    p.add(rect(x0, top, w, 44 - top), walls[wc])
    if kind == "gable":
        p.add(polyp([(x0 - 0.6, top + 0.4), (cx, top - w * 0.36), (x1 + 0.6, top + 0.4)]), band=bline(tile, 2, x0, 0, x1, 0))
        p.add(circ(cx, top - 2.4, 1.6), glass + 1)
    else:
        p.add(rect(x0 - 0.4, top - 1.8, w + 0.8, 2.2), tile + 1)
    for wy in range(int(top) + 3, 26, 7):
        for k in range(3 if w > 20 else 2):
            n = 3 if w > 20 else 2
            wx = x0 + w * (k + 1) / (n + 1) - 1.8
            if any(wx - 0.6 < tx + r and wx + 4.2 > tx - r and wy - 0.4 < ty + r and wy + 5.4 > ty - r for tx, ty, r in trees):
                continue
            p.add(rect(wx, wy, 3.6, 4.6), glass + 1)
            p.dec(line([wx + 1.8, wy, wx + 1.8, wy + 4.6], 0.3), WHITE)
            p.dec(line([wx - 0.5, wy + 4.9, wx + 4.1, wy + 4.9], 0.6), WHITE)
    # the awning: stripes and a scalloped edge
    aw = polyp([(x0 + 1, 29), (x1 - 1, 29), (x1 - 0.2, 32.6), (x0 + 0.2, 32.6)])
    p.add(aw, awnings[i])
    ns = 3 if w > 20 else 2
    sw = (w - 0.4) / (2 * ns + 1)
    for k in range(ns):
        p.add(rect(x0 + 0.2 + sw * (2 * k + 1), 28, sw, 6), white, inside=aw)
    for k in range(2 * ns + 1):
        p.add(circ(x0 + 0.2 + sw * (k + 0.5), 32.6, sw / 2), awnings[i] if k % 2 == 0 else white, inside=rect(0, 32.5, 100, 3))
    # the shop window and door
    p.add(rect(x0 + 1.5, 35.5, w * 0.55, 8.5), glass)
    p.add(rect(x1 - w * 0.3 - 1, 35, w * 0.3, 9), wood)
    p.dec(circ(x1 - w * 0.3 + 0.2, 39.8, 0.4), "#FFD447")
# cakes in the bakery window
for cx, c in [(44.5, pink), (49.5, yel)]:
    p.add(rect(cx - 2, 40, 4, 3), c)
    p.add(ell(cx, 40, 2, 1.1), white)
    p.dec(circ(cx, 38.6, 0.5), "#F2525E")
# trees on the far pavement
for x, y, r in trees:
    p.add(rect(x - 1.2, y, 2.4, 22), wood)
    p.add(circ(x, y, r), leaf)
    p.add(circ(x + r * 0.35, y + r * 0.35, r * 0.55), leaf + 1)
# the far pavement and its kerb
p.add(rect(0, 44, 100, 6), pave)
p.add(rect(0, 49.6, 100, 1.6), pave + 1)
# the road, its zebra crossing and its lines
p.add(rect(0, 51.2, 100, 37), road)
for k in range(7):
    p.add(rect(40.5, 54 + k * 5, 19, 2.6), white)
for x in list(range(2, 38, 9)) + list(range(64, 100, 9)):
    p.add(rect(x, 69.6, 5, 1.2), white)
for y in (64.2, 66.2):
    p.dec(line([0, y, 39.5, y], 0.5), "#5F6578")
    p.dec(line([60.5, y, 100, y], 0.5), "#5F6578")
# the near pavement
p.add(rect(0, 88.2, 100, 1.6), pave + 1)
p.add(rect(0, 89.8, 100, 10.2), pave)
for x in range(4, 100, 12):
    p.dec(line([x, 90, x, 100], 0.3), "#BDB5CF")

# the tram, stopped on the left of the crossing
tram = blob([(-6, 35), (31, 34.6), (35, 36), (37, 41), (37.6, 52), (37.4, 62), (-6, 62)], 2)
p.add(tram, tram_y)
p.add(rect(-6, 33.4, 41, 2.6), white, inside=blob([(-6, 33), (31, 32.6), (35, 34), (37, 38), (-6, 40)], 2))
p.add(rect(-6, 47.6, 46, 2.2), white, inside=tram)
p.add(rect(-6, 58.6, 46, 3.6), dred, inside=tram)
tw = []
for x0 in (1, 8, 15):
    sh = rect(x0, 38, 5.2, 7.4)
    p.add(sh, glass)
    tw.append(sh)
front = blob([(29.4, 38), (34, 38), (36, 41), (36.3, 46), (29.4, 46)], 2)
p.add(front, glass)
p.add(rect(22.5, 37.6, 5.4, 20), tram_y)
p.add(rect(23.3, 38.4, 3.8, 7.6), glass)
p.add(rect(23.3, 50.4, 3.8, 6.2), glass)
p.dec(line([25.2, 37.6, 25.2, 57.6], 0.4), "#C9952A")
window_face(p, 4.6, 42.5, 2.4, sk[2], black, "puffs", tw[0], blush[2])
window_face(p, 18, 42.8, 2.4, sk[0], ginger, "short", tw[2], blush[0], glasses=INK)
window_face(p, 32.4, 42.4, 2.4, sk[3], black, "short", front, blush[3])
p.add(rect(30, 35.3, 6, 1.8), dark)
p.add(circ(35.6, 54.5, 1.5), white)
for x in (6, 28):
    p.add(circ(x, 62.4, 2.6), dark)
    p.dec(circ(x, 62.4, 0.6), "#C3C8D6")
# the traffic light by the crossing, far side
p.add(rect(39.3, 26, 1.6, 22), dark)
p.add(blob([(37.4, 14), (42.8, 14), (42.8, 27), (37.4, 27)], 1), dark)
for k, c in enumerate([red, yel, green]):
    p.add(circ(40.1, 16.4 + k * 4.2, 1.5), c)
p.dec({"ring": [40.1, 16.4, 2.1, 0.4]}, "#FF9AA2")

# the double-decker bus, stopped on the right
bus = blob([(64, 37), (66, 34.2), (70, 33.6), (100.5, 33.6), (100.5, 62), (64.6, 62), (64, 58)], 2)
p.add(bus, red)
p.add(rect(60, 47.4, 41, 2.6), white, inside=bus)
p.add(rect(60, 58.6, 41, 3.6), dred, inside=bus)
up = []
for x0, x1 in [(65.4, 73), (75, 82), (84, 91), (93, 99.5)]:
    sh = blob([(x0, 37.4), (x1, 37.4), (x1, 45), (x0, 45)], 1)
    p.add(sh, glass)
    up.append(sh)
for x0, x1 in [(80, 86.5), (89, 95.5)]:
    p.add(rect(x0, 51.6, x1 - x0, 5.6), glass)
p.add(rect(72.8, 51.2, 5, 10), glass)
p.dec(line([75.3, 51.2, 75.3, 61.2], 0.45), "#5D6273")
p.add(rect(66, 34.8, 6.4, 1.8), yel)
window_face(p, 77.5, 42, 2.4, sk[1], blonde, "bob", up[1], blush[1])
window_face(p, 87.5, 42.4, 2.4, sk[3], black, "afro", up[2], blush[3])
for x in (71, 92):
    wheel(p, x, 62.6, 3.4, dark, gray)

# people crossing the road: a mum and her daughter, and a man with his dog
stander(p, 43.4, 68.6, 2.8, dict(skin=sk[1], hair=brown, top=purple, legs=purple, shoes=dark), "long", dress=True, blush=blush[1])
kid(p, 52.6, 72.4, 0.34, {"skin": sk[3], "hair": black, "blush": "#B0606A", "shirt": yel, "pants": teal, "shoe": pink},
    hair="puff", outfit="skirt", arms=([(6.3, 11.5), (10.5, 13.8), (12.6, 12.6)], "down"), legs="stand")
ties(p, 52.6, 72.4, 0.34, "puff", "#FF8FB8")
stander(p, 59.4, 68.4, 2.8, dict(skin=sk[0], hair=ginger, top=teal, legs=navy, shoes=dark), "short", has_beard=True, glasses=INK,
        blush=blush[0])
dog(p, 64.6, 80, 0.4, orange, wood, white)
p.dec(curve([(63.2, 77.3), (63.9, 79.4), (64.6, 82.4)], 0.35), "#5A3A28")

# cars and a bike in the near lane
toy_car(p, 85, 87.6, 1.0, {"body": blue, "glass": glass, "tyre": dark, "hub": gray, "light": yel}, d=-1)
toy_car(p, 6, 87.6, 0.95, {"body": green, "glass": glass, "tyre": dark, "hub": gray, "light": yel}, d=1)
# the bike: wheels, frame, and a girl riding it
bx = 29
for x in (bx - 5, bx + 5):
    p.add({"ring": [x, 84.4, 3.2, 1.2]}, dark)
    p.dec(circ(x, 84.4, 0.5), "#3B3F52")
    for a in range(0, 360, 60):
        p.dec(line(flat([at(x, 84.4, 0.6, a), at(x, 84.4, 2.6, a)]), 0.25), "#5D6273")
p.add(line([bx - 5, 84.4, bx - 1.4, 78.6, bx + 3.6, 78.6, bx + 5, 84.4], 1.3), pink)
p.add(line([bx - 1.4, 78.6, bx, 84.4, bx + 3.6, 78.6], 1.3), pink)
kid(p, bx - 1.2, 64.6, 0.36, {"skin": sk[2], "hair": black, "blush": "#C77070", "shirt": red, "pants": navy, "shoe": dark},
    hair="bun", outfit="trousers", arms=("hip", [(6.3, 11.5), (11, 14), (13, 14.4)]), legs="sit")
p.add(line([bx + 3.6, 78.6, bx + 3.8, 70.4], 1.2), dark)
p.add(rect(bx + 1.6, 69.6, 4.8, 1.8), dark)
p.add(rect(bx - 3.4, 76.2, 5, 1.8), dark)

# the near traffic light, and a boy on a scooter on the pavement
p.add(rect(67.4, 62, 1.6, 34), dark)
p.add(rect(66.4, 95.6, 3.6, 1.6), dark)
p.add(blob([(65.5, 51), (70.9, 51), (70.9, 63.6), (65.5, 63.6)], 1), dark)
for k, c in enumerate([red, yel, green]):
    p.add(circ(68.2, 53.2 + k * 4.1, 1.5), c)
kid(p, 78, 83.6, 0.36, {"skin": sk[0], "hair": blonde, "blush": "#F2A0A8", "shirt": orange, "pants": blue, "shoe": red},
    hair="short", outfit="shorts", arms=("wave", [(6.3, 11.5), (10.5, 12.5), (12.5, 10.5)]), legs="stand", mouth="open")
p.add(rect(72, 96.4, 12.4, 1.4), teal)
p.add(line([84, 97, 83, 86.6], 1.1), teal)
p.add(rect(80.6, 86, 5.2, 1.2), dark)
for x in (73.6, 82.8):
    p.add(circ(x, 98.4, 1.5), dark)
# a flower pot on the pavement
p.add(polyp([(4, 92), (14, 92), (13, 98.6), (5, 98.6)]), wood)
for k, (x, c) in enumerate([(5.6, red), (9, yel), (12.4, pink)]):
    p.add(circ(x, 90.4, 1.9), leaf + 1)
    flower(p, x, 88.6 - (k % 2), 1.1, 1.3, [c], white if c != yel else orange, 0.8)
pics.append(p)
