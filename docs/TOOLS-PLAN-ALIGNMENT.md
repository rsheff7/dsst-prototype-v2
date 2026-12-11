# One lesson, two views: aligning Premo Prep and Premo Collaboration

**Draft for Robert and Neil · Dec 10, 2026**
Written as Dr. Elena Vásquez-Tran, Persona 1 in `docs/REVIEW-PERSONAS.md`. She is a former network math coach, led an IM adoption, and specializes in mathematics for multilingual learners. Each proposal is also checked against Jordan Ellis (Persona 2), because Elena is not the judge of what works at 9 pm. Priya's release checks are in §9.

**The anchor is v1.3.0** (Robert, Dec 10). Premo Prep as built in v1.3.0 (its flow, its cards and the content it shows) is fixed. This plan updates the coaching collaboration tools, Premo Collab, to fit it. Wherever the two differ, Collab changes.

Names follow Robert's (Dec 10): **Premo Prep** is the teacher's planning flow at `/plan`; **Premo Collaboration**, or **Collab** for short, is the five coaching collaboration tools (Quick Read, Pathway, Adapt, Thinking, Moves). Collab replaces the earlier working name "Premo Study". Neil has not agreed to these names yet (decision N4).

---

## 1. The short version

*Written before the Dec 10 decisions. Collab now reads the authored content through `toCollab`, and the PDF pipeline is removed (R3). The findings below are kept as the case for those changes.*

I coached math teachers for years. The meeting that changes practice is the one where the coach and the teacher are looking at the same lesson, the same misconceptions and the same moves, in the same words. Right now Premo can't promise that.

- **One lesson is written down four times.** For lesson 6.3.5, the IM layer, the Premo layer, the plan file and the v1.3.0 authored file each carry part of the lesson. Parts of it appear in more than one file, and they already disagree in places a teacher would say aloud (§2.2).
- **Premo Collab reads none of them.** It reads `LessonData`, a separate version generated from an uploaded PDF. Unit 3 has no such version stored, and if one were generated, it would be a fifth version, written by a model that, as Robert found in October, states things IM's teacher materials don't.
- **Robert already named the fix.** In `src/lib/u3/toPathway.ts`: "One lesson, one source: this never loads the coach suite's separate generation of a lesson, so the two can't disagree on screen." Pathway is done. Adapt, Thinking, Moves and Quick Read map onto content that already exists (§3).
- **The teacher's own work never reaches Premo Collab.** In a coaching meeting, the coach has to switch between the teacher's plan and the tools. The tools should show the teacher's work beside Premo's guidance, which is what I'd do on paper.
- **Lessons are made two ways.** Unit 3 is authored ahead and reviewed; Collab's tools expect a model to generate each lesson from a PDF. Neil's Phase 1 design assumes "all lessons are pre-ingested by Robert's pipeline", but doesn't say which pipeline. §7 recommends one: the authored one, with IM's own text as the floor when a lesson isn't ready.
- **Proposal:** Premo Collab reads exactly what v1.3.0 shows, through adapters like `toPathway`, and shows the teacher's saved plan beside it. Prep and Collab become two views of one lesson, for two jobs. Each piece keeps its source label, IM, Premo or DSST (R8.8). Prep does not change.

---

## 2. What's wrong today

### 2.1 Where each part of the lesson lives

| What | Premo Prep reads | Premo Collab reads | Same lesson, same words? |
|---|---|---|---|
| Lesson goal, story | `premo.goal`, `plan.story` | `destination`, `arc_statement` (generated) | Prep: yes. Collab: generated separately |
| Activities, crux, timing | IM layer + `premo.crux` | **Pathway: the same, via `toPathway`** | Yes. This is the model to copy |
| Language objective (CLO) | `v13.clo` if present, else `plan.clo.board` | Not shown | **No: two authored CLOs (§2.2)** |
| Misconceptions + questions | `v13.activities[].pairs` (4B) | `anticipated_thinking.patterns` (generated) | Prep shows 3 for the crux; the Premo layer has 6 |
| What to say when… | `v13.responses`, rehearsal cards | `decision_guide.scenarios` (generated) | Premo layer `moments` already hold this |
| Supports by WIDA level | `plan.crux.release.byBand` | `adaptation_guardrails.by_proficiency` | Two authored copies (plan and `premo.cruxLanguage`) |
| Keep / safe to cut | `premo.neverCut`, `premo.cuts` | `do_not_remove`, `safe_to_change` | Same idea, separate text |
| Rigor check | `premo.rigorCheck` | `rigor_check` (generated) | Same idea, separate text |
| Teacher's own work | `PlanState` (localStorage; Supabase with Phase 1) | Not shown | Coach can't see it while using the tools |

### 2.2 What disagrees on 6.3.5 right now

1. **Two language objectives.** `plan/6.3.5.json` reads: "We will justify, out loud and in writing, which deal or speed is better, using 'unit price' and 'per.'" The v1.3.0 file reads: "Students will justify … comparing the amount for 1 with 'unit price,' 'per' and 'whereas.'" One has "whereas", the other doesn't, and they're written to different readers ("We will…" is the posted board version). A teacher who prints the planning record and posts the board version will post one objective and be coached on another. Dana in the mockup asked whether "whereas" is too much for her Levels 1–2, which is exactly what this ambiguity produces.
2. **Three misconceptions in Prep, six in the Premo layer.** Prep's 4B for 5.3 reveals three error rows. The Premo layer's patterns for 5.3 also include "$0.80 each is cheapest" (a partial idea), "$1.40 is more than $0.80, so the big can is worse" (a moment), and a correct table-to-1 strategy. A coach preparing from the full list would ask about errors the teacher was never shown.
3. **The same objective twice.** `premo.goal` and `v13.clo.content` differ by one word ("two ratios" vs "ratios"). Harmless now, but it's how drift starts.
4. **By-level supports in two files.** `plan.crux.release.byBand` and `premo.cruxLanguage.byBand` both carry frames for the same students. Today they agree; nothing stops them from drifting.

None of this is a content error in the usual sense. Each file was right when it was written. It's a structural problem: the same idea has more than one home.

**With v1.3.0 as the anchor, each of these is settled by what v1.3.0 shows.** For the CLO, the misconceptions and the frames, it reads the v1.3.0 authored file first and falls back to the plan file (`PlanApp.tsx`: `v13?.clo … ?? plan.clo.board`, `premoPairs`, `framesBox`); the by-level supports come from `plan.crux.release.byBand`, and the goal, crux, rigor check and keep/cut lists from the Premo layer. So the one CLO is `v13.clo` (with "whereas"), the crux's misconceptions are the three in 4B, and the by-level supports are the plan file's, not the copy in `premo.cruxLanguage`. Collab adopts the same rule. The extra Premo-layer entries don't disappear: Collab shows them, tagged "More to watch for" (R5, decided Dec 10).

---

## 3. The model: one record, two views

### 3.1 One record per lesson: what v1.3.0 shows

- **Now:** the record is defined as v1.3.0's own reading of the files: the IM layer verbatim, then each Premo piece from the file `PlanApp` already takes it from (§2.2): the v1.3.0 authored file, falling back to the plan file, with the goal, crux, rigor check and keep/cut lists from the Premo layer. Collab's adapters call the same lookups, not their own copies, so the two views can't drift.
- **Later (R2):** `premo/`, `plan/` and `v13/authored/` can merge into one file per lesson so each idea has one home. The merge is accepted only if v1.3.0 shows exactly the same thing before and after it.
- **Source labels** on every piece: IM, Premo or DSST (R8.8), so the monthly Quality of Supports Review can tell them apart.
- The content checker (`scripts/u3-check.mjs`) warns when a superseded file disagrees with the one v1.3.0 shows.

### 3.2 The teacher's layer

`PlanState`, which is already saved through `planStore` and goes to Supabase with Phase 1. With the teacher's permission (sharing, D3), both views can show it beside Premo's.

### 3.3 What each view does with the record

| | Premo Prep | Premo Collab |
|---|---|---|
| Job | The teacher builds their plan tonight | Coach and teacher study the lesson together (LICM), or the teacher studies alone |
| Where | Phone, one card at a time | Desktop, the whole lesson at once |
| Order | IPP order: end goal → CLO → cool-down → activities → synthesis | Five lenses on the same lesson |
| Premo's content | Hidden until the teacher has written their own (Submit, then reveal) | Visible |
| Teacher's work | Theirs to edit | Shown beside Premo's when shared, read-only for the coach (D4) |

### 3.4 Each Collab tool from the record (adapters, like `toPathway`)

| Collab tool | Built from | Prep card that covers the same ground |
|---|---|---|
| Quick Read | goal, CLO, story, vocabulary, `inClass`, `beforeClass`, rigor check | Steps 1–2 |
| Pathway | IM activities, crux, timing, stamps *(done)* | Step 1, Step 4 activity choice |
| Adapt | by-level supports, `neverCut`, `cuts`, rigor check | 4D, the level picker |
| Thinking | misconceptions, partial ideas, strategies, back pocket questions | 4A strategies, 4B |
| Moves | moments: what you see, what it means, what to say by level, what to avoid | 4E, 4F rehearsal |

Each adapter only reshapes the content; it writes nothing new. If a tool needs a field the record doesn't have, that's a content gap for Robert, not something the adapter makes up.

---

## 4. The journeys, with the friction taken out

### 4.1 The teacher (checked against Jordan)

1. **Tonight, on the phone (Prep).** v1.3.0 as it is. Because Collab's Thinking shows the same misconceptions as Prep's 4B, nothing the coach raises from the tools is new to the teacher.
   *Jordan:* "Do I understand it?" Only if Collab uses Prep's words. A misconception in Prep must not become a "pattern" in Collab, nor a back pocket question a "move" (§6).
2. **Before sharing.** The share prompt (built on `phase1-accounts`) shows what the coach will see.
3. **At a desk, optional.** "Open in Collab" opens the same lesson in Premo Collab, with their own answers beside Premo's. Nothing has to be re-entered.
   *Jordan:* "Would I open it again tomorrow?" Yes, if Collab saves him work instead of adding a second place to look.

### 4.2 The coach

1. **Preparing the meeting.** The coach opens a shared plan and lands in Premo Collab with that teacher's work shown, not in a separate document. The agenda from the mockup (the teacher's questions, what changed after Premo's, what to practice, look-fors) stays, as the first panel in Quick Read. Screen 3 of the mockup becomes this.
2. **The 30-minute LICM.** Same screen, shared on one desktop. Thinking shows the teacher's 4B rows beside Premo's misconceptions. Moves shows the teacher's chosen rehearsal option and lets the coach play the student. Adapt shows the levels the teacher picked.
3. **The 15-minute crux-only practice (R8.3).** A crux-only switch on every tool, not only on the plan document.
4. **Grade-team LICM (two teachers).** Two teachers' answers side by side in Thinking and Moves.
5. **Observation.** One look-for list, from DSST's MLR guide, with student evidence first. Prep's "What your coach will look for" and Collab's coach summary show the same list, because both read it from the record.

---

## 5. What I would not do

- **I wouldn't keep the generated `LessonData` path.** It's the one source no person has reviewed, and the whole point of the authored layer was that someone has. Robert decided (R3) to remove the upload pipeline entirely.
- **I wouldn't let a support change the task by level.** The merge must keep Robert's rule: every level works toward the same question, and supports never change it.
- **I wouldn't let Collab show what Prep doesn't without saying so.** A coach raising a misconception the teacher was never shown turns the meeting into a quiz. Robert decided (R5) that Collab shows the Premo layer's extra moments and patterns, tagged "More to watch for", so the coach can tell them apart.
- **I wouldn't reconcile by linking.** Cross-links between two disagreeing sources only make the disagreement faster to find.

---

## 6. One vocabulary: Prep's

Collab takes v1.3.0's words; Prep's labels don't change.

| Use (v1.3.0's word) | Retire in Collab |
|---|---|
| misconception | pattern (Thinking), error (Prep) |
| back pocket question | move, prompt (for questions) |
| what to say / response | flat move, say line |
| language objective (CLO) | language goal, CLO board |
| crux | key activity, focus activity |
| Levels 1–2, 3–4, 5–6 | emerging, developing, expanding (on screen) |

Labels are Neil's layer (N4). This table is the content side's request; check each against v1.3.0's screens before renaming.

---

## 7. Ingestion and lesson generation

This is Robert's layer (generation, prompts, content), with storage and loading on Neil's side. Neil's design assumes lessons arrive pre-ingested in the private `shared/` bucket and never asks how they're made. The answer decides whether this whole plan holds, because adapters can only show the same thing as v1.3.0 if both views are fed by the same pipeline.

### 7.1 The two pipelines (before Dec 10; the PDF one is now removed)

| | Authored (Unit 3) | Generated (Collab's `LessonData`) |
|---|---|---|
| Input | IM's teacher pages (CC BY) and the Teacher Guide PDF, transcribed from page images | One lesson PDF uploaded at `/api/analyze` |
| How | `u3-sources` → TG transcription → `purposes.json` → `u3-extract` (IM layer, verbatim) → Premo layer, plan file, `v13/authored` drafted to `premo-ssa/docs/GENERATION-PROMPT.md` → `build-v13-content` → `npm run check:u3` → persona review | Five model calls at request time, cached in Blob; `scripts/pregenerate.mjs` can run them ahead |
| Checked | IM lines word for word against the source; Premo layer reviewed by Elena, Dana and Priya rounds | Not checked against IM; no reviewer |
| Coverage | All 17 lessons of 6.3 | Any IM lesson, any grade |
| Speed | 12 lessons built and reviewed in one day (Nov 15), with agents | About 30 s a lesson |

We moved Unit 3 to the authored pipeline in October because the generated analyses stated things IM's teacher materials don't. Nothing since has changed that.

### 7.2 Recommendation

1. **One pipeline for every pilot lesson: the authored one.** Each lesson is ingested as IM's layer plus the Premo layer, in the shapes v1.3.0 already reads, so a new lesson needs no Prep change. Collab gets its tools from the same files through the adapters (§3.4). There's no separate `LessonData` for pilot lessons.
2. **The model drafts; it doesn't publish.** Generation stays, as the drafting step inside the authored pipeline, the way the Unit 3 lessons were built: the model writes the Premo layer from IM's verbatim text, the checker runs, and a person qualified in the math and the language supports reviews it. `status: "draft"` → `"reviewed"` is the gate to the bucket. Nothing is generated while a teacher waits.
3. **IM's own text is the floor, not generated content.** When a lesson a teacher must teach isn't reviewed in time, ingest its IM layer alone; that part is automatic and checked word for word. Prep and Collab show IM's activities, goals, misconceptions, supports and synthesis with one line: "Premo's guidance for this lesson isn't ready yet." A teacher is never shown unreviewed model content as if it were Premo's. *Jordan:* he'd rather have IM's notes than a confident line he might say wrong in front of the class.
4. **Build to the pacing calendar, two weeks ahead.** D8 (DSST's pacing calendar) sets the order. A lesson is reviewed and in the bucket at least two weeks before the first pilot teacher teaches it, so the coach can prepare the LICM. A coverage report (lesson, teaching date, status) is part of each weekly release.
5. **Generalize the paths, not the schema.** Today it's `content/u3/` and `code: '6.3'`. Grades 7 and 8 need `content/<grade>.<unit>/`, a unit file per unit, the Teacher Guide PDF per unit (CC BY edition), and the school → lesson map widened from `6.3.*`. The record's shape stays (N2).
6. **No PDF upload.** *Decided Dec 10 (R3):* the app runs only on IM's teacher edition (CC BY), ingested as Unit 3 was for Prep. The upload page, `/api/analyze`, its cache helpers, `pregenerate.mjs`, `/framework` and `/how-to` are removed. The old prompt files stay in `src/lib/prompts` for reuse only.

### 7.3 What it costs

A unit is about one working day of drafting with agents, and then the review rounds, which are the real limit: each lesson needs a reviewer qualified in both the math and the language supports. If D8 shows more lessons before Feb 17 than review can cover, the floor in point 3 covers the gap, and the coverage report says which lessons it is.

### 7.4 Who does what

| Step | Whose |
|---|---|
| Sources, transcription, drafting prompts, Premo layer, review sign-off | Robert |
| Checker rules (`u3-check`), adapters' faithfulness test | Robert writes; Neil runs them in CI |
| Paths, bucket upload (`upload-lesson-data.ts` takes the record, not `LessonData`), school → lesson map, versioning | Neil |

---

## 8. Phasing against Phase 1

DSST's pilot Phase 1 runs Jan 5 to Feb 17. Neil's Technical Design (§1.1 scope fence) keeps "Plan/Lesson surface convergence" out of the January deliverables as his parallel track. So this plan does not add to January's infrastructure work.

| When | What | Whose |
|---|---|---|
| **Now** | Get D8, the pacing calendar for the 8 teachers. Draft and review the lessons taught from Jan 5 in teaching order (§7). Ingest the IM layer for everything else. | Robert; Heather for D8 |
| **Before Jan 5** (no Prep changes) | Confirm the CLO v1.3.0 shows is the one for each of the 17 lessons (R1), and mark the plan file's board version as superseded where a v1.3.0 file exists. Checker warning when a superseded file disagrees. | Robert |
| **January** (alongside Phase 1) | Adapters for Adapt, Thinking, Moves and Quick Read that read what v1.3.0 shows, like `toPathway`, behind a switch. Collab takes Prep's vocabulary. No schema merge yet. Needs Neil's yes, since it touches his scope fence (N1). | Robert writes the adapters; Neil reviews |
| **February** (after Phase 1 ships) | Collab shows a shared plan's teacher layer (Phase 1's RLS already allows the read); D5 is built as that overlay. If R2 is yes, merge the three authored files, accepted only if v1.3.0 shows the same before and after. | Robert: schema meaning, content. Neil: schema structure, loading |
| **Pilot Phase 2** (Mar–May) | Author the lessons DSST teaches next to the one schema (R8.6). Retire generated `LessonData` from the pilot path. Card-level telemetry (Phase 2). | Both |

**The risk I'd name first:** R8.6 says pilot content must exist for the lessons teachers teach from Jan 5, not only Unit 3. §7 answers it: authored lessons built to the pacing calendar, with IM's own text as the floor for any lesson not reviewed in time. It depends on D8, DSST's pacing calendar, which is still outstanding.

---

## 9. How we'd know it worked (Priya's checks)

- **Prep unchanged:** v1.3.0's screens and printed record are identical before and after each Collab change, for every lesson.
- **Same words on both screens:** a test renders each Collab tool's adapter output for every lesson and checks that every misconception, response and frame is the one v1.3.0 shows, word for word.
- **Nothing unreviewed in the bucket:** the upload refuses a lesson whose Premo layer is `draft`; an IM-only lesson uploads with its "not ready" flag.
- **No silent drift:** the checker warns when a superseded file disagrees with what v1.3.0 shows.
- **Two lessons, not one:** try every change on 6.3.5 and on a lesson from another section (6.3.11), since a view tuned on one lesson fits that lesson.
- **A real meeting:** before February, one coach and one teacher run a mock LICM from Collab with the teacher's shared plan, on a real desktop, and say where they had to look in two places.

---

## 10. Decisions

**Robert (content and generation)**
- **R1** Confirm that the CLO v1.3.0 shows (for 6.3.5, the one with "whereas") is the objective for each lesson, and that the plan file's board version is superseded.
- **R2** Merge the three authored files into one Premo layer (February), on the condition that v1.3.0 shows the same afterward?
- **R3** *Decided Dec 10:* the DSST app runs off IM's teacher-edition content, ingested and authored as Unit 3 was for Prep: one authored pipeline, the model as drafter only. No lesson comes in by direct upload, and the upload tools are removed (§7.2, point 6). Still open: IM's own text as the floor when a lesson isn't reviewed in time (§7.2, point 3).
- **R4** The coach's shared-plan view: an overlay in Premo Collab (this plan), or the separate document in the D5 mockup?
- **R5** *Decided Dec 10:* Collab shows the Premo layer's moments and patterns that Prep doesn't, tagged "More to watch for". Each lesson has a match file (`content/u3/collab/<code>.json`) linking Prep's misconceptions and strategies to the Premo moments and patterns; Prep's wording stays on screen, and `npm run check:collab` fails if a moment or pattern is left out. Robert also approved the labels for routine moments: Routine breaking down, Running the routine, Who shares first. 6.3.5 was matched Dec 10 and the other 16 lessons Dec 11; all 17 are drafts awaiting a person's review, with the doubts listed in each file's reviewNotes.
- **R5 rules** *Applied Dec 11 from Elena's and Priya's review of the match files; for Robert to confirm:*
  - A routine moment (breaking down, running the routine) may sit beside a Prep misconception when it shows exactly that thinking (6.3.7 7.1, 6.3.12 12.1, 6.3.14 14.3). Otherwise it goes under More.
  - A "build" pattern may sit beside a Prep misconception only when IM calls the approach correct but slow; Prep's wording then says so ("it works, but slowly"), and Collab labels it partial, never on track.
  - A Prep strategy may take an "almost" pattern (IM's "less efficient" strategies). Collab labels Prep's strategies on track, or an extension for a stretch pattern, whatever pattern is linked.
  - A difficulty IM flags with no Prep misconception for it stays under More and is noted in the lesson's reviewNotes as a gap in Prep (6.3.9 9.2, 6.3.16 16.2).
  - Each link stores the start of its text; `check:collab` fails when Prep's lists or the Premo layer change under it. `check:release` refuses any match file a person hasn't signed off.
- **R6** *Decided Dec 11:* when a teacher picks both levels in a band (Levels 1 and 2, 3 and 4, or 5 and 6), the band takes the lower level's tier, as Prep does: full supports and the home-language line, without the higher level's stretch. Collab follows Prep's rule (`tierOf` the lowest level picked), so the two views show the same supports.

**Neil (infrastructure)**
- **N1** May adapters from the authored content feed Premo Collab in January, behind a switch, inside the scope fence?
- **N2** Paths for grades 7 and 8 (`content/<grade>.<unit>/`), where the reviewed record lives and how it's versioned, and `upload-lesson-data.ts` uploading the record instead of `LessonData`.
- **N3** Collab reading a shared `PlanState`: the Phase 1 RLS allows it. Is there anything else to add?
- **N4** Names (Premo Prep and Premo Collab) and the vocabulary in §6.

---

*Sources: `docs/PLANNING-VIEW-REQUIREMENTS.md` (R7.3, R8.3, R8.6, R8.7, R8.8); `docs/dsst-mlr-guide.md`; Neil's Phase 1-2 Design & Requirements v1.9 and Technical Design v1.5; `src/lib/u3/toPathway.ts`; the content files for 6.3.5 in `content/u3/{im,premo,plan,v13/authored}`; the D5 coach mockup (https://claude.ai/artifact/RwtSortge1MnrE7zEb7RSg).*
