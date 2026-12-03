# Paint Pot Pictures

A color-by-number game for kids. Pick a paint pot, then tap every section that shows its number. 161 pictures: three shelves of princesses and unicorns, from an easy crown and frog prince to a stained-glass window and a fairy-tale castle, three shelves of Christmas, shelves of hearts, bears, bunnies, cute animals, sea creatures, garden bugs, dinosaurs, sweets, toys, houses, space, children and families, and six levels, from a 34-section heart to an 800-section mandala, with pinch-to-zoom for the tiny parts.

Play it at https://ricardobcl.github.io/paint-pot-pictures/. On an iPad, use Share → Add to Home Screen to open it full screen like an app.

The game is all in `index.html`: no ads, no tracking, and progress is saved in the browser.

## Making pictures

The pictures are drawn by the Python modules in `tools/gen` and built into `index.html` by `tools/build.py`, which checks them too. `tools/preview.py` draws contact sheets for a new batch, and `tools/test.mjs` runs the browser tests in a muted headless Chrome. `.claude/skills/paint-pot-picture/SKILL.md` has the whole workflow and the rules, including the main one: a published picture's shapes never change, because saved progress depends on them.
