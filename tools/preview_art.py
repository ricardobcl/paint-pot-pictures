"""Draws a sticker, scene or dress-up module from tools/gen onto a sheet to look at.

  python3 tools/preview_art.py stickers      writes tools/out/stickers-art.json and tools/out/stickers-art.png

The module can define `stickers` and `scenes` (lists of Art), `dressup` (the dress-up dict, see dressup.py), and `art`
(a game's own drawings, in tools/gen/game_<id>.py, drawn whole like scenes).
Stickers are drawn with their white die-cut edge, scenes whole, and the dress-up princess once in every style
and color.
"""
import importlib, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools", "gen"))


def art_data(mod):
    data = {}
    if hasattr(mod, "stickers"): data["stickers"] = [json.loads(a.js()) for a in mod.stickers]
    if hasattr(mod, "scenes"): data["scenes"] = [json.loads(a.js()) for a in mod.scenes]
    if hasattr(mod, "dressup"): data["dressup"] = mod.dressup
    if hasattr(mod, "art"): data.setdefault("scenes", []).extend(json.loads(a.js()) for a in mod.art)  # a game's art, drawn whole
    return data


if __name__ == "__main__":
    name = sys.argv[1]
    data = art_data(importlib.import_module(name))
    out = os.path.join(ROOT, "tools", "out")
    os.makedirs(out, exist_ok=True)
    src = os.path.join(out, f"{name}-art.json")
    json.dump(data, open(src, "w"))
    sys.exit(subprocess.run(["node", os.path.join(ROOT, "tools", "art-sheet.mjs"), src, os.path.join(out, f"{name}-art.png")]).returncode)
