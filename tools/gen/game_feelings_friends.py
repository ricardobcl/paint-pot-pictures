"""Art for Feelings Friends (games/feelings-friends.js), and the patients of Teddy Clinic (games/teddy-clinic.js).

The friends are the Bakery's customers (tools/gen/game_bakery.py) with their eyes, cheeks and mouth left off, plus a
toy teddy and a puppy: the games draw each face themselves, so it can be happy, sad, angry or scared, poorly or
blank. Each keeps the Bakery's 100 x 100 box, head round (50, 46) of radius 23, eyes 9.5 either side of the middle at
the height listed in the games' EYE_Y, and paws at (33, 93) and (67, 93).

The rest are the things that happen in Feelings Friends' little scenes (a block tower, a paint pot, a storm cloud)
and the pictures of what she can do to help (a hug, holding hands, a high five, a song, a calm balloon).
"""
import math
from shapes import *
import game_bakery as bk

INK = "#2A2340"
WHITE = "#FFFFFF"

art = []


def pals(a, *hexes):
    """Add the colors and return their paint numbers, one per color."""
    start = a.pal(*hexes)
    return tuple(range(start, start + len(hexes)))


def rrect(x, y, w, h, r, n=5):
    """A rectangle with rounded corners, as a polygon."""
    pts = arc(x + w - r, y + r, r, r, -90, 0, n) + arc(x + w - r, y + h - r, r, r, 0, 90, n)
    pts += arc(x + r, y + h - r, r, r, 90, 180, n) + arc(x + r, y + r, r, r, 180, 270, n)
    return polyp(pts)


# ---------- the friends: the Bakery's customers, their faces left to the games (only the nose stays) ----------
def faceless(kind, name):
    def nose_only(a, happy, eye_y=44, gap=9.5, nose=None, muzzle=None):
        if nose:
            a.dec(ell(50, eye_y + 7.2, 2.8, 2), nose)
    face, made = bk.face, bk.art
    bk.face, bk.art = nose_only, []
    try:
        bk.customer(kind, True)   # happy: the princess's lashes are only drawn on her plain face
        a = bk.art[0]
    finally:
        bk.face, bk.art = face, made
    a.d["id"], a.d["name"] = "friend-" + kind, name
    art.append(a)


for kind, name in (("bunny", "Bunny"), ("bear", "Bear"), ("cat", "Kitten"), ("fox", "Fox"), ("princess", "Princess"),
                   ("unicorn", "Unicorn"), ("dragon", "Little dragon")):
    faceless(kind, name)

# ---------- a teddy: a toy bear with a patch on one ear, a stitched muzzle and a bow tie ----------
a = Art("friend-teddy", "Teddy")
fur, fur2, muzzle, ear, patch, bow, bow2 = pals(a, "#D9A066", "#F3D3A6", "#FBEBD2", "#C98B4E", "#8FC7FF", "#EF3E5C", "#C92A48")
a.add(blob([(18, 104), (20, 82), (32, 70), (50, 67), (68, 70), (80, 82), (82, 104)]), fur)
a.add(ell(50, 92, 15, 12), fur2)
a.add(ell(33, 93, 10, 7.5), fur)
a.add(ell(67, 93, 10, 7.5), fur)
for x in (33, 67):
    a.dec(ell(x, 94.5, 4.6, 2.8), "#C98B4E")
a.add(circ(30, 26, 9), fur)
a.add(circ(70, 26, 9), fur)
a.add(circ(30, 26, 4.6), ear)
a.add(rrect(64.5, 20.5, 11, 11, 2), patch)
for t in range(4):
    x = 65.5 + t * 3
    a.dec(line([x, 19.4, x, 21.6], 0.7), INK)
a.add(circ(50, 46, 23), fur)
a.add(ell(50, 55, 9.5, 7), muzzle)
a.dec(line([50, 52.2, 50, 57.5], 0.9), "#8E5A2C")
a.add(poly(50, 68, 39, 63, 39, 73), bow)
a.add(poly(50, 68, 61, 63, 61, 73), bow)
a.add(circ(50, 68, 3.2), bow2)
a.dec(ell(50, 50.2, 3.2, 2.3), "#5A3520")
art.append(a)

# ---------- a puppy: floppy ears, a patch round one eye, a big nose ----------
a = Art("friend-puppy", "Puppy")
coat, ears, spot, snout, sweater, trim = pals(a, "#FFF6EA", "#A86F3A", "#E2B07A", "#FFFFFF", "#FF9F6B", "#F07A3F")
bk.body(a, sweater, trim, coat, "#F2D6BC")
a.add(ell(28, 46, 8.5, 17, 18), ears)
a.add(ell(72, 46, 8.5, 17, -18), ears)
a.add(circ(50, 46, 22.5), coat)
a.add(ell(59.5, 42.5, 7.5, 7), spot, inside=circ(50, 46, 22.5))
a.add(ell(50, 56, 10.5, 7.5), snout)
a.dec(ell(50, 51.5, 3.8, 2.7), "#2A2340")
a.dec(ell(48.8, 50.8, 1.2, 0.7), "#FFFFFF")
art.append(a)


# ---------- toy blocks: one each in red, yellow and blue, and a tower of them ----------
def block(a, x, y, s, c, c2, sym, deg=0):
    """A wooden toy block, s wide, its top left at (x, y), with a heart, star or circle on its face."""
    pts = turn([(x, y), (x + s, y), (x + s, y + s), (x, y + s)], x + s / 2, y + s / 2, deg)
    a.add(polyp(pts), c)
    cx, cy = x + s / 2, y + s / 2
    if sym == "heart":
        a.dec(heart(cx, cy + s * 0.04, s * 0.5, deg=deg), c2)
    elif sym == "star":
        a.dec(rstar(cx, cy + s * 0.03, s * 0.3, s * 0.13, deg), c2)
    else:
        a.dec(circ(cx, cy, s * 0.22), c2)


BLOCKS = (("red", "#EF3E5C", "#FFD447", "heart"), ("yellow", "#FFD447", "#FF8A33", "star"), ("blue", "#4BA6E6", "#FFFFFF", "circle"))
for name, c, c2, sym in BLOCKS:
    a = Art("block-" + name, name.title() + " block")
    (cc,) = pals(a, c)
    block(a, 12, 12, 76, cc, c2, sym)
    art.append(a)

a = Art("tower", "Block tower")
cs = pals(a, *(b[1] for b in BLOCKS))
for i, (name, c, c2, sym) in enumerate(BLOCKS):
    block(a, 30 + (i - 1) * 2.5, 70 - i * 32, 30, cs[i], c2, sym, (-4, 3, -2)[i])
art.append(a)

# ---------- splats and puddles: a dropped ice cream's, and melted snow's ----------
for id_, name, c1, c2 in (("splat", "Ice cream splat", "#FF9FC6", "#FFD0E3"), ("puddle", "Puddle", "#9FD3F7", "#D2ECFC")):
    a = Art(id_, name, 100, 50)
    p1, p2 = pals(a, c1, c2)
    a.add(blob([(6, 30), (14, 18), (30, 14), (44, 18), (58, 10), (76, 13), (94, 24), (90, 37), (72, 44), (52, 41), (34, 46), (14, 41)], 4), p1)
    a.add(ell(50, 29, 24, 7), p2)
    a.dec(ell(28, 22, 6, 2.4, -10), "#FFFFFFCC")
    art.append(a)


# ---------- clouds: a grey rain cloud, and a storm cloud with a lightning bolt ----------
def cloud(a, c, x=50, y=48, s=1.0):
    a.add(ell(x, y + 14 * s, 40 * s, 14 * s), c)
    a.add(circ(x - 22 * s, y + 6 * s, 15 * s), c)
    a.add(circ(x - 2 * s, y - 6 * s, 22 * s), c)
    a.add(circ(x + 21 * s, y + 3 * s, 16 * s), c)


a = Art("raincloud", "Rain cloud", 100, 80)
(grey,) = pals(a, "#B7C3D6")
cloud(a, grey)
a.dec(ell(40, 34, 9, 4, -20), "#FFFFFF88")
art.append(a)

a = Art("storm", "Storm cloud", 100, 100)
bolt, dark = pals(a, "#FFD447", "#7D879E")
a.add(polyp([(52, 52), (40, 76), (50, 76), (42, 98), (64, 68), (53, 68), (60, 52)]), bolt)
cloud(a, dark, 50, 36, 1.0)
a.dec(ell(40, 22, 9, 4, -20), "#FFFFFF55")
art.append(a)

# ---------- painting: an easel with a sunny picture, a spill of paint for it, and the paint pot that tips ----------
a = Art("easel", "Easel")
wood, wood2, paper, sun, sky, grass = pals(a, "#C98B4E", "#A86F3A", "#FFFFFF", "#FFD447", "#BFE6FF", "#8ED46B")
a.add(line([30, 98, 46, 10], 5), wood)
a.add(line([70, 98, 54, 10], 5), wood)
a.add(line([50, 30, 50, 98], 4.5), wood2)
a.add(rect(18, 68, 64, 6), wood)
a.add(rect(20, 14, 60, 54), paper)
a.add(rect(23, 17, 54, 30), sky)
a.add(rect(23, 47, 54, 18), grass)
a.add(circ(64, 29, 7), sun)
a.dec(heart(38, 40, 14), "#FF6FA0")
art.append(a)

a = Art("spill", "Spilled paint", 100, 100)
(blue,) = pals(a, "#5B6BEA")
a.add(blob([(24, 16), (40, 20), (52, 12), (66, 22), (78, 18), (76, 36), (82, 52), (70, 58), (72, 72), (56, 66), (46, 78), (38, 64), (22, 70), (26, 52),
            (16, 40), (28, 32)], 4), blue)
a.add(circ(86, 70, 4), blue)
a.add(circ(14, 26, 3), blue)
a.dec(ell(40, 30, 7, 3, -25), "#FFFFFF66")
art.append(a)

a = Art("pot", "Paint pot")
tin, tin2, paint, label = pals(a, "#DCE4F2", "#B8C4D8", "#5B6BEA", "#FFFFFF")
a.add(polyp([(22, 30), (78, 30), (72, 92), (28, 92)]), tin)
a.add(ell(50, 30, 28, 8), paint)
a.add(ell(50, 92, 22, 5), tin2)
a.add(rect(31, 52, 38, 22), label)
a.dec(heart(50, 63, 14), "#5B6BEA")
a.add(curve([(22, 30), (50, 4), (78, 30)], 2.6), tin2)
art.append(a)

# ---------- pictures of things that help ----------
# A night light: a little moon lamp, glowing
a = Art("lamp", "Night light")
glow, moon, base, base2 = pals(a, "#FFF3B0", "#FFD447", "#8FC7FF", "#5BA8E8")
a.add(circ(50, 42, 34), glow)
a.add(polyp(arc(50, 42, 22, 22, 60, 300, 20) + arc(60, 36, 18, 18, 280, 80, 20)), moon)
a.dec(circ(42, 36, 2.6), "#F2B800")
a.dec(circ(38, 52, 1.8), "#F2B800")
a.add(rrect(34, 76, 32, 18, 5), base)
a.add(rect(30, 90, 40, 6), base2)
a.dec(star(74, 20, 5, 2), "#FFFFFF")
art.append(a)

# An umbrella, open
a = Art("umbrella", "Umbrella")
red, white, handle = pals(a, "#EF3E5C", "#FFFFFF", "#A86F3A")
a.add(curve([(50, 46), (50, 82), (54, 90), (61, 88), (62, 82)], 4), handle)
canopy = polyp(arc(50, 48, 44, 38, 180, 360, 24) + [(83, 48), (72, 42), (61, 48), (50, 42), (39, 48), (28, 42), (17, 48)])
a.add(canopy, red)
a.add(polyp([(50, 10), (36, 47), (50, 42), (64, 47)]), white, inside=canopy)
a.add(circ(50, 9, 3.2), handle)
art.append(a)

# A hug: a big heart with two arms wrapped round it
a = Art("hug", "A hug")
pink, arm = pals(a, "#FF6FA0", "#F5C9A0")
a.add(heart(50, 48, 70), pink)
a.add(curve([(4, 34), (12, 62), (32, 74), (54, 66)], 13), arm)
a.add(circ(56, 64, 8.5), arm)
a.add(curve([(96, 34), (88, 62), (68, 74), (46, 78)], 13), arm)
a.add(circ(44, 77, 8.5), arm)
a.dec(ell(32, 30, 7, 3.5, -30), "#FFFFFF88")
art.append(a)

# Holding hands: two arms from either side, their hands clasped, and a small heart above
a = Art("hands", "Holding hands")
arm1, arm2, sl1, sl2, hrt = pals(a, "#F5C9A0", "#B87A4B", "#8FC7FF", "#FFB3D0", "#FF6FA0")
a.add(curve([(0, 82), (24, 72), (44, 64)], 13), sl1)
a.add(curve([(100, 82), (76, 72), (56, 64)], 13), sl2)
a.add(curve([(22, 72), (40, 64), (52, 62)], 11), arm1)
a.add(curve([(78, 72), (60, 64), (48, 62)], 11), arm2)
a.add(circ(56, 61, 9.5), arm1)
a.add(ell(46, 60, 9, 8.5), arm2)
a.dec(line([42, 54, 46, 66], 1.3), "#7A4A2A")
a.add(heart(50, 26, 30), hrt)
art.append(a)

# A high five: two open hands meeting, with a burst between them
a = Art("highfive", "High five")
burst, h1, h2 = pals(a, "#FFD447", "#F5C9A0", "#B87A4B")
a.add(rstar(50, 30, 24, 12, 0, 3), burst)


def hand(a, cx, cy, deg, c):
    palm = turn([(cx - 11, cy - 4), (cx + 11, cy - 4), (cx + 12, cy + 16), (cx - 12, cy + 16)], cx, cy, deg)
    a.add(blob(palm, 4), c)
    for k, (dx, h) in enumerate(((-9, 15), (-3, 19), (3, 19), (9, 15))):
        x0, y0 = turn([(cx + dx, cy)], cx, cy, deg)[0]
        x1, y1 = turn([(cx + dx * 1.15, cy - h)], cx, cy, deg)[0]
        a.add(line([x0, y0, x1, y1], 6.5), c)
    side = 1 if deg < 0 else -1   # the thumb on the outer side
    tx, ty = turn([(cx + 10 * side, cy + 6)], cx, cy, deg)[0]
    ux, uy = turn([(cx + 19 * side, cy - 2)], cx, cy, deg)[0]
    a.add(line([tx, ty, ux, uy], 6.5), c)


hand(a, 30, 56, 25, h1)
hand(a, 70, 56, -25, h2)
art.append(a)

# Music: notes to sing or dance to
a = Art("notes", "A song")
n1, n2 = pals(a, "#8E5CE6", "#FF6FA0")
a.add(polyp([(36, 22), (78, 12), (78, 22), (36, 32)]), n1)
a.add(rect(34, 24, 5, 52), n1)
a.add(rect(74, 14, 5, 52), n1)
a.add(ell(28, 78, 11, 8.5, -20), n1)
a.add(ell(68, 68, 11, 8.5, -20), n1)
a.add(rect(18, 40, 4, 34), n2)
a.add(ell(13, 76, 7, 5.5, -20), n2)
art.append(a)

# The calm balloon: a big round soft balloon, to breathe along with
a = Art("breath", "Calm balloon")
bl, bl2, knot = pals(a, "#8FD3FF", "#C9EBFF", "#5BB4E8")
a.add(curve([(50, 84), (46, 90), (54, 95), (50, 100)], 1.8), knot)
a.add(poly(45, 86, 55, 86, 50, 78), knot)
a.add(circ(50, 44, 38), bl)
a.add(ell(50, 50, 28, 26), bl2, inside=circ(50, 44, 38))
a.add(ell(50, 46, 30, 30), bl, inside=circ(50, 44, 38))
a.dec(ell(34, 26, 9, 5, -35), "#FFFFFFCC")
art.append(a)

# Sharing: one cup of ice cream with two spoons
a = Art("sundae", "Ice cream to share")
cup, cup2, s1, s2, cherry, spoon = pals(a, "#8FC7FF", "#5BA8E8", "#FFC2DE", "#FFF1C2", "#EF3E5C", "#DCE4F2")
a.add(line([22, 20, 38, 50], 5), spoon)
a.add(ell(20, 17, 5, 7, -30), spoon)
a.add(line([78, 20, 62, 50], 5), spoon)
a.add(ell(80, 17, 5, 7, 30), spoon)
a.add(circ(38, 52, 16), s1)
a.add(circ(62, 52, 16), s2)
a.add(circ(52, 34, 7), cherry)
a.add(polyp([(14, 58), (86, 58), (74, 84), (26, 84)]), cup)
a.add(rect(40, 84, 20, 8), cup2)
a.add(ell(50, 94, 20, 5), cup2)
a.dec(ell(50, 66, 30, 2.4), "#FFFFFF88")
art.append(a)

# A clean sheet of paper and a brush, to paint again
a = Art("paper", "New paper")
sheet, handle, tip, dab = pals(a, "#FFFFFF", "#C98B4E", "#5B6BEA", "#FFD447")
a.add(polyp(turn([(16, 14), (78, 14), (78, 90), (16, 90)], 47, 52, -6)), sheet)
a.add(line([62, 82, 88, 30], 7), handle)
a.add(polyp([(58, 84), (64, 88), (58, 98), (52, 92)]), tip)
a.add(circ(34, 40, 9), dab)
art.append(a)
