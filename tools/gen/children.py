"""Children shelf: a happy kid, a kite, the swings, a beach day, a playground and a birthday party."""
import math, random
from shapes import *
from royal import *

pics = []

# ---------- children ----------
# Everything is drawn relative to the middle of the child's head, scaled by s: the head is 9*s across in radius,
# the shoes are at about 34*s below its middle, and the hair reaches about 10*s above it.

ARMS = {
    "down": [(6.3, 11.5), (8.6, 16), (9.2, 20.5)],
    "up": [(6.3, 11.5), (10, 6), (11.5, 0)],
    "wave": [(6.3, 11.5), (11.5, 9.5), (13, 3.5)],
    "out": [(6.3, 11.5), (11, 13), (15.5, 11.5)],
    "front": [(6.3, 11.5), (8, 16.5), (4.5, 19)],
    "hip": [(6.3, 11.5), (10.5, 15.5), (7.2, 19)],
    "cheer": [(6.3, 11.5), (12.5, 8.5), (15.5, 2.5)],
}
LEGS = {
    "stand": ([(-3.2, 24), (-3.4, 33.5)], [(3.2, 24), (3.4, 33.5)]),
    "run": ([(-3, 24), (-7, 28.5), (-11.5, 29.5)], [(3, 24), (5, 29), (4.8, 33.5)]),
    "sit": ([(-3, 21), (-3.4, 31.5)], [(3, 21), (3.4, 31.5)]),
    "kick": ([(-3, 21), (-5.5, 26), (-8.5, 29)], [(3, 21), (5.5, 26), (8.5, 29)]),
    "wide": ([(-3, 23), (-8, 26), (-13, 26.5)], [(3, 23), (8, 26), (13, 26.5)]),
}

def hair_back(p, x, y, s, style, c):
    """The hair that sits behind the head and body: long hair, braids, pigtails, an afro, a puff, a bun or curls."""
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    h = c["hair"]
    if style == "long":
        p.add(blob(P([(-10, 0), (-9, -8), (0, -10.5), (9, -8), (10, 0), (10.5, 12), (6, 14.5), (-6, 14.5), (-10.5, 12)])), h)
    elif style == "braids":
        for sx in (-1, 1):
            for k in range(4):
                p.add(ell(x + sx * (8.6 + 0.3 * k) * s, y + (5 + 3.6 * k) * s, 2.5 * s, 2.1 * s, sx * 20), h)
            p.add(ell(x + sx * 9.8 * s, y + 20.5 * s, 1.8 * s, 2.4 * s), h)
    elif style == "pigtails":
        for sx in (-1, 1):
            p.add(circ(x + sx * 11.5 * s, y - 1.5 * s, 4.6 * s), h)
            p.add(circ(x + sx * 13.2 * s, y + 3 * s, 3.6 * s), h)
    elif style == "afro":
        for k in range(14):
            a = math.radians(k * 360 / 14)
            p.add(circ(x + 10.4 * s * math.cos(a), y - 2 * s + 10.4 * s * math.sin(a), 3.4 * s), h)
        p.add(circ(x, y - 2 * s, 11 * s), h)
    elif style == "puff":
        p.add(circ(x, y - 12.5 * s, 6.4 * s), h)
    elif style == "bun":
        p.add(circ(x, y - 10.5 * s, 4.6 * s), h)
    elif style == "curls":
        for k in range(11):
            a = math.radians(140 + k * 26)
            p.add(circ(x + 10 * s * math.cos(a), y + 10 * s * math.sin(a) + 1 * s, 3.8 * s), h)
        for sx in (-1, 1):
            p.add(circ(x + sx * 10.5 * s, y + 7 * s, 3.4 * s), h)

FRONT = {
    "fringe": [(-9.3, 1), (-8.8, -5.5), (-4, -9), (0, -9.7), (4, -9), (8.8, -5.5), (9.3, 1), (7.6, -3), (4.2, -3.6), (1, -2.4),
               (-2.5, -3.8), (-6, -3), (-7.8, -1.6)],
    "short": [(-9.4, 0), (-8.8, -6), (-4, -9.8), (1, -10.2), (6, -9), (9, -5.5), (9.4, 0), (8, -3.6), (5, -5), (2, -3.6),
              (-1.5, -5), (-5, -3.8), (-8, -2.4)],
    "parted": [(-9.3, 0), (-8.8, -5.5), (-4.5, -8.8), (0, -7.4), (4.5, -8.8), (8.8, -5.5), (9.3, 0), (7, -4.4), (0, -6.2),
               (-7, -4.4)],
    "round": [(-9.3, 0), (-9, -6), (-4.5, -9.5), (0, -10.2), (4.5, -9.5), (9, -6), (9.3, 0), (7.8, -4.4), (4, -6.2), (0, -6.6),
              (-4, -6.2), (-7.8, -4.4)],
    "swept": [(-9.3, 0), (-8.8, -5.5), (-4, -9), (0, -9.7), (4, -9), (8.8, -5.5), (9.3, 0), (7.6, -5), (0, -7.4), (-7.6, -5)],
}
STYLE_FRONT = {"long": "fringe", "braids": "parted", "pigtails": "fringe", "afro": "round", "puff": "swept", "bun": "swept", "curls": "fringe",
               "short": "short"}

def face(p, x, y, s, c, style, glasses=False, mouth="smile", look=0):
    """The head, the hair over it and the face. c maps skin, hair and blush (a paint, or a deco color as a string)."""
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    p.add(circ(x, y, 9 * s), c["skin"])
    for sx in (-1, 1):
        p.add(circ(x + sx * 8.8 * s, y + 1.4 * s, 2 * s), c["skin"])
    if style == "curls":
        for k in range(7):
            a = math.radians(195 + k * 25)
            p.add(circ(x + 7.6 * s * math.cos(a), y + 7.6 * s * math.sin(a) - 0.6 * s, 3.2 * s), c["hair"])
    else:
        p.add(blob(P(FRONT[STYLE_FRONT[style]])), c["hair"])
    for sx in (-1, 1):
        bl = ell(x + sx * 5.5 * s, y + 4.2 * s, 1.8 * s, 1.15 * s)
        if isinstance(c["blush"], str): p.dec(bl, c["blush"])
        else: p.add(bl, c["blush"])
        ex = x + (sx * 3.3 + look) * s
        p.dec(ell(ex, y + 1 * s, 1.1 * s, 1.5 * s), INK)
        p.dec(circ(ex - 0.35 * s, y + 0.45 * s, 0.42 * s), "#FFFFFF")
        if glasses:
            p.dec({"ring": [round(x + sx * 3.4 * s, 2), round(y + 1 * s, 2), round(2.7 * s, 2), round(0.45 * s, 2)]}, "#3B4A8F")
    if glasses:
        p.dec(line([x - 0.8 * s, y + 0.6 * s, x + 0.8 * s, y + 0.6 * s], 0.45 * s), "#3B4A8F")
    if mouth == "open":
        p.dec(blob(P([(-2, 3.4), (2, 3.4), (1.2, 5.6), (0, 6), (-1.2, 5.6)]), 3), "#B54A5E")
    elif mouth == "o":
        p.dec(ell(x, y + 4.6 * s, 1 * s, 1.2 * s), "#B54A5E")
    else:
        p.dec(line(flat(P(arc(0, 3.4, 2.3, 1.7, 20, 160, 8))), 0.5 * s), "#B54A5E")

def kid(p, x, y, s, c, hair="short", outfit="shorts", arms=("down", "down"), legs="stand", glasses=False, mouth="smile",
        stripes=False, look=0):
    """A child facing us, its head's middle at (x, y). c maps skin, hair, blush, shirt, pants (shorts, trousers or a
    skirt; the dress uses shirt) and shoe; stripes=True also needs stripe."""
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    hair_back(p, x, y, s, hair, c)
    if legs:
        for pts in LEGS[legs]:
            p.add(line(flat(P(pts)), 3.5 * s), c["skin"])
            (a0, b0), (a1, b1) = pts[-2], pts[-1]
            ang = math.degrees(math.atan2(b1 - b0, a1 - a0)) - 90
            dx = 1 if a1 >= 0 else -1
            if abs(ang) > 30:
                p.add(ell(x + (a1 + 0.6 * dx) * s, y + (b1 + 0.4) * s, 3 * s, 1.9 * s, ang + 90), c["shoe"])
            else:
                p.add(ell(x + (a1 + 0.7 * dx) * s, y + (b1 + 0.6) * s, 3 * s, 1.9 * s), c["shoe"])
    if outfit == "shorts":
        p.add(polyp(P([(-6.8, 19.5), (6.8, 19.5), (7.4, 26), (0.8, 26), (0, 24), (-0.8, 26), (-7.4, 26)])), c["pants"])
    elif outfit == "trousers":
        p.add(polyp(P([(-6.8, 19.5), (6.8, 19.5), (6.8, 32.5), (0.6, 32.5), (0, 25), (-0.6, 32.5), (-6.8, 32.5)])), c["pants"])
    elif outfit == "skirt":
        p.add(blob(P([(-6.8, 19), (6.8, 19), (10.5, 27.5), (0, 28.5), (-10.5, 27.5)]), 3), c["pants"])
    elif outfit == "dress":
        p.add(blob(P([(-6.8, 18), (6.8, 18), (10.5, 27.5), (0, 28.5), (-10.5, 27.5)]), 3), c["shirt"])
    for sx, pose in zip((-1, 1), arms):
        pts = ARMS[pose] if isinstance(pose, str) else pose
        pts = [(sx * a, b) for a, b in pts]
        p.add(line(flat(P(pts)), 3 * s), c["skin"])
        p.add(circ(x + pts[-1][0] * s, y + pts[-1][1] * s, 2 * s), c["skin"])
    body = blob(P([(-5, 8.6), (5, 8.6), (7, 11), (7.2, 21), (-7.2, 21), (-7, 11)]), 4)
    p.add(body, c["shirt"])
    for sx in (-1, 1):
        p.add(circ(x + sx * 6.4 * s, y + 11.8 * s, 3 * s), c["shirt"])
    if stripes:
        for b in (12.5, 17):
            p.add(rect(x - 8 * s, y + b * s, 16 * s, 2.2 * s), c["stripe"], inside=body)
    face(p, x, y, s, c, hair, glasses, mouth, look)

def ties(p, x, y, s, hair, col):
    """Hair ties or bows as details, for the hairstyles that have them."""
    if hair == "pigtails":
        for sx in (-1, 1):
            p.dec(circ(x + sx * 9 * s, y - 1.2 * s, 1.3 * s), col)
    elif hair == "braids":
        for sx in (-1, 1):
            p.dec(ell(x + sx * 9.7 * s, y + 18.4 * s, 1.6 * s, 0.9 * s), col)
    elif hair == "puff":
        p.dec(ell(x, y - 7.4 * s, 2.6 * s, 1 * s), col)


# ---------- Happy Kid ----------
p = Pic("happy-kid", "Happy Kid", 1, 20, 240)
bg = p.pal("#FFF1A8")
skin = p.pal("#E8B98F")
hair = p.pal("#8A4B2A")
pink = p.pal("#FF7FA8")
white = p.pal("#FFFFFF")
blue = p.pal("#5BB4F0")
p.add(rect(0, 0, 100, 100), bg)
for x, y, r in [(10, 12, 6), (90, 10, 5), (8, 78, 5), (92, 76, 5.5)]:
    p.add(heart(x, y, r * 2), pink if (x + y) % 3 else blue)
S = 3
hx, hy = 50, 44
for sx in (-1, 1):
    p.add(circ(hx + sx * 33, hy - 3, 13), hair)
    p.add(circ(hx + sx * 37, hy + 10, 10), hair)
shirt = blob([(12, 101), (14, 86), (24, 75), (38, 70.5), (62, 70.5), (76, 75), (86, 86), (88, 101)], 4)
p.add(shirt, pink)
for y in (79, 89):
    p.add(rect(0, y, 100, 5), white, inside=shirt)
p.add(blob([(40, 62), (60, 62), (61, 73), (50, 77), (39, 73)], 3), skin)
p.add(circ(hx, hy, 27), skin)
for sx in (-1, 1):
    p.add(ell(hx + sx * 26.5, hy + 4, 4.5, 6), skin)
p.add(blob([(hx + a * S, hy + b * S) for a, b in FRONT["fringe"]]), hair)
for sx in (-1, 1):
    bx, by = hx + sx * 25.5, hy - 14
    for d in (-1, 1):
        p.add(blob(turn([(bx, by - 1.5), (bx + d * 8, by - 6), (bx + d * 9, by), (bx + d * 8, by + 6), (bx, by + 1.5)], bx, by,
                        sx * 55), 3), blue)
    p.add(circ(bx, by, 2.6), blue)
for sx in (-1, 1):
    p.add(ell(hx + sx * 16.5, hy + 12.5, 5, 3.2), pink)
    p.dec(ell(hx + sx * 10, hy + 3, 3.2, 4.4), INK)
    p.dec(circ(hx + sx * 10 - 1.1, hy + 1.4, 1.2), "#FFFFFF")
    p.dec(line(flat(arc(hx + sx * 10, hy - 6, 4, 2, 200, 340, 6)), 0.8), "#6B3A20")
p.dec(blob([(hx - 8, hy + 11), (hx + 8, hy + 11), (hx + 5.5, hy + 17.5), (hx, hy + 19), (hx - 5.5, hy + 17.5)], 4), "#C4455F")
p.dec(ell(hx, hy + 16.6, 3.4, 1.6), "#FF9AAE")
p.dec(line(flat(arc(hx, hy + 6.5, 1.6, 1, 20, 160, 6)), 0.7), "#B97A55")
pics.append(p)

# ---------- Flying a Kite ----------
p = Pic("kite-flyer", "Flying a Kite", 2, 18, 240)
sky = p.pal("#BDE7FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
grass = p.pal("#8ED16B")
skin = p.pal("#8D5A3B")
hair = p.pal("#3A2A22")
red = p.pal("#FF5A5A")
blue = p.pal("#4F8DF0")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(12, 12, 9), yel)
for cx, cy in [(48, 12), (86, 52)]:
    for dx, dy, r in [(-6, 1, 4.5), (0, -2, 6), (6, 1, 4.5)]:
        p.add(circ(cx + dx, cy + dy, r), white)
p.add(blob([(-4, 72), (20, 64), (45, 66), (70, 74), (104, 80), (104, 104), (-4, 104)]), grass)
# kite
kx, ky = 74, 24
top, rgt, bot, lft, mid = (kx, ky - 15), (kx + 12, ky), (kx, ky + 18), (kx - 12, ky), (kx, ky)
for k, (a, b) in enumerate([(top, rgt), (rgt, bot), (bot, lft), (lft, top)]):
    p.add(polyp([mid, a, b]), red if k % 2 == 0 else yel)
tail = smooth([bot, (kx - 3, ky + 26), (kx + 4, ky + 33), (kx - 1, ky + 41)], False, 6)
for t in (7, 15):
    bx, by = tail[t]
    for d in (-1, 1):
        p.add(polyp([(bx + d * 0.6, by), (bx + d * 7, by - 4.2), (bx + d * 7, by + 4.2)]), blue)
# the child, running and holding the string up high
s = 1.18
cx, cy = 34, 50
kid(p, cx, cy, s, {"skin": skin, "hair": hair, "blush": "#B0606A", "shirt": red, "pants": blue, "shoe": red},
    hair="afro", outfit="shorts", arms=("out", "up"), legs="run", mouth="open")
hx, hy = cx + 11.5 * s, cy
p.dec(curve([(hx, hy), (52, 30), (64, 34), (kx, ky + 18)], 0.45), "#5A5A6A")
p.dec(line([top[0], top[1], bot[0], bot[1]], 0.6), "#8A5A3A")
p.dec(line([lft[0], lft[1], rgt[0], rgt[1]], 0.6), "#8A5A3A")
p.dec(curve(tail, 0.5), "#5A5A6A")
for x0, y0 in [(20, 36), (16, 44), (22, 52)]:
    p.dec(curve([(x0, y0), (x0 - 4, y0 - 1), (x0 - 8, y0)], 0.6), "#FFFFFF")
for x, y in [(12, 86), (60, 88), (88, 92), (76, 84)]:
    for k in range(5):
        a = math.radians(-90 + 72 * k)
        p.add(circ(x + 2.2 * math.cos(a), y + 2.2 * math.sin(a), 1.7), white if x < 70 else yel)
    p.add(circ(x, y, 1.4), yel if x < 70 else red)
pics.append(p)

# ---------- On the Swings ----------
p = Pic("swings", "On the Swings", 3, 10.5, 480)
sky = p.pal("#C2E9FF")
white = p.pal("#FFFFFF")
yel = p.pal("#FFD84D")
grass = p.pal("#9EDB7A")
leaf = p.pal("#4FAF5B")
bark = p.pal("#8A5A34")
skin1 = p.pal("#F9DCC4")
skin2 = p.pal("#C68E5E")
pink = p.pal("#FF8FB8")
blue = p.pal("#4F8DF0")
p.add(rect(0, 0, 100, 100), sky)
p.add(circ(88, 13, 8), yel)
for cx, cy in [(64, 12)]:
    for dx, dy, r in [(-5, 1, 4), (0, -1.5, 5), (5, 1, 4)]:
        p.add(circ(cx + dx, cy + dy, r), white)
p.add(blob([(-4, 80), (30, 77), (60, 79), (104, 76), (104, 104), (-4, 104)]), grass)
# the tree, with a long branch for the swings
p.add(blob([(6, 101), (9, 80), (10, 50), (9, 30), (16, 26), (20, 34), (20, 60), (22, 82), (27, 101)], 4), bark)
p.add(curve([(14, 34), (40, 28), (66, 27), (90, 30)], 4.6), bark)
for x, y, r in [(-2, 6, 13), (12, 2, 13), (26, 6, 12), (4, 20, 12), (20, 18, 12), (34, 16, 10), (46, 22, 8), (58, 20, 7.5),
                (86, 26, 8), (94, 22, 7)]:
    p.add(circ(x, y, r), leaf)
for x, y in [(6, 10), (20, 8), (12, 22), (28, 20)]:
    p.add(circ(x, y, 2.2), pink)
# swings and children
swings = [(42, 66, skin1, "pigtails", pink, "skirt", yel, False), (72, 64, skin2, "short", blue, "shorts", bark, True)]
for k, (sx0, seat, sk, hs, top, outfit, hcol, glasses) in enumerate(swings):
    s = 0.92
    cy = seat - 20.5 * s
    for d in (-1, 1):
        p.dec(line([sx0 + d * 7.4 * s, 29, sx0 + d * 7.4 * s, seat], 0.8), "#6B4226")
    p.add(rect(sx0 - 10 * s, seat - 0.4, 20 * s, 2.8), bark)
    rope_hand = [(6.3, 11.5), (8.6, 10.5), (7.8, 6)]
    kid(p, sx0, cy, s, {"skin": sk, "hair": hcol, "blush": "#E88A9A" if k == 0 else "#B0606A", "shirt": top,
                        "pants": top if outfit == "skirt" else blue, "shoe": blue if k == 0 else pink},
        hair=hs, outfit=outfit, arms=(rope_hand, rope_hand), legs="kick" if k == 0 else "sit", glasses=glasses,
        mouth="open" if k == 0 else "smile")
    if k == 0:
        ties(p, sx0, cy, s, hs, "#4F8DF0")
# flowers on the grass
for x, y, c in [(8, 90, pink), (26, 94, yel), (56, 92, pink), (88, 90, yel), (94, 97, pink)]:
    flower(p, x, y, 1.7, 2.1, [c], white, 1.3)
pics.append(p)

def bucket(p, x, y, w, h, c, handle="#5A5A6A"):
    """A sand bucket, its rim's middle at (x, y)."""
    p.add(polyp([(x - w / 2, y), (x + w / 2, y), (x + w * 0.38, y + h), (x - w * 0.38, y + h)]), c)
    p.dec(line(flat(arc(x, y, w / 2, h * 0.6, 180, 360, 8)), 0.45), handle)

def present(p, x, y, w, h, box, ribbon):
    """A wrapped present, its top left corner at (x, y), with a ribbon both ways and a bow on top."""
    b = rect(x, y, w, h)
    p.add(b, box)
    p.add(rect(x + w / 2 - 1.3, y, 2.6, h), ribbon)
    p.add(rect(x, y + h * 0.45 - 1.3, w, 2.6), ribbon)
    for d in (-1, 1):
        p.add(ell(x + w / 2 + d * 2.6, y - 1.8, 2.8, 1.8, d * 25), ribbon)

def party_hat(p, x, y, s, c1, c2, pom, tilt=0):
    """A striped party hat on the head whose middle is (x, y)."""
    base = turn([(x - 5.6 * s, y - 6.4 * s), (x, y - 21 * s), (x + 5.6 * s, y - 6.4 * s)], x, y, tilt)
    cone = polyp(base)
    p.add(cone, c1)
    for k in (0, 1):
        b0 = y - (10 + 6 * k) * s
        p.add(polyp(turn([(x - 9 * s, b0 + 2.6 * s), (x + 9 * s, b0 - 1.2 * s), (x + 9 * s, b0 - 4 * s), (x - 9 * s, b0 - 0.2 * s)],
                         x, y, tilt)), c2, inside=cone)
    tx, ty = base[1]
    p.add(circ(tx, ty, 2.3 * s), pom)


# ---------- Beach Day ----------
p = Pic("beach-day", "Beach Day", 4, 9, 480)
sky = p.pal("#BFE6FF", "#E8F7FF")
white = p.pal("#FFFFFF")
sun = p.pal("#FFD84D")
sea = p.pal("#2E95D3", "#5CC3EE")
sand = p.pal("#FBE6B4", "#F3D497")
castle = p.pal("#E5AE62")
red = p.pal("#FF5A5A")
skin1 = p.pal("#F9DCC4")
skin2 = p.pal("#5E3B26")
skin3 = p.pal("#E8B98F")
ginger = p.pal("#D9652B")
black = p.pal("#2B2230")
green = p.pal("#3CC48A")
blue = p.pal("#4F8DF0")
pink = p.pal("#FF8FB8")
purple = p.pal("#B77BF0")
p.add(rect(0, 0, 100, 46), band=bline(sky, 2, 0, 0, 0, 44))
p.add(circ(85, 12, 8.5), sun)
for cx, cy in [(22, 12), (56, 22)]:
    for dx, dy, r in [(-6, 1, 4.2), (0, -1.8, 5.5), (6, 1, 4.2)]:
        p.add(circ(cx + dx, cy + dy, r), white)
p.add(rect(0, 42, 100, 20), band=bline(sea, 2, 0, 42, 0, 60))
# a little sailing boat out at sea
p.add(polyp([(70, 47.5), (70, 33), (79, 47.5)]), white)
p.add(polyp([(68.6, 47.5), (68.6, 36), (62, 47.5)]), sun)
p.add(polyp([(60, 48.5), (81, 48.5), (77.5, 53), (63.5, 53)]), red)
# foam, then the sand
p.add(blob([(-4, 58), (8, 56.5), (20, 58.5), (34, 56.5), (48, 58.5), (62, 56.5), (76, 58.5), (90, 56.5), (104, 58), (104, 64),
            (-4, 64)], 4), white)
p.add(blob([(-4, 62), (30, 60.5), (60, 62), (104, 60.5), (104, 104), (-4, 104)], 4), band=bline(sand, 2, 0, 66, 0, 100))
# a friend floating in a ring
kid(p, 48, 45, 0.62, {"skin": skin3, "hair": black, "blush": "#E0808E", "shirt": pink, "shoe": pink},
    hair="bun", outfit=None, arms=("up", "wave"), legs=None)
p.add({"ring": [48, 54, 6.8, 4]}, pink)
for a in (30, 150, 270):
    p.add(polyp([at(48, 54, 4.4, a - 18), at(48, 54, 9.2, a - 18), at(48, 54, 9.2, a + 18), at(48, 54, 4.4, a + 18)]), white)
# the beach umbrella and a towel
canopy = polyp(arc(19, 58, 18, 15, 180, 360, 18) + [(37, 58), (31, 60.5), (25, 58), (19, 60.5), (13, 58), (7, 60.5), (1, 58)])
p.add(canopy, red)
for x in (7.5, 22.5):
    p.add(rect(x, 40, 7, 22), white, inside=canopy)
p.add(circ(19, 42.4, 1.8), sun)
towel = polyp([(2, 74), (26, 71.5), (30, 92), (5, 95)])
p.add(towel, blue)
for k in range(3):
    y = 77 + k * 6.3
    p.add(polyp([(0, y), (32, y - 3), (32, y), (0, y + 3)]), white, inside=towel)
# the sandcastle
p.add(rect(48, 72, 28, 14), castle)
for x in (45, 69):
    p.add(rect(x, 63, 10, 23), castle)
    for k in range(3):
        p.add(rect(x + k * 3.6, 60.2, 2.8, 3.2), castle)
p.add(rect(55, 67, 14, 6), castle)
for k in range(3):
    p.add(rect(55 + k * 5.4, 64.4, 3.2, 3.2), castle)
p.add(blob([(57.5, 86), (57.5, 79), (60, 76.4), (64, 76.4), (66.5, 79), (66.5, 86)], 3), skin2)
for x in (48.5, 72.5):
    p.add(rect(x, 68, 3, 4.5), skin2)
p.add(polyp([(62.4, 52), (69, 55), (62.4, 58)]), red)
for x, y in [(52, 92), (79, 95), (11, 98)]:
    scallop(p, x, y, 4.4, pink)
p.add(rstar(40, 93, 4.6, 2.2, 10), ginger)
p.add(rstar(93, 99, 4.6, 2.2, -10), red)
# a child digging, and a child with a bucket
s = 0.74
kid(p, 34, 69, s, {"skin": skin2, "hair": black, "blush": "#B0606A", "shirt": green, "pants": green, "shoe": green},
    hair="braids", outfit="shorts", arms=("out", [(6.3, 11.5), (9, 16), (12.5, 18.5)]), legs="wide", mouth="open")
ties(p, 34, 69, s, "braids", "#FF8FB8")
p.add(polyp([(43.4, 84), (47.4, 82.6), (49, 87.6), (45, 89)]), red)
p.dec(line([43.4, 82.8, 45.6, 84.8], 1), "#8A5A34")
kid(p, 86, 63, 0.78, {"skin": skin1, "hair": ginger, "blush": "#F2A0A8", "shirt": sun, "pants": blue, "shoe": blue},
    hair="short", outfit="shorts", arms=("down", "hip"), legs="stand", look=-0.4)
bucket(p, 78.8, 79.5, 8, 7, purple)
bucket(p, 28, 88, 6.6, 5.8, sun)
p.dec(line([62.4, 51.4, 62.4, 64.6], 0.6), "#8A5A34")
p.dec(line([19, 58, 19.5, 76], 1.2), "#7A7A8A")
for x, y in [(40, 10), (46, 7), (90, 30)]:
    p.dec(line(flat(arc(x - 1.6, y, 1.6, 1.1, 200, 340, 6)) + flat(arc(x + 1.6, y, 1.6, 1.1, 200, 340, 6)), 0.5), "#4E5A7A")
for x0 in (6, 46, 88):
    p.dec(curve([(x0, 50), (x0 + 3, 49), (x0 + 6, 50)], 0.5), "#FFFFFF")
pics.append(p)

# ---------- Playground ----------
p = Pic("playground", "Playground", 5, 8, 600)
sky = p.pal("#BEE5FF", "#D6EEFF", "#EDF8FF")
white = p.pal("#FFFFFF")
cloud = p.pal("#E1EEFB")
sun = p.pal("#FFE066", "#FFC23C")
leaf = p.pal("#74C76E", "#3F9C55")
trunk = p.pal("#9A6236")
grass = p.pal("#A8E07E", "#86CC5E")
hedge = p.pal("#5DB562")
sand = p.pal("#FBE3B0", "#F0CD8C")
wood = p.pal("#C98B52")
red = p.pal("#FF5A5A", "#D63E3E")
yel = p.pal("#FFD43B", "#FFAE2E")
blue = p.pal("#4F8DF0", "#2E6FD0")
orange = p.pal("#FF8A3C")
purple = p.pal("#9B6BE0")
gray = p.pal("#C3C8D6", "#5D6273")
skin1, skin2, skin3, skin4, skin5 = (p.pal(c) for c in ("#F9DCC4", "#E8B98F", "#C68E5E", "#8D5A3B", "#5E3B26"))
black = p.pal("#2B2230")
brown = p.pal("#7A4A2A")
blonde = p.pal("#F3D27E")
ginger = p.pal("#D9652B")
pink = p.pal("#FF8FB8")
teal = p.pal("#2FB5A0")
p.add(rect(0, 0, 100, 60), band=bline(sky, 3, 0, 0, 0, 52))
for k in range(8):
    a = k * 45 + 22.5
    p.add(polyp([at(88, 12, 9, a - 9), at(88, 12, 13, a), at(88, 12, 9, a + 9)]), sun + 1)
p.add(circ(88, 12, 8), sun)
for cx, cy in [(40, 9), (66, 19)]:
    p.add(ell(cx, cy + 2.6, 10, 3.2), cloud)
    for dx, dy, r in [(-6, 0.5, 4.2), (0, -2, 5.5), (6, 0.5, 4.2)]:
        p.add(circ(cx + dx, cy + dy, r), white)
for x in (34, 78):
    p.add(rect(x - 1.8, 36, 3.6, 12), trunk)
    p.add(circ(x, 31, 9), leaf)
    p.add(circ(x + 3.8, 35.5, 5.8), leaf + 1)
p.add(rect(0, 48, 100, 11), hedge)
for k in range(11):
    p.add(circ(k * 9.6 + 1, 48.5, 5), hedge)
p.add(blob([(-4, 58), (40, 57), (104, 58.5), (104, 104), (-4, 104)], 3), band=bline(grass, 2, 0, 62, 0, 100))
for x, y, c in [(86, 84, purple), (95, 94, pink), (82, 97, purple)]:
    flower(p, x, y, 1.7, 2.1, [c], white, 1.3)
# the slide: a ladder, a platform and a long yellow chute
for x in (4, 13.6):
    p.add(rect(x, 36, 2.6, 36), red + 1)
for y in (44, 52, 60):
    p.add(rect(5, y, 10, 2), red + 1)
p.add(rect(1.5, 34, 22, 4), red)
chute = [(21, 37), (27, 44), (33, 55), (38, 63), (43, 67.5), (48, 68.5)]
p.add(tube(chute, [7.4, 7.4, 7.4, 7.4])[0], yel + 1)
p.add(tube(chute, [4.4, 4.4, 4.4, 4.4])[0], yel)
# the climbing frame
for x0 in (49, 63):
    for x1 in (x0 - 5, x0 + 5):
        p.add(bar(x0, 36, x1, 70, 2.4), orange)
    for y in (47, 58):
        w = 5 * (y - 36) / 34
        p.add(rect(x0 - w - 0.6, y, 2 * w + 1.2, 2.2), purple)
p.add(rect(45, 34.6, 22, 2.8), purple)
# the seesaw's stand; its plank goes on after the children
p.add(polyp([(78.5, 68.5), (89.5, 68.5), (84, 57)]), red)
# the sandpit
p.add(rect(1, 78, 36, 21.5), wood)
p.add(rect(3.2, 80.2, 31.6, 17), band=bline(sand, 2, 0, 81, 0, 97))
# children: on the slide's platform and sliding down
s = 0.55
kid(p, 12.5, 15, s, {"skin": skin1, "hair": blonde, "blush": "#F2A0A8", "shirt": pink, "shoe": red},
    hair="pigtails", outfit="dress", arms=("down", "wave"), legs="stand", mouth="open")
ties(p, 12.5, 15, s, "pigtails", "#4F8DF0")
kid(p, 29, 36, s, {"skin": skin4, "hair": black, "blush": "#B0606A", "shirt": orange, "pants": blue, "shoe": blue},
    hair="short", outfit="shorts", arms=("up", "up"), legs="kick", mouth="open")
# hanging from the climbing frame
kid(p, 56, 36, 0.6, {"skin": skin3, "hair": brown, "blush": "#C77070", "shirt": teal, "pants": blue, "shoe": red},
    hair="puff", outfit="trousers", arms=("up", "up"), legs="stand")
ties(p, 56, 36, 0.6, "puff", "#FF8FB8")
# on the seesaw
kid(p, 74.5, 42.8, s, {"skin": skin2, "hair": ginger, "blush": "#E58C8C", "shirt": yel, "pants": teal, "shoe": purple},
    hair="curls", outfit="shorts", arms=("front", "wave"), legs="sit", mouth="open")
kid(p, 94.5, 49, s, {"skin": skin5, "hair": black, "blush": "#A05060", "shirt": pink, "pants": purple, "shoe": pink},
    hair="afro", outfit="skirt", arms=("front", "front"), legs="sit", look=-0.4)
p.add(bar(66, 51.8, 101, 62.4, 2.8), blue + 1)
# in the sandpit
kid(p, 16, 79, s, {"skin": skin1, "hair": brown, "blush": "#F2A0A8", "shirt": blue, "pants": red, "shoe": red},
    hair="short", outfit="shorts", arms=("out", "front"), legs="wide", glasses=True)
bucket(p, 29, 86, 6.6, 5.6, teal)
p.add(polyp([(4.2, 87.6), (8.4, 86.8), (9.2, 91), (5, 91.8)]), yel)
p.dec(line([7.5, 85.4, 6.9, 87.4], 0.9), "#8A5A34")
# a friend, and a child in a wheelchair waving
kid(p, 46, 78.5, 0.6, {"skin": skin4, "hair": black, "blush": "#B0606A", "shirt": red, "pants": teal, "shoe": blue},
    hair="short", outfit="shorts", arms=("wave", "down"), legs="stand")
wx, wy, ws = 66, 79, 0.6
for d in (-1, 1):
    p.add(rect(wx + d * 8 * ws - 1, wy + 4 * ws, 2, 8 * ws), gray + 1)
p.add(rect(wx - 8.4 * ws, wy + 9 * ws, 16.8 * ws, 12 * ws), gray)
kid(p, wx, wy, ws, {"skin": skin3, "hair": black, "blush": "#C77070", "shirt": purple, "pants": blue, "shoe": orange},
    hair="long", outfit="trousers", arms=("down", "wave"), legs="sit", mouth="open")
p.add(rect(wx - 9.4 * ws, wy + 19.6 * ws, 18.8 * ws, 2.6 * ws), gray + 1)
for d in (-1, 1):
    hub = (wx + d * 12.2 * ws, wy + 23.5 * ws)
    p.add({"ring": [hub[0], hub[1], 6.8 * ws, 2.4 * ws]}, gray + 1)
    p.add(circ(*hub, 1.9 * ws), gray)
    for a in range(0, 360, 45):
        p.dec(line(flat([at(*hub, 5.5 * ws, a), at(*hub, 2.1 * ws, a)]), 0.3), "#5D6273")
p.add(circ(wx - 9.2 * ws, wy + 20.5 * ws, 2 * ws), skin3)
for x, y in [(20, 26), (24, 22), (50, 24)]:
    p.dec(line(flat(arc(x - 1.2, y, 1.2, 0.9, 200, 340, 6)) + flat(arc(x + 1.2, y, 1.2, 0.9, 200, 340, 6)), 0.4), "#4E5A7A")
pics.append(p)

# ---------- Birthday Party ----------
p = Pic("birthday-party", "Birthday Party", 6, 6, 800)
wall = p.pal("#FFF3D9", "#FFE6BF")
red = p.pal("#FF5A5A", "#D63E3E")
yel = p.pal("#FFD43B", "#F2A922")
blue = p.pal("#5B9BF0", "#3B73D0")
green = p.pal("#5BCB7A", "#2F9E5E")
purple = p.pal("#B07BF0", "#8A55D6")
pink = p.pal("#FF8FB8", "#F0609A")
orange = p.pal("#FF9A3C")
teal = p.pal("#2FB5A0")
white = p.pal("#FFFFFF")
cloth = p.pal("#DDEBFF")
sponge = p.pal("#F7D9A8", "#E8B878")
icing = p.pal("#FFC9DE")
choc = p.pal("#8A5235")
gold = p.pal("#FFD86B", "#E0A21F")
skin1, skin2, skin3, skin4, skin5 = (p.pal(c) for c in ("#F9DCC4", "#E8B98F", "#C68E5E", "#8D5A3B", "#5E3B26"))
black = p.pal("#2B2230")
brown = p.pal("#7A4A2A")
blonde = p.pal("#F3D27E")
ginger = p.pal("#D9652B")
rainbow = [red, yel, blue, green, purple, pink, orange, teal]
p.add(rect(0, 0, 100, 66), band=bline(wall, 2, 0, 0, 0, 62))
# bunting in two swags, leaving room for the crown
for k0, (x0, x1) in enumerate([(18, 47), (53, 82)]):
    P = lambda t: (x0 + (x1 - x0) * t, 1 + 8 * 4 * t * (1 - t))
    for k, t in enumerate([0.1, 0.3, 0.5, 0.7, 0.9]):
        (ax, ay), (bx, by), (mx, my) = P(t - 0.085), P(t + 0.085), P(t)
        p.add(polyp([(ax, ay), (bx, by), (mx, my + 8)]), rainbow[(k + 3 * k0) % 8])
    p.dec(line(flat([P(i / 20) for i in range(21)]), 0.4), "#8A6A55")
# balloons in the corners
for x, y, c in [(6, 8, red), (15.5, 15.5, yel), (5, 23, blue), (94, 8, green), (84.5, 15.5, purple), (95, 23, pink)]:
    p.add(polyp([(x, y + 5.6), (x - 1.4, y + 7.4), (x + 1.4, y + 7.4)]), c)
    p.add(ell(x, y, 4.9, 6), band=bradial(c, 2, x - 1.4, y - 1.8, 1.5, 6.4))
    p.dec(ell(x - 1.8, y - 2.4, 0.9, 1.6, 20), "#FFFFFF")
    p.dec(curve([(x, y + 7.4), (x + 1.2, y + 9.6), (x - 0.5, y + 11.8), (x + 0.7, y + 13.6)], 0.35), "#8A6A55")
# confetti on the wall
rnd = random.Random(5)
for x, y in [(26, 24), (33, 18), (40, 26), (62, 25), (67, 18), (74, 27), (21, 32), (80, 33), (45, 14), (56, 13), (30, 36), (70, 36)]:
    a = rnd.uniform(0, 180)
    p.dec(line(flat([at(x, y, 0.9, a), at(x, y, 0.9, a + 180)]), 0.7), ["#FF5A5A", "#5B9BF0", "#2F9E5E", "#B07BF0", "#F2A922"][rnd.randrange(5)])
# the birthday child behind the cake, with a crown
bs = 0.8
kid(p, 50, 21, bs, {"skin": skin4, "hair": black, "blush": "#B0606A", "shirt": red}, hair="short", outfit=None,
    arms=("cheer", "cheer"), legs=None, mouth="o")
crown = polyp([(50 + a * bs, 21 + b * bs) for a, b in [(-6.4, -6.4), (-7.4, -14), (-3.6, -10), (0, -15.5), (3.6, -10), (7.4, -14), (6.4, -6.4)]])
p.add(crown, gold)
p.add(rect(50 - 6.6 * bs, 21 - 8.8 * bs, 13.2 * bs, 2.6 * bs), gold + 1)
for x, c in [(-3.6, blue), (0, red), (3.6, green)]:
    p.add(circ(50 + x * bs, 21 - 7.5 * bs, 0.95 * bs), c)
# four friends with party hats
friends = [
    (9, 46, skin5, black, "afro", green, None, ("front", "front"), True),
    (26, 46.5, skin1, blonde, "long", purple, (pink, white), ("front", "up"), False),
    (74, 46.5, skin2, ginger, "short", blue, (green, yel), ("wave", "front"), False),
    (91, 46, skin3, brown, "long", teal, (purple, white), ("front", "front"), False),
]
for x, y, sk, hc, hs, shirt, hat, arms, glasses in friends:
    kid(p, x, y, 0.72, {"skin": sk, "hair": hc, "blush": "#E0808E" if sk in (skin1, skin2) else "#B0606A", "shirt": shirt},
        hair=hs, outfit=None, arms=arms, legs=None, glasses=glasses, mouth="open" if hs != "long" else "smile")
    if hat:
        party_hat(p, x, y, 0.72, hat[0], hat[1], yel if hat[1] == white else white, tilt=-12 if x < 50 else 12)
# the table
p.add(rect(-1, 60, 102, 11), cloth)
p.add(rect(-1, 73, 102, 28), cloth)
p.add(polyp([(-1, 70)] + [(x, 74.5 if (x // 4) % 2 else 71) for x in range(0, 101, 4)] + [(101, 70)]), pink + 1)
p.add(rect(-1, 69.6, 102, 2.2), pink + 1)
for k in range(9):
    for row, y in enumerate((80, 90)):
        x = 6 + k * 11 + (5.5 if row else 0)
        if 36 < x < 64 or row == 0 and 30 < x < 70: p.add(circ(x, y, 2), white)
# presents waiting on the floor in front
for x, y, w, h, box, rib in [(2, 81, 17, 19, blue, pink), (20, 88, 13, 12, green, yel), (81, 80, 17, 20, purple, teal),
                             (68, 88, 12, 12, orange, blue)]:
    present(p, x, y, w, h, box, rib)
# the cake
p.add(ell(50, 66, 24, 3.6), gold + 1)
p.add(rect(32, 50, 36, 15), band=bline(sponge, 2, 32, 0, 68, 0))
p.add(rect(32, 56.6, 36, 2.8), pink)
p.add(blob([(31.4, 49), (68.6, 49), (68.6, 52), (66, 53), (64, 55.6), (62, 53), (57, 53), (55, 56), (53, 53), (47, 53), (45, 55.4),
            (43, 53), (38, 53), (36, 55.8), (34, 53), (31.4, 52)], 3), icing)
p.add(rect(37.5, 39, 25, 11), choc)
p.add(blob([(37, 38.4), (63, 38.4), (63, 41.4), (60.5, 42.4), (59, 45), (57, 42.4), (52.5, 42.4), (51, 44.6), (49, 42.4), (44.5, 42.4),
            (42.5, 45), (40.5, 42.4), (37, 41.4)], 3), white)
for x in (34.5, 41, 47.5, 52.5, 59, 65.5):
    p.add(circ(x, 49.4, 1.9), white)
for x, c in [(44, blue), (48, pink), (52, yel), (56, green)]:
    p.add(rect(x - 1.2, 32, 2.4, 7), c)
    p.add(blob([(x, 27.6), (x + 1.5, 30.2), (x + 1.3, 31.6), (x, 32.2), (x - 1.3, 31.6), (x - 1.5, 30.2)], 3), orange)
    p.dec(ell(x, 30.9, 0.6, 0.9), "#FFE680")
for x in (41, 59):
    p.add(circ(x, 38.6, 1.6), red)
# cupcakes, cups and presents
for x, paper, top in [(17.5, blue, pink), (82.5, green, icing)]:
    p.add(polyp([(x - 4, 61), (x + 4, 61), (x + 3, 67), (x - 3, 67)]), paper)
    p.add(blob([(x - 4.6, 61.4), (x - 3.4, 58.4), (x, 56.2), (x + 3.4, 58.4), (x + 4.6, 61.4)], 3), top)
    p.add(circ(x, 55.4, 1.5), red)
    for d in (-2, 0, 2):
        p.dec(line([x + d, 61.6, x + d * 0.8, 66.4], 0.35), "#FFFFFF")
for x, c in [(5.8, orange), (94.2, red)]:
    p.add(polyp([(x - 3, 57.4), (x + 3, 57.4), (x + 2.4, 65.4), (x - 2.4, 65.4)]), c)
    p.dec(line([x + 1, 57.4, x + 2.4, 52], 0.6), "#FFFFFF")
present(p, 64.5, 58.5, 8, 7, purple, yel)
present(p, 27, 59, 7.5, 7, yel, blue)
pics.append(p)
