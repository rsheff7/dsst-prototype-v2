# Build notes: v1.3.0 (DSST Dec 4 edits)

Branch `v1.3.0-dsst-edits`, started 2026-12-10. Directions: `BUILD-v1.3.0-DSST-edits.md` (Robert). Tracker: "Premo - App Edits Trackings - DSST<>Scale-Up" (26 rows).

## Base and version (decided by Robert, 2026-12-10)

- **Neil's Dec 9 merge dropped v1.2.0 from the planning app.** `bf91f16` ("Merge branch 'ws-plan-view'") resolved a conflict in `PlanApp.tsx` by taking the Dec 5 Step 2 rewrite. On `main` and in production (`2026.50.1`, deployed Dec 9) the planning app no longer has R2 (script boxes), R3 (predictions), R5 (supports by level), R6 (level labels on the board) or R11 (section colors in the app). Robert chose to start from v1.2.0 (`dec4-review`) and keep Neil's other Dec 9 changes. Commit `a7daf63` restores the v1.2.0 `PlanApp.tsx`; everything else on the branch is `main`.
- Kept from Neil (Dec 9): `scripts/release.mjs`, the telemetry lazy-import fix, `PLAN-UI.md`, CSS additions (`.ref`, `.pillReq`, `.desc`, switch tokens, `.frame`), `force-dynamic` on `/plan`, version scheme.
- **Version label:** Neil's `year.week.build` scheme, per Robert. This build is `2026.50.2 · Dec 11, 2026`; the report maps it to "v1.3.0" for DSST.
- **Neil branch check:** `git fetch --all` on 2026-12-10. No branch or uncommitted work touches `src/types/plan.ts`, `src/lib/persistence/`, `/login`, `/t` or `/c` (none of them exist). His only planning-app work is on `main` (above). `ws-plan-view` is fully merged.

## Where each step lives

Everything for `/plan/<code>` is one client component: `src/components/plan/PlanApp.tsx` (2,210 lines at v1.2.0).

| Step (v1.2.0) | Render function in PlanApp | New key |
|---|---|---|
| Landing page (lesson home) | `home` | — |
| Unit page `/plan` | `src/app/plan/page.tsx` → `src/components/u3/UnitView.tsx` | — |
| 1 Understand the end goal | `stepGoal` | `endGoal` |
| 2 The language objective | `stepClo` | `clo` |
| 3 Do the cool-down | `stepCool` | `coolDown` |
| 4 Choose what to rehearse | `stepChoose` | `activities` (selector) |
| 5 Rehearse (cards) | `stepRehearse` → `deckRehearse` / `deckView` | `act.4A` … `act.4F` |
| 6 Lesson synthesis | `stepSynth` | `lessonSynthesis` |
| 7 Carry it / planning record | `stepCarry`, `record()`, `printRecord()` | `record` |
| In-class card | `inClass` | — |

Route: `src/app/plan/[code]/page.tsx` (client only; renders after mount). Version banner: `PilotBanner` in `src/components/u3/U3Notice.tsx`, values in `src/lib/version.ts`.

## Where lesson content lives

Static JSON, imported at build time; nothing generated at runtime.

- `content/u3/im/6.3.<n>.json` — IM layer, verbatim (checked against `content/u3/source/` by `npm run check:u3`). Per lesson: `goals` (IM's teacher-facing Learning Goals), `targets`, `narrative`, `lessonSynthesis`, `coolDown {id,title,minutes,task,response}`, `activities[]` with `narrative` (the overview after the title), `launch`, `task`, `response`, `misconceptions`, `synthesis`, `ell`, `access`.
- `content/u3/premo/6.3.<n>.json` — Premo layer: `crux`, `goal`, `watchFor` (per activity; this is the "misconception text" under each activity in Step 1), `moments`, `cruxLanguage`, `cuts`…
- `content/u3/plan/6.3.<n>.json` — planning view: `clo` (board, demand, function(s), mode, precise, mortar, informal, exemplar, lookFor…), `activities[]` (strategies, barriers, misconceptions, backPocket, grouping, monitor), `crux` (threeReads with listenFor, release with byBand supports, synthesis), `rehearsal[]` cards, `lessonSynthesis`, `beforeClass`, `cuts`.
- `content/u3/images/6.3.<n>.json` — R10 image URLs by alt text.
- Loaders: `src/lib/u3/content.ts` (`getLesson`), `src/lib/u3/planContent.ts` (`getPlan`). Types: `src/lib/u3/types.ts`, `src/lib/u3/planTypes.ts`.
- New for v1.3.0: `content/u3/v13/6.3.<n>.json` (see Content pipeline).

Fields DSST's new cards need that do **not** exist yet: Premo CLO, WIDA 3–4 frames (only `byBand.developing.supports` exists, written as patterns), activity stamps, cool-down type, cool-down "strong sentence", crux exemplar for the crux task (the plan's `clo.exemplar` is one sentence), 4D plan, 4E prompts and stamps, misconception–question pairs (counts don't match in 9 of 17 lessons), 4F responses keyed to errors.

## How teacher input is saved (v1.2.0)

- One `localStorage` key per lesson: `dsst-plan:<code>`, JSON `PlanState` with `v: 3` (v1.1.0 saved `v: 2`; `upgrade()` carries v2 over). Written on every state change by `usePlanState` inside PlanApp. No explicit save button except the R3 "Save my predictions" gate, which only marks predictions done; the text was already saved on each keystroke (tracker #20's "save only in some places").
- Fields: `view, step (index), completed (indexes), ai, cardId, started, levels, extra, clo, cool, synth, shown, said, ticks, flags, cells, scripts{cardId}, predict{strategy,misconception,done}`.
- The planning record (Step 7, `record()` and `printRecord()`) reads `st` directly: `clo`, `predict`, `scripts`, `cells` (cool-down table), `cool`, `flags`, `levels`.
- Other storage in the repo: `src/components/prep/usePrepState.ts` (the phone prep at `/u3` and `/prep`, part of the coach side). Not touched by this build.

## Runtime AI

The planning app makes no model calls. The only runtime call is `src/app/api/analyze/route.ts` (coach suite upload, via `src/lib/llm-client.ts`); untouched. Lesson content was authored ahead by Claude agents following the repo's content rules (no API key is configured locally), and checked by `scripts/u3-check.mjs`.

## Content pipeline

See the section at the end of this file (filled in as lessons are built), including which #12 path each lesson took.
