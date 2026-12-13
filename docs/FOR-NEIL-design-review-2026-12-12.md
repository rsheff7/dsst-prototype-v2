# For Neil: app-wide items from the Dec 12 designer review

Robert asked for these to go to you rather than be changed on `pilot-units`: they are in shared
navigation and styling (COLLABORATION.md Rule 4). The full review, with screenshots described and
the pilot-only items, is `docs/DESIGN-REVIEW-pilot-units.md`. Every item below is also true of Unit 3.

## What `pilot-units` did change, so you can reconcile (Rule 4)

All on branch `pilot-units`, after merging `main` at 2026.50.5:
- `src/components/plan/PlanApp.tsx`
  - Step 3 reads "Write the Closing Check" with no Cool-down tag when IM gives no cool-down.
  - The pathway's close says so when IM gives no lesson synthesis, instead of showing an empty
    "Lesson synthesis · IM" heading.
  - Only the step-name lookups changed (`stepName`); nothing in `PlanState`.
- `src/components/tools/QuickRead.tsx`: crux tiles wrap (`flex-wrap`) instead of an
  `overflow-x-auto` strip that hid the fourth and fifth tiles.
- `src/components/tools/LessonPathway.tsx`: the "finish early" box keeps IM's line breaks
  (`whitespace-pre-line`).
- `src/lib/u3/toCollab.ts`:
  - A lesson with no IM synthesis gets a close card that says so, with Premo's check, `from_im: false`.
  - Extensions keep line breaks.
  - `$…$` maths that opens on a digit (`$0.75t-21$`) is read as maths.
- `src/components/u3/*` (MathText, UnitView, U3ActivityNotes, u3.module.css):
  - Long inline maths may break after a top-level =, +, < or >.
  - A line ending in ":" opens a new list.
  - Readiness items render figures and sort by the lesson that needs them.
  - Activity titles render maths.
- `src/components/welcome/Welcome.tsx`: the Open button names the grade.
- New `src/components/tools/OptionalLessonNote.tsx`, used at the top of `QuickRead` and `LessonPathway`; and a line in `PlanApp`'s lesson home: "Optional lesson" where IM marks every activity optional (6.5.15, 6.7.19, 7.8.20).
- `scripts/u3-extract.mjs`: a tg activity may carry `taskAdd: [{ after?, lines }]`, Premo lines added to IM's task (7.8.19's card text, 7.7.11's blackline-master note). Re-extracting every built lesson changed no other file.
- Page size (Dec 12): the content modules (`content.ts`, `planContent.ts`, `v13Content.ts`, `collabMatch.ts`) import every lesson's files, so any browser page that imported them shipped all 148 lessons (2.7–3.3 MB). Now:
  - `/`, `/plan`, `/collab`, `/u3` and the three `[code]` routes are server pages. They look up the unit or lesson and pass only that to a client component (`PlanLesson.tsx`, `CollabLesson.tsx`, `U3Lesson.tsx` beside each route).
  - `PlanApp` takes `v13` as a prop instead of calling `getV13`. It imports `unitCodeOf` from the new `src/lib/u3/codes.ts`, which has no content attached.
  - `UnitView` takes `unit` (required) and `hrefBase: string` in place of `href: (code) => string`, so a server page can pass them.
  - Rule for new client code: don't import the four content modules in a `'use client'` file; take the data as props from the page.
- `scripts/u3-check.mjs`: the "closing check reuses the cool-down's numbers" rule ignores `[diagram:]` and `[image:]` lines.

## Blocker

1. ~~**Premo Collab on a phone has no tabs and no way back.**~~ **Fixed on `pilot-units` (Dec 13, Robert asked).**
   `CollabTools` now renders `<ToolNav mobile>` as a fixed bottom bar under 768px (main's `pb-28`
   already left room), and a 44px "← All lessons" link above the compact header. A tool change scrolls
   to the top (B4, for tabs). The back link goes to the lesson's unit in Collab (`/collab?unit=…`),
   on desktop too; it went to the welcome page before. `LessonHeader` and `ToolNav` are unchanged.
   This goes against `rules.md` §3 ("mobile is Quick Read only"); the Phase 1 design makes the coach
   app responsive, so §3 may want updating.
   **Still open:** on a phone, Moves and Adapt say "Select your class's WIDA levels in the header",
   but the compact header has no level picker. Quick Read's phone picker sets the single
   `selectedWidaLevel`, while Moves and Adapt read `selectedWidaLevels`, so phone users can't see the
   level-specific moves.

## Should fix

2. **Text ignores the phone's text-size setting.** Font sizes are px throughout: `prep.module.css`,
   the welcome page, the unit pages, and Collab's 9–11px labels and badges. Suggested: rem.
3. **Targets under 44px:**
   - Prep: step rows 38px, level chips 40, card nav 40×34, routine pills 30, the "Why"/"How"
     summaries 20, the back button 36.
   - Unit pages: "← Change unit" is 98×29 and muted grey.
   - Collab: the fold arrow is 15px tall.
   - Footer credit links are about 15px everywhere.
4. **Scroll position.** Collab keeps the old scroll position on a tab change ("Walk through the
   moves →") and when a scenario opens, so the scenario lands under the 203px fixed header.
   Suggested: scroll to top on both, and on Previous/Next.
5. **Naming:**
   - The unit page never says which tool you're in, and its rows say "Plan →" against the welcome
     page's "Premo Prep" (your observation 5).
   - Prep's "IM's notes" and "IM activity overview" sit side by side with no difference given.
   - "In-class card" doesn't say where it goes.
6. **The welcome page's state:**
   - The about text stays open under the cards after switching tool.
   - Changing grade loses the unit.
   - Grade 6 is pre-selected before any choice.
   - A unit opened by direct link isn't remembered.
   - A bad `?unit=` silently shows Unit 3.
7. **Prep's home screen:**
   - Start is disabled with no reason given.
   - The WIDA gate can be skipped from the step list, which then defaults to WIDA 3–4.
   - The crux switch does nothing when tapped.
   - Share and the sticky In-class card are both primary buttons.
   - The reset button is a bare icon.
8. **Collab, other:**
   - Fold arrows mean opposite things in different places.
   - Every activity fold is a solid accent bar, and on the phone each is labelled "ACTIVITY".
   - Friction types are shown by colour only, with a legend box you can't tap.
   - The crux's WIDA prompt says "in the header", but the selector is a dropdown at the top.
   - The phone uses a dropdown for WIDA levels and desktop uses chips (your observation 9).
   - With two levels selected, a scenario shows "Avoid" three times.
   - The IM's notes drawer's close icon paints nothing.
   - Pre-teach terms show "unit rate —" with nothing after the dash.
9. **Boxed but not tappable** (DESIGN.md): Prep's pathway cards, Collab's Notice/Clarify/Respond
   tiles, the pattern cards, the scenario boxes, and Adapt's level columns.
10. **Brand:**
    - The old green accent is still on the unit pages and Collab's Prep link.
    - The welcome page and the unit pages have different page frames (header bar vs version banner).
    - Several serif headings per screen.
11. **Long unit lists.** Unit 7.6's list is 3,081px tall at 375 with no jump or resume.
    Suggested: a "pick up where you left off" row, or section jumps.

## Images (not a code change yet)

Every figure is hotlinked from `cms-assets.illustrativemathematics.org`. The review sandbox blocked
that host, so nobody has checked whether real dot plots and cards read at 270–343px.
