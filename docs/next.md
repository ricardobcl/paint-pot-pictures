# What's still open

This is what was left in December 2026, after the second round of work (the sticker book, the grown-ups' corner, fixes to six games, and shared pieces in the game kit), a third for her two favourites, Dot to Dot and the Bakery, six more painting shelves, and help on the games screen for finding games. Then, on 2026-12-14, came twenty new games: the seventeen ideas on the owner's review page, and three more for coloring with different pencils, with help or a little help (Coloring Book, Magic Crayon and Stencil Art), with the coloring kit that the painting games share. Two shelves are new, Feelings and the world, and Play together. The grown-ups' corner lists every game with the day it was last played. On 2026-12-28 the games screen's eight shelves became eight places, one open at a time. Most of it came from the notes of whoever built each part. Before working on an item, check it against the code, because some may have been fixed since. When you build something from this list, remove it; when you leave something rough, add it.

## Not yet tried on a real iPad

The 24 games were played on her iPad in December 2026 and worked well. Every local run is muted, and what came after that has only run in a headless Chrome:
- **The grown-ups' corner:**
  - saving a backup through the share sheet, and "Save to Files";
  - the restore file picker. It has no `accept` filter on purpose, so iOS can't grey out the `.json` file; the cost is one extra tap on "Choose File";
  - the reload after a restore;
  - what `navigator.storage.persist()` answers in a home-screen web app. The corner shows it.
- **Pictures that move (2026-12-31):**
  - whether painting keeps up while the background moves, on the biggest pictures most of all: a second canvas over the sheet is drawn up to 28 times a second, and draws itself smaller, down to half size, when the iPad is slow;
  - a finished picture's memory (12 to 40 MB of layers, more than the one picture of before) and the battery. It rests after 90 s without a touch;
  - whether it's too much: the sparkles at every tap, the wave of light, and everyone's hop at the end;
  - whether she finds out by herself that whoever she taps hops, and what the star on a pot means;
  - the hop's sound.
- **Photos to color (2026-12-28):**
  - choosing one from the photo library, and one taken there and then: iOS should hand over a jpeg even for a HEIC photo, the right way up;
  - a very large photo (48 megapixels), which Safari may refuse to draw. The corner then says it couldn't be opened;
  - dragging and pinching the photo in its square, inside a card that scrolls;
  - how long the preview takes (under a second on a Mac), and how real family photos come out. Tuned on three photos only: a portrait, three people and a cat.
- **The famous paintings (2026-12-28):** the melt into the real one, and that a painting opened once is there in airplane mode.
- **The round of 2026-12-25,** all of it untried on an iPad:
  - **Finished pictures that blink or twinkle:** whether it's calm enough, and that it doesn't tire the battery. The page draws nothing between one blink and the next.
  - **The painting board:** a resting palm that no longer blocks taps or pinches; a tap that slides a little; painting while zoomed in; all the pots in up to four rows; whether she finds the counting dots, the mystery picture and the replay by herself.
  - **`sw.js`, the copy for no Wi-Fi:** that the home-screen app opens in airplane mode, that a release shows on the second opening, and that the refresh button always fetches it at once. Safari may drop the copy after some weeks unused.
  - **After the iPad drops the pictures of an app put away:** the kit draws its own again, and a game from `games/` reopens itself from the copy (`reopenGame`). Seen in desktop WebKit with its graphics process killed, never on an iPad.
  - **Her drawings' move to a database of their own** (`paintpots-drawings`, IndexedDB), and a backup made after it.
  - **The recorded voice (2026-12-27).** Nobody has heard all of it: the phrases were checked by how each word is pronounced and how long each takes. To listen for: Portuguese words read wrong, the pause between two sentences, and how loud it is next to the sound effects and the music. On the iPad: the first download, the voice with the iPad set to silent (`navigator.audioSession`), and Story Stage's microphone after a recorded phrase.
  - **The voice's first words:** her first tap wakes the voice silently (`wakeSpeech`). This was only checked in WebKit's source.
  - **Which voice speaks:** the app now takes the most natural voice Safari lists, never a robotic one first (`voiceRank`). Which ones her iPad lists isn't known.
  - **The palm in the coloring games:** a palm that lands first and rests loses its mark when the finger lands.
  - **Her recorded voice in Story Stage,** now played through the app's own audio, in Safari.
  - The 56 px buttons, and whether the dots under the levels read as easy, medium and hard.
- **Pixel Pictures (2026-12-25):**
  - whether she finds sliding a finger by herself, after the hand shows it once, and whether a slide keeps up on 13 x 13 and 16 x 16, whose squares are 39 px on an iPad mini on its side;
  - the hand resting on the sheet: a touch wider than 80 px counts as a palm, a guess, and Safari may not say how wide a touch is;
  - the note that climbs along a slide, and the wave's; "É um foguetão!" in the voice;
  - the shelf without numbers: whether she finds its button, whether a winking square is enough to say "this one is different", and whether she sees what the mirror button does.
- **Tile Wall (2026-12-25):**
  - whether the whole wall changes at the tap: 16 small drawings and their wave at once;
  - whether she sees by herself which four tiles are turned wrong, and that a tap turns them;
  - whether a palm on the glass paints an area. Wide touches, touches that rest and touches there before a finger lands are left out;
  - the sounds (a brush, clay turning, the click, the ripple), and "Alguns azulejos ficaram mal virados" in the voice;
  - whether she finds the page of patterns, and whether six turned tiles are too many.
- **The sticker celebration:** its sound, and in the garden, the sticker popping up while the picked flower flies to the vase and "Into the vase…" is spoken.
- **Twin Paintings' memory mode:**
  - whether she reads the big eye button as "I'm ready";
  - how long the study of each picture takes on the iPad. On a Mac it's about 80 ms at worst, once per picture.
- **The shared demonstrating hand** that most games now use, and Snail Parade's hundred board on an iPad mini.
- **Dot to Dot's big sizes:**
  - whether 50-dot labels are readable at 17 px on an iPad mini in Atkinson Hyperlegible (the tests measure with the system font);
  - whether her finger can pick dots about 28 px apart;
  - how the lone letter names sound in ABC dots, Portuguese vowels such as "á" and "é" most of all, and whether quick joins cut each other's names off.
- **The Bakery's party:** the Happy Birthday tune, the new sounds (cutter, pen, blowing out, relighting) and the pace: she waits about 7 s for the song before she can blow.
- **Finding the games (2026-12-14):**
  - whether she taps the paint pot by herself, and whether the hand and the ring on the tile say enough;
  - how "Experimenta este: …" sounds with each game's Portuguese name, some of which are verbs ("Pintar", "Vestir");
- **The eight places (2026-12-28) and the corner's list of games:**
  - whether she looks for a game in the place we put it, and how soon she finds the Bakery and Dot to Dot again after the move;
  - whether the last place, in the bottom corner, gets tapped by a resting hand, or sits too near the home-screen bar;
  - the top place under the iPad's clock, and the side of the rail in Stage Manager and Split View;
  - the grown-ups' list of every game: scrolling through it inside the corner, and its days in each language.
- **The games of 2026-12-14,** game by game:
  - **Coloring Book:** whether strokes keep up at 60 frames a second (four canvases of about 1560 px, about 40 MB); an Apple Pencil's pressure; the scratching sounds' volume, and whether naming every color she taps gets tiresome; the size of the kept pages, which are JPEGs, since Safari can't make webp; pages coming back after the iPad was put away; the 56 px tools sideways.
  - **Magic Crayon:** whether a stroke keeps up as it copies the whole sheet, about 1500 px square, with a copy kept for undo; whether the darkened pale tints at 5 look right in Safari; whether naming each crayon by the nearest palette color sounds right; the copy at 6+, about 150 px upright, where tiny shapes are hard to see.
  - **Stencil Art:** the pause as she starts coloring and as she lifts, which both copy the whole sheet; the spray's dots on a Retina screen; the spray, sponge and chalk sounds and the shimmer; the 60 px handle; the lifted card's flight and shadow on an older iPad.
  - **Mirror Magic:** the kaleidoscopes' speed, with 12 copies drawn each frame on a canvas of about 1400 px, and a 2048 px hidden sheet behind them; how long a picture page takes to open, 60 to 90 ms on a Mac; the scratch and match-chime sounds.
  - **Magic Easel:** whether the tracing distance feels forgiving to a finger; the stamp sizes; the draw tick and the spoken names.
  - **Teddy Clinic:** dragging a cure from its 124 px shelf button onto the patient, with 25% of slack round the patient; "Atchim", "Cof, cof" and "Brr" in the Portuguese voice.
  - **Castle Builder:** whether her finger hides the block she holds (it rides just above the fingertip), whether the landing outline at 40% is clear enough, and the princess's walk in, about 2 s before she waves.
  - **Icing Pipes:** the turning clicks and the bubbling; the sentence about two icings in Portuguese.
  - **Cupcake Grid:** "Já há uma cereja nesta fila!" in the voice; whether she finds tapping a topping, then a cupcake, by herself.
  - **Cookie Peek, Bakery Scales and Tiered Cake:** the voice's pace counting aloud; the beam's creak on every cookie, which may be too much, and the wobble, giggle and camera-click sounds; dragging layers and princesses with a finger (the smallest princess at 6+ is about 130 px tall); the scales' tap target, the whole plate.
  - **Where's the Kitten?:** the Portuguese position words ("à frente da caixa", "entre a caixa e o cesto"); whether the room turning round reads as the princess's side; the kitten's size upright on an iPad mini.
  - **Feelings Friends:** whether the "?" face and the four tinted face buttons read at a glance, and whether "scared" looks frightening; the thunder's loudness; the calm corner's pace, 10 s a breath.
  - **Weather Wardrobe and Little Lab:** the new sounds (a splash, "brrr", "phew", a gust, a squish, a glug) and the voice lines in Portuguese, with these words to check: galochas, gorro, luvas, impermeável, papagaio de papel, mochila, plasticina, queques, berlinde; whether she reads the trays' pictures (a ball on the waves, a stone on the bottom) as floats and sinks; whether small things are easy to drag (a coin or a marble is about 60 px, with 36 px of near-miss reach); how smooth the full-screen walk is; the window's weather, drawn about 22 times a second while she dresses, and the battery.
  - **Domino Train:** the whistle, the chuffs and the clack, and the ride, 2.6 to 6 s; "Pouca-terra, pouca-terra!" in the Portuguese voice; the hands' size on an iPad mini.
  - **Picture Lotto:** whether the iPad has voices in both languages for the names round; the side boards with four players, about 120 px; several children tapping round an iPad lying flat.
  - **Freeze Statues:** all of its sound: the five songs' tempo and balance, whether the gallop's shaker grates, and whether the music stops crisply; whether the dancer and the card read from 2 m away.
  - **Peekaboo Farm:** the animals' voices, which are cartoon waves and may not sound like the animals, and their volume; the Portuguese sounds read by the voice ("Muuu!", "Oinc!", "Quá quá!", "Có-có!", "Mééé!", "Croac!", "Ão ão!"); how long the places stay open, about 4 s at level 1 and 5 s at 2.
- **Worth a listen, if the first try didn't cover them:**
  - whether a Portuguese (Portugal) voice is installed, and how lone letter names such as "á" sound;
  - Tea Party Count's counting pace, which assumes about 0.6 s per spoken number;
  - Story Stage's recording in a home-screen web app, which may not get the microphone. Her voice plays back only when the app's sound is on.

## Decisions waiting

- **"Cupcake" or "queque" in Portuguese:** the Bakery, Bakery Scales and Feelings Friends say "cupcake", while Icing Pipes, Cupcake Grid (*Grelha de Queques*) and Little Lab say "queque". Pick one.
- **Fonts in the tests:** the tests can't load Grandstander from Google Fonts, so they use Chalkboard SE. The exact fix is to commit Grandstander's woff2 files (weights 600 and 800, OFL licence) and have the runner serve them. `snail-bar` could then drop its 10 px allowance for the font difference.
- **The garden's gift:** a flower given to the bunny earns a sticker, as a flower picked into the vase does, since it also goes into her pressed-flower book. Removing that is one line: the `earned()` call in `tapBunny()`.
- **What the book gives:** its 40 stickers are the same ones the Stickers game gives freely. The book doesn't gate them.

## Ideas waiting

From the review of 2026-12-25 (https://claude.ai/artifact/U6L6Ro97ujaQ1vzAP3Ygmt), all approved by the owner:
- **A puzzle from a family photo,** now that a photo can be a picture to color: `openJigsaw` draws from a picture's shapes, so it would need the photo itself.
- **More famous paintings:** the finish takes any painting out of copyright. Trace its shapes over a square crop, call `real()` in `tools/gen/famous.py` and add the crop to `paintings/`.

**Better voices still**, if the recorded ones (2026-12-27, tiny-voca F07 and Kokoro `af_heart`) aren't good enough:
- Azure Speech, paid tier, about 2 dollars per 100,000 characters. It has real voices from Portugal, and its paid tier allows publishing what it makes. It asks for a note that the voice is synthetic. `tools/voices/make.py` would need a third way of making a recording, then `--again all`.
- ElevenLabs and Google's newer voices bar apps for children. Apple's license forbids shipping recordings of its voices.
- The six free voices the owner chose from: https://claude.ai/artifact/6obcuP9jPGP86MWSh7aw4j.

## Ideas from the research not built yet

The research pages offered these as later steps, and the games stop short of them:
- **Twin Paintings:** a mirrored copy.
- **Sticker Seek:** clues by sound ("rhymes with hat") and "what's missing".
- **Echo Bells:** tunes played backwards, and tunes by sound only, with no lights.
- **Shadow Shapes:**
  - finished figures becoming stickers (they go to the game's own gallery now);
  - her own designs.
- **Story Stage:** daily routines, as a set of cards for the ordering puzzle.
- **Dot to Dot:** lowercase letters, as an abc mode.
- **Castle Builder:** a card that shows the castle from behind, flipped left to right. The lake's card only flips it upside down.
- **Little Lab:** magnets, or shadows, as a second bench. Portugal's guidelines name both, beside floating.
- **Hedge Maze:** one-way bridges, and a map that hides after one look.
- **Paint Drop:** fans, trampolines, seesaws and chain reactions.
- **Sound Hunt:** changing one letter to make a new word (cat to hat).
- **Windowsill Garden:** flowers that unlock colours and pictures in the other games. A picked flower earns a sticker for the book now, but nothing else opens up.

## Rough edges

### Finding the games

- Nothing kept track of opened games before 2026-12-14. A game she had opened without leaving anything saved, such as Echo Bells played without changing its level, counts as never opened, so the paint pot offers it early.
- The paint pot's "Hello!" comes with its first idea after each start of the page, not once a day.
- The tests can't hear the spoken idea, since every local run is silent.
- A place has room for about 12 games on an iPad before its tiles get small. The art studio has 10, the toy room 9.
- The places are uneven: the music room and the sticker corner have three games each, so most of their wall is empty.
- On a phone the places show only their pictures, and the four fullest scroll.
- The corner's list of games is per device: a game played only on another iPad shows there as never opened.

### Pictures that move

- What moves is worked out from the drawing: a figure is what one drawing function added, or shapes that overlap. A few are left still, or move with a neighbor, when something passes between their parts. About one face in eight only blinks, among them Santa's, the princess's and the portrait's, and everyone in the jungle, the owl family and the birthday party.
- Which paint wakes up as sky, water, snow or meadow goes by its color and place. All 247 were looked at once, and the wrong ones put right in `FX` in `tools/gen/alive.py`; a new picture should say its own with `p.wake()`.
- A figure as tall as the sheet hops only a little, so that its head stays on it.
- Photos and the finished famous paintings don't move.

### Photos to color

- A dark or busy photo makes a gray picture with many lines. One or two faces near the middle, in good light, come out best.
- Light hair can get a patch of the skin's paint, and a strong shadow can split a face in two.
- A photo's sections depend on the cutter as much as a drawn picture's do, but `tools/locked.json` can't check them: a change to `build()` would misplace what was painted on them.
- Its name is only read aloud by the iPad's own voice, if a game ever says it. Painting doesn't.

### The sticker book and the grown-ups' corner

- The celebration can cover the bottom of a game's board for about 2.6 s, such as memory's last row when sideways. It can't be tapped.
- A sticker is hers the moment she wins, even if she leaves before the done panel, in every game that was checked. Tea Party Count wasn't: it ends the party 2.2 s after the last task.
- The garden gives the most: a sticker for each flower picked or given, and one for the day's "all done".
- "Games with saved play" in the restore table counts any game with a saved key, even one that only holds a chosen level.
- Firefox asks the user about `persist()` at start. Safari and Chrome decide silently.

### By game

- **Coloring Book:**
  - A kept page comes back from a 768 px image, so it's a little softer than fresh strokes, and the crayon's grain blurs.
  - Undo only reaches the strokes made since the page opened.
  - There's no zoom, for the small shapes on level 3 pages.
  - The book is one long grid of 99 pages, with no shelves.
- **Magic Crayon:**
  - A shape that fills in is filled all over, so the strokes she made disappear under it.
  - At 5 and 6+ the palest colors, such as cream muzzles and the heart's pink background, can't be colored: they fill in at the end. At 4 the magic crayon colors them, but they don't count.
  - At 5 and 6+ a stroke that starts on a shape of another color is refused whole, even when it was meant for the shape beside it.
  - Level 3 pictures have up to 10 colors, which is a lot of crayon changes at 5.
- **Pixel Pictures:**
  - On the shelf without numbers, a half is painted from the picture's own paints, so its numbers' shelf shows the answer. There are twelve blank sheets, and no way to throw one away but painting over it or starting again.
  - Sixteen pictures a level. More are rows of letters in `games/pixel-pictures.js`, from the shortest to the longest; past sixteen, the shelf's tiles get small on an iPad mini.
  - At the easiest level the tints give the picture away as soon as it opens, and at the others the subject comes out well before the background does, since its paints come first. Only the shelf keeps the secret.
  - A few paints have one square only, such as an eye: their pot is ticked at once.
  - The chosen pot isn't kept: coming back, it's the first one with squares left.
  - Upright, there's room to spare above and below the grid.
- **Tile Wall:**
  - There are 28 tiles, 12 at level 1 and 16 at level 2, and 42 walls to copy: one for each, and fourteen more that also need the right laying. Upright on an iPad mini, the page of 42 is at about 100 px a pattern, so there's no room for more.
  - The five ways to lay the tiles come round in one order, and nothing on the screen says that the wall can be tapped, but for a button once it's finished.
  - Level 1 is done the moment the last area has a paint, so a change of mind comes after the celebration. The wall still changes then, and so does its picture in the gallery.
  - Tiles only turn clockwise, so one can take three taps.
  - A wall in the gallery can be looked at, not painted again, and the oldest goes after twelve, without a word. On the page of patterns, each keeps only its latest paints.
  - Upright at level 3 the wall to copy is about 190 px on an iPad mini, with up to three blues to tell apart.
  - Only the paints and the buttons can be reached by keyboard.
- **Stencil Art:**
  - A stroke that starts off the paper, on a card hanging over the edge, doesn't color.
  - At 4 and 5 there's one picture, and starting a new one loses the finished one.
  - At 6+ the stencils come in one size, upright.
  - Undo goes back one print only.
  - A picture card has nine places at most, since nine kinds of stencil is what fits beside it upright on an iPad mini.
  - A quick swipe of spray is a light mist; it takes a few passes to look solid, as real spray does.
- **Mirror Magic:**
  - The dots at 6+ are found from the outline by themselves, so the castle, the mask and the unicorn are only approximated, by about 20 dots. They go round the biggest piece of the picture only: the bear's bow and the balloon's clouds come with the other half.
  - The outlines are traced on a 400 grid and wobble slightly.
  - At 5 a shape stays matched if she then undoes a stroke on the left.
- **Magic Easel:**
  - A paint pot tap right on one of her lines recolors the line.
  - The paint pot closes gaps up to about 2.4 units, so a narrower part of a shape she drew only fills part way.
  - The gallery drops the oldest drawing after twelve, without a word, though the drawings' database has room for more.
  - The home page with all 24 draw-alongs scrolls, and at the easiest level the cards show the first stroke only, so many look alike.
  - The draw-alongs' strokes are written in the game's JS, not drawn as Art in `tools/gen`.
  - Her drawings could become props in Story Stage. Not built.
- **The coloring kit:**
  - Without areas, on a blank sheet, the paint pot tints the whole sheet like colored paper, unless the game uses `lineFill`, as Magic Easel does.
  - A long felt-tip or brush stroke is drawn in parts of 160 samples, so a join could show faintly in the watercolor.
  - Glitter specks right at the fingertip change as the stroke grows.
- **Teddy Clinic:**
  - Each problem has exactly one cure.
  - The close-ups in the thought bubble are crops of the patient, so a crop sometimes shows the other problem too.
  - At 6+ the waiting room is a panel of its own, above the clinic upright and to its left sideways, and the patients waiting there are small, about 90 to 130 px.
  - The thermometer and the stethoscope "cure" by checking. A sore arm's sling covers the paw.
- **Castle Builder:**
  - Blocks can overhang: a long brick can rest on one block with nothing under its other half. Nothing topples or balances. The card's castles never do it.
  - On the easiest level, placed blocks can't be lifted, since they're always right.
  - Upright, the board's seven rows leave a lot of sky above the shorter castles.
  - On a castle with a roof over every flat top, the big tower, the princess stands in front of the tallest tower's top block, as on a balcony.
  - Without a door, she walks in through an arch, or to the middle of the castle.
- **Icing Pipes:**
  - Pieces only turn clockwise, so a corner turned one step too far needs three more taps.
  - Two icings that meet turn lilac, and neither cupcake ices until they're apart. Only the color says why.
  - The hint shows the way the puzzle was made, even when she is building another way that would work too.
  - Upright at 4, the tray is a thin column with a lot of space round it, and the bag looks more like a funnel than a piping bag.
  - A piece with the focus turns with Enter or Space, but the bags and cupcakes can't be reached by keyboard.
- **Cupcake Grid:**
  - 6+ never has "fewer clues": each kind of gap has at most 5, and every one can be worked out from what's already on the tray.
  - At 4, only 71 of the 400 trays have a layout of their own; the toppings vary, 3 of 5.
  - Nothing can be reached by keyboard.
- **Cookie Peek:**
  - Level 5 never asks totals of 6 to 9.
  - While the tray fills, the card keeps showing its cookies as copies of them fly into the tray.
  - Upright, there's empty counter above and below the tray.
- **Bakery Scales:**
  - The beam leans in proportion to the difference, as a balance with a low center of weight does. A real kitchen balance tips all the way.
  - Level 4 never asks "which is lighter?", and has no two treats that weigh the same.
  - Cookies can't go on the pan with the load: a drop there goes on hers.
  - The flour is one heap that grows, not scoops to count, on purpose: the scale says when it's enough.
  - The 6+ round ends after the sugar, without baking the cake.
  - Upright, the post is tall, with empty wall under the pans, and the dial behind the needle is a plain white fan.
- **Tiered Cake:**
  - A smaller layer on a bigger one still wobbles while a bigger one waits on the shelf: that's the order rule, not physics.
  - Measuring is only tapping until the table's end; nothing compares two lengths.
  - After a reload, the job's spoken instruction repeats.
  - Sideways, the layers on the shelves are smaller, because the stack of seven needs the height.
- **Where's the Kitten?:**
  - Upright, the wall is tall and mostly empty, and the kitten is about 62 px on an iPad mini.
  - The places for "in the box" and "behind the box" are about 6 units apart, and the kitten is 9 wide; a drop between them goes to the nearer one.
  - At 6+ the only places that hide the kitten are in front of the box and in front of the basket, and the princess always stands at the back, so the second hide is always at the other one.
  - A wrong place isn't named back to her, such as "That's on the bed".
  - Nothing can be reached by keyboard.
- **Feelings Friends:**
  - Every voice line is general ("The bunny is sad."). At 6+ the voice doesn't say why each friend feels as it does; the thought bubbles carry that.
  - A gift sits in front of the friend's paws rather than being held, and a big one, such as the umbrella or the blanket, covers part of the body.
  - The calm balloon keeps swelling under reduced motion, since that's the point. Rain and snow stand still.
  - There are seventeen scenes, so rounds repeat them; only the last round's are avoided.
- **Weather Wardrobe:**
  - One problem per walk: out in two wrong things, she comes home twice.
  - At 6+, a harmless extra in the bag, such as a winter hat packed for the rain, does nothing.
  - The walk can't be skipped: it's about 6 s, or 13 s at 6+.
  - The thermometer is drawn inside the window, about 45 px wide on an upright iPad.
  - With reduced motion the weather stands still, but the princess still walks.
- **Little Lab:**
  - The water isn't a simulation: each thing has a fixed density, which sets how deep it floats or how fast it sinks.
  - The clay boat always carries 4 cupcakes. The clay is shaped by three taps, not by dragging.
  - Sideways at 6+, the shelf's planks stay up for the cupcakes, and some stand empty.
- **Domino Train:**
  - The top hand isn't turned to face a player across the table, so at 5 its numbers read upside down from there.
  - A fifth domino in a hand, from the driver, shrinks that hand: about 60 px tall on an iPad mini at 5 and 6+.
  - The ten-frame dots at 6+ are small in the hands, about 10 px.
  - Sideways, when the last row of track is short, the station sits right under the first row.
  - The teddy picks at random among the dominoes that fit.
  - At 6+, making six and lots of dots take turns by round; she can't choose.
  - With two players, "Pink, your turn!" on every turn may get tiresome.
- **Picture Lotto:**
  - With three players, the layout looks unbalanced.
  - The face-up card always faces the bottom edge.
  - Alone, she has no friendly partner with a board.
  - A child may argue that a strawberry is a sweet treat.
  - The awake and asleep faces are plain.
- **Freeze Statues:**
  - The music has never been heard.
  - The opposite card's turn after about 4 s, and the second pose after 3.6 s, are guesses.
  - Sideways, the disco ball hangs apart from the dancer.
  - Nothing says she froze well, by design.
- **Peekaboo Farm:**
  - On the right-hand side, the bush's halves slide partly off the stage when it opens.
  - The level buttons and "Games" are within a toddler's reach. A stray tap on a level only changes what the voice says and whether the bubble shows.
  - With the sound off, level 1 names nothing; the pictures carry it.
  - The barn's place for an animal is narrower than the cow, so wide animals sit just inside the open doors.
- **Painting, the six shelves from 2026-12-19** (the farm, birds, the seaside, flowers, fruit and vegetables, rain and rainbows):
  - The six level 6 scenes have 538 to 570 sections, near the bottom of the level's 520 to 820, and Pumpkin Patch and Rainforest Birds have 2 and 5 small slivers.
  - Some markings too small to paint are fixed details, already colored on the blank sheet: the goldfinch's wing bar, the woodpecker's neck patch, the hummingbirds' beaks, coat buttons, umbrella shafts.
  - The Fruit Market and the Flower Stall are both stalls under a red and white awning.
  - The watering can floats with no hand holding it, and After the Rain's second umbrella is cut by the sheet's edge.
  - The tally at the top of the shelf counts a picture only when every section is painted; one half done counts as left.
- **Painting, the six shelves from 2026-12-11:**
  - The little deer stands stiffly, like a table on four legs, and the waterhole's animals are small and blocky.
  - The macaron pyramid on the tea-time cake stand looks a little like a burger.
  - The six level 6 scenes have 532 to 588 sections, near the bottom of the level's 520 to 820.
  - Macaron Tower at 10 dots makes a shape that's hard to read. It's fine at 20 and 30.
- **Dot to Dot:**
  - At 50 dots some parts are fiddly: the whale's spout, the castle's windows and the snowman's arms. The dots there are close, and the ring guides her.
  - Most pictures at levels 3 to 6 make no dot to dot. The outline comes from the biggest patch that isn't background, which in a scene is a box. Picking a subject per picture would add more.
  - A picture counts as found for every size, so one found at 10 shows as found on the 30 and 50 shelves too.
  - New pictures join 10 and 20 by themselves if they're level 1 or 2, but join 30 and 50 only when added by hand, after a look, to `DOTS_30` / `DOTS_50`. None of the 36 pictures from 2026-12-19 has been looked at for 30 and 50 yet.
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
  - A tap on a friend's plate always gives another cake while any are left, so taking one back early needs a drag.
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
  - Candles stand about 35 px apart on an iPad mini on one and two layers, and about 27 px on three; the flame nearest her finger goes out. On a heart cake the outer ones can stand just over the edge.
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
- **Story Stage:** it keeps 24 stories, and drops the one opened longest ago without a word.
- **Paint My Name:**
  - Tracing checks direction and coverage, not neatness.
  - Letters beyond A to Z lose their accents.
- **The shared hand:** when it points down from above, near the bottom of the screen, its drop shadow turns with it and falls upward. First-Sound Hunt and Shadow Shapes keep hands of their own: one drums in time with the word, and the other turns and flips the piece it carries.

## Gaps in the game kit

Each game works around these on its own. A shared fix in `index.html` would make the games smaller and more alike:
- **`drawPicture` paints all of a picture or none of it.** A partial version wouldn't help Paint Drop, whose pictures are its own art rather than `PICS`.
- **Game art can't use the dress-up colour slots.** The build rejects them. Weather Wardrobe works round it with stand-in paints, `#FE0001` to `#FE0005`, swapped for her colors as it draws.
- **The dress-up princess can't be drawn with extra layers, or without her gown.** Weather Wardrobe walks `DU.layers`, `DU.base` and `DU.categories` itself, with its own copy of the slot colors, to dress her for the weather in a short play dress.
- **Most games can't draw their canvases again** after the iPad drops them: 24 of the 39 in `games/` stay blank, so `reopenGame` starts the page again at the same game. A round the game doesn't keep is lost then. A redraw in each game's `back()` would save it.
- **`donePanel`'s buttons are fixed when it's made.** Snail Parade's picnic uses a second panel in the same tray, which is a clean enough pattern to keep.
- **No shared toggle button,** only `renderSizes` and `rankedSizes` radios. Snail Parade made its players button from `.btn.icon`, and Domino Train and Picture Lotto copy its `PERSON` and `playersIcon`: three games now carry one.
- **Nothing in a picture says what it is.** Twin Paintings guesses faces and skin from eyes and colours. The figure generators (`princess()`, `kid()`, `bust()`) know where skin is and could tag it.
- **No shared faces.** Feelings Friends' friends are the Bakery's customers drawn without one: `game_feelings_friends.py` imports `game_bakery` and swaps its `face()` while it calls `customer()`. The face code is in both games; a kit `drawFace` would help.
- **Art shared between games ties them together.** Teddy Clinic draws its patients from Feelings Friends' art, and Feelings Friends its blanket and mug from Teddy Clinic's, so neither works without the other (see GAMES.md).
- **The Bakery's things are canvas code in `bakery.js`,** not art in `ART_DATA`. Cookie Peek, Bakery Scales, Tiered Cake, Icing Pipes and Cupcake Grid each draw their own cupcakes, cookies, cakes or toppings, and the first three each draw their own bakery backdrop too: the stripes, the bunting and the counter.
- **No shared thought bubble.** The Bakery, Teddy Clinic, Feelings Friends and Peekaboo Farm each draw their own.
- **`artBounds` treats an ellipse as a circle** of its longer radius, so its heights come out wrong: Little Lab has its own `tightBounds`. Nor is there a helper that fits an `Art` into a rectangle, or draws part of one: Peekaboo Farm has its own `drawIn` and `drawPart`.
- **No shared way to finish what's in flight on a resize.** The Bakery and Shadow Shapes each do it themselves, and the garden doesn't yet. And the kit calls `layout()` on every change of the stage's size, the done panel coming or going too: Cupcake Grid and Where's the Kitten? skip it when the size is the same, so as not to drop a drag. Other games that drop a drag in `layout()` weren't checked.
- **No tune that can be stopped.** Echo Bells and the Bakery each put a gain node of their own in front of `play()`'s bus, so leaving silences it.
- **The Band's instruments aren't shared.** Freeze Statues has a copy of their recipes.
- **Nothing says when the sound is switched on or off.** Freeze Statues listens for clicks on the bar's sound button.
- **No shared `sayThen`** (speak, then go on, with a fallback timer): Echo Bells, Cookie Peek, Bakery Scales, Tiered Cake and Snail Parade each have their own. `say()` with `after: true` waits for the phrase before it, but only one phrase can wait: a newer one takes its place.
- **`say()` speaks only her language.** Picture Lotto has its own `sayOther()` and `canSayOther()`, for names in the other one.
- **No numbers as words.** Tea Party Count, Cookie Peek, Bakery Scales and Tiered Cake each have their own, with the Portuguese feminine forms ("uma", "duas").
- **No pull-up-from-the-tray drag.** The Bakery has its own for toppings, cases, cutters and icing, and nine of the games of 2026-12-14 have one too: Teddy Clinic, Castle Builder, Cupcake Grid, Bakery Scales, Tiered Cake, Where's the Kitten?, Weather Wardrobe, Little Lab and Domino Train.
- **No row of two chooser groups.** Dot to Dot built one as `.dot-pick`.
- **Nothing drawn on a canvas can be reached by keyboard or screen reader,** such as the Bakery's flames. Cupcake Grid and Where's the Kitten? can't be played by keyboard at all, and in Icing Pipes only the pieces can be reached.
- **The coloring kit:**
  - `store.set` swallows a full storage, so `keepDrawing` writes to `localStorage` itself, minding `frozen` (a backup just put back), before the drawing moves to its database.
  - `keptDrawing` may answer `db:<key>`, which only `loadDrawing` can turn into an image: never use it as an image's address.
  - Nothing takes a picture off the cutting queue, so Coloring Book cuts its pages only as they're needed.
  - A game can't change the bar's way back. Coloring Book changes the link and its label itself, to lead back to the book.
  - `addPencil` takes no picture for the pencil case: Stencil Art sets `PENCIL_ART` for its spray, sponge and chalk itself.
  - A game can't add grain textures, since `colorPad()` makes the tiles afresh each time, and a tool's `paint()` isn't told which part of the sheet is being redrawn, so the sponge redraws all of a pass each frame.
  - Nothing can refuse a stroke before it starts: Magic Crayon and Stencil Art listen for `pointerdown` on the stage first, in the capture phase.
  - `pad.clear()` doesn't erase on see-through paper, so Stencil Art draws its card into the paper rather than on a second pad.
  - `pad.mirror` only mirrors left to right. Mirror Magic's kaleidoscopes fold her strokes into one wedge of a hidden sheet and draw all the copies onto another canvas.
  - Nothing draws an image into the sheet as a step that undo can take back. Mirror Magic and Magic Easel each add a tool with `addPencil` for it (`mm-copy`, `me-stamp`), with `pad.color` carrying what to draw.
- **Tests can't reach the kit,** inside the app's function, or see a canvas. Coloring Book puts the page's areas on the stage as `data-areas`, and Little Lab writes where things are as JSON in `data-*` attributes, with `data-calm`.

## Tests

- **The suite runs with the sound off,** except the tests that ask for the voice, so it can't see a phrase cut short by the next one. On 2026-12-28 it ran once on a copy of the app that starts with the sound on and logs every phrase; that copy isn't in the repo.
- **`monkey`** failed once, unexplained, with "it still answers": sideways, the last screen a jigsaw, on a very busy machine. The seed was lost.
- **Where's the Kitten?'s tests** failed twice while it was built, unexplained, a different way each time: a round lost within half a second early on, and once, with four runs in parallel, `where-kitten-keeps`'s check "left while looking from the princess's side".
- **`routes`** goes back and forward through the last 45 addresses only, as Chrome keeps only the last 50 pages of history. The addresses before those are each opened and reloaded, but never reached by going back.
- **Slowest tests:** `mix-a-color-keep` (87 to 106 s), `shadow-fill-levels` (65 to 74 s), then `hedge-maze`, `snail-hundred`, `mix-a-color-levels`, `bakery-birthday` and `bakery-treat-orders` at about 60 s each.
- **Flakes under load:** while the Bakery was built, each full run at `-j 3` beside another worktree's run failed a different unrelated test once (`band-robust`, `shadow-fill-levels`, `stuckgames`, `twin-paintings-keep`), and each passed when rerun. On 2027-01-02, at `-j 6`, `twin-paintings-keep`'s phone check failed 4 runs in 12 and passed 6 in 6 at `-j 2`; `mirror-magic-storage` failed once and then passed 12 in 12.
- **`bakery-scales`** failed twice on a busy machine, its beam not yet tilted ("strawberry vs cupcake: tilt 0"), and passed when rerun.
- **Saved state in tests:** a test that writes storage while a game is open is overwritten by the game's own save as the page closes. Leave the game first, as the Bakery's junk test now does; a runner helper would make that the default.
- **A browser command that never answers** is only caught by the test's own time limit: 3 minutes, stretched up to 12 on a busy machine.
- **The fonts:** see "Decisions waiting".
