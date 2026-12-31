"""Builds the game's picture list from tools/gen into index.html.

  python3 tools/build.py          rebuild index.html, then cut and check every picture
  python3 tools/build.py --fast   skip cutting the pictures (no section checks)
  python3 tools/build.py --lock   also lock the pictures that aren't locked yet; do this when you publish them

It also writes ART_DATA, the stickers, scenes and dress-up princess from the modules in STICKERS, SCENES and DRESSUP,
plus each game's own art from tools/gen/game_<id>.py; the games themselves from games/*.js (see GAMES.md); and PT, the
Portuguese names, from tools/gen/pt.json; and ALIVE, what moves in a painted picture, from tools/gen/alive.py.

A locked picture can't change its shapes, colors, deco, sp or res: saved progress is kept per section, so a picture
that cuts differently loses it. Its name, level and shelf can still change.
"""
import glob, hashlib, importlib, io, json, os, re, subprocess, sys, contextlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS, GEN = os.path.join(ROOT, "tools"), os.path.join(ROOT, "tools", "gen")
GAMES_DIR = os.path.join(ROOT, "games")
sys.path.insert(0, GEN)
import level45, level6, princess, princess2, princess3, princess4, princess5, princess6, princess7, hearts
import christmas, christmas2, christmas3, bears, bunnies, animals, houses, children, families
import ocean, bugs, dinosaurs, sweets, toys, space
import pets, forest, safari, baking, funfair, vehicles
import farmyard, birds, seaside, flowers, fruit, weather, famous, cuties
import stickers, stickers2, scenes, dressup, alive

# The numbered levels: 1 to 3 are drawn by hand in handmade.json, 4 to 6 come from these modules.
LEVELS = [level45, level6]
# The themed shelves, shown above the levels, each easiest first. The shelf ids are THEMES in index.html.
THEMED = [princess, princess2, princess3, princess4, princess5, princess6, princess7, hearts,
          christmas, christmas2, christmas3, bears, bunnies, animals, houses, children, families,
          ocean, bugs, dinosaurs, sweets, toys, space, pets, forest, safari, baking, funfair, vehicles,
          farmyard, birds, seaside, flowers, fruit, weather, famous, cuties]
SHELVES = {
    "magic": ["kitty-cupcake", "moon-bunny", "cloud-unicorn", "teacup-puppy", "baby-narwhal", "snow-fox", "butterfly-kitty", "firefly-panda"],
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
    "farmyard": ["cow-face", "little-lamb", "tractor", "duck-pond", "hen-house", "pumpkin-patch"],
    "pets": ["goldfish", "hamster", "tortoise", "kitten-yarn", "bath-time", "pet-shop"],
    "forest": ["hedgehog", "squirrel", "fawn", "owl-family", "hollow-tree", "autumn-forest"],
    "birds": ["robin", "bird-nest", "hummingbird", "penguin-family", "bird-feeder", "rainforest-birds"],
    "safari": ["elephant", "giraffe", "lion-cub", "zebras", "monkeys", "waterhole"],
    "ocean": ["happy-whale", "sea-turtle", "octopus", "dolphins", "seahorses", "ocean-floor"],
    "seaside": ["bucket-spade", "happy-crab", "deck-chair", "rock-pool", "ice-cream-van", "beach-huts"],
    "bugs": ["ladybug", "bumblebee", "snail", "caterpillar", "beehive", "bug-garden"],
    "flowers": ["sunflower", "tulip-pot", "flower-basket", "watering-can", "flower-stall", "greenhouse"],
    "dinosaurs": ["dino-egg", "long-neck", "stegosaurus", "triceratops", "dino-valley", "dino-world"],
    "fruit": ["happy-apple", "watermelon", "pineapple", "fruit-bowl", "fruit-market", "orchard"],
    "sweets": ["lollipop", "donut", "sundae", "birthday-cake", "candy-shop", "sweet-land"],
    "baking": ["croissant", "macarons", "baker-bear", "pie-window", "cake-stand", "bakery-shop"],
    "toys": ["spinning-top", "rocking-horse", "toy-train", "dollhouse", "toy-box", "toy-shop"],
    "fair": ["popcorn", "cotton-candy", "carousel-horse", "big-top", "carousel", "fair-night"],
    "houses": ["birdhouse", "mushroom-house", "treehouse", "cottage", "village-street", "rainbow-town"],
    "vehicles": ["little-car", "hot-air-balloon", "fire-truck", "airplane", "harbor", "town-traffic"],
    "weather": ["rainbow", "umbrella", "puddle-jump", "weather-friends", "four-seasons", "after-the-rain"],
    "space": ["planet", "astronaut", "moon-landing", "aliens", "space-station", "solar-system"],
    "children": ["happy-kid", "kite-flyer", "swings", "beach-day", "playground", "birthday-party"],
    "families": ["mom-and-baby", "dad-and-me", "grandparents", "family-photo", "family-wall", "big-family"],
    "famous": ["pearl-earring", "blue-horse", "vase-sunflowers", "great-wave", "rabbit-leap", "starry-night"],
}
# Art for the Stickers and Dress Up games, drawn straight onto the screen: ART_DATA in index.html.
STICKERS = [stickers, stickers2]
SCENES = [scenes]
DRESSUP = dressup
LOCKED = os.path.join(TOOLS, "locked.json")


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


def game_art():
    """Each game's own art: tools/gen/game_<id>.py has a list called art, of Art objects. By game id, then art id."""
    out = {}
    for path in sorted(glob.glob(os.path.join(GEN, "game_*.py"))):
        name = os.path.basename(path)[:-3]
        out[name[5:].replace("_", "-")] = [json.loads(a.js()) for a in importlib.import_module(name).art]
    return out


def art_text():
    """ART_DATA: stickers, scenes, the dress-up princess and the games' own art, one item to a line."""
    one = lambda v: json.dumps(v, separators=(",", ":"))
    sticks = [json.loads(a.js()) for m in STICKERS for a in m.stickers]
    places = [json.loads(a.js()) for m in SCENES for a in m.scenes]
    d = DRESSUP.dressup
    games = game_art()
    out = '{"stickers": [\n' + ",\n".join(one(a) for a in sticks) + '],\n"scenes": [\n' + ",\n".join(one(a) for a in places)
    out += '],\n"dressup": {' + ",\n".join(f"{json.dumps(k)}: {one(v)}" for k, v in d.items()) + "}"
    out += ',\n"games": {' + ",\n".join(f"{json.dumps(g)}: [\n" + ",\n".join(one(a) for a in arts) + "]" for g, arts in games.items()) + "}}"
    return out, sticks, places, d, games


def games_text():
    """The games in games/*.js, each in a function of its own so its names stay its own."""
    parts = []
    for path in sorted(glob.glob(os.path.join(GAMES_DIR, "*.js"))):
        src = open(path).read().rstrip("\n")
        parts.append(f"/* games/{os.path.basename(path)} */\n(() => {{\n{src}\n}})();")
    return "\n".join(parts), len(parts)


def validate_art(sticks, places, d, games):
    errors = []
    def colors_ok(name, art, items, slots=()):
        for s in items:
            for c in ([s["c"]] if "c" in s else []) + ([s["band"]["c"], s["band"]["c"] + s["band"]["n"] - 1] if "band" in s else []):
                ok = (isinstance(c, int) and 1 <= c <= len(art.get("colors", []))) or (isinstance(c, str) and (re.fullmatch(r"#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?", c) or c in slots))
                if not ok:
                    errors.append(f"{name}: color {c!r} is neither a paint, a #RRGGBB(AA) nor a slot")
                    return
    for kind, items in (("sticker", sticks), ("scene", places)) + tuple((f"game {g} art", arts) for g, arts in games.items()):
        ids = [a["id"] for a in items]
        errors += [f"{kind} {i}: id used twice" for i in sorted(set(ids)) if ids.count(i) > 1]
        for a in items: colors_ok(f"{kind} {a['id']}", a, a["shapes"] + a["deco"])
    slots = {name + (str(i + 1) if i else "") for name, opts in d["slots"].items() for i in range(min(len(o) for o in opts))}
    parts = [("base " + k, v) for k, v in d["base"].items()]
    for cat in d["categories"]:
        if cat.get("slot") and cat["slot"] not in d["slots"]: errors.append(f"dress-up {cat['id']}: no slot {cat['slot']}")
        for st in cat["styles"]:
            for layer, v in st["layers"].items():
                if layer not in d["layers"]: errors.append(f"dress-up {cat['id']}/{st['id']}: no layer {layer}")
                parts.append((f"dress-up {cat['id']}/{st['id']}", v))
    for name, v in parts: colors_ok(name, d, v.get("shapes", []) + v.get("deco", []), slots)
    return errors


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
        same = sorted({c for c in p["colors"] if p["colors"].count(c) > 1})
        if same: errors.append(f"{p['id']}: the same color has two paint numbers ({', '.join(same)}), so the right color can be refused")
        if "real" in p and not os.path.exists(os.path.join(ROOT, "paintings", p["id"] + ".webp")):
            errors.append(f"{p['id']}: a famous painting without paintings/{p['id']}.webp")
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


def voices(page):
    """Says which phrases have no recording yet (tools/voices): the iPad's own voice says those."""
    listed = json.loads(re.search(r"/\*VOICE\*/(.*?)/\*ENDVOICE\*/", page)[1])
    gone = [f"voice/{l}-{v}.bin" for l in listed for v in listed[l] if not os.path.exists(os.path.join(ROOT, "voice", f"{l}-{v}.bin"))]
    if gone: sys.exit("error: index.html names recordings that aren't there: " + ", ".join(gone))
    try: out = subprocess.run(["node", os.path.join(ROOT, "tools", "voices", "phrases.mjs"), "--new"], capture_output=True, text=True)
    except FileNotFoundError: return
    if out.returncode: print("note: tools/voices/phrases.mjs stopped:", out.stderr.strip()[-300:])
    elif re.search(r", [1-9]\d* without", out.stdout): print("note: some phrases have no recording yet (tools/voices/make.py):\n" + out.stdout.rstrip())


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
    with contextlib.redirect_stdout(io.StringIO()):
        art, sticks, places, d, games = art_text()
    errors += validate_art(sticks, places, d, games)
    moving = alive.alive([q for m in LEVELS + THEMED for q in m.pics])
    errors += alive.check(moving, {p["id"]: len(p["colors"]) for p in pics})
    # a game's id is its address, and an address that is a picture's id opens the picture
    for path in sorted(glob.glob(os.path.join(GAMES_DIR, "*.js"))):
        gid = os.path.basename(path)[:-3]
        if any(p["id"] == gid for p in pics):
            errors.append(f"games/{gid}.js: {gid} is already a picture's id, so #{gid} would open the picture")
        if f"id: '{gid}'" not in open(path).read():
            errors.append(f"games/{gid}.js: its addGame() id should be '{gid}', the file's name")
    pt = json.load(open(os.path.join(GEN, "pt.json")))
    missing = [p["id"] for p in pics if p["id"] not in pt.get("pictures", {})]
    if missing: notes.append(f"{len(missing)} pictures have no Portuguese name in tools/gen/pt.json: " + ", ".join(missing[:8]) + (" ..." if len(missing) > 8 else ""))
    for n in notes: print("note:", n, flush=True)
    if errors:
        for e in errors: print("error:", e)
        sys.exit(1)

    a, b = page.index("/*PICS*/[") + len("/*PICS*/["), page.index("]/*END*/")
    page = page[:a] + "\n" + text + "\n" + page[b:]
    a, b = page.index("/*ALIVE*/") + len("/*ALIVE*/"), page.index("/*ENDALIVE*/")
    page = page[:a] + "{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in moving.items()) + "}" + page[b:]
    a, b = page.index("/*ART*/") + len("/*ART*/"), page.index("/*ENDART*/")
    page = page[:a] + art + page[b:]
    a, b = page.index("/*PT*/") + len("/*PT*/"), page.index("/*ENDPT*/")
    page = page[:a] + json.dumps(pt, ensure_ascii=False, separators=(",", ":")) + page[b:]
    games_js, n_games = games_text()
    a, b = page.index("/*GAMES*/") + len("/*GAMES*/"), page.index("/*ENDGAMES*/")
    page = page[:a] + "\n" + games_js + ("\n" if games_js else "") + page[b:]
    page = re.sub(r"\d+ pictures, with shelves", f"{len(pics)} pictures, with shelves", page, count=1)
    open(page_path, "w").write(page)
    readme = os.path.join(ROOT, "README.md")
    text = re.sub(r"\d+ pictures(:| to paint)", lambda m: f"{len(pics)} pictures{m[1]}", open(readme).read())
    open(readme, "w").write(text)
    print(f"wrote index.html: {len(pics)} pictures, {len(sticks)} stickers, {len(places)} scenes, "
          f"{n_games} games from games/", flush=True)
    voices(page)

    if "--fast" not in args:
        r = subprocess.run(["node", os.path.join(TOOLS, "check.mjs"), "--quiet"])
        if r.returncode: sys.exit(r.returncode)
    if "--lock" in args and unlocked:
        locked.update({p["id"]: lock_key(p) for p in pics if p["id"] in unlocked})
        open(LOCKED, "w").write("{\n" + ",\n".join(f'  "{k}": "{v}"' for k, v in locked.items()) + "\n}\n")
        print("locked:", ", ".join(unlocked))


if __name__ == "__main__":
    main()
