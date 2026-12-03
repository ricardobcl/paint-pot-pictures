"""Families shelf: a mom and baby, a dad and child, grandparents on a bench, a family photo, a wall of family
portraits and a big family on the steps of their house."""
import math
from shapes import *
from royal import INK

pics = []
MOUTH = "#9E3B4A"

# ---------- people ----------
# A person's head is a circle of radius r centred on (x, y); their hair, body and face are placed in units of r.

def features(p, x, y, r, blush="#F4A3A8", glasses=None, eyes="open", tilt=0):
    """Dot eyes, a smile and blush for the face at (x, y), all drawn as details (deco)."""
    lw = max(0.3, 0.075 * r)
    for sx in (-1, 1):
        ex, ey = x + sx * 0.36 * r, y - 0.02 * r + sx * tilt * r
        if eyes == "closed":
            p.dec(line(flat(arc(ex, ey + 0.06 * r, 0.15 * r, 0.12 * r, 200, 340, 6)), lw), INK)
        else:
            p.dec(ell(ex, ey, 0.11 * r, 0.15 * r), INK)
            p.dec(circ(ex - 0.04 * r, ey - 0.05 * r, 0.045 * r), "#FFFFFF")
        if blush:
            p.dec(ell(x + sx * 0.62 * r, y + 0.3 * r + sx * tilt * r, 0.17 * r, 0.11 * r), blush)
        if glasses:
            p.dec({"ring": [ex, ey, 0.25 * r, 0.06 * r]}, glasses)
    if glasses:
        p.dec(line([x - 0.11 * r, y - 0.04 * r, x + 0.11 * r, y - 0.04 * r], 0.06 * r), glasses)
    p.dec(line(flat(arc(x, y + 0.3 * r, 0.26 * r, 0.2 * r, 20, 160, 8)), lw), MOUTH)

def mustache(p, x, y, r, col):
    for sx in (-1, 1):
        p.dec(ell(x + sx * 0.17 * r, y + 0.24 * r, 0.19 * r, 0.085 * r, -sx * 12), col)

def hair_back(p, x, y, r, style, c):
    """The hair that sits behind the face: long hair, a bob, curls, puffs, buns and ponytails."""
    P = lambda pts: [(x + a * r, y + b * r) for a, b in pts]
    if style == "long":
        p.add(blob(P([(-1.1, -0.45), (-0.75, -1.0), (0, -1.15), (0.75, -1.0), (1.1, -0.45), (1.2, 0.5), (1.4, 1.45), (0.95, 1.75),
                      (0.5, 1.2), (-0.5, 1.2), (-0.95, 1.75), (-1.4, 1.45), (-1.2, 0.5)])), c)
    elif style == "bob":
        p.add(blob(P([(-1.1, -0.45), (-0.75, -1.0), (0, -1.15), (0.75, -1.0), (1.1, -0.45), (1.18, 0.35), (1.15, 0.75), (0.6, 0.8),
                      (-0.6, 0.8), (-1.15, 0.75), (-1.18, 0.35)])), c)
    elif style == "afro":
        p.add(circ(x, y - 0.2 * r, 1.4 * r), c)
    elif style == "curly":
        for a in range(150, 400, 25):
            cx, cy = at(x, y - 0.1 * r, 0.95 * r, a)
            p.add(circ(cx, cy, 0.42 * r), c)
    elif style == "puffs":
        for sx in (-1, 1):
            p.add(circ(x + sx * 0.95 * r, y - 0.7 * r, 0.52 * r), c)
    elif style == "bun":
        p.add(circ(x, y - 1.15 * r, 0.48 * r), c)
    elif style == "bald":
        p.add(ell(x, y + 0.02 * r, 1.22 * r, 0.6 * r), c)
    elif style == "ponytail":
        p.add(ell(x + 1.1 * r, y - 0.1 * r, 0.42 * r, 0.75 * r, -20), c)

def hair_front(p, x, y, r, style, c):
    """The hair over the forehead: a cap with a fringe, shaped to suit each style."""
    P = lambda pts: [(x + a * r, y + b * r) for a, b in pts]
    top = [(-1.04, -0.35), (-0.78, -0.86), (-0.3, -1.08), (0.3, -1.08), (0.78, -0.86), (1.04, -0.35)]
    if style == "bald":
        return
    if style in ("short", "afro", "curly", "beard"):
        fringe = [(1.0, 0.0), (0.86, -0.42), (0.45, -0.58), (0.0, -0.62), (-0.45, -0.58), (-0.86, -0.42), (-1.0, 0.0)]
    elif style == "part":
        fringe = [(1.0, 0.0), (0.88, -0.36), (0.55, -0.5), (0.2, -0.7), (-0.3, -0.45), (-0.8, -0.32), (-1.0, 0.0)]
    else:
        fringe = [(1.02, 0.15), (0.86, -0.3), (0.5, -0.4), (0.15, -0.5), (-0.25, -0.36), (-0.7, -0.42), (-0.9, -0.2), (-1.02, 0.15)]
    p.add(blob(P(top + fringe)), c)

def beard(p, x, y, r, c):
    p.add(blob([(x + a * r, y + b * r) for a, b in [(-0.98, -0.05), (-0.9, 0.45), (-0.55, 0.9), (0, 1.04), (0.55, 0.9), (0.9, 0.45),
                                                   (0.98, -0.05), (0.72, 0.24), (0.42, 0.58), (0, 0.68), (-0.42, 0.58), (-0.72, 0.24)]]), c)

def head(p, x, y, r, skin, hair, style, blush="#F4A3A8", glasses=None, eyes="open", has_beard=False, neck=True, vneck=True):
    """A whole head: hair behind, neck, face, fringe and features. Draw the body first."""
    hair_back(p, x, y, r, style, hair)
    if neck:
        p.add(rect(x - 0.32 * r, y + 0.5 * r, 0.64 * r, 0.55 * r), skin)
        if vneck:
            p.add(polyp([(x - 0.36 * r, y + 0.86 * r), (x + 0.36 * r, y + 0.86 * r), (x, y + 1.38 * r)]), skin)
    p.add(circ(x, y, r), skin)
    if has_beard:
        beard(p, x, y, r, hair)
    hair_front(p, x, y, r, style, hair)
    features(p, x, y, r, blush, glasses, eyes)

def shoulders(p, x, y, r, shirt, w=1.55, bottom=3.4):
    """A body seen from the chest up, below the head at (x, y): rounded shoulders w*r out from the middle."""
    P = lambda pts: [(x + a * r, y + b * r) for a, b in pts]
    p.add(blob(P([(-w, bottom), (-w, 1.7), (-w * 0.82, 1.14), (-0.5, 0.9), (0.5, 0.9), (w * 0.82, 1.14), (w, 1.7), (w, bottom)]), 4), shirt)

def bust(p, x, y, r, skin, hair, style, shirt, w=1.55, bottom=3.4, **kw):
    shoulders(p, x, y, r, shirt, w, bottom)
    head(p, x, y, r, skin, hair, style, **kw)


# ---------- Mom and Baby ----------
p = Pic("mom-and-baby", "Mom and Baby", 1, 20, 240)
bg = p.pal("#FFE6EE")
skin = p.pal("#C68E5E")
bskin = p.pal("#F2C9A5")
hair = p.pal("#3A271C")
top = p.pal("#5EC4B6")
blanket = p.pal("#FFD84D")
pink = p.pal("#FF8FB8")
p.add(rect(0, 0, 100, 100), bg)
for x, y, s in [(12, 13, 15), (88, 12, 13), (90, 38, 10), (9, 82, 11)]:
    p.add(heart(x, y, s), pink)
# mom
shoulders(p, 38, 40, 20, top, w=1.8, bottom=4)
hair_back(p, 38, 40, 20, "long", hair)
p.add(rect(38 - 6.4, 50, 12.8, 11), skin)
p.add(polyp([(38 - 7.2, 57.2), (38 + 7.2, 57.2), (38, 67.6)]), skin)
p.add(circ(38, 40, 20), skin)
hair_front(p, 38, 40, 20, "part", hair)
# the baby in a blanket, held in mom's arm
p.add(blob([(52, 70), (60, 64), (76, 62), (90, 66), (98, 78), (98, 101), (52, 101), (48, 86)]), blanket)
for x, y, s in [(62, 84, 9), (80, 80, 9)]:
    p.add(heart(x, y, s), pink)
# mom's arm under the blanket, her hand curled round its side
p.add(curve([(30, 98), (55, 96), (78, 95), (92, 90)], 9), top)
hand = [(88, 90), (86.5, 84), (88.5, 78), (91.5, 73), (95, 72.5), (96.5, 76), (96, 84), (94, 91)]
p.add(blob(hand), skin)
for k, (x, y) in enumerate([(87.8, 79.5), (88.2, 84), (88.8, 88.2)]):
    p.dec(line([x, y, x + 3.4, y - 0.2], 0.55), "#7A4A2E")
p.add(circ(69, 58, 14), bskin)
p.add(blob([(55, 53), (58, 45), (65, 41.5), (73, 41.5), (80, 45), (83, 52), (76, 50.5), (69, 50), (62, 50.5)]), pink)
p.add(circ(69, 40, 4.5), pink)
features(p, 38, 40, 20, "#B8616E")
features(p, 69, 58, 14, "#F29AA6")
pics.append(p)

# ---------- Dad and Me ----------
p = Pic("dad-and-me", "Dad and Me", 2, 18, 240)
sky = p.pal("#BFE6FF")
yel = p.pal("#FFD84D")
grass = p.pal("#8ED081")
shirt = p.pal("#FF7A59")
dskin = p.pal("#71452A")
kskin = p.pal("#A87450")
black = p.pal("#241A14")
purple = p.pal("#A77BF0")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(87, 14, 9), yel)
p.add(ell(18, 104, 52, 30), grass)
p.add(ell(85, 100, 46, 24), grass)
for x, y, c in [(9, 82, purple), (8, 96, yel), (92, 97, yel), (91, 83, purple)]:
    flower(p, x, y, 3.2, 3.6, [c], yel if c == purple else purple, 2.2)
# the child's body, behind dad's head
p.add(blob([(41, 43.5), (40.5, 30.5), (43, 23.5), (50, 22), (57, 23.5), (59.5, 30.5), (59, 43.5)], 4), yel)
for sx in (-1, 1):
    p.add(line([50 + sx * 6, 26, 50 + sx * 12, 17, 50 + sx * 16.5, 8], 5), kskin)
    p.add(circ(50 + sx * 16.5, 7, 3.6), kskin)
# dad's T-shirt: broad, level shoulders and short sleeves
p.add(polyp([(28.5, 101), (27.5, 74), (26.5, 66), (29, 61.5), (35, 60), (65, 60), (71, 61.5), (73.5, 66), (72.5, 74), (71.5, 101)]), shirt)
for sx in (-1, 1):
    p.add(polyp([(50 + sx * a, b) for a, b in [(20, 60.4), (25.5, 62), (31, 71), (25, 74.5), (22, 69)]]), shirt)
# the child's legs: knees on dad's shoulders, shins hanging down in front of his chest
for sx in (-1, 1):
    p.add(line([50 + sx * 4, 57, 50 + sx * 14.5, 57.5, 50 + sx * 17, 62, 50 + sx * 17.5, 79], 6.6), purple)
    p.add(ell(50 + sx * 18.5, 84.5, 4.8, 2.9, sx * 15), black)
# his neck and collar, his head, then his arms, his hands holding the child's ankles
p.add(rect(45.5, 53, 9, 8), dskin)
p.add(blob([(41.5, 59.6), (44.5, 64.6), (50, 66.6), (55.5, 64.6), (58.5, 59.6), (54.5, 59.6), (52.5, 62.1), (50, 62.7), (47.5, 62.1),
            (45.5, 59.6)], 4), yel)
head(p, 50, 45, 11.5, dskin, black, "short", blush="#B8656E", neck=False)
for sx in (-1, 1):
    p.add(line([50 + sx * 25.5, 72, 50 + sx * 26, 85, 50 + sx * 20, 81], 5), dskin)
    p.add(circ(50 + sx * 17.5, 79.5, 3.6), dskin)
head(p, 50, 14, 8.5, kskin, black, "puffs", blush="#D27C86", neck=False)
for x, y in [(22, 18), (30, 12), (70, 30)]:
    p.dec(line(flat(arc(x - 1.6, y, 1.6, 1.1, 200, 340, 6)) + flat(arc(x + 1.6, y, 1.6, 1.1, 200, 340, 6)), 0.5), "#4E5A7A")
pics.append(p)

# ---------- Grandma and Grandpa ----------

def sitter(p, x, y, r, c, style, dress=False, **kw):
    """A person sitting and facing us, head at (x, y); their seat is about 3.3*r below it and their shoes 5.1*r below it.
    c maps skin, hair, top, sleeve, front (an open cardigan's dress, or the shirt under a vest), legs and shoes; with
    dress=True the front paint is also the skirt and the legs are bare."""
    P = lambda pts: [(x + a * r, y + b * r) for a, b in pts]
    for sx in (-1, 1):
        if dress:
            p.add(line(flat(P([(sx * 0.5, 3.6), (sx * 0.52, 4.95)])), 0.36 * r), c["skin"])
        else:
            p.add(line(flat(P([(sx * 0.52, 3.3), (sx * 0.56, 4.9)])), 0.66 * r), c["legs"])
        p.add(ell(x + sx * 0.66 * r, y + 5.08 * r, 0.48 * r, 0.26 * r), c["shoes"])
    if dress:
        p.add(blob(P([(-1.25, 2.85), (1.25, 2.85), (1.42, 3.85), (0, 4.08), (-1.42, 3.85)]), 4), c["front"])
    else:
        p.add(blob(P([(-1.2, 2.95), (1.2, 2.95), (1.26, 3.62), (-1.26, 3.62)]), 3), c["legs"])
    p.add(blob(P([(-1.2, 3.2), (-1.26, 1.4), (-1.0, 0.98), (-0.45, 0.88), (0.45, 0.88), (1.0, 0.98), (1.26, 1.4), (1.2, 3.2)]), 4), c["top"])
    if dress:
        p.add(polyp(P([(-0.36, 0.9), (0.36, 0.9), (0.42, 3.0), (-0.42, 3.0)])), c["front"])
    else:
        p.add(polyp(P([(-0.46, 0.9), (0.46, 0.9), (0, 2.1)])), c["front"])
    for sx in (-1, 1):
        p.add(curve(P([(sx * 1.0, 1.12), (sx * 1.45, 2.05), (sx * 1.22, 2.8), (sx * 0.6, 3.02)]), 0.5 * r), c["sleeve"])
        p.add(circ(x + sx * 0.42 * r, y + 3.02 * r, 0.28 * r), c["skin"])
    head(p, x, y, r, c["skin"], c["hair"], style, **kw)

def cat(p, x, y, s, body, ear, d=1):
    """A sitting cat facing us, its head at (x, y), about 22*s tall; its tail curls round to the right (d=1)."""
    p.add(curve([(x + d * 3 * s, y + 14 * s), (x + d * 8 * s, y + 15 * s), (x + d * 11 * s, y + 13.5 * s), (x + d * 12 * s, y + 10.5 * s)], 2.2 * s), body)
    p.add(ell(x, y + 9.5 * s, 5.4 * s, 6.2 * s), body)
    for sx in (-1, 1):
        p.add(polyp([(x + sx * 4.4 * s, y - 1.5 * s), (x + sx * 4.6 * s, y - 7 * s), (x + sx * 0.8 * s, y - 3.6 * s)]), body)
        p.add(polyp([(x + sx * 3.7 * s, y - 2.3 * s), (x + sx * 4 * s, y - 5.4 * s), (x + sx * 1.9 * s, y - 3.6 * s)]), ear)
    p.add(ell(x, y, 5.2 * s, 4.5 * s), body)
    for sx in (-1, 1):
        p.add(ell(x + sx * 2.4 * s, y + 15 * s, 2 * s, 1.3 * s), body)
        p.dec(ell(x + sx * 1.9 * s, y - 0.4 * s, 0.6 * s, 0.85 * s), INK)
        p.dec(circ(x + sx * 1.9 * s - 0.2 * s, y - 0.7 * s, 0.22 * s), "#FFFFFF")
        for k in (-1, 1):
            p.dec(line([x + sx * 2.4 * s, y + (1.6 + 0.3 * k) * s, x + sx * 6 * s, y + (1.3 + 1.2 * k) * s], 0.25 * s), "#7A5A3A")
    p.dec(polyp([(x - 0.7 * s, y + 0.9 * s), (x + 0.7 * s, y + 0.9 * s), (x, y + 1.6 * s)]), "#E8707A")
    p.dec(line(flat(arc(x - 0.6 * s, y + 1.7 * s, 0.6 * s, 0.5 * s, 0, 160, 5)) + flat(arc(x + 0.6 * s, y + 1.7 * s, 0.6 * s, 0.5 * s, 20, 180, 5)), 0.25 * s), INK)

p = Pic("grandparents", "Grandma and Grandpa", 3, 10.5, 480)
sky = p.pal("#CDEBFF")
grass = p.pal("#9ED98A")
wood = p.pal("#C98B55")
gray = p.pal("#D3D6DE")
gmskin = p.pal("#F9DCC4")
gpskin = p.pal("#8D5A3B")
pink = p.pal("#FF9EC0")
blue = p.pal("#6FA3E8")
ginger = p.pal("#FFB347")
slate = p.pal("#5A5A72")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 12, 7), ginger)
p.add(blob([(-2, 66), (30, 62.5), (70, 62.5), (102, 65), (102, 102), (-2, 102)], 4), grass)
# a tree on the left
p.add(rect(4.5, 26, 6, 40), wood)
for x, y, r in [(7.5, 14, 9), (1, 24, 7), (15, 22, 7.5), (8, 30, 6)]:
    p.add(circ(x, y, r), grass)
# the bench
for x in (16, 84):
    p.add(rect(x - 2.2, 32, 4.4, 54), slate)
for y in (34, 44.5):
    p.add(rect(16, y, 68, 7), wood)
p.add(rect(10, 59.5, 80, 6), wood)
for sx in (-1, 1):
    p.add(curve([(50 + sx * 34, 52), (50 + sx * 40, 53), (50 + sx * 41.5, 57), (50 + sx * 38.5, 60)], 3), slate)
# grandma and grandpa
sitter(p, 31, 27, 10, dict(skin=gmskin, hair=gray, top=pink, sleeve=pink, front=blue, shoes=slate), "bun", dress=True, glasses=INK)
sitter(p, 69, 27, 10.3, dict(skin=gpskin, hair=gray, top=blue, sleeve=gray, front=gray, legs=slate, shoes=wood), "bald",
       glasses=INK, blush="#C77C84")
mustache(p, 69, 27, 10.3, "#C3C6CF")
cat(p, 49.5, 46.5, 0.78, ginger, pink)
for x, y in [(47.9, 52), (51.1, 52), (49.5, 54.5)]:
    p.dec(line([x - 1, y, x + 1, y], 0.4), "#D9822B")
# a ball of yarn by grandma's feet
p.add(circ(15, 88, 4.5), pink)
for k in range(3):
    p.dec(line(flat(arc(15, 88 + (k - 1) * 1.6, 4, 1.2 + k * 0.5, 200, 340, 6)), 0.4), "#D06A93")
p.dec(curve([(18.5, 90), (24, 93), (28, 91)], 0.4), "#D06A93")
# flowers
for x, y, c in [(7, 74, pink), (92, 73, ginger), (40, 93, pink), (60, 94, ginger), (88, 92, pink), (6, 95, ginger), (96, 84, blue)]:
    flower(p, x, y, 2.2, 2.6, [c], ginger if c != ginger else pink, 1.5)
for x, y in [(24, 10), (30, 6), (60, 9)]:
    p.dec(line(flat(arc(x - 1.6, y, 1.6, 1.1, 200, 340, 6)) + flat(arc(x + 1.6, y, 1.6, 1.1, 200, 340, 6)), 0.45), "#4E5A7A")
pics.append(p)

# ---------- Family Photo ----------

def dog(p, x, y, s, body, ear, white, collar=None):
    """A sitting dog facing us with floppy ears, its head at (x, y), about 26*s tall."""
    p.add(ell(x, y + 11 * s, 6.6 * s, 8 * s), body)
    p.add(ell(x, y + 12 * s, 3.4 * s, 5.5 * s), white)
    for sx in (-1, 1):
        p.add(ell(x + sx * 2.8 * s, y + 18.5 * s, 2.4 * s, 1.6 * s), white)
    if collar:
        p.add(curve([(x - 4.6 * s, y + 4.8 * s), (x, y + 6.6 * s), (x + 4.6 * s, y + 4.8 * s)], 2.4 * s), collar)
    p.add(circ(x, y, 6 * s), body)
    for sx in (-1, 1):
        p.add(ell(x + sx * 6 * s, y + 1.2 * s, 2.5 * s, 5 * s, -sx * 18), ear)
    p.add(ell(x, y + 2.6 * s, 3.4 * s, 2.5 * s), white)
    p.dec(ell(x, y + 1.3 * s, 1.3 * s, 0.9 * s), INK)
    for sx in (-1, 1):
        p.dec(circ(x + sx * 2.3 * s, y - 1.4 * s, 0.75 * s), INK)
        p.dec(circ(x + sx * 2.3 * s - 0.25 * s, y - 1.7 * s, 0.28 * s), "#FFFFFF")
    p.dec(ell(x, y + 4.4 * s, 0.9 * s, 1.1 * s), "#F27C8C")
    p.dec(line(flat(arc(x - 0.9 * s, y + 3, 0.9 * s, 0.7 * s, 0, 180, 5)) + flat(arc(x + 0.9 * s, y + 3, 0.9 * s, 0.7 * s, 0, 180, 5)), 0.3 * s), INK)

p = Pic("family-photo", "Family Photo", 4, 9, 480)
wall = p.pal("#FFF1DC")
gold = p.pal("#FFCF5C", "#E3A42A")
back = p.pal("#D6E8FF", "#BCD3F7")
mskin = p.pal("#8D5A3B")
black = p.pal("#2A1F1A")
dskin = p.pal("#F9DCC4")
auburn = p.pal("#B5562E")
kskin = p.pal("#C68E5E")
brown = p.pal("#6B4226")
green = p.pal("#6CC28A")
blue = p.pal("#5B8DEF")
yel = p.pal("#FFD84D")
pink = p.pal("#FF8FB8")
tan = p.pal("#E6B67E")
dbrown = p.pal("#9C6B3F")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), wall)
for x, y in [(4, 30), (96, 30), (4, 70), (96, 70)]:
    p.add(heart(x, y, 5), pink)
# the photo's backdrop
p.add(rect(13.5, 15.5, 73, 73), band=bradial(back, 2, 50, 45, 16, 50))
# bunting across the top of the photo
p.dec(curve([(12, 19), (31, 24), (50, 26), (69, 24), (88, 19)], 0.5), "#7A6A5A")
flags = [yel, pink, green, blue]
fy = lambda fx: 19 + 7 * math.sin(math.pi * (fx - 12) / 76)
for k, fx in enumerate([18, 26.5, 72.5, 81]):
    p.add(polyp([(fx - 3.6, fy(fx - 3.6)), (fx + 3.6, fy(fx + 3.6)), (fx, fy(fx) + 6.5)]), flags[k % 4])
# mom and dad at the back
bust(p, 64, 38, 10.5, dskin, auburn, "short", blue, w=1.7, bottom=5.1, has_beard=True)
bust(p, 35, 39, 10, mskin, black, "afro", green, w=1.6, bottom=5.3, blush="#C0707A")
# the children and the dog in front
bust(p, 31, 66, 8.5, kskin, black, "curly", yel, w=1.5, bottom=3.0, blush="#D88290")
bust(p, 55, 67, 8.5, kskin, brown, "puffs", pink, w=1.45, bottom=2.9, blush="#D88290")
for x in (49.5, 55, 60.5):
    p.add(circ(x, 80, 1.6), white)
dog(p, 77.5, 65.5, 1.0, tan, dbrown, white, collar=pink)
# the frame, over the edges of the photo
for x, y, w, h in [(6, 8, 88, 5), (6, 91, 88, 5), (6, 8, 5, 88), (89, 8, 5, 88)]:
    p.add(rect(x, y, w, h), gold)
for x, y, w, h in [(11, 13, 78, 2.5), (11, 88.5, 78, 2.5), (11, 13, 2.5, 78), (86.5, 13, 2.5, 78)]:
    p.add(rect(x, y, w, h), gold + 1)
for x, y in [(6, 8), (94, 8), (6, 96), (94, 96)]:
    p.add(circ(x, y, 4.6), gold + 1)
for k in range(5):
    p.add(circ(22 + k * 14, 10.7, 1.6), gold + 1)
    p.add(circ(22 + k * 14, 93.3, 1.6), gold + 1)
    p.add(circ(8.7, 24 + k * 13, 1.6), gold + 1)
    p.add(circ(91.3, 24 + k * 13, 1.6), gold + 1)
# a bow at the top
for sx in (-1, 1):
    p.add(ell(50 + sx * 6, 6, 6, 3.6, sx * 15), pink)
    p.add(polyp([(50 + sx * 1.5, 7), (50 + sx * 6, 15), (50 + sx * 2, 14)]), pink)
p.add(circ(50, 6.5, 2.6), pink)
pics.append(p)

# ---------- Family Picture Wall ----------

class Clip:
    """Stands in for a Pic and clips everything drawn through it to one shape, such as the inside of a frame."""
    def __init__(self, p, shape):
        self.p, self.shape = p, shape
    def add(self, shape, c=None, band=None, inside=None):
        self.p.add(shape, c, band, inside or self.shape)
    def dec(self, shape, color):
        self.p.dec(dict(shape, **{"in": self.shape}), color)

p = Pic("family-wall", "Family Picture Wall", 5, 8, 600)
wall = p.pal("#FFF4E0", "#FDE3C6")
fr = dict(zip(["gold", "pink", "blue", "green", "wood", "purple"], [p.pal(c) for c in ["#FFCF5C", "#FF9EC0", "#7FB2F0", "#7DCB8A", "#B77A48", "#B48CF0"]]))
bg = [p.pal(c) for c in ["#FFF8C9", "#FFE3EE", "#DDEEFF", "#E3F6DA", "#FFEAD6", "#EEE4FF"]]
sk = [p.pal(c) for c in ["#F9DCC4", "#E8B98F", "#C68E5E", "#8D5A3B", "#5E3B26"]]
blush = ["#F4A3A8", "#EE9C98", "#D98290", "#C0707A", "#B0626A"]
black, brown, blonde, red, gray = [p.pal(c) for c in ["#2A1F1A", "#6B4226", "#F2C75C", "#C8572F", "#CFD3DB"]]
cred, orange, yel, teal, navy = [p.pal(c) for c in ["#F0605D", "#FFA24C", "#FFD84D", "#4FC1B5", "#4A63B5"]]
leaf = p.pal("#6CC28A", "#3F9555")
floor = p.pal("#A8703F")
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 100), wall)
for k in range(10):
    p.add(rect(2.5 + k * 10, 0, 5, 90), wall + 1)

def frame(kind, box, col, back):
    """A frame on the wall; returns a Clip for drawing inside it."""
    if kind == "round":
        cx, cy, r = box
        p.add(circ(cx, cy, r), col)
        inner = circ(cx, cy, r - 2.4)
    else:
        x0, y0, x1, y1 = box
        p.add(rect(x0, y0, x1 - x0, y1 - y0), col)
        inner = rect(x0 + 2.4, y0 + 2.4, x1 - x0 - 4.8, y1 - y0 - 4.8)
    p.add(inner, back)
    return Clip(p, inner)

def who(q, x, y, r, skin, hair, style, shirt, bottom=4.5, **kw):
    bust(q, x, y, r, sk[skin], hair, style, shirt, w=1.5, bottom=bottom, blush=blush[skin], **kw)

# two moms with their little girl
q = frame("rect", (4, 3, 32, 31), fr["gold"], bg[0])
who(q, 12.5, 14.5, 4.5, 0, red, "long", teal)
who(q, 23.5, 14, 4.5, 4, black, "part", cred)
who(q, 18, 23, 3.8, 2, brown, "puffs", fr["purple"])
# two dads with their son
q = frame("round", (50, 17, 14), fr["pink"], bg[1])
who(q, 44.2, 14, 4.4, 1, brown, "short", navy, has_beard=True)
who(q, 55.8, 13.5, 4.4, 3, black, "short", orange, glasses=INK)
who(q, 50, 22.5, 3.7, 0, blonde, "bob", teal)
# a mom with twins
q = frame("rect", (68, 3, 96, 31), fr["blue"], bg[2])
who(q, 82, 13.5, 4.6, 2, black, "bun", cred)
for x in (76.3, 87.7):
    who(q, x, 22.5, 3.7, 2, brown, "curly", yel)
# grandma and grandpa with their grandson
q = frame("round", (18, 48, 14), fr["green"], bg[3])
who(q, 12.4, 45, 4.4, 3, gray, "bun", fr["purple"])
who(q, 23.6, 45, 4.4, 4, gray, "bald", navy, glasses=INK)
mustache(q, 23.6, 45, 4.4, "#E6E8EE")
who(q, 18, 53.5, 3.6, 3, black, "short", cred)
# a big family
q = frame("rect", (36, 34, 64, 62), fr["wood"], bg[4])
who(q, 45.2, 42, 3.8, 2, black, "long", fr["pink"], bottom=3.3)
who(q, 54.8, 41.5, 3.8, 1, brown, "short", navy, bottom=3.3, has_beard=True)
for k, (hair, style, shirt) in enumerate([(black, "puffs", yel), (brown, "afro", teal), (black, "bob", orange), (brown, "curly", cred)]):
    who(q, 40.8 + k * 6.13, 51.5 + (0.6 if k in (0, 3) else 0), 2.75, 2 if k % 2 else 1, hair, style, shirt)
# a mom and dad with their new baby
q = frame("rect", (68, 34, 96, 62), fr["purple"], bg[5])
who(q, 76, 43.5, 4.4, 1, blonde, "long", fr["green"])
who(q, 88, 43, 4.4, 4, black, "short", orange, has_beard=True)
q.add(blob([(76, 62), (75.5, 54), (78, 50.5), (82, 49.5), (86, 50.5), (88.5, 54), (88, 62)]), white)
q.add(circ(82, 52.5, 3.4), sk[2])
features(q, 82, 52.5, 3.4, blush[2], eyes="closed")
q.dec(curve([(81.2, 49.6), (82, 48.9), (82.8, 49.4), (82.4, 50)], 0.35), "#2A1F1A")
# the shelf, with a plant, books, a cat and tulips
p.add(rect(0, 92, 100, 8), floor)
p.add(rect(0, 89.5, 100, 2.5), white)
p.add(rect(4, 80.5, 92, 3.5), fr["wood"])
for x in (14, 86):
    p.add(polyp([(x - 2.5, 84), (x + 2.5, 84), (x, 88.5)]), fr["wood"])
for k, (dx, a, L) in enumerate([(-1, -150, 9), (0, -115, 10), (0, -90, 9), (0, -65, 10), (1, -30, 9), (-1, -132, 7.5), (1, -48, 7.5)]):
    x0, y0 = 15 + dx, 72
    p.add(ell(*at(x0, y0, L / 2, a), L / 2, 2, a), leaf + k % 2)
p.add(polyp([(9.5, 71.5), (20.5, 71.5), (19.5, 80.5), (10.5, 80.5)]), orange)
p.add(rect(9, 70.5, 12, 2.5), cred)
for k, (x, w, h, c) in enumerate([(33, 4, 12, navy), (37, 3.4, 10.5, yel), (40.4, 4.2, 12.5, cred), (44.6, 3.4, 11, teal)]):
    p.add(rect(x, 80.5 - h, w, h), c)
    p.dec(line([x + 0.8, 80.5 - h + 2, x + w - 0.8, 80.5 - h + 2], 0.4), "#FFFFFF")
p.add(polyp([(48.5, 80.5), (52, 80.5), (57.5, 70.5), (54, 69)]), fr["purple"])
cat(p, 66, 66, 0.62, orange, fr["pink"])
for x, y in [(64.8, 71), (67.2, 71), (66, 73)]:
    p.dec(line([x - 0.8, y, x + 0.8, y], 0.35), "#D9822B")
p.add(blob([(80, 72), (88, 72), (87.5, 76), (89, 80.5), (79, 80.5), (80.5, 76)], 4), fr["blue"])
for k, (x, y, a, c) in enumerate([(81, 63, -12, cred), (84, 61, 0, fr["pink"]), (87, 63.5, 12, yel)]):
    p.dec(line([84, 72.5, x, y + 2], 0.6), "#3F9555")
    p.add(ell(x, y, 2, 2.8, a), c)
for x, y, a in [(81.5, 68.5, -40), (86.5, 68, 40)]:
    p.add(ell(x, y, 2.4, 1, a), leaf)
pics.append(p)

# ---------- Big Family Portrait ----------

def stander(p, x, y, r, c, style, dress=False, arms=True, kid=False, **kw):
    """Someone standing and facing us, head at (x, y), shoes about 5.4*r below it (4.2*r for a child, kid=True).
    c maps skin, hair, top, legs (trousers or shorts; with dress=True, the skirt) and shoes. arms can be False, or
    the sides to draw: (-1,) for the left one only, (1,) for the right one."""
    P = lambda pts: [(x + a * r, y + b * r) for a, b in pts]
    k = 0.75 if kid else 1.0
    hip, foot = 0.9 + 2.0 * k, 0.9 + 4.5 * k
    for sx in (-1, 1):
        if dress or kid:
            p.add(line(flat(P([(sx * 0.42, hip + 0.4), (sx * 0.45, foot - 0.1)])), 0.4 * r), c["skin"])
        if not dress:
            p.add(line(flat(P([(sx * 0.45, hip - 0.2), (sx * 0.48, hip + 0.9 if kid else foot - 0.1)])), 0.66 * r), c["legs"])
        p.add(ell(x + sx * 0.55 * r, y + (foot + 0.05) * r, 0.46 * r, 0.25 * r), c["shoes"])
    if dress:
        p.add(blob(P([(-0.95, hip - 0.3), (0.95, hip - 0.3), (1.35, hip + 1.1), (0, hip + 1.25), (-1.35, hip + 1.1)]), 4), c["legs"])
    else:
        p.add(blob(P([(-0.95, hip - 0.3), (0.95, hip - 0.3), (0.98, hip + 0.3), (-0.98, hip + 0.3)]), 3), c["legs"])
    p.add(blob(P([(-1.0, hip), (-1.12, 1.4), (-0.95, 0.98), (-0.45, 0.88), (0.45, 0.88), (0.95, 0.98), (1.12, 1.4), (1.0, hip)]), 4), c["top"])
    for sx in ((-1, 1) if arms is True else arms or ()):
        p.add(line(flat(P([(sx * 0.95, 1.12), (sx * 1.3, 1.85)])), 0.52 * r), c["top"])
        p.add(line(flat(P([(sx * 1.28, 1.75), (sx * 1.34, hip - 0.15)])), 0.36 * r), c["skin"])
        p.add(circ(x + sx * 1.34 * r, y + (hip - 0.05) * r, 0.27 * r), c["skin"])
    head(p, x, y, r, c["skin"], c["hair"], style, **kw)

p = Pic("big-family", "Big Family Portrait", 6, 6, 800)
sky = p.pal("#BFE6FF", "#DDF2FF")
sun = p.pal("#FFD84D")
white = p.pal("#FFFFFF")
roof = p.pal("#E8594F", "#C2403A")
wallc = p.pal("#FFE7B5", "#F7D79A")
glass = p.pal("#BEE3F8", "#9ACBEA")
door = p.pal("#5B8DEF")
green = p.pal("#7DCB8A")
stone = p.pal("#EDE8E0", "#D4CCC0", "#B8AE9F")
grass = p.pal("#9ED98A", "#6CC28A")
bush = p.pal("#3F9555")
pink, cred, purple = p.pal("#FF8FB8"), p.pal("#F0605D"), p.pal("#B48CF0")
sk = [p.pal(c) for c in ["#F9DCC4", "#E8B98F", "#C68E5E", "#8D5A3B", "#5E3B26"]]
blush = ["#F4A3A8", "#EE9C98", "#D98290", "#C0707A", "#B0626A"]
black, brown, blonde, red, gray = [p.pal(c) for c in ["#2A1F1A", "#6B4226", "#F2C75C", "#C8572F", "#CFD3DB"]]
orange, teal, navy, slate = [p.pal(c) for c in ["#FFA24C", "#4FC1B5", "#4A63B5", "#5A5A72"]]
tan, dbrown = p.pal("#E6B67E"), p.pal("#9C6B3F")
# sky, sun and clouds
p.add(rect(0, 0, 100, 40), band=bline(sky, 2, 0, 0, 0, 30))
p.add(circ(9, 8, 5.5), sun)
for x, y, r in [(82, 9, 4), (87.5, 6.5, 5), (93, 9, 4), (87.5, 10.5, 4)]:
    p.add(circ(x, y, r), white)
# the house
p.add(rect(70, 4, 7, 14), roof + 1)
p.add(rect(69, 3, 9, 2.5), white)
p.add(polyp([(-6, 31), (50, 2.5), (106, 31)]), band=bline(roof, 2, 0, 6, 0, 28))
p.add(polyp([(-6, 31), (50, 2.5), (106, 31), (106, 33.5), (50, 5), (-6, 33.5)]), white)
p.add(rect(0, 32.5, 100, 40), band=bline(wallc, 2, 0, 34, 0, 70))
p.add(circ(50, 17, 6), white)
p.add(circ(50, 17, 4.6), glass)
p.dec(line([50, 12.4, 50, 21.6], 0.6), "#FFFFFF")
p.dec(line([45.4, 17, 54.6, 17], 0.6), "#FFFFFF")
for x0 in (2, 84):
    p.add(rect(x0, 37, 14, 17), white)
    p.add(rect(x0 + 1.5, 38.5, 11, 14), band=bline(glass, 2, x0, 38.5, x0 + 11, 52.5))
    p.dec(line([x0 + 7, 38.5, x0 + 7, 52.5], 0.6), "#FFFFFF")
    p.dec(line([x0 + 1.5, 45.5, x0 + 12.5, 45.5], 0.6), "#FFFFFF")
    p.add(rect(x0 - 1, 54, 16, 4), green)
    for k in range(4):
        p.add(circ(x0 + 1.5 + k * 3.7, 53, 1.9), [pink, cred, purple, sun][k])
# the front door, mostly behind the family
p.add(blob([(41, 66), (41, 40), (43, 35), (50, 32.5), (57, 35), (59, 40), (59, 66)], 4), white)
p.add(blob([(43, 66), (43, 41), (44.5, 37), (50, 35), (55.5, 37), (57, 41), (57, 66)], 4), door)
p.add(blob([(45, 42), (46, 38.6), (50, 37.2), (54, 38.6), (55, 42)], 3), glass)
# the steps
for k, (y0, x0) in enumerate([(64, 22), (72, 14), (80, 6)]):
    p.add(rect(x0, y0, 100 - 2 * x0, 3.4), stone)
    p.add(rect(x0, y0 + 3.4, 100 - 2 * x0, 4.6), stone + 1 + k % 2)
p.add(rect(0, 88, 100, 12), band=bline(grass, 2, 0, 88, 0, 100))
p.add(polyp([(30, 88), (70, 88), (78, 101), (22, 101)]), stone + 1)
# bushes with flowers at the sides
for sx in (-1, 1):
    for x, y, r in [(4, 74, 7), (9, 82, 6.5), (3, 86, 6)]:
        p.add(circ(50 + sx * (50 - x), y, r), bush)
    for x, y, c in [(4, 71, pink), (9, 78, sun), (3, 83, cred), (10, 85.5, purple)]:
        flower(p, 50 + sx * (50 - x), y, 1.3, 1.5, [c], white if c == sun else sun, 0.95)
for x, y, c in [(8, 95, pink), (16, 92, sun), (88, 94, purple), (95, 91, cred), (84, 97, sun)]:
    flower(p, x, y, 1.8, 2.1, [c], white if c == sun else sun, 1.2)
# the grown-ups at the back: grandpa and grandma, then an uncle and an aunt
stander(p, 21, 36, 5.2, dict(skin=sk[0], hair=gray, top=navy, legs=slate, shoes=dbrown), "bald", glasses=INK, blush=blush[0])
mustache(p, 21, 36, 5.2, "#B8BCC6")
stander(p, 32.5, 35.5, 5.2, dict(skin=sk[3], hair=gray, top=purple, legs=purple, shoes=slate), "bun", dress=True, glasses=INK, blush=blush[3])
stander(p, 70.5, 35.5, 5.2, dict(skin=sk[4], hair=black, top=sun, legs=teal, shoes=slate), "puffs", dress=True, arms=(1,), blush=blush[4])
stander(p, 81.5, 36, 5.3, dict(skin=sk[1], hair=red, top=green, legs=navy, shoes=slate), "short", has_beard=True, blush=blush[1])
# mom and dad, with the new baby
stander(p, 41.5, 41, 5.9, dict(skin=sk[2], hair=black, top=cred, legs=cred, shoes=slate), "long", dress=True, blush=blush[2])
stander(p, 58.5, 40.5, 6, dict(skin=sk[1], hair=blonde, top=teal, legs=slate, shoes=dbrown), "part", arms=False, blush=blush[1])
p.add(blob([(51, 50), (55, 47), (61, 47), (65.5, 50), (66, 56), (62, 59.5), (55, 59.5), (51, 56)]), white)
p.add(circ(56, 51.5, 3.3), sk[2])
features(p, 56, 51.5, 3.3, blush[2], eyes="closed")
p.dec(curve([(55.2, 48.6), (56, 47.9), (56.8, 48.4), (56.4, 49)], 0.35), "#2A1F1A")
for sx in (-1, 1):
    p.add(line([58.5 + sx * 6.6, 48, 58.5 + sx * 7, 54], 3), teal)
for x, y in [(51.5, 56), (65, 54.5)]:
    p.add(circ(x, y, 1.7), sk[1])
# the children and the pets in front
stander(p, 11, 62, 5, dict(skin=sk[2], hair=black, top=pink, legs=pink, shoes=purple), "puffs", dress=True, kid=True, blush=blush[2])
stander(p, 25.5, 62.5, 5, dict(skin=sk[2], hair=brown, top=sun, legs=navy, shoes=cred), "curly", kid=True, blush=blush[2])
stander(p, 74.5, 62.5, 5, dict(skin=sk[3], hair=black, top=orange, legs=teal, shoes=navy), "short", kid=True, blush=blush[3])
stander(p, 89.5, 62, 5, dict(skin=sk[1], hair=red, top=purple, legs=purple, shoes=pink), "bob", dress=True, kid=True, blush=blush[1])
dog(p, 46, 66, 0.8, tan, dbrown, white, collar=cred)
cat(p, 58.5, 70.5, 0.6, orange, pink)
for x, y in [(57.6, 74.5), (59.4, 74.5), (58.5, 76.4)]:
    p.dec(line([x - 0.8, y, x + 0.8, y], 0.3), "#D9822B")
for x, y in [(26, 10), (32, 7), (64, 20)]:
    p.dec(line(flat(arc(x - 1.5, y, 1.5, 1, 200, 340, 6)) + flat(arc(x + 1.5, y, 1.5, 1, 200, 340, 6)), 0.4), "#4E5A7A")
pics.append(p)
