# Adding a game

Each game beyond the first six is a file, `games/<id>.js`. `tools/build.py` puts each into `index.html`, inside the app's code, wrapped in a function of its own: a game uses the app's helpers by name, and its names never clash with another game's. A game may also have art (`tools/gen/game_<id>.py`) and tests (`tools/tests/<id>.mjs`). Read [docs/research.md](docs/research.md) first: who the games are for and the rules they follow.

## The rules

- **No reading.** Pictures, demonstrations and sounds carry everything. Words on screen are for grown-ups, few and short; what only a grown-up should do (typing names) goes behind `grownUpGate`. `say()` only backs up what the pictures show: the sound can be off.
- **No timers, no losing, no scores.** A wrong move costs nothing: at most a soft `sfx.oops()` and a nudge toward the right thing. Hint after 10 to 15 s of nothing (`showHand`), and never nag.
- **Short rounds with a clear end:** `donePanel` with `sfx.fanfare()` and `confetti(colors)`, and a way to play again. Each finished round earns a sticker through `donePanel`, so show it once per round:
  - a finished round put back as it was (coming back, a reload, a turn of the iPad) shows it with `false` and earns nothing;
  - when the celebration comes a moment after the win, call `.won()` at the win, so leaving in between can't lose the sticker;
  - a round played again exactly as before (the same show replayed) uses `.show(message, true, false)` and earns nothing.
- **Levels:** two or three, roughly ages 4, 5 and 6+, chosen with picture buttons (`rankedSizes`, which marks them with one, two or three dots) in the game's tools, remembered in `settings` or the game's store. The easiest is the default.
- **Small hands:** targets at least 56 px; drags snap generously and a near miss counts; no pinch or twist; nothing to tap in the bottom corners.
- **Bilingual:** every word is `{ en: '…', pt: '…' }`, the Portuguese from Portugal ("autocolante", "ecrã", "puzzle", "comboio", "pequeno-almoço"; "tu" forms: "Escolhe", "Pinta", "Encontra").
- **Calm:** soft sounds from `sfx` or your own recipes; stars (`sparkle`) only for real achievements; no flashing; respect `REDUCED`.
- **Robust:**
  - pointer events with `setPointerCapture`; a new primary pointer (`e.isPrimary`) clears a drag whose lift was lost; handle `pointercancel`;
  - lay out again in `layout()`; stop every timer, frame and sound in `hide()`;
  - the iPad may close the page at any moment: `away()` runs once each time it's hidden or closed, to save what waits and let go of a finger that was down, and `back()` when it shows again, maybe another day;
  - check anything read from storage: it may be missing or malformed;
  - never throw: the tests fail on any page error or `console.error`.
- **Privacy:** nothing leaves the iPad. No network requests.
- **Original:** use genres and mechanics freely, never a specific existing game, its characters, its levels or its look.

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

The screen is made for you: a bar with the way back, the game's name (`el.title`), its own tools (`el.tools`) and the sound switch; `el.stage`, the play area (`position: relative`, `overflow: hidden`, `touch-action: none`, filling the space); and `el.tray`, a strip under it for the done panel or a tray of things to drag. The tile is listed in `HUB` in `index.html`, at the end of the place it belongs to: games never change place or order. A place shows all its games at once, and has room for about 12 on an iPad. A game added after she started has a drop of fresh paint on its tile, and on its place, until she opens it, and the paint pot offers it first.

Things to know:
- **The id is the file's name and the address,** so it can't be a picture's id: `#tea-party` opens a picture, which is why that game is `tea-count`. The build checks both.
- **Sound names share one list** with the app and every game: prefix yours (`bkYum`, `trailBump`).
- **Place things with the `translate` property**, not `transform: translate()`, whenever they'll wiggle, tip or shrink: `rotate`, `scale` and `.btn`'s press squish work round the box as it is without the transform, so one placed by `transform` flies across the stage.
- **`fitCanvas` keeps the drawing** when the size hasn't changed: clear the canvas before drawing it again.
- **Tests can't see a game's variables:** put what a test needs (the level, the job, a piece in place) in `data-*` attributes on the stage or the pieces.
- **Scheduled sounds:** `play(make)` runs `make(bus, t0)` with the app's mix and clock. Put a gain node of your own in front of the bus to fade them out in `hide()`.
- **`layout()` runs whenever the stage changes size:** the iPad turning, the done panel showing or hiding, the screen showing again. If it drops a drag or starts something over, skip it when the size is unchanged, as Cupcake Grid does.
- **Start a tap debounce at `-Infinity`,** not 0: `performance.now()` starts near 0, so `now - last < 350` with `last = 0` swallows the first tap.
- **Another game's art** is in `ART_DATA.games['<its id>']` (Teddy Clinic draws Feelings Friends' friends); then the two games must ship together.

## What the app gives a game

| Name | What it is |
|---|---|
| `tr({ en, pt }, vars)`, `lang`, `onLang(f)` | Words in her language, `{name}` filled from `vars`. Redraw words in `onLang`. |
| `say({ en, pt }, { then, after })`, `hush()`, `canSay()` | Speaks if the sound is on: with the recorded voice, or with the iPad's own for a phrase that has no recording. A new phrase cuts short the one being said, which is right when she did something. One the game says by itself a while later takes `after: true`, and waits for the other to end. `then` runs when done, or at once (keep a fallback timer: some voices never report the end). `hush()` stops; `canSay()` says whether she'll hear it. |
| `speak(text, 'en' or 'pt', { then })` | The same in the language given, not hers. |
| `LETTER_NAMES` | A capital letter's name for the voice, spelt as it sounds: `LETTER_NAMES.en.B` is `'bee'`, `LETTER_NAMES.pt.B` `'bê'`. |
| `setSound(on)` | The speaker buttons' switch, for a game that needs sound and offers a big button for it. |
| `sfx.*` | `pop(n)`, `pick(n)`, `tap()`, `oops()`, `chime()`, `fanfare()`, `magic()`, `lift()`, `drop()`, `snap(n)`, `flip(up)`, `match()`, `miss()`, `dot(n)`, `grow(up)`, `whoosh()`, `bin()`, `clear()`, `swish()`, `hello(n)` |
| `mallet`, `bell`, `bubble`, `blip`, `hiss`, `penta(i)`, `major(i)` | Parts for your own sounds: `(m, t0, …)`. `penta(i)` walks the C major pentatonic up from C5. |
| `showHand(how)`, `hideHand()` | A hand that shows her what to do, then goes. `{ tap: place, from }` glides in (from `from`, else from below) and taps twice. `{ drag: [a, b, …], carry }` presses on `a`, slides through to the last place and lets go; `carry` (an element, such as a canvas from `fitCanvas`) goes along see-through under its fingertip. A place is an element (its middle) or a point, `[x, y]` or `{ x, y }`, on the screen or on the element `on`. Also `size` (60 px) and `times` (1). Near the bottom it points down from above; under `REDUCED` it stands still at each end. It goes when done, on any touch, an address change, a resize or another hand. |
| `sparkle(x, y, colors, n, reach)`, `SPARKS`, `mid(el)`, `boing(el, transform)`, `confetti(colors)` | Stars at a screen point; an element's middle; a quick grow for something placed by its transform; the end-of-game confetti. |
| `donePanel(el.tray, buttons)` | The well-done row; buttons are `{ label: { en, pt }, icon: 'reset' or 'arrow', primary, onClick }`. `.show(message)` on a hidden panel is a round just finished and earns a sticker (`earnSticker`), popping up above the panel. `.show(message, false)` puts a finished round back and earns nothing, as does showing a panel already showing; `.show(message, true, false)` celebrates without a sticker. `.won()`, at the moment she wins, puts the sticker in her book at once; it pops up when the panel next shows, which then earns no other. `.hide()` for a new round forgets it. |
| `earnSticker(from, where)`, `stickersEarned()` | A sticker for an achievement that isn't a round with a done panel, such as picking a flower: `earnSticker('<id>')`. It's one she hasn't got, at random; it pops up and drops into a little book. `where` is an element to show above, a point `[x, y]`, `false` for no celebration, or left out for the game's middle. Returns the sticker's id, or null once all 40 are hers (then nothing shows). `stickersEarned()` lists `{ id, from, at }`, first earned first. |
| `grownUpGate({ note, within, pass, closed })` | A card with a sum such as 14 + 7 on a keypad, covering the screen or the positioned element `within`; pointers that start on it don't reach the game. `note` (`{ en, pt }`) says what it opens. A wrong answer shakes and asks another; the right one calls `pass({ card, title, body, close })`, title and body emptied for what the gate keeps. The close button, Escape, a tap beside the card and leaving the screen close it, then `closed()` runs. Returns `{ el, close }`. |
| `renderSizes(el, list, chosen, icon, label, pick)`, `gridIcon(cols, rows, color)` | Picture buttons for a level, one per `x` of `list`: `icon(x)`, then `x.shown` (else `x.n`) in words (`shown: ''` for the picture alone). `label(x)` names it for a screen reader; `pick(n)` gets the tapped one's `n`. |
| `rankedSizes(el, list, chosen, icon, label, pick)` | `renderSizes` for a game's levels, easiest first: one, two or three dots in place of words, the same in every game. Free play (`n: 0`, or `free: true`) has none. |
| `gameStore(id)` | `.get(key, fallback)` and `.set(key, value)`, as JSON in the iPad's storage. It may be unavailable or hold junk. |
| `settings`, `saveSettings()` | App settings. Game state goes in the game's own store. |
| `fitCanvas(canvas, w, h)` | Sizes a canvas for the pixel ratio and returns its 2D context, scaled to CSS px. |
| `PICS`, `hold(p)`, `letGo(p)`, `drawPicture(c, p, size, painted)`, `getPainted(p)`, `nameOf(p)`, `isFinished(p)` | The painting pictures. `p.real` marks a famous painting: `{ by, en, pt }`, its painter and when. `hold(p)` resolves once it's cut; draw it, then `letGo(p)` (or in `hide()`). Every hold needs exactly one letGo. A photo made into a picture is in `PHOTOS`, never in `PICS`: no game but painting deals it. |
| `geometry(p)`, `addPts(path, pts, closed)`, `LINE`, `PAPER` | A held picture's drawing as Path2Ds in its grid's units (`p.g.L` across, `p.g.n` sections, `p.g.color[r]` section `r`'s paint): `regions[r]` (fill `'evenodd'`), `thin` (the cuts), `bold` (the outlines between colours), `chains` (each edge once, `{ pts, closed, kind }`: 0 the sheet's border, 1 a cut, 2 an outline) and `edges[r]`. The painting shares it: read it, never change it. `addPts` adds `[x0, y0, x1, y1, …]` to a Path2D. `LINE` is the outlines' ink, `PAPER` the sheet's white. |
| `prepShape(s)`, `contains(s, x, y)`, `colorAt(s, x, y)` | The cutter's own tests on a shape of `p.shapes` or `p.deco`, in 100 × 100 units. Call `prepShape(s)` first: it gives the shape `s.bb` (and a star its points). `contains`: is the point in the shape (a line: within half its width; and inside its `in` clip); `colorAt`: which paint it has there (a band shades across several). Locked pictures depend on them: they never change. |
| `ART_DATA.stickers`, `STICKS`, `paintSticker(canvas, art, w, h, flip)`, `stickerDims(art)` | The 40 stickers. |
| `ART_DATA.scenes`, `drawArt(c, art, art, null, line)`, `artBounds(parts)` | The 6 scenes (100 × 75) and any `Art` drawing; `artBounds` is the box round `Art` parts as `[x0, y0, x1, y1]`. |
| `hexRgb(hex)`, `lum(rgb)` | `'#RRGGBB'` as `[r, g, b]`, and its relative luminance from 0 to 1. |
| `INKLINE`, `DIECUT`, `heartD(x, y, r)`, `starD(x, y, R, r)` | For SVG tiles and icons: the 3 px ink outline, as attributes; a sticker's white edge, for a copy of a shape drawn just under it; path data for a heart about `(x, y)` with its point at `(x, y + r)`, and for a five-pointed star. |
| `DU`, `drawDressInto(canvas, pick, crop, w, h)`, `dressPick()`, `dressDefault()` | The dress-up princess; `DU.box` is her size. `dressPick()` is her outfit (the one on in Dress Up, else the one she saved, checked), a copy a game may change; `dressDefault()` is the first outfit. |
| `ART_DATA.games['<id>']` | The game's own art from `tools/gen/game_<id>.py`: `Art` objects, drawn with `drawArt`. |
| `ICON`, `STAR`, `$`, `REDUCED`, `shuffle(list)`, `go(address)` | Icons (`back`, `arrow`, `reset`, `check`, `close`, `plus`, `minus`, `flip`, `trash`, `sparkle`, `picture`, …), the star, `querySelector`, reduced motion, shuffling, going to an address. |
| `colorPad({ w, h, paper })` | The coloring kit's sheet, `w` x `h` sheet units (100 x 100 for a picture), on white paper or a canvas. Put `pad.el` in the stage and `pad.place(x, y, width)`: the drawing keeps that size, and a turn only scales it. She draws with `pad.tool` (a `PENCILS` id), `pad.color` and `pad.size` (times the tool's width). The help: `pad.areas = pictureAreas(p)` with `pad.keepIn = 'area'` keeps a stroke in the area where it began; `pad.tapFills` makes a quick tap fill (the paint pot always does); `pad.mirror` draws each stroke again, mirrored; `pad.stencil = { path, out }` lets color land only inside a Path2D in sheet units (or outside); `pad.colorImage`, a canvas of the sheet, colors with its colors. `pad.onLines(c, w, h)` draws over the coloring (the outlines); `pad.onStart` and `pad.onStroke({ tool, area, fill })` say when she starts and finishes. Also `undo()`, `canUndo`, `clear()`, `load(image)`, `snapshot(max)`, `coverage()` (`{ all, areas }`), `cancel()` (ends a stroke, keeping it), `lost()` (the iPad dropped its pixels while away), `enabled` and `free()`. `begin(x, y)`, `to(x, y)`, `end()` and `fillAt(x, y)` draw in sheet units, to show her how. |
| `PENCILS`, `addPencil(id, tool)`, `PALETTE`, `paletteName(color)`, `pencilCase({ tools, colors, tool, color, pick })` | The tools: `crayon` (grainy wax, filling in when gone over), `pencil` (thin, grainy, a little see-through), `marker` (a felt-tip, darker where strokes cross), `brush` (watercolor, pooling at the edge), `glitter`, `rainbow`, `fill` (the paint pot) and `eraser`. Each is `{ w, grain, alpha, op, speed, split, paint(c, job), after(c, job), name }`: see them in `index.html` to add one, such as chalk. `PALETTE` is 16 colors `{ c, name }`, with three skin tones, white, grey and black. `pencilCase` makes 56 px picture buttons: `.tools`, each drawn in the chosen color, and `.colors`, a grid of `var(--pc-cols)` columns; `pick({ tool, color, by })` runs on a tap, and `set(tool, color)` chooses. |
| `pictureAreas(p)`, `pageThumb(canvas, p, drawing)` | A held picture as a coloring page. Its areas are the patches of one paint (sections joined across the thin cuts): `path[a]` (a Path2D in the cut's units, `L` across, `'evenodd'`), `color[a]`, `size[a]`, `box[a]`, `mid[a]` (a point well inside, in sheet units), `edge[a]` (the sheet's sides it touches: 2 or more is a background), `at(x, y)`, `cells(G)`, `drawLines(c, S, lw)` (outlines and details, never cuts or numbers) and `paintAll(c, S)`. `pageThumb` draws a small page from `p.th` without holding the picture: `prepare(p)` cuts it, and `hurryWhenSeen(new Map([[card, p], …]))` cuts the ones on screen first. |
| `artPage(art, { L, mirror, split })`, `gridPage(col, L, colors, deco, id)` | Coloring pages that aren't shelf pictures, for `pictureAreas`. `artPage` paints an `Art` drawing on an `L` x `L` grid (400), white paper where none is, each patch of one paint an area; `mirror` copies the left half onto the right, and with `split` the halves never join and the right half's paints come after the left's. `gridPage` does the same from any grid of paints (an `Int8Array` of indexes into `colors`). Each returns `{ id, colors, deco, g, gm }`, in some tens of ms. |
| `lineFill(pad, { gap })` | The paint pot on a blank sheet: the patch round the tap fills, held in by her own lines, even across gaps up to `gap` sheet units (2.4); with nothing round it, all the paper but her lines. It takes over `pad.areas` (no `keepIn`, `tapFills`, mirror or per-area coverage) and returns `{ off() }`. |
| `keepDrawing(game, key, canvas or pad)`, `keptDrawing(game, key)`, `forgetDrawing(game, key)`, `loadDrawing(url)` | A drawing kept as a webp (a jpeg on iPad Safari), at most 768 px across and under 160,000 characters. It goes into the storage at once, then moves to the drawings' own database (IndexedDB), which backups include. With no database, all the drawings together keep to 2.6 million characters of the storage's 5 MB; one that doesn't fit lasts the visit and `keepDrawing` says false. It takes tens of ms: save after a pause, and in `hide()` and `away()`. `keptDrawing` gives what `loadDrawing` needs, or null: not always an image's address, so don't use it as one. `loadDrawing(it)` is a promise of the image, or null. |

CSS variables: `--ink`, `--ink-soft`, `--card`, `--paper`, `--sun`, `--accent`, `--warn`, `--shadow`, `--gloss`, `--font-display`, `--font-body`. The page has light and dark themes, so anything that isn't art uses them. Ready classes: `.btn`, `.btn.icon`, `.btn.primary`, `.size`, `.sizes`, `.done`.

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

## The tile and the art

A tile is a 120 × 120 SVG on the tile's pastel colour, in the first six tiles' style (`TILE_ART` in `index.html`): flat, bright shapes; a 3 px dark outline (`INKLINE`: `stroke="#2A3350" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`); one clear subject a pre-reader recognises, filling about 80% of the tile.

Drawings beyond simple canvas shapes go in `tools/gen/game_<id>.py`, a list called `art` of `Art` objects with ids unique in the game; their rules are in `.claude/skills/paint-pot-picture/SKILL.md`. `python3 tools/preview_art.py game_<id>` draws `tools/out/game_<id>-art.png`. In the game, `drawArt(c, art, art, null, lineWidth)` after scaling the context to the art's box.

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

`node tools/test.mjs echo-bells` runs it; `--list` lists every test and the helpers (`browser()` in `tools/test.mjs`). Each test gets a fresh, muted headless Chrome and fails on any page error. Test real play: winning a round, a wrong move, each level, leaving mid-game and coming back, saved state over a reload, turning mid-game (`b.rotate()` after `b.ipad()`). Then run the whole suite, which includes a monkey that taps all over every game.

## Building and looking

- `python3 tools/build.py --fast` rebuilds `index.html` with your game, skipping the slow picture checks.
- Record its phrases (see below).
- Look at it as it is: `node tools/shots.mjs <id> --lang en,pt --size 820x1180,1180x820 --theme light,dark` writes screenshots and a contact sheet to `tools/out/shots/`. A test can take its own with `b.shot(file)`.
- The README's picture: if its first screen needs a few moves to look like play, add a stage in `tools/readme.mjs`; run `node tools/readme.mjs <id>`, look at `docs/readme/<id>.webp`, and add its cell to its place in [README.md](README.md).
- Add what you leave rough or unbuilt to [docs/next.md](docs/next.md). Every local run is silent: any Chrome you start gets `--mute-audio` and `SILENT` from `tools/silent.mjs`, since spoken words ignore the flag. Open it with `startChrome` from `tools/chrome.mjs`, which closes it however the script ends.

## Recording what it says

Every phrase is recorded in both languages, in `voice/`. The build notes any that isn't: the iPad's own voice says those, which sounds like someone else.

- `node tools/voices/phrases.mjs` finds the phrases in the page: each `{ en: '…', pt: '…' }` pair, whole. A sentence your game puts together (`'Put the kitten {r}!'`) needs a line at the end of that file, with the lists that fill it. A game that joins whole sentences needs nothing.
- `python tools/voices/make.py en`, and then `pt`, record the new ones into a new file, so an iPad only fetches that one. They need the two voices installed; the top of `make.py` says how.
- Read the pronunciations it asks about. A Portuguese word that's read wrong gets a line in `tools/voices/pt-sounds.txt`, and `--again "the phrase"` records it again.
- Opened from this computer, the app uses the recordings only with `?voice` in the address. `node tools/test.mjs voice voice-kept voice-games` checks them.
