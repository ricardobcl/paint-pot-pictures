"""Mix-a-Color: the little pictures whose blank part she paints with a colour she mixed.

Paint 1 of every picture is its blank part, drawn white here; the game swaps in the colour she is aiming for (as a
pale hint) and then the colour she mixed. Every other part keeps its own colour. Each is 100 x 100."""
import math
from shapes import *

INK = "#2A3350"
WHITE = "#FFFFFF"
CHEEK = "#FF9FB8"
GREEN, DGREEN, BROWN, YELLOW, RED = "#57C15A", "#3E9E46", "#A0673B", "#FFD447", "#EF3E5C"

art = []


def pic(id, name):
    a = Art(id, name)
    a.pal(WHITE)  # paint 1: the blank part
    art.append(a)
    return a


def col(a, hexc):
    return a.pal(hexc)


def eye(a, x, y, r=3.4):
    a.dec(ell(x, y, r, r * 1.2), INK)
    a.dec(circ(x - r * 0.3, y - r * 0.4, r * 0.38), WHITE)


def face(a, x, y, gap=12, r=3.4, smile_w=7, cheeks=True):
    eye(a, x - gap / 2, y, r)
    eye(a, x + gap / 2, y, r)
    a.dec(line(flat(arc(x, y + r * 1.5, smile_w / 2, smile_w * 0.38, 20, 160)), 1.8), INK)
    if cheeks:
        a.dec(ell(x - gap / 2 - r * 0.9, y + r * 1.9, r * 1.1, r * 0.7), CHEEK + "AA")
        a.dec(ell(x + gap / 2 + r * 0.9, y + r * 1.9, r * 1.1, r * 0.7), CHEEK + "AA")


# ---------- level 1: orange, green and purple ----------
a = pic("carrot", "Carrot")
g = col(a, GREEN)
a.add(blob([(50, 8), (55, 18), (52, 34), (46, 34), (44, 20)]), g)
a.add(blob([(30, 14), (42, 22), (50, 34), (44, 36), (32, 26)]), g)
a.add(blob([(70, 14), (66, 26), (54, 36), (50, 32), (58, 22)]), g)
a.add(blob([(30, 36), (50, 32), (70, 36), (66, 52), (55, 86), (50, 93), (45, 86), (34, 52)], 4), 1)
for y, x0, x1 in ((48, 36, 44), (60, 56, 63), (72, 43, 49)):
    a.dec(line([x0, y, x1, y + 1], 1.8), INK + "66")
face(a, 50, 44, gap=12, r=3)

a = pic("pumpkin", "Pumpkin")
st, lf = col(a, "#7A9A3A"), col(a, GREEN)
a.add(blob([(46, 12), (54, 12), (55, 26), (45, 26)], 3), st)
a.add(blob([(55, 18), (70, 10), (78, 16), (68, 24), (56, 24)]), lf)
a.add(ell(32, 60, 22, 30), 1)
a.add(ell(68, 60, 22, 30), 1)
a.add(ell(50, 60, 24, 33), 1)
a.dec(line(flat(arc(50, 60, 9, 31, -80, 80)), 1.8), INK + "55")
a.dec(line(flat(arc(50, 60, 9, 31, 100, 260)), 1.8), INK + "55")
face(a, 50, 58, gap=16, r=3.6, smile_w=10)

a = pic("frog", "Frog")
belly = col(a, "#FFF3C4")
a.add(circ(34, 34, 12), 1)
a.add(circ(66, 34, 12), 1)
a.add(ell(50, 52, 34, 22), 1)
a.add(ell(50, 76, 30, 18), 1)
a.add(ell(26, 90, 12, 6), 1)
a.add(ell(74, 90, 12, 6), 1)
a.add(ell(50, 78, 17, 11), belly)
for x in (34, 66):
    a.dec(circ(x, 34, 7.5), WHITE)
    a.dec(circ(x + 1, 35, 4.2), INK)
    a.dec(circ(x - 0.5, 33, 1.6), WHITE)
a.dec(line(flat(arc(50, 54, 14, 6, 15, 165)), 2.2), INK)
a.dec(ell(28, 58, 4, 2.6), CHEEK + "AA")
a.dec(ell(72, 58, 4, 2.6), CHEEK + "AA")

a = pic("cactus", "Cactus")
pot, rim, fl = col(a, "#D9774B"), col(a, "#E98E62"), col(a, "#FF8FB1")
a.add(blob([(36, 30), (42, 18), (50, 14), (58, 18), (64, 30), (64, 74), (36, 74)], 3), 1)
a.add(blob([(36, 56), (22, 56), (18, 48), (18, 34), (24, 30), (28, 36), (28, 46), (36, 46)], 3), 1)
a.add(blob([(64, 50), (78, 50), (82, 42), (82, 28), (76, 24), (72, 30), (72, 40), (64, 40)], 3), 1)
a.add(polyp([(30, 72), (70, 72), (66, 96), (34, 96)]), pot)
a.add(rect(27, 70, 46, 8), rim)
a.add(circ(50, 13, 5), fl)
for x, y in ((40, 34), (58, 30), (44, 62), (24, 42), (78, 36), (57, 50)):
    a.dec(line([x - 1.5, y, x + 1.5, y], 1.4), INK + "88")
face(a, 50, 44, gap=10, r=2.8)

a = pic("grapes", "Grapes")
stem, lf = col(a, BROWN), col(a, GREEN)
a.add(line([50, 22, 50, 8, 56, 4], 4), stem)
a.add(blob([(52, 14), (66, 6), (82, 10), (76, 20), (60, 22)]), lf)
rows = [(4, 28), (3, 42), (3, 56), (2, 70), (1, 84)]
for n, y in rows:
    for i in range(n):
        x = 50 + (i - (n - 1) / 2) * 15
        a.add(circ(x, y, 9), 1)
face(a, 50, 46, gap=14, r=3)

a = pic("eggplant", "Eggplant")
cap = col(a, "#4C9A3A")
a.add(blob([(46, 26), (58, 24), (70, 34), (76, 54), (72, 78), (58, 92), (40, 94), (26, 86), (22, 70), (30, 52), (40, 38)], 4), 1)
a.add(blob([(40, 30), (44, 22), (52, 14), (54, 6), (60, 8), (58, 18), (66, 22), (70, 32), (58, 30), (50, 36)], 3), cap)
face(a, 48, 62, gap=14, r=3.4)

# ---------- level 2: shades with white ----------
a = pic("pig", "Pig")
snout = col(a, "#F07AA0")
a.add(polyp([(24, 30), (22, 12), (40, 22)]), 1)
a.add(polyp([(76, 30), (78, 12), (60, 22)]), 1)
a.add(circ(50, 54, 34), 1)
a.add(ell(50, 64, 13, 9), snout)
a.dec(ell(45, 64, 2.4, 3.4), INK)
a.dec(ell(55, 64, 2.4, 3.4), INK)
eye(a, 38, 46, 3.6)
eye(a, 62, 46, 3.6)
a.dec(line(flat(arc(50, 76, 6, 3, 20, 160)), 1.8), INK)
a.dec(ell(28, 60, 4.5, 3), CHEEK + "AA")
a.dec(ell(72, 60, 4.5, 3), CHEEK + "AA")

a = pic("whale", "Whale")
spout, sea, bel = col(a, "#BFE6FF"), col(a, "#4BA6E6"), col(a, "#EAF6FF")
a.add(blob([(46, 22), (50, 10), (54, 22)]), spout)
a.add(circ(42, 12, 4), spout)
a.add(circ(58, 12, 4), spout)
a.add(blob([(78, 52), (88, 36), (96, 34), (92, 50), (98, 62), (88, 62)], 3), 1)
a.add(blob([(8, 60), (14, 38), (34, 26), (58, 28), (76, 40), (84, 56), (74, 70), (46, 76), (20, 74)], 4), 1)
a.add(blob([(14, 64), (40, 70), (68, 66), (60, 74), (36, 76), (18, 72)], 3), bel)
a.add(blob([(0, 82), (12, 76), (25, 82), (38, 76), (50, 82), (62, 76), (75, 82), (88, 76), (100, 82), (100, 100), (0, 100)], 3), sea)
eye(a, 28, 46, 3.6)
a.dec(line(flat(arc(30, 56, 6, 3, 20, 160)), 1.8), INK)
a.dec(ell(20, 54, 4, 2.6), CHEEK + "AA")

a = pic("mint-ice", "Ice Cream")
cone, cherry = col(a, "#F2B15E"), col(a, RED)
a.add(polyp([(28, 52), (72, 52), (50, 96)]), cone)
a.add(blob([(24, 52), (22, 40), (30, 26), (44, 18), (58, 18), (72, 26), (78, 40), (76, 52), (70, 60), (64, 54), (56, 62), (48, 56), (40, 62), (32, 54)], 3), 1)
a.add(circ(56, 14, 6), cherry)
a.dec(line([38, 62, 50, 74, 62, 62], 1.6), INK + "66")
a.dec(line([44, 74, 50, 86, 56, 74], 1.6), INK + "66")
face(a, 50, 36, gap=14, r=3.2)

a = pic("flower", "Flower")
stem, lf, mid = col(a, GREEN), col(a, DGREEN), col(a, YELLOW)
a.add(rect(47.5, 56, 5, 40), stem)
a.add(blob([(50, 84), (36, 76), (28, 66), (40, 68), (50, 78)]), lf)
a.add(blob([(50, 90), (64, 80), (74, 72), (60, 72), (50, 82)]), lf)
for k in range(5):
    x, y = at(50, 36, 17, -90 + k * 72)
    a.add(circ(x, y, 13), 1)
a.add(circ(50, 36, 11), mid)
face(a, 50, 35, gap=8, r=2.2, smile_w=5, cheeks=False)

a = pic("peach", "Peach")
lf, st = col(a, GREEN), col(a, BROWN)
a.add(line([50, 30, 52, 16], 4), st)
a.add(blob([(53, 22), (66, 10), (82, 12), (74, 22), (58, 26)]), lf)
a.add(blob([(50, 30), (66, 24), (82, 36), (86, 58), (76, 80), (56, 90), (50, 86), (44, 90), (24, 80), (14, 58), (18, 36), (34, 24)], 4), 1)
a.dec(line(flat(arc(64, 58, 14, 28, 160, 230)), 1.8), INK + "55")
face(a, 50, 58, gap=16, r=3.4)

a = pic("sheep", "Sheep")
dark = col(a, "#4F4A5C")
a.add(rect(32, 70, 7, 22), dark)
a.add(rect(61, 70, 7, 22), dark)
for x, y, r in ((30, 46, 13), (44, 38, 14), (60, 38, 14), (72, 50, 13), (64, 66, 13), (46, 68, 14), (30, 62, 12), (50, 52, 18)):
    a.add(circ(x, y, r), 1)
a.add(ell(24, 46, 12, 14), dark)
a.add(ell(12, 42, 6, 3.5, -20), dark)
a.dec(circ(20, 44, 2.4), WHITE)
a.dec(circ(28, 44, 2.4), WHITE)
a.dec(circ(20.5, 44.5, 1.2), INK)
a.dec(circ(28.5, 44.5, 1.2), INK)
a.dec(line(flat(arc(24, 51, 3.5, 2, 20, 160)), 1.5), WHITE)

# ---------- level 3: browns, olive, pink, grey and dark green, with black ----------
a = pic("teddy", "Teddy Bear")
muz = col(a, "#F3D9B5")
a.add(circ(28, 24, 10), 1)
a.add(circ(72, 24, 10), 1)
a.add(ell(50, 76, 24, 20), 1)
a.add(ell(26, 74, 8, 12, 30), 1)
a.add(ell(74, 74, 8, 12, -30), 1)
a.add(ell(36, 94, 10, 6), 1)
a.add(ell(64, 94, 10, 6), 1)
a.add(circ(50, 42, 24), 1)
a.add(circ(28, 24, 5), muz)
a.add(circ(72, 24, 5), muz)
a.add(ell(50, 51, 10, 7.5), muz)
a.add(ell(50, 78, 12, 10), muz)
a.dec(ell(50, 48, 3.6, 2.6), INK)
a.dec(line(flat(arc(50, 52, 3.5, 2, 20, 160)), 1.6), INK)
eye(a, 41, 38, 3)
eye(a, 59, 38, 3)

a = pic("olives", "Olives")
br, lf = col(a, "#8A6240"), col(a, "#8DB36B")
a.add(line([10, 30, 40, 28, 70, 20, 92, 10], 4), br)
for x, y, d in ((24, 18, -30), (50, 16, -20), (80, 6, -40), (34, 40, 30), (64, 32, 25)):
    a.add(ell(x, y, 11, 4.5, d), lf)
a.add(line([40, 28, 40, 44], 2.5), br)
a.add(line([70, 20, 72, 40], 2.5), br)
a.add(line([22, 29, 22, 52], 2.5), br)
a.add(ell(40, 60, 12, 16), 1)
a.add(ell(72, 56, 12, 16), 1)
a.add(ell(22, 70, 11, 15), 1)
face(a, 40, 60, gap=8, r=2.2, smile_w=5, cheeks=False)
face(a, 72, 56, gap=8, r=2.2, smile_w=5, cheeks=False)
face(a, 22, 70, gap=8, r=2.2, smile_w=5, cheeks=False)

a = pic("flamingo", "Flamingo")
beak, tip = col(a, "#FFF1D6"), col(a, INK)
a.add(line([46, 70, 46, 96], 3), 1)
a.add(line([56, 70, 56, 84, 64, 84], 3), 1)
a.add(line(flat(smooth([(40, 52), (30, 40), (32, 24), (42, 16)], False)), 7), 1)
a.add(ell(52, 58, 22, 14, -10), 1)
a.add(blob([(60, 52), (80, 48), (90, 56), (76, 62)]), 1)
a.add(circ(44, 16, 8), 1)
a.add(polyp([(50, 14), (62, 18), (60, 24), (50, 20)]), beak)
a.add(polyp([(60, 18), (64, 22), (60, 24)]), tip)
eye(a, 44, 14, 2.4)
a.dec(ell(40, 20, 2.6, 1.6), CHEEK)

a = pic("elephant", "Elephant")
inner = col(a, "#F7C6D4")
a.add(ell(66, 64, 28, 22), 1)
a.add(rect(46, 72, 10, 22), 1)
a.add(rect(74, 72, 10, 22), 1)
a.add(circ(36, 46, 22), 1)
a.add(line(flat(smooth([(22, 54), (16, 70), (18, 84), (26, 86)], False)), 9), 1)
a.add(ell(54, 44, 14, 18), 1)
a.add(ell(54, 44, 8, 12), inner)
eye(a, 30, 42, 3)
a.dec(line(flat(arc(36, 54, 4, 2, 20, 160)), 1.6), INK)
a.dec(ell(40, 50, 3.6, 2.4), CHEEK + "AA")

a = pic("pine", "Pine Tree")
trunk, star_ = col(a, BROWN), col(a, YELLOW)
a.add(rect(44, 78, 12, 18), trunk)
a.add(polyp([(16, 80), (84, 80), (64, 58), (74, 58), (58, 38), (66, 38), (50, 16), (34, 38), (42, 38), (26, 58), (36, 58)]), 1)
a.add(star(50, 12, 9, 4), star_)
face(a, 50, 60, gap=12, r=3)
