# Planning Wizard — UI Design Spec

This document defines the structural and interaction patterns for the 7-step planning wizard (`/plan/[code]`). It is the reference for any agent or developer building or modifying step views.

Extracted from Steps 1–2 (Goal, Language) as of `bf91f16`.

---

## Page Anatomy

Every step view renders inside this fixed chrome (defined in `stepView()`):

```
┌─────────────────────────────────────────────────────┐
│ [← Step N]                    [⌂]                   │  ← sticky top bar (.bar)
├─────────────────────────────────────────────────────┤
│                                                     │
│   Step N · About X min                              │  ← eyebrow (.stephead > .eyebrow)
│   [Step Title]                                      │  ← h2 (.stephead)
│   [Description paragraph]                           │  ← p (.stephead p) — NEW, see below
│                                                     │
│   ┌─────────────────────────────────────────────┐   │
│   │                                             │   │
│   │              STEP CONTENT                   │   │  ← main (.main)
│   │         (varies by pattern)                 │   │
│   │                                             │   │
│   └─────────────────────────────────────────────┘   │
│                                                     │
├─────────────────────────────────────────────────────┤
│   [Next: Step N+1 "Name"]                           │  ← sticky bottom CTA (.act)
└─────────────────────────────────────────────────────┘
```

### Top Bar (`.bar`)

| Element | Behavior |
|---------|----------|
| Back button (left) | Label: `"Step {i}"` for steps 2–7; `"{code} Planning overview"` for step 1. Action: go to previous step or home. |
| Home icon (right) | Always present. Returns to the lesson overview (home view). |

The bar is `position: sticky; top: 0` with a solid background so content scrolls beneath it.

### Step Header (`.stephead`)

Three lines, always present:

1. **Eyebrow** — `Step {N} · About {X} min` (uppercase, muted, small)
2. **Title** — The step name from `STEPS[N].name` (h2, bold)
3. **Description** *(new — to be added)* — One or two sentences explaining what the teacher does in this step and why. Rendered as `<p>` inside `.stephead`, styled at 15px muted.

> **Rule:** The description must orient the teacher before they see any content. It answers "what am I about to do and why?" in plain language. No jargon.

### Bottom CTA (`.act`)

A single primary button, sticky at the bottom with a gradient fade behind it.

**The pinned CTA is exclusively for step progression.** It always reads `Next: Step {N+1} "{name}"` (or the appropriate transition label). It must never be repurposed for in-step actions such as revealing model answers, toggling panels, or triggering card navigation. If an interaction belongs *within* a step, it is an inline `p.actLink` button inside the content.

Current exceptions (card-level CTAs in Rehearse) are pending review — see Open Questions.

---

## Content Patterns

Each step's body uses one or more of these composable patterns. The order within a step follows a fixed hierarchy:

```
1. ORIENTATION  (contentBlock)
2. REFERENCE    (ref / details)
3. PROMPT       (card with input)
4. TRANSITION   (muted closing line)
```

### 1. Orientation Block (`.contentBlock`)

The first thing the teacher sees after the header. Two text tiers:

| Tier | Class | Role | Example (Step 1) | Example (Step 2) |
|------|-------|------|-------------------|-------------------|
| Primary | `.goalSans` | The core statement — what this step is about, written in DM Sans 17px/500. | "Students find how much for 1 minute per window…" | "This is where you pin the language your students need…" |
| Supporting | `.supporting` | Context that elaborates. 14px, regular weight. | The story / narrative. | "The content goal says what they're doing. The language goal says how they'll say it." |

**Rules:**
- Primary is always present. Supporting is optional but recommended.
- No cards, no borders, no background. Just text on the page surface.
- Math expressions render via `<MathText>`.
- This block is NOT a card — it has no border, no shadow, no padding.

### 2. Reference Block (`.ref` / `<details>`)

Source material the teacher can consult but doesn't act on directly. Two sub-patterns:

**a) Collapsible (IM narrative)**
```html
<details class="more">
  <summary>IM's lesson narrative and goals</summary>
  <!-- IMLines, goals list, builds-on -->
</details>
```
Used when the reference is long (paragraphs of IM prose). Collapsed by default.

**b) Hairline-bracketed (`.ref`)**
```html
<section class="stack ref">
  <BoardCLO plan={plan} />
  <span class="muted small">From IM's goal: …</span>
</section>
```
Used when the reference is short and always visible. Rendered with a pair of hairlines (top and bottom border, no background fill, no shadow) that bracket the reference zone. The pair signals: *"everything between these lines is context you should read, not work you should do."*

**Hairline rules:**
- A pair of hairlines (top + bottom) delimits any block that is reference material — IM's words, prior context, model answers the teacher should consult but not edit.
- Each step has at most one hairline pair. It sits between the last piece of orientation text and the first interactive element.
- No other decorative rules or dividers appear within a step. If a visual break is needed elsewhere, use spacing, not lines.
- Do not use a single hairline (top only or bottom only). The pair is the unit.
- Do not combine `.ref` with `.card`. A card implies a raised object; hairlines imply a zone boundary. They are mutually exclusive treatments.

**Rules:**
- Reference content is read-only. No inputs.
- If the reference exceeds ~4 lines, use the collapsible pattern instead of hairlines.
- Attribution line (muted, small) identifies the source ("From IM's goal:", "Cool-down · {title}").

### 3. Prompt Block (`.card`)

The active work the teacher does. Contains:

- **Context row** (optional): Re-identifies the relevant activity (title + pill) and offers a "View IM's notes" link.
- **Prompt label**: A question or instruction in large type (22px, `.prompt`). This is the direct ask.
- **Input**: textarea, select, or other control.
- **Self-check** (optional): Checkboxes for the teacher to verify their output meets criteria.
- **Reveal** (optional): A toggle to show an exemplar or model answer. Hidden by default.

**Rules:**
- One prompt per card. If a step needs two distinct actions, use two cards.
- The prompt label is a question or imperative, not a noun phrase. ("At the crux, what does a strong student sentence sound like?" not "Language Objective Input.")
- Self-check items are phrased as verifiable criteria ("Use *rate* precisely" not "Is it good?").
- Reveals are progressive disclosure: the teacher chooses to see the model after attempting their own.

### 4. Transition Line

A short muted paragraph at the bottom of the step content that bridges to the next step:

> "You've got the shape of the lesson. Next step shifts focus to the language."

**Rules:**
- One or two sentences max.
- Muted color, regular weight.
- Forward-looking: tells the teacher what's coming, not what they just did.
- Optional — omit if the next step is self-evident.

---

## Activity Timeline (Step 1 specific)

The activities list in Step 1 uses a vertical timeline (`.tl`):

```
[time]  ┃  [id · title]  [pill: Warm-up / Crux / Activity]
        ┃  watch-for text (if present)
        ┃  [View IM's notes]
```

- The crux activity gets a highlighted border and a "Crux" pill.
- Each item has a "View IM's notes" link that opens a sheet (modal).
- The time badge shows minutes.

---

## Container Hierarchy

Three treatments exist for wrapping step content. They are mutually exclusive — do not stack them.

| Class | Visual | When to use |
|-------|--------|-------------|
| `p.contentBlock` | Flat. No background, no border, no shadow, no padding. | Orientation text, instruction lines, any content that sits directly on the page surface. This is the **default**. |
| `s.ref` | A pair of hairlines (top + bottom border). No fill, no shadow, 16px vertical padding. | Reference material — IM's words, model answers, prior context the teacher reads but does not edit. See Hairline rules above. |
| `s.card` | Raised: white surface, 1px border, rounded corners, shadow, 16px padding. | Active work zones containing an input control (textarea, select, checkboxes) that benefit from visual containment to signal "this is where you type." |

**Decision rule:** If the block contains an input the teacher interacts with → `s.card`. If it is read-only reference → `s.ref`. If it is orientation or transition text → `p.contentBlock` (flat, no wrapper).

Steps with multiple cards (e.g. Step 2 has one card for the CLO work) keep each card separate. Do not nest a card inside another card.

---

## Typography & Spacing Conventions

### Type Scale

| Token / Class | Size | Weight | Role |
|---------------|------|--------|------|
| `.goalSans` | 17px | 500 (DM Sans) | Primary statement — the "what this step is about" line |
| `.supporting` | 14px | 400 | Instruction lines, elaboration, secondary context |
| `.small` | 13.5px | 400 | Attribution lines, muted metadata, compact labels |
| `.lab` | 11.5px | 700, uppercase, 0.08em tracking | Field labels above inputs ("Your answer, as a strong student") |
| `.prompt` | 22px | display font | The direct ask inside a card (the question the teacher answers) |
| `.actTitle` | 15px | 600 | Activity identity rows (title + pill context rows) |
| `.muted` | inherits | inherits | Color modifier — apply alongside a size class |

**Rules:**
- Instruction lines that tell the teacher *what to do next* use `.supporting` (14px). Never `.small` (13.5px) — the 0.5px difference reads as an afterthought.
- Attribution lines ("From IM's goal:", source identification) use `.muted.small` (13.5px, reduced contrast).
- Field labels above textareas use `.lab` (11.5px, uppercase). They orient the input without competing with the prompt.
- The prompt label inside a card uses `.prompt` (22px, display font). It is the single direct ask. One per card.

### Spacing

| Context | Gap |
|---------|-----|
| Between elements within a section (`.stack`) | 8px |
| Between sections (`.stackLg`) | 24px |
| Inside a card (`.card` padding) | 16px |
| Between a label and its input | 4px |
| Reveal block internal spacing (`.reveal`) | 8px (inherits `.stack`) |

---

## Labeling

When to label a block:

| Situation | Label? | Reason |
|-----------|--------|--------|
| A reveal triggered by a button whose text already names the content ("Show IM's answer") | No | The trigger is the attribution. Repeating "IM's response" inside adds noise. |
| A card containing a textarea | Yes (`.lab`) | The teacher needs to know *what to write* even if the prompt above says it. The label is the field's identity. |
| A card with a single obvious input (e.g. a select with one option visible) | No | Self-evident. |
| A reference block (hairline-bracketed) | Optional | An attribution line ("From IM's goal:") identifies the source. A structural label ("Reference") does not — omit it. |
| An edge-case fallback branch (e.g. "No cool-down in IM") | Yes (eyebrow) | The teacher needs to know *why* the content differs from what they expected. |

**Rule:** If the trigger, heading, or surrounding context already names the content, do not add a redundant label. The label earns its place only when the content would otherwise be ambiguous.

---

## Reveal Pattern

In-step reveals (showing a model answer, exemplar, or worked example) follow a fixed structure:

```
[textarea / input]
[actLink button: "Show X" ↔ "Hide X"]
{conditional:}
  <section class="stack reveal">
    [model content — IMLines, p.say, or equivalent]
    [optional: checklist for self-assessment]
  </section>
```

**Rules:**
- The toggle uses `p.actLink` (text-link style: accent color, no border, no background). Never a filled or outlined button.
- Placement: immediately after the last input in the work sequence, before any trailing checks or transition text.
- Wording convention: "Show {what}" / "Hide {what}". The object must name the content specifically ("a strong sentence example", "IM's answer"). Never generic ("Show details", "Toggle").
- The revealed content gets `s.reveal` (entrance animation) + `s.stack` (spacing). No card, no background, no hairlines — the reveal sits flat. The trigger button is the only thing that signals "this is different from your work."
- A self-assessment checklist may appear *inside* the reveal block (after the model content), but the checks are always interactive and always visible once revealed.
- The bottom pinned CTA is never overloaded with the reveal action. It always shows the step transition.

---

## Copy Patterns

### Edge-case explanation-then-instruction

When the normal content path is unavailable (e.g. no cool-down in IM), the step presents:

1. **Eyebrow** explaining the situation: "No cool-down in IM for this lesson"
2. **One sentence** explaining what to do instead: "Instead, write what a strong student would say at the lesson's closing check."
3. **The criteria** the teacher should meet (rendered in `p.say` or as a list)
4. **The input** (label + textarea) — same pattern as the normal path

This keeps the interaction identical (write, check, reveal) while making the deviation explicit.

### Transition lines

Forward-looking, one or two sentences, muted, regular weight. Tell the teacher what's coming next. Never recap what they just did.

---

## State & Persistence

- All step state persists in `localStorage` keyed by lesson code.
- The teacher can leave and resume mid-step; the CTA reads "Resume: {step name}".
- The step indicator in the overview shows ✓ (done), ● (current), or time estimate (upcoming).

---

## Do / Don't

| Do | Don't |
|----|-------|
| Use plain language a non-math teacher would understand | Use IM jargon without explanation ("crux" is OK once defined; "coherent progression" is not) |
| One primary action per screen | Multiple competing CTAs |
| Reveal complexity progressively (details, toggles) | Dump all IM content at once |
| Attribute source material ("From IM's goal:") | Present IM prose as if it were Premo's voice |
| Keep the teacher's output visible and editable | Auto-fill or overwrite teacher text |
| Use math rendering (`<MathText>`) for all numeric expressions | Write raw LaTeX or plain-text fractions |

---

## Open Questions

- [x] Step 3 (Cool-down) converted to the guided-prompt pattern. IMLines task block uses hairline brackets; textarea + inline reveal follow.
- [ ] Step 4 (Choose) and Step 5 (Rehearse) have unique interaction models (card decks, multi-round) that may warrant their own pattern definitions.
- [ ] The "description" line in `.stephead` is specified here but not yet implemented in code.
- [ ] Mobile: the timeline and prompt cards need touch-target verification (44px minimum).