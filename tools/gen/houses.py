"""Houses shelf: a birdhouse, a mushroom house, a treehouse, a cottage garden, a village street and a rainbow town."""
import math, random
from shapes import *
from royal import INK

pics = []

# ---------- Birdhouse ----------
p = Pic("birdhouse", "Birdhouse", 1, 20, 240)
sky = p.pal("#CDEFFF")
wood = p.pal("#EDB57E")
red = p.pal("#FF6B6B")
hole = p.pal("#6B4A3A")
blue = p.pal("#6EC1FF")
yel = p.pal("#FFD84D")
grass = p.pal("#8FD86B")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(13, 13, 8), yel)
p.add(blob([(-4, 86), (30, 82), (60, 85), (104, 81), (104, 104), (-4, 104)]), grass)
# the post
p.add(rect(44.5, 76, 11, 26), wood)
for x, y in [(14, 90), (86, 89)]:
    for k in range(5):
        a = -90 + k * 72
        p.add(circ(*at(x, y, 4.2, a), 3.2), red)
    p.add(circ(x, y, 2.8), yel)
# the box, then the roof over it
p.add(polyp([(26, 40), (74, 40), (74, 78), (26, 78)]), wood)
p.add(polyp([(16, 44), (50, 13), (84, 44), (78, 48), (50, 22.5), (22, 48)]), red)
p.add(polyp([(26, 45.5), (50, 23.6), (74, 45.5), (74, 46.5), (26, 46.5)]), wood)
p.add(rect(24, 76, 52, 5), red)
p.add(circ(50, 54, 8.5), hole)
p.add(rect(48, 66.5, 37, 3.4), red)
p.add(circ(85, 68.2, 2.6), red)
# the bird on the perch, coming home
p.add(polyp([(83, 60), (91, 56), (89, 64)]), blue)
p.add(ell(77, 61, 8, 6.2, 10), blue)
p.add(circ(71, 52.5, 5.4), blue)
p.add(ell(75.5, 63, 4.6, 3, 10), yel)
p.add(polyp([(66.5, 50), (59.5, 53.4), (66.5, 57)]), yel)
p.dec(circ(69.6, 51.6, 1.1), INK)
p.dec(circ(69.2, 51.1, 0.4), "#FFFFFF")
p.dec(line(flat(arc(79, 59, 4.5, 3, 200, 340, 6)), 0.5), "#2E7FBF")
for x in (75, 80):
    p.dec(line([x, 66.6, x + 0.6, 69.4], 0.5), "#C9603B")
# planks on the box and the post, and a few notes in the sky
for x, y0, y1 in [(32, 46.5, 76), (39, 46.5, 76), (59, 46.5, 66.3), (59, 70.1, 76)]:
    p.dec(line([x, y0, x, y1], 0.4), "#B97E4E")
p.dec(line([50, 81, 50, 100], 0.4), "#B97E4E")
for x, y in [(84, 18), (90, 28)]:
    p.dec(ell(x, y, 1.4, 1.1, -20), INK)
    p.dec(line([x + 1.2, y, x + 1.2, y - 4.5], 0.45), INK)
    p.dec(line([x + 1.2, y - 4.5, x + 3.2, y - 3.6], 0.45), INK)
pics.append(p)

# ---------- Mushroom House ----------
p = Pic("mushroom-house", "Mushroom House", 2, 18, 240)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
red = p.pal("#FF5C5C")
cream = p.pal("#FFF1D6")
brown = p.pal("#B8794C")
yel = p.pal("#FFD84D")
grass = p.pal("#8FD86B")
path = p.pal("#F2D3A2")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 13, 7), yel)
for x, y, r in [(10, 14, 5), (17, 10, 6.5), (24, 14, 5), (60, 9, 4), (66, 6.5, 5), (72, 9, 4)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 78), (30, 74), (60, 76), (104, 72), (104, 104), (-4, 104)]), grass)
p.add(polyp([(43, 82), (57, 82), (70, 104), (30, 104)]), path)
for x, y, rx in [(46, 88, 4.6), (55, 94, 5.2), (43, 100, 5.6)]:
    p.add(ell(x, y, rx, 2.6), cream)
# the stem house
p.add(blob([(31, 46), (69, 46), (71, 66), (73, 82), (27, 82), (29, 66)], 4), cream)
p.add(polyp([(41, 82), (41, 69), (43, 64.5), (50, 61.5), (57, 64.5), (59, 69), (59, 82)]), brown)
p.add(circ(55.5, 73, 1.3), yel)
for x in (36, 64):
    p.add(circ(x, 61, 4.6), yel)
# the cap
p.add(blob([(12, 49), (16, 33), (28, 19), (50, 13), (72, 19), (84, 33), (88, 49), (70, 52), (50, 53), (30, 52)], 5), red)
for x, y, r in [(50, 24, 5.5), (31, 31, 4.5), (69, 31, 4.5), (22, 43, 3.5), (78, 43, 3.5), (40, 43, 3.6), (60, 43, 3.6), (37, 19, 2.6), (63, 19, 2.6)]:
    p.add(circ(x, y, r), white)
# a small mushroom and flowers in the grass
p.add(rect(84, 80, 5, 8), cream)
p.add(blob([(78, 82), (80, 76), (86.5, 73.5), (93, 76), (95, 82)], 4), red)
p.add(circ(86.5, 77, 1.6), white)
for x, y in [(14, 90), (76, 93)]:
    for k in range(5):
        p.add(circ(*at(x, y, 4.4, -90 + k * 72), 3.4), white)
    p.add(circ(x, y, 3), yel)
for x in (36, 64):
    p.dec({"ring": [x, 61, 4.6, 0.9]}, "#8A5530")
    p.dec(line([x - 4.4, 61, x + 4.4, 61], 0.5), "#8A5530")
    p.dec(line([x, 56.6, x, 65.4], 0.5), "#8A5530")
for x in (45, 50, 55):
    p.dec(dict(line([x, 60, x, 82], 0.4), **{"in": polyp([(41, 82), (41, 69), (43, 64.5), (50, 61.5), (57, 64.5), (59, 69), (59, 82)])}), "#8A5530")
p.dec(line(flat(arc(50, 49.5, 16, 2, 20, 160, 10)), 0.4), "#E0C9A0")
pics.append(p)

# ---------- Treehouse ----------
p = Pic("treehouse", "Treehouse", 3, 10, 480)
sky = p.pal("#CFEFFF")
white = p.pal("#FFFFFF")
leaf = p.pal("#6CC46A", "#4FAA55")
trunk = p.pal("#9A6B4A")
wood = p.pal("#EDB57E")
red = p.pal("#FF6B6B")
yel = p.pal("#FFD84D")
grass = p.pal("#A8E07E")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r in [(6, 62, 4), (12, 59, 5), (18, 62, 4), (82, 66, 4), (88, 63, 5), (94, 66, 4)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 88), (30, 85), (60, 87), (104, 84), (104, 104), (-4, 104)]), grass)
# trunk, roots and branches
p.add(polyp([(30, 92), (37, 86), (40, 70), (40, 46), (52, 46), (52, 70), (55, 86), (62, 92)]), trunk)
for c, w in [([(42, 60), (28, 50), (12, 42)], [6, 4]), ([(50, 60), (68, 52), (92, 44)], [6, 4])]:
    p.add(tube(c, w)[0], trunk)
# the leaves: a darker rim behind, lighter clumps in front
crown = [(50, 16, 17), (27, 22, 14), (73, 22, 14), (12, 36, 10), (88, 36, 10), (36, 6, 10), (64, 6, 10),
         (20, 8, 8), (80, 8, 8), (34, 36, 10), (66, 36, 10), (50, 34, 9)]
for x, y, r in crown:
    p.add(circ(x, y, r), leaf + 1)
for x, y, r in crown:
    p.add(circ(x + 0.8, y - 1.2, r - 2.6), leaf)
# the house on its platform
p.add(rect(22, 52, 50, 4.5), trunk)
p.add(rect(29, 33, 34, 19.5), wood)
p.add(polyp([(25, 34.5), (46, 17), (67, 34.5)]), red)
p.add(rect(34, 38, 10, 8.5), yel)
p.add(polyp([(50, 52.5), (50, 41), (54, 38), (58, 41), (58, 52.5)]), red)
p.add(polyp([(46.4, 7), (56, 9.6), (46.4, 12.6)]), yel)
# the ladder
for x in (57, 64):
    p.add(rect(x - 1, 56.5, 2.2, 32), wood)
for y in (61, 66, 71, 76, 81):
    p.add(rect(57, y, 7, 2), wood)
# the swing
p.add(rect(73, 76, 15, 3), red)
for x, y in [(12, 92), (24, 96), (86, 94), (74, 97)]:
    for k in range(5):
        p.add(circ(*at(x, y, 2.6, -90 + k * 72), 2.2), red if x < 50 else white)
    p.add(circ(x, y, 1.6), yel)
p.dec(line([46, 17, 46, 6.4], 0.6), "#6B4A3A")
for x0, x1 in [(76, 74.5), (85, 86.5)]:
    p.dec(line([x0, 48.5 + (x0 - 76) * -0.3, x1, 76], 0.6), "#8A5A35")
p.dec(line([39, 42.2, 39, 46.5], 0.5), "#E39A3B")
p.dec(line([34, 42.2, 44, 42.2], 0.5), "#E39A3B")
p.dec(circ(56.3, 46.5, 0.6), "#FFD84D")
for x0, y, x1 in [(29, 35.6, 63), (29, 42.5, 34), (44, 42.5, 50), (58, 42.5, 63), (29, 49.4, 50), (58, 49.4, 63)]:
    p.dec(line([x0, y, x1, y], 0.35), "#C68B57")
pics.append(p)

# ---------- Cottage Garden ----------
p = Pic("cottage", "Cottage Garden", 4, 9, 480)
sky = p.pal("#BFE6FF", "#DDF2FF")
white = p.pal("#FFFFFF")
sun = p.pal("#FFD84D")
thatch = p.pal("#EFC25E", "#D9A23E")
wall = p.pal("#FFF3DC")
beam = p.pal("#8A5A3B")
door = p.pal("#5DA9E9")
glass = p.pal("#A9DDF7")
brick = p.pal("#D9735A")
grass = p.pal("#A8E07E", "#86CF62")
leaf = p.pal("#4FAE57")
path = p.pal("#F3DDB3")
red = p.pal("#FF4F7B")
pink = p.pal("#FF9EC4")
purple = p.pal("#B77BF0")
p.add(rect(0, 0, 100, 66), band=bline(sky, 2, 0, 0, 0, 62, 0.04))
p.add(circ(14, 14, 7), sun)
for k in range(8):
    x0, y0 = at(14, 14, 9.4, k * 45)
    x1, y1 = at(14, 14, 12.6, k * 45)
    p.add(line([x0, y0, x1, y1], 2.4), sun)
for x, y, r in [(32, 10, 4), (38, 7, 5.5), (44, 10, 4), (86, 30, 3.5), (91, 27.5, 4.5), (96, 30, 3.5)]:
    p.add(circ(x, y, r), white)
p.add(blob([(-4, 64), (30, 61), (60, 63), (104, 60), (104, 104), (-4, 104)]), band=bline(grass, 2, 0, 62, 0, 100, 0.05))
# chimney and smoke
p.add(rect(65, 14, 8, 16), brick)
p.add(rect(64, 12, 10, 3), beam)
for x, y, r in [(70, 7, 2.6), (74, 3.5, 3.2), (79.5, 1, 3.6)]:
    p.add(circ(x, y, r), white)
# the walls and the thatch
p.add(rect(22, 40, 56, 34), wall)
p.add(blob([(14, 47), (17, 36), (26, 25), (40, 19), (50, 18), (60, 19), (74, 25), (83, 36), (86, 47), (70, 45), (50, 44.5), (30, 45)], 5),
      band=bline(thatch, 2, 0, 18, 0, 47))
p.add(blob([(40, 35), (43, 27), (50, 24.5), (57, 27), (60, 35)], 4), thatch)
p.add(ell(50, 34, 5, 4.5), glass, inside=rect(0, 0, 100, 37))
p.add(rect(45, 34, 10, 3), glass)
for k in range(9):
    x = 20 + k * 7.5
    p.dec(curve([(x, 44.5 - abs(x - 50) * 0.08), (x - 1, 39), (x + 0.5, 33)], 0.4), "#B9812C")
for x, y in [(30, 30), (36, 25), (64, 25), (70, 30), (24, 38), (76, 38)]:
    p.dec(curve([(x - 2, y + 1), (x, y - 0.4), (x + 2, y + 1)], 0.4), "#B9812C")
# door, windows and flower boxes
p.add(polyp([(44.5, 74), (44.5, 58), (46, 54.5), (50, 53), (54, 54.5), (55.5, 58), (55.5, 74)]), door)
for x in (26, 62):
    p.add(rect(x, 51, 12, 11), glass)
    p.add(rect(x - 1.5, 62, 15, 3.4), beam)
    for k in range(4):
        p.add(circ(x + 1.2 + k * 3.2, 61, 2), [red, pink, purple, red][k])
# roses around the door
for sx in (-1, 1):
    p.add(blob([(50 + sx * 5, 74), (50 + sx * 5, 56), (50 + sx * 9, 52), (50 + sx * 11.5, 60), (50 + sx * 10, 74)], 4), leaf)
for x, y, c in [(42, 70, red), (43, 63, pink), (44.5, 56, red), (58, 70, pink), (57, 63, red), (55.5, 56, pink), (50, 50.5, red)]:
    p.add(circ(x, y, 2.5), c)
# hollyhocks against the walls
for x, cs in [(18, [pink, purple, white, pink, purple, pink]), (84, [purple, white, pink, purple, pink, white])]:
    p.add(bar(x, 80, x, 44, 1.6), leaf)
    for sx in (-1, 1):
        p.add(ell(x + sx * 3.5, 74, 3.6, 2, 25 * sx), leaf)
    for k, c in enumerate(cs):
        p.add(circ(x + (0.6 if k % 2 else -0.6), 71 - k * 5, 3.2 - k * 0.22), c)
# the path and the fence
p.add(polyp([(44.5, 74), (55.5, 74), (60, 84), (66, 104), (34, 104), (40, 84)]), path)
for k, (x, y, rx) in enumerate([(50, 78, 4), (48, 85, 5), (52, 92.5, 6), (49, 100, 6.5)]):
    p.dec(ell(x, y, rx, 2.2), "#E3C38E")
for k in range(14):
    x = 1 + k * 7.2
    if 34 < x < 62: continue
    p.add(polyp([(x, 92), (x, 81), (x + 2.2, 78.4), (x + 4.4, 81), (x + 4.4, 92)]), white)
for y in (83, 88.4):
    p.add(rect(0, y, 37.5, 1.8), white)
    p.add(rect(63.5, y, 36.5, 1.8), white)
# roses along the fence and flowers in the grass
for x, y in [(9, 94), (26, 96), (75, 95), (92, 94)]:
    p.add(ell(x, y, 7.5, 5), leaf)
    for dx, dy, c in [(-3.5, -1, red), (2.5, -2, pink), (0, 2, red)]:
        p.add(circ(x + dx, y + dy, 2.3), c)
for x, y, c in [(30, 70, red), (70, 70, purple), (12, 68, pink), (90, 70, red)]:
    for k in range(5):
        p.add(circ(*at(x, y, 2.2, -90 + k * 72), 1.8), c)
    p.add(circ(x, y, 1.3), sun)
for x, y in [(36, 36), (64, 46), (6, 50)]:
    for sx in (-1, 1):
        p.add(ell(x + sx * 1.8, y, 1.8, 1.4, sx * 25), [pink, sun, purple][(x // 30) % 3])
    p.dec(line([x, y - 1.3, x, y + 1.3], 0.5), INK)
for x in (26, 62):
    p.dec(line([x + 6, 51, x + 6, 62], 0.5), "#8A5A3B")
    p.dec(line([x, 56.5, x + 12, 56.5], 0.5), "#8A5A3B")
p.dec(line([45, 35.2, 55, 35.2], 0.4), "#8A5A3B")
p.dec(circ(53.2, 65, 0.7), "#FFD84D")
pics.append(p)

# ---------- Village Street ----------
p = Pic("village-street", "Village Street", 5, 8, 600)
sky = p.pal("#A9D8FF", "#C4E5FF", "#E0F2FF")
white = p.pal("#FFFFFF")
fronts = [p.pal(a, b) for a, b in [("#FFB3C6", "#F28AA8"), ("#FFE08A", "#F2C14E"), ("#A8E6CF", "#7CCFAE"), ("#A9CBFF", "#7FA8F0"),
                                   ("#D2B8F5", "#B394E8")]]
tile = p.pal("#E8705A", "#C9573F")
glass = p.pal("#CDEBFF", "#8EC3EC")
wood = p.pal("#B07A50", "#8A5A3B")
red = p.pal("#FF5C7A")
green = p.pal("#57C785")
orange = p.pal("#FFA94D")
blue = p.pal("#58A6E8")
yel = p.pal("#FFD84D")
purple = p.pal("#B77BF0")
leaf = p.pal("#4FAE57")
pave = p.pal("#E3DEEC", "#C9C2D8")
dark = p.pal("#4A4E66")
cream = p.pal("#FFF3DC")
p.add(rect(0, 0, 100, 40), band=bline(sky, 3, 0, 0, 0, 34, 0.03))
for x, y, r in [(30, 7, 3.5), (35, 4.5, 4.5), (40, 7, 3.5), (70, 6, 3), (74.5, 4, 4), (79, 6, 3)]:
    p.add(circ(x, y, r), white)
for x, y in [(12, 6), (17, 9), (88, 5)]:
    p.dec(line(flat(arc(x - 1.2, y, 1.2, 0.9, 200, 340, 6)) + flat(arc(x + 1.2, y, 1.2, 0.9, 200, 340, 6)), 0.4), "#5A6080")

# the five houses: wall top, gable kind, awning colour, what the shop sells
houses = [(22, "point", red), (28, "steps", green), (24, "bell", orange), (27, "roof", blue), (19, "flat", purple)]
for i, (yt, kind, aw) in enumerate(houses):
    x0, x1, c = i * 20, i * 20 + 20, fronts[i]
    cx = x0 + 10
    p.add(rect(x0, yt, 20, 86 - yt), c)
    if kind == "point":
        p.add(polyp([(x0, yt + 0.5), (cx, yt - 13), (x1, yt + 0.5)]), c)
        p.add(circ(cx, yt - 4.5, 2.8), glass)
        p.add(rect(x0 - 0.5, yt, 21, 2), c + 1)
    elif kind == "steps":
        pts = [(x0, yt + 0.5)]
        for k, (dx, y) in enumerate([(0, yt - 4), (3, yt - 4), (3, yt - 8), (6, yt - 8), (6, yt - 12), (14, yt - 12), (14, yt - 8),
                                     (17, yt - 8), (17, yt - 4), (20, yt - 4), (20, yt + 0.5)]):
            pts.append((x0 + dx, y))
        p.add(polyp(pts), c)
        p.add(rect(cx - 2.5, yt - 9, 5, 6.5), glass)
        p.add(rect(x0 - 0.5, yt, 21, 2), c + 1)
    elif kind == "bell":
        p.add(blob([(x0, yt + 0.5), (x0 + 1.5, yt - 3), (x0 + 5, yt - 6), (x0 + 6.5, yt - 11), (cx, yt - 15), (x1 - 6.5, yt - 11),
                    (x1 - 5, yt - 6), (x1 - 1.5, yt - 3), (x1, yt + 0.5)], 4), c)
        p.add(circ(cx, yt - 16, 1.6), c + 1)
        p.add(ell(cx, yt - 6, 2.8, 3.6), glass)
        p.add(rect(x0 - 0.5, yt, 21, 2), c + 1)
    elif kind == "roof":
        p.add(polyp([(x0 - 1, yt + 0.5), (cx, yt - 13), (x1 + 1, yt + 0.5)]), band=bline(tile, 2, x0, 0, x1, 0))
        p.add(rect(cx - 3, yt - 7, 6, 6.5), c)
        p.add(polyp([(cx - 4, yt - 6.5), (cx, yt - 10.5), (cx + 4, yt - 6.5)]), c + 1)
        p.add(rect(cx - 1.8, yt - 5.5, 3.6, 4.5), glass)
        for k in range(1, 4):
            y = yt - 13 + k * 3.4
            w = (k * 3.4) * 10 / 13.5
            p.dec(dict(line([cx - w - 1, y, cx + w + 1, y], 0.4), **{"in": polyp([(x0 - 1, yt + 0.5), (cx, yt - 13), (x1 + 1, yt + 0.5)])}), "#A8432E")
    else:
        p.add(rect(x0 - 0.5, yt - 3, 21, 3), c + 1)
        for k in range(5):
            p.add(rect(x0 + 1.5 + k * 4, yt - 6.5, 2.2, 3.6), c + 1)
        p.add(rect(x0 - 0.5, yt - 7.5, 21, 1.8), c + 1)
    # two floors of windows, flower boxes under the lower ones
    for wy in (yt + 5, 47):
        if wy > 41 and wy < 47: continue
        for wx in (x0 + 3.5, x0 + 11.5):
            if kind in ("bell", "flat"):
                p.add(circ(wx + 2.5, wy + 0.5, 2.5), glass)
                p.add(rect(wx, wy + 0.5, 5, 7.5), glass)
            else:
                p.add(rect(wx, wy, 5, 8), glass)
            p.add(rect(wx - 0.8, wy + 8, 6.6, 1.6), white)
            p.dec(line([wx + 2.5, wy + (0 if kind not in ("bell", "flat") else -1.8), wx + 2.5, wy + 8], 0.4), "#FFFFFF")
            p.dec(line([wx, wy + 3.6, wx + 5, wy + 3.6], 0.4), "#FFFFFF")
            if wy == 47:
                p.add(rect(wx - 0.6, wy + 9.4, 6.2, 2.8), wood + 1)
                for k in range(3):
                    p.add(circ(wx + 0.8 + k * 1.7 + 0.2, wy + 9.0, 1.3), [red, yel, purple, blue, orange][(i + k) % 5])
    # the shop: awning, window, door
    p.add(rect(x0 + 0.6, 61, 18.8, 5.2), aw)
    for k in range(5):
        p.add(circ(x0 + 2.5 + k * 3.75, 66.2, 1.9), aw, inside=rect(0, 66, 100, 4))
    for k in range(3):
        p.add(rect(x0 + 4.4 + k * 5.0, 61, 2.6, 5.2), white)
    p.add(rect(x0 + 1.8, 71, 10, 13), glass + 1)
    p.add(rect(x0 + 1.4, 84, 10.8, 2), c + 1)
    p.add(polyp([(x0 + 13.5, 86), (x0 + 13.5, 72.5), (x0 + 15.75, 70.5), (x0 + 18, 72.5), (x0 + 18, 86)]), wood)
    p.dec(circ(x0 + 17, 79, 0.45), "#FFD84D")
    sx = x0 + 6.8
    if i == 0:   # bakery
        for dx, dy in [(-2.4, 81), (2.4, 81), (0, 77.4)]:
            p.add(ell(sx + dx, dy, 2.6, 1.6), orange)
            p.dec(line([sx + dx - 1, dy - 0.6, sx + dx - 0.2, dy + 0.6], 0.35), "#C9602B")
            p.dec(line([sx + dx + 0.4, dy - 0.6, sx + dx + 1.2, dy + 0.6], 0.35), "#C9602B")
    elif i == 1:   # flowers
        p.add(rect(sx - 4.2, 80, 8.4, 3.6), cream)
        for dx, c2 in [(-2.6, red), (0, purple), (2.6, yel)]:
            p.add(circ(sx + dx, 77.6, 1.8), c2)
    elif i == 2:   # ice cream
        for dx, c2 in [(-2.5, red), (2.5, cream)]:
            p.add(polyp([(sx + dx - 1.6, 77), (sx + dx + 1.6, 77), (sx + dx, 83)]), orange)
            p.add(circ(sx + dx, 76, 2), c2)
    elif i == 3:   # toys
        p.add(circ(sx - 2.2, 80.8, 2.4), red)
        p.add(rstar(sx + 2.4, 78.4, 3, 1.4), yel)
    else:   # books
        for k, c2 in enumerate([red, blue, green, orange]):
            p.add(rect(sx - 3.6 + k * 1.9, 76.5 + (k % 2) * 0.8, 1.7, 7.5 - (k % 2) * 0.8), c2)
# bunting across the street
for a, b in [((0, 29), (50, 31)), ((50, 31), (100, 28))]:
    pts = [(a[0] + (b[0] - a[0]) * t / 10, a[1] + (b[1] - a[1]) * t / 10 + 4 * math.sin(math.pi * t / 10)) for t in range(11)]
    p.dec(line(flat(pts), 0.4), "#5A6080")
    for k in range(10):
        (xa, ya), (xb, yb) = pts[k], pts[k + 1]
        mx, my = (xa + xb) / 2, (ya + yb) / 2
        p.add(polyp([(mx - 2, my), (mx + 2, my), (mx, my + 4.2)]), [red, yel, blue, green, purple][(k + (a[0] > 0) * 2) % 5])
# the pavement
p.add(rect(0, 86, 100, 14), band=bline(pave, 2, 0, 86, 0, 100))
p.add(rect(0, 86, 100, 1.6), pave + 1)
for r in range(3):
    y = 91 + r * 4
    p.dec(line([0, y, 100, y], 0.3), "#AFA7C2")
    for k in range(13):
        x = k * 8 + (4 if r % 2 else 0)
        p.dec(line([x, y - 4 + 0.2, x, y - 0.2], 0.3), "#AFA7C2")
# a lamp post
p.add(rect(39.1, 60, 1.8, 38), dark)
p.add(rect(37.5, 96.5, 5, 2.2), dark)
p.add(polyp([(37, 52), (43, 52), (42, 59), (38, 59)]), yel)
p.add(polyp([(36, 52.5), (40, 49), (44, 52.5)]), dark)
p.add(rect(37.5, 59, 5, 1.4), dark)
# a bike leaning on the bakery
for x in (7, 20):
    p.add({"ring": [x, 93, 4.4, 1.6]}, dark)
p.add(line([7, 93, 12, 86.5, 19, 86.5, 20, 93], 1.6), red)
p.add(line([12, 86.5, 13.6, 93, 19, 86.5], 1.6), red)
p.add(line([11.5, 86, 11, 84], 1.4), dark)
p.add(ell(11, 83.8, 2.2, 1.1), dark)
p.add(rect(17.6, 82.5, 6.6, 4.2), wood)
for k, c2 in enumerate([pink for pink in (red, yel, purple)]):
    p.add(circ(18.8 + k * 2.1, 82, 1.3), c2)
# a cat on the doorstep
cx, cy = 76, 92
p.add(curve([(cx + 2.4, cy + 4), (cx + 6, cy + 3), (cx + 7, cy - 1), (cx + 6, cy - 4)], 1.8), orange)
p.add(ell(cx, cy + 0.5, 3.8, 4.6), orange)
p.add(circ(cx, cy - 5, 3.4), orange)
for sx in (-1, 1):
    p.add(polyp([(cx + sx * 3.3, cy - 5.5), (cx + sx * 3, cy - 10), (cx + sx * 0.6, cy - 7.6)]), orange)
    p.dec(circ(cx + sx * 1.3, cy - 5.3, 0.55), INK)
    p.dec(line([cx + sx * 1.2, cy - 3.6, cx + sx * 4.4, cy - 4.0], 0.25), INK)
p.dec(ell(cx, cy - 4.1, 0.6, 0.4), "#E8507E")
for k in range(3):
    p.dec(line([cx - 2.6, cy - 1.5 + k * 1.8, cx - 1, cy - 1.2 + k * 1.8], 0.45), "#D9822B")
    p.dec(line([cx + 2.6, cy - 1.5 + k * 1.8, cx + 1, cy - 1.2 + k * 1.8], 0.45), "#D9822B")
# a pot of flowers by the book shop door
p.add(polyp([(85.5, 86), (91.5, 86), (90.5, 92), (86.5, 92)]), tile)
p.add(circ(88.5, 83, 3.4), leaf)
for dx, dy, c2 in [(-1.6, -1.6, red), (1.6, -1.2, yel), (0, 1.2, purple)]:
    p.add(circ(88.5 + dx, 83 + dy, 1.2), c2)
pics.append(p)

# ---------- Rainbow Town ----------
p = Pic("rainbow-town", "Rainbow Town", 6, 6, 800)
sky = p.pal("#8FA6F2", "#B9A3EE", "#F2A6CF", "#FFB894", "#FFDB94")
sun = p.pal("#FFF3B0", "#FFD45C")
cloud = p.pal("#FFE3EE")
sea = p.pal("#7FC4E8", "#5AAAD9", "#3F8FC7", "#2E77B0")
hill = p.pal("#A6D98A", "#86C46E", "#69AD58")
tree = p.pal("#3F8F4E", "#2F7340")
trunk = p.pal("#8A5A3B")
walls = [p.pal(c) for c in ["#FF7B7B", "#FFA65C", "#FFD95C", "#B5E36B", "#6FD4C4", "#7FB8F5", "#FF9EC4", "#C3A3F2", "#FFC9A3", "#FFF0D2"]]
tile = p.pal("#E0674C", "#C2513A")
win = p.pal("#4D5A80")
lit = p.pal("#FFE9A8")
door = p.pal("#A8693F")
stone = p.pal("#EADFCF", "#D3C4AE")
white = p.pal("#FFFFFF")
pink = p.pal("#E8507E")
rnd = random.Random(7)

p.add(rect(0, 0, 100, 56), band=bline(sky, 5, 0, 0, 0, 52, 0.03))
p.add(circ(83, 50, 9), sun + 1)
p.add(circ(83, 50, 6), sun)
for x, y, rx, ry in [(66, 14, 9, 2.2), (74, 11, 6, 2), (90, 26, 8, 2), (56, 30, 6, 1.6), (92, 9, 5, 1.6)]:
    p.add(ell(x, y, rx, ry), cloud)
for x, y in [(60, 6), (66, 4), (80, 20), (86, 34)]:
    p.dec(line(flat(arc(x - 1.2, y, 1.2, 0.9, 200, 340, 6)) + flat(arc(x + 1.2, y, 1.2, 0.9, 200, 340, 6)), 0.4), "#5A4E80")
# the sea and the sun on the water
p.add(rect(0, 54, 100, 46), band=bline(sea, 4, 0, 54, 0, 100, 0.02))
for y, rx in [(57, 8), (60.5, 6), (64, 4.4), (67.5, 3)]:
    p.add(ell(83, y, rx, 0.9), sun + (1 if y > 62 else 0))
# the hill, with the stairs climbing it
p.add(blob([(-4, 79), (-4, 20), (6, 14), (20, 11), (34, 13), (48, 22), (60, 34), (70, 46), (78, 58), (84, 70), (90, 77), (96, 79)], 5),
      band=bline(hill, 3, 0, 12, 60, 80, 0.03))
stairs = tube([(80, 80), (72, 66.7), (63.5, 52), (55, 38), (46.5, 24)], [5, 4.4, 3.8, 3.2, 2.8])[0]
p.add(stairs, stone)
for k in range(30):
    t = k / 29
    y = 79.5 - 55 * t
    x = 79.7 - 33 * t
    w = 2.7 - 1.3 * t
    p.dec(dict(line([x - w - 1, y + 0.6, x + w + 1, y - 0.6], 0.3), **{"in": stairs}), "#B8A88E")
# cypresses and round trees on the hill
for x, y, h in [(61.5, 40, 9), (71.5, 54, 9), (79.5, 67, 8)]:
    p.add(ell(x, y, 2.2, h / 2), tree + 1)
    p.add(ell(x - 0.6, y - 0.8, 1.2, h / 2 - 1.5), tree)
p.add(ell(14, 15, 11, 4), tree + 1)
for x, y, r in [(5, 18, 5), (14, 14, 5.5), (24, 13.5, 4.5)]:
    p.add(rect(x - 0.7, y + r - 1, 1.4, 3), trunk)
    p.add(circ(x, y, r), band=bradial(tree, 2, x - r * 0.3, y - r * 0.3, 0, r * 1.2))

# the church at the top
p.add(rect(20, 22, 15, 11), walls[9])
p.add(polyp([(19, 22.5), (27.5, 17), (36, 22.5)]), tile)
p.add(polyp([(25.5, 33), (25.5, 28), (27.5, 26), (29.5, 28), (29.5, 33)]), door)
p.add(circ(27.5, 23.5, 1.6), lit)
p.add(rect(34, 8, 7, 25), walls[9])
p.add(polyp([(34, 26.5), (34, 14.5), (37.5, 11.5), (41, 14.5), (41, 26.5)]), walls[9])
p.add(polyp([(35.4, 18), (35.4, 14.6), (37.5, 13), (39.6, 14.6), (39.6, 18)]), win)
p.add(circ(37.5, 17, 1.4), sun + 1)
p.add(blob([(33.5, 8.5), (34.5, 5), (37.5, 2.6), (40.5, 5), (41.5, 8.5)], 4), walls[4])
p.add(rect(33.5, 8, 8, 1.6), tile)
p.add(rect(35.8, 21.5, 3.4, 2.4), win)
p.dec(line([37.5, 2.8, 37.5, 0], 0.4), "#5A4E80")
p.dec(line([36.4, 0.9, 38.6, 0.9], 0.4), "#5A4E80")

# the houses, row by row from the top, each row in front of the one above it
windows = []
def house(x, base, w, h, c, roof, door_too):
    # walls reach down behind the next row, so no hill shows between the rows
    p.add(rect(x, base - h, w, h + (0 if door_too else 6)), c)
    if roof:
        p.add(polyp([(x - 0.5, base - h + 0.4), (x + w / 2, base - h - 2.6), (x + w + 0.5, base - h + 0.4)]), roof)
    cols = 1 if w < 7.5 else 2
    gap = w / (cols + 1)
    rows = [base - h + 2.4] + ([base - h + 6.6] if door_too or h > 12.4 else [])
    for j, wy in enumerate(rows):
        for k in range(cols):
            wx = x + gap * (k + 1) - 0.95
            if door_too and j == len(rows) - 1 and k == cols - 1: continue
            p.add(rect(wx, wy, 1.9, 2.8), lit if rnd.random() < 0.3 else win)
            windows.append((wx, wy))
    if door_too:
        dx = x + gap * cols - 1.3
        p.add(polyp([(dx, base), (dx, base - 4.4), (dx + 1.3, base - 5.4), (dx + 2.6, base - 4.4), (dx + 2.6, base)]), door)

rows = [(32, 4, 20, False), (43, 2, 46, False), (54, 0, 54, False), (65, 0, 62, False), (77, 0, 70, True)]
for r, (base, xa, xb, doors) in enumerate(rows):
    x, k = xa, r * 3
    while x < xb - 3:
        w = min(rnd.uniform(7, 10.5), xb - x)
        h = rnd.uniform(10, 13.5)
        b = base + rnd.uniform(-0.8, 0.8)
        roof = tile + (k % 2) if rnd.random() < 0.65 else None
        house(x, b, w, h, walls[k % 9], roof, doors)
        x += w
        k += 1
# flowers tumbling over a few walls
placed = []
for x, y in [(9, 40), (30, 52), (44, 62), (19, 74), (56, 74), (8, 63), (24, 40), (40, 50), (52, 62), (66, 74), (36, 74), (14, 52),
             (28, 64), (34, 40)]:
    if any(wx - 4 < x < wx + 6 and wy - 3 < y < wy + 5 for wx, wy in windows) or len(placed) == 6: continue
    placed.append((x, y))
    for dx, dy in [(-1.4, 0), (1.4, 0), (0, -1.3)]:
        p.add(circ(x + dx, y + dy, 1.3), pink)
# the quay, the water and the boats
p.add(rect(0, 77, 100, 5), stone)
p.add(rect(0, 81.5, 100, 1.8), stone + 1)
for k in range(12):
    p.dec(line([4 + k * 8, 77.3, 4 + k * 8, 81.4], 0.3), "#B8A88E")
p.dec(line([0, 79.3, 100, 79.3], 0.3), "#B8A88E")
for x, y, c, sail in [(12, 89, walls[0], True), (34, 94, walls[2], False), (56, 89, walls[5], True), (78, 94, walls[6], False),
                      (92, 63, walls[9], True)]:
    s = 0.6 if y < 70 else 1
    p.add(polyp([(x - 6.5 * s, y), (x + 6.5 * s, y), (x + 4.6 * s, y + 3.6 * s), (x - 4.6 * s, y + 3.6 * s)]), c)
    if s == 1:
        p.add(rect(x - 6.5, y - 1.2, 13, 1.4), white)
    if sail:
        p.add(polyp([(x + 0.4 * s, y - 1.6 * s), (x + 0.4 * s, y - 11 * s), (x + 5.6 * s, y - 1.6 * s)]), white)
        p.add(polyp([(x - 0.6 * s, y - 1.6 * s), (x - 0.6 * s, y - 8 * s), (x - 4.2 * s, y - 1.6 * s)]), cloud)
        p.dec(line([x - 0.1 * s, y - 1, x - 0.1 * s, y - 11.6 * s], 0.4), "#5A4E80")
    else:
        p.add(rect(x - 3, y - 4.6, 5, 3.4), white)
        p.add(rect(x - 2.2, y - 3.8, 1.6, 1.6), sea)
        p.add(rect(x - 0.2, y - 3.8, 1.6, 1.6), sea)
    p.dec(line(flat([(x - 6 * s + k * 2, y + 4.6 * s + (k % 2) * 0.5) for k in range(7)]), 0.4), "#E8F6FF")
for x, y in [(24, 85), (46, 86), (68, 85.5), (88, 87), (6, 96), (52, 98), (92, 98), (90, 68)]:
    p.dec(line(flat([(x - 3 + k, y + (0.4 if k % 2 else 0)) for k in range(7)]), 0.4), "#DFF2FF")
pics.append(p)
