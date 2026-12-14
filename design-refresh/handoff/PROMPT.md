# Prompt for the implementing agent

Paste everything below the line into the coding agent, with this repository checked out on the
branch `claude/sleepy-davinci-pi0bih` (the design material is on that branch only).

---

You are implementing an approved visual redesign of the course experience in this repository, a
Next.js 16 / React 19 / Tailwind app that teaches Latin percussion and music reading. The design
is finished and approved by the owner. Your job is to build it in the app exactly as drawn,
without changing how anything works.

## Read these first, in this order

1. `AGENTS.md` at the repository root. It is binding. It also tells you to read the Next.js
   guides in `node_modules/next/dist/docs/` before writing code, because this Next.js version
   differs from older ones.
2. `design-refresh/handoff/HANDOFF.md`. This is your specification: ground rules, the design
   system, the frame every class shares, a board-by-board map to the app's components, the list
   of approved departures from `AGENTS.md`, the order of work and how to verify.
3. `design-refresh/handoff/reference/Sistema-clasico.jpg`, `Sistema-infantil.jpg`,
   `Menu-clases.jpg` and `Cobertura.jpg`, then the other pictures in that folder as you reach
   each surface. There is one picture per screen and per state (115 in all).
4. `design-refresh/handoff/inventory/*.md`: what the app does today, control by control. Use it
   as the checklist of what must still be there when you finish.

The design also exists as live pages you can open, resize and inspect, which give exact sizes,
colours and spacing:

```bash
npm install
```

```bash
node design-refresh/build.mjs
```

```bash
node design-refresh/preview/serve.mjs
```

Open `http://127.0.0.1:4780/` for an index of all 68 boards with their states and a day/night
switch. `design-refresh/handoff/tokens.css` lists every colour, radius, shadow and font of the
four themes. The files under `design-refresh/src/` are the sources of those pages: read them for
values and structure, but do not import them into the app and do not copy `.dc.html` markup. Port
the layout and the values into the app's own React components.

## What you are building

A refresh of the look and the organization of the course pages, for the classic world and the
kids world, in day and night, on desktop and phone, in Spanish and English: the frame around a
class (rail, class menu, header, activity tabs, activity bar, course navigation) and every
surface inside it (lessons, routines, quizzes, video and score players, graded exercises, jam
sessions, results, empty and locked states, the kids scenes and the kids classroom). It must
hold for all five courses that have classes today, as they are.

## Rules

- **Change the form, keep every tool.** Every control, workflow and behaviour the app has today
  must still exist and still work. You move, regroup and restyle. You do not remove features and
  you do not invent them. If a board does not show something the app has, keep it, place it with
  its group, and say so in your report.
- **Nothing that is not visual.** No changes to scoring, grading, synchronization, tempo, audio,
  media, course content, database schema or data, routes or access rules. No migrations.
- **Shared components, every variant.** Change the shared component, then check it in classic
  and kids, student view and authoring preview, desktop and phone, day and night, both languages.
- **Only the course experience.** The dashboard, catalogue, admin and Studio editor keep their
  current look. Scope the new tokens to the course frame; do not change the global theme
  variables.
- **Follow `AGENTS.md` as written** except for the departures listed in section 8 of
  `HANDOFF.md`, which are part of the approved design.
- **Do not fix data problems** (empty classes, typos, placeholder titles). Section 9 lists the
  known ones. Report new ones.
- **Do not guess.** Where the design and the app disagree and `HANDOFF.md` does not settle it,
  stop and ask, naming the board, the app screen and the difference. Section 8 marks four
  questions as "ASK before building": put them to the owner before you reach those steps, and
  keep today's behaviour until they answer.
- **Keep the work local.** Commit on a new branch created from `claude/sleepy-davinci-pi0bih`,
  one commit or more per step. Do not push, deploy or open a pull request unless the owner asks.
  Never commit `.env*` files or secrets. If the app needs environment values you do not have to
  run locally, ask the owner for them.
- **Tests are not yours to weaken.** `npm run lint`, `npm test` and `npm run build` must pass at
  the end of every step. Do not delete, skip or loosen a test to get there.

## How to work

Follow the twelve steps of section 10 of `HANDOFF.md`, in order: tokens and base, the classic
frame, the kids frame, the Solfeo surfaces, the players, the graded exercise and jam, the quiz
kinds, the states, the kids classroom, the phone, the authoring previews. Finish and verify one
step before starting the next, so the app works after every step.

Verify each step as section 11 describes: run the app (`npm run dev`), open the screen next to
its board or reference picture at 1440 x 900, 1280 x 800 and 1100 x 700 (phone surfaces at
390 x 844), in both themes, both worlds and both languages, in the student view and the
authoring preview, and confirm that every control listed in the inventory for that surface is
still present and working.

## Before you write code

Reply with:

1. A short plan: for each of the twelve steps, the components you will change.
2. The four "ASK" questions from section 8, and any other question the documents raised.
3. Anything in the repository that contradicts `HANDOFF.md`.

Then start with step 1.

## After each step

Report: what you changed, by component; every place you could not match a board, and why; every
control you had to place yourself because no board showed it; the checks you ran and their
results, including any you could not run.
