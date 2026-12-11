# DSST V2 Prototype — Directory Structure

**Last updated December 10, 2026.** This replaces the June version, which mapped the PDF
analysis pipeline. That pipeline is removed (decision R3 in `docs/TOOLS-PLAN-ALIGNMENT.md`).
How the parts fit together is in `ARCHITECTURE.md`.

---

## Repository root

```
dsst-prototype-v2/
├── content/                  The lesson content the app ships with (IM's layer + Premo's layer)
├── docs/                     Design notes, requirements and decisions
├── scripts/                  Content building and checking, release
├── src/                      The app: routes, components, libraries
├── ARCHITECTURE.md           How content flows to the screens ← read this first
├── BRANDING.md, DESIGN.md, PLAN-UI.md   Neil's style guide: every UI change follows it
├── BUILD_NOTES.md            Notes from each build
├── CLAUDE.md, COLLABORATION.md          How Robert and Neil work in this repo
├── README.md                 What the app is, how to run and check it
├── RULES.md                  Rules for AI coding agents on layout and mobile scope
└── next.config.ts, package.json, tsconfig.json, eslint.config.mjs, postcss.config.mjs
```

## `content/`

| Path | What it is |
|---|---|
| `routines.json` | IM's routine definitions, word for word, with each routine's likely breakdowns |
| `u3/README.md` | What each Unit 3 file is, who writes it, and how to add a lesson |
| `u3/source/`, `u3/tg/` | IM's teacher pages as text, and the Teacher Guide's responses and cool-downs, transcribed. Never edited by hand |
| `u3/im/<code>.json` | IM's layer for each lesson, built by `scripts/u3-extract.mjs` |
| `u3/premo/<code>.json` | Premo's layer for each lesson (`draft` until reviewed) |
| `u3/plan/<code>.json` | Premo Prep's planning content for each lesson |
| `u3/v13/` | The v1.3.0 content, built by `scripts/build-v13-content.ts` |
| `u3/collab/<code>.json` | Collab match files linking Prep's lists to the Premo layer (6.3.5 so far) |
| `u3/unit.json`, `purposes.json`, `corrections.json`, `images/` | The unit file, activity purposes, recorded corrections, IM's images |

## `scripts/`

| Script | What it does |
|---|---|
| `u3-sources.mjs` | Fetches IM's teacher pages for a lesson and keeps them as text |
| `u3-extract.mjs` | Builds a lesson's IM layer from those pages |
| `u3-images.mjs` | Records the image addresses on each lesson's IM pages |
| `build-v13-content.ts` | Builds the v1.3.0 content files |
| `u3-check.mjs` | Checks IM's lines word for word against the sources, and the Premo layer against the standard (`npm run check:u3`) |
| `collab-match-check.mjs` | Checks each Collab match file (`npm run check:collab`) |
| `check-contrast.mjs` | Checks section colors against WCAG AA |
| `release.mjs` | Bumps the version, builds, tags and pushes (`npm run release`) |

## `src/app/` — routes

| Folder | URL | What it shows |
|---|---|---|
| `page.tsx` | `/` | Collab's unit page: every Unit 3 lesson, each opening Collab |
| `collab/[code]/` | `/collab/6.3.5` | Collab: the five tools for one lesson |
| `plan/` | `/plan` | Premo Prep's unit page |
| `plan/[code]/` | `/plan/6.3.5` | Premo Prep for one lesson |
| `u3/` | `/u3` | The earlier phone prep's unit page |
| `u3/[code]/` | `/u3/6.3.5` | The phone prep for one lesson |
| `upload/` | `/upload` | Retired: redirects to `/` |

## `src/components/`

| Folder | What's in it |
|---|---|
| `plan/` | `PlanApp.tsx` (Premo Prep), its styles, `SubmitReveal.tsx` |
| `collab/` | `CollabTools.tsx` (the five-tool layout), `ImNotes.tsx` (IM's notes panel and buttons), `LevelSupports.tsx` (supports by WIDA level) |
| `tools/` | The five tools: `QuickRead`, `LessonPathway`, `AdaptationGuardrails`, `AnticipatedThinking`, `MoveWalkthrough` |
| `prep/` | The phone prep (`PrepApp.tsx`, steps, parts, saved state) |
| `u3/` | Shared Unit 3 pieces: `MathText` (IM's math), `U3ActivityNotes` (IM's notes for an activity), `UnitView` (unit pages), notices |
| `shared/` | Lesson header and WIDA picker, tool nav, MLR chip and overlay, tool explainers, ELD level view |
| `mobile/` | Phone-width Quick Read and WIDA selector |
| `icons/` | Export and import icons |

## `src/lib/`

| Path | What it is |
|---|---|
| `u3/` | Content loaders (`content.ts`, `planContent.ts`, `v13Content.ts`, `collabMatch.ts`), types, and adapters: `toCollab.ts`, `toPathway.ts`, `toPrepModel.ts`. Also `routines.ts` and `marks.ts` (marking a teacher's table entries) |
| `prep/` | `prepModel.ts` (phone prep), `levelTiers.ts` (the level-tier rule), `draftCoolDowns.ts`, and test fixtures in `samples/` |
| `eld/` | The ELD convergence layer: language-function lenses and a resolver |
| `persistence/planStore.ts` | Saves and loads a teacher's plan (localStorage now, Supabase later) |
| `lessonContext.tsx` | The lesson on screen and the WIDA levels picked |
| `types.ts` | `LessonData` and the types the five tools read |
| `mlrs.ts`, `elsf.ts` | The eight MLRs, and the ELSF guidelines |
| `sections.ts` | One color per section type |
| `activityLabel.ts` | Short activity labels |
| `version.ts` | The build label in the app header |
| `demoLesson.ts` | A fixed sample lesson, kept as a fixture for the Prep model test |

## Configuration

- **Environment variables:** none. The content ships with the build.
- **Packages:** Next.js 15, React 19, Tailwind CSS v4, TypeScript.
- **Checks:** `npm run check` (see `README.md`).

## Adding things

- **A lesson:** follow `content/u3/README.md`, then add a Collab match file and run `npm run check`.
- **A Collab tool change:** if a tool needs content it doesn't get yet, change the adapter in `src/lib/u3/toCollab.ts`. Never add a second source for a lesson.
- **UI:** follow `DESIGN.md`, `PLAN-UI.md` and `BRANDING.md`, and flag any departure to Robert and Neil.
