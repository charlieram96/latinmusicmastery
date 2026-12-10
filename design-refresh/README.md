# Course design refresh (design canvas sources)

Generator for the "LMM course design refresh" design canvas. It is not part of
the app build and nothing in the app imports it.

- `build.mjs` writes every artboard to `out/project/*.dc.html` plus `canvas.json`.
- `src/kit.mjs` holds the tokens for the four themes (classic day/night, kids day/night), icons and shared styles.
- `src/frame.mjs` holds the shared class frame: rail, class menu, header, activity tabs, lesson bar, course navigation.
- `src/kidsart.mjs` holds the kids vector family (Corcheita, Búho, Arañita, Timbalito, scenery, the 12 world medallions).
- `src/screens-*.mjs`, `src/mobile.mjs`, `src/foundations.mjs` compose the artboards.
- `preview/` is a local stand-in viewer: `node preview/serve.mjs` then open `http://localhost:4780/<Artboard>.dc.html`.

Build: `node design-refresh/build.mjs`
