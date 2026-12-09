# What's still open

This is what was left in December 2026, after the second round of work: the sticker book, the grown-ups' corner, fixes to six games, and shared pieces in the game kit. Most of it came from the notes of whoever built each part. Before working on an item, check it against the code, because some may have been fixed since. When you build something from this list, remove it; when you leave something rough, add it.

## Not yet tried on a real iPad

The 24 games were played on her iPad in December 2026 and worked well. Every local run is muted, and what came after that has only run in a headless Chrome:
- **The grown-ups' corner:**
  - saving a backup through the share sheet, and "Save to Files";
  - the restore file picker. It has no `accept` filter on purpose, so iOS can't grey out the `.json` file; the cost is one extra tap on "Choose File";
  - the reload after a restore;
  - what `navigator.storage.persist()` answers in a home-screen web app. The corner shows it.
- **The sticker celebration:** its sound, and in the garden, the sticker popping up while the picked flower flies to the vase and "Into the vase…" is spoken.
- **Twin Paintings' memory mode:**
  - whether she reads the big eye button as "I'm ready";
  - how long the study of each picture takes on the iPad. On a Mac it's about 80 ms at worst, once per picture.
- **The shared demonstrating hand** that 14 games now use, and Snail Parade's hundred board on an iPad mini.
- **Worth a listen, if the first try didn't cover them:**
  - whether a Portuguese (Portugal) voice is installed, and how lone letter names such as "á" sound;
  - Tea Party Count's counting pace, which assumes about 0.6 s per spoken number;
  - Story Stage's recording in a home-screen web app, which may not get the microphone. Her voice plays back only when the app's sound is on.

## Decisions waiting

- **Fonts in the tests:** the tests can't load Grandstander from Google Fonts, so they use Chalkboard SE. The exact fix is to commit Grandstander's woff2 files (weights 600 and 800, OFL licence) and have the runner serve them. `snail-bar` could then drop its 10 px allowance for the font difference.
- **The garden's gift:** a flower given to the bunny earns a sticker, as a flower picked into the vase does, since it also goes into her pressed-flower book. Removing that is one line: the `earned()` call in `tapBunny()`.
- **What the book gives:** its 40 stickers are the same ones the Stickers game gives freely. The book doesn't gate them.

## Ideas from the research not built yet

The research page offered these as later steps, and the games stop short of them:
- **Twin Paintings:** a mirrored copy.
- **Sticker Seek:** clues by sound ("rhymes with hat") and "what's missing".
- **Echo Bells:** tunes played backwards, and tunes by sound only, with no lights.
- **Shadow Shapes:**
  - finished figures becoming stickers (they go to the game's own gallery now);
  - her own designs;
  - blocks to match a blueprint.
- **Hedge Maze:** one-way bridges, and a map that hides after one look.
- **Paint Drop:** fans, trampolines, seesaws and chain reactions.
- **Sound Hunt:** changing one letter to make a new word (cat to hat).
- **Windowsill Garden:** flowers that unlock colours and pictures in the other games. A picked flower earns a sticker for the book now, but nothing else opens up.

## Rough edges

### The sticker book and the grown-ups' corner

- The celebration can cover the bottom of a game's board for about 2.6 s, such as memory's last row when sideways. It can't be tapped.
- A sticker earned in the moment between a win and its done panel is kept in First-Sound Hunt, Paint Drop, Bead Patterns, Tidy-Up, Story Stage, painting, jigsaw, memory and dot to dot. The other games weren't checked: Tea Party Count, for one, ends the party 2.2 s after the last task.
- The garden gives the most: a sticker for each flower picked or given, and one for the day's "all done".
- "Games with saved play" in the restore table counts any game with a saved key, even one that only holds a chosen level.
- Firefox asks the user about `persist()` at start. Safari and Chrome decide silently.

### By game

- **Twin Paintings:**
  - Faces are found from their eyes. A face without dark round eyes or arc-shaped closed eyes isn't protected. The pixel test covers 14 pictures; the rest were only checked for how many changes they give.
  - Parts of a character that aren't skin can still change: hair, a cat's inner ear, one segment of a mermaid's tail. A thing gone can be a separate accessory, such as Santa's boots standing on the snow.
  - The protection is broad: on pictures with brown skin, a brown frame or tree never changes.
  - At 6+, simple paintings she has finished aren't used; they still are at 4 and 5, and in the memory mode.
  - At 4, half-size stickers are the last resort on pictures with nothing else to change.
- **Snail Parade:**
  - Upright, the 10 and 20 tracks keep ten squares in a straight line, so their squares are about 63 px wide (57 px at 744). They grow taller instead.
  - The 20 track runs back and forth, so its second row reads right to left, unlike the hundred board.
  - On the hundred board, the number at 11, 21… pops up before the snail has finished sliding back to it.
  - With the picnic or party panel showing on an iPad mini sideways, squares are 54 px tall. Nothing on the board can be tapped then.
  - In Split View narrower than about 650 px, the hundred board's squares drop below 56 px.
- **Tea Party Count:**
  - When sharing in landscape, the cakes on the guests' plates are about 45 px.
  - "More" and "fewer" lean on the voice; the thought bubble only partly carries it.
- **Paint Drop:**
  - Drops pass through each other.
  - A drop landing exactly on top of a bumper always rolls off to the right.
- **Windowsill Garden:**
  - Turning the iPad mid-animation still sends things to their old places: the picked flower flying to the vase, the seed, the water drops and the seed packet. The Bakery had the same problem, now fixed there.
  - Sideways, the calendar cards are about 110 px tall, so the plant drawn in each is small.
  - The bunny's wishes are easier now, because she mostly wishes for what is already growing.
- **Hedge Maze:**
  - The princess walks the middle of a corridor, between the two lanes of a trip there and back, not along a lane.
  - When the path enters a dead end straight on, the lanes pick a side only once she leaves it, so they can swap sides once.
  - Two errands down one branch (rare) fall back to right-hand lanes, which could cross.
- **Arrow Trail:**
  - The carriage is drawn side-on over a top-down board, so going up or down it keeps facing its last side.
  - The spoken instruction repeats on every new board.
- **Shadow Shapes:**
  - Changing level keeps only the pieces in, as a reload does. A piece waiting on its slot, and pieces turned in the tray, start afresh.
  - A piece held through a turn of the iPad can end up over the shadow until she moves it.
  - The goldfish's top fin passes the check that pieces meet along edges, but may still look joined at a corner. If it does, the tail needs redesigning.
- **Mix-a-Color:**
  - The pale shades at 5 are subtle.
  - The empty-bowl icon may not explain itself.
  - The colours and how close counts are hand-tuned, as distances in OKLab.
- **Bakery:**
  - Sideways at level 6, the jar and the price tag sit in front of the second customer.
  - Coming back to level 6 mid-payment, "Too many coins!" is spoken again even while she is still paying into the jar.
- **Tidy-Up Baskets:** at 6+ the stickers vary little (mostly animals and Christmas), so the same kind of grid comes up two rounds in three.
- **Bead Patterns:** on a long string in a 600 px window, beads get small.
- **Paint Pot Band:**
  - Upright, the easiest level leaves space above and below the grid.
  - On the hardest level the pots glow during an echo, so she can copy by eye.
- **Paint My Name:**
  - Tracing checks direction and coverage, not neatness.
  - Letters beyond A to Z lose their accents.
- **The shared hand:** when it points down from above, near the bottom of the screen, its drop shadow turns with it and falls upward. First-Sound Hunt and Shadow Shapes keep hands of their own: one drums in time with the word, and the other turns and flips the piece it carries.

## Gaps in the game kit

Each game works around these on its own. A shared fix in `index.html` would make the games smaller and more alike:
- **`drawPicture` paints all of a picture or none of it.** A partial version wouldn't help Paint Drop, whose pictures are its own art rather than `PICS`.
- **Game art can't use the dress-up colour slots.** The build rejects them.
- **`donePanel`'s buttons are fixed when it's made.** Snail Parade's picnic uses a second panel in the same tray, which is a clean enough pattern to keep.
- **No shared toggle button,** only `renderSizes` radios. Snail Parade made its players button from `.btn.icon`.
- **Nothing in a picture says what it is.** Twin Paintings guesses faces and skin from eyes and colours. The figure generators (`princess()`, `kid()`, `bust()`) know where skin is and could tag it.
- **No shared way to finish what's in flight on a resize.** The Bakery and Shadow Shapes each do it themselves, and the garden doesn't yet.

## Tests

- **`monkey`** failed once, unexplained, with "it still answers": sideways, the last screen a jigsaw, on a very busy machine. The seed was lost.
- **Slowest tests:** `mix-a-color-keep` (87 to 98 s), `shadow-fill-levels` (68 to 74 s), then `hedge-maze`, `snail-hundred` and `mix-a-color-levels` at about 60 s each.
- **A browser command that never answers** is only caught by the test's own time limit: 3 minutes, stretched up to 12 on a busy machine.
- **The fonts:** see "Decisions waiting".
