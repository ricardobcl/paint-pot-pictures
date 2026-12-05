# Paint Pot Pictures

A free games room for children of about 2 to 6, made for an iPad, in English and Portuguese:
- 24 games, and no reading needed;
- no timers and no losing;
- no ads, nothing to buy, and nothing leaves the device.

**Play it at https://ricardobcl.github.io/paint-pot-pictures/.** On an iPad, tap Share → Add to Home Screen, and it opens full screen like an app.

The buttons in the top corner of the games screen:
- **EN | PT** switches the language;
- the speaker turns the sound and the spoken words on and off;
- the round arrow fetches the newest version.

*Em português:* uma sala de jogos gratuita para crianças dos 2 aos 6 anos, feita para o iPad. São 24 jogos, e nenhum precisa de saber ler: não há tempo a contar nem se perde. Não há anúncios nem compras, e nada sai do aparelho. Toca em **PT** no ecrã dos jogos para jogar em português.

## The games

Most games have easy, medium and harder settings, for about ages 4, 5 and 6+, chosen with picture buttons. Stickers and Dress Up are free play. The Portuguese name of each game is in brackets.

| | Game | What she does | What it practises |
|---|---|---|---|
| **Paint and make** | Paint *(Pintar)* | Color by number. Pick a paint pot, then tap every section with its number. | Numbers, fine motor control, finishing things |
| | Stickers *(Autocolantes)* | Put stickers on six scenes, then move, flip and resize them. | Pretend play, storytelling |
| | Dress Up *(Vestir)* | Dress a princess: dresses, hairstyles, crowns, extras and their colours. | Choosing and combining |
| | Mix-a-Color *(Misturar Cores)* | Pour drops of paint into a bowl and stir, to make the colour a picture needs. | Cause and effect, predicting |
| | Paint Pot Band *(Banda dos Potes)* | Fill a loop with coloured beats for a band of singing characters, then copy songs and rhythms. | Rhythm, sequencing |
| | Bakery *(Pastelaria)* | Bake and decorate cakes, then make the cake each animal customer is dreaming of, and take the coins. | Planning, following a picture recipe |
| | Story Stage *(Teatro de Histórias)* | Make a story in pictures with stickers and the princess, record her voice, then play the show. | Storytelling, sequencing |
| **Puzzles and looking** | Puzzles | Jigsaws of 4, 6, 9 or 16 pieces; every finished painting becomes one. | Spatial reasoning |
| | Memory *(Memória)* | Turn over cards two at a time to find the pairs. | Working memory |
| | Dot to Dot *(Liga os Pontos)* | Join 10 or 20 numbered dots to find a hidden picture. | Counting in order |
| | Twin Paintings *(Pinturas Gémeas)* | Spot the differences between two copies of a painting, her own first. | Careful looking |
| | Sticker Seek *(Caça aos Autocolantes)* | Find the things on the card in a busy sticker scene: exact ones, then kinds and counts, then colours and sizes. | Categories, describing words |
| | Shadow Shapes *(Sombras)* | Fill a shadow with shapes, turning them to fit, until it comes alive as a cat, a rocket or a fish. | Shapes, spatial reasoning |
| | Hedge Maze *(Labirinto)* | Draw the princess's path through a maze to her party, fetching a key and running errands on the way. | Planning ahead |
| **Thinking games** | Echo Bells *(Eco dos Sinos)* | Bells sing a tune and she sings it back; the tune grows. | Working memory |
| | Tidy-Up Baskets *(Hora de Arrumar)* | Sort toys into baskets, until the rule changes. | Flexible thinking |
| | Bead Patterns *(Padrões de Contas)* | Finish bead patterns to make jewellery for the princess. | Patterns, early math |
| | Arrow Trail *(Caminho das Setas)* | Lay arrow cards to steer the princess's carriage, press go, and watch. | Sequencing, early coding |
| | Paint Drop *(Gotas de Tinta)* | Place ramps, springs and bumpers so a paint drop lands in its pot and paints a picture. | Cause and effect, physics |
| **Numbers and letters** | Tea Party Count *(Festa do Chá)* | Set the table for the guests, count the cakes, fill trays of five and ten, and share. | Counting, comparing, sharing |
| | Snail Parade *(Desfile de Caracóis)* | A board game for one or two along a number track to 10, 20 or 50; everyone reaches the party. | Number sense, taking turns |
| | Paint My Name *(Pinta o Nome)* | Trace the letters of her name, and her family's names, with a paint brush. | Letters, writing her name |
| | Sound Hunt *(Caça aos Sons)* | Clap syllables, find rhymes and first sounds, and later spell little words. | Listening to the sounds in words |
| **Every day** | Windowsill Garden *(Jardim à Janela)* | Plant, water and look after flowers that grow a little each real day, and press the ones she picks. | Caring, patience, days of the week |

Painting, puzzles, memory and dot to dot share one library of 161 pictures:
- three shelves of princesses and unicorns, from an easy crown and frog prince to a stained-glass window and a fairy-tale castle;
- three shelves of Christmas;
- shelves of hearts, bears, bunnies, cute animals, sea creatures, garden bugs, dinosaurs, sweets, toys, houses, space, children and families;
- six levels, from a 34-section heart to an 800-section mandala, with pinch to zoom for the tiny parts.

## For grown-ups

[docs/research.md](docs/research.md) explains why the games suit children of about 4 to 6. It covers:
- what children of that age can do;
- what the best apps for them get right and wrong;
- the rules the hub follows as a result;
- for each game, what it practises and how its levels grow.

In short:
- Everything is shown, not written. Spoken words only back up the pictures.
- A wrong move costs nothing.
- Rounds are short and end with a celebration.
- Nothing nags her to come back: there are no streaks, and nothing in the garden ever dies.

Progress, stickers, outfits and names stay in the browser's storage on that iPad. The page makes no requests except for its fonts, and clearing Safari's website data clears everything.

## Making it

Everything ships as one file, `index.html`, built by `tools/build.py` from these parts:

| Path | What it is |
|---|---|
| `index.html` | The app: the games screen, the first six games, the sound engine, the game kit and both languages. The build fills in its data. |
| `games/<id>.js` | Each of the other games, written against the kit in [GAMES.md](GAMES.md). |
| `tools/gen/` | Python that draws the pictures, the stickers, the scenes, the dress-up princess and the games' own art. `pt.json` holds the Portuguese names. |
| `tools/build.py` | Builds and checks everything; `--fast` skips cutting the pictures, `--lock` locks newly published pictures. |
| `tools/test.mjs`, `tools/tests/` | Browser tests in a muted headless Chrome: every game played by mouse and by finger, rotation, storage that's broken or full, routes, and a seeded monkey. `--list` lists them. |
| `tools/check.mjs`, `tools/preview.py`, `tools/preview_art.py` | Contact sheets for new pictures and art. |
| `tools/shots.mjs` | Screenshots of any screen, in either language, upright or sideways, light or dark, with a contact sheet. |
| `docs/research.md` | The research behind the games. |
| `docs/next.md` | What's still open: ideas not built, rough edges, gaps in the game kit. |
| `CLAUDE.md` | Where to start, how releases work, and the decisions so far, for Claude Code. |

- **To add pictures,** follow `.claude/skills/paint-pot-picture/SKILL.md`. Its main rule: a published picture's shapes never change, because saved progress depends on them.
- **To add a game,** follow [GAMES.md](GAMES.md).
- **Release:** `python3 tools/build.py`, then `node tools/test.mjs`, then commit and push to `main`. GitHub Pages publishes it.
