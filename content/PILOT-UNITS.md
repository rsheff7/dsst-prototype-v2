# Pilot units

The units DSST teachers cover during the pilot, from the network IM scope and sequence (Josh
Smith, Dec 11, 2026): Grade 6 Units 5–8 and Grade 7 Units 6–8. Grade 6 Unit 3 (`u3/`) stays
in the app. Each unit gets its own folder, `g<grade>u<unit>/`, built the way Unit 3 was
(`u3/README.md`), from IM 6–8 Math, CC BY edition: the teacher pages on im.kendallhunt.com
and the unit Teacher Guide PDFs DSST supplied.

| Unit | Title | Lessons | IM pages | Images | Guide pages | Built |
|---|---|---|---|---|---|---|
| 6.5 | Arithmetic in Base Ten | 15 | ✓ | ✓ | ✓ (2 parts) | 0 |
| 6.6 | Expressions and Equations | 19 | ✓ | ✓ | ✓ | 0 |
| 6.7 | Rational Numbers | 19 | ✓ | ✓ | ✓ | 0 |
| 6.8 | Data Sets and Distributions | 18 | ✓ | ✓ | ✓ (2 parts) | 0 |
| 7.6 | Expressions, Equations, and Inequalities | 23 | ✓ | ✓ | ✓ | 0 |
| 7.7 | Angles, Triangles, and Prisms | 17 | ✓ | ✓ | ✓ | 0 |
| 7.8 | Probability and Sampling | 20 | ✓ | ✓ | ✓ | 0 |

131 lessons. Each unit's last lesson is a project with no practice page, as 6.3.17 is.

## What each folder holds so far

| File | What it is | Made by |
|---|---|---|
| `lessons.json` | The unit's title, sections and lesson titles, from IM's unit page | `node scripts/unit-sources.mjs <g.u>` |
| `source/` | IM's teacher pages as text: the unit page and each lesson's index, preparation and practice pages. Never edited by hand | `node scripts/unit-sources.mjs <g.u>` |
| `images/<g.u.n>.json` | The addresses of the images on each lesson's IM pages | `node scripts/unit-images.mjs <g.u>` |
| `tg-pages.json` | Which Teacher Guide file and PDF pages hold each lesson | `node scripts/tg-pages.mjs <g.u> <pdf> …` |

The Teacher Guide PDFs (11–71 MB each) are not in the repository. They are in Robert's Drive,
folders "Grade 6" and "Grade 7"; `tg-pages.json` names each file exactly as it is there.

## Still to do, per lesson

The Unit 3 recipe (`u3/README.md`, "Adding a lesson"), steps 2–10: transcribe student
responses and the cool-down from the guide's page images (`tg/`), task purposes, the IM layer,
the Premo layer, Prep's plan and v1.3 content, and Collab's match file, then a person's review
before release. The Unit 3 scripts read `content/u3/` and 6.3 codes only; they need the same
unit argument the new scripts take before they can run on these folders.
