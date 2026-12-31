"""Magic Friends shelf: cuddly friends with big heads and big, shining eyes, in places made to move: hearts, stars, clouds,
steam, bubbles, snow, falling petals and fireflies (see alive.py). Easiest first."""
from shapes import *
from royal import INK, scallop

pics = []

IRIS = {"brown": "#8A5A3C", "blue": "#4C8FE0", "green": "#3FA56B", "violet": "#8A63D2", "amber": "#C9822B"}

def face(p, cx, cy, s, iris="brown", mouth="cat", blush="#FF9DB8", nose="#E8708F", wide=8.2, eye=1.0):
    """Big shining eyes set low and wide, pink cheeks and a tiny mouth, all details: (cx, cy) is between the eyes."""
    e = eye * s
    for sx in (-1, 1):
        x = cx + sx * wide * s
        ball = ell(x, cy, 3.1 * e, 3.8 * e)
        p.dec(ball, INK)
        p.dec(dict(ell(x, cy + 2.3 * e, 2.5 * e, 2 * e), **{"in": ball}), IRIS[iris])
        p.dec(circ(x - 0.9 * e, cy - 1.3 * e, 1.25 * e), "#FFFFFF")
        p.dec(circ(x + 1.15 * e, cy + 1.2 * e, 0.6 * e), "#FFFFFF")
        p.dec(ell(cx + sx * (wide + 4.4) * s, cy + 5 * s, 2.5 * s, 1.5 * s), blush)
    if nose: p.dec(ell(cx, cy + 3.1 * s, 1.35 * s, 0.95 * s), nose)
    if mouth == "cat":
        for sx in (-1, 1): p.dec(line(flat(arc(cx + sx * 1.5 * s, cy + 4.6 * s, 1.5 * s, 1.4 * s, 10, 170, 8)), 0.6 * s), INK)
    elif mouth == "open":
        p.dec(polyp(arc(cx, cy + 4.6 * s, 2.3 * s, 2.9 * s, 0, 180, 12)), "#A33A52")
        p.dec(dict(ell(cx, cy + 7.3 * s, 1.5 * s, 1.2 * s), **{"in": polyp(arc(cx, cy + 4.6 * s, 2.3 * s, 2.9 * s, 0, 180, 12))}), "#FF8FA3")
    else:
        p.dec(line(flat(arc(cx, cy + 3.6 * s, 2.4 * s, 1.9 * s, 20, 160, 8)), 0.65 * s), INK)

def critter(p, cx, cy, s, c, ears="cat", iris="brown", mouth="cat", body=True, muzzle=True, arms=True, extra=None, blush="#FF9DB8", nose="#E8708F"):
    """A cuddly animal facing us, sitting: its head is 36*s wide, centred on (cx, cy), and it's about 48*s tall without its
    ears. c maps fur, light (muzzle and tummy), inner (inside the ears), and for a panda dark. extra(X, Y, E) draws whatever
    goes over the body and under the head, such as a scarf."""
    X = lambda a: cx + a * s
    Y = lambda b: cy + b * s
    P = lambda pts: [(X(a), Y(b)) for a, b in pts]
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot)
    limb = c.get("dark", c["fur"])
    if body:
        if ears in ("fox", "cat"): p.add(blob(P([(8, 27), (17, 28), (25, 21), (25, 11), (20, 7), (19, 14), (15, 19), (7, 21)])), c["fur"])
        if ears == "fox": p.add(blob(P([(25.6, 16), (25, 11), (20, 6), (19.4, 13)])), c["light"])
        p.add(E(0, 20, 11.5, 11), c["fur"])
        p.add(E(0, 22.5, 7, 7.4), c["light"])
        for sx in (-1, 1): p.add(E(sx * 7.6, 29.5, 5.6, 3.8, -sx * 10), limb)
        if arms:
            for sx in (-1, 1): p.add(E(sx * 10, 18, 3.6, 6.4, sx * 28), limb)
    for sx in (-1, 1):
        if ears == "bunny":
            p.add(E(sx * 7.4, -23, 4.9, 13, sx * 9), c["fur"])
            p.add(E(sx * 7.6, -22, 2.6, 9, sx * 9), c["inner"])
        elif ears in ("bear", "panda"):
            p.add(circ(X(sx * 13), Y(-11), 6.2 * s), limb)
            if ears == "bear": p.add(circ(X(sx * 13), Y(-11), 3.5 * s), c["inner"])
        elif ears in ("cat", "fox"):
            t = 3 if ears == "fox" else 0
            p.add(blob(P([(sx * 3.5, -11.5), (sx * (13.6 + t * 0.3), -22 - t), (sx * 17.6, -3)]), 4), c["fur"])
            p.add(blob(P([(sx * 7.4, -11.5), (sx * (13 + t * 0.3), -18 - t), (sx * 15.2, -6)]), 4), c["inner"])
    if extra: extra(X, Y, E)
    p.add(E(0, 0, 18, 14.8), c["fur"])
    if ears == "dog":
        for sx in (-1, 1): p.add(blob(P([(sx * 10, -13), (sx * 17, -11), (sx * 22.5, 0), (sx * 21, 9), (sx * 16.4, 8), (sx * 14.4, -3)])), c["inner"])
    if ears == "panda":
        for sx in (-1, 1): p.add(E(sx * 8.4, 1.6, 5.4, 6.2, sx * 20), c["dark"])
    if ears == "fox":
        for sx in (-1, 1): p.add(blob(P([(sx * 1, 14), (sx * 1.6, 7), (sx * 8, 6.4), (sx * 16.6, 3.4), (sx * 12.6, 10.6), (sx * 6, 14)])), c["light"])
    elif muzzle: p.add(E(0, 6.6, 6.6, 4.8), c["light"])
    face(p, cx, cy + 1.6 * s, s, iris, mouth, blush, nose)

def bow(p, x, y, s, c, knot):
    for sx in (-1, 1): p.add(blob([(x, y), (x + sx * 5 * s, y - 3.6 * s), (x + sx * 6.6 * s, y), (x + sx * 5 * s, y + 3.6 * s)], 4), c)
    p.add(circ(x, y, 2 * s), knot)

def cloud(p, x, y, s, c):
    for dx, dy, r in ((-7, 1, 4.4), (-1.6, -2.2, 6), (4.8, -0.4, 5), (9, 2, 3.6)): p.add(circ(x + dx * s, y + dy * s, r * s), c)

def toadstool(p, x, y, s, cap, spot, stem):
    p.add(blob([(x - 2.6 * s, y - 1 * s), (x + 2.6 * s, y - 1 * s), (x + 3.4 * s, y + 7 * s), (x, y + 8 * s), (x - 3.4 * s, y + 7 * s)], 4), stem)
    p.add(blob([(x - 8.4 * s, y), (x - 6.6 * s, y - 6 * s), (x, y - 9 * s), (x + 6.6 * s, y - 6 * s), (x + 8.4 * s, y), (x, y + 1.4 * s)]), cap)
    for dx, dy, r in ((-3.8, -3.6, 1.7), (3.2, -4.6, 2), (0.2, -1.6, 1.3)): p.add(circ(x + dx * s, y + dy * s, r * s), spot)

def blossom(p, x, y, r, petal, heart_c):
    for k in range(5): p.add(circ(*at(x, y, r * 0.95, -90 + 72 * k), r * 0.72), petal)
    p.add(circ(x, y, r * 0.58), heart_c)

# ---------- Kitty Cupcake ----------
p = Pic("kitty-cupcake", "Kitty Cupcake", 1, 20, 240)
bg = p.pal("#FFE1EC")
fur, light, pink, icing, case, red = p.pal("#FFC06E"), p.pal("#FFFFFF"), p.pal("#FF9DB8"), p.pal("#C9A7F5"), p.pal("#7FD6C8"), p.pal("#F0506E")
p.wake("hearts", bg)
p.add(rect(0, 0, 100, 100), bg)
def kitty_cupcake():
    critter(p, 50, 40, 1.57, {"fur": fur, "light": light, "inner": pink}, "cat", "green", body=False)
    for x, y, r in ((24, 65, 9), (76, 65, 9), (37, 69, 10), (63, 69, 10), (50, 70, 10)): p.add(circ(x, y, r), icing)
    for sx in (-1, 1): p.add(ell(50 + sx * 13, 63.6, 6.2, 5), fur)
    p.add(polyp([(20, 72), (80, 72), (71, 97), (29, 97)]), case)
    for x in (33, 50, 67): p.add(polyp([(x - 3.4, 72), (x + 3.4, 72), (50 + (x - 50) * 0.72 + 2.8, 97), (50 + (x - 50) * 0.72 - 2.8, 97)]), light)
    p.add(circ(50, 13.4, 6), red)
    p.dec(curve([(50, 8), (51.5, 4), (55, 2.4)], 1), "#5FA85A")
    p.dec(circ(48, 11.6, 1.3), "#FFFFFF")
    for sx in (-1, 1):
        for dx in (-1.6, 1.6): p.dec(line([50 + sx * 13 + dx, 65.4, 50 + sx * 13 + dx, 67.6], 0.7), "#D98F3C")
    for x, y, col in ((26, 63, "#FFFFFF"), (38, 74, "#FFE27A"), (74, 66, "#FFE27A"), (62, 73, "#FFFFFF"), (50, 71, "#FF9DB8"), (31, 69, "#FF9DB8"), (69, 70, "#FF9DB8")):
        p.dec(circ(x, y, 1), col)
kitty_cupcake()
for x, y, s_ in ((12, 18, 11), (88, 20, 11), (10, 50, 8), (90, 50, 8)): p.add(heart(x, y, s_), red)
pics.append(p)

# ---------- Moon Bunny ----------
p = Pic("moon-bunny", "Moon Bunny", 1, 20, 240)
night, moon, fur, pink, blue = p.pal("#2F3A86"), p.pal("#FFE07A"), p.pal("#FFFFFF"), p.pal("#FFB3CB"), p.pal("#7CC4F8")
p.wake("stars", night)
p.wake("gold", moon)
p.add(rect(0, 0, 100, 100), night)
def crescent():
    p.add(polyp(arc(50, 50, 45, 45, -28, 208, 40) + arc(50, 38, 41.2, 37, 188, -8, 40)), moon)
    for x, y, r in ((20, 70, 2.2), (78, 73, 2.8), (62, 89, 2), (36, 87, 2.6)): p.dec(circ(x, y, r), "#F2C94C")
def moon_bunny():
    def scarf(X, Y, E): p.add(E(0, 13.6, 10.6, 4), blue)
    critter(p, 50, 46, 1.16, {"fur": fur, "light": pink, "inner": pink}, "bunny", "blue", muzzle=False, extra=scarf)
crescent()
moon_bunny()
for x, y, r in ((14, 14, 7.4), (86, 13, 7.4), (84, 38, 5.4)): p.add(rstar(x, y, r, r * 0.52), moon)
pics.append(p)

# ---------- Cloud Unicorn ----------
p = Pic("cloud-unicorn", "Cloud Unicorn", 2, 18, 240)
sky, white, pink, lilac, mint, gold, coat = p.pal("#BFE6FF"), p.pal("#FFFFFF"), p.pal("#FF9DC4"), p.pal("#C3A4F4"), p.pal("#9BE3C4"), p.pal("#FFD24D"), p.pal("#FFEAF2")
p.wake("sky", sky)
p.wake(None, white, coat)
p.add(rect(0, 0, 100, 100), sky)
for r, c in ((47, pink), (38, gold)): p.add(polyp(arc(50, 74, r, r + 8, 180, 360, 30)), c)
p.add(polyp(arc(50, 74, 29, 37, 180, 360, 30)), sky)
def big_cloud():
    for x, y, r in ((8, 88, 14), (26, 84, 14), (74, 84, 14), (92, 88, 14), (50, 90, 18)): p.add(circ(x, y, r), white)
    p.add(rect(0, 88, 100, 12), white)
def baby_unicorn():
    s, cx, cy = 1.34, 50, 47
    X, Y = (lambda a: cx + a * s), (lambda b: cy + b * s)
    E = lambda a, b, rx, ry, rot=0: ell(X(a), Y(b), rx * s, ry * s, rot)
    p.add(E(0, 21, 12, 11), coat)
    for sx in (-1, 1): p.add(E(sx * 8, 30, 5.6, 4, -sx * 10), gold)
    for sx in (-1, 1): p.add(blob([(X(sx * 6), Y(-11)), (X(sx * 13), Y(-20)), (X(sx * 15.6), Y(-6))], 4), coat)
    for a, b, r, c in ((-17, -3, 6, pink), (-19, 5, 5.6, lilac), (-17.6, 13, 5, mint), (17, -3, 6, lilac), (19, 5, 5.6, pink), (17.6, 13, 5, mint)): p.add(circ(X(a), Y(b), r * s), c)
    p.add(E(0, 0, 17, 14.6), coat)
    p.add(polyp([(X(-3.4), Y(-12.6)), (X(0), Y(-29)), (X(3.4), Y(-12.6))]), gold)
    for a, b, r, c in ((-7.4, -11.4, 5, mint), (0, -12, 5, pink), (7.4, -11.4, 5, lilac)): p.add(circ(X(a), Y(b), r * s), c)
    for b in (-24, -20): p.dec(line([X(-2 + (b + 24) * -0.16), Y(b + 1), X(2 + (b + 24) * 0.16), Y(b - 0.6)], 0.8), "#E0A21F")
    face(p, X(0), Y(2.6), s, "violet", "smile", nose=None)
baby_unicorn()
big_cloud()
def small_star(x, y, r): p.add(rstar(x, y, r, r * 0.52), gold)
for x, y, r in ((11, 12, 6.4), (89, 12, 6.4)): small_star(x, y, r)
pics.append(p)

# ---------- Teacup Puppy ----------
p = Pic("teacup-puppy", "Teacup Puppy", 2, 18, 240)
wall, cloth, cup, white, fur, ear, pink, red = p.pal("#E9DCFF"), p.pal("#FFC9DC"), p.pal("#8FDCD0"), p.pal("#FFFFFF"), p.pal("#F3CFA0"), p.pal("#B9794A"), p.pal("#FF9DB8"), p.pal("#F0607E")
p.wake("magic", wall)
p.wake("hearts", cloth)
p.add(rect(0, 0, 100, 100), wall)
p.add(rect(0, 80, 100, 20), cloth)
def teacup_puppy():
    p.add(ell(50, 90, 41, 7.4), white)
    p.add({"ring": [83, 67, 9, 5]}, cup)
    critter(p, 48, 37, 1.5, {"fur": fur, "light": white, "inner": ear}, "dog", "brown", "smile", body=False)
    p.add(polyp([(16, 57)] + arc(48, 57, 32, 33, 180, 0, 24) + [(80, 57)]), cup)
    p.add(rect(33, 86, 30, 5), cup)
    p.add(ell(48, 57, 33.4, 4), white)
    for sx in (-1, 1): p.add(ell(48 + sx * 14, 56.6, 6, 5.4), fur)
    p.add(heart(48, 74, 15), red)
    bow(p, 48, 17.6, 1.2, pink, red)
    for sx in (-1, 1):
        for dx in (-1.6, 1.6): p.dec(line([48 + sx * 14 + dx, 58.4, 48 + sx * 14 + dx, 60.8], 0.7), "#C98F55")
teacup_puppy()
def heart_puff(x, y, s, c): p.add(heart(x, y, s), c)
for x, y, s_, c in ((11, 26, 13, pink), (88, 30, 13, pink), (13, 50, 8.6, red), (89, 12, 9, red), (13, 9, 9, red)): heart_puff(x, y, s_, c)
pics.append(p)

# ---------- Baby Narwhal ----------
p = Pic("baby-narwhal", "Baby Narwhal", 2, 18, 240)
sea, sand, body, white, gold, pink, weed = p.pal("#9FE0F2"), p.pal("#FFE3A8"), p.pal("#7FA8F0"), p.pal("#FFFFFF"), p.pal("#FFCB3D"), p.pal("#FF9DB8"), p.pal("#6CCB8F")
p.wake("bubbles", sea)
p.add(rect(0, 0, 100, 100), sea)
p.add(blob([(-6, 86), (20, 82), (50, 83), (80, 82), (106, 86), (106, 110), (-6, 110)]), sand)
def kelp(x, y, h, d=1):
    p.add(tube([(x, y), (x + 3 * d, y - h * 0.33), (x - 2 * d, y - h * 0.66), (x + 2 * d, y - h)], [6.6, 7, 6, 2.6])[0], weed)
def narwhal():
    for sx in (-1, 1): p.add(blob([(82, 38), (82 + sx * 5 - 1, 29), (82 + sx * 13, 22), (82 + sx * 14, 32), (82 + sx * 6, 40)], 4), body)
    p.add(blob([(62, 72), (76, 66), (79, 48), (77, 37), (87, 37), (90, 54), (84, 74), (66, 84)]), body)
    p.add(polyp([(39, 30), (46, 4), (53, 30)]), gold)
    p.add(ell(46, 57, 33, 29), body)
    p.add(blob([(17, 66), (30, 70), (46, 68), (62, 70), (75, 66), (68, 80), (46, 87), (24, 80)]), white)
    for sx in (-1, 1): p.add(ell(46 + sx * 25, 78, 9.4, 5.6, sx * 34), body)
    for y in (13, 19, 25): p.dec(line([46 - (y - 2) * 0.24, y + 1.4, 46 + (y - 2) * 0.24, y - 1], 0.9), "#E0A21F")
    for x, y, r in ((30, 38, 1.6), (62, 38, 1.6), (56, 34, 1.1), (36, 34, 1.1)): p.dec(circ(x, y, r), "#5F87D6")
    face(p, 46, 57, 1.57, "blue", "open", nose=None)
kelp(9, 96, 36)
kelp(93, 96, 26, -1)
narwhal()
def sea_star(x, y, r, c): p.add(rstar(x, y, r, r * 0.55, 12), c)
sea_star(20, 93, 7.4, pink)
sea_star(74, 94, 6.4, gold)
def shell(x, y, r): p.add(heart(x, y, r), pink)
shell(13, 22, 12)
shell(68, 14, 9)
pics.append(p)

# ---------- Snow Fox ----------
p = Pic("snow-fox", "Snow Fox", 3, 10.5, 480)
sky, hill, snow, fur, cream, green, red, gold, blue, pink = (p.pal(c) for c in ("#A9C8F5", "#D6E6FB", "#FFFFFF", "#F28A3C", "#FFF1DC", "#5DB58A", "#EE5468", "#FFD04D", "#5C8FE6", "#FFAFC2"))
p.wake("snow", sky)
p.wake(None, snow, hill)
p.add(rect(0, 0, 100, 100), sky)
p.add(blob([(-8, 60), (14, 52), (38, 58), (64, 52), (88, 58), (108, 52), (108, 110), (-8, 110)]), hill)
def pine(x, y, s):
    p.add(rect(x - 1.8 * s, y - 3 * s, 3.6 * s, 5 * s), fur)
    for k, w in ((0, 9.4), (1, 7.6), (2, 5.8)):
        top = y - (12 + 7 * k) * s
        p.add(poly(x, top - 1 * s, x + w * s, top + 10 * s, x - w * s, top + 10 * s), green)
    p.add(blob([(x, y - 28 * s), (x + 3.4 * s, y - 21 * s), (x, y - 22.4 * s), (x - 3.4 * s, y - 21 * s)], 4), snow)
pine(11, 72, 1.5)
pine(90, 72, 1.5)
p.add(blob([(-8, 78), (20, 73), (50, 77), (80, 73), (108, 78), (108, 110), (-8, 110)]), snow)
def snow_fox():
    def scarf(X, Y, E):
        p.add(blob([(X(6), Y(13)), (X(12), Y(13)), (X(13), Y(25)), (X(7), Y(26))], 4), red)
        p.add(E(0, 13.4, 11.4, 4.4), red)
        for sx in (-0.5, 0.5): p.dec(line([X(10 + sx * 5.4), Y(22), X(10.2 + sx * 5.4), Y(25)], 0.6), "#FFFFFF")
    critter(p, 48, 48, 1.32, {"fur": fur, "light": cream, "inner": pink}, "fox", "amber", "cat", extra=scarf, nose="#3A2A30")
def little_bird():
    p.add(blob([(76, 79), (84, 74), (92, 80), (90, 90), (80, 91), (75, 86)]), blue)
    p.add(ell(81, 86, 4.4, 4.2), cream)
    p.add(blob([(88, 82), (97, 78), (96, 86), (89, 88)], 4), blue)
    p.add(poly(76.6, 80, 71.4, 82.6, 76.6, 84.4), gold)
    p.dec(circ(80, 80.4, 1.5), INK)
    p.dec(circ(79.5, 79.9, 0.5), "#FFFFFF")
snow_fox()
little_bird()
def snow_puff(x, y, r): p.add(circ(x, y, r), snow)
for x, y, r in ((30, 12, 3.2), (69, 10, 3.6), (8, 14, 3.4), (90, 13, 3.2), (78, 30, 3), (22, 31, 3)): snow_puff(x, y, r)
def mitten_star(x, y, r): p.add(rstar(x, y, r, r * 0.52), gold)
mitten_star(49, 8, 5)
pics.append(p)

# ---------- Butterfly Kitty ----------
p = Pic("butterfly-kitty", "Butterfly Kitty", 3, 10.5, 480)
sky, grass, fur, cream, pink, rose, lilac, violet, bark, gold = (p.pal(c) for c in ("#CDEBFF", "#A6E08A", "#C9C6DC", "#FFFFFF", "#FFB9D2", "#F2709C", "#CFB4FA", "#9A78E6", "#A8764F", "#FFD24D"))
p.wake("petals", sky)
p.wake("meadow", grass)
p.add(rect(0, 0, 100, 100), sky)
p.add(blob([(-8, 80), (22, 75), (50, 79), (78, 75), (108, 80), (108, 110), (-8, 110)]), grass)
def branch(): p.add(tube([(-4, 3), (18, 8), (36, 5), (54, 8)], [8, 6.4, 5, 2.4])[0], bark)
branch()
def rose_bloom(x, y, r, c=pink): blossom(p, x, y, r, c, gold)
for x, y, r in ((9, 13, 5.6), (27, 11, 5.4), (45, 9, 5), (18, 2, 4.6)): rose_bloom(x, y, r)
def winged_kitty():
    for sx in (-1, 1):
        W = lambda pts: [(50 + sx * a, b) for a, b in pts]
        p.add(blob(W([(6, 66), (16, 42), (34, 32), (45, 40), (43, 56), (28, 68)])), lilac)
        p.add(blob(W([(17, 58), (24, 45), (35, 40), (39, 46), (34, 56), (25, 62)])), violet)
        p.add(blob(W([(6, 68), (24, 68), (37, 76), (34, 90), (22, 92), (10, 82)])), pink)
        p.add(ell(50 + sx * 25, 80, 6.6, 6, sx * 20), rose)
        for a, b, r in ((40, 38, 1.5), (42.4, 44, 1.3), (42, 50, 1.1)): p.dec(circ(50 + sx * a, b, r), "#FFFFFF")
    critter(p, 50, 46, 1.2, {"fur": fur, "light": cream, "inner": pink}, "cat", "violet")
    bow(p, 50, 64.6, 1, rose, gold)
winged_kitty()
def daisy(x, y, r): blossom(p, x, y, r, cream, gold)
for x, y, r in ((10, 91, 5), (90, 91, 5), (31, 95, 4.2), (70, 95, 4.2)): daisy(x, y, r)
def butterfly(x, y, s):
    for sx in (-1, 1):
        p.add(ell(x + sx * 3.4 * s, y - 1.6 * s, 3.4 * s, 4 * s, sx * 30), rose)
        p.add(ell(x + sx * 2.8 * s, y + 3.4 * s, 2.6 * s, 2.8 * s, -sx * 30), violet)
    p.dec(line([x, y - 4 * s, x, y + 5 * s], 1.2 * s), INK)
butterfly(84, 15, 1.5)
pics.append(p)

# ---------- Firefly Panda ----------
p = Pic("firefly-panda", "Firefly Panda", 4, 9, 480)
night, dusk, moon, far, leafy, grass, white, ink, pink, glass, glow, cap, spot, stem, violet, bark = (p.pal(c) for c in (
    "#27336F", "#3D4C96", "#FFF0B0", "#2F6B6B", "#3E8F74", "#5DB075", "#FFFFFF", "#4A4560", "#FFA9C0", "#BCE6F2", "#FFD84D", "#EE5C6E", "#FFE9DF", "#F4D9B8", "#A98BEA", "#8A6248"))
p.wake("stars", night)
p.wake("fireflies", dusk, far)
p.wake("meadow", grass)
p.wake("gold", glow)
p.add(rect(0, 0, 100, 100), night)
p.add(blob([(-8, 34), (18, 28), (50, 33), (82, 28), (108, 34), (108, 110), (-8, 110)]), dusk)
def full_moon():
    p.add(circ(80, 17, 11), moon)
    for x, y, r in ((76, 14, 2), (84, 20, 2.6), (81, 10, 1.3)): p.dec(circ(x, y, r), "#F2DA84")
full_moon()
def round_tree(x, y, s, c):
    p.add(rect(x - 2.4 * s, y - 14 * s, 4.8 * s, 16 * s), bark)
    for dx, dy, r in ((-6, -16, 8), (6, -16, 8), (0, -25, 9)): p.add(circ(x + dx * s, y + dy * s, r * s), c)
for x, y, s_, c in ((19, 66, 0.8, far), (79, 66, 0.8, far), (7, 74, 1.25, leafy), (94, 74, 1.25, leafy)): round_tree(x, y, s_, c)
p.add(blob([(-8, 74), (22, 69), (50, 73), (78, 69), (108, 74), (108, 110), (-8, 110)]), grass)
def firefly_panda(): critter(p, 48, 47, 1.36, {"fur": white, "light": white, "inner": pink, "dark": ink}, "panda", "amber", "open", muzzle=False)
firefly_panda()
def jar():
    p.add(blob([(39, 74), (57, 74), (59, 79), (58, 91), (48, 93), (38, 91), (37, 79)], 4), glass)
    p.add(rect(39.6, 69.4, 16.8, 5), violet)
    for x, y, r in ((44, 81, 3), (52, 79.6, 2.8), (49.4, 87, 3)): p.add(circ(x, y, r), glow)
    for sx in (-1, 1): p.add(ell(48 + sx * 11.4, 83, 4, 5.4, sx * 20), ink)
    p.dec(line([40.6, 78, 40.4, 86], 0.8), "#FFFFFF")
jar()
def bow_tie(): bow(p, 63, 30.6, 1.1, cap, glow)
bow_tie()
toadstool(p, 13, 87, 1.2, cap, spot, stem)
toadstool(p, 87, 88, 1.3, violet, spot, stem)
toadstool(p, 73, 94, 0.72, cap, spot, stem)
def tiny_flower(x, y, r, c): blossom(p, x, y, r, c, glow)
for x, y, r, c in ((27, 94, 3.8, pink), (3, 97, 3.6, white), (97, 76, 3.4, pink), (3, 77, 3.4, pink)): tiny_flower(x, y, r, c)
def night_star(x, y, r): p.add(rstar(x, y, r, r * 0.52), glow)
for x, y, r in ((12, 12, 5), (33, 8, 4), (56, 9, 4.4), (95, 34, 3.8)): night_star(x, y, r)
def firefly(x, y, r): p.add(circ(x, y, r), glow)
for x, y in ((17, 40), (81, 41), (79, 60), (15, 62)): firefly(x, y, 2.6)
pics.append(p)
