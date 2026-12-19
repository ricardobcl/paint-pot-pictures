# Paint Pot Pictures

A games room for children of about 2 to 6, built as one page, `index.html`. GitHub Pages serves it, and it's played on an iPad, added to the home screen. The main player was a girl of almost 5 when the hub began, in December 2026. The app is in English and in Portuguese from Portugal.

## Read first

| File | When |
|---|---|
| [README.md](README.md) | What's here, and how it's built. |
| [GAMES.md](GAMES.md) | Adding or changing a game. It has the rules every game follows, the game kit, and the tests. |
| [.claude/skills/paint-pot-picture/SKILL.md](.claude/skills/paint-pot-picture/SKILL.md) | Drawing pictures, stickers, scenes and the dress-up princess. |
| [docs/research.md](docs/research.md) | Why the games suit children of 4 to 6, with sources. Check new game ideas against its rules. |
| [docs/next.md](docs/next.md) | What's still open: ideas not built, rough edges, gaps in the kit, and what has never been tried on a real iPad. |

## How we work

- **Commit and push straight to `main`.** No branches or pull requests. GitHub Pages publishes `main` to https://ricardobcl.github.io/paint-pot-pictures/.
- **Release:**
  1. `python3 tools/build.py`;
  2. `node tools/test.mjs`;
  3. commit and push.
- **Keep every local run silent.** Any Chrome you start gets `--mute-audio`. The app starts with its sound off when opened from `file:` or localhost.
- **Never change a published picture's shapes.** Saved progress depends on them, and `tools/locked.json` makes the build check it.
- **Look before you ship.** `node tools/shots.mjs` takes screenshots of any address in both languages (`--lang en,pt`), upright and sideways (`--size 820x1180,1180x820`), and in light and dark (`--theme light,dark`). It writes a contact sheet to `tools/out/shots/index.html`. Read the screenshots: the tests don't see layout.
- **Keep the README's pictures current.** They come from the app: `node tools/readme.mjs` remakes them all (about two minutes), or `node tools/readme.mjs <id> banner` just some. Look at them before committing.
- **Keep `docs/next.md` current.** When you build something from it, remove it. When you leave something rough, add it.

## Decisions so far

- **2026-12-01 to 12-03: color by number.** The first idea was one game, with sections as semi-random shapes, tapped one by one and grouped by colour. Then came levels up to 800 sections with zoom, and shelves of princesses, hearts, Christmas, animals and more.
- **2026-12-03: a games hub for ages 2 to 6.** The first six games: painting, puzzles, memory, dot to dot, stickers and dress-up.
- **2026-12-03: eighteen more games.** The owner reviewed 18 researched ideas on a claude.ai page, https://claude.ai/artifact/6yro924JjCMggMtfLnr1Pe, and marked every one "Build it". Asked which language she will learn to read in, they answered "both".
- **2026-12-04: all 18 built, with the app in English and Portuguese.**
  - Portugal's Portuguese ("tu" forms, "autocolante", "ecrã") was assumed, not stated.
  - The home screen was redesigned: a mascot, a rainbow title, and tiles on coloured shelves.
- **2026-12-09: tried on her iPad, and a second round.** The owner tried the hub on the iPad ("seems to work well"), then asked for all of the next steps:
  - a backup of her progress. It was built as a file saved through the share sheet, from a grown-ups' corner behind a sum;
  - a sticker book that rewards finishing. It was built to give a random sticker she hasn't got for each finished round, with no locks or counts; garden flowers earn them too;
  - the rough edges in six games, Twin Paintings' memory mode and Snail Parade's track to 100;
  - shared kit pieces (the demonstrating hand, her outfit, the page-hidden hooks), and the flaky and slow tests.
  - Commits carry no credit to Claude.
- **2026-12-09: more of her two favourites.** The owner said the Bakery and Dot to Dot are the ones she likes, and picked from a list:
  - Dot to Dot: 30 and 50 dots with harder pictures, ABC dots, and painting the picture afterwards. Not counting in steps;
  - the Bakery: cupcakes and cookies, birthday cakes with candles, an icing pen, and more customers and toppings.
- **2026-12-11: six more painting shelves.** The owner asked for more pictures to paint, "be creative for kids". Six shelves of six, a level 1 to a level 6 each: Pets, Forest Friends, Safari, Bakery (after her favourite game), At the Fair and Things That Go.
  - The level 1 and 2 pictures joined Dot to Dot's 10 and 20 by themselves. Thirteen were added to `DOTS_30` and eight to `DOTS_50`, after a look at their dots.
  - The English names follow the app's US spelling (cotton candy, harbor). The pet shop's sign is a paw print, not a word.
- **2026-12-19: six more painting shelves, and a tally.** The owner asked for more color-by-number pictures, "the original", and "an easy way up top to see how many are completed and how many are left".
  - Six shelves of six, a level 1 to a level 6 each: On the Farm, Birds, At the Seaside, Flowers, Fruit and Vegetables, and Rain and Rainbows. Each sits beside the shelf nearest its subject.
  - The claude.ai copy of the app (https://claude.ai/artifact/SWyNqPThyQqTr1vCoUWkcz) is no longer updated: GitHub Pages is the only one. Republishing it meant reading a 6.5 MB page each time.
  - The tally sits under the painting shelf's title: a star with the pictures finished, a bar, and a blank picture with the ones left. It's counted from what the device saved each time the shelf shows.
- **2026-12-14: finding the games, and new kinds of game researched.** The owner asked to research other types of games for kids and to make the games easier to find.
  - Built on the games screen: the paint pot, tapped, offers a game in a thought bubble (games never opened first, never unprompted); pictures by the shelf names; a round arrow for more games below; and a drop of fresh paint on any game added from now on, until she opens it. The reasons are in docs/research.md, "Finding the games".
  - The tiles never move or reorder, and there's no "recently played" row: she finds games by where they are.
  - 17 new game types, and two bigger ways to find games, went on a page for the owner to mark: https://claude.ai/artifact/Lci3EermmbRu8dUGLxgGrg.
- **2026-12-14: all of the page built, and more coloring.** The owner asked for every suggestion on that page, "but in addition focus on painting games that are not the ones with number or letters, just coloring with different pencils, assisted or semi-assisted".
  - All 17 game types were built, with three more for coloring: Coloring Book (free coloring, with help to stay in the lines that fades with age), Magic Crayon (the picture's own colors: by magic, then matching pale tints, then copying) and Stencil Art. That makes 44 games and the sticker book.
  - The painting games share a coloring kit in `index.html`: a sheet to color on, a pencil case of crayons, pencils, felt-tips, a paintbrush, glitter, a rainbow crayon, a paint pot and an eraser, and the help (see GAMES.md).
  - Two new shelves: Feelings and the world, and Play together. Each shelf is now one row that she swipes sideways, and the grown-ups' corner lists every game with the day it was last played; a game tapped there is the paint pot's next idea.
  - Portuguese "cupcake" or "queque" is still to be decided: see docs/next.md.
