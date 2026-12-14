# Inventory: kids world, Solfeo structure, edge states (student view)

> Reference for implementing the course design refresh (see ../HANDOFF.md). It describes the app as it was
> when the design was drawn (commit f63cd8e; the app code has not changed on this branch since). Read-only notes:
> where they disagree with the code in front of you, the code wins.


Repository: `the repository root` (read-only investigation; HEAD `f63cd8e`).
All paths below are relative to the repository root unless they start with `/`.
Strings are quoted verbatim in backticks. `ES` = Spanish, `EN` = English.

Status: COMPLETE — all six numbered questions are answered (sections 1–6); section 7 lists what could not be determined, the mismatches that affect the drawings, and a module-1 cross-check list.
Method: source code, checked-in data files and migrations were read; nothing was executed (no dev server, no tests, no build) and the live database was not queried.


---

## 1. KIDS WORLD SWITCH

**Summary:** the kids world is ONE global, client-side preference ("learning mode"), not a route, not a per-course setting, and not stored on the server. It is flipped from a dropdown that lives beside the language/theme toggles. Every course reacts to it, but how much changes depends on the course (see "What reacts" below).

### 1.1 Storage and plumbing
- Type: `LearningMode = 'classic' | 'kids'` — `components/learning-mode/store.tsx:4`.
- Stored in **`localStorage['lmm-learning-mode']`**; any value other than `'kids'` (or no value / storage error) means classic — `components/learning-mode/store.tsx:5`, `:8-11`. In-memory fallback when storage is unavailable — `:7`, `:24-25`.
- Default = classic. The server snapshot is always `'classic'` (`store.tsx:20`), so the first server-rendered paint is classic and the client swaps to kids after hydration.
- Changes broadcast with a custom window event `lmm-learning-mode-change` and the native `storage` event, so other tabs follow — `store.tsx:6`, `:12-19`, `:26`.
- `LearningModeAppearance` writes `<html data-learning-mode="kids|classic">` — `store.tsx:28-35`; mounted once in the root layout — `app/layout.tsx:52`. All kids CSS hangs off `html[data-learning-mode='kids']` — `app/learning-mode.css:1-2` (file comment: `An opt-in, local-only appearance. Classic does not match any rule here.`).
- NOT in the profile/DB, NOT in the URL, NOT in `/dashboard/settings` (the only strings `Mundo infantil`/`Mundo clásico` in app code are in `components/learning-mode-toggle.tsx:20-22`).
- Routes: there is no kids route. `/dashboard/course/solfeo-infantil-aplicado` only redirects to `/dashboard/course/solfeo-aplicado` keeping `?class`/`?module` — `app/dashboard/course/solfeo-infantil-aplicado/page.tsx:1-2`. Kids vs classic Solfeo is the same URL; the mode picks the presentation (`components/solfeo-kids/kids-course-experience.tsx:72-82`).

### 1.2 The visible control — `LearningModeToggle` (`components/learning-mode-toggle.tsx:16-43`)
- A dropdown-menu trigger button, 40px high (`h-10`), `rounded-lg`. Two variants: `rail` (default; icon + text label, full width) and `icon` (40×40 icon-only) — `:16`, `:27`.
- Icon: lucide `Rainbow` in classic; in kids mode every `LearningIcon` becomes a `KidCharacter` tile (name `learning` → lucide `Presentation` pictogram on a pastel rounded square with a smiley face) — `:28`, `components/learning-mode/art.tsx:11`, `:48-51`.
- Trigger label (rail variant): ES `Modo de aprendizaje` / EN `Learning mode` — `:20`, `:29`.
- Trigger `aria-label` and `title`: `Modo de aprendizaje: Mundo clásico` | `Modo de aprendizaje: Mundo infantil` / `Learning mode: Classic world` | `Learning mode: Kids world` — `:23`, `:26`.
- Menu (opens to the right, `side="right" align="end"`, `min-w-52`, `z-[100]`) — `:32`:
  - Menu label: `Modo de aprendizaje` / `Learning mode` — `:33`
  - Radio item 1 (value `classic`, lucide `BookOpen` 16px): `Mundo clásico` / `Classic world` — `:21`, `:38`
  - Radio item 2 (value `kids`, lucide `Rainbow` 16px in `text-primary`): `Mundo infantil` / `Kids world` — `:22`, `:39`
  - Items are `min-h-11 gap-2`. Selecting one calls `setLearningMode(value)` — `:34-37`.

### 1.3 Where the control appears (student surfaces)
| Surface | File:line | Order of neighbours |
|---|---|---|
| Dashboard left rail footer (desktop, 64px rail → 264px on hover; `hidden md:flex`) | `components/dashboard/dashboard-sidebar.tsx:116-119` (rail size `:73-74`) | `LanguageToggle` → **`LearningModeToggle`** → `ThemeToggle` → Settings row (`Configuración`/`Settings`) → account row |
| Mobile navigation sheet (300px, left) | `components/dashboard/mobile-nav.tsx:76-80` | `LanguageToggle` → **`LearningModeToggle`** → `ThemeToggle`, then Settings link + account |
| Solfeo lesson/module header (every Solfeo screen, classic and kids), icon variant, top right | `components/solfeo/lesson-header.tsx:19-21` | **`LearningModeToggle variant="icon"`** → `ThemeToggle` → `LanguageToggle` → optional settings → optional `Editor` dropdown |
| L2 lesson rail "settings" block (`LessonRail`) | `components/class-viewer/lesson-viewer/lesson-mode/lesson-rail.tsx:90-95` | label `dashboard.classViewer.lessonMode.rail.settings`, then **`LearningModeToggle`** → `ThemeToggle` → `LanguageToggle`. NOTE: `LessonRail` only renders when the shell gets no `sections` (`lesson-mode-shell.tsx:140-146`); the student class page always passes `sections` (`app/dashboard/course/[courseId]/class/[classId]/page.tsx:175`), so students see `LessonSidebar` (which has no toggles) and this block is effectively unused in the student route. |
| Admin header / admin sidebar (not student) | `components/admin/admin-header.tsx:15`, `components/admin/admin-sidebar-client.tsx:201` | icon variant next to `LanguageToggle` |

- Inside the DB class viewer (`/dashboard/course/{course}/class/{class}`) the dashboard shell still renders the left rail (so the toggle stays reachable on desktop) but NOT the dashboard header — `components/dashboard/dashboard-layout-client.tsx:62-70`, lesson-mode test `lib/dashboard/lesson-mode.ts:2-12`. The mobile sheet trigger (`Menu` button, aria `Abrir menú`/`Open menu`) lives in that header (`components/dashboard/dashboard-header.tsx:36`, `components/dashboard/mobile-sidebar-trigger.tsx:8-22`), and the phone tab bar is hidden on `/dashboard/course/…` (`components/dashboard/mobile-nav.tsx:21`, `:107`). Consequence: on phones there is no learning-mode control inside the DB class viewer; in Solfeo the `LessonHeader` icon toggle is always present.
- Solfeo header also states the current world as text in the crumb line: ES `Solfeo Aplicado · Mundo infantil` / `Solfeo Aplicado · Mundo clásico`; EN `Applied Solfege · Kids world` / `Applied Solfege · Classic world` — `components/solfeo-kids/kids-course-experience.tsx:75`, rendered at `components/solfeo/lesson-header.tsx:16`.

### 1.4 What reacts to the mode (which courses "support" it)
- **Everything (all courses, whole dashboard):** palette/typography/rounded "toy" chrome from `app/learning-mode.css:2-87` (light: mint background `151 45% 96%`, cream cards, orange primary `29 96% 51%`, `--radius: 1.2rem`, font `'Trebuchet MS'`; dark variant `:18-31`); nav icons become `KidCharacter` tiles (`components/learning-mode/art.tsx:22-51`); the LMM logo becomes a music-note character with the letters `LMM` under it (`art.tsx:52-55`, css `learning-mode.css:57-59`).
- **Every DB class viewer (any instrument course):** `data-kids-world` on the lesson shell (`lesson-mode-shell.tsx:138`) → cream top bar, pastel stage gradient, compact bottom bar (`lesson-mode.css:348-412`); emoji before each activity tab (`🎬` VIDEO, `🥁` EXERCISE, `🧩` QUIZ, `🎵` other — `lesson-top-bar.tsx:85`); sidebar strings `Mi aventura musical`/`My music adventure` (instead of the `learningPathway` label), per-module "world" name + topic, `Pequeñas aventuras`/`Little adventures` (instead of the lessons label), lesson number boxes replaced by `LessonArt` characters (`lesson-sidebar.tsx:198`, `:300`, `:310`, `:342`, `:417`); **every quiz and every question-based exercise renders `KidsQuiz` instead of FocusStage/ExamSheet/ResultsScreen** (`quiz-runner.tsx:64-65`).
- **Courses whose title matches `/timbal/i`:** Timbalito replaces Corcheita as quiz coach and appears as a guide (`lesson-mode-shell.tsx:62`, `:154`; `quiz/kids-quiz.tsx:38`, `:133`).
- **Only 14 hard-coded timbal class IDs:** the classroom scene `TimbalTheater` (`components/learning-mode/theater/timbal-scenes.ts:1-18`; guard `timbal-theater.tsx:38-39`: `if (mode !== 'kids' || !scene) return <>{children}</>`). All other classes/courses get no classroom. Details in section 2.
- **Only 5 hard-coded module IDs:** illustrated module cover on the module overview page (`components/learning-mode/module-cover-art.tsx:7-8`; used in `app/dashboard/course/[courseId]/module/[moduleId]/module-overview-body.tsx:191-199`). In classic mode the same component still renders with a dark palette (`module-cover-art.tsx:31`); the two cartoon children and the lamps appear only in kids mode (`:62`, `classroom-lamps.tsx:11`).
- **Solfeo (`/dashboard/course/solfeo-aplicado`):** the whole course switches between the classic manual and the kids adventure for all 12 modules (`kids-course-experience.tsx:72-82`); title/cover swap: `Solfeo Infantil Aplicado`/`Applied Solfege for Kids` with `/local-course-assets/solfeo-infantil-cover.svg` vs `Solfeo Aplicado`/`Applied Solfege` with `/local-course-assets/solfeo-aplicado-cover.png` — `lib/solfeo/hybrid.ts:6-9`; also applied to the Browse-courses card (`app/dashboard/courses/courses-view.tsx:37-38`) and course detail page (`components/solfeo/local-course-details.tsx:10-18`).

---

## 2. KIDS CLASSROOM FOR INSTRUMENT COURSES (`TimbalTheater` / `TheaterVideoSlot`)

**Summary:** the classroom is one React component drawn entirely with inline SVG + CSS (NO image files, NO emoji people). It is a room: ceiling lights, a header strip, a left wall and right wall with decorations, a green blackboard in the middle that holds the real lesson content, two rows of pupils at desks, and a caption line. It only renders in kids mode AND only for 14 hard-coded timbal class IDs.

Files: `components/learning-mode/theater/timbal-theater.tsx` (160 lines), `components/learning-mode/theater/timbal-theater.module.css` (125 lines), `components/learning-mode/theater/timbal-scenes.ts` (20 lines), `components/learning-mode/timbalito.tsx` + `timbalito.module.css`, `components/learning-mode/classroom-lamps.tsx` + `.module.css`.

### 2.1 When it appears (scope)
- Guard: `if (mode !== 'kids' || !scene) return <>{children}</>` — `timbal-theater.tsx:38-39`. `scene` = lookup of the class id in `timbalScenes` (`timbal-scenes.ts:18`). File comment: `Stable class IDs keep this first rollout scoped to Timbal module 1.` (`timbal-scenes.ts:1`).
- So: **classic mode → never; kids mode in any other course or any other timbal class → never** (content renders bare). AGENTS.md states the aula should apply to every timbal exercise; the code restricts it to the 14 ids below.
- Three ways content gets wrapped:
  1. Class has content → the shell only provides `TheaterClassContext` with the class id (`lesson-mode-shell.tsx:155`), and each video player wraps ITSELF: `TheaterVideoSlot` (`timbal-theater.tsx:12-16`) around the VIDEO item (`class-item-renderer.tsx:209-274`), around the Sobao effects player (`:369-380`), around a video-only exercise (`:382-389`, `:391-396`) and around a video-only Exercise "Watch" view (`lesson-viewer/exercise-view.tsx:210-213`).
  2. Video + synchronized notation (split workspace) → `TheaterVideoSlot workspace` passes through (`timbal-theater.tsx:14`) and `PlaysenseStudioPlayer` wraps its own workspace: `<TimbalTheater><div data-lesson-video data-kids-watch-workspace>…</div></TimbalTheater>` (`components/playsense-studio/player/playsense-studio-player.tsx:216-220`, `:905`, `:925`). The saved-clips panel stays OUTSIDE the room (`:905`).
  3. Class is "empty" (zero items, or a single VIDEO item with no `video_url`/Soundslice/rich content — `app/dashboard/course/[courseId]/class/[classId]/page.tsx:173`) → the shell wraps the whole body in `<TimbalTheater empty>` and the blackboard shows the "waiting" board (2.5) (`lesson-mode-shell.tsx:155`: `empty={theaterEmpty && progress !== null}`).
- NOT wrapped (render with no room even in those 14 classes): **QUIZ items** (`class-item-renderer.tsx:277-320`), the graded **Play/PlaySense take** (`ScoreExerciseGame`, `exercise-view.tsx:233-242`), JAM_SESSION cards (`class-item-renderer.tsx:407-467`), the written notes below (`:469`), and the locked state when the class's items are readable (`page.tsx:186-199`).
- Exception for the locked state (see 4.1-A): when a locked class arrives with ZERO readable items — the expected case for a non-subscriber under `supabase/migrations/024_per_course_access_rls.sql:53-63` — `theaterEmpty` is true and the shell wraps the lock card in the room with `empty={false}`, so the lock card is drawn INSIDE the blackboard (`page.tsx:173`; `lesson-mode-shell.tsx:155`). Read from code, not executed.
- Also used in the admin class canvas (not student): `components/admin/course-studio/class-canvas.tsx:95-97`.

### 2.2 The 14 scenes (class id → header copy)
Tuple = `[classId, title ES, title EN, subtitle ES, subtitle EN, emoji, colour]` (`timbal-scenes.ts:2-17`). The emoji is only shown on the "waiting" board; the colour is exposed as CSS variable `--scene` (`timbal-theater.tsx:72`) but no rule in the CSS module uses it. Module number shown in the kicker: index 0 → 1, indexes 1–10 → 2, indexes 11–13 → 3 (`timbal-scenes.ts:20`).

| # | Mod | Class id | Title ES / EN | Subtitle ES / EN | Emoji | `--scene` |
|---|---|---|---|---|---|---|
| 1 | 1 | `8faf1637-106d-4cca-81e4-093cc58e3dff` | `La gran bienvenida` / `The grand welcome` | `Un teatro lleno de nuevos amigos.` / `A theater full of new friends.` | 🎟️ | `#bf628c` |
| 2 | 2 | `ca3ff4dd-dd1c-49d4-931c-6db1a815c924` | `La isla del timbal` / `Timbales island` | `Nuestra aventura musical comienza aquí.` / `Our musical adventure begins here.` | 🌴 | `#32a999` |
| 3 | 2 | `b39b4df0-96ee-4568-af9a-0dee9f9cc155` | `El taller musical` / `The music workshop` | `Cada pieza tiene su lugar.` / `Every part has its place.` | 🛠️ | `#c98b36` |
| 4 | 2 | `9b3e4515-7cad-4662-88e8-3c624d3968d6` | `El jardín de los sonidos` / `The sound garden` | `Escucha cómo cambia el sonido.` / `Listen to how the sound changes.` | 🌷 | `#649e51` |
| 5 | 2 | `df6b8182-614d-4569-b30c-e0ea2fcd0d62` | `Colores que suenan` / `Colors that sing` | `Descubre y combina los sonidos.` / `Discover and combine sounds.` | 🎨 | `#c96b5f` |
| 6 | 2 | `f2075413-744e-4081-8ded-5ea279a134ab` | `El bosque del rebote` / `The bouncing forest` | `Manos relajadas, baquetas que rebotan.` / `Relaxed hands, bouncing sticks.` | 🌳 | `#429b82` |
| 7 | 2 | `f4c34585-2a24-4697-b033-62e89029e487` | `El tren de los golpes` / `The rhythm train` | `Un golpe, dos golpes: escucha el patrón.` / `One stroke, two strokes: hear the pattern.` | 🚂 | `#bc6655` |
| 8 | 2 | `ee542f32-fda8-4f56-975a-bd6fe0fd1134` | `El laboratorio de patrones` / `The pattern lab` | `Descubre caminos para tus dos manos.` / `Discover pathways for both hands.` | 🧩 | `#8b75be` |
| 9 | 2 | `99328ffc-f12d-4c3e-a883-ff64b11aedff` | `El valle de los ecos` / `The valley of echoes` | `Suave y fuerte: dale expresión al ritmo.` / `Soft and loud: give rhythm expression.` | 🏔️ | `#5c98b9` |
| 10 | 2 | `ecb034c1-a2b6-44bf-b214-602a82e251a4` | `Los puentes de las manos` / `The bridges of two hands` | `Dos manos que trabajan en equipo.` / `Two hands working as a team.` | 🌉 | `#b07a51` |
| 11 | 2 | `8472c3e1-2eba-48ae-8428-ac0f777c07e1` | `El viaje de las estrellas` / `The star journey` | `Paso a paso, con claridad y control.` / `Step by step, with clarity and control.` | 🚀 | `#7275bc` |
| 12 | 3 | `aacdccc9-2214-4c2c-b8b4-b08f37939259` | `Un viaje al corazón del son` / `A journey to the heart of son` | `Escucha al maestro y descubre de dónde viene nuestro ritmo.` / `Listen to the teacher and discover where our rhythm comes from.` | 🌴 | `#398f86` |
| 13 | 3 | `d6c3b163-7107-4ed8-8072-7ceee93d32e5` | `El patio del ritmo` / `The rhythm courtyard` | `Observa las manos del maestro y escucha el pulso del son.` / `Watch the teacher’s hands and listen to the pulse of son.` | 🥁 | `#b87648` |
| 14 | 3 | `2f9d9d9d-78fc-4a8f-9f9a-8f7f7c0ee3fe` | `La fiesta de la cáscara` / `The cáscara celebration` | `Descubre cómo un ritmo puede tomar nuevos caminos.` / `Discover how a rhythm can take new paths.` | 🎶 | `#8770ad` |

- The room itself is IDENTICAL for all 14 (same walls/decor); only the header title + subtitle (and the waiting-board emoji) change. `data-son="true"` is set for module 3 scenes (`timbal-theater.tsx:72`) but no CSS selector reads it (checked: no `data-son` rule anywhere).
- Related ids: class 1 is `TIMBAL_WELCOME_CLASS`, moved into a synthetic first module `local-timbal-welcome` titled `Introducción al curso y descripción general` / `Course Introduction and Overview`; module `616b3242-…` is `Curso básico técnico` / `Basic Technical Course` (`lib/courses/local-module-presentation.ts:2-18`); classes 12/13/14 are `TIMBAL_INTRO_CLASS`, `TIMBAL_RITMO_CLASS`, `TIMBAL_VARIACIONES_CLASS` (`lib/courses/local-timbal-intro.ts:9-15`).

### 2.3 Room anatomy, top to bottom (`timbal-theater.tsx:68-159`)
Root: `<section data-timbal-classroom class="theater" data-day data-motion>`; aria-label `Aula musical infantil` / `Children’s music classroom` (`:68-72`). Full width of the lesson stage, `border:2px solid #718b85`, `border-radius:22px`, `overflow:hidden` (`module.css:1`).

Colours (`module.css:1-2`, `:22`):
- Night (default; platform dark theme): ink `#f2e7c9`, wall `#304a58`, floor `#53616a`, trim `#c09963`; background = wall for the top 73% then floor, with a darker vignette on the left/right 20%.
- Day (`data-day=true` when the platform theme is `light`): ink `#294a50`, wall `#c9e9df` (first declared `#d1e8dc`, overridden at `:22`), floor `#e5c38d` (first `#d5bd98`), trim `#b58752`.

1. **Wall lamps** `ClassroomLamps` (`timbal-theater.tsx:73`): a pair of wall sconces (SVG `viewBox 0 0 70 100`: brown base `#956e4e`, arm `#d0a46a`, bracket `#cb9959`, shade `#e5b871`), one at each side edge, `top:40%`, width `clamp(28px,3.5vw,58px)` (mobile ≤700px: 23px at `top:49%`). Lit only at night: bulb `#fff4b2` + radial glow + rays `#ffdf7f`; unlit bulb `#ddd5bb` (`classroom-lamps.tsx:12-24`, `classroom-lamps.module.css:1-11`).
2. **Ceiling** (`:74`): a trapezoid strip (`clip-path: polygon(0 0,100% 0,94% 100%,6% 100%)`), `#acbca7`, 24px high (18px ≥701px, 15px ≤700px), with three glowing light panels `#fff4c6` (each 14% wide × 10px) (`module.css:3-4`, `:26`, `:18`).
3. **Header strip** (`:75-82`), ≥701px it is 80.5px high and its text block is absolutely placed in the top-left corner so it never covers the enlarged board (`module.css:62-66`):
   - Kicker (8–9px, letter-spacing 1.5–2px, weight 800): `MÓDULO {n} · MI AULA MUSICAL` / `MODULE {n} · MY MUSIC CLASSROOM`
   - `<h2>` = scene title (14–19px desktop, 18px mobile, weight 850)
   - `<p>` = scene subtitle (11px, 80% opacity; hidden ≤700px)
   - Right: button group, aria `Ambiente del aula` / `Classroom setting`, three small pills (11px text, border `#8aab9b`, radius 9px; pressed = `#ffc777` bg, border `#ec870c`, text `#53350c`; scaled .8 on desktop):
     - `☀ Día` / `☀ Day` — sets the PLATFORM theme to light
     - `☾ Noche` / `☾ Night` — sets the platform theme to dark
     - `Ⅱ Animaciones` / `Ⅱ Animations` (glyph becomes `▷` while paused) — pauses every animation in the room (`data-motion=false`, `module.css:17`)
4. **Auditorium** (`:83-125`): CSS grid of 3 columns `minmax(60px,1fr) | minmax(0, min(74%, clamp(320px, calc((100dvh - 545px) * 1.8), 1050px))) | minmax(60px,1fr)`, gap 24px (18px ≥701px), side padding 4% (2.5% ≥701px) (`module.css:6`, `:32`). Mobile ≤700px: `27px | 1fr | 27px`, gap 5px (`module.css:18`).
   - **Left wall** (`:84-96`), bottom-aligned column:
     - Wall clock: 50px circle, face `#fff4d5`, rim `5px solid #ca785b`, digit `12`, two hands (`module.css:9`; desktop scale .85 at `top:55px; left:35%`, `:111`).
     - Poster: cream `#f9e5a5` card with `5px solid #72988b` border, width `clamp(70px,11vw,155px)`: big `♫`, small caps `DO · RE · MI`, and a mini staff (SVG `viewBox 0 0 140 65`: 5 lines `#537b70`, treble clef glyph `𝄞` `#3d716b`, three notes `#b06b56` on C4 ledger/D4/E4 positions) (`:86-90`, `module.css:10`). Hidden on mobile (`module.css:18`).
     - Instruments SVG (`viewBox 0 0 230 210`, max 250×210, scaled .72 on desktop): a golden harp (`#e9b857`, strings `#fff3ba`), a trumpet (`#edbc4c`), a 7-bar rainbow xylophone (bars `#d96d77,#efa35c,#e6cc62,#81b385,#69b6c1,#7b91c1,#ad8bc1` on a `#926945` frame, two mallets) (`:91-95`).
   - **Right wall** (`:97-108`):
     - Window (top): `clamp(75px,14vw,195px)` wide × 46% of the wall, frame `8px solid #c8975c`, cross mullions `#e7ba7e`; night sky `#254664→#739ca7` with a pale orb `#fff3b8`; day sky `#88cddd→#e4f2ce` with a yellow sun orb `#ffd364`; drifting white cloud; green hills `#679884`/`#85b391`; diagonal glass shine (`module.css:12`).
     - Mascot **Timbalito** as a button, absolutely placed at about `top:44%` of the right wall (`right:18%`, scale .85 on desktop; 88px wide, 49px on mobile) (`:99`, `module.css:58-59`, `:114`). Hidden while the completion card is up.
     - A potted plant exists in markup (`:100`) but is hidden whenever the mascot is present (`.mascot~.plant{display:none}`, `module.css:58`).
     - Percussion SVG (`viewBox 0 0 230 160`, scale .76 desktop): two cymbals on stands (`#e6bd61`), two red toms (`#cf7863`, heads `#fff1cd`), a bass drum (`#76a6b2`, hoop `#d7bc87`) with an eighth-note logo (`:101-107`).
   - **Blackboard** (centre column, `:109-124`): `.stage` green `#294d45` with a thin wooden frame — final values `border:3px solid var(--trim)`, `padding:2px`, inner line `#e9c38b`, wooden lower lip `0 3px 0 #795c42` (`module.css:7`, `:98`); inside it `.screen` (`data-kids-score-workspace`) `#162e2b` with `1px solid #567e6b`, radius 5px, `overflow:hidden` — **this is where the children content renders**. A small chalk tray (116×7px, `#bc965f`, two chalks `#faf5df`/`#f0c49b` and an eraser `#5f7772`) hangs at the board's bottom-right (`module.css:14`, `:100`, `:105`).
   - Desktop enlargement: when the board contains a video (`[data-lesson-video]`), `.stage` is transformed `translateY(-16%) scale(1.26)` from its top centre, so it overlaps the header strip and pushes into both walls; the auditorium gets `padding-bottom: clamp(28px,4.8dvh,52px)` (`module.css:47-56`).
5. **Audience** (`:126-145`): strip 153px high (120px ≥701px, 105px ≤700px) over a floor with a teal oval rug (`radial-gradient … #87b9ad88`) (`module.css:15`, `:23`, `:26`). Two rows × 5 pupils seen from behind, each an SVG `viewBox 0 0 180 155`: wooden desk (`#e8b979` top, `#bc8457` edge, legs `#577980`), an open notebook and a red pencil on the desk, a child (head/hair from behind, ears, shoulders, both arms resting on the desk) on a blue chair `#416b7d`. Back row is scaled .77 (.72 with a video). Palette cycles by `(i+row)%5`: shirts `#77b6ca, #e9ad64, #a695cc, #80b6a0, #d5828d`; hair `#513c35, #8b5636, #342f38, #bf8545, #603e32`; skin `#e6b48c, #b97c56, #e3a47f, #975f43, #d8a477`; odd-numbered pupils get a side ponytail (`:128-142`). Idle animation: each pupil sways ±1.5° every 7s (`listen`, `module.css:15-16`).
6. **Caption** (`:158`), centered 9–10px text on the floor colour: `¡Tu aula está lista para descubrir la música!` / `Your classroom is ready to discover music!`

### 2.4 Clickable decorations ("hotspots") and their tip cards
- Seven hotspots with `role="button"`, keyboard Enter/Space, orange focus ring `#f58210`, hover glow `#ffbc60` (`timbal-theater.tsx:60-67`, `module.css:70`): clock, poster, harp, trumpet, xylophone, window, drums.
- Clicking opens ONE tip card at a time (`role="status"`), positioned next to the object with an orange line+arrowhead (`#f58210`, 3px) pointing at it (`:146-152`). Card: max 300px wide, cream `#fff9eb`, `2px solid #f5a24d`, radius 20px, title in `#a84d00` 16px bold, body 14px `#294a50`; round close button `×` (32px, `#ffe1b5`) with aria `Cerrar consejo` / `Close tip` (`module.css:72-73`, `:79`, `:86`). Escape, Play or seeking also closes it (`:68`, `:72`).
- Titles and bodies (`timbal-theater.tsx:41-49`):
  - `Reloj` / `Clock` — `¡Un poquito cada día! Practica de 15 a 30 minutos diarios para acercarte a tocar como un máster de la música latina.` / `A little every day! Practise for 15 to 30 minutes daily to work towards playing like a Latin music master.`
  - `Solfeo` / `Music reading` — `¡Do, re, mi! Recuerda que tu suscripción incluye un curso de solfeo para aprender a leer música. Cada nota abre una nueva aventura.` / `Do, re, mi! Remember, your subscription includes a music-reading course. Every note opens a new adventure.`
  - `Arpa` / `Harp` — `¡Escucha las cuerdas del arpa! Algunas suenan graves y otras agudas. Al escuchar al maestro, intenta reconocer también los sonidos graves y agudos del timbal.` / `Listen to the harp strings! Some sound low and others high. When you listen to the teacher, try to recognise the low and high sounds of the timbales too.`
  - `Trompeta` / `Trumpet` — `¡La trompeta tiene mucho que contar! También tenemos un curso de trompeta. Descubre cómo la respiración se convierte en música.` / `The trumpet has so much to say! We also have a trumpet course. Discover how breathing becomes music.`
  - `Batería` / `Drums` — `¡Siente el pulso! También tenemos un curso de batería. Escucha, coordina tus manos y descubre nuevos ritmos paso a paso.` / `Feel the beat! We also have a drum course. Listen, coordinate your hands and discover new rhythms step by step.`
  - `Ventana` / `Window` — `¡Mira hacia tu futuro! Con práctica, paciencia y curiosidad puedes avanzar hacia tu sueño de ser un profesional del timbal. ¡Hoy damos otro paso!` / `Look towards your future! With practice, patience and curiosity, you can move towards your dream of becoming a professional timbales player. Let’s take another step today!`
  - `Xilófono` / `Xylophone` — `¡Cada color tiene su voz! Escucha una melodía y canta su ritmo antes de tocarlo. Primero escucha, después imita y luego crea.` / `Every colour has a voice! Listen to a melody and sing its rhythm before playing it. First listen, then imitate, then create.`

### 2.5 What sits INSIDE the blackboard
The board has no fixed aspect ratio; it takes the height of its content.

| Class content | What the board shows | Refs |
|---|---|---|
| VIDEO, no notation | `LessonVideoPlayer`: 16:9 video (`aspect-video`, black, `rounded-2xl` flattened to 2px inside the board), `VideoWatermark` lower right, lesson overlay layers, first-play overlay = 80px round orange Play button centred (aria key `dashboard.classViewer.video.playVideo`), auto-hiding gradient control bar over the bottom of the picture | `class-item-renderer.tsx:246-256`; `lesson-video-player.tsx:310-365`, `:392-399`; `module.css:7` |
| VIDEO + notation (split) | PlaySense workspace (video pane + score pane + shared `TransportBar`) inside the board; height `clamp(300px, calc(42dvh + 73px + footer-space), calc(633px + footer-space))`; frame variant `fill`; tools compacted (`zoom:.7` transport and score header, 32px play button, 28px icon buttons, score heading `h2` 14px) | `playsense-studio-player.tsx:837-840`, `:902-905`, `:925`; `player/transport/classroom-transport.css:1-9`; `player/split-workspace.css:181-227` |
| EXERCISE Watch with authored sections | same PlaySense workspace in the board; when the demo ends the Timbalito card (2.7) covers it | `exercise-view.tsx:200-209` |
| EXERCISE video-only (observation/singing; no score) | `LessonVideoPlayer` in the board with the **shared start card** over the picture (below) and the shared `TransportBar` docked UNDER the picture in a card-coloured row (`data-video-transport`, `bg-card px-2 py-1`); picture limited to `max-height: max(200px, calc(100dvh - 360px))`, `object-fit: contain` | `class-item-renderer.tsx:381-396`; `exercise-view.tsx:210-213`; `lesson-video-player.tsx:344-345`, `:369-391` |
| Sobao effects exercise (one item id) | `EffectsPlayer` in the board | `class-item-renderer.tsx:368-380` |
| VIDEO item with no media but a Soundslice URL | 16:9 black embed card in the board | `class-item-renderer.tsx:258-266` |
| VIDEO item with no media at all, but other items exist | grey 16:9 placeholder (`bg-muted`) with a 48px lucide `Video` icon, in the board | `class-item-renderer.tsx:267-271` |
| Empty class (see 2.1 case 3) | **Waiting board**: board turns chalk-green `#294d45`, min-height 200px, centred column: the scene emoji (24px), a 220×130 timbales illustration (two drums with cream heads `#fff1c5` and orange rims `#ffbd4c`, steel shells `#8ca5b7`, tripod stand, two crossed sticks `#e4aa68`; aria `Timbales en nuestro escenario` / `Timbales on our stage`), the scene title in bold, and `El escenario está listo para el video de esta clase.` / `The stage is ready for this class video.` (12px, cream `#f4ebcf`) | `timbal-theater.tsx:110-122`; `module.css:7` |

**Start card on exercise videos** (`LessonStartCard` via `ExerciseVideoGuidance`, `components/playsense-studio/shared/lesson-start-card.tsx:8-22`, `exercise-video-guidance.tsx:59-66`): a full-cover scrim (theme background at 85–96% opacity) with centred text:
- eyebrow `LATIN MUSIC MASTERY` (10px, primary colour, tracking .18em)
- `<h2>` exercise title (from the profile, e.g. `Cáscara · Paso a paso` / `Cáscara · Step by step`)
- label `SON CUBANO · PREPÁRATE` / `CUBAN SON · GET READY`
- detail: profile intro or default `Escucha la cuenta del instructor y sigue el pulso.` / `Listen to the instructor’s count and follow the pulse.`
- three pills `Precisión` `Tiempo` `Control` / `Precision` `Timing` `Control`
- primary button with Play icon: `Comenzar` / `Start`
- after the video ends the same card returns with title `¡Bien hecho!` / `Well done!`, label `PRÁCTICA COMPLETADA` / `PRACTICE COMPLETE`, detail `Cada repetición te ayuda a mejorar.` / `Every repetition helps you improve.`, button `Repetir` / `Replay`.
- While playing: a top-right toggle `Consejos ✓` / `Tips ✓` (`—` when off) and brief coaching cards with footer `PRECISIÓN · TIEMPO · CONTROL` / `PRECISION · TIMING · CONTROL` (`exercise-video-guidance.tsx:67-69`). Play-failure message: `Pulsa Comenzar otra vez para reproducir.` / `Press Start again to play.` (`:54`).
- IMPORTANT limitation: this card only exists for item ids that have a profile in `lib/playsense-studio/exercise-video-guidance.ts:2-30` (5 Son-cáscara items: `Cáscara · Paso a paso`/`Cáscara · Step by step`; `Cáscara · Mano derecha`/`Cáscara · Right hand`; `Cáscara · Acentos de mano derecha`/`Cáscara · Right-hand accents`; `Cáscara · Mano derecha rápido`/`Cáscara · Fast right hand`; `Relleno de la cáscara · Mano izquierda`/`Cáscara fill · Left hand`). `ProfileExerciseVideoGuidance` returns `null` without a profile (`exercise-video-guidance.tsx:45`); other videos get the plain round Play overlay (`lesson-video-player.tsx:353-365`).
- Inside the classroom the card is shrunk: title 20px, paragraphs 10px, pills hidden, button 11px (`components/playsense-studio/shared/exercise-video-guidance.css:26-31`).

### 2.6 Timbalito (the instrument-course mascot)
- `Timbalito` SVG, `viewBox 0 0 180 170` (`timbalito.tsx:7-25`): a pair of timbales as one body — two golden shells (gradient `#e99c35 → #ffe5a0 → #df9b37`, outline `#765338`) with cream heads `#fff5d7` rimmed `#8ca6a7`, white lug lines, a face on EACH drum (dark oval eyes `#344752`, smile, pink cheeks `#df826b` on the big drum), two thin grey arms `#45616d` holding drumsticks `#b67d3c` (right arm waves), two legs with orange shoes `#e98121`, a grey-blue cowbell `#597782` on a post between the drums, soft ground shadow.
- States: idle "breathe" 4s + wave 5s + blink 6s; `celebrating` → body jumps 4 times (`jump .5s`); `sad` → both mouths turn down, the waving arm drops (rotate 25°) and **white tears** fall under the big drum's eyes (`fill="white" stroke="#d9edf8"`, `tear 1.3s` loop) (`timbalito.tsx:20-23`, `timbalito.module.css:1`).
- `TimbalitoGuide` button (`timbalito.tsx:26-31`): the character (100px wide; 70px compact; 36×32 in toolbars) with a cream name tag `Timbalito` (`#ffedbb`, 12px); aria `Tu guía Timbalito` / `Your guide Timbalito`; button aria `Timbalito: mostrar u ocultar mi consejo` / `Timbalito: show or hide my tip`. Clicking toggles a speech bubble (220px, `#fff9e9`, `2px solid #e5ac55`, radius 18px): **`¡Hola! Soy Timbalito.`** / **`Hi! I’m Timbalito.`** + `Mira al maestro, escucha y practica a tu ritmo. ¡Vamos paso a paso!` / `Watch the teacher, listen and practise at your own pace. One step at a time!`
- Where the guide shows: on the classroom's right wall (2.3); as a compact guide at the top right of the stage for non-VIDEO, non-QUIZ parts in any course whose title matches `/timbal/i` (`lesson-mode-shell.tsx:154`; hidden when a classroom or practice surface is present — `app/learning-mode.css:147`); as a toolbar icon in the graded exercise header (`lesson-viewer/score-exercise-game.tsx:979`).

### 2.7 End-of-content cards in the classroom
- **Lesson video ended** (any `[data-lesson-video]` video that is not inside `[data-exercise-watch]`) → Timbalito leaves the wall and a centred card appears over the room (`role="status"`, arrival animation from the lower right; `timbal-theater.tsx:68-72`, `:153-157`; `module.css:74-77`): 140px Timbalito + cream bubble (`#fff9eb`, `2px solid #f58210`, radius 22px):
  - **`¡Un paso más en tu aventura musical!`** / **`Another step in your musical adventure!`**
  - `¡Has llegado al final de esta clase! Cuando estés listo, pulsa Siguiente para descubrir qué viene ahora. ¡Te acompaño!` / `You’ve reached the end of this lesson! When you’re ready, press Next to discover what comes next. I’m coming with you!`
  - small: `Toca cualquier parte para que vuelva a mi lugar.` / `Tap anywhere and I’ll return to my spot.`
  - Any pointer press or key press dismisses it (`:28-37`); Play/seek also clears it.
- **Exercise demonstration ended** (`exercise-view.tsx:132-196`): dark scrim over the player (`bg-black/55`, slight blur) with a jumping Timbalito (`celebrating`) beside a cream bubble (`exerciseCompletion` / `exerciseBubble`, `module.css:90-95`):
  - eyebrow `Timbalito` (classic mode shows `PlaySense`)
  - `<h3>` `Esa fue la toma del profesor` / `That's the teacher's take`
  - `¿Listo para intentarlo? También puedes verla de nuevo primero.` / `Ready to try it yourself? You can also watch it again first.`
  - primary button (gamepad icon) `Ahora es tu turno` / `Now it's your turn`
  - secondary button (rotate icon) `Ver de nuevo` / `Watch again`
  - close `X`, aria `Cerrar` / `Close`; Escape and backdrop click close it. While it is open the wall mascot is hidden (`module.css:95`).
- Bottom action for the Watch view (`exercise-view.tsx:215-222`): message `Mira a {teacher} tocarlo una vez` / `Watch {teacher} play it once` (or `Mira la demostración una vez` / `Watch the demo once`), detail `Toca una sección para repetirla. Arrastra el divisor o elige un diseño.` / `Tap a section to loop it. Drag the divider to resize, or pick a layout.`, button `Tu turno` / `Your turn` →.

### 2.8 Bottom bar hide/show (same mechanism in classic and kids, all DB courses)
- The bottom region is `.lx-bottom` in the lesson shell: an action row (`LessonActionBar`) above the Previous / Current / Next course navigation (`LessonSequence` → `CourseSequenceNavigation`) — `lesson-mode-shell.tsx:165-179`.
- **Toggle button** `.lx-bottom-toggle`: a 44×28px tab sticking up from the bar's top edge at the right (`right:12px; top:-28px`), rounded top corners 10px, `1px solid #dfbc73`, background = kids paper `#fff9e9` (`--world-paper`; classic falls back to the card colour); hover `#ffdfaa`/`#57350f`; focus ring `#ff8500`. Icon lucide `ChevronDown` (18px) when open, `ChevronUp` when collapsed (`lesson-mode.css:383-388`, `lesson-mode-shell.tsx:166-173`).
- aria-label + title: open → `Recoger controles y navegación` / `Collapse controls and navigation`; collapsed → `Mostrar controles y navegación` / `Show controls and navigation` (`lesson-mode-shell.tsx:168-169`).
- Collapsing only sets the HTML `hidden` attribute on the inner wrapper (content stays mounted; file comment `Keep the hosts mounted so collapsing navigation never resets playback.` — `lesson-mode.css:382`), leaves a 12px strip (`.lx-bottom[data-collapsed=true]{min-height:12px}`) with the tab still visible, and publishes the freed height as `--lesson-footer-space` (measured footer height − 12px) so the classroom/workspace can grow into it (`lesson-mode-shell.tsx:139`, `:171`; used by `playsense-studio-player.tsx:837-840`).
- State is per page visit (React state `footerCollapsed`, not persisted) — `lesson-mode-shell.tsx:80`.
- Kids look of the bar: paper `#fff9e9` (dark `#252d49`), `border-top:3px solid #dfbc73`, compact paddings, primary buttons 32px high / 12px text (`lesson-mode.css:360`, `:392-402`).
- What is inside it:
  - Default row (no video transport on screen): thin lesson progress bar (aria `Progreso de la lección` / `Lesson progress`), optional `‹` previous link (aria `Anterior` / `Previous`), a status message (icon badge + title + detail, e.g. `Lección en progreso` / `Lesson in progress`, `{count} de {total} partes completadas` / `{count} of {total} parts completed`, `A continuación: {title}` / `Up next: {title}`), and the main button `Siguiente` / `Next` →, or `Siguiente lección` / `Next lesson`, `Volver al curso` / `Back to course`, or `Terminar lección` / `Finish lesson` on the last part (`lesson-action-bar.tsx:40-69`; keys `common.next`, `dashboard.classViewer.footer.*`, `dashboard.classViewer.lessonMode.finishLesson`).
  - With a video transport on screen: the action buttons are PORTALLED into the player's transport row next to the metronome (class `lx-action-transport`: message, progress bar and previous arrow hidden; buttons 28px high / 11px text) and the bar keeps only tools + saved-clips host (`lesson-action-bar.tsx:43`, `:73-77`; `lesson-mode.css:418-421`).
  - Kids only: a `Saved clips` popover button is placed in the bar's right corner instead of a panel under the player (`playsense-studio/player/clips/clips-panel.tsx:191-198`; `lesson-action-bar.tsx:71`, `:76`).
  - Course navigation row: `‹ {previous title}` | orange pill with the current activity label | `{next title} ›`; fallbacks `Inicio del curso` / `Start of course`, `Fin del curso` / `End of course`; brand logo `/lmm-video-watermark.png` in a left cell (`components/solfeo/course-sequence-navigation.tsx:19-32`; `app/globals.css:2039-2057`).
- The student "Full screen" mode (`Pantalla completa` / `Full screen`, `Salir de pantalla completa` / `Exit full screen` — `components/dashboard/dashboard-layout-client.tsx:51-53`) hides the whole bottom bar, the top bar, the sidebars and the course sequence (`components/dashboard/student-fullscreen.css:4-7`, `:15`, `:24`), and strips the classroom down to just the board: ceiling, header, walls, audience and caption are `display:none` (`timbal-theater.module.css:119-125`).

### 2.9 Reactions to answers (celebration / sadness) in instrument courses
Where they happen: in kids mode EVERY quiz and every question-based exercise is rendered by `KidsQuiz` (`lesson-viewer/quiz-runner.tsx:64-65`). In a course whose title matches `/timbal/i` the coach is **Timbalito**; in any other course it is **Corcheita** (`quiz/kids-quiz.tsx:38`, `:133`). The quiz is NOT inside the blackboard (2.1).

- **Correct evaluated answer** (score ≥ 1 on pressing the answer button; merely selecting an option does nothing but preview a note sound) — `kids-quiz.tsx:100-107`:
  - sound cue `fanfare` (if the celebration sound preference is on) (`:104`)
  - **fireworks**: `AnswerFireworks` = 3 bursts at 18% / 50% / 82% of the width, each 10 `✦` sparks flying outwards, colours `#ffb52e, #b69aef, #68c8bc, #ff8ba6`, 1.4s (`components/solfeo-kids/answer-reaction.tsx:9-12`; `kids-quiz.module.css:73-74`)
  - **the mascot jumps**: Timbalito `celebrating` (body jumps 4×, `timbalito.module.css:1`) or Corcheita `answerJump .6s × 3` (`kids-quiz.module.css:76`); the answer creatures wave (`:77`)
  - coach box turns green-bordered (`#86bd65`) and says `¡Lo descubriste! Vamos al siguiente reto.` / `You found it! Let’s try the next challenge.` (`kids-quiz.tsx:117`; `kids-quiz.module.css:1`)
  - lasts 2.4s (`kids-quiz.tsx:54`); disabled under reduced motion (`kids-quiz.module.css:79`).
  - **The sun does NOT exist in the timbal classroom or in the DB class viewer.** "The sun radiates" is implemented only in the Solfeo `GardenFrame` scene: `KidsQuiz` sets `data-kids-reaction="correct"` on the closest `[data-first-garden]` ancestor (`kids-quiz.tsx:50-56`) and that scene's CSS makes the corner sun pulse with longer rays, the flowers and rabbit bounce, and at night the moon smile + stars twinkle (`components/solfeo-kids/first-garden.module.css:193-197`, `:220-221`, `:225`). In an instrument course there is no such ancestor, so only fireworks + mascot jump occur. The same is true of the Solfeo Quiz tab and exams as built: the only two components that wrap a quiz in a `GardenFrame` (`GardenQuiz`, `first-garden.tsx:123-125`; `AdventureQuiz`, `course-adventure.tsx:40-43`) are imported nowhere, so no `KidsQuiz` currently sits under a `[data-first-garden]` scene (6.3, 6.7). The corner sun reacts only in `GardenFrame` scenes that pass their own `reaction` (live: `staff-builder.tsx:33`, `components/solfeo/clef-practice.tsx:58`, `ledger-practice.tsx:72`, `rhythm-writing-practice.tsx:50`).
- **Wrong answer** — `kids-quiz.tsx:104-106`, `:66-70`, `:132-133`:
  - sound cue `bad`
  - mascot turns **sad with white tears**: Timbalito `sad` (2.6) or `KidsCorcheita sad` (drooping arms, frown, two white teardrops `fill="white" stroke="#dbefff"` that fall 3 times — `answer-reaction.tsx:6`, `kids-quiz.module.css:21`)
  - coach text: `La lechuza nos ayuda. ¡Prueba con su pista!` / `Owl is helping us. Try with her clue!`
  - **owl hint** appears (`role="status"`): emoji owl 🦉 wearing a 🎓 cap with a 🪽 wing, beside a parchment scroll (`#fff0c7`, top/bottom bands `#e6bd6c`): title `La lechuza tiene una pista` / `Owl has a clue`, then the correct-answer banner text or fallback `Mira la explicación y vuelve a probar.` / `Read the explanation and try again.`, the authored explanation in small print, and a speaker button (aria `Escuchar a la lechuza` / `Listen to the owl`) (`kids-quiz.tsx:132`; `kids-quiz.module.css:15`)
  - the answer button changes to `Probar otra vez ✨` / `Try again ✨`; a second button `Continuar a la siguiente pregunta →` / `Continue to the next question →` lets the child move on (`:136`)
  - In the Solfeo garden only: the scene desaturates and a small rain cloud `☁️ 💧` appears (`first-garden.module.css:204`, `:209`). Not in instrument courses.
- **Spider ("arañita") reminder**: does NOT exist in instrument courses. It belongs to Solfeo routines only: `components/solfeo/practice-completion-button.tsx:9-17` (dialog with the spider SVG, title `¡Todavía falta un poquito!` / `A little more to practise!`, text `Completa toda la rutina para poder continuar.` / `Complete the whole routine before continuing.`, button `Seguir practicando` / `Keep practising`). See section 6.

### 2.10 `KidsQuiz` screen as shown in an instrument course (all strings)
IMPORTANT: `KidsQuiz` reads `useAdventureTheme()`, whose context DEFAULT is the garden theme (`components/solfeo-kids/adventure-theme.tsx:18`); only the Solfeo course provides another theme (`kids-course-experience.tsx:78`, `module-welcome.tsx:43`). So **instrument courses always show the GARDEN variant** (tree, butterfly, sunflowers), even inside a timbal class.

Layout, top to bottom (`kids-quiz.tsx:119-137`), max width 1000px, centred text:
1. Right-aligned toggle chip with speaker icon: `Celebración` / `Celebration` (aria `Sonido de celebración activado|desactivado` / `Celebration sound on|off`).
2. Bottom-left floating button: 🌳 + `Mi árbol de preguntas` / `My question tree` (non-garden Solfeo themes show the theme icon + `Mi mapa de preguntas` / `My question map`). Opens a left lane listing every question as a "branch" (🌸 answered / 🍃 pending, number, question text); nav aria `Ramas de preguntas` / `Question branches`.
3. Progress path: one marker per question joined by dotted lines; current = 🦋, solved = 🌻, pending = 🌱, number below (non-garden Solfeo themes: theme icon / ⭐ / ○); aria `Reto N de M` / `Challenge N of M`.
4. Question "habitat" — in the garden variant it rotates per question index (`index % 6`) through [guide, scenery, scenery] = 🐦🌿🌱, 🐠🫧🐚, 🦋🌸🌼, 🐿️🌳🍃, 🐝🌻🌷, 🐰🌙⭐ (`kids-quiz.tsx:32`, `:72`); answer creatures are 🐦 🐸 🦋 by default, fish 🐠 🐟 🐡 when `index % 6 === 1`, flowers 🌻 🌷 🌼 when `index % 6 === 4` (`:130`). Faint scenery emoji in the corners, a 48px guide emoji, eyebrow `ESCUCHA · TOCA · DESCUBRE` / `LISTEN · TAP · DISCOVER`, the question as `<h3>` (23–34px), and a `Escuchar` / `Listen` button (emoji + speaker; aria `Escuchar la pregunta` / `Listen to the question`) that reads the question aloud with browser speech.
5. Optional question image (aria `Imagen de la pregunta` / `Question image`), optional audio prompt.
6. Answers: big blob-shaped pastel buttons (min-height 145px; colours `#ffbdca, #ffe39a, #a7dcd5, #c6b4ef, #bce394, #b5d3ff`), each with a 48px creature emoji, the answer text (27px bold) and a `♪` that becomes `✓` when chosen. Other question types use the shared inputs.
7. Owl hint (only after a wrong answer, 2.9).
8. Coach box: mascot + bold `Timbalito te acompaña` / `Timbalito is with you` (or `Corcheita te acompaña` / `Corcheita is with you`) + message (`Escucha, mira y elige. ¡Yo te acompaño!` / `Listen, look and choose. I’m here with you!` by default) + speaker button (aria `Escuchar la pista` / `Listen to the hint`).
9. Speech fallback line: `La voz no está disponible en este navegador. Puedes leer la consigna con tu acompañante.` / `Voice is unavailable in this browser. Read the prompt with your helper.`
10. Action buttons (orange `#ff991f`, text `#352715`, 3D shadow `#ce791b`, radius 18px): `¡Esta es mi respuesta! ✨` / `This is my answer! ✨` → after a correct answer `Siguiente pregunta →` / `Next question →` or `Ver mi evaluación final →` / `See my final evaluation →`.
- Final screen (`kids-quiz.tsx:118`; aria `Aventura completada` / `Adventure complete`): big emoji row `🌻 🦋 🌸`, `<h2>` `¡Hiciste florecer el camino!` / `You made the path bloom!` (non-garden Solfeo themes: the theme's three friends + `¡Completaste esta aventura!` / `You completed this adventure!`), `Escuchaste, probaste y descubriste. ¡Cada paso cuenta!` / `You listened, tried and discovered. Every step counts!`, an evaluation card (border `3px solid #ffb347`, radius 30px): `Mi evaluación final` / `My final evaluation`, score `{n} / 100`, `🌟 ¡Aprobado!` / `🌟 Passed!` or `🌱 Aún no aprobado. ¡Podemos practicar otra vez!` / `🌱 Not passed yet. Let’s practise again!`, `N de M respuestas completamente correctas al primer intento.` / `N of M fully correct first answers.`, small print `Cada pregunta vale lo mismo. Se incluyen los puntos parciales. Para aprobar: 70 / 100. Las pistas y correcciones son para practicar.` / `Each question has equal weight, including partial credit. Passing score: 70 / 100. Hints and corrections are for practice.`; then `🌟 Tu mejor nota cuenta en Logros.` / `🌟 Your best score counts in Achievements.` (or `No se pudo guardar el progreso en este navegador.` / `Progress could not be saved in this browser.`), an achievements link, and buttons `Volver a jugar ↻` / `Play again ↻` and `Siguiente: {title} →` / `Next: {title} →` (fallback `Siguiente actividad` / `Next activity`). Sound: fanfare if ≥ 70, soft "bad" cue otherwise (`:109-110`).
- Empty quiz: `Este {kind} aún no tiene preguntas.` / `This {kind} has no questions yet.` (`quiz-runner.tsx:53-59`, key `dashboard.classViewer.quiz.noQuestions`).
- Kids-only extra for the timbal "place the pieces" question: a decorative stage (SVG 500×500: curtains, wooden floor, spotlights; day and night palettes) behind the draggable pieces — `components/learning-mode/timbal-assembly-stage.tsx:8-30`, used at `quiz/piece-placement-input.tsx:163`, `:488-489`.

### 2.11 Kids chrome around the classroom (DB class viewer)
- Stage background behind the room: pastel gradient `#e3f3ea → #f9efd9 → #d2eae5` with a warm glow top-left and teal glow right (dark: `#192b41 → #30344e → #173e46`) (`lesson-mode.css:350-351`).
- Top bar: paper `#fff9e9`, `border-bottom:3px solid #dfbc73`, title 16px weight 850; activity tabs are equal-width cards (`minmax(110px,1fr)` columns) with an emoji in front (`🎬` VIDEO, `🥁` EXERCISE, `🧩` QUIZ, `🎵` other); active tab `#ffdfaa` with `#f5820b` border (`lesson-mode.css:353-357`, `:374-381`, `:424-431`; `lesson-top-bar.tsx:85`).
- Mobile (≤700px): walls shrink to 27px columns (clock 23px, poster hidden, instruments 38px wide, plant hidden), header wraps and loses the subtitle, audience 105px high, Timbalito moves to the bottom right under the board (`timbal-theater.module.css:18`, `:24`, `:58-59`).
- Reduced motion: every room animation is removed (`timbal-theater.module.css:17`).

### 2.12 Kids module covers for the timbal course (module overview page, not the class viewer)
- `ModuleCoverArt` (`components/learning-mode/module-cover-art.tsx:26-67`), an illustrated figure (SVG `viewBox 0 0 480 380`, rounded 24px) for 5 module ids (`:7`): `local-timbal-welcome`, `616b3242-53e7-4748-9024-5b7bcdd0a7ff`, `9e335db1-98b5-4772-b944-92c64716097b`, `63979dc6-19b4-4ccf-ab28-8092c85a24ba`, `eebb8b6a-7b75-4668-babb-617e9c44f70a`.
- Kids palette: sky `#b9e4dc → #edf6d7`, ink `#234f67`, sun `#f6c56b`, hills `#80b8ac`/`#5f9f95`; classic palette: `#173940`, `#f5e6c6`, `#dd9e52`, hills `#24484e`/`#102f36` (`:31`, `:35-38`). Faint staff lines sweep across the sky.
- Scene per module + caption (also the aria-label) (`:9-15`, `:40-59`):
  1. a learning-screen/monitor with a play triangle and a desk lamp — `Tu espacio para descubrir la música` / `Your space to discover music`
  2. large timbales with a metronome — `Cada gran ritmo empieza con una buena base` / `Every great rhythm starts with a strong foundation`
  3. colonial houses, a palm tree and small timbales — `El pulso y las raíces del son` / `The pulse and roots of son`
  4. two arches with timbales and floating notes — `Más sonidos, nuevas posibilidades` / `More sounds, new possibilities`
  5. a theatre stage with red curtains, footlights and timbales — `Todo lo aprendido, ahora en tus manos` / `Everything you have learned, now in your hands`
- Kids only: two cartoon children peeking from the bottom corners (left: light skin, dark brown hair, pink top; right: brown skin, dark hair, lilac top) and the wall lamps (`:33`, `:62`).

### 2.13 Things asked about that do not exist in the classroom code
- No per-class background art: all 14 scenes share one room.
- No image/audio assets for the room or characters — everything is inline SVG/CSS/Unicode (`♫`, `𝄞`, `☀`, `☾`, `Ⅱ`, `▷`, `×`).
- No sun, no Corcheita and no spider inside `TimbalTheater`.
- No classroom for quizzes, graded PlaySense takes or jam sessions. Locked lessons: no room when their items are readable; the lock card sits inside the blackboard when the locked class arrives with zero items (2.1, 4.1-A).
- `--scene` colours and `data-son` are set but unused by CSS.

---

## 3. SOLFEO STRUCTURE (12 modules, 156 classes in the data; code-defined, file-backed)

Counts in this section were computed with read-only scripts over the JSON files named below (no test, build or dev server was run). "Ej. tabs" and "quiz Qs" replicate the loader logic by hand (see 3.4) and are valid for the committed files; production reads the same paths from the published release documents (3.1).

### 3.1 Which files define the course, and which one drives the student sidebar
- **Student route** is a static route, not the DB class viewer: `/dashboard/course/solfeo-aplicado` — `app/dashboard/course/solfeo-aplicado/page.tsx:7-14`.
  - No query → course detail page `SolfeoCourseDetails` → shared `CourseDetailView` (`components/solfeo/local-course-details.tsx:18-21`; `page.tsx:10-13`).
  - `?module=<sectionId>` → module welcome; `?class=<classId>` → class — both through `KidsLocalCoursePage` (`page.tsx:9`; `components/solfeo-kids/local-course-page.tsx:10-34`). `welcome = !query.class || !!query.module` (`local-course-page.tsx:27`).
- **The outline that drives the sidebar (both worlds):** `local-artifacts/solfeo-infantil-course/structure.json`, read by `readKidsOutline()` (`lib/solfeo-kids/local-course.ts:31`) and mapped to sidebar sections at `local-course-page.tsx:20` (`href` = `…?module=<id>` / `…?class=<id>`, `totalItems` = item count, `completedItems: 0`, `isFree: true`). Top-level keys: `courseId: "solfeo-infantil-aplicado"`, `scope: "localhost-only"`, `title` `Applied Solfege for Kids`, `title_es` `Solfeo Infantil Aplicado`, `thumbnail_url` `/local-course-assets/solfeo-infantil-cover.svg`, `sections[]` → `classes[]` → `items[]`.
- **Twin outline for the classic/admin side:** `local-artifacts/solfeo-course/structure.json` (`lib/courses/local-solfeo-draft.ts:11`). Same 12 sections / 156 classes / 515 items, same titles and item sequences; ids are `local-solfeo-mNN-cNN` instead of `local-solfeo-kids-mNN-cNN` (`kidsContentId()`, `lib/solfeo/hybrid.ts:5`). The student route only uses it for the classic course description (`page.tsx:10`, `:13`).
- **Lesson content ("book") per class:** module 1 from `lib/solfeo/module-one-book.json` via `moduleOneTeachingLessons` (`lib/solfeo/module-one-assessment.ts`, `local-course.ts:41-43`); modules 2–12 from `local-artifacts/solfeo-course/book-audit/local-solfeo-mNN-cNN.json` — the kids route reads the classic file (`local-course.ts:45-48`, comment `Both presentations consume the classic manual, including its audio timelines.`). The folder `local-artifacts/solfeo-infantil-course/books/` (152 files) exists but no application code reads it (grep).
- **Exercise routines:** `local-artifacts/solfeo-course/activities.json` plus code fallbacks (`lib/courses/local-solfeo-activities.ts:14-15`) for module 1 and classes 2.2/2.3/2.4/2.5; `book.practice` pages for everything else.
- **Quiz questions:** `local-artifacts/solfeo-course/questions.json`, `local-artifacts/solfeo-infantil-course/questions.json`, `book.questions`, `lib/solfeo/module-two-assessment.ts`, `lib/solfeo/module-two-exam-questions.json` (resolution in `local-course.ts:51-63`).
- **Production:** when `publishedContentEnabled()` (`NODE_ENV === 'production'` and `LMM_PUBLISHED_CONTENT !== 'disabled'`, `lib/release/content.ts:2-5`, `RELEASE_ID = '2026-11-26-solfeo'`) the same paths are read as zipped documents from Supabase storage (`lib/release/documents.ts:36-55`, index in `lib/release/manifest.json`). Outside production the route only works on `localhost`/`127.0.0.1` in development, otherwise `notFound()` (`local-course.ts:22-26`, `local-course-page.tsx:11`).
- **Kids theming is not in the data:** scene theme = `adventureThemes[book.module - 1]` (`components/solfeo-kids/adventure-theme.tsx:4-15`, `kids-course-experience.tsx:74`); kids sidebar "world" name = regex on the module title (`components/learning-mode/subjects.ts:2-20`). These are two separate naming systems and they disagree for 10 of 12 modules (table 3.2).

### 3.1b What the sidebar shows for Solfeo (shared `LessonSidebar`, fed by 3.1)
- Shell: `CoursePreviewShell` (`components/solfeo/course-preview-shell.tsx:43-49`): sidebar 280px wide, 76px collapsed; course title/cover swapped by world (`:42`); teacher fixed `Raffy Pérez` (`:44`); `hasAccess` always true (`:44`) → **no lock is ever drawn in the Solfeo sidebar**.
- Header block: cover 48px + course title + eyebrow `Ruta de aprendizaje`/`Learning pathway` (classic) or `Mi aventura musical`/`My music adventure` (kids) — `lesson-sidebar.tsx:198`.
- Module block: eyebrow `Módulo {n}`/`Module {n}` (n = position, `:302`), then the section title; in kids: world tile (`LessonArt kind="world"`, `:300`) + `kid-world-name` + `kid-world-topic` = the real title (`:310`). Because Solfeo section titles already start with `Módulo N:`, the header reads e.g. `MÓDULO 4` / `Módulo 4: Escalas, tonalidad y arpegios`. Badge `Estás aquí`/`You are here` on the highlighted module (`:299`). The title links to the module welcome (`?module=`), the chevron only folds the list (`:292-332`).
- List label: `Lecciones`/`Lessons` (classic) or `Pequeñas aventuras`/`Little adventures` (kids) — `:342`.
- Class row: number box `01`, `02`… restarting in every module (`:81`, `:417`); kids replace the number with a pictogram tile chosen by regex on the class title (`lessonSubject`, `subjects.ts:21-45`; tile colours rotate `#ffa8b6 #ffd187 #ffe684 #bce891 #8cded6 #a6cdff #cbb5f0`, `art.tsx:8`). Title at 14px, wraps to more lines. Right side: 32px ring button with a **lucide `BookOpen`** icon instead of `Play` for every `local-solfeo-…` id (`:426`, `:490`).
- **No progress in the Solfeo sidebar:** `completedItems: 0` is hard-coded (`local-course-page.tsx:20`), so rings stay empty and no check marks appear. The only persisted position is the resume bookmark `localStorage['lmm:solfeo:last-visited-class']` (`components/solfeo/local-course-resume.tsx:3-6`), used by the course detail page to pick the Continue target (`local-course-details.tsx:13-15`, `:21`).
- Mobile (<lg): the sidebar is hidden; a button `Módulos y clases`/`Modules and lessons` (lucide `ListMusic`) opens a left Sheet with one `<details>` per module (kids: world name as the summary), a link `Ir al inicio del módulo`/`Go to module introduction` and the class links (kids: with tiles) — `course-preview-shell.tsx:46`.
- Strip above the content: `← Buscar cursos`/`← Browse courses` + `12 módulos · 156 clases` / `12 modules · 156 lessons` (computed from the outline) — `local-course-page.tsx:31`.
- Header `Editor` dropdown with link `Vista de autor`/`Author preview` is passed on the student route too (`local-course-page.tsx:32`, `components/solfeo/lesson-header.tsx:21`); it points to `/admin/courses/solfeo-aplicado?class=…`.

### 3.2 The 12 modules at a glance

| # shown | section id (`local-solfeo-kids-…`) | Título ES | Title EN | classes | items (sum, `structure.json`) | `book.module` | kids scene theme (`adventureThemes[book.module-1]`) | kids sidebar "world" name (`worldName`, regex on the title) ES / EN | sidebar world tile |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `m01` | `Módulo 1: Elementos de la notación musical` | `Module 1: Elements of musical notation` | 7 | 19 | 1 | `garden` 🌻 `El jardín de las notas` / `The note garden` | `El jardín de las notas` / `The note garden` | `garden` |
| 2 | `m02` | `Módulo 2: Pulso, compás y lectura inicial` | `Module 2: Pulse, meter and first readings` | 8 | 22 | 2 | `train` 🚂 `El tren del pulso` / `The pulse train` | `El tren del pulso` / `The pulse train` | `train` |
| 3 | `m03` | `Módulo 3: Alturas, tonos e intervalos` | `Module 3: Pitch, tones and intervals` | 12 | 30 | 3 | `sky` 🎈 `El cielo de las alturas` / `The pitch sky` | `La montaña de los sonidos` / `Sound mountain` | `mountain` |
| 4 | `m05` | `Módulo 4: Escalas, tonalidad y arpegios` | `Module 4: Scales, tonality and arpeggios` | 16 | 121 | 5 | `castle` 🏰 `El castillo de las tonalidades` / `The key castle` | `La escalera musical` / `The musical staircase` | `stairs` |
| 5 | `m04` | `Módulo 5: Subdivisión y organización rítmica` | `Module 5: Subdivision and rhythmic organization` | 8 | 22 | 4 | `prehistoric` 🦕 `El valle de los dinosaurios rítmicos` / `The rhythmic dinosaur valley` | `El taller del ritmo` / `The rhythm workshop` | `workshop` |
| 6 | `m06` | `Módulo 6: Lectura tonal progresiva` | `Module 6: Progressive tonal reading` | 32 | 94 | 6 | `forest` 🌳 `El bosque de las melodías` / `The melody forest` | `El viaje de las melodías` / `The melody journey` | `journey` |
| 7 | `m07` | `Módulo 7: Cromatismo y modulación` | `Module 7: Chromaticism and modulation` | 3 | 7 | 7 | `ocean` 🐠 `El océano de los cambios` / `The ocean of changes` | `El laboratorio de colores` / `The color laboratory` | `lab` |
| 8 | `m08` | `Módulo 8: Expresión, articulación y agógica` | `Module 8: Expression, articulation and tempo` | 7 | 19 | 8 | `art` 🎨 `El jardín de las emociones` / `The garden of feelings` | `El bosque de las emociones` / `The feeling forest` | `forest` |
| 9 | `m09` | `Módulo 9: Repeticiones y recorrido musical` | `Module 9: Repeats and musical navigation` | 6 | 16 | 9 | `island` 🗺️ `Las islas de las señales` / `The sign islands` | `La ruta de las señales` / `The sign trail` | `trail` |
| 10 | `m10` | `Módulo 10: Claves y lectura a dos voces` | `Module 10: Clefs and two-part reading` | 6 | 16 | 10 | `space` 🚀 `La galaxia de las claves` / `The clef galaxy` | `El castillo de las llaves` / `The key castle` | `castle` |
| 11 | `m11` | `Módulo 11: Repertorio progresivo: 40 lecciones de entonación` | `Module 11: Progressive repertoire: 40 singing studies` | 42 | 124 | 11 | `stage` 🎭 `El teatro de las canciones` / `The song theatre` | `El escenario de las canciones` / `The song stage` | `stage` |
| 12 | `m12` | `Módulo 12: Dictados, integración y evaluación final` | `Module 12: Dictation, integration and final assessment` | 9 | 25 | 12 | `detective` 🔎 `Detectives del sonido` / `Sound detectives` | `La misión del oído` / `The listening mission` | `ear` |

### 3.3 Complete class list (sidebar order), ES / EN, with activities

**Módulo 1: Elementos de la notación musical** / **Module 1: Elements of musical notation** — section `local-solfeo-kids-m01`, 7 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m01-c01` | `1.1 · Origen y nombres de las notas` | `1.1 · Origins and note names` | `VEQ` | 5 (+2 = 7) | 4 | 3 |  | `history` |
| 02 | `m01-c02` | `1.2 · Pentagrama, líneas y espacios` | `1.2 · The staff, lines and spaces` | `VEQ` | 1 (+3 = 4) | 1 | 2 |  | `staff` |
| 03 | `m01-c03` | `1.3 · Clave de Sol y ubicación de las notas` | `1.3 · Treble clef and note positions` | `VEQ` | 2 (+4 = 6) | 3 | 6 |  | `key` |
| 04 | `m01-c04` | `1.4 · Líneas adicionales y registros` | `1.4 · Ledger lines and registers` | `VEQ` | 1 (+2 = 3) | 3 | 6 |  | `staff` |
| 05 | `m01-c05` | `1.5 · Figuras musicales y silencios` | `1.5 · Note values and rests` | `VEQ` | 1 (+4 = 5) | 5 | 6 |  | `rest` |
| 06 | `m01-c06` | `1.6 · Relaciones de duración` | `1.6 · Duration relationships` | `VEQ` | 1 (+2 = 3) | 4 | 6 |  | `clock` |
| 07 | `m01-c08` | `Examen final · Módulo 1` | `Final exam · Module 1` | `Q` | — | — | 15 |  | `achievements` |

**Módulo 2: Pulso, compás y lectura inicial** / **Module 2: Pulse, meter and first readings** — section `local-solfeo-kids-m02`, 8 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m02-c01` | `2.1 · Pulso, ritmo y tempo` | `2.1 · Beat, rhythm and tempo` | `VEQ` | 1 (+2 = 3) | 3 | 6 |  | `clock` |
| 02 | `m02-c02` | `2.2 · Cifra de compás y líneas divisorias` | `2.2 · Time signatures and barlines` | `VEQ` | 4 (+2 = 6) | 7 | 5 |  | `staff` |
| 03 | `m02-c03` | `2.3 · Unidad de compás, tiempo y subdivisión` | `2.3 · Measure unit, beat unit and subdivision` | `VEQ` | 2 (+2 = 4) | 6 | 6 |  | `conduct` / EN `playSense` |
| 04 | `m02-c06` | `2.4 · Marcación de compases: 2/4, 3/4 y 4/4` | `2.4 · Conducting meters: 2/4, 3/4 and 4/4` | `VEQ` | 4 (+2 = 6) | 2 (tab 2: 11 rp) | 10 | includeManualPractice | `conduct` |
| 05 | `m02-c04` | `2.5 · Lectura de redondas en 4/4` | `2.5 · Reading whole notes in 4/4` | `VEQ` | 1 (+2 = 3) | 4 | 6 |  | `music` |
| 06 | `m02-c05` | `2.6 · Blancas, negras y silencios` | `2.6 · Half notes, quarter notes and rests` | `VEQ` | 7 (+2 = 9) | 4 | 4 | practicePerTab | `rest` |
| 07 | `m02-c07` | `2.7 · Combinaciones progresivas de entonaciones y figuras` | `2.7 · Progressive combinations of pitches and note values` | `VEQ` | 7 (+2 = 9) | 1 (3 rp) | 8 |  | `stage` / EN `mountain` |
| 08 | `m02-c10` | `Examen final · Módulo 2` | `Final exam · Module 2` | `Q` | — | — | 15 |  | `achievements` |

**Módulo 3: Alturas, tonos e intervalos** / **Module 3: Pitch, tones and intervals** — section `local-solfeo-kids-m03`, 12 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m03-c01` | `3.1 · Tono y semitono` | `3.1 · Whole steps and half steps` | `VEQ` | 2 (+2 = 4) | 3 | 10 | practicePerTab | `journey` / EN `music` |
| 02 | `m03-c02` | `3.2 · Armadura de clave y alteraciones accidentales` | `3.2 · Key signatures and accidentals` | `VEQ` | 5 (+2 = 7) | 8 | 20 | practicePerTab | `key` / EN `lab` |
| 03 | `m03-c14` | `3.3 · Escala cromática` | `3.3 · Chromatic scale` | `V` | 1 (+2 = 3) | 0 | — | sharedPlaybackControls, lessonOnly | `stairs` |
| 04 | `m03-c03` | `3.4 · Intervalos musicales y sus características` | `3.4 · Musical intervals and their characteristics` | `VEQ` | 9 (+2 = 11) | 8 | 20 | practicePerTab | `mountain` |
| 05 | `m03-c13` | `3.5 · Intervalo de primera` | `3.5 · Prime interval` | `V` | 1 (+2 = 3) | 0 | — | lessonOnly | `mountain` |
| 06 | `m03-c04` | `3.6 · Segundas` | `3.6 · Seconds` | `VEQ` | 4 (+2 = 6) | 1 (4 rp) | 6 (2b+4p) |  | `mountain` |
| 07 | `m03-c05` | `3.7 · Terceras` | `3.7 · Thirds` | `VEQ` | 13 (+2 = 15) | 1 (7 rp) | 6 (2b+4p) |  | `mountain` |
| 08 | `m03-c06` | `3.8 · Cuartas` | `3.8 · Fourths` | `VEQ` | 7 (+2 = 9) | 1 (3 rp) | 6 (2b+4p) |  | `mountain` |
| 09 | `m03-c07` | `3.9 · Quintas` | `3.9 · Fifths` | `VEQ` | 7 (+2 = 9) | 1 (3 rp) | 6 (2b+4p) |  | `mountain` |
| 10 | `m03-c08` | `3.10 · Sextas` | `3.10 · Sixths` | `VEQ` | 8 (+2 = 10) | 1 (3 rp) | 6 (2b+4p) |  | `mountain` |
| 11 | `m03-c09` | `3.11 · Séptimas y octavas` | `3.11 · Sevenths and octaves` | `VEQ` | 8 (+2 = 10) | 1 (2 rp) | 6 (2b+4p) |  | `mountain` |
| 12 | `m03-c10` | `Examen final · Módulo 3` | `Final exam · Module 3` | `Q` | — | — | 15 | independentQuestions | `achievements` |

**Módulo 4: Escalas, tonalidad y arpegios** / **Module 4: Scales, tonality and arpeggios** — section `local-solfeo-kids-m05`, 16 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m05-c01` | `4.1 · Do mayor, La menor, tríadas y arpegios` | `4.1 · C major, A minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 02 | `m05-c20` | `4.2 · Sol mayor, Mi menor, tríadas y arpegios` | `4.2 · G major, E minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 03 | `m05-c21` | `4.3 · Re mayor, Si menor, tríadas y arpegios` | `4.3 · D major, B minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 04 | `m05-c22` | `4.4 · La mayor, Fa♯ menor, tríadas y arpegios` | `4.4 · A major, F♯ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 05 | `m05-c23` | `4.5 · Mi mayor, Do♯ menor, tríadas y arpegios` | `4.5 · E major, C♯ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 06 | `m05-c24` | `4.6 · Si mayor, Sol♯ menor, tríadas y arpegios` | `4.6 · B major, G♯ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 07 | `m05-c25` | `4.7 · Fa♯ mayor, Re♯ menor, tríadas y arpegios` | `4.7 · F♯ major, D♯ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 08 | `m05-c26` | `4.8 · Do♯ mayor, La♯ menor, tríadas y arpegios` | `4.8 · C♯ major, A♯ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 09 | `m05-c27` | `4.9 · Fa mayor, Re menor, tríadas y arpegios` | `4.9 · F major, D minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 10 | `m05-c28` | `4.10 · Si♭ mayor, Sol menor, tríadas y arpegios` | `4.10 · B♭ major, G minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 11 | `m05-c29` | `4.11 · Mi♭ mayor, Do menor, tríadas y arpegios` | `4.11 · E♭ major, C minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 12 | `m05-c30` | `4.12 · La♭ mayor, Fa menor, tríadas y arpegios` | `4.12 · A♭ major, F minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 13 | `m05-c31` | `4.13 · Re♭ mayor, Si♭ menor, tríadas y arpegios` | `4.13 · D♭ major, B♭ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 14 | `m05-c32` | `4.14 · Sol♭ mayor, Mi♭ menor, tríadas y arpegios` | `4.14 · G♭ major, E♭ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 15 | `m05-c33` | `4.15 · Do♭ mayor, La♭ menor, tríadas y arpegios` | `4.15 · C♭ major, A♭ minor, triads and arpeggios` | `VEEEEEEQ` | 7 (+2 = 9) | 6 | 8 (8b+0p) | practicePerTab, sharedPlaybackControls | `stairs` |
| 16 | `m05-c07` | `Examen final · Módulo 4` | `Final exam · Module 4` | `Q` | — | — | 20 | independentQuestions, assessmentIntroduction | `achievements` |

**Módulo 5: Subdivisión y organización rítmica** / **Module 5: Subdivision and rhythmic organization** — section `local-solfeo-kids-m04`, 8 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m04-c02` | `5.1 · Puntillo y ligadura de prolongación` | `5.1 · Augmentation dots and ties` | `VEQ` | 10 (+2 = 12) | 6 | 12 | practicePerTab, replaceLegacyQuiz | `playSense` / EN `journey` |
| 02 | `m04-c03` | `5.2 · Síncopa, contratiempo y anacrusa` | `5.2 · Syncopation, offbeats and pickups` | `VEQ` | 5 (+2 = 7) | 1 (3 rp) | 6 (2b+4p) |  | `playSense` |
| 03 | `m04-c04` | `5.3 · Compases simples y compuestos` | `5.3 · Simple and compound meters` | `VEQ` | 9 (+2 = 11) | 1 (9 rp) | 6 (2b+4p) |  | `journey` / EN `conduct` |
| 04 | `m04-c05` | `5.4 · Compases de agrupación desigual` | `5.4 · Meters with unequal groupings` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `journey` / EN `conduct` |
| 05 | `m04-c06` | `5.5 · Dosillo, tresillo y cuatrosillo` | `5.5 · Duplets, triplets and quadruplets` | `VEQ` | 4 (+2 = 6) | 1 (4 rp) | 6 (2b+4p) |  | `playSense` |
| 06 | `m04-c07` | `5.6 · Quintillo, seisillo y septillo` | `5.6 · Quintuplets, sextuplets and septuplets` | `VEQ` | 7 (+2 = 9) | 1 (5 rp) | 6 (2b+4p) |  | `playSense` |
| 07 | `m04-c08` | `5.7 · Octosillo y novesillo` | `5.7 · Octuplets and nonuplets` | `VEQ` | 2 (+2 = 4) | 1 (3 rp) | 6 (2b+4p) |  | `journey` |
| 08 | `m04-c09` | `Examen final · Módulo 5` | `Final exam · Module 5` | `Q` | — | — | 10 |  | `achievements` |

**Módulo 6: Lectura tonal progresiva** / **Module 6: Progressive tonal reading** — section `local-solfeo-kids-m06`, 32 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m06-c01` | `6.1 · Procedimiento de lectura tonal` | `6.1 · Tonal reading procedure` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `browseCourses` |
| 02 | `m06-c02` | `6.2 · Do mayor` | `6.2 · C major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 03 | `m06-c03` | `6.3 · La menor` | `6.3 · A minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 04 | `m06-c04` | `6.4 · Sol mayor` | `6.4 · G major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 05 | `m06-c05` | `6.5 · Mi menor` | `6.5 · E minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 06 | `m06-c06` | `6.6 · Fa mayor` | `6.6 · F major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 07 | `m06-c07` | `6.7 · Re menor` | `6.7 · D minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 08 | `m06-c08` | `6.8 · Re mayor` | `6.8 · D major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 09 | `m06-c09` | `6.9 · Si menor` | `6.9 · B minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 10 | `m06-c10` | `6.10 · Si bemol mayor` | `6.10 · B flat major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `lab` |
| 11 | `m06-c11` | `6.11 · Sol menor` | `6.11 · G minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 12 | `m06-c12` | `6.12 · La mayor` | `6.12 · A major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 13 | `m06-c13` | `6.13 · Fa sostenido menor` | `6.13 · F sharp minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `lab` |
| 14 | `m06-c14` | `6.14 · Mi bemol mayor` | `6.14 · E flat major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `lab` |
| 15 | `m06-c15` | `6.15 · Do menor` | `6.15 · C minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 16 | `m06-c16` | `6.16 · Mi mayor` | `6.16 · E major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 17 | `m06-c17` | `6.17 · Do sostenido menor` | `6.17 · C sharp minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 18 | `m06-c18` | `6.18 · La bemol mayor` | `6.18 · A flat major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 19 | `m06-c19` | `6.19 · Fa menor` | `6.19 · F minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `browseCourses` |
| 20 | `m06-c20` | `6.20 · Si mayor` | `6.20 · B major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `browseCourses` |
| 21 | `m06-c21` | `6.21 · Sol sostenido menor` | `6.21 · G sharp minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 22 | `m06-c22` | `6.22 · Re bemol mayor` | `6.22 · D flat major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 23 | `m06-c23` | `6.23 · Si bemol menor` | `6.23 · B flat minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 24 | `m06-c24` | `6.24 · Fa sostenido mayor` | `6.24 · F sharp major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 25 | `m06-c25` | `6.25 · Re sostenido menor` | `6.25 · D sharp minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 26 | `m06-c26` | `6.26 · Sol bemol mayor` | `6.26 · G flat major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 27 | `m06-c27` | `6.27 · Mi bemol menor` | `6.27 · E flat minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 28 | `m06-c28` | `6.28 · Do sostenido mayor` | `6.28 · C sharp major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 29 | `m06-c29` | `6.29 · La sostenido menor` | `6.29 · A sharp minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 30 | `m06-c30` | `6.30 · Do bemol mayor` | `6.30 · C flat major` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 31 | `m06-c31` | `6.31 · La bemol menor` | `6.31 · A flat minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 2 (2b+0p) |  | `lab` |
| 32 | `m06-c32` | `Examen final · Módulo 6` | `Final exam · Module 6` | `Q` | — | — | 10 |  | `achievements` |

**Módulo 7: Cromatismo y modulación** / **Module 7: Chromaticism and modulation** — section `local-solfeo-kids-m07`, 3 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m07-c01` | `7.1 · Escala cromática` | `7.1 · The chromatic scale` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `stairs` |
| 02 | `m07-c02` | `7.2 · Lectura y escritura integradas` | `7.2 · Integrated reading and writing` | `VEQ` | 7 (+2 = 9) | 1 (4 rp) | 6 (2b+4p) |  | `writing` |
| 03 | `m07-c03` | `Examen final · Módulo 7` | `Final exam · Module 7` | `Q` | — | — | 10 |  | `achievements` |

**Módulo 8: Expresión, articulación y agógica** / **Module 8: Expression, articulation and tempo** — section `local-solfeo-kids-m08`, 7 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m08-c01` | `8.1 · Dinámica y matices` | `8.1 · Dynamics and dynamic levels` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `forest` |
| 02 | `m08-c02` | `8.2 · Acentos e intensidad puntual` | `8.2 · Accents and momentary intensity` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `forest` |
| 03 | `m08-c03` | `8.3 · Tempo y agógica` | `8.3 · Tempo and agogic expression` | `VEQ` | 3 (+2 = 5) | 1 (3 rp) | 6 (2b+4p) |  | `clock` |
| 04 | `m08-c04` | `8.4 · Legato, staccato y portato` | `8.4 · Legato, staccato and portato` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `forest` |
| 05 | `m08-c05` | `8.5 · Fraseo, respiración y suspensión` | `8.5 · Phrasing, breathing and suspension` | `VEQ` | 3 (+2 = 5) | 1 (1 rp) | 6 (2b+4p) |  | `forest` |
| 06 | `m08-c06` | `8.6 · Ornamentos` | `8.6 · Ornaments` | `VEQ` | 5 (+2 = 7) | 1 (3 rp) | 6 (2b+4p) |  | `music` |
| 07 | `m08-c07` | `Examen final · Módulo 8` | `Final exam · Module 8` | `Q` | — | — | 10 |  | `achievements` |

**Módulo 9: Repeticiones y recorrido musical** / **Module 9: Repeats and musical navigation** — section `local-solfeo-kids-m09`, 6 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m09-c01` | `9.1 · Barras y signos de repetición` | `9.1 · Barlines and repeat signs` | `VEQ` | 3 (+2 = 5) | 1 (2 rp) | 7 (2b+4p+1t) |  | `trail` / EN `staff` |
| 02 | `m09-c02` | `9.2 · Da capo, dal segno, Fine y Coda` | `9.2 · Da capo, dal segno, Fine and Coda` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `trail` |
| 03 | `m09-c03` | `9.3 · Recorridos con Fine y Coda` | `9.3 · Routes with Fine and Coda` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `trail` |
| 04 | `m09-c04` | `9.4 · Repetición abreviada y trémolo` | `9.4 · Abbreviated repetition and tremolo` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `trail` |
| 05 | `m09-c05` | `9.5 · Redoble y duración escrita` | `9.5 · Rolls and written duration` | `VEQ` | 1 (+2 = 3) | 1 (3 rp) | 7 (2b+4p+1t) |  | `clock` |
| 06 | `m09-c06` | `Examen final · Módulo 9` | `Final exam · Module 9` | `Q` | — | — | 10 |  | `achievements` |

**Módulo 10: Claves y lectura a dos voces** / **Module 10: Clefs and two-part reading** — section `local-solfeo-kids-m10`, 6 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m10-c01` | `10.1 · Clave de Fa en cuarta línea` | `10.1 · Bass clef on the fourth line` | `VEQ` | 5 (+2 = 7) | 1 (1 rp) | 6 (2b+4p) |  | `key` |
| 02 | `m10-c02` | `10.2 · Claves de Do` | `10.2 · C clefs` | `VEQ` | 2 (+2 = 4) | 1 (1 rp) | 7 (2b+4p+1t) |  | `key` |
| 03 | `m10-c03` | `10.3 · Registro y do central` | `10.3 · Register and middle C` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `mountain` |
| 04 | `m10-c04` | `10.4 · Sistema de dos pentagramas` | `10.4 · The grand staff` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `staff` |
| 05 | `m10-c05` | `10.5 · Lectura simultánea y ejercicio final` | `10.5 · Simultaneous reading and final exercise` | `VEQ` | 20 (+2 = 22) | 1 (3 rp) | 7 (2b+4p+1t) |  | `browseCourses` |
| 06 | `m10-c06` | `Examen final · Módulo 10` | `Final exam · Module 10` | `Q` | — | — | 10 |  | `achievements` |

**Módulo 11: Repertorio progresivo: 40 lecciones de entonación** / **Module 11: Progressive repertoire: 40 singing studies** — section `local-solfeo-kids-m11`, 42 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m11-c01` | `Repertorio progresivo de solfeo y entonación` | `Progressive solfege and singing repertoire` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `stage` |
| 02 | `m11-c02` | `Lección 01 · Lectura conjunta en Do` | `Lesson 01 · Stepwise reading in C` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `browseCourses` |
| 03 | `m11-c03` | `Lección 02 · Blancas y dirección melódica` | `Lesson 02 · Half notes and melodic direction` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `music` |
| 04 | `m11-c04` | `Lección 03 · Organización ternaria` | `Lesson 03 · Triple organization` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `conduct` / EN `journey` |
| 05 | `m11-c05` | `Lección 04 · Silencios y continuidad` | `Lesson 04 · Rests and continuity` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `rest` |
| 06 | `m11-c06` | `Lección 05 · Terceras preparadas` | `Lesson 05 · Prepared thirds` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `mountain` |
| 07 | `m11-c07` | `Lección 06 · Subdivisión binaria` | `Lesson 06 · Binary subdivision` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `conduct` |
| 08 | `m11-c08` | `Lección 07 · Puntillo y compensación rítmica` | `Lesson 07 · Dots and rhythmic compensation` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `playSense` |
| 09 | `m11-c09` | `Lección 08 · Síncopa y apoyo métrico` | `Lesson 08 · Syncopation and metric emphasis` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `playSense` / EN `conduct` |
| 10 | `m11-c10` | `Lección 09 · Entonación en Sol mayor` | `Lesson 09 · Singing in G major` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `stage` |
| 11 | `m11-c11` | `Lección 10 · Entonación en Fa mayor` | `Lesson 10 · Singing in F major` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `stage` |
| 12 | `m11-c12` | `Lección 11 · La menor y sensible` | `Lesson 11 · A minor and the leading tone` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `browseCourses` |
| 13 | `m11-c13` | `Lección 12 · Re menor y fraseo` | `Lesson 12 · D minor and phrasing` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `forest` |
| 14 | `m11-c14` | `Lección 13 · Re mayor y dominante` | `Lesson 13 · D major and the dominant` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `browseCourses` |
| 15 | `m11-c15` | `Lección 14 · Si bemol mayor y matices` | `Lesson 14 · B flat major and dynamics` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `lab` |
| 16 | `m11-c16` | `Lección 15 · Subdivisión ternaria en Sol` | `Lesson 15 · Ternary subdivision in G` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `conduct` |
| 17 | `m11-c17` | `Lección 16 · Mi menor y contraste agógico` | `Lesson 16 · E minor and agogic contrast` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `browseCourses` / EN `clock` |
| 18 | `m11-c18` | `Lección 17 · Cromatismo y becuadro` | `Lesson 17 · Chromaticism and the natural sign` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `lab` |
| 19 | `m11-c19` | `Lección 18 · Tresillos y quintillos` | `Lesson 18 · Triplets and quintuplets` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `playSense` |
| 20 | `m11-c20` | `Lección 19 · Repeticiones y finales alternativos` | `Lesson 19 · Repeats and alternative endings` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `trail` |
| 21 | `m11-c21` | `Lección 20 · Estudio de integración en Do` | `Lesson 20 · Integration study in C` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `journey` |
| 22 | `m11-c22` | `Lección 21 · Paseo en Re` | `Lesson 21 · Walk in D` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `journey` |
| 23 | `m11-c23` | `Lección 22 · Vals en Si bemol` | `Lesson 22 · Waltz in B flat` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `lab` |
| 24 | `m11-c24` | `Lección 23 · Balanceo en Fa` | `Lesson 23 · Swaying in F` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `journey` |
| 25 | `m11-c25` | `Lección 24 · Respuesta en La menor` | `Lesson 24 · Response in A minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 26 | `m11-c26` | `Lección 25 · Diálogo en La` | `Lesson 25 · Dialogue in A` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `journey` |
| 27 | `m11-c27` | `Lección 26 · Canto en Sol menor` | `Lesson 26 · Song in G minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `stage` |
| 28 | `m11-c28` | `Lección 27 · Eco en Mi bemol` | `Lesson 27 · Echo in E flat` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `lab` |
| 29 | `m11-c29` | `Lección 28 · Línea en Mi` | `Lesson 28 · Line in E` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `journey` |
| 30 | `m11-c30` | `Lección 29 · Ligaduras en Re menor` | `Lesson 29 · Ties in D minor` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `browseCourses` |
| 31 | `m11-c31` | `Lección 30 · Vals en La bemol` | `Lesson 30 · Waltz in A flat` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `lab` |
| 32 | `m11-c32` | `Lección 31 · Cuatro dentro de tres` | `Lesson 31 · Four within three` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `journey` |
| 33 | `m11-c33` | `Lección 32 · Cinco dentro del pulso` | `Lesson 32 · Five within the beat` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `clock` / EN `journey` |
| 34 | `m11-c34` | `Lección 33 · Seis en movimiento` | `Lesson 33 · Six in motion` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `journey` |
| 35 | `m11-c35` | `Lección 34 · Retorno en Fa` | `Lesson 34 · Return in F` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `journey` |
| 36 | `m11-c36` | `Lección 35 · Dos finales en Re` | `Lesson 35 · Two endings in D` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `trail` |
| 37 | `m11-c37` | `Lección 36 · Capricho en Sol menor` | `Lesson 36 · Caprice in G minor` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `browseCourses` |
| 38 | `m11-c38` | `Lección 37 · Scherzo en La` | `Lesson 37 · Scherzo in A` | `VEQ` | 2 (+2 = 4) | 1 (2 rp) | 6 (2b+4p) |  | `journey` |
| 39 | `m11-c39` | `Lección 38 · Vals cromático en Mi bemol` | `Lesson 38 · Chromatic waltz in E flat` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `lab` |
| 40 | `m11-c40` | `Lección 39 · Giga en Mi menor` | `Lesson 39 · Gigue in E minor` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `browseCourses` |
| 41 | `m11-c41` | `Lección 40 · Final en Re` | `Lesson 40 · Finale in D` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 2 (2b+0p) |  | `journey` |
| 42 | `m11-c42` | `Examen final · Módulo 11` | `Final exam · Module 11` | `Q` | — | — | 10 |  | `achievements` |

**Módulo 12: Dictados, integración y evaluación final** / **Module 12: Dictation, integration and final assessment** — section `local-solfeo-kids-m12`, 9 classes

| # | id | Título ES | Title EN | items | pages | Ej. tabs | quiz Qs | flags | kids tile |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `m12-c01` | `Modelo de dictado y comprobación` | `Dictation model and checking` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `ear` |
| 02 | `m12-c02` | `Dictado 1: Valores básicos` | `Dictation 1: Basic values` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `ear` |
| 03 | `m12-c03` | `Dictado 2: Corcheas y terceras` | `Dictation 2: Eighth notes and thirds` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `mountain` |
| 04 | `m12-c04` | `Dictado 3: Ligadura y silencio` | `Dictation 3: Tie and rest` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `rest` |
| 05 | `m12-c05` | `Dictado 4: Semicorcheas` | `Dictation 4: Sixteenth notes` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `ear` |
| 06 | `m12-c06` | `Dictado 5: Tresillo y puntillo` | `Dictation 5: Triplet and dot` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `ear` |
| 07 | `m12-c07` | `Dictado 6: Alteraciones accidentales` | `Dictation 6: Accidentals` | `VEQ` | 1 (+2 = 3) | 1 (1 rp) | 6 (2b+4p) |  | `lab` |
| 08 | `m12-c08` | `Integración y evaluación: preparación` | `Integration and assessment: preparation` | `VEQ` | 1 (+2 = 3) | 1 (6 rp) | 6 (2b+4p) |  | `achievements` |
| 09 | `m12-c09` | `Examen final · Módulo 12` | `Final exam · Module 12` | `Q` | ? | ? | ? | BOOK FILE IS AN ARRAY (see 3.9) | `achievements` |

Legend for 3.3: **items** = `item_type` sequence in `structure.json` (V `VIDEO`, E `EXERCISE`, Q `QUIZ`). **pages** = lesson content pages `(+ cover/closing/history pages = Y of the page indicator)`. **Ej. tabs** = number of `Ejercicio`/`Exercise` tabs; `(n rp)` = routine pages inside the single tab. **quiz Qs** = questions shown in the Quiz tab / exam; `(xb+yp+zt)` = book + stored practice + transferred questions before de-duplication. **kids tile** = pictogram name of the sidebar tile in kids mode (differs per language when the regex matches different words). Tile pictures (`components/learning-mode/art.tsx:9-42`): `achievements` Trophy, `history` History, `staff` ListMusic, `key` KeyRound, `rest` custom drawing (round cream face `#fff2d6` with a peach hand/finger shape in front, no smile below — `art.tsx:39`, `:44`), `writing` Pencil, `clock` Clock3, `conduct` Hand, `mountain` Mountain, `stairs` custom stairs, `lab` FlaskConical, `trail` Route, `forest` Trees, `ear` Ear, `stage` Theater, `playSense` custom drum, `music` two eighth notes (default drawing), `browseCourses` open book, `journey` Compass, `garden` Flower2, `train` TrainFront, `castle` Castle, `workshop` Hammer. Every tile is a 64×64 rounded square (pastel fill, white 2px stroke, soft drop shadow) with the lucide pictogram in dark blue `#293a59` and a two-dot-and-smile face under it (`art.tsx:25-46`).

### 3.4 How one class turns into tabs (what "activities" a class has)
- Every non-exam class renders `FirstSolfeoDocumentLesson` (`components/solfeo-kids/kids-course-experience.tsx:82`). Tabs are built at `components/solfeo/first-document-lesson.tsx:64`: `Lección`/`Lesson`, then `Ejercicio`/`Exercise` (suffix ` 1…n` only when n > 1), then `Quiz`. `lessonOnly` books show only `Lección`.
- Tab row: `nav aria-label` `Elementos de la clase`/`Class elements`, lucide `BookOpen` for Lesson and Exercise, `ListChecks` for Quiz (`:112-114`), equal-width columns, 3 columns on mobile (`components/solfeo/lesson-header.tsx:23`).
- The outline's item sequence does not decide the visible tabs. Examples: `3.2` and `3.4` are `VEQ` in the outline but show `Lección` + `Ejercicio 1…8` + `Quiz` (10 tabs); `2.2` shows 9 tabs; Module 4 lessons (`VEEEEEEQ`) show 8 tabs; most classes show 3.
- The `VIDEO` item of a Solfeo class is the paged document lesson — there is no video player in Solfeo classes (component comment at `first-document-lesson.tsx:53`).
- Page indicator `Página X / Y` / `Page X / Y` opens a jump menu (`components/solfeo/lesson-page-menu.tsx:6-8`, aria `Elegir página`/`Choose page`, menu aria `Ir a una página`/`Go to a page`). Menu titles: `Presentación`/`Introduction`, optional history pages, the content page titles, `Cierre de la lección`/`Lesson conclusion` (`lib/solfeo/lesson-page-titles.ts:2-7`). History pages: 1.2 `Historia del pentagrama`/`History of the staff`; 1.3 `Historia de las claves`/`History of clefs` + `Octavas y referencias del piano`/`Octaves and piano references`; 1.5 `Origen de las figuras musicales`/`Origins of note values` + `Evolución de la escritura rítmica`/`Evolution of rhythmic notation`.
- Page buttons: `Página anterior`/`Previous page`, `Página siguiente`/`Next page`; on the first page `Anterior`/`Previous` (links to the previous class, or for the first class of the course to `Inicio del módulo`/`Module welcome`, `:108`, `:134`); on the last page `Siguiente: ejercicio`/`Next: exercise` or, for lesson-only classes, `Siguiente clase`/`Next lesson` (`:136`).
- Classic cover/closing card (kids replace it, section 6): label `SOLFEO APLICADO · CLASE {m}.{n}`/`APPLIED SOLFEGE · LESSON {m}.{n}`, instructor `Raffy Pérez`, detail `Lee, escucha y comprende. Avanza una página a la vez, a tu ritmo.`/`Read, listen and understand. Turn one page at a time, at your own pace.`, pills `Escucha`·`Lectura`·`Precisión` / `Listen`·`Read`·`Precision`, button `Empezar lección`/`Start lesson`; closing title rotates `¡Bien hecho!`, `¡Sigues progresando!`, `¡Un paso más!` (EN always `Well done!`), label `LECCIÓN COMPLETADA`/`LESSON COMPLETE`, detail `Terminaste la explicación. Continúa al ejercicio para aplicar lo aprendido.`/`You have completed the lesson. Continue to the exercise to apply what you have learned.` (lesson-only: `Terminaste la lección. Puedes repasar sus páginas o continuar a la siguiente clase.`/`You have completed the lesson. Review its pages or continue to the next class.`), button `Ir al ejercicio`/`Go to exercise` or `Siguiente clase`/`Next lesson` — all at `:131`.
- Exercise count rule (`:63`): `book.practice.length` when the book has `practicePerTab`; otherwise the number of authored/coded routine components (+1 with `includeManualPractice`); otherwise 1 tab holding all routine pages (`ManualPractice`, `:155`).
- Authored routine titles (the content of the numbered Exercise tabs), `local-artifacts/solfeo-course/activities.json`:
  - 1.1: `Conoce cada sonido`/`Meet each sound`; `Sonidos que suben`/`Sounds going up`; `Sonidos que bajan`/`Sounds going down`; `Un recorrido diferente`/`A different journey`
  - 1.2: `Dibuja, señala y colorea el pentagrama`/`Draw, mark and color the staff`
  - 1.3: `Traza la clave de Sol`/`Trace the treble clef`; `Ubica las referencias`/`Place reference notes`; `Lee y escribe las notas`/`Read and write notes`
  - 1.4: `Líneas adicionales inferiores`/`Lower ledger lines`; `Líneas adicionales superiores`/`Upper ledger lines`; `Notas y registros`/`Notes and registers`
  - 1.5: `Redonda y blanca`/`Whole and half notes`; `Negra y corchea`/`Quarter and eighth notes`; `Semicorchea y fusa`/`Sixteenth and thirty-second notes`; `Semifusa`/`Sixty-fourth note`; `Garrapatea y semigarrapatea`/`128th and 256th notes`
  - 1.6: `Una redonda y dos blancas`/`One whole and two halves`; `Una negra y dos corcheas`/`One quarter and two eighths`; `Escritura: redonda a semicorchea`/`Writing: whole to sixteenth notes`; `Escritura: fusa a semigarrapatea`/`Writing: thirty-second to 256th notes`
  - 2.2: `Construye cuatro compases de 2/4`/`Build four measures in 2/4`; `Combina figuras en 3/4`/`Combine note values in 3/4`; `Ocho compases de 4/4`/`Eight measures in 4/4`; `La corchea como referencia: 4/8`/`The eighth-note reference: 4/8`; `La redonda como referencia: 4/1`/`The whole-note reference: 4/1`; `Traza cinco compases y su cierre`/`Trace five measures and their ending`; `Ocho compases en dos pentagramas`/`Eight measures on two staves`
  - 2.4: `Marca y traza los compases`/`Conduct and trace the meters` (+ a second tab with the manual practice)
  - 2.1 (coded, `components/solfeo/pulse-practice.tsx:57-70`): three routines; the first opens with a start card `Conserva el pulso`/`Keep the beat`, label `Ejercicio 1 · Palmadas`/`Exercise 1 · Clapping`, pills `4/4`, `♩ = 80`, `8 compases`/`8 measures`, button `Comenzar`/`Start`
  - 2.3 (coded, `lib/solfeo/metric-unit-routines.ts:23-37`): six routines — `Sostén y divide el pulso · Transforma sin cambiar la duración`/`Hold and divide the beat · Transform without changing duration`; `El taller del puntillo`/`The dot workshop`; `El puntillo: desglosa y completa`/`Dotted notes: split and complete`; `El compás de 6/8 y su comparación con 3/4`/`6/8 and its comparison with 3/4`; `Traza las unidades y completa compases`/`Trace the units and complete measures`; `Reúne y separa los tiempos de 6/8 · Tu taller de compases`/`Join and divide the beats of 6/8 · Your measure workshop`
  - 2.5 (coded, `lib/solfeo/reading-sing-routines.ts:3`): `Paso a paso: sube y regresa`/`Step by step: up and back`; `Saltos de tercera`/`Leaps of a third`; `Pregunta y respuesta musical`/`Musical call and response`; `Combina pasos y saltos`/`Combine steps and leaps`
- Fallback texts inside tabs (`:155`): after the manual practice `Práctica completada.`/`Practice complete.` with `Continuar al quiz`/`Continue to quiz` (or `Volver a la lección`/`Return to lesson`) and `Repetir práctica`/`Repeat practice`; a Quiz tab with no questions shows `Los quizzes se incorporarán más adelante.`/`Quizzes will be added later.` + `Volver a la lección`/`Return to lesson`. With the committed data no lesson class resolves to zero quiz questions (table 3.3), so this empty-quiz card is a fallback only.
- Question types present in the Solfeo question stores: `multiple_choice`, `audio_choice`, `ordering_sequence`, `matching_pairs`, `text_answer`, `audio`, `true_false`, `fill_in_blank`.
- Under the first frame of every class: local comments block `LocalLessonCommunity` (`:161`).

### 3.5 Module welcome pages (not classes, not in the class list)
- One per module at `?module=<sectionId>`; reached from the sidebar module title, the mobile sheet link, the course detail page start button when nothing was visited (`local-course-details.tsx:21`), and `Anterior` on the first class of the course.
- Kids → `ModuleWelcome`; classic → `ClassicModuleWelcome` (`kids-course-experience.tsx:79`). Sidebar: no class row active; the module block is highlighted with `Estás aquí`/`You are here`.
- The number and theme come from `book.module` of the module's first class, not from the position (`local-course-page.tsx:21`, `kids-course-experience.tsx:74`, `:79`). By code inspection this produces a visible mismatch for the two swapped modules: displayed **Módulo 4** shows kids label `SOLFEO INFANTIL APLICADO · BIENVENIDA AL MÓDULO 5` (`module-welcome.tsx:47`) and classic eyebrow `SOLFEO APLICADO · CAPÍTULO 05` with dot 5 of 12 lit (`classic-module-welcome.tsx:31`, `:35`); displayed **Módulo 5** shows `… MÓDULO 4` / `CAPÍTULO 04`. The `<h1>` and the card title still print `Módulo 4: …` / `Módulo 5: …`.
- Classic welcome strings (`components/solfeo/classic-module-welcome.tsx:31-49`): eyebrow `SOLFEO APLICADO · CAPÍTULO NN`/`APPLIED SOLFEGE · CHAPTER NN`; button `Comenzar este módulo`/`Begin this module` + first class title; `El recorrido de este módulo`/`This module’s journey` + `{n} clases`/`{n} lessons` + numbered list of class titles; module 1 only: `Presentación del manual y método de estudio`/`Manual introduction and study method`; bottom navigation centre `Presentación del módulo`/`Module overview`. Tag lines by `book.module` (`components/solfeo/module-chapter-art.tsx:4-15`): 1 `Signos que dan forma al sonido`/`Symbols that shape sound`; 2 `Un pulso. Muchas formas de hacer música.`/`One pulse. Many ways to make music.`; 3 `Escucha la distancia entre los sonidos.`/`Hear the distance between sounds.`; 4 (shown for Módulo 5) `Divide el tiempo. Construye el ritmo.`/`Divide time. Build rhythm.`; 5 (shown for Módulo 4) `Descubre cómo se organizan las notas.`/`Discover how notes are organized.`; 6 `De una nota a una frase musical.`/`From a note to a musical phrase.`; 7 `Nuevos colores para el recorrido melódico.`/`New colors for the melodic journey.`; 8 `Dale intención a cada sonido.`/`Give every sound intention.`; 9 `Las señales también cuentan la música.`/`Signs tell the musical story too.`; 10 `Nuevas claves, nuevas perspectivas.`/`New clefs, new perspectives.`; 11 `Todo lo aprendido se convierte en música.`/`Everything you have learned becomes music.`; 12 `Escucha, reconoce y escribe.`/`Listen, recognize and write.`
- Kids welcome: section 6.

### 3.6 Module evaluations / exams
- Exactly one exam per module: the **last class row** of each module, titled `Examen final · Módulo N`/`Final exam · Module N`, with a single `QUIZ` item (pattern `Q`). 12 exam rows in total. It is an ordinary class row: next number in the module (`07`, `08`, `12`, `16`, `08`, `32`, `03`, `07`, `06`, `06`, `42`, `09`), `BookOpen` ring button, no badge, no lock; in kids the tile is the trophy (`achievements`).
- No separate course-wide final exam, placement test or certificate class exists in the outline; the last row of the course is `Examen final · Módulo 12`, and its `nextHref` is `/dashboard/courses` (`local-course.ts:50`).
- Rendering (`kids-course-experience.tsx:79-81`): module 1 → `ModuleOneExperience number={8}`; module 2 → `ModuleTwoExam`; others → `CourseBookExam`. All three use `LessonHeader … tabs={null}` (no Lesson/Exercise/Quiz tabs) and the bottom navigation centre label `Examen`/`Exam` (`components/solfeo/course-book-exam.tsx:18`, `module-two-exam.tsx:14`).
- Intro texts:
  - M1 (`components/solfeo/module-one-experience.tsx:11`): `15 preguntas · Responde y entrega el examen para ver tu resultado. Puedes escuchar los ejemplos las veces que necesites.` / `15 questions · Submit the exam to see your result. You may listen to the examples as often as needed.`
  - M2 (`components/solfeo/module-two-exam.tsx:12`): `15 preguntas · Pulso, tempo, compases, marcación, lectura, figuras, silencios y combinaciones melódicas. Todas tienen el mismo peso en la calificación.` / `15 questions · Pulse, tempo, meter, conducting, reading, note values, rests and melodic combinations. All questions carry equal weight.`
  - M3 (`independentQuestions`, `course-book-exam.tsx:14`): `15 preguntas independientes, una a la vez. Cada pregunta incluye su propio modelo. En los audios, cada redonda ocupa cuatro tiempos en 4/4, a 80 BPM. Puedes repetirlos y abrir la pista visual si la necesitas. Todas las preguntas tienen el mismo peso en el resultado porcentual.` / `15 independent questions, one at a time. Each question has its own model. In the audio examples, each whole note fills four beats in 4/4 at 80 BPM. Replay them or open the visual hint if needed. All questions have equal weight in the percentage score.`
  - M4 (book `assessmentIntroduction`): `20 preguntas independientes sobre tonalidades, escalas mayores y menores, tríadas y dominantes. Observa o escucha el modelo de cada pregunta cuando lo incluya. Los audios tienen cuatro pulsos de preparación y cada redonda dura cuatro tiempos, a 80 BPM. Puedes repetirlos antes de responder.` / `20 independent questions on keys, major and minor scales, triads and dominants. Look at or listen to each question’s model when provided. Audio has a four-beat count-in and each whole note lasts four beats at 80 BPM. You can replay before answering.`
  - M5–M11 (default, `course-book-exam.tsx:14`): `10 preguntas. Entrega el examen para ver tu resultado. Las respuestas evalúan comprensión; no califican automáticamente tu voz.` / `10 questions. Submit the exam to see your result. Answers assess understanding; they do not automatically grade your voice.`
- Exams of modules 5–10 show one manual page above the questions (a "case": text starting `Caso:` + a score diagram, in a bordered card, `course-book-exam.tsx:15`); exams of modules 3, 4 and 11 have no page.
- Question presentation: classic = `QuizRunner` in exam-sheet mode (`settings={{mode:'sheet'}}`) except the `independentQuestions` exams (M3, M4), which use the one-question-at-a-time mode (`course-book-exam.tsx:16`); kids = always `KidsQuiz` (`components/class-viewer/lesson-viewer/quiz-runner.tsx:64-66`).
- Appendix block `Apéndices del manual: solucionarios y referencias`/`Manual appendices: answer keys and references` with selector label `Consultar`/`Read` (`course-book-exam.tsx:17`) exists in code, but no committed book has `appendices` now, so it does not render (the pre-regression Module 12 exam had 19; see 3.9).
- `ModuleTwoCompletion` (`components/solfeo/module-two-completion.tsx`) is not a completion screen: it is a four-measure "complete 4/4" routine block (`Completa 4/4`/`Complete 4/4`, `Elige una figura`/`Choose a note value`, `Comprobar los cuatro compases`/`Check all four measures`, `Escuchar mis compases`/`Listen to my measures`). No module-completion or course-completion screen component was found for Solfeo.

### 3.7 Extremes and unusual activity sets
- Longest class title: `2.7 · Combinaciones progresivas de entonaciones y figuras` (57 characters; EN `2.7 · Progressive combinations of pitches and note values`, also 57). Next: `3.2 · Armadura de clave y alteraciones accidentales` (51). Shortest: `3.8 · Cuartas`.
- Longest module title: `Módulo 11: Repertorio progresivo: 40 lecciones de entonación` (60); longest EN: `Module 12: Dictation, integration and final assessment` (54).
- Most classes: **Módulo 11 (42)**, then Módulo 6 (32), Módulo 4 (16), Módulo 3 (12). Fewest: Módulo 7 (3: two lessons + exam).
- Outline item patterns: `VEQ` ×127; `VEEEEEEQ` ×15 (all lessons of Módulo 4); `Q` ×12 (exams); `V` ×2 — lesson-only classes `3.3 · Escala cromática` and `3.5 · Intervalo de primera` (single `Lección` tab, last page button `Siguiente clase`/`Next lesson`).
- Most tabs: `3.2` and `3.4` (10 tabs); `2.2` (9); Módulo 4 lessons and `5.1` (8); `2.3` (8); `1.5` (7).
- Most lesson pages: `10.5 · Lectura simultánea y ejercicio final` (20 content pages, indicator `/ 22`); `3.7 · Terceras` (13); `5.1` (10).
- Largest quizzes: `3.2` and `3.4` (20 questions each), `5.1` (12), `2.4` and `3.1` (10). Smallest: `1.2` (2), classes `6.17`–`6.31` and `Lección 40 · Final en Re` (2 each, no stored practice questions for those ids).
- Module 11 naming differs from every other module: first class is an untitled-number intro `Repertorio progresivo de solfeo y entonación`, then `Lección 01` … `Lección 40` (no `11.N ·` prefix). Module 12 classes also have no numeric prefix (`Modelo de dictado y comprobación`, `Dictado 1…6: …`, `Integración y evaluación: preparación`).

### 3.8 "149 classes" versus the data
- The outline files contain **156** class rows (144 lessons + 12 exams) — both `structure.json` files, and `local-artifacts/solfeo-infantil-course/manifest.json` (`"modules": 12, "classes": 156`). The student strip prints the computed value (`12 módulos · 156 clases`).
- `AGENTS.md:76`, `:121` say `149 clases`. Two tests still assert older totals: `app/actions/__tests__/local-solfeo-outline.test.ts:44`, `:61` (149) and `lib/solfeo-kids/__tests__/local-course.test.ts:13` (148). The tests were not run for this inventory; by reading they no longer match the data.

### 3.9 Id and numbering quirks (affect what is drawn)
- **Módulo 4 and Módulo 5 have swapped ids.** Displayed Módulo 4 `Escalas, tonalidad y arpegios` is section `local-solfeo-kids-m05` (classes `m05-c01`, `m05-c20…c33`, exam `m05-c07`; books carry `module: 5`, `displayModule: 4`). Displayed Módulo 5 `Subdivisión y organización rítmica` is section `…-m04` (classes `m04-c02…c08`, exam `m04-c09`; `module: 4`, `displayModule: 5`). Titles, lesson labels (`CLASE 4.1`) and exam titles use the display numbers; the kids scene theme, the welcome label and the classic chapter number use `book.module` (3.2, 3.5).
- Class ids are not sequential within modules: M1 = `c01…c06` + `c08` (exam); M2 order `c01, c02, c03, c06, c04, c05, c07, c10`; M3 order `c01, c02, c14, c03, c13, c04…c09, c10`.
- Retired ids redirect (`local-course-page.tsx:15-19`): `m01-c07` → `m01-c05`; `m04-c01` → `m04-c02`; `m05-c05` and `m05-c06` → `m05-c01`. Old `local-solfeo-…` ids in links are mapped to `local-solfeo-kids-…` (`:13`). Aliases `/dashboard/course/solfeo-infantil-aplicado` and `/solfeo-preview` redirect to `/dashboard/course/solfeo-aplicado` keeping `class`/`module` (`app/dashboard/course/solfeo-infantil-aplicado/page.tsx:2`, `app/solfeo-preview/page.tsx:2`).
- **`Examen final · Módulo 12` has a broken book file.** `local-artifacts/solfeo-course/book-audit/local-solfeo-m12-c09.json` is a JSON array of 142 lesson stubs (`{id,module,number,title,nextHref}`), not a lesson object. Git history: at commit `e942087` (2026-10-22) it was a proper exam object (`exam: true`, 10 `questions`, 19 `appendices`); commit `ef23cb6` (2026-11-26) replaced it with the array. The published release index lists exactly this array (`lib/release/manifest.json`: 26947 bytes, sha256 `f0e16fb6…`, identical to the committed file). By code inspection the class then has no `exam`, `module` or `pages`: `readKidsLesson` spreads the array into `book` (`local-course.ts:47-48`), `KidsCourseExperience` does not take the exam branch (`:79-81`) and `FirstSolfeoDocumentLesson` reads `manual.pages.length` on an undefined value (`first-document-lesson.tsx:91`), which would throw while rendering. Not executed here. A correct copy of this exam still exists at `local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m12-c09.json`, but nothing reads that folder. For the redraw, treat the Module 12 exam like the other book exams (10 questions, default intro, plus the appendix block) and mark it as "currently broken in data".

### 3.10 DB rows for the Solfeo course versus the code-defined list
- **The student sidebar, the module welcomes, the class pages and the Solfeo course detail page are all driven by the outline file (3.1), never by DB `course_sections` / `classes` / `class_items`.** The DB course row is used only as an identity: `SOLFEO_ID = '12468ffa-f23f-4e89-b2a2-ac28ffec3540'` (`lib/solfeo/hybrid.ts:4`, `lib/courses/local-solfeo-draft.ts:10`) for the shell (`local-course-page.tsx:29`) and for the production access check of lesson documents (`lib/release/documents.ts:10`, `:28-29`).
- **Browse catalog:** the DB row with that id is removed from the list and replaced by a synthetic card — title `Solfeo Aplicado`, link `/dashboard/course/solfeo-aplicado`, instrument `Theoretical`, style `Teoría musical`/`Music theory`, difficulty `beginner`, `isFundamentals: true`, lesson count from the file (156), teacher `Raffy Pérez` (`app/dashboard/courses/page.tsx:66-79`); kids mode swaps title and cover (`app/dashboard/courses/courses-view.tsx:38`). This is the only student page that special-cases the course (grep of `LOCAL_SOLFEO_COURSE_ID`, `usesLocalSolfeo`, `SOLFEO_ID`).
- **Slug shadowing:** every student link is built as `/dashboard/course/${slug || id}` (e.g. `app/dashboard/courses/courses-view.tsx:269`); with slug `solfeo-aplicado` that URL is the static route, which takes precedence over `app/dashboard/course/[courseId]/page.tsx`. So DB-driven lists that are not special-cased (dashboard home, My courses, progress, search) would show DB-derived numbers for the row but still open the file-backed course.
- **The DB rows stay reachable only by direct URL**, because nothing in the dynamic routes intercepts Solfeo: `/dashboard/course/<course UUID>` renders `CourseDetailView` from DB sections (`app/dashboard/course/[courseId]/page.tsx:27-45`, `:68`), `/dashboard/course/<UUID or slug>/module/<section id>` renders the DB module overview, and `/dashboard/course/<UUID or slug>/class/<DB class id>` renders the standard class viewer; with zero `class_items` that is the empty-class state of section 4.2. The 12 DB sections / 50 classes therefore never appear in the normal Solfeo flow.
- Not verifiable from here: the DB values themselves (`is_published`, slug, titles of the 50 classes) — no database access in this session.

---

## 4. EDGE STATES

**Scope.** 4.1–4.7 are the DB-backed courses: course page (`app/dashboard/course/[courseId]/page.tsx` → `CourseDetailView`), module page (`…/module/[moduleId]/page.tsx`), class viewer (`…/class/[classId]/page.tsx` → `LessonModeShell`). 4.8 is the file-backed Solfeo route. Everything is read from code; nothing was run (no dev server, no database access). Statements about what the database hides come from the checked-in migration `supabase/migrations/024_per_course_access_rls.sql`; whether the live database matches it could not be checked.

### 4.1 Locked class vs free class (`classes.is_free`)

**Rules**
- Access = `canAccessCourse` (`lib/subscriptions.ts:25-54`): admin → yes; course with no instrument → no; `is_fundamentals` course → any active `instrument_subscriptions` row for the course's instrument; any other ("genre") course → a `subscription_courses` row whose parent subscription is active.
- Class page: `locked = !classData.is_free && !isStudent` (`class/[classId]/page.tsx:128-129`).
- Row state in every list: `classState` (`lib/courses/structure.ts:37-46`), tested in this order: `active` (the class you are on) → `locked` (`!isFree && !hasAccess`) → `completed` → `available`. So the class you are standing on is drawn `active` even when it is locked.
- Migration 024 (`:53-63`): rows of `class_items` belonging to a non-free class are not readable without course access. The outline and the class page read with the visitor's own client (`app/actions/course-student.ts:12-29`; `class/[classId]/page.tsx:52-81`), so by code reading a locked class reaches the UI with ZERO items: its item counts read `0` in every list (`0 elementos`/`0 items`, no duration, empty progress ring), and `nextClassId` (first class with unfinished visible items, `course-student.ts:111-113`) can only ever be a free class or null for a non-subscriber.

**A. Lock screen in the class viewer** (`class-viewer-locked.tsx:9-52`, rendered by `class/[classId]/page.tsx:186-199`)
- Same frame as a normal lesson (sidebar, top bar, stage, bottom bar), with these differences:
  - `parts=[]` → NO activity-tabs row in the top bar (`lesson-top-bar.tsx:76`).
  - `progress=null` → no lesson progress bar and no default status / Next button (`lesson-action-bar.tsx:47-50`, `:55`).
  - `comments=null` → no comments section under the content and no Comments tab in the drawer (`lesson-mode-shell.tsx:156-160`; `lesson-drawer.tsx:38-41`).
- Top bar that remains (`lesson-top-bar.tsx:66-109`): crumb `{course} › {module}`, `<h1>` lesson title, full-screen slot, streak, About button (aria `Acerca de y comentarios`/`About & comments`), close X (aria `Cerrar lección`/`Close lesson`).
- Stage = one centred card (`max-w-md`, `rounded-2xl`, 1px border, raised background, warm shadow, padding 64px top/bottom and 24px sides, centred text):
  - 64px circle `bg-primary/10` with an 8px `primary/5` ring, lucide `Lock` 28px in the primary colour
  - `<h2>` 24px bold: `Esta lección está bloqueada` / `This lesson is locked`
  - muted paragraph: `Suscríbete para desbloquear esta lección y obtener acceso a todos los videos, pistas de acompañamiento y partituras interactivas.` / `Subscribe to unlock this lesson and get access to all videos, backing tracks, and interactive sheet music.`
  - no buttons inside the card on this route (they move to the bottom bar).
- Bottom action bar (`class-viewer-locked.tsx:26-34`): message with a Lock icon badge + `Esta lección está bloqueada`/`This lesson is locked`; ghost button `Volver al curso`/`Back to Course` → `/dashboard/course/{courseId}`; primary button with Lock icon `Suscríbete para desbloquear`/`Subscribe to Unlock` → `/dashboard/subscribe`.
- A second layout with the two buttons INSIDE the card (`size="lg"`, `rounded-2xl`, primary first, outline second, stacked on phones) exists for use outside the lesson frame (`:36-48`); no current route renders the component that way.
- Course navigation row: previous class | centre pill = the LESSON TITLE (there is no activity label because there are no parts — `lib/courses/activity-sequence.ts:21`, `components/solfeo/course-sequence-navigation.tsx:19`) | next class.
- Drawer opened from the About button (`lesson-drawer.tsx:39-80`; data `page.tsx:193`): pills for level and teacher (no duration), the lesson description or `Esta lección aún no tiene descripción.`/`No description for this lesson yet.`; tabs `Acerca de`/`About` and, on phones only, `Lecciones`/`Lessons`.
- Kids world: same card inside the kids chrome. In a timbal course the compact Timbalito guide sits at the stage's top right, because there is no VIDEO/QUIZ part (`lesson-mode-shell.tsx:154`). For the 14 classroom classes (2.2): when the locked class arrives with zero readable items (the expected case under migration 024), `theaterEmpty` is true and the shell wraps the body in the room with `empty={false}` — the lock card is drawn INSIDE the blackboard, not the "waiting" board (`page.tsx:173`; `lesson-mode-shell.tsx:155`: `empty={theaterEmpty && progress !== null}`). If the items are readable (local draft data), the card renders bare with no room.

**B. Locked and free rows in lists**

| Surface | Locked row | Free row seen by a non-subscriber | Refs |
|---|---|---|---|
| Class-viewer sidebar, expanded | row at 70% opacity; number box shows lucide `Lock` 16px (muted) instead of `NN` / the kids tile; at the right a 32px bordered circle with `Lock` 14px replaces the play ring; the row still links to the class page (→ lock screen) | normal row (number, play ring); no "free" badge | `lesson-sidebar.tsx:390-427`, `:442-448` |
| Sidebar, collapsed rail | 36px bordered square with `Lock` 14px, 70% opacity | number / kids tile | `lesson-sidebar.tsx:119-146` |
| Drawer "Lessons" tab (phones only) | lucide `Lock` 14px at the row end, aria-label `Incluida con una suscripción`/`Included with a subscription` | no mark | `lesson-rail.tsx:55`; `lesson-mode-shell.tsx:192` |
| Module overview page | row at 80% opacity; `Lock` 16px in the 48×44 number box; bordered-circle lock at the right; links to the class page | number `01…` + play ring; no free label (the key `dashboard.pages.moduleOverview.freePreview` = `Vista previa gratis`/`Free preview` exists but nothing renders it) | `module-overview-body.tsx:215-255` |
| Course page syllabus | 28px number circle shows `Lock` 12px; the row links to `/dashboard/subscribe?instrument=…&course=…` instead of the class | sub-line gains `Vista previa gratis`/`Free preview`; links to the class | `course-detail-view.tsx:155`, `:317-363` |
| Browse catalog cards | no lock and no free marking | — | `components/dashboard/course-poster.tsx:112-140` |

**C. Gate buttons on the course page and module page**
- Course page main button (`course-detail-view.tsx:217-263`) — shown in the header (`:415`), in the right summary card (`:623`) and in the phone bottom bar (`:298-315`, `:659`). Branches in order:
  1. `locked && canAddToPlan` → Plus icon + `Agregar a mi plan (+{price}/mes)`/`Add to my plan (+{price}/mo)`; while pending `Agregando…`/`Adding…`; a server error is printed in a red-tinted box under the header (`:418-420`).
  2. `locked` → Lock icon + `Suscríbete para desbloquear`/`Subscribe to Unlock` → subscribe page.
  3. a next class exists → Play icon + `Empezar el curso`/`Start the course`, or `Continuar lección`/`Continue lesson` once started (phone bar: `Ir`/`Go`).
  4. course finished → `Repasar curso`/`Review Course`.
  5. otherwise → DISABLED button, Clock icon + `Muy pronto`/`Coming Soon`.
- `locked = !!nextClassId && !isStudent && !nextClassIsFree`; `canAddToPlan = locked && hasInstrumentSub && !course.is_fundamentals` (`[courseId]/page.tsx:84-99`). When locked the page gets extra bottom padding (`pb-36`) and the phone bar stacks (`course-detail-view.tsx:367`, `:659`). Subscribers get a green note under the button in the summary card: BadgeCheck icon + `Incluido en tu plan`/`Included in your plan` (`:624-629`).
- Module overview button (`module-overview-body.tsx:155-178`): Lock icon + `Suscríbete para desbloquear`/`Subscribe to Unlock` when the module's next lesson is locked (it still links to the class → lock screen); otherwise Play icon + `Comenzar módulo`/`Start module` or `Continuar módulo`/`Continue module`; finished → green pill `Módulo completado`/`Module completed`.
- **Reachability caveat (code + migration reading, not executed).** Because hidden items make every locked class count 0 items, `nextClassId` can never be a locked class for a non-subscriber. So branches 1–2 above and the module-page lock button would not be reached; a non-subscriber would get branch 3 pointing at the first free class, branch 4 after finishing the free classes, or branch 5 (`Muy pronto`) when the course has no free class with content. The lock SCREEN (A) and the locked ROWS (B) are reachable. Treat the lock buttons as states that exist in code.

### 4.2 Unpublished course, "Coming Soon" / "Próximamente"
- **Unpublished course → 404.** The course page query filters `.eq('is_published', true)` and calls `notFound()` when nothing comes back (`[courseId]/page.tsx:39`, `:49-51`; second guard `:63`). The catalog lists only published courses (`app/dashboard/courses/page.tsx:42`). There is no "unpublished" or "draft" screen for students.
- The class page and the module page do NOT filter on `is_published` in code (`class/[classId]/page.tsx:52-81`; module page). Per the initial schema, unpublished course rows are readable only by admins (`supabase/migrations/001_initial_schema.sql:221-225`), in which case the joined course is null and the page ends in `notFound()` (`class/[classId]/page.tsx:103-105`). Not verifiable against the live database.
- **`Muy pronto` / `Coming Soon` (course page)**: the disabled Clock button of 4.1-C branch 5 (`course-detail-view.tsx:258-262`, key `dashboard.pages.course.comingSoon`). It appears when the visitor is not locked, there is no class with unfinished items, and the course is not finished — i.e. a published course with no sections, with empty modules, or whose classes all have zero (visible) items.
- **`Muy pronto` / `Coming soon` (catalog card)**: the card's bottom-left line shows this instead of the lesson count when the course has 0 classes (`components/dashboard/course-poster.tsx:135`, key `dashboard.pages.courses.comingSoon`; count from `app/dashboard/courses/page.tsx:60`). The card stays clickable.
- **`Próximamente`** in the student course UI is NOT a coming-soon label: it is the state word in the tooltip of a not-yet-reached node of the "Your path" strip (`Próximamente`/`Coming up`, key `dashboard.pages.course.path.state.upcoming`, `components/course/path-strip.tsx:397`; siblings `Hecha`/`Done`, `Sigue`/`Up next`).
- `Próximamente`/`Coming soon` as a coming-soon tag (`marketing.site.common.comingSoon`) is used only on the public marketing pages (`app/(marketing)/explore/page.tsx:71`, `explore/[countrySlug]/page.tsx:60`, `pricing/page.tsx:67`, `components/marketing/home/sections.tsx:169`), not inside courses.
- Master class list, empty: `Muy pronto`/`Coming Soon` + `Se acercan clases magistrales con instructores de renombre mundial. ¡Mantente atento!`/`Master classes from world-renowned instructors are on the way. Stay tuned!` (see 5.1).

### 4.3 Course with zero sections (course page)
- The page still renders: back link `Volver a Cursos`/`Back to Courses`, badges, title, teacher, optional `Ver vista previa`/`Watch Preview` button, and the main button in its disabled `Muy pronto`/`Coming Soon` form (`course-detail-view.tsx:372-417`, `:258-262`).
- The "Your path" section (`Tu camino`/`Your path`) is not rendered at all (`:433`); the syllabus block is empty — there is NO "no modules yet" message (`:456-526`).
- Stats read `0` `Módulos`/`Modules`, `0` `Lecciones`/`Lessons`, the level (`Todos los niveles`/`All levels` when unset); the `Video` stat is omitted at 0 minutes (`:290-295`). Summary card: empty progress ring, title `Sin empezar`/`Not started` (`:198-202`).
- The generic sections that do not depend on content still show (what you will master, what is included, requirements, teacher) (`:265-285`, `:528` onward).
- Class viewer with a course whose outline fails to load: the sidebar is rendered with no modules (`class/[classId]/page.tsx:131`, `:141`, `:175`); the course PAGE instead throws (4.7).

### 4.4 Empty containers
- **Module with zero classes — course page:** module header only: big number `NN`, title link, `0 lecciones · Sin empezar`/`0 lessons · Not started`; no segment bar, no list, no message (`course-detail-view.tsx:467-507`).
- **Module with zero classes — module overview page:** stats pills `Módulo {n}`/`Module {n}`, `0 lecciones`/`0 lessons`, `0 elementos`/`0 items`; no progress row and no button (`module-overview-body.tsx:124`); "about" card with the module description or the fallback `Explora las clases de este módulo. Elige una para conocer su contenido y avanzar paso a paso en tu aprendizaje.`/`Explore the classes in this module. Choose one to discover its content and move forward step by step in your learning.` (`:196`); under `Lecciones de este módulo`/`Lessons in this module` a dashed rounded box: `Este módulo aún no tiene lecciones.`/`This module doesn't have any lessons yet.` (`:209-212`).
- **Class with zero items — class viewer** (`class/[classId]/page.tsx:250-252`; `class-viewer-empty.tsx:5-11`):
  - stage: one centred muted line, 48px vertical padding: `Aún no hay contenido disponible para esta clase.`/`No content available for this class yet.`
  - no activity tabs (`lesson-top-bar.tsx:76`); comments section still follows below; drawer keeps its Comments tab.
  - bottom bar, default content (`lesson-action-bar.tsx:55-69`; `lib/courses/lesson-progress-summary.ts:56-69`): empty progress bar, Play icon badge, `Lección en progreso`/`Lesson in progress`, `0 de 0 partes completadas`/`0 of 0 parts completed`, and the button `Siguiente lección`/`Next lesson` → (or `Volver al curso`/`Back to course` → on the last class).
  - course navigation centre pill = the lesson title (no activity label), as in 4.1-A.
  - kids world + one of the 14 timbal classroom classes: the room with the "waiting" board replaces the line entirely (2.5; `lesson-mode-shell.tsx:155`).
  - course page row for such a class: sub-line `0 elementos`/`0 items`; it can never become "done" and never blocks the module (`course-detail-view.tsx:142-145`, `:324`).
- **QUIZ item with zero questions** (`quiz-runner.tsx:53-59`): a rounded (`rounded-3xl`) bordered card, 40px vertical padding, centred muted text: `Este cuestionario aún no tiene preguntas.`/`This quiz has no questions yet.` (key `dashboard.classViewer.quiz.noQuestions`; `{kind}` = lower-cased `Cuestionario`/`Quiz`). Same in kids world (the check runs before `KidsQuiz` is chosen, `:64-66`). An EXERCISE with zero questions shows no such card: its question block is simply omitted (`class-item-renderer.tsx:400-402`).

### 4.5 Item with missing media (DB class viewer, `class-item-renderer.tsx`)
| Item | What the student sees | Refs |
|---|---|---|
| VIDEO with no video file and no Soundslice URL | a rounded card holding a grey 16:9 box (`bg-muted`) with a centred 48px lucide `Video` icon; no text. Written notes follow if any | `:257-273`, `:469` |
| VIDEO with only a Soundslice URL | 16:9 black embed card | `:260-266` |
| VIDEO with a video but no notation | full-width `LessonVideoPlayer` (no score pane) | `:246-256` |
| QUIZ with no intro video | questions only (the intro card is omitted) | `:279-318` |
| EXERCISE with a score but no demo video | opens directly in Play (no Watch step) | `lesson-viewer/exercise-view.tsx:82-83` |
| EXERCISE with a video but no score | video-only player (in kids timbal classes: inside the classroom, with the start card when a profile exists — 2.5) | `:381-396` |
| EXERCISE with no score, no video and no questions | nothing but the written notes; with no notes either the stage is blank between the top bar and the bottom bar | `:397`, `:469` |
| JAM_SESSION with no score, audio, video or embed | a card with only its heading (orange Music icon + `Jam Session`) and, if set, the badges `BPM: {n}` and `Tonalidad: {key}`/`Key: {key}` | `:407-466` |
| Notes exist only in the other language | muted line `Las notas de esta lección aún no tienen traducción al español.`/`The notes for this lesson are not yet available in English.` | `components/class-viewer/lesson-written-content.tsx:14` |
| No lesson description (drawer) | `Esta lección aún no tiene descripción.`/`No description for this lesson yet.` | `lesson-drawer.tsx:74-76` |
| Dubbed audio track fails | `Doblaje no disponible. Se restauró el original.`/`Dub unavailable. Original audio restored.` (row under the player, shared transport) or `Audio no disponible. Se restauró el original.`/`Audio unavailable. Original restored.` (white text over the picture, overlay controls) | `lesson-video-player.tsx:367`, `:555` |
| Imported replacement audio fails | white text over the picture, `role="alert"`, bilingual in one string: `No se pudo cargar el audio importado / Imported audio unavailable.` or `No se pudo reproducir el audio importado / Imported audio unavailable.`; the video pauses | `components/playsense-studio/shared/use-audio-source.ts:72`, `:80`; `lesson-video-player.tsx:554` |
- There is NO "video failed to load" message and no buffering spinner in `LessonVideoPlayer` (no `error`/`waiting` handlers; only the buffered range is drawn in the scrubber, `lesson-video-player.tsx:163-173`, `:412-416`). A broken video URL leaves the black 16:9 frame with its Play overlay.
- Course page without a cover image: the catalog card falls back to a style-coloured gradient with a faint instrument glyph (`components/dashboard/course-poster.tsx:101-105`).

### 4.6 Loading states
- **Class viewer route skeleton** (`class/[classId]/loading.tsx:2-38`): full-height grid `72px | 1fr` (rail column hidden on phones), all blocks `bg-muted`, 12px radius, pulsing (`motion-safe`):
  - left rail: one 40px square, one 40px circle, six 36×40px pills;
  - top bar: two title lines (12×160px, 20×224px), three 36×96px tab blocks (desktop only), two 36px squares at the right;
  - stage: one block filling the area (16px radius);
  - bottom bar (2px top border): 44px circle, two lines (16×176px, 12×240px), a 44×128px button block (14px radius).
  - Note: the skeleton draws a 72px rail from 768px up; the loaded page uses a 288px sidebar (72px when collapsed) from 1024px up and no side column below that (`lesson-mode.css:300-303`).
- **Course page skeleton** (`[courseId]/loading.tsx:4-43`): back-link line; header with three badge pills, a 40px title bar (≤384px wide), avatar + line, and a 44×176px button block; then two columns (`1fr | 360px`): a text line, three module groups (number block + title bar + two 62px rows indented 58px); right: a 520px tall card (desktop only). The module overview route has no `loading.tsx` of its own, so it inherits this course skeleton.
- **Solfeo route**: no `loading.tsx` in `app/dashboard/course/solfeo-aplicado/`; the nearest one is the dashboard home skeleton (`app/dashboard/loading.tsx:4-54`: greeting bar, a 240/340px hero block, list rows and a right rail).
- **Opening one activity** (Suspense fallback, `class/[classId]/page.tsx:240-245`): centred in a 256px-min area, a 24px spinning ring (2px, primary colour, transparent top) and `Abriendo {item title}…`/`Opening {item title}…`.
- **Switching tabs**: while the link is pending, a small spinning `Loader2` (16px, primary) appears inside the tab before its label, aria `Abriendo actividad`/`Opening activity` (`lesson-top-bar.tsx:21-25`, `:87`).
- **Entering a course from the course page** (`components/dashboard/enter-course-mode-button.tsx:50-120`): full-screen overlay (`bg-background/95`, blur) with three concentric pinging circles, a 96px pulsing circle holding a 48px `Music` icon with a small spinner badge, heading `Iniciando el curso`/`Starting Course` (first time) or `Entrando al modo curso`/`Entering Course Mode`, the course title, a spinner line `Preparando tu entorno de aprendizaje...`/`Preparing your learning environment...`, and a 256px sliding bar. The button itself shows a spinner + `Cargando...`/`Loading...` (`:129-133`).
- **Saving progress** (bottom bar message, `lesson-action-bar.tsx:59-65`): spinner badge + `Guardando tu progreso…`/`Saving your progress…`.
- **Graded exercise preparing** (`lesson-viewer/score-exercise-game.tsx:851-853`): centred muted text `Preparando la prueba…`/`Preparing the test…`.

### 4.7 Error states
- **No custom error or 404 pages exist.** There is no `error.tsx`, `global-error.tsx` or `not-found.tsx` under `app/`, and no React error boundary component in `components/` (searched for `ErrorBoundary`, `componentDidCatch`, `getDerivedStateFromError`: none). So a thrown error or `notFound()` shows the framework's built-in default screens (unstyled by this project). `LessonActivityBoundary` (`class-item-renderer.tsx:205`) is a completion tracker, not an error boundary.
- `notFound()` cases: class or its module missing (`class/[classId]/page.tsx:84-86`), course missing (`:103-105`); course unpublished or unknown (`[courseId]/page.tsx:49-51`, `:63`); module page: module/course missing or mismatched (`module/[moduleId]/page.tsx:86`, `:91`, `:110`).
- Thrown error: the course page throws when the outline query fails (`[courseId]/page.tsx:69`).
- Redirects, not errors: signed out → `/login` (`class/[classId]/page.tsx:47-49`; `[courseId]/page.tsx:22-24`; `module/[moduleId]/page.tsx:55`; `app/dashboard/layout.tsx:15-18`); wrong course in the URL → canonical class URL (`class/[classId]/page.tsx:107`).
- In-page failure messages (the only designed error UI in the class viewer):
  - progress save failed (bottom bar, `lesson-action-bar.tsx:59-65`): AlertTriangle badge + `No se pudo guardar el progreso`/`Progress could not be saved`, with a ghost button `Volver a guardar`/`Retry saving` (RotateCcw icon);
  - add-to-plan failure on the course page (`course-detail-view.tsx:418-420`): server message in a small red-tinted bordered box;
  - audio failures listed in 4.5.

### 4.8 Solfeo-specific edge states (file-backed route `/dashboard/course/solfeo-aplicado`)
- **No locked state at all.** Every class is passed as free (`isFree:true`, `components/solfeo-kids/local-course-page.tsx:20`; `is_free:true`, `app/dashboard/course/solfeo-aplicado/page.tsx:12`) and the shell always has access (`components/solfeo/course-preview-shell.tsx`), so no lock icon, no lock screen and no subscribe button exist for Solfeo. The detail page is rendered with `isStudent locked={false} canAddToPlan={false}` (`components/solfeo/local-course-details.tsx:18-21`).
- **Access failure has no designed UI.** In production the class and module documents are read through `readReleaseDocument`, which THROWS for a signed-in user without course access (`Error('Course access required')`, `lib/release/documents.ts:22-28`; only the outline `structure.json` is readable by any signed-in user, `:24`, `:38`). By code reading a non-subscriber sees the Solfeo detail page fully unlocked, and any `?class=` / `?module=` URL ends in the framework's default error screen (4.7). Other thrown cases: `Not authenticated` (`:23`), `Unable to read published course document` (`:49`), `Invalid published course document` (`:53`). Not executed.
- **Course not enabled → 404 / error.** `kidsEnabled()` is true in production unless `LMM_PUBLISHED_CONTENT=disabled`, and in development only on `localhost`/`127.0.0.1` (`lib/solfeo-kids/local-course.ts:22-26`; `lib/release/content.ts:3-5`). When false, class/module URLs call `notFound()` (`local-course-page.tsx:11`) and the detail page throws `Children’s course is available only on localhost` (`local-course.ts:28`).
- **Unknown class or module id → 404** (`local-course-page.tsx:23`, `:25`). Retired ids redirect instead (`:15-19`, listed in 3.9).
- **No progress anywhere**: `completedItems: 0` hard-coded (`local-course-page.tsx:20`); detail page `completedItems={0} progressPercentage={0}`; rings stay empty.
- **No comments backend state**: the lesson ends with the local community block (`LocalLessonCommunity`, `components/solfeo/first-document-lesson.tsx:161`).
- **Empty Quiz tab** (`first-document-lesson.tsx:155`): `Los quizzes se incorporarán más adelante.`/`Quizzes will be added later.` + button `Volver a la lección`/`Return to lesson`.
- **After the last practice with no further routine**: `Práctica completada.`/`Practice complete.` + `Continuar al quiz`/`Continue to quiz` (or `Volver a la lección`/`Return to lesson`) + `Repetir práctica`/`Repeat practice` (`:155`).
- **Incomplete routine**: dialog `¡Todavía falta un poquito!`/`A little more to practise!`, `Completa toda la rutina para poder continuar.`/`Complete the whole routine before continuing.`, button `Seguir practicando`/`Keep practising` (spider drawing in kids) (`components/solfeo/practice-completion-button.tsx:9-17`).
- **Loading / load error of the saved pulse score** (Módulo 2 class 1 only, `components/solfeo/pulse-practice.tsx:63-65`): `Cargando la partitura…`/`Loading the score…` (`role="status"`); `No se pudo cargar la partitura guardada.`/`The saved score could not be loaded.` + button `Reintentar`/`Retry` (`role="alert"`).
- **Sound could not start** (inline `role="alert"` text next to the control; wording varies by component):
  - `No se pudo iniciar el sonido. Inténtalo de nuevo.`/`Audio could not start. Please try again.` (manual pages, `components/solfeo/manual-book-page.tsx:152`, `:159`; English from `lib/solfeo/book-en.json`)
  - `No se pudo iniciar el sonido. Vuelve a intentarlo.`/`Audio could not start. Please try again.` (metronome dialog, `first-document-lesson.tsx:154`)
  - `No se pudo iniciar el audio. Inténtalo de nuevo.`/`Audio could not start. Try again.` (`components/solfeo/interval-example.tsx:66`, `pulse-practice.tsx:27`)
  - `No se pudo reproducir. Inténtalo otra vez.`/`Playback failed. Try again.` (`components/solfeo/reading-sing-practice.tsx:33`)
  - kids: `No se pudo iniciar el sonido. Vuelve a tocar.`/`Audio could not start. Try tapping again.` (`components/solfeo-kids/first-garden.tsx:112`); `No se pudo iniciar el sonido. Vuelve a tocar una nota.`/`Audio could not start. Tap a note again.` (`components/solfeo-kids/course-adventure.tsx:67`, `kids-discovery.tsx:25` — both inside components that are not rendered today, see 6.9, so only the first kids wording is reachable)
- **`Examen final · Módulo 12`**: its book file is an index array, so by code reading the page throws when opened (3.9). Not executed.
- **"Human voice" is a permanently disabled control**, not an error: an unchecked, disabled checkbox labelled `Voz humana (pendiente de nuevas grabaciones)`/`Human voice (awaiting new recordings)` (`components/solfeo/human-voice-placeholder.tsx:6`).
- A fallback text for a Jam tab exists in the Solfeo lesson (`Esta clase no tiene una Jam Session independiente.`/`This class has no separate Jam Session.`, `first-document-lesson.tsx:155`) but Solfeo classes only build Lesson / Exercise / Quiz tabs (`:64`), so it is not reachable from the student tabs.

---

## 5. OTHER COURSE KINDS

**Short answer.** There is ONE student course experience for DB courses: course page → module overview → class viewer. `is_master_class` and `is_fundamentals` are flags on the same `courses` rows (`types/database.ts:765-786`): they change listings, labels, access and billing, never the viewer. The legacy tables still have a leftover page that nothing links to.

### 5.1 Master classes (`courses.is_master_class`)
- **No viewer of its own.** A master class is opened with `/dashboard/course/{slug || id}` (`components/dashboard/master-class-card.tsx:59`; `app/dashboard/page.tsx:361`) = the standard course page and class viewer. The flag is not read anywhere under `app/dashboard/course/` or `components/class-viewer/` (searched), so there is no badge or special label inside the course.
- **Where the flag shows for students:**
  - Side navigation item, group "discover": Crown icon + `Master Class` (same text in both languages; `components/dashboard/nav-items.ts:52`, key `dashboard.nav.masterClass`).
  - **Page `/dashboard/master-class`** (`app/dashboard/master-class/page.tsx:9-25`: published + `is_master_class`, newest first; `master-class-view.tsx:24-85`), inside the normal dashboard layout:
    - header title `Clase magistral`/`Master Class`; description `Lecciones premium de músicos de renombre mundial e instructores magistrales`/`Premium lessons from world-renowned musicians and master instructors`
    - three stat chips (secondary background, `rounded-lg`, 20px primary icon + bold text): Crown `{n} clase magistral`·`{n} clases magistrales` / `{n} Master Class`·`{n} Master Classes`; GraduationCap `{n} maestro destacado`·`{n} maestros destacados` / `{n} Featured Teacher`·`{n} Featured Teachers`; Music `{n} instrumento`·`{n} instrumentos` / `{n} Instrument`·`{n} Instruments`
    - grid of cards, 1 / 2 / 3 / 4 columns (`sm` / `lg` / `xl`)
    - card (`components/dashboard/master-class-card.tsx:58-128`): 4px primary accent bar on top; 16:9 thumbnail (fallback: muted box with a 64px amber-tinted circle and a lucide `User` icon); 40px teacher avatar with a white ring overlapping the thumbnail's bottom-left (fallback initials, or `?`); mono uppercase line `{teacher} · {instrument}` (teacher fallback `Instructor`); title, max 2 lines; badges: difficulty outline (green `Principiante`/`Beginner`, yellow `Intermedio`/`Intermediate`, red `Avanzado`/`Advanced`) and style (secondary)
    - empty state (`master-class-view.tsx:71-82`): one card, centred, 64px `primary/10` circle with a 32px Crown, `<h3>` `Muy pronto`/`Coming Soon`, text `Se acercan clases magistrales con instructores de renombre mundial. ¡Mantente atento!`/`Master classes from world-renowned instructors are on the way. Stay tuned!`. The three chips above still show `0 …`.
  - **Dashboard home card** (`components/dashboard/home/master-class-card.tsx:11-46`; data `app/dashboard/page.tsx:152-158`, `:350-361`): a card with a gold Crown tile + heading `Master class`, a 64px-high banner link (thumbnail, or style gradient; dark left-to-right overlay; title + teacher name), and an outline button Play + `Ver`/`Watch`. Not rendered when there is no master class.
  - Home recommendations exclude master classes (`app/dashboard/page.tsx:273`). The Browse catalog does NOT filter on the flag (`app/dashboard/courses/page.tsx:32-43`), so a master class also appears there as an ordinary card with no badge.
- The card uses the free-text columns `teacher_name` / `teacher_image_url` (`page.tsx:18-19`), not the linked teacher record the course page uses.

### 5.2 Fundamentals (`courses.is_fundamentals`)
- **Same course page and class viewer.** Differences a student can see:
  - course page: a `Fundamentos`/`Fundamentals` badge first in the badge row (`course-detail-view.tsx:381`); a fundamentals course is saved without a musical style, so the style and country badges are normally absent (rule enforced when the course is saved: `lib/courses/fundamentals.ts:14-28`);
  - catalog card: the top-left chip reads `Fundamentos`/`Fundamentals` instead of the style name (`components/dashboard/course-poster.tsx:85`; `app/dashboard/courses/courses-view.tsx:275`);
  - access: unlocked by any active subscription for that instrument (`lib/subscriptions.ts:34-42`), whereas a style course needs its own `subscription_courses` row (`:47-53`);
  - never offers `Agregar a mi plan`/`Add to my plan` (`[courseId]/page.tsx:99`; server refuses it too: `app/actions/billing.ts:39`);
  - My Courses plan panel line `Incluido en todos los planes de {instrument}`/`Included with every {instrument} plan` (`components/dashboard/plan-panel.tsx:72-73`); the subscribe page lists only non-fundamentals courses (`app/dashboard/subscribe/page.tsx:20-25`).
- Solfeo is presented as a fundamentals course in the catalog through its synthetic card (`isFundamentals: true`, `app/dashboard/courses/page.tsx:76`), but it uses its own file-backed viewer (section 3).

### 5.3 Legacy tables (`course_modules_legacy`, `lessons`, `exercises`)
- **`course_modules_legacy` → still rendered**, at `/dashboard/modules/[moduleId]` (`app/dashboard/modules/[moduleId]/page.tsx:13-115` → `ModuleView`, `module-view.tsx:32-268`; progress in `user_progress_legacy`). It is reachable only by typing the URL: nothing in the current student UI links to it (searched; the only links are its own previous/next/list links, `module-view.tsx:177`, `:190`, `:253`, and the redirects below). `EnterCourseModeButton` could target it through a `moduleId` prop (`components/dashboard/enter-course-mode-button.tsx:44`) but no caller passes one. Whether such rows still exist in the database could not be checked.
- **`lessons` → no student page.** `/lessons/[lessonId]` only redirects to `/modules/{id}` (`app/lessons/[lessonId]/page.tsx:11`), which redirects to `/dashboard/modules/{id}` (`app/modules/[moduleId]/page.tsx:11`), and that page looks the id up in `course_modules_legacy`. `lessons` rows are otherwise read only by admin pages and, for titles, by the legacy exercise page.
- **`exercises` → `/exercises/[exerciseId]`** (`app/exercises/[exerciseId]/page.tsx:15-157` + `components/exercise-quiz.tsx`), outside the dashboard layout, not linked from anywhere, English-only hard-coded text: `Back to Lesson`, `Attempts: {n}`, `Success Rate: {n}%`, `Question`, `Type your answer here...`, `Type what you hear...`, `Submit Answer` / `Submitting...`, `Correct!` / `Not quite right`, `Your Attempts`, `✓ Correct` / `✗ Incorrect`, `Your answer: {text}`.
- Other leftovers: `/course/[courseId]` redirects to `/dashboard/course/{id}` (`app/course/[courseId]/page.tsx:11`); `/courses/[countrySlug]/[styleSlug]` is an old public list of a style's courses that counts `course_modules_legacy` rows as lessons and links to `/course/{id}` (`app/courses/[countrySlug]/[styleSlug]/page.tsx:48-56`, `:126`; strings `← Volver al inicio`/`← Back to home`, `por {name}`/`by {name}`, `Ver curso`/`View Course`, empty `No hay cursos disponibles`/`No Courses Available` + `Todavía no hay cursos publicados de {style}. ¡Vuelve pronto!`/`There are no published courses for {style} yet. Check back soon!` + `Explorar otros estilos`/`Browse Other Styles`). Nothing links to it either.
- Unused components still in the repository: `components/class-viewer/class-viewer-nav.tsx`, `class-navigation.tsx` and `course-sidebar.tsx` are imported by no page or component; `class-item-complete-button.tsx` is imported only by the unused `class-viewer-nav.tsx`; the `CourseModeProvider` context has no consumer (`contexts/course-mode-context.tsx`). Do not draw them.

**The legacy module page, as built** (`module-view.tsx`):
- Lives inside the normal dashboard layout (side navigation and header stay; only the phone tab bar is hidden, `components/dashboard/mobile-nav.tsx:21`). It is NOT the full-screen lesson frame (`lib/dashboard/lesson-mode.ts:2-12`).
- Sticky top strip (`:62-88`): ghost button ← `Volver al curso`/`Back to Course`; small muted course title over the module title; at the right either a button CheckCircle + `Mark as Complete` (English only; `Saving...` while saving; failures use the browser `alert()` with `Failed to mark as complete. Please try again.` / `An error occurred. Please try again.` — `components/lesson-complete-button.tsx:27-44`) or a badge CheckCircle + `Completada`/`Completed`.
- Two columns on desktop (2/3 + 1/3), stacked on phones (`:90`).
- Main column by `module_type`:
  - `VIDEO`: a card with a 16:9 black Soundslice iframe — only when `soundslice_embed_url` is set; a plain `video_url` is ignored by this page (`:94-107`); then a card `Sobre esta lección`/`About This Lesson` with the description (`:162-171`).
  - `QUIZ`: card titled FileQuestion + `Cuestionario`/`Quiz`; the question in 18px medium; each option as a bordered rounded row with a hover tint (no click handler, no grading); the explanation is always visible below in small muted text (`:110-137`).
  - `EXERCISE`: card titled Dumbbell + `Ejercicio`/`Exercise` with the question and description as text (`:140-159`).
- Navigation row (`:174-203`): outline button ← `Anterior`/`Previous`; primary button `Siguiente`/`Next` →, or a disabled button Lock + `Siguiente (Bloqueada)`/`Next (Locked)`.
- Right column (`:207-265`): sticky card `Contenido del curso`/`Course Content`, a scrolling list (max 600px) of rows `{n}. {title}` with a 16px icon: CheckCircle when done, Lock when locked, otherwise PlayCircle (video) / FileQuestion (quiz) / Dumbbell (exercise). Current row = solid primary background; locked rows = 50% opacity, not clickable.
- A locked module never shows a lock screen: the page redirects to the course page (`page.tsx:63-65`).

### 5.4 Standard class viewer vs legacy module page
| | Standard class viewer (`…/course/{id}/class/{id}`) | Legacy module page (`/dashboard/modules/{id}`) |
|---|---|---|
| Data | `course_sections` → `classes` → `class_items` (+ `class_item_progress`) | flat `course_modules_legacy` rows (+ `user_progress_legacy`) |
| Unit shown | a class with several activities in tabs (Video / Exercise / Quiz / Jam) | ONE module = one activity; no tabs |
| Frame | full screen: course sidebar, top bar, stage, hideable bottom bar with Previous / Current / Next | inside the dashboard layout: sticky strip + two-column cards |
| Media | own video player, PlaySense score workspace, shared transport | Soundslice iframe only |
| Quiz / exercise | interactive `QuizRunner` / graded PlaySense take | static text; nothing is graded |
| Completion | automatic per activity, lesson celebration | manual `Mark as Complete` button |
| Locked | lock screen + subscribe button | redirect to the course page; disabled `Next (Locked)` |
| Languages | Spanish / English content and UI | UI keys translated except the complete button; content columns have no `_es` variant (`types/database.ts:653-671`) |
| Kids world | supported (kids chrome, classroom, `KidsQuiz`) | no kids-specific code in this page; only the global kids theme of the dashboard applies (1.4) |
| Comments, drawer, streak | yes | no |

### 5.5 Related surface outside the student app (public, for reference)
- `/course-preview/[courseId]` (`app/(marketing)/course-preview/[courseId]/page.tsx`) is the PUBLIC marketing preview of a published course: curriculum list where each lesson is tagged `Vista previa gratis`/`Free preview` or `Plan` (screen-reader text `(incluida en el plan)`/`(included with the plan)`), and a module without lessons is shown as `En producción`/`In production` with `Estamos grabando esta sección. Se abre para todos los del plan en cuanto esté lista.`/`This section is being recorded. It unlocks for everyone on the plan when it ships.`; the header counts `{n} secciones en producción`/`{n} sections in production` (`:83-89`, `:171-191`). The student course page has no equivalent "in production" label (4.4).


---

## 6. KIDS SOLFEO BEYOND MODULE 1

Short answer:
- Modules 2–12 have **no hand-built scenes** like module 1. Every kids screen is the classic manual content placed inside ONE reusable illustrated frame, `GardenFrame`, re-skinned by a per-module theme (12 themes, table 6.2).
- Module-specific cover: **yes** — a kids welcome page per module (`ModuleWelcome`, 6.5). Map: only a collapsible list of the module's class titles on that page (`Nuestro camino por este módulo`); no illustrated course/world map component exists.
- Module-completion or course-completion screen: **does not exist** (6.6).
- Characters beyond module 1: Corcheita (everywhere), the spider (module 2 conducting/tracing + the "finish the routine" dialog), the owl (quiz hint; also a friend emoji of the Módulo 12 theme), the sun/moon faces, and three "friend" emoji per theme. Timbalito never appears in Solfeo (6.8).

### 6.1 Routing: what a class renders in kids mode (`components/solfeo-kids/kids-course-experience.tsx`)
- Theme = `adventureThemes[book.module - 1]` (fallback: garden), provided through `AdventureThemeContext` (`:74`, `:78`). `book.module` is the internal number, so displayed Módulo 4 gets theme 5 (castle) and displayed Módulo 5 gets theme 4 (prehistoric) — see 3.2 / 3.9.
- Kids wrapper: `<div data-kids-course>` with a pastel page background `linear-gradient(140deg,#e6f6ef,#fff4dc 52%,#eee9fc)`, ink `#253653` (night: `linear-gradient(140deg,#192d35,#22253d 52%,#302542)`) — `:78`, `components/solfeo-kids/kids.module.css:1`, `:9`. Header crumb `Solfeo Aplicado · Mundo infantil` / `Applied Solfege · Kids world` (`:75`).
- Module welcome (`?module=…`) → `ModuleWelcome` (`:79`). Exam class → `ModuleTwoExam` (module 2) or `CourseBookExam` (modules 3–12): the SAME components as classic, no kids exam screen (`:79-81`). Any other class → `FirstSolfeoDocumentLesson` with `childFriendly`, `renderPage={SharedLessonPage}`, `renderCover={KidsLessonCover}` (`:82`).
- `KidsLessonCover` (`:44-50`): every class of modules 2–12 → `AdventureCover` for both the opening and the closing page of the Lesson tab (module 1 uses it for 1.4–1.6 and for the closing page of 1.2–1.3; 1.1 has its own `GardenCover`).
- `SharedLessonPage` (`:53-68`): every page of modules 2–12 → `AdventurePage`. The "knowledge chest" (`LessonContentChest`, `:36-42`) is attached only to the module-1 scenes (`:67`); it does not appear in modules 2–12.
- No `renderPractice` / `renderQuiz` is passed (`:82`), so the Exercise and Quiz tabs are the shared components (6.7).

### 6.2 The 12 themes (`components/solfeo-kids/adventure-theme.tsx:3-16`; default context = garden, `:18`)
| Module shown | theme `id` | Name ES / EN | icon | friends 1 · 2 · 3 | decor | day colours sky → ground | silhouette drawing (6.3) |
|---|---|---|---|---|---|---|---|
| 1 | `garden` | `El jardín de las notas` / `The note garden` | 🌻 | 🐦 🐸 🦋 | 🌱 🌼 🐇 | `#eaf8ff` → `#f1f9e8` | none |
| 2 | `train` | `El tren del pulso` / `The pulse train` | 🚂 | 🚂 🚃 🥁 | 🌳 🛤️ 🚦 | `#fff3de` → `#e8f4d9` | none |
| 3 | `sky` | `El cielo de las alturas` / `The pitch sky` | 🎈 | 🐦 🪁 🎈 | ☁️ ❄️ 🏔️ | `#e3f5ff` → `#eee7ff` | two snow-capped mountains in the bottom corners |
| 4 | `castle` | `El castillo de las tonalidades` / `The key castle` | 🏰 | 🗝️ 🐉 👑 | 🏰 ✨ 🌷 | `#eee8ff` → `#fff1d2` | none |
| 5 | `prehistoric` | `El valle de los dinosaurios rítmicos` / `The rhythmic dinosaur valley` | 🦕 | 🦕 🦖 🥁 | 🌿 🌋 🪨 | fixed `linear-gradient(#f2f8de,#d7e6bb)` (theme values `#fff0dc`/`#f4e8ff` are overridden) | four trees at the left/right edges |
| 6 | `forest` | `El bosque de las melodías` / `The melody forest` | 🌳 | 🦊 🐿️ 🐦 | 🌲 🍄 🍃 | `#e6f4ed` → `#e0efd4` | four trees at the left/right edges |
| 7 | `ocean` | `El océano de los cambios` / `The ocean of changes` | 🐠 | 🐠 🐙 🐬 | 🫧 🐚 🪸 | fixed `linear-gradient(180deg,#e2faff,#b4e5ed 75%,#99cbd5)` | seabed band, seaweed at both edges, two pink corals |
| 8 | `art` | `El jardín de las emociones` / `The garden of feelings` | 🎨 | 🦋 🌺 🖌️ | 🌸 🎨 🍃 | `#fff0f4` → `#f1e5ff` | none |
| 9 | `island` | `Las islas de las señales` / `The sign islands` | 🗺️ | 🦜 ⛵ 🐢 | 🌴 🌊 🧭 | `#e0f5ff` → `#fff0cd` | wave band with a white crest along the bottom |
| 10 | `space` | `La galaxia de las claves` / `The clef galaxy` | 🚀 | 🚀 🪐 ⭐ | 🌙 ✨ 🛰️ | fixed `radial-gradient(ellipse at 80% 20%,#f0dfff,transparent 50%),linear-gradient(#e3e9ff,#cbd1ed)` | two dashed constellations (top corners) + ringed planet (bottom right) |
| 11 | `stage` | `El teatro de las canciones` / `The song theatre` | 🎭 | 🎤 🎻 🥁 | ⭐ 🎵 🎺 | `#fff0e5` → `#f4def0` | none |
| 12 | `detective` | `Detectives del sonido` / `Sound detectives` | 🔎 | 🦉 🐾 🔎 | 🫧 🐠 🐚 | `#e1f5f8` → `#e4edff` | same underwater drawing as ocean |

- Fixed backgrounds: `components/solfeo-kids/first-garden.module.css:201-203`; all other themes use `linear-gradient(180deg, sky, ground)` (`:1`, colours injected at `first-garden.tsx:57`).
- "Mission" line of each theme (shown as the sub-line of every lesson page and on the lesson cover):
  - train: `Cada vagón lleva un pulso. Escucha antes de marcar el ritmo.` / `Each carriage carries a pulse. Listen before tapping the rhythm.`
  - sky: `Escucha qué sonido sube, baja o se queda en su lugar.` / `Listen for sounds going up, down or staying in place.`
  - prehistoric: `Arma el ritmo con piezas pequeñas. Conserva el pulso.` / `Build rhythms with small pieces. Keep the pulse steady.`
  - castle: `Busca la familia de notas y su nota de llegada.` / `Find the family of notes and its home note.`
  - forest: `Escucha una frase, cántala y después une el camino.` / `Listen to a phrase, sing it, then connect the path.`
  - ocean: `Una alteración cambia el sonido. Escucha la diferencia.` / `An accidental changes a sound. Listen for the difference.`
  - art: `Prueba suave, fuerte y expresivo, siguiendo los signos.` / `Try soft, loud and expressive sounds, following the signs.`
  - island: `Sigue las señales de repetición para encontrar el camino.` / `Follow repeat signs to find your way.`
  - space: `Mira la clave: la misma posición puede tener otro nombre.` / `Check the clef: the same position can have another name.`
  - stage: `Ensaya por frases. Une la música cuando estés preparado.` / `Rehearse in phrases. Join the music when you feel ready.`
  - detective: `Escucha, recuerda y comprueba. Puedes escuchar otra vez.` / `Listen, remember and check. You can listen again.`
  - (garden, for reference: `Mira, escucha y descubre un signo a la vez.` / `Look, listen and discover one symbol at a time.`)
- These theme names are NOT the names in the kids sidebar (`worldName`, table 3.2): e.g. Módulo 3 is `El cielo de las alturas` in the scene and `La montaña de los sonidos` in the sidebar; Módulo 10 is `La galaxia de las claves` in the scene and `El castillo de las llaves` in the sidebar.

### 6.3 Anatomy of one themed scene — `GardenFrame` (`components/solfeo-kids/first-garden.tsx:37-61`)
Same frame for every module; only the theme data changes.
- Box (`first-garden.module.css:1`): min-height 450px, radius 28px, padding `34px 24px 58px`, 2px border (`#dce8e7` inside the course, `kids.module.css:8`), ink `#253653`; content column max 1000px, centred text.
- Text stack (`first-garden.tsx:58`): eyebrow (11px, weight 800, letter-spacing 2px, accent `#7850a7`) default `DESCUBRE JUGANDO` / `DISCOVER THROUGH PLAY`; `<h2>` title (25–38px, weight 850); instruction line (18px, max 670px); then the content; then the mascot row.
- Background layer `Landscape` (`first-garden.tsx:36`, decorative, `aria-hidden`):
  - silhouette SVG of the theme at 35% opacity, stretched over the whole frame (`components/solfeo-kids/habitat-scenery.tsx:5-13`; `first-garden.module.css:211`). Colours: seabed `#cfdfbc`, seaweed `#75ba8c`/`#5ba998`, coral `#df9cae` (`:7`); constellation lines `#8f8bce`, stars `#fff4b0`, planet `#c8a8d6` with ring `#b48cc9` (`:8`); mountains `#9dbbc8` with white caps (`:9`); trunks `#a89270`, crowns `#75ac8c`/`#95bc7a` (`:10`); waves `#89cdd6`, crest `#e8fbff` (`:11`).
  - smiling sun in the top-left corner: face `#ffda62`, 12 rays `#ffbf36`, cheeks `#ffaf72`; 105×105px at 4px from the corner (62px on phones ≤600px) — `first-garden.tsx:36`, `first-garden.module.css:230`. At night it is replaced by a moon (`#e2eaff` with craters, two yellow stars) plus 18 small `✧`/`✦` stars in a strip down the left edge (`:213-214`, `:223`).
  - non-garden themes: 12 floating glyphs at 15% opacity, 36px, spread over the frame (`first-garden.module.css:198`) — the three decor glyphs repeated; ocean and detective: twelve `🫧` rising like bubbles (`:199`); space: four `🌙` and eight `✦` twinkling (`:200`).
  - four fixed glyphs: top right a big faint one (100px, 17% opacity) `☁` (space `🪐`, ocean `🫧`); right edge at 40% height = friend 1 (28px); bottom left = the three decor glyphs in a row (25px); bottom right = friend 2 (35px) — `first-garden.tsx:36`, `first-garden.module.css:1`.
- Mascot row (unless hidden): Corcheita (6.8) as a button + speech bubble (2px border, radius `22px 22px 22px 4px`, 15px text) headed by the name `Corcheita` (`first-garden.tsx:30-35`). Each tap changes the bubble: the page message → the theme mission → `Escucha otra vez y busca un detalle. Tu profe también puede ayudarte.` / `Listen again and look for one detail. Your teacher can help too.` Aria: `Corcheita: otra pista` / `Corcheita: another hint`.
- Bottom centre, small (11px) button: `Pausar animaciones` / `Pause animations` ↔ `Activar animaciones` / `Play animations` (`first-garden.tsx:59`).
- Reaction states, only in frames that evaluate something (`first-garden.tsx:43-44`, `:58`): correct → fireworks + the sun pulses with long rays + decor row and friend bounce + Corcheita jumps, 2.4 s (`first-garden.module.css:193-197`); wrong → a rain cloud `☁️` with five `💧` at the top right, floating glyphs desaturated, sad Corcheita (`:204`, `:209`). With the committed data every frame that evaluates something belongs to module 1 (list in 2.9); the framed scenes of modules 2–12 never receive a reaction, so there the sun only "breathes" as decoration. Beyond module 1 the celebration / sadness reactions (art and sound) come only from `KidsQuiz` (fireworks, Corcheita jump / sadness, owl hint — no sun, 6.7) and from the fanfare of the lesson closing page (6.6); the routines of modules 2–12 use the shared classic feedback.
- Night (`first-garden.module.css:215-218`): every theme uses `radial-gradient(circle at 8% 4%,#6678a633,transparent 35%),linear-gradient(180deg,#1b2545,#203c3b)` with light ink `#e9eefb` and accent `#d6b3ff`, except ocean/detective `linear-gradient(#152941,#124451 75%,#173b47)`, space `radial-gradient(ellipse at 80% 20%,#50396a,transparent 55%),linear-gradient(#10182f,#272643)`, prehistoric/forest `linear-gradient(#1c2c3f,#263e32)`.

### 6.4 Components that render the kids screens of modules 2–12 (one line each)
- `components/solfeo-kids/module-welcome.tsx` — `ModuleWelcome`: the module cover page (6.5).
- `components/solfeo-kids/course-adventure.tsx:18-26` — `AdventureCover`: first and last page of every Lesson tab (6.6).
- `components/solfeo-kids/course-adventure.tsx:27-39` — `AdventurePage`: every other lesson page = `GardenFrame` + the classic manual page.
- `components/solfeo-kids/first-garden.tsx:30-61` — `Corchea`, `Landscape`, `GardenFrame`: the frame itself (6.3).
- `components/solfeo-kids/habitat-scenery.tsx` — `HabitatScenery`: the per-theme silhouette SVG.
- `components/solfeo-kids/adventure-theme.tsx` — the 12 theme records.
- `components/solfeo-kids/answer-reaction.tsx` — `KidsCorcheita` (happy/sad mascot) and `AnswerFireworks`.
- `components/solfeo/manual-book-page.tsx` — `ManualBookPage`: the real page content (text, scores, listening controls), shared with classic.
- `components/solfeo/pulse-practice.tsx:55` — class 2.1 routines inside a frame: sub-line `Escucha · practica · vuelve a intentarlo` / `Listen · practise · try again`; Corcheita: `Escucha con atención y practica a tu ritmo. ¡Puedes repetir las veces que quieras!` / `Listen carefully and practise at your own pace. Repeat as often as you like!`
- `components/solfeo/meter-workshop.tsx:52` — classes 2.2 and 2.4 routines inside a frame: title = routine title, sub-line `El taller de los compases` / `The measure workshop`; Corcheita: `Vamos paso a paso. ¡Puedes borrar y volver a practicar!` / `One step at a time. You can erase and practise again!`
- `components/solfeo/metric-unit-practice.tsx:59` — class 2.3 routines inside a frame: sub-line `Explora las duraciones` / `Explore durations`; Corcheita: `¡Prueba, escucha y vuelve a transformar!` / `Try, listen and transform again!`
- `components/solfeo/meter-lesson.tsx:26`, `module-two-conducting.tsx:26`, `conducting-hand.tsx:25` — module 2 conducting demos: the conductor's hand is replaced by the spider; checkbox label `Mostrar arañita directora` / `Show spider conductor` (classic: `Mostrar mano del director` / `Show conducting hand`).
- `components/solfeo/meter-trace-board.tsx:30-36`, `conducting-assessment-board.tsx:50-57` — tracing boards (module 2 routines and conducting quiz questions): spider-web backdrop, the spider follows the stroke, and an invitation card `¡Deslízame por las líneas!` / `Slide me along the lines!` + `Soy la arañita. Toca el inicio de un trazo y llévame por el recorrido con el mouse o el dedo. También puedes usar los controles de teclado.` / `I’m the little spider. Touch the start of a stroke and guide me along the path with your mouse or finger. You can also use the keyboard controls.` (`components/solfeo-kids/conducting-companion.tsx:6-17`).
- `components/solfeo-kids/spider-trace-layer.tsx` — same web + spider on the drawing inputs of quiz questions (`components/class-viewer/lesson-viewer/quiz/staff-drawing-input.tsx:18`, `rhythm-drawing-input.tsx:38`, `:45`).
- `components/solfeo/practice-completion-button.tsx:9-17` — dialog when finishing a routine too early: the spider (kids only) + `¡Todavía falta un poquito!` / `A little more to practise!` + `Completa toda la rutina para poder continuar.` / `Complete the whole routine before continuing.` + button `Seguir practicando` / `Keep practising`.
- `components/class-viewer/lesson-viewer/quiz/kids-quiz.tsx` — `KidsQuiz`: every quiz and exam, themed by the module (6.7).
- `components/solfeo/local-lesson-community.tsx:15` — comments block under each class: kids heading `El rincón de las preguntas` / `The question corner` with a character tile (classic: `Comunidad y comentarios` / `Community and comments`); sub-line `Prueba local: los comentarios se guardan solo en este navegador.` / `Local preview: comments are saved only in this browser.`; empty text `Comparte una pregunta sobre esta clase.` / `Share a question about this lesson.`; author label `Tú` / `You`.
- Module-1-only, NOT reused later (checked against the book data of modules 2–12, `local-artifacts/solfeo-course/book-audit/`): `WelcomeCover`, `MascotEntrance`, `GardenCover`, `GardenPage`, `StaffStory`, `StaffBuilder`, `ClefIntroduction`, `OriginStory`, the knowledge chest, `DurationGarden` (needs a `pyramid` block), `RhythmPicnic` (needs a `values` block), `ClefGuideChest` / `ClefWoodpecker` (need a `treble-writing` block), and the framed 1.x workshops (`note-names-practice`, `staff-practice`, `clef-practice`, `ledger-practice`, `rhythm-writing-practice`, history intros, `octave-reference`, `clef-note-journeys`).

### 6.5 Module cover — kids welcome page of modules 2–12 (`components/solfeo-kids/module-welcome.tsx:43-60`)
Top to bottom:
1. Shared Solfeo header with the module title, no activity tabs (`:44`).
2. Themed `GardenFrame` (`:47`), brand watermark over it (`:55`):
   - eyebrow `SOLFEO INFANTIL APLICADO · BIENVENIDA AL MÓDULO {n}` / `APPLIED SOLFEGE FOR KIDS · WELCOME TO MODULE {n}` (`{n}` = internal number: shows 5 on displayed Módulo 4 and 4 on displayed Módulo 5, see 3.5)
   - `<h2>` = module title, e.g. `Módulo 2: Pulso, compás y lectura inicial`; sub-line = theme name, e.g. `El tren del pulso`
   - `Toca una sorpresa para conocer lo que aprenderemos. Toca a Corcheíta para seguir descubriendo.` / `Tap a surprise to discover what we will learn. Tap Corcheita to keep exploring.` (`:50`)
   - three "surprise" buttons in a row joined by a dotted amber line (group aria `Descubre el módulo` / `Discover the module`, `:51`); each = big emoji (48px) over a bold title, arch-shaped card (radius `45% 45% 22px 22px`), selected one has an orange `#ff991f` border and is raised 6px (`module-welcome.module.css:1`, `:5`). Cards (`:38-40`):
     1. theme icon — theme name — the theme mission (6.2)
     2. friend 1 — `Primero miramos y escuchamos` / `First we look and listen` — `Corcheíta te mostrará cada idea. Nuestro primer descubrimiento será: {first class title}.` / `Corcheita will show you each idea. Our first discovery will be: {first class title}.`
     3. friend 2 — `Después lo probamos juntos` / `Then we try together` — `Practicaremos paso a paso y jugaremos con preguntas. Puedes repetir y pedir ayuda; cada intento te ayuda a aprender.` / `We will practise step by step and play with questions. You can repeat and ask for help; every try helps you learn.`
   - the text of the selected card is printed under the buttons and repeated in Corcheita's bubble; card 1 is selected on arrival (`:26`, `:47`, `:52`). Tapping Corcheita selects the next card (aria `Corcheita: volver a soñar` / `Corcheita: dream again`).
   - `Primero te enseñamos. Después practicamos. Y al final, ¡jugamos a descubrir!` / `First we teach you. Then we practise. Finally, we play and discover!` (`:53`)
   - two actions (`:54`): outlined button `Volver a la bienvenida` / `Back to welcome`; orange button (`#ff991f`, text `#302215`, radius 20px, shadow `0 5px 0 #ce7719`) `Empezar →` / `Start →` with the first class title in small print under it.
   - alternate state after `Volver a la bienvenida`: the three buttons are replaced by a credits block (`:48`) — `MANUAL DE ESTUDIO` / `STUDY MANUAL`; `Teoría · lectura · escritura · entonación` / `Theory · reading · writing · singing`; `Dirección pedagógica: Raffy Pérez` / `Pedagogical direction: Raffy Pérez`; `Edición de trabajo 0.3 · Octubre 2026` / `Working edition 0.3 · October 2026` — Corcheita says the theme mission, and the outlined button reads `🌱 Descubrir el módulo` / `🌱 Discover the module`.
3. Narration control + label `Escuchar la bienvenida` / `Listen to the welcome` (`:57`).
4. The only "map": a collapsed panel (dashed lilac border `#bfa5e3`, background `#f6f0ff`, radius 25px) — compass character tile + `Nuestro camino por este módulo` / `Our path through this module` + a round amber (`#ffce82`) `＋` that rotates 45° when open; opened, it lists ALL class titles of the module in order (the final exam included), each row with a music character tile (`:58`; `module-welcome.module.css:9`; rows come from `components/solfeo-kids/local-course-page.tsx:32`).
5. Bottom course navigation (`:59`): centre pill `Bienvenida` / `Welcome`; right = `{first class title} ›`; the left slot is a disabled, half-transparent `‹ Inicio del curso` / `‹ Start of course` on EVERY module's welcome page, because a welcome page has no position in the class sequence (`components/solfeo/course-sequence-navigation.tsx:18-25`; `components/solfeo/course-preview-shell.tsx:25`).
- Module 1 uses a different welcome (`WelcomeCover` → `MascotEntrance`, `:45`) — already in the caller's inventory.
- The welcome page is not part of the Previous/Next chain between classes: finishing a module's exam leads straight to the first class of the next module (`lib/solfeo-kids/local-course.ts:50`; `components/solfeo/course-preview-shell.tsx:25`). It is reached from the sidebar module title (3.5).

### 6.6 Lesson cover, lesson closing, and "module completion"
- Lesson cover = first page of the Lesson tab (`components/solfeo/first-document-lesson.tsx:119` → `AdventureCover`, `course-adventure.tsx:18-26`): eyebrow `DESCUBRE JUGANDO` / `DISCOVER THROUGH PLAY`; `<h2>` = class title; sub-line = theme mission; centre: one huge friend emoji (90px) that changes to the next friend when tapped (aria `Saludar a un amigo` / `Greet a friend`); `Toca a tu amigo. ¡La aventura empieza contigo!` / `Tap your friend. The adventure starts with you!`; three pills `👀 Mira` · `👂 Escucha` · `🎵 Prueba` / `👀 Look` · `👂 Listen` · `🎵 Try`; Corcheita: `Estoy contigo. Explora a tu ritmo y pregunta cuando lo necesites.` / `I’m with you. Explore at your pace and ask when you need help.` There is no start button in the scene; the child uses the page controls below it (`Anterior` · `Página 1 / N` · `Página siguiente`, 3.4).
- Lesson pages (`course-adventure.tsx:36-38`): `<h2>` = page title; sub-line = theme mission; the manual page sits in a translucent card (left-aligned, max 1000px, radius `36px 20px 36px 20px`, 18px text, `course-adventure.module.css:2`); Corcheita: `Mira un detalle a la vez. En las partituras, toca las notas o escucha el ejemplo.` / `Look at one detail at a time. On scores, tap the notes or listen to the example.`
- Lesson closing = last page (`course-adventure.tsx:19`, `:23`): same layout as the cover with `<h2>` `¡Un descubrimiento más!` / `One more discovery!` and sub-line `Ahora vamos a practicar lo que descubriste.` / `Now let’s practise what you discovered.`, plus a fanfare sound. Next button below: `Siguiente: ejercicio` / `Next: exercise`. The same text is shown for the two lesson-only classes (no exercise follows; the button there reads `Siguiente clase` / `Next lesson`).
- The classic cards `SOLFEO APLICADO · CLASE m.n` … `Empezar lección` and `LECCIÓN COMPLETADA` … `Ir al ejercicio` (3.4) are NOT shown in kids mode; the label `SOLFEO INFANTIL · CLASE` / `SOLFEGE FOR KIDS · LESSON` at `first-document-lesson.tsx:131` is therefore never reached while the kids cover is active.
- **Module completion / course completion: no screen exists.** Searched `components/solfeo`, `components/solfeo-kids` and the quiz components: nothing is rendered when a module or the course ends. The last thing a child sees in a module is the final screen of the exam quiz (`Mi evaluación final` card, 2.10) whose link goes to the next class; after the last exam of the course the link target is `/dashboard/courses` (`local-course.ts:50`).

### 6.7 Exercise, Quiz and Exam tabs in kids mode (modules 2–12)
- Exercise tab, module 2, classes 2.1–2.5:
  - 2.1 has its own start card and three framed routines (`pulse-practice.tsx`, strings in 3.4).
  - 2.2, 2.3, 2.4 and 2.5 are authored routines; each opens with the shared start card (`components/solfeo/authored-practice.tsx:21`): `LATIN MUSIC MASTERY`, routine title, `Rutina de práctica` / `Practice routine`, the instruction, button `Comenzar` / `Start`. After the card: framed scene for the meter routines of 2.2 / 2.4 and the unit routines of 2.3 (6.4); the shared classic layout, without a frame, for the dotted-note workshop of 2.3 (`dotted-workshop.tsx:39-42`, finish button `Terminar ejercicio de puntillo` / `Finish dotted-note practice`) and the read-and-sing routines of 2.5 (`reading-sing-practice.tsx`).
- Exercise tab, classes 2.6–2.7 and modules 3–12: shared `ScoreReadingPractice` (`components/solfeo/score-reading-practice.tsx:11-19`) or `ManualPractice` (`manual-book-page.tsx:214-220`) — **no themed scene, no mascot**. Start card: routine title, label `Rutina de solfeo` / `Solfege routine`, detail `Escucha, marca el pulso y canta cada frase. Repite sin calificación.` / `Listen, keep the beat and sing each phrase. Repeat without grading.` (interval routines: `Escucha, canta y toca cuatro intervalos. Sigue el modelo en 4/4 y repite sin calificación.` / `Listen, sing and play four intervals. Follow the model in 4/4 and repeat without grading.`), button `Comenzar` / `Start`; end button `Terminar práctica` / `Finish practice`. Stepper variant: `Ejercicio · {n} / {total}` / `Exercise · {n} / {total}`, `Anterior` / `Previous`, `Siguiente` / `Next`, `Continuar →` / `Continue →`.
- In kids mode every start card is recoloured: pastel background `radial-gradient(circle at 85% 15%,#ffe49d 0,transparent 35%),linear-gradient(135deg,#dff5ed,#f5ecff)`, dark-blue text `#253653`, the top line `LATIN MUSIC MASTERY` in `#b85f09`, other text `#4c6379`, pills on translucent white, min-height 430px (`kids.module.css:4`; night `:15-18`).
- Quiz tab and exams: `KidsQuiz` (layout and strings in 2.10) with the module theme (`kids-quiz.tsx:72`, `:118`, `:122`, `:124`, `:126`, `:130`): map button = theme icon + `Mi mapa de preguntas` / `My question map`; path markers = theme icon (current), `⭐` (answered), `○` (pending); the guide emoji, the listen button and the answer creatures all cycle through the theme's three friends; scenery = the first two decor glyphs; final screen = the three friends + `¡Completaste esta aventura!` / `You completed this adventure!`. The coach is Corcheita (`Corcheita te acompaña` / `Corcheita is with you`).
- The quiz is NOT inside a `GardenFrame`: no sun, no silhouettes, no `Pausar animaciones` button around it (see the note in 2.9).
- Exams keep the classic header + intro paragraph (3.6) above the same `KidsQuiz`; the classic exam sheet is never used in kids mode (`components/class-viewer/lesson-viewer/quiz-runner.tsx:64-66`).

### 6.8 Characters in kids Solfeo
- **Corcheita** — the Solfeo mascot: a lilac eighth note with a face, arms and legs (fill `#bba1eb`, outline `#7251b1`, eyes `#283852`), 88×102px in the frame (`first-garden.tsx:34`; `answer-reaction.tsx:5-7` for the happy/sad version with white tears). Present on the module cover, lesson cover, every lesson page, the framed routines and as quiz coach. Spelled `Corcheita` in labels and `Corcheíta` in two welcome sentences (`module-welcome.tsx:39`, `:50`).
- **The spider** (`arañita`) — black body, white eyes, smile (`components/solfeo-kids/spider.tsx:1`): conducting and tracing in module 2, drawing inputs in quizzes, and the "finish the routine" dialog (6.4).
- **The owl** — emoji 🦉 with a 🎓 cap in the quiz hint scroll `La lechuza tiene una pista` / `Owl has a clue` (2.9); also one of the three friends of the Módulo 12 theme.
- **Sun / moon** — the corner face of every frame (6.3).
- **Theme friends** — three emoji per module (6.2): on the cover, at the frame edges, in the quiz.
- **Character tiles** (`KidCharacter`, `components/learning-mode/art.tsx:22-51`) — pictogram tiles in the sidebar, in the module path list and on the comments block.
- **Woodpecker** and the **dots' treasure chest** (`components/solfeo-kids/clef-writing-friends.tsx`) — only in class 1.3 (module 1).
- **Timbalito** — not in Solfeo; only in courses whose title contains "timbal" (2.6, 2.9).
- No dinosaur, train or castle illustration exists as artwork: those themes are expressed only through emoji, colours and (for some) the silhouettes of 6.3.

### 6.9 Present in the code but never shown (do not draw)
- `AdventureQuiz`, `AdventurePractice`, `StaffAdventure` (`course-adventure.tsx:40-71`) and `GardenQuiz`, `GardenPractice` (`first-garden.tsx:123`, `:138`): exported, imported by no file. Their strings (`El reto: {theme}` / `Challenge: {theme}`, `¡Vamos a probar!` / `Let’s try it!`, `Ya lo practiqué →`, `Ir al quiz →`, `El edificio de los pajaritos`, `El reto de la mariposa`) are not on screen.
- `components/solfeo-kids/solfeo-book.tsx` (`SolfeoBook`) and `staff-rescue.tsx` (`StaffRescue`, `StaffRescueExercise`): imported by no file.
- `KidsDiscovery` (`kids-discovery.tsx`) and `ClefExplanation` (`clef-explanation.tsx`): only reachable through page blocks of type `kids-…` (`course-adventure.tsx:32-37`); no committed book contains such a block (modules 2–12 checked file by file; module 1 source `lib/solfeo/module-one-book.json` checked by search), so they do not render today.
- `QuizRewards` (`quiz-rewards.tsx`) is not part of the course: it is used only on the Achievements page (`app/dashboard/achievements/achievements-view.tsx:91`).


---

## 7. LIMITS OF THIS INVENTORY AND CROSS-CHECKS

### 7.1 Not determined (and why)
- **Live database contents and policies.** The database could not be queried in this session. Unknown: which courses are published, their slugs, which classes have `is_free = true`, whether any rows exist in the legacy tables, whether the master-class / fundamentals flags are set on real rows, and whether the access policy of `supabase/migrations/024_per_course_access_rls.sql` is applied as written. Everything in 4.1–4.4 and 5 about "what a non-subscriber receives" is a reading of code + that migration.
- **Runtime rendering.** No screen was opened. Sizes, colours and strings come from source and CSS; the result of responsive rules, fonts and animations was not observed. Statements marked "by code inspection" (the Module 12 exam failure in 3.9, the lock card inside the classroom board in 2.1, the Solfeo behaviour for visitors without access in 4.8, the lock-button reachability caveat in 4.1) were not reproduced.
- **Tests.** Not run. Two test files assert class totals (149 and 148) that differ from the data (156) — 3.8.
- **Production content of Solfeo.** In production the course reads zipped release documents from storage (`lib/release/documents.ts:14-55`); this inventory read the checked-in files (`local-artifacts/…`) and `lib/release/manifest.json`, not the stored release itself.

### 7.2 Mismatches between rule book, data and code that affect the drawings
- `AGENTS.md` says 149 Solfeo classes; the outline has 156 rows (144 lessons + 12 exams) and the student strip prints `12 módulos · 156 clases` (3.8).
- Displayed Módulo 4 and Módulo 5 have swapped internal numbers: their kids theme, kids welcome label and classic chapter number follow the internal number (3.5, 3.9, 6.1).
- Two unrelated kids naming systems: scene themes (6.2) versus sidebar world names (3.2).
- `Examen final · Módulo 12` has a broken book file (3.9).
- No custom error or not-found pages exist for the course routes (4.7); Solfeo has no lock UI and no progress tracking (4.8).
- In kids mode no quiz is inside an illustrated frame, so "the sun radiates" (`AGENTS.md` kids rule) happens only inside module-1 frames (the four activities listed in 2.9); quizzes everywhere, and all of modules 2–12, celebrate with fireworks and the mascot only (2.9, 6.3, 6.7).
- No module-completion or course-completion screen exists (6.6).
- Kids components that exist in the code but are not shown: 6.9. Unused classic viewer components: 5.3.

### 7.3 Cross-check list for module 1 (not requested; one line per kids scene, garden theme)
The caller already has module 1. This list only names every module-1 kids scene with its frame title, so gaps can be spotted.
- Module welcome: `components/solfeo-kids/welcome-cover.tsx:14` — eyebrow `LATIN MUSIC MASTERY`, `Solfeo Aplicado` / `Applied Solfege`, `Lectura y comprensión del lenguaje musical` / `Reading and understanding musical language`; then `mascot-entrance.tsx:47` — eyebrow `TU AVENTURA MUSICAL EMPIEZA AQUÍ` / `YOUR MUSICAL ADVENTURE STARTS HERE`, `¡Bienvenido a tu curso de Solfeo Aplicado!` / `Welcome to your Applied Solfege course!`
- 1.1: `first-garden.tsx` — `GardenCover` (`:66`), `GardenPage` (`:101`); history page `origin-story.tsx:53` — `La historia de las notas` / `The story of notes`, `Lee, mira y viaja con Corcheíta. Tú decides cuándo seguir.` / `Read, watch and travel with Corcheita. You decide when to continue.`
- 1.2 cover: `staff-story.tsx:26` — `La pequeña historia del pentagrama` / `The little story of the staff`, `Primero conocemos su casita. Después construiremos juntos.` / `First we learn about its little home. Then we’ll build together.`
- 1.2 pages: `staff-builder.tsx:33`, shown twice (`kids-course-experience.tsx:64`) — `¡Construyamos el pentagrama!` / `Let’s build a staff!` and `¿Fruta en línea o en espacio?` / `Fruit on a line or in a space?`
- 1.3 cover and pages: `clef-introduction.tsx:30` — `La arañita teje una clave` / `A spider weaves a clef` (spiders + Corcheita); clef-writing page: `course-adventure.tsx:31` — `El carpintero nos deja dos pistas` / `The woodpecker leaves two clues`, `Mira cómo dibujamos la clave. Después, el carpintero señala la segunda línea.` / `Watch us draw the clef. Then the woodpecker marks the second line.`
- 1.4–1.6: the generic `AdventureCover` / `AdventurePage` of 6.6 in the garden theme; the page holding the note-value table (source lesson `Figuras musicales y silencios`, `lib/solfeo/module-one-book.json`) shows `rhythm-picnic.tsx:19` (`El picnic del ritmo` / `The rhythm picnic`) instead, and the page holding the duration pyramid (source lesson `Relaciones de duración`) shows `duration-garden.tsx:17` (`Una naranja, muchas maneras de repartir` / `One orange, many ways to share`) — `components/solfeo/manual-values-table.tsx:27`, `manual-book-page.tsx:91`.
- 1.1–1.3 pages also carry the knowledge chest (`kids-course-experience.tsx:36-42`, `:67`).
