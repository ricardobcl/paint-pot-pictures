"""Tea Party Count's own art: a teacup, a cupcake and a teapot, drawn like the stickers. The game swaps the
cupcake's icing colors (paints 3 and 4) to make pink, yellow and other cakes, and the cup's (paints 1 and 2)."""
import math
from shapes import *
from stickers import pals, eyes, cheeks, smile, INK, WHITE

art = []

# ---------- Teacup: a round cup of tea with a handle, a heart on its side ----------
a = Art("cup", "Teacup", 100, 80)
china, rim, tea, tea2, heart_c = pals(a, "#FF9AC8", "#FFFFFF", "#C9814A", "#E5A26E", "#EF3E5C")
a.add({"ring": [80, 40, 11, 6]}, china)
a.add(ell(50, 70, 16, 5), china)
a.add(poly(*flat(arc(50, 24, 40, 44, 0, 180, 24))), china)
a.add(ell(50, 24, 40, 9), rim)
a.add(ell(50, 25, 33, 6), tea)
a.add(ell(46, 24.2, 14, 2), tea2)
a.add(heart(50, 47, 18), heart_c)
art.append(a)

# ---------- Cupcake: a paper case, a swirl of icing and a cherry ----------
a = Art("cake", "Cupcake", 100, 100)
case, case2, icing, icing2, cherry, stem = pals(a, "#7FC3F0", "#B5DDF7", "#FF8FBF", "#FFC2DE", "#EF3E5C", "#3E9F4B")
cup = poly(20, 56, 80, 56, 71, 96, 29, 96)
a.add(cup, case)
for i in range(4):
    x0 = 25 + i * 13.5
    a.add(poly(x0, 56, x0 + 6.5, 56, x0 + 5, 96, x0 - 1.5 + (1.6 if i == 0 else 0), 96), case2, inside=cup)
a.add(blob([(12, 58), (13, 46), (22, 40), (21, 31), (33, 27), (37, 17), (50, 13), (63, 17), (67, 27), (79, 31), (78, 40),
            (87, 46), (88, 58), (70, 63), (50, 61), (30, 63)], 3), icing)
a.add(blob([(28, 38), (38, 32), (50, 34), (62, 32), (72, 38), (62, 43), (40, 43)], 3), icing2)
a.add(line([56, 9, 61, 1], 2.4), stem)
a.add(circ(54, 12, 7.5), cherry)
a.dec(ell(51.5, 9.5, 2.2, 1.4, -30), "#FFC2CF")
art.append(a)
