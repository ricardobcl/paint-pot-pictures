# Adding a game

Each game beyond the first six lives in its own file, `games/<id>.js`. `tools/build.py` puts every file into `index.html`, inside the app's code, wrapped in a function of its own. So a game can use the app's helpers by name, and its own names never clash with another game's.

A game may also have:
- art, in `tools/gen/game_<id>.py`;
- tests, in `tools/tests/<id>.mjs`.

Read [docs/research.md](docs/research.md) first. It says who the games are for and the rules they follow.

## The rules

- **No reading.** Everything must be understood from pictures, demonstrations and sounds.
  - Words on screen are for grown-ups. Keep them few and short.
  - Anything only a grown-up should do, such as typing names, goes behind `grownUpGate`.
  - Spoken words (`say()`) only back up what the pictures already show. The sound can be off.
- **No timers, no losing, no scores.**
  - A wrong move costs nothing: at most a soft `sfx.oops()` and a nudge toward the right thing.
  - Hint after about 10 to 15 seconds of nothing happening, such as with `showHand`, and never nag.
- **Short rounds with a clear end:** `donePanel` with a celebration (`sfx.fanfare()`, `confetti(colors)`), and a way to play again.
  - Each round she finishes earns a sticker for her Sticker Book, through `donePanel`.
  - So show the panel once per finished round. A finished round put back as it was (coming back to the game, a reload, a turn of the iPad) shows it with `false`, and earns nothing.
  - When the celebration comes a moment after she wins, call the panel's `.won()` at the moment she wins: then leaving or turning the iPad in between can't lose the sticker.
  - A round played again exactly as before, such as the same show replayed, celebrates with `.show(message, true, false)` and earns nothing.
- **Levels:**
  - two or three levels, chosen with picture buttons (`renderSizes`) in the game's tools;
  - remembered in `settings` or the game's own store;
  - roughly ages 4, 5 and 6+;
  - the easiest is the default.
- **Small hands:**
  - Targets at least 56 px.
  - Dragging snaps generously, and a near miss counts.
  - Nothing needs a pinch or a twist.
  - Nothing to tap in the bottom corners.
- **Bilingual.** Every word comes as `{ en: '…', pt: '…' }`. The Portuguese is from Portugal, not Brazil:
  - "autocolante", "ecrã", "puzzle", "comboio", "pequeno-almoço";
  - "tu" forms: "Escolhe", "Pinta", "Encontra".
- **Calm.**
  - Soft sounds from `sfx` or your own recipes.
  - Stars (`sparkle`) only for real achievements.
  - No flashing, and respect `REDUCED`.
- **Robust.**
  - Pointer events with `setPointerCapture`.
  - A new primary pointer (`e.isPrimary`) clears any drag whose lift was lost.
  - Handle `pointercancel`.
  - Lay out again on resize or rotation (`layout()`).
  - Stop every timer, animation frame and sound in `hide()`.
  - The iPad may close the page at any moment: in `away()`, save what waits to be saved and let go of a finger that was down. It runs once each time the page is hidden or closed, and `back()` when it shows again, such as on another day.
  - Check anything read back from storage, because it may be missing or malformed.
  - Never throw: the tests fail on any page error or `console.error`.
- **Privacy.** Nothing leaves the iPad. No network requests.
- **Original.** Use genres and mechanics freely, but never recreate a specific existing game, its characters, its levels or its look.

## The file

```js
// games/echo-bells.js: Echo Bells. Bells sing a tune and she sings it back. (A short comment saying what it is.)
const store = gameStore('echo-bells');
let G = null;   // this game's state while it is open

addGame({
  id: 'echo-bells',                                   // also its address: #echo-bells, and #echo-bells/anything
  name: { en: 'Echo Bells', pt: 'Sinos Eco' },
  tile: { color: '#FFF1C2', art: `<svg viewBox="0 0 120 120">…</svg>` },   // the games screen's tile, see below
  css: `#game-echo-bells .bell { … }`,               // optional; scope every rule under #game-<id>
  sounds: { ding: (m, t0, i) => bell(m, t0, penta(i), 0.1) },   // optional: then sfx.ding(i)
  build(el) { … },      // once, the first time it opens. el = { screen, bar, title, tools, stage, tray }
  show(arg) { … },      // each time its address opens; arg is what follows the '/', or ''
  hide() { … },         // leaving: stop timers, frames, drags and sounds
  layout() { … },       // the stage changed size (rotation, window, the done panel): lay out again
  away() { … },         // optional: the page is hidden or closed while it's open (the iPad put away, another app)
  back() { … },         // optional: the page shows again after away()
});
```

The screen is made for you:
- a bar with the way back to the games, the game's name (`el.title`), a place for its own tools (`el.tools`) and the sound switch;
- `el.stage`, the play area. It is `position: relative`, `overflow: hidden` and `touch-action: none`, and fills the space;
- `el.tray`, a strip under the stage, for the done panel or a tray of things to drag.

The game's hub tile is listed in `HUB` in `index.html`, by id, on one of the shelves. A game added after she started has a drop of fresh paint on its tile's corner until she first opens it, and the paint pot offers it first; nothing in the game is needed for that.

Things to know:
- **The id is the file's name and the address,** so it can't be a picture's id: `#tea-party` opens the Tea Party picture, which is why that game is `tea-count`. The build checks both.
- **Sound names share one list** with the app and every other game, so prefix yours with the game's own short name (`bkYum`, `trailBump`).
- **Place things with the `translate` property** (`el.style.translate = '120px 80px'`), not `transform: translate()`, whenever they'll ever wiggle, tip or shrink. `rotate` and `scale`, and the press squish on `.btn`, turn and shrink an element around where its box would be without the transform, so one placed by `transform` flies across the stage.
- **`fitCanvas` keeps the drawing** when the size hasn't changed. Clear the canvas before drawing it again.
- **Tests can't see a game's variables.** Put what a test needs to know (the level, the job, whether a piece is in place) in `data-*` attributes on the stage or the pieces.
- **Scheduled sounds:** `play(make)` runs `make(bus, t0)` with the app's mix and clock, for a game that times its own notes. Put a gain node of your own in front of the bus to fade them out in `hide()`.
- **`layout()` runs whenever the stage changes size,** not only when the iPad turns: the done panel showing or hiding in the tray, and the screen showing again, change it too. If your `layout()` drops a drag or starts something over, skip it when the size is the same as last time, as Cupcake Grid does.
- **Start a tap debounce at `-Infinity`,** not 0. `performance.now()` starts near 0 on a fresh page, so `now - last < 350` with `last = 0` swallows the first tap.
- **Another game's art** is in `ART_DATA.games['<its id>']`, and a game can draw it, as Teddy Clinic draws Feelings Friends' friends. Then the two games must ship together: without the other's `tools/gen/game_<id>.py`, there's nothing to draw.

## What the app gives a game

| Name | What it is |
|---|---|
| `tr({ en, pt }, vars)`, `lang`, `onLang(f)` | Words in her language; `{name}` placeholders are filled from `vars`. Re-draw words in `onLang`. |
| `say({ en, pt }, { then })` | Speaks, if the sound is on and a voice exists; `then` runs when done or at once (keep a fallback timer: some voices never report the end). `hush()` stops; `canSay()` says whether she'll hear it. |
| `LETTER_NAMES` | Each capital letter's name for the voice, `LETTER_NAMES.en.B` is `'bee'` and `LETTER_NAMES.pt.B` is `'bê'`: spelt as it sounds, since a lone letter is often read as a word. Paint My Name and Dot to Dot's ABC dots say them. |
| `setSound(on)` | Turns the sound on or off, as the speaker buttons do: for a game that needs sound and offers a big button for it. |
| `sfx.*` | `pop(n)`, `pick(n)`, `tap()`, `oops()`, `chime()`, `fanfare()`, `magic()`, `lift()`, `drop()`, `snap(n)`, `flip(up)`, `match()`, `miss()`, `dot(n)`, `grow(up)`, `whoosh()`, `bin()`, `clear()`, `swish()`, `hello(n)` |
| `mallet`, `bell`, `bubble`, `blip`, `hiss`, `penta(i)`, `major(i)` | Parts for your own sounds: `(m, t0, …)`. `penta(i)` walks the C major pentatonic up from C5. |
| `showHand(how)`, `hideHand()` | A hand that shows her what to do, over the game, then goes. `{ tap: place, from }`: it glides in (from the place `from`, else from just below) and taps the place twice. `{ drag: [a, b, …], carry }`: it presses on `a`, slides through the places to the last one and lets go there; `carry`, an element of its own such as a canvas just drawn with `fitCanvas`, goes along see-through under its fingertip. A place is an element (its middle) or a point, `[x, y]` or `{ x, y }`: on the screen, or on the element `on` (such as `el.stage`). Also `size`, its width (60 px), and `times` (1). Near the bottom of the screen it points down from above, and under `REDUCED` it stands still at each end in turn. It goes once it's done, and as soon as she touches the screen, the address changes, the window changes size or another hand starts. |
| `sparkle(x, y, colors, n, reach)`, `SPARKS`, `mid(el)`, `boing(el, transform)`, `confetti(colors)` | Stars at a screen point, the middle of an element, a quick grow for something placed by its transform, and the end-of-game confetti. |
| `donePanel(el.tray, buttons)` | The well-done row: `.show({ en, pt })`, `.hide()`, `.won()`. Buttons are `{ label: { en, pt }, icon: 'reset' or 'arrow', primary, onClick }`. `.show(message)` on a hidden panel is a round just finished, and earns a sticker (`earnSticker`), which pops up just above the panel. `.show(message, false)` puts a finished round back as it was, and earns nothing; so does showing a panel that is already showing. `.show(message, true, false)` celebrates without a sticker. `.won()`, called the moment she wins when the panel shows a little later, puts the sticker in her book at once; it pops up when the panel next shows, which then earns no other. `.hide()` for a new round forgets it. |
| `earnSticker(from, where)`, `stickersEarned()` | A sticker for her book, for an achievement that isn't a round with a done panel, such as picking a flower: `earnSticker('<id>')`. Each is one she hasn't got, picked at random; a moment later it pops up over the game and drops into a little book. `where` is the element it shows just above, a screen point `[x, y]`, or `false` to put it in the book without a celebration; left out, the middle of the game. Returns the sticker's id, or null once all 40 are hers, and then nothing shows. `stickersEarned()` lists hers as `{ id, from, at }`, first earned first. |
| `grownUpGate({ note, within, pass, closed })` | A gate for grown-ups: a card with a sum such as 14 + 7, typed on a keypad. It covers the screen, or the element `within` (positioned, as `el.stage` is), and pointers that start on it don't reach the game. `note` (`{ en, pt }`) says what it opens. A wrong answer shakes and asks another sum. The right one calls `pass({ card, title, body, close })`, with the title and body emptied for what the gate keeps. The close button, Escape, a tap beside the card and leaving the screen close it, and then `closed()` runs. Returns `{ el, close }`. |
| `renderSizes(el, list, chosen, icon, label, pick)`, `gridIcon(cols, rows, color)` | Picture buttons for choosing a level, one for each `x` of `list`: `icon(x)`, then `x.shown` (else `x.n`) in words. Give `shown: ''` for the picture alone. `label(x)` names it for a screen reader, and `pick(n)` gets the `n` of the one she taps. |
| `gameStore(id)` | `.get(key, fallback)` and `.set(key, value)`, as JSON in the iPad's storage. It may be unavailable or hold junk, so check what comes back. |
| `settings`, `saveSettings()` | App settings. Use the game's own store for game state. |
| `fitCanvas(canvas, w, h)` | Sizes a canvas for the screen's pixel ratio and returns its 2D context, scaled to CSS px. |
| `PICS`, `hold(p)`, `letGo(p)`, `drawPicture(c, p, size, painted)`, `getPainted(p)`, `nameOf(p)`, `isFinished(p)` | The 197 pictures. `hold(p)` resolves once the picture is cut; draw it, then `letGo(p)` once you've drawn it (or in `hide()`). Every hold needs exactly one letGo. |
| `geometry(p)`, `addPts(path, pts, closed)`, `LINE`, `PAPER` | A held picture's drawing, as Path2Ds in its grid's units, `p.g.L` across (it has `p.g.n` sections, and `p.g.color[r]` is section `r`'s paint, an index into `p.colors`): `regions[r]` (fill with `'evenodd'`), `thin` (the cuts), `bold` (the outlines between colours), `chains` (each edge once, `{ pts, closed, kind }`: kind 0 the sheet's border, 1 a cut, 2 an outline) and `edges[r]` (the chains round section `r`). The painting shares it: read it, never change it. `addPts` adds a flat list `[x0, y0, x1, y1, …]` to a Path2D. `LINE` is the outlines' ink, `PAPER` the sheet's white. |
| `prepShape(s)`, `contains(s, x, y)`, `colorAt(s, x, y)` | The picture cutter's own tests, on a shape of `p.shapes` or `p.deco`, in the picture's 100 × 100 units. Call `prepShape(s)` once first: it gives the shape its box, `s.bb` (and a star its points), as the cutter does. `contains` says whether a point is in the shape (for a line, within half its width; and inside its `in` clip), and `colorAt` which paint the shape has there, an index into `p.colors` (a banded shape shades across several). Locked pictures are cut with them, so they never change. |
| `ART_DATA.stickers`, `STICKS`, `paintSticker(canvas, art, w, h, flip)`, `stickerDims(art)` | The 40 stickers. |
| `ART_DATA.scenes`, `drawArt(c, art, art, null, line)` | The 6 scenes (100 × 75) and any `Art` drawing. |
| `artBounds(parts)` | The box round `Art` parts (each with `shapes` and `deco`), as `[x0, y0, x1, y1]` in art units. |
| `hexRgb(hex)`, `lum(rgb)` | `'#RRGGBB'` as `[r, g, b]`, and its relative luminance, from 0 (black) to 1 (white). |
| `INKLINE`, `DIECUT`, `heartD(x, y, r)`, `starD(x, y, R, r)` | For SVG tiles and icons: the 3 px ink outline, as attributes; a sticker's white edge, as attributes for a copy of a shape drawn just under it; path data for a heart about `(x, y)` with its point at `(x, y + r)`; and for a five-pointed star centred on `(x, y)`, its points `R` out and its notches `r`. |
| `DU`, `drawDressInto(canvas, pick, crop, w, h)`, `dressPick()`, `dressDefault()` | The dress-up princess. `DU.box` is her size. `dressPick()` is her outfit, valid from the start: the one on in Dress Up, else the one she saved there, checked. It's a copy, so a game may change it (Bead Patterns takes her crown off under a bead crown). `dressDefault()` is the first outfit. |
| `ART_DATA.games['<id>']` | The game's own art from `tools/gen/game_<id>.py`: a list of `Art` objects, drawn with `drawArt`. |
| `ICON`, `STAR`, `$`, `REDUCED`, `shuffle(list)`, `go(address)` | Icons (`back`, `arrow`, `reset`, `check`, `close`, `plus`, `minus`, `flip`, `trash`, `sparkle`, …), the star, `querySelector`, reduced motion, shuffling, going to an address. |
| `colorPad({ w, h, paper })` | The coloring kit's sheet to color on, for the painting games: `w` x `h` sheet units (100 x 100 for a picture), on white paper or a canvas. Put `pad.el` in the stage and place it with `pad.place(x, y, width)`; its drawing keeps the size it had then, so turning the iPad only scales it. She draws with `pad.tool` (a `PENCILS` id), `pad.color` and `pad.size` (times the tool's width). The help: `pad.areas = pictureAreas(p)` and `pad.keepIn = 'area'` keep each stroke inside the area where it began; `pad.tapFills` makes a quick tap fill the area under it (the paint pot always does); `pad.mirror` draws each stroke again, mirrored left to right; `pad.stencil = { path, out }` lets color land only inside a Path2D in sheet units (or only outside); `pad.colorImage`, a canvas of the sheet, colors with its colors instead. `pad.onLines(c, w, h)` draws what goes over the coloring (a picture's outlines); `pad.onStart` and `pad.onStroke({ tool, area, fill })` say when she starts and finishes. `pad.undo()`, `pad.canUndo`, `pad.clear()`, `pad.load(image)`, `pad.snapshot(max)`, `pad.coverage()` (`{ all, areas }`: how much is colored), `pad.cancel()` (ends a stroke, keeping it), `pad.lost()` (the iPad dropped its pixels while away), `pad.enabled` and `pad.free()`. `pad.begin(x, y)`, `pad.to(x, y)`, `pad.end()` and `pad.fillAt(x, y)` draw in sheet units, to show her how. |
| `PENCILS`, `addPencil(id, tool)`, `PALETTE`, `paletteName(color)`, `pencilCase({ tools, colors, tool, color, pick })` | The pencil case. The tools: `crayon` (grainy wax, the paper showing through, filling in when gone over again), `pencil` (thin, grainy, a little see-through), `marker` (a felt-tip: smooth and see-through, darker where strokes cross), `brush` (watercolor, pooling darker at the edge), `glitter`, `rainbow` (its color changes along the stroke), `fill` (the paint pot: a tap fills an area) and `eraser`. Each is `{ w, grain, alpha, op, speed, split, paint(c, job), after(c, job), name }`: see them in `index.html` to add one of a game's own, such as chalk. `PALETTE` is 16 colors `{ c, name }`, with three skin tones, white, grey and black. `pencilCase` makes picture buttons, 56 px: `.tools`, each tool drawn as itself in the chosen color, and `.colors`, a grid of `var(--pc-cols)` columns; `pick({ tool, color, by })` runs on a tap, and `set(tool, color)` chooses. |
| `pictureAreas(p)`, `pageThumb(canvas, p, drawing)` | A held picture as a coloring page. Its areas are the patches of one paint (its sections joined across the thin cuts): `path[a]` (a Path2D in the cut's units, `L` across, filled `'evenodd'`), `color[a]` (its own paint), `size[a]`, `box[a]`, `mid[a]` (a point well inside, in sheet units), `edge[a]` (the sides of the sheet it touches: 2 or more is a background), `at(x, y)` (the area at a point in sheet units), `cells(G)`, `drawLines(c, S, lw)` (the outlines and details, never the thin cuts or numbers) and `paintAll(c, S)`. `pageThumb` draws a small page from `p.th` without holding the picture: `prepare(p)` cuts it, and `hurryWhenSeen(new Map([[card, p], …]))` cuts the ones on screen first. |
| `artPage(art, { L, mirror, split })`, `gridPage(col, L, colors, deco, id)` | Coloring pages that aren't pictures of the shelves, for `pictureAreas`. `artPage` paints an `Art` drawing (a game's own, from `tools/gen/game_<id>.py`) on an `L` x `L` grid (400), one shape over another as `drawArt` draws them, white paper where none is, and makes each patch of one paint an area. With `mirror` the left half is copied onto the right, so a symmetric drawing's two sides match exactly; with `split` too, the halves never join, and the right half's paints come again after the left's. `gridPage` does the same from any grid of paints (an `Int8Array`, each cell's index into `colors`), such as patches closed by a game's own lines. Each returns a page `{ id, colors, deco, g, gm }`: `pictureAreas(page)` gives its areas, and its `drawLines` the outlines and deco. They use the picture cutter's own functions, on the page: some tens of ms. Mirror Magic and Magic Easel use them. |
| `lineFill(pad, { gap })` | The paint pot on a blank sheet: the patch of one color round the place she taps fills, held in by her own lines as on paper, even across a gap up to `gap` sheet units (2.4); with nothing drawn round it, it colors all the paper but her lines. It takes over `pad.areas` (no `keepIn`, `tapFills`, mirror or per-area coverage with it) and returns `{ off() }`. Magic Easel's blank page uses it. |
| `keepDrawing(game, key, canvas or pad)`, `keptDrawing(game, key)`, `forgetDrawing(game, key)`, `loadDrawing(url)` | Keeping a drawing in the game's store: a webp (a jpeg on iPad Safari) at most 768 px across, as a data URL. One stays under 160,000 characters and all of them under 2.6 million, to leave room in the 5 MB the whole app shares; one that doesn't fit is kept smaller, and when the storage is full or blocked it's kept for this visit only and `keepDrawing` says false. It takes a few tens of ms: save after a pause, and in `hide()` and `away()`. `keptDrawing` gives a checked data URL or null; `loadDrawing(url)` a promise of the image, or null. |

CSS variables to use: `--ink`, `--ink-soft`, `--card`, `--paper`, `--sun`, `--accent`, `--warn`, `--shadow`, `--gloss`, `--font-display` and `--font-body`. The page has light and dark themes, so use the variables rather than fixed colours for anything that isn't art. The classes `.btn`, `.btn.icon`, `.btn.primary`, `.size`, `.sizes` and `.done` are ready to use.

With the coloring kit, a stroke kept inside the area where it begins:

```js
const pad = colorPad();                                // 100 x 100 sheet units
el.stage.append(pad.el);
hold(p).then(() => {
  const A = pictureAreas(p);
  pad.areas = A;
  pad.keepIn = 'area';                                 // the lines are walls
  pad.onLines = (c, S) => A.drawLines(c, S);           // the outlines, over her coloring
  pad.place(20, 20, 600);                              // in the stage, 600 px across
  pad.tool = 'crayon';
  pad.color = PALETTE[0].c;
  pad.begin(30, 40); pad.to(60, 42); pad.to(32, 50); pad.end();   // or she draws it with a finger
});
```

## The tile

Each tile is a 120 × 120 SVG on the tile's pastel colour. The style matches the first six tiles (see `TILE_ART` in `index.html`):
- flat, bright shapes;
- a 3 px dark outline (`stroke="#2A3350" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`, or the `INKLINE` constant);
- one clear subject that a pre-reader recognises, filling about 80% of the tile.

## Art

For drawings beyond simple canvas shapes, write `tools/gen/game_<id>.py` with a list called `art` of `Art` objects. Its rules (shapes, bands, deco, paints) are described in `.claude/skills/paint-pot-picture/SKILL.md`. Art ids must be unique within the game.

Preview it with `python3 tools/preview_art.py game_<id>`, which writes `tools/out/game_<id>-art.png`. In the game, draw it with `drawArt(c, art, art, null, lineWidth)` after scaling the context to the art's box.

## Tests

`tools/tests/<id>.mjs`:

```js
export default {
  'echo-bells': {
    about: 'Bells play a tune, a tapped copy is right, and the tune grows by one',
    quick: true,                       // joins the default run
    async run(b) {
      await b.open('#echo-bells');
      await b.until(`…ready…`, 10000);
      const p = await b.at('#game-echo-bells .bell');   // the middle of an element: { x, y, w, h }
      await b.tap(p.x, p.y);                            // a finger; b.click for a mouse, b.swipe, b.drag
      b.check('the tune grows by one', await b.ev(`…`), 'detail shown when it fails');
    },
  },
};
```

Run `node tools/test.mjs echo-bells`, or `node tools/test.mjs --list` to see every test and the helpers they use (read `browser()` in `tools/test.mjs`). Each test gets a fresh, muted headless Chrome, and fails on any page error.

Test real play:
- win a round;
- a wrong move;
- each level;
- leaving mid-game and coming back;
- saved state surviving a reload;
- rotating mid-game (`b.rotate()` after `b.ipad()`).

Then also run the whole suite, `node tools/test.mjs`, which includes a monkey test that taps randomly all over every game.

## Building and looking

- `python3 tools/build.py --fast` rebuilds `index.html` with your game, skipping the slow picture checks.
- Look at the game as it really is, in both languages, upright and sideways, light and dark, and read the pictures: `node tools/shots.mjs <id> --lang en,pt --size 820x1180,1180x820 --theme light,dark` writes them with a contact sheet to `tools/out/shots/`. A test can take its own with `b.shot(file)`.
- Give the game its picture on the README: if its first screen needs a few moves to look like play, add a stage for it in `tools/readme.mjs`, run `node tools/readme.mjs <id>`, look at `docs/readme/<id>.webp`, and add its cell to its shelf in [README.md](README.md).
- When you leave something rough or unbuilt, add it to [docs/next.md](docs/next.md).
- Every local run must be silent: any Chrome you start gets `--mute-audio`.
