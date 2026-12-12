# Persona 5 (designer) review of the pilot units' screens

Date: 2026-12-12. Reviewer: Persona 5, Maya Lindqvist (`docs/REVIEW-PERSONAS.md`), run by three AI
agents against the dev server. They looked at the screens and changed nothing. Units:
Grade 6 Units 5–8, Grade 7 Units 6–8, compared with Unit 3.

Covered: the welcome page; `/plan?unit=` and `/collab?unit=` for every pilot unit; `/plan/<code>`
tapped end to end for 16 lessons; `/collab/<code>` with every tab, fold and scenario for 14
lessons. Viewports were 375×812, 375 with 125–130% text, 288 (a stand-in for large text), 768
and 1280.

Caveat: the sandbox blocks IM's image host (`cms-assets.illustrativemathematics.org`), and every
image is hotlinked from there, Unit 3's included. Image sizing was tested with a placeholder.
Whether real dot plots and cards are readable at 270–343px still needs a check on a normal network.

No console errors. ≤ and ≥ render correctly.

## Status (2026-12-12, after Robert's go-ahead)
- **Fixed on `pilot-units`:**
  - A1: `[diagram: …]` figure descriptions in the 7.8.13, 7.8.15, 7.8.17, 7.8.18 and 7.8.19
    cool-downs and in the 6.5, 6.6, 6.7 and 6.8 readiness items, read from the page images.
    A scan of every pilot cool-down and crux found no others.
  - A2: long inline maths breaks after a top-level =, +, < or >; 6.8.10, 7.6.22, 6.5.12, 6.6.14
    and 7.6.19 hold at 375px.
  - A3:
    - 7.8.19's 19.2 task carries IM's printed card text, with the two roles as two lists.
    - 7.7.11 says its cards are on IM's blackline master. This uses a new `taskAdd` field in the
      tg file; the extractor appends the lines, bracketed as Premo's.
  - A4: crux tiles wrap.
  - A5: `$…$` maths that opens on a digit renders (7.6.23, 7.6.8, 7.6.18 titles).
  - A6:
    - Step 3 reads "Write the Closing Check" when IM has no cool-down.
    - Empty IM synthesis blocks say so.
    - Collab gets a close card with Premo's check.
  - A7: Collab keeps the extension's line breaks.
  - A8: readiness items render their figures and sort by the lesson that first needs them.
  - The welcome button names the grade (B13, part).
  - A6's lesson-level note: where IM marks every activity optional (6.5.15, 6.7.19, 7.8.20), Prep's
    lesson home, Quick Read and the Pathway say "Optional lesson" once (Robert's call, Dec 12).
  - A9: the two 7.6 section headings carry IM's own `$px+q=r$` / `$p(x+q)=r$` form again and
    render through MathText, so the equations show as maths. They still wrap to two lines at 375px,
    with no overflow; the wording is IM's, so it was not shortened.
- **Open:**
  - Everything in B is written up for Neil in `docs/FOR-NEIL-design-review-2026-12-12.md`.

## A. New to the pilot units

### Blockers
1. **Cool-downs that refer to a figure the page doesn't show.** The extractor keeps no image
   line for these cool-downs, and the tg transcriptions have no `[diagram: …]` description
   (Unit 6.8's builders added one; Unit 7.8's did not):
   - 7.8.17: "shown in the dot plot", then bare "Dot Plot 1" and "Dot Plot 2" labels.
   - 7.8.19: "Use the box plot…", with no box plot.
   - 7.8.13, 7.8.15 and 7.8.18: "This is a dot plot…", or labels "Sample 1:" / "Students:" with no plot.
2. **Long inline maths widens the page at 375px.** 6.8.10's 4A reveal goes to 426px and 7.6.22 to 592px.
   A content scan finds similar unbroken expressions in 6.5.12, 6.6.12, 6.6.14, 7.6.8, 7.6.10,
   7.6.14, 7.6.19 and 7.6.20. Unit 3 has none.
3. **Crux materials the teacher never sees.**
   - 7.7.11: the 11.3 card-sort images appear nowhere.
   - 7.8.19: the info-gap cards are only an image in the "IM activity overview" sheet. Collab's
     IM's notes show the placeholder "Info gap cards." while Moves and Thinking talk about "data
     card 2". In Prep, "If your teacher gives you the data card:" renders inside the problem-card
     list, so the two roles run together as one 16-item list.

### Should fix
4. **Collab, desktop:** when an activity has five crux moments (6.8.15, 7.6.23, 7.8.17, 7.8.19), the
   tiles sit in a side-scroll strip with no cue. The fifth tile can't be seen at all.
5. **7.6.23** shows raw LaTeX in an activity title, "Equivalent to $0.75t-21$". It appears in
   Quick Read, the Pathway, the Moves heading and the phone fold.
6. **Lessons with no cool-down** (6.7.19, 7.6.23, 7.7.17, 7.8.20):
   - Prep's step list still says "3 Do the Cool-Down · 4 min", with a Cool-down tag. The card
     itself explains that there is none.
   - Prep's "Lesson synthesis · IM" block is empty in 6.7.19 and 7.6.23.
   - In Collab, 6.7.19 and 7.6.23 have no closing card, so the page just stops.
   - In 6.7.19 and 7.8.20 every activity is tagged OPTIONAL, with no lesson-level banner.
7. **6.7.19's early-finisher list runs together:** "x > 6 y > 5 x < -4 y < -6".
8. **"Before the unit" (readiness) items:**
   - Several refer to figures that aren't shown: 6.5 Items 1–2, 6.6 Items 2, 5 and 6, and 6.8's
     bar graph and line plot.
   - 7.7 Item 7 and 7.8 Item 1 print raw "[image: …]".
   - Items are listed by item number, not by the lesson that first needs them, and their labels
     carry no topic.
9. **7.6's section heading** shows "px+q=r and p(x+q)=r" as plain serif text over 2–3 lines.

## B. App-wide (also true of Unit 3)

### Blocker
10. **Collab on a phone has no tabs and no way back.** `CollabTools` renders `ToolNav` and the back
    link only inside `hidden md:block`. Under 768px a teacher sees Quick Read alone: no Pathway,
    Adapt, Thinking or Moves, and no exit. `ToolNav` already has a mobile mode.

### Should fix
11. **Text ignores the phone's text-size setting.** Font sizes are in px throughout
    (`prep.module.css`, the welcome page, the unit pages, Collab's 9–11px labels).
12. **Targets under 44px:**
    - Prep: step rows 38px, level chips 40, card nav 40×34, routine pills 30, the "Why"/"How"
      summaries 20.
    - Unit pages: "← Change unit" 98×29.
    - Collab: fold arrow 15px tall.
    - Footer links on every page: about 15px.
13. **Naming:**
    - The welcome button reads "Open Premo Prep · Unit 8" for both 6.8 and 7.8; it leaves out the grade.
    - The unit page never names the tool, and its rows say "Plan →" (Neil's observation 5).
    - Prep's "IM's notes" and "IM activity overview" sit side by side with no difference given.
    - The "In-class card" button doesn't say where it goes.
14. **The welcome page's state:**
    - The about text stays under the cards after the teacher switches tool.
    - Changing grade loses the unit.
    - Grade 6 is pre-selected.
    - Opening a unit by direct link isn't remembered.
    - A bad `?unit=` silently shows Unit 3.
15. **Prep's home screen:**
    - Start is disabled with no reason given.
    - The WIDA gate can be skipped from the step list, which then defaults to WIDA 3–4.
    - The crux switch does nothing when tapped.
    - Share and the In-class card are both primary buttons.
16. **Collab:**
    - Tab changes and opening a scenario keep the old scroll position, so a scenario opens under
      the 203px fixed header.
    - Fold arrows mean opposite things in different places.
    - Every activity fold is a solid accent bar, and on the phone each is labelled "ACTIVITY".
    - Friction is shown by colour only, with a legend box you can't tap.
    - The crux's WIDA prompt points to "the header", but the selector is a dropdown at the top.
    - The phone uses a dropdown for WIDA levels; desktop uses chips.
    - With two levels selected, a scenario shows "Avoid" three times.
    - The IM's notes drawer has an invisible close button.
    - Pre-teach terms show "unit rate —" with nothing after the dash.
17. **Boxed but not tappable:** Prep's pathway cards, Collab's Notice/Clarify/Respond tiles, the
    pattern cards and the scenario boxes (DESIGN.md: "if it's boxed it must be tappable").
18. **Brand:**
    - The old green accent is still used on the unit pages and Collab's Prep link.
    - The welcome page and the unit pages use different page frames.
    - Several serif headings appear per screen.
19. **Unit 7.6's lesson list is 3,081px tall** with no jump or resume.

## The reviewers' top changes for a teacher's first thirty seconds
- Never show a task that refers to something missing (A1–A3).
- Give Collab's phone view its tabs and a back link (B10).
- Name grade, unit and tool the same way everywhere (B13).
- Land at the top of whatever opens (B16).
- Make the first action on each screen the focal one: WIDA, then Start (B15).

## Who fixes what
- **Content (our lesson files):**
  - A1: add `[diagram: …]` lines from the page images to the tg cool-downs, then re-extract.
  - A3: put the card text and roles in the tg.
  - A5, A7 and A8: content fixes.
  - A2 (part): IM's maths stays as written, so A2 needs the renderer.
- **App code in `src/components/u3`** (not on Rule 4's list, but it is the app): A2 (let inline
  maths wrap), A4 (wrap crux tiles), A6 (no-cool-down step title, empty blocks, closing card).
- **Shared navigation and styling** (Rule 4, with Neil): B10–B19.
