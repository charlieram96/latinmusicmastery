# Student class viewer inventory (DB-backed instrument courses)

> Reference for implementing the course design refresh (see ../HANDOFF.md). It describes the app as it was
> when the design was drawn (commit f63cd8e; the app code has not changed on this branch since). Read-only notes:
> where they disagree with the code in front of you, the code wins.


Repository: the repository root (read-only). Commit at time of inventory: f63cd8e.
All `path:line` references are relative to the repository root.
Status: COMPLETE — all seven numbered questions are answered (sections 1-7); section 8 lists what could not be determined and the gaps found in the code.

## 0. Where the strings live

- UI dictionaries: `locales/en.json` and `locales/es.json` (2610 lines each, same key order, so the line number of a key is the same in both files). Client hook `useTranslation()` from `components/language-provider.tsx`; server `getServerTranslator()` from `lib/i18n/server.ts`.
- Many newer surfaces do NOT use the dictionaries: they inline `locale === 'es' ? '…' : '…'` ternaries next to the JSX. Both kinds are quoted below; a ref like `en.json:2290` means the dictionary, a ref to a `.tsx` line means an inline string.
- Database content (course/section/class/item titles, descriptions, quiz question/explanation/options) is localized at fetch time by overwriting the base column with its `_es` twin when the locale is `es` and the twin is non-empty; otherwise English is shown (`lib/i18n/localize.ts:33-51`, field lists `:125-131`). Editorial prefixes `English:` / `Spanish:` / `Español:` / `Inglés:` are stripped (`lib/i18n/content-labels.ts:2-4`).

---

## 1. ROUTE AND TREE

### 1.1 Route

- Student route for a class of a DB course: `/dashboard/course/[courseId]/class/[classId]` → `app/dashboard/course/[courseId]/class/[classId]/page.tsx:40` (`ClassViewerPage`, server component). `courseId` may be the course id or its slug; a mismatch redirects to the canonical `/dashboard/course/<slug||id>/class/<classId>` (`page.tsx:107`).
- Query params (`page.tsx:27-32`): `itemId` (the activity to open — this is what every tab/link uses), `item` (numeric index fallback), `part` (`exercise` opens an EXERCISE directly on its graded part instead of Watch, `page.tsx:246`), `preview` (development only).
- Not signed in → redirect `/login` (`page.tsx:46-49`). Class or course missing → `notFound()` (`page.tsx:84-86`, `:103-105`).
- Loading skeleton for the route: `app/dashboard/course/[courseId]/class/[classId]/loading.tsx:2-39` (72px rail | top bar / stage block / bottom bar, pulsing blocks).
- Legacy redirects only (no UI): `/course/[courseId]` → `/dashboard/course/[courseId]` (`app/course/[courseId]/page.tsx:11`); `/lessons/[id]` → `/modules/[id]` → `/dashboard/modules/[id]` (legacy `course_modules_legacy` table, not the DB course tree).
- Neighbouring student pages that link into the class route (out of scope, listed for orientation): course page `/dashboard/course/[courseId]` (`app/dashboard/course/[courseId]/course-detail-view.tsx`, the only user of `components/course/mobile-course-bar.tsx` — `course-detail-view.tsx:659`), module overview `/dashboard/course/[courseId]/module/[moduleId]`.

### 1.2 Component tree (page → activity surface)

1. `app/layout.tsx:52-64` — `ThemeProvider` → `LearningModeAppearance` → `LanguageProvider` → `CourseModeProvider` → `PlaysenseProvider` → `PageLoadingProvider` → `{children}` + global `<ReferencePitch />` (`components/reference-pitch.tsx`).
2. `app/dashboard/layout.tsx:43-56` — `SidebarStateProvider` → `DashboardLayoutClient` with `sidebar=<DashboardSidebar>`, `header=<DashboardHeader>`, `mobileNav=<MobileNavSheet/> + <MobileTabBar/>`.
3. `components/dashboard/dashboard-layout-client.tsx:62-71` — lesson-mode branch (path matches `^/dashboard/course/[^/]+/class/[^/]+/?$`, `lib/dashboard/lesson-mode.ts:2`): renders the global nav rail (`DashboardSidebar`), the page, and `mobileNav`; the dashboard header is NOT rendered in lesson mode (the `header` slot is only used in the non-lesson branch, `:79`). Also owns the app-level "Full screen" button (`:51-60`).
4. `page.tsx:255-276` — `<LessonModeShell …>` (`components/class-viewer/lesson-viewer/lesson-mode/lesson-mode-shell.tsx:61`) with slots `body`, `comments`.
5. `LessonModeShell` → `TimbalitoContext` + `LessonProgressProvider` → `LessonModeFrame` (`lesson-mode-shell.tsx:62-66`, `:68`). Frame layout (`:138-193`):
   - left: `LessonSidebar` (`components/class-viewer/lesson-viewer/lesson-sidebar.tsx:63`) — always this one on the class route because the page always passes `sections` (`page.tsx:175`); the alternative `LessonRail` (`lesson-mode/lesson-rail.tsx:61`) is only used when `sections` is absent (`lesson-mode-shell.tsx:140-146`).
   - `.lx-main`: `LessonTopBar` (`lesson-mode/lesson-top-bar.tsx:27`) / `<main class="lx-stage">` / `.lx-bottom`.
   - stage: `[data-lesson-content-frame]` → (`TheaterClassContext` or `TimbalTheater`) → `body`; then `<section data-lesson-community>` with the comments (`lesson-mode-shell.tsx:155-160`); or `LessonDone` celebration (`:162`).
   - bottom: collapse toggle button + `LessonActionBar` (`lesson-mode/lesson-action-bar.tsx:18`) + `LessonSequence` → `CourseSequenceNavigation` (`lesson-mode/lesson-sequence.tsx:7`, `components/solfeo/course-sequence-navigation.tsx:14`).
   - `LessonDrawer` (right sheet: About / Lessons) (`lesson-mode-shell.tsx:181-192`).
6. `body` (`page.tsx:238-252`) = `<div data-lesson-item>` → `<Suspense>` (fallback spinner + `Abriendo {title}…` / `Opening {title}…`, `page.tsx:240-245`) → `<ClassItemRenderer>` (`components/class-viewer/class-item-renderer.tsx:84`, async server component) + optional "About This Lesson" card (see 1.5).
7. `ClassItemRenderer` → `LessonActivityBoundary` (`:205`) → one branch per `item_type` (`:209`, `:277`, `:324`, `:407`) → `LessonWrittenContent` (`:469`). Activity surfaces:
   - VIDEO → `TheaterVideoSlot` → `PlaysenseStudioPlayer` (video + synchronized score workspace) or `LessonVideoPlayer` (video only) or a `Card` with `LessonMediaEmbed` / placeholder (`:209-274`).
   - QUIZ → optional intro media (`PlaysenseStudioPlayer` or native `<video controls>` + `VideoWatermark`) + `QuizRunner` (`:277-320`).
   - EXERCISE → `ExerciseWatchProvider` → `ExerciseView` (score attached) / `PlaysenseStudioPlayer` / `EffectsPlayer` / `LessonVideoPlayer`, + optional `QuizRunner kind="Exercise"` (`:324-404`).
   - JAM_SESSION → `Card` → `ScoreExerciseGame` (score attached) or `<audio controls>` / `LessonVideoPlayer` / `LessonMediaEmbed` + BPM/Key badges (`:407-467`).

### 1.3 The rule that turns `class_items` into tabs

- Who builds the tabs: `LessonTopBar` (`lesson-mode/lesson-top-bar.tsx:76-95`) from `parts`, which the page builds as `items.map(it => ({ id, title, item_type }))` (`page.tsx:257`). Labels come from `partLabels()` (`lib/courses/lesson-parts.ts:21-31`). The bottom course navigation and the action bar use the same `parts` array and the same `partLabels()` (`lib/courses/activity-sequence.ts:13`).
- Order: `class_items.order_index` ascending, nothing else (`page.tsx:110-112`). There is NO regrouping by type in code — if the DB order is VIDEO, EXERCISE, VIDEO the tabs are in that order.
- One tab per class item. Every item is its own page (`?itemId=<id>`); there is no picker, no "pages inside the lesson", no merging of several VIDEO items and no merging of several QUIZ items.
- Label per `item_type` (`lib/courses/lesson-parts.ts:13-18`):
  - `VIDEO` → `Lesson` / `Lección` (`en.json`/`es.json` key `dashboard.classViewer.itemTypes.lesson`)
  - `QUIZ` → `Quiz` / `Cuestionario` (`dashboard.pages.modules.quiz`)
  - `EXERCISE` → `Exercise` / `Ejercicio` (`dashboard.pages.modules.exercise`)
  - `JAM_SESSION` → `Jam Session` / `Jam Session` (`dashboard.classViewer.itemTypes.jamSession`)
  - any other value → the raw `item_type` string (`lesson-parts.ts:27`).
- Numbering (`lesson-parts.ts:22-30`): a number is appended only when the class has more than one item of that type; the counter is per type, in tab order, separated by a space: `Lección 1`, `Lección 2`, `Ejercicio 1` … A type that appears once has no number.
  - [VIDEO, VIDEO, QUIZ, QUIZ, QUIZ, QUIZ] → `Lección 1` `Lección 2` `Cuestionario 1` `Cuestionario 2` `Cuestionario 3` `Cuestionario 4` (EN: `Lesson 1` `Lesson 2` `Quiz 1`…`Quiz 4`).
  - [VIDEO×3, EXERCISE×4, QUIZ, JAM_SESSION] → `Lección 1` `Lección 2` `Lección 3` `Ejercicio 1`…`Ejercicio 4` `Cuestionario` `Jam Session`.
  - eight VIDEO items → `Lección 1` … `Lección 8`.
- So "Lesson / Lección" for a DB class = one VIDEO item. (Separately, the UI also calls the whole class a "lesson": top-bar `h1` is the class title, footer says `Lesson complete`, the sidebar lists classes under `Lessons`.)
- Anatomy of one tab (`lesson-top-bar.tsx:81-93`): a link to `/dashboard/course/<courseId>/class/<classId>?itemId=<id>`; `title` tooltip = the item's own title; content top-to-bottom:
  - heading row: [kids world only: emoji `🎬` VIDEO / `🥁` EXERCISE / `🧩` QUIZ / `🎵` other, `:85`] + [active tab only: a check icon, `:86`] + [while navigating: spinner, aria `Opening activity` / `Abriendo actividad`, `:21-25`] + the label.
  - EXERCISE tabs only: the item title on a second line (`.lx-part-name`, 12px regular, max 160px, wraps) (`:90`, `lesson-mode.css:326`). VIDEO / QUIZ / JAM tabs show the label only.
  - done tabs carry a screen-reader-only `Done` / `Hecho` (`:91`, `en.json:2292`). There is no visible done mark on a tab.
  - the 3px progress track exists in the DOM but is hidden by the shared strip CSS (`app/globals.css:2014`).
- Strip styling (`app/globals.css:1992-2015`, `lesson-mode.css:425-430`): own full-width row under the title row; equal-width columns (`grid-auto-columns: minmax(110px, 1fr)`), horizontal scroll when they do not fit, the active tab is scrolled into view (`lesson-top-bar.tsx:49-65`); 2px bottom border on the strip; no filled rectangles; a small chevron between tabs (`:2003-2008`); active tab = primary-colored text + 3px primary underline (`:2009-2012`); hover = primary text. nav aria-label `Lesson parts` / `Partes de la lección` (`en.json:2291`).
- JAM_SESSION: an ordinary tab like any other item, wherever its `order_index` puts it (normally last). Its body is the Jam card (section 5).

### 1.4 "Codex-…" items

- There is NO title-based rule. Nothing in `app/`, `components/` or `lib/` tests a title for a `Codex-` prefix (the only hits are test fixtures naming two items `Codex-Ritmo_Basico` and `Codex-Variaciones`: `lib/courses/__tests__/local-timbal-ritmo.test.ts:9`, `local-timbal-variaciones.test.ts:10`).
- What exists is an id-based replacement for three timbal classes, `replaceTimbalIntroItems()` in `lib/courses/local-timbal-intro.ts:30-50`, applied on the class page (`page.tsx:88-89`) and in the sidebar structure (`lib/courses/local-timbal-intro.ts:52-60`, called from `app/actions/course-student.ts:34`). It runs when `usesLocalTimbalIntro()` is true: in production unless `LMM_PUBLISHED_CONTENT=disabled`, or in development on localhost (`local-timbal-intro.ts:21-26`, `lib/release/content.ts:3-5`).
  - Class `2f9d9d9d-…` (Variaciones): the uploaded "source" item `c5c5d036-…` is removed from the item list (no tab), and the original lesson item `9a8d288b-…` keeps its tab, title, notes and completion but plays `/local-course-assets/codex-variaciones/preview.mp4` with trims reset and default ES/EN subtitle tracks (`:32-41`).
  - Class `d6c3b163-…` (Ritmo básico): source items `c48701c9-…` and `c40a1fcf-…` are removed; original item `b987150e-…` plays `/local-course-assets/codex-ritmo/codex-ritmo-audio-corrected.mp4` (`:43-46`).
  - Class `aacdccc9-…` (intro): source item `eb756201-…` is simply removed from the list (`:49`).
  - A deep link carrying a removed source `itemId` opens the original item instead (`page.tsx:90`).
- Net effect for the design: in those three classes the Codex upload is never a tab; it is the replacement video of the existing "Lección" tab. In any other class a VIDEO item whose title starts with `Codex-` is rendered as an ordinary Lesson tab — for students and admins alike (no hiding, no admin-only flag).
- Presentation layers are attached by video file, not by title: `lessonPresentationFor(src, …)` (`lib/playsense-studio/lesson-presentation.ts`, see section 3).

### 1.5 Edge cases

- Active item: `itemId` → index of that id, or 0 when the id is not in the class; else `item` index; clamped to the list (`page.tsx:115-119`). Opening the class with no query opens the first item.
- Class with zero items (`page.tsx:250-252`, `:257`):
  - no tab strip at all (`lesson-top-bar.tsx:76` renders it only when `parts.length > 0`);
  - body = centered muted text `No content available for this class yet.` / `Aún no hay contenido disponible para esta clase.` (`class-viewer-empty.tsx:8-10`, `en.json:1729`);
  - action bar: badge ▶, `Lesson in progress` / `Lección en progreso`, detail `0 of 0 parts completed` / `0 de 0 partes completadas`, primary button `Next lesson` / `Siguiente lección` (or `Back to course` / `Volver al curso` on the last class) (`lesson-progress-summary.ts:56-69`, `lesson-action-bar.tsx:40-41`);
  - bottom navigation centre shows the class title (no activity label) (`activity-sequence.ts:21`, `course-sequence-navigation.tsx:19`);
  - comments still render below;
  - kids world + one of the 14 timbal classes with a classroom scene: the classroom is drawn and its blackboard shows a "waiting" stage — scene emoji, a timbales drawing (aria `Timbales on our stage` / `Timbales en nuestro escenario`), the scene title, and `The stage is ready for this class video.` / `El escenario está listo para el video de esta clase.` (`page.tsx:173`, `lesson-mode-shell.tsx:155`, `components/learning-mode/theater/timbal-theater.tsx:110-122`). The same waiting stage is used when the class has exactly one VIDEO item with no `video_url`, no `soundslice_embed_url` and no `rich_content`.
- VIDEO item with no `video_url` and no `soundslice_embed_url` (`class-item-renderer.tsx:257-273`): a rounded card containing a 16:9 muted box with a single centered video-camera icon (48px, muted) — no text, no button. The description / notes block (`LessonWrittenContent`) still renders below when authored. The tab and the bottom bar behave normally; because the action bar has no transport, it shows the read-aloud control (`Listen to lesson` / `Escuchar la lección`, section 2.6). The item can never become "complete" (completion needs a media `ended` event), but `Next` is always available.
- VIDEO item with only `soundslice_embed_url` (`class-item-renderer.tsx:260-266`): a rounded card with a 16:9 black box holding the Soundslice `<iframe title="Lesson player" allow="autoplay; fullscreen">` (`lesson-media-embed.tsx:33`; `api=1` is appended for soundslice.com so the app hears `ssAudioEnd` and marks the item complete, `:13-27`). None of the app's transport, watermark, layers or score UI — the iframe is Soundslice's own player. NOTE: the same embed card is also what a VIDEO item with BOTH `video_url` and `soundslice_embed_url` gets when it has no score sections (`:246` requires `!item.soundslice_embed_url` for the app player); with score sections the app workspace wins (`:210-245`).
- Paywalled class (`!classes.is_free` and the user has no access, `page.tsx:128-129`, `:186-199`): no tabs, no comments; body = `ClassViewerLocked` card (`class-viewer-locked.tsx:15-34`): lock icon in a ringed circle, `This lesson is locked` / `Esta lección está bloqueada`, `Subscribe to unlock this lesson and get access to all videos, backing tracks, and interactive sheet music.` / `Suscríbete para desbloquear esta lección y obtener acceso a todos los videos, pistas de acompañamiento y partituras interactivas.`; the action bar gets: lock badge + the same title, ghost button `Back to Course` / `Volver al curso`, primary button (lock icon) `Subscribe to Unlock` / `Suscríbete para desbloquear` (`en.json:1731-1734`).
- "About This Lesson" card: only under the FIRST item (`activeIndex === 0`), when the class has a description that differs from that item's description: bordered card, heading `About This Lesson` / `Sobre esta lección`, the class description as pre-wrapped muted text (`page.tsx:248`, `en.json` key `dashboard.pages.modules.aboutLesson`).


---

## 2. CLASS CHROME

Short paths used below: `LM/` = `components/class-viewer/lesson-viewer/lesson-mode/`, `LV/` = `components/class-viewer/lesson-viewer/`, `page.tsx` = `app/dashboard/course/[courseId]/class/[classId]/page.tsx`. Dictionary refs (`en.json:N`) are the same line in `es.json`.

### 2.1 Regions of the screen (desktop, left → right, top → bottom)

1. Global app rail — 64px, expands to 264px on hover and overlays the page (`components/dashboard/dashboard-sidebar.tsx:70-76`); shown from 768px up (`hidden … md:flex`). It stays visible inside a class (`components/dashboard/dashboard-layout-client.tsx:62-71`).
2. Course sidebar ("learning pathway") — 288px, collapsible to 72px; shown from 1024px up (`LV/lesson-sidebar.tsx:90,176`, `LM/lesson-mode.css:300-303`).
3. Main column (`.lx-main`, 3 rows: top bar / stage / bottom, `LM/lesson-mode.css:5`):
   - top bar (`LM/lesson-top-bar.tsx:66-109`): row 1 = title block (left) + icon cluster (right); row 2 = activity tab strip full width (`LM/lesson-mode.css:425-428`);
   - stage (`<main class="lx-stage">`, the ONLY scrolling region, `LM/lesson-mode.css:6`): activity content, then the comments block (`LM/lesson-mode-shell.tsx:152-164`); content max width 1680px, centered (`LM/lesson-mode.css:274`);
   - bottom block (`.lx-bottom`, never scrolls): collapse tab + action bar + course sequence navigation (`LM/lesson-mode-shell.tsx:165-179`).
4. Floating: the gold Do4/C4 star (2.5). Overlay on demand: the right drawer (2.9) and the end-of-class celebration (2.8).
- The regular dashboard header (search, notifications, etc.) is NOT rendered in a class (`dashboard-layout-client.tsx:62-71` has no `header`).

### 2.2 Top bar, left to right

Row 1, left (`.lx-title`, `LM/lesson-top-bar.tsx:67-74`):
- Breadcrumb (nav aria `Course and module` / `Curso y módulo`, `en.json:2290`): `{course title}` (link to the course page) `›` (small chevron icon) `{module title}` (link to the module overview `/dashboard/course/<id>/module/<sectionId>`). 13px, muted, one line, each link truncates with an ellipsis (`LM/lesson-mode.css:57-59,281`).
- `<h1>` = the CLASS title (not the item title). 18px, weight 800, one line with ellipsis; native tooltip = full title (`LM/lesson-top-bar.tsx:73`, `LM/lesson-mode.css:60,280`).

Row 1, right (`.lx-right`, gap 6px, `LM/lesson-top-bar.tsx:97-108`), in this order:
1. Full-screen button — bordered 36px button, primary-colored border and icon, icon only (`Maximize`, 18px); aria-label + tooltip `Full screen` / `Pantalla completa`; when active `Exit full screen` / `Salir de pantalla completa` with the `Minimize` icon and `aria-pressed=true` (`dashboard-layout-client.tsx:51-60`, `components/dashboard/student-fullscreen.css:2`). See 2.4.
2. Streak chip — a pill link to `/dashboard/progress`: flame icon + the number of days. With a streak: primary tint background, primary text, filled flame; with 0: grey pill, `0`. Tooltip / aria: `{count} day learning streak!` / `¡Racha de {count} día aprendiendo!`, plural `{count} days learning streak!` / `¡Racha de {count} días aprendiendo!`, zero `Start learning to build your streak!` / `¡Empieza a aprender para construir tu racha!` (`components/dashboard/header-streak.tsx:13-38`, `en.json:2027-2029`).
3. About & comments — 36px ghost icon button, icon `MessageSquareText`; aria + tooltip `About & comments` / `Acerca de y comentarios` (`en.json:2293`). Opens the right drawer (2.9).
4. Close lesson — 36px ghost icon button, icon `X`, link back to the course page; aria + tooltip `Close lesson` / `Cerrar lección` (`en.json:2294`).

Row 2: the activity tab strip (rule and anatomy in 1.3).

NOT in the top bar (say so in the design, do not invent them): no language selector, no theme toggle, no world switch, no settings gear, no progress percentage, no avatar.

### 2.3 Language, theme and world switch — where they really live

All three are rows in the footer of the GLOBAL app rail, in this order (`components/dashboard/dashboard-sidebar.tsx:116-119`): language → learning mode (world) → theme → Settings → account row.
- Language (`components/language-toggle.tsx`, `variant="rail"`): a row with a small badge showing the current short code `EN` / `ES` and, when the rail is expanded, the label `Language` / `Idioma` (`en.json:41`) and an inline group of the two short labels; clicking flips the language. aria `Change language: Español` / `Cambiar idioma: English` (`language-toggle.tsx:47`, `en.json:42`, labels `lib/i18n/index.ts:18-26`: `English`, `Español`, `EN`, `ES`).
- World switch (`components/learning-mode-toggle.tsx:16-43`): a row with a rainbow icon and the label `Learning mode` / `Modo de aprendizaje`; aria + tooltip `Learning mode: Classic world` / `Modo de aprendizaje: Mundo clásico` (or `… Kids world` / `… Mundo infantil`). Clicking opens a dropdown to the right with a heading (the same label) and two radio items, each at least 44px high: book icon + `Classic world` / `Mundo clásico`; rainbow icon (primary color) + `Kids world` / `Mundo infantil`. The choice is stored on the device (localStorage `lmm-learning-mode`) and applies to every course.
- Theme (`components/theme-toggle.tsx:30-47`): a row with a sun (light) or moon (dark) icon and, expanded, `Theme: Dark` / `Tema: Oscuro` or `Theme: Light` / `Tema: Claro` (`en.json:78-80`); aria `Switch to light mode` / `Cambiar al modo claro` or `Switch to dark mode` / `Cambiar al modo oscuro` (`en.json:75-76`). One click toggles.
- Rest of the global rail, for completeness (`components/dashboard/nav-items.ts:33-70`, `en.json:915-948`): brand mark (link home); groups `Learn` / `Aprender`: `Home` / `Inicio`, `My Courses` / `Mis Cursos` (active inside a class), `My Progress` / `Mi progreso`; `Discover` / `Descubrir`: `Browse Courses` / `Explorar Cursos`, `Teachers` / `Maestros`, `Master Class`, `Achievements` / `Logros`; `Connect` / `Conectar`: `Teacher Feedback` / `Comentarios del Maestro`, `Community` / `Comunidad`; `Tools` / `Herramientas`: `Tuner` / `Afinador`, `Play Sense`; role-gated `Manage` / `Gestionar`: `Teacher Portal` / `Portal de Maestros`, `Admin Panel` / `Panel de Admin`; then the three toggles, `Settings` / `Configuración`, and the account row (avatar, name, `Member` / `Miembro` or `Free plan` / `Plan gratuito`).
- Kids classroom has its own extra controls inside the classroom header (only in the 14 timbal classes that have a scene, only in kids world; `components/learning-mode/theater/timbal-theater.tsx:76-81`): group aria `Classroom setting` / `Ambiente del aula` with three buttons `☀ Day` / `☀ Día`, `☾ Night` / `☾ Noche`, `Ⅱ Animations` or `▷ Animations` / `Animaciones`. These change the classroom drawing only, not the app theme.
- GAP AS CODED (phones, <768px): the global rail is hidden; its phone replacement (`MobileNavSheet`, which holds the same three toggles, `components/dashboard/mobile-nav.tsx:76-80`) can only be opened from the hamburger in the dashboard header, and that header is not rendered in a class; the phone tab bar is also hidden on `/dashboard/course/…` (`mobile-nav.tsx:21,107`). So inside a class on a phone there is no way to reach language / world / theme, except the language icon that appears in app full-screen mode (2.4). This contradicts the client's rule "language selector accessible in every shell"; treat it as a known gap, not as a design decision.

### 2.4 Full screen (two different things)

- App full screen (the top-bar button, 2.2): NOT the browser fullscreen API — it only hides chrome with CSS (`components/dashboard/student-fullscreen.css:4-24`): global rail, course sidebar, the whole top bar (title, tabs), the bottom block (action bar + course navigation) all disappear; the stage fills the window with 4px padding and 48px reserved at the top. A fixed control group stays at top-right (right 12px, top 8px): [language dropdown icon button (only in this mode)] + [`Exit full screen` / `Salir de pantalla completa` button]. `Escape` leaves the mode (`dashboard-layout-client.tsx:40-50`).
- Video full screen: a separate button inside each player's transport bar (browser fullscreen of the player; section 3).

### 2.5 Reference pitch star (Do4 / C4)

- Global component `components/reference-pitch.tsx`, mounted once in `app/layout.tsx`; visible on every path matching `/(dashboard|admin)/(course|courses|playsense)…` (`reference-pitch.tsx:13`), so on every class, in both worlds and both themes; in browser fullscreen it is re-parented into the fullscreen element.
- Look: a five-pointed gold star (gradient cream → gold → amber, darker drop edge) with two small beamed notes drawn in brown at its centre, and a small pill label under/next to it reading `C4` (EN) / `Do4` (ES) (`reference-pitch.tsx:83-90`). About 38px.
- Behaviour: click/tap plays a 1.6-second soft digital tone (triangle wave) at C4; it can be dragged anywhere (pointer or arrow keys, 16px steps) and stays between the top bar and the bottom block. Default position: left edge of the stage + 12px, about mid-height.
- Strings: tooltip `C4 · Click to hear. Drag to move; arrow keys also move the star.` / `Do4 · Clic para escuchar. Arrastra para mover; también puedes usar las flechas del teclado.`; aria `Hear reference pitch C4, middle C` / `Escuchar referencia de Do4, do central`; status `Playing C4` / `Sonando Do4`; error (visible) `Unable to play. Tap the star again.` / `No se pudo reproducir. Vuelve a tocar la estrella.` (`reference-pitch.tsx:82,92`).

### 2.6 Bottom block: collapse tab, action bar, course navigation

Collapse / show control (`LM/lesson-mode-shell.tsx:165-174`, `LM/lesson-mode.css:384-389`):
- A small tab, 44×28px, attached to the top edge of the bottom block at its right end (12px from the right), rounded top corners, 1px border in sand-gold `#dfbc73`, card background; hover = light orange `#ffdfaa` with brown icon. Icon: chevron-down while the bar is shown, chevron-up while hidden.
- aria-label + tooltip: shown state `Collapse controls and navigation` / `Recoger controles y navegación`; hidden state `Show controls and navigation` / `Mostrar controles y navegación`.
- Collapsing hides BOTH the action bar and the course navigation (a 12px strip remains with the tab). Nothing is unmounted, so playback and answers are kept. Same control in classic and kids world.

Action bar (`LM/lesson-action-bar.tsx:43-72`, styles `LM/lesson-mode.css:15-51`) — a card-colored strip with a 2px top border; on that border a thin primary progress line fills left→right with completed parts / total parts (aria `Lesson progress` / `Progreso de la lección`, `en.json:2060`). Default content, left to right:
1. [only when there is a previous part in this class] square 36px button with a left chevron, primary tint — link to the previous part; aria `Previous` / `Anterior` (`en.json:1822`).
2. [only on a VIDEO item that has no player transport, i.e. no video file] the read-aloud control `Listen to lesson` / `Escuchar la lección` (section 3.9).
3. Message: a 44px round badge with an icon + a bold title (16px, weight 800) + a muted detail line (13px):
   - not completed: play icon, `Lesson in progress` / `Lección en progreso`, detail `{count} of {total} parts completed` / `{count} de {total} partes completadas` (`en.json:2071,2077`);
   - saving: spinner, `Saving your progress…` / `Guardando tu progreso…`;
   - save failed: warning icon, `Progress could not be saved` / `No se pudo guardar el progreso` + ghost button (rotate icon) `Retry saving` / `Volver a guardar` (`en.json:2073-2074`);
   - half done (EXERCISE with both a graded take and questions): `Practice complete` / `Práctica completada` + `Finish the questions to complete this part.` / `Termina las preguntas para completar esta parte.`, or `Questions complete` / `Preguntas completadas` + `Finish the exercise to complete this part.` / `Termina el ejercicio para completar esta parte.` (`en.json:2067-2070`);
   - this part completed: check icon, title by type `Video complete` / `Video completado`, `Quiz complete` / `Cuestionario completado`, `Exercise complete` / `Ejercicio completado`, `Jam session complete` / `Sesión de jam completada` (`en.json:2063-2066`); detail `Up next: {title}` / `A continuación: {title}` (title = next item's title, or the next class title after the last item) (`en.json:2075`, `page.tsx:270`);
   - every part of the class completed: `Lesson complete` / `Lección completada` (`en.json:2061`).
   (rules: `lib/courses/lesson-progress-summary.ts:59-69`.)
4. Primary button (the app's "chunky" primary style) with a right arrow, at the far right: `Next` / `Siguiente` when another part follows in this class; `Next lesson` / `Siguiente lección` on the last part when another class follows; `Back to course` / `Volver al curso` on the last part of the last class; `Finish lesson` / `Terminar lección` when pressing it will open the celebration (the last part, with the whole class finished during this visit) (`LM/lesson-action-bar.tsx:40-41,65-69`, `LM/lesson-mode-shell.tsx:106,176`, `en.json:51,2058-2059,2448`). `Next` is never disabled: a student can always move on without completing.
- Activities REPLACE this default content while they need the bar (quiz check/continue, exercise states, celebration) and can tint it: success = green tint with green badge, danger = red tint (`LM/lesson-mode.css:18-19,37-40`). Those states are listed in sections 4 and 6.
- IMPORTANT for every item that has a video player: the action bar is not drawn as a strip at all. It is moved INTO the player's transport bar, next to the metronome controls, and reduced to the button(s) only — message, progress line and previous-chevron are hidden, buttons shrink to about 28px high, 11px text (`LM/lesson-action-bar.tsx:73-77`, `LM/lesson-mode.css:419-422`). The bottom block then shows only the course navigation row.
- Kids world: same content, more compact (30px badge, 13px title, 32px buttons) on cream paper with a 3px sand-gold top border (`LM/lesson-mode.css:360,397-402`).

Course sequence navigation — Previous / Current / Next (`LM/lesson-sequence.tsx:7-16`, `components/solfeo/course-sequence-navigation.tsx:14-34`, `lib/courses/activity-sequence.ts:19-23`, CSS `app/globals.css:2039-2057`):
- One compact row under the action bar: a 3-column navigation centered (max ~768px), and the LMM logo image at the far right of the row (decorative, not a link).
- Left cell: `‹ {title}` — the previous destination. Inside a class it is the previous item, written `{tab label} · {item title}` (e.g. `Lección 1 · Introducción`); on the first item it is the previous CLASS title; on the very first class it is the greyed, disabled text `Start of course` / `Inicio del curso`. Hidden-but-accessible label: `Previous: {title}` / `Anterior: {title}`.
- Centre cell: a filled primary-colored pill showing ONLY the active activity label, exactly as on its tab (`Lección`, `Ejercicio 2`, `Cuestionario`, `Jam Session` …). It is not clickable on this route. aria `Restart: {label}` / `Volver al inicio: {label}`.
- Right cell: `{title} ›` — the next item (`{tab label} · {item title}`), or after the last item the next CLASS title, or greyed `End of course` / `Fin del curso`. Hidden label `Next: {title}` / `Siguiente: {title}`.
- No visible words "Previous", "Next" or "You are here" (they exist only as accessible labels). Text 12px medium, one line with ellipsis; hover = primary text. nav aria `Course sequence` / `Secuencia del curso`.
- Order = the same ordered classes as the sidebar, crossing module boundaries.

### 2.7 Progress, completion, and the course sidebar

How a part becomes "complete" (`lib/courses/lesson-completion.ts:9-17`, `LV/lesson-progress-context.tsx:65-79`, `app/actions/progress.ts:223-251`):
- There is NO "mark as complete" button on this route (the strings `Mark as completed` / `Marcar como completada` exist in the dictionary, `en.json:2080`, but the component that used them is not mounted here).
- VIDEO and JAM_SESSION: complete when the media plays to its end (or the Soundslice player reports its end).
- QUIZ: complete when the questions are finished.
- EXERCISE: needs a finished graded take when it has a score, and/or the finished questions when it has questions.
- Consequences to keep in mind: a VIDEO item without media can never complete; an EXERCISE that is video-only (no score, no questions) has no requirement registered and never becomes complete either. Neither blocks navigation.
- Saving is automatic; feedback appears in the action bar (2.6) and on the sidebar ring.

Where completion shows:
- Tabs: nothing visible (screen-reader `Done` / `Hecho` only; 1.3).
- Action bar: progress line + message (2.6).
- Sidebar: per-class ring / check (below).
- Celebration when the class is finished (2.8).

Course sidebar, expanded 288px (`LV/lesson-sidebar.tsx:172-252`):
- Header: course thumbnail (or initials tile) + small uppercase kicker `Learning pathway` / `Ruta de aprendizaje` (kids world: `My music adventure` / `Mi aventura musical`) + course title; at the right a collapse button, aria `Collapse menu` / `Contraer menú` (`:198,203`, `en.json:2045,2051`).
- One block per module (`SidebarModule`, `:256-357`): optional badge `You are here` / `Estás aquí` (shown on the current module only while its list is collapsed, `:299`); uppercase terracotta kicker `Module {n}` / `Módulo {n}` (`en.json:2046`); module title (14px bold; primary-colored when highlighted; links to the module overview); module description (2 lines, only while open); a chevron button to open/close the list, aria `Show or hide lessons for {title}` / `Mostrar u ocultar las lecciones de {title}` (`en.json:2052`). Only the module containing the current class is open by default.
- Inside an open module: small uppercase label `Lessons` / `Lecciones` (`en.json:1534`; kids: `Little adventures` / `Pequeñas aventuras`, `:342`), then one row per CLASS (`LessonRow`, `:359-430`): [3px accent bar when current] [number box `01`, `02` … two digits; the numbering restarts at `01` in each module, `LV/lesson-sidebar.tsx:78-82`] [class title, 14px, wraps to as many lines as needed] [status button at the right].
- Row states (`lib/courses/structure.ts:37-46`):
  - current: primary accent bar, tinted row, semibold title; ring in primary;
  - completed (all its items done): green check in the ring, number in green;
  - locked (class not free and no access): a lock icon replaces the number, row at 70% opacity, a lock inside a bordered circle at the right; still a link (opens the locked screen, 1.5);
  - available: plain number; ring shows the fraction of items done, with a small play icon inside.
  - There is NO "free" badge or label in this sidebar: a free class simply is not locked.
- Footer: teacher avatar/initials + `Taught by` / `Impartido por` + name (`:228-250`, `en.json:2047`).
- Collapsed 72px variant (`:84-170`): course thumbnail, expand button (aria `Expand menu` / `Expandir menú`), one numbered dot per class for the whole course in order (`01` … restarting per module, lock icon when locked; tooltip `Lesson {n} — {title}` / `Lección {n} — {title}`), teacher avatar at the bottom (tooltip `Taught by {name}` / `Impartido por {name}`).
- Kids world: numbers are replaced by small illustrated icons and each module shows a "world" name above its title (`:143,310,417`; names from `components/learning-mode/subjects.ts:17-20`, fallback `Music adventure {n}` / `Aventura musical {n}`).

### 2.8 End-of-class celebration ("Lesson done")

- Shown instead of the stage content when the student presses the primary button on the LAST part and every part of the class is complete, with at least one of them completed during this visit (`LM/lesson-mode-shell.tsx:100-106,162`). Layout (`LM/lesson-done.tsx:39-107`), top to bottom:
  - confetti;
  - hero row: big flame with the streak number flipping from the old to the new value and `day streak` / `día de racha` (plural `días de racha`); beside it eyebrow `Lesson complete` / `Lección completada`, heading `{class title}, done.` / `{class title}, lista.`, text `{count} of {goal} lessons this week.` / `{count} de {goal} lecciones esta semana.` followed by `{count} more to hit your weekly goal.` / `{count} más para cumplir tu meta semanal.` (singular `One more to hit your weekly goal.` / `Una más para cumplir tu meta semanal.`) or `Weekly goal reached. ¡Qué sabor!` / `Meta semanal cumplida. ¡Qué sabor!`; a row of 6 segments (weekly goal = 6, `lib/dashboard/practice-calendar.ts:4`), aria `Weekly goal` / `Meta semanal` (`en.json:2320-2329`);
  - grid of achievement cards: medal icon, achievement title, right-aligned `{value}/{goal} lessons` / `{value}/{goal} lecciones` or `{value}/{goal} days` / `{value}/{goal} días`, or `Unlocked!` / `¡Desbloqueado!`, and a progress bar that grows (`en.json:2330-2332`);
  - next class card (when there is one): type icon, eyebrow `Up next` / `Sigue`, class title, `Video` | `Play along` / `Toca junto` | `Quiz` | `Lesson` / `Lección` + ` · {count} min`, chevron (`en.json:2303-2308,2333`).
- Action bar during the celebration (green "success" tint): trophy badge, `Saved to your progress` / `Guardado en tu progreso`, detail `{class title} · {count} parts` / `{class title} · {count} partes` (one: `· 1 part` / `· 1 parte`) or, on the last class of the course, `You finished the last lesson of this course.` / `Terminaste la última lección de este curso.`; buttons `Back to course` / `Volver al curso` (ghost when a next class exists) and `Next lesson` / `Siguiente lección` with a right arrow (`LM/lesson-done.tsx:97-106`, `en.json:2334-2338,2295`).

### 2.9 Right drawer ("About & comments")

- Right sheet, width `min(400px, 92vw)` (`LM/lesson-drawer.tsx:47-83`). Sticky header: the class title (18px, weight 800) and a segmented tab control: `About` / `Acerca de`; `Comments` / `Comentarios` or `Comments · {count}` / `Comentarios · {count}`; `Lessons` / `Lecciones` (this third tab exists only below 768px) (`:39-43`, `en.json:2312-2315`). Standard sheet close (X).
- About tab: pills — clock icon + the active item's video duration; bar-chart icon + level `Beginner` / `Principiante`, `Intermediate` / `Intermedio`, `Advanced` / `Avanzado` (`en.json:1688-1690`); teacher avatar/initials + name — then the class description as paragraphs, or `No description for this lesson yet.` / `Esta lección aún no tiene descripción.` (`:63-76`, `en.json:2317`).
- Comments tab: does NOT contain the comments. It holds one button: `View discussion below the lesson` / `Ver conversación debajo de la lección`, which closes the drawer and scrolls the stage to the comments block (`LM/lesson-mode-shell.tsx:182-191`).
- Lessons tab (phones): the classes of the current module as a list — a dot with a check (done), play (current) or the number; class title; `You are here` / `Estás aquí` on the current one; a line `Video` / `Play along`·`Toca junto` / `Quiz` / `Lesson`·`Lección` + ` · {count} min`; a lock icon on paywalled classes (aria `Included with a subscription` / `Incluida con una suscripción`) (`LM/lesson-rail.tsx:37-59`, `en.json:2301-2308`).

### 2.10 Comments block (below the activity, inside the scrolling stage)

- Position: after the activity content and its notes, separated by a top border, max width 1200px, centered (`LM/lesson-mode-shell.tsx:156-160`). It belongs to the CLASS: the same thread under every tab of the class. Not shown on a locked class.
- Card (`components/comments/comments-section.tsx:118-147`):
  - title row: speech-bubble icon + `Discussion` / `Discusión` + a count badge when there are comments (`en.json:2089`);
  - new-comment form first (`components/comments/comment-form.tsx`): 3-row textarea, placeholder `Write a comment...` / `Escribe un comentario...`; under it, left the hint `Press Cmd+Enter to submit` / `Presiona Cmd+Enter para enviar`, right the button (send icon) `Post` / `Publicar` (while sending `Posting...` / `Publicando...`) (`en.json:2091-2095`);
  - then the threads separated by hairlines, or the empty text `No comments yet. Be the first to start the discussion!` / `Aún no hay comentarios. ¡Sé el primero en iniciar la conversación!` (`en.json:2090`).
- One comment (`components/comments/comment-thread.tsx`): avatar (or initials) · author name (or `Anonymous` / `Anónimo`) · an amber outline badge `Instructor` (literal, same in both languages) when the author is an admin · relative time (`just now` / `justo ahora`, `5m ago` / `hace 5 min`, hours, days, `w` / `sem`, months, years — `lib/time-ago.ts`) · `(edited)` / `(editado)` when edited; the text; reaction chips `emoji count` (the student's own reactions tinted primary); action row: `Reply` / `Responder` (speech-bubble icon), an add-reaction button (smiley-plus icon) that opens a 4×2 emoji grid `👍 ❤️ 🔥 💯 👏 🎵 ⭐ 🤯` (`components/comments/reaction-bar.tsx:24`), a quick `👍` button when the comment has no reactions yet, and for the author only `Delete` / `Eliminar` (trash icon; browser confirm `Delete this comment?` / `¿Eliminar este comentario?`) (`en.json:2096-2100`).
- Replies: `Reply` opens an inline form (placeholder `Write a reply...` / `Escribe una respuesta...`, with `Cancel` / `Cancelar`). Replies are nested, indented 40px with a 2px left border; replying is offered down to three levels deep (`comment-thread.tsx:67,104`).
- Sorting: none offered. Oldest first (`app/actions/comments.ts:124`), a new comment is appended at the end. No pagination, no edit action in the UI, no pinning, no "sort by" control.

---

## 3. VIDEO ITEM ("Lección" tab)

Short paths: `CIR` = `components/class-viewer/class-item-renderer.tsx`, `LVP` = `components/class-viewer/lesson-viewer/lesson-video-player.tsx`, `PSP` = `components/playsense-studio/player/playsense-studio-player.tsx`, `TB` = `components/playsense-studio/player/transport/transport-bar.tsx`, `CHR` = `components/playsense-studio/player/transport/chronometer-control.tsx`, `SW` = `components/playsense-studio/player/split-workspace.tsx`, `ui.json` = `lib/playsense-studio/i18n/ui.json` (English key → Spanish text; only strings passed through `st()` are translated).

### 3.1 Which surface a VIDEO item gets (`CIR:209-274`)

| Item data | What renders |
|---|---|
| `video_url` + at least one score section placed on the video with a sync map | Watch workspace: video pane + synchronized score pane (`PlaysenseStudioPlayer layout="split"`, `CIR:212-227`) — 3.11 |
| `video_url` + a score section that is not placed/synced yet | the same workspace, cursor follows the score tempo (`CIR:231-245`) |
| `video_url` only (no `soundslice_embed_url`) | video-only player `LessonVideoPlayer` (`CIR:246-256`) — 3.2 |
| `soundslice_embed_url` (alone, or with `video_url` but no score sections) | card with the Soundslice iframe (1.5) |
| nothing | card with a camera icon (1.5) |

- Under every variant: the description / notes block (3.8). Above nothing: the item title is NOT printed in the body (only the class title in the top bar and the item title as the tab tooltip).
- Watch owns its own video, score, BPM and sync; nothing is borrowed from a graded exercise.

### 3.2 Video-only player (`LVP:310-391`)

- One rounded box (16px radius, 1px border, black background, warm shadow), full content width; inside, top to bottom: the video picture (16:9, contained, max height `max(200px, 100dvh − 360px)`), then a card-colored strip holding the shared transport bar (3.3).
- Layers over the picture: count-in number (when a pre-count is running: one huge mono primary-colored digit centered, `LVP:333`); LMM watermark (3.5); presentation layers (3.6); exercise guidance card for the few items that have a profile (section 4.2).
- First-play overlay (`LVP:353-365`): before the first play, a centered 80px primary circle with a white play triangle over the whole picture; aria `Play video` / `Reproducir video` (`en.json:2235`). It is NOT shown when the video has presentation layers or a guidance profile (then the poster or start card shows instead). Clicking the picture at any time toggles play/pause (`LVP:343`).
- Poster: videos with presentation layers show an authored poster image before first play (`/local-course-assets/patricio-lesson-opening.svg`, `lib/playsense-studio/lesson-presentation.ts:39`). COULD NOT DETERMINE its look: the file is in a git-ignored local folder and is not in this checkout.
- Keyboard on the focused player (`LVP:255-294`): Space / `k` play-pause, ←/→ ±5 s, ↑/↓ volume ±10 %, `f` fullscreen, `m` mute.
- Dub failure note (thin card-colored line above the transport): `Dub unavailable. Original audio restored.` / `Doblaje no disponible. Se restauró el original.` (`LVP:367`).
- Trims (`video_trim_in/out_seconds`) shorten the timeline the student sees; time and scrubber start at 0:00 of the trimmed clip (`LVP:132-161`).
- DEAD CODE, do not draw: the old dark overlay control bar in the same file (`LVP:392-620`: speed list 0.5–2×, a combined "Subtitles and audio" menu) is unreachable because `const sharedTransport = true` (`LVP:105`).

### 3.3 Transport bar — the one shared control bar (`TB:427-435`)

Used by the video-only player, the Watch workspace, exercise Watch videos and jam videos. Two rows: the scrubber on top (full width), then one row of controls that wraps when narrow. Visual order, left → right:

Row 1 — scrubber (`TB:172-250`):
- 4px rounded track (grey), played part filled primary, 2px × 10px primary playhead line. Whole row is an 18px-high drag target: click, drag (mouse/touch), keyboard Home / End / ←→ ±1 s. aria `Video position` / `Posición del video` (`TB:175`).
- Hover: a small black tooltip with the time `m:ss` above the pointer.
- Score sections (Watch workspace only): each placed section is painted on the track as a green block (`hsl(150 58% 42%)`), so the student sees where notation exists. No labels on them.
- A/B loop: `A` and `B` tick marks with tiny letters under the track, and a primary tint between them (stronger while the loop is on).

Row 2 — controls:
1. Play / Pause — 44px round primary gradient button (`st-play-btn`); aria `Play` / `Reproducir`, `Pause` / `Pausar` (`TB:254-260`, `ui.json:488-489`). No visible text.
2. Restart — icon button (counter-clockwise arrow); aria `Restart` / `Reiniciar` (`TB:262-264`, `ui.json:756`).
3. Time — mono text `0:42 / 3:15` (`TB:266-270`).
4. Loop cluster (`TB:277-308`):
   - `A` button — aria/tooltip `Set loop start (A)` / `Marcar inicio del loop (A)`;
   - `B` button (disabled until A is set) — `Set loop end (B)` / `Marcar fin del loop (B)`;
   - repeat-icon toggle — tooltip before A/B exist: `Mark A and B to loop a segment` / `Marca A y B para repetir un fragmento`; then `Loop on` / `Bucle activado`, `Loop off` / `Bucle desactivado` (`ui.json:760-761`);
   - `X` clear button, only while A or B is set — `Clear loop` / `Quitar bucle` (`ui.json:757`).
5. Subtitles — only when the item has subtitle tracks: a small boxed `CC` glyph button (primary-tinted when a track is on); aria/tooltip `Subtitles` / `Subtítulos` (`ui.json:758`). Opens a small popover above it listing `Off` / `Desactivado` (`ui.json:774`) and one row per track with its language name (`English`, `Español`, `Português`, `lib/subtitles/srt-to-vtt.ts:23-25`); the active row is primary-colored with a `•` (`TB:311-361`).
6. Metronome toggle — small bordered pill: sound-wave icon + `On` / `Activado` or `Off` / `Desactivado`; primary tint when on; aria/tooltip `Turn metronome off` / `Apagar metrónomo`, `Turn metronome on` / `Encender metrónomo` (`TB:364-368`, `ui.json:10-12`).
7. Chronometer button — a pendulum glyph + the current BPM number; opens the tempo popover (3.4) (`TB:369-381`, `CHR:205-262`). Tooltip is English only: `Chronometer — tempo & speed` (`CHR:214`).
8. Lesson action slot (`TB:382`) — the class's Next button lands here: a small primary button `Next` / `Siguiente` with a right arrow (or `Next lesson` / `Siguiente lección`, `Back to course` / `Volver al curso`, `Finish lesson` / `Terminar lección`, see 2.6). For exercises this is also where `Your turn` / `Tu turno` appears (section 4).
9. Right-aligned group (`TB:386-410`): fullscreen icon button (aria `Fullscreen` / `Pantalla completa`, `Exit fullscreen` / `Salir de pantalla completa`, `en.json:2248-2249`; browser fullscreen of the player box, transport stays visible at the bottom); speaker / muted-speaker icon button (tooltip English only: `Mute the reference video` / `Unmute the reference video`, `TB:394`); volume slider, 80px (aria `Reference video volume` / `Volumen del vídeo de referencia`, `ui.json:759`; tooltip English only `Reference video — 80%`).

Not in the bar: no speed dropdown (speed lives in the chronometer), no audio-language selector, no picture-in-picture, no download, no quality selector, no "skip 10 s" buttons. The browser's native controls, download and remote playback are suppressed and the context menu is blocked (`LVP:334`).

### 3.4 Chronometer popover (tempo, speed, click, pre-count) (`CHR:83-203`)

Opens above the chronometer button, 236px wide. Top to bottom:
- pendulum animation + big BPM number + `BPM` + the rate `1.00×`; `+` / `−` steppers at the side (aria `Increase tempo` / `Decrease tempo`, English only as coded);
- speed slider 0.1×–2× (step 0.05) with end labels `0.1×` and `2×` and a middle `1×` reset button (tooltip `Reset to normal speed`, English only);
- labelled number field `Tempo BPM` (`ui.json:691`, same in Spanish) with a note `{base} BPM = 1×`;
- two text buttons: `Reset original tempo` / `Restablecer tempo original` ` · {n} BPM`, and `Reset video speed` / `Restablecer velocidad del video` ` · 1×` (`CHR:162-163`, `ui.json:690,693`);
- pre-count: label + select `Pre-count` / `Cuenta previa` with options `Off` / `Desactivada`, `1 measure` / `1 compás`, `2 measures` / `2 compases` (default Off); while it counts, a big primary number appears next to it (`components/playsense-studio/shared/precount-control.tsx:5`, default `lib/playsense-studio/lesson-playback-defaults.ts:2`);
- `Click track` toggle button with a bell / crossed-bell icon (literal English, not translated, `CHR:178`); when on: a `Volume` slider with its value (literal English, `CHR:182`); when the video has no beat anchor a note `Not aligned to the recording here` (literal English, `CHR:200`).
- Changing BPM or speed is the same control (video rate = BPM ÷ base BPM).

### 3.5 Watermark (`components/playsense-studio/shared/video-watermark.tsx:16-87`, `app/globals.css:1923-1949`)

- The supplied LMM logo image `/lmm-video-watermark.png` (2904×489, kept in proportion), lower-right corner of the visible PICTURE (letterbox bars excluded): width = 18 % of the picture width, max 180px (×0.85 in the video-only player); right inset 2.2 %, bottom inset 3 % (raised to clear controls when needed); opacity .95; a hairline warm-orange glow line under the logo; not interactive.
- Present on every app video surface (video-only player, Watch pane, quiz intro video, exercise and jam media). Additionally the same logo sits at the right end of the bottom course navigation row (2.6).

### 3.6 Presentation layers over the lesson video (`components/playsense-studio/shared/lesson-presentation.tsx:25-91`)

- Scope: only videos that have an authored profile, matched by exact video file (`lib/playsense-studio/lesson-presentation.ts:71-80`): the timbal intro, "Ritmo básico de la cáscara", "Variaciones", and the "Cáscara paso a paso" exercise video. Every other video shows no layers and no toggle.
- All layers are drawn over the picture only (aligned to the picture box, never over letterbox bars or the transport), are click-through, and follow media time exactly (pause, seek, replay, speed). Fade in ~0.65 s, out ~0.45 s; with reduced motion they appear/disappear without animation.
- Hide/show control (always visible on such videos): a small dark translucent pill at the top-right of the picture (2 % / 3 % inset): sparkles icon + `Animations` / `Animaciones` + `✓` (on) or `—` (off); aria `Lesson animations` / `Animaciones de la lección`; tooltip `Show or hide animations` / `Mostrar u ocultar animaciones` (`lesson-presentation.tsx:73-76`). On narrow players the word is dropped and only icon + mark remain (`lesson-presentation.css:8-11`).
- Layer kinds and anatomy (all on a 1280×720 reference frame; `components/playsense-studio/shared/reference-presentation-cue.tsx:11-63`):
  - `instructor` — lower third: a 58 %-black band across the bottom (y 580–694 of 720); big heading (48px, weight 750) in brand red `#df4934` with the nickname part in off-white: `PATRICIO "el chino" DIAZ`; under it a 26px off-white label `MASTER INSTRUCTOR` / `INSTRUCTOR MASTER`.
  - `title` — same band; heading = the section title in red (e.g. `LEARNING` / `APRENDIENDO`, `FUNDAMENTALS` / `FUNDAMENTOS`, `BASIC RHYTHM` / `RITMO BÁSICO`, `VARIATION` / `VARIACIÓN`, `ALTERNATING` / `ALTERNANDO`), bold off-white subtitle under it (e.g. `TO PLAY SON ON TIMBALES` / `A TOCAR SON EN EL TIMBAL`, `“CÁSCARA”` / `"LA CÁSCARA"`, `SOBAO — SIMPLE — SLOW` / `SOBAO - SENCILLO - LENTO`). A "plain" variant omits the black band.
  - `timeline` — a red→yellow gradient tab with a big white decade label (`1920s-1930s`), over a dark horizontal axis with 7 dots and year labels `1900 1910 1920 · 1940 1950 1960`; the 1920–1940 span draws in red/yellow.
  - `genres` — a title (`Son` / `El Son`) circled by a hand-drawn dark-red loop at the upper left, then genre words appearing one by one at the right, each underlined by a hand-drawn arrow: `MAMBO`, `CHA CHA CHA`, `LATIN JAZZ`.
  - `teaching` — a large orange symbol (e.g. `>`) with a white bold label (`ACCENT` / `ACENTO`) and a one-line explanation (`Emphasize the stroke without rushing the pulse` / `Destaca el golpe sin acelerar el pulso`).
  - `heritage` — a full-frame parchment "board" covering the right 80 % of the picture: serif title `RHYTHMIC HERITAGE` / `HERENCIA RÍTMICA`, subtitles, four instrument cards with picture + name + two-line text, a three-step journey `AFRICA ▸ JOURNEY ▸ CUBA`, two note boxes, a timbal card, and a dark footer line (`components/playsense-studio/shared/ritmo-heritage.tsx:18-36`).
  - `instrument` — a small parchment card at the top-right (27 % wide): picture, title, two-line text (`ritmo-heritage.tsx:13-16`).
  - `son-influence` / `son-oriente` — full-frame illustrated parchment maps with many text panels (`De Cuba para el mundo: la influencia del son` / `From Cuba to the world: the influence of son`; `Región oriental de Cuba` / `Eastern region of Cuba`) (`son-influence-layer.tsx`, `son-oriente-layer.tsx`).
  - `rhythm-guide` — a dark navy rounded card (420×154 or 420×214, orange outline) placed per video: orange title; either four beat boxes `1 2 3 4` with the current beat lit orange, or a `CHA → SHOULDER` / `LOMO` technique line, or a two-row hand grid (`Right hand` / `Derecha` orange, `Left hand` / `Izquierda` light blue, 8 cells, current cell outlined) with counts `1 + 2 + 3 + 4 +`, or a mini one-bar percussion staff (`Timbal · 4/4` left, `LMM` right, `Bar 1` / `Compás 1`, x-noteheads, accents `>`, syllables `cha` / `u` / `chi` / `CHA`) (`ritmo-teaching-guide.tsx:17-52`).
  - `completion` and `archive` exist in the type list but nothing renders them and no profile uses them.
- Extra synchronized layers a profile can carry (same toggle hides them):
  - spoken count — when the instructor counts aloud: four number tiles `1 2 3 4` in a dark translucent pill centered at 23 % from the bottom; the spoken number is lit orange (`lesson-presentation.tsx:80-82`, `lesson-presentation.css:57-59`); aria `Count: 3` / `Cuenta: 3`. Shown only during authored count windows.
  - vocal rhythm ("sing it") — navy card top-left with `CÁSCARA · FIRST BAR` / `CÁSCARA · PRIMER COMPÁS`, a mini staff with syllables (`cha`, `u`) highlighting in time, and an orange speech tag `Sing it!` / `¡Cántala!` (`vocal-rhythm-cue.tsx`).
  - hand coordination grid — navy card titled `SIMPLE SOBAO · BAR 1` / `SOBAO SIMPLE · COMPÁS 1` (or `COMPLETE SOBAO` / `SOBAO COMPLETO`), rows `Right hand` / `Derecha`, `Left hand` / `Izquierda`, the word `TOGETHER` / `JUNTAS` when both hit, legend `× Muted` / `Ahogado`, `○ Open` / `Abierto` (`hand-coordination-cue.tsx`).
  - percussion staff — navy card with a two-voice mini staff: title `CÁSCARA CON SOBAO` or `CÁSCARA · LEFT-HAND FILL` / `CÁSCARA · RELLENO`, `Timbal · 4/4`, `LMM`, `♩ ≈ 100`, `Bar n` / `Compás n` (`Ending` / `Cierre`, `· Transition` / `· Llamado`), legend `Right` / `Derecha`, `Left` / `Izquierda`, `Muted` / `Apagado`, `Open` / `Abierto` (`percussion-staff-cue.tsx:19-85`).
- Rule for the redesign: copy, timings and graphics are authored per video; these names/dates belong to those specific videos only.

### 3.7 Start card, completion card, Previous / "Next: Exercise" — what exists for a DB lesson video

- There is NO dedicated start card for an ordinary lesson video: the student sees the first frame/poster and the play overlay (3.2).
- There is NO completion card drawn over a DB lesson video, and NO `Anterior` / `Siguiente: Ejercicio` pair inside the player. What happens at the end: the item is saved as complete and the small button in the transport bar becomes the way forward — its text is `Next` / `Siguiente` (not "Next: Exercise"); going back is the left cell of the bottom navigation (2.6). Nothing advances automatically.
- The strings `← Previous` / `← Anterior`, `Start →` / `Empezar →`, `Next →` / `Siguiente →`, `Next: exercise →` / `Siguiente: ejercicio →` and the "n / total · title" screen counter DO exist, but only in `components/playsense-studio/shared/manual-lesson-navigation.tsx:59-63`, which is mounted only by the code-defined Solfeo lessons (`components/solfeo/produced-lesson-experience.tsx:30`), not by DB course items.
- Kids world, in the 14 timbal classes with a classroom: when the video ends, the mascot Timbalito appears with a speech card: `Another step in your musical adventure!` / `¡Un paso más en tu aventura musical!`; `You’ve reached the end of this lesson! When you’re ready, press Next to discover what comes next. I’m coming with you!` / `¡Has llegado al final de esta clase! Cuando estés listo, pulsa Siguiente para descubrir qué viene ahora. ¡Te acompaño!`; small `Tap anywhere and I’ll return to my spot.` / `Toca cualquier parte para que vuelva a mi lugar.` (`components/learning-mode/theater/timbal-theater.tsx:153-157`). Any tap or key dismisses it.
- The shared start/completion card (`LessonStartCard`) is used on a lesson-type player only for items that have an exercise guidance profile (five cáscara items); it is described in section 4.2.

### 3.8 Where `description` and `rich_content` show (`components/class-viewer/lesson-written-content.tsx:6-15`, `CIR:469`)

- Directly under the player (same for VIDEO, QUIZ, EXERCISE, JAM), max width 1200px, 15px text with 1.8 line height:
  - heading `Description` / `Descripción` + the item description as plain pre-wrapped text;
  - heading `Notes and explanation` / `Notas y explicación` + the rich notes (read-only rich text: headings, lists, bold/italic, links, images, embedded YouTube; `components/class-viewer/tiptap-read-only.tsx`);
  - if notes exist but not in the selected language: muted line `The notes for this lesson are not yet available in English.` / `Las notas de esta lección aún no tienen traducción al español.` (never falls back silently to the other language).
- On the first item of a class, the class-level "About This Lesson" card comes after it (1.5). Then the comments (2.10).
- Not in a side panel, not in tabs, not collapsible.

### 3.9 Read-aloud control (only when the VIDEO item has no app video player) (`components/lesson-narration/lesson-narration.tsx:126-150`, `LM/lesson-mode-shell.tsx:175`)

- Sits at the left of the action bar. Controls left → right: headphones icon button `Listen to lesson` / `Escuchar la lección` (becomes `Pause narration` / `Pausar narración`, then `Resume narration` / `Continuar narración`); while active a square stop button `Stop narration` / `Detener narración` and a progress slider (aria `Narration progress` / `Progreso de la narración`, tooltip `Drag to skip forward or back` / `Arrastra para adelantar o retroceder`); a settings icon button `Narration settings` / `Ajustes de narración`.
- Settings popover: title `Listen to lesson` / `Escuchar la lección`; select `Female voice` / `Voz femenina` (empty option `No voice available` / `Sin voz disponible`); select `Speed` / `Velocidad` with `0.8× 0.9× 1× 1.1× 1.2×`; note `Synthetic voice. Available natural voices are preferred; quality depends on your browser and device.` / `Voz sintética. Se priorizan las voces naturales disponibles; la calidad depende del navegador y del dispositivo.`
- Errors: `This page has no text to narrate.` / `Esta página no tiene texto para narrar.`; `No female voice is available for this language in this browser.` / `No hay una voz femenina disponible para este idioma en este navegador.`; `This voice produced no audio. Try another voice in settings.` / `Esta voz no produjo audio. Prueba otra voz en ajustes.`; `Voice playback failed. Try another voice in settings.` / `No se pudo reproducir la voz. Intenta otra voz en ajustes.`

### 3.10 Subtitles and audio language

- Subtitles: stored per item (`class_items.subtitles`, up to 9 tracks); the track matching the app language starts showing, the student's last choice is remembered; switched with the `CC` button (3.3). Rendered by the browser as standard captions over the picture.
- Audio language (dubs): chosen automatically from the app language, including when the language is switched mid-lesson; the original video stays the clock. There is NO visible audio-language selector in the live UI (the only one is in the dead code mentioned in 3.2).

### 3.11 Watch workspace: video + synchronized score (`PSP:822-906`, `SW:419-501`, `components/playsense-studio/player/split-workspace.css`)

Frame: edge-to-edge block fitted to the viewport height above the bottom block (no page scroll needed to see both panes); 12px padding, 10px gaps; two rounded panes (16px radius) separated by a 16px divider gutter.

Video pane (default LEFT, 44 % wide; `lib/playsense-studio/workspace-layout.ts:32`): black rounded pane; the picture contained and centered; watermark; presentation layers; first-play overlay (72px primary circle with play triangle, `components/playsense-studio/player/video/video-stage.tsx:89-100`); and DOCKED at the bottom of this pane, on a card-colored strip, the transport bar (3.3).

Score pane (default RIGHT), top to bottom:
1. Header strip (secondary background, bottom border; `PSP:849-877`):
   - left: tiny uppercase primary kicker with a glowing dot `PlaySense Studio`; the score title (13.5px bold; fallback `Notation` / `Partitura`); a muted meta line `{n} measures  ·  4/4  ·  ♩=120` / `{n} compases  ·  4/4  ·  ♩=120` (`Unmetered` / `Sin compás` for free-time scores) (`PSP:823-831`).
   - right, in order: workspace layout switcher; staff layout switch; [only when needed] `Follow` / `Seguir` pill; download button.
   - Workspace layout switcher (`SW:513-584`, strings `en.json:26-36`): a rounded segmented group containing a dropdown and icon buttons —
     - dropdown (aria `Show video and score` / `Mostrar video y partitura`) with options `Video and score` / `Video y partitura`, `Video only` / `Solo video`, `Score only` / `Solo partitura`;
     - five icon toggles with a sliding primary indicator, tooltips: `Side by side` / `Lado a lado` (two columns icon), `Stacked` / `Apilado` (two rows icon), `Picture in picture` / `Imagen en imagen`, `Score only` / `Solo partitura` (music-note icon), `Video only` / `Solo video` (camera icon);
     - a thin separator, then `Swap sides` / `Intercambiar lados` (left-right arrows icon).
     - group aria `Workspace layout` / `Diseño del espacio`. The choice is remembered on the device.
   - Staff layout switch (`components/playsense-studio/player/notation/staff-layout-switch.tsx:37-60`, `en.json:5-7`): a pill with two options, icon + text: `Stacked` / `Apilado` (rows; whole score wraps into lines and scrolls vertically, default) and `Horizontal` / `Horizontal` (one line/page at a time that turns). Text labels hide on narrow panes. aria `Staff layout` / `Disposición del pentagrama`.
   - `Follow` / `Seguir` pill with a target icon appears only in Horizontal mode after the student browsed away from the playing bar; aria `Follow the current bar` / `Seguir el compás actual`, tooltip `Resume following the current bar.` / `Vuelve a seguir el compás actual.` (`staff-layout-switch.tsx:82-90`, `en.json:14-17`).
   - Download: round icon button, aria/tooltip `Download sheet music` / `Descargar partitura`; menu (opens upward): heading `Download this section` / `Descargar esta sección`; item `Sheet music (PDF)` / `Partitura (PDF)` with hint `Print or read on a tablet` / `Para imprimir o leer en una tableta`; item `MusicXML` with hint `Open in MuseScore or Guitar Pro` / `Ábrelo en MuseScore o Guitar Pro`; footnote `Includes all tracks, Letter size, title and tempo.` / `Incluye todas las pistas, tamaño carta, título y tempo.`; busy `Preparing…` / `Preparando…`; error `Could not create the file. Try again.` / `No se pudo crear el archivo. Inténtalo de nuevo.` (`components/playsense-studio/export/download-menu.tsx:51-82`, `en.json:39`).
2. [only for multi-track scores] a row `Track` (literal English) + one pill per track (`PSP:721-741`).
3. Pre-count number (when counting): big mono primary digit centered above the heading (`PSP:755`).
4. Score heading — the platform-wide layout (`components/playsense-studio/shared/score-heading.tsx:9-13`, `score-heading.css:5-19`):
   - centered title, primary-colored, 17–24px semibold (score title, else the item title);
   - left: the instrument / track name (e.g. `Timbal`), medium weight;
   - right: composer / credit, muted, right-aligned; default `LMM` when empty;
   - under the instrument line, at the left, immediately above the staff: `120 BPM · 4/4` (BPM follows the chosen speed; `unmetered` / `sin compás` for free time).
5. The staff (engraved notation), with: measure numbers; an orange vertical playhead line with a small diamond on top that moves with the video; a soft band on the current bar and a ring on the current note; a translucent "ghost" playhead under the pointer showing where a click would seek; click a note/bar to seek the video there; drag across bars to set a loop range (loop start/end markers on the staff); repeat marks with a small `3 times` instruction (literal English as coded, `staff-renderer.tsx:943-949`); under the staff a row of beat counts `1 & 2 & …` (`y` instead of `&` in Spanish, `en.json:3`) with the current count primary-colored and enlarged; for pitched instruments a row of note-name chips under the notes (letters in English, solfège in Spanish), the current one filled primary.
   - Before the first scored section: the first section is previewed with the caption `Notation begins at 0:12`; between/after sections the last score stays with `Next score at 1:05` or `Continue watching your instructor.` (literal English, not translated, `PSP:775-778`).
6. Zoom control — floating pill at the bottom-right of the score pane (`components/playsense-studio/player/notation/notation-zoom.tsx:92-145`): `−` button (`Zoom out` / `Reducir partitura`), an 80–96px slider (aria `Notation zoom` / `Tamaño de la partitura`), `+` button (`Zoom in` / `Ampliar partitura`), and a `50%` readout button that resets (tooltip `Reset zoom` / `Restablecer tamaño`). Default 50 %. Pinch / ctrl-wheel also zooms. In the Stacked workspace layout this control is docked in the tools row instead of floating.

Divider between the panes: 16px gutter with a 4×44px grey grip that grows and turns primary on hover/focus; while dragging a small primary badge shows the percentage (`44%`); snaps near 1/3, 1/2, 2/3; limits 22–78 %; arrow keys nudge 2 %; double-click resets. aria `Resize video and music` / `Cambiar tamaño de video y música`; tooltip `Drag to resize · arrow keys to adjust · double-click to reset` / `Arrastra para cambiar el tamaño · flechas para ajustar · doble clic para restablecer` (`SW:449-467`, `en.json:33-35`).

Layout choices (what each looks like; `split-workspace.css:43-65,146-153,210-212`):
- Side by side (default on desktop): video | divider | score. `Swap sides` puts the score on the left.
- Stacked: video on top, score below, horizontal divider. In this layout the score header collapses: the title/meta summary is hidden and the tools (layout switchers, download, zoom) move to a strip UNDER the score.
- Picture in picture: the score fills the workspace; the video floats as a 16:9 rounded card in a corner (default bottom-right, 24 % wide, 18–50 %), can be dragged to any corner (it tilts slightly while dragged and springs into place), resized from its inner corner (tooltip `Drag to resize the video` / `Arrastra para cambiar el tamaño del video`), double-click returns to side by side. The transport bar moves to a full-width rounded strip under the workspace.
- Score only: the video pane is hidden (audio keeps playing); transport in the strip under the workspace.
- Video only: only the video pane with its docked transport; a centered copy of the layout switcher appears in a strip under it so the student can come back (`SW:497`).
- Switching layouts animates the panes moving/resizing (about 0.44 s); nothing restarts.

Sections (a video with several scored sections, e.g. 11):
- There is NO list, menu or chip row of sections for the student. The component for section chips exists (`components/playsense-studio/player/section-chips.tsx`, strings `Sections` / `Secciones`, `Section {n}` / `Sección {n}`, `Loop {name}` / `Repetir {name}`, `Stop looping {name}` / `Dejar de repetir {name}`, `en.json:2341-2344`) but is not mounted anywhere.
- What the student gets: the score pane automatically swaps to the section that belongs to the current video time (`PSP:279-297`); the green blocks on the scrubber show where each section is (3.3); the download menu exports the section currently displayed.

Saved clips (under the workspace; `components/playsense-studio/player/clips/clips-panel.tsx:113-199`):
- heading with a bookmark icon `Saved clips` / `Fragmentos guardados`;
- a row: text field (placeholder `Set A/B on the transport bar first` / `Marca primero A y B en la barra de reproducción`, then `Name this clip` / `Nombre del fragmento`; disabled until A and B exist), a mono readout `0:12 → 0:20 @ 0.75x` (or `— → —`), and a primary button `+ Save clip` / `Guardar fragmento`;
- list: empty text `No clips yet. Set A and B on the transport, name it, and save.` / `Aún no hay fragmentos. Marca A y B, escribe un nombre y guarda.`; loading `Loading clips…` / `Cargando fragmentos…`; each clip = a row with a repeat icon, the name, `0:12 → 0:20 · 0.75x`, and a trash icon button (`Delete clip` / `Eliminar fragmento`). Clicking a clip loads that loop and speed.
- (`ui.json:748-755`.) Only the Watch workspace has clips; the video-only player does not.

### 3.12 Kids world differences for a VIDEO item

- In the 14 timbal classes with a classroom scene the player is drawn INSIDE the classroom blackboard (`TheaterVideoSlot`, `components/learning-mode/theater/timbal-theater.tsx:12-16`): classroom header (kicker `MODULE {n} · MY MUSIC CLASSROOM` / `MÓDULO {n} · MI AULA MUSICAL`, scene title and subtitle, the Day/Night/Animations buttons of 2.3), furniture hotspots that open tip cards (clock, poster, harp, trumpet, xylophone, window, drums; each a title + a short paragraph + `×` close, aria `Close tip` / `Cerrar consejo`), the screen with the video or workspace, a chalk tray, ten seated pupils, and the caption `Your classroom is ready to discover music!` / `¡Tu aula está lista para descubrir la música!`.
- Compact controls: inside the classroom blackboard every player, and in ANY kids-world class every Watch workspace (video + score), uses the same controls at a reduced scale — transport bar and score header at about 70 %, 32px play button, 28px icon buttons, score title 14px, tighter paddings (`components/playsense-studio/player/transport/classroom-transport.css:2-6`, `components/playsense-studio/player/split-workspace.css:181-194`; the marker is set at `PSP:834,909` and `timbal-theater.tsx:110`). A video-only player outside a classroom keeps its normal size.
- Saved clips in the kids world (any class): the panel under the workspace is replaced by a `Saved clips` / `Fragmentos guardados` button (bookmark icon) placed in the bottom block just above the course navigation; it opens the same panel as a popover (`components/playsense-studio/player/clips/clips-panel.tsx:191-198`, `LM/lesson-mode-shell.tsx:176`, `LM/lesson-action-bar.tsx:73-77`).
- Chrome in every kids-world class: cream-paper top bar and bottom block with sand-gold borders, tinted round-cornered icon buttons, a pastel gradient behind the stage, and an emoji in front of each tab label (`LM/lesson-mode.css:347-362`). The TABS THEMSELVES STAY THE FLAT SHARED STRIP (no card, no border, primary text + underline on the active tab): the kids card styling written for them (`LM/lesson-mode.css:356-357`) is overridden by the shared strip rules, which are `!important` (`app/globals.css:1997-2012`). One exception as coded: in kids night mode the inactive tabs get a solid dark-blue fill `#29334d` with cream text, square corners (`LM/lesson-mode.css:365-368`).

### 3.13 Explicitly absent for VIDEO items (checked in code)

- No settings/setup dialog (the only settings are the chronometer popover, the subtitles popover, the layout switchers and, for no-video lessons, the narration popover).
- No floating score playback palette for students: `[data-palette="playback"]` is rendered only by the authoring score desk (`components/playsense-studio/studio/score-desk.tsx`).
- No chapter list, no transcript panel, no playback-quality menu, no notes-taking, no bookmark other than saved clips, no "mark complete" button, no autoplay-next.

---

## 4. EXERCISE ITEM ("Ejercicio N" tab)

Aliases used in this section: `EV` = `LV/exercise-view.tsx`, `SEG` = `LV/score-exercise-game.tsx`, `RC` = `LV/ready-check.tsx`, `MSW` = `LV/mic-setup-wizard.tsx`, `LT` = `LV/lesson-transport.tsx`, `PD` = `LV/part-done.tsx`, `SH` = `components/play-sense/stage-highway/StageHighway.tsx`, `EVG` = `components/playsense-studio/shared/exercise-video-guidance.tsx`, `EP` = `components/playsense-studio/studio/video-effects-preview.tsx` (plus `CIR`, `LVP`, `PSP`, `TB`, `SW`, `LM/`, `LV/`, `ui.json` from sections 1-3).

An EXERCISE has up to two parts: **Watch** (the teacher's demonstration video, never graded) and **Your turn** (the graded play-along, called PlaySense). Only an exercise that has a score document gets the second part.

### 4.1 Which surface an EXERCISE item gets (`CIR:324-404`; data preparation `CIR:96-180`)

Data the branch uses: `item.video_url` (Watch video; `CIR:96-103`), `item.score_document_id` → the score (`CIR:108-113`), Watch score sections (only when `video_url` exists, `CIR:114-115`), `getExerciseMedia(item.id)` → backing tracks + play-along "exercise video" (`CIR:160-166`, `lib/play-sense/exercise-media.ts:63-72`), `quiz_questions` of the item (`CIR:170-177`), `item.bpm`, `item.metronome_anchor_seconds`, `subtitles`, trims.

| # | Data on the item | What the student sees | Ref |
|---|---|---|---|
| a | score document (with or without `video_url`) | `ExerciseView`: Watch part (if `video_url`) → `Your turn` → Ready check → graded stage → results | `CIR:326-352` |
| b | no score document, `video_url` + a Watch score section | Watch workspace only (video + synchronized score, same as 3.11). No `Your turn`, no grading | `CIR:353-367` |
| c | item id `8965d41a-569b-4295-a449-afbcbbcb4fad` ("Cáscara con Sobao Simple") with a video | Effects player (4.4): start card, 3-2-1, round counter, hand arrows, completion card. Not graded | `CIR:368-380` |
| d | `video_url` only | Plain video player (3.2) with the exercise metronome (`item.bpm ?? 120`, anchor), subtitles, trims | `CIR:381-389` |
| e | no `video_url`, only an exercise (play-along) video | Plain video player on that video | `CIR:390-396` |
| f | nothing | No player at all; only written content (3.8) | `CIR:397` |

- After any of these, if the item has questions: the question runner in Exercise mode (`QuizRunner kind="Exercise"`, `CIR:400-402`) — described in section 6. Then description/notes (3.8), then comments (2.10).
- `ExerciseView` opens on Watch when there is a demo video and the URL does not say `part=exercise`; otherwise it opens directly on the graded part (`EV:83`). With no demo video there is no Watch part and no "watch the demo" buttons anywhere (`EV:107-117`).
- Watch and Your turn never share media: the Watch part uses `video_url` and its own Watch score sections; the graded part uses the score document, the play-along video and the backing tracks (`EV:36-38`).
- Mapping to the real data shapes: "EXERCISE video-only" = row d; "EXERCISE with video + exercise video + score + 6–7 backing tracks" = row a with every optional piece present.

### 4.2 Shared start card, tips and the "watch the demonstration" banner

Start card + tips (`EVG:17-78`, `components/playsense-studio/shared/lesson-start-card.tsx:11-22`, styles `components/playsense-studio/studio/video-effects-preview.module.css`, `components/playsense-studio/shared/exercise-video-guidance.css`):
- IMPORTANT finding: the card is drawn ONLY for five hard-coded item ids (`EVG:45` returns nothing without a profile; profiles in `lib/playsense-studio/exercise-video-guidance.ts:3-29`). Every other exercise video shows the ordinary first-play overlay (3.2). This is a gap against the client rule "every exercise includes the shared start presentation with its own title, a short hint and a Start button".
- The five profiles (title ES / EN; intro; tips):
  - `Cáscara · Paso a paso` / `Cáscara · Step by step`; intro `Escucha, canta cada compás y une el patrón de la cáscara.` / `Listen, sing each bar, then join the complete cáscara pattern.`; no tips.
  - `Cáscara · Mano derecha` / `Cáscara · Right hand`; tips `Mantén el pulso estable` / `Keep a steady pulse`, `Busca un sonido uniforme` / `Aim for an even sound`.
  - `Cáscara · Acentos de mano derecha` / `Cáscara · Right-hand accents`; tips `Mantén el pulso entre los acentos` / `Keep the pulse between accents`, `Resalta el acento sin tensar la mano` / `Bring out the accent with a relaxed hand`.
  - `Cáscara · Mano derecha rápido` / `Cáscara · Fast right hand`; tips `Movimiento pequeño, mano relajada` / `Small movements, relaxed hand`, `Conserva la claridad al acelerar` / `Keep each stroke clear at speed`.
  - `Relleno de la cáscara · Mano izquierda` / `Cáscara fill · Left hand`; tips `Escucha dónde entra el relleno` / `Listen for the fill’s entrance`, `Equilibra el sonido de ambas manos` / `Balance the sound of both hands`.
- Where it is mounted for students: over the plain video player (`LVP:350`), over the Watch workspace video (`components/playsense-studio/player/video/video-stage.tsx:88`) and over the play-along video of the graded part (`SEG:995`).
- Card layout (covers the whole picture with a near-opaque background-colored scrim; everything centered, top → bottom):
  1. eyebrow `LATIN MUSIC MASTERY` (10px, primary, wide letter-spacing; same in both languages; `lesson-start-card.tsx:13`);
  2. title (28–54px, extra bold) = the profile title; on the finished card `Well done!` / `¡Bien hecho!`;
  3. label `CUBAN SON · GET READY` / `SON CUBANO · PREPÁRATE`; finished `PRACTICE COMPLETE` / `PRÁCTICA COMPLETADA`;
  4. detail (muted) = the profile intro, or `Listen to the instructor’s count and follow the pulse.` / `Escucha la cuenta del instructor y sigue el pulso.`; finished `Every repetition helps you improve.` / `Cada repetición te ayuda a mejorar.`;
  5. three outlined pills `Precision` `Timing` `Control` / `Precisión` `Tiempo` `Control` (hidden when the picture is ≤450px wide or ≤320px tall, `exercise-video-guidance.css:10-23`);
  6. primary button with a play triangle: `Start` / `Comenzar`; finished `Replay` / `Repetir`.
  (`EVG:61-65`.) An optional line `Instructor · {name}` exists in the card component but is not passed here.
- Behaviour: `Start` plays the video (in the graded part it starts the take); when the video ends the finished card shows; `Replay` returns to the ready card; seeking back to 0 shows the ready card again. If the browser refuses to play: `Press Start again to play.` / `Pulsa Comenzar otra vez para reproducir.` (`EVG:54`).
- While playing: a small dark translucent toggle at the top-right of the picture (12px inset) `Tips ✓` / `Consejos ✓` ↔ `Tips —` / `Consejos —` (only when the profile has tips; `EVG:67`); each tip appears as a coaching card at 16 % from the top, 3 % from the right, 38 % wide: eyebrow `PRECISION · TIMING · CONTROL` / `PRECISIÓN · TIEMPO · CONTROL`, title = the tip (`EVG:69`). Tip 1 at about 30 % of the video (not before 4 s), tip 2 at about 65 % (not before 8 s), each for about 2 s (`EVG:57-58`).

"Watch the demonstration" banner (`components/playsense-studio/shared/watch-demonstration-banner.tsx:14-43`, `watch-demonstration-banner.css:1-4`, timing `lib/playsense-studio/watch-demonstration-timing.ts:7-10`):
- A cream pill with an orange (`#ff8500`) border at the top-center of the picture, 12px from the top: bold `Let me show you how` / `Te muestro cómo hacerlo`, small `Watch the instructor` / `Observa al instructor`, and a `×` button (aria `Hide demonstration banner` / `Ocultar cartel de demostración`).
- Shown on every exercise Watch video (rows a, b, d, e) once playback has started, from second 3 to second 8 of the video; it comes back after a seek into that window.

Opening logo clip:
- `lib/playsense-studio/watch-intro-template.ts:2-16`: the template path `/local-course-assets/templates/watch-logo-intro.mp4` is only a constant; nothing prepends it at run time. The single applied case is one item (`Cáscara · Mano derecha`), whose Watch video is replaced by a pre-rendered file that already contains the logo intro (`lib/courses/local-timbal-intro.ts:31`). The files are in a git-ignored folder and are not in this checkout, so their look could not be inspected. Never used on the graded play-along video.

### 4.3 Watch part of a scored exercise (`EV:119-224`)

- Player: the Watch workspace (3.11) when Watch score sections exist (`EV:200-209`), otherwise the plain video player (3.2) (`EV:210-213`); plus the banner of 4.2. In the kids classroom it sits in the blackboard (3.12).
- Action bar while watching (`EV:215-222`, strings `en.json:2347-2350`):
  - message (only visible when the bar is a strip, i.e. not on video views): video icon + `Watch {teacher} play it once` / `Mira a {teacher} tocarlo una vez` (or `Watch the demo once` / `Mira la demostración una vez` when no teacher name) + detail `Tap a section to loop it. Drag the divider to resize, or pick a layout.` / `Toca una sección para repetirla. Arrastra el divisor o elige un diseño.`
  - primary button `Your turn` / `Tu turno` with a right arrow.
  - Because the Watch player has a transport bar, what the student actually sees is ONLY the `Your turn` / `Tu turno` button, placed inside the transport bar's action slot, to the right of the metronome/chronometer group (2.6, 3.3). The default `Next` / `Siguiente` button is not shown while this button is there.
- End-of-demo card (`EV:132-196`): appears over the player when the demo video ends. Dark scrim (black 55 %, slight blur); centered card max 384px wide, 16px radius:
  1. close `X` top-right (aria `Close` / `Cerrar`, `en.json:2259`);
  2. kicker `PlaySense` (kids world: `Timbalito`, literal, `EV:166`);
  3. title `That's the teacher's take` / `Esa fue la toma del profesor` (`en.json:2257`);
  4. text `Ready to try it yourself? You can also watch it again first.` / `¿Listo para intentarlo? También puedes verla de nuevo primero.` (`en.json:2258`);
  5. full-width primary button (gamepad icon) `Now it's your turn` / `Ahora es tu turno` (`en.json:2252`);
  6. full-width outline button (rotate icon) `Watch again` / `Ver de nuevo` (`en.json:2254`).
  Closes with X, a click on the scrim, or Escape (`EV:97-104`). Kids world: the mascot Timbalito (celebrating pose) stands beside a cream speech bubble with an orange border holding the same content. Nothing advances automatically.

### 4.4 Effects player — one item only ("Cáscara con Sobao Simple") (`EP:43-195`, cues `lib/playsense-studio/video-preview-cues.ts`)

Layout: a rounded 16px black stage with the video (max 62 % of the viewport height), then a card with the shared transport bar, then a row of chips. Phases:
1. Ready (`EP:153-157`): start card (layout of 4.2) — title `Cáscara con Sobao Simple`; label `5 ROUNDS · READY TO PLAY?` / `5 VUELTAS · ¿LISTO PARA TOCAR?`; detail `Find the pulse. Relax your hands.` / `Encuentra el pulso. Suelta las manos.`; pills `Precision` `Timing` `Control` / `Precisión` `Tiempo` `Control`; button `Let’s play` / `Comenzar`.
2. Countdown (`EP:158-163`): eyebrow `LATIN MUSIC MASTERY`; `GET READY` / `PREPÁRATE`; a digit 3 → 2 → 1 (one per second) in a 125px rounded-square primary outline box; `Take a breath. The rhythm starts with you.` / `Respira. El ritmo empieza contigo.`
3. Playing / paused (`EP:144-152`):
   - round counter pill top-left `ROUND n / 5` / `VUELTA n / 5`;
   - last-round notice, a filled primary pill centered at 18 % from the top, during the first 2 s of round 5: `LAST ROUND · LET’S GO!` / `ÚLTIMA VUELTA · ¡VAMOS!`;
   - one tip card bottom-left (icon tile + small label + title + detail), 3.5–6.5 s: `PRECISION` / `PRECISIÓN`, `Make every hit count.` / `Cada golpe cuenta.`, `Aim for a clear, defined attack.` / `Busca un ataque claro y definido.` (three more tip sets — `TIMING` / `TIEMPO`, `CONTROL`, `KEEP GOING` / `CONTINUIDAD` — exist in the file for other videos, `EP:112-122`, and are not shown for this item);
   - technique arrows: an orange curved arrow (5px line) ending in a softly pulsing circle, with a bordered label: `Right hand · Cáscara` / `Mano derecha · Cáscara` (6.5–11.5 s, again 18–21.5 s on the overhead camera) and `Left hand · Sobao` / `Mano izquierda · Sobao` (9–14.18 s front camera, 14.18–20 s overhead camera) (`EP:123-129`, `video-preview-cues.ts:14-19`);
   - the demonstration banner and the watermark (`EP:143`).
4. Ended (`EP:164-174`): green check icon tile; `PRACTICE COMPLETE` / `PRÁCTICA COMPLETADA`; `Well done!` / `¡Bien hecho!`; `Every repetition helps you improve.` / `Cada repetición te ayuda a mejorar.`; pills `Listen` `Feel` `Repeat` / `Escucha` `Siente` `Repite`; button (rotate icon) `Replay exercise` / `Repetir ejercicio`; small disclaimer `Performance is not evaluated` / `Sin evaluación del desempeño`.
- Under the stage: the shared transport bar (3.3) WITHOUT the metronome On/Off pill and WITHOUT subtitles; fullscreen icon button aria `Fullscreen` / `Pantalla completa`.
- Chips row under it (`EP:186-191`), left → right: `Round n/5` / `Vuelta n/5` (primary text); toggle `Hand guide ✓` / `Señalar mano ✓` (`—` when off); at the right `Tips ✓` / `Consejos ✓` (`—` when off); `Replay` / `Repetir` with a rotate icon.
- Errors: `Press play to continue.` / `Pulsa reproducir para continuar.`; `Unable to load the video.` / `No se pudo cargar el video.`
- Rounds are counted from the tempo and the first-beat anchor (5 rounds × two 4/4 bars), without replaying the clip (`video-preview-cues.ts:27-32`).

### 4.5 Ready check — the setup screen before the first take (`RC`, `MSW`, `LV/microphone-level-meter.tsx`, `lib/play-sense/ready-check.ts`, `lib/play-sense/input-modes.ts`)

- When: on `Your turn`, before the first take, in place of the stage (`SEG:562-563`, `:615-665`). A returning student whose saved calibration matches this user + microphone + instrument + listening mode skips it and lands on the stage (`SEG:625`); while that is checked: `Preparing your turn…` / `Preparando tu turno…` (`RC:104-107`). Reopened any time with the gear button `Recalibrate` / `Recalibrar` (4.7, 4.8).
- Head (`RC:112-117`, `en.json:2353-2355`), top → bottom: [only when recalibrating: outline button `Cancel and keep previous calibration` / `Cancelar y conservar calibración anterior`]; eyebrow `Before you play` / `Antes de tocar`; heading `Ready check` / `Revisión`; intro — microphone path: `Follow the guide: sound, microphone, timing and instrument.` / `Sigue el asistente: sonido, micrófono, tiempo e instrumento.`; other paths: `Three checks in one step. They fill in by themselves; change anything that’s wrong.` / `Tres revisiones en un paso. Se completan solas; cambia lo que no esté bien.`
- Cards: three in a row (four in a horizontally scrolling row on the microphone path; `LM/lesson-mode.css:173`, `:306-307`). Each card = an art area on top (primary icon on a soft glow) + a body. Status badge top-right: green round check when done (aria `Done` / `Listo`), grey spinner while measuring.

Card 1 — `Sound` / `Sonido` (`en.json:2357`):
- hint `Headphones keep the backing track out of your mic.` / `Con audífonos la pista no se mete en tu micrófono.`
- one segmented choice: `Headphones` / `Audífonos`, `Speakers` / `Altavoces`, plus `MIDI` for pitched instruments, plus `PlaySense` for conga and timbale (`input-modes.ts:6-11`).
- These are the only input sources: microphone with headphones, microphone with speakers, a MIDI instrument, or the PlaySense sensor device (Bluetooth). There is NO tap-on-screen pad and NO computer-keyboard way to play the graded part (`lib/play-sense/input-modes.ts:4-11`). Permission requests are the browser's own prompts (microphone, MIDI, Bluetooth device chooser); the app only shows the error texts listed under Card 2.

Card 2 — input; its title follows the choice: `Microphone` / `Micrófono`, `MIDI instrument` / `Instrumento MIDI`, or `PlaySense`:
- nothing chosen yet: `Choose how you’ll hear the band first.` / `Primero elige cómo vas a escuchar a la banda.`
- MIDI: `Exact notes from your MIDI instrument. No microphone needed.` / `Notas exactas desde tu instrumento MIDI. Sin micrófono.`
- PlaySense: `Your PlaySense is connected.` / `Tu PlaySense está conectado.`, or `Could not connect. Turn the device on and try again.` / `No se pudo conectar. Enciende el dispositivo e inténtalo de nuevo.` + button (bluetooth icon) `Connect PlaySense` / `Conectar PlaySense` (`Connecting…` / `Conectando…`).
- Headphones / Speakers (microphone):
  - art = a live level meter (`microphone-level-meter.tsx:21-43`): state label `Microphone off` / `Micrófono apagado`, `Listening` / `Escuchando`, `Level too high` / `Nivel muy alto`, `Digital limit reached` / `Límite digital alcanzado`; peak readout like `-12.3 dBFS`; a horizontal bar with a peak tick and a dashed red limit line labelled `−1 dBFS`; scale `-60  -30  -12  0`;
  - label `Audio input` / `Entrada de audio` immediately beside a select (aria `Select microphone` / `Seleccionar micrófono`; first option `System default` / `Predeterminado del sistema`);
  - microphone on/off icon button (`Enable microphone` / `Activar micrófono`, `Mute microphone` / `Silenciar micrófono`);
  - status line: `Microphone muted` / `Micrófono silenciado`, `{device} · hearing you clearly` / `{device} · te escucha bien`, `{device} · play a note or clap` / `{device} · toca una nota o aplaude`, `Waiting for microphone access…` / `Esperando acceso al micrófono…` (device fallback name `Your microphone` / `Tu micrófono`);
  - repeat icon button `Repeat microphone test` / `Repetir prueba de micrófono`, or button `Test microphone` / `Probar micrófono`;
  - errors (red text) from `en.json:2265-2278`, e.g. `Microphone access was blocked. Click the lock or site-info icon in the address bar, allow the microphone, then press Play again.` / `El acceso al micrófono está bloqueado. Haz clic en el candado o en la información del sitio en la barra de direcciones, permite el micrófono y vuelve a pulsar Reproducir.` (also: no microphone found, microphone busy, audio engine failed, Web Audio unsupported, MIDI unsupported / missing / denied / failed, Bluetooth missing / failed / unsupported / disconnected).
  - The microphone test starts by itself when a microphone mode is chosen (`SEG:571-577`); the permission prompt is the browser's own.

Card 3 — `Timing` / `Tiempo` (`en.json:2379`):
- art: for microphone modes a button showing a small 3D-lane glyph (aria `Check 3D timing` / `Comprobar sincronización 3D`), otherwise four click dots;
- MIDI: `Not needed with MIDI.` / `No hace falta con MIDI.`
- while measuring: `Get ready — listen without clapping · n / 4` / `Prepárate — escucha sin aplaudir · n / 4`, then `Play along with the clicks: {beat} of {total}` / `Toca junto a los clics: {beat} de {total}` + a progress bar;
- idle: `Play along to the clicks so we can measure your delay.` / `Toca junto a los clics para medir tu retraso.`, or the result `Observed offset: n ms` / `Desfase observado: n ms` (microphone) or `Latency measured: {ms} ms` / `Latencia medida: {ms} ms`;
- button (timer icon) `Measure` / `Medir`, afterwards `Measure again` / `Medir de nuevo`; microphone modes also a second button `Automatic synchronization test` / `Prueba automática de sincronización`;
- errors (`RC:84`): `Fewer than 12 claps matched the 16 pulses. Check the microphone and repeat following the click.` / `Detectamos menos de 12 palmadas asociadas a los 16 pulsos. Revisa el micrófono y repite siguiendo el clic.`; `Clap timing varies too much to validate this check. Repeat with a steadier pulse; this variation will not be compensated.` / `La variación entre palmadas es demasiado grande para validar esta prueba. Repite con un pulso más regular; no compensaremos esa irregularidad.`

Card 4 (microphone modes only) — `Instrument` / `Instrumento` (`MSW:204-217`):
- a large emoji of the chosen instrument; label `What will you play?` / `¿Qué vas a tocar?` beside a grouped select (aria `Select instrument` / `Seleccionar instrumento`; groups `Body` / `Cuerpo`, `Percussion` / `Percusión`, `Brass` / `Metales`, `Woodwinds` / `Maderas`, `Strings` / `Cuerdas`, `Guitars` / `Guitarras`, `Keys` / `Teclados`; default `Claps` / `Palmadas`; list in `lib/audio/mic-setup.ts:2-17`);
- note `3 soft · 3 medium · 3 strong` / `3 suaves · 3 medianas · 3 fuertes`, or for other instruments `Available to select. The current experimental test is for claps only.` / `Perfil disponible para seleccionar. La prueba experimental actual es solo de palmadas.`;
- icon button `Prepare instrument` / `Preparar instrumento`.

Setup guide bubble (microphone modes; `MSW:218-239`) — a speech-bubble panel attached under the active card:
- header: step pill `n / 4`, the step title, close `X` (`Close guide` / `Cerrar guía`; a button `Open setup guide` / `Abrir asistente` brings it back), link `Back` / `Atrás`. Confirmed cards show `Confirmed` / `Confirmado`.
- Step 1: `Choose how you will listen` / `Elige cómo vas a escuchar`; `Choose how to listen, then confirm.` / `Elige cómo escuchar y confirma.`; button `Confirm Sound` / `Confirmar Sound` (the card name is not translated inside this button).
- Step 2: `Select your microphone` / `Selecciona tu micrófono`; `Choose your mic. Stay quiet for 8 s with your usual room noise.` / `Elige el micrófono. Guarda silencio 8 s con el ruido ambiente habitual.`; button `Measure room noise` / `Medir ambiente`; while measuring `Listening to the room` / `Escuchando el ambiente`, `Do not speak or clap yet.` / `No hables ni aplaudas todavía.`, seconds left and a progress bar.
- Step 3: `Follow the metronome clock` / `Sigue el reloj del metrónomo`; `Listen to 4 clicks, then clap on each beat. We measure offset and variation without correcting your rhythm.` / `Escucha 4 clics; después aplaude con cada pulso. Medimos desfase y variación, sin corregir tu ritmo.`; button `Measure Timing` / `Medir Timing`; while measuring `Now clap with each click · n / 16` / `Ahora aplaude con cada clic · n / 16`; result `Observed offset: n ms · Variation (IQR): n ms` / `Desfase observado: n ms · Variación (IQR): n ms`; button `Continue to Instrument` / `Continuar a Instrumento`.
- Step 4: `Choose your instrument` / `Elige el instrumento`; `Now test separate sounds without following a metronome.` / `Ahora probaremos golpes separados, sin seguir el metrónomo.`; buttons `Test claps` / `Probar palmadas`, `Complete previous steps` / `Completar pasos anteriores` (disabled state), `Use claps for now` / `Usar palmadas por ahora`.
  - three rounds: `Clap 3 times: soft` / `Da 3 palmadas suaves`, `… medium` / `… medianas`, `… strong` / `… fuertes`, each with a one-line description (e.g. `Soft: quiet, just above room noise.` / `Suaves: bajitas, apenas sobre el ambiente.`), three numbered circles that fill as claps are heard, dBFS readouts, and buttons `Confirm` / `Confirmar`, `Continue with rhythm only` / `Continuar solo con ritmo`, `Remeasure soft claps` / `Volver a medir suaves`, `Use this level for rhythm` / `Usar este nivel para ritmo`.
- Done: `Setup complete` / `Preparación completa`; `Calibration saved in this browser.` / `Calibración guardada en este navegador.`; buttons `Recalibrate` / `Volver a calibrar` and `Start exercise` / `Empezar ejercicio`.
- Many one-line error texts for an interrupted test, a noisy room, clipping, claps too close to the noise floor, or levels too similar (`MSW:79-175`).

Two dialogs reachable from the Timing card (microphone modes):
- 3D timing check (`components/settings/timing-stage.tsx:63-122`): title `Synchronization · 3D Timing` / `Sincronización · Timing 3D`; section `Latency compensation` / `Compensación de latencia` with preset buttons `No compensation` / `Sin compensación`, `Sixteenth note` / `Semicorchea`, `Thirty-second note` / `Fusa`, `Sixty-fourth note` / `Semifusa`, `One-hundred-twenty-eighth note` / `Garrapatea` (each followed by ` · n ms`); a 3D highway on which the student claps 16 times; overlay `Get ready · listen only` / `Prepárate · solo escucha`; result panel `Test accuracy` / `Precisión de la prueba` with a percentage and a status (`Within synchronization tolerance` / `Dentro del margen de sincronización`, `Claps are late` / `Aplausos atrasados`, `Claps are early` / `Aplausos adelantados`, `Invalid check · repeat` / `Prueba no válida · repite`), `Target: 97–100%` / `Objetivo: 97–100 %`, `Claps detected: n / 16` / `Palmadas detectadas: n / 16`; buttons `Start without compensation` / `Comenzar sin compensación`, `Test selected setting` / `Probar ajuste seleccionado`, `Repeat this setting` / `Repetir este ajuste`, `Try {preset}` / `Probar {preset}`, `Save compensation and continue` / `Guardar compensación y continuar`.
- Automatic synchronization (`components/settings/loopback-latency.tsx:93-129`): title `Automatic synchronization · 3D Timing` / `Sincronización automática · Timing 3D`; text `Take off your headphones. Place one earpiece 2–5 cm from the microphone and mute the speakers. Do not clap or speak.` / `Quítate los audífonos. Acerca un auricular a 2–5 cm del micrófono y silencia los speakers. No aplaudas ni hables.`; the same highway with a count overlay; status box (`Ready to play 8 test pulses.` / `Listo para emitir 8 pulsos de prueba.`, `Measuring 8 downbeats · about 23 seconds…` / `Midiendo 8 primeros tiempos · unos 23 segundos…`, a results table with columns `Pulse | ms | Correlation | Detected` / `Pulso | ms | Correlación | Detectado`, `Compensation active: n ms · this audio session only` / `Compensación activa: n ms · solo esta sesión de audio`); buttons `Start test` / `Comenzar prueba` (later `Repeat` / `Repetir`) and `Close` / `Cerrar` (`Cancel` / `Cancelar` while running).

Preview strip under the cards (`RC:200-203`, `en.json:2386`, `:2392`): eyebrow `What you’ll play` / `Lo que vas a tocar`, meta `{bars} bars · {bpm} BPM` / `{bars} compases · {bpm} BPM`, and a static picture of the first line(s) of the score (120–180px high).

Action bar during the Ready check (`RC:205-217`, `SEG:624`), left → right:
- [when a demo exists] outline button `Watch the demonstration again` / `Volver a ver la demostración`;
- [when recalibrating] outline button `Back to my practice` / `Volver a mi práctica`;
- message: round badge (check or headphones) + title `Measuring your timing…` / `Midiendo tu tiempo…` | `Everything sounds right` / `Todo suena bien` | `Ready when you are` / `Listo cuando quieras` | `Choose headphones or speakers to start` / `Elige audífonos o altavoces para empezar`, + a detail summary such as `Headphones · Microphone ✓ · 12 ms` / `Audífonos · Micrófono ✓ · 12 ms`;
- green raised primary button with a play icon `Your turn · Start` / `Tu turno · Comenzar`; disabled until a listening mode is chosen (microphone path: until the guide is finished and the microphone is on). Timing is advice only, never blocking (`lib/play-sense/ready-check.ts:29-31`).

Not part of the student lesson (exist in code, never shown inside the class viewer — do not draw): the old "Audio Calibration" wizard (`SEG:668-694`), the "now playing" strip (`SEG:1068-1101`), the exercise toolbar with `PlaySense / Ejercicio`, `Ver al profesor`, `Modo ejercicio` (`LV/exercise-mode-frame.tsx:96-104`), and the `Ahora es tu turno` heading strip (`SEG:944-958`) — all are limited to the non-lesson frame.

Two English-only overlays that CAN appear:
- PlaySense sensor test (`components/play-sense/playsense-test-panel.tsx:135-262`), over the stage whenever the mode is PlaySense and no take is running (`SEG:603-606`, `:881-900`): `Back`; status `Connected` / `Connecting…`; title `Test Your Setup`; `Hit each surface once to confirm your sensors are working.`; one circle per sensor (`Piezo n` + surface name, state `idle` / `HIT` / `n hits`); button `Ready — Start Exercise` or `Skip & Start Exercise`; hint `Hit each pad to verify, or skip if you trust your setup.`
- Input chooser (`components/play-sense/audio-mode-prompt.tsx:62-153`), only if the listening mode is cleared after the Ready check (the `Back` button of the sensor test): `Choose your input`; `Connect your instrument or use your microphone.`; cards `MIDI instrument` / `Exact notes · no microphone`, `Microphone + headphones` / `Best accuracy`, `Microphone + speakers` / `Reduced accuracy`, `PlaySense` / `Direct sensor`; a warning about speaker mode with `Continue with speakers`.

### 4.6 The stage — "Your turn" (`SEG:939-1110`)

One card that fills the stage height; inside, top → bottom:

1. "Visible screens" row (`SEG:960-980`): toggle buttons with a check mark when on — `Video` (only with a play-along video; same word in both languages), `Score` / `Partitura` (only when the score has a staff), `PlaySense`. The last one still on cannot be turned off. With both a video and a staff, a select beside them (aria `Show video and score` / `Mostrar video y partitura`): [`View with PlaySense` / `Vista con PlaySense` while the highway is on], `Video and score` / `Video y partitura`, `Video only` / `Solo video`, `Score only` / `Solo partitura` (choosing one of the last three hides the highway). The group's accessible name is the literal English `Visible screens`. Kids classroom: the arrangement row (item 2) and the mascot's toolbar are merged into this row.
2. Arrangement row (`SW:408-417`, `split-workspace.css:160-163`; only when two or more panes are on): label `Layout` / `Distribución` beside a select (`Side by side` / `Lado a lado`, `Top and bottom` / `Arriba y abajo`); numbered selects `1`, `2`, `3` (aria `Pane n` / `Panel n`) that choose which pane sits in each position (options `Video`, `Score` / `Partitura`, `PlaySense`); button `Swap sides` / `Invertir lados`.
3. The workspace (`SW:122-133`, `:429-495`; `lib/playsense-studio/workspace-layout.ts:107-124`; `SEG:78-79`, `:204`):
   - default order: score, video, highway; default layout side by side with the first pane 46 % wide;
   - three panes side by side → pane 1 full height on one side, panes 2 and 3 stacked on the other; top-and-bottom → pane 1 on top, panes 2 and 3 next to each other below;
   - draggable dividers (aria `Resize video and music` / `Cambiar tamaño de video y música`, `Resize staff and highway` / `Cambiar tamaño de partitura y autopista`, `en.json:33-34`); the score and highway panes have a 1px border and 12px radius; the arrangement is remembered on the device.

   Video pane (only with a play-along video, once the take is prepared; `SEG:992-998`):
   - the play-along video, MUTED by default, locked to the take's clock (there is no separate play button on it); watermark;
   - fullscreen icon button top-right (`Fullscreen` / `Pantalla completa`, `Exit fullscreen` / `Salir de pantalla completa`; error `Could not open fullscreen.` / `No se pudo abrir la pantalla completa.`; `components/playsense-studio/shared/video-fullscreen-button.tsx:51-58`);
   - for the five profiled items the start card / tips of 4.2 (its `Start` / `Comenzar` button starts the take);
   - for scores flagged with the cáscara coaching (`score.videoCoaching === 'cascara-v1'`) the coaching layer below.

   Cáscara coaching layer (`LV/cascara-video-coaching.tsx`, `lib/play-sense/cascara-coaching.ts:8-38`, `LV/coaching-card.tsx`, `LV/cascara-video-coaching.css:5-22`) — a dark card at the top-left of the picture (3 % from the left, 5 % from the top, at most 42 % wide; dark warm gradient, primary left border, rounded right corners) with an eyebrow (primary, small caps) and a title (white, bold). It scales with the picture. Kinds, in time order:
   - title card (before the start and during the first 3 s): eyebrow `CUBAN SON · RIGHT HAND` / `SON CUBANO · MANO DERECHA`, title `Basic cáscara rhythm` / `Ritmo básico de la cáscara`;
   - count card (during the count-in): a large primary number that counts UP with the beats, beside `GET READY` / `PREPÁRATE`, and a row of beat dots (the current one lit);
   - tip cards (five, spread through the take, about 2.7 s each): `Listen to the beat` / `Escucha bien el tiempo`, `Keep a steady pulse` / `Mantén el pulso`, `Relax your right hand` / `Relaja la mano derecha`, `Focus on the sound` / `Presta atención al sonido`, `Stay precise` / `Sigue con precisión`;
   - final card (last 8 beats): eyebrow `KEEP THE PULSE TO THE END` / `MANTÉN EL PULSO HASTA EL FINAL`, title `Final round` / `Última ronda`;
   - done card: eyebrow `EXERCISE COMPLETE` / `EJERCICIO COMPLETADO`, title `Well done!` / `¡Bien hecho!`;
   - during bars 1–4 a mini-notation card in the same corner (39 % wide): eyebrow `CÁSCARA 2–3 · RIGHT HAND` / `CÁSCARA 2–3 · MANO DERECHA`, caption `Follow the notes` / `Sigue las notas`, four one-line bars with bar numbers, beat numbers, rests and notes; each note lights up (primary, glowing) when it is hit (aria `Four bars of cáscara: each hit lights its note` / `Cuatro compases de cáscara: cada golpe ilumina su nota`).
   - There is no control to hide this layer.

   Score pane (`SEG:796-808`, `LV/exercise-score.tsx:65-88`, `LV/exercise-score.css`, strings `en.json:9-23`):
   - the platform score heading (centered title; instrument left; credit right, default `LMM`; `{bpm} BPM` above the staff at the left);
   - a toolbar, left → right: music icon + `Score` / `Partitura` + the track name | `Bar 03 / 08` / `Compás 03 / 08` + beat dots + [only with repeats] `Pass 1 / 4` / `Pasada 1 / 4` | staff layout switch `Stacked` / `Apilado` – `Horizontal`; `Follow` / `Seguir` toggle (stacked layout only; tooltips `Following playback. Turn off to browse the score.` / `Siguiendo la reproducción. Desactívalo para explorar la partitura.` and `Resume following the current bar.` / `Vuelve a seguir el compás actual.`); zoom `−` `100%` `+` (70–140 %; aria `Notation size` / `Tamaño de la notación`, `Smaller notation` / `Notación más pequeña`, `Larger notation` / `Notación más grande`);
   - the staff with a cursor that follows the take; clicking a note seeks there;
   - in the side-by-side stacked layout a small footer: a dot + `Following your music` / `Siguiendo tu música` or `Browse at your own pace` / `Explora a tu ritmo`, and `Scroll to read ahead` / `Desplázate para leer adelante`; region aria `Scrollable score` / `Partitura desplazable`.
   - If the score has no staff to show, the highway takes this pane.

   Highway pane, named "PlaySense" (`SH:117-138`, `components/play-sense/stage-highway/highway.css`):
   - a 3D stage (city skyline backdrop) with one lane per drum surface / pitch and note gems travelling toward a hit line;
   - scoreboard, top-left (`components/play-sense/performance-hud.tsx:21-34`): `YOUR SESSION` / `TU SESIÓN` + a status dot `Ready` / `Listo` or `Live` / `En curso`; `Score` / `Puntuación` `n / 100`; `Combo` `n` `in a row` / `seguidas` with ten lights; `Accuracy` / `Precisión` `n%` with a bar;
   - judgment word after each note, centered at 58 % from the top, uppercase: `perfect`, `good`, `Keep going`, `miss` (miss in pink) — English only (`SH:131`);
   - count-in overlay: `Find your rhythm` + the beat number, or `Ready` — English only (`SH:133`); bottom-left `Stage ready` — English only (`SH:136`);
   - city picker: label `City` / `Ciudad` beside a select (aria `Stage city` / `Ciudad del escenario`): `Miami`, `New York` / `Nueva York`, `Los Angeles` / `Los Ángeles`; disabled while playing (`components/play-sense/stage-highway/cities.ts:2-6`); for timbale a decorative sky sign appears from time to time with the city name and a line: `MIAMI` + `The best place for Latin music` / `El mejor lugar para la música latina`; `NEW YORK` / `NUEVA YORK` + `The city moves to a Latin beat` / `La ciudad vibra al ritmo latino`; `LOS ANGELES` / `LOS ÁNGELES` + `Latin rhythm. Hollywood magic.` / `Ritmo latino. Magia de Hollywood.`;
   - percussion only: button top-right `Arrange instruments` / `Colocar instrumentos` opening a panel (`components/play-sense/stage-highway/instrument-layout.tsx:17-34`): `Left to right. Drag or use the arrows.` / `De izquierda a derecha. Arrastra o usa las flechas.` (while playing: `Pause to change positions.` / `Pausa para cambiar la posición.`); buttons `Only score instruments` / `Solo los de la partitura`, `Show all` / `Mostrar todos`, `Hide all` / `Ocultar todos`; note `Hiding changes the view; it does not delete notes or change grading.` / `Ocultar cambia la vista; no borra notas ni modifica la evaluación.`; an ordered list (checkbox + `1. {surface}` + `←` `→`, aria `Move left` / `Mover a la izquierda`, `Move right` / `Mover a la derecha`); buttons `Mirror layout` / `Invertir lados`, `Reset` / `Restablecer`, `Done` / `Listo`; status `Saved in this browser for this instrument.` / `Se guarda en este navegador para este instrumento.` (error `Could not save in this browser.` / `No se pudo guardar en este navegador.`);
   - while playing or paused, a small title overlay: the exercise title + `{bpm} BPM · 4/4` (`SEG:838-848`);
   - loading card (`components/play-sense/stage-highway/stage-loading.tsx:12-18`): `PlaySense`, `Setting your stage`, `Take a breath. Find your rhythm.`, `Latin Music Mastery` — English only; if 3D cannot start: `This browser could not open the 3D stage. Try compatibility mode or a browser with hardware acceleration enabled.` + button `Try compatibility mode` — English only; placeholder `Preparing the test…` / `Preparando la prueba…` (`en.json:2263`).
   - No theme picker (only one theme exists, `components/play-sense/stage-highway/themes.ts:39`).

   Start sequence: pressing Start shows an overlay on the highway (`SEG:831-836`): `Ready` / `Listo`, a big primary digit 3 → 2 → 1, `Get ready; the count-in comes next.` / `Prepárate; después escucharás la cuenta de entrada.`, button `Cancel` / `Cancelar`; then the audible count-in (authored 1 or 2 bars; default 1; `SEG:302`, `app/actions/playsense-studio.ts:1586-1598`), then the take. Space bar = start / pause / resume (`SEG:608-613`).
4. [only when the browser blocked sound] a notice `Tap to enable sound` / `Toca para activar el sonido` + button (speaker icon) `Enable sound` / `Activar sonido` (`SEG:1005-1012`, `en.json:2286-2287`).
5. [only with a play-along video] video sound row (`SEG:1014-1018`): speaker / muted-speaker toggle (aria `Video audio` / `Audio del video`), a 112px slider (aria `Video volume` / `Volumen del video`), `100%`.
6. A full-width position slider to move within the take (accessible name literal English `Playback position`, `SEG:1020-1027`).
7. Red error text for audio problems (`SEG:1104-1108`).

Not available in the graded part: looping, A/B points, section selection, speed presets other than the tempo slider of 4.7, subtitles.

### 4.7 Action bar while on the stage (`LT:43-86`, `SEG:1044-1066`)

Here the action bar is a normal strip above the course navigation (there is no video transport bar on this screen). Left → right:
1. [only with a play-along video] workspace switch: two icon toggles `Side by side` / `Lado a lado`, `Stacked` / `Apilado` and `Swap sides` / `Intercambiar lados` (`SEG:943`, `SW:513-584`).
2. [microphone modes, while playing] text `Hits received: N` / `Golpes recibidos: N`; and, if the microphone drops, red `Microphone disconnected: stop this take and enable it again.` / `Micrófono desconectado: detén la toma y vuelve a activarlo.` (`SEG:932-937`).
3. Transport group (aria `Playback` / `Reproducción`), four 40px icon buttons: Play (filled primary; `Play` / `Reproducir`; disabled while a take runs or tracks load; resumes when paused), Pause (outline; `Pause` / `Pausa`; enabled only while playing), Stop (outline, small square; `Stop` in both languages; disabled before the first take), Restart (outline, counter-clockwise arrow; `Start over` / `Empezar de nuevo`; disabled before the first take) (`LT:45-60`).
4. Metronome pill with a pendulum glyph (aria/tooltip `Metronome` / `Metrónomo`; primary tint when on; ON by default) and, joined to it, a chevron pill that opens the metronome settings (aria `Metronome settings` / `Ajustes del metrónomo`).
5. Gear icon button `Recalibrate` / `Recalibrar` (reopens the Ready check).
6. [microphone modes, before a take] outline button `Sync microphone` / `Sincronizar micrófono`, or after a successful test `Mic synced · 12.3 ms` / `Mic sincronizado · 12.3 ms` (opens the automatic synchronization dialog of 4.5; `SEG:561`).
7. [only with backing tracks] mixer button: sliders icon + a badge like `6/7` (tracks on / total) + chevron.
8. [when a demo exists and no take is running] eye icon button `Watch the demo` / `Ver la demostración`.
9. Far right: before a take, a green raised round button with a play icon `Start playing` / `Empezar a tocar` (classic world only; the kids world does not draw it, `LT:85`); during a take, a ghost button with a check icon `Finish take` / `Terminar toma` (disabled during the count-in).
- No `Next` / `Siguiente` button while the exercise owns the bar. No BPM/count pill on this route (`LT:61`).

Metronome settings popover (224px wide; `SEG:905-930`): row `Metronome` / `Metrónomo` + reset icon (`Reset original tempo` / `Restablecer tempo original`) + power icon toggle (`Enable metronome` / `Activar metrónomo`); row `Tempo` + `{n} BPM`; a slider from 50 % to 150 % of the authored tempo (locked during the count-in and the take) with three small BPM labels under it (50 %, 100 %, 150 %); row `Volume` + `100%` + slider. `Volume` and the slider names `Tempo BPM` / `Metronome volume` are literal English in both languages.

Mixer popover (288px wide; `SEG:721-793`, strings `en.json:2260-2261`, `ui.json:48-49`):
- header `Play along with` / `Tocar junto con` and `{on} of {total} on` / `{on} de {total} activas`;
- two buttons `Mute all MP3s` / `Silenciar todos los MP3`, `Enable all MP3s` / `Activar todos los MP3`;
- `MP3 master volume · 100%` / `Volumen maestro MP3 · 100%` + slider;
- a scrolling list (max 280px high — room for the 6–7 real tracks), one row per backing track: round speaker toggle (aria `Mute {track}` / `Silenciar {track}`, `Unmute {track}` / `Activar {track}`), the track label, its level `0–100`, a slider (aria `{track} level` / `Volumen de {track}`); muted rows at 60 % opacity.
- The mix is remembered on the device and changes apply while playing.
- There is NO solo button, no pan and no per-track download: per track only mute and level; for all tracks `Mute all` / `Enable all` and the master volume.

### 4.8 Results — "Part done" (`PD:51-114`, `LM/lesson-mode.css:233-271`, strings `en.json:2412-2446`)

Replaces the stage when a take ends (played to the end, or stopped with `Finish take`). Top → bottom:
1. Hero row: an accuracy ring (150–220px, primary arc) with `{n}%` and the word `accuracy` / `precisión` (or `grade` / `calificación` when the score defines its own point scale); beside it:
   - eyebrow `Practice complete` / `Práctica completada`;
   - heading by result: ≥90 `¡Qué sabor!` (both languages); ≥75 `You found the groove.` / `Encontraste el groove.`; ≥50 `The groove is taking shape.` / `El groove va tomando forma.`; below `Every take is a step forward.` / `Cada toma es un paso adelante.`;
   - comparison line: `Your first take of this exercise.` / `Tu primera toma de este ejercicio.` | `Your cleanest take so far, up from {prev}%.` / `Tu toma más limpia hasta ahora, desde {prev}%.` | `Right at your best of {prev}%.` / `Justo en tu mejor marca de {prev}%.` | `Your best so far is {prev}%. Keep at it.` / `Tu mejor marca es {prev}%. Sigue así.` | stopped early: `You stopped after {played} of {total} bars — the rest are not counted.` / `Te detuviste tras {played} de {total} compases; el resto no cuenta.`;
   - pass line (`PD:65`): green `Passed · minimum 75%` / `Aprobado · mínimo 75 %`, or red `Not passed · minimum 75% and a complete exercise` / `No aprobado · mínimo 75 % y ejercicio completo`;
   - a small technical note about timing compensation (e.g. `Latency compensation: n ms` / `Compensación de latencia: n ms`; `Microphone: no validated hardware timing compensation for this session` / `Micrófono sin compensación técnica validada para esta sesión`);
   - [scores with a point scale] a points row `Perfect: n × p`, `Good: n × p`, `Keep going: n × p`, `Miss: n × 0` (labels English in both languages) + `Extra hits` / `Golpes extra`; a collapsible `Technical F1 details (not the grade)` / `Detalle técnico F1 (no es la calificación)`;
   - [no hits recorded] an alert `No hits were recorded. If you played, check the microphone…` / `No se registraron golpes. Si tocaste, revisa el micrófono…`.
2. Three stat tiles with colored header bars: `Clean bars` / `Compases limpios` (green, check icon, value like `5/8`), `Best combo` / `Mejor combo` (primary, flame icon), `Time` / `Tiempo` (blue, clock icon, `m:ss`).
3. Bar-by-bar card: eyebrow `Bar by bar` / `Compás por compás` + hint `Each tile is one bar of the exercise` / `Cada casilla es un compás del ejercicio`; rows of up to 16 tiles (64px high; the bar number over a colored strip: green = clean, gold = early or late, red = missed notes, dashed = not played, dimmed = rest bar). When the exercise has a play-along video, each imperfect bar's tile is a button `Practice` / `Practicar` (aria `Practice bar n in a loop` / `Practicar compás n en bucle`). Legend: `Clean` / `Limpio`, `Early or late` / `Adelantado o atrasado`, `Missed notes` / `Notas perdidas`, [`Not played` / `Sin tocar`]. At the right a hint `Practice bars {bars} slowly, then take it again.` / `Practica los compases {bars} despacio y vuelve a tocar.`
- There are NO stars and NO per-note answer list; the review is per bar.

Action bar on the results screen (`PD:106-113`), left → right: trophy badge + `Saved to your progress` / `Guardado en tu progreso` + `Replay any time from the lesson list.` / `Repítelo cuando quieras desde la lista de lecciones.`; ghost button (eye icon) `Watch the demo again` / `Ver la demostración otra vez` (hidden on phones); raised ghost button (rotate icon) `Again` / `Otra vez`; gear icon button `Recalibrate` / `Recalibrar`; [only when not passed] outline button `Override · Continue anyway` / `Continuar de todos modos` (tooltip `Go to the next exercise and keep this grade` / `Ir al siguiente ejercicio conservando esta calificación`); primary button `Continue` / `Continuar` — disabled until the take is passed.
- Pass rule: accuracy ≥ 75 % AND the take reached the end (`SEG:464-466`); only then the item is marked complete. Every attempt is saved automatically (`SEG:468-494`).

Bar practice dialog (`LV/bar-practice-dialog.tsx:24-100`) — opened from a `Practice` tile; an almost full-window dialog:
- title `Let's practice bar n` / `Practiquemos el compás n`; description `Listen slowly, follow the beat and repeat at your own pace. Lower the speed and turn on the metronome. Close to return to your results.` / `Escúchalo despacio, sigue el pulso y repítelo a tu ritmo. Puedes bajar la velocidad y activar el metrónomo. Al cerrar volverás a tus resultados.`; line `This take: n missed notes · n early · n late.` / `En esta toma: n notas omitidas · n adelantadas · n atrasadas.`;
- selects, each with its label beside it: `Show` / `Mostrar` (`Video and score` / `Video y partitura`, `Video only` / `Solo video`, `Score only` / `Solo partitura`) and, for multi-staff scores, `Staff` / `Pentagrama`;
- the play-along video looping just that bar (start label `Play bar` / `Reproducir compás`; count-in overlay `Get ready` / `Prepárate` + a big number), the one-bar score with the platform heading, and the shared transport bar (loop locked to the bar, speed, click, pre-count defaulting to one bar, volume);
- close `X` (`Close practice` / `Cerrar práctica`) and a button `Close and return to results` / `Cerrar y volver a los resultados`;
- errors `Unable to play the complete bar. Check the video and its synchronization.` / `No se pudo reproducir el compás completo. Revisa el video y su sincronización.`; `Press Play to enable the count-in audio.` / `Pulsa Reproducir para activar el sonido de la cuenta previa.`

### 4.9 Summary: what depends on what

- Only with a score document: `Your turn`, Ready check, highway, staff, results, and completion of the item by performance.
- Only with a play-along (exercise) video: the Video pane, the video sound row, the workspace switch in the action bar, the `Practice` bar tiles and the bar practice dialog.
- Only with backing tracks: the mixer button and popover.
- Only with a Watch video (`video_url`): the Watch part, the end-of-demo card, and every "watch the demo" button.
- Video-only exercise (row d): plain player + banner (+ start card for the five profiled ids); the transport shows the default `Next` / `Siguiente`; no `Your turn`; the item is never marked complete (2.7).
- Kids world: classroom frame for the timbal classes (3.12), the mascot on the end-of-demo card, and no large green Start button in the action bar (the start card or the Play button starts the take).
- Dictionary strings that exist but are not shown on this route: `exercise.watchTeacher` (`Ver al profesor`), `watchTeacherAgain`, `yourTurnHint`, `tracksHint`.

---

## 5. JAM SESSION ITEM ("Jam Session" tab)

Code: `CIR:407-467` (the whole student surface), helpers `lib/play-sense/exercise-media.ts:63-81`, data `app/actions/playsense-studio.ts:1495-1581`.

### 5.1 Layout (same in both worlds)

One card (standard bordered card), top → bottom:
1. Card header: a music-note icon (20px, orange) + the title `Jam Session` (same text in English and Spanish; `en.json:2042`) (`CIR:409-414`). The item's own title is NOT printed in the body (it is only the tab tooltip, 1.3).
2. Card content, 16px gaps (`CIR:415-466`):
   - the playable part — one of the variants in 5.2;
   - a row of outlined badges (wraps): `BPM: {bpm}` (only when `bpm` is set; same text in both languages) and `Key: {key}` / `Tonalidad: {key}` (only when `key_signature` is set; `en.json:2085`) (`CIR:453-464`).
3. Under the card: description / notes (3.8), then comments (2.10).

### 5.2 The playable part — which variant (`CIR:423-451`)

| Data on the item | What renders | Ref |
|---|---|---|
| score document attached | the graded game — the same component as an exercise's "Your turn" (4.5 → 4.6 → 4.7 → 4.8), with the jam's own track heard | `CIR:423-435` |
| no score, `audio_url` | the browser's native audio control, full width (`<audio controls>`): play, time, scrubber, volume, as drawn by the browser. No LMM transport, no watermark, no speed or loop | `CIR:438-439` |
| no score, no `audio_url`, `video_url` | the video-only player of 3.2 with the shared transport bar (3.3), subtitles if authored; tempo defaults to 120 and no authored click anchor is passed | `CIR:440-441` |
| `soundslice_embed_url` (in addition to the audio/video above, or alone) | a black 16:9 rounded box with the Soundslice iframe, under the audio/video | `CIR:443-450` |
| nothing authored | the card with only its header `Jam Session` (and the badges row if `bpm` / `key_signature` exist). There is NO empty-state text or illustration | `CIR:451` |

- When both `audio_url` and `video_url` exist and there is no score, only the audio control shows (the video is ignored).
- Backing tracks are used ONLY by the graded variant (as the mixer of 4.7). Without a score they are not shown anywhere.

### 5.3 Graded jam — differences from a graded exercise

- No Watch part: the jam opens directly on the Ready check (first visit) or the stage; there is no `Your turn` button, no end-of-demo card and no "watch the demo" buttons (`onWatchDemo` is not passed, `CIR:424-435`).
- The jam's track is `audio_url` (or `video_url` when there is no audio) (`app/actions/playsense-studio.ts:1557`). It is carried in the slot an exercise uses for its play-along video, so:
  - the `Video` pane, the `Video` toggle in the "Visible screens" row and the video sound row (speaker toggle + volume slider + `100%`) are all present (4.6); for an audio-only jam that pane has no picture — a black pane with the watermark and the fullscreen button (inferred from the code; not checked by running);
  - the track is AUDIBLE by default (`mediaAudible`, `CIR:434`; an exercise's play-along video starts muted) and keeps its pitch when the tempo slider is used;
  - if the browser blocks the sound, the notice `Tap to enable sound` / `Toca para activar el sonido` + `Enable sound` / `Activar sonido` appears (4.6 item 4).
- Bar 1 of the score is placed on the track by the authored `play_bar1_seconds`; the count-in is the authored 1 or 2 bars (`app/actions/playsense-studio.ts:1521-1522`, `:1579`).
- Everything else is identical: Ready check, highway + staff, action-bar transport, metronome settings, mixer (when backing tracks exist), results with the 75 % pass line and the `Practice` bar tiles.
- Completion: a jam is marked complete when a media element inside it plays to its natural end (`lib/courses/lesson-completion.ts:10`, `LV/lesson-progress-context.tsx:75-77`), NOT by passing the graded take (a passed take is reported as "performance", which a jam does not require). Whether the track reaches its own end during a take depends on the authored lengths; this could not be determined by reading.
- The card header and the badges stay around the game (the game is inside the card content).

### 5.4 Action bar and chrome on a jam

- Audio-only or embed-only jam: the action bar is the normal strip with the default message and the `Next` / `Siguiente` button (2.6). The read-aloud control is not offered (it exists only for VIDEO items, `LM/lesson-mode-shell.tsx:132`, `:175`).
- Video jam: the action bar collapses into the transport bar's action slot (2.6, 3.3).
- Graded jam: the action bar of 4.5 / 4.7 / 4.8.
- Kids world on a timbal course: a compact mascot guide (Timbalito) is placed at the top-right above the content for EXERCISE and JAM items (`LM/lesson-mode-shell.tsx:154`). The jam card is not drawn inside the classroom blackboard (the jam branch does not use `TheaterVideoSlot`).
- Tab label `Jam Session`; completed message `Jam session complete` / `Sesión de jam completada` (`en.json:2066`).

### 5.5 Explicitly absent for jam sessions

- No backing-track picker outside the graded game; no record button; no loop/section tools on the audio control; no tempo control on the native audio control; no key transposition; no download; no dedicated empty state.

---

## 6. QUIZ ITEM ("Cuestionario" tab) and exercise questions

Aliases: `QR` = `LV/quiz-runner.tsx`, `FS` = `LV/quiz/focus-stage.tsx`, `ES` = `LV/quiz/exam-sheet.tsx`, `RS` = `LV/quiz/results-screen.tsx`, `KQ` = `LV/quiz/kids-quiz.tsx`, `Q/` = `LV/quiz/`, `qcss` = `LV/quiz/quiz.module.css`. Quiz strings: `en.json:2104-2231` (`dashboard.classViewer.quiz.*`).

### 6.1 What a QUIZ item renders (`CIR:277-320`)

Top → bottom:
1. Optional intro media (above the questions):
   - score document + `video_url` → a card holding the Watch workspace (video + synchronized score, 3.11) (`CIR:279-292`);
   - else `video_url` → a rounded 16px card with a 16:9 black box and the BROWSER'S NATIVE video controls (download, remote playback and picture-in-picture removed, context menu blocked), subtitle tracks, and the watermark raised above the native control strip (`CIR:293-316`). This is the only student video that does not use the shared transport bar;
   - else nothing.
2. The question runner `QuizRunner kind="Quiz"` with the item title, the item's questions sorted by `order_index`, and `quiz_settings` (`CIR:318`).
3. Description / notes (3.8), then comments (2.10).

Exercise questions: an EXERCISE item with rows in `quiz_questions` shows the same runner under its player, as `QuizRunner kind="Exercise"` (`CIR:400-402`). Differences are listed in 6.9.

### 6.2 `quiz_settings` and the layout modes (`lib/quiz/quiz-settings.ts:3-10`, `types/modules.ts:8-12`, `QR:41`, `:64-72`)

- `quiz_settings` (jsonb on the item) has ONE recognised field: `mode`, with values `focus` (default; also used for anything missing or unrecognised) or `sheet`. There are no settings for time limit, pass mark, attempts, shuffling or showing answers.
- Which screen the student gets:
  - kids world → the kids quiz (6.8), whatever `mode` says (`QR:64-65`);
  - classic world, `mode: "sheet"`, QUIZ item → Exam sheet: all questions on one page, graded together on submit (6.7);
  - otherwise → Focus: one question at a time with immediate feedback (6.3), then the results screen (6.6).
- Exercise questions always use Focus (`QR:41`).
- Zero questions (QUIZ only): a rounded card with centered muted text `This quiz has no questions yet.` / `Este cuestionario aún no tiene preguntas.` (`QR:53-59`, `en.json:2114`).
- Completion: the item's "questions" requirement is met when the student reaches the results (focus), submits (sheet) or finishes (kids) — independent of the score (`QR:44-46`). There is no pass mark.
- Sound: answer feedback sounds are ON by default; one toggle, remembered on the device (`lib/quiz/prefs.ts:4-11`).
- Leaving for the Achievements page and coming back restores the question index, phase and finished state (`hooks/use-achievement-return-state.ts:5-20`); ordinary navigation away resets the quiz (nothing is saved server-side except completion).

### 6.3 Focus mode inside the class (QUIZ item, classic world) (`FS:146-205`, `qcss:140-152`)

Stage layout (min height about 620px or the free viewport height):
- container ≥ 820px wide and a normal input: TWO columns — the question on the left (slightly wider), the answers on the right, vertically centered;
- narrower container, or a wide input (place the pieces, match the pairs, put in order): ONE column — question above, input below at full width (`FS:29`).

Blocks, top → bottom / left → right:
1. Question map — a full-width card across the top holding a collapsed disclosure (`Q/question-map.tsx:26-71`):
   - closed: summary `Questions · {n}` / `Preguntas · {n}` (small uppercase primary);
   - open: `Choose a question to jump directly to it.` / `Elige una pregunta para ir directamente a ella.`; one row per question = [24px rounded box: the number, or after checking a white icon on green (check), primary (minus) or terracotta (X)] [the question text, wraps] [the type icon]; the current row tinted primary; footer `Checked` / `Revisadas` + `3 / 10`. Clicking a row jumps to that question (the student may answer in any order). nav aria `Question map` / `Mapa de preguntas`.
2. Question block (`FS:155-177`):
   - kicker `QUIZ · QUESTION 3 OF 10` / `CUESTIONARIO · PREGUNTA 3 DE 10` (11px uppercase primary; `en.json:1819`, `:2199`) and beside it the type chip: a primary-tinted pill with an icon and the type name in uppercase (names in 6.4);
   - the question text as a large heading (24–38px, extra bold);
   - [when the question has `image_url`, except "place the pieces"] the question image, centered, up to 176px high, rounded 12px;
   - a row: progress segments (one short rounded bar per question — green = correct, primary = partly right, terracotta = missed, pale primary = current, grey = not yet) followed by `3 / 10` (`Q/progress-segments.tsx:17-36`); the streak chip (appears from two correct in a row: flame icon + `2 in a row` / `2 seguidas`; from four it turns gold: `On fire · 4 in a row` / `En racha · 4 seguidas`; `Q/streak-chip.tsx:11-23`, `en.json:2179-2180`); the sound toggle (32px square, speaker / muted speaker; aria `Sound on` / `Sonido activado`, `Sound off` / `Sonido desactivado`, `en.json:2205-2206`).
3. Answer block: the input for the question type (6.4). In this layout the answer tiles are large (20px padding, 16px text, 2px border with a thicker 4px bottom edge) and a selected tile is BLUE (info colour) (`qcss:148-150`).
4. Action bar (the lesson's bottom strip, 2.6), `FS:182-203`:
   - before checking: empty on the left; at the right the primary raised button `Check Answer` / `Comprobar respuesta` (`en.json:2115`), disabled until the question has an answer;
   - after checking the bar is tinted (green when correct, red when wrong, neutral when partly right) and shows: round badge icon (check / minus / X) + title `Correct!` / `¡Correcto!` | `Partly right · {pct}%` / `Casi · {pct}%` | `Not quite right` / `No es correcto` (`en.json:2133-2136`) + detail line = `Correct answer: {answer}` / `Respuesta correcta: {answer}` (only when wrong; never for short-answer, listening or place-the-pieces questions, `Q/use-answer-labels.ts:7`) joined by ` · ` with the question's explanation; at the right the button `Continue` / `Continuar` with a right arrow (green raised when correct, red raised when wrong, primary when partly right) (`en.json:2197`).
   - There is no inline feedback box under the answers in this layout; the feedback lives in the action bar, and the input itself marks right/wrong (6.4).
   - There is NO Previous button while answering a quiz; moving back is only possible through the question map.
- After the last question, if any question is still unchecked the runner jumps to the first unchecked one (`FS:75-82`).
- Keyboard (`FS:84-116`): `1`–`9` or `a`–`h` pick a choice; `T` / `F` for true-false; Enter = check, then continue; → continue after checking.
- A correct answer plays a short sound and a confetti burst/pulse on the input; every third correct in a row plays a "streak" sound (`lib/quiz/engine.ts:85-88`).

"All answered" step (QUIZ only; `FS:134-144`):
- centered text: heading `You have answered every question` / `Has respondido todas las preguntas`; line `Review your answers, or continue to see your grade.` / `Puedes revisar tus respuestas o continuar para ver tu calificación.`
- action bar, right-aligned: outline button `Review answers` / `Revisar respuestas`; primary raised button `View grade` / `Ver calificación` with a right arrow.

Review before the grade (QUIZ only; `FS:119-133`, `:180`):
- across the top, replacing the question map: a bordered box titled `Review answers · Choose any question` / `Revisar respuestas · Elige cualquier pregunta`, a wrap of buttons `1 ✓`, `2 ×`, … (the current one filled primary; aria `Review question n` / `Revisar pregunta n`), and the note `This review keeps your submitted answers and their evaluation.` / `Esta revisión conserva tus respuestas y su evaluación.`;
- the question and its locked, marked input; under the input the feedback box (6.5);
- action bar: ghost button `Previous question` / `Pregunta anterior` (left arrow; disabled on the first), `3 / 10`, ghost button `Next question` / `Pregunta siguiente` (right arrow; disabled on the last), and at the far right the primary raised button `View grade` / `Ver calificación`.

### 6.4 Question types — the full list and how each is drawn

The database field `quiz_questions.question_type` has nine values (`types/modules.ts:14-23`); the switch that picks the input is `Q/question-input.tsx:29-56`. Each question also shows the type chip (icon + name, `Q/type-chip.tsx:8-18`, `en.json:2104-2112`). Fields used by every type: `question` (the prompt, localized), `explanation` (shown after checking), `image_url` (optional picture under the prompt; not for "place the pieces"), `audio_url` (the clip for the two listening types), `options` (type-specific), `correct_answer`. An unknown type prints `Unsupported question type: {type}` / `Tipo de pregunta no compatible: {type}` (`en.json:2128`).

Shared answer tile (`Q/option-tile.tsx:57-120`) — used by types 1, 2 and 5: a full-width rounded (14px) button, 1.5px border, raised background: [36px rounded square badge with the letter] [the text, 15px medium] [right edge: a tiny key hint that appears on hover]. States:
- idle: grey border; hover lifts 1px;
- selected: primary border, primary tint, soft 3px ring, badge filled primary (BLUE instead of primary in the lesson layout, 6.3);
- after checking — your correct pick: green border + tint, badge = white check on green, right label `CORRECT` / `CORRECTA`, one pulse and a small confetti burst;
- after checking — your wrong pick: terracotta border + tint, badge = white X on terracotta, right label `YOUR PICK` / `TU ELECCIÓN`, a short shake;
- after checking — the right answer you did not pick: DASHED green border, badge = green check outline, right label `ANSWER` / `RESPUESTA`;
- after checking — the rest: dimmed to 55 %.
(`en.json:2183-2185`.)

Shared audio clip player (`Q/audio-prompt.tsx:38-72`) — used by types 4 and 5: a sunken rounded box:
- row 1: a 44px round primary Play / Pause button (aria `Play clip` / `Reproducir clip`, `Pause clip` / `Pausar clip`, `en.json:2119-2120`); 16 small gold level bars that bounce while playing; at the right a status text: the clip length `0:12`, or `Loading audio…` / `Cargando audio…`, `Count-in: n / 4` / `Preparación: n / 4`, `Playing…` / `Reproduciendo…` (`en.json:2188`);
- row 2: a checkbox with its label `Metronome` / `Metrónomo` (ON by default; locked during the count-in) and `♩ BPM` beside a number field (aria `Metronome tempo` / `Tempo del metrónomo`; 20–300; default 90; locked while playing and whenever the question carries its own tempo in `options.metronome`);
- row 3: note `Count-in: 4 beats before listening.` / `Cuenta previa: 4 tiempos antes de escuchar.`;
- error: `Audio could not start. Try again.` / `No se pudo iniciar el audio. Vuelve a intentarlo.`
- There is no scrubber and no volume control on this player.

1. `multiple_choice` — chip `MULTIPLE CHOICE` / `OPCIÓN MÚLTIPLE` (list icon). Up to eight tiles `A`–`H` stacked in one column, in the authored order (no shuffling) (`Q/choice-tiles.tsx:12-43`). Data: `options.choices [{id, text}]`; `correct_answer` = the id of the right choice. Keys `1`–`8` / `a`–`h`.
2. `true_false` — chip `TRUE OR FALSE` / `VERDADERO O FALSO` (toggle icon). Two big tiles side by side: badge letter `T` / `F` on top (the same letters in Spanish — they are the keyboard keys), then the label `True` / `Verdadero`, `False` / `Falso` (22px extra bold), and the key hint always visible (`Q/choice-tiles.tsx:46-62`, `en.json:2117-2118`). `correct_answer` = `true` / `false`.
3. `text_answer` — chip `SHORT ANSWER` / `RESPUESTA CORTA` (type icon). One 48px text field, placeholder `Type your answer…` / `Escribe tu respuesta…`, with a `↵` key hint at its right end. After checking: green border + white check on a green square (and a confetti burst), or terracotta border + X; when wrong, a line under the field `Accepted answers: {correct_answer}` / `Respuestas aceptadas: {correct_answer}` with the answer in green (`Q/short-answer-input.tsx:18-48`, `en.json:2123`, `:2138`). Graded as an exact match ignoring capitals and outer spaces; one accepted text.
4. `audio` — chip `LISTENING` / `ESCUCHA` (ear icon). The audio clip player on top (the question's `audio_url`), then the same text field with placeholder `Type what you hear…` / `Escribe lo que escuchas…` (`en.json:2122`).
5. `audio_choice` — chip `LISTEN & CHOOSE` / `ESCUCHA Y ELIGE` (ear icon). The audio clip player on top (the question's `audio_url`), then tiles `A`–`H`; two columns when the quiz area is at least 760px wide and the layout is not the two-column lesson layout (`qcss:87-88`, `:151`). `options.optionMode`:
   - `text` → ordinary text tiles;
   - `audio` → each tile shows its text or `Clip n` (`en.json:2121`) and has its OWN audio clip player directly under it (`Q/choice-tiles.tsx:33-38`).
   Data: `options.choices [{id, text?, audioUrl?}]`, `correct_answer` = choice id.
6. `fill_in_blank` — chip `FILL IN THE BLANK` / `COMPLETA EL ESPACIO` (rectangle icon). The sentence in 17px text with generous line spacing; each `{{blank}}` is an inline box (34px high, centered bold text, a primary bottom edge, width sized to the expected word). After checking: a right word turns green; a wrong word turns terracotta and is struck through, with the right word in small green text just under the box (`Q/fill-blank-input.tsx:22-61`). If the authored text has no placeholders: one row per blank = [a small code-style tag with the blank's id] [the box]. Every blank must match (capitals ignored). Data: `options.text`, `options.blanks [{id, answer}]`.
7. `matching_pairs` — chip `MATCH THE PAIRS` / `UNE LOS PARES` (link icon). Full-width input (`Q/matching-input.tsx:110-184`): two columns of rounded boxes with an empty gutter between them (56px; 32px on small screens). Left boxes are numbered `1…n` in the authored order; right boxes are shuffled (the same shuffle every time). Each box has a small round "port" dot on the edge facing the gutter. Tap a left box (primary ring), then a right box: a curved primary line joins the two ports. Tapping a linked right box with nothing selected removes its link. After checking: lines, ports and boxes turn green (right) or terracotta (wrong).
   - Container narrower than 560px (`:74-108`): one card per left item with its text in bold and, under it, a wrap of pill chips — one per right option; tap to choose (primary), after checking the right one is green and a wrong pick terracotta. group aria `Pick the match for {left}` / `Elige la pareja de {left}` (`en.json:2191`).
   - All pairs must be right. Data: `options.pairs [{id, left, right}]`.
8. `ordering_sequence` — chip `PUT IN ORDER` / `ORDENA LA SECUENCIA` (ordered-list icon). Full-width input (`Q/ordering-input.tsx:38-131`): a vertical list of rows, shown pre-shuffled: [grip handle, aria `Drag to reorder` / `Arrastra para reordenar`] [position number in a 30px square] [the text] [up and down chevron buttons, aria `Move up` / `Mover arriba`, `Move down` / `Mover abajo`]. Reorder by dragging the handle, the buttons, or the keyboard. `Check Answer` is always enabled (an order always exists). After checking: a row in the right place gets a green border, green number and a check; otherwise a terracotta border and the note `should be #3` / `debería ser #3` (`en.json:2194-2195`, `:2126-2127`). Data: `options.items [{id, text, correctPosition}]`.
   - Kids world skin ("pulley workshop", `Q/ordering-workshop.module.css`): a pastel panel with the mascot Corcheita, the heading `Arrange the pieces with the pulley!` / `¡Acomoda las piezas con la polea!`, the line `Raise or lower each piece to complete your sequence. You can also drag its handle.` / `Sube o baja cada pieza hasta completar tu secuencia. También puedes arrastrarla por el asa.`, a wooden pulley wheel with a rope that turns on every move, pastel "crate" rows with two labelled buttons `Raise` / `Subir` and `Lower` / `Bajar`, and a status line `Each piece has a place. You choose the order!` / `Cada pieza tiene su lugar. ¡Tú decides el orden!` (after a move: `{item}: position n` / `{item}: posición n`). aria `Musical pulley workshop` / `Taller de poleas musicales`.
9. `piece_placement` — chip `PLACE THE PIECES` / `COLOCA LAS PIEZAS` (hand icon). Full-width input (`Q/piece-placement-input.tsx:486-675`, `qcss:9-64`):
   - Layout: tray on the LEFT (280px, sticks while scrolling) and the stage on the right; when the pieces have sounds and there is room (≥ 900px): tray | stage | keyboard legend. Below 620px the tray becomes a horizontal, swipeable strip of 210px cards ABOVE the stage.
   - Stage: the authored picture (a background colour plus positioned image layers; aspect ratio authored), rounded 16px, as large as fits (max height = viewport − 260px, never under 320px). aria `Puzzle background` / `Fondo del rompecabezas`.
   - Hint pill at the top-center of the stage (dark translucent, white text) while nothing is placed: `Drag each piece to where it belongs, or tap one and then tap the stage` / `Arrastra cada pieza a su lugar, o toca una y luego toca el escenario`; with a piece selected: `Tap where the {label} goes` / `Toca donde va: {label}` (`en.json:2172-2173`).
   - Tray card: header `PIECES` / `PIEZAS` (small gold uppercase) + `{placed} of {total} placed` / `{placed} de {total} colocadas`; one button per piece still to place = [76×68px thumbnail on a sunken tile] [the piece label, or `Piece n` / `Pieza n`]; a tapped (selected) piece has a gold border and ring and lifts 3px; when the tray is empty a dashed box `Everything is placed. Drag a piece off the stage to bring it back here.` / `Todo está colocado. Arrastra una pieza fuera del escenario para devolverla aquí.` (`en.json:2165-2171`).
   - Interaction: drag a piece from the tray onto the stage (a ghost of the piece follows the pointer and grows to real size; the stage shows a gold inner outline while a piece is over it), or tap a piece then tap the stage; placed pieces can be dragged again, nudged with the arrow keys, sent back with Backspace or by dragging them off the stage (aria `{label}, placed. Arrow keys nudge it; Backspace returns it to the list.` / `{label}, colocada. Las flechas la mueven; Retroceso la devuelve a la lista.`).
   - After checking: every placed piece gets a sticker-like outline — green with a small pop (right) or terracotta with a shake (wrong); every missed or unplaced piece is ALSO shown faded, green-outlined, at its correct spot, with its name in a small green tag on hover/focus; pieces left in the tray get a terracotta border and `Not placed` / `Sin colocar`; the tray adds the note `Faded pieces show where each missing piece belongs. Hover a row in the list to highlight it.` / `Las piezas atenuadas muestran dónde va cada pieza que falta. Pasa el cursor por una fila de la lista para resaltarla.`; when nothing is left in the tray: `Every piece was placed.` / `Todas las piezas fueron colocadas.` (`en.json:2169-2170`, `:2176`).
   - Scoring: the share of pieces whose centre lies inside its hidden target area — the ONLY type that can be "partly right" (`lib/quiz/grading.ts:60-69`).
   - Sounds for timbal sets (when piece labels name timbal parts; `lib/quiz/timbal-sounds.ts:4-26`): a button at the bottom-center of the stage, speaker icon + `Try sound · Off` / `Probar sonido · Desactivado` ↔ `Try sound · On` / `Probar sonido · Activado` (filled primary when on; `Loading sounds…` / `Cargando sonidos…` while loading; tooltip `Tap placed pieces. Turn off to keep assembling.` / `Toca las piezas colocadas. Desactiva para seguir armando.`; error `The sound could not be played.` / `No se pudo reproducir el sonido.`). With sound on, tapping a placed piece plays it (the two drums sound different on the head and on the shell). Legend card titled `Play with your keyboard` / `Toca con el teclado` (aria `Playing keys` / `Teclas para tocar`), one row per part present: `A` = `Low Timbale · shell` / `Timbal grave · cáscara`; `S` = `Low Timbale · open` / `Timbal grave · abierto`; `D` = `Contra Campana` / `Contra campana`; `F` = `Hand Bell` / `Campana de mano`; `G` = `Bell Cha` / `Campana cha`; `H` = `Jamblock`; `J` = `Cymbal` / `Platillo`; `K` = `High Timbale · open` / `Timbal agudo · abierto`; `L` = `High Timbale · shell` / `Timbal agudo · cáscara`; note `Turn on Try sound. Play placed pieces with several keys at once.` / `Activa Probar sonido. Las piezas colocadas se pueden tocar con varias teclas a la vez.`
   - Kids world with a timbal set: the stage is drawn on an illustrated "assembly stage" scene instead of the flat background colour (`components/learning-mode/timbal-assembly-stage.tsx`).
   - Data: `options.background {color, aspect, layers [{imageUrl, x, y, width, height}]}` (older rows: the single `image_url`), `options.pieces [{id, label, imageUrl, width, area {x, y, width, height}}]` — all geometry in percent of the stage.

Question image (`Q/question-image.tsx:50-62`): centered under the prompt, up to 176px high, rounded; scrolls sideways if wider than the column. (Engraved staff images of the theory courses are resized by a separate rule and turned white in dark mode.)

The caller's vocabulary mapped to what exists: choices → `multiple_choice` (exactly one right answer; there is NO multi-select / checkbox type); true/false → `true_false`; image question → not a type — any question may carry `image_url`; audio question → `audio` (listen, then type) and `audio_choice` (listen, then pick; options may be text or clips); ordering → `ordering_sequence`; matching → `matching_pairs`; drag and drop → `piece_placement` (pieces dragged onto a picture; ordering rows are also dragged); hotspots → NO hotspot / click-on-the-image type exists (`piece_placement` is the nearest: it grades where pieces are dropped). Also absent as types: numeric answer, essay, recorded-audio answer (`types/modules.ts:14-23`).

Solfeo-only variants routed by `options.presentation` (out of scope here, listed so nothing is missed; `Q/question-input.tsx:23-28`, `:43`): `rhythm-drawing`, `rhythm-drawing-grid`, `staff-drawing`, `meter-drawing`, `staff-note-drawing`, `accidental-placement`, and `staff-spaces` (an ordering variant). Drawing variants show the chip `MUSICAL DRAWING` / `DIBUJO MUSICAL` (hand icon).

### 6.5 Per-question feedback (summary)

- When: immediately on `Check Answer` (focus mode) — nothing is revealed before. In sheet mode feedback appears for all questions together after submitting (6.7).
- Where, in the class (QUIZ item): in the tinted action bar (title + `Correct answer: …` + explanation, 6.3) and on the input itself (states in 6.4). In review and on exercise questions it is a box under the input (`Q/feedback-banner.tsx:35-69`): rounded 14px, tinted border and background (green / primary / terracotta), a 28px rounded square icon (check / minus / X; confetti burst when correct), bold title `Correct!` / `¡Correcto!` | `Partly right · {pct}%` / `Casi · {pct}%` | `Not quite right` / `No es correcto`; on a miss the line `Correct answer: {answer}` / `Respuesta correcta: {answer}`; then the explanation text.
- `Correct answer` text per type (`lib/quiz/labels.ts:43-63`): the choice text (or `Clip n`); `True` / `Verdadero` or `False` / `Falso`; blanks joined by `, `; pairs as `left → right · left → right`; ordering as `first → second → third`. Not printed for short answer / listening (the field shows `Accepted answers:` itself) nor for place-the-pieces (the stage reveals it).
- Sounds (synthesised, short; `lib/quiz/sounds.ts:18-25`): correct = two bright rising notes; partly right = two mid notes; wrong = two low soft notes; every third correct in a row = a three-note sparkle; on reaching the results (or submitting a sheet) = a five-note rising fanfare when the score is 70 % or more, otherwise the same low two-note cue as a wrong answer (`RS:191-196`, `ES:58-63`). All respect the sound toggle.
- No timer, no hearts/lives, no points per question, no hints, no "skip" button (skipping is possible through the question map), no second attempt on a checked question (only `Try again` for the whole quiz).

### 6.6 Results screen (focus mode) (`RS:165-289`)

Shown after `View grade` / `Ver calificación` (QUIZ) or after the last exercise question. Reaching it marks the questions as completed.

Action bar (QUIZ inside the class; `RS:248-255`): tinted green when the score is 70 % or more; trophy badge + title = the headline below + detail `{score} / {total} correct` / `{score} / {total} correctas`; raised ghost button (rotate icon) `Try again` / `Intentar de nuevo`; primary raised button `Continue to next part` / `Continuar a la siguiente parte` with a right arrow (goes to the next item, or opens the class celebration when this was the last part) (`en.json:2151`, `:2153`).

Body — two arrangements by available width (`RS:25`, `:256-286`):
- 960px or wider: two columns — a 340px summary card on the left that stays in view, and on the right the review list with EVERY answer already expanded, titled `Every question, with the answer` / `Todas las preguntas, con su respuesta`.
- narrower: the summary card on top (rounded 24px), then the review list titled `Review` / `Revisión`, rows collapsed (tap a row to open it).

Summary card, centered, top → bottom (`RS:230-244`):
1. [score 80 % or more] confetti falling over the card (70 pieces, about 2 s; `Q/confetti.tsx`);
2. kicker `Quiz complete` / `Cuestionario completado` (`{kind} complete` / `{kind} completado`; small gold uppercase);
3. score ring (132px wide layout / 156px narrow; 13px stroke): the number counts up to `{n}%` with the word `SCORE` / `PUNTAJE` under it; arc green at 80 % or more, primary from 50 %, terracotta below (`Q/score-ring.tsx:25-39`);
4. headline (28px, heaviest weight, bounces in): 90+ `Perfect!` / `¡Perfecto!`; 70+ `Great work!` / `¡Buen trabajo!`; 50+ `Nice effort!` / `¡Buen intento!`; below `Keep practicing` / `Sigue practicando`;
5. sub-line: 90+ `You nailed this quiz.` / `Dominaste este cuestionario.`; 70+ `You're getting the hang of it.` / `Le estás agarrando el ritmo.`; below `Review the answers below and try again.` / `Revisa las respuestas de abajo e inténtalo de nuevo.`;
6. `{score} / {total} correct` / `correctas` (the score in primary; one decimal when a place-the-pieces question gave partial credit);
7. three small stat tiles in a row: green number + `correct` / `correctas`; primary number + `partly right` / `casi`; terracotta number + `missed` / `falladas`;
8. a bordered, underlined link-button `View my achievements →` / `Ver mis logros →` (opens `/dashboard/achievements`; `Q/achievements-link.tsx:10-12`);
9. [narrow layout, when something was missed] ghost button `Review {count} missed` / `Revisar {count} falladas` (filters the list below).
(`en.json:2141-2162`.)

Review list (`RS:87-159`):
- header row: the title at the left; at the right two filter chips `All` / `Todas` and `Missed · {count}` / `Falladas · {count}`;
- one bordered card per question: [26px rounded square — white check on green, minus on primary, or X on terracotta] [`{n}. {question text}` with the type chip under it] [chevron, only in the narrow layout];
- opened content: `YOU SAID` / `RESPONDISTE` + the student's answer in terracotta, struck through (only when the answer was not fully right; for place-the-pieces it reads `{correct} of {total} pieces in the right spot` / `{correct} de {total} piezas en su lugar`, not struck); `ANSWER` / `RESPUESTA` + the right answer in green; the explanation in muted text; a correct answer with nothing else to show: `No additional details.` / `Sin detalles adicionales.`;
- `Missed` filter with nothing missed: `Nothing missed. Every answer was right.` / `Nada que revisar. Todas las respuestas fueron correctas.`
- How a student's answer is written: the chosen text; `True` / `Verdadero`; typed text; blanks joined with `, ` (`—` for an empty one); pairs as `left → chosen · …`; order as `a → b → c` (`lib/quiz/labels.ts:8-40`).

- There are NO stars, no pass/fail line, no XP or points, no time taken, no comparison with earlier attempts, no certificate. The percentage is the mean of the question scores.
- `Try again` clears every answer and restarts at question 1. Nothing about the attempt is stored on the server besides completion.

### 6.7 Exam sheet mode (`quiz_settings.mode = "sheet"`, classic world, QUIZ only) (`ES:105-227`, `qcss:90-103`)

All questions on one scrolling page; nothing is graded until the student submits. The action bar keeps its DEFAULT content (progress message + `Next` / `Siguiente`), because the sheet does not take it over.

Layout: very wide quiz area (≥ 1280px): the cards on the left and a 260px side panel on the right that stays in view. Narrower: the cards, then a submit strip, then the same panel below.

Head (`ES:108-125`): kicker `QUIZ` / `CUESTIONARIO` (gold uppercase) with the sound toggle at the right (same button as 6.3); the item title (22px extra bold); a muted line — before submitting `{count} questions. Answer in any order; nothing is graded until you submit.` / `{count} preguntas. Responde en cualquier orden; nada se califica hasta que envíes.`; after `Scored {pct}%. Every card now shows the right answer and why.` / `Puntaje {pct}%. Cada tarjeta muestra ahora la respuesta correcta y por qué.` (`en.json:2222-2223`).

Cards (`ES:133-176`): a grid, two columns from 900px; match-the-pairs, put-in-order, fill-in-the-blank, listen-and-choose and place-the-pieces cards span the full width. Each card (rounded 16px): header row = [26px number square] [type chip] [status at the right: `ANSWERED` / `RESPONDIDA` or `UNANSWERED` / `SIN RESPONDER`]; the question (17px extra bold); the optional image; the input (6.4).
- After submitting, each card changes in place: tinted border (green / primary / terracotta); the number square becomes the outcome icon; the status reads `CORRECT` / `CORRECTA`, `PARTLY RIGHT` / `CASI` or `MISSED` / `FALLADA`; the input shows its marked state; a feedback box (6.5) with the correct answer and explanation is added at the bottom (`en.json:2227-2231`).
- After submitting, above the cards: the `View my achievements →` / `Ver mis logros →` link and the filter chips `All` / `Todas`, `Missed · {count}` / `Falladas · {count}`.

Submit strip under the cards (hidden when the side panel is beside them; `ES:177-182`): `{answered} of {total} answered` / `{answered} de {total} respondidas` + button `Submit all answers` / `Enviar todas las respuestas`.

Side panel card (`ES:185-225`):
- before submitting: a small ring (64px) showing the share answered, labelled `ANSWERED` / `RESPONDIDA`, beside `{answered} / {total}` and the small word `answered` / `respondida`; a grid of numbered square buttons (34px), one per question — outlined grey = unanswered, primary outline = answered — each scrolls to its card; full-width button `Submit all answers` / `Enviar todas las respuestas`; when some are blank the note `{count} still unanswered. You can submit anyway.` / `{count} sin responder. Puedes enviar de todos modos.`
- after submitting: the score ring (72px) beside `{pct}%` and `score` / `puntaje`; the same number grid, now colored by outcome (green / primary / terracotta); full-width primary button `Continue to next part` / `Continuar a la siguiente parte` (right arrow); full-width outline button (rotate icon) `Try again` / `Intentar de nuevo`.
- There is no separate results screen, no confetti and no headline in sheet mode.

### 6.8 Kids world quiz (replaces focus AND sheet) (`KQ:119-138`, `Q/kids-quiz.module.css`)

A centered "game" column (max 1000px), text centered. The action bar keeps its default content (the game has its own buttons). On a DB instrument course the default "garden" set of decorations is used (`components/solfeo-kids/adventure-theme.tsx:17-19`). Top → bottom:
1. Right-aligned toggle `Celebration` / `Celebración` with a speaker / muted icon (aria `Celebration sound on` / `Sonido de celebración activado`, `… off` / `… desactivado`).
2. Progress path: one marker per question with its number under it — `🦋` current, `🌻` solved, `🌱` to do (aria `Challenge n of total` / `Reto n de total`).
3. The scene (soft green glow, faint large plant emoji in the corners):
   - a large animal emoji as guide; small caps `LISTEN · TAP · DISCOVER` / `ESCUCHA · TOCA · DESCUBRE`; the question as a heading (23–34px);
   - a flower-shaped button with a small speaker, labelled `Listen` / `Escuchar` (aria `Listen to the question` / `Escuchar la pregunta`) — reads the question aloud with the browser's voice;
   - the question image, when present;
   - listen-and-choose (text options): the audio clip player (6.4);
   - multiple choice and listen-and-choose (text options): the answers as big rounded pastel "creature" buttons in a wrapping row (each: an animal emoji, the answer text at 27px bold, and a small mark `♪` that becomes `✓` when selected);
   - every other question type: the standard input of 6.4 (ordering uses the pulley skin).
4. [after a wrong answer] the owl helper: an owl with a graduation cap beside a scroll: `Owl has a clue` / `La lechuza tiene una pista`, the correct answer (or `Read the explanation and try again.` / `Mira la explicación y vuelve a probar.`), the explanation in small text, and a speaker button (aria `Listen to the owl` / `Escuchar a la lechuza`).
5. The coach strip: the mascot (Timbalito on timbal courses, otherwise Corcheita; sad with white tears after a wrong answer, jumping after a correct one) + bold `Timbalito is with you` / `Timbalito te acompaña` (or `Corcheita is with you` / `Corcheita te acompaña`) + a message: `Listen, look and choose. I’m here with you!` / `Escucha, mira y elige. ¡Yo te acompaño!`; after a wrong answer `Owl is helping us. Try with her clue!` / `La lechuza nos ayuda. ¡Prueba con su pista!`; after a correct one `You found it! Let’s try the next challenge.` / `¡Lo descubriste! Vamos al siguiente reto.`; and a speaker button (aria `Listen to the hint` / `Escuchar la pista`).
6. [voice not available] `Voice is unavailable in this browser. Read the prompt with your helper.` / `La voz no está disponible en este navegador. Puedes leer la consigna con tu acompañante.`
7. Buttons (large rounded): `This is my answer! ✨` / `¡Esta es mi respuesta! ✨` (disabled until an answer exists); after a wrong answer it becomes `Try again ✨` / `Probar otra vez ✨` and a second button appears `Continue to the next question →` / `Continuar a la siguiente pregunta →`; after a correct answer `Next question →` / `Siguiente pregunta →`, or on the last one `See my final evaluation →` / `Ver mi evaluación final →`. When every question has been tried but not all solved, an extra button `See my final evaluation` / `Ver mi evaluación final`.
8. Bottom-left: a button with a tree emoji `My question tree` / `Mi árbol de preguntas`; it opens a list of "branches" (one button per question: `🌸` solved or `🍃` not yet, the number, the question text) to jump to any question (nav aria `Question branches` / `Ramas de preguntas`). On wide screens the open tree takes a 220px lane at the left.
- A correct answer triggers fireworks over the game for about 2.4 s and the fanfare sound; a wrong answer plays the low cue, shows the owl and lets the child retry as often as they like. Only the FIRST attempt of each question counts for the score.

Kids finished screen (`KQ:118`):
- art line `🌻 🦋 🌸`; heading `You made the path bloom!` / `¡Hiciste florecer el camino!`; `You listened, tried and discovered. Every step counts!` / `Escuchaste, probaste y descubriste. ¡Cada paso cuenta!`;
- an orange-bordered rounded card: `My final evaluation` / `Mi evaluación final`; a big `{n} / 100`; `🌟 Passed!` / `🌟 ¡Aprobado!` or `🌱 Not passed yet. Let’s practise again!` / `🌱 Aún no aprobado. ¡Podemos practicar otra vez!`; `{n} of {total} fully correct first answers.` / `{n} de {total} respuestas completamente correctas al primer intento.`; small print `Each question has equal weight, including partial credit. Passing score: 70 / 100. Hints and corrections are for practice.` / `Cada pregunta vale lo mismo. Se incluyen los puntos parciales. Para aprobar: 70 / 100. Las pistas y correcciones son para practicar.`;
- [QUIZ items] `🌟 Your best score counts in Achievements.` / `🌟 Tu mejor nota cuenta en Logros.` (or `Progress could not be saved in this browser.` / `No se pudo guardar el progreso en este navegador.`);
- the link `View my achievements →` / `Ver mis logros →`;
- buttons, stacked: `Play again ↻` / `Volver a jugar ↻`, then `Next: {title of the next activity} →` / `Siguiente: {título} →` (or `Next activity →` / `Siguiente actividad →`).
- Note: the 70 / 100 pass line exists ONLY in the kids world; the classic results screen has no pass mark.

### 6.9 Exercise questions (`QuizRunner kind="Exercise"` under an exercise's player) (`CIR:400-402`, `QR:42`, `:77`, `FS:208-285`)

Same questions engine, drawn as a self-contained panel that never touches the action bar (the exercise above owns it):
- 44px of space above; then a head row (max 820px): left = kicker `EXERCISE` / `EJERCICIO` (gold uppercase) + the item title (15px bold); right = streak chip + sound toggle; then the progress segments with `3 / 10`.
- The question map as a card: beside the panel at the right (280px, stays in view) when the area is 1000px or wider, otherwise between the head and the panel.
- The panel (max 820px; card with 20px radius, 22–32px padding, a faint gold glow in its lower-right corner): `Question 3 of 10` / `Pregunta 3 de 10` (small muted) + type chip; the question (20–24px extra bold); optional image; the input (6.4; here a selected tile is primary-colored and normal-sized); after checking, the feedback box (6.5) under the input.
- Panel footer row: ghost button `Previous` / `Anterior` (left arrow; disabled on the first question) | a keyboard hint, only on wide layouts: `1`–`4` `select` / `elegir` · `↵` `check` / `comprobar` (after checking: `↵` `continue` / `continuar`) | the main button: `Check Answer` / `Comprobar respuesta` with a check icon (disabled until answered) → after checking `Continue` / `Continuar` with a right arrow (green when correct, terracotta when wrong), and on the last question `See results` / `Ver resultados` (`en.json:2198`, `:2209-2211`).
- No "all answered" step and no review-before-grade step: the last `See results` goes straight to the results screen.
- Results: the same summary card and review list as 6.6, with the kicker `Exercise complete` / `Ejercicio completado`; the buttons are INSIDE the summary card, stacked: outline `Try again` / `Intentar de nuevo` (rotate icon) first, then primary `Continue to next part` / `Continuar a la siguiente parte`, then (narrow, with misses) ghost `Review {count} missed` / `Revisar {count} falladas`.
- Kids world: the kids game of 6.8; the line `Your best score counts in Achievements` is not shown for exercise questions (`QR:65`), the `View my achievements →` link still is.
- Completion: finishing the questions satisfies the exercise's "questions" requirement; an exercise that also has a graded take needs both (2.7).

### 6.10 Language notes for quiz content

- Question text, explanation and option texts (choices, pair sides, order items, blank answers, piece labels) follow the app language through the `_es` overlay, matched by entry id (`lib/i18n/localize.ts:47-48`, `:72-108`, `:131`).
- `correct_answer` has no Spanish variant: for short-answer and listening questions the accepted text is the single base value in both languages.
- English-only fragments inside quiz screens: none in the dictionary strings; the inline ones are all bilingual. (The `T` / `F` badges are key letters, not words.)

---

## 7. PHONE (what changes on small screens)

Aliases: `lmcss` = `components/class-viewer/lesson-viewer/lesson-mode/lesson-mode.css`, `wscss` = `components/playsense-studio/player/split-workspace.css`, `gcss` = `app/globals.css`; the others (`LM/`, `LV/`, `TB`, `SW`, `SEG`, `LT`, `FS`, `RS`, `Q/`, `qcss`, `page.tsx`) as in sections 2-6.

### 7.1 There is no separate phone view — one responsive tree, these breakpoints

- Nothing is re-mounted or replaced for phones: the same components render, and CSS (plus one `matchMedia` hook for the Watch workspace) changes the layout. There is no phone-only screen, sheet or bottom tab bar inside a class.
- Viewport breakpoints found:
  - **≤ 767px = "phone"** for the lesson frame (`lmcss:12,43,77,221,270,292,327,340,403`), the Watch workspace (`wscss:83,133`; `components/playsense-studio/player/use-workspace-layout.ts:20`), the course navigation row (`gcss:2053`) and the global app rail (`components/dashboard/dashboard-sidebar.tsx:73`, `components/dashboard/dashboard-layout-client.tsx:67`);
  - ≤ 1023px: the course sidebar disappears (`lmcss:303`, `LV/lesson-sidebar.tsx:90,176`);
  - ≤ 900px: microphone-setup cards (`lmcss:321`), tools strip of the stacked workspace wraps (`wscss:154-157`);
  - ≤ 700px: kids chrome (`lmcss:363`), kids classroom (`components/learning-mode/theater/timbal-theater.module.css:18,24,58,59,77,101`), exercise score toolbar (`LV/exercise-score.css:58-68`), staff-layout labels (`components/playsense-studio/player/notation/staff-layout-switch.tsx:54`);
  - ≤ 640px: effects-player tip (`components/playsense-studio/studio/video-effects-preview.module.css:36`), quiz result buttons (`Q/completion-actions.module.css:6`), small paddings (`RS:274`, `components/class-viewer/lesson-written-content.tsx:10`);
  - ≤ 600px: kids quiz (`Q/kids-quiz.module.css:14,20,21`), highway city picker and sky sign (`components/play-sense/stage-highway/highway.css:73,84`);
  - ≤ 540px: kids ordering pulley (`Q/ordering-workshop.module.css:22-23`); ≤ 480px: layout dropdown width (`SW:543`).
- Container breakpoints — these follow the width of the BOX, not of the device, so a narrow stage on a laptop (course sidebar open) triggers them too:
  - the stage (`lx-stage`, declared `lmcss:6,431`) ≤ 767px: Ready check, exercise results, end-of-class celebration (`lmcss:157,202,263`);
  - the quiz area: 700 / 760 / 820 / 900 / 1000 / 1280px (`qcss:76-103,145`); place-the-pieces 620 / 900px (`qcss:39-53`); match-the-pairs < 560px (`Q/matching-input.tsx:12`); results report ≥ 960px (`RS:25`);
  - score heading ≥ 540px (`components/playsense-studio/shared/score-heading.css:5`); score pane ≤ 520px (`wscss:137-141`); exercise score card ≤ 360px wide or ≤ 260px high (`LV/exercise-score.css:47-56`); highway pane ≤ 650px (`LV/exercise-workspace.css:13-16`); video picture ≤ 600px (`components/playsense-studio/shared/lesson-presentation.css:8-11`) and ≤ 450px wide / ≤ 320px high (`components/playsense-studio/shared/exercise-video-guidance.css:10-23`).
- Not in the code: no orientation (landscape) rules, no safe-area insets for notched phones in the class viewer, and no touch-only rules except one in the kids transport (7.8).
- Loading skeleton: below 768px the 72px rail column and the three tab blocks are dropped (`app/dashboard/course/[courseId]/class/[classId]/loading.tsx:5-6,18`).

### 7.2 Frame and chrome on a phone (≤ 767px)

Screen, top → bottom: top bar (title row, then tab strip) / the scrolling stage / bottom block (collapse tab + action bar + course navigation). The frame is exactly one viewport high (`100dvh`) and only the stage scrolls (`lmcss:4-6`).

Removed on a phone:
- Global app rail (64px) — hidden (`dashboard-sidebar.tsx:73`); the frame loses its 64px left margin (`dashboard-layout-client.tsx:67`).
- Course sidebar — already hidden below 1024px (`lesson-sidebar.tsx:90,176`, `lmcss:303`).
- Breadcrumb `{course} › {module}` — hidden (`lmcss:83`); only the class title stays at the left of the top bar.
- The app's phone tab bar (4 destinations, 64px) is NOT shown on class pages (`components/dashboard/mobile-nav.tsx:21,107,112`).
- The app's phone navigation sheet (300px left sheet: full app menu + language / world / theme rows, `mobile-nav.tsx:37-100`) is mounted but cannot be opened from a class: its only trigger is the hamburger in the dashboard header (`components/dashboard/mobile-sidebar-trigger.tsx:17`, `components/dashboard/dashboard-header.tsx:36`), and that header is not rendered in a class (`dashboard-layout-client.tsx:62-71`).

Kept unchanged on a phone:
- Top-bar right cluster, all four, same 36px size: full-screen button, streak chip, `About & comments` / `Acerca de y comentarios`, `Close lesson` / `Cerrar lección` (`LM/lesson-top-bar.tsx:97-108`; no responsive classes).
- Class title `h1`: 18px, one line with ellipsis (`lmcss:60,280`); kids world 16px (`lmcss:380`).
- The gold Do4/C4 star (draggable inside the stage) and the collapse tab of the bottom block (44×28px, 2.6). On a phone the collapse tab is the only way to give the content more height.

Changed on a phone:
- Top bar padding `10px 16px 16px`, gap 8px (`lmcss:294`).
- Tab strip: still ONE row of equal-width columns, each at least 110px; when the tabs do not fit, the strip scrolls sideways (thin scrollbar) and the active tab is scrolled into view (`lmcss:279,428`, `LM/lesson-top-bar.tsx:49-65`). Every tab keeps its label (an older rule that kept only the active label is overridden: `lmcss:81-82` vs `lmcss:327-329` and `gcss:2015`); exercise tabs keep the second line with the item title, max 150px wide (`lmcss:329`). Derived from the 110px minimum: about three tabs are visible on a 375px phone; a class with nine items gives a strip about 990px wide.
  - The 3-column wrapping tab grid at ≤ 639px (`gcss:2016-2022`) belongs to the code-defined Solfeo header (`[data-lesson-tabs]`, `components/solfeo/lesson-header.tsx:23`), NOT to this route.
- Stage padding `16px 16px 24px` (`lmcss:293`).
- Class list: on a phone the only list of classes is in the right drawer, which gains a third tab `Lessons` / `Lecciones` below 768px (`LM/lesson-drawer.tsx:42`, 2.9). It lists the classes of the CURRENT module only (`page.tsx:142`). Drawer width `min(400px, 92vw)` (`LM/lesson-drawer.tsx:49`).
- GAP AS CODED, 768–1023px (tablets, small windows): the course sidebar is hidden and the drawer's `Lessons` tab is hidden too, so there is no class list at all; the only ways to another class are the bottom navigation (previous / next) and `Close lesson` → course page.
- GAP AS CODED, language / world / theme (see 2.3): unreachable inside a class on a phone. The only language control is the icon that appears after pressing the top-bar full-screen button (2.4): in that mode the top bar and the whole bottom block are hidden and a fixed pair [language icon] [exit full screen] sits at the top-right (`dashboard-layout-client.tsx:54-60`, `components/dashboard/student-fullscreen.css:1,7,15`). There is no world switch and no theme toggle in that mode.

### 7.3 Bottom block on a phone

Action bar drawn as a strip (activities without a video player: quiz, Ready check, graded stage, results, audio-only jam, lesson without video) — `lmcss:43-47`, base `lmcss:15,33-36`:
- gap 8px; the muted DETAIL line of every message is hidden — only the round badge and the bold title remain;
- the primary button gets a full-width row of its own under the message; other buttons wrap before it.
- What that means per screen:
  - default bar: [‹ previous] [badge + `Lesson in progress` / `Lección en progreso`], then a full-width `Next` / `Siguiente`. The line `{count} of {total} parts completed` is not shown.
  - QUIZ, focus mode, after `Check Answer`: the bar shows only the icon + `Correct!` / `¡Correcto!` | `Not quite right` / `No es correcto` | `Partly right · {pct}%` / `Casi · {pct}%`, and the full-width `Continue` / `Continuar`. The text `Correct answer: … · {explanation}` of 6.3 is that hidden detail line, so on a phone the correct-answer sentence and the explanation are NOT visible while answering; they appear only in `Review answers` and on the results screen. The input still marks right / wrong (6.4). As coded (`FS:183-186`, `LM/lesson-frame.tsx:89`, `lmcss:45`); treat as a gap, not as a decision.
  - Ready check: the summary `Headphones · Microphone ✓ · 12 ms` is hidden; exercise results: `Replay any time from the lesson list.` is hidden; celebration: `{class title} · {count} parts` is hidden.
- Kids world: padding `4px 8px`, gap 5px, and the primary button is NOT stretched to full width (`lmcss:403-408`).

Action bar on video views: same rule as desktop — it is not a strip; the `Next` / `Siguiente` (or `Your turn` / `Tu turno`) button sits inside the player's transport bar (3.3 item 8), which simply wraps onto more rows.

Course navigation row (`lmcss:340-345`, `gcss:2053-2057`, `components/solfeo/course-sequence-navigation.tsx:28-32`):
- the row becomes [navigation, flexible] + [LMM logo in a fixed 64px column at the right];
- the three cells stay side by side and equally wide: `‹ {previous}` | the filled pill with the activity label | `{next} ›`; 12px text, one line, ellipsis; cell padding 5px, gaps 4px, min height 40px;
- derived from those numbers: on a 375px phone each cell is roughly 90px wide, so destination titles are cut hard (e.g. `‹ Lección 1 · In…`); the full text survives only in the accessible label and the tooltip.

### 7.4 VIDEO item on a phone

Video-only player (3.2):
- same rounded box at full content width (viewport − 32px); 16:9 picture. Height limits are the desktop ones: picture `max(200px, 100dvh − 360px)` (`LVP:344`), whole box `max(300px, 100dvh − 220px)` (`lmcss:275`) — not reached in portrait (a 343px-wide picture is 193px high); in landscape the picture is capped at 200px;
- the transport bar keeps ALL its controls (the component has no responsive hiding, `TB:254-410`): scrubber row on top, then the control row wraps onto two or three lines with 8px gaps instead of 12px (`TB:430`); the right group (fullscreen, mute, 80px volume slider) ends up right-aligned on the last line (`TB:386-408`);
- popovers (chronometer 236px wide, subtitles) open above their button as on desktop.
- Presentation-layer toggle: when the picture is ≤ 600px wide it shrinks to icon + `✓` / `—` (the word `Animations` / `Animaciones` is dropped) (`lesson-presentation.css:8-11`). The layers themselves scale with the picture.
- Start card of the five profiled items: the three pills are hidden when the picture is ≤ 450px wide or ≤ 320px high; title and button scale with the picture (`exercise-video-guidance.css:3-5,10-23`).

Watch workspace — video + synchronized score (3.11):
- "Side by side" does not exist on a phone: a remembered side-by-side choice is rendered as Stacked and the `Side by side` / `Lado a lado` icon is removed from the layout switcher (`use-workspace-layout.ts:19-20,96`, `lib/playsense-studio/workspace-layout.ts:71-73`, `SW:518`); choosing `Video and score` / `Video y partitura` in the dropdown gives Stacked (`SW:545`). Remaining choices: `Stacked` / `Apilado`, `Picture in picture` / `Imagen en imagen`, `Score only` / `Solo partitura`, `Video only` / `Solo video`, `Swap sides` / `Intercambiar lados`.
- Stacked on a phone, top → bottom: the video pane with the transport bar docked under the picture (`SW:166`); a horizontal divider that can be dragged; the score pane. The workspace is given a minimum height of 820px, i.e. taller than the stage, so the student scrolls the stage to reach the score (`wscss:131-135`). Frame padding 8px (`wscss:84`).
- Score pane in Stacked (same behaviour as desktop Stacked): the title / meta summary of the header is hidden and the tools sit in a strip UNDER the score; below 900px that strip wraps onto several lines (`wscss:143-157`). The staff-layout switch shows icons only below 700px (`staff-layout-switch.tsx:54`); the layout dropdown narrows to 110px below 480px (`SW:543`).
- Score heading when its pane is narrower than 540px — three stacked lines: centered primary title (17px); one line with the instrument at the left and the credit (`LMM` by default) at the right; `120 BPM · 4/4` at the left directly above the staff (`components/playsense-studio/shared/score-heading.tsx:10-12`, `score-heading.css:5-19`).
- Picture in picture: the floating video is at least 140px wide (180px on desktop) and sits 12px from the edges (`wscss:85-88`). Its resize corner only appears on hover (`wscss:81`), so it is invisible on touch.
- Zoom: the `−` slider `+` `50%` control is in the tools strip. Two-finger pinch zoom is wired through Safari gesture events and trackpad pinch (`components/playsense-studio/player/notation/notation-zoom.tsx:12-15,56,62-74`); other touch browsers get the control only.
- Saved clips panel: under the workspace, unchanged.

Soundslice card, "no video" placeholder, notes block, comments: unchanged apart from the narrower column (notes block vertical padding 16px instead of 24px, `lesson-written-content.tsx:10`).

### 7.5 EXERCISE item on a phone

- Watch part: as 7.4; the `Your turn` / `Tu turno` button stays in the transport bar. End-of-demo card: centered, max 384px — unchanged.
- Effects player (the one profiled item): the tip card is compact — detail line hidden, 28px icon — and the hand labels are 10px (`video-effects-preview.module.css:36`).
- Ready check, when the stage is ≤ 767px wide (`lmcss:202-211`): the cards stack in ONE column and each card turns into a horizontal row — a 90px art column at the left (36px icon, 12px click dots) and the body at the right. Microphone path: the four cards stay in one horizontally scrolling, snapping row, each `min(85vw, 360px)` wide (`lmcss:306-307,321`). Then the preview strip, then the action bar with the green `Your turn · Start` / `Tu turno · Comenzar` at full width.
- Graded stage (4.6):
  - this is the only workspace that still offers `Side by side` on a phone (`SEG:204`, `allowSideOnNarrow`); with video + score + highway all on, the three panes get very small. The arrangement row (`Layout` / `Distribución`, pane selects, `Swap sides` / `Invertir lados`) wraps.
  - score toolbar at ≤ 700px: the `Score` / `Partitura` + track-name block is hidden, the beat dots and the zoom percentage are hidden, buttons shrink to about 28×30px and the bar wraps (`LV/exercise-score.css:58-68`); in a card ≤ 360px wide the `Follow` / `Seguir` text is dropped too (`:47-50`).
  - highway pane narrower than 650px: the title overlay is hidden and the scoreboard is tighter (`LV/exercise-workspace.css:13-16`); below 600px the city picker moves to 52px from the top and the sky sign shrinks (`highway.css:73,84`).
- Action bar on the graded stage (`lmcss:221-225`, `LT:44-83`): the transport group (Play, Pause, Stop, Restart) takes a full-width row and everything in the "extra" group is HIDDEN: the metronome on/off pill, the metronome settings (tempo slider, volume), the `Recalibrate` / `Recalibrar` gear, `Sync microphone` / `Sincronizar micrófono`, the backing-track mixer, and the `Watch the demo` / `Ver la demostración` eye. `Finish take` / `Terminar toma` and the green Start button stretch to the row.
  - Consequences as coded: on a phone the student cannot change the tempo, switch the click off, or mute / balance the backing tracks (the 6–7 track case plays with the stored or default mix); `Recalibrate` is reachable only from the results screen; going back to the demonstration is possible from the Ready check button `Watch the demonstration again` / `Volver a ver la demostración` or through the tab. Treat as a gap, not as a decision.
- Results, when the stage is ≤ 767px wide (`lmcss:263-270`): the hero stacks and centers (ring above the text); the three stat tiles span the width (value 18px); bar tiles 8 per row instead of 16; the legend hint is left-aligned; in the action bar `Watch the demo again` / `Ver la demostración otra vez` is hidden (`LV/part-done.tsx:108`) and `Continue` / `Continuar` is full width. `Again` / `Otra vez`, the `Recalibrate` gear and the override button remain.
- Bar practice dialog: nearly full-screen at every size (12px margins); inner padding 12px on phones, 20px from 640px (`LV/bar-practice-dialog.tsx:25`).
- Exercise questions panel: 7.7.

### 7.6 JAM SESSION on a phone

- The card is unchanged. Audio jam: the browser's native audio control at full width. Video jam: as 7.4. Graded jam: as 7.5, including the hidden metronome / mixer / recalibrate controls.

### 7.7 QUIZ on a phone (the quiz area is about viewport − 32px wide)

- Focus mode: always ONE column — the two-column layout needs an 820px-wide quiz area (`qcss:145-147`). Top → bottom: question map (collapsed card); kicker + type chip; the question (24px, the minimum of its size range, `qcss:144`); image; a wrapping row with the progress segments + `3 / 10`, streak chip, sound toggle; the answers; and in the bottom block the full-width `Check Answer` / `Comprobar respuesta`, then `Continue` / `Continuar`.
- Explanation not visible while answering (7.3).
- Multiple choice: one column of tiles (unchanged). True / false: still two tiles side by side.
- Listen & choose: one column (two columns need 760px, `qcss:88`).
- Match the pairs: under 560px the two columns with connecting lines are replaced by the chip version — one card per left item (text in bold) with a wrap of pill chips for the right-hand options; tap a chip to choose (`Q/matching-input.tsx:12,73-108`). (When the line version is used, its gutter is 32px below 640px, `:111`.)
- Put in order: unchanged (handle, number, text, up / down buttons). Kids pulley skin at ≤ 540px: mascot hidden, pulley 120px, `Raise` / `Subir` and `Lower` / `Bajar` buttons 40px wide and at least 44px high (`Q/ordering-workshop.module.css:22-23`).
- Place the pieces: under 620px the tray becomes a horizontal swipe strip of 210px cards (snapping) ABOVE the stage, the stage takes the full width, and the keyboard legend follows under the stage (`qcss:39-53`). Touch path: tap a piece, then tap the stage; dragging also works.
- Fill in the blank, short answer, listening, the audio clip player: unchanged.
- "All answered" step and review before the grade: unchanged; their buttons sit in a wrapping, right-aligned row and are NOT stretched — `View grade` / `Ver calificación` is not marked as the bar's primary button (`FS:118-124,134-137`).
- Results: the narrow arrangement of 6.6 — summary card on top (padding 24px instead of 36px, `RS:274`), then `Review` / `Revisión` with collapsed rows and the `Review {count} missed` / `Revisar {count} falladas` button; the three stat tiles stay in one row.
- Exam sheet: cards in one column (two need 900px); the submit strip `{answered} of {total} answered` + `Submit all answers` / `Enviar todas las respuestas` under the cards; the side-panel card after it (`qcss:95-103`).
- Exercise questions panel: the question map card sits between the head and the panel (beside it only from 1000px); the keyboard hint is hidden under 700px; question 20px; panel padding 22px; the progress segments take a full row under the kicker (`qcss:70-86`, `FS:230`).
- Kids quiz at ≤ 600px: smaller creature answer buttons (min height 115px, text 20px, emoji 35px), prompt 22px, Corcheita mascot 52×68px; at ≤ 800px the open question tree is a block above the game (max 260px high, scrolls) with rows at least 48px high (`Q/kids-quiz.module.css:14,20,21,32-37`).

### 7.8 Kids world on a phone

- Chrome: stage padding `8px 6px` at ≤ 700px (`lmcss:363`); top bar padding `5px 8px` (`lmcss:363,374`); tab emoji 17px (`lmcss:377`); action bar and course navigation tighter (7.3; `lmcss:403-408`).
- Classroom scene (the 14 timbal classes) at ≤ 700px (`timbal-theater.module.css:18,24,58-59,77,101`): the header wraps and its subtitle is hidden, title 18px, `Day` / `Night` / `Animations` buttons 10px; the side walls shrink to 27px columns (poster hidden, plant hidden on the right wall, tiny clock without numerals, 27px shelf and cabinet); the blackboard frame is 2px; the audience strip is 105px high; caption 8px; the mascot moves to the bottom-right under the stage at 49px.
- Players inside the classroom, and every Watch workspace in the kids world, use the compact control scale at all widths (about 70 %; 3.12); on touch devices their icon buttons are kept at least 34px (`components/playsense-studio/player/transport/classroom-transport.css:7-9`).

### 7.9 Touch notes

- Icon-only buttons rely on tooltips for their names (full screen, about, close, transport icons, layout icons, metronome, mixer). On touch there is no visible label for them.
- Hover-only affordances that never show on touch: key hints on answer tiles (6.4), the time tooltip on the scrubber (3.3), the PiP resize corner (7.4), name tags on revealed pieces (6.4).
- Gestures that are implemented with pointer events and therefore work with a finger: scrubber drag (`TB:181`), workspace dividers and the PiP video (`SW:443,461,484`), the Do4 star, ordering rows (`Q/ordering-input.tsx:101-104`, 8px drag threshold), piece placement.
- Not checked by running on a device: real heights of the stage between the top bar and the bottom block on small phones, and how the three-pane graded workspace behaves at 375px.

### 7.10 Direct answers for the four surfaces named in the question

- `lesson-drawer` (`LM/lesson-drawer.tsx:47-83`): the same right-hand sheet at every width — `min(400px, 92vw)` wide, so on a 375px phone it is 345px and a 30px strip of the page stays visible behind it. The ONLY phone difference is the third tab `Lessons` / `Lecciones`, present below 768px (`:42`), listing the classes of the current module (2.9). It is opened with the `About & comments` / `Acerca de y comentarios` icon in the top bar. There is no bottom-sheet variant and no swipe gesture.
- `mobile-course-bar` (`components/course/mobile-course-bar.tsx:23-41`): NOT part of a class. It is mounted only on the course page (`app/dashboard/course/[courseId]/course-detail-view.tsx:659`) and shown below 1024px (`lg:hidden`) as a fixed bar on the bottom edge of the screen (top border, 95 % background with blur, padding 12px 16px). Left → right:
  - a 44px progress ring (course completion percentage);
  - a bold one-line title, 14px: `Lesson {n} of {total}` / `Lección {n} de {total}`, or `Completed` / `Completado`, or `Not started` / `Sin empezar` (`course-detail-view.tsx:198-202`, `en.json:1780,1773,1775`); under it the title of the class to open next, one line, 12px muted;
  - the action at the right: a small raised primary button with a filled play icon and the word `Go` / `Ir` (`en.json:1786`; hidden screen-reader suffix `Continue lesson` / `Continuar lección` or `Start the course` / `Empezar el curso`) (`course-detail-view.tsx:298-315`);
  - locked course ("stacked" form): the action moves to a full-width second row and reads `Subscribe to Unlock` / `Suscríbete para desbloquear` (lock icon) or `Add to my plan (+{price}/mo)` / `Agregar a mi plan (+{price}/mes)` (plus icon; while saving `Adding…` / `Agregando…`); with nothing to open: `Review Course` / `Repasar curso` (rotate icon) or a disabled `Coming Soon` / `Muy pronto` (clock icon) (`course-detail-view.tsx:217-263`, `en.json:1674-1676,1744-1745`).
  - Inside a class there is no such bar; the class has its own bottom block (7.3).
- Transport bar on small screens: the shared video transport hides nothing and wraps onto two or three lines (7.4); the exercise transport in the action bar hides its whole extra group — metronome, tempo, recalibrate, microphone sync, mixer, watch-demo (7.5).
- Score layout: Watch score = Stacked only, 820px minimum workspace height, tools under the score, three-line heading (7.4); graded score = reduced toolbar, side-by-side still allowed (7.5); quiz notation images scroll sideways inside their column (6.4).

---

## 8. Could not determine, and gaps found in the code

### 8.1 Could not determine by reading only (nothing was run; no database was queried)

- Media that is not in this checkout: `public/local-course-assets/` is git-ignored (`.gitignore:74`) and here holds only a few quiz audio files. Not inspected: the lesson poster `patricio-lesson-opening.svg` (3.2); the Watch logo intro `templates/watch-logo-intro.mp4` and the replacement videos of the three timbal classes (1.4, 4.2); the pictures used inside the heritage / instrument / son-influence layers (3.6).
- Audio-only graded jam: what its `Video` pane looks like (5.3). Inferred from the code: an empty dark pane with the watermark and the fullscreen button.
- Whether a graded jam's track ever reaches its natural end during a take — the only event that marks a jam complete (5.3). It depends on authored lengths.
- How the graded game fits inside the Jam card, and how the three-pane graded workspace behaves on a 375px phone (7.5).
- Bar practice dialog (4.8): its transport bar is not isolated from the lesson frame (`LV/bar-practice-dialog.tsx:93`, `TB:382`, `LM/lesson-mode-shell.tsx:128`), so while the dialog is open the results buttons of the action bar (`Again`, `Recalibrate`, `Continue` …) are expected to move into the dialog's transport row as small buttons. Inferred from the code path, not observed.
- Exact pixel heights of the top bar and bottom block on phones (there are no constants; they follow from content).
- Tab strip with long exercise names on a phone: the name line may be up to 150px wide while a tab column can be as narrow as 110px (`LM/lesson-mode.css:326-329,428-429`); whether the text overflows into the neighbouring tabs was not checked by running.
- Which real classes carry which data shapes: taken from the caller's list, not re-derived.

### 8.2 Gaps and surprises as coded — decide per item in the redraw, do not copy or fix them silently

Navigation and chrome
1. Language, world (classic / kids) and theme toggles exist only in the global app rail; inside a class on a phone they are unreachable, except the language icon in app full-screen mode (2.3, 2.4, 7.2).
2. Between 768 and 1023px there is no class list at all (7.2).
3. Tabs carry no visible "done" mark (screen-reader text only) and no progress indicator (1.3).
4. The drawer tab `Comments` / `Comentarios` contains no comments, only a button that scrolls to them (2.9).
5. Kids world: the tab-card styling is overridden, so tabs are the same flat strip as classic; in kids night mode inactive tabs are solid dark-blue blocks (3.12).

Completion
6. No "mark as complete" button. A VIDEO without playable media, a video-only EXERCISE, and a QUIZ with zero questions can never become complete (`lib/courses/lesson-completion.ts:9-23`); none of them blocks `Next` (2.7).
7. A graded JAM is completed by its media ending, not by passing the take (5.3).

Lesson video
8. No start card, no completion card and no `Anterior` / `Siguiente: Ejercicio` pair inside a DB lesson video; the only way forward is the small `Next` / `Siguiente` button in the transport bar (3.7).
9. Presentation layers, spoken-count tiles and technique guides exist only for the few videos that have an authored profile (3.6).
10. A multi-section score (e.g. 11 sections) has no section list or chips for the student; only green blocks on the scrubber and automatic switching (3.11).
11. A VIDEO with both `video_url` and `soundslice_embed_url` but no score sections shows the Soundslice embed, not the app player (1.5).
12. No audio-language selector (dubs follow the app language automatically) and no speed menu outside the chronometer popover (3.3, 3.10).

Exercise and jam
13. The shared start card (`title` + hint + `Start` / `Comenzar`) is drawn only for five hard-coded item ids; every other exercise video starts with the plain play overlay (4.2). The Watch logo intro is not prepended at run time (4.2).
14. Graded pass mark 75 % and a complete take; `Continue` / `Continuar` is disabled until passed, with an explicit override button (4.8). No stars, no per-note review.
15. Phones: metronome, tempo, recalibrate, microphone sync, backing-track mixer and "watch the demo" are hidden on the graded stage (7.5).
16. Jam with nothing authored shows only the card header — no empty state. With both audio and video and no score, only the audio control shows. Backing tracks appear only in the graded variant (5.2).
17. The cáscara coaching layer on the play-along video has no hide control (4.6).

Quiz
18. `quiz_settings` has one field, `mode` (`focus` / `sheet`); no time limit, attempts, shuffle or pass mark (6.2). The kids world ignores `sheet` and has its own 70 / 100 pass line; the classic results screen has no pass mark (6.8).
19. The quiz intro video (QUIZ item with `video_url` and no score) uses the browser's native controls — the only student video without the shared transport bar (6.1).
20. Phones: the `Correct answer: …` sentence and the explanation are hidden while answering (7.3).
21. No Previous button while answering a QUIZ (only the question map); exercise questions do have one (6.3, 6.9).
22. Short-answer / listening `correct_answer` has no Spanish variant (6.10).

Language (strings that stay English in Spanish mode — details in the sections named)
23. Transport and chronometer: `Chronometer — tempo & speed`, `Increase tempo`, `Decrease tempo`, `Reset to normal speed`, `Click track`, `Volume`, `Not aligned to the recording here`, `Mute the reference video`, `Unmute the reference video`, `Reference video — 80%` (3.3, 3.4).
24. Score pane: `Track`, `3 times`, `Notation begins at 0:12`, `Next score at 1:05`, `Continue watching your instructor.` (3.11).
25. Graded stage: judgments `perfect` / `good` / `Keep going` / `miss`, `Find your rhythm`, `Ready`, `Stage ready`, the stage loading card, the PlaySense sensor test panel, the input chooser, accessible names `Visible screens`, `Playback position`, `Tempo BPM`, `Metronome volume`, the word `Volume`, and the results points row `Perfect` / `Good` / `Keep going` / `Miss` (4.5, 4.6, 4.7, 4.8).
26. Mixed-language buttons in the microphone guide: `Confirmar Sound`, `Medir Timing` (4.5). The comment badge `Instructor` and the transport word `Stop` are the same in both languages (2.10, 4.7).

Code that exists but is never shown to a student on this route (do not draw)
27. The old dark overlay control bar of the video player (3.2); section chips (3.11); layer kinds `completion` and `archive` (3.6); the "Audio Calibration" wizard, the "now playing" strip, the exercise toolbar with `Modo ejercicio`, the `Ahora es tu turno` heading strip (4.5); the floating score playback palette (3.13); `Mark as completed` (2.7); the phone tab bar and the phone navigation sheet inside a class (7.2).
