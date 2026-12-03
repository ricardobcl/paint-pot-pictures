"""Toys shelf: a spinning top, a rocking horse, a toy train, a dollhouse, a toy box and a toy shop."""
import math, random
from shapes import *
from royal import INK
from bears import bear_face, sitting_bear

pics = []
WOOD_INK = "#5A3A28"


def sag_band(cx, y0, y1, rx, sag, n=16):
    """A band between two arcs that sag down by sag, as if seen from a little above, rx wide each side of cx."""
    return polyp(arc(cx, y0, rx, sag, 180, 0, n) + arc(cx, y1, rx, sag, 0, 180, n))


def spinning_top(p, cx, y0, s, cols, knob, tip, shine=None):
    """A striped spinning top: its handle's knob at (cx, y0), its tip about 76*s lower. cols are the paints of the
    stripes, top to bottom; knob and tip are paints too, shine an optional paint for a highlight."""
    X = lambda a: cx + a * s
    Y = lambda b: y0 + b * s
    p.add(rect(X(-3.5), Y(0), 7 * s, 15 * s), cols[0])
    p.add(circ(cx, Y(0), 4.6 * s), knob)
    body = blob([(cx, Y(13)), (X(16), Y(15.5)), (X(30), Y(26)), (X(34), Y(37)), (X(26), Y(49)), (X(10), Y(64)), (cx, Y(70)),
                 (X(-10), Y(64)), (X(-26), Y(49)), (X(-34), Y(37)), (X(-30), Y(26)), (X(-16), Y(15.5))])
    p.add(body, cols[0])
    edges = [Y(13)] + [Y(13 + 57 * (k + 1) / len(cols)) for k in range(len(cols) - 1)] + [Y(80)]
    for k, c in enumerate(cols):
        p.add(sag_band(cx, edges[k] - 3 * s, edges[k + 1] - 3 * s, 40 * s, 5 * s), c, inside=body)
    p.add(poly(X(-6), Y(66), X(6), Y(66), cx, Y(77)), tip)
    if shine:
        p.add(ell(X(-24), Y(35), 2.6 * s, 7.5 * s, 22), shine)


# ---------- Spinning Top ----------
p = Pic("spinning-top", "Spinning Top", 1, 20, 240)
bg = p.pal("#E6F3FF")
floor = p.pal("#FFE2B8")
red = p.pal("#EF4B5A")
yel = p.pal("#FFD447")
blue = p.pal("#4BA6E6")
green = p.pal("#62C462")
p.add(rect(0, 0, 100, 100), bg)
p.add(blob([(-4, 82), (30, 80), (70, 81), (104, 79), (104, 104), (-4, 104)]), floor)
for x, y, R1, r1 in [(12, 14, 7, 3), (88, 16, 6.5, 2.8), (14, 62, 5.5, 2.4), (88, 58, 6, 2.6)]:
    p.add(rstar(x, y, R1, r1), yel)
spinning_top(p, 50, 10, 1.05, [red, yel, blue, green, red], yel, red)
p.dec(ell(50, 92, 15, 2.4), "#E7BF8C")
for sx in (-1, 1):
    for k, (dy, r) in enumerate([(-6, 12), (6, 15)]):
        a0, a1 = (120, 220) if sx < 0 else (-40, 60)
        p.dec(line(flat(arc(50 + sx * (8 + k * 5), 50 + dy, 40 + k * 6, r, a0, a1, 10)), 1.3), "#8FB3DA")
pics.append(p)


# ---------- Rocking Horse ----------
def rocking_horse(p, cx, cy, s, c, d=1, deco_ink=WOOD_INK, small=False):
    """A wooden rocking horse facing right (d=1) or left (d=-1); (cx, cy) is the middle of its body, and it is about
    100*s long and 90*s tall, rockers included. c maps body, far (the far legs), mane, saddle, trim and rocker to
    paints, and optionally hoof. small=True, for a horse drawn small, makes the legs, the rocker's ends and the handle
    thicker, and leaves out the hooves and the stirrup."""
    k = 1.35 if small else 1
    X = lambda a: cx - d * a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    hoof = c.get("hoof", c["mane"])
    # far legs, then the rocker, then near legs
    for top, foot in [((-12, 6), (-25, 30)), ((15, 6), (27, 30))]:
        p.add(bar(X(top[0] + 4), Y(top[1]), X(foot[0] + 4), Y(foot[1]), 5 * s * k), c["far"])
    rock, _ = tube(P([(-44, 22), (-22, 32), (0, 35), (22, 32), (44, 22)]), [4 * s * k, 6 * s, 6.5 * s, 6 * s, 4 * s * k])
    p.add(rock, c["rocker"])
    for sx in (-1, 1):
        p.add(circ(X(sx * 44.5), Y(21.5), 3 * s * k), c["rocker"])
    for top, foot in [((-16, 6), (-30, 29)), ((18, 6), (32, 29))]:
        p.add(bar(X(top[0]), Y(top[1]), X(foot[0]), Y(foot[1]), 5.4 * s * k), c["body"])
        if not small:
            p.add(bar(X(foot[0] + (foot[0] - top[0]) * -0.12), Y(foot[1] - 3), X(foot[0] + (foot[0] - top[0]) * 0.06), Y(foot[1] + 1), 6 * s), hoof)
    # tail, body, neck, head
    p.add(blob(P([(20, -6), (28, -8), (35, -3), (37, 8), (34, 18), (30, 12), (29, 3), (24, -1)])), c["mane"])
    p.add(ell(cx, cy, 23 * s, 11 * s), c["body"])
    p.add(blob(P([(-14, -6), (-20, -20), (-24, -32), (-30, -38), (-38, -32), (-32, -18), (-28, -4), (-18, 6)])), c["body"])
    p.add(blob(P([(-26, -40), (-34, -46), (-44, -42), (-53, -30), (-54, -22), (-47, -18), (-38, -22), (-28, -28)])), c["body"])
    p.add(poly(X(-26), Y(-41), X(-27), Y(-52), X(-33), Y(-43)), c["body"])
    # the mane down the back of the neck
    p.add(blob(P([(-25, -47), (-18, -40), (-14, -30), (-10, -18), (-6, -8), (-12, -6), (-17, -16), (-21, -28), (-24, -38)])), c["mane"])
    # saddle and its blanket
    p.add(blob(P([(-6, -12), (12, -12), (14, -4), (11, 4), (-4, 4), (-8, -4)]), 4), c["trim"])
    p.add(blob(P([(-4, -13), (10, -13), (11, -7), (-5, -7)]), 3), c["saddle"])
    if not small:
        p.add(bar(X(3), Y(-4), X(3), Y(8), 2 * s), c["saddle"])
        p.add(rect(X(3) - 3.6 * s, Y(7.5), 7.2 * s, 5 * s), c["trim"])
    # the handle through its head
    p.add(bar(X(-28), Y(-38), X(-47), Y(-38), 3.8 * s * k), c["trim"])
    for a in (-28, -47):
        p.add(circ(X(a), Y(-38), 2.6 * s * k), c["trim"])
    w = round(0.5 * s + 0.2, 2)
    strap = c.get("strap", "#C0392B")
    p.dec(circ(X(-38), Y(-31), 1.9 * s), INK)
    p.dec(circ(X(-38.5), Y(-31.7), 0.65 * s), "#FFFFFF")
    p.dec(circ(X(-51), Y(-25), 0.9 * s), deco_ink)
    p.dec(line(flat(P([(-53, -20.5), (-47, -19.5)])), w), deco_ink)
    p.dec(line(flat(P([(-33, -24), (-43, -26), (-50, -22)])), w), strap)
    p.dec(line(flat(P([(-33, -24), (-2, -10)])), w), strap)


p = Pic("rocking-horse", "Rocking Horse", 2, 18, 240)
wall = p.pal("#DDF2FF")
floor = p.pal("#F6DDB2")
white = p.pal("#FFFFFF")
grey = p.pal("#DCE0EA")
mane = p.pal("#A0622D")
red = p.pal("#E5484D")
yel = p.pal("#FFD447")
wood = p.pal("#C98A4B")
p.add(rect(0, 0, 100, 100), wall)
p.add(rect(0, 80, 100, 20), floor)
for x, y in [(12, 14), (32, 22)]:
    p.add(heart(x, y, 10), red)
rocking_horse(p, 47, 52, 0.92, dict(body=white, far=grey, mane=mane, saddle=red, trim=yel, rocker=wood))
for x, y, r in [(40, 49, 2.2), (54, 54, 1.8), (34, 56, 1.6), (47, 47, 1.4)]:
    p.dec(circ(x, y, r), "#E2E6EE")
pics.append(p)


# ---------- Toy Train ----------
def wheel(p, x, y, r, c, hub, ink=INK):
    p.add(circ(x, y, r), c)
    p.add(circ(x, y, r * 0.5), hub)
    if r >= 5:
        p.dec(circ(x, y, r * 0.15), ink)


def block(p, x, y, w, c, side=None, top=None):
    """A toy block, its front face's top-left corner at (x, y). With side and top paints it shows those faces too."""
    if side:
        p.add(poly(x + w, y, x + w + w * 0.22, y - w * 0.18, x + w + w * 0.22, y + w * 0.82, x + w, y + w), side)
    if top:
        p.add(poly(x, y, x + w * 0.22, y - w * 0.18, x + w + w * 0.22, y - w * 0.18, x + w, y), top)
    p.add(rect(x, y, w, w), c)


p = Pic("toy-train", "Toy Train", 3, 10.5, 480)
sky = p.pal("#D4EEFF")
white = p.pal("#FFFFFF")
grass = p.pal("#A8E07E")
brown = p.pal("#A86F3C")
red = p.pal("#EF4B5A")
blue = p.pal("#4B8FE6")
yel = p.pal("#FFD447")
green = p.pal("#4FB86A")
dark = p.pal("#3C3F52")
grey = p.pal("#B8BEC9")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 12, 8), yel)
for cx, cy in [(20, 14), (60, 8)]:
    for dx, dy, r in [(-6, 2, 4.5), (0, -1, 6), (6, 2, 4.5)]:
        p.add(circ(cx + dx, cy + dy, r), white)
p.add(blob([(-6, 64), (20, 56), (50, 60), (80, 55), (106, 60), (106, 106), (-6, 106)]), grass)
for x, y, c in [(8, 93, red), (30, 95, yel), (60, 94, red), (86, 93, yel), (72, 95, red), (44, 62, yel)]:
    flower(p, x, y, 2.4, 2.6, [white], c, 1.8)
# the track: sleepers, then rails
for x in range(2, 100, 8):
    p.add(rect(x, 82, 4.5, 6), brown)
p.add(rect(0, 82.5, 100, 3.2), grey)
# smoke puffs from the chimney
for x, y, r in [(77, 31, 3.6), (72, 24, 4.4), (64, 18, 5), (53, 17, 5.2)]:
    p.add(circ(x, y, r), white)
# wagon 2 (yellow): a teddy, a duck and a block
p.add(circ(10.5, 44, 4.4), brown)
for sx in (-1, 1):
    p.add(circ(10.5 + sx * 3.6, 40.5, 1.9), brown)
p.dec(ell(10.5, 46, 2.2, 1.5), "#E9C79A")
for sx in (-1, 1):
    p.dec(circ(10.5 + sx * 1.6, 43, 0.6), INK)
p.dec(circ(10.5, 45.4, 0.5), INK)
p.add(circ(20, 46, 3.8), yel)
p.dec(poly(23.2, 45, 27, 46.3, 23.2, 47.6), "#FF8A33")
p.dec(circ(20.8, 45, 0.6), INK)
block(p, 3, 47.5, 6, green)
p.add(rect(2, 50, 24, 14), yel)
p.add(rect(1, 64, 26, 4), dark)
wheel(p, 8, 70, 4, dark, grey)
wheel(p, 20, 70, 4, dark, grey)
p.add(rect(26.5, 64.5, 3.5, 2.4), dark)
# wagon 1 (blue): blocks
block(p, 31, 42, 7, red)
block(p, 39.5, 44, 6, green)
block(p, 46.5, 41, 7, yel)
p.dec(line([33, 47.5, 35.5, 44, 38, 47.5], 0.8), "#FFFFFF")
p.dec(circ(42.5, 47, 1.3), "#FFFFFF")
p.dec(rstar(50, 44.5, 2.5, 1.1), "#FFFFFF")
p.add(rect(30, 50, 24, 14), blue)
p.add(rect(29, 64, 26, 4), dark)
wheel(p, 36, 70, 4, dark, grey)
wheel(p, 48, 70, 4, dark, grey)
p.add(rect(54.5, 64.5, 3.5, 2.4), dark)
# the engine
p.add(rect(58, 37, 20, 4.5), blue)
p.add(rect(60, 41, 15, 23), red)
p.add(rect(62.5, 44, 10, 8), yel)
p.add(rect(75, 48, 15, 16), red)
p.add(ell(90, 56, 3.5, 8), red)
p.add(rect(80, 38, 5.5, 10.5), dark)
p.add(rect(78.5, 35, 8.5, 4), dark)
p.add(circ(77, 47.5, 2.6), yel)
p.add(rect(58, 64, 36, 4), dark)
p.add(poly(88, 68, 97, 68, 92, 61), yel)
wheel(p, 66, 72, 6.5, dark, yel)
wheel(p, 82, 73.5, 5, dark, yel)
p.dec(line([66, 72, 82, 73.5], 1), "#B8BEC9")
p.dec(circ(92.5, 54, 1.4), "#FFF7C2")
p.dec(line([75, 52.5, 89, 52.5], 0.6), "#B5323F")
p.dec(line([75, 58.5, 89, 58.5], 0.6), "#B5323F")
for x in (5, 13, 21, 33, 41, 49):
    p.dec(line([x, 50, x, 64], 0.6), "#C9A21E" if x < 28 else "#2F6AB8")
pics.append(p)


# ---------- Dollhouse ----------
def window(p, x, y, w, h, glass, frame_ink="#FFFFFF", lw=0.7):
    p.add(rect(x, y, w, h), glass)
    p.dec(line([x + w / 2, y, x + w / 2, y + h], lw), frame_ink)
    p.dec(line([x, y + h / 2, x + w, y + h / 2], lw), frame_ink)


p = Pic("dollhouse", "Dollhouse", 4, 9, 480)
wall = p.pal("#ECE2FF", "#F6F0FF")
floor = p.pal("#E5BB85")
roof = p.pal("#E5484D")
frame = p.pal("#FFB3C7")
attic = p.pal("#F6E5CC")
bed_wall = p.pal("#CDE8FF")
bath_wall = p.pal("#C9F2E3")
living_wall = p.pal("#FFE0C7")
kitchen_wall = p.pal("#FFF3B0")
wood = p.pal("#B9773F")
white = p.pal("#FFFFFF")
pink = p.pal("#FF8FB1")
purple = p.pal("#9B7BE0")
grey = p.pal("#B8BEC9")
glass = p.pal("#8FD3FF")
green = p.pal("#5DBB63")
yel = p.pal("#FFD447")
p.add(rect(0, 0, 100, 100), band=bline(wall, 2, 0, 0, 0, 88))
p.add(rect(0, 88, 100, 12), floor)
for x in range(24, 90, 16):
    p.dec(line([x, 90, x - 3, 100], 0.6), "#C99A60")
# the house: chimney, roof, attic, then the frame and its four rooms
p.add(rect(70, 9, 8, 18), frame)
p.add(rect(68.5, 7, 11, 4), frame)
p.add(poly(3, 37, 50, 5, 97, 37), roof)
p.add(poly(17, 35, 50, 13, 83, 35), attic)
for k in range(5):
    y = 14 + k * 4.6
    p.dec(line([50 - (y - 5) * 47 / 32 + 2, y + 2, 50 + (y - 5) * 47 / 32 - 2, y + 2], 0.5), "#D9BE9A")
window(p, 45.5, 21, 9, 8, glass)
p.add(rect(24, 28, 10, 7), wood)
p.dec(line([24, 30.5, 34, 30.5], 0.6), "#7A4A22")
p.add(circ(68, 31.5, 3.5), yel)
p.dec(line(flat(arc(68, 31.5, 3.5, 1.4, 0, 180, 8)), 0.6), "#E5484D")
p.add(rect(9, 35, 82, 55), frame)
rooms = [(12.5, 38, bed_wall), (51.5, 38, bath_wall), (12.5, 64, living_wall), (51.5, 64, kitchen_wall)]
for x, y, c in rooms:
    p.add(rect(x, y, 36, 23), c)
    p.add(rect(x, y + 20, 36, 3), wood)
# bedroom: a window, a nightstand with a lamp, a bed
window(p, 15.5, 41, 9, 8, glass)
p.add(rect(15.5, 51, 8, 7), wood)
p.dec(line([16.5, 54.5, 22.5, 54.5], 0.5), "#7A4A22")
p.add(poly(16, 46, 23, 46, 21.5, 41.5, 17.5, 41.5), yel)
p.dec(line([19.5, 46, 19.5, 51], 0.7), "#7A4A22")
p.add(rect(27, 41, 3.4, 17), wood)
p.add(rect(45, 47, 3, 11), wood)
p.add(rect(29, 49.5, 17, 4.5), pink)
p.add(rect(29, 54, 17, 3), wood)
p.add(ell(33.5, 48.5, 3.6, 2.3), white)
for x in (34, 38, 42):
    p.dec(circ(x + 2, 51.8, 0.7), "#FFFFFF")
# bathroom: a mirror, a towel, a bubbly tub
p.add(ell(56.5, 44.5, 3.4, 4.2), glass)
p.dec(ell(55.5, 43.5, 0.8, 1.6, 20), "#FFFFFF")
p.add(rect(54, 50.5, 5.5, 7.5), pink)
p.dec(line([54, 55.5, 59.5, 55.5], 0.6), "#FFFFFF")
for x, y, r in [(64, 48, 2.3), (68, 47, 2.8), (72.5, 47.5, 2.3), (81, 48, 2.2)]:
    p.add(circ(x, y, r), white)
p.add(ell(73, 55, 12, 3.2), glass)
p.add(rect(61, 49, 24, 6), glass)
p.add(rect(60, 48.5, 26, 2), white)
p.add(circ(77, 46.5, 2.2), yel)
p.dec(poly(78.8, 45.8, 81, 46.4, 78.8, 47.2), "#FF8A33")
p.dec(circ(77.6, 45.9, 0.45), INK)
for x in (63, 83):
    p.dec(line([x, 57.5, x, 59.5], 1), "#9AA3B5")
# living room: a framed picture and a sofa with cushions
p.add(rect(25, 64.8, 12, 5), wood)
p.dec(poly(26.5, 69, 29.5, 66.3, 32, 68.2, 33.5, 67, 35.5, 69), "#5DBB63")
p.add(rect(17, 70, 28, 8), purple)
for x in (14, 44):
    p.add(rect(x, 72, 4.5, 10), purple)
p.add(rect(16, 77, 30, 5), purple)
p.dec(line([31, 70, 31, 77], 0.6), "#7458C0")
p.dec(line([18, 77, 44, 77], 0.6), "#7458C0")
p.add(ell(23.5, 74.5, 3.6, 2.8, -10), yel)
p.add(ell(38.5, 74.5, 3.6, 2.8, 10), pink)
# kitchen: a stove with a pot, a counter with fruit, a window, a fridge
p.add(rect(54, 71, 11, 13), grey)
p.add(rect(55.5, 66, 8, 5), roof)
p.dec(line([54.5, 66.5, 64.5, 66.5], 0.8), "#B5323F")
p.dec(rect(56, 76, 7, 5.5), "#7D889A")
p.dec(line([56, 73, 63, 73], 0.6), "#7D889A")
window(p, 67, 65, 9, 6.5, glass)
p.add(rect(66.5, 74, 11, 10), wood)
p.dec(line([72, 75, 72, 83], 0.5), "#7A4A22")
p.add(ell(72, 72.5, 4.6, 2.4), yel)
p.add(circ(70.5, 71, 1.9), green)
p.add(circ(73.6, 70.8, 1.9), roof)
p.add(rect(79, 65.5, 7.5, 18.5), white)
p.dec(line([79, 72, 86.5, 72], 0.6), "#C9CED8")
for y in (69, 76):
    p.dec(line([80.5, y - 1.5, 80.5, y + 1.5], 0.8), "#9AA3B5")
# a plant and a ball beside the house
p.add(poly(1, 80, 8, 80, 7, 90, 2, 90), roof)
for a in (-50, -90, -130):
    lx, ly = at(4.5, 78, 4.5, a)
    p.add(ell(lx, ly, 4.2, 1.8, a), green)
p.add(circ(95, 93, 4), yel)
p.add(circ(95, 93, 4), purple, inside=rect(91, 91.5, 8, 3))
pics.append(p)


# ---------- Toy Box ----------
def beach_ball(p, x, y, r, cols, ink="#FFFFFF"):
    """A beach ball: wedges in cols around a small cap, seen a little from the side."""
    ball = circ(x, y, r)
    n = len(cols)
    for k, c in enumerate(cols):
        a0, a1 = -90 + 360 * k / n, -90 + 360 * (k + 1) / n
        p.add(polyp([(x + r * 0.08, y - r * 0.3)] + arc(x, y, r * 1.2, r * 1.2, a0, a1, 6)), c, inside=ball)
    p.dec(ell(x - r * 0.45, y - r * 0.45, r * 0.22, r * 0.12, -40), ink)


def drum(p, x, y, w, h, body, rim, skin, stick, knob, cord="#FFFFFF"):
    """A toy drum, the middle of its top at (x, y), with two crossed sticks resting on it."""
    rx, ry = w / 2, w * 0.15
    p.add(ell(x, y + h, rx, ry), rim)
    p.add(rect(x - rx, y, w, h), body)
    p.add(rect(x - rx, y + h - 2.4, w, 2.4), rim)
    p.add(ell(x, y, rx, ry), rim)
    p.add(ell(x, y, rx - 1.6, ry - 0.7), skin)
    zig = []
    for k in range(7):
        zig.append((x - rx + w * k / 6, y + (ry * 0.9 if k % 2 == 0 else h - 2.4)))
    p.dec(line(flat(zig), 0.6), cord)
    for sx in (-1, 1):
        p.add(bar(x + sx * 7, y - 8, x - sx * 2, y + 0.5, 1.8), stick)
        p.add(circ(x + sx * 7, y - 8, 1.7), knob)


p = Pic("toy-box", "Toy Box", 5, 8, 600)
wall = p.pal("#D6EBFF", "#E2F1FF", "#EEF7FF")
floor = p.pal("#E9C48E", "#DDB27A", "#CF9F66")
rug = p.pal("#FF8FAB", "#FFB3C6", "#FFD6E0")
chest = p.pal("#D39556", "#C0803F", "#A86B2E")
lid = p.pal("#8B5226")
gold = p.pal("#FFC93D")
fur = p.pal("#C98B52")
tan = p.pal("#F2D3A8")
red = p.pal("#EF4B5A")
white = p.pal("#FFFFFF")
blue = p.pal("#4BA6E6")
yel = p.pal("#FFE066")
green = p.pal("#62C462")
grey = p.pal("#C3CAD6")
dgrey = p.pal("#8792A6")
screen = p.pal("#9FE3FF")
skin = p.pal("#F2C7A5")
hair = p.pal("#6B3E26")
purple = p.pal("#A77BE0")
orange = p.pal("#FF9A3C")
pink = p.pal("#FF9EBB")
navy = p.pal("#3E5BA9")
p.add(rect(0, 0, 100, 100), band=bline(wall, 3, 0, 0, 0, 64))
for x, y, R1 in [(8, 9, 4.5), (24, 22, 3.5), (90, 10, 4.5), (77, 24, 3.5), (93, 40, 3.5), (6, 38, 3.5)]:
    p.add(rstar(x, y, R1, R1 * 0.45), yel)
p.add(rect(0, 64, 100, 36), band=bline(floor, 3, 0, 64, 0, 100))
p.add(ell(50, 88, 49, 11.5), rug + 1)
p.add(ell(50, 88, 40, 8.8), rug + 2)
p.add(ell(50, 88, 30, 6), rug)
# the chest's open lid, then the toys standing in it
p.add(poly(25, 57, 75, 57, 72.5, 26, 27.5, 26), chest + 1)
p.add(poly(28.5, 56, 71.5, 56, 69.5, 29.5, 30.5, 29.5), lid)
kite = poly(50, 4, 62, 20, 50, 40, 38, 20)
for c, q in [(red, rect(30, 0, 20, 20)), (yel, rect(50, 0, 20, 20)), (blue, rect(30, 20, 20, 20)), (green, rect(50, 20, 20, 20))]:
    p.add(kite, c, inside=q)
p.dec(line([50, 4, 50, 40], 0.6), "#7A4A22")
p.dec(line([38, 20, 62, 20], 0.6), "#7A4A22")
# robot
p.add(bar(70, 49, 79, 39, 3.4), grey)
p.add(circ(79.5, 38, 2.6), dgrey)
p.add(rect(56.5, 47, 15, 10), grey)
p.add(rect(60, 49, 8, 6), dgrey)
p.add(circ(62, 52, 1.3), red)
p.add(circ(66, 52, 1.3), yel)
for sx in (-1, 1):
    p.add(rect(64 + sx * 8.2 - 1.2, 38.5, 2.4, 5), dgrey)
p.add(rect(57.5, 35, 13, 11.5), grey)
for sx in (-1, 1):
    p.add(circ(64 + sx * 3, 39.8, 2.1), screen)
    p.dec(circ(64 + sx * 3, 39.8, 0.8), INK)
p.dec(line([64, 35, 64, 30.5], 0.7), "#5C667A")
p.add(circ(64, 30, 1.6), red)
p.dec(rect(60.2, 42.6, 7.6, 2.2), "#5C667A")
for x in (61, 63, 65, 67):
    p.dec(line([x, 42.8, x, 44.6], 0.5), "#C3CAD6")
# doll
p.add(blob([(44, 45), (45, 39), (50, 37), (55, 39), (56, 45), (55, 50), (45, 50)]), hair)
for sx in (-1, 1):
    p.add(ell(50 + sx * 7.5, 47, 2.2, 3.6, sx * 15), hair)
    p.add(circ(50 + sx * 6.2, 43.5, 1.6), pink)
p.add(blob([(45, 50), (55, 50), (58, 57), (42, 57)], 3), purple)
p.add(ell(50, 50.6, 3.6, 1.5), white)
p.add(circ(50, 44.5, 4.3), skin)
p.add(blob([(45.6, 43), (47, 40), (50, 39.4), (53, 40), (54.4, 43), (52, 41.6), (48, 41.6)], 3), hair)
for sx in (-1, 1):
    p.dec(circ(50 + sx * 1.7, 44.6, 0.65), INK)
    p.dec(circ(50 + sx * 2.8, 46.4, 0.8), "#FF9EBB")
p.dec(line(flat(arc(50, 46.3, 1.3, 0.8, 20, 160, 6)), 0.5), "#B5404F")
# teddy
c = dict(head=fur, ear=fur, inner=pink, muzzle=tan)
p.add(ell(31, 55, 4.2, 3, -20), fur)
bear_face(p, 35.5, 45, 0.55, c)
p.add(poly(35.5, 53.5, 30.5, 51, 30.5, 56), blue)
p.add(poly(35.5, 53.5, 40.5, 51, 40.5, 56), blue)
p.add(circ(35.5, 53.5, 1.4), blue)
# the chest's front
p.add(rect(24, 56, 52, 31), band=bline(chest, 3, 0, 58, 0, 87))
p.add(rect(23, 55, 54, 3.4), lid)
for x in (31, 67):
    p.add(rect(x, 58.4, 2.6, 28.6), gold)
p.add(heart(50, 71, 9), gold)
p.dec(circ(50, 71.5, 1), "#8B5226")
for y in (65, 76, 82):
    p.dec(line([25.5, y, 30, y], 0.5), "#8B5226")
    p.dec(line([34.5, y + 1.5, 43, y + 1.5], 0.5), "#8B5226")
    p.dec(line([57, y - 1, 66, y - 1], 0.5), "#8B5226")
    p.dec(line([70, y + 1, 75, y + 1], 0.5), "#8B5226")
for x in (26, 74):
    p.add(ell(x, 87.5, 3, 1.6), lid)
# jack-in-the-box
p.add(rect(4, 56, 16, 15), navy)
p.add(rect(3, 54.5, 18, 3), yel)
for x, y in [(8, 60.5), (15.5, 66)]:
    p.add(rstar(x, y, 3, 1.4), yel)
p.dec(line([12, 54.5, 9, 53, 15, 51.2, 9, 49.4, 15, 47.6, 12, 46], 1), "#6B7385")
for sx in (-1, 0, 1):
    p.add(circ(12 + sx * 3.2, 45.2, 2.2), white)
for sx in (-1, 1):
    p.add(circ(12 + sx * 4.6, 39.5, 2.2), orange)
p.add(circ(12, 39.5, 5), skin)
p.add(poly(6.8, 36, 17.2, 36, 12, 25.5), green)
p.add(poly(8.5, 32.5, 15.5, 32.5, 14.2, 29.8, 9.8, 29.8), yel)
p.add(circ(12, 25, 1.9), red)
p.add(circ(12, 40.5, 1.4), red)
for sx in (-1, 1):
    p.dec(circ(12 + sx * 2, 38.3, 0.6), INK)
p.dec(line(flat(arc(12, 41.8, 2.4, 1.4, 20, 160, 6)), 0.5), "#B5404F")
# on the floor: a ball, blocks, a spinning top and a drum
beach_ball(p, 13, 85, 9.5, [red, white, blue, yel, green, white])
p.add(circ(14, 82.5, 1.6), white)
block(p, 39, 84, 8.5, blue)
block(p, 48.5, 84.5, 8, yel)
block(p, 43.5, 75.5, 8.5, green)
p.dec(line([41.5, 90.5, 43.25, 86, 45, 90.5], 0.7), "#FFFFFF")
p.dec(circ(52.5, 88.5, 1.6), "#C9A21E")
p.dec(rstar(47.75, 79.75, 2.8, 1.2), "#FFFFFF")
spinning_top(p, 67, 79, 0.22, [red, purple, yel, blue], green, blue)
drum(p, 86, 69, 17, 12, red, gold, white, chest + 1, tan)
pics.append(p)


# ---------- Toy Shop ----------
def doll(p, x, y, s, c, hair="long"):
    """A standing doll, the top of its head at (x, y), about 16.5*s tall. c maps skin, hair, dress and shoe to paints,
    and optionally bow."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    if hair == "long":
        p.add(ell(x, Y(4.6), 3.7 * s, 4.6 * s), c["hair"])
    else:
        for sx in (-1, 1):
            p.add(circ(X(3.4 * sx), Y(2.2), 1.6 * s), c["hair"])
    for sx in (-1, 1):
        p.add(bar(X(1.3 * sx), Y(11), X(1.4 * sx), Y(15.2), 1.9 * s), c["skin"])
        p.add(ell(X(1.7 * sx), Y(15.6), 1.4 * s, 0.9 * s), c["shoe"])
        p.add(bar(X(2.6 * sx), Y(6.8), X(4.4 * sx), Y(10.4), 1.8 * s), c["skin"])
    p.add(blob([(X(-2.2), Y(6.2)), (X(2.2), Y(6.2)), (X(5), Y(11.4)), (x, Y(11.8)), (X(-5), Y(11.4))], 3), c["dress"])
    p.add(circ(x, Y(3.2), 2.9 * s), c["skin"])
    p.add(blob([(X(-2.9), Y(3)), (X(-2.4), Y(1)), (x, Y(0)), (X(2.4), Y(1)), (X(2.9), Y(3)), (X(1.2), Y(1.8)), (X(-1.2), Y(1.8))], 3), c["hair"])
    if "bow" in c:
        for sx in (-1, 1):
            p.add(poly(X(1.8), Y(0.4), X(1.8 + 2.2 * sx), Y(-1.1), X(1.8 + 2.2 * sx), Y(1.9)), c["bow"])
    w = round(0.3 * s, 2)
    for sx in (-1, 1):
        p.dec(circ(X(1.05 * sx), Y(3.3), 0.36 * s), INK)
        p.dec(circ(X(1.9 * sx), Y(4.2), 0.45 * s), "#FF9EBB")
    p.dec(line(flat(arc(x, Y(4.2), 0.8 * s, 0.5 * s, 20, 160, 6)), w), "#B5404F")


def puppet(p, x, y, s, c):
    """A marionette hanging from its wooden cross, the cross at (x, y); about 20*s tall. c maps wood, skin, shirt,
    pants and hat to paints."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    p.add(bar(X(-4.5), y, X(4.5), y, 1.8 * s), c["wood"])
    p.add(bar(x, Y(-1.2), x, Y(2), 1.8 * s), c["wood"])
    for a, b, e in [(-4.5, 0, (-4.3, 9.6)), (4.5, 0, (4.3, 9.6)), (0, 1.5, (0, 4.6))]:
        p.dec(line([X(a), Y(b), X(e[0]), Y(e[1])], 0.25), "#6B7385")
    for sx in (-1, 1):
        p.add(bar(X(1.3 * sx), Y(14.5), X(1.6 * sx), Y(19), 2 * s), c["pants"])
        p.add(ell(X(1.9 * sx), Y(19.3), 1.5 * s, 1 * s), c["wood"])
        p.add(bar(X(2.4 * sx), Y(9.4), X(4.2 * sx), Y(11), 1.5 * s), c["shirt"])
        p.add(circ(X(4.3 * sx), Y(11), 1.3 * s), c["skin"])
    p.add(rect(X(-2.8), Y(8.4), 5.6 * s, 6.6 * s), c["shirt"])
    p.add(circ(x, Y(6.4), 2.5 * s), c["skin"])
    p.add(poly(X(-2.8), Y(5), X(2.8), Y(5), x, Y(1.6)), c["hat"])
    for sx in (-1, 1):
        p.dec(circ(X(0.9 * sx), Y(6.4), 0.32 * s), INK)
    p.dec(circ(x, Y(7.2), 0.45 * s), "#E5484D")
    p.dec(line(flat(arc(x, Y(7.4), 1 * s, 0.6 * s, 20, 160, 6)), round(0.28 * s, 2)), "#B5404F")


def toy_castle(p, x, y, w, c):
    """A toy castle standing on (x, y), w wide and about w tall. c maps wall, shade, roof, roof2, door and flag."""
    h = w * 0.55
    p.add(rect(x - w * 0.32, y - h, w * 0.64, h), c["wall"])
    for k in range(4):
        p.add(rect(x - w * 0.32 + k * w * 0.18, y - h - w * 0.07, w * 0.1, w * 0.08), c["wall"])
    for sx in (-1, 1):
        tx = x + sx * w * 0.36
        p.add(rect(tx - w * 0.13, y - h * 1.3, w * 0.26, h * 1.3), c["shade"])
        p.add(poly(tx - w * 0.17, y - h * 1.3, tx + w * 0.17, y - h * 1.3, tx, y - h * 1.3 - w * 0.3), c["roof"])
        p.add(rect(tx - w * 0.05, y - h * 0.95, w * 0.1, w * 0.13), c["door"])
    p.add(rect(x - w * 0.11, y - h * 1.1 - w * 0.1, w * 0.22, w * 0.3), c["wall"])
    p.add(poly(x - w * 0.15, y - h * 1.1 - w * 0.1, x + w * 0.15, y - h * 1.1 - w * 0.1, x, y - h * 1.1 - w * 0.42), c["roof2"])
    p.add(rect(x - w * 0.11, y - h * 0.62, w * 0.22, h * 0.62), c["door"])
    p.add(circ(x, y - h * 0.62, w * 0.11), c["door"])
    top = y - h * 1.1 - w * 0.42
    p.dec(line([x, top, x, top - w * 0.12], 0.4), "#5A3A28")
    p.add(poly(x, top - w * 0.12, x + w * 0.16, top - w * 0.08, x, top - w * 0.03), c["flag"])


def sailboat(p, x, y, s, c):
    """A toy sailing boat, the middle of its keel at (x, y), about 16*s wide and 18*s tall. c maps hull, stripe, sail
    and sail2 to paints, and flag to a deco color."""
    X = lambda a: x + a * s
    Y = lambda b: y + b * s
    hull = poly(X(-8), Y(-4.5), X(8), Y(-4.5), X(5.5), y, X(-5.5), y)
    p.add(hull, c["hull"])
    p.add(rect(X(-9), Y(-3.4), 18 * s, 1.5 * s), c["stripe"], inside=hull)
    p.dec(line([x, Y(-4.5), x, Y(-18)], round(0.45 * s, 2)), "#7A4A22")
    p.add(poly(X(0.7), Y(-17), X(0.7), Y(-5.5), X(7.5), Y(-5.5)), c["sail"])
    p.add(poly(X(-0.7), Y(-14), X(-0.7), Y(-5.5), X(-6), Y(-5.5)), c["sail2"])
    p.dec(poly(x, Y(-18), X(3.4), Y(-17), x, Y(-16)), c["flag"])


def balloon(p, x, y, r, c, end, ink="#6B7385"):
    p.add(ell(x, y, r, r * 1.15), c)
    p.add(poly(x - r * 0.25, y + r * 1.3, x + r * 0.25, y + r * 1.3, x, y + r * 1.05), c)
    p.dec(line(flat(smooth([(x, y + r * 1.3), (x + r * 0.4, y + r * 2.2), (end[0] - r * 0.3, (y + end[1]) / 2 + r), end], False)), 0.3), ink)
    p.dec(ell(x - r * 0.4, y - r * 0.45, r * 0.18, r * 0.32, 30), "#FFFFFF")


p = Pic("toy-shop", "Toy Shop", 6, 6.5, 800)
facade = p.pal("#A6E0D5", "#93D3C7", "#80C6BA")
cream = p.pal("#FFF6E0")
navy = p.pal("#2E4A7A")
red = p.pal("#EF4B5A")
yel = p.pal("#FFD447")
green = p.pal("#5CC46A")
blue = p.pal("#4BA6E6")
white = p.pal("#FFFFFF")
frame = p.pal("#B9773F", "#A0622D")
glass = p.pal("#EEF8FF", "#E0F1FF", "#D2E9FF")
shelf = p.pal("#E2B27A")
velvet = p.pal("#C9405A")
door = p.pal("#9B7BE0", "#7B5BC4")
gold = p.pal("#FFC93D")
fur = p.pal("#C98B52")
tan = p.pal("#F2D3A8")
pink = p.pal("#FF9EBB")
skin = p.pal("#F2C7A5", "#A86B45")
hair = p.pal("#3A2A22", "#E8B04A")
stone = p.pal("#C3CAD6", "#A7B0C0")
dark = p.pal("#3C3F52")
walk = p.pal("#D3D6DE", "#C2C6D0")
orange = p.pal("#FF9A3C")
# the shop front
p.add(rect(0, 0, 100, 100), band=bline(facade, 3, 0, 0, 0, 90))
p.add(rect(0, 0, 100, 2.4), cream)
for x in range(2, 100, 4):
    p.add(rect(x, 2.4, 2, 1.6), cream)
p.add(rect(14, 4.5, 72, 13), cream)
p.add(rect(16, 6.5, 68, 9), navy)
# T O Y S
p.add(rect(26.6, 7.8, 9, 2.4), red)
p.add(rect(29.9, 7.8, 2.4, 6.8), red)
p.add({"ring": [44, 11.2, 2.7, 2.3]}, yel)
for a, b in [((52.4, 7.9), (55.6, 11.4)), ((58.8, 7.9), (55.6, 11.4)), ((55.6, 11), (55.6, 14.6))]:
    p.add(bar(a[0], a[1], b[0], b[1], 2.3), green)
p.add(curve([(70.4, 8.6), (67.8, 7.9), (65.6, 9), (66.4, 10.9), (68.6, 11.4), (70.2, 12.6), (69, 14.2), (66, 13.8)], 2.2), blue)
for x in (20.5, 79.5):
    p.add(rstar(x, 11, 3, 1.4), yel)
# the awning
n = 13
w = 96 / n
for k in range(n):
    x = 2 + k * w
    c = red if k % 2 == 0 else white
    p.add(rect(x, 19, w, 7), c)
    p.add(circ(x + w / 2, 26, w / 2), c)
p.add(rect(1, 18, 98, 2), velvet)
# the door
p.add(rect(69, 32, 26, 60), band=bline(frame, 2, 69, 0, 95, 0))
p.add(rect(71.5, 34.5, 21, 55.5), door)
p.add(blob([(74, 52), (74, 42), (77, 38), (82, 37), (87, 38), (90, 42), (90, 52)], 4), glass + 1)
p.add(heart(82, 46.5, 9), pink)
p.dec(line([78, 38.4, 82, 42.4, 86, 38.4], 0.4), "#6B7385")
for y0 in (56, 72):
    p.add(rect(74.5, y0, 15, 13), door + 1)
p.add(circ(89.5, 64, 1.5), gold)
p.add(rect(67.5, 90, 29, 3), stone + 1)
# the window: frame, glass, shelves
p.add(rect(4, 28, 62, 64), band=bline(frame, 2, 0, 28, 0, 92))
p.add(rect(6.5, 30.5, 57, 57), band=bline(glass, 3, 6.5, 30.5, 63.5, 87.5, 0.03))
for y in (45, 63):
    p.add(rect(6.5, y, 57, 2.4), shelf)
p.add(rect(6.5, 84, 57, 3.5), velvet)
# top shelf: balloons, dolls, a puppet, a teddy
for bx, by, r, c in [(11, 34.5, 2.8, red), (16, 33, 2.8, yel), (13.5, 39, 2.6, blue)]:
    balloon(p, bx, by, r, c, (14, 45))
doll(p, 24.5, 32, 0.76, dict(skin=skin, hair=hair + 1, dress=door, shoe=red, bow=pink))
doll(p, 33.5, 32, 0.76, dict(skin=skin + 1, hair=hair, dress=yel, shoe=navy), hair="buns")
puppet(p, 43.5, 31.4, 0.7, dict(wood=frame, skin=skin, shirt=green, pants=blue, hat=red))
sitting_bear(p, 56.5, 40.2, 0.15, dict(body=fur, head=fur, ear=fur, inner=tan, muzzle=tan, arm=fur, leg=fur, pad=tan))
p.add(poly(56.5, 38.2, 54.2, 37, 54.2, 39.4), red)
p.add(poly(56.5, 38.2, 58.8, 37, 58.8, 39.4), red)
# middle shelf: a train, a castle, a sailing boat
p.add(rect(9, 54, 11, 6), yel)
block(p, 10, 50.5, 3.6, red)
block(p, 14.6, 51, 3.2, blue)
p.add(rect(8.5, 59.5, 31, 1.8), dark)
p.add(rect(22, 50, 7, 10), red)
p.add(rect(23, 51.5, 5, 3.6), glass)
p.add(rect(21, 48.4, 9, 2), blue)
p.add(rect(29, 53.5, 8.5, 6), red)
p.add(rect(29, 47, 3.2, 6.8), dark)
p.add(poly(37.5, 61.3, 40.8, 61.3, 37.5, 57), yel)
for wx, wr in [(12, 1.9), (17.5, 1.9), (25, 2.6), (34, 1.9)]:
    p.add(circ(wx, 61.6, wr), dark)
    p.add(circ(wx, 61.6, wr * 0.45), stone)
toy_castle(p, 47.5, 63, 13, dict(wall=stone, shade=stone + 1, roof=blue, roof2=red, door=frame + 1, flag=yel))
sailboat(p, 58.5, 62.5, 0.62, dict(hull=red, stripe=white, sail=white, sail2=yel, flag="#4BA6E6"))
# the display: spinning tops, the rocking horse, blocks
spinning_top(p, 13.5, 67.5, 0.22, [blue, yel, red, green], red, green)
rocking_horse(p, 34, 76.2, 0.2, dict(body=white, far=stone, mane=frame + 1, saddle=red, trim=yel, rocker=frame), small=True)
block(p, 50.5, 77, 6.4, blue)
block(p, 51, 70.4, 6.4, orange)
p.dec(rstar(54.2, 73.6, 1.9, 0.85), "#FFFFFF")
p.dec(line([52.7, 82.4, 53.7, 78.6, 54.7, 82.4], 0.5), "#FFFFFF")
spinning_top(p, 60.5, 67.5, 0.2, [door, pink, yel], green, door)
# the pavement
p.add(rect(0, 92, 100, 8), band=bline(walk, 2, 0, 92, 0, 100))
for x in range(5, 100, 12):
    p.dec(line([x, 92, x - 2, 100], 0.4), "#AEB3BF")
pics.append(p)
