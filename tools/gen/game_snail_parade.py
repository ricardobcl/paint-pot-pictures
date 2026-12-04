"""Snail Parade's own art: a chunky, smiling snail drawn like the stickers, and a puddle. The game swaps the snail's
shell colors (paints 1 to 3) to tell the two snails apart."""
import math
from shapes import *
from stickers import pals, eyes, cheeks, INK, WHITE

art = []

# ---------- Snail: crawling to the right, a big round shell, eyes on stalks ----------
a = Art("snail", "Snail", 100, 84)
shell, shell2, body = pals(a, "#FF8FBF", "#FFC2DE", "#FFE08A")
# the foot: one long soft body, its head raised at the right
foot, _ = tube([(4, 78), (30, 74.5), (58, 73), (76, 70), (84, 56), (84, 40)], [3, 10, 13, 14, 17, 18], 5)
a.add(foot, body)
a.add(circ(83, 40, 13), body)
# eye stalks, behind the head's outline
for x0, x1, y1 in [(78, 72, 12), (88, 92, 13)]:
    a.add(line([x0, 32, x1, y1], 4.2), body)
    a.add(circ(x1, y1, 6.6), body)
# the shell, with its swirl
cx, cy, r = 42, 44, 29
a.add(circ(cx, cy, r), shell)
pts = []
for k in range(40):
    t = k / 39 * 4.4 * math.pi
    rr = 2 + (r - 10) * t / (4.4 * math.pi)
    pts.append((cx + rr * math.cos(t + 2.2), cy + rr * math.sin(t + 2.2)))
sw, _ = tube(pts, [2.5, 6.5, 1], steps=3)
a.add(sw, shell2, inside=circ(cx, cy, r - 1))
a.dec(ell(cx - 12, cy - 18, 7, 3.6, -35), "#FFFFFFB0")
# the face
for x, y in [(72, 12), (92, 13)]:
    a.dec(circ(x, y, 3.6), INK)
    a.dec(circ(x - 1.2, y - 1.4, 1.4), WHITE)
a.dec(line(flat(arc(86, 45, 5, 3.6, 15, 165)), 2.2), INK)
cheeks(a, 77.5, 95, 46, 2.8)
art.append(a)

# ---------- Puddle: a flat blue splash with ripples ----------
a = Art("puddle", "Puddle", 100, 50)
water, water2, water3 = pals(a, "#7FC8F5", "#B8E3FB", "#4BA6E6")
a.add(blob([(8, 26), (14, 14), (30, 10), (44, 14), (58, 8), (76, 10), (92, 20), (90, 34), (74, 42), (54, 40), (36, 44),
            (16, 40)], 4), water)
a.add(ell(52, 26, 22, 8), water2)
a.add(ell(52, 26, 11, 3.6), water)
a.dec(ell(26, 20, 6, 2.4, -10), "#FFFFFFCC")
a.dec(ell(76, 18, 4, 1.8, 10), "#FFFFFFCC")
art.append(a)
