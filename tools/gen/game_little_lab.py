"""Art for Little Lab (games/little-lab.js): the things she drops in the tub, the boxes they come in, the clay in each
of its shapes, and the cupcakes the clay boat carries.

Each thing fills most of its 100 x 100 box, drawn as it would lie in water: long things lie flat. Its size on screen is
set by the game (a big log is drawn bigger than a coin), so the art is only its shape.
"""
import math
from shapes import *

INK = "#2A3350"
WHITE = "#FFFFFF"
art = []


def new(id, name, w=100, h=100):
    a = Art(id, name, w, h)
    art.append(a)
    return a


def rrect(x, y, w, h, r, n=4):
    pts = arc(x + w - r, y + r, r, r, -90, 0, n) + arc(x + w - r, y + h - r, r, r, 0, 90, n)
    pts += arc(x + r, y + h - r, r, r, 90, 180, n) + arc(x + r, y + r, r, r, 180, 270, n)
    return polyp(pts)


def shine(a, x, y, rx, ry, deg=-30, c="#FFFFFF"):
    a.dec(ell(x, y, rx, ry, deg), c)


# ---------- fruit ----------
a = new("apple", "Apple")
a.add(blob([(50, 30), (62, 22), (78, 28), (86, 48), (80, 72), (64, 86), (50, 82), (36, 86), (20, 72), (14, 48), (22, 28), (38, 22)]), "#EF3E5C")
a.add(bar(50, 30, 54, 12, 4), "#8C5B2C")
a.add(ell(64, 16, 10, 5, -25), "#57C15A")
shine(a, 30, 42, 6, 10, 20)
a.dec(line([58, 17, 69, 14], 0.8), "#3E9B43")

a = new("orange", "Orange")
a.add(circ(50, 54, 36), "#FF9F1C")
a.add(ell(56, 18, 9, 4.5, -20), "#57C15A")
a.add(circ(50, 20, 3), "#8C5B2C")
for x, y in ((34, 44), (60, 38), (68, 60), (44, 70), (56, 78), (28, 62), (48, 52)):
    a.dec(circ(x, y, 1.3), "#E07F0A")
shine(a, 34, 36, 7, 11, 30)

a = new("peeled", "Peeled orange")
whole = circ(50, 52, 36)
a.add(whole, "#FFC266")
for k in range(10):
    x1, y1 = at(50, 52, 36, k * 36)
    a.dec(dict(line([50, 52, x1, y1], 1.4), **{"in": whole}), "#FFF1D6")
a.dec(circ(50, 52, 4), "#FFF1D6")
for x, y in ((38, 34), (64, 42), (58, 70), (36, 62), (70, 58)):
    a.dec(line([x - 3, y, x + 3, y + 1], 0.8), "#FFE2B0")

a = new("grapes", "Grapes")
a.add(bar(52, 22, 56, 6, 3.4), "#8C5B2C")
a.add(ell(66, 14, 10, 6, 20), "#57C15A")
for x, y in ((36, 32), (52, 30), (68, 32), (28, 48), (44, 46), (60, 46), (74, 48), (36, 62), (52, 62), (66, 62), (44, 76), (58, 76), (50, 89)):
    a.add(circ(x, y, 9.4), "#8E5CE6")
for x, y in ((33, 29), (49, 27), (65, 29), (25, 45), (41, 43), (57, 43), (33, 59), (49, 59), (63, 59), (41, 73), (55, 73)):
    a.dec(circ(x, y, 2.2), "#C9A3F0")

a = new("watermelon", "Watermelon")
body = ell(50, 54, 46, 34)
a.add(body, "#57C15A")
for k in range(-3, 4):
    a.dec(dict(line(flat(smooth([(50 + k * 13, 18), (50 + k * 13 + 5, 54), (50 + k * 13, 90)], False)), 4.2), **{"in": body}), "#2F8F3A")
shine(a, 28, 38, 8, 5, -20, "#B6EBA0")
a.add(circ(50, 20, 2.6), "#8C5B2C")

# ---------- wood ----------
a = new("log", "Big log")
a.add(rrect(8, 30, 74, 40, 10), "#A86F3A")
for y in (40, 50, 60):
    a.dec(line(flat(smooth([(16, y), (40, y + 2), (64, y - 1), (78, y + 1)], False)), 1.1), "#7E4F24")
a.add(ell(82, 50, 12, 20), "#E9B872")
for r in (5, 10, 15):
    a.dec(dict(line(flat(arc(82, 50, r * 0.6, r, 0, 360, 24)), 0.9), **{"in": ell(82, 50, 12, 20)}), "#C98B4E")
a.add(ell(26, 28, 5, 3, -20), "#57C15A")

a = new("pencil", "Pencil")
a.add(polyp([(18, 40), (72, 40), (72, 60), (18, 60)]), "#FFD447")
a.add(polyp([(72, 40), (90, 50), (72, 60)]), "#F2C894")
a.add(polyp([(84, 46.7), (92, 50), (84, 53.3)]), INK)
a.add(rrect(8, 40, 10, 20, 3), "#FF8FB1")
a.add(rect(16, 39, 6, 22), "#C3CDDD")
a.dec(line([22, 46.7, 72, 46.7], 0.8), "#E8B21A")
a.dec(line([22, 53.3, 72, 53.3], 0.8), "#E8B21A")

a = new("block", "Wooden block")
a.add(polyp([(22, 34), (60, 34), (78, 22), (40, 22)]), "#F2C894")
a.add(polyp([(60, 34), (78, 22), (78, 62), (60, 74)]), "#C98B4E")
a.add(rect(22, 34, 38, 40), "#E2AE6C")
a.add(star(41, 54, 12, 5.4), "#EF3E5C")
a.dec(line([66, 34, 66, 66], 0.8), "#A86F3A")
a.dec(line([72, 30, 72, 62], 0.8), "#A86F3A")

a = new("cork", "Cork")
a.add(polyp([(28, 30), (72, 30), (68, 76), (32, 76)]), "#D9A066")
a.add(ell(50, 30, 22, 7), "#E9BE87")
a.add(ell(50, 76, 18, 5.5), "#C98B4E")
for x, y in ((40, 44), (58, 50), (46, 62), (62, 66), (36, 58), (52, 40)):
    a.dec(circ(x, y, 1.4), "#A86F3A")

a = new("pinecone", "Pine cone")
a.add(ell(50, 54, 26, 38), "#A86F3A")
cone = ell(50, 54, 26, 38)
for row in range(7):
    y = 24 + row * 9
    for k in range(-3, 4):
        x = 50 + k * 8 + (4 if row % 2 else 0)
        a.dec(dict(line(flat(arc(x, y, 4.2, 3.4, 10, 170, 6)), 1.2), **{"in": cone}), "#6E4325")
a.add(rect(47, 10, 6, 8), "#6E4325")

# ---------- metal ----------
a = new("spoon", "Spoon")
a.add(bar(16, 66, 60, 40, 7), "#B8C3D3")
a.add(ell(72, 32, 16, 11, -30), "#C9D3E1")
a.dec(ell(72, 32, 10, 6.4, -30), "#A3B0C4")
shine(a, 68, 28, 4, 2, -30)
a.dec(line([22, 62, 48, 47], 1.2), "#E8EDF4")

a = new("key", "Key")
K, K2 = "#F2C75C", "#C99A2A"
ring = circ(28, 50, 18)
a.add(ring, K)
a.add(bar(42, 50, 90, 50, 9), K)
a.add(rect(74, 54, 6, 12), K)
a.add(rect(84, 54, 6, 9), K)
a.add(circ(28, 50, 8), "#EAF6FF")
a.dec(line([46, 47, 86, 47], 1), "#FFE9A6")
a.dec(dict(line(flat(arc(28, 50, 13, 13, 200, 320, 8)), 1.2), **{"in": ring}), K2)

a = new("coin", "Coin")
a.add(circ(50, 50, 38), "#F2C75C")
a.add(circ(50, 50, 30), "#FFD95A")
a.add(star(50, 52, 17, 7.6), "#E8B21A")
shine(a, 36, 34, 6, 3, -40)

# ---------- plastic ----------
a = new("duck", "Rubber duck")
a.add(blob([(14, 56), (22, 46), (40, 48), (60, 50), (80, 44), (88, 54), (84, 72), (66, 84), (36, 84), (20, 74)]), "#FFD447")
a.add(circ(34, 34, 18), "#FFD447")
a.add(polyp([(14, 34), (2, 38), (14, 44), (20, 40)]), "#FF8A33")
a.add(blob([(52, 60), (70, 56), (78, 64), (62, 70)]), "#F2B92E")
a.dec(circ(30, 30, 3), INK)
a.dec(circ(29, 29, 1), WHITE)
a.dec(ell(40, 38, 3.6, 2.2), "#FF9FB8")

a = new("ball", "Ball")
ball = circ(50, 50, 38)
a.add(ball, "#EF3E5C")
a.add(polyp([(10, 44), (90, 44), (90, 58), (10, 58)]), WHITE, inside=ball)
a.add(star(50, 51, 11, 5), "#FFD447")
shine(a, 34, 30, 8, 4.5, -35)

a = new("boat", "Toy boat")
a.add(polyp([(10, 58), (90, 58), (78, 80), (22, 80)]), "#4BA6E6")
a.add(bar(50, 58, 50, 12, 3.6), "#8C5B2C")
a.add(polyp([(53, 16), (80, 52), (53, 52)]), "#EF3E5C")
a.add(polyp([(47, 22), (47, 52), (26, 52)]), WHITE)
for x in (34, 50, 66):
    a.dec(circ(x, 68, 3.2), WHITE)

a = new("beachball", "Beach ball")
bb = circ(50, 50, 44)
a.add(bb, WHITE)
for k, c in enumerate(["#EF3E5C", "#FFD447", "#4BA6E6"]):
    a0 = -90 + k * 120
    pts = [(50, 50)] + [at(50, 50, 46, a0 + d) for d in range(0, 61, 10)]
    a.add(polyp(pts), c, inside=bb)
a.add(circ(50, 50, 7), WHITE)
shine(a, 32, 28, 9, 5, -35)

# ---------- stone and glass ----------
a = new("stone", "Stone")
a.add(blob([(14, 60), (20, 40), (40, 28), (64, 30), (84, 44), (88, 64), (70, 78), (40, 80), (20, 74)]), "#9AA3B2")
for x, y in ((34, 48), (58, 42), (70, 60), (44, 66), (28, 62)):
    a.dec(circ(x, y, 1.8), "#77808F")
shine(a, 36, 38, 7, 3, -15, "#C7CED9")

a = new("marble", "Marble")
mb = circ(50, 50, 36)
a.add(mb, "#6FB6F0")
a.dec(dict(line(flat(smooth([(22, 60), (40, 44), (58, 58), (76, 42)], False)), 6), **{"in": mb}), "#2F86C6")
a.dec(dict(line(flat(smooth([(26, 72), (46, 62), (66, 72)], False)), 4), **{"in": mb}), "#EAF6FF")
shine(a, 36, 32, 8, 4.5, -35)

a = new("shell", "Shell")
a.add(polyp([(40, 78), (60, 78), (56, 88), (44, 88)]), "#FFB3C6")
pts = [(50, 80)] + [at(50, 80, 40, d) for d in range(-170, -9, 8)]
sh = blob(pts, 3)
a.add(sh, "#FFC9D6")
for d in range(-155, -20, 20):
    x1, y1 = at(50, 80, 38, d)
    a.dec(dict(line([50, 80, x1, y1], 1.2), **{"in": sh}), "#F48FAB")

# ---------- and the rest ----------
a = new("leaf", "Leaf")
lf = blob([(8, 52), (30, 34), (60, 30), (86, 42), (94, 50), (84, 60), (56, 70), (28, 66)])
a.add(lf, "#57C15A")
a.dec(line(flat(smooth([(10, 52), (50, 50), (92, 50)], False)), 1.4), "#3E9B43")
for x in (30, 48, 66):
    a.dec(line([x, 51, x + 10, 38], 1), "#3E9B43")
    a.dec(line([x, 51, x + 10, 63], 1), "#3E9B43")

a = new("sponge", "Sponge")
a.add(rrect(12, 32, 76, 26, 5), "#FFD447")
a.add(rrect(12, 56, 76, 14, 4), "#57C15A")
for x, y, r in ((24, 42, 3), (40, 48, 2.4), (56, 40, 3.2), (72, 46, 2.6), (32, 52, 1.8), (64, 52, 1.8)):
    a.dec(circ(x, y, r), "#E8B21A")

a = new("ice", "Ice cube")
a.add(polyp([(24, 34), (62, 34), (76, 24), (38, 24)]), "#E3F4FF")
a.add(polyp([(62, 34), (76, 24), (76, 62), (62, 72)]), "#A9D8F5")
a.add(rect(24, 34, 38, 38), "#C8E8FC")
a.dec(line([30, 40, 40, 40], 2), WHITE)
a.dec(line([30, 46, 34, 46], 2), WHITE)

# the clay: a ball, squashed flat, its sides pushed up, and a boat
CL, CL2 = "#B07CE8", "#8E5CE6"
a = new("clay", "Clay ball")
a.add(circ(50, 52, 34), CL)
a.dec(ell(40, 44, 5, 3.4, 20), CL2)
a.dec(ell(60, 62, 4, 2.6, -20), CL2)
shine(a, 36, 34, 7, 4, -35, "#D6B8F7")

a = new("clay-flat", "Clay, squashed flat")
a.add(ell(50, 62, 44, 16), CL)
a.dec(ell(36, 58, 6, 3, 10), CL2)
a.dec(ell(64, 64, 6, 3, -10), CL2)
shine(a, 30, 54, 8, 2.6, -10, "#D6B8F7")

a = new("clay-bowl", "Clay, its sides pushed up")
a.add(blob([(8, 48), (92, 48), (84, 68), (68, 78), (32, 78), (16, 68)], 3), CL)
a.add(ell(50, 48, 42, 8), CL2)
shine(a, 28, 62, 6, 2.6, -10, "#D6B8F7")

a = new("clayboat", "Clay boat")
a.add(blob([(4, 44), (20, 50), (80, 50), (96, 44), (86, 66), (70, 76), (30, 76), (14, 66)], 3), CL)
a.add(ell(50, 50, 30, 5.6), CL2)
a.dec(line(flat(smooth([(16, 62), (50, 68), (84, 62)], False)), 1.2), "#D6B8F7")

a = new("cupcake", "Cupcake")
a.add(polyp([(26, 52), (74, 52), (66, 90), (34, 90)]), "#4BA6E6")
for x in (36, 44, 52, 60):
    a.dec(line([x + 1, 56, x + 3, 88], 1.2), "#2F86C6")
a.add(blob([(20, 54), (24, 38), (38, 28), (50, 20), (62, 28), (76, 38), (80, 54)], 4), "#FF8FB8")
a.add(circ(50, 14, 7.6), "#EF3E5C")
a.add(bar(50, 8, 56, 0, 1.6), "#3E9B43")
for x, y, c in ((34, 42, "#FFD447"), (46, 34, WHITE), (60, 40, "#4BA6E6"), (68, 48, WHITE), (40, 50, "#57C15A")):
    a.dec(rrect(x - 2.4, y - 1, 4.8, 2, 1), c)


# ---------- the boxes things come in, one for each kind of material (100 x 64) ----------
def box_front(a, x0, x1, y0, y1, c):
    a.add(polyp([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), c)


a = new("crate", "Wooden crate", 100, 64)
a.add(polyp([(6, 14), (94, 14), (94, 62), (6, 62)]), "#C98B4E")
for y in (14, 30, 46):
    a.add(rect(6, y, 88, 14), "#E2AE6C")
for x in (10, 86):
    a.add(rect(x - 3, 14, 7, 48), "#B97F48")
for y in (21, 37, 53):
    a.dec(line([16, y, 80, y + 1], 0.8), "#B97F48")

a = new("tin", "Metal tin", 100, 64)
a.add(polyp([(8, 16), (92, 16), (90, 62), (10, 62)]), "#B8C3D3")
a.add(rrect(4, 10, 92, 10, 4), "#D8DFEA")
for y in (32, 46):
    a.dec(line([12, y, 88, y], 1.2), "#94A1B6")
a.dec(line([16, 24, 16, 58], 2), "#E8EDF4")

a = new("tub", "Plastic tub", 100, 64)
a.add(polyp([(6, 16), (94, 16), (86, 62), (14, 62)]), "#7FD6B0")
a.add(rrect(2, 10, 96, 10, 4), "#4FB287")
for x in (30, 50, 70):
    a.dec(circ(x, 40, 4), "#B7EBD3")

a = new("jar", "Glass jar", 100, 64)
a.add(rrect(10, 14, 80, 48, 10), "#D6EEFBCC")
a.add(rrect(16, 6, 68, 10, 4), "#9AA3B2")
a.dec(line([20, 24, 20, 52], 2.4), WHITE)
