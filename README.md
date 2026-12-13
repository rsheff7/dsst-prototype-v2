# DSST Math Teacher Tools — v2

The second major build of the DSST math teacher tools prototype: lesson planning and coaching tools for IM 6–8 Math, with the Mathematical Language Routines (MLRs) and WIDA-level language supports built in.

**Live URL:** https://dsst-prototype-v2.vercel.app
**v1 (still live):** https://dsst-prototype.vercel.app

## What the app is

Two views of each lesson, built from the same reviewed content:

- **Premo Prep** (`/plan`, `/plan/<code>`): the teacher's planning view, anchored on v1.3.0.
- **Premo Collaboration, or Collab** (`/`, `/collab/<code>`): five tools for studying a lesson with a coach: Quick Read, Pathway, Adapt, Thinking and Moves. Each tool opens IM's own notes at the matching section.
- The earlier phone prep is at `/u3` and `/u3/<code>`.

**Content comes from IM's teacher edition only** (IM 6–8 Math, CC BY edition). Each lesson is ingested and authored ahead of time: IM's layer copied word for word from IM's teacher pages, plus Premo's layer, drafted ahead and marked `reviewed` only after a person checks it. Nothing is uploaded and no model is called while a teacher uses the app. Grade 6 Unit 3 (17 lessons) is built so far. How a lesson is added: `content/u3/README.md`.

## Documentation

- **ARCHITECTURE.md**: how content flows from IM's pages to the screens, and which code does what. Read this first before contributing code.
- **DIRECTORY-STRUCTURE.md**: what each folder and file is for.
- **RULES.md**: rules for AI coding agents on viewport, stickiness, progressive disclosure and mobile scope. Read before UI or layout changes.
- **DESIGN.md**, **PLAN-UI.md**, **BRANDING.md**: Neil's style guide: tokens, type scale and section colors. Every UI change follows them.
- **docs/TOOLS-PLAN-ALIGNMENT.md**: how Prep and Collab are kept in step, and the decisions behind it.

## Running it

```bash
npm install
npm run dev
```

No keys or environment variables are needed: the content ships with the app.

## Checks

```bash
npm run check
```

It runs four checks:
- `check:eld`: the language-support resolver.
- `check:prep`: the Prep model.
- `check:u3`: every line marked as IM's, checked word for word against IM's pages, plus the content standard.
- `check:collab`: each Collab match file accounts for every Premo moment and pattern, and each link still points at the text it was made for.

Before merging to main, also run `npm run check:release` (`scripts/release-check.mjs`). It checks the Collab match files of every unit. In a signed-off unit (`SIGNED_OFF`, today only 6.3) it refuses any file a person hasn't signed off (`status: "reviewed"`, `reviewedBy`, `reviewedOn`). In the other units, drafts are listed as warnings and don't block, so a release can go out before review while the gap stays visible. Broken links fail in every unit. When a person has reviewed a whole unit, add it to `SIGNED_OFF`.

## Releasing

Versioning follows the Tesla firmware format: `year.week.build` (e.g. `2026.49.2`). The week is the ISO-8601 week number; the build counter increments within the same week and resets to 1 when the week changes.

```bash
npm run release
```

The script (`scripts/release.mjs`) performs the following steps:

1. Verifies the working tree is clean (refuses to run otherwise).
2. Computes the next version from the current date.
3. Writes the new values to `src/lib/version.ts`.
4. Runs `next build`.
5. If the build fails, reverts `version.ts` and exits without committing.
6. Commits, tags (`v{version}`), and pushes to `origin`.

Commit your feature work before running the release script — it only touches `version.ts`.
