"""Cuts one module's pictures and draws its contact sheets, before they go on a shelf.

  python3 tools/preview.py princess7 [id,id] [--size 360] [--cols 3]

Writes tools/out/<module>.png (painted), -outline.png (unpainted, with the numbers) and -small.png (close-ups of
the sections too small to tap), and prints each picture's counts and warnings.
"""
import importlib, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN, OUT = os.path.join(ROOT, "tools", "gen"), os.path.join(ROOT, "tools", "out")
sys.path.insert(0, GEN)
args = sys.argv[1:]
module = args.pop(0)
pics = importlib.import_module(module).pics
os.makedirs(OUT, exist_ok=True)
listing = os.path.join(OUT, module + ".json")
open(listing, "w").write("[\n" + ",\n".join(q.js() for q in pics) + "\n]\n")
cmd = ["node", os.path.join(ROOT, "tools", "check.mjs"), "--pics", listing, "--sheet", os.path.join(OUT, module)]
if args and not args[0].startswith("--"): cmd += ["--only", args.pop(0)]
sys.exit(subprocess.run(cmd + args).returncode)
