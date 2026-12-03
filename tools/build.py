"""Builds the game's picture list from tools/gen into index.html, and the claude.ai artifact copy of the page.

  python3 tools/build.py          rebuild index.html and tools/out/artifact.html, then cut and check every picture
  python3 tools/build.py --fast   skip cutting the pictures (no section checks)
  python3 tools/build.py --lock   also lock the pictures that aren't locked yet; do this when you publish them

A locked picture can't change its shapes, colors, deco, sp or res: saved progress is kept per section, so a picture
that cuts differently loses it. Its name, level and shelf can still change.
"""
import hashlib, io, json, os, re, subprocess, sys, contextlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS, GEN, OUT = os.path.join(ROOT, "tools"), os.path.join(ROOT, "tools", "gen"), os.path.join(ROOT, "tools", "out")
sys.path.insert(0, GEN)
import level45, level6, princess, princess2, princess3, princess4, princess5, princess6, princess7, hearts
import christmas, christmas2, christmas3, bears, bunnies, animals, houses, children, families
import ocean, bugs, dinosaurs, sweets, toys, space

# The numbered levels: 1 to 3 are drawn by hand in handmade.json, 4 to 6 come from these modules.
LEVELS = [level45, level6]
# The themed shelves, shown above the levels, each easiest first. The shelf ids are THEMES in index.html.
THEMED = [princess, princess2, princess3, princess4, princess5, princess6, princess7, hearts,
          christmas, christmas2, christmas3, bears, bunnies, animals, houses, children, families,
          ocean, bugs, dinosaurs, sweets, toys, space]
SHELVES = {
    "princess-easy": ["crown", "slipper", "magic-wand", "royal-cupcake", "frog-prince", "little-castle", "ball-gown", "unicorn-face",
                      "little-dragon", "princess-face"],
    "princess": ["tiara", "unicorn", "baby-unicorn", "rainbow-unicorn", "jewel-box", "swans", "ballerina", "pea-princess",
                 "princess", "fairy", "tea-party", "mermaid", "tall-tower", "dragon-friend", "princess-bedroom", "princess-pony"],
    "princess-big": ["royal-ball", "flying-unicorn", "mermaid-lagoon", "snow-palace", "royal-garden", "throne-room", "skating-princesses",
                     "rose-palace", "portrait", "carriage", "unicorn-garden", "stained-glass", "unicorn-meadow", "fairy-castle", "unicorn-window",
                     "royal-parade"],
    "christmas-easy": ["bauble", "stocking", "present", "snowman", "reindeer", "christmas-penguin"],
    "christmas": ["christmas-tree", "santa", "christmas-cookies", "gingerbread-house", "wreath-door", "snow-globe"],
    "christmas-big": ["santa-sleigh", "elf-workshop", "sledding", "christmas-eve", "christmas-village", "north-pole"],
    "hearts": ["heart-balloons", "teddy", "love-letter", "heart-garden", "patchwork", "heart-mandala"],
    "bears": ["bear-face", "honey-bear", "panda", "polar-bears", "bear-picnic", "bear-forest"],
    "bunnies": ["bunny-face", "carrot-bunny", "easter-bunny", "bunny-burrow", "bunny-garden", "bunny-meadow"],
    "animals": ["piggy", "puppy", "kittens", "fox-cub", "farm", "jungle"],
    "ocean": ["happy-whale", "sea-turtle", "octopus", "dolphins", "seahorses", "ocean-floor"],
    "bugs": ["ladybug", "bumblebee", "snail", "caterpillar", "beehive", "bug-garden"],
    "dinosaurs": ["dino-egg", "long-neck", "stegosaurus", "triceratops", "dino-valley", "dino-world"],
    "sweets": ["lollipop", "donut", "sundae", "birthday-cake", "candy-shop", "sweet-land"],
    "toys": ["spinning-top", "rocking-horse", "toy-train", "dollhouse", "toy-box", "toy-shop"],
    "houses": ["birdhouse", "mushroom-house", "treehouse", "cottage", "village-street", "rainbow-town"],
    "space": ["planet", "astronaut", "moon-landing", "aliens", "space-station", "solar-system"],
    "children": ["happy-kid", "kite-flyer", "swings", "beach-day", "playground", "birthday-party"],
    "families": ["mom-and-baby", "dad-and-me", "grandparents", "family-photo", "family-wall", "big-family"],
}
LOCKED = os.path.join(TOOLS, "locked.json")
ARTIFACT_META = '<meta name="claude:viewport-fit-sides" content="cover">\n'


def lock_key(p):
    """What decides how a picture is cut and painted."""
    body = {k: p.get(k) for k in ("sp", "res", "colors", "shapes", "deco")}
    return hashlib.sha256(json.dumps(body, sort_keys=True, separators=(",", ":")).encode()).hexdigest()[:16]


def picture_list():
    """The PICS text, in shelf order: hand-drawn levels, generated levels, then the themed shelves."""
    hand = open(os.path.join(GEN, "handmade.json")).read().strip()
    assert hand.startswith("[\n") and hand.endswith("\n]")
    parts = [hand[2:-2]]
    parts += [q.js() for m in LEVELS for q in m.pics]
    by_id = {q.d["id"]: q for m in THEMED for q in m.pics}
    shelved = [i for ids in SHELVES.values() for i in ids]
    errors = [f"{i} is on more than one shelf" for i in set(shelved) if shelved.count(i) > 1]
    errors += [f"{i} is drawn in tools/gen but on no shelf in SHELVES" for i in by_id if i not in shelved]
    errors += [f"{i} is in SHELVES but no module draws it" for i in shelved if i not in by_id]
    for theme, ids in SHELVES.items():
        for i in ids:
            if i in by_id:
                by_id[i].d["theme"] = theme
                parts.append(by_id[i].js())
    return ",\n".join(parts), errors


def validate(pics, themes):
    errors, notes = [], []
    ids = [p["id"] for p in pics]
    errors += [f"{i}: id used twice" for i in sorted(set(ids)) if ids.count(i) > 1]
    for p in pics:
        n = len(p["colors"])
        if not 1 <= p["level"] <= 6: errors.append(f"{p['id']}: level {p['level']} isn't 1 to 6")
        if n > 127: errors.append(f"{p['id']}: {n} colors, the most is 127")
        if len(p["deco"]) > 255: errors.append(f"{p['id']}: {len(p['deco'])} deco shapes, the most is 255")
        if p.get("theme") and p["theme"] not in themes: errors.append(f"{p['id']}: shelf {p['theme']} isn't in THEMES in index.html")
        for s in p["shapes"]:
            lo, hi = (s["band"]["c"], s["band"]["c"] + s["band"]["n"] - 1) if "band" in s else (s["c"], s["c"])
            if lo < 1 or hi > n:
                errors.append(f"{p['id']}: a shape uses paint {lo}-{hi}, but there are {n} colors")
                break
        if any(not re.fullmatch(r"#[0-9A-Fa-f]{6}", d["c"]) for d in p["deco"]):
            errors.append(f"{p['id']}: deco colors must be #RRGGBB")
    locked = json.load(open(LOCKED))
    for p in pics:
        if p["id"] in locked and locked[p["id"]] != lock_key(p):
            errors.append(f"{p['id']}: locked, but its shapes, colors, deco, sp or res changed (saved progress would break)")
    unlocked = [i for i in ids if i not in locked]
    gone = [i for i in locked if i not in ids]
    if unlocked: notes.append("not locked yet (run with --lock when you publish them): " + ", ".join(unlocked))
    if gone: notes.append("locked but gone from the page: " + ", ".join(gone))
    return errors, notes, locked, unlocked


def main():
    args = sys.argv[1:]
    with contextlib.redirect_stdout(io.StringIO()):
        text, errors = picture_list()
    page_path = os.path.join(ROOT, "index.html")
    page = open(page_path).read()
    themes = re.findall(r"\{ id: '([\w-]+)', title:", page[page.index("const THEMES"):page.index("];", page.index("const THEMES"))])
    pics = json.loads("[" + text + "]")
    more, notes, locked, unlocked = validate(pics, themes)
    errors += more
    for n in notes: print("note:", n, flush=True)
    if errors:
        for e in errors: print("error:", e)
        sys.exit(1)

    a, b = page.index("/*PICS*/[") + len("/*PICS*/["), page.index("]/*END*/")
    page = page[:a] + "\n" + text + "\n" + page[b:]
    page = re.sub(r"\d+ pictures, with shelves", f"{len(pics)} pictures, with shelves", page, count=1)
    open(page_path, "w").write(page)
    readme = os.path.join(ROOT, "README.md")
    text = re.sub(r"\d+ pictures:", f"{len(pics)} pictures:", open(readme).read(), count=1)
    open(readme, "w").write(text)
    os.makedirs(OUT, exist_ok=True)
    art = page[page.index("<title>"):]
    art = art.replace("</title>\n", "</title>\n" + ARTIFACT_META, 1)
    open(os.path.join(OUT, "artifact.html"), "w").write(art)
    print(f"wrote index.html and tools/out/artifact.html: {len(pics)} pictures", flush=True)

    if "--fast" not in args:
        r = subprocess.run(["node", os.path.join(TOOLS, "check.mjs"), "--quiet"])
        if r.returncode: sys.exit(r.returncode)
    if "--lock" in args and unlocked:
        locked.update({p["id"]: lock_key(p) for p in pics if p["id"] in unlocked})
        open(LOCKED, "w").write("{\n" + ",\n".join(f'  "{k}": "{v}"' for k, v in locked.items()) + "\n}\n")
        print("locked:", ", ".join(unlocked))


if __name__ == "__main__":
    main()
