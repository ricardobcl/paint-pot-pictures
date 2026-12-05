# What's still open

This is what was left when the 24 games shipped, in December 2026. Most of it came from the notes of whoever built each game. Before working on an item, check it against the code, because some may have been fixed since. When you build something from this list, remove it; when you leave something rough, add it.

## Never tried on a real iPad

Every local run is muted, and nothing has been played on an iPad or listened to.

- **Sounds** were measured offline but never heard. Paint Pot Band's claps are its quietest instrument.
- **Spoken words** come from the iPad's own voices:
  - whether a Portuguese (Portugal) voice is installed;
  - how lone letter names such as "á" sound;
  - whether speech started just as a game opens stays silent until her first tap. Tapping the picture repeats the word.
- **Counting pace:** Tea Party Count assumes about 0.6 s per spoken number.
- **Story Stage's recording:**
  - Safari records `audio/mp4`;
  - a home-screen web app may not get the microphone;
  - her voice plays back only when the app's sound is on.
- **Saved progress:** Safari can clear a web app's storage. The garden, the stickers and her paintings would go with it.

## Ideas from the research not built yet

The research page offered these as later steps, and the games stop short of them:
- **Twin Paintings:** a memory mode (look, it hides, then spot what changed), a mirrored copy, and "what's missing".
- **Sticker Seek:** clues by sound ("rhymes with hat") and "what's missing".
- **Echo Bells:** tunes played backwards, and tunes by sound only, with no lights.
- **Shadow Shapes:**
  - finished figures becoming stickers (they go to the game's own gallery now);
  - her own designs;
  - blocks to match a blueprint.
- **Hedge Maze:** one-way bridges, and a map that hides after one look.
- **Paint Drop:** fans, trampolines, seesaws and chain reactions.
- **Snail Parade:** a track to 100 (it stops at 50).
- **Sound Hunt:** changing one letter to make a new word (cat to hat).
- **Windowsill Garden:**
  - flowers that unlock stickers, colours and pictures in the other games;
  - a backup code for her progress.
- **From the first round of ideas:**
  - a grown-ups' corner;
  - a sticker book that rewards finishing things.

## Rough edges, by game

- **Twin Paintings:**
  - A recoloured part can land on a face. One test turned the princess's face grey.
  - On busy pictures, a "part" isn't always a meaningful thing.
  - Simple pictures still give big changes at 6+.
  - Upright, the scene leaves empty space above and below the card.
- **Snail Parade:**
  - Upright, the title is cut short ("Desfile de C…"), because of its five level buttons.
  - Upright, a one-row track gives squares of about 65 px.
- **Tea Party Count:**
  - When sharing in landscape, the cakes on the guests' plates are about 45 px.
  - "More" and "fewer" lean on the voice; the thought bubble only partly carries it.
- **Paint Drop:**
  - Drops pass through each other.
  - A drop landing exactly on top of a bumper always rolls off to the right.
- **Windowsill Garden:**
  - A neighbour's request for a crossed colour can take several days to fulfil.
  - Closing a job panel early drops that job's progress.
  - The calendar's day words are for grown-ups.
- **Hedge Maze:** a path into a dead end and back out overlaps itself, so the way back can't be seen.
- **Arrow Trail:**
  - The carriage is drawn side-on over a top-down board, so going up or down it keeps facing its last side.
  - The spoken instruction repeats on every new board.
- **Shadow Shapes:**
  - Some 6+ figures join at a single corner, such as the kitty's head and the goldfish's tail.
  - Any resize sends loose pieces back to the tray.
  - Changing level mid-figure loses that figure.
- **Mix-a-Color:**
  - The pale shades at 5 are subtle.
  - The empty-bowl icon may not explain itself.
  - The colours and how close counts are hand-tuned, as distances in OKLab.
- **Bakery:**
  - Leaving while she's paying finishes that customer at once.
  - Turning the iPad mid-animation can send one animation to the old place for under a second.
- **Tidy-Up Baskets:** at 6+ the stickers vary little (mostly animals and Christmas), so the same kind of grid comes up two rounds in three.
- **Bead Patterns:**
  - On a long string in a 600 px window, beads get small.
  - With reduced motion there's no demonstrating hand, only the pulsing gap.
- **Paint Pot Band:**
  - Upright, the easiest level leaves space above and below the grid.
  - On the hardest level the pots glow during an echo, so she can copy by eye.
- **Paint My Name:**
  - Tracing checks direction and coverage, not neatness.
  - Letters beyond A to Z lose their accents.

## Gaps in the game kit

Each game worked around these on its own. A shared fix in `index.html` would make the games smaller and more alike:
- **`renderSizes` always prints a label** under each picture button. Games pass `' '` and hide it with CSS.
- **No shared demonstrating hand.** Several games draw their own.
- **Her saved outfit:** `dress` stays null until Dress Up opens, so five games read the Dress Up save themselves.
- **No hook for the page being hidden.** Six games listen for `visibilitychange` or `pagehide` themselves, to save.
- **`drawPicture` paints all of a picture or none of it.** Paint Drop draws its own pictures.
- **Game art can't use the dress-up colour slots.** The build rejects them.
- **Undocumented app internals:** games use `geometry`, `artBounds`, `hexRgb`, `lum`, `LINE`, `PAPER`, `heartD`, `starD` and `DIECUT`, which GAMES.md doesn't list.

## Tests

- **`persist`** failed once with four Chromes running at once: the sticker count read 5 → 5. It passed 4 times out of 4 when run alone.
- **`load`** once hit its 120 s limit while the machine was very busy.
- **Slow tests:** Paint My Name's and Sound Hunt's tests take 30 to 60 s each.
