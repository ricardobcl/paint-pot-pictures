"""Christmas shelves, set B: a stocking, a little reindeer, Santa Claus, a front door with a wreath, the elves'
workshop and a Christmas village."""
import math, random
from shapes import *
from royal import INK, smile, snowflake
from children import kid, present

pics = []


def cane(p, pts, w, white, red, gap, stripe):
    """A candy cane along the points, w wide, white with slanted red stripes stripe wide every gap units."""
    shape, mid = tube(pts, [w, w])
    p.add(shape, white)
    run = 0.0
    for (x0, y0), (x1, y1) in zip(mid, mid[1:]):
        run += math.hypot(x1 - x0, y1 - y0)
        if run >= gap:
            run = 0.0
            a = math.degrees(math.atan2(y1 - y0, x1 - x0)) + 90 + 35
            ax, ay = at(x1, y1, w, a)
            bx, by = at(x1, y1, w, a + 180)
            p.add(bar(ax, ay, bx, by, stripe), red, inside=shape)


def pine(p, x, base, h, w, c, trunk=None, snow=None, tiers=3):
    """A pine tree standing on base, h tall and w wide, in tiers that alternate between paints c and c + 1 when c is a
    pair; snow puts a cap on each tier."""
    cs = c if isinstance(c, (list, tuple)) else [c]
    if trunk is not None:
        p.add(rect(x - w * 0.09, base - h * 0.12, w * 0.18, h * 0.14), trunk)
    for k in range(tiers):
        b = base - h * 0.1 - k * h * 0.27
        tw = w * (1 - k * 0.24)
        tt = b - h * 0.42
        p.add(polyp([(x - tw / 2, b), (x, tt), (x + tw / 2, b)]), cs[k % len(cs)])
        if snow is not None:
            p.add(polyp([(x - tw * 0.2, tt + (b - tt) * 0.42), (x, tt), (x + tw * 0.2, tt + (b - tt) * 0.42),
                         (x, tt + (b - tt) * 0.3)]), snow)


def elf(p, x, y, s, c, hat, pom, collar, belt, buckle, hair="short", arms=("down", "down"), legs="stand", tilt=1):
    """An elf: a child (see children.kid) in a pointy hat that flops to one side (tilt 1 or -1), with pointed ears,
    a zigzag collar and a belt."""
    kid(p, x, y, s, c, hair=hair, outfit="trousers", arms=arms, legs=legs)
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    T = lambda pts: [(tilt * a, b) for a, b in pts]
    for sx in (-1, 1):
        p.add(polyp(P([(sx * 8.2, -0.6), (sx * 14.2, -4.4), (sx * 9, 3.6)])), c["skin"])
    p.add(rect(x - 7.2 * s, y + 17.2 * s, 14.4 * s, 2.8 * s), belt)
    p.add(rect(x - 1.8 * s, y + 16.8 * s, 3.6 * s, 3.6 * s), buckle)
    zig = [(-6.4, 8.4)] + [(-6.4 + k * 1.6, 12 if k % 2 else 8.6) for k in range(1, 8)] + [(6.4, 8.4)]
    p.add(polyp(P(zig)), collar)
    cone = blob(P(T([(-10, -3.6), (-8.4, -8.6), (-3, -12.6), (4.6, -15.6), (11.6, -14.6), (13.8, -10.6), (9.4, -9.6), (10, -3.6)])), 4)
    p.add(cone, hat)
    p.add(tube(P(T([(-10.4, -3.2), (0, -4.6), (10.4, -3.2)])), [3.2 * s, 3.4 * s, 3.2 * s])[0], pom)
    tx, ty = P(T([(13.6, -10.2)]))[0]
    p.add(circ(tx, ty, 2.8 * s), pom)


def wrapped(p, x, y, w, h, box, ribbon, rw=2.6):
    """A present with a ribbon both ways and a bow, its top left corner at (x, y)."""
    p.add(rect(x, y, w, h), box)
    p.add(rect(x + w / 2 - rw / 2, y, rw, h), ribbon)
    p.add(rect(x, y + h * 0.45 - rw / 2, w, rw), ribbon)
    for d in (-1, 1):
        p.add(ell(x + w / 2 + d * rw, y - rw * 0.7, rw * 1.1, rw * 0.7, d * 25), ribbon)


# ---------- Christmas Stocking ----------
p = Pic("stocking", "Christmas Stocking", 1, 20, 240)
bg = p.pal("#DDEEFF")
white = p.pal("#FFFFFF")
red = p.pal("#FF4F6B")
green = p.pal("#4FB86A")
gold = p.pal("#FFC94A")
brown = p.pal("#9A6744")
p.add(rect(0, 0, 100, 100), bg)
for x, y, R, d in [(12, 14, 7, 10), (88, 18, 6.5, 0), (14, 58, 6, 15), (88, 52, 7, 5), (16, 90, 6, 0), (90, 90, 5.5, 20)]:
    p.add(snowflake(x, y, R, d), white)
# the nail, and the loop the stocking hangs from
p.add(line([40.5, 25, 47, 8, 53.5, 25], 4.2), gold)
p.add(circ(47, 7.5, 3.6), brown)
# the candy cane, behind the cuff
cane(p, [(57, 32), (58, 18), (60.5, 9.5), (66.5, 5.6), (72.5, 9), (73.5, 15)], 8.6, white, red, 8, 4.8)
sock = blob([(30, 30), (64, 30), (64, 56), (72, 58), (81, 63), (85, 72), (82, 81), (72, 86), (52, 87), (38, 85), (31, 77), (30, 66)], 4)
p.add(sock, red)
for y in (44, 60):
    p.add(rect(0, y, 100, 7), green, inside=sock)
p.add(ell(81, 75, 9, 11, 30), white, inside=sock)
p.add(ell(36, 81, 10, 9), white, inside=sock)
# the furry cuff, with a star
p.add(rect(26, 22, 42, 11), white)
for k in range(7):
    p.add(circ(28.5 + k * 6.17, 33, 3.6), white)
p.add(rstar(47, 28.5, 5.8, 2.8), gold)
pics.append(p)

# ---------- Little Reindeer ----------
p = Pic("reindeer", "Little Reindeer", 2, 18, 240)
sky = p.pal("#CFE8FF")
white = p.pal("#FFFFFF")
fur = p.pal("#B9804F")
light = p.pal("#F0D6B2")
dark = p.pal("#6B4630")
red = p.pal("#FF5A6E")
gold = p.pal("#FFC94A")
green = p.pal("#57C785")
p.add(rect(0, 0, 100, 100), sky)
for x, y, r in [(8, 10, 2.4), (22, 22, 2.2), (10, 40, 2.6), (90, 8, 2.4), (80, 22, 2.2), (93, 38, 2.6), (6, 64, 2.2), (95, 62, 2.2),
                (32, 9, 2.2), (68, 8, 2.2)]:
    p.add(circ(x, y, r), white)
for x, base, h, w in [(12, 86, 30, 18), (89, 86, 32, 18)]:
    pine(p, x, base, h, w, green, tiers=2)
p.add(blob([(-4, 84), (25, 80), (50, 83), (75, 79), (104, 83), (104, 104), (-4, 104)]), white)
# antlers, behind the head
for sx in (-1, 1):
    p.add(line([50 + sx * 6, 24, 50 + sx * 12, 13, 50 + sx * 13, 3], 4.2), dark)
    p.add(line([50 + sx * 11.6, 14.6, 50 + sx * 20, 9], 4), dark)
# back legs and body
for sx in (-1, 1):
    p.add(ell(50 + sx * 15, 80, 9, 7), fur)
p.add(ell(50, 68, 17, 17), fur)
p.add(ell(50, 63, 8.5, 8), light)
for sx in (-1, 1):
    p.add(rect(50 + sx * 6 - 3.3, 71, 6.6, 15), fur)
    p.add(ell(50 + sx * 6, 86.5, 4.6, 2.8), dark)
for x, y in [(37, 62), (34, 70), (64, 61), (66, 70)]:
    p.add(circ(x, y, 2.3), white)
# the head and ears
for sx in (-1, 1):
    p.add(ell(50 + sx * 17, 28, 8.5, 4.4, sx * -25), fur)
    p.add(ell(50 + sx * 17, 28, 5, 2.2, sx * -25), light)
p.add(circ(50, 34, 15), fur)
p.add(ell(50, 42, 9, 6.6), light)
p.add(ell(50, 38, 4.2, 3), dark)
for sx in (-1, 1):
    p.dec(ell(50 + sx * 6, 31, 2.3, 3), INK)
    p.dec(circ(50 + sx * 6 - 0.8, 30, 0.8), "#FFFFFF")
    p.dec(ell(50 + sx * 10.5, 37, 2.4, 1.5), "#FF9AA8")
smile(p, 50, 43.5, 3, "#6B4630", 1)
# the scarf and the bell
p.add(blob([(34, 47), (50, 50.5), (66, 47), (67.5, 53), (50, 57), (32.5, 53)], 3), red)
p.add(polyp([(56, 53), (64, 52), (67, 66), (59, 67)]), red)
p.add(polyp([(58.6, 62), (66, 61.2), (67, 66), (59, 67)]), green)
p.add(circ(47, 59.6, 4.2), gold)
p.dec(line([44, 61, 50, 61], 0.9), "#C9962A")
p.dec(circ(47, 62.5, 0.9), "#8A5A2A")
pics.append(p)

# ---------- Santa Claus ----------
p = Pic("santa", "Santa Claus", 3, 10, 480)
sky = p.pal("#D3E8FF")
white = p.pal("#FFFFFF")
red = p.pal("#E8384F")
skin = p.pal("#F5C9A6")
dark = p.pal("#3B3340")
gold = p.pal("#FFC94A")
sack = p.pal("#B48A58")
green = p.pal("#3FA35B")
blue = p.pal("#58A6E8")
pink = p.pal("#FF8FB8")
p.add(rect(0, 0, 100, 100), sky)
for x, y, R in [(8, 8, 3.6), (26, 14, 3), (90, 10, 3.8), (74, 4, 3), (94, 30, 3.2), (6, 30, 3), (82, 44, 3), (10, 50, 2.8),
                (60, 6, 2.6)]:
    p.add(snowflake(x, y, R, 10), white)
pine(p, 88, 88, 40, 20, green, tiers=3, snow=white)
p.add(blob([(-4, 86), (25, 83), (50, 85), (75, 82), (104, 85), (104, 104), (-4, 104)]), white)
# the sack of presents, on his right
p.add(rect(8, 46, 10, 10), blue)
p.add(rect(12, 46, 2.4, 10), gold)
p.add(rect(17, 42, 9, 12), pink)
p.add(rect(17, 46.5, 9, 2.4), gold)
cane(p, [(26, 54), (27, 42), (29, 37.5), (33, 37), (34.5, 40)], 3.6, white, red, 4.6, 2)
p.add(blob([(5, 92), (3, 76), (5, 62), (9, 54), (20, 52), (31, 54), (35, 62), (36, 77), (33, 92)], 4), sack)
p.dec(curve([(7, 58), (14, 60), (22, 59), (31, 60)], 0.8), "#8A6238")
p.add(blob([(14, 54), (24, 54), (25, 57), (13, 57)], 3), sack)
# boots and legs
for x in (49, 61):
    p.add(rect(x - 4.2, 80, 8.4, 6), red)
    p.add(ell(x + (1 if x > 55 else -1), 88, 7, 4), dark)
# the coat
coat = blob([(40, 46), (55, 44), (70, 46), (74, 62), (76, 82), (55, 84), (34, 82), (36, 62)], 4)
p.add(coat, red)
p.add(rect(52, 46, 6, 38), white, inside=coat)
p.add(rect(30, 78.5, 50, 6), white, inside=coat)
p.add(rect(30, 64, 50, 5.4), dark, inside=coat)
p.add(rect(51, 63, 8, 7.4), gold)
p.add(rect(53.2, 65.2, 3.6, 3), dark)
# his arms: one holding the sack, one waving
p.add(line([42, 50, 36, 60, 30, 63], 7), red)
p.add(circ(30.5, 63, 4.4), white)
p.add(ell(27, 63, 3.8, 4.6), green)
p.add(line([69, 50, 77, 42, 82, 30], 7), red)
p.add(circ(81.6, 30.6, 4.4), white)
p.add(ell(83, 25, 4, 5, 15), green)
p.add(ell(86.5, 26.5, 1.6, 2.6, 40), green)
# head, beard and hat
p.add(circ(55, 33, 10), skin)
p.add(blob([(43, 33), (48, 40), (55, 41.5), (62, 40), (67, 33), (68, 42), (66, 50), (61, 55), (55, 57), (49, 55), (44, 50), (42, 42)], 4), white)
for sx in (-1, 1):
    p.add(ell(55 + sx * 4.2, 39.4, 4.4, 2.4, sx * -12), white)
p.add(circ(55, 36.4, 2.2), pink)
p.add(polyp([(44, 26), (50, 13), (58, 8), (68, 12), (74, 20), (71, 22), (66, 26)]), red)
p.add(tube([(43, 26.5), (55, 25), (67, 26.5)], [5.4, 5.6, 5.4])[0], white)
p.add(circ(73, 21.5, 4.4), white)
for sx in (-1, 1):
    p.dec(ell(55 + sx * 3.8, 31.2, 1.1, 1.5), INK)
    p.dec(circ(55 + sx * 3.8 - 0.4, 30.7, 0.4), "#FFFFFF")
    p.dec(ell(55 + sx * 7, 34.8, 1.8, 1.1), "#FF9AA8")
    p.dec(line(flat(arc(55 + sx * 3.8, 28.6, 2, 1, 200, 340, 6)), 0.7), "#C9CED8")
p.dec(line(flat(arc(55, 42.4, 2.4, 1.6, 20, 160, 8)), 0.8), "#B54A5E")
pics.append(p)

# ---------- Front Door Wreath ----------
p = Pic("wreath-door", "Front Door Wreath", 4, 9, 480)
wall = p.pal("#F2E3C6", "#E6D2AE")
white = p.pal("#FFFFFF")
door = p.pal("#3A5BA0", "#2E4A86")
glass = p.pal("#FFE59A")
gold = p.pal("#FFC94A")
green = p.pal("#3FA35B", "#2E8049")
red = p.pal("#E8384F")
dark = p.pal("#3B3340")
pot = p.pal("#C9673E")
stone = p.pal("#B9B4C8", "#D6D2E2")
mat = p.pal("#8A5A44")
snow = p.pal("#E2EEFB")
for k in range(17):
    p.add(rect(0, k * 6, 100, 6), wall + k % 2)
# door frame with a fanlight
p.add(rect(30, 24, 40, 64), white)
p.add(circ(50, 24, 20), white)
p.add(polyp(arc(50, 24, 15, 15, 180, 360, 16)), glass)
for a in (210, 240, 270, 300, 330):
    x1, y1 = at(50, 24, 15, a)
    p.dec(line([50, 24, x1, y1], 0.8), "#FFFFFF")
p.add(rect(33, 24, 34, 1.6), white)
# the door and its panels
p.add(rect(35, 27, 30, 60), door)
for x, y, h in [(38, 30, 22), (52, 30, 22), (38, 57, 26), (52, 57, 26)]:
    p.add(rect(x, y, 10, h), door + 1)
p.add(circ(61.4, 57, 1.8), gold)
p.add(rect(46, 70, 8, 2.6), gold)
# the wreath and its bow
for k in range(14):
    x, y = at(50, 41, 9.6, k * 360 / 14)
    p.add(circ(x, y, 4.2), green + k % 2)
p.add(circ(50, 41, 6.2), door)
for a in (10, 80, 140, 200, 260, 320):
    x, y = at(50, 41, 9.8, a)
    p.add(circ(x, y, 1.8), red)
for sx in (-1, 1):
    p.add(ell(50 + sx * 5, 50.5, 5.2, 3.2, sx * 22), red)
    p.add(polyp([(50 + sx * 1, 52), (50 + sx * 7, 61), (50 + sx * 3.6, 61.4), (50 + sx * 0.4, 54)]), red)
p.add(circ(50, 51, 2.4), red)
# a garland over the door, with lights
gl = [(28, 88), (28, 40), (31, 20), (40, 8), (50, 5), (60, 8), (69, 20), (72, 40), (72, 88)]
p.add(curve(gl, 4.4), green + 1)
for k, (x, y) in enumerate(smooth(gl, False, 2)[1:-1]):
    if k % 2 == 0: p.add(circ(x, y, 1.6), [red, gold][k // 2 % 2])
# lanterns
for x in (16, 84):
    p.add(rect(x - 1, 26, 2, 6), dark)
    p.add(polyp([(x - 6, 36), (x, 30), (x + 6, 36)]), dark)
    p.add(rect(x - 5, 36, 10, 14), dark)
    p.add(rect(x - 3.4, 37.6, 6.8, 10.8), glass)
    p.add(rect(x - 6, 50, 12, 2.4), dark)
    p.dec(line([x, 37.6, x, 48.4], 0.6), "#3B3340")
    p.add(ell(x, 44, 1.4, 2.4), gold)
# steps, the doormat and snow
p.add(rect(20, 87, 60, 5), stone)
p.add(rect(12, 92, 76, 8), stone + 1)
p.add(rect(36, 85, 28, 3.8), mat)
p.dec(line([38, 86.9, 62, 86.9], 0.6), "#C9A27E")
p.add(blob([(12, 92.6), (20, 91), (30, 92), (36, 91.4), (36, 93.4), (14, 94.4)], 3), snow)
p.add(blob([(64, 91.4), (74, 91), (88, 92.4), (86, 94.2), (64, 93.4)], 3), snow)
p.add(blob([(-2, 96), (12, 95), (26, 97), (50, 96), (74, 97), (88, 95), (102, 96), (102, 102), (-2, 102)], 4), snow)
# potted fir trees, with lights
for x in (10, 90):
    pine(p, x, 80, 46, 18, [green, green + 1], snow=snow)
    p.add(polyp([(x - 7, 78), (x + 7, 78), (x + 5.4, 92), (x - 5.4, 92)]), pot)
    p.add(rect(x - 8, 76, 16, 4), pot)
    for k, (dx, dy, c) in enumerate([(-4, 70, red), (3, 66, gold), (-2, 58, gold), (2.6, 52, red), (0, 44, gold)]):
        p.add(circ(x + dx, dy, 1.5), c)
pics.append(p)


# ---------- Elves' Workshop ----------
def rocking_horse(p, x, y, s, body, mane, rocker, saddle, d=1):
    """A rocking horse facing right (d=1) or left, its body's middle at (x, y), about 30*s wide."""
    X = lambda a: x + d * a * s
    Y = lambda b: y + b * s
    p.add(curve([(X(-16), Y(10)), (X(-8), Y(15)), (X(0), Y(16.4)), (X(8), Y(15)), (X(16), Y(10))], 2.6 * s), rocker)
    for a, b in [(-8, 13.5), (8, 13.5)]:
        p.add(bar(X(a * 0.75), Y(2), X(a), Y(b), 2.6 * s), body)
    p.add(ell(x, y, 10.5 * s, 5.4 * s), body)
    p.add(polyp([(X(5), Y(-3)), (X(9), Y(-13)), (X(14), Y(-10.5)), (X(10.5), Y(2))]), body)
    p.add(ell(X(13.5), Y(-11.5), 5.6 * s, 3.4 * s, d * 25), body)
    p.add(polyp([(X(8.4), Y(-16.5)), (X(10), Y(-21)), (X(11.6), Y(-15.6))]), body)
    p.add(blob([(X(8.4), Y(-16)), (X(5.6), Y(-8)), (X(4), Y(-2.4)), (X(6.4), Y(-2)), (X(9.6), Y(-9)), (X(11), Y(-15))], 3), mane)
    p.add(blob([(X(-10), Y(-2)), (X(-15.5), Y(0)), (X(-17), Y(7)), (X(-13), Y(4)), (X(-10.4), Y(2))], 3), mane)
    p.add(ell(X(-1), Y(-4.8), 5 * s, 2.4 * s), saddle)
    p.dec(circ(X(13), Y(-13), 0.9 * s), INK)
    p.dec(circ(X(18), Y(-10.4), 0.5 * s), INK)




p = Pic("elf-workshop", "Elves' Workshop", 5, 8, 600)
wood = p.pal("#E0B285", "#D19F70")
beam = p.pal("#8A5A3C")
floor = p.pal("#B07A4F", "#9C6A42")
white = p.pal("#FFFFFF")
night = p.pal("#3A4690", "#4E5CA8")
snow2 = p.pal("#D6E2F5")
bench = p.pal("#A8714C", "#C98A54")
lamp = p.pal("#FFE59A")
red = p.pal("#E8384F")
green = p.pal("#3FA35B", "#2E8049")
gold = p.pal("#FFC94A")
blue = p.pal("#58A6E8")
pink = p.pal("#FF8FB8")
purple = p.pal("#B77BF0")
teal = p.pal("#4FC9C0")
orange = p.pal("#FFA94D")
skins = [p.pal(c) for c in ["#F9DCC4", "#C68E5E", "#8D5A3B"]]
hairs = [p.pal(c) for c in ["#E8B04A", "#2B2A33", "#5A3A28"]]
cream = p.pal("#FFF1D6")
shoe = p.pal("#6B4630")
teddy = p.pal("#C4884E", "#EBC596")
# the walls: wooden planks under a beam, the floor in boards
p.add(rect(0, 0, 100, 80), wood)
for k in range(9):
    p.add(rect(k * 11.5 + 5, 6, 5.75, 74), wood + 1)
p.add(rect(0, 0, 100, 6), beam)
p.add(rect(0, 78, 100, 22), floor)
for k, y in enumerate([78, 85.5, 93]):
    if k % 2: p.add(rect(0, y, 100, 7.5), floor + 1)
    for j in range(4):
        xx = (j * 27 + k * 13) % 100 + 4
        p.dec(line([xx, y, xx, y + 7.5], 0.45), "#7E5236")
# the window, snow falling outside
p.add(rect(5, 11, 26, 30), white)
p.add(rect(7, 13, 22, 26), band=bline(night, 2, 0, 13, 0, 39))
p.add(blob([(6, 33), (13, 30.5), (21, 32.4), (30, 30), (30, 40), (6, 40)]), snow2)
for xx, yy in [(10, 17), (15, 24), (24, 18), (26, 26), (11, 28), (20, 21)]:
    p.add(circ(xx, yy, 0.9), white)
p.add(rect(17, 13, 2, 26), white)
p.add(rect(7, 24.5, 22, 2), white)
p.add(rect(4, 40, 28, 2.6), beam)
# shelves of presents and toys
for y in (22, 40):
    p.add(rect(60, y, 39, 2.6), beam)
for x, y, w, h, b, r in [(62, 12, 8, 10, red, gold), (71.5, 14, 7, 8, blue, white), (80, 10, 8, 12, purple, gold), (89.5, 13, 8, 9, teal, pink),
                         (62, 31, 9, 9, pink, white), (72.5, 29, 7, 11, gold, red), (89, 30, 9, 10, orange, green)]:
    wrapped(p, x, y, w, h, b, r, 2)
# a doll on the lower shelf
p.add(blob([(81.5, 40), (80.4, 35), (82.5, 31.4), (85.5, 31.4), (87.6, 35), (86.5, 40)], 3), pink)
p.add(circ(84, 29, 3.2), skins[0])
p.add(blob([(80.5, 29), (81, 25.4), (84, 24.4), (87, 25.4), (87.5, 29), (86, 27), (82, 27)], 3), orange)
p.dec(circ(82.9, 29.2, 0.4), INK)
p.dec(circ(85.1, 29.2, 0.4), INK)
# the lamp
p.dec(line([46, 6, 46, 11], 0.6), "#3B3340")
p.add(polyp([(40, 16), (43, 11), (49, 11), (52, 16)]), green + 1)
p.add(polyp(arc(46, 16, 4, 3, 0, 180, 8)), lamp)
# the elf behind the bench, fixing a toy train
cE = {"skin": skins[2], "hair": hairs[1], "blush": "#B0606A", "shirt": green, "pants": red, "shoe": shoe}
elf(p, 58, 36, 0.86, cE, red, white, red, beam, gold, hair="long", arms=("front", "front"), tilt=1)
# the workbench
p.add(rect(38, 58, 42, 5), bench + 1)
p.add(rect(40, 63, 38, 15), bench)
p.add(rect(42, 65, 16, 11), bench + 1)
p.add(rect(60, 65, 16, 11), bench + 1)
p.add(circ(50, 70.5, 1.2), gold)
p.add(circ(68, 70.5, 1.2), gold)
# the toy train on the bench
p.add(rect(42, 48, 12, 9), red)
p.add(rect(49, 43, 6, 6), red)
p.add(rect(43.6, 45, 3.4, 4), lamp)
p.add(rect(55.6, 50, 10, 7), blue)
p.add(rect(67, 50, 10, 7), gold)
for xx in (45, 51, 58, 63, 69.4, 74.6):
    p.add(circ(xx, 57.4, 1.9), beam)
p.dec(line([54, 54, 55.6, 54], 0.6), "#3B3340")
p.dec(line([65.6, 54, 67, 54], 0.6), "#3B3340")
p.add(ell(45, 40.6, 2.4, 1.6), white)
p.add(ell(42.4, 37, 2, 1.4), white)
# the rocking horse, and the elf painting it
rocking_horse(p, 24, 73, 1.0, cream, orange, red, teal)
cP = {"skin": skins[0], "hair": hairs[0], "blush": "#E88A9A", "shirt": red, "pants": green, "shoe": shoe}
elf(p, 11.5, 61, 0.8, cP, green, white, green + 1, beam, gold, hair="pigtails", arms=("down", "out"), tilt=-1)
p.dec(line([23.6, 69.6, 27.8, 68.2], 0.9), "#8A5A3C")
p.dec(ell(28.8, 67.9, 1.6, 1.1, -20), "#B77BF0")
# the elf carrying a present, and a teddy waiting on the floor
cG = {"skin": skins[1], "hair": hairs[2], "blush": "#B0606A", "shirt": green, "pants": red, "shoe": shoe}
elf(p, 89, 60, 0.8, cG, red, white, red, beam, gold, hair="braids", arms=("front", "front"), tilt=1)
wrapped(p, 83, 73, 12, 9, purple, gold, 2.2)
TX, TY = 60, 85
for sx in (-1, 1):
    p.add(circ(TX + sx * 5.4, TY - 3, 2.4), teddy)
    p.add(ell(TX + sx * 4.6, TY + 10, 3.6, 2.6), teddy)
p.add(ell(TX, TY + 7, 6.4, 5.8), teddy)
p.add(ell(TX, TY + 8, 3.6, 3.4), teddy + 1)
for sx in (-1, 1):
    p.add(ell(TX + sx * 6.4, TY + 6, 2.2, 3.6, sx * 20), teddy)
p.add(circ(TX, TY, 5.2), teddy)
p.add(ell(TX, TY + 2, 2.6, 1.8), teddy + 1)
p.dec(circ(TX - 1.8, TY - 1, 0.6), INK)
p.dec(circ(TX + 1.8, TY - 1, 0.6), INK)
p.dec(circ(TX, TY + 1.4, 0.7), INK)
p.add(polyp([(TX - 4.6, TY + 3.6), (TX, TY + 5.6), (TX + 4.6, TY + 3.6), (TX + 4.6, TY + 7.8), (TX, TY + 5.6), (TX - 4.6, TY + 7.8)]), red)
pics.append(p)


# ---------- Christmas Village ----------
p = Pic("christmas-village", "Christmas Village", 6, 6.0, 800)
sky = p.pal("#2F3A7E", "#45509A", "#6A60AE", "#9A72B8", "#D08EB4", "#F3AE9E")
hill = p.pal("#C9D3EE", "#DDE4F6")
white = p.pal("#FFFFFF")
snow2 = p.pal("#E4EBF8")
walls = [p.pal(c) for c in ["#F2C9A0", "#9FC6E8", "#F4A9A0", "#B8DDB0", "#E8D58C"]]
stonec = p.pal("#C9C4D6", "#ADA7C0")
roof = p.pal("#7A4A3A", "#5E3A44")
lit = p.pal("#FFD66B")
door = p.pal("#6B4F8F")
tree = p.pal("#2E8049", "#3FA35B")
far = p.pal("#5C7FA8")
gold = p.pal("#FFC94A")
red = p.pal("#E8384F")
blue = p.pal("#58A6E8")
pink = p.pal("#FF8FB8")
ice = p.pal("#BFE4F5", "#9FD0EC")
lampc = p.pal("#3B3340")
skins = [p.pal(c) for c in ["#F9DCC4", "#C68E5E", "#5E3B26"]]
hairs = [p.pal(c) for c in ["#C0582E", "#2B2A33"]]
green = p.pal("#57C785")
purple = p.pal("#B77BF0")
p.add(rect(0, 0, 100, 60), band=bline(sky, 6, 0, 0, 0, 44, 0.03))
for x, y, R in [(8, 8, 2.8), (30, 12, 2.4), (42, 4, 2.6), (64, 6, 2.4), (76, 14, 2.4), (94, 6, 2.8), (58, 20, 2.2), (34, 26, 2.2)]:
    p.add(sparkle(x, y, R, R * 0.38), gold)
p.add(circ(86, 26, 5), white)
p.add(blob([(-4, 46), (14, 39), (32, 43), (50, 38), (70, 42), (88, 37), (104, 41), (104, 60), (-4, 60)], 5), hill)
for x, y, h in [(31, 44, 7), (35, 45, 5.6), (66, 43, 7), (70.4, 44, 5.4)]:
    p.add(polyp([(x - h * 0.34, y), (x, y - h), (x + h * 0.34, y)]), far)
p.add(blob([(-4, 50), (20, 45), (45, 48), (70, 44), (104, 47), (104, 62), (-4, 62)], 5), hill + 1)


def house(x, w, top, peak, wall, chimney=None, door_at=None, wins=2):
    """A house from x to x + w, walls from top down to 74, roof peak at peak, snow on the roof."""
    p.add(rect(x, top, w, 74 - top), wall)
    run = w / 2 + 1.6
    if chimney is not None:
        c0 = x + w * chimney
        ry = peak + abs(c0 + 1.8 - (x + w / 2)) / run * (top + 1 - peak)
        p.add(rect(c0, ry - 6, 3.8, 7), stonec + 1)
        p.add(blob([(c0 - 0.5, ry - 5.6), (c0 + 1, ry - 7.4), (c0 + 3.2, ry - 6.8), (c0 + 4.3, ry - 5.4), (c0 + 1.9, ry - 4.6)], 3), white)
    p.add(polyp([(x - 1.6, top + 1), (x + w / 2, peak), (x + w + 1.6, top + 1)]), roof)
    edge = 2 / (top + 1 - peak) * run
    p.add(polyp([(x - 1.6 + edge, top - 1), (x + w / 2, peak - 0.9), (x + w + 1.6 - edge, top - 1), (x + w * 0.78, top + 0.4),
                 (x + w * 0.6, top - 1.4), (x + w * 0.4, top + 0.6), (x + w * 0.2, top - 0.8)]), white)
    for k in range(wins):
        wx = x + w * (k + 0.5) / wins - 2.4
        p.add(rect(wx, top + 3.4, 4.8, 5.2), lit)
        p.dec(line([wx + 2.4, top + 3.4, wx + 2.4, top + 8.6], 0.45), "#7A4A3A")
        p.dec(line([wx, top + 6, wx + 4.8, top + 6], 0.45), "#7A4A3A")
    if door_at is not None:
        p.add(rect(x + door_at, top + 14, 5, 74 - top - 14), door)
        p.add(circ(x + door_at + 2.5, top + 14, 2.5), door)


# the houses round the square, one behind the other
house(26, 16, 50, 39, walls[0], chimney=0.12, wins=2)
house(40, 15, 47, 37, walls[3], chimney=0.7, wins=2)
house(55, 15, 48, 38, walls[4], wins=2)
house(69, 15, 46, 36, walls[2], chimney=0.68, door_at=5, wins=1)
house(84, 17, 49, 39, walls[1], door_at=6, wins=2)
# the church on the left
p.add(rect(2, 44, 27, 30), stonec)
p.add(polyp([(0.4, 45), (15.5, 33), (30.6, 45)]), roof + 1)
p.add(polyp([(3, 43.2), (15.5, 32.4), (28, 43.2), (22, 42.4), (15.5, 44), (9, 42.2)]), white)
p.add(rect(10, 20, 11, 54), stonec + 1)
p.add(polyp([(8.6, 21), (15.5, 2), (22.4, 21)]), roof + 1)
p.add(polyp([(10.4, 16), (15.5, 2.6), (20.6, 16), (18, 14), (15.5, 16.6), (13, 14)]), white)
p.add(circ(15.5, 27, 3.4), lit)
p.dec(line([15.5, 23.6, 15.5, 30.4], 0.45), "#7A4A3A")
p.dec(line([12.1, 27, 18.9, 27], 0.45), "#7A4A3A")
p.add(rect(12.6, 60, 5.8, 14), door)
p.add(circ(15.5, 60, 2.9), door)
for xx in (4.4, 23.6):
    p.add(rect(xx, 52, 3, 7), lit)
    p.add(circ(xx + 1.5, 52, 1.5), lit)
p.add(rect(14.1, 36, 2.8, 10), lit)
p.add(circ(15.5, 36, 1.4), lit)
# the square: snow, lamp posts and strings of lights
p.add(blob([(-4, 72), (20, 70), (50, 72.5), (80, 70), (104, 72), (104, 104), (-4, 104)], 4), snow2)
bulbs = [red, gold, blue, pink, green]
k = 0
for seg in [[(29, 48), (35, 52), (41, 49.4)], [(70, 49), (77, 53), (84.4, 50)], [(85, 51), (92, 55), (100, 52)]]:
    p.dec(curve(seg, 0.4), "#3B3340")
    for (x, y) in smooth(seg, False, 3)[1:-1:2]:
        p.add(circ(x, y + 1.6, 1.3), bulbs[k % len(bulbs)])
        k += 1
for x in (5, 95):
    p.add(rect(x - 0.8, 58, 1.6, 16), lampc)
    p.add(polyp([(x - 2.8, 58), (x, 54), (x + 2.8, 58)]), lampc)
    p.add(rect(x - 2.2, 58, 4.4, 4.4), lit)
    p.add(rect(x - 2.6, 73, 5.2, 2), lampc)
# the big tree, lit up
TX = 52
for k, (top, bottom, hw) in enumerate([(42, 72, 17), (28, 52, 13), (15, 36, 9)]):
    sh = polyp([(TX, top), (TX + hw, bottom), (TX - hw, bottom)])
    p.add(sh, tree + k % 2)
    p.add(curve([(TX - hw * 0.7, bottom - (bottom - top) * 0.25), (TX, bottom - (bottom - top) * 0.06), (TX + hw * 0.7, bottom - (bottom - top) * 0.3)], 1.6), gold,
          inside=sh)
for x, y, c in [(44, 64, red), (57, 62, blue), (52, 57, pink), (41.5, 68.5, gold), (61, 64.6, red), (48, 47.6, gold), (57, 46.6, red),
                (52, 42, blue), (49, 33, pink), (55.4, 32, gold), (52, 26, red)]:
    p.add(circ(x, y, 1.7), c)
p.add(rstar(TX, 13, 5, 2.3), gold)
for x, y, w, h, b, r in [(39, 68.4, 7.4, 6, red, gold), (58, 68, 8, 6.4, purple, white)]:
    wrapped(p, x, y, w, h, b, r, 1.8)
# the frozen pond, with children skating
p.add(ell(50, 89, 44, 10.5), ice)
p.add(ell(50, 89.6, 36, 7.2), ice + 1)
for x, y in [(16, 88), (84, 90), (40, 95), (62, 94)]:
    p.dec(curve([(x - 5, y), (x, y - 0.8), (x + 5, y)], 0.45), "#FFFFFF")
kids = [
    (22, 65, {"skin": skins[0], "hair": hairs[0], "blush": "#E88A9A", "shirt": red, "pants": blue, "shoe": white}, "pigtails", ("out", "out"), "run", gold),
    (50, 66, {"skin": skins[2], "hair": hairs[1], "blush": "#B0606A", "shirt": green, "pants": purple, "shoe": white}, "puff", ("cheer", "out"), "stand", red),
    (78, 65, {"skin": skins[1], "hair": hairs[1], "blush": "#B0606A", "shirt": blue, "pants": red, "shoe": white}, "short", ("wave", "out"), "kick", green),
]
for x, y, c, hair, arms, legs, scarf in kids:
    kid(p, x, y, 0.62, c, hair=hair, outfit="trousers", arms=arms, legs=legs)
    p.add(tube([(x - 4.6, y + 5.6), (x, y + 6.6), (x + 4.6, y + 5.6)], [2.6, 2.6, 2.6])[0], scarf)
# snow falling
rnd = random.Random(21)
for _ in range(40):
    x, y = rnd.uniform(2, 98), rnd.uniform(2, 70)
    p.dec(circ(x, y, rnd.choice([0.5, 0.6, 0.7])), "#FFFFFF")
pics.append(p)
