"""Art for Teddy Clinic (games/teddy-clinic.js): the cures on the clinic's shelf, and the two that stay on a patient.

The cures are 100 x 100 pictures: a plaster, a box of tissues, a blanket, a warm drink, a sling, a cold pack, a
brush, a stethoscope, a thermometer, and a bottle of medicine with its spoon. Nothing sharp, nothing that hurts.
The shawl and the sling are drawn in a patient's own 100 x 100 frame (tools/gen/game_feelings_friends.py), to lie
over its shoulders and its right arm. Feelings Friends borrows the blanket and the warm drink.
"""
import math
from shapes import *

INK = "#2A2340"
WHITE = "#FFFFFF"

art = []


def pals(a, *hexes):
    """Add the colors and return their paint numbers, one per color."""
    start = a.pal(*hexes)
    return tuple(range(start, start + len(hexes)))


def rrect(x, y, w, h, r, n=5, deg=0):
    """A rectangle with rounded corners, as a polygon, turned deg about its middle."""
    pts = arc(x + w - r, y + r, r, r, -90, 0, n) + arc(x + w - r, y + h - r, r, r, 0, 90, n)
    pts += arc(x + r, y + h - r, r, r, 90, 180, n) + arc(x + r, y + r, r, r, 180, 270, n)
    return polyp(turn(pts, x + w / 2, y + h / 2, deg) if deg else pts)


# ---------- a plaster: a sticking plaster, turned a little, with its pad and dots ----------
a = Art("plaster", "Plaster")
band, pad = pals(a, "#F6C48E", "#FFF1DC")
a.add(rrect(8, 36, 84, 28, 14, deg=-30), band)
a.add(rrect(36, 38, 28, 24, 5, deg=-30), pad)
for x, y in ((20, 62), (26, 70), (14, 54), (80, 38), (74, 30), (86, 46)):
    a.dec(circ(x, y, 1.6), "#D99A5E")
art.append(a)

# ---------- tissues: a box with a soft tissue sticking up ----------
a = Art("tissue", "Tissues")
box, box2, tis = pals(a, "#8FC7FF", "#5BA8E8", "#FFFFFF")
a.add(blob([(36, 46), (30, 28), (40, 14), (50, 24), (60, 10), (70, 26), (64, 46)], 4), tis)
a.add(polyp([(14, 44), (86, 44), (86, 90), (14, 90)]), box)
a.add(ell(50, 48, 18, 4.5), box2)
a.dec(heart(30, 70, 14), "#FFFFFF")
a.dec(heart(70, 70, 14), "#FFFFFF")
art.append(a)

# ---------- a blanket: soft, folded, with a check pattern ----------
a = Art("blanket", "Blanket")
wool, stripe, fold = pals(a, "#FF9FC6", "#FFFFFF", "#F07AAE")
a.add(rrect(10, 30, 80, 54, 10), wool)
for x in (30, 50, 70):
    a.add(rect(x - 2.5, 30, 5, 54), stripe, inside=rrect(10, 30, 80, 54, 10))
a.add(rect(10, 52, 80, 5), stripe, inside=rrect(10, 30, 80, 54, 10))
a.add(rrect(10, 20, 80, 18, 9), fold)
for x in range(16, 88, 8):
    a.dec(line([x, 84, x - 1, 90], 2.2), "#F07AAE")
art.append(a)

# ---------- a warm drink: a mug with steam ----------
a = Art("mug", "Warm drink")
cup, cup2, cocoa, steam = pals(a, "#FFD447", "#F2B800", "#A0623A", "#FFFFFF")
a.add({"ring": [74, 62, 11, 6]}, cup2)
a.add(rrect(20, 40, 50, 52, 10), cup)
a.add(ell(45, 41, 25, 6), cocoa)
a.dec(heart(45, 66, 18), "#FF6FA0")
for x in (34, 46, 58):
    a.dec(line(flat(smooth([(x, 32), (x - 4, 24), (x + 3, 16), (x - 2, 8)], False, 4)), 3), "#C3CEE0")
art.append(a)

# ---------- a sling: a soft triangle of cloth, folded ----------
a = Art("sling", "Sling")
cloth, cloth2, knot = pals(a, "#8FD3C2", "#5FB8A2", "#4FA38E")
a.add(polyp([(10, 28), (90, 28), (50, 88)]), cloth)
a.add(polyp([(10, 28), (90, 28), (50, 46)]), cloth2)
a.add(circ(50, 26, 7), knot)
a.dec(line([30, 48, 50, 76, 70, 48], 1.4), "#5FB8A2")
art.append(a)

# ---------- a cold pack: a soft blue pack with a snowflake ----------
a = Art("coldpack", "Cold pack")
pack, pack2 = pals(a, "#9FD3F7", "#6FB8EE")
a.add(rrect(16, 26, 68, 48, 16), pack)
a.add(rrect(24, 34, 52, 32, 10), pack2)
for d in (0, 60, 120):
    x, y = at(50, 50, 11, d)
    x2, y2 = at(50, 50, 11, d + 180)
    a.dec(line([x, y, x2, y2], 2.6), "#FFFFFF")
art.append(a)

# ---------- a brush: a round hairbrush ----------
a = Art("brush", "Brush")
handle, head, bristle = pals(a, "#FF8FB1", "#FFB8CF", "#FFFFFF")
a.add(line([66, 70, 90, 94], 11), handle)
a.add(ell(42, 42, 30, 26, -45), head)
for i in range(-2, 3):
    for j in range(-2, 3):
        if i * i + j * j <= 5:
            x, y = 42 + (i - j) * 6, 42 + (i + j) * 6
            a.dec(circ(x, y, 2.4), "#FFFFFF")
art.append(a)

# ---------- a stethoscope: to listen to a heart ----------
a = Art("stethoscope", "Stethoscope")
tube_c, metal, bell_c = pals(a, "#4BA6E6", "#B8C4D8", "#DCE4F2")
a.add(curve([(28, 14), (24, 40), (40, 60), (56, 58)], 5), tube_c)
a.add(curve([(52, 14), (56, 40), (44, 60)], 5), tube_c)
a.add(curve([(48, 60), (58, 74), (72, 74)], 5), tube_c)
a.add(circ(28, 12, 4.5), metal)
a.add(circ(52, 12, 4.5), metal)
a.add(circ(76, 74, 13), metal)
a.add(circ(76, 74, 8), bell_c)
a.dec(heart(76, 74, 9), "#FF6FA0")
art.append(a)

# ---------- a thermometer: a friendly one, with a round end and lines ----------
a = Art("thermometer", "Thermometer")
glass, red = pals(a, "#FFFFFF", "#FF6F7F")
a.add(rrect(42, 8, 16, 68, 8, deg=0), glass)
a.add(circ(50, 80, 13), red)
a.add(rect(47.5, 40, 5, 36), red)
for y in (20, 28, 36, 44, 52, 60):
    a.dec(line([58, y, 64, y], 2), "#8A93AA")
art.append(a)

# ---------- medicine: a bottle of pink medicine, and a spoon ----------
a = Art("medicine", "Medicine")
bottle, liquid, cap, label, metal, metal2 = pals(a, "#C8B6F2", "#FF8FC0", "#8E5CE6", "#FFFFFF", "#B8C4D8", "#DCE4F2")
a.add(rrect(22, 30, 46, 62, 12), bottle)
a.add(rrect(26, 56, 38, 32, 9), liquid)
a.add(rect(34, 16, 22, 16), cap)
a.add(rrect(30, 46, 30, 18, 4), label)
a.dec(heart(45, 55, 11), "#FF6FA0")
a.add(line([86, 96, 78, 62], 5), metal)
a.add(ell(76, 52, 9, 11, -15), metal2)
art.append(a)

a = Art("spoon", "Spoon")
metal, pink = pals(a, "#DCE4F2", "#FF8FC0")
a.add(line([60, 96, 52, 46], 7), metal)
a.add(ell(48, 28, 18, 22, -10), metal)
a.add(ell(48, 30, 12, 14, -10), pink)
art.append(a)

# ---------- worn on a patient, in its own 100 x 100 frame ----------
# A shawl: the blanket round its shoulders, its paws left showing
a = Art("shawl", "Blanket round the shoulders")
wool, stripe = pals(a, "#FF9FC6", "#FFFFFF")
sh = polyp(smooth([(14, 104), (16, 80), (28, 68), (42, 64), (50, 70), (58, 64), (72, 68), (84, 80), (86, 104), (76, 104),
                   (72, 88), (60, 84), (50, 90), (40, 84), (28, 88), (24, 104)], True, 4))
a.add(sh, wool)
for x in (26, 42, 58, 74):
    a.add(rect(x - 2, 60, 4, 46), stripe, inside=sh)
art.append(a)

# A sling: a soft cloth from the left shoulder down round the right arm, its paw resting in it
a = Art("sling-on", "Sling on an arm")
cloth, cloth2 = pals(a, "#8FD3C2", "#5FB8A2")
a.add(curve([(40, 64), (56, 72), (70, 84)], 5), cloth2)
a.add(polyp(smooth([(54, 84), (66, 80), (80, 84), (84, 98), (66, 104), (52, 98)], True, 4)), cloth)
a.dec(line([58, 92, 70, 88, 80, 92], 1.2), "#5FB8A2")
art.append(a)
