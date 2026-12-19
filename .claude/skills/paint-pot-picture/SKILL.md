---
name: paint-pot-picture
description: Draw new pictures for Paint Pot Pictures, the kids' color-by-number game in this repo, and publish them to GitHub Pages and the claude.ai artifact. Use when asked for more pictures, a new shelf or theme, or changes to the picture tools in tools/.
---

# Drawing Paint Pot Pictures

The game is one page, `index.html`. Its pictures (`PICS`) are written into it by `tools/build.py` from the Python
modules in `tools/gen`. Every picture is a list of shapes on a 100 x 100 sheet. The game cuts each picture into
numbered sections, and a child paints them by tapping, mostly on an iPad, pinching to zoom in on small parts.

## The rules that matter most

- **Never change a published picture's shapes, colors, deco, `sp` or `res`.** Progress is saved per section. If a
  picture's sections change, the child loses their progress on it. Never rename a published id either: progress
  is stored under it, and the cut is seeded from it. `tools/locked.json` holds a hash of every
  published picture, and the build refuses to run when a locked picture changes. Its name, level and shelf can
  still change. The same goes for shared figures such as `princess()`: add options, but never change what the
  defaults draw.
- **Keep every run silent.** Local runs must make no sound, so any browser you launch gets `--mute-audio`.
  `tools/test.mjs` already does this. The game also starts with its sound off on `file:` and localhost.
- **Draw for a 5 to 7 year old.** Pictures should be cute, bright and easy to recognize. Vary skin tones and hair
  colors across the princesses.
  - Don't copy the look of Disney or other copyrighted characters: no red-haired mermaid with a green tail, no
    platinum-braided ice queen in blue, no blonde tower princess in purple, no brown-haired beauty in a yellow
    gown.
  - Fairy-tale motifs themselves are fine.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The whole app: the games screen, painting, jigsaw puzzles, memory and dot to dot (which all draw on `PICS`), and stickers and dress up (which draw on `ART_DATA`). Edit its code directly; the build only rewrites `PICS`, the picture count in the meta description, and `README.md`'s count. |
| `tools/gen/shapes.py` | Shape constructors and geometry helpers, plus `Pic`. |
| `tools/gen/royal.py` | Shared figures: `princess`, `unicorn`, `mermaid`, `baby_dragon`, `little_fish`, `scallop`, `snowflake`, `smile`. |
| `tools/gen/handmade.json` | Levels 1 to 3, drawn by hand. |
| `tools/gen/level45.py`, `level6.py` | The generated pictures for levels 4 to 6. |
| The other modules in `tools/gen` | The themed shelves, one module per batch of about six pictures (`princess*.py`, `christmas*.py`, `hearts.py`, `bears.py` and so on). Some hold figures worth reusing: `bear_face()`, `sitting_bear()` and `walking_bear()` in `bears.py`; `bunny()` (five poses) in `bunnies.py`; `kitten()`, `hen()`, `chick()` and `mushroom()` in `animals.py`; `pony()`, `rider()` and `skater()` in `princess7.py`; `kid()` (arm and leg poses, hairstyles, glasses) in `children.py`; `bust()`, `sitter()`, `stander()`, `dog()` and `cat()` in `families.py`; `elf()` and `pine()` in `christmas2.py`; sea animals and corals in `ocean.py`; `bee()`, `ladybug()`, `butterfly()` and `comb()` in `bugs.py`; `sauropod()`, `trex()`, `triceratops()`, `pterosaur()`, `palm()` and `volcano()` in `dinosaurs.py`; `astronaut()`, `alien()` and `rocket()` in `space.py`; `doll()`, `block()` and `rocking_horse()` in `toys.py`; `goldfish()`, `hamster()`, `tortoise()`, `strawberry()`, `duck()` and `budgie()` in `pets.py`; `hedgehog()`, `squirrel()`, `fawn()`, `owl()`, `mouse()`, `fox()`, `badger()`, `fern()`, `toadstool()` and `autumn_tree()` in `forest.py`; `elephant()`, `giraffe()`, `lion()`, `cub()`, `zebra()`, `monkey()`, `toucan()`, `hippo()`, `flamingo()` and `acacia()` in `safari.py`; `croissant()`, `macaron()`, `chef_hat()`, `cupcake()`, `tart()`, `cookie()`, `teapot()`, `teacup()`, `loaf()`, `baguette()`, `donut()` and `eclair()` in `baking.py`; `carousel_horse()`, `seal()`, `firework()` and `stall()` in `funfair.py`; `sailboat()` and `town_house()` in `vehicles.py`; `lamb()`, `tractor()`, `rooster()`, `pumpkin()` and `scarecrow()` in `farmyard.py`; `ball_bird()` (a round songbird with many options), `hummingbird()`, `penguin()`, `woodpecker()` and `macaw()` in `birds.py`; `big_crab()`, `starfish()`, `beach_umbrella()`, `deck_chair()`, `beach_hut()`, `sandcastle()` and `pier()` in `seaside.py`; `watering_can()`, `rose()`, `poppy()`, `hollyhock()`, `bicycle()` and `pot_plant()` in `flowers.py`; `pineapple()`, `cherries()`, `grapes()`, `pear()`, `crate()` and `fruit_tree()` in `fruit.py`; `cloud_shape()`, `umbrella()`, `snowman()` and `rain_kid()` in `weather.py`. Import them; don't copy them. |
| `tools/build.py` | `SHELVES` (which picture goes on which themed shelf, in order); builds and checks everything. |
| `tools/check.mjs` | Cuts pictures with the game's own code, checks them, and draws contact sheets. |
| `tools/preview.py` | Previews one module before its pictures are on a shelf. |
| `tools/gen/stickers*.py`, `scenes.py`, `dressup.py` | Art for the Stickers and Dress Up games; see below. |
| `tools/preview_art.py` | Draws a sheet of an art module's stickers, scenes or dress-up styles, with the game's own drawing code. |
| `tools/test.mjs` | Browser tests in a muted headless Chrome. |
| `tools/out/` | Build output and sheets. Git ignores it. |

## Making a picture

```python
"""Princess shelf, set E: ..."""        # one module per batch, e.g. tools/gen/princess7.py
import math, random
from shapes import *
from royal import *

pics = []

# ---------- Swan Boat ----------
p = Pic("swan-boat", "Swan Boat", 3, 10, 480)   # id (kebab-case, unique), name, level, sp, res
sky = p.pal("#D4F0FF", "#EAF7FF")              # pal() returns the first paint number of the colors it adds
white = p.pal("#FFFFFF")
p.add(rect(0, 0, 100, 60), band=bline(sky, 2, 0, 0, 0, 60))  # shades across paints sky and sky+1
p.add(circ(50, 40, 12), white)                 # later shapes sit on top
p.add(ell(50, 40, 6, 3), sky, inside=circ(50, 40, 12))       # clipped to another shape
p.dec(circ(46, 38, 1), INK)                    # deco: a detail drawn on top, never painted (eyes, mouths, glints)
pics.append(p)
```

**Shapes** (`tools/gen/shapes.py`):

- Basic: `rect(x, y, w, h)`, `circ(x, y, r)`, `ell(x, y, rx, ry, deg)`, `poly(x0, y0, ...)`, `polyp(points)`.
- Smooth: `blob(points)` (a closed curve), `curve(points, w)` (a smooth stroked line), `line(flat_points, w)`.
- Decorative: `star(cx, cy, R, r)`, `rstar(...)` (a rounded star), `sparkle(...)`, `heart(cx, cy, s, deg=0)`,
  `flower(p, ...)`, and `{"ring": [cx, cy, r, w]}`.
- Bands and tubes: `bar(x0, y0, x1, y1, w)` and `tube(center, widths)` give bands as polygons, so they can clip.
- Point helpers: `arc(...)`, `smooth(...)`, `flat(...)`, `at(cx, cy, r, deg)`, `turn(points, cx, cy, deg)` and
  `heart_pt(...)` give points to build shapes from.
- Shading: `band=bline(c, n, x0, y0, x1, y1, wave)` or `band=bradial(c, n, cx, cy, r0, r1, wave)` instead of a
  paint shades a shape across `n` paints in a row.
- Clipping: `inside=shape` clips a shape to another one. For deco, use `dict(line(...), **{"in": shape})`.

**Figures** (`tools/gen/royal.py`, read their docstrings for the parts each one needs):

- `princess(p, cx, y0, s, c, bouquet=None, small=False)` is a standing princess about 72*s tall. Pass
  `small=True` when `s` is below about 0.9, which drops parts too small to tap.
- `unicorn(p, cx, cy, s, c, d=1, pose="stand"|"prance"|"fly", wings=False)`.
- `mermaid(...)`, `baby_dragon(...)`, `little_fish(...)`, `scallop(...)`, `snowflake(...)` and `smile(...)`.
- Write new figures in your own module first. Move one to `royal.py` once a second picture wants it.

**How the cutting works:**

- Touching areas of the same paint merge into one area. Big areas are cut into sections about `sp` units across
  (the sheet is 100 units wide), on an L x L grid where L is `res`. So a bigger `sp` means fewer sections.
- Areas too thin to hold a number get merged into a neighbor. A tiny shape can therefore vanish, and its paint
  then shows up as unused.
- Put anything smaller than about 2 units (eyes, lashes, mouths, glints, stitching) in deco, not in shapes.

**Limits** (`tools/build.py` refuses to build otherwise):

- At most 127 colors and 255 deco shapes per picture.
- Every paint must end up in at least one section.
- Ids must be unique.
- Deco colors are `#RRGGBB`.

## Level targets

`tools/check.mjs` warns about unlocked pictures that fall outside these ranges.

| Level | sp | res | Colors | Sections | Small sections |
|---|---|---|---|---|---|
| 1 | 18-22 | 240 | 5-7 | 30-60 | 0-2 |
| 2 | 17-19 | 240 | 6-8 | 45-75 | 0-2 |
| 3 | 10-11 | 480 | 8-10 | 140-200 | up to ~10 |
| 4 | 9 | 480 | 14-20 | 200-300 | up to ~10 |
| 5 | 8 | 600 | 28-40 | 290-620 | up to ~20 |
| 6 | 6-7 | 800 | 29-52 | 520-820 | up to ~25 |

Level 1 and 2 pictures are one big, bold subject. Levels 5 and 6 are full scenes, with dozens of shaded colors.

## Workflow

1. Write the module in `tools/gen/`.
2. Preview it: `python3 tools/preview.py princess7 [id,id]`. Then read the three sheets in `tools/out/`:
   - `princess7.png` shows the picture painted. Check that it is recognizable and pretty.
   - `princess7-outline.png` shows it unpainted, the way the child first sees it. Check that the outlines and
     details read well, and look at where the numbers fit and where dots mean the child has to zoom in first.
   - `princess7-small.png` has close-ups of the small sections, tinted red. Fix them by making the part bigger,
     merging it into a neighbor's paint, or moving it to deco.
3. Iterate until the preview prints no problems and the sheets look right.
4. Put the pictures on a shelf by adding their ids to `SHELVES` in `tools/build.py`, easiest first, and import the
   module there.
   - A new shelf also needs an entry in `THEMES` in `index.html`, with an id, a title and a note.
5. Build: `python3 tools/build.py`. This writes `index.html` and `tools/out/artifact.html`, then cuts and checks
   all the pictures.
6. Test: `node tools/test.mjs`. Add `soak` to also run the long memory test.
7. Lock the new pictures: `python3 tools/build.py --lock`. Commit `tools/locked.json` along with everything else.
8. Commit and push straight to `main`. This repo takes no branches or PRs, and the Bash policy hook lets this repo
   push to `main`. Write the commands out in full:
   `git add -A`, then `git commit -m "..."`, then `git push`.
9. Wait for GitHub Pages: `gh api repos/ricardobcl/paint-pot-pictures/pages/builds/latest --jq '.status + " " + .commit'`
   should say `built` and name the new commit. The child gets the update with the refresh button at the top of
   the home screen.
10. Republish the claude.ai artifact from `tools/out/artifact.html`, with the Artifact tool's `url` set to
    https://claude.ai/artifact/SWyNqPThyQqTr1vCoUWkcz. In a new conversation, read that artifact first.

## Stickers, scenes and the dress-up princess

These are drawn straight onto the screen as cartoons, never cut into sections, so none of the cutting rules or level
targets apply. They are `Art` objects (`Art(id, name, w=100, h=100)`, same API as `Pic`); `tools/build.py` writes them
into `ART_DATA` from the modules in its `STICKERS`, `SCENES` and `DRESSUP` lists.

- Every shape gets an ink outline, except that a run of shapes with the same paint added one after another merges into
  one outlined part. Deco has no outline. Bands render as smooth gradients. Colors may be `#RRGGBBAA`.
- Stickers fill most of their 100 x 100 box and get a white die-cut edge. Scenes are 100 x 75 and leave their middle
  open for stickers.
- `dressup.py` documents its own format: palettes the child picks from (slots like `skin`, `hair2`), layers drawn back
  to front, and categories of styles. Every combination must look right.
- Preview with `python3 tools/preview_art.py <module>` and read `tools/out/<module>-art.png`.
- Saved stickers refer to sticker ids, so keep ids; changing a sticker's drawing is fine.

## Drawing many pictures at once

Batches of about six pictures in parallel work well: one subagent or fork per module, each with a mix of levels.
Brief each one with:

- this skill's path;
- the module name;
- the exact ids, names, levels and subjects;
- "write only your module; don't edit shared files, `index.html` or `SHELVES`; don't commit";
- "report a table of id, level, colors, sections and small sections, plus any doubts".

Then review their sheets yourself before you put the pictures on shelves.
