"""The Dress Up princess: a base figure and the styles the child picks, in layers."""
import math
from shapes import *

EYE = "#2A1E2E"
GOLD, GOLD2 = "#FFD447", "#E8A915"
FUR = "#F7F4EF"


def S(shape, c, inside=None):
    """A shape in color c: a #hex, or a slot the child picks ('skin', 'hair2', 'dress3')."""
    d = dict(shape)
    d["c"] = c
    if inside: d["in"] = inside
    return d


def part(shapes=(), deco=()):
    return {"shapes": list(shapes), "deco": list(deco)}


def mirror(pts):
    return [(100 - x, y) for x, y in pts]


def style(id, name, **layers):
    return {"id": id, "name": name, "layers": {k.replace("_", "-"): v for k, v in layers.items()}}


# The head and everything on it (face, hair, crowns) is drawn around (50, 32), then grown and lowered onto the
# neck by head(): a bigger head and a short neck make her look young.
HK, HY0, HY1 = 1.08, 32, 35.5


def hx(s):
    X = lambda x: R(50 + (x - 50) * HK)
    Y = lambda y: R(HY1 + (y - HY0) * HK)
    d = dict(s)
    if "r" in d:
        x, y, w, h = d["r"]
        d["r"] = [X(x), Y(y), R(w * HK), R(h * HK)]
    if "o" in d: d["o"] = [X(d["o"][0]), Y(d["o"][1]), R(d["o"][2] * HK)]
    if "e" in d: d["e"] = [X(d["e"][0]), Y(d["e"][1]), R(d["e"][2] * HK), R(d["e"][3] * HK)] + d["e"][4:]
    if "ring" in d: d["ring"] = [X(d["ring"][0]), Y(d["ring"][1]), R(d["ring"][2] * HK), R(d["ring"][3] * HK)]
    if "star" in d: d["star"] = [X(d["star"][0]), Y(d["star"][1]), R(d["star"][2] * HK), R(d["star"][3] * HK)]
    for key in ("p", "l"):
        if key in d: d[key] = [X(v) if i % 2 == 0 else Y(v) for i, v in enumerate(d[key])]
    if "w" in d: d["w"] = R(d["w"] * HK)
    if "in" in d: d["in"] = hx(d["in"])
    return d


def head(st):
    """A style whose parts all sit on the head, moved onto it."""
    st["layers"] = {k: part([hx(x) for x in v["shapes"]], [hx(x) for x in v["deco"]]) for k, v in st["layers"].items()}
    return st


# ---------- the base: body (under the dress) and face (over it) ----------
# Head centred on (50, 32); shoulders at y 53, waist at 70, hands at (30, 81) and (70, 81), feet at y 131.
ARM_L = [(42.5, 55), (37.8, 66), (31.2, 78.5)]
ARM_R = mirror(ARM_L)
HAND_L, HAND_R = (30, 81), (70, 81)

body = part([
    tube([(46.2, 82), (45.8, 105), (45.4, 129.5)], [5.6, 5, 4.6])[0] | {"c": "skin"},
    tube([(53.8, 82), (54.2, 105), (54.6, 129.5)], [5.6, 5, 4.6])[0] | {"c": "skin"},
    S(blob([(41, 53), (59, 53), (60, 62), (58.5, 72), (58, 86), (42, 86), (41.5, 72), (40, 62)]), "skin"),
    tube(ARM_L, [5.6, 5.2, 4.8])[0] | {"c": "skin"},
    tube(ARM_R, [5.6, 5.2, 4.8])[0] | {"c": "skin"},
    S(circ(*HAND_L, 3.7), "skin"),
    S(circ(*HAND_R, 3.7), "skin"),
    S(rect(46.5, 42, 7, 12), "skin2"),
    hx(S(ell(50, 32, 13.5, 14), "skin")),
])

face_deco = []
for sx in (-1, 1):
    face_deco.append(S(ell(50 + 8.5 * sx, 38.6, 2.5, 1.5), "#F49AAB"))
for sx in (-1, 1):
    x = 50 + 5.5 * sx
    face_deco += [
        S(ell(x, 34, 1.95, 2.6), EYE),
        S(circ(x - 0.6, 33.1, 0.75), "#FFFFFF"),
        S(line([x + 1.6 * sx, 32.6, x + 2.7 * sx, 31.7], 0.5), EYE),
        S(line([x + 1.9 * sx, 33.6, x + 3.1 * sx, 33.2], 0.5), EYE),
    ]
face_deco.append(S(line(flat(arc(50, 39.6, 2.6, 2, 20, 160, 8)), 0.8), "#B54A5E"))
face = part([], [hx(x) for x in face_deco])


# ---------- dresses ----------
def shoes(c="dress2"):
    return [S(ell(45.2, 131.3, 3.9, 2.3), c), S(ell(54.8, 131.3, 3.9, 2.3), c)]


def waist_bow(y=69.4, c="dress2"):
    return [S(polyp([(50, y), (44.6, y - 3), (44.2, y + 2.8)]), c), S(polyp([(50, y), (55.4, y - 3), (55.8, y + 2.8)]), c),
            S(polyp([(49.4, y + 0.6), (46.4, y + 6.4), (48.6, y + 6)]), c), S(polyp([(50.6, y + 0.6), (53.6, y + 6.4), (51.4, y + 6)]), c),
            S(circ(50, y, 1.6), "dress3")]


BODICE = blob([(41.2, 53), (58.8, 53), (59.6, 60), (58.2, 70.5), (41.8, 70.5), (40.4, 60)])


def sparkles(pts, c="#FFFFFF", r=1.6):
    return [S(sparkle(x, y, r, r * 0.35), c) for x, y in pts]


def ball_gown():
    skirt = blob([(42, 68), (58, 68), (61.5, 78), (64.5, 88), (72, 104), (80, 118), (83, 127.5), (50, 130.5), (17, 127.5),
                  (20, 118), (28, 104), (35.5, 88), (38.5, 78)])
    panel = blob([(46, 70), (54, 70), (59, 96), (63, 128), (37, 128), (41, 96)])
    shapes = shoes() + [S(skirt, "dress"), S(panel, "dress3", inside=skirt)]
    for k in range(13):
        x = 20 + k * 5
        y = 127.5 + 3 * (1 - ((x - 50) / 33) ** 2)
        shapes.append(S(circ(x, y, 3), "dress2"))
    shapes += [S(BODICE, "dress"),
               S(polyp([(41.6, 66.5), (58.4, 66.5), (58.3, 71.5), (41.7, 71.5)]), "dress2")] + waist_bow(68.8, "dress3")
    deco = sparkles([(30, 112), (68, 110), (45, 104), (56, 118), (26, 122), (73, 122), (50, 88)])
    deco += [S(line(flat(arc(50, 53, 7.5, 3.2, 10, 170, 10)), 0.7), "dress3")]
    return style("ballgown", "Ball Gown", dress=part(shapes, deco))


def puffy():
    skirt = blob([(42, 68), (58, 68), (66, 95), (71.5, 127), (50, 130.5), (28.5, 127), (34, 95)])
    shapes = shoes() + [S(skirt, "dress"),
                        S(polyp([(20, 120), (80, 120), (80, 134), (20, 134)]), "dress3", inside=skirt),
                        S(BODICE, "dress")]
    sleeves = [(39.6, -18), (60.4, 18)]
    for x, d in sleeves:
        shapes.append(S(ell(x, 56.4, 6, 5, d), "dress3"))
    shapes += waist_bow(69.4)
    deco = []
    for x, d in sleeves:
        sl = ell(x, 56.4, 6, 5, d)
        for t in (-0.55, 0, 0.55):
            deco.append(dict(line([x + t * 3.4, 51, x + t * 5.2, 62], 0.55), c="dress2", **{"in": sl}))
    deco += [S(line(flat(arc(46.2, 53, 3.8, 2.6, 0, 180, 6)), 0.6), "dress2"), S(line(flat(arc(53.8, 53, 3.8, 2.6, 0, 180, 6)), 0.6), "dress2")]
    for k in range(7):
        deco.append(S(circ(31 + k * 6.3, 123.8, 1.1), "dress2"))
    return style("puffy", "Puffy Sleeves", dress=part(shapes, deco))


def tutu():
    shapes = [tube([(46.2, 76), (45.8, 105), (45.4, 128.5)], [6.6, 5.8, 5.2])[0] | {"c": "dress3"},
              tube([(53.8, 76), (54.2, 105), (54.6, 128.5)], [6.6, 5.8, 5.2])[0] | {"c": "dress3"},
              S(blob([(42, 74), (58, 74), (58.6, 84), (50, 86), (41.4, 84)]), "dress3")]
    shapes += shoes()
    leo = blob([(41.5, 53), (58.5, 53), (59.5, 60), (58.4, 75), (41.6, 75), (40.5, 60)])
    shapes.append(S(leo, "dress"))
    for k in range(11):
        a = math.radians(180 - k * 18)
        shapes.append(S(circ(50 + 17.2 * math.cos(a), 75.6 + 4.2 * abs(math.sin(a)), 3), "dress3"))
    shapes.append(S(ell(50, 74.2, 18.4, 5), "dress3"))
    shapes.append(S(ell(50, 72.2, 15.4, 4), "dress"))
    deco = []
    for x in (45.2, 54.8):
        deco += [S(line([x - 2.2, 129.5, x + 2.2, 124, x - 2.2, 120], 0.7), "dress2")]
    deco += sparkles([(42, 75.6), (58, 75.6), (50, 77.4), (35.6, 74.6), (64.4, 74.6)], "dress2", 1.3)
    deco += [S(circ(50, 57.5, 1.4), "dress3")]
    return style("tutu", "Ballet Tutu", dress=part(shapes, deco))


def mermaid_dress():
    gown = blob([(41.5, 53), (58.5, 53), (59.6, 62), (58.5, 72), (59.6, 86), (57.6, 104), (57, 112), (43, 112), (42.4, 104),
                 (40.4, 86), (41.5, 72), (40.4, 62)])
    fin = blob([(43, 110), (57, 110), (62, 121), (68.5, 131), (58, 129.5), (50, 132.5), (42, 129.5), (31.5, 131), (38, 121)])
    shapes = shoes() + [S(fin, "dress3"), S(gown, "dress")]
    deco = []
    for row in range(6):
        y = 80 + row * 5
        off = 2.5 if row % 2 else 0
        for k in range(-3, 4):
            x = 50 + k * 5 + off
            deco.append(dict(line(flat(arc(x, y, 2.5, 2.2, 0, 180, 6)), 0.6), c="dress2", **{"in": gown}))
    for x in (40, 45, 50, 55, 60):
        deco.append(dict(line([50, 112, x + (x - 50) * 1.6, 129], 0.6), c="dress2", **{"in": fin}))
    for k in range(7):
        deco.append(S(circ(42.5 + k * 2.5, 71, 1.05), "#FFFFFF"))
    return style("mermaid", "Mermaid Dress", dress=part(shapes, deco))


def star_dress():
    skirt = blob([(42, 68), (58, 68), (64, 88), (68.5, 107), (50, 110), (31.5, 107), (36, 88)])
    shapes = shoes() + [S(skirt, "dress"), S(BODICE, "dress")]
    for x, y, r, d in [(41, 84, 2.6, 10), (57, 80, 2.4, -8), (49, 95, 2.8, 5), (37, 100, 2.5, -12), (62, 99, 2.6, 15), (53, 105, 2.2, 0)]:
        shapes.append(S(rstar(x, y, r, r * 0.48, d, 2), "dress3"))
    shapes.append(S(rstar(50, 60, 3.6, 1.7, 0, 2), GOLD))
    deco = sparkles([(45, 89), (58, 92), (40, 93), (61, 86), (46, 102), (56, 99)], "#FFFFFF", 1.2)
    for x in (45.2, 54.8):
        deco.append(S(line([x - 3, 129.4, x + 3, 129.4], 0.8), "dress"))
    return style("stars", "Star Dress", dress=part(shapes, deco))


def winter_gown():
    skirt = blob([(42, 68), (58, 68), (65, 95), (70, 127), (50, 130), (30, 127), (35, 95)])
    shapes = shoes() + [S(skirt, "dress")]
    for k in range(12):
        x = 30.5 + k * 3.6
        y = 127 + 2.6 * (1 - ((x - 50) / 20) ** 2)
        shapes.append(S(circ(x, y, 2.7), FUR))
    shapes.append(S(BODICE, "dress"))
    for arm in (ARM_L, ARM_R):
        shapes.append(tube([arm[0], arm[1], (arm[2][0] + (0.4 if arm is ARM_L else -0.4), arm[2][1] - 1)], [7, 6.6, 6.2])[0] | {"c": "dress"})
    for arm, sx in ((ARM_L, 1), (ARM_R, -1)):
        (x0, y0), (x1, y1) = arm[1], arm[2]
        deg = math.degrees(math.atan2(y1 - y0, x1 - x0)) + 90
        shapes.append(S(ell(x1 + 0.3 * sx, y1 - 1.2, 4.2, 2.3, deg), FUR))
    cape = blob([(43.5, 50.5), (56.5, 50.5), (63.5, 54.5), (67, 62), (64.5, 67.5), (50, 65.5), (35.5, 67.5), (33, 62), (36.5, 54.5)])
    shapes.append(S(cape, "dress2"))
    for k in range(9):
        t = k / 8
        x = 35 + t * 30
        y = 66.5 - 2 * (1 - ((x - 50) / 15) ** 2)
        shapes.append(S(circ(x, y, 2.4), FUR))
    for k in range(6):
        a = math.radians(200 + k * 28)
        shapes.append(S(circ(50 + 7 * math.cos(a), 51.5 + 2.2 * math.sin(a) + 1.2, 2.3), FUR))
    deco = sparkles([(40, 100), (60, 104), (50, 114), (44, 86), (57, 90)], "dress3", 1.4)
    deco += [S(circ(50, 59.5, 1.5), GOLD), S(circ(50, 63.5, 1.2), GOLD)]
    return style("winter", "Winter Gown", dress=part(shapes, deco))


# ---------- hair ----------
def cap(pts):
    return S(blob(pts), "hair")


CAP = [(35.2, 37), (35, 26), (40, 18.5), (50, 15.4), (60, 18.5), (65, 26), (64.8, 37), (62.6, 28.6), (57.5, 25.8), (52.5, 27.4),
       (47, 25.2), (41.5, 27.8), (37.6, 30)]
BEHIND = S(ell(50, 30.5, 15.8, 17), "hair")


def long_hair():
    back = S(blob([(34.5, 30), (35, 20), (42, 14.5), (50, 13), (58, 14.5), (65, 20), (65.5, 30), (68, 52), (69.5, 78), (68, 93),
                   (60, 91), (50, 89.5), (40, 91), (32, 93), (30.5, 78), (32, 52)]), "hair")
    sl = tube([(37, 30), (36.2, 45), (37.4, 60), (39, 70)], [6, 6.6, 5, 2.4])[0] | {"c": "hair"}
    sr = tube(mirror([(37, 30), (36.2, 45), (37.4, 60), (39, 70)]), [6, 6.6, 5, 2.4])[0] | {"c": "hair"}
    deco = [S(line(flat(smooth([(x, 34), (x - 0.8 * (1 if x < 50 else -1), 60), (x, 86)], False)), 0.6), "hair2") for x in (33.8, 66.2)]
    fdeco = [S(line([38.2, 40, 37.6, 52, 38.6, 62], 0.6), "hair2"), S(line([61.8, 40, 62.4, 52, 61.4, 62], 0.6), "hair2"),
             S(line(flat(arc(50, 30, 10, 11, 225, 260, 4)), 0.7), "hair2")]
    return style("long", "Long Hair", hair_back=part([back], deco), hair_front=part([cap(CAP), sl, sr], fdeco))


def curls():
    shapes = [S(ell(50, 40, 18, 24), "hair")]
    for x, y, r in [(39, 18, 8), (50, 14.5, 8.2), (61, 18, 8), (32.5, 27, 8), (67.5, 27, 8), (30, 39, 8), (70, 39, 8), (30.5, 51, 7.6),
                    (69.5, 51, 7.6), (33.5, 61.5, 7), (66.5, 61.5, 7), (38.5, 68, 5.8), (61.5, 68, 5.8)]:
        shapes.append(S(circ(x, y, r), "hair"))
    deco = []
    for x, y in [(32, 40), (68, 40), (33, 55), (67, 55), (37, 66), (63, 66), (34, 27), (66, 27)]:
        deco.append(S(line(flat(arc(x, y, 2.6, 2.6, 120, 380, 8)), 0.6), "hair2"))
    front = [cap(CAP)]
    for x, y in [(39.6, 25.4), (45.2, 23.4), (50.8, 23.2), (56.4, 23.6), (61.4, 25.6)]:
        front.append(S(circ(x, y, 4.2), "hair"))
    fdeco = [S(line(flat(arc(x, y, 1.8, 1.8, 150, 390, 6)), 0.55), "hair2") for x, y in [(45.2, 22.6), (56.4, 22.8)]]
    return style("curls", "Big Curls", hair_back=part(shapes, deco), hair_front=part(front, fdeco))


def braid():
    swept = [(35.2, 37), (35, 26), (40, 18.5), (50, 15.4), (60, 18.5), (65, 26), (64.8, 37), (63.2, 29.5), (59.5, 24.5), (53, 22.6),
             (46, 23.6), (40.5, 27.4), (37.6, 31)]
    front = [cap(swept)]
    pts = [(62.2, 43), (63.6, 50), (64.6, 57), (65.1, 64), (65.2, 71), (64.9, 78), (64.4, 85)]
    for k, (x, y) in enumerate(pts):
        front.append(S(ell(x, y, 4.3, 4.1, -20 if k % 2 else 20), "hair" if k % 2 == 0 else "hair2"))
    front += [S(blob([(61.5, 88), (67, 88), (68, 94), (64.2, 98), (60.6, 94)]), "hair"),
              S(ell(64.2, 88.4, 3.6, 1.8), "dress")]
    fdeco = [S(line([46, 18.5, 52, 22.4, 58, 24], 0.6), "hair2")]
    return style("braid", "Braid", hair_back=part([BEHIND]), hair_front=part(front, fdeco))


def bun():
    shapes = [S(circ(50, 10.5, 7.6), "hair"), S(ell(50, 30.5, 15.6, 16.8), "hair")]
    deco = [S(line(flat(arc(50, 10.5, 4.6, 4.6, 150, 400, 10)), 0.6), "hair2")]
    sleek = [(36, 35), (36, 25), (41, 18.5), (50, 16), (59, 18.5), (64, 25), (64, 35), (62, 27), (56, 23.2), (49, 24.4), (43, 23.4),
             (38.6, 27.6)]
    fdeco = [S(line([41, 22, 48, 19.4, 56, 20.6], 0.6), "hair2")]
    return style("bun", "Bun", hair_back=part(shapes, deco), hair_front=part([cap(sleek)], fdeco))


def pigtails():
    left = [(36.4, 34), (31.6, 40.5), (29.6, 50), (31, 60.5)]
    shapes = [BEHIND,
              tube(left, [6.4, 9, 8, 2.6])[0] | {"c": "hair"},
              tube(mirror(left), [6.4, 9, 8, 2.6])[0] | {"c": "hair"}]
    deco = [S(line([31.6, 44, 31, 51, 32.2, 57], 0.6), "hair2"), S(line([68.4, 44, 69, 51, 67.8, 57], 0.6), "hair2")]
    front = [cap(CAP), S(ell(36, 34.6, 2.2, 2.8, 20), "dress"), S(ell(64, 34.6, 2.2, 2.8, -20), "dress")]
    return style("pigtails", "Pigtails", hair_back=part(shapes, deco), hair_front=part(front))


def bob():
    back = S(blob([(33, 42), (33.4, 24), (41, 15.4), (50, 13.4), (59, 15.4), (66.6, 24), (67, 42), (66, 49.6), (59, 48.2),
                   (50, 47.8), (41, 48.2), (34, 49.6)]), "hair")
    blunt = [(35.4, 38), (35.2, 25), (40, 18), (50, 15), (60, 18), (64.8, 25), (64.6, 38), (63, 27.6), (50, 27.2), (37, 27.6)]
    sides = [tube([(37.2, 27), (36.6, 38), (37.4, 47.5)], [4.4, 4.8, 3.6])[0] | {"c": "hair"},
             tube(mirror([(37.2, 27), (36.6, 38), (37.4, 47.5)]), [4.4, 4.8, 3.6])[0] | {"c": "hair"}]
    fdeco = [S(line([44, 18.6, 44.6, 26.6], 0.55), "hair2"), S(line([56, 18.6, 55.4, 26.6], 0.55), "hair2")]
    return style("bob", "Bob", hair_back=part([back]), hair_front=part([cap(blunt)] + sides, fdeco))


# ---------- crowns ----------
def tiara():
    shapes = [S(polyp([(40.5, 21.5), (42, 17.2), (44.6, 19.2), (47.2, 14.2), (50, 10.6), (52.8, 14.2), (55.4, 19.2), (58, 17.2),
                       (59.5, 21.5), (55, 19.8), (50, 19.2), (45, 19.8)]), GOLD),
              S(circ(50, 15.8, 1.8), "#EF3E5C"), S(circ(44.9, 18.1, 1), "#7FD1FF"), S(circ(55.1, 18.1, 1), "#7FD1FF"),
              S(circ(50, 10.4, 1.3), "#FFFFFF")]
    deco = [S(circ(49.4, 15.2, 0.5), "#FFFFFF")]
    return style("tiara", "Tiara", crown=part(shapes, deco))


def tall_crown():
    shapes = [S(polyp([(40, 21), (39, 9), (44.6, 13.8), (50, 4.8), (55.4, 13.8), (61, 9), (60, 21)]), GOLD),
              S(rect(40, 17, 20, 4.2), GOLD2),
              S(circ(39, 8.8, 1.4), "#FFFFFF"), S(circ(50, 4.6, 1.5), "#FFFFFF"), S(circ(61, 8.8, 1.4), "#FFFFFF"),
              S(circ(50, 19.1, 1.6), "#EF3E5C"), S(circ(44.4, 19.1, 1.2), "#4BA6E6"), S(circ(55.6, 19.1, 1.2), "#4BA6E6"),
              S(rstar(50, 12.6, 2.4, 1.1, 0, 2), "#FFFFFF")]
    return style("crown", "Crown", crown=part(shapes))


def wreath():
    shapes, petals = [], ["#FF9AAE", "#FFFFFF", "#FFD447", "#C9A3F0"]
    spots = []
    for k, deg in enumerate([200, 223, 246, 270, 294, 317, 340]):
        x, y = 50 + 16 * math.cos(math.radians(deg)), 31 + 15.5 * math.sin(math.radians(deg))
        spots.append((x, y, k))
    for x, y, k in spots[:-1]:
        nx, ny = spots[k + 1][0], spots[k + 1][1]
        mx, my = (x + nx) / 2, (y + ny) / 2
        deg = math.degrees(math.atan2(ny - y, nx - x))
        shapes.append(S(ell(mx, my, 2.8, 1.4, deg), "#57C15A"))
    for x, y, k in spots:
        for j in range(5):
            px, py = at(x, y, 1.9, -90 + j * 72)
            shapes.append(S(circ(px, py, 1.75), petals[k % 4]))
        shapes.append(S(circ(x, y, 1.1), "#FF9F1C"))
    return style("wreath", "Flower Wreath", crown=part(shapes))


def big_bow():
    shapes = [S(polyp([(57, 16), (53.6, 23.5), (56.4, 22.6), (57.4, 25)]), "dress2"),
              S(polyp([(59, 16), (63.4, 23), (60.6, 22.4), (60.2, 25)]), "dress2"),
              S(ell(52.3, 13.4, 6.3, 4.2, -18), "dress"), S(ell(64.6, 12.8, 6.3, 4.2, 22), "dress"),
              S(ell(58, 15, 2.6, 2.9), "dress2")]
    deco = [S(line([49.5, 12.6, 54.5, 14.4], 0.6), "dress2"), S(line([67.6, 11.6, 62, 14.2], 0.6), "dress2")]
    return style("bow", "Big Bow", crown=part(shapes, deco))


def star_band():
    band = tube(arc(50, 31, 15.2, 14.6, 196, 344, 10), [2.4] * 3)[0] | {"c": "dress"}
    shapes = [band, S(rstar(56.5, 15.4, 6.6, 3, 12, 2), GOLD), S(rstar(43, 18.4, 3, 1.4, -10, 2), GOLD)]
    deco = sparkles([(64.5, 10), (62.6, 6.4)], GOLD, 1.3) + [S(circ(55.4, 14.6, 0.8), "#FFFFFF")]
    return style("starband", "Star Headband", crown=part(shapes, deco))


# ---------- extras ----------
def hand(xy):
    return S(circ(*xy, 3.7), "skin")


def wand():
    shapes = [S(bar(70.4, 87, 79.6, 62, 2), "#C08A4A"), S(rstar(80.6, 57.6, 6.6, 3, 10, 2), GOLD), hand(HAND_R)]
    deco = sparkles([(87.5, 51), (89, 59), (84, 48.5), (74.5, 52)], GOLD, 1.5) + [S(circ(79.6, 56.6, 1), "#FFFFFF")]
    return style("wand", "Magic Wand", extra=part(shapes, deco))


def bouquet():
    shapes = [S(polyp([(23, 73), (35, 73), (31.6, 89), (28.4, 89)]), "#FFFFFF"),
              S(ell(22.6, 72.2, 3.6, 1.8, -30), "#57C15A"), S(ell(35.6, 72.2, 3.6, 1.8, 30), "#57C15A")]
    for (x, y), c in zip([(24.8, 69.8), (29.2, 67.8), (33.6, 69.8), (27, 73.4), (31.6, 73.4)],
                         ["#EF3E5C", "#FF9AAE", "#FFD447", "#C9A3F0", "#FF8A33"]):
        shapes.append(S(circ(x, y, 3), c))
    shapes += [hand(HAND_L), S(ell(26.6, 85.2, 2.6, 1.6, -30), "dress"), S(ell(33.2, 85.2, 2.6, 1.6, 30), "dress"),
               S(circ(30, 85.4, 1.3), "dress2")]
    deco = [S(circ(x, y, 1), "#FFFFFF") for x, y in [(24.8, 69.8), (29.2, 67.8), (33.6, 69.8), (27, 73.4), (31.6, 73.4)]]
    return style("bouquet", "Bouquet", extra=part(shapes, deco))


def kitten():
    fur, fur2 = "#F6A23F", "#D9822A"
    tail = tube([(26, 130), (31.4, 128), (32.6, 121), (30, 117)], [2.6, 2.6, 2.4, 1.8])[0] | {"c": fur}
    shapes = [tail, S(ell(21, 126.5, 7.2, 7.6), fur), S(circ(21, 114.8, 6.2), fur),
              S(polyp([(15.6, 112.4), (15.8, 105.4), (20.2, 110)]), fur), S(polyp([(26.4, 112.4), (26.2, 105.4), (21.8, 110)]), fur),
              S(polyp([(16.6, 111.2), (16.8, 107.4), (19.2, 110)]), "#FFB3C1"), S(polyp([(25.4, 111.2), (25.2, 107.4), (22.8, 110)]), "#FFB3C1"),
              S(ell(21, 128, 4, 4.6), "#FFF3E0"), S(ell(18, 133, 2.6, 1.6), "#FFF3E0"), S(ell(24, 133, 2.6, 1.6), "#FFF3E0")]
    deco = [S(ell(18.6, 114.6, 1.1, 1.5), EYE), S(ell(23.4, 114.6, 1.1, 1.5), EYE),
            S(circ(18.3, 114.1, 0.4), "#FFFFFF"), S(circ(23.1, 114.1, 0.4), "#FFFFFF"),
            S(poly(20.2, 116.8, 21.8, 116.8, 21, 117.8), "#E8607A"),
            S(line([21, 117.8, 21, 118.6, 19.8, 119.2], 0.45), EYE), S(line([21, 118.6, 22.2, 119.2], 0.45), EYE),
            S(line([16, 117.6, 12.6, 117], 0.4), EYE), S(line([26, 117.6, 29.4, 117], 0.4), EYE),
            S(line([21, 108.8, 21, 111], 0.8), fur2), S(line([18.6, 109.6, 19.2, 111.4], 0.8), fur2), S(line([23.4, 109.6, 22.8, 111.4], 0.8), fur2)]
    return style("kitten", "Kitten", extra=part(shapes, deco))


def balloon():
    string = S(line(flat(smooth([(70.4, 82), (74.6, 66), (79.4, 52), (82, 41)], False)), 0.6), "#6A7489")
    shapes = [string, S(heart(82, 30.5, 19), "#EF3E5C"), S(poly(80.6, 41.6, 83.4, 41.6, 82, 39.6), "#C9303E")]
    deco = [S(ell(77.6, 26, 1.8, 3, 30), "#FFB3BE")]
    return style("balloon", "Heart Balloon", extra_back=part(shapes, deco))


def frog():
    g, g2 = "#6CC24A", "#4E9E33"
    shapes = [S(ell(79, 128, 8.2, 6), g), S(ell(79, 119, 7.2, 5.4), g), S(circ(75.2, 114.6, 2.9), g), S(circ(82.8, 114.6, 2.9), g),
              S(ell(73.2, 133.2, 3.2, 1.6), g2), S(ell(84.8, 133.2, 3.2, 1.6), g2),
              S(ell(79, 128.6, 4.6, 3.6), "#C9F2A6"),
              S(polyp([(76.4, 113.6), (76, 109), (77.8, 111), (79, 108.2), (80.2, 111), (82, 109), (81.6, 113.6)]), GOLD)]
    deco = [S(circ(75.2, 114.6, 1.4), EYE), S(circ(82.8, 114.6, 1.4), EYE), S(circ(74.8, 114.1, 0.45), "#FFFFFF"),
            S(circ(82.4, 114.1, 0.45), "#FFFFFF"), S(line(flat(arc(79, 119.6, 3.2, 1.8, 15, 165, 8)), 0.55), EYE),
            S(ell(74.4, 120, 1.2, 0.7), "#F49AAB"), S(ell(83.6, 120, 1.2, 0.7), "#F49AAB"), S(circ(79, 111.4, 0.6), "#EF3E5C")]
    return style("frog", "Frog Prince", extra=part(shapes, deco))


dressup = {
    "id": "princess", "box": [100, 140],
    "colors": [],
    "slots": {
        "skin": [["#FBE1CF", "#EFC4A8"], ["#F3C9A4", "#E2AA80"], ["#E3AD80", "#C98E5F"], ["#C68A5C", "#A86F45"],
                 ["#8F5A3A", "#744428"], ["#5E3B26", "#4A2C1B"]],
        "hair": [["#2A2228", "#4A3C48"], ["#4A2F23", "#6A4636"], ["#8B5A35", "#6E4426"], ["#9C3F22", "#7C2E17"],
                 ["#E2793A", "#C25E24"], ["#F2C75C", "#D9A63A"], ["#F1E6C8", "#D3C29A"], ["#F39BC6", "#D9739F"]],
        "dress": [["#F48FB8", "#D96A98", "#FFD3E4"], ["#E85D7E", "#C9405F", "#FFC2D0"], ["#E5484D", "#B92F35", "#FFC1C1"],
                  ["#FF8A65", "#E26A45", "#FFD2C2"], ["#F5C242", "#D9A21F", "#FFF0B8"], ["#7FD6B0", "#4FB287", "#D4F5E6"],
                  ["#2FB3B0", "#1E8F8D", "#BFEDEB"], ["#6BB8F0", "#4596D3", "#D3ECFF"], ["#C4A3F0", "#A07CD6", "#EEE2FF"],
                  ["#8E5CE6", "#6F3FC4", "#DCCBFF"]],
    },
    "layers": ["extra-back", "hair-back", "body", "dress", "face", "hair-front", "crown", "extra"],
    "base": {"body": body, "face": face},
    "categories": [
        {"id": "dress", "name": "Dress", "slot": "dress", "crop": [8, 0, 92, 140],
         "styles": [ball_gown(), puffy(), tutu(), mermaid_dress(), star_dress(), winter_gown()]},
        {"id": "hair", "name": "Hair", "slot": "hair", "crop": [20, 2, 80, 66],
         "styles": [head(long_hair()), head(curls()), head(braid()), head(bun()), head(pigtails()), head(bob())]},
        {"id": "skin", "name": "Skin", "slot": "skin", "crop": [28, 14, 72, 58], "styles": []},
        {"id": "crown", "name": "Crown", "crop": [28, 0, 72, 42],
         "styles": [{"id": "none", "name": "No crown", "layers": {}}, head(tiara()), head(tall_crown()), head(wreath()), head(big_bow()), head(star_band())]},
        {"id": "extra", "name": "Extra", "crop": [8, 18, 92, 140],
         "styles": [{"id": "none", "name": "Nothing", "layers": {}}, wand(), bouquet(), kitten(), balloon(), frog()]},
    ],
}
