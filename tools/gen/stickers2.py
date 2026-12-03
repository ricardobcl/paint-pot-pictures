"""Stickers, set B: people, places, treats and things."""
import math
from shapes import *
from royal import mermaid

FACE = "#2A3350"
WHITE = "#FFFFFF"
BLUSH = "#FF9AAE"

stickers = []


def pals(a, *hexes):
    """Add the colors and return each one's paint number."""
    k = a.pal(*hexes)
    return tuple(range(k, k + len(hexes)))


def eyes(a, xs, y, r):
    """Round dark eyes with a shine, centred on (x, y) for each x."""
    for x in xs:
        a.dec(ell(x, y, r * 0.82, r), FACE)
        a.dec(circ(x - r * 0.3, y - r * 0.42, r * 0.34), WHITE)


def grin(a, x, y, w, lw=1.8):
    a.dec(line(flat(arc(x, y, w, w * 0.7, 20, 160, 10)), lw), FACE)


def cheeks(a, xs, y, r, col=BLUSH):
    for x in xs:
        a.dec(ell(x, y, r, r * 0.65), col)


# ---------- Princess ----------
a = Art("princess", "Princess")
hair, skin, dress, dress2, ribbon, gold, gem = pals(a, "#2B1B14", "#A8714B", "#B07CE8", "#D6BDF7", "#FF7AB6", "#FFD447", "#EF3E5C")
a.add(blob([(30, 30), (32, 14), (50, 7), (68, 14), (70, 30), (73, 48), (67, 60), (33, 60), (27, 48)], 4), hair)
a.add(blob([(38, 58), (62, 58), (72, 72), (86, 93), (50, 98), (14, 93), (28, 72)], 4), dress)
for x, y in [(32, 86), (50, 89), (68, 86), (42, 74), (58, 74)]:
    a.add(heart(x, y, 7), ribbon)
for sx in (-1, 1):
    a.add(line([50 + sx * 13, 50, 50 + sx * 18, 60, 50 + sx * 10, 66], 5), skin)
a.add(rect(46, 42, 8, 8), skin)
a.add(blob([(38, 47), (62, 47), (60, 61), (40, 61)], 2), dress2)
for sx in (-1, 1):
    a.add(circ(50 + sx * 13.5, 49, 6.5), dress2)
a.add(rect(38.5, 57, 23, 5), ribbon)
for sx in (-1, 1):
    a.add(circ(50 + sx * 9.5, 66, 3.6), skin)
a.add(circ(50, 30, 17), skin)
a.add(blob([(33, 31), (34, 19), (43, 13), (57, 13), (66, 19), (67, 31), (63, 23), (55, 24.5), (49, 20), (42, 24.5), (37, 23)], 4), hair)
a.add(poly(39, 17, 38, 5, 44.5, 10, 50, 2, 55.5, 10, 62, 5, 61, 17), gold)
a.add(circ(50, 12, 2.8), gem)
eyes(a, (43.5, 56.5), 31.5, 3)
grin(a, 50, 37.5, 3.6)
cheeks(a, (39, 61), 37, 2.8, "#F07A8E")
stickers.append(a)

# ---------- Mermaid ----------
a = Art("mermaid", "Mermaid")
k = a.pal("#5A3220", "#F2C9A8", "#F59AA8", "#FF8FB8", "#FFD447", WHITE, "#7E63DA", "#9F86EE", "#4FC3DC")
mermaid(a, 44, 46, 1.42, dict(hair=k, skin=k + 1, blush=k + 2, top=k + 3, crown=k + 4, pearl=k + 5, tail=k + 6, fin=k + 8),
        [(0, 0), (1.5, 6), (6, 11), (13, 13.5), (20, 12.5), (25, 9)], [10.5, 10.5, 9, 6.6, 4.6, 3.2], wave=True)
stickers.append(a)

# ---------- Castle ----------
a = Art("castle", "Castle")
wall, wall2, roof, door, win, flag, gold, pole = pals(a, "#F6E3F0", "#E9CCE0", "#9B6BE8", "#B5835A", "#7EC8F2", "#FF6FA5", "#FFD447", "#6B6F80")
for x in (8, 74):
    a.add(line([x + 9, 6, x + 9, 15], 1.6), pole)
a.add(line([50, 2, 50, 12], 1.6), pole)
for x, y in [(17, 6), (83, 6)]:
    a.add(poly(x, y, x + 9, y + 2.8, x, y + 5.6), flag)
a.add(poly(50, 2, 59, 4.8, 50, 7.6), flag)
# back wall with battlements
a.add(rect(22, 40, 56, 52), wall2)
for x in range(22, 78, 9):
    a.add(rect(x, 34, 5.5, 7), wall2)
# middle tower
a.add(rect(38, 26, 24, 30), wall)
a.add(poly(35, 28, 50, 8, 65, 28), roof)
# side towers
for x in (8, 74):
    a.add(rect(x + 1, 30, 16, 62), wall)
for x in (8, 74):
    a.add(poly(x - 2, 32, x + 9, 13, x + 20, 32), roof)
# door and windows
a.add(blob([(42, 92), (42, 76), (45, 70), (50, 68), (55, 70), (58, 76), (58, 92)], 4), door)
for x, y in [(13, 44), (79, 44), (13, 62), (79, 62), (46, 36)]:
    a.add(blob([(x, y + 9), (x, y + 3), (x + 4, y), (x + 8, y + 3), (x + 8, y + 9)], 3), win)
a.add(heart(50, 79, 6), gold)
a.dec(circ(55, 83, 1.1), FACE)
stickers.append(a)

# ---------- Crown ----------
a = Art("crown", "Crown")
gold, gold2, ruby, sapph, emer, pearl = pals(a, "#FFC83D", "#F2A81D", "#EF3E5C", "#4BA6E6", "#3DBA7A", WHITE)
pts = [(10, 76), (8, 30), (28, 52), (50, 18), (72, 52), (92, 30), (90, 76)]
a.add(polyp(pts), gold)
a.add(blob([(8, 70), (50, 66), (92, 70), (93, 82), (50, 78), (7, 82)], 3), gold2)
for x, y in [(8, 26), (50, 13), (92, 26)]:
    a.add(circ(x, y, 5), pearl)
a.add(heart(50, 47, 15), ruby)
for x, c in [(26, sapph), (74, emer)]:
    a.add(ell(x, 60, 5, 6), c)
for x, c in [(22, ruby), (36, emer), (50, sapph), (64, ruby), (78, emer)]:
    a.add(circ(x, 74, 3.2), c)
a.dec(ell(45, 42, 3, 2, -30), "#FFC2CF")
stickers.append(a)

# ---------- Magic Wand ----------
a = Art("wand", "Magic Wand")
stick, ribbon, star_c, spark = pals(a, "#B07CE8", "#FF7AB6", "#FFD447", "#7FD3F5")
a.add(line([22, 92, 54, 44], 7), stick)
a.add(poly(31, 74, 20, 70, 24, 80), ribbon)
a.add(poly(31, 74, 34, 86, 40, 80), ribbon)
a.add(circ(31, 74, 3.6), ribbon)
a.add(rstar(60, 34, 30, 14, 8), star_c)
for x, y, s in [(14, 22, 7), (88, 66, 6), (90, 14, 5)]:
    a.add(sparkle(x, y, s, s * 0.35), spark)
eyes(a, (53, 66), 33, 3.2)
grin(a, 60, 39, 4.5)
cheeks(a, (49, 71), 40, 2.8)
stickers.append(a)

# ---------- House ----------
a = Art("house", "House")
wall, roof, door, win, chim, step, flower = pals(a, "#FFE0A8", "#EF5A5A", "#4BA6E6", "#BFE6FF", "#B5835A", "#C9CED8", "#FF7AB6")
a.add(rect(64, 12, 11, 26), chim)
a.add(rect(14, 46, 72, 46), wall)
a.add(blob([(4, 50), (50, 10), (96, 50), (92, 55), (50, 20), (8, 55)], 2), roof)
a.add(poly(10, 50, 50, 16, 90, 50), roof)
a.add(blob([(41, 92), (41, 66), (44, 62), (50, 60.5), (56, 62), (59, 66), (59, 92)], 3), door)
for x in (20, 66):
    a.add(rect(x, 60, 15, 14), win)
a.add(circ(50, 38, 6), win)
for x in (24, 32, 70, 78):
    a.add(circ(x, 79, 3.2), flower)
a.dec(circ(55, 78, 1.4), "#FFD447")
for x in (20, 66):
    a.dec(line([x + 7.5, 60, x + 7.5, 74], 1.5), WHITE)
    a.dec(line([x, 67, x + 15, 67], 1.5), WHITE)
stickers.append(a)

# ---------- Car ----------
a = Art("car", "Car")
body, glass, tyre, hub, light = pals(a, "#EF3E5C", "#BFE6FF", "#3A3F52", "#C9CED8", "#FFD447")
a.add(blob([(8, 70), (8, 54), (16, 48), (26, 46), (34, 30), (46, 24), (66, 24), (76, 32), (84, 46), (93, 50), (95, 62), (93, 72)], 4), body)
a.add(blob([(38, 46), (42, 32), (50, 29), (55, 29), (55, 46)], 2), glass)
a.add(blob([(60, 46), (60, 29), (66, 29), (72, 33), (77, 46)], 2), glass)
a.add(ell(93, 62, 2.4, 3.2), light)
for x in (28, 74):
    a.add(circ(x, 72, 12), tyre)
for x in (28, 74):
    a.add(circ(x, 72, 5.4), hub)
a.dec(line([56, 48, 56, 66], 1.6), "#B0233F")
a.dec(line([45, 54, 51, 54], 1.8), "#B0233F")
# a happy face on the bonnet
eyes(a, (79, 86.5), 54, 2.6)
grin(a, 83, 59.5, 3.6, 1.6)
stickers.append(a)

# ---------- Train ----------
a = Art("train", "Train")
red, blue, yel, dark, glass, smoke = pals(a, "#EF3E5C", "#4BA6E6", "#FFD447", "#3A3F52", "#BFE6FF", "#E9EEF5")
for x, y, r in [(31, 14, 6), (22, 8, 7.5), (11, 6, 6)]:
    a.add(circ(x, y, r), smoke)
a.add(rect(30, 20, 11, 18), dark)
a.add(rect(27, 17, 17, 5), red)
a.add(blob([(14, 74), (14, 44), (20, 38), (52, 38), (52, 74)], 2), blue)
a.add(rect(50, 22, 38, 52), red)
a.add(rect(46, 18, 46, 7), dark)
a.add(rect(57, 31, 24, 18), glass)
a.add(poly(4, 74, 14, 60, 14, 76), yel)
a.add(rect(10, 72, 84, 7), dark)
for x, r in [(24, 9), (46, 9), (74, 12)]:
    a.add(circ(x, 80 - (r - 9), r), dark)
for x, r in [(24, 9), (46, 9), (74, 12)]:
    a.add(circ(x, 80 - (r - 9), r * 0.42), yel)
a.add(circ(14, 52, 7.5), yel)
eyes(a, (11.5, 16.5), 51, 1.9)
grin(a, 14, 54.5, 2.6, 1.4)
a.dec(line([34, 44, 34, 70], 1.6), "#2F7FBF")
stickers.append(a)

# ---------- Rocket ----------
a = Art("rocket", "Rocket")
body, tip, fin, win, frame, flame, flame2 = pals(a, "#F2F5FA", "#EF3E5C", "#EF3E5C", "#7FD3F5", "#9AA6BD", "#FF8A33", "#FFD447")
a.add(blob([(36, 80), (50, 99), (64, 80)], 3), flame)
a.add(blob([(42, 80), (50, 92), (58, 80)], 3), flame2)
a.add(poly(34, 54, 18, 80, 36, 76), fin)
a.add(poly(66, 54, 82, 80, 64, 76), fin)
body_pts = [(50, 4), (62, 18), (67, 40), (66, 64), (62, 80), (38, 80), (34, 64), (33, 40), (38, 18)]
a.add(blob(body_pts, 5), body)
a.add(blob([(50, 4), (62, 18), (64, 24), (36, 24), (38, 18)], 4), tip)
a.add(rect(46, 62, 8, 18), fin)
a.add(circ(50, 42, 10), frame)
a.add(circ(50, 42, 7.2), win)
a.dec(ell(46.5, 39, 2.4, 1.5, -35), WHITE)
stickers.append(a)

# ---------- Planet ----------
a = Art("planet", "Planet")
ring, ball, band, moon, twinkle = pals(a, "#7FD3F5", "#FFA94D", "#FF8A5C", "#E9EEF5", "#FFD447")
back_ring = poly(*flat(arc(50, 54, 46, 13, 180, 360, 24) + arc(50, 54, 36, 7, 360, 180, 24)))
a.add(back_ring, ring)
a.add(circ(50, 50, 30), ball)
for y in (36, 62):
    a.add(ell(50, y, 32, 4.2, 0), band, inside=circ(50, 50, 30))
a.add(poly(*flat(arc(50, 54, 46, 13, 0, 180, 24) + arc(50, 54, 36, 7, 180, 0, 24))), ring)
a.add(circ(86, 16, 8), moon)
for x, y, r in [(84, 13, 1.8), (89, 19, 1.4)]:
    a.dec(circ(x, y, r), "#C9CED8")
eyes(a, (40, 60), 46, 3.4)
grin(a, 50, 51, 5)
cheeks(a, (34, 66), 52, 3.2, "#FF6F6F")
for x, y in [(12, 16), (16, 86), (88, 86)]:
    a.add(sparkle(x, y, 5, 1.8), twinkle)
stickers.append(a)

# ---------- Snowman ----------
a = Art("snowman", "Snowman")
stick, snow, scarf, scarf2, hat, band, nose, btn = pals(a, "#8A5A3B", WHITE, "#EF3E5C", "#FFFFFF", "#3A3F52", "#4BA6E6", "#FF8A33", "#3A3F52")
a.add(line([30, 58, 14, 46, 8, 48], 2.6), stick)
a.add(line([14, 46, 12, 40], 2.2), stick)
a.add(line([70, 58, 86, 46, 92, 48], 2.6), stick)
a.add(line([86, 46, 88, 40], 2.2), stick)
a.add(circ(50, 76, 22), snow)
a.add(circ(50, 50, 16), snow)
a.add(circ(50, 26, 13), snow)
a.add(blob([(36, 37), (50, 40), (64, 37), (65, 42), (50, 45), (35, 42)], 3), scarf)
a.add(blob([(56, 40), (64, 42), (66, 58), (59, 59)], 3), scarf)
a.add(rect(37, 13, 26, 4), hat)
a.add(rect(40, 1, 20, 14), hat)
a.add(rect(40, 9, 20, 4), band)
a.add(poly(50, 27, 50, 31, 64, 30), nose)
for y in (48, 56, 72):
    a.add(circ(50, y, 2.4), btn)
eyes(a, (45, 55), 23, 2.2)
a.dec(line(flat(arc(50, 31, 5, 3, 20, 160, 8)), 1.6), FACE)
cheeks(a, (41, 59), 30, 2.4)
a.dec(line([58, 47, 64, 46], 1.5), "#B0233F")
a.dec(line([59, 52, 65, 51], 1.5), "#B0233F")
stickers.append(a)

# ---------- Christmas Tree ----------
a = Art("xmas-tree", "Christmas Tree")
trunk, green, star_c, red, blue, yel, pot = pals(a, "#8A5A3B", "#3E9F4B", "#FFD447", "#EF3E5C", "#4BA6E6", "#FFD447", "#EF3E5C")
a.add(rect(44, 78, 12, 10), trunk)
a.add(poly(36, 86, 64, 86, 60, 98, 40, 98), pot)
a.add(blob([(14, 82), (34, 62), (24, 64), (40, 44), (30, 46), (50, 14), (70, 46), (60, 44), (76, 64), (66, 62), (86, 82)], 1), green)
a.add(line([30, 72, 50, 66, 72, 70], 2.4), yel)
a.add(line([36, 52, 52, 48, 63, 52], 2.4), yel)
for x, y, c in [(28, 78, red), (46, 75, blue), (64, 78, red), (78, 79, blue), (38, 60, red), (58, 59, blue), (50, 38, red), (44, 50, yel), (66, 66, yel)]:
    a.add(circ(x, y, 3.6), c)
a.add(rstar(50, 13, 11, 5), star_c)
stickers.append(a)

# ---------- Present ----------
a = Art("present", "Present")
box, lid, rib, bow = pals(a, "#4BA6E6", "#3B8FD4", "#FFD447", "#FF7AB6")
a.add(rect(14, 46, 72, 48), box)
a.add(rect(10, 36, 80, 14), lid)
a.add(rect(44, 36, 12, 58), rib)
for sx in (-1, 1):
    a.add(blob([(50, 34), (50 + sx * 10, 18), (50 + sx * 24, 14), (50 + sx * 28, 24), (50 + sx * 18, 34)], 4), bow)
for sx in (-1, 1):
    a.add(poly(50, 34, 50 + sx * 6, 46, 50 + sx * 14, 44), bow)
a.add(circ(50, 32, 6), bow)
for x, y in [(24, 60), (72, 62), (28, 82), (70, 84)]:
    a.dec(circ(x, y, 3), "#BFE6FF")
for x, y in [(20, 42), (80, 42)]:
    a.dec(circ(x, y, 2.2), "#BFE6FF")
stickers.append(a)

# ---------- Gingerbread Man ----------
a = Art("gingerbread", "Gingerbread Man")
dough, btn, btn2 = pals(a, "#C9844A", "#EF3E5C", "#3DBA7A")
a.add(blob([(50, 6), (60, 9), (63, 19), (60, 27), (70, 31), (86, 30), (92, 37), (86, 45), (70, 46), (66, 52), (72, 72),
            (82, 86), (78, 95), (66, 94), (56, 78), (50, 74), (44, 78), (34, 94), (22, 95), (18, 86), (28, 72), (34, 52),
            (30, 46), (14, 45), (8, 37), (14, 30), (30, 31), (40, 27), (37, 19), (40, 9)], 2), dough)
for y, c in [(38, btn), (50, btn2), (62, btn)]:
    a.add(circ(50, y, 3.6), c)
eyes(a, (44.5, 55.5), 17, 2.4)
grin(a, 50, 21, 5)
cheeks(a, (40, 60), 22, 2.4)
for pts in [[(12, 33), (14.5, 36), (12, 39), (14.5, 42)], [(88, 33), (85.5, 36), (88, 39), (85.5, 42)],
            [(22, 87), (25, 89), (28, 87), (31, 89)], [(78, 87), (75, 89), (72, 87), (69, 89)]]:
    a.dec(line(flat(pts), 2), WHITE)
stickers.append(a)

# ---------- Cupcake ----------
a = Art("cupcake", "Cupcake")
case, case2, icing, icing2, cherry, stem, spr1, spr2, spr3 = pals(a, "#4BA6E6", "#7FC3F0", "#FF9AC8", "#FFC2DE", "#EF3E5C", "#3E9F4B",
                                                                   "#FFD447", "#7FD3F5", "#9B6BE8")
a.add(poly(18, 56, 82, 56, 72, 96, 28, 96), case)
for i in range(4):
    x0 = 24 + i * 14
    a.add(poly(x0, 56, x0 + 7, 56, x0 + 5.2, 96, x0 - 1.8 + (2 if i == 0 else 0), 96), case2,
          inside=poly(18, 56, 82, 56, 72, 96, 28, 96))
a.add(blob([(12, 58), (14, 46), (24, 40), (22, 30), (34, 26), (38, 16), (50, 12), (62, 16), (66, 26), (78, 30), (76, 40), (86, 46),
            (88, 58), (70, 62), (50, 60), (30, 62)], 3), icing)
a.add(blob([(30, 36), (40, 30), (50, 32), (60, 30), (70, 36), (60, 40), (40, 40)], 3), icing2)
a.add(line([56, 10, 60, 2], 2), stem)
a.add(circ(54, 12, 7), cherry)
for x, y, d, c in [(24, 50, 30, spr1), (36, 46, -30, spr2), (64, 46, 40, spr3), (76, 50, -20, spr1), (50, 50, 80, spr2), (44, 22, -45, spr3)]:
    dx, dy = 2.6 * math.cos(math.radians(d)), 2.6 * math.sin(math.radians(d))
    a.dec(line([x - dx, y - dy, x + dx, y + dy], 2.4), a.colors[c - 1])
eyes(a, (42, 58), 72, 3)
grin(a, 50, 79, 4.5)
cheeks(a, (35.5, 64.5), 79, 2.8)
a.dec(ell(50, 8, 2, 1.3, -30), "#FFC2CF")
stickers.append(a)

# ---------- Ice Cream ----------
a = Art("ice-cream", "Ice Cream")
cone, scoop1, scoop2, cherry, choc = pals(a, "#E8B062", "#FF9AC8", "#8FE0B8", "#EF3E5C", "#8A5A3B")
cone_shape = poly(28, 54, 72, 54, 50, 98)
a.add(cone_shape, cone)
a.add(blob([(24, 58), (24, 48), (34, 42), (50, 44), (66, 42), (76, 48), (76, 58), (66, 62), (58, 58), (50, 63), (42, 58), (34, 62)], 3), scoop2)
a.add(circ(50, 32, 20), scoop1)
a.add(blob([(31, 30), (36, 22), (50, 18), (64, 22), (69, 30), (62, 28), (58, 34), (52, 28), (46, 34), (40, 28)], 3), choc)
a.add(line([52, 10, 56, 2], 2), choc)
a.add(circ(50, 12, 6), cherry)
for k in range(-3, 4):
    a.dec(dict(line([28 + k * 8, 50, 50 + k * 8, 100], 1.6), **{"in": cone_shape}), "#B07A3A")
    a.dec(dict(line([72 + k * 8, 50, 50 + k * 8, 100], 1.6), **{"in": cone_shape}), "#B07A3A")
eyes(a, (43, 57), 36, 2.6)
grin(a, 50, 41, 4)
cheeks(a, (37, 63), 42, 2.6, "#FF6F9F")
stickers.append(a)

# ---------- Donut ----------
a = Art("donut", "Donut")
dough, icing, hole, spr1, spr2, spr3, spr4 = pals(a, "#E2A35C", "#FF7AB6", WHITE, "#FFD447", "#7FD3F5", "#FFFFFF", "#9B6BE8")
a.add(ell(50, 54, 44, 38), dough)
pts = []
for k in range(36):
    t = math.radians(k * 10)
    r = 1 + (0.13 if k % 6 == 3 else 0) * (1 if math.sin(t) > -0.2 else 0)
    pts.append((50 + 38 * math.cos(t) * r, 50 + 31 * math.sin(t) * r))
a.add(blob(pts, 3), icing)
a.add(ell(50, 50, 12, 9), hole)
for i, (x, y) in enumerate([(26, 36), (38, 28), (60, 26), (74, 34), (80, 50), (22, 54), (34, 68), (66, 70), (78, 62), (50, 76)]):
    d = (i * 47) % 180
    dx, dy = 2.8 * math.cos(math.radians(d)), 2.8 * math.sin(math.radians(d))
    a.dec(line([x - dx, y - dy, x + dx, y + dy], 2.6), a.colors[[spr1, spr2, spr3, spr4][i % 4] - 1])
stickers.append(a)

# ---------- Dinosaur ----------
a = Art("dinosaur", "Dinosaur")
body, belly, plate, cheek = pals(a, "#6CC24A", "#D7F2A8", "#FF8A33", "#FF9AAE")
for x, y, r in [(30, 40, 9), (44, 30, 10), (60, 28, 10), (74, 34, 9)]:
    a.add(poly(*flat(turn([(x - r * 0.7, y + 4), (x, y - r), (x + r * 0.7, y + 4)], x, y, (x - 52) * 0.6))), plate)
a.add(blob([(6, 80), (18, 66), (26, 52), (34, 40), (50, 32), (66, 34), (78, 44), (82, 54), (80, 66), (84, 86), (72, 92), (66, 80),
            (52, 82), (46, 92), (34, 92), (32, 80), (20, 82)], 4), body)
a.add(blob([(62, 38), (66, 22), (78, 14), (92, 18), (96, 30), (90, 40), (76, 44)], 4), body)
a.add(blob([(44, 56), (58, 48), (72, 54), (70, 74), (56, 80), (44, 72)], 4), belly)
eyes(a, (82,), 25, 3.2)
a.dec(line(flat(arc(86, 32, 6, 4, 20, 150, 8)), 1.8), FACE)
a.dec(circ(93, 25, 1.1), FACE)
cheeks(a, (78,), 33, 2.6, "#FF8FA0")
for x, y in [(36, 62), (30, 72), (64, 44)]:
    a.dec(circ(x, y, 2.6), "#4E9E35")
stickers.append(a)

# ---------- Ball ----------
a = Art("ball", "Ball")
red, yel, blue, wht = pals(a, "#EF3E5C", "#FFD447", "#4BA6E6", WHITE)
ball = circ(50, 50, 44)
a.add(ball, wht)
for i, c in enumerate([red, yel, blue]):
    a0 = -90 + i * 120
    a.add(polyp([(50, 50)] + [at(50, 50, 60, a0 + 60 * t / 6) for t in range(7)]), c, inside=ball)
a.add(circ(50, 50, 8), wht)
a.dec(ell(34, 28, 8, 4.5, -35), WHITE)
stickers.append(a)

# ---------- Kite ----------
a = Art("kite", "Kite")
red, yel, blue, grn, string = pals(a, "#EF3E5C", "#FFD447", "#4BA6E6", "#3DBA7A", "#6B6F80")
top, right, bottom, left, mid = (54, 4), (88, 34), (56, 66), (22, 32), (55, 33)
a.add(line(flat(smooth([(56, 66), (48, 78), (56, 86), (44, 96)], False, 6)), 1.6), string)
for x, y, c in [(50, 77, red), (54, 87, blue)]:
    a.add(poly(x - 6, y - 4, x + 6, y + 4, x + 6, y - 4, x - 6, y + 4), c)
a.add(polyp([top, right, mid]), red)
a.add(polyp([right, bottom, mid]), blue)
a.add(polyp([bottom, left, mid]), yel)
a.add(polyp([left, top, mid]), grn)
eyes(a, (48, 62), 30, 2.8)
grin(a, 55, 38, 4.4)
stickers.append(a)
