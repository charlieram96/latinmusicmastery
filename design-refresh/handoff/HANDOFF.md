# Course design refresh · implementation handoff

This document is the brief for implementing the approved course design in the Latin Music Mastery
app. It is written for a coding agent (or a developer) who has this repository and nothing else.

- **What it is:** a visual refresh and reorganization of the course experience, for the classic
  world and the kids world. It is not a new feature and not a rewrite of how courses work.
- **Status of the design:** the owner approved the look ("approved") and asked that it hold for
  every course as it exists today. The design was then drawn against the real course data.
- **Status of the code:** nothing in the app has been changed for this design. Everything under
  `design-refresh/` is design material; the app does not import it.

Read sections 1 to 4 before writing code. Sections 5 to 9 are reference while you work.
Section 10 is the order of work and section 11 is how to prove each step.

---

## 1. Ground rules

1. **Refresh the form, keep every tool.** Every control, workflow and behaviour the app has today
   must still exist and still work after your change. You move, regroup and restyle; you do not
   remove, and you do not invent features. If a board seems to lack something the app has, the app
   wins: keep the control and place it where its group lives in the design, then list it in your
   report.
2. **`AGENTS.md` at the repository root is binding.** It holds the previous maintainer's platform
   rules. The owner's decision for this project is *keep the intent of each rule, redesign the
   form*. Section 8 lists every place where the design departs from the literal wording of a rule
   or from today's app. Anything not listed there must follow `AGENTS.md` as written. That file
   also tells you to read the Next.js guides in `node_modules/next/dist/docs/` before writing code,
   because this Next.js version differs from older ones.
3. **One shared implementation.** The frame, tabs, bars, menus and players are shared components.
   Change the shared component, then check every place it appears: classic and kids, student view
   and authoring preview, desktop and phone, day and night, Spanish and English. A change that
   only works on the screen you were looking at is not done.
4. **Do not touch what is not visual.** No changes to scoring, grading, synchronization, tempo,
   audio, media files, course data, database schema, row-level security, routes or access rules.
   No migrations. No edits to course content or to the files under `local-artifacts/`.
5. **Do not fix data problems.** The design was drawn with the data as it is, including empty
   classes and typos. Section 9 lists what was found. Report anything new; do not correct it.
6. **Keep the work local.** Do not publish, deploy or open a pull request unless the owner asks.
   Do not commit secrets or `.env*` files.
7. **When the design and the app disagree and section 8 does not cover it, stop and ask** the
   owner instead of choosing. Say which board, which app screen and what differs.

---

## 2. Where the design is and how to open it

The design lives on a private design canvas that only the owner can open. You do not need it:
this folder holds the same thing in three forms.

| Form | Where | Use it for |
|---|---|---|
| Reference pictures | `design-refresh/handoff/reference/*.jpg` | Seeing every board and every state at its design size |
| Live boards | `design-refresh/out/project/*.dc.html` (built, not committed) | Exact sizes, colours, spacing; resizing; hover; the interactive quizzes |
| Sources | `design-refresh/src/*.mjs` | Reading how a part is built once, instead of in 68 files |

### Build and open the live boards

```bash
npm install
```

```bash
node design-refresh/build.mjs
```

```bash
node design-refresh/preview/serve.mjs
```

Then open `http://127.0.0.1:4780/`. The index lists the 68 boards by row. Each board has a link
per state and a link that flips day and night. Fluid boards (marked "fluid page") follow the
browser window; their design size is 1440 x 900 and they must also hold at 1280 x 800 and
1100 x 700. Fixed boards (phones at 390 x 844, and the sheets) keep their own size.

### Reference pictures

`reference/<Board>.jpg` is the default state. `reference/<Board>--<state>.jpg` is each other
state, the state name in lower case without accents (`Son-ejercicio-turno--antes-de-empezar.jpg`).
To render them again after a change to the design sources (needs Playwright):

```bash
NODE_PATH=$(npm root -g) node design-refresh/preview/reference.mjs
```

### How to read a board file

- A `.dc.html` file is design markup for the canvas runtime. **Do not copy it into the app.**
  `{{name}}` holes, `<sc-if>`, `<sc-for>`, `<x-dc>`, `<helmet>` and the `DCLogic` class belong to
  that runtime. Port the layout and the values into the app's React components.
- Inline `style="…"` values are the specification: sizes in px, colours as tokens
  (`var(--surface)`), radii, weights. The tokens are in `handoff/tokens.css`.
- Classes starting with `lmm-` come from `src/frame.mjs` (frame and breakpoints) and `src/kit.mjs`
  (base rules). They are the only stylesheet rules; everything else is inline.
- Interface text on the boards is Spanish, as authored in the app. Notes on the three sheets are
  English and are for you, not for students.

### What on the boards is a stand-in

These are drawings that mark where the real thing goes. Keep the app's real component inside the
new frame; do not rebuild it from the drawing.

- Video pictures (a neutral studio frame), the Soundslice player slot, the 3D PlaySense stage, the
  conga staff, the pieces of the "place the pieces" question.
- Sample values: durations (`2:46`, `0:42`, `6:35`…), `BPM: 120`, `Tonalidad: Do mayor`, streak
  and achievement numbers, comments by "Lucía", "Mateo" and "Equipo LMM", the student initials.
- The percussion staff on the Son boards is drawn from the real score of class 3.2, but the app's
  own score renderer stays the renderer.

### Source map

| File | Holds |
|---|---|
| `src/kit.mjs` | Tokens for the four themes, base rules, icons (lucide), small style helpers |
| `src/frame.mjs` | The frame: rail, class menu (open and folded), header, activity tabs, stage card, lesson bar, course navigation, breakpoints |
| `src/player.mjs` | Video picture, watermark, lesson layers, start card, coaching card, score pane, the one transport bar |
| `src/notation.mjs` | Staff drawings for the Solfeo boards |
| `src/coursekit.mjs` | Frame variants for the database courses: action bar, empty states, written content, discussion |
| `src/courses.mjs`, `src/data.mjs` | The real course outlines the boards were drawn with |
| `src/kidsart.mjs`, `src/kidskit.mjs` | The kids vector family and the kids building blocks |
| `src/aula.mjs` | The kids classroom of the instrument courses |
| `src/screens-*.mjs`, `src/mobile*.mjs` | One function per board |
| `src/foundations.mjs`, `src/sheets.mjs` | The system sheets, the class-menu sheets, the coverage sheet |

### The three sheets to read first

1. `reference/Sistema-clasico.jpg` and `reference/Sistema-infantil.jpg`: colour, type, actions,
   feedback, corners, for each world.
2. `reference/Menu-clases.jpg`: the class menu, every part and every state.
3. `reference/Cobertura.jpg`: every class of the five real courses and the board that draws each
   kind of activity. Use it as your checklist of what must work.

---

## 3. The design system

### 3.1 Themes and tokens

Four themes share one set of token names: classic day, classic night (the app default), kids day,
kids night. `handoff/tokens.css` lists every value.

The app today defines shadcn-style HSL variables in `app/globals.css` (`--background`,
`--primary`, … for `:root` and `.dark`) and the kids palette in `app/learning-mode.css`. The rest
of the app (dashboard, browse, admin, Studio) is **not** part of this change and reads those same
variables. So:

- Define the refresh tokens on the course frame's root element (the lesson shell), for each
  theme, and use them inside the frame. Do not change the global shadcn variables in this step.
- Keep the app's theme switch (`ThemeProvider`, the `.dark` class) and world switch as the source
  of truth. The world lives in `components/learning-mode/store.tsx`
  (`localStorage['lmm-learning-mode']`; `LearningModeAppearance` sets
  `html[data-learning-mode='kids']`) and is toggled by `components/learning-mode-toggle.tsx`.
  The tokens only follow those two switches.

| Token | Role |
|---|---|
| `--bg` | Quiet app canvas behind everything; carries the class menu |
| `--rail` | The 64px app rail |
| `--surface` | The raised stage card and module card |
| `--raised` | Controls and cards that sit on a surface |
| `--sunken`, `--well` | Hover fills; insets for figures, counters, segmented controls |
| `--ink`, `--ink2`, `--ink3` | Text: primary, secondary, tertiary. All three pass 4.5:1 on every surface they are used on |
| `--line`, `--line2` | Borders: normal, faint |
| `--primary`, `--primary-hi`, `--primary-deep` | Brand orange: fill, top of the gradient, pressed edge |
| `--primary-text`, `--tint`, `--tint2` | Orange as text; orange washes for "you are here" and selected |
| `--on-primary` | Text on an orange fill (dark, never white) |
| `--success`, `--danger`, `--info`, `--gold` (+ `-tint`) | Correct, incorrect, loop and information, the Do4 reference and exams |
| `--ok-a/b/deep`, `--bad-a/b/deep` | The "Continuar" button after a correct or an incorrect answer |
| `--paper`, `--note`, `--staff`, `--guide` | Notation: map these to the app's `--notation-*` tokens, which stay the source of truth (white notation at night) |
| `--r1` to `--r4` | Radii: 8 chips, 12 buttons, 16 blocks, 22 stage (kids: 14, 18, 24, 30) |
| `--shadow-sm`, `--shadow`, `--shadow-lg` | Classic: soft drop shadows. Kids: a solid "chunky" edge under the element |
| `--head`, `--body` | Classic: Montserrat, Inter. Kids: Fredoka, Nunito |

### 3.2 Type

Classic: Montserrat 800 for titles (52 on a cover, 38 page title, 23 class title and card
titles), Inter for everything else (17/1.62 reading text, 14/600 controls and the class menu,
11/700 uppercase eyebrows with letter-spacing). Kids: Fredoka 600 titles, Nunito 700 text, one
step larger and rounder. Class-menu titles stay 14px and wrap to more lines; never shrink them.

### 3.3 The three principles (from the system sheet)

1. **One stage.** The activity lives on one raised card. The menu and the navigation sit on the
   quiet canvas around it.
2. **One orange action.** On each screen a single button carries the brand fill: the one that
   moves the student forward. Everything else is secondary (surface with a border) or a ghost.
   The primary button has a pressed-key edge (`--primary-deep` under it).
3. **Always located.** The class menu, the tabs and the bottom row say the same thing: where you
   are and what comes next.

### 3.4 Rules that apply everywhere

- **Scroll areas take no layout space.** A classic scrollbar gutter re-wraps titles and shifts
  the layout between computers. Inside the frame, scrollers hide the native bar
  (`scrollbar-width: none` plus `::-webkit-scrollbar{display:none}`) and stay scrollable by wheel,
  touch and keyboard. The app has no `ScrollArea` component today; adding one that draws a thin
  thumb over the content is welcome, as long as it reserves no width.
- **Contrast** 4.5:1 for all text, including small grey labels. **Touch targets** at least 44px on
  phones. **Focus** is always visible (3px orange outline).
- **Reduced motion:** every animation and transition stops under `prefers-reduced-motion`, and
  the kids "Animaciones" control pauses the scene.
- **Icons** are lucide (`lucide-react`, already a dependency), 1.75 to 2 stroke. No emoji in the
  interface; the app's kids tab emoji are replaced by the same lucide kind icons.
- **Labels sit next to their control**; no label on one side of a wide panel and its input on the
  other.
- **Language:** every string goes through the app's translation system for both locales
  (`locales/es.json`, `locales/en.json`, same key order). Database content keeps its language
  variants. Never show English notes in Spanish mode.

---

## 4. The frame every class shares

Boards: every 1440 x 900 board. Sources: `src/frame.mjs`. Today's code:
`components/class-viewer/lesson-viewer/lesson-mode/` (`lesson-mode-shell.tsx`,
`lesson-top-bar.tsx`, `lesson-action-bar.tsx`, `lesson-sequence.tsx`, `lesson-mode.css`),
`components/class-viewer/lesson-viewer/lesson-sidebar.tsx`,
`components/solfeo/course-sequence-navigation.tsx`, `components/dashboard/dashboard-sidebar.tsx`,
`components/dashboard/dashboard-layout-client.tsx`, and the shared strip rules in
`app/globals.css`. `handoff/inventory/class-viewer.md` sections 1 and 2 describe today's frame
line by line.

### 4.1 Layout

```
┌──────┬──────────────┬────────────────────────────────────────────┐
│ rail │ class menu   │ header: route · class number + title · tools│
│ 64px │ 332px        ├────────────────────────────────────────────┤
│      │ (76px when   │ ┌ stage card ─────────────────────────────┐ │
│      │  folded)     │ │ activity tabs                            │ │
│      │              │ │ activity (the only part that scrolls)    │ │
│      │              │ │ the activity's own bar                   │ │
│      │              │ └──────────────────────────────────────────┘ │
│      │              │ course navigation: previous · current · next │
└──────┴──────────────┴────────────────────────────────────────────┘
```

- Grid: `64px 332px minmax(0,1fr)`, full viewport height, nothing outside the stage body scrolls.
  The main column is three rows: header, stage (takes the rest), course navigation.
- The stage card: `--surface`, 1px `--line`, radius 22 (kids 30, 2px border), `--shadow-lg`. It
  is a CSS container (`container: stage / inline-size`) so its contents adapt to the stage width,
  not to the window.
- Canvas: `--bg` with a faint orange glow at the top right in the classic world.

### 4.2 Rail (64px)

The app's global navigation, unchanged in content: logo, the dashboard destinations, and at the
bottom language, day/night, settings and the account. Icon buttons, the current section tinted.
It stays visible inside a class from 641px up. The language selector must stay reachable in every
view (see phone, section 7).

### 4.3 Class menu

`reference/Menu-clases.jpg` shows every part and state; `reference/Menu-cursos.jpg` shows the
menu of each real course.

1. **Course head:** course tile, course name, `Ruta de aprendizaje · N módulos` (kids:
   `Mi aventura musical · N módulos`), and the control that folds the menu.
2. **Open module:** one raised card: progress ring with the module number, `MÓDULO N DE M`, module
   name, a progress bar with `X de Y clases` (kids: `aventuras`).
3. **Class path:** every class of the open module on a vertical line, top to bottom. Five states:
   - *Completada:* green check, green line to the next class.
   - *Estás aquí:* orange play dot, softly pulsing, tinted row. Only this row shows the
     activities inside the class: one segment per activity (green done, orange current) and the
     current activity label (`Ejercicio · 2 de 3`).
   - *Pendiente:* hollow dot.
   - *Con suscripción:* lock; visible, opens the plan step.
   - *Examen final:* gold medal; always last.
4. **More modules:** quiet rows (number, name, `Módulo N · X clases`). Opening one swaps the card.
   A module with no classes shows `Muy pronto`.
5. **Teacher:** `Impartido por` + name, pinned at the bottom.

Folded (76px): course tile, the unfold control, one numbered dot per class with the same five
states, teacher initials. For a course with several modules the folded menu groups dots under
`M1`, `M2`… and shows a clock for modules that are not ready.

Kids: the same parts in the same order, as an adventure trail: world medallion for the module,
numbered coloured medals for classes, a star on finished ones, the mascot beside the current one.

### 4.4 Header

Left: route (`Curso / Módulo N · nombre`, links), then the class number chip (`3.2`) and the class
title (one line with ellipsis; two lines at a smaller size when it is long).
Right, in this order: **Do4** reference pitch (gold chip), **Clásico | Infantil** world switch,
streak, about and comments (with its count), full screen, close lesson. On Solfeo, authors also
get their `Editor` entry here.

### 4.5 Activity tabs (top row of the stage)

- One tab per class item, in the stored order, using the app's own labels and numbering
  (`lib/courses/lesson-parts.ts`): a number only when the class has more than one item of a type.
- Equal-width columns across the full row, a chevron between tabs. Active tab: brand-coloured
  text and a 3px underline. No filled rectangle. Done tabs: a small check in place of the kind
  icon. Kind icons: book (lesson), music (exercise), list-checks (quiz), drum (jam).
- Exercise tabs carry the item title on a second line (12px, one line, ellipsis). Bomba's eight
  lessons do too, because numbers alone do not tell them apart.
- Seven and eight tabs must fit a 1280px laptop: when the stage is narrower than 940px the kind
  icons give way so no label or number is cut (`reference/Cobertura.jpg`, bottom section). When
  they still do not fit (phone), the strip scrolls sideways with the active tab in view and the
  labels stay whole.

### 4.6 The activity's bar (bottom row of the stage)

Each kind of activity has one bar, inside the stage, never a second strip under it:

- **Document lessons (Solfeo):** tools on the left with their names (`Metrónomo`, `Narración`…;
  on = tinted), the page indicator in the middle (`Página 3 / 7`, opens the page menu), and
  `Anterior` + the orange `Página siguiente` on the right.
- **Video:** the one transport bar (section 5.3), with `Siguiente` / `Tu turno` beside the
  metronome.
- **Quiz:** the answer action (`Comprobar respuesta`, then `Continuar` in the colour of the
  result).
- The bar can be hidden and shown again without restarting the activity (the app's collapse
  control; the small panel icon at the right of the course navigation).

### 4.7 Course navigation (under the stage)

One compact row that never scrolls: previous destination on the left (chevron + title), the
active activity label in the centre with one dot per activity, next destination on the right as a
tinted pill. No visible "Anterior", "Siguiente" or "Estás aquí" words; keep descriptive
`aria-label`s. Order and class-boundary behaviour stay exactly as `AGENTS.md` describes.

### 4.8 Widths

| Window | Frame |
|---|---|
| 1101px and wider | Rail + class menu (open or folded) + main |
| 641 to 1100px | Rail + main. The class menu becomes a sheet opened by the list button at the left of the header. (Today the app shows no class list between 768 and 1023px; the design closes that gap.) |
| 640px and narrower | Phone frame, section 7 |

The app's own breakpoints are 768 and 1024. Keep the app's unless a board breaks; what matters is
that the three arrangements exist and that nothing is cut at 1440, 1280 and 1100 wide.

Scenes that must stay whole (every kids scene, the classic lesson cover, the PlaySense stage)
scale as one picture when the stage is short or large instead of clipping. Documents (lesson
pages, results, notes) scroll inside the stage. The README of this folder explains how the boards
do it ("Stage scaling").

---

## 5. Surface by surface

For each row: the boards, what it is in the app, and where today's code is. Paths under
`LV/` mean `components/class-viewer/lesson-viewer/`. The inventories in `handoff/inventory/`
describe each surface in detail, with every string and line reference.

### 5.1 Solfeo Aplicado, classic (code-defined course, route `/dashboard/course/solfeo-aplicado`)

| Boards | App surface | Today's code |
|---|---|---|
| `Main`, `Dia-portada` | Module welcome and lesson cover | `components/solfeo/classic-module-welcome.tsx`; the cover is the `renderCover` of `components/solfeo/first-document-lesson.tsx` (`FirstSolfeoDocumentLesson`) |
| `Leccion-pagina`, `Dia-pagina` | Paged interactive lesson | `components/solfeo/first-document-lesson.tsx` (the frame, tabs, pages, `renderPage`), reached through `components/solfeo/lesson-experience.tsx` and `course-book-experience.tsx`; `components/solfeo/lesson-header.tsx`, `lesson-page-menu.tsx` and the per-topic components in `components/solfeo/` |
| `Leccion-manual`, `Dia-manual` | Manual page with staff and listening | `components/solfeo/manual-book-page.tsx`, `components/solfeo/notation-surface.module.css`, `listen-example-card.tsx` |
| `Ejercicio-rutina`, `Dia-rutina` | Exercise routine (tracing, reading, listening) | `components/solfeo/authored-practice.tsx`, `score-reading-practice.tsx`, `integrated-reading-routine.tsx`, `manual-book-page.tsx` (`ManualPractice`), `trace-layout.module.css` |
| `Quiz-pregunta`, `Dia-quiz` | Quiz question (four states) | `LV/quiz-runner.tsx`, `LV/quiz/focus-stage.tsx`, `LV/quiz/quiz.module.css` |
| `Quiz-resultados`, `Dia-resultados` | Quiz results and review | `LV/quiz/results-screen.tsx` |

Solfeo rules that stay as they are: exercises are routines and graded questions live in the Quiz;
digital sound only with "Voz humana" visible and disabled; the metronome and four-beat count-in on
listening; the page indicator opening the page menu; the notation tokens and sizes; the Do4 star.
Details: `handoff/inventory/kids-and-solfeo.md` section 3.

### 5.2 Solfeo Infantil (same route, kids world)

| Boards | App surface | Today's code |
|---|---|---|
| `Infantil-bienvenida` (+ night) | Course / module welcome | `components/solfeo-kids/module-welcome.tsx` |
| `Infantil-portada` (+ night) | Lesson opening | `components/solfeo-kids/course-adventure.tsx` (`AdventureCover`), `mascot-entrance.tsx` |
| `Infantil-notas` (+ night) | Kids lesson scene | `components/solfeo-kids/course-adventure.tsx` (`AdventurePage`); module 1 scenes in `first-garden.tsx` (`GardenFrame`) |
| `Infantil-rutina` (+ night) | Kids routine | `components/solfeo-kids/spider-trace-layer.tsx` and the routine components |
| `Infantil-quiz` (+ night) | Kids quiz with reactions | `LV/quiz/kids-quiz.tsx`, `components/solfeo-kids/answer-reaction.tsx`, `quiz-rewards.tsx` |
| `Infantil-evaluacion` (+ night) | Final evaluation result | `components/solfeo/course-book-exam.tsx` (`CourseBookExam`, `ModuleTwoExam`), which uses `KidsQuiz` in kids mode. There is no separate kids exam screen. |

`components/solfeo-kids/kids-course-experience.tsx` decides which of these a kids class shows. It
passes the kids renderers into the same `FirstSolfeoDocumentLesson` the classic course uses, so
the frame is shared: restyle it once there.

The boards show module 1 (the garden). The other eleven themes
(`components/solfeo-kids/adventure-theme.tsx`) keep their own scenery and take the same frame,
paper cards, buttons and bars. Details: `handoff/inventory/kids-and-solfeo.md` sections 1 and 6.

### 5.3 Instrument courses, classic (database courses, route `/dashboard/course/[courseId]/class/[classId]`)

Drawn with Son Cubano Timbal class 3.2 (seven activities) and 3.1, 3.3; the same components serve
Timba Cubana, Bomba Timbal, Timba Conga and any future course.

| Boards | App surface | Today's code |
|---|---|---|
| `Son-leccion`, `Dia-son-leccion`, `Conga-leccion` | Lesson: video with synchronized score | `components/playsense-studio/player/playsense-studio-player.tsx`, `split-workspace.tsx`, `split-workspace.css` |
| `Son-leccion-video` (4 states) | Lesson: video with presentation layers | `LV/lesson-video-player.tsx`, `components/playsense-studio/shared/lesson-presentation.tsx` |
| `Son-notas` | Description, notes and discussion below the stage | `components/class-viewer/lesson-written-content.tsx`, the comments block in `lesson-mode-shell.tsx` |
| `Timba-leccion` | Lesson in a Soundslice player | `components/class-viewer/class-item-renderer.tsx` (embed branch) |
| `Bomba-leccion`, `Conga-lectura` (4 states) | Lesson with text and no video: read or listen | `lesson-written-content.tsx`, `components/lesson-narration/lesson-narration.tsx` |
| `Son-leccion-vacia` | Lesson with no video and no text | `class-item-renderer.tsx` (placeholder branch) |
| `Son-ejercicio-inicio` | Start card of a filmed exercise | `components/playsense-studio/shared/lesson-start-card.tsx`, `exercise-video-guidance.tsx` |
| `Son-ejercicio-ver` | Graded exercise, step 1: the teacher demonstrates | `LV/exercise-view.tsx` |
| `Son-ejercicio-revision` (2 states) | Step 2: ready check (devices, microphone level, latency) | `LV/ready-check.tsx`, `LV/mic-setup-wizard.tsx`, `LV/microphone-level-meter.tsx` |
| `Son-ejercicio-turno`, `Dia-son-turno` (2 states) | Step 3: your turn on the PlaySense stage | `LV/score-exercise-game.tsx`, `components/play-sense/stage-highway/StageHighway.tsx`, `LV/lesson-transport.tsx` |
| `Son-ejercicio-resultados` (2 states) | Step 4: results of the take | `LV/part-done.tsx` |
| `Video-ejercicio`, `Dia-video` (6 states) | Exercise video with effects: title, countdown, tips, technique, last round, completion | `components/playsense-studio/studio/video-effects-preview.tsx`, `LV/coaching-card.tsx`, `cascara-video-coaching.css` |
| `Timba-ejercicio` | Exercise with nothing authored | `class-item-renderer.tsx` |
| `Son-quiz-audio` (4 states) | Quiz: listen and choose | `LV/quiz-runner.tsx`, `LV/quiz/focus-stage.tsx` |
| `Son-quiz-piezas` | Quiz: place the pieces | `LV/quiz/` (piece placement question) |
| `Son-quiz-resultados` | Quiz results | `LV/quiz/results-screen.tsx` |
| `Timba-cuestionario` | Quiz with no questions | `LV/quiz-runner.tsx` |
| `Son-jam` (2 states) | Jam session, without and with a track | `class-item-renderer.tsx` (jam branch), `LV/score-exercise-game.tsx` |
| `Son-clase-completada` | End-of-class celebration | `LV/lesson-mode/lesson-done.tsx` |
| `Son-clase-vacia` | Class with no activities | `app/dashboard/course/[courseId]/class/[classId]/class-viewer-empty.tsx` |
| `Son-clase-bloqueada` | Locked class for a visitor | `app/dashboard/course/[courseId]/class/[classId]/class-viewer-locked.tsx` |
| `Menu-cursos` | Class menu of each real course | `LV/lesson-sidebar.tsx` |

**The transport bar** (`components/playsense-studio/player/transport/transport-bar.tsx`,
`chronometer-control.tsx`) is one component for every video. In the design it is two rows inside
the stage: the scrubber with the time (and the scored sections marked on it), then: play/pause,
restart, bar and beat counters; in the centre the metronome with tempo and speed (opens the
chronometer popover) and the orange `Siguiente` / `Tu turno`; on the right A, B, loop, saved
clips, captions, volume, full screen. Every control the bar has today stays, with drag and
keyboard seeking. The popovers (chronometer, clips, captions and audio language, layout, mixer)
keep their content and take the system's surfaces, radii and type; they were not drawn one by one.

**The graded exercise** is one path of four steps shown as a stepper at the top of the stage:
`Demostración · Revisión · Tu turno · Resultados`, with the pass rule at the right
(`Se aprueba con 75 % y el ejercicio completo`). The steps exist in the app; the design makes the
sequence visible. The rule itself is the app's: `part-done.tsx` passes a take at 75 % accuracy or
more with no unplayed notes, and says so only on the results. The sentence in the stepper is new
text (section 8); read the number from the same place the grading reads it. Scoring, thresholds
and what counts as passed are not yours to change.

**Score heading** stays as `AGENTS.md` defines it: centred title, instrument and rhythm left,
composer or credit right (default LMM), BPM above the staff at the left.

### 5.4 Instrument courses, kids world

| Boards | App surface | Today's code |
|---|---|---|
| `Infantil-son-leccion` (+ night) | Lesson in the classroom: video and score on the blackboard | `components/learning-mode/theater/timbal-theater.tsx`, `TheaterVideoSlot` |
| `Infantil-son-inicio` | Video exercise: start card, Timbalito speaking | same + `lesson-start-card.tsx` |
| `Infantil-son-quiz` (4 states) | Quiz in the classroom | `LV/quiz/kids-quiz.tsx` |
| `Infantil-son-espera` | Class without content: the waiting board, a wall tip open | `timbal-theater.tsx` (waiting stage, hot spots) |
| `Infantil-conga-leccion` | Kids lesson in a course without a classroom | kids frame around the standard player |

Classroom anatomy, top to bottom: ceiling strip; scene header (module line, scene title, one
line of text) at the left wall; the blackboard in the middle holding the content; wall objects
with hot spots (clock, poster, lamp, instruments, window, drum kit with Timbalito); day/night and
"Animaciones" at the right; a row of pupils at their desks with a caption; then the kids
transport bar. The content always sits inside the blackboard. Details:
`handoff/inventory/kids-and-solfeo.md` section 2.

---

## 6. The kids world

- **One vector family.** The owner chose one custom vector system for ages 6 to 9. All the
  drawings are original SVG, in `src/kidsart.mjs` (Corcheita the eighth note, the owl, the little
  spider, Timbalito, butterfly, sprout, sunflower, bird, sun, moon, clouds, flowers, bushes, the
  chest, stars, the twelve world medallions) and `src/aula.mjs` (the classroom, its objects and
  pupils). Each is a function that returns an SVG string. Port them as React SVG components,
  keeping the shapes and proportions; colours follow the kids tokens so night works.
- **Timbalito** is drawn as the app's two-timbales character.
- **Paper, chunk, bubble.** Kids cards are "paper" with a 2px border and a solid edge beneath
  (`--chunk`); buttons are chunky with the same pressed edge; the mascot speaks in bubbles
  (`src/kidskit.mjs`).
- **Reactions stay as the rules define them:** a short celebration on every graded correct answer
  (the mascot jumps, the sun radiates, fireworks), gentle sadness with white tears and a kind hint
  on a wrong one, never a celebration for merely exploring. Shared between student and author,
  paused by the animation control and by reduced motion. `Infantil-quiz--acierto.jpg` and
  `Infantil-quiz--otra-vez.jpg` show both.
- **Same structure as classic.** The kids frame has the same regions in the same places: only the
  look changes. A structural change you make must land in both worlds.
- **Never** use animals as arrow targets; line/space demonstrations use fruit or round objects
  (`AGENTS.md`).

---

## 7. Phone

Boards: the seven `Movil-*` boards, 390 x 844. The app has one responsive tree; this is the same
tree at 640px and narrower. `handoff/inventory/class-viewer.md` section 7 describes today's phone
behaviour and its gaps.

- **Top row:** the class-menu button (`Abrir el menú de clases`), the class number and title, the
  Do4 chip, and a `Más opciones` button. That menu holds what the phone could not reach inside a
  class before: world (Clásico | Infantil), language, day/night, full screen and the editor link
  for authors, plus the class's own extras where it has them (about, comments).
- **Tabs:** the same strip, scrolling sideways, labels whole, active tab in view.
- **Bottom:** the activity's bar, then the course navigation. A destination whose name is cut
  keeps its number (`‹ Cuestion… 2`).
- **Class menu:** a full-height sheet (`Movil-menu`), same parts as the desktop menu.
- **Lesson with score** (`Movil-son-leccion`): the video is pinned at the top; under it a switch
  `Partitura | Notas | Discusión` and a `Vista` button; the score scrolls under the video, two
  bars per line; the transport takes three rows of 44px targets. `Vista` opens a sheet with
  layout, staff arrangement, size and download.
- **Your turn** (`Movil-son-turno`): compact step path, the stage, the teacher's video as a small
  picture-in-picture, the score strip, and a take bar that keeps metronome and tempo, tracks,
  microphone sync, watch the demonstration and recalibrate. The app hides those on phones today;
  the design keeps them.
- **Quiz** (`Movil-son-quiz`): one top row (question map, progress, count, streak, sound), the
  question, the clip player, the answers, then `Comprobar respuesta`. The explanation of the
  correct answer shows on the phone too.
- **Kids classroom** (`Movil-aula`): the blackboard takes the full width and shows the video or
  the score (a chalk switch), one row of pupils with Timbalito, the kids transport.

Not drawn for the phone, apply the same patterns: results, ready check, place the pieces, jam
session, the kids quiz.

---

## 8. Where the design departs from today's app or from a literal rule

The owner approved the overall look and was told about these. They were not confirmed one by
one. **Implement as drawn** unless a line says **ASK**: for those, build the rest and ask the
owner before building that part.

### Layout and placement

1. Do4 reference pitch is a chip in the header instead of a floating star. It is still the global
   `ReferencePitch` component, C4 from `lib/solfeo/notes.ts`, and must stay visible in every
   course, world, theme and in full screen.
2. Language, day/night and settings sit at the bottom of the rail on desktop and in
   `Más opciones` on the phone.
3. The class menu shows the activities only for the current class, as segments.
4. Between 641 and 1100px the class menu is a sheet (the app shows none at that width today).
5. Notes and discussion: side by side below the stage on desktop; behind a switch under the video
   on the phone (the app stacks them below the frame).
6. The graded exercise shows its four steps as a visible stepper.
7. In the watch step, the information column sits under the picture and gives way first when the
   window is short. Stage tool labels fold to icons when the stage is narrow.
8. Ready check: the microphone meter is one scale whose red end is −1 dBFS.
9. Phone: zoom and layout moved into the `Vista` sheet; "side by side" is not offered on the
   phone, as in the app.
10. Phone: the take bar and the quiz feedback keep controls and text the app hides on phones.
11. Phone kids classroom: video or score on the blackboard, not both; wall instruments, poster,
    window and drum kit are not shown.
12. Kids tabs use lucide kind icons instead of emoji.
13. The selected answer tile is orange (the app uses blue).
14. Tertiary text, gold text and the green action are slightly darker than the app's to pass
    4.5:1.

### ASK before building

15. **Kids quiz inside the classroom** (`Infantil-son-quiz`): the app draws the kids quiz outside
    the room. Proposed, not confirmed.
16. **Classroom on every class of an instrument course:** the app enables it for 14 hard-coded
    class ids. The boards assume it for all Son classes. Keep the 14 until the owner decides.
17. **Start card on every exercise:** the app shows it for 5 hard-coded exercises; `AGENTS.md`
    says every exercise gets one. Keep today's behaviour and ask.
18. **Effects player:** limited to one hard-coded item today. Restyle it; do not widen it.

### New empty states and their proposed text

The app shows nothing or a bare icon in these cases today. The Spanish text is the design's
proposal; the English is a suggested translation. Add both through the translation files.

| Where | Español | English |
|---|---|---|
| Lesson with no video and no text (`Son-leccion-vacia`) | `Esta lección aún no está lista` · `Todavía no tiene video ni texto. Puedes pasar a la siguiente clase.` | `This lesson is not ready yet` · `It has no video or text yet. You can go on to the next class.` |
| Exercise with nothing authored (`Timba-ejercicio`) | `Este ejercicio aún no está listo` · `Todavía no tiene video ni partitura. Puedes seguir con la clase.` | `This exercise is not ready yet` · `It has no video or score yet. You can continue with the class.` |
| Text lesson, video missing (`Bomba-leccion`) | `El video de esta lección aún no está disponible.` · `Mientras tanto, puedes leerla o escucharla.` | `The video for this lesson is not available yet.` · `Meanwhile, you can read it or listen to it.` |
| Soundslice lesson label (`Timba-leccion`) | `Lección · Soundslice` | `Lesson · Soundslice` |
| Jam without a track (`Son-jam`) | `La pista de esta sesión aún no está disponible` | `The track for this session is not available yet` |
| Jam with a track | `Pista de la sesión` · `Toca junto con la banda` | `Session track` · `Play along with the band` |
| Class being prepared (`Son-clase-vacia`) | `Esta clase se está preparando` | `This class is being prepared` |
| Locked class chip (`Son-clase-bloqueada`) | `Clase 3.1 · Con suscripción` | `Class 3.1 · With a subscription` |
| Pass rule in the exercise stepper | `Se aprueba con 75 % y el ejercicio completo` | `Pass with 75 % and the whole exercise played` |
| Phone menu button | `Más opciones` | `More options` |
| `Vista` sheet groups | `Diseño` · `Pentagrama` · `Tamaño` | `Layout` · `Staff` · `Size` |

Existing app strings stay as they are (for example the locked-class text and the empty-class
sentence); the table only covers text the app does not have.

---

## 9. What was found in the data and the code. Report, do not fix.

- 76 of the 81 courses are cards with no modules; they never reach the class screen.
- Solfeo has 156 classes in the data; `AGENTS.md` says 149. The file behind
  `Examen final · Módulo 12` is broken. Modules 4 and 5 have swapped ids.
- Son Cubano: lesson 1.1 has no media and no text; the jam session has no track; several modules
  are titled only `Módulo n`.
- Timba Cubana: both exercises have no media and the quiz has no questions, so class 1.1 can
  never be completed. Bomba: eight lessons without video. Timba Conga: the scores are author
  drafts.
- Placeholder titles are live: `Nuevo Video`, `New Quiz`, `New Exercise`, `Nuevo Ejercicio`,
  `Nuevo Cuestionario`. Typos in titles: `Acentosy Dinámicas`, `esarrollo de Redobles…`,
  `Clave - 1151 BPM`. `Basic Timbales Course` has no Spanish title. Some quiz questions lack
  opening marks and accents.
- Durations are not stored for most videos. One score says tempo 100 with composer
  `Composer / arranger` while its tracks are 151 BPM.
- English-only strings remain in the transport, the score pane, the PlaySense stage and the
  achievement titles (inline in components, not in the translation files).
- Phone gaps in today's app (the design closes them, section 7): language, world and theme cannot
  be reached inside a class; no class list between 768 and 1023px; the exercise bar hides
  metronome, mixer and recalibrate; the quiz explanation is hidden while answering.
- Security, outside this work: the `teachers` table has a policy that lets any signed-in user
  change every row.

`handoff/inventory/course-data.md` has the course outlines the boards were drawn from.
`handoff/inventory/class-viewer.md` section 8 and `kids-and-solfeo.md` section 7 list more gaps.

---

## 10. Order of work

Work in this order. Finish and verify a step before starting the next; each step leaves the app
working.

1. **Tokens and base.** Add the four themes on the frame root, the fonts, the base rules
   (focus, scroll areas, reduced motion). Nothing should look different outside the frame.
2. **The frame, classic.** Rail spacing, class menu (open, folded, all five class states, more
   modules, teacher), header, stage card, activity tabs, course navigation, the collapse control.
   Check it with Solfeo and with all four instrument courses, including the eight-tab classes,
   the empty class and the locked class.
3. **The frame, kids.** The same components in the kids tokens; the trail menu; the kids art
   family as components.
4. **Solfeo classic surfaces:** cover, paged lesson and its bar, manual page, routine, quiz
   question and feedback, results.
5. **Solfeo kids surfaces:** welcome, lesson opening, scenes, routine, quiz with reactions,
   evaluation.
6. **Players:** the transport bar, the video picture with watermark and layers, the score pane
   and its heading, the start and coaching cards, the effects exercise.
7. **Graded exercise:** stepper, watch, ready check, your turn, results. Then the jam session.
8. **Quiz kinds of the instrument courses:** listening, place the pieces, results, no questions.
9. **States:** lesson without media, text lesson with narration, Soundslice lesson, empty
   exercise, class finished, class empty, class locked.
10. **Kids classroom** for the instrument courses.
11. **Phone:** frame, class menu sheet, then each surface.
12. **Authoring previews:** every student-facing change above must look and behave the same in
    the authoring preview of the same content. Do this with each step, and sweep at the end.

---

## 11. How to verify

For every step:

1. **Compare with the board.** Open the app screen and the matching board (or its reference
   picture) side by side at 1440 x 900, then 1280 x 800 and 1100 x 700; phone surfaces at
   390 x 844. Layout, grouping, spacing, type and colour must match; real content replaces the
   stand-ins listed in section 2.
2. **Both themes, both worlds, both languages.** Day and night; classic and kids; Spanish and
   English. Night notation is white.
3. **Student and author.** The same flow in the local student view and in the authoring preview.
4. **Nothing lost.** For the surface you changed, list every control it had before (the
   inventories list them) and confirm each one is still there and still works: seeking by drag
   and keyboard, loop, speed, captions and audio language, metronome and count-in, layout
   choices, downloads, microphone setup, retry, navigation at class boundaries, hiding and showing
   the bottom bar without restarting playback.
5. **Nothing cut.** No clipped text or control, no horizontal page scroll, long titles wrap or
   end with an ellipsis as on the boards. Check the longest real titles (`Menu-cursos`).
6. **Accessibility.** Keyboard reaches everything in a sensible order, focus is visible, icon
   buttons have labels, text contrast holds, reduced motion stops animation.
7. **Project checks.** `npm run lint`, `npm test` and `npm run build` pass. Do not delete, skip
   or loosen an existing test to get there; score-editing tests that simulate `pointerdown` must
   stay.

### What to report after each step

- What you changed, by component.
- Each place where you could not match a board and why.
- Each control you had to place yourself because no board showed it.
- Each **ASK** item you reached, and anything in the app that contradicts this document.
- Which of the checks above you ran and their result, including any you could not run.
