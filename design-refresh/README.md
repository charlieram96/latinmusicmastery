# Course design refresh (design canvas sources)

Generator for the "LMM course design refresh" design canvas. It is not part of
the app build and nothing in the app imports it.

## Layout

- `build.mjs` writes every artboard to `out/project/*.dc.html` plus `canvas.json`.
- `src/kit.mjs` holds the tokens for the four themes (classic day/night, kids day/night),
  icons, shared styles and the "design pixel" helper (`fluid`, `fitStyle`).
- `src/frame.mjs` holds the shared class frame: rail, class menu (open and folded), header,
  the raised stage with its activity tabs, the lesson bar and the course navigation.
- `src/kidsart.mjs` holds the kids vector family (Corcheita, the owl, the spider, Timbalito,
  scenery, the twelve world medallions) and the garden scene.
- `src/kidskit.mjs` holds the kids building blocks (paper cards, chunky buttons, speech
  bubbles, the scene wrapper, celebration rays).
- `src/screens-classic.mjs`, `src/screens-kids.mjs`, `src/mobile.mjs` and
  `src/foundations.mjs` compose the artboards (class screens, phone boards, the class-menu
  sheet and the two system sheets).

- `src/courses.mjs`, `src/coursekit.mjs`, `src/player.mjs`, `src/notation.mjs`,
  `src/screens-son.mjs`, `src/screens-son-b.mjs`, `src/screens-cursos.mjs`,
  `src/screens-aula.mjs`, `src/aula.mjs`, `src/mobile-cursos.mjs` and `src/sheets.mjs` hold the
  instrument courses: their real class lists, the players, the kids classroom, their phone
  boards and the coverage sheets.
- `handoff/` is the implementation brief for whoever builds the design in the app:
  `HANDOFF.md` (the specification), `PROMPT.md` (the prompt for a coding agent),
  `reference/` (a picture of every board and state), `tokens.css` (the four themes) and
  `inventory/` (what the app does today).

## Build

```bash
node design-refresh/build.mjs
```

Pass row keys to build a subset (`classic`, `kids`, `son`, `cursos`, `aula`, `menu`, `phone`,
`system`). Every build
empties `out/project` first, so run the full build before publishing.

## Stage scaling

Scenes that must stay whole (every kids board, the classic lesson cover) pass
`fit: { w, h }` to `classScreen`: their size on the 1440 x 900 design. The stage body then
becomes a size container that defines `--u`, one design pixel, and `fluid()` rewrites the
scene's fixed pixel sizes into multiples of `--u`. The scene scales like a canvas on short
or large screens instead of clipping. Documents (lesson pages, results) skip it and scroll.

## Preview

`preview/` is a local stand-in for the canvas runtime. Both scripts start their own server
on a free port and stop it when done.

```bash
NODE_PATH=$(npm root -g) node preview/shoot.mjs <outDir> "Name[?prop=value][@WxH]" ...
```

```bash
NODE_PATH=$(npm root -g) node preview/clip.mjs <out.png> "Name[?prop=value]" x,y,w,h [scale] [WxH]
```

`shoot.mjs` prints each board's root `[scrollWidth, clientWidth, documentHeight]` and any
console or page error, so overflow shows up as a mismatch between the first two numbers.

## Browse the boards locally

```bash
node design-refresh/preview/serve.mjs
```

Then open `http://localhost:4780/`: an index of every board by row, with a link per state and
a day/night link. It needs a full build first.

## Handoff material

Both are generated from the build, so rerun them after changing a board.

```bash
NODE_PATH=$(npm root -g) node design-refresh/preview/reference.mjs
```

```bash
node design-refresh/preview/tokens.mjs
```

`reference.mjs` renders every board and every non-default state to `handoff/reference/`;
`tokens.mjs` writes `handoff/tokens.css`.
