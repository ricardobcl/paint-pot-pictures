# Paint Pot Pictures

Little games for kids of about 2 to 6, made for an iPad: no reading needed, no timers and no losing.

- **Paint:** color by number. Pick a paint pot, then tap every section that shows its number.
- **Puzzles:** jigsaw puzzles of 4, 6, 9 or 16 pieces. Every picture you finish painting turns into a puzzle.
- **Memory:** turn over cards two at a time to find the pairs, with 6, 12 or 16 cards.
- **Dot to Dot:** join 10 or 20 numbered dots to find a hidden picture.
- **Stickers:** put stickers on six scenes, then move, flip and resize them. Each scene keeps its stickers.
- **Dress Up:** dress a princess: six dresses, six hairstyles, crowns, extras and their colors.

Painting, puzzles, memory and dot to dot share one library of 161 pictures: three shelves of princesses and unicorns, from an easy crown and frog prince to a stained-glass window and a fairy-tale castle, three shelves of Christmas, shelves of hearts, bears, bunnies, cute animals, sea creatures, garden bugs, dinosaurs, sweets, toys, houses, space, children and families, and six levels, from a 34-section heart to an 800-section mandala, with pinch-to-zoom for the tiny parts.

Play it at https://ricardobcl.github.io/paint-pot-pictures/. On an iPad, use Share → Add to Home Screen to open it full screen like an app.

The games are all in `index.html`: no ads, no tracking, and progress is saved in the browser.

## Making pictures

The pictures, stickers, scenes and the dress-up princess are drawn by the Python modules in `tools/gen` and built into `index.html` by `tools/build.py`, which checks them too. `tools/preview_art.py` draws a sheet of stickers, scenes or dress-up styles. `tools/preview.py` draws contact sheets for a new batch, and `tools/test.mjs` runs the browser tests in a muted headless Chrome. `.claude/skills/paint-pot-picture/SKILL.md` has the whole workflow and the rules, including the main one: a published picture's shapes never change, because saved progress depends on them.
