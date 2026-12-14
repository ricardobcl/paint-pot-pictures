# What's still open

This is what was left in December 2026, after the second round of work (the sticker book, the grown-ups' corner, fixes to six games, and shared pieces in the game kit) a third for her two favourites, Dot to Dot and the Bakery, six more painting shelves, and help on the games screen for finding games. Most of it came from the notes of whoever built each part. Before working on an item, check it against the code, because some may have been fixed since. When you build something from this list, remove it; when you leave something rough, add it.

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
- **Dot to Dot's big sizes:**
  - whether 50-dot labels are readable at 17 px on an iPad mini in Atkinson Hyperlegible (the tests measure with the system font);
  - whether her finger can pick dots about 28 px apart;
  - how the lone letter names sound in ABC dots, Portuguese vowels such as "á" and "é" most of all, and whether quick joins cut each other's names off.
- **The Bakery's party:** the Happy Birthday tune, the new sounds (cutter, pen, blowing out, relighting) and the pace: she waits about 7 s for the song before she can blow.
- **Finding the games (2026-12-14):**
  - whether she taps the paint pot by herself, and whether she sees the thought bubble as something to tap;
  - how "Experimenta este: …" sounds with each game's Portuguese name, some of which are verbs ("Pintar", "Vestir");
  - whether the round arrow, low in the middle, sits too near the home-screen bar, and whether she reads it as "more below".
- **Worth a listen, if the first try didn't cover them:**
  - whether a Portuguese (Portugal) voice is installed, and how lone letter names such as "á" sound;
  - Tea Party Count's counting pace, which assumes about 0.6 s per spoken number;
  - Story Stage's recording in a home-screen web app, which may not get the microphone. Her voice plays back only when the app's sound is on.

## Decisions waiting

- **Two more ways to find games,** on the review page of 2026-12-14 (https://claude.ai/artifact/Lci3EermmbRu8dUGLxgGrg): shelves as rows that swipe sideways, and a list in the grown-ups' corner of the games she has tried, where a grown-up can pick the paint pot's next idea.

- **Fonts in the tests:** the tests can't load Grandstander from Google Fonts, so they use Chalkboard SE. The exact fix is to commit Grandstander's woff2 files (weights 600 and 800, OFL licence) and have the runner serve them. `snail-bar` could then drop its 10 px allowance for the font difference.
- **The garden's gift:** a flower given to the bunny earns a sticker, as a flower picked into the vase does, since it also goes into her pressed-flower book. Removing that is one line: the `earned()` call in `tapBunny()`.
- **What the book gives:** its 40 stickers are the same ones the Stickers game gives freely. The book doesn't gate them.

## New game types, researched on 2026-12-14

Seventeen kinds of game the hub doesn't have, each with its sources and levels on the review page, https://claude.ai/artifact/Lci3EermmbRu8dUGLxgGrg: Mirror Magic (symmetry), Bakery Scales (a pan balance), Feelings Friends, Weather Wardrobe, Magic Easel and Draw-Along (a blank page), Teddy Clinic, Little Lab (float or sink), Tiered Cake (ordering by size), Icing Pipes (turning tiles), Domino Train (for two), Cookie Peek (missing parts of 10), Where's the Kitten? (position words), Picture Lotto, Cupcake Grid (a picture sudoku), Castle Builder, Freeze Statues (a movement game) and Peekaboo Farm (for 2- and 3-year-olds). Wait for the owner's marks before building any.

Checked and folded into other games instead: daily routines as a card set for Story Stage's ordering puzzle, and lowercase letters as an abc mode in Dot to Dot.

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

### Finding the games

- Nothing kept track of opened games before 2026-12-14. A game she had opened without leaving anything saved, such as Echo Bells played without changing its level, counts as never opened, so the paint pot offers it early.
- The thought bubble covers part of the title and the first shelf's name while it shows.
- The round arrow covers part of the tiles at the foot of the first screen, until she scrolls.
- The paint pot's "Hello!" comes with its first idea after each start of the page, not once a day.
- The tests can't hear the spoken idea, since every local run is silent.

### The sticker book and the grown-ups' corner

- The celebration can cover the bottom of a game's board for about 2.6 s, such as memory's last row when sideways. It can't be tapped.
- A sticker earned in the moment between a win and its done panel is kept in First-Sound Hunt, Paint Drop, Bead Patterns, Tidy-Up, Story Stage, painting, jigsaw, memory and dot to dot. The other games weren't checked: Tea Party Count, for one, ends the party 2.2 s after the last task.
- The garden gives the most: a sticker for each flower picked or given, and one for the day's "all done".
- "Games with saved play" in the restore table counts any game with a saved key, even one that only holds a chosen level.
- Firefox asks the user about `persist()` at start. Safari and Chrome decide silently.

### By game

- **Painting, the six shelves from 2026-12-11:**
  - The little deer stands stiffly, like a table on four legs, and the waterhole's animals are small and blocky.
  - The macaron pyramid on the tea-time cake stand looks a little like a burger.
  - The six level 6 scenes have 532 to 588 sections, near the bottom of the level's 520 to 820.
  - Macaron Tower at 10 dots makes a shape that's hard to read. It's fine at 20 and 30.
- **Dot to Dot:**
  - At 50 dots some parts are fiddly: the whale's spout, the castle's windows and the snowman's arms. The dots there are close, and the ring guides her.
  - Most pictures at levels 3 to 6 make no dot to dot. The outline comes from the biggest patch that isn't background, which in a scene is a box. Picking a subject per picture would add more.
  - A picture counts as found for every size, so one found at 10 shows as found on the 30 and 50 shelves too.
  - New pictures join 10 and 20 by themselves if they're level 1 or 2, but join 30 and 50 only when added by hand, after a look, to `DOTS_30` / `DOTS_50`.
  - The puzzles shelf's first piece-size button probably has the clipped ring that Dot to Dot's chooser row had. Not checked.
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
  - The birthday friends peek up from the bottom edge, and are small sideways on an iPad mini.
  - Candles stand about 35 px apart on an iPad mini; the flame nearest her finger goes out.
  - At a level 6 birthday, only the rosette shows the age once the bubble closes.
  - In free mode a blown-out candle lights again with a tap, which nothing shows her.
  - Cupcakes and cookies can be iced over but not un-iced. In free mode only "new cake" starts over, and that loses the bake.
  - Level 5 cupcake orders don't check the batter, though the picture shows vanilla.
  - Once the front row of cupcakes is iced and topped, the back row is partly hidden.
  - The pen doesn't draw on cupcakes, orders never ask for a drawing, and no hand shows the pen on cookies; the free-mode hint only pulses the bell.
  - Party hats are placed by hand per customer (`HATS`), so a new customer needs an entry.
  - Flames, and cupcakes or cookies on the counter, can't be reached by keyboard; the tray's choices answer Enter.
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
- **No tune that can be stopped.** Echo Bells and the Bakery each put a gain node of their own in front of `play()`'s bus, so leaving silences it.
- **`say()` can only cancel what's playing, not queue after it.**
- **No pull-up-from-the-tray drag.** The Bakery has its own for toppings, cases, cutters and icing.
- **No row of two chooser groups.** Dot to Dot built one as `.dot-pick`.
- **Nothing drawn on a canvas can be reached by keyboard or screen reader,** such as the Bakery's flames.

## Tests

- **`monkey`** failed once, unexplained, with "it still answers": sideways, the last screen a jigsaw, on a very busy machine. The seed was lost.
- **Slowest tests:** `mix-a-color-keep` (87 to 106 s), `shadow-fill-levels` (65 to 74 s), then `hedge-maze`, `snail-hundred`, `mix-a-color-levels`, `bakery-birthday` and `bakery-treat-orders` at about 60 s each.
- **Flakes under load:** while the Bakery was built, each full run at `-j 3` beside another worktree's run failed a different unrelated test once (`band-robust`, `shadow-fill-levels`, `stuckgames`, `twin-paintings-keep`), and each passed when rerun.
- **Saved state in tests:** a test that writes storage while a game is open is overwritten by the game's own save as the page closes. Leave the game first, as the Bakery's junk test now does; a runner helper would make that the default.
- **A browser command that never answers** is only caught by the test's own time limit: 3 minutes, stretched up to 12 on a busy machine.
- **The fonts:** see "Decisions waiting".
