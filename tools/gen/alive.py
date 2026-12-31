"""What moves in a painted picture. Nothing here changes how a picture is cut or painted: it goes to ALIVE in index.html,
beside the pictures, so it may change for a published one too.

A finished picture's figures move. A figure is whatever one call of a drawing function added (kid(), puff_cloud()), and
how it moves follows from the function's name, below. One with eyes breathes and hops, whatever its name. Shapes added
straight from a module are sorted out in the page: see castOf() in index.html.

While she paints, the backgrounds she has painted move. Which paint gets which movement is worked out from its color
and where it is (wakesOf() in index.html). FX corrects that by hand, by paint number; a new picture says it itself, with
p.wake("stars", night, night + 1). The kinds are FX_KINDS."""
import re

FX_KINDS = ("sky", "stars", "water", "bubbles", "snow", "hearts", "magic", "meadow", "petals", "fireflies", "gold")
# How a figure without eyes moves, by the name of the function that drew it: the first that matches.
MOVES = [
    ("drift", r"cloud|foam|steam"),
    ("sun", r"^sun$|^shine$"),
    ("float", r"butterfly|bee$|gull_fly|pterosaur|^balloon|bubbles|flake|^drop$|firework|^puff"),
    ("swim", r"(?<!star)fish|whale|^ray$|dolphin|seahorse|turtle"),
    ("nod", r"^head$|bear_face|deer_head|^bust$|^who$"),   # a face drawn on its own: it stretches, but never leaves its body
    ("sway", r"flower|tulip|daisy|rose|poppy|bluebells|hollyhock|cosmos|stem|fern|kelp|reeds|bulrush|grass|frond|palm|tree|"
             r"pine|leaf|feather|trumpet|anemone|acacia|hibiscus|swirl|floss|lantern|plant|petals|bunch"),
]
# Paints put right by hand: { picture: { paint: kind, or None for no movement } }.
FX = {
    "fish": {1: "bubbles"}, "sea": {1: "bubbles"}, "frog-prince": {1: "water"},           # water, not sky
    "robin": {1: "snow"}, "penguin-family": {1: "snow", 2: "snow"}, "polar-bears": {1: "snow", 2: "snow", 3: "snow"},
    "bath-time": {1: "bubbles", 2: "bubbles"}, "fox-cub": {1: "petals", 2: "petals"}, "princess-face": {6: None},
    "hollow-tree": {3: None}, "heart-mandala": {22: None, 23: None}, "waterhole": {4: "magic"}, "dolphins": {2: "magic"},
    "bear-forest": {3: "magic"}, "rainbow-town": {3: "magic"}, "candy-shop": {2: "magic"},
    "mermaid-lagoon": {1: "bubbles", 2: "bubbles", 3: "bubbles", 4: "bubbles", 6: "bubbles"}, "rock-pool": {3: "bubbles"},
    "reef": {1: "bubbles", 2: "bubbles", 3: "bubbles", 4: "bubbles", 6: "bubbles"}, "royal-parade": {23: None, 24: None},
    "birthday-party": {18: None}, "mom-and-baby": {5: None}, "blue-horse": {3: None, 5: None, 6: "magic", 7: None},
    "planet": {1: "stars"}, "starry-night": {2: "stars", 3: "stars", 5: "stars"},
}


def move_of(name):
    return next((m for m, names in MOVES if re.search(names, name)), "")


def runs(numbers):
    """[4, 5, 6, 9] as [4, 3, 9, 1]: each run's first number and its length."""
    out = []
    for n in numbers:
        if out and n == out[-2] + out[-1]: out[-1] += 1
        else: out += [n, 1]
    return out


def cast(p):
    """The figures of a picture: [how it moves, the runs of its shapes, the runs of its details], in drawing order."""
    out = {}
    for k, frames in enumerate((p.by, p.deco_by)):
        for i, f in enumerate(frames):
            if f: out.setdefault(id(f), (f, [], []))[k + 1].append(i)
    return [[move_of(f.f_code.co_name), runs(s), runs(d)] for f, s, d in out.values() if s]


def alive(pics):
    """ALIVE: { picture: { cast, fx } }, for the pictures drawn in tools/gen, and FX for the ones in handmade.json."""
    out = {}
    for p in pics:
        c, fx = cast(p), {**p.fx, **FX.get(p.d["id"], {})}
        if c: out.setdefault(p.d["id"], {})["cast"] = c
        if fx: out.setdefault(p.d["id"], {})["fx"] = {str(k): v for k, v in sorted(fx.items())}
    for i, fx in FX.items():
        out.setdefault(i, {}).setdefault("fx", {str(k): v for k, v in sorted(fx.items())})
    return out


def check(known, colors):
    """What's wrong in ALIVE: colors is { picture: how many paints it has }."""
    errors = []
    for i, a in known.items():
        if i not in colors:
            errors.append(f"alive.py: there is no picture {i}")
            continue
        for c, kind in a.get("fx", {}).items():
            if not 1 <= int(c) <= colors[i]: errors.append(f"{i}: alive.py wakes paint {c}, but there are {colors[i]}")
            if kind is not None and kind not in FX_KINDS: errors.append(f"{i}: alive.py has no movement called {kind}")
    return errors
