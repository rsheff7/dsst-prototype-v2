# Notes for Neil: planning app v1.3.0 (DSST Dec 4 edits)

Branch `v1.3.0-dsst-edits`, cut from `main` at release 2026.50.1. Not merged; Robert decides when.

## First: your Dec 9 merge dropped v1.2.0 planning features

`bf91f16` (the merge that shipped 2026.50.1) replaced `src/components/plan/PlanApp.tsx` with an older copy, so production lost R2 (script boxes), R3 (predict first), R5/R6 (level-labeled supports) and R11 (section colors) from v1.2.0. This branch restores the `dec4-review` version first (commit `a7daf63`) and then rebuilds on it. If you merge other work into `main` before this lands, please take this branch's `PlanApp.tsx` whole.

## PlanState v2 (`src/types/plan.ts`)

- `schemaVersion: 2`.
- Step keys: `endGoal`, `clo`, `coolDown`, `activities`, `lessonSynthesis`, `record`.
- `completion: CompletionKey[]` holds step keys plus `act.4A` … `act.4F`. A card key is added once that card is done for every chosen activity; each activity's own progress is `act[id].done`.
- `actCursor`: `"select"` or `"<activityId>:<card>"`, for example `"11.3:4B"`.
- `activitiesSelected` starts as `[cruxId]`.
- `clo.teacherDraft` and `coolDown.exemplar` hold the teacher's text.
- `act[activityId]` holds the teacher's work on cards 4A–4F (`ActPlan`):
  - `exemplar` and `strategies`
  - `misconceptions[{error,bpq}]`
  - `reads{r1,r2,r3}` and `launchScript`
  - `monitor{directionsCfs,grouping,strategies}` and `monitorScript`
  - `synthesis{prompts,stamps}`
  - `rehearsal[{errorRef,response}]`
  - `done[]`
- `reveals[key] = {revealedAt, withInput}` records every Submit-then-reveal. Keys are `clo`, `coolDown`, `<id>:4A`, `<id>:4B`, `<id>:4C:r1..r3`, `<id>:4D`, `<id>:4E` and `<id>:4F:<errorRef>`. `withInput: false` means a coach pressed "Show Premo's version" before writing, which could also serve as card-level telemetry.
- `firstTry[key]` holds what the teacher had written at the moment they pressed Submit, using the same keys as `reveals` (for 4B, the rows as text). The planning record prints it struck through as "First submitted" when the final text differs.
- `coachFlags[key] = {on, note}` holds "Ask my coach about this" on each card and step (keys `clo`, `coolDown`, `<id>:<card>`, …). The record lists them under "Questions for my coach".
- Kept from v1: `shown`, `ticks`, `flags`, `said`, `cells`, `levels`, `started`, `view`.
- `legacy` (optional) holds v1 work with no v2 field. That is the old Step 2 "strong sentence at the crux" plus any scripts other than the crux launch and send-to-work ones. It prints in the record.

Field paths are written to be usable for the server allowlist (§2.3). The free-text fields are the teacher-text ones above. The privacy hint "Use student initials only." sits under the boxes in 4B, 4D (strategies to monitor) and 4F. There is no PII stripping.

## `src/lib/persistence/planStore.ts`

- `load(lessonId, cruxId)` reads `dsst-plan:v2:<id>`. If that's missing, it migrates the v1 key `dsst-plan:<id>` (`migrateV1toV2`) and leaves the v1 key untouched.
- `save(lessonId, plan)` writes to localStorage and returns a boolean.
- `share(lessonId, coachEmail)` is a **stub** that throws "not implemented".
- All three are async so you can swap in Supabase (`plans.state`) behind the same interface.
- PlanApp is the only caller. No planning component touches localStorage.
- PlanApp saves 500 ms after typing stops, on blur, on Submit and "Save my work", and when the page is hidden or closed (`pagehide` and `visibilitychange`).
- Start over saves `freshPlan()` rather than deleting, so the v1 save is never migrated again. A server `delete` would need the same care.

## Your files I touched

- `src/lib/version.ts`: `BUILD = '2026.50.2'`, `RELEASE_LABEL = 'Dec 11, 2026'`. Set by hand; I didn't run `npm run release`.
- `src/components/u3/U3Notice.tsx`: the pilot banner now reads `Version 2026.50.2 · Dec 11, 2026`.
- `src/components/tools/LessonPathway.tsx`: these are additive only.
  - It exports `PathwayTeacherView`.
  - `onNavigate` is now optional, and the bottom nav hides without it.
  - There is a new optional `teacherView` prop. It drops the tool info, shows each activity open with its "Key idea students walk away with", swaps the close section, and hides "Differentiation for this learner".
  - The coach call sites (`/lesson`, PrepApp) are unchanged. I checked `/lesson` with the sample lesson, and it looks and behaves as before.
- `src/lib/sections.ts`: `sectionOfStep` also accepts the new keys. `sectionOfActCard` is new.
- `src/app/globals.css`: one print-only rule at the end, so the printed planning record is on white paper (`html[data-print='record']`). CSS modules can't target `html` or `body`, so it had to go here.

## New files

- `src/types/plan.ts`
- `src/lib/persistence/planStore.ts`
- `src/components/plan/SubmitReveal.tsx`
- `src/lib/u3/v13Types.ts`
- `src/lib/u3/v13Content.ts`: static imports, so a missing lesson file fails the build.
- `src/lib/u3/toPathway.ts`: turns the planning lesson into `LessonData` for the pathway. It never loads the coach suite's own generation of a lesson.
- `scripts/build-v13-content.ts`
- `content/u3/v13/**`

## Step 6 (Planning record), Dec 10

Josh's Dec 4 ask: "teachers' submitted and revised responses, along with the relevant criteria and AI-generated guidance, in the printable intellectual-prep document." Robert asked that the app not use the phrase "intellectual prep" anywhere a teacher sees it; the document is called the planning record.

- The record is built once (`docSections()` in PlanApp) and rendered three ways: the on-screen Preview, the printed page (`printRecord`), and Markdown for Copy, Download and Share (`record()`).
- Each card shows the DSST criteria, the teacher's text ("Mine"), and Premo's version side by side. "Include Premo's versions" (`shown['rec:noPremo']`) drops Premo's column. Robert decided to keep that button; it's on by default.
- **A style for you to settle:** the three sections under the record ("The language objective to post", "What your coach will look for", "Before class tomorrow") are dropdowns whose titles use the app's section-header style (the h3, DM Serif 19px, ink) with a chevron, and each opens onto its white card. That's `.secFold` in `plan.module.css`. `PLAN-UI.md`'s collapsible pattern (`details.more`) uses the 13px green link style, which Robert felt didn't match the other section headers. If you agree, it may be worth adding `.secFold` to `PLAN-UI.md` as a second collapsible pattern for section-level dropdowns; if not, tell me what you'd rather it be.
- Print: the record prints on white, section titles stay with their first card (`break-after: avoid`), and cards never split. Checked as PDFs for 6.3.8 and 6.3.11 with Premo's versions on and off (4/2 and 6/4 pages). Not yet checked in Safari or on a real printer.

## Against the Technical Design

I worked from the sections the build directions cite (§2.3 allowlist, §6.4 planStore), not a full re-read, and found no conflicts there. Things you may want to settle:

- Completion is per card per activity in `act[id].done`, with the `act.4X` summary key added only when all chosen activities are done. If your `completion text[]` column should hold per-activity keys (`act.11.3.4A`), say so and I'll change it.
- `reveals` is a new top-level map, not in the design.
- `usePrepState.ts` (coach side, `/u3`, `/prep`) still uses localStorage directly; this build left it alone.
- The phone layout has no desktop breakpoint. I removed the one desktop media query from `plan.module.css`.

## Persona review fixes (Jordan, Priya), Dec 10

- **planStore**
  - `normalize` now checks every field and every activity (`normalizeAct`). A bad field falls back to empty; the rest of the plan is kept.
  - `load` parses v2 and v1 separately, so a corrupt v2 entry falls back to the v1.2.0 plan.
  - New `canStore()` probe.
- **Save failures are shown**
  - `flush` returns the save result. When the browser refuses, a "Not saved on this device" warning appears: `.saveWarn` / `.notSaved` in `plan.module.css`, in `--color-adapt`, the caution role DESIGN.md gives `--color-flag`.
  - `SubmitReveal`'s `onSave` may now return `Promise<boolean>`.
- **Error page:** `src/app/plan/[code]/error.tsx` is the lesson route's error boundary, so a crash shows Try again / Back to lessons. Inline styles use the tokens.
- **Record gating:** Premo's version of a card prints in the record, and fills the coach checklist, only once that card's reveal is recorded (`opened(...)` in PlanApp).
- **Activities**
  - The crux toggle is locked on (`aria-disabled`).
  - `chosen` always includes the crux.
  - An activity unchecked after the teacher wrote for it still prints, titled "not chosen in Step 4".
- **Smaller fixes**
  - 6.3.17 (no cool-down): the Step 3 answer prints as "3. The closing check".
  - In-class card: the teacher's own 4B rows are marked "(yours)", and their 4D criteria are labeled.
  - Step 5's label now reads "While you say them:".
  - The 4F coach options now say what to practice.

## Collab against DESIGN.md and BRANDING.md (Dec 11, 2026)

Robert asked that Collab (the five coaching tools) follow your guide. Branch `tools-plan-alignment` brings its type and color into line:

- One serif per screen: the lesson title (Display, 25px). Overlays (tool info, MLR) keep a serif title of their own. All card text is DM Sans.
- Every size is on the type scale, by role: Label and Pill 12px/700, Metadata 13.5px muted, Supporting 14px, Body 16px, Item heading 15px/700, Primary 17px/500, tabs and links 13px/600. No muted text above 13.5px; no ink text below 14px except the IM buttons, which copy Prep's `.imBtn` (13px).
- `--color-ink-faint` is gone from Collab (not in DESIGN.md's tokens); it uses `--color-ink-muted`.
- Per-tool hues retired from tool chrome, per BRANDING: tool titles are ink, the "?" buttons, tool accents and active tabs are Cerulean (`--color-brand-primary`). Language content (WIDA levels, MLRs, MLL badges, the multilingual banner) uses `--sec-language-*`.

Two things I left for you, because they need a design call rather than a mapping:

1. **Categorical colors built on the old tool hues.** Moves' scenario types (On track, Productive insight, Routine breaking down…), Pathway's ▲ markers and Quick Read's "math" demand still use `--color-pathway`, `--color-moves` and `--color-adapt`. They carry meaning, so they aren't decoration, but they're the retired hues. They belong in the theming pass BRANDING.md describes.
2. **Surface tiers.** DESIGN.md says a box must be tappable. Collab boxes a lot of read-only content (the "You might see this" and "What this usually means" cards in Moves, Adapt's purpose card, Thinking's pattern cards). Unboxing them is a layout change per tool, not a style swap.

## Release gate for Collab match files (Dec 11, 2026)

Priya recommended that the release refuse Collab match files no person has signed off. `npm run check:release` does that (it runs `npm run check`, then `collab-match-check.mjs --release`). I didn't add it to `scripts/release.mjs`, since that's yours. Today it fails on all 17 files, which are drafts. If you add it, release will stay blocked until Robert's reviewers sign off each lesson (`status: "reviewed"`, `reviewedBy`, `reviewedOn`).

## Prep is Cerulean (branch `fix-29-30`)

Robert asked that Prep follow BRANDING.md's palette, so the placeholder green is gone. No layout changed.

- `--color-accent` now points at `--color-brand-primary` (Cerulean): primary buttons, the opening tile, switches, focus rings and the current step. `--color-surface-accent` is a pale Cerulean tint, `#E6F3FB`; BRANDING.md doesn't name one, so change it if you have a better value.
- `--act-ink` (links, "Why" / "How", routine tags) and the pressed state of primary buttons are Blue Chill, `--color-brand-deep`. The older `/u3` pages share these tokens and changed too.
- **Contrast, for you to settle:** white on Cerulean is 3.6:1, under WCAG AA's 4.5:1 for normal text (3:1 for large). It affects button labels and the opening tile's small text. Blue Chill would be 5.6:1. Robert chose Cerulean, per the guide.
- `--color-pathway` is still the old green. It's one of the categorical hues left for the theming pass (see the Collab section above).
