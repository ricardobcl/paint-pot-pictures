---
name: paint-pot-picture
description: Draw new pictures for Paint Pot Pictures, the kids' color-by-number game in this repo, and publish them to GitHub Pages. Use when asked for more pictures, a new shelf or theme, or changes to the picture tools in tools/.
---

# Drawing Paint Pot Pictures

`tools/build.py` writes the pictures (`PICS`) into `index.html` from the Python modules in `tools/gen`. A picture is a
list of shapes on a 100 x 100 sheet; the game cuts it into numbered sections that a child taps to paint, on an iPad,
pinching to zoom on small parts.

## Rules

- **Never change a published picture's id, shapes, colors, deco, `sp` or `res`.** Progress is saved per section and
  the cut is seeded from the id; `tools/locked.json` makes the build refuse a changed one. Name, level and shelf may
  change. Shared figures such as `princess()` may gain options, never change what the defaults draw.
- **Silent runs:** any browser you launch gets `--mute-audio` and `SILENT` from `tools/silent.mjs` (the tools here do both). Open it with `startChrome` from `tools/chrome.mjs`, which closes it however the script ends.
- **Draw for a 5 to 7 year old:** cute, bright, easy to recognize. Vary skin tones and hair colors. No words or
  letters in a picture. Fairy-tale motifs are fine; the look of Disney or other copyrighted characters is not (no
  red-haired mermaid with a green tail, platinum-braided ice queen, blonde tower princess in purple, brown-haired
  beauty in a yellow gown).
- **A round is 6 to 12 new pictures**, unless the owner asks for more.

## Where things are

| Path | What |
|---|---|
| `tools/gen/shapes.py` | Shape constructors, geometry helpers, `Pic`. |
| `tools/gen/royal.py` | `princess`, `unicorn`, `mermaid`, `baby_dragon`, `little_fish`, `scallop`, `snowflake`, `smile`. |
| `tools/gen/handmade.json`, `level45.py`, `level6.py` | The numbered levels: 1 to 3 by hand, 4 to 6 generated. |
| other `tools/gen/*.py` | One module per themed shelf. Many hold figures worth reusing (`kid()` in children.py, `bust()` in families.py, animals, plants, vehicles): `grep -n '^def ' tools/gen/*.py`. Import them; don't copy them. |
| `tools/gen/alive.py` | What moves in a painted picture: figures by the name of the function that drew them (`MOVES`), and paints put right by hand (`FX`). |
| `tools/build.py` | `SHELVES` (which picture goes on which shelf, in order); builds and checks everything. |
| `tools/preview.py` | Cuts one module and draws its sheets, before it's on a shelf. |
| `tools/check.mjs` | Cuts pictures with the game's own code, checks them, draws contact sheets. |
| `tools/gen/stickers*.py`, `scenes.py`, `dressup.py`, `tools/preview_art.py` | Art for Stickers and Dress Up (see the end). |
| `tools/out/` | Build output and sheets (ignored by git). |

## Making a picture

```python
"""Princess shelf, set E: ..."""        # one module per shelf, e.g. tools/gen/princess7.py
from shapes import *
from royal import *

pics = []

# ---------- Swan Boat ----------
p = Pic("swan-boat", "Swan Boat", 3, 10, 480)   # id (kebab-case, unique), name (US spelling), level, sp, res
sky = p.pal("#D4F0FF", "#EAF7FF")              # pal() returns the first paint number of the colors it adds
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 60), band=bline(sky, 2, 0, 0, 0, 60))  # shades across paints sky and sky+1
p.add(circ(50, 40, 12), white)                 # later shapes sit on top
p.add(ell(50, 40, 6, 3), sky, inside=circ(50, 40, 12))       # clipped to another shape
p.dec(circ(46, 38, 1), INK)                    # deco: drawn on top, never painted (eyes, mouths, glints)
pics.append(p)
```

**Shapes** (`shapes.py`): `rect(x, y, w, h)`, `circ(x, y, r)`, `ell(x, y, rx, ry, deg)`, `poly(x0, y0, ...)`,
`polyp(points)`; smooth `blob(points)`, `curve(points, w)`, `line(flat_points, w)`; `star`, `rstar`, `sparkle`,
`heart(cx, cy, s, deg=0)`, `flower(p, ...)`, `{"ring": [cx, cy, r, w]}`; bands as polygons `bar(x0, y0, x1, y1, w)`
and `tube(center, widths)`; point helpers `arc`, `smooth`, `flat`, `at`, `turn`, `heart_pt`. Shading:
`band=bline(c, n, x0, y0, x1, y1, wave)` or `band=bradial(c, n, cx, cy, r0, r1, wave)` in place of a paint. Clipping:
`inside=shape`; for deco, `dict(line(...), **{"in": shape})`.

**Figures** (read their docstrings): `princess(p, cx, y0, s, c, bouquet=None, small=False)` is about 72*s tall, with
`small=True` below s ≈ 0.9; `unicorn(p, cx, cy, s, c, d=1, pose="stand"|"prance"|"fly", wings=False)`. Write a new
figure in your own module; move it to `royal.py` once a second picture wants it.

**What moves:** painted sections show something moving, and the figures of a finished picture breathe, sway and hop.
- Say what each background paint wakes up as: `p.wake("stars", night)`; the kinds are `FX_KINDS` in `alive.py`, and `None`
  keeps a paint still. Without it, the page guesses from the color and the place.
- Draw each figure with one call of a function of its own, from the module's top level (`def snow_fox(): ...`, then
  `snow_fox()`): everything it adds moves together. Name it for what it is (`puff_cloud`, `little_fish`, `daisy`), since
  the name decides how it moves. Backgrounds go straight in the module, outside any function.
- One with eyes breathes and hops. Eyes are dark round deco, at most 12 units tall, with a white shine off their middle.
- Don't let a background shape come between two parts of a figure in drawing order: it then holds still.
- `face()` and `critter()` in `cuties.py` draw the big-eyed animals of the Magic Friends shelf.

**The cut:** touching areas of one paint merge; big areas are cut into sections about `sp` units across, on an
`res` x `res` grid (bigger `sp`, fewer sections). Areas too thin for a number merge into a neighbor, so a tiny shape
can vanish and its paint show as unused: anything under about 2 units (eyes, lashes, glints, stitching) goes in deco.

**Limits** (the build refuses otherwise): at most 127 colors and 255 deco shapes a picture; every paint in at least
one section; unique ids; deco colors `#RRGGBB`.

**Level targets** (`check.mjs` warns outside them):

| Level | sp | res | Colors | Sections | Small sections |
|---|---|---|---|---|---|
| 1 | 18-22 | 240 | 5-7 | 30-60 | 0-2 |
| 2 | 17-19 | 240 | 6-8 | 45-75 | 0-2 |
| 3 | 10-11 | 480 | 8-10 | 140-200 | up to ~10 |
| 4 | 9 | 480 | 14-20 | 200-300 | up to ~10 |
| 5 | 8 | 600 | 28-40 | 290-620 | up to ~20 |
| 6 | 6-7 | 800 | 29-52 | 520-820 | up to ~25 |

Levels 1 and 2 are one big, bold subject; 5 and 6 are full scenes with dozens of shaded colors.

## Workflow

1. Write the module in `tools/gen/`.
2. `python3 tools/preview.py <module> [id,id]`, then look at `tools/out/<module>.png` (painted: recognizable and
   pretty?), `-outline.png` (as the child first sees it: do the outlines read, do the numbers fit?) and `-small.png`
   (small sections in red: make the part bigger, merge it into a neighbor's paint, or move it to deco). Repeat until
   it prints no problems, but cap it at about four rounds a picture.
3. Add the ids to `SHELVES` in `tools/build.py`, easiest first, and import the module. A new shelf also needs a
   `THEMES` entry in `index.html` (id, title, note, and `pt`), and every picture a Portuguese name in
   `tools/gen/pt.json`.
4. `python3 tools/build.py` (writes `index.html`, cuts and checks every picture), then `node tools/test.mjs`.
5. `python3 tools/build.py --lock`, and commit `tools/locked.json` with the rest.
6. Commit and push to `main` (`git add -A`, `git commit -m "..."`, `git push`, written out in full). GitHub Pages
   is built when `gh api repos/ricardobcl/paint-pot-pictures/pages/builds/latest --jq '.status + " " + .commit'`
   says `built` with the new commit; she gets it with the refresh button on the games screen.

Several modules can be drawn in parallel, one subagent per module. Brief each with this skill's path, the module
name, the exact ids, names, levels and subjects, "write only your module: no shared files, `index.html`, `SHELVES`
or commits", and "report a table of id, level, colors, sections and small sections, Portuguese names, and doubts".
Look at their sheets yourself before shelving.

## Famous paintings

`tools/gen/famous.py` ends each picture with `real(p, by, en, pt, glints)` in place of `pics.append(p)`: finished, it melts into
`paintings/<id>.webp`. Trace over a 100 x 100 grid laid on the very square of the painting that goes in that file, so the two line up,
and use brighter, clearer paints than the painting's. Only paintings out of copyright (the painter died over 70 years ago, and it was
published before 1930), from a photograph marked public domain or CC0. `paintings/README.md` lists where each came from: add to it.

## Stickers, scenes and the dress-up princess

Drawn straight onto the screen as cartoons, never cut, so no cut rules or level targets apply. They are `Art`
objects (`Art(id, name, w=100, h=100)`, the `Pic` API), written into `ART_DATA` from the modules in `STICKERS`,
`SCENES` and `DRESSUP` in `tools/build.py`.

- Every shape gets an ink outline, but a run of shapes of one paint added in a row merges into one outlined part.
  Deco has no outline. Bands render as smooth gradients. Colors may be `#RRGGBBAA`.
- Stickers fill most of their 100 x 100 box and get a white die-cut edge. Scenes are 100 x 75, their middle open for
  stickers. `dressup.py` documents its own format; every combination must look right.
- `python3 tools/preview_art.py <module>` draws `tools/out/<module>-art.png`.
- Saved stickers refer to sticker ids: keep ids; changing a drawing is fine.
