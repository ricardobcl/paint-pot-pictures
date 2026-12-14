"""Peekaboo Farm's own art: the hiding places (a barn and its doors, a henhouse and its door, a bush, a haystack, a
gate, a pond and its reeds, a tree), the animals in their action poses (a cow eating, a pig in the mud, a hen on her
eggs, a horse jumping, a sheep asleep) and their props. Drawn like the stickers: chunky, flat and bright."""
import math
from shapes import *
from stickers import pals, eye, eyes, cheeks, smile, INK, WHITE

art = []

DOOR = "#4A2E2B"   # the dark of an open doorway
HOOF = "#3B3B48"


def strands(a, pts, color, w=1.4):
    for p in pts:
        a.dec(line(flat(p), w), color)


def ringd(a, cx, cy, rx, ry, a0, a1, w, color):
    a.dec(line(flat(arc(cx, cy, rx, ry, a0, a1, 16)), w), color)


def closed_eye(a, x, y, r=2.6, w=1.8, c=INK):
    """A sleeping eye: an arc bowing down."""
    a.dec(line(flat(arc(x, y, r, r * 0.8, 20, 160, 10)), w), c)


# =====================================================================================================================
# Places
# =====================================================================================================================

# ---------- Barn: a red barn front with a hay loft; its doorway is rect(26, 50, 48, 50) ----------
a = Art("barn", "Barn", 100, 100)
roof, red, trim, loft, hay, dark, plank = pals(a, "#7A3A35", "#E8453C", "#FFFFFF", "#FFFFFF", "#F7D774", DOOR, "#C8352E")
a.add(polyp([(1, 44), (11, 19), (50, 1.5), (89, 19), (99, 44)]), roof)
a.add(polyp([(6, 42), (15, 22), (50, 7), (85, 22), (94, 42), (94, 100), (6, 100)]), red)
# planks, kept off the doorway
for x in (12, 18, 80, 86):
    a.dec(line([x, 40 if x in (12, 86) else 30, x, 99], 1.2), "#C8352E")
for x in (24, 30, 70, 76):
    a.dec(line([x, 28 if x in (30, 70) else 34, x, 46], 1.2), "#C8352E")
# the white trim: along the roof, at the corners, and round the doorway
a.add(line([6, 42, 15, 22, 50, 7, 85, 22, 94, 42], 3.2), trim)
a.add(rect(6, 42, 3.4, 58), trim)
a.add(rect(90.6, 42, 3.4, 58), trim)
a.add(rect(22.5, 46.5, 55, 53.5), trim)
a.add(rect(26, 50, 48, 50), dark)
# the hay loft
a.add(rect(38, 18, 24, 21), loft)
a.add(rect(41, 21, 18, 18), hay)
strands(a, [[(43, 38), (45, 30)], [(48, 38), (47, 27)], [(53, 38), (54, 28)], [(57, 38), (56, 31)], [(44, 25), (48, 23)]], "#D9A52E", 1.2)
a.add(line([41, 39, 44, 42.5], 2), hay)
a.add(line([58, 39, 55, 42.5], 2), hay)
a.add(line([50, 39, 50, 43.5], 2), hay)
# straw on the doorway's floor
strands(a, [[(30, 99), (35, 96)], [(38, 99.2), (41, 96.5)], [(60, 99), (64, 96)], [(66, 99.2), (70, 97)]], "#C9A256", 1.2)
art.append(a)

# ---------- Barn door: the left one of two; the game mirrors it for the right ----------
a = Art("barn-door", "Barn door", 24, 50)
red, white = pals(a, "#E0443B", "#FFFFFF")
a.add(rect(0, 0, 24, 50), red)
a.add(line([2.6, 2.6, 21.4, 2.6, 21.4, 47.4, 2.6, 47.4, 2.6, 2.6], 3), white)
a.add(line([3.5, 3.5, 20.5, 46.5], 3), white)
a.add(line([20.5, 3.5, 3.5, 46.5], 3), white)
a.dec(circ(19, 26, 1.4), "#7A3A35")
art.append(a)

# ---------- Henhouse: a little wooden coop; its doorway is rect(28, 44, 44, 56) ----------
a = Art("henhouse", "Henhouse", 100, 100)
roof, wood, dark, glass, frame = pals(a, "#E0573E", "#F5B657", DOOR, "#8ED3F5", "#FFFFFF")
a.add(rect(10, 32, 80, 68), wood)
for y in (40, 50, 60, 70, 80, 90):
    a.dec(line([11, y, 27, y], 1.2), "#D08F3A")
    a.dec(line([73, y, 89, y], 1.2), "#D08F3A")
a.dec(line([11, 40, 89, 40], 1.2), "#D08F3A")
a.add(polyp([(1, 40), (50, 3), (99, 40), (93, 44), (50, 11.5), (7, 44)]), roof)
a.add(circ(50, 27, 8), frame)
a.add(circ(50, 27, 5.6), glass)
a.dec(line([50, 21.4, 50, 32.6], 1.4), "#FFFFFF")
a.dec(line([44.4, 27, 55.6, 27], 1.4), "#FFFFFF")
a.add(rect(28, 44, 44, 56), dark)
strands(a, [[(31, 99), (36, 96)], [(40, 99.2), (43, 96.5)], [(56, 99), (60, 96.2)], [(64, 99.2), (68, 97)]], "#C9A256", 1.2)
art.append(a)

# ---------- Hen door: the coop's door, exactly its doorway ----------
a = Art("hen-door", "Hen door", 44, 56)
wood, brace, heartc, knob = pals(a, "#E89B45", "#C97B3A", "#FF7FA3", "#FFD447")
a.add(rect(0, 0, 44, 56), wood)
for x, y0 in [(11, 1), (22, 27), (33, 1)]:
    a.dec(line([x, y0, x, 55], 1.2), "#C27A30")
a.add(rect(1.5, 36, 41, 6), brace)
a.add(heart(22, 17, 15), heartc)
a.dec(ell(18, 13, 2.2, 1.4, -30), "#FFFFFFB0")
a.add(circ(37, 28, 2.6), knob)
art.append(a)

# ---------- Bush: three big lobes and berries, flat on the ground ----------
a = Art("bush", "Bush", 100, 80)
leaf, berry, petal, mid = pals(a, "#57B04A", "#EF3E5C", "#FF9FC4", "#FFD447")
for s in (circ(25, 50, 23.5), circ(75, 50, 23.5), circ(50, 31, 28.5), circ(31, 30, 17), circ(69, 30, 17), rect(4, 52, 92, 28)):
    a.add(s, leaf)
for x, y, rx, ry, d in [(36, 18, 9, 4.5, -25), (62, 16, 9, 4.5, 20), (18, 42, 7, 3.6, -40), (82, 42, 7, 3.6, 40), (50, 38, 10, 5, 0)]:
    a.dec(ell(x, y, rx, ry, d), "#7FCF63")
for x, y, deg in [(28, 64, 30), (50, 70, -40), (72, 64, 10), (40, 50, 60), (62, 48, 0)]:
    for k in range(3):
        a.dec(line([x, y, *at(x, y, 4.5, deg + k * 120)], 1), "#3E8E3A")
for x, y in [(22, 58), (78, 58), (46, 22), (60, 62), (36, 40)]:
    a.add(circ(x, y, 3.6), berry)
for x, y in [(22, 58), (78, 58), (46, 22), (60, 62), (36, 40)]:
    a.dec(circ(x - 1.2, y - 1.3, 1.1), "#FFFFFF")
for x, y in [(66, 30), (30, 66), (14, 70), (86, 70)]:
    for k in range(5):
        a.add(circ(*at(x, y, 3, -90 + k * 72), 2.4), petal)
    a.add(circ(x, y, 1.9), mid)
art.append(a)

# ---------- Haystack: a golden mound of hay ----------
a = Art("haystack", "Haystack", 100, 80)
hay, hay2 = pals(a, "#F2C94C", "#FBE08A")
top = smooth([(3, 79.5), (8, 58), (19, 36), (33, 19), (50, 10), (67, 19), (81, 36), (92, 58), (97, 79.5)], False, 6)
for x0, y0, x1, y1 in [(46, 12, 43, 3), (51, 11, 52, 2), (55, 12, 60, 4), (40, 15, 34, 8), (61, 15, 67, 9)]:
    a.add(line([x0, y0, x1, y1], 2.4), hay)
a.add(polyp(top), hay)
a.dec(blob([(26, 40), (38, 26), (50, 20), (58, 24), (46, 34), (34, 50), (28, 54)]), "#FBE08A")
a.dec(rect(3, 60, 94, 0.01), "#F2C94C")
strands(a, [[(14, 70), (20, 58)], [(24, 76), (30, 62)], [(40, 74), (44, 60)], [(56, 72), (60, 58)], [(70, 76), (75, 63)], [(82, 72), (86, 62)],
            [(30, 46), (36, 36)], [(50, 46), (53, 34)], [(66, 44), (70, 34)], [(44, 26), (48, 20)], [(58, 30), (61, 22)],
            [(18, 62), (25, 66)], [(48, 60), (56, 64)], [(74, 56), (80, 60)], [(36, 56), (42, 58)]], "#D9A52E", 1.3)
art.append(a)

# ---------- Gate: two posts and two leaves meeting at x = 50 ----------
a = Art("gate", "Gate", 100, 70)
post, leftw, rightw, cap = pals(a, "#A8734A", "#E2B27C", "#E2B27C", "#8A5A38")
for x in (1, 89):
    a.add(polyp([(x, 6), (x + 5, 1), (x + 10, 6), (x + 10, 69.5), (x, 69.5)]), post)
    a.dec(line([x + 3, 14, x + 3, 64], 1.1), "#8A5A38")


def leaf_parts(x0, x1, outer):
    """A gate leaf from x0 to x1: rails, two stiles and a brace that climbs from the hinge's foot."""
    parts = [rect(x0, 12, x1 - x0, 7), rect(x0, 30, x1 - x0, 7), rect(x0, 48, x1 - x0, 7)]
    parts += [rect(x0, 9, 5, 50), rect(x1 - 5, 9, 5, 50)]
    if outer < 50:
        parts.append(bar(x0 + 3, 53, x1 - 3, 15, 5))
    else:
        parts.append(bar(x1 - 3, 53, x0 + 3, 15, 5))
    return parts


for s in leaf_parts(10, 50, 10):
    a.add(s, leftw)
for s in leaf_parts(50, 90, 90):
    a.add(s, rightw)
for x, y in [(10, 15.5), (10, 51.5), (90, 15.5), (90, 51.5)]:
    a.add(rect(x - 3, y - 2.5, 6, 5), cap)
a.dec(rect(44, 30.5, 12, 6), "#8A5A38")
a.dec(circ(53, 33.5, 1.3), "#FFD447")
art.append(a)

# ---------- Pond: water in a ring of grass and stones, seen a little from above ----------
a = Art("pond", "Pond", 100, 50)
grass, water, stone, pad = pals(a, "#8FD36A", "#6EC1F0", "#C7D0DE", "#4CAF50")
a.add(ell(50, 26, 49, 23), grass)
a.add(ell(50, 27.5, 43, 17.5), water)
ringd(a, 50, 28, 26, 8, 200, 340, 1.6, "#BDE6FB")
ringd(a, 34, 34, 9, 3, 0, 180, 1.4, "#BDE6FB")
ringd(a, 70, 22, 8, 2.6, 180, 360, 1.4, "#BDE6FB")
a.dec(ell(30, 20, 6, 1.8, -10), "#FFFFFFAA")
for x, y, rx, ry in [(8, 30, 4.5, 3.4), (14, 42, 5, 3.6), (88, 38, 5, 3.4), (93, 26, 4, 3), (24, 9, 4, 2.8), (74, 8, 4.4, 2.8)]:
    a.add(ell(x, y, rx, ry), stone)
a.add(polyp(arc(78, 36, 7, 3.4, 30, 330, 14) + [(78, 36)]), pad)
for x, y in [(16, 18), (84, 16), (50, 47)]:
    for k in (-1, 0, 1):
        a.dec(line([x + k * 2, y, x + k * 3.2, y - 3.6], 1.1), "#5BAF5A")
art.append(a)

# ---------- Reeds: blades and bulrushes on a lily pad; the game sets two (one mirrored) on the pond ----------
a = Art("reeds", "Reeds", 50, 60)
pad, blade, blade2, stem, tail, lotus = pals(a, "#4CAF50", "#5BAF5A", "#7FCF63", "#5BAF5A", "#8B5A3C", "#FF9FC4")
# stems and cattails at the back
for x0, x1, top in [(22, 18, 8), (30, 34, 4)]:
    a.add(line([x0, 54, x1, top + 10], 2.4), stem)
for x0, x1, top in [(22, 18, 8), (30, 34, 4)]:
    a.add(ell(x1, top + 6, 3.6, 7.5), tail)
for x0, x1, top in [(22, 18, 8), (30, 34, 4)]:
    a.dec(line([x1, top - 1.5, x1, top - 3], 1.4), "#5BAF5A")
# blades, fanning out
def bladep(bx, tx, ty, w):
    return polyp([(bx - w, 55), (tx, ty), (bx + w, 55)])
for bx, tx, ty, w in [(14, 4, 16, 3.6), (36, 47, 14, 3.6)]:
    a.add(bladep(bx, tx, ty, w), blade2)
for bx, tx, ty, w in [(19, 10, 6, 3.8), (26, 25, 1, 4), (32, 42, 8, 3.8)]:
    a.add(bladep(bx, tx, ty, w), blade)
# the lily pad, its notch, and a flower
a.add(polyp(arc(25, 53.5, 22, 6, 100, 440, 28) + [(25, 53.5)]), pad)
a.dec(ell(18, 52, 6, 1.6, -5), "#7FCF63")
for k in range(5):
    a.add(ell(*at(36, 50, 3, -90 + k * 72), 2.4, 3.2, -90 + k * 72 + 90), lotus)
a.dec(circ(36, 50, 1.6), "#FFD447")
art.append(a)

# ---------- Tree: a round apple tree ----------
a = Art("tree", "Apple tree", 100, 120)
trunk, crown, apple = pals(a, "#A86B45", "#5BAF5A", "#EF3E5C")
a.add(polyp([(40, 119.5), (44, 112), (44, 70), (56, 70), (56, 112), (60, 119.5)]), trunk)
a.dec(line([48, 112, 48, 90], 1.2), "#8A5638")
a.dec(line([52, 106, 52, 96], 1.2), "#8A5638")
for s in (circ(50, 44, 31), circ(25, 58, 21), circ(75, 58, 21), circ(34, 26, 21), circ(66, 26, 21), rect(30, 58, 40, 20)):
    a.add(s, crown)
for x, y, rx, ry, d in [(36, 16, 9, 4.5, -25), (64, 14, 9, 4.5, 20), (16, 50, 6, 3.4, -50), (84, 50, 6, 3.4, 50)]:
    a.dec(ell(x, y, rx, ry, d), "#7FCF63")
for x, y in [(30, 40), (54, 30), (70, 46), (44, 58), (22, 62), (78, 66), (60, 66), (40, 20)]:
    a.add(circ(x, y, 4.6), apple)
for x, y in [(30, 40), (54, 30), (70, 46), (44, 58), (22, 62), (78, 66), (60, 66), (40, 20)]:
    a.dec(circ(x - 1.5, y - 1.5, 1.3), "#FFFFFF")
    a.dec(line([x, y - 4.2, x + 1, y - 6.2], 1.1), "#7A4A2E")
art.append(a)

# =====================================================================================================================
# Animals
# =====================================================================================================================

# ---------- Cow: head down, eating; her muzzle near (78, 68) ----------
a = Art("cow", "Cow", 100, 80)
white, far, black, pink, horn, bell = pals(a, "#FFFFFF", "#ECE8F2", "#3B3B48", "#FFB3C1", "#FFE6A8", "#FFD447")
# tail
a.add(curve([(13, 30), (8, 38), (6, 50)], 2.4), white)
a.add(ell(6, 53, 2.8, 4), black)
def leg(x, y0, w, lean=0):
    """A leg from inside the body at y0 down to the ground, a little narrower at the hoof, leaning by lean."""
    return polyp([(x - w / 2, y0), (x + w / 2, y0), (x + lean + w * 0.42, 75), (x + lean - w * 0.42, 75)])
def hoofp(x, w):
    return polyp([(x - w * 0.42, 73.5), (x + w * 0.42, 73.5), (x + w * 0.46, 79), (x - w * 0.46, 79)])
# far legs, a step behind the near ones
for x, ln in [(31, 1), (63, -1)]:
    a.add(leg(x, 48, 8, ln), far)
for x, ln in [(31, 1), (63, -1)]:
    a.add(hoofp(x + ln, 8), black)
# near legs, then the body and neck over their tops (one white part)
for x, ln in [(19, -1), (53, 1)]:
    a.add(leg(x, 48, 8.6, ln), white)
body = ell(42, 37, 30, 22)
a.add(body, white)
a.add(ell(66, 46, 10, 11, 30), white)
a.add(blob([(22, 18), (34, 16), (39, 25), (34, 34), (24, 33), (19, 25)], 4), black, inside=body)
a.add(blob([(46, 40), (54, 38), (60, 44), (56, 52), (47, 51), (43, 45)], 4), black, inside=body)
a.add(blob([(10, 40), (16, 44), (14, 52), (8, 50)], 4), black, inside=body)
for x, ln in [(19, -1), (53, 1)]:
    a.add(hoofp(x + ln, 8.6), black)
a.add(ell(37, 58.5, 6, 3.6), pink)
# the head, low, turned to look at us
for sx in (-1, 1):
    a.add(polyp([(78 + sx * 5, 44), (78 + sx * 8.5, 37), (78 + sx * 9.5, 40.5), (78 + sx * 8, 46)]), horn)
for sx in (-1, 1):
    a.add(ell(78 + sx * 14, 49, 7, 3.6, sx * 18), white)
for sx in (-1, 1):
    a.add(ell(78 + sx * 14.5, 49.3, 4, 1.9, sx * 18), pink)
head = ell(78, 54, 13, 13)
a.add(head, white)
a.add(ell(88, 45, 7, 6, 20), black, inside=head)
a.add(ell(78, 66, 11, 7.5), pink)
eyes(a, 73, 83, 54, 2.4, 3)
a.dec(ell(74, 66, 1.4, 2), "#C2607A")
a.dec(ell(82, 66, 1.4, 2), "#C2607A")
a.dec(line(flat(arc(78, 69, 3.4, 2.2, 15, 165)), 1.5), INK)
cheeks(a, 68.5, 87.5, 59, 2.2)
art.append(a)

# ---------- Pig: standing, happy, a little muddy ----------
a = Art("pig", "Pig", 100, 80)
pig, far, snout, hoof, mud, ear = pals(a, "#FFB8CF", "#F7A6C0", "#FF8FB2", "#E0779A", "#9C6B43", "#FF9FBF")
# tail: a curl
curl = [(16, 40)] + [(8 + 4.5 * math.cos(t) * (1 - t / 14), 34 + 4.5 * math.sin(t) * (1 - t / 14)) for t in [k * 0.55 for k in range(14)]]
a.add(line(flat(smooth(curl, False, 3)), 2.4), pig)
for x in (33, 65):
    a.add(rect(x - 4, 58, 8, 18), far)
for x in (33, 65):
    a.add(rect(x - 4, 74, 8, 5), hoof)
for x in (21, 53):
    a.add(rect(x - 4.4, 56, 8.8, 19), pig)
body = ell(44, 46, 31, 21)
a.add(body, pig)
for x in (21, 53):
    a.add(rect(x - 4.4, 74, 8.8, 5), hoof)
a.add(blob([(26, 30), (34, 28), (37, 34), (31, 38), (24, 36)], 4), mud, inside=body)
a.add(blob([(46, 52), (54, 50), (58, 56), (52, 62), (44, 58)], 4), mud, inside=body)
a.add(blob([(14, 48), (20, 50), (19, 57), (13, 54)], 4), mud, inside=body)
a.dec(circ(40, 40, 1.6), "#9C6B43")
a.dec(circ(62, 60, 1.4), "#9C6B43")
a.dec(ell(52, 72, 2, 1.4), "#9C6B43")
# head and ears
a.add(polyp([(66, 26), (66, 10), (77, 21)]), pig)
a.add(polyp([(84, 21), (93, 9), (92, 27)]), pig)
a.add(circ(78, 37, 17), pig)
a.add(polyp([(68, 23), (68.5, 14), (75, 21)]), ear)
a.add(polyp([(86, 21), (91.5, 13), (90.5, 24)]), ear)
a.add(ell(91, 42, 7, 8), snout)
a.dec(ell(89, 41, 1.3, 2.2), "#C2607A")
a.dec(ell(93.5, 41, 1.3, 2.2), "#C2607A")
eye(a, 76, 32, 2.8, 3.6)
eye(a, 85, 31, 2.4, 3.2)
a.dec(line(flat(arc(80, 47, 4.2, 3.4, 15, 165)), 1.8), INK)
cheeks(a, 70, 84.5, 42, 2.4, "#FF7FA3")
art.append(a)

# ---------- Hen: sitting, plump, flat on the bottom ----------
a = Art("hen", "Hen", 80, 70)
red, hen, wing, beak = pals(a, "#EF3E5C", "#D9824A", "#F2B27A", "#FFA62B")
for x, y, r in [(55.5, 11.5, 4.6), (61.5, 8.6, 5), (67.5, 11.5, 4.6)]:
    a.add(circ(x, y, r), red)
for x, y, rx, ry, d in [(12, 24, 5, 11, -30), (19, 19, 5, 12, -12), (26, 20, 4.6, 10, 8)]:
    a.add(ell(x, y, rx, ry, d), hen)
body = polyp(arc(38, 46, 30, 23, 180, 360, 20) + arc(52, 55, 16, 14, 0, 90, 6) + arc(24, 55, 16, 14, 90, 180, 6))
a.add(body, hen)
a.add(circ(62, 25, 13.5), hen)
a.add(blob([(52, 42), (44, 37), (30, 38), (18, 45), (22, 52), (34, 57), (48, 54)], 5), wing)
for y0, y1 in [(42, 44), (47, 49), (52, 53)]:
    a.dec(line([22, y1, 40, y0 + 0.5], 1.4), "#D9824A")
a.add(ell(70, 37, 3.4, 5), red)
a.add(polyp([(73, 21), (79, 25), (73, 29)]), beak)
eye(a, 65, 21, 2.6, 3.3)
cheeks(a, 60, 60, 29, 2.2)
art.append(a)

# ---------- Horse: mid-jump, front legs tucked, back legs stretched back ----------
a = Art("horse", "Horse", 100, 90)
horse, far, mane, muzzle, hoof, blaze = pals(a, "#B5774A", "#9C6640", "#5A3A2E", "#E8C9A0", "#4A3A36", "#FFF3E0")
# tail, streaming back
t, _ = tube([(26, 40), (16, 44), (8, 52), (4, 62)], [5, 9, 8, 3], 5)
a.add(t, mane)
# far legs: one tucked forward, one stretched back
for p0, p1, p2 in [((64, 50), (76, 56), (72, 66)), ((36, 52), (26, 72), (21, 85))]:
    a.add(bar(*p0, *p1, 6.4), far)
    a.add(bar(*p1, *p2, 5.6), far)
    a.add(circ(*p1, 3.2), far)
for p in [(71, 67.5), (20.5, 86.5)]:
    a.add(ell(*p, 3.8, 2.6), hoof)
# the body, the neck reaching up and forwards, the head
a.add(ell(48, 42, 27, 15, -12), horse)
a.add(polyp([(60, 46), (64, 26), (72, 14), (82, 16), (76, 30), (72, 44)]), horse)
a.add(ell(80, 21, 13, 9, 28), horse)
a.add(polyp([(72, 13), (74, 2.5), (79, 11)]), horse)
a.add(ell(88, 27, 7, 6, 28), muzzle)
# mane down the neck
m, _ = tube([(72, 9), (66, 16), (62, 26), (59, 38)], [5, 7, 6, 3], 5)
a.add(m, mane)
a.add(polyp([(73, 12), (70, 4), (77, 10)]), mane)
# near legs
for p0, p1, p2 in [((70, 46), (84, 52), (80, 62)), ((30, 50), (18, 70), (11, 84))]:
    a.add(bar(*p0, *p1, 7), horse)
    a.add(bar(*p1, *p2, 6.2), horse)
    a.add(circ(*p1, 3.5), horse)
for p in [(79, 63.5), (10.5, 85.8)]:
    a.add(ell(*p, 4.2, 2.8), hoof)
eye(a, 80, 19, 2.6, 3.2)
a.dec(ell(90, 26, 1.1, 1.6, 28), "#8A6A50")
a.dec(line(flat(arc(86, 30, 3.4, 2.2, 20, 150)), 1.6), INK)
a.dec(ell(76.5, 25, 2.4, 1.6), "#FF9FB8")
art.append(a)

# ---------- Sheep: lying down, fast asleep ----------
a = Art("sheep", "Sheep", 100, 70)
legs, wool, face, ear, tuft = pals(a, "#5E5A6E", "#F6F0E2", "#6B6577", "#5E5A6E", "#FFFFFF")
for x, y in [(22, 66), (60, 66.5)]:
    a.add(ell(x, y, 8, 3.4), legs)
for s in [ell(44, 50, 32, 17), circ(15, 47, 10), circ(23, 36, 11), circ(37, 30, 12), circ(52, 30, 11.5), circ(65, 35, 10.5), circ(72, 47, 9.5),
          circ(17, 58, 8.5), circ(68, 58, 8.5)]:
    a.add(s, wool)
for x, y, r in [(30, 44, 6), (46, 42, 6.5), (58, 50, 6), (24, 56, 5), (42, 58, 5.5)]:
    a.dec(line(flat(arc(x, y, r, r * 0.8, 200, 330, 8)), 1.3), "#E0D6C2")
a.add(ell(68, 40, 7, 3.4, -25), ear)
a.add(ell(82, 46, 12, 13), face)
for x, y, r in [(77, 34, 5.4), (83, 32.5, 5.6), (89, 35, 4.8)]:
    a.add(circ(x, y, r), wool)
closed_eye(a, 78, 46, 2.6, 1.6, "#FFFFFF")
closed_eye(a, 87.5, 46, 2.4, 1.6, "#FFFFFF")
a.dec(line(flat(arc(84, 52.5, 2.6, 1.8, 20, 160)), 1.4), "#FFD0DC")
cheeks(a, 75, 91, 51, 2, "#FF9FB8")
art.append(a)

# =====================================================================================================================
# Props
# =====================================================================================================================

# ---------- Hay: a little bundle for the cow ----------
a = Art("hay", "Hay", 40, 28)
hay, grass = pals(a, "#F2C94C", "#7CC85A")
for x0, y0, x1, y1 in [(10, 16, 6, 9), (15, 13, 13, 6), (20, 12, 20.5, 5), (25, 13, 28, 6.5), (30, 16, 34, 10)]:
    a.add(line([x0, y0, x1, y1], 1.8), hay)
a.add(blob([(2.5, 26.6), (5, 17), (14, 10), (26, 10), (35, 17), (37.5, 26.6)], 4), hay)
for bx, tx, ty in [(6, 2, 16), (12, 10, 14), (28, 32, 14), (34, 38, 18)]:
    a.add(polyp([(bx - 2.2, 27.5), (tx, ty), (bx + 2.2, 27.5)]), grass)
strands(a, [[(12, 24), (16, 15)], [(20, 25), (21, 13)], [(27, 24), (25, 15)]], "#D9A52E", 1.1)
art.append(a)

# ---------- Mud: a brown puddle ----------
a = Art("mud", "Mud", 100, 26)
mud, light = pals(a, "#9C6B43", "#B98A5E")
a.add(blob([(2, 16), (10, 7), (28, 4), (46, 7), (62, 3), (82, 5), (97, 12), (95, 21), (78, 25), (56, 23), (34, 25), (12, 23)], 4), mud)
a.add(ell(36, 13, 12, 4), light)
a.add(ell(70, 14, 9, 3.4), light)
a.dec(ell(20, 18, 3, 1.4), "#7A5232")
a.dec(ell(86, 18, 2.6, 1.2), "#7A5232")
a.dec(ell(52, 19, 3.4, 1.4), "#7A5232")
a.dec(ell(34, 11.5, 4, 1.2, -5), "#D6B48C")
art.append(a)

# ---------- Water: a splash puddle with ripples ----------
a = Art("water", "Water", 100, 30)
water, drop = pals(a, "#6EC1F0", "#8ED3F5")
a.add(blob([(2, 20), (10, 13), (30, 10), (50, 12), (70, 9), (90, 12), (98, 20), (90, 27), (66, 29), (40, 28.5), (14, 27)], 4), water)
for x, y, r in [(24, 6.5, 2.6), (32, 2.8, 2.2), (70, 3.5, 2.4), (78, 7, 2.6), (50, 3, 2)]:
    a.add(circ(x, y, r), drop)
ringd(a, 50, 20, 24, 5, 0, 360, 1.5, "#BDE6FB")
ringd(a, 50, 20, 12, 2.6, 0, 360, 1.5, "#BDE6FB")
a.dec(ell(18, 18, 5, 1.4, -8), "#FFFFFFAA")
art.append(a)

# ---------- Nest: straw, with three eggs along its top ----------
a = Art("nest", "Nest", 80, 30)
egg, straw, straw2 = pals(a, "#FFF6E6", "#D9A55B", "#F2C97A")
for x, y, r in [(26, 11, 0), (40, 9.5, 0), (54, 11, 0)]:
    a.add(ell(x, y, 7, 9), egg)
a.add(polyp(arc(40, 14, 39, 15.5, 0, 180, 24)), straw)
a.add(ell(40, 15.5, 39, 4.5), straw2)
for x in (8, 18, 30, 42, 54, 66, 74):
    a.dec(line([x - 3, 22, x + 4, 25], 1.2), "#B07D3A")
for x in (12, 26, 38, 50, 62):
    a.dec(line([x + 3, 18, x - 2, 21], 1.2), "#B07D3A")
for x in (26, 40, 54):
    a.dec(ell(x - 2.4, 6 if x != 40 else 4.5, 1.8, 1.2, -30), "#FFFFFF")
art.append(a)

# ---------- Log: a log on its side, to jump over ----------
a = Art("log", "Log", 60, 22)
bark, cut, leaf = pals(a, "#A86B45", "#E8C9A0", "#7CC85A")
a.add(rect(4, 3, 46, 18), bark)
a.add(ell(4, 12, 3.5, 9), bark)
a.add(ell(51, 12, 7, 9), cut)
ringd(a, 51, 12, 4.4, 5.8, 0, 360, 1.1, "#C9A27A")
ringd(a, 51, 12, 1.8, 2.4, 0, 360, 1.1, "#C9A27A")
for x0, y0, x1 in [(10, 8, 22), (26, 14, 40), (14, 17, 24), (32, 6, 42)]:
    a.dec(line([x0, y0, x1, y0 + 0.5], 1.2), "#7F4F33")
a.add(ell(24, 3, 4, 2, -20), leaf)
art.append(a)

# ---------- Grass: a low meadow patch with little flowers ----------
a = Art("grass", "Grass", 100, 22)
grass, white, pink, mid = pals(a, "#8FD36A", "#FFFFFF", "#FF9FC4", "#FFD447")
tops = [(1, 21.5)]
for k in range(17):
    x = 2 + k * 5.65
    tops += [(x + 2.8, 7 + (k % 3) * 2), (x + 5.65, 13)]
tops += [(99, 21.5)]
a.add(polyp(tops), grass)
for x, y, c in [(18, 12, white), (52, 10, pink), (82, 12, white)]:
    for k in range(5):
        a.add(circ(*at(x, y, 2.6, -90 + k * 72), 2.1), c)
    a.dec(circ(x, y, 1.7), "#FFD447")
art.append(a)

# ---------- Yarn: a ball of yarn with a loose end ----------
a = Art("yarn", "Yarn", 30, 30)
yarn, = pals(a, "#FF8FB8")
a.add(curve([(8, 24.5), (5, 27), (2.5, 25), (1.5, 27.8)], 2), yarn)
a.add(circ(16, 15, 12.5), yarn)
for d in (-40, -10, 25):
    a.dec(dict(line(flat(arc(16 + 10 * math.cos(math.radians(d + 90)), 15 + 10 * math.sin(math.radians(d + 90)), 13, 13, d + 200, d + 330, 10)), 1.3),
               **{"in": circ(16, 15, 12.5)}), "#E0578F")
a.dec(ell(11, 9, 3, 1.6, -35), "#FFFFFFAA")
art.append(a)
