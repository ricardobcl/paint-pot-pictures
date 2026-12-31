"""Shapes and helpers for drawing a picture on the 100 x 100 sheet, and Pic, which turns one into a PICS entry."""
import json, math, sys

R = lambda v: round(v, 2)

def rect(x, y, w, h): return {"r": [R(x), R(y), R(w), R(h)]}
def circ(x, y, r): return {"o": [R(x), R(y), R(r)]}
def ell(x, y, rx, ry, deg=0): return {"e": [R(x), R(y), R(rx), R(ry)] + ([R(deg)] if deg else [])}
def poly(*pts): return {"p": [R(v) for v in pts]}
def line(pts, w): return {"l": [R(v) for v in pts], "w": w}
def bline(c, n, x0, y0, x1, y1, wave=0):
    b = {"c": c, "n": n, "line": [R(x0), R(y0), R(x1), R(y1)]}
    if wave: b["wave"] = wave
    return b
def bradial(c, n, cx, cy, r0, r1, wave=0):
    b = {"c": c, "n": n, "radial": [R(cx), R(cy), R(r0), R(r1)]}
    if wave: b["wave"] = wave
    return b

def drawn_by():
    """The call that is drawing now: the outermost function between the module's own code and Pic.add, as its frame, or
    None for a shape added straight from the module. Everything one call of kid() or puff_cloud() adds is one figure."""
    f, out = sys._getframe(2), None
    while f and f.f_code.co_name != "<module>":
        if not f.f_code.co_name.startswith("<"): out = f
        f = f.f_back
    return out

class Pic:
    def __init__(self, id, name, level, sp, res):
        self.d = {"id": id, "name": name, "level": level, "sp": sp, "res": res}
        self.colors, self.shapes, self.deco = [], [], []
        self.by, self.deco_by, self.fx = [], [], {}   # who drew each shape and detail, and paints woken by hand (alive.py)
    def pal(self, *hexes):
        start = len(self.colors) + 1
        self.colors.extend(hexes)
        return start
    def add(self, shape, c=None, band=None, inside=None):
        shape = dict(shape)
        if band: shape["band"] = band
        else: shape["c"] = c
        if inside: shape["in"] = inside
        self.shapes.append(shape)
        self.by.append(drawn_by())
    def dec(self, shape, color):
        shape = dict(shape)
        shape["c"] = color
        self.deco.append(shape)
        self.deco_by.append(drawn_by())
    def wake(self, kind, *paints):
        """What moves in the parts painted with these paints: a kind of alive.py's, or None for nothing."""
        for c in paints: self.fx[c] = kind
    def js(self):
        head = json.dumps(self.d)[:-1]
        out = "  " + head + ",\n   \"colors\": " + json.dumps(self.colors) + ",\n   \"shapes\": [\n"
        out += ",\n".join("    " + json.dumps(s) for s in self.shapes) + "],\n   \"deco\": [\n"
        out += ",\n".join("    " + json.dumps(s) for s in self.deco) + "]}"
        return out

class Art(Pic):
    """A sticker, a scene or a dress-up part: drawn straight onto the screen as a cartoon, never cut into sections.

    Same API as Pic (pal, add, dec). Every shape gets an ink outline, except where it touches shapes of the same
    color added right before it: those merge, so build a part from several same-colored shapes in a row."""
    def __init__(self, id, name, w=100, h=100):
        self.d = {"id": id, "name": name, "box": [w, h]}
        self.colors, self.shapes, self.deco = [], [], []
        self.by, self.deco_by, self.fx = [], [], {}

def flower(p, cx, cy, petal_r, dist, petal_cs, center_c, center_r):
    for k in range(5):
        a = math.radians(-90 + k * 72)
        p.add(circ(cx + dist * math.cos(a), cy + dist * math.sin(a), petal_r), petal_cs[k % len(petal_cs)])
    p.add(circ(cx, cy, center_r), center_c)


def star(cx, cy, R, r): return {"star": [R_(cx), R_(cy), R_(R), R_(r)]}
R_ = R

def flat(pts): return [v for q in pts for v in q]

def smooth(pts, closed=True, steps=6):
    """Catmull-Rom curve through the control points."""
    n, out = len(pts), []
    for i in range(n if closed else n - 1):
        p0 = pts[(i - 1) % n] if closed else pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if closed else pts[min(i + 2, n - 1)]
        for k in range(steps):
            t = k / steps
            out.append(tuple(0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                    + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    if not closed: out.append(pts[-1])
    return out

def blob(pts, steps=6): return poly(*flat(smooth(pts, True, steps)))
def curve(pts, w, steps=6): return line(flat(smooth(pts, False, steps)), w)
def polyp(pts): return poly(*flat(pts))

def arc(cx, cy, rx, ry, a0, a1, n=12):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]

def heart(cx, cy, s, n=24, deg=0):
    """A heart about s wide, centred on (cx, cy), its tip down; deg turns it (deg = a + 90 points the tip back
    towards a centre that lies at angle a + 180 from it)."""
    pts = []
    for k in range(n):
        t = 2 * math.pi * k / n
        pts.append((cx + s / 32 * 16 * math.sin(t) ** 3,
                    cy - s / 32 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) - s * 0.05))
    if deg:
        c, sn = math.cos(math.radians(deg)), math.sin(math.radians(deg))
        pts = [(cx + (x - cx) * c - (y - cy) * sn, cy + (x - cx) * sn + (y - cy) * c) for x, y in pts]
    return polyp(pts)

def sparkle(cx, cy, R, r):
    return polyp([(cx + (R if k % 2 == 0 else r) * math.cos(math.radians(-90 + 45 * k)),
                   cy + (R if k % 2 == 0 else r) * math.sin(math.radians(-90 + 45 * k))) for k in range(8)])


def at(cx, cy, r, deg):
    """The point r away from (cx, cy), at angle deg (0 is to the right, 90 is down)."""
    a = math.radians(deg)
    return cx + r * math.cos(a), cy + r * math.sin(a)

def turn(pts, cx, cy, deg):
    """The points turned by deg around (cx, cy)."""
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in pts]

def rstar(cx, cy, R, r, deg=0, steps=4):
    """A five-pointed star with softly rounded points."""
    pts = [(cx + (R if k % 2 == 0 else r) * math.cos(math.radians(-90 + 36 * k)),
            cy + (R if k % 2 == 0 else r) * math.sin(math.radians(-90 + 36 * k))) for k in range(10)]
    return blob(turn(pts, cx, cy, deg), steps)

def bar(x0, y0, x1, y1, w):
    """A straight bar as a polygon, so it can clip other shapes."""
    a = math.atan2(y1 - y0, x1 - x0)
    nx, ny = -math.sin(a) * w / 2, math.cos(a) * w / 2
    return polyp([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)])

def heart_pt(cx, cy, s, t):
    """The point at t (0 to 2 pi) on the outline of heart(cx, cy, s)."""
    return (cx + s / 32 * 16 * math.sin(t) ** 3,
            cy - s / 32 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) - s * 0.05)

def tube(center, widths, steps=6):
    """A band along a smooth centre line, its width eased between the given widths; returns the shape and the line."""
    pts = smooth(center, False, steps)
    n = len(pts)
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        (x0, y0), (x1, y1) = pts[max(i - 1, 0)], pts[min(i + 1, n - 1)]
        d = math.hypot(x1 - x0, y1 - y0) or 1
        nx, ny = -(y1 - y0) / d, (x1 - x0) / d
        t = i / (n - 1) * (len(widths) - 1)
        k = min(int(t), len(widths) - 2)
        w = widths[k] + (widths[k + 1] - widths[k]) * (t - k)
        left.append((x + nx * w / 2, y + ny * w / 2))
        right.append((x - nx * w / 2, y - ny * w / 2))
    return polyp(left + right[::-1]), pts
