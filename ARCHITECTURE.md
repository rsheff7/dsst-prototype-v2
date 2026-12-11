# DSST V2 Prototype — Architecture Overview

**Last updated December 10, 2026.** This version replaces the August overview, which described
the PDF analysis pipeline. That pipeline is removed; its history is in git and in the
decisions log below.

---

## Summary

The app is a Next.js 15 site that shows reviewed lesson content. Each lesson is built ahead
of time from IM's teacher edition (IM 6–8 Math, CC BY edition) and ships with the app as
JSON. Nothing is uploaded, nothing is stored on a server, and no model is called while a
teacher or coach uses it.

Two views read the same content:

- **Premo Prep** (`/plan/<code>`): the teacher's planning view, anchored on v1.3.0. The
  teacher's work saves in the browser through `src/lib/persistence/planStore.ts`
  (localStorage now, Supabase in Phase 1 behind the same interface).
- **Premo Collaboration, or Collab** (`/collab/<code>`): five tools for studying the lesson
  with a coach. They render a `LessonData` object, which an adapter builds from the same
  content Prep shows.

The earlier phone prep (`/u3/<code>`) reads the same IM and Premo layers.

## How content flows

```
IM's teacher pages + Teacher Guide (CC BY)
        │  scripts/u3-sources.mjs, transcription
        ▼
content/u3/source/, content/u3/tg/                 IM's text, never edited by hand
        │  scripts/u3-extract.mjs
        ▼
content/u3/im/<code>.json                          IM's layer, word for word
content/u3/premo/<code>.json                       Premo's layer (draft → reviewed)
content/u3/plan/<code>.json                        planning-view content
content/u3/v13/<code>.json                         v1.3.0 content (scripts/build-v13-content.ts)
content/u3/collab/<code>.json                      Collab match file (R5)
        │  static imports: a missing file fails the build
        ▼
src/lib/u3/content.ts, planContent.ts, v13Content.ts, collabMatch.ts
        │
        ├──► PlanApp (/plan/<code>)                       Premo Prep
        ├──► toCollab() → LessonData → CollabTools        Collab
        │      (/collab/<code>; IM's notes via ImNotes)
        └──► toPrepModel() → PrepApp (/u3/<code>)         phone prep
```

How to add a lesson, step by step: `content/u3/README.md`. The design of the record:
`docs/CONTENT-STRUCTURE-NOTE.md`. How Prep and Collab are kept in step:
`docs/TOOLS-PLAN-ALIGNMENT.md`.

## What guards the content

`npm run check` runs before every release:

| Check | What it proves |
|---|---|
| `check:u3` (`scripts/u3-check.mjs`, `marks.test.ts`) | Every line marked as IM's matches IM's pages word for word; each Premo layer meets the content standard; table answers mark correctly |
| `check:collab` (`scripts/collab-match-check.mjs`) | Each Collab match file accounts for every Premo moment and pattern, with valid indices and no duplicates |
| `check:prep` (`prepModel.test.ts`) | The phone-prep model's rules |
| `check:eld` (`eld.test.ts`) | The language-support resolver |

`scripts/check-contrast.mjs` checks each section color against WCAG AA.

## Code map

| Where | What |
|---|---|
| `src/app/` | Routes: `/` (Collab unit page), `/collab/[code]`, `/plan`, `/plan/[code]`, `/u3`, `/u3/[code]`. `/upload` only redirects to `/` |
| `src/lib/u3/` | Content loaders, types and adapters: `toCollab.ts` (Collab), `toPathway.ts` (Prep's pathway), `toPrepModel.ts` (phone prep), `routines.ts`, `marks.ts` |
| `src/lib/prep/` | `prepModel.ts` (phone prep), `levelTiers.ts` (the WIDA level-tier rule: one band's content, two tiers) |
| `src/lib/eld/` | The ELD convergence layer: lookup data and a pure resolver for language supports by level |
| `src/lib/lessonContext.tsx` | The lesson on screen and the WIDA levels picked (several at once) |
| `src/lib/persistence/planStore.ts` | The one place a teacher's plan is saved and loaded |
| `src/lib/` (other) | `types.ts` (`LessonData`), `mlrs.ts`, `elsf.ts`, `sections.ts` (section colors), `version.ts` (build label) |
| `src/components/plan/` | Premo Prep (`PlanApp.tsx`) |
| `src/components/collab/` | Collab's shell (`CollabTools.tsx`), IM's notes panel (`ImNotes.tsx`), supports by level (`LevelSupports.tsx`) |
| `src/components/tools/` | The five tools: `QuickRead`, `LessonPathway`, `AdaptationGuardrails`, `AnticipatedThinking`, `MoveWalkthrough` |
| `src/components/prep/`, `src/components/u3/` | The phone prep, and shared Unit 3 pieces (`MathText`, `U3ActivityNotes`, `UnitView`) |
| `src/components/shared/` | Header, tool nav, MLR chip and overlay, tool explainers |

## Deployment

- **Stack:** Next.js 15 App Router, React 19, TypeScript (strict), Tailwind CSS v4, on Vercel.
- **Environment variables:** none needed. The content ships with the build.
- **One permanent link:** https://dsst-prototype-v2.vercel.app. Releases follow `README.md`
  § Releasing; going live needs Robert's go-ahead per change.
- **Phase 1 (accounts and plan sharing)** adds Supabase behind `planStore.ts`; see Neil's
  Phase 1-2 design docs.

---

## Architecture Decisions Log

| Date | Decision | Rationale | Alternative Considered |
|------|----------|-----------|----------------------|
| May 2026 | Single-pass → Anchor + 4 parallel passes | Single-pass failed on real IM lessons (token limits, inconsistent alignment) | Chunking by activity (more complex orchestration) |
| May 2026 | Explicit MLR anchoring requirement | Ensures every scaffold traces to specific routine with reasoning | Implicit MLR selection (less transparent, harder to audit) |
| June 2026 | Next.js 15 App Router over separate backend/frontend monoliths | Single codebase reduces deployment complexity for prototype phase | Separate Express API + React SPA (more ops overhead) |
| June 2026 | Stay on Vercel initially, add external storage later | Keeps deployment simple during partner testing; can refactor file handling without touching core logic | Self-hosted from day one (premature optimization) |
| August 2026 | Monolithic prompts → composable five-module architecture | Reduces maintenance burden when pedagogy changes; enables voice variants without duplicating core content | Static markdown files with templating (harder to validate at runtime) |
| August 2026 | `elsf.ts` as single source of truth for guidelines | Maintains bidirectional mapping between IDs ↔︎ text for both prompt injection AND response validation | Markdown-only guidelines (decouples from runtime checking logic) |
| August 2026 | Thinking budgets normalized across providers | Lets us swap Claude ↔ Gemini without rewriting route handlers or prompt templates | Provider-specific thinking configs (duplicates effort) |
| Dec 2026 | The app runs only on IM's teacher-edition content, ingested and authored ahead; the PDF upload, `/api/analyze`, the generation prompts and the model client are removed (R3) | Generated lessons were the one source no person reviewed, and they could disagree with what Prep showed | Keeping the upload for lessons outside the pilot (dropped: Robert, Dec 10) |
| Dec 2026 | Collab reads the same content as Prep, through adapters (`toPathway`, `toCollab`) | One lesson, one source: the two views can't disagree on screen | A separate Collab generation per lesson |

---

*Related documents: README.md, DIRECTORY-STRUCTURE.md, content/u3/README.md, docs/TOOLS-PLAN-ALIGNMENT.md*
