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

## How teacher input was saved (v1.2.0)

- One `localStorage` key per lesson: `dsst-plan:<code>`, JSON `PlanState` with `v: 3` (v1.1.0 saved `v: 2`; `upgrade()` carries v2 over). Written on every state change by `usePlanState` inside PlanApp. No explicit save button except the R3 "Save my predictions" gate, which only marks predictions done; the text was already saved on each keystroke (tracker #20's "save only in some places").
- Fields: `view, step (index), completed (indexes), ai, cardId, started, levels, extra, clo, cool, synth, shown, said, ticks, flags, cells, scripts{cardId}, predict{strategy,misconception,done}`.
- The planning record (Step 7, `record()` and `printRecord()`) reads `st` directly: `clo`, `predict`, `scripts`, `cells` (cool-down table), `cool`, `flags`, `levels`.
- Other storage in the repo: `src/components/prep/usePrepState.ts` (the phone prep at `/u3`, and at `/prep` until that route was removed on Dec 10, part of the coach side). Not touched by this build.

## Runtime AI

The planning app makes no model calls. The only runtime call is `src/app/api/analyze/route.ts` (coach suite upload, via `src/lib/llm-client.ts`); untouched.

*Update, Dec 10 (branch `tools-plan-alignment`):* that route and the model client are removed. The app now makes no model calls at all; every view runs on content ingested from IM's teacher edition (R3, `docs/TOOLS-PLAN-ALIGNMENT.md`). Lesson content was authored ahead by Claude agents following the repo's content rules (no API key is configured locally), and checked by `scripts/u3-check.mjs`.

## How teacher input is saved (v1.3.0)

- `src/lib/persistence/planStore.ts` is the only reader and writer: `load`, `save`, and a `share` stub that throws "not implemented". Key `dsst-plan:v2:<code>`; `PlanState` in `src/types/plan.ts`, `schemaVersion: 2`.
- PlanApp saves 500 ms after typing stops, on blur, on Submit and "Save my work", and when the page is hidden or closed.
- A v1.2.0 save (`dsst-plan:<code>`) is migrated on load by `migrateV1toV2` and left as it was. Tested: a seeded v1 save for 6.3.11 resumed at Step 4 with its levels, extra activity, predictions (crux 4A strategies, 4B first error), scripts (4C and 4D) and cool-down text; its old Step 2 sentence prints in the record as "Saved in v1.2.0…".
- Start over saves a fresh plan rather than deleting it, so the v1 save never loads again.

## Content pipeline

`node --experimental-strip-types scripts/build-v13-content.ts [codes]` builds `content/u3/v13/<code>.json` from the IM, Premo and plan layers plus `content/u3/v13/authored/<code>.json`. The authored files were written by Claude agents (Dec 10), one per lesson, each with a `notes` array of the arithmetic checked. 6.3.5, 6.3.8 and 6.3.14 were spot-checked by hand; all numbers check out. Status of every file: `draft`.

### #12 result per lesson (Dec 10 build)

All 17 lessons are complete. IM's own response never uses the day's sentence frame, so almost every exemplar is the generated version (IM's answer stays verbatim above it):

| Lesson | Cool-down | Activities |
|---|---|---|
| 6.3.1 | generated | 1.1, 1.2 (crux), 1.3 generated |
| 6.3.2 | generated | 2.1, 2.2, 2.3 (crux) generated |
| 6.3.3 | generated | 3.1, 3.2 (crux) generated |
| 6.3.4 | generated | 4.1, 4.2 (crux), 4.4 generated; **4.3 IM as is** |
| 6.3.5 | generated | 5.1, 5.2, 5.3 (crux) generated |
| 6.3.6 | generated | 6.1, 6.2 (crux), 6.3 generated |
| 6.3.7 | generated | 7.1, 7.2, 7.3 (crux), 7.4 generated |
| 6.3.8 | generated | 8.1, 8.2 (crux), 8.3 generated |
| 6.3.9 | generated | 9.1, 9.2 (crux), 9.3 generated |
| 6.3.10 | generated | 10.1, 10.2 (crux), 10.3 generated |
| 6.3.11 | generated | 11.1, 11.2, 11.3 (crux) generated |
| 6.3.12 | generated | 12.1, 12.2, 12.3 (crux), 12.4 generated |
| 6.3.13 | generated | 13.1, 13.2 (crux), 13.3, 13.4 generated |
| 6.3.14 | generated | 14.1, 14.2 (crux), 14.3 generated |
| 6.3.15 | generated | 15.1, 15.2, 15.3 (crux) generated |
| 6.3.16 | generated | 16.1, 16.2 (crux), 16.3 generated |
| 6.3.17 | no cool-down in IM | 17.1, 17.2 (crux), 17.3 generated |

No lesson hit the fallback path. The gate is strict on the frame (75% of its fixed words, in order), so warm-ups that aren't rate tasks (1.1, 4.1, 7.1, 7.2, 9.1, 10.1, 12.1, 16.1) were forced into the frame and read stiffly; the fallback may suit them better. 6.3.8's second frame ("So I multiply (or divide)…") can never pass the check as written.

### Content to review before DSST sees it

- Pairs overridden by hand because the plan's misconceptions and back pocket questions are in different orders (automatic pairing would mismatch them): 3.2, 4.2, 8.2, 10.2, 12.3, 12.4, 17.3. The plan files' own order may need fixing.
- Errors added that the plan doesn't list: 1.2, 2.3 (from the plan's language barriers), 4.4, 7.3, 10.1, 11.2 (second pair).
- Open-ended tasks where the strong sentence is one sample answer: 2.2, 17.1, 17.2.
- IM facts not checkable from our files (image-only): 6.3.2 cool-down (who has which unit), 9.2 card E, 17.2 north wall (76 sq ft).
- 2.1's sentence uses the 2.5 cm edge that IM gives only after sharing; 10.1 says "1% of a dollar" before percentages are taught.

## Planning record (Step 6), Dec 10

- Follows Josh's Dec 4 ask (Jignasha's notes): teachers' submitted and revised responses, the criteria, and Premo's guidance, in a printable document. The app calls it the planning record; "intellectual prep" appears nowhere a teacher sees it (Robert, Dec 10).
- Sections: 1 end goal (key ideas by activity, cool-down), 2 CLO (language demands, frames), 3 cool-down, 4 each planned activity's cards 4A–4F, 5 lesson synthesis, then "Questions for my coach". Each card: criteria, Mine, Premo's. Every card prints even when empty ("Not written yet").
- New saved fields: `firstTry` (text at Submit, printed struck through when revised) and `coachFlags` (questions for the coach).
- Step 6 screen: one line of intro, Share / Copy / Print / Download, "Include Premo's versions" (kept, on by default), Preview of the full document, then three dropdowns (posted objective, coach look-fors, before class) in the section-header style, each opening onto its card. All closed by default.
- Print check (PDF, Chrome's engine): fixed beige page background, a section title stranded at a page foot, and 4F showing no Premo response when the teacher's own 4B errors came first. Pages: 6.3.8 4 (2 without Premo), 6.3.11 6 (4 without Premo). Safari and paper not checked.

## Not built or changed in v1.3.0

- Old Rehearse cards removed from the flow (their content is still in `content/u3/plan/*.json`, unused): "Do the math" cards (→ 4A, 4B), Three Reads rounds (→ 4C), send-to-work (→ 4D, with its script), activity synthesis (→ 4E), student-moment cards (→ 4F Option 2, via the new pairs and responses), by-level language cards (their supports now show in 4D and the in-class card), "Choose who shares first" decision cards (not carried over), and the R3 "Predict first" gate (→ 4A and 4B). "Mark as hard" flags are gone with the deck.
- `usePrepState.ts` (coach side) still uses localStorage directly; out of scope.

