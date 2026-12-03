"""The generated pictures for level 6 (about 600 sections, 40-50 colours each)."""
import math, random, sys
from shapes import *

pics = []

# ---------- Mandala ----------
p = Pic("mandala", "Mandala", 6, 8, 800)
bg = p.pal("#F4F0FF", "#E8E0FF", "#D9CCFA", "#C8B7F2")
rose = p.pal("#FFD6E0", "#FFB3C6", "#FF8FAB", "#F06292")
coral = p.pal("#FFDCC5", "#FFBC97", "#F7965E", "#E06D35")
gold = p.pal("#FFF3C4", "#FFE066", "#FFC93C", "#E5A50A")
lime = p.pal("#EEF8CC", "#D3EE8F", "#B5DB5C", "#8DBF3F")
mint = p.pal("#D8F3DC", "#A7E3B8", "#74C69D", "#40916C")
teal = p.pal("#CFF4F6", "#90E0EF", "#48CAE4", "#0096C7")
indigo = p.pal("#D4DAFF", "#A6B4FF", "#7B8CF2", "#5465D6")
violet = p.pal("#EBD9FF", "#D0A8F5", "#B47BE8", "#9150D4")
magenta = p.pal("#FFD6F2", "#F7A1D9", "#E86FC0", "#C9469F")
earth = p.pal("#F0E2D2", "#DBBE9E", "#BC9168", "#8F6644")
navy = p.pal("#3C4A7A", "#232B52")
white = p.pal("#FFFFFF")
cream = p.pal("#FFF8E6")
C = 50
def at(r, deg):
    a = math.radians(deg)
    return C + r * math.cos(a), C + r * math.sin(a)
p.add(rect(0, 0, 100, 100), band=bradial(bg, 4, C, C, 42, 60, 0.02))
for cx, cy, a0 in [(0, 0, 0), (100, 0, 90), (100, 100, 180), (0, 100, 270)]:
    p.add(circ(cx, cy, 17), band=bradial(lime, 4, cx, cy, 10, 17))
    p.add(circ(cx, cy, 10), band=bradial(coral, 4, cx, cy, 4.5, 10))
    p.add(circ(cx, cy, 4.5), rose + 3)
    for j in range(5):
        a = math.radians(a0 + 9 + j * 18)
        p.add(circ(cx + 13.5 * math.cos(a), cy + 13.5 * math.sin(a), 1.1), white)
for i in range(12):
    a = i * 30
    p.add(poly(*at(41, a - 9), *at(48.5, a), *at(41, a + 9)), band=bradial(earth, 4, C, C, 43, 48.5))
    a2 = a + 15
    p.add(poly(*at(40, a2 - 6), *at(46.5, a2), *at(40, a2 + 6)), band=bradial(magenta + 2, 2, C, C, 43, 46.5))
for i in range(24):
    p.add(circ(*at(39.5, i * 15), 3.6), band=bradial(mint, 4, C, C, 36, 43))
for i in range(24):
    p.add(circ(*at(40.2, i * 15), 1.1), gold + 1)
p.add({"ring": [C, C, 35.5, 2.4]}, navy + 1)
for i in range(36):
    p.add(circ(*at(35.5, i * 10), 0.85), white)
for i in range(16):
    a = i * 22.5
    p.add(ell(*at(28.5, a), 6.8, 3.6, a), band=bradial(violet if i % 2 == 0 else indigo, 4, C, C, 21.5, 35.5))
    p.add(ell(*at(28.8, a), 3.8, 1.7, a), band=bradial(magenta, 2, C, C, 25, 32.6))
    p.add(circ(*at(33, a + 11.25), 1.8), rose + 2)
p.add({"ring": [C, C, 21, 1.6]}, navy)
for i in range(24):
    p.add(circ(*at(21, i * 15 + 7.5), 0.75), gold)
for i in range(12):
    a = i * 30 + 15
    p.add(ell(*at(15.8, a), 5, 2.7, a), band=bradial(teal, 4, C, C, 11, 21))
    p.add(circ(*at(17.5, i * 30), 1.3), gold + 2)
p.add({"ring": [C, C, 10.5, 1.4]}, gold + 3)
for i in range(8):
    a = i * 45
    p.add(ell(*at(7.2, a), 3.2, 1.9, a), band=bradial(rose, 4, C, C, 4.5, 10.4))
p.add(circ(C, C, 4.5), band=bradial(gold, 3, C, C, 0, 4.5))
p.add(circ(C, C, 1.2), cream)
pics.append(p)

# ---------- Coral Reef ----------
p = Pic("reef", "Coral Reef", 6, 6, 800)
water = p.pal("#BDEBFF", "#8FDAF7", "#5FC3EC", "#3AA4DB", "#2A7FBF")
ray = p.pal("#E2F7FF")
sand = p.pal("#F6E3B4", "#EBCD8E", "#D9B26C")
rock = p.pal("#B7A9C9", "#978AAE", "#74688F")
pinkc = p.pal("#FFB3C6", "#FF7FA3", "#E8507E")
fan = p.pal("#E0C3FC", "#C08CF2", "#9B5DE5")
brain = p.pal("#D8F3A6", "#B5DB6E", "#8DBF3F")
tube = p.pal("#FFD39A", "#FFA94D", "#F07F1E")
anem = p.pal("#FF9EE5", "#E055C1")
weed = p.pal("#8BD8A5", "#4FB477", "#2E8B57")
clown = p.pal("#FF8C42", "#E8661A")
white = p.pal("#FFFFFF")
tang = p.pal("#6EC6FF", "#2F7EEB", "#1E4FBF")
ytang = p.pal("#FFE45E", "#F7C400")
angel = p.pal("#B8F2E6", "#5E60CE")
turtle = p.pal("#A3B86C", "#7E9A48", "#5B7532", "#C9D88F")
starc = p.pal("#FF6B6B", "#D64545")
shell = p.pal("#FFF1E0", "#F2C9A0")
jelly = p.pal("#F3D9FF", "#DDB2F7")
silver = p.pal("#E3E8EE", "#B8C2CC")
EYE = "#14213D"
p.add(rect(0, 0, 100, 100), band=bline(water, 5, 0, 0, 0, 100, 0.03))
for pts in ([20, 0, 30, 0, 48, 70, 38, 70], [45, 0, 52, 0, 64, 60, 57, 60], [70, 0, 78, 0, 86, 55, 80, 55]):
    p.add(poly(*pts), ray)
p.add(poly(0, 82, 10, 74, 22, 76, 30, 70, 42, 74, 56, 68, 68, 73, 80, 70, 92, 75, 100, 72, 100, 92, 0, 92), band=bline(rock, 3, 0, 68, 0, 92, 0.05))
sb = bline(sand, 3, 0, 86, 0, 100, 0.04)
p.add(ell(30, 100, 48, 12), band=sb)
p.add(ell(78, 102, 42, 13), band=sb)
p.add(rect(0, 93, 100, 7), band=sb)
for k, pts in enumerate([[4, 96, 2, 86, 6, 76, 3, 66, 6, 58], [10, 97, 13, 88, 9, 80, 12, 71], [94, 96, 97, 86, 93, 77, 96, 68, 93, 60], [48, 95, 46, 88, 49, 81]]):
    p.add(line(pts, 2.6), weed + k % 3)
cb = bline(pinkc, 3, 0, 60, 0, 92)
for pts in ([22, 92, 22, 72], [22, 84, 16, 76, 14, 68], [22, 82, 28, 74, 30, 66], [16, 76, 19, 68], [28, 74, 25, 67], [14, 68, 12, 63], [30, 66, 33, 61]):
    p.add(line(pts, 2.6), band=cb)
p.add(line([74, 93, 74, 85], 2.2), fan + 2)
p.add(ell(74, 76, 13, 11), band=bradial(fan, 3, 74, 87, 2, 14), inside=rect(0, 0, 100, 86))
p.add(ell(44, 91, 7, 5), band=bradial(brain, 3, 43, 89, 0, 7.5))
tb = bline(tube, 3, 0, 78, 0, 94)
for x, y, w, h in [(55, 82, 2.4, 11), (58, 79, 2.6, 14), (61.5, 84, 2.3, 9), (64.3, 86, 2.2, 7)]:
    p.add(rect(x, y, w, h), band=tb)
    p.add(ell(x + w / 2, y, w / 2, 0.9), band=tb)
for j in range(9):
    a = -150 + j * 15
    p.add(ell(88 + 4.5 * math.cos(math.radians(a)), 93 + 4.5 * math.sin(math.radians(a)), 4.2, 1.3, a), anem + j % 2)
p.add(ell(88, 94.5, 5, 2.2), anem + 1)
def fish(x, y, length, height, facing, tailc, **body):
    tx = x - facing * length * 0.95
    p.add(poly(tx, y, tx - facing * height * 0.9, y - height * 0.85, tx - facing * height * 0.9, y + height * 0.85), tailc)
    p.add(ell(x, y, length, height), **body)
    p.dec(circ(x + facing * length * 0.55, y - height * 0.2, max(0.45, height * 0.16)), EYE)
fish(82, 80, 5, 3, -1, clown + 1, band=bline(clown, 2, 77, 80, 87, 80))
p.add(ell(79.5, 80, 0.8, 3), white, inside=ell(82, 80, 5, 3))
p.add(ell(83, 80, 0.7, 3), white, inside=ell(82, 80, 5, 3))
fish(40, 42, 9, 5.5, 1, ytang, band=bline(tang, 3, 40, 36.5, 40, 47.5))
p.dec(line([36, 38.5, 40, 40.5, 45, 40, 47, 38.5], 0.8), EYE)
fish(66, 30, 6.5, 5.5, -1, ytang + 1, band=bradial(ytang, 2, 64, 28, 0, 7))
p.add(poly(17, 24.5, 21, 18, 23, 24.8), angel + 1)
p.add(poly(17, 35.5, 21, 42, 23, 35.2), angel + 1)
p.add(poly(25, 30, 28.5, 26.5, 28.5, 33.5), angel)
p.add(ell(20, 30, 5.5, 6.8), angel)
p.add(ell(18.2, 30, 0.9, 6.8), angel + 1, inside=ell(20, 30, 5.5, 6.8))
p.add(ell(21.8, 30, 0.9, 6.8), angel + 1, inside=ell(20, 30, 5.5, 6.8))
p.dec(circ(16.6, 28.8, 0.7), EYE)
for x, y in [(62, 44), (68, 42), (74, 45), (66, 48), (72, 50), (78, 48), (60, 49)]:
    fish(x, y, 2.4, 1.1, 1, silver + 1, band=bline(silver, 2, x, y - 1.1, x, y + 1.1))
for e in [(57, 53.5, 6, 2, -40), (56, 70, 5.5, 1.9, 35), (41, 56.5, 3.6, 1.5, 25), (41, 67, 3.6, 1.5, -25)]:
    p.add(ell(*e), turtle + 3)
p.add(ell(50, 62, 10, 7, -10), band=bradial(turtle, 3, 50, 62, 0, 10))
p.add(circ(61.5, 58.5, 2.8), turtle + 3)
p.dec(circ(62.6, 57.6, 0.5), EYE)
for pts in ([46, 58, 50, 56, 54, 58, 54, 63, 50, 65, 46, 63, 46, 58], [46, 58, 42, 59], [54, 58, 57.5, 57.5], [54, 63, 57.5, 64.5], [46, 63, 42.5, 64.5], [50, 56, 50.5, 55.3], [50, 65, 49.5, 68.5]):
    p.dec(line(pts, 0.45), "#4A6128")
p.add(ell(86, 22, 6, 5), band=bradial(jelly, 2, 86, 22, 0, 6), inside=rect(0, 0, 100, 22))
p.add(ell(86, 22, 6, 1.1), jelly + 1)
for x0 in (82, 85, 88, 90.5):
    p.dec(line([x0, 23, x0 - 1, 27, x0 + 1, 31, x0 - 0.5, 35], 0.5), "#C79BE8")
p.add({"star": [36, 96.5, 3.4, 1.5]}, band=bradial(starc, 2, 36, 96.5, 0, 3.4))
p.add({"star": [67, 97.5, 2.8, 1.3]}, starc + 1)
p.add(ell(14, 96.5, 2.4, 1.7), band=bline(shell, 2, 11.6, 96.5, 16.4, 96.5))
p.add(ell(52, 97.6, 2, 1.4), shell + 1)
p.add(circ(7, 93, 4), rock + 2)
p.add(circ(97, 90, 3.5), rock + 1)
for x, y, r in [(44, 28, 1.2), (45.5, 23, 0.9), (43, 18, 1.4), (70, 16, 1), (72, 11, 1.3), (30, 50, 1), (29, 45, 0.8)]:
    p.add(circ(x, y, r), white)
pics.append(p)

# ---------- Night City ----------
p = Pic("city", "Night City", 6, 6, 800)
rnd = random.Random(7)
sky = p.pal("#0B1026", "#151C40", "#222A5C", "#34307A", "#4B3A8C")
moon = p.pal("#FFF6D8", "#FFE9A6")
glow = p.pal("#3C4A8A")
starc = p.pal("#FFFFFF")
far = p.pal("#2A2550", "#221D40")
ramps = {name: p.pal(*cs) for name, cs in [
    ("blue", ("#3D5A80", "#33506F", "#283F5C")),
    ("purple", ("#5E548E", "#4F4579", "#3F3762")),
    ("teal", ("#2A6F75", "#225C61", "#1A484C")),
    ("brick", ("#8C4A4A", "#763D3D", "#5E3030")),
    ("gray", ("#6C7A89", "#5A6775", "#46525E"))]}
lit = p.pal("#FFE8A3", "#FFD166", "#FFB347")
darkw = p.pal("#1B2238", "#2B3352")
bridge = p.pal("#C44536", "#9C2F24")
water = p.pal("#1D2B5A", "#18234B", "#121B3B", "#0D142D")
refl = p.pal("#E8C36A", "#B9934A")
shore = p.pal("#565D6B")
neon = p.pal("#FF5DA2", "#5DF2FF")
p.add(rect(0, 0, 100, 100), band=bline(sky, 5, 0, 0, 0, 46, 0.02))
placed = 0
while placed < 18:
    x, y = rnd.uniform(2, 98), rnd.uniform(2, 34)
    if math.hypot(x - 80, y - 16) < 13: continue
    p.add(circ(x, y, 0.8), starc)
    placed += 1
p.add(circ(80, 16, 10.5), glow)
p.add(circ(80, 16, 6.5), band=bradial(moon, 2, 78, 14, 0, 8))
pts, x = [0, 62], 0
while x < 100:
    w, h = rnd.uniform(3.5, 7), rnd.uniform(36, 50)
    pts += [x, h, min(100, x + w), h]
    x += w
pts += [100, 62]
p.add(poly(*pts), band=bline(far, 2, 0, 36, 0, 62))
def building(x, w, top, kind, roof=None):
    c = ramps[kind]
    band = bline(c, 3, x, 0, x + w, 0)
    if roof == "tri": p.add(poly(x - 0.6, top + 0.2, x + w / 2, top - 6, x + w + 0.6, top + 0.2), c + 2)
    p.add(rect(x, top, w, 62 - top), band=band)
    if roof == "step":
        p.add(rect(x + w * 0.2, top - 6, w * 0.6, 6.2), band=band)
        p.add(rect(x + w * 0.38, top - 10, w * 0.24, 4.2), band=band)
    if roof == "antenna":
        p.dec(line([x + w / 2, top, x + w / 2, top - 6], 0.5), "#9AA4B5")
        p.dec(circ(x + w / 2, top - 6, 0.6), "#FF5D5D")
    ww, wh, gx, gy, m = 1.8, 2.4, 1.2, 1.6, 1.4
    cols = int((w - 2 * m + gx) // (ww + gx))
    rows = int((62 - top - 2 * m - 1 + gy) // (wh + gy))
    x0 = x + (w - (cols * ww + (cols - 1) * gx)) / 2
    for r in range(rows):
        for ci in range(cols):
            colr = lit + rnd.randrange(3) if rnd.random() < 0.55 else darkw + rnd.randrange(2)
            p.add(rect(x0 + ci * (ww + gx), top + m + r * (wh + gy), ww, wh), colr)
for args in [(2, 8, 46, "teal"), (11, 9, 40, "purple", "antenna"), (21, 11, 44, "gray"),
             (34, 9, 30, "blue", "antenna"), (43.5, 7, 40, "brick"), (51, 10, 22, "purple", "step"), (61.5, 8, 36, "teal", "tri"),
             (70, 11, 28, "gray", "antenna"), (81.5, 7.5, 42, "blue"), (89.5, 10.5, 33, "brick", "step")]:
    building(*args)
p.add(rect(44.2, 43.6, 5.6, 2), neon)
p.add(rect(82.3, 46.5, 5.9, 1.9), neon + 1)
p.add(rect(8, 42, 2.4, 20), bridge + 1)
p.add(rect(26, 42, 2.4, 20), bridge + 1)
p.add(rect(0, 57.6, 35, 2.2), bridge)
for pts in ([9.2, 42, 0, 57.6], [9.2, 42, 18, 57.6], [27.2, 42, 18, 57.6], [27.2, 42, 35, 57.6]):
    p.dec(line(pts, 0.4), "#E27D60")
p.add(rect(0, 62, 100, 1.8), shore)
p.add(rect(0, 63.8, 100, 36.2), band=bline(water, 4, 0, 63.8, 0, 100, 0.04))
for k, cx in enumerate([6, 15.5, 26.5, 38.5, 47, 56, 65.5, 75.5, 85, 94.5]):
    for j, (y, rx) in enumerate([(67, 2.2), (71.5, 1.8), (76, 1.5), (81, 1.2)]):
        p.add(ell(cx + (0.4 if j % 2 else -0.4), y, rx, 0.9), refl + (k + j) % 2)
for j in range(5):
    p.add(ell(80, 66 + 4 * j, 4 - 0.6 * j, 0.9), moon + 1)
p.add(poly(18, 84, 36, 84, 33.5, 87.5, 20.5, 87.5), ramps["gray"] + 2)
p.add(rect(22, 81, 9, 3), ramps["gray"])
for wx in (23, 25.6, 28.2):
    p.add(rect(wx, 81.7, 1.6, 1.4), lit + 1)
p.add(ell(27, 90, 3, 0.8), refl)
pics.append(p)
