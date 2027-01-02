# Paint Pot Pictures

A games room for children of 2 to 6: one page, `index.html`, served by GitHub Pages and played on an iPad from the home
screen. The main player was almost 5 in December 2026. English, and Portuguese from Portugal.

## Read when you need it

| File | When |
|---|---|
| [GAMES.md](GAMES.md) | Adding or changing a game, or anything it says: the rules, the game kit, the tests, recording new phrases. |
| [.claude/skills/paint-pot-picture/SKILL.md](.claude/skills/paint-pot-picture/SKILL.md) | Drawing pictures, stickers, scenes and the dress-up princess. |
| [docs/decisions.md](docs/decisions.md) | What the owner asked for and decided, by date. Add each new ask. |
| [docs/research.md](docs/research.md) | Why the games suit children of 4 to 6, with sources. Check new game ideas against it. |
| [docs/next.md](docs/next.md) | What's open: ideas, rough edges, kit gaps, what was never tried on an iPad. |
| [README.md](README.md) | What's here, for visitors. |

## How we work

- **Push straight to `main`**, no branches or PRs. GitHub Pages publishes it to https://ricardobcl.github.io/paint-pot-pictures/.
- **Release:** `python3 tools/build.py`, `node tools/test.mjs`, commit, push. Commits carry no credit to Claude.
- **Keep rounds small.** "More pictures" means 6 to 12 new pictures, unless the owner says how many. Cap preview and
  screenshot rounds, and read `index.html` (6.5 MB) in parts.
- **Every local run is silent:** any Chrome you start gets `--mute-audio` and, before its first page, `SILENT` from
  `tools/silent.mjs`: the flag doesn't stop spoken words, which the Mac's own voice says aloud. The tools here do both.
  The app starts muted on `file:` and localhost.
- **No Chrome is left behind:** open one only with `startChrome` from `tools/chrome.mjs`, in throwaway scripts too. It
  closes the browser however the script ends. A headless Chrome left running takes the owner's clicks on Chrome in the
  Dock, and no window shows.
- **Never change a published picture's shapes:** saved progress depends on them, and `tools/locked.json` makes the
  build check it.
- **Look before you ship:** `node tools/shots.mjs <address> --lang en,pt --size 820x1180,1180x820 --theme light,dark`
  writes screenshots and a contact sheet to `tools/out/shots/`. The tests don't see layout.
- **Keep the README's pictures current:** `node tools/readme.mjs` (all, about two minutes) or `node tools/readme.mjs
  <id> banner`. Look at them before committing.
- **Keep `docs/next.md` current:** remove what you build, add what you leave rough.
